/**
 * GLSL for the hero scene (scene.ts). Colours are passed as plain sRGB numbers: a ShaderMaterial
 * output is not colour managed, so the brand values reach the screen exactly.
 */

/** "#rrggbb" to sRGB 0..1 components (no colour-space conversion). */
export function hexToRgb(hex: string): [number, number, number] {
  const v = Number.parseInt(hex.replace('#', ''), 16);
  return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
}

export const ALLOY_HEX = '#eceae4';
export const RHODAMINE_HEX = '#e3185b';
export const CARBON_HEX = '#0e1013';

/**
 * Soft mask of the text block, in normalised device coordinates. Particles and lines are dimmed
 * under the copy so the headline stays readable on every frame.
 */
const TEXT_MASK = /* glsl */ `
uniform vec4 uTextRect;
float textMask(vec2 ndc) {
  float x = smoothstep(uTextRect.x - 0.08, uTextRect.x + 0.02, ndc.x)
          * (1.0 - smoothstep(uTextRect.z - 0.02, uTextRect.z + 0.08, ndc.x));
  float y = smoothstep(uTextRect.y - 0.08, uTextRect.y + 0.02, ndc.y)
          * (1.0 - smoothstep(uTextRect.w - 0.02, uTextRect.w + 0.08, ndc.y));
  return x * y;
}
`;

export const POINTS_VERTEX = /* glsl */ `
uniform float uProgress;
uniform float uTime;
uniform float uScale;
uniform vec3 uCP[12];
uniform float uAlphaMove;
uniform float uAlphaStay;
attribute vec3 aLattice;
attribute vec4 aPhase; // x: path index, y: t on path, z: stagger delay, w: random seed
attribute float aStay;
varying float vAlpha;
${TEXT_MASK}

float easeInOut(float x) {
  return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) * 0.5;
}

vec3 bezier(float k, float t) {
  int b = int(k + 0.5) * 4;
  float u = 1.0 - t;
  return u * u * u * uCP[b] + 3.0 * u * u * t * uCP[b + 1]
       + 3.0 * u * t * t * uCP[b + 2] + t * t * t * uCP[b + 3];
}

void main() {
  float p = uProgress;
  float delay = aPhase.z;
  float seed = aPhase.w;
  // 0 to 0.22: fade in. 0.25 to 0.6: scatter to lattice. 0.7 to 1: lattice to paths.
  float fadeIn = smoothstep(0.0, 0.22, p);
  float m0 = 0.25 + delay * 0.1;
  float m = easeInOut(clamp((p - m0) / (0.6 - m0), 0.0, 1.0));
  float f0 = 0.7 + delay * 0.12;
  float f = easeInOut(clamp((p - f0) / (1.0 - f0), 0.0, 1.0)) * (1.0 - aStay);
  vec3 drift = vec3(sin(uTime * 0.23 + seed * 6.2832), cos(uTime * 0.19 + seed * 3.7), sin(uTime * 0.13 + seed * 9.1)) * 0.06;
  vec3 scattered = position + drift * (1.0 - m);
  vec3 base = mix(scattered, aLattice, m);
  // After 0.96 the particles creep slowly along their own path (the idle state).
  float idle = smoothstep(0.96, 1.0, p);
  float t = clamp(aPhase.y + idle * 0.004 * sin(uTime * 0.6 + seed * 6.2832), 0.0, 1.0);
  vec3 pos = mix(base, bezier(aPhase.x, t), f);

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vec4 clip = projectionMatrix * mv;
  gl_Position = clip;
  gl_PointSize = uScale / -mv.z;
  float a = mix(uAlphaMove, uAlphaStay, aStay);
  vAlpha = a * fadeIn * (1.0 - 0.8 * textMask(clip.xy / clip.w));
}
`;

export const POINTS_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
varying float vAlpha;
void main() {
  float r = length(gl_PointCoord - vec2(0.5));
  float a = smoothstep(0.5, 0.08, r);
  gl_FragColor = vec4(uColor, a * vAlpha);
}
`;

export const LINE_VERTEX = /* glsl */ `
varying float vMask;
${TEXT_MASK}
void main() {
  vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vMask = 1.0 - 0.8 * textMask(clip.xy / clip.w);
  gl_Position = clip;
}
`;

export const LINE_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform float uAlpha;
varying float vMask;
void main() {
  gl_FragColor = vec4(uColor, uAlpha * vMask);
}
`;

export const MARKER_VERTEX = /* glsl */ `
uniform float uSize;
void main() {
  gl_PointSize = uSize;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const MARKER_FRAGMENT = /* glsl */ `
uniform vec3 uColor;
uniform float uAlpha;
void main() {
  float r = length(gl_PointCoord - vec2(0.5));
  float a = smoothstep(0.5, 0.3, r);
  gl_FragColor = vec4(uColor, a * uAlpha);
}
`;
