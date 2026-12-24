# PA5 Manual Test Cases — F08 Admissions Dashboard & Reporting
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai | Edited by: Nguyen Quang Huy

| Field | Value |
|---|---|
| Project / Group | Nexus CRM / Group 07 |
| Feature / Use Case | `F08/UC-001` — View Admissions Dashboard and Reports (`FR-038`) |
| Author | Nguyen Quang Huy (M1) |
| Reviewer | Le Duy Tai |
| Version / Date | 1.0 / 2026-12-05 |
| Total Test Cases | 12 (`TC-F08-01` to `TC-F08-12`, exceeding the 10-case minimum) |

---

## Test Case Summary
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai | Edited by: Nguyen Quang Huy

| TC ID | Title | Priority | Target Role |
|---|---|---|---|
| `TC-F08-01` | Manager views default 30-day Admissions Dashboard | High | Manager |
| `TC-F08-02` | Manager filters reports by valid custom date range | High | Manager |
| `TC-F08-03` | Manager filters team metrics by a specific Counselor | High | Manager |
| `TC-F08-04` | Manager filters registrations and capacity by Course & Class Status | Medium | Manager |
| `TC-F08-05` | Counselor views personal-only metrics without seeing other Counselors | High | Counselor |
| `TC-F08-06` | Counselor views organization-wide Class Capacity without student PII | High | Counselor |
| `TC-F08-07` | Toggle between Table view and Bar Chart view (`View Chart` / `View Table`) | Medium | Manager / Counselor |
| `TC-F08-08` | Validation error when start date is after end date (`from > to`) | High | Manager / Counselor |
| `TC-F08-09` | Validation error when start date or end date is cleared/missing | Medium | Manager / Counselor |
| `TC-F08-10` | Empty state displayed when date range has no matching activity | Medium | Manager / Counselor |
| `TC-F08-11` | Server rejects Counselor attempting to query another Counselor's `counselorId` | High | Counselor |
| `TC-F08-12` | Dashboard metrics update accurately after Lead conversion, enrollment, and cancellation | High | Manager / Counselor |

---

## Detailed Test Cases
Performed by: Nguyen Quang Huy | Reviewed by: Le Duy Tai | Edited by: Nguyen Quang Huy

### `TC-F08-01` — Manager views default 30-day Admissions Dashboard
| Field | Value |
|---|---|
| **Test Case ID** | `TC-F08-01` |
| **Test Case Name** | Manager views default 30-day Admissions Dashboard |
| **Related Use Case / FR** | `F08/UC-001` (`FR-038`) |
| **Priority** | High |
| **Preconditions** | Signed in as an active **Manager** with seeded team leads, tasks, courses, and registrations (`npm run db:seed:reset`). |
| **Input Data** | Default filters (`from` = 30 days ago, `to` = today, Counselor = All, Course = All, Class Status = All). |
| **Test Steps** | 1. Log in as a Manager.<br>2. Click **Dashboard** in the left navigation menu.<br>3. Observe the KPI cards, filter bar, and report tables. |
| **Expected Result** | Dashboard loads without errors; displays period dates and last-updated timestamp; shows KPI cards (`New leads`, `Converted students`, `Active enrollments`, `Conversion rate`, `Follow-up tasks`); displays Counselor dropdown, `Stage distribution`, `Registrations by course`, `Counselor workload & outcomes`, `Lost reasons`, and `Class capacity & schedules`. |

---

### `TC-F08-02` — Manager filters reports by valid custom date range
| Field | Value |
|---|---|
| **Test Case ID** | `TC-F08-02` |
| **Test Case Name** | Manager filters reports by valid custom date range |
| **Related Use Case / FR** | `F08/UC-001` (`FR-038`) |
| **Priority** | High |
| **Preconditions** | Signed in as Manager on the Dashboard page. |
| **Input Data** | `From`: `2026-11-01`, `To`: `2026-12-05`. |
| **Test Steps** | 1. Set **From** date to `2026-11-01` and **To** date to `2026-12-05`.<br>2. Click **View Report**.<br>3. Verify header period text and period-based tables. |
| **Expected Result** | Header updates to `Period: 2026-11-01 → 2026-12-05`; `New leads`, `Converted students`, `Active enrollments`, `Lost reasons`, and `Registrations by course` recalculate for the selected range while `Current lead distribution by stage` and `Class capacity` show current snapshots. |

---

