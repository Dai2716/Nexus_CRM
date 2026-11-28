# PA4 Sprint Meeting & Weekly Progress Report — Group 07
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| Field | Value |
|---|---|
| Sprint | Sprint 4 / PA4 |
| Sprint dates | 2026-11-16 to 2026-11-28 (submission deadline 2026-11-29) |
| Report status as of | 2026-11-28 |
| Evidence basis | Git history of `origin/main` (latest checked commit `1868ad1`), `Submission_Evidence/gitlog/`, `Submission_Evidence/jira/` and recorded test runs |

**Sprint goal:** Establish the PA4 baseline from Vision v1.5; update the Use Case Model and F06/F07 specifications; implement F06 (Activity & Task Management) and F07 (Student & Enrollment Management) with Spec Kit; produce the C4 Architecture Document; integrate end-to-end workflows; and package the submission.

---

## 1. Scrum Meeting 1 — Sprint Planning & Work Allocation
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

- **Date and time:** 2026-11-16, 21:00 (Asia/Ho_Chi_Minh)
- **Location / tool:** Google Meet & group Zalo
- **Facilitator:** Le Duy Tai
- **Attendees:** Le Duy Tai, Tran Ngoc Truc Ly, Nguyen Quang Huy, Phan Le Thanh Nhan, Lam Tuan Khanh (5/5)

### 1.1 Purpose
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

Review PA3 feedback, baseline Vision v1.5, and divide work across groups G0–G5 according to the PA4 task distribution.

### 1.2 Confirmed responsibilities
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| Member | Short name | Sprint 4 responsibilities | Deliverables owned |
|---|:---:|---|---|
| **Le Duy Tai** | LDT / TD | Sprint coordination, Vision review (G0), `Changes.md` and Jira backlog (G1), F06/UC-001 Lead Interaction Logging (G2), System Context & Tech Stack (G3), Git/Jira evidence (G4), final ZIP packaging (G5). | Vision baseline, `Changes.md`, F06/UC-001 code, C4 Level 1, `PA4-Group07.zip`. |
| **Phan Le Thanh Nhan** | PLTN / M1 | Use Case Model & traceability (G1), F06/UC-002 Follow-up Task Management (G2), C4 Container & Deployment diagrams (G3), Weekly Report (G4), F06/UC-002 demo script and source review (G5). | `Use_Case_Model.md`, Spec Kit 007, migration 0010, task service/routes/UI, Container & Deployment diagrams, this report, demo script. |
| **Tran Ngoc Truc Ly** | TNTL / TN | F07 use-case specifications (G1), F07/UC-001 Lead to Student Conversion (G2), C4 Backend Component diagram (G3), AI Usage Report (G4), independent review (G5). | F07 specifications, F07/UC-001 code, Backend component diagram, `AI_Usage_Report.md`. |
| **Nguyen Quang Huy** | NQH / M2 | F06 use-case specifications (G1), F07/UC-002 & UC-003 Enrollment and Cancellation (G2), architecture cross-review (G3). | F06 specifications, F07/UC-002/003 code, review records. |
| **Lam Tuan Khanh** | LTK / M3 | Prototype/specification consistency review (G1), F06/UC-003 Appointment & Trial Scheduling (G2), C4 Frontend Component diagram (G3), demo video (G5). | Consistency review, F06/UC-003 code, Frontend component diagram, demo video. |

---

## 2. Scrum Meeting 2 — Mid-Sprint Progress & Integration
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

- **Date and time:** 2026-11-21, 21:00 (Asia/Ho_Chi_Minh)
- **Location / tool:** Google Meet
- **Facilitator:** Le Duy Tai
- **Attendees:** Le Duy Tai, Tran Ngoc Truc Ly, Nguyen Quang Huy, Phan Le Thanh Nhan, Lam Tuan Khanh

### 2.1 Progress review
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

1. **G1:** Use Case Model draft and `Changes.md` in progress; Jira backlog created.
2. **G2:**
   - F06/UC-001 (Tai): interaction logging and timeline under development.
   - F06/UC-002 (Nhan): Spec Kit `007-pa4-follow-up-tasks`, migration `0010_follow_up_tasks.sql`, service, routes, UI and an integration test file drafted (first committed 2026-11-20).
   - F06/UC-003 (Khanh): appointment scheduling and conflict detection under development.
   - F07/UC-001 (Ly): conversion logic and student/guardian link under development.
   - F07/UC-002/003 (Huy): intake capacity check and Manager cancellation under development.

