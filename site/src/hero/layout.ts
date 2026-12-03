/**
 * Hero layout maths (pure: no three.js, no DOM, so it is unit-tested without a GPU).
 *
 * The object is a slab of thin machined plates standing in a row along the stack axis (local z).
 * Three of the plates grow a forked arm to the right; each arm carries a slot with a hair-thin light
 * line that runs out of the slab to a product label.
 *
 * Everything animated is a pure function of one number, `seconds` on the intro clock, so a still can
 * be rendered at any instant (poster, the evidence frames) and the GSAP timeline only has to tween
 * that number.
 *
 * Units are scene units; one plate is PLATE.w by PLATE.h. The camera sits on the z axis looking down -z.
 * The slab group is rotated (yaw, then pitch) and offset inside the frame; `projectLocal` maps a point
 * in slab space to the figure's own 0..1 box (x right, y down), which is what the HTML labels use.
 */

export type Vec3 = readonly [number, number, number];
export type Tone = 'dark' | 'pale';
export type Variant = 'desk' | 'phone';

export const PLATE = { w: 1.6, h: 2.7, t: 0.07, tPale: 0.05, pitch: 0.118, count: 14 } as const;

/** Plates that are pale Alloy; every other plate is dark anodised. Evenly spaced so the edge reads as rhythm. */
export const PALE_INDEXES: readonly number[] = [1, 5, 9, 13];
/** Plates that carry a channel (index into the stack, front = 0), top to bottom on screen. */
export const CHANNEL_PLATES: readonly number[] = [3, 7, 11];
/** Vertical position of each channel's arm, in plate-local y. */
export const CHANNEL_Y: readonly number[] = [0.82, -0.04, -0.9];
export const ARM = { len: 0.8, h: 0.44, slot: 0.12, slotStart: 0.14 } as const;

/** Intro clock (seconds). Plates land by ASSEMBLE_END, lines draw next, labels last. */
export const TIMELINE = {
  assembleEnd: 2.15,
  linesStart: 1.75,
  linesEnd: 2.95,
  labelsStart: 2.45,
  total: 3.15,
} as const;

export interface PlateSpec {
  index: number;
  tone: Tone;
  thickness: number;
  /** Rest position in slab space. */
  z: number;
  /** Channel number 0..2 (top to bottom) when this plate has an arm. */
  channel: number | null;
}

export interface Pose {
  pos: Vec3;
  rot: Vec3;
}

export interface HeroView {
  variant: Variant;
  /** Figure box aspect (width / height). Fixed per variant, so poster, canvas and labels always agree. */
  aspect: number;
  fov: number;
  distance: number;
  /** Slab offset in the frame, scene units. */
  offsetX: number;
  offsetY: number;
  yaw: number;
  pitch: number;
  /** Where the line ends sit horizontally in the figure box (0..1). */
  endX: number;
  /** Intro scatter extent (scene units) so the scatter stays inside the figure. */
  scatter: { x: number; y: number; z: number };
}

/** Poster pixel sizes; they double as the figure aspect ratios used by the CSS. */
export const FIGURE_PX = { desk: { w: 1400, h: 1560 }, phone: { w: 760, h: 880 } } as const;

export function viewFor(variant: Variant): HeroView {
  const px = FIGURE_PX[variant];
  const aspect = px.w / px.h;
  if (variant === 'phone') {
    return {
      variant,
      aspect,
      fov: 24,
      distance: 15.4,
      offsetX: -1.55,
      offsetY: 0.12,
      yaw: -0.7,
      pitch: 0.17,
      endX: 0.91,
      scatter: { x: 1.4, y: 1.6, z: 1.4 },
    };
  }
  return {
    variant,
    aspect,
    fov: 24,
    distance: 12.2,
    offsetX: -0.55,
    offsetY: 0.05,
    yaw: -0.7,
    pitch: 0.17,
    endX: 0.865,
    scatter: { x: 1.9, y: 1.9, z: 1.8 },
  };
}

// ---------------------------------------------------------------- plates

export function buildPlates(): PlateSpec[] {
  const half = (PLATE.count - 1) / 2;
  return Array.from({ length: PLATE.count }, (_, index) => {
    const pale = PALE_INDEXES.includes(index);
    const channel = CHANNEL_PLATES.indexOf(index);
    return {
      index,
      tone: pale ? 'pale' : 'dark',
      thickness: pale ? PLATE.tPale : PLATE.t,
      z: (half - index) * PLATE.pitch,
      channel: channel >= 0 ? channel : null,
    };
  });
}

// ---------------------------------------------------------------- maths helpers

export const clamp01 = (n: number): number => Math.min(1, Math.max(0, n));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const easeOutQuart = (t: number): number => 1 - (1 - t) ** 4;
export const easeOutQuint = (t: number): number => 1 - (1 - t) ** 5;
export const easeOutCubic = (t: number): number => 1 - (1 - t) ** 3;
export const easeInOutCubic = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Small deterministic PRNG so the scatter is identical on every load and in every poster render. */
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

// ---------------------------------------------------------------- the assembly

export interface Flight {
  /** Seconds on the intro clock when the plate starts to move. */
  delay: number;
  /** Seconds the plate is in flight. */
  duration: number;
  scatter: Pose;
}

