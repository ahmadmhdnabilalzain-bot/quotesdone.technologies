/**
 * Hero layout maths (pure: no three.js, no DOM). One monolith of 260 cells with three empty slot
 * rows; each cell starts scattered on the right of the hero and flies to its place in one move.
 * Units are scene units. The camera sits on the z axis looking down -z, so a point's screen
 * position follows from its x and y and the view's visible extent.
 */

export type Vec3 = readonly [number, number, number];
export type HeroFrame = 'wide' | 'tall';

export const FOV_Y_DEG = 30;
const HALF_FOV_TAN = Math.tan((FOV_Y_DEG * Math.PI) / 360);

/** A cell's own size and the spacing between cells, in scene units. */
export const CELL = { w: 0.24, h: 0.16, d: 0.42 } as const;
export const GAP = 0.03;
export const STRIDE: Vec3 = [CELL.w + GAP, CELL.h + GAP, CELL.d + GAP];
export const GRID = { cols: 10, rows: 16, depth: 2 } as const;
/** Rows left empty on purpose: the three slots. Ascending, bottom to top. */
export const SLOT_ROWS = [4, 8, 12] as const;
export const MONOLITH: Vec3 = [
  GRID.cols * STRIDE[0],
  GRID.rows * STRIDE[1],
  GRID.depth * STRIDE[2],
];

/** Channel lengths are measured from the monolith's left face to the label end. */
export const CHANNEL_THICKNESS = 0.035;

/** Timing of the single assembly move (seconds) and the shape of each cell's flight. */
export const MOVE_SECONDS = 3.0;
export const FLIGHT_SHARE = 0.72;
export const MAX_DELAY_SHARE = 0.28;

export interface HeroView {
  readonly aspect: number;
  readonly frame: HeroFrame;
  /** Camera distance on the z axis. */
  readonly distance: number;
  /** Visible height and width at the monolith's depth. */
  readonly visibleHeight: number;
  readonly visibleWidth: number;
  /** Monolith centre in scene units (the scene's pivot). */
  readonly centreX: number;
  readonly centreY: number;
  /** x of the channel label ends, in scene units. */
  readonly endX: number;
}

/** Fractions are of the viewport, measured from the left and from the top. */
const WIDE = { distance: 9.1, centreFrac: 0.6, endFrac: 0.9, centreYFrac: 0.5 } as const;
const TALL = { monolithWidthFrac: 0.6, centreFrac: 0.36, endFrac: 0.9, centreYFrac: 0.27 } as const;

/** Camera framing for a viewport aspect (width / height). Pure, so it is unit-tested. */
export function viewFor(aspect: number): HeroView {
  const a = Number.isFinite(aspect) && aspect > 0 ? aspect : 1.6;
  if (a >= 1) return frameWide(a);
  return frameTall(a);
}

function frameWide(aspect: number): HeroView {
  const distance = WIDE.distance;
  const visibleHeight = 2 * distance * HALF_FOV_TAN;
  const visibleWidth = visibleHeight * aspect;
  return {
    aspect,
    frame: 'wide',
    distance,
    visibleHeight,
    visibleWidth,
    centreX: (WIDE.centreFrac - 0.5) * visibleWidth,
    centreY: (0.5 - WIDE.centreYFrac) * visibleHeight,
    endX: (WIDE.endFrac - 0.5) * visibleWidth,
  };
}

function frameTall(aspect: number): HeroView {
  // Fit the monolith to a fixed share of the width, then place it high so the copy has the bottom.
  const visibleWidth = MONOLITH[0] / TALL.monolithWidthFrac;
  const distance = visibleWidth / (2 * HALF_FOV_TAN * aspect);
  const visibleHeight = 2 * distance * HALF_FOV_TAN;
  return {
    aspect,
    frame: 'tall',
    distance,
    visibleHeight,
    visibleWidth,
    centreX: (TALL.centreFrac - 0.5) * visibleWidth,
    centreY: (0.5 - TALL.centreYFrac) * visibleHeight,
    endX: (TALL.endFrac - 0.5) * visibleWidth,
  };
}

/** Row index of channel i (0 = top = Sonobolt). Channels follow the slot rows, top to bottom. */
export function slotRowFor(channel: number): number {
  const row = SLOT_ROWS[SLOT_ROWS.length - 1 - channel];
  if (row === undefined) throw new RangeError(`no slot for channel ${channel}`);
  return row;
}

/** Y of a row's centre, relative to the monolith centre. */
export function rowY(row: number): number {
  return (row - (GRID.rows - 1) / 2) * STRIDE[1];
}

/**
 * Label anchor for each channel: the channel's end as fractions of the viewport (0..1, y down).
 * The scene and the HTML labels use this same function, so they always agree.
 */
