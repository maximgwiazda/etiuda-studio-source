-- THE UNDO OF migrations/0035_team_ties.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads no such table. It drops the six triggers and the table, and nothing else.
DROP TRIGGER IF EXISTS team_ties_admitted;
DROP TRIGGER IF EXISTS team_ties_admitted_lead;
DROP TRIGGER IF EXISTS team_ties_asked;
DROP TRIGGER IF EXISTS team_ties_asked_moved;
DROP TRIGGER IF EXISTS team_ties_admitted_gone;
DROP TRIGGER IF EXISTS team_ties_asked_gone;
DROP INDEX IF EXISTS team_ties_by_lead;
DROP TABLE IF EXISTS team_ties;
