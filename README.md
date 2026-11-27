# Simple PM

A simple, local project management application: projects, activities, milestones, timeline, risks and issues, follow-ups with status traffic lights, and status reports.

Runs on your own computer with a single SQLite database file. Single user for now.

## Requirements
- [Node.js](https://nodejs.org) 22 or newer (developed on Node 24)
- Microsoft Edge (only for the automated browser tests)

## Getting started
```powershell
npm install
npm start
```
Then open http://localhost:3000. The database is created automatically at `data/pm.db`.

## Commands
| Command | What it does |
|---|---|
| `npm start` | Builds the browser app and starts the server at http://localhost:3000 |
| `npm run dev` | Development mode with live reload: open http://localhost:5173 (API runs on port 3000) |
| `npm test` | Unit, API and component tests |
| `npm run test:e2e` | End-to-end tests in Microsoft Edge (uses a separate, temporary database) |
| `npm run test:all` | All of the above |
| `npm run qa:report -- F1` | Runs all tests and writes the QA report `docs/testing/F1-qa-report.md` (every test, its result and the acceptance criteria it covers) |

## Settings
| Variable | Default | Meaning |
|---|---|---|
| `PORT` | `3000` | Server port |
| `DB_PATH` | `data/pm.db` | Database file (relative to the project folder) |

**Backup:** stop the app and copy the `data` folder.

## Project layout
```
client/    React + Vite browser app
server/    Node.js + Express API, SQLite database and migrations
shared/    Code used by both (date and money formatting)
e2e/       End-to-end browser tests (Playwright)
design/    UML design and clickable prototype (open with a local web server)
docs/      Feature acceptance criteria and manual test checklists
```

## How features are delivered
Each feature has:
1. acceptance criteria in `docs/features/F<n>-*.md`;
2. automated tests whose names mention the criteria they cover, e.g. `(F1-3)`;
3. a QA report, `docs/testing/F<n>-qa-report.md`, generated with `npm run qa:report -- F<n>`;
4. a manual checklist with sign-off, `docs/testing/F<n>-manual-checklist.md`.

A feature is committed and tagged only after the QA report passes and the manual checklist is signed off.
