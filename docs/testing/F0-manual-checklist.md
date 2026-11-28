# Feature 0: manual test checklist

Run these in PowerShell from the project folder. Tick each box, or note what you saw.

## 1. Install and start (F0-1, F0-2)
- [X] `npm install` finishes without errors.
- [X] `npm start` ends with `Simple PM v0.1.0 running at http://localhost:3000`.
- [X] The line before it reads `Database: ...\data\pm.db (schema v0)`.
- [X] The file `data\pm.db` now exists.

## 2. The app in the browser (F0-5, F0-7)
Open http://localhost:3000.
- [X] You are taken to `/projects`.
- [X] The dark top bar shows **Simple PM** and **Projects**.
- [X] The page says **No projects yet.**
- [X] Today's date appears top right in the format `27-Nov, 2026`.
- [X] The footer is green: **Server connected · database schema v0 · Simple PM v0.1.0**.
- [X] Go to http://localhost:3000/anything: you see **Page not found**, and its link takes you back to Projects.
- [X] Narrow the browser window to phone width: nothing is cut off and there's no sideways scrolling.

## 3. Server down (F0-6)
- [X] Stop the server (`Ctrl+C`). Run only the browser part: `npm run dev --workspace client`, then open http://localhost:5173. The footer is red: **Server not reachable**. Stop it with `Ctrl+C`.

## 4. Restart keeps the database (F0-2)
- [X] Run `npm start` again: it starts normally on the existing `data\pm.db` (no errors, no "applied" migrations listed).

## 5. Health API (F0-3, F0-4)
- [X] http://localhost:3000/api/health shows `{"status":"ok","version":"0.1.0","database":{"ok":true,"schemaVersion":0}}`.
- [X] http://localhost:3000/api/nothing shows a JSON error with `"code":"NOT_FOUND"`.

## 6. Development mode (F0-10)
- [X] `npm run dev` starts both parts. http://localhost:5173 shows the app with the green footer.
- [X] Change the text "Creating projects arrives in Feature 1." in `client\src\pages\ProjectsPage.jsx` and save: the page updates by itself. Undo the change.

## 7. Automated tests (F0-9)
- [X] `npm test` passes: 3 groups (shared 8, server 17, client 4 tests), all green.
- [X] `npm run test:e2e` runs Edge in the background (no window) and reports **6 passed**.

**Sign-off:** ✅ Feature 0 accepted. Date: 27-Nov, 2026 (Mauricio López)
