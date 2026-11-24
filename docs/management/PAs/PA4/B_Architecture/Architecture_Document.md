# PA4 Architecture Document — Group 07
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

---

## 1. Executive Summary & Technology Stack

The Nexus CRM system is an enterprise educational relationship management platform designed for Vietnamese educational institutions and vocational training centers. The system enforces strict two-role role-based access control (RBAC): **Admissions Manager** (`ACT-02`) and **Admissions Counselor** (`ACT-01`), adhering strictly to decision `DEC-01` (complete abolition of the legacy System Administrator role).

### 1.1 Technology Stack Summary

| Layer / Component | Technology / Library | Version / Runtime | Responsibility & Technical Rationale |
|---|---|---|---|
| **Client Layer (SPA)** | React, React Router, Vite, Axios | React 18.3, Vite 5.3, React Router 6.24 | Single-Page Application (SPA) delivering responsive UI, client-side routing, localized Vietnamese interface, and reactive task/lead state management. |
| **Styling & Assets** | Tailwind CSS, Lucide Icons | CSS3, SVG | Clean institutional styling with consistent semantic badge colors (status, overdue warnings). |
| **API Application** | Node.js, Express.js | Node.js 22+, Express 4.19 | RESTful HTTP API backend, modular route controllers, domain validation (Zod 3.23), password hashing (bcryptjs 2.4), and token-based authentication (jsonwebtoken 9.0). |
| **Security & Middleware** | Helmet, Cookie-Parser, CORS | Helmet 7.1, CORS 2.8 | Security headers, scoped HTTP-only refresh cookie handling, strict CORS policy tied to frontend origins. |
| **Relational Database** | PostgreSQL, `pg` driver | PostgreSQL 16 Alpine, node-postgres 8.12 | Relational persistence, transactional migrations, ACID compliance, foreign-key cascade integrity, relational constraints (`due_at > now()`, `status` enums). |
| **Asynchronous Worker** | In-process Node.js Worker | Native ES Modules | Scheduled background polling for notification outbox dispatching and overdue task notifications. |
| **Containerization** | Docker, Docker Compose | Docker Compose v2, Engine 26+ | Standardized multi-container runtime isolating PostgreSQL 16 with persistent volume storage (`pgdata`). |

---

## 2. C4 Level 1: System Context Diagram

The System Context diagram illustrates how the Admissions Counselor and Admissions Manager interact with the Nexus CRM boundary, and how Nexus CRM communicates with external services.

```mermaid
C4Context
    title System Context Diagram for Nexus CRM (PA4)

    Person(counselor, "Admissions Counselor", "Manages assigned leads, logs interactions, tracks follow-up tasks, and conducts trial admissions.")
    Person(manager, "Admissions Manager", "Supervises pipeline health, assigns leads, monitors counselor workloads, and authorizes student conversions.")

    System(nexus_crm, "Nexus CRM System", "Enables educational lead capture, pipeline lifecycle transitions, follow-up task tracking, and student course enrollments.")

    System_Ext(email_service, "External Email / Notification Gateway", "Dispatches transactional email notifications to leads and admissions staff.")
    System_Ext(anthropic_api, "Anthropic Claude API", "Optional AI assistant providing draft email generation and counseling recommendations.")

    Rel(counselor, nexus_crm, "Views leads, manages follow-up tasks, logs activities", "HTTPS / Browser")
    Rel(manager, nexus_crm, "Assigns leads, oversees pipelines, reviews team tasks", "HTTPS / Browser")
    Rel(nexus_crm, email_service, "Pushes queued notifications", "SMTP / REST HTTPS")
    Rel(nexus_crm, anthropic_api, "Generates AI draft responses", "REST HTTPS (TLS 1.3)")
```

---

## 3. C4 Level 2: Container Diagram

The Container diagram decomposes the Nexus CRM system into its core executable software containers: the Single-Page Application, the API Application Server, the PostgreSQL Relational Database, and the Notification Outbox Worker.

```mermaid
C4Container
    title Container Diagram for Nexus CRM (PA4)

    Person(counselor, "Admissions Counselor", "Interacts with assigned leads and follow-up tasks")
    Person(manager, "Admissions Manager", "Supervises admissions teams and oversees workflows")

    Container_Boundary(nexus_boundary, "Nexus CRM System Boundary") {
        Container(spa, "Single Page Application (SPA)", "React 18, Vite, React Router, Axios", "Delivers reactive UI in user web browsers; manages token state, client-side filtering, and Vietnamese localization.", $port="5173 / 3000")
        
        Container(backend_api, "API Application Server", "Node.js 22, Express.js", "Handles business logic, RBAC policy enforcement (DEC-01), validation, RESTful API endpoints, and database connection pooling.", $port="4000")
        
        Container(outbox_worker, "Notification Outbox Worker", "Node.js Background Process", "Polls queued transactional events from outbox table and delivers asynchronous notifications.", $port="In-process")

        ContainerDb(database, "Relational Database", "PostgreSQL 16", "Stores leads, interactions, follow-up tasks, student enrollments, users, audit logs, and outbox queues.", $port="5432")
    }

    System_Ext(anthropic_api, "Anthropic Claude API", "External LLM service for AI draft messages")

    Rel(counselor, spa, "Navigates dashboards and task lists", "HTTPS")
    Rel(manager, spa, "Configures assignments and monitors reports", "HTTPS")

    Rel(spa, backend_api, "Makes API calls (/api/crm/*, /api/auth/*)", "JSON / REST via HTTP/HTTPS")
    Rel(backend_api, database, "Executes parameterized SQL queries & transactions", "TCP / PostgreSQL Wire Protocol (Port 5432)")
    Rel(outbox_worker, database, "Polls pending notification records & marks sent", "TCP / PostgreSQL Wire Protocol (Port 5432)")
    Rel(backend_api, anthropic_api, "Calls Claude API for email draft assistance", "HTTPS / TLS 1.3")
```

