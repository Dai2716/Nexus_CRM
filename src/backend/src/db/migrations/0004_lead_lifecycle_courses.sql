-- PA3 lead lifecycle foundation. Keep this migration append-only and forward-only.

-- Composite keys provide targets for tenant-safe relations added below.
ALTER TABLE users
  ADD CONSTRAINT users_org_id_id_unique UNIQUE (org_id,id);
ALTER TABLE courses
  ADD CONSTRAINT courses_org_id_id_unique UNIQUE (org_id,id);
ALTER TABLE leads
  ADD CONSTRAINT leads_org_id_id_unique UNIQUE (org_id,id);

-- Map every status allowed by the legacy baseline before constraining the canonical vocabulary.
ALTER TABLE leads DROP CONSTRAINT leads_status_check;
UPDATE leads
SET status = CASE status
  WHEN 'new' THEN 'new'
  WHEN 'contacted' THEN 'contacted'
  WHEN 'qualified' THEN 'consulting'
  WHEN 'trial_scheduled' THEN 'trial'
  WHEN 'converted' THEN 'enrolled'
  WHEN 'lost' THEN 'lost'
END;
ALTER TABLE leads
  ADD CONSTRAINT leads_status_check CHECK (status IN ('new','contacted','consulting','trial','enrolled','lost'));

ALTER TABLE leads
  ADD COLUMN archived_at timestamptz,
  ADD COLUMN archived_by uuid,
  ADD CONSTRAINT leads_archive_actor_same_org
    FOREIGN KEY (org_id,archived_by) REFERENCES users(org_id,id) ON DELETE RESTRICT,
  ADD CONSTRAINT leads_archive_actor_required
    CHECK (archived_at IS NULL OR archived_by IS NOT NULL);

-- Keep the legacy single-course column during API rollout; populate the normalized relation
-- so existing course interests are preserved and available to the multi-course implementation.
CREATE TABLE lead_courses (
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  lead_id uuid NOT NULL,
  course_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT lead_courses_pk PRIMARY KEY (lead_id,course_id),
  CONSTRAINT lead_courses_lead_same_org
    FOREIGN KEY (org_id,lead_id) REFERENCES leads(org_id,id) ON DELETE CASCADE,
  CONSTRAINT lead_courses_course_same_org
    FOREIGN KEY (org_id,course_id) REFERENCES courses(org_id,id) ON DELETE CASCADE
);

INSERT INTO lead_courses (org_id,lead_id,course_id)
SELECT l.org_id,l.id,l.interested_course_id
FROM leads l
WHERE l.interested_course_id IS NOT NULL;

CREATE INDEX idx_leads_org_active_created
  ON leads(org_id,created_at DESC,id DESC) WHERE archived_at IS NULL;
CREATE INDEX idx_lead_courses_org_course
  ON lead_courses(org_id,course_id);
