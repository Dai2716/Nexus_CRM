# Foundation validation

From repository root, Docker-only setup and repeatable checks:
```bash
bash src/backend/scripts/test-docker.sh
```
Expected: Node v22, unit PASS, integration PASS twice; only script-owned test container removed.
Test guard rejects missing/mismatched URL, remote/non-test DB or missing database marker.
[Backend runbook](../../backend/README.md) explains direct npm commands, config and migrations.
[Evidence](evidence.md) records actual runs, including the initial signal-test failure.
Full-stack, live AI, auth/RBAC roadmap and NFR benchmark remain pending.
