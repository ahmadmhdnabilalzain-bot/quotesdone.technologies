/**
 * Scroll choreography for product stories (v3), hand-written on GSAP ScrollTrigger. Transform only.
 *   Steps rail: the vertical rule beside each numbered list draws down as the list scrolls past.
 * The headline line reveal is handled by initUiMotion (data-reveal="lines"). Under reduced motion
 * nothing here runs, and the page is static and fully visible: the rail is drawn by default in CSS.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const REDUCED = '(prefers-reduced-motion: reduce)';

export function initProductMotion(root: ParentNode = document): void {
  if (window.matchMedia(REDUCED).matches) return;
  gsap.registerPlugin(ScrollTrigger);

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
