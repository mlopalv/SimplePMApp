import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { formatDate, todayIso } from '@spm/shared/format';
import { listProjects } from '../api/projects.js';
import ProjectCard from '../components/ProjectCard.jsx';
import ProjectFormDialog from '../components/ProjectFormDialog.jsx';

/** Projects list (F1-6) with "+ New project" (F1-1). */
export default function ProjectsPage() {
  const navigate = useNavigate();
  const [state, setState] = useState({ status: 'loading', projects: [], error: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    listProjects({ signal: ctrl.signal })
      .then((projects) => setState({ status: 'ok', projects, error: '' }))
      .catch((err) => { if (err.name !== 'AbortError') setState({ status: 'error', projects: [], error: err.message }); });
    return () => ctrl.abort();
  }, []);

  const newButton = <button type="button" className="primary" onClick={() => setCreating(true)}>+ New project</button>;

  return (
    <section>
      <div className="page-head">
        <h1>Projects</h1>
        <div className="actions">
          <span className="muted today">{formatDate(todayIso())}</span>
          {state.status === 'ok' && state.projects.length > 0 && newButton}
        </div>
      </div>

      {state.status === 'loading' && <p className="muted">Loading projects…</p>}
      {state.status === 'error' && <div className="card form-error" role="alert">Could not load projects: {state.error}</div>}
      {state.status === 'ok' && state.projects.length === 0 && (
        <div className="card empty">
          <p><strong>No projects yet.</strong></p>
          <p className="muted">Create your first project to get started.</p>
          <p>{newButton}</p>
        </div>
      )}
      {state.status === 'ok' && state.projects.length > 0 && (
        <div className="grid">
          {state.projects.map((p) => <ProjectCard key={p.id} project={p} />)}
        </div>
      )}

      {creating && (
        <ProjectFormDialog
          onClose={() => setCreating(false)}
          onSaved={(project) => navigate(`/projects/${project.id}`)}
        />
      )}
    </section>
  );
}
