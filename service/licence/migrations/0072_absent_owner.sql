-- THE OWNERSHIP ASKED FOR WHERE THE OWNER DOES NOT SIGN IN (core.mjs owner/request, requestMet, requestsSeen and requestMails). ownership_moves
-- keeps the request itself (kind 'request'); three columns say how the owner's email about it went, sent again at night until it is 'sent', the
-- language it is in, and when the owner's days to keep the licence began: at the ask, or when an email late to go went. persons.owner_seen is when the
-- service last judged a sign-in's token of an owner's good, whatever it then answered. ownership_moves_by_from finds a returning owner's requests at their sign-in. owner_notes.kind says what a line tells: 'take', who
-- took an erased owner's licence; to the owner who returned, who had 'asked'; to who asked, that it 'ended'; to the old owner, that the ownership
-- 'passed'; to the new one, that it 'became' theirs; and owner_notes.handle is the line's handle where a refused sign-in told it. Its undo, applied by hand only, is service/licence/undo/0072_absent_owner.sql.
ALTER TABLE ownership_moves ADD COLUMN mail TEXT;
ALTER TABLE ownership_moves ADD COLUMN lang TEXT;
ALTER TABLE ownership_moves ADD COLUMN week_at INTEGER;
ALTER TABLE persons ADD COLUMN owner_seen INTEGER NOT NULL DEFAULT 0;
CREATE INDEX IF NOT EXISTS ownership_moves_by_from ON ownership_moves (from_person);
ALTER TABLE owner_notes ADD COLUMN kind TEXT NOT NULL DEFAULT 'take';
ALTER TABLE owner_notes ADD COLUMN handle TEXT;
CREATE INDEX IF NOT EXISTS owner_notes_by_handle ON owner_notes (handle);
