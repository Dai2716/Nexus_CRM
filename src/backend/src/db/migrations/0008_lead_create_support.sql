-- Lead creation metadata, optimistic versioning, and one-time duplicate confirmations.
ALTER TABLE leads
  ADD COLUMN created_by uuid,
  ADD COLUMN learning_needs text,
  ADD COLUMN notes text,
  ADD COLUMN version integer NOT NULL DEFAULT 1,
  ADD CONSTRAINT leads_creator_same_org
    FOREIGN KEY (org_id,created_by) REFERENCES users(org_id,id) ON DELETE RESTRICT,
  ADD CONSTRAINT leads_version_positive CHECK (version > 0);

CREATE TABLE lead_duplicate_confirmations (
  token_hash text PRIMARY KEY CHECK (token_hash ~ '^[a-f0-9]{64}$'),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  actor_id uuid NOT NULL,
  operation text NOT NULL CHECK (operation IN ('create','edit')),
  contacts_hash text NOT NULL CHECK (contacts_hash ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT lead_duplicate_confirmations_actor_same_org
    FOREIGN KEY (org_id,actor_id) REFERENCES users(org_id,id) ON DELETE CASCADE,
  CONSTRAINT lead_duplicate_confirmations_expiry CHECK (expires_at > created_at)
);

CREATE INDEX idx_lead_duplicate_confirmations_expiry
  ON lead_duplicate_confirmations(expires_at)
  WHERE consumed_at IS NULL;
