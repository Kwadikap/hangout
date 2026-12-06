/** Fixed physics/simulation step rate (Hz). The client loop steps at exactly this rate. */
export const PHYSICS_HZ = 60;
/** Fixed simulation step in seconds. */
export const FIXED_DT = 1 / PHYSICS_HZ;
/** Client → server state send rate (Hz). Within the 10–20 Hz budget from CLAUDE.md. */
export const NET_SEND_HZ = 20;
/** Server → client state patch rate (Hz). */
export const NET_PATCH_HZ = 20;
/** Maximum players in one world room. */
export const MAX_PLAYERS = 8;
/** Default Colyseus server port (local dev). */
export const DEFAULT_SERVER_PORT = 2567;
