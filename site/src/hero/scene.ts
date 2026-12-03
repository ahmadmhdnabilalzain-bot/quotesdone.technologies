/**
 * The hero scene: a slab of thin machined plates that assembles from a tumbling scatter, with three
 * hair-thin Rhodamine lines running out of it to the product labels.
 *
 * Everything that animates is a function of `setSeconds` (the intro clock, see layout.ts), so a still
 * can be rendered at any instant. Idle drift, pointer parallax and scroll tilt are layered on top and
 * can be switched off (`idle: false`) for the posters.
 */
import {
  ACESFilmicToneMapping,
  BoxGeometry,
  Color,
  Fog,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PMREMGenerator,
  Scene,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Texture,
} from 'three';
import { buildPlateGeometry } from './geometry.ts';
import {
  buildFlights,
  buildPlates,
  channelStart,
  clamp01,
  CHANNEL_PLATES,
  easeOutCubic,
  introYaw,
  labelProgress,
  lerp,
  lineProgress,
  plateAt,
  PLATE,
  projectLocal,
  solveLineLengths,
  TIMELINE,
  viewFor,
  type Anchor,
  type HeroView,
  type Variant,
} from './layout.ts';
import { addRimLight, brushedTexture } from './shaders.ts';
import { bakeEnvironment, createContactShadow, createFloor, createKeyLight, GROUND } from './studio.ts';

export interface HeroSceneOptions {
  variant: Variant;
  /** CSS size of the canvas in px and the device pixel ratio to render at (capped by the caller). */
  width: number;
  height: number;
  dpr: number;
  /** false = no idle drift: the deterministic pose used for posters and evidence frames. */
  idle?: boolean;
}

export interface HeroScene {
  view: HeroView;
  /** Intro clock in seconds (0 = scattered, TIMELINE.total = settled with lines drawn). */
  setSeconds(seconds: number): void;
  setPointer(x: number, y: number): void;
  /** 0 = hero fully in view, 1 = scrolled past. */
  setScroll(amount: number): void;
  render(timeSeconds: number): void;
  resize(width: number, height: number, dpr: number): void;
  /** Live positions of the three line ends in the figure box (0..1, y down). */
  labelPoints(): Anchor[];
  info(): { calls: number; triangles: number };
  dispose(): void;
}

const LINE_THICKNESS = 0.011;
const FLOOR_Y = -(PLATE.h / 2) - 0.03;

