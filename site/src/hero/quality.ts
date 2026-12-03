/**
 * Hero drawing cost: pure numbers, no three.js.
 *
 * The scene is fill-rate bound (full-screen, blended streams), so cost follows the number of pixels
 * drawn. Two controls: a fixed pixel budget that sets the starting resolution for any screen, and a
 * governor that lowers the resolution when measured frame times stay slow on the visitor's machine.
 */

/**
 * Most device pixels the scene draws per frame: about 1536 x 864 at ratio 1, the usual 15-inch
 * laptop at 125% scaling. Sized for integrated graphics (the owner's laptop is the bar, ledger #79).
 */
export const PIXEL_BUDGET = 1_400_000;
export const MAX_DPR = 2;
/** The lowest share of the budgeted resolution the governor will go to. */
export const MIN_SCALE = 0.55;

/** The pixel ratio to draw at: the device's, capped by the budget, times the governor's scale. */
export function dprFor(width: number, height: number, deviceDpr: number, scale = 1): number {
  if (!(width > 0 && height > 0)) throw new RangeError(`hero: stage has no area (${width} x ${height})`);
  const budgeted = Math.sqrt(PIXEL_BUDGET / (width * height));
  return Math.min(MAX_DPR, deviceDpr > 0 ? deviceDpr : 1, budgeted) * scale;
}

export interface FrameGovernor {
  /** Feed one frame time. Returns the new scale when it has just been lowered, else null. */
  sample(deltaMs: number): number | null;
}

/** Frames to skip at the start (shader compile, texture upload). */
const WARM_UP_FRAMES = 20;
/** Frames averaged before a decision. */
const WINDOW_FRAMES = 40;
/** Average frame time above this means the machine is not keeping up (under about 52 fps). */
const SLOW_MS = 19;
/** A single frame this long is a pause (tab switch, GC), not a slow machine. */
const PAUSE_MS = 250;
const STEP = 0.8;

export function createFrameGovernor(): FrameGovernor {
  let scale = 1;
  let skipped = 0;
  let count = 0;
  let total = 0;
  return {
    sample(deltaMs) {
      if (scale <= MIN_SCALE || deltaMs >= PAUSE_MS) return null;
      if (skipped < WARM_UP_FRAMES) {
        skipped += 1;
        return null;
      }
      count += 1;
      total += deltaMs;
      if (count < WINDOW_FRAMES) return null;
      const average = total / count;
      count = 0;
      total = 0;
      if (average <= SLOW_MS) return null;
      scale = Math.max(MIN_SCALE, scale * STEP);
      // The next window starts after the resize has settled.
      skipped = WARM_UP_FRAMES / 2;
      return scale;
    },
  };
}
