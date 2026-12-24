-- THE LICENCE SERVICE'S D1 (board 936, S4). S5 turns this into migrations and binds it; the statements that DECIDE who
-- holds what (a trial once, a seat, a binding, a release, a code's try) are core.mjs's, each one statement or one batch,
-- and the constraints below are what make them decisions rather than a read and then a write (the test architect's A4).
-- No IP is kept in the clear, and no address or person's name but a signed-in person's own name and address on persons (option A,
-- 2026-11-16 21:21) and the outbox (below). Kept in the clear: the organisation
-- a licence names (licences.org), an invoice's tag (orders) and each person's random sign-in code. A hash of an address, a
-- domain, an IP, a code or a request is HMAC-SHA-256 under the Worker secret HASH_KEY over a line naming what it hashes, so a
-- leaked table cannot be read back by hashing guesses and one kind of hash never stands for another (core.mjs, KEYED HASHES;
-- the test architect's C1 on S4); a purchase key's is plain SHA-256, the key being 160 random bits.

-- A purchase: the key from the receipt and the purchase address, as hashes (an address the staging script wrote, which
-- holds no HASH_KEY, is "unkeyed:" and its plain hash until the service first meets it and keys it); the organisation the licence names; seats
-- (a count, never names: settlement 2); the day its updates end; the instant its relay service is paid until (ms); and
-- whether it was refunded, which a chief's script marks by hand on staging (S5).
CREATE TABLE IF NOT EXISTS licences (
  id INTEGER PRIMARY KEY,
  key_hash TEXT NOT NULL UNIQUE,
  email_hash TEXT NOT NULL,
  org TEXT NOT NULL CHECK (length(org) > 0),
  seats INTEGER NOT NULL CHECK (seats >= 1),
  updates_until TEXT NOT NULL,
  paid_until INTEGER NOT NULL,
  refunded INTEGER NOT NULL DEFAULT 0 CHECK (refunded IN (0, 1)),
  -- Sign-in (board 980, stage 1; migrations/0002_signin.sql adds these to a database made before it). `seats` above counts
  -- every seat, each opening the desk and Studio (migrations/0050_one_seat.sql); trial_ends is a sign-in
  -- trial's end (ms), NULL for a paid licence; trial_unit names what the trial was had by (core.mjs TRIAL_ONCE_PER), kept
  -- after an upgrade so it is had once; grace_days is how long a seat unseen still counts.
  -- DEAD since migrations/0050_one_seat.sql: lead_seats is read and written by nothing and matches nothing; kept for its CHECK.
  lead_seats INTEGER NOT NULL DEFAULT 1 CHECK (lead_seats >= 1),
  trial_ends INTEGER,
  trial_unit TEXT,
  grace_days INTEGER NOT NULL DEFAULT 30 CHECK (grace_days >= 1),
  -- The licence's owner, a person as seats.person keeps one (migrations/0004_hardening.sql): a sign-in trial's is the person
  -- who started it, a paid licence's the person the attach script's --owner code names. NULL for a purchase-key licence.
  owner TEXT,
  -- DEAD since migrations/0050_one_seat.sql: read and written by nothing; a licence once desk-only is an ordinary licence of its seats.
  desk_only INTEGER NOT NULL DEFAULT 0 CHECK (desk_only IN (0, 1)),
  -- Pooled desks allowed (migrations/0017_pooled_desks.sql, set by attach-seats.mjs --non-persistent): only here does a desk's
  -- pooled claim hold one place for the person's pooled desks; elsewhere it is an ordinary desk.
  pooled_ok INTEGER NOT NULL DEFAULT 0 CHECK (pooled_ok IN (0, 1)),
  -- Refund time (ms, migrations/0009_retention.sql): set on refund so retention purges twelve months after refund.
  refunded_at INTEGER,
  -- How far payments other than Paddle's cover the licence (ms, migrations/0010_paddle.sql): written by the attach (an invoice), 0 for
  -- a licence Paddle made, so a refund of one Paddle source recomputes paid_until from what still pays (paddle.mjs).
  invoiced_until INTEGER,
  -- The updates day the same payments cover (YYYY-MM-DD, migrations/0010_paddle.sql), recomputed beside it after such a refund.
  invoiced_updates_until TEXT,
  -- The owner's switch (migrations/0013_team_own.sql): 1 where colleagues' desks are seated by the organisation admission, 0 where
  -- only people admitted by name are (core.mjs deskLicence, licence/set).
  org_desks INTEGER NOT NULL DEFAULT 0 CHECK (org_desks IN (0, 1)),
  -- Who holds its seats (migrations/0014_seat_source.sql): "admit", admission by code, naming and the organisation (core.mjs), or
  -- "entra", the roles the organisation assigns in Microsoft Entra, set only by the attach script's --entra-roles.
  seat_source TEXT NOT NULL DEFAULT 'admit' CHECK (seat_source IN ('admit', 'entra')),
  -- When it turned "entra" (ms, migrations/0014_seat_source.sql): a licence bought on a person's own before then stays theirs (core.mjs ownBefore).
  entra_at INTEGER,
  -- The owner's other domains an invitation may be emailed to, comma-joined (migrations/0069_invite_mail.sql; core.mjs inviteMail).
  mail_domains TEXT,
  seats_held INTEGER NOT NULL DEFAULT 0, -- seats not freed (seen_at above 0) as the triggers beside seats keep them (core.mjs heldRoom)
  -- Whose figures team leaders see (migrations/0082_stats_people.sql and core.mjs licence/set): 1 is the whole team and each person and 0 the team only.
  -- No comma in this comment or the one above: the undo drops this column and SQLite cuts the kept table text back to the nearest comma.
  stats_people INTEGER NOT NULL DEFAULT 1 CHECK (stats_people IN (0, 1))
);
CREATE INDEX IF NOT EXISTS licences_by_email ON licences (email_hash);
CREATE UNIQUE INDEX IF NOT EXISTS licences_one_trial ON licences (trial_unit) WHERE trial_unit IS NOT NULL;

-- A Studio key bound to a licence. A key is bound once, to one licence (the primary key); a licence holds at most its
-- seats times three keys, decided inside the binding statement; seen_at is the key's last quiet check, so the key unseen
-- for longest is the one a full licence releases (the test architect's A1).
CREATE TABLE IF NOT EXISTS bindings (
  lead TEXT PRIMARY KEY,
  licence INTEGER NOT NULL REFERENCES licences (id),
  bound_at INTEGER NOT NULL,
  seen_at INTEGER NOT NULL,
  -- The lead seat's person the key was bound through by sign-in (seats.person); NULL for a key a purchase key or code bound.
  person TEXT,
  -- The key's own proof (migrations/0039_key_proof.sql; core.mjs bindPerson): when its person last proved themselves on this key, by a
  -- sign-in or a renewal it signed, 0 where a removal ended it; and the operating system its Studio named then, NULL where none.
  proved_at INTEGER NOT NULL DEFAULT 0,
  platform TEXT CHECK (platform IN ('windows', 'mac', 'linux')),
  -- The end the certificate of the key's own last proof was given (migrations/0053_key_cert_until.sql; core.mjs bindPerson, followSeat):
  -- the earlier of PROOF_DAYS after it and its licence's end then; 0 where none is known.
  cert_until INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS bindings_by_licence ON bindings (licence, seen_at);
-- A lead key that held Entra seats for a team (migrations/0015_entra_keys.sql): given no grant without seats while that licence runs and
-- it is not released, and the signed release once it has ended or is released by hand.
CREATE TABLE IF NOT EXISTS entra_keys (
  lead TEXT PRIMARY KEY,
  licence INTEGER NOT NULL REFERENCES licences (id),
  at INTEGER NOT NULL,
  released INTEGER NOT NULL DEFAULT 0
);
-- A key whose place the service ended (migrations/0018_freed_desks.sql): a desk freed, signed out, taken over or removed, or a lead's Studio
-- key, named in that licence's grants while a certificate from before could run, so the relay refuses it outright.
-- until (migrations/0033_freed_until.sql) is that end where known, 0 where not.
CREATE TABLE IF NOT EXISTS freed_desks (
  licence INTEGER NOT NULL REFERENCES licences (id),
  desk_key TEXT NOT NULL,
  at INTEGER NOT NULL,
  until INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (licence, desk_key)
);
CREATE INDEX IF NOT EXISTS freed_desks_by_at ON freed_desks (at);
CREATE INDEX IF NOT EXISTS bindings_by_person ON bindings (person) WHERE person IS NOT NULL;

-- SIGN-IN (board 980, stage 1). Which organisations a licence admits: a provider's id and the organisation keyed under
-- HASH_KEY (a tenant or a domain, core.mjs KEYED.org, which the admin script learns through admin/org), "person:" and the
-- keyed hash of one person (a personal account is its own organisation, and a licence's owner is admitted so), or
-- "personal" (the lead may forward desks signed in with that provider's personal accounts).
CREATE TABLE IF NOT EXISTS admits (
  licence INTEGER NOT NULL REFERENCES licences (id),
  provider TEXT NOT NULL,
  org TEXT NOT NULL,
  PRIMARY KEY (licence, provider, org)
);
CREATE INDEX IF NOT EXISTS admits_by_org ON admits (provider, org);

-- WHICH LEAD ADMITTED A PERSON BY NAME (decision 27 (a); migrations/0007_admitted_by.sql): one row per lead whose person/admit
-- added or kept a "person:" row in admits, the person and the lead each keyed as seats.person keeps one. A lead's person/withdraw
-- takes away its own row, and the "person:" row goes only when no other lead holding a lead seat on the licence still has one.
CREATE TABLE IF NOT EXISTS admitted_by (
  licence INTEGER NOT NULL REFERENCES licences (id),
  person TEXT NOT NULL,
  lead TEXT NOT NULL,
  -- The team the admission placed the person on, a door's team id (migrations/0022_one_act.sql; core.mjs placeStatements); NULL for one
  -- made before it or by code with none named.
  team TEXT,
  -- When they were last put on that team, by the service's clock (migrations/0068_placed_at.sql); 0 where no time is kept.
  placed_at INTEGER NOT NULL DEFAULT 0,
  -- When the act that put them there was made, and each change of the team's leader that carried them (migrations/0071_removals.sql).
  put_at INTEGER NOT NULL DEFAULT 0,
  came_from TEXT,
  PRIMARY KEY (licence, person, lead)
);
CREATE INDEX IF NOT EXISTS admitted_by_lead ON admitted_by (licence, lead, person);

-- THE TEAM LEADERS besides the owner (migrations/0013_team_own.sql, 0050_one_seat.sql): each person the owner or an administrator made a
-- team leader on a licence seated by admission (core.mjs lead/make), by whom and when; any number, and the owner leads from the start.
-- Where the seats follow Entra the role is Etiuda.Lead's, read from persons.roles, and no row is kept here.
CREATE TABLE IF NOT EXISTS lead_names (
  licence INTEGER NOT NULL REFERENCES licences (id),
  person TEXT NOT NULL,
  named_by TEXT NOT NULL,
  at INTEGER NOT NULL,
  -- DEAD since migrations/0050_one_seat.sql: read and written by nothing; making a leader asks no press.
  accepted_at INTEGER,
  blocked_at INTEGER,
  PRIMARY KEY (licence, person)
);
CREATE INDEX IF NOT EXISTS lead_names_by_person ON lead_names (person);

-- A person's seat, one per person (the primary key; migrations/0050_one_seat.sql), opening the desk and Studio, on the licence it is on now: the person is
-- the keyed hash of the token's (iss, sub), and Entra's tid and oid sit beside it keyed (NULL for another provider); org is
-- the organisation that admitted it. A seat unseen for its licence's grace_days, or unproved for core.mjs PROOF_DAYS, stops
-- counting and stays while its licence lives, deleted with it by the retention purge; one freed or withdrawn goes REMOVAL_DAYS
-- after (removals), and the seat of a person who asks to be erased at once (core.mjs person/erase). proved_at is when the
-- provider last attested the person for this seat, 0 where its lead or the licence's owner freed it; the seat's code is its
-- person's pseudonym, random, one per person, kept as long as the seat. cert_until (migrations/0030_seat_cert_until.sql) is read
-- and written by nothing: a certificate's end is each key's own (bindings.cert_until, migrations/0053_key_cert_until.sql).
CREATE TABLE IF NOT EXISTS seats (
  person TEXT PRIMARY KEY,
  licence INTEGER NOT NULL REFERENCES licences (id),
  provider TEXT NOT NULL,
  org TEXT NOT NULL,
  tid TEXT,
  oid TEXT,
  seated_at INTEGER NOT NULL,
  seen_at INTEGER NOT NULL,
  proved_at INTEGER NOT NULL DEFAULT 0,
  code TEXT,
  cert_until INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS seats_by_licence ON seats (licence, seen_at);
CREATE INDEX IF NOT EXISTS seats_by_licence_person ON seats (licence, person);
CREATE UNIQUE INDEX IF NOT EXISTS seats_one_code ON seats (code) WHERE code IS NOT NULL;
-- licences.seats_held's only writers. A trigger's writes are counted in D1's `changes`, so a write to seats is read as "some row", never "one row".
CREATE TRIGGER IF NOT EXISTS seats_held_in AFTER INSERT ON seats WHEN NEW.seen_at > 0
BEGIN UPDATE licences SET seats_held = seats_held + 1 WHERE id = NEW.licence; END;
CREATE TRIGGER IF NOT EXISTS seats_held_out AFTER DELETE ON seats WHEN OLD.seen_at > 0
BEGIN UPDATE licences SET seats_held = seats_held - 1 WHERE id = OLD.licence; END;
CREATE TRIGGER IF NOT EXISTS seats_held_moved AFTER UPDATE OF licence, seen_at ON seats
WHEN OLD.licence <> NEW.licence OR (OLD.seen_at > 0) <> (NEW.seen_at > 0)
BEGIN
  UPDATE licences SET seats_held = seats_held - (OLD.seen_at > 0) WHERE id = OLD.licence;
  UPDATE licences SET seats_held = seats_held + (NEW.seen_at > 0) WHERE id = NEW.licence;
END;

-- An invoice the admin script attached (scripts/attach-seats.mjs; migrations/0004_hardening.sql), by its tag, with the run
-- that attached it: every statement of an attach acts only where its own run recorded the tag, so an order run twice
-- raises a licence once.
CREATE TABLE IF NOT EXISTS orders (
  tag TEXT PRIMARY KEY,
  run TEXT NOT NULL,
  at INTEGER NOT NULL,
  -- The year the order's revenue arose (migrations/0016_erase.sql): the attach's --revenue-year for an invoice, else the later of the
  -- order's year and its licence's end year, as its writer sets it. Kept to 31 December of it plus core.mjs ORDER_RETENTION_YEARS.
  revenue_year INTEGER,
  -- The licence this order created or raised (migrations/0016_erase.sql): recorded by every writer after 0016 and backfilled where
  -- licences.key_hash = tag; NULL only for pre-0016 raises or orders whose licence is gone. No FK: licences are purged earlier.
  licence INTEGER,
  -- What a provider's payment paid for, so a refund takes back exactly that (migrations/0029_pay_parts.sql; pay.mjs refund): the
  -- subscription, the payment that began the period it is a part of (its own id where it began one), the lead and desk seats it paid for
  -- (a period's payment its whole count, a rise inside a period what it added), the end it paid to, and 1 once its money went back. NULL
  -- on every order before 0029, on an attach's and on a refund's. desk_added holds every seat paid for since migrations/0050_one_seat.sql;
  -- DEAD since then: lead_added, read and written by nothing.
  sub TEXT,
  part_of TEXT,
  lead_added INTEGER,
  desk_added INTEGER,
  ends INTEGER,
  given_back INTEGER,
  -- On a rise paid inside a period alone, the whole count it raised the subscription to (migrations/0051_rise_count.sql): a refund
  -- orders the period's rises by it, so each gives back its own seats whichever arrived first.
  rose_to INTEGER
);

-- The desks one person's desk seat is held from (board 980, stage 3; migrations/0003_desk_keys.sql): each desk's public key, as
-- its own sign-in names it, with when it last proved its person. A person holds at most three desks seen within the licence's
-- grace_days (core.mjs DESKS_PER_PERSON), decided inside the batch that records the desk, where a fourth's sign-in takes the place of
-- the desk seen longest ago, its seen_at set to 0 and its row kept, so its renewal is refused "replaced"; a desk unseen longer stops
-- counting, and a seat freed by its lead stops every desk of its person counting; those places go with the freed seat (removals),
-- and any other row stays while its licence lives and goes with it at the retention purge. pooled is 1 for a
-- desk whose last sign-in said its machine policy sets NonPersistent (migrations/0017_pooled_desks.sql): a person's pooled
-- desks hold one place between them, each new one taking it over (core.mjs takeSeat, section 12.2 point 3). pooled_only is 1 where every
-- sign-in the row recorded said pooled (migrations/0034_pooled_only.sql), so only such a desk freed takes a pooled certificate's end.
-- mark is an optional opaque machine mark, made from the computer's operating system identifier, hashed one way on the
-- computer with the person's sign-in account, and hashed again on the service with a secret only the service holds, per
-- licence and person; not the identifier, and not comparable across licences or accounts (migrations/0036_desk_mark.sql),
-- NULL where none was sent; a new key carrying the same mark takes over the live row's place.
-- fresh_at is the desk's last sign-in in the browser, which no renewal writes (migrations/0061_computers.sql; core.mjs freshWithin).
CREATE TABLE IF NOT EXISTS desk_keys (
  licence INTEGER NOT NULL REFERENCES licences (id),
  person TEXT NOT NULL,
  desk_key TEXT NOT NULL,
  seen_at INTEGER NOT NULL,
  pooled INTEGER NOT NULL DEFAULT 0 CHECK (pooled IN (0, 1)),
  pooled_only INTEGER NOT NULL DEFAULT 0 CHECK (pooled_only IN (0, 1)),
  mark TEXT,
  fresh_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (licence, person, desk_key)
);
-- A desk's sign-out frees its place on every licence by its key alone (core.mjs signout/desk; migrations/0006_signout_list.sql).
CREATE INDEX IF NOT EXISTS desk_keys_by_key ON desk_keys (desk_key);

-- A person who has signed in (migrations/0005_desks_own.sql), keyed as seats.person keeps one, with the provider they signed
-- in with and their sign-in code: 16 Crockford symbols, random, made at their first sign-in, lead or desk, and kept until the
-- retention purge finds the row RETENTION_DAYS old with no seat, binding, desk key, ownership or admission naming it. A
-- lead seat's code is its person's. A lead admits a person to its licence by this code (core.mjs person/admit).
CREATE TABLE IF NOT EXISTS persons (
  person TEXT PRIMARY KEY,
  provider TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  made INTEGER NOT NULL,
  erased_at INTEGER NOT NULL DEFAULT 0,
  -- What is kept of the person (migrations/0021_person_names.sql; option A of 2026-11-16 21:21): their name and address as their provider
  -- gave them at the last sign-in or proof, whether the provider vouched the address, and when a sign-in last wrote them (core.mjs identOf).
  -- None on a licence whose seats follow Entra; cleared NAMES_DAYS after signed_at for someone nobody accepted, and at erasure.
  name TEXT,
  address TEXT,
  vouched INTEGER CHECK (vouched IN (0, 1)),
  -- The verified domain of a work account, where its provider gives one (migrations/0027_naming_by_address.sql; core.mjs domainOf): kept and
  -- cleared with the name and the address.
  domain TEXT,
  signed_at INTEGER NOT NULL DEFAULT 0,
  -- Case- and diacritics-folded copies of name and address for colleague search (migrations/0031_colleague_search.sql; core.mjs foldSearch):
  -- kept and cleared beside name and address, never written for a personal account's search index.
  search_name TEXT,
  search_address TEXT,
  -- The app roles the person's latest proved sign-in on a licence whose seats follow Entra carried (migrations/0037_managed_joining.sql;
  -- core.mjs keepRoles), as bits: 1 Etiuda.Agent, 2 Etiuda.Lead, 4 Etiuda.Admin; NULL where none was proved, read as no role.
  roles INTEGER CHECK (roles BETWEEN 0 AND 7),
  -- When the service last judged a token of an owner's good, whatever the call was then answered (migrations/0072_absent_owner.sql; core.mjs
  -- requestsSeen).
  owner_seen INTEGER NOT NULL DEFAULT 0,
  -- The person's own picture as their program sent it, a JPEG 96 by 96 of at most 8 KB in base64, and the SHA-256 of its bytes
  -- (migrations/0073_pictures.sql; core.mjs person/picture): kept while a name or an address is, and no longer (persons_picture_goes).
  picture TEXT CHECK (length(picture) <= 10924),
  picture_hash TEXT,
  -- When the provider was looked at for what is kept, a removal's too: an older look changes nothing.
  picture_at INTEGER,
  -- 1 for a Microsoft account that is a guest in the organisation it last signed in to (migrations/0079_guests.sql; core.mjs guestOf).
  guest INTEGER NOT NULL DEFAULT 0 CHECK (guest IN (0, 1))
);
-- A PICTURE GOES WITH THE NAME: as soon as neither a name nor an address is kept of a person, at erasure or by the purge, so that no act
-- has to remember it.
CREATE TRIGGER IF NOT EXISTS persons_picture_goes AFTER UPDATE OF name, address ON persons WHEN NEW.name IS NULL AND NEW.address IS NULL AND (NEW.picture IS NOT NULL OR NEW.picture_at IS NOT NULL)
BEGIN UPDATE persons SET picture = NULL, picture_hash = NULL, picture_at = NULL WHERE person = NEW.person; END;

-- Normalised prefix terms per organisation and person for colleague search (migrations/0031_colleague_search.sql; core.mjs person/find):
-- every word of search_name and every part of search_address, keyed by the organisation as admits keeps it (never personal accounts).
-- Cleared with the person's name and address at erasure or 30-day forgetting.
CREATE TABLE IF NOT EXISTS person_terms (
  org TEXT NOT NULL,
  term TEXT NOT NULL,
  person TEXT NOT NULL,
  PRIMARY KEY (org, term, person)
);
CREATE INDEX IF NOT EXISTS person_terms_by_person ON person_terms (person, term);

-- The desk keys a person signed in from with a nonce bound to that key, whatever licence admits them: the desk's own renewal
-- is taken only from a key held here for its person (core.mjs signin/desk), and not once its desk signed out (signed_at 0).
-- org is the organisation the person signed in from, keyed as admits keeps it, for a lead's list (core.mjs person/list); NULL
-- for a personal account, which no list shows (migrations/0006_signout_list.sql). A desk freed with its seat goes with it (removals);
-- any other row stays until the retention purge finds it signed RETENTION_DAYS ago and its person held by nothing else.
-- out_at is when an owner or administrator signed the person out on this desk (core.mjs signOutEverywhere), 0 where nobody has; a
-- renewal from it is answered "signin" until a later sign-in (migrations/0044_signed_out.sql).
CREATE TABLE IF NOT EXISTS person_desks (
  person TEXT NOT NULL,
  desk_key TEXT NOT NULL,
  signed_at INTEGER NOT NULL,
  org TEXT,
  out_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (person, desk_key)
);
CREATE INDEX IF NOT EXISTS person_desks_by_key ON person_desks (desk_key);
CREATE INDEX IF NOT EXISTS person_desks_by_org ON person_desks (org, signed_at) WHERE org IS NOT NULL;

-- THE DOORS (board 980, the door-finding; migrations/0008_doors.sql): each relay team a lead's Studio leads while signed in, set by
-- that lead's key through door/set and kept per licence and per lead key, so one lead never touches another's: the team's id, its
-- relay team id (both random, and both needed: the lead admits a request only where it names the team's own id, and the relay
-- knows the team by the other), the relay's address, the lead key's canonical id and the lead's box (its two public keys), and the
-- set's t. No name, member or catalog. A desk the service certifies is handed the doors on its certificate's licence whose lead
-- still leads it (core.mjs doorsOf).
CREATE TABLE IF NOT EXISTS doors (
  licence INTEGER NOT NULL REFERENCES licences (id),
  lead TEXT NOT NULL,
  team TEXT NOT NULL,
  rt TEXT NOT NULL,
  url TEXT NOT NULL,
  key_id TEXT NOT NULL,
  box TEXT NOT NULL,
  at INTEGER NOT NULL,
  -- The team's name, the organisation's own words, as its lead's Studio set it (migrations/0022_one_act.sql): shown to a colleague asking,
  -- with the lead's name, and handed to no desk with the door.
  label TEXT,
  PRIMARY KEY (licence, lead, team)
);
CREATE INDEX IF NOT EXISTS doors_by_licence ON doors (licence);

-- A Studio key released when its person's keys passed core.mjs DEVICES_PER_SEAT (bindPerson), with the instant; kept RELEASE_KEEP_DAYS
-- (30), while the released key's check says it was released, then purged. No statement enforces a monthly cap on releases today.
-- `token` names the batch that released it, so the batch deletes the binding it released and no other.
CREATE TABLE IF NOT EXISTS releases (
  licence INTEGER NOT NULL,
  lead TEXT NOT NULL,
  at INTEGER NOT NULL,
  token TEXT NOT NULL UNIQUE
);
CREATE INDEX IF NOT EXISTS releases_by_licence ON releases (licence, at);
CREATE INDEX IF NOT EXISTS releases_by_lead ON releases (lead);

-- THE FRONT DOOR'S THREE TABLES (trials, codes, outbox) are written by no route since sign-in became the only way to a
-- seat; trials is read only to ask its keys to sign in, and the retention purge empties codes and outbox.
-- A trial: the address's identity hash (one trial per address), the company domain's hash (one per domain; NULL for a
-- public mail provider, which is judged per address alone: the test architect's A2), the lead key it was confirmed for
-- (one trial per key), its start and its end (ms).
CREATE TABLE IF NOT EXISTS trials (
  identity TEXT PRIMARY KEY,
  domain TEXT,
  lead TEXT NOT NULL UNIQUE,
  started INTEGER NOT NULL,
  ends INTEGER NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS trials_one_per_domain ON trials (domain) WHERE domain IS NOT NULL;

-- An emailed code, as its hash, per address and purpose; it dies at `expires` or after five tries, counted before the
-- comparison, and it is spent by the one statement that deletes it.
CREATE TABLE IF NOT EXISTS codes (
  email_hash TEXT NOT NULL,
  purpose TEXT NOT NULL CHECK (purpose IN ('activate', 'trial')),
  code_hash TEXT NOT NULL,
  made INTEGER NOT NULL,
  expires INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (email_hash, purpose)
);

-- THE SEAM'S STAND-IN, and the one table that holds an address and a code in the clear: what a sender would send, kept
-- until it is sent. No sender exists (outward, the vendor's), so on staging a chief reads the code here; a row lives no longer
-- than its code.
CREATE TABLE IF NOT EXISTS outbox (
  id INTEGER PRIMARY KEY,
  to_addr TEXT NOT NULL,
  purpose TEXT NOT NULL,
  code TEXT,
  made INTEGER NOT NULL
);

-- The team proof keys a lead registered at a quiet check: a desk of the team signs the grant fetch with one. computer is the key of the computer
-- whose check registered it, '' for a Studio that names none (migrations/0061_computers.sql).
CREATE TABLE IF NOT EXISTS proofs (
  lead TEXT NOT NULL,
  proof TEXT NOT NULL,
  computer TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (lead, proof, computer)
);

-- Rate limits: a count per bucket (a route and an address, a lead or an IP's hash) per hour.
CREATE TABLE IF NOT EXISTS hits (
  bucket TEXT NOT NULL,
  slot INTEGER NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (bucket, slot)
);

-- Signed requests already answered, by the hash of their bytes, kept past the skew so a replay is refused.
CREATE TABLE IF NOT EXISTS seen (
  digest TEXT PRIMARY KEY,
  until INTEGER NOT NULL
);

-- PAYMENTS (decision 48, one core for every provider; migrations/0010_paddle.sql, then 0011_pay.sql): each notification a provider
-- sent, once per provider and event id, with its outcome ("applied", "once", "recorded", "unknown", "refund-one-source",
-- "zero-total:<discount id>", or "held:<reason>", which writes nothing else; the last three listed for the vendor); and each subscription's
-- contribution to its licence, by provider: the person who pays (as seats.person keeps one), the seats its items hold,
-- the end of its paid period plus the grace, its status as the provider last said it, and the payment that bought that period,
-- which alone a full refund ends.
CREATE TABLE IF NOT EXISTS pay_events (
  provider TEXT NOT NULL,
  event_id TEXT NOT NULL,
  type TEXT NOT NULL,
  occurred_at TEXT NOT NULL,
  outcome TEXT NOT NULL,
  at INTEGER NOT NULL,
  -- What the route did with it, the subscription it named, and on a held payment alone the person whose code it carried, which that
  -- person's own programs read (migrations/0028_buyer_facts.sql; pay.mjs buyerFacts).
  act TEXT,
  sub TEXT,
  person TEXT,
  PRIMARY KEY (provider, event_id)
);
CREATE INDEX IF NOT EXISTS pay_events_by_at ON pay_events (at);
CREATE INDEX IF NOT EXISTS pay_events_by_person ON pay_events (person, at);
CREATE INDEX IF NOT EXISTS pay_events_by_sub ON pay_events (provider, sub);
CREATE TABLE IF NOT EXISTS pay_subs (
  provider TEXT NOT NULL,
  sub TEXT NOT NULL,
  licence INTEGER NOT NULL REFERENCES licences (id),
  person TEXT NOT NULL,
  seats INTEGER NOT NULL CHECK (seats >= 0),
  paid_until INTEGER NOT NULL,
  status TEXT NOT NULL,
  txn TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (provider, sub)
);
CREATE INDEX IF NOT EXISTS pay_subs_by_licence ON pay_subs (licence);
-- Where a provider names the buyer only at checkout (Stripe's client_reference_id), the subscription's buyer code as the Checkout
-- Session gave it ('' where it gave none), and whether its link was Managed Payments, bound before the first payment is applied.
CREATE TABLE IF NOT EXISTS pay_binds (
  provider TEXT NOT NULL,
  sub TEXT NOT NULL,
  code TEXT NOT NULL,
  managed INTEGER NOT NULL DEFAULT 0 CHECK (managed IN (0, 1)),
  at INTEGER NOT NULL,
  -- The organisation's name typed on the provider's page, within the bound (migrations/0012_pay_org.sql); NULL otherwise.
  org TEXT,
  PRIMARY KEY (provider, sub)
);

-- A PERSON'S RECORDS HAVE A STATED END (section 13; migrations/0016_erase.sql). A person's seat on a licence freed or withdrawn, by
-- whom and when (core.mjs removalStamp), its rows there purged REMOVAL_DAYS later; the desks of a person who asked to be erased, by their
-- public keys alone, named to the licence's leads until `until` (core.mjs person/erase, erasedFor); a purge held by the vendor's own command
-- (scripts/purge-hold.mjs), scope "orders" holding every order.
CREATE TABLE IF NOT EXISTS removals (
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, person)
);
CREATE INDEX IF NOT EXISTS removals_by_at ON removals (at);
CREATE TABLE IF NOT EXISTS erasures (
  licence INTEGER NOT NULL,
  desk_key TEXT NOT NULL,
  until INTEGER NOT NULL,
  PRIMARY KEY (licence, desk_key)
);
CREATE TABLE IF NOT EXISTS purge_holds (
  scope TEXT PRIMARY KEY,
  reason TEXT NOT NULL,
  since INTEGER NOT NULL
);

-- A person's store (migrations/0019_stores.sql): the relay team holding a person's own synced copy, so the service can end it. The person keyed as
-- seats keeps them, their code (as persons keeps it, in the clear) for the store-end notice, the store's lead key S's public half, and
-- the licence of a company store (null for the person's own). An ended row stays only until the relay takes its notice.
-- unseated_at (migrations/0059_store_seat.sql): the daily run that first saw its person without a seat it stands on, 0 while they hold one; the
-- store ends STORE_KEEP_DAYS after it, STORE_TRIAL_KEEP_DAYS where a trial ended by its own end (core.mjs storeEnds). On an ended row it is
-- above 0 where that count ended it, so a seat held again before the relay takes the notice brings it back, and 0 where its person did.
-- trial_only: 1 where it was made on a trial's seat and no paid one has been held since. role_gone_at and its trigger are read by nothing.
-- kind (migrations/0062_store_keys.sql): the person's 'own', the 'company' one tied to a licence, or a team leader's 'lead'; one replaces its kind alone.
CREATE TABLE IF NOT EXISTS stores (
  rt TEXT PRIMARY KEY,
  person TEXT NOT NULL,
  code TEXT NOT NULL,
  lead TEXT NOT NULL,
  licence INTEGER,
  made_at INTEGER NOT NULL,
  ended_at INTEGER NOT NULL DEFAULT 0,
  role_gone_at INTEGER NOT NULL DEFAULT 0,
  unseated_at INTEGER NOT NULL DEFAULT 0,
  trial_only INTEGER NOT NULL DEFAULT 0,
  kind TEXT NOT NULL DEFAULT 'own' CHECK (kind IN ('own', 'company', 'lead'))
);
CREATE INDEX IF NOT EXISTS stores_by_person ON stores (person);
-- Kept for a Worker from before migrations/0059_store_seat.sql deployed again: it drops the role_gone_at marks of a licence's stores.
CREATE TRIGGER IF NOT EXISTS stores_mark_licence AFTER UPDATE OF seat_source, refunded ON licences
WHEN OLD.seat_source IS NOT NEW.seat_source OR OLD.refunded IS NOT NEW.refunded
BEGIN UPDATE stores SET role_gone_at = 0 WHERE licence = NEW.id AND role_gone_at > 0; END;

-- THE ONE ACT (migrations/0022_one_act.sql, whose header says what each holds; core.mjs, ask, person/admit and invite).
CREATE TABLE IF NOT EXISTS asks (
  id TEXT PRIMARY KEY,
  licence INTEGER NOT NULL REFERENCES licences (id),
  person TEXT NOT NULL,
  lead TEXT NOT NULL,
  team TEXT,
  key TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('org', 'unconfirmed')),
  held TEXT NOT NULL DEFAULT '[]',
  at INTEGER NOT NULL,
  state TEXT NOT NULL DEFAULT 'open' CHECK (state IN ('open', 'offered', 'accepted', 'refused')),
  answered_at INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS asks_one_open ON asks (licence, person) WHERE state IN ('open', 'offered');
CREATE INDEX IF NOT EXISTS asks_by_licence ON asks (licence, state, at);
CREATE INDEX IF NOT EXISTS asks_by_person ON asks (person, at);

CREATE TABLE IF NOT EXISTS invites (
  licence INTEGER NOT NULL REFERENCES licences (id),
  address TEXT NOT NULL,
  lead TEXT NOT NULL,
  team TEXT,
  at INTEGER NOT NULL,
  -- The one person the colleague search found behind the address, where the seats follow Entra (migrations/0037_managed_joining.sql; core.mjs
  -- invitableAt): only that person takes the invitation, vouched or not, under any later address; NULL for an invitation by address alone.
  person TEXT,
  -- Whether the invitation's email went, and when (migrations/0069_invite_mail.sql): "sent", or why not; NULL where none was tried.
  mail TEXT CHECK (mail IN ('sent', 'held', 'listed', 'off', 'limit', 'failed', 'unsure')),
  mail_at INTEGER NOT NULL DEFAULT 0,
  -- When the person it is to declined it (migrations/0074_declined_invites.sql); 0 where they have not.
  declined_at INTEGER NOT NULL DEFAULT 0,
  -- One per inviting lead (migrations/0040_invites_per_lead.sql): where the seats follow Entra each lead's invitation stands beside another's;
  -- elsewhere the invite route keeps one live per address, the first standing.
  PRIMARY KEY (licence, address, lead)
);
CREATE INDEX IF NOT EXISTS invites_by_address ON invites (address, at);
CREATE INDEX IF NOT EXISTS invites_by_lead ON invites (licence, lead, at);
CREATE INDEX IF NOT EXISTS invites_by_person ON invites (person, at);

-- WHO STAYS WHEN SEATS IN FORCE FALL BELOW THE SEATED (migrations/0025_seat_stays.sql; core.mjs stayingPersons).
CREATE TABLE IF NOT EXISTS seat_stays (
  licence INTEGER NOT NULL REFERENCES licences (id),
  person TEXT NOT NULL,
  at INTEGER NOT NULL,
  by TEXT NOT NULL,
  PRIMARY KEY (licence, person)
);
CREATE INDEX IF NOT EXISTS seat_stays_by_licence ON seat_stays (licence, at);

-- THE TEAMS A FREED KEY MAY STILL KNOCK ON (migrations/0035_team_ties.sql, whose header says what it holds; core.mjs freedLoose): each lead a
-- person was tied to on a licence by an admission or a press to join, kept after that row goes, written by the triggers below; `ended` 0
-- while one stands (an ask while open or offered), -1 once neither does, then the instant the service stamped it.
CREATE TABLE IF NOT EXISTS team_ties (
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  lead TEXT NOT NULL,
  ended INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (licence, person, lead)
);
CREATE INDEX IF NOT EXISTS team_ties_by_lead ON team_ties (licence, lead);
CREATE INDEX IF NOT EXISTS team_ties_unstamped ON team_ties (licence) WHERE ended < 0;
CREATE TRIGGER IF NOT EXISTS team_ties_admitted AFTER INSERT ON admitted_by
BEGIN INSERT INTO team_ties (licence, person, lead) VALUES (NEW.licence, NEW.person, NEW.lead) ON CONFLICT (licence, person, lead) DO UPDATE SET ended = 0; END;
CREATE TRIGGER IF NOT EXISTS team_ties_admitted_lead AFTER UPDATE OF lead ON admitted_by
BEGIN INSERT INTO team_ties (licence, person, lead) VALUES (NEW.licence, NEW.person, NEW.lead) ON CONFLICT (licence, person, lead) DO UPDATE SET ended = 0;
UPDATE team_ties SET ended = -1 WHERE licence = OLD.licence AND person = OLD.person AND lead = OLD.lead AND ended = 0 AND OLD.lead <> NEW.lead
AND NOT EXISTS (SELECT 1 FROM asks s WHERE s.licence = OLD.licence AND s.person = OLD.person AND s.lead = OLD.lead AND s.state IN ('open', 'offered')); END;
CREATE TRIGGER IF NOT EXISTS team_ties_admitted_gone AFTER DELETE ON admitted_by
BEGIN UPDATE team_ties SET ended = -1 WHERE licence = OLD.licence AND person = OLD.person AND lead = OLD.lead AND ended = 0
AND NOT EXISTS (SELECT 1 FROM asks s WHERE s.licence = OLD.licence AND s.person = OLD.person AND s.lead = OLD.lead AND s.state IN ('open', 'offered')); END;
CREATE TRIGGER IF NOT EXISTS team_ties_asked AFTER INSERT ON asks WHEN NEW.state IN ('open', 'offered')
BEGIN INSERT INTO team_ties (licence, person, lead) VALUES (NEW.licence, NEW.person, NEW.lead) ON CONFLICT (licence, person, lead) DO UPDATE SET ended = 0; END;
CREATE TRIGGER IF NOT EXISTS team_ties_asked_moved AFTER UPDATE OF lead, state ON asks
BEGIN INSERT INTO team_ties (licence, person, lead) SELECT NEW.licence, NEW.person, NEW.lead WHERE NEW.state IN ('open', 'offered') ON CONFLICT (licence, person, lead) DO UPDATE SET ended = 0;
UPDATE team_ties SET ended = -1 WHERE licence = OLD.licence AND person = OLD.person AND lead = OLD.lead AND ended = 0 AND (OLD.lead <> NEW.lead OR NEW.state NOT IN ('open', 'offered'))
AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = OLD.licence AND a.person = OLD.person AND a.lead = OLD.lead)
AND NOT EXISTS (SELECT 1 FROM asks s WHERE s.licence = OLD.licence AND s.person = OLD.person AND s.lead = OLD.lead AND s.state IN ('open', 'offered')); END;
CREATE TRIGGER IF NOT EXISTS team_ties_asked_gone AFTER DELETE ON asks
BEGIN UPDATE team_ties SET ended = -1 WHERE licence = OLD.licence AND person = OLD.person AND lead = OLD.lead AND ended = 0
AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = OLD.licence AND a.person = OLD.person AND a.lead = OLD.lead)
AND NOT EXISTS (SELECT 1 FROM asks s WHERE s.licence = OLD.licence AND s.person = OLD.person AND s.lead = OLD.lead AND s.state IN ('open', 'offered')); END;

-- THE ADMINISTRATIVE ACTS (migrations/0042_admins.sql; core.mjs adminOf and adminAct): one row for each act the one authority gate let
-- through: the licence, the act, who acted (actor, keyed as persons keeps them, never a name or address), how the gate admitted them (via:
-- 'owner', 'coadmin' for a co-administrator (migrations/0055_co_admins.sql), or 'admin' for a directory administrator), whom it touched where that is a person, the team where one is named, what else it named
-- where that is no person (an ask's id, a kind or a switch, never an address even keyed), and when. A refused act writes none; at erasure the rows touching the person go and their own acts'
-- actor is written 'erased' (erase.mjs).
CREATE TABLE IF NOT EXISTS admin_acts (
  id INTEGER PRIMARY KEY,
  licence INTEGER NOT NULL,
  act TEXT NOT NULL,
  actor TEXT NOT NULL,
  via TEXT NOT NULL CHECK (via IN ('owner', 'admin', 'coadmin', 'leader')),
  whom TEXT,
  team TEXT,
  what TEXT,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS admin_acts_by_licence ON admin_acts (licence, at);
CREATE INDEX IF NOT EXISTS admin_acts_by_whom ON admin_acts (whom);
-- THE FREED NOTICES NO RELAY HAS TAKEN YET (migrations/0043_freed_notices.sql, whose header says what each holds; core.mjs freedNotices):
-- one row per relay team and freed key, written by the triggers below whenever freed_desks names a key.
-- Each first reads the doors on the key's licence, then the teams that stand there (migrations/0078_freed_teams.sql), so a team whose door is
-- closed is told too, and each team once.
CREATE TABLE IF NOT EXISTS freed_notices (
  rt TEXT NOT NULL,
  url TEXT NOT NULL,
  lead TEXT NOT NULL,
  licence INTEGER NOT NULL,
  desk_key TEXT NOT NULL,
  at INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  next_at INTEGER NOT NULL DEFAULT 0,
  -- When the key's person was removed, or left (migrations/0081_removed_leads.sql): the relay refuses it while it leads that team. 0 on any other freeing.
  removed INTEGER NOT NULL DEFAULT 0,
  -- When the key's person led the team again after a removal or a sign-out; 0 where they did not. The later of the two is told.
  back INTEGER NOT NULL DEFAULT 0,
  -- 1 where `removed` tells of a leader gone to another licence, whom nobody removed.
  moved INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (rt, desk_key)
);
CREATE INDEX IF NOT EXISTS freed_notices_by_next ON freed_notices (next_at);
-- When a key its team was set under was last named by a freeing that is no removal (team_leads.named); that key alone.
CREATE TRIGGER IF NOT EXISTS freed_notices_lead AFTER INSERT ON freed_notices WHEN NEW.removed = 0 AND NEW.back = 0
BEGIN UPDATE team_leads SET named = MAX(named, NEW.at) WHERE rt = NEW.rt AND lead = NEW.desk_key; END;
CREATE TRIGGER IF NOT EXISTS freed_notices_lead_later AFTER UPDATE OF at ON freed_notices WHEN NEW.at > OLD.at AND NEW.removed = OLD.removed AND NEW.back = OLD.back
BEGIN UPDATE team_leads SET named = MAX(named, NEW.at) WHERE rt = NEW.rt AND lead = NEW.desk_key; END;
-- The last word on each key, and on the team's leader (teams.removed), kept as it is queued; a key another person is signed in on says nothing of the leader.
-- Where no door put a key of the team on record, the ones its leader is told removed on are (at 0), so each is told back too.
CREATE TRIGGER IF NOT EXISTS freed_notices_marked AFTER INSERT ON freed_notices WHEN NEW.removed > 0 OR NEW.back > 0
BEGIN INSERT INTO team_leads (rt, lead, at) SELECT NEW.rt, NEW.desk_key, 0 WHERE NEW.removed > 0
AND NOT EXISTS (SELECT 1 FROM team_leads l WHERE l.rt = NEW.rt AND (l.at > 0 OR l.lead = NEW.desk_key));
UPDATE team_leads SET removed = CASE WHEN NEW.back >= NEW.removed THEN -NEW.back ELSE NEW.removed END WHERE rt = NEW.rt AND lead = NEW.desk_key AND MAX(NEW.removed, NEW.back) >= ABS(removed);
UPDATE teams SET removed = CASE WHEN NEW.back >= NEW.removed THEN -NEW.back ELSE NEW.removed END, moved = NEW.moved WHERE rt = NEW.rt AND MAX(NEW.removed, NEW.back) >= ABS(removed)
AND NOT EXISTS (SELECT 1 FROM bindings b WHERE b.lead = NEW.desk_key AND b.person IS NOT NULL AND b.person IS NOT teams.person); END;
CREATE TRIGGER IF NOT EXISTS freed_notices_remarked AFTER UPDATE OF removed, back ON freed_notices WHEN NEW.removed > OLD.removed OR NEW.back > OLD.back
BEGIN INSERT INTO team_leads (rt, lead, at) SELECT NEW.rt, NEW.desk_key, 0 WHERE NEW.removed > 0
AND NOT EXISTS (SELECT 1 FROM team_leads l WHERE l.rt = NEW.rt AND (l.at > 0 OR l.lead = NEW.desk_key));
UPDATE team_leads SET removed = CASE WHEN NEW.back >= NEW.removed THEN -NEW.back ELSE NEW.removed END WHERE rt = NEW.rt AND lead = NEW.desk_key AND MAX(NEW.removed, NEW.back) >= ABS(removed);
UPDATE teams SET removed = CASE WHEN NEW.back >= NEW.removed THEN -NEW.back ELSE NEW.removed END, moved = NEW.moved WHERE rt = NEW.rt AND MAX(NEW.removed, NEW.back) >= ABS(removed)
AND NOT EXISTS (SELECT 1 FROM bindings b WHERE b.lead = NEW.desk_key AND b.person IS NOT NULL AND b.person IS NOT teams.person); END;
-- A removal no relay has taken is tried again as its leader's key goes to another licence: a grant of that one posted there first would clear it.
CREATE TRIGGER IF NOT EXISTS bindings_told_first AFTER UPDATE OF licence ON bindings WHEN NEW.licence <> OLD.licence
BEGIN UPDATE freed_notices SET next_at = 0 WHERE removed > back AND rt IN (SELECT rt FROM teams WHERE person = NEW.person); END;
CREATE TRIGGER IF NOT EXISTS freed_notices_named AFTER INSERT ON freed_desks
BEGIN INSERT INTO freed_notices (rt, url, lead, licence, desk_key, at) SELECT d.rt, d.url, d.lead, d.licence, NEW.desk_key, NEW.at FROM doors d JOIN licences l ON l.id = d.licence LEFT JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence
WHERE d.licence = NEW.licence AND (d.lead = NEW.desk_key OR b.person IS NULL OR b.person = l.owner OR NOT EXISTS (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL)
OR b.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL)
OR EXISTS (SELECT 1 FROM team_ties t WHERE t.licence = NEW.licence AND t.lead = b.person AND t.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL))
OR (l.seat_source = 'entra' AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = NEW.licence AND a.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL))))
ON CONFLICT (rt, desk_key) DO UPDATE SET at = MAX(at, excluded.at), url = excluded.url, lead = excluded.lead, licence = excluded.licence, tries = 0, next_at = 0;
INSERT INTO freed_notices (rt, url, lead, licence, desk_key, at) SELECT t.rt, t.url, COALESCE((SELECT MIN(b.lead) FROM bindings b WHERE b.person = t.person AND b.licence = NEW.licence), NEW.desk_key), NEW.licence, NEW.desk_key, NEW.at FROM teams t JOIN licences l ON l.id = NEW.licence
WHERE t.ended_at = 0 AND t.rt IS NOT NULL AND t.url IS NOT NULL AND (t.person IN (SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL) OR (t.licence = NEW.licence AND (t.person IS NULL OR t.person = l.owner OR NOT EXISTS (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL)
OR t.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL)
OR EXISTS (SELECT 1 FROM team_ties i WHERE i.licence = NEW.licence AND i.lead = t.person AND i.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL))
OR (l.seat_source = 'entra' AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = NEW.licence AND a.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL))))))
ON CONFLICT (rt, desk_key) DO UPDATE SET at = MAX(at, excluded.at), url = excluded.url, licence = excluded.licence, tries = 0, next_at = 0; END;
CREATE TRIGGER IF NOT EXISTS freed_notices_later AFTER UPDATE OF at ON freed_desks WHEN NEW.at > OLD.at
BEGIN INSERT INTO freed_notices (rt, url, lead, licence, desk_key, at) SELECT d.rt, d.url, d.lead, d.licence, NEW.desk_key, NEW.at FROM doors d JOIN licences l ON l.id = d.licence LEFT JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence
WHERE d.licence = NEW.licence AND (d.lead = NEW.desk_key OR b.person IS NULL OR b.person = l.owner OR NOT EXISTS (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL)
OR b.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL)
OR EXISTS (SELECT 1 FROM team_ties t WHERE t.licence = NEW.licence AND t.lead = b.person AND t.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL))
OR (l.seat_source = 'entra' AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = NEW.licence AND a.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL))))
ON CONFLICT (rt, desk_key) DO UPDATE SET at = MAX(at, excluded.at), url = excluded.url, lead = excluded.lead, licence = excluded.licence, tries = 0, next_at = 0;
INSERT INTO freed_notices (rt, url, lead, licence, desk_key, at) SELECT t.rt, t.url, COALESCE((SELECT MIN(b.lead) FROM bindings b WHERE b.person = t.person AND b.licence = NEW.licence), NEW.desk_key), NEW.licence, NEW.desk_key, NEW.at FROM teams t JOIN licences l ON l.id = NEW.licence
WHERE t.ended_at = 0 AND t.rt IS NOT NULL AND t.url IS NOT NULL AND (t.person IN (SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL) OR (t.licence = NEW.licence AND (t.person IS NULL OR t.person = l.owner OR NOT EXISTS (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL)
OR t.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL)
OR EXISTS (SELECT 1 FROM team_ties i WHERE i.licence = NEW.licence AND i.lead = t.person AND i.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL))
OR (l.seat_source = 'entra' AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = NEW.licence AND a.person IN (SELECT person FROM desk_keys WHERE licence = NEW.licence AND desk_key = NEW.desk_key UNION SELECT person FROM bindings WHERE lead = NEW.desk_key AND person IS NOT NULL))))))
ON CONFLICT (rt, desk_key) DO UPDATE SET at = MAX(at, excluded.at), url = excluded.url, licence = excluded.licence, tries = 0, next_at = 0; END;
-- THE MOVE OF THE MEMBERS (migrations/0045_moves.sql, whose header says what each holds; core.mjs team/move, team/leader, move/team, the
-- move door in signin/desk's answer and teamEnds).
-- hand_at, hand_next and hand_taken (migrations/0049_hand_next.sql): when the first hand-up desk was named, the next desk named beside it,
-- and when the new leader's Studio said it took the catalog in; '' in hand_desk or hand_next is a place closed with no desk (core.mjs HAND_NAMED).
CREATE TABLE IF NOT EXISTS move_orders (
  id TEXT PRIMARY KEY,
  licence INTEGER NOT NULL,
  team TEXT NOT NULL,
  rt TEXT NOT NULL,
  url TEXT NOT NULL,
  from_person TEXT,
  to_person TEXT NOT NULL,
  to_team TEXT,
  label TEXT,
  whole INTEGER NOT NULL CHECK (whole IN (0, 1)),
  at INTEGER NOT NULL,
  hand_desk TEXT,
  hand_at INTEGER NOT NULL DEFAULT 0,
  hand_next TEXT,
  hand_taken INTEGER NOT NULL DEFAULT 0,
  -- A leader's own team taken up under a new key (migrations/0060_teams.sql): kept while the team it leads to stands, with both keys.
  kept INTEGER NOT NULL DEFAULT 0 CHECK (kept IN (0, 1)),
  from_lead TEXT,
  to_lead TEXT,
  -- A move by a leader's invitation (migrations/0067_invited_moves.sql).
  invited INTEGER NOT NULL DEFAULT 0 CHECK (invited IN (0, 1))
);
CREATE INDEX IF NOT EXISTS move_orders_kept ON move_orders (licence) WHERE kept = 1;
CREATE INDEX IF NOT EXISTS move_orders_by_licence ON move_orders (licence, team);
CREATE INDEX IF NOT EXISTS move_orders_by_to ON move_orders (to_person);
CREATE INDEX IF NOT EXISTS move_orders_by_from ON move_orders (from_person);
CREATE TABLE IF NOT EXISTS move_desks (
  id TEXT NOT NULL,
  desk_key TEXT NOT NULL,
  person TEXT NOT NULL,
  taken_at INTEGER NOT NULL DEFAULT 0,
  froms TEXT,
  handed_at INTEGER NOT NULL DEFAULT 0,
  hands INTEGER NOT NULL DEFAULT 0,
  added INTEGER NOT NULL DEFAULT 0 CHECK (added IN (0, 1)),
  PRIMARY KEY (id, desk_key)
);
CREATE INDEX IF NOT EXISTS move_desks_by_key ON move_desks (desk_key);
CREATE INDEX IF NOT EXISTS move_desks_by_person ON move_desks (person);
CREATE TABLE IF NOT EXISTS move_persons (
  id TEXT NOT NULL,
  person TEXT NOT NULL,
  PRIMARY KEY (id, person)
);
CREATE INDEX IF NOT EXISTS move_persons_by_person ON move_persons (person);
CREATE TABLE IF NOT EXISTS team_ends (
  rt TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  licence INTEGER NOT NULL,
  team TEXT NOT NULL,
  at INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  next_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS team_ends_by_next ON team_ends (next_at);
-- THE LASTING RECORD OF A TEAM (migrations/0060_teams.sql, whose header says what each column holds): one row for each team, which outlives
-- its door, its leader's sign-in and its licence (ended_own: migrations/0064_team_ended_own.sql). No name and no member (core.mjs door/set, team/end, team/mine, team/take).
CREATE TABLE IF NOT EXISTS teams (
  team TEXT PRIMARY KEY,
  rt TEXT UNIQUE,
  url TEXT,
  person TEXT,
  licence INTEGER,
  at INTEGER,
  ended_at INTEGER NOT NULL DEFAULT 0,
  ended_own INTEGER NOT NULL DEFAULT 0 CHECK (ended_own IN (0, 1)),
  -- migrations/0081_removed_leads.sql: when its leader was removed, or, below 0, when they led it again since; goes with the leader's erasure.
  removed INTEGER NOT NULL DEFAULT 0,
  -- 1 where that removal is their going to another licence, whom nobody removed.
  moved INTEGER NOT NULL DEFAULT 0
);
-- Every public key a relay team's door was set under, since its relay is led by one of them (0081): the instant it was last set under (0 for one
-- told removed where no door had put any on record), when the key was told removed (below 0, back since) and when last named by any other freeing. Goes
-- with the team and with its leader's erasure.
CREATE TABLE IF NOT EXISTS team_leads (
  rt TEXT NOT NULL,
  lead TEXT NOT NULL,
  at INTEGER NOT NULL,
  removed INTEGER NOT NULL DEFAULT 0,
  named INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (rt, lead)
);
CREATE INDEX IF NOT EXISTS team_leads_by_lead ON team_leads (lead);
CREATE INDEX IF NOT EXISTS teams_by_person ON teams (person) WHERE person IS NOT NULL;
CREATE INDEX IF NOT EXISTS teams_by_licence ON teams (licence) WHERE licence IS NOT NULL;
CREATE TABLE IF NOT EXISTS teams_left (
  licence INTEGER NOT NULL,
  team TEXT NOT NULL,
  rt TEXT NOT NULL,
  url TEXT NOT NULL,
  label TEXT,
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, team)
);
CREATE TABLE IF NOT EXISTS teams_ended (
  licence INTEGER NOT NULL,
  team TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, team)
);
-- WHAT AN ORDER NOBODY TOOK CHANGED, kept so it can be put back (migrations/0046_move_kept.sql, whose header says what each row holds;
-- core.mjs moveMembers and restoreMoved).
CREATE TABLE IF NOT EXISTS move_kept (
  id TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('admit', 'invite', 'door', 'desk')),
  person TEXT,
  lead TEXT,
  team TEXT,
  data TEXT,
  -- An admission's own (migrations/0068_placed_at.sql, 0071_removals.sql).
  placed_at INTEGER NOT NULL DEFAULT 0,
  put_at INTEGER NOT NULL DEFAULT 0,
  came_from TEXT
);
CREATE INDEX IF NOT EXISTS move_kept_by_id ON move_kept (id);
CREATE INDEX IF NOT EXISTS move_kept_by_person ON move_kept (person);
CREATE INDEX IF NOT EXISTS move_kept_by_lead ON move_kept (lead);
-- AN ADMISSION THAT FELL TO THE OWNER IS AN ORDER'S ONLY WHILE THAT ROW STANDS (migrations/0047_move_kept_fell.sql, whose header says why).
CREATE TRIGGER IF NOT EXISTS move_kept_fell_gone AFTER DELETE ON admitted_by
BEGIN UPDATE move_kept SET data = json_remove(data, '$.fell') WHERE kind = 'admit' AND person = OLD.person AND json_extract(data, '$.fell') = 1
AND json_extract(data, '$.team') IS OLD.team AND EXISTS (SELECT 1 FROM move_orders o JOIN licences l ON l.id = o.licence WHERE o.id = move_kept.id
AND o.licence = OLD.licence AND l.owner = OLD.lead); END;
CREATE TRIGGER IF NOT EXISTS move_kept_fell_moved AFTER UPDATE OF lead, team ON admitted_by
BEGIN UPDATE move_kept SET data = json_remove(data, '$.fell') WHERE kind = 'admit' AND person = OLD.person AND json_extract(data, '$.fell') = 1
AND json_extract(data, '$.team') IS OLD.team AND EXISTS (SELECT 1 FROM move_orders o JOIN licences l ON l.id = o.licence WHERE o.id = move_kept.id
AND o.licence = OLD.licence AND l.owner = OLD.lead); END;
-- AN ORDER NOBODY TOOK THAT ENDED WITHOUT EFFECT, put back or run out of time (migrations/0048_move_ended.sql, whose header says what each row
-- holds; core.mjs restoreMoved and movesEnded).
CREATE TABLE IF NOT EXISTS move_ended (
  id TEXT PRIMARY KEY,
  licence INTEGER NOT NULL,
  team TEXT NOT NULL,
  from_person TEXT,
  to_person TEXT,
  label TEXT,
  whole INTEGER NOT NULL,
  how TEXT NOT NULL CHECK (how IN ('back', 'lapse')),
  leads INTEGER NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS move_ended_by_licence ON move_ended (licence, at);
-- A SEAT THAT LEFT ANOTHER OWNER'S LICENCE AT ITS PERSON'S OWN PURCHASE (migrations/0052_departures.sql, whose header says what each row holds;
-- attach.mjs step 4, core.mjs leftOf and person/list's `left`), or a trial's person the paid licence had no seat for ('no-seat',
-- migrations/0054_departures_no_seat.sql; attach.mjs step 5).
CREATE TABLE IF NOT EXISTS departures (
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  to_licence INTEGER NOT NULL,
  why TEXT NOT NULL CHECK (why IN ('own-licence', 'no-seat')),
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, person)
);
CREATE INDEX IF NOT EXISTS departures_by_person ON departures (person, at);
-- CO-ADMINISTRATORS, A LICENCE'S OWNERSHIP MOVING AND AN ADMINISTRATOR'S OWN PROOF (migrations/0055_co_admins.sql, whose header says what
-- each holds; core.mjs adminOf, coadmin/add, coadmin/remove, owner/transfer and ownerMoved).
CREATE TABLE IF NOT EXISTS co_admins (
  licence INTEGER NOT NULL,
  person TEXT,
  address TEXT,
  added_by TEXT NOT NULL,
  added_at INTEGER NOT NULL,
  became_at INTEGER,
  CHECK ((person IS NULL) = (became_at IS NULL) AND (person IS NULL) <> (address IS NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS co_admins_by_person ON co_admins (licence, person);
CREATE UNIQUE INDEX IF NOT EXISTS co_admins_by_address ON co_admins (licence, address);
CREATE INDEX IF NOT EXISTS co_admins_by_who ON co_admins (person);
CREATE INDEX IF NOT EXISTS co_admins_by_pending ON co_admins (address);
CREATE TABLE IF NOT EXISTS ownership_moves (
  id INTEGER PRIMARY KEY,
  licence INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('transfer', 'request')),
  from_person TEXT,
  to_person TEXT,
  asked_at INTEGER NOT NULL,
  done_at INTEGER,
  refused_at INTEGER,
  void_at INTEGER,
  mail TEXT,
  lang TEXT,
  week_at INTEGER
);
CREATE UNIQUE INDEX IF NOT EXISTS ownership_moves_open ON ownership_moves (licence) WHERE done_at IS NULL AND refused_at IS NULL AND void_at IS NULL;
CREATE INDEX IF NOT EXISTS ownership_moves_by_to ON ownership_moves (to_person);
CREATE INDEX IF NOT EXISTS ownership_moves_by_from ON ownership_moves (from_person);
CREATE TABLE IF NOT EXISTS admin_lapses (
  id INTEGER PRIMARY KEY,
  licence INTEGER NOT NULL,
  person TEXT,
  address TEXT,
  at INTEGER NOT NULL,
  CHECK ((person IS NULL) <> (address IS NULL))
);
CREATE INDEX IF NOT EXISTS admin_lapses_by_licence ON admin_lapses (licence, at);
CREATE INDEX IF NOT EXISTS admin_lapses_by_person ON admin_lapses (person);
CREATE TABLE IF NOT EXISTS admin_proofs (
  lead TEXT NOT NULL,
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  proved_at INTEGER NOT NULL,
  PRIMARY KEY (lead, licence)
);
CREATE INDEX IF NOT EXISTS admin_proofs_by_person ON admin_proofs (person);
-- A person removed from an ordinary licence (core.mjs person/remove), their address keyed as invites keep it: no admission seats them there
-- until the owner or a co-administrator adds them again by name or address.
CREATE TABLE IF NOT EXISTS licence_exclusions (
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  address TEXT,
  by TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, person)
);
CREATE INDEX IF NOT EXISTS licence_exclusions_by_person ON licence_exclusions (person);
CREATE INDEX IF NOT EXISTS licence_exclusions_by_address ON licence_exclusions (licence, address);
-- A co-administrator's removal (migrations/0056_coadmin_revokes.sql, whose header says what each row holds; core.mjs coadmin/remove and
-- coadminsBecome): no pending address added at or before it makes that person a co-administrator again.
CREATE TABLE IF NOT EXISTS coadmin_revokes (
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (licence, person)
);
CREATE INDEX IF NOT EXISTS coadmin_revokes_by_person ON coadmin_revokes (person);
-- The administrator's card kept on the key that signed it (migrations/0057_directory_cards.sql, whose header says what each row holds;
-- core.mjs licence/admin and directoryOf): that key, bound to nothing, reads the licence's seats and teams while the card is proved.
CREATE TABLE IF NOT EXISTS directory_cards (
  lead TEXT PRIMARY KEY,
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  proved_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS directory_cards_by_person ON directory_cards (person);
CREATE INDEX IF NOT EXISTS directory_cards_by_licence ON directory_cards (licence);
-- The lines telling co-administrators who took the ownership of a licence whose owner was erased (migrations/0058_owner_notes.sql, whose
-- header says what each row holds; `kind`, and what ownership_moves says of a request's email and week, migrations/0072_absent_owner.sql).
CREATE TABLE IF NOT EXISTS owner_notes (
  id INTEGER PRIMARY KEY,
  licence INTEGER NOT NULL,
  person TEXT NOT NULL,
  taker TEXT NOT NULL,
  at INTEGER NOT NULL,
  kind TEXT NOT NULL DEFAULT 'take',
  handle TEXT
);
CREATE INDEX IF NOT EXISTS owner_notes_by_licence ON owner_notes (licence, person);
CREATE INDEX IF NOT EXISTS owner_notes_by_person ON owner_notes (person);
CREATE INDEX IF NOT EXISTS owner_notes_by_taker ON owner_notes (taker);
CREATE INDEX IF NOT EXISTS owner_notes_by_handle ON owner_notes (handle);
-- A Studio computer's own key (migrations/0061_computers.sql, whose header says what each row holds; core.mjs computerNo and freshWithin): a row is
-- made only by a sign-in in the browser, and an ended one never stands again.
CREATE TABLE IF NOT EXISTS computers (
  key TEXT PRIMARY KEY,
  person TEXT NOT NULL,
  lead TEXT NOT NULL,
  platform TEXT CHECK (platform IN ('windows', 'mac', 'linux')),
  fresh_at INTEGER NOT NULL DEFAULT 0,
  proved_at INTEGER NOT NULL DEFAULT 0,
  cert_until INTEGER NOT NULL DEFAULT 0,
  seen_at INTEGER NOT NULL,
  ended_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS computers_by_person ON computers (person);
CREATE INDEX IF NOT EXISTS computers_by_lead ON computers (lead);
CREATE TRIGGER IF NOT EXISTS computers_proof_ended AFTER UPDATE OF proved_at ON bindings WHEN NEW.proved_at = 0 AND OLD.proved_at > 0
BEGIN UPDATE computers SET proved_at = 0, fresh_at = 0 WHERE lead = OLD.lead; END;
CREATE TRIGGER IF NOT EXISTS computers_key_gone AFTER DELETE ON bindings
BEGIN DELETE FROM computers WHERE lead = OLD.lead AND ended_at = 0; END;
-- The keys of a person's copies, kept with their account and sealed under KEEP_KEYS (migrations/0062_store_keys.sql, whose header says what each
-- column holds; core.mjs store/keys), and each time a team leader's were handed out.
CREATE TABLE IF NOT EXISTS store_keys (
  person TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('own', 'company', 'lead')),
  licence INTEGER CHECK ((kind = 'company') = (licence IS NOT NULL)),
  rt TEXT NOT NULL,
  rev INTEGER NOT NULL,
  sealed TEXT NOT NULL,
  sealed_by INTEGER NOT NULL,
  at INTEGER NOT NULL,
  ended_at INTEGER NOT NULL DEFAULT 0,
  unseated_at INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS store_keys_one ON store_keys (person, kind, IFNULL(licence, 0));
CREATE TABLE IF NOT EXISTS store_key_uses (
  person TEXT NOT NULL,
  computer TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS store_key_uses_by_person ON store_key_uses (person, at);
-- A team's key, kept sealed for the computers of the people its leader listed (migrations/0063_team_keys.sql, whose header says what each holds;
-- core.mjs team/key).
CREATE TABLE IF NOT EXISTS team_keys (
  team TEXT PRIMARY KEY,
  epoch INTEGER NOT NULL,
  rev INTEGER NOT NULL,
  sealed TEXT NOT NULL,
  sealed_by INTEGER NOT NULL,
  at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS team_key_people (
  team TEXT NOT NULL,
  person TEXT NOT NULL,
  PRIMARY KEY (team, person)
);
CREATE INDEX IF NOT EXISTS team_key_people_by_person ON team_key_people (person);
CREATE TABLE IF NOT EXISTS team_key_removed (
  team TEXT NOT NULL,
  desk_key TEXT NOT NULL,
  PRIMARY KEY (team, desk_key)
);
CREATE TRIGGER IF NOT EXISTS team_keys_team_gone AFTER UPDATE OF ended_at, licence ON teams WHEN NEW.ended_at > 0 OR NEW.licence IS NULL
BEGIN DELETE FROM team_key_people WHERE team = NEW.team;
DELETE FROM team_key_removed WHERE team = NEW.team;
DELETE FROM team_keys WHERE team = NEW.team; END;
CREATE TRIGGER IF NOT EXISTS team_key_people_gone AFTER DELETE ON admitted_by WHEN OLD.team IS NOT NULL
BEGIN DELETE FROM team_key_people WHERE team = OLD.team AND person = OLD.person
AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.person = OLD.person AND a.team = OLD.team); END;
CREATE TRIGGER IF NOT EXISTS team_key_people_moved AFTER UPDATE OF team ON admitted_by WHEN OLD.team IS NOT NULL AND NEW.team IS NOT OLD.team
BEGIN DELETE FROM team_key_people WHERE team = OLD.team AND person = OLD.person
AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.person = OLD.person AND a.team = OLD.team); END;
-- A team's name as its leader gave it, sealed, its only place (migrations/0065_team_names.sql; core.mjs team/key). The label columns stay empty.
CREATE TABLE IF NOT EXISTS team_names (
  team TEXT PRIMARY KEY,
  sealed TEXT NOT NULL,
  sealed_by INTEGER NOT NULL,
  at INTEGER NOT NULL
);
CREATE TRIGGER IF NOT EXISTS team_names_team_gone AFTER UPDATE OF ended_at, licence ON teams WHEN NEW.ended_at > 0 OR NEW.licence IS NULL
BEGIN DELETE FROM team_names WHERE team = NEW.team; END;
-- An administrator's orders on the members of another leader's team (migrations/0066_people_orders.sql, whose header says what each column holds, invited 0067's and left_at 0076's;
-- core.mjs team/people, people/done).
-- One UTC day's sends of invitation emails, by team, licence and address (migrations/0069_invite_mail.sql).
CREATE TABLE IF NOT EXISTS mail_counts (
  bucket TEXT NOT NULL,
  day INTEGER NOT NULL,
  n INTEGER NOT NULL,
  PRIMARY KEY (bucket, day)
);

CREATE TABLE IF NOT EXISTS people_orders (
  id TEXT PRIMARY KEY,
  licence INTEGER NOT NULL,
  team TEXT NOT NULL,
  person TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('on', 'off')),
  pair TEXT,
  other TEXT,
  by TEXT NOT NULL,
  at INTEGER NOT NULL,
  done_at INTEGER NOT NULL DEFAULT 0,
  quiet INTEGER NOT NULL DEFAULT 0 CHECK (quiet IN (0, 1)),
  why TEXT,
  move TEXT,
  was TEXT,
  invited INTEGER NOT NULL DEFAULT 0 CHECK (invited IN (0, 1)),
  left_at INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS people_orders_one ON people_orders (team, person);
CREATE INDEX IF NOT EXISTS people_orders_by_person ON people_orders (person);
CREATE INDEX IF NOT EXISTS people_orders_by_licence ON people_orders (licence, done_at);

-- A catalog offered to a team led by somebody else, and the ended permissions a relay has yet to be told of (migrations/0070_catalog_offers.sql, whose
-- header says what each column holds; core.mjs catalog/offers).
CREATE TABLE IF NOT EXISTS catalog_offers (
  id TEXT PRIMARY KEY,
  licence INTEGER NOT NULL,
  catalog TEXT NOT NULL,
  sealed TEXT NOT NULL,
  sealed_by INTEGER NOT NULL,
  author TEXT NOT NULL,
  author_person TEXT NOT NULL,
  box TEXT NOT NULL,
  team TEXT NOT NULL,
  via TEXT NOT NULL CHECK (via IN ('author', 'admin')),
  offered_by TEXT,
  at INTEGER NOT NULL,
  accepted_at INTEGER NOT NULL DEFAULT 0,
  ended_at INTEGER NOT NULL DEFAULT 0,
  ended_by TEXT CHECK (ended_by IN ('author', 'admin', 'leader', 'declined', 'key', 'role', 'team'))
);
CREATE UNIQUE INDEX IF NOT EXISTS catalog_offers_one ON catalog_offers (team, catalog) WHERE ended_at = 0;
CREATE INDEX IF NOT EXISTS catalog_offers_by_author ON catalog_offers (author);
CREATE INDEX IF NOT EXISTS catalog_offers_by_licence ON catalog_offers (licence);
CREATE TABLE IF NOT EXISTS author_ends (
  id TEXT PRIMARY KEY,
  rt TEXT NOT NULL,
  url TEXT NOT NULL,
  licence INTEGER NOT NULL,
  at INTEGER NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  next_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS author_ends_by_next ON author_ends (next_at);
CREATE TRIGGER IF NOT EXISTS catalog_offers_over AFTER UPDATE OF ended_at ON catalog_offers WHEN OLD.ended_at = 0 AND NEW.ended_at > 0 AND NEW.accepted_at > 0
BEGIN INSERT OR REPLACE INTO author_ends (id, rt, url, licence, at) SELECT NEW.id, t.rt, t.url, NEW.licence, NEW.ended_at FROM teams t WHERE t.team = NEW.team AND t.rt IS NOT NULL AND t.url IS NOT NULL; END;
CREATE TRIGGER IF NOT EXISTS catalog_offers_key AFTER INSERT ON freed_desks
BEGIN UPDATE catalog_offers SET ended_at = NEW.at, ended_by = 'key' WHERE author = NEW.desk_key AND ended_at = 0; END;
CREATE TRIGGER IF NOT EXISTS catalog_offers_key_later AFTER UPDATE OF at ON freed_desks WHEN NEW.at > OLD.at
BEGIN UPDATE catalog_offers SET ended_at = NEW.at, ended_by = 'key' WHERE author = NEW.desk_key AND ended_at = 0; END;
CREATE TRIGGER IF NOT EXISTS catalog_offers_unbound AFTER DELETE ON bindings
BEGIN UPDATE catalog_offers SET ended_at = MAX(at, accepted_at, CAST(strftime('%s', 'now') AS INTEGER) * 1000), ended_by = 'key' WHERE author = OLD.lead AND ended_at = 0; END;
-- An author who leads no more on that licence: taken off its team leaders, or, where its seats follow Entra, signed in without the role.
CREATE TRIGGER IF NOT EXISTS catalog_offers_role AFTER DELETE ON lead_names WHEN EXISTS (SELECT 1 FROM licences l WHERE l.id = OLD.licence AND l.seat_source = 'admit' AND l.owner IS NOT OLD.person)
BEGIN UPDATE catalog_offers SET ended_at = MAX(at, accepted_at, CAST(strftime('%s', 'now') AS INTEGER) * 1000), ended_by = 'role' WHERE licence = OLD.licence AND author_person = OLD.person AND ended_at = 0; END;
CREATE TRIGGER IF NOT EXISTS catalog_offers_role_entra AFTER UPDATE OF roles ON persons WHEN (IFNULL(OLD.roles, 0) & 2) = 2 AND (IFNULL(NEW.roles, 0) & 2) = 0
BEGIN UPDATE catalog_offers SET ended_at = MAX(at, accepted_at, CAST(strftime('%s', 'now') AS INTEGER) * 1000), ended_by = 'role' WHERE author_person = NEW.person AND ended_at = 0
  AND licence IN (SELECT id FROM licences WHERE seat_source = 'entra'); END;
CREATE TRIGGER IF NOT EXISTS catalog_offers_team AFTER UPDATE OF person, ended_at ON teams WHEN NEW.person IS NOT OLD.person OR (NEW.ended_at > 0 AND OLD.ended_at = 0)
BEGIN UPDATE catalog_offers SET ended_at = MAX(at, accepted_at, CAST(strftime('%s', 'now') AS INTEGER) * 1000), ended_by = 'team' WHERE team = NEW.team AND ended_at = 0; END;
