/**
 * Steps an element's text down in size, through its --fit property, until it
 * sits on one line inside its own width.
 *
 * Measured rather than guessed from a character count, because how much fits
 * depends on the width of the phone, the text size and the answer size chosen,
 * and only the page knows all three. A number is never cut short with an
 * ellipsis: 0.0714285… is a different number, not a shorter one.
 */
export function fitToWidth(element: HTMLElement | null, floor = 0.4): void {
  if (!element) return
  const step = (scale: number) => Math.max(floor, Math.floor(scale * 20) / 20)
  let scale = Number(element.style.getPropertyValue('--fit')) || 1
  const room = () => element.clientWidth + 1

  // Measured before anything is written, so a reading that already sits right
  // costs one look rather than a fresh layout. That matters on Convert, where
  // every row is fitted again each time a digit goes in.
  let width = element.scrollWidth
  if (width <= room()) {
    if (scale === 1) return
    // It fits at a smaller size; it may be shorter now and fit at full size.
    scale = 1
    element.style.setProperty('--fit', '1')
    width = element.scrollWidth
    if (width <= room()) return
  }

  // Text grows in step with its size, so one measurement says roughly where
  // it will fit. The loop below only finishes the last step or two.
  const guess = step((scale * room()) / width)
  if (guess !== scale) {
    scale = guess
    element.style.setProperty('--fit', String(scale))
  }
  while (element.scrollWidth > room() && scale > floor) {
    scale = step(Math.round((scale - 0.05) * 100) / 100)
    element.style.setProperty('--fit', String(scale))
  }
}

/**
 * Calls refit whenever something other than a render changes how wide text
 * is: the window turning or resizing, and a typeface finishing loading, which
 * happens a moment after the first draw for every face but the system one.
 */
export function onReflow(refit: () => void): () => void {
  window.addEventListener('resize', refit)
  document.fonts?.addEventListener?.('loadingdone', refit)
  void document.fonts?.ready.then(refit)
  return () => {
    window.removeEventListener('resize', refit)
    document.fonts?.removeEventListener?.('loadingdone', refit)
  }
}
