# PA5 Functional Test Cases — F05/UC-004
Performed by: Phan Le Thanh Nhan | Reviewer: Lam Tuan Khanh (M3), pending | Edited by: Claude Code under user direction

Version: 2026-12-22. Template: [Group 07 testing templates](Test_Templates.md). Source: [Spec 011](../../../../../src/specs/011-pa5-course-intake/spec.md), FR-031, DEC-12. Decision tables: [test-cases.md](../../../../../src/specs/011-pa5-course-intake/test-cases.md).

Use an isolated database with synthetic records. Shared setup: real F01 login; Counselor `tvv@demo.vn` who owns the Leads; Manager `manager@demo.vn` of the same team; the demo seed's courses and intakes. Each Lead's assessed level comes from a placement result recorded through the F04 API on a completed appointment. The level is never injected.

`TC-F05-01` to `TC-F05-15` are Spec Kit cases `F05-UC004-TC01` to `TC15` in the same order. `TC-F05-16` covers enrollment from a suggestion, added on 2026-12-22.

Actual results: [F05_Execution_Results.md](F05_Execution_Results.md).

---

### TC-F05-01 — Three matches

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-01` |
| **Test Case Name** | Three matches score 3/3 |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`); AC-403 |
| **Priority** | High |
| **Preconditions** | Owning Counselor; Lead interested in IELTS Foundation B2; F04 result B2; availability weekday evening. Upcoming IELTS B2 weekday-evening intake with seats. |
| **Input Data** | Lead "TC Lead One"; intake `DEMO-IELTS-EVE` |
| **Test Steps** | 1. Open Lead Details<br>2. Click Generate Course Suggestions<br>3. Read the `DEMO-IELTS-EVE` row |
| **Expected Result** | Score 3/3; Goal, Level and Schedule all Matched; assessed level B2 shown in the profile. |

---

### TC-F05-02 — Two matches without the course interest

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-02` |
| **Test Case Name** | Goal not matched; interest needed before enrollment |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`); AC-403, AC-407 |
| **Priority** | High |
| **Preconditions** | As TC-F05-01. A B2 weekday-evening intake of a course the Lead is not interested in. |
| **Input Data** | Intake `DEMO-B2-EVE` (English Communication B2) |
| **Test Steps** | 1. Generate suggestions for "TC Lead One"<br>2. Read the `DEMO-B2-EVE` row |
| **Expected Result** | Score 2/3; Goal Not matched; the row says to add the course to the Lead's interests before enrollment; no enroll button on that row. |

---

### TC-F05-03 — Schedule only partly available

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-03` |
| **Test Case Name** | Every intake slot must be available |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`); AC-403 |
| **Priority** | Medium |
| **Preconditions** | Lead available on weekday evenings only. IELTS intake needing weekday evening and weekend evening. |
| **Input Data** | Intake `TC-IELTS-MIX` |
| **Test Steps** | 1. Generate suggestions for "TC Lead One"<br>2. Read the `TC-IELTS-MIX` row |
| **Expected Result** | Schedule Not matched; Goal and Level Matched; score 2/3. |

---

### TC-F05-04 — Adjacent level

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-04` |
| **Test Case Name** | Adjacent CEFR level does not match |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`); AC-403 |
| **Priority** | Medium |
| **Preconditions** | Lead B2, also interested in Academic English C1. C1 weekday-evening intake. |
| **Input Data** | Intake `TC-ACAD-EVE` |
| **Test Steps** | 1. Generate suggestions for "TC Lead One"<br>2. Read the `TC-ACAD-EVE` row |
| **Expected Result** | Level Not matched (C1); Goal and Schedule Matched; score 2/3. |

---

### TC-F05-05 — Zero matches

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-05` |
| **Test Case Name** | Zero-point intakes are excluded; no-match message |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`); AC-405, AC-408 |
| **Priority** | Medium |
| **Preconditions** | Intake `DEMO-A1-WKD` (A1, weekend morning, not an interest of Lead One). A complete Lead (C2, weekend evening) interested only in a course without intakes. |
| **Input Data** | "TC Lead One"; "TC Lead No Match" |
| **Test Steps** | 1. Generate for Lead One and look for `DEMO-A1-WKD`<br>2. Generate for "TC Lead No Match" |
| **Expected Result** | `DEMO-A1-WKD` is not listed. For the second Lead, the no-match message and a link to course search appear. |

---

### TC-F05-06 — All inputs missing

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-06` |
| **Test Case Name** | Every missing input is named |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`); AC-402 |
| **Priority** | High |
| **Preconditions** | Lead with no interest, no F04 result and no availability. |
| **Input Data** | "TC Lead Empty" |
| **Test Steps** | 1. Open the Lead<br>2. Generate suggestions |
| **Expected Result** | No results table; the three missing inputs are listed. |

---

### TC-F05-07 — One input missing

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-07` |
| **Test Case Name** | Only the missing input is named |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`); AC-402 |
| **Priority** | Medium |
| **Preconditions** | Three Leads, each missing one of interest, level or availability. |
| **Input Data** | "TC Lead Missing Interest", "TC Lead Missing Level", "TC Lead Missing Schedule" |
| **Test Steps** | 1. Generate suggestions for each Lead |
| **Expected Result** | Each Lead shows exactly one missing item, matching what was removed; no results. |

---

### TC-F05-08 — Full intake

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-08` |
| **Test Case Name** | Full intake is labelled Full with 0 seats |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`); AC-406 |
| **Priority** | High |
| **Preconditions** | `TC-IELTS-ONE` (capacity 1) filled by the enrollment in TC-F05-16. Lead with the same profile. |
| **Input Data** | "TC Lead Two" |
| **Test Steps** | 1. Generate suggestions<br>2. Read the `TC-IELTS-ONE` row and its position |
| **Expected Result** | "Full" with 0 seats; listed after every 3/3 intake with seats; enroll button disabled; no waitlist offered. |

