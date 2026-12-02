/**
 * Hero geometry, framing and projection. Pure: NO three.js import, so it runs at build time (the
 * SVG poster), in unit tests and on the main thread (the DOM product labels). The WebGL scene
 * (scene.ts) consumes the same numbers, so the poster, the labels and the canvas always agree.
 *
 * World units. The lattice plate lies on y = 0, centred on the origin, turned by PLATE_YAW so its
 * far edge recedes diagonally: the three path starts then sit at different depths and read as
 * top, middle and bottom on screen.
 */

export type Vec3 = readonly [number, number, number];
/** Cubic Bezier control points: start, two handles, end. */
export type Cubic = readonly [Vec3, Vec3, Vec3, Vec3];
export type HeroFrame = 'wide' | 'tall';

/** Lattice plate (the central structure): half sizes in plate units, before the yaw. */
export const PLATE = { halfWidth: 2.4, halfDepth: 1.8 } as const;
export const PLATE_YAW = -0.5;
/** A precise grid: 28 x 16 nodes, each with a few particles stacked on it. */
export const LATTICE = { cols: 28, rows: 16 } as const;
/** Loose scatter volume the particles start in (half sizes). */
export const SCATTER_EXTENT: Vec3 = [3.0, 1.9, 2.0];
/** Share of particles that stay on the lattice: the calm structure left behind at the end. */
export const STAY_FRACTION = 0.2;
/** Half-width of the ribbon each path is drawn as (world units). */
export const RIBBON_HALF_WIDTH = 0.09;
/** Short, disconnected line fragments that float in the scatter at the start. */
export const FRAGMENT_COUNT = 48;
export const CAMERA = { fovYDeg: 30, distance: 18, elevation: 0.42 } as const;
export const PATH_SAMPLES = 96;
export const PATH_COUNT = 3;

/**
 * The three path end points, index 0 = upper, 1 = middle, 2 = lower (screen order). The index also
 * selects the product: 0 Sonobolt, 1 QuotesDone, 2 MubinFlow.
 */
const ENDPOINTS: readonly [Vec3, Vec3, Vec3] = [
  [3.5, 2.6, -1.2],
  [3.7, 0, 0],
  [3.5, -2.6, 1.2],
];
/** Path starts on the plate's far edge, along local x (ordered so upper, middle, lower do not cross). */
const START_LOCAL_X: readonly [number, number, number] = [-1.8, 0, 1.8];

export interface HeroLayoutOptions {
  /** Seed for the PRNG. The same seed and count always give the same layout. */
  seed?: number;
  /** Particle count (the lattice itself is always LATTICE.cols x LATTICE.rows). */
  count?: number;
}

