# Use-Case Specification: UC-001 — Admissions Dashboard
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature | F08 |
| Version / date | 0.2 / 2026-11-06 |
| Primary actor | Admissions Manager; Admissions Counselor |
| Related functional requirements | FR-038 — Role-scoped admissions reports |

## 1. Brief description
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction


This use case allows the Admissions Manager and Admissions Counselor to view admissions reports within their authorized scope. The Manager can view consolidated reports within the Manager’s authorized team scope or individual reports for Counselors in that scope. Counselors can view reports on their own assigned leads, follow-up tasks, and admissions results, as well as general information about classes across the center, including the associated course, class schedule, start date, status, capacity, and available seats. Period-based metrics use the selected date range; lead-stage distribution and class capacity show the current snapshot. These reports support progress tracking and admissions performance evaluation.

## 2. Actors
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Primary actors:**
  - **Admissions Manager:** Views consolidated reports within the Manager’s authorized team scope or individual reports for Counselors in that scope to monitor progress, evaluate admissions results, and coordinate counseling activities.
  - **Admissions Counselor:** Views reports on their own assigned leads, follow-up tasks, and admissions results. Views general class information across the center to support counseling. This use case does not provide access to other Counselors' reports, student lists, or students' personal information.

- **Supporting actors / external systems:** None. This use case uses existing data within the CRM system.
## 3. Preconditions
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The user is authenticated with an active account and has a valid session.
2. The user holds one of the following roles with the corresponding access scope:
   - **Admissions Manager:** Can view consolidated reports for the team(s) within the Manager’s authorized scope and individual reports for Counselors in that scope.
   - **Admissions Counselor:** Can view reports on their own assigned leads, follow-up tasks, and admissions results. Can also view general class information across the center, including the associated course, class schedule, start date, status, capacity, and available seats. This use case does not provide access to other Counselors' reports, student lists, or students' personal information.

## 4. Trigger
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The user selects **Dashboard** from the navigation menu to open the admissions reporting screen.

## 5. Basic flow — main success scenario
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction


1. **Actor:** Selects **Dashboard** from the navigation menu.

2. **System:** Displays the report groups available to the user's role:
   - **Admissions Manager:** Lead and admissions reports, Counselor reports, and class reports.
   - **Admissions Counselor:** Personal lead reports, personal task and admissions performance reports, and general class information.

3. **Actor:** Selects a report group and the specific report to view. [UI-01]

4. **System:** Displays the filters applicable to the selected report:
   - **Current lead distribution by stage:** Uses the current lead statuses and does not require a date range.
   - **Admissions results, lead conversion, and Lost reasons:** Require a start date and an end date.
   - **Counselor lead workload:** Shows current ownership without a date range. The Manager can select all Counselors or an individual Counselor.
   - **Counselor admissions outcomes:** Requires a start date and an end date; the Manager can select all Counselors or an individual Counselor.
   - **Counselor tasks:** Requires a start date and an end date. The Manager can select all Counselors or an individual Counselor. A Counselor can only access their own data.
   - **Class capacity and information:** Allows filtering by course and class status, with an **All** option, and shows the current snapshot.
   - **Registrations by course/class:** Requires a start date and an end date; optional course filtering includes an **All** option.
   - For every Counselor report, a Counselor can only access their own authorized data and cannot select another Counselor.

5. **Actor:** Selects any required filter values and clicks **View Report**. [UI-02, UI-03, UI-08, UI-09]

6. **System:** Validates the filters and access permissions, then retrieves and aggregates data within the user's authorized scope.

7. **System:** Displays the results in a table, together with the applied filters and the data update time. For reports supporting charts, the system displays a **View Chart** button. [UI-02, UI-03, UI-04, UI-05, UI-06, UI-07, UI-08, UI-09, UI-10]

8. **Actor:** Selects **View Chart** to visualize the report results, if desired.

9. **System:** Displays the chart using the same data and filters as the table and allows the user to return to the table view. [UI-02, UI-03, UI-04, UI-05, UI-06, UI-08, UI-09, UI-10]

10. **Actor:** May change the filters and click **View Report** again, or select another report.

