/**
 * Hero orchestration (DOM side). The page shows the poster (the settled scene, pre-rendered) at once.
 * After first paint, and only on a desktop-class screen with WebGL and without reduced motion, this
 * loads the three.js scene, plays the single opening move and keeps the loop running only while the
 * hero is on screen and the tab is visible. Every failure leaves the poster in place.
 *
 * Section data attributes:
 *   data-paths:  pending (labels hidden until the move ends) | resolved
 *   data-webgl:  on (canvas drawing, poster hidden, labels placed) | absent (poster shown)
 *
 * Capture mode (poster rendering and review): ?hero=<progress 0..1>&t=<seconds> draws one fixed
 * frame at any viewport size, with no loop.
 */
import { gsap } from 'gsap';
import { createLogger } from '../lib/log.ts';
import { MOVE_SECONDS } from './layout.ts';
import type { HeroScene } from './scene.ts';

const log = createLogger('hero');
/** Below this width the poster is the hero (a phone cannot afford the scene). */
const SCENE_MIN_WIDTH = 768;


export interface HeroMountOptions {
  /** Image URLs for the product screens, in label order; null for a product with no approved screen. */
  readonly screens: readonly (string | null)[];
  readonly pendingStatus: string;
}

export function mountHero(root: HTMLElement, options: HeroMountOptions): void {
  const stage = root.querySelector<HTMLElement>('[data-hero-stage]');
  const labels = Array.from(root.querySelectorAll<HTMLElement>('[data-hero-label]'));
  if (!stage) return;
  const stageEl: HTMLElement = stage;

  const params = new URLSearchParams(window.location.search);
  const capture = params.has('hero')
    ? { progress: Number(params.get('hero') ?? 1), seconds: Number(params.get('t') ?? 6) }
    : null;
  if (capture) root.dataset.capture = 'on';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!capture && (reduced || window.innerWidth < SCENE_MIN_WIDTH || !supportsWebGL())) {
    // The poster is the assembled object, static. Labels sit where the poster puts them.
    root.dataset.paths = 'resolved';
    return;
  }
  root.dataset.paths = 'pending';

  const giveUp = (reason: string, error?: unknown): void => {
    log.warn(`staying on the still poster: ${reason}`, error ?? '');
    root.dataset.paths = 'resolved';
  };

  // After first paint: the load event, then one task later, so the copy and poster are on screen first.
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

    const { width, height, dpr } = measure();
    let scene: HeroScene;
    try {
      stageEl.append(canvas);
      const pendingIndex = options.screens.findIndex((screen) => screen === null);
      scene = createHeroScene(canvas, {
        width,
        height,
        dpr,
        screens: options.screens,
        pendingPanel: {
          name: labels[pendingIndex]?.textContent?.trim() ?? '',
          status: options.pendingStatus,
          fontFamily: getComputedStyle(root).fontFamily,
        },
      });
    } catch (error) {
      canvas.remove();
      giveUp('WebGL unavailable', error);
      return;
    }

    let running = false;
    let onScreen = false;
    let disposed = false;
    let imagesReady = false;
    const pointer = { x: 0, y: 0 };
    const reveal = { value: 0 };
    const move = gsap.to(reveal, {
      value: 1,
      duration: MOVE_SECONDS,
      ease: 'none',
      paused: true,
      onUpdate: () => scene.setProgress(reveal.value),
      onComplete: () => {
        root.dataset.paths = 'resolved';
      },
    });

    const tick = (seconds: number): void => {
      scene.setScroll(scrollAmount());
      scene.render(seconds);
      placeLabels();
    };

    const update = (): void => {
      const live = onScreen && document.visibilityState === 'visible' && !disposed;
      if (live && running && imagesReady && move.paused() && move.progress() < 1) move.play();
      if (live && !running) {
        running = true;
        gsap.ticker.add(tick);
        if (imagesReady) move.play();
      } else if (!live && running) {
        running = false;
        gsap.ticker.remove(tick);
        move.pause();
      }
    };

    const teardown = (reason: string): void => {
      if (disposed) return;
      disposed = true;
      running = false;
      gsap.ticker.remove(tick);
      move.kill();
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
      root.dataset.paths = 'resolved';
      log.warn(`WebGL stopped (${reason}); poster shown`);
    };

    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      teardown('context lost');
    });

    const placeLabels = (): void => {
      scene.labelAnchors().forEach((at, i) => {
        labels[i]?.style.setProperty('--x', `${(at.x * 100).toFixed(3)}%`);
        labels[i]?.style.setProperty('--y', `${(at.y * 100).toFixed(3)}%`);
      });
    };

    const onPointer = (event: PointerEvent): void => {
      if (event.pointerType === 'touch') return;
      const box = root.getBoundingClientRect();
      pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
      pointer.y = ((event.clientY - box.top) / box.height) * 2 - 1;
      scene.setPointer(pointer.x, pointer.y);
    };
    const onLeave = (): void => {
      scene.setPointer(0, 0);
    };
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
      placeLabels();
      if (capture) scene.render(capture.seconds);
    });
    resizer.observe(root);
    document.addEventListener('visibilitychange', update);

    if (capture) {
      // One fixed frame, once the screen images are in.
      void scene.ready.then(() => {
        scene.setProgress(capture.progress);
        scene.render(capture.seconds);
        placeLabels();
        root.dataset.webgl = 'on';
        root.dataset.paths = capture.progress >= 1 ? 'resolved' : 'pending';
        root.dataset.captured = 'done';
      });
      return;
    }

    // The first frame is the disordered state, drawn before the poster lets go (no blank flash).
    // The move waits for the screen images, but never for long.
    scene.setProgress(0);
    scene.render(0);
    placeLabels();
    root.dataset.webgl = 'on';
    void Promise.race([scene.ready, new Promise<void>((done) => setTimeout(done, 2500))]).then(() => {
      if (disposed) return;
      imagesReady = true;
      update();
    });
  }

  function measure(): { width: number; height: number; dpr: number } {
    return {
      width: Math.max(1, root.clientWidth),
      height: Math.max(1, root.clientHeight),
      dpr: Math.min(2, window.devicePixelRatio || 1),
    };
  }

  function scrollAmount(): number {
    const box = root.getBoundingClientRect();
    if (box.height <= 0) return 0;
    return Math.min(1, Math.max(0, -box.top / box.height));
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