/** One flight per plate. Back plates land first so the stack builds toward the viewer. */
export function buildFlights(plates: readonly PlateSpec[], view: HeroView, seed = 7): Flight[] {
  const rand = mulberry32(seed);
  const n = plates.length;
  return plates.map((plate) => {
    const order = (n - 1 - plate.index) / (n - 1); // 0 = back plate, 1 = front plate
    const delay = 0.04 + order * 0.46 + rand() * 0.1;
    const duration = 1.3 + rand() * 0.22;
    const angle = (plate.index / n) * Math.PI * 2 + rand() * 1.1;
    const radius = 0.55 + rand() * 0.45;
    const pos: Vec3 = [
      Math.cos(angle) * radius * view.scatter.x * 1.15,
      Math.sin(angle * 1.3) * radius * view.scatter.y + 0.2,
      (rand() * 2 - 1) * view.scatter.z,
    ];
    const rot: Vec3 = [(rand() * 2 - 1) * 2.3, (rand() * 2 - 1) * 2.9, (rand() * 2 - 1) * 1.7];
    return { delay, duration, scatter: { pos, rot } };
  });
}

/** Progress 0..1 of one plate at `seconds`. */
export function plateProgress(flight: Flight, seconds: number): number {
  return clamp01((seconds - flight.delay) / flight.duration);
}

/** Pose of one plate in slab space. */
export function plateAt(plate: PlateSpec, flight: Flight, seconds: number): Pose {
  const u = plateProgress(flight, seconds);
  const move = easeOutQuart(u);
  const spin = 1 - easeOutQuint(u);
  const { pos, rot } = flight.scatter;
  return {
    pos: [lerp(pos[0], 0, move), lerp(pos[1], 0, move), lerp(pos[2], plate.z, move)],
    rot: [rot[0] * spin, rot[1] * spin, rot[2] * spin],
  };
}

/** Whole-slab yaw offset during the intro: the object turns into its three-quarter view as it forms. */
export function introYaw(seconds: number): number {
  return -0.34 * (1 - easeOutQuart(clamp01(seconds / (TIMELINE.assembleEnd + 0.6))));
}

/** How much of one channel's line is drawn (0..1). */
export function lineProgress(channel: number, seconds: number): number {
  const span = TIMELINE.linesEnd - TIMELINE.linesStart;
  const start = TIMELINE.linesStart + channel * 0.14;
  return easeInOutCubic(clamp01((seconds - start) / (span - 0.28)));
}

/** Label opacity/progress per channel (0..1). */
export function labelProgress(channel: number, seconds: number): number {
  const start = TIMELINE.labelsStart + channel * 0.12;
  return easeOutCubic(clamp01((seconds - start) / 0.5));
}

// ---------------------------------------------------------------- projection

/** Rotation used by the scene: Euler order YXZ with z = 0, i.e. R = Ry(yaw) * Rx(pitch). */
export function rotateYX(p: Vec3, yaw: number, pitch: number): Vec3 {
  const cx = Math.cos(pitch);
  const sx = Math.sin(pitch);
  const y1 = p[1] * cx - p[2] * sx;
  const z1 = p[1] * sx + p[2] * cx;
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  return [p[0] * cy + z1 * sy, y1, -p[0] * sy + z1 * cy];
}

/** Slab-space point to the figure box: x right, y down, both 0..1 when inside. */
export function projectLocal(view: HeroView, p: Vec3, yawExtra = 0, pitchExtra = 0): { x: number; y: number } {
  const [rx, ry, rz] = rotateYX(p, view.yaw + yawExtra, view.pitch + pitchExtra);
  const wx = rx + view.offsetX;
  const wy = ry + view.offsetY;
  const depth = view.distance - rz;
  const halfH = Math.tan((view.fov * Math.PI) / 360) * depth;
  const halfW = halfH * view.aspect;
  return { x: 0.5 + wx / (2 * halfW), y: 0.5 - wy / (2 * halfH) };
}

/** Where a channel's line starts and (for a given length) ends, in slab space. */
export function channelStart(plates: readonly PlateSpec[], channel: number): Vec3 {
  const plate = plates.find((p) => p.channel === channel);
  if (!plate) throw new Error(`no plate carries channel ${channel}`);
  return [PLATE.w / 2 + ARM.slotStart, CHANNEL_Y[channel] ?? 0, plate.z];
}

export function channelEnd(plates: readonly PlateSpec[], channel: number, length: number): Vec3 {
  const [x, y, z] = channelStart(plates, channel);
  return [x + length, y, z];
}

/**
 * Line lengths that put every line end at the same screen x (view.endX), so the three labels form
 * one clean column however the perspective fans the lines. Bisection on a monotonic function.
 */
export function solveLineLengths(view: HeroView, plates: readonly PlateSpec[]): number[] {
  return CHANNEL_PLATES.map((_, channel) => {
    let lo = 0.1;
    let hi = 6;
    for (let i = 0; i < 40; i++) {
      const mid = (lo + hi) / 2;
      const x = projectLocal(view, channelEnd(plates, channel, mid)).x;
      if (x < view.endX) lo = mid;
      else hi = mid;
    }
    return (lo + hi) / 2;
  });
}

export interface Anchor {
  x: number;
  y: number;
}

/** Label anchors in the figure box, for the resting pose (the runtime then tracks the live pose). */
export function labelAnchors(view: HeroView): Anchor[] {
  const plates = buildPlates();
  const lengths = solveLineLengths(view, plates);
  return lengths.map((length, channel) => projectLocal(view, channelEnd(plates, channel, length)));
}

/** Screen-space bounding box (figure box units) of the slab body's eight outer corners. */
export function slabBounds(view: HeroView): { minX: number; maxX: number; minY: number; maxY: number } {
  const plates = buildPlates();
  const depth = (plates[0]?.z ?? 0) + PLATE.t / 2;
  const xs: number[] = [];
  const ys: number[] = [];
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      for (const z of [depth, -depth]) {
        const p = projectLocal(view, [(sx * PLATE.w) / 2, (sy * PLATE.h) / 2, z]);
        xs.push(p.x);
        ys.push(p.y);
      }
    }
  }
  return { minX: Math.min(...xs), maxX: Math.max(...xs), minY: Math.min(...ys), maxY: Math.max(...ys) };
}
