import type { Game } from '../core/Game.ts';
import type { ConnectionStatus, NetworkSystem } from '../systems/NetworkSystem.ts';

/**
 * Read-only view of the game for Playwright and the browser console. Dev builds only.
 * Later phases add player position, grounded state, anim state and input injection.
 */
export interface GameTestHooks {
  readonly sessionId: string | null;
  readonly netStatus: ConnectionStatus;
  readonly frame: number;
  readonly fixedSteps: number;
  readonly drawCalls: number;
  readonly triangles: number;
}

declare global {
  interface Window {
    __game?: GameTestHooks;
  }
}

export function createTestHooks(game: Game, network: NetworkSystem): GameTestHooks {
  return {
    get sessionId() {
      return network.sessionId;
    },
    get netStatus() {
      return network.status;
    },
    get frame() {
      return game.frameCount;
    },
    get fixedSteps() {
      return game.loop.totalSteps;
    },
    get drawCalls() {
      return game.renderer.info.render.calls;
    },
    get triangles() {
      return game.renderer.info.render.triangles;
    },
  };
}
