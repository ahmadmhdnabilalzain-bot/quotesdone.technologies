/**
 * Watches the product shots marked `data-reveal` and mounts each reveal once, shortly before it
 * reaches the viewport. This file is the only reveal code on the page's critical path: it is a
 * few lines and imports nothing heavy. mount.ts (GSAP, WebGL) loads only when a shot is near.
 *
 * Before mounting, each shot is marked `data-reveal-pending` so the image never shows whole
 * before its wipe. Under reduced motion, or without IntersectionObserver, nothing is marked and the
 * plain picture stays.
 */
import { REVEAL_ROOT_MARGIN } from './logic.ts';

const SHOT_SELECTOR = '[data-reveal]';
const PENDING = 'data-reveal-pending';

export function watchShotReveals(root: ParentNode = document): void {
  const figures = [...root.querySelectorAll<HTMLElement>(SHOT_SELECTOR)];
  if (figures.length === 0) return;
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  for (const figure of figures) figure.setAttribute(PENDING, '');

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const figure = entry.target as HTMLElement;
        observer.unobserve(figure);
        void mountWhenNeeded(figure);
      }
    },
    { rootMargin: REVEAL_ROOT_MARGIN },
  );
  for (const figure of figures) observer.observe(figure);
}

async function mountWhenNeeded(figure: HTMLElement): Promise<void> {
  try {
    const { mountShotReveal } = await import('./mount.ts');
    await mountShotReveal(figure);
  } catch {
    // The module failed to load: show the plain picture rather than hide it.
    figure.removeAttribute(PENDING);
  }
}
