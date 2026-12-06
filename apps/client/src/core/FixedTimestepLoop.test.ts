import { describe, expect, it } from 'vitest';
import { FixedTimestepLoop } from './FixedTimestepLoop.ts';

const STEP = 1 / 60;

function run(loop: FixedTimestepLoop, frameSeconds: number): { steps: number; alpha: number } {
  let steps = 0;
  const alpha = loop.advance(frameSeconds, () => steps++);
  return { steps, alpha };
}

describe('FixedTimestepLoop', () => {
  it('runs no step for a frame shorter than one step', () => {
    const loop = new FixedTimestepLoop({ stepSeconds: STEP });
    const { steps, alpha } = run(loop, STEP / 2);
    expect(steps).toBe(0);
    expect(alpha).toBeCloseTo(0.5);
  });

  it('runs exactly one step per step-length frame', () => {
    const loop = new FixedTimestepLoop({ stepSeconds: STEP });
    for (let i = 0; i < 10; i++) expect(run(loop, STEP).steps).toBe(1);
    expect(loop.totalSteps).toBe(10);
  });

  it('runs multiple steps for a long frame (e.g. 30 fps)', () => {
    const loop = new FixedTimestepLoop({ stepSeconds: STEP });
    expect(run(loop, 2 * STEP).steps).toBe(2);
  });

  it('carries the remainder across frames', () => {
    const loop = new FixedTimestepLoop({ stepSeconds: STEP });
    expect(run(loop, 0.6 * STEP).steps).toBe(0);
    const second = run(loop, 0.6 * STEP);
    expect(second.steps).toBe(1);
    expect(second.alpha).toBeCloseTo(0.2);
  });

  it('simulates the same total time regardless of frame rate', () => {
    const at144 = new FixedTimestepLoop({ stepSeconds: STEP });
    const at30 = new FixedTimestepLoop({ stepSeconds: STEP });
    for (let i = 0; i < 144; i++) run(at144, 1 / 144);
    for (let i = 0; i < 30; i++) run(at30, 1 / 30);
    // One second of real time is 60 steps (±1 for float rounding at the boundary).
    expect(Math.abs(at144.totalSteps - 60)).toBeLessThanOrEqual(1);
    expect(Math.abs(at30.totalSteps - 60)).toBeLessThanOrEqual(1);
  });

  it('clamps huge frames to avoid the spiral of death', () => {
    const loop = new FixedTimestepLoop({ stepSeconds: STEP, maxFrameSeconds: 0.25 });
    expect(run(loop, 10).steps).toBe(Math.floor(0.25 / STEP));
  });

  it('ignores negative and non-finite frame times', () => {
    const loop = new FixedTimestepLoop({ stepSeconds: STEP });
    expect(run(loop, -1).steps).toBe(0);
    expect(run(loop, Number.NaN).steps).toBe(0);
    expect(run(loop, Number.POSITIVE_INFINITY).steps).toBe(0);
    expect(loop.alpha).toBe(0);
  });

  it('passes the fixed step length to the callback', () => {
    const loop = new FixedTimestepLoop({ stepSeconds: STEP });
    const dts: number[] = [];
    loop.advance(3 * STEP, (dt) => dts.push(dt));
    expect(dts).toEqual([STEP, STEP, STEP]);
  });

  it('keeps alpha in [0, 1)', () => {
    const loop = new FixedTimestepLoop({ stepSeconds: STEP });
    for (let i = 0; i < 500; i++) {
      const alpha = loop.advance(Math.random() * 0.05, () => undefined);
      expect(alpha).toBeGreaterThanOrEqual(0);
      expect(alpha).toBeLessThan(1);
    }
  });

  it('rejects invalid options', () => {
    expect(() => new FixedTimestepLoop({ stepSeconds: 0 })).toThrow(RangeError);
    expect(() => new FixedTimestepLoop({ stepSeconds: 0.1, maxFrameSeconds: 0.05 })).toThrow(
      RangeError,
    );
  });
});
