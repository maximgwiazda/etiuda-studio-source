-- THE SERVICE'S FREED NOTICE TO THE RELAY (core.mjs freedNotices): each freed key once per relay team a door on its licence names, kept
-- until that team's relay takes a notice naming it. The triggers write a row whenever freed_desks names a key, or names it from a later
-- instant, for each door on that licence at that instant whose team the key may be on (its relay team, its relay's address and the lead
-- key whose grant scopes it): the key's own doors; those of its person, of a lead its person is tied to (team_ties) and of the owner; and
-- every door for a key of no known person, a door whose key is bound to no person, or a desk no lead admitted where the seats follow
-- Entra. A door deleted in the same batch is still told. The service tells each team only the keys that lead key's grant would name.
-- Its undo, applied by hand only, is service/licence/undo/0043_freed_notices.sql.
CREATE TABLE IF NOT EXISTS freed_notices (
  rt TEXT NOT NULL,
  url TEXT NOT NULL,
  lead TEXT NOT NULL,
  licence INTEGER NOT NULL,
  desk_key TEXT NOT NULL,
  at INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  next_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (rt, desk_key)
);
CREATE INDEX IF NOT EXISTS freed_notices_by_next ON freed_notices (next_at);
CREATE TRIGGER IF NOT EXISTS freed_notices_named AFTER INSERT ON freed_desks
BEGIN INSERT INTO freed_notices (rt, url, lead, licence, desk_key, at) SELECT d.rt, d.url, d.lead, d.licence, NEW.desk_key, NEW.at FROM doors d JOIN licences l ON l.id = d.licence LEFT JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence
WHERE d.licence = NEW.licence AND (d.lead = NEW.desk_key OR b.person IS NULL OR b.person = l.owner OR NOT EXISTS (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL UNION SELECT person FROM member_keys WHERE member = NEW.desk_key OR was_member = NEW.desk_key)
OR b.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL UNION SELECT person FROM member_keys WHERE member = NEW.desk_key OR was_member = NEW.desk_key)
OR EXISTS (SELECT 1 FROM team_ties t WHERE t.licence = NEW.licence AND t.lead = b.person AND t.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL UNION SELECT person FROM member_keys WHERE member = NEW.desk_key OR was_member = NEW.desk_key))
OR (l.seat_source = 'entra' AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = NEW.licence AND a.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL UNION SELECT person FROM member_keys WHERE member = NEW.desk_key OR was_member = NEW.desk_key))))
ON CONFLICT (rt, desk_key) DO UPDATE SET at = MAX(at, excluded.at), url = excluded.url, lead = excluded.lead, licence = excluded.licence, tries = 0, next_at = 0; END;
CREATE TRIGGER IF NOT EXISTS freed_notices_later AFTER UPDATE OF at ON freed_desks WHEN NEW.at > OLD.at
BEGIN INSERT INTO freed_notices (rt, url, lead, licence, desk_key, at) SELECT d.rt, d.url, d.lead, d.licence, NEW.desk_key, NEW.at FROM doors d JOIN licences l ON l.id = d.licence LEFT JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence
WHERE d.licence = NEW.licence AND (d.lead = NEW.desk_key OR b.person IS NULL OR b.person = l.owner OR NOT EXISTS (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL UNION SELECT person FROM member_keys WHERE member = NEW.desk_key OR was_member = NEW.desk_key)
OR b.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL UNION SELECT person FROM member_keys WHERE member = NEW.desk_key OR was_member = NEW.desk_key)
OR EXISTS (SELECT 1 FROM team_ties t WHERE t.licence = NEW.licence AND t.lead = b.person AND t.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL UNION SELECT person FROM member_keys WHERE member = NEW.desk_key OR was_member = NEW.desk_key))
OR (l.seat_source = 'entra' AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = NEW.licence AND a.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL UNION SELECT person FROM member_keys WHERE member = NEW.desk_key OR was_member = NEW.desk_key))))
ON CONFLICT (rt, desk_key) DO UPDATE SET at = MAX(at, excluded.at), url = excluded.url, lead = excluded.lead, licence = excluded.licence, tries = 0, next_at = 0; END;
