# UC-LM-04 — Edit Lead

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

**Module:** Lead Management
**Actors:** Counselor, Manager
**Source:** [Feature specification](../../../../../../src/specs/006-pa3-lead-management/spec.md)
**Date:** 2026-11-05
**Related functional requirements:** FR-002, FR-003, FR-004, FR-009, FR-016, FR-017

---


#### 1. Use-Case Name

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

Edit Lead

### 1.1 Brief Description

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

This use case describes how an authorized user updates the information of an existing lead record. Users can modify contact details, lead source, learning needs, courses of interest, and internal notes. Stage and counselor assignment are strictly managed through separate dedicated workflows to preserve audit integrity.

#### 2. Flow of Events

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 2.1 Basic Flow

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. The use case begins when the user clicks the **"Edit"** button on the Lead Detail page (UC-LM-03).
2. The system verifies edit permissions (Counselor owns the lead, or Manager owns the team).
3. The system renders the Edit Lead form populated with current values.
4. The user updates one or more fields and clicks **"Save Changes"**.
5. The system validates the modified input:
   - Full Name must be non-empty.
   - At least one of Phone or Email must remain.
   - Phone format must normalize to `+84XXXXXXXXX`.
6. If the phone number or email address was changed, the system normalizes it and checks all other leads in the organization, including archived leads, excluding the lead currently being edited.
7. The system updates the lead record in the database, setting `updated_at` to the current timestamp.
8. The system redirects the user back to the Lead Detail page (UC-LM-03) with updated values.
9. The system displays a success toast: *"Lead updated successfully."*
10. The use case ends.

### 2.2 Alternative Flows

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 2.2.1 Validation Error (Step 5)

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. At Step 5, if required fields are cleared or invalid formats are submitted:
2. The system highlights the errors inline and prevents form submission.
3. The use case returns to Step 4.

### 2.2.2 Duplicate Detected on Contact Change (Step 6)

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. At Step 6, if the modified phone or email matches another lead in the organization:
2. The system displays a privacy-safe warning modal: *"A lead with matching learner contact information may already exist. Do you want to proceed?"* The warning does not reveal a matching lead's identity or contact details, whether that lead is outside the user's access scope or otherwise.
3. If confirmed, the system saves the record (Step 7).
4. If cancelled, the contact fields revert to their previously saved values.

### 2.2.3 Shared Guardian Contact Match (Step 6)

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. If the contact belongs to a shared guardian and matches another lead’s guardian contact, the system warns that the contact is shared but does not classify it as a duplicate learner or reveal another lead’s identity/contact details.
2. The user may explicitly confirm to save or cancel without changing the record.

### 2.2.4 No Modifications Submitted (Step 4)

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. If the user clicks "Save Changes" without modifying any field:
2. The system bypasses database mutation and navigates back to UC-LM-03.
3. The use case ends.

#### 3. Special Requirements

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

- Pipeline Stage (`stage`) cannot be modified in this form; stage transitions must follow F04/UC-001.
- Assigned Counselor (`assigned_to`) cannot be modified here; re-assignment is reserved for team management.
- Update operations must be atomic.
- Duplicate warnings require explicit confirmation, exclude the record being edited, and do not reveal inaccessible match identity/contact details.
- Shared guardian contact matches are warnings, not duplicate-learner matches.

#### 4. Preconditions

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 4.1 User Has Edit Permission

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

The user is the assigned Counselor or a Manager of the lead's team.

### 4.2 Lead is Active

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

The lead is not archived (`is_archived = false`).

#### 5. Postconditions

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 5.1 Lead Data Persisted

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

The modified attributes are saved to PostgreSQL and `updated_at` is refreshed.

#### 6. Extension Points

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 6.1 Duplicate Verification on Edit

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

If contact fields change, the system conditionally invokes duplicate detection after Step 5.

#### 7. Prototype Screens

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### Screen 1 — Edit Lead Form

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained
![Screen 1 — Edit Lead Form](../Prototypes/F03/UC-004/UI-01_Edit-Lead-Form.png)

---

#### Prototype Screens

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

| Screen | PNG preview | PNG preview source |
|---|---|
| UI-01 | [Open PNG](../Prototypes/F03/UC-004/UI-01_Edit-Lead-Form.png) |








