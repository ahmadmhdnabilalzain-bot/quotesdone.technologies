/**
 * Hero scene (three.js, WebGL2): "signal to product".
 *
 * Disordered data streams (left) pass through one glass plane and leave it ordered; each ordered
 * bundle ends at a product's own logo, floating free (no screens or frames; ledger #76). All geometry and
 * timing come from layout.ts. The page drives it: setProgress() for the one opening move, render()
 * from gsap.ticker, setPointer()/setScroll() for the small idle response.
 */
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Raycaster,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import {
  ACCENT_PANEL,
  CHAOS_REACH,
  CHAOS_START_X,
  END_TAPER,
  PANEL,
  PANEL_CENTRES,
  PLANE,
  buildLanes,
  dollyAt,
  frontAt,
  introAt,
  logoHit,
  panelRevealAt,
  viewFor,
  type HeroView,
  type Lane,
} from './layout.ts';
import { createLogger } from '../lib/log.ts';

const log = createLogger('hero:scene');

export const CARBON_HEX = '#0e1013';
export const ALLOY_HEX = '#eceae4';
export const RHODAMINE_HEX = '#e3185b';

export interface HeroSceneOptions {
  readonly width: number;
  readonly height: number;
  readonly dpr: number;
  /** Image URLs for the product logos (transparent), in panel order. */
  readonly screens: readonly string[];
  /** Share of its plane's width each logo takes, in the same order (for picking). */
  readonly fits: readonly number[];
}

export interface HeroScene {
  /** Resolves when the logo images are ready (or have failed and been left empty). */
  readonly ready: Promise<void>;
  setProgress(progress: number): void;
  setPointer(x: number, y: number): void;
  setScroll(amount: number): void;
  resize(width: number, height: number, dpr: number): HeroView;
  view(): HeroView;
  /** Which logo is under a point of the stage (CSS pixels from its top-left), or null. */
  pick(x: number, y: number): number | null;
  /** Draws one frame. `deltaSeconds` (time since the last frame) keeps the easing rate-independent. */
  render(seconds: number, deltaSeconds?: number): void;
  dispose(): void;
}

const LEFT_SAMPLES = 84;
const RIGHT_SAMPLES = 18;

const STREAM_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uFront;
  uniform float uIntro;
  uniform float uFocus;
  uniform vec2 uViewport;
  attribute float aX;
  attribute float aSide;
  attribute float aAccent;
  attribute vec2 aLane;
  attribute vec3 aEnd;
  attribute vec4 aSeed;
  varying float vAlpha;
  varying float vAccent;
  varying float vSide;

  const float REACH = ${CHAOS_REACH.toFixed(1)};
  const float START = ${CHAOS_START_X.toFixed(1)};
  const float TAU = 6.2831853;
  const float TAPER = ${END_TAPER.toFixed(2)};

  // A stream's position at world x: ordered at and after the plane, increasingly disordered before it.
  vec3 streamAt(float x) {
    float c = smoothstep(0.0, 1.0, clamp(-x / REACH, 0.0, 1.0));
    c *= c;
    vec2 drift = (aSeed.xy * 2.0 - 1.0) * vec2(2.4, 4.4) * c;
    float wy = sin(x * (0.35 + aSeed.z * 0.5) + aSeed.x * TAU + uTime * (0.22 + aSeed.w * 0.25)) * 1.05
             + sin(x * (1.1 + aSeed.w) + aSeed.y * TAU - uTime * 0.36) * 0.26;
    float wz = sin(x * (0.3 + aSeed.w * 0.45) + aSeed.z * TAU - uTime * (0.18 + aSeed.x * 0.25)) * 1.5
             + sin(x * (0.9 + aSeed.x) + aSeed.w * TAU + uTime * 0.3) * 0.34;
    // After the plane the bundle narrows towards its logo (aEnd: end x, then the logo's y and z).
    float along = smoothstep(0.0, 1.0, clamp(x / aEnd.x, 0.0, 1.0));
    vec2 lane = mix(aLane, aEnd.yz, along * (1.0 - TAPER));
    return vec3(x, lane.x + drift.x + wy * c, lane.y + drift.y + wz * c);
  }

  void main() {
    vec3 here = streamAt(aX);
    vec3 next = streamAt(aX + 0.06);
    vec4 mv = modelViewMatrix * vec4(here, 1.0);
    vec4 clip = projectionMatrix * mv;
    vec4 clipNext = projectionMatrix * modelViewMatrix * vec4(next, 1.0);
    vec2 a = clip.xy / clip.w;
    vec2 b = clipNext.xy / clipNext.w;
    vec2 dir = normalize((b - a) * uViewport + vec2(1e-5, 0.0));
    vec2 normal = vec2(-dir.y, dir.x);

    // Depth of field by hand: streams away from the focus distance get wider and fainter.
    float blur = clamp(abs(-mv.z - uFocus) / 15.0, 0.0, 1.0);
    blur *= blur;
    float widthPx = mix(1.3, 7.5, blur) * (1.0 + aAccent * 0.7);
    clip.xy += normal * aSide * widthPx / uViewport * clip.w;
    gl_Position = clip;

    float alpha = mix(0.5, 0.15, blur);
    alpha *= smoothstep(START, START + 6.0, aX);
    // A pulse travelling towards the screens.
    float phase = fract(aX * 0.07 - uTime * (0.09 + aSeed.z * 0.11) + aSeed.w);
    alpha *= 0.5 + 1.7 * pow(phase, 10.0);
    // The ordered side only exists behind the front; the front itself is bright while it moves.
    float ordered = step(0.0, aX);
    float ahead = ordered * smoothstep(uFront - 0.45, uFront, aX);
    alpha *= 1.0 - ahead;
    alpha += ordered * (1.0 - ahead) * smoothstep(uFront - 1.8, uFront, aX) * 0.55 * step(uFront, 40.0);
    // The ordered side is calmer, and each stream thins out as it reaches its logo.
    alpha *= mix(1.0, 0.72, ordered) * (1.0 - smoothstep(aEnd.x * 0.8, aEnd.x, aX) * 0.85);
    alpha *= uIntro;
    // Quiet behind the copy on the left of the frame.
    alpha *= mix(0.5, 1.0, smoothstep(-0.55, -0.05, a.x));

    vAlpha = alpha * (1.0 + aAccent * 1.4);
    vAccent = aAccent;
    vSide = aSide;
  }
