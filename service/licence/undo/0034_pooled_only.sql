-- THE UNDO OF migrations/0034_pooled_only.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads no such column. It drops the one column, and nothing else.
ALTER TABLE desk_keys DROP COLUMN pooled_only;