## 6. Alternative Flows and Exceptions
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 View the Table Only
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 8.
1. **Actor:** Does not select **View Chart**.
2. **System:** Keeps the results table available for viewing.
- **Resolution:** The user may change the filters, select another report, or end the use case.

### 6.2 Invalid Filters
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 6.
1. **System:** Detects missing or invalid filter values.
2. **System:** Displays an error beside the corresponding field, such as:
   - "Please select a start date."
   - "Please select an end date."
   - "The start date must not be after the end date."
   - "This option is no longer available. Please select another option."
3. **Actor:** Corrects the filters and clicks **View Report**.
- **Resolution:** Returns to basic flow step 6. No new report results are generated until the filters are valid.

### 6.3 No Matching Data
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 7.
1. **System:** Finds no data within the user's authorized scope that matches the selected conditions.
2. **System:** Displays "No data matches the selected conditions," retains the filters, and does not display the **View Chart** button.
3. **Actor:** Changes the filters or selects another report.
- **Resolution:** Returns to basic flow step 5 or step 3.

### 6.4 Expired or Invalid Session
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Any step that involves a data access request.
1. **System:** Detects that the user's session has expired or is invalid.
2. **System:** Rejects the request and displays "Your session has expired or is invalid. Please sign in again."
3. **System:** Redirects the user to the login screen.
- **Resolution:** The use case ends. Reauthentication is handled by F01.

### 6.5 Deactivated Account
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Any step that involves a data access request.
1. **System:** Detects that the user's account has been deactivated.
2. **System:** Rejects the request, terminates the session, and prevents further access to reports.
3. **System:** Displays "Your account has been deactivated. Please contact your manager."
- **Resolution:** The use case ends. Account status management is handled by F01–F02.

### 6.6 Access Outside the Authorized Scope
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 6, or a chart data request at step 9.
1. **System:** Detects a request for data outside the user's authorized scope, such as a Counselor requesting another Counselor's report.
2. **System:** Rejects the request, returns no restricted data, and displays "You do not have permission to view this report."
3. **Actor:** Selects a report within their authorized scope.
- **Resolution:** Returns to basic flow step 3.

### 6.7 Report Loading Failure
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow steps 6–7.
1. **System:** Cannot complete the report loading process.
2. **System:** Displays a message appropriate to the failure:
   - Connection failure: "Unable to connect to the system. Please check your connection and try again."
   - Processing failure: "The system cannot process the report at this time. Please try again later."
3. **System:** Retains the selected filters and displays a **Retry** button. If previous results remain visible, the system clearly identifies them as results from the last successful load and preserves their original filter labels and data update time.
4. **Actor:** Clicks **Retry**.
- **Resolution:** Returns to basic flow step 6. If the user does not retry, they may select another report or end the use case.

### 6.8 Chart Display Failure
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Branch point:** Basic flow step 9.
1. **System:** Cannot display the chart.
2. **System:** Displays "Unable to display the chart. You can still view the results table or try again."
3. **System:** Preserves the results table and the applied filters.
4. **Actor:** Retries viewing the chart or continues viewing the table.
- **Resolution:** Returns to basic flow step 8 or continues from step 10.

## 7. Postconditions
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The requested report is displayed as a table and, if selected, a chart, using the applied filters and the user's authorized data scope.
- Viewing reports, applying filters, and switching between table and chart views do not modify lead, task, class, or enrollment records.

### Minimal guarantee / failure outcome
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Lead, task, class, and enrollment records remain unchanged if the use case fails or is cancelled.
- No data outside the user's authorized scope is disclosed.

## 8. Special requirements
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This is the target F08 specification approved through stakeholder discussion. Existing backend code is not evidence that these requirements are already implemented. F08 is read-only and does not handle payments, revenue, lead editing, task editing, or student-level class rosters.

### 8.1 Access control
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **F08-SR-01:** Only two roles apply: Manager and Counselor. A Manager may report only within the authorized management scope, including individual Counselors in that scope. A Counselor may report only on their own work and access shared general class information. No Admin role is part of this use case.
- **F08-SR-02:** Validate the active account, session, and data scope on every report request, including chart requests. Apply scope before aggregation; hiding controls alone is insufficient. No student roster, personal student information, or other Counselors' results may appear in a Counselor's reports.

