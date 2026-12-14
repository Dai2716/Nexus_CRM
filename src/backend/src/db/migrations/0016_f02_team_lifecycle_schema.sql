-- Serialize the collision preflight with team writes; the unique index covers all teams,
-- including disbanded rows, using the same normalized name expression.
LOCK TABLE teams IN SHARE ROW EXCLUSIVE MODE;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM teams
    GROUP BY org_id, lower(btrim(name))
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION 'Cannot enforce organization-wide team name uniqueness: normalized name collision exists';
  END IF;
END;
$$;

ALTER TABLE teams
  ADD COLUMN description text,
  ADD CONSTRAINT teams_description_length
    CHECK (description IS NULL OR char_length(description) <= 500);

CREATE UNIQUE INDEX teams_org_normalized_name_unique
  ON teams(org_id, lower(btrim(name)));

CREATE TABLE team_disbandment_snapshots (
  org_id uuid NOT NULL,
  team_id uuid PRIMARY KEY,
  captured_at timestamptz NOT NULL,
  payload jsonb NOT NULL,
  CONSTRAINT team_disbandment_snapshots_team_same_org
    FOREIGN KEY (org_id, team_id) REFERENCES teams(org_id, id) ON DELETE RESTRICT
);
