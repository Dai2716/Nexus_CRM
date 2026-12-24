# PA5 UI Alignment and Regression Results

Date: 2026-12-22, Asia/Ho_Chi_Minh. Performed by: Tran Ngoc Truc Ly (UI review role, PA5-D final product review).
Scope: presentation-only alignment of the frontend with the PA3 Part D prototypes. No backend route, policy,
schema, or business rule changed.

## Spec Kit compliance check

| Rule | Source | How the change complies |
|---|---|---|
| AI drafts are edited, copied and sent manually; no auto-email | Constitution, Product Constraints | The AI dialog keeps its behavior; only its date text uses the shared formatter. |
| Timestamps shown in `Asia/Ho_Chi_Minh` | F06 FR-003 | One formatter (`src/frontend/src/lib/datetime.js`) renders every timestamp as `dd/mm/yyyy HH:mm` in `Asia/Ho_Chi_Minh`. Calendar-only `DATE` values (`YYYY-MM-DD`) are reformatted without time-zone conversion. |
| Pipeline uses Lead stages and Lead records | F04 AC-108 | `/pipeline` cards now read Lead fields (name, counselor, source) and link to the Lead. The previous cards read legacy enrollment fields and showed no Lead names. |
| Score shown with its scale | F04 AC-205 | Trial results show `78 / 100 points`; the maximum and scale are kept. |
| View Chart / View Table toggle | F08 AC-402 | Toggle unchanged; labels are translated. |
| Progress state and no duplicate AI submission | F09 FR-016 | Dialog logic unchanged. |
| Stage transitions are server-authoritative | F04 AC-101–105 | The stage form keeps the same API call, server-provided transition list and reason rule. The stepper is read-only. |
| Evidence-based verification | Constitution IV | Commands and results below. |

## Changes

| Area | Change |
|---|---|
| Shared styles | Navy sidebar with Nexus CRM brand, consistent buttons, inputs, cards, tables and badges (`index.css`). |
| Lead detail (F03/UC-003) | Header with stage badge and grouped actions; pipeline card holding the stage form; tabs: Overview, Follow-up Tasks, Activity Timeline, Appointments, History. Tabs only hide panels, so unsaved form input is kept. |
| Date and time | Single `dd/mm/yyyy HH:mm` format for Lead, task, registration, dashboard, team-request and AI-dialog dates. |
| Vietnamese text | Dashboard (F08), course catalog, intakes and search (F05), and Lead detail strings added to `i18n.jsx`. |
| Pipeline (F04) | Lead-based cards as described above. |

## Verification

The database was a disposable synthetic container, not the development/shared database.

| Check | Command / method | Result |
|---|---|---|
| Backend unit | `npm run test:unit` (src/backend) | PASS — 135/135 |
| Backend integration | `npm run test:integration` with `TEST_DATABASE_URL` on an isolated `*_test` database carrying the `nexus-crm:isolated-test:v1` marker | PASS — 203/203 |
| Frontend build | `npm run build` (src/frontend) | PASS |
| Untranslated text scan | Headless browser, Vietnamese mode, text nodes without Vietnamese letters on Dashboard, Courses (3 tabs + Add course form), Pipeline and every Lead detail tab | PASS — only synthetic data values remained (names, rooms, course titles, programs) |
| Lead detail, Counselor and Manager | Opened every tab; checked actions per role, appointment results and dates | PASS |
| AI email dialog | Opened as Manager; options, quota line and controls rendered | PASS |

## Known limitations

- Native date pickers (`<input type="date">`) follow the browser's language, not the app's. A Vietnamese browser shows `dd/mm/yyyy`.
- Seeded synthetic records (task titles, room names, comments) are English data, not UI text.
- Pipeline drag-and-drop was not added. It is a new behavior that needs a Spec Kit update under F04 AC-101–105 first.

## Owner review requested

| Screen | Owner / reviewer | Please confirm |
|---|---|---|
| Pipeline (F04) | M3 / M2 | Lead-based cards meet AC-108. |
| Courses (F05) | M2 / M3 | Vietnamese labels for catalog, intake and search. |
| Dashboard (F08) | M1 / Le Duy Tai | Vietnamese labels and period/updated date format. |
| Lead detail (F03) and AI dialog (F09) | Le Duy Tai / Tran Ngoc Truc Ly | Tabbed layout and grouped actions. |
