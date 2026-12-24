-- WHOSE FIGURES TEAM LEADERS SEE, the company's choice (core.mjs licence/set): 1 the whole team and each person, where every licence starts,
-- 0 the whole team only. Its undo, applied by hand only, is service/licence/undo/0082_stats_people.sql.
ALTER TABLE licences ADD COLUMN stats_people INTEGER NOT NULL DEFAULT 1 CHECK (stats_people IN (0, 1));
