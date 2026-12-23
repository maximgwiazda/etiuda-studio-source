-- Undoes migrations/0075_seats_by_person.sql, by hand only: the index goes, and no row changes.
DROP INDEX IF EXISTS seats_by_licence_person;