### `TC-F08-03` — Manager filters team metrics by a specific Counselor
| Field | Value |
|---|---|
| **Test Case ID** | `TC-F08-03` |
| **Test Case Name** | Manager filters team metrics by a specific Counselor |
| **Related Use Case / FR** | `F08/UC-001` (`FR-038`) |
| **Priority** | High |
| **Preconditions** | Signed in as Manager with at least two Counselors in the same team. |
| **Input Data** | `Counselor`: select `Counselor A` from the Counselor dropdown. |
| **Test Steps** | 1. Open the **Counselor** dropdown on the Dashboard.<br>2. Select a specific Counselor in the team.<br>3. Click **View Report**. |
| **Expected Result** | KPI cards, `Stage distribution`, `Registrations by course`, `Lost reasons`, and `Follow-up tasks` reflect only the selected Counselor's data; the `Counselor workload & outcomes` table displays only that Counselor's row. |

---

### `TC-F08-04` — Manager filters registrations and capacity by Course & Class Status
| Field | Value |
|---|---|
| **Test Case ID** | `TC-F08-04` |
| **Test Case Name** | Manager filters registrations and capacity by Course & Class Status |
| **Related Use Case / FR** | `F08/UC-001` (`FR-038`) |
| **Priority** | Medium |
| **Preconditions** | Signed in as Manager; organization has multiple courses and class intakes with `upcoming`/`active` statuses. |
| **Input Data** | `Course`: select one specific course (e.g., `IELTS Intensive`); `Class Status`: `active`. |
| **Test Steps** | 1. Select a specific **Course** in the Course filter.<br>2. Select `Active` in **Class Status**.<br>3. Click **View Report**. |
| **Expected Result** | `Registrations by course` filters by the selected date range and `Course`, while `Class capacity & schedules` displays only intakes belonging to the selected `Course` with status `active`, showing accurate `occupancy/capacity` and `remaining_seats`. |

---

### `TC-F08-05` — Counselor views personal-only metrics without seeing other Counselors
| Field | Value |
|---|---|
| **Test Case ID** | `TC-F08-05` |
| **Test Case Name** | Counselor views personal-only metrics without seeing other Counselors |
| **Related Use Case / FR** | `F08/UC-001` (`FR-038`) |
| **Priority** | High |
| **Preconditions** | Signed in as **Counselor A**; team also has Counselor B with separate leads/enrollments. |
| **Input Data** | Default filters on Dashboard. |
| **Test Steps** | 1. Log in as **Counselor A**.<br>2. Navigate to **Dashboard**.<br>3. Inspect the filter bar and the `My admissions performance` section. |
| **Expected Result** | The **Counselor** filter dropdown is not rendered; KPI cards and `My admissions performance` show only Counselor A's own leads, conversions, enrollments, and tasks; no data from Counselor B or student personal information is exposed. |

---

### `TC-F08-06` — Counselor views organization-wide Class Capacity without student PII
| Field | Value |
|---|---|
| **Test Case ID** | `TC-F08-06` |
| **Test Case Name** | Counselor views organization-wide Class Capacity without student PII |
| **Related Use Case / FR** | `F08/UC-001` (`FR-038`) |
| **Priority** | High |
| **Preconditions** | Signed in as **Counselor A**; organization has class intakes across courses. |
| **Input Data** | `Course`: All Courses; `Class Status`: All. |
| **Test Steps** | 1. On Counselor A's Dashboard, scroll to **Class capacity & schedules**.<br>2. Inspect the columns and rows displayed. |
| **Expected Result** | Counselor A can view all organization class intakes (`intake_code`, `course_name`, `start_date`, `schedule`, `status`, `occupancy/capacity`, `remaining_seats`) to support advising, with zero student names, phone numbers, or emails shown. |

---

### `TC-F08-07` — Toggle between Table view and Bar Chart view (`View Chart` / `View Table`)
| Field | Value |
|---|---|
| **Test Case ID** | `TC-F08-07` |
| **Test Case Name** | Toggle between Table view and Bar Chart view |
| **Related Use Case / FR** | `F08/UC-001` |
| **Priority** | Medium |
| **Preconditions** | Signed in on Dashboard with loaded report data. |
| **Input Data** | Click **View Chart**, then click **View Table**. |
| **Test Steps** | 1. On the Dashboard, click **View Chart** at the top-right.<br>2. Verify `Stage distribution`, `Registrations by course`, and `Counselor workload` render as horizontal bar charts.<br>3. Click **View Table** to switch back. |
| **Expected Result** | Clicking **View Chart** switches supported sections to bar charts using the exact same filtered values (`Counselor workload & outcomes` chart specifically visualizes the `Enrolled` count per counselor, not all table columns); clicking **View Table** restores the original data tables without losing applied filters. |

---

