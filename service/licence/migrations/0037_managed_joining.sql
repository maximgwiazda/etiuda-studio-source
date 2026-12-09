-- JOINING A TEAM ON A LICENCE WHOSE SEATS FOLLOW ENTRA (core.mjs person/find, invite, ask, person/list). persons.roles keeps the app roles
-- the person's latest proved sign-in on such a licence carried, as bits: 1 Etiuda.Agent, 2 Etiuda.Lead, 4 Etiuda.Admin; NULL where no
-- such sign-in has been proved since this migration, which reads as no role. Two indexes let a lead's list read its own team's members
-- and invitations without reading the licence's other teams. invites.person names the one person an invitation from the colleague search
-- found behind the address (core.mjs invitableAt): only that person takes it, vouched or not, and finds it under a later address too.
-- Its undo, applied by hand only, is service/licence/undo/0037_managed_joining.sql.
ALTER TABLE persons ADD COLUMN roles INTEGER CHECK (roles BETWEEN 0 AND 7);
CREATE INDEX IF NOT EXISTS admitted_by_lead ON admitted_by (licence, lead, person);
CREATE INDEX IF NOT EXISTS invites_by_lead ON invites (licence, lead, at);
ALTER TABLE invites ADD COLUMN person TEXT;
CREATE INDEX IF NOT EXISTS invites_by_person ON invites (person, at);
