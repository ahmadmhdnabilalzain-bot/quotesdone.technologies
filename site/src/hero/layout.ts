/**
 * Hero geometry, framing and projection. Pure: NO three.js import, so it runs at build time (the
 * SVG poster), in unit tests and on the main thread (the DOM product labels). The WebGL scene
 * (scene.ts) consumes the same numbers, so the poster, the labels and the canvas always agree.
 *
 * World units: the lattice plate lies on y = 0, centred on the origin, with its far edge at
 * z = -PLATE.halfDepth. The camera looks down onto it at CAMERA.elevation.
 */

export type Vec3 = readonly [number, number, number];
/** Cubic Bezier control points: start, two handles, end. */
export type Cubic = readonly [Vec3, Vec3, Vec3, Vec3];
export type HeroFrame = 'wide' | 'tall';

/** Lattice plate (the central structure): half sizes in world units. */
export const PLATE = { halfWidth: 2.2, halfDepth: 1.35 } as const;
/** Loose scatter volume the particles start in (half sizes). */
export const SCATTER_EXTENT: Vec3 = [3.2, 1.8, 2.0];
/** Share of particles that stay on the lattice: the calm structure left behind at the end. */
export const STAY_FRACTION = 0.2;
export const CAMERA = { fovYDeg: 30, distance: 18, elevation: 0.42 } as const;
export const PATH_SAMPLES = 96;
export const PATH_COUNT = 3;

/**
 * The three path end points, index 0 = upper, 1 = middle, 2 = lower (screen order). Index also
 * selects the product: 0 Sonobolt, 1 QuotesDone, 2 MubinFlow. The starts (on the plate's far edge)
 * are ordered the same way, so the paths fan out without crossing.
 */
const ENDPOINTS: readonly [Vec3, Vec3, Vec3] = [
  [3.9, 1.3, -1.25],
  [4.3, 0, 0],
  [3.9, -1.3, 1.25],
];
const PATH_START_X: readonly [number, number, number] = [-0.6, 0.45, 1.3];

export interface HeroLayoutOptions {
  /** Seed for the PRNG. The same seed and count always give the same layout. */
  seed?: number;
  /** Requested particle count; the lattice rounds it to cols x rows. */
  count?: number;
}

export interface HeroLayout {
  /** Actual particle count (cols x rows). */
  readonly count: number;
  readonly cols: number;
  readonly rows: number;
  /** Per particle, flat xyz arrays of length 3 * count. */
  readonly scatter: Float32Array;
  readonly lattice: Float32Array;
  /** Final resting position on the particle's path. */
  readonly path: Float32Array;
  /** 0..2: which path the particle flows onto. */
  readonly pathIndex: Uint8Array;
  /** 0..1: position along that path. */
  readonly pathT: Float32Array;
  /** 0..1: stagger, so the reorganisation sweeps across the field. */
  readonly delay: Float32Array;
  /** 0..1: per-particle random for drift. */
  readonly seed: Float32Array;
  /** 1 = stays on the lattice; 0 = flows onto a path. */
  readonly stay: Uint8Array;
  readonly endpoints: readonly [Vec3, Vec3, Vec3];
  readonly curves: readonly [Cubic, Cubic, Cubic];
  /** Sampled polylines (PATH_SAMPLES + 1 points, flat xyz) for the drawn-on curves. */
  readonly polylines: readonly [Float32Array, Float32Array, Float32Array];
}

/** Small, fast, well-distributed 32-bit PRNG. Returns floats in [0, 1). */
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

/** Lattice grid for a requested count: columns:rows matches the plate's own proportion. */
export function latticeGrid(count: number): { cols: number; rows: number } {
  const cols = Math.max(2, Math.round(Math.sqrt(count * (PLATE.halfWidth / PLATE.halfDepth))));
  const rows = Math.max(2, Math.round(count / cols));
  return { cols, rows };
}

export function bezier(curve: Cubic, t: number): Vec3 {
  const u = 1 - t;
  const [p0, p1, p2, p3] = curve;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [
    a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
    a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
    a * p0[2] + b * p1[2] + c * p2[2] + d * p3[2],
  ];
}

