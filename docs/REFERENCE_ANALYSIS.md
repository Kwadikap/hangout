# PSU-VR Reference Analysis

What the original repo is, what to reuse, and what to leave behind. Claude Code should read this before porting anything from `reference/psu-vr/`.

## Summary

PSU-VR is a **multiplayer third-person walkaround** of one Penn State building (Westgate). It's a good learning reference, but a weak foundation for a growing game. **Verdict: use it as a reference and start a fresh TypeScript codebase.** The original code is small (about 2,000 lines of its own JavaScript, plus a copied 1,100-line OrbitControls). Rebuilding the useful parts properly takes a few sessions. Retrofitting structure into it would take longer and leave hidden problems.

- **License:** MIT (© 2023 Andrew Woan). You may reuse code if you keep the copyright notice. That notice does **not** automatically cover the art (see Assets below).
- **Stack:** plain JavaScript, three.js 0.154 (mid-2023; current is r18x), Vite 4, Express + Socket.IO 4, nipplejs (mobile joystick), GSAP, Sass. No TypeScript, tests or linting.

## How it works

| Part | File(s) | What it does |
|---|---|---|
| Entry | `frontend/index.js` | Opens two Socket.IO namespaces (`/chat`, `/update`), wires up the name and character-select UI and chat |
| Core | `Experience/Experience.js` | **Singleton** via `new Experience()` returning a static instance; owns scene, camera, renderer, resources and the RAF loop |
| World | `World/World.js`, `World/Westgate.js` | Loads 14 baked-texture GLBs (unlit `MeshBasicMaterial` + baked lightmaps) and builds a three.js `Octree` from a separate `collider.glb` |
| Player | `World/Player/Player.js` (755 lines) | Capsule vs Octree collision, WASD + Shift + Space, camera-relative movement, mobile joystick, sends state to the server at 50 Hz |
| Avatar | `World/Player/Avatar.js` | `SkeletonUtils.clone` of a Mixamo-rigged GLB, AnimationMixer with crossfade; clips selected by **array index** |
| Nametag | `World/Player/Nametag.js` | Canvas texture → sprite |
| Server | `server.js` | Express static host + Socket.IO; stores each socket's state and broadcasts all players |

## Worth borrowing (as ideas, re-implemented in TS)

1. **The baked-lighting look.** Unlit materials with baked textures are very cheap to render and look great in low-poly scenes. Consider it for static world pieces later.
2. **A separate simplified collider mesh** for the world, instead of colliding against visual meshes. Keep this idea and use it with Rapier.
3. **Animation crossfade pattern** in `Avatar.js` (`reset → play → crossFadeFrom(0.2)`).
4. **Camera-relative movement** (`getForwardVector` / `getSideVector`) and rotating the avatar toward the movement direction with `quaternion.rotateTowards`.
5. **Canvas-texture nametags.**
6. **Mixamo skeleton.** The avatars use the `mixamorig:` bone naming. That's a good standard to adopt project-wide, because Mixamo has a huge free animation library.
7. **Draco-compressed GLBs** loaded with a decoder path, and a resource loader that emits progress for a preloader.

## Problems not to copy

| # | Problem | Where | Why it matters |
|---|---|---|---|
| 1 | **A broadcast timer is created per connection** and never cleared | `server.js` `setInterval` inside `connection` | With N players there are N timers, each broadcasting *all* players 50×/s. Traffic grows as N², and timers leak after disconnects |
| 2 | **No server validation.** The client sends any position, rotation or skin | `server.js` `updatePlayer` | Trivial teleport or speed cheats, plus crashes from malformed data |
| 3 | **XSS in chat.** Remote names and messages are inserted with `innerHTML` | `frontend/index.js` `displayMessage` | Anyone can inject HTML or script into other players' pages |
| 4 | **No interpolation.** Remote players snap to each packet | `Player.js` `updateOtherPlayers` | Jitter at real-world latency |
| 5 | `scene.traverse` for *every* player in *every* packet | `Player.js` `playerData` handler | Wasted CPU that grows with scene size × players × 50 Hz |
| 6 | `removePlayer` crashes if the id was never added (players who haven't picked a name or skin) | `Player.js` | Uncaught exception in the client |
| 7 | An animation state machine written as dozens of `if` blocks | `Player.js` `updateAvatarAnimation` | Hard to extend (emotes, sitting, driving) and easy to break |
| 8 | Clips selected by index (`animations[0]` = dancing …) | `Avatar.js` | Breaks silently if the GLB's clip order changes |
| 9 | Global singleton via constructor | `Experience.js` | Hidden coupling; hard to test; confuses AI agents about ownership |
| 10 | Initial quaternion `w: 0` (invalid) and camera `near: 0.001` (z-fighting) | `server.js`, `Camera.js` | Small, but symptomatic |
| 11 | Hard-coded spawn coordinates and magic numbers throughout | `Player.js` | Tuning requires code edits |
| 12 | Outdated deps (three 0.154, Vite 4) | `package.json` | Many three.js APIs have since changed or been removed |

## Assets: do not reuse

- **Westgate building models and textures, Panera branding, campus video (`tour.mp4`):** real-world institution and trademark content. Not suitable for your game, and not covered by an explicit art license.
- **Two character models** (`asian_male_animated.glb`, `asian_female_animated.glb`): source and license unknown. Replace them with CC0 or your own.
- **Gilroy fonts** (`public/fonts/`): Gilroy is a **commercial typeface**. Don't ship it without buying a license; use a free font (Inter, Nunito, Fredoka and similar from Google Fonts).
- **Music (`.mp3`):** unknown license. Replace it.

## Mapping to the new architecture

| PSU-VR | New project |
|---|---|
| `Experience` singleton | `core/Game.ts` + explicit service registry |
| Octree + Capsule | Rapier world + `KinematicCharacterController` |
| `CustomOrbitControls` (copied) | Custom `CameraSystem` (follow + collision) |
| `Player.js` monolith | `InputSystem` + `PlayerController` + `AnimationSystem` + `LocalPlayer` entity |
| Socket.IO namespaces | Colyseus `WorldRoom` with schema state + typed messages |
| `otherPlayers` dict | `RemotePlayer` entities with interpolation buffers |
| Male/female skin choice | Avatar recipe + modular character creator |
| Name + chat via DOM strings | React UI, `textContent`, server-side validation |
