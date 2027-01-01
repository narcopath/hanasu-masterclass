import { useEffect, useState } from 'react';

/** Runs a loader whenever `key` changes and ignores results that arrive too late. */
export function useLoad<T>(key: string, load: () => Promise<T>) {
  const [state, setState] = useState<{
    key: string;
    value?: T;
    failed?: boolean;
  }>({ key });
  useEffect(() => {
    let live = true;
    load().then(
      (value) => live && setState({ key, value }),
      () => live && setState({ key, failed: true }),
    );
    return () => {
      live = false;
    };
    // The loader is rebuilt on every render; `key` is what identifies the request.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state.key === key ? state : { key };
}
