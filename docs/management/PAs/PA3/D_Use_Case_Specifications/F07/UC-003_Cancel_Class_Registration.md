# Use-Case Specification: UC-003 — Cancel Class Registration
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Review record: Reviewed and approved by Le Duy Tai and Tran Ngoc Truc Ly on 2026-11-07.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F07 — Student & Enrollment Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-037 — Manager cancellation of class registration |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

This use case allows an Admissions Manager to cancel an active class registration when a student requests withdrawal, a leave of absence, or a transfer to another course. A reason is required; one seat is released back to the intake under `DEC-06`; and the action is fully audited without rolling back the Lead’s `Enrolled` stage.

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. The user is signed in as a Manager. A regular Counselor is denied access under the authorization matrix in `DEC-02`.
2. The target class registration is active (`status == ACTIVE`).

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

A student or parent requests withdrawal or a leave of absence, and the Manager opens the student record to cancel the registration.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

1. **Actor:** On Student Profile, locates the current class and selects **Cancel Registration** [UI-01].
2. **System:** Checks authorization and displays the **Cancel Class Registration** dialog, identifying the student and class [UI-01].
3. **Actor:** Enters a required cancellation reason (for example, *“Conflicts with the student’s high-school schedule; transfer to another course”*) and any supporting notes [UI-01].
4. **Actor:** Selects **Confirm Cancellation** [UI-01].
5. **System:** Validates that the reason is not empty, as required by `DEC-06`.
6. **System:** Executes a database transaction: locks and rechecks the active registration; changes `registrations` from `ACTIVE` to `CANCELLED` exactly once; decrements class occupancy by one only for that successful transition; and records the reason, timestamp, and approving user in `audit_logs`.
7. **System:** Confirms cancellation and refreshes class occupancy. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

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

### 6.3 Registration already cancelled or changed concurrently
- **Branch point:** Step 5 of the basic flow
1. **System:** Locks the registration record and detects that its status is already `CANCELLED` due to a concurrent operation.
2. **System:** Prevents a duplicate seat release, displays an informational notice (*“This registration has already been cancelled”*), and refreshes the student’s enrollment status.
3. **Actor:** Acknowledges the notice and reviews the updated registration list.
- **Resolution:** The use case ends.

### 6.4 Manager outside scope or session expired
- **Branch point:** Step 1 or Step 5 of the basic flow
1. **System:** Detects that the Manager's session has expired or the target registration belongs to a student outside the Manager's authorized scope (`DEC-02`).
2. **System:** Blocks the action with an authorization error and does not release any class seats.
3. **Actor:** Acknowledges the notice and re-authenticates if required.
- **Resolution:** The use case ends.

### 6.5 Cancellation or audit save fails
- **Branch point:** Step 6 of the basic flow
1. **System:** Encounters a database or network failure while updating registration status, incrementing available seats, or writing the audit trail.
2. **System:** Rolls back all database operations so that registration remains `ACTIVE` and occupancy is unchanged, then displays: *“Cancellation failed. All changes have been rolled back. Please retry.”*
3. **Actor:** Selects **Confirm Cancellation** again to retry.
- **Resolution:** Return to Step 5 of the basic flow.

### 6.6 Manager keeps the registration
- **Branch point:** Step 4 of the basic flow
1. **Actor:** Selects **Keep Registration** or closes the confirmation dialog without confirming.
2. **System:** Discards the cancellation form and closes the dialog; the registration remains `ACTIVE` and seat capacity is unchanged.
- **Resolution:** The use case ends.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

### Success guarantee
- The registration is marked `CANCELLED` and retained in the academic history; it is not hard-deleted.
- Class occupancy decreases by one, making one seat available for another student.
- The cancellation reason is permanently stored in the audit log. The Lead remains at `Enrolled` under `DEC-04`; it is not moved back to an earlier stage.

### Minimal guarantee / failure outcome
- Class occupancy and registration status remain unchanged if a system error occurs.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

- **`DEC-06` (Seat invariants):** Cancellation releases exactly one seat, only once. Each cancellation requires a reason and must be recorded in the audit log.

## 9. Related workflows and system behavior
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Authentication precondition | Before the main flow | F01/UC-002 — Log In | Validate the active Manager session and authorized scope. |
| System behavior | Cancellation commit | Audit Log | Record the cancellation as part of the system flow. |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Cancel Class Registration dialog with required reason | Basic Flow Steps 1–4 | [Open PNG](../Prototypes/F07/UC-003/UI-01_Cancel-Class-Enrollment-With-Reason.png) | [PNG preview](../Prototypes/F07/UC-003/UI-01_Cancel-Class-Enrollment-With-Reason.png) |

![UI-01 — Cancel Class Registration dialog with required reason](../Prototypes/F07/UC-003/UI-01_Cancel-Class-Enrollment-With-Reason.png)

## 11. Glossary and Terminology
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

| Term | Definition |
|---|---|
| **Registration Cancellation** | The action of canceling a student’s class registration and releasing the seat while retaining the historical record. |

## 12. Alternative and exception prototype UI states
Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

The screens below illustrate the system interface corresponding to the alternative and exception flows documented in Section 6. High-resolution PNG previews and editable vector SVG sources are provided for each state.

### 6.1 Cancellation reason is empty

[PNG Prototype](../Prototypes/F07/UC-003/UI-ALT-01.png)

![6.1 Cancellation reason is empty](../Prototypes/F07/UC-003/UI-ALT-01.png)

### 6.2 A regular Counselor attempts to cancel a registration (403 Forbidden)

[PNG Prototype](../Prototypes/F07/UC-003/UI-ALT-02.png)

![6.2 A regular Counselor attempts to cancel a registration (403 Forbidden)](../Prototypes/F07/UC-003/UI-ALT-02.png)

### 6.3 Registration already cancelled or changed concurrently

[PNG Prototype](../Prototypes/F07/UC-003/UI-ALT-03.png)

![6.3 Registration already cancelled or changed concurrently](../Prototypes/F07/UC-003/UI-ALT-03.png)

### 6.4 Manager outside scope or session expired

[PNG Prototype](../Prototypes/F07/UC-003/UI-ALT-04.png)

![6.4 Manager outside scope or session expired](../Prototypes/F07/UC-003/UI-ALT-04.png)

### 6.5 Cancellation or audit save fails

[PNG Prototype](../Prototypes/F07/UC-003/UI-ALT-05.png)

![6.5 Cancellation or audit save fails](../Prototypes/F07/UC-003/UI-ALT-05.png)

### 6.6 Manager keeps the registration

[PNG Prototype](../Prototypes/F07/UC-003/UI-ALT-06.png)

![6.6 Manager keeps the registration](../Prototypes/F07/UC-003/UI-ALT-06.png)

### Basic flow Registration cancellation confirmed

[PNG Prototype](../Prototypes/F07/UC-003/UI-BASIC-01.png)

![Basic flow Registration cancellation confirmed](../Prototypes/F07/UC-003/UI-BASIC-01.png)

