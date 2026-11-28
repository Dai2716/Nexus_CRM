# Backend requirements — BE-01

**Approved by the user: 2026-10-04.** This short version replaces the proposal draft; decision IDs are unchanged. Approval covers the proposed rules below, not proof of implementation. Teammate review: pending.

Sources: [contract](../../BACKEND_VIBECODE_CONTRACT.md), [baseline](BASELINE.md), and backend code. PA1 (PA1 reference outside the PA4 package) is empty; its original content has not been verified.

## Scope and use cases

Staff CRM for one education organization. No public signup, student/guardian login, tenant-management feature, payment, LMS, automatic email sending, AI win probability, or calendar/mail integration.

Actors follow the permission table. All actions require valid input, active identity and resource access. BE-03 defines exact API schemas/errors.

| Group / use case IDs | Input → output | Main failures | Tasks |
|---|---|---|---|
| G1 / UC-G1-01–03: auth, staff/teams, audit/config | Credentials/profile/team/filter → session, staff/team, audit page | Bad credentials, inactive user, duplicate account, forbidden role edit, last Admin | BE-07–17 |
| G2 / UC-G2-01–02: catalog/intakes, search/suggest | Course/schedule/capacity/needs → catalog, seats, reasoned suggestions | Invalid values, hidden/full intake, capacity below occupancy; no match returns empty | BE-18–20 |
| G3 / UC-G3-01–04: lead, assignment, import, conversion | Contact/source/needs/owner/file → New lead, batch result, linked student | Duplicate, invalid assignee/team, stale preview, ineligible conversion | BE-21–23/25/36–38 |
| G4 / UC-G4-01–02: stage/history | Stage/reason/current state → updated stage and immutable history | Invalid transition, missing reason, stale state, unmet enrollment prerequisites | BE-24/28 |
| G5 / UC-G5-01–02: student/guardian, registration/history | Contact/link/intake/cancel reason → profile, registration, occupancy/history | Inaccessible relation, duplicate registration, full/mismatched intake, unsafe shared edit | BE-25–29 |
| G6 / UC-G6-01–02: scheduling/results | Lead/counselor/time/type/result → schedule and appointment result | Overlap, invalid interval/link/state/result | BE-30–31 |
| G7 / UC-G7-01–02: interactions/timeline, tasks | Note/assignee/deadline/priority → activity, timeline, task/overdue list | Invalid content/deadline/priority, inaccessible parent/assignee | BE-32–35 |
| G8 / UC-G8-01–02: reports/personal dashboard | Period/scoped filters → lead/stage/conversion/course/Lost/task summaries | Invalid dates/filter/scope; zero denominator returns 0 | BE-39–41 |
| G9 / UC-G9-01–02: generate/regenerate, edit/copy draft | Lead/purpose/language/tone/context → subject/body and mock/live state | Inaccessible context, oversized input, unavailable provider, timeout/schema/quota error | BE-42–44 |

## Permissions — DEC-02

**A** = application-wide; **T** = own team; **O** = assigned lead and its descendants; **Self** = own identity. Unlisted actions deny. Catalog is shared across the application.

| Action | Admin | Manager | Counselor |
|---|---|---|---|
| Own auth/password/allowed profile edits | Self | Self | Self |
| Manage staff/roles/teams; read audit | A | Deny | Deny |
| Read staff choices | A | T | Self + permitted assignment choices |
| Read catalog/suggestions | A | A | A |
| Create/edit/hide catalog/intakes | A | A | Deny |
| Create/read/edit leads; student/guardian links; stage/enrollment | A | T | O (new lead assigned to self) |
| View unassigned leads; assign/reassign/import | A | T (source and target) | Deny |
| Interactions, tasks, appointments, timeline, AI drafts | A | T | O |
| Assign task/appointment counselor | A | T, including parent | Self, parent in O |
| Cancel registration with reason | A | T | Deny |
| Reports | A | T | Personal/O |
| Edit shared guardian contact | A | All linked students in T | All linked students in O |
| Hard-delete business/history/audit; send email | Deny | Deny | Deny |

Child access follows parent scope. Guardian links never expose other students. Check current permissions on reads, writes, counts, reports, imports and AI context. Client cannot override role/team/owner, actor, tokens, history, conversion links or computed values outside authorized actions. Scoped absence: 404; forbidden action: 403; conflict: 409, subject to BE-03 response schema.

## Approved decisions

