/**
 * Product marks (components/product/ProductLogo.astro): when a mark scrolls into view it gets
 * `data-in`, and the stylesheet slides its signal lines in and shows the logo. One observer for the
 * page, no per-frame script: the move runs on the browser's compositor. Runs once per mark.
 * Without JS or under reduced motion the stylesheet never hides the mark.
 */
import { createLogger } from '../lib/log.ts';

const log = createLogger('motion:signal');
const MARK = '[data-product-logo]:not([data-in])';
/** The mark enters once this share of it is on screen. */
const VISIBLE_SHARE = 0.4;

let observer: IntersectionObserver | undefined;

export function initProductSignals(root: ParentNode = document): void {
  const marks = root.querySelectorAll<HTMLElement>(MARK);
  if (!('IntersectionObserver' in window)) {
    // No observer: show every mark at once rather than leave any hidden.
    marks.forEach((mark) => mark.setAttribute('data-in', ''));
    log.warn('IntersectionObserver missing; product marks shown without their entrance');
    return;
  }
  observer ??= new IntersectionObserver(
    (entries, self) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute('data-in', '');
        self.unobserve(entry.target);
      }
    },
    { threshold: VISIBLE_SHARE },
  );
  for (const mark of marks) observer.observe(mark);
}
