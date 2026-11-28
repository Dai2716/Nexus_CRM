# Implementation Plan: PA4 Follow-up Tasks & Overdue Management

**Feature Branch**: `007-pa4-follow-up-tasks`  
**Owner / Author**: Phan Le Thanh Nhan (M1)  
**Target Delivery**: 2026-11-23  

---

## 1. Technical Architecture & Component Structure

The implementation integrates into the existing Express/PostgreSQL/React architecture:

```
[ Frontend (React 18 / Vite) ]
         │
         ▼  (REST API / HTTPS)
[ Express API Router (crm.routes.js & tasksRouter) ]
         │
         ├──> Authentication Middleware (JWT / Cookie Session)
         ├──> Authorization & Scope Middleware (scope.js - DEC-02)
         └──> Validation Layer (Zod Schemas)
         │
         ▼
[ Task Domain Service (src/modules/crm/task.service.js) ]
         │
         ├──> Business Invariants (DEC-09: Overdue logic, future deadline)
         ├──> Lead Ownership & Workload Alignment
         ├──> Timeline Activity Integration (activities table)
         └──> Audit Logging Integration (audit_logs table)
         │
         ▼
[ PostgreSQL 16 Persistence (pool.js / transactions) ]
         │
         └──> Migration: 0010_follow_up_tasks.sql
```

---

## 2. Database Schema Design & Migration (`0010_follow_up_tasks.sql`)

1. **Alter existing `tasks` table**:
   - Update `status` check constraint to include `('todo', 'doing', 'done', 'cancelled', 'closed')`.
   - Add `outcome text` column (summary of conversation/result upon completion).
   - Add `completed_at timestamptz` column.
2. **Indexes**:
   - `idx_tasks_lead_status`: `(org_id, lead_id, status)` for fast lead panel queries.
   - `idx_tasks_assignee_overdue`: `(org_id, assignee_id, status, due_at)` for counselor dashboard & overdue filtering.
   - `idx_tasks_due_status`: `(org_id, status, due_at)` for global overdue scanning.

---

## 3. API Contract Endpoints

| Method | Endpoint | Description | Role / Scope |
|---|---|---|---|
| `GET` | `/api/tasks` | List tasks with filters (`leadId`, `status`, `isOverdue`, `assigneeId`) | Counselor (`O`), Manager (`T`) |
| `POST` | `/api/tasks` | Create a new follow-up task | Counselor (`O`), Manager (`T`) |
| `GET` | `/api/tasks/:id` | Get task details with lead context | Counselor (`O`), Manager (`T`) |
| `PATCH` | `/api/tasks/:id/reschedule` | Reschedule overdue or pending task with new future deadline | Counselor (`O`), Manager (`T`) |
| `PATCH` | `/api/tasks/:id/complete` | Mark task as completed with outcome note | Counselor (`O`), Manager (`T`) |
| `DELETE` | `/api/tasks/:id` | Cancel/remove an uncompleted task | Counselor (`O`), Manager (`T`) |

---

## 4. Phased Implementation Steps

1. **Phase 1: Persistence & Migration**: Run migration `0010_follow_up_tasks.sql`.
2. **Phase 2: Domain Service & API Routes**: Implement `task.service.js` and mount routes with Zod validation.
3. **Phase 3: Integration Tests**: Author Jest/Supertest suite verifying all basic and alternative flows.
4. **Phase 4: Frontend UI Enhancement**: Integrate Tasks list and creation/reschedule dialogs into Lead Details view.
