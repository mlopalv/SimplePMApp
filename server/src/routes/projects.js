import { Router } from 'express';
import { parseId } from '../errors.js';
import { projectService } from '../projects/service.js';

export function projectsRouter({ db }) {
  const service = projectService(db);
  const router = Router();
  const id = (req) => parseId(req.params.id, 'Project');

  router.get('/', (req, res) => res.json(service.list()));
  router.post('/', (req, res) => res.status(201).json(service.create(req.body)));
  router.get('/:id', (req, res) => res.json(service.get(id(req))));
  router.put('/:id', (req, res) => res.json(service.update(id(req), req.body)));
  router.delete('/:id', (req, res) => {
    service.remove(id(req));
    res.status(204).end();
  });
  return router;
}
