# F03/UC-004 — Edit Lead
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

**Module:** Lead Management
**Actors:** Counselor, Manager
**Source:** [Feature specification](../../../../../../src/specs/006-pa3-lead-management/spec.md)
**Date:** 2026-11-05
**Related functional requirements:** FR-002, FR-003, FR-004, FR-009, FR-016, FR-017

---


#### 1. Use-Case Name
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Edit Lead

### 1.1 Brief Description
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case describes how an authorized user updates the information of an existing lead record. Users can modify contact details, lead source, learning needs, courses of interest, and internal notes. Stage and counselor assignment are strictly managed through separate dedicated workflows to preserve audit integrity.

#### 2. Flow of Events
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.1 Basic Flow
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The use case begins when the user clicks the **"Edit"** button on the Lead Detail page (F03/UC-003).
2. The system verifies edit permissions (Counselor owns the lead, or Manager owns the team).
3. The system renders the Edit Lead form populated with current values.
4. The user updates one or more fields and clicks **"Save Changes"**.
5. The system validates the modified input:
   - Full Name must be non-empty.
   - At least one of Phone or Email must remain.
   - Phone format must normalize to `+84XXXXXXXXX`.
6. If the phone number or email address was changed, the system normalizes it and checks all other leads in the organization, including archived leads, excluding the lead currently being edited.
7. The system updates the lead record in the database, setting `updated_at` to the current timestamp.
8. The system redirects the user back to the Lead Detail page (F03/UC-003) with updated values.
9. The system displays a success toast: *"Lead updated successfully."*
10. The use case ends.

### 2.2 Alternative Flows
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.2.1 Validation Error (Step 5)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. At Step 5, if required fields are cleared or invalid formats are submitted:
2. The system highlights the errors inline and prevents form submission.
3. The use case returns to Step 4.

### 2.2.2 Duplicate Detected on Contact Change (Step 6)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. At Step 6, if the modified phone or email matches another lead in the organization:
2. The system displays a privacy-safe warning modal: *"A lead with matching learner contact information may already exist. Do you want to proceed?"* The warning does not reveal a matching lead's identity or contact details, whether that lead is outside the user's access scope or otherwise.
3. If confirmed, the system saves the record (Step 7).
4. If cancelled, the contact fields revert to their previously saved values.

### 2.2.3 Shared Guardian Contact Match (Step 6)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. If the contact belongs to a shared guardian and matches another lead’s guardian contact, the system warns that the contact is shared but does not classify it as a duplicate learner or reveal another lead’s identity/contact details.
2. The user may explicitly confirm to save or cancel without changing the record.

### 2.2.4 No Modifications Submitted (Step 4)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. If the user clicks "Save Changes" without modifying any field:
2. The system bypasses database mutation and navigates back to F03/UC-003.
3. The use case ends.

### 2.2.5 Concurrent record or permission change
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before commit recheck the active session, writable scope, archive/stage eligibility and expected Lead version. Reject stale, inaccessible or ineligible operations without changing data; reload before retrying.

### 2.2.6 Audit or persistence failure
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Commit the Lead mutation and required audit in one transaction. On any write failure roll back the entire operation; preserve safe unsent input and show a retryable error.

### 2.2.7 User cancels the operation
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Cancel before confirmation. Save no mutation or audit event for an uncommitted change.

#### 3. Special Requirements
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Pipeline Stage (`stage`) cannot be modified in this form; stage transitions must follow F04/UC-001.
- Assigned Counselor (`assigned_to`) cannot be modified here; assignment and reassignment are Manager-only actions handled through [F03/UC-008 — Assign and Reassign Leads](UC-008_Assign_Reassign_Leads.md).
- Update operations must be atomic.
- Duplicate warnings require explicit confirmation, exclude the record being edited, and do not reveal inaccessible match identity/contact details.
- Shared guardian contact matches are warnings, not duplicate-learner matches.

#### 4. Preconditions
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 4.1 User Has Edit Permission
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The user is the assigned Counselor or a Manager of the lead's team.

### 4.2 Lead is Active
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The lead is not archived (`is_archived = false`).

#### 5. Postconditions
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 5.1 Lead Data Persisted
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The modified attributes are saved to PostgreSQL and `updated_at` is refreshed.

#### 6. Extension Points
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 Duplicate Verification on Edit
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

If contact fields change, the system conditionally invokes duplicate detection after Step 5.

#### 7. Prototype Screens
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Screen 1 — Edit Lead Form
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
![Screen 1 — Edit Lead Form](../Prototypes/F03/UC-004/UI-01_Edit-Lead-Form.png)

---

#### Prototype Screens
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen | PNG preview |
|---|---|
| UI-01 | [Open PNG](../Prototypes/F03/UC-004/UI-01_Edit-Lead-Form.png) |









## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### 2.2.1 Validation Error (Step 5)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-004/UI-ALT-01.svg)

![2.2.1 Validation Error (Step 5)](../Prototypes/F03/UC-004/UI-ALT-01.png)

### 2.2.2 Duplicate Detected on Contact Change (Step 6)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-004/UI-ALT-02.svg)

![2.2.2 Duplicate Detected on Contact Change (Step 6)](../Prototypes/F03/UC-004/UI-ALT-02.png)

### 2.2.3 Shared Guardian Contact Match (Step 6)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-004/UI-ALT-03.svg)

![2.2.3 Shared Guardian Contact Match (Step 6)](../Prototypes/F03/UC-004/UI-ALT-03.png)

### 2.2.4 No Modifications Submitted (Step 4)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-004/UI-ALT-04.svg)

![2.2.4 No Modifications Submitted (Step 4)](../Prototypes/F03/UC-004/UI-ALT-04.png)

### 2.2.5 Concurrent record or permission change
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-004/UI-ALT-05.svg)

![2.2.5 Concurrent record or permission change](../Prototypes/F03/UC-004/UI-ALT-05.png)

### 2.2.6 Audit or persistence failure
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-004/UI-ALT-06.svg)

![2.2.6 Audit or persistence failure](../Prototypes/F03/UC-004/UI-ALT-06.png)

### 2.2.7 User cancels the operation
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-004/UI-ALT-07.svg)

![2.2.7 User cancels the operation](../Prototypes/F03/UC-004/UI-ALT-07.png)

### 6.1 Duplicate Verification on Edit
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-004/UI-ALT-08.svg)

![6.1 Duplicate Verification on Edit](../Prototypes/F03/UC-004/UI-ALT-08.png)

### Basic flow Lead update saved
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-004/UI-BASIC-01.svg)

![Basic flow Lead update saved](../Prototypes/F03/UC-004/UI-BASIC-01.png)

