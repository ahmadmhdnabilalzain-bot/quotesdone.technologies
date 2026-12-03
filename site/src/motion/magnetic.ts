/**
 * Magnetic offset: how far a button should lean toward the pointer. Pure and DOM-free so it can
 * be unit-tested. The pull is a fraction of the pointer's distance from the element centre, and
 * is capped, so a button never leaves its own neighbourhood.
 */
export interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface Offset {
  readonly x: number;
  readonly y: number;
}

export const MAGNETIC_STRENGTH = 0.25; // fraction of the distance to the pointer
export const MAGNETIC_MAX_PX = 8;      // never more than 8px in either axis

export function magneticOffset(
  box: Box,
  pointer: { readonly x: number; readonly y: number },
  strength = MAGNETIC_STRENGTH,
  max = MAGNETIC_MAX_PX,
): Offset {
  if (box.width <= 0 || box.height <= 0) return { x: 0, y: 0 };
  const cx = box.left + box.width / 2;
  const cy = box.top + box.height / 2;
  const clamp = (v: number): number => Math.max(-max, Math.min(max, v));
  return {
    x: clamp((pointer.x - cx) * strength),
    y: clamp((pointer.y - cy) * strength),
  };
}
