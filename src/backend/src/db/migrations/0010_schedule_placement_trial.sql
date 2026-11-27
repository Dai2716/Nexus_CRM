-- Extend the appointment handover record from 0007 for F06/UC-003 scheduling.
ALTER TABLE appointments
  ADD COLUMN appointment_type text
    CHECK (appointment_type IS NULL OR appointment_type IN ('placement_test','trial_class')),
  ADD COLUMN ends_at timestamptz,
  ADD COLUMN room text,
  ADD COLUMN course_id uuid;

UPDATE appointments SET ends_at = scheduled_at + interval '1 hour' WHERE ends_at IS NULL;
ALTER TABLE appointments ALTER COLUMN ends_at SET NOT NULL;
ALTER TABLE appointments ADD CONSTRAINT appointments_positive_interval CHECK (ends_at > scheduled_at);
ALTER TABLE appointments ADD CONSTRAINT appointments_org_id_id_unique UNIQUE (org_id,id);
ALTER TABLE appointments ADD CONSTRAINT appointments_course_same_org
  FOREIGN KEY (org_id,course_id) REFERENCES courses(org_id,id) ON DELETE RESTRICT;
CREATE INDEX idx_appointments_staff_interval
  ON appointments(org_id,owner_id,scheduled_at,ends_at) WHERE status='scheduled';
CREATE INDEX idx_appointments_student_interval
  ON appointments(org_id,lead_id,scheduled_at,ends_at) WHERE status='scheduled';

-- Link the reminder and timeline event to their appointment while reusing existing tables.
ALTER TABLE tasks ADD COLUMN appointment_id uuid;
ALTER TABLE tasks ADD CONSTRAINT tasks_appointment_same_org
  FOREIGN KEY (org_id,appointment_id) REFERENCES appointments(org_id,id) ON DELETE CASCADE;
CREATE UNIQUE INDEX tasks_one_appointment_reminder
  ON tasks(org_id,appointment_id) WHERE appointment_id IS NOT NULL;

ALTER TABLE activities ADD COLUMN appointment_id uuid;
ALTER TABLE activities ADD CONSTRAINT activities_appointment_same_org
  FOREIGN KEY (org_id,appointment_id) REFERENCES appointments(org_id,id) ON DELETE CASCADE;
CREATE UNIQUE INDEX activities_one_appointment_timeline_event
  ON activities(org_id,appointment_id) WHERE appointment_id IS NOT NULL;
