/**
 * The DOM labels and the SVG poster use layout.ts's projection; the canvas uses a three.js camera
 * with the same rotation, scale and view offset (scene.ts). They must agree at every aspect.
 */
import { describe, expect, it } from 'vitest';
import { Group, PerspectiveCamera, Vector3 } from 'three';
import { CAMERA, endpointsOf, projectPoint, viewFor } from '../../src/hero/layout.ts';

function threeProjection(aspect: number, point: readonly [number, number, number]): [number, number] {
  const view = viewFor(aspect);
  const group = new Group();
  group.rotation.x = CAMERA.elevation;
  group.scale.setScalar(view.scale);
  const camera = new PerspectiveCamera(CAMERA.fovYDeg, view.aspect, 0.1, 100);
  camera.position.set(0, 0, CAMERA.distance);
  const fullWidth = 1000;
  const fullHeight = fullWidth / view.aspect;
  camera.setViewOffset(fullWidth, fullHeight, (-view.shiftX * fullWidth) / 2, (view.shiftY * fullHeight) / 2, fullWidth, fullHeight);
  camera.updateProjectionMatrix();
  group.updateMatrixWorld(true);
  camera.updateMatrixWorld(true);
  const v = new Vector3(...point).applyMatrix4(group.matrixWorld).project(camera);
  return [(v.x + 1) / 2, (1 - v.y) / 2];
}

describe('hero projection', () => {
  for (const aspect of [1.6, 1.78, 0.46]) {
    it(`matches a three.js camera at aspect ${aspect}`, () => {
      const view = viewFor(aspect);
      for (const p of [...endpointsOf(), [0, 0, 0], [-2.2, 0, 1.35], [1.5, 0.4, -0.7]] as const) {
        const [x, y] = projectPoint(view, p);
        const [tx, ty] = threeProjection(aspect, p);
        expect(x).toBeCloseTo(tx, 6);
        expect(y).toBeCloseTo(ty, 6);
      }
    });
  }

  it('places the composition right of centre on wide screens and in the upper part on phones', () => {
    expect(viewFor(1.6).originX).toBeGreaterThan(0.55);
    expect(viewFor(0.46).originY).toBeLessThan(0.3);
    expect(viewFor(0.46).frame).toBe('tall');
    expect(viewFor(1.6).frame).toBe('wide');
  });
});
