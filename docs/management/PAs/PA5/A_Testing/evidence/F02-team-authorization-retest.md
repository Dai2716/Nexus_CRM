# F02 team authorization retest
Performed by: Assisted local execution | Reviewed by: Assisted review for Le Duy Tai | Edited by: Assisted update

**Date:** 2026-12-28 (ICT). **Environment:** Chrome, Node.js, and isolated PostgreSQL 16 with synthetic accounts and teams.

| Case | Check | Observed result |
|---|---|---|
| TC-F02-05 | Save the Manager's active team in Chrome | The page opened the assigned team and offered **Edit team information**. Saving the name `Synthetic Team A Updated` and description `PA5 Manager edit verification` showed the success message. Reloading still displayed both values. There were no create or disband controls in the Manager view. |
| TC-F02-05 | Verify the role boundaries through the API | Own-team edit returned HTTP 200, with the same Team ID and Counselor membership. Creating or disbanding a team as Manager returned HTTP 403. Editing another team returned HTTP 404. The staff suite also verified that denied writes leave organization data unchanged. |
| TC-F02-09 | Confirm the initial Admin disband and reopen the retained record | With `TEAM_DISBANDMENT_ENABLED=true`, the first Admin disband returned HTTP 200. The Admin could still read the disbanded team, and the Manager could still read its snapshot. |
| TC-F02-09 | Verify rejection and preservation after disbandment | Editing the disbanded team returned HTTP 409 for both Admin and its Manager. Supplying `is_active: true` in an Admin update returned HTTP 400. Repeating the Admin disband returned HTTP 409. The complete team record, final snapshot, and single disband audit event were unchanged. |

The focused team management, staff, and dashboard run passed **22/22**. A second run of the team management suite with `TEAM_DISBANDMENT_ENABLED=true` passed **10/10** and covered both Admin disband attempts through HTTP. The frontend production build also completed successfully.
