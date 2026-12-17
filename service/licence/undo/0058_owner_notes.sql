-- THE UNDO OF migrations/0058_owner_notes.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads no such table. It drops the indexes and the table, and nothing else.
DROP INDEX IF EXISTS owner_notes_by_taker;
DROP INDEX IF EXISTS owner_notes_by_person;
DROP INDEX IF EXISTS owner_notes_by_licence;
DROP TABLE IF EXISTS owner_notes;
