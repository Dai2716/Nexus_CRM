# Use-Case Model

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex with source content retained

## 1. Purpose and scope

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex

This model describes the Lead Management module of Nexus CRM for PA3. It covers lead creation, viewing, editing, stage transitions, archiving, quick search, and assignment/reassignment. Admin has organization-wide assignment authority in UC-LM-08; Managers are limited to their own teams. Feature-level requirements are mapped one-to-one to Vision FR-001–FR-017; see the Vision document and `src/specs/006-pa3-lead-management/spec.md`. The `UC-LM-*` identifiers are retained for the Lead Management module.

## 2. Actors

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex

| Actor ID | Actor | Description / goal | Parent actor, if generalized |
|---|---|---|---|
| ACT-LM-01 | Counselor | Manage and follow up the leads assigned to the counselor. | N/A |
| ACT-LM-02 | Manager | Oversee the team's leads, manage assignments, and supervise pipeline progress. | N/A |
| ACT-LM-03 | Admin | Assign or reassign leads across teams within the current organization. | N/A |

## 3. Use-case inventory

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex

| Use-case ID | Use case | Primary actor(s) | Related FR IDs | Workflow / priority |
|---|---|---|---|---|
| UC-LM-01 | Create Lead | Counselor, Manager | FR-001–004, FR-016–017 | Lead intake / High |
| UC-LM-02 | View Lead List | Counselor, Manager | FR-004–006, FR-017 | Lead review / High |
| UC-LM-03 | View Lead Detail | Counselor, Manager | FR-004, FR-008, FR-017 | Lead review / High |
| UC-LM-04 | Edit Lead | Counselor, Manager | FR-002–004, FR-009, FR-016–017 | Lead maintenance / High |
| UC-LM-05 | Update Pipeline Stage | Counselor, Manager | FR-004, FR-010–011, FR-016–017 | Pipeline / High |
| UC-LM-06 | Archive Lead | Manager | FR-004, FR-012, FR-016–017 | Data lifecycle / Medium |
| UC-LM-07 | Quick Search Lead | Counselor, Manager | FR-004, FR-007, FR-017 | Cross-module lookup / High |
| UC-LM-08 | Assign / Reassign Leads | Manager, Admin | FR-004, FR-013–017 | Ownership handover / High |

The FR-001–FR-017 identifiers above are the PA3 Vision IDs mapped one-to-one to the 006 feature requirements. The Vision document and `src/specs/006-pa3-lead-management/spec.md` contain the crosswalk; team review remains pending.

## 4. Use-case diagrams

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex

### 4.1 Lead Management

Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai | Edited by: Codex

```mermaid
graph TD
  Counselor([Counselor])
  Manager([Manager])
  Admin([Admin — organization-wide assignment])
  UC01([UC-LM-01 Create Lead])
  UC02([UC-LM-02 View Lead List])
  UC03([UC-LM-03 View Lead Detail])
  UC04([UC-LM-04 Edit Lead])
  UC05([UC-LM-05 Update Pipeline Stage])
  UC06([UC-LM-06 Archive Lead])
  UC07([UC-LM-07 Quick Search Lead])
  UC08([UC-LM-08 Assign / Reassign Leads])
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
  Manager --> UC08
  Admin --> UC08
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
| FR-001–004, FR-016–017 | UC-LM-01 | Diagram; [UC-LM-01](../D_Use_Case_Specifications/UC-LM-01_Create_Lead.md) | Covered; privacy-safe duplicate warning requires explicit confirmation. |
| FR-004–006, FR-017 | UC-LM-02 | Diagram; [UC-LM-02](../D_Use_Case_Specifications/UC-LM-02_View_Lead_List.md) | Covered; stage, counselor, date, and source filters combine within access scope. |
| FR-004, FR-008, FR-017 | UC-LM-03 | Diagram; [UC-LM-03](../D_Use_Case_Specifications/UC-LM-03_View_Lead_Detail.md) | Covered; authorization is checked before lead details are returned. |
| FR-002–004, FR-009, FR-016–017 | UC-LM-04 | Diagram; [UC-LM-04](../D_Use_Case_Specifications/UC-LM-04_Edit_Lead.md) | Covered; changed contacts are duplicate-checked, with privacy-safe confirmation. |
| FR-004, FR-010–011, FR-016–017 | UC-LM-05 | Diagram; [UC-LM-05](../D_Use_Case_Specifications/UC-LM-05_Update_Pipeline_Stage.md) | Covered; transition actor/time and required reason are retained in immutable history. |
| FR-004, FR-012, FR-016–017 | UC-LM-06 | Diagram; [UC-LM-06](../D_Use_Case_Specifications/UC-LM-06_Archive_Lead.md) | Covered; archive is soft-delete and Manager-authorized. |
| FR-004, FR-007, FR-017 | UC-LM-07 | Diagram; [UC-LM-07](../D_Use_Case_Specifications/UC-LM-07_Quick_Search_Lead.md) | Covered; results are limited to accessible active leads. |
| FR-004, FR-013–017 | UC-LM-08 | Diagram; [UC-LM-08](../D_Use_Case_Specifications/UC-LM-08_Assign_Reassign_Leads.md) | Included; Admin is organization-wide, Managers are same-team, and bulk handover is limited to 50 leads. |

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
- [PA3 Vision Document](../B_Vision/Vision_Document.md): FR-001–FR-017 are mapped one-to-one to the feature FR IDs in `src/specs/006-pa3-lead-management/spec.md`.


