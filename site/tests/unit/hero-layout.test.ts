/**
 * Hero layout (src/hero/layout.ts): determinism, lattice bounds, the three paths and the path
 * index of every particle. Pure maths, no three.js.
 */
import { describe, expect, it } from 'vitest';
import { buildHeroLayout, bezier, PLATE, projectEndpoints, viewFor } from '../../src/hero/layout.ts';

const layout = buildHeroLayout({ seed: 7, count: 900 });

describe('buildHeroLayout', () => {
  it('is deterministic for a seed and changes with the seed', () => {
    const again = buildHeroLayout({ seed: 7, count: 900 });
    expect(again.scatter).toEqual(layout.scatter);
    expect(again.lattice).toEqual(layout.lattice);
    expect(again.path).toEqual(layout.path);
    expect(again.pathIndex).toEqual(layout.pathIndex);
    const other = buildHeroLayout({ seed: 8, count: 900 });
    expect(other.scatter).not.toEqual(layout.scatter);
  });

  it('rounds the count to a full lattice (cols x rows) and sizes every array to it', () => {
    expect(layout.count).toBe(layout.cols * layout.rows);
    expect(layout.scatter.length).toBe(layout.count * 3);
    expect(layout.lattice.length).toBe(layout.count * 3);
    expect(layout.path.length).toBe(layout.count * 3);
    expect(layout.pathIndex.length).toBe(layout.count);
    expect(layout.pathT.length).toBe(layout.count);
    expect(layout.stay.length).toBe(layout.count);
  });

  it('keeps every lattice point on the plate, inside its bounds', () => {
    const eps = 1e-6;
    for (let i = 0; i < layout.count; i++) {
      const x = layout.lattice[3 * i]!;
      const y = layout.lattice[3 * i + 1]!;
      const z = layout.lattice[3 * i + 2]!;
      expect(Math.abs(x)).toBeLessThanOrEqual(PLATE.halfWidth + eps);
      expect(Math.abs(z)).toBeLessThanOrEqual(PLATE.halfDepth + eps);
      expect(y).toBe(0);
    }
  });

  it('places every lattice node exactly once (a precise grid, no duplicates)', () => {
    const seen = new Set<string>();
    for (let i = 0; i < layout.count; i++) {
      seen.add(`${layout.lattice[3 * i]!.toFixed(6)},${layout.lattice[3 * i + 2]!.toFixed(6)}`);
    }
    expect(seen.size).toBe(layout.count);
  });
});

describe('three paths', () => {
  it('has exactly three end points, pairwise distinct', () => {
    expect(layout.endpoints).toHaveLength(3);
    for (let a = 0; a < 3; a++) {
      for (let b = a + 1; b < 3; b++) {
        const pa = layout.endpoints[a]!;
        const pb = layout.endpoints[b]!;
        const d = Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]);
        expect(d).toBeGreaterThan(1);
      }
    }
  });

  it('orders the end points top to bottom (upper, middle, lower), in world and on screen', () => {
    const [upper, middle, lower] = layout.endpoints;
    expect(upper![1]).toBeGreaterThan(middle![1]);
    expect(middle![1]).toBeGreaterThan(lower![1]);
    const screen = projectEndpoints(viewFor(1.6));
    expect(screen[0]![1]).toBeLessThan(screen[1]![1]);
    expect(screen[1]![1]).toBeLessThan(screen[2]![1]);
  });

  it('keeps all three end points on the right of the plate', () => {
    for (const p of layout.endpoints) expect(p[0]).toBeGreaterThan(PLATE.halfWidth);
  });

  it('gives every curve a polyline that starts at the plate far edge and ends at its end point', () => {
    layout.polylines.forEach((flat, k) => {
      const n = flat.length / 3;
      expect(flat[2]).toBeCloseTo(-PLATE.halfDepth, 6);
      const last = [flat[3 * (n - 1)]!, flat[3 * (n - 1) + 1]!, flat[3 * (n - 1) + 2]!];
      const end = layout.endpoints[k]!;
      expect(last[0]).toBeCloseTo(end[0], 6);
      expect(last[1]).toBeCloseTo(end[1], 6);
      expect(last[2]).toBeCloseTo(end[2], 6);
    });
  });

  it('puts every flowing particle exactly on its path curve', () => {
    for (let i = 0; i < layout.count; i += 37) {
      if (layout.stay[i] === 1) continue;
      const at = bezier(layout.curves[layout.pathIndex[i]!]!, layout.pathT[i]!);
      expect(layout.path[3 * i]).toBeCloseTo(at[0], 6);
      expect(layout.path[3 * i + 1]).toBeCloseTo(at[1], 6);
      expect(layout.path[3 * i + 2]).toBeCloseTo(at[2], 6);
    }
  });
});

describe('particles', () => {
  it('gives every particle a path index in 0..2 and a t in 0..1', () => {
    const counts = [0, 0, 0];
    for (let i = 0; i < layout.count; i++) {
      const k = layout.pathIndex[i]!;
      expect([0, 1, 2]).toContain(k);
      counts[k]!++;
      expect(layout.pathT[i]).toBeGreaterThanOrEqual(0);
      expect(layout.pathT[i]).toBeLessThanOrEqual(1);
    }
    // Thirds by lattice x, so each path is roughly a third of the field.
    counts.forEach((c) => expect(Math.abs(c - layout.count / 3)).toBeLessThanOrEqual(2));
  });

  it('keeps roughly a fifth of the particles on the lattice as the resting structure', () => {
    const stays = layout.stay.reduce((sum, v) => sum + v, 0) / layout.count;
    expect(stays).toBeGreaterThan(0.1);
    expect(stays).toBeLessThan(0.3);
  });
});
