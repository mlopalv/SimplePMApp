# F1 QA report

**Result: ✅ PASS**: 88 of 88 automated tests passed.

| | |
|---|---|
| Generated | 28-Nov, 2026 12:12 |
| App version | 0.1.0 |
| Code tested | commit `c4c9791` |
| Node.js | v24.14.0 |
| Command | `npm run qa:report -- F1` |

## Summary by level

| Level | Passed | Failed | Skipped |
|---|---|---|---|
| Unit (shared) | 21 | 0 | 0 |
| Server (unit + API) | 35 | 0 | 0 |
| Client (components) | 18 | 0 | 0 |
| End-to-end (browser) | 14 | 0 | 0 |

## Acceptance criteria coverage

| Criterion | Description | Automated tests | Result |
|---|---|---|---|
| F1-1 | **Create:** "+ New project" opens a form with Name, Scope description, Budget baseline and Budget executed. Saving adds the project and opens its page. | 6 | ✅ |
| F1-2 | **Required fields:** Name, Scope description and Budget baseline are required. Saving with any missing shows "Required" under that field and saves nothing. | 16 | ✅ |
| F1-3 | **Name rules:** at most 100 characters, leading/trailing spaces removed, and **unique** (ignoring upper/lower case). A duplicate shows "A project with this name already exists". | 12 | ✅ |
| F1-4 | **Budget rules:** USD amounts from 0 to 999,999,999,999.99, at most 2 decimals. Budget executed is optional (empty = $0.00) and **may exceed** the baseline. Negative, non-numeric or 3-decimal values are rejected with a clear message. | 17 | ✅ |
| F1-5 | **Money is exact:** amounts are stored in cents. Saving $96,512.75 and reading it back gives exactly $96,512.75. | 2 | ✅ |
| F1-6 | **List:** the Projects page shows all projects sorted by name (A→Z). Each card shows name, the first 120 characters of the scope, planned dates ("-" while there are no activities), "Not finished", the budget as "$96,512.75 of $250,000.00 (39%)" with a bar, and a gray traffic light labeled "No status yet". With no projects it shows "No projects yet" and a create button. | 4 | ✅ |
| F1-7 | **Over budget:** when executed > baseline, the bar is full and red, and the card shows "Over budget by $X". Baseline $0 shows "-" instead of a percentage. | 6 | ✅ |
| F1-8 | **Project page:** clicking a card opens `/projects/:id` with the full scope (line breaks kept), the three calculated dates, and budget baseline, executed, used % and remaining. An unknown id shows "Project not found". | 6 | ✅ |
| F1-9 | **Edit:** "Edit project" opens the form pre-filled. Saving updates the page and the list. The same rules as create apply. Cancel or Esc closes without changes. | 6 | ✅ |
| F1-10 | **Delete:** "Delete" asks *"Delete project "<name>"? This permanently deletes the project and everything in it. This cannot be undone."* Confirming deletes it and returns to the list; cancelling changes nothing. | 5 | ✅ |
| F1-11 | **API errors:** invalid input → `400` with a message per field; unknown id → `404`; duplicate name → `409`. Errors are JSON. | 9 | ✅ |
| F1-12 | **Dates are calculated:** the API returns `plannedStartDate`, `plannedEndDate` and `actualEndDate` as `null` for a project without activities. The UI shows "-". (The calculation itself arrives with Feature 2.) | 4 | ✅ |
| F1-13 | **Data survives a restart:** projects are still there after stopping and starting the app. | 1 | ✅ + manual checklist |
| F1-14 | **Phone width:** list, form and project page work at 375 px wide without sideways scrolling. | 1 | ✅ |

## All automated tests

### Unit (shared)

