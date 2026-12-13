-- A TRIAL'S PERSON LEFT WITHOUT A SEAT WHEN ITS OWNER PAID (attach.mjs step 5; core.mjs leftOf, person/list's `left`, the desk's and Studio's
-- "trial-full"): departures takes a second why, 'no-seat', for a person seated on the owner's trial whom the paid licence had no seat for. Its
-- licence is the trial, to_licence the paid licence, which admits them by name and seats them at a sign-in once a seat is free. SQLite changes
-- no CHECK in place, so the table is made again under the new rule and every row copied whole.
-- Its undo, applied by hand only, is service/licence/undo/0054_departures_no_seat.sql.
CREATE TABLE departures_two (
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  to_licence INTEGER NOT NULL,
  why TEXT NOT NULL CHECK (why IN ('own-licence', 'no-seat')),
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, person)
);
INSERT INTO departures_two (licence, person, to_licence, why, at) SELECT licence, person, to_licence, why, at FROM departures;
DROP INDEX IF EXISTS departures_by_person;
DROP TABLE departures;
ALTER TABLE departures_two RENAME TO departures;
CREATE INDEX IF NOT EXISTS departures_by_person ON departures (person, at);
