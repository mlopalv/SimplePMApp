import { useEffect, useState } from 'react';
import { getHealth } from './client.js';

/** Checks the server once on load. state: 'loading' | 'ok' | 'error'. */
export function useHealth() {
  const [result, setResult] = useState({ state: 'loading', health: null });
  useEffect(() => {
    const ctrl = new AbortController();
    getHealth({ signal: ctrl.signal })
      .then((health) => setResult({ state: health?.status === 'ok' ? 'ok' : 'error', health }))
      .catch((err) => { if (err.name !== 'AbortError') setResult({ state: 'error', health: null }); });
    return () => ctrl.abort();
  }, []);
  return result;
}
