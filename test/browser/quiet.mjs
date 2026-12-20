/**
 * What the built app asks the network for, and how often.
 *
 * The other suites check what is on screen. This one checks the traffic
 * behind it, on a production build with its service worker, so a change that
 * asks the same thing twice, polls, or retries in a loop shows up here even
 * when the screen looks right. It also prints what one cold open costs.
 *
 * With QUIET_URL set it measures that address instead of building one, for a
 * look at the live site. QUIET_REPORT=1 prints the problems without failing,
 * since the live site is whatever main last published.
 */
import { spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { browser as launch, tally, KEY } from './harness.mjs'

// Without this, Playwright does not report what the service worker itself
// fetches, so the offline copy and the update checks would read as zero.
process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS = '1'

const RATES = /api\.frankfurter\.(app|dev)\//
const ANSWER = { base: 'USD', date: '2026-09-02', rates: { EUR: 0.9, GBP: 0.78, CAD: 1.35, JPY: 148 } }

let base = process.env.QUIET_URL
let server = null
let out = null
if (!base) {
  const root = new URL('../../', import.meta.url).pathname
  out = mkdtempSync(join(tmpdir(), 'cipher-quiet-'))
  const built = spawnSync(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], {
    cwd: root,
    stdio: 'inherit',
    env: { ...process.env, BASE_PATH: '/' },
  })
  if (built.status !== 0) process.exit(1)
  const TYPES = {
    '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png',
    '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.json': 'application/json',
  }
  server = createServer((req, res) => {
    let path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    if (path.endsWith('/')) path += 'index.html'
    const file = join(out, path)
    if (!file.startsWith(out) || !existsSync(file)) {
      res.writeHead(404)
      res.end()
      return
    }
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream', 'Cache-Control': 'no-cache' })
    res.end(readFileSync(file))
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  base = `http://127.0.0.1:${server.address().port}/`
}
const report = process.env.QUIET_REPORT === '1'
const origin = new URL(base).origin

const browser = await launch()
const t = tally(`traffic (${report ? 'report only, ' : ''}${base})`)
const context = await browser.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true })
// The browser's own look for a newer service worker does not show up as a
// request, so count the calls that start one instead.
await context.addInitScript(() => {
  window.__updateChecks = 0
  const proto = window.ServiceWorkerRegistration?.prototype
  if (!proto) return
  const original = proto.update
  proto.update = function (...args) {
    window.__updateChecks += 1
    return original.apply(this, args)
  }
})
const page = await context.newPage()
const noise = []
page.on('pageerror', (error) => noise.push(String(error)))
page.on('console', (message) => {
  if (message.type() === 'error') noise.push(message.text())
})

// Every request the page or its service worker makes, with where it was answered.
const log = []
let phase = 'cold'
context.on('requestfinished', async (request) => {
  const response = await request.response()
  const sizes = await request.sizes().catch(() => ({ responseBodySize: 0 }))
  log.push({
    phase,
    url: request.url(),
    worker: Boolean(request.serviceWorker()),
    cached: response ? response.fromServiceWorker() : false,
    bytes: sizes.responseBodySize,
  })
})
context.on('requestfailed', (request) => log.push({ phase, url: request.url(), worker: Boolean(request.serviceWorker()), failed: true, bytes: 0 }))
// Rates come from a stand-in, so the count is ours and not the live service's mood.
await context.route(RATES, (route) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ANSWER) }))

