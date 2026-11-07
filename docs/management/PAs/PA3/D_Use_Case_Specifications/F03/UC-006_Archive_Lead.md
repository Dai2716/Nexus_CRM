# F03/UC-006 — Archive Lead
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

**Module:** Lead Management
**Actors:** Counselor, Manager
**Source:** [Feature specification](../../../../../../src/specs/006-pa3-lead-management/spec.md)
**Date:** 2026-11-05
**Related functional requirements:** FR-004, FR-012, FR-016, FR-017

---


#### 1. Use-Case Name
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Archive Lead

### 1.1 Brief Description
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case describes how a Manager soft-deletes (archives) an obsolete, spam, or invalid lead record. Archived leads are removed from standard list and search queries while maintaining referential integrity in the database. Leads with stage "Enrolled" cannot be archived.

#### 2. Flow of Events
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.1 Basic Flow
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The use case begins when a Manager views a lead's detail page (F03/UC-003) and clicks **"Archive"**.
2. The system confirms the user holds the **Manager** role.
3. The system verifies that the lead's stage is not `Enrolled`.
4. The system presents a confirmation modal: *"Are you sure you want to archive [Lead Name]? This lead will be hidden from active lists."*
5. The Manager clicks **"Confirm Archive"**.
6. The system executes a soft-delete: sets `is_archived = true` and updates `updated_at`.
7. The system redirects the Manager back to the Lead List page (F03/UC-002).
8. The system displays a success toast: *"Lead archived successfully."*
9. The use case ends.

### 2.2 Alternative Flows
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.2.1 Counselor Attempts Archive (Step 1)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. If the current user is a Counselor:
2. The "Archive" button is not rendered on the user interface.
3. If an archive API call is sent directly, the backend responds with a 403 Forbidden status.
4. The use case ends.

### 2.2.2 Lead is Enrolled (Step 3)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. At Step 3, if the lead's current stage is `Enrolled`:
2. The archive action is rejected: *"Enrolled leads represent official student relationships and cannot be archived."*
3. The use case ends without modifying the record.

### 2.2.3 Manager Cancels Archive (Step 5)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. At Step 5, if the Manager clicks "Cancel" in the confirmation modal:
2. The modal dismisses without modifying database state.
3. The user remains on the Lead Detail page.
4. The use case ends.

### 2.2.4 Concurrent record or permission change
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before commit recheck the active session, writable scope, archive/stage eligibility and expected Lead version. Reject stale, inaccessible or ineligible operations without changing data; reload before retrying.

### 2.2.5 Audit or persistence failure
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Commit the Lead mutation and required audit in one transaction. On any write failure roll back the entire operation; preserve safe unsent input and show a retryable error.

### 2.2.6 User cancels the operation
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Cancel before confirmation. Save no mutation or audit event for an uncommitted change.

#### 3. Special Requirements
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Hard deletions (`DELETE FROM leads`) are strictly prohibited by system governance; all deletions are soft-deletes via `is_archived = true`.
- Archived records remain retained for compliance and historical reporting; they are not available through active Lead views.

#### 4. Preconditions
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 4.1 User is a Manager
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The authenticated user must have role `Manager`.

### 4.2 Lead is Not Enrolled
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The target lead must not have stage `Enrolled`.

#### 5. Postconditions
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 5.1 Lead Soft-Deleted
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The lead has `is_archived = true` and is filtered out of active lead queries.

#### 6. Extension Points
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

None.

#### 7. Prototype Screens
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Screen 1 — Archive Confirmation Dialog
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
![Screen 1 — Archive Confirmation Dialog](../Prototypes/F03/UC-006/UI-01_Archive-Lead-Confirmation.png)

---

#### Prototype Screens
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen | PNG preview |
|---|---|
| UI-01 | [Open PNG](../Prototypes/F03/UC-006/UI-01_Archive-Lead-Confirmation.png) |








## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### 2.2.1 Counselor Attempts Archive (Step 1)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-006/UI-ALT-01.svg)

![2.2.1 Counselor Attempts Archive (Step 1)](../Prototypes/F03/UC-006/UI-ALT-01.png)

### 2.2.2 Lead is Enrolled (Step 3)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-006/UI-ALT-02.svg)

![2.2.2 Lead is Enrolled (Step 3)](../Prototypes/F03/UC-006/UI-ALT-02.png)

### 2.2.3 Manager Cancels Archive (Step 5)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-006/UI-ALT-03.svg)

![2.2.3 Manager Cancels Archive (Step 5)](../Prototypes/F03/UC-006/UI-ALT-03.png)

### 2.2.4 Concurrent record or permission change
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-006/UI-ALT-04.svg)

![2.2.4 Concurrent record or permission change](../Prototypes/F03/UC-006/UI-ALT-04.png)

### 2.2.5 Audit or persistence failure
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-006/UI-ALT-05.svg)

![2.2.5 Audit or persistence failure](../Prototypes/F03/UC-006/UI-ALT-05.png)

### 2.2.6 User cancels the operation
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-006/UI-ALT-06.svg)

![2.2.6 User cancels the operation](../Prototypes/F03/UC-006/UI-ALT-06.png)

