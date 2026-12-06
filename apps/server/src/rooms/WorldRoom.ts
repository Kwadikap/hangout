import { type Client, ErrorCode, Room, ServerError } from '@colyseus/core';
import { JoinOptions, MAX_PLAYERS } from '@hangout/shared';
import { WorldState } from '../schema/WorldState.ts';

type WorldClient = Client<{ auth: JoinOptions }>;

/** The shared open world. One room holds up to MAX_PLAYERS friends. */
export class WorldRoom extends Room<{ state: WorldState; client: WorldClient }> {
  override maxClients = MAX_PLAYERS;
  override state = new WorldState();

  /** Validates join options before a seat is granted. The return value becomes `client.auth`. */
  override onAuth(_client: WorldClient, options: unknown): JoinOptions {
    const result = JoinOptions.safeParse(options);
    if (!result.success) {
      throw new ServerError(ErrorCode.AUTH_FAILED, 'Invalid join options');
    }
    return result.data;
  }

  override onJoin(client: WorldClient): void {
    console.log(
      `[WorldRoom ${this.roomId}] join ${client.sessionId} (${client.auth?.name ?? '?'})`,
    );
  }

  override onLeave(client: WorldClient, code?: number): void {
    console.log(`[WorldRoom ${this.roomId}] leave ${client.sessionId} (code ${code ?? '-'})`);
  }

  override onDispose(): void {
    console.log(`[WorldRoom ${this.roomId}] disposed`);
  }
}
