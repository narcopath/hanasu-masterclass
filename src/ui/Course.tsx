import { useProgress } from '../app/store';
import { MODULES, PHASES, moduleDone, taskKey } from '../content/course';
import { resourceById } from '../content/resources';
import { Link, Page, ProgressBar } from './components';
import { Shadow } from './Shadow';

export function CourseHub() {
  const { data } = useProgress();
  const done = MODULES.filter((m) => moduleDone(m, data.course)).length;
  const next = MODULES.find((m) => !moduleDone(m, data.course));
  return (
    <Page title="Masterclass" kicker="From first sound to fluent speech">
      <div className="card course-hero">
        <p className="label">
          {done} of {MODULES.length} modules complete
        </p>
        <ProgressBar value={done} max={MODULES.length} label="Course progress" />
        {next ? (
          <Link to={{ name: 'module', id: next.id }} className="btn primary wide">
            {done === 0 ? 'Begin' : 'Continue'}: {next.title}
          </Link>
        ) : (
          <p>Every module is ticked. Keep reviewing and keep talking.</p>
        )}
        <p className="muted small">
          Each day: reviews first, then one module step, then ten minutes of speaking aloud.{' '}
          <Link to={{ name: 'resources' }}>Companion resources</Link>
        </p>
      </div>
      {PHASES.map((phase, i) => (
        <section key={phase.id} aria-label={phase.title}>
          <div className="level-head">
            <span className="level-badge mono">{i}</span>
            <div>
              <h2>{phase.title}</h2>
              <p className="muted small">
                {phase.level} · {phase.time}
              </p>
            </div>
          </div>
          <ol className="modules">
            {phase.modules.map((m) => {
              const ticked = m.tasks.filter((k) => data.course[taskKey(m.id, k.id)]).length;
              return (
                <li key={m.id}>
                  <Link to={{ name: 'module', id: m.id }} className="module-row">
                    <span>
                      <b>{m.title}</b>
                      <span className="muted small">{m.canDo}</span>
                    </span>
                    <span className={ticked === m.tasks.length ? 'count done mono' : 'count mono'}>
                      {ticked}/{m.tasks.length}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <p className="hint">Before moving on: {phase.gate}</p>
        </section>
      ))}
    </Page>
  );
}

export function ModulePage({ id }: { id: string }) {
  const { data, toggleTask } = useProgress();
  const index = MODULES.findIndex((m) => m.id === id);
  const m = MODULES[index];
  const back = { name: 'course' } as const;
  if (!m)
    return (
      <Page title="Not found" back={back}>
        <p>That module does not exist.</p>
      </Page>
    );
  const next = MODULES[index + 1];
  return (
    <Page title={m.title} kicker={m.canDo} back={back}>
      <section className="prose" aria-label="Understand">
        <h2>Understand</h2>
        {m.teach.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>
      <section aria-label="Shadow">
        <h2>Shadow</h2>
        <Shadow lines={m.lines} />
      </section>
      <section aria-label="Do">
        <h2>Do</h2>
        <ul className="tasks">
          {m.tasks.map((task) => {
            const key = taskKey(m.id, task.id);
            return (
              <li key={task.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={data.course[key] !== undefined}
                    onChange={() => toggleTask(key)}
                  />
                  <span>{task.text}</span>
                </label>
                {task.to && (
                  <Link to={task.to} className="btn small">
                    Open
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section aria-label="Go deeper">
        <h2>Go deeper</h2>
        <ul className="stack">
          {m.resources.map((rid) => {
            const r = resourceById(rid);
            return (
              r && (
                <li key={rid}>
                  <a href={r.url} target="_blank" rel="noreferrer">
                    {r.name}
                  </a>{' '}
                  <span className="muted small">
                    {r.cost}. {r.use}
                  </span>
                </li>
              )
            );
          })}
        </ul>
      </section>
      {next && (
        <Link to={{ name: 'module', id: next.id }} className="btn wide">
          Next module: {next.title}
        </Link>
      )}
    </Page>
  );
}
