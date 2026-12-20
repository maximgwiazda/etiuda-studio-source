-- A STORE IS KEPT WHILE ITS PERSON'S SEAT IS HELD (core.mjs storeEnds): unseated_at is the daily run that first saw the store's person without
-- a seat, 0 while they hold one, and what its end counts from; on an ended row it says the count ended it, 0 where its person did.
-- trial_only is 1 where the store was made on a trial's seat and no paid one has been held since. An existing store starts with no count and
-- as one whose person has held a paid seat, so none ends sooner than one made today. The moments a role's loss was seen (role_gone_at) go: the
-- seat that loss freed is what counts now, and a Worker from before this one, deployed again, ends nothing by them.
-- Its undo, applied by hand only and in the order it gives, is service/licence/undo/0059_store_seat.sql, then 0059_store_seat_columns.sql.
ALTER TABLE stores ADD COLUMN unseated_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE stores ADD COLUMN trial_only INTEGER NOT NULL DEFAULT 0;
UPDATE stores SET role_gone_at = 0 WHERE role_gone_at > 0;
