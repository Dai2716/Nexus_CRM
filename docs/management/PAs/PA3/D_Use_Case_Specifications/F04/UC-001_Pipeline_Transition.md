# Use-Case Specification: UC-001 — Pipeline Stage Transitions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F04 — Admission Pipeline Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`) |
| Supporting actors | Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-004 — Server-side access scope; FR-010 — Stage-transition rules; FR-011 — Immutable stage history; FR-016 — Transactional audit; FR-017 — Safe error handling |

## 1. Brief Description
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case allows authorized admissions staff (Admissions Counselors and Admissions Managers) to view the admissions pipeline and transition leads between predefined stages according to approved workflow rules. The system records all stage transitions in an immutable history log and enforces mandatory justification reasons when moving a lead to **Lost** or when an Admissions Manager reopens a closed lead back to **New**.

## 2. Actors
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Primary actor:**
  - **Admissions Counselor (`ACT-01`):** Advances assigned leads through permitted pipeline stages within personal ownership scope (`O`).
- **Supporting actors:**
  - **Admissions Manager (`ACT-02`):** Supervises pipeline progression across team management scope (`T`), reallocates stalled leads, and possesses exclusive authority to reopen `Lost` leads back to `New`.

**Actor relationships:** Manager and Counselor are separate roles with explicit permissions and no generalization between them.

## 3. Preconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The staff member has successfully authenticated into Nexus CRM (F01).
2. The lead record exists and falls within the actor's authorized data scope (`O` for Counselor, `T` for Manager).
3. The admissions pipeline board is operational and accessible.

## 4. Trigger
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The staff member opens the Admission Pipeline board and initiates a stage transition by dragging a lead card to a target stage column or selecting a new stage from the lead detail panel.

## 5. Basic Flow
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Step | Actor | System |
|---|---|---|
| 1 | Opens the Admission Pipeline board. | Displays the pipeline organized into six predefined columns: `New`, `Contacted`, `Consulting`, `Trial`, `Enrolled`, and `Lost`. |
| 2 | Selects a lead card and moves it to an eligible forward stage. | Validates the actor's data ownership scope and verifies that the requested progression complies with the transition matrix (`DEC-04`). |
| 3 | Confirms the transition. | Atomically updates the lead's current stage, creates an immutable stage history record, and triggers an audit log entry as an internal system audit event. |
| 4 | — | Renders the lead card in the new pipeline column, updates stage counters, and displays a success confirmation. |

**Predefined Stages:** `New`, `Contacted`, `Consulting`, `Trial`, `Enrolled`, `Lost`. Custom stages or ad-hoc stage additions are prohibited.

## 6. Alternative Flows and Exceptions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### A1. Invalid or Non-Permitted Transition
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 2.
1. The system detects that the requested transition violates the approved matrix (e.g., backward transition without authorization, or skipping stages in a prohibited manner).
2. The system rejects the transition with a `400 Bad Request` or `422 Unprocessable Entity`.
3. The system restores the lead card to its original stage column and displays a descriptive error message.
4. The use case returns to the pipeline board view.

### A2. Moving a Lead to Lost Stage
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 2 (Target stage is `Lost`).
1. The actor moves a lead from any pre-Enrolled stage (`New`, `Contacted`, `Consulting`, `Trial`) to `Lost`.
2. The system intercepts the transition and displays a modal dialog requiring a mandatory **Lost Reason** (e.g., Financial constraints, Chose competitor, Timing unsuitable, Unresponsive).
3. The actor selects or inputs the mandatory reason and confirms submission.
4. The system validates that the reason is non-empty, updates the lead stage to `Lost`, and records the transition together with the reason in the stage history.
5. If the actor cancels or submits an empty reason, the system rejects the transition and keeps the lead in its current stage.

### A3. Reopening a Lost Lead (Admissions Manager Only)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Transition initiated from `Lost` stage.
1. The system verifies whether the actor holds the **Admissions Manager (`ACT-02`)** role. If a Counselor attempts this action, the system rejects it immediately with a `403 Forbidden` error.
2. Under `DEC-04`, the system enforces that a `Lost` lead can **only be reopened back to `New`** (reopening directly to `Contacted`, `Consulting`, `Trial`, or `Enrolled` is prohibited).
3. The system prompts the Admissions Manager to provide a mandatory **Reopening Reason / Justification**.
4. The Admissions Manager enters the justification and confirms.
5. The system resets the lead stage to `New`, records the reopening event and reason in the history log, and alerts the assigned counselor.

