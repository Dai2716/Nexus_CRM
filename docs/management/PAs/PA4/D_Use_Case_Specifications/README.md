# Revised Use-Case Specifications — PA4
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

These specifications form the revised use-case submission for Part A together with the [Use Case Model](../C_Use_Case_Model/Use_Case_Model.md).

This section covers the six use cases delivered in PA4. The [Use-Case Model](../C_Use_Case_Model/Use_Case_Model.md) retains the project's full requirements map. [Changes.md](../Changes.md#d-part-a-revisions-by-document) records revisions by document.

## PA3 baseline and PA4 delivery
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

| Use case | PA3 specification | PA4 implementation | Verification or remaining gap |
|---|---|---|---|
| [F06/UC-001 Lead interaction](F06/UC-001_Log_Lead_Interaction.md) | Record a call, meeting or note and view interaction history. | The timeline shows newest entries first. The app validates a trimmed 1–2,000 character summary and saves the append-only activity and audit event together. | Implementation and integration tests are present. |
| [F06/UC-002 Follow-up tasks](F06/UC-002_Manage_Follow_Up_Tasks.md) | Create, reschedule and complete follow-ups. Overdue applies to expired tasks in `todo`. | The active Counselor who owns the Lead receives the task. The API supports scoped, audited soft cancellation, and the Tasks list supports search. | The deadline form and list use the browser time zone. PA3 requires GMT+7. |
| [F06/UC-003 Placement or trial scheduling](F06/UC-003_Schedule_Placement_and_Trial.md) | Schedule an appointment after checking time conflicts. Record it in the Lead timeline and create a reminder. | Consulting and Trial Leads can be scheduled with eligible Counselors. The app checks overlaps and commits the appointment, reminder, activity and audit together. Appointments appear on the calendar. | Scheduling and closing before submission passed. Browser UI acceptance was completed per team confirmation. |
| [F07/UC-001 Lead conversion](F07/UC-001_Convert_Lead_To_Student.md) | Create a Student and link a Guardian before class enrollment. | Guardian is optional. Conversion preserves the Lead stage and saves the Student before class selection. Staff can close and resume class selection later. | Specification approved. Conversion passed in the integrated app. |
| [F07/UC-002 Class enrollment](F07/UC-002_Enroll_Class_Intake.md) | Allocate a seat atomically and move the Lead to Enrolled. | The API checks intake status, recorded course interests, duplicates and seat capacity. Repeat enrollment in another eligible intake is supported for an Enrolled Lead. The dialog confirms success. | Enrollment passed in the integrated app. |
| [F07/UC-003 Registration cancellation](F07/UC-003_Cancel_Class_Registration.md) | A Manager cancels a registration with a reason, releases one seat and preserves the Lead stage. | The Manager cancels from Student Profile. The transaction stores the cancellation and audit. Duplicate cancellation returns HTTP 409. | Cancellation passed in the integrated app. |

See the [integrated verification record](../F_Reports/Weekly_Reports.md#integrated-build-verification) for test results.
