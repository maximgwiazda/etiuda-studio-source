-- THE UNDO OF migrations/0069_invite_mail.sql, kept outside migrations/ so no deploy applies it; run by hand only, and only once the
-- Worker from before it is deployed again, which reads none of this. Invitations stand as they were; what was sent is forgotten.
DROP TABLE mail_counts;
ALTER TABLE licences DROP COLUMN mail_domains;
ALTER TABLE invites DROP COLUMN mail_at;
ALTER TABLE invites DROP COLUMN mail;
