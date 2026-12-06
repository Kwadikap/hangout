# Progress

## Current phase

**Phase 0: Foundations**, in progress (started 2026-12-06).

## Done

- `docs/PROGRESS.md` and `docs/DECISIONS.md` created; stack decisions logged.

## Next (Phase 0 steps)

1. ~~PROGRESS / DECISIONS docs~~
2. pnpm monorepo skeleton (`apps/client`, `apps/server`, `packages/shared`, tsconfig base)
3. ESLint, Prettier, Vitest
4. Shared network contract v0 (constants, room/message names, `JoinOptions` zod schema)
5. Colyseus server with empty `WorldRoom` + room tests
6. Vite + three.js client: spinning cube, fixed-timestep loop
7. Client connects to `WorldRoom`; root `pnpm dev`
8. Debug layer: stats-gl, lil-gui, dev-only `window.__game`
9. Playwright smoke + two-client test
10. GitHub Actions CI
11. Phase 0 exit-criteria check

## Known issues

- Local default Node is 20.19.0; the project needs Node 22 (`nvm use` picks it up from `.nvmrc`).
