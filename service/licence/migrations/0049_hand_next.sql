-- THE HAND-UP'S NEXT DESK (core.mjs moveDoorFor, HAND_NAMED, move/taken): hand_at is when the order's first hand-up desk (hand_desk) was
-- named, 0 where none is; hand_taken is when the new leader's Studio said it took the team's catalog in, 0 until it does; hand_next is the
-- one further member desk named to hand the catalog up where nothing was taken in MOVE_HAND_MINUTES after the first desk's naming, or that
-- desk held no place, NULL until then. From this migration on, '' in hand_desk or hand_next is a place closed with no desk: its desk was
-- erased. An order standing here takes its first desk's naming time from that desk's last handing, which is its naming where it has had
-- no other, and nothing taken in. Its undo, applied by hand only, is service/licence/undo/0049_hand_next.sql.
ALTER TABLE move_orders ADD COLUMN hand_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE move_orders ADD COLUMN hand_next TEXT;
ALTER TABLE move_orders ADD COLUMN hand_taken INTEGER NOT NULL DEFAULT 0;
UPDATE move_orders SET hand_at = COALESCE((SELECT k.handed_at FROM move_desks k WHERE k.id = move_orders.id AND k.desk_key = move_orders.hand_desk), 0)
  WHERE hand_desk IS NOT NULL;
