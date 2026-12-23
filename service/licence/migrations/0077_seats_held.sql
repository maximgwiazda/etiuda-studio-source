-- A licence's row counts its seats seen since they were last freed (seen_at above 0), so the sign-in gate reads no other
-- person's seat while the licence holds no more than are in force. The triggers are the count's only writers.
-- A trigger's writes are counted in D1's `changes`, so a write to seats is read as "some row", never "one row".
ALTER TABLE licences ADD COLUMN seats_held INTEGER NOT NULL DEFAULT 0;
CREATE TRIGGER IF NOT EXISTS seats_held_in AFTER INSERT ON seats WHEN NEW.seen_at > 0
BEGIN UPDATE licences SET seats_held = seats_held + 1 WHERE id = NEW.licence; END;
CREATE TRIGGER IF NOT EXISTS seats_held_out AFTER DELETE ON seats WHEN OLD.seen_at > 0
BEGIN UPDATE licences SET seats_held = seats_held - 1 WHERE id = OLD.licence; END;
CREATE TRIGGER IF NOT EXISTS seats_held_moved AFTER UPDATE OF licence, seen_at ON seats
WHEN OLD.licence <> NEW.licence OR (OLD.seen_at > 0) <> (NEW.seen_at > 0)
BEGIN
  UPDATE licences SET seats_held = seats_held - (OLD.seen_at > 0) WHERE id = OLD.licence;
  UPDATE licences SET seats_held = seats_held + (NEW.seen_at > 0) WHERE id = NEW.licence;
END;
-- Counted once the triggers stand, so a seat taken while this runs is not missed.
UPDATE licences SET seats_held = (SELECT COUNT(*) FROM seats s WHERE s.licence = licences.id AND s.seen_at > 0);
-- The ties not yet stamped ended, which every change to a licence's memberships looks for (tiesEnded).
CREATE INDEX IF NOT EXISTS team_ties_unstamped ON team_ties (licence) WHERE ended < 0;
