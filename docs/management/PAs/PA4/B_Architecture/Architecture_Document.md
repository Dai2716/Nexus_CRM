# PA4 Architecture Document — Group 07
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

---

## 1. Executive Summary & Technology Stack
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

Nexus CRM is a web-based customer relationship management system for educational admissions teams. It supports lead management, interaction logging, follow-up tasks, student and enrollment workflows, staff administration, audit logging, and AI-assisted email drafts.

The current implementation includes three application roles: **Administrator** (`admin`), **Manager** (`manager`), and **Counselor** (`counselor`). The API enforces role and resource-scope checks for protected operations.

### 1.1 Technology Stack Summary
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

Owner review completed by Le Duy Tai on 2026-11-28. Tran Ngoc Truc Ly completed peer review.

| Layer / Component | Technology | Declared Version / Runtime | Responsibility |
|---|---|---|---|
| **Web client** | React, React Router, Vite, Axios, HTML, CSS | React / React DOM 18.3.1, React Router 6.24.0, Vite 5.3.3, Axios 1.7.2 | Renders the CRM interface, handles client-side routing, and sends API requests. The current UI supports Vietnamese by default and an English language switch. |
| **API application** | Node.js, Express | Node.js >=22 (`engines`), Express 4.19.2 (manifest range `^4.19.2`) | Provides REST endpoints and application workflows for CRM, authentication, reporting, notifications, and AI-assisted drafts. |
| **Validation and data access** | Zod, node-postgres (`pg`) | Zod 3.23.8, `pg` 8.12.0 | Validates request data and connects the API to PostgreSQL using parameterized queries and transactions. |
| **Authentication and middleware** | JSON Web Token, bcryptjs, Helmet, CORS, cookie-parser | `jsonwebtoken` 9.0.2, bcryptjs 2.4.3, Helmet 7.1.0, CORS 2.8.5, cookie-parser 1.4.6 | Handles authentication, password hashing, security headers, cross-origin policy, and refresh cookies. |
| **Relational database** | PostgreSQL | PostgreSQL 16 | Stores CRM, user, audit, interaction, task, enrollment, and notification data. Versioned migrations manage schema changes. Application services validate future task due dates; database constraints enforce selected status values and relationships. |
| **Notification worker** | In-process Node.js worker | Runs with the API process | Processes notification-outbox records and writes recipient notifications to the internal notifications table. It does not send email. |
| **AI draft integration** | Anthropic SDK and Claude API | `@anthropic-ai/sdk` `^0.40.0`; model defaults to `claude-sonnet-4-6` and can be set with `AI_MODEL` | Generates AI-assisted email drafts when `ANTHROPIC_API_KEY` is configured. Without a key, the application uses a local sample-draft fallback. Draft approval does not send email. |
| **Local development runtime** | Docker Compose, Vite, Node.js | PostgreSQL container; Vite on port 5173; API default port 4000 | Docker Compose starts PostgreSQL. The frontend and API run as Node.js development processes. |

Package version values are declared in the package manifests; `^` allows compatible updates before the next major version. The Node.js requirement comes from `engines`, and PostgreSQL 16 is the image declared in `docker-compose.yml`.

---

## 2. C4 Level 1: System Context Diagram
Performed by: Le Duy Tai | Reviewed by: Tran Ngoc Truc Ly | Edited by: Le Duy Tai

Owner review completed by Le Duy Tai on 2026-11-28. Tran Ngoc Truc Ly completed peer review.

The System Context diagram shows the people who use Nexus CRM and the optional external AI service. PostgreSQL is an internal data-store container and is shown in the Container Diagram rather than as an external system.

```mermaid
C4Context
    title System Context Diagram for Nexus CRM (PA4)

    Person(counselor, "Admissions Counselor", "Manages assigned leads, records interactions, manages follow-up tasks, and prepares email drafts.")
    Person(manager, "Admissions Manager", "Oversees admissions workflows, assigns leads, monitors team activity, and manages enrollment operations.")
    Person(admin, "Administrator", "Manages staff and teams and reviews organization audit records.")

    System(nexus_crm, "Nexus CRM", "Supports educational admissions workflows, including leads, interactions, follow-up tasks, students, and enrollments.")

    System_Ext(anthropic_api, "Anthropic Claude API", "Optional external service used to generate AI-assisted email drafts when configured.")

    Rel(counselor, nexus_crm, "Manages assigned leads, records interactions, and prepares follow-up drafts", "Browser / HTTP(S)")
    Rel(manager, nexus_crm, "Assigns leads and oversees team workflows", "Browser / HTTP(S)")
    Rel(admin, nexus_crm, "Manages staff and teams and reviews audit records", "Browser / HTTP(S)")
    Rel(nexus_crm, anthropic_api, "Requests an AI-generated email draft when configured", "REST / HTTPS")
```

**System Context notes**

- The Anthropic integration is optional. Without an API key, the application returns a local sample draft.
- Email delivery through SMTP or another gateway is not implemented. Approving a draft changes its status; it does not send the email.
- The notification worker records internal notifications; it does not dispatch email.
- PostgreSQL is inside the Nexus CRM solution boundary and is detailed in the Container Diagram.

---

## 3. C4 Level 2: Container Diagram
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

Nexus CRM has four containers: a web server that delivers the frontend bundle, the React Single-Page Application running in the user's browser, the Node.js/Express API application, and the PostgreSQL database. The notification outbox worker is **not** a separate container: it is a timer started by `server.js` inside the API process (see 3.2). The only external system called at runtime is the Anthropic Claude API, and only when `ANTHROPIC_API_KEY` is configured.

