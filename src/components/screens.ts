import { createElement, lazy, type ComponentType } from 'react'

/**
 * The screens that are not on show when the app opens: Convert, Tools,
 * Settings and the list of keyboard keys.
 *
 * Each is its own file, so the first paint only has to read the calculator.
 * `warmScreens` starts fetching all of them as soon as the calculator has
 * drawn, so by the time anybody taps one it is already here, and from then on
 * it draws straight away, in the same frame as the tap. That also means a
 * session has every file it needs before an update can replace them on the
 * server. Only a tap that beats the fetch waits for it.
 */
function screen<P extends object>(load: () => Promise<ComponentType<P>>) {
  let ready: ComponentType<P> | null = null
  const fetch = () =>
    load().then((component) => {
      ready = component
      return component
    })
  const Waiting = lazy(() => fetch().then((component) => ({ default: component })))
  // React's own lazy waits a turn even for a file it already has, which
  // leaves an empty sheet on screen for a frame. Once the file is here this
  // draws the screen itself.
  function Screen(props: P) {
    return ready ? createElement(ready, props) : createElement(Waiting, props)
  }
  return { Screen, fetch }
}

const converter = screen(() => import('./Converter').then((m) => m.Converter))
const tools = screen(() => import('./Tools').then((m) => m.Tools))
const settings = screen(() => import('./SettingsPanel').then((m) => m.SettingsPanel))
const keyList = screen(() => import('./KeyList').then((m) => m.KeyList))

export const Converter = converter.Screen
export const Tools = tools.Screen
export const SettingsPanel = settings.Screen
export const KeyList = keyList.Screen

/** Fetches every screen above. Failing here is harmless: opening one tries again. */
export function warmScreens(): void {
  for (const { fetch } of [settings, converter, tools, keyList]) fetch().catch(() => undefined)
}
