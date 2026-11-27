/* Simple PM: clickable prototype (Features v1.4).
 * Throwaway code: vanilla JS, data kept in memory and in localStorage.
 * The real app will be React + Express + SQLite (see ../uml/index.html).
 */
'use strict';

// ---------- Constants ----------
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ACTIVITY_STATUS = { NOT_STARTED: 'Not started', IN_PROGRESS: 'In progress', COMPLETED: 'Completed' };
const ACTIVITY_COLORS = { GRAY: 'Gray (not started)', GREEN: 'Green (on plan)', YELLOW: 'Yellow (at risk)', RED: 'Red (delayed)', BLUE: 'Blue (completed)' };
const RAG = { GREEN: 'Green: on track, on budget', YELLOW: 'Yellow: time or budget at risk', RED: 'Red: time or budget not met' };
const LEVELS = { HIGH: 'High', MEDIUM: 'Medium', LOW: 'Low' };
const RISK_ACTIONS = { MITIGATE: 'Mitigate', AVOID: 'Avoid', TRANSFER: 'Transfer', ACCEPT: 'Accept', ESCALATE: 'Escalate' };
const OPEN_CLOSED = { OPEN: 'Open', CLOSED: 'Closed' };
const MS_COLORS = { blue: 'Blue', purple: 'Purple', teal: 'Teal', orange: 'Orange', pink: 'Pink' };
const MS_HEX = { blue: '#2f6fde', purple: '#7b4fd6', teal: '#138a8a', orange: '#e2760f', pink: '#d0418b' };
const SCALES = ['Day', 'Week', 'Month', 'Year'];
const STORAGE_KEY = 'simple-pm-prototype-v4'; // v4 = Features v1.4 sample data

// ---------- Sample data ----------
function sampleData() {
  const data = {
    seq: 100,
    projects: [
      { id: 1, name: 'CRM Migration', scopeDescription: 'Move customer data and sales processes from the legacy CRM to the new cloud CRM. Includes data cleansing, integration with billing, and user training for 120 sales staff.', budgetBaseline: 250000.00, budgetExecuted: 96512.75 },
      { id: 2, name: 'Office Relocation', scopeDescription: 'Relocate the head office (80 people) to the new building, including network, furniture and moving logistics.', budgetBaseline: 80000.00, budgetExecuted: 71030.40 },
    ],
    activities: [
      { id: 20, projectId: 1, name: 'Requirements workshops', owner: 'Ana Torres', startDate: '2026-10-05', endDate: '2026-10-30', actualEndDate: '2026-10-30', status: 'COMPLETED', color: 'BLUE' },
      { id: 21, projectId: 1, name: 'Solution design', owner: 'Luis Gómez', startDate: '2026-10-19', endDate: '2026-11-13', actualEndDate: '2026-11-18', status: 'COMPLETED', color: 'YELLOW' },
      { id: 22, projectId: 1, name: 'Data cleansing', owner: 'Data team', startDate: '2026-11-09', endDate: '2026-12-18', actualEndDate: '', status: 'IN_PROGRESS', color: 'RED' },
      { id: 23, projectId: 1, name: 'Billing integration', owner: 'Integration team', startDate: '2026-11-23', endDate: '2027-01-22', actualEndDate: '', status: 'IN_PROGRESS', color: 'GREEN' },
      { id: 24, projectId: 1, name: 'Data migration runs', owner: 'Data team', startDate: '2027-01-04', endDate: '2027-01-29', actualEndDate: '', status: 'NOT_STARTED', color: 'GRAY' },
      { id: 25, projectId: 1, name: 'User training', owner: 'HR / Ana Torres', startDate: '2027-02-08', endDate: '2027-03-05', actualEndDate: '', status: 'NOT_STARTED', color: 'GRAY' },
      { id: 26, projectId: 2, name: 'Network installation', owner: 'IT', startDate: '2026-10-01', endDate: '2026-11-15', actualEndDate: '', status: 'IN_PROGRESS', color: 'RED' },
      { id: 27, projectId: 2, name: 'Furniture delivery', owner: 'Facilities', startDate: '2026-11-16', endDate: '2026-12-05', actualEndDate: '', status: 'NOT_STARTED', color: 'GRAY' },
      { id: 28, projectId: 2, name: 'Move execution', owner: 'Facilities / movers', startDate: '2026-12-07', endDate: '2026-12-13', actualEndDate: '', status: 'NOT_STARTED', color: 'GRAY' },
    ],
    milestones: [
      { id: 10, projectId: 1, activityId: 21, name: 'Design approved', date: '2026-11-13', color: 'blue' },
      { id: 14, projectId: 1, activityId: 23, name: 'Billing API connected', date: '2026-12-18', color: 'pink' },
      { id: 11, projectId: 1, activityId: 24, name: 'Data migrated', date: '2027-01-29', color: 'purple' },
      { id: 12, projectId: 1, activityId: 25, name: 'Go-live', date: '2027-03-05', color: 'orange' },
      { id: 13, projectId: 2, activityId: 28, name: 'Move weekend', date: '2026-12-12', color: 'teal' },
    ],
    risks: [
      { id: 30, projectId: 1, description: 'Legacy data quality is worse than estimated', owner: 'Data team lead', impact: 'HIGH', probability: 'HIGH', action: 'MITIGATE', status: 'OPEN', openDate: '2026-10-12', closingDate: '' },
      { id: 31, projectId: 1, description: 'Billing vendor API changes during the project', owner: 'Integration lead', impact: 'MEDIUM', probability: 'LOW', action: 'ACCEPT', status: 'OPEN', openDate: '2026-10-20', closingDate: '' },
      { id: 32, projectId: 1, description: 'Key sales users unavailable for UAT in March', owner: 'Sales director', impact: 'HIGH', probability: 'MEDIUM', action: 'ESCALATE', status: 'OPEN', openDate: '2026-11-02', closingDate: '' },
      { id: 33, projectId: 2, description: 'Building permit delayed', owner: 'Facilities manager', impact: 'HIGH', probability: 'LOW', action: 'TRANSFER', status: 'CLOSED', openDate: '2026-09-05', closingDate: '2026-10-10' },
    ],
    issues: [
      { id: 40, projectId: 1, riskId: 30, description: '18% of customer records have duplicate tax IDs', owner: 'Data team lead', status: 'OPEN', openDate: '2026-11-16', closingDate: '' },
      { id: 41, projectId: 1, riskId: null, description: 'Design sign-off slipped 3 working days', owner: 'Luis Gómez', status: 'CLOSED', openDate: '2026-11-13', closingDate: '2026-11-18' },
      { id: 42, projectId: 2, riskId: null, description: 'Network switches delivered with wrong model', owner: 'IT', status: 'OPEN', openDate: '2026-11-10', closingDate: '' },
    ],
    followUps: [
      { id: 50, projectId: 1, date: '2026-11-06', overallStatus: 'GREEN', statusSummary: 'Requirements complete; design on track.', progress: 'All 6 requirements workshops done and signed off.', nextSteps: 'Finish solution design.\nStart data cleansing.', riskIds: [30, 31], issueIds: [] },
      { id: 51, projectId: 1, date: '2026-11-20', overallStatus: 'YELLOW', statusSummary: 'Design approved 3 days late. Data cleansing is behind because of duplicate records; go-live date is still achievable if cleansing recovers by mid-December.', progress: 'Solution design approved on 18-Nov.\nData cleansing 35% done (plan: 50%).\nBilling integration kick-off held.', nextSteps: 'Add 2 temporary data analysts.\nAgree de-duplication rules with Finance.\nConfirm UAT users with Sales director.', riskIds: [30, 32], issueIds: [40] },
      { id: 52, projectId: 2, date: '2026-11-18', overallStatus: 'RED', statusSummary: 'Network installation late; budget almost used.', progress: 'Cabling 90% done.', nextSteps: 'Get replacement switches by 30-Nov.', riskIds: [], issueIds: [42] },
    ],
  };
  // Give sample follow-ups their snapshots. Follow-up 50 shows an older state, to demo that snapshots are frozen.
  data.followUps.forEach(f => { f.snapshot = takeSnapshot(data, f.projectId, f.riskIds, f.issueIds, f.date + 'T17:00:00'); });
  const old = data.followUps[0].snapshot;
  Object.assign(old.activities.find(a => a.id === 21), { status: 'IN_PROGRESS', actualEndDate: '', color: 'GREEN' });
  Object.assign(old.activities.find(a => a.id === 22), { status: 'NOT_STARTED', color: 'GRAY' });
  old.activities = old.activities.filter(a => a.id !== 23);
  old.milestones = old.milestones.filter(m => m.activityId !== 23);
  old.project.budgetExecuted = 61200.00;
  old.project.actualEndDate = '';
  return data;
}

