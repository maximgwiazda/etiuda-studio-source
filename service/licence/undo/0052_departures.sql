-- THE UNDO OF migrations/0052_departures.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from before it
-- deployed again, which reads no such table. It drops the one table and its index, and nothing else.
DROP INDEX IF EXISTS departures_by_person;
DROP TABLE IF EXISTS departures;
