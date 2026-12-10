/**
 * The motion clock. GSAP's own ticker drives ScrollTrigger and every tween; there is no smooth-scroll
 * library, so the browser keeps native scrolling (brief §10: do not hijack the scroll).
 * Idempotent: every component may call initClock() and only the first call registers plugins.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let started = false;

export function initClock(): void {
  if (started) return;
  started = true;
  gsap.registerPlugin(ScrollTrigger);
  // iOS address-bar show/hide must not re-layout pinned or sticky content.
  ScrollTrigger.config({ ignoreMobileResize: true });
}
