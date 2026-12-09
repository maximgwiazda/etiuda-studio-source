-- THE UNDO OF migrations/0041_join_requests.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads no such table. It drops the three indexes and the three tables, and nothing else.
DROP INDEX IF EXISTS person_finds_by_keyed;
DROP TABLE IF EXISTS person_finds;
DROP TABLE IF EXISTS join_cools;
DROP INDEX IF EXISTS join_asks_by_lead;
DROP INDEX IF EXISTS join_asks_by_key;
DROP TABLE IF EXISTS join_asks;
