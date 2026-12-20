-- THE UNDO OF migrations/0060_teams.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the Worker from
-- before it is deployed again, which reads none of this: run sooner, the Worker still running refuses every door, move and list of teams.
-- The record goes with its table. A team ended since stays ended on its licence (teams_ended), a team whose leader signed out is found again
-- at their next door/set, admin_acts keeps its rows and its wider check, which an older Worker writes within, and an order by which a leader took up their own team stands on as any order, to its sixtieth day.
DROP INDEX move_orders_kept;
ALTER TABLE move_desks DROP COLUMN added;
ALTER TABLE move_orders DROP COLUMN to_lead;
ALTER TABLE move_orders DROP COLUMN from_lead;
ALTER TABLE move_orders DROP COLUMN kept;
DROP TABLE teams;
