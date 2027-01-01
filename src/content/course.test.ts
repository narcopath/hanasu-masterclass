import { describe, expect, it } from 'vitest';
import { href, parseHash } from '../app/router';
import { LEVEL_KEYS, asLevelKey } from '../domain/library';
import { DIALOGUES, GRAMMAR, UNITS } from '.';
import { MODULES } from './course';
import { resourceById } from './resources';

const KANA_ONLY = /^[ぁ-ゖァ-ヺー、。！？…・\s]+$/;

describe('masterclass content', () => {
  it('has unique ids and readable lines', () => {
    expect(new Set(MODULES.map((m) => m.id)).size).toBe(MODULES.length);
    for (const m of MODULES) {
      expect(new Set(m.tasks.map((t) => t.id)).size, m.id).toBe(m.tasks.length);
      for (const line of m.lines) expect(line.kana, `${m.id}: ${line.jp}`).toMatch(KANA_ONLY);
    }
  });

  it('only links to things that exist', () => {
    const known = {
      unit: UNITS.map((u) => u.id),
      lesson: GRAMMAR.map((g) => g.id),
      dialogue: DIALOGUES.map((d) => d.id),
    };
    for (const m of MODULES) {
      for (const id of m.resources) expect(resourceById(id), id).toBeDefined();
      for (const { to } of m.tasks) {
        if (!to) continue;
        expect(parseHash(href(to))).toEqual(to);
        if (to.name === 'unit' || to.name === 'lesson' || to.name === 'dialogue')
          expect(known[to.name], `${m.id}: ${to.id}`).toContain(to.id);
        if (to.name === 'deck') expect(asLevelKey(to.level)).toBeDefined();
      }
    }
  });
});

describe('library data', () => {
  const files = import.meta.glob<unknown>('../../public/data/*.json', {
    eager: true,
    import: 'default',
  });
  const read = <T>(name: string): T => files[`../../public/data/${name}.json`] as T;

  it('matches its index and has strokes for every kanji', () => {
    const index = read<Record<string, { kanji: number; words: number }>>('index');
    for (const level of LEVEL_KEYS) {
      const kanji = read<{ c: string }[]>(`kanji-${level}`);
      const words = read<{ w: string; r: string }[]>(`vocab-${level}`);
      const strokes = read<Record<string, string[]>>(`strokes-${level}`);
      expect(index[level]).toEqual({
        kanji: kanji.length,
        words: words.length,
      });
      expect(kanji.filter((k) => !strokes[k.c]).map((k) => k.c)).toEqual([]);
      expect(new Set(words.map((v) => `${v.w}|${v.r}`)).size).toBe(words.length);
    }
  });
});
