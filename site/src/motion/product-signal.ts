/**
 * Product marks (components/product/ProductLogo.astro): as a mark scrolls into view, its signal lines
 * draw in from the screen edge and the logo settles once they arrive. Runs once per mark. Without
 * JS or under reduced motion nothing is registered and the mark is static and fully visible.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { EASE } from './easing.ts';
import { createLogger } from '../lib/log.ts';

const log = createLogger('motion:signal');
const DONE = 'signalReady';

export function initProductSignals(root: ParentNode = document): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);
  for (const mark of root.querySelectorAll<HTMLElement>('[data-product-logo]')) {
    if (mark.dataset[DONE]) continue;
    mark.dataset[DONE] = 'true';
    const lines = mark.querySelector<HTMLElement>('[data-signal-lines]');
    const logo = mark.querySelector<HTMLElement>('[data-signal-logo]');
    if (!lines || !logo) continue;
    try {
      gsap
        .timeline({ scrollTrigger: { trigger: mark, start: 'top 82%', once: true } })
        .from(lines, { scaleX: 0, duration: 0.9, ease: EASE.enter }, 0)
        .from(logo, { opacity: 0, x: -12, duration: 0.5, ease: EASE.enter }, 0.45);
    } catch (error) {
      gsap.set([lines, logo], { clearProps: 'all' });
      log.error('signal entrance failed; mark left static', error);
    }
  }
}
