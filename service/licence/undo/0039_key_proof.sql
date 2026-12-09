-- THE UNDO OF migrations/0039_key_proof.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads no such column. It drops the two columns, and nothing else.
ALTER TABLE bindings DROP COLUMN platform;
ALTER TABLE bindings DROP COLUMN proved_at;
