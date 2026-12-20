# PA5 Manual Functional Test Execution Results — F09/UC-002

Performed by: Tran Ngoc Truc Ly | Reviewer: Nguyen Quang Huy | Edited by: Tran Ngoc Truc Ly

Execution date: 2026-12-20, Asia/Ho_Chi_Minh. Feature: F09/UC-002 - AI Email Draft Assistant.
Source cases: [F09_Test_Cases.md](F09_Test_Cases.md). Scope: manual functional testing of the implemented F09 feature in mock/controlled mode.

Environment: Windows, in-app Chromium browser, Vite at localhost:5173, real Express API at loopback:4000,
PostgreSQL 16 in a separately provisioned `nexus_f09_test` database marked `nexus-crm:isolated-test:v1`.
All users, Leads, contacts, courses and appointments were synthetic. No application/shared database, live AI
provider or email delivery was used. UI labels were exercised in Vietnamese and English; dialog layout was
visually checked at 1280×720 and 1920×1080, then the viewport override was reset.

**Manual outcome: 12/12 cases passed within the documented mock/controlled scope.** These manual cases used mock output; a synthetic Gemini live smoke check (4/4 PASS, 1.2–3.0 s) is recorded in verification section 9 and is not counted in the 12 cases; controlled API examples and labelled mock UI are recorded separately. Clipboard-denial
fallback and acceptance of a native beforeunload warning were not forced; normal clipboard copy and confirmed
close followed by reload were checked. Reviewer: Nguyen Quang Huy.

## 1. Feature Summary

| Feature / Use Case | Owner | Total Cases | Passed | Failed | Blocked | Pass Rate |
|---|---|---:|---:|---:|---:|---:|
| `F09/UC-002` AI Email Draft | Tran Ngoc Truc Ly | 12 | 12 | 0 | 0 | 100% within mock/controlled scope |

## 2. Detailed Execution Log

| Test Case ID | Test Date | Tester | Result (`Pass`/`Fail`) | Actual Result | Linked Bug ID |
|---|---|---|---|---|---|
| `TC-F09-01` | 2026-12-20 | Tran Ngoc Truc Ly | Pass | Owning Counselor opened the dialog from the current Lead. Lead was fixed; four purposes, course selection, vi/en, tone, configured mode and quota were visible. No draft history or Lead reselection appeared. | — |
| `TC-F09-02` | 2026-12-20 | Tran Ngoc Truc Ly | Pass | [mock] Explicit generation produced editable subject/body, a visible mock label and decreased allowance. Current language/tone selections were available; generic mock text is not certified as live language/tone quality. Controlled backend examples separately cover all four purposes in both languages and both tones. | — |
| `TC-F09-03` | 2026-12-20 | Tran Ngoc Truc Ly | Pass | [mock] Missing appointment selection disabled generation. A selected future trial produced the verified Vietnam date/time/room in the candidate. An incomplete-profile Lead showed profile guidance and no fabricated suitable course. | — |
| `TC-F09-04` | 2026-12-20 | Tran Ngoc Truc Ly | Pass | Edited subject and body copied exactly through the browser clipboard. Copy status appeared. Editing/copying left quota unchanged, including at zero allowance. No send operation was present. | — |
| `TC-F09-05` | 2026-12-20 | Tran Ngoc Truc Ly | Pass | [controlled delay] While a delayed rewrite ran, current text stayed editable. The preview detected edits after the request began; Keep current draft retained the latest manual text. Duplicate generation controls were disabled while pending. | — |
| `TC-F09-06` | 2026-12-20 | Tran Ngoc Truc Ly | Pass | Regenerate used current choices, produced a replacement preview and consumed one attempt. Only the explicit Replace current draft action replaced the text. | — |
| `TC-F09-07` | 2026-12-20 | Tran Ngoc Truc Ly | Pass | [controlled failures] Injected AI_UNAVAILABLE and AI_INVALID_RESPONSE returned localized guidance; text, feedback and selections survived. Controls recovered and dispatched attempts were charged. Real deadline behavior is covered separately by API/client tests; it is not inferred from the injected failure. | — |
| `TC-F09-08` | 2026-12-20 | Tran Ngoc Truc Ly | Pass | Quota was shared across Leads. Sequential UI requests reached 0/10, showed reset time and disabled further generation while preserving editing/copying. Two-app-instance concurrency/expiry are covered separately by database integration. | — |
| `TC-F09-09` | 2026-12-20 | Tran Ngoc Truc Ly | Pass | Cancelled close preserved current edits. Confirmed close discarded them. After reload and normal F01 refresh, reopening had no subject/body/candidate/feedback recovery and retained only server quota metadata. | — |
| `TC-F09-10` | 2026-12-20 | Tran Ngoc Truc Ly | Pass | SPA Back prompted; cancel stayed, confirm continued. Forward did not restore the interaction. Closing during a seven-second controlled request and opening another Lead showed no old subject or candidate through the late-response window. The old /email-drafts URL redirected to /leads. | — |
| `TC-F09-11` | 2026-12-20 | Tran Ngoc Truc Ly | Pass | In-scope Manager generated successfully. Admin saw permission denial with no F09 entry; another-team Counselor saw Not found with no entry. Logging out in a second tab caused the first tab's next rewrite to lose authorization, clear the dialog and reach sign-in with no discard blocker. | — |
| `TC-F09-12` | 2026-12-20 | Tran Ngoc Truc Ly | Pass | After quota exhaustion/provider-failure checks, normal interaction logging, task create/reschedule/complete, overdue rendering and appointment conflict/success flows remained usable. F09-only no-write invariants are independently asserted by API snapshots; deliberate F06 actions are described in the separate regression record. | — |

## 3. Evidence and Coverage Limits


The first UI fixture was interrupted when Docker stopped/restarted its temporary database. Its already-observed
cases were retained; unfinished checks were rerun against a guarded test container with a fixed mapped port and
an anonymous disposable volume. A failed refresh during that outage is an infrastructure observation, not a
product acceptance failure. Test processes/containers are cleaned up after verification.

Automated counts, full-suite limitations and exact commands: [verification section 8](../../../../../src/specs/013-pa5-ai-email-draft/verification.md).
Defects/retests: [F09_Bug_Report.md](F09_Bug_Report.md). F06 evidence: [F06_Regression_Results.md](F06_Regression_Results.md).
