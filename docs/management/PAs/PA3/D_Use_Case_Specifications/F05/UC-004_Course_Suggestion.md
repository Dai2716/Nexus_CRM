# Use-Case Specification: UC-004 — Generate Rule-Based Course Suggestions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F05 — Course Catalog & Intake Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`) |
| Supporting actors | Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-031 — Explainable rule-based course suggestions |

## 1. Brief Description
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case enables Admissions Counselors and Managers to generate explainable, rule-based course recommendations for a prospective student. The system deterministically matches the lead's recorded learning needs, placement-test assessment score (F04), and schedule preferences against available courses and intake cohorts. All recommendations are transparent and accompanied by explicit match justifications (e.g., proficiency alignment, schedule match). Recommendations are strictly informational; they do not utilize opaque AI prediction models, do not reserve seats, and do not perform automated enrollment.

## 2. Actors
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Actor ID | Actor | Responsibility |
|---|---|---|
| **ACT-01** | Admissions Counselor | Primary actor; requests rule-based course suggestions for leads within personal ownership scope (`O`) to support personalized consultation. |
| **ACT-02** | Admissions Manager | Supporting actor; reviews suggestions for leads across the supervised team scope (`T`). |

**Actor relationships:** Manager and Counselor are separate roles with explicit permissions and no generalization between them.

## 3. Preconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The staff member has successfully authenticated into Nexus CRM (F01).
2. The staff member has authorization to access the selected lead record (`O` for Counselor, `T` for Manager).
3. The Lead is accessible to the user. Its learning profile may be incomplete; missing matching inputs are handled by Alternative Flow A1.
4. Active course programs exist in the course catalog (UC-001).

## 4. Trigger
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

The authorized Counselor or Manager opens the Lead profile and clicks **Suggest Courses** on the consultation panel.

## 5. Basic Flow
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The Counselor or Manager opens a Lead record within their respective authorized data scope.
2. The counselor clicks **Generate Course Suggestions**.
3. The system verifies actor data permissions and retrieves the lead's profile parameters:
   - Recorded Learning Goals / Interests (F03)
   - Evaluated Proficiency Score / Recommended Level from Placement Test (F04 / UC-002)
   - Preferred Study Schedule and Availability
4. The system queries active courses from the catalog (UC-001) and upcoming intake cohorts (UC-002).
5. The system executes deterministic rule-based matching:
   - **Level Alignment Rule:** Course CEFR level (A1 to C2) equals the lead's latest assessed level.
   - **Subject / Goal Rule:** Course is one of the lead's recorded course interests. Free-text learning needs are displayed but not interpreted.
   - **Schedule Compatibility Rule:** Every intake schedule slot is included in the lead's availability.
6. The system assigns one point for each satisfied rule (level, subject/goal, and schedule), then sorts results by: (1) score descending, (2) available seats before full intakes, (3) course name ascending, and (4) intake start date ascending. It displays the score and the specific matched/unmatched criteria for each result.
7. The system renders the suggestions panel, displaying recommended courses, match reasons (e.g., *"Level matched: CEFR B2; goal matched: General English; schedule matched: weekday evenings"*), tuition, and upcoming cohort seat availability.
8. The authorized staff member reviews the suggestions and discusses the recommended pathways with the prospective student.
9. The use case concludes without modifying lead, course, or registration records.

## 6. Alternative Flows and Exceptions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### A1. Lead Has Insufficient Learning Profile Data
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 3.
1. At step 3, one or more of the three required matching inputs are missing: learning goal/interest, placement-test score or recommended level, and preferred study schedule/availability.
2. The system cannot apply deterministic matching rules.
3. The system identifies each missing input (learning goal/interest, placement score/recommended level, or preferred schedule/availability) and displays: *"Complete all three learning-profile inputs before generating course suggestions."*
4. The user is directed to update lead info (F03) or schedule a test (F06 / UC-003).

### A2. No Courses Match Configured Rules
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 5.
1. The rule evaluation engine yields zero courses satisfying the student's combined constraints (e.g., unusual schedule combined with advanced proficiency).
2. The system renders an empty state: *"No courses currently match all specified preferences."*
3. The system offers a link to **UC-003 – Search Courses & Check Seat Capacity** so the counselor can perform manual multi-criteria searching.

### A3. Suggested Course Has No Available Seats
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 7.
1. A course matches the curriculum profile perfectly, but its upcoming intakes have zero remaining seats ($\text{Occupancy} = \text{Capacity}$).
2. The system labels the intake `Full` and shows zero remaining seats. It does not offer or imply a waitlist.
3. The system directs the Counselor to review another upcoming intake in UC-002.

### A4. Missing or Incomplete Course Catalog Attributes
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 4.
1. Certain catalog entries have unconfigured level or duration fields.
2. The system excludes courses without level, duration or tuition and intakes without schedule slots. Only upcoming intakes of active courses are evaluated.
3. The system never fabricates or infers missing tuition or level data.

### A5. Unauthorized Data Access
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 3.
1. The requested lead belongs to another counselor outside the actor's scope.
2. The system returns `404 Not Found`, as other Lead operations do, so the Lead's existence is not disclosed. A role without Lead access receives `403 Forbidden`.
3. No lead or suggestion data is displayed.

### A6. Data Retrieval Error
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
**Branch point:** Step 4.
1. The catalog database query encounters a timeout.
2. The system alerts the counselor: *"Unable to evaluate course suggestions at this time."*
3. The user clicks **Retry**.

## 7. Postconditions
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- The counselor receives a structured list of recommended courses accompanied by clear, explainable match rationales.
- Live cohort seat availability is displayed alongside course descriptions.
- The lead record, catalog, and seat counts remain completely unaltered.

