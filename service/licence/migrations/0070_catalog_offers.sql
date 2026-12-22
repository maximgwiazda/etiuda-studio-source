-- A CATALOG OFFERED TO A TEAM LED BY SOMEBODY ELSE (core.mjs catalog/offers, catalog/offer, catalog/answer, catalog/stop). One row an offer: `id`, the
-- permission's own id once the team's leader has signed it; `author` the Studio key that publishes it, `author_person` whose key it is, kept past the
-- key's release so that their erasure finds the row, and `box` that Studio's X25519 public; `sealed` the
-- catalog's name under KEEP_KEYS; `via`, "author" or "admin", who offered it, and `offered_by` that administrator, whose name the author is told; `accepted_at` 0 while the leader has not answered; `ended_at` and
-- `ended_by` once it is over: by the author, an administrator, the team's leader ("declined" before it was accepted), the author's key freed ("key"), the author a team leader no more ("role")
-- or the team's leader changed ("team"). It says who may write what; the relay and the desks take only the leader's signed permission.
-- author_ends holds each accepted offer that ended until the team's relay takes the notice of it, as team_ends does for a team. The triggers end an
-- offer whatever act freed the key or changed the leader, so no act has to remember it. It rests on 0043 and 0060.
-- Its undo, applied by hand only, is service/licence/undo/0070_catalog_offers.sql.
CREATE TABLE IF NOT EXISTS catalog_offers (
  id TEXT PRIMARY KEY,
  licence INTEGER NOT NULL,
  catalog TEXT NOT NULL,
  sealed TEXT NOT NULL,
  sealed_by INTEGER NOT NULL,
  author TEXT NOT NULL,
  author_person TEXT NOT NULL,
  box TEXT NOT NULL,
  team TEXT NOT NULL,
  via TEXT NOT NULL CHECK (via IN ('author', 'admin')),
  offered_by TEXT,
  at INTEGER NOT NULL,
  accepted_at INTEGER NOT NULL DEFAULT 0,
  ended_at INTEGER NOT NULL DEFAULT 0,
  ended_by TEXT CHECK (ended_by IN ('author', 'admin', 'leader', 'declined', 'key', 'role', 'team'))
);
CREATE UNIQUE INDEX IF NOT EXISTS catalog_offers_one ON catalog_offers (team, catalog) WHERE ended_at = 0;
CREATE INDEX IF NOT EXISTS catalog_offers_by_author ON catalog_offers (author);
CREATE INDEX IF NOT EXISTS catalog_offers_by_licence ON catalog_offers (licence);
CREATE TABLE IF NOT EXISTS author_ends (
  id TEXT PRIMARY KEY,
  rt TEXT NOT NULL,
  url TEXT NOT NULL,
  licence INTEGER NOT NULL,
  at INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  next_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS author_ends_by_next ON author_ends (next_at);
CREATE TRIGGER IF NOT EXISTS catalog_offers_over AFTER UPDATE OF ended_at ON catalog_offers WHEN OLD.ended_at = 0 AND NEW.ended_at > 0 AND NEW.accepted_at > 0
BEGIN INSERT OR REPLACE INTO author_ends (id, rt, url, licence, at) SELECT NEW.id, t.rt, t.url, NEW.licence, NEW.ended_at FROM teams t WHERE t.team = NEW.team AND t.rt IS NOT NULL AND t.url IS NOT NULL; END;
CREATE TRIGGER IF NOT EXISTS catalog_offers_key AFTER INSERT ON freed_desks
BEGIN UPDATE catalog_offers SET ended_at = NEW.at, ended_by = 'key' WHERE author = NEW.desk_key AND ended_at = 0; END;
CREATE TRIGGER IF NOT EXISTS catalog_offers_key_later AFTER UPDATE OF at ON freed_desks WHEN NEW.at > OLD.at
BEGIN UPDATE catalog_offers SET ended_at = NEW.at, ended_by = 'key' WHERE author = NEW.desk_key AND ended_at = 0; END;
CREATE TRIGGER IF NOT EXISTS catalog_offers_unbound AFTER DELETE ON bindings
BEGIN UPDATE catalog_offers SET ended_at = MAX(at, accepted_at, CAST(strftime('%s', 'now') AS INTEGER) * 1000), ended_by = 'key' WHERE author = OLD.lead AND ended_at = 0; END;
-- An author who leads no more on that licence: taken off its team leaders, or, where its seats follow Entra, signed in without the role.
CREATE TRIGGER IF NOT EXISTS catalog_offers_role AFTER DELETE ON lead_names WHEN EXISTS (SELECT 1 FROM licences l WHERE l.id = OLD.licence AND l.seat_source = 'admit' AND l.owner IS NOT OLD.person)
BEGIN UPDATE catalog_offers SET ended_at = MAX(at, accepted_at, CAST(strftime('%s', 'now') AS INTEGER) * 1000), ended_by = 'role' WHERE licence = OLD.licence AND author_person = OLD.person AND ended_at = 0; END;
CREATE TRIGGER IF NOT EXISTS catalog_offers_role_entra AFTER UPDATE OF roles ON persons WHEN (IFNULL(OLD.roles, 0) & 2) = 2 AND (IFNULL(NEW.roles, 0) & 2) = 0
BEGIN UPDATE catalog_offers SET ended_at = MAX(at, accepted_at, CAST(strftime('%s', 'now') AS INTEGER) * 1000), ended_by = 'role' WHERE author_person = NEW.person AND ended_at = 0
  AND licence IN (SELECT id FROM licences WHERE seat_source = 'entra'); END;
CREATE TRIGGER IF NOT EXISTS catalog_offers_team AFTER UPDATE OF person, ended_at ON teams WHEN NEW.person IS NOT OLD.person OR (NEW.ended_at > 0 AND OLD.ended_at = 0)
BEGIN UPDATE catalog_offers SET ended_at = MAX(at, accepted_at, CAST(strftime('%s', 'now') AS INTEGER) * 1000), ended_by = 'team' WHERE team = NEW.team AND ended_at = 0; END;