// ---------- Store ----------
let db; // initialised at the bottom, once all helpers are defined
function load() {
  try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) return JSON.parse(raw); } catch (e) { /* storage blocked */ }
  return sampleData();
}
function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); } catch (e) { /* ignore */ } }
const nextId = () => ++db.seq;
const byProject = (list, pid, src = db) => src[list].filter(x => x.projectId === pid);
const find = (list, id, src = db) => src[list].find(x => x.id === id);
const clone = o => JSON.parse(JSON.stringify(o));

// ---------- Helpers ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function fmtDate(iso) { // 2026-11-22 -> 22-Nov, 2026
  if (!iso) return '';
  const [y, m, d] = iso.slice(0, 10).split('-');
  return `${d}-${MONTHS[+m - 1]}, ${y}`;
}
const fmtDateTime = iso => iso ? `${fmtDate(iso)} ${iso.slice(11, 16)}` : '';
const money = n => (Number(n) || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const isoLocal = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const today = () => isoLocal(new Date());
const nowIso = () => { const d = new Date(); return `${isoLocal(d)}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:00`; };
const pctUsed = p => p.budgetBaseline ? Math.round(p.budgetExecuted / p.budgetBaseline * 100) : 0;
const latestFollowUp = pid => byProject('followUps', pid).sort((a, b) => b.date.localeCompare(a.date))[0];
const traffic = s => `<span class="traffic" title="${esc(RAG[s] || 'No status yet')}">${['RED', 'YELLOW', 'GREEN'].map(c => `<span class="${c} ${s === c ? 'on' : ''}"></span>`).join('')}</span>`;
const dot = c => `<span class="dot ${c}"></span>`;
const msDot = c => `<span class="dot" style="background:${MS_HEX[c]}"></span>`;
const badge = (txt, cls) => `<span class="badge ${cls || ''}">${esc(txt)}</span>`;
const dash = '<span class="muted">-</span>';
const byStart = (a, b) => a.startDate.localeCompare(b.startDate) || a.endDate.localeCompare(b.endDate);
function toast(msg) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2000);
}

/* Project dates are calculated from activities (Features v1.2).
 * Actual finish: only when ALL activities are completed (Features v1.3). */
function projectDates(pid, src = db) {
  const acts = byProject('activities', pid, src);
  if (!acts.length) return { plannedStartDate: '', plannedEndDate: '', actualEndDate: '' };
  const allDone = acts.every(a => a.status === 'COMPLETED' && a.actualEndDate);
  return {
    plannedStartDate: acts.map(a => a.startDate).sort()[0],
    plannedEndDate: acts.map(a => a.endDate).sort().at(-1),
    actualEndDate: allDone ? acts.map(a => a.actualEndDate).sort().at(-1) : '',
  };
}

/* Snapshot = frozen copy of everything the report shows (Features v1.3). */
function takeSnapshot(src, pid, riskIds, issueIds, takenAt = nowIso()) {
  const p = find('projects', pid, src);
  return {
    takenAt,
    project: { ...clone(p), ...projectDates(pid, src) },
    activities: clone(byProject('activities', pid, src)),
    milestones: clone(byProject('milestones', pid, src)),
    risks: clone(riskIds.map(id => find('risks', id, src)).filter(Boolean)),
    issues: clone(issueIds.map(id => find('issues', id, src)).filter(Boolean)),
  };
}

