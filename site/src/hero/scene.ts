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
  LineSegments,
  NormalBlending,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  Vector4,
  WebGLRenderer,
} from 'three';
import { buildHeroLayout, CAMERA, PATH_SAMPLES, PLATE, PLATE_YAW, type HeroLayout, type HeroView, viewFor } from './layout.ts';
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

const MARKER_PX = 7;
/** Alpha of each layer when it is fully on (the depth falloff is in the shader). */
const CURVE_ALPHA = 0.42;
const GRID_ALPHA = 0.12;
const FRAGMENT_ALPHA = 0.4;
const SWEEP_ALPHA = 1;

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

const smooth = (a: number, b: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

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
  const textRect = new Vector4(-2, -2, -2, -2);

  // ---- Particles -------------------------------------------------------------------------------
  const aPhase = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    aPhase[4 * i] = layout.pathIndex[i]!;
    aPhase[4 * i + 1] = layout.pathT[i]!;
    aPhase[4 * i + 2] = layout.delay[i]!;
    aPhase[4 * i + 3] = layout.seed[i]!;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(layout.scatter, 3));
  geometry.setAttribute('aLattice', new Float32BufferAttribute(layout.lattice, 3));
  geometry.setAttribute('aOffset', new Float32BufferAttribute(layout.offset, 3));
  geometry.setAttribute('aPhase', new Float32BufferAttribute(aPhase, 4));
  geometry.setAttribute('aStay', new Float32BufferAttribute(Float32Array.from(layout.stay), 1));

  const cp: Vector3[] = [];
  for (const curve of layout.curves) for (const p of curve) cp.push(new Vector3(p[0], p[1], p[2]));

  const pointUniforms = {
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uPointPx: { value: 3 * options.dpr },
    uRefDepth: { value: CAMERA.distance },
    uCP: { value: cp },
    uAlphaMove: { value: 0.8 },
    uAlphaStay: { value: 0.6 },
    uColor: { value: new Vector3(...alloy) },
    uTextRect: { value: textRect },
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

  // ---- Line layers (shared shader; each has its own alpha) -------------------------------------
  const lineMaterial = (color: readonly [number, number, number], alpha: number): ShaderMaterial =>
    new ShaderMaterial({
      uniforms: {
        uColor: { value: new Vector3(...color) },
        uAlpha: { value: alpha },
        uTextRect: { value: textRect },
      },
      vertexShader: LINE_VERTEX,
      fragmentShader: LINE_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: NormalBlending,
    });

  // The lattice's grid lines: a precise structure, quiet, formed with the lattice.
  const gridGeometry = new BufferGeometry();
  gridGeometry.setAttribute('position', new Float32BufferAttribute(layout.gridLines, 3));
  const gridMaterial = lineMaterial(alloy, 0);
  const grid = new LineSegments(gridGeometry, gridMaterial);
  grid.visible = false;
  group.add(grid);

  // Stage one: disconnected fragments at random angles, gone by the time the lattice forms.
  const fragmentGeometry = new BufferGeometry();
  fragmentGeometry.setAttribute('position', new Float32BufferAttribute(layout.fragments, 3));
  const fragmentMaterial = lineMaterial(alloy, 0);
  const fragments = new LineSegments(fragmentGeometry, fragmentMaterial);
  fragments.visible = false;
  group.add(fragments);

  // The curves, drawn on from 0.7 to 1.
  const curveGeometries = layout.polylines.map((flat) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(flat, 3));
    g.setDrawRange(0, 0);
    return g;
  });
  const curveMaterials = curveGeometries.map(() => lineMaterial(alloy, CURVE_ALPHA));
  curveGeometries.forEach((g, k) => group.add(new Line(g, curveMaterials[k]!)));

  // The one accent: a Rhodamine sweep across the plate, once, for about half a second.
  const sweepHalf = PLATE.halfWidth * 1.1;
  const sweepGeometry = new BufferGeometry().setFromPoints([new Vector3(-sweepHalf, 0, 0), new Vector3(sweepHalf, 0, 0)]);
  const sweepMaterial = lineMaterial(rhodamine, 0);
  const sweep = new Line(sweepGeometry, sweepMaterial);
  // Along the plate's own x axis: the same yaw as the lattice.
  sweep.rotation.y = PLATE_YAW;
  sweep.visible = false;
  group.add(sweep);

  // Path end markers (Rhodamine).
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
    pointUniforms.uPointPx.value = 3 * dpr;
    markerMaterial.uniforms.uSize!.value = MARKER_PX * dpr;
    return view;
  };
  applyView(options.width, options.height, options.dpr);

  const setProgress = (value: number): void => {
    const progress = Math.min(1, Math.max(0, value));
    pointUniforms.uProgress.value = progress;

    // Stage one: fragments show, then fall away as the points gather (0 to 0.42).
    const fragmentAlpha = FRAGMENT_ALPHA * smooth(0, 0.12, progress) * (1 - smooth(0.22, 0.42, progress));
    fragments.visible = fragmentAlpha > 0.001;
    fragmentMaterial.uniforms.uAlpha!.value = fragmentAlpha;

    // The lattice's grid forms with the points (0.22 to 0.5) and stays as the quiet base.
    const gridAlpha = GRID_ALPHA * smooth(0.22, 0.5, progress);
    grid.visible = gridAlpha > 0.001;
    gridMaterial.uniforms.uAlpha!.value = gridAlpha;

    // Curves draw on from 0.7 to 1.
    const drawn = Math.floor((PATH_SAMPLES + 1) * easeInOut((progress - 0.7) / 0.3));
    curveGeometries.forEach((g) => g.setDrawRange(0, drawn));

    // The sweep: one pass across the plate, 0.56 to 0.68 (about half a second of the 4.2s reveal).
    const q = (progress - 0.56) / 0.12;
    if (q > 0 && q < 1) {
      sweep.visible = true;
      const zLocal = -PLATE.halfDepth + 2 * PLATE.halfDepth * q;
      // Position is in the group's frame: the yawed point on the plate's centre line.
      sweep.position.set(Math.sin(PLATE_YAW) * zLocal, 0, Math.cos(PLATE_YAW) * zLocal);
      sweepMaterial.uniforms.uAlpha!.value = SWEEP_ALPHA * Math.sin(Math.PI * q);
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
    gridGeometry.dispose();
    fragmentGeometry.dispose();
    curveGeometries.forEach((g) => g.dispose());
    curveMaterials.forEach((m) => m.dispose());
    gridMaterial.dispose();
    fragmentMaterial.dispose();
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
      textRect.set(rect.minX, rect.minY, rect.maxX, rect.maxY);
    },
    dispose,
  };
}
