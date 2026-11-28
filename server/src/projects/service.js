import { budgetUsedPercent, validateProject } from '@spm/shared/projects';
import { fromCents } from '@spm/shared/format';
import { conflict, notFound, validationError } from '../errors.js';
import { projectRepository } from './repository.js';

const DUPLICATE_NAME = { name: 'A project with this name already exists' };

/** Planned/actual dates come from activities (Features v1.4). Activities arrive in Feature 2, so for now they are null. */
function calculatedDates() {
  return { plannedStartDate: null, plannedEndDate: null, actualEndDate: null };
}

function toApi(row) {
  return {
    id: row.id,
    name: row.name,
    scopeDescription: row.scope_description,
    budgetBaseline: fromCents(row.budget_baseline_cents),
    budgetExecuted: fromCents(row.budget_executed_cents),
    budgetRemaining: fromCents(row.budget_baseline_cents - row.budget_executed_cents),
    budgetUsedPercent: budgetUsedPercent(row.budget_baseline_cents, row.budget_executed_cents),
    ...calculatedDates(row.id),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const isUniqueViolation = (err) => err?.code === 'SQLITE_CONSTRAINT_UNIQUE';

export function projectService(db) {
  const repo = projectRepository(db);

  function validOrThrow(input) {
    const { value, errors } = validateProject(input);
    if (Object.keys(errors).length) throw validationError(errors);
    return value;
  }

  function get(id) {
    const row = repo.get(id);
    if (!row) throw notFound('Project');
    return toApi(row);
  }

  return {
    list: () => repo.list().map(toApi),
    get,
    create(input) {
      const value = validOrThrow(input);
      try {
        return get(repo.insert(value));
      } catch (err) {
        if (isUniqueViolation(err)) throw conflict(DUPLICATE_NAME, DUPLICATE_NAME.name);
        throw err;
      }
    },
    update(id, input) {
      const value = validOrThrow(input);
      try {
        if (!repo.update(id, value)) throw notFound('Project');
      } catch (err) {
        if (isUniqueViolation(err)) throw conflict(DUPLICATE_NAME, DUPLICATE_NAME.name);
        throw err;
      }
      return get(id);
    },
    remove(id) {
      // Child tables added by later features use ON DELETE CASCADE, so this removes everything in the project.
      if (!repo.remove(id)) throw notFound('Project');
    },
  };
}