### 8.2 Time, ownership, and calculation rules
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **F08-SR-03:** Display and interpret dates in `Asia/Ho_Chi_Minh` (GMT+7). A selected start/end date includes both local calendar dates and is queried as `[start of start date, start of day after end date)`. Display the applied filters and report update time. Historical event counts and current snapshots must be labeled distinctly.
- **F08-SR-04:** A lead is successful when it reaches **Enrolled**; payment is handled outside the system. Count distinct lead IDs reaching Enrolled in the selected period, using the Enrolled transition time rather than lead creation time. Enrollment cancellation does not remove this historical success or revert the terminal lead stage.
- **F08-SR-05:** Attribute admissions success to the Counselor responsible at the Enrolled event. Subsequent handover must not rewrite historical credit. Current workload uses current ownership. Current personal lead visibility remains restricted to assigned leads; historical personal outcomes contain authorized aggregate counts, not access to transferred lead profiles.

| Report | Filters / time basis | Table columns and calculation | Chart |
|---|---|---|---|
| Current lead stages | Current authorized snapshot; no date range | Stage; distinct lead count; share of scoped total. Stages: New, Contacted, Consulting, Trial, Enrolled, Lost. Each lead occupies one stage. Include unassigned leads that fall within the Manager's authorized scope in the Manager's total. | Lead count by stage |
| Admissions results | Enrolled event in selected period | Distinct successful lead count. Do not count repeated requests or multiple class registrations as additional successful leads. | Successful lead count |
| Lead conversion | Lead creation date in selected period; evaluated at report time | Created leads; those same leads ever reaching Enrolled; conversion percentage = successful cohort leads / cohort leads × 100. Do not divide all Enrolled events in period by new leads in period. | Converted / not-yet-converted cohort counts |
| Lost reasons | Lost transition time in selected period | Reason; event count; percentage of scoped Lost events. A reopened lead lost again is another event. | Event count by reason |
| Counselor workload | Current owner; Manager: All or one Counselor | Counselor; assigned lead count. In individual detail, stage counts may be shown. Unassigned leads are not credited to a Counselor. | Assigned leads by Counselor |
| Counselor admissions outcomes | Enrolled event time; Manager: All or one Counselor | Counselor; distinct successful leads, credited to the owner at the event | Successful leads by Counselor |
| Counselor tasks | Due date in selected period; Manager: All or one Counselor | Counselor; total; completed; incomplete; overdue. Evaluate task status and assignee at report time. Overdue = Task status `todo` AND due time < report time; `doing`, `done`, `closed`, and `cancelled` Tasks are excluded. Overdue is a subset of incomplete work. Tasks without a due date do not belong to this date-based report. | Completed / incomplete by Counselor; single-person status counts |
| Registrations by course/class | Registration creation time in selected period; optional course | Course; class; count of registrations that are active at report time. Exclude cancellations. Count registrations rather than distinct leads. | Active registrations created in period by course/class |
| Class capacity / information | Current snapshot; course and class status, including All | Class code/name; course; schedule; start date; status; capacity; occupied; available; occupancy %. Occupied = active registrations; available = capacity − occupied; occupancy % = occupied / capacity × 100. | Occupied / available seats by class |

- **F08-SR-06:** If a conversion cohort contains zero leads, return **0%** and display **No leads in selected period**. Other count shares with an empty total return 0%. Class occupancy with zero capacity displays **N/A** rather than dividing by zero. Keep integer counts exact and display percentages to one decimal place.
- **F08-SR-07:** A valid aggregate value of zero is not a loading error. Distinguish an empty underlying dataset from zero successes within an existing dataset. When no eligible chart dataset exists, do not offer View Chart. The explicit zero-cohort conversion result may still be displayed as a table with its explanation.