```mermaid
C4Container
    title Container Diagram for Nexus CRM (PA4)

    Person(counselor, "Counselor", "Works assigned leads, records interactions, manages follow-up tasks")
    Person(manager, "Manager", "Assigns leads, oversees team pipeline, tasks and enrollment")
    Person(admin, "Administrator", "Manages staff and teams, reviews audit records")

    System_Boundary(nexus, "Nexus CRM") {
        Container(web, "Web Server", "Vite 5 dev server; vite build for static bundle", "Serves the SPA bundle and proxies /api/* to the API application")
        Container(spa, "Single-Page Application", "React 18, React Router 6, Axios", "CRM UI in Vietnamese with an English switch; keeps the access token in memory")
        Container(api, "API Application", "Node.js 22, Express 4, Zod, JWT, pg", "REST/JSON API under /api: authentication, role and team scope, validation, transactions, audit log; runs the in-process notification outbox worker")
        ContainerDb(db, "Database", "PostgreSQL 16", "Users, teams, leads, histories, activities, tasks, appointments, courses, intakes, students, registrations, notifications, audit logs")
    }

    System_Ext(claude, "Anthropic Claude API", "Optional LLM for AI email drafts")

    Rel(counselor, spa, "Uses", "Browser")
    Rel(manager, spa, "Uses", "Browser")
    Rel(admin, spa, "Uses", "Browser")
    Rel(web, spa, "Delivers HTML/JS/CSS bundle", "HTTP(S)")
    Rel(spa, web, "Calls /api/*", "HTTP :5173")
    Rel(web, api, "Proxies /api/*", "HTTP :4000")
    Rel(api, db, "Parameterised SQL in transactions; worker polls notification_outbox every 15 s", "PostgreSQL wire protocol, TCP 5432")
    Rel(api, claude, "Requests an email draft when ANTHROPIC_API_KEY is set", "HTTPS, @anthropic-ai/sdk")

    UpdateLayoutConfig($c4ShapeInRow="3", $c4BoundaryInRow="1")
```

### 3.1 Container specifications
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| Container | Technology | Port | Interfaces | Responsibilities | Code |
|---|---|---|---|---|---|
| **Web Server** | Vite 5.3 (`npm run dev`); `vite build` produces a static bundle in `dist/` | 5173 | HTTP; proxy `/api` → `http://localhost:4000` | Delivers the SPA. The proxy keeps the SPA and API on one origin, so the refresh cookie and the `CLIENT_ORIGIN` check (default `http://localhost:5173`) work. | `src/frontend/vite.config.js` |
| **Single-Page Application** | React 18.3, React Router 6.24, Axios 1.7 | (browser) | Calls `/api/*`; adds `X-CSRF-Protection: 1` on `/auth/login`, `/auth/refresh`, `/auth/logout`; retries once after `/auth/refresh` on `401` | UI for leads, pipeline, interactions, follow-up tasks (overdue badges; create, reschedule and complete dialogs), students, enrollments, staff, audit log and AI drafts. Menus and routes are filtered by role. The access token is kept in memory; `localStorage` stores only the UI language. | `src/frontend/src/` (`api/client.js`, `App.jsx`, `components/Layout.jsx`, `pages/`) |
| **API Application** | Node.js ≥ 22, Express 4.19, Helmet 7, CORS 2.8, cookie-parser, Zod 3.23, bcryptjs 2.4, jsonwebtoken 9, pg 8.12, @anthropic-ai/sdk 0.40 | 4000 (`PORT`) | REST/JSON: public `/api/health`, `/api/auth`; authenticated `/api/users`, `/teams`, `/leads` (including stage changes and nested appointment results), `/pipeline-stages`, `/activities`, `/tasks`, `/courses`, `/class-intakes`, `/appointments`, `/students`, `/guardians`, `/registrations`, `/enrollments`, `/ai`, `/dashboard`, `/audit-logs` | Authentication (15-minute JWT access token, rotating 7-day HttpOnly refresh cookie, per-IP login limiter); role checks for Administrator, Manager and Counselor plus team/owner data scope; validation; transactional writes with audit logging; notification outbox worker. `/api/pipeline-stages` and `/api/enrollments/*` are the legacy enrollment board, not F04 Lead stage routes. | `src/backend/src/` (`app.js`, `server.js`, `middleware/`, `modules/`) |
| **Database** | PostgreSQL 16 (`postgres:16` image via Docker Compose) | 5432 | PostgreSQL wire protocol | System of record. Versioned migrations `0001`–`0017`. F04 uses `leads.status`, `leads.version`, append-only `lead_stage_history`, and `trial_results` linked to `appointments`; migration `0017_pipeline_trial_results.sql` adds one current result per appointment and its score/version/audit metadata. | `src/backend/src/db/migrations/`, `docker-compose.yml` (volume `pgdata`) |

### 3.2 Notes and boundaries
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

- **Notification outbox worker:** `startNotificationOutboxWorker()` in `modules/crm/notification-outbox.service.js` runs every 15 s inside the API process. It claims pending `notification_outbox` rows, writes them to the in-app `notifications` table and retries with exponential backoff (5 s up to 1 h). It does not send email or call webhooks.
- **No email gateway:** Outbound email is not implemented. AI drafts are stored in `email_drafts`; approving a draft changes its status only.
- **AI is optional:** Without `ANTHROPIC_API_KEY`, the API returns a local sample draft and core CRM flows are unaffected. The model is set by `AI_MODEL`.
- **Roles:** Administrator (`admin`) manages staff and teams and is the only role allowed on `/api/audit-logs`. Follow-up tasks (`/api/tasks`) are limited to Manager and Counselor.

---

## 4. C4 Level 3: Component Views
Performed by: Phan Le Thanh Nhan, Lam Tuan Khanh, and Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

### 4.1 F06/UC-002 Follow-up Task Component View (API Application)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

