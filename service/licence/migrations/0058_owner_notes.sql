-- A LICENCE'S OWNERSHIP TAKEN AFTER ITS OWNER'S ERASURE (core.mjs owner/take, seatListExtras and lapse/dismiss). One change:
--   owner_notes  one row per co-administrator told that another took the ownership of a licence whose owner was erased: the licence, the
--                co-administrator told (person), who took it (taker), both keyed as the service keys persons, and when. Shown to that
--                co-administrator alone until they close it, or for PENDING_DAYS; gone at either person's erasure and with the licence's
--                rows at retention.
-- Its undo, applied by hand only, is service/licence/undo/0058_owner_notes.sql.
CREATE TABLE IF NOT EXISTS owner_notes (
  id INTEGER PRIMARY KEY,
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  taker TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS owner_notes_by_licence ON owner_notes (licence, person);
CREATE INDEX IF NOT EXISTS owner_notes_by_person ON owner_notes (person);
CREATE INDEX IF NOT EXISTS owner_notes_by_taker ON owner_notes (taker);
