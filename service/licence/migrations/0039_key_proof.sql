-- A STUDIO KEY'S OWN PROOF (core.mjs bindPerson, followSeat, leadOf): proved_at is when its person last proved themselves on this very key,
-- by a sign-in or a renewal it signed, 0 where an owner's or an administrator's removal ended it; a key unproved on itself past the proof
-- span is asked to sign in, whatever its person does on other computers. platform is the operating system that key's Studio named at
-- that proof, NULL until it names one. Each key bound through a person starts at that person's lead seat's proof, so nobody is asked to
-- sign in on the day this ships. Its undo, applied by hand only, is service/licence/undo/0039_key_proof.sql.
-- Applied straight before the Worker that reads proved_at is deployed: a key the Worker before it binds meanwhile starts at 0, which this
-- Worker reads as ended. Once it is live, run this once by hand, MIGRATED_MS the moment this file ran and WORKER_MS the moment that Worker
-- went live, both in epoch milliseconds:
--   UPDATE bindings SET proved_at = COALESCE((SELECT s.proved_at FROM seats s WHERE s.kind = 'lead' AND s.person = bindings.person
--     AND s.licence = bindings.licence AND s.proved_at < WORKER_MS), 0) WHERE proved_at = 0 AND person IS NOT NULL AND bound_at >= MIGRATED_MS
-- It gives a proof only to a key bound in that gap, and only a seat proof made before this Worker was live, so by the Worker before
-- it, which ends no key. A key this Worker ended stays ended: its removal zeroed the seat's proof, and any sign-in since is after WORKER_MS.
ALTER TABLE bindings ADD COLUMN proved_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE bindings ADD COLUMN platform TEXT CHECK (platform IN ('windows', 'mac', 'linux'));
UPDATE bindings SET proved_at = COALESCE((SELECT s.proved_at FROM seats s WHERE s.kind = 'lead' AND s.person = bindings.person), 0) WHERE person IS NOT NULL;
