-- A DESK THAT WAS EVER ORDINARY: a desk freed while pooled had its row end a pooled certificate's day and grace after the freeing, though an
-- ordinary certificate issued on the same key before it went pooled runs its full span. One column, 1 where every sign-in the row recorded
-- said pooled (core.mjs takeSeat), so only such a desk's freed row takes the pooled end (deskFreedUntil). 0 on every row before this
-- migration, which gives those desks the ordinary span, as for any desk whose history is not known.
-- Its undo, applied by hand only, is service/licence/undo/0034_pooled_only.sql.
ALTER TABLE desk_keys ADD COLUMN pooled_only INTEGER NOT NULL DEFAULT 0 CHECK (pooled_only IN (0, 1));
