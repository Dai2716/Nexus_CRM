# F03/UC-001 — Create Lead
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

**Module:** Lead Management
**Actors:** Counselor, Manager
**Source:** [Feature specification](../../../../../../src/specs/006-pa3-lead-management/spec.md)
**Date:** 2026-11-05
**Related functional requirements:** FR-001, FR-002, FR-003, FR-004, FR-011, FR-016, FR-017

---


#### 1. Use-Case Name
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Create Lead

### 1.1 Brief Description
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case describes how a Counselor or Manager creates a new lead record in the system by filling out a standardized form with the prospective student's contact information and learning needs. The system validates the data, checks for potential duplicates, and stores the lead with an initial pipeline stage of "New." A Counselor-created Lead is automatically owned by that Counselor; a Manager-created Lead is initially unassigned and is assigned separately through F03/UC-008. This form does not provide an owner selector. CSV/XLSX bulk import is excluded from product scope.

#### 2. Flow of Events
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.1 Basic Flow
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The use case begins when the authenticated user clicks the **"Create New Lead"** button on the Lead Management page.
2. The system displays the Create Lead form with the following fields:
   - **Full Name** *(required)*
   - **Phone Number** *(required if no email)*
   - **Email Address** *(required if no phone)*
   - **Lead Source** *(required, enum: Walk-in / Referral / Facebook / Website / Phone Call / Other)*
   - **Courses of Interest** *(optional, multi-select)*
   - **Learning Needs** *(optional, free text)*
   - **Notes** *(optional, free text)*
3. The user fills in the form fields and clicks **"Submit"**.
4. The system validates the input:
   - Full Name must be non-empty after trimming.
   - At least one of Phone or Email must be provided.
   - If a phone number is provided, it is normalized to Vietnamese E.164 format (`+84XXXXXXXXX`).
   - If an email is provided, it is lowercased and trimmed.
   - Lead Source must be one of the allowed values.
5. The system checks for duplicate leads by comparing normalized learner and guardian phone/email values against all leads in the same organization, including archived leads.
6. If no duplicates are found, the system creates the lead record in the database with:
   - `stage = 'New'`
   - `owner_id` = the current authenticated user ID when the creator is a Counselor; `NULL` when the creator is a Manager. The server derives this value from the authenticated role and rejects attempts to select or override an owner in this form. A Manager-created Lead enters the organization's unassigned queue for separate assignment through F03/UC-008.
   - `created_by` = current authenticated user ID
   - `created_at` = current timestamp
7. In the same transaction, the system records an initial stage-history event with `from_stage = NULL` and `to_stage = 'new'`.
8. The system redirects the user to the Lead Detail page of the newly created lead.
9. The system displays a success toast notification: *"Lead created successfully."*
10. The use case ends.

### 2.2 Alternative Flows
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.2.1 Missing Required Fields (Step 4)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. At Step 4, if Full Name is empty or both Phone and Email are absent:
2. The system highlights the missing fields with inline error messages (*"Full name is required"*, *"At least one contact method (phone or email) is required"*).
3. The form is not submitted; the user's input is preserved.
4. The use case returns to Step 3.

### 2.2.2 Invalid Phone Format (Step 4)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. At Step 4, if the provided phone number does not match a valid Vietnamese phone format:
2. The system displays an inline error: *"Invalid phone number format. Please provide a valid 10-digit Vietnamese phone number."*
3. The form is not submitted.
4. The use case returns to Step 3.

### 2.2.3 Duplicate Lead Detected (Step 5)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. At Step 5, if the system finds one or more existing leads with the same phone or email:
2. The system displays a privacy-safe warning dialog: *"A lead with matching learner contact information may already exist. Do you want to continue?"* The warning does not reveal a matching lead's identity or contact details, whether that lead is outside the user's access scope or otherwise.
3. If the match is a shared guardian contact rather than a learner contact, the system treats it as a warning, does not identify it as a duplicate learner, and does not reveal another lead's identity or contact details.
4. **Sub-flow A — User confirms:** The user clicks **"Create Anyway"**. The system proceeds to Step 6.
5. **Sub-flow B — User cancels:** The user clicks **"Cancel"**. The system closes the dialog and returns the user to the form with their data intact. The use case returns to Step 3.

### 2.2.4 Server Error (Step 6)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. At Step 6, if the system encounters an internal database or network error while saving the lead:
2. The system displays an error alert: *"An error occurred while creating the lead. Please try again."*
3. The form remains open with the user's data preserved.
4. The use case returns to Step 3.

### 2.2.5 Invalid email source or course input
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

At validation step 4, reject an invalid email, unsupported source, or unavailable course identifier. Show a field-level error, retain entered values, and return to the form without creating a Lead.

