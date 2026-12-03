/**
 * DOM side of the product-shot reveal. Loaded only when a shot is near the viewport.
 *
 * Contract: the <picture> is the base. While the wipe prepares, the figure carries
 * `data-reveal-pending`, which hides the picture so the first frame is the empty wipe, never the
 * whole image. The canvas sits exactly over the picture's box, so nothing moves. When the wipe
 * finishes the canvas is removed and the picture is shown: the same pixels, so no visible change.
 * Any failure releases the picture immediately, so an image is never left hidden.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createLogger } from '../../../lib/log.ts';
import { REVEAL_DURATION_S, revealDecision, wipeEdge } from './logic.ts';
import { WIPE_FRAGMENT_SHADER, WIPE_VERTEX_SHADER } from './shader.ts';

const log = createLogger('media:reveal');
const PENDING = 'data-reveal-pending';
const MAX_DPR = 2;

gsap.registerPlugin(ScrollTrigger);

/** Releases the picture: removes the pending state so the plain image shows. */
export function releaseShot(figure: HTMLElement): void {
  figure.removeAttribute(PENDING);
}

function hasWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    return probe.getContext('webgl') !== null;
  } catch {
    return false;
  }
}

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('createShader failed');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(`shader compile: ${gl.getShaderInfoLog(shader) ?? 'unknown error'}`);
  }
  return shader;
}

interface Wipe {
  draw(progress: number): void;
  dispose(): void;
}

/** Builds the WebGL wipe over `host`, which must already be sized by the image. */
function createWipe(host: HTMLElement, img: HTMLImageElement, canvas: HTMLCanvasElement): Wipe {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true });
  if (!gl) throw new Error('webgl context unavailable');

  const program = gl.createProgram();
  if (!program) throw new Error('createProgram failed');
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, WIPE_VERTEX_SHADER));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, WIPE_FRAGMENT_SHADER));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('program link failed');
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  // Image textures may be any size under WebGL 1: no mipmaps, clamped edges.
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const edgeLocation = gl.getUniformLocation(program, 'u_edge');
  const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
  const width = Math.max(1, Math.round(host.clientWidth * dpr));
  const height = Math.max(1, Math.round(host.clientHeight * dpr));
  canvas.width = width;
  canvas.height = height;
  gl.viewport(0, 0, width, height);

  return {
    draw(progress: number) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(edgeLocation, wipeEdge(progress));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
  };
}

/**
 * Plays the wipe once, when the shot reaches the viewport. Safe to call once per figure; the
 * watcher guarantees that. Never throws: any failure releases the plain picture.
 */
export async function mountShotReveal(figure: HTMLElement): Promise<void> {
  const host = figure.querySelector<HTMLElement>('.shot__media');
  const img = host?.querySelector('img');
  if (!host || !img) return releaseShot(figure);

  const decision = revealDecision({
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    webgl: hasWebGL(),
  });
  if (decision !== 'reveal') return releaseShot(figure);

  try {
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.className = 'shot__canvas';
    canvas.setAttribute('aria-hidden', 'true');
    host.append(canvas);
    const wipe = createWipe(host, img, canvas);
    wipe.draw(0);

    const state = { progress: 0 };
    gsap.to(state, {
      progress: 1,
      duration: REVEAL_DURATION_S,
      ease: 'power2.inOut',
      scrollTrigger: { trigger: figure, start: 'top 85%', once: true },
      onUpdate: () => wipe.draw(state.progress),
      onComplete: () => {
        wipe.dispose();
        canvas.remove();
        releaseShot(figure);
      },
    });
    log.debug('reveal armed');
  } catch (error) {
    log.warn('reveal skipped, showing the plain picture', error);
    releaseShot(figure);
  }
}
