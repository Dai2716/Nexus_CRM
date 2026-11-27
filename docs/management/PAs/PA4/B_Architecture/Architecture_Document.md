# PA4 Architecture Document — Group 07
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**F06/UC-003 amendment (2026-11-27):** Lam Tuan Khanh added appointment-scheduling components, migration/service traceability, and current verification status with Codex assistance. This amendment does not replace the original architecture ownership or pending reviewer confirmation.

---

## 1. Executive Summary & Technology Stack

Nexus CRM is a web-based customer relationship management system for educational admissions teams. It supports lead management, interaction logging, placement/trial appointment scheduling, follow-up tasks, student and enrollment workflows, staff administration, audit logging, and AI-assisted email drafts.

The current implementation includes three application roles: **Administrator** (`admin`), **Manager** (`manager`), and **Counselor** (`counselor`). The API enforces role and resource-scope checks for protected operations.

### 1.1 Technology Stack Summary

Section owner: Le Duy Tai | Reviewer: Tran Ngoc Truc Ly (pending)

| Layer / Component | Technology | Declared Version / Runtime | Responsibility |
|---|---|---|---|
| **Web client** | React, React Router, Vite, Axios, HTML, CSS | React 18.3, React Router 6.24, Vite 5.3, Axios 1.7 | Renders the CRM interface, handles client-side routing, and sends API requests. The current UI supports Vietnamese by default and an English language switch. |
| **API application** | Node.js, Express | Node.js 22 or later, Express 4.19 | Provides REST endpoints and application workflows for CRM, authentication, reporting, notifications, and AI-assisted drafts. |
| **Validation and data access** | Zod, node-postgres (`pg`) | Zod 3.23, `pg` 8.12 | Validates request data and connects the API to PostgreSQL using parameterized queries and transactions. |
| **Authentication and middleware** | JSON Web Token, bcryptjs, Helmet, CORS, cookie-parser | `jsonwebtoken` 9, bcryptjs 2.4, Helmet 7.1, CORS 2.8 | Handles authentication, password hashing, security headers, cross-origin policy, and refresh cookies. |
| **Relational database** | PostgreSQL | PostgreSQL 16 | Stores CRM, user, audit, appointment, interaction, task, enrollment, and notification data. Versioned migrations manage schema changes. Application services validate future task due dates and appointment intervals; database constraints enforce selected status values and relationships. |
| **Notification worker** | In-process Node.js worker | Runs with the API process | Processes notification-outbox records and writes recipient notifications to the internal notifications table. It does not send email. |
| **AI draft integration** | Anthropic SDK and Claude API | SDK 0.40; model configured by `AI_MODEL` | Generates AI-assisted email drafts when `ANTHROPIC_API_KEY` is configured. Without a key, the application uses a local sample-draft fallback. Draft approval does not send email. |
| **Local development runtime** | Docker Compose, Vite, Node.js | PostgreSQL container; Vite on port 5173; API default port 4000 | Docker Compose starts PostgreSQL. The frontend and API run as Node.js development processes. |

---

## 2. C4 Level 1: System Context Diagram

Section owner: Le Duy Tai | Reviewer: Tran Ngoc Truc Ly (pending)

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

The Container diagram decomposes the Nexus CRM system into its core executable software containers: the Single-Page Application, the API Application Server, the PostgreSQL Relational Database, and the Notification Outbox Worker.

