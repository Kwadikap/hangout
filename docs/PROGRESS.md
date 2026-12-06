# Progress

## Current phase

**Phase 0: Foundations**: complete (2026-12-06), pending your manual check. Next: **Phase 1: Character feel**.

## Done (Phase 0)

| Step | Commit | What |
|---|---|---|
| 1 | `docs: add PROGRESS and DECISIONS logs` | This file and `DECISIONS.md` |
| 2 | `chore: pnpm monorepo skeleton` | `apps/client`, `apps/server`, `packages/shared`; strict `tsconfig.base.json`; Node 22 via `.nvmrc` |
| 3 | `chore: eslint, prettier, vitest` | Type-checked ESLint with guard rules (no `reference/` imports, no three.js in shared/UI, no `innerHTML`); Prettier; Vitest projects |
| 4 | `feat(shared): network contract v0` | Constants (60 Hz physics, 20 Hz net, 8 players, port), `ROOM_WORLD`, `Messages`, `JoinOptions` zod schema |
| 5 | `feat(server): Colyseus app with empty WorldRoom` | `WorldRoom` (max 8, zod-validated join in `onAuth`, join/leave logs) + `@colyseus/testing` room tests |
| 6 | `feat(client): Vite + three.js cube with fixed-timestep loop` | `FixedTimestepLoop` (unit-tested), `Game` with the single update order, interpolated `SpinningCube`, resize, `dispose()` |
| 7 | `feat(net): client connects to WorldRoom; root pnpm dev` | `NetworkSystem` logs the session id; `pnpm dev` runs both apps |
| 8 | `feat(debug): stats overlay, lil-gui, window.__game` | Dev-only stats-gl + lil-gui + test hooks (absent from prod build) |
| 9 | `test(e2e): Playwright smoke and two-client check` | Smoke (canvas, session id, no console errors) + two contexts → two session ids |
| 10 | `ci: lint, typecheck and unit tests on every push` | GitHub Actions, green |

### Exit criteria

| Criterion | Status | Evidence |
|---|---|---|
| `pnpm dev` shows the cube, console shows a session id | PASS (automated) / manual check below | e2e `page loads, renders a canvas, connects…`; screenshot check |
| Two tabs → two session ids in the server log | PASS | e2e `two browser contexts get different session ids`; server log shows two `join` lines |
| `pnpm test`, `pnpm lint`, `pnpm typecheck`, CI green | PASS | 37 unit/room tests; CI run on `main` green |
| Playwright smoke: page loads, canvas exists, no console errors | PASS | `pnpm test:e2e` (2 passed) |

### Manual test (Phase 0)

1. `nvm use` (picks Node 22 from `.nvmrc`), then `pnpm install`.
2. `pnpm dev`. Server logs `Listening on http://localhost:2567`; Vite logs `http://localhost:5173/`.
3. Open http://localhost:5173. Expect a blue spinning cube on a light-blue background, an FPS/CPU/GPU overlay top-left, and a "Debug" panel top-right showing draw calls 1, triangles 12, a session id and `net status: connected`.
4. DevTools console: `[net] connected to world as session <id>`, and no red errors.
5. Open a second tab: the server log shows a second `join <different id>`. Close a tab: the server logs `leave <id>`.
6. Resize the window: the cube stays centred and undistorted.
7. In the Debug panel, drag spin speed and tick `paused`: the cube reacts immediately.
8. Type `__game` in the console: you get `sessionId`, `frame`, `fixedSteps`, `drawCalls`.

## Next

- Phase 1: Character feel (`/start-phase 1`). Installs Rapier, picks the project skeleton standard.

## Known issues

- Local default Node is 20.19.0; run `nvm use` in each new shell (or `nvm alias default 22`).
- Client bundle is ~787 kB minified / ~209 kB gzip (three.js core + Colyseus SDK + zod). Fine for the 25 MB budget; revisit code-splitting in Phase 3.
- Join name is a random `Guest-NNNN` placeholder until the Phase 2 name-entry screen.
- E2E tests are not in CI yet (only lint/typecheck/unit, per the roadmap). Add a Playwright CI job in Phase 2 when multiplayer tests matter more.
- Server has no production build yet (`tsx` runs TS directly); decided in Phase 2 with deployment.
