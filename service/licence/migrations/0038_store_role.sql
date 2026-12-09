-- A COMPANY STORE FOLLOWS ITS PERSON'S ROLE (core.mjs roleKept, storeEnds): on a licence whose seats follow Entra, role_gone_at is when a
-- token without a seat role was first seen for the store's person on a licence of their tenant, 0 while none has been or since a token
-- bearing one came in; the Worker's schedule ends the store once it is ENTRA_PROOF_DAYS old. Silence alone never sets it. The trigger
-- drops the marks on a licence's stores when it moves off Entra or back, or is refunded or the refund undone, so a mark from before never
-- ends a store after.
-- Its undo, applied by hand only, is service/licence/undo/0038_store_role.sql.
ALTER TABLE stores ADD COLUMN role_gone_at INTEGER NOT NULL DEFAULT 0;
CREATE TRIGGER IF NOT EXISTS stores_mark_licence AFTER UPDATE OF seat_source, refunded ON licences
WHEN OLD.seat_source IS NOT NEW.seat_source OR OLD.refunded IS NOT NEW.refunded
BEGIN UPDATE stores SET role_gone_at = 0 WHERE licence = NEW.id AND role_gone_at > 0; END;
