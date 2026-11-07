# Use-Case Specification: UC-003 — Cancel Class Registration
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F07 — Student & Enrollment Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-037 — Manager cancellation of class registration |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case allows an Admissions Manager to cancel an active class registration when a student requests withdrawal, a leave of absence, or a transfer to another course. A reason is required; one seat is released back to the intake under `DEC-06`; and the action is fully audited without rolling back the Lead’s `Enrolled` stage.

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The user is signed in as a Manager. A regular Counselor is denied access under the authorization matrix in `DEC-02`.
2. The target class registration is active (`status == ACTIVE`).

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

A student or parent requests withdrawal or a leave of absence, and the Manager opens the student record to cancel the registration.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Actor:** On Student Profile, locates the current class and selects **Cancel Registration** [UI-01].
2. **System:** Checks authorization and displays the **Cancel Class Registration** dialog, identifying the student and class [UI-01].
3. **Actor:** Enters a required cancellation reason (for example, *“Conflicts with the student’s high-school schedule; transfer to another course”*) and any supporting notes [UI-01].
4. **Actor:** Selects **Confirm Cancellation** [UI-01].
5. **System:** Validates that the reason is not empty, as required by `DEC-06`.
6. **System:** Executes a database transaction: locks and rechecks the active registration; changes `registrations` from `ACTIVE` to `CANCELLED` exactly once; decrements class occupancy by one only for that successful transition; and records the reason, timestamp, and approving user in `audit_logs`.
7. **System:** Confirms cancellation and refreshes class occupancy. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 Cancellation reason is empty
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- **Branch point:** Step 5 of the basic flow
1. **System:** Detects that the reason is empty or contains only whitespace.
2. **System:** Rejects the action and displays: *“A cancellation reason is required for audit purposes.”*
3. **Actor:** Enters a valid reason and selects **Confirm** again.
- **Resolution:** Return to Step 4 of the basic flow.

### 6.2 A regular Counselor attempts to cancel a registration (403 Forbidden)
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- **Branch point:** Step 1 of the basic flow
1. **System:** Detects that the user has the `Counselor` role.
2. **System:** Hides the action button and blocks the API request with `403 Forbidden`: *“Only an Admissions Manager with authorized scope may cancel a class registration.”*
- **Resolution:** The use case ends at the error point.

### 6.3 Registration already cancelled or changed concurrently
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

At confirmation, lock the registration and recheck ACTIVE status inside the cancellation transaction. Only the first ACTIVE-to-CANCELLED transition releases one seat. A stale or repeated request returns the current cancellation result without decrementing occupancy again; refresh the Student profile.

### 6.4 Manager outside scope or session expired
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before reading or updating the registration, validate the active Manager session and authorized Student/registration scope. Deny an expired session or another team's protected record without exposing personal details or releasing a seat.

### 6.5 Cancellation or audit save fails
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

If the registration update, seat release or audit write fails, roll back all changes. Registration stays ACTIVE, occupancy is unchanged and the Lead stays Enrolled. Keep the reason and allow retry after refreshing the actual state.

### 6.6 Manager keeps the registration
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before confirmation select Keep Registration or close the dialog. Discard unsent cancellation input; registration, occupancy and Lead stage remain unchanged.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- The registration is marked `CANCELLED` and retained in the academic history; it is not hard-deleted.
- Class occupancy decreases by one, making one seat available for another student.
- The cancellation reason is permanently stored in the audit log. The Lead remains at `Enrolled` under `DEC-04`; it is not moved back to an earlier stage.

### Minimal guarantee / failure outcome
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- Class occupancy and registration status remain unchanged if a system error occurs.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **`DEC-06` (Seat invariants):** Cancellation releases exactly one seat, only once. Each cancellation requires a reason and must be recorded in the audit log.

## 9. Related workflows and system behavior
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Authentication precondition | Before the main flow | F01/UC-002 — Log In | Validate the active Manager session and authorized scope; no formal `include` is defined. |
| System behavior | Cancellation commit | Audit Log | Record the cancellation as part of the system flow; this is not a separate `extend` use case. |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Cancel Class Registration dialog with required reason | Basic Flow Steps 1–4 | [Open PNG](../Prototypes/F07/UC-003/UI-01_Cancel-Class-Enrollment-With-Reason.png) | [PNG preview](../Prototypes/F07/UC-003/UI-01_Cancel-Class-Enrollment-With-Reason.png) |

![UI-01 — Cancel Class Registration dialog with required reason](../Prototypes/F07/UC-003/UI-01_Cancel-Class-Enrollment-With-Reason.png)

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term / question | Definition / owner / status |
|---|---|
| **Registration Cancellation** | The action of canceling a student’s class registration and releasing the seat while retaining the historical record. |

## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### 6.1 Cancellation reason is empty
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-003/UI-ALT-01.svg)

![6.1 Cancellation reason is empty](../Prototypes/F07/UC-003/UI-ALT-01.png)

### 6.2 A regular Counselor attempts to cancel a registration (403 Forbidden)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-003/UI-ALT-02.svg)

![6.2 A regular Counselor attempts to cancel a registration (403 Forbidden)](../Prototypes/F07/UC-003/UI-ALT-02.png)

### 6.3 Registration already cancelled or changed concurrently
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-003/UI-ALT-03.svg)

![6.3 Registration already cancelled or changed concurrently](../Prototypes/F07/UC-003/UI-ALT-03.png)

### 6.4 Manager outside scope or session expired
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-003/UI-ALT-04.svg)

![6.4 Manager outside scope or session expired](../Prototypes/F07/UC-003/UI-ALT-04.png)

### 6.5 Cancellation or audit save fails
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-003/UI-ALT-05.svg)

![6.5 Cancellation or audit save fails](../Prototypes/F07/UC-003/UI-ALT-05.png)

### 6.6 Manager keeps the registration
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-003/UI-ALT-06.svg)

![6.6 Manager keeps the registration](../Prototypes/F07/UC-003/UI-ALT-06.png)

### Basic flow Registration cancellation confirmed
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F07/UC-003/UI-BASIC-01.svg)

![Basic flow Registration cancellation confirmed](../Prototypes/F07/UC-003/UI-BASIC-01.png)

