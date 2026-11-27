# PA4 Sprint Meeting & Weekly Progress Report — Group 07
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| Field | Value |
|---|---|
| Sprint | Sprint 4 / PA4 |
| Sprint dates | 2026-11-16 to 2026-11-28 (submission deadline 2026-11-29) |
| Report status as of | 2026-11-27 |
| Evidence basis | Git history of `origin/main` and team branches; Jira statuses to be confirmed against board screenshots |

**Sprint goal:** Establish the PA4 baseline from Vision v1.5; update the Use Case Model and F06/F07 specifications; implement F06 (Activity & Task Management) and F07 (Student & Enrollment Management) with Spec Kit; produce the C4 Architecture Document; integrate end-to-end workflows; and package the submission.

---

## 1. Scrum Meeting 1 — Sprint Planning & Work Allocation

- **Date and time:** 2026-11-16, 21:00 (Asia/Ho_Chi_Minh)
- **Location / tool:** Google Meet & group Zalo
- **Facilitator:** Le Duy Tai
- **Attendees:** Le Duy Tai, Tran Ngoc Truc Ly, Nguyen Quang Huy, Phan Le Thanh Nhan, Lam Tuan Khanh (5/5)

### 1.1 Purpose
Review PA3 feedback, baseline Vision v1.5, and divide work across groups G0–G5 according to the PA4 task distribution.

### 1.2 Confirmed responsibilities

| Member | Short name | Sprint 4 responsibilities | Deliverables owned |
|---|:---:|---|---|
| **Le Duy Tai** | LDT / TD | Sprint coordination, Vision review (G0), `Changes.md` and Jira backlog (G1), F06/UC-001 Lead Interaction Logging (G2), System Context & Tech Stack (G3), Git/Jira evidence (G4), final ZIP packaging (G5). | Vision baseline, `Changes.md`, F06/UC-001 code, C4 Level 1, `PA4-Group07.zip`. |
| **Phan Le Thanh Nhan** | PLTN / M1 | Use Case Model & traceability (G1), F06/UC-002 Follow-up Task Management (G2), C4 Container & Deployment diagrams (G3), Weekly Report (G4), F06/UC-002 demo script and source review (G5). | `Use_Case_Model.md`, Spec Kit 007, migration 0010, task service/routes/UI, Container & Deployment diagrams, this report, demo script. |
| **Tran Ngoc Truc Ly** | TNTL / TN | F07 use-case specifications (G1), F07/UC-001 Lead to Student Conversion (G2), C4 Backend Component diagram (G3), AI Usage Report (G4), independent review (G5). | F07 specifications, F07/UC-001 code, Backend component diagram, `AI_Usage_Report.md`. |
| **Nguyen Quang Huy** | NQH / M2 | F06 use-case specifications (G1), F07/UC-002 & UC-003 Enrollment and Cancellation (G2), architecture cross-review (G3). | F06 specifications, F07/UC-002/003 code, review records. |
| **Lam Tuan Khanh** | LTK / M3 | Prototype/specification consistency review (G1), F06/UC-003 Appointment & Trial Scheduling (G2), C4 Frontend Component diagram (G3), demo video (G5). | Consistency review, F06/UC-003 code, Frontend component diagram, demo video. |

---

## 2. Scrum Meeting 2 — Mid-Sprint Progress & Integration

- **Date and time:** 2026-11-21, 21:00 (Asia/Ho_Chi_Minh)
- **Location / tool:** Google Meet
- **Facilitator:** Le Duy Tai
- **Attendees:** Le Duy Tai, Tran Ngoc Truc Ly, Nguyen Quang Huy, Phan Le Thanh Nhan, Lam Tuan Khanh

### 2.1 Progress review
1. **G1:** Use Case Model draft and `Changes.md` in progress; Jira backlog created.
2. **G2:**
   - F06/UC-001 (Tai): interaction logging and timeline under development.
   - F06/UC-002 (Nhan): Spec Kit `007-pa4-follow-up-tasks`, migration `0010_follow_up_tasks.sql`, service, routes, UI and an integration test file drafted (first committed 2026-11-20).
   - F06/UC-003 (Khanh): appointment scheduling and conflict detection under development.
   - F07/UC-001 (Ly): conversion logic and student/guardian link under development.
   - F07/UC-002/003 (Huy): intake capacity check and Manager cancellation under development.

