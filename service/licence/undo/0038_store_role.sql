-- THE UNDO OF migrations/0038_store_role.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads no such column. It drops the trigger and the one column, and nothing else.
DROP TRIGGER IF EXISTS stores_mark_licence;
ALTER TABLE stores DROP COLUMN role_gone_at;
