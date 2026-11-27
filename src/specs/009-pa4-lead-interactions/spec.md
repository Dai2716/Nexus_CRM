# Feature Specification: PA4 Lead Interaction Logging and Timeline

**Feature Branch**: `codex/f06-uc001-speckit`  
**Created**: 2026-11-27  
**Status**: Draft  
**Input**: PA4 F06/UC-001 implementation, traced to the approved PA3 use case specification.

## Scope and source of truth

This feature covers recording and reviewing append-only interactions on an accessible Lead. Its approved behavior source is `docs/management/PAs/PA3/D_Use_Case_Specifications/F06/UC-001_Log_Lead_Interaction.md`, together with the Lead access scope decision DEC-02. The PA4 task is SCRUM-66 / F06/UC-001, assigned to Le Duy Tai. The PA3 use case and project policy are authoritative where existing code differs.

Only authenticated Admissions Counselors and Admissions Managers with access to the Lead may use this feature. Admin is not an authorized actor for Lead interactions. This feature adds no edit/delete interaction flow and does not change stage or assignment history.

## User Scenarios & Testing

### User Story 1 — Review a Lead's interaction timeline (Priority: P1)

As an authorized Admissions Counselor or Admissions Manager, I want to review a Lead's interaction history so I can understand prior communication and continue the admissions conversation.

**Why this priority**: Staff need prior context before contacting or handing off a Lead.

**Independent Test**: Open a Lead within the user's allowed scope and verify the timeline shows its interaction records newest first with type, local time, author, and summary. Verify inaccessible Leads are not disclosed.

**Acceptance Scenarios**:

1. **Given** an authenticated Counselor or Manager with read access to a Lead, **When** they open the Lead details, **Then** the interaction timeline shows the available interactions newest first with type, timestamp in `Asia/Ho_Chi_Minh`, author, and summary.
2. **Given** an authenticated staff member without Lead scope, **When** they request the timeline, **Then** access is denied without exposing interaction data.
3. **Given** an unsupported role such as Admin, **When** they request the Lead interaction timeline, **Then** access is denied.
4. **Given** a Lead with no interactions, **When** an authorized user opens its details, **Then** the page shows a clear empty state.

### User Story 2 — Record an interaction (Priority: P1)

As an authorized Admissions Counselor or Admissions Manager, I want to record a call, meeting, or note against a Lead so the conversation is retained for future work.

**Why this priority**: Capturing the interaction is the core outcome of F06/UC-001.

**Independent Test**: Submit each supported interaction type with valid text, then verify it is saved once with the signed-in user as author and appears at the top of the timeline without a full-page reload.

**Acceptance Scenarios**:

1. **Given** an authorized user viewing an editable Lead, **When** they open the entry form, **Then** Call is selected by default and Call, Meeting, and Note are available.
2. **Given** a non-empty summary of at most 2,000 characters, **When** the user saves it, **Then** one interaction is recorded with the current signed-in user as author and a server-generated timestamp, and it appears at the top of the timeline without reloading the page.
3. **Given** a summary containing only whitespace or more than 2,000 characters, **When** the user attempts to save, **Then** the record is rejected, an understandable validation message is shown, and the text remains available for correction.
4. **Given** a request that supplies a different author, **When** it is submitted, **Then** the supplied author is rejected or ignored and the authenticated user remains the author.
5. **Given** a Lead that is archived, reassigned outside the user's write scope, or otherwise not writable, **When** the user attempts to save, **Then** the write is denied and no interaction is created.
6. **Given** the user cancels entry, **When** they close the form, **Then** no interaction is saved and the timeline is unchanged.

### User Story 3 — Recover safely from a failed save (Priority: P1)

As an authorized staff member, I want a failed save to leave both the timeline and audit history consistent so I can retry without losing my note.

**Why this priority**: Interaction records are retained business history and must not be partially committed.

**Independent Test**: Cause the interaction or audit write to fail and verify neither mutation is committed and the entered summary remains available to retry.

