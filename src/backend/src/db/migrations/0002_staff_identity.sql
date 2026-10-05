-- BE-07: preserve valid legacy rows; incompatible data stops this transaction for operator review.
ALTER TABLE teams
  ADD COLUMN is_active boolean NOT NULL DEFAULT true,
  ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now(),
  ADD CONSTRAINT teams_name_nonblank CHECK (name ~ '[^[:space:]]'),
  ADD CONSTRAINT teams_org_id_id_unique UNIQUE (org_id,id);

ALTER TABLE users
  ADD CONSTRAINT users_email_identity CHECK (btrim(email) ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
  ADD CONSTRAINT users_name_nonblank CHECK (full_name ~ '[^[:space:]]'),
  ADD CONSTRAINT users_password_bcrypt CHECK (password_hash ~ '^\$2[aby]\$(0[4-9]|[12][0-9]|3[01])\$[./A-Za-z0-9]{53}$'),
  ADD CONSTRAINT users_staff_team_required CHECK (role = 'admin' OR team_id IS NOT NULL),
  ADD CONSTRAINT users_team_same_org FOREIGN KEY (org_id,team_id) REFERENCES teams(org_id,id);
CREATE UNIQUE INDEX users_email_normalized_unique ON users(lower(btrim(email)));
CREATE INDEX users_org_team_role ON users(org_id,team_id,role);

CREATE TABLE auth_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  CONSTRAINT auth_sessions_id_user_unique UNIQUE (id,user_id),
  CONSTRAINT auth_sessions_expiry CHECK (expires_at > created_at),
  CONSTRAINT auth_sessions_revocation CHECK (revoked_at IS NULL OR revoked_at >= created_at)
);
CREATE INDEX auth_sessions_user_expiry ON auth_sessions(user_id,expires_at) WHERE revoked_at IS NULL;

ALTER TABLE refresh_tokens
  ADD COLUMN session_id uuid,
  ADD CONSTRAINT refresh_tokens_hash_sha256 CHECK (token_hash ~ '^[a-f0-9]{64}$'),
  ADD CONSTRAINT refresh_tokens_expiry CHECK (expires_at > created_at),
  ADD CONSTRAINT refresh_tokens_revocation CHECK (revoked_at IS NULL OR revoked_at >= created_at);
INSERT INTO auth_sessions(id,user_id,created_at,expires_at,revoked_at)
  SELECT id,user_id,created_at,expires_at,revoked_at FROM refresh_tokens;
UPDATE refresh_tokens SET session_id=id;
ALTER TABLE refresh_tokens
  ADD CONSTRAINT refresh_tokens_session_owner FOREIGN KEY (session_id,user_id)
    REFERENCES auth_sessions(id,user_id) ON DELETE CASCADE;
CREATE INDEX refresh_tokens_session ON refresh_tokens(session_id);
CREATE INDEX refresh_tokens_user_expiry ON refresh_tokens(user_id,expires_at) WHERE revoked_at IS NULL;
-- Nullable session_id bridges unchanged legacy issuance until BE-08–10 migrate/enforce every session.
