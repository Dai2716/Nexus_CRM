# Use-Case Specification: UC-003 — View Pipeline History
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F04 — Admission Pipeline Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Supporting actors | None |
| Related functional requirements | FR-027 — Read-only pipeline transition history |

## 1. Brief Description
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case allows authorized admissions staff (Admissions Counselors and Admissions Managers) to inspect the complete, chronological status transition history of a lead. The system displays each recorded stage mutation, showing the previous stage, new stage, performing staff member, exact timestamp, and mandatory justification reasons (such as Lost reasons or Reopening reasons). This read-only feed ensures transparency into the admissions lifecycle and prevents untracked stage manipulation.

## 2. Actors
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Actor ID | Actor | Responsibility |
|---|---|---|
| **ACT-01** | Admissions Counselor | Views pipeline transition history of assigned leads within personal ownership scope (`O`). |
| **ACT-02** | Admissions Manager | Views pipeline history across all leads belonging to the supervised team scope (`T`). |

**Actor relationships:** Manager and Counselor are separate roles with explicit permissions and no generalization between them.

## 3. Preconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The staff member has successfully authenticated into Nexus CRM (F01).
2. The requested lead record exists in the system.
3. The staff member has data permission to view the lead (`O` for Counselor, `T` for Manager).

## 4. Trigger
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The staff member opens a lead's detail page and clicks **View Pipeline History** or navigates to the Stage History timeline tab.

## 5. Basic Flow
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The staff member opens the Lead Detail page.
2. The system verifies data access permissions and renders the lead profile with its current stage.
3. The staff member selects the **Pipeline History** tab.
4. The system queries the immutable stage transition log for the lead.
5. The system orders the transition records in reverse chronological order (most recent first).
6. For each transition entry, the system renders:
   - **Previous Stage:** The stage before mutation.
   - **New Stage:** The target stage after mutation.
   - **Performed By:** Full name and staff identifier of the actor who executed the change.
   - **Changed At:** Timestamp formatted in local timezone (`Asia/Ho_Chi_Minh`).
   - **Reason / Note:** Mandatory justification text if the transition was to `Lost` (Lost Reason) or a reopening from `Lost` back to `New` (Reopening Justification per `DEC-04`).
7. The staff member reviews the displayed history records.
8. The staff member closes the history view or returns to the lead overview.

## 6. Alternative Flows and Exceptions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### A1. Initial Lead History Event
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 4.
1. For a newly created Lead with no later stage changes, the system retrieves the initial history event recorded by F03/UC-001 (`from_stage = NULL`, `to_stage = New`).
2. The system displays the event as **Lead created → New**, with the creator and timestamp.
3. If the initial event is unexpectedly missing, the system displays a data-integrity warning and does not imply that the Lead had no initial stage.
4. The user may retry the history request or return to Lead Details.

### A2. Unauthorized Data Access
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 2.
1. The requested lead belongs to another team or unassigned pool outside the actor's scope.
2. The system rejects the request with a `403 Forbidden` response.
3. No history entries or sensitive admissions notes are disclosed.

### A3. Lead Record Not Found
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 2.
1. The requested lead ID does not exist in the database.
2. The system returns a `404 Not Found` notification.
3. The staff member is redirected to the lead management index.

### A4. History Retrieval Error
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 4.
1. The system encounters a database timeout or connection error while querying history logs.
2. The system renders an error alert: *"Unable to retrieve pipeline history. Please try again."*
3. The staff member clicks **Retry**.
4. Existing lead records remain completely unchanged.

## 7. Postconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- The authorized staff member views the full, unaltered chronological history of stage changes.
- All transition reasons (Lost / Reopen) are clearly visible alongside timestamps and actor identities.
- Lead state and audit records remain 100% untouched (strict read-only operation).

### Minimal Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- Unauthorized staff cannot access stage histories outside their permitted scope.
- Incomplete or failed queries do not modify or corrupt existing historical data.