This view shows the API components involved in follow-up task management. The full backend and frontend Component Diagrams are owned by Tran Ngoc Truc Ly and Lam Tuan Khanh.

```mermaid
flowchart LR
    SPA["SPA<br/>LeadDetail task panel, Tasks page,<br/>Create / Reschedule / Complete dialogs"]
    subgraph API["API Application (Express)"]
        Auth["authenticate<br/>(middleware/auth.js)"]
        Role["authorize('counselor','manager')<br/>(middleware/auth.js)"]
        Routes["tasksRouter<br/>(modules/crm/crm.routes.js)"]
        Service["task.service.js<br/>create / list / get /<br/>reschedule / complete / cancel"]
        Scope["scopeClause<br/>(utils/scope.js)"]
        Audit["appendAudit<br/>(middleware/audit.js)"]
        Tx["tx / query<br/>(db/pool.js)"]
        Errors["errorHandler<br/>(middleware/error.js)"]
    end
    DB[("PostgreSQL<br/>tasks, activities,<br/>audit_logs, leads, users")]

    SPA -->|"JSON /api/tasks"| Auth --> Role --> Routes --> Service
    Service --> Scope
    Service --> Audit
    Service --> Tx --> DB
    Audit --> Tx
    Routes -.->|"Zod / HttpError"| Errors
```

| Component | Responsibility |
|---|---|
| `tasksRouter` | `GET /api/tasks` (filters `leadId`, `status`, `assigneeId`, `overdue`, `q`), `POST /api/tasks`, `GET /api/tasks/:id`, `PATCH /api/tasks/:id/reschedule`, `PATCH /api/tasks/:id/complete`, `DELETE /api/tasks/:id` (soft cancel). |
| `task.service.js` | Validates input with Zod (non-empty title, `low`/`medium`/`high` priority, future deadline). Assigns the task to the current Lead owner, who must be an active Counselor. Rejects archived leads. Locks the task row (`FOR UPDATE OF t`) before changes. Blocks reschedule, complete and cancel on `done`, `cancelled` or `closed` tasks. Writes the task, a lead timeline note (`activities`) and an audit entry in one transaction. |
| `scopeClause` | Counselor: tasks assigned to them. Manager: tasks assigned to members of their team or to themselves. Out-of-scope tasks return `404`. |
| Overdue rule (DEC-09) | `is_overdue = (status = 'todo' AND due_at < now())`, computed in every query; never stored. |

### 4.2 F06/UC-003 Placement / Trial Appointment Component Architecture
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Lam Tuan Khanh

- `appointment.service.js` implements `POST /api/leads/:id/appointments` and `GET /api/appointments`, mounted through `crm.routes.js` and `app.js`.
- Scheduling is limited to active, in-scope Leads in `consulting` or `trial`. Counselors may select themselves or an active same-team Counselor and default to self. Managers must explicitly select an active same-team Counselor. Administrator is not an appointment actor.
- Transaction-scoped advisory locks serialize conflict checks for the selected staff member and learner. Intervals use half-open `[start,end)` semantics: overlapping scheduled appointments are rejected with `409 APPOINTMENT_TIME_CONFLICT`; adjacent appointments are allowed.
- A successful transaction writes the appointment, linked call-before task (due at appointment start), Lead timeline activity, and audit row together. Failure of any write rolls back all four records.
- The React Lead detail dialog creates appointments; the calendar lists appointments within Counselor/Manager scope. Input and display use `Asia/Ho_Chi_Minh`; visible date formatting follows the selected UI language.

### 4.3 C4 Level 3: Frontend Component Diagram
Performed by: Lam Tuan Khanh | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Lam Tuan Khanh

This diagram follows the current `src/frontend/src/` implementation. `main.jsx` mounts the route tree inside language and authentication providers. The authenticated layout hosts the feature routes, while pages use one shared Axios client for backend requests.

