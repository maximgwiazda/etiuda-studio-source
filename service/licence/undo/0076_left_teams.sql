-- THE UNDO OF migrations/0076_left_teams.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the Worker from before
-- it is deployed again. Someone who left is still off the team; their leader is told that they were taken off, by their own name.
ALTER TABLE people_orders DROP COLUMN left_at;
