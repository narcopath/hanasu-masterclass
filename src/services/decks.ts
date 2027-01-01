/** Loads the generated data files in public/data, once each. */
import type { LevelKey, LibKanji, LibWord } from '../domain/library';

export type Strokes = Record<string, string[]>;

const cache = new Map<string, Promise<unknown>>();

export function loadJson<T>(name: string): Promise<T> {
  let hit = cache.get(name);
  if (!hit) {
    hit = fetch(`${import.meta.env.BASE_URL}data/${name}.json`).then((res) => {
      if (!res.ok) throw new Error(`Could not load ${name}`);
      return res.json() as Promise<unknown>;
    });
    // A failed load must not be remembered, so the next visit can retry.
    hit.catch(() => cache.delete(name));
    cache.set(name, hit);
  }
  return hit as Promise<T>;
}

export const loadKanji = (level: LevelKey) => loadJson<LibKanji[]>(`kanji-${level}`);
export const loadWords = (level: LevelKey) => loadJson<LibWord[]>(`vocab-${level}`);
export const loadStrokes = (set: LevelKey | 'kana') => loadJson<Strokes>(`strokes-${set}`);

export const clearDeckCache = () => cache.clear();