```mermaid
C4Component
    title Frontend Component Diagram — Nexus CRM (PA4)

    Person(staffUser, "Staff User", "Counselor, Manager, or Administrator using the CRM in a browser")

    Container_Boundary(frontendSpa, "Nexus CRM Frontend SPA") {
        Component(bootstrap, "Application Bootstrap", "React DOM / main.jsx", "Mounts the application root and global CSS; wraps the app in BrowserRouter, LanguageProvider, and AuthProvider.")
        Component(browserRouter, "Browser Router", "React Router / BrowserRouter", "Provides URL, navigation, and nested-route context.")
        Component(languageProvider, "Language Provider", "i18n.jsx / React Context", "Stores Vietnamese or English preference in localStorage, exposes language state, and localizes visible DOM text.")
        Component(authProvider, "Authentication Provider", "AuthContext.jsx / React Context", "Restores the session on startup and exposes user/loading state plus login and logout actions.")
        Component(appRoutes, "Route Composition", "React Router / App.jsx", "Maps paths to the Login, Dashboard, Pipeline, and feature-page components; nests signed-in routes under ProtectedRoute and Layout.")
        Component(routeGuard, "Protected Route", "ProtectedRoute.jsx", "Waits for auth initialization, redirects signed-out users to Login, and applies route-level role filters.")
        Component(appLayout, "Authenticated Layout", "Layout.jsx", "Renders role-filtered navigation, language switch, user identity, sign-out control, and nested route Outlet.")
        Component(loginPage, "Login Page", "Login.jsx", "Collects credentials and delegates authentication to AuthProvider.")
        Component(dashboardPage, "Dashboard Page", "Dashboard.jsx", "Loads and renders dashboard summary metrics.")
        Component(pipelinePage, "Admissions Pipeline Page", "Pipeline.jsx", "Loads enrollment stages and submits stage changes.")
        Component(featurePages, "CRM Feature Pages", "pages/pages.jsx", "Exports Leads, LeadForm, LeadDetail, Appointments, Students, StudentDetail, Guardians, Courses, Tasks, Activities, EmailDrafts, Users, and AuditLog. Lead and enrollment workflows compose dialogs within this module.")
        Component(dataTable, "Shared Data Table", "DataTable.jsx", "Loads and searches rows for list views, including Students, Guardians, Courses, Tasks, Activities, EmailDrafts, Users, and AuditLog.")
        Component(apiClient, "API Client", "Axios / api/client.js", "Calls /api with credentials and access-token/CSRF headers; retries eligible 401 responses through a shared refresh request.")
    }

    Container_Ext(backendApi, "Nexus CRM Backend API", "Node.js / Express", "REST endpoints under /api; authoritative authentication, role, and resource-scope checks.")

    Rel(staffUser, bootstrap, "Uses in browser", "HTTPS")
    Rel(bootstrap, browserRouter, "Creates routing context")
    Rel(bootstrap, languageProvider, "Wraps the application")
    Rel(bootstrap, authProvider, "Wraps the application")
    Rel(browserRouter, appRoutes, "Provides Routes and Route")
    Rel(appRoutes, loginPage, "Routes /login to")
    Rel(appRoutes, routeGuard, "Wraps signed-in route tree with")
    Rel(routeGuard, authProvider, "Reads user and loading state from")
    Rel(routeGuard, appLayout, "Renders after access check")
    Rel(appLayout, authProvider, "Reads user and invokes logout from")
    Rel(appLayout, languageProvider, "Reads and changes language through")
    Rel(appLayout, browserRouter, "Uses NavLink and Outlet from")
    Rel(appRoutes, dashboardPage, "Routes / to")
    Rel(appRoutes, pipelinePage, "Routes /pipeline to")
    Rel(appRoutes, featurePages, "Routes CRM paths to")
    Rel(authProvider, apiClient, "Uses for session refresh, login, and logout")
    Rel(apiClient, authProvider, "Dispatches auth:logout when refresh fails")
    Rel(loginPage, authProvider, "Submits credentials through")
    Rel(loginPage, browserRouter, "Uses Navigate and useNavigate from")
    Rel(dashboardPage, apiClient, "Loads dashboard data through")
    Rel(pipelinePage, apiClient, "Loads and updates enrollment stages through")
    Rel(featurePages, apiClient, "Loads and updates feature data through")
    Rel(featurePages, dataTable, "Composes generic list views from")
    Rel(featurePages, browserRouter, "Uses Link, useNavigate, and useParams from")
    Rel(dataTable, apiClient, "Loads list data through")
    Rel(featurePages, authProvider, "Reads current user and role from")
    Rel(featurePages, languageProvider, "Reads language for appointment date formatting")
    Rel(apiClient, backendApi, "Sends authenticated JSON requests to", "HTTPS / REST")
```

Route-level guards and role-filtered navigation control client-side routing and visibility. The backend remains authoritative for authorization and resource scope. The feature-page module is grouped here for readability; its dialogs are internal to `pages/pages.jsx`, not separate route components.

---

### 4.4 C4 Level 3: Backend Component Diagram
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai | Edited by: Tran Ngoc Truc Ly

This view describes the components inside the existing Express API application. Components are grouped by responsibility; they run in one Node.js process. The Frontend SPA, PostgreSQL database, and optional Anthropic Claude API are outside this container boundary. The diagram shows the principal dependencies; the table below records the shared security, audit, and database dependencies without drawing a separate connector for every module.

#### 4.4.1 Component overview
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai | Edited by: Tran Ngoc Truc Ly

The diagram uses short labels, four components per row, and generous spacing. Detailed responsibilities and source locations are listed below so that the component boxes remain readable when the diagram is opened at full size.

```mermaid
%%{init: {"c4": {"diagramMarginX": 15, "diagramMarginY": 20, "width": 200, "height": 100, "padding": 20, "boxMargin": 50, "c4ShapeMargin": 35, "c4ShapePadding": 30, "c4BoundaryInRow": 1, "c4ShapeInRow": 4}}}%%
C4Component
    title Backend Component Diagram - Nexus CRM (PA4)

    Container_Ext(backendSpa, "Frontend SPA", "React / Axios", "Calls REST endpoints under /api.")

    Container_Boundary(backendApi, "Nexus CRM Backend API - one Node.js process") {
        Component(backendAuth, "Authentication Module", "auth.routes.js / auth.service.js", "Login, refresh rotation, logout, password change.")
        Component(backendHttp, "HTTP Application", "Express / app.js", "Request middleware, health checks, route mounting, error handling.")
        Component(backendCrm, "CRM Routes and Services", "crm.routes.js / CRM services", "Lead, Student, Guardian, registration, tasks and appointments.")
        Component(backendSecurity, "Access Control", "auth.js / scope helpers", "Current session, role checks, organization and data scope.")
        Component(backendStaff, "Staff and Teams", "users.routes.js", "Staff lists and Administrator-managed staff/team writes.")
        Component(backendAudit, "Audit Writer", "middleware/audit.js", "Transactional appendAudit and legacy response-finish audit.")
        Component(backendDb, "Database Access", "pg / db/pool.js", "Connection pool, queries, transactions and readiness probe.")
        Component(backendWorker, "Notification Outbox Worker", "notification-outbox.service.js", "Processes assignment notifications every 15 seconds.")
        Component(backendAi, "AI Email Drafts", "ai.routes.js", "Generate, edit, approve and discard drafts.")
        Component(backendReports, "Dashboard and Audit Queries", "dashboard.routes.js / audit.routes.js", "Summary metrics and Administrator-only audit-log reads.")
    }

    ContainerDb_Ext(backendPostgres, "CRM Database", "PostgreSQL 16", "Business records, sessions, audit logs and notification outbox.")
    System_Ext(backendClaude, "Anthropic Claude API", "Optional email-draft generation over HTTPS.")

    Rel(backendSpa, backendHttp, "Calls", "HTTP / JSON locally")
    Rel(backendHttp, backendAuth, "Auth routes")
    Rel(backendHttp, backendCrm, "CRM routes")
    Rel(backendHttp, backendStaff, "Staff routes")
    Rel(backendHttp, backendAi, "Draft routes")
    Rel(backendCrm, backendSecurity, "Checks scope")
    Rel(backendCrm, backendAudit, "Audit")
    Rel(backendCrm, backendWorker, "Enqueues")
    Rel(backendCrm, backendDb, "Transactions")
    Rel(backendAuth, backendDb, "Sessions")
    Rel(backendSecurity, backendDb, "Identity")
    Rel(backendAi, backendClaude, "Optional generation", "HTTPS")
    Rel(backendWorker, backendDb, "Outbox delivery")
    Rel(backendAudit, backendDb, "Audit writes")
    Rel(backendDb, backendPostgres, "Queries", "PostgreSQL wire protocol")

    Rel(backendReports, backendDb, "Scoped queries")

    UpdateRelStyle(backendCrm, backendSecurity, $offsetY="-25")
    UpdateRelStyle(backendAudit, backendDb, $offsetY="25")
    UpdateLayoutConfig($c4ShapeInRow="4", $c4BoundaryInRow="1")
```

