-- WHETHER A TEAM'S OWN LEADER ENDED IT (core.mjs team/end, team/mine): 1 where their press did, 0 where a whole order took its members to
-- another team or leader, and for every team that ended before this, whose record cannot say which. The order's own row goes after some weeks, so
-- it is written on the team. It rests on 0060 alone.
-- Its undo, applied by hand only, is service/licence/undo/0064_team_ended_own.sql.
ALTER TABLE teams ADD COLUMN ended_own INTEGER NOT NULL DEFAULT 0 CHECK (ended_own IN (0, 1));
