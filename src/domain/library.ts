/** The full JLPT library: data shapes and how entries become review items. */
import { toRomaji } from './romaji';
import type { Level, StudyItem } from './types';

export const LEVEL_KEYS = ['n5', 'n4', 'n3', 'n2', 'n1'] as const;
export type LevelKey = (typeof LEVEL_KEYS)[number];

export const levelOf = (key: LevelKey): Level => key.toUpperCase() as Level;
export const asLevelKey = (value: string): LevelKey | undefined =>
  LEVEL_KEYS.find((k) => k === value);

export interface LibKanji {
  c: string;
  m: string[];
  on: string[];
  kun: string[];
  s: number;
  g: number | null;
  f: number | null;
  /** Example words: written form, reading, meaning. */
  w: [string, string, string][];
}

export interface LibWord {
  w: string;
  r: string;
  m: string;
  /** Accent numbers, most common first. */
  p?: number[];
  /** Example sentence: Japanese, English. */
  x?: [string, string];
}

export const kanjiId = (level: LevelKey, k: LibKanji): string => `lk:${level}:${k.c}`;
export const wordId = (level: LevelKey, v: LibWord): string => `lv:${level}:${v.w}|${v.r}`;

export function libraryLevel(id: string): { type: 'kanji' | 'words'; level: LevelKey } | null {
  const [prefix, key] = id.split(':');
  const level = asLevelKey(key ?? '');
  if (!level || (prefix !== 'lk' && prefix !== 'lv')) return null;
  return { type: prefix === 'lk' ? 'kanji' : 'words', level };
}

export function kanjiItem(level: LevelKey, k: LibKanji): StudyItem {
  const readings = [...k.on, ...k.kun].join('、');
  return {
    id: kanjiId(level, k),
    kind: 'kanji',
    unit: null,
    front: k.c,
    reading: readings,
    romaji: '',
    meaning: k.m.join(', '),
    speak: k.w[0]?.[1] ?? k.c,
  };
}

export function wordItem(level: LevelKey, v: LibWord): StudyItem {
  return {
    id: wordId(level, v),
    kind: 'vocab',
    unit: null,
    front: v.w,
    reading: v.r,
    romaji: toRomaji(v.r),
    meaning: v.m,
    speak: v.r,
  };
}
