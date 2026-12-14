-- THE UNDO OF migrations/0056_coadmin_revokes.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads no such table. It drops the index and the table, and nothing else.
DROP INDEX IF EXISTS coadmin_revokes_by_person;
DROP TABLE IF EXISTS coadmin_revokes;
