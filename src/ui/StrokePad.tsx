import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { BOX, checkStroke, samplePath } from '../domain/stroke';
import type { Point, StrokeVerdict } from '../domain/stroke';

type Mode = 'watch' | 'trace' | 'recall';

const FEEDBACK: Record<Exclude<StrokeVerdict, 'ok'>, string> = {
  reversed: 'Right line, wrong direction. Start from the other end.',
  position: 'Check where this stroke starts and ends.',
  shape: 'Close, but the shape or length is off.',
};

/** Stroke-order animation, tracing and writing from memory, checked stroke by stroke. */
export function StrokePad({ char, paths }: { char: string; paths: string[] }) {
  const [mode, setMode] = useState<Mode>('watch');
  const [done, setDone] = useState(0);
  const [misses, setMisses] = useState(0);
  const [slips, setSlips] = useState(0);
  const [line, setLine] = useState<Point[]>([]);
  const [note, setNote] = useState('');
  const [run, setRun] = useState(0);
  const drawing = useRef<Point[] | null>(null);
  const complete = done >= paths.length;

  const restart = (next: Mode) => {
    setMode(next);
    setDone(0);
    setMisses(0);
    setSlips(0);
    setLine([]);
    setNote('');
    setRun((r) => r + 1);
  };

  const at = (e: PointerEvent<SVGSVGElement>): Point => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * BOX,
      y: ((e.clientY - r.top) / r.height) * BOX,
    };
  };

  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (mode === 'watch' || complete) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawing.current = [at(e)];
    setLine(drawing.current);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (!drawing.current) return;
    drawing.current = [...drawing.current, at(e)];
    setLine(drawing.current);
  };
  const up = () => {
    const drawn = drawing.current;
    drawing.current = null;
    setLine([]);
    const model = paths[done];
    // A tap is not an attempt.
    if (!drawn || drawn.length < 2 || !model) return;
    const verdict = checkStroke(drawn, samplePath(model));
    if (verdict === 'ok') {
      setDone(done + 1);
      setMisses(0);
      setNote('');
    } else {
      setMisses(misses + 1);
      setSlips(slips + 1);
      setNote(FEEDBACK[verdict]);
    }
  };

  const hint = mode !== 'watch' && !complete && misses >= 2 ? paths[done] : undefined;
  return (
    <div className="writer-pro">
      <div className="modes" role="group" aria-label="Writing mode">
        {(['watch', 'trace', 'recall'] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => restart(m)}>
            {m === 'watch' ? 'Watch' : m === 'trace' ? 'Trace' : 'From memory'}
          </button>
        ))}
      </div>
      <svg
        className="genko"
        viewBox={`0 0 ${BOX} ${BOX}`}
        role="img"
        aria-label={`Writing grid for ${mode === 'recall' && !complete ? 'this character' : char}`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <path className="guide-line" d={`M${BOX / 2} 0V${BOX}M0 ${BOX / 2}H${BOX}`} />
        {mode === 'trace' && paths.map((d) => <path key={d} className="ghost-stroke" d={d} />)}
        {mode === 'watch'
          ? paths.map((d, i) => (
              <path
                key={`${run}-${d}`}
                className="ink anim"
                d={d}
                pathLength={1}
                style={{ animationDelay: `${i * 0.65}s` }}
              />
            ))
          : paths.slice(0, done).map((d) => <path key={d} className="ink" d={d} />)}
        {hint && <path className="hint-stroke" d={hint} />}
        {line.length > 1 && (
          <polyline className="live-stroke" points={line.map((p) => `${p.x},${p.y}`).join(' ')} />
        )}
      </svg>
      <p className="muted small" aria-live="polite">
        {mode === 'watch'
          ? `${paths.length} strokes`
          : complete
            ? slips === 0
              ? 'Clean: every stroke in order, first time.'
              : `Finished with ${slips} correction${slips === 1 ? '' : 's'}.`
            : note || `Stroke ${done + 1} of ${paths.length}`}
      </p>
      <button type="button" className="btn small" onClick={() => restart(mode)}>
        {mode === 'watch' ? 'Replay' : 'Start over'}
      </button>
    </div>
  );
}
