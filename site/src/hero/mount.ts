/**
 * Hero orchestration (DOM side).
 *
 * Two modes, decided before first paint by the inline script in Base.astro (class `hero-live` on
 * <html>: a desktop-class screen that allows motion):
 *   - still: the poster (the settled scene, pre-rendered) is the hero. No script work beyond this.
 *   - live:  the poster is never shown. The copy enters first, then the three.js scene loads after
 *            first paint and plays the opening move; the loop runs only while the hero is on screen
 *            and the tab is visible. Any failure falls back to still.
 *
 * Section data attributes:
 *   data-paths:  pending | resolved (the opening move has finished, or will never run)
 *   data-webgl:  on (canvas drawing) | absent
 *
 * Capture mode (poster rendering and review): ?hero=<progress 0..1>&t=<seconds> draws one fixed
 * frame at any viewport size, with no loop.
 */
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { createLogger } from '../lib/log.ts';
import { MOVE_SECONDS } from './layout.ts';
import { createFrameGovernor, dprFor } from './quality.ts';
import type { HeroScene } from './scene.ts';

const log = createLogger('hero');
const LIVE_CLASS = 'hero-live';
const REDUCED = '(prefers-reduced-motion: reduce)';
/** How long the move waits for the logo images before starting without them. */
const IMAGE_WAIT_MS = 2500;
/** The scene draws only while at least this share of the hero is on screen. */
const ON_SCREEN_SHARE = 0.3;

export interface HeroMountOptions {
  /** Image URLs for the product logos (transparent), in the scene's order. */
  readonly screens: readonly string[];
  /** Share of its plane's width each logo takes, and the page each logo opens, in the same order. */
  readonly fits: readonly number[];
  readonly links: readonly string[];
}

type CreateScene = typeof import('./scene.ts').createHeroScene;
interface Capture {
  readonly progress: number;
  readonly seconds: number;
}

export function mountHero(root: HTMLElement, options: HeroMountOptions): void {
  const stage = root.querySelector<HTMLElement>('[data-hero-stage]');
  if (!stage) return;
  const capture = readCapture();
  const html = document.documentElement;

  if (!capture && (!html.classList.contains(LIVE_CLASS) || !supportsWebGL())) {
    showStill(root);
    return;
  }
  root.dataset.paths = 'pending';
  if (capture) root.dataset.capture = 'on';
  else enterCopy(root);

  // After first paint: the load event, then one task later, so the copy is on screen first.
  const start = (): void => {
    setTimeout(() => {
      import('./scene.ts')
        .then((module) => runScene(root, stage, options, capture, module.createHeroScene))
        .catch((error: unknown) => {
          log.warn('scene module failed to load; still poster shown', error);
          showStill(root);
        });
    }, 0);
  };
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, { once: true });
}

/** The poster is the hero. Also the landing state after any failure. */
function showStill(root: HTMLElement): void {
  document.documentElement.classList.remove(LIVE_CLASS);
  delete root.dataset.webgl;
  root.dataset.paths = 'resolved';
}

function readCapture(): Capture | null {
  const params = new URLSearchParams(window.location.search);
  if (!params.has('hero')) return null;
  return { progress: Number(params.get('hero') ?? 1), seconds: Number(params.get('t') ?? 6) };
}

/**
 * The copy's entrance (live mode only; the stylesheet holds it hidden until this runs, with its own
 * timed fail-safe). Headline lines rise out of a mask, then the supporting copy and actions settle.
 */
function enterCopy(root: HTMLElement): void {
  const title = root.querySelector<HTMLElement>('.hero__title');
  const eyebrow = root.querySelector<HTMLElement>('.hero__eyebrow');
  const rest = root.querySelectorAll<HTMLElement>('.hero__lead, .hero__actions');
  try {
    gsap.registerPlugin(SplitText);
    if (eyebrow) gsap.to(eyebrow, { opacity: 1, duration: 0.5, ease: 'power2.out' });
    if (title) {
      SplitText.create(title, {
        type: 'lines',
        mask: 'lines',
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.lines, { yPercent: 100, duration: 0.7, ease: 'power4.out', stagger: 0.08, delay: 0.1 }),
      });
      gsap.set(title, { opacity: 1 });
    }
    gsap.fromTo(
      rest,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power4.out', stagger: 0.06, delay: 0.5 },
    );
  } catch (error) {
    // A failed entrance must never leave the copy hidden.
    gsap.set(root.querySelectorAll('.hero__copy > *'), { opacity: 1, clearProps: 'transform' });
    log.error('copy entrance failed; copy shown static', error);
  }
}