### 8.3 Presentation and failure handling
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **F08-SR-08:** Opening Dashboard shows role-appropriate report choices, not a combined automatically loaded report. Results load only after View Report. Display tables first; View Chart is optional and uses the same applied filters, data snapshot, and access scope. Returning to the table must not silently change the data. Counselor pages do not offer other Counselor choices.
- **F08-SR-09:** Preserve filter inputs after validation or loading failures. Display actionable field or report errors from section 6. Do not present stale results as if they match newly selected filters. Report/chart failures do not mutate CRM records or expose SQL, credentials, tokens, or internal stack traces.
- **F08-SR-10:** Match the supplied F06/F07 prototype style: `#f8fafc` background, white cards, `#e2e8f0` borders, `#4f46e5` primary actions, Segoe UI/sans-serif text, and rounded controls. Provide the UI prototypes as PNG images. Prototype values are illustrative fixtures, not claims about real center data.

## 9. Extension points and related use cases
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

No additional formal `include` or `extend` relationship is introduced here. Authentication is a precondition; the following are data and access dependencies, not workflows that F08 executes again.

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| Precondition / access dependency | Before step 1; all report requests | F01 — Login and session management | A valid session and active identity are required; reauthentication is outside F08. |
| Data dependency | Steps 6–7 | F03 — Lead management and assignment | Provides scoped lead creation and ownership data. F08 does not recreate lead profiles. |
| Data dependency | Steps 6–7 | F04 — Pipeline transitions | Provides current stage, Enrolled/Lost event times and historical ownership needed for calculations. |
| Data dependency | Steps 6–7 | F05 — Course catalog and intake management | Provides shared course/class information and capacity. |
| Data dependency | Steps 6–7 | F06 / UC-002 — Manage Follow-up Tasks | Provides assignee, due time and completion status. F08 does not edit tasks. |
| Data dependency | Steps 6–7 | F07 / UC-002 — Enroll Class Intake; F07 / UC-003 — Cancel Class Registration | Provides active registration and cancellation data for registration and capacity counts. |

## 10. UI prototype evidence
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

PNG UI prototype images in Huy’s established visual style. Values are illustrative; no live AI or SQL execution is claimed. Related alternate states share an evidence page to avoid duplicate images. Open each PNG at full size to inspect its panels.

[Prototype gallery](../Prototypes/F08/UC-001/index.html)

| Screen ID | Screen / state | Flow step(s) / branch | Screenshot (PNG) |
|---|---|---|---|
| UI-01 | Report choices by role | Basic 1–3 | [UI-01_Report-Choices-By-Role.png](../Prototypes/F08/UC-001/UI-01_Report-Choices-By-Role.png) |
| UI-02 | Lead stage table and chart | Basic 4–9; 6.1 | [UI-02_Lead-Stage-Table-And-Chart.png](../Prototypes/F08/UC-001/UI-02_Lead-Stage-Table-And-Chart.png) |
| UI-03 | Admissions results | Basic 4–9 | [UI-03_Admissions-Results.png](../Prototypes/F08/UC-001/UI-03_Admissions-Results.png) |
| UI-04 | Conversion cohort and zero-denominator state | Basic 4–9; SR-06 | [UI-04_Conversion-Cohort-And-Zero-Denominator.png](../Prototypes/F08/UC-001/UI-04_Conversion-Cohort-And-Zero-Denominator.png) |
| UI-05 | Lost reasons | Basic 4–9 | [UI-05_Lost-Reasons.png](../Prototypes/F08/UC-001/UI-05_Lost-Reasons.png) |
| UI-06 | Counselor workload | Basic 4–9 | [UI-06_Counselor-Workload.png](../Prototypes/F08/UC-001/UI-06_Counselor-Workload.png) |
| UI-07 | Counselor outcomes: all or one | Basic 4–7 | [UI-07_Counselor-Outcomes-All-Or-One.png](../Prototypes/F08/UC-001/UI-07_Counselor-Outcomes-All-Or-One.png) |
| UI-08 | Task reports: Manager and personal view | Basic 4–9 | [UI-08_Task-Reports-Manager-And-Personal-View.png](../Prototypes/F08/UC-001/UI-08_Task-Reports-Manager-And-Personal-View.png) |
| UI-09 | Shared class capacity | Basic 4–9 | [UI-09_Shared-Class-Capacity.png](../Prototypes/F08/UC-001/UI-09_Shared-Class-Capacity.png) |
| UI-10 | Registrations by class | Basic 4–9 | [UI-10_Registrations-By-Class.png](../Prototypes/F08/UC-001/UI-10_Registrations-By-Class.png) |
| UI-11 | Filter validation variants | 6.2 | [UI-11_Filter-Validation-Variants.png](../Prototypes/F08/UC-001/UI-11_Filter-Validation-Variants.png) |
| UI-12 | No matching data | 6.3 | [UI-12_No-Matching-Data.png](../Prototypes/F08/UC-001/UI-12_No-Matching-Data.png) |
| UI-13 | Session, account and access failures | 6.4–6.6 | [UI-13_Session-Account-And-Access-Failures.png](../Prototypes/F08/UC-001/UI-13_Session-Account-And-Access-Failures.png) |
| UI-14 | Loading failures and previous-results state | 6.7 | [UI-14_Loading-Failures-And-Previous-Results.png](../Prototypes/F08/UC-001/UI-14_Loading-Failures-And-Previous-Results.png) |
| UI-15 | Chart failure retaining the table | 6.8 | [UI-15_Chart-Failure-Retaining-Table.png](../Prototypes/F08/UC-001/UI-15_Chart-Failure-Retaining-Table.png) |