**Acceptance Scenarios**:

1. **Given** saving the interaction or its audit event fails, **When** the operation completes, **Then** both writes are rolled back, no timeline entry appears, and the entered summary remains in the form with an error message.
2. **Given** an interaction has been successfully recorded, **When** a user attempts to edit or hard-delete it through the UI or a shared activity operation, **Then** the existing append-only policy is enforced and the history remains unchanged.

### Edge Cases

- A user submits a summary with leading/trailing whitespace: trim it before validation and persistence; reject it if empty after trimming.
- The summary is exactly 2,000 characters: accept it; reject 2,001 characters.
- Lead access changes between opening details and saving: re-check server-side authorization at write time.
- The Lead becomes archived before saving: reject the write.
- The user session expires: reject the request and do not persist an interaction.
- An audit write fails after the interaction insert: roll back the interaction.
- The read-only timeline request includes an invalid Lead identifier: return the established validation error without a database mutation.

## Requirements

### Functional Requirements

- **FR-001**: The system MUST allow only authenticated Admissions Counselors and Admissions Managers with the applicable Lead scope to read interaction history.
- **FR-002**: The system MUST display interactions in reverse chronological order with type, timestamp, author, and summary.
- **FR-003**: The system MUST display timestamps in the `Asia/Ho_Chi_Minh` timezone.
- **FR-004**: The system MUST provide Call, Meeting, and Note entry types, with Call selected by default.
- **FR-005**: The system MUST require a summary that is non-empty after trimming and no longer than 2,000 characters.
- **FR-006**: The system MUST derive interaction authorship from the authenticated session and MUST NOT trust an author supplied by the client.
- **FR-007**: The system MUST re-check Lead read/write scope and archived status on the server for each operation.
- **FR-008**: The system MUST persist an interaction and its audit event atomically; failure of either MUST leave neither committed.
- **FR-009**: The system MUST add a successful interaction to the visible timeline without a full-page reload.
- **FR-010**: The system MUST preserve entered content after validation or save failure so the user can correct or retry.
- **FR-011**: The system MUST prevent editing and hard deletion of interaction history through this feature and shared activity operations.
- **FR-012**: The system MUST leave existing Lead stage history and assignment history behavior unchanged.
- **FR-013**: The system MUST show an empty state when an authorized Lead has no interaction history.

### Key Entities

- **Lead**: The admissions prospect to which an interaction belongs; has an organization boundary, access scope, and archived state.
- **Interaction**: An append-only event with type, summary, timestamp, author, and parent Lead.
- **Staff user**: The authenticated Counselor or Manager who reads or records an interaction.
- **Audit event**: A durable record of the interaction creation, committed atomically with the interaction.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Authorized users can view the interaction timeline with all four required details (type, local timestamp, author, summary) and newest-first ordering.
- **SC-002**: A valid interaction is visible at the top of the timeline after one save, without a full-page reload.
- **SC-003**: All invalid-summary boundary cases (trimmed empty, 2,001 characters) are rejected, while a 2,000-character summary is accepted.
- **SC-004**: Requests by a user outside Lead scope, an unauthorized role, or for an archived Lead create no interaction.
- **SC-005**: If either interaction or audit persistence fails, zero of the paired records are committed.
- **SC-006**: No UI or shared activity operation can modify or hard-delete a Lead interaction.

## Assumptions

- Authentication, staff roles, organization isolation, and Lead scope are provided by existing project behavior and are enforced server-side.
- The approved UC-001 and DEC-02 are authoritative for actor access and workflow behavior.
- The app's existing language selection determines localized UI text; this feature does not change the product's language policy.
- Existing persistence and audit facilities are reused; this feature does not introduce a new database schema unless planning finds a verified gap.
- “Interaction” maps to the existing activity-history concept in the running application; the implementation plan must document the exact persisted representation.
- Admin remains present in the product and administrative surfaces, but is not granted Lead interaction access by this feature.
