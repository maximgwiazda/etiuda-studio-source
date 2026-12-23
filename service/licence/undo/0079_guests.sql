-- Undoes migrations/0079_guests.sql, by hand only, with the worker that reads no guest: the mark goes, and guests are seated as members again.
ALTER TABLE persons DROP COLUMN guest;
