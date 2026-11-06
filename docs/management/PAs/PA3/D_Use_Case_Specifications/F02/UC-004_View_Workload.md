# Use-Case Specification: UC-004 — View Workload
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.1 / 2026-11-06 (draft) |
| Primary actor | Manager; Counselor |
| Related functional requirements | F02 — Team & Assignment Management (Vision feature); F01 — Authentication & Account Management (scoped access); detailed FR-IDs TBD |

## 1. Brief description
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

This use case allows a Manager to view the workload of counseling teams within their authorized management scope and a Counselor to view their own workload. The workload indicators are **Active Leads**, **Open Tasks**, and **Overdue Tasks**. Managers see per-Counselor metrics and team totals within their authorized scope; Counselors see their own metrics, including when they are not currently assigned to a team. For an active team, the view shows a current snapshot when opened and when manually refreshed. For a Disbanded team, a Manager may view the final workload snapshot captured immediately before disbandment processing begins, using the preserved team and assignment history. The snapshot reflects workload before task closures, future appointment cancellations, and team-association removal. Metric definitions follow the rules confirmed in Section 11. This is a read-only use case; assigning leads, changing team membership, and updating tasks are handled separately.

## 2. Actors
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Primary actor — Manager:** Views workload for teams within the Manager's authorized scope.
- **Primary actor — Counselor:** Views the Counselor's own workload.
- **Supporting actors / external systems:** Nexus CRM system provides authorized workload data; no external system is specified.

## 3. Preconditions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- The actor is authenticated as a Manager or Counselor.
- The system can determine the actor's permitted team and/or record scope.
- For a Manager's team workload view, the selected team is within the Manager's authorized management scope.
- A Counselor may view their own workload even when they are not currently assigned to a team.

## 4. Trigger
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

The actor requests to view workload information. The precise navigation path and screen labels are TBD.

## 5. Basic flow — main success scenario
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

The following are **two actor-specific success scenarios**, not consecutive actions.

### 5.1 Manager views team workload
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

1. **Actor (Manager):** Opens the workload view.
2. **System:** Verifies the Manager's role and authorized management scope.
3. **System:** Makes active and Disbanded teams within the Manager's authorized scope available for selection.
4. **Actor (Manager):** Selects a team to inspect.
5. **System:** Confirms the selected team is within the Manager's authorized scope and checks whether it is active or Disbanded.
6. **System:** Retrieves a current workload snapshot for an active team, or the final pre-processing snapshot captured immediately before a Disbanded team's disbandment changes are applied.
7. **System:** Presents each current or former Counselor's Active Leads, Open Tasks, and Overdue Tasks, together with the corresponding team totals, according to the team's state; for a Disbanded team, the metrics reflect the final snapshot captured immediately before disbandment processing.
8. **Actor (Manager):** Reviews the team's current or historical workload without modifying records.

### 5.2 Counselor views personal workload
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

1. **Actor (Counselor):** Opens the workload view.
2. **System:** Verifies the Counselor's identity and permitted record scope.
3. **System:** Retrieves workload data associated with the Counselor's own authorized records.
4. **System:** Presents the Counselor's Active Leads, Open Tasks, and Overdue Tasks based on the Counselor's own authorized records, regardless of current team membership.
5. **Actor (Counselor):** Reviews their personal workload without modifying records.

## 6. Alternative flows and exceptions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

### 6.1 Unauthenticated session
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Manager flow step 2 or Counselor flow step 2.
1. **System:** Cannot establish an authenticated session.
2. **System:** Does not disclose protected workload data.
- **Resolution:** End the use case; authentication recovery or redirect behavior is TBD.

### 6.2 Manager requests a team outside authorized scope
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Manager flow step 5.
1. **System:** Determines the requested team is outside the Manager's authorized scope.
2. **System:** Denies access to the team's workload information.
- **Resolution:** End the attempted view; error wording and navigation behavior are TBD.

### 6.3 Team or historical workload is unavailable
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Manager flow step 5 or 6.
1. **System:** Cannot retrieve the selected team or its preserved historical workload.
2. **System:** Does not display unverified workload information and indicates that the requested workload data is unavailable.
- **Resolution:** End the attempted view. The Manager may select another team.

### 6.4 No matching workload records
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Manager flow step 6 or Counselor flow step 3.
1. **System:** Finds no workload records within the actor's permitted scope.
2. **System:** Presents an appropriate empty-data result.
- **Resolution:** The actor may finish reviewing the view. Whether indicators display zero or another empty-state representation is TBD.

