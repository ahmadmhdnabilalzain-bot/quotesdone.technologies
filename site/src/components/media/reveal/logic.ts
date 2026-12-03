/**
 * Pure decisions for the product-shot reveal. No DOM and no GSAP here, so the rules can be unit
 * tested in Node. The DOM side lives in mount.ts.
 */

/** Length of the wipe. Short enough to feel instant, long enough to read as a reveal. */
export const REVEAL_DURATION_S = 0.9;

/** How far before the viewport a shot starts preparing, so the wipe is ready when it arrives. */
export const REVEAL_ROOT_MARGIN = '240px 0px';

export type RevealDecision = 'reveal' | 'static';

export interface RevealEnvironment {
  /** The visitor asked for reduced motion. */
  reducedMotion: boolean;
  /** A WebGL context can be created in this browser. */
  webgl: boolean;
}

/**
 * The reveal runs only when motion is welcome and WebGL exists. Everything else keeps the plain
 * <picture>, which is the same image at the same size, so the page never changes shape.
 */
export function revealDecision(env: RevealEnvironment): RevealDecision {
  if (env.reducedMotion) return 'static';
  if (!env.webgl) return 'static';
  return 'reveal';
}

/**
 * Wipe geometry for one progress value in [0, 1]. The edge sweeps across the image with a slight
 * diagonal; everything behind the edge is revealed. At 0 nothing shows, at 1 everything shows.
 * The sweep runs past both ends so the first and last frames are exactly empty and full.
 */
export function wipeEdge(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  return p * 1.4 - 0.2;
}
