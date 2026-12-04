/**
 * Page boot. Small and dependency-free on purpose: the HTML already shows every word, so JS only
 * adds the `js` class, starts the motion clock and runs the line reveals. Nothing here blocks
 * reading, navigation or the contact form. The hero mounts itself (components/home/HeroField.astro).
 */
import { initClock } from '../motion/clock.ts';
import { revealOnScroll } from '../motion/reveal.ts';

export function boot(): void {
  document.documentElement.classList.add('js');
  initClock();
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealOnScroll(document.querySelectorAll<HTMLElement>('[data-reveal="line"]'), 'line');
  }
}
