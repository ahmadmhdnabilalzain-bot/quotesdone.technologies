/**
 * Hero projection (src/hero/layout.ts): the label anchors must agree with where the camera puts the
 * channel ends. Checked with a real perspective camera so a framing change that breaks the labels fails here.
 */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { labelAnchors, rowY, slotRowFor, viewFor } from '../../src/hero/layout.ts';

function projectToAnchor(aspect: number, channel: number): { x: number; y: number } {
  const view = viewFor(aspect);
  const camera = new THREE.PerspectiveCamera(30, aspect, 1, 60);
  camera.position.set(0, 0, view.distance);
  camera.updateMatrixWorld();
  const point = new THREE.Vector3(view.endX, view.centreY + rowY(slotRowFor(channel)), 0);
  const ndc = point.project(camera);
  return { x: (ndc.x + 1) / 2, y: (1 - ndc.y) / 2 };
}

describe('projection agrees with the label anchors', () => {
  for (const aspect of [1.6, 1.33, 0.52]) {
    it(`matches the camera projection at aspect ${aspect}`, () => {
      const anchors = labelAnchors(viewFor(aspect));
      anchors.forEach((anchor, channel) => {
        const projected = projectToAnchor(aspect, channel);
        expect(anchor.x).toBeCloseTo(projected.x, 3);
        expect(anchor.y).toBeCloseTo(projected.y, 3);
      });
    });
  }
});
