-- Add system-triggered team-disband cancellation without rewriting existing request history.
ALTER TABLE team_membership_requests
  ADD COLUMN cancellation_reason text,
  DROP CONSTRAINT team_membership_requests_status_valid,
  ADD CONSTRAINT team_membership_requests_status_valid
    CHECK (status IN ('pending','approved','rejected','withdrawn','expired','cancelled')),
  DROP CONSTRAINT team_membership_requests_decision_state,
  ADD CONSTRAINT team_membership_requests_decision_state
    CHECK (
      (status = 'pending' AND decided_at IS NULL AND decided_by IS NULL AND cancellation_reason IS NULL)
      OR (status IN ('approved','rejected') AND decided_at IS NOT NULL AND decided_by IS NOT NULL AND cancellation_reason IS NULL)
      OR (status IN ('withdrawn','expired') AND decided_at IS NOT NULL AND decided_by IS NULL AND cancellation_reason IS NULL)
      OR (status = 'cancelled' AND cancellation_reason = 'team_disbanded' AND decided_at IS NOT NULL AND decided_by IS NULL)
    );
