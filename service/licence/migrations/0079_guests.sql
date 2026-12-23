-- A Microsoft account that is a guest in the organisation it signed in to (the ID token's `idp`, core.mjs guestOf), kept so that the quiet check,
-- which reads no token, seats it no more than its sign-in did. Read by one choice alone: the owner's, that everyone at the organisation gets a seat.
-- 0 for everyone kept from before, until their next sign-in or renewal says.
ALTER TABLE persons ADD COLUMN guest INTEGER NOT NULL DEFAULT 0 CHECK (guest IN (0, 1));
