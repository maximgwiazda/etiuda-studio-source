-- THE UNDO OF migrations/0049_hand_next.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from before it
-- deployed again, which reads no such columns and no closed place. It drops the three columns, and a first hand-up place closed ('') is
-- opened again (NULL), as that Worker's erasure left it; every other first hand-up desk stands.
UPDATE move_orders SET hand_desk = NULL WHERE hand_desk = '';
ALTER TABLE move_orders DROP COLUMN hand_taken;
ALTER TABLE move_orders DROP COLUMN hand_next;
ALTER TABLE move_orders DROP COLUMN hand_at;