### 2.2 Agreed invariant (DEC-09)
- A follow-up task is **overdue** only when `status = 'todo' AND due_at < now()`. Tasks in `doing`, `done`, `closed` or `cancelled` are never overdue. Overdue is derived at query time and never stored.
- Migration `0010_follow_up_tasks.sql` extends the existing `tasks` table without destructive changes.

---

## 3. Work Completed Since Meeting 2 (2026-11-22 to 2026-11-27)

| Date | Work item | Owner | Evidence |
|---|---|---|---|
| 2026-11-24 | Use Case Model rebuilt on the PA3 baseline: full FR-001–FR-038 traceability re-synchronized with the Vision, Staff User (ACT-00) generalization and `<<include>>`/`<<extend>>` relations restored, PA4 status column added. | Nhan | Commit `548c3d2`, PR #42 |
| 2026-11-24 | F06/UC-002 completed and verified: fixed task timeline type, audit-log call, and row locking; fixed a SQL defect in lead detail (`GET /api/leads/:id` failed for Counselors); updated stale integration tests. Backend integration suite **37/37 pass**, unit suite **13/13 pass** on an isolated test database. | Nhan | Commit `f7609a4`, PR #43 |
| 2026-11-24 | Consistency review of F06/F07 and related specifications. | Khanh | Commit `a61e241`, PR #41 |
| 2026-11-26 | F06/UC-001 lead interaction timeline, English UI option. | Tai | Commit `3f97b50`; test `lead-interactions.test.js` |
| 2026-11-27 | F07/UC-002/003: student detail, registration cancellation UI, integration tests, Spec Kit 008. | Huy | Commit `de358b1`, PR #44; test `student-enrollment.test.js` |
| 2026-11-27 | Decision to **retain the Administrator role** in PA4 documentation; Architecture Document Sections 1–2 revised; `Changes.md` updated. | Tai | Commit `bd5fc8d`, PR #45 |
| 2026-11-27 | Vietnamese default language with English toggle restored. | Tai | Commit `332c15c` |
| 2026-11-27 | F07/UC-001 lead conversion, specification and Spec Kit 009. | Ly | Commit `14ae55b` on branch `truc-ly/pa4-f07-uc001` (not yet merged at the time of that commit) |
| 2026-11-27 | Architecture Document Sections 3–6 rewritten against the merged code and combined with the Administrator wording from PR #45: Container Diagram (4 containers; outbox worker inside the API process; no email gateway), F06/UC-002 component view, Deployment Diagram converted to valid Mermaid `C4Deployment` (the previous `deployment` block does not render), traceability matrix. | Nhan | Branch `PA4/nhan` |
| 2026-11-27 | F06/UC-002 review fixes: `DELETE /api/tasks/:id` now scoped and audited (it previously let any staff member cancel any task in the organization); lead owner must be an active Counselor; Tasks page shows lead, priority, Overdue and assignee and supports search; Tasks hidden from the Administrator; deadline message from spec 6.3 shown in the UI. `follow-up-tasks.test.js` 10/10; flow checked through the Vite proxy on seeded data. | Nhan | Branch `PA4/nhan` |
| 2026-11-27 | Use Case Model v1.2: Administrator actor added; F01/UC-005 and F02/UC-001 moved to Administrator to match the code; F01/UC-001 (public registration) marked not implemented; PA4 status refreshed. Change note added to `Changes.md` (Section B). Demo script rewritten with the real seed accounts and Vietnamese UI labels. | Nhan | Branch `PA4/nhan` |

---

## 4. Status by Use Case (as of 2026-11-27)

