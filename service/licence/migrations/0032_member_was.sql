-- THE MEMBER KEY A STUDIO REPLACED: member_keys kept the end of the replaced key's certificate (was_until) but not the key, so a lead freed
-- or removed could not have it named freed to the relay while that certificate still ran. One column, the replaced key, written when a
-- sign-in changes the standing key (core.mjs memberCertificate) and read where a lead's place ends (freedMembers). NULL on every row before
-- this migration, which names nothing more than before.
-- Its undo, applied by hand only, is service/licence/undo/0032_member_was.sql.
ALTER TABLE member_keys ADD COLUMN was_member TEXT;
