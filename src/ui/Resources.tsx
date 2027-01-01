import { RESOURCES } from '../content/resources';
import { Page } from './components';

const KINDS = ['Course', 'Listening', 'Reading', 'Reference', 'Practice', 'App'] as const;

export function ResourcesPage() {
  return (
    <Page title="Resources" kicker="What to use alongside Hanasu" back={{ name: 'course' }}>
      {KINDS.map((kind) => (
        <section key={kind}>
          <h2>{kind}</h2>
          <ul className="stack">
            {RESOURCES.filter((r) => r.kind === kind).map((r) => (
              <li key={r.id}>
                <a href={r.url} target="_blank" rel="noreferrer">
                  {r.name}
                </a>
                <p className="muted small">
                  {r.cost}. {r.use}
                </p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section>
        <h2>Data in this app</h2>
        <p className="small">
          Kanji data: KANJIDIC2 (EDRDG), CC BY-SA 4.0. Stroke order: KanjiVG by Ulrich Apel, CC
          BY-SA 3.0. JLPT lists: Jonathan Waller (tanos.co.uk), CC BY. Pitch accent: Kanjium, CC
          BY-SA 4.0. Example sentences: Tatoeba, CC BY 2.0 FR, via JMdict (EDRDG).{' '}
          <a href={`${import.meta.env.BASE_URL}data/CREDITS.md`}>Full credits</a>
        </p>
      </section>
    </Page>
  );
}
