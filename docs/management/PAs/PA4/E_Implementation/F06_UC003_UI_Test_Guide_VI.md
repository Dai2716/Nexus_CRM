# UI Test Guide — F06/UC-003 Placement / Trial Scheduling
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly (Scrum Meeting 3, 2026-11-28) | Edited by: Codex under user direction

| Field | Details |
|---|---|
| Scope | Manual checks of the F06/UC-003 workflows displayed in the browser |
| Environment | Test/development with synthetic data; do not test in production |
| Behavior source | [Part A F06/UC-003](../D_Use_Case_Specifications/F06/UC-003_Schedule_Placement_and_Trial.md), FR-034 and DEC-09 |
| Status | Executed on the merged build. Scheduling, dialog cancellation, and timezone display were confirmed by the team at Scrum Meeting 3 (2026-11-28). Individual results for steps A–F were not recorded separately. |

UI labels below are given in English. When the UI is set to Vietnamese, use the corresponding translated controls.

---

## 1. Preparation
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Open Nexus CRM and sign in with a **Counselor** or **Manager** account.
2. Open **Leads** → select a Lead the account is permitted to view, at the **Consulting** or **Trial** stage.
3. If no suitable Lead exists, use synthetic data available in the test environment, or create a test Lead and move it to Consulting through the UI workflow. Do not use real learner records.
4. Choose an available future time slot. The input timezone is **Asia/Ho_Chi_Minh**.

## 2. A — Check language switching on the Lead page
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Select **English** in the sidebar.
2. Confirm that the same Lead page remains open without reloading or returning to the Dashboard, and that its headings and buttons change to English.
3. Select the **Vietnamese** language button.
4. Confirm that the content immediately switches back to Vietnamese on the same Lead, without requiring a refresh.
5. Keep the UI in Vietnamese for the following checks.

## 3. B — Open the dialog and check cancellation
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. On Lead Details, select **Schedule Placement Test / Trial Class**.
2. Confirm that the dialog includes the appointment type, assigned Counselor, start and end times, room, reminder notice, and confirmation button.
3. Select **Cancel** or **Close**.
4. Confirm that the dialog closes and that no new appointment appears in the **Appointment timeline** or **Appointments calendar**.

## 4. C — Counselor successfully schedules a Placement Test
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. As a Counselor, reopen the dialog. Confirm that the signed-in Counselor is selected by default.
2. Select **Placement Test**.
3. If another active Counselor on the same team is listed, select that person once to check same-team selection. To check the default selection, select yourself again.
4. Choose a start date and time and a later end time, and enter a test room.
5. Select **Confirm Appointment**.
6. Confirm that the dialog closes and the new appointment appears in the Lead's **Appointment timeline**.
7. Open **Tasks** from the sidebar. Confirm that a call reminder for the Lead exists, with a deadline equal to the appointment start time, and is assigned to the selected Counselor.
8. Open **Appointments calendar** from the sidebar. Confirm that the date and time, appointment type, Lead, room, and Counselor are displayed.
9. Switch to English and back to Vietnamese directly on the calendar page. Check the heading, empty state if applicable, and date/time formatting for the selected language. Confirm that the page does not navigate away.

## 5. D — Manager must select a Counselor
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Sign out, sign in as a **Manager** on the test Lead's team, and reopen the Lead.
2. Select **Schedule Placement Test / Trial Class**.
3. Confirm that the Counselor field has not automatically selected someone for the Manager.
4. Try to select **Confirm Appointment** without choosing a Counselor. The button must be disabled or the UI must prevent submission.
5. Select an active Counselor on the same team, enter a different available test time slot and room, and confirm.
6. Check that the timeline and calendar display the selected Counselor correctly.

## 6. E — Check invalid time intervals
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Open the dialog on the test Lead.
2. Set the start and end times to the same value, and complete the remaining fields.
3. Select **Confirm Appointment**.
4. Confirm that the system rejects the request and keeps the dialog open for correction, with no new appointment in the timeline or calendar.
5. Repeat with an end time earlier than the start time if the UI allows it.

## 7. F — Check overlapping appointments
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. Use a test Lead with an appointment created in check C or D.
2. Open the dialog and choose a time slot overlapping that appointment. You can use the same Counselor on another Lead or the same Lead as the earlier appointment.
3. Select **Confirm Appointment**.
4. Confirm that the UI displays a conflict message in the selected language, preserves the entered values, and does not create a second appointment.
5. Switch from Vietnamese → English → Vietnamese while the dialog remains open. Confirm that the dialog stays open and its content updates to the new language.
6. Select **Cancel** to end the conflict workflow.

## 8. G — Record results
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Record PASS/FAIL separately for checks A–F, the account role used, test Lead, browser timezone, and screenshots if required by the submission process. Do not mark browser verification complete in the [verification record](Source_Code/src/specs/006-pa3-lead-management/verification.md) until the steps have actually been executed.

Database, audit, and reminder rollback checks, cross-team/organization access checks, and record-count checks are covered by focused API acceptance T052. They cannot be fully verified through the UI alone.
