-- Close the BE-07 bridge without discarding refresh credentials issued by legacy code.
INSERT INTO auth_sessions(id,user_id,created_at,expires_at,revoked_at)
  SELECT id,user_id,created_at,expires_at,revoked_at FROM refresh_tokens WHERE session_id IS NULL;
UPDATE refresh_tokens SET session_id=id WHERE session_id IS NULL;
ALTER TABLE refresh_tokens ALTER COLUMN session_id SET NOT NULL;

-- Shared login limit; key is an HMAC of socket IP, never a raw address or email.
CREATE TABLE auth_login_limits (
  key text PRIMARY KEY CHECK (key ~ '^[a-f0-9]{64}$'),
  attempts integer NOT NULL CHECK (attempts > 0),
  window_started_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX auth_login_limits_window ON auth_login_limits(window_started_at);