#### 4.4.2 Responsibilities and code traceability
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai | Edited by: Tran Ngoc Truc Ly

Source paths below are relative to `src/backend/src/`.

| Component | Responsibility and implementation boundary | Source files |
|---|---|---|
| HTTP Application | `createApp()` mounts health/auth routes and the authenticated API router; applies request context, Helmet, CORS, JSON/cookie parsing, not-found handling and the common error handler. The health readiness probe uses Database Access. | `app.js`, `middleware/request.js`, `middleware/error.js` |
| Authentication Module | Validates credentials, issues access tokens, rotates refresh sessions, logs out and changes passwords. Login limiting and cookie-origin checks are applied by the auth routes. `/me` and `/change-password` also use `authenticate`. | `modules/auth/auth.routes.js`, `auth.service.js`, `auth.security.js` |
| Access Control | `authenticate` verifies JWT claims and the current active database session. `authorize` restricts roles; scope/policy helpers supply organization, team, owner and Lead access rules to the calling modules. | `middleware/auth.js`, `utils/scope.js`, `modules/crm/lead-policy.js` |
| CRM Routes and Services | Mounts Lead, Student, Guardian, course, pipeline, class-intake, registration, activity, task and appointment endpoints. Lead lifecycle services, interaction logging, task management, scheduling and class registration enforce their business rules and transactional writes. Shared CRUD routes use the existing CRUD factory. | `modules/crm/crm.routes.js`, `lead*.js`, `task.service.js`, `appointment.service.js`, `class-intake.service.js`, `utils/crud.js` |
| F07/UC-001 conversion within CRM | `POST /api/leads/:id/convert` is implemented directly in `crm.routes.js`. It validates and normalizes input, locks an eligible scoped Lead, creates a Student, optionally creates/reuses a Guardian and primary link, updates the Lead reference/version, and calls `appendAudit` in the same transaction. | `modules/crm/crm.routes.js`, `lead-normalization.js`, `middleware/audit.js`, `db/pool.js` |
| Staff and Teams | Authenticated staff can list users. Administrator authorization protects staff/team writes. Uses the shared database access and audit helpers; team CRUD is built by the existing CRUD factory. | `modules/users/users.routes.js`, `utils/crud.js` |
| AI Email Drafts | Loads scoped Lead/Student context, generates and persists drafts, and supports edit/approve/discard. Calls Claude only when an API key is configured; otherwise creates sample content locally. Uses Database Access, scope helpers and the legacy audit helper. Approval currently records draft approval; actual email delivery is not implemented. | `modules/ai/ai.routes.js` |
| Dashboard and Audit Queries | Dashboard queries compute organization/role-scoped summary metrics. Audit-log queries are organization-scoped and are mounted behind `authorize('admin')`. Both query PostgreSQL through Database Access. | `modules/dashboard/dashboard.routes.js`, `modules/audit/audit.routes.js`, `app.js` |
| Notification Outbox Worker | Assignment workflows enqueue outbox intents using their transaction client. The worker claims pending entries, writes in-app notifications, and retries failures. It starts in the API process after the listener is ready and stops during shutdown. | `modules/crm/lead-assignment.service.js`, `notification-outbox.service.js`, `server.js` |
| Audit Writer | `appendAudit(client, ...)` writes using the caller's transaction client, so a failed audit rolls back that business transaction. Older routes use `auditable(...)` after response completion; this legacy audit is not atomic with their mutation. | `middleware/audit.js` |
| Database Access | Exposes the `pg.Pool`, `query`, `checkReady` and `tx` helpers. `tx` checks out a client, begins a transaction, commits/rolls back and releases the client. Services may use that client directly for all writes within one transaction. | `db/pool.js` |

#### 4.4.3 F07 conversion and related component boundaries
Performed by: Tran Ngoc Truc Ly | Reviewed by: Le Duy Tai | Edited by: Tran Ngoc Truc Ly

