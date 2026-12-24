#!/usr/bin/env bash
set -euo pipefail
# Everything below targets only the container created by this invocation.
test_backend_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
test_container_name="nexus-crm-test-$(date +%s)-$$"
test_container_id=""
cleanup() {
  if [[ -n "$test_container_id" ]]; then docker rm -f "$test_container_id" >/dev/null; fi
}
trap cleanup EXIT
for test_image in node:22-bookworm-slim postgres:16-alpine; do
  docker image inspect "$test_image" >/dev/null 2>&1 || docker pull "$test_image"
done
test_container_id=$(docker run -d --name "$test_container_name" --label nexus-crm.test=harness \
  --tmpfs /var/lib/postgresql/data:rw -e POSTGRES_USER=crm_test \
  -e POSTGRES_PASSWORD=synthetic-test-only -e POSTGRES_DB=nexus_crm_test postgres:16-alpine)
for attempt in {1..30}; do
  if docker exec "$test_container_id" pg_isready -U crm_test -d nexus_crm_test >/dev/null 2>&1; then break; fi
  if [[ "$attempt" == 30 ]]; then echo 'Test PostgreSQL did not become ready' >&2; exit 1; fi
  sleep 1
done
docker exec "$test_container_id" psql -U crm_test -d nexus_crm_test \
  -c "COMMENT ON DATABASE nexus_crm_test IS 'nexus-crm:isolated-test:v1'" >/dev/null
node_test() {
  docker run --rm --user "$(id -u):$(id -g)" --network "container:$test_container_id" \
    -e npm_config_cache=/tmp/npm \
    -e TEST_DATABASE_URL=postgres://crm_test:synthetic-test-only@127.0.0.1:5432/nexus_crm_test \
    -v "$test_backend_dir:/app" \
    -v "$test_backend_dir/../frontend/src/api:/frontend/src/api:ro" \
    -w /app node:22-bookworm-slim "$@"
}
node_test node --version
node_test npm ci
node_test npm run test:unit
node_test npm run test:integration
# Repeat integration against the same DB to prove cleanup/replay stability.
node_test npm run test:integration
