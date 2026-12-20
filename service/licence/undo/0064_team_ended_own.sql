-- THE UNDO OF migrations/0064_team_ended_own.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the Worker from
-- before it is deployed again, which reads none of this.
ALTER TABLE teams DROP COLUMN ended_own;
