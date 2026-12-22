-- AN INVITATION A TEAM LEADER TURNED DOWN (core.mjs invite/decline): invites.declined_at, when the person it is to declined it, 0 where they have not. A
-- declined one is kept until its days end, for its leader's list to say so; it is taken by nobody, stops no other leader's invitation to that
-- address, and inviting again sets it back to 0.
-- AND THE STUDIO'S MEMBER KEYS GO (0024_member_keys.sql, 0032_member_was.sql): no Studio joins another leader's team any more, so none names a key of
-- its own at a sign-in and the service certifies none. The table goes with its index, and the two triggers that name a freed key to the relay teams it
-- could knock on (0043_freed_notices.sql), which read it, are made again without it.
-- Its undo, applied by hand only, is service/licence/undo/0074_declined_invites.sql.
ALTER TABLE invites ADD COLUMN declined_at INTEGER NOT NULL DEFAULT 0;
DROP TRIGGER IF EXISTS freed_notices_named;
DROP TRIGGER IF EXISTS freed_notices_later;
DROP INDEX IF EXISTS member_keys_by_person;
DROP TABLE IF EXISTS member_keys;
CREATE TRIGGER IF NOT EXISTS freed_notices_named AFTER INSERT ON freed_desks
BEGIN INSERT INTO freed_notices (rt, url, lead, licence, desk_key, at) SELECT d.rt, d.url, d.lead, d.licence, NEW.desk_key, NEW.at FROM doors d JOIN licences l ON l.id = d.licence LEFT JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence
WHERE d.licence = NEW.licence AND (d.lead = NEW.desk_key OR b.person IS NULL OR b.person = l.owner OR NOT EXISTS (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL)
OR b.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL)
OR EXISTS (SELECT 1 FROM team_ties t WHERE t.licence = NEW.licence AND t.lead = b.person AND t.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL))
OR (l.seat_source = 'entra' AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = NEW.licence AND a.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL))))
ON CONFLICT (rt, desk_key) DO UPDATE SET at = MAX(at, excluded.at), url = excluded.url, lead = excluded.lead, licence = excluded.licence, tries = 0, next_at = 0; END;
CREATE TRIGGER IF NOT EXISTS freed_notices_later AFTER UPDATE OF at ON freed_desks WHEN NEW.at > OLD.at
BEGIN INSERT INTO freed_notices (rt, url, lead, licence, desk_key, at) SELECT d.rt, d.url, d.lead, d.licence, NEW.desk_key, NEW.at FROM doors d JOIN licences l ON l.id = d.licence LEFT JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence
WHERE d.licence = NEW.licence AND (d.lead = NEW.desk_key OR b.person IS NULL OR b.person = l.owner OR NOT EXISTS (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL)
OR b.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL)
OR EXISTS (SELECT 1 FROM team_ties t WHERE t.licence = NEW.licence AND t.lead = b.person AND t.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL))
OR (l.seat_source = 'entra' AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = NEW.licence AND a.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL))))
ON CONFLICT (rt, desk_key) DO UPDATE SET at = MAX(at, excluded.at), url = excluded.url, lead = excluded.lead, licence = excluded.licence, tries = 0, next_at = 0; END;
