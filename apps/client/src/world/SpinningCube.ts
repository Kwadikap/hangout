import { BoxGeometry, Mesh, MeshStandardMaterial, type Scene } from 'three';

/**
 * Phase 0 placeholder: a cube that spins in the fixed update and is drawn with
 * interpolation between the previous and current simulated rotation.
 */
export class SpinningCube {
  /** Spin speed in radians per second. Tunable from the debug panel. */
  speed = 1.2;

  private readonly mesh: Mesh<BoxGeometry, MeshStandardMaterial>;
  private previousAngle = 0;
  private currentAngle = 0;

  constructor(private readonly scene: Scene) {
    this.mesh = new Mesh(new BoxGeometry(1, 1, 1), new MeshStandardMaterial({ color: 0x4f8cff }));
    this.scene.add(this.mesh);
  }

  /** Simulation: advance by exactly one fixed step. */
  fixedUpdate(dt: number): void {
    this.previousAngle = this.currentAngle;
    this.currentAngle += this.speed * dt;
  }

  /** Rendering: blend between the last two simulated states. */
  render(alpha: number): void {
    const angle = this.previousAngle + (this.currentAngle - this.previousAngle) * alpha;
    this.mesh.rotation.set(angle * 0.6, angle, 0);
  }

  dispose(): void {
    this.scene.remove(this.mesh);
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
