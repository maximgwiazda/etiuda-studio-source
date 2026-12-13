-- THE UNDO OF migrations/0050_one_seat.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from before it
-- deployed again. The fold loses which seat was which, so the undo gives back the shape and a working state, not the rows from before:
-- every seat becomes a desk seat, and a lead seat beside it, at the same values, for the licence's owner and each team leader there; each
-- licence's lead_seats becomes the number of those leaders (at least 1) and its seats stays the one count, so nobody seated is refused; a
-- subscription's whole count stays in seats with no lead seats; removals and choices of who stays are desk ones; an ask is a desk's; the
-- naming by address and its candidates, the requests to join, their cooling and the addresses found by come back empty.
ALTER TABLE asks ADD COLUMN kind TEXT NOT NULL DEFAULT 'desk' CHECK (kind IN ('desk', 'studio'));

ALTER TABLE pay_subs ADD COLUMN lead_seats INTEGER NOT NULL DEFAULT 0 CHECK (lead_seats >= 0);

UPDATE licences SET lead_seats = MAX(1, (SELECT COUNT(*) FROM seats s WHERE s.licence = licences.id AND (s.person = licences.owner
  OR EXISTS (SELECT 1 FROM lead_names n WHERE n.licence = s.licence AND n.person = s.person))));

CREATE TABLE seats_kinds (
  kind TEXT NOT NULL CHECK (kind IN ('lead', 'desk')),
  person TEXT NOT NULL,
  licence INTEGER NOT NULL REFERENCES licences (id),
  provider TEXT NOT NULL,
  org TEXT NOT NULL,
  tid TEXT,
  oid TEXT,
  seated_at INTEGER NOT NULL,
  seen_at INTEGER NOT NULL,
  proved_at INTEGER NOT NULL DEFAULT 0,
  code TEXT,
  cert_until INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (kind, person)
);
INSERT INTO seats_kinds (kind, person, licence, provider, org, tid, oid, seated_at, seen_at, proved_at, code, cert_until)
  SELECT 'desk', person, licence, provider, org, tid, oid, seated_at, seen_at, proved_at, NULL, cert_until FROM seats;
INSERT INTO seats_kinds (kind, person, licence, provider, org, tid, oid, seated_at, seen_at, proved_at, code, cert_until)
  SELECT 'lead', s.person, s.licence, s.provider, s.org, s.tid, s.oid, s.seated_at, s.seen_at, s.proved_at, s.code, s.cert_until FROM seats s
  JOIN licences l ON l.id = s.licence WHERE (l.seat_source = 'admit' AND (s.person = l.owner
    OR EXISTS (SELECT 1 FROM lead_names n WHERE n.licence = s.licence AND n.person = s.person)))
    OR (l.seat_source = 'entra' AND EXISTS (SELECT 1 FROM persons p WHERE p.person = s.person AND (IFNULL(p.roles, 0) & 2) = 2));
DROP TABLE seats;
ALTER TABLE seats_kinds RENAME TO seats;
CREATE INDEX IF NOT EXISTS seats_by_licence ON seats (licence, kind, seen_at);
CREATE UNIQUE INDEX IF NOT EXISTS seats_one_code ON seats (code) WHERE code IS NOT NULL;

CREATE TABLE removals_kinds (
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('lead', 'desk')),
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, person, kind)
);
INSERT INTO removals_kinds (licence, person, kind, at) SELECT licence, person, 'desk', at FROM removals;
DROP TABLE removals;
ALTER TABLE removals_kinds RENAME TO removals;
CREATE INDEX IF NOT EXISTS removals_by_at ON removals (at);

CREATE TABLE seat_stays_kinds (
  licence INTEGER NOT NULL REFERENCES licences (id),
  kind TEXT NOT NULL CHECK (kind IN ('lead', 'desk')),
  person TEXT NOT NULL,
  at INTEGER NOT NULL,
  by TEXT NOT NULL,
  PRIMARY KEY (licence, kind, person)
);
INSERT INTO seat_stays_kinds (licence, kind, person, at, by) SELECT licence, 'desk', person, at, by FROM seat_stays;
DROP TABLE seat_stays;
ALTER TABLE seat_stays_kinds RENAME TO seat_stays;
CREATE INDEX IF NOT EXISTS seat_stays_by_licence ON seat_stays (licence, kind, at);

CREATE TABLE IF NOT EXISTS lead_invites (
  licence INTEGER NOT NULL REFERENCES licences (id),
  address TEXT NOT NULL,
  named_by TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, address)
);
CREATE INDEX IF NOT EXISTS lead_invites_by_address ON lead_invites (address, at);
CREATE TABLE IF NOT EXISTS lead_candidates (
  licence INTEGER NOT NULL REFERENCES licences (id),
  address TEXT NOT NULL,
  person TEXT NOT NULL,
  provider TEXT NOT NULL,
  account TEXT NOT NULL CHECK (account IN ('work', 'personal')),
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, address, person)
);
CREATE INDEX IF NOT EXISTS lead_candidates_by_person ON lead_candidates (person);
CREATE TABLE IF NOT EXISTS join_asks (
  id TEXT PRIMARY KEY,
  licence INTEGER NOT NULL,
  lead TEXT NOT NULL,
  team TEXT NOT NULL,
  person TEXT NOT NULL,
  key TEXT NOT NULL,
  box TEXT NOT NULL,
  at INTEGER NOT NULL,
  state TEXT NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'accepted', 'refused')),
  sealed TEXT,
  answered_at INTEGER NOT NULL DEFAULT 0,
  colleague INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS join_asks_by_key ON join_asks (key, at);
CREATE INDEX IF NOT EXISTS join_asks_by_lead ON join_asks (licence, lead, state, at);
CREATE TABLE IF NOT EXISTS join_cools (
  licence INTEGER NOT NULL,
  lead TEXT NOT NULL,
  person TEXT NOT NULL,
  until INTEGER NOT NULL,
  PRIMARY KEY (licence, lead, person)
);
CREATE TABLE IF NOT EXISTS person_finds (
  person TEXT NOT NULL,
  keyed TEXT NOT NULL,
  PRIMARY KEY (person, keyed)
);
CREATE INDEX IF NOT EXISTS person_finds_by_keyed ON person_finds (keyed);