1. The Frontend SPA submits `POST /api/leads/:id/convert` through the HTTP Application. Authentication and the Lead router's Counselor/Manager role check run before conversion.
2. The conversion handler validates Student/optional Guardian input, applies Lead scope, and locks the Lead in a database transaction. Only an unarchived Consulting/Trial Lead without a saved Student can be converted.
3. Student creation, optional Guardian reuse/linking, the Lead Student reference and version update, and the conversion audit commit together. Conversion preserves the Lead's current pipeline stage.
4. The frontend receives the saved Student and can continue to F07/UC-002 class registration. `class-intake.service.js` owns the subsequent capacity allocation, registration and Enrolled stage transition; these are a separate transaction from conversion.

The F06 task and appointment views in Sections 4 and 4.2 provide the detailed workflow views behind the CRM component. Section 4.3 describes the calling Frontend SPA. Shared components and the outbox worker shown here belong to the same API process; the database is accessed through the existing `pg` pool. Runtime secrets come from configuration and are not included in the diagram.

### 4.5 F04 Lead Pipeline and Placement / Trial Results
Performed by: Architecture document maintainer | Source review updated 2026-12-11

**Implementation status (2026-12-11):** F04 stage transitions, history, result persistence, and Lead detail UI are present in the current source and migrations. This document records a source/schema review; it does not claim a new test run. The separate [F04 verification record](../../../../../src/specs/012-pa5-pipeline-trial-results/verification.md) remains marked “Not run.”

F04 Lead stages are separate from the older enrollment Kanban. The `/pipeline` frontend page and `/api/pipeline-stages`, `/api/enrollments/*` endpoints still manage enrollment records. F04 stage changes are made on a Lead from its detail view using `PATCH /api/leads/:id/stage`; `GET /api/leads/:id` returns the current Lead, `stage_history`, `trial_results`, appointments, and authorized actions.

#### 4.5.1 Stage transition sequence

```mermaid
sequenceDiagram
    actor Staff as Counselor or Manager
    participant UI as LeadDetail UI
    participant API as PATCH /api/leads/:id/stage
    participant S as changeLeadStage
    participant DB as PostgreSQL
    Staff->>UI: Select stage, reason, expected_version
    UI->>API: PATCH stage payload
    API->>S: authorize counselor/manager; validate payload
    S->>DB: BEGIN; SELECT scoped Lead FOR UPDATE
    S->>S: Check version, transition policy, archive state
    alt requested stage is enrolled
        S-->>API: 409 CLASS_REGISTRATION_REQUIRED
    else transition is valid
        S->>DB: UPDATE leads.status, lost_reason, version
        S->>DB: INSERT lead_stage_history
        S->>DB: INSERT audit_logs (stage_change)
        S->>DB: COMMIT
        API-->>UI: 200 saved Lead
        UI->>API: GET /api/leads/:id
        API->>DB: Read Lead and ordered stage history
        API-->>UI: Refreshed Lead detail
    end
```

The canonical stages are `new`, `contacted`, `consulting`, `trial`, `enrolled`, and `lost`. The service locks the Lead row and enforces optimistic `expected_version`; loss and reopen transitions require a reason, and only a Manager can reopen `lost`. `enrolled` is reached through class registration, not a direct stage patch. The stage update, history event, and audit row share one transaction.

#### 4.5.2 Placement / trial result sequence

```mermaid
sequenceDiagram
    actor Staff as Counselor or Manager
    participant UI as LeadDetail appointment panel
    participant API as Nested appointment result route
    participant S as trial-result.service
    participant DB as PostgreSQL
    Staff->>UI: Record result for eligible appointment
    UI->>API: POST /api/leads/:leadId/appointments/:appointmentId/result
    API->>S: authorize counselor/manager; validate fields
    S->>DB: BEGIN; lock scoped Lead and appointment
    S->>DB: Check appointment type, lifecycle, duplicate result
    S->>DB: INSERT trial_results (version 1)
    S->>DB: UPDATE appointments status to completed
    S->>DB: INSERT activities timeline event
    S->>DB: INSERT audit_logs (create trial_result)
    S->>DB: COMMIT
    API-->>UI: 201 result with completed appointment status
    UI->>API: GET /api/leads/:id
    API->>DB: Read appointments and trial_results
    API-->>UI: Refreshed Lead detail
    opt Edit existing result
        Staff->>UI: Save changed result with expected_version
        UI->>API: PATCH nested result route
        API->>S: updateTrialResult
        S->>DB: Lock result; compare version; update and audit
        S->>DB: COMMIT
        API-->>UI: Updated result; appointment remains completed
    end
```

Only `placement_test` and `trial_class` appointments can receive a result. Cancelled or not-yet-started appointments are rejected; a completed appointment can only edit its existing result. Create writes the result, completes the appointment, adds the Lead timeline activity, and appends audit in one transaction. Edits use the result `version` and return `409 STALE_TRIAL_RESULT_VERSION` on stale writes. The single-row-per-appointment constraint is also enforced by the database.

#### 4.5.3 F04 schema and route traceability

