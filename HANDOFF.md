# Handoff

Short current state for whichever assistant picks this up next. README.md
describes the app itself. This repository is public: nothing personal goes
in this file.

## Goal

A calculator, converter and set of tools that run entirely in the browser.
No ads, no account, no network.

## Status (how far it got)

- Main (2026-11-18) includes #1 through #12: fewer clock wakes (#1), the
  Cloudflare workflow (#2), the shorter update banner (#3), long cache for
  hashed assets (#4), shared handoff notes (#5), legal pages (#6, #7, #8),
  the thinner favicon mark (#9), the sideloadable Android app (#10) and a
  hyphen instead of an em dash for empty values (#12). #13 adds a Children
  section to the privacy policy.
- Saved history (brief 27) merged as #14 on 2026-11-19. History rows sit under the day they
  were worked out, with the time. Search, Save (kept apart from the 200 and
  left alone by Clear, up to 100), a one line Note, and Delete per row. Still
  stored only in the browser, under `calculator.tape.v1`; old saves load
  unchanged because the two new fields are optional.
- Themes, keyboard keys and desktop (brief 28) merged as #16 on 2026-11-24.
  #17, a second take on the same brief, was closed; what was unique to it
  had been folded into #16. Brass (light) and Roast (dark) palettes. Delete removes the
  piece after the cursor and Escape clears; Ctrl or Cmd C and V copy the
  answer and paste a typed sum; Alt 1, 2, 3 switch screens, Alt H shows
  history, `?` lists the keys. Pop-up sheets take focus and give it back,
  and the page behind them is inert. At 1180 by 640 and up, history sits
  beside the keypad. Pull requests now also run the browser suites on
  GitHub (the `screens` job in `checks.yml`).
- #15 rewrote the privacy policy and terms for what Cipher actually does,
  effective December 20, 2026. Merged 2026-12-20 with the owner's OK.
- Every push to `main` tests, builds and publishes to GitHub Pages at
  https://pristineremodelco.github.io/cipher/.
- The same push also runs the Cloudflare workflow, which builds for the
  root and deploys to https://cipher.pristineremodelco.workers.dev. That
  job needs two repository Actions secrets: `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID` (secret names only; values live in GitHub Actions
  or the Cloudflare dashboard, never in this public repo).
- As of 2026-11-06 both secrets are set. The Cloudflare workflow on main
  succeeded (tests, build, and `wrangler-action` deploy). Live check the
  same day: workers.dev returned HTTP 200. Pages still publishes in
  parallel.

## Why (decisions and reasons)

- The repository is public, so it holds no personal details, keys,
  prices, or env values (account ids, tokens). Secret *names* are fine;
  values stay in GitHub Actions secrets or the Cloudflare dashboard.
  PROMPT-LOG.md is ignored for that reason.
- The one allowed dash character is a lone dash standing for an empty value
  in readouts and score sheets. The browser tests expect it.
- Maskable icons keep the glyphs inside the centre circle of diameter 80%
  (the safe zone) and let the espresso tile fill the bleed. The page and
  the manifest put `?v=` on icon addresses so a browser that caches a
  favicon by its URL fetches the new drawing; the service worker ignores
  that parameter and still serves the precached file.
- The Android app loads the public site rather than only the files in the
  APK, because that is the origin the update banner already watches. The
  bundled files are the offline fallback. Release signing is read from
  environment variables or a gitignored `keystore.properties`. No keystore
  is in the repository.

## Next steps

1. Speed pass (2026-12-20) is a draft PR from `claude/project-thread-j0q4c0`.
   Look at Convert, Tools and Settings on a phone after it merges.
2. Pick one deploy path. Both the Cloudflare workflow and Cloudflare's own
   Workers Builds publish each merge to main; check in the dashboard whether
   Workers Builds runs the tests, and turn one of them off.
3. Test the Android app on a phone before a release build. The Android
   workflow (2026-12-20, on the speed pass PR) builds a debug APK as a
   download. A release build with a lasting key needs the key as Actions
   secrets, which only the owner adds; never ask for it in chat.
4. Optional later: attach a custom domain on the Worker under Settings,
   then Domains.

## Open questions

- Keep GitHub Pages as a second public copy, or retire it once Cloudflare
  auto-deploy is green?
- Make Brass and Roast the default day and night palettes for new installs,
  or keep Paper and Espresso?

## Branches and PRs

- #6 privacy, terms, and support pages: merged 2026-11-06.
- #8 removed the Cloudflare account id from this handoff: merged 2026-11-07.
- #9 `cursor/favicon-mark-4180`: new mark, maskable safe zone, icon cache bust.
  Merged 2026-11-16.
- #10 `cursor/android-capacitor-4180`: Capacitor Android app. Merged 2026-11-16.
- #12 `fix/copy`: hyphen for empty values. Merged 2026-11-18.
- #13 `docs/children-privacy`: Children section in the privacy policy and the
  offline copy, effective November 18, 2026.
- #14 `claude/project-thread-53tiv9`: saved history (brief 27). Merged 2026-11-19.
- #15 `claude/project-thread-xwbxcf`: privacy and terms rewrite, draft, waits
  on the owner's decisions.
- #16 `claude/project-thread-ilpszx`: themes, keyboard keys and desktop
  (brief 28). Merged 2026-11-24.
- #17 `claude/project-thread-53tiv9`: another take on brief 28. Closed; the
  branch is still on GitHub and can be deleted.
- #19 to #26 (Dependabot) closed; #27 brought the same updates. Two of their
  branches, `dependabot/npm_and_yarn/brace-expansion-2.1.8` and
  `dependabot/npm_and_yarn/serialize-javascript-7.1.5`, are still on GitHub
  and can be deleted: main's lockfile already has those versions.
- `claude/project-thread-j0q4c0`: speed pass and the Android APK workflow, draft PR #28 (2026-12-20).

## Log
- 2026-12-20 Claude Code: effective date set to December 20, 2026 on the
  privacy and terms pages and the offline copy; #15 merged with the
  owner's OK.
- 2026-12-20 Claude Code: on #28, the support address is now contact@pristineremodelco.com in Settings, the support, privacy and terms pages and the offline copy (the owner's choice for all his apps). New browser suite `quiet.mjs` checks the built app's traffic, and the checks job also runs it against the live site as a report: no repeats, rates once, nothing while idle. The live site's Currencies screen shows No rates yet; the direct rates address in #28 is the fix.
- 2026-12-20 Claude Code: added the Android workflow, which builds a debug APK as a download on PRs and pushes to main that touch the app. Added on the speed pass PR at the owner's ask.
- 2026-12-20 Claude Code: speed pass. Convert, Tools, Settings and the key
  list load as their own files (`src/components/screens.ts`) and are fetched
  in the background once the calculator is up; the first file drops from
  321 KB to 266 KB (100 KB to 85 KB compressed). Fitting a long reading to
  its width measures once and guesses the size instead of stepping down 5%
  at a time (up to 13 forced layouts down to 1, `test/fit.test.ts`). The
  history beside the keypad is no longer drawn again on every key. Exchange
  rates go straight to api.frankfurter.dev/v1, skipping the redirect. On
  the first `screens` run the currency screen loaded live rates for the
  first time (on main it never had), which showed the Refresh button was
  under 30px tall; it is now 36px. Lint,
  308 unit tests and the build pass here; the browser suites run in the
  `screens` job on the PR (no browser in this session).
- 2026-12-20 Claude Code: support and legal contact address is now
  contact@pristineremodelco.com (owner's request) in src/lib/support.ts,
  public/privacy.html, public/terms.html, public/support.html and both
  sections of public/offline.html. On draft PR #15.
- 2026-11-19 Claude Code: privacy and terms rewritten for Cipher, checked
  against the code on main. Privacy now lists every stored key (settings,
  the 200-entry tape and memory, score sheets and player names, cached
  rates, the app's own files), the sunset location setting (rounded,
  kept on the device, forgotten when switched off), that health tool
  inputs are never saved, Frankfurter at frankfurter.dev, both hosts, and
  Android backup exclusion. Terms add result limits per tool family,
  including that Ovulation is not birth control. Owner decisions left as
  brackets. public/privacy.html, public/terms.html and the matching
  sections of public/offline.html carry identical text. Draft PR #15.
  After #14 merged, main was merged in and the privacy text now covers
  saved history: up to 100 saved entries with notes, kept apart from the
  200, and dates and times on each entry. 2026-12-20: the owner chose
  all ages, with a note that children under 13 should have a parent's
  permission. Same day: $50 liability cap; disputes in small claims
  court in the county named in the terms, or that county's state courts
  if too large; no arbitration. Only the effective date is left.
- 2026-12-07 Claude Code: added the owner's date and password form rules (set
  2026-12-06) to CLAUDE.md and AGENTS.md. Docs only. Not yet following them:
  the date input in the tools form (src/components/Form.tsx) is the browser's
  own date box. No password fields.
- 2026-11-20 Claude Code: folded what was unique to #17 into #16. Paste now
  drops currency signs, reads 1,200 as thousands and 1,5 as a decimal
  comma, takes x as times only between numbers, and accepts squared and
  cubed; a paste that opens with an operator after an answer works on from
  it. The keyboard list follows the spelling setting and is hidden under
  Settings on touch-only devices; history notes are at least 30px tall.
  Kept #16's own palettes, 1180 breakpoint, setting name and ? sheet.
- 2026-11-19 Claude Code: themes, keyboard keys and desktop (brief 28). The
  brief file was not available; scope came from a review of the repo and
  was approved by the owner. Rebuilt the Brass and Roast palettes and the
  keys an earlier session described but never pushed. Delete and paste
  helpers in `src/lib/calcinput.ts` with tests; a shared `Sheet` component
  moves focus in and out; the `screens` job runs the browser suites on pull
  requests. Unit tests, lint and both builds pass here; the browser suites
  could not run in this session, so the `screens` job is their first run.
- 2026-11-18 Claude Code: saved history (brief 27). The brief file was not
  available, so this works from the request: keep past calculations on the
  device to see and reuse. History already did that; this adds day headings
  with times, search, Save, Note and Delete. Pure functions in
  `src/lib/calctape.ts` with `test/tape.test.ts`; the list is
  `src/components/History.tsx`. Browser checks added to
  `test/browser/behaviour.mjs` but not run here (no browser in the session).
  PR #14.
- 2026-11-18 Grok Bot: Children section (not meant for under 13, email to
  delete) in public/privacy.html and the privacy part of public/offline.html,
  effective November 18, 2026. Status, next steps and PR list brought up to
  date. PR #13.
- 2026-11-17 Grok Bot: on #12, added an empty `previews` block to
  `wrangler.jsonc`. The Workers Builds branch check was red because
  `npx wrangler preview` refused to run without that block, after
  `npm run build` had already succeeded. Same failure as #9 and #10.
  Merged with #12 on 2026-11-18.
- 2026-11-17 Grok Bot: the empty-value placeholder is a plain hyphen `-`
  instead of an em dash in the converter, form readouts and game boards
  (brief 05). The pasted em dash to minus conversion in `calc.ts` stays.
  PR #12, merged 2026-11-18.
- 2026-11-16 Cursor: on #10, the offline page says the network cannot be reached and Try again opens the public site.
- 2026-11-16 Cursor: on #10, the offline fallback is one self-contained page with the privacy and terms text in the page.
- 2026-11-16 Cursor: on #10, privacy wording now fits both the website and the Android app. Public and bundled copies match.
- 2026-11-16 Cursor: on #10, turned off Android backup, removed the unused file provider, and set the web view client through the bridge. Privacy text matches the bundled copy.
- 2026-11-16 Cursor: added a Capacitor Android app that opens the public site, falls back to the bundled copy offline, and signs release builds only from the environment or a gitignored properties file.
- 2026-11-16 Cursor: swapped the favicon and app icons to the thinner mark, held the maskable glyphs inside the centre 80% circle, and added `?v=2` so an icon change still trips the update banner and a reload fetches the new drawing.
- 2026-11-07 Grok Bot: confirmed `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID` are set as Actions secrets; latest Cloudflare
  workflow on main succeeded and workers.dev returned 200. Updated status
  and next steps. Still no env values in this file.
- 2026-11-06 Grok Bot: scrubbed Cloudflare account id from this handoff; secret names only, dashboard for the id.
- 2026-11-06 Grok Bot: #2 merged. Cloudflare Actions failed (missing
  secrets). Hand-deployed main to cipher.pristineremodelco.workers.dev.
  Updated this handoff. Corrected #6 as merged.
- 2026-11-05 Grok Bot: feat/legal-pages: privacy, terms, support pages and Settings links. Support email pristineremodelco@gmail.com. Later merged as #6.

- 2026-11-04 Claude Code: added HANDOFF.md, AGENTS.md and a shared section
  in CLAUDE.md. No app code changed.