| # | Test | File | Criteria | Result |
|---|---|---|---|---|
| 1 | formatDate (F0-7) › formats an ISO date as dd-Mmm, yyyy | `shared/test/format.test.js` | - | ✅ |
| 2 | formatDate (F0-7) › accepts a date-time and uses only the date part | `shared/test/format.test.js` | - | ✅ |
| 3 | formatDate (F0-7) › returns an empty string for empty or invalid input | `shared/test/format.test.js` | - | ✅ |
| 4 | todayIso › uses the local calendar date, not UTC | `shared/test/format.test.js` | - | ✅ |
| 5 | isIsoDate › accepts real calendar dates, including leap days | `shared/test/format.test.js` | - | ✅ |
| 6 | formatUsd (F0-7) › formats USD with 2 decimals and thousands separators | `shared/test/format.test.js` | - | ✅ |
| 7 | formatUsd (F0-7) › returns an empty string for missing or non-numeric input | `shared/test/format.test.js` | - | ✅ |
| 8 | cents conversion › round-trips amounts without floating point drift | `shared/test/format.test.js` | - | ✅ |
| 9 | parseMoney (F1-4) › accepts plain numbers, decimals, thousands separators and a $ sign | `shared/test/projects.test.js` | F1-4 | ✅ |
| 10 | parseMoney (F1-4) › is exact: no floating point rounding (F1-5) | `shared/test/projects.test.js` | F1-4, F1-5 | ✅ |
| 11 | parseMoney (F1-4) › reports empty input separately | `shared/test/projects.test.js` | F1-4 | ✅ |
| 12 | parseMoney (F1-4) › rejects negative, non-numeric, too precise and too large amounts | `shared/test/projects.test.js` | F1-4 | ✅ |
| 13 | validateProject (F1-2, F1-3, F1-4) › accepts a valid project and converts money to cents | `shared/test/projects.test.js` | F1-2, F1-3, F1-4 | ✅ |
| 14 | validateProject (F1-2, F1-3, F1-4) › requires name, scope description and budget baseline (F1-2) | `shared/test/projects.test.js` | F1-2, F1-3, F1-4 | ✅ |
| 15 | validateProject (F1-2, F1-3, F1-4) › treats a name of only spaces as missing and trims names (F1-3) | `shared/test/projects.test.js` | F1-2, F1-3, F1-4 | ✅ |
| 16 | validateProject (F1-2, F1-3, F1-4) › limits names to 100 characters (F1-3) | `shared/test/projects.test.js` | F1-2, F1-3, F1-4 | ✅ |
| 17 | validateProject (F1-2, F1-3, F1-4) › limits the scope to 10,000 characters | `shared/test/projects.test.js` | F1-2, F1-3, F1-4 | ✅ |
| 18 | validateProject (F1-2, F1-3, F1-4) › makes budget executed optional (empty = $0.00) and allows it above the baseline (F1-4) | `shared/test/projects.test.js` | F1-2, F1-3, F1-4 | ✅ |
| 19 | validateProject (F1-2, F1-3, F1-4) › reports invalid budget amounts per field (F1-4) | `shared/test/projects.test.js` | F1-2, F1-3, F1-4 | ✅ |
| 20 | budgetUsedPercent (F1-7) › rounds to a whole percent | `shared/test/projects.test.js` | F1-7 | ✅ |
| 21 | budgetUsedPercent (F1-7) › returns null when the baseline is 0 | `shared/test/projects.test.js` | F1-7 | ✅ |

### Server (unit + API)