| Concern | Current implementation |
|---|---|
| Stage update route | `PATCH /api/leads/:id/stage`, counselor/manager; `changeLeadStage` in `modules/crm/lead-stage.service.js`. |
| Stage and history read | `GET /api/leads/:id`; `getLeadDetail` returns ordered `stage_history` and role/scope-aware `authorized_actions`. |
| Result routes | `POST` and `PATCH /api/leads/:leadId/appointments/:appointmentId/result`; both require counselor/manager authorization. |
| Lead stage fields | `leads.status`, `lost_reason`, `version`, `archived_at`; current stage enum constraint is introduced in migration `0004`. |
| Stage history entity | `lead_stage_history`: `id`, `org_id`, `lead_id`, `from_stage`, `to_stage`, `actor_id`, `occurred_at`, `reason`, `request_id`; migration `0005` adds canonical-stage checks and time indexes. Events are appended, not updated. |
| Assessment entity | `trial_results`: `score_value`, `score_scale`, `score_max`, `recommended_level`, `instructor_comments`, `admissions_recommendation`, `version`, `created_by/at`, `updated_by/at`; migration `0017` adds organization-safe Lead, appointment, and user foreign keys, one-result-per-appointment uniqueness, score checks, and a Lead/time index. |
| Appointment integration | `appointments.appointment_type`, `ends_at`, `room`, `course_id`; result creation changes `status` to `completed`. These columns are added in `0011`; `tasks.appointment_id` and `activities.appointment_id` link reminders and timeline events. |
| Assessment side effects | Result creation adds a `trial_class` activity and an audit row in the same transaction. F05 reads the latest completed assessment's `recommended_level` through `getLatestAssessedLevel`; recording a result does not implicitly change the Lead stage. |
| Legacy enrollment board | `/pipeline` currently renders `pages/Pipeline.jsx` and calls `/enrollments/board/all` and `/enrollments/:id/stage`; `/api/pipeline-stages` CRUDs `pipeline_stages`. This is distinct from F04's Lead pipeline. |

---

## 5. Deployment Diagram
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

The project is run locally for development, grading and the demo, using `quick-launch.bat` (Windows + WSL2) or the commands in the README. There is no hosted production environment in PA4.

```mermaid
C4Deployment
    title Deployment Diagram for Nexus CRM (local development and demo)

    Deployment_Node(pc, "Developer / evaluator machine", "Windows 10/11 with WSL2, or Linux") {
        Deployment_Node(browser, "Web browser", "Chrome, Edge or Firefox") {
            Container(spa, "Single-Page Application", "React 18", "Loaded from http://localhost:5173")
        }
        Deployment_Node(node_web, "Node.js 22 process", "npm run dev in src/frontend") {
            Container(web, "Web Server", "Vite 5", "Port 5173; proxies /api to port 4000")
        }
        Deployment_Node(node_api, "Node.js 22 process", "npm run dev in src/backend") {
            Container(api, "API Application", "Express 4", "Port 4000; runs the notification outbox worker")
        }
        Deployment_Node(docker, "Docker Engine (in WSL2 on Windows)", "Docker Compose v2") {
            Deployment_Node(dbc, "Compose service db", "Image postgres:16, restart unless-stopped") {
                ContainerDb(db, "Database", "PostgreSQL 16", "Port 5432; data in named volume pgdata")
            }
        }
    }
    System_Ext(claude, "Anthropic Claude API", "Optional, internet")

    Rel(web, spa, "Delivers bundle", "HTTP :5173")
    Rel(spa, web, "Calls /api/*", "HTTP :5173")
    Rel(web, api, "Proxies /api/*", "HTTP :4000")
    Rel(api, db, "Connection pool (max 10)", "TCP :5432")
    Rel(api, claude, "Email draft requests", "HTTPS :443")
```

### 5.1 Deployment node specifications
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| Node | Runs | Ports | Configuration | Notes |
|---|---|---|---|---|
| **Web browser** | SPA | — | — | Any current Chrome, Edge or Firefox. |
| **Node.js process (frontend)** | Vite dev server | 5173 | `vite.config.js` proxy `/api` → `http://localhost:4000` | `npm run build` produces static files in `src/frontend/dist/` (not committed). |
| **Node.js process (API)** | Express API and outbox worker | 4000 | `src/backend/.env`: `DATABASE_URL`, `JWT_SECRET` (generated by `quick-launch.bat`), optional `PORT`, `CLIENT_ORIGIN`, `DB_POOL_MAX` (default 10), `SHUTDOWN_TIMEOUT_MS` (default 5000), `ANTHROPIC_API_KEY`, `AI_MODEL` | Run `npm run db:migrate` before start. On SIGINT/SIGTERM the server stops the worker, drains connections and closes the pool within `SHUTDOWN_TIMEOUT_MS`. |
| **Docker container `db`** | PostgreSQL 16 | `5432:5432` | `POSTGRES_USER=crm`, `POSTGRES_PASSWORD=crm`, `POSTGRES_DB=edu_crm` (local development values only) | Named volume `pgdata` keeps data across restarts. |
| **Anthropic Claude API** | External LLM | 443 | `ANTHROPIC_API_KEY` | Optional; not required to run or grade the system. |

---

