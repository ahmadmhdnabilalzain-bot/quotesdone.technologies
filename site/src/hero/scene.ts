/**
 * The hero scene (three.js). Loaded by mount.ts with a dynamic import, so three.js never sits on
 * the first-paint path. It owns one WebGLRenderer and disposes all of it on teardown.
 *
 * Geometry, framing and labels come from layout.ts (pure). This file only turns them into GPU
 * objects and draws one frame per call to render(); the caller decides when (gsap.ticker).
 */
import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  Line,
  NormalBlending,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  Vector4,
  WebGLRenderer,
} from 'three';
import { buildHeroLayout, CAMERA, PATH_SAMPLES, PLATE, type HeroLayout, type HeroView, viewFor } from './layout.ts';
import {
  ALLOY_HEX,
  CARBON_HEX,
  hexToRgb,
  LINE_FRAGMENT,
  LINE_VERTEX,
  MARKER_FRAGMENT,
  MARKER_VERTEX,
  POINTS_FRAGMENT,
  POINTS_VERTEX,
  RHODAMINE_HEX,
} from './shaders.ts';

/** Device pixels per world unit at depth 1, before the device pixel ratio. Tuned by eye. */
const POINT_SCALE = 40;
const MARKER_PX = 7;
const CURVE_ALPHA = 0.32;

export interface HeroSceneOptions {
  readonly width: number;
  readonly height: number;
  readonly dpr: number;
  readonly count: number;
  readonly seed: number;
}

/** Text block rectangle in normalised device coordinates (x right, y up). */
export interface NdcRect {
  readonly minX: number;
  readonly minY: number;
  readonly maxX: number;
  readonly maxY: number;
}

export interface HeroScene {
  readonly layout: HeroLayout;
  /** 0..1, the reveal progress. Cheap: only uniforms and draw ranges change. */
  setProgress(progress: number): void;
  /** Renders one frame. `seconds` drives the slow drift and idle motion. */
  render(seconds: number): void;
  resize(width: number, height: number, dpr: number): HeroView;
  setTextRect(rect: NdcRect): void;
  dispose(): void;
}

function easeInOut(x: number): number {
  const t = Math.min(1, Math.max(0, x));
  return t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
}

