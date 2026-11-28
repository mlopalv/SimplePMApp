import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import App from '../src/App.jsx';
import { mockApi, project } from './mockApi.js';

const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
const dialog = () => screen.getByRole('dialog');
const field = (label) => within(dialog()).getByLabelText(label, { exact: false });

describe('Projects list (F1-6)', () => {
  it('shows a card per project with scope preview, dates, budget and traffic light', async () => {
    const longScope = 'A'.repeat(130);
    mockApi({ 'GET /api/projects': () => [200, [project(), project({ id: 2, name: 'Office move', scopeDescription: longScope })]] });
    renderAt('/projects');
    const card = (await screen.findByRole('link', { name: 'CRM Migration' })).closest('article');
    expect(within(card).getByText('Move customer data and sales processes to the new cloud CRM.')).toBeInTheDocument();
    expect(within(card).getByText('$96,512.75 of $250,000.00 (39%)')).toBeInTheDocument();
    expect(within(card).getByText('Not finished')).toBeInTheDocument();
    expect(within(card).getByText('Planned').nextSibling).toHaveTextContent('-');
    expect(within(card).getByRole('img', { name: 'Status: No status yet' })).toBeInTheDocument();
    const second = screen.getByRole('link', { name: 'Office move' }).closest('article');
    expect(within(second).getByText(`${'A'.repeat(120)}…`)).toBeInTheDocument();
  });

  it('shows an empty state with a create button when there are no projects', async () => {
    mockApi({ 'GET /api/projects': () => [200, []] });
    renderAt('/projects');
    expect(await screen.findByText('No projects yet.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '+ New project' })).toBeInTheDocument();
  });
});

describe('Over budget display (F1-7)', () => {
  it('shows a full red bar and "Over budget by $X"', async () => {
    mockApi({ 'GET /api/projects': () => [200, [project({ budgetBaseline: 1000, budgetExecuted: 1500.5, budgetUsedPercent: 150, budgetRemaining: -500.5 })]] });
    renderAt('/projects');
    expect(await screen.findByText('Over budget by $500.50')).toBeInTheDocument();
    const bar = screen.getByRole('progressbar', { name: 'Budget used' });
    expect(bar).toHaveAttribute('aria-valuenow', '100');
    expect(bar.firstChild).toHaveClass('over');
  });

  it('shows "-" instead of a percentage when the baseline is $0', async () => {
    mockApi({ 'GET /api/projects': () => [200, [project({ budgetBaseline: 0, budgetExecuted: 0, budgetUsedPercent: null, budgetRemaining: 0 })]] });
    renderAt('/projects');
    expect(await screen.findByText('$0.00 of $0.00 (-)')).toBeInTheDocument();
  });
});

describe('Create project (F1-1, F1-2)', () => {
  it('creates a project and opens its page', async () => {
    const user = userEvent.setup();
    let sent;
    mockApi({
      'GET /api/projects': () => [200, [project({ id: 9, name: 'Existing' })]],
      'POST /api/projects': ({ body }) => { sent = body; return [201, project({ id: 7, name: body.name })]; },
      'GET /api/projects/7': () => [200, project({ id: 7, name: 'Office move' })],
    });
    renderAt('/projects');
    await user.click(await screen.findByRole('button', { name: '+ New project' }));
    expect(screen.getByRole('heading', { name: 'New project' })).toBeInTheDocument();
    await user.type(field('Name'), 'Office move');
    await user.type(field('Scope description'), 'Relocate the head office');
    await user.type(field('Budget baseline'), '80000');
    await user.click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Office move' })).toBeInTheDocument();
    expect(sent).toEqual({ name: 'Office move', scopeDescription: 'Relocate the head office', budgetBaseline: '80000', budgetExecuted: '' });
  });

  it('shows "Required" under each missing field and sends nothing', async () => {
    const user = userEvent.setup();
    const fetchMock = mockApi({ 'GET /api/projects': () => [200, []] });
    renderAt('/projects');
    await user.click(await screen.findByRole('button', { name: '+ New project' }));
    await user.click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(within(dialog()).getAllByText('Required')).toHaveLength(3);
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'POST')).toBe(false);
  });

  it('shows money errors from the shared rules before calling the server (F1-4)', async () => {
    const user = userEvent.setup();
    mockApi({ 'GET /api/projects': () => [200, []] });
    renderAt('/projects');
    await user.click(await screen.findByRole('button', { name: '+ New project' }));
    await user.type(field('Budget baseline'), '-5');
    await user.type(field('Budget executed'), '1.234');
    await user.click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(within(dialog()).getByText('Cannot be negative')).toBeInTheDocument();
    expect(within(dialog()).getByText('Use at most 2 decimals')).toBeInTheDocument();
  });
});

