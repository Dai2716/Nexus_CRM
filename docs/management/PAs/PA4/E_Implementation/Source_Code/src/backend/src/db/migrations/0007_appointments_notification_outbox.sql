-- Minimal lead appointment ownership and durable in-app notification delivery support.
CREATE TABLE appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  lead_id uuid NOT NULL,
  owner_id uuid NOT NULL,
  title text NOT NULL,
  scheduled_at timestamptz NOT NULL,
  status text NOT NULL DEFAULT 'scheduled'
    CHECK (status IN ('scheduled','completed','cancelled')),
  created_by uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT appointments_lead_same_org
    FOREIGN KEY (org_id,lead_id) REFERENCES leads(org_id,id) ON DELETE CASCADE,
  CONSTRAINT appointments_owner_same_org
    FOREIGN KEY (org_id,owner_id) REFERENCES users(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT appointments_creator_same_org
    FOREIGN KEY (org_id,created_by) REFERENCES users(org_id,id) ON DELETE RESTRICT,
  CONSTRAINT appointments_title_nonblank CHECK (title ~ '[^[:space:]]')
);

CREATE INDEX idx_appointments_lead_status
  ON appointments(org_id,lead_id,status,scheduled_at);
CREATE INDEX idx_appointments_owner_status
  ON appointments(org_id,owner_id,status,scheduled_at);

-- The outbox row is written with the assignment transaction. A worker retries delivery
-- after commit; notifications.source_outbox_id makes delivery idempotent.
CREATE TABLE notification_outbox (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL,
  event_type text NOT NULL,
  payload jsonb NOT NULL,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','processing','delivered','failed')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  available_at timestamptz NOT NULL DEFAULT now(),
  locked_until timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  delivered_at timestamptz,
  CONSTRAINT notification_outbox_org_id_id_unique UNIQUE (org_id,id),
  CONSTRAINT notification_outbox_recipient_same_org
    FOREIGN KEY (org_id,recipient_id) REFERENCES users(org_id,id) ON DELETE CASCADE,
  CONSTRAINT notification_outbox_delivery_state
    CHECK ((status = 'delivered') = (delivered_at IS NOT NULL))
);

CREATE INDEX idx_notification_outbox_ready
  ON notification_outbox(available_at,created_at)
  WHERE status IN ('pending','processing');
CREATE INDEX idx_notification_outbox_recipient
  ON notification_outbox(org_id,recipient_id,created_at DESC);

CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id uuid NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL,
  source_outbox_id uuid NOT NULL UNIQUE,
  event_type text NOT NULL,
  payload jsonb NOT NULL,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT notifications_recipient_same_org
    FOREIGN KEY (org_id,recipient_id) REFERENCES users(org_id,id) ON DELETE CASCADE,
  CONSTRAINT notifications_outbox_same_org
    FOREIGN KEY (org_id,source_outbox_id) REFERENCES notification_outbox(org_id,id) ON DELETE CASCADE
);

CREATE INDEX idx_notifications_inbox
  ON notifications(org_id,recipient_id,created_at DESC,id DESC);
CREATE INDEX idx_notifications_unread
  ON notifications(org_id,recipient_id,created_at DESC)
  WHERE read_at IS NULL;
