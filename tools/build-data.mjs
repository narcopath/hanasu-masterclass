/**
 * Builds public/data from openly licensed sources. Run: node tools/build-data.mjs <sources-dir>
 *
 * <sources-dir> must contain:
 *   kanji-data/          github.com/davidluzgouveia/kanji-data      (KANJIDIC2 fields only)
 *   kanjivg/             github.com/KanjiVG/kanjivg                 (stroke paths)
 *   open-anki-jlpt-decks/ github.com/jamsinclair/open-anki-jlpt-decks (JLPT word lists)
 *   kanjium/             github.com/mifunetoshiro/kanjium           (pitch accent)
 *   jmdict-examples.json  jmdict-examples-eng from scriptin/jmdict-simplified releases
 * See public/data/CREDITS.md for licences.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const src = process.argv[2];
if (!src) {
  console.error('usage: node tools/build-data.mjs <sources-dir>');
  process.exit(1);
}
const out = new URL('../public/data/', import.meta.url).pathname;
mkdirSync(out, { recursive: true });
const read = (p) => readFileSync(join(src, p), 'utf8');
const write = (name, value) => writeFileSync(join(out, name), JSON.stringify(value));

const LEVELS = ['n5', 'n4', 'n3', 'n2', 'n1'];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n') {
      row.push(cell.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows;
}

/* pitch accent: "word\treading\tpositions" */
const pitch = new Map();
for (const line of read('kanjium/data/source_files/raw/accents.txt').split('\n')) {
  const [word, reading, positions] = line.split('\t');
  if (!positions) continue;
  const nums = positions.replace(/\([^)]*\)/g, '').match(/\d+/g);
  if (!nums) continue;
  pitch.set(`${word}|${reading || word}`, [...new Set(nums.map(Number))]);
}

/* example sentences from JMdict (Tatoeba), indexed by written form and reading */
const examples = new Map();
const dict = JSON.parse(read('jmdict-examples.json'));
for (const entry of dict.words) {
  const found = [];
  for (const sense of entry.sense) {
    for (const ex of sense.examples ?? []) {
      const ja = ex.sentences.find((s) => s.lang === 'jpn')?.text;
      const en = ex.sentences.find((s) => s.lang === 'eng')?.text;
      if (ja && en && ja.length <= 40) found.push([ja, en]);
    }
  }
  if (!found.length) continue;
  for (const k of entry.kana) {
    for (const form of [...entry.kanji, k]) {
      const key = `${form.text}|${k.text}`;
      if (examples.has(key)) continue;
      // A sentence for 会う must actually use 会, not another spelling of the same sound.
      const kanji = form.text.match(/\p{Script=Han}/u)?.[0];
      const usable = kanji ? found.filter(([ja]) => ja.includes(kanji)) : found;
      // Earlier senses are more common; among the first few keep the shortest sentence.
      const best = usable.slice(0, 3).sort((a, b) => a[0].length - b[0].length)[0];
      if (best) examples.set(key, best);
    }
  }
}

/* vocabulary, each word filed under the easiest level that lists it */
const seen = new Set();
const vocab = {};
for (const level of LEVELS) {
  vocab[level] = [];
  const [header, ...rows] = parseCsv(read(`open-anki-jlpt-decks/src/${level}.csv`));
  const col = (name) => header.indexOf(name);
  for (const row of rows) {
    const word = (row[col('expression')] ?? '').split(/[;；]/)[0].trim();
    const reading = (row[col('reading')] ?? '').split(/[;；]/)[0].trim() || word;
    const meaning = (row[col('meaning')] ?? '').trim();
    const key = `${word}|${reading}`;
    if (!word || !meaning || seen.has(key)) continue;
    seen.add(key);
    const entry = { w: word, r: reading, m: meaning };
    const p = pitch.get(key);
    if (p) entry.p = p;
    const x = examples.get(key);
    if (x) entry.x = x;
    vocab[level].push(entry);
  }
  write(`vocab-${level}.json`, vocab[level]);
}

/* kanji: only the KANJIDIC2-derived fields (the wk_* fields are third-party and are not used) */
const source = JSON.parse(read('kanji-data/kanji.json'));
const allWords = LEVELS.flatMap((l) => vocab[l]);

function strokes(char) {
  const hex = char.codePointAt(0).toString(16).padStart(5, '0');
  const file = join(src, 'kanjivg/kanji', `${hex}.svg`);
  if (!existsSync(file)) return null;
  const body = readFileSync(file, 'utf8').split('<g id="kvg:StrokeNumbers')[0];
  return [...body.matchAll(/<path [^>]*?\sd="([^"]+)"/g)].map((m) => m[1]);
}

const decks = { n5: [], n4: [], n3: [], n2: [], n1: [] };
for (const [char, k] of Object.entries(source)) {
  if (!k.jlpt_new) continue;
  decks[`n${k.jlpt_new}`].push({
    c: char,
    m: k.meanings.slice(0, 4),
    on: k.readings_on,
    kun: k.readings_kun,
    s: k.strokes,
    g: k.grade,
    f: k.freq,
    w: allWords
      .filter((v) => v.w.includes(char))
      .slice(0, 4)
      .map((v) => [v.w, v.r, v.m]),
  });
}
for (const level of LEVELS) {
  decks[level].sort((a, b) => (a.f ?? 1e9) - (b.f ?? 1e9) || a.s - b.s);
  write(`kanji-${level}.json`, decks[level]);
  const map = {};
  for (const k of decks[level]) {
    const paths = strokes(k.c);
    if (paths?.length) map[k.c] = paths;
  }
  write(`strokes-${level}.json`, map);
}

const kana = {};
for (let cp = 0x3041; cp <= 0x30fc; cp++) {
  const char = String.fromCodePoint(cp);
  const paths = strokes(char);
  if (paths?.length) kana[char] = paths;
}
write('strokes-kana.json', kana);

const counts = Object.fromEntries(
  LEVELS.map((l) => [l, { kanji: decks[l].length, words: vocab[l].length }]),
);
write('index.json', counts);
console.table(counts);
const total = (f) => LEVELS.flatMap((l) => vocab[l]).filter(f).length;
console.log(
  'with pitch',
  total((v) => v.p),
  'with example',
  total((v) => v.x),
);
