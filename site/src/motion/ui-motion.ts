/**
 * Shared interaction motion (v3). Hand-written on GSAP.
 *   1. Button feedback is CSS only (ui.css): script and stylesheet must not both own transform.
 *   2. Headline reveal: [data-reveal="lines"] splits into lines (SplitText) and rises once when it
 *      enters the viewport. Text stays fully visible unless the reveal can run.
 *   3. Page transitions: cross-document View Transitions are CSS-only (@view-transition in ui.css).
 *      This module only reports support on <html data-vt>, so CSS and tests can see it.
 * Every part returns early under prefers-reduced-motion and never leaves content hidden.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { createLogger } from '../lib/log.ts';

const log = createLogger('motion:ui');
const REDUCED = '(prefers-reduced-motion: reduce)';

const reducedMotion = (): boolean => window.matchMedia(REDUCED).matches;

/** 2. Headline line reveal for [data-reveal="lines"]. Hidden only by the reveal, which runs once. */
export function initLineReveals(root: ParentNode = document): void {
  if (reducedMotion()) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  for (const element of root.querySelectorAll<HTMLElement>('[data-reveal="lines"]')) {
    try {
      SplitText.create(element, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit(self) {
          return gsap.from(self.lines, {
            yPercent: 100,
            duration: 0.64,
            ease: 'power3.out',
            stagger: 0.08,
            scrollTrigger: { trigger: element, start: 'top 88%', once: true },
          });
        },
      });
    } catch (error) {
      gsap.set(element, { clearProps: 'all' });
      log.error('line reveal failed; text left static', error);
    }
  }
}

/** 3. Page transitions: report support only. The transition itself is CSS (ui.css). */
export function initPageTransitions(): void {
  const supported = 'startViewTransition' in document && !reducedMotion();
  document.documentElement.toggleAttribute('data-vt', supported);
}

/** Entry point, called once per page from Header.astro's script. */
export function initUiMotion(): void {
  initPageTransitions();
  initLineReveals();
}
