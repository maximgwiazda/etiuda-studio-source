-- THE UNDO OF migrations/0062_store_keys.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the Worker from
-- before it is deployed again, which reads none of this. The keys kept with each account go with their table and come back from no backup that
-- KEEP_KEYS does not open: a computer that holds a copy's keys keeps them, and a new one is handed none.
DROP TABLE store_key_uses;
DROP TABLE store_keys;
ALTER TABLE stores DROP COLUMN kind;
