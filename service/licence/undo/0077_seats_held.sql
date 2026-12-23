-- Undoes migrations/0077_seats_held.sql, by hand only, with the worker that reads no count: the count, its triggers and the index go.
DROP TRIGGER IF EXISTS seats_held_in;
DROP TRIGGER IF EXISTS seats_held_out;
DROP TRIGGER IF EXISTS seats_held_moved;
ALTER TABLE licences DROP COLUMN seats_held;
DROP INDEX IF EXISTS team_ties_unstamped;