/** Path k leaves the plate's far edge and sweeps out to endpoint k. */
export function pathCurve(k: number): Cubic {
  const start: Vec3 = [PATH_START_X[k] ?? 0, 0, -PLATE.halfDepth];
  const end = ENDPOINTS[k] ?? ENDPOINTS[1];
  return [
    start,
    [start[0] + 1.0, 0.1, start[2] - 0.8],
    [end[0] - 1.5, end[1] * 0.8, end[2] - 0.3],
    end,
  ];
}

export function buildHeroLayout(options: HeroLayoutOptions = {}): HeroLayout {
  const seed = options.seed ?? 1;
  const { cols, rows } = latticeGrid(options.count ?? 2600);
  const n = cols * rows;
  const rand = mulberry32(seed);

  // Lattice nodes, row-major, exactly on the plate (y = 0).
  const nodes = new Float32Array(n * 3);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      nodes[3 * i] = (c / (cols - 1) - 0.5) * 2 * PLATE.halfWidth;
      nodes[3 * i + 1] = 0;
      nodes[3 * i + 2] = (r / (rows - 1) - 0.5) * 2 * PLATE.halfDepth;
    }
  }

  // Scatter: uniform in a loose volume.
  const scatter = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    scatter[3 * i] = (rand() * 2 - 1) * SCATTER_EXTENT[0];
    scatter[3 * i + 1] = (rand() * 2 - 1) * SCATTER_EXTENT[1];
    scatter[3 * i + 2] = (rand() * 2 - 1) * SCATTER_EXTENT[2];
  }

  // Assignment. Particles are ordered by where they start (scatter x); lattice nodes by position
  // (x, then z). The i-th particle takes the i-th node, so the transit reads left to right.
  const particlesByX = indexSort(n, (i) => scatter[3 * i]!);
  const nodesByXZ = indexSort(n, (i) => nodes[3 * i]! * 1e4 + nodes[3 * i + 2]!);

  const lattice = new Float32Array(n * 3);
  const pathIndex = new Uint8Array(n);
  const pathT = new Float32Array(n);
  const delay = new Float32Array(n);
  const seedArr = new Float32Array(n);
  const stay = new Uint8Array(n);
  const path = new Float32Array(n * 3);

  const curves: [Cubic, Cubic, Cubic] = [pathCurve(0), pathCurve(1), pathCurve(2)];
  const groups: number[][] = [[], [], []];

  for (let rank = 0; rank < n; rank++) {
    const p = particlesByX[rank]!;
    const node = nodesByXZ[rank]!;
    lattice[3 * p] = nodes[3 * node]!;
    lattice[3 * p + 1] = 0;
    lattice[3 * p + 2] = nodes[3 * node + 2]!;
    // Thirds by lattice x: the left third flows to the upper path, and so on.
    const k = Math.min(PATH_COUNT - 1, Math.floor((PATH_COUNT * rank) / n));
    pathIndex[p] = k;
    groups[k]!.push(p);
    stay[p] = rand() < STAY_FRACTION ? 1 : 0;
    const across = (lattice[3 * p]! + PLATE.halfWidth) / (2 * PLATE.halfWidth);
    delay[p] = Math.min(1, across * 0.6 + rand() * 0.4);
    seedArr[p] = rand();
  }

  // Within each path, particles near the far edge take the early part of the path (they flow out
  // first), so the paths fill from their start.
  for (let k = 0; k < PATH_COUNT; k++) {
    const members = groups[k]!.slice().sort((a, b) => lattice[3 * a + 2]! - lattice[3 * b + 2]! || a - b);
    members.forEach((p, rank) => {
      const t = 0.04 + (0.96 * (rank + 0.5)) / members.length;
      pathT[p] = t;
      const at = bezier(curves[k]!, t);
      path[3 * p] = at[0];
      path[3 * p + 1] = at[1];
      path[3 * p + 2] = at[2];
    });
  }

  const sample = (curve: Cubic): Float32Array => {
    const out = new Float32Array((PATH_SAMPLES + 1) * 3);
    for (let s = 0; s <= PATH_SAMPLES; s++) out.set(bezier(curve, s / PATH_SAMPLES), s * 3);
    return out;
  };
  const polylines: [Float32Array, Float32Array, Float32Array] = [sample(curves[0]), sample(curves[1]), sample(curves[2])];

  return {
    count: n,
    cols,
    rows,
    scatter,
    lattice,
    path,
    pathIndex,
    pathT,
    delay,
    seed: seedArr,
    stay,
    endpoints: [ENDPOINTS[0], ENDPOINTS[1], ENDPOINTS[2]],
    curves,
    polylines,
  };
}

