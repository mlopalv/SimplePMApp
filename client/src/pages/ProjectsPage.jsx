import { formatDate, todayIso } from '@spm/shared/format';

/** Placeholder until Feature 1 (Projects). */
export default function ProjectsPage() {
  const today = todayIso();
  return (
    <section>
      <div className="page-head">
        <h1>Projects</h1>
        <span className="muted">{formatDate(today)}</span>
      </div>
      <div className="card empty">
        <p><strong>No projects yet.</strong></p>
        <p className="muted">Creating projects arrives in Feature 1. Coming soon next!</p>
      </div>
    </section>
  );
}