```mermaid
C4Container
    title Container Diagram for Nexus CRM (PA4)

    Person(counselor, "Admissions Counselor", "Interacts with assigned leads, appointments, and follow-up tasks")
    Person(manager, "Admissions Manager", "Supervises admissions teams and oversees workflows")
    Person(admin, "Administrator", "Manages staff and teams and reviews audit records")

    Container_Boundary(nexus_boundary, "Nexus CRM System Boundary") {
        Container(spa, "Single Page Application (SPA)", "React 18, Vite, React Router, Axios, CSS", "Delivers the CRM UI in web browsers, handles client-side routing, and calls the API. The current UI supports Vietnamese by default and an English language switch.", $port="5173 (development)")
        
        Container(backend_api, "API Application Server", "Node.js 22, Express.js", "Handles business logic, Administrator/Manager/Counselor authorization and resource scope, validation, REST endpoints, and database connections.", $port="4000")
        
        Container(outbox_worker, "Notification Outbox Worker", "In-process Node.js worker", "Polls the notification outbox and records recipient-facing notifications in the internal notifications table; it does not send email.", $port="In-process")

        ContainerDb(database, "Relational Database", "PostgreSQL 16", "Stores leads, appointments, interactions, follow-up tasks, student enrollments, users, audit logs, and outbox queues.", $port="5432")
    }

    System_Ext(anthropic_api, "Anthropic Claude API", "External LLM service for AI draft messages")

    Rel(counselor, spa, "Navigates assigned leads and task workflows", "Browser / HTTP(S)")
    Rel(manager, spa, "Assigns leads and monitors team workflows", "Browser / HTTP(S)")
    Rel(admin, spa, "Manages staff and teams and reviews audit records", "Browser / HTTP(S)")

    Rel(spa, backend_api, "Makes API calls (/api/crm/*, /api/auth/*)", "JSON / REST via HTTP/HTTPS")
    Rel(backend_api, database, "Executes parameterized SQL queries & transactions", "TCP / PostgreSQL Wire Protocol (Port 5432)")
    Rel(outbox_worker, database, "Polls outbox records, persists notifications, and updates delivery state", "TCP / PostgreSQL Wire Protocol (Port 5432)")
    Rel(backend_api, anthropic_api, "Calls Claude API for email draft assistance", "HTTPS / TLS 1.3")
```

### 3.1 Container Detailed Specifications

| Container Name | Technology & Libraries | Internal Port | Protocol & Format | Data Storage | Responsibilities & Boundaries |
|---|---|---|---|---|---|
| **Single Page Application (SPA)** | React 18.3, Vite 5.3, React Router 6.24, Axios 1.7, CSS | 5173 (development) | HTTP/HTTPS (HTML, JS, CSS, JSON) | Browser memory and HTTP-only cookies | Renders the admissions UI, including lead details, interactions, tasks, and enrollments; supports Vietnamese by default with an English language switch. |
| **API Application Server** | Node.js 22+, Express 4.19, Zod, Bcrypt, JWT | 4000 (Default `PORT`) | RESTful JSON over HTTP/1.1 | Stateless (Session via JWT) | Provides REST endpoints (`/api/tasks`, `/api/leads`, `/api/auth`), validates input schemas, enforces role and resource scope for Administrator, Manager, and Counselor, and records audit trails. |
| **Notification Outbox Worker** | In-process Node.js loop (`notification-outbox.service.js`) | In-process | Internal JavaScript event loop | `notification_outbox` and `notifications` tables in PostgreSQL | Polls pending outbox rows, records internal notifications, and retries failures. It does not transmit email or external webhook payloads. |
| **Relational Database** | PostgreSQL 16 Alpine | 5432 | TCP / PostgreSQL Wire Protocol | Persistent Disk Volume (`pgdata:/var/lib/postgresql/data`) | Stores transactional schemas for leads, appointments, tasks, activities, students, class intakes, users and audit logs; enforces declarative constraints and indexes. |

---

## 4. C4 Level 3: Component Overview

Within the **API Application Server** container, modules are partitioned into clean, cohesive domain components:

```mermaid
graph TD
    subgraph "API Application Server (Express.js)"
        AuthRouter["Auth Router & Controller<br/>(/api/auth)"]
        CRMRouter["CRM Main Router<br/>(/api/crm)"]
        
        AuthMiddleware["Auth & RBAC Middleware<br/>(requireUser, requireRole)"]
        
        LeadService["Lead Domain Service<br/>(lead.service.js)"]
        TaskService["Follow-up Task Service<br/>(task.service.js)"]
        AppointmentService["Appointment Scheduling Service<br/>(appointment.service.js)"]
        EnrollmentService["Enrollment Service<br/>(enrollment.service.js)"]
        StaffService["Staff Domain Service<br/>(staff.service.js)"]
        
        AuditService["Audit Logger Service<br/>(audit.service.js)"]
        DBPool["PostgreSQL Connection Pool<br/>(pool.js / node-postgres)"]
    end

    CRMRouter --> AuthMiddleware
    AuthMiddleware --> LeadService
    AuthMiddleware --> TaskService
    AuthMiddleware --> AppointmentService
    AuthMiddleware --> EnrollmentService
    AuthMiddleware --> StaffService

    LeadService --> DBPool
    TaskService --> DBPool
    AppointmentService --> DBPool
    EnrollmentService --> DBPool
    StaffService --> DBPool
    LeadService -.-> AuditService
    TaskService -.-> AuditService
    AppointmentService -.-> AuditService
    EnrollmentService -.-> AuditService
    AuditService --> DBPool
```

