import { describe, expect, it } from 'vitest';
import { checkStroke, resample, samplePath } from './stroke';

const line = samplePath('M20,50 L90,50');

describe('stroke paths', () => {
  it('reads relative and smooth curve commands', () => {
    const points = samplePath('M10,10c5,0,10,5,10,10s5,10,10,10');
    expect(points[0]).toEqual({ x: 10, y: 10 });
    expect(points.at(-1)).toEqual({ x: 30, y: 30 });
  });

  it('resamples evenly and keeps the ends', () => {
    const points = resample(line, 8);
    expect(points).toHaveLength(8);
    expect(points[0]).toEqual({ x: 20, y: 50 });
    expect(points[7]?.x).toBeCloseTo(90);
  });
});

describe('checking a drawn stroke', () => {
  it('accepts a slightly wobbly stroke', () => {
    expect(checkStroke(samplePath('M23,53 L55,47 L88,52'), line)).toBe('ok');
  });
  it('names a stroke drawn backwards', () => {
    expect(checkStroke(samplePath('M90,50 L20,50'), line)).toBe('reversed');
  });
  it('rejects the wrong place and the wrong shape', () => {
    expect(checkStroke(samplePath('M20,95 L90,95'), line)).toBe('position');
    expect(checkStroke(samplePath('M20,50 L55,5 L90,50'), line)).toBe('shape');
  });
});