export function createHeroScene(canvas: HTMLCanvasElement, options: HeroSceneOptions): HeroScene {
  const view = viewFor(options.variant);
  const idle = options.idle !== false;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(options.dpr);
  renderer.setSize(options.width, options.height, false);
  renderer.setClearColor(GROUND, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;

  const scene = new Scene();
  scene.fog = new Fog(GROUND, view.distance - 1.5, view.distance + 9);
  const pmrem = new PMREMGenerator(renderer);
  const envTexture: Texture = bakeEnvironment(renderer, pmrem);
  scene.environment = envTexture;
  scene.environmentIntensity = 1;

  const camera = new PerspectiveCamera(view.fov, options.width / options.height, 1, 60);
  camera.position.set(0, 0, view.distance);

  const key = createKeyLight();
  scene.add(key, key.target);
  const floor = createFloor(FLOOR_Y);
  floor.mesh.position.x = view.offsetX;
  scene.add(floor.mesh);
  const contact = createContactShadow(FLOOR_Y + 0.004, 5.2, 3.8);
  scene.add(contact.mesh);

  // ---- materials
  const relief = brushedTexture();
  const dark = new MeshPhysicalMaterial({
    color: '#23282f',
    metalness: 0.35,
    roughness: 0.26,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    bumpMap: relief,
    bumpScale: 0.35,
    envMapIntensity: 1.25,
  });
  const pale = new MeshPhysicalMaterial({
    color: '#bcb8ae',
    metalness: 0.3,
    roughness: 0.4,
    clearcoat: 0.25,
    clearcoatRoughness: 0.35,
    bumpMap: relief,
    bumpScale: 0.25,
    envMapIntensity: 1.1,
  });
  addRimLight(dark, { color: new Color('#aeb8c6'), power: 3.2, strength: 0.3, falloff: { low: 0.12, high: 3.0, angle: 2.2, extent: 2.6 } });
  addRimLight(pale, { color: new Color('#ffffff'), power: 3.5, strength: 0.1, falloff: { low: 0.6, high: 1.3, angle: 2.35, extent: 3.2 } });
  const lineMaterial = new MeshBasicMaterial({ color: '#e3185b', toneMapped: false, fog: false });

  // ---- the slab
  const group = new Group();
  scene.add(group);
  const plates = buildPlates();
  const flights = buildFlights(plates, view);
  const geometries = new Map<string, BufferGeometry>();
  const meshes = plates.map((spec) => {
    const keyName = `${spec.channel ?? 'x'}-${spec.thickness}`;
    let geometry = geometries.get(keyName);
    if (!geometry) {
      geometry = buildPlateGeometry(spec);
      geometries.set(keyName, geometry);
    }
    const mesh = new Mesh(geometry, spec.tone === 'pale' ? pale : dark);
    mesh.castShadow = true;
    mesh.receiveShadow = false;
    group.add(mesh);
    return mesh;
  });

  // ---- the three light lines (origin at the slot, scaled along x as they draw)
  const lengths = solveLineLengths(view, plates);
  const lineGeometry = new BoxGeometry(1, LINE_THICKNESS, LINE_THICKNESS);
  lineGeometry.translate(0.5, 0, 0);
  const beadGeometry = new BoxGeometry(0.04, 0.04, 0.04);
  const lines = CHANNEL_PLATES.map((_, channel) => {
    const [x0, y, z] = channelStart(plates, channel);
    const x = x0 + 0.02;
    const line = new Mesh(lineGeometry, lineMaterial);
    line.position.set(x, y, z);
    line.scale.x = 0.0001;
    const bead = new Mesh(beadGeometry, lineMaterial);
    bead.position.set(x + (lengths[channel] ?? 1), y, z);
    bead.visible = false;
    group.add(line, bead);
    return { line, bead, length: lengths[channel] ?? 1 };
  });

  // ---- state
  let seconds = 0;
  let scroll = 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let width = options.width;
  let height = options.height;

  function applyIntro(): void {
    plates.forEach((spec, i) => {
      const pose = plateAt(spec, flights[i]!, seconds);
      const mesh = meshes[i]!;
      mesh.position.set(pose.pos[0], pose.pos[1], pose.pos[2]);
      mesh.rotation.set(pose.rot[0], pose.rot[1], pose.rot[2]);
    });
    lines.forEach((entry, channel) => {
      const drawn = lineProgress(channel, seconds);
      entry.line.scale.x = Math.max(0.0001, drawn * entry.length);
      entry.line.visible = drawn > 0.001;
      entry.bead.visible = drawn > 0.985;
    });
    const settle = easeOutCubic(clamp01(seconds / TIMELINE.assembleEnd));
    (floor.mesh.material as MeshPhysicalMaterial).opacity = settle;
    (contact.mesh.material as MeshBasicMaterial).opacity = 0.95 * settle;
  }

  function applyView(time: number): void {
    const drift = idle ? Math.sin(time * 0.38) : 0;
    const drift2 = idle ? Math.sin(time * 0.27 + 1.3) : 0;
    pointer.sx = lerp(pointer.sx, pointer.x, 0.06);
    pointer.sy = lerp(pointer.sy, pointer.y, 0.06);
    group.rotation.order = 'YXZ';
    group.rotation.y = view.yaw + introYaw(seconds) + drift * 0.035 + pointer.sx * 0.085 + scroll * 0.4;
    group.rotation.x = view.pitch + drift2 * 0.014 - pointer.sy * 0.045;
    group.position.set(view.offsetX, view.offsetY + (idle ? Math.sin(time * 0.5) * 0.03 : 0) + scroll * 0.55, 0);
    contact.mesh.position.x = group.position.x;
    contact.mesh.rotation.set(-Math.PI / 2, group.rotation.y, 0, 'YXZ');
    camera.updateMatrixWorld();
    group.updateMatrixWorld(true);
  }

  const scratch = new Vector3();
  function labelPoints(): Anchor[] {
    return lines.map((entry) => {
      scratch.copy(entry.bead.position).applyMatrix4(group.matrixWorld).project(camera);
      return { x: (scratch.x + 1) / 2, y: (1 - scratch.y) / 2 };
    });
  }

  applyIntro();
  applyView(0);

  return {
    view,
    setSeconds(next) {
      seconds = next;
      applyIntro();
    },
    setPointer(x, y) {
      pointer.x = x;
      pointer.y = y;
    },
    setScroll(amount) {
      scroll = clamp01(amount);
    },
    render(time) {
      applyView(time);
      renderer.render(scene, camera);
    },
    resize(w, h, dpr) {
      width = Math.max(1, w);
      height = Math.max(1, h);
      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    },
    labelPoints,
    info() {
      return { calls: renderer.info.render.calls, triangles: renderer.info.render.triangles };
    },
    dispose() {
      geometries.forEach((g) => g.dispose());
      lineGeometry.dispose();
      beadGeometry.dispose();
      dark.dispose();
      pale.dispose();
      lineMaterial.dispose();
      relief.dispose();
      floor.dispose();
      contact.dispose();
      key.shadow.map?.dispose();
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

// Re-exported so the capture tool and tests share one source for what the label for a channel is.
export { labelProgress, projectLocal };
