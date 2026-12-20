-- THE UNDO OF migrations/0065_team_names.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the Worker from
-- before it is deployed again, which reads none of this. The names are lost here: each leader's Studio holds its own, and an Administration page names
-- the teams by their leaders again. The labels the migration emptied are not put back.
DROP TRIGGER team_names_team_gone;
DROP TABLE team_names;
