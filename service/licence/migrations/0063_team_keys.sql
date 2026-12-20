-- A TEAM'S KEY, KEPT FOR THE COMPUTERS OF ITS PEOPLE (core.mjs team/key), so one a person signs in on opens the team's catalog at once.
-- team_keys: the key as its leader's Studio last sent it, sealed under KEEP_KEYS and bound to the team, the epoch and rev (keep.mjs); a later
-- list replaces it whole, an older one never. team_key_people: who it may be handed to. team_key_removed: the keys of the computers taken off the
-- team, handed nothing however lately their person signed in. All three go as the team ends or is left on no licence, and a person is struck
-- from a team's list in the act that ends their admission to it, whoever's act that is: the triggers, so that no act has to remember it.
-- Its undo, applied by hand only, is service/licence/undo/0063_team_keys.sql.
CREATE TABLE team_keys (
  team TEXT PRIMARY KEY,
  epoch INTEGER NOT NULL,
  rev INTEGER NOT NULL,
  sealed TEXT NOT NULL,
  sealed_by INTEGER NOT NULL,
  at INTEGER NOT NULL
);
CREATE TABLE team_key_people (
  team TEXT NOT NULL,
  person TEXT NOT NULL,
  PRIMARY KEY (team, person)
);
CREATE INDEX team_key_people_by_person ON team_key_people (person);
CREATE TABLE team_key_removed (
  team TEXT NOT NULL,
  desk_key TEXT NOT NULL,
  PRIMARY KEY (team, desk_key)
);
CREATE TRIGGER team_keys_team_gone AFTER UPDATE OF ended_at, licence ON teams WHEN NEW.ended_at > 0 OR NEW.licence IS NULL
BEGIN DELETE FROM team_key_people WHERE team = NEW.team;
DELETE FROM team_key_removed WHERE team = NEW.team;
DELETE FROM team_keys WHERE team = NEW.team; END;
CREATE TRIGGER team_key_people_gone AFTER DELETE ON admitted_by WHEN OLD.team IS NOT NULL
BEGIN DELETE FROM team_key_people WHERE team = OLD.team AND person = OLD.person
AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.person = OLD.person AND a.team = OLD.team); END;
CREATE TRIGGER team_key_people_moved AFTER UPDATE OF team ON admitted_by WHEN OLD.team IS NOT NULL AND NEW.team IS NOT OLD.team
BEGIN DELETE FROM team_key_people WHERE team = OLD.team AND person = OLD.person
AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.person = OLD.person AND a.team = OLD.team); END;
