# Feature Specification: PA4 Follow-up Tasks & Overdue Management

**Feature Identifier**: `007-pa4-follow-up-tasks`  
**Use Case Traceability**: `F06/UC-002` (Manage Follow-up Tasks & Overdue Items)  
**Functional Requirement**: `FR-033`  
**Architectural Decisions**: `DEC-02` (Role & Scope Scoping), `DEC-09` (Time and Task Invariants)  
**Owner / Author**: Phan Le Thanh Nhan (M1)  
**Status**: Ready for Implementation  

---

## 1. Scope & Source of Truth

This specification defines the functional behavior, validation rules, state transitions, and access controls for **Follow-up Tasks & Overdue Items (`F06/UC-002`)** within the Nexus CRM system.

### Core Business Objectives:
1. Enable Admissions Counselors to schedule structured follow-up tasks linked to prospective students (leads).
2. Allow Admissions Managers to assign follow-up tasks to active counselors on their team for assigned leads.
3. Dynamically evaluate and display an `Overdue` warning flag for pending tasks whose deadline has expired (`status = 'todo' AND due_at < now()`).
4. Provide structured mechanisms to either reschedule overdue tasks to a future time or mark tasks as completed with a recorded outcome.
5. Record timeline interaction entries and immutable audit log records for task creation, rescheduling, and completion.

---

## 2. User Scenarios & Acceptance Criteria

### User Story 1 — Create Follow-up Task (Priority: P1; Basic Flow)
As an Admissions Counselor or Manager, I want to create a follow-up task for an assigned lead with a future due date and priority level, so that timely admissions counseling is maintained.

**Acceptance Scenarios**:
1. **Given** an authenticated user and an accessible active lead, **When** the user submits a task with non-empty `title`, priority in (`low`, `medium`, `high`), and `due_at > now()`, **Then** the system persists the task with status `todo`, associates it with the lead, sets the assignee to the lead owner, appends a timeline entry, and records an audit event.
2. **Given** a submitted deadline that is in the past (`due_at <= now()`), **When** the user submits, **Then** the system rejects the request with HTTP 400 and returns: *"The task deadline must be in the future."*
3. **Given** an empty title or invalid priority, **When** the user submits, **Then** the system rejects with HTTP 400 and preserves entered form fields.
4. **Given** an unassigned lead, **When** a Manager attempts to create a task, **Then** the system requires assigning the lead to an active counselor first.

### User Story 2 — Overdue Detection & Rescheduling (Priority: P1; Alternative Flow 6.1)
As an Admissions Counselor, I want the system to flag overdue tasks and allow me to reschedule them to a valid future time, so that delayed tasks are addressed without losing history.

**Acceptance Scenarios**:
1. **Given** a task with `status = 'todo'` and `due_at < now()`, **When** the task is queried, **Then** the system dynamically derives `is_overdue = true` without modifying stored database status.
2. **Given** a task with status in (`doing`, `done`, `closed`, `cancelled`), **When** its deadline has passed, **Then** `is_overdue` remains `false`.
3. **Given** an overdue task, **When** the counselor selects **Reschedule** and provides a valid future deadline (`new_due_at > now()`), **Then** the system updates `due_at`, logs an audit event (`task.reschedule`), appends a timeline event, and recalculates `is_overdue = false`.

### User Story 3 — Complete Task with Outcome Note (Priority: P1; Flow 6.1)
As an Admissions Counselor, I want to mark a follow-up task as complete and record the consultation outcome, so that the lead history reflects the completed action.

**Acceptance Scenarios**:
1. **Given** an open task (`todo` or `doing`), **When** the user marks it complete with an optional outcome summary, **Then** the system atomically updates `status = 'done'`, records `completed_at = now()`, stores the outcome text, and creates a corresponding interaction activity on the lead timeline.
2. **Given** a completed task, **When** viewed, **Then** it displays the completion timestamp and outcome notes. Completed tasks cannot be reopened except via creating a new explicit follow-up task.

### User Story 4 — Access Control and Data Scoping (Priority: P1; DEC-02)
As the security layer, I want to enforce strict role-based data boundaries, so that staff cannot access tasks outside their authorized scope.

**Acceptance Scenarios**:
1. **Admissions Counselor (`ACT-01`)**: Can only view, create, reschedule, or complete tasks assigned to themselves or associated with leads they own (`O`).
2. **Admissions Manager (`ACT-02`)**: Can view and manage tasks for all counselors within their managed team (`T`).
3. **System Admin**: Denied access completely (role abolished under `DEC-01`).
