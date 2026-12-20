# Cipher

A calculator, converter and set of tools that run entirely in the browser.
README.md describes it.

## Shared with Grok Bot

Grok Bot also works in this repo and reads AGENTS.md, which carries the same
rules. Before starting, pull the latest from GitHub and read HANDOFF.md. When
stopping or running low on usage, update HANDOFF.md in the same PR: goal,
status, why, next steps, open questions, branches and PRs, and a dated log
line naming the tool. Work on your own branch, never one Grok Bot is using.
Every merge to main waits for the owner's OK. Never commit secrets, personal rule files (`*.mdc`), `.dev.vars` or prompt logs. No em
dashes in files or commits.

## This repository is public

- Nothing personal goes in it: no names, emails, addresses, accounts, keys,
  prices or client details, in files or in commit messages.
- PROMPT-LOG.md (a hook writes it into every project folder) is ignored here
  for that reason. Check `git status` before every commit anyway.

## Shipping

- Every push to `main` runs the tests, builds and publishes to GitHub Pages.
  The same push builds a root copy and publishes it to Cloudflare, once
  `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are Actions secrets.
  Unfinished work stays on a branch.
- A pull request or push that changes `android/`, `capacitor.config.ts` or
  the packages also builds a debug APK, kept as a download on the run.
  Release signing keys are Actions secrets the owner adds; never ask for one.
- The Cloudflare copy is static files, set up in `wrangler.jsonc`. A hand
  deploy, if the workflow cannot run, is `npm run build` with no BASE_PATH,
  then `npx wrangler deploy`.
- Before starting, `git fetch` and compare with `origin/main`. A session on
  the phone or in the cloud may have pushed. Build on it; never force push.
- Before pushing: `npm run lint`, `npm test`, `npm run build`.

## Forms: dates and passwords (the owner's rules, 2026-12-06)

These apply to every app, new and current.

- These rules are for picking a date or a day. They do not change how a date
  is shown, such as the month in a calendar header.
- Every date can be typed. Day, month and year can be typed straight in, so
  a screen like sign-up goes quickly. Keep a calendar picker as a second way
  in, for when you know it is next Monday but not its date. It is never the
  only way.
- Nobody should have to spam arrow buttons to reach a far date, such as a
  birthday at sign-up. Month and day are lists you scroll through, and the
  year can be typed or clicked forward and back for a change of a year or two.
- Stepping rolls over. Going past month 12 moves to month 1 of the next year,
  and going below month 1 moves to month 12 of the year before. Days roll into
  the next or previous month the same way.
- Day, month and year sit on one line, with as few arrow buttons as possible.
  Back and forward share one box: `< | >`.
- A button that turns on when a form is filled reads what is in the fields.
  It must not matter which field was filled first, or which field was tapped
  last. Filling Confirm password before Password must work the same as the
  other way round.

## House rules

- No em dashes in anything written for the project: interface text,
  comments, docs, commit messages. Check with
  `git grep -n "$(printf '\342\200\224')"` before committing. The one
  exception is a lone dash standing for an empty value in the converter and
  tool readouts and the game score sheets; the browser tests expect it.
- Interface copy says what a control does. Why it was built that way goes in
  commit messages and code comments, never on screen.
- Verify before claiming. Say what was tested and how, and what was not.
