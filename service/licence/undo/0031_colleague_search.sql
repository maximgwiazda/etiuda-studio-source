-- THE UNDO OF migrations/0031_colleague_search.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker
-- from before it deployed again, which reads neither table nor columns. It drops person_terms and the two search columns on persons.

DROP TABLE IF EXISTS person_terms;
ALTER TABLE persons DROP COLUMN search_address;
ALTER TABLE persons DROP COLUMN search_name;
