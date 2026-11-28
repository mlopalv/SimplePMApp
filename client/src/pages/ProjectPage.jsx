import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { formatDate, formatUsd } from '@spm/shared/format';
import { deleteProject, getProject } from '../api/projects.js';
import BudgetSummary from '../components/BudgetSummary.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { dateOrDash } from '../components/ProjectCard.jsx';
import ProjectFormDialog from '../components/ProjectFormDialog.jsx';
import TrafficLight from '../components/TrafficLight.jsx';

/** Project page: Overview (F1-8), Edit (F1-9), Delete (F1-10). Later features add tabs here. */
export default function ProjectPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [state, setState] = useState({ status: 'loading', project: null, error: '' });
  const [dialog, setDialog] = useState(null); // 'edit' | 'delete' | null

  useEffect(() => {
    const ctrl = new AbortController();
    setState({ status: 'loading', project: null, error: '' });
    getProject(id, { signal: ctrl.signal })
      .then((project) => setState({ status: 'ok', project, error: '' }))
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setState({ status: err.status === 404 ? 'notfound' : 'error', project: null, error: err.message });
      });
    return () => ctrl.abort();
  }, [id]);

  if (state.status === 'loading') return <p className="muted">Loading project…</p>;
  if (state.status === 'notfound') {
    return (
      <section className="card empty">
        <h1>Project not found</h1>
        <p><Link to="/projects">Back to projects</Link></p>
      </section>
    );
  }
  if (state.status === 'error') return <div className="card form-error" role="alert">Could not load the project: {state.error}</div>;

  const p = state.project;
  return (
    <section>
      <p className="breadcrumb"><Link to="/projects">Projects</Link> / #{p.id}</p>
      <div className="page-head">
        <div className="title-row">
          <h1>{p.name}</h1>
          <TrafficLight status={p.latestStatus} showLabel />
        </div>
        <div className="actions">
          <button type="button" onClick={() => setDialog('edit')}>Edit project</button>
          <button type="button" className="danger" onClick={() => setDialog('delete')}>Delete</button>
        </div>
      </div>

      <nav className="tabs" aria-label="Project sections">
        <span className="tab active" aria-current="page">Overview</span>
      </nav>

      <div className="grid">
        <div className="card span-all">
          <h2>Scope</h2>
          <p className="scope-full">{p.scopeDescription}</p>
        </div>
        <div className="card">
          <h2>Dates <span className="muted small">(from activities)</span></h2>
          <dl className="kv">
            <dt>Planned start</dt><dd>{dateOrDash(p.plannedStartDate)}</dd>
            <dt>Planned finish</dt><dd>{dateOrDash(p.plannedEndDate)}</dd>
            <dt>Actual finish</dt><dd>{p.actualEndDate ? formatDate(p.actualEndDate) : <span className="muted">Not finished</span>}</dd>
          </dl>
        </div>
        <div className="card">
          <h2>Budget (USD)</h2>
          <dl className="kv">
            <dt>Baseline</dt><dd>{formatUsd(p.budgetBaseline)}</dd>
            <dt>Executed</dt><dd>{formatUsd(p.budgetExecuted)}</dd>
            <dt>Used</dt><dd>{p.budgetUsedPercent === null ? '-' : `${p.budgetUsedPercent}%`}</dd>
            <dt>Remaining</dt><dd className={p.budgetRemaining < 0 ? 'over-text' : ''}>{formatUsd(p.budgetRemaining)}</dd>
          </dl>
          <BudgetSummary project={p} />
        </div>
      </div>

      {dialog === 'edit' && (
        <ProjectFormDialog
          project={p}
          onClose={() => setDialog(null)}
          onSaved={(project) => { setState({ status: 'ok', project, error: '' }); setDialog(null); }}
        />
      )}
      {dialog === 'delete' && (
        <ConfirmDialog
          title="Delete project"
          message={`Delete project "${p.name}"? This permanently deletes the project and everything in it. This cannot be undone.`}
          onClose={() => setDialog(null)}
          onConfirm={async () => { await deleteProject(p.id); navigate('/projects'); }}
        />
      )}
    </section>
  );
}
