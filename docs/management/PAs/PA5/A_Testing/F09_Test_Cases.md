# PA5 Functional Test Cases — F09/UC-002
Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Tran Ngoc Truc Ly

Version: 2026-12-19. Template: [Group 07 testing templates](Test_Templates.md). Source: [Spec 013](../../../../../src/specs/013-pa5-ai-email-draft/spec.md).

Use an isolated, marked test database and synthetic records. Shared setup: real F01 login, a non-archived team-associated Lead, configured course interests and availability, completed F04 CEFR assessment, suitable F05 course/intake and matching future F06 appointment. Include a second Lead, an incomplete-profile Lead, another-team Counselor and an Admin. Controlled provider dependencies supply failure/delay scenarios; results from mock/control and live checks must stay separate. The one-off UI setup helper was removed after verification.

Actual results: [F09_Execution_Results.md](F09_Execution_Results.md). Mock output is not live content-quality evidence.

---

### TC-F09-01 — Open drafting from the current Lead

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F09-01` |
| **Test Case Name** | Open drafting from the current Lead |
| **Related Use Case / FR** | `F09/UC-002` (`FR-019`); AC-101, AC-102, AC-106 |
| **Priority** | High |
| **Preconditions** | Owning Counselor, completed profile |
| **Input Data** | Current assigned Lead; active Counselor or in-scope Manager. |
| **Test Steps** | 1. Open Lead Detail<br>2. choose Draft Email with AI<br>3. inspect choices and fixed Lead. |
| **Expected Result** | Form uses this Lead; four purposes, one suitable-course selector, vi/en and professional/friendly. No Lead reselection/history. Mode and per-user allowance visible. |

---

### TC-F09-02 — Generate a labelled contextual draft

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F09-02` |
| **Test Case Name** | Generate a labelled contextual draft |
| **Related Use Case / FR** | `F09/UC-002` (`FR-019`); AC-103, AC-104, AC-307 |
| **Priority** | High |
| **Preconditions** | Valid course and consultation; mock mode |
| **Input Data** | purpose=consultation; one suitable course; language=vi/en; tone=professional/friendly; mock mode. |
| **Test Steps** | 1. Select course/language/tone<br>2. Generate Draft<br>3. inspect editable subject/body and mock label. Repeat supported choices on fresh allowance or another actor as needed. |
| **Expected Result** | Explicit generation returns nonblank editable text, mode label and updated allowance. Controlled mock checks structure/context; live purpose/language/tone quality remains a separately authorized check. |

---

### TC-F09-03 — Validate course and appointment prerequisites

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F09-03` |
| **Test Case Name** | Validate course and appointment prerequisites |
| **Related Use Case / FR** | `F09/UC-002` (`FR-019`); AC-102, AC-105 |
| **Priority** | High |
| **Preconditions** | Future trial and an incomplete-profile Lead |
| **Input Data** | purpose=appointment_confirmation/trial_reminder; matching future appointment; separate incomplete-profile Lead. |
| **Test Steps** | 1. Select appointment confirmation/trial reminder<br>2. choose matching appointment and generate. Open incomplete Lead separately. |
| **Expected Result** | Appointment choices match Lead/course/type; output includes verified appointment facts. Missing appointment or incomplete profile blocks generation without inventing choices. |

---

### TC-F09-04 — Edit and copy the current subject and body

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F09-04` |
| **Test Case Name** | Edit and copy the current subject and body |
| **Related Use Case / FR** | `F09/UC-002` (`FR-019`); AC-201, AC-206, AC-207 |
| **Priority** | High |
| **Preconditions** | Existing draft |
| **Input Data** | Subject: Manual subject sentinel; body: Manual body sentinel for Synthetic Guardian. |
| **Test Steps** | 1. Edit subject/body<br>2. copy each and paste into feedback or another local editable field<br>3. inspect latest values. If clipboard unavailable, manually select/copy. |
| **Expected Result** | Clipboard matches latest edits or clear manual-copy guidance appears. No AI call/allowance use from edit/copy; no send/delivery operation exists. |

---

### TC-F09-05 — Rewrite with feedback and keep manual edits

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F09-05` |
| **Test Case Name** | Rewrite with feedback and keep manual edits |
| **Related Use Case / FR** | `F09/UC-002` (`FR-019`); AC-202, AC-204, AC-205 |
| **Priority** | High |
| **Preconditions** | Edited draft; delayed replacement fixture |
| **Input Data** | Current edited subject/body; feedback: Make it shorter; controlled delayed response. |
| **Test Steps** | 1. Add optional feedback<br>2. Rewrite<br>3. edit text while pending<br>4. inspect replacement preview<br>5. choose Keep current draft. |
| **Expected Result** | One request at a time; current text remains editable/copyable. Candidate does not replace edits automatically; latest manual changes survive decline. |

---

### TC-F09-06 — Regenerate and accept a replacement

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F09-06` |
| **Test Case Name** | Regenerate and accept a replacement |
| **Related Use Case / FR** | `F09/UC-002` (`FR-019`); AC-203, AC-204, AC-205 |
| **Priority** | High |
| **Preconditions** | Existing draft and allowance |
| **Input Data** | operation=regenerate; current valid options; no currentDraft or feedback. |
| **Test Steps** | 1. Regenerate without feedback<br>2. inspect preview<br>3. explicitly Replace current draft. |
| **Expected Result** | Regenerate uses current choices without draft/feedback; accepted candidate replaces text only after explicit confirmation and consumes one attempt. |

