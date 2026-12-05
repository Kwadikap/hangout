---
description: End-of-phase review against exit criteria using the qa-reviewer agent
argument-hint: <phase number>
---

Use the **qa-reviewer** agent to review Phase $ARGUMENTS.

The reviewer should:
1. Read the Phase $ARGUMENTS exit criteria in `docs/ROADMAP.md` and the rules in `CLAUDE.md`.
2. Run `pnpm lint`, `pnpm typecheck`, `pnpm test` and `pnpm test:e2e`, and report the results.
3. Check each exit criterion and mark it PASS / FAIL / NEEDS MANUAL CHECK, with evidence.
4. Review the phase's diff for: security (unvalidated input, `innerHTML`, missing rate limits), memory leaks (missing `dispose()`, listeners, physics bodies), architecture rule violations, files over 400 lines, untested logic, and missing `docs/ASSETS.md` entries.
5. Write a manual playtest checklist for me (concrete steps, 10 items max).
6. Append a dated "Phase $ARGUMENTS review" section to `docs/PROGRESS.md` with findings ranked by severity.

Then, in the main session, propose fixes for anything rated high or medium, and wait for my go-ahead.