export interface HeroLayout {
  /** Particle count. */
  readonly count: number;
  readonly cols: number;
  readonly rows: number;
  /** Lattice nodes, row-major, flat xyz (cols * rows nodes). */
  readonly nodes: Float32Array;
  /** Grid line segments (pairs of xyz points) along rows and columns. */
  readonly gridLines: Float32Array;
  /** Stage-one fragments: pairs of xyz points, disconnected, in the scatter volume. */
  readonly fragments: Float32Array;
  /** Per particle, flat xyz arrays of length 3 * count. */
  readonly scatter: Float32Array;
  readonly lattice: Float32Array;
  /** Final resting position on the particle's path (curve point plus ribbon offset). */
  readonly path: Float32Array;
  /** Ribbon offset from the curve, per particle (zero for stayers). */
  readonly offset: Float32Array;
  /** 0..2: which path the particle flows onto. */
  readonly pathIndex: Uint8Array;
  /** 0..1: position along that path. */
  readonly pathT: Float32Array;
  /** 0..1: stagger, so the reorganisation sweeps across the field. */
  readonly delay: Float32Array;
  /** 0..1: per-particle random for drift and flow speed. */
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

/** Rotation about y (the plate yaw), applied to a plate-local (x, z). */
function yaw(x: number, z: number): [number, number] {
  const s = Math.sin(PLATE_YAW);
  const c = Math.cos(PLATE_YAW);
  return [x * c + z * s, -x * s + z * c];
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

/** Path k leaves the plate's far edge and sweeps out to endpoint k (world space). */
export function pathCurve(k: number): Cubic {
  const [sx, sz] = yaw(START_LOCAL_X[k] ?? 0, -PLATE.halfDepth);
  const start: Vec3 = [sx, 0, sz];
  const end = ENDPOINTS[k] ?? ENDPOINTS[1];
  return [
    start,
    [start[0] + 1.0, 0.15, start[2] - 0.7],
    [end[0] - 1.5, end[1] * 0.7, end[2] - 0.3],
    end,
  ];
}

export function buildHeroLayout(options: HeroLayoutOptions = {}): HeroLayout {
  const seed = options.seed ?? 1;
  const n = Math.max(1, Math.round(options.count ?? 2600));
  const { cols, rows } = LATTICE;
  const m = cols * rows;
  const rand = mulberry32(seed);

  // Lattice nodes: a precise grid on the plate, turned by the yaw.
  const nodes = new Float32Array(m * 3);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      const [x, z] = yaw((c / (cols - 1) - 0.5) * 2 * PLATE.halfWidth, (r / (rows - 1) - 0.5) * 2 * PLATE.halfDepth);
      nodes[3 * i] = x;
      nodes[3 * i + 1] = 0;
      nodes[3 * i + 2] = z;
    }
  }
  const gridLines = gridSegments(nodes, cols, rows);

