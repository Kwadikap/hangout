# Decisions Log

Append-only. Each entry: date, decision, why. Newest at the bottom.

## 2026-12-06: Core stack (from CLAUDE.md)

| Area | Decision | Why |
|---|---|---|
| Language | TypeScript everywhere, `strict: true` | Catch shape mismatches between client, server and shared code at compile time |
| Repo | pnpm workspaces monorepo (`apps/client`, `apps/server`, `packages/shared`) | One repo, one lockfile; the shared network contract is imported by both apps |
| Client build | Vite | Fast dev server, native TS/ESM, standard for three.js projects |
| Rendering | three.js (latest stable, 0.187 at time of writing), `WebGLRenderer` | Mature, huge ecosystem; WebGPU is a later experiment |
| Physics | Rapier (`@dimforge/rapier3d-compat`) | Character controller, colliders and vehicles out of the box; WASM speed |
| Multiplayer | Colyseus 0.18 server, `@colyseus/sdk` client, `@colyseus/schema` state | Rooms, matchmaking, delta-encoded state sync and reconnection built in |
| Validation | zod for every client→server payload | Never trust the client; Colyseus 0.18 has built-in zod `validate()` support |
| Menus/HUD | React for DOM UI only; never owns the game loop or three.js objects | Productive UI without coupling the render loop to React |
| Tests | Vitest (unit), `@colyseus/testing` (rooms), Playwright (e2e, multi-context) | Covers pure logic, server rooms and real multi-client browser runs |
| Assets | glTF/GLB only, optimized with `@gltf-transform/cli` | Standard web 3D format; scriptable optimization |
| Lint/format | ESLint (flat config, typescript-eslint) + Prettier | Consistency, and catch bugs early |

## 2026-12-06: Node 22 LTS

Colyseus 0.18 (`engines: node >= 22`) and Vitest 5 (`^22.12`) need Node 22+. We use Node 22 (22.22.x via nvm). `.nvmrc` = `22`, root `engines.node` = `>=22.12`, CI uses Node 22.

## 2026-12-06: TypeScript 6.0, not 7

TypeScript 7.0 (native compiler) is the latest release, but typescript-eslint 8.74 only supports `typescript >=4.8.4 <6.1.0`, and `@colyseus/schema` codegen also needs 5.x/6.x. Pin `typescript ~6.0`. Revisit when typescript-eslint supports TS 7.

## 2026-12-06: Colyseus schema builder style

Use `schema({...}, "Name")` with `t.*` field builders from `@colyseus/schema` v5, not `@type()` decorators. Decorators need `experimentalDecorators` and `useDefineForClassFields: false`, which conflict with modern tooling (esbuild/Vite); Colyseus recommends the builder style.

## 2026-12-06: Server runs as its own process

The Colyseus server runs as a separate Node process (`tsx watch` in dev), not inside Vite through the `colyseus/vite` plugin. Phase 2 deploys client and server to different hosts, and a separate process mirrors that from day one. Root `pnpm dev` runs both with `concurrently`.

## 2026-12-06: `@hangout/shared` consumed as TypeScript source

`packages/shared` exports its `.ts` source directly through workspace `exports`; no build step. Vite, tsx and Vitest all compile TS on the fly. A production build for the server is decided in Phase 2 (deploy).

## 2026-12-06: Single tsconfig base

`tsconfig.base.json`: `strict`, `noUncheckedIndexedAccess`, `module: preserve`, `moduleResolution: bundler`, `verbatimModuleSyntax`, `target: ES2023`. Every package extends it. Typecheck with `tsc --noEmit`; bundlers and tsx do the emitting.

## 2026-12-06: Install libraries only in the phase that needs them

Rapier (Phase 1) and React (Phase 2 join screen) are not installed in Phase 0. This keeps Phase 0 limited to its scope and avoids unused dependencies.

## 2026-12-06: Use `@colyseus/core` directly, not the `colyseus` meta-package

The `colyseus` meta-package declares `@colyseus/uwebsockets-transport` as a required peer, which depends on `uWebSockets.js` from a **git URL**. pnpm 12's supply-chain policy (`blockExoticSubdeps`) rejects that, and we keep the policy on. We use `@colyseus/core` + `@colyseus/ws-transport` + `@colyseus/tools` instead; same APIs (`defineServer`, `defineRoom`, `Room`, `validate`, `listen`).

## 2026-12-06: pnpm build-script allowlist

pnpm 12 blocks dependency lifecycle scripts by default. `pnpm-workspace.yaml` `allowBuilds`: `esbuild: true` (needed by tsx/Vite), `msgpackr-extract: false` (optional native speed-up; msgpackr falls back to pure JS). Approve new entries deliberately.

## 2026-12-06: Join options validated in `onAuth`

`WorldRoom.onAuth` parses `JoinOptions` (zod, from `@hangout/shared`) and throws `ServerError(AUTH_FAILED)` on failure, so invalid clients never get a seat. The parsed value becomes `client.auth`.

## 2026-12-06: Debug layer only in dev builds

`debug/installDebug.ts` (stats-gl, lil-gui, `window.__game`) is loaded with a dynamic `import()` inside `if (import.meta.env.DEV)`. Vite drops it from production builds (verified by grepping `dist/`). Playwright runs against the Vite dev server so the hooks are available.
