-- THE UNDO OF migrations/0054_departures_no_seat.sql, kept outside migrations/ so no deploy applies it; run by hand only, with the Worker from
-- before it deployed again. It makes the table again under the one why, dropping the rows of 'no-seat', and nothing else.
CREATE TABLE departures_one (
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  to_licence INTEGER NOT NULL,
  why TEXT NOT NULL CHECK (why IN ('own-licence')),
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, person)
);
INSERT INTO departures_one (licence, person, to_licence, why, at) SELECT licence, person, to_licence, why, at FROM departures WHERE why = 'own-licence';
DROP INDEX IF EXISTS departures_by_person;
DROP TABLE departures;
ALTER TABLE departures_one RENAME TO departures;
CREATE INDEX IF NOT EXISTS departures_by_person ON departures (person, at);
