-- THE KEYS OF A PERSON'S COPIES, KEPT WITH THEIR ACCOUNT (core.mjs store/keys), so a new computer of theirs opens them by signing in.
-- stores.kind: 'own' the person's synced copy, 'company' the one tied to a licence, 'lead' a team leader's signing key, teams and books of people,
-- which only Etiuda Studio is handed the keys of. One of a kind replaces that kind alone.
-- store_keys: one row for each person and kind, and for a company copy each licence. sealed is the keys under the Worker secret KEEP_KEYS, of the
-- version sealed_by, bound to the person, kind, licence and rev (keep.mjs). rt is the store's relay team. rev counts every change of the row, its end
-- included; an ended row keeps no key and says only that its person ended that copy. unseated_at is the daily run that first saw the person without
-- a seat, 0 while they hold one, and what the row's own end counts from (core.mjs storeEnds), since a licence's row may be gone by then.
-- store_key_uses: each handing-out of a 'lead' row's keys, by the computer's own key and the time.
-- Its undo, applied by hand only, is service/licence/undo/0062_store_keys.sql.
ALTER TABLE stores ADD COLUMN kind TEXT NOT NULL DEFAULT 'own' CHECK (kind IN ('own', 'company', 'lead'));
UPDATE stores SET kind = 'company' WHERE licence IS NOT NULL;
CREATE TABLE store_keys (
  person TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('own', 'company', 'lead')),
  licence INTEGER CHECK ((kind = 'company') = (licence IS NOT NULL)),
  rt TEXT NOT NULL,
  rev INTEGER NOT NULL,
  sealed TEXT NOT NULL,
  sealed_by INTEGER NOT NULL,
  at INTEGER NOT NULL,
  ended_at INTEGER NOT NULL DEFAULT 0,
  unseated_at INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX store_keys_one ON store_keys (person, kind, IFNULL(licence, 0));
CREATE TABLE store_key_uses (
  person TEXT NOT NULL,
  computer TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX store_key_uses_by_person ON store_key_uses (person, at);
