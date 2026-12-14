# PA5 Manual Functional Test Cases — F02/UC-001 Manage Counseling Teams
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

| Field | Value |
|---|---|
| **Feature / Use Case** | `F02/UC-001` — Manage Counseling Teams (`FR-024`) |
| **Test Type** | Manual functional (web UI) |
| **Author / Reviewer** | Le Duy Tai / Tran Ngoc Truc Ly |
| **Test Environment** | PA5 integrated build and seeded demo organization; use a second organization only where a case calls for tenant-isolation data. |
| **Test Data Convention** | Replace bracketed IDs with records in the test environment. Keep Team Alpha and Team Beta in the same organization; Team Foreign belongs to another organization. Manager Alpha is authorized for Team Alpha only. |

## Test Basis and Implementation Note

The PA3 use-case specification defines team code/name validation, edit, confirmed atomic disbandment, and a handoff for Counselor membership changes to `F01/UC-005`. The approved PA5 team decision replaces the PA3 team-code requirement for identifying a team in membership requests: each team has a stable, system-generated **Team ID**, which users cannot edit. A Counselor may use the Team ID to request to join/change team, but the ID does not grant team access; an active Manager in the requested team must still approve the request. For PA5, the approved PA4 role decision assigns team creation, editing, and deletion to **Administrator**; **Manager** team access is constrained by the Manager's authorized scope. PA5 `DEC-13` retains Administrator's system-level team administration and gives each newly registered Manager an initial team. Team-name uniqueness remains covered by the PA3 rule unless superseded by a later PA5 decision. These test cases use the PA5 role and Team ID decisions while retaining the PA3 `FR-024` lifecycle and data-integrity expectations where they have not been superseded.

The current integrated implementation exposes team CRUD through `/api/teams`, accepts the `name` field and returns a system-generated team ID, authorizes Admin for writes/deletes, and filters records by organization. The team registration/request flow passes the selected Team ID and requires a Manager decision. The current frontend has no dedicated team-management screen. The PA3 disband lifecycle and its atomic side effects are not implemented. Therefore, cases below specify the approved functional expectations; cases requiring missing UI or behavior should be recorded as **Blocked** or **Fail** during execution with the observed gap and linked defect, rather than treated as passed based on the narrower CRUD endpoint.

## Case Summary

| Test Case ID | Test Case Name | Priority | Primary Role |
|---|---|---|---|
| `TC-F02-01` | Admin creates a team with valid information and the system generates its Team ID | High | Admin |
| `TC-F02-02` | System rejects missing or invalid team information | High | Admin |
| `TC-F02-03` | System rejects duplicate team names and generates unique stable Team IDs | High | Admin |
| `TC-F02-04` | Admin edits team information without changing its Team ID or membership | High | Admin |
| `TC-F02-05` | Manager is denied team create, edit, and disband actions | High | Manager |
| `TC-F02-06` | Manager can view only teams in the authorized management scope | High | Manager |
| `TC-F02-07` | Admin team list is limited to the Admin's organization | High | Admin |
| `TC-F02-08` | Admin disbands a team and the confirmed lifecycle effects are applied atomically | High | Admin |
| `TC-F02-09` | Disbanded team is retained as read-only and cannot be reactivated | Medium | Admin |
| `TC-F02-10` | Counselor uses Team ID to request a team change and Manager approval is still required | Medium | Guest / Manager |

## Detailed Test Cases

