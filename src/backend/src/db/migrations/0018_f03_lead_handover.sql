-- PA5 F03: persist cross-team Lead handover requests separately from owner assignment history.
CREATE TABLE lead_team_handover_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  lead_id uuid NOT NULL,
  source_team_id uuid NOT NULL,
  destination_team_id uuid NOT NULL,
  requested_by uuid NOT NULL,
  request_note text,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','rejected','approved')),
  decided_by uuid,
  decided_at timestamptz,
  decision_note text,
  destination_owner_id uuid,
  requested_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT lead_team_handover_different_teams
    CHECK (source_team_id <> destination_team_id),
  CONSTRAINT lead_team_handover_request_note_length
    CHECK (request_note IS NULL OR char_length(request_note) <= 2000),
  CONSTRAINT lead_team_handover_decision_note_length
    CHECK (decision_note IS NULL OR char_length(decision_note) <= 2000),
  CONSTRAINT lead_team_handover_lifecycle_fields CHECK (
    (status = 'pending' AND decided_by IS NULL AND decided_at IS NULL AND destination_owner_id IS NULL)
    OR (status = 'rejected' AND decided_by IS NOT NULL AND decided_at IS NOT NULL AND destination_owner_id IS NULL)
    OR (status = 'approved' AND decided_by IS NOT NULL AND decided_at IS NOT NULL AND destination_owner_id IS NOT NULL)
  ),
  CONSTRAINT lead_team_handover_lead_same_org
    FOREIGN KEY (org_id,lead_id) REFERENCES leads(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT lead_team_handover_source_team_same_org
    FOREIGN KEY (org_id,source_team_id) REFERENCES teams(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT lead_team_handover_destination_team_same_org
    FOREIGN KEY (org_id,destination_team_id) REFERENCES teams(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT lead_team_handover_requester_same_org
    FOREIGN KEY (org_id,requested_by) REFERENCES users(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT lead_team_handover_decider_same_org
    FOREIGN KEY (org_id,decided_by) REFERENCES users(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT lead_team_handover_destination_owner_same_org
    FOREIGN KEY (org_id,destination_owner_id) REFERENCES users(org_id,id) ON DELETE RESTRICT
);

CREATE UNIQUE INDEX lead_team_handover_one_pending_per_lead
  ON lead_team_handover_requests(org_id,lead_id)
  WHERE status='pending';

CREATE INDEX lead_team_handover_destination_status_time_idx
  ON lead_team_handover_requests(org_id,destination_team_id,status,requested_at DESC,id DESC);

CREATE INDEX lead_team_handover_source_time_idx
  ON lead_team_handover_requests(org_id,source_team_id,requested_at DESC,id DESC);
