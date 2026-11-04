import { useEffect, useState } from 'react';

// The caller memoizes load. Keyed state hides old results immediately on account,
// route or filter changes; abort plus disposal guards prevent late-response leaks.
export function useResource<T>(
  key: string,
  load: (signal: AbortSignal) => Promise<T>,
) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{
    key: string;
    data?: T;
    error?: boolean;
  }>({ key: '' });
  const requestKey = `${key}:${attempt}`;
  useEffect(() => {
    const controller = new AbortController();
    let disposed = false;
    void load(controller.signal)
      .then((data) => {
        if (!disposed) setState({ key: requestKey, data });
      })
      .catch(() => {
        if (!disposed) setState({ key: requestKey, error: true });
      });
    return () => {
      disposed = true;
      controller.abort();
    };
  }, [load, requestKey]);
  return {
    data: state.key === requestKey ? state.data : undefined,
    error: state.key === requestKey && Boolean(state.error),
    loading: state.key !== requestKey,
    retry: () => setAttempt((value) => value + 1),
  };
}
