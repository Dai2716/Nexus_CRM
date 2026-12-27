# PA5 Functional Test Cases — F04/UC-002
Performed by: Lam Tuan Khanh (M3) | Reviewer: Phan Le Thanh Nhan | Edited by: Lam Tuan Khanh

Version: 2026-12-25. Template: [Group 07 testing templates](Test_Templates.md). Source: [Spec 012](../../../../../src/specs/012-pa5-pipeline-trial-results/spec.md), AC-201–210. Cases are based on the existing M3 UC-002 scenarios and synthetic data only.

Use an isolated, marked test database and synthetic Leads. Set up an owning Counselor, an in-scope Manager, an out-of-scope Counselor, an Admin, and placement/trial appointments in scheduled, future, cancelled, and completed states as each case requires. Do not use a shared or production database. Automated integration mappings and execution evidence: [F04_Execution_Results.md](F04_Execution_Results.md).

---

### TC-F04-01 — Record a valid result on an eligible appointment

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F04-01` |
| **Test Case Name** | Record a valid result on an eligible appointment |
| **Related Use Case / FR** | `F04/UC-002` (`FR-026`); AC-201–206 |
| **Priority** | High |
| **Preconditions** | Owning Counselor signed in; in-scope Lead has an elapsed, scheduled placement-test appointment and no result. |
| **Input Data** | Score `78`, scale `points`, maximum `100`, assessed level `B2`, synthetic evaluator comment and admissions recommendation. |
| **Test Steps** | 1. Open the Lead's eligible appointment result form.<br>2. Enter all required values and optional comments.<br>3. Save and inspect the appointment, Lead detail, timeline and audit outcome. |
| **Expected Result** | One result is saved; appointment becomes `completed`; timeline and audit record the action; Lead stage/history are unchanged. |

### TC-F04-02 — Reject a result with missing required data

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F04-02` |
| **Test Case Name** | Reject a result with missing required data |
| **Related Use Case / FR** | `F04/UC-002` (`FR-026`); AC-204, AC-210 |
| **Priority** | High |
| **Preconditions** | Same eligible appointment setup as TC-F04-01; no existing result. |
| **Input Data** | Submit once with score blank; submit separately with assessed level blank. |
| **Test Steps** | 1. Leave one required field blank and submit.<br>2. Repeat with the other required field blank.<br>3. Inspect appointment and Lead records after each attempt. |
| **Expected Result** | Each submission is rejected with validation feedback; no result, completion, timeline entry or audit write is created. |

### TC-F04-03 — Reject invalid score values

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F04-03` |
| **Test Case Name** | Reject invalid score values |
| **Related Use Case / FR** | `F04/UC-002` (`FR-026`); AC-205 |
| **Priority** | High |
| **Preconditions** | Eligible scheduled appointment; valid maximum `100`; no existing result. |
| **Input Data** | Nonnumeric score `abc`, negative score `-1`, and score `101` with maximum `100`. |
| **Test Steps** | 1. Submit each score with otherwise valid required fields.<br>2. Inspect response and persisted state after each attempt. |
| **Expected Result** | Each invalid score is rejected; no result is saved and the appointment remains scheduled. |

### TC-F04-04 — Reject missing or mismatched appointment

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F04-04` |
| **Test Case Name** | Reject missing or mismatched appointment |
| **Related Use Case / FR** | `F04/UC-002` (`FR-026`); AC-202, AC-207 |
| **Priority** | High |
| **Preconditions** | Counselor can access the Lead; one appointment ID is nonexistent and another belongs to a different Lead. |
| **Input Data** | Valid result payload sent against each invalid Lead/appointment pairing. |
| **Test Steps** | 1. Submit against a nonexistent appointment ID.<br>2. Submit against an appointment belonging to another Lead.<br>3. Inspect both Leads and appointments. |
| **Expected Result** | Requests return not found or equivalent scope-safe response; neither Lead nor appointment is changed and no result is created. |

