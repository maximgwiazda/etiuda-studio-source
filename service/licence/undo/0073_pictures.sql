-- THE UNDO OF migrations/0073_pictures.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the Worker from
-- before it is deployed again, which reads none of this. Every picture kept is deleted with the columns.
DROP TRIGGER persons_picture_goes;
ALTER TABLE persons DROP COLUMN picture_at;
ALTER TABLE persons DROP COLUMN picture_hash;
ALTER TABLE persons DROP COLUMN picture;
