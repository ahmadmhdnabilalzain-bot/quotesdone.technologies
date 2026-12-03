/**
 * Hero scene (three.js). A monolith of 260 machined cells on a studio environment with one shadowed
 * key light and a shadow-catching floor. Three rhodamine channels run out of its slots. The
 * caller drives it with setProgress(), setPointer() and setScroll(), and calls render() once a frame.
 * No per-frame allocation beyond the instance matrices (written in place).
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  buildCells,
  CELL,
  CHANNEL_THICKNESS,
  type Cell,
  channelDraw,
  clamp01,
  type HeroView,
  MONOLITH,
  poseAt,
  scatterScaleOf,
  scatterStart,
  slotRowFor,
  rowY,
  viewFor,
  type Vec3,
} from './layout.ts';

export interface HeroSceneOptions {
  readonly width: number;
  readonly height: number;
  readonly dpr: number;
  readonly seed: number;
}

export interface HeroScene {
  /** The current view (framing) of the scene. */
  readonly view: () => HeroView;
  /** Move progress: 0 scattered, 1 assembled with the channels drawn. */
  setProgress(progress: number): void;
  /** Pointer position in -1..1 (x right, y down), eased inside render(). */
  setPointer(x: number, y: number): void;
  /** Scroll tilt in 0..1 (how far the hero has scrolled off the top). */
  setScroll(amount: number): void;
  /** Renders one frame. `seconds` drives the idle sway only. */
  render(seconds: number): void;
  resize(width: number, height: number, dpr: number): HeroView;
  dispose(): void;
}

const IDLE_SWAY_RAD = 0.035;
const POINTER_YAW_RAD = 0.07;
const POINTER_PITCH_RAD = 0.04;
const SCROLL_TILT_RAD = 0.05;
const EASE = 0.06;

