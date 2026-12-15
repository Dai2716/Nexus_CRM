-- F04 placement and trial assessment results. Keep one current version per appointment.
CREATE TABLE trial_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  lead_id uuid NOT NULL,
  appointment_id uuid NOT NULL,
  score_value numeric(12,4) NOT NULL CHECK (score_value >= 0),
  score_scale text,
  score_max numeric(12,4) CHECK (score_max IS NULL OR score_max > 0),
  recommended_level text NOT NULL CHECK (btrim(recommended_level) <> ''),
  instructor_comments text,
  admissions_recommendation text,
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT trial_results_appointment_unique UNIQUE (org_id,appointment_id),
  CONSTRAINT trial_results_lead_same_org FOREIGN KEY (org_id,lead_id) REFERENCES leads(org_id,id) ON DELETE CASCADE,
  CONSTRAINT trial_results_appointment_same_org FOREIGN KEY (org_id,appointment_id) REFERENCES appointments(org_id,id) ON DELETE CASCADE,
  CONSTRAINT trial_results_creator_same_org FOREIGN KEY (org_id,created_by) REFERENCES users(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT trial_results_updater_same_org FOREIGN KEY (org_id,updated_by) REFERENCES users(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT trial_results_assessment_appointment CHECK (score_max IS NULL OR score_value <= score_max)
);

CREATE INDEX idx_trial_results_lead_created ON trial_results(org_id,lead_id,created_at DESC,id DESC);