### `TC-F08-08` — Validation error when start date is after end date (`from > to`)
| Field | Value |
|---|---|
| **Test Case ID** | `TC-F08-08` |
| **Test Case Name** | Validation error when start date is after end date |
| **Related Use Case / FR** | `F08/UC-001` (Alternative Flow 6.2) |
| **Priority** | High |
| **Preconditions** | Signed in on the Dashboard page. |
| **Input Data** | `From`: `2026-12-10`, `To`: `2026-12-01`. |
| **Test Steps** | 1. Set **From** to `2026-12-10` and **To** to `2026-12-01`.<br>2. Click **View Report**. |
| **Expected Result** | No API request is sent; an inline error alert displays `"The start date must not be after the end date."` and previous report results remain unchanged. |

---

### `TC-F08-09` — Validation error when start date or end date is cleared/missing
| Field | Value |
|---|---|
| **Test Case ID** | `TC-F08-09` |
| **Test Case Name** | Validation error when start date or end date is missing |
| **Related Use Case / FR** | `F08/UC-001` (Alternative Flow 6.2) |
| **Priority** | Medium |
| **Preconditions** | Signed in on the Dashboard page. |
| **Input Data** | `From`: empty (`""`), `To`: `2026-12-05`. |
| **Test Steps** | 1. Clear the **From** date input.<br>2. Click **View Report**. |
| **Expected Result** | An inline validation message `"Please select a start date."` is shown; no invalid request is submitted. (Clearing **To** shows `"Please select an end date."`). |

---

### `TC-F08-10` — Empty state displayed when date range has no matching activity
| Field | Value |
|---|---|
| **Test Case ID** | `TC-F08-10` |
| **Test Case Name** | Empty state displayed when date range has no matching activity |
| **Related Use Case / FR** | `F08/UC-001` (Alternative Flow 6.3) |
| **Priority** | Medium |
| **Preconditions** | Signed in on the Dashboard page; no leads or registrations exist in the year `2020`. |
| **Input Data** | `From`: `2020-01-01`, `To`: `2020-01-31`. |
| **Test Steps** | 1. Set **From** to `2020-01-01` and **To** to `2020-01-31`.<br>2. Click **View Report**.<br>3. Observe KPI cards and empty tables. |
| **Expected Result** | KPI cards show `0` (`New leads: 0`, `Converted students: 0`, `Active enrollments: 0`, `Conversion rate: 0%`); `Registrations by course` and `Lost reasons` show clear empty-state hints (`"No active registrations in this period."`, `"No lost leads recorded in this period."`) without crashing. |

---

### `TC-F08-11` — Server rejects Counselor attempting to query another Counselor's `counselorId`
| Field | Value |
|---|---|
| **Test Case ID** | `TC-F08-11` |
| **Test Case Name** | Server rejects Counselor attempting to query another Counselor's ID |
| **Related Use Case / FR** | `F08/UC-001` (`FR-038` Security) |
| **Priority** | High |
| **Preconditions** | Signed in as **Counselor A** with a valid JWT access token; **Counselor B** exists in the same organization. |
| **Input Data** | `GET /api/dashboard/summary?counselorId=<counselorB_uuid>` |
| **Test Steps** | 1. Obtain Counselor A's active session token.<br>2. Send an HTTP GET request to `/api/dashboard/summary?counselorId=<counselorB_uuid>` via browser DevTools or API client. |
| **Expected Result** | Server responds with HTTP `403 Forbidden` and message `"Counselors can only view their own dashboard reports"`, disclosing zero data from Counselor B. |

---

### `TC-F08-12` — Dashboard metrics update accurately after conversion, enrollment, and cancellation
| Field | Value |
|---|---|
| **Test Case ID** | `TC-F08-12` |
| **Test Case Name** | Dashboard metrics update after conversion, enrollment, and cancellation |
| **Related Use Case / FR** | `F08/UC-001` integrated with `F07/UC-001–003` |
| **Priority** | High |
| **Preconditions** | Signed in as **Manager**; an available class intake has `capacity = 10`, `occupancy = 0`; a `Consulting` Lead exists. |
| **Input Data** | Convert Lead ➔ Enroll in the intake ➔ Check Dashboard ➔ Cancel registration ➔ Check Dashboard. |
| **Test Steps** | 1. Note current `Converted students`, `Active enrollments`, and intake `remaining_seats` on Dashboard.<br>2. Open the Lead, convert to Student, and register into the class intake.<br>3. Return to Dashboard and click **View Report**.<br>4. Open the Student's registration and click **Cancel registration** with reason `"Schedule conflict"`.<br>5. Return to Dashboard and click **View Report**. |
| **Expected Result** | After step 3: `Converted students` +1, `Active enrollments` +1, and intake shows `1/10 (9 left)`. After step 5: `Active enrollments` decrements by 1 and intake shows `0/10 (10 left)`. |
