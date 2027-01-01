import { useEffect, useRef, useState } from 'react';
import { useProgress } from '../app/store';
import { canRecord, startRecording } from '../services/recorder';
import type { Recording } from '../services/recorder';
import { canSpeak, speak, stopSpeaking } from '../services/speech';
import { SayPanel } from './components';

export interface Line {
  jp: string;
  kana: string;
  en: string;
}

/** One line at a time: hear it, say it over the model, record yourself and compare. */
export function Shadow({ lines }: { lines: readonly Line[] }) {
  const { data } = useProgress();
  const [index, setIndex] = useState(0);
  const [clip, setClip] = useState('');
  const [recording, setRecording] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const active = useRef<Recording | null>(null);
  const line = lines[index] ?? lines[0];
  const rate = data.settings.speechRate;

  useEffect(
    () => () => {
      if (clip) URL.revokeObjectURL(clip);
    },
    [clip],
  );
  // Leaving the screen must release the microphone.
  useEffect(
    () => () => {
      void active.current?.stop().then(URL.revokeObjectURL);
      stopSpeaking();
    },
    [],
  );

  if (!line) return null;

  const toggle = async () => {
    if (active.current) {
      const url = await active.current.stop();
      active.current = null;
      setRecording(false);
      setClip(url);
      return;
    }
    try {
      stopSpeaking();
      active.current = await startRecording();
      setRecording(true);
      setBlocked(false);
    } catch {
      setBlocked(true);
    }
  };
  const go = (to: number) => {
    setIndex(to);
    setClip('');
  };

  return (
    <div className="card shadow">
      <p className="muted small mono">
        Line {index + 1} / {lines.length}
      </p>
      <p className="shadow-jp jp" lang="ja">
        {line.jp}
      </p>
      {/* Show the kana line only when it adds a reading, not merely different punctuation. */}
      {/\p{Script=Han}/u.test(line.jp) && (
        <p className="reading jp" lang="ja">
          {line.kana}
        </p>
      )}
      <p className="meaning">{line.en}</p>
      <div className="row">
        {canSpeak && (
          <>
            <button type="button" className="btn primary" onClick={() => speak(line.kana, rate)}>
              Listen
            </button>
            <button type="button" className="btn" onClick={() => speak(line.kana, rate * 0.65)}>
              Slow
            </button>
          </>
        )}
        {canRecord && !active.current && !recording && (
          <button type="button" className="btn" onClick={() => void toggle()}>
            Record me
          </button>
        )}
        {recording && (
          <button type="button" className="btn rec" onClick={() => void toggle()}>
            Stop recording
          </button>
        )}
      </div>
      {clip && <audio controls src={clip} aria-label="Your recording" />}
      {blocked && <p className="hint">The microphone is blocked. Allow it to record yourself.</p>}
      <SayPanel key={index} target={{ jp: line.jp, kana: line.kana }} />
      <div className="row">
        <button
          type="button"
          className="btn small"
          disabled={index === 0}
          onClick={() => go(index - 1)}
        >
          Previous
        </button>
        <button
          type="button"
          className="btn small"
          disabled={index >= lines.length - 1}
          onClick={() => go(index + 1)}
        >
          Next line
        </button>
      </div>
    </div>
  );
}
