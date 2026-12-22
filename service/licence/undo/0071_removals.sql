-- THE UNDO OF migrations/0071_removals.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the Worker from
-- before it is deployed again, which reads none of this. A removal the service hears of late is then judged by placed_at alone, and is lost with a new leader.
ALTER TABLE move_kept DROP COLUMN came_from;
ALTER TABLE move_kept DROP COLUMN put_at;
ALTER TABLE admitted_by DROP COLUMN came_from;
ALTER TABLE admitted_by DROP COLUMN put_at;