// ---------- Timeline (own component, static HTML + SVG, view-only) ----------
const DAY_MS = 86400000;
const dayNum = iso => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / DAY_MS;
const numDate = n => new Date(n * DAY_MS); // read with getUTC*
const PX_PER_DAY = { Day: 28, Week: 9, Month: 3.2, Year: 0.75 };
function rangeFor(min, max, scale) {
  const d0 = numDate(min), d1 = numDate(max);
  const utc = (y, m, d) => Date.UTC(y, m, d) / DAY_MS;
  switch (scale) {
    case 'Day': return [min - 3, max + 4];
    case 'Week': { const s = min - ((d0.getUTCDay() + 6) % 7) - 7; const e = max + (7 - ((d1.getUTCDay() + 6) % 7)) + 7; return [s, e]; }
    case 'Month': return [utc(d0.getUTCFullYear(), d0.getUTCMonth(), 1), utc(d1.getUTCFullYear(), d1.getUTCMonth() + 1, 1)];
    default: return [utc(d0.getUTCFullYear(), Math.floor(d0.getUTCMonth() / 3) * 3, 1), utc(d1.getUTCFullYear(), Math.floor(d1.getUTCMonth() / 3) * 3 + 3, 1)];
  }
}
function timelineHtml(activities, milestones, scale, todayIso = today()) {
  const acts = [...activities].sort(byStart);
  if (!acts.length) return '<div class="tl-empty">No activities yet. Add one and it appears here right away.</div>';
  const px = PX_PER_DAY[scale];
  const all = [...acts.flatMap(a => [a.startDate, a.endDate]), ...milestones.map(m => m.date)].map(dayNum);
  const [start, end] = rangeFor(Math.min(...all), Math.max(...all), scale);
  const HDR = 44, ROW = 30;
  const W = Math.round((end - start) * px), H = HDR + acts.length * ROW;
  const x = n => ((n - start) * px).toFixed(1);
  const parts = [`<rect class="tl-hdr" x="0" y="0" width="${W}" height="${HDR}"/>`];
  acts.forEach((a, i) => { if (i % 2) parts.push(`<rect class="tl-row alt" x="0" y="${HDR + i * ROW}" width="${W}" height="${ROW}"/>`); });
  // Header and grid: top row = months (Day/Week) or years (Month/Year); bottom row = days / weeks / months / quarters
  for (let n = start; n < end; n++) {
    const d = numDate(n), dd = d.getUTCDate(), mm = d.getUTCMonth(), yy = d.getUTCFullYear();
    const major = (scale === 'Day' || scale === 'Week') ? (dd === 1 || n === start) : ((dd === 1 && mm === 0) || n === start);
    const minor = scale === 'Day' ? true : scale === 'Week' ? d.getUTCDay() === 1 : scale === 'Month' ? dd === 1 : (dd === 1 && mm % 3 === 0);
    if (major) {
      parts.push(`<line class="tl-grid major" x1="${x(n)}" y1="0" x2="${x(n)}" y2="${H}"/>`);
      parts.push(`<text class="tl-lbl major" x="${+x(n) + 4}" y="15">${(scale === 'Day' || scale === 'Week') ? `${MONTHS[mm]} ${yy}` : yy}</text>`);
    } else if (minor) {
      parts.push(`<line class="tl-grid" x1="${x(n)}" y1="22" x2="${x(n)}" y2="${H}"/>`);
    }
    if (minor) {
      const lbl = scale === 'Day' ? dd : scale === 'Week' ? dd : scale === 'Month' ? MONTHS[mm] : `Q${mm / 3 + 1}`;
      parts.push(`<text class="tl-lbl" x="${+x(n) + 3}" y="37">${lbl}</text>`);
    }
  }
  parts.push(`<line class="tl-hdr-line" x1="0" y1="${HDR}" x2="${W}" y2="${HDR}"/>`);
  // Bars and milestone diamonds (on their activity's row)
  acts.forEach((a, i) => {
    const y = HDR + i * ROW, s = dayNum(a.startDate), e = dayNum(a.endDate) + 1;
    const w = Math.max((e - s) * px, 3).toFixed(1);
    parts.push(`<rect class="tl-bar ${a.color}" x="${x(s)}" y="${y + 8}" width="${w}" height="14"><title>${esc(a.name)} · ${esc(a.owner)}\n${fmtDate(a.startDate)} → ${fmtDate(a.endDate)} · ${ACTIVITY_STATUS[a.status]}</title></rect>`);
    milestones.filter(m => m.activityId === a.id).forEach(m => {
      const cx = +x(dayNum(m.date) + 0.5), cy = y + ROW / 2, r = 7;
      parts.push(`<g><title>Milestone: ${esc(m.name)} · ${fmtDate(m.date)}</title><polygon class="tl-ms" fill="${MS_HEX[m.color]}" points="${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}"/>`
        + `<text class="tl-ms-lbl" fill="${MS_HEX[m.color]}" x="${cx + r + 3}" y="${cy + 4}">${esc(m.name)}</text></g>`);
    });
  });
  // Today line (blue)
  const t = dayNum(todayIso);
  if (t >= start && t < end) {
    const tx = x(t + 0.5);
    parts.push(`<line class="tl-today" x1="${tx}" y1="22" x2="${tx}" y2="${H}"><title>Today ${fmtDate(todayIso)}</title></line><text class="tl-today-lbl" x="${+tx + 3}" y="${HDR - 2}">Today</text>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${parts.join('')}</svg>`;
  const side = `<table><thead><tr><th>Activity</th><th>Owner</th><th>Start</th><th>End</th><th>Status</th></tr></thead><tbody>${acts.map(a => {
    const ms = milestones.filter(m => m.activityId === a.id).length;
    return `<tr><td><span class="tl-dot ${a.color}"></span>${esc(a.name)}${ms ? ` <span class="ms-list">◆${ms}</span>` : ''}</td><td>${esc(a.owner)}</td><td>${fmtDate(a.startDate)}</td><td>${fmtDate(a.endDate)}</td><td>${ACTIVITY_STATUS[a.status]}</td></tr>`;
  }).join('')}</tbody></table>`;
  return `<div class="tl-wrap"><div class="tl-side">${side}</div><div class="tl-bars">${svg}</div></div>`; // activity column on the LEFT (Features v1.3)
}
// Scroll the bars so the today line (or the start) is in view
function scrollTimelineToToday(root) {
  root.querySelectorAll('.tl-bars').forEach(el => {
    const line = el.querySelector('.tl-today');
    if (line) el.scrollLeft = Math.max(0, +line.getAttribute('x1') - el.clientWidth / 3);
  });
}

// ---------- Modal form builder ----------
/* field: { key, label, type: text|textarea|number|date|select|radio|checks|checkbox|info, options, required, hint, full } */
function openForm({ title, fields, values = {}, validate, onSave, saveLabel = 'Save', persist = true }) {
  const root = document.getElementById('modal-root');
  const input = f => {
    const v = values[f.key] ?? '';
    switch (f.type) {
      case 'info': return `<div class="muted" style="font-weight:400">${f.html}</div>`;
      case 'textarea': return `<textarea name="${f.key}">${esc(v)}</textarea>`;
      case 'checkbox': return `<label style="font-weight:400;display:flex;gap:8px;align-items:center"><input type="checkbox" name="${f.key}" ${v ? 'checked' : ''}>${esc(f.text)}</label>`;
      case 'select': return `<select name="${f.key}">${f.allowEmpty ? '<option value="">(none)</option>' : ''}${Object.entries(f.options).map(([k, l]) => `<option value="${esc(k)}" ${String(v) === String(k) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
      case 'radio': return `<div class="${f.colors ? 'color-picker' : 'rag-picker'}">${Object.entries(f.options).map(([k, l]) => `<label><input type="radio" name="${f.key}" value="${k}" ${v === k ? 'checked' : ''}>${f.colors ? dot(k) : ''}${esc(l)}</label>`).join('')}</div>`;
      case 'checks': return `<div class="checks">${f.options.length ? f.options.map(o => `<label><input type="checkbox" name="${f.key}" value="${o.id}" ${(v || []).includes(o.id) ? 'checked' : ''}><span>${o.label}</span></label>`).join('') : `<span class="muted">${esc(f.emptyText || 'Nothing to select')}</span>`}</div>`;
      default: return `<input type="${f.type || 'text'}" name="${f.key}" value="${esc(v)}" ${f.type === 'number' ? 'step="0.01" min="0"' : ''}>`;
    }
  };
  root.innerHTML = `<div class="modal-backdrop"><form class="modal" novalidate>
    <h2>${esc(title)}</h2>
    <div class="form-grid">${fields.map(f => `<label class="field ${f.full || ['textarea', 'checks', 'radio', 'info', 'checkbox'].includes(f.type) ? 'full' : ''}" data-key="${f.key}">
      <span>${esc(f.label || '')}${f.required ? ' *' : ''}</span>${input(f)}${f.hint ? `<span class="hint">${esc(f.hint)}</span>` : ''}<span class="error-msg"></span></label>`).join('')}</div>
    <div class="modal-actions"><button type="button" data-cancel>Cancel</button><button type="submit" class="primary">${esc(saveLabel)}</button></div>
  </form></div>`;
  const form = root.querySelector('form');
  const close = () => { root.innerHTML = ''; document.removeEventListener('keydown', onKey); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  form.querySelector('[data-cancel]').onclick = close;
  root.querySelector('.modal-backdrop').addEventListener('mousedown', e => { if (e.target.classList.contains('modal-backdrop')) close(); });
  form.onsubmit = e => {
    e.preventDefault();
    const data = {};
    fields.filter(f => f.type !== 'info').forEach(f => {
      if (f.type === 'checks') data[f.key] = [...form.querySelectorAll(`[name="${f.key}"]:checked`)].map(i => +i.value);
      else if (f.type === 'checkbox') data[f.key] = form.elements[f.key].checked;
      else if (f.type === 'radio') data[f.key] = form.querySelector(`[name="${f.key}"]:checked`)?.value || '';
      else if (f.type === 'number') data[f.key] = form.elements[f.key].value === '' ? '' : Number(form.elements[f.key].value);
      else data[f.key] = form.elements[f.key].value.trim();
    });
    const errors = {};
    fields.forEach(f => { if (f.required && (data[f.key] === '' || data[f.key] == null)) errors[f.key] = 'Required'; });
    fields.forEach(f => { if (f.type === 'number' && data[f.key] !== '' && data[f.key] < 0) errors[f.key] = 'Cannot be negative'; });
    if (!Object.keys(errors).length) Object.assign(errors, validate ? validate(data) : {});
    form.querySelectorAll('.field').forEach(el => {
      const k = el.dataset.key; el.classList.toggle('invalid', !!errors[k]); el.querySelector('.error-msg').textContent = errors[k] || '';
    });
    if (Object.keys(errors).length) return;
    close(); onSave(data);
    if (persist) { save(); render(); }
  };
  form.querySelector('input:not([type=checkbox]), textarea, select')?.focus();
}
const dateOrder = (a, b, keyB, msg) => (a && b && b < a) ? { [keyB]: msg || 'Must be on or after the start date' } : {};

// ---------- Entity forms ----------
function projectForm(p) {
  openForm({
    title: p ? `Edit project #${p.id}` : 'New project', values: p || {},
    fields: [
      { key: 'name', label: 'Name', required: true, full: true },
      { key: 'scopeDescription', label: 'Scope description', type: 'textarea', required: true },
      { key: 'budgetBaseline', label: 'Budget baseline (USD)', type: 'number', required: true },
      { key: 'budgetExecuted', label: 'Budget executed (USD)', type: 'number' },
      { key: '_dates', type: 'info', html: 'Planned start, planned finish and actual finish dates are <b>calculated from the activities</b>.' },
    ],
    onSave: d => {
      if (d.budgetExecuted === '') d.budgetExecuted = 0;
      if (p) Object.assign(p, d);
      else { const id = nextId(); db.projects.push({ id, ...d }); location.hash = `#/project/${id}/activities`; }
      toast('Project saved');
    },
  });
}
function activityForm(pid, a) {
  openForm({
    title: a ? `Edit activity #${a.id}` : 'New activity', values: a || { status: 'NOT_STARTED', color: 'GRAY', startDate: today() },
    fields: [
      { key: 'name', label: 'Name / task', required: true },
      { key: 'owner', label: 'Owner', required: true, hint: 'Free text' },
      { key: 'startDate', label: 'Start date', type: 'date', required: true },
      { key: 'endDate', label: 'End date', type: 'date', required: true },
      { key: 'actualEndDate', label: 'Actual end date', type: 'date' },
      { key: 'status', label: 'Status', type: 'select', options: ACTIVITY_STATUS },
      { key: 'color', label: 'Color code (always set manually)', type: 'radio', options: ACTIVITY_COLORS, colors: true },
    ],
    validate: d => {
      const errs = { ...dateOrder(d.startDate, d.endDate, 'endDate') };
      if (d.status === 'COMPLETED' && !d.actualEndDate) errs.actualEndDate = 'Required when status is Completed';
      if (d.color === 'BLUE' && d.status !== 'COMPLETED') errs.color = 'Blue is only for completed activities';
      // Milestones of this activity must stay within its dates: block and name them (Features v1.3)
      if (a && !errs.endDate) {
        const out = db.milestones.filter(m => m.activityId === a.id && (m.date < d.startDate || m.date > d.endDate));
        if (out.length) errs.endDate = `Milestone(s) would fall outside these dates: ${out.map(m => `${m.name} (${fmtDate(m.date)})`).join(', ')}. Move them first.`;
      }
      return errs;
    },
    onSave: d => { if (a) Object.assign(a, d); else db.activities.push({ id: nextId(), projectId: pid, ...d }); toast('Activity saved'); },
  });
}
function milestoneForm(pid, m) {
  const acts = byProject('activities', pid).sort(byStart);
  if (!acts.length) { alert('Create an activity first: every milestone belongs to an activity.'); return; }
  const actOpts = Object.fromEntries(acts.map(a => [a.id, `#${a.id} ${a.name} (${fmtDate(a.startDate)} → ${fmtDate(a.endDate)})`]));
  openForm({
    title: m ? `Edit milestone #${m.id}` : 'New milestone', values: m || { color: 'blue', activityId: acts[0].id },
    fields: [
      { key: 'name', label: 'Name', required: true, full: true },
      { key: 'activityId', label: 'Activity', type: 'select', options: actOpts, required: true, full: true },
      { key: 'date', label: 'Date', type: 'date', required: true, hint: 'Must be within the activity start and end dates' },
      { key: 'color', label: 'Timeline color', type: 'select', options: MS_COLORS },
    ],
    validate: d => {
      const a = find('activities', +d.activityId);
      return (d.date < a.startDate || d.date > a.endDate) ? { date: `Must be between ${fmtDate(a.startDate)} and ${fmtDate(a.endDate)} (dates of "${a.name}")` } : {};
    },
    onSave: d => { d.activityId = +d.activityId; if (m) Object.assign(m, d); else db.milestones.push({ id: nextId(), projectId: pid, ...d }); toast('Milestone saved'); },
  });
}
const closingRules = d => ({
  ...dateOrder(d.openDate, d.closingDate, 'closingDate', 'Must be on or after the open date'),
  ...(d.status === 'CLOSED' && !d.closingDate ? { closingDate: 'Required when status is Closed' } : {}),
});
function riskForm(pid, r) {
  openForm({
    title: r ? `Edit risk #${r.id}` : 'New risk', values: r || { impact: 'MEDIUM', probability: 'MEDIUM', action: 'MITIGATE', status: 'OPEN', openDate: today() },
    fields: [
      { key: 'description', label: 'Description', type: 'textarea', required: true },
      { key: 'owner', label: 'Owner', required: true, full: true, hint: 'Free text' },
      { key: 'impact', label: 'Impact', type: 'select', options: LEVELS },
      { key: 'probability', label: 'Probability', type: 'select', options: LEVELS },
      { key: 'action', label: 'Action', type: 'select', options: RISK_ACTIONS },
      { key: 'status', label: 'Status', type: 'select', options: OPEN_CLOSED },
      { key: 'openDate', label: 'Open date', type: 'date', required: true },
      { key: 'closingDate', label: 'Closing date', type: 'date' },
    ],
    validate: closingRules,
    onSave: d => { if (r) Object.assign(r, d); else db.risks.push({ id: nextId(), projectId: pid, ...d }); toast('Risk saved'); },
  });
}
function issueForm(pid, i) {
  const riskOpts = Object.fromEntries(byProject('risks', pid).map(r => [r.id, `#${r.id} ${r.description}`]));
  openForm({
    title: i ? `Edit issue #${i.id}` : 'New issue', values: i || { status: 'OPEN', openDate: today() },
    fields: [
      { key: 'description', label: 'Description', type: 'textarea', required: true },
      { key: 'owner', label: 'Owner', required: true, hint: 'Free text' },
      { key: 'riskId', label: 'Related risk (optional)', type: 'select', options: riskOpts, allowEmpty: true },
      { key: 'status', label: 'Status', type: 'select', options: OPEN_CLOSED, full: true },
      { key: 'openDate', label: 'Open date', type: 'date', required: true },
      { key: 'closingDate', label: 'Closing date', type: 'date' },
    ],
    validate: closingRules,
    onSave: d => { d.riskId = d.riskId ? +d.riskId : null; if (i) Object.assign(i, d); else db.issues.push({ id: nextId(), projectId: pid, ...d }); toast('Issue saved'); },
  });
}
function followUpForm(pid, f) {
  // Only OPEN items can be selected. Closed items already in this follow-up stay listed (marked) so editing doesn't drop them silently.
  const sel = f || { riskIds: [], issueIds: [] };
  const risks = byProject('risks', pid).filter(r => r.status === 'OPEN' || sel.riskIds.includes(r.id));
  const issues = byProject('issues', pid).filter(i => i.status === 'OPEN' || sel.issueIds.includes(i.id));
  const closedTag = s => s === 'CLOSED' ? ' ' + badge('closed since', 'closed') : '';
  const fields = [
    { key: 'date', label: 'Date', type: 'date', required: true },
    { key: 'overallStatus', label: 'Overall project status (set manually)', type: 'radio', options: RAG, colors: true, required: true },
    { key: 'statusSummary', label: 'Status summary', type: 'textarea', required: true },
    { key: 'progress', label: 'Progress', type: 'textarea' },
    { key: 'nextSteps', label: 'Next steps', type: 'textarea' },
    { key: 'riskIds', label: 'Risks (open only)', type: 'checks', emptyText: 'No open risks in this project', options: risks.map(r => ({ id: r.id, label: `#${r.id} ${esc(r.description)} ${badge('I: ' + LEVELS[r.impact], r.impact.toLowerCase())} ${badge('P: ' + LEVELS[r.probability], r.probability.toLowerCase())}${closedTag(r.status)}` })) },
    { key: 'issueIds', label: 'Issues (open only)', type: 'checks', emptyText: 'No open issues in this project', options: issues.map(i => ({ id: i.id, label: `#${i.id} ${esc(i.description)}${closedTag(i.status)}` })) },
  ];
  if (f) fields.push({ key: '_snap', type: 'info', html: `The snapshot taken ${fmtDateTime(f.snapshot?.takenAt)} is <b>read-only</b> and won't change. A risk or issue you add now is copied into it as it is today.` });
  else fields.push({ key: '_snap', type: 'info', html: 'Saving stores a <b>snapshot</b> of the project, activities, milestones and the selected risks and issues. The report is built from it.' });
  openForm({
    title: f ? `Edit follow-up #${f.id}` : 'New follow-up', values: f || { date: today(), riskIds: [], issueIds: [] },
    fields,
    onSave: d => {
      if (!f) { db.followUps.push({ id: nextId(), projectId: pid, ...d, snapshot: takeSnapshot(db, pid, d.riskIds, d.issueIds) }); toast('Follow-up saved with snapshot'); return; }
      Object.assign(f, d);
      // Snapshot is read-only (decision 25-Nov). Keep frozen copies of items that stay selected; copy newly added ones now
      f.snapshot.risks = f.riskIds.map(id => f.snapshot.risks.find(r => r.id === id) || clone(find('risks', id))).filter(Boolean);
      f.snapshot.issues = f.issueIds.map(id => f.snapshot.issues.find(i => i.id === id) || clone(find('issues', id))).filter(Boolean);
      toast('Follow-up saved (snapshot kept)');
    },
  });
}
function remove(list, id, label, extraCheck) {
  if (extraCheck) { const msg = extraCheck(); if (msg) { alert(msg); return; } }
  if (!confirm(`Delete ${label}? This cannot be undone.`)) return;
  db[list] = db[list].filter(x => x.id !== id);
  if (list === 'projects') {
    ['milestones', 'activities', 'risks', 'issues', 'followUps'].forEach(l => { db[l] = db[l].filter(x => x.projectId !== id); });
    location.hash = '#/projects';
  }
  save(); render(); toast('Deleted');
}
const riskInUse = id => () => {
  const issues = db.issues.filter(i => i.riskId === id).map(i => '#' + i.id);
  const fus = db.followUps.filter(f => f.riskIds.includes(id)).map(f => '#' + f.id);
  if (issues.length || fus.length) return `Risk #${id} can't be deleted while it is linked to issue(s) ${issues.join(', ') || '-'} or follow-up(s) ${fus.join(', ') || '-'}. Close it instead, or remove the links first.`;
};
const activityInUse = id => () => {
  const ms = db.milestones.filter(m => m.activityId === id).map(m => `#${m.id} ${m.name}`);
  if (ms.length) return `Activity #${id} can't be deleted while it has milestone(s): ${ms.join(', ')}. Delete or move those milestones first.`;
};
const issueInUse = id => () => {
  const fus = db.followUps.filter(f => f.issueIds.includes(id)).map(f => '#' + f.id);
  if (fus.length) return `Issue #${id} can't be deleted while it is used in follow-up(s) ${fus.join(', ')}. Close it instead, or remove it from those follow-ups first.`;
};

// ---------- Views ----------
let timelineVisible = false;
let timelineScale = 'Month';

function viewProjects() {
  const cards = db.projects.map(p => {
    const fu = latestFollowUp(p.id), dts = projectDates(p.id), pct = pctUsed(p);
    const openRisks = byProject('risks', p.id).filter(r => r.status === 'OPEN').length;
    const openIssues = byProject('issues', p.id).filter(i => i.status === 'OPEN').length;
    return `<div class="card project-card" onclick="location.hash='#/project/${p.id}/overview'">
      <div class="row between"><h2>${esc(p.name)}</h2>${traffic(fu?.overallStatus)}</div>
      <p class="muted" style="margin:0 0 10px">${esc(p.scopeDescription.slice(0, 120))}${p.scopeDescription.length > 120 ? '…' : ''}</p>
      <dl class="kv">
        <dt>Planned</dt><dd>${dts.plannedStartDate ? `${fmtDate(dts.plannedStartDate)} → ${fmtDate(dts.plannedEndDate)}` : '<span class="muted">no activities yet</span>'}</dd>
        <dt>Finished</dt><dd>${dts.actualEndDate ? fmtDate(dts.actualEndDate) : '<span class="muted">not yet</span>'}</dd>
        <dt>Budget</dt><dd>${money(p.budgetExecuted)} of ${money(p.budgetBaseline)} (${pct}%)<div class="budget-bar"><div class="${pct > 100 ? 'over' : ''}" style="width:${Math.min(pct, 100)}%"></div></div></dd>
        <dt>Open</dt><dd>${openRisks} risks · ${openIssues} issues</dd>
        <dt>Last follow-up</dt><dd>${fu ? fmtDate(fu.date) : '<span class="muted">none</span>'}</dd>
      </dl></div>`;
  }).join('');
  return `<div class="row between"><h1>Projects</h1><button class="primary" onclick="projectForm()">+ New project</button></div>
    ${db.projects.length ? `<div class="grid">${cards}</div>` : '<div class="card empty">No projects yet. Create your first project.</div>'}`;
}

const TABS = [['overview', 'Overview'], ['activities', 'Activities'], ['milestones', 'Milestones'], ['risks', 'Risks'], ['issues', 'Issues'], ['followups', 'Follow-ups & reports']];
const scaleButtons = (current, fn) => SCALES.map(s => `<button class="small ${current === s ? 'active' : ''}" onclick="${fn}('${s}')">${s}</button>`).join('');
const timelineLegend = `<div class="legend"><span>${dot('GRAY')}Not started</span><span>${dot('GREEN')}On plan</span><span>${dot('YELLOW')}At risk</span><span>${dot('RED')}Delayed</span><span>${dot('BLUE')}Completed</span><span><span class="diamond"></span>Milestone (own color)</span><span><span class="today"></span>Today</span><span>View-only: hover a bar for details</span></div>`;
function viewProject(pid, tab) {
  const p = find('projects', pid);
  if (!p) return '<div class="card empty">Project not found. <a href="#/projects">Back to projects</a></div>';
  const counts = { activities: byProject('activities', pid).length, milestones: byProject('milestones', pid).length, risks: byProject('risks', pid).length, issues: byProject('issues', pid).length, followups: byProject('followUps', pid).length };
  const fu = latestFollowUp(pid);
  const body = { overview: tabOverview, milestones: tabMilestones, activities: tabActivities, risks: tabRisks, issues: tabIssues, followups: tabFollowUps }[tab] || tabOverview;
  return `<p class="muted" style="margin:0"><a href="#/projects">Projects</a> / #${p.id}</p>
    <div class="row between"><div class="row"><h1>${esc(p.name)}</h1>${traffic(fu?.overallStatus)}</div>
      <div class="row"><button class="${timelineVisible ? 'active' : ''}" onclick="toggleTimeline()">${timelineVisible ? 'Hide timeline' : 'Show timeline'}</button>
      <button onclick="projectForm(find('projects',${pid}))">Edit project</button>
      <button class="danger" onclick="remove('projects',${pid},'project “${esc(p.name).replace(/'/g, '')}” and everything in it')">Delete</button></div></div>
    ${timelineVisible ? `<div class="card"><div class="row between" style="margin-bottom:8px"><h2 style="margin:0">Timeline</h2><div class="row">${scaleButtons(timelineScale, 'setScale')}</div></div>
      ${timelineHtml(byProject('activities', pid), byProject('milestones', pid), timelineScale)}${timelineLegend}</div>` : ''}
    <nav class="tabs">${TABS.map(([k, l]) => `<a href="#/project/${pid}/${k}" class="${tab === k ? 'active' : ''}">${l}${counts[k] != null ? `<span class="count">${counts[k]}</span>` : ''}</a>`).join('')}</nav>
    ${body(p)}`;
}
function toggleTimeline() { timelineVisible = !timelineVisible; render(); }
function setScale(s) { timelineScale = s; render(); }

function tabOverview(p) {
  const acts = byProject('activities', p.id), dts = projectDates(p.id), pct = pctUsed(p), fu = latestFollowUp(p.id);
  const done = acts.filter(a => a.status === 'COMPLETED').length;
  return `<div class="grid">
    <div class="card" style="grid-column:1/-1"><h2>Scope</h2><div style="white-space:pre-wrap">${esc(p.scopeDescription)}</div></div>
    <div class="card"><h2>Dates <span class="muted" style="font-size:12px;font-weight:400">(from activities)</span></h2><dl class="kv">
      <dt>Planned start</dt><dd>${fmtDate(dts.plannedStartDate) || dash}</dd>
      <dt>Planned finish</dt><dd>${fmtDate(dts.plannedEndDate) || dash}</dd>
      <dt>Actual finish</dt><dd>${dts.actualEndDate ? fmtDate(dts.actualEndDate) : `<span class="muted">when all activities are completed (${done}/${acts.length})</span>`}</dd></dl></div>
    <div class="card"><h2>Budget (USD)</h2><dl class="kv">
      <dt>Baseline</dt><dd>${money(p.budgetBaseline)}</dd>
      <dt>Executed</dt><dd>${money(p.budgetExecuted)} (${pct}%)</dd>
      <dt>Remaining</dt><dd>${money(p.budgetBaseline - p.budgetExecuted)}</dd></dl>
      <div class="budget-bar"><div class="${pct > 100 ? 'over' : ''}" style="width:${Math.min(pct, 100)}%"></div></div></div>
    <div class="card"><h2>Activities</h2><div>${Object.keys(ACTIVITY_COLORS).map(c => `<div>${dot(c)}${ACTIVITY_COLORS[c]}: <b>${acts.filter(a => a.color === c).length}</b></div>`).join('')}</div></div>
    <div class="card"><h2>Latest follow-up</h2>${fu ? `<div class="row">${traffic(fu.overallStatus)}<b>${fmtDate(fu.date)}</b></div><p>${esc(fu.statusSummary)}</p><a href="javascript:reportOptions(${fu.id})">Generate report →</a>` : '<p class="muted">No follow-ups yet.</p>'}</div>
  </div>`;
}
function table(headers, rows, emptyText) {
  return `<div class="card table-wrap">${rows.length ? `<table><thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}<th></th></tr></thead><tbody>${rows.join('')}</tbody></table>` : `<div class="empty">${emptyText}</div>`}</div>`;
}
const rowActions = (editJs, delJs) => `<td class="actions"><button class="small" onclick="${editJs}">Edit</button> <button class="small danger" onclick="${delJs}">Delete</button></td>`;
function tabActivities(p) {
  const rows = byProject('activities', p.id).sort(byStart).map(a => `<tr>
    <td>#${a.id}</td><td>${dot(a.color)}${esc(a.name)}</td><td>${esc(a.owner)}</td><td>${fmtDate(a.startDate)}</td><td>${fmtDate(a.endDate)}</td>
    <td>${a.actualEndDate ? fmtDate(a.actualEndDate) : dash}</td><td>${ACTIVITY_STATUS[a.status]}</td>
    <td>${db.milestones.filter(m => m.activityId === a.id).map(m => `<div>${msDot(m.color)}${esc(m.name)}</div>`).join('') || dash}</td>
    ${rowActions(`activityForm(${p.id},find('activities',${a.id}))`, `remove('activities',${a.id},'activity #${a.id}',activityInUse(${a.id}))`)}</tr>`);
  return `<div class="row between"><h2>Activities</h2><button class="primary" onclick="activityForm(${p.id})">+ New activity</button></div>
    ${table(['Id', 'Name / task', 'Owner', 'Start', 'End', 'Actual end', 'Status', 'Milestones'], rows, 'No activities yet. Project dates are calculated from activities.')}`;
}
function tabMilestones(p) {
  const rows = byProject('milestones', p.id).sort((a, b) => a.date.localeCompare(b.date)).map(m => {
    const act = find('activities', m.activityId);
    return `<tr><td>#${m.id}</td><td>${msDot(m.color)}${esc(m.name)}</td><td>${act ? `#${act.id} ${esc(act.name)}` : dash}</td><td>${fmtDate(m.date)}</td><td>${MS_COLORS[m.color]}</td>
    ${rowActions(`milestoneForm(${p.id},find('milestones',${m.id}))`, `remove('milestones',${m.id},'milestone #${m.id}')`)}</tr>`;
  });
  return `<div class="row between"><h2>Milestones</h2><button class="primary" onclick="milestoneForm(${p.id})">+ New milestone</button></div>
    ${table(['Id', 'Name', 'Activity', 'Date', 'Color'], rows, 'No milestones yet.')}`;
}
function tabRisks(p) {
  const rows = byProject('risks', p.id).map(r => `<tr>
    <td>#${r.id}</td><td>${esc(r.description)}</td><td>${esc(r.owner)}</td><td>${badge(LEVELS[r.impact], r.impact.toLowerCase())}</td><td>${badge(LEVELS[r.probability], r.probability.toLowerCase())}</td>
    <td>${RISK_ACTIONS[r.action]}</td><td>${badge(OPEN_CLOSED[r.status], r.status.toLowerCase())}</td><td>${fmtDate(r.openDate)}</td><td>${r.closingDate ? fmtDate(r.closingDate) : dash}</td>
    ${rowActions(`riskForm(${p.id},find('risks',${r.id}))`, `remove('risks',${r.id},'risk #${r.id}',riskInUse(${r.id}))`)}</tr>`);
  return `<div class="row between"><h2>Risk register</h2><button class="primary" onclick="riskForm(${p.id})">+ New risk</button></div>
    ${table(['Id', 'Description', 'Owner', 'Impact', 'Probability', 'Action', 'Status', 'Opened', 'Closed'], rows, 'No risks yet.')}`;
}
function tabIssues(p) {
  const rows = byProject('issues', p.id).map(i => {
    const r = i.riskId ? find('risks', i.riskId) : null;
    return `<tr><td>#${i.id}</td><td>${esc(i.description)}</td><td>${esc(i.owner)}</td><td>${r ? `#${r.id} ${esc(r.description)}` : dash}</td>
    <td>${badge(OPEN_CLOSED[i.status], i.status.toLowerCase())}</td><td>${fmtDate(i.openDate)}</td><td>${i.closingDate ? fmtDate(i.closingDate) : dash}</td>
    ${rowActions(`issueForm(${p.id},find('issues',${i.id}))`, `remove('issues',${i.id},'issue #${i.id}',issueInUse(${i.id}))`)}</tr>`;
  });
  return `<div class="row between"><h2>Issue register</h2><button class="primary" onclick="issueForm(${p.id})">+ New issue</button></div>
    ${table(['Id', 'Description', 'Owner', 'Related risk', 'Status', 'Opened', 'Closed'], rows, 'No issues yet.')}`;
}
function tabFollowUps(p) {
  const rows = byProject('followUps', p.id).sort((a, b) => b.date.localeCompare(a.date)).map(f => `<tr>
    <td>#${f.id}</td><td>${fmtDate(f.date)}</td><td>${traffic(f.overallStatus)}</td><td>${esc(f.statusSummary)}</td><td>${f.riskIds.length} / ${f.issueIds.length}</td><td class="muted">${fmtDateTime(f.snapshot?.takenAt)}</td>
    <td class="actions"><button class="small primary" onclick="reportOptions(${f.id})">Report</button> <button class="small" onclick="followUpForm(${p.id},find('followUps',${f.id}))">Edit</button> <button class="small danger" onclick="remove('followUps',${f.id},'follow-up #${f.id}')">Delete</button></td></tr>`);
  return `<div class="row between"><h2>Follow-ups</h2><button class="primary" onclick="followUpForm(${p.id})">+ New follow-up</button></div>
    <div class="card table-wrap">${rows.length ? `<table><thead><tr><th>Id</th><th>Date</th><th>Status</th><th>Summary</th><th>Risks / issues</th><th>Snapshot</th><th></th></tr></thead><tbody>${rows.join('')}</tbody></table>` : '<div class="empty">No follow-ups yet. A report is generated from a follow-up.</div>'}</div>`;
}

// ---------- Report ----------
const reportFileName = (projectName, date) => `${projectName}-StatusReport-${date}`.replace(/[\\/:*?"<>|]+/g, '_');
function reportOptions(fid) {
  const f = find('followUps', fid);
  const [, , , tl, sc] = (location.hash.startsWith(`#/report/${fid}/`) ? location.hash.split('/') : []);
  openForm({
    title: `Report for follow-up #${fid} (${fmtDate(f.date)})`, saveLabel: 'Generate report', persist: false,
    values: { includeTimeline: tl ? tl === 'timeline' : true, scale: sc || 'Month' },
    fields: [
      { key: 'includeTimeline', type: 'checkbox', text: 'Include the timeline', hint: 'Activities are always included.' },
      { key: 'scale', label: 'Timeline scale', type: 'select', options: Object.fromEntries(SCALES.map(s => [s, s])) },
    ],
    onSave: d => { location.hash = `#/report/${fid}/${d.includeTimeline ? 'timeline' : 'no-timeline'}/${d.scale}`; },
  });
}
function reportBody(f, includeTimeline, scale) {
  const s = f.snapshot, p = s.project;
  const acts = [...s.activities].sort(byStart), ms = [...s.milestones].sort((a, b) => a.date.localeCompare(b.date));
  const pct = pctUsed(p);
  const snapToday = s.takenAt.slice(0, 10); // today line = the day the snapshot was taken
  return `<div class="report" id="report-doc">
    <div class="head"><div><h1>${esc(p.name)}: status report</h1><p class="meta">Follow-up #${f.id} · ${fmtDate(f.date)}</p></div>
      <div class="status-box">${traffic(f.overallStatus)}<div class="lbl">${esc(RAG[f.overallStatus])}</div></div></div>
    <div class="facts">
      <div><b>Planned start</b>${fmtDate(p.plannedStartDate) || '-'}</div>
      <div><b>Planned finish</b>${fmtDate(p.plannedEndDate) || '-'}</div>
      <div><b>Actual finish</b>${p.actualEndDate ? fmtDate(p.actualEndDate) : '-'}</div>
      <div><b>Budget executed (USD)</b>${money(p.budgetExecuted)} of ${money(p.budgetBaseline)} (${pct}%)</div>
    </div>
    <h2>Status summary</h2><div class="text-block">${esc(f.statusSummary)}</div>
    <div class="cols"><div><h2>Progress</h2><div class="text-block">${esc(f.progress) || '-'}</div></div>
      <div><h2>Next steps</h2><div class="text-block">${esc(f.nextSteps) || '-'}</div></div></div>
    <h2>Risks</h2>${s.risks.length ? `<table class="data"><tr><th>Id</th><th>Description</th><th>Owner</th><th>Impact</th><th>Prob.</th><th>Action</th><th>Status</th></tr>${s.risks.map(r => `<tr><td>#${r.id}</td><td>${esc(r.description)}</td><td>${esc(r.owner)}</td><td>${LEVELS[r.impact]}</td><td>${LEVELS[r.probability]}</td><td>${RISK_ACTIONS[r.action]}</td><td>${OPEN_CLOSED[r.status]}</td></tr>`).join('')}</table>` : '<p>None selected.</p>'}
    <h2>Issues</h2>${s.issues.length ? `<table class="data"><tr><th>Id</th><th>Description</th><th>Owner</th><th>Related risk</th><th>Status</th><th>Opened</th></tr>${s.issues.map(i => `<tr><td>#${i.id}</td><td>${esc(i.description)}</td><td>${esc(i.owner)}</td><td>${i.riskId ? '#' + i.riskId : '-'}</td><td>${OPEN_CLOSED[i.status]}</td><td>${fmtDate(i.openDate)}</td></tr>`).join('')}</table>` : '<p>None selected.</p>'}
    <h2>Activities</h2>${acts.length ? `<table class="data"><tr><th>Activity</th><th>Owner</th><th>Start</th><th>End</th><th>Actual end</th><th>Status</th><th>Milestones</th></tr>${acts.map(a => `<tr><td><span class="tl-dot ${a.color}"></span>${esc(a.name)}</td><td>${esc(a.owner)}</td><td>${fmtDate(a.startDate)}</td><td>${fmtDate(a.endDate)}</td><td>${a.actualEndDate ? fmtDate(a.actualEndDate) : '-'}</td><td>${ACTIVITY_STATUS[a.status]}</td><td>${ms.filter(m => m.activityId === a.id).map(m => `${esc(m.name)} (${fmtDate(m.date)})`).join('<br>') || '-'}</td></tr>`).join('')}</table>` : '<p>None.</p>'}
    ${includeTimeline ? `<h2>Timeline</h2>${timelineHtml(s.activities, s.milestones, scale, snapToday)}` : ''}
    <div class="footer"><span>Snapshot taken ${fmtDateTime(s.takenAt)}</span><span>Generated ${fmtDate(today())} · Simple PM</span></div>
  </div>`;
}
function viewReport(fid, tlOpt, scale) {
  const f = find('followUps', fid);
  if (!f) return '<div class="card empty">Follow-up not found. <a href="#/projects">Back to projects</a></div>';
  const include = tlOpt !== 'no-timeline';
  return `<div class="row between no-print" style="margin-bottom:12px">
      <a href="#/project/${f.projectId}/followups">← Back to follow-ups</a>
      <div class="row"><button onclick="reportOptions(${fid})">Options (timeline: ${include ? scale : 'off'})</button>
      <button onclick="exportHtml(${fid})">Export HTML</button><button class="primary" onclick="printReport(${fid})">Print / Save as PDF</button></div></div>
    <div class="snapshot-note no-print">This report is built from the snapshot saved with the follow-up on ${fmtDateTime(f.snapshot.takenAt)}. Later changes to the project don't change it.</div>
    ${reportBody(f, include, SCALES.includes(scale) ? scale : 'Month')}`;
}
function exportHtml(fid) {
  const f = find('followUps', fid);
  const name = reportFileName(f.snapshot.project.name, f.date);
  const css = document.getElementById('report-css').textContent;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(name)}</title><style>body{margin:0;padding:16px;background:#f4f6f9}${css}</style></head><body>${document.getElementById('report-doc').outerHTML}</body></html>`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  a.download = name + '.html';
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  toast(`Exported ${name}.html`);
}
function printReport(fid) {
  const f = find('followUps', fid);
  const old = document.title;
  document.title = reportFileName(f.snapshot.project.name, f.date); // browsers use the title as the PDF file name
  window.addEventListener('afterprint', () => { document.title = old; }, { once: true });
  window.print();
}

// ---------- Router ----------
function render() {
  const app = document.getElementById('app');
  const parts = (location.hash || '#/projects').slice(2).split('/');
  if (parts[0] === 'project') app.innerHTML = viewProject(+parts[1], parts[2] || 'overview');
  else if (parts[0] === 'report') app.innerHTML = viewReport(+parts[1], parts[2], parts[3]);
  else app.innerHTML = viewProjects();
  scrollTimelineToToday(app);
}
window.addEventListener('hashchange', render);
document.getElementById('reset-btn').onclick = () => {
  if (!confirm('Replace all prototype data with the sample data?')) return;
  db = sampleData(); save(); location.hash = '#/projects'; render(); toast('Sample data restored');
};
db = load();
render();
