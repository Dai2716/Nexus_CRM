# Use-Case Specification: UC-LM-08 — Assign and Reassign Leads

Performed by: Nguyen Quang Huy | Reviewed by: Tran Ngoc Truc Ly | Edited by: Nguyen Quang Huy

**Translation note:** English version of the Group 07 specification. The flow uses the approved required-owner policy: leads already have an owner, and assignment changes that owner.

| Field | Value |
|---|---|
| Project / group | Nexus_CRM / Group 07 |
| Version / date | 1.0 / 2026-11-04 (English translation) |
| Primary actor | Admissions Manager |
| Related functional requirements | F02 (Team & Assignment), F03 (Lead Management), DEC-02, DEC-08, G3 (BE-23) |

## 1. Brief description

An Admissions Manager assigns or reassigns one or more leads to a Counselor. The system shows each eligible Counselor's current workload to support balanced assignment, updates access according to lead ownership, transfers open tasks and appointments, and records the handover in assignment history and the audit log.

## 2. Actors

- **Admissions Manager:** May view unassigned leads across the organization and assign them to an active Counselor on the Manager's team. Reassignment is limited to leads and Counselors within the Manager's team.
- **Supporting systems:** In-app notification delivery; activity, assignment-history, and audit logging.

Counselors cannot assign or reassign leads.

## 3. Preconditions

1. The user is authenticated as a Manager.
2. Each selected lead is either unassigned or within the Manager's team. All Managers may access the organization-wide unassigned-lead queue.
3. At least one active Counselor is available on the Manager's team.

## 4. Trigger

The actor selects one or more leads in the Lead List and chooses **Assign** or **Bulk Assign**.

## 5. Basic flow — main success scenario

1. The actor opens the Lead List and applies any needed filters.
2. The actor selects three leads and chooses **Assign (3 leads)**.
3. The system opens an assignment dialog showing the selected leads, interested courses, eligible Counselors, current workload, and a handover-note field.
4. The actor chooses Counselor **Le Thi C**, enters a handover note, and confirms.
5. The system verifies that the selected Counselor is active and on the Manager's team, and that every lead is still available at its expected version. Unassigned leads may be assigned by any Manager; an already assigned lead may be reassigned only by a Manager within that lead's team.
6. The system starts one database transaction and:
   - Updates all selected leads' `owner_id`, timestamp, and version.
   - Transfers open tasks and scheduled appointments associated with those leads.
   - Appends one assignment-history event per lead, including prior/new owners, actor, note, and shared bulk-operation ID.
   - Writes the required audit events and notification-outbox intents.
   - Commits all changes atomically.
7. After commit, the system delivers in-app notifications to the new owner, reports delivery state, closes the dialog, and refreshes the list.

## 6. Alternative flows and exceptions

### 6.1 The selected Counselor is inactive or has moved teams

- **Branch:** Step 5 of the basic flow.
- The system detects that the selected Counselor is no longer active or eligible.
- It rejects the operation without changing leads or related work and explains that the assignee is unavailable.
- The actor selects another eligible Counselor or cancels.

### 6.2 The selected Counselor is outside the Manager's team

- **Branch:** Step 5 of the basic flow.
- The request names a Counselor on another team.
- The system returns `403 Forbidden`; no lead or related-work data changes.
- The Manager selects an active Counselor on the Manager's team.

### 6.3 Concurrent reassignment or stale version

- **Branch:** Step 5 of the basic flow.
- A selected lead has changed since the list was loaded.
- The system returns a conflict and leaves every lead in the bulk request unchanged.
- The actor reloads the current list and retries with current versions if appropriate.

### 6.4 Reassigning an Enrolled or Lost lead

- **Branch:** Step 3 of the basic flow.
- The system requires a handover note of at least 10 characters for any Enrolled or Lost lead in the selection.
- The actor supplies the reason and confirms; otherwise the request is rejected without partial changes.

## 7. Postconditions

### Success guarantee

- All selected leads are owned by the chosen Counselor and are accessible within the new owner's authorized scope.
- Open tasks and scheduled appointments transfer with the leads; completed history remains unchanged.
- Each assignment has an immutable handover-history entry and required audit record.
- Notification intents are committed atomically with the assignment and delivery occurs after commit.

### Minimal guarantee / failure outcome

- If the operation fails or is cancelled, previous owners remain unchanged.
- No partial updates occur to leads, tasks, appointments, assignment history, or audit records.
- A post-commit notification failure does not roll back the completed assignment; its outbox entry remains retryable.

## 8. Special requirements

- **History retention (DEC-08):** Reassignment must not delete or alter completed activities, calls, tasks, or appointments belonging to the prior owner.
- **Authorization (DEC-02):** Only Managers may assign or reassign. All Managers may access unassigned leads across the organization, but each assignment target and each reassignment must remain within the acting Manager's team.
- **Atomicity:** A bulk request contains 1–50 leads. A stale or invalid record rejects the entire request.
- **Response time:** Bulk assignment of up to 50 leads should complete in under one second under the agreed load conditions (SC-005).

## 9. Extension points and related use cases

| Relationship | Location | Related use case | Behavior |
|---|---|---|---|
| Include | Step 5 | `UC-001: Login & Authentication` | Validate the session and Manager authority. |
| Extend | Step 6 | `UC-011: Record Activity & Timeline` | Record the handover event in lead history. |
| Extend | Step 6 | `UC-004: View Audit Log` | Record assignment changes in the audit log. |

## 10. UI prototype evidence

| Screen | Name | Flow / branch | Prototype asset |
|---|---|---|---|
| UI-01 | Lead Assignment & Counselor Workload Dialog | Basic flow, steps 1–4 | [Open PNG](../Prototypes/F03/UC-008/UI-01_Lead-Assignment-Dialog.png) |

### Screen 1 — Lead Assignment & Counselor Workload Dialog

![Screen 1 — Lead Assignment & Counselor Workload Dialog](../Prototypes/F03/UC-008/UI-01_Lead-Assignment-Dialog.png)

## 11. Glossary

- **Counselor workload:** The Counselor's current number of active leads in New, Contacted, Consulting, or Trial.
- **Explicit handover (DEC-08):** An ownership change with an attributable history record; after reassignment, the prior owner no longer has access through lead ownership scope.