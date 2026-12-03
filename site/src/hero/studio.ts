/**
 * The photographic studio around the object, built in code (no HDR files; the network is restricted
 * and a download would cost the first paint anyway):
 *  - an environment scene of a dark dome with three softboxes, baked once with PMREMGenerator. The
 *    softboxes are placed where the plates' faces reflect them: a broad key at front-left for the sheen on
 *    the big face, a tall strip at right-rear for the glints down the stacked edges, a long top box for
 *    the top edges.
 *  - a key spot light that casts the soft shadow onto
 *  - a floor that fades out radially into the page background.
 */
import {
  BackSide,
  CanvasTexture,
  Color,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SpotLight,
  type PMREMGenerator,
  type Texture,
  type WebGLRenderer,
  PCFSoftShadowMap,
} from 'three';

export const GROUND = new Color('#0e1013');

function softbox(w: number, h: number, intensity: number, tint: string, at: [number, number, number]): Mesh {
  const color = new Color(tint).multiplyScalar(intensity);
  const mesh = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color, side: DoubleSide }));
  mesh.position.set(...at);
  mesh.lookAt(0, 0, 0);
  return mesh;
}

/** Bakes the studio into a prefiltered environment texture. Dispose the result with the scene. */
export function bakeEnvironment(renderer: WebGLRenderer, pmrem: PMREMGenerator): Texture {
  const env = new Scene();
  const dome = new Mesh(
    new SphereGeometry(60, 32, 16),
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      uniforms: {},
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader:
        'varying vec3 vDir; void main(){ float h = vDir.y * 0.5 + 0.5; vec3 c = mix(vec3(0.004,0.005,0.007), vec3(0.05,0.055,0.065), smoothstep(0.35, 1.0, h)); gl_FragColor = vec4(c,1.0); }',
    }),
  );
  env.add(dome);
  env.add(softbox(30, 22, 15, '#f4efe6', [-30, 14, 10])); // key: broad, slightly warm, front-left
  env.add(softbox(7, 44, 16, '#e8eef6', [24, 6, -22])); //   edge strip: tall, slightly cool, right-rear
  env.add(softbox(36, 8, 4.2, '#f2f0ec', [4, 34, -2])); //  top: long, behind the zenith
  env.add(softbox(14, 10, 1.1, '#ffffff', [18, -6, 26])); // faint fill, low right-front
  const target = pmrem.fromScene(env, 0.025);
  env.traverse((o) => {
    if (o instanceof Mesh) {
      o.geometry.dispose();
      (o.material as MeshBasicMaterial | ShaderMaterial).dispose();
    }
  });
  void renderer;
  return target.texture;
}

export function createKeyLight(): SpotLight {
  const light = new SpotLight('#fff3e4', 900, 0, 0.5, 0.85, 2);
  light.position.set(-8.5, 9.5, 5);
  light.target.position.set(-0.6, -1.2, 0);
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  light.shadow.camera.near = 4;
  light.shadow.camera.far = 30;
  light.shadow.bias = -0.0004;
  light.shadow.normalBias = 0.012;
  light.shadow.radius = 7;
  light.shadow.blurSamples = 16;
  return light;
}

export function enableSoftShadows(renderer: WebGLRenderer): void {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
}

/** A soft contact shadow right under the slab: it keeps the object grounded where the shadow map is faint. */
export function createContactShadow(y: number, w: number, d: number): { mesh: Mesh; dispose: () => void } {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('2d context unavailable for the contact shadow');
  g.fillStyle = '#000000';
  g.fillRect(0, 0, size, size);
  g.filter = 'blur(22px)';
  g.fillStyle = '#ffffff';
  g.fillRect(size * 0.22, size * 0.26, size * 0.56, size * 0.48);
  const alpha = new CanvasTexture(canvas);
  const material = new MeshBasicMaterial({ color: '#000000', alphaMap: alpha, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const mesh = new Mesh(new PlaneGeometry(w, d), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.renderOrder = -1;
  return {
    mesh,
    dispose: () => {
      mesh.geometry.dispose();
      material.dispose();
      alpha.dispose();
    },
  };
}

/** A floor that catches the key light and the shadow, and dissolves radially into the ground. */
export function createFloor(y: number): { mesh: Mesh; dispose: () => void } {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('2d context unavailable for the floor');
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  // alphaMap reads the green channel, so the fade is drawn as luminance (white to black), opaque.
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.2, '#9a9a9a');
  grad.addColorStop(0.55, '#202020');
  grad.addColorStop(1, '#000000');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const alpha = new CanvasTexture(canvas);
  const material = new MeshStandardMaterial({
    color: '#1d2127',
    roughness: 0.62,
    metalness: 0,
    alphaMap: alpha,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new Mesh(new PlaneGeometry(7.5, 7.5), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.receiveShadow = true;
  return {
    mesh,
    dispose: () => {
      mesh.geometry.dispose();
      material.dispose();
      alpha.dispose();
    },
  };
}
