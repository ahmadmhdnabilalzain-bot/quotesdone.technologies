/**
 * Home section motion (v3 owner direction, ledger #57). Hand-written with GSAP only: ScrollTrigger
 * for scroll choreography, SplitText for headline lines. Transform and opacity only.
 *
 * - How we build: the connecting rail fills with the scroll, one node per stage.
 * - Reduced motion or no JS: nothing is registered; everything stays in its static, visible state.
 *
 * gsap.matchMedia reverts every tween and trigger when the viewport crosses the breakpoint.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { EASE } from './easing.ts';
import { initClock } from './clock.ts';

const DESKTOP = '(min-width: 48rem) and (prefers-reduced-motion: no-preference)';
const PHONE = '(max-width: 47.99rem) and (prefers-reduced-motion: no-preference)';

function ready(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  initClock();
  gsap.registerPlugin(ScrollTrigger, SplitText);
  return true;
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