| Use case | Owner | Spec Kit | Code in current integration | Integration test | Status |
|---|---|---|:---:|:---:|---|
| F06/UC-001 Record Lead Interaction | Tai | — | Yes | `lead-interactions.test.js` | Merged |
| F06/UC-002 Manage Follow-up Tasks | Nhan | `007-pa4-follow-up-tasks` | Yes (review fixes on `PA4/nhan`) | `follow-up-tasks.test.js` (10/10 pass) | Done, verified |
| F06/UC-003 Schedule Placement / Trial | Khanh | `006-pa3-lead-management` extension | Yes in current branch | `appointment-scheduling.test.js` (2/2) | API verified; UI checks pending |
| F07/UC-001 Convert Lead to Student | Ly | `009-pa4-ly-conversion-resume` | Included in current merge | `lead-conversion.test.js` | Integration verification pending |
| F07/UC-002 Enroll in Class Intake | Huy | `008-pa4-student-enrollment` | Yes | `student-enrollment.test.js` | Merged |
| F07/UC-003 Cancel Class Registration | Huy | `008-pa4-student-enrollment` | Yes | `student-enrollment.test.js` | Merged |

---

## 5. Member Contributions

| Member | Completed (with evidence) | Remaining |
|---|---|---|
| **Phan Le Thanh Nhan (M1)** | Use Case Model & traceability v1.2 (PR #42 and branch `PA4/nhan`); F06/UC-002 end-to-end with Spec Kit 007, migration 0010, service, routes, UI and 10 integration tests (PR #43 and branch `PA4/nhan`); fixes that made the shared backend suite pass; Container Diagram, F06/UC-002 component view, Deployment Diagram and traceability matrix checked against code; demo script; this report. | Record Meeting 3; source check before packaging (28/11). |
| **Le Duy Tai** | F06/UC-001 timeline (`3f97b50`); `Changes.md` and Administrator-role decision (PR #45); Architecture Sections 1–2; i18n restore; merging PRs #40–#45. | Jira evidence, final packaging. |
| **Tran Ngoc Truc Ly** | F07/UC-001 implementation, specification and Spec Kit 009 on branch `truc-ly/pa4-f07-uc001`. | Open PR and merge; Backend component diagram; `AI_Usage_Report.md` (not yet in the PA4 folder). |
| **Nguyen Quang Huy (M2)** | F07/UC-002/003 with UI, tests and Spec Kit 008 (PR #44). | Architecture cross-review record. |
| **Lam Tuan Khanh (M3)** | Specification consistency review (PR #41). | Manual UI verification for F06/UC-003; Frontend component diagram; demo video. |

---

## 6. Risks and Blockers

| # | Risk / blocker | Impact | Action | Owner |
|---|---|---|---|---|
| 1 | F06/UC-003 browser cancellation and timezone presentation have not yet been checked. | The API path is implemented; a manual UI walkthrough is still needed. | Run the manual UI guide and record the outcome before packaging. | Khanh, Tai |
| 2 | F07/UC-001 is only on a feature branch. | F07/UC-002 depends on conversion (`<<include>>`). | Open PR and merge after tests pass on `main`. | Ly |
| 3 | Architecture Document Section 3 was edited both in PR #45 and on `PA4/nhan`. | Merge conflict. | **Resolved 2026-11-27**: `PA4/nhan` updated to `main`; Sections 1–2 kept from PR #45, Sections 3–7 rewritten with the Administrator role. | Nhan |
| 4 | Administrator role retained (PR #45), but Use Case Model v1.1 described only Manager and Counselor. | Inconsistent deliverables. | **Resolved 2026-11-27** in Use Case Model v1.2 and `Changes.md` Section B. | Nhan |
| 5 | Commit messages cite the wrong Jira keys (`548c3d2` says SCRUM-60, Use Case Model is SCRUM-61; `f7609a4` says SCRUM-66, F06/UC-002 is SCRUM-67). | Traceability between Git and Jira. | Note the mapping in the evidence section. | Nhan |
| 6 | `Submission_Evidence/` and `AI_Usage_Report.md` are not yet in the PA4 folder. | Missing submission items. | Add before packaging. | Tai, Ly |
| 7 | PA3 Vision includes public registration and assigns staff/team administration to Manager. PA4 omits registration and uses Administrator for staff/team writes. | PA3 baseline and PA4 implementation differ. | **Resolved 2026-11-28:** Group 07 confirmed that PA3 Vision remains unchanged and documented the PA4 differences in `Changes.md` and Use Case Model v1.2. | Tai |
| 8 | Historical `student-enrollment.test.js` run expected `STUDENT_CONVERSION_REQUIRED` while `errorHandler` returned generic `CONFLICT`. | The earlier `main` + `PA4/nhan` baseline was 44/45; `error.js` is changed in this merge and the integrated suite has not been rerun. | Re-run the suite and record the result before release. | Huy |

---

## 7. Scrum Meeting 3 — Final Sprint Review & Retrospective (planned)

- **Planned date and time:** 2026-11-28, 20:30 (Asia/Ho_Chi_Minh), Google Meet
- **Facilitator:** Le Duy Tai
- **Agenda:**
  1. Decide on Complete F06/UC-003 UI checks and verify the integrated F07/UC-001 flow.
  2. Run the full backend test suite after resolving this merge; the prior branch baseline was 43/43, but current merged code has not been rerun.
  3. Integrated walkthrough on the merged build.
  4. Record the confirmed PA4 scope decision for FR-018/FR-023/FR-024 (risk 7); preserve the PA3 Vision baseline unchanged.
  5. Check the package for build artifacts and secrets (`dist/`, `node_modules/`, `.env`).
  6. Retrospective.
- **Outcome:** *To be recorded after the meeting.*

---

## 8. Jira Sprint Backlog

Jira project `SCRUM`. The **Repository status** column reflects Git evidence as of 2026-11-27; the Jira board status must be checked against screenshots in `Submission_Evidence/jira/`.

| Jira key | Work item | Assignee | Repository status | Git evidence |
|---|---|---|---|---|
| SCRUM-60 | Review and finalize Vision v1.5 baseline | Le Duy Tai | Not verifiable in Git | — |
| SCRUM-61 | Update Use Case Model and traceability | Phan Le Thanh Nhan | Done | `548c3d2` (message says SCRUM-60) |
| SCRUM-62 | F06 use-case specifications | Nguyen Quang Huy | Not verifiable in Git | — |
| SCRUM-63 | F07 use-case specifications | Tran Ngoc Truc Ly | In progress (branch) | `14ae55b` (F07/UC-001 spec) |
| SCRUM-64 | Prototype/specification consistency review | Lam Tuan Khanh | Done | `a61e241` |
| SCRUM-65 | `Changes.md` and Sprint 4 backlog | Le Duy Tai | Done | `bd5fc8d` |
| SCRUM-66 | F06/UC-001 Lead Interaction Logging | Le Duy Tai | Done | `3f97b50` |
| SCRUM-67 | F06/UC-002 Follow-up Task Management | Phan Le Thanh Nhan | Done | `f7609a4` (message says SCRUM-66) |
| SCRUM-68 | F06/UC-003 Trial & Placement Scheduling | Lam Tuan Khanh | Implemented; API verified, UI checks pending | `2c33f38`; T052 |
| SCRUM-69 | F07/UC-001 Student Conversion | Tran Ngoc Truc Ly | Included in current merge; verification pending | `14ae55b` |
| SCRUM-70 | F07/UC-002/003 Enrollment & Cancellation | Nguyen Quang Huy | Done | `de358b1` |
| SCRUM-71 | Integrate F06 and F07 end-to-end | Full team | Blocked by SCRUM-68, SCRUM-69 | — |
| SCRUM-72 | System Context & Tech Stack | Le Duy Tai | Done | `bd5fc8d` |
| SCRUM-73 | C4 Level 2 Container Diagram | Phan Le Thanh Nhan | Done (awaiting review) | Branch `PA4/nhan` |
| SCRUM-74 | C4 Level 3 Frontend Component Diagram | Lam Tuan Khanh | Not found in repository | — |
| SCRUM-75 | C4 Level 3 Backend Component Diagram | Tran Ngoc Truc Ly | Not found in repository (Architecture Section 4 now holds only the F06/UC-002 component view) | — |
| SCRUM-76 | Deployment Diagram | Phan Le Thanh Nhan | Done (awaiting review) | Branch `PA4/nhan` |
| SCRUM-77 | Sprint 4 Weekly Report | Phan Le Thanh Nhan | Done (this document; Meeting 3 pending) | — |
| SCRUM-78 | Team AI Usage Report | Tran Ngoc Truc Ly | Not found in PA4 folder | — |
| SCRUM-79 | PA4 demo video | Lam Tuan Khanh | Not verifiable in Git | — |
| SCRUM-80 | Source review & `PA4-Group07.zip` | Le Duy Tai / Phan Le Thanh Nhan | Pending (after Meeting 3) | — |
