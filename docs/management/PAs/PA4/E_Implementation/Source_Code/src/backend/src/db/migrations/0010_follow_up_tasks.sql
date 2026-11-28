-- 0010_follow_up_tasks.sql
-- Feature F06/UC-002: Follow-up Tasks & Overdue Items

-- 1. Add outcome and completed_at columns if not present
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS outcome text;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS completed_at timestamptz;

-- 2. Expand status check constraint to support lifecycle cancellation/closing
ALTER TABLE tasks DROP CONSTRAINT IF EXISTS tasks_status_check;
ALTER TABLE tasks ADD CONSTRAINT tasks_status_check CHECK (status IN ('todo', 'doing', 'done', 'cancelled', 'closed'));

-- 3. Optimized indexes for lead detail panels, counselor queues, and overdue checks
CREATE INDEX IF NOT EXISTS idx_tasks_lead_status ON tasks(org_id, lead_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee_overdue ON tasks(org_id, assignee_id, status, due_at);
CREATE INDEX IF NOT EXISTS idx_tasks_due_status ON tasks(org_id, status, due_at);
