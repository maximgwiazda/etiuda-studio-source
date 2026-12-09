-- THE UNDO OF migrations/0046_move_kept.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from before it
-- deployed again, which reads no such table. It drops the one table and its indexes, and nothing else.
DROP INDEX IF EXISTS move_kept_by_id;
DROP INDEX IF EXISTS move_kept_by_person;
DROP INDEX IF EXISTS move_kept_by_lead;
DROP TABLE IF EXISTS move_kept;
