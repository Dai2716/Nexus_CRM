-- PA3 assignment and handover events; append in the same transaction as each owner change.
CREATE TABLE lead_assignment_history (
  id bigserial PRIMARY KEY,
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  lead_id uuid NOT NULL,
  from_owner_id uuid,
  to_owner_id uuid NOT NULL,
  actor_id uuid NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  note text,
  bulk_operation_id uuid,
  CONSTRAINT lead_assignment_history_owner_changed
    CHECK (from_owner_id IS NULL OR from_owner_id <> to_owner_id),
  CONSTRAINT lead_assignment_history_lead_same_org
    FOREIGN KEY (org_id,lead_id) REFERENCES leads(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT lead_assignment_history_from_owner_same_org
    FOREIGN KEY (org_id,from_owner_id) REFERENCES users(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT lead_assignment_history_to_owner_same_org
    FOREIGN KEY (org_id,to_owner_id) REFERENCES users(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT lead_assignment_history_actor_same_org
    FOREIGN KEY (org_id,actor_id) REFERENCES users(org_id,id) ON DELETE RESTRICT
);

CREATE INDEX idx_lead_assignment_history_lead_time
  ON lead_assignment_history(org_id,lead_id,occurred_at DESC,id DESC);
CREATE INDEX idx_lead_assignment_history_recipient_time
  ON lead_assignment_history(org_id,to_owner_id,occurred_at DESC,id DESC);
CREATE INDEX idx_lead_assignment_history_bulk_operation
  ON lead_assignment_history(org_id,bulk_operation_id)
  WHERE bulk_operation_id IS NOT NULL;
