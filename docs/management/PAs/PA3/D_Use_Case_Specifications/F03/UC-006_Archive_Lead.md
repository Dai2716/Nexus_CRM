# UC-LM-06 — Archive Lead

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

**Module:** Lead Management
**Actors:** Counselor, Manager
**Source:** [Feature specification](../../../../../../src/specs/006-pa3-lead-management/spec.md)
**Date:** 2026-11-05
**Related functional requirements:** FR-004, FR-012, FR-016, FR-017

---


#### 1. Use-Case Name

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

Archive Lead

### 1.1 Brief Description

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

This use case describes how a Manager soft-deletes (archives) an obsolete, spam, or invalid lead record. Archived leads are removed from standard list and search queries while maintaining referential integrity in the database. Leads with stage "Enrolled" cannot be archived.

#### 2. Flow of Events

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 2.1 Basic Flow

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. The use case begins when a Manager views a lead's detail page (UC-LM-03) and clicks **"Archive"**.
2. The system confirms the user holds the **Manager** role.
3. The system verifies that the lead's stage is not `Enrolled`.
4. The system presents a confirmation modal: *"Are you sure you want to archive [Lead Name]? This lead will be hidden from active lists."*
5. The Manager clicks **"Confirm Archive"**.
6. The system executes a soft-delete: sets `is_archived = true` and updates `updated_at`.
7. The system redirects the Manager back to the Lead List page (UC-LM-02).
8. The system displays a success toast: *"Lead archived successfully."*
9. The use case ends.

### 2.2 Alternative Flows

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 2.2.1 Counselor Attempts Archive (Step 1)

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. If the current user is a Counselor:
2. The "Archive" button is not rendered on the user interface.
3. If an archive API call is sent directly, the backend responds with a 403 Forbidden status.
4. The use case ends.

### 2.2.2 Lead is Enrolled (Step 3)

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. At Step 3, if the lead's current stage is `Enrolled`:
2. The archive action is rejected: *"Enrolled leads represent official student relationships and cannot be archived."*
3. The use case ends without modifying the record.

### 2.2.3 Manager Cancels Archive (Step 5)

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. At Step 5, if the Manager clicks "Cancel" in the confirmation modal:
2. The modal dismisses without modifying database state.
3. The user remains on the Lead Detail page.
4. The use case ends.

#### 3. Special Requirements

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

- Hard deletions (`DELETE FROM leads`) are strictly prohibited by system governance; all deletions are soft-deletes via `is_archived = true`.
- Archived records remain accessible for compliance and historical reporting via specialized administrative views.

#### 4. Preconditions

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 4.1 User is a Manager

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

The authenticated user must have role `Manager`.

### 4.2 Lead is Not Enrolled

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

The target lead must not have stage `Enrolled`.

#### 5. Postconditions

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 5.1 Lead Soft-Deleted

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

The lead has `is_archived = true` and is filtered out of active lead queries.

#### 6. Extension Points

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

None.

#### 7. Prototype Screens

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### Screen 1 — Archive Confirmation Dialog

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained
![Screen 1 — Archive Confirmation Dialog](../Prototypes/F03/UC-006/UI-01_Archive-Lead-Confirmation.png)

---

#### Prototype Screens

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

| Screen | PNG preview | PNG preview source |
|---|---|
| UI-01 | [Open PNG](../Prototypes/F03/UC-006/UI-01_Archive-Lead-Confirmation.png) |







