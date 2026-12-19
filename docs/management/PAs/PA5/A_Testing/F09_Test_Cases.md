# PA5 F09/UC-002 — Manual Functional Cases

Performed by: Tran Ngoc Truc Ly (Codex-assisted) | Reviewer: Nguyen Quang Huy (assigned; review pending)

Version: 2026-12-19. Source: [Spec 013](../../../../../src/specs/013-pa5-ai-email-draft/spec.md).
Execute only on the isolated synthetic fixture described in its quickstart. The fixture uses mock output;
mock text is not evidence of live AI language/tone quality. Record actual results in [execution results](F09_Execution_Results.md).

Common setup: real F01 login as the owning Counselor or in-scope Manager; non-archived, team-associated Lead;
configured course interest/availability; completed F04 CEFR assessment; suitable open F05 course/intake;
future scheduled trial appointment linked to the Lead/course. Include a second Lead, an incomplete-profile Lead,
another-team Counselor and an Admin. The optional `scripts/f09-ui-fixture.js --faults` injects a delayed second
generation and safe provider failures on its third/fourth calls; it is guarded to a disposable marked test DB.

| ID / Priority | Acceptance | Preconditions / input | Steps | Expected result |
|---|---|---|---|---|
| TC-F09-01 / High | AC-101, AC-102, AC-106 | Owning Counselor, completed profile | Open Lead Detail; choose Draft Email with AI; inspect choices and fixed Lead. | Form uses this Lead; four purposes, one suitable-course selector, vi/en and professional/friendly. No Lead reselection/history. Mode and per-user allowance visible. |
| TC-F09-02 / High | AC-103, AC-104, AC-307 | Valid course and consultation; mock mode | Select course/language/tone; Generate Draft; inspect editable subject/body and mock label. Repeat supported choices on fresh allowance or another actor as needed. | Explicit generation returns nonblank editable text, mode label and updated allowance. Controlled mock checks structure/context; live purpose/language/tone quality remains a separately authorized check. |
| TC-F09-03 / High | AC-102, AC-105 | Future trial and an incomplete-profile Lead | Select appointment confirmation/trial reminder; choose matching appointment and generate. Open incomplete Lead separately. | Appointment choices match Lead/course/type; output includes verified appointment facts. Missing appointment or incomplete profile blocks generation without inventing choices. |
| TC-F09-04 / High | AC-201, AC-206, AC-207 | Existing draft | Edit subject/body; copy each and paste into feedback or another local editable field; inspect latest values. If clipboard unavailable, manually select/copy. | Clipboard matches latest edits or clear manual-copy guidance appears. No AI call/allowance use from edit/copy; no send/delivery operation exists. |
| TC-F09-05 / High | AC-202, AC-204, AC-205 | Edited draft; delayed replacement fixture | Add optional feedback; Rewrite; edit text while pending; inspect replacement preview; choose Keep current draft. | One request at a time; current text remains editable/copyable. Candidate does not replace edits automatically; latest manual changes survive decline. |
| TC-F09-06 / High | AC-203, AC-204, AC-205 | Existing draft and allowance | Regenerate without feedback; inspect preview; explicitly Replace current draft. | Regenerate uses current choices without draft/feedback; accepted candidate replaces text only after explicit confirmation and consumes one attempt. |
| TC-F09-07 / High | AC-301, AC-302, AC-307 | Existing edits; controlled unavailable/invalid provider | Request rewrite under provider failure, then invalid output; inspect text and controls. Use bounded timeout checks recorded in automated evidence separately. | Safe actionable error; current selections/edits survive; busy state ends; retry/edit/copy remain appropriate. No fallback mock is presented as live. |
| TC-F09-08 / High | AC-303, AC-302 | User near ten attempts across Leads | Generate/rewrite until allowance exhausted; open another Lead and inspect quota; try further generation. | Shared hourly limit, not per Lead; no eleventh provider call. Reset guidance visible; edits/copy remain possible. Concurrency/expiry are also verified by integration tests. |
| TC-F09-09 / High | AC-304, AC-306 | Open draft, including manual edits | Close; cancel warning; verify draft. Close again and confirm; reopen; reload and return. | Cancel preserves interaction; confirmed close clears text/feedback/candidate/options. Reopen/reload offers no saved draft. Native reload warning wording is browser-controlled. |
| TC-F09-10 / High | AC-304, AC-305, AC-306 | Open draft; prior SPA history; delayed request | Use Back/Forward while open; cancel/accept discard. Close during pending work; switch Lead, then return. Test old `/email-drafts` URL after closure. | Router navigation warns and respects choice. Late result cannot reopen/populate another Lead. Legacy URL redirects to `/leads`; no history page. |
| TC-F09-11 / High | AC-106, AC-205, AC-306 | Current session can be revoked in guarded fixture; alternate roles | Verify in-scope Manager entry; verify Admin/other-team denial. Revoke active session or reassign Lead while draft open, then request generation. | Server rejects current scope/session; no unauthorized provider call. Forced auth/access loss clears interaction without retaining text or blocking sign-in. |
| TC-F09-12 / High | AC-306, AC-307 | Provider failure; synthetic Lead/tasks/appointments | Confirm close; continue Lead detail, log interaction, create/reschedule/complete follow-up task, inspect overdue and appointment/conflict behavior. Compare guarded before/after snapshots for F09-only operations. | Core CRM remains usable. F09-only operations change quota metadata only; deliberate F06 actions have normal effects. Record F06 scope separately; do not relabel API tests as manual UI results. |

All twenty acceptance scenarios map to at least one case above. Review is pending; naming a reviewer is not their approval.
