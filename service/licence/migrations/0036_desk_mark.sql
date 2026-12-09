-- A DESK'S MACHINE MARK: an optional machine mark sent at signin/desk so a reinstall on the same computer takes its earlier
-- place in the person's computer count rather than adding a new one. Stored rekeyed per licence: made from the computer's
-- operating system identifier, hashed one way on the computer with the person's sign-in account, and hashed again on the
-- service with a secret only the service holds, per licence and person; not the identifier, and not comparable across licences
-- or accounts.
-- NULL on rows seated without a mark; an unmarked row is never taken over, and gains its mark at its next signin/desk that sends one.
-- Its undo, applied by hand only, is service/licence/undo/0036_desk_mark.sql.
ALTER TABLE desk_keys ADD COLUMN mark TEXT;
