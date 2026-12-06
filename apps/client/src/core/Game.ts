import { FIXED_DT } from '@hangout/shared';
import {
  AmbientLight,
  Color,
  DirectionalLight,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from 'three';
import { SpinningCube } from '../world/SpinningCube.ts';
import { FixedTimestepLoop } from './FixedTimestepLoop.ts';

const MAX_PIXEL_RATIO = 2;

/**
 * Owns the renderer, scene, camera and the frame loop, and defines the ONE update order
 * (CLAUDE.md rule 2). Everything it needs is created here or passed in. No globals.
 */
export class Game {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera: PerspectiveCamera;
  readonly loop = new FixedTimestepLoop({ stepSeconds: FIXED_DT });
  readonly cube: SpinningCube;

  /** When true, fixed steps are skipped (rendering continues). */
  paused = false;
  frameCount = 0;

  private lastTimeMs: number | null = null;
  private readonly frameEndListeners = new Set<() => void>();
  private readonly onResize = (): void => {
    this.resize();
  };

  constructor(private readonly container: HTMLElement) {
    this.renderer = new WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
    this.container.appendChild(this.renderer.domElement);

    this.camera = new PerspectiveCamera(60, 1, 0.1, 500);
    this.camera.position.set(0, 1.5, 4);
    this.camera.lookAt(0, 0, 0);

    this.scene.background = new Color(0xbfe3ff);
    this.scene.add(new AmbientLight(0xffffff, 0.6));
    const sun = new DirectionalLight(0xffffff, 2);
    sun.position.set(3, 5, 2);
    this.scene.add(sun);

    this.cube = new SpinningCube(this.scene);

    window.addEventListener('resize', this.onResize);
    this.resize();
  }

  start(): void {
    this.renderer.setAnimationLoop((timeMs) => {
      this.frame(timeMs);
    });
  }

  /** One rendered frame, in the fixed order from CLAUDE.md. */
  private frame(timeMs: number): void {
    const frameSeconds = this.lastTimeMs === null ? 0 : (timeMs - this.lastTimeMs) / 1000;
    this.lastTimeMs = timeMs;
    this.frameCount++;

    // 1. input              (Phase 1: InputSystem)
    // 2. network receive    (Phase 2: NetworkSystem)
    // 3. physics step @60Hz + 4. controllers, inside the fixed step
    const alpha = this.loop.advance(this.paused ? 0 : frameSeconds, (dt) => {
      this.cube.fixedUpdate(dt);
    });
    // 5. animation          (Phase 1: AnimationSystem)
    // 6. camera             (Phase 1: CameraSystem)
    // 7. network send       (Phase 2: NetworkSystem)
    // 8. render
    this.cube.render(alpha);
    this.renderer.render(this.scene, this.camera);

    for (const listener of this.frameEndListeners) listener();
  }

  /** Run `listener` after every rendered frame (debug overlays, stats). Returns an unsubscribe. */
  onFrameEnd(listener: () => void): () => void {
    this.frameEndListeners.add(listener);
    return () => this.frameEndListeners.delete(listener);
  }

  private resize(): void {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  dispose(): void {
    this.renderer.setAnimationLoop(null);
    window.removeEventListener('resize', this.onResize);
    this.frameEndListeners.clear();
    this.cube.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
