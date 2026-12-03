import { describe, expect, it } from 'vitest';
import { magneticOffset } from '../../src/motion/magnetic.ts';

const box = { left: 100, top: 100, width: 200, height: 40 }; // centre (200, 120)

describe('magneticOffset', () => {
  it('is zero at the centre', () => {
    expect(magneticOffset(box, { x: 200, y: 120 })).toEqual({ x: 0, y: 0 });
  });
  it('leans a quarter of the distance toward the pointer', () => {
    expect(magneticOffset(box, { x: 240, y: 120 })).toEqual({ x: 8, y: 0 }); // 40 * 0.25 = 10, capped at 8
    expect(magneticOffset(box, { x: 220, y: 120 })).toEqual({ x: 5, y: 0 });
  });
  it('caps each axis at 8px', () => {
    expect(magneticOffset(box, { x: 900, y: -900 })).toEqual({ x: 8, y: -8 });
  });
  it('returns zero for an empty box', () => {
    expect(magneticOffset({ left: 0, top: 0, width: 0, height: 0 }, { x: 5, y: 5 })).toEqual({ x: 0, y: 0 });
  });
});
