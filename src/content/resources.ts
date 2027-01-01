/** Outside material the masterclass points to. Links only: nothing is copied from these. */
export interface Resource {
  id: string;
  name: string;
  url: string;
  kind: 'Course' | 'Listening' | 'Reading' | 'Reference' | 'Practice' | 'App';
  cost: 'Free' | 'Paid' | 'Free and paid';
  use: string;
}

export const RESOURCES: readonly Resource[] = [
  {
    id: 'irodori',
    name: 'Irodori (Japan Foundation)',
    url: 'https://www.irodori.jpf.go.jp/en/about.html',
    kind: 'Course',
    cost: 'Free',
    use: 'Coursebook and audio built around things you can do in Japan. The best free companion to Phases 2 to 4.',
  },
  {
    id: 'marugoto',
    name: 'Marugoto (Japan Foundation)',
    url: 'https://marugoto.jpf.go.jp/en/',
    kind: 'Course',
    cost: 'Free and paid',
    use: 'Where to go after Irodori for intermediate, can-do based study.',
  },
  {
    id: 'unlocked',
    name: 'Japanese Unlocked (Chloe DY He)',
    url: 'https://www.chloedyhe.com/courses/japanese-unlocked',
    kind: 'Course',
    cost: 'Paid',
    use: 'A 90-day video course taught in slow Japanese, with speaking roleplays and Anki decks.',
  },
  {
    id: 'jfz',
    name: 'Japanese From Zero (George Trombley)',
    url: 'https://www.yesjapan.com/',
    kind: 'Course',
    cost: 'Free and paid',
    use: 'Book and video series with a gentle pace. Good for a second explanation of Phases 1 to 4.',
  },
  {
    id: 'video',
    name: 'Your reference video',
    url: 'https://youtu.be/95HZveA6ck4',
    kind: 'Course',
    cost: 'Free',
    use: 'The video you listed as one of your examples.',
  },
  {
    id: 'taekim',
    name: "Tae Kim's Guide to Japanese",
    url: 'https://guidetojapanese.org/learn/',
    kind: 'Reference',
    cost: 'Free',
    use: 'Grammar explained from the Japanese point of view. Use it from Phase 3 on.',
  },
  {
    id: 'ojad',
    name: 'OJAD accent dictionary (University of Tokyo)',
    url: 'https://www.gavo.t.u-tokyo.ac.jp/ojad/eng/pages/home',
    kind: 'Reference',
    cost: 'Free',
    use: 'Check the pitch of verb forms and whole sentences.',
  },
  {
    id: 'cij',
    name: 'Comprehensible Japanese',
    url: 'https://www.youtube.com/@cijapanese',
    kind: 'Listening',
    cost: 'Free and paid',
    use: 'Videos taught only in Japanese, graded from complete beginner upward.',
  },
  {
    id: 'teppei',
    name: 'Nihongo con Teppei (podcast)',
    url: 'https://www.google.com/search?q=Nihongo+con+Teppei+podcast',
    kind: 'Listening',
    cost: 'Free',
    use: 'Short, unscripted episodes for daily listening from Phase 3.',
  },
  {
    id: 'tadoku',
    name: 'Tadoku free graded readers',
    url: 'https://tadoku.org/japanese/en/free-books-en/',
    kind: 'Reading',
    cost: 'Free',
    use: 'Extensive reading by level. Read without a dictionary.',
  },
  {
    id: 'nhk',
    name: 'NHK News Web Easy',
    url: 'https://news.web.nhk/news/easy/',
    kind: 'Reading',
    cost: 'Free',
    use: 'News in simplified Japanese with furigana, for Phases 5 and 6.',
  },
  {
    id: 'kanjistudy',
    name: 'Kanji Study (Android, Chase Colburn)',
    url: 'https://play.google.com/store/apps/details?id=com.mindtwisted.kanjistudy',
    kind: 'App',
    cost: 'Free and paid',
    use: 'Deep kanji drilling and writing challenges on your phone.',
  },
  {
    id: 'anki',
    name: 'Anki',
    url: 'https://apps.ankiweb.net/',
    kind: 'App',
    cost: 'Free and paid',
    use: 'For cards you mine from shows and books.',
  },
  {
    id: 'jlpt',
    name: 'Official JLPT sample questions',
    url: 'https://jlpt.jp/e/samples/forlearners.html',
    kind: 'Practice',
    cost: 'Free',
    use: 'The real question types. Take one before moving up a level.',
  },
];

export const resourceById = (id: string): Resource | undefined =>
  RESOURCES.find((r) => r.id === id);
