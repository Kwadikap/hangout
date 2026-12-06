export interface FixedTimestepLoopOptions {
  /** Length of one simulation step in seconds (e.g. 1/60). */
  stepSeconds: number;
  /**
   * Longest frame we will try to catch up on, in seconds. Longer frames (tab in background,
   * debugger pause) are clamped so the simulation doesn't run hundreds of steps at once
   * (the "spiral of death").
   */
  maxFrameSeconds?: number;
}

/**
 * Fixed-timestep accumulator ("Fix Your Timestep"). Pure logic with no clock and no DOM:
 * the caller feeds it the real elapsed frame time and gets back how far to step.
 *
 * Simulation runs in exact `stepSeconds` increments. The leftover fraction is exposed as
 * `alpha` (0..1) so rendering can interpolate between the previous and current state.
 */
export class FixedTimestepLoop {
  readonly stepSeconds: number;
  readonly maxFrameSeconds: number;

  private accumulator = 0;
  private steps = 0;

  constructor({ stepSeconds, maxFrameSeconds = 0.25 }: FixedTimestepLoopOptions) {
    if (!(stepSeconds > 0)) throw new RangeError('stepSeconds must be > 0');
    if (!(maxFrameSeconds >= stepSeconds)) {
      throw new RangeError('maxFrameSeconds must be >= stepSeconds');
    }
    this.stepSeconds = stepSeconds;
    this.maxFrameSeconds = maxFrameSeconds;
  }

  /**
   * Advance by one rendered frame.
   * @param frameSeconds real time since the previous frame (negative/NaN treated as 0)
   * @param onStep called once per fixed step with `stepSeconds`
   * @returns interpolation factor `alpha` in [0, 1)
   */
  advance(frameSeconds: number, onStep: (dt: number) => void): number {
    const frame = Number.isFinite(frameSeconds) ? Math.max(0, frameSeconds) : 0;
    this.accumulator += Math.min(frame, this.maxFrameSeconds);

    while (this.accumulator >= this.stepSeconds) {
      onStep(this.stepSeconds);
      this.accumulator -= this.stepSeconds;
      this.steps++;
    }
    return this.alpha;
  }

  /** Fraction of a step accumulated but not yet simulated, in [0, 1). */
  get alpha(): number {
    return this.accumulator / this.stepSeconds;
  }

  /** Total fixed steps simulated since creation. */
  get totalSteps(): number {
    return this.steps;
  }
}
