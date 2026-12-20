-- THE LASTING RECORD OF A TEAM (core.mjs door/set, team/end, team/mine, team/take, moveMembers): one row for each team, which outlives its
-- door. team is the team's own id; rt and url its relay team and that relay's address, rt belonging to one team alone, both null for a team
-- that ended before this table; person the leader as the service keys a person, null once erased or where none is known; licence the one it
-- stands on, null where that licence's rows have gone; at when it was first recorded, null for a team recorded here; ended_at when it ended,
-- 0 while it stands. No name, no key and no member is in it.
-- kept marks an order by which a leader took up their own team (team/take): it stands as long as the team it leads to, from_lead and to_lead
-- being the key that led and the key that took it, which choose the Studio each side of it is told to. added marks a desk of its people that
-- held no place when the order was made, written for when it comes back.
-- admin_acts takes one way of acting more, via 'leader': a leader's act on their own team (team/take), with no one it touched.
-- WHICH ROW IS TAKEN where several would be: doors first, the one on a running licence before any other, then the newest set, then by team and
-- key; a door whose team ended on its licence, whose team a whole order took, or whose key names no person is passed over, and its leader's
-- next door/set records it. Then whole orders naming no team, under their former leader; teams with no leader (teams_left); and the ended.
-- Counted before it is applied, read only, the relay teams more than one team names, of which one team alone is recorded:
--   SELECT COUNT(*) AS pairs FROM (SELECT rt FROM (SELECT rt, team FROM doors UNION SELECT rt, team FROM move_orders WHERE whole = 1 AND to_team IS NULL
--   UNION SELECT rt, team FROM teams_left) GROUP BY rt HAVING COUNT(DISTINCT team) > 1);
-- Its undo, applied by hand only, is service/licence/undo/0060_teams.sql.
CREATE TABLE teams (
  team TEXT PRIMARY KEY,
  rt TEXT UNIQUE,
  url TEXT,
  person TEXT,
  licence INTEGER,
  at INTEGER,
  ended_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX teams_by_person ON teams (person) WHERE person IS NOT NULL;
CREATE INDEX teams_by_licence ON teams (licence) WHERE licence IS NOT NULL;
INSERT OR IGNORE INTO teams (team, rt, url, person, licence)
  SELECT d.team, d.rt, d.url, b.person, d.licence FROM doors d JOIN bindings b ON b.lead = d.lead AND b.person IS NOT NULL JOIN licences l ON l.id = d.licence
  WHERE NOT EXISTS (SELECT 1 FROM teams_ended e WHERE e.licence = d.licence AND e.team = d.team)
    AND NOT EXISTS (SELECT 1 FROM move_orders o WHERE o.licence = d.licence AND o.team = d.team AND o.whole = 1)
  ORDER BY (l.refunded = 0 AND COALESCE(l.trial_ends, l.paid_until) > CAST(strftime('%s', 'now') AS INTEGER) * 1000) DESC, d.at DESC, d.team, d.lead;
INSERT OR IGNORE INTO teams (team, rt, url, person, licence)
  SELECT team, rt, url, from_person, licence FROM move_orders WHERE whole = 1 AND to_team IS NULL ORDER BY at DESC, id;
INSERT OR IGNORE INTO teams (team, rt, url, person, licence) SELECT team, rt, url, NULL, licence FROM teams_left ORDER BY at DESC, team;
INSERT OR IGNORE INTO teams (team, rt, url, person, licence, ended_at) SELECT team, NULL, NULL, NULL, licence, at FROM teams_ended ORDER BY at DESC, team;
ALTER TABLE move_orders ADD COLUMN kept INTEGER NOT NULL DEFAULT 0 CHECK (kept IN (0, 1));
ALTER TABLE move_orders ADD COLUMN from_lead TEXT;
ALTER TABLE move_orders ADD COLUMN to_lead TEXT;
ALTER TABLE move_desks ADD COLUMN added INTEGER NOT NULL DEFAULT 0 CHECK (added IN (0, 1));
CREATE INDEX move_orders_kept ON move_orders (licence) WHERE kept = 1;
CREATE TABLE admin_acts_leader (
  id INTEGER PRIMARY KEY,
  licence INTEGER NOT NULL,
  act TEXT NOT NULL,
  actor TEXT NOT NULL,
  via TEXT NOT NULL CHECK (via IN ('owner', 'admin', 'coadmin', 'leader')),
  whom TEXT,
  team TEXT,
  what TEXT,
  at INTEGER NOT NULL
);
INSERT INTO admin_acts_leader (id, licence, act, actor, via, whom, team, what, at) SELECT id, licence, act, actor, via, whom, team, what, at FROM admin_acts;
DROP TABLE admin_acts;
ALTER TABLE admin_acts_leader RENAME TO admin_acts;
CREATE INDEX admin_acts_by_licence ON admin_acts (licence, at);
CREATE INDEX admin_acts_by_whom ON admin_acts (whom);
