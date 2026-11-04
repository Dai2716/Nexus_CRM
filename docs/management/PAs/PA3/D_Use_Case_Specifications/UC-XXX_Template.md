# Use-Case Specification: UC-[ID] — [Use-Case Name]
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| Field | Value |
|---|---|
| Project / group | [project / group] |
| Version / date | [version / date] |
| Primary actor | [actor] |
| Related functional requirements | [FR-IDs] |

## 1. Brief description
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

[One concise paragraph describing the use case's purpose and outcome.]

## 2. Actors
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

- **Primary actor:** [actor and goal]
- **Supporting actors / external systems:** [actors and interaction, or None]

## 3. Preconditions
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

- [State that must be true before the use case starts.]

## 4. Trigger
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

[Event that starts the use case.]

## 5. Basic flow — main success scenario
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

1. **Actor:** [initiating action / information supplied].
2. **System:** [observable response / information returned].
3. **Actor:** [next action].
4. **System:** [next response and successful outcome].

[Continue as a step-by-step actor/system dialogue. Identify included use cases or extension points where relevant.]

## 6. Alternative flows and exceptions
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

[List all plausible alternatives, validation failures, cancellations, unavailable services, permission failures, and relevant exceptions. Each flow must identify the step where it branches and whether it rejoins the basic flow or ends the use case.]

### 6.1 [Alternative flow name]
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

- **Branch point:** Basic flow step [number].
1. **Actor/System:** [event]
2. **System/Actor:** [response]
- **Resolution:** [rejoin at step X / end with outcome Y].

### 6.2 [Additional flow]
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

- **Branch point:** [step].
- **Steps and resolution:** [describe fully].

## 7. Postconditions
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

### Success guarantee
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

- [State of the system after success.]

### Minimal guarantee / failure outcome
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

- [State that remains true if the use case fails or is cancelled.]

## 8. Special requirements
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

- [Use-case-specific performance, security, usability, accessibility, legal, compatibility, or other constraints; include IDs where defined.]
- [Write “None identified” only after review.]

## 9. Extension points and related use cases
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| Extension point / relationship | Location | Related use case | Condition / behavior |
|---|---|---|---|
| [extend / include / generalization / N/A] | [step] | [UC-ID] | [condition] |

## 10. UI prototype evidence
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

[Include screenshots for all prototype screens used in the basic and alternative flows. The prototype must be coherent with this specification. Add captions and link each screen to the flow step(s) it supports. Keep the editable prototype link as well as exported screenshots.]

| Screen ID | Screen name | Flow step(s) / branch | Screenshot | Prototype source |
|---|---|---|---|---|
| UI-01 | [screen] | [basic step 1] | `../Assets/Prototypes/UC-[ID]/UI-01.png` | [Figma / tool link] |

![UI-01 — [caption describing screen and flow step]](../Assets/Prototypes/UC-[ID]/UI-01.png)

## 11. Open questions / glossary (optional)
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| Term / question | Definition / owner / status |
|---|---|
| [term or question] | [details] |