export function labelAnchors(view: HeroView, channels: number = SLOT_ROWS.length): { x: number; y: number }[] {
  return Array.from({ length: channels }, (_, i) => {
    const y = view.centreY + rowY(slotRowFor(i));
    return {
      x: 0.5 + view.endX / view.visibleWidth,
      y: 0.5 - y / view.visibleHeight,
    };
  });
}

/** One cell of the monolith with the data needed to fly it there. */
export interface Cell {
  readonly id: number;
  /** Front cells are pale (alloy), back cells are dark (anodised). */
  readonly pale: boolean;
  /** Docked position relative to the monolith centre. */
  readonly target: Vec3;
  /** Random unit values in [0, 1): scatter position, tilt, size, timing. Fixed per seed. */
  readonly unit: readonly [number, number, number, number, number, number, number, number];
  /** Start of the flight as a share of the move (0 = first to leave). */
  readonly delay: number;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Cells in the monolith, deterministic for a seed. Slot rows are left out. */
export function buildCells(seed = 1): Cell[] {
  const rand = mulberry32(seed);
  const slots = new Set<number>(SLOT_ROWS);
  const raw: Omit<Cell, 'delay'>[] = [];
  for (let row = 0; row < GRID.rows; row++) {
    if (slots.has(row)) continue;
    for (let col = 0; col < GRID.cols; col++) {
      for (let depth = 0; depth < GRID.depth; depth++) {
        raw.push({
          id: raw.length,
          pale: depth === 0,
          target: [
            (col - (GRID.cols - 1) / 2) * STRIDE[0],
            rowY(row),
            (depth - (GRID.depth - 1) / 2) * STRIDE[2],
          ],
          unit: [rand(), rand(), rand(), rand(), rand(), rand(), rand(), rand()],
        });
      }
    }
  }
  // Cells assemble from the outside in: the delay grows with distance from the monolith centre.
  const maxR = Math.hypot(MONOLITH[0] / 2, MONOLITH[1] / 2);
  return raw.map((cell) => {
    const [x, y] = cell.target;
    const r = Math.min(1, Math.hypot(x, y) / maxR);
    const jitter = cell.unit[7] * 0.02;
    return { ...cell, delay: Math.min(MAX_DELAY_SHARE, MAX_DELAY_SHARE * r + jitter) };
  });
}

/** Where a cell starts, relative to the monolith centre, inside the right two-thirds of the view. */
export function scatterStart(cell: Cell, view: HeroView): Vec3 {
  const [u0, u1, u2] = cell.unit;
  const xLo = (0.36 - 0.5) * view.visibleWidth - view.centreX;
  const xHi = (0.98 - 0.5) * view.visibleWidth - view.centreX;
  const yHalf = view.visibleHeight * 0.42;
  const zHalf = 1.5;
  return [xLo + u0 * (xHi - xLo), -yHalf + u1 * 2 * yHalf, -zHalf + u2 * 2 * zHalf];
}

export interface CellPose {
  readonly position: Vec3;
  /** Euler angles (radians), applied in XYZ order. */
  readonly rotation: Vec3;
  /** Multiplier on the cell's CELL size; 1 once docked. */
  readonly scale: Vec3;
}

export function easeInOutCubic(x: number): number {
  const t = clamp01(x);
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

export function clamp01(x: number): number {
  return Math.min(1, Math.max(0, x));
}

/**
 * Pose of one cell at move progress p (0 = scattered, 1 = docked). The flight arcs gently up
 * so cells do not cut through each other, and the tilt and size settle at the same time.
 */
export function poseAt(cell: Cell, start: Vec3, scatterScale: Vec3, progress: number): CellPose {
  const t = clamp01((progress - cell.delay) / FLIGHT_SHARE);
  const e = easeInOutCubic(t);
  const lift = Math.sin(Math.PI * e) * 0.18;
  const lerp = (a: number, b: number): number => a + (b - a) * e;
  const [sx, sy, sz] = start;
  const [tx, ty, tz] = cell.target;
  const tilt = (1 - e) * (1.4 * (cell.unit[3] - 0.5));
  return {
    position: [lerp(sx, tx), lerp(sy, ty) + lift, lerp(sz, tz)],
    rotation: [tilt * 0.6, tilt, tilt * 0.4],
    scale: [lerp(scatterScale[0], 1), lerp(scatterScale[1], 1), lerp(scatterScale[2], 1)],
  };
}

/** Scatter scale per cell: cells start slightly different in size (about -18% to +28%). */
export function scatterScaleOf(cell: Cell): Vec3 {
  return [0.82 + cell.unit[6] * 0.46, 0.82 + cell.unit[7] * 0.46, 0.9 + cell.unit[5] * 0.2];
}

/** Share of the channel drawn at progress p: the line runs out of the slot in the last 15%. */
export function channelDraw(progress: number): number {
  return easeInOutCubic((progress - 0.85) / 0.15);
}
