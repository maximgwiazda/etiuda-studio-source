-- THE UNDO OF migrations/0037_managed_joining.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads no such column. It drops the three indexes and the two columns, and nothing else.
DROP INDEX IF EXISTS invites_by_person;
ALTER TABLE invites DROP COLUMN person;
DROP INDEX IF EXISTS invites_by_lead;
DROP INDEX IF EXISTS admitted_by_lead;
ALTER TABLE persons DROP COLUMN roles;