### 2.2.6 Session or creation permission changed
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before committing, recheck the active session and authenticated role. Reject an expired or deactivated session or an attempt to override owner_id. No Lead, initial history, or audit event is saved. Reauthenticate before retrying.

#### 3. Special Requirements
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Phone numbers must be stored in normalized E.164 format (`+84XXXXXXXXX`) for consistent duplicate detection across the database.
- **Creation ownership:** The server sets the authenticated Counselor as owner for Counselor creation and leaves Manager-created Leads unassigned. Explicit assignment or reassignment is a separate Manager-only action under F03/UC-008; clients cannot override the initial owner through Create Lead.
- Duplicate checking warns the user and requires explicit confirmation before a potential duplicate can be created.
- A duplicate warning must not disclose an inaccessible lead’s existence, identity, or contact details.
- A shared guardian phone/email match is a warning only; it must not classify the guardian as a duplicate learner.
- The system must respond to form submission within 2 seconds under normal operational load.

#### 4. Preconditions
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 4.1 User is Authenticated
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The user must be logged in to the system with an active Counselor or Manager account.

### 4.2 System is Operational
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The backend API and database must be reachable.

#### 5. Postconditions
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 5.1 Lead Record Created
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

A new lead record exists in the database with stage `New`, the submitting user recorded as `created_by`, and an initial stage history entry recorded. If the creator is a Counselor, `owner_id` is that Counselor's ID and the creator can access the new Lead. If the creator is a Manager, `owner_id` is `NULL` and the Lead is available in the unassigned queue for separate assignment through F03/UC-008. The Manager can view the unassigned Lead and initiate assignment; other mutations remain unavailable until assignment.

### 5.2 User Navigated to Detail Page
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The user is redirected to the Lead Detail page for the newly created lead.

#### 6. Extension Points
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 Duplicate Check
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

After Step 4 validation passes, the system performs duplicate detection (Alternative Flow 2.2.3) before committing the record.

#### 7. Prototype Screens
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Screen 1 — Create Lead Form
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
![Screen 1 — Create Lead Form](../Prototypes/F03/UC-001/UI-01_Lead-Creation-Form.png)

### Screen 2 — Validation Error State
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
![Screen 2 — Validation Error State](../Prototypes/F03/UC-001/UI-02_Lead-Validation-Errors.png)

### Screen 3 — Duplicate Warning Dialog
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
![Screen 3 — Duplicate Warning Dialog](../Prototypes/F03/UC-001/UI-03_Potential-Duplicate-Lead.png)

---

#### Prototype Screens
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen | PNG preview |
|---|---|
| UI-01 | [Open PNG](../Prototypes/F03/UC-001/UI-01_Lead-Creation-Form.png) |
| UI-02 | [Open PNG](../Prototypes/F03/UC-001/UI-02_Lead-Validation-Errors.png) |
| UI-03 | [Open PNG](../Prototypes/F03/UC-001/UI-03_Potential-Duplicate-Lead.png) |










## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### 2.2.1 Missing Required Fields (Step 4)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-001/UI-ALT-01.svg)

![2.2.1 Missing Required Fields (Step 4)](../Prototypes/F03/UC-001/UI-ALT-01.png)

### 2.2.2 Invalid Phone Format (Step 4)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-001/UI-ALT-02.svg)

![2.2.2 Invalid Phone Format (Step 4)](../Prototypes/F03/UC-001/UI-ALT-02.png)

### 2.2.3 Duplicate Lead Detected (Step 5)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-001/UI-ALT-03.svg)

![2.2.3 Duplicate Lead Detected (Step 5)](../Prototypes/F03/UC-001/UI-ALT-03.png)

### 2.2.4 Server Error (Step 6)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-001/UI-ALT-04.svg)

![2.2.4 Server Error (Step 6)](../Prototypes/F03/UC-001/UI-ALT-04.png)

### 2.2.5 Invalid email source or course input
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-001/UI-ALT-05.svg)

![2.2.5 Invalid email source or course input](../Prototypes/F03/UC-001/UI-ALT-05.png)

### 2.2.6 Session or creation permission changed
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-001/UI-ALT-06.svg)

![2.2.6 Session or creation permission changed](../Prototypes/F03/UC-001/UI-ALT-06.png)

### 6.1 Duplicate Check
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-001/UI-ALT-07.svg)

![6.1 Duplicate Check](../Prototypes/F03/UC-001/UI-ALT-07.png)

### Basic flow Counselor Lead created
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-001/UI-BASIC-01.svg)

![Basic flow Counselor Lead created](../Prototypes/F03/UC-001/UI-BASIC-01.png)

### Basic flow Manager Lead created
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-001/UI-BASIC-02.svg)

![Basic flow Manager Lead created](../Prototypes/F03/UC-001/UI-BASIC-02.png)

