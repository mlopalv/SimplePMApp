# Feature 0: Foundation

**Goal:** a running, tested project skeleton that every later feature builds on. No business features yet.

## Scope
- Git repository with the design files and requirement documents.
- npm workspaces: `server` (Node.js + Express + SQLite), `client` (React + Vite), `shared` (code used by both, such as date and money formatting).
- SQLite database file created automatically (`data/pm.db`), with a migration runner so each later feature adds its own tables.
- Health API: `GET /api/health`.
- App shell in the browser: top bar, navigation, an empty Projects page, and a footer showing the server/database status.
- Shared formatters: dates as `dd-Mmm, yyyy` (e.g. `22-Nov, 2026`) and USD with 2 decimals (e.g. `$96,512.75`).
- Automated tests: unit, API and end-to-end (browser), plus one command that runs them all.

## Acceptance criteria
| # | Criterion | How it's checked |
|---|---|---|
| F0-1 | `npm install` then `npm start` builds the app and serves it at http://localhost:3000. | Manual |
| F0-2 | On first start, `data/pm.db` is created and migrations run. Restarting doesn't re-run applied migrations. | Unit test + manual |
| F0-3 | `GET /api/health` returns `200` with `status: "ok"`, the app version and the database schema version. | API test |
| F0-4 | Unknown API routes return `404` with a JSON error body (not HTML). | API test |
| F0-5 | The browser shows the "Simple PM" top bar, a Projects page saying there are no projects yet, and a footer reading "Server connected". | Component + E2E test |
| F0-6 | If the server can't be reached, the footer shows "Server not reachable" in red. | Component test |
| F0-7 | `formatDate('2026-11-22')` → `22-Nov, 2026`; empty or invalid input → empty string. `formatUsd(96512.75)` → `$96,512.75`. | Unit tests |
| F0-8 | Migrations run in file-name order, each in a transaction; a failing migration is rolled back and stops the start-up with a clear error. | Unit tests |
| F0-9 | `npm test` runs all unit/API/component tests; `npm run test:e2e` runs the browser tests. Both pass. | QA run ([F0-qa-report.md](../testing/F0-qa-report.md)) |
| F0-10 | `npm run dev` starts the server and the Vite dev server with live reload (http://localhost:5173). | Manual |

## Out of scope
Projects, activities and all other business features (Feature 1 onwards), authentication, deployment.
