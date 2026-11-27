# PA4 AI Usage Report — F06/UC-003 Workstream
Performed by: Lam Tuan Khanh | Reviewed by: Pending | Edited by: Codex under user direction

| Field | Value |
|---|---|
| Assignment | Project Assignment 4 (PA4), Group 07 |
| Contributor | Lam Tuan Khanh (M3) |
| AI tool | OpenAI Codex desktop, GPT-6 |
| Reporting date | 2026-11-27 |
| Status | Scoped draft for student/team review; attach required transcript evidence before submission |

---

This report records Codex assistance in the F06/UC-003 workstream and its PA4 documentation. It is a scoped contribution record, not a complete AI-use declaration for every PA4 team member or tool. The Git implementation commits are authored as `ltk6`; this report does not attribute the student's implementation commit to the AI. The student supplied the task direction, business decisions, and review feedback, and should validate each disclosure against course policy.

## Sprint declaration

AI assistance was used for the F06/UC-003 workstream. This is a scoped record, not a complete AI-use declaration for every PA4 team member or tool. The implementation commits are authored by `ltk6`; this report does not attribute the student's implementation commit to the AI. The student supplied task direction, business decisions, and review feedback. The contributor should validate this disclosure against course policy and merge it into the team report if required.

## AI Usage Notes

| Log ID | Team member | Tool / version / platform | Date | Task and affected deliverables | AI-assisted contribution | Student direction, edits, and validation | Evidence |
|---|---|---|---|---|---|---|---|
| PA4-AI-01 | Lam Tuan Khanh (M3) | OpenAI Codex, GPT-6, Codex desktop | 2026-11-27 | Guide Spec Kit workflow and resolve the F06/UC-003 vs feature-number confusion; `src/specs/006-pa3-lead-management/` and PA4 traceability. | Explained the distinction between F03/UC-003 View Lead Detail, F06/UC-003 appointment scheduling, and the numbered Spec Kit feature directory. Recommended retaining the existing 006 artifact set and tracing the scheduling extension through FR-034/DEC-09 instead of creating duplicate feature artifacts. | Student clarified that F06/UC-003 was the implementation task and directed that related documentation be updated. The use-case ID and feature directory were not renumbered. | [006 spec](../../../../../src/specs/006-pa3-lead-management/spec.md); [PA4 Use-Case Model](../C_Use_Case_Model/Use_Case_Model.md) |
| PA4-AI-02 | Lam Tuan Khanh (M3) | OpenAI Codex, GPT-6, Codex desktop | 2026-11-27 | Independent F06/UC-003 implementation review, T052 focused verification, and 006 verification artifacts. | Reviewed appointment authorization, overlap and transaction behavior; helped run checks only against a disposable, marked PostgreSQL 16 test database; identified the migration-version collision between PA4 migration 0010 and the appointment extension; recorded the appointment migration as 0011; and updated acceptance evidence and task status. | Student explicitly requested independent code review and authorized minor fixes. Verification used synthetic fixtures; no persistent development database was used. Student supplied the final 2/2 focused, 43/43 integration, 12/13 unit, and browser-check status recorded in the project artifacts. | Commits `2c33f38`, `8a5b894`; [test file](../../../../../src/backend/tests/integration/appointment-scheduling.test.js); [006 verification](../../../../../src/specs/006-pa3-lead-management/verification.md) |
| PA4-AI-03 | Lam Tuan Khanh (M3) | OpenAI Codex, GPT-6, Codex desktop | 2026-11-27 | Correct asymmetric Vietnamese/English language switching and appointment UI terminology. | Diagnosed that the DOM localizer skipped writing English text when the original source string was already English, leaving the translated Vietnamese node unchanged on a Vietnamese-to-English switch. Updated text-node localization to write the target-language value, excluded the React-controlled language button from DOM mutation, and added appointment/calendar translations and active-language date formatting. | Student reported that English-to-Vietnamese worked but Vietnamese-to-English did not, and clarified the expected behavior: instant switching without page reset. The production frontend build passed; the browser behavior remains to be manually confirmed. | Commit `8a5b894`; [i18n implementation](../../../../../src/frontend/src/i18n.jsx); [manual UI guide](../E_Implementation/F06_UC003_UI_Test_Guide_VI.md) |
| PA4-AI-04 | Lam Tuan Khanh (M3) | OpenAI Codex, GPT-6, Codex desktop | 2026-11-27 | Reconcile PA4 documentation with F06/UC-003 implementation and the latest 006 evidence. | Updated PA4 Changes, Use-Case Model, Architecture, and Sprint Report; drafted the F06/UC-003 implementation record and Vietnamese click-by-click UI guide; corrected obsolete claims that the full integration suite failed; marked future Sprint Review statements as planned; and documented that browser checks remain pending. | Student requested that the PA4 record include the work, create/update relevant documents, and correct 006-related inconsistencies. No external test result or video evidence was invented. | [PA4 Changes](../Changes.md); [implementation record](../E_Implementation/F06_UC003_Implementation_Record.md); [manual UI guide](../E_Implementation/F06_UC003_UI_Test_Guide_VI.md); [006 plan](../../../../../src/specs/006-pa3-lead-management/plan.md); [006 verification](../../../../../src/specs/006-pa3-lead-management/verification.md) |

## Evidence and review status

- Implementation and follow-up commits are identified by hash in the table. The implementation commit author shown by Git is `ltk6`.
- The recorded runtime evidence is in the repository test and verification artifacts. The database used for the focused and broad integration runs was disposable PostgreSQL 16 with synthetic data.
- No shareable Codex chat URL or transcript export was supplied for this report. If the PA4 submission requires conversation evidence, attach it before submission; no link is claimed here.
- A team member should review this scoped record, confirm student-vs-AI attribution, and merge it into the final team-wide AI declaration if required.
