# UC-LM-03 — View Lead Detail

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

**Module:** Lead Management
**Actors:** Counselor, Manager
**Source:** [Feature specification](../../../../../../src/specs/006-pa3-lead-management/spec.md)
**Date:** 2026-11-05
**Related functional requirements:** FR-004, FR-008, FR-017

---


#### 1. Use-Case Name

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

View Lead Detail

### 1.1 Brief Description

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

This use case describes how an authorized user views the complete information of a single lead record, including full unmasked contact details, learning needs, counselor assignment, current pipeline stage, and creation metadata.

#### 2. Flow of Events

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 2.1 Basic Flow

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. The use case begins when the user clicks on a lead's name in the Lead List (UC-LM-02) or navigates directly to the lead's URL (`/leads/:id`).
2. The system verifies that the requesting user has permission to access this lead:
   - Counselors may only view leads assigned to themselves.
   - Managers may view any lead assigned to their team.
3. The system retrieves and renders the complete lead profile:
   - **Header Section:** Full Name, Current Stage Badge, Action Buttons
   - **Contact Information:** Unmasked Phone Number, Email Address
   - **Admissions Context:** Lead Source, Courses of Interest, Detailed Learning Needs, Internal Notes
   - **Assignment Details:** Assigned Counselor Name, Assigned Team Name
   - **Audit Metadata:** Created By, Created At, Last Updated At
4. Action buttons are displayed based on user permissions:
   - **[Edit]** (Counselor & Manager) — initiates UC-LM-04
   - **[Update Stage]** (Counselor & Manager) — initiates F04/UC-001
   - **[Archive]** (Manager only) — initiates UC-LM-06
5. The use case ends when the user navigates away.

### 2.2 Alternative Flows

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 2.2.1 Lead Not Found (Step 2)

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. At Step 2, if the requested lead ID does not exist in the database:
2. The system renders a 404 page: *"Lead not found or has been removed."*
3. A return button is provided: **[← Back to Lead List]**.
4. The use case ends.

### 2.2.2 Access Denied (Step 2)

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

1. At Step 2, if a Counselor attempts to open a lead assigned to another counselor:
2. The system denies access with a 403 Forbidden message: *"You do not have permission to access this lead."*
3. The use case ends.

#### 3. Special Requirements

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

- Contact information (phone, email) must be fully visible and click-to-call / click-to-email enabled for authorized staff.
- Page rendering must complete within 1 second under normal network conditions.

#### 4. Preconditions

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 4.1 User is Authenticated

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

The user must be logged in with an active account.

### 4.2 Lead Exists

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

The target lead record must exist in the database and belong to the user's organization.

#### 5. Postconditions

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### 5.1 Lead Information Rendered

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

The full details of the lead are successfully displayed to the user.

#### 6. Extension Points

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

None.

#### 7. Prototype Screens

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

### Screen 1 — Lead Detail Page

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained
![Screen 1 — Lead Detail Page](../Prototypes/F03/UC-003/UI-01_Lead-Detail.png)

---

#### Prototype Screens

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

| Screen | PNG preview | PNG preview source |
|---|---|
| UI-01 | [Open PNG](../Prototypes/F03/UC-003/UI-01_Lead-Detail.png) |







