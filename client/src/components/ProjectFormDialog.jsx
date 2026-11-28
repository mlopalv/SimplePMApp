import { useState } from 'react';
import { validateProject } from '@spm/shared/projects';
import { ApiError } from '../api/client.js';
import { createProject, updateProject } from '../api/projects.js';
import Modal from './Modal.jsx';

const money = (n) => (n === null || n === undefined ? '' : Number(n).toFixed(2));

/** New / Edit project form (F1-1, F1-2, F1-3, F1-4, F1-9). */
export default function ProjectFormDialog({ project, onSaved, onClose }) {
  const editing = Boolean(project);
  const [values, setValues] = useState({
    name: project?.name ?? '',
    scopeDescription: project?.scopeDescription ?? '',
    budgetBaseline: money(project?.budgetBaseline),
    budgetExecuted: editing ? money(project.budgetExecuted) : '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setFormError('');
    const check = validateProject(values);
    setErrors(check.errors);
    if (Object.keys(check.errors).length) return;
    setSaving(true);
    try {
      const saved = editing ? await updateProject(project.id, values) : await createProject(values);
      onSaved(saved);
    } catch (err) {
      if (err instanceof ApiError && err.body?.error?.fields) setErrors(err.body.error.fields);
      else setFormError(err.message || 'Could not save the project');
      setSaving(false);
    }
  }

  const field = (name, label, input, hint) => (
    <label className={`field ${errors[name] ? 'invalid' : ''}`}>
      <span>{label}</span>
      {input}
      {hint && <span className="hint">{hint}</span>}
      {errors[name] && <span className="error-msg">{errors[name]}</span>}
    </label>
  );

  return (
    <Modal title={editing ? `Edit project #${project.id}` : 'New project'} onClose={saving ? () => {} : onClose}>
      <form onSubmit={submit} noValidate>
        <div className="form-grid">
          <div className="full">
            {field('name', 'Name *', <input name="name" value={values.name} onChange={set('name')} autoComplete="off" />)}
          </div>
          <div className="full">
            {field('scopeDescription', 'Scope description *', <textarea name="scopeDescription" rows={5} value={values.scopeDescription} onChange={set('scopeDescription')} />)}
          </div>
          {field('budgetBaseline', 'Budget baseline (USD) *', <input name="budgetBaseline" inputMode="decimal" value={values.budgetBaseline} onChange={set('budgetBaseline')} placeholder="e.g. 250000.00" />)}
          {field('budgetExecuted', 'Budget executed (USD)', <input name="budgetExecuted" inputMode="decimal" value={values.budgetExecuted} onChange={set('budgetExecuted')} placeholder="0.00" />, 'Leave empty for $0.00')}
          <p className="full muted form-note">Planned start, planned finish and actual finish dates are calculated from the project's activities.</p>
        </div>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <div className="modal-actions">
          <button type="button" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  );
}
