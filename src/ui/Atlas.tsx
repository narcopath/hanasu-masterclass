/** The full JLPT library: every kanji with stroke order, every word with pitch and an example. */
import { useState } from 'react';
import { useProgress } from '../app/store';
import { LEVEL_KEYS, kanjiId, kanjiItem, levelOf, wordId, wordItem } from '../domain/library';
import type { LevelKey, LibKanji, LibWord } from '../domain/library';
import { strength } from '../domain/srs';
import type { StudyItem } from '../domain/types';
import { loadJson, loadKanji, loadStrokes, loadWords } from '../services/decks';
import { canSpeak, speak } from '../services/speech';
import { Link, Page, ProgressBar, Strength } from './components';
import { PitchLine } from './PitchLine';
import { Session } from './Review';
import { StrokePad } from './StrokePad';
import { useLoad } from './useLoad';

const PAGE = 60;

function Status({ failed }: { failed: boolean | undefined }) {
  return (
    <p className="muted" role="status">
      {failed ? 'This deck could not be loaded. Check your connection and reload.' : 'Loading…'}
    </p>
  );
}

export function AtlasHub() {
  const { data } = useProgress();
  const counts = useLoad('index', () =>
    loadJson<Record<LevelKey, { kanji: number; words: number }>>('index'),
  );
  const started = (prefix: string) =>
    Object.keys(data.srs).filter((id) => id.startsWith(prefix)).length;
  return (
    <Page title="Library" kicker="N5 to N1" back={{ name: 'units' }}>
      <p className="lead">
        Every JLPT kanji with animated stroke order, and every listed word with its pitch accent and
        an example sentence. Add what you study to your reviews.
      </p>
      {!counts.value ? (
        <Status failed={counts.failed} />
      ) : (
        LEVEL_KEYS.map((level) => (
          <section key={level}>
            <h2>{levelOf(level)}</h2>
            <div className="decks">
              {(['kanji', 'words'] as const).map((type) => {
                const total = counts.value![level][type];
                const mine = started(`${type === 'kanji' ? 'lk' : 'lv'}:${level}:`);
                return (
                  <Link key={type} to={{ name: 'deck', type, level }} className="deck">
                    <span className="deck-name">
                      <b>{type === 'kanji' ? 'Kanji' : 'Words'}</b>
                      <span className="muted small">
                        {mine} of {total} started
                      </span>
                      <ProgressBar value={mine} max={total} label={`${level} ${type} started`} />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))
      )}
      <p className="hint">
        JLPT publishes no official lists, so levels are community estimates.{' '}
        <Link to={{ name: 'resources' }}>Data sources and licences</Link>
      </p>
    </Page>
  );
}

function WordCard({ level, word }: { level: LevelKey; word: LibWord }) {
  const { data, review } = useProgress();
  const id = wordId(level, word);
  const added = data.srs[id] !== undefined;
  return (
    <li className="word">
      <div className="word-head">
        <span className="word-jp jp" lang="ja">
          {word.w}
        </span>
        {word.p ? (
          <PitchLine reading={word.r} accent={word.p[0]!} />
        ) : (
          <span className="muted jp">{word.r}</span>
        )}
        <span className="word-actions">
          {canSpeak && (
            <button
              type="button"
              className="btn small"
              aria-label={`Listen to ${word.w}`}
              onClick={() => speak(word.r, data.settings.speechRate)}
            >
              Listen
            </button>
          )}
          <button
            type="button"
            className="btn small"
            disabled={added}
            aria-label={`Add ${word.w} to reviews`}
            onClick={() => review(id, 1)}
          >
            {added ? 'In reviews' : 'Add'}
          </button>
        </span>
      </div>
      <p>{word.m}</p>
      {word.x && (
        <button
          type="button"
          className="example-line"
          aria-label={`Play example for ${word.w}`}
          onClick={() => speak(word.x![0], data.settings.speechRate)}
        >
          <span className="jp" lang="ja">
            {word.x[0]}
          </span>
          <span className="muted small">{word.x[1]}</span>
        </button>
      )}
    </li>
  );
}

export function DeckPage({ level, type }: { level: LevelKey; type: 'kanji' | 'words' }) {
  const { data } = useProgress();
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(PAGE);
  const [session, setSession] = useState<StudyItem[] | null>(null);
  const deck = useLoad<LibKanji[] | LibWord[]>(`${type}-${level}`, () =>
    type === 'kanji' ? loadKanji(level) : loadWords(level),
  );
  const title = `${levelOf(level)} ${type}`;
  const back = { name: 'atlas' } as const;

  if (!deck.value)
    return (
      <Page title={title} back={back}>
        <Status failed={deck.failed} />
      </Page>
    );

  if (session)
    return (
      <Page title={title} kicker="New material">
        <Session
          cards={session.map((item) => ({ item, fresh: true }))}
          onExit={() => setSession(null)}
        />
      </Page>
    );

  const q = query.trim().toLowerCase();
  const kanji = type === 'kanji' ? (deck.value as LibKanji[]) : [];
  const words = type === 'words' ? (deck.value as LibWord[]) : [];
  const shownKanji = kanji.filter(
    (k) => !q || [k.c, ...k.m, ...k.on, ...k.kun].some((s) => s.toLowerCase().includes(q)),
  );
  const shownWords = words.filter(
    (v) => !q || [v.w, v.r, v.m].some((s) => s.toLowerCase().includes(q)),
  );
  const all =
    type === 'kanji' ? kanji.map((k) => kanjiItem(level, k)) : words.map((v) => wordItem(level, v));
  const next = all.filter((i) => !data.srs[i.id]).slice(0, data.settings.newPerSession);
  const total = type === 'kanji' ? shownKanji.length : shownWords.length;

  return (
    <Page title={title} back={back}>
      <div className="row">
        <button
          type="button"
          className="btn primary"
          disabled={next.length === 0}
          onClick={() => setSession(next)}
        >
          Study next {next.length}
        </button>
        <input
          type="search"
          className="search"
          placeholder="Search Japanese, kana or English"
          aria-label="Search this deck"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLimit(PAGE);
          }}
        />
      </div>
      {type === 'kanji' ? (
        <ul className="tiles">
          {shownKanji.slice(0, limit * 2).map((k) => (
            <li key={k.c}>
              <Link to={{ name: 'glyph', level, char: k.c }} className="tile">
                <span className="tile-char jp" lang="ja">
                  {k.c}
                </span>
                <span className="tile-sub">{k.m[0]}</span>
                <Strength level={strength(data.srs[kanjiId(level, k)])} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="words">
          {shownWords.slice(0, limit).map((v) => (
            <WordCard key={wordId(level, v)} level={level} word={v} />
          ))}
        </ul>
      )}
      {total === 0 && <p className="muted">Nothing matches that search.</p>}
      {total > (type === 'kanji' ? limit * 2 : limit) && (
        <button type="button" className="btn" onClick={() => setLimit(limit + PAGE)}>
          Show more
        </button>
      )}
    </Page>
  );
}

export function GlyphPage({ level, char }: { level: LevelKey; char: string }) {
  const { data, review } = useProgress();
  const deck = useLoad(`glyph-deck-${level}`, () => loadKanji(level));
  const strokes = useLoad(`glyph-strokes-${level}`, () => loadStrokes(level));
  const back = { name: 'deck', type: 'kanji', level } as const;
  const list = deck.value ?? [];
  const index = list.findIndex((k) => k.c === char);
  const k = list[index];

  if (!k)
    return (
      <Page title={char} back={back}>
        <Status failed={deck.failed || deck.value !== undefined} />
      </Page>
    );

  const id = kanjiId(level, k);
  const paths = strokes.value?.[k.c];
  const prev = list[index - 1];
  const after = list[index + 1];
  return (
    <Page title={k.m[0] ?? k.c} kicker={`${levelOf(level)} kanji`} back={back}>
      <div className="glyph-layout">
        <div className="card center">
          <p className="glyph jp" lang="ja">
            {k.c}
          </p>
          {paths ? (
            <StrokePad key={k.c} char={k.c} paths={paths} />
          ) : (
            <Status failed={strokes.failed || strokes.value !== undefined} />
          )}
        </div>
        <div className="card">
          <p>{k.m.join(', ')}</p>
          <p className="label">On readings</p>
          <p className="jp">{k.on.join('、') || 'None listed'}</p>
          <p className="label">Kun readings</p>
          <p className="jp">{k.kun.join('、') || 'None listed'}</p>
          {k.w.length > 0 && (
            <>
              <p className="label">In words</p>
              <ul className="stack">
                {k.w.map(([w, r, m]) => (
                  <li key={`${w}-${r}`}>
                    <button
                      type="button"
                      className="example-line"
                      onClick={() => speak(r, data.settings.speechRate)}
                    >
                      <span className="jp" lang="ja">
                        {w}（{r}）
                      </span>
                      <span className="muted small">{m}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
          <button
            type="button"
            className="btn primary"
            disabled={data.srs[id] !== undefined}
            onClick={() => review(id, 1)}
          >
            {data.srs[id] ? 'In reviews' : 'Add to reviews'}
          </button>
        </div>
      </div>
      <div className="row">
        {prev && (
          <Link to={{ name: 'glyph', level, char: prev.c }} className="btn">
            ← {prev.c}
          </Link>
        )}
        {after && (
          <Link to={{ name: 'glyph', level, char: after.c }} className="btn">
            {after.c} →
          </Link>
        )}
      </div>
    </Page>
  );
}
