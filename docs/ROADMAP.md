# Roadmap: Phased Build Plan

Each phase ends with something you can **play and test**. Don't start a phase until the previous phase's exit criteria pass. Phases are sized for AI-assisted work: each one is a handful of focused sessions, not one giant prompt.

**MVP = Phases 0–5.** That gets you a town, custom characters, emotes and chat, playable over the internet with friends. Phases 6–9 build on it.

```
P0 Foundations ─► P1 Character feel ─► P2 Multiplayer ─► P3 World v1 ─► P4 Character creator ─► P5 Social & interactions  ══ MVP ══
                                                                                                                               │
                         P6 Vehicles ◄────────────────────────────────────────────────────────────────────────────────────────┤
                         P7 Photo → avatar ◄──────────────────────────────────────────────────────────────────────────────────┤
                         P8 Accounts & persistence ◄──────────────────────────────────────────────────────────────────────────┤
                         P9 Polish, world expansion, ship ◄───────────────────────────────────────────────────────────────────┘
```

Legend for the parallel tracks: 🧵 = can run as a separate agent or worktree once the phase's contracts exist.

---

## Phase 0: Foundations (repo, tooling, contracts)

**Goal:** an empty but professional skeleton. Everything runs, tests run, and the two apps can talk.

**Tasks**
1. pnpm monorepo: `apps/client`, `apps/server`, `packages/shared`. Use strict TypeScript and shared `tsconfig` bases.
2. Client: Vite + three.js. A spinning cube, resize handling, and a fixed-timestep game loop in `core/`.
3. Server: a Colyseus 0.18 app with one empty `WorldRoom`. Scaffold it with `npm create colyseus-app@latest` and adapt it to the monorepo.
4. `packages/shared`: message-name constants, a first zod schema (`JoinOptions`: name and avatar recipe placeholder), and shared constants (tick rates, max players = 8).
5. Client connects to `WorldRoom` and logs the session id. The server logs joins and leaves.
6. Tooling: ESLint, Prettier, Vitest in every package, Playwright configured, and a root `pnpm dev` that runs both apps.
7. Debug layer: an FPS/draw-call overlay (`stats-gl` or the renderer's `info`) and a lil-gui panel. In dev builds only, expose a `window.__game` object for tests.
8. GitHub Actions: lint, typecheck and unit tests on every push.
9. Copy the original PSU-VR code into `reference/psu-vr/` (read-only). Create `docs/PROGRESS.md`, `docs/DECISIONS.md` and `docs/ASSETS.md`.

**Exit criteria**
- `pnpm dev` shows the cube, and the browser console shows a connected session id
- Two browser tabs give two different session ids in the server log
- `pnpm test`, `pnpm lint`, `pnpm typecheck` and CI are green
- Playwright smoke test: the page loads, the canvas exists, and there are no console errors

---

## Phase 1: Character feel (single player)

**Goal:** moving around feels good. This is the most important "fun" phase. Get it right before adding the network.

**Tasks**
1. **Placeholder character:** a CC0 rigged, low-poly humanoid with idle, walk, run, jump, fall and land clips (Quaternius / KayKit, or a Mixamo-rigged model with Mixamo animations). Pick **one skeleton standard for the whole project** and record it in DECISIONS.md. All future characters and animations must use it.
2. **InputSystem:** maps keyboard and mouse to *actions* (`moveX`, `moveY`, `sprint`, `jump`, `interact`, `emote`). Gamepad support comes later via the same action map. Pointer lock for camera control.
3. **PhysicsSystem:** Rapier world with a fixed 60 Hz step and an interpolated render.
4. **PlayerController:** Rapier `KinematicCharacterController`. Walk, sprint, jump with coyote time and jump buffering, slope limit, auto-step for stairs, and snap-to-ground.
5. **CameraSystem:** third-person orbit-follow with smoothing. It pulls in when a wall is behind the player (sphere-cast), with zoom limits.
6. **AnimationSystem:** a data-driven state machine with crossfades. Character facing follows movement direction relative to the camera.
7. **Greybox test level:** a flat ground, ramps at several angles, stairs, a few boxes to jump on, a tunnel and a ledge. This becomes the permanent movement test map (`/test-level`).
8. A respawn when the player falls out of the world.

**Tests**
- Unit: the animation state machine's transitions; input → movement vector math (in `shared`, which is pure)
- Playwright: load the test level, hold W for 1 s via `window.__game`, then assert the player position changed and the player is grounded

**Exit criteria**
- Movement feels responsive at 60 fps. No sliding on slopes, no jitter, no falling through the floor
- Stairs and ramps work. Jumping onto boxes is consistent
- The camera never clips inside walls in the test level

🧵 *Parallel option:* one agent builds the greybox level while another builds the controller. The contract between them is "the level exports a Rapier collider set and a spawn point".

---

## Phase 2: Multiplayer foundation

**Goal:** you and a friend can see each other moving smoothly, over the internet.

**Networking model (decided for v1):** the client simulates its own movement and sends position, rotation, velocity and animation state at 15–20 Hz. The **server sanity-checks** each update (max speed with tolerance, world bounds, no teleports beyond a threshold) and corrects or kicks offenders. Remote players are **interpolated** with about 100 ms of buffering. This is simpler than full server authority and fine for a friends-only game. Colyseus 0.18's built-in prediction and lag compensation can be adopted later if needed. Record this in DECISIONS.md.

**Tasks**
1. `WorldRoom` state (`@colyseus/schema`): `players: MapSchema<Player>` holding id, name, avatar recipe (a string or JSON for now), position, rotation, anim state and timestamp.
2. Join flow: a name-entry screen (React) → join the room with `JoinOptions` (validated with zod server-side). The name is trimmed, length-limited and stripped of control characters.
3. The client sends a `move` message at 15–20 Hz. The server validates it, rate-limits it and applies it to state.
4. `RemotePlayer` entity: a snapshot interpolation buffer, smooth rotation and synced animation state. It is spawned on add and disposed on remove, with no leaks.
5. Nametags as sprites or CSS2D labels that fade with distance.
6. Text chat: a separate message type with a server-side rate limit and length limit, rendered with `textContent` only. Use Enter to open and Esc to close, and block game input while typing.
7. Reconnection: a dropped connection auto-reconnects (Colyseus 0.17+ supports this) and the player keeps their place.
8. **Deploy early:** client to a static host (Netlify, Vercel or Cloudflare Pages) and server to a WebSocket-capable host (Fly.io, Render, Railway or Colyseus Cloud). Put env-based server URLs in `.env` files.
9. Network debug panel: ping, packets per second, interpolation buffer size, and a toggle for simulated latency.

**Tests**
- `@colyseus/testing`: join with bad options is rejected; an oversized speed update is clamped; a chat flood is rate-limited; leaving removes the player
- Playwright: **two browser contexts** join; each sees the other's nametag; moving player A changes A's position in B's `window.__game` within 1 s
- Manual: play with a friend on the deployed build at real-world latency

**Exit criteria**
- 2–4 players on the deployed build: smooth motion, correct animations, chat works
- Closing a tab removes that player for everyone within 2 s
- With 200 ms of simulated latency, remote players still look smooth (just delayed)

🧵 *Parallel option:* after Task 1 and the shared message schemas are merged, one agent does server validation and tests, one does client interpolation, and one does chat and join UI.

---

## Phase 3: World v1 (a small town)

**Goal:** a place worth exploring, about 300 × 300 m to start: a main street, a park, a plaza, a beach or lake edge, and 2–3 enterable buildings.

**Approach (no Blender skills required):** assemble the town in code from **CC0 modular kits** (Kenney City Kit, KayKit, Quaternius). A JSON layout file lists which piece goes where with what rotation, and a loader instantiates it. Later you can add a simple in-game "editor mode" to place pieces and export the JSON.

**Tasks**
1. Asset pipeline: `assets-src/` → `pnpm assets:optimize` (gltf-transform: dedupe, prune, weld, meshopt or Draco compression, KTX2 or WebP textures, resize to ≤1024 px) → `public/assets/`. Log every asset in ASSETS.md.
2. `WorldSystem`: loads `world/town.layout.json`, places kit pieces, and uses **InstancedMesh** for repeated props (trees, lamps, benches, fences).
3. Colliders: use simple boxes and capsules for props, and trimesh colliders only for terrain or ground. Generate them from layout data, not from the visual meshes.
4. Terrain: a gentle heightfield or flat ground with paths, plus water planes.
5. Lighting: hemisphere and directional lights with tuned shadow cascades or a single shadow camera following the player, a sky, fog, and a **day/night cycle** synced from the server clock.
6. Interiors: 2–3 buildings with open doors, such as a café, an arcade and a house. Interiors can be separate small scenes loaded on entry, or part of the main scene.
7. Spawn points, a minimap (top-down orthographic render or a pre-baked image), and world bounds.
8. Performance pass: frustum culling sanity check, LOD for big pieces, and a draw-call budget check in the debug overlay.

**Tests**
- Unit: layout JSON validates against a zod schema; the asset loader reports missing files clearly
- Playwright: load the town, walk a scripted route via `window.__game`, and assert no errors and fps above 30 in headless mode (loose check)
- Manual: walk everything and note any spot where you get stuck or fall through

**Exit criteria**
- The town loads in under 10 s on a normal connection, runs at 60 fps on your machine, and has no fall-throughs
- Every asset has a license entry

🧵 *Parallel option:* the world-builder agent does layout and assets, the gameplay agent does colliders and spawns, and a third does lighting and day/night.

---

## Phase 4: Character creator v1 (no photo yet)

**Goal:** every player looks distinct and recognisable.

**Approach:** a **modular avatar** on the project's single skeleton. An *avatar recipe* is a small JSON document that describes a player's look:

```json
{ "v": 1, "body": "b2", "skin": "#c68642", "hair": "h05", "hairColor": "#2b1b10",
  "top": "t03", "topColor": "#3366ff", "bottom": "p01", "shoes": "s02", "acc": ["glasses01"] }
```

**Tasks**
1. Avatar parts: one base body (2–3 body types via morph targets or separate meshes) plus swappable hair, tops, bottoms, shoes and accessories, all skinned to the same skeleton. Sources: CC0 modular character packs, or generated (see Phase 7 notes). Colors come from material tinting, not separate textures.
2. `avatar/buildAvatar(recipe)`: assembles parts, applies colors and returns a rigged Object3D that works with the AnimationSystem. Cache shared geometry.
3. Creator screen (React UI over a three.js preview): rotate the character, pick parts, use color pickers, randomize, and save.
4. The recipe is validated in `shared` (zod), sent on join, stored in room state, and rebuilt on every client. If the recipe changes mid-session, others update live.
5. Save locally (localStorage) for now. Phase 8 moves this to accounts.

**Tests**
- Unit: recipe schema rejects bad values; every part id in the catalogue resolves to a real asset; `buildAvatar` returns a skeleton with the expected bone names
- Playwright: create an avatar, join, and have a second client see the same recipe

**Exit criteria**
- At least about 8 hair options, 8 tops, 6 bottoms, 4 shoes and full color control
- Avatars animate correctly with every part combination (no stretched or detached pieces)

---

## Phase 5: Social & interactions (completes MVP)

**Goal:** things to *do* together.

**Tasks**
1. **Emote wheel** (hold a key and pick): wave, dance ×3, laugh, sit on ground, point. Emotes are synced and interruptible by movement.
2. **Interaction system:** a generic `Interactable` component with a prompt UI ("E – Sit"). Implement benches and chairs (sit and stand up), doors (open and close, synced) and simple pickups (a ball you can throw, using Rapier dynamic bodies with the thrower as authority).
3. **Proximity chat bubbles** above heads, in addition to the chat log.
4. **One mini-activity:** for example a basketball hoop with a score, or a foot race with checkpoints and a timer. Keep it small.
5. **Private rooms and invites:** create a room, get a share link (`?room=abc123`), and friends join directly. Limit to 8 players.
6. Settings menu: mouse sensitivity, invert Y, volume, graphics quality (shadows, pixel ratio).
7. Basic audio: footsteps, UI clicks, ambient town loop, and positional audio for emotes. Use CC0 sounds and log them in ASSETS.md.

**Exit criteria (MVP)**
- 4+ friends on the deployed build for 30 minutes: no crashes, no desyncs that matter, and people *want* to keep playing
- Write a short playtest report in PROGRESS.md covering what was fun, what was annoying and what broke

---

## Phase 6: Vehicles 🧵

**Goal:** drive around town with friends as passengers.

1. Rapier `DynamicRayCastVehicleController` (or a custom raycast car). Tune for arcade fun, not realism.
2. Enter and exit (driver plus up to 3 passengers), with seat attachment points and character sit animations.
3. Network model: **the driver's client is authoritative** for that vehicle. It sends position, rotation, velocity and wheel state at 20 Hz, and others interpolate. The server validates speed and bounds and transfers ownership on driver exit.
4. Vehicle camera (chase cam), a simple engine sound with pitch tied to speed, and a horn.
5. Spawning and despawning rules (a few parked cars, plus a respawn if one is flipped).

**Exit criteria:** two friends in one car, a third watching from the sidewalk; everyone sees smooth motion.

---

## Phase 7: Photo → avatar 🧵

**Goal:** "upload a selfie and get a character that looks a bit like you", in the game's low-poly style.

Be realistic: a single photo can't produce a reliable full-body realistic mesh. The game's style helps here, because a stylized likeness is achievable and looks good.

**Track A: in-house, free, start here**
1. In the browser, use **MediaPipe Face Landmarker** to detect face landmarks from an uploaded photo or webcam capture.
2. Derive recipe values: skin tone (sampled from cheek regions), hair color, face shape (adjust head morph targets such as jaw width and face length), and eye color. Suggest the closest hair style, which the user confirms.
3. Optional: project a stylized, posterized face texture onto the head's UV region for extra likeness.
4. **The photo never leaves the browser in Track A.** Only the resulting recipe is saved, which is a big privacy win.

**Track B: generated 3D head or body via API (paid, experimental)**
1. A server endpoint receives the image → moderation check → sends it to an image-to-3D API with auto-rigging (for example **Meshy** or **Tripo**; costs are roughly $0.20–$1.50 per generation depending on vendor and options. Check current pricing). For a selfie-to-avatar SDK, look at **Avatar SDK (MetaPerson)**. Note that **Ready Player Me shut down on 31 Jan 2026**, so don't use any tutorial that relies on it.
2. A post-processing pipeline (gltf-transform): decimate to a polygon budget, normalize scale and orientation, **retarget to the project skeleton**, and compress.
3. Store the result in object storage (S3 or Cloudflare R2). The avatar recipe references the asset URL. Cap each user at N generations per day.
4. Fallback: if generation fails or looks bad, offer Track A.

**Privacy and safety (both tracks)**
- Explicit consent screen. Delete the original photos after processing. Don't use photos for anything else
- Face data can count as biometric data under some laws (for example Illinois BIPA). Keep it to friends-only until you've reviewed this properly
- Size and type limits on uploads, plus image moderation before anything is shared with other players

**Exit criteria:** five friends try it; most say "yeah, that's sort of me"; nobody's photo is stored.

---

## Phase 8: Accounts & persistence 🧵

1. Simple auth: Discord OAuth (your friends are probably there) or email magic links.
2. Postgres (managed: Neon, Supabase or Railway), or Colyseus 0.18's database package if it fits. Evaluate it and record the decision.
3. Persist: avatar recipe, last position (optional), unlocked items and friends list.
4. Persistent named worlds or rooms ("our server").

---

## Phase 9: Polish, world expansion, ship

- World v2: more districts, chunk-based streaming (load and unload layout chunks by distance), more interiors, NPC ambience (simple wandering pedestrians and parked traffic, not GTA-level AI)
- Phone UI in-game (a fun hub for emotes, map, camera mode and settings)
- Photo mode
- Performance: mobile-class GPU check and a WebGPU experiment
- Error reporting (Sentry), basic analytics, and cost monitoring on hosting and APIs
- Optional: package as a desktop app (Electron or Tauri) if there's a real benefit

---

## Risks to watch

| Risk | Mitigation |
|---|---|
| Asset style mismatch (pieces from different packs clash) | Pick 1–2 kit families early and stick to them; unify with shared palette textures |
| Networking feels laggy | Interpolation from day one; debug panel with latency simulation; test on the deployed build, not just localhost |
| Scope creep ("mini GTA") | Only build what's in the current phase; park ideas in `docs/IDEAS.md` |
| AI agents conflicting | Contracts in `packages/shared` first; one agent per folder; merge via PRs with tests |
| Licence problems | ASSETS.md ledger, CC0-first sourcing, no fonts or assets copied from PSU-VR |
| Photo feature legal or privacy issues | Track A (photo stays on device) first; friends-only until reviewed |
