# Use-Case Model
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

## 1. Purpose and scope
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

[State the product boundary and explain that the model is derived from the functional requirements in the Vision Document.]

## 2. Actors
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| Actor ID | Actor | Description / goal | Parent actor, if generalized |
|---|---|---|---|
| ACT-01 | [actor] | [goal and system interaction] | [actor or N/A] |

## 3. Use-case inventory
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| Use-case ID | Use case | Primary actor(s) | Related FR IDs | Workflow / priority |
|---|---|---|---|---|
| UC-001 | [name] | [actor] | [FR-001] | [workflow and priority] |

## 4. Use-case diagrams
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

[Add one or more Mermaid diagrams. Diagrams must show actors, use cases, and applicable include, extend, and actor-generalization relationships. Split by workflow when a single diagram is hard to read. Keep every use-case ID aligned with the inventory and specification files.]

### 4.1 [Workflow / diagram name]
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

```mermaid
flowchart LR
    %% Replace these illustrative node IDs and labels with the team's model.
    actorA["Actor: [name]"]
    actorB["Actor: [specialized actor]"]
    uc1(["UC-001: [Use case]"])
    uc2(["UC-002: [Included use case]"])
    uc3(["UC-003: [Optional extension]"])

    actorA --- uc1
    actorB --- uc1
    actorB -. "generalizes" .-> actorA
    uc1 -. "include" .-> uc2
    uc3 -. "extend" .-> uc1
```

> Replace the sample labels/relationships; remove relationships that do not apply. Clearly document the direction and meaning of each relationship in the diagram legend or an adjacent note.

## 5. Functional-requirement coverage
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

| Functional requirement ID | Use-case ID(s) | Diagram / specification location | Coverage status / gap |
|---|---|---|---|
| FR-001 | UC-001 | [diagram and file] | [covered / gap and action] |

## 6. Relationship notes and business rules
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

- [Explain non-obvious include, extend, generalization, or business-rule decisions.]

## 7. References
Performed by: [name(s)] | Reviewed by: [name(s)] | Edited by: [name(s)]

- [Vision Document version]
- [Other sources]
