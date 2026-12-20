-- A SEAT THAT LEFT ANOTHER OWNER'S LICENCE AT ITS PERSON'S OWN PURCHASE (attach.mjs step 4; core.mjs leftOf and person/list's `left`): one row
-- per licence a person's seat was on, not theirs, when an attach of a licence they own moved that seat to it, so the person's programs and that
-- licence's leaders are told: the licence left, the person, the licence moved to, why ('own-licence'), and when. Shown for LEFT_SHOWN_DAYS
-- while the person holds no seat on the licence left; a row goes after them (purgeRetention), with either licence, or with its person (erase.mjs).
-- Its undo, applied by hand only, is service/licence/undo/0052_departures.sql.
CREATE TABLE IF NOT EXISTS departures (
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  to_licence INTEGER NOT NULL,
  why TEXT NOT NULL CHECK (why IN ('own-licence')),
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, person)
);
CREATE INDEX IF NOT EXISTS departures_by_person ON departures (person, at);