---

### TC-F09-07 — Recover from provider failures and invalid output

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F09-07` |
| **Test Case Name** | Recover from provider failures and invalid output |
| **Related Use Case / FR** | `F09/UC-002` (`FR-019`); AC-301, AC-302, AC-307 |
| **Priority** | High |
| **Preconditions** | Existing edits; controlled unavailable/invalid provider |
| **Input Data** | operation=rewrite; controlled AI_UNAVAILABLE and AI_INVALID_RESPONSE; bounded timeout checked separately. |
| **Test Steps** | 1. Request rewrite under provider failure, then invalid output<br>2. inspect text and controls. Use bounded timeout checks recorded in automated evidence separately. |
| **Expected Result** | Safe actionable error; current selections/edits survive; busy state ends; retry/edit/copy remain appropriate. No fallback mock is presented as live. |

---

### TC-F09-08 — Enforce the shared hourly allowance

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F09-08` |
| **Test Case Name** | Enforce the shared hourly allowance |
| **Related Use Case / FR** | `F09/UC-002` (`FR-019`); AC-303, AC-302 |
| **Priority** | High |
| **Preconditions** | User near ten attempts across Leads |
| **Input Data** | Ten accepted generate/regenerate/rewrite attempts for the same user across Leads. |
| **Test Steps** | 1. Generate/rewrite until allowance exhausted<br>2. open another Lead and inspect quota<br>3. try further generation. |
| **Expected Result** | Shared hourly limit, not per Lead; no eleventh provider call. Reset guidance visible; edits/copy remain possible. Concurrency/expiry are also verified by integration tests. |

---

### TC-F09-09 — Confirm close and discard drafts across reload

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F09-09` |
| **Test Case Name** | Confirm close and discard drafts across reload |
| **Related Use Case / FR** | `F09/UC-002` (`FR-019`); AC-304, AC-306 |
| **Priority** | High |
| **Preconditions** | Open draft, including manual edits |
| **Input Data** | Existing manual edits; cancel then confirm discard; reload and reopen. |
| **Test Steps** | 1. Close<br>2. cancel warning<br>3. verify draft. Close again and confirm<br>4. reopen<br>5. reload and return. |
| **Expected Result** | Cancel preserves interaction; confirmed close clears text/feedback/candidate/options. Reopen/reload offers no saved draft. Native reload warning wording is browser-controlled. |

---

### TC-F09-10 — Warn on navigation and isolate late responses

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F09-10` |
| **Test Case Name** | Warn on navigation and isolate late responses |
| **Related Use Case / FR** | `F09/UC-002` (`FR-019`); AC-304, AC-305, AC-306 |
| **Priority** | High |
| **Preconditions** | Open draft; prior SPA history; delayed request |
| **Input Data** | Open interaction; Back/Forward; pending controlled request; another Lead; /email-drafts URL. |
| **Test Steps** | 1. Use Back/Forward while open<br>2. cancel/accept discard. Close during pending work<br>3. switch Lead, then return. Test old `/email-drafts` URL after closure. |
| **Expected Result** | Router navigation warns and respects choice. Late result cannot reopen/populate another Lead. Legacy URL redirects to `/leads`; no history page. |

---

### TC-F09-11 — Enforce current access and clear drafts on session loss

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F09-11` |
| **Test Case Name** | Enforce current access and clear drafts on session loss |
| **Related Use Case / FR** | `F09/UC-002` (`FR-019`); AC-106, AC-205, AC-306 |
| **Priority** | High |
| **Preconditions** | Current session can be revoked in guarded fixture; alternate roles |
| **Input Data** | Owning Counselor; in-scope Manager; Admin; another-team Counselor; session revoked through another tab. |
| **Test Steps** | 1. Verify in-scope Manager entry<br>2. verify Admin/other-team denial. Revoke active session or reassign Lead while draft open, then request generation. |
| **Expected Result** | Server rejects current scope/session; no unauthorized provider call. Forced auth/access loss clears interaction without retaining text or blocking sign-in. |

---

### TC-F09-12 — Keep F06 workflows available after AI failures

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F09-12` |
| **Test Case Name** | Keep F06 workflows available after AI failures |
| **Related Use Case / FR** | `F09/UC-002` (`FR-019`); AC-306, AC-307 |
| **Priority** | High |
| **Preconditions** | Provider failure; synthetic Lead/tasks/appointments |
| **Input Data** | Synthetic interaction summary, follow-up task, past-due task and matching/overlapping appointments. |
| **Test Steps** | 1. Confirm close<br>2. continue Lead detail, log interaction, create/reschedule/complete follow-up task, inspect overdue and appointment/conflict behavior. Compare guarded before/after snapshots for F09-only operations. |
| **Expected Result** | Core CRM remains usable. F09-only operations change quota metadata only; deliberate F06 actions have normal effects. Record F06 scope separately; do not relabel API tests as manual UI results. |
