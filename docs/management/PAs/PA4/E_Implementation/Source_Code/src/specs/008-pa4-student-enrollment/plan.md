# Implementation Plan: PA4 Student & Enrollment Management (F07)

## Architecture & Technical Stack

- **Database**: PostgreSQL 16 (`0009_class_intakes_registrations.sql` defines `class_intakes` and `registrations` with partial unique index `registrations_one_active_student_intake` and `occupancy <= capacity` check constraint).
- **Backend**: Node.js + Express (`src/modules/crm/class-intake.service.js`, `src/modules/crm/crm.routes.js`) using `tx()` helper for ACID transactions and `FOR UPDATE` row locks.
- **Frontend**: React 18 + Vite (`src/frontend/src/pages/pages.jsx`, `App.jsx`, `index.css`).

## Component Design

1. **Backend Endpoints**:
   - `GET /api/class-intakes`, `POST /api/class-intakes`, `PATCH /api/class-intakes/:id`
   - `POST /api/leads/:id/convert`
   - `POST /api/leads/:id/registrations`
   - `GET /api/registrations?studentId=...`
   - `PATCH /api/registrations/:id/cancel` (Manager only)
   - `GET /api/students`, `GET /api/students/:id`, `GET /api/students/:id/guardians`
2. **Frontend Views**:
   - `LeadRegistrationDialog` (Convert Lead + Choose Class Intake with remaining seats).
   - `StudentRegistrationsSection` & `CancelRegistrationDialog` (shared across `LeadDetail` and `StudentDetail`).
   - `Students` list and `StudentDetail` page (`/students/:id`) displaying profile, guardians, and class registrations.
3. **Verification**:
   - Integration test suite in `backend/tests/integration/student-enrollment.test.js`.
