import { Game } from './core/Game.ts';

const container = document.getElementById('app');
if (!container) throw new Error('#app element not found');

const game = new Game(container);
game.start();

// Vite HMR: tear the old game down before the new module creates another one.
import.meta.hot?.dispose(() => {
  game.dispose();
});
