# F04 Research Notes

## Evidence sources

- PA5 current-state baseline and proposed decisions: `docs/management/PAs/PA5/PA5_Baseline_and_Decisions.md`.
- Code discovery for F04: `docs/management/PAs/PA5/PA5_F04_Discovery.md`.
- Behavioral source for assessment capture: `docs/management/PAs/PA3/D_Use_Case_Specifications/F04/UC-002_Trial_Result.md`.
- Existing lead management contract and implementation: `src/specs/006-pa3-lead-management/` and the current CRM backend.

## Findings

Lead stage transitions, stage history, appointment scheduling, Lead detail, and audit infrastructure already exist. The `/pipeline` page still targets the legacy enrollment board. No assessment-result persistence or Lead UI was found in the discovery snapshot. F04 must expose the latest completed recommended level to F05.

## Interpretation boundaries

PA5's result fields, one-result constraint, version strategy, and no-hard-delete policy are design proposals pending review. UC-002 requires a score/outcome and assessed/recommended level, allows evaluator feedback, requires appointment completion and audit/timeline behavior, and explicitly leaves Lead stage unchanged. `006-pa3-lead-management` is reference material only and is not modified by this kit.