### `TC-F02-01` — Admin creates a team with valid information and the system generates its Team ID

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F02-01` |
| **Test Case Name** | Admin creates a team with valid information and the system generates its Team ID |
| **Related Use Case / FR** | `F02/UC-001` Create Team (`FR-024`), PA5 role decision |
| **Priority** | High |
| **Preconditions** | Signed in as an active Admin. Team name `North Counseling Team` is unused across active and Disbanded teams. |
| **Input Data** | Team name: `North Counseling Team`; description: `PA5 manual functional test team`. No Team ID is entered. |
| **Test Steps** | 1. Open the team-management screen.<br>2. Choose **Create Team**.<br>3. Enter the name and description above; confirm there is no editable Team ID or join-code field.<br>4. Submit the form.<br>5. Reopen or refresh the created team. |
| **Expected Result** | The system creates one active team in the Admin's organization and applicable management scope, shows a success confirmation, and displays its saved name and description with a system-generated Team ID. The ID remains the same after reopening/refreshing and is not supplied by the user. |

### `TC-F02-02` — System rejects missing or invalid team information

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F02-02` |
| **Test Case Name** | System rejects missing or invalid team information |
| **Related Use Case / FR** | `F02/UC-001` Alternative Flow 6.2; Section 11 team name/description rules as retained for PA5 |
| **Priority** | High |
| **Preconditions** | Signed in as an active Admin and on **Create Team**. |
| **Input Data** | Run the form separately with: (A) blank team name; (B) name consisting of one character; (C) name of 101 characters; (D) description of 501 characters; (E) valid name with description omitted. |
| **Test Steps** | 1. Submit each data set separately.<br>2. Observe field-level validation and the page-level result.<br>3. Check the team list after each attempt. |
| **Expected Result** | Attempts A–D are rejected with a clear message identifying the invalid or required field, and no team is created. Team name must be 2–100 characters after trimming; description is optional and must not exceed 500 characters. Attempt E succeeds and receives a system-generated Team ID. There is no team-code validation. |

### `TC-F02-03` — System rejects duplicate team names and generates unique stable Team IDs

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F02-03` |
| **Test Case Name** | System rejects duplicate team names and generates unique stable Team IDs |
| **Related Use Case / FR** | `F02/UC-001` Alternative Flow 6.3; PA5 Team ID decision; Section 11 team-name uniqueness rule retained for PA5 |
| **Priority** | High |
| **Preconditions** | Signed in as an active Admin. Active Team Alpha exists with name `Alpha Counseling`; Disbanded Team Legacy exists with name `Legacy Counseling`. |
| **Input Data** | Attempt A: name `Alpha Counseling`. Attempt B: name `alpha counseling`. Then create two teams with distinct unused names `Gamma Counseling` and `Delta Counseling`. No Team ID is entered in any attempt. |
| **Test Steps** | 1. Submit attempts A and B separately through **Create Team**.<br>2. Observe the validation message and confirm neither duplicate was created.<br>3. Create the Gamma and Delta teams.<br>4. Compare their displayed Team IDs, then reopen/refresh both records and compare again. |
| **Expected Result** | Attempts A and B are rejected with a duplicate-name message; name uniqueness is case-insensitive and applies to active and Disbanded teams. Gamma and Delta are created with distinct, system-generated Team IDs. Each ID stays stable after reopening/refreshing and cannot be specified by the user. There is no join-code uniqueness check. |

### `TC-F02-04` — Admin edits team information without changing its Team ID or membership

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F02-04` |
| **Test Case Name** | Admin edits team information without changing its Team ID or membership |
| **Related Use Case / FR** | `F02/UC-001` Edit Team (`FR-024`), Alternative Flow 6.4 |
| **Priority** | High |
| **Preconditions** | Signed in as an active Admin. Active Team Alpha exists with a system-generated Team ID and name `Alpha Counseling`; Counselor A is assigned to it. |
| **Input Data** | Change name to `Alpha Admissions` and description to `Updated PA5 test details`; attempt to change the Team ID to another value if the UI exposes an ID field. Do not change Counselor membership. |
| **Test Steps** | 1. Open Team Alpha and choose **Edit Team**.<br>2. Update the name and description.<br>3. Check that the Team ID is read-only/not editable; if an editable control exists, attempt to change it.<br>4. Submit and reopen the team.<br>5. Check Counselor A's staff record/team membership. |
| **Expected Result** | The updated permitted team information is saved and confirmed. The system-generated Team ID is not editable and remains unchanged. Counselor A remains assigned to Team Alpha. Membership changes are not silently applied by team editing; a direct Admin membership change goes through `F01/UC-005`. A Counselor team-join/change request uses the target team's Team ID and still requires approval by an active Manager in that team. |

