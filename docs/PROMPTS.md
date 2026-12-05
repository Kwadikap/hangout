# Prompts Playbook for Claude Code (VS Code)

Copy-paste prompts for each stage. Text in `‹angle brackets›` is yours to fill in.

---

## 0. One-time setup (you, ~15 minutes)

1. Create an empty GitHub repo (for example `hangout`) and clone it.
2. Copy everything from this plan folder into the repo root: `CLAUDE.md`, `docs/` and `.claude/`.
3. Unzip PSU-VR into `reference/psu-vr/`. Delete its `public/models`, `public/textures`, `public/fonts` and `public/videos` folders. You won't use those assets, and they add ~50 MB to your repo.
4. Install Node 22+ and pnpm (`npm i -g pnpm`).
5. Open the folder in VS Code and start Claude Code.
6. Commit: `chore: project plan and reference`.

### Habits that make AI-assisted game dev work

- **Use Plan Mode for every phase step.** Press Shift+Tab to toggle it until it shows plan mode. Claude proposes a plan, you approve it, then it codes.
- **One step per session.** Run `/clear` between steps. The files `CLAUDE.md`, `ROADMAP.md` and `PROGRESS.md` carry memory between sessions, so you don't need a long chat.
- **Commit after every working step.** If an agent breaks something, `git reset` is your undo button.
- **Play it yourself after every step.** Tests catch crashes, but only you can tell whether it feels fun.
- **Describe bugs like a QA tester:** what you did, what you expected, what happened, and console errors (paste them).

---

## 1. Kickoff prompt (paste this first)

```
Read CLAUDE.md, docs/ROADMAP.md and docs/REFERENCE_ANALYSIS.md fully before doing anything.

Context: I'm an experienced software engineer but new to game development. We're building the
game described in CLAUDE.md, in phases, from docs/ROADMAP.md. reference/psu-vr/ contains an old
three.js + Socket.IO project we're learning from. Never import from it or copy its assets.

Your job right now is Phase 0 only.

1. Check the current stable versions and setup docs for: three.js, Vite, @dimforge/rapier3d-compat,
   Colyseus (server + @colyseus/sdk + @colyseus/schema), zod, Vitest, Playwright. Your training data
   may be outdated, so verify APIs against current docs or node_modules before relying on them.
2. Produce a step-by-step plan for Phase 0. Split it into small commits, and give each step the
   command that proves it works.
3. Create docs/PROGRESS.md (current phase, done, next, known issues) and docs/DECISIONS.md (log the
   stack decisions from CLAUDE.md with today's date).
4. Wait for my approval of the plan, then implement it step by step. After each step, run lint,
   typecheck and tests, and tell me how to verify it manually.

Ask me if anything in the docs is ambiguous. Don't add features beyond Phase 0.
```

---

## 2. Starting any later phase

Use the custom slash command included in `.claude/commands/`:

```
/start-phase 1
```

Or paste this:

```
We're starting Phase ‹N› of docs/ROADMAP.md. Read CLAUDE.md, docs/ROADMAP.md (Phase ‹N›),
docs/PROGRESS.md and docs/DECISIONS.md first.

1. Summarize the current state of the codebase relevant to this phase. Read the actual code;
   don't assume.
2. List any open questions or design choices I need to make, with a recommended option for each.
3. Propose a plan that breaks Phase ‹N› into small steps (one session each). For each step, give
   the files touched, the tests added and how I verify it manually.
4. Mark which steps can run in parallel and which agent from .claude/agents/ should own each.
Wait for my approval before writing code.
```

## 3. Doing one step

```
Implement step ‹X› of the approved Phase ‹N› plan: ‹paste the step›.
Follow CLAUDE.md's architecture rules and definition of done. Write the tests first where
practical. When finished: run lint, typecheck and tests, update docs/PROGRESS.md, and give me
manual test instructions. Don't start the next step.
```

## 4. End-of-phase review

```
/review-phase ‹N›
```

