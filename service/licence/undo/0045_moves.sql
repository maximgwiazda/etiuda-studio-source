-- THE UNDO OF migrations/0045_moves.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from before it
-- deployed again, which reads no such table. It drops the six tables and their indexes, and nothing else.
DROP INDEX IF EXISTS move_orders_by_licence;
DROP INDEX IF EXISTS move_orders_by_to;
DROP INDEX IF EXISTS move_orders_by_from;
DROP INDEX IF EXISTS move_desks_by_key;
DROP INDEX IF EXISTS move_desks_by_person;
DROP INDEX IF EXISTS move_persons_by_person;
DROP INDEX IF EXISTS team_ends_by_next;
DROP TABLE IF EXISTS move_orders;
DROP TABLE IF EXISTS move_desks;
DROP TABLE IF EXISTS move_persons;
DROP TABLE IF EXISTS team_ends;
DROP TABLE IF EXISTS teams_left;
DROP TABLE IF EXISTS teams_ended;
