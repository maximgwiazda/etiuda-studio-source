-- A KEY OF EACH COMPUTER'S OWN (core.mjs computerNo, keys/list, keys/end, freshWithin): one row for each Studio computer, by the public half of a
-- key made on it and kept there. lead is the leader's key it last used, which may be the same on all of one person's computers. platform is the
-- operating system it named. fresh_at is its last sign-in in the browser, written by that alone; proved_at its last sign-in or renewal, 0 where a
-- removal or a sign-out everywhere ended it; cert_until the end that proof's certificate was given; seen_at its last quiet check; ended_at when it
-- was signed out or released, 0 while it stands. An ended row stays a while and never stands again. No name and no address is in it.
-- A row is made only by a sign-in in the browser, so a database from before starts with none, and each Studio has one from its next sign-in.
-- The two triggers hold what ends a leader's key to its computers: its proof ended ends theirs, and its binding gone takes their rows.
-- desk_keys.fresh_at is the same instant for a desk, 0 where none is known.
-- proofs is made again with the computer that registered each key, '' for a Studio that names none, so one computer's check replaces its own alone.
-- Its undo, applied by hand only, is service/licence/undo/0061_computers.sql.
CREATE TABLE computers (
  key TEXT PRIMARY KEY,
  person TEXT NOT NULL,
  lead TEXT NOT NULL,
  platform TEXT CHECK (platform IN ('windows', 'mac', 'linux')),
  fresh_at INTEGER NOT NULL DEFAULT 0,
  proved_at INTEGER NOT NULL DEFAULT 0,
  cert_until INTEGER NOT NULL DEFAULT 0,
  seen_at INTEGER NOT NULL,
  ended_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX computers_by_person ON computers (person);
CREATE INDEX computers_by_lead ON computers (lead);
CREATE TRIGGER computers_proof_ended AFTER UPDATE OF proved_at ON bindings WHEN NEW.proved_at = 0 AND OLD.proved_at > 0
BEGIN UPDATE computers SET proved_at = 0, fresh_at = 0 WHERE lead = OLD.lead; END;
CREATE TRIGGER computers_key_gone AFTER DELETE ON bindings
BEGIN DELETE FROM computers WHERE lead = OLD.lead AND ended_at = 0; END;
ALTER TABLE desk_keys ADD COLUMN fresh_at INTEGER NOT NULL DEFAULT 0;
CREATE TABLE proofs_by_computer (
  lead TEXT NOT NULL,
  proof TEXT NOT NULL,
  computer TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (lead, proof, computer)
);
INSERT INTO proofs_by_computer (lead, proof) SELECT lead, proof FROM proofs;
DROP TABLE proofs;
ALTER TABLE proofs_by_computer RENAME TO proofs;
