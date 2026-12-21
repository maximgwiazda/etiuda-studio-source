-- A MOVE BY A LEADER'S INVITATION (core.mjs joinMoves): someone on a team joins another of the same licence by the invitation of the leader who leads it.
-- It is written as an administrator's move is, by naming the inviting leader and invited 1; 0 for every order from before and every administrator's. The
-- leader of the team left is told the team joined and its leader; the inviting leader is told nothing of the team left, so person/list lists no such row
-- of move_orders. It rests on 0066 alone.
-- Its undo, applied by hand only, is service/licence/undo/0067_invited_moves.sql.
ALTER TABLE people_orders ADD COLUMN invited INTEGER NOT NULL DEFAULT 0 CHECK (invited IN (0, 1));
ALTER TABLE move_orders ADD COLUMN invited INTEGER NOT NULL DEFAULT 0 CHECK (invited IN (0, 1));
