import { lazy } from 'react'

/**
 * The screens that are not on show when the app opens: Convert, Tools,
 * Settings and the list of keyboard keys.
 *
 * Each is its own file, so the first paint only has to read the calculator.
 * The first draw of one of these waits a moment for its file; `warmScreens`
 * fetches all of them once the app has drawn and gone quiet, so by the time
 * anybody taps one it is already here. That also means a session has every
 * file it needs before an update can replace them on the server.
 */
const loadConverter = () => import('./Converter')
const loadTools = () => import('./Tools')
const loadSettings = () => import('./SettingsPanel')
const loadKeyList = () => import('./KeyList')

export const Converter = lazy(() => loadConverter().then((m) => ({ default: m.Converter })))
export const Tools = lazy(() => loadTools().then((m) => ({ default: m.Tools })))
export const SettingsPanel = lazy(() => loadSettings().then((m) => ({ default: m.SettingsPanel })))
export const KeyList = lazy(() => loadKeyList().then((m) => ({ default: m.KeyList })))

/** Fetches every screen above in the background. Failing here is harmless: opening one tries again. */
export function warmScreens(): void {
  const all = () => {
    for (const load of [loadSettings, loadConverter, loadTools, loadKeyList]) load().catch(() => undefined)
  }
  const idle = (window as unknown as { requestIdleCallback?: (run: () => void, options?: { timeout: number }) => void })
    .requestIdleCallback
  if (idle) idle(all, { timeout: 2000 })
  else window.setTimeout(all, 1000)
}
