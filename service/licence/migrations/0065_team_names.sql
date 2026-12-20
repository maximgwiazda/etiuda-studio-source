-- A TEAM'S NAME, KEPT SEALED AND IN ONE PLACE (core.mjs team/key, teamNames). team_names: the name as the team's leader last gave it, sealed under
-- KEEP_KEYS and bound to its team (keep.mjs); no row where none is given, and what reads the team then names it by its leader. It goes as the team
-- ends or is left on no licence: the trigger, so that no act has to remember it. The label columns, which held a name in plain, are emptied here and
-- filled by nothing since, so no door, order or record keeps a copy that outlives the team.
-- Its undo, applied by hand only, is service/licence/undo/0065_team_names.sql.
CREATE TABLE team_names (
  team TEXT PRIMARY KEY,
  sealed TEXT NOT NULL,
  sealed_by INTEGER NOT NULL,
  at INTEGER NOT NULL
);
CREATE TRIGGER team_names_team_gone AFTER UPDATE OF ended_at, licence ON teams WHEN NEW.ended_at > 0 OR NEW.licence IS NULL
BEGIN DELETE FROM team_names WHERE team = NEW.team; END;
UPDATE doors SET label = NULL WHERE label IS NOT NULL;
UPDATE teams_left SET label = NULL WHERE label IS NOT NULL;
UPDATE move_orders SET label = NULL WHERE label IS NOT NULL;
UPDATE move_ended SET label = NULL WHERE label IS NOT NULL;
UPDATE move_kept SET data = json_remove(data, '$.label') WHERE kind = 'door' AND json_type(data, '$.label') IS NOT NULL;
