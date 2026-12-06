import { Client, type Room } from '@colyseus/sdk';
import { type JoinOptionsInput, ROOM_WORLD } from '@hangout/shared';

export type ConnectionStatus = 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error';

/**
 * Owns the Colyseus client and the world room connection.
 * Phase 0: connect, expose the session id, log lifecycle events.
 * Phase 2 adds state sync, the `move` send stage and reconnection handling.
 */
export class NetworkSystem {
  status: ConnectionStatus = 'idle';
  sessionId: string | null = null;

  private readonly client: Client;
  private room: Room | null = null;
  private disposed = false;

  constructor(readonly serverUrl: string) {
    this.client = new Client(serverUrl);
  }

  async connect(options: JoinOptionsInput): Promise<void> {
    this.status = 'connecting';
    try {
      const room = await this.client.joinOrCreate(ROOM_WORLD, options);
      if (this.disposed) {
        await room.leave();
        return;
      }
      this.room = room;
      this.sessionId = room.sessionId;
      this.status = 'connected';
      console.info(`[net] connected to ${ROOM_WORLD} as session ${room.sessionId}`);

      room.onLeave((code) => {
        this.status = 'disconnected';
        console.info(`[net] left room (code ${code})`);
      });
      room.onError((code, message) => {
        console.warn(`[net] room error ${code}: ${message ?? ''}`);
      });
    } catch (error) {
      this.status = 'error';
      console.error(`[net] could not connect to ${this.serverUrl}`, error);
    }
  }

  dispose(): void {
    this.disposed = true;
    const room = this.room;
    this.room = null;
    if (room) void room.leave();
  }
}

/** Server URL from VITE_SERVER_URL, else the page's host on the default Colyseus port. */
export function resolveServerUrl(
  env: string | undefined,
  location: Pick<Location, 'protocol' | 'hostname'>,
  port: number,
): string {
  if (env) return env;
  const protocol = location.protocol === 'https:' ? 'https:' : 'http:';
  return `${protocol}//${location.hostname}:${port}`;
}
