-- AN ORDER NOBODY TOOK THAT ENDED WITHOUT EFFECT (core.mjs restoreMoved, movesEnded): put back by the administrator ('back') or run out of
-- time ('lapse'), the order's own row goes, so its end is kept here for both leaders' lists and the owner's: the team, its former and new
-- leaders, the team's name, whether the whole team was ordered, and whether the former leader still led it as it ended. A row goes
-- MOVE_KEEP_DAYS after the end (purgeRetention) or with its licence; an erased person is named by none (erase.mjs).
-- Its undo, applied by hand only, is service/licence/undo/0048_move_ended.sql.
CREATE TABLE IF NOT EXISTS move_ended (
  id TEXT PRIMARY KEY,
  licence INTEGER NOT NULL,
  team TEXT NOT NULL,
  from_person TEXT,
  to_person TEXT,
  label TEXT,
  whole INTEGER NOT NULL,
  how TEXT NOT NULL CHECK (how IN ('back', 'lapse')),
  leads INTEGER NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS move_ended_by_licence ON move_ended (licence, at);
