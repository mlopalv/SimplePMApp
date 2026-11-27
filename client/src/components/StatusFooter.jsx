import { useHealth } from '../api/useHealth.js';

/** Footer showing whether the local server and database are reachable (F0-5, F0-6). */
export default function StatusFooter() {
  const { state, health } = useHealth();
  return (
    <footer className="statusbar" role="contentinfo">
      {state === 'loading' && <span className="muted">Checking server…</span>}
      {state === 'ok' && (
        <span className="status-ok">
          <span className="status-dot" aria-hidden="true" />
          Server connected · database schema v{health.database.schemaVersion} · Simple PM v{health.version}
        </span>
      )}
      {state === 'error' && (
        <span className="status-error" role="alert">
          <span className="status-dot" aria-hidden="true" />
          Server not reachable. Is it running? Start it with <code>npm start</code>.
        </span>
      )}
    </footer>
  );
}