### 4.1 F06/UC-002 Follow-up Task Component Architecture

- **`task.service.js`**:
  - `createFollowUpTask()`: Validates that deadline `due_at` is strictly in the future (`> NOW()`), verifies lead existence, assigns default ownership to requesting Counselor or specified team member, and inserts record with initial status `todo`.
  - `listFollowUpTasks()`: Computes dynamic overdue state (`is_overdue = (status = 'todo' AND due_at < NOW())`) at query time per `DEC-09`, applies lead-level filtering, and paginates results.
  - `rescheduleFollowUpTask()`: Updates `due_at` to a new future timestamp, validates that the task is not in terminal status (`done`, `cancelled`), and records an audit log.
  - `completeFollowUpTask()`: Sets `status = 'done'`, stamps `completed_at = NOW()`, captures mandatory/optional `outcome` notes, and triggers timeline activity recording.

### 4.2 F06/UC-003 Placement / Trial Appointment Component Architecture

- **`appointment.service.js`** implements `POST /api/leads/:id/appointments` and `GET /api/appointments`, mounted through `crm.routes.js` and `app.js`.
- Scheduling is limited to an active, in-scope Lead in `consulting` or `trial`. Counselors may select themselves or an active same-team Counselor and default to self. Managers must explicitly select an active same-team Counselor. Administrator is not an appointment actor.
- Transaction-scoped advisory locks serialize conflict checks for the selected staff member and learner. Intervals use half-open `[start,end)` semantics: overlapping scheduled appointments are rejected with `409 APPOINTMENT_TIME_CONFLICT`; adjacent appointments are allowed.
- A successful database transaction writes the appointment, linked call-before task (due at appointment start), Lead timeline activity, and audit row together. Failure of any write rolls back all four records.
- The React Lead detail dialog creates appointments; the calendar lists appointments within Counselor/Manager scope. Input and display use the `Asia/Ho_Chi_Minh` timezone, and visible date formatting follows the selected UI language.

---

## 5. Deployment Diagram

The Deployment diagram illustrates how the software containers are mapped onto the physical/virtual execution environments during local development, grading, and demonstration.

```mermaid
deployment
    title Deployment Diagram for Nexus CRM (Evaluation & Grading Environment)

    deploymentNode(client_node, "Client Device / Evaluator Laptop", "Hardware: Standard PC / Laptop", "OS: Windows 11 / macOS / Ubuntu") {
        deploymentNode(browser_runtime, "Web Browser Runtime", "Google Chrome 120+ / Mozilla Firefox") {
            container(spa_instance, "Nexus CRM Web Client", "Single Page Application (React 18 / Vite)", "Runs interactive UI, client caching, and React DOM reconciliation.")
        }
    }

    deploymentNode(host_node, "Development & Grading Host Node", "Hardware: x86_64 / ARM64 Host", "OS: Linux (Ubuntu 24.04 LTS / WSL2)") {
        
        deploymentNode(nodejs_env, "Node.js Runtime Environment", "Node.js v22.x LTS") {
            container(api_process, "Nexus API Server Process", "Express Application (PID: node src/server.js)", "Listens on 127.0.0.1:4000; provides REST endpoints and runs in-process notification worker.")
        }

        deploymentNode(docker_daemon, "Docker Engine Service", "Docker CE v26+, Docker Compose v2") {
            deploymentNode(db_container, "Docker Container: nexus_crm-db-1", "Image: postgres:16-alpine") {
                containerDb(pg_instance, "PostgreSQL Database Engine", "PostgreSQL 16 Engine", "Manages database catalogs, executes SQL queries, maintains WAL.")
            }
            deploymentNode(volume_storage, "Docker Named Volume", "Host Filesystem Mount") {
                artifact(pg_data, "pgdata Volume Mount", "/var/lib/postgresql/data", "Persists tables, indexes, and transactions across container restarts.")
            }
        }
    }

    Rel(spa_instance, api_process, "Transmits REST requests via HTTP proxy", "HTTP/1.1 (Port 5173 -> 4000)")
    Rel(api_process, pg_instance, "Establishes TCP connection pool", "PostgreSQL Wire Protocol (127.0.0.1:5432)")
    Rel(pg_instance, pg_data, "Reads and writes database files", "Direct POSIX File I/O")
```

### 5.1 Deployment Node Specifications

