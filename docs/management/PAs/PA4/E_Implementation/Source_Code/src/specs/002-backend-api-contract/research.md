# Contract decisions

- Decision: keep /api and existing mixed naming (auth camelCase, business snake_case).
  Rationale: frontend baseURL and field access already rely on them; explicit conventions avoid a rewrite.
  Alternative: /api/v1 plus global camelCase conversion adds unnecessary integration work.
- Decision: retain message/details compatibility, add code/requestId; strict allowlists and bounded paging.
  Rationale: current error middleware and frontend can adapt incrementally in implementation tasks.
  Alternative: changing every success response to a new envelope would break existing tables/auth.
- Decision: document new lead-stage/atomic-enrollment actions separately from current handlers.
  Rationale: approved DEC-04/05 differ from current enrollment-board and convert behavior.
  Alternative: silently equating existing endpoints with the target misstates acceptance.
- Decision: keep routes -> module services -> existing pg query/tx; no new framework/layer package.
  Rationale: enforce scope/transactions locally within existing module structure.
- Decision: record approved synthetic NFR, not results or production SLA.
  Rationale: user explicitly approved proposed dataset/concurrency/thresholds in this turn.

Evidence: backend app/config/auth/error/CRUD/schema and frontend api/client, pages, Pipeline sources.
No external SDK behavior, model availability, performance measurement or runtime version was assumed.
