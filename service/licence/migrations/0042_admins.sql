-- THE ADMINISTRATIVE ACTS (core.mjs adminOf, the one authority gate, and adminAct): one row for each act the gate let through, on the
-- licence it was taken on: the act (its route, with the arm where one route holds several), who acted (actor, the person as the service
-- keys them, never a name or an address), how the gate admitted them (via: 'owner' on an ordinary licence, 'admin' for a directory
-- administrator), whom it touched where that is a person (whom, keyed the same way), the team where the act names one, what else it
-- named where that is no person (an address keyed as invites keep it, an ask's id, a kind or a switch), and when. A refused act writes none. At a person's erasure the
-- rows touching them go and their own acts keep the act, its actor written 'erased' (erase.mjs).
-- Its undo, applied by hand only, is service/licence/undo/0042_admins.sql.
CREATE TABLE IF NOT EXISTS admin_acts (
  id INTEGER PRIMARY KEY,
  licence INTEGER NOT NULL,
  act TEXT NOT NULL,
  actor TEXT NOT NULL,
  via TEXT NOT NULL CHECK (via IN ('owner', 'admin')),
  whom TEXT,
  team TEXT,
  what TEXT,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS admin_acts_by_licence ON admin_acts (licence, at);
CREATE INDEX IF NOT EXISTS admin_acts_by_whom ON admin_acts (whom);
