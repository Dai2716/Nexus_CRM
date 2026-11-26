# Feature Specification: PA4 Student & Enrollment Management (F07)

**Feature Branch**: `feature/f07-student-enrollment`  
**Created**: 2026-11-26  
**Status**: Implemented  
**Related Vision & Use Cases**: F07/UC-001 (Convert Lead to Student), F07/UC-002 (Enroll in Class Intake), F07/UC-003 (Cancel Class Registration)

## Summary

Delivers end-to-end Student & Enrollment Management (F07) on top of the existing lead lifecycle:
- **F07/UC-001**: Convert a `consulting` or `trial` Lead into an official `Student` record with optional primary `Guardian` linking inside a single database transaction.
- **F07/UC-002**: Enroll a converted Student into an open `class_intake` with row-level locking (`FOR UPDATE`), real-time seat capacity check (`occupancy < capacity`), duplicate active registration prevention (`409 DUPLICATE_ACTIVE_REGISTRATION`), automatic Lead stage transition to `enrolled`, stage history, and audit logging.
- **F07/UC-003**: Manager-only cancellation of an active class registration with mandatory reason, atomic seat release (`occupancy = occupancy - 1`), and audit trail.

## Functional Requirements

- **FR-035**: Counselors and Managers within lead scope can convert a `consulting`/`trial` Lead to a Student + Guardian once (`LEAD_ALREADY_CONVERTED` on retry).
- **FR-036**: Counselors and Managers can enroll a converted Student into an available `class_intake` matching the Lead's interested courses; full intakes return `409 CLASS_INTAKE_FULL`.
- **FR-037**: Only Managers can cancel an `active` registration (`403` for Counselors), requiring a cancellation reason and releasing exactly one seat atomically.

## Acceptance Criteria

1. Lead conversion creates Student + Guardian link without prematurely changing Lead stage until class registration completes.
2. Class registration increments `occupancy` atomically, prevents over-enrollment under concurrency, and transitions Lead stage to `enrolled`.
3. Student profile and Lead detail pages display class registrations, and Managers can cancel active registrations via a dedicated UI dialog.
