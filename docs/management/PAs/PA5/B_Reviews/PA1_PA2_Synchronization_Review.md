# PA1–PA2 Synchronization Review Against Final Application (PA5)
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Pending (M2) | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / Group | Nexus CRM / Group 07 |
| Reviewed Artifacts | `PA1/PA1_report.md`, `PA2/01-Project-Plan.md`, `PA2/02-Vision-Document.md` |
| Baseline Reference | `PA3/B_Vision/Vision_Document.md` (v1.5), `PA4/Changes.md`, Integrated PA5 Codebase |
| Date | 2026-12-22 |

---

## 1. Purpose
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Pending (M2) | Edited by: Nguyen Quang Huy

This document records M1's review of the historical **PA1** and **PA2** planning and requirements artifacts against the final integrated **Nexus CRM** application in **PA5**. Historical PA1/PA2 files are preserved as submitted baselines; this synchronization table documents all evolved decisions so that the final PA5 package remains traceable from PA1 through PA5.

---

## 2. PA1–PA2 to Final App Alignment Matrix
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Pending (M2) | Edited by: Nguyen Quang Huy

| Area | PA1 / PA2 Baseline | Final Integrated App (PA5) | Alignment Status & Action |
|---|---|---|---|
| **User Roles & Access Control** | PA1 Proposal listed `Manager` and `Counselor`; PA2 Vision excluded public registration initially and later evolved in PA3/PA4. | Three active roles in codebase: **Administrator (`admin`)** for staff/team/audit management, **Manager (`manager`)** for team supervision/assignment/cancellations, and **Counselor (`counselor`)** for lead/student/task workflows. | **Aligned via `PA4/Changes.md` (Section A & B) and `012-public-staff-registration`.** |
| **Lead Bulk Import (F03)** | PA2 Vision included CSV/XLSX bulk lead import. | Permanently removed from product scope in PA3; lead intake uses the validated **Create Lead** form with privacy-safe duplicate detection. | **Aligned via `PA3/Changes.md`.** Confirmed absent in final UI/API. |
| **Technology Stack** | PA2 Project Plan left exact frontend/backend/DB/AI choices provisional. | Final stack: **React 18.3 + Vite 5.3**, **Node.js 22+ + Express 4.19**, **PostgreSQL 16 (Docker)** with SQL ledger migrations (`0001–0018`), **JWT + httpOnly refresh rotation**, **Anthropic Claude / Gemini AI integration**. | **Synchronized.** Reflected in `PA4/B_Architecture/Architecture_Document.md` and PA5 Test Plan. |
| **Pipeline & Enrollment Data Model** | PA1/PA2 described generic `enrollments` tracking. | Fixed 6-stage Lead pipeline (`new`, `contacted`, `consulting`, `trial`, `enrolled`, `lost`) + `class_intakes` + `registrations` (`active`/`cancelled`) with atomic seat checks. | **Synchronized.** `F08` Dashboard (`dashboard.service.js`) updated in PA5 to read `registrations`, `converted_student_id`, and `leadTeamReadScopeClause`. |
| **AI Feature (`F09`)** | PA1/PA2 proposed AI email drafting assistant. | Implemented via `013-pa5-ai-email-draft` (`email-draft.service.js`) with stateless interaction-scoped drafting, rolling quota checks, graceful degradation, and manual copy/send (no automatic SMTP). | **Aligned with PA2/PA3 NFR-006.** |
| **Testing Target** | PA2 Project Plan required ≥ 50 functional test cases across 5 use cases in PA5. | PA5 Test Plan covers ≥ 50 manual test cases (`F02/UC-001`, `F04/UC-002`, `F05/UC-004`, `F08/UC-001`, `F09/UC-002`) plus 16+ automated integration test suites. | **Synchronized via `A_Testing/Consolidated_Test_Report.md`.** |

---

## 3. Conclusion
Performed by: Nguyen Quang Huy (M1) | Reviewed by: Pending (M2) | Edited by: Nguyen Quang Huy

All core objectives and 9 functional groups (`F01–F09`) proposed in **PA1** and **PA2** are accounted for in the final PA5 application, with scope refinements cleanly traced through `PA3/Changes.md`, `PA4/Changes.md`, and this PA5 synchronization review.
