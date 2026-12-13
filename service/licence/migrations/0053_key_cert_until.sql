-- A STUDIO KEY'S OWN CERTIFICATE END (core.mjs bindPerson, followSeat): cert_until on bindings is the end the certificate of this key's own
-- last proof was given, the earlier of PROOF_DAYS after it and its licence's end then, so the check asks this key a fresh proof once its
-- licence runs past that end, whatever the person's other computers proved since. 0 where none is known, which the check reads as unknown.
-- A key whose own last proof is its person's seat's last proof starts at the seat's cert_until, the end that proof was given. seats.cert_until
-- stays, read and written by nothing after this, so the Worker before it still runs over this database.
-- Its undo, applied by hand only, is service/licence/undo/0053_key_cert_until.sql.
ALTER TABLE bindings ADD COLUMN cert_until INTEGER NOT NULL DEFAULT 0;
UPDATE bindings SET cert_until = COALESCE((SELECT s.cert_until FROM seats s WHERE s.person = bindings.person AND s.proved_at = bindings.proved_at), 0)
  WHERE person IS NOT NULL AND proved_at > 0;
