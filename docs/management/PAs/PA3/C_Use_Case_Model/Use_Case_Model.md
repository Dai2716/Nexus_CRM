# Use-Case Model

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

## 1. Purpose and scope

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex

This model describes the Lead Management module of Nexus CRM for PA3. It covers lead creation, viewing, editing, stage transitions, archiving, and quick search. The module supports the Counselor and Manager actors. The feature-level requirements and decisions are tracked in the repository's lead-management specification; final Vision FR crosswalk remains to be aligned with the PA3 Vision document. The `UC-LM-*` identifiers are retained for the Lead Management module.

## 2. Actors

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex

| Actor ID | Actor | Description / goal | Parent actor, if generalized |
|---|---|---|---|
| ACT-LM-01 | Counselor | Manage and follow up the leads assigned to the counselor. | N/A |
| ACT-LM-02 | Manager | Oversee the team's leads, manage assignments, and supervise pipeline progress. | N/A |

## 3. Use-case inventory

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex

| Use-case ID | Use case | Primary actor(s) | Related FR IDs | Workflow / priority |
|---|---|---|---|---|
| UC-LM-01 | Create Lead | Counselor, Manager | Spec FR-001, FR-002, FR-008, FR-009, FR-013 | Lead intake / High |
| UC-LM-02 | View Lead List | Counselor, Manager | Spec FR-005, FR-006, FR-012, FR-013 | Lead review / High |
| UC-LM-03 | View Lead Detail | Counselor, Manager | Spec FR-003, FR-005, FR-012 | Lead review / High |
| UC-LM-04 | Edit Lead | Counselor, Manager | Spec FR-003, FR-005, FR-008, FR-009, FR-013 | Lead maintenance / High |
| UC-LM-05 | Update Pipeline Stage | Counselor, Manager | Spec FR-010, FR-011, FR-013 | Pipeline / High |
| UC-LM-06 | Archive Lead | Manager | Spec FR-004, FR-005, FR-013 | Data lifecycle / Medium |
| UC-LM-07 | Quick Search Lead | Counselor, Manager | Spec FR-005, FR-007, FR-012, FR-013 | Cross-module lookup / High |

The FR IDs above refer to `src/specs/005-lead-management/spec.md`. The separate PA3 Vision FR crosswalk remains pending because the Vision document has not yet defined its final FR IDs.

## 4. Use-case diagrams

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex

### 4.1 Lead Management

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex

```mermaid
graph TD
  Counselor([Counselor])
  Manager([Manager])
  UC01([UC-LM-01 Create Lead])
  UC02([UC-LM-02 View Lead List])
  UC03([UC-LM-03 View Lead Detail])
  UC04([UC-LM-04 Edit Lead])
  UC05([UC-LM-05 Update Pipeline Stage])
  UC06([UC-LM-06 Archive Lead])
  UC07([UC-LM-07 Quick Search Lead])
  Validate([Validate Contact Info])
  Duplicate([Detect Duplicate])
  Filter([Filter / Search])
  History([Record Stage History])
  Counselor --> UC01
  Counselor --> UC02
  Counselor --> UC03
  Counselor --> UC04
  Counselor --> UC05
  Counselor --> UC07
  Manager --> UC01
  Manager --> UC02
  Manager --> UC03
  Manager --> UC04
  Manager --> UC05
  Manager --> UC06
  Manager --> UC07
  UC01 -. include .-> Validate
  UC01 -. include .-> Duplicate
  UC02 -. include .-> Filter
  UC05 -. include .-> History
  UC04 -. extend when phone/email changes .-> Duplicate
```

## 5. Functional-requirement coverage

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex

| Functional requirement ID | Use-case ID(s) | Diagram / specification location | Coverage status / gap |
|---|---|---|---|
| Spec FR-001, FR-002, FR-008, FR-009, FR-013 | UC-LM-01 | Diagram; [UC-LM-01](../D_Use_Case_Specifications/UC-LM-01_Create_Lead.md) | Covered; privacy-safe duplicate warning requires explicit confirmation. |
| Spec FR-005, FR-006, FR-012, FR-013 | UC-LM-02 | Diagram; [UC-LM-02](../D_Use_Case_Specifications/UC-LM-02_View_Lead_List.md) | Covered; stage, counselor, date, and source filters combine within access scope. |
| Spec FR-003, FR-005, FR-012 | UC-LM-03 | Diagram; [UC-LM-03](../D_Use_Case_Specifications/UC-LM-03_View_Lead_Detail.md) | Covered; authorization is checked before lead details are returned. |
| Spec FR-003, FR-005, FR-008, FR-009, FR-013 | UC-LM-04 | Diagram; [UC-LM-04](../D_Use_Case_Specifications/UC-LM-04_Edit_Lead.md) | Covered; changed contacts are duplicate-checked, with privacy-safe confirmation. |
| Spec FR-010, FR-011, FR-013 | UC-LM-05 | Diagram; [UC-LM-05](../D_Use_Case_Specifications/UC-LM-05_Update_Pipeline_Stage.md) | Covered; transition actor/time and required reason are retained in immutable history. |
| Spec FR-004, FR-005, FR-013 | UC-LM-06 | Diagram; [UC-LM-06](../D_Use_Case_Specifications/UC-LM-06_Archive_Lead.md) | Covered; archive is soft-delete and Manager-authorized. |
| Spec FR-005, FR-007, FR-012, FR-013 | UC-LM-07 | Diagram; [UC-LM-07](../D_Use_Case_Specifications/UC-LM-07_Quick_Search_Lead.md) | Covered; results are limited to accessible active leads. |

## 6. Relationship notes and business rules

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex

- Creating a lead includes contact validation and duplicate detection. A matching phone or email warns the user and requires explicit confirmation to continue.
- Editing a phone or email can extend duplicate detection.
- Viewing the lead list includes filtering and search. Counselors are restricted to their own leads; Managers can view team leads.
- Every successful stage transition records stage history.
- Archiving is a soft-delete lifecycle action, not physical removal.

## 7. References

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex

- [Lead Management use-case specifications](../D_Use_Case_Specifications/README.md)
- PA3 Vision Document: FR identifiers and coverage mapping to be completed when the Vision requirements are finalized.


