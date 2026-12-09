-- THE UNDO OF migrations/0042_admins.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads no such table. It drops the two indexes and the table, and nothing else.
DROP INDEX IF EXISTS admin_acts_by_whom;
DROP INDEX IF EXISTS admin_acts_by_licence;
DROP TABLE IF EXISTS admin_acts;
