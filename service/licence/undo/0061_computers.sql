-- THE UNDO OF migrations/0061_computers.sql, kept outside migrations/ so no deploy applies it; run by hand only, with COMPUTER_KEYS unset and only
-- once the Worker from before it is deployed again, which reads none of this. Each Studio works on under its leader's key alone, as before it, and
-- signs in once more when the migration is applied again. The keys registered stay, each once.
DROP TRIGGER computers_key_gone;
DROP TRIGGER computers_proof_ended;
DROP TABLE computers;
ALTER TABLE desk_keys DROP COLUMN fresh_at;
CREATE TABLE proofs_by_lead (
  lead TEXT NOT NULL,
  proof TEXT NOT NULL,
  PRIMARY KEY (lead, proof)
);
INSERT INTO proofs_by_lead (lead, proof) SELECT DISTINCT lead, proof FROM proofs;
DROP TABLE proofs;
ALTER TABLE proofs_by_lead RENAME TO proofs;