| # | Test | File | Criteria | Result |
|---|---|---|---|---|
| 1 | GET /api/health (F0-3) › reports ok, the app version and the schema version | `server/test/api.test.js` | - | ✅ |
| 2 | GET /api/health (F0-3) › reports 503 when the database is unavailable | `server/test/api.test.js` | - | ✅ |
| 3 | unknown API routes (F0-4) › return 404 with a JSON error, not HTML | `server/test/api.test.js` | - | ✅ |
| 4 | unknown API routes (F0-4) › also for other methods | `server/test/api.test.js` | - | ✅ |
| 5 | error handling › returns 400 JSON for malformed JSON bodies | `server/test/api.test.js` | - | ✅ |
| 6 | error handling › does not reveal the server technology | `server/test/api.test.js` | - | ✅ |
| 7 | loadConfig › defaults to port 3000 and data/pm.db in the project folder | `server/test/config.test.js` | - | ✅ |
| 8 | loadConfig › uses PORT and DB_PATH from the environment | `server/test/config.test.js` | - | ✅ |
| 9 | loadConfig › lets --port on the command line win over PORT (dev mode must stay on 3000) | `server/test/config.test.js` | - | ✅ |
| 10 | runMigrations (F0-2, F0-8) › starts at schema version 0 with no migrations | `server/test/migrate.test.js` | - | ✅ |
| 11 | runMigrations (F0-2, F0-8) › applies migrations in numeric order, not alphabetical order | `server/test/migrate.test.js` | - | ✅ |
| 12 | runMigrations (F0-2, F0-8) › does not re-run migrations that were already applied | `server/test/migrate.test.js` | - | ✅ |
| 13 | runMigrations (F0-2, F0-8) › rolls back a failing migration completely and stops | `server/test/migrate.test.js` | - | ✅ |
| 14 | runMigrations (F0-2, F0-8) › ignores files that are not numbered .sql migrations | `server/test/migrate.test.js` | - | ✅ |
| 15 | runMigrations (F0-2, F0-8) › runs the real migrations folder without errors | `server/test/migrate.test.js` | - | ✅ |
| 16 | openDatabase › turns on foreign key checks | `server/test/migrate.test.js` | - | ✅ |
| 17 | openDatabase › creates the database file and its folder (F0-2) | `server/test/migrate.test.js` | - | ✅ |
| 18 | POST /api/projects (F1-1) › creates a project and returns it with calculated fields | `server/test/projects.api.test.js` | F1-1 | ✅ |
| 19 | POST /api/projects (F1-1) › trims the name and treats an empty budget executed as $0.00 | `server/test/projects.api.test.js` | F1-1 | ✅ |
| 20 | validation (F1-2, F1-4, F1-11) › returns 400 with a message per missing required field and saves nothing | `server/test/projects.api.test.js` | F1-2, F1-4, F1-11 | ✅ |
| 21 | validation (F1-2, F1-4, F1-11) › rejects invalid budget amounts | `server/test/projects.api.test.js` | F1-2, F1-4, F1-11 | ✅ |
| 22 | validation (F1-2, F1-4, F1-11) › rejects names over 100 characters (F1-3) | `server/test/projects.api.test.js` | F1-2, F1-4, F1-11, F1-3 | ✅ |
| 23 | validation (F1-2, F1-4, F1-11) › accepts budget executed above the baseline (F1-4) | `server/test/projects.api.test.js` | F1-2, F1-4, F1-11 | ✅ |
| 24 | validation (F1-2, F1-4, F1-11) › returns null used % when the baseline is 0 (F1-7) | `server/test/projects.api.test.js` | F1-2, F1-4, F1-11, F1-7 | ✅ |
| 25 | unique names (F1-3, F1-11) › returns 409 for a duplicate name, ignoring upper/lower case | `server/test/projects.api.test.js` | F1-3, F1-11 | ✅ |
| 26 | unique names (F1-3, F1-11) › returns 409 when renaming to an existing name, but allows keeping your own name | `server/test/projects.api.test.js` | F1-3, F1-11 | ✅ |
| 27 | money is exact (F1-5) › stores cents and returns exactly the amount entered | `server/test/projects.api.test.js` | F1-5 | ✅ |
| 28 | GET /api/projects (F1-6) › lists projects sorted by name A→Z, ignoring case | `server/test/projects.api.test.js` | F1-6 | ✅ |
| 29 | GET /api/projects/:id (F1-8, F1-11, F1-12) › returns one project with null calculated dates while there are no activities | `server/test/projects.api.test.js` | F1-8, F1-11, F1-12 | ✅ |
| 30 | GET /api/projects/:id (F1-8, F1-11, F1-12) › returns 404 JSON for unknown or malformed ids | `server/test/projects.api.test.js` | F1-8, F1-11, F1-12 | ✅ |
| 31 | PUT /api/projects/:id (F1-9) › updates all fields and the updated date | `server/test/projects.api.test.js` | F1-9 | ✅ |
| 32 | PUT /api/projects/:id (F1-9) › applies the same validation as create and changes nothing on error | `server/test/projects.api.test.js` | F1-9 | ✅ |
| 33 | PUT /api/projects/:id (F1-9) › returns 404 for an unknown project | `server/test/projects.api.test.js` | F1-9 | ✅ |
| 34 | DELETE /api/projects/:id (F1-10) › deletes the project | `server/test/projects.api.test.js` | F1-10 | ✅ |
| 35 | DELETE /api/projects/:id (F1-10) › returns 404 for an unknown project | `server/test/projects.api.test.js` | F1-10 | ✅ |

### Client (components)

