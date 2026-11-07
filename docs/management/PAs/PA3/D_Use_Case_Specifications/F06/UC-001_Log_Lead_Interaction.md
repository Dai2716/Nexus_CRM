# Use-Case Specification: UC-001 — Log Lead Interaction & Timeline
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Review history: Le Duy Tai and Tran Ngoc Truc Ly reviewed the baseline during 2026-11-06 to 2026-11-07. See the PA3 Review_Record.md for the status of subsequent corrections.

| Field | Value |
|---|---|
| Project / group | Nexus CRM / Group 07 |
| Feature / folder | F06 — Activity & Task Management |
| Version / date | 1.0 / 2026-11-05 |
| Primary actor | Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`) |
| Related functional requirements | FR-032 — Lead interaction history and timeline |

## 1. Brief description
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

This use case allows an Admissions Counselor or Manager to record interactions with a lead (call logs, in-person consultation notes, and other discussion notes) and review the complete activity timeline in chronological order. The timeline preserves the consultation history, supports handoffs, and helps prevent the loss of student information.

## 2. Actors
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Admissions Counselor (`ACT-01`), Admissions Manager (`ACT-02`)

## 3. Preconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. The staff member is signed in with a valid session (F01/UC-002 — Log In).
2. The target Lead record exists and the user has access under the data scope defined in `DEC-02`.

## 4. Trigger
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

After a phone call or in-person consultation, the Counselor opens the Lead Details screen to record the discussion.

## 5. Basic flow — main success scenario
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

1. **Actor:** Opens **Lead Details** and views the **Activity Timeline** [UI-01].
2. **System:** Loads and displays interaction events in reverse chronological order (newest first), including activity type (Call/Meeting/Note), timestamp (`Asia/Ho_Chi_Minh`), actor, and summary [UI-01].
3. **Actor:** Selects an interaction type (default: *Call*), enters a summary (up to 2,000 characters), and selects **Save Note** [UI-01].
4. **System:** Validates that the content is not empty and does not exceed the permitted length.
5. **System:** Saves the record to `interactions`, sets `author_id` to the current user, and immediately adds the new event to the top of the timeline without reloading the page. The use case ends successfully.

## 6. Alternative flows and exceptions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### 6.1 Empty or invalid note content
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- **Branch point:** Step 4 of the basic flow
1. **System:** Detects input containing only whitespace or exceeding 2,000 characters.
2. **System:** Displays: *“Interaction content cannot be empty and must not exceed 2,000 characters.”*
3. **Actor:** Enters valid content and selects **Save** again.
- **Resolution:** Return to Step 4 of the basic flow.

### 6.2 Action outside the user’s authorized scope (403 Forbidden)
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- **Branch point:** Step 1 or Step 5 of the basic flow
1. **System:** Determines that the user is neither the Lead owner (`owner_id != currentUser.id`) nor a Manager of the same team (`DEC-02`).
2. **System:** Blocks the action and returns `403 Forbidden` with: *“You are not authorized to perform actions on this lead record.”*
- **Resolution:** The use case ends at the error point.

### 6.3 Session expired or Lead unavailable
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

At load or save, recheck the active session and writable Lead scope. A former Counselor has read-only Lead access and cannot read or write interactions after transfer. Deny missing, archived or inaccessible targets without disclosing protected data.

### 6.4 Interaction or audit save fails
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

If the interaction, timeline or audit write fails, roll back all writes. Preserve the unsent note locally, display an error and allow retry after checking the latest timeline.

### 6.5 User cancels note entry
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

Before Save, close or leave the entry form. No interaction is persisted and the timeline is unchanged.

## 7. Postconditions
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

### Success guarantee
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- The interaction record is permanently stored with its timestamp and author. Hard deletion is not allowed.
- The Lead activity timeline is updated in real time.

### Minimal guarantee / failure outcome
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction
- If a system error occurs, the timeline remains in its original consistent state.

## 8. Special requirements
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

- **Data retention (`DEC-09`):** Interaction notes are plain text. Edits to notes must be recorded in the audit log; hard deletion is prohibited.

## 9. Related workflows and system behavior
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Relationship | Location | Related use case / behavior | Condition / behavior |
|---|---|---|---|
| Authentication precondition | Before the main flow | F01/UC-002 — Log In | Validate the active session; this is not a formal `include`. |
| Related context source | Lead details / interaction history | F09/UC-002 — Generate AI Email Draft | When the user separately opens the AI draft flow, authorized interaction notes may be used as context; this is not a formal `extend`. |

## 10. UI prototype evidence
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| **UI-01** | Lead Details & Activity Timeline | Basic Flow Steps 1, 2, 3, 5 | [Open PNG](../Prototypes/F06/UC-001/UI-01_Lead-Interaction-Timeline.png) | [PNG preview](../Prototypes/F06/UC-001/UI-01_Lead-Interaction-Timeline.png) |

![UI-01 — Lead Details & Activity Timeline](../Prototypes/F06/UC-001/UI-01_Lead-Interaction-Timeline.png)

## 11. Open questions / glossary
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

| Term / question | Definition / owner / status |
|---|---|
| **Activity Timeline** | A reverse-chronological sequence of interactions and status changes for a lead. |

## Additional basic and alternative prototype states
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

These screens refine the specification; they are design prototypes, not execution or test evidence. Each PNG has an editable SVG source. The fictional sample data illustrates the specified state.

### 6.1 Empty or invalid note content
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F06/UC-001/UI-ALT-01.svg)

![6.1 Empty or invalid note content](../Prototypes/F06/UC-001/UI-ALT-01.png)

### 6.2 Action outside the user’s authorized scope (403 Forbidden)
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F06/UC-001/UI-ALT-02.svg)

![6.2 Action outside the user’s authorized scope (403 Forbidden)](../Prototypes/F06/UC-001/UI-ALT-02.png)

### 6.3 Session expired or Lead unavailable
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F06/UC-001/UI-ALT-03.svg)

![6.3 Session expired or Lead unavailable](../Prototypes/F06/UC-001/UI-ALT-03.png)

### 6.4 Interaction or audit save fails
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F06/UC-001/UI-ALT-04.svg)

![6.4 Interaction or audit save fails](../Prototypes/F06/UC-001/UI-ALT-04.png)

### 6.5 User cancels note entry
Performed by: Le Duy Tai | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Codex under user direction

[Editable SVG](../Prototypes/F06/UC-001/UI-ALT-05.svg)

![6.5 User cancels note entry](../Prototypes/F06/UC-001/UI-ALT-05.png)

