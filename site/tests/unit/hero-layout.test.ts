/**
 * Hero layout (src/hero/layout.ts): the monolith's cells and slots, the scatter region, the flight of
 * each cell, the camera framing and the label anchors. Pure maths, no three.js.
 */
import { describe, expect, it } from 'vitest';
import {
  buildCells,
  CELL,
  channelDraw,
  clamp01,
  easeInOutCubic,
  GRID,
  labelAnchors,
  MAX_DELAY_SHARE,
  mulberry32,
  MONOLITH,
  poseAt,
  rowY,
  scatterScaleOf,
  scatterStart,
  SLOT_ROWS,
  slotRowFor,
  STRIDE,
  viewFor,
} from '../../src/hero/layout.ts';

const cells = buildCells(1);
const wide = viewFor(1.6);

describe('monolith cells', () => {
  it('has 260 cells: 10 by 13 open rows by 2 depths, with the three slot rows left empty', () => {
    expect(cells).toHaveLength(GRID.cols * (GRID.rows - SLOT_ROWS.length) * GRID.depth);
    expect(cells).toHaveLength(260);
  });

  it('is deterministic for a seed and changes with the seed', () => {
    expect(buildCells(1)).toEqual(cells);
    expect(buildCells(2)[0]!.unit).not.toEqual(cells[0]!.unit);
  });

  it('places every cell inside the monolith box and never in a slot row', () => {
    const halfW = MONOLITH[0] / 2;
    const halfH = MONOLITH[1] / 2;
    const halfD = MONOLITH[2] / 2;
    const slotYs = SLOT_ROWS.map((row) => rowY(row));
    for (const cell of cells) {
      const [x, y, z] = cell.target;
      expect(Math.abs(x) + CELL.w / 2).toBeLessThanOrEqual(halfW + 1e-9);
      expect(Math.abs(y) + CELL.h / 2).toBeLessThanOrEqual(halfH + 1e-9);
      expect(Math.abs(z) + CELL.d / 2).toBeLessThanOrEqual(halfD + 1e-9);
      for (const slotY of slotYs) expect(Math.abs(y - slotY)).toBeGreaterThan(STRIDE[1] / 2);
    }
  });

  it('has pale cells on the front only (depth 0) and dark cells at the back', () => {
    const pale = cells.filter((c) => c.pale);
    expect(pale).toHaveLength(cells.length / 2);
    for (const cell of pale) expect(cell.target[2]).toBeLessThan(0);
  });

  it('delays every cell within the allowed share, earliest near the centre', () => {
    for (const cell of cells) {
      expect(cell.delay).toBeGreaterThanOrEqual(0);
      expect(cell.delay).toBeLessThanOrEqual(MAX_DELAY_SHARE + 0.02 + 1e-9);
    }
    const centre = cells.reduce((best, c) => (Math.hypot(...c.target.slice(0, 2)) < Math.hypot(...best.target.slice(0, 2)) ? c : best));
    const edge = cells.reduce((best, c) => (Math.hypot(...c.target.slice(0, 2)) > Math.hypot(...best.target.slice(0, 2)) ? c : best));
    expect(centre.delay).toBeLessThan(edge.delay);
  });
});

describe('scatter', () => {
  it('starts every cell inside the right two-thirds of the view', () => {
    for (const cell of cells) {
      const [x] = scatterStart(cell, wide);
      const screenX = x + wide.centreX;
      expect(screenX).toBeGreaterThanOrEqual((0.36 - 0.5) * wide.visibleWidth - 1e-9);
      expect(screenX).toBeLessThanOrEqual((0.98 - 0.5) * wide.visibleWidth + 1e-9);
    }
  });

  it('gives cells slightly different sizes while scattered', () => {
    const scales = cells.map((c) => scatterScaleOf(c)[0]);
    expect(Math.min(...scales)).toBeGreaterThan(0.8);
    expect(Math.max(...scales)).toBeLessThan(1.3);
    expect(new Set(scales.map((s) => s.toFixed(3))).size).toBeGreaterThan(cells.length / 2);
  });
});