export function createHeroScene(canvas: HTMLCanvasElement, options: HeroSceneOptions): HeroScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  // Studio reflections from a generated room: no image file to download.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.9;

  const camera = new THREE.PerspectiveCamera(30, 1, 1, 60);

  const key = new THREE.DirectionalLight(0xfff3e2, 3.0);
  key.position.set(-3, 7, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -4.5;
  key.shadow.camera.right = 4.5;
  key.shadow.camera.top = 4.5;
  key.shadow.camera.bottom = -4.5;
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 30;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 6;
  scene.add(key, key.target);
  // Soft front fill: lifts the pale face without a second shadow.
  const fill = new THREE.DirectionalLight(0xe8eef6, 0.8);
  fill.position.set(6, 2, 8);
  scene.add(fill, fill.target);
  scene.add(new THREE.HemisphereLight(0xdde4ee, 0x0e1013, 0.25));

  const cells = buildCells(options.seed);
  const pale = cells.filter((c) => c.pale);
  const dark = cells.filter((c) => !c.pale);

  const box = new THREE.BoxGeometry(1, 1, 1);
  const alloyMaterial = new THREE.MeshStandardMaterial({ color: 0xeceae4, roughness: 0.62, metalness: 0 });
  const anodisedMaterial = new THREE.MeshStandardMaterial({ color: 0x2a2e35, roughness: 0.34, metalness: 0.9 });
  const channelMaterial = new THREE.MeshBasicMaterial({ color: 0xe3185b, toneMapped: false });

  const root = new THREE.Group();
  scene.add(root);

  const alloyMesh = new THREE.InstancedMesh(box, alloyMaterial, pale.length);
  const anodisedMesh = new THREE.InstancedMesh(box, anodisedMaterial, dark.length);
  for (const mesh of [alloyMesh, anodisedMesh]) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    root.add(mesh);
  }

  const channels = [0, 1, 2].map(() => {
    const mesh = new THREE.Mesh(box, channelMaterial);
    mesh.castShadow = false;
    root.add(mesh);
    return mesh;
  });

  const floorMaterial = new THREE.ShadowMaterial({ opacity: 0.3 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -MONOLITH[1] / 2 - 0.4;
  floor.receiveShadow = true;
  scene.add(floor);

  let view = viewFor(options.width / Math.max(1, options.height));
  let progress = 0;
  const pointer = { x: 0, y: 0, ex: 0, ey: 0 };
  let scroll = 0;
  let scrollEased = 0;
  const starts = new Map<number, Vec3>();
  let disposed = false;

  const matrix = new THREE.Matrix4();
  const quaternion = new THREE.Quaternion();
  const position = new THREE.Vector3();
  const scaleVec = new THREE.Vector3();
  const euler = new THREE.Euler();

  function applyView(next: HeroView): void {
    view = next;
    camera.position.set(0, 0, next.distance);
    root.position.set(next.centreX, next.centreY, 0);
    camera.aspect = next.aspect;
    camera.updateProjectionMatrix();
    // Scatter region depends on the framing, so recompute the starts.
    starts.clear();
    for (const cell of cells) starts.set(cell.id, scatterStart(cell, view));
    placeChannels();
    setProgress(progress);
  }

  function placeChannels(): void {
    const left = -MONOLITH[0] / 2;
    const length = view.endX - view.centreX - left;
    channels.forEach((mesh, i) => {
      const row = slotRowFor(i);
      const draw = channelDraw(progress);
      const drawn = Math.max(0.0001, length * draw);
      mesh.scale.set(drawn, CHANNEL_THICKNESS, CHANNEL_THICKNESS);
      mesh.position.set(left + drawn / 2, rowY(row), 0);
    });
  }

  function writeCells(list: Cell[], mesh: THREE.InstancedMesh): void {
    list.forEach((cell, index) => {
      const start = starts.get(cell.id);
      if (!start) return;
      const pose = poseAt(cell, start, scatterScaleOf(cell), progress);
      euler.set(pose.rotation[0], pose.rotation[1], pose.rotation[2]);
      quaternion.setFromEuler(euler);
      position.set(pose.position[0], pose.position[1], pose.position[2]);
      scaleVec.set(CELL.w * pose.scale[0], CELL.h * pose.scale[1], CELL.d * pose.scale[2]);
      matrix.compose(position, quaternion, scaleVec);
      mesh.setMatrixAt(index, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }

  function setProgress(value: number): void {
    progress = clamp01(value);
    writeCells(pale, alloyMesh);
    writeCells(dark, anodisedMesh);
    placeChannels();
  }

  applyView(view);

  return {
    view: () => view,
    setProgress,
    setPointer(x: number, y: number): void {
      pointer.x = Math.max(-1, Math.min(1, x));
      pointer.y = Math.max(-1, Math.min(1, y));
    },
    setScroll(amount: number): void {
      scroll = clamp01(amount);
    },
    render(seconds: number): void {
      if (disposed) return;
      pointer.ex += (pointer.x - pointer.ex) * EASE;
      pointer.ey += (pointer.y - pointer.ey) * EASE;
      scrollEased += (scroll - scrollEased) * EASE;
      root.rotation.set(
        pointer.ey * POINTER_PITCH_RAD + scrollEased * SCROLL_TILT_RAD,
        Math.sin(seconds * 0.35) * IDLE_SWAY_RAD + pointer.ex * POINTER_YAW_RAD,
        0,
      );
      renderer.render(scene, camera);
    },
    resize(width: number, height: number, dpr: number): HeroView {
      renderer.setPixelRatio(Math.min(2, Math.max(1, dpr)));
      renderer.setSize(Math.max(1, width), Math.max(1, height), false);
      applyView(viewFor(Math.max(1, width) / Math.max(1, height)));
      return view;
    },
    dispose(): void {
      if (disposed) return;
      disposed = true;
      box.dispose();
      alloyMaterial.dispose();
      anodisedMaterial.dispose();
      channelMaterial.dispose();
      floor.geometry.dispose();
      floorMaterial.dispose();
      alloyMesh.dispose();
      anodisedMesh.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