const inPhase = (name) => log.filter((entry) => entry.phase === name)
const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`

// 1. A first visit: nothing kept, no service worker yet.
const started = Date.now()
await page.goto(base, { waitUntil: 'load' })
const loadMs = Date.now() - started
await page.waitForSelector('.answer', { timeout: 15000 })
const drawnMs = Date.now() - started
const timing = await page.evaluate(() => {
  const [nav] = performance.getEntriesByType('navigation')
  const paint = performance.getEntriesByName('first-contentful-paint')[0]
  return { domReady: Math.round(nav?.domContentLoadedEventEnd ?? 0), paint: Math.round(paint?.startTime ?? 0) }
})
await page.waitForLoadState('networkidle')
// The service worker fills its copy in the background; let it finish.
await page.evaluate(() => navigator.serviceWorker?.ready.then(() => true))
await page.waitForTimeout(1500)
const cold = inPhase('cold')
const coldPage = cold.filter((entry) => !entry.worker)
const coldWorker = cold.filter((entry) => entry.worker)
console.log(
  `  first visit: page drawn in ${drawnMs} ms (first paint ${timing.paint} ms, document ready ${timing.domReady} ms, load ${loadMs} ms), ` +
    `${coldPage.length} page requests (${kb(coldPage.reduce((sum, entry) => sum + entry.bytes, 0))}), ` +
    `${coldWorker.length} offline-copy requests (${kb(coldWorker.reduce((sum, entry) => sum + entry.bytes, 0))})`,
)

// The page itself should not fetch any one address twice on the way in.
const counts = (entries) => {
  const seen = new Map()
  for (const entry of entries) seen.set(entry.url, (seen.get(entry.url) ?? 0) + 1)
  return [...seen].filter(([, n]) => n > 1)
}
for (const [url, n] of counts(coldPage)) t.note(`first visit asked for ${url.replace(origin, '')} ${n} times`)
t.ok('the first visit does not ask for rates', !coldPage.some((entry) => RATES.test(entry.url)))

// 2. Coming back: the service worker answers, and the network is left alone.
phase = 'warm'
await page.reload({ waitUntil: 'load' })
await page.waitForSelector('.answer', { timeout: 15000 })
await page.waitForLoadState('networkidle')
await page.waitForTimeout(800)
const warm = inPhase('warm').filter((entry) => !entry.worker)
const warmNetwork = warm.filter((entry) => !entry.cached && new URL(entry.url).origin === origin)
console.log(`  second visit: ${warm.length} page requests, ${warmNetwork.length} of them past the offline copy`)
// The service worker script itself is checked by the browser on every
// navigation; that one is expected. Anything else should come from the copy.
const extra = warmNetwork.filter((entry) => !/\/(sw|registerSW)\.js(\?|$)/.test(entry.url))
t.ok(`a second visit is served from the offline copy${extra.length ? `: ${extra.map((entry) => entry.url.replace(origin, '')).join(', ')}` : ''}`, extra.length === 0)

// 3. Currency, opened again and again: one request for the rates, not one per opening.
phase = 'rates'
await page.evaluate(([key]) => {
  localStorage.removeItem('calculator.rates.v1')
  localStorage.setItem(key, JSON.stringify({ mode: 'tools', tool: 'currency' }))
}, [KEY])
for (let i = 0; i < 4; i++) {
  await page.reload({ waitUntil: 'load' })
  await page.waitForSelector('.rates-bar', { timeout: 15000 })
  await page.waitForTimeout(300)
}
const rateAsks = inPhase('rates').filter((entry) => RATES.test(entry.url) && !entry.worker)
console.log(`  currency opened 4 times: rates asked for ${rateAsks.length} times`)
t.is('rates are asked for once across four openings', rateAsks.length, 1)

// 4. Back on the calculator and left alone: nothing in the background.
phase = 'idle'
await page.evaluate(([key]) => localStorage.setItem(key, JSON.stringify({ mode: 'calculate' })), [KEY])
await page.reload({ waitUntil: 'networkidle' })
await page.waitForSelector('.answer', { timeout: 15000 })
await page.waitForTimeout(500)
const before = log.length
await page.waitForTimeout(20000)
const idle = log.slice(before).filter((entry) => !entry.worker)
console.log(`  20 seconds idle: ${idle.length} requests`)
t.is('an idle calculator makes no requests', idle.length, 0)

// 5. Flicking away and back many times: the update check is spaced out.
phase = 'flick'
const checksBefore = await page.evaluate(() => window.__updateChecks)
await page.evaluate(async () => {
  let hidden = false
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (hidden ? 'hidden' : 'visible') })
  for (let i = 0; i < 10; i++) {
    hidden = !hidden
    document.dispatchEvent(new Event('visibilitychange'))
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
})
await page.waitForTimeout(1500)
const checks = (await page.evaluate(() => window.__updateChecks)) - checksBefore
console.log(`  hidden and shown 5 times: ${checks} update checks`)
// The first return looks; the rest fall inside the minute it waits between looks.
t.is('switching apps checks for an update once, not every time', checks, 1)

const failed = log.filter((entry) => entry.failed && !RATES.test(entry.url))
for (const entry of failed) t.note(`a request failed: ${entry.url.replace(origin, '')}`)

await context.close()
await browser.close()
if (server) server.close()
if (out) rmSync(out, { recursive: true, force: true })
t.done(noise)
if (report) process.exitCode = 0
