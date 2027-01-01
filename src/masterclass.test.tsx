import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { clearDeckCache } from './services/decks';
import { STORAGE_KEY, loadProgress } from './services/storage';

const go = (hash: string) =>
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });

const files = import.meta.glob<unknown>('../public/data/*.json', {
  eager: true,
  import: 'default',
});

beforeEach(() => {
  clearDeckCache();
  vi.stubGlobal('fetch', (url: string) => {
    const body = files[`../public/${url.slice(url.indexOf('data/'))}`];
    return Promise.resolve({ ok: body !== undefined, json: () => Promise.resolve(body) });
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('masterclass', () => {
  it('ticks a task and remembers it', async () => {
    const user = userEvent.setup();
    render(<App />);
    go('#/module/vowels');
    await user.click(screen.getByRole('checkbox', { name: /Record each pair/ }));
    expect(loadProgress(window.localStorage).course).toHaveProperty(['vowels.record']);
  });

  it('adds a library word to reviews and serves it back when due', async () => {
    const user = userEvent.setup();
    render(<App />);
    go('#/deck/words/n5');
    await user.click(await screen.findByRole('button', { name: 'Add 会う to reviews' }));
    const saved = loadProgress(window.localStorage);
    expect(Object.keys(saved.srs)).toEqual(['lv:n5:会う|あう']);

    saved.srs['lv:n5:会う|あう']!.due = 0;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    document.body.innerHTML = '';
    render(<App />);
    go('#/review');
    expect(await screen.findByRole('button', { name: 'Review 1 due' })).toBeInTheDocument();
  });

  it('opens a kanji with its stroke pad', async () => {
    render(<App />);
    go('#/glyph/n5/日');
    expect(await screen.findByRole('img', { name: 'Writing grid for 日' })).toBeInTheDocument();
  });
});
