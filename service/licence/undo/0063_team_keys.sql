-- THE UNDO OF migrations/0063_team_keys.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the Worker from
-- before it is deployed again, which reads none of this. Each team's key stays with its members' computers and its leader's; a new computer
-- of a member waits for the leader's Studio again.
DROP TRIGGER team_key_people_moved;
DROP TRIGGER team_key_people_gone;
DROP TRIGGER team_keys_team_gone;
DROP TABLE team_key_removed;
DROP TABLE team_key_people;
DROP TABLE team_keys;