`;

const STREAM_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform vec3 uAccent;
  varying float vAlpha;
  varying float vAccent;
  varying float vSide;
  void main() {
    float soft = 1.0 - smoothstep(0.35, 1.0, abs(vSide));
    gl_FragColor = vec4(mix(uColor, uAccent, vAccent), vAlpha * soft);
  }
`;

const NODE_VERTEX = /* glsl */ `
  uniform float uIntro;
  uniform float uScale;
  attribute float aAccent;
  varying float vAccent;
  void main() {
    vAccent = aAccent;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (3.0 + aAccent * 2.5) * uScale * uIntro;
  }
`;

const NODE_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uIntro;
  varying float vAccent;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float alpha = (1.0 - smoothstep(0.4, 1.0, d)) * uIntro * (0.75 + vAccent * 0.25);
    gl_FragColor = vec4(mix(uColor, uAccent, vAccent), alpha);
  }
`;

const PLANE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PLANE_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform float uIntro;
  uniform float uTime;
  varying vec2 vUv;
  void main() {
    // A veil of light with no outline: it fades to nothing towards every edge, so it never
    // reads as a panel (ledger #76). The crossing points mark where it is.
    vec2 inside = smoothstep(0.0, 0.42, min(vUv, 1.0 - vUv));
    // A slow sheen crossing the glass.
    float band = fract((vUv.x * 0.7 + vUv.y * 0.3) - uTime * 0.035);
    float sheen = smoothstep(0.0, 0.5, band) * (1.0 - smoothstep(0.5, 1.0, band));
    float alpha = inside.x * inside.y * (0.085 + sheen * 0.05);
    gl_FragColor = vec4(uColor, alpha * uIntro);
  }
`;

const SCREEN_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SCREEN_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform sampler2D uMap;
  uniform float uReveal;
  varying vec2 vUv;
  void main() {
    vec4 image = texture2D(uMap, vUv);
    // The logo appears from the side its streams arrive at. Nothing is drawn around it.
    float lit = smoothstep(0.0, 0.14, uReveal * 1.14 - vUv.x);
    gl_FragColor = vec4(image.rgb, image.a * lit);
    #include <colorspace_fragment>
  }
