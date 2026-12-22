-- A REMOVAL THE SERVICE HEARS OF LATE (core.mjs person/withdraw). admitted_by.put_at is when the act that put someone there was made, by this service's
-- clock: an invitation's making and not its Join, a leader's Accept, an administrator's order, an admission by name; a new leader of the team leaves it as
-- it was. A removal takes off only whom no later act put back. admitted_by.came_from is a JSON list with one entry for each whole team's change of leader
-- that carried the row, [the leader it left, that team, when the person was put on it, when it changed, 1 where the new leader had admitted them already,
-- when the act that put them on the team was made], by which the word of the leader it left still finds the person. move_kept keeps both beside the admission it keeps. Its undo, applied by hand only, is
-- service/licence/undo/0071_removals.sql.
ALTER TABLE admitted_by ADD COLUMN put_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE admitted_by ADD COLUMN came_from TEXT;
ALTER TABLE move_kept ADD COLUMN put_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE move_kept ADD COLUMN came_from TEXT;
UPDATE admitted_by SET put_at = placed_at;
UPDATE move_kept SET put_at = placed_at;
