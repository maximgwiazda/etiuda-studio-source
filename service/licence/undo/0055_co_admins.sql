-- THE UNDO OF migrations/0055_co_admins.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads none of the five tables. It drops their indexes and the tables. admin_acts keeps its wider CHECK:
-- the Worker from before writes only 'owner' and 'admin', which it takes, and narrowing it again would drop the co-administrators' acts
-- from the record. Nothing else changes.
DROP INDEX IF EXISTS licence_exclusions_by_address;
DROP INDEX IF EXISTS licence_exclusions_by_person;
DROP TABLE IF EXISTS licence_exclusions;
DROP INDEX IF EXISTS admin_lapses_by_person;
DROP INDEX IF EXISTS admin_lapses_by_licence;
DROP TABLE IF EXISTS admin_lapses;
DROP INDEX IF EXISTS admin_proofs_by_person;
DROP TABLE IF EXISTS admin_proofs;
DROP INDEX IF EXISTS ownership_moves_by_to;
DROP INDEX IF EXISTS ownership_moves_open;
DROP TABLE IF EXISTS ownership_moves;
DROP INDEX IF EXISTS co_admins_by_pending;
DROP INDEX IF EXISTS co_admins_by_who;
DROP INDEX IF EXISTS co_admins_by_address;
DROP INDEX IF EXISTS co_admins_by_person;
DROP TABLE IF EXISTS co_admins;