This uses the `qa-reviewer` agent to check exit criteria, find bugs and leaks, and write a report. Fix what it finds before moving on.

---

## 5. Using multiple agents

Claude Code gives you two complementary ways to do this.

### A) Subagents (inside one session)

This plan includes specialist agents in `.claude/agents/`:

| Agent | Owns |
|---|---|
| `network-engineer` | `apps/server/**`, the network parts of `packages/shared`, `apps/client/src/systems/NetworkSystem*`, `entities/RemotePlayer*` |
| `gameplay-engineer` | Controller, camera, physics, input, animation, interactions, vehicles |
| `world-builder` | Asset pipeline, world layout, lighting, performance budgets, ASSETS.md |
| `avatar-engineer` | Avatar recipe, modular parts, character creator, photo-to-avatar |
| `qa-reviewer` | Read-only review, test writing, exit-criteria checks |

Ask the main session to delegate:

```
Use the network-engineer agent to implement server-side validation (Phase 2, step 3) and the
gameplay-engineer agent to implement RemotePlayer interpolation (step 4) in parallel. The
contract between them is packages/shared/src/net/messages.ts, which is already merged. Neither
agent may edit that file. When both are done, use the qa-reviewer agent to review the combined
diff and run the two-client Playwright test.
```

Subagents are best for focused, well-scoped tasks, reviews and research ("find every place we don't dispose geometry").

### B) Parallel sessions with git worktrees (bigger chunks)

For multi-hour tracks (for example, the vehicles track while the photo-avatar track is underway):

```bash
git worktree add ../hangout-vehicles -b feat/vehicles
git worktree add ../hangout-avatar   -b feat/photo-avatar
```

Open each folder in its own VS Code window with its own Claude Code session. Each session gets one track and the instruction to touch only its folders. Merge each branch through a PR after tests pass.

### Rules that keep agents from colliding

1. **Contracts first.** Before going parallel, one session writes and merges the shared types and messages in `packages/shared`. Parallel agents treat them as read-only.
2. **One owner per folder.** If two tasks need the same file, do them one after the other.
3. **Tests are the merge gate.** No merge with red tests.
4. **You are the integrator.** Merge one branch at a time and play-test after each.
5. **Two or three parallel tracks at most** while you're learning. More than that and you'll spend all your time reviewing.

---

## 6. Useful one-off prompts

**Bug report**
```
Bug: ‹what I did› → expected ‹X›, got ‹Y›. Console: ‹paste›. Happens ‹always / sometimes / only
with 2 players›. Find the root cause before changing code. Explain it to me, propose a fix, and
add a test that would have caught it.
```

**"It doesn't feel right" (game feel)**
```
Movement feels ‹floaty / sluggish / slippery / twitchy›. Expose the relevant tuning values
(acceleration, deceleration, air control, gravity, jump velocity, camera smoothing) in the
lil-gui debug panel, grouped and with sensible ranges, so I can tune them live. Then I'll tell
you the values I like and you'll save them as the new defaults in a config file.
```

**Performance check**
```
Profile the client in the town scene. Report draw calls, triangles, textures, geometries and the
top CPU costs per frame using renderer.info and the debug overlay. Propose the 3 highest-impact
fixes, ranked, with expected gains. Don't implement anything yet.
```

**Leak hunt**
```
Have 2 clients join and leave 20 times via Playwright. Compare renderer.info.memory
(geometries/textures) and server room state before and after. Report any growth and fix the
leaks.
```

**Explain like I'm new to game dev**
```
Before implementing ‹feature›, explain the standard game-dev approach in plain terms: the
common pitfalls, and the 2 alternatives with their trade-offs. Keep it under 300 words. Then
recommend one.
```

**Finding assets**
```
I need ‹e.g. low-poly park benches, trees, street lamps› that match our current style (see
docs/ASSETS.md). Suggest CC0 sources and specific packs. After I download them into
assets-src/, run the optimize pipeline, add them to the world layout, and log them in
ASSETS.md.
```
