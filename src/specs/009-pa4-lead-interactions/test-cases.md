# Generated Test Cases: PA4 F06/UC-001

**Source**: `spec.md` acceptance scenarios and approved PA3 F06/UC-001.  
**Test data**: Synthetic users and Leads in isolated organizations only.

| ID | User story | Priority | Setup / action | Expected result | Test level |
|---|---|---|---|---|---|
| TC-001 | US1 | P1 | Counselor with access opens Lead with multiple interaction types | Timeline has type, timestamp, author, summary; newest first | Integration + UI |
| TC-002 | US1 | P1 | Authorized user opens a Lead with no interactions | Clear empty state appears | UI |
| TC-003 | US1 | P1 | Unrelated Counselor reads a Lead interaction route | Access denied; no interaction details returned | Integration |
| TC-004 | US1 | P1 | Admin reads a Lead interaction route | Access denied | Integration |
| TC-005 | US1 | P1 | Different-organization user reads the route | No Lead or interaction data disclosed | Integration |
| TC-006 | US2 | P1 | Open interaction form | Call is selected; Meeting and Note are available | UI |
| TC-007 | US2 | P1 | Save a valid Call/Meeting/Note summary | One interaction saved with session author and server timestamp; UI prepends it without reload | Integration + UI |
| TC-008 | US2 | P1 | Submit whitespace-only summary | Rejected; no activity inserted; text remains available | Unit + Integration + UI |
| TC-009 | US2 | P1 | Submit 2,000-character summary | Accepted | Unit + Integration |
| TC-010 | US2 | P1 | Submit 2,001-character summary | Rejected; no activity inserted | Unit + Integration |
| TC-011 | US2 | P1 | Submit an unsupported interaction type | Rejected by request validation; no activity inserted | Integration |
| TC-012 | US2 | P1 | Submit with forged `author_id` for an otherwise valid request | Strict request validation rejects the unknown field; no activity is inserted | Integration |
| TC-013 | US2 | P1 | Write as unrelated Counselor or other organization | Denied; no activity inserted | Integration |
| TC-014 | US2 | P1 | Write to archived Lead | Denied; no activity inserted | Integration |
| TC-015 | US2 | P1 | User session expires before create | Authentication error; no activity inserted | Integration |
| TC-016 | US2 | P1 | Cancel interaction entry | Form closes; no activity inserted | UI |
| TC-017 | US3 | P1 | Cause audit insertion to fail after activity insert | Transaction rolls back activity and audit together; UI retains text | Integration + UI |
| TC-018 | US3 | P1 | Attempt generic create of an activity linked to a Lead | Generic route refuses; specialized route is required | Integration |
| TC-019 | US3 | P1 | Attempt PATCH or DELETE of interaction | Mutation rejected; event remains unchanged | Integration |
| TC-020 | US1/US3 | P1 | View Lead after adding interaction | Stage history and assignment history remain present and unchanged | UI + Integration |
| TC-021 | US1 | P1 | Verify same-time events | Stable secondary ordering ensures deterministic newest-first display | Unit/Integration |
| TC-022 | US1/US2 | P1 | Change application language | Interaction UI follows existing selected language | UI |

## Execution record

This file defines generated cases; it does not claim that they have been executed. Record command-specific results after implementation in `verification.md` and the PA4 worklog.
