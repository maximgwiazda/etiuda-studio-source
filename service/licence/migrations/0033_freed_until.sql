-- A FREED KEY'S OWN END: freed_desks rows stayed for the whole span a licence's longest certificate runs, so keys whose own certificates had
-- long ended (a pooled desk's runs a day) crowded live ones out of the list a grant carries. One column, the last instant the relay could take
-- a certificate on that key issued before the freeing, written where the service knows it (core.mjs freedPlaces, freedMembers, takeSeat), and
-- the row leaves the list then. 0 on every row before this migration, and where the end is not known, which keeps the span as before.
-- Its undo, applied by hand only, is service/licence/undo/0033_freed_until.sql.
ALTER TABLE freed_desks ADD COLUMN until INTEGER NOT NULL DEFAULT 0;
