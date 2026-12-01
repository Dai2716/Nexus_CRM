# Changes from PA2
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

## A. Revised Project Plan
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| PA2 submitted baseline | PA3 revision | Updated location |
|---|---|---|
| The PA2 plan established the five-sprint schedule and described PA3–PA5 at a planning level. PA3 work was scheduled for 2026-10-26 to 2026-11-08. | The revised plan records the PA2 assessment feedback receipt and start of revision work on 2026-10-31, the PA3 deadline of 00:00 on 2026-11-08 (Asia/Ho_Chi_Minh), and current sprint status. The five-sprint calendar remains in place; PA4 and PA5 remain planned milestones. | [PA3 Project Plan, Sections 1, 2.3, and 4.1](A_Project_Plan/Project_Plan.md) |
| The PA2 deliverables were the initial Project Plan and Vision, the project application, and the final application demo. | The PA3 plan defines the revised planning documents, Mermaid use-case model, individual use-case specifications with prototype screenshots, one end-to-end functional group using Spec Kit, implementation evidence, AI Usage Report, Weekly Reports, and submission evidence. Lead Management and Handover (F03) is identified as the PA3 implementation group. | [PA3 Project Plan, Sections 2 and 4.2](A_Project_Plan/Project_Plan.md); [Part C](C_Use_Case_Model/Use_Case_Model.md); [Part D](D_Use_Case_Specifications/); [Part E](E_Implementation/README.md); [Part F](F_Reports/) |
| The PA2 plan assigned broad responsibilities and proposed Sprint 3 tasks, with detailed work and Jira keys to be finalized during sprint planning. | The PA3 plan records responsibilities for the five members against the project’s current work allocation, including requirements, use-case specifications, prototype evidence, implementation, reporting, repository coordination, and package review. | [PA3 Project Plan, Sections 3 and 4.2](A_Project_Plan/Project_Plan.md) |
| Sprint Planning, two Scrum meetings, and Sprint Review/Retrospective were prescribed as the recurring process. PA2 proposed three incremental builds, with dates and feature content marked as estimates. | The PA3 plan specifies three testing builds: B01 was handed over on 2026-11-07; B02 targets 2026-11-22 and B03 targets 2026-12-06, subject to sprint planning and the official PA5 schedule. Each build is evaluated at its corresponding Sprint Review. The record identifies Sprint Planning on 2026-10-26, one formal Scrum meeting on 2026-11-03, Zalo coordination during the sprint, and the final sprint review on 2026-11-07. The demo was recorded on 2026-11-06. | [PA3 Project Plan, Sections 4.1, 4.2, and 4.4](A_Project_Plan/Project_Plan.md); [Sprint Plan](F_Reports/Weekly_Reports/PA3_Sprint_Plan.md); [Meeting Report](F_Reports/Weekly_Reports/PA3_Meeting_Report.md) |
| The PA2 risk register covered member availability, technical issues, and scope creep. Project assumptions included repository/Jira access, the PA1 requirements baseline, and an external AI service. | The PA3 risk register retains availability and integration risks and adds delayed assessment feedback and missing submission evidence. Assumptions are aligned with the current role and scope baseline, repository/Jira access, and conditional AI-provider availability. | [PA3 Project Plan, Section 6](A_Project_Plan/Project_Plan.md) |
| The PA2 plan left the implementation stack and several build details subject to later technical decisions. | The PA3 plan identifies the implementation stack from the recorded implementation report and links the selected functional group to its Spec Kit artifacts and verification record. Git and Jira evidence are organized under the PA3 submission-evidence directory. | [PA3 Project Plan, Sections 5 and 8](A_Project_Plan/Project_Plan.md); [Part E](E_Implementation/README.md); [Git log evidence](Submission_Evidence/gitlog/); [Jira evidence](Submission_Evidence/jira/) |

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

