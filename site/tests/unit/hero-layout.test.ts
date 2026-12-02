/**
 * Hero layout (src/hero/layout.ts): determinism, lattice bounds, the three paths and the path
 * index of every particle. Pure maths, no three.js.
 */
import { describe, expect, it } from 'vitest';
import {
  buildHeroLayout,
  bezier,
  LATTICE,
  PLATE,
  PLATE_YAW,
  projectEndpoints,
  projectPoint,
  RIBBON_HALF_WIDTH,
  viewFor,
} from '../../src/hero/layout.ts';

const layout = buildHeroLayout({ seed: 7, count: 900 });

/** World (x, z) back into the plate's own frame (undoes the yaw). */
function toPlate(x: number, z: number): [number, number] {
  const s = Math.sin(PLATE_YAW);
  const c = Math.cos(PLATE_YAW);
  return [x * c - z * s, x * s + z * c];
}

describe('buildHeroLayout', () => {
  it('is deterministic for a seed and changes with the seed', () => {
    const again = buildHeroLayout({ seed: 7, count: 900 });
    expect(again.scatter).toEqual(layout.scatter);
    expect(again.lattice).toEqual(layout.lattice);
    expect(again.path).toEqual(layout.path);
    expect(again.pathIndex).toEqual(layout.pathIndex);
    expect(buildHeroLayout({ seed: 8, count: 900 }).scatter).not.toEqual(layout.scatter);
  });

  it('keeps the requested particle count and a fixed 28 x 16 lattice', () => {
    expect(layout.count).toBe(900);
    expect(layout.cols).toBe(LATTICE.cols);
    expect(layout.rows).toBe(LATTICE.rows);
    expect(layout.nodes.length).toBe(LATTICE.cols * LATTICE.rows * 3);
    expect(layout.scatter.length).toBe(layout.count * 3);
    expect(layout.lattice.length).toBe(layout.count * 3);
    expect(layout.path.length).toBe(layout.count * 3);
    expect(layout.pathIndex.length).toBe(layout.count);
    expect(layout.stay.length).toBe(layout.count);
  });

  it('keeps every lattice node and particle on the plate, inside its bounds in the plate frame', () => {
    const eps = 0.05; // the stacking jitter
    for (let i = 0; i < layout.nodes.length; i += 3) {
      const [x, z] = toPlate(layout.nodes[i]!, layout.nodes[i + 2]!);
      expect(Math.abs(x)).toBeLessThanOrEqual(PLATE.halfWidth + 1e-6);
      expect(Math.abs(z)).toBeLessThanOrEqual(PLATE.halfDepth + 1e-6);
      expect(layout.nodes[i + 1]).toBe(0);
    }
    for (let i = 0; i < layout.count; i++) {
      const [x, z] = toPlate(layout.lattice[3 * i]!, layout.lattice[3 * i + 2]!);
      expect(Math.abs(x)).toBeLessThanOrEqual(PLATE.halfWidth + eps);
      expect(Math.abs(z)).toBeLessThanOrEqual(PLATE.halfDepth + eps);
    }
  });

  it('puts every lattice node under at least one particle (a full grid, not a sparse one)', () => {
    const hit = new Set<number>();
    for (let i = 0; i < layout.count; i++) {
      const [x, z] = toPlate(layout.lattice[3 * i]!, layout.lattice[3 * i + 2]!);
      const c = Math.round(((x / (2 * PLATE.halfWidth)) + 0.5) * (LATTICE.cols - 1));
      const r = Math.round(((z / (2 * PLATE.halfDepth)) + 0.5) * (LATTICE.rows - 1));
      hit.add(r * LATTICE.cols + c);
    }
    expect(hit.size).toBe(LATTICE.cols * LATTICE.rows);
  });
});

describe('three paths', () => {
  it('has exactly three end points, pairwise distinct', () => {
    expect(layout.endpoints).toHaveLength(3);
    for (let a = 0; a < 3; a++) {
      for (let b = a + 1; b < 3; b++) {
        const pa = layout.endpoints[a]!;
        const pb = layout.endpoints[b]!;
        expect(Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2])).toBeGreaterThan(1);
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

  it('starts the three paths at three different points on the far edge, ordered top to bottom on screen', () => {
    const starts = layout.polylines.map((flat) => [flat[0]!, flat[1]!, flat[2]!] as const);
    starts.forEach((s) => {
      const [, z] = toPlate(s[0], s[2]);
      expect(z).toBeCloseTo(-PLATE.halfDepth, 6);
    });
    const screen = starts.map((s) => {
      const v = viewFor(1.6);
      return { y: projectPoint(v, [s[0], s[1], s[2]])[1] };
    });
    expect(screen[0]!.y).toBeLessThan(screen[1]!.y);
    expect(screen[1]!.y).toBeLessThan(screen[2]!.y);
  });

  it('gives every curve a polyline that ends at its end point', () => {
    layout.polylines.forEach((flat, k) => {
      const n = flat.length / 3;
      const end = layout.endpoints[k]!;
      expect(flat[3 * (n - 1)]).toBeCloseTo(end[0], 6);
      expect(flat[3 * (n - 1) + 1]).toBeCloseTo(end[1], 6);
      expect(flat[3 * (n - 1) + 2]).toBeCloseTo(end[2], 6);
    });
  });

  it('puts every flowing particle on its path curve, within the ribbon width', () => {
    const limit = Math.sqrt(3) * RIBBON_HALF_WIDTH + 1e-6;
    for (let i = 0; i < layout.count; i += 37) {
      if (layout.stay[i] === 1) continue;
      const at = bezier(layout.curves[layout.pathIndex[i]!]!, layout.pathT[i]!);
      const d = Math.hypot(layout.path[3 * i]! - at[0], layout.path[3 * i + 1]! - at[1], layout.path[3 * i + 2]! - at[2]);
      expect(d).toBeLessThanOrEqual(limit);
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
    counts.forEach((c) => expect(Math.abs(c - layout.count / 3)).toBeLessThanOrEqual(2));
  });

  it('keeps roughly a fifth of the particles on the lattice as the resting structure', () => {
    const stays = layout.stay.reduce((sum, v) => sum + v, 0) / layout.count;
    expect(stays).toBeGreaterThan(0.1);
    expect(stays).toBeLessThan(0.3);
  });

  it('adds fragments for stage one (pairs of points, deterministic)', () => {
    expect(layout.fragments.length).toBeGreaterThan(0);
    expect(layout.fragments.length % 6).toBe(0);
    expect(buildHeroLayout({ seed: 7, count: 900 }).fragments).toEqual(layout.fragments);
  });
});
