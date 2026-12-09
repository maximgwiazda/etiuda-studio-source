-- WHAT AN ORDER NOBODY TOOK CHANGED, KEPT SO IT CAN BE PUT BACK (core.mjs moveMembers, restoreMoved): while an order names no team its new
-- leader has not acted, so the administrator may order the team back to its former leader, or the order may run out of time, and either ends
-- it with its members exactly where they were. move_kept holds, per order, each row the order changed as it stood before: an admission of a
-- moved person ('admit': person, lead, team), a whole team's invitation ('invite': its person, lead, team, and its address and time in data),
-- a whole team's door ('door': the lead key, team, and rt, url, key_id, box, at and label in data), and an earlier order's desk row the order
-- replaced ('desk': person, and that row in data). An order moved on from one nobody took takes over that order's rows for whom it moves.
-- Rows go once their order names a team, is put back or goes (purgeRetention); an erased person's go or name nobody (erase.mjs).
-- Its undo, applied by hand only, is service/licence/undo/0046_move_kept.sql.
CREATE TABLE IF NOT EXISTS move_kept (
  id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('admit', 'invite', 'door', 'desk')),
  person TEXT,
  lead TEXT,
  team TEXT,
  data TEXT
);
CREATE INDEX IF NOT EXISTS move_kept_by_id ON move_kept (id);
CREATE INDEX IF NOT EXISTS move_kept_by_person ON move_kept (person);
CREATE INDEX IF NOT EXISTS move_kept_by_lead ON move_kept (lead);