### TC-F04-05 — Reject a cancelled appointment

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F04-05` |
| **Test Case Name** | Reject a cancelled appointment |
| **Related Use Case / FR** | `F04/UC-002` (`FR-026`); AC-203 |
| **Priority** | High |
| **Preconditions** | Owning Counselor; Lead has a cancelled placement-test or trial-class appointment. |
| **Input Data** | Otherwise valid result payload for the cancelled appointment. |
| **Test Steps** | 1. Submit the result.<br>2. Inspect the response and appointment/result state. |
| **Expected Result** | Request is rejected as ineligible; appointment remains cancelled and no result, timeline or audit write is added. |

### TC-F04-06 — Prevent duplicate result creation and allow authorized edit

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F04-06` |
| **Test Case Name** | Prevent duplicate result creation and allow authorized edit |
| **Related Use Case / FR** | `F04/UC-002` (`FR-026`); AC-203, AC-207–208 |
| **Priority** | High |
| **Preconditions** | Completed appointment has an existing result at version 1; actor is authorized for the Lead. |
| **Input Data** | Second create payload; then a valid edit payload with expected version 1. |
| **Test Steps** | 1. Attempt a second create for the same appointment.<br>2. Update the existing result with the current version.<br>3. Reload and inspect result and appointment. |
| **Expected Result** | Second create conflicts without replacing the original; authorized edit updates the single result and appointment remains completed. |

### TC-F04-07 — Reject a future appointment

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F04-07` |
| **Test Case Name** | Reject a future appointment |
| **Related Use Case / FR** | `F04/UC-002` (`FR-026`); AC-203 |
| **Priority** | High |
| **Preconditions** | Owning Counselor; appointment is scheduled with a start time in the future. |
| **Input Data** | Otherwise valid result payload. |
| **Test Steps** | 1. Attempt to record the result before appointment start time.<br>2. Inspect response and state. |
| **Expected Result** | Request is rejected as not yet eligible; appointment remains scheduled and no result or related write exists. |

### TC-F04-08 — Enforce role, organization and team scope

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F04-08` |
| **Test Case Name** | Enforce role, organization and team scope |
| **Related Use Case / FR** | `F04/UC-002` (`FR-026`); AC-201 |
| **Priority** | High |
| **Preconditions** | Result-eligible Lead exists in Team A; Team B Counselor and Admin sessions are available. |
| **Input Data** | Valid result request as an out-of-scope Counselor, a different-organization actor, and an Admin without result permission. |
| **Test Steps** | 1. Submit each request using the respective actor.<br>2. Inspect response body and all related records. |
| **Expected Result** | Out-of-scope or cross-organization access is hidden/denied (404); unauthorized role is denied (403); no protected data or writes are disclosed. |

### TC-F04-09 — Handle stale edits and roll back failed transactions

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F04-09` |
| **Test Case Name** | Handle stale edits and roll back failed transactions |
| **Related Use Case / FR** | `F04/UC-002` (`FR-026`); AC-206–207 |
| **Priority** | High |
| **Preconditions** | Existing result at version 2; isolated test harness can inject audit/timeline persistence failure. |
| **Input Data** | Stale edit with expected version 1; valid create/edit under injected audit and timeline failures. |
| **Test Steps** | 1. Submit stale edit and inspect current result.<br>2. Trigger each persistence failure in isolation.<br>3. Inspect result, appointment, timeline and audit records. |
| **Expected Result** | Stale edit returns `409` and preserves current data. Failed transaction rolls back all related result/appointment/timeline/audit changes. |

### TC-F04-10 — Cancel entry without saving and preserve Lead stage

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F04-10` |
| **Test Case Name** | Cancel entry without saving and preserve Lead stage |
| **Related Use Case / FR** | `F04/UC-002` (`FR-026`); AC-209–210 |
| **Priority** | Medium |
| **Preconditions** | Counselor has an eligible appointment for a Lead not in `enrolled` stage. |
| **Input Data** | Enter a valid score and level, then cancel before submission; repeat and save a valid result. |
| **Test Steps** | 1. Enter data and cancel the form.<br>2. Verify no result or completion was written.<br>3. Record a valid result and inspect Lead stage/history. |
| **Expected Result** | Cancel saves nothing. Successful result save does not enroll the Lead or change its stage/history; F07 registration remains separate. |

