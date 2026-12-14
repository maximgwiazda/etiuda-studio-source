-- A CO-ADMINISTRATOR'S REMOVAL, KEPT SO NO EARLIER PENDING ADDRESS UNDOES IT (core.mjs coadmin/remove and coadminsBecome). One change:
--   coadmin_revokes  one row per licence and person removed as a co-administrator: the licence, the person as the service keys them, and
--                    when. A pending address added at or before it never makes that person a co-administrator, whatever the address;
--                    one added after it does. Kept PENDING_DAYS (core.mjs pendingLapse), since no address pending longer is still
--                    pending; gone at the person's erasure and with the licence's rows at retention.
-- Its undo, applied by hand only, is service/licence/undo/0056_coadmin_revokes.sql.
CREATE TABLE IF NOT EXISTS coadmin_revokes (
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, person)
);
CREATE INDEX IF NOT EXISTS coadmin_revokes_by_person ON coadmin_revokes (person);
