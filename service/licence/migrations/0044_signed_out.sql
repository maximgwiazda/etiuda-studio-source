-- SIGN OUT EVERYWHERE (core.mjs signOutEverywhere): out_at is when an owner or a directory administrator signed the person out on a desk
-- this row holds, 0 where nobody has. A renewal from a desk signed out at or after its person's last sign-in on it is answered "signin",
-- so the desk asks a fresh sign-in, which writes a later signed_at; the person's seat keeps its proof and its place meanwhile. Its undo,
-- applied by hand only, is service/licence/undo/0044_signed_out.sql.
ALTER TABLE person_desks ADD COLUMN out_at INTEGER NOT NULL DEFAULT 0;
