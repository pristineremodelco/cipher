import { Fragment, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { calculate, formatNumber, plainNumber } from './lib/calc'
import { backspaceAt, chunkRuns, chunksOf, deleteAt, expressionOf, kindOf, pastedKeys, pressAt, pressValue, seed, type Caret } from './lib/calcinput'
import { addEntry, clearUnsaved, loadTape, saveTape, type Tape, type TapeEntry } from './lib/calctape'
import { uid } from './lib/uid'
import { KEY_HINTS, ROWS, SCIENTIFIC, TYPED, type Key } from './components/keys'
import { Backspace, Clock, Gear, Mark } from './components/Icons'
import { Converter, KeyList, SettingsPanel, Tools, warmScreens } from './components/screens'
import { Confirm } from './components/Confirm'
import { HistoryList } from './components/History'
import { Sheet } from './components/Sheet'
import { useMedia } from './components/useSheet'
import { fitToWidth, onReflow } from './components/fit'
import { copyText, isNativeApp, shareText } from './native'
import { useBuzz, useSettings, useSpell } from './store'

export default function App() {
  const { settings, set } = useSettings()
  const t = useSpell()
  const [chunks, setChunks] = useState<string[]>([])
  /** Where the next key lands, when somebody has tapped into the sum; null is the end. */
  const [caret, setCaret] = useState<Caret>(null)
  const [tape, setTape] = useState<Tape>(() => loadTape())
  const [sciOpen, setSciOpen] = useState(false)
  const [tapeOpen, setTapeOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  /** The list of keyboard keys, opened with the ? key. */
  const [keysOpen, setKeysOpen] = useState(false)
  /**
   * Wide enough, and tall enough, that the history can sit beside the keypad
   * rather than over it. A laptop, a desktop, a tablet on its side.
   */
  const wide = useMedia('(min-width: 1180px) and (min-height: 640px)')
  const besideOn = wide && settings.keepHistory && settings.historyBeside
  const [copied, setCopied] = useState(false)
  /**
   * True from an equals until the next press. A digit then starts a new sum,
   * where an operator carries the answer on into the next one, which is what a
   * pocket calculator has always done.
   */
  const [settled, setSettled] = useState(false)
  /**
   * Set only by pressing equals on an expression that has not finished. Every
   * expression is unfinished while it is being typed, so saying so on each key
   * is noise; saying it when somebody asks for an answer and there is none to
   * give is the one moment it is worth saying.
   */
  const [asked, setAsked] = useState(false)
  /**
   * What was keyed in to produce the answer now on the display. Kept so the
   * working stays legible above the result rather than being replaced by it
   * the instant equals is pressed.
   */
  const [worked, setWorked] = useState('')
  const workingLine = useRef<HTMLDivElement>(null)
  const answerLine = useRef<HTMLButtonElement>(null)
  const holdTimer = useRef<number | null>(null)
  const copiedTimer = useRef<number | null>(null)
  const cleared = useRef(false)

  useEffect(() => {
    saveTape(tape)
  }, [tape])

  // Once the calculator is up, fetch the other screens in the background.
  useEffect(warmScreens, [])

  const format = useMemo(
    () => ({ decimals: settings.decimals, grouping: settings.grouping, padDecimals: settings.padDecimals }),
    [settings.decimals, settings.grouping, settings.padDecimals],
  )

  const expression = expressionOf(chunks)
  const result = useMemo(() => calculate(expression, settings.angle), [expression, settings.angle])
  /**
   * The last answer, for the Ans key. Kept apart from the history, which it
   * used to be read from: with history off, equals writes nothing there, and
   * Ans gave 0 or whatever was answered before history was turned off.
   */
  const [lastAnswer, setLastAnswer] = useState(() => tape.entries[0]?.value ?? 0)

  /**
   * A long answer steps down in size until it fits on one line, rather than
   * wrapping onto a second one, which would grow the display and shrink every
   * key. Measured, not guessed from its length: how much fits depends on the
   * width of the phone and the text size chosen, and only the page knows both.
   */
  const fitAnswer = useCallback(() => fitToWidth(answerLine.current), [])

  // Only when what is drawn, or the size it is drawn at, can have changed.
  useLayoutEffect(fitAnswer, [fitAnswer, result, format, copied, settings.displayScale, settings.textSize, settings.fontId, settings.boldText])

  useEffect(() => {
    const display = answerLine.current?.parentElement
    if (!display || typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(() => fitAnswer())
    watch.observe(display)
    const stop = onReflow(fitAnswer)
    return () => {
      watch.disconnect()
      stop()
    }
  }, [fitAnswer, settings.mode])

  // The working line keeps the end of the sum in view, which is where the next
  // key lands, whenever what it shows changes.
  useEffect(() => {
    const line = workingLine.current
    if (!line) return
    const mark = line.querySelector('.caret')
    if (!mark) {
      line.scrollTop = line.scrollHeight
      return
    }
    const box = line.getBoundingClientRect()
    const at = mark.getBoundingClientRect()
    if (at.top < box.top || at.bottom > box.bottom) line.scrollTop += at.top - box.top - (box.height - at.height) / 2
  }, [expression, settled, worked, caret])

  const buzz = useBuzz()

  const key = useCallback(
    (pressed: string) => {
      buzz()
      setCopied(false)
      setAsked(false)
      // After an answer, a digit, a constant or a recalled value starts
      // again; an operator keeps the answer and works on from it.
      const fresh = /^[0-9.]$|^00$/.test(pressed) || pressed === 'ans' || kindOf(pressed) === 'constant'
      const base = settled && fresh ? [] : chunks
      // Ans is one value put in whole, not digits typed one after another.
      const next =
        pressed === 'ans'
          ? pressAt(base, settled ? null : caret, plainNumber(lastAnswer), pressValue)
          : pressAt(base, settled ? null : caret, pressed)
      setChunks(next.chunks)
      setCaret(next.caret)
      setSettled(false)
    },
    [buzz, caret, chunks, lastAnswer, settled],
  )

  /** A stored number put back in whole, the way Ans is: memory recall. */
  const recall = useCallback(
    (value: number) => {
      buzz()
      setCopied(false)
      setAsked(false)
      const next = pressAt(settled ? [] : chunks, settled ? null : caret, plainNumber(value), pressValue)
      setChunks(next.chunks)
      setCaret(next.caret)
      setSettled(false)
    },
    [buzz, caret, chunks, settled],
  )

  const clear = useCallback(() => {
    buzz()
    setCopied(false)
    setAsked(false)
    setChunks([])
    setCaret(null)
    setSettled(false)
  }, [buzz])

  const rub = useCallback(() => {
    buzz()
    setCopied(false)
    setAsked(false)
    const next = backspaceAt(chunks, settled ? null : caret)
    setChunks(next.chunks)
    setCaret(next.caret)
    setSettled(false)
  }, [buzz, caret, chunks, settled])

  /** The Delete key: the piece after the cursor goes, and the cursor stays put. */
  const rubForward = useCallback(() => {
    if (settled) return
    const next = deleteAt(chunks, caret)
    if (next.chunks === chunks) return
    buzz()
    setCopied(false)
    setAsked(false)
    setChunks(next.chunks)
    setCaret(next.caret)
  }, [buzz, caret, chunks, settled])

  /**
   * A pasted sum, pressed in key by key at the cursor so it follows the same
   * rules as typing it would. After an answer it starts a new sum, the way a
   * digit does. Returns false when the text was not a sum at all.
   */
  const paste = useCallback(
    (text: string): boolean => {
      const keys = pastedKeys(text)
      if (!keys) return false
      // After an answer, a pasted sum starts again, unless it opens with an
      // operator, which works on from the answer the way a key would.
      const carry = kindOf(keys[0]) === 'operator'
      let edit = settled ? { chunks: carry ? chunks : [], caret: null as Caret } : { chunks, caret }
      for (const pressed of keys) edit = pressAt(edit.chunks, edit.caret, pressed)
      buzz()
      setCopied(false)
      setAsked(false)
      setChunks(edit.chunks)
      setCaret(edit.caret)
      setSettled(false)
      return true
    },
    [buzz, caret, chunks, settled],
  )

  /**
   * A tap in the working line puts the caret at the nearest gap between two
   * pieces of the sum. After equals the working is still on show, and a tap
   * there opens it again to be changed, the answer giving way to it; that is
   * why this is a setting, for anyone who would rather it could not happen.
   */
  const placeCaret = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!settings.editInSum) return
      // A drag to select text for copying is not a tap.
      if (window.getSelection()?.toString()) return
      const shown = settled ? chunksOf(worked) : chunks
      if (!shown.length) return
      const piece = (event.target as HTMLElement).closest<HTMLElement>('[data-index]')
      let at = shown.length
      if (piece) {
        const box = piece.getBoundingClientRect()
        at = Number(piece.dataset.index) + (event.clientX > box.left + box.width / 2 ? 1 : 0)
      }
      if (settled) {
        setChunks(shown)
        setSettled(false)
      }
      setCaret(at >= shown.length ? null : at)
      setAsked(false)
      buzz()
    },
    [buzz, chunks, settings.editInSum, settled, worked],
  )

  const equals = useCallback(() => {
    // Equals again on an answer already given used to file the bare answer as
    // a second history entry and replace the working above it with that number.
    if (settled) return
    if (!result.ok) {
      // Asking for an answer that cannot be given is the moment to say why.
      if (result.unfinished) {
        buzz()
        setAsked(true)
      }
      return
    }
    buzz()
    setCopied(false)
    setAsked(false)
    const entry: TapeEntry = {
      id: uid(),
      expression,
      value: result.value,
      at: Date.now(),
    }
    if (settings.keepHistory) {
      setTape((current) => addEntry(current, entry))
    }
    setChunks(seed(plainNumber(result.value)))
    setCaret(null)
    setWorked(expression)
    setSettled(true)
    setLastAnswer(result.value)
  }, [buzz, expression, result, settings.keepHistory, settled])

  const memoryAdd = useCallback(
    (direction: 1 | -1) => {
      if (!result.ok) return
      buzz()
      setTape((current) => ({ ...current, memory: current.memory + direction * result.value }))
    },
    [buzz, result],
  )

  /**
   * Anything a keyboard can send, routed through the same rules as the pad.
   * The listener stays put. The function it calls is swapped after each
   * render, so a keystroke does not take the listener down and put it back.
   */
  const onKey = (event: KeyboardEvent) => {
    // Alt with a number or H moves between screens from anywhere, a text box
    // included, by the key's place rather than its character: on a Mac,
    // Option and 1 types a character of its own.
    if (event.altKey && !event.ctrlKey && !event.metaKey) {
      if (settingsOpen) return
      const to = ({ Digit1: 'calculate', Digit2: 'convert', Digit3: 'tools' } as const)[event.code as 'Digit1']
      if (to) {
        event.preventDefault()
        setSciOpen(false)
        setTapeOpen(false)
        setKeysOpen(false)
        set({ mode: to })
        return
      }
      if (event.code === 'KeyH' && settings.keepHistory) {
        event.preventDefault()
        setSciOpen(false)
        setKeysOpen(false)
        if (settings.mode !== 'calculate') set({ mode: 'calculate' })
        toggleHistory()
      }
      return
    }
    if (event.metaKey || event.ctrlKey || event.altKey) return

    // Escape closes the sheet on top, from wherever focus is inside it.
    if (event.key === 'Escape' && (keysOpen || sciOpen || tapeOpen || settingsOpen)) {
      event.preventDefault()
      if (keysOpen) setKeysOpen(false)
      else if (sciOpen) setSciOpen(false)
      else if (tapeOpen) setTapeOpen(false)
      else setSettingsOpen(false)
      return
    }
    const target = event.target as HTMLElement | null
    if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
    // The panels, the sheets and the converter are ordinary screens with their
    // own controls; the pad should not be taking keys out from under them.
    // With the history open, Enter on its Done button ran equals on the sum
    // hidden behind it instead.
    if (settingsOpen || tapeOpen || sciOpen || keysOpen || settings.mode !== 'calculate') return
    if (event.key === '?') {
      event.preventDefault()
      setKeysOpen(true)
      return
    }
    // With nothing open, Escape is the clear key, as it is on a desktop
    // calculator.
    if (event.key === 'Escape') {
      event.preventDefault()
      if (chunks.length || settled) clear()
      return
    }
    // Enter on a button reached with the keyboard presses that button. After
    // a key was tapped, focus sits on it without showing, and Enter is still
    // equals, as it is on any calculator.
    if (event.key === 'Enter' && target?.tagName === 'BUTTON' && target.matches(':focus-visible')) return
    if (event.key === 'Enter' || event.key === '=') {
      event.preventDefault()
      equals()
      return
    }
    if (settings.editInSum && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      event.preventDefault()
      const shown = settled ? chunksOf(worked) : chunks
      if (settled) {
        setChunks(shown)
        setSettled(false)
      }
      const now = settled || caret === null ? shown.length : caret
      const to =
        event.key === 'Home' ? 0 : event.key === 'End' ? shown.length : now + (event.key === 'ArrowLeft' ? -1 : 1)
      const clamped = Math.max(0, Math.min(shown.length, to))
      setCaret(clamped >= shown.length ? null : clamped)
      return
    }
    if (event.key === 'Backspace') {
      event.preventDefault()
      rub()
      return
    }
    if (event.key === 'Delete') {
      event.preventDefault()
      rubForward()
      return
    }
    if (/^[0-9]$/.test(event.key)) {
      event.preventDefault()
      key(event.key)
      return
    }
    const mapped = TYPED[event.key.toLowerCase()]
    if (mapped) {
      event.preventDefault()
      key(mapped)
    }
  }
  const onKeyRef = useRef(onKey)
  useEffect(() => {
    onKeyRef.current = onKey
  })
  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKeyRef.current(event)
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [])
  useEffect(
    () => () => {
      if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current)
    },
    [],
  )

  /**
   * Copy and paste with the keyboard. Taken as the browser's own copy and
   * paste rather than as Ctrl and C, so the menus, Cmd on a Mac and a phone's
   * paste all land here too, and no permission is asked for. Copy gives the
   * answer only when nothing is selected: a selected stretch of the working is
   * copied as it would be anywhere else.
   */
  const onClip = (event: ClipboardEvent) => {
    if (settingsOpen || tapeOpen || sciOpen || keysOpen || settings.mode !== 'calculate') return
    const focus = document.activeElement
    if (focus && ['INPUT', 'TEXTAREA', 'SELECT'].includes(focus.tagName)) return
    if (event.type === 'copy') {
      if (window.getSelection()?.toString() || !result.ok || !event.clipboardData) return
      event.clipboardData.setData('text/plain', plainNumber(result.value))
      event.preventDefault()
      flashCopied()
      return
    }
    const text = event.clipboardData?.getData('text/plain') ?? ''
    if (paste(text)) event.preventDefault()
  }
  const onClipRef = useRef(onClip)
  useEffect(() => {
    onClipRef.current = onClip
  })
  useEffect(() => {
    const listen = (event: ClipboardEvent) => onClipRef.current(event)
    window.addEventListener('copy', listen)
    window.addEventListener('paste', listen)
    return () => {
      window.removeEventListener('copy', listen)
      window.removeEventListener('paste', listen)
    }
  }, [])

  /**
   * The history button. On a wide screen it shows or hides the panel beside
   * the keypad, and that choice is remembered; anywhere else it opens the
   * sheet.
   */
  function toggleHistory() {
    if (wide) set({ historyBeside: !settings.historyBeside })
    else setTapeOpen((open) => !open)
  }

  /** Holding the rub-out clears the lot, which is the one gesture worth having. */
  function holdStart() {
    cleared.current = false
    // A second finger down before the first lifts must not leave a timer
    // behind that clears the sum after an ordinary tap.
    if (holdTimer.current !== null) window.clearTimeout(holdTimer.current)
    holdTimer.current = window.setTimeout(() => {
      cleared.current = true
      clear()
    }, 420)
  }
  function holdEnd(fire: boolean) {
    if (holdTimer.current !== null) {
      window.clearTimeout(holdTimer.current)
      holdTimer.current = null
      if (fire && !cleared.current) rub()
    }
  }

  function flashCopied() {
    setCopied(true)
    if (copiedTimer.current !== null) window.clearTimeout(copiedTimer.current)
    copiedTimer.current = window.setTimeout(() => {
      copiedTimer.current = null
      setCopied(false)
    }, 1400)
  }

  async function copyAnswer() {
    if (!result.ok) return
    try {
      await copyText(plainNumber(result.value))
      flashCopied()
    } catch {
      /* no clipboard permission: the number is on screen either way */
    }
  }

  async function shareAnswer() {
    if (!result.ok) return
    try {
      await shareText(plainNumber(result.value))
    } catch {
      /* the share sheet was closed */
    }
  }

  const answer = result.ok ? formatNumber(result.value, format) : ''
  const unsaved = tape.entries.filter((entry) => !entry.saved).length

  function renderKey(item: Key) {
    const label = item.label
    const send = item.press ?? label
    const onPress = label === 'C' ? clear : label === '=' ? equals : () => key(send)
    return (
      <button
        key={label}
        className="key"
        data-kind={item.kind}
        data-span={settings.zeroKey === 'wide' && label === '0' ? 'two' : undefined}
        aria-label={t(item.aria ?? label)}
        // The keyboard key that does the same, for a pointer resting on it.
        title={KEY_HINTS[label] ? `${t(item.aria ?? label)} (${KEY_HINTS[label]})` : undefined}
        // Equals stays live on an expression that is merely unfinished, so
        // pressing it gets an answer to why rather than nothing at all. A dead
        // key on a touchscreen tells you neither that it did nothing nor why.
        disabled={label === '=' && !result.ok && !result.unfinished}
        onClick={onPress}
      >
        {label}
      </button>
    )
  }

  /** A sheet is over the app, so what is behind it is out of reach of Tab and of a screen reader. */
  const covered = sciOpen || tapeOpen || settingsOpen || keysOpen

  /** Back in the pieces it was typed as, so it can be edited rather than only rubbed out whole. */
  // Kept the same from one key press to the next, with the list itself
  // memoised, so the history beside the keypad is not drawn again, row by
  // row, every time a digit goes in. They only call setters, which never
  // change, so nothing needs listing.
  const putWorking = useCallback((entry: TapeEntry) => {
    setChunks(chunksOf(entry.expression))
    setCaret(null)
    setSettled(false)
    setTapeOpen(false)
  }, [])
  const putAnswer = useCallback((entry: TapeEntry) => {
    setChunks(seed(plainNumber(entry.value)))
    setCaret(null)
    setWorked(entry.expression)
    setSettled(true)
    // The answer on show is the one Ans means.
    setLastAnswer(entry.value)
    setTapeOpen(false)
  }, [])
  const clearHistory = (
    <Confirm
      ask={unsaved === tape.entries.length ? `Clear all ${unsaved}?` : `Clear ${unsaved} unsaved?`}
      disabled={!unsaved}
      onConfirm={() => setTape(clearUnsaved)}
    >
      Clear
    </Confirm>
  )

  return (
    <div className="app">
      <header className="bar" inert={covered}>
        <div className="brand">
          <Mark />
          <h1>Cipher</h1>
        </div>
        {/* Two surfaces, one switch, always in the same place. Converting is
            not a thing buried behind a menu here: for plenty of people it is
            the reason the app is installed at all. */}
        <nav className="modes" aria-label="What this is showing">
          <button
            className="mode"
            aria-pressed={settings.mode === 'calculate'}
            data-active={settings.mode === 'calculate'}
            onClick={() => set({ mode: 'calculate' })}
          >
            Calculate
          </button>
          <button
            className="mode"
            aria-pressed={settings.mode === 'convert'}
            data-active={settings.mode === 'convert'}
            onClick={() => set({ mode: 'convert' })}
          >
            Convert
          </button>
          <button
            className="mode"
            aria-pressed={settings.mode === 'tools'}
            data-active={settings.mode === 'tools'}
            onClick={() => set({ mode: 'tools' })}
          >
            Tools
          </button>
        </nav>
        <div className="bar-actions">
          {/* History only means something on the calculator, but its place is
              kept on the other two, hidden and out of reach. Taking it away
              re-centred the switch every time the tab changed, so the one
              control meant to stay put slid sideways under the thumb. */}
          {settings.keepHistory ? (
            <button
              className="chip"
              aria-pressed={wide ? besideOn : tapeOpen}
              aria-label="History"
              title="History"
              data-placeholder={settings.mode !== 'calculate'}
              inert={settings.mode !== 'calculate'}
              onClick={toggleHistory}
            >
              <Clock />
            </button>
          ) : null}
          <button className="chip" aria-label="Settings" title="Settings" onClick={() => setSettingsOpen(true)}>
            <Gear />
          </button>
        </div>
      </header>

      <div className="desk" inert={covered}>
      <main className="work">
        <Suspense fallback={null}>
          {settings.mode === 'convert' ? <Converter /> : null}
          {settings.mode === 'tools' ? <Tools /> : null}
        </Suspense>
        {settings.mode === 'calculate' ? (
        <>
        <section className="display">
          <div
            className="expression"
            role="group"
            aria-label="Expression"
            data-settled={settled}
            data-editable={settings.editInSum}
            ref={workingLine}
            onClick={placeCaret}
          >
            <div className="expression-text">
              {chunkRuns(settled ? chunksOf(worked) : chunks, settings.grouping).map((run, index) => (
                <Fragment key={index}>
                  {caret === index && !settled ? <span className="caret" aria-hidden="true" /> : null}
                  <span data-kind={run.kind} data-index={index}>
                    {run.text}
                  </span>
                  {/* A line may break after an operator rather than inside a number. */}
                  {run.kind === 'operator' ? <wbr /> : null}
                </Fragment>
              ))}
            </div>
          </div>
          <button
            className="answer"
            data-settled={settled}
            ref={answerLine}
            aria-live="polite"
            aria-label={answer ? `Answer ${answer}. Tap to copy.` : 'No answer yet'}
            title={answer ? 'Copy' : undefined}
            onClick={copyAnswer}
          >
            {copied ? 'Copied' : answer}
          </button>
          {!result.ok && result.error && chunks.length && (!result.unfinished || asked) ? (
            <p className="error">{result.error}</p>
          ) : null}
          <div className="utility">
            {/* Share is only offered inside the installed app. On the site the
                answer is already the copy button, and a second control there
                would be in the way. */}
            {isNativeApp() && result.ok ? (
              <button className="util" type="button" data-cipher-share onClick={shareAnswer}>
                Share
              </button>
            ) : null}
            {/* Degrees or radians sits with the maths rather than in the bar:
                it means nothing until a trig key is pressed, and the key that
                opens those is the one beside it. */}
            <button
              className="util angle"
              aria-pressed={settings.angle === 'rad'}
              title="Degrees or radians"
              onClick={() => set({ angle: settings.angle === 'deg' ? 'rad' : 'deg' })}
            >
              {settings.angle === 'deg' ? 'DEG' : 'RAD'}
            </button>
            <button
              className="util more"
              aria-label="Scientific functions"
              aria-expanded={sciOpen}
              onClick={() => setSciOpen(true)}
            >
              ⋯
            </button>
            <button className="util" aria-label="Power" onClick={() => key('^')}>
              ^
            </button>
            <button
              className="util rub"
              aria-label="Backspace. Hold to clear."
              title="Backspace. Hold to clear."
              onPointerDown={holdStart}
              onPointerUp={() => holdEnd(true)}
              onPointerLeave={() => holdEnd(false)}
              // A keyboard or screen reader presses it without a pointer at all.
              onClick={(e) => {
                if (e.detail === 0) rub()
              }}
              // A long press is the gesture here, not a request for a menu.
              onContextMenu={(e) => e.preventDefault()}
            >
              <Backspace />
            </button>
          </div>
        </section>

        {settings.memoryRow ? (
          <div className="memory">
            <span className="memory-value" data-on={tape.memory !== 0}>
              M {formatNumber(tape.memory, format)}
            </span>
            <button className="chip" onClick={() => setTape((c) => ({ ...c, memory: 0 }))}>
              MC
            </button>
            <button className="chip" disabled={!tape.memory} onClick={() => recall(tape.memory)}>
              MR
            </button>
            <button className="chip" disabled={!result.ok} onClick={() => memoryAdd(1)}>
              M+
            </button>
            <button className="chip" disabled={!result.ok} onClick={() => memoryAdd(-1)}>
              M−
            </button>
          </div>
        ) : null}

        <div className="pads">
          {/* On a wide screen there is room to leave the scientific set out on
              the desk. Narrower than that it lives behind the ⋯ key, and the
              stylesheet decides which, since the answer is the width and not
              anything worth making a setting of. */}
          <div className="sci-pad" role="group" aria-label="Scientific functions">
            {SCIENTIFIC.map((item) => (
              <button
                key={item.label}
                className="key"
                data-kind="action"
                aria-label={item.aria ?? item.label}
                onClick={() => key(item.press)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="pad">
            {ROWS.map((row, index) => (
              <div className="row" key={index}>
                {settings.layout === 'left' ? renderKey(row.side) : null}
                {row.main
                  .filter((item) => !(settings.zeroKey === 'wide' && item.label === '00'))
                  .map((item) => renderKey(item))}
                {settings.layout === 'right' ? renderKey(row.side) : null}
              </div>
            ))}
          </div>
        </div>
        </>
        ) : null}
      </main>
      {/* On a wide screen the history stays open beside the keypad, so an
          answer from earlier is a glance away rather than a sheet away. */}
      {besideOn && settings.mode === 'calculate' ? (
        <aside className="side-history" aria-label="History">
          <div className="sheet-head">
            <h2>History</h2>
            <div className="sheet-head-actions">{clearHistory}</div>
          </div>
          <HistoryList tape={tape} setTape={setTape} format={format} onWorking={putWorking} onAnswer={putAnswer} />
        </aside>
      ) : null}
      </div>

      {sciOpen ? (
        <Sheet className="sci-sheet" label="Scientific functions" onClose={() => setSciOpen(false)}>
          <div className="sci-grid">
            {SCIENTIFIC.map((item) => (
              <button
                key={item.label}
                className="key"
                data-kind="action"
                aria-label={item.aria ?? item.label}
                onClick={() => {
                  key(item.press)
                  setSciOpen(false)
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
          <button className="ghost" onClick={() => setSciOpen(false)}>
            Cancel
          </button>
        </Sheet>
      ) : null}

      {tapeOpen && !besideOn ? (
        <Sheet className="tape-sheet" label="History" onClose={() => setTapeOpen(false)}>
          <div className="sheet-head">
            <h2>History</h2>
            <div className="sheet-head-actions">
              {clearHistory}
              <button className="ghost" onClick={() => setTapeOpen(false)}>
                Done
              </button>
            </div>
          </div>
          <HistoryList tape={tape} setTape={setTape} format={format} onWorking={putWorking} onAnswer={putAnswer} />
        </Sheet>
      ) : null}

      {keysOpen ? (
        <Sheet className="keys-sheet" label="Keyboard keys" onClose={() => setKeysOpen(false)}>
          <div className="sheet-head">
            <h2>Keyboard keys</h2>
            <button className="ghost" onClick={() => setKeysOpen(false)}>
              Done
            </button>
          </div>
          <Suspense fallback={null}>
            <KeyList />
          </Suspense>
        </Sheet>
      ) : null}

      {settingsOpen ? (
        <Suspense fallback={null}>
          <SettingsPanel onClose={() => setSettingsOpen(false)} />
        </Suspense>
      ) : null}
    </div>
  )
}