  // Scatter: uniform in a loose volume. Fragments: short segments at random angles.
  const scatter = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    scatter[3 * i] = (rand() * 2 - 1) * SCATTER_EXTENT[0];
    scatter[3 * i + 1] = (rand() * 2 - 1) * SCATTER_EXTENT[1];
    scatter[3 * i + 2] = (rand() * 2 - 1) * SCATTER_EXTENT[2];
  }
  const fragments = new Float32Array(FRAGMENT_COUNT * 6);
  for (let f = 0; f < FRAGMENT_COUNT; f++) {
    const cx = (rand() * 2 - 1) * SCATTER_EXTENT[0] * 0.95;
    const cy = (rand() * 2 - 1) * SCATTER_EXTENT[1] * 0.95;
    const cz = (rand() * 2 - 1) * SCATTER_EXTENT[2] * 0.95;
    const dx = rand() * 2 - 1;
    const dy = rand() * 2 - 1;
    const dz = rand() * 2 - 1;
    const len = Math.hypot(dx, dy, dz) || 1;
    const half = (0.1 + rand() * 0.16) / len;
    fragments.set([cx - dx * half, cy - dy * half, cz - dz * half, cx + dx * half, cy + dy * half, cz + dz * half], f * 6);
  }

  // Assignment. Particles are ordered by their start (scatter x); lattice nodes by their position
  // (x, then z). Each node takes a run of consecutive particles, so the transit reads left to right.
  const particlesByX = indexSort(n, (i) => scatter[3 * i]!);
  const nodesByXZ = indexSort(m, (i) => nodes[3 * i]! * 1e4 + nodes[3 * i + 2]!);

  const lattice = new Float32Array(n * 3);
  const pathIndex = new Uint8Array(n);
  const pathT = new Float32Array(n);
  const delay = new Float32Array(n);
  const seedArr = new Float32Array(n);
  const stay = new Uint8Array(n);
  const offset = new Float32Array(n * 3);
  const path = new Float32Array(n * 3);

  const curves: [Cubic, Cubic, Cubic] = [pathCurve(0), pathCurve(1), pathCurve(2)];
  const groups: number[][] = [[], [], []];

  for (let rank = 0; rank < n; rank++) {
    const p = particlesByX[rank]!;
    const node = nodesByXZ[Math.floor((rank * m) / n)]!;
    // A tiny spread so stacked particles read as density, not as one dot.
    lattice[3 * p] = nodes[3 * node]! + (rand() * 2 - 1) * 0.02;
    lattice[3 * p + 1] = 0;
    lattice[3 * p + 2] = nodes[3 * node + 2]! + (rand() * 2 - 1) * 0.02;
    // Thirds by rank: the left third flows to the upper path, and so on.
    const k = Math.min(PATH_COUNT - 1, Math.floor((PATH_COUNT * rank) / n));
    pathIndex[p] = k;
    groups[k]!.push(p);
    stay[p] = rand() < STAY_FRACTION ? 1 : 0;
    const across = (lattice[3 * p]! + PLATE.halfWidth * 1.4) / (2 * PLATE.halfWidth * 1.4);
    delay[p] = Math.min(1, Math.max(0, across * 0.6 + rand() * 0.4));
    seedArr[p] = rand();
    offset[3 * p] = (rand() * 2 - 1) * RIBBON_HALF_WIDTH;
    offset[3 * p + 1] = (rand() * 2 - 1) * RIBBON_HALF_WIDTH;
    offset[3 * p + 2] = (rand() * 2 - 1) * RIBBON_HALF_WIDTH;
  }

  // Within each path, particles near the far edge take the early part of the path, so each path
  // fills from its start.
  for (let k = 0; k < PATH_COUNT; k++) {
    const members = groups[k]!.slice().sort((a, b) => lattice[3 * a + 2]! - lattice[3 * b + 2]! || a - b);
    members.forEach((p, rank) => {
      const t = 0.04 + (0.96 * (rank + 0.5)) / members.length;
      pathT[p] = t;
      const at = bezier(curves[k]!, t);
      // Ribbon: the offset is zero for stayers and scales in at the path ends.
      const o = stay[p] ? [0, 0, 0] : [offset[3 * p]!, offset[3 * p + 1]!, offset[3 * p + 2]!];
      path[3 * p] = at[0] + o[0]!;
      path[3 * p + 1] = at[1] + o[1]!;
      path[3 * p + 2] = at[2] + o[2]!;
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
    nodes,
    gridLines,
    fragments,
    scatter,
    lattice,
    path,
    offset,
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

/** Segments between neighbours along every row and column of the lattice. */
function gridSegments(nodes: Float32Array, cols: number, rows: number): Float32Array {
  const out: number[] = [];
  const push = (a: number, b: number): void => {
    out.push(nodes[3 * a]!, nodes[3 * a + 1]!, nodes[3 * a + 2]!, nodes[3 * b]!, nodes[3 * b + 1]!, nodes[3 * b + 2]!);
  };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols - 1; c++) push(r * cols + c, r * cols + c + 1);
  for (let c = 0; c < cols; c++) for (let r = 0; r < rows - 1; r++) push(r * cols + c, (r + 1) * cols + c);
  return Float32Array.from(out);
}

function indexSort(n: number, key: (i: number) => number): number[] {
  const keys = new Float64Array(n);
  for (let i = 0; i < n; i++) keys[i] = key(i);
  return Array.from({ length: n }, (_, i) => i).sort((a, b) => keys[a]! - keys[b]! || a - b);
}

// ---- Framing and projection -------------------------------------------------------------------

/**
 * How the composition sits in a viewport. The camera distance and field of view are fixed; the
 * composition is scaled by the aspect ratio and placed so its origin lands where the design wants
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
  const k = smoothstep(0.9, 1.25, a);
  const scale = lerp(0.36, Math.min(1.05, a / 1.6), k);
  // Wide: the composition spans roughly 48% to 91% of the width, with labels to its right.
  // Tall (phones): the lattice sits left of centre in the upper part, the labels stack on the right.
  const originX = lerp(0.29, 0.66, k);
  const originY = lerp(0.25, 0.5, k);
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
