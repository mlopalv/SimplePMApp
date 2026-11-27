import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import App from '../src/App.jsx';

function renderAt(path) {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}
const jsonResponse = (status, body) => Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));
const healthy = { status: 'ok', version: '0.1.0', database: { ok: true, schemaVersion: 0 } };

describe('App shell (F0-5)', () => {
  it('shows the top bar, navigation and the empty Projects page', async () => {
    vi.stubGlobal('fetch', vi.fn(() => jsonResponse(200, healthy)));
    renderAt('/');
    expect(screen.getByText('Simple PM')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Main' })).toHaveTextContent('Projects');
    expect(screen.getByRole('heading', { name: 'Projects' })).toBeInTheDocument();
    expect(screen.getByText('No projects yet.')).toBeInTheDocument();
    expect(await screen.findByText(/Server connected/)).toHaveTextContent('database schema v0');
    expect(fetch).toHaveBeenCalledWith('/api/health', expect.anything());
  });

  it('shows a not-found page for unknown routes', () => {
    vi.stubGlobal('fetch', vi.fn(() => jsonResponse(200, healthy)));
    renderAt('/nowhere');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

describe('Status footer (F0-6)', () => {
  it('shows "Server not reachable" when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))));
    renderAt('/projects');
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Server not reachable');
    expect(alert).toHaveClass('status-error');
  });

  it('shows "Server not reachable" when the server reports an error', async () => {
    vi.stubGlobal('fetch', vi.fn(() => jsonResponse(503, { status: 'error', database: { ok: false } })));
    renderAt('/projects');
    expect(await screen.findByRole('alert')).toHaveTextContent('Server not reachable');
  });
});
