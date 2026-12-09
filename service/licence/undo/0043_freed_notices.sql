-- THE UNDO OF migrations/0043_freed_notices.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads no such table. It drops the two triggers, the index and the table, and nothing else.
DROP TRIGGER IF EXISTS freed_notices_later;
DROP TRIGGER IF EXISTS freed_notices_named;
DROP INDEX IF EXISTS freed_notices_by_next;
DROP TABLE IF EXISTS freed_notices;
