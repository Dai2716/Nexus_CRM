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
| 2026-11-27 | F07/UC-001 lead conversion, specification and Spec Kit 009. | Ly | Commit `14ae55b` on branch `truc-ly/pa4-f07-uc001` (**not yet merged**) |
| 2026-11-27 | C4 Container Diagram rewritten to match the code (4 containers; outbox worker runs inside the API process; no email gateway). | Nhan | Local change on `PA4/nhan` (**not yet committed**) |

---

## 4. Status by Use Case (as of 2026-11-27)

| Use case | Owner | Spec Kit | Code on `main` | Integration test | Status |
|---|---|---|:---:|:---:|---|
| F06/UC-001 Record Lead Interaction | Tai | — | Yes | `lead-interactions.test.js` | Merged |
| F06/UC-002 Manage Follow-up Tasks | Nhan | `007-pa4-follow-up-tasks` | Yes | `follow-up-tasks.test.js` (6/6 pass) | Done, verified |
| F06/UC-003 Schedule Placement / Trial | Khanh | — | No | — | **Not found in repository** |
| F07/UC-001 Convert Lead to Student | Ly | `009-pa4-ly-conversion-resume` | No (branch only) | `lead-conversion.test.js` (branch) | Awaiting PR/merge |
| F07/UC-002 Enroll in Class Intake | Huy | `008-pa4-student-enrollment` | Yes | `student-enrollment.test.js` | Merged |
| F07/UC-003 Cancel Class Registration | Huy | `008-pa4-student-enrollment` | Yes | `student-enrollment.test.js` | Merged |

---

## 5. Member Contributions

| Member | Completed (with evidence) | Remaining |
|---|---|---|
| **Phan Le Thanh Nhan (M1)** | Use Case Model & traceability (PR #42); F06/UC-002 end-to-end with Spec Kit 007, migration 0010, service, routes, UI, tests (PR #43); fixes that made the full backend suite pass; demo script `E_Implementation/F06_UC002_Demo_Script_VI.md`; Deployment diagram; this report. | Commit and merge the Container Diagram after resolving the conflict with PR #45; align Use Case Model actors with the Administrator decision. |
| **Le Duy Tai** | F06/UC-001 timeline (`3f97b50`); `Changes.md` and Administrator-role decision (PR #45); Architecture Sections 1–2; i18n restore; merging PRs #40–#45. | Jira evidence, final packaging. |
| **Tran Ngoc Truc Ly** | F07/UC-001 implementation, specification and Spec Kit 009 on branch `truc-ly/pa4-f07-uc001`. | Open PR and merge; Backend component diagram; `AI_Usage_Report.md` (not yet in the PA4 folder). |
| **Nguyen Quang Huy (M2)** | F07/UC-002/003 with UI, tests and Spec Kit 008 (PR #44). | Architecture cross-review record. |
| **Lam Tuan Khanh (M3)** | Specification consistency review (PR #41). | F06/UC-003 implementation; Frontend component diagram; demo video. |

---

## 6. Risks and Blockers

| # | Risk / blocker | Impact | Action | Owner |
|---|---|---|---|---|
| 1 | F06/UC-003 has no code in the repository one day before the review. | End-to-end walkthrough (lead → interaction → task → appointment → conversion → enrollment) cannot be demonstrated. | Confirm status at Meeting 3; descope or finish before 2026-11-29. | Khanh, Tai |
| 2 | F07/UC-001 is only on a feature branch. | F07/UC-002 depends on conversion (`<<include>>`). | Open PR and merge after tests pass on `main`. | Ly |
| 3 | Architecture Document Section 3 was edited both in PR #45 and on `PA4/nhan`. | Merge conflict. | Rebase `PA4/nhan` on `main`, keep the code-accurate container content and the Administrator wording. | Nhan |
| 4 | Administrator role retained (PR #45), but Use Case Model v1.1 describes only Manager and Counselor. | Inconsistent deliverables. | Update the actor table and Section 6 of the Use Case Model; record the change in `Changes.md`. | Nhan, Tai |
| 5 | Commit messages cite the wrong Jira keys (`548c3d2` says SCRUM-60, Use Case Model is SCRUM-61; `f7609a4` says SCRUM-66, F06/UC-002 is SCRUM-67). | Traceability between Git and Jira. | Note the mapping in the evidence section. | Nhan |
| 6 | `Submission_Evidence/` and `AI_Usage_Report.md` are not yet in the PA4 folder. | Missing submission items. | Add before packaging. | Tai, Ly |

---

## 7. Scrum Meeting 3 — Final Sprint Review & Retrospective (planned)

- **Planned date and time:** 2026-11-28, 20:30 (Asia/Ho_Chi_Minh), Google Meet
- **Facilitator:** Le Duy Tai
- **Agenda:**
  1. Decide on F06/UC-003 (finish or descope) and merge F07/UC-001.
  2. Run the full backend test suite on `main` after all merges.
  3. Integrated walkthrough on the merged build.
  4. Resolve Architecture Document conflicts and finalize the Administrator wording across all documents.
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
| SCRUM-68 | F06/UC-003 Trial & Placement Scheduling | Lam Tuan Khanh | Not started in repository | — |
| SCRUM-69 | F07/UC-001 Student Conversion | Tran Ngoc Truc Ly | In progress (branch) | `14ae55b` |
| SCRUM-70 | F07/UC-002/003 Enrollment & Cancellation | Nguyen Quang Huy | Done | `de358b1` |
| SCRUM-71 | Integrate F06 and F07 end-to-end | Full team | Blocked by SCRUM-68, SCRUM-69 | — |
| SCRUM-72 | System Context & Tech Stack | Le Duy Tai | Done | `bd5fc8d` |
| SCRUM-73 | C4 Level 2 Container Diagram | Phan Le Thanh Nhan | In review (uncommitted, conflicts with PR #45) | — |
| SCRUM-74 | C4 Level 3 Frontend Component Diagram | Lam Tuan Khanh | Not found in repository | — |
| SCRUM-75 | C4 Level 3 Backend Component Diagram | Tran Ngoc Truc Ly | Not found in repository (Architecture Section 4 has only a generic API component overview, which uses outdated names such as `/api/crm` and `requireRole`) | — |
| SCRUM-76 | Deployment Diagram | Phan Le Thanh Nhan | Done (needs image tag fix: `postgres:16`) | Architecture Document Section 5 |
| SCRUM-77 | Sprint 4 Weekly Report | Phan Le Thanh Nhan | Done (this document; Meeting 3 pending) | — |
| SCRUM-78 | Team AI Usage Report | Tran Ngoc Truc Ly | Not found in PA4 folder | — |
| SCRUM-79 | PA4 demo video | Lam Tuan Khanh | Not verifiable in Git | — |
| SCRUM-80 | Source review & `PA4-Group07.zip` | Le Duy Tai / Phan Le Thanh Nhan | Pending (after Meeting 3) | — |
