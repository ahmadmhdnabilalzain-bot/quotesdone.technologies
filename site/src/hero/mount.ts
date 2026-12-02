/**
 * Hero orchestration (DOM side). Shows the static poster at once, then, after first paint, loads
 * the three.js scene and runs the reveal. Every failure leaves the poster on screen.
 *
 * States, written to the section's data attributes:
 *   data-paths:  pending (labels hidden until the reveal ends) | resolved (labels visible)
 *   data-webgl:  on (canvas drawing, poster hidden) | absent (poster shown)
 *   data-frame:  wide | tall (which framing the labels use)
 */
import { gsap } from 'gsap';
import { createLogger } from '../lib/log.ts';
import { type HeroFrame, projectEndpoints, viewFor } from './layout.ts';
import type { HeroScene, NdcRect } from './scene.ts';

const log = createLogger('hero');
const REVEAL_SECONDS = 4.2;
/** Marker-to-label gap plus the leader, in CSS pixels (about one --s-2 unit). */
const LABEL_GAP_PX = 16;
const MOBILE_MAX_WIDTH = 768;

export function mountHero(root: HTMLElement): void {
  const stage = root.querySelector<HTMLElement>('[data-hero-stage]');
  const copy = root.querySelector<HTMLElement>('[data-hero-copy]');
  const labels = Array.from(root.querySelectorAll<HTMLElement>('[data-hero-label]'));
  if (!stage || !copy) return;
  // Non-null locals for the nested functions below (narrowing does not reach them).
  const stageEl: HTMLElement = stage;
  const textBlock: HTMLElement = copy;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Labels start in place (they sit at the poster's endpoints). Only the animated path hides them.
  placeLabels();
  if (reduced) {
    root.dataset.paths = 'resolved';
    return;
  }
  root.dataset.paths = 'pending';

  const giveUp = (reason: string, error?: unknown): void => {
    // The poster stays; the labels appear with it. Logged once, never thrown.
    log.warn(`staying on the still poster: ${reason}`, error ?? '');
    root.dataset.paths = 'resolved';
  };

  // After first paint: the window load event, then one task later.
  const start = (): void => {
    setTimeout(() => {
      import('./scene.ts')
        .then((module) => begin(module.createHeroScene))
        .catch((error: unknown) => giveUp('scene module failed to load', error));
    }, 0);
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });

  function begin(createHeroScene: typeof import('./scene.ts').createHeroScene): void {
    const canvas = document.createElement('canvas');
    canvas.className = 'hero__canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('focusable', 'false');

    const size = (): { width: number; height: number; dpr: number } => ({
      width: Math.max(1, root.clientWidth),
      height: Math.max(1, root.clientHeight),
      dpr: Math.min(2, window.devicePixelRatio || 1),
    });

    let scene: HeroScene;
    const { width, height, dpr } = size();
    try {
      stageEl.append(canvas);
      scene = createHeroScene(canvas, {
        width,
        height,
        dpr,
        count: window.innerWidth < MOBILE_MAX_WIDTH ? 900 : 2600,
        seed: 1,
      });
    } catch (error) {
      canvas.remove();
      giveUp('WebGL unavailable', error);
      return;
    }

    let running = false;
    let onScreen = false;
    const state = { value: 0 };
    const tween = gsap.to(state, {
      value: 1,
      duration: REVEAL_SECONDS,
      ease: 'none',
      paused: true,
      onUpdate: () => scene.setProgress(state.value),
      onComplete: () => {
        root.dataset.paths = 'resolved';
      },
    });
    const tick = (seconds: number): void => {
      scene.render(seconds);
    };

    let disposed = false;
    const teardown = (reason: string): void => {
      if (disposed) return;
      disposed = true;
      running = false;
      gsap.ticker.remove(tick);
      tween.kill();
      observer.disconnect();
      resizer.disconnect();
      document.removeEventListener('visibilitychange', update);
      try {
        scene.dispose();
      } catch (error) {
        log.warn('dispose failed', error);
      }
      canvas.remove();
      delete root.dataset.webgl;
      root.dataset.paths = 'resolved';
      log.warn(`WebGL stopped (${reason}); poster shown`);
    };

    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      teardown('context lost');
    });

    const update = (): void => {
      const live = onScreen && document.visibilityState === 'visible';
      if (live && !running) {
        running = true;
        gsap.ticker.add(tick);
        tween.play();
      } else if (!live && running) {
        running = false;
        gsap.ticker.remove(tick);
        tween.pause();
      }
    };

    const applyLayout = (): void => {
      const s = size();
      const view = scene.resize(s.width, s.height, s.dpr);
      root.dataset.frame = view.frame;
      placeLabels(view.aspect);
      scene.setTextRect(textRect());
    };

    const textRect = (): NdcRect => {
      const box = root.getBoundingClientRect();
      const r = textBlock.getBoundingClientRect();
      const pad = 0.03;
      const u0 = (r.left - box.left) / box.width - pad;
      const u1 = (r.right - box.left) / box.width + pad;
      const v0 = (r.top - box.top) / box.height - pad;
      const v1 = (r.bottom - box.top) / box.height + pad;
      return { minX: 2 * u0 - 1, maxX: 2 * u1 - 1, minY: 1 - 2 * v1, maxY: 1 - 2 * v0 };
    };

    const observer = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((e) => e.isIntersecting);
        update();
      },
      { threshold: 0.01 },
    );
    observer.observe(root);
    const resizer = new ResizeObserver(() => applyLayout());
    resizer.observe(root);
    document.addEventListener('visibilitychange', update);

    // First frame: the reveal's start state, drawn before the poster lets go (no blank flash).
    scene.setProgress(0);
    scene.render(0);
    applyLayout();
    root.dataset.webgl = 'on';
    update();
  }

  /** Puts each product label at its path end (the same projection the scene uses). */
  function placeLabels(aspect?: number): void {
    const box = root.getBoundingClientRect();
    const a = aspect ?? (box.width > 0 && box.height > 0 ? box.width / box.height : 1.6);
    const view = viewFor(a);
    const ends = projectEndpoints(view);
    const frame: HeroFrame = view.frame;
    labels.forEach((label, i) => {
      const at = ends[i];
      if (!at) return;
      const [x, y] = at;
      if (frame === 'wide') {
        label.style.setProperty('--wx', `${(x * 100).toFixed(3)}%`);
        label.style.setProperty('--wy', `${(y * 100).toFixed(3)}%`);
      } else {
        label.style.setProperty('--tx', `${(x * 100).toFixed(3)}%`);
        label.style.setProperty('--ty', `${(y * 100).toFixed(3)}%`);
      }
      // A label that would run past the right edge sits on the left of its marker instead.
      const width = box.width > 0 ? box.width : 1;
      const room = (1 - x) * width;
      const needed = label.offsetWidth + LABEL_GAP_PX + 8;
      label.dataset.side = room < needed && x * width >= needed ? 'end' : 'start';
    });
    root.dataset.frame = frame;
  }
}
