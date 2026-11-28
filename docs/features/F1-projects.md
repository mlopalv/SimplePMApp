# Feature 1: Projects

**Goal:** create, view, edit and delete projects. Status: **criteria approved 27-Nov, 2026** (including the 5 proposed rules below).

## Scope
- **Fields** (Features v1.4):
  - Id: automatic.
  - Name.
  - Scope description.
  - Budget baseline (USD, 2 decimals).
  - Budget executed (USD, 2 decimals).
- **Calculated** (shown, never typed):
  - Planned start, planned finish and actual finish dates. They come from activities, so they show "-" until Feature 2 adds activities.
  - Budget used % = executed ÷ baseline.
  - Remaining budget = baseline - executed.
- **Screens:**
  - *Projects list:* one card per project with name, a shortened scope, dates, budget bar, and a gray traffic light ("No status yet" until Feature 6 adds follow-ups).
  - *New / Edit project form:* a dialog.
  - *Project page:* Overview with scope, dates and budget. Later features add tabs here: Activities, Milestones, Risks, Issues, Follow-ups.
  - *Delete:* a confirmation dialog.
- **API:**
  - `GET /api/projects`
  - `POST /api/projects`
  - `GET /api/projects/:id`
  - `PUT /api/projects/:id`
  - `DELETE /api/projects/:id`
- **Database:** migration `001_create_projects.sql`, with money stored in cents.

## Acceptance criteria
| # | Criterion | How it's checked |
|---|---|---|
| F1-1 | **Create:** "+ New project" opens a form with Name, Scope description, Budget baseline and Budget executed. Saving adds the project and opens its page. | Component + E2E |
| F1-2 | **Required fields:** Name, Scope description and Budget baseline are required. Saving with any missing shows "Required" under that field and saves nothing. | Component + API |
| F1-3 | **Name rules:** at most 100 characters, leading/trailing spaces removed, and **unique** (ignoring upper/lower case). A duplicate shows "A project with this name already exists". | API + Component |
| F1-4 | **Budget rules:** USD amounts from 0 to 999,999,999,999.99, at most 2 decimals. Budget executed is optional (empty = $0.00) and **may exceed** the baseline. Negative, non-numeric or 3-decimal values are rejected with a clear message. | Unit + API |
| F1-5 | **Money is exact:** amounts are stored in cents. Saving $96,512.75 and reading it back gives exactly $96,512.75. | API |
| F1-6 | **List:** the Projects page shows all projects sorted by name (A→Z). Each card shows name, the first 120 characters of the scope, planned dates ("-" while there are no activities), "Not finished", the budget as "$96,512.75 of $250,000.00 (39%)" with a bar, and a gray traffic light labeled "No status yet". With no projects it shows "No projects yet" and a create button. | Component + E2E |
| F1-7 | **Over budget:** when executed > baseline, the bar is full and red, and the card shows "Over budget by $X". Baseline $0 shows "-" instead of a percentage. | Unit + Component |
| F1-8 | **Project page:** clicking a card opens `/projects/:id` with the full scope (line breaks kept), the three calculated dates, and budget baseline, executed, used % and remaining. An unknown id shows "Project not found". | Component + E2E |
| F1-9 | **Edit:** "Edit project" opens the form pre-filled. Saving updates the page and the list. The same rules as create apply. Cancel or Esc closes without changes. | Component + E2E |
| F1-10 | **Delete:** "Delete" asks *"Delete project "<name>"? This permanently deletes the project and everything in it. This cannot be undone."* Confirming deletes it and returns to the list; cancelling changes nothing. | Component + E2E |
| F1-11 | **API errors:** invalid input → `400` with a message per field; unknown id → `404`; duplicate name → `409`. Errors are JSON. | API |
| F1-12 | **Dates are calculated:** the API returns `plannedStartDate`, `plannedEndDate` and `actualEndDate` as `null` for a project without activities. The UI shows "-". (The calculation itself arrives with Feature 2.) | API + Component |
| F1-13 | **Data survives a restart:** projects are still there after stopping and starting the app. | E2E (manual checklist too) |
| F1-14 | **Phone width:** list, form and project page work at 375 px wide without sideways scrolling. | E2E |

## Rules (approved)
1. **Unique project names** (ignoring upper/lower case), so two projects can't both be called "CRM Migration".
2. **Name limit of 100 characters;** the scope description has no practical limit (up to 10,000 characters).
3. **Budget executed may exceed the baseline,** shown in red as "Over budget".
4. **List sorted by name** A→Z. A search box can come later if you have many projects.
5. **Delete** uses a simple confirmation dialog, not "type the project name to confirm".

## Out of scope (later features)
Activities and calculated dates (F2), milestones (F3), timeline (F4), risks and issues (F5), follow-ups and traffic lights (F6), reports (F7).