`;

function colourVector(hex: string): Vector3 {
  const colour = new Color(hex);
  // Stream shaders write display values directly, so keep the sRGB numbers.
  const srgb = colour.convertLinearToSRGB();
  return new Vector3(srgb.r, srgb.g, srgb.b);
}

function buildStreamGeometry(lanes: readonly Lane[]): BufferGeometry {
  const perLane = LEFT_SAMPLES + RIGHT_SAMPLES;
  const vertexCount = lanes.length * perLane * 2;
  const aX = new Float32Array(vertexCount);
  const aSide = new Float32Array(vertexCount);
  const aAccent = new Float32Array(vertexCount);
  const aLane = new Float32Array(vertexCount * 2);
  const aEnd = new Float32Array(vertexCount * 3);
  const aSeed = new Float32Array(vertexCount * 4);
  const position = new Float32Array(vertexCount * 3);
  const index: number[] = [];

  lanes.forEach((lane, laneIndex) => {
    for (let s = 0; s < perLane; s += 1) {
      const x =
        s < LEFT_SAMPLES
          ? CHAOS_START_X * (1 - s / (LEFT_SAMPLES - 1))
          : (lane.endX * (s - LEFT_SAMPLES + 1)) / RIGHT_SAMPLES;
      for (let side = 0; side < 2; side += 1) {
        const v = (laneIndex * perLane + s) * 2 + side;
        aX[v] = x;
        aSide[v] = side === 0 ? -1 : 1;
        aAccent[v] = lane.accent ? 1 : 0;
        aLane.set([lane.y, lane.z], v * 2);
        aEnd.set([lane.endX, lane.centre[0], lane.centre[1]], v * 3);
        aSeed.set(lane.seeds, v * 4);
        position.set([x, lane.y, lane.z], v * 3);
      }
      if (s < perLane - 1) {
        const base = (laneIndex * perLane + s) * 2;
        index.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(position, 3));
  geometry.setAttribute('aX', new BufferAttribute(aX, 1));
  geometry.setAttribute('aSide', new BufferAttribute(aSide, 1));
  geometry.setAttribute('aAccent', new BufferAttribute(aAccent, 1));
  geometry.setAttribute('aLane', new BufferAttribute(aLane, 2));
  geometry.setAttribute('aEnd', new BufferAttribute(aEnd, 3));
  geometry.setAttribute('aSeed', new BufferAttribute(aSeed, 4));
  geometry.setIndex(index);
  return geometry;
}

export function createHeroScene(canvas: HTMLCanvasElement, options: HeroSceneOptions): HeroScene {
  // No multisampling: on integrated graphics it costs several times the scene itself, and the
  // streams and logos already carry their own soft edges (shader falloff, texture filtering).
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(new Color(CARBON_HEX), 1);

  const scene = new Scene();
  const camera = new PerspectiveCamera(30, 1, 0.1, 120);
  const disposables: { dispose(): void }[] = [];
  const track = <T extends { dispose(): void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const alloy = colourVector(ALLOY_HEX);
  const accent = colourVector(RHODAMINE_HEX);
  const viewport = { value: new Vector3(1, 1, 0) };
  const time = { value: 0 };
  const intro = { value: 0 };
  const front = { value: 0 };
  const focus = { value: 18 };
  const pointScale = { value: 1 };

  // Streams.
  const lanes = buildLanes(1);
  const streamMaterial = track(
    new ShaderMaterial({
      vertexShader: STREAM_VERTEX,
      fragmentShader: STREAM_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      side: DoubleSide,
      uniforms: {
        uTime: time,
        uFront: front,
        uIntro: intro,
        uFocus: focus,
        uViewport: viewport,
        uColor: { value: alloy },
        uAccent: { value: accent },
      },
    }),
  );
  const streams = new Mesh(track(buildStreamGeometry(lanes)), streamMaterial);
  streams.frustumCulled = false;
  scene.add(streams);

  // Where each stream crosses the plane.
  const nodeGeometry = track(new BufferGeometry());
  nodeGeometry.setAttribute('position', new BufferAttribute(new Float32Array(lanes.flatMap((l) => [0, l.y, l.z])), 3));
  nodeGeometry.setAttribute('aAccent', new BufferAttribute(new Float32Array(lanes.map((l) => (l.accent ? 1 : 0))), 1));
  const nodes = new Points(
    nodeGeometry,
    track(
      new ShaderMaterial({
        vertexShader: NODE_VERTEX,
        fragmentShader: NODE_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { uIntro: intro, uScale: pointScale, uColor: { value: alloy }, uAccent: { value: accent } },
      }),
    ),
  );
  scene.add(nodes);

  // The resolve plane.
  const planeDepth = PLANE.zMax - PLANE.zMin;
  const planeHeight = PLANE.yMax - PLANE.yMin;
  const glass = new Mesh(
    track(new PlaneGeometry(planeDepth, planeHeight)),
    track(
      new ShaderMaterial({
        vertexShader: PLANE_VERTEX,
        fragmentShader: PLANE_FRAGMENT,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        uniforms: {
          uColor: { value: alloy },
          uIntro: intro,
          uTime: time,
        },
      }),
    ),
  );
  glass.rotation.y = Math.PI / 2;
  glass.position.set(0, (PLANE.yMin + PLANE.yMax) / 2, (PLANE.zMin + PLANE.zMax) / 2);
  scene.add(glass);

  // Product logos: each floats free where its streams end. No panel, frame or ground.
  const loader = new TextureLoader();
  const reveals: { value: number }[] = [];
  const logoGeometry = track(new PlaneGeometry(PANEL.w, PANEL.h));
  const loading: Promise<void>[] = [];
  const logos: Mesh[] = [];

  PANEL_CENTRES.forEach((centre, index) => {
    const reveal = { value: 0 };
    reveals.push(reveal);
    const source = options.screens[index];
    const map = track(new Texture());
    if (source) {
      loading.push(
        loader
          .loadAsync(source)
          .then((loaded) => {
            map.image = loaded.image as unknown;
            map.needsUpdate = true;
            loaded.dispose();
            // Upload now, so the first frame of the move does not pay for it.
            renderer.initTexture(map);
          })
          .catch((error: unknown) => log.warn(`logo ${index} failed to load; left empty`, error)),
      );
    }
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const material = track(
      new ShaderMaterial({
        vertexShader: SCREEN_VERTEX,
        fragmentShader: SCREEN_FRAGMENT,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        uniforms: { uMap: { value: map }, uReveal: reveal },
      }),
    );
    const logo = new Mesh(logoGeometry, material);
    logo.position.set(centre[0], centre[1], centre[2]);
    logo.rotation.y = PANEL.yaw;
    logo.renderOrder = 2;
    scene.add(logo);
    logos.push(logo);
  });

  let view = viewFor(options.width / options.height);
  let width = options.width;
  let height = options.height;
  const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
  let scroll = 0;
  let easedScroll = 0;
  let dolly = 1;
  /** Pointer and scroll follow at this rate per second, whatever the display's refresh rate. */
  const FOLLOW_RATE = 3.5;
  const DOLLY_DISTANCE = 1.6;
  const target = new Vector3();
  const raycaster = new Raycaster();
  const pickPoint = new Vector2();

  function applyView(): void {
    camera.fov = view.fovY;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    placeCamera(0, 0);
    const middle = PANEL_CENTRES[ACCENT_PANEL] ?? [0, 0, 0];
    focus.value = camera.position.distanceTo(new Vector3(middle[0], middle[1], middle[2]));
  }

  function placeCamera(seconds: number, deltaSeconds: number): void {
    const follow = 1 - Math.exp(-deltaSeconds * FOLLOW_RATE);
    pointer.easedX += (pointer.x - pointer.easedX) * follow;
    pointer.easedY += (pointer.y - pointer.easedY) * follow;
    easedScroll += (scroll - easedScroll) * follow;
    camera.position.set(
      view.position[0] + Math.sin(seconds * 0.12) * 0.32 + pointer.easedX * 0.7,
      view.position[1] + Math.cos(seconds * 0.1) * 0.1 - pointer.easedY * 0.32,
      view.position[2] - easedScroll * 2.2 + dolly * DOLLY_DISTANCE,
    );
    target.set(view.target[0], view.target[1], view.target[2]);
    camera.lookAt(target);
    camera.updateMatrixWorld();
  }

  function resize(nextWidth: number, nextHeight: number, dpr: number): HeroView {
    width = nextWidth;
    height = nextHeight;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    viewport.value.set(width, height, 0);
    pointScale.value = dpr;
    view = viewFor(width / height);
    applyView();
    return view;
  }
  resize(options.width, options.height, options.dpr);

  return {
    ready: Promise.all(loading).then(() => undefined),
    setProgress(progress) {
      intro.value = introAt(progress);
      dolly = dollyAt(progress);
      // After the move the front is far beyond every stream, so nothing is clipped or highlighted.
      front.value = progress >= 1 ? 100 : frontAt(progress);
      reveals.forEach((reveal, index) => {
        reveal.value = progress >= 1 ? 1 : panelRevealAt(index, progress);
      });
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    setScroll(amount) {
      scroll = amount;
    },
    resize,
    view: () => view,
    pick(x, y) {
      pickPoint.set((x / width) * 2 - 1, 1 - (y / height) * 2);
      raycaster.setFromCamera(pickPoint, camera);
      for (let index = 0; index < logos.length; index += 1) {
        const logo = logos[index];
        const uv = logo ? raycaster.intersectObject(logo, false)[0]?.uv : undefined;
        if (uv && logoHit(uv.x, uv.y, options.fits[index] ?? 0)) return index;
      }
      return null;
    },
    render(seconds, deltaSeconds = 0) {
      time.value = seconds;
      placeCamera(seconds, deltaSeconds);
      renderer.render(scene, camera);
    },
    dispose() {
      disposables.forEach((item) => item.dispose());
      renderer.dispose();
    },
  };
}