function runScene(
  root: HTMLElement,
  stage: HTMLElement,
  options: HeroMountOptions,
  capture: Capture | null,
  createHeroScene: CreateScene,
): void {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero__canvas';
  canvas.setAttribute('aria-hidden', 'true');

  // Capture draws at the full device ratio (posters); live drawing stays inside the pixel budget.
  let scale = 1;
  const measure = (): { width: number; height: number; dpr: number } => {
    const width = Math.max(1, root.clientWidth);
    const height = Math.max(1, root.clientHeight);
    const device = window.devicePixelRatio || 1;
    return { width, height, dpr: capture ? Math.min(2, device) : dprFor(width, height, device, scale) };
  };

  let scene: HeroScene;
  try {
    stage.append(canvas);
    scene = createHeroScene(canvas, { ...measure(), screens: options.screens, fits: options.fits });
  } catch (error) {
    canvas.remove();
    log.warn('WebGL unavailable; still poster shown', error);
    showStill(root);
    return;
  }

  const setProgress = (progress: number): void => scene.setProgress(progress);

  if (capture) {
    // One fixed frame, once the logo images are in.
    void scene.ready.then(() => {
      setProgress(capture.progress);
      scene.render(capture.seconds);
      root.dataset.webgl = 'on';
      root.dataset.paths = capture.progress >= 1 ? 'resolved' : 'pending';
      root.dataset.captured = 'done';
    });
    return;
  }

  let running = false;
  let onScreen = false;
  let disposed = false;
  let imagesReady = false;
  let lastSeconds = 0;
  // The hero's place in the page, read on resize only (never per frame).
  let heroTop = 0;
  let heroHeight = 1;
  const readBox = (): void => {
    const box = root.getBoundingClientRect();
    heroTop = box.top + window.scrollY;
    heroHeight = Math.max(1, box.height);
  };

  const reveal = { value: 0 };
  const move = gsap.to(reveal, {
    value: 1,
    duration: MOVE_SECONDS,
    ease: 'none', // the curve lives in layout.ts, so the poster, the tests and the scene agree
    paused: true,
    onUpdate: () => setProgress(reveal.value),
    onComplete: () => {
      root.dataset.paths = 'resolved';
    },
  });

  const tick = (seconds: number, deltaMs: number): void => {
    lastSeconds = seconds;
    scene.setScroll(Math.min(1, Math.max(0, (window.scrollY - heroTop) / heroHeight)));
    scene.render(seconds, deltaMs / 1000);
    const lowered = governor.sample(deltaMs);
    if (lowered !== null) {
      scale = lowered;
      applySize();
      log.warn(`slow frames: drawing resolution lowered to ${Math.round(lowered * 100)}%`);
    }
  };

  const update = (): void => {
    const live = onScreen && document.visibilityState === 'visible' && !disposed;
    if (live && !running) {
      running = true;
      gsap.ticker.add(tick);
    } else if (!live && running) {
      running = false;
      gsap.ticker.remove(tick);
      move.pause();
    }
    if (live && imagesReady && move.progress() < 1) move.play();
  };

  /** The logo under the pointer, once the opening move has finished and the pointer is not on the copy. */
  const logoUnder = (event: MouseEvent): number | null => {
    if (root.dataset.paths !== 'resolved') return null;
    if (event.target instanceof Element && event.target.closest('a, button')) return null;
    return scene.pick(event.clientX, event.clientY - (heroTop - window.scrollY));
  };
  const onPointer = (event: PointerEvent): void => {
    if (event.pointerType === 'touch') return;
    scene.setPointer(
      ((event.clientX / window.innerWidth) * 2 - 1),
      ((event.clientY - (heroTop - window.scrollY)) / heroHeight) * 2 - 1,
    );
    root.style.cursor = logoUnder(event) === null ? '' : 'pointer';
  };
  // A pointer shortcut only: the products section below carries the real, keyboard-reachable links.
  const onClick = (event: MouseEvent): void => {
    const index = logoUnder(event);
    const link = index === null ? undefined : options.links[index];
    if (link) window.location.assign(link);
  };
  const onLeave = (): void => scene.setPointer(0, 0);
  const observer = new IntersectionObserver(
    (entries) => {
      // Stop drawing once most of the hero has scrolled away, so scrolling the page below is free.
      onScreen = entries.some((entry) => entry.intersectionRatio >= ON_SCREEN_SHARE);
      update();
    },
    { threshold: ON_SCREEN_SHARE },
  );
  const governor = createFrameGovernor();
  function applySize(): void {
    const size = measure();
    scene.resize(size.width, size.height, size.dpr);
    // setSize clears the buffer: draw at once so a resize never shows an empty frame.
    scene.render(lastSeconds);
  }
  const resizer = new ResizeObserver(() => {
    applySize();
    readBox();
  });
  const reducedQuery = window.matchMedia(REDUCED);
  const onReducedChange = (): void => {
    if (reducedQuery.matches) teardown('reduced motion turned on');
  };

  function teardown(reason: string): void {
    if (disposed) return;
    disposed = true;
    running = false;
    gsap.ticker.remove(tick);
    move.kill();
    observer.disconnect();
    resizer.disconnect();
    document.removeEventListener('visibilitychange', update);
    reducedQuery.removeEventListener('change', onReducedChange);
    root.removeEventListener('pointermove', onPointer);
    root.removeEventListener('pointerleave', onLeave);
    root.removeEventListener('click', onClick);
    root.style.cursor = '';
    try {
      scene.dispose();
    } catch (error) {
      log.warn('dispose failed', error);
    }
    canvas.remove();
    showStill(root);
    log.warn(`scene stopped (${reason}); still poster shown`);
  }

  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    teardown('context lost');
  });
  root.addEventListener('pointermove', onPointer, { passive: true });
  root.addEventListener('pointerleave', onLeave, { passive: true });
  root.addEventListener('click', onClick);
  document.addEventListener('visibilitychange', update);
  reducedQuery.addEventListener('change', onReducedChange);
  observer.observe(root);
  resizer.observe(root);

  // The first frame is the empty start of the move. The move waits for the logo images, briefly.
  readBox();
  setProgress(0);
  scene.render(0);
  root.dataset.webgl = 'on';
  const timeout = new Promise<void>((done) => setTimeout(done, IMAGE_WAIT_MS));
  void Promise.race([scene.ready, timeout]).then(() => {
    if (disposed) return;
    imagesReady = true;
    update();
  });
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
