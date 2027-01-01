import { splitMoras } from '../domain/mora';
import { pitchName, pitchPattern } from '../domain/pitch';

/** Draws the accent of a word: a line over high beats and a hook where the pitch drops. */
export function PitchLine({ reading, accent }: { reading: string; accent: number }) {
  const moras = splitMoras(reading);
  const { moras: tones, particle } = pitchPattern(moras.length, accent);
  const after = [...tones.slice(1), particle];
  const name = pitchName(moras.length, accent);
  return (
    <span className="pitch jp" lang="ja" role="img" aria-label={`${reading}, ${name}`} title={name}>
      {moras.map((m, i) => (
        <span
          key={`${m}-${i}`}
          className={`${tones[i] === 'H' ? 'hi' : 'lo'}${tones[i] === 'H' && after[i] === 'L' ? ' drop' : ''}`}
        >
          {m}
        </span>
      ))}
    </span>
  );
}
