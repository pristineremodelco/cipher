# AGENTS.md

Read by Grok Bot. Claude Code reads CLAUDE.md, which carries the same rules.

## Every session

1. Pull the latest from GitHub (`git fetch`, then compare with
   `origin/main`). Build on what is there. Never force push.
2. Read HANDOFF.md. It says the goal, how far the last session got, why, and
   what is next.
3. Read CLAUDE.md for this repo's house rules. They apply to you too.

## When stopping, finishing, or out of usage

Update HANDOFF.md in the same PR as the work: goal, status, why, next steps,
open questions, branches and PRs, and a dated log line naming the tool (for
example `2026-11-04 Grok Bot: ...`). Write it so the other assistant can
carry on without asking.

## Always

- Work on your own branch and PR. Never edit a branch the other assistant is
  using.
- Every merge to main waits for the owner's explicit OK. Merging can deploy.
- A pull request or push that changes `android/`, `capacitor.config.ts` or
  the packages also builds a debug APK, kept as a download on the run.
  Release signing keys are Actions secrets the owner adds; never ask for one.
- Never commit secrets, personal rule files (`*.mdc`), `.dev.vars`, `.env` files, or
  prompt logs (PROMPT-LOG.md).
- No em dashes in files or commit messages.
- This repository is public. Nothing personal goes in it: no names, emails,
  addresses, accounts, keys or prices, in files or commit messages.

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
