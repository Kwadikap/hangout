import { DEFAULT_SERVER_PORT } from '@hangout/shared';
import { Game } from './core/Game.ts';
import { NetworkSystem, resolveServerUrl } from './systems/NetworkSystem.ts';

const container = document.getElementById('app');
if (!container) throw new Error('#app element not found');

const game = new Game(container);
game.start();

const network = new NetworkSystem(
  resolveServerUrl(import.meta.env.VITE_SERVER_URL, window.location, DEFAULT_SERVER_PORT),
);
// Phase 2 replaces this placeholder with the name-entry screen.
void network.connect({ name: `Guest-${Math.floor(Math.random() * 10000).toString()}` });

// Dev-only debug layer. `import.meta.env.DEV` is replaced with `false` in production builds,
// so this branch and the dynamically imported module are dropped from the bundle.
let disposeDebug: (() => void) | undefined;
if (import.meta.env.DEV) {
  void import('./debug/installDebug.ts').then(({ installDebug }) => {
    disposeDebug = installDebug(game, network);
  });
}

// Vite HMR: tear everything down before the new module creates replacements.
import.meta.hot?.dispose(() => {
  disposeDebug?.();
  network.dispose();
  game.dispose();
});
