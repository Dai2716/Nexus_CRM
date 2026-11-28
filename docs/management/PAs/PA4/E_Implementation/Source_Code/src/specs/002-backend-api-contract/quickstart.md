# Validate the contract

From repository root:
```bash
cd src
SPECIFY_FEATURE_DIRECTORY=specs/002-backend-api-contract bash .specify/scripts/bash/check-prerequisites.sh --json --require-spec --require-tasks --include-tasks
cd ..
git diff --check
git diff --exit-code -- src/backend src/frontend docker-compose.yml README.md
```
Expected: active feature resolves under src; document-only change; no source/config diff.
Review [contracts/api.md](contracts/api.md) against [baseline](../../../docs/backend/BASELINE.md).
Parse JSON examples; inspect 401/403/404/409 and the synthetic list for internal consistency.
Compare source-present rows to actual route registrations; planned rows are not runtime evidence.
Frontend review and BE-49 benchmark are pending; do not mark runtime/full-stack acceptance PASS.
