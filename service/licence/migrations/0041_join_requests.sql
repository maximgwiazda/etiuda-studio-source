-- A STUDIO'S REQUEST TO JOIN A TEAM AS A TEAMMATE (core.mjs join/find, join/ask, join/status, join/back, join/list, join/accept, join/refuse):
-- the asking Studio's key and person, the lead it names on that lead's licence and the team, the member box the lead's Accept seals the
-- team's invitation to, that sealed invitation once accepted, which only the asking Studio opens, and whether the asker is of the lead's
-- own organisation (colleague), which the cap on a lead's open requests does not count; join_cools, the time a declined
-- person waits before asking that lead again; person_finds, the addresses a Studio finds a team leader by on any licence (core.mjs
-- findsOf), each keyed as addresses are kept, so none is kept in the clear here.
-- Its undo, applied by hand only, is service/licence/undo/0041_join_requests.sql.
CREATE TABLE IF NOT EXISTS join_asks (
  id TEXT PRIMARY KEY,
  licence INTEGER NOT NULL,
  lead TEXT NOT NULL,
  team TEXT NOT NULL,
  person TEXT NOT NULL,
  key TEXT NOT NULL,
  box TEXT NOT NULL,
  at INTEGER NOT NULL,
  state TEXT NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'accepted', 'refused')),
  sealed TEXT,
  answered_at INTEGER NOT NULL DEFAULT 0,
  colleague INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS join_asks_by_key ON join_asks (key, at);
CREATE INDEX IF NOT EXISTS join_asks_by_lead ON join_asks (licence, lead, state, at);
CREATE TABLE IF NOT EXISTS join_cools (
  licence INTEGER NOT NULL,
  lead TEXT NOT NULL,
  person TEXT NOT NULL,
  until INTEGER NOT NULL,
  PRIMARY KEY (licence, lead, person)
);
CREATE TABLE IF NOT EXISTS person_finds (
  person TEXT NOT NULL,
  keyed TEXT NOT NULL,
  PRIMARY KEY (person, keyed)
);
CREATE INDEX IF NOT EXISTS person_finds_by_keyed ON person_finds (keyed);
