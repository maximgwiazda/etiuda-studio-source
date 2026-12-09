-- THE TEAMS A FREED KEY MAY STILL KNOCK ON: each lead a person was tied to on a licence, by an admission (admitted_by) or a press to join
-- (asks), kept after that row goes, so a desk removed from a team, or moved to another, is still named freed in the grant of the lead whose
-- team it may still be enrolled on (core.mjs freedLoose). Written by the triggers below, so every writer of either table records it. `ended`
-- is 0 while an admission or an open or offered ask stands, -1 once neither does (the triggers cannot read the service's clock), then the
-- instant the service next read it (core.mjs tiesEnded) or the nightly purge ran; a grant reads an ended tie for the longest an ordinary
-- certificate runs, and the relay's margin, after that end. Gone with the licence, at the person's erasure, once ended longer ago than that,
-- and once no key of the person on the licence is placed or named freed (core.mjs purgeRetention). Every admission and open or offered ask
-- kept before this migration is copied in as standing. A person withdrawn or moved before this migration runs has no tie to that lead, so
-- for one certificate span around the deploy their live freed key may be named only in the owner's grant, or in none.
-- Its undo, applied by hand only, is service/licence/undo/0035_team_ties.sql.
CREATE TABLE IF NOT EXISTS team_ties (
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  lead TEXT NOT NULL,
  ended INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (licence, person, lead)
);
CREATE INDEX IF NOT EXISTS team_ties_by_lead ON team_ties (licence, lead);
INSERT OR IGNORE INTO team_ties (licence, person, lead) SELECT licence, person, lead FROM admitted_by;
INSERT OR IGNORE INTO team_ties (licence, person, lead) SELECT licence, person, lead FROM asks WHERE state IN ('open', 'offered');
CREATE TRIGGER IF NOT EXISTS team_ties_admitted AFTER INSERT ON admitted_by
BEGIN INSERT INTO team_ties (licence, person, lead) VALUES (NEW.licence, NEW.person, NEW.lead) ON CONFLICT (licence, person, lead) DO UPDATE SET ended = 0; END;
CREATE TRIGGER IF NOT EXISTS team_ties_admitted_lead AFTER UPDATE OF lead ON admitted_by
BEGIN INSERT INTO team_ties (licence, person, lead) VALUES (NEW.licence, NEW.person, NEW.lead) ON CONFLICT (licence, person, lead) DO UPDATE SET ended = 0;
UPDATE team_ties SET ended = -1 WHERE licence = OLD.licence AND person = OLD.person AND lead = OLD.lead AND ended = 0 AND OLD.lead <> NEW.lead
AND NOT EXISTS (SELECT 1 FROM asks s WHERE s.licence = OLD.licence AND s.person = OLD.person AND s.lead = OLD.lead AND s.state IN ('open', 'offered')); END;
CREATE TRIGGER IF NOT EXISTS team_ties_admitted_gone AFTER DELETE ON admitted_by
BEGIN UPDATE team_ties SET ended = -1 WHERE licence = OLD.licence AND person = OLD.person AND lead = OLD.lead AND ended = 0
AND NOT EXISTS (SELECT 1 FROM asks s WHERE s.licence = OLD.licence AND s.person = OLD.person AND s.lead = OLD.lead AND s.state IN ('open', 'offered')); END;
CREATE TRIGGER IF NOT EXISTS team_ties_asked AFTER INSERT ON asks WHEN NEW.state IN ('open', 'offered')
BEGIN INSERT INTO team_ties (licence, person, lead) VALUES (NEW.licence, NEW.person, NEW.lead) ON CONFLICT (licence, person, lead) DO UPDATE SET ended = 0; END;
CREATE TRIGGER IF NOT EXISTS team_ties_asked_moved AFTER UPDATE OF lead, state ON asks
BEGIN INSERT INTO team_ties (licence, person, lead) SELECT NEW.licence, NEW.person, NEW.lead WHERE NEW.state IN ('open', 'offered') ON CONFLICT (licence, person, lead) DO UPDATE SET ended = 0;
UPDATE team_ties SET ended = -1 WHERE licence = OLD.licence AND person = OLD.person AND lead = OLD.lead AND ended = 0 AND (OLD.lead <> NEW.lead OR NEW.state NOT IN ('open', 'offered'))
AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = OLD.licence AND a.person = OLD.person AND a.lead = OLD.lead)
AND NOT EXISTS (SELECT 1 FROM asks s WHERE s.licence = OLD.licence AND s.person = OLD.person AND s.lead = OLD.lead AND s.state IN ('open', 'offered')); END;
CREATE TRIGGER IF NOT EXISTS team_ties_asked_gone AFTER DELETE ON asks
BEGIN UPDATE team_ties SET ended = -1 WHERE licence = OLD.licence AND person = OLD.person AND lead = OLD.lead AND ended = 0
AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = OLD.licence AND a.person = OLD.person AND a.lead = OLD.lead)
AND NOT EXISTS (SELECT 1 FROM asks s WHERE s.licence = OLD.licence AND s.person = OLD.person AND s.lead = OLD.lead AND s.state IN ('open', 'offered')); END;
