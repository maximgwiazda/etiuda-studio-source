-- THE UNDO OF migrations/0081_removed_leads.sql, kept outside migrations/ so no deploy applies it; run by hand only, and after the service from before
-- it is back, since the newer one writes the columns. A removal no relay has taken yet is then told as any freeing; one taken stands at its relay, and
-- a role given back since is no longer told there.
DROP TRIGGER IF EXISTS freed_notices_marked;
DROP TRIGGER IF EXISTS freed_notices_remarked;
DROP TRIGGER IF EXISTS freed_notices_lead;
DROP TRIGGER IF EXISTS bindings_told_first;
DROP TRIGGER IF EXISTS freed_notices_lead_later;
ALTER TABLE freed_notices DROP COLUMN removed;
ALTER TABLE freed_notices DROP COLUMN back;
ALTER TABLE freed_notices DROP COLUMN moved;
ALTER TABLE teams DROP COLUMN removed;
ALTER TABLE teams DROP COLUMN moved;
DROP TABLE IF EXISTS team_leads;
