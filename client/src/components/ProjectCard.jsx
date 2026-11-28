import { Link } from 'react-router';
import { formatDate } from '@spm/shared/format';
import BudgetSummary from './BudgetSummary.jsx';
import TrafficLight from './TrafficLight.jsx';

const SCOPE_PREVIEW = 120;
export const dateOrDash = (iso) => formatDate(iso) || '-';
export const plannedRange = (p) => (p.plannedStartDate || p.plannedEndDate ? `${dateOrDash(p.plannedStartDate)} → ${dateOrDash(p.plannedEndDate)}` : '-');

export default function ProjectCard({ project }) {
  const scope = project.scopeDescription;
  return (
    <article className="card project-card">
      <div className="card-head">
        <h2><Link to={`/projects/${project.id}`} className="stretched">{project.name}</Link></h2>
        <TrafficLight status={project.latestStatus} />
      </div>
      <p className="muted scope-preview">{scope.length > SCOPE_PREVIEW ? `${scope.slice(0, SCOPE_PREVIEW)}…` : scope}</p>
      <dl className="kv">
        <dt>Planned</dt><dd>{plannedRange(project)}</dd>
        <dt>Finished</dt><dd>{project.actualEndDate ? formatDate(project.actualEndDate) : <span className="muted">Not finished</span>}</dd>
        <dt>Budget</dt><dd><BudgetSummary project={project} /></dd>
        <dt>Status</dt><dd className="muted">No status yet</dd>
      </dl>
    </article>
  );
}
