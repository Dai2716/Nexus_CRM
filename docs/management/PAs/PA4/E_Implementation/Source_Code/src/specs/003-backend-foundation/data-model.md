# Foundation data model

Only new operational DB table: schema_migrations(version text primary key, name/checksum text,
applied_at timestamptz). Each file's SHA256 identifies its immutable applied contents.
Initial migration preserves the existing 15 tables; no CRM rule/schema redesign in BE-04–06.

Test fixtures: synthetic organization, two teams, Admin/Manager/two Counselors, bcrypt hashes,
and sessions issued by real login. Delete only own fixture organization after DB identity recheck.
Test schemas use random nexus_it_* names in the dedicated marked *_test database.
Runtime: validated immutable settings, generated request UUID, bounded readiness/shutdown.
