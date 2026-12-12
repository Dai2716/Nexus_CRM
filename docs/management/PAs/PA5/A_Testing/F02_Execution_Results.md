# PA5 Manual Functional Test Execution Results — F02/UC-001
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly

Initial execution date: `2026-12-11` | Retest date: `2026-12-12`
Scope: Initial execution covered `TC-F02-01`, `TC-F02-02`, and `TC-F02-10`. The `2026-12-12` retest covered `TC-F02-01` through `TC-F02-10`; `TC-F02-08` and `TC-F02-09` were blocked before execution.

## 1. Feature Summary

Latest recorded status after retest (2026-12-12, including TC-F02-05 authorization, TC-F02-07 cross-organization evidence, and TC-F02-08/09 blockers):

| Feature / Use Case | Owner | Total Cases | Passed | Failed | Blocked | In Progress | Not Run | Pass Rate |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| `F02/UC-001` Manage Counseling Teams | Le Duy Tai | 10 | 8 | 0 | 2 | 0 | 0 | 100% (8/8 completed) |

Pass rate counts completed cases only. The initial Fail for `TC-F02-01` and `TC-F02-10` and Blocked result for `TC-F02-02` remain in the execution history; each passed in its retest. `TC-F02-05` passed on follow-up manual authorization checks; its earlier In Progress observation is retained below. `TC-F02-06` is counted once as Pass; additional evidence confirms an out-of-scope Team Beta ID request returned HTTP 404 without team data. `TC-F02-07` passed its cross-organization access checks. `TC-F02-08` and `TC-F02-09` are currently Blocked because team disbandment is not available; neither is recorded as Pass or Fail.

## 2. Detailed Execution Log

| Test Case ID | Test Date | Run | Tester | Result / Progress | Actual Result | Linked Bug ID |
|---|---|---|---|---|---|---|
| `TC-F02-01` | 2026-12-11 | Initial | Le Duy Tai | Fail | Synthetic admin opened `/users` through **“Nhân sự & Nhóm”**. The page showed only the staff list; no team list or **Create Team** button was available, so the remaining test steps could not be performed. No team was created and no data was changed. [Evidence](evidence/TC-F02-01-users-list-no-team-controls.png). | `BUG-002` |
| `TC-F02-02` | 2026-12-11 | Initial | Le Duy Tai | Blocked | At **“Nhân sự & Nhóm”**, only the staff list was visible; no **Create Team** form was available. The missing/invalid team-data scenarios could not be attempted. | `BUG-002` |
| `TC-F02-10` | 2026-12-11 | Initial | Le Duy Tai | Fail | At `/register`, the Counselor form allowed selecting only `Synthetic Team A` by name; it did not display or allow entry of a Team ID. The request for `PA5 Requester` (`pa5-requester@example.test`) was submitted successfully. The app did not sign in automatically and redirected to the request-withdrawal page. While the request was pending, a sign-in attempt displayed `Sign-in required or session is invalid`. The Manager for Synthetic Team A saw the pending request in the queue with the fields shown there, approved it once, and the request disappeared from the pending list. The first Counselor could sign in after approval. A second request for `pa5-withdrawal@example.test` was withdrawn successfully; a subsequent sign-in attempt displayed `Sign-in required or session is invalid`. The approval and withdrawal steps worked as observed. **Fail reason:** team selection by name does not meet the PA5 requirement to use Team ID for the request. | `BUG-003` |
| `TC-F02-01` | 2026-12-12 | Retest | Le Duy Tai | Pass | Admin created a valid team. The system generated its Team ID, and the team appeared exactly once in the list. | `BUG-002` |
| `TC-F02-02` | 2026-12-12 | Retest | Le Duy Tai | Pass | A one-character name, a name containing only spaces, and a 501-character description were each rejected. No team was created. | `BUG-002` |
| `TC-F02-03` | 2026-12-12 | Retest | Le Duy Tai | Pass | A duplicate team name differing only by letter case was rejected. No duplicate team was created. | — |
| `TC-F02-04` | 2026-12-12 | Retest | Le Duy Tai | Pass | Editing the team was saved successfully, and its Team ID remained unchanged. | — |
| `TC-F02-05` | 2026-12-12 | Retest | Le Duy Tai | In Progress | **Manual UI evidence:** Signed in as Manager and opened **“Nhân sự & Nhóm”**. The page showed Synthetic Team A and its information in a read-only view, with no controls to create, edit, or disband a team. Direct API permissions and team disbandment were not tested; this case remains in progress. The integration harness result of 133/133 PASS is separate and is not evidence that this manual case passed. | — |
| `TC-F02-05` | 2026-12-12 | Retest — authorization checks | Le Duy Tai | Pass | **Manual evidence:** As Manager, the user interface showed no create, edit, or disband controls. `POST /api/teams`, `PATCH` of the current team, and `DELETE` of the current team each returned HTTP 403 in the Manager session. After reloading, Synthetic Team A retained its name and Team ID, and no `Manager Created Team` team existed. These are manual observations; the integration harness result is separate. | — |
| `TC-F02-06` | 2026-12-12 | Retest | Le Duy Tai | Pass | The team outside the Manager's scope was not displayed. | — |
| `TC-F02-06` | 2026-12-12 | Retest — additional scope evidence | Le Duy Tai | Pass | The Manager saw Team A in the list. A direct request for Team Beta using its ID outside the Manager's scope returned HTTP 404 and did not display team data. | — |
| `TC-F02-07` | 2026-12-12 | Retest | Le Duy Tai | Pass | **Manual evidence:** The initial organization Admin did not see `Foreign Test Team` in the team list. A direct `GET` for the out-of-organization team returned HTTP 404. A `PATCH` request with a valid JSON payload also returned HTTP 404. A read-only query confirmed the team retained its original name, `Foreign Test Team`, and its original description. After the check, the synthetic organization/team were cleaned up with a `DELETE` scoped to the correct organization ID; `psql` confirmed `DELETE 1`. | — |
| `TC-F02-08` | 2026-12-12 | Retest | Le Duy Tai | Blocked | Team disbandment is not implemented. Admin `DELETE` currently returns HTTP 405, and the UI has no disbandment action, so this case could not be executed. This is a manual execution blocker; automated test results are not evidence for this case. | — |
| `TC-F02-09` | 2026-12-12 | Retest | Le Duy Tai | Blocked | This case requires a team that has been disbanded. It cannot be executed until `TC-F02-08` is available and team disbandment can be completed. This is a manual execution blocker; automated test results are not evidence for this case. | — |
| `TC-F02-10` | 2026-12-12 | Retest | Le Duy Tai | Pass | The Counselor entered a Team ID instead of selecting a team by name. The request was submitted; the app did not sign in automatically and redirected to the request-withdrawal page. The Manager of the same team saw and approved the request, and the pending queue was empty after approval. The Counselor could sign in. A read-only database query confirmed `is_active = true`, `team_id` is not NULL, and the team is `Synthetic Team A`. | `BUG-003` |

