# F03/UC-007 — Quick Search Lead
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

**Module:** Lead Management
**Actors:** Counselor, Manager
**Source:** [Feature specification](../../../../../../src/specs/006-pa3-lead-management/spec.md)
**Date:** 2026-11-05
**Related functional requirements:** FR-004, FR-007, FR-017

---


#### 1. Use-Case Name
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Quick Search Lead

### 1.1 Brief Description
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case describes how any authenticated user quickly locates a lead from anywhere in the application via the global navigation header search bar. The system delivers instant matching results with auto-complete debouncing, strictly adhering to role-based data scoping.

#### 2. Flow of Events
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.1 Basic Flow
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The use case begins when the user clicks the **global search input** in the top navigation bar.
2. The user types a query string containing at least 2 characters.
3. After a 300 ms debounce pause, the system queries for leads whose Full Name, Phone, or Email matches the input (case-insensitive partial match).
4. The system applies access scoping:
   - Counselor receives results only from their assigned leads.
   - Manager receives results from leads owned by Counselors on their team and all unassigned leads in the organization. Results do not include leads owned by another team's Counselors.
5. The system displays a floating dropdown menu with up to 5 matching results, showing:
   - Full Name
   - Masked Phone or Email
   - Current Stage Badge
6. The user clicks on a search result item.
7. The system navigates directly to that lead's detail page (F03/UC-003).
8. The search dropdown closes, and the use case ends.

### 2.2 Alternative Flows
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 2.2.1 Query Under 2 Characters (Step 2)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. If the input contains fewer than 2 characters:
2. The system does not dispatch a backend request and hides the dropdown.
3. The use case returns to Step 2.

### 2.2.2 No Matching Results Found (Step 5)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. At Step 5, if no scoped leads match the query:
2. The dropdown renders a placeholder message: *"No leads found matching '[query]'."*
3. The use case returns to Step 2.

### 2.2.3 User Clears Input or Clicks Outside (Step 2/5)
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. If the user clears the search input or clicks outside the dropdown container:
2. The dropdown closes immediately.
3. The use case ends.

### 2.2.4 Session scope or search service unavailable
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Recheck the session and authorized Lead scope for every query. On session failure show no protected results; on retrieval failure show Retry rather than a false no-results state. Discard a stale response if the query or session changed.

#### 3. Special Requirements
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Search results must return within 500 ms following the 300 ms debounce.
- Maximum 5 entries are rendered in the quick dropdown to maintain UI responsiveness and prevent layout overflow.
- Accessible globally from any screen in the application.

#### 4. Preconditions
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 4.1 User is Authenticated
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The user must be logged in with an active account.

#### 5. Postconditions
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 5.1 User Navigated to Target Lead
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

If a result is selected, the application navigates to the corresponding Lead Detail view.

#### 6. Extension Points
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

None.

#### 7. Prototype Screens
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Screen 1 — Quick Search Dropdown
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
![Screen 1 — Quick Search Dropdown](../Prototypes/F03/UC-007/UI-01_Quick-Search-Lead.png)

---

#### Prototype Screens
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen | PNG preview |
|---|---|
| UI-01 | [Open PNG](../Prototypes/F03/UC-007/UI-01_Quick-Search-Lead.png) |








## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### 2.2.1 Query Under 2 Characters (Step 2)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-007/UI-ALT-01.svg)

![2.2.1 Query Under 2 Characters (Step 2)](../Prototypes/F03/UC-007/UI-ALT-01.png)

### 2.2.2 No Matching Results Found (Step 5)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-007/UI-ALT-02.svg)

![2.2.2 No Matching Results Found (Step 5)](../Prototypes/F03/UC-007/UI-ALT-02.png)

### 2.2.3 User Clears Input or Clicks Outside (Step 2/5)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-007/UI-ALT-03.svg)

![2.2.3 User Clears Input or Clicks Outside (Step 2/5)](../Prototypes/F03/UC-007/UI-ALT-03.png)


### 2.2.4 Session scope or search service unavailable
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F03/UC-007/UI-ALT-04.svg)

![2.2.4 Session scope or search service unavailable](../Prototypes/F03/UC-007/UI-ALT-04.png)
