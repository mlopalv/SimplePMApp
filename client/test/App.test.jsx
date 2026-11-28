import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import App from '../src/App.jsx';
import { mockApi } from './mockApi.js';

function renderAt(path) {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}

describe('App shell (F0-5)', () => {
  it('shows the top bar, navigation and the empty Projects page', async () => {
    const fetchMock = mockApi({ 'GET /api/projects': () => [200, []] });
    renderAt('/');
    expect(screen.getByText('Simple PM')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toHaveTextContent('Projects');
    expect(screen.getByRole('heading', { name: 'Projects' })).toBeInTheDocument();
    expect(await screen.findByText('No projects yet.')).toBeInTheDocument();
    expect(await screen.findByText(/Server connected/)).toHaveTextContent('database schema v1');
    expect(fetchMock).toHaveBeenCalledWith('/api/health', expect.anything());
  });

  it('shows a not-found page for unknown routes', () => {
    mockApi();
    renderAt('/nowhere');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

describe('Status footer (F0-6)', () => {
  it('shows "Server not reachable" when the request fails', async () => {
    mockApi({ 'GET /api/health': () => new TypeError('Failed to fetch'), 'GET /api/projects': () => [200, []] });
    renderAt('/projects');
    const alert = await screen.findByText(/Server not reachable/);
    expect(alert.closest('[role=alert]')).toHaveClass('status-error');
  });

  it('shows "Server not reachable" when the server reports an error', async () => {
    mockApi({ 'GET /api/health': () => [503, { status: 'error', database: { ok: false } }], 'GET /api/projects': () => [200, []] });
    renderAt('/projects');
    expect(await screen.findByText(/Server not reachable/)).toBeInTheDocument();
  });
});
