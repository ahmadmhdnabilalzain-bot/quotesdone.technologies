/**
 * Shared interaction motion (v3). Hand-written on GSAP; no design plugins.
 *   1. Button feedback: magnetic lean on [data-magnetic] (fine pointers only) and a pressed state
 *      on every .btn (GSAP; the CSS :active state remains the no-JS fallback).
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
import { magneticOffset } from './magnetic.ts';

const log = createLogger('motion:ui');
const REDUCED = '(prefers-reduced-motion: reduce)';
const FINE_POINTER = '(hover: hover) and (pointer: fine)';
const PRESS_SCALE = 0.98;
const PRESS_DURATION = 0.2; // the owner's 0.2s press feedback

const reducedMotion = (): boolean => window.matchMedia(REDUCED).matches;

/** 1a. Magnetic lean for [data-magnetic]: fine pointers only, never on touch. */
export function initMagnetic(root: ParentNode = document): void {
  if (reducedMotion() || !window.matchMedia(FINE_POINTER).matches) return;
  for (const el of root.querySelectorAll<HTMLElement>('[data-magnetic]')) {
    const toX = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' });
    const toY = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
    el.addEventListener('pointermove', (event) => {
      const box = el.getBoundingClientRect();
      const offset = magneticOffset(box, { x: event.clientX, y: event.clientY });
      toX(offset.x);
      toY(offset.y);
    });
    el.addEventListener('pointerleave', () => {
      toX(0);
      toY(0);
    });
  }
}

/** 1b. Pressed state for every .btn (pointer and touch alike). Released on up, leave or cancel. */
export function initPressed(root: ParentNode = document): void {
  if (reducedMotion()) return;
  const press = (el: HTMLElement): void => {
    gsap.to(el, { scale: PRESS_SCALE, duration: PRESS_DURATION, ease: 'power2.out', overwrite: 'auto' });
  };
  const release = (el: HTMLElement): void => {
    gsap.to(el, { scale: 1, duration: PRESS_DURATION, ease: 'power2.out', overwrite: 'auto' });
  };
  for (const el of root.querySelectorAll<HTMLElement>('.btn')) {
    el.addEventListener('pointerdown', () => press(el));
    el.addEventListener('pointerup', () => release(el));
    el.addEventListener('pointerleave', () => release(el));
    el.addEventListener('pointercancel', () => release(el));
  }
}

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
  initMagnetic();
  initPressed();
  initLineReveals();
}
