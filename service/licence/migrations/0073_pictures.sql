-- A PERSON'S PICTURE (core.mjs person/picture, person/pictures): three columns on persons, NULL on every row kept before this, and a trigger that
-- empties them as soon as neither a name nor an address is kept of the person, so erasure and the purge of the names take it at once. The
-- picture is a JPEG 96 by 96 of at most 8 KB in base64, with the SHA-256 of its bytes and the time the provider was looked at, which a
-- removal keeps. Its undo, applied by hand only, is
-- service/licence/undo/0073_pictures.sql.
ALTER TABLE persons ADD COLUMN picture TEXT CHECK (length(picture) <= 10924);
ALTER TABLE persons ADD COLUMN picture_hash TEXT;
ALTER TABLE persons ADD COLUMN picture_at INTEGER;
CREATE TRIGGER persons_picture_goes AFTER UPDATE OF name, address ON persons WHEN NEW.name IS NULL AND NEW.address IS NULL AND (NEW.picture IS NOT NULL OR NEW.picture_at IS NOT NULL)
BEGIN UPDATE persons SET picture = NULL, picture_hash = NULL, picture_at = NULL WHERE person = NEW.person; END;
