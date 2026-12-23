-- A TEAM LEADER REMOVED, AND GIVEN THE ROLE BACK (attach.mjs REMOVED_LEAD, core.mjs leadGivenBack). freed_notices.removed is the instant an
-- administrator took the role or the licence from the key's person, or the person left; back, the instant they led the team again, after that or a
-- sign-out; 0 on every other freeing, the triggers' rows and the rows from before this among them. The notice carries the later of the two to the relay, which refuses a removed
-- leader's key for as long as it leads the team, where any other freed key's name lapses, and lifts that at the role given back. A row that holds
-- either waits for its relay past the span the others do.
-- team_leads holds every public key a team's door was set under, since its relay is led by one of them, so a key signed out of long ago is named too:
-- the last of the two instants told for it, their leading it again written below 0, and when any other freeing, a sign-out among them, last named it,
-- answered by a word later than it. teams.removed is the last word on the leader, and teams.moved is 1 where that word
-- is that they went to another licence (freed_notices.moved), whom nobody removed: they take the team up again once nothing holds it there. All go with an erasure.
-- Its undo, applied by hand only, is service/licence/undo/0081_removed_leads.sql.
ALTER TABLE freed_notices ADD COLUMN removed INTEGER NOT NULL DEFAULT 0;
ALTER TABLE freed_notices ADD COLUMN back INTEGER NOT NULL DEFAULT 0;
ALTER TABLE freed_notices ADD COLUMN moved INTEGER NOT NULL DEFAULT 0;
ALTER TABLE teams ADD COLUMN removed INTEGER NOT NULL DEFAULT 0;
ALTER TABLE teams ADD COLUMN moved INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS team_leads (
  rt TEXT NOT NULL,
  lead TEXT NOT NULL,
  at INTEGER NOT NULL,
  removed INTEGER NOT NULL DEFAULT 0,
  named INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (rt, lead)
);
CREATE INDEX IF NOT EXISTS team_leads_by_lead ON team_leads (lead);
INSERT OR IGNORE INTO team_leads (rt, lead, at) SELECT t.rt, d.lead, d.at FROM doors d JOIN teams t ON t.team = d.team AND t.rt = d.rt WHERE t.ended_at = 0;
-- When a key its team was set under was last named by a freeing that is no removal (team_leads.named); that key alone.
CREATE TRIGGER IF NOT EXISTS freed_notices_lead AFTER INSERT ON freed_notices WHEN NEW.removed = 0 AND NEW.back = 0
BEGIN UPDATE team_leads SET named = MAX(named, NEW.at) WHERE rt = NEW.rt AND lead = NEW.desk_key; END;
CREATE TRIGGER IF NOT EXISTS freed_notices_lead_later AFTER UPDATE OF at ON freed_notices WHEN NEW.at > OLD.at AND NEW.removed = OLD.removed AND NEW.back = OLD.back
BEGIN UPDATE team_leads SET named = MAX(named, NEW.at) WHERE rt = NEW.rt AND lead = NEW.desk_key; END;
-- The last word on each key, and on the team's leader (teams.removed), kept as it is queued; a key another person is signed in on says nothing of the leader.
-- Where no door put a key of the team on record, the ones its leader is told removed on are (at 0), so each is told back too.
CREATE TRIGGER IF NOT EXISTS freed_notices_marked AFTER INSERT ON freed_notices WHEN NEW.removed > 0 OR NEW.back > 0
BEGIN INSERT INTO team_leads (rt, lead, at) SELECT NEW.rt, NEW.desk_key, 0 WHERE NEW.removed > 0
AND NOT EXISTS (SELECT 1 FROM team_leads l WHERE l.rt = NEW.rt AND (l.at > 0 OR l.lead = NEW.desk_key));
UPDATE team_leads SET removed = CASE WHEN NEW.back >= NEW.removed THEN -NEW.back ELSE NEW.removed END WHERE rt = NEW.rt AND lead = NEW.desk_key AND MAX(NEW.removed, NEW.back) >= ABS(removed);
UPDATE teams SET removed = CASE WHEN NEW.back >= NEW.removed THEN -NEW.back ELSE NEW.removed END, moved = NEW.moved WHERE rt = NEW.rt AND MAX(NEW.removed, NEW.back) >= ABS(removed)
AND NOT EXISTS (SELECT 1 FROM bindings b WHERE b.lead = NEW.desk_key AND b.person IS NOT NULL AND b.person IS NOT teams.person); END;
CREATE TRIGGER IF NOT EXISTS freed_notices_remarked AFTER UPDATE OF removed, back ON freed_notices WHEN NEW.removed > OLD.removed OR NEW.back > OLD.back
BEGIN INSERT INTO team_leads (rt, lead, at) SELECT NEW.rt, NEW.desk_key, 0 WHERE NEW.removed > 0
AND NOT EXISTS (SELECT 1 FROM team_leads l WHERE l.rt = NEW.rt AND (l.at > 0 OR l.lead = NEW.desk_key));
UPDATE team_leads SET removed = CASE WHEN NEW.back >= NEW.removed THEN -NEW.back ELSE NEW.removed END WHERE rt = NEW.rt AND lead = NEW.desk_key AND MAX(NEW.removed, NEW.back) >= ABS(removed);
UPDATE teams SET removed = CASE WHEN NEW.back >= NEW.removed THEN -NEW.back ELSE NEW.removed END, moved = NEW.moved WHERE rt = NEW.rt AND MAX(NEW.removed, NEW.back) >= ABS(removed)
AND NOT EXISTS (SELECT 1 FROM bindings b WHERE b.lead = NEW.desk_key AND b.person IS NOT NULL AND b.person IS NOT teams.person); END;
-- A removal no relay has taken is tried again as its leader's key goes to another licence: a grant of that one posted there first would clear it.
CREATE TRIGGER IF NOT EXISTS bindings_told_first AFTER UPDATE OF licence ON bindings WHEN NEW.licence <> OLD.licence
BEGIN UPDATE freed_notices SET next_at = 0 WHERE removed > back AND rt IN (SELECT rt FROM teams WHERE person = NEW.person); END;