### 2.2 Agreed invariant (DEC-09)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

- A follow-up task is **overdue** only when `status = 'todo' AND due_at < now()`. Tasks in `doing`, `done`, `closed` or `cancelled` are never overdue. Overdue is derived at query time and never stored.
- Migration `0010_follow_up_tasks.sql` extends the existing `tasks` table without destructive changes.

---

## 3. Work Completed Since Meeting 2 (2026-11-22 to 2026-11-28)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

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
| 2026-11-27 | Architecture Document Sections 3–6 rewritten against the merged code and combined with the Administrator wording from PR #45: Container Diagram (4 containers; outbox worker inside the API process; no email gateway), F06/UC-002 component view, Deployment Diagram converted to valid Mermaid `C4Deployment` (the previous `deployment` block does not render), traceability matrix. | Nhan | Commit `91a4fd8`, PR #49 |
| 2026-11-27 | F06/UC-002 review fixes: `DELETE /api/tasks/:id` now scoped and audited (it previously let any staff member cancel any task in the organization); lead owner must be an active Counselor; Tasks page shows lead, priority, Overdue and assignee and supports search; Tasks hidden from the Administrator; deadline message from spec 6.3 shown in the UI. `follow-up-tasks.test.js` 10/10; flow checked through the Vite proxy on seeded data. | Nhan | Commit `5ccee11`, PR #49 |
| 2026-11-27 | Use Case Model v1.2: Administrator actor added; F01/UC-005 and F02/UC-001 moved to Administrator to match the code; F01/UC-001 (public registration) marked not implemented; PA4 status refreshed. Change note added to `Changes.md` (Section B). Demo script rewritten with the real seed accounts and Vietnamese UI labels. | Nhan | Commit `91a4fd8`, PR #49 |
| 2026-11-27 | F06/UC-001 Spec Kit artifacts. | Tai | PR #47 |
| 2026-11-27 | F07/UC-001 lead conversion merged. | Ly | PR #46 |
| 2026-11-27 | F06/UC-003 placement/trial appointment scheduling (migration 0011, conflict checks, UI), T052 verification and a fix for Vietnamese/English switching. | Khanh | Commits `2c33f38`, `8a5b894` |
| 2026-11-27 | C4 Level 3 Frontend Component Diagram. | Khanh | Commit `6e35e96`, PR #48 |
| 2026-11-28 | PA4 scope and verification status clarified; PA3 Vision kept unchanged with PA4 differences recorded in `Changes.md`. | Tai | PRs #50, #52 |
| 2026-11-28 | C4 Level 3 Backend Component Diagram (Architecture Section 4.4) and AI disclosures. | Ly | PR #51 |
| 2026-11-28 | Submission evidence: per-member Git logs and Jira screenshot. | Tai | Commit `4b79fa4`, PR #53 |
| 2026-11-28 | Independent source check on `main` at `1868ad1` (see [Integrated build verification](#integrated-build-verification)). | Nhan | This report |

---

## 4. Status by Use Case (as of 2026-11-28)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| Use case | Owner | Spec Kit | Code in current integration | Integration test | Status |
|---|---|---|:---:|:---:|---|
| F06/UC-001 Record Lead Interaction | Tai | `009-pa4-lead-interactions` | Yes | `lead-interactions.test.js` | Merged |
| F06/UC-002 Manage Follow-up Tasks | Nhan | `007-pa4-follow-up-tasks` | Yes (PRs #43, #49) | `follow-up-tasks.test.js` (10/10 pass) | Merged, verified |
| F06/UC-003 Schedule Placement / Trial | Khanh | `006-pa3-lead-management` extension | Yes | `appointment-scheduling.test.js` | Scheduling and dialog cancellation passed; timezone display confirmed at Meeting 3. |
| F07/UC-001 Convert Lead to Student | Ly | `010-pa4-ly-conversion-resume` | Merged in PR #46 | `lead-conversion.test.js` | Specification approved on 2026-11-28. Conversion passed in the merged app. |
| F07/UC-002 Enroll in Class Intake | Huy | `008-pa4-student-enrollment` | Yes | `student-enrollment.test.js` | Merged |
| F07/UC-003 Cancel Class Registration | Huy | `008-pa4-student-enrollment` | Yes | `student-enrollment.test.js` | Merged |

---

## 5. Member Contributions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| Member | Completed (with evidence) | Remaining |
|---|---|---|
| **Phan Le Thanh Nhan (M1)** | Use Case Model & traceability v1.2 (PRs #42, #49); F06/UC-002 end-to-end with Spec Kit 007, migration 0010, service, routes, UI and 10 integration tests (PRs #43, #49); fixes that made the shared backend suite pass; Container Diagram, F06/UC-002 component view, Deployment Diagram and traceability matrix checked against code (PR #49); demo script; this report; source check on `1868ad1` (28/11). | None. |
| **Le Duy Tai** | F06/UC-001 timeline (`3f97b50`) and Spec Kit (PR #47); `Changes.md` and Administrator-role decision (PR #45); Architecture Sections 1–2; i18n restore; documentation review and verification sync (PRs #50, #52); submission evidence (PR #53); merging team PRs; AI disclosures included in PA4-AI-16 to PA4-AI-18. | Final packaging of `PA4-Group07.zip`. |
| **Tran Ngoc Truc Ly** | F07/UC-001 merged in PR #46. Backend Component Diagram and AI disclosures merged in PR #51. | Finalize the team AI Usage Report; independent review of the package. |
| **Nguyen Quang Huy (M2)** | F07/UC-002/003 with UI, tests and Spec Kit 008 (PR #44). Architecture cross-review completed; confirmed by Tran Ngoc Truc Ly on 2026-11-28 and recorded in Architecture Document Section 7. AI disclosures and the conversation link are included in PA4-AI-19 to PA4-AI-21. | — |
| **Lam Tuan Khanh (M3)** | Specification consistency review (PR #41); F06/UC-003 scheduling (`2c33f38`, `8a5b894`); frontend Component Diagram (PR #48) and [PA4 demo video](https://www.youtube.com/watch?v=H_7PayHT4k4). | — |

---

## 6. Risks and Blockers
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| # | Risk / blocker | Impact | Action | Owner |
|---|---|---|---|---|
| 1 | Appointment timezone display remained unconfirmed. | Calendar times needed a separate display check. | **Resolved 2026-11-28** at Meeting 3. | Khanh |
| 2 | F07 conversion, enrollment and cancellation. | End-to-end workflow. | Passed in the merged app. | Ly, Huy |
| 3 | Architecture Document Section 3 was edited both in PR #45 and on `PA4/nhan`. | Merge conflict. | **Resolved 2026-11-27**: `PA4/nhan` updated to `main`; Sections 1–2 kept from PR #45, Sections 3–7 rewritten with the Administrator role. | Nhan |
| 4 | Administrator role retained (PR #45), but Use Case Model v1.1 described only Manager and Counselor. | Inconsistent deliverables. | **Resolved 2026-11-27** in Use Case Model v1.2 and `Changes.md` Section B. | Nhan |
| 5 | Commit messages cite the wrong Jira keys (`548c3d2` says SCRUM-60, Use Case Model is SCRUM-61; `f7609a4` says SCRUM-66, F06/UC-002 is SCRUM-67). | Traceability between Git and Jira. | **Resolved:** correct mapping recorded in Section 8; later commits `5ccee11` and `91a4fd8` use the correct keys. | Nhan |
| 6 | Submission evidence and AI conversation availability. | Traceability of the final submission. | Git logs for all five members and `Jira_01.png` added (PR #53). All five members' AI disclosures are included: Tai in PA4-AI-16 to PA4-AI-18 and Huy in PA4-AI-19 to PA4-AI-21. Conversation evidence availability is recorded per entry in the AI Usage Report. | Tai, Ly |
| 7 | PA3 Vision includes public registration and assigns staff/team administration to Manager. PA4 omits registration and uses Administrator for staff/team writes. | PA3 baseline and PA4 implementation differ. | **Resolved 2026-11-28:** Group 07 confirmed that PA3 Vision remains unchanged and documented the PA4 differences in `Changes.md` and Use Case Model v1.2. | Tai |
| 8 | Earlier enrollment integration test failed on the error code. | The merged suite passes, including F07/UC-001–003. | Verified on `f00ff97`. | Huy |
| 9 | Two Spec Kit folders previously used number `009` (`009-pa4-lead-interactions` and `009-pa4-ly-conversion-resume`). | Ambiguous feature numbering. | **Resolved 2026-11-28:** F07/UC-001 Spec Kit renamed to `010-pa4-ly-conversion-resume` (also in `E_Implementation/Source_Code`). The Git logs in `Submission_Evidence/gitlog/` show the old path because they record history. | Ly (renamed by Nhan with permission) |

### Integrated build verification
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

Automated checks ran on 2026-11-28 at `f00ff97`. The backend and frontend source trees at `ff504d3` match that commit.

| Check | Result |
|---|---|
| Backend unit tests | 13 passed, 0 failed, 0 skipped |
| Backend integration tests | 53 passed, 0 failed, 0 skipped on isolated PostgreSQL 16 |
| Frontend production build | Passed with Vite 5.4.21 |
| F06/UC-003 manual check | Browser UI acceptance completed per team confirmation. Integrated evidence records passing scheduling and pre-submit dialog cancellation. |
| F07/UC-001–003 manual check | Lead conversion, enrollment and cancellation passed. |

**Independent re-run (Phan Le Thanh Nhan, 2026-11-28 14:15, `main` at `1868ad1`).** Since `f00ff97`, only Spec Kit 009 documents changed under `src/`; application code is identical.

| Check | Result |
|---|---|
| Backend integration tests | 53 passed, 0 failed, 0 skipped (isolated PostgreSQL 16 `*_test` database) |
| Backend unit tests | 13 passed, 0 failed |
| Frontend production build | Passed |
| Tracked files | No `.env`, `node_modules/` or `dist/` committed; only `.env.example` files. No API keys found. |
| F06/UC-002 flow through the Vite proxy (2026-11-27, seeded data) | Create, overdue flag, search, Manager team scope, Administrator blocked (403), reschedule, complete, and timeline entries passed. |

**Refresh fix after the full run.** Commit `afdc364` added the CSRF header to automatic session refresh. A separate endpoint check recorded HTTP 403 without the header and HTTP 200 with it. The 13/13 unit, 53/53 integration, and build results above apply to `1868ad1`. No full rerun after the refresh fix is recorded.

**F06/UC-002 time-zone limitation.** The create and reschedule forms interpret due dates in the browser time zone, and the Tasks list displays them in the browser time zone. The PA4 specification requires Asia/Ho_Chi_Minh (GMT+7). The Meeting 3 time-zone acceptance covers F06/UC-003 appointments. See the [follow-up task specification](../D_Use_Case_Specifications/F06/UC-002_Manage_Follow_Up_Tasks.md).

---

## 7. Scrum Meeting 3 — Final Sprint Review & Retrospective
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

- **Date and time:** 2026-11-28, 20:30–21:10 (Asia/Ho_Chi_Minh), Google Meet
- **Facilitator:** Le Duy Tai
- **Agenda:**
  1. Review the recorded backend and manual test results.
  2. Review the completed appointment browser acceptance.
  3. Review the architecture and report status.
  4. Record the confirmed PA4 scope decision for FR-018/FR-023/FR-024 (risk 7); preserve the PA3 Vision baseline unchanged.
  5. Check the package for build artifacts and secrets (`dist/`, `node_modules/`, `.env`).
  6. Retrospective.

### 7.1 Input prepared before the meeting (from repository evidence)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

These points are prepared for discussion. They are not meeting decisions.

| Topic | Evidence |
|---|---|
| All six F06/F07 use cases are merged on `main`. | Section 4; PRs #43, #44, #46, #48, #49; commits `2c33f38`, `8a5b894` |
| Backend 53/53 integration and 13/13 unit tests pass; frontend builds. | [Integrated build verification](#integrated-build-verification) |
| Most integration happened on 2026-11-27, four days after the 23/11 implementation milestone. | Merge dates of PRs #44–#49 |
| Several shared tests were stale (migration list, lead detail, seed) and blocked the suite until 2026-11-24. | Commit `f7609a4` |
| The Architecture Document was edited by several members at the same time, which caused a merge conflict. | PRs #45, #49 |
| Some commit messages referenced a different Jira issue than the work delivered. | Risk 5 |
| Open items: appointment timezone display, demo video, AI conversation links, ZIP packaging. | Risks 1 and 6; Section 8 |

### 7.2 Minutes
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

- **Start / end time:** 20:30 / 21:10
- **Attendees:** Le Duy Tai, Tran Ngoc Truc Ly, Nguyen Quang Huy, Phan Le Thanh Nhan, Lam Tuan Khanh (5/5)
- **Absent:** None

| # | Sprint review item | Result / decision | Owner | Status |
|---|---|---|---|---|
| 1 | Recorded test results and manual checks | Reviewed: integration 53/53, unit 13/13, frontend build passed; F06 and F07 manual checks accepted. | Full team | Done |
| 2 | Appointment timezone display (F06/UC-003) | Checked and confirmed. | Lam Tuan Khanh | Done |
| 3 | Architecture and report status | Architecture Document, Use Case Model v1.2, Weekly Report and AI Usage Report reviewed. | Full team | Done |
| 4 | FR-018 / FR-023 / FR-024 scope decision | PA3 Vision stays unchanged; PA4 differences remain recorded in `Changes.md` and Use Case Model v1.2. | Le Duy Tai | Done |
| 5 | Package check (`dist/`, `node_modules/`, `.env`) | No build artifacts or secrets in the repository. | Phan Le Thanh Nhan | Done |
| 6 | Demo video link | [PA4 demo video](https://www.youtube.com/watch?v=H_7PayHT4k4) | Lam Tuan Khanh | Link added |

### 7.3 Retrospective
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| What went well | What to improve | Action for the next sprint | Owner |
|---|---|---|---|
| All six F06/F07 use cases were delivered and merged; the full test suite passes. | Integration was concentrated on 2026-11-27, four days after the 23/11 milestone. | Merge each feature to `main` as soon as its tests pass, at least two days before the integration deadline. | Full team |
| Spec Kit artifacts and tests exist for each feature. | Shared tests became stale and blocked the suite. | Run the full integration suite before opening each PR. | Full team |
| Repository evidence (Git logs, Jira screenshot) was collected before packaging. | Several members edited the Architecture Document at the same time, and some commit messages referenced a different Jira issue than the work delivered. | Assign one editor per document section and include the correct Jira key in every commit message. | Le Duy Tai |


---

## 8. Jira Sprint Backlog
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

The issue keys and work items follow the [Jira Sprint 4 backlog](https://dtai2716.atlassian.net/jira/software/projects/SCRUM/boards/1/backlog). The **Repository status** column records repository evidence as of 2026-11-28. See the [Jira evidence index](../Submission_Evidence/jira/Jira_Evidence_Index.md).

| Jira key | Work item | Assignee | Repository status | Git evidence |
|---|---|---|---|---|
| [SCRUM-58](https://dtai2716.atlassian.net/jira/browse/SCRUM-58) | PA4 task distribution | Full team | Work allocation recorded at Sprint Planning | [Confirmed responsibilities](#12-confirmed-responsibilities) |
| [SCRUM-59](https://dtai2716.atlassian.net/jira/browse/SCRUM-59) | Review and finalize Vision v1.5 baseline | Le Duy Tai | Approved on 2026-11-13 | [Baseline confirmation](../Changes.md#pa4-baseline-confirmation) |
| [SCRUM-60](https://dtai2716.atlassian.net/jira/browse/SCRUM-60) | Update Use Case Model and traceability | Phan Le Thanh Nhan | Done | `548c3d2`, `91a4fd8` (see evidence index) |
| [SCRUM-61](https://dtai2716.atlassian.net/jira/browse/SCRUM-61) | F06 use-case specifications | Nguyen Quang Huy | All three revised F06 specifications are included | [Part A specifications](../D_Use_Case_Specifications/README.md) |
| [SCRUM-62](https://dtai2716.atlassian.net/jira/browse/SCRUM-62) | F07 use-case specifications | Tran Ngoc Truc Ly | All three revised F07 specifications are included. F07/UC-001 was approved | [Part A specifications](../D_Use_Case_Specifications/README.md) |
| [SCRUM-63](https://dtai2716.atlassian.net/jira/browse/SCRUM-63) | Prototype/specification consistency review | Lam Tuan Khanh | Done | `a61e241` |
| [SCRUM-64](https://dtai2716.atlassian.net/jira/browse/SCRUM-64) | `Changes.md` and Sprint 4 backlog | Le Duy Tai | Done | `bd5fc8d` |
| [SCRUM-65](https://dtai2716.atlassian.net/jira/browse/SCRUM-65) | F06/UC-001 Lead Interaction Logging | Le Duy Tai | Done | `3f97b50` |
| [SCRUM-66](https://dtai2716.atlassian.net/jira/browse/SCRUM-66) | F06/UC-002 Follow-up Task Management | Phan Le Thanh Nhan | Done | `f7609a4`, `5ccee11` (commit message references SCRUM-67) |
| [SCRUM-67](https://dtai2716.atlassian.net/jira/browse/SCRUM-67) | F06/UC-003 Trial & Placement Scheduling | Lam Tuan Khanh | Done; timezone display confirmed at Meeting 3 | `2c33f38`; T052 |
| [SCRUM-68](https://dtai2716.atlassian.net/jira/browse/SCRUM-68) | F07/UC-001 Student Conversion | Tran Ngoc Truc Ly | Merged; conversion passed in the merged app | `14ae55b`, PR #46 |
| [SCRUM-69](https://dtai2716.atlassian.net/jira/browse/SCRUM-69) | Integrate F06 and F07 end-to-end | Full team | Merged; backend integration suite passed; manual results recorded | [Integrated build verification](#integrated-build-verification) |
| [SCRUM-70](https://dtai2716.atlassian.net/jira/browse/SCRUM-70) | F07/UC-002/003 Enrollment & Cancellation | Nguyen Quang Huy | Done | `de358b1` |
| [SCRUM-71](https://dtai2716.atlassian.net/jira/browse/SCRUM-71) | System Context & Tech Stack | Le Duy Tai | Done | `bd5fc8d` |
| [SCRUM-72](https://dtai2716.atlassian.net/jira/browse/SCRUM-72) | C4 Level 2 Container Diagram | Phan Le Thanh Nhan | Done | `bd5fc8d` (Architecture Document) |
| [SCRUM-73](https://dtai2716.atlassian.net/jira/browse/SCRUM-73) | C4 Level 3 Frontend Component Diagram | Lam Tuan Khanh | Merged | `6e35e96`, PR #48 |
| [SCRUM-74](https://dtai2716.atlassian.net/jira/browse/SCRUM-74) | C4 Level 3 Backend Component Diagram | Tran Ngoc Truc Ly | Merged | [Architecture Section 4.4](../B_Architecture/Architecture_Document.md#44-c4-level-3-backend-component-diagram), PR #51 |
| [SCRUM-75](https://dtai2716.atlassian.net/jira/browse/SCRUM-75) | Deployment Diagram | Phan Le Thanh Nhan | Done | `bd5fc8d` (Architecture Document) |
| [SCRUM-76](https://dtai2716.atlassian.net/jira/browse/SCRUM-76) | Team AI Usage Report | Tran Ngoc Truc Ly | Draft includes disclosures from Khanh, Ly, Nhan and Tai (Tai: PA4-AI-16 and PA4-AI-17). Huy’s disclosure and the remaining conversation links are pending. | [AI Usage Report](AI_Usage_Report.md) |
| [SCRUM-77](https://dtai2716.atlassian.net/jira/browse/SCRUM-77) | Sprint 4 Weekly Report | Phan Le Thanh Nhan | Done | `91a4fd8`, this document |
| [SCRUM-78](https://dtai2716.atlassian.net/jira/browse/SCRUM-78) | Git log and Jira evidence | Le Duy Tai | Five per-member Git logs and the Jira screenshot are included | [Evidence index](../Submission_Evidence/jira/Jira_Evidence_Index.md) |
| [SCRUM-79](https://dtai2716.atlassian.net/jira/browse/SCRUM-79) | Final architecture-to-code review | Full team | Architecture-to-code checks recorded | [Architecture verification](../B_Architecture/Architecture_Document.md#7-review--verification-confirmation) |
| [SCRUM-80](https://dtai2716.atlassian.net/jira/browse/SCRUM-80) | PA4 demo video | Lam Tuan Khanh | YouTube link added | [PA4 demo video](https://www.youtube.com/watch?v=H_7PayHT4k4) |

**Submission packaging.** Le Duy Tai handles `PA4-Group07.zip`, and Phan Le Thanh Nhan performed source review at `1868ad1`. The Sprint 4 backlog has no separate packaging issue.
