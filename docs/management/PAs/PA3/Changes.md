# Changes from PA2
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

## A. Revised Project Plan
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| PA2 location / issue or TA feedback | Change made in PA3 | Reason / evidence | Updated location |
|---|---|---|---|
| Project Plan, Section 2.2 Scope: public self-registration for staff accounts is out of scope. | The PA3 scope includes public registration with an initial Manager or Counselor role, immediate account activation, and the updated Manager authority for staff-account changes. | The PA3 product scope reflects the team's approved account-registration decision; details are recorded in the Vision and F01 use cases. | PA3 Project Plan, Section 2.1; Vision Document, Sections 1.2 and 5; F01/UC-001, UC-004, and UC-005. |
| Project Plan, Section 2.3 Deliverables: PA2 lists the initial plan and vision, project application, and final demo. | The PA3 plan itemizes the use-case model, individual specifications, PNG prototype evidence, Spec Kit artifacts, implementation verification, AI and weekly reports, and submission evidence in addition to the product work. | These deliverables are identified in the PA3 submission structure and the current PA3 project artifacts. | PA3 Project Plan, Sections 2, 4, and 7; PA3 deliverable folder structure. |
| Project Plan, Sections 4.3–4.5: Sprint 3–5 work is planned at a high level and Sprint 3 tasks are proposed. | The PA3 plan records the current Sprint 3 scope and status against available artifacts, keeps Sprint 4–5 as planned milestones, and identifies evidence not yet supplied, including meeting records, demo, PDFs, and archive evidence. | The status is based on the PA3 Part E report, Spec Kit task list, Weekly Reports, and Submission Evidence index; no Jira task state or meeting outcome is asserted without evidence. | PA3 Project Plan, Sections 2.3, 4, and 7. |

### Other project-plan updates
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- The five-sprint cadence and date ranges from the PA2 plan are retained. Sprint 3/PA3 is 2026-10-26 to 2026-11-08; PA4 and PA5 remain scheduled for 2026-11-09 to 2026-11-22 and 2026-11-23 to 2026-12-06, respectively.
- PA3 implementation scope is Lead Management and Handover. On 2026-11-07, the product owner confirmed that CSV/XLSX bulk Lead import is removed from the entire product scope, not deferred to PA4 or PA5. Lead intake is form-based; Parts A–D reflect this decision.
- No separate dated TA feedback record was available in the PA3 project files used for this revision; no unrecorded feedback is attributed to the plan.

## B. Detailed Vision Document
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| PA2 location / issue or TA feedback | Change made in PA3 | Reason / evidence | Updated location |
|---|---|---|---|
| Vision Document, Section 5.2 F01: PA2 excludes public self-registration and assigns staff-account creation to Managers. | PA3 use cases and the completed PA3 Vision specify open public registration for all people, registrant-selected initial role (Manager or Counselor), immediate account activation, and automatic redirect to Login. After registration, only a Manager may promote a Counselor to Manager. | This records the team's updated account-registration decision; Manager control over subsequent role promotion is retained. | F01/UC-001 Register, F01/UC-002 Login, F01/UC-005 Edit Staff Account, and PA3 Vision Document Sections 1.2, 4.1, 5, 5.1, and 7. |
| Vision Document, Section 5.2 F01: Manager account editing is described broadly. | Use cases and the completed PA3 Vision specify Manager changes to Counselor role/access, team membership, and account status; personal profile details remain user-managed. Manager-created account creation is out of scope. | Clarifies Manager authority and aligns the account workflows with public registration and the team's decision. | F01/UC-001 Register, F01/UC-004 Update Personal Profile, F01/UC-005 Edit Staff Account, and PA3 Vision Document Sections 1.2, 4.1, 5, 5.1, and 7. |

| PA2 Vision F03 includes validated CSV/Excel bulk import. | CSV/XLSX bulk Lead import is removed from the entire product scope. No Import Leads use case is part of the active PA3 model or specifications. | Product-scope decision confirmed by the user on 2026-11-07; this is not merely a PA3 implementation deferral. | PA3 Project Plan Section 2; Vision Sections 1.2 and 5; Part C F03 inventory; active Part D F03 set. |
| Lead creation ownership was ambiguous across the form and specifications. | This report now follows the active F03/UC-001: Counselor-created Leads are owned by their creator; Manager-created Leads are assigned to an active Counselor on the Manager's team during creation. Later changes follow F03/UC-008. | F03 is the project source of truth for Lead workflows; the prior PA3 summary that Manager-created Leads start unassigned is superseded. | F03/UC-001 and F03/UC-008; Vision FR-001 and Part C lead-intake rules are aligned to these specifications. |

### Other vision updates
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- F02 use cases and the completed PA3 Vision specify manual-only assignment from an unassigned Lead queue, atomic team disbandment with a final workload snapshot captured before processing, and workload history access. These are recorded in active F02/UC-001 and F02/UC-004, with assignment/reassignment owned by F03/UC-008 and summarized in PA3 Vision Sections 1.2, 4.1, 5, 5.1, and 7.

## C and D consistency corrections after review
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- Record the user-confirmed review dates, 2026-11-06 and 2026-11-07, without treating later generated corrections as already reviewed.
- Normalize active F03 references to F03/UC-xxx, preserving existing file paths and the retired-case archive.
- Expand operational alternatives for validation, expired or changed scope, concurrency, cancellation, persistence and audit failures where applicable.
- Clarify task ownership for Manager-created follow-up tasks, enrollment source-stage eligibility, and exactly-once seat release on registration cancellation.
- Add editable SVG prototype sources and PNG states for basic/alternative flows; embed linked screenshots so they appear in document exports. Correct the cancellation dialog to Manager-only with contained English text.
- Link the supplied Jira screenshots as evidence; do not infer reviewer identity, completion timestamps, or build milestones from avatar initials or due dates.
- Demo URL remains blank at the user's request. Build count and milestone dates have not yet been supplied.

## Additional Vision changes from PA2
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Codex under user direction

- PA3 enumerates 38 functional requirements and 7 quality requirements, with actor, acceptance and verification information and FR-to-UC traceability.
- The product contains only Manager and Counselor roles; public registrants choose their initial role and become active immediately. Manager-only cancellation of class registration remains in force.
- CSV/XLSX import is removed from the product rather than deferred. Manual Lead creation has explicit role-dependent initial ownership, as recorded above.