| PA2 submitted baseline | PA3 revision | Updated location |
|---|---|---|
| Public self-registration was out of scope. Managers could create and manage staff accounts and permissions. | Public registration is in scope for any person. The registrant selects an initial Manager or Counselor role; a successful registration activates the account and returns the user to Login. Manager-created accounts are excluded. Managers may promote a Counselor to Manager and manage Counselor role/access, team membership, and account status within their scope; Manager accounts cannot be deactivated. Users manage their own personal profile. | [PA3 Vision, Sections 1.2 and 5.1, FR-018–FR-023](B_Vision/Vision_Document.md); [F01 specifications](D_Use_Case_Specifications/F01/) |
| F02 described team and lead assignment management together, with Managers assigning and reassigning leads to Counselors within their authorized scope. | F02 now defines team lifecycle and workload viewing, while lead assignment and reassignment are specified under F03/UC-008. Assignment is manual; all Managers may view unassigned Leads organization-wide and assign them to an active Counselor on their own team. Reassignment remains within the Manager's team. F03/UC-001 specifies that a Counselor-created lead is owned by its creator and a Manager-created lead is assigned to an active Counselor on the Manager’s team during creation. | [PA3 Vision, Sections 1.2 and 5.1, FR-001 and FR-013–FR-015](B_Vision/Vision_Document.md); [Part C](C_Use_Case_Model/Use_Case_Model.md); [F02 and F03 specifications](D_Use_Case_Specifications/) |
| F03 included validated CSV and Excel bulk lead import, alongside manual lead entry, search, update, and duplicate handling. | CSV/XLSX import has been removed from the product scope. Lead intake uses the form-based workflow, with duplicate matching and privacy-safe warnings. | [PA3 Vision, Sections 1.2 and 5.1, FR-001–FR-003](B_Vision/Vision_Document.md); [F03/UC-001](D_Use_Case_Specifications/F03/UC-001_Create_Lead.md) |
| The PA2 Vision described team operations and workload at feature level without specifying the full effect of team disbandment or historical workload behavior. | Team disbandment now records a final workload snapshot before processing and applies the disbandment changes atomically. Workload views define per-Counselor and team measures; a disbanded team’s final snapshot remains available. | [PA3 Vision, Section 5.1, FR-024–FR-025](B_Vision/Vision_Document.md); [F02/UC-001 and F02/UC-004](D_Use_Case_Specifications/) |
| The PA2 Vision described the nine feature groups and their principal workflows, but did not provide a complete numbered FR-to-use-case crosswalk. | The PA3 Vision formalizes 38 functional requirements with actors, priorities, acceptance conditions, and links to the corresponding use cases. The nine feature groups remain the product organization; Part C and Part D provide the detailed model and scenarios. | [PA3 Vision, Sections 5 and 7](B_Vision/Vision_Document.md); [Part C](C_Use_Case_Model/Use_Case_Model.md); [Part D](D_Use_Case_Specifications/) |
| The PA2 Vision contained seven measurable quality requirements covering accessibility, performance, security, compatibility, reliability, AI degradation, and auditability. | The PA3 Vision retains these seven quality areas, renumbers them NFR-001–NFR-007, and presents their requirements, rationale, and verification methods alongside the final product scope. User-environment details include the supported desktop operating systems, browsers, and target viewports. | [PA3 Vision, Sections 3.3 and 6](B_Vision/Vision_Document.md) |
| The PA2 Vision’s problem statement, user needs, stakeholder descriptions, feature summaries, and workflows formed the initial product baseline. Its alternatives section referenced both the PA1 survey and an external HubSpot product page. | These product areas are retained and reorganized around the PA3 scope and use-case traceability. The alternatives section now attributes observations to the submitted PA1 survey and states that it is not an independent reassessment of current vendor products. Section 8 records that no open issues remain for the agreed PA3 Vision scope. | [PA3 Vision, Sections 2–4, 7, and 8](B_Vision/Vision_Document.md) |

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

## F06/F07 prototype and specification consistency follow-up (2026-11-24)
Performed by: Lam Tuan Khanh | Review status: Pending team review

- Clarified that F07/UC-001 ends after the Student/Guardian conversion is saved; class-intake selection and registration are handled by the separate F07/UC-002 actor goal.
- Updated the F07/UC-002 trigger to start after student creation and clarified that student and guardian details belong to UC-001.
- Aligned F07/UC-002 references across F04, F05, F08, and the prototype gallery with its canonical title, “Enroll in a Class Intake and Check Seat Capacity.”
- Updated the intake-management cross-reference to describe seat allocation consistently.
- Review entry: verify the UC-001-to-UC-002 handoff and the updated cross-references against the prototype flow before treating these revisions as approved.

## F05 implementation alignment (2026-12-01, PA5)
Performed by: Phan Le Thanh Nhan | Review status: Pending M3 review | Edited by: Claude Code under user direction

- F05/UC-001 and UC-002 define CEFR levels and structured schedule slots.
- F05/UC-003 defines the `Limited` seat threshold as 1 to 3.
- F05/UC-004 defines exact matching rules and eligible data. A Lead outside scope returns 404 instead of 403.
- Prototype images are unchanged.
