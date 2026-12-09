-- THE MOVE OF THE MEMBERS (core.mjs team/move, team/leader and move/team; signin/desk's move door). move_orders: one row for each order the
-- one authority gate let through that moved anyone: its id (random, handed in the move door), the licence, the team the members leave (its
-- team id, relay team id and relay's address), the person who led it as the service keys them (NULL where nobody stands for it), the team
-- leader they now belong to, that leader's team they join (NULL until that leader's Studio names one it made), the team's name carried over,
-- whether the whole team moved (Change team leader: the team ended), when, and the desk that hands the team's catalog up (the first handed a
-- whole team's move door). move_desks: each desk key of a moved person live on the licence at the order, with its person and when a seated
-- answer first handed it the move door (0 until then), the relay teams it may be on where an order moved its members on before it took the
-- last (froms, a JSON list; NULL for the order's own team alone), and when and how often it was handed. move_persons: each person the
-- order moved, for the new leader's list to name. An order is dropped once every desk of it has been handed the door and MOVE_SAID_DAYS
-- have passed, and whatever stands MOVE_KEEP_DAYS after it (core.mjs purgeRetention). The new leader's erasure ends an order naming no team
-- yet, and keeps one naming a team with that leader's place written "left:" and the team, which no person is keyed as (erase.mjs).
-- team_ends: the team-end notice each ended team's relay has not taken yet, posted and retried as the freed notices are. teams_left: a team
-- whose leader was erased while it still had members (erase.mjs): its relay team and name kept, with no key and no person, so an order can
-- still move its members and end it; it goes once no admission names it, or MOVE_KEEP_DAYS after. teams_ended: each team a whole team's
-- order ended, its doors gone with it, kept with the licence so a former leader's Studio still listing it never sets it again (door/set).
-- Its undo, applied by hand only, is service/licence/undo/0045_moves.sql.
CREATE TABLE IF NOT EXISTS move_orders (
  id TEXT PRIMARY KEY,
  licence INTEGER NOT NULL,
  team TEXT NOT NULL,
  rt TEXT NOT NULL,
  url TEXT NOT NULL,
  from_person TEXT,
  to_person TEXT NOT NULL,
  to_team TEXT,
  label TEXT,
  whole INTEGER NOT NULL CHECK (whole IN (0, 1)),
  at INTEGER NOT NULL,
  hand_desk TEXT
);
CREATE INDEX IF NOT EXISTS move_orders_by_licence ON move_orders (licence, team);
CREATE INDEX IF NOT EXISTS move_orders_by_to ON move_orders (to_person);
CREATE INDEX IF NOT EXISTS move_orders_by_from ON move_orders (from_person);
CREATE TABLE IF NOT EXISTS move_desks (
  id TEXT NOT NULL,
  desk_key TEXT NOT NULL,
  person TEXT NOT NULL,
  taken_at INTEGER NOT NULL DEFAULT 0,
  froms TEXT,
  handed_at INTEGER NOT NULL DEFAULT 0,
  hands INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (id, desk_key)
);
CREATE INDEX IF NOT EXISTS move_desks_by_key ON move_desks (desk_key);
CREATE INDEX IF NOT EXISTS move_desks_by_person ON move_desks (person);
CREATE TABLE IF NOT EXISTS move_persons (
  id TEXT NOT NULL,
  person TEXT NOT NULL,
  PRIMARY KEY (id, person)
);
CREATE INDEX IF NOT EXISTS move_persons_by_person ON move_persons (person);
CREATE TABLE IF NOT EXISTS team_ends (
  rt TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  licence INTEGER NOT NULL,
  team TEXT NOT NULL,
  at INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  next_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS team_ends_by_next ON team_ends (next_at);
CREATE TABLE IF NOT EXISTS teams_left (
  licence INTEGER NOT NULL,
  team TEXT NOT NULL,
  rt TEXT NOT NULL,
  url TEXT NOT NULL,
  label TEXT,
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, team)
);
CREATE TABLE IF NOT EXISTS teams_ended (
  licence INTEGER NOT NULL,
  team TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, team)
);
