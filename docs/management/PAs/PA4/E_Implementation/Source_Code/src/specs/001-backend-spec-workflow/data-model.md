# Workflow artifact model

No database schema changes.

- Constitution: one active file, semantic version, ratification/amendment date, principles.
- Feature: unique directory under src/specs; spec.md -> plan.md -> tasks.md, optional supporting docs.
- Roadmap row: one BE-00–58 ID, title, original dependencies, actual or planned artifact destination.
- Local feature state: .specify/feature.json stores feature_directory relative to src; ignored by Git.

A planned destination must not be labelled generated. Worklog remains the authoritative task status
and acceptance/push record; task checkboxes record completed work without claiming user approval.
