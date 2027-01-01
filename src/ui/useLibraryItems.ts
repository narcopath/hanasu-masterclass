import { kanjiItem, libraryLevel, wordItem } from '../domain/library';
import type { StudyItem } from '../domain/types';
import { loadKanji, loadWords } from '../services/decks';
import { useLoad } from './useLoad';

/** Loads whichever library decks the given review ids belong to. */
export function useLibraryItems(ids: readonly string[]): ReadonlyMap<string, StudyItem> {
  const wanted = new Map(
    ids.flatMap((id) => {
      const deck = libraryLevel(id);
      return deck ? [[`${deck.type}:${deck.level}`, deck] as const] : [];
    }),
  );
  const state = useLoad([...wanted.keys()].sort().join(), async () => {
    const lists = await Promise.all(
      [...wanted.values()].map(async ({ type, level }) =>
        type === 'kanji'
          ? (await loadKanji(level)).map((k) => kanjiItem(level, k))
          : (await loadWords(level)).map((v) => wordItem(level, v)),
      ),
    );
    return new Map(lists.flat().map((i) => [i.id, i]));
  });
  return state.value ?? new Map<string, StudyItem>();
}
