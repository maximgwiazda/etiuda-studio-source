-- THE UNDO OF migrations/0068_placed_at.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the Worker from
-- before it is deployed again, which reads none of this. A computer taken off a team then comes back only where its leader's Studio admitted its person since.
ALTER TABLE move_kept DROP COLUMN placed_at;
ALTER TABLE admitted_by DROP COLUMN placed_at;
