# Quickstart: Verify Lead Interactions

Run from `src/` at the repository root for Spec Kit scripts and project commands.

## Prerequisites

- Backend dependencies installed.
- A synthetic, isolated PostgreSQL test database configured with `TEST_DATABASE_URL` for integration tests.
- Frontend dependencies installed for the frontend build/manual browser check.
- Do not point tests at shared or production data.

## Automated checks

```bash
cd src
npm --prefix backend run test:unit
TEST_DATABASE_URL="$TEST_DATABASE_URL" npm --prefix backend run test:integration
npm --prefix frontend run build
```

If an environment prerequisite is unavailable, record that check as `NOT RUN` and state why; do not claim it passed.

## Acceptance walkthrough

1. Sign in as a Counselor who owns an active synthetic Lead. Open Lead details and confirm the timeline lists events newest first with type, author, summary, and HCM-local time.
2. Add Call, Meeting, then Note. Confirm Call is the initial form value, each valid trimmed summary is saved once, and each new entry appears at the top without reloading the page.
3. Try whitespace-only text, 2,001 characters, and exactly 2,000 characters. Confirm the first two are rejected and the boundary value is accepted.
4. Try sending a client-provided `author_id`; confirm it cannot change the session author.
5. Repeat with an unrelated Counselor, an Admin, a different organization, and an archived Lead. Confirm each disallowed action creates no activity.
6. Force an audit write failure in an isolated test and confirm the activity insert is rolled back and the form retains the summary.
7. Try generic activity create/edit/delete operations for a Lead interaction. Confirm the shared routes cannot bypass the specialized append-only policy.
8. Cancel the entry form and confirm no record was created. Confirm stage and assignment histories are still visible.
9. Change the app's language setting and confirm the interaction panel follows existing translations without changing the global language behavior.

Detailed cases: [test-cases.md](test-cases.md). API and persistence details: [contract](contracts/lead-interactions-api.md), [data model](data-model.md).