### A4. Moving a Lead to Enrolled Stage
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Target stage is `Enrolled`.
1. Direct drag-and-drop to `Enrolled` without formal student conversion is prohibited.
2. The system informs the actor that transitioning to `Enrolled` requires completion of the student conversion and class intake registration workflow (`DEC-05`, handled via F07).
3. Upon successful class registration and seat allocation in F07/UC-002, the lead's stage advances to `Enrolled` in the registration transaction.
4. If seat capacity is full or registration requirements fail, the lead remains in its existing stage (`Consulting` or `Trial`).

### A5. Attempted Transition from Terminal Enrolled Stage
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 2 (Current stage is `Enrolled`).
1. An actor attempts to move a lead whose current stage is already `Enrolled`.
2. The system recognizes `Enrolled` as an absolute terminal stage (`DEC-04`). Subsequent class registration cancellations (F07 / UC-003) do not revert or alter the lead's pipeline stage.
3. The system blocks the drag-and-drop action, displays an alert stating *"Enrolled leads are finalized and cannot be transitioned"*, and keeps the lead in `Enrolled`.

### A6. Concurrent stage update
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

If the Lead version changed after the board loaded, reject the stale transition. Reload the current stage and require a new confirmation; do not overwrite the newer history.

### A7. Stage history audit or save failure
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

If the stage, required history, or audit write fails, roll back all changes. Restore the original board state and show a Retry action without reporting success.

### A8. Session scope or record no longer valid
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before any write, recheck the active session, writable Lead scope and archive state. Reject expired, deactivated, former-owner read-only, out-of-scope, missing or archived targets without mutation or protected-data disclosure.

## 7. Postconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- The lead's current stage is updated to the validated target stage.
- An immutable transition entry (storing previous stage, new stage, performer ID, timestamp, and optional reason) is appended to the lead's history feed.
- For `Lost` or reopening transitions, the mandatory reason is stored and fully auditable.
- The pipeline board reflects updated lead positions and stage aggregate metrics.

### Minimal Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- If any validation or authorization check fails, the lead remains in its initial stage.
- No partial or corrupted stage transition records are created.
- Unauthorized users cannot mutate lead stages outside their permitted data scope.

## 8. Special Requirements
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Two-Role Model:** The application operates strictly with Admissions Counselor and Admissions Manager roles. All higher-level administrative approvals (such as reopening Lost leads) are handled by Admissions Managers.
- **Fixed Six-Stage Invariant:** The pipeline strictly consists of exactly six predefined stages (`New`, `Contacted`, `Consulting`, `Trial`, `Enrolled`, `Lost`). Staff cannot create, rename, or delete stages.
- **Terminal Invariant:** `Enrolled` is an irreversible terminal state in the admissions pipeline.
- **Audit Logging:** Every transition is recorded by the system in the audit log with actor identity, timestamp, and transition delta.
- **Timezone Standardization:** Timestamps are recorded in UTC and displayed in local time `Asia/Ho_Chi_Minh` (GMT+7) per `DEC-09`.

## 9. Extension Points and Related Use Cases
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Relationship | Extension Point | Related Use Case | Condition / Behavior |
|---|---|---|---|
| Authentication precondition | Before pipeline access | F01/UC-002 — Log In | Staff member must hold an active authenticated session.; authentication is a precondition, not a formal `include`. |
| Related use case | Lead reaches Trial stage | F06 / UC-003 – Schedule Placement and Trial | Staff schedules placement tests or trial classes for prospective students. |
| Related use case | After trial appointment | F04 / UC-002 – Record Placement / Trial Results | Evaluates assessment outcomes before determining readiness for enrollment. |
| Related use case | After stage transition | F04 / UC-003 – View Pipeline History | Provides an audit feed of all past transitions, performers, and reasons. |
| Related use case | Reaching Enrolled stage | F07 / UC-001 – Convert Lead to Student and Link Guardian Profile; F07 / UC-002 – Enroll in a Class Intake and Check Seat Capacity | Student creation precedes class registration; successful seat allocation changes the Lead to Enrolled atomically (`DEC-05`). |

