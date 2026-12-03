/**
 * Hero orchestration (DOM side). The page already shows the settled poster; this upgrades it.
 *
 * Intro states, on the section as `data-intro`:
 *   (absent)  no JS, reduced motion, a phone, or no WebGL: the poster is the hero, everything visible.
 *   armed     set by the tiny inline script in HeroField.astro before first paint, when the visit can
 *             play the intro: the poster and the copy wait (hidden), with a CSS failsafe that reveals
 *             them if this script never answers.
 *   play      the scene is live: poster hidden, copy revealed by the timeline.
 *   off       the intro could not run (module, WebGL, context loss): poster and copy shown.
 *
 * The single timeline: one GSAP tween drives the scene's intro clock (see layout.ts TIMELINE), the
 * labels and the headline reveal sit on the same timeline. After it: slow idle drift, pointer parallax
 * and a small tilt with scroll. The loop runs on gsap.ticker only while the hero is on screen and the
 * tab is visible. Three.js and SplitText load after first paint, in one dynamic import.
 */
import { gsap } from 'gsap';
import { createLogger } from '../lib/log.ts';
import { TIMELINE, type Variant } from './layout.ts';
import type { HeroScene } from './scene.ts';

const log = createLogger('hero');
/** Below this width the poster is the hero (a phone cannot afford the scene). */
const SCENE_MIN_WIDTH = 768;
/** If the 3D chunk has not arrived by then, the copy is revealed anyway and the scene joins later. */
const COPY_WAIT_MS = 1400;

declare global {
  interface Window {
    __qdtHero?: { seek: (seconds: number) => void };
  }
}