---

### TC-F05-09 — Order and tie-breakers

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-09` |
| **Test Case Name** | Deterministic order |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`); AC-404 |
| **Priority** | Medium |
| **Preconditions** | Rows with equal and different scores, seats, course names and start dates. |
| **Input Data** | "TC Lead One" (11 rows) |
| **Test Steps** | 1. Generate in the UI<br>2. Request the same suggestions twice through the API<br>3. Compare |
| **Expected Result** | Both responses are identical. Order is score descending, intakes with seats before full intakes, course name, start date and intake ID. The UI shows the same order. |

---

### TC-F05-10 — Incomplete or ineligible catalog

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-10` |
| **Test Case Name** | Ineligible rows excluded; zero tuition kept |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`); AC-405 |
| **Priority** | Medium |
| **Preconditions** | Intake of a course hidden by the Manager (`TC-HIDE-EVE`); closed IELTS intake (`TC-IELTS-CLOSED`); course with tuition 0 (`TC-FREE-EVE`). Draft and missing-level courses exist only as legacy data and cannot be created in the UI. |
| **Input Data** | "TC Lead One" |
| **Test Steps** | 1. Generate suggestions<br>2. Look for each intake |
| **Expected Result** | Hidden-course and closed intakes are absent; the zero-tuition intake is listed with tuition 0. |

---

### TC-F05-11 — Unauthorized access

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-11` |
| **Test Case Name** | Scope, role and session rules |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`, `FR-035`); AC-401 |
| **Priority** | High |
| **Preconditions** | Lead owned by `tvv@demo.vn` in Team A. Same-team non-owner Counselor; Counselor of Team B; Admin; archived Lead. |
| **Input Data** | `GET /api/leads/{id}/course-suggestions` per actor; Lead Details page as the Team B Counselor |
| **Test Steps** | 1. Request as each actor and without a session<br>2. Request for the archived Lead<br>3. Open the Lead page as the Team B Counselor |
| **Expected Result** | Team Manager 200. Other Counselors and the archived Lead 404; Admin 403; no session 401. No Lead data in refused responses or on the refused page. |

---

### TC-F05-12 — Read-only behavior

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-12` |
| **Test Case Name** | Generating suggestions changes nothing |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`); AC-409 |
| **Priority** | High |
| **Preconditions** | Lead with a complete profile. |
| **Input Data** | "TC Lead Two" |
| **Test Steps** | 1. Hash leads, interests, courses, intakes, registrations, stage history, activities and audit logs<br>2. Generate twice in the UI<br>3. Hash again |
| **Expected Result** | The hashes are equal. |

---

### TC-F05-13 — Retrieval failure

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-13` |
| **Test Case Name** | Error with Retry |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`); AC-408 |
| **Priority** | Medium |
| **Preconditions** | The first suggestion request returns HTTP 500 (controlled in the browser); later requests reach the API. |
| **Input Data** | "TC Lead Two" |
| **Test Steps** | 1. Generate suggestions<br>2. Click Retry |
| **Expected Result** | An error with Retry appears; Retry shows the current suggestions and the error disappears. |

---

### TC-F05-14 — Seat label boundaries

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-14` |
| **Test Case Name** | Full, Limited and Available boundaries |
| **Related Use Case / FR** | `F05/UC-004` (`FR-031`); AC-303, AC-406 |
| **Priority** | Medium |
| **Preconditions** | Four IELTS intakes of capacity 4 with 0, 1, 3 and 4 remaining seats. |
| **Input Data** | `TC-SEAT-0`, `TC-SEAT-1`, `TC-SEAT-3`, `TC-SEAT-4` |
| **Test Steps** | 1. Generate suggestions for "TC Lead One"<br>2. Read each seat label |
| **Expected Result** | Full, Limited, Limited, Available. |

---

### TC-F05-15 — Add the interest, then enroll

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-15` |
| **Test Case Name** | F07 accepts the suggested intake only after the interest is added |
| **Related Use Case / FR** | `F05/UC-004`, `F07/UC-002`; AC-407 |
| **Priority** | High |
| **Preconditions** | "TC Lead Two" converted to a Student; `DEMO-B2-EVE` scored 2/3 because English Communication B2 is not an interest. |
| **Input Data** | `POST /api/leads/{id}/registrations` with `DEMO-B2-EVE`; Lead edit adding English Communication B2 |
| **Test Steps** | 1. Try to enroll<br>2. Add the interest<br>3. Generate suggestions and use Enroll in this intake on `DEMO-B2-EVE` |
| **Expected Result** | First attempt is rejected and allocates no seat. After the interest is added the row scores 3/3, enrollment succeeds and occupancy increases by one. |

---

### TC-F05-16 — Enroll from a suggestion

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F05-16` |
| **Test Case Name** | Suggested intake is preselected in the F07 dialog |
| **Related Use Case / FR** | `F05/UC-004`, `F07/UC-001`, `F07/UC-002` |
| **Priority** | High |
| **Preconditions** | "TC Lead One" in Consulting, not converted. `TC-IELTS-ONE` has one seat. |
| **Input Data** | Row `TC-IELTS-ONE` |
| **Test Steps** | 1. Click Enroll in this intake<br>2. Save the Student profile<br>3. Check the selected class<br>4. Confirm class registration |
| **Expected Result** | The class step preselects `TC-IELTS-ONE` and marks it Suggested with its score. The registration is saved, occupancy becomes 1/1 and the Lead stage becomes Enrolled. |
