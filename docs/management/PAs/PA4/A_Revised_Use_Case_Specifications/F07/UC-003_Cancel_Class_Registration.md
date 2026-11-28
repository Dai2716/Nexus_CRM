# Use-Case Specification: UC-003 — Cancel Class Registration
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

**PA3 baseline** — Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F07 — Student & Enrollment Management |
| Version / date | PA4 revision / 2026-11-28 |
| Primary actor | Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-037 — Manager cancellation of class registration |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

This use case allows an Admissions Manager to cancel an active class registration when a student requests withdrawal, a leave of absence, or a transfer to another course. A reason is required; one seat is released back to the intake under `DEC-06`; and the action is fully audited without rolling back the Lead’s `Enrolled` stage.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

1. The user is signed in as a Manager. A regular Counselor is denied access under the authorization matrix in `DEC-02`.
2. The target registration belongs to the Manager’s organization and has status `active`.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

A student or parent requests withdrawal or a leave of absence, and the Manager opens the student record to cancel the registration.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

1. **Actor:** On Student Profile, locates the current class and selects **Cancel Registration**.
2. **System:** Checks authorization and displays the **Cancel Class Registration** dialog, identifying the student and class.
3. **Actor:** Enters a required cancellation reason (for example, *“Conflicts with the student’s high-school schedule; transfer to another course”*) and any supporting notes.
4. **Actor:** Selects **Confirm Cancellation**.
5. **System:** Validates that the reason is not empty, as required by `DEC-06`.
6. **System:** Executes a database transaction: locks and rechecks the active registration; changes `registrations` from `ACTIVE` to `CANCELLED` exactly once; decrements class occupancy by one only for that successful transition; and stores the reason, timestamp and acting Manager on the registration and writes an audit event in the same transaction.
7. **System:** Confirms cancellation and refreshes class occupancy. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

### 6.1 Cancellation reason is empty
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 5 of the basic flow
1. **System:** Detects that the reason is empty or contains only whitespace.
2. **System:** Rejects the action and displays: *“A cancellation reason is required for audit purposes.”*
3. **Actor:** Enters a valid reason and selects **Confirm** again.
- **Resolution:** Return to Step 4 of the basic flow.

### 6.2 A regular Counselor attempts to cancel a registration (403 Forbidden)
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 1 of the basic flow
1. **System:** Detects that the user has the `Counselor` role.
2. **System:** Hides the action button and blocks the API request with `403 Forbidden`: *“Only an Admissions Manager with authorized scope may cancel a class registration.”*
- **Resolution:** The use case ends at the error point.

### 6.3 Registration already cancelled or changed concurrently
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 5 of the basic flow
1. **System:** Locks the registration record and detects that its status is already `CANCELLED` due to a concurrent operation.
2. **System:** Prevents a duplicate seat release, returns HTTP 409. The dialog displays the error; the Manager can reload the registration list.
3. **Actor:** Acknowledges the notice and reviews the updated registration list.
- **Resolution:** The use case ends.

### 6.4 Manager outside scope or session expired
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 1 or Step 5 of the basic flow
1. **System:** Detects that the Manager's session has expired or the registration is outside the Manager’s organization.
2. **System:** Returns 401 for an expired session or 404 for a registration outside the organization. No seats are released.
3. **Actor:** Acknowledges the notice and re-authenticates if required.
- **Resolution:** The use case ends.

### 6.5 Cancellation or audit save fails
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 6 of the basic flow
1. **System:** Encounters a database or network failure while updating registration status, incrementing available seats, or writing the audit trail.
2. **System:** Rolls back all database operations so that registration remains `ACTIVE` and occupancy is unchanged, then displays: *“Cancellation failed. All changes have been rolled back. Please retry.”*
3. **Actor:** Selects **Confirm Cancellation** again to retry.
- **Resolution:** Return to Step 5 of the basic flow.

### 6.6 Manager keeps the registration
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **Branch point:** Step 4 of the basic flow
1. **Actor:** Selects **Keep Registration** or closes the confirmation dialog without confirming.
2. **System:** Discards the cancellation form and closes the dialog; the registration remains `ACTIVE` and seat capacity is unchanged.
- **Resolution:** The use case ends.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- The registration is marked `CANCELLED` and retained in the academic history; it is not hard-deleted.
- Class occupancy decreases by one, making one seat available for another student.
- The cancellation reason is permanently stored in the audit log. The Lead remains at `Enrolled` under `DEC-04`; it is not moved back to an earlier stage.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- Class occupancy and registration status remain unchanged if a system error occurs.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

- **`DEC-06` (Seat invariants):** Cancellation releases exactly one seat, only once. Each cancellation requires a reason and must be recorded in the audit log.

## 9. Related workflows and system behavior
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Authentication precondition | Before the main flow | F01/UC-002 — Log In | Validate the active Manager session and authorized scope. |
| System behavior | Cancellation commit | Audit Log | Record the cancellation as part of the system flow. |

## 10. Glossary and Terminology
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

| Term | Definition |
|---|---|
| **Registration Cancellation** | The action of canceling a student’s class registration and releasing the seat while retaining the historical record. |

## PA4 implementation and verification
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

The Manager submits cancellation from Student Profile through `PATCH /api/registrations/:id/cancel`. A repeated cancellation returns `409 REGISTRATION_ALREADY_CANCELLED` without releasing a second seat. The [integrated verification record](../../F_Reports/Weekly_Reports.md#integrated-build-verification) covers this use case in the merged F07 flow.
