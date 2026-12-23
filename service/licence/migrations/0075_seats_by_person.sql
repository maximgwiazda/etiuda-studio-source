-- A LICENCE'S SEATS IN THEIR PEOPLE'S ORDER (core.mjs seatPage): a page of seat/list reads its own rows from this index, not every seat of the licence.
-- Its undo, applied by hand only, is service/licence/undo/0075_seats_by_person.sql.
CREATE INDEX IF NOT EXISTS seats_by_licence_person ON seats (licence, person);
