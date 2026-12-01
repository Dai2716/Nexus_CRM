# Verification Guide

Performed by: Phan Le Thanh Nhan | Reviewed by: Pending (M3) | Edited by: Claude Code under user direction

Run after implementation. These checks have not yet been executed for F05.

## Isolated database and automated checks

From `src/backend`:

```bash
docker run -d --rm --name nexus-f05-test-pg -e POSTGRES_USER=synthetic \
  -e POSTGRES_PASSWORD=synthetic -e POSTGRES_DB=nexus_crm_test \
  -p 127.0.0.1:55441:5432 postgres:16-alpine
# Wait until PostgreSQL accepts connections, then:
docker exec nexus-f05-test-pg psql -h 127.0.0.1 -U synthetic -d nexus_crm_test \
  -c "COMMENT ON DATABASE nexus_crm_test IS 'nexus-crm:isolated-test:v1'"
npm run test:unit
env -u DATABASE_URL TEST_DATABASE_URL=postgres://synthetic:synthetic@127.0.0.1:55441/nexus_crm_test \
  npm run test:integration
docker stop nexus-f05-test-pg
```

From `src/frontend`, run `npm run build`.

## UI checks

1. Manager: create a course, try a duplicate code, edit it, then hide it with an upcoming intake.
2. Manager: create an intake, try invalid dates, then reduce capacity below occupancy.
3. Counselor: confirm catalog editing is unavailable; search by level and slot.
4. Set Lead availability and interests. With no assessed level, confirm the panel names that input.
5. After F04 integration, confirm a three-point result shows all reasons.
6. Compare a full intake and a result needing an added interest.
7. Confirm occupancy, Lead version and stage are unchanged after viewing suggestions.