### Minimal Guarantee
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- Incomplete lead data does not produce fabricated or misleading recommendations.
- Suggestion generation never commits student enrollment or reserves intake capacity.

## 8. Special Requirements
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Deterministic Rule-Based Matching (`DEC-12`):** Suggestions are calculated via explicit business rules, not probabilistic or generative AI models.
- **Explainability Invariant:** Every result must show the rule score and which of the three criteria matched. Results use the deterministic ordering defined in Basic Flow step 6.
- **Two-Role Authorization (`DEC-02`):** Accessible by Counselors (`O`) and Managers (`T`).
- **Read-Only Operation:** Generating course suggestions does not reserve seats, mutate intake capacity, or change pipeline stages.

## 9. Extension Points and Related Use Cases
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Relationship | Extension Point | Related Use Case | Condition / Behavior |
|---|---|---|---|
| Authentication precondition | Before access | F01/UC-002 — Log In | Staff member must hold an active authenticated session.; authentication is a precondition, not a formal `include`. |
| Related use case | Input provider | F03 – Lead Management | Supplies lead interests, background, and initial contact preferences. |
| Related use case | Input provider | F04 / UC-002 – Record Placement / Trial Results | Supplies verified test score and recommended level for curriculum matching. |
| Related use case | Data provider | F05 / UC-001 – Course Catalog Management | Supplies master course descriptions, learning levels, and tuition. |
| Related use case | Data provider | F05 / UC-002 – Intake Management | Supplies live cohort schedules and seat availability metrics. |
| Related use case | Manual alternative | F05 / UC-003 – Search Courses & Check Seat Capacity | Used when counselors want to explore courses with custom manual filters. |
| Related use case | Subsequent action | F07 / UC-002 – Enroll in a Class Intake and Check Seat Capacity | Proceeds to book an intake once the student agrees on a suggested course. |

## 10. UI Prototype Evidence
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 10.1 Prototype Evidence Artifact
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen ID | Screen Name | Flow Step(s) / Branch | Screenshot Path | Prototype Source |
|---|---|---|---|---|
| **UI-01** | Rule-Based Course Suggestion & Match Reasons | Basic Flow Steps 1–9; Alternative Flows A1, A2, A3 | `../Prototypes/F05/UC-004/UI-01_Rule-Based-Course-Suggestion-And-Match-Reasons.png` | PNG render of Nexus CRM UI prototype |

![UI-01 — Rule-Based Course Suggestion](../Prototypes/F05/UC-004/UI-01_Rule-Based-Course-Suggestion-And-Match-Reasons.png)

### 10.2 Basic Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen | Description | Expected UI Elements |
|---|---|---|
| Lead Consultation Sidebar | Context panel showing lead criteria and Suggest Courses trigger. | Lead name, assessed test score, target goal, Suggest Courses button. |
| Course Recommendations Card List | Dynamic cards showing suggested courses with match tags. | Course name, level badge, tuition, match explanation badge, cohort availability badge. |

### 10.3 Alternative Flow Screens
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Flow | Required UI Evidence |
|---|---|
| A1 – Profile Incomplete Notice | Callout prompt: *"Record placement test or learning interests to generate suggestions."* |
| A2 – No Match State | Empty state graphic with link to manual Course Search (UC-003). |
| A3 – Capacity Full Indicator | Red tag: *"Curriculum fit matches, but current cohort is Full."* |

## 11. Open Questions and Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 11.1 Approved Architectural Rules (DEC-02 & DEC-12)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Rule-Based Architecture (`DEC-12`):** The system strictly enforces transparent, deterministic matching algorithms based on test scores and scheduling constraints. No black-box AI or opaque prediction weights are utilized.
2. **Admissions Scope:** Counselors generate suggestions for their assigned leads (`O`). Admissions Managers oversee suggestions across their team (`T`).
3. **Informational Nature:** Recommendations do not imply automatic enrollment. Class booking requires explicit execution of F07 with available capacity.

### 11.2 Glossary
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term | Definition |
|---|---|
| **Rule-Based Suggestion** | A course recommendation derived from deterministic conditional matching against student data. |
| **Match Explanation** | Human-readable justification displaying which student criteria aligned with course requirements. |
| **Placement Score Alignment** | Matching condition verifying that the student's evaluated competency meets course prerequisites. |
| **Cohort Availability** | Indicator showing whether open seats exist for upcoming intakes of a recommended course. |

## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### A1 Lead Has Insufficient Learning Profile Data
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-004/UI-ALT-01.png)

![A1 Lead Has Insufficient Learning Profile Data](../Prototypes/F05/UC-004/UI-ALT-01.png)

### A2 No Courses Match Configured Rules
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-004/UI-ALT-02.png)

![A2 No Courses Match Configured Rules](../Prototypes/F05/UC-004/UI-ALT-02.png)

### A3 Suggested Course Has No Available Seats
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-004/UI-ALT-03.png)

![A3 Suggested Course Has No Available Seats](../Prototypes/F05/UC-004/UI-ALT-03.png)

### A4 Missing or Incomplete Course Catalog Attributes
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-004/UI-ALT-04.png)

![A4 Missing or Incomplete Course Catalog Attributes](../Prototypes/F05/UC-004/UI-ALT-04.png)

### A5 Unauthorized Data Access
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-004/UI-ALT-05.png)

![A5 Unauthorized Data Access](../Prototypes/F05/UC-004/UI-ALT-05.png)

### A6 Data Retrieval Error
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[PNG Prototype](../Prototypes/F05/UC-004/UI-ALT-06.png)

![A6 Data Retrieval Error](../Prototypes/F05/UC-004/UI-ALT-06.png)

