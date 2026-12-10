# Implementation Plan: Admissions Dashboard & Role-Scoped Reporting

Performed by: Nguyen Quang Huy | Reviewed by: Pending (Le Duy Tai) | Edited by: Nguyen Quang Huy

**Feature**: `012-pa5-admissions-dashboard` | **Date**: 2026-12-05

## Architecture & Technical Stack

- **Backend**: Node.js + Express (`src/backend/src/modules/dashboard/dashboard.service.js`, `dashboard.routes.js`), Zod query validation, PostgreSQL 16 via `tx(..., { readOnly: true })` and `scopeClause`.
- **Frontend**: React 18 + Vite (`src/frontend/src/pages/Dashboard.jsx`, `src/frontend/src/index.css`) with lightweight inline SVG/CSS bar charts (no heavy external chart library required).
- **Testing**: Node built-in test runner (`src/backend/tests/integration/dashboard.test.js`) against PostgreSQL test DB.

## Data Sources (Aligned with PA3–PA5 Schema)

1. `leads` (`converted_student_id`, `status`, `owner_id`, `archived_at`, `created_at`)
2. `lead_stage_history` (`to_stage = 'lost'`, `reason`, `occurred_at`)
3. `registrations` (`status = 'active'`, `registered_at`, `class_intake_id`, `lead_id`)
4. `class_intakes` & `courses` (`capacity`, `occupancy`, `status`, `start_date`, `schedule`)
5. `tasks` (`status`, `due_at`, `completed_at`, `assignee_id`)
6. `users` (`role = 'counselor'`, `team_id`, `is_active`)

## Component Breakdown

1. **Backend Service (`dashboard.service.js`)**:
   - Validate query params (`from`, `to`, `counselorId`, `courseId`, `classStatus`) with Zod.
   - Enforce `FR-038`: Counselor scope restricted to `actor.id` for personal/lead/task metrics; Manager scope restricted to `actor.teamId` (or org-wide if configured) via `scopeClause`.
   - Return structured JSON: `range`, `summary` (`newLeads`, `convertedLeads`, `activeEnrollments`, `conversionRate`), `stageDistribution`, `lostReasons`, `counselorPerformance`, `taskSummary`, `registrationsByCourse`, `classCapacity`, and `generatedAt`.
2. **Frontend (`Dashboard.jsx`)**:
   - Filter bar (`from`, `to`, `counselorId` for Managers, `courseId`, `classStatus`, `Apply Filters` / `Reset`).
   - KPI summary cards + Table/Chart toggle (`View Chart` / `View Table`) for stage distribution, registrations by course, and counselor performance.
3. **Verification**:
   - Integration tests in `dashboard.test.js` + 10+ manual test cases in `PA5/test/`.
