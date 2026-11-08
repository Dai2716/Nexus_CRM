# Research: PA3 Lead Management

**Date**: 2026-11-05 | **Status**: Source review complete; business decisions open

## Findings

- PA3 Part C and Part D contain eight active Lead Management use cases (UC-LM-01–08). PA3 Vision and Part C provide traceability for the approved manual Lead-intake and handover scope.
- `src/backend/src/db/schema.sql` stores lead identity/contact and guardian fields, source, one `interested_course_id`, legacy status (`new`, `contacted`, `trial_scheduled`, `qualified`, `converted`, `lost`), owner, conversion fields, and timestamps. Inspected schema has no lead archive marker or stage-history table. The approved design adds a lead-course relation and maps legacy statuses to PA3 stages (see `spec.md`).
- `crm.routes.js` wires leads through generic `makeCrud`; owner scope is applied by `scopeClause`, and create defaults owner to the current user. Generic update allows `status` and `owner_id`, contrary to PA3 protected-field intent.
- The generic organization scope helper retains an Admin-wide branch for other modules, but the Lead router and Lead policy authorize only Manager/Counselor before scope evaluation. The current Lead assignment route is Manager-only. Earlier generic CRUD behavior did not establish bulk assignment, handover history, or atomic transfer of related work. Approved policy: Admin is denied access to Lead Management; Managers are limited to their own team, except that all Managers can view and assign unassigned leads to Counselors on their own team. Bulk (up to 50), workload display, open task/appointment transfer, and in-app notifications are in scope.
- Lead conversion to student exists. The pipeline board/stage route operates on enrollments, not PA3 lead stages.
- Audit middleware inserts after response finish in a separate query; it does not establish atomic audit with the mutation.
- `scopeClause` is generic and retains Admin organization-wide behavior for modules that permit that role; Lead routes reject Admin before invoking Lead-specific scope policies. Approved assignment policy: Admin cannot access Lead Management; Managers may view unassigned leads across their organization and assign them only to Counselors on the acting Manager’s team; Managers may assign owned leads within their team; Counselors cannot assign.
- Current schema has one course-interest FK, while PA3 Create Lead says multi-select; approved design supports multiple interests.
- PNG prototypes are the Part D evidence format; active use-case links are checked against the prototype tree.

## Design decisions

1. Reuse current stack, auth, `org_id`, staff/team identities, activity/audit concepts, and immutable migrations.
2. Use explicit lead workflow services for transition/archive/assignment rather than generic mutation semantics.
3. Resolve transaction-aware history/audit guarantees before claiming successful changes.
4. Apply approved stage mapping, archive/duplicate policy, multi-course interest, and handover scope before final schema/API design; migration and transaction mechanics remain to be designed.
5. Keep Lead intake manual; Managers may create Leads without an owner and assign them later.

See [attention.md](attention.md) for unresolved decisions and PA3 deliverable conflicts.
