# Use-Case Specification: F07/UC-001 - Convert Lead to Student
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Version / date | 1.1 / 2026-11-27 |
| Primary actors | Admissions Counselor (ACT-01), Admissions Manager (ACT-02) |
| Functional requirement | FR-035 - Lead conversion and Guardian linkage |
| Status | Ready for peer review |

## 1. Brief description
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

Convert an eligible Lead into an active Student, optionally create or reuse a
Guardian profile, and make the Student available for class-intake enrollment.
Conversion creates a UUID Student identifier and preserves the Lead pipeline stage.

## 2. Actors
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

- Counselor: converts an assigned Lead within writable access scope.
- Manager: converts an owned Lead within the Manager's team scope.
- Student and Guardian: people represented by records; they do not perform this
  use case directly or require application accounts.

## 3. Preconditions
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

1. The actor has a valid authenticated Counselor or Manager session.
2. The Lead belongs to the actor's organization and writable scope, is not
   archived, and has no `converted_student_id`.
3. The Lead stage is Consulting or Trial.

## 4. Trigger
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

On Lead Details, the actor selects **Convert and register in a class**.

## 5. Basic flow
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

1. The system opens **Convert Lead to Student** and prefills available Student
   name, date of birth, phone/email, and Guardian name/contact information.
2. The actor reviews the Student details and optionally enters Guardian details.
3. The actor selects **Continue: choose class**.
4. The system validates the payload and normalizes supplied phone/email values.
5. In one transaction, the system locks and rechecks the Lead; creates an active
   Student using the Lead's organization and owner; optionally creates or reuses
   a Guardian and inserts a primary association; saves the Lead's Student
   reference and conversion time; increments Lead version; and records the audit.
6. The system commits and returns the Student. The Lead remains Consulting/Trial.
7. The system updates Lead Details and displays **Choose a class**. Enrollment
   continues as the separate F07/UC-002 workflow.

## 6. Alternative flows and exceptions
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

| Condition | System behavior | Outcome |
|---|---|---|
| Guardian omitted or all Guardian fields left blank | Creates the Student without a Guardian/link. | Continues to class selection. |
| Guardian phone matches an existing same-organization profile | Reuses that Guardian automatically and leaves its existing profile fields unchanged. | Links the new Student; does not merge Students or display other Student records. |
| Guardian supplied without a phone | Creates a Guardian when a nonblank Guardian name is supplied. | No phone-based reuse check is possible. |
| Missing Student name, invalid date/contact, or Guardian contact/relationship without Guardian name | Rejects the request with HTTP 400; retains entered form values for correction. | No conversion records are saved. |
| Lead already converted or no longer Consulting/Trial | Rejects with HTTP 409. | No duplicate Student is created; the actor can close/reload Lead Details. |
| Session expired, role excluded, or Lead inaccessible/archived | Authentication/authorization rejects the request (401/403), or scoped lookup returns 404. | No conversion occurs. |
| Transaction or audit write fails before commit | Rolls back the Student, optional Guardian/link, and Lead updates. | Displays an error and allows correction/retry. |
| Actor closes or cancels before submitting | Discards unsubmitted form values. | No Student or Guardian is created. |
| Actor closes after successful conversion but before enrollment | Keeps the committed Student and optional Guardian/link. | **Continue class registration** reopens class selection for the saved Student. |
| Lead detail refresh fails after successful conversion | Keeps the saved Student reference and displays a refresh error. | Conversion remains successful; reload is required before relying on refreshed Lead version information. |

## 7. Postconditions
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

- Success: one active Student exists; the Lead stores its UUID and conversion
  time; optional Guardian linkage and the conversion audit are committed.
- Conversion alone does not allocate a class seat, create a registration, change
  the Lead stage, or append a stage-transition history event.
- A failed transaction leaves conversion records and Lead version unchanged.
- Cancellation of class selection after conversion does not undo conversion.

## 8. Data and business rules
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

| Field / rule | Validation and behavior |
|---|---|
| Student full name | Required; trimmed; 1-200 characters. |
| Student date of birth | Optional; valid ISO date when supplied. |
| Student phone/email | Optional; supplied values must pass phone/email validation. |
| Guardian profile | Optional. A nonblank name is required when phone, email, or relationship is provided. |
| Guardian name / relationship | Name: maximum 200 characters; relationship: optional, maximum 80 characters. |
| Phone normalization | Accepts supported domestic `0` and international `84`/`+84` forms; stores `+84` followed by nine digits. |
| Email normalization | Valid nonblank email, maximum 320 characters; trimmed and lowercased. |
| Ownership | Student inherits the Lead owner; actor and organization are obtained from the authenticated session. |
| Atomicity | Student, optional Guardian/link, Lead update, and audit share one transaction. |
| Concurrency | Locks the Lead for conversion and serializes same-organization Guardian phone reuse. |

## 9. Interfaces and related workflows
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

| Interface | Contract |
|---|---|
| `POST /api/leads/:id/convert` | Body: required `student` object and optional `guardian` object. Unknown properties are rejected. Success: HTTP 201 with `student`, `leadId`, and `stage`. |
| F01/UC-002 | Authentication precondition. |
| F07/UC-002 | Uses the saved Student for class-intake enrollment. |
| `students`, `guardians`, `student_guardians`, `leads`, `audit_logs` | Persistent conversion records. |

## 10. UI states
Performed by: Tran Ngoc Truc Ly (AI-assisted) | Reviewed by: Pending - Le Duy Tai | Edited by: Codex under Tran Ngoc Truc Ly's direction

| State | Visible behavior |
|---|---|
| Eligible Lead | **Convert and register in a class** action. |
| Conversion form | Student fields, **Guardian (optional)** fields, Continue, Cancel, and Close actions. |
| Saving | Submission button disabled; **Saving...** label. |
| Error | Error message displayed in the form; values retained. |
| Converted Lead | **Continue class registration** action; dialog starts at **Choose a class**. |
