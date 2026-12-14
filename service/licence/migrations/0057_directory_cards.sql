-- THE ADMINISTRATOR'S CARD, KEPT ON THE KEY THAT SIGNED IT (core.mjs licence/admin and directoryOf). One change:
--   directory_cards  one row per Studio key whose person licence/admin last answered as the administrator of a licence whose seats follow
--                    Entra: the key, the licence, the person as the service keys them, and when the card last proved the role. While it
--                    is within ENTRA_PROOF_DAYS and the key is bound to nothing, that key reads the licence's seats and teams; a card
--                    refused "no-role" ends it. Gone at the person's erasure, past ENTRA_PROOF_DAYS and with the licence's rows at retention.
-- Its undo, applied by hand only, is service/licence/undo/0057_directory_cards.sql.
CREATE TABLE IF NOT EXISTS directory_cards (
  lead TEXT PRIMARY KEY,
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  proved_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS directory_cards_by_person ON directory_cards (person);
CREATE INDEX IF NOT EXISTS directory_cards_by_licence ON directory_cards (licence);
