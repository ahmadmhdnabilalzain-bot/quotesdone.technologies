import { describe, expect, it } from 'vitest';
import { MAX_DPR, MIN_SCALE, PIXEL_BUDGET, createFrameGovernor, dprFor } from '../../src/hero/quality.ts';

describe('hero drawing resolution', () => {
  it('keeps the device ratio when the stage fits the pixel budget', () => {
    expect(dprFor(1280, 720, 1)).toBe(1);
    expect(dprFor(1536, 864, 1)).toBe(1);
  });

  it('never draws more than the pixel budget, whatever the screen', () => {
    for (const [width, height, device] of [[1536, 864, 1.25], [1440, 900, 2], [2560, 1440, 2], [3840, 2160, 1], [1728, 1117, 3]] as const) {
      const dpr = dprFor(width, height, device);
      expect(width * height * dpr * dpr).toBeLessThanOrEqual(PIXEL_BUDGET * 1.001);
      expect(dpr).toBeLessThanOrEqual(MAX_DPR);
    }
  });

  it('draws fewer pixels when the governor lowers the scale', () => {
    expect(dprFor(1440, 900, 2, 0.8)).toBeCloseTo(dprFor(1440, 900, 2) * 0.8);
  });

  it('rejects a stage with no area', () => {
    expect(() => dprFor(0, 900, 2)).toThrow(RangeError);
  });
});

describe('hero frame governor', () => {
  const feed = (governor: ReturnType<typeof createFrameGovernor>, ms: number, frames: number): number[] => {
    const steps: number[] = [];
    for (let i = 0; i < frames; i += 1) {
      const next = governor.sample(ms);
      if (next !== null) steps.push(next);
    }
    return steps;
  };

  it('leaves the scale alone while frames arrive on time', () => {
    expect(feed(createFrameGovernor(), 16.7, 600)).toEqual([]);
  });

  it('steps the scale down when frames stay slow, and stops at the floor', () => {
    const steps = feed(createFrameGovernor(), 34, 2000);
    expect(steps.length).toBeGreaterThan(1);
    expect(steps[0]).toBeLessThan(1);
    expect(steps.at(-1)).toBe(MIN_SCALE);
    expect([...steps].sort((a, b) => b - a)).toEqual(steps);
  });

  it('ignores the warm-up frames and single long pauses', () => {
    const governor = createFrameGovernor();
    expect(feed(governor, 120, 10)).toEqual([]);
    expect(feed(governor, 16.7, 100)).toEqual([]);
    expect(governor.sample(900)).toBeNull();
    expect(feed(governor, 16.7, 100)).toEqual([]);
  });
});
