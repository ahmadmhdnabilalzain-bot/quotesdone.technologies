/**
 * Flat SVG of the assembled monolith, used by src/pages/hero/[frame].svg.ts as a no-WebGL fallback
 * and by tests. It draws the same cells and slot channels as the scene from the same layout, front
 * on, with no shading. The shaded poster images (src/hero/assets) are rendered from the scene itself.
 */
import { CELL, buildCells, channelDraw, CHANNEL_THICKNESS, MONOLITH, rowY, slotRowFor, viewFor } from './layout.ts';

export interface PosterOptions {
  readonly aspect: number;
}

/** SVG units: 100 per scene unit, so the viewBox is the visible area of the view. */
const UNIT = 100;

export function buildPosterSvg(options: PosterOptions): { viewBox: string; body: string } {
  const view = viewFor(options.aspect);
  const width = view.visibleWidth * UNIT;
  const height = view.visibleHeight * UNIT;
  // Scene (x, y) to SVG: origin top-left, y down.
  const sx = (x: number): number => (x + view.visibleWidth / 2) * UNIT;
  const sy = (y: number): number => (view.visibleHeight / 2 - y) * UNIT;

  const rects = buildCells(1)
    .filter((cell) => cell.pale)
    .map((cell) => {
      const [x, y] = cell.target;
      const left = sx(view.centreX + x - CELL.w / 2);
      const top = sy(view.centreY + y + CELL.h / 2);
      return `<rect x="${left.toFixed(2)}" y="${top.toFixed(2)}" width="${(CELL.w * UNIT).toFixed(2)}" height="${(CELL.h * UNIT).toFixed(2)}" fill="#eceae4"/>`;
    });

  const channels = [0, 1, 2].map((i) => {
    const left = -MONOLITH[0] / 2;
    const length = (view.endX - view.centreX - left) * channelDraw(1);
    const x0 = sx(view.centreX + left);
    const y = sy(view.centreY + rowY(slotRowFor(i)) + CHANNEL_THICKNESS / 2);
    return `<rect x="${x0.toFixed(2)}" y="${y.toFixed(2)}" width="${(length * UNIT).toFixed(2)}" height="${(CHANNEL_THICKNESS * UNIT).toFixed(2)}" fill="#e3185b"/>`;
  });

  return {
    viewBox: `0 0 ${width.toFixed(2)} ${height.toFixed(2)}`,
    body: `<rect width="100%" height="100%" fill="#0e1013"/>${rects.join('')}${channels.join('')}`,
  };
}
