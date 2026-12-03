/**
 * Hero layout: pure numbers, no three.js, so it is unit-tested and shared by the scene and the page.
 *
 * The picture ("signal to product"): on the left, many fine data streams drift in disorder. They pass
 * through one thin glass plane at x = 0 and leave it parallel and evenly spaced. Each ordered bundle
 * runs into the left edge of a floating product screen. World units; the floor is y = 0; +x is right.
 */
export type Vec3 = readonly [number, number, number];
export type HeroFrame = 'wide' | 'tall';

/** Product screens, 16:10, all turned the same way so their left edges face the incoming streams. */
export const PANEL = { w: 4.0, h: 2.5, yaw: -0.5, depth: 0.06 } as const;
/**
 * Screen centres, in the order of the product labels in the page. They step up and back as a cascade
 * so no screen hides another; the live product (ACCENT_PANEL) is the front one.
 */
export const PANEL_CENTRES: readonly Vec3[] = [
  [6.5, 3.05, -0.6],
  [3.6, 1.6, 3.0],
  [9.4, 4.5, -4.4],
];
/** Which screen the single accent stream feeds (the live product). */
export const ACCENT_PANEL = 1;

/** The resolve plane: a glass slice in the y/z plane at x = 0. */
export const PLANE = { zMin: -7.0, zMax: 4.4, yMin: 0.12, yMax: 6.1 } as const;

export const STREAMS_PER_PANEL = 30;
/** Where the disordered side begins (streams fade in from here). */
export const CHAOS_START_X = -17;
/** Distance from the plane over which disorder grows to full strength. */
export const CHAOS_REACH = 11;

/** The one orchestrated move, in seconds. */
export const MOVE_SECONDS = 2.8;

export function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}
export function smoothstep(a: number, b: number, x: number): number {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
/** Fast start, long settle: things arriving. */
export function easeOutQuart(x: number): number {
  return 1 - Math.pow(1 - clamp01(x), 4);
}

/** Deterministic random numbers in [0, 1): the scene, the poster and the tests agree. */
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

export interface PanelEdge {
  /** The left edge of the screen: where its streams end. */
  readonly x: number;
  readonly z: number;
  readonly yMin: number;
  readonly yMax: number;
}

export function panelEdge(index: number): PanelEdge {
  const centre = PANEL_CENTRES[index];
  if (!centre) throw new RangeError(`hero: no panel ${index}`);
  const half = PANEL.w / 2;
  return {
    x: centre[0] - half * Math.cos(PANEL.yaw),
    z: centre[2] + half * Math.sin(PANEL.yaw),
    yMin: centre[1] - PANEL.h / 2,
    yMax: centre[1] + PANEL.h / 2,
  };
}

export interface Lane {
  readonly panel: number;
  /** Ordered position: where the stream crosses the plane and the height it keeps afterwards. */
  readonly y: number;
  readonly z: number;
  /** World x where the stream ends (its screen's left edge). */
  readonly endX: number;
  /** Per-stream random numbers in [0, 1) that shape its disorder and its pulse. */
  readonly seeds: readonly [number, number, number, number];
  readonly accent: boolean;
}

export function buildLanes(seed = 1): Lane[] {
  const random = mulberry32(seed);
  const lanes: Lane[] = [];
  const inset = 0.06;
  PANEL_CENTRES.forEach((_, panel) => {
    const edge = panelEdge(panel);
    for (let i = 0; i < STREAMS_PER_PANEL; i += 1) {
      const t = i / (STREAMS_PER_PANEL - 1);
      lanes.push({
        panel,
        y: edge.yMin + inset + t * (edge.yMax - edge.yMin - 2 * inset),
        z: edge.z,
        endX: edge.x,
        seeds: [random(), random(), random(), random()],
        accent: panel === ACCENT_PANEL && i === Math.round(STREAMS_PER_PANEL * 0.62),
      });
    }
  });
  return lanes;
}

export interface HeroView {
  readonly frame: HeroFrame;
  readonly fovY: number;
  readonly position: Vec3;
  readonly target: Vec3;
}

/**
 * Camera for a stage aspect ratio. Wide: the screens sit in the right half and the disorder runs
 * behind the copy. Tall (phones, used only for the poster): a steeper look down the stream so the
 * screens stack as a cascade in the upper part of the frame.
 */
export function viewFor(aspect: number): HeroView {
  if (aspect < 1) {
    return { frame: 'tall', fovY: 38, position: [-12, 4.0, 23], target: [5.2, -2.7, 0] };
  }
  // Narrower desktop windows pull the camera back so the far screen stays in frame.
  const pull = clamp01((1.9 - aspect) / 0.7);
  return {
    frame: 'wide',
    fovY: 30,
    position: [-1.5 - pull * 0.6, 3.5 + pull * 0.2, 17.5 + pull * 6.5],
    target: [0.5 + pull * 1.1, 2.8, 0],
  };
}

/** 0..1: the disordered streams and the plane fading in at the start of the move. */
export function introAt(progress: number): number {
  return smoothstep(0, 0.14, progress);
}

/** World x of the ordered front as it leaves the plane and runs to the screens. */
export function frontAt(progress: number): number {
  const reach = Math.max(...PANEL_CENTRES.map((_, index) => panelEdge(index).x)) + 2.6;
  return easeOutQuart((progress - 0.05) / 0.95) * reach;
}

/** 0..1: how far a screen has lit up. It starts when the front reaches its edge. */
export function panelRevealAt(index: number, progress: number): number {
  const edge = panelEdge(index);
  return smoothstep(edge.x - 0.1, edge.x + 2.4, frontAt(progress)) * smoothstep(0, 0.2, progress);
}

/** How far the camera still has to push in (1 at the start of the move, 0 when it has settled). */
export function dollyAt(progress: number): number {
  return 1 - easeOutQuart(progress);
}

/** The progress at which a screen's label appears: its screen is mostly lit. */
export const LABEL_REVEAL = 0.6;

/** Top-left corner of a screen, lifted a little: where its HTML label sits. */
export function labelPoint(index: number): Vec3 {
  const edge = panelEdge(index);
  return [edge.x, edge.yMax + 0.03, edge.z];
}
