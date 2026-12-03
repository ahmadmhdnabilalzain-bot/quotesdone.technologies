/**
 * Hand-written GLSL (WebGL 1) for the product-shot wipe. One full-screen quad, one texture.
 *
 * - The wipe edge sweeps left to right with a slight diagonal (see logic.ts for the geometry).
 * - Only the band at the edge is displaced, by a small horizontal offset, so the edge looks
 *   like it is pushed by the moving image rather than cut.
 * - Output is premultiplied, so a transparent area lets the frame show through.
 */
export const WIPE_VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

export const WIPE_FRAGMENT_SHADER = `
precision mediump float;
uniform sampler2D u_image;
uniform float u_edge;
varying vec2 v_uv;

void main() {
  float d = v_uv.x + (v_uv.y - 0.5) * 0.15;
  float revealed = 1.0 - smoothstep(u_edge - 0.08, u_edge, d);
  float band = smoothstep(u_edge - 0.08, u_edge, d) * (1.0 - smoothstep(u_edge, u_edge + 0.04, d));
  vec2 uv = vec2(v_uv.x + band * 0.025, 1.0 - v_uv.y);
  vec4 color = texture2D(u_image, uv);
  float alpha = revealed * color.a;
  gl_FragColor = vec4(color.rgb * alpha, alpha);
}
`;
