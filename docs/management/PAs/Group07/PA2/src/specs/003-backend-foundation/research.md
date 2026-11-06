# Foundation decisions

- Use Node 22 Docker runtime because host Node/npm is missing; retain lockfile dependencies.
  Verified Node v22.23.3. Alternative host installation is unnecessary for isolated checks.
- Use Node built-in tests and real PostgreSQL 16; no new testing framework or broad DB mock.
- Version the existing schema snapshot, not generate more CRM tables. Legacy adoption is explicit
  and shape-checked; applied checksums immutable; later migrations append versions.
- Use one dedicated loopback *_test instance with database marker, unique schemas/fixtures and cleanup.
  Alternative resetting Compose's pgdata could mutate shared records and is excluded.
- Keep existing access/refresh auth behavior for baseline fixtures; BE-07+ fixes remain deferred.
  Logging/error changes only add safe operational behavior; no claim of completed RBAC/session lifecycle.
