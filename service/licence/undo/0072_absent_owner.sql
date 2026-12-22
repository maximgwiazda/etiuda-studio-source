-- THE UNDO OF migrations/0072_absent_owner.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the Worker from
-- before it is deployed again, which knows no request. One still open is made void, or it would hold up a transfer; its lines go with it.
UPDATE ownership_moves SET void_at = asked_at WHERE kind = 'request' AND done_at IS NULL AND refused_at IS NULL AND void_at IS NULL;
DELETE FROM owner_notes WHERE kind <> 'take';
DROP INDEX IF EXISTS owner_notes_by_handle;
ALTER TABLE owner_notes DROP COLUMN handle;
ALTER TABLE owner_notes DROP COLUMN kind;
DROP INDEX IF EXISTS ownership_moves_by_from;
ALTER TABLE persons DROP COLUMN owner_seen;
ALTER TABLE ownership_moves DROP COLUMN week_at;
ALTER TABLE ownership_moves DROP COLUMN lang;
ALTER TABLE ownership_moves DROP COLUMN mail;
