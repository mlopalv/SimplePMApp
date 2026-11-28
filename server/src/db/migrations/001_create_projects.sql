-- Feature 1: projects.
-- Planned/actual dates are not stored: they are calculated from activities (Feature 2).
-- Money is stored in integer cents.
CREATE TABLE projects (
  id                    INTEGER PRIMARY KEY AUTOINCREMENT,
  name                  TEXT    NOT NULL COLLATE NOCASE UNIQUE CHECK (length(name) BETWEEN 1 AND 100),
  scope_description     TEXT    NOT NULL CHECK (length(scope_description) BETWEEN 1 AND 10000),
  budget_baseline_cents INTEGER NOT NULL CHECK (budget_baseline_cents >= 0),
  budget_executed_cents INTEGER NOT NULL DEFAULT 0 CHECK (budget_executed_cents >= 0),
  created_at            TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%S', 'now', 'localtime')),
  updated_at            TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%S', 'now', 'localtime'))
);
