import { describe, expect, it } from 'vitest';
import { pitchPattern } from './pitch';

const word = (count: number, accent: number) => {
  const p = pitchPattern(count, accent);
  return `${p.moras.join('')}-${p.particle}`;
};

describe('pitch accent', () => {
  it('separates the three words read はし', () => {
    expect(word(2, 1)).toBe('HL-L'); // 箸
    expect(word(2, 2)).toBe('LH-L'); // 橋
    expect(word(2, 0)).toBe('LH-H'); // 端
  });
  it('drops in the middle of longer words', () => {
    expect(word(3, 2)).toBe('LHL-L');
  });
});
