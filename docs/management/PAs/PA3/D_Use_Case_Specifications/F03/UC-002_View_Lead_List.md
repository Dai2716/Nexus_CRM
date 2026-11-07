# F03/UC-002 — View Lead List
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

**Module:** Lead Management
**Actors:** Counselor, Manager
**Source:** [Feature specification](../../../../../../src/specs/006-pa3-lead-management/spec.md)
**Date:** 2026-11-05
**Related functional requirements:** FR-004, FR-005, FR-006, FR-017

---


#### 1. Use-Case Name
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

View Lead List

### 1.1 Brief Description
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case describes how a Counselor or Manager views, searches, and filters the list of lead records. Counselors see only leads assigned to them. Managers see leads assigned within their own team and all unassigned leads in the organization; unassigned leads are available to every Manager for viewing and assignment.

#### 2. Flow of Events
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.1 Basic Flow
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The use case begins when the authenticated user navigates to the **Lead Management** section from the main navigation menu.
2. The system retrieves and displays a paginated list of leads scoped to the user's access level:
   - **Counselor:** only leads assigned to themselves (`assigned_to = current_user_id`).
   - **Manager:** leads owned by a Counselor on their team, plus unassigned leads (`owner_id IS NULL`) across the organization. Other Managers' team-owned leads are not included.
3. Each row in the table displays:
   - Full Name
   - Contact Info (Phone / Email, with privacy masking applied)
   - Current Stage (color-coded badge)
   - Assigned Counselor
   - Lead Source
   - Creation Date
4. Results are sorted by Creation Date (`created_at DESC`) by default.
5. The list displays 20 leads per page, with standard pagination controls (`Previous`, `Page Number`, `Next`).
6. The use case ends when the user navigates away or clicks on a lead to view its details.

### 2.2 Alternative Flows
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.2.1 Search by Keyword (Step 2)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The user types a query string (minimum 2 characters) in the search input box.
2. The system filters leads in real-time (using a 300 ms debounce) matching Full Name, Phone, or Email (case-insensitive partial match).
3. The table and pagination controls update to reflect the search results.
4. If no records match, the system displays: *"No leads found matching your search."*
5. The use case returns to Step 3.

### 2.2.2 Filter by Stage (Step 2)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The user selects a stage filter value (`New`, `Contacted`, `Consulting`, `Trial`, `Enrolled`, `Lost`, or `All`).
2. The system refreshes the list to show only leads in the selected stage.
3. The use case returns to Step 3.

### 2.2.3 Filter by Counselor — Manager Only (Step 2)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. A Manager selects a specific counselor from the "Assigned Counselor" dropdown filter.
2. The system refreshes the list to show only leads assigned to that specific team member.
3. If a Counselor views the page, this filter control is hidden or disabled.
4. The use case returns to Step 3.

### 2.2.4 Filter by Assignment Status — Manager Only (Step 2)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The Manager selects **Unassigned** in the assignment-status filter.
2. The system shows unassigned leads within the Manager's access scope across the organization.
3. Counselors do not see this filter.
4. The Manager may open a result or assign it through F03/UC-008.
5. The use case returns to Step 3.

### 2.2.5 Filter by Date Range (Step 2)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The user specifies a Start Date and/or End Date in the date picker.
2. The system refreshes the list to include only leads created within the inclusive date interval.
3. The use case returns to Step 3.

### 2.2.6 Filter by Lead Source (Step 2)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The user selects one or more lead sources from the source filter.
2. The system combines the source selection with any keyword, stage, counselor, and date criteria and returns only accessible active leads matching all selected filters.
3. The user may clear the source filter to restore all sources within the current access scope.
4. The use case returns to Step 3.

### 2.2.7 Empty Lead State (Step 2)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. If no leads exist within the user's scope, the system renders an empty state illustration with the message: *"No leads available. Click 'Create New Lead' to add your first prospective student."*
2. A direct action button **[+ Create New Lead]** is provided, linking to F03/UC-001.

