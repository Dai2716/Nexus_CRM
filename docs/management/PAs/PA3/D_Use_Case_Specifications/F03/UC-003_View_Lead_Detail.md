# F03/UC-003 — View Lead Detail
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

**Module:** Lead Management
**Actors:** Counselor, Manager
**Source:** [Feature specification](../../../../../../src/specs/006-pa3-lead-management/spec.md)
**Date:** 2026-11-05
**Related functional requirements:** FR-004, FR-008, FR-017

---


#### 1. Use-Case Name
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

View Lead Detail

### 1.1 Brief Description
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case describes how an authorized user views the complete information of a single lead record, including full unmasked contact details, learning needs, counselor assignment, current pipeline stage, and creation metadata.

#### 2. Flow of Events
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.1 Basic Flow
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The use case begins when the user clicks on a lead's name in the Lead List (F03/UC-002) or navigates directly to the lead's URL (`/leads/:id`).
2. The system verifies that the requesting user has permission to access this lead:
   - Counselors may view leads currently assigned to them. A Counselor who previously owned a transferred Lead may still view its record in read-only mode, but cannot access its tasks or appointments.
   - Managers may view leads assigned to their team and any unassigned lead in the organization. For an unassigned lead, the Manager may view the record and use the assignment action; other changes remain unavailable until the lead is assigned.
3. The system retrieves and renders the complete lead profile:
   - **Header Section:** Full Name, Current Stage Badge, Action Buttons
   - **Contact Information:** Unmasked Phone Number, Email Address
   - **Admissions Context:** Lead Source, Courses of Interest, Detailed Learning Needs, Internal Notes
   - **Assignment Details:** Assigned Counselor Name, Assigned Team Name
   - **Audit Metadata:** Created By, Created At, Last Updated At
4. A former Counselor with read-only access sees the Lead details and history but no mutation actions. Other action buttons are displayed based on user permissions:
   - **[Edit]** (Counselor & Manager) — initiates F03/UC-004
   - **[Update Stage]** (Counselor & Manager) — initiates F04/UC-001
   - **[Archive]** (Manager only) — initiates F03/UC-006
5. The use case ends when the user navigates away.

### 2.2 Alternative Flows
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.2.1 Lead Not Found (Step 2)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. At Step 2, if the requested lead ID does not exist in the database:
2. The system renders a 404 page: *"Lead not found or has been removed."*
3. A return button is provided: **[← Back to Lead List]**.
4. The use case ends.

### 2.2.2 Access Denied (Step 2)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. At Step 2, if a Counselor attempts to open a lead assigned to another counselor:
2. The system returns the same non-disclosing 404 outcome used for inaccessible records; it does not reveal the Lead or its history.
3. The use case ends.

### 2.2.3 Session expired or detail retrieval fails
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

If the session expires, deny protected details and request sign-in. If retrieval fails, show a safe Retry message without disclosing protected data or presenting a partial profile as complete.

#### 3. Special Requirements
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Contact information (phone, email) must be fully visible and click-to-call / click-to-email enabled for authorized staff.
- Page rendering must complete within 1 second under normal network conditions.

#### 4. Preconditions
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 4.1 User is Authenticated
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The user must be logged in with an active account.

### 4.2 Lead Exists
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The target lead record must exist in the database and belong to the user's organization.

#### 5. Postconditions
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 5.1 Lead Information Rendered
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The full details of the lead are successfully displayed to the user.

#### 6. Extension Points
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

None.

#### 7. Prototype Screens
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Screen 1 — Lead Detail Page
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
![Screen 1 — Lead Detail Page](../Prototypes/F03/UC-003/UI-01_Lead-Detail.png)

---

#### Prototype Screens
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen | PNG preview |
|---|---|
| UI-01 | [Open PNG](../Prototypes/F03/UC-003/UI-01_Lead-Detail.png) |








## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### 2.2.1 Lead Not Found (Step 2)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-003/UI-ALT-01.svg)

![2.2.1 Lead Not Found (Step 2)](../Prototypes/F03/UC-003/UI-ALT-01.png)

### 2.2.2 Access Denied (Step 2)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-003/UI-ALT-02.svg)

![2.2.2 Access Denied (Step 2)](../Prototypes/F03/UC-003/UI-ALT-02.png)


### 2.2.3 Session expired or detail retrieval fails
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-003/UI-ALT-03.svg)

![2.2.3 Session expired or detail retrieval fails](../Prototypes/F03/UC-003/UI-ALT-03.png)
