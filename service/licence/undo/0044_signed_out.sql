-- THE UNDO OF migrations/0044_signed_out.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads no such column. It drops the one column, and nothing else.
ALTER TABLE person_desks DROP COLUMN out_at;
