-- ONE KIND OF SEAT (core.mjs takeSeat, LEADS): a person holds one seat, which opens both the desk and Studio, and leading a team is a role
-- the owner or an administrator gives (lead_names), never a seat bought. What the split kept is folded here:
--   licences.seats   the desk seats plus the lead seats, less one for each person who held both, proved, on that licence; a desk-only
--                    licence keeps its desk seats. lead_seats and desk_only stay, unread (schema.sql marks them dead).
--   pay_subs.seats   the subscription's whole count, lead seats included; its lead_seats column goes.
--   lead_names       every person holding a proved lead seat on a licence seated by admission, where that seat is the one kept below and
--                    they do not own the licence (the owner leads from the start), is written a team leader, so nobody loses leading.
--   persons.roles    a person holding a proved lead seat on a licence whose seats follow Entra keeps Etiuda.Lead's bit, which the role reads there.
--   seats            one row per person, keyed by the person: the row seen latest (a lead row before a desk row seen at the same instant),
--                    with the earliest seating and earliest positive proof among the person's rows on that licence, the latest certificate end,
--                    the lead row's code or else the person's own. A person's row on another licence goes: the licence they were seen on
--                    latest wins.
--   removals         one per licence and person, the latest, and none where the person's kept seat there is proved.
--   seat_stays       one per licence and person, the earliest choice.
--   asks             an ask is for a seat; its kind goes.
-- lead_invites and lead_candidates go: a leader is made from the people seated, by no address and no press. join_asks, join_cools and
-- person_finds go with the routes that alone read them (a Studio's request to join a team, and the colleague search by address).
-- The first statement fails on a database this migration has already changed, so a second run changes nothing.
-- Its undo, applied by hand only, is service/licence/undo/0050_one_seat.sql.
ALTER TABLE asks DROP COLUMN kind;

UPDATE licences SET seats = MAX(1, seats + (CASE WHEN desk_only = 1 THEN 0 ELSE lead_seats END)
  - (SELECT COUNT(*) FROM seats d JOIN seats l ON l.person = d.person AND l.licence = d.licence AND l.kind = 'lead' AND l.proved_at > 0
     WHERE d.kind = 'desk' AND d.proved_at > 0 AND d.licence = licences.id));

UPDATE pay_subs SET seats = seats + lead_seats;
ALTER TABLE pay_subs DROP COLUMN lead_seats;

CREATE TABLE seats_kept AS SELECT person, licence, kind FROM (SELECT person, licence, kind,
  ROW_NUMBER() OVER (PARTITION BY person ORDER BY seen_at DESC, (kind = 'lead') DESC) AS n FROM seats) WHERE n = 1;

INSERT INTO lead_names (licence, person, named_by, at)
  SELECT s.licence, s.person, 'migration', s.seated_at FROM seats s JOIN licences l ON l.id = s.licence
  JOIN seats_kept k ON k.person = s.person AND k.licence = s.licence
  WHERE s.kind = 'lead' AND s.proved_at > 0 AND l.seat_source = 'admit' AND l.owner IS NOT s.person
  ON CONFLICT (licence, person) DO NOTHING;

UPDATE persons SET roles = IFNULL(roles, 0) | 2 WHERE person IN (SELECT s.person FROM seats s JOIN licences l ON l.id = s.licence
  JOIN seats_kept k ON k.person = s.person AND k.licence = s.licence WHERE s.kind = 'lead' AND s.proved_at > 0 AND l.seat_source = 'entra');

CREATE TABLE seats_one (
  person TEXT PRIMARY KEY,
  licence INTEGER NOT NULL REFERENCES licences (id),
  provider TEXT NOT NULL,
  org TEXT NOT NULL,
  tid TEXT,
  oid TEXT,
  seated_at INTEGER NOT NULL,
  seen_at INTEGER NOT NULL,
  proved_at INTEGER NOT NULL DEFAULT 0,
  code TEXT,
  cert_until INTEGER NOT NULL DEFAULT 0
);
INSERT INTO seats_one (person, licence, provider, org, tid, oid, seated_at, seen_at, proved_at, code, cert_until)
  SELECT s.person, s.licence, s.provider, s.org, s.tid, s.oid,
    (SELECT MIN(o.seated_at) FROM seats o WHERE o.person = s.person AND o.licence = s.licence),
    s.seen_at,
    COALESCE((SELECT MIN(o.proved_at) FROM seats o WHERE o.person = s.person AND o.licence = s.licence AND o.proved_at > 0), 0),
    COALESCE((SELECT o.code FROM seats o WHERE o.person = s.person AND o.kind = 'lead' AND o.code IS NOT NULL),
      (SELECT p.code FROM persons p WHERE p.person = s.person)),
    (SELECT MAX(o.cert_until) FROM seats o WHERE o.person = s.person AND o.licence = s.licence)
  FROM seats s JOIN seats_kept k ON k.person = s.person AND k.licence = s.licence AND k.kind = s.kind;
DROP TABLE seats_kept;
DROP TABLE seats;
ALTER TABLE seats_one RENAME TO seats;
CREATE INDEX IF NOT EXISTS seats_by_licence ON seats (licence, seen_at);
CREATE UNIQUE INDEX IF NOT EXISTS seats_one_code ON seats (code) WHERE code IS NOT NULL;

CREATE TABLE removals_one (
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, person)
);
INSERT INTO removals_one (licence, person, at) SELECT r.licence, r.person, MAX(r.at) FROM removals r
  WHERE NOT EXISTS (SELECT 1 FROM seats s WHERE s.person = r.person AND s.licence = r.licence AND s.proved_at > 0) GROUP BY r.licence, r.person;
DROP TABLE removals;
ALTER TABLE removals_one RENAME TO removals;
CREATE INDEX IF NOT EXISTS removals_by_at ON removals (at);

CREATE TABLE seat_stays_one (
  licence INTEGER NOT NULL REFERENCES licences (id),
  person TEXT NOT NULL,
  at INTEGER NOT NULL,
  by TEXT NOT NULL,
  PRIMARY KEY (licence, person)
);
INSERT INTO seat_stays_one (licence, person, at, by) SELECT licence, person, MIN(at), by FROM seat_stays GROUP BY licence, person;
DROP TABLE seat_stays;
ALTER TABLE seat_stays_one RENAME TO seat_stays;
CREATE INDEX IF NOT EXISTS seat_stays_by_licence ON seat_stays (licence, at);

DROP INDEX IF EXISTS lead_candidates_by_person;
DROP TABLE lead_candidates;
DROP INDEX IF EXISTS lead_invites_by_address;
DROP TABLE lead_invites;
DROP INDEX IF EXISTS join_asks_by_lead;
DROP INDEX IF EXISTS join_asks_by_key;
DROP TABLE join_asks;
DROP TABLE join_cools;
DROP INDEX IF EXISTS person_finds_by_keyed;
DROP TABLE person_finds;
