import { describe, expect, it } from 'vitest';
import {
  ACCENT_PANEL,
  PANEL_CENTRES,
  PLANE,
  LANE_SPREAD,
  STREAMS_PER_PANEL,
  buildLanes,
  dollyAt,
  frontAt,
  introAt,
  logoHit,
  panelEdge,
  panelRevealAt,
  viewFor,
} from '../../src/hero/layout.ts';

describe('hero layout', () => {
  it('gives every logo the same number of streams, as one tight bundle ending at its left edge', () => {
    const lanes = buildLanes(1);
    expect(lanes).toHaveLength(PANEL_CENTRES.length * STREAMS_PER_PANEL);
    for (const lane of lanes) {
      const edge = panelEdge(lane.panel);
      expect(lane.endX).toBe(edge.x);
      const centreY = PANEL_CENTRES[lane.panel]![1];
      expect(Math.abs(lane.y - centreY)).toBeLessThanOrEqual(LANE_SPREAD / 2 + 1e-9);
    }
  });

  it('keeps every stream inside the glass plane where it crosses', () => {
    for (const lane of buildLanes(1)) {
      expect(lane.y).toBeGreaterThan(PLANE.yMin);
      expect(lane.y).toBeLessThan(PLANE.yMax);
      expect(lane.z).toBeGreaterThan(PLANE.zMin);
      expect(lane.z).toBeLessThan(PLANE.zMax);
    }
  });

  it('has exactly one accent stream, into the live product screen', () => {
    const accents = buildLanes(1).filter((lane) => lane.accent);
    expect(accents).toHaveLength(1);
    expect(accents[0]?.panel).toBe(ACCENT_PANEL);
  });

  it('is deterministic for a seed', () => {
    expect(buildLanes(7)).toEqual(buildLanes(7));
    expect(buildLanes(7)).not.toEqual(buildLanes(8));
  });

  it('puts every screen to the right of the plane', () => {
    PANEL_CENTRES.forEach((_, index) => expect(panelEdge(index).x).toBeGreaterThan(0.5));
    expect(() => panelEdge(PANEL_CENTRES.length)).toThrow(RangeError);
  });

  it('runs the opening move from nothing to every screen lit', () => {
    expect(introAt(0)).toBe(0);
    expect(introAt(1)).toBe(1);
    expect(frontAt(0)).toBe(0);
    expect(dollyAt(0)).toBe(1);
    expect(dollyAt(1)).toBe(0);
    PANEL_CENTRES.forEach((_, index) => {
      expect(panelRevealAt(index, 0)).toBe(0);
      expect(panelRevealAt(index, 1)).toBe(1);
      expect(frontAt(1)).toBeGreaterThan(panelEdge(index).x);
    });
  });

  it('lights the screens in the order the front reaches them', () => {
    const order = PANEL_CENTRES.map((_, index) => index).sort((a, b) => panelEdge(a).x - panelEdge(b).x);
    const [first, , last] = order;
    expect(panelRevealAt(first!, 0.5)).toBeGreaterThan(panelRevealAt(last!, 0.5));
  });

  it('treats only the logo itself as clickable, not the empty plane around it', () => {
    expect(logoHit(0.3, 0.5, 0.5)).toBe(true);
    expect(logoHit(0.3, 0.6, 0.5)).toBe(true);
    expect(logoHit(0.8, 0.5, 0.5)).toBe(false);
    expect(logoHit(0.3, 0.9, 0.5)).toBe(false);
    expect(logoHit(-0.1, 0.5, 0.5)).toBe(false);
  });

  it('chooses the tall framing for portrait stages and pulls back on narrow desktops', () => {
    expect(viewFor(0.5).frame).toBe('tall');
    expect(viewFor(1.6).frame).toBe('wide');
    expect(viewFor(1.3).position[2]).toBeGreaterThan(viewFor(2).position[2]);
  });
});
