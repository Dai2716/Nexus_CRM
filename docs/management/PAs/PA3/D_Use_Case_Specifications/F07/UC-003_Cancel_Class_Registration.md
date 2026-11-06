# Use-Case Specification: UC-003 — Cancel Class Registration
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F07 — Student & Enrollment Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-037 — Manager cancellation of class registration |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This use case allows an Admissions Manager to cancel an active class registration when a student requests withdrawal, a leave of absence, or a transfer to another course. A reason is required; one seat is released back to the intake under `DEC-06`; and the action is fully audited without rolling back the Lead’s `Enrolled` stage.

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. The user is signed in as a Manager. A regular Counselor is denied access under the authorization matrix in `DEC-02`.
2. The target class registration is active (`status == ACTIVE`).

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

A student or parent requests withdrawal or a leave of absence, and the Manager opens the student record to cancel the registration.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Actor:** On Student Profile, locates the current class and selects **Cancel Registration** [UI-01].
2. **System:** Checks authorization and displays the **Cancel Class Registration** dialog, identifying the student and class [UI-01].
3. **Actor:** Enters a required cancellation reason (for example, *“Conflicts with the student’s high-school schedule; transfer to another course”*) and any supporting notes [UI-01].
4. **Actor:** Selects **Confirm Cancellation** [UI-01].
5. **System:** Validates that the reason is not empty, as required by `DEC-06`.
6. **System:** Executes a database transaction: changes the `registrations` status to `CANCELLED`; decrements class occupancy by one; and records the reason, timestamp, and approving user in `audit_logs`.
7. **System:** Confirms cancellation and refreshes class occupancy. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### 6.1 Cancellation reason is empty
- **Branch point:** Step 5 of the basic flow
1. **System:** Detects that the reason is empty or contains only whitespace.
2. **System:** Rejects the action and displays: *“A cancellation reason is required for audit purposes.”*
3. **Actor:** Enters a valid reason and selects **Confirm** again.
- **Resolution:** Return to Step 4 of the basic flow.

### 6.2 A regular Counselor attempts to cancel a registration (403 Forbidden)
- **Branch point:** Step 1 of the basic flow
1. **System:** Detects that the user has the `Counselor` role.
2. **System:** Hides the action button and blocks the API request with `403 Forbidden`: *“Only an Admissions Manager with authorized scope may cancel a class registration.”*
- **Resolution:** The use case ends at the error point.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- The registration is marked `CANCELLED` and retained in the academic history; it is not hard-deleted.
- Class occupancy decreases by one, making one seat available for another student.
- The cancellation reason is permanently stored in the audit log. The Lead remains at `Enrolled` under `DEC-04`; it is not moved back to an earlier stage.

### Minimal guarantee / failure outcome
- Class occupancy and registration status remain unchanged if a system error occurs.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **`DEC-06` (Seat invariants):** Cancellation releases exactly one seat, only once. Each cancellation requires a reason and must be recorded in the audit log.

## 9. Related workflows and system behavior
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Authentication precondition | Before the main flow | F01/UC-002 — Log In | Validate the active Manager session and authorized scope; no formal `include` is defined. |
| System behavior | Cancellation commit | Audit Log | Record the cancellation as part of the system flow; this is not a separate `extend` use case. |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Cancel Class Registration dialog with required reason | Basic Flow Steps 1–4 | [Open PNG](../Prototypes/F07/UC-003/UI-01_Cancel-Class-Enrollment-With-Reason.png) | [PNG preview](../Prototypes/F07/UC-003/UI-01_Cancel-Class-Enrollment-With-Reason.png) |

![UI-01 — Cancel Class Registration dialog with required reason](../Prototypes/F07/UC-003/UI-01_Cancel-Class-Enrollment-With-Reason.png)

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term / question | Definition / owner / status |
|---|---|
| **Registration Cancellation** | The action of canceling a student’s class registration and releasing the seat while retaining the historical record. |
