-- THE UNDO OF migrations/0047_move_kept_fell.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again. It drops the two triggers, and nothing else.
DROP TRIGGER IF EXISTS move_kept_fell_moved;
DROP TRIGGER IF EXISTS move_kept_fell_gone;
