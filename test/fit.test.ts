import test from 'node:test'
import assert from 'node:assert/strict'
import { fitToWidth } from '../src/components/fit.ts'

/**
 * A stand-in for an element on the page: its text is `natural` pixels wide at
 * full size and shrinks in step with --fit, plus a little that does not
 * shrink, the way padding and rounding behave on a real one.
 */
function fake(natural: number, width = 300) {
  const props = new Map<string, string>()
  const element = {
    natural,
    clientWidth: width,
    looks: 0,
    style: {
      getPropertyValue: (name: string) => props.get(name) ?? '',
      setProperty: (name: string, value: string) => void props.set(name, value),
    },
    get scrollWidth() {
      element.looks += 1
      const fit = Number(props.get('--fit') ?? '1')
      return Math.max(element.clientWidth, Math.round(element.natural * fit) + 3)
    },
    fit: () => Number(props.get('--fit') ?? '1'),
  }
  return element
}

/** The answer the old one-step-at-a-time loop gave, worked out directly. */
function largestThatFits(natural: number, width: number, floor = 0.4) {
  for (let scale = 1; scale > floor; scale = Math.round((scale - 0.05) * 100) / 100) {
    if (Math.round(natural * scale) + 3 <= width + 1) return scale
  }
  return floor
}

test('a short reading stays full size and nothing is written', () => {
  const el = fake(120)
  fitToWidth(el as unknown as HTMLElement)
  assert.equal(el.fit(), 1)
  assert.equal(el.looks, 1)
})

test('a long reading lands on the largest step that fits', () => {
  for (const natural of [301, 330, 400, 455, 512, 600, 640, 700]) {
    const el = fake(natural)
    fitToWidth(el as unknown as HTMLElement)
    assert.equal(el.fit(), largestThatFits(natural, 300), `natural ${natural}`)
    assert.ok(el.looks <= 3, `natural ${natural} took ${el.looks} looks`)
  }
})

test('it never goes below the floor', () => {
  const el = fake(5000)
  fitToWidth(el as unknown as HTMLElement)
  assert.equal(el.fit(), 0.4)
})

test('a reading that gets shorter grows back', () => {
  const el = fake(600)
  fitToWidth(el as unknown as HTMLElement)
  assert.ok(el.fit() < 1)
  el.natural = 200
  fitToWidth(el as unknown as HTMLElement)
  assert.equal(el.fit(), 1)
  el.natural = 450
  fitToWidth(el as unknown as HTMLElement)
  assert.equal(el.fit(), largestThatFits(450, 300))
})

test('a wider screen lets a fitted reading grow', () => {
  const el = fake(450)
  fitToWidth(el as unknown as HTMLElement)
  el.clientWidth = 600
  fitToWidth(el as unknown as HTMLElement)
  assert.equal(el.fit(), 1)
})
