-- THE LAST STEP OF THE UNDO OF migrations/0059_store_seat.sql, kept outside migrations/ so no deploy applies it; run by hand only, after
-- undo/0059_store_seat.sql and after the Worker from before it is deployed again. It drops the two columns, and nothing else.
ALTER TABLE stores DROP COLUMN trial_only;
ALTER TABLE stores DROP COLUMN unseated_at;
