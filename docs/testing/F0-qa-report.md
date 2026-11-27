# F0 QA report

**Result: ✅ PASS**: 35 of 35 automated tests passed.

| | |
|---|---|
| Generated | 27-Nov, 2026 18:14 |
| App version | 0.1.0 |
| Code tested | commit `652d15f` |
| Node.js | v24.14.0 |
| Command | `npm run qa:report -- F0` |

## Summary by level

| Level | Passed | Failed | Skipped |
|---|---|---|---|
| Unit (shared) | 8 | 0 | 0 |
| Server (unit + API) | 17 | 0 | 0 |
| Client (components) | 4 | 0 | 0 |
| End-to-end (browser) | 6 | 0 | 0 |

## Acceptance criteria coverage

| Criterion | Description | Automated tests | Result |
|---|---|---|---|
| F0-1 | `npm install` then `npm start` builds the app and serves it at http://localhost:3000. | 1 | ✅ + manual checklist |
| F0-2 | On first start, `data/pm.db` is created and migrations run. Restarting doesn't re-run applied migrations. | 7 | ✅ + manual checklist |
| F0-3 | `GET /api/health` returns `200` with `status: "ok"`, the app version and the database schema version. | 3 | ✅ |
| F0-4 | Unknown API routes return `404` with a JSON error body (not HTML). | 3 | ✅ |
| F0-5 | The browser shows the "Simple PM" top bar, a Projects page saying there are no projects yet, and a footer reading "Server connected". | 3 | ✅ |
| F0-6 | If the server can't be reached, the footer shows "Server not reachable" in red. | 3 | ✅ |
| F0-7 | `formatDate('2026-11-22')` → `22-Nov, 2026`; empty or invalid input → empty string. `formatUsd(96512.75)` → `$96,512.75`. | 6 | ✅ |
| F0-8 | Migrations run in file-name order, each in a transaction; a failing migration is rolled back and stops the start-up with a clear error. | 6 | ✅ |
| F0-9 | `npm test` runs all unit/API/component tests; `npm run test:e2e` runs the browser tests. Both pass. | 0 | ✅ this report |
| F0-10 | `npm run dev` starts the server and the Vite dev server with live reload (http://localhost:5173). | 0 | Manual checklist |

## All automated tests

### Unit (shared)

| # | Test | File | Criteria | Result |
|---|---|---|---|---|
| 1 | formatDate (F0-7) › formats an ISO date as dd-Mmm, yyyy | `shared/test/format.test.js` | F0-7 | ✅ |
| 2 | formatDate (F0-7) › accepts a date-time and uses only the date part | `shared/test/format.test.js` | F0-7 | ✅ |
| 3 | formatDate (F0-7) › returns an empty string for empty or invalid input | `shared/test/format.test.js` | F0-7 | ✅ |
| 4 | todayIso › uses the local calendar date, not UTC | `shared/test/format.test.js` | - | ✅ |
| 5 | isIsoDate › accepts real calendar dates, including leap days | `shared/test/format.test.js` | - | ✅ |
| 6 | formatUsd (F0-7) › formats USD with 2 decimals and thousands separators | `shared/test/format.test.js` | F0-7 | ✅ |
| 7 | formatUsd (F0-7) › returns an empty string for missing or non-numeric input | `shared/test/format.test.js` | F0-7 | ✅ |
| 8 | cents conversion › round-trips amounts without floating point drift | `shared/test/format.test.js` | - | ✅ |

### Server (unit + API)

| # | Test | File | Criteria | Result |
|---|---|---|---|---|
| 1 | GET /api/health (F0-3) › reports ok, the app version and the schema version | `server/test/api.test.js` | F0-3 | ✅ |
| 2 | GET /api/health (F0-3) › reports 503 when the database is unavailable | `server/test/api.test.js` | F0-3 | ✅ |
| 3 | unknown API routes (F0-4) › return 404 with a JSON error, not HTML | `server/test/api.test.js` | F0-4 | ✅ |
| 4 | unknown API routes (F0-4) › also for other methods | `server/test/api.test.js` | F0-4 | ✅ |
| 5 | error handling › returns 400 JSON for malformed JSON bodies | `server/test/api.test.js` | - | ✅ |
| 6 | error handling › does not reveal the server technology | `server/test/api.test.js` | - | ✅ |
| 7 | loadConfig › defaults to port 3000 and data/pm.db in the project folder | `server/test/config.test.js` | - | ✅ |
| 8 | loadConfig › uses PORT and DB_PATH from the environment | `server/test/config.test.js` | - | ✅ |
| 9 | loadConfig › lets --port on the command line win over PORT (dev mode must stay on 3000) | `server/test/config.test.js` | - | ✅ |
| 10 | runMigrations (F0-2, F0-8) › starts at schema version 0 with no migrations | `server/test/migrate.test.js` | F0-2, F0-8 | ✅ |
| 11 | runMigrations (F0-2, F0-8) › applies migrations in numeric order, not alphabetical order | `server/test/migrate.test.js` | F0-2, F0-8 | ✅ |
| 12 | runMigrations (F0-2, F0-8) › does not re-run migrations that were already applied | `server/test/migrate.test.js` | F0-2, F0-8 | ✅ |
| 13 | runMigrations (F0-2, F0-8) › rolls back a failing migration completely and stops | `server/test/migrate.test.js` | F0-2, F0-8 | ✅ |
| 14 | runMigrations (F0-2, F0-8) › ignores files that are not numbered .sql migrations | `server/test/migrate.test.js` | F0-2, F0-8 | ✅ |
| 15 | runMigrations (F0-2, F0-8) › runs the real migrations folder without errors | `server/test/migrate.test.js` | F0-2, F0-8 | ✅ |
| 16 | openDatabase › turns on foreign key checks | `server/test/migrate.test.js` | - | ✅ |
| 17 | openDatabase › creates the database file and its folder (F0-2) | `server/test/migrate.test.js` | F0-2 | ✅ |

### Client (components)

| # | Test | File | Criteria | Result |
|---|---|---|---|---|
| 1 | App shell (F0-5) › shows the top bar, navigation and the empty Projects page | `client/test/App.test.jsx` | F0-5 | ✅ |
| 2 | App shell (F0-5) › shows a not-found page for unknown routes | `client/test/App.test.jsx` | F0-5 | ✅ |
| 3 | Status footer (F0-6) › shows "Server not reachable" when the request fails | `client/test/App.test.jsx` | F0-6 | ✅ |
| 4 | Status footer (F0-6) › shows "Server not reachable" when the server reports an error | `client/test/App.test.jsx` | F0-6 | ✅ |

### End-to-end (browser)

| # | Test | File | Criteria | Result |
|---|---|---|---|---|
| 1 | Feature 0: foundation › home redirects to Projects and shows the app shell (F0-1, F0-5) | `e2e/foundation.spec.js` | F0-1, F0-5 | ✅ |
| 2 | Feature 0: foundation › shows today in dd-Mmm, yyyy format (F0-7) | `e2e/foundation.spec.js` | F0-7 | ✅ |
| 3 | Feature 0: foundation › client-side routes work on reload and unknown pages show "Page not found" | `e2e/foundation.spec.js` | - | ✅ |
| 4 | Feature 0: foundation › health API and unknown API routes answer with JSON (F0-3, F0-4) | `e2e/foundation.spec.js` | F0-3, F0-4 | ✅ |
| 5 | Feature 0: foundation › footer shows "Server not reachable" when the API is down (F0-6) | `e2e/foundation.spec.js` | F0-6 | ✅ |
| 6 | Feature 0: foundation › layout fits a phone screen without horizontal scrolling | `e2e/foundation.spec.js` | - | ✅ |

## Manual tests

See [F0-manual-checklist.md](F0-manual-checklist.md) for the manual checks and the sign-off.