### `TC-F02-05` — Manager is denied team create, edit, and disband actions

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F02-05` |
| **Test Case Name** | Manager is denied team create, edit, and disband actions |
| **Related Use Case / FR** | `F02/UC-001` Alternative Flow 6.1; PA4 Use Case Model v1.2 / PA5 `DEC-13` |
| **Priority** | High |
| **Preconditions** | Signed in as an active Manager assigned to Team Alpha. Team Alpha is active. |
| **Input Data** | Create attempt: code `MGR-01`, name `Manager Created Team`. Edit attempt: rename Team Alpha to `Manager Edited Team`. Disband attempt: Team Alpha. |
| **Test Steps** | 1. Attempt to create a team as Manager.<br>2. Attempt to edit Team Alpha.<br>3. Attempt to disband Team Alpha.<br>4. Reopen the team list and confirm the records remain unchanged. |
| **Expected Result** | Manager may use only the allowed team viewing/workload workflows. Create, edit, and disband are denied with an access-denied response/message. Team Alpha is unchanged and no new team exists. |

### `TC-F02-06` — Manager can view only teams in the authorized management scope

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F02-06` |
| **Test Case Name** | Manager can view only teams in the authorized management scope |
| **Related Use Case / FR** | `F02/UC-001` scope preconditions and Alternative Flow 6.1; PA4 Use Case Model v1.2 |
| **Priority** | High |
| **Preconditions** | Signed in as active Manager Alpha. Team Alpha is in Manager Alpha's authorized scope; Team Beta is outside that scope but in the same organization. |
| **Input Data** | Team Alpha ID; Team Beta ID. |
| **Test Steps** | 1. Open the team list as Manager Alpha.<br>2. Search for or open Team Alpha.<br>3. Search for or attempt to open Team Beta using its known URL/identifier.<br>4. Confirm the response contains no Team Beta information. |
| **Expected Result** | Team Alpha is visible. Team Beta is omitted or the direct access attempt returns a generic access-denied/not-found outcome without disclosing its details. Manager scope cannot be expanded by supplying another team ID or filter. |

### `TC-F02-07` — Admin team list is limited to the Admin's organization

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F02-07` |
| **Test Case Name** | Admin team list is limited to the Admin's organization |
| **Related Use Case / FR** | `F02/UC-001` authorization/scope; NFR-003; PA5 `DEC-13` |
| **Priority** | High |
| **Preconditions** | Signed in as Admin A in Organization A. Team Alpha belongs to Organization A; Team Foreign belongs to Organization B. |
| **Input Data** | Team Alpha and Team Foreign IDs/names. |
| **Test Steps** | 1. Open the Admin team list.<br>2. Search for Team Alpha.<br>3. Search for or directly request Team Foreign by its known identifier.<br>4. Attempt to edit or delete Team Foreign. |
| **Expected Result** | Admin can manage teams within their organization. Team Foreign is not listed or disclosed; direct read/update/delete is denied or returns not found. Team Foreign remains unchanged. |

### `TC-F02-08` — Admin disbands a team and the confirmed lifecycle effects are applied atomically

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F02-08` |
| **Test Case Name** | Admin disbands a team and the confirmed lifecycle effects are applied atomically |
| **Related Use Case / FR** | `F02/UC-001` Disband Team (`FR-024`), Section 8 business rule |
| **Priority** | High |
| **Preconditions** | Signed in as an authorized Admin. Team Alpha is active and has Counselor A, Manager A, Lead A owned by Counselor A, one open task, one future appointment, and workload data. Team Beta is active with Manager Beta. |
| **Input Data** | Team Alpha; confirmation action: **Confirm disbandment**; Team Beta's active Team ID for Counselor A's later membership request. |
| **Test Steps** | 1. Select Team Alpha and choose **Disband Team**.<br>2. Review the confirmation dialog and its listed effects.<br>3. Confirm disbandment.<br>4. Reopen the team, Counselor, Manager, Lead, task, appointment, and workload views.<br>5. Verify Counselor A cannot sign in/access CRM, then use the existing account credentials to request Team Beta.<br>6. Before approval, verify Counselor A remains inactive with no team and no CRM access.<br>7. As Manager Beta, approve the request; verify the same Counselor account becomes active and is assigned to Team Beta only after approval. |
| **Expected Result** | Team Alpha becomes Disbanded and its history remains available to authorized Managers. Counselor A's account and history are retained but become `is_active = false` with `team_id = NULL`; the final snapshot roster identifies Counselor A. Manager A remains active and attached to Team Alpha with read-only history/snapshot access. Counselor A can submit a credential-verified request for active Team Beta but remains inactive/teamless until Manager Beta approves; approval then reactivates the same account and assigns Team Beta. Lead A loses its team association but retains Counselor A as owner. The final workload snapshot is captured immediately before processing. Open tasks become Closed; future appointments become Cancelled with reason `Team disbanded`. The team-change audit event is recorded. These changes succeed together or roll back together. |

