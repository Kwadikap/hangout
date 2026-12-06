import GUI from 'lil-gui';
import Stats from 'stats-gl';
import type { Game } from '../core/Game.ts';
import type { NetworkSystem } from '../systems/NetworkSystem.ts';
import { createTestHooks } from './testHooks.ts';

/**
 * Dev-only debug layer: stats-gl overlay (FPS / CPU / GPU), a lil-gui tuning panel with
 * live renderer and network info, and `window.__game` test hooks.
 * Loaded through a dynamic import behind `import.meta.env.DEV`, so it is absent from
 * production builds. Returns a function that removes everything it added.
 */
export function installDebug(game: Game, network: NetworkSystem): () => void {
  const stats = new Stats({ trackGPU: true, horizontal: false });
  void stats.init(game.renderer);
  document.body.appendChild(stats.dom);

  const hooks = createTestHooks(game, network);
  window.__game = hooks;

  const gui = new GUI({ title: 'Debug' });
  const cube = gui.addFolder('Cube');
  cube.add(game.cube, 'speed', -5, 5, 0.1).name('spin speed (rad/s)');
  cube.add(game, 'paused');

  // lil-gui needs plain properties to `.listen()` to, so mirror the getters each frame.
  const info = { drawCalls: 0, triangles: 0, fixedSteps: 0, session: '-', status: '-' };
  const infoFolder = gui.addFolder('Info');
  infoFolder.add(info, 'drawCalls').name('draw calls').disable().listen();
  infoFolder.add(info, 'triangles').disable().listen();
  infoFolder.add(info, 'fixedSteps').name('fixed steps').disable().listen();
  infoFolder.add(info, 'session').disable().listen();
  infoFolder.add(info, 'status').name('net status').disable().listen();

  const unsubscribe = game.onFrameEnd(() => {
    stats.update();
    info.drawCalls = hooks.drawCalls;
    info.triangles = hooks.triangles;
    info.fixedSteps = hooks.fixedSteps;
    info.session = hooks.sessionId ?? '-';
    info.status = hooks.netStatus;
  });

  return () => {
    unsubscribe();
    gui.destroy();
    stats.dispose();
    stats.dom.remove();
    delete window.__game;
  };
}
