-- THE UNDO OF migrations/0067_invited_moves.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the Worker from
-- before it is deployed again, which reads none of this. An invited move still waiting is then told as an administrator's.
ALTER TABLE move_orders DROP COLUMN invited;
ALTER TABLE people_orders DROP COLUMN invited;