![UI-01 — Report choices by role](../Prototypes/F08/UC-001/UI-01_Report-Choices-By-Role.png)

![UI-02 — Lead stage table and chart](../Prototypes/F08/UC-001/UI-02_Lead-Stage-Table-And-Chart.png)

![UI-03 — Admissions results](../Prototypes/F08/UC-001/UI-03_Admissions-Results.png)

![UI-04 — Conversion cohort and zero-denominator state](../Prototypes/F08/UC-001/UI-04_Conversion-Cohort-And-Zero-Denominator.png)

![UI-05 — Lost reasons](../Prototypes/F08/UC-001/UI-05_Lost-Reasons.png)

![UI-06 — Counselor workload](../Prototypes/F08/UC-001/UI-06_Counselor-Workload.png)

![UI-07 — Counselor outcomes: all or one](../Prototypes/F08/UC-001/UI-07_Counselor-Outcomes-All-Or-One.png)

![UI-08 — Task reports: Manager and personal view](../Prototypes/F08/UC-001/UI-08_Task-Reports-Manager-And-Personal-View.png)

![UI-09 — Shared class capacity](../Prototypes/F08/UC-001/UI-09_Shared-Class-Capacity.png)

![UI-10 — Registrations by class](../Prototypes/F08/UC-001/UI-10_Registrations-By-Class.png)

![UI-11 — Filter validation variants](../Prototypes/F08/UC-001/UI-11_Filter-Validation-Variants.png)

![UI-12 — No matching data](../Prototypes/F08/UC-001/UI-12_No-Matching-Data.png)

![UI-13 — Session, account and access failures](../Prototypes/F08/UC-001/UI-13_Session-Account-And-Access-Failures.png)

![UI-14 — Loading failures and previous-results state](../Prototypes/F08/UC-001/UI-14_Loading-Failures-And-Previous-Results.png)

![UI-15 — Chart failure retaining the table](../Prototypes/F08/UC-001/UI-15_Chart-Failure-Retaining-Table.png)

## 11. Open questions / glossary
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 11.1 Glossary
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term | Definition |
|---|---|
| Lead | Prospective learner record in the admissions pipeline. |
| Enrolled | Terminal successful lead stage; payment occurs outside the CRM. |
| Cohort | The same set of scoped leads created within the selected date range, used as the conversion denominator. |
| Current snapshot | Data state at the report update time, not a reconstruction of a past date. |
| Intake / class | A scheduled class offering associated with a course and a fixed capacity. |
| Active registration | A non-cancelled registration that occupies one seat. |
| Historical credit | Attribution to the Counselor responsible when the successful event occurred. |

Reference inputs: PA2 Vision sections 5.9–5.10; backend REQUIREMENTS DEC-04/06/09/10; F06/F07 PNG prototypes; and the stakeholder decisions recorded during F08 review. Where legacy permissions conflict, the user's confirmed two-role model governs this F08.
