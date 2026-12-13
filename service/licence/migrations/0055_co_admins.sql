-- CO-ADMINISTRATORS, A LICENCE'S OWNERSHIP MOVING AND A PERSON REMOVED FROM IT (core.mjs adminOf, coadmin/add, coadmin/remove,
-- owner/transfer, ownerMoved, person/remove and pendingLapse). Six changes, each on an ordinary licence alone:
--   co_admins        one row per co-administrator: the licence; the person as the service keys them, or, while pending, NULL and the
--                    address keyed as invites keep it (address), cleared when the person signs in with that address vouched; who added
--                    them (added_by, a keyed person, 'erased' after their erasure); when (added_at); and when they became one (became_at,
--                    NULL while pending, so a pending row admits nobody)
--   ownership_moves  one row per move of ownership asked: its kind ('transfer', asked by the owner; 'request', asked by a co-administrator),
--                    from and to whom (keyed persons), when asked, and when it was done, refused or made void (replaced by a later ask, or
--                    its co-administrator removed); at most one stands open per licence
--   admin_proofs     an owner's or co-administrator's sign-in on a Studio key, per licence administered: the key, the licence, the person and
--                    when it was proved, so the gate may admit them on a key with no seat there; it counts no seat and opens nothing a
--                    seat gates
--   licence_exclusions  a person the owner or a co-administrator removed from the licence, with their address keyed as invites keep it:
--                    no admission seats them there, nor does a team leader's Accept, invitation or a Join, until the owner or a
--                    co-administrator adds them again by name or address, which deletes the row
--   admin_lapses     a transfer or a co-administrator's address that lapsed unanswered after PENDING_DAYS: the licence, the person it was
--                    to or the address keyed, and when it lapsed; shown to the owner until dismissed, or for PENDING_DAYS
--   admin_acts.via   'coadmin' beside 'owner' and 'admin'. SQLite widens no CHECK in place, so the table is made again, every row copied
--                    whole, and its two indexes made again.
-- Its undo, applied by hand only, is service/licence/undo/0055_co_admins.sql.
CREATE TABLE IF NOT EXISTS licence_exclusions (
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  address TEXT,
  by TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, person)
);
CREATE INDEX IF NOT EXISTS licence_exclusions_by_person ON licence_exclusions (person);
CREATE INDEX IF NOT EXISTS licence_exclusions_by_address ON licence_exclusions (licence, address);
CREATE TABLE IF NOT EXISTS co_admins (
  licence INTEGER NOT NULL,
  person TEXT,
  address TEXT,
  added_by TEXT NOT NULL,
  added_at INTEGER NOT NULL,
  became_at INTEGER,
  CHECK ((person IS NULL) = (became_at IS NULL) AND (person IS NULL) <> (address IS NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS co_admins_by_person ON co_admins (licence, person);
CREATE UNIQUE INDEX IF NOT EXISTS co_admins_by_address ON co_admins (licence, address);
CREATE INDEX IF NOT EXISTS co_admins_by_who ON co_admins (person);
CREATE INDEX IF NOT EXISTS co_admins_by_pending ON co_admins (address);
CREATE TABLE IF NOT EXISTS ownership_moves (
  id INTEGER PRIMARY KEY,
  licence INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('transfer', 'request')),
  from_person TEXT,
  to_person TEXT,
  asked_at INTEGER NOT NULL,
  done_at INTEGER,
  refused_at INTEGER,
  void_at INTEGER
);
CREATE UNIQUE INDEX IF NOT EXISTS ownership_moves_open ON ownership_moves (licence) WHERE done_at IS NULL AND refused_at IS NULL AND void_at IS NULL;
CREATE INDEX IF NOT EXISTS ownership_moves_by_to ON ownership_moves (to_person);
CREATE TABLE IF NOT EXISTS admin_lapses (
  id INTEGER PRIMARY KEY,
  licence INTEGER NOT NULL,
  person TEXT,
  address TEXT,
  at INTEGER NOT NULL,
  CHECK ((person IS NULL) <> (address IS NULL))
);
CREATE INDEX IF NOT EXISTS admin_lapses_by_licence ON admin_lapses (licence, at);
CREATE INDEX IF NOT EXISTS admin_lapses_by_person ON admin_lapses (person);
CREATE TABLE IF NOT EXISTS admin_proofs (
  lead TEXT NOT NULL,
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  proved_at INTEGER NOT NULL,
  PRIMARY KEY (lead, licence)
);
CREATE INDEX IF NOT EXISTS admin_proofs_by_person ON admin_proofs (person);
CREATE TABLE admin_acts_via (
  id INTEGER PRIMARY KEY,
  licence INTEGER NOT NULL,
  act TEXT NOT NULL,
  actor TEXT NOT NULL,
  via TEXT NOT NULL CHECK (via IN ('owner', 'admin', 'coadmin')),
  whom TEXT,
  team TEXT,
  what TEXT,
  at INTEGER NOT NULL
);
INSERT INTO admin_acts_via (id, licence, act, actor, via, whom, team, what, at) SELECT id, licence, act, actor, via, whom, team, what, at FROM admin_acts;
DROP TABLE admin_acts;
ALTER TABLE admin_acts_via RENAME TO admin_acts;
CREATE INDEX IF NOT EXISTS admin_acts_by_licence ON admin_acts (licence, at);
CREATE INDEX IF NOT EXISTS admin_acts_by_whom ON admin_acts (whom);