## 8. Special Requirements
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Two-Role Data Scoping (`DEC-02`):** Accessible by Counselors (`O`) and Managers (`T`).
- **Immutability Invariant:** Pipeline history entries are append-only. No user role can edit, overwrite, or delete historical stage records.
- **Audit Compliance:** Transition history is the read-only stage-history record. Audit records are internal and do not supply or replace the user-visible transition history.
- **Timestamp Formatting (`DEC-09`):** Timestamps stored in UTC and rendered in `Asia/Ho_Chi_Minh` (GMT+7).

## 9. Extension Points and Related Use Cases
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Relationship | Extension Point | Related Use Case | Condition / Behavior |
|---|---|---|---|
| Authentication precondition | Before access | F01/UC-002 — Log In | Staff member must hold an active authenticated session.; authentication is a precondition, not a formal `include`. |
| Related use case | Generates history data | F04 / UC-001 – Pipeline Stage Transitions | Every transition executed in UC-001 generates an entry reviewed in this use case. |
| Related use case | Timeline integration | F06 / UC-001 – Log Lead Interaction & Timeline | Interaction timeline complements pipeline history with call notes and meetings. |

## 10. UI Prototype Evidence
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 10.1 Prototype Evidence Artifact
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen ID | Screen Name | Flow Step(s) / Branch | Screenshot Path | Prototype Source |
|---|---|---|---|---|
| **UI-01** | Lead Detail Pipeline History Feed | Basic Flow Steps 5–8; Alternative Flows A1, A4 | `../Prototypes/F04/UC-003/UI-01_Lead-Pipeline-History-Feed.png` | PNG render of Nexus CRM UI prototype |

![UI-01 — Lead Detail Pipeline History Feed](../Prototypes/F04/UC-003/UI-01_Lead-Pipeline-History-Feed.png)

### 10.2 Basic Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen | Description | Expected UI Elements |
|---|---|---|
| Pipeline History Tab | Chronological timeline list embedded in Lead Details view. | Transition items, from-stage badge, to-stage badge, performer avatar/name, timestamp, reason callout box. |
| Expanded Transition Details | Popover or expanded card showing full reason details. | Full text of Lost Reason or Reopening Justification, user role at time of change. |

### 10.3 Alternative Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Flow | Required UI Evidence |
|---|---|
| A1 – Initial Lead State | Initial history item: *"Lead created → New"* with creator and timestamp; missing-record warning if the initial event is absent. |
| A2 – Unauthorized Scope Warning | Standard access-denied error alert dialog. |
| A4 – Query Failure | Error banner with Retry action button. |

## 11. Open Questions and Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 11.1 Approved Architectural Rules (DEC-02 & DEC-04)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Reason Visibility (`DEC-04`):** The pipeline history feed **must** display the mandatory reason whenever a lead is moved to `Lost` or reopened from `Lost` to `New`. This is a non-negotiable architectural invariant.
2. **Access Hierarchy (`DEC-02`):** Counselors have visibility only over assigned leads (`O`). Admissions Managers have visibility over all leads in their supervised team (`T`).
3. **Read-Only Invariant:** Viewing history cannot trigger stage changes, recalculate KPIs, or alter timestamps.

### 11.2 Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term | Definition |
|---|---|
| **Pipeline History** | The immutable chronological ledger of all status transitions experienced by a lead. |
| **Previous Stage** | The pipeline column occupied by the lead immediately prior to a mutation. |
| **New Stage** | The pipeline column to which the lead was advanced or moved. |
| **Transition Reason** | Mandatory contextual explanation captured during critical state mutations (`Lost` / `Reopen`). |

## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### A1 Initial Lead History Event
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-003/UI-ALT-01.png)

![A1 Initial Lead History Event](../Prototypes/F04/UC-003/UI-ALT-01.png)

### A2 Unauthorized Data Access
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-003/UI-ALT-02.png)

![A2 Unauthorized Data Access](../Prototypes/F04/UC-003/UI-ALT-02.png)

### A3 Lead Record Not Found
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-003/UI-ALT-03.png)

![A3 Lead Record Not Found](../Prototypes/F04/UC-003/UI-ALT-03.png)

### A4 History Retrieval Error
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F04/UC-003/UI-ALT-04.png)

![A4 History Retrieval Error](../Prototypes/F04/UC-003/UI-ALT-04.png)

