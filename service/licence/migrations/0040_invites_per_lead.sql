-- SEVERAL LEADS' INVITATIONS TO ONE ADDRESS (core.mjs invite, invitedOf, joinTeam): an invitation is kept one per licence, address and
-- inviting lead, so where the seats follow Entra each lead's stands beside another's and the person chooses which to join; elsewhere the
-- invite route still keeps one live per address, the first standing. SQLite widens no primary key in place, so the table is made again
-- under the wider key, every row copied whole, and its three indexes made again. Its undo, applied by hand only, is
-- service/licence/undo/0040_invites_per_lead.sql.
CREATE TABLE invites_per_lead (
  licence INTEGER NOT NULL REFERENCES licences (id),
  address TEXT NOT NULL,
  lead TEXT NOT NULL,
  team TEXT,
  at INTEGER NOT NULL,
  person TEXT,
  PRIMARY KEY (licence, address, lead)
);
INSERT INTO invites_per_lead (licence, address, lead, team, at, person) SELECT licence, address, lead, team, at, person FROM invites;
DROP TABLE invites;
ALTER TABLE invites_per_lead RENAME TO invites;
CREATE INDEX IF NOT EXISTS invites_by_address ON invites (address, at);
CREATE INDEX IF NOT EXISTS invites_by_lead ON invites (licence, lead, at);
CREATE INDEX IF NOT EXISTS invites_by_person ON invites (person, at);
