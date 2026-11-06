# Research: PA3 Lead Management

**Date**: 2026-11-05 | **Status**: Source review complete; business decisions open

## Findings

- PA3 contains UC-LM-01 through UC-LM-08 specifications. Part C inventory, diagram, and coverage table include UC-LM-08. The draft Vision crosswalk maps FR-001–FR-017 one-to-one to the feature requirements; team review remains pending. This feature includes eight and excludes bulk import.
- `src/backend/src/db/schema.sql` stores lead identity/contact and guardian fields, source, one `interested_course_id`, legacy status (`new`, `contacted`, `trial_scheduled`, `qualified`, `converted`, `lost`), owner, conversion fields, and timestamps. Inspected schema has no lead archive marker or stage-history table. The approved design adds a lead-course relation and maps legacy statuses to PA3 stages (see `spec.md`).
- `crm.routes.js` wires leads through generic `makeCrud`; owner scope is applied by `scopeClause`, and create defaults owner to the current user. Generic update allows `status` and `owner_id`, contrary to PA3 protected-field intent.
- Existing `PATCH /:id/assign` supports one `owner_id` for Admin/Manager. It does not establish bulk assignment, active assignee validation, stale-write protection, handover note/history, or atomic transfer of related open work. Approved policy: Admin may assign across organization teams; Managers are limited to their own team. Bulk (up to 50), workload display, open task/appointment transfer, and in-app notifications are in scope.
- Lead conversion to student exists. The pipeline board/stage route operates on enrollments, not PA3 lead stages.
- Audit middleware inserts after response finish in a separate query; it does not establish atomic audit with the mutation.
- `scopeClause` grants Admin organization-wide access, Manager same-team plus self, Counselor own records. Approved assignment policy: Admin organization-wide/cross-team; Manager same-team; Counselor cannot assign.
- Current schema has one course-interest FK, while PA3 Create Lead says multi-select; approved design supports multiple interests.
- SVG mockups exist; PA3 scaffold calls for prototype screenshots covering basic and alternate flows.

## Design decisions

1. Reuse current stack, auth, `org_id`, staff/team identities, activity/audit concepts, and immutable migrations.
2. Use explicit lead workflow services for transition/archive/assignment rather than generic mutation semantics.
3. Resolve transaction-aware history/audit guarantees before claiming successful changes.
4. Apply approved stage mapping, archive/duplicate policy, multi-course interest, and handover scope before final schema/API design; migration and transaction mechanics remain to be designed.
5. Keep bulk import out of scope.

See [attention.md](attention.md) for unresolved decisions and PA3 deliverable conflicts.