describe('Duplicate name (F1-3)', () => {
  it('shows the server message under the Name field and keeps the dialog open', async () => {
    const user = userEvent.setup();
    mockApi({
      'GET /api/projects': () => [200, []],
      'POST /api/projects': () => [409, { error: { code: 'CONFLICT', message: 'dup', fields: { name: 'A project with this name already exists' } } }],
    });
    renderAt('/projects');
    await user.click(await screen.findByRole('button', { name: '+ New project' }));
    await user.type(field('Name'), 'CRM Migration');
    await user.type(field('Scope description'), 'x');
    await user.type(field('Budget baseline'), '1');
    await user.click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(await within(dialog()).findByText('A project with this name already exists')).toBeInTheDocument();
  });
});

describe('Project page (F1-8, F1-12)', () => {
  it('shows the full scope with line breaks, dates as "-" and budget details', async () => {
    mockApi({ 'GET /api/projects/1': () => [200, project({ scopeDescription: 'Line one\nLine two' })] });
    renderAt('/projects/1');
    expect(await screen.findByRole('heading', { level: 1, name: 'CRM Migration' })).toBeInTheDocument();
    expect(screen.getByText(/Line one\s+Line two/)).toHaveClass('scope-full');
    expect(screen.getByText('Planned start').nextSibling).toHaveTextContent('-');
    expect(screen.getByText('Planned finish').nextSibling).toHaveTextContent('-');
    expect(screen.getByText('Remaining').nextSibling).toHaveTextContent('$153,487.25');
    expect(screen.getByText('Used').nextSibling).toHaveTextContent('39%');
  });

  it('shows "Project not found" for an unknown id', async () => {
    mockApi();
    renderAt('/projects/999');
    expect(await screen.findByRole('heading', { name: 'Project not found' })).toBeInTheDocument();
  });
});

describe('Edit project (F1-9)', () => {
  it('opens a pre-filled form and updates the page on save', async () => {
    const user = userEvent.setup();
    let sent;
    mockApi({
      'GET /api/projects/1': () => [200, project()],
      'PUT /api/projects/1': ({ body }) => { sent = body; return [200, project({ name: body.name })]; },
    });
    renderAt('/projects/1');
    await user.click(await screen.findByRole('button', { name: 'Edit project' }));
    expect(field('Name')).toHaveValue('CRM Migration');
    expect(field('Budget baseline')).toHaveValue('250000.00');
    expect(field('Budget executed')).toHaveValue('96512.75');
    await user.clear(field('Name'));
    await user.type(field('Name'), 'CRM Migration v2');
    await user.click(within(dialog()).getByRole('button', { name: 'Save' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'CRM Migration v2' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(sent.budgetExecuted).toBe('96512.75');
  });

  it('closes with Esc without saving', async () => {
    const user = userEvent.setup();
    const fetchMock = mockApi({ 'GET /api/projects/1': () => [200, project()] });
    renderAt('/projects/1');
    await user.click(await screen.findByRole('button', { name: 'Edit project' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'PUT')).toBe(false);
  });
});

describe('Delete project (F1-10)', () => {
  it('asks for confirmation, deletes and returns to the list', async () => {
    const user = userEvent.setup();
    let deleted = false;
    mockApi({
      'GET /api/projects/1': () => [200, project()],
      'DELETE /api/projects/1': () => { deleted = true; return [204, null]; },
      'GET /api/projects': () => [200, []],
    });
    renderAt('/projects/1');
    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    expect(dialog()).toHaveTextContent('Delete project "CRM Migration"? This permanently deletes the project and everything in it. This cannot be undone.');
    await user.click(within(dialog()).getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('No projects yet.')).toBeInTheDocument();
    expect(deleted).toBe(true);
  });

  it('does nothing when cancelled', async () => {
    const user = userEvent.setup();
    const fetchMock = mockApi({ 'GET /api/projects/1': () => [200, project()] });
    renderAt('/projects/1');
    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    await user.click(within(dialog()).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('heading', { level: 1, name: 'CRM Migration' })).toBeInTheDocument();
    expect(fetchMock.mock.calls.some(([, init]) => init?.method === 'DELETE')).toBe(false);
  });
});
