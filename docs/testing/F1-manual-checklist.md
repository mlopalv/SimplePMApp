# Feature 1: manual test checklist

Start the app with `npm start` and open http://localhost:3000. On first start after this update, the console shows `applied 001_create_projects.sql`.
These steps create projects in your real database (`data\pm.db`); the last section deletes them again.

## 1. Empty list (F1-6)
- [X] The Projects page says **No projects yet.** and shows a **+ New project** button.

## 2. Create (F1-1, F1-2, F1-4)
- [X] Click **+ New project** and click **Save** without filling anything in: **Required** appears under Name, Scope description and Budget baseline.
- [X] Type `-5` in Budget baseline and `1.234` in Budget executed, then Save: you see **Cannot be negative** and **Use at most 2 decimals**.
- [X] Fill in: Name `CRM Migration`; Scope over two lines (press Enter between them); Budget baseline `250000`; Budget executed `$96,512.75`. Save.
- [X] The project page opens. The scope shows both lines, and the budget reads **$96,512.75 of $250,000.00 (39%)**, Remaining **$153,487.25**.
- [X] Planned start, Planned finish and Actual finish show **-** / **Not finished**.

## 3. Unique names (F1-3)
- [X] Create another project named `crm migration` (lower case): **A project with this name already exists** appears under Name.
- [X] Change the name to `Office Relocation`, baseline `80000`, executed `86250.40`, and Save.

## 4. List and over budget (F1-6, F1-7)
- [X] Go to **Projects**. Both cards are shown, sorted A→Z: CRM Migration, then Office Relocation.
- [X] Each card shows a gray traffic light and **No status yet**.
- [X] The Office Relocation card shows a full red bar and **Over budget by $6,250.40**.
- [X] Clicking anywhere on a card opens that project.

## 5. Edit (F1-9)
- [X] On CRM Migration, click **Edit project**: the form is pre-filled (baseline shows `250000.00`).
- [X] Press **Esc**: the dialog closes and nothing changes.
- [X] Edit again, change the name to `CRM Migration v2` and Budget executed to `125000`, then Save: the page shows the new name and **$125,000.00 of $250,000.00 (50%)**.

## 6. Data survives a restart (F1-13)
- [X] Stop the app (`Ctrl+C`) and start it again with `npm start`: both projects are still there with the same values.

## 7. Phone width (F1-14)
- [X] Narrow the browser window to phone width: the list, the project page and the edit form are all usable without sideways scrolling.

## 8. Not found (F1-8)
- [X] Open http://localhost:3000/projects/999: **Project not found**, with a link back to Projects.

## 9. Delete (F1-10)
- [X] On Office Relocation, click **Delete**. The message reads *Delete project "Office Relocation"? This permanently deletes the project and everything in it. This cannot be undone.*
- [X] Click **Cancel**: nothing changes.
- [X] Click **Delete** again and confirm: you're back on the list, and Office Relocation is gone.
- [X] Delete CRM Migration v2 too, if you want an empty database again.

## 10. Automated tests
- [X] `npm run qa:report -- F1` ends with **PASS**, and `docs\testing\F1-qa-report.md` shows every criterion ✅ or "Manual checklist".

**Sign-off:** ✅ Feature 1 accepted. Date: 27-Nov, 2026 (Mauricio López)
