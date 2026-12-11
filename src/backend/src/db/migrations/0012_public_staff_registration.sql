-- Allow inactive Counselors to request a team before receiving membership.
ALTER TABLE users
  DROP CONSTRAINT users_staff_team_required,
  ADD CONSTRAINT users_staff_team_required CHECK (
    role = 'admin'
    OR team_id IS NOT NULL
    OR (role = 'counselor' AND is_active = false)
  );

-- Preserve each request as its own row so a Counselor may reapply after a terminal outcome.
CREATE TABLE team_membership_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  requested_team_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
  decided_at timestamptz,
  decided_by uuid,
  CONSTRAINT team_membership_requests_status_valid
    CHECK (status IN ('pending','approved','rejected','withdrawn','expired')),
  CONSTRAINT team_membership_requests_expiry
    CHECK (expires_at > created_at),
  CONSTRAINT team_membership_requests_decision_time
    CHECK (decided_at IS NULL OR decided_at >= created_at),
  CONSTRAINT team_membership_requests_decision_state
    CHECK (
      (status = 'pending' AND decided_at IS NULL AND decided_by IS NULL)
      OR (status IN ('approved','rejected') AND decided_at IS NOT NULL AND decided_by IS NOT NULL)
      OR (status IN ('withdrawn','expired') AND decided_at IS NOT NULL AND decided_by IS NULL)
    ),
  CONSTRAINT team_membership_requests_user_same_org
    FOREIGN KEY (org_id,user_id) REFERENCES users(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT team_membership_requests_team_same_org
    FOREIGN KEY (org_id,requested_team_id) REFERENCES teams(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT team_membership_requests_decider_same_org
    FOREIGN KEY (org_id,decided_by) REFERENCES users(org_id,id) ON DELETE RESTRICT
);

CREATE UNIQUE INDEX team_membership_requests_one_pending_per_user
  ON team_membership_requests(user_id)
  WHERE status = 'pending';
CREATE INDEX team_membership_requests_team_pending
  ON team_membership_requests(org_id,requested_team_id,created_at,id)
  WHERE status = 'pending';
CREATE INDEX team_membership_requests_user_history
  ON team_membership_requests(org_id,user_id,created_at DESC,id DESC);