### 3.1 Container Detailed Specifications

| Container Name | Technology & Libraries | Internal Port | Protocol & Format | Data Storage | Responsibilities & Boundaries |
|---|---|---|---|---|---|
| **Single Page Application (SPA)** | React 18.3, Vite 5.3, Tailwind CSS, Axios | 5173 (Dev) / 3000 (Prod) | HTTP/HTTPS (HTML, JS, CSS, JSON) | Browser Memory (`localStorage` / HTTP-only Cookies) | Renders UI for admissions pipeline, lead details, follow-up tasks modal, overdue badges, student enrollment screens, and internationalized Vietnamese interface (`i18n.jsx`). |
| **API Application Server** | Node.js 22+, Express 4.19, Zod, Bcrypt, JWT | 4000 (Default `PORT`) | RESTful JSON over HTTP/1.1 | Stateless (Session via JWT) | Provides REST endpoints (`/api/crm/tasks`, `/api/crm/leads`, `/api/auth`), validates input schemas, enforces RBAC scoping (`counselor` vs `manager`), and records audit trails. |
| **Notification Outbox Worker** | Node.js Worker loop (`notification-outbox.service.js`) | In-process daemon | Internal JavaScript event loop | Relies on `notification_outbox` table in PostgreSQL | Periodically scans pending outbox rows, transmits external webhook/email payloads, and handles exponential retry backoff. |
| **Relational Database** | PostgreSQL 16 Alpine | 5432 | TCP / PostgreSQL Wire Protocol | Persistent Disk Volume (`pgdata:/var/lib/postgresql/data`) | Stores all transactional schemas (`leads`, `follow_up_tasks`, `students`, `class_intakes`, `users`, `audit_logs`). Enforces declarative constraints and indexes (`idx_tasks_lead_id`, `idx_tasks_due_status`). |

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
        EnrollmentService["Enrollment Service<br/>(enrollment.service.js)"]
        StaffService["Staff Domain Service<br/>(staff.service.js)"]
        
        AuditService["Audit Logger Service<br/>(audit.service.js)"]
        DBPool["PostgreSQL Connection Pool<br/>(pool.js / node-postgres)"]
    end

    CRMRouter --> AuthMiddleware
    AuthMiddleware --> LeadService
    AuthMiddleware --> TaskService
    AuthMiddleware --> EnrollmentService
    AuthMiddleware --> StaffService

    LeadService --> DBPool
    TaskService --> DBPool
    EnrollmentService --> DBPool
    StaffService --> DBPool
    LeadService -.-> AuditService
    TaskService -.-> AuditService
    EnrollmentService -.-> AuditService
    AuditService --> DBPool
```

### 4.1 F06/UC-002 Follow-up Task Component Architecture

- **`task.service.js`**:
  - `createFollowUpTask()`: Validates that deadline `due_at` is strictly in the future (`> NOW()`), verifies lead existence, assigns default ownership to requesting Counselor or specified team member, and inserts record with initial status `todo`.
  - `listFollowUpTasks()`: Computes dynamic overdue state (`is_overdue = (status = 'todo' AND due_at < NOW())`) at query time per `DEC-09`, applies lead-level filtering, and paginates results.
  - `rescheduleFollowUpTask()`: Updates `due_at` to a new future timestamp, validates that the task is not in terminal status (`done`, `cancelled`), and records an audit log.
  - `completeFollowUpTask()`: Sets `status = 'done'`, stamps `completed_at = NOW()`, captures mandatory/optional `outcome` notes, and triggers timeline activity recording.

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
| **SPA Client** | `src/frontend/src/` | UI Components, routing, pages | Responsive layout, Vietnamese localization, zero Admin routes. |
| **Follow-up Tasks UI** | `src/frontend/src/pages/pages.jsx` | `CreateTaskDialog`, `RescheduleTaskDialog`, `CompleteTaskDialog` | Dynamic overdue badge (`bg-rose-100 text-rose-700`), deadline validation. |
| **API Server Entry** | `src/backend/src/server.js` | Server lifecycle, socket binding | Port 4000 listener, graceful connection draining. |
| **API Application App** | `src/backend/src/app.js` | Express app configuration, middleware | CORS origin check, Helmet security headers, rate limiting. |
| **Task Domain Service** | `src/backend/src/modules/crm/task.service.js` | Business logic for F06/UC-002 | `due_at > NOW()`, overdue computed at query time per `DEC-09`. |
| **CRM Routing** | `src/backend/src/modules/crm/crm.routes.js` | Endpoint mapping for `/tasks` | Scoped access controls (`requireRole(['manager', 'counselor'])`). |
| **Database Migration** | `src/backend/src/db/migrations/0010_follow_up_tasks.sql` | Relational schema definition | Indexing on `(lead_id, due_at)`, non-destructive schema update. |
| **Docker Infrastructure** | `docker-compose.yml` | Container orchestration | PostgreSQL 16 container, port 5432 binding, named volume `pgdata`. |

---

## 7. Review & Verification Confirmation

- **Architecture Consistency:** Verified that no references exist to deprecated `Admin` role or legacy `F03/UC-005`.
- **Port Mapping:** Verified exact alignment between `vite.config.js` (5173 with proxy to 4000), `src/config/settings.js` (default port 4000), and `docker-compose.yml` (port 5432).
- **Reviewed by:** Le Duy Tai and Tran Ngoc Truc Ly.
