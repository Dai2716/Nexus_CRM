# Contract model

Resource/schema outlines are in [contracts/api.md](contracts/api.md); no SQL migration here.
- Contract convention: prefix/version, fields, ID/time, validation, pagination, auth/errors.
- Resource operation: path, source status, target fields, BE owner task, frontend dependency.
- NFR: approved dataset, concurrency, thresholds, measurement procedure and evidence status.

Existing schema is baseline evidence, not target schema acceptance. Intake, stage history, parent scope,
registration lifecycle and session tracking are finalized in feature specs before their migrations.
