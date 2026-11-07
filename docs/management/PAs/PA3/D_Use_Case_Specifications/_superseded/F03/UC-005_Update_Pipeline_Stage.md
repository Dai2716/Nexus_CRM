> **Superseded duplicate:** F04/UC-001 is the single active use case for pipeline stage transitions. This file is retained for history.

# UC-LM-05 — Update Pipeline Stage

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

**Module:** Lead Management
**Actors:** Counselor, Manager
**Source:** [Feature specification](../../../../../src/specs/006-pa3-lead-management/spec.md)
**Date:** 2026-11-05

---


#### 1. Use-Case Name

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

Update Pipeline Stage

### 1.1 Brief Description

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

This use case describes how an authorized user updates a lead's pipeline stage. The system enforces strict stage transition rules (DEC-04), requires a mandatory reason when marking a lead as "Lost", restricts the "Lost → New" reopening to Managers only, and writes every change to an immutable history table.

#### 2. Flow of Events

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 2.1 Basic Flow

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. The use case begins when the user clicks **"Update Stage"** on the Lead Detail page (UC-LM-03).
2. The system renders the Stage Transition dialog displaying:
   - Current stage badge
   - Dropdown of valid next stages calculated from DEC-04:
     - From `New`: `Contacted`, `Lost`
     - From `Contacted`: `Consulting`, `Lost`
     - From `Consulting`: `Trial`, `Enrolled` (skipping trial), `Lost`
     - From `Trial`: `Enrolled`, `Lost`
3. The user selects the target stage and clicks **"Confirm"**.
4. The system validates that the transition conforms to pipeline rules.
5. In an atomic transaction, the system:
   - Inserts a record into `lead_stage_history` with `lead_id`, `from_stage`, `to_stage`, `changed_by`, `changed_at`, and the required reason when applicable.
   - Updates `leads.stage` to the target stage.
6. The system closes the dialog and refreshes the Lead Detail view.
7. The system displays a success toast: *"Pipeline stage updated to [Target Stage]."*
8. The use case ends.

### 2.2 Alternative Flows

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 2.2.1 Transition to Lost — Reason Required (Step 3)

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. At Step 3, if the user selects `Lost`:
2. The system expands the modal with a mandatory input field: *"Lost Reason *"*.
3. The user enters the reason (e.g., *"Tuition fee too high"*, *"Chose competitor"*) and clicks Confirm.
4. If the reason is empty, the system displays an inline error: *"Lost reason is required."*
5. Once valid, the system commits the stage update and stores `lost_reason` in both `leads` and `lead_stage_history`.
6. The use case proceeds to Step 6.

### 2.2.2 Reopening a Lost Lead — Manager Only (Step 2)

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. If the lead is currently in `Lost` stage:
   - For a **Counselor**: no next stage options are available. The counselor cannot reopen the lead.
   - For a **Manager**: the dropdown includes `New` (Reopen).
2. If the Manager selects `New`, the system requires a mandatory *"Reopen Reason"*.
3. The Manager enters the explanation and confirms.
4. The system logs `from_stage = 'Lost'`, `to_stage = 'New'`, saves the reason, and resets the lead to `New`.
5. The use case proceeds to Step 6.

### 2.2.3 Terminal Stage Enrolled (Step 1)

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. If the lead is already in `Enrolled` stage:
2. The "Update Stage" button is disabled with the tooltip: *"Enrolled is a terminal stage. Stage cannot be altered."*
3. The use case cannot be initiated.

### 2.2.4 Redundant Stage Submission (Step 3)

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. If the user selects the same stage the lead currently holds:
2. The system notifies the user: *"The lead is already in this stage. No update performed."*
3. No database transaction or history record is created.
4. The use case ends.

#### 3. Special Requirements

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

- Stage transitions must adhere strictly to DEC-04 rules:
  - `New → Contacted → Consulting → (Trial →) Enrolled`
  - Any pre-Enrolled stage `→ Lost`
  - `Lost → New` (Manager only)
- `Enrolled` is an irreversible terminal state.
- Stage history logs are append-only and cannot be altered or purged.

#### 4. Preconditions

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 4.1 User is Authorized

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

The user is the lead owner (Counselor) or team supervisor (Manager).

### 4.2 Lead is Not Enrolled

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

The lead's current stage must not be `Enrolled`.

#### 5. Postconditions

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 5.1 Stage Updated and Audited

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

The lead's `stage` column is updated, and an immutable log entry is added to `lead_stage_history`.

#### 6. Extension Points

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 6.1 Reason Specification

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

When transitioning to `Lost` or reopening from `Lost`, the system extends to capture a mandatory justification text before confirming.

#### 7. Prototype Screens

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### Screen 1 — Stage Update Panel

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained
![Screen 1 — Stage Update Panel](Prototypes/F03/UC-005/UI-01_Pipeline-Stage-Selection.png)

### Screen 2 — Lost Reason Input Modal

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained
![Screen 2 — Lost Reason Input Modal](Prototypes/F03/UC-005/UI-02_Lost-Stage-Reason-Required.png)

---

#### Prototype Screens

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

| Screen | Vector mockup |
|---|---|
| UI-01 | [Open PNG](Prototypes/F03/UC-005/UI-01_Pipeline-Stage-Selection.png) |
| UI-02 | [Open PNG](Prototypes/F03/UC-005/UI-02_Lost-Stage-Reason-Required.png) |