## 3. Bug Report

| Bug ID | Linked TC ID | Summary | Severity | Steps to Reproduce | Expected vs Actual | Owner | Status | Retest Date & Result |
|---|---|---|---|---|---|---|---|---|
| `BUG-002` | `TC-F02-01` | Admin cannot access team-management controls from “Nhân sự & Nhóm” | High | 1. Sign in as Synthetic admin.<br>2. Open **“Nhân sự & Nhóm”**.<br>3. Inspect the page at `/users`.<br>4. Attempt to locate the team list and **Create Team** action. | **Expected:** The Admin can open team management, choose **Create Team**, enter the requested team information, and submit it; the system creates an active team and generates its Team ID.<br>**Actual:** On the initial run, the page contained only the staff list and had no team list or **Create Team** button. The test could not continue to team creation. No team was created and no data was changed. [Evidence](evidence/TC-F02-01-users-list-no-team-controls.png). | Unassigned | Verified | 2026-12-12 — Pass |
| `BUG-003` | `TC-F02-10` | Counselor team request UI does not allow team selection by Team ID | Medium | 1. Open `/register` as a Guest.<br>2. Choose Counselor and open the request-to-join-team flow.<br>3. Inspect the available team selector and attempt to identify or enter a Team ID.<br>4. Submit a request for `Synthetic Team A`. | **Expected:** The Counselor can use the target team's system-generated Team ID to identify the team for the request; the Team ID does not grant access and Manager approval is still required.<br>**Actual:** The form offers `Synthetic Team A` by name and does not display or allow entry of a Team ID. Manager approval and the withdrawal flow were observed to work; the defect is the team selection method. | Unassigned | Verified | 2026-12-12 — Pass |

## 4. Evidence

![Screenshot of the Synthetic admin on `/users`, with “Nhân sự & Nhóm” selected and only the staff list visible](evidence/TC-F02-01-users-list-no-team-controls.png)
