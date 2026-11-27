# Feature Specification: F07 Lead-to-Student Conversion
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

| Field | Value |
|---|---|
| Project | Nexus CRM / Group 07 / PA4 |
| Use case | F07/UC-001 |
| Vision requirement | FR-035 |
| Related workflow | F07/UC-002 - class-intake enrollment |
| Status | Implemented and locally verified; peer review pending |
| Specification | [Use-case specification](../../../docs/management/PAs/PA4/D_Use_Case_Specifications/F07/UC-001_Convert_Lead_To_Student.md) |

## Scope
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

An authorized Counselor or Manager converts an eligible Lead into a Student,
optionally links a Guardian, and continues to class selection. Conversion and
class-intake enrollment are separate transactions. The conversion contract is
`POST /api/leads/:id/convert`; the response contains `student`, `leadId`, and `stage`.

## User stories and acceptance scenarios
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

### US1 - Create a Student from an eligible Lead
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

As a Counselor or Manager, I can review the Lead's prefilled learner details and
create the Student record used by the enrollment workflow.

1. Given an accessible, unarchived Lead in Consulting or Trial, submitting valid
   learner details creates one active Student with a UUID and the Lead's owner.
2. Guardian information may be omitted. Successful conversion then creates no
   Guardian or Student-Guardian link.
3. After conversion, the Lead stores the Student reference and conversion time,
   increments its version, and retains its current pipeline stage.
4. A conversion attempt for an already converted Lead returns HTTP 409 and does
   not create another Student, including under concurrent requests.

### US2 - Link an optional Guardian
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

As a Counselor or Manager, I can record a Guardian while creating the Student.

1. Guardian name is required when Guardian phone, email, or relationship is supplied.
2. A supplied nonblank Guardian name creates or links a Guardian. Relationship,
   phone, and email remain optional.
3. A matching normalized phone reuses a Guardian in the same organization without
   overwriting that Guardian's existing profile. Without a phone match, a new
   Guardian is created. The association is marked as primary.
4. Sharing a Guardian does not merge Students or expose another Student's data.

### US3 - Continue enrollment using the saved Student
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

As a Counselor or Manager, I can continue class selection after conversion,
including after closing and reopening the dialog.

1. Successful conversion moves the dialog to Choose a class and immediately
   updates the parent Lead's Student reference and action display.
2. Closing and reopening after conversion resumes class selection for the saved
   Student without another conversion request or a page reload.
3. Closing before submitting conversion saves no Student or Guardian.
4. Lead details are refreshed after conversion. A refresh failure retains the
   saved Student reference and displays a refresh-specific error.
5. Registration uses the existing `POST /api/leads/:id/registrations` endpoint.
   Only successful registration changes the Lead stage to Enrolled.

## Functional requirements
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

| ID | Requirement |
|---|---|
| CONV-001 | Allow conversion only for authenticated Counselors/Managers with writable Lead access in their organization; exclude archived Leads. |
| CONV-002 | Require a trimmed Student name of 1-200 characters. Accept optional date of birth, phone, and email. |
| CONV-003 | Accept optional Guardian information; require a Guardian name when other Guardian information is provided. |
| CONV-004 | Normalize supplied phone numbers to Vietnam international format (`+84`) and emails to trimmed lowercase values; reject invalid nonblank values. |
| CONV-005 | Save Student, optional Guardian/link, Lead reference/version, and conversion audit atomically. Roll back on a transaction failure. |
| CONV-006 | Serialize conversion of the same Lead and same-organization Guardian phone reuse. |
| CONV-007 | Preserve the Lead stage and existing stage history during conversion. |
| CONV-008 | Keep the UI's conversion state synchronized with the saved Student and refresh authoritative Lead details. |

## Data and interfaces
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

- `students`: UUID, organization, name, optional contacts/date of birth, owner,
  active status, and timestamps.
- `guardians`: optional contact profile, reused by normalized phone within the
  organization when a match exists.
- `student_guardians`: Student/Guardian association, optional relationship, and
  `is_primary = true` for the conversion association.
- `leads`: `converted_student_id`, `converted_at`, `updated_at`, and `version`.
- `audit_logs`: one committed `convert` event referencing the Lead and Student.
- Successful API response: HTTP 201. Invalid input: 400; unauthenticated: 401;
  excluded role: 403; inaccessible/archived Lead: 404; conversion/state conflict:
  409; transaction failure: 500. Database unavailability may return 503.

## Success criteria
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

- Conversion with and without a Guardian persists the expected records.
- Invalid and unauthorized requests leave the conversion state unchanged.
- Concurrent requests create one Student and one conversion audit.
- Audit failure rolls back conversion records and Lead changes.
- The saved Student is accepted by the class-intake enrollment API.
- Closing/reopening class selection preserves the saved conversion state.
- The frontend compiles successfully.
