-- THE INVITATION BY EMAIL (core.mjs inviteMail, mail.mjs). On each invitation: `mail`, "sent" or why not ("held", "listed", "off",
-- "limit", "failed", "unsure"), NULL where none was tried, and `mail_at`, when; nothing of the address. On a licence: mail_domains, the owner's other
-- domains an invitation may go to, comma-joined, NULL for none. mail_counts holds one UTC day's sends by team, licence and
-- address (the address as its keyed hash), gone once that day is over. It rests on 0068 alone.
-- Its undo, applied by hand only, is service/licence/undo/0069_invite_mail.sql.
ALTER TABLE invites ADD COLUMN mail TEXT CHECK (mail IN ('sent', 'held', 'listed', 'off', 'limit', 'failed', 'unsure'));
ALTER TABLE invites ADD COLUMN mail_at INTEGER NOT NULL DEFAULT 0;
ALTER TABLE licences ADD COLUMN mail_domains TEXT;
CREATE TABLE IF NOT EXISTS mail_counts (
  bucket TEXT NOT NULL,
  day INTEGER NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (bucket, day)
);
