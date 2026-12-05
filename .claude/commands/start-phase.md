---
description: Start a roadmap phase: read context, ask questions, propose a step plan
argument-hint: <phase number>
---

We're starting **Phase $ARGUMENTS** of `docs/ROADMAP.md`.

1. Read `CLAUDE.md`, the Phase $ARGUMENTS section of `docs/ROADMAP.md`, `docs/PROGRESS.md` and `docs/DECISIONS.md`. If this phase ports ideas from the reference project, also read `docs/REFERENCE_ANALYSIS.md`.
2. Confirm the previous phase's exit criteria are met. Check the code and run the tests; don't trust PROGRESS.md blindly. If they're not met, stop and tell me what's missing.
3. Check current docs or versions for any library this phase introduces.
4. Summarize the relevant current state of the codebase in under 15 bullets.
5. List the open design questions, each with a recommended answer.
6. Propose a plan of small steps (each completable and testable in one session). For each step, give: the goal, files touched, tests added, manual verification, and the owning agent from `.claude/agents/`. Mark which steps can run in parallel and which shared contracts must be merged first.

Use plan mode. **Do not write code until I approve the plan.**
