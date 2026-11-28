ALTER TABLE courses ADD CONSTRAINT courses_org_id_id_key UNIQUE (org_id,id);
ALTER TABLE leads ADD CONSTRAINT leads_org_id_id_key UNIQUE (org_id,id);
ALTER TABLE students ADD CONSTRAINT students_org_id_id_key UNIQUE (org_id,id);
ALTER TABLE users ADD CONSTRAINT users_org_id_id_key UNIQUE (org_id,id);

CREATE TABLE class_intakes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  course_id uuid NOT NULL,
  intake_code text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  schedule text NOT NULL,
  instructor_name text,
  capacity integer NOT NULL CHECK (capacity > 0),
  occupancy integer NOT NULL DEFAULT 0 CHECK (occupancy >= 0 AND occupancy <= capacity),
  status text NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming','active','closed','cancelled')),
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date > start_date),
  UNIQUE (org_id,intake_code),
  UNIQUE (org_id,id),
  FOREIGN KEY (org_id,course_id) REFERENCES courses(org_id,id),
  FOREIGN KEY (org_id,created_by) REFERENCES users(org_id,id)
);
CREATE INDEX class_intakes_org_course_status_start ON class_intakes(org_id,course_id,status,start_date);

CREATE TABLE registrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  class_intake_id uuid NOT NULL,
  student_id uuid NOT NULL,
  lead_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','cancelled')),
  registered_by uuid NOT NULL,
  registered_at timestamptz NOT NULL DEFAULT now(),
  cancelled_by uuid,
  cancelled_at timestamptz,
  cancellation_reason text,
  CHECK ((status='active' AND cancelled_by IS NULL AND cancelled_at IS NULL AND cancellation_reason IS NULL)
      OR (status='cancelled' AND cancelled_by IS NOT NULL AND cancelled_at IS NOT NULL AND cancellation_reason IS NOT NULL)),
  FOREIGN KEY (org_id,class_intake_id) REFERENCES class_intakes(org_id,id),
  FOREIGN KEY (org_id,student_id) REFERENCES students(org_id,id),
  FOREIGN KEY (org_id,lead_id) REFERENCES leads(org_id,id),
  FOREIGN KEY (org_id,registered_by) REFERENCES users(org_id,id),
  FOREIGN KEY (org_id,cancelled_by) REFERENCES users(org_id,id)
);
CREATE UNIQUE INDEX registrations_one_active_student_intake
  ON registrations(org_id,student_id,class_intake_id) WHERE status='active';
CREATE INDEX registrations_org_student_created ON registrations(org_id,student_id,registered_at DESC);
CREATE INDEX registrations_org_intake_status ON registrations(org_id,class_intake_id,status);