### 2.2.8 Invalid filter or pagination values
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Reject unsupported stage/source, malformed date range, invalid page or page size, or a Counselor-only request for Manager filters. Highlight the invalid input and return no widened-scope results.

### 2.2.9 Session or list scope changed
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before returning results, recheck the active session and organization/team scope. Deny expired or deactivated sessions and reload only the current authorized scope after sign-in.

### 2.2.10 Lead list retrieval fails
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

If list retrieval fails, show a retryable error rather than presenting missing data as an empty successful result. No record is changed.

#### 3. Special Requirements
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The table must load within 2 seconds for datasets up to 1,000 active leads.
- Keyword, stage, counselor and assignment-status filters (Manager only where applicable), creation date range, and source filters operate together using AND semantics, and never broaden the user's access scope.
- Contact numbers in the list view should be partially masked for privacy (e.g., `0901***567`), with full visibility reserved for the detail view.

#### 4. Preconditions
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 4.1 User is Authenticated
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The user must be logged in with an active Counselor or Manager account.

#### 5. Postconditions
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 5.1 Lead List Rendered
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The filtered, scoped, and paginated lead list is rendered on the screen.

#### 6. Extension Points
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

None.

#### 7. Prototype Screens
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Screen 1 — Lead List (default view)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
![Screen 1 — Lead List (default view)](../Prototypes/F03/UC-002/UI-01_Lead-List.png)

---

#### Prototype Screens
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen | PNG preview |
|---|---|
| UI-01 | [Open PNG](../Prototypes/F03/UC-002/UI-01_Lead-List.png) |









## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### 2.2.1 Search by Keyword (Step 2)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-002/UI-ALT-01.svg)

![2.2.1 Search by Keyword (Step 2)](../Prototypes/F03/UC-002/UI-ALT-01.png)

### 2.2.2 Filter by Stage (Step 2)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-002/UI-ALT-02.svg)

![2.2.2 Filter by Stage (Step 2)](../Prototypes/F03/UC-002/UI-ALT-02.png)

### 2.2.3 Filter by Counselor — Manager Only (Step 2)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-002/UI-ALT-03.svg)

![2.2.3 Filter by Counselor — Manager Only (Step 2)](../Prototypes/F03/UC-002/UI-ALT-03.png)

### 2.2.4 Filter by Assignment Status — Manager Only (Step 2)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-002/UI-ALT-04.svg)

![2.2.4 Filter by Assignment Status — Manager Only (Step 2)](../Prototypes/F03/UC-002/UI-ALT-04.png)

### 2.2.5 Filter by Date Range (Step 2)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-002/UI-ALT-05.svg)

![2.2.5 Filter by Date Range (Step 2)](../Prototypes/F03/UC-002/UI-ALT-05.png)

### 2.2.6 Filter by Lead Source (Step 2)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-002/UI-ALT-06.svg)

![2.2.6 Filter by Lead Source (Step 2)](../Prototypes/F03/UC-002/UI-ALT-06.png)

### 2.2.7 Empty Lead State (Step 2)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-002/UI-ALT-07.svg)

![2.2.7 Empty Lead State (Step 2)](../Prototypes/F03/UC-002/UI-ALT-07.png)


### 2.2.8 Invalid filter or pagination values
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-002/UI-ALT-08.svg)

![2.2.8 Invalid filter or pagination values](../Prototypes/F03/UC-002/UI-ALT-08.png)

### 2.2.9 Session or list scope changed
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-002/UI-ALT-09.svg)

![2.2.9 Session or list scope changed](../Prototypes/F03/UC-002/UI-ALT-09.png)

### 2.2.10 Lead list retrieval fails
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-002/UI-ALT-10.svg)

![2.2.10 Lead list retrieval fails](../Prototypes/F03/UC-002/UI-ALT-10.png)
