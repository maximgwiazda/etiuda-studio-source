-- AN ADMISSION THAT FELL TO THE OWNER STAYS THE ORDER'S ONLY WHILE IT STANDS (core.mjs unnamed, restoreMoved): when the new leader of an
-- order nobody took is unnamed, the admission it leaves the owner is marked on the order's kept row ('fell', and the team it stands on).
-- Once that very row of the owner's goes, or its team or lead is written, by any route, it is no longer the row the unnaming left: the
-- mark's claim ends, and putting the order back leaves the person as that later act did, even where the owner makes the same row again.
-- Its undo, applied by hand only, is service/licence/undo/0047_move_kept_fell.sql.
CREATE TRIGGER IF NOT EXISTS move_kept_fell_gone AFTER DELETE ON admitted_by
BEGIN UPDATE move_kept SET data = json_remove(data, '$.fell') WHERE kind = 'admit' AND person = OLD.person AND json_extract(data, '$.fell') = 1
AND json_extract(data, '$.team') IS OLD.team AND EXISTS (SELECT 1 FROM move_orders o JOIN licences l ON l.id = o.licence WHERE o.id = move_kept.id
AND o.licence = OLD.licence AND l.owner = OLD.lead); END;
CREATE TRIGGER IF NOT EXISTS move_kept_fell_moved AFTER UPDATE OF lead, team ON admitted_by
BEGIN UPDATE move_kept SET data = json_remove(data, '$.fell') WHERE kind = 'admit' AND person = OLD.person AND json_extract(data, '$.fell') = 1
AND json_extract(data, '$.team') IS OLD.team AND EXISTS (SELECT 1 FROM move_orders o JOIN licences l ON l.id = o.licence WHERE o.id = move_kept.id
AND o.licence = OLD.licence AND l.owner = OLD.lead); END;