function indexSort(n: number, key: (i: number) => number): number[] {
  const keys = new Float64Array(n);
  for (let i = 0; i < n; i++) keys[i] = key(i);
  return Array.from({ length: n }, (_, i) => i).sort((a, b) => keys[a]! - keys[b]! || a - b);
}

// ---- Framing and projection -------------------------------------------------------------------

/**
 * How the composition sits in a viewport. The camera distance and field of view are fixed; the
 * composition is scaled by the aspect ratio and shifted so its origin lands where the design wants
 * it: right of centre on wide screens (text on the left), upper part on tall screens (text below).
 */
export interface HeroView {
  readonly aspect: number;
  readonly frame: HeroFrame;
  /** Uniform scale of the whole composition (the group scale in three.js). */
  readonly scale: number;
  /** Screen fraction where the world origin lands (0..1, from the top-left). */
  readonly originX: number;
  readonly originY: number;
  /** Off-axis shift in normalised device coordinates (what camera.setViewOffset applies). */
  readonly shiftX: number;
  readonly shiftY: number;
}

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const smoothstep = (a: number, b: number, x: number): number => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export function viewFor(aspect: number): HeroView {
  const a = Number.isFinite(aspect) && aspect > 0 ? aspect : 1.6;
  const frame: HeroFrame = a >= 1 ? 'wide' : 'tall';
  const scale = Math.min(1.05, Math.max(0.32, a / 1.75));
  const k = smoothstep(0.9, 1.25, a);
  // Tall: the composition sits in the upper part, left of centre, so the end labels stay on screen.
  const originX = lerp(0.22, 0.66, k);
  const originY = lerp(0.2, 0.52, k);
  return {
    aspect: a,
    frame,
    scale,
    originX,
    originY,
    shiftX: 2 * originX - 1,
    shiftY: 1 - 2 * originY,
  };
}

/** Projects a world point to a screen fraction (x right, y down), exactly as the camera does. */
export function projectPoint(view: HeroView, p: Vec3): [number, number] {
  const s = view.scale;
  const x = p[0] * s;
  const y0 = p[1] * s;
  const z0 = p[2] * s;
  const cos = Math.cos(CAMERA.elevation);
  const sin = Math.sin(CAMERA.elevation);
  // Rotation about x by the camera elevation (the scene group's rotation.x).
  const y = y0 * cos - z0 * sin;
  const z = y0 * sin + z0 * cos;
  const depth = CAMERA.distance - z;
  const f = 1 / Math.tan((CAMERA.fovYDeg * Math.PI) / 360);
  const ndcX = (f * x) / (view.aspect * depth) + view.shiftX;
  const ndcY = (f * y) / depth + view.shiftY;
  return [(ndcX + 1) / 2, (1 - ndcY) / 2];
}

/** Screen fractions of the three path end points (index 0 upper, 1 middle, 2 lower). */
export function projectEndpoints(view: HeroView): [number, number][] {
  return ENDPOINTS.map((p) => projectPoint(view, p));
}

/** The three end points in world space (for tests and labels). */
export function endpointsOf(): readonly [Vec3, Vec3, Vec3] {
  return [ENDPOINTS[0], ENDPOINTS[1], ENDPOINTS[2]];
}
