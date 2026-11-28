import { apiFetch } from './client.js';

export const listProjects = (opts) => apiFetch('/projects', opts);
export const getProject = (id, opts) => apiFetch(`/projects/${id}`, opts);
export const createProject = (data) => apiFetch('/projects', { method: 'POST', body: data });
export const updateProject = (id, data) => apiFetch(`/projects/${id}`, { method: 'PUT', body: data });
export const deleteProject = (id) => apiFetch(`/projects/${id}`, { method: 'DELETE' });