| # | Test | File | Criteria | Result |
|---|---|---|---|---|
| 1 | App shell (F0-5) › shows the top bar, navigation and the empty Projects page | `client/test/App.test.jsx` | - | ✅ |
| 2 | App shell (F0-5) › shows a not-found page for unknown routes | `client/test/App.test.jsx` | - | ✅ |
| 3 | Status footer (F0-6) › shows "Server not reachable" when the request fails | `client/test/App.test.jsx` | - | ✅ |
| 4 | Status footer (F0-6) › shows "Server not reachable" when the server reports an error | `client/test/App.test.jsx` | - | ✅ |
| 5 | Projects list (F1-6) › shows a card per project with scope preview, dates, budget and traffic light | `client/test/projects.test.jsx` | F1-6 | ✅ |
| 6 | Projects list (F1-6) › shows an empty state with a create button when there are no projects | `client/test/projects.test.jsx` | F1-6 | ✅ |
| 7 | Over budget display (F1-7) › shows a full red bar and "Over budget by $X" | `client/test/projects.test.jsx` | F1-7 | ✅ |
| 8 | Over budget display (F1-7) › shows "-" instead of a percentage when the baseline is $0 | `client/test/projects.test.jsx` | F1-7 | ✅ |
| 9 | Create project (F1-1, F1-2) › creates a project and opens its page | `client/test/projects.test.jsx` | F1-1, F1-2 | ✅ |
| 10 | Create project (F1-1, F1-2) › shows "Required" under each missing field and sends nothing | `client/test/projects.test.jsx` | F1-1, F1-2 | ✅ |
| 11 | Create project (F1-1, F1-2) › shows money errors from the shared rules before calling the server (F1-4) | `client/test/projects.test.jsx` | F1-1, F1-2, F1-4 | ✅ |
| 12 | Duplicate name (F1-3) › shows the server message under the Name field and keeps the dialog open | `client/test/projects.test.jsx` | F1-3 | ✅ |
| 13 | Project page (F1-8, F1-12) › shows the full scope with line breaks, dates as "-" and budget details | `client/test/projects.test.jsx` | F1-8, F1-12 | ✅ |
| 14 | Project page (F1-8, F1-12) › shows "Project not found" for an unknown id | `client/test/projects.test.jsx` | F1-8, F1-12 | ✅ |
| 15 | Edit project (F1-9) › opens a pre-filled form and updates the page on save | `client/test/projects.test.jsx` | F1-9 | ✅ |
| 16 | Edit project (F1-9) › closes with Esc without saving | `client/test/projects.test.jsx` | F1-9 | ✅ |
| 17 | Delete project (F1-10) › asks for confirmation, deletes and returns to the list | `client/test/projects.test.jsx` | F1-10 | ✅ |
| 18 | Delete project (F1-10) › does nothing when cancelled | `client/test/projects.test.jsx` | F1-10 | ✅ |

### End-to-end (browser)

| # | Test | File | Criteria | Result |
|---|---|---|---|---|
| 1 | Feature 0: foundation › home redirects to Projects and shows the app shell (F0-1, F0-5) | `e2e/foundation.spec.js` | - | ✅ |
| 2 | Feature 0: foundation › shows today in dd-Mmm, yyyy format (F0-7) | `e2e/foundation.spec.js` | - | ✅ |
| 3 | Feature 0: foundation › client-side routes work on reload and unknown pages show "Page not found" | `e2e/foundation.spec.js` | - | ✅ |
| 4 | Feature 0: foundation › health API and unknown API routes answer with JSON (F0-3, F0-4) | `e2e/foundation.spec.js` | - | ✅ |
| 5 | Feature 0: foundation › footer shows "Server not reachable" when the API is down (F0-6) | `e2e/foundation.spec.js` | - | ✅ |
| 6 | Feature 0: foundation › layout fits a phone screen without horizontal scrolling | `e2e/foundation.spec.js` | - | ✅ |
| 7 | Feature 1: projects › create a project, see it on its page and in the list (F1-1, F1-6, F1-8) | `e2e/projects.spec.js` | F1-1, F1-6, F1-8 | ✅ |
| 8 | Feature 1: projects › validation: required fields and duplicate names (F1-2, F1-3) | `e2e/projects.spec.js` | F1-2, F1-3 | ✅ |
| 9 | Feature 1: projects › over budget is shown in red (F1-7) | `e2e/projects.spec.js` | F1-7 | ✅ |
| 10 | Feature 1: projects › edit a project (F1-9) | `e2e/projects.spec.js` | F1-9 | ✅ |
| 11 | Feature 1: projects › delete a project after confirming; cancel keeps it (F1-10) | `e2e/projects.spec.js` | F1-10 | ✅ |
| 12 | Feature 1: projects › unknown project shows "Project not found" (F1-8) | `e2e/projects.spec.js` | F1-8 | ✅ |
| 13 | Feature 1: projects › projects are kept by the server across page loads (F1-13) | `e2e/projects.spec.js` | F1-13 | ✅ |
| 14 | Feature 1: projects › list, form and project page fit a phone screen (F1-14) | `e2e/projects.spec.js` | F1-14 | ✅ |

## Manual tests

See [F1-manual-checklist.md](F1-manual-checklist.md) for the manual checks and the sign-off.
