-- F09 quota metadata only; no draft, feedback, Lead or provider content is retained.
CREATE TABLE ai_generation_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CONSTRAINT ai_generation_attempts_user_same_org
    FOREIGN KEY (org_id,user_id) REFERENCES users(org_id,id) ON DELETE CASCADE
);

CREATE INDEX idx_ai_generation_attempts_user_time
  ON ai_generation_attempts(org_id,user_id,accepted_at);
CREATE INDEX idx_ai_generation_attempts_expiry ON ai_generation_attempts(accepted_at);
