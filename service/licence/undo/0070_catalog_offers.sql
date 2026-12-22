-- THE UNDO OF migrations/0070_catalog_offers.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the Worker from
-- before it is deployed again, which reads none of this. Every offer is forgotten; a permission a team's leader signed stands at its relay until that
-- leader's Studio withdraws it.
DROP TRIGGER catalog_offers_team;
DROP TRIGGER catalog_offers_role_entra;
DROP TRIGGER catalog_offers_role;
DROP TRIGGER catalog_offers_unbound;
DROP TRIGGER catalog_offers_key_later;
DROP TRIGGER catalog_offers_key;
DROP TRIGGER catalog_offers_over;
DROP TABLE author_ends;
DROP TABLE catalog_offers;
