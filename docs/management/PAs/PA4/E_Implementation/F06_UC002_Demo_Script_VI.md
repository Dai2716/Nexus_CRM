# Demo Script: F06/UC-002 — Follow-up Task Management
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

## 1. General information
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

| Item | Details |
|---|---|
| Feature | F06/UC-002 — Lead follow-up task management (FR-033) |
| Script author | Phan Lê Thành Nhân (M1) |
| Recording and narration | Lâm Tuấn Khánh (M3) |
| Duration | Approximately 3 minutes |
| UI language | Vietnamese (default). UI labels below are English translations of the Vietnamese labels shown on screen. |
| Demo accounts (password: `synthetic-demo-password`) | Counselor: `tvv@demo.vn` · Manager: `manager@demo.vn` |
| Demo Lead | **Tran Gia Bao** (Contacted stage, owned by `tvv@demo.vn`) |

## 2. Preparation before recording
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

1. Run `quick-launch.bat` (Windows + WSL2) and choose to seed the demo data. For manual startup:
   ```bash
   docker compose up -d db
   cd src/backend && npm run db:migrate && ALLOW_DEMO_SEED=true npm run db:seed && npm run dev
   cd src/frontend && npm run dev
   ```
2. Open `http://localhost:5173` and sign in as `tvv@demo.vn`.
3. **Prepare an overdue task** (the UI correctly prevents creating tasks with a deadline in the past):
   - On Lead **Tran Gia Bao**, create a task titled `Call back to confirm the placement test appointment`, with any future deadline.
   - Run the following command to set its deadline to two hours ago:
     ```bash
     docker compose exec db psql -U crm -d edu_crm -c "UPDATE tasks SET due_at = now() - interval '2 hours' WHERE title = 'Call back to confirm the placement test appointment';"
     ```
   - Reload the page: the task has a red border and an **OVERDUE** label.

## 3. Demo script
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

### Scene 1 — Introduction (00:00–00:25)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**Actions:** Open **Leads** → open Lead **Tran Gia Bao** → scroll to the **Follow-up Tasks** panel.

**Narration:**
> "Next is F06/UC-002, follow-up task management. On the Lead Details page, the Counselor can see every task for this Lead, together with its priority, deadline, and status, helping them keep track of calls and appointments."

### Scene 2 — Create a task and validate input (00:25–01:10)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**Actions:**
1. Select **+ Add Follow-up Task** → the **Create Follow-up Task** dialog opens.
2. Leave **Task Title** empty and point out that **Save Task** is disabled.
3. Enter `Call to discuss the IELTS study plan and tuition fees`, set **Priority** to High, and set **Due Date and Time** to an earlier time today → select **Save Task** → the red error "The task deadline must be in the future." appears (the API also rejects deadlines in the past).
4. Change **Due Date and Time** to tomorrow at 14:00 → select **Save Task**.
5. The dialog closes. The new task appears with a blue border and status `todo`, assigned to the Counselor who currently owns the Lead.

**Narration:**
> "I select Add Follow-up Task. A task title is required, so Save is disabled while the title is empty. If I choose a deadline in the past, the system displays an error and does not save. I set the deadline to 14:00 tomorrow and save. The task is stored in the database with status todo and assigned to the Counselor responsible for the Lead. The system also writes an entry to the timeline and audit log."

### Scene 3 — Overdue tasks (01:10–01:40)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**Actions:** Point to the task `Call back to confirm the placement test appointment`, which has a red border and an **OVERDUE** label. Open **Tasks** to show the overall list: the status column displays **Overdue**. Enter `IELTS` in the search field to filter the list.

**Narration:**
> "A task is overdue only when its status is todo and its deadline has passed. Overdue is calculated when the data is queried; it does not overwrite the stored status. Completed or cancelled tasks are never marked overdue. On the Tasks page, Counselors can view their tasks and search by task title or Lead name."

### Scene 4 — Reschedule a task (01:40–02:10)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**Actions:** Return to Lead **Tran Gia Bao** → select **Reschedule** on the overdue task → the **Reschedule Task** dialog opens → set **New Due Date and Time** to two days from now at 09:30 and **Reason for Rescheduling** to `The parent is busy; call back on Thursday morning` → select **Confirm Reschedule**. The red border and **OVERDUE** label disappear.

**Narration:**
> "When the parent requests another time, the Counselor selects Reschedule, chooses a new deadline, and records the reason. After confirmation, the task is no longer overdue. The rescheduling is recorded in the timeline and audit log."

### Scene 5 — Complete a task with an outcome (02:10–02:45)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**Actions:** On the task `Call to discuss the IELTS study plan and tuition fees`, select **Mark as Complete** → the **Complete Task** dialog opens → enter `The parent agreed to a trial IELTS Starter class this weekend` in **Outcome Notes** → select **Mark as Complete**. The task has a green border and status `done`, and displays its **Outcome** and completion time. Scroll to the **Interaction Timeline** to show the task notes.

**Narration:**
> "After the call, the Counselor selects Mark as Complete and records the outcome. The task changes to done, and the outcome and completion time are saved. Task creation, rescheduling, and completion all appear in the Lead timeline."

### Scene 6 — Access scope and conclusion (02:45–03:00)
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

**Actions:** Sign out, sign in as `manager@demo.vn`, and open **Tasks**. The Manager can see tasks belonging to Counselors on their team.

**Narration:**
> "Managers can view their team's tasks, while Counselors can see only their own. This demonstrates F06/UC-002 end to end, from the UI through the Express API to PostgreSQL. The next section covers scheduling trial classes and converting Leads into Students."

## 4. Recording notes
Performed by: Phan Le Thanh Nhan | Reviewed by: Le Duy Tai and Tran Ngoc Truc Ly | Edited by: Phan Le Thanh Nhan

- Record at a minimum resolution of 1920×1080, with clear narration and no background noise.
- If the UI is accidentally switched to English, use the language switch in the menu bar to return to Vietnamese.
- The Administrator account (`admin@demo.vn`) has no **Tasks** menu. This is intentional: only Counselors and Managers manage follow-up tasks.
