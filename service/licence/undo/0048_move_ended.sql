-- THE UNDO OF migrations/0048_move_ended.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from before it
-- deployed again, which reads no such table. It drops the one table and its index, and nothing else.
DROP INDEX IF EXISTS move_ended_by_licence;
DROP TABLE IF EXISTS move_ended;
