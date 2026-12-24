-- THE UNDO OF migrations/0082_stats_people.sql, kept outside migrations/ so no deploy applies it; run by hand only, and after the service from
-- before it is back, since the newer one reads the column. Each company's choice is lost: applied again, every licence starts at 1.
ALTER TABLE licences DROP COLUMN stats_people;
