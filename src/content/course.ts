/**
 * The masterclass: one path from first sounds to advanced speaking. Each module has something to
 * understand, lines to shadow, and work to do. All text and example sentences are original.
 */
import type { Route } from '../app/router';

export interface CourseLine {
  jp: string;
  kana: string;
  en: string;
}

export interface CourseTask {
  id: string;
  text: string;
  to?: Route;
}

export interface CourseModule {
  id: string;
  title: string;
  /** What the learner can do afterwards. */
  canDo: string;
  teach: string[];
  lines: CourseLine[];
  tasks: CourseTask[];
  resources: string[];
}

export interface Phase {
  id: string;
  title: string;
  level: string;
  /** Rough study time at 45 to 60 minutes a day. A planning guess, not a promise. */
  time: string;
  gate: string;
  modules: CourseModule[];
}

const l = (jp: string, kana: string, en: string): CourseLine => ({
  jp,
  kana,
  en,
});
const t = (id: string, text: string, to?: Route): CourseTask =>
  to ? { id, text, to } : { id, text };
const unit = (id: string): Route => ({ name: 'unit', id });
const lesson = (id: string): Route => ({ name: 'lesson', id });
const talk = (id: string): Route => ({ name: 'dialogue', id: `dlg-${id}` });

const SHADOW = t('shadow', 'Shadow every line until you can keep pace with the voice');

