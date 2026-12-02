/**
 * The hero's static poster, as a plain SVG file: /hero/wide.svg (desktop) and /hero/tall.svg (phone).
 * Built from src/hero/poster.ts at build time. Used as <img> by components/home/HeroField.astro, so the
 * poster costs the HTML nothing and is cached, and the page still shows the composition with JS off.
 */
import type { APIRoute } from 'astro';
import { buildPosterSvg } from '../../hero/poster.ts';

const FRAMES: Record<string, number> = { wide: 1.6, tall: 0.46 };

export function getStaticPaths() {
  return Object.keys(FRAMES).map((frame) => ({ params: { frame } }));
}

export const GET: APIRoute = ({ params }) => {
  const aspect = FRAMES[params.frame ?? ''];
  if (aspect === undefined) return new Response('Not found', { status: 404 });
  const poster = buildPosterSvg({ aspect });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${poster.viewBox}" preserveAspectRatio="xMidYMid slice">${poster.body}</svg>\n`;
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
};
