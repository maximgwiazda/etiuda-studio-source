-- THE UNDO OF migrations/0040_invites_per_lead.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again. The table is made again under the key (licence, address), keeping of each address's invitations on a licence the
-- newest, and its three indexes made again; nothing else changes.
CREATE TABLE invites_per_address (
  licence INTEGER NOT NULL REFERENCES licences (id),
  address TEXT NOT NULL,
  lead TEXT NOT NULL,
  team TEXT,
  at INTEGER NOT NULL,
  person TEXT,
  PRIMARY KEY (licence, address)
);
INSERT OR IGNORE INTO invites_per_address (licence, address, lead, team, at, person)
  SELECT licence, address, lead, team, at, person FROM invites ORDER BY at DESC, lead;
DROP TABLE invites;
ALTER TABLE invites_per_address RENAME TO invites;
CREATE INDEX IF NOT EXISTS invites_by_address ON invites (address, at);
CREATE INDEX IF NOT EXISTS invites_by_lead ON invites (licence, lead, at);
CREATE INDEX IF NOT EXISTS invites_by_person ON invites (person, at);
