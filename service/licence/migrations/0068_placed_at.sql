-- WHEN A PERSON WAS LAST PUT ON A TEAM (core.mjs person/list's `placed`): a leader's Studio lets a computer it took off the team back in for being named
-- here only where its person was put on the team after that. admitted_by.placed_at is written, by this service's clock, by whatever puts someone on a team:
-- a Join on an invitation, a leader's confirm, an administrator's order; 0 for every row from before, and for one naming no team. A new leader of the
-- same team leaves it as it was, so move_kept keeps it beside the admission it keeps.
-- Its undo, applied by hand only, is service/licence/undo/0068_placed_at.sql.
ALTER TABLE admitted_by ADD COLUMN placed_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE move_kept ADD COLUMN placed_at INTEGER NOT NULL DEFAULT 0;