describe('poseAt (the single assembly move)', () => {
  const cell = cells[10]!;
  const start = scatterStart(cell, wide);
  const scale = scatterScaleOf(cell);

  it('starts at the scattered pose and ends exactly docked', () => {
    const first = poseAt(cell, start, scale, 0);
    expect(first.position).toEqual(start);
    expect(first.scale).toEqual(scale);
    const last = poseAt(cell, start, scale, 1);
    expect(last.position[0]).toBeCloseTo(cell.target[0], 9);
    expect(last.position[1]).toBeCloseTo(cell.target[1], 9);
    expect(last.position[2]).toBeCloseTo(cell.target[2], 9);
    expect(last.scale).toEqual([1, 1, 1]);
    expect(last.rotation.every((r) => Math.abs(r) < 1e-9)).toBe(true);
  });

  it('is continuous: small steps in progress make small steps in position', () => {
    let previous = poseAt(cell, start, scale, 0).position;
    for (let p = 0.01; p <= 1.0001; p += 0.01) {
      const next = poseAt(cell, start, scale, p).position;
      const step = Math.hypot(next[0] - previous[0], next[1] - previous[1], next[2] - previous[2]);
      expect(step).toBeLessThan(0.6);
      previous = next;
    }
  });

  it('keeps every flight inside the move (the last cell docks before progress 1)', () => {
    const latest = Math.max(...cells.map((c) => c.delay)) + 0.72;
    expect(latest).toBeLessThanOrEqual(1.0 + 1e-9);
  });
});

describe('easing and channels', () => {
  it('eases in and out through the midpoint and clamps its input', () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(1)).toBe(1);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5, 9);
    expect(easeInOutCubic(-2)).toBe(0);
    expect(easeInOutCubic(3)).toBe(1);
    expect(clamp01(1.5)).toBe(1);
  });

  it('draws the channels only in the last 15% of the move', () => {
    expect(channelDraw(0.5)).toBe(0);
    expect(channelDraw(0.85)).toBe(0);
    expect(channelDraw(1)).toBe(1);
  });
});

describe('mulberry32', () => {
  it('returns numbers in [0, 1) that repeat for the same seed', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    for (let i = 0; i < 100; i++) {
      const value = a();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
      expect(value).toBe(b());
    }
  });
});

describe('viewFor (camera framing)', () => {
  it('makes the monolith at least half the hero height on a wide screen', () => {
    const share = MONOLITH[1] / wide.visibleHeight;
    expect(share).toBeGreaterThanOrEqual(0.5);
    expect(share).toBeLessThanOrEqual(0.7);
  });

  it('centres the monolith right of the middle on a wide screen (the copy has the left third)', () => {
    expect(wide.centreX / wide.visibleWidth).toBeCloseTo(0.1, 6);
  });

  it('keeps the channel ends inside the screen on wide and tall frames', () => {
    for (const aspect of [1.6, 1.33, 0.52]) {
      const view = viewFor(aspect);
      expect(view.endX / view.visibleWidth).toBeLessThanOrEqual(0.4 + 1e-9);
    }
  });

  it('switches to the tall frame below an aspect of 1 and falls back for bad input', () => {
    expect(viewFor(0.52).frame).toBe('tall');
    expect(viewFor(1.6).frame).toBe('wide');
    expect(viewFor(Number.NaN).aspect).toBe(1.6);
    expect(viewFor(0).aspect).toBe(1.6);
  });

  it('puts the tall monolith high in the frame so the copy keeps the bottom', () => {
    const tall = viewFor(0.52);
    const centreFraction = 0.5 - tall.centreY / tall.visibleHeight;
    expect(centreFraction).toBeLessThan(0.35);
  });
});

describe('labelAnchors', () => {
  it('returns one anchor per slot, top to bottom, all on the right side of the monolith', () => {
    const anchors = labelAnchors(wide);
    expect(anchors).toHaveLength(SLOT_ROWS.length);
    expect(anchors[0]!.y).toBeLessThan(anchors[1]!.y);
    expect(anchors[1]!.y).toBeLessThan(anchors[2]!.y);
    for (const anchor of anchors) expect(anchor.x).toBeCloseTo(0.9, 6);
  });

  it('maps channel 0 to the top slot row', () => {
    expect(slotRowFor(0)).toBe(12);
    expect(slotRowFor(2)).toBe(4);
    expect(() => slotRowFor(3)).toThrow(RangeError);
  });
});

describe('scale of the scene geometry', () => {
  it('uses a monolith of about 2.7 by 3 scene units (cells plus gaps)', () => {
    expect(MONOLITH[0]).toBeCloseTo(2.7, 6);
    expect(MONOLITH[1]).toBeCloseTo(3.04, 6);
  });
});
