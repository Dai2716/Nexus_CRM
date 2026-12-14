-- PA5 F03: add the nullable Lead team association without inferring legacy mappings.
ALTER TABLE leads
  ADD COLUMN team_id uuid,
  ADD CONSTRAINT leads_team_same_org
    FOREIGN KEY (org_id,team_id) REFERENCES teams(org_id,id) ON DELETE RESTRICT;

CREATE INDEX leads_org_team_idx ON leads(org_id,team_id);
