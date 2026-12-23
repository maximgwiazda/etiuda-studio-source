-- THE UNDO OF migrations/0078_freed_teams.sql, kept outside migrations/ so no deploy applies it; run by hand only. A freed key is then told by the
-- doors alone again; a notice already written is sent as it stands.
DROP TRIGGER IF EXISTS freed_notices_named;
DROP TRIGGER IF EXISTS freed_notices_later;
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
