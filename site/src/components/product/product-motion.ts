/**
 * Scroll choreography for product stories (v3), hand-written on GSAP ScrollTrigger. Transform only.
 *   1. Lead logo plate: scrubbed from scale 0.92 and 48px low to rest as it enters the viewport.
 *   2. Steps rail: the vertical rule beside each numbered list draws down as the list scrolls past.
 * The headline line reveal is handled by initUiMotion (data-reveal="lines"). Under reduced motion
 * nothing here runs, and the page is static and fully visible: the rail is drawn by default in CSS.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const REDUCED = '(prefers-reduced-motion: reduce)';

export function initProductMotion(root: ParentNode = document): void {
  if (window.matchMedia(REDUCED).matches) return;
  gsap.registerPlugin(ScrollTrigger);

  const lead = root.querySelector<HTMLElement>('[data-lead-plate]');
  if (lead) {
    gsap.fromTo(
      lead,
      { scale: 0.92, y: 48 },
      {
        scale: 1,
        y: 0,
        ease: 'none',
        force3D: true,
        scrollTrigger: { trigger: lead, start: 'top 95%', end: 'top 35%', scrub: true },
      },
    );
  }

  for (const list of root.querySelectorAll<HTMLElement>('[data-steps-list]')) {
    const rail = list.querySelector<HTMLElement>('.steps__rail');
    if (!rail) continue;
    gsap.fromTo(
      rail,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: 'none',
        transformOrigin: 'top center',
        scrollTrigger: { trigger: list, start: 'top 80%', end: 'bottom 60%', scrub: true },
      },
    );
  }
}
