import { describe, expect, it } from 'vitest';
import { REVEAL_DURATION_S, revealDecision, wipeEdge } from '../../src/components/media/reveal/logic.ts';

describe('product shot reveal decision', () => {
  it('reveals only when motion is welcome and WebGL exists', () => {
    expect(revealDecision({ reducedMotion: false, webgl: true })).toBe('reveal');
  });

  it('keeps the plain picture under reduced motion, even with WebGL', () => {
    expect(revealDecision({ reducedMotion: true, webgl: true })).toBe('static');
  });

  it('keeps the plain picture without WebGL', () => {
    expect(revealDecision({ reducedMotion: false, webgl: false })).toBe('static');
  });
});

describe('product shot reveal geometry', () => {
  it('starts with nothing revealed and ends with everything revealed', () => {
    // The edge must sit fully outside the image at both ends, so the first and last frames are exact.
    expect(wipeEdge(0)).toBeLessThan(-0.1);
    expect(wipeEdge(1)).toBeGreaterThan(1.1);
  });

  it('moves monotonically from start to end', () => {
    let previous = wipeEdge(0);
    for (let p = 0.05; p <= 1; p += 0.05) {
      const edge = wipeEdge(p);
      expect(edge).toBeGreaterThan(previous);
      previous = edge;
    }
  });

  it('clamps progress outside [0, 1]', () => {
    expect(wipeEdge(-3)).toBe(wipeEdge(0));
    expect(wipeEdge(7)).toBe(wipeEdge(1));
  });

  it('runs for about 0.9 seconds', () => {
    expect(REVEAL_DURATION_S).toBe(0.9);
  });
});
