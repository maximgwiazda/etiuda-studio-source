-- THE UNDO OF migrations/0053_key_cert_until.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads no such column. It drops the one column, and nothing else.
ALTER TABLE bindings DROP COLUMN cert_until;
