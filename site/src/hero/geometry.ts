/**
 * Plate geometry. A plate is a filleted outline extruded with a small bevel, so every edge catches a
 * thin line of light. A channel plate adds a forked arm to the right: two rails with a slot between
 * them, open at the tip, where the light line lives.
 */
import { ExtrudeGeometry, Shape } from 'three';
import { ARM, CHANNEL_Y, PLATE, type PlateSpec } from './layout.ts';

export const BEVEL = 0.011;
const CORNER = 0.05;

type Pt = readonly [number, number];

/** Polygon outline with every corner rounded by a quadratic fillet. Counter-clockwise input. */
export function filletedShape(points: readonly Pt[], radius: number): Shape {
  const shape = new Shape();
  const n = points.length;
  const at = (i: number): Pt => points[((i % n) + n) % n] as Pt;
  const toward = (from: Pt, to: Pt, d: number): Pt => {
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const len = Math.hypot(dx, dy) || 1;
    const k = Math.min(d, len / 2) / len;
    return [from[0] + dx * k, from[1] + dy * k];
  };
  for (let i = 0; i < n; i++) {
    const prev = at(i - 1);
    const here = at(i);
    const next = at(i + 1);
    const enter = toward(here, prev, radius);
    const leave = toward(here, next, radius);
    if (i === 0) shape.moveTo(enter[0], enter[1]);
    else shape.lineTo(enter[0], enter[1]);
    shape.quadraticCurveTo(here[0], here[1], leave[0], leave[1]);
  }
  shape.closePath();
  return shape;
}

/** Outline of a plate in plate-local space (centre origin). The bevel adds BEVEL on every side. */
export function plateOutline(channel: number | null): Pt[] {
  const hw = PLATE.w / 2 - BEVEL;
  const hh = PLATE.h / 2 - BEVEL;
  if (channel === null) {
    return [
      [-hw, -hh],
      [hw, -hh],
      [hw, hh],
      [-hw, hh],
    ];
  }
  const ay = CHANNEL_Y[channel] ?? 0;
  const top = ay + ARM.h / 2 - BEVEL;
  const bottom = ay - ARM.h / 2 + BEVEL;
  const tip = PLATE.w / 2 + ARM.len - BEVEL;
  const slotX = PLATE.w / 2 + ARM.slotStart + BEVEL;
  const s = ARM.slot / 2 - BEVEL;
  return [
    [-hw, -hh],
    [hw, -hh],
    [hw, bottom],
    [tip, bottom],
    [tip, ay - s],
    [slotX, ay - s],
    [slotX, ay + s],
    [tip, ay + s],
    [tip, top],
    [hw, top],
    [hw, hh],
    [-hw, hh],
  ];
}

export function buildPlateGeometry(spec: Pick<PlateSpec, 'channel' | 'thickness'>): ExtrudeGeometry {
  const shape = filletedShape(plateOutline(spec.channel), CORNER);
  const geometry = new ExtrudeGeometry(shape, {
    depth: spec.thickness - 2 * BEVEL,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelOffset: 0,
    bevelSegments: 2,
    curveSegments: 5,
  });
  geometry.translate(0, 0, -(spec.thickness - 2 * BEVEL) / 2);
  geometry.computeVertexNormals();
  return geometry;
}
