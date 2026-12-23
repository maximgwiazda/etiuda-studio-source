-- SOMEONE WHO LEFT A TEAM THEMSELVES (core.mjs team/leave): people_orders.left_at, when they left by the word of their own desk, on the row that takes them
-- off it, which names them as who asked; 0 on every other row. The team leader's Studio is told that they left and when.
-- Its undo, applied by hand only, is service/licence/undo/0076_left_teams.sql.
ALTER TABLE people_orders ADD COLUMN left_at INTEGER NOT NULL DEFAULT 0;