- **DEC-01 — Boundary** (BE-02/03/07/08/11/52): one organization; retain existing `org_id` internally, preserve data, disable public signup during auth work; controlled Admin bootstrap.
- **DEC-03 — Contacts** (BE-21/22/25/37/38): trim; case-insensitive email matching; canonicalize valid Vietnamese phones to +84, preserve display value. Require name + usable learner contact. Matching learner email OR phone flags duplicate; shared guardian contact only warns. No auto-merge/overwrite or out-of-scope contact disclosure. Exception rules remain unresolved below.
- **DEC-04 — Stages** (BE-03/21/24/25/28/29/39/40): New → Contacted → Consulting → Trial → Enrolled; Consulting → Enrolled may skip trial. Any pre-Enrolled stage → Lost requires reason. Only Admin/Manager reopen Lost → New with reason. Enrolled is terminal; cancellation does not revert stage. Same-stage retry adds no history; stale transitions fail.
- **DEC-05 — Enrollment** (BE-24/25/28/29/46): atomically create/reuse student, register, allocate seat, update lead stage/history and success audit. Retries/concurrency cannot duplicate student/registration. BE-24/25 prepare internal transaction primitives; public workflow opens in BE-28.
- **DEC-06 — Seats** (BE-19/20/28/29/39/40): active registration occupies one seat; cancellation returns it once and retains history. Reject duplicate active student/intake, full/hidden/mismatched intake and capacity below occupancy. Re-registration creates a new historical record.
- **DEC-07 — Import** (BE-36–38): UTF-8 CSV/.xlsx; 5 MiB, 1,000 rows, one data sheet. Reject formulas, malformed rows and unsupported mapping/format. Preview creates no leads; owner-bound expiring batch/checksum; all-or-nothing commit revalidates scope/duplicates/assignment; replay returns prior result.
- **DEC-08 — Teams** (BE-07/11–13/21/23/26/30–35/40): one team per Manager/Counselor; Admin may be unassigned. Lead team independent of owner. No implicit lead transfer on staff change. Explicit handover resolves open tasks/appointments; preserve history, former owners lose access. Protect last active Admin.
- **DEC-09 — Time/work** (BE-03/30–35/39–41): Asia/Ho_Chi_Minh; offset-aware instants. Appointment end > start; Scheduled appointments cannot overlap for same counselor or lead. Completion requires result; cancellation requires reason. Overdue = deadline < now and incomplete; reopen allowed. Notes are plain text, author edits audited, no hard delete.
- **DEC-10 — KPI** (BE-24/28/29/39–41/47/49): new leads by creation time; stage counts current snapshot. Conversion = period-created leads ever Enrolled by report time / scoped period-created leads (0 if none). Course counts active registrations created in period, excluding cancellations. Lost Reasons counts transition events; counselor outcomes use owner/team at event, personal queues use current owner. Inclusive local date range becomes [start, day after end).
- **DEC-11 — Settings** (BE-03/16/17): environment-only configuration until concrete business fields/use cases exist; no invented editable settings. This approved reduced scope removes the settings-field blocker for BE-16.
- **DEC-12 — AI** (BE-03/42–44/47): retain Anthropic; explicit disabled/mock/live modes, synthetic dev/test mock, 20s timeout, 10 generations/user/hour. Consultation, appointment confirmation, trial reminder, follow-up; editable/regeneratable/copyable subject/body, validated language/tone. Minimal whitelisted context, no secrets or unnecessary contacts. Preserve existing draft storage for now; review its use case before changing persistence. Staff send manually.

## Remaining details and checks

Approval does not supply missing choices: guardian-only lead contact, duplicate exceptions/blocking policy (DEC-03), mapping existing stage values/data (DEC-04), or changes to existing draft persistence (DEC-12). Resolve these at the affected task before finalizing behavior; no destructive migration is implied. Runtime/version/schema details belong to BE-02/03 and later tasks.

Acceptance checks: cross-team/ID tampering denied; no privilege escalation; Lost reason enforced; last-seat race admits one; failure rolls back the enrollment transaction; retry/import replay creates no duplicates; shared guardians stay isolated; date/deadline boundaries match; 2 Enrolled of 4 cohort leads = 50%; unauthorized AI context triggers no provider call. Parameterized SQL, allowlists, filtered transactional audit and no secret/PII leakage apply throughout.

BE-01 specifies these rules; it has not implemented or executed these acceptance checks. Runtime/full-stack evidence remains pending per BE-00.