### `TC-F02-09` — Disbanded team is retained as read-only and cannot be reactivated

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F02-09` |
| **Test Case Name** | Disbanded team is retained as read-only and cannot be reactivated |
| **Related Use Case / FR** | `F02/UC-001` Preconditions, Alternative Flow 6.5, and Section 11 |
| **Priority** | Medium |
| **Preconditions** | Signed in as an authorized Admin. Team Legacy has already been disbanded and is visible in retained team history. |
| **Input Data** | Team Legacy ID; attempted name/code update; attempted reactivation; attempted second disband. |
| **Test Steps** | 1. Open Team Legacy from history.<br>2. Attempt to edit its code/name/description.<br>3. Attempt to reactivate it.<br>4. Attempt to disband it again. |
| **Expected Result** | The historical team remains available for authorized read-only review. Edit, reactivation, and repeat disband are rejected; its state and history remain unchanged. The Admin must create a new team to resume operations. |

### `TC-F02-10` — Counselor uses Team ID to request a team change and Manager approval is still required

| Field | Value |
|---|---|
| **Test Case ID** | `TC-F02-10` |
| **Test Case Name** | Counselor uses Team ID to request a team change and Manager approval is still required |
| **Related Use Case / FR** | `F02/UC-001` Alternative Flows 6.4, 6.6, and 6.7; PA5 Team ID decision; `F01/UC-001` registration / `F01/UC-005` staff membership |
| **Priority** | Medium |
| **Preconditions** | Guest registration is available. Team Beta is active and its system-generated Team ID is available. An active Manager belongs to Team Beta and can review its requests. |
| **Input Data** | Guest name: `PA5 Requester`; email: `pa5-requester@example.test`; valid password per registration rules; role: Counselor; target Team Beta ID: `[system-generated Team ID]`; no join code. |
| **Test Steps** | 1. As a Guest, open Counselor registration/request flow.<br>2. Enter the account details, choose or enter Team Beta's Team ID, and submit the request without a join code.<br>3. Verify the request is pending, the Counselor account remains inactive, and the user cannot sign in or access Team Beta merely by knowing its ID.<br>4. As the active Manager in Team Beta, review and approve the pending request.<br>5. Verify the Counselor account becomes active with Team Beta membership only after approval, then sign in as that Counselor.<br>6. Repeat with a second Guest request and withdraw/cancel it before approval; verify no membership/access is granted. If request processing fails, reload and verify no partial approval or membership change. |
| **Expected Result** | Team ID identifies the requested team but does not grant access. The request and Counselor account remain pending/inactive until an active Manager in the requested team approves them. Approval activates the account and assigns the requested team; withdrawal/cancellation or processing failure leaves no membership/access change. No join code is requested or used. Changes to an existing Counselor's membership by an Admin remain in the `F01/UC-005` workflow. |