export function mountHero(root: HTMLElement): void {
  const figure = root.querySelector<HTMLElement>('[data-hero-figure]');
  const media = root.querySelector<HTMLElement>('[data-hero-media]');
  const labels = Array.from(root.querySelectorAll<HTMLElement>('[data-hero-label]'));
  const title = root.querySelector<HTMLElement>('[data-hero-title]');
  const rises = Array.from(root.querySelectorAll<HTMLElement>('[data-hero-rise]'));
  if (!figure || !media) return;
  const figureEl: HTMLElement = figure;
  const mediaEl: HTMLElement = media;
  const debug = new URLSearchParams(window.location.search).has('hero-debug');

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || window.innerWidth < SCENE_MIN_WIDTH || !supportsWebGL()) {
    delete root.dataset.intro;
    root.dataset.paths = 'resolved';
    return;
  }

  const giveUp = (reason: string, error?: unknown): void => {
    log.warn(`staying on the still poster: ${reason}`, error ?? '');
    root.dataset.intro = 'off';
    root.dataset.paths = 'resolved';
  };

  root.dataset.paths = 'pending';
  const variant: Variant = 'desk';

  // After first paint: one task after the load event, so the copy and the poster request are not delayed.
  const start = (): void => {
    gsap.delayedCall(0.02, () => {
      const deadline = new Promise<'late'>((resolve) => window.setTimeout(() => resolve('late'), COPY_WAIT_MS));
      const chunks = Promise.all([import('./scene.ts'), import('gsap/SplitText')]);
      Promise.race([chunks, deadline])
        .then((first) => {
          if (first === 'late') {
            revealCopyPlain();
            return chunks.then((loaded) => begin(loaded[0].createHeroScene, loaded[1].SplitText, false));
          }
          return begin(first[0].createHeroScene, first[1].SplitText, true);
        })
        .catch((error: unknown) => {
          revealCopyPlain();
          giveUp('scene module failed to load', error);
        });
    });
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });

  /** Copy shown with a plain fade (the 3D chunk was slow, or failed). */
  function revealCopyPlain(): void {
    gsap.set(title, { opacity: 1 });
    gsap.to(rises, { opacity: 1, duration: 0.5, ease: 'power2.out', overwrite: 'auto' });
  }

  function begin(
    createHeroScene: typeof import('./scene.ts').createHeroScene,
    SplitText: typeof import('gsap/SplitText').SplitText,
    withCopy: boolean,
  ): void {
    gsap.registerPlugin(SplitText);
    const canvas = document.createElement('canvas');
    canvas.className = 'hero__canvas';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.setAttribute('focusable', 'false');

    const { width, height, dpr } = measure();
    let scene: HeroScene;
    try {
      mediaEl.append(canvas);
      scene = createHeroScene(canvas, { variant, width, height, dpr, idle: !debug });
    } catch (error) {
      canvas.remove();
      giveUp('WebGL unavailable', error);
      if (withCopy) revealCopyPlain();
      return;
    }

    let running = false;
    let onScreen = false;
    let disposed = false;
    const pointer = { x: 0, y: 0 };
    const clock = { t: 0 };

    const timeline = gsap.timeline({
      paused: true,
      onComplete: () => {
        root.dataset.paths = 'resolved';
      },
    });
    timeline.to(
      clock,
      { t: TIMELINE.total, duration: TIMELINE.total, ease: 'none', onUpdate: () => scene.setSeconds(clock.t) },
      0,
    );
    timeline.fromTo(
      labels,
      { opacity: 0, x: -10 },
      { opacity: 1, x: 0, duration: 0.55, stagger: 0.12, ease: 'power3.out' },
      TIMELINE.labelsStart,
    );
    if (withCopy) addCopyReveal(timeline, SplitText);

    const tick = (): void => {
      scene.setScroll(scrollAmount());
      scene.render(gsap.ticker.time);
      placeLabels(scene.labelPoints());
    };

    const update = (): void => {
      const live = onScreen && document.visibilityState === 'visible' && !disposed;
      if (live && !running) {
        running = true;
        gsap.ticker.add(tick);
        if (!debug) timeline.play();
      } else if (!live && running) {
        running = false;
        gsap.ticker.remove(tick);
        timeline.pause();
      }
    };

    const teardown = (reason: string): void => {
      if (disposed) return;
      disposed = true;
      running = false;
      gsap.ticker.remove(tick);
      timeline.progress(1, true).kill();
      observer.disconnect();
      resizer.disconnect();
      document.removeEventListener('visibilitychange', update);
      root.removeEventListener('pointermove', onPointer);
      root.removeEventListener('pointerleave', onLeave);
      try {
        scene.dispose();
      } catch (error) {
        log.warn('dispose failed', error);
      }
      canvas.remove();
      delete root.dataset.webgl;
      gsap.set([title, ...rises, ...labels], { clearProps: 'all' });
      giveUp(`WebGL stopped (${reason})`);
    };

    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      teardown('context lost');
    });

    const onPointer = (event: PointerEvent): void => {
      if (event.pointerType === 'touch') return;
      const box = root.getBoundingClientRect();
      pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
      pointer.y = ((event.clientY - box.top) / box.height) * 2 - 1;
      scene.setPointer(pointer.x, pointer.y);
    };
    const onLeave = (): void => scene.setPointer(0, 0);
    root.addEventListener('pointermove', onPointer, { passive: true });
    root.addEventListener('pointerleave', onLeave, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        onScreen = entries.some((entry) => entry.isIntersecting);
        update();
      },
      { threshold: 0 },
    );
    observer.observe(root);
    const resizer = new ResizeObserver(() => {
      const size = measure();
      scene.resize(size.width, size.height, size.dpr);
    });
    resizer.observe(figureEl);
    document.addEventListener('visibilitychange', update);

    // First frame is the scattered state, drawn before the canvas fades in (no blank flash).
    scene.setSeconds(0);
    scene.render(0);
    placeLabels(scene.labelPoints());
    root.dataset.intro = 'play';
    root.dataset.webgl = 'on';
    update();

    if (debug) {
      timeline.pause();
      window.__qdtHero = {
        seek: (seconds) => {
          timeline.time(Math.max(0, Math.min(TIMELINE.total, seconds)), false);
          scene.setSeconds(clock.t);
          scene.render(0);
          placeLabels(scene.labelPoints());
        },
      };
    }
  }

  /** Headline lines rise out of a mask; the rest of the copy follows. Text is whole without this. */
  function addCopyReveal(timeline: gsap.core.Timeline, SplitText: typeof import('gsap/SplitText').SplitText): void {
    gsap.set(title, { opacity: 1 });
    if (title) {
      const split = SplitText.create(title, { type: 'lines', mask: 'lines', linesClass: 'hero__line' });
      timeline.from(split.lines, { yPercent: 108, duration: 1.0, stagger: 0.1, ease: 'power4.out' }, 0.08);
    }
    const others = rises.filter((el) => el !== title);
    timeline.fromTo(others, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out' }, 0.3);
  }

  function measure(): { width: number; height: number; dpr: number } {
    return {
      width: Math.max(1, mediaEl.clientWidth),
      height: Math.max(1, mediaEl.clientHeight),
      dpr: Math.min(2, window.devicePixelRatio || 1),
    };
  }

  function scrollAmount(): number {
    const box = root.getBoundingClientRect();
    if (box.height <= 0) return 0;
    return Math.min(1, Math.max(0, -box.top / box.height));
  }

  /** Puts each label at its line end (0..1 of the figure) as the live pose moves. */
  function placeLabels(points: readonly { x: number; y: number }[]): void {
    labels.forEach((label, i) => {
      const at = points[i];
      if (!at) return;
      label.style.setProperty('--x', `${(at.x * 100).toFixed(3)}%`);
      label.style.setProperty('--y', `${(at.y * 100).toFixed(3)}%`);
    });
  }
}

function supportsWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}
