# F02 — Prototype SVGs

Editable SVG screens for the four F02 use cases. The screens follow the visual language of the existing Nexus CRM prototype (`UC-007`): 1000×640 canvas, dark navy navigation, light workspace, blue actions, and slate text.

| Use case | Screen files |
|---|---|
| UC-001 — Manage Teams | `UI-01_Team-List.svg`<br>`UI-02_Create-Team.svg`<br>`UI-03_Edit-Team.svg`<br>`UI-04_Confirm-Team-Disbandment.svg`<br>`UI-05_Edit-Team-Member-Account.svg` |
| UC-002 — Assign Lead | `UI-01_Unassigned-Lead-List.svg`<br>`UI-02_Select-Counselor-For-Assignment.svg`<br>`UI-03_Assignment-Confirmation.svg`<br>`UI-04_Assignment-Failure.svg` |
| UC-003 — Reassign Lead | `UI-01_Lead-Detail-Current-Owner.svg`<br>`UI-02_Select-Replacement-Counselor.svg`<br>`UI-03_Reassignment-Success.svg`<br>`UI-04_Reassignment-Failure.svg`<br>`UI-05_Lead-Read-Only-Detail.svg` |
| UC-004 — View Workload | `UI-01_Team-Workload.svg`<br>`UI-02_Personal-Workload.svg`<br>`UI-03_Workload-Unavailable.svg` |

These are proposed interface mockups for review. Values, names, and dates are illustrative; interactions and final wording can be adjusted after review.


## Explicit error and exception states

**UC-001 Manage Teams:** UI-06_Team-Required-Fields.svg, UI-07_Duplicate-Team-Code-Or-Name.svg, UI-08_Team-Access-Or-Not-Found.svg, UI-09_Team-Save-Or-Disband-Failure.svg.

**UC-002 Assign Lead:** UI-05_No-Eligible-Counselor.svg, UI-06_Lead-Already-Assigned.svg, UI-07_Assignment-Access-Denied.svg, UI-08_Assignment-Save-Failure.svg.

**UC-003 Reassign Lead:** UI-06_Invalid-Reassignment-Target.svg, UI-07_Task-Appointment-Rollback.svg, UI-08_Reassignment-Access-Or-Conflict.svg, UI-09_Notification-Delivery-Warning.svg.

**UC-004 View Workload:** UI-04_Workload-Access-Denied.svg, UI-05_Workload-Empty-State.svg, UI-06_Historical-Snapshot-Unavailable.svg, UI-07_Workload-Retrieval-Failure.svg.


Additional state assets: UC-001 UI-06–UI-09; UC-002 UI-05–UI-08; UC-003 UI-06–UI-09; UC-004 UI-04–UI-08. These cover field validation, duplicates, access denial, stale/conflicting data, persistence failure, empty data, workload retrieval errors, and session expiry.