### 6.5 Counselor attempts to view another person's or team's workload
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Counselor flow step 2 or 3.
1. **System:** Detects a request outside the Counselor's permitted personal scope.
2. **System:** Rejects the request without exposing unauthorized data.
- **Resolution:** End the unauthorized attempt; exact UI feedback is TBD.

### 6.6 Workload data retrieval failure
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **Branch point:** Manager flow step 6 or Counselor flow step 3.
1. **System:** Encounters a data retrieval or calculation error.
2. **System:** Does not present incomplete or unverified values as confirmed metrics.
3. **System:** Reports that the workload view cannot be completed.
- **Resolution:** End the attempted view; retry and recovery rules are TBD.

## 7. Postconditions
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

### Success guarantee
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- A Manager can view current workload for active teams and historical workload for Disbanded teams, only within the Manager's authorized scope.
- A Counselor can view their own workload within their authorized record scope.
- The workload view presents the three confirmed indicators using the definitions and aggregation rules stated in this specification.
- No Lead, Task, Team, or assignment record is changed by this read-only use case.

### Minimal guarantee / failure outcome
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- Unauthorized workload data is not disclosed.
- A failed retrieval does not change business records.
- The system does not claim that unavailable or unverified metrics are valid.

## 8. Special requirements
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

- **NFR01 — Accessibility:** Workload views must follow the Vision's WCAG 2.1 AA target.
- **NFR02 — Performance:** Workload reads shall meet the Vision's standard CRM read target: server response time shall not exceed 2 seconds at the 95th percentile under these conditions: 10 concurrent authenticated users; 10,000 leads, 1,000 students, and representative interactions and tasks; network and AI-provider latency excluded; and at least 100 measured requests per operation.
- **NFR03 — Authorization and security:** Enforce role, team, and record ownership restrictions. Do not expose secrets, passwords, or session tokens in logs or client-facing errors.
- **NFR04 — Platform compatibility:** The application shall support the current stable release and the immediately preceding major release of Google Chrome and Microsoft Edge on Windows 10 and Windows 11. Core workflows shall complete without a browser-specific blocking error at viewport sizes of 1280×720 and 1920×1080.
- **F02 — Workload visibility:** Managers review workload within authorized teams; Counselors review their own workload, as confirmed by the stakeholder.
- **Confirmed metrics:** Active Leads, Open Tasks, and Overdue Tasks, using the definitions confirmed in Section 11. Attribute lead/task counts to the current responsible Counselor; team totals aggregate current team members.
- **NFR07 applicability:** The Vision does not specify an audit event for viewing workload; this use case does not add one.

## 9. Extension points and related use cases
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Related workflow | Manager flow step 8 | UC-002 — Assign Lead (F02) | Manager may separately assign an unassigned Lead after reviewing workload; this use case does not perform assignment. |
| Related workflow | Manager flow step 8 | UC-003 — Reassign Lead (F02) | Manager may separately reassign a Lead; task/appointment closure and former-Counselor read-only access are handled there. |
| Related workflow | Manager flow step 4 | F02/UC-001 — Manage Teams | Team creation, editing, and disbandment occur separately from workload viewing. |
| Authorization dependency | Manager flow steps 2 and 5; Counselor flow step 2 | F01 — Authentication & Account Management | Role, team, and record access rules restrict displayed workload data. |
| Related data domain | Manager flow step 6; Counselor flow step 3 | F03 — Lead Management; F06 — Activity & Task Management | Lead and task records provide workload inputs; counts follow the attribution rules in Section 11. |

Formal UML `include`/`extend` relationships are TBD; the table records functional relationships only.

## 10. UI prototype evidence
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

The SVG prototypes below cover the Manager team view and Counselor personal view, along with access-denied, empty-data, unavailable-snapshot, retrieval-failure, and expired-session outcomes.

