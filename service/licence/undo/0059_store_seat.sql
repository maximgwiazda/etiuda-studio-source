-- THE UNDO OF migrations/0059_store_seat.sql, kept outside migrations/ so no deploy applies it; run by hand only, in this order:
--   1. this file: a store the count ended and no relay has taken yet is live again, since the Worker from before it would post its end
--      without asking for a seat;
--   2. that Worker deployed again, which reads neither column;
--   3. undo/0059_store_seat_columns.sql, which drops the two columns. Dropped sooner, the Worker still running refuses every store's grant.
UPDATE stores SET ended_at = 0 WHERE ended_at > 0 AND unseated_at > 0;
