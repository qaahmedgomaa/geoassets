import { useCallback, useEffect, useState } from 'react';
import { ApiError } from './client';

// Server data per page (technical-spec 1.6): loading / error / data, reload for "Try again", refresh in the
// background. No global cache. The data belongs to the request it came from: when the inputs change (another page,
// other filters), the screen shows loading at once instead of the old rows.
export type QueryState<T> =
  | { status: 'loading' }
  | { status: 'error'; error: ApiError }
  | { status: 'success'; data: T };

type Stored<T> = { key: string; state: QueryState<T> };

export function useApiQuery<T>(load: (signal: AbortSignal) => Promise<T>, deps: readonly unknown[] = []) {
  const key = JSON.stringify(deps);
  const [stored, setStored] = useState<Stored<T>>({ key, state: { status: 'loading' } });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal)
      .then((data) => setStored({ key, state: { status: 'success', data } }))
      .catch((e: unknown) => {
        if (controller.signal.aborted) return;
        setStored({ key, state: { status: 'error', error: e instanceof ApiError ? e : new ApiError(0, 'client', 'MSG-28') } });
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller lists what the request depends on (key)
  }, [attempt, key]);

  /** "Try again": shows loading, then loads again. */
  const reload = useCallback(() => {
    setStored((s) => ({ key: s.key, state: { status: 'loading' } }));
    setAttempt((n) => n + 1);
  }, []);

  /** Loads again in the background: the current data stays on screen (focus is not lost after a dialog). */
  const refresh = useCallback(() => setAttempt((n) => n + 1), []);

  const state: QueryState<T> = stored.key === key ? stored.state : { status: 'loading' };
  return { state, reload, refresh };
}