export function createHeroScene(canvas: HTMLCanvasElement, options: HeroSceneOptions): HeroScene {
  const layout = buildHeroLayout({ seed: options.seed, count: options.count });
  const n = layout.count;

  // alpha: false. The canvas is opaque Carbon, which is also the page ground. Additive points
  // need an opaque destination to read correctly.
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(CARBON_HEX, 1);

  const scene = new Scene();
  const group = new Group();
  group.rotation.x = CAMERA.elevation;
  scene.add(group);
  const camera = new PerspectiveCamera(CAMERA.fovYDeg, 1, 0.1, 100);
  camera.position.set(0, 0, CAMERA.distance);

  const alloy = hexToRgb(ALLOY_HEX);
  const rhodamine = hexToRgb(RHODAMINE_HEX);

  // ---- Particles -------------------------------------------------------------------------------
  const aPhase = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    aPhase[4 * i] = layout.pathIndex[i]!;
    aPhase[4 * i + 1] = layout.pathT[i]!;
    aPhase[4 * i + 2] = layout.delay[i]!;
    aPhase[4 * i + 3] = layout.seed[i]!;
  }
  const stayFloat = Float32Array.from(layout.stay);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(layout.scatter, 3));
  geometry.setAttribute('aLattice', new Float32BufferAttribute(layout.lattice, 3));
  geometry.setAttribute('aPhase', new Float32BufferAttribute(aPhase, 4));
  geometry.setAttribute('aStay', new Float32BufferAttribute(stayFloat, 1));

  const cp: Vector3[] = [];
  for (const curve of layout.curves) for (const p of curve) cp.push(new Vector3(p[0], p[1], p[2]));

  const pointUniforms = {
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uScale: { value: POINT_SCALE * options.dpr },
    uCP: { value: cp },
    uAlphaMove: { value: 0.6 },
    uAlphaStay: { value: 0.42 },
    uColor: { value: new Vector3(...alloy) },
    uTextRect: { value: new Vector4(-2, -2, -2, -2) },
  };
  const pointMaterial = new ShaderMaterial({
    uniforms: pointUniforms,
    vertexShader: POINTS_VERTEX,
    fragmentShader: POINTS_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
  });
  const points = new Points(geometry, pointMaterial);
  points.frustumCulled = false;
  group.add(points);

  // ---- Curves: thin Alloy lines drawn on by drawRange ------------------------------------------
  const curveGeometries = layout.polylines.map((flat) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(flat, 3));
    g.setDrawRange(0, 0);
    return g;
  });
  const lineMaterials: ShaderMaterial[] = [];
  curveGeometries.forEach((g) => {
    const material = new ShaderMaterial({
      uniforms: {
        uColor: { value: new Vector3(...alloy) },
        uAlpha: { value: CURVE_ALPHA },
        uTextRect: pointUniforms.uTextRect,
      },
      vertexShader: LINE_VERTEX,
      fragmentShader: LINE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: NormalBlending,
    });
    lineMaterials.push(material);
    group.add(new Line(g, material));
  });

  // ---- The one accent: a Rhodamine sweep across the plate, once, as it forms -------------------
  const sweepHalf = PLATE.halfWidth * 1.15;
  const sweepGeometry = new BufferGeometry().setFromPoints([new Vector3(-sweepHalf, 0, 0), new Vector3(sweepHalf, 0, 0)]);
  const sweepMaterial = new ShaderMaterial({
    uniforms: {
      uColor: { value: new Vector3(...rhodamine) },
      uAlpha: { value: 0 },
      uTextRect: pointUniforms.uTextRect,
    },
    vertexShader: LINE_VERTEX,
    fragmentShader: LINE_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
  });
  const sweep = new Line(sweepGeometry, sweepMaterial);
  sweep.visible = false;
  group.add(sweep);

  // ---- Path end markers (Rhodamine) ------------------------------------------------------------
  const markerGeometry = new BufferGeometry().setFromPoints(layout.endpoints.map((p) => new Vector3(p[0], p[1], p[2])));
  const markerMaterial = new ShaderMaterial({
    uniforms: {
      uColor: { value: new Vector3(...rhodamine) },
      uAlpha: { value: 0 },
      uSize: { value: MARKER_PX * options.dpr },
    },
    vertexShader: MARKER_VERTEX,
    fragmentShader: MARKER_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: NormalBlending,
  });
  const markers = new Points(markerGeometry, markerMaterial);
  markers.frustumCulled = false;
  markers.visible = false;
  group.add(markers);

  // ---- Framing ---------------------------------------------------------------------------------
  const applyView = (width: number, height: number, dpr: number): HeroView => {
    const view = viewFor(width / height);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = view.aspect;
    // Off-axis shift in pixels of a 1000-unit-wide virtual image (see layout.ts projectPoint).
    const fullWidth = 1000;
    const fullHeight = fullWidth / view.aspect;
    camera.setViewOffset(fullWidth, fullHeight, (-view.shiftX * fullWidth) / 2, (view.shiftY * fullHeight) / 2, fullWidth, fullHeight);
    camera.updateProjectionMatrix();
    group.scale.setScalar(view.scale);
    pointUniforms.uScale.value = POINT_SCALE * dpr;
    markerMaterial.uniforms.uSize!.value = MARKER_PX * dpr;
    return view;
  };
  applyView(options.width, options.height, options.dpr);

  let progress = 0;

  const setProgress = (value: number): void => {
    progress = Math.min(1, Math.max(0, value));
    pointUniforms.uProgress.value = progress;

    // Curves draw on from 0.7 to 1.
    const drawn = Math.floor((PATH_SAMPLES + 1) * easeInOut((progress - 0.7) / 0.3));
    curveGeometries.forEach((g) => {
      g.setDrawRange(0, drawn);
    });

    // The sweep: one pass across the plate between 0.6 and 0.7.
    const q = (progress - 0.6) / 0.1;
    if (q > 0 && q < 1) {
      sweep.visible = true;
      sweep.position.z = -PLATE.halfDepth + 2 * PLATE.halfDepth * q;
      sweepMaterial.uniforms.uAlpha!.value = 0.85 * Math.sin(Math.PI * q);
    } else {
      sweep.visible = false;
    }

    // End markers appear as the paths land.
    const markerAlpha = easeInOut((progress - 0.82) / 0.18) * 0.95;
    markers.visible = markerAlpha > 0.001;
    markerMaterial.uniforms.uAlpha!.value = markerAlpha;
  };

  const render = (seconds: number): void => {
    pointUniforms.uTime.value = seconds;
    renderer.render(scene, camera);
  };

  const dispose = (): void => {
    geometry.dispose();
    curveGeometries.forEach((g) => g.dispose());
    lineMaterials.forEach((m) => m.dispose());
    sweepGeometry.dispose();
    sweepMaterial.dispose();
    markerGeometry.dispose();
    markerMaterial.dispose();
    pointMaterial.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  };

  setProgress(0);
  return {
    layout,
    setProgress,
    render,
    resize(width, height, dpr) {
      return applyView(width, height, dpr);
    },
    setTextRect(rect) {
      pointUniforms.uTextRect.value = new Vector4(rect.minX, rect.minY, rect.maxX, rect.maxY);
    },
    dispose,
  };
}

