/**
 * Static SVG poster of the hero, built at compile time from the same layout as the scene. It is
 * what no-JS, reduced-motion and no-WebGL visitors see, and it sits exactly where the canvas draws.
 * Pure string building (no three.js, no DOM).
 */
import { buildHeroLayout, projectPoint, viewFor, type HeroView, type Vec3 } from './layout.ts';

const ALLOY = '#eceae4';
const RHODAMINE = '#e3185b';

export interface PosterOptions {
  /** Viewport aspect the poster is composed for (1.6 desktop, 0.46 phone). */
  readonly aspect: number;
  /** Desktop and tall posters use the same numbers as the scene: see layout.ts. */
  readonly count?: number;
  readonly seed?: number;
}

const fmt = (n: number): string => (Math.round(n * 100) / 100).toString();

function point(view: HeroView, width: number, height: number, p: Vec3): [number, number] {
  const [x, y] = projectPoint(view, p);
  return [x * width, y * height];
}

/** Returns the inner markup of an <svg> (the caller wraps it, so Astro can place it). */
export function buildPosterSvg(options: PosterOptions): { viewBox: string; body: string } {
  const width = options.aspect >= 1 ? 1600 : 460;
  const height = 1000;
  const view = viewFor(options.aspect);
  const layout = buildHeroLayout({ seed: options.seed ?? 1, count: options.count ?? 2600 });

  const paths = layout.polylines
    .map((flat) => {
      const parts: string[] = [];
      for (let i = 0; i < flat.length; i += 3) {
        const [x, y] = point(view, width, height, [flat[i]!, flat[i + 1]!, flat[i + 2]!]);
        parts.push(`${i === 0 ? 'M' : 'L'}${fmt(x)} ${fmt(y)}`);
      }
      return `<path d="${parts.join(' ')}"/>`;
    })
    .join('');

  // Dots: the lattice that stays behind (every second one) and a sample of the moving particles on
  // their paths. Roughly 450 small dots, enough to read as a structure, not a starfield.
  const dots: string[] = [];
  for (let i = 0; i < layout.count; i++) {
    const stays = layout.stay[i] === 1;
    if (stays ? i % 2 !== 0 : i % 9 !== 0) continue;
    const at = stays
      ? point(view, width, height, [layout.lattice[3 * i]!, 0, layout.lattice[3 * i + 2]!])
      : point(view, width, height, [layout.path[3 * i]!, layout.path[3 * i + 1]!, layout.path[3 * i + 2]!]);
    dots.push(`<circle cx="${fmt(at[0])}" cy="${fmt(at[1])}" r="1.5" opacity="${stays ? 0.3 : 0.62}"/>`);
  }

  const ends = layout.endpoints
    .map((p) => {
      const [x, y] = point(view, width, height, p);
      return `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="4.5"/>`;
    })
    .join('');

  return {
    viewBox: `0 0 ${width} ${height}`,
    body:
      `<g fill="none" stroke="${ALLOY}" stroke-opacity="0.32" stroke-width="1.2" stroke-linecap="round">${paths}</g>` +
      `<g fill="${ALLOY}">${dots.join('')}</g>` +
      `<g fill="${RHODAMINE}">${ends}</g>`,
  };
}
