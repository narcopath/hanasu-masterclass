/** Tokyo-standard pitch accent from a mora count and an accent number. */
export type Pitch = 'H' | 'L';

export interface PitchPattern {
  moras: Pitch[];
  /** Pitch of a particle that follows the word; this is what separates flat from final accent. */
  particle: Pitch;
}

/** `accent` is the mora after which the pitch drops; 0 means it never drops. */
export function pitchPattern(count: number, accent: number): PitchPattern {
  const moras = Array.from({ length: count }, (_, i): Pitch => {
    if (accent === 1) return i === 0 ? 'H' : 'L';
    if (i === 0) return 'L';
    return accent === 0 || i < accent ? 'H' : 'L';
  });
  return { moras, particle: accent === 0 ? 'H' : 'L' };
}

export function pitchName(count: number, accent: number): string {
  if (accent === 0) return 'heiban (flat)';
  if (accent === 1) return 'atamadaka (drops after the first beat)';
  return accent === count ? 'odaka (drops after the word)' : 'nakadaka (drops mid-word)';
}
