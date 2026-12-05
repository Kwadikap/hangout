# CLAUDE.md: Project Memory

> Claude Code reads this file automatically at the start of every session. Keep it short and current.
> The full plan is in `docs/ROADMAP.md`. The current phase is tracked in `docs/PROGRESS.md`.

## What we're building

**Working title: "Hangout"** (rename freely). A small, stylized, low-poly **open-world social sandbox** in the desktop browser, built for **2–8 friends** at a time. Each player controls their own character in third person. They can explore a compact town, hang out, emote, chat, drive simple vehicles and do light activities. Think "you are the Sim", with a casual open-world feel.

**Art direction:** bright, clean, low-poly or stylized (Fortnite-adjacent in mood, *not* in IP). Realism is out of scope.

**It is NOT:** a GTA clone, an MMO, a competitive shooter, or a VR app (for now).

## Tech stack (decided; do not change without asking)

| Area | Choice |
|---|---|
| Language | **TypeScript** everywhere, `strict: true` |
| Repo | **pnpm workspaces** monorepo |
| Client build | **Vite** |
| Rendering | **three.js** (latest stable), `WebGLRenderer` (WebGPU is a later experiment) |
| Physics | **Rapier** (`@dimforge/rapier3d-compat`): character controller, colliders, vehicles |
| Multiplayer | **Colyseus 0.18+** server, `@colyseus/sdk` client, `@colyseus/schema` state |
| Validation | **zod** for every client→server message payload |
| Menus/HUD | **React** for DOM UI only. React never owns the game loop or three.js objects |
| Tests | **Vitest** (unit), `@colyseus/testing` (server rooms), **Playwright** (e2e, 2+ browser contexts) |
| Assets | **glTF/GLB** only, optimized with `@gltf-transform/cli` |
| Lint/format | ESLint + Prettier |

Before installing any package, check its current version and docs. Versions in your training data may be stale: Colyseus 0.17 renamed `colyseus.js` to `@colyseus/sdk`, and three.js removes deprecated APIs every release.

## Repo layout

```
apps/
  client/           # Vite + three.js game client
    src/
      core/         # Game loop, time, event bus, service registry
      systems/      # InputSystem, PhysicsSystem, PlayerController, CameraSystem,
                    # AnimationSystem, NetworkSystem, WorldSystem, AudioSystem ...
      entities/     # LocalPlayer, RemotePlayer, Vehicle, Interactable ...
      world/        # Level loading, chunks, colliders, day/night
      avatar/       # Avatar recipe -> rigged mesh, character creator logic
      ui/           # React menus + HUD (no three.js imports here)
      debug/        # Stats, lil-gui panels, window.__game test hooks (dev only)
  server/           # Colyseus server
    src/
      rooms/        # WorldRoom etc.
      schema/       # @colyseus/schema state classes
      validation/   # zod schemas for incoming messages, rate limits, sanity checks
      services/     # avatar pipeline, persistence (later phases)
packages/
  shared/           # Types, constants, message names, zod schemas, pure game math
                    # (imported by BOTH client and server; no DOM, no three.js)
assets-src/         # Raw downloaded assets + ASSETS.md license ledger
reference/psu-vr/   # Original PSU-VR code, READ-ONLY reference, never imported
docs/               # ROADMAP.md, PROGRESS.md, DECISIONS.md, ASSETS.md, PROMPTS.md
```

## Architecture rules

1. **Explicit dependencies.** No hidden singletons and no `new Experience()` returning a global (PSU-VR does this; don't copy it). Systems receive what they need through their constructor, or from a small typed service registry created in `core/`.
2. **One fixed update order**, defined in one place: input → network receive → physics step (fixed timestep, 60 Hz) → controllers → animation → camera → network send → render.
3. **Data-driven animation.** Use a state machine (states, transitions, conditions) and look clips up **by name**, never by array index. No giant `if` chains.
4. **The network contract lives in `packages/shared`.** Message names, payload types and zod schemas live there. The client and server must never disagree on a shape.
5. **The server validates everything.** Rate-limit messages, clamp speeds, reject teleports, sanitize names and chat. Never trust the client.
6. **Never render user text with `innerHTML`.** Use `textContent` or React (PSU-VR had an XSS bug here).
7. **Clean up after yourself.** Every entity has `dispose()`, which removes it from the scene, disposes geometries, materials and textures, and removes its physics bodies and listeners.
8. **Keep files under ~400 lines.** Split when they grow. Small files are easier for both humans and agents.
9. **Keep `three` out of `packages/shared`.** Shared math uses plain `{x,y,z}` objects or tuples.
10. **Assets have provenance.** Every file in `apps/client/public/assets` has a line in `docs/ASSETS.md` with its source URL, license and author.

## Performance budgets (desktop, mid-range laptop)

- 60 fps target, 30 fps floor, at 8 players in the busiest area
- Under ~250 draw calls per frame. Use instancing and merged static geometry
- Initial download under ~25 MB; lazy-load the rest
- Network: 10–20 Hz state patches. Remote players are interpolated, never snapped

## Commands

```
pnpm install
pnpm dev            # client (Vite) + server (Colyseus), concurrently
pnpm test           # vitest across workspaces
pnpm test:e2e       # playwright (starts dev servers itself)
pnpm lint && pnpm typecheck
pnpm assets:optimize  # gltf-transform pipeline over assets-src -> public/assets
```

## Definition of done (every task)

- `pnpm lint`, `pnpm typecheck` and `pnpm test` all pass
- New logic has unit tests. New network messages have a server room test
- Anything touching multiplayer has at least one Playwright two-client check, or a written manual test step in PROGRESS.md
- No console errors in the browser during the manual smoke test
- `docs/PROGRESS.md` is updated: what was done, what's next, known issues
- Any meaningful decision is appended to `docs/DECISIONS.md` (date, decision, why)

## How to work in this repo

- **Plan before coding** for anything bigger than a small fix. Write the plan, wait for approval, then implement in small, separately testable steps.
- **One concern per commit.** Use conventional commit messages (`feat(net): ...`).
- **If you're unsure about a game-design choice, ask.** Don't invent features that aren't in the roadmap.
- **If a library API surprises you, read its docs** or source in `node_modules` before guessing.
- **Don't edit `reference/`.** Read it for ideas only.
- When you finish a step, tell me exactly how to test it manually: which commands to run, what to click, and what I should see.