| Node / Environment | Technology Stack | Host Ports Bound | Environment Variables / Secrets | High Availability & Storage |
|---|---|---|---|---|
| **Evaluator Web Browser** | Chrome, Edge, Firefox, Safari | N/A (Client) | N/A | Local storage and memory cache; no external dependencies. |
| **API Server Host (WSL2/Linux)** | Node.js 22.x | `4000` (HTTP) | `PORT=4000`, `NODE_ENV=development`, `DATABASE_URL=postgres://crm:crm@localhost:5432/edu_crm`, `JWT_SECRET=...` | Managed via PM2, systemd, or interactive terminal; graceful SIGINT/SIGTERM shutdown with 5s drain timeout. |
| **Database Container** | Docker Engine, `postgres:16` | `5432:5432` (TCP) | `POSTGRES_USER=crm`, `POSTGRES_PASSWORD=crm`, `POSTGRES_DB=edu_crm` | Data persisted in Docker named volume `pgdata`; restart policy `unless-stopped`. |

---

## 6. Architecture to Codebase Traceability Matrix

To guarantee zero drift between architectural design and implementation, the following matrix links each container and deployment artifact to its exact location in the codebase:

| Architectural Component | File / Directory Path in Repository | Implementation Responsibility | Verified Invariant |
|---|---|---|---|
| **SPA Client** | `src/frontend/src/` | UI components, routing, pages | Bilingual UI (Vietnamese default with English switch); role-based navigation for staff administration and Administrator audit screens. F06/UC-003 includes a Lead dialog, appointment timeline, and scoped calendar. |
| **Follow-up Tasks UI** | `src/frontend/src/pages/pages.jsx` | `CreateTaskDialog`, `RescheduleTaskDialog`, `CompleteTaskDialog` | Dynamic overdue badge (`bg-rose-100 text-rose-700`), deadline validation. |
| **API Server Entry** | `src/backend/src/server.js` | Server lifecycle, socket binding | Port 4000 listener, graceful connection draining. |
| **API Application App** | `src/backend/src/app.js` | Express app configuration, middleware | CORS origin check, Helmet security headers, rate limiting. |
| **Task Domain Service** | `src/backend/src/modules/crm/task.service.js` | Business logic for F06/UC-002 | `due_at > NOW()`, overdue computed at query time per `DEC-09`. |
| **Appointment Domain Service** | `src/backend/src/modules/crm/appointment.service.js` | Business logic for F06/UC-003 | Lead/stage/role/team checks, half-open overlap validation, transactional appointment/reminder/timeline/audit. |
| **CRM Routing** | `src/backend/src/modules/crm/crm.routes.js`, `src/backend/src/app.js` | Endpoint mapping for `/tasks`, `/appointments`, and Lead appointment creation | Authenticated Counselor/Manager authorization; Administrator is excluded from appointment routes. |
| **Database Migration** | `src/backend/src/db/migrations/0010_follow_up_tasks.sql` | Relational schema definition | Indexing on `(lead_id, due_at)`, non-destructive schema update. |
| **Appointment Migration** | `src/backend/src/db/migrations/0011_schedule_placement_trial.sql` | Additive appointment/task/activity extension for FR-034 | Version 0011 follows PA4 migration 0010; adds interval/type/context and linked reminder/timeline references. |
| **Docker Infrastructure** | `docker-compose.yml` | Container orchestration | PostgreSQL 16 container, port 5432 binding, named volume `pgdata`. |

---

## 7. Review & Verification Confirmation

- **Role consistency:** PA4 retains Administrator (`admin`), Manager (`manager`), and Counselor (`counselor`). F06/UC-003 is authorized only for Counselor and Manager; Administrator remains limited to administrative functions. Reviewer confirmation of the PA4 role documentation is pending.
- **F06/UC-003 verification:** Focused API acceptance passed 2/2 and the backend integration suite passed 43/43 on isolated PostgreSQL 16; frontend production build passed. One unrelated unit shutdown test remains failing (12/13). Browser-driven dialog cancellation, timezone presentation, and language switching remain pending. See the [implementation record](../E_Implementation/F06_UC003_Implementation_Record.md) and [verification record](../../../../../src/specs/006-pa3-lead-management/verification.md).
- **Port Mapping:** Verified exact alignment between `vite.config.js` (5173 with proxy to 4000), `src/config/settings.js` (default port 4000), and `docker-compose.yml` (port 5432).
- **Reviewed by:** Le Duy Tai and Tran Ngoc Truc Ly.