## 10. UI Prototype Evidence
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 10.1 Prototype Evidence Artifact
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen ID | Screen Name | Flow Step(s) / Branch | Screenshot Path | Prototype Source |
|---|---|---|---|---|
| **UI-01** | Admission Pipeline Board & Stage Drag-and-Drop | Basic Flow Steps 1–4; Alternative Flows A1, A2, A3, A5 | `../Prototypes/F04/UC-001/UI-01_Admission-Pipeline-Board-And-Stage-Drag-And-Drop.png` | PNG render of Nexus CRM UI prototype |

![UI-01 — Admission Pipeline Board](../Prototypes/F04/UC-001/UI-01_Admission-Pipeline-Board-And-Stage-Drag-And-Drop.png)

### 10.2 Basic Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen | Description | Expected UI Elements |
|---|---|---|
| Admission Pipeline Board | Multi-column Kanban board displaying leads grouped by the 6 fixed stages. | Stage columns (`New` to `Lost`), lead cards, counselor filter, stage counters, drag handle. |
| Lead Stage Card | Compact card showing key lead identity and consultation status. | Lead name, phone, course interest, assigned counselor avatar, days in stage. |

### 10.3 Alternative Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Flow | Required UI Evidence |
|---|---|
| A1 – Invalid Transition | Drag rejection visual cue and error notification dialog. |
| A2 – Move to Lost Modal | Dialog with dropdown of standard Lost reasons, notes field, and Confirm button. |
| A3 – Reopen Lead Modal | Manager-only dialog prompting for justification reason to reopen lead back to `New`. |
| A5 – Terminal Enrolled Alert | Warning banner indicating `Enrolled` leads cannot be moved out of stage. |

## 11. Open Questions and Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 11.1 Approved Architectural Rules (DEC-04 & DEC-02)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Stage Progression Matrix:** Permitted standard sequence: `New` $\rightarrow$ `Contacted` $\rightarrow$ `Consulting` $\rightarrow$ `Trial` $\rightarrow$ `Enrolled`. Direct jump from `Consulting` $\rightarrow$ `Enrolled` (skipping `Trial`) is permitted when a placement test is not required. Any pre-Enrolled stage may transition to `Lost` with a mandatory reason.
2. **Reopening Restriction:** Only Admissions Managers (`ACT-02`) can reopen a `Lost` lead. Reopening resets the lead to `New` with a mandatory explanation.
3. **Terminal Invariant:** `Enrolled` is permanent; registration cancellations do not revert the lead stage.

### 11.2 Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term | Definition |
|---|---|
| **Lead** | A prospective student record undergoing admissions consultation. |
| **Pipeline Stage** | One of the six predefined status columns representing progress in the admissions funnel. |
| **Lost Reason** | Mandatory structured explanation captured when marking a lead as unsuccessful. |
| **Reopening Reason** | Mandatory managerial justification logged when restoring a `Lost` lead back to `New`. |
| **Terminal Stage** | An unalterable final state (`Enrolled`) from which no further transitions can occur. |

## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### A1 Invalid or Non-Permitted Transition
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-001/UI-ALT-01.png)

![A1 Invalid or Non-Permitted Transition](../Prototypes/F04/UC-001/UI-ALT-01.png)

### A2 Moving a Lead to Lost Stage
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-001/UI-ALT-02.png)

![A2 Moving a Lead to Lost Stage](../Prototypes/F04/UC-001/UI-ALT-02.png)

### A3 Reopening a Lost Lead (Admissions Manager Only)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-001/UI-ALT-03.png)

![A3 Reopening a Lost Lead (Admissions Manager Only)](../Prototypes/F04/UC-001/UI-ALT-03.png)

### A4 Moving a Lead to Enrolled Stage
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-001/UI-ALT-04.png)

![A4 Moving a Lead to Enrolled Stage](../Prototypes/F04/UC-001/UI-ALT-04.png)

### A5 Attempted Transition from Terminal Enrolled Stage
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-001/UI-ALT-05.png)

![A5 Attempted Transition from Terminal Enrolled Stage](../Prototypes/F04/UC-001/UI-ALT-05.png)

### A6 Concurrent stage update
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-001/UI-ALT-06.png)

![A6 Concurrent stage update](../Prototypes/F04/UC-001/UI-ALT-06.png)

### A7 Stage history audit or save failure
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-001/UI-ALT-07.png)

![A7 Stage history audit or save failure](../Prototypes/F04/UC-001/UI-ALT-07.png)

### A8 Session scope or record no longer valid
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-001/UI-ALT-08.png)

![A8 Session scope or record no longer valid](../Prototypes/F04/UC-001/UI-ALT-08.png)

