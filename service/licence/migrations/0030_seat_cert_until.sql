-- WHERE A SEAT'S LAST CERTIFICATE ENDS: a lead who buys during the trial, or whose yearly payment renews, holds a certificate cut short at
-- the trial's end or the old paid date, and the quiet check asked for a fresh proof only 25 days after the last one, so Studio stopped
-- in between. One column on seats, the end the certificate of the seat's last proof was given (the earlier of PROOF_DAYS after it and
-- its licence's end then), so the check answers proof "due" where the licence now runs past a certificate that end cut short (core.mjs
-- followSeat). 0 on every row before this migration, which the check reads as unknown and answers as before.
-- Its undo, applied by hand only, is service/licence/undo/0030_seat_cert_until.sql.
ALTER TABLE seats ADD COLUMN cert_until INTEGER NOT NULL DEFAULT 0;