export const PHASES: readonly Phase[] = [
  {
    id: 'p0',
    title: 'Sound',
    level: 'Start',
    time: 'Week 1',
    gate: 'Record five words. The beats are even and long vowels are clearly long.',
    modules: [
      {
        id: 'vowels',
        title: 'Five vowels and the beat',
        canDo: 'Say any kana with clean vowels and even timing.',
        teach: [
          'Japanese has five vowels: a, i, u, e, o. Keep each one short and steady. They do not glide the way English vowels do.',
          'Timing is counted in beats (morae). おばさん (aunt) has four beats and おばあさん (grandmother) has five. That one beat changes the word.',
          'Small っ is a silent beat, and ん is a full beat of its own. The r sound is a quick tap of the tongue, close to the middle of "water" in American English.',
        ],
        lines: [
          l('おばさん', 'おばさん', 'aunt (4 beats)'),
          l('おばあさん', 'おばあさん', 'grandmother (5 beats)'),
          l('きて ください', 'きて ください', 'Please come.'),
          l('きって ください', 'きって ください', 'Please cut it.'),
          l('りょこうに いきます', 'りょこうに いきます', 'I am going on a trip.'),
        ],
        tasks: [SHADOW, t('record', 'Record each pair and check that you can hear the difference')],
        resources: ['cij'],
      },
      {
        id: 'pitch',
        title: 'Pitch accent',
        canDo: 'Hear where pitch drops and copy it.',
        teach: [
          'Tokyo Japanese uses pitch, high or low, not stress. A word either stays up after its first beat or drops after a particular beat.',
          '箸 (chopsticks) drops after は. 橋 (bridge) drops after し, which you hear on the particle that follows. 端 (edge) does not drop.',
          'You do not need to memorise rules yet. Every word in the library shows its accent: a line over high beats and a hook at the drop. Copy it from the first day.',
        ],
        lines: [
          l('箸を使います。', 'はしを つかいます', 'I use chopsticks.'),
          l('橋を渡ります。', 'はしを わたります', 'I cross the bridge.'),
          l('雨が降ります。', 'あめが ふります', 'It is going to rain.'),
          l('飴をあげます。', 'あめを あげます', 'I will give you a sweet.'),
        ],
        tasks: [
          SHADOW,
          t('browse', 'Browse the N5 words and read the accent marks aloud', {
            name: 'deck',
            type: 'words',
            level: 'n5',
          }),
        ],
        resources: ['ojad'],
      },
    ],
  },
  {
    id: 'p1',
    title: 'Script',
    level: 'Start',
    time: 'Weeks 1 to 3',
    gate: 'Read any hiragana or katakana at a glance and write hiragana from memory.',
    modules: [
      {
        id: 'hiragana',
        title: 'Hiragana',
        canDo: 'Read and write all of hiragana.',
        teach: [
          'Learn one row a day and write each character by hand. Stroke order goes mostly top to bottom and left to right.',
          'Read real words as soon as you know their characters. Stop using romaji as soon as this module is done: switch it off in Settings.',
        ],
        lines: [
          l('あさ', 'あさ', 'morning'),
          l('ともだち', 'ともだち', 'friend'),
          l('がっこう', 'がっこう', 'school'),
          l('じてんしゃ', 'じてんしゃ', 'bicycle'),
        ],
        tasks: [
          t('chart', 'Work through the hiragana chart', {
            name: 'kana',
            script: 'hiragana',
          }),
          t('write', 'Write all the basic characters from memory', {
            name: 'write',
          }),
          t('dojo', 'Score 90% or better in the Kana Dojo', { name: 'dojo' }),
          SHADOW,
        ],
        resources: ['jfz'],
      },
      {
        id: 'katakana',
        title: 'Katakana',
        canDo: 'Read menus, signs and loanwords.',
        teach: [
          'Katakana writes foreign words, names and emphasis. The mark ー lengthens the vowel before it for one beat.',
          'Loanwords are Japanese words now. コーヒー is said with Japanese beats, not as "coffee".',
        ],
        lines: [
          l('コーヒー', 'コーヒー', 'coffee'),
          l('コンビニ', 'コンビニ', 'convenience store'),
          l('パソコン', 'パソコン', 'computer'),
          l('アイスクリーム', 'アイスクリーム', 'ice cream'),
        ],
        tasks: [
          t('chart', 'Work through the katakana chart', {
            name: 'kana',
            script: 'katakana',
          }),
          t('dojo', 'Score 90% or better in the Kana Dojo', { name: 'dojo' }),
          SHADOW,
        ],
        resources: ['jfz'],
      },
    ],
  },
  {
    id: 'p2',
    title: 'First conversations',
    level: 'N5',
    time: 'Weeks 3 to 10',
    gate: 'Hold a three-minute exchange: greet, introduce yourself, order, ask the way.',
    modules: [
      {
        id: 'meet',
        title: 'Meeting someone',
        canDo: 'Greet, give your name and say what you do.',
        teach: [
          'XはYです means "as for X, it is Y". Leave X out when it is obvious, which for "I" is most of the time.',
          'Add か to make a question. Answer はい or いいえ, or repeat the key word.',
        ],
        lines: [
          l(
            'はじめまして。アレックスです。',
            'はじめまして。アレックスです',
            'Nice to meet you. I am Alex.',
          ),
          l('お仕事は何ですか。', 'おしごとは なんですか', 'What do you do?'),
          l('エンジニアです。', 'エンジニアです', 'I am an engineer.'),
          l(
            'どうぞよろしくお願いします。',
            'どうぞ よろしく おねがいします',
            'I look forward to knowing you.',
          ),
        ],
        tasks: [
          t('greet', 'Study the Greetings unit', unit('greetings')),
          t('intro', 'Study the Introductions unit', unit('intro')),
          t('talk', 'Run the introductions role-play from English only', talk('intro')),
          SHADOW,
          t('mission', 'Record a 30-second self-introduction without notes'),
        ],
        resources: ['irodori', 'unlocked'],
      },
      {
        id: 'numbers',
        title: 'Numbers, time and prices',
        canDo: 'Understand a price or a time the first time you hear it.',
        teach: [
          'Japanese groups large numbers by ten thousand (万), not by thousand. 30,000 is さんまん.',
          'Several readings change for sound: さんびゃく, ろっぴゃく, はっぴゃく. Learn them by saying them.',
        ],
        lines: [
          l('今、何時ですか。', 'いま、なんじですか', 'What time is it now?'),
          l('七時半です。', 'しちじ はんです', 'It is half past seven.'),
          l('これはいくらですか。', 'これは いくらですか', 'How much is this?'),
          l('千三百円です。', 'せんさんびゃくえんです', 'It is 1,300 yen.'),
        ],
        tasks: [
          t('unit', 'Study the Numbers and time unit', unit('numbers')),
          SHADOW,
          t('mission', 'Say the time and three prices around you, aloud, every day for a week'),
        ],
        resources: ['irodori'],
      },
      {
        id: 'eat',
        title: 'Eating out and shopping',
        canDo: 'Order, ask for things and pay.',
        teach: [
          'Noun + をください asks for something. Noun + をお願いします is a little softer and works almost everywhere.',
          'Staff use very polite set phrases. You only need to recognise them; answer in ordinary です and ます.',
        ],
        lines: [
          l(
            'すみません、注文いいですか。',
            'すみません、ちゅうもん いいですか',
            'Excuse me, may I order?',
          ),
          l('これを二つください。', 'これを ふたつ ください', 'Two of these, please.'),
          l('おすすめは何ですか。', 'おすすめは なんですか', 'What do you recommend?'),
          l('カードで払えますか。', 'カードで はらえますか', 'Can I pay by card?'),
        ],
        tasks: [
          t('food', 'Study the Eating out unit', unit('food')),
          t('shop', 'Study the Shopping unit', unit('shopping')),
          t('talk', 'Run the food role-play from English only', talk('food')),
          SHADOW,
        ],
        resources: ['irodori', 'unlocked'],
      },
      {
        id: 'move',
        title: 'Getting around and getting unstuck',
        canDo: 'Ask the way and keep a conversation alive when you are lost.',
        teach: [
          'The most useful sentences in any language are the ones that ask for help. Make these automatic.',
          'Asking in Japanese for a word you do not know keeps the conversation in Japanese.',
        ],
        lines: [
          l('駅はどこですか。', 'えきは どこですか', 'Where is the station?'),
          l('もう一度お願いします。', 'もういちど おねがいします', 'Once more, please.'),
          l(
            'もう少しゆっくり話してください。',
            'もうすこし ゆっくり はなして ください',
            'Please speak a little more slowly.',
          ),
          l(
            'これは日本語で何と言いますか。',
            'これは にほんごで なんと いいますか',
            'What is this called in Japanese?',
          ),
        ],
        tasks: [
          t('travel', 'Study the Getting around unit', unit('travel')),
          t('help', 'Study the Help and clarity unit', unit('help')),
          t('talk', 'Run the travel role-play from English only', talk('travel')),
          SHADOW,
        ],
        resources: ['irodori', 'cij'],
      },
    ],
  },
  {
    id: 'p3',
    title: 'Build your own sentences',
    level: 'N5',
    time: 'Months 3 to 5',
    gate: 'Pass the N5 practice exam and talk about yesterday for one minute.',
    modules: [
      {
        id: 'particles',
        title: 'Particles and verbs',
        canDo: 'Say who does what, where and with what.',
        teach: [
          'Particles follow the word they mark: を object, で place of action or means, に time or destination, と "with".',
          'The verb comes last. Everything before it can move around because the particles carry the meaning.',
        ],
        lines: [
          l(
            '朝、コーヒーを飲みます。',
            'あさ、コーヒーを のみます',
            'I drink coffee in the morning.',
          ),
          l('図書館で勉強します。', 'としょかんで べんきょうします', 'I study at the library.'),
          l('友だちと映画を見ます。', 'ともだちと えいがを みます', 'I watch films with a friend.'),
        ],
        tasks: [
          t('masu', 'Pass the polite verbs lesson', lesson('g04-masu')),
          t('place', 'Pass the place particles lesson', lesson('g07-place-particles')),
          t('build', 'Clear a challenge set in the sentence builder', {
            name: 'build',
          }),
          SHADOW,
        ],
        resources: ['taekim'],
      },
      {
        id: 'describe',
        title: 'Describing and the past',
        canDo: 'Say what something was like.',
        teach: [
          'い-adjectives change their own ending: 高い, 高くない, 高かった. な-adjectives change the word after them: 静かだ, 静かだった.',
          'いい is irregular: its past is よかった and its negative is よくない.',
        ],
        lines: [
          l('昨日は暑かったです。', 'きのうは あつかったです', 'Yesterday was hot.'),
          l('その店は静かでした。', 'その みせは しずかでした', 'That shop was quiet.'),
          l(
            '料理はとてもおいしかったです。',
            'りょうりは とても おいしかったです',
            'The food was very good.',
          ),
        ],
        tasks: [
          t('adj', 'Pass the adjectives lesson', lesson('g09-adjectives')),
          t('past', 'Pass the past tense lesson', lesson('g10-past')),
          SHADOW,
          t('mission', 'Each evening, record three sentences about your day'),
        ],
        resources: ['taekim', 'teppei'],
      },
      {
        id: 'te',
        title: 'The て-form',
        canDo: 'Chain actions, make requests and say what you are doing.',
        teach: [
          'The て-form is the hinge of the language: ください (please), います (ongoing), から (after).',
          'Drill it by sound group: う, つ, る become って; む, ぶ, ぬ become んで; く becomes いて (but 行く is 行って).',
        ],
        lines: [
          l(
            '起きて、シャワーを浴びます。',
            'おきて、シャワーを あびます',
            'I get up and take a shower.',
          ),
          l('今、本を読んでいます。', 'いま、ほんを よんでいます', 'I am reading a book now.'),
          l('ちょっと待ってください。', 'ちょっと まって ください', 'Please wait a moment.'),
        ],
        tasks: [
          t('te', 'Pass the て-form lesson', lesson('g12-te-form')),
          t('unit', 'Study the て-form unit', unit('te')),
          SHADOW,
          t('exam', 'Sit the N5 practice exam', { name: 'test' }),
        ],
        resources: ['taekim', 'jlpt'],
      },
    ],
  },
  {
    id: 'p4',
    title: 'Everyday conversation',
    level: 'N4',
    time: 'Months 5 to 9',
    gate: 'Pass the N4 practice exam and give your opinion with a reason, unprepared.',
    modules: [
      {
        id: 'can-want',
        title: 'Can, want and have done',
        canDo: 'Talk about ability, wishes and experience.',
        teach: [
          'Potential forms say what you can do (話せる). 〜たい says what you want to do. 〜たことがある says you have done it before.',
          'Do not use 〜たい to state what another person wants; report it (行きたいと言っています).',
        ],
        lines: [
          l(
            '少し日本語が話せます。',
            'すこし にほんごが はなせます',
            'I can speak a little Japanese.',
          ),
          l(
            'いつか京都に行きたいです。',
            'いつか きょうとに いきたいです',
            'I want to go to Kyoto some day.',
          ),
          l(
            '納豆を食べたことがありますか。',
            'なっとうを たべたことが ありますか',
            'Have you ever eaten natto?',
          ),
        ],
        tasks: [
          t('potential', 'Pass the potential form lesson', lesson('g15-potential')),
          t('tai', 'Pass the 〜たい lesson', lesson('g16-tai')),
          t('unit', 'Study the Can and want unit', unit('can')),
          SHADOW,
        ],
        resources: ['irodori', 'taekim'],
      },
      {
        id: 'reason',
        title: 'Reasons, opinions and conditions',
        canDo: 'Explain yourself and say "if".',
        teach: [
          'から and ので give reasons; ので is softer. と思います turns a flat claim into an opinion.',
          'たら is the most flexible "if" or "when" in speech. Start with it and add ば, と and なら later.',
        ],
        lines: [
          l(
            '雨なので、家にいます。',
            'あめなので、いえに います',
            'It is raining, so I am staying home.',
          ),
          l('面白いと思います。', 'おもしろいと おもいます', 'I think it is interesting.'),
          l(
            '時間があったら、行きます。',
            'じかんが あったら、いきます',
            'If I have time, I will go.',
          ),
        ],
        tasks: [
          t('why', 'Pass the reasons lesson', lesson('g18-reasons')),
          t('think', 'Pass the と思う lesson', lesson('g19-to-omou')),
          t('if', 'Pass the conditionals lesson', lesson('g20-conditionals')),
          SHADOW,
          t('partner', 'Have your first conversation with a tutor or language partner'),
        ],
        resources: ['marugoto', 'teppei'],
      },
    ],
  },
  {
    id: 'p5',
    title: 'Natural speech',
    level: 'N3',
    time: 'Months 9 to 18',
    gate: 'Follow an unscripted podcast and retell a story for three minutes.',
    modules: [
      {
        id: 'casual',
        title: 'Casual speech and contractions',
        canDo: 'Talk with friends and understand how people really talk.',
        teach: [
          'Friends drop です and ます: 行きます becomes 行く. Use polite forms until the other person switches or suggests it.',
          'Speech contracts: ている to てる, てしまう to ちゃう, なければ to なきゃ. Recognise them first, then use them.',
        ],
        lines: [
          l('何してるの。', 'なに してるの', 'What are you up to?'),
          l('宿題忘れちゃった。', 'しゅくだい わすれちゃった', 'Oh no, I forgot my homework.'),
          l('もう行かなきゃ。', 'もう いかなきゃ', 'I have to go now.'),
          l('それ、めっちゃいいじゃん。', 'それ、めっちゃ いいじゃん', 'That is really great!'),
        ],
        tasks: [
          SHADOW,
          t('input', 'Listen 30 minutes a day for two weeks'),
          t('note', 'Write down ten contractions you heard'),
        ],
        resources: ['teppei', 'cij'],
      },
      {
        id: 'voice',
        title: 'Passive, causative, giving and receiving',
        canDo: 'Say who was affected and who did someone a favour.',
        teach: [
          'Passive (叱られた) often signals that something happened to you, not always with complaint. Causative (行かせる) is make or let.',
          'てくれる: someone does something for me. てもらう: I get someone to do it. てあげる: I do it for someone, which can sound condescending if said to their face.',
        ],
        lines: [
          l(
            '友だちに手伝ってもらいました。',
            'ともだちに てつだって もらいました',
            'I had a friend help me.',
          ),
          l(
            '先生が教えてくれました。',
            'せんせいが おしえて くれました',
            'The teacher explained it to me.',
          ),
          l('雨に降られました。', 'あめに ふられました', 'I got rained on.'),
          l(
            '子どもに好きな本を選ばせます。',
            'こどもに すきな ほんを えらばせます',
            'I let the child choose a book they like.',
          ),
        ],
        tasks: [
          SHADOW,
          t('words', 'Start the N3 word deck', {
            name: 'deck',
            type: 'words',
            level: 'n3',
          }),
          t('kanji', 'Start the N3 kanji deck', {
            name: 'deck',
            type: 'kanji',
            level: 'n3',
          }),
          t('mission', 'Tell a tutor about a time someone helped you'),
        ],
        resources: ['taekim', 'tadoku', 'nhk'],
      },
    ],
  },
  {
    id: 'p6',
    title: 'Register and argument',
    level: 'N2',
    time: 'Year 2 onward',
    gate: 'Discuss a news story and switch cleanly between casual and polite speech.',
    modules: [
      {
        id: 'keigo',
        title: 'Keigo that you will actually use',
        canDo: 'Be polite at work without freezing.',
        teach: [
          '尊敬語 raises the other person (いらっしゃる). 謙譲語 lowers your own side (参る, 伺う). 丁寧語 is です and ます.',
          'Never raise yourself. Learn whole phrases from real situations before studying the system.',
        ],
        lines: [
          l(
            'お名前を伺ってもよろしいですか。',
            'おなまえを うかがっても よろしいですか',
            'May I ask your name?',
          ),
          l('少々お待ちください。', 'しょうしょう おまちください', 'One moment, please.'),
          l(
            '明日、そちらに伺います。',
            'あした、そちらに うかがいます',
            'I will call on you tomorrow.',
          ),
          l(
            '部長はいらっしゃいますか。',
            'ぶちょうは いらっしゃいますか',
            'Is the department manager in?',
          ),
        ],
        tasks: [SHADOW, t('phone', 'Role-play a work phone call with a tutor')],
        resources: ['marugoto'],
      },
      {
        id: 'argue',
        title: 'Giving and softening opinions',
        canDo: 'Agree, disagree and qualify without sounding blunt.',
        teach: [
          'Disagreement usually starts by acknowledging: 確かに…ですが. Ending on けど leaves room for the other person.',
          'Frames like 〜わけではない and 〜とは限らない let you deny part of a claim without rejecting all of it.',
        ],
        lines: [
          l(
            '確かにそうですが、別の見方もあると思います。',
            'たしかに そうですが、べつの みかたも あると おもいます',
            'That is true, but I think there is another way to see it.',
          ),
          l(
            '高いからといって、いいとは限りません。',
            'たかいからと いって、いいとは かぎりません',
            'Expensive does not always mean good.',
          ),
          l(
            '反対というわけではないんですけど。',
            'はんたいと いうわけでは ないんですけど',
            'It is not that I am against it, but...',
          ),
        ],
        tasks: [
          SHADOW,
          t('news', 'Summarise one NHK story aloud each day for two weeks'),
          t('n2', 'Keep up the N2 word deck', {
            name: 'deck',
            type: 'words',
            level: 'n2',
          }),
        ],
        resources: ['nhk', 'jlpt'],
      },
    ],
  },
  {
    id: 'p7',
    title: 'Fluency',
    level: 'N1',
    time: 'Ongoing',
    gate: 'There is no finish line. Fluency is kept by using the language.',
    modules: [
      {
        id: 'live',
        title: 'Live in the language',
        canDo: 'Read, watch and talk about the things you care about, in Japanese.',
        teach: [
          'From here the course is your life in Japanese: books, shows, games, work and people. Choose material you would enjoy in any language.',
          'Keep three habits: daily input, weekly conversation with correction, and reviews of words you met yourself.',
        ],
        lines: [
          l(
            '最近、何にはまっていますか。',
            'さいきん、なにに はまって いますか',
            'What are you into lately?',
          ),
          l(
            '言われてみれば、そうかもしれませんね。',
            'いわれて みれば、そうかも しれませんね',
            'Now that you mention it, you may be right.',
          ),
          l(
            'うまく言えないんですが、少し違う気がします。',
            'うまく いえないんですが、すこし ちがう きが します',
            'I cannot put it well, but it feels a bit different to me.',
          ),
        ],
        tasks: [
          SHADOW,
          t('book', 'Finish a Japanese book or a full series without English subtitles'),
          t('talk', 'Talk for one hour a week with someone who corrects you'),
          t('n1', 'Work through the N1 decks', { name: 'atlas' }),
        ],
        resources: ['anki', 'jlpt'],
      },
    ],
  },
];

export const MODULES: readonly (CourseModule & { phase: string })[] = PHASES.flatMap((p) =>
  p.modules.map((m) => ({ ...m, phase: p.id })),
);

export const taskKey = (moduleId: string, taskId: string): string => `${moduleId}.${taskId}`;

export const moduleDone = (m: CourseModule, course: Readonly<Record<string, number>>): boolean =>
  m.tasks.every((task) => course[taskKey(m.id, task.id)] !== undefined);
