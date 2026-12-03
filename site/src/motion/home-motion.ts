/**
 * Home section motion (v3 owner direction, ledger #57). Hand-written with GSAP only: ScrollTrigger
 * for scroll choreography, SplitText for headline lines. Transform and opacity only.
 *
 * - Desktop, motion allowed: each product tile pins briefly and scrubs through one sequence:
 *   the name and promise lines rise out of masks, the product image rises and settles into place
 *   with a parallax counter-move inside its frame, and the status chip and link settle last.
 * - Phones, motion allowed: no pinning; each tile reveals once as it enters.
 * - How we build: the connecting rail fills with the scroll, one node per stage.
 * - Reduced motion or no JS: nothing is registered; everything stays in its static, visible state.
 *
 * gsap.matchMedia reverts every tween and trigger when the viewport crosses the breakpoint.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { DURATION, EASE } from './easing.ts';
import { initClock } from './clock.ts';
import { createLogger } from '../lib/log.ts';

const log = createLogger('motion:home');

const DESKTOP = '(min-width: 48rem) and (prefers-reduced-motion: no-preference)';
const PHONE = '(max-width: 47.99rem) and (prefers-reduced-motion: no-preference)';

function ready(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  initClock();
  gsap.registerPlugin(ScrollTrigger, SplitText);
  return true;
}

/** One pinned, scrubbed sequence per product tile on desktop; one simple reveal on phones. */
export function initPortfolioTiles(): void {
  if (!ready()) return;
  const tiles = Array.from(document.querySelectorAll<HTMLElement>('.ptile'));
  if (tiles.length === 0) return;
  const mm = gsap.matchMedia();

  mm.add(DESKTOP, () => {
    for (const tile of tiles) {
      try {
        const name = tile.querySelector<HTMLElement>('.ptile__name');
        const promise = tile.querySelector<HTMLElement>('.ptile__promise');
        const media = tile.querySelector<HTMLElement>('.ptile__media');
        const shot = tile.querySelector<HTMLElement>('.shot');
        const meta = tile.querySelector<HTMLElement>('.ptile__meta');
        if (!name || !promise || !media || !shot || !meta) continue;
        const split = SplitText.create([name, promise], { type: 'lines', mask: 'lines' });
        const timeline = gsap.timeline({
          defaults: { ease: EASE.enter },
          scrollTrigger: {
            trigger: tile,
            start: 'top top',
            end: '+=70%',
            pin: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });
        timeline
          .from(split.lines, { yPercent: 105, duration: 0.5, stagger: 0.08 }, 0)
          .from(media, { y: 160, scale: 0.9, opacity: 0, duration: 0.8, ease: EASE.travel }, 0.05)
          .from(shot, { y: -70, duration: 0.8, ease: 'none' }, 0.05)
          .from(meta, { opacity: 0, y: 16, duration: 0.3, ease: EASE.seat }, 0.72);
      } catch (error) {
        // A failed sequence leaves the tile in its static, visible state.
        log.error('tile sequence failed; tile left static', error);
      }
    }
    return () => {};
  });

  mm.add(PHONE, () => {
    for (const tile of tiles) {
      const media = tile.querySelector<HTMLElement>('.ptile__media');
      if (!media) continue;
      gsap.from(media, {
        opacity: 0,
        y: 24,
        duration: DURATION.reveal,
        ease: EASE.enter,
        scrollTrigger: { trigger: tile, start: 'top 85%', once: true },
      });
    }
    return () => {};
  });
}

/** How we build: the rail fills with the scroll, and each stage node lights as the fill reaches it. */
export function initApproachRail(): void {
  if (!ready()) return;
  const steps = document.querySelector<HTMLElement>('.how__steps');
  const fill = document.querySelector<HTMLElement>('.how__rail-fill');
  if (!steps || !fill) return;
  const nodes = Array.from(steps.querySelectorAll<HTMLElement>('.how__node'));
  const mm = gsap.matchMedia();

  mm.add(DESKTOP, () => {
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: steps, start: 'top 75%', end: 'bottom 65%', scrub: 0.4 },
    });
    timeline.fromTo(fill, { scaleX: 0 }, { scaleX: 1, ease: 'none' }, 0);
    nodes.forEach((node, i) => {
      timeline.fromTo(
        node,
        { scale: 0.4, opacity: 0.3 },
        { scale: 1, opacity: 1, ease: EASE.seat, duration: 0.1 },
        i / nodes.length,
      );
    });
    return () => {};
  });

  mm.add(PHONE, () => {
    gsap.fromTo(
      fill,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: steps, start: 'top 75%', end: 'bottom 65%', scrub: 0.4 },
      },
    );
    return () => {};
  });
}