| Screen ID | Screen name | Flow step(s) / branch | SVG preview | Editable prototype source |
|---|---|---|---|---|
| UI-01 | Team Workload | Manager flow steps 1–8; active and disbanded team snapshot states | [Open SVG](../Assets/Prototypes/F02/UC-004/UI-01_Team-Workload.svg) | [SVG source](../Assets/Prototypes/F02/UC-004/UI-01_Team-Workload.svg) |
| UI-02 | Personal Workload | Counselor flow steps 1–5 | [Open SVG](../Assets/Prototypes/F02/UC-004/UI-02_Personal-Workload.svg) | [SVG source](../Assets/Prototypes/F02/UC-004/UI-02_Personal-Workload.svg) |
| UI-03 | Workload Unavailable | Alternative flows 6.3 and 6.6 | [Open SVG](../Assets/Prototypes/F02/UC-004/UI-03_Workload-Unavailable.svg) | [SVG source](../Assets/Prototypes/F02/UC-004/UI-03_Workload-Unavailable.svg) |
| UI-04 | Workload Access Denied | Alternative flows 6.2 and 6.5 | [Open SVG](../Assets/Prototypes/F02/UC-004/UI-04_Workload-Access-Denied.svg) | [SVG source](../Assets/Prototypes/F02/UC-004/UI-04_Workload-Access-Denied.svg) |
| UI-05 | Workload Empty State | Alternative flow 6.4 | [Open SVG](../Assets/Prototypes/F02/UC-004/UI-05_Workload-Empty-State.svg) | [SVG source](../Assets/Prototypes/F02/UC-004/UI-05_Workload-Empty-State.svg) |
| UI-06 | Historical Snapshot Unavailable | Alternative flow 6.3 | [Open SVG](../Assets/Prototypes/F02/UC-004/UI-06_Historical-Snapshot-Unavailable.svg) | [SVG source](../Assets/Prototypes/F02/UC-004/UI-06_Historical-Snapshot-Unavailable.svg) |
| UI-07 | Workload Retrieval Failure | Alternative flow 6.6 | [Open SVG](../Assets/Prototypes/F02/UC-004/UI-07_Workload-Retrieval-Failure.svg) | [SVG source](../Assets/Prototypes/F02/UC-004/UI-07_Workload-Retrieval-Failure.svg) |
| UI-08 | Session Expired | Alternative flow 6.1 | [Open SVG](../Assets/Prototypes/F02/UC-004/UI-08_Session-Expired.svg) | [SVG source](../Assets/Prototypes/F02/UC-004/UI-08_Session-Expired.svg) |
### SVG screen previews

![UI-01 — Team Workload](../Assets/Prototypes/F02/UC-004/UI-01_Team-Workload.svg)
![UI-02 — Personal Workload](../Assets/Prototypes/F02/UC-004/UI-02_Personal-Workload.svg)
![UI-03 — Workload Unavailable](../Assets/Prototypes/F02/UC-004/UI-03_Workload-Unavailable.svg)

![UI-04 — Workload Access Denied](../Assets/Prototypes/F02/UC-004/UI-04_Workload-Access-Denied.svg)
![UI-05 — Workload Empty State](../Assets/Prototypes/F02/UC-004/UI-05_Workload-Empty-State.svg)
![UI-06 — Historical Snapshot Unavailable](../Assets/Prototypes/F02/UC-004/UI-06_Historical-Snapshot-Unavailable.svg)
![UI-07 — Workload Retrieval Failure](../Assets/Prototypes/F02/UC-004/UI-07_Workload-Retrieval-Failure.svg)
![UI-08 — Session Expired](../Assets/Prototypes/F02/UC-004/UI-08_Session-Expired.svg)

## 11. Open questions / glossary (optional)
Performed by: Le Duy Tai | Reviewed by: TBD | Edited by: Le Duy Tai

| Term / question | Definition / owner / status |
|---|---|
| Active Leads | Count Leads currently assigned to the Counselor in stages **New, Contacted, Consulting, or Trial**. Exclude **Enrolled** and **Lost**. |
| Open Tasks | Count Tasks that are not completed, closed, or cancelled. |
| Overdue Tasks | Count Tasks that remain open after their due date/time has passed. |
| Team aggregation | Managers see per-Counselor metrics plus team totals. For active teams, count by current responsible Counselor. For Disbanded teams, use preserved team/member/assignment associations to show the final snapshot captured immediately before processing starts, before tasks are closed, appointments are cancelled, and team associations are removed. |
| Personal aggregation | Count Leads and Tasks by current responsible Counselor. Reassigned Leads follow the new Counselor; teamless Counselors can still view their own authorized workload. |
| Disbanded teams | Confirmed: Managers may view the final workload snapshot captured immediately before disbandment processing begins, within their authorized scope. |
| Counselor without a team | May still view their own workload based on authorized records. |
| Time range | Active team: current snapshot on page load/manual refresh. Disbanded team: one final workload snapshot captured immediately before disbandment processing; it records the pre-processing state, and selectable historical periods are not included. |
| Refresh behavior | Load the current snapshot when the view opens and when the user manually refreshes; real-time updates are not required. |
| Drill-down | Whether selecting a metric opens a filtered Lead/Task list is TBD. |
| Metrics presentation | Cards, table, chart, or another UI representation is TBD. |
| Detailed FR-IDs | Not provided in the Vision; mapping is TBD. |
