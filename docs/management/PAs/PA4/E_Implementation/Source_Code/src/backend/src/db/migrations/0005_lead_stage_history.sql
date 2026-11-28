-- PA3 stage transition history. Application workflows append events and never update them.
CREATE TABLE lead_stage_history (
  id bigserial PRIMARY KEY,
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  lead_id uuid NOT NULL,
  from_stage text,
  to_stage text NOT NULL,
  actor_id uuid NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  reason text,
  request_id text,
  CONSTRAINT lead_stage_history_from_stage_valid
    CHECK (from_stage IS NULL OR from_stage IN ('new','contacted','consulting','trial','enrolled','lost')),
  CONSTRAINT lead_stage_history_to_stage_valid
    CHECK (to_stage IN ('new','contacted','consulting','trial','enrolled','lost')),
  CONSTRAINT lead_stage_history_stage_changed
    CHECK (from_stage IS NULL OR from_stage <> to_stage),
  CONSTRAINT lead_stage_history_lead_same_org
    FOREIGN KEY (org_id,lead_id) REFERENCES leads(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT lead_stage_history_actor_same_org
    FOREIGN KEY (org_id,actor_id) REFERENCES users(org_id,id) ON DELETE RESTRICT
);

CREATE INDEX idx_lead_stage_history_lead_time
  ON lead_stage_history(org_id,lead_id,occurred_at DESC,id DESC);
CREATE INDEX idx_lead_stage_history_actor_time
  ON lead_stage_history(org_id,actor_id,occurred_at DESC,id DESC);
