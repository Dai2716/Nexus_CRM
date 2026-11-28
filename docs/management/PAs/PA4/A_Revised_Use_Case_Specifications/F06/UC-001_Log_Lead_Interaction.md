# Use-Case Specification: UC-001 — Log Lead Interaction & Timeline
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

**PA3 baseline** — Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F06 — Activity & Task Management |
| Version / date | PA4 revision / 2026-11-28 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-032 — Lead interaction history and timeline |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

This use case allows an Admissions Counselor or Manager to record interactions with a lead (call logs, in-person consultation notes, and other discussion notes) and review the complete activity timeline in reverse chronological order. The timeline preserves the consultation history, supports handoffs, and helps prevent the loss of student information.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

1. The staff member is signed in with a valid session (F01/UC-002 — Log In).
2. The target Lead record exists and the user has access under the data scope defined in `DEC-02`.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

After a phone call or in-person consultation, the Counselor opens the Lead Details screen to record the discussion.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

1. **Actor:** Opens **Lead Details** and views the **Activity Timeline**.
2. **System:** Loads and displays interaction events in reverse chronological order (newest first), including activity type (Call/Meeting/Note), timestamp (`Asia/Ho_Chi_Minh`), actor, and summary.
3. **Actor:** Selects an interaction type (default: *Call*), enters a summary (up to 2,000 characters), and selects **Save Note**.
4. **System:** Trims the summary, validates its length (1–2,000 characters), and rechecks Lead write scope and archive status.
5. **System:** Saves the record to `activities` with the session user as author, writes the audit event in the same transaction, and immediately adds the new event to the top of the timeline without reloading the page. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

### 6.1 Empty or invalid note content
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 4 of the basic flow
1. **System:** Detects input containing only whitespace or exceeding 2,000 characters.
2. **System:** Displays: *“Interaction content cannot be empty and must not exceed 2,000 characters.”*
3. **Actor:** Enters valid content and selects **Save** again.
- **Resolution:** Return to Step 4 of the basic flow.

### 6.2 Unauthorized role or Lead outside writable scope
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 1 or Step 5 of the basic flow
1. **System:** Checks the caller’s role and Lead scope. A former Counselor owner may still view interaction history under the assignment-history rule.
2. **System:** Returns `403 Forbidden` for an excluded role or `404 Not Found` for a Lead outside the scope of the requested action.
- **Resolution:** The use case ends at the error point.

### 6.3 Session expired or Lead unavailable
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 1 or Step 5 of the basic flow
1. **System:** Detects an expired session, a Lead outside the caller’s current write scope, or an archived Lead.
2. **System:** Rejects the write with HTTP 401 for an expired session, 404 for a Lead outside writable scope, or 409 for an archived Lead.
3. **Actor:** Acknowledges the notice and re-authenticates or returns to the Lead List.
- **Resolution:** The use case ends.

### 6.4 Interaction or audit save fails
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 5 of the basic flow
1. **System:** Fails to commit the interaction record or write to the audit log due to a database connection or server error.
2. **System:** Rolls back all database operations, preserves the unsaved note content in the form, and displays: *“Unable to save interaction at this time. Please check your connection and retry.”*
3. **Actor:** Selects **Save Note** again to retry, or copies the entered content.
- **Resolution:** Return to Step 5 of the basic flow if retrying, or exit without data corruption.

### 6.5 User cancels note entry
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 3 of the basic flow
1. **Actor:** Decides not to record the interaction and selects **Cancel** or closes the entry form.
2. **System:** Closes the note entry area without saving any data, keeping the timeline and lead record unchanged.
- **Resolution:** The use case ends.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- The interaction record is permanently stored with its timestamp and author. Hard deletion is not allowed.
- The Lead activity timeline is updated in real time.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- If a system error occurs, the timeline remains in its original consistent state.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Data retention (`DEC-09`):** Interaction notes are plain text. Interaction history is append-only. Editing and hard deletion are prohibited.

## 9. Related workflows and system behavior
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Authentication precondition | Before the main flow | F01/UC-002 — Log In | Validates active user authentication and session validity prior to executing use case actions. |
| Related context source | Lead details / interaction history | F09/UC-002 — Generate AI Email Draft | When the user separately opens the AI draft flow, authorized interaction notes may be used as context. |

## 10. Glossary and Terminology
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

| Term | Definition |
|---|---|
| **Activity Timeline** | A reverse-chronological sequence of interactions and status changes for a lead. |

## PA4 implementation and verification
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

The API returns 403 for an excluded role, 404 for a Lead outside writable scope and 409 for writes to archived Leads. A former Counselor owner may read the history where the assignment-history rule applies. The [Spec Kit verification record](../../E_Implementation/Source_Code/src/specs/009-pa4-lead-interactions/verification.md) contains the test evidence.
