/**
 * Material touches. The plates are MeshPhysicalMaterial; two small patches go on top of it:
 *  - a fresnel edge light, so silhouettes read crisply against the dark ground;
 *  - a brushed micro-relief texture (fine streaks along the plate's x) for the anodised finish.
 * Depth fog comes from scene.fog (built in).
 */
import { CanvasTexture, LinearFilter, LinearMipmapLinearFilter, MeshPhysicalMaterial, RepeatWrapping, type Color, SRGBColorSpace } from 'three';
import { mulberry32 } from './layout.ts';

/** Greyscale streak texture: mostly horizontal fine grain, tileable. */
export function brushedTexture(size = 512): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('2d context unavailable for the brushed texture');
  const rand = mulberry32(21);
  g.fillStyle = '#808080';
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 2600; i++) {
    const y = rand() * size;
    const x = rand() * size;
    const len = 40 + rand() * 260;
    const v = Math.floor(96 + rand() * 64);
    g.strokeStyle = `rgba(${v},${v},${v},${0.1 + rand() * 0.22})`;
    g.lineWidth = 0.5 + rand() * 1.1;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + len, y + (rand() - 0.5) * 1.2);
    g.stroke();
    if (x + len > size) {
      g.beginPath();
      g.moveTo(x - size, y);
      g.lineTo(x - size + len, y + (rand() - 0.5) * 1.2);
      g.stroke();
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = 4;
  texture.repeat.set(1.4, 3.2);
  return texture;
}

export interface RimOptions {
  color: Color;
  power: number;
  strength: number;
  /** Softbox falloff across the screen: specular is scaled from `low` to `high` along `angle` (radians). */
  falloff: { low: number; high: number; angle: number; extent: number };
}

/** Adds a fresnel edge light to the indirect specular of a physical material. */
export function addRimLight(material: MeshPhysicalMaterial, rim: RimOptions): void {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.rimColor = { value: rim.color };
    shader.uniforms.rimPower = { value: rim.power };
    shader.uniforms.rimStrength = { value: rim.strength };
    shader.uniforms.fallDir = { value: [Math.cos(rim.falloff.angle), Math.sin(rim.falloff.angle)] };
    shader.uniforms.fallRange = { value: [rim.falloff.low, rim.falloff.high, rim.falloff.extent] };
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 rimColor;\nuniform float rimPower;\nuniform float rimStrength;\nuniform vec2 fallDir;\nuniform vec3 fallRange;')
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        {
          float rimF = pow(1.0 - saturate(dot(normalize(normal), normalize(vViewPosition))), rimPower);
          // A telephoto lens sees a flat face reflect almost one direction, so a real softbox would give a
          // flat grey. The falloff reproduces the gradient a large soft light leaves across a glossy face.
          float along = dot(-vViewPosition.xy, fallDir) / fallRange.z;
          float soft = mix(fallRange.x, fallRange.y, smoothstep(-1.0, 1.0, along));
          reflectedLight.indirectSpecular = reflectedLight.indirectSpecular * soft + rimColor * rimF * rimStrength;
          reflectedLight.directSpecular *= soft;
        }`,
      );
  };
  material.customProgramCacheKey = () => `rim-${rim.power}-${rim.strength}-${rim.falloff.low}-${rim.falloff.high}`;
}
