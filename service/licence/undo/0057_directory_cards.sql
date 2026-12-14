-- THE UNDO OF migrations/0057_directory_cards.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again, which reads no such table. It drops the indexes and the table, and nothing else.
DROP INDEX IF EXISTS directory_cards_by_licence;
DROP INDEX IF EXISTS directory_cards_by_person;
DROP TABLE IF EXISTS directory_cards;