## 6. Architecture to Codebase Traceability Matrix
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| Architectural element | Location in repository | Responsibility | Verified behaviour |
|---|---|---|---|
| Web Server | `src/frontend/vite.config.js` | Dev server and `/api` proxy | Port 5173, proxy to `http://localhost:4000`. |
| SPA | `src/frontend/src/` | Routing, pages, API client | Role-filtered menu (`components/Layout.jsx`) and routes (`App.jsx`); Administrator-only Audit Log; Tasks only for Manager and Counselor. |
| Follow-up task UI | `src/frontend/src/pages/pages.jsx` | `CreateTaskDialog`, `RescheduleTaskDialog`, `CompleteTaskDialog`, task panel in `LeadDetail`, `Tasks` page | Overdue tasks shown with a red border and "Overdue" label; Tasks page shows lead, priority, status, due time and assignee. |
| API entry | `src/backend/src/server.js` | Listener, outbox worker, graceful shutdown | Port 4000; worker every 15 s; shutdown within `SHUTDOWN_TIMEOUT_MS`. |
| API app | `src/backend/src/app.js` | Middleware and route mounting | Helmet, CORS limited to `CLIENT_ORIGIN`, `authenticate` on all private routes, `authorize('admin')` on `/api/audit-logs`. |
| Task routes | `src/backend/src/modules/crm/crm.routes.js` | `tasksRouter` | `authorize('counselor', 'manager')`. |
| Task service | `src/backend/src/modules/crm/task.service.js` | F06/UC-002 business rules | Future deadline, active-Counselor assignee, row locking, timeline + audit in one transaction, overdue derived per DEC-09. |
| Task migration | `src/backend/src/db/migrations/0010_follow_up_tasks.sql` | Schema change for tasks | Adds `outcome`, `completed_at`, statuses `todo`/`doing`/`done`/`cancelled`/`closed`, indexes `idx_tasks_lead_status`, `idx_tasks_assignee_overdue`, `idx_tasks_due_status`. |
| Task tests | `src/backend/tests/integration/follow-up-tasks.test.js` | F06/UC-002 integration tests | 10 tests: create, validation, overdue/reschedule, complete, scope, Manager assignment, inactive owner, cancel, search. |
| Database runtime | `docker-compose.yml` | PostgreSQL container | `postgres:16`, port 5432, volume `pgdata`. |
| Appointment service | `src/backend/src/modules/crm/appointment.service.js` | F06/UC-003 scheduling and conflict checks | Scope, interval, same-team proctor, reminder, timeline and audit writes are transactional. |
| Appointment routes/UI | `src/backend/src/modules/crm/crm.routes.js`, `src/frontend/src/pages/pages.jsx` | Schedule from Lead detail and view calendar | Counselor/Manager only; scheduling, pre-submit dialog cancellation and timezone display confirmed (Meeting 3, 2026-11-28). |
| Appointment migration | `src/backend/src/db/migrations/0011_schedule_placement_trial.sql` | FR-034 schema extension | Version 0011 follows PA4 task migration 0010. |
| F04 Lead stage service | `src/backend/src/modules/crm/lead-stage.service.js`, `lead-policy.js`, `lead-detail.service.js` | Stage policy, transition write, history read | `PATCH /api/leads/:id/stage`; scoped row lock, expected-version and transition checks; update + `lead_stage_history` + audit are atomic. |
| F04 assessment service/routes | `src/backend/src/modules/crm/trial-result.service.js`, `crm.routes.js` | Placement/trial result create and edit | Nested POST returns 201 and completes eligible appointment; PATCH uses result version; timeline and audit are written transactionally. |
| F04 schema migrations | `src/backend/src/db/migrations/0004_lead_lifecycle_courses.sql`, `0005_lead_stage_history.sql`, `0011_schedule_placement_trial.sql`, `0017_pipeline_trial_results.sql` | Canonical Lead stages, append-only history, assessment persistence | Migration 0017 creates `trial_results`, unique per appointment, with score bounds, optimistic version and same-organization foreign keys. |
| F04 UI and result integration | `src/frontend/src/pages/pages.jsx`, `src/backend/src/modules/crm/lead-detail.service.js` | Stage history and appointment result forms in Lead detail | Lead detail displays stage history and result fields; this is the F04 Lead workflow. `/pipeline` remains the enrollment board. |
| Local launcher | `quick-launch.bat` | Windows + WSL2 start-up | Starts PostgreSQL, runs migrations, starts API and web app. |

---

## 7. Review & Verification Confirmation
Performed by: Le Duy Tai, Phan Le Thanh Nhan, Nguyen Quang Huy, and Lam Tuan Khanh | Reviewed by: Le Duy Tai, Tran Ngoc Truc Ly, and Nguyen Quang Huy | Edited by: Phan Le Thanh Nhan

- **Role consistency:** The implementation has three roles: Administrator (`admin`), Manager (`manager`) and Counselor (`counselor`). Le Duy Tai confirmed that Administrator remains in PA4 on 2026-11-28; Tran Ngoc Truc Ly completed the independent review.
- **Code check (2026-11-27, Phan Le Thanh Nhan):** Sections 3–6 were checked against `origin/main` after PRs #40–#45: ports (`vite.config.js` 5173 → 4000, `settings.js` default 4000, `docker-compose.yml` 5432), route prefixes in `app.js`, worker start-up in `server.js`, and migration `0010`. Re-checked on 2026-11-28 at `1868ad1`: backend unit 13/13, integration 53/53, frontend build passed (see the Weekly Report).
- **System Context / Tech Stack owner check (2026-11-28):** Checked against the package manifests, Node engine, Docker Compose configuration, and AI route. Claude is optional; without an API key, the app generates a sample draft. The app does not send email. Tran Ngoc Truc Ly completed peer review.
- **Architecture cross-review:** Completed by Nguyen Quang Huy. Completion was confirmed by Tran Ngoc Truc Ly on 2026-11-28.
- **Reviewed by:** Le Duy Tai, Tran Ngoc Truc Ly, and Nguyen Quang Huy.

- **F06/UC-003 branch evidence (2026-11-27):** Focused API acceptance 2/2 and backend integration 43/43 passed on disposable PostgreSQL 16 before this merge; frontend build passed. See the [Weekly Report](../F_Reports/Weekly_Reports.md#integrated-build-verification) for merged-build test results.

- **F04 source and migration review (2026-12-11):** Updated Sections 3, 4.5 and 6 against the current CRM routes, `lead-stage.service.js`, `lead-policy.js`, `lead-detail.service.js`, `trial-result.service.js`, F04 frontend result UI, and migrations `0004`, `0005`, `0011` and `0013` (renumbered `0017` on 2026-12-15 to resolve a duplicate version). The separate F04 verification record remains “Not run”; no test results are asserted here.

**Session refresh finding (fixed 2026-11-28):** The automatic refresh call after an HTTP 401 omitted the `X-CSRF-Protection` header required by `cookieOrigin`, so the API returned `403` and users were signed out when the 15-minute access token expired. `src/frontend/src/api/client.js` now sends the header; verified against the running API (refresh without the header: `403`; with the header: `200`).
