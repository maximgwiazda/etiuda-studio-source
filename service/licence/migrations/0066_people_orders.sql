-- AN ADMINISTRATOR'S ORDERS ON THE MEMBERS OF ANOTHER LEADER'S TEAM (core.mjs team/people, people/done). people_orders: one row for a person at a
-- team, 'on' to be let in there or 'off' to be taken off, the latest act alone (the unique index); a move is an 'off' and an 'on', each naming the
-- other's id (pair) and team (other). What the service does is done as the row is written; the row waits for the Studio of whoever leads the team,
-- done_at 0 until it says so, why the last reason it gave for not completing it. by is the administrator, 'erased' once erased; quiet marks one a
-- withdrawal left, told to that Studio alone, and 'was' (JSON) what the order changed, null where it cannot be withdrawn; move the move order
-- (move_orders) that hands the person's desks their door. Nothing here says who is on a team: admitted_by does, and an 'on' whose person is no
-- longer on the team, or an 'off' whose person is on it again, says nothing. A lapse is not written: it is read from at.
-- Its undo, applied by hand only, is service/licence/undo/0066_people_orders.sql.
CREATE TABLE people_orders (
  id TEXT PRIMARY KEY,
  licence INTEGER NOT NULL,
  team TEXT NOT NULL,
  person TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('on', 'off')),
  pair TEXT,
  other TEXT,
  by TEXT NOT NULL,
  at INTEGER NOT NULL,
  done_at INTEGER NOT NULL DEFAULT 0,
  quiet INTEGER NOT NULL DEFAULT 0 CHECK (quiet IN (0, 1)),
  why TEXT,
  move TEXT,
  was TEXT
);
CREATE UNIQUE INDEX people_orders_one ON people_orders (team, person);
CREATE INDEX people_orders_by_person ON people_orders (person);
CREATE INDEX people_orders_by_licence ON people_orders (licence, done_at);
