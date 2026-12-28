/* THE LICENCE SERVICE'S CORE (board 936, S4: the plan's L2 and L3, with three settlements
 * and the test architect's A1 to A4).
 *
 *     import { makeService } from "./core.mjs";
 *     const service = makeService({ rules, roots, clock });   // worker.mjs passes the pinned engine's rules
 *     const response = await service.fetch(request, env);      // env: DB (D1), SERVICE_KEY, DELEGATION and HASH_KEY (secrets)
 *
 * THE CRITERION: a customer who buys or starts a trial ends up, with no hand of ours, holding a licence Studio accepts
 * and a relay grant the relay accepts, renewed quietly while the licence is paid; and nothing on the network can mint
 * either, extend one, or learn more than the Privacy paragraph says.
 *
 * THE ROUTES, every one a POST of a JSON body under the Worker's API_PREFIX, over https, with no query. API_PREFIX is a
 * variable of wrangler.toml naming its route's own path (staging's /licence-staging/v1/, the ruling on the test
 * architect's C5), and with none set the Worker answers under /licence/v1/, Studio's production address (src/wire.cjs):
 *   check            {lead, t, sig[, proofs]}             the quiet check: the licence, a fresh grant while paid, the revoked keys
 *   grant             {lead, proof, t, sig}                a fresh grant, to a desk proving it holds a team proof key
 *   signin            {provider, idToken, lead, t, sig[, seed]}  a person's ID token seats them as a lead and binds the key
 *   signin/renew      {provider, idToken, lead, t, sig}    a refreshed ID token proves the person of the key's lead seat again
 *   signin/desk       {provider, idToken, desk, t, sig[, seed][, pooled][, mark]}  a desk signs its person in itself, or renews, signed
 *                                                          by its own key: a desk seat where a licence admits them, and a seat
 *                                                          certificate with the licence's doors and their signature
 *                                                          (doorsSig), or none and the person's code; pooled, only ever true,
 *                                                          from a desk whose machine policy sets NonPersistent; mark, optional
 *                                                          64-hex opaque machine mark, taking over that machine's live place
 *   signout/desk      {desk, t, sig}                       a desk signs out, signed by its own key: its place among its person's
 *                                                          desks is freed at once and its renewal no longer taken; the seat
 *                                                          stays the person's; answered alike whether or not the key held one
 *   licence/admin     {provider, idToken, lead, t, sig[, seed]}  the administrator of a licence whose seats follow Entra reads
 *                                                          its seats bought and in use, its desks waiting and its dates; binds nothing
 *   person/admit      {person, lead, t, sig}               a lead of a licence admits a person to it by the pseudonym on it that its
 *                                                          list gave (board 1017); {code, lead, t, sig}, by their sign-in code, stays
 *                                                          only while a Studio in use still sends it
 *   person/withdraw   {person, lead, t, sig}               a lead withdraws its own admission of a person by name from its
 *                                                          licence, by the per-licence pseudonym; where no other lead's stands,
 *                                                          the "person:" row goes and their desk seats there are freed; answered
 *                                                          alike whether or not the person was admitted so (the owner's or a
 *                                                          co-administrator's removal is person/remove)
 *   person/list       {lead, t, sig}                       a lead of a licence asks for the people of the organisations it
 *                                                          admits whose desks signed in within LIST_DAYS, by code and pseudonym
 *   door/set          {lead, t, doors, closed?, sig}       a lead sets the doors of the relay teams it leads on its licence, each
 *                                                          {team, rt, url, keyId, box}, and closes those of the teams `closed`
 *                                                          names; a door neither names stands, another lead's is untouched, and
 *                                                          a lead whose seat lapsed or was freed may still close (the
 *                                                          door-finding, below)
 *   seat/list         {lead, t, sig}                       the licence's owner asks for its lead seats, each by pseudonym (and its
 *                                                          code); another lead is answered each seat's pseudonym and code alone
 *                                                          (decision 29 (b)); the codes leave with the code routes
 *   seat/list         {q, lead, t, sig}                    the owner or an administrator finds the seated people whose name or
 *                                                          address begins with q, at most FIND_MAX
 *   seat/free         {kind, person, lead, t, sig}         the owner, or a lead who admitted that person, frees a desk seat at
 *                                                          once, by the person a seat certificate names (anyone else's desk
 *                                                          seat here: 403 "not-yours"; an asker with no current lead seat: 403
 *                                                          "not-lead"); the owner frees a lead seat, by the pseudonym seat/list
 *                                                          gave, or by its code while a Studio in use still sends it
 *   store/grant       {desk, rt, lead, t, sig[, company, replace]}  a desk its sign-in seated within the hour asks its person's store grant for
 *                                                          the store's lead key S, and its store certificate; the service keeps
 *                                                          which relay team is the person's store, and with replace ends the older (A
 *                                                          PERSON'S STORE, below)
 *   store/end         {desk, rt, t, sig}                   a signed-in desk ends its person's store everywhere; answered alike
 *                                                          whether or not it was theirs, and "signin" where the desk holds no place
 *   store/studio      {lead, desk, rt, store, t, sig[, company, replace]}  a seated team leader's Studio asks its person's store grant
 *                                                          for S (store) and a store certificate for its own key there (desk), signed by
 *                                                          its signing key (lead); refused "signin" where its person holds no lead seat
 *   store/keys        {from, key, kind, act, t, sig[, keys, base, computer, csig]}  a signed-in desk or Studio reads, gives, replaces or ends
 *                                                          the keys of one of its person's copies (THE KEYS KEPT WITH THE ACCOUNT, below)
 * THE ONE ACT (part S2; each route's own comment says the rest): ask {kind, key, licence, lead, t, sig[, team]}, a signed-in person's press;
 * ask/refuse {ask, lead, t, sig} by a lead, or {kind, key, t, sig}, the asker taking it back; invite and invite/withdraw {address, lead, t, sig[, team]}; and person/admit {ask, lead, t, sig[, team]}
 * beside its code form; invite/decline {licence, from, lead, t, sig}, a team leader whom an invitation cannot move turning it down. invite takes lang too, and answers whether its email went (mail.mjs); licence/set {inviteDomains, lead, t, sig} sets
 * the other domains an invitation may be emailed to, never a public mail service. A personal account's licence may invite any address.
 * licence/set {statsPeople, lead, t, sig} by the owner or a co-administrator chooses whose figures team leaders see; check, signin and
 * signin/renew answer it as statsPeople, and org/teams to the administrators.
 * seat/desk, once a lead's forward of a desk's token, is no route now: it is answered "not there" (404), as any unknown route is.
 * So is the front door (activate, activate/email, activate/confirm, trial, trial/confirm): a purchase key, an emailed code
 * and a trial by code bind nothing, since signing in is the only way to hold a paid seat.
 *   coadmin/add       {person | address, lead, t, sig}     the owner or a co-administrator adds a co-administrator, by the pseudonym
 *                                                          seat/list gave, or by an address whose person becomes one at their first
 *                                                          Studio sign-in with it vouched; no mail is sent
 *   coadmin/remove    {person | coadmin, lead, t, sig}     the owner or a co-administrator removes one, by pseudonym or a pending one's
 *                                                          handle; their seat, teams and work stay
 *   person/remove     {person, lead, t, sig}               the owner or a co-administrator removes a person from an ordinary licence:
 *                                                          seat freed, admissions ended, their organisation's admission excluded
 *   owner/transfer    {to, lead, t, sig}                   the owner transfers the licence to a co-administrator, done at the new
 *                                                          owner's next signed-in open, lapsing after PENDING_DAYS
 *   owner/transfer/cancel {to?, lead, t, sig}              the owner cancels the open transfer, the one to `to` alone where it is named
 *   lapse/dismiss     {lapse, lead, t, sig}                an administrator dismisses a lapsed address, the owner a lapsed transfer, seat/list shows;
 *                                                          or a co-administrator closes their own line telling who took the ownership, or
 *                                                          anyone their own telling what came of a request for it, administering it or not
 *   owner/take        {lead, t, sig}                       a co-administrator of a licence whose owner was erased becomes its owner at once
 *   owner/request     {lang, lead, t, sig}                 a co-administrator asks for the ownership of an owner who does not sign in
 *   team/key          {lead, team, epoch, rev, key, people, removed, t, sig, computer, csig[, name]}  a leader's Studio gives its team's key for
 *                                                          the computers of the people listed (A TEAM'S KEY, below), and the team's name (TEAMS' NAMES)
 *   admin/keep        {after, t, sig}                      the vendor's root walks the rows sealed under KEEP_KEYS, sealing again each not under
 *                                                          its present version; counts alone (scripts/keep-keys.mjs)
 *   admin/org         {provider, org, t, sig}              the vendor's root asks for an organisation as admits keeps it
 *   person/erase      {provider, idToken, key, seed, t, sig}  a person, proved by a fresh token bound to the asking key, has
 *                                                          everything the service keeps about them erased at once (erase.mjs)
 * and two GETs with no body, which sign nothing (board 991, below):
 *   note/desk         the desk's version note, as NOTE_DESK holds it
 *   note/studio       Studio's version note, as NOTE_STUDIO holds it
 * `sig` is Ed25519, 128 hex, over requests.mjs's bytes for the route, which begin with the route's own line; `t` is the
 * caller's clock in ms and must be within the relay's call skew of ours; a signed request is answered once. The lead's
 * key signs every request but the grant fetch, which the proof key signs: the lead's own, or one the lead registered at a
 * check (settlement 3, and the test architect's condition (4): the lead's public half leaves the team in every audit
 * pack, so it alone proves nothing).
 *
 * WHAT IS SIGNED HERE, with the service key the root delegated, and never anything else: a format-3 licence carrying the
 * delegation in `via`, or a trial's licence carrying it (below), as src/licence.mjs verifyLicence accepts either (S1), its
 * bytes the pinned catalog fold; a relay grant carrying the delegation in `via`, as the pinned relay's grantWhy
 * accepts it, its bytes the pinned grantBytes; and a desk's seat certificate (below), under the delegation's "licence", its
 * bytes requests.mjs seatCertBytes, with the doors handed beside it, their bytes seatDoorsBytes.
 * Both forms reach this file as `rules` from worker.mjs, which takes them from the pin, so nothing here retypes a byte.
 * The service key and the delegation are Worker secrets (SERVICE_KEY, the PKCS#8 of the Ed25519 key in hex; DELEGATION,
 * the root-signed document as JSON); the delegation is made by the root offline (tools/sign.mjs delegate) and never here.
 * A service whose delegation is not the root's, does not certify its key for both uses, or is not running now answers
 * every route `unavailable` and signs nothing. So does one without HASH_KEY (below).
 *
 * A TRIAL GETS A GRANT AND A TRIAL'S LICENCE (decisions: "trials are signed licences too", 2026-09-24 02:03 and
 * 2026-10-06 21:26). A trial is signed in its own kind, "etiuda-studio-trial-license", with `ends`, the trial's end in ms,
 * inside the signature; Studio judges it (src/licence.mjs), keeps what it says for its cover, and works on its seat certificate. The
 * sign-in and every quiet check of a trial hand it over, re-signed with the day's `issued` and the end unchanged.
 *
 * THE VERSION NOTES (board 991; each program reads a small signed version note (form B) from
 * etiuda.dev). The vendor signs a note offline with the root (tools/sign.mjs note) and the deploy puts it as a Worker secret,
 * NOTE_DESK or NOTE_STUDIO, as REVOKED is put. note/desk and note/studio serve it as it was handed, byte for byte, to a GET with
 * no query, rate limited per IP like every route; one that is unset, empty or longer than rules.noteMax bytes is "not there" (404).
 * The service signs nothing in a note and judges nothing of it, and no route writes one: each program verifies it under the
 * root's public half with the pinned engine's reader, so a service
 * that serves a wrong note, an old one or none changes nothing an app shows but "not there".
 *
 * THE REVOKED KEYS (audit 6; S6) reach Studio through the quiet check, and a desk through signin/desk (its 200s and its 403
 * "signin"): REVOKED, when set, is the root-signed list of service keys whose licences Studio refuses and whose certificates
 * a desk reads as lapsed (src/licence.mjs, "etiuda-revocations"), made offline as the delegation is and handed as it stands. The service signs nothing in it and judges nothing of it; Studio judges it under the root and keeps
 * the newest it has seen, so a service that hands an older list, or none, takes nothing back.
 *
 * EVERY DECISION ABOUT WHO HOLDS WHAT IS ONE STATEMENT OR ONE BATCH (A4): a sign-in seat and its token's first use (one
 * batch), a trial once per person (one INSERT, by a unique index), a seat freed by its owner (one UPDATE naming the owner).
 * Nothing reads and then writes on a decision: where a read answers early, the statement that writes holds the same
 * condition again.
 *
 * ABUSE BOUNDS (A3): a request that could teach a guess something is answered alike whatever the cause; every route is rate
 * limited per hour (LIMITS): a desk's or Studio's signed call by the key that signs it, per IP only where that signature does not hold.
 *
 * PRIVACY: D1 keeps hashes of IPs, the organisation and seat count a licence names, dates, and the public halves of Studio
 * keys. For sign-in it keeps, keyed under HASH_KEY: each seat's person (iss and sub),
 * Entra's tenant and object ids beside it, the organisations a licence admits, a licence's owner (a person), the desks'
 * public keys and the organisation each desk's person signed in from; and in the clear each person's sign-in code, a random pseudonym that says nothing of the person. An ID
 * token is checked and discarded, never kept: its hash is kept, keyed, only in the replay record, until the token expires. Of the token's claims
 * the person's name, address and the provider's vouching are kept in the clear on persons (option A, 2026-11-16 21:21; identOf); a lead's
 * typed invitation keeps an address in the clear for INVITE_DAYS, and an ask its person, lead and team for ASK_DAYS.
 * What the front door wrote before (a purchase key's and an address's hashes, a trial's address and domain) is read by no
 * route, and the codes and the outbox it kept are emptied by the retention purge. For each
 * relay team a lead keeps, beside its licence, the team's door (below): the relay's address, the team's two random ids and the
 * lead's two public keys, and nothing else. For a payment (pay.mjs) it keeps the provider's subscription and payment ids beside
 * the licence, the paying person as seats keeps one, the seats each subscription bought, and each notification's id, type, time and
 * outcome; no address, name or amount. Nothing is logged here. Nothing about a person is kept without an end: a person removed from a
 * licence has their rows on it gone REMOVAL_DAYS after, one who asks has them gone at once, and purgeRetention ends the rest.
 *
 * THE DOOR-FINDING (board 980; agreed: the service may keep each team's relay address, and
 * the lead's two public keys beside it). The criterion: an agent
 * can log in to their own licensed Etiuda from any computer. A lead's Studio sets, by door/set, the doors of the
 * relay teams it leads while it is signed in: each team's id, its relay team id, the relay's address, the lead key's id (its
 * canonical id, leadKeyId of the signer, and no other) and the lead's box. A desk this service certifies is handed, in its
 * signin/desk answer, the doors on the licence its certificate names whose lead still leads it now (leadOf's conditions, read
 * at the handing), so a new computer finds its team with no invitation and takes the lead's keys from here, never from the relay.
 * Admission stays the lead's: a door only lets a certified desk ask. Both ids are kept because the lead admits a request only
 * where it names the team's own id (Studio src/join.mjs) and the relay knows the team only by its relay id, a separate random one.
 *
 * A PERSON'S STORE (section 14.12; sync that is secure and seamless, working automatically in the
 * background, with no complexity placed on the user). The relay holds the sealed copy, and its key is here alone, sealed (store/keys, below), or in
 * the person's own Microsoft or Google folder for a desk from before that. The service signs three things for it, each in the pinned relay's own form: the
 * store grant (store/grant), for the person's mark and the lead key S the desk names, while the person holds a seat; the store
 * certificate, beside the grant to a desk its own sign-in seated within the hour (it asks right after each renewal), the desk key and
 * the person's mark for one day, without which the relay opens no session of the store; and the store-end notice, posted to the relay's
 * notice route, the one thing that ends a store there. A STORE IS KEPT WHILE ITS PERSON'S SEAT IS HELD: a company store's on its licence, a
 * person's own on any. A seat ends only by a removal, a lost Entra role or its licence's end, never by absence, so nothing here reads when a
 * computer was last seen, signed in or signed out. The store ends STORE_KEEP_DAYS after the daily run that first saw no seat held,
 * STORE_TRIAL_KEEP_DAYS where what ended is a trial by its own end, and a seat held again in time clears the count (storeEnds). It ends at
 * once only where its person ends it, erases their data, or makes a newer one that replaces it. The stores table keeps the relay team id,
 * the person (keyed), their code, S's public half, that count and, for a company store, its licence; an ended row goes once the relay has
 * taken its notice, and one not taken is posted again at the Worker's schedule. The person's MARK is the keyed hash
 * of their code under HASH_KEY (KEYED.storeMark, storeMarkOf): the relay keeps and compares it and is never sent the code.
 *
 * THE KEYS KEPT WITH THE ACCOUNT (store/keys; keep.mjs): the two keys of a person's copy, its relay team and that relay's address, one row for each
 * KIND of copy, so signing in on a new computer is enough to open it. "own" is the person's synced copy, "company" the one tied to a licence, and
 * "lead" a team leader's signing key, teams and books of people, never a catalog, which a desk is neither asked nor told of. The rows are sealed
 * under KEEP_KEYS; the relay holds the copies and no key, so neither alone opens anything. Keys are handed only to a computer whose own person
 * signed in on it in the browser within FRESH_MS. A row goes with its store: own and company as a store ends (above); lead is kept while its
 * person holds a seat, then STORE_KEEP_DAYS, or RETENTION_DAYS while a team of theirs stands. An erased person's go in the erasure's own batch.
 *
 * TEAMS' NAMES (team/key with `name`; teamNames): a team's name as its leader last gave it, sealed the same way in team_names and held nowhere else,
 * so no door, order or record keeps one past the team's end. It is in the answers to the licence's administrators, to a leader giving up or taking
 * over the team or some of its people, and to those invited to it, asking to join it or choosing a team, and in no other. No name given is null.
 *
 * A TEAM'S KEY (team/key; teamKeyFor), sealed the same way: the key a team's catalog is sealed with, its epoch, the people it may be handed to and
 * the computers taken off the team, as the leader's Studio last sent them, a newer list replacing all of it at once. signin/desk hands it as teamKey
 * beside the team's door, only at a sign-in in the browser, to a computer not taken off, whose person is on the list and admitted to that very
 * team now; every other computer has it from the leader's Studio through the relay. A person is struck from a team's list in the act that ends
 * their admission to it, and the key goes as the team ends, moves to another leader or is left on no licence.
 *
 * KEYED HASHES (the test architect's C1 on S4): every IP and answered request is kept as HMAC-SHA-256 under HASH_KEY, a
 * third Worker secret of 32 random bytes in hex that the vendor's one command makes and puts (tools/sign.mjs secrets), never as
 * a plain hash, so a leaked table cannot be read back by hashing guesses. The hashes a signed request's bytes carry stay
 * plain (requests.mjs), since Studio computes them and holds no secret; they are compared, never kept.
 *
 * SIGN-IN (board 980; decision 15, which replaces 13's trial once
 * per organisation). A seat is a named person, proved by an OpenID Connect ID token their own provider signed, never by a
 * key or an address, and proved again at least every PROOF_DAYS:
 *   - THE PROVIDERS ARE CONFIGURATION (PROVIDERS, a variable of wrangler.toml, over PROVIDER_DEFAULTS): an id, the issuer or
 *     issuers (Microsoft's templated by {tenantid}), the published keys' address, the client id tokens must be for, the claim
 *     naming the organisation and the value of it that marks a personal account. A third provider is one more entry. One
 *     with no client id is not trusted.
 *   - THE TOKEN is judged here by the runtime's own crypto.subtle: RS256 alone, by a key the provider publishes (cached by
 *     its HTTP cache headers within KEYS_TTL_MIN and KEYS_TTL_MAX, an unknown kid fetching once at most every
 *     KID_REFRESH_MS), its issuer exact (Microsoft's {tenantid} replaced by the token's own tid, a GUID, and the key's own
 *     issuer the same), its audience the client id, unexpired, not before its nbf, issued no later than now, and its nonce
 *     where the caller gives one. The token is checked and discarded; it answers once, its keyed hash in the replay record
 *     until it expires. What is kept of it is keyed: the person is (iss, sub), Entra's tid and oid beside it.
 *   - ORGANISATIONS: a licence admits organisations (the admits table): a tenant or a domain keyed under HASH_KEY
 *     (KEYED.org), which the vendor's attach script learns through admin/org, signed by the root, never holding HASH_KEY; a
 *     person, "person:" and their keyed hash (a personal account is its own organisation, a licence's owner is admitted so,
 *     and so is anyone a lead admits by their code through person/admit, until every lead who admitted them withdraws them
 *     through person/withdraw, the one admission a route ever deletes; admitted_by keeps which leads admitted whom). "personal", which once let a lead forward desks of
 *     that provider's personal accounts, is read by no route now and never seats anyone (so nobody signs in onto a stranger's
 *     licence). One organisation holds one paid licence: a second order raises its seats and dates in place, and its id stays
 *     (scripts/attach-seats.mjs).
 *   - THE SEAT, one per person whichever program they use, follows the organisation's current licence (paid before trial, then
 *     the latest paid date), at sign-in and at every quiet check, counted against `seats` inside one statement; leading a team
 *     is a role the seat's person holds (leadsOn), never a seat of its own. A seat counts while seen within its licence's
 *     grace_days and proved within PROOF_DAYS, and stays while it counts; a seat freed by a lead or the owner is unseen and
 *     unproved at once, is
 *     taken again only by its person's fresh proof, and goes REMOVAL_DAYS after unless taken so (removals, purgeRetention); one person's Studio keys are at most DEVICES_PER_SEAT, the one unseen
 *     longest released.
 *   - PROOF AGAIN (decision 15 item 1): signin, signin/renew and signin/desk set a seat's proved_at. The quiet check never
 *     proves: from PROOF_ASK_DAYS it answers proof "due", and from PROOF_DAYS, or for a freed seat, it answers "signin" and
 *     takes, moves and grants nothing; the grant fetch refuses such a key and its desks alike. A refreshed token carries no nonce, so signin/renew binds it by four conditions
 *     together: signed by the key already bound through that person, the token's person the seat's, iat within
 *     RENEW_IAT_MS, and first use; a freed seat is not renewed. A lead's catalogs stay on their computer throughout.
 *   - A PERSON HAS A CODE (persons): 16 Crockford symbols, random, made at their first sign-in, lead or desk, and kept for
 *     good; a lead seat's code is its person's. The check and the sign-ins answer it as `me`, with `owner`, and a lead's
 *     answers carry `ref`, its licence's public reference (a keyed hash of its id), which a seat certificate names; the
 *     owner's seat/list names the licence's lead seats by code, seat/free frees one by it, and person/admit admits by it.
 *   - A TOKEN IS BOUND TO THE KEY THAT SIGNS (the join of stages 1 and 2): Studio asks the provider for a nonce that is
 *     requests.mjs signinNonce(lead, seed) and sends the seed beside the token; a token signs in only where its nonce is the
 *     one the signed lead and the seed make, so one captured for one Studio key is refused for another. The nonce is
 *     required: a token with none, or a body with no seed, is refused alike as "token".
 *   - THE DESK SIGNS IN ITSELF (decision 18): signin/desk is signed by the desk's own key, never by a lead, and its
 *     first sign-in's token must carry signinNonce(desk, seed), so a token captured for one desk is no token for another.
 *     A body with no seed is the desk's renewal, by a lead's four conditions: a desk key held for that person (person_desks,
 *     recorded at a first sign-in), the token's person, iat within RENEW_IAT_MS, and first use; a renewal of a seat its lead
 *     freed is "signin". The service, never the desk, chooses the licence: the organisation's, else one admitting the person
 *     by name, else a desk-only licence they own. One person holds at most DESKS_PER_PERSON desks seen within the grace: the newest
 *     sign-in wins (the owner's decision), a fourth's sign-in taking the place of the desk seen longest ago in the batch that seats
 *     it, and that desk's renewal refused as "replaced", so it learns at its next start, when it renews; their pooled desks (a
 *     sign-in with pooled: true, signed under its own line) hold one place between them, each new one taking it over from the last
 *     (section 12.2 point 3). Where no licence admits them the answer is no
 *     certificate and their code, to give a lead.
 *     A desk's sign-out (decision 20 (a)) frees that computer's place among the three at once and ends its renewal; the
 *     person's seat on the licence stays theirs, and only an interactive sign-in takes the place again.
 *   - THE LEAD'S LIST (decision 20 (c)): person/list names, by code and per-licence pseudonym, the people whose desk
 *     signed in within LIST_DAYS from an organisation the lead's licence admits, kept keyed beside the desk (person_desks.org).
 *     A personal account has no organisation and is never listed: it reaches a lead by an invitation or by its code.
 *   - THE SEAT CERTIFICATE is all a lead ever sees of a desk's person: the licence's public reference, the desk key, the
 *     per-licence pseudonym of the person, their code, issued, and until, the earliest of PROOF_DAYS ahead, the licence's
 *     paid date and a trial's end; signed by the service key with the delegation in `via`. No token, name or address.
 *   - A TRIAL: a lead's first sign-in where no licence admits them starts a TRIAL_DAYS trial licence, once per
 *     TRIAL_ONCE_PER (one statement, by a unique index), answered with a trial licence and a grant. Once per person, it is owned
 *     by its person and admits only them, so it never stands in an organisation's way; its lead admits others by their code.
 *     When the owner's organisation pays, the attach supersedes the trial and moves their seat and keys. A desk's first
 *     sign-in starts the desk's trial instead, under its own unit (DESK_TRIAL), with one seat. One trial per person for both
 *     programs: a start under either unit is refused where the other was had, and Studio's sign-in makes the desk's trial its own.
 *   - REFUSALS, each one body whatever the cause: "token" (a bad, expired, replayed or foreign token, or a renewal that
 *     does not bind), "no-licence" (no licence admits this person's organisation, its trial had), "full" (no seat of that
 *     kind is free), "signin" (the seat was freed, or its proof lapsed), for a Studio's sign-in "other-account" (its key leads on a
 *     running paid licence through another person, and this one would take it elsewhere: keyHeld), and for a desk's renewal "replaced"
 *     (a newer sign-in took its place among its person's three). A refused attempt leaves its token unspent, but for "replaced", a true
 *     refusal that spends it.
 *
 * A LICENCE WHOSE SEATS FOLLOW ENTRA (decision 49, held for a ruling; section 11 of the lead engineer's design).
 * The criterion: "a large company's IT decides, in tools it already uses and without touching each computer, who may use
 * Etiuda, in which role and with which account". A licence's seat_source is "admit" (everything above) or "entra", which only
 * scripts/attach-seats.mjs --entra-roles sets. On an "entra" licence the token's app roles alone decide a seat (rolesOf, failing
 * closed): Etiuda.Lead a lead seat, Etiuda.Agent or Etiuda.Lead a desk seat, Etiuda.Admin none but the card licence/admin reads.
 * For a person of its tenant no admission, naming, switch or trial is read or started; a token without the role frees the seat it
 * proves and answers "no-role"; the person, list and seat routes answer "managed" and change nothing. Its seats count, and its desks'
 * certificates run, ENTRA_PROOF_DAYS from their last proof.
 */
import * as Q from "./requests.mjs";
import { makePayRoute, inForceCol, inForceOf, buyerFacts, payingWhere, paidDayOf, HELD_SHOWN_DAYS } from "./pay.mjs";
import { paddleProvider } from "./pay-paddle.mjs";
import { stripeProvider, stripePortal } from "./pay-stripe.mjs";
import { keepOf, keepVersions, sealKeep, openKeep, storeKeysBound, teamKeyBound, teamNameBound, catalogNameBound } from "./keep.mjs";
import { eraseStatements, oneInvite, NAMES_LEFT, FREED_UNTIL_MERGED, PLACE_LEFT } from "./erase.mjs";
import { REMOVED_LEAD, LEFT_BY, tookOver, TOOK_ACTS, statement } from "./attach.mjs";
import { mailSetup, mailSends, sendable, listed as mailListed, countedAs, plainName, invitationMail, ownerAskedMail, asciiDomain, publicDomain, domainList, sendOne, LANGS, PER_DAY, PERSONAL_PER_DAY, SENDER_NAME } from "./mail.mjs";

const API = "/licence/v1/";
/* The Test Service's path, wrangler.toml's API_PREFIX for the staging Worker: onTestService matches it exactly. */
const API_STAGING = "/licence-staging/v1/";
/* The path the Worker answers under: API_PREFIX where wrangler.toml sets one, else Studio's production path; a value of any
   other shape is a misconfigured Worker, which answers every route "unavailable". */
const PREFIX_RE = /^\/[a-z][a-z0-9-]{0,40}\/v1\/$/;
function apiPrefixOf(env) {
  const p = env ? env.API_PREFIX : undefined;
  if (p === undefined || p === null || p === "") return API;
  if (typeof p !== "string") return null;
  if (!PREFIX_RE.test(p)) return null;
  return p;
}
/* THE TEST SERVICE: the Worker whose wrangler.toml names API_STAGING exactly; any other path, production's or one to come, is not it.
   Deployment config alone decides it; nothing a request carries does. */
const onTestService = env => apiPrefixOf(env) === API_STAGING; /* plant:test-service-trial */
/* The relay this Worker's stores live on: the staging relay on the Test Service, else production's. */
const relayOf = env => (onTestService(env) ? DOOR_RELAYS_STAGING[0] : DOOR_RELAYS[0]);
const LICENCE_KIND = "etiuda-studio-license", LICENCE_FORMAT = 3, LICENCE_SIG_ALG = "Ed25519";
/* A trial's licence: src/licence.mjs TRIAL_KIND and TRIAL_FORMAT, held equal by tests/licence-service.mjs. */
const TRIAL_KIND = "etiuda-studio-trial-license", TRIAL_FORMAT = 1;
/* What a route answers in `ended` for a paid licence past its paid end (signedIn, check), beside a refund's "refunded":
   src/licence-client.mjs PAID_ENDED, held equal by tests/licence-service.mjs. */
const PAID_ENDED = "expired";
const GRANT_KIND = "etiuda-relay-grant", GRANT_SIG_ALG = "ed25519";
const DELEGATION_KIND = "etiuda-delegation";
/* The EULA's three devices per seat and Studio's fourteen-day trial: src/licence.mjs DEVICES_PER_SEAT and TRIAL_DAYS, held
   equal by tests/licence-service.mjs, since the Worker cannot load that file. */
const DEVICES_PER_SEAT = 3, TRIAL_DAYS = 14;
const HOUR = 3600000, DAY = 24 * HOUR;
const BODY_MAX = 8192, PROOFS_MAX = 32;
/* A team's list (team/key): as many people, and as many computers taken off it, as a relay team holds keys, and the larger body they need. */
const TEAM_LIST_MAX = 1000, BODY_MAX_OF = Object.freeze({ "team/key": 160 * 1024, "person/picture": 12 * 1024, "seat/stay": 1024 * 1024 }); /* seat/stay names every person kept */
/* The people one person/pictures names at most. */
const PICTURES_MAX = 50;
/* A picture's hash beside a name, where a picture is kept. */
const pictureSaid = hash => (typeof hash === "string" ? { picture: hash } : {});
/* Base64 of the canonical shape as its bytes, else null. */
const base64Bytes = v => (v.length > 0 && v.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(v) && btoa(atob(v)) === v ? Uint8Array.from(atob(v), x => x.charCodeAt(0)) : null);
/* WHOM THE ADMINISTRATION'S PEOPLE ARE (org/people, and their pictures), ?1 the licence: everyone with a seat, an admission, the owner and
   each co-administrator, but anyone removed from the licence. */
const ORG_IDS = "WITH ids AS (SELECT person FROM seats WHERE licence = ?1 UNION SELECT person FROM admitted_by WHERE licence = ?1 "
  + "UNION SELECT owner FROM licences WHERE id = ?1 AND owner IS NOT NULL UNION SELECT person FROM co_admins WHERE licence = ?1 AND became_at IS NOT NULL) ";
const ORG_KEPT_IN = "NOT EXISTS (SELECT 1 FROM licence_exclusions x WHERE x.licence = ?1 AND x.person = i.person) ";
/* THE ADDRESS'S CEILINGS, per hour, one per kind of caller behind one address. On a signed route each bounds the calls whose signature does
   not hold, and below it such a call is answered with its own reason; a note carries no signature, so there it bounds every look. */
const ADDRESS_DESKS = 12000; /* a route every desk calls: its sign-in, sign-out, store, ask and note */
const ADDRESS_STUDIOS = 1200; /* a route every team leader's Studio calls: its sign-in, renewal, check, grant, store and note */
const ADDRESS_LEADS = 600; /* a team leader's, owner's or administrator's own acts, and a person's erasure */
const ADDRESS_VENDOR = 20; /* the vendor's admin routes, signed by a root: every call counted */
/* THE ADDRESS'S BACKSTOP FOR SIGNED CALLS, per hour, one per tier: keys are made by whoever calls, so calls signed each by a fresh key are
   bounded only here. */
const ADDRESS_DESKS_SIGNED = 120000;
const ADDRESS_STUDIOS_SIGNED = 12000;
const ADDRESS_LEADS_SIGNED = 6000;
/* Requests per hour per bucket, by route. "lead": per key that signs, counted once its signature holds; a desk's or Studio's own pace, so
   it does not grow with the organisation. "ip": per address: on a route a desk or Studio signs, only calls whose signature does not hold
   (unsigned); on a note and on the vendor's admin routes, every call. "signed": per address, the calls whose signature holds. */
const LIMITS = Object.freeze({
  "check": { ip: ADDRESS_STUDIOS, signed: ADDRESS_STUDIOS_SIGNED, lead: 20 },
  "grant": { ip: ADDRESS_STUDIOS, signed: ADDRESS_STUDIOS_SIGNED, lead: 60 },
  "note/desk": { ip: ADDRESS_DESKS },
  "note/studio": { ip: ADDRESS_STUDIOS },
  "signin": { ip: ADDRESS_STUDIOS, signed: ADDRESS_STUDIOS_SIGNED, lead: 10 },
  "signin/renew": { ip: ADDRESS_STUDIOS, signed: ADDRESS_STUDIOS_SIGNED, lead: 10 },
  /* A desk signs in at each start, hourly, on waking and when the network returns. */
  "signin/desk": { ip: ADDRESS_DESKS, signed: ADDRESS_DESKS_SIGNED, lead: 20 },
  "signout/desk": { ip: ADDRESS_DESKS, signed: ADDRESS_DESKS_SIGNED, lead: 20 },
  "team/leave": { ip: ADDRESS_DESKS, signed: ADDRESS_DESKS_SIGNED, lead: 20 },
  "person/admit": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "person/withdraw": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  /* Studio's team watch reads it once for each desk that joins (shell/main.js joinedFresh), so its backstop is the Studios': a rollout's
     joins behind one address, one read each, stay under it. */
  "person/list": { ip: ADDRESS_LEADS, signed: ADDRESS_STUDIOS_SIGNED, lead: 60, page: 3000 },
  /* A person's own picture, from a desk or a Studio, only when it changed; and a Studio asking the pictures of its lists it does not hold. */
  "person/picture": { ip: ADDRESS_DESKS, signed: ADDRESS_DESKS_SIGNED, lead: 20 },
  "person/pictures": { ip: ADDRESS_LEADS, signed: ADDRESS_STUDIOS_SIGNED, lead: 600 },
  "door/set": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  /* A list read a page at a time spends "lead" on its first page alone and "page" on each later one: a page reads SEAT_PAGE rows, so 3000
     an hour is sixty whole reads of a licence of 5,000 seats, where one bucket would stop the fifth read of 1,200 seats in an hour. */
  "seat/list": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60, page: 3000 },
  /* The name search types ahead, so it is wider than the lists; a code and a name a call, never more than FIND_MAX. */
  "person/search": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 240 },
  /* "many" is the Administration tab's several people a request (manyAct), its own bucket beside the single act's. */
  "seat/free": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60, many: 120 },
  "seat/stay": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  /* The owner's or administrator's Sign out everywhere, several persons a call. */
  "person/signout": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60, many: 120 },
  "lead/make": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "lead/stop": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "licence/set": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "licence/admin": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "admin/org": { ip: ADDRESS_VENDOR },
  "admin/address": { ip: ADDRESS_VENDOR },
  "admin/keep": { ip: 600 }, /* a change of the secret walks every row several times, a page a call */
  "person/erase": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 10 },
  "store/grant": { ip: ADDRESS_DESKS, signed: ADDRESS_DESKS_SIGNED, lead: 20 },
  "store/end": { ip: ADDRESS_DESKS, signed: ADDRESS_DESKS_SIGNED, lead: 20 },
  "store/studio": { ip: ADDRESS_STUDIOS, signed: ADDRESS_STUDIOS_SIGNED, lead: 20 },
  "team/key": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 120 },
  "store/keys": { ip: ADDRESS_DESKS, signed: ADDRESS_DESKS_SIGNED, lead: 60 },
  /* The one act (part S2): a desk looks at its ask every two minutes while it waits (the design's 1.1), so its status is wide. */
  "ask": { ip: ADDRESS_DESKS, signed: ADDRESS_DESKS_SIGNED, lead: 20 },
  "ask/refuse": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  /* A first day invites hundreds, one a request; the emails have their own ceilings (mail.mjs PER_DAY). */
  "invite": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 800 },
  "invite/withdraw": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  /* A person's own computers: Account's list, and Sign out of one. */
  "keys/list": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "keys/end": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 20 },
  /* The move of the members: the owner's or administrator's two orders, and the new team leader's Studio naming the team it made and saying
     it took the team's catalog in. */
  "team/move": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "team/leader": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "move/team": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "move/taken": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  /* A former or new team leader's Studio asking how an order of theirs stands, at most a few orders at each of its ten-minute reads. */
  "move/state": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  /* The owner's teams, read by the Administration tab. */
  /* A team leader ending a team of their own. */
  "team/end": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  /* A team leader reading their own recorded teams, and taking one up. */
  "team/mine": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "catalog/offers": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 120 },
  "catalog/offer": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "catalog/answer": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "catalog/stop": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "invite/decline": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "team/take": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  /* Co-administrators added and removed, and ownership transferred. */
  "coadmin/add": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "coadmin/remove": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  "owner/transfer": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 10 },
  "owner/transfer/cancel": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 10 },
  "lapse/dismiss": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60 },
  /* A lapsed change of team leader dismissed from the Administration tab. */
  "team/dismiss": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 120 },
  /* An administrator's orders on the members of a leader's team, several persons a call, and that leader's Studio saying which it completed. */
  "team/people": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 120 },
  "people/done": { ip: ADDRESS_LEADS, signed: ADDRESS_STUDIOS_SIGNED, lead: 240 },
  "owner/take": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 10 },
  "owner/request": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 10 },
  "person/remove": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60, many: 120 },
  /* The organisation read by the Administration tab: the teams after every act, the people a page of ORG_PAGE at a time, as seat/list's pages. */
  "org/teams": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 240, page: 3000 },
  "org/people": { ip: ADDRESS_LEADS, signed: ADDRESS_LEADS_SIGNED, lead: 60, page: 3000 },
});

/* SIGN-IN'S PROVIDERS (board 980), the facts each provider documents, read 2026-11-11 and cited in
   the lead engineer's report. A PROVIDERS entry naming one of these ids takes these and
   adds its clientId; an entry with another id states every field (a third provider, no code).
   Microsoft: the tenant-independent issuer "https://login.microsoftonline.com/{tenantid}/v2.0", whose {tenantid} the token's
   own tid replaces before an exact match, the keys at common/discovery/v2.0/keys, each key carrying its own issuer
   (learn.microsoft.com/entra/identity-platform/access-tokens, "Validate the issuer" and "Validate the signing key issuer");
   tid names the organisation, and 9188040d-6c67-4c5b-b112-36a304b66dad is "the personal Microsoft account tenant"
   (id-token-claims-reference). Google: iss "https://accounts.google.com" or "accounts.google.com", hd names the Workspace
   domain and "The absence of this claim indicates that the account does not belong to a Google hosted domain"
   (developers.google.com/identity/openid-connect/openid-connect); jwks_uri as its discovery document gives it. */
const CONSUMERS_TENANT = "9188040d-6c67-4c5b-b112-36a304b66dad";
const PROVIDER_DEFAULTS = Object.freeze({
  microsoft: Object.freeze({ issuer: Object.freeze(["https://login.microsoftonline.com/{tenantid}/v2.0"]),
    jwks: "https://login.microsoftonline.com/common/discovery/v2.0/keys", org: "tid", personal: CONSUMERS_TENANT }),
  google: Object.freeze({ issuer: Object.freeze(["https://accounts.google.com", "accounts.google.com"]),
    jwks: "https://www.googleapis.com/oauth2/v3/certs", org: "hd", personal: null }),
});
/* The published keys: kept by the response's max-age, never less than five minutes nor more than Microsoft's "every 24
   hours"; a token naming a kid not held fetches the keys again, at most once in KID_REFRESH_MS, so a stranger's made-up
   kids cost one fetch in five minutes. A body longer than KEYS_MAX is no keys. */
const KEYS_TTL_MIN = 5 * 60000, KEYS_TTL_MAX = 24 * 3600000, KID_REFRESH_MS = 5 * 60000, KEYS_MAX = 65536;
/* How far a token's nbf and iat may stand ahead of our clock. exp has none: an expired token is expired. */
const TOKEN_LEEWAY_MS = 60000, TOKEN_MAX = 7000;
/* PROOF AGAIN (decision 15 item 1): a seat held by sign-in lapses PROOF_DAYS after its last proof, and from
   PROOF_ASK_DAYS the quiet check asks for a fresh one. A refreshed token renews a seat, a lead's or a desk's, only if issued
   within RENEW_IAT_MS, since Studio and the desk each exchange and post it at once. */
const PROOF_DAYS = 30, PROOF_ASK_DAYS = 25, RENEW_IAT_MS = 10 * 60000;
/* A transfer of ownership, or a co-administrator added by address, unanswered this long lapses (pendingLapse); the lapse is shown to the
   owner for as long again. */
const PENDING_DAYS = 30, PENDING_MS = PENDING_DAYS * 24 * 3600000;
/* AN OWNER WHO DOES NOT SIGN IN (owner/request): away after OWNER_AWAY_DAYS with no proof of theirs on any computer, which is longer than PROOF_DAYS,
   so nobody whose programs work is ever away; then OWNER_REFUSE_DAYS to sign in. */
const OWNER_AWAY_DAYS = 45, OWNER_AWAY_MS = OWNER_AWAY_DAYS * 24 * 3600000; /* plant:request-away-days */
const OWNER_REFUSE_DAYS = 7, OWNER_REFUSE_MS = OWNER_REFUSE_DAYS * 24 * 3600000;
const REQUEST_MAILS_RUN = 50;
/* The operating systems a Studio may name at a sign-in or a renewal (requests.mjs platformLine; bindings.platform). */
const PLATFORMS = Object.freeze(["windows", "mac", "linux"]);
/* How long after a sign-in in the browser a computer counts as fresh (freshWithin). */
const FRESH_MS = 3600000;
/* A STUDIO'S REQUEST NAMES ITS COMPUTER (computerNo): beside its own fields, `computer`, the public half of a key made on that computer, and `csig`,
   that key's signature over the very bytes `sig` covers. studioAsks says whose a request is: null for a desk's and the vendor's, which name none,
   and for a grant a team's proof key signs;
   else the leader's key it speaks for, `always` where the route takes no Studio without a computer, whatever COMPUTER_KEYS says, and `may` where
   the service cannot tell a Studio from a desk, so none is ever asked for. A new route is a Studio's unless it is named here. */
const NOT_STUDIO = new Set(["signin/desk", "signout/desk", "team/leave", "store/grant", "store/end", "admin/org", "admin/address", "admin/keep"]);
const COMPUTER_ALWAYS = new Set(["store/keys", "team/key"]);
/* Where a sign-in in the browser may name a computer not known yet. */
const COMPUTER_NEW = new Set(["signin", "licence/admin", "person/erase"]);
/* Where a computer whose proof has lapsed is still answered by the route itself: the check that says so, the renewal that mends it, its own end. */
const COMPUTER_LAPSED = new Set(["check", "signin/renew", "keys/end"]);
/* A FORMER KEY'S OWN ACTS: where a Studio may say, with `former` in the body, signed (requests.mjs formerBytes), that it asks under a key its person has
   replaced and still keeps for a team it leads. The key is answered as any; the computer stays under the key in place, which is never left by it. */
const FORMER_ACTS = new Set(["check", "signin/renew", "door/set"]);
/* No computer signed in stands under the leader's key L (SQL). */
const NO_COMPUTER = L => "NOT EXISTS (SELECT 1 FROM computers n WHERE n.lead = " + L + " AND n.ended_at = 0 AND n.proved_at > 0)";
function studioAsks(name, b) {
  if (NOT_STUDIO.has(name) || (name === "grant" && b.proof !== b.lead)) return null;
  if (name === "ask" || (name === "ask/refuse" && b.kind !== undefined)) return b.kind === "studio" ? { lead: b.key } : null;
  if (name === "store/keys" && b.from !== "studio") return null;
  if (name === "person/erase") return { lead: b.key, may: true };
  if (name === "person/picture") return b.from === "studio" ? { lead: b.key } : null;
  return { lead: name === "store/keys" ? b.key : b.lead, always: COMPUTER_ALWAYS.has(name) };
}
/* THE WINDOW ON A LICENCE WHOSE SEATS FOLLOW ENTRA (section 11.10; the vendor's to rule): in place of PROOF_DAYS there, both how long a seat
   counts after its last proof and how far a desk's certificate runs; the quiet check asks a lead for a proof from half of it. */
const ENTRA_PROOF_DAYS = 7;
const ENTRA_PROOF_MS = ENTRA_PROOF_DAYS * DAY;
/* A PERSON'S STORE AFTER THEIR SEAT (storeEnds): kept STORE_KEEP_DAYS from the daily run that first saw no seat held, STORE_TRIAL_KEEP_DAYS
   where a trial ended by its own end. A run ends at most STORE_ENDS_RUN, the rest left for the next, and posts at most STORE_POSTS_RUN. */
const STORE_KEEP_DAYS = 90, STORE_TRIAL_KEEP_DAYS = 30, STORE_ENDS_RUN = 50, STORE_POSTS_RUN = 100;
/* A stores row its person has not ended: live, or ended by the count alone, which a seat held again undoes until the relay has taken the notice. */
const STORE_OPEN = "(ended_at = 0 OR unseated_at > 0)";
/* A STORE THE PERSON'S KEPT KEYS NAME is never ended by a newer one: it goes once they name another (store/keys replace). Whatever licence the
   row is on, since one made on a trial may not have followed its person to the paid licence yet. */
const STORE_UNNAMED = "rt NOT IN (SELECT k.rt FROM store_keys k WHERE k.person = stores.person AND k.kind = stores.kind AND k.ended_at = 0)";
/* A COMPANY STORE MADE ON A TRIAL GOES TO THE PAID LICENCE THAT TOOK THE TRIAL'S PLACE: where its person's seat, proved and not freed, is on a paid
   licence of that trial's owner, the row names that licence from then on, so what keeps it and what grants it read the one licence and nothing
   rests on the trial's row, which the retention purge deletes. Run by the daily run over every store, and by a grant over the one asked. */
const STORE_PAID = "(SELECT h.licence FROM seats h JOIN licences hl ON hl.id = h.licence JOIN licences t ON t.owner = hl.owner WHERE h.person = stores.person AND h.proved_at > 0 "
  + "AND hl.trial_ends IS NULL AND hl.refunded = 0 AND t.id = stores.licence AND t.trial_ends IS NOT NULL)";
const STORE_KEYS_PAID = STORE_PAID.split("stores.").join("store_keys.");
const STORE_MOVES = "UPDATE stores SET licence = " + STORE_PAID + " WHERE licence IS NOT NULL AND " + STORE_PAID + " IS NOT NULL";
/* Whether the person of stores row `s` holds a seat it stands on, `now` given as SQL: proved and not freed since, on the store's own licence
   where it has one, the licence not refunded and not past its end (a paid licence's end already carries the grace pay.mjs gives). It reads
   seats and licences alone: when a seat or a computer was last seen, signed in or signed out is no part of it. */
const STORE_SEATED = (s, now, also) => "EXISTS (SELECT 1 FROM seats h JOIN licences hl ON hl.id = h.licence WHERE h.person = " + s + ".person "
  + "AND (" + s + ".licence IS NULL OR h.licence = " + s + ".licence) AND h.proved_at > 0 AND hl.refunded = 0 " /* plant:store-seat-unseen */
  + "AND CASE WHEN hl.trial_ends IS NOT NULL THEN hl.trial_ends ELSE hl.paid_until END > " + now + (also || "") + ")";
/* Whether what ended for stores row `s` is a trial by its own end: no paid seat held since it was made, the seat still theirs on a trial past its
   end, and no paid licence of that trial's owner, whose purchase would have cut it short. */
const STORE_TRIAL_OVER = (s, now) => s + ".trial_only = 1 AND EXISTS (SELECT 1 FROM seats h JOIN licences hl ON hl.id = h.licence WHERE h.person = " + s + ".person "
  + "AND (" + s + ".licence IS NULL OR h.licence = " + s + ".licence) AND h.proved_at > 0 AND hl.refunded = 0 AND hl.trial_ends <= " + now
  + " AND NOT EXISTS (SELECT 1 FROM licences p WHERE p.owner = hl.owner AND p.trial_ends IS NULL))";
/* Whether the person of row `s` has a team that has not ended, by the teams' lasting record. */
const LEADS_A_TEAM = s => "EXISTS (SELECT 1 FROM teams lt WHERE lt.person = " + s + ".person AND lt.ended_at = 0)";
/* How many days a team leader's own copy, and the row of its keys, is kept after the daily run that first saw their seat gone. */
const LEAD_KEPT = s => "CASE WHEN " + LEADS_A_TEAM(s) + " THEN " + RETENTION_DAYS + " ELSE " + STORE_KEEP_DAYS + " END";
/* The kinds of copy whose keys are kept (store/keys), how many handings-out an answer names, and how many sealed rows admin/keep walks a call. */
const COPY_KINDS = Object.freeze(["own", "company", "lead"]), HANDED_MAX = 20, KEEP_WALK = 200;
/* THE POOLED DESKS FREED (option (d)): a lead's grant names its teams' desks (seatsOf) freed within FREED_SPAN_MS, the longest a
   certificate on such a licence runs and the relay's grace after it, newest first and at most FREED_MAX. POOLED_GRACE_MS and FREED_MAX are the relay's (relay/core.cjs;
   RS13 holds them equal to the pinned relay's). */
const POOLED_GRACE_MS = 72 * HOUR, FREED_MAX = 1000;
const FREED_SPAN_MS = ENTRA_PROOF_MS + POOLED_GRACE_MS;
/* A FREED KEY'S OWN END (freed_desks.until; the sign-in and seats review, finding 9): the last instant the relay could take a certificate on it
   issued before the freeing, where the service knows it, so the row leaves the list then and never crowds a live one out of FREED_MAX. A run-out
   certificate opens a seat-gated team while the evidence is less than SEAT_MARGIN_MS past its end; FREED_MARGIN_MS is that margin (relay/core.cjs). */
const FREED_MARGIN_MS = HOUR;
/* A freed Studio key's row ends here after its freeing: the longest a certificate issued before it runs (PROOF_DAYS), and the relay's margin. */
const KEY_FREED_MS = PROOF_DAYS * DAY + FREED_MARGIN_MS;
/* THE ENTRA ROLES (section 11.9): the values of the app roles on Etiuda's registration, case-sensitive. A token's `roles` is judged
   whole: an array of 1 to ROLES_MAX distinct strings of at most ROLE_MAX characters, each one of these, or no role at all. */
/* The organisation a trial's licence names, which is no organisation's name. */
const TRIAL_ORG = "Trial";
const ROLE = Object.freeze({ agent: "Etiuda.Agent", lead: "Etiuda.Lead", admin: "Etiuda.Admin" });
const ROLES = Object.freeze([ROLE.agent, ROLE.lead, ROLE.admin]), ROLES_MAX = 3, ROLE_MAX = 64;
const rolesBound = v => Array.isArray(v) && v.length >= 1 && v.length <= ROLES_MAX && new Set(v).size === v.length
  && v.every(r => typeof r === "string" && r.length <= ROLE_MAX && ROLES.includes(r));
/* THE SERVICE'S OWN ACCESS TOKEN (section 11.11): on a licence whose seats follow Entra the roles come from the access token Microsoft
   issues for the licence service's own registration (PROVIDERS' `service`, its client id), never from the ID token: its scope, its
   version, and the most characters it may be, so both tokens fit one body. */
const ACCESS_SCOPE = "Licence.Use", ACCESS_VER = "2.0", ACCESS_MAX = 4096;
/** The roles a token's claim gives, or null where it gives none: missing, malformed, over the bound or naming a role not defined. */
function rolesOf(v) {
  if (v === undefined) return null; /* plant:roles-absent */
  return rolesBound(v) ? new Set(v) : null; /* plant:roles-bound */
}
/* The seat certificate's kind and format (the interface of 2026-11-12, as src/desk-seat.mjs reads it). */
const CERT_KIND = "etiuda-seat-certificate", CERT_FORMAT = 1;
/* A TRIAL BY SIGN-IN is had once per this (decision 15 (a), replacing 13's "organisation"): "person", one
   person's own, owned by them and admitting only them, so no colleague can take or squat it; or "organisation", the
   tenant, the domain or the personal account. Its seats: TRIAL_SEATS, thirty, the person's own among them; TRIAL_PERSONAL_SEATS on a
   personal account. */
const TRIAL_ONCE_PER = "person", TRIAL_SEATS = 30;
const TRIAL_PERSONAL_SEATS = 3; /* plant:trial-personal-desks */
const RETENTION_DAYS = 365, RETENTION_MS = RETENTION_DAYS * DAY;
/* A PERSON'S RECORDS HAVE A STATED END (section 13; decision 50, each number one constant and the vendor's to change). A person
   removed from a licence has their rows on it gone REMOVAL_DAYS after the removal (removals, purgeRetention); a person who asks has
   everything gone at once (person/erase), their desks named to the licences' leads for ERASURE_DAYS so the relay takes them off.
   An order is kept to 31 December of its revenue year plus ORDER_RETENTION_YEARS (the accountant's reading, "prepared, not advised":
   Ordynacja podatkowa art. 86 § 1 with art. 70 § 1, the VAT act art. 112; the year the revenue arose, not the year it was paid, per
   the lead researcher's report), and not while purge_holds holds "orders", whose reason names the
   art. 70 § 2 to § 4 suspension among others (deferral, bankruptcy, enforcement). Where an order holds no revenue year its writer
   wrote the later of its payment year and its licence's end year (attach.mjs, pay.mjs). A payment binding that never paid lives
   FAILED_PAYMENT_DAYS, the decision on that report: no tax or anti-money-laundering rule reaches a failed payment, so the
   number is a choice under GDPR art. 5(1)(e). */
const REMOVAL_DAYS = 30, REMOVAL_MS = REMOVAL_DAYS * DAY;
/* THE MOVE OF THE MEMBERS (move_orders, migrations/0045_moves.sql): an order stands until every desk of the team it moved has been handed its
   move door at a seated answer, and at least MOVE_SAID_DAYS, so both leaders' Studios read it in their list; whatever
   stands goes MOVE_KEEP_DAYS after it, longer than a desk's certificate and the grace after it, so a desk off for weeks still takes it.
   One order names at most MOVE_PERSONS_MAX members, which a body under BODY_MAX holds beside an administrator's two tokens; Change team
   leader names none and moves the whole team. */
const MOVE_SAID_DAYS = 14, MOVE_KEEP_DAYS = 60, MOVE_PERSONS_MAX = 50;
const LEFT_KEEP_DAYS = 365, LEFT_KEEP_MS = LEFT_KEEP_DAYS * DAY;
const MOVE_SAID_MS = MOVE_SAID_DAYS * DAY, MOVE_KEEP_MS = MOVE_KEEP_DAYS * DAY;
/* THE HAND-UP'S NEXT DESK (move_orders.hand_next and hand_taken, migrations/0049_hand_next.sql): where the new leader's Studio has not said
   it took the catalog in MOVE_HAND_MINUTES after the first desk was named, that desk may have closed before its hand-up left, or held no
   edition, so the next member desk handed the door is named too; a running desk follows a move within about a minute, and the new leader's
   Studio takes a hand-up in at its next watch, so the wait leaves room for both. */
const MOVE_HAND_MINUTES = 15, MOVE_HAND_MS = MOVE_HAND_MINUTES * 60000;
/* WHAT AN ORDER NOBODY TOOK CHANGED, PUT BACK (move_kept, migrations/0046_move_kept.sql): the statements, for one batch, that end the orders
   `ids` still naming no team for `persons` (their pseudonyms as the service keys them; null for every person, the whole team's invitations
   and its doors), each order by itself, so one a leader's Studio named meanwhile is passed over whole. The admissions the order made go and
   those it changed or removed stand again as kept; a desk row it replaced stands again while its order does; a whole team's invitations and,
   while its former leader still leads, its doors stand again as the relay had them, so a desk's next answer hands the door with nothing
   sent again. A former leader who no longer leads leaves the team as a leaderless one: kept by its relay team and name (teams_left), what
   they admitted and invited passing to the owner as an unnamed lead's does, or, where the seats follow Entra, standing as the erasure left
   it. The order's own rows go, and the order once it moves nobody. */
/* A LATER ACT STANDS: a person is put back only while they still hold the admission the order made them (its new leader, on the order's
   team), and an invitation only while the one the order moved still stands. Removed, taken off the team, gone to another team, or an
   invitation withdrawn or removed since, by any route, and what was kept of them is passed over, read as the batch runs. The new leader
   unnamed is an act about that leader: the rows that fell to the owner by it still count as the order's, so they too go back, as unnamed()
   marked them on the order's kept rows, whether or not that leader is named again since. */
/* An order nobody took that kept what it changed: one made before move_kept kept nothing, and putting it back would leave its members
   admitted by nobody, so the order back and the purge read only orders that kept rows. Every moved person leaves a kept admission. */
const KEEPS = o => "EXISTS (SELECT 1 FROM move_kept kk WHERE kk.id = " + o + ".id)";
/* WHO LEADS A TEAM ON A LICENCE (one kind of seat; leading is a role, never a seat bought): P and L, SQL naming a person and a licence, where
   L is seated by admission and P owns it or its owner or an administrator made P a team leader (lead_names); or L's seats follow Entra and
   P's last token there carried Etiuda.Lead (persons.roles). The seat itself is asked for apart. */
const leadsOn = (P, L) => "EXISTS (SELECT 1 FROM licences ldl WHERE ldl.id = " + L + " AND ((ldl.seat_source = 'admit' AND (ldl.owner = " + P
  + " OR EXISTS (SELECT 1 FROM lead_names ldn WHERE ldn.licence = ldl.id AND ldn.person = " + P + "))) " /* plant:leads-named */
  + "OR (ldl.seat_source = 'entra' AND EXISTS (SELECT 1 FROM persons ldp WHERE ldp.person = " + P + " AND (IFNULL(ldp.roles, 0) & 2) = 2))))"; /* plant:leads-entra */
/* How many of the keys a team was set under its record keeps (team_leads): a door under one more is refused with it, so that no key is forgotten. */
const LEAD_KEYS = 64;
/* THE LASTING RECORD OF A TEAM (teams, migrations/0060_teams.sql): one row for each team, written by door/set and outliving its door, its
   leader's sign-in and both sweeps. It says who leads the team; a door says only whether a desk can be let in there now. The first record
   wins: only the person it names sets a door of that team, under that relay team, and a relay team belongs to one team. */
/* A TEAM'S LICENCE FOLLOWS ITS LEADER, as they move (bindPerson) and at a door set, but where it stays behind (LEFT_BY): a leader who leaves
   another's licence takes none of its teams along, so its owner can still give them a leader; and one removed takes none however that licence
   ends, or the role they hold on their own would give them the team back. BY DECISION a licence that has run out still stands, for it can be renewed:
   the team and its members are the company's, and a leader who buys their own keeps the catalogs on their computer and starts a team there. Over teams, `excluded` the door being set. */
const TEAM_LICENCE = "CASE WHEN " + LEFT_BY("teams", "excluded.licence", "excluded.at") + " OR teams.removed > 0 " /* plant:removed-takes-none */
  + "THEN teams.licence ELSE excluded.licence END"; /* plant:team-licence */
/* Where in restoreMoved's statements the count of the people put back is read. */
const RESTORED_AT = 2;
/* `pick`, where given: SQL that lists the orders as the batch runs, over ?1 as the caller gives `ids`, in place of a list read before it. */
function restoreMoved(db, ids, persons, now, how, pick) {
  const I = JSON.stringify(ids), P = persons === null ? null : JSON.stringify(persons), PICKED = "(" + (pick || "SELECT value FROM json_each(?1)") + ")";
  const WO = o => o + ".id IN " + PICKED + " AND " + o + ".to_team IS NULL";
  /* THE ROWS THE ORDERS CAN TOUCH, by index: their licences' for a table all licences share, their own for one kept by order. Without it each statement
     reads every licence's rows, seconds long on a service of any size. */
  const ON = t => t + ".licence IN (SELECT lo.licence FROM move_orders lo WHERE " + WO("lo") + ")", OF = t => t + ".id IN " + PICKED; /* plant:back-by-licence */
  const WP = col => "(?2 IS NULL OR " + col + " IN (SELECT value FROM json_each(?2)))";
  const LEADS = o => "EXISTS (SELECT 1 FROM seats s WHERE s.licence = " + o + ".licence "
    + "AND s.person = " + o + ".from_person AND s.proved_at > 0 AND " + leadsOn("s.person", "s.licence") + ")";
  const KEPT = kind => " FROM move_kept k JOIN move_orders o ON o.id = k.id WHERE k.kind = '" + kind + "' AND " + WO("o");
  /* A kept row `k` whose lead was the former leader, now no lead, on a licence whose owner takes an unnamed lead's people. */
  const OWNS = "k.lead = o.from_person AND NOT " + LEADS("o") + " AND EXISTS (SELECT 1 FROM licences l WHERE l.id = o.licence AND l.seat_source <> 'entra' AND l.owner IS NOT NULL "
    + "AND l.owner <> o.from_person)";
  /* The admissions standing as kept, of the kept rows `which` says: found from those rows, never by asking each admission. */
  const ADMITS = which => "admitted_by.rowid IN (SELECT a.rowid FROM move_kept k CROSS JOIN move_orders o ON o.id = k.id CROSS JOIN admitted_by a ON a.licence = o.licence AND a.person = k.person "
    + "AND a.lead = k.lead WHERE " + OF("k") + " AND k.kind = 'admit' AND " + WO("o") + " AND " + WP("k.person") + " AND " + which + ")";
  const OWNER = t => "(SELECT owner FROM licences WHERE id = " + t + ".licence)";
  /* The new leader is unnamed now, on a licence whose owner takes an unnamed lead's people. */
  const FELL = o => "EXISTS (SELECT 1 FROM licences fl WHERE fl.id = " + o + ".licence AND fl.seat_source <> 'entra' AND fl.owner IS NOT NULL "
    + "AND fl.owner <> " + o + ".to_person AND NOT EXISTS (SELECT 1 FROM lead_names fn WHERE fn.licence = fl.id AND fn.person = " + o + ".to_person))"; /* plant:back-fell */
  /* The order's own admission `a`: its new leader's on the order's team, or the owner's exactly as unnamed() left it (marked on the kept rows:
     the order's team, or the team of an admission of the owner's that the new leader's met and replaced). The owner acting on the person
     directly since leaves no such row: removed, moved, taken off the team or placed elsewhere, theirs is not the row the unnaming left; and
     once that row goes or is written, the mark goes with it (0047's triggers), so the same row made again by the owner is not the order's. */
  const MADE = (a, o) => "((" + a + ".lead = " + o + ".to_person AND " + a + ".team = " + o + ".team) OR (" + a + ".lead = " + OWNER(o) + " AND EXISTS (SELECT 1 "
    + "FROM move_kept f WHERE f.id = " + o + ".id AND f.kind = 'admit' AND f.person = " + a + ".person AND json_extract(f.data, '$.fell') = 1 "
    + "AND " + a + ".team IS json_extract(f.data, '$.team'))))";
  /* The order's own invitation `i` on its team: its new leader's, or the owner's where unnamed() marked the kept one of that address. */
  const INVITED = (i, o) => "(" + i + ".lead = " + o + ".to_person OR (" + i + ".lead = " + OWNER(o) + " AND EXISTS (SELECT 1 FROM move_kept f WHERE f.id = " + o + ".id "
    + "AND f.kind = 'invite' AND json_extract(f.data, '$.fell') = 1 AND json_extract(f.data, '$.address') = " + i + ".address)))";
  /* A kept admission the unnamed new leader held before the order stands again as the owner's, as unnamed() leaves its others. */
  const admitFell = ADMITS("k.lead = o.to_person AND " + FELL("o")), admitOwned = ADMITS(OWNS);
  const inviteOwned = i => ON(i) + " AND EXISTS (SELECT 1" + KEPT("invite") + " AND ?2 IS NULL AND " + OWNS + " AND json_extract(k.data, '$.address') = " + i + ".address AND k.lead = " + i + ".lead AND o.licence = " + i + ".licence)";
  /* MEMBERS MOVED OUT OF A WHOLE TEAM'S ORDER THAT STILL WAITS FOR SOMEBODY ELSE go back into it, as they were before they were named: put back under
     the former leader they would stay behind when that team is taken over. A member the lost leader had also admitted is put back as any other is. */
  const INTO = (col, o) => "(SELECT y." + col + " FROM move_orders y WHERE y.licence = " + o + ".licence AND y.team = " + o + ".team AND y.whole = 1 AND y.to_team IS NULL "
    + "AND y.id NOT IN " + PICKED + " AND y.to_person <> " + o + ".to_person)";
  const AD = "admitted_by", JOINS = "FROM move_kept k JOIN move_orders o ON o.id = k.id WHERE k.kind = 'admit' AND o.whole = 0 AND " + WO("o") + " AND k.lead <> o.to_person AND " + INTO("id", "o") + " IS NOT NULL";
  const joined = how === "back" && !pick ? [] : [
    db.prepare("INSERT OR IGNORE INTO move_persons (id, person) SELECT " + INTO("id", "o") + ", k.person " + JOINS).bind(I), /* plant:join-persons */
    db.prepare("INSERT OR IGNORE INTO move_desks (id, desk_key, person, froms) SELECT " + INTO("id", "o") + ", d.desk_key, d.person, d.froms FROM move_desks d JOIN move_orders o ON o.id = d.id WHERE o.whole = 0 AND "
      + WO("o") + " AND " + INTO("id", "o") + " IS NOT NULL AND EXISTS (SELECT 1 FROM move_kept k WHERE k.id = o.id AND k.kind = 'admit' AND k.person = d.person AND k.lead <> o.to_person)").bind(I), /* plant:join-desks */
    db.prepare("UPDATE OR IGNORE admitted_by SET lead = (SELECT " + INTO("to_person", "o") + " " + JOINS + " AND k.person = admitted_by.person AND o.licence = admitted_by.licence AND o.team = admitted_by.team AND " + MADE(AD, "o") + ") "
      + "WHERE EXISTS (SELECT 1 " + JOINS + " AND k.person = admitted_by.person AND o.licence = admitted_by.licence AND o.team = admitted_by.team AND " + MADE(AD, "o") + ") AND " + ON(AD)).bind(I), /* plant:join-admits */
    db.prepare("UPDATE move_kept SET data = CASE kind WHEN 'admit' THEN NULL ELSE data END, id = (SELECT " + INTO("id", "o") + " FROM move_orders o WHERE o.id = move_kept.id) WHERE kind IN ('admit', 'desk') AND EXISTS (SELECT 1 FROM move_orders o "
      + "WHERE o.id = move_kept.id AND o.whole = 0 AND " + WO("o") + " AND (move_kept.kind = 'desk' OR move_kept.lead <> o.to_person) AND " + INTO("id", "o") + " IS NOT NULL) AND " + OF("move_kept")).bind(I), /* plant:join-kept */
  ];
  return [
    db.prepare("DELETE FROM move_kept WHERE kind IN ('admit', 'desk') AND " + WP("move_kept.person") + " AND EXISTS (SELECT 1 FROM move_orders o WHERE " + WO("o")
      + " AND o.id = move_kept.id AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = o.licence AND " + MADE("a", "o") + " "
      + "AND a.person = move_kept.person)) AND " + OF("move_kept")).bind(I, P), /* plant:back-still-held */
    db.prepare("DELETE FROM move_kept WHERE kind = 'invite' AND ?2 IS NULL AND EXISTS (SELECT 1 FROM move_orders o WHERE " + WO("o") + " AND o.id = move_kept.id "
      + "AND NOT EXISTS (SELECT 1 FROM invites i WHERE i.licence = o.licence AND " + INVITED("i", "o") + " AND i.team = o.team "
      + "AND i.address = json_extract(move_kept.data, '$.address'))) AND " + OF("move_kept")).bind(I, P), /* plant:back-still-invited */
    /* The people put back, each holding a kept admission still: read by the order back as its answer's count (moveBack). */
    db.prepare("SELECT COUNT(DISTINCT k.person) AS n" + KEPT("admit") + " AND " + WP("k.person")).bind(I, P), /* plant:back-count */
    ...joined,
    db.prepare("DELETE FROM admitted_by WHERE EXISTS (SELECT 1 FROM move_orders o JOIN move_persons mp ON mp.id = o.id WHERE " + WO("o") + " AND " + WP("mp.person")
      + " AND admitted_by.licence = o.licence AND " + MADE("admitted_by", "o") + " AND admitted_by.team = o.team AND admitted_by.person = mp.person) AND " + ON(AD)).bind(I, P), /* plant:back-made */
    /* Members an administrator names are put back on their team now; a whole team put back, or an order that ran out, keeps each one's time. */
    db.prepare("INSERT OR REPLACE INTO admitted_by (licence, person, lead, team, placed_at, put_at, came_from) SELECT o.licence, k.person, k.lead, k.team, " + (how === "back" && persons ? "?3, ?3" : "k.placed_at, k.put_at") + ", k.came_from"
      + KEPT("admit") + " AND " + WP("k.person")).bind(...[I, P].concat(how === "back" && persons ? [now] : [])), /* plant:back-admits */
    db.prepare("UPDATE OR IGNORE admitted_by SET lead = " + OWNER("admitted_by") + " WHERE " + admitOwned).bind(I, P), /* plant:back-owner */
    db.prepare("UPDATE OR IGNORE admitted_by SET lead = " + OWNER("admitted_by") + " WHERE " + admitFell).bind(I, P), /* plant:back-fell-owner */
    db.prepare("DELETE FROM admitted_by WHERE " + admitFell).bind(I, P),
    db.prepare("DELETE FROM admitted_by WHERE " + admitOwned).bind(I, P),
    db.prepare("INSERT OR IGNORE INTO move_desks (id, desk_key, person, taken_at, froms, handed_at, hands) SELECT json_extract(k.data, '$.id'), json_extract(k.data, '$.desk'), "
      + "k.person, json_extract(k.data, '$.taken_at'), json_extract(k.data, '$.froms'), json_extract(k.data, '$.handed_at'), json_extract(k.data, '$.hands')" + KEPT("desk")
      + " AND " + WP("k.person") + " AND EXISTS (SELECT 1 FROM move_orders e WHERE e.id = json_extract(k.data, '$.id'))").bind(I, P), /* plant:back-desks */
    db.prepare("DELETE FROM invites WHERE ?2 IS NULL AND EXISTS (SELECT 1 FROM move_orders o WHERE " + WO("o") + " AND o.whole = 1 AND invites.licence = o.licence "
      + "AND " + INVITED("invites", "o") + " AND invites.team = o.team) AND " + ON("invites")).bind(I, P), /* plant:back-invites-made */
    db.prepare("INSERT OR REPLACE INTO invites (licence, address, lead, team, at, person, declined_at) SELECT o.licence, json_extract(k.data, '$.address'), k.lead, k.team, "
      + "json_extract(k.data, '$.at'), k.person, COALESCE(json_extract(k.data, '$.declined'), 0)" + KEPT("invite") + " AND ?2 IS NULL "
      /* One kept declined never takes the place of one its leader has made since. */
      + "AND NOT (COALESCE(json_extract(k.data, '$.declined'), 0) > 0 AND EXISTS (SELECT 1 FROM invites s WHERE s.licence = o.licence AND s.address = json_extract(k.data, '$.address') AND s.lead = k.lead AND s.declined_at = 0))").bind(I, P), /* plant:back-invites */
    ...oneInvite.map(sql => db.prepare(sql(inviteOwned, OWNER) + " AND " + ON("invites")).bind(I, P)), /* plant:back-one-invite */
    db.prepare("UPDATE invites SET lead = " + OWNER("invites") + " WHERE " + inviteOwned("invites")).bind(I, P), /* plant:back-invites-owner */
    db.prepare("INSERT OR REPLACE INTO doors (licence, lead, team, rt, url, key_id, box, at) SELECT o.licence, k.lead, k.team, json_extract(k.data, '$.rt'), "
      + "json_extract(k.data, '$.url'), json_extract(k.data, '$.key_id'), json_extract(k.data, '$.box'), json_extract(k.data, '$.at')"
      + KEPT("door") + " AND ?2 IS NULL AND " + LEADS("o")).bind(I, P), /* plant:back-doors */
    db.prepare("INSERT OR IGNORE INTO teams_left (licence, team, rt, url, at) SELECT o.licence, o.team, o.rt, o.url, ?3 FROM move_orders o WHERE "
      + WO("o") + " AND ?2 IS NULL AND o.whole = 1 AND NOT " + LEADS("o")).bind(I, P, now), /* plant:back-leaderless */
    db.prepare("DELETE FROM move_desks WHERE EXISTS (SELECT 1 FROM move_orders o WHERE " + WO("o") + " AND o.id = move_desks.id) AND " + WP("move_desks.person") + " AND " + OF("move_desks")).bind(I, P),
    db.prepare("DELETE FROM move_kept WHERE EXISTS (SELECT 1 FROM move_orders o WHERE " + WO("o") + " AND o.id = move_kept.id) AND (?2 IS NULL OR (kind IN ('admit', 'desk') "
      + "AND person IN (SELECT value FROM json_each(?2)))) AND " + OF("move_kept")).bind(I, P),
    db.prepare("DELETE FROM move_persons WHERE EXISTS (SELECT 1 FROM move_orders o WHERE " + WO("o") + " AND o.id = move_persons.id) AND " + WP("move_persons.person") + " AND " + OF("move_persons")).bind(I, P), /* plant:back-persons */
    /* An order that goes is kept as ended (move_ended, `how` "back" or "lapse"), with whether its former leader still leads, for movesEnded. */
    db.prepare("INSERT OR REPLACE INTO move_ended (id, licence, team, from_person, to_person, whole, how, leads, at) SELECT o.id, o.licence, o.team, o.from_person, "
      + "o.to_person, o.whole, ?4, CASE WHEN " + LEADS("o") + " THEN 1 ELSE 0 END, ?3 FROM move_orders o WHERE " + WO("o")
      + " AND (?2 IS NULL OR NOT EXISTS (SELECT 1 FROM move_persons p WHERE p.id = o.id))").bind(I, P, now, how), /* plant:back-ended */
    db.prepare("DELETE FROM move_orders WHERE " + WO("move_orders") + " AND (?2 IS NULL OR NOT EXISTS (SELECT 1 FROM move_persons p WHERE p.id = move_orders.id))").bind(I, P), /* plant:back-order */
  ];
}
/* AN ORDER NOBODY CAN TAKE ANY MORE: `person`, whom a team of `licence` waits for, holds no team leader's role there as the batch reads it, so the
   order is put back. For the batch that takes the role away, after the statement that does, where ordersTo found such an order; one named or put back
   meanwhile is passed over. `how` it ended (move_ended): "lapse" where the directory said so. */
const ordersLost = (db, licence, person, now, how) => restoreMoved(db, [licence, person], null, now, how, "SELECT w.id FROM move_orders w WHERE w.licence = json_extract(?1, '$[0]') "
  + "AND w.to_person = json_extract(?1, '$[1]') AND w.to_team IS NULL AND NOT " + leadsOn("w.to_person", "w.licence")); /* plant:lost-leads */
/* WHEN THE DIRECTORY FIRST GAVE THE ONE A TEAM WAITS FOR NONE OF ITS ROLES: a row of removals under this prefix and their person, which no act on the
   person reads, so it starts the order's day alone, for the licence's owner too, who is never removed (removalStamp). Cleared as a removal is. */
const AWAITED = "awaited:";
/* Those of `persons` a team of the licence, or some of its members, waits for. */
const ordersTo = async (db, licence, persons) => new Set((await db.prepare("SELECT DISTINCT to_person AS person FROM move_orders WHERE licence = ?1 AND to_team IS NULL AND to_person IN (SELECT value FROM json_each(?2))")
  .bind(licence, JSON.stringify(persons)).all()).results.map(r => r.person));
/* The same for a person erased, `person(q)` naming them in SQL as erase.mjs does, on every licence: `{ sql, values }` each, as its other statements. */
const ordersErased = (person, now) => restoreMoved({ prepare: sql => ({ bind: (...values) => ({ sql, values }) }) }, null, null, now, "lapse", "SELECT w.id FROM move_orders w WHERE w.to_person = @person AND w.to_team IS NULL")
  .map(({ sql, values }) => statement(q => { const at = new Map(), once = (k, make) => { if (!at.has(k)) at.set(k, make()); return at.get(k); };
    return sql.replace(/@person|\?(\d+)/g, (m, n) => once(m, () => (n === undefined ? person(q) : q(values[n - 1])))); }));
/* A freed pooled desk's row (freed_desks) goes a year after it was freed whether or not a grant reads it again, as the relay's swept
   marks do (decision 50: nothing kept without an end). */
const FREED_KEEP_DAYS = 365, FREED_KEEP_MS = FREED_KEEP_DAYS * DAY;
const ERASURE_DAYS = 30, ERASURE_MS = ERASURE_DAYS * DAY;
/* A RELEASED STUDIO KEY'S ROW (releases) lives as long as the cap it is kept for reads it and no longer (the ruling under
   decision 50: "Give those rows an end of their own instead: a releases row lives only as long as the monthly cap reads it"). No
   statement enforces a monthly cap on releases today (schema.sql once said one did); the one reader is holdingOf, whose check answers a
   released key "released". The rule: keep 30 days on releases rows for now; whether releases are capped at all is
   the vendor's to rule. */
const RELEASE_KEEP_DAYS = 30, RELEASE_KEEP_MS = RELEASE_KEEP_DAYS * DAY;
/* A check names at most ERASED_MAX erased desks, the rows ending soonest (erasedFor). Past it no row's clock runs: the purge keeps each
   row beyond the first ERASED_MAX of its licence at least ERASURE_MS ahead, so its thirty days start once the rows before it have gone
   (review 3 of erasure, finding 3: a person on pooled computers holds a new key each morning, and one erasure can pass it). */
const ERASED_MAX = 256;
const ORDER_RETENTION_YEARS = 6, ORDERS_HOLD = "orders";
/* THE LAST YEAR AN ORDER IS KEPT: through 31 December of its revenue year (migrations/0016_erase.sql writes the cautious year where its
   licence cannot be known), or of the year after it was made where it records none, plus ORDER_RETENTION_YEARS; while purge_holds holds
   ORDERS_HOLD nothing goes. One expression, which purgeRetention deletes by and person/erase's "what stays" names by, so the rule is said
   once. `o` prefixes the orders table's columns ("" or an alias with its dot). */
const orderYearOf = ms => "CAST(strftime('%Y', " + ms + " / 1000, 'unixepoch') AS INTEGER)";
const orderLastYear = o => "COALESCE(" + o + "revenue_year, " + orderYearOf(o + "at") + " + 1) + " + ORDER_RETENTION_YEARS;
const FAILED_PAYMENT_DAYS = 30;
/* A lead seat's code: 16 Crockford symbols, 80 random bits. */
const SEAT_CODE_LEN = 16, SEAT_CODE_RE = /^[0-9A-HJKMNP-TV-Z]{16}$/;
/* ONE PERSON, AT MOST THREE ACTIVE DESKS (board 980, stage 3; the condition agreed:
   Studio caps one person at three active desks). A desk is active while it proved its person within its licence's
   grace; without the cap one account shared by thirty agents would be one seat (the lead engineer's page,
   section 3). Desks sign in here themselves, so this is the count, and no certificate is made past it. */
const DESKS_PER_PERSON = 3;
/* THE DOORS (the door-finding): at most DOORS_PER_LEAD in one lead's set, DOORS_HANDED in a desk's answer; a team id and a relay
   team id in Studio's shape. A DOOR'S RELAY IS ONE THE APPS TRUST, AND NOTHING ELSE (review of the sign-in service, finding
   3; decision 31: "the desk keeps and knocks on a door only where its address is one of the relay
   addresses the build itself trusts (ours), the same list the service pins doors to when it stores them"): DOOR_RELAYS, the
   shipped relay, as src/relay.mjs RELAY_URL writes it into a team row (src/wire.cjs RELAY_ORIGIN without its last slash), taken
   with or without that slash; and on the Test Service (onTestService, answering under API_STAGING) the staging relay
   too, DOOR_RELAYS_STAGING. These are the engine's samples' "installed" rows, and on staging its "unpackaged" rows besides (the
   engine's tests/door-relays.json, which the desk reads; its bytes are Studio's tests/fixtures/door-relays.json). doorRelayOk is
   the one judge of a door's address. A door carries no lead's signature over its address, so no lead key, a co-lead's or a stolen
   one, can steer a desk the service certifies to a relay a lead never chose. When a customer's own relay becomes a product
   feature this list becomes a setting here and on the desk. */
/* A team past DOORS_PER_LEAD that its leader's Studio never named in a set is in no row here, doors or teams: a key freed is not told to its relay team
   (freedNotices), which refuses that key only from a grant that lists it, or once the key's certificate ends. */
const DOORS_PER_LEAD = 16, DOORS_HANDED = 16, DOORS_CLOSED = 64; /* DOORS_CLOSED: the teams one set may name as closed */
const DOOR_RELAYS = Object.freeze(["https://etiuda.dev/relay/v1"]);
const DOOR_RELAYS_STAGING = Object.freeze(["https://etiuda.dev/relay-staging/v1"]);
const doorRelayOk = (url, staging) => {
  if (typeof url !== "string") return false;
  const bare = url.endsWith("/") ? url.slice(0, -1) : url;
  return DOOR_RELAYS.indexOf(bare) >= 0 || (staging === true && DOOR_RELAYS_STAGING.indexOf(bare) >= 0); /* plant:door-staging */
};
const DOOR_TEAM_RE = /^t-[0-9a-f]{16}$/, DOOR_RT_RE = /^[0-9a-f]{32}$/;
/* THE LEAD'S LIST (the product designer's Team screen): people whose desk signed in within LIST_DAYS, at most LIST_MAX of them. */
const LIST_DAYS = 30, LIST_MAX = 100;
/* A SEAT THAT LEFT AT ITS PERSON'S OWN PURCHASE (departures): told to the person and to the leaders of the licence it left for LEFT_SHOWN_DAYS,
   at most LEFT_MAX to the person and LIST_MAX to a leader, newest first. */
const LEFT_SHOWN_DAYS = 30, LEFT_MAX = 5;
/* A lead's own list where it is paged (core.mjs memberList): LIST_PAGE members and LIST_PAGE invitations a page, LIST_PAGES pages at most. */
const LIST_PAGE = 1000, LIST_PAGES = 100;
/* The seats' list read a page at a time (core.mjs seatPage): SEAT_PAGE rows a page. */
const SEAT_PAGE = 100;
/* A page of person/list read by cursor: up to LIST_ROWS of its people, of its asks and of its invitations each. */
const LIST_ROWS = 250;
/* The organisation read a page at a time (org/teams, org/people): ORG_PAGE rows a page; a change of team leader that lapsed is shown on its
   team for ORG_LAPSED_DAYS. */
const ORG_PAGE = 1000, ORG_LAPSED_DAYS = 14;
const FIND_MIN = 3, FIND_MAX = 10, FIND_QUERY_MAX = 254;
/* What a licence row holds where a purchase key's and address's hashes went, columns the schema keeps NOT NULL and unique:
   a value no hash (64 hex) ever is. */
/* THE OWNER'S SWITCH as a licence the attach or a payment makes starts (decision 47's addition): false, only people the owner or a
   named lead admitted are seated; true, colleagues' desks are seated by the organisation admission. The default is the vendor's to rule. */
const ORG_DESKS_DEFAULT = false;
const NO_KEY = "signin:";
/* Admits' values beside a tenant's or a domain's hash. */
const PERSON = "person:", PERSONAL = "personal";
/* The unit a desk's own trial is had by, beside the person's keyed hash (Studio's is PERSON's, or the organisation's). */
const DESK_TRIAL = "desk:";
/* THE VERSION NOTES' ROUTES, each to the Worker secret it serves; the most bytes a note is, rules.noteMax, is its reader's. */
const NOTES = Object.freeze({ "note/desk": "NOTE_DESK", "note/studio": "NOTE_STUDIO" });
/* What a keyed hash is taken of: a line naming the kind, then the value, so one kind never stands for another. */
const KEYED = Object.freeze({
  ip: "etiuda-licence-ip", seen: "etiuda-licence-seen",
  person: "etiuda-licence-person", tid: "etiuda-licence-tid", oid: "etiuda-licence-oid", token: "etiuda-licence-token",
  personOut: "etiuda-licence-person-out", org: "etiuda-licence-org", ref: "etiuda-licence-ref",
  /* An address someone typed to invite or name a person (an address is not kept in clear where a keyed hash can do the matching), and
     the handle a lead's Studio is given for one on its licence. */
  address: "etiuda-licence-address", inviteOut: "etiuda-licence-invite-out",
  mark: "etiuda-licence-mark",
  /* A person's mark on the store grant, certificate and notice the relay reads, in place of their code. */
  storeMark: "etiuda-licence-store-mark",
  /* A person's mark on a seat certificate, per licence as its `person` is, in place of their code. */
  seatMark: "etiuda-licence-seat-mark",
  /* The handle a person's Studio is given for each of their Studio keys (keys/list), so no body names another computer's key. */
  keyOut: "etiuda-licence-key-out",
  /* The key a page of the seats' list seals its place under (cursorSeal). */
  cursor: "etiuda-licence-seat-list-cursor",
});

/* The tables holding rows sealed under KEEP_KEYS and what each row is bound to, in the order admin/keep walks them. */
const KEPT_TABLES = Object.freeze([{ table: "store_keys", bound: storeKeysBound }, { table: "team_keys", bound: teamKeyBound }, { table: "team_names", bound: teamNameBound }, { table: "catalog_offers", bound: catalogNameBound }]); /* plant:kept-names */

const HEX64 = /^[0-9a-f]{64}$/, HEX128 = /^[0-9a-f]{128}$/;
const KEY_HANDLE_RE = /^[0-9a-f]{32}$/;
const ID_RE = /^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$/;
const plain = v => !!v && typeof v === "object" && !Array.isArray(v);
const exactly = (o, names, optional) => Object.keys(o).every(k => names.includes(k) || (optional || []).includes(k))
  && names.every(k => Object.prototype.hasOwnProperty.call(o, k));
const isT = v => Number.isSafeInteger(v) && v > 0;
/* The platform a sign-in or a renewal may name, one of PLATFORMS, signed (requests.mjs platformLine). */
const platformOk = b => b.platform === undefined || PLATFORMS.includes(b.platform);
/* A lead's doors as door/set takes them: at most DOORS_PER_LEAD, each exactly {team, rt, url, keyId, box} of its shape, keyId the
   signer's own canonical id (`keyId`, requests.mjs leadKeyId), and no team twice. A `label`, the team's name in plain, is taken and kept nowhere. */
const doorsShape = (doors, keyId, staging) => Array.isArray(doors) && doors.length <= DOORS_PER_LEAD /* plant:door-count */
  && doors.every(d => plain(d) && exactly(d, ["team", "rt", "url", "keyId", "box"], ["label"]) && (d.label === undefined || labelOk(d.label)) && DOOR_TEAM_RE.test(String(d.team))
    && DOOR_RT_RE.test(String(d.rt)) && doorRelayOk(d.url, staging) /* plant:door-url */
    && d.keyId === keyId && HEX64.test(String(d.box))) /* plant:door-key-id */
  && new Set(doors.map(d => d.team)).size === doors.length;
/* The teams whose doors a set closes, where it names any: team ids, none twice and none among the doors it sets. */
const closedShape = (closed, doors) => closed === undefined || (Array.isArray(closed) && closed.length > 0 && closed.length <= DOORS_CLOSED
  && closed.every(t => typeof t === "string" && DOOR_TEAM_RE.test(t) && !doors.some(d => d.team === t)) && new Set(closed).size === closed.length); /* plant:door-closed-shape */
/* The keys of a copy as the engine's key file holds them, at a relay this service may name (doorRelayOk). */
const copyKeysOk = (k, staging) => plain(k) && exactly(k, ["k", "s", "rt", "url"]) && HEX64.test(String(k.k)) && HEX64.test(String(k.s)) && DOOR_RT_RE.test(String(k.rt)) && doorRelayOk(k.url, staging);
const unhex = s => Uint8Array.from(String(s).match(/../g) || [], h => parseInt(h, 16));
const dayOf = ms => new Date(ms).toISOString().slice(0, 10);
function randomHex(n) { const b = new Uint8Array(n); globalThis.crypto.getRandomValues(b); return Q.toHex(b); }

/* WHAT THE SERVICE KEEPS OF A PERSON (the one act of acceptance, part S1; option A, chosen as simpler and more robust;
   the design's 2.1 and A3, the lead engineer's design, in the
   office). From a sign-in's token: the person's name, their address, and whether their provider vouches the address, whether they are a guest of the directory (guestOf), and nothing else.
   Microsoft: `name`, and `preferred_username` where it is an address, which its ID token reference names for "human-readable UI as a
   username" and says "can't be used to make authorization decisions"; its `email` claim is not read on its own ("Never use it for authorization or
   to save data for a user"), so on its own Microsoft vouches for no address here (but see its one mark, below). Google: `name`, and `email`, vouched where `email_verified` is true
   at an address Google has the say over, Gmail's or the account's own Workspace domain (googleOwns). A third provider gives nothing. A name is kept to NAME_MAX characters with control and direction-override characters taken out, so no name
   can rearrange what a lead's screen shows beside it; an address is one shape of local part, "@" and a dotted domain, at most ADDRESS_MAX.
   Each is null where the token carries none, and a null leaves what was kept (identStatement).
   MICROSOFT'S ONE MARK (board 1017; the word: an address is vouched where "Microsoft itself marks [its domain]
   verified, if Microsoft gives such a mark"). Its optional claims reference (learn.microsoft.com/en-us/entra/identity-platform/
   optional-claims-reference, updated 2026-08-20) defines `xms_edov` as a "Boolean value indicating whether the user's email domain owner has
   been verified": "An email is considered to be domain verified if it belongs to the tenant where the user account resides and the tenant
   admin has done verification of the domain", or is a Microsoft account's, a Google account's or a one-time passcode's; "For this claim to be
   returned in the token, the presence of the `email` claim is required." So `email` is read only where `xms_edov` is exactly true, and is
   then vouched as a Google Workspace address is: the domain's verified owner says whose it is. Every other Microsoft token is as above. Both
   are optional claims Microsoft sends only where the app's registration asks for them (an act at the registration, not in this code). */
const NAME_MAX = 128, ADDRESS_MAX = 254;
/* The service's one fold of an address, for every write and comparison of one (the test architect's hold 5 on S2): JavaScript's lower case. */
const keyOfAddress = v => (typeof v === "string" ? v.toLowerCase() : null);
/* THE CALLER'S ADDRESS AS IT IS BUCKETED: an IPv6 address by its /64, which one holder holds whole, written one way whatever its form,
   its zone id dropped; an IPv4 address mapped into IPv6 as that IPv4 address; an IPv4 address whole; no address at all "unknown". */
function callerOf(raw) {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!s) return "unknown";
  if (s.indexOf(":") < 0) return s;
  let v = s.toLowerCase().split("%")[0];
  const dotted = /^(.*:)(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(v);
  if (dotted) {
    const o = dotted.slice(2).map(Number);
    if (o.some(x => x > 255)) return s;
    v = dotted[1] + (o[0] * 256 + o[1]).toString(16) + ":" + (o[2] * 256 + o[3]).toString(16);
  }
  const halves = v.split("::");
  if (halves.length > 2) return s;
  const head = halves[0] ? halves[0].split(":") : [], tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const g = halves.length === 2 ? head.concat(Array(Math.max(0, 8 - head.length - tail.length)).fill("0"), tail) : head;
  if (g.length !== 8 || !g.every(x => /^[0-9a-f]{1,4}$/.test(x))) return s;
  const n = g.map(x => parseInt(x, 16));
  if (n.slice(0, 5).every(x => x === 0) && n[5] === 0xffff) return [n[6] >> 8, n[6] & 255, n[7] >> 8, n[7] & 255].join(".");
  return n.slice(0, 4).map(x => x.toString(16)).join(":") + "::/64"; /* plant:ipv6-64 */
}
const ADDRESS_RE = /^[^\s@\x00-\x1f\x7f]{1,64}@[^\s@\x00-\x1f\x7f]+\.[^\s@\x00-\x1f\x7f.]+$/;
const nameOf = v => {
  if (typeof v !== "string") return null;
  const s = Array.from(v.replace(/[\p{Cc}\u2028\u2029\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu, " ").replace(/\s+/g, " ").trim()).slice(0, NAME_MAX).join("").trim();
  return s ? s : null;
};
const addressOf = v => (typeof v === "string" && v.length <= ADDRESS_MAX && ADDRESS_RE.test(v.trim()) ? v.trim() : null); /* plant:ident-address */
/* NORMALISED SEARCH TEXT (case and diacritics folded, including Polish ł and European ligatures) and word/address terms for colleague search. */
const FOLD_EXTRA = Object.freeze({ "ł": "l", "ø": "o", "đ": "d", "ð": "d", "þ": "th", "ß": "ss", "æ": "ae", "œ": "oe" });
function foldSearch(v) {
  if (typeof v !== "string") return null;
  const s = v.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[łøđðþßæœ]/g, c => FOLD_EXTRA[c] || c).replace(/\s+/g, " ").trim();
  return s ? s : null;
}
const SEARCH_TERMS_MAX = 32;
function searchTerms(name, address) {
  const out = new Set();
  const add = t => { if (t && out.size < SEARCH_TERMS_MAX) out.add(t.slice(0, ADDRESS_MAX)); };
  const nf = foldSearch(name);
  if (nf) {
    add(nf);
    for (const word of nf.split(/\s+/)) {
      add(word);
      for (const part of word.split(/[.,@_\-/'’()]+/)) add(part);
    }
  }
  const af = foldSearch(address);
  if (af) {
    add(af);
    const at = af.indexOf("@");
    if (at > 0 && at + 1 < af.length) add(af.slice(at + 1));
    for (const part of af.split(/[.@_\-+]+/)) add(part);
  }
  return Array.from(out);
}
function nextPrefix(s) {
  const cps = Array.from(s, ch => ch.codePointAt(0));
  for (let i = cps.length - 1; i >= 0; i--) {
    let next = cps[i] + 1;
    if (next === 0xd800) next = 0xe000;
    if (next <= 0x10ffff) return cps.slice(0, i).map(c => String.fromCodePoint(c)).join("") + String.fromCodePoint(next);
  }
  return null;
}
/* A GUEST OF A MICROSOFT DIRECTORY: signed in to the tenant `tid`, but at home in another. `idp` "Records the identity provider that authenticated
   the subject of the token. This value is identical to the value of the issuer claim unless the user account isn't in the same tenant as the issuer -
   guests, for instance. If the claim isn't present, it means that the value of `iss` can be used instead", and may be 'live.com' or an address
   holding the home tenant's id (learn.microsoft.com/en-us/entra/identity-platform/id-token-claims-reference, which lists it among the claims most
   tokens carry unasked). Read by the one choice that seats everyone at a company: deskLicence, STILL_ADMITTED and the leader's list. */
const guestOf = claims => typeof claims.tid === "string" && typeof claims.idp === "string" && claims.idp !== "" && claims.idp !== claims.iss
  && !claims.idp.toLowerCase().includes(claims.tid.toLowerCase()); /* plant:guest-of */
/* THE VERIFIED DOMAIN OF A WORK ACCOUNT (board 1017; the word: "for a work account, the verified
   domain where the provider gives one (Microsoft: only when xms_edov is true; Google: hd where present)"), so an owner or a lead can tell two
   people apart who claim one address. Microsoft: the domain of the email xms_edov marks, for an account of a work tenant, never the personal
   tenant's (CONSUMERS_TENANT). Google: hd where present (the Workspace domain; absent for an account outside a Google hosted domain, as the
   fixture of Google's documented claims has it). In lower case, of a domain's shape; null otherwise. */
const DOMAIN_RE = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/;
const domainOf = v => (typeof v === "string" && v.length <= 253 && DOMAIN_RE.test(v.toLowerCase()) ? v.toLowerCase() : null);
/* WHERE GOOGLE VOUCHES AN ADDRESS: at Gmail's own domains, or at the domain it names as the account's company (`hd`). "email_verified can also be true
   as Google initially verified the user when the Google account was created, however ownership of the third party email account may have since
   changed" (developers.google.com/identity/gsi/web/guides/verify-google-id-token), so anywhere else it stands for nobody. */
const googleOwns = (address, claims) => { const at = domainOf(address.slice(address.lastIndexOf("@") + 1));
  return at !== null && (at === "gmail.com" || at === "googlemail.com" || at === domainOf(claims.hd)); };
function identOf(pid, claims) {
  /* A PERSONAL MICROSOFT ACCOUNT IS NEVER VOUCHED (the rule: the service "treats a personal
     Microsoft account's address (the consumer tenant, tid 9188040d-6c67-4c5b-b112-36a304b66dad) as unvouched whatever the token says"): the mark
     is honoured only for an account of a work tenant, so a consumer token's email and xms_edov are passed over and it is kept as below. */
  if (pid === "microsoft" && claims.xms_edov === true && claims.tid !== CONSUMERS_TENANT /* plant:ident-ms-personal */ && addressOf(claims.email) !== null) return { name: nameOf(claims.name), address: addressOf(claims.email), vouched: 1, /* plant:ident-ms-edov */
    domain: domainOf(addressOf(claims.email).split("@")[1]) }; /* plant:ident-ms-domain */
  if (pid === "microsoft") { const address = addressOf(claims.preferred_username); return { name: nameOf(claims.name), address, vouched: address === null ? null : 0, domain: null }; } /* plant:ident-ms */
  if (pid === "google") { const address = addressOf(claims.email); return { name: nameOf(claims.name), address, vouched: address === null ? null : claims.email_verified === true && googleOwns(address, claims) ? 1 : 0, /* plant:ident-google-owns */
    domain: domainOf(claims.hd) }; } /* plant:ident-google-domain */
  return null;
}
/* Someone nobody accepted has their name and address cleared NAMES_DAYS after their last sign-in (ruled 2026-11-16 22:15, "cleared 30 days
   after the last sign-in for someone nobody accepted, not a year"; purgeRetention); the row itself keeps its own end. */
const NAMES_DAYS = 30, NAMES_MS = NAMES_DAYS * DAY;
/* THE ONE ACT (part S2): an ask lives ASK_DAYS, answered or not, and an invitation INVITE_DAYS (the design's 2.1: "answered, taken back, or 30
   days"; "used, withdrawn, or 30 days"); an ask's id is 32 hex, a licence's public reference 32 hex (refOf), a team's name at most LABEL_MAX
   characters, the shape a name is kept in (labelOk: nameOf leaves it as it is). */
const ASK_DAYS = 30, ASK_MS = ASK_DAYS * DAY, INVITE_DAYS = 30, INVITE_MS = INVITE_DAYS * DAY, LABEL_MAX = 64;
const ASK_ID_RE = /^[0-9a-f]{32}$/, REF_RE = /^[0-9a-f]{32}$/;
const labelOk = v => typeof v === "string" && v.length >= 1 && v.length <= LABEL_MAX && nameOf(v) === v; /* plant:label-ok */
/* A team's name as team/key takes it, "" for none given: its length in characters, as the pinned engine counts one. */
const teamNameOk = v => v === "" || (typeof v === "string" && Array.from(v).length <= LABEL_MAX && nameOf(v) === v); /* plant:team-name-ok */

/** A lead seat's code: SEAT_CODE_LEN Crockford symbols, each from five random bits. */
function makeSeatCode() {
  const b = new Uint8Array(SEAT_CODE_LEN);
  globalThis.crypto.getRandomValues(b);
  return Array.from(b, x => Q.CROCKFORD[x & 31]).join("");
}

/** A statement's values in the order it names them: q(v) is the ?N standing for v, the same N for the same value, so a
 *  statement composed of optional parts binds exactly what it names (D1 refuses a value no ?N names). */
function params() {
  const values = [];
  const q = v => { const x = v === undefined ? null : v; let i = values.indexOf(x); if (i < 0) { values.push(x); i = values.length - 1; } return "?" + (i + 1); };
  q.values = values;
  return q;
}

/** An organisation as admits keeps it: keyed under HASH_KEY, of the provider's id and the organisation's own value. */
const orgKeyed = (hmacKey, provider, value) => keyedHash(hmacKey, KEYED.org, String(provider) + "\n" + String(value).toLowerCase()); /* plant:org-keyed */

/** HMAC-SHA-256 under `hmacKey` (a WebCrypto HMAC key) of `kind`'s line and then `value`, as lower-case hex. */
async function keyedHash(hmacKey, kind, value) {
  const enc = new TextEncoder(), head = enc.encode(kind + "\n");
  const tail = typeof value === "string" ? enc.encode(value) : value;
  const all = new Uint8Array(head.length + tail.length);
  all.set(head, 0); all.set(tail, head.length);
  return Q.toHex(await globalThis.crypto.subtle.sign("HMAC", hmacKey, all));
}

/* A PAGE'S PLACE IN THE SEATS' LIST (core.mjs seatPage): the last row's licence and sort key, sealed (AES-GCM) under a key kept from the
   service's own, so Studio echoes it and reads nothing in it, the person's own id included, and a cursor nobody here made opens to null. */
const CURSOR_RE = /^[A-Za-z0-9_-]{22,4096}$/;
const hexBytes = h => Uint8Array.from(h.match(/../g), x => parseInt(x, 16));
const cursorKey = async hmacKey => globalThis.crypto.subtle.importKey("raw", hexBytes(await keyedHash(hmacKey, KEYED.cursor, "seat/list")),
  "AES-GCM", false, ["encrypt", "decrypt"]);
async function cursorSeal(hmacKey, place) {
  const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
  const sealed = new Uint8Array(await globalThis.crypto.subtle.encrypt({ name: "AES-GCM", iv }, await cursorKey(hmacKey), new TextEncoder().encode(JSON.stringify(place))));
  const all = new Uint8Array(iv.length + sealed.length);
  all.set(iv, 0); all.set(sealed, iv.length);
  let bin = "";
  for (const b of all) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function cursorPlace(hmacKey, text) {
  try {
    const all = Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), ch => ch.charCodeAt(0));
    const plain = await globalThis.crypto.subtle.decrypt({ name: "AES-GCM", iv: all.subarray(0, 12) }, await cursorKey(hmacKey), all.subarray(12));
    return JSON.parse(new TextDecoder().decode(plain));
  } catch { return null; }
}
/* A read's place (seat/list, org/teams, org/people): [licence, route, the last row's key], or null. */
async function orgCursorOpen(hmacKey, text) {
  const v = await cursorPlace(hmacKey, text);
  return Array.isArray(v) && v.length === 3 && Number.isSafeInteger(v[0]) && typeof v[1] === "string" && typeof v[2] === "string" ? v : null;
}

/* ---- answers ------------------------------------------------------------------------------------------------------ */

const answer = (status, obj) => new Response(JSON.stringify(obj), {
  status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
/* signin/desk binds `answer` over this so each return stays the call the record reads, and an open request is carried on an ok answer. */
const answerPlain = answer;
const missing = () => new Response(null, { status: 404, headers: { "cache-control": "no-store" } });
/* ONE REFUSAL FOR EVERYTHING A GUESS COULD LEARN FROM (A3): a grant fetch without a proof or for a key holding nothing. */
const refused = () => answer(403, { ok: false, reason: "refused" });
const malformed = () => answer(400, { ok: false, reason: "malformed" });
const slowDown = () => answer(429, { ok: false, reason: "slow-down" });
const unavailable = () => answer(503, { ok: false, reason: "unavailable" });
const fault = () => answer(500, { ok: false, reason: "fault" });

/* ---- the service ---------------------------------------------------------------------------------------------------- */

/**
 * The service over `o.rules` (the pinned forms: licenceBytes, grantBytes, delegationBytes, grantWhy, callSkewMs,
 * grantMaxMs, delegationMaxMs, noteMax), `o.roots` (the root public halves a delegation must trace to; worker.mjs passes the
 * vendor's root and only a leg passes another) and `o.clock` (ms).
 */
function makeService(o) {
  const rules = o.rules, roots = o.roots, clock = o.clock || (() => Date.now());
  /* The one way out to the network: sign-in's published keys and the payment providers' APIs (pay.mjs), and nothing else. A leg passes a stand-in. */
  const fetchOut = o.fetch || ((url, init) => globalThis.fetch(url, init));
  const trialOncePer = o.trialOncePer || TRIAL_ONCE_PER;
  if (trialOncePer !== "organisation" && trialOncePer !== "person") throw new Error("a trial is had once per organisation or per person");
  if (!rules || typeof rules.licenceBytes !== "function" || typeof rules.grantBytes !== "function"
      || typeof rules.delegationBytes !== "function" || typeof rules.grantWhy !== "function" || !Number.isSafeInteger(rules.noteMax))
    throw new Error("the licence service needs the pinned engine's licence, grant and delegation forms, and its note's limit");
  if (!Array.isArray(roots) || roots.length < 1 || !roots.every(r => HEX64.test(String(r))))
    throw new Error("the licence service needs the root public halves a delegation must trace to");
  const skew = rules.callSkewMs, grantMax = rules.grantMaxMs;
  const pay = makePayRoute({ clock, fetch: fetchOut, timeoutMs: o.paddleTimeoutMs, consts: { NO_KEY, PERSON, PERSONAL, SEAT_CODE_RE, ORG_DESKS_DEFAULT },
    providers: { paddle: paddleProvider(), stripe: stripeProvider() } });

  async function verified(pubHex, bytes, sigHex) {
    if (!HEX64.test(String(pubHex)) || !HEX128.test(String(sigHex))) return false;
    try {
      const k = await globalThis.crypto.subtle.importKey("raw", unhex(pubHex), { name: "Ed25519" }, false, ["verify"]);
      return await globalThis.crypto.subtle.verify({ name: "Ed25519" }, k, unhex(sigHex), bytes);
    } catch { return false; }
  }

  /* THE CONFIGURATION: the service key, the delegation and the hash key, judged once per isolate and per value. The
     delegation must be the root's, certify this very key for "licence" and "relay-grant", and run forwards for no longer
     than the relay accepts; HASH_KEY must be 32 bytes in hex; otherwise nothing is signed, kept or answered. */
  let memo = null;
  async function configOf(env) {
    const sk = env && env.SERVICE_KEY, dj = env && env.DELEGATION, hk = env && env.HASH_KEY;
    const id = String(sk) + "\n" + String(dj) + "\n" + String(hk);
    if (memo && memo.id === id) return memo.cfg;
    memo = { id, cfg: await judgeConfig(sk, dj, hk) };
    return memo.cfg;
  }
  async function judgeConfig(sk, dj, hk) {
    if (typeof hk !== "string" || !HEX64.test(hk)) return null; /* plant:hash-key */
    let d;
    try { d = typeof dj === "string" ? JSON.parse(dj) : null; } catch { return null; }
    if (!plain(d) || d.kind !== DELEGATION_KIND || d.format !== 1
        || !exactly(d, ["kind", "format", "key", "may", "from", "until", "sig"])) return null;
    if (!plain(d.key) || !exactly(d.key, ["id", "pub"]) || !ID_RE.test(String(d.key.id)) || !HEX64.test(String(d.key.pub))) return null;
    if (!Array.isArray(d.may) || !d.may.includes("licence") || !d.may.includes("relay-grant")) return null;
    if (!Number.isSafeInteger(d.from) || !Number.isSafeInteger(d.until) || d.until <= d.from
        || d.until - d.from > rules.delegationMaxMs) return null;
    if (!plain(d.sig) || !HEX128.test(String(d.sig.value))) return null;
    let roo = false;
    for (const r of roots) if (await verified(r, rules.delegationBytes(d), d.sig.value)) roo = true;
    if (!roo) return null; /* plant:config-root */
    if (typeof sk !== "string" || !/^[0-9a-f]+$/.test(sk)) return null;
    try {
      const subtle = globalThis.crypto.subtle;
      const open = await subtle.importKey("pkcs8", unhex(sk), { name: "Ed25519" }, true, ["sign"]);
      const x = (await subtle.exportKey("jwk", open)).x;
      const pub = Q.toHex(Uint8Array.from(atob(x.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0)));
      if (pub !== d.key.pub) return null;
      const key = await subtle.importKey("pkcs8", unhex(sk), { name: "Ed25519" }, false, ["sign"]);
      const hmac = await subtle.importKey("raw", unhex(hk), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
      return { delegation: d, key, hmac };
    } catch { return null; }
  }
  async function signHex(cfg, bytes) {
    return Q.toHex(await globalThis.crypto.subtle.sign({ name: "Ed25519" }, cfg.key, bytes));
  }

  /* ---- sign-in: the providers, their keys, the token ---------------------------------------------------------------- */

  /* THE PROVIDERS TRUSTED, judged once per value of PROVIDERS: a Map of id to provider, empty where PROVIDERS is unset, and
     null where it is set but not a list of providers (the sign-in routes then answer "unavailable"). */
  let providersMemo = null;
  function providersOf(env) {
    const text = env ? env.PROVIDERS : undefined;
    if (providersMemo && providersMemo.text === text) return providersMemo.map;
    providersMemo = { text, map: judgeProviders(text) };
    return providersMemo.map;
  }
  function judgeProviders(text) {
    const map = new Map();
    if (text === undefined || text === null || text === "") return map;
    let list;
    try { list = typeof text === "string" ? JSON.parse(text) : null; } catch { return null; }
    if (!Array.isArray(list) || list.length > 16) return null;
    const URL_RE = /^https:\/\/[a-z0-9.-]+(?::\d{1,5})?\/[\x21-\x7e]*$/, ISS_RE = /^[\x21-\x7e]{1,200}$/;
    for (const e of list) {
      if (!plain(e) || typeof e.id !== "string" || !/^[a-z][a-z0-9-]{1,30}$/.test(e.id) || map.has(e.id)) return null;
      const base = PROVIDER_DEFAULTS[e.id] || {};
      const p = { id: e.id, clientId: e.clientId, issuer: e.issuer || base.issuer, jwks: e.jwks || base.jwks,
        org: e.org === undefined ? base.org : e.org, personal: e.personal === undefined ? base.personal : e.personal,
        service: e.service === undefined ? null : e.service };
      if (p.service !== null && (typeof p.service !== "string" || !p.service || p.service.length > 200 || /\s/.test(p.service))) return null;
      if (typeof p.clientId !== "string" || p.clientId.length > 200 || /\s/.test(p.clientId)) return null;
      if (!Array.isArray(p.issuer) || p.issuer.length < 1 || p.issuer.length > 4 || !p.issuer.every(i => typeof i === "string" && ISS_RE.test(i))) return null;
      if (typeof p.jwks !== "string" || !URL_RE.test(p.jwks)) return null;
      if (p.org !== null && (typeof p.org !== "string" || !/^[a-z_]{1,40}$/.test(p.org))) return null;
      if (p.personal !== null && p.personal !== undefined && typeof p.personal !== "string") return null;
      if (p.personal === undefined) p.personal = null;
      if (p.clientId) map.set(p.id, Object.freeze(p)); /* plant:provider-client */
    }
    return map;
  }

  /* THE PUBLISHED KEYS, per provider, in this isolate: {keys: Map kid -> {jwk, key}, at, ttl}. A fetch that fails, and a 200
     that is malformed or holds no usable key, keeps what was held; with nothing held it is the provider down,
     and the route answers "unavailable". */
  const keyCache = new Map();
  async function loadKeys(p, now) {
    const old = keyCache.get(p.id);
    const kept = () => {
      if (old) { old.at = now; old.ttl = KEYS_TTL_MIN; return old; }
      throw Object.assign(new Error("provider down"), { down: true });
    };
    let res, text;
    try {
      /* "manual", never "error": Cloudflare's runtime refuses redirect "error" with a TypeError (measured under wrangler dev,
         2026-11-13: "use manual and check the response status code"), which made every real sign-in answer "unavailable". A 3xx
         is not ok, so the line below still refuses a redirect, as "error" meant to. */
      res = await fetchOut(p.jwks, { method: "GET", redirect: "manual", headers: { accept: "application/json" } });
      if (!res || !res.ok) throw new Error("keys " + (res && res.status));
      text = await res.text();
      if (text.length > KEYS_MAX) throw new Error("keys too long");
    } catch { return kept(); }
    let doc = null;
    try { doc = JSON.parse(text); } catch { doc = null; }
    const keys = new Map();
    for (const k of (plain(doc) && Array.isArray(doc.keys) ? doc.keys : [])) {
      if (!plain(k) || k.kty !== "RSA" || typeof k.kid !== "string" || typeof k.n !== "string" || typeof k.e !== "string") continue;
      if (k.use !== undefined && k.use !== "sig") continue;
      if (k.alg !== undefined && k.alg !== "RS256") continue;
      keys.set(k.kid, { jwk: k, key: null });
    }
    if (keys.size === 0) return kept(); /* plant:keys-empty */
    const m = /max-age=(\d+)/.exec((res.headers && res.headers.get("cache-control")) || "");
    const ttl = Math.min(KEYS_TTL_MAX, Math.max(KEYS_TTL_MIN, m ? Number(m[1]) * 1000 : KEYS_TTL_MAX));
    const entry = { keys, at: now, ttl };
    keyCache.set(p.id, entry);
    return entry;
  }
  async function keyFor(p, kid, now) {
    let entry = keyCache.get(p.id);
    if (!entry || now >= entry.at + entry.ttl) entry = await loadKeys(p, now); /* plant:keys-ttl */
    if (!entry.keys.has(kid) && now - entry.at >= KID_REFRESH_MS) entry = await loadKeys(p, now); /* plant:kid-refresh */
    const held = entry.keys.get(kid);
    if (!held) return null;
    if (!held.key) held.key = await globalThis.crypto.subtle.importKey("jwk",
      { kty: "RSA", n: held.jwk.n, e: held.jwk.e, alg: "RS256", ext: true },
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    return held;
  }

  const GUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const B64U_RE = /^[A-Za-z0-9_-]+$/;
  const unb64u = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), ch => ch.charCodeAt(0));
  const jsonOf = s => { try { const v = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(unb64u(s))); return plain(v) ? v : null; } catch { return null; } };
  /* The issuer a template stands for in this token: Microsoft's {tenantid} replaced by the token's own tid, which must be
     a GUID ("Validate that the tid claim is a GUID and the iss claim is of the form .../{tid}/v2.0"); null where it cannot. */
  function issuerFor(template, claims) {
    if (template.indexOf("{tenantid}") < 0) return template;
    if (typeof claims.tid !== "string" || !GUID_RE.test(claims.tid)) return null;
    return template.split("{tenantid}").join(claims.tid);
  }
  const issuerMatches = (p, claims) => typeof claims.iss === "string" && p.issuer.some(i => issuerFor(i, claims) === claims.iss); /* plant:jwt-iss */

  /* AN ID TOKEN, JUDGED: the claims of a token `p` issued for us, or null; null too for any provider in `providers` where
     `p` is not given, the token's own issuer choosing (every route names its provider today). Throws {down} where the keys cannot be had.
     The nonce is returned, not judged: each route binds it as its own rule says. */
  async function judgeToken(token, p0, providers, now) {
    if (typeof token !== "string" || token.length > TOKEN_MAX) return null;
    const parts = token.split(".");
    if (parts.length !== 3 || !parts.every(s => B64U_RE.test(s))) return null;
    const head = jsonOf(parts[0]), claims = jsonOf(parts[1]);
    if (!head || !claims) return null;
    if (head.alg !== "RS256" || typeof head.kid !== "string" || head.kid.length > 200) return null;
    const p = p0 || Array.from(providers.values()).find(x => issuerMatches(x, claims));
    if (!p || !issuerMatches(p, claims)) return null;
    if (!(claims.aud === p.clientId || (Array.isArray(claims.aud) && claims.aud.length === 1 && claims.aud[0] === p.clientId))) return null; /* plant:jwt-aud */
    if (!Number.isFinite(claims.exp) || !(now < claims.exp * 1000)) return null; /* plant:jwt-exp */
    if (claims.nbf !== undefined && !(Number.isFinite(claims.nbf) && claims.nbf * 1000 <= now + TOKEN_LEEWAY_MS)) return null; /* plant:jwt-nbf */
    if (typeof claims.iat !== "number" || !Number.isFinite(claims.iat) || claims.iat * 1000 > now + TOKEN_LEEWAY_MS) return null; /* plant:jwt-iat */
    if (typeof claims.sub !== "string" || !claims.sub || claims.sub.length > 255) return null;
    const held = await keyFor(p, head.kid, now);
    if (!held) return null;
    /* The key's own issuer, where the keys document names one: a templated one for this tenant's issuer, an exact one for
       that issuer alone (Microsoft's consumers key never signs for a work tenant). */
    if (held.jwk.issuer !== undefined && issuerFor(String(held.jwk.issuer).replace(/\{tenantid\}/gi, "{tenantid}"), claims) !== claims.iss) return null; /* plant:key-issuer */
    let good = false;
    try {
      good = await globalThis.crypto.subtle.verify({ name: "RSASSA-PKCS1-v1_5" }, held.key, unb64u(parts[2]),
        new TextEncoder().encode(parts[0] + "." + parts[1]));
    } catch { good = false; }
    if (!good) return null; /* plant:jwt-sig */
    let org = null, personal = false;
    if (p.org === null) org = claims.iss;
    else {
      const v = claims[p.org];
      if (v === undefined || v === null || v === "" || (p.personal && typeof v === "string" && v.toLowerCase() === p.personal.toLowerCase())) personal = true;
      else if (typeof v !== "string" || v.length > 255) return null;
      else org = v;
    }
    return { ident: identOf(p.id, claims) /* plant:ident-kept */, provider: p, iss: claims.iss, sub: claims.sub, exp: claims.exp, iat: claims.iat, nonce: typeof claims.nonce === "string" ? claims.nonce : null,
      tid: typeof claims.tid === "string" ? claims.tid : null, oid: typeof claims.oid === "string" ? claims.oid : null, org, personal, guest: !personal && guestOf(claims) };
  }

  /* THE SERVICE'S ACCESS TOKEN, JUDGED WHOLE (section 11.11; the condition 2), beside the ID token `j` judgeToken took from
     `p`: {roles} where every check holds, else null. RS256 by a key the provider publishes, its signature, version 2.0, the issuer of
     its own tenant, the audience the service's registration, the calling client Etiuda's, the scope, the ID token's own person by oid
     and tid (its own sub is the service's pairwise value and is never read), and the ID token's time rules. THE ONE SEAM: a seat's
     roles come in here, read by rolesOf, and nowhere else. */
  async function judgeAccess(token, p, j, now) {
    if (typeof p.service !== "string" || !p.service) return null;
    if (typeof token !== "string" || token.length > ACCESS_MAX) return null; /* plant:access-size */
    const parts = token.split(".");
    if (parts.length !== 3 || !parts.every(x => B64U_RE.test(x))) return null;
    const head = jsonOf(parts[0]), claims = jsonOf(parts[1]);
    if (!head || !claims) return null;
    if (head.alg !== "RS256") return null; /* plant:access-alg */
    if (typeof head.kid !== "string" || head.kid.length > 200) return null;
    if (claims.ver !== ACCESS_VER) return null; /* plant:access-ver */
    if (typeof claims.tid !== "string" || !GUID_RE.test(claims.tid)) return null;
    if (claims.iss !== "https://login.microsoftonline.com/" + claims.tid + "/v2.0") return null; /* plant:access-iss */
    if (claims.aud !== p.service) return null; /* plant:access-aud */
    if (claims.azp !== p.clientId) return null; /* plant:access-azp */
    if (typeof claims.scp !== "string" || claims.scp.split(" ").indexOf(ACCESS_SCOPE) < 0) return null; /* plant:access-scp */
    if (typeof claims.oid !== "string" || typeof j.oid !== "string" || typeof j.tid !== "string" || claims.oid.toLowerCase() !== j.oid.toLowerCase()
      || claims.tid.toLowerCase() !== j.tid.toLowerCase()) return null; /* plant:access-person */
    if (!Number.isFinite(claims.exp) || !(now < claims.exp * 1000)) return null; /* plant:access-exp */
    if (claims.nbf !== undefined && !(Number.isFinite(claims.nbf) && claims.nbf * 1000 <= now + TOKEN_LEEWAY_MS)) return null;
    if (typeof claims.iat !== "number" || !Number.isFinite(claims.iat) || claims.iat * 1000 > now + TOKEN_LEEWAY_MS) return null;
    /* FRESH, AS A REFRESHED ID TOKEN IS: issued within RENEW_IAT_MS. Studio and the desk
       post each access token the moment the token address issues it (src/licence-client.mjs redeem and refreshed), so only a token kept
       back is older; without this a person whose role the company took away could carry the one issued with it beside fresh ID tokens
       until its exp, about an hour. Not also spent once: inside the window a token says only what Microsoft said of the person within
       it, and a person who held the role then could have had a second token as easily, so the window, not the count, bounds the lag. Where a
       certificate is issued it is spent all the same (accessSpent; the sign-in and seats review, finding 10), so one token kept back mints
       nothing on a second key. */
    if (now - claims.iat * 1000 > RENEW_IAT_MS) return null; /* plant:access-fresh */
    const held = await keyFor(p, head.kid, now); /* plant:access-kid */
    if (!held) return null;
    if (held.jwk.issuer !== undefined && issuerFor(String(held.jwk.issuer).replace(/\{tenantid\}/gi, "{tenantid}"), claims) !== claims.iss) return null; /* plant:access-key-issuer */
    let good = false;
    try {
      good = await globalThis.crypto.subtle.verify({ name: "RSASSA-PKCS1-v1_5" }, held.key, unb64u(parts[2]),
        new TextEncoder().encode(parts[0] + "." + parts[1]));
    } catch { good = false; }
    if (!good) return null; /* plant:access-sig */
    return { roles: rolesOf(claims.roles), exp: claims.exp };
  }
  /* On a licence whose seats follow Entra: the access token's judgement, or `need` where the request carries none, the ID token's own
     claims never standing in. */
  const accessFor = (b, p, j, now) => (b.accessToken === undefined ? { need: true } /* plant:access-needed */ : judgeAccess(b.accessToken, p, j, now));
  /* The roles of an Entra licence's request, or the answer that refuses it: "access-token" where it carries none, its ID token left
     unspent so the client asks the access token by its refresh token and comes again; "token" where the access token does not judge. */
  /* `c` given (a route that issues a certificate), the access token judged is spent too, and one spent before refused as a token. */
  async function rolesIn(b, p, j, now, c) {
    const acc = await accessFor(b, p, j, now);
    if (acc && !acc.need && c && !await accessSpent(c, b.accessToken, acc.exp)) return { no: badToken() };
    return acc && acc.need ? { no: accessNeeded() } : !acc ? { no: badToken() } : { roles: acc.roles };
  }
  /* THE ACCESS TOKEN SPENT (finding 10), in `seen` as an ID token is, until its own end and the skew: true where this call spent it. Its own
     batch, before the one that spends the ID token, so a request refused after it has spent both, as a true refusal spends the ID token. */
  async function accessSpent(c, token, exp) {
    const spend = await tokenSpend(c.cfg, await Q.tokenHash(token), exp);
    const res = await c.db.batch([c.db.prepare("DELETE FROM seen WHERE until < ?1").bind(c.now),
      c.db.prepare("INSERT INTO seen (digest, until) VALUES (?1, ?2) ON CONFLICT (digest) DO NOTHING").bind(spend.digest, spend.until)]);
    return res[1].meta.changes === 1;
  }

  /* What the service signs. A licence's `issued` is the day it is signed, inside the delegation's window as S1 reads it;
     its updates date is the purchase's. A grant runs from now to the earliest of the end it is for, 45 days ahead (the
     relay's longest) and the delegation's own end, which the relay requires (via-window); none is made that ends by now,
     and none leaves here that the pinned relay's own grantWhy would refuse.
     THE PAID END (agreed: a paid licence that ends stops Studio as it stops the
     desk): a paid licence also states `paidUntil`, the instant (ms) its paid time ends, the row's paid_until: a subscription's period end
     or an invoice's paid day, either plus GRACE_DAYS (pay.mjs, scripts/attach-seats.mjs), the very instant its grants and its desks' certificates end on (grantFor,
     certificateFor). A top-level field like the rest, so inside the signed form (the pin's v2SignedBytes takes every field but hash and
     sig.value); a Studio before it never reads it (src/licence.mjs shapeOk takes any further field). `updatesUntil` is issued as before,
     since every Studio in the field calls a file without it unusable. A trial's licence states its own end (`ends`) and no other. */
  async function licenceFor(cfg, row, now, db) {
    const seats = db && row.id !== undefined ? (await inForceOf(db, row, now)).seats : row.seats; /* plant:licence-in-force */
    const doc = { kind: LICENCE_KIND, format: LICENCE_FORMAT, org: row.org, seats, edition: "studio",
      issued: dayOf(now), updatesUntil: row.updates_until,
      paidUntil: row.paid_until, /* plant:paid-until-field */
      via: cfg.delegation,
      sig: { alg: LICENCE_SIG_ALG, keyId: cfg.delegation.key.id } };
    doc.sig.value = await signHex(cfg, rules.licenceBytes(doc));
    return doc;
  }
  /* A trial's licence: issued today, ending when the trial does, and stating nothing a full licence counts by. */
  async function trialLicenceFor(cfg, ends, now) {
    const doc = { kind: TRIAL_KIND, format: TRIAL_FORMAT, edition: "studio", issued: dayOf(now), ends, via: cfg.delegation,
      sig: { alg: LICENCE_SIG_ALG, keyId: cfg.delegation.key.id } };
    doc.sig.value = await signHex(cfg, rules.licenceBytes(doc));
    return doc;
  }
  /* `row` is the licence the grant is for (a trial's own row on a trial, so its freed desks are listed too) and `db` the database: on
     a licence whose seats follow Entra the grant carries them, with the freed desks that could knock on lead key `lead`'s teams (seatsOf),
     and the key is marked (entra_keys); a marked key is given no grant
     without seats while its marked licence runs and is not released, and once it has ended or is released by hand its grants carry
     the signed release, which alone lifts a relay's gate. */
  async function grantFor(cfg, lead, paid, ends, now, row, db) {
    let until = Math.min(ends, now + grantMax); /* plant:grant-45 */
    until = Math.min(until, cfg.delegation.until); /* plant:grant-delegation */
    if (!(until > now)) return null;
    let seats = await seatsOf(db, cfg, row, now, lead);
    if (seats) await db.prepare("INSERT INTO entra_keys (lead, licence, at, released) VALUES (?1, ?2, ?3, 0) ON CONFLICT (lead) DO UPDATE SET licence = excluded.licence, at = excluded.at, "
      + "released = 0").bind(lead, row.id, now).run(); /* plant:entra-key-mark */
    else if (db) {
      const mark = await entraKeyOf(db, lead, now);
      if (mark && mark.held) return null; /* plant:entra-key-hold */
      if (mark) seats = { licence: await refOf(cfg, mark.licence), release: true }; /* plant:entra-key-release */
    }
    const grant = { kind: GRANT_KIND, format: 1, lead, issued: now, until, paid, via: cfg.delegation,
      sig: { alg: GRANT_SIG_ALG, keyId: cfg.delegation.key.id, value: "" } };
    if (seats) grant.seats = seats; /* plant:seats-grant */
    if (!seats && row) grant.licence = await refOf(cfg, row.id); /* plant:grant-licence */
    /* FREED ON EVERY LICENCE'S GRANT (class A; the rule and conditions): a grant with no seats (an
       ordinary licence's) carries the desk keys its leads freed, top level, `freed` [{key, at}], the same entries as seats.freed and nothing
       naming a person, so the relay refuses a certificate on a listed key issued before `at` without reading the licence as Entra's. A key
       stays listed only while a certificate issued to it before it was freed could still be current (PROOF_MS from `at`; the longest
       certificate certificateFor issues), then leaves. THE RELAY READS IT FIRST (the order): it is sent only where the pinned
       relay's own grantWhy takes it; a relay that does not yet know the field is handed the grant without it, as before. */
    const loose = !seats && db && row ? await freedLoose(db, row, now, lead) : null;
    if (loose) grant.freed = loose; /* plant:grant-freed */
    grant.sig.value = await signHex(cfg, rules.grantBytes(grant));
    let why = rules.grantWhy(grant, lead, now, roots);
    if (why === "fields" && grant.licence) { /* plant:grant-licence-pinned */
      delete grant.licence;
      grant.sig.value = await signHex(cfg, rules.grantBytes(grant));
      why = rules.grantWhy(grant, lead, now, roots);
    }
    if (why === "fields" && grant.freed) { /* plant:grant-freed-pinned */
      delete grant.freed;
      grant.sig.value = await signHex(cfg, rules.grantBytes(grant));
      why = rules.grantWhy(grant, lead, now, roots);
    }
    if (why !== null) throw new Error("a grant the relay would refuse: " + why);
    return grant;
  }

  /* RATE LIMITS: one batch counting each bucket for this hour, one row per bucket and hour, the old hours dropped. */
  async function overLimit(db, route, buckets, now) {
    const slot = Math.floor(now / HOUR), limits = LIMITS[route];
    const stmts = [db.prepare("DELETE FROM hits WHERE slot < ?1").bind(slot - 1)];
    for (const [kind, value] of buckets) stmts.push(db.prepare(
      "INSERT INTO hits (bucket, slot, n) VALUES (?1, ?2, 1) ON CONFLICT (bucket, slot) DO UPDATE SET n = n + 1 RETURNING n")
      .bind(route + ":" + kind + ":" + value, slot));
    const res = await db.batch(stmts);
    return buckets.some(([kind], i) => res[i + 1].results[0].n > limits[kind]); /* plant:rate */
  }

  /* THE KEY'S OWN BUCKET IS CHARGED ONLY ONCE ITS SIGNATURE HOLDS (the sign-in bug hunt, finding 4): the bucket of the key that signs
     (LIMITS' "lead") is counted only after signedOk, so bodies with a junk signature naming someone else's desk or Studio key never lock
     that key's real sign-in out. */
  /* A signed call also spends its address's backstop ("signed"), the one bound on calls signed each by a fresh key. */
  /* `kind` names another of the key's buckets on the route where LIMITS gives one (seat/list's "page"). */
  const keyOver = (c, key, kind) => overLimit(c.db, c.route, [[kind || "lead", key], ["signed", c.ip]], c.now); /* plant:key-over */
  /* WHERE THE REPLAY RECORD WAITS FOR THE TOKEN (signin, signin/desk, licence/admin): the backstop once the signature holds, the key's own
     bucket only once the record has taken the request, so copies of a signed body sent again never spend the key's hour. */
  /* THE BACKSTOP SPENT, A HELD KEY STILL SIGNS IN: before the token is judged nothing tells a fresh key's call from a genuine one, so
     failing tokens each signed by a fresh key spend the backstop the office's real sign-ins share. Past it a key already held here (a Studio
     key in bindings, a desk key in person_desks not signed out), a key that cost a successful sign-in, is answered on its own bucket instead, charged
     here once for the request, so its own failing tokens stay bounded; only then may a copy of its body spend its hour. */
  const signedOver = async c => {
    if (!await overLimit(c.db, c.route, [["signed", c.ip]], c.now)) return false;
    const key = c.route === "signin/desk" ? c.body.desk : c.body.lead;
    const held = await c.db.prepare(c.route === "signin/desk" ? "SELECT 1 AS h FROM person_desks WHERE desk_key = ?1 AND signed_at > 0 LIMIT 1"
      : "SELECT 1 AS h FROM bindings WHERE lead = ?1").bind(key).first();
    if (!held) return true; /* plant:backstop-held */
    c.keyCharged = key;
    return overLimit(c.db, c.route, [["lead", key]], c.now); /* plant:backstop-held-key */
  };
  const keyOnly = (c, key) => (c.keyCharged === key ? false : overLimit(c.db, c.route, [[c.kind || "lead", key]], c.now));
  /* The person's own bucket (LIMITS' "person"), spent only once the key's has been and the key is bound to them. */
  const personOver = (c, person) => overLimit(c.db, c.route, [["person", person]], c.now);
  /* THE ADDRESS'S UNSIGNED BUCKET: a refusal of the signature, its freshness or its replay spends the address's "ip" bucket, and past
     that ceiling is answered slow-down in its place; a call whose signature holds spends its key's bucket and the address's backstop
     ("signed") instead, never "ip", so junk from an office's one address never slows the desks and Studios behind it. */
  const unsigned = async (c, no) => (await overLimit(c.db, c.route, [["ip", c.ip]], c.now) ? slowDown() : no); /* plant:unsigned */

  /* A SIGNED REQUEST: fresh, signed by `signer` over `bytes`, and not answered before. The replay record is written only
     after the signature holds, so nobody fills it with junk. Null where it stands, else the refusal to answer.
     `later` ({}), on a route whose body carries a field its bytes do not (a sign-in's seed; second review of the sign-in, finding
     12, and finding 3): the record is left to the route, which writes it (seenOnce, with later.digest) once that field has done
     its part, so a copy with the seed taken out, refused for its token, spends nothing and the genuine body after it is still answered. */
  /* THE SEED IN THE SIGNED BYTES (review 2's finding 12, its residual): where a body carries a seed, the bytes that end in its line
     (requests.mjs seedLine) are the ones judged when the signature holds over them; otherwise today's bytes, which an older desk or Studio
     signs, so nobody on an older build is stranded and only that build's seed stays outside its signature, as it was. A newer client's
     request with its seed taken out, or another put in, holds over neither and is refused as unsigned. `make(seed)` gives the bytes.
     `fallback` false (licence/admin; the ruling, "refuse an unsigned seed on that route now ... No Studio in
     the field sends one"): a seed is judged over the seeded bytes alone, so one the signature does not cover is refused.
     THE FALLBACK ENDS once no desk or Studio that signs no seed line is served at signin and signin/desk: when the oldest supported desk
     (tools/engine-oldest's commit) and the oldest Studio still in use both sign the seed line, take `fallback` away there too and
     delete the old-bytes branch below (the same ruling: "sign-in keeps its fallback for older desks until they are gone"). */
  async function seedSigned(make, seed, signer, sig, fallback) {
    if (seed !== undefined) {
      const withSeed = make(seed);
      if (fallback === false) return withSeed; /* plant:admin-seed-only */
      if (await verified(signer, withSeed, sig)) return withSeed; /* plant:seed-signed */
    }
    return make(undefined);
  }
  async function signedOk(db, cfg, bytes, signer, sig, t, now, later) {
    if (Math.abs(now - t) > skew) return answer(403, { ok: false, reason: "stale" }); /* plant:skew */
    if (cfg.own && cfg.own.former) bytes = Q.formerBytes(bytes);
    if (!await verified(signer, bytes, sig)) return answer(403, { ok: false, reason: "signature" }); /* plant:sig */
    const own = cfg.own || null, no = own ? await computerNo(db, own, bytes, now) : null;
    if (no) return no;
    const digest = await keyedHash(cfg.hmac, KEYED.seen, bytes); /* plant:keyed-seen */
    if (later) { later.digest = digest; return null; }
    const once = await seenOnce(db, digest, now);
    if (!once && own && own.turns && !own.stays) await leadTurned(db, own, now);
    return once;
  }
  /* THE COMPUTER BEHIND A STUDIO'S REQUEST, judged here alone, once the leader's signature holds, for every route a Studio signs (`own`, set by
     route from studioAsks): null where it stands, else the refusal. A computer is known by its sign-in in the browser; one ended, unknown, of
     another person than the leader's key is bound through, or unproved since that key's proof was last ended, is asked to sign in, and nothing is
     done for it. A request with no computer is answered, as an earlier Studio's, only where COMPUTER_KEYS is exactly "off", which the tests that
     speak as one set and no deploy does, and the route does not always need one; its check is asked to sign in, so the Studio shows its door. `own.row` is the computer's row for the route, `own.turns`
     that it signs under another leader's key of its person than it last did (leadTurned), `own.stays` that this act leaves it under the one it did,
     `own.former` that it asks as a former key (FORMER_ACTS). */
  async function computerNo(db, own, bytes, now) {
    if (!own.computer) return own.needed ? answer(403, { ok: false, reason: own.route === "check" ? "signin" : "computer" }) : null;
    if (!await verified(own.computer, bytes, own.csig)) return answer(403, { ok: false, reason: "signature" });
    const row = await db.prepare("SELECT key, person, lead, proved_at, cert_until, ended_at FROM computers WHERE key = ?1").bind(own.computer).first();
    if (!row) return COMPUTER_NEW.has(own.route) ? null : signinAgain();
    if (row.ended_at > 0) return signinAgain();
    own.row = row;
    if (COMPUTER_NEW.has(own.route)) return null;
    const keys = (await db.prepare("SELECT b.lead AS lead, b.person AS person, b.proved_at AS proved_at, l.seat_source AS source FROM bindings b JOIN licences l ON l.id = b.licence "
      + "WHERE b.lead IN (?1, ?2)").bind(own.lead, row.lead).all()).results;
    const held = keys.find(k => k.lead === own.lead) || null, was = keys.find(k => k.lead === row.lead) || null;
    if (held && held.person !== row.person) return signinAgain();
    if (row.lead === own.lead && !(row.proved_at > 0) && (!held || held.proved_at > 0)) return signinAgain();
    own.lapsed = keyLapsed(row.proved_at, (held || was || {}).source, now);
    if (own.lapsed && !COMPUTER_LAPSED.has(own.route)) return signinAgain();
    if (row.lead !== own.lead && own.route !== "keys/end") {
      if (!(row.proved_at > 0) || (!held && !(was && was.person === row.person && was.proved_at > 0))) return signinAgain();
      own.turns = true;
    }
    return null;
  }
  /* A COMPUTER THAT SIGNED IN UNDER ONE LEADER'S KEY AND NOW SIGNS UNDER ANOTHER OF ITS PERSON'S, as one does that took up the person's own key
     after its sign-in. It holds both keys and its person proved themselves on it, so the key it signs under now is bound through them, by this
     computer's proof, where the last of their computers had signed out of it; and the key it left stays behind neither as a computer nor as a
     binding, unless another computer holds it or a team stands under it. After the replay record, so a copy of an earlier request turns nothing.
     A FORMER KEY (own.former) is bound the same way and takes no computer: it is recorded as left (leftRow), and the key in place is not touched. */
  async function leadTurned(db, own, now) {
    const { key, person, lead: left } = own.row;
    const at = await db.prepare("SELECT licence FROM bindings WHERE lead = ?1 AND person = ?2").bind(left, person).first();
    const bound = [
      db.prepare("INSERT INTO bindings (lead, licence, bound_at, seen_at, person, proved_at, platform, cert_until) SELECT ?1, b.licence, ?2, ?2, b.person, k.proved_at, k.platform, k.cert_until "
        + "FROM computers k JOIN bindings b ON b.lead = k.lead AND b.person = k.person WHERE k.key = ?3 AND k.ended_at = 0 AND k.proved_at > 0 AND b.proved_at > 0 "
        + "ON CONFLICT (lead) DO UPDATE SET cert_until = CASE WHEN excluded.proved_at > bindings.proved_at THEN excluded.cert_until ELSE bindings.cert_until END, "
        + "proved_at = MAX(excluded.proved_at, bindings.proved_at) WHERE bindings.person = excluded.person").bind(own.lead, now, key)];
    if (own.former) { await db.batch(bound.concat(leftRow(db, person, own.lead, now))); return; }
    await db.batch(bound.concat([
      db.prepare("UPDATE computers SET lead = ?1 WHERE key = ?2 AND ended_at = 0 AND EXISTS (SELECT 1 FROM bindings b WHERE b.lead = ?1 AND b.person = computers.person)").bind(own.lead, key),
    ], leadLeft(db, person, at ? at.licence : null, left, now)));
    own.row = Object.assign({}, own.row, { lead: own.lead });
  }
  /* The key a sign-in's token must be made for: the computer's own where the request names one, else the leader's or the desk's that signs. */
  const boundTo = (c, key) => (c.own && c.own.computer ? c.own.computer : key);
  async function seenOnce(db, digest, now) {
    const res = await db.batch([
      db.prepare("DELETE FROM seen WHERE until < ?1").bind(now),
      db.prepare("INSERT INTO seen (digest, until) VALUES (?1, ?2) ON CONFLICT (digest) DO NOTHING").bind(digest, now + 2 * skew),
    ]);
    if (res[1].meta.changes !== 1) return answer(403, { ok: false, reason: "replayed" }); /* plant:replay */
    return null;
  }

  /* WHO SIGNED IN IN THE BROWSER ON THIS COMPUTER LESS THAN FRESH_MS AGO: the person, or null. `from` "desk" names a desk key, "studio" a computer's
     own key (never the leader's, which other computers hold too). A quiet renewal writes neither fresh_at, so it never makes a computer fresh.
     THE CALLER HOLDS THE ANSWER AGAINST THE PERSON IT JUDGED: two people may share one desk key, and the one who signed in there last is named. */
  async function freshWithin(c, from, key) {
    const since = c.now - FRESH_MS;
    const r = from === "desk"
      ? await c.db.prepare("SELECT person, fresh_at FROM desk_keys WHERE desk_key = ?1 AND seen_at > 0 AND fresh_at > 0 ORDER BY fresh_at DESC LIMIT 1").bind(key).first()
      : from === "studio" ? await c.db.prepare("SELECT person, fresh_at FROM computers WHERE key = ?1 AND ended_at = 0 AND proved_at > 0").bind(key).first() : null;
    return r && r.fresh_at > since ? r.person : null;
  }

  const LICENCE_COLUMNS = "id, org, seats, updates_until, paid_until, refunded, trial_ends, trial_unit, grace_days, owner, org_desks, seat_source, entra_at, key_hash, stats_people";
  /* How long a seat on `row` counts after its last proof, and a desk's certificate on it runs. */
  const windowOf = row => (row && row.seat_source === "entra" ? ENTRA_PROOF_MS : PROOF_MS);

  /* ---- sign-in: the organisation's licence, the seat, the key ------------------------------------------------------- */

  /* WHO LEADS A TEAM ON A LICENCE: the person P seated on licence L (both SQL) who owns it, where it is seated by admission, or whom its owner
     or an administrator made a team leader (lead_names, lead/make); where its seats follow Entra, whose last token there carried Etiuda.Lead. */
  const LEADS_ON = leadsOn;
  /* WHETHER A RUNNING PAID LICENCE ADMITS AN ORGANISATION: what a person that licence does not seat or lead is told beside their own
     trial, so they know whom to ask. */
  /* trialsBut: on the Test Service, the asking person, and ORG_TRIAL counts too; absent elsewhere, where only a paid licence does. */
  const orgHolds = async (db, provider, org, now, trialsBut) => !!(await db.prepare("SELECT 1 AS h FROM licences l WHERE (l.refunded = 0 "
    + "AND l.trial_ends IS NULL AND l.paid_until > ?1 "
    + "AND l.id IN (SELECT licence FROM admits WHERE provider = ?2 AND org = ?3))" + (trialsBut ? " OR " + ORG_TRIAL("l", "?2", "?3", "?4", "?1") : "")
    + " LIMIT 1").bind(...[now, provider, org].concat(trialsBut ? [trialsBut] : [])).first());
  /* THE ORGANISATION'S TRIAL, ON THE TEST SERVICE ALONE (onTestService): every licence there is a trial, so a running Studio trial counts as
     the organisation's licence where its owner's seat on it came from that organisation; never a desk trial, whose owner leads no team, and
     never the asker's own. L is the licence's alias; the rest are SQL. */
  const ORG_TRIAL = (L, provider, org, person, now) => "(" + L + ".refunded = 0 AND " + L + ".seat_source = 'admit' AND " + L + ".trial_ends > " + now
    + " AND " + L + ".owner IS NOT NULL AND " + L + ".owner <> " + person + " AND substr(IFNULL(" + L + ".trial_unit, ''), 1, " + DESK_TRIAL.length + ") <> '" + DESK_TRIAL + "'"
    + " AND EXISTS (SELECT 1 FROM seats ts WHERE ts.person = " + L + ".owner AND ts.licence = " + L + ".id AND ts.provider = " + provider + " AND ts.org = " + org + "))";
  /* THE LICENCE WHOSE SEATS FOLLOW ENTRA for a token's tenant (decision 49): one set to "entra" admitting the tenant, never through a
     "person:" row, and not refunded. Where there is one, it alone decides the person's seats by the token's roles. */
  const entraLicence = (db, s) => (s.personal ? null : db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE refunded = 0 "
    + "AND seat_source = 'entra' AND id IN (SELECT licence FROM admits WHERE provider = ?1 AND org = ?2 AND substr(org, 1, ?3) <> ?4) "
    + "ORDER BY paid_until DESC, id DESC LIMIT 1").bind(s.provider, s.org, PERSON.length, PERSON).first());
  /* A LICENCE BOUGHT BEFORE THE PERSON'S TENANT TURNED ENTRA, AND THEIR SEAT ON IT ("Nobody loses what they paid for:
     a licence a person bought with that account before their tenant's licence turned entra stays theirs and reachable while their token
     carries no role; a person the company has assigned is the company's"; and 22:07: it "covers the seats the owner paid for, so a
     colleague named on a licence bought before the tenant turned entra keeps that seat while the company has given them no role"): one
     admitting nobody but by name, not refunded, made by an order recorded before `ent` turned, that the person owns or, for a lead
     seat, was named a lead on, or, for a desk, was admitted to by name; for a lead, not desk-only. ?1 the person, ?4 the turn. */
  const PRE_TURN = () => "l.seat_source = 'admit' AND l.refunded = 0 AND l.trial_ends IS NULL"
    + " AND (l.owner = ?1 OR l.id IN (SELECT licence FROM lead_names WHERE person = ?1) OR EXISTS (SELECT 1 FROM admits m WHERE m.licence = l.id AND m.org = ?3 || ?1))"
    + " AND NOT EXISTS (SELECT 1 FROM admits a WHERE a.licence = l.id AND substr(a.org, 1, ?2) <> ?3)"
    + " AND EXISTS (SELECT 1 FROM orders o WHERE o.tag = l.key_hash AND o.at < ?4)"; /* plant:own-before */
  const ownBefore = (db, person, ent, lead) => db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences l WHERE " + PRE_TURN(lead) + " "
    + "ORDER BY (l.owner = ?1) DESC, l.paid_until DESC, l.id DESC LIMIT 1").bind(person, PERSON.length, PERSON, ent.entra_at || 0).first();
  /* A PERSON THE COMPANY ASSIGNED IS THE COMPANY'S (22:07: "an assigned colleague must not sit on both"): their seat on every
     licence bought before the turn are freed, unseen and unproved, as the token that carries a role is spent. Never stamped a removal
     (removalStamp): the owner's naming stands, and the seat comes back if the company takes the role away, which a purge would forbid.
     IN THE BATCH THAT SPENDS THE TOKEN, AND ONLY WHERE IT DOES: these statements ride
     the batch that takes the company's seat (takeSeat, on `cond` the seat taken), that frees a seat for a role not that one (noRole) or
     that records a desk's wait (signin/desk), each on `cond` the token unspent, so a renewal on the day of assignment finds its seat
     before it is released, and a refused attempt (a token spent already, no seat free) writes nothing (the invariant i1). Statements
     for `statement` (params): `person` the person, `ent` the licence that follows Entra, `cond(q)` the condition. */
  const preTurnQ = (q, lead, person, ent) => PRE_TURN(lead).replace(/\?([1-4])(?![0-9])/g, (m, n) => q([person, PERSON.length, PERSON, ent.entra_at || 0][n - 1]));
  /* What each release frees is named to the relay first, as any freeing is: the desk keys still held on those licences, and the Studio keys
     a lead seat there holds, so a certificate from before the release opens nothing a seat freed for another pays for. */
  const releaseBefore = (person, ent, cond, now) => [
    q => "INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, desk_key, " + FREED_AT(q(now)) + ", " + deskFreedUntil(FREED_AT(q(now))) + " FROM desk_keys WHERE person = " /* plant:release-freed-at */
      + q(person) + " AND seen_at > 0 AND licence IN (SELECT l.id FROM licences l WHERE " + preTurnQ(q, false, person, ent) + ") AND " + NOBODY_ELSE_ON_KEY
      + " AND " + cond(q) + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED,
    q => "INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, lead, " + q(now) + ", " + q(now + KEY_FREED_MS) + " FROM bindings WHERE person = "
      + q(person) + " AND licence IN (SELECT l.id FROM licences l WHERE " + preTurnQ(q, true, person, ent) + ") AND " + cond(q)
      + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED,
    q => "UPDATE seats SET seen_at = 0, proved_at = 0 WHERE person = " + q(person) + " AND licence IN (SELECT l.id FROM licences l WHERE "
      + preTurnQ(q, false, person, ent) + " UNION SELECT l.id FROM licences l WHERE " + preTurnQ(q, true, person, ent) + ") AND " + cond(q),
    q => "UPDATE desk_keys SET seen_at = 0 WHERE person = " + q(person) + " AND licence IN (SELECT l.id FROM licences l WHERE "
      + preTurnQ(q, false, person, ent) + ") AND " + cond(q),
  ];
  const statementOf = (db, build) => { const q = params(); const sql = build(q); return db.prepare(sql).bind(...q.values); };
  /* A REMOVAL TAKES THE PERSON'S CHOICE TO STAY ON THAT LICENCE (seat_stays), in the removal's batch and on its condition `cond(q)`: let in
     again, they stand by their day of seating alone, the first one until the removal is cleared away. A team left, a sign-out or a seat moved by a sign-in is no removal. */
  const stayGone = (person, licence, cond) => q => "DELETE FROM seat_stays WHERE person = " + q(person) + " AND licence = " + q(licence)
    + (cond ? " AND " + cond(q) : "");
  /* Why a tenant's person holds what they hold, named in the answer: their own licence while unassigned, or the company's though they own one. */
  /* ASSIGNED MEANS GIVEN A SEAT (the coordinator's reading of the rule, 2026-11-13): Etiuda.Agent or Etiuda.Lead. The Administrator's
     role alone holds no seat, so its holder keeps, and reaches, what they bought before the turn. */
  const seatRoleOf = roles => !!roles && (roles.has(ROLE.agent) || roles.has(ROLE.lead));
  const causeOf = (own, roles) => (own ? (seatRoleOf(roles) ? "assigned" : "own-licence") : undefined); /* plant:own-cause */
  /* THE ROLES KEPT: the app roles a proved token on a licence that follows Entra carried, as persons.roles' bits (s.roles), written in the
     batch that answers it, ok (identStatement) or "no-role" (noRole). invite reads Etiuda.Agent from them and the team
     routes Etiuda.Lead (managedLead); none of those routes reads a token. */
  const ROLE_BITS = Object.freeze({ agent: 1, lead: 2, admin: 4 });
  const rolesMask = roles => (roles && roles.has(ROLE.agent) ? ROLE_BITS.agent : 0) | (roles && roles.has(ROLE.lead) ? ROLE_BITS.lead : 0)
    | (roles && roles.has(ROLE.admin) ? ROLE_BITS.admin : 0);
  const keepRoles = (s, roles) => { s.roles = rolesMask(roles); };
  const running = (row, now) => (row.trial_ends !== null && row.trial_ends !== undefined ? row.trial_ends > now : row.paid_until > now);

  /* A TRIAL, ONCE PER UNIT, IN ONE BATCH: the licence row, owned by the person starting it, is inserted only where no row
     holds the unit (the unique index licences_one_trial decides), and a Studio trial's admission is written for whichever row
     holds its unit, so two people racing end on one. Once per person the unit is the person, so the trial admits them alone.
     ONE TRIAL FOR BOTH PROGRAMS: a start is had only where the person had no trial under the other program's unit (`o.had`). The desk's
     (o.deskOnly, under DESK_TRIAL) carries its owner's seat alone and admits nobody; Studio's carries TRIAL_SEATS, TRIAL_PERSONAL_SEATS
     on a personal account. Studio's start over a desk trial of the person's own takes that row as Studio's, its end unchanged. */
  async function startTrial(db, s, unit, now, o) {
    const opt = o || {}, ends = now + TRIAL_DAYS * DAY;
    const seats = opt.deskOnly ? 1 : (s.personal ? TRIAL_PERSONAL_SEATS : TRIAL_SEATS); /* plant:trial-seats-personal */
    let gate = opt.digest ? "WHERE NOT EXISTS (SELECT 1 FROM seen WHERE digest = ?8) " : "WHERE 1 ";
    const vals = [NO_KEY + randomHex(16), NO_KEY, seats, dayOf(ends), ends, unit, s.person];
    if (opt.digest) vals.push(opt.digest);
    if (opt.had) { vals.push(opt.had); gate += "AND NOT EXISTS (SELECT 1 FROM licences WHERE trial_unit = ?" + vals.length + ") "; }
    const insert = db.prepare("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until, refunded, "
      + "trial_ends, trial_unit, owner, org_desks) SELECT ?1, ?2, '" + TRIAL_ORG + "', ?3, ?4, 0, 0, ?5, ?6, ?7, 1 " + gate
      + "ON CONFLICT (trial_unit) WHERE trial_unit IS NOT NULL DO NOTHING") /* plant:trial-once */
      .bind(...vals);
    await db.batch([insert].concat(opt.deskOnly ? [] : (opt.had ? [
      db.prepare("UPDATE licences SET trial_unit = ?1, seats = ?2 WHERE trial_unit = ?3 AND owner = ?4 AND refunded = 0 " /* plant:desk-trial-to-studio */
        + "AND NOT EXISTS (SELECT 1 FROM licences o WHERE o.trial_unit = ?1)").bind(unit, seats, opt.had, s.person),
    ] : []).concat([
      db.prepare("INSERT INTO admits (licence, provider, org) SELECT id, ?1, ?2 FROM licences WHERE trial_unit = ?2 " /* plant:studio-trial-admit */
        + "AND owner IS NOT NULL ON CONFLICT DO NOTHING").bind(s.provider, unit), /* plant:trial-erased-admit */
    ])));
  }

  /* THE PERSON'S CODE, made once: their seat's where one was kept before persons were, else a fresh one. Written only where
     the call it serves is answered ok (a refusal writes nothing; the test architect's survey): takeSeat makes it in
     its own batch where the seat is held now, and signin/desk's answer of no licence here where its token is unspent (`digest`). */
  const personRow = (db, s, now, digest) => db.prepare("INSERT INTO persons (person, provider, code, made) SELECT ?1, ?2, "
    + "COALESCE((SELECT code FROM seats WHERE person = ?1), ?3), ?4 WHERE NOT EXISTS (SELECT 1 FROM seen WHERE digest = ?5) "
    + "ON CONFLICT (person) DO NOTHING").bind(s.person, s.provider, makeSeatCode(), now, digest);
  /* WHAT IS KEPT OF THE PERSON, WRITTEN (identOf; option A of 2026-11-16 21:21): the statement, for a batch, setting persons' name, address
     and vouched mark from s.keep where `cond` holds, a value the token carries overwriting the one kept and no history kept, one it does not
     carry leaving it (the vouched mark goes with the address), except that A SIGN-IN NAMING NO ADDRESS CLEARS THE VOUCHED MARK on the one kept
     (the review's B3 of 2026-11-22: the provider no longer vouches it on this sign-in, so a naming of that address is the owner's to
     confirm, not taken by an Accept alone); and signed_at, the sign-in's time, which the purge counts NAMES_DAYS from.
     s.keep {clear: true} empties all three: nothing is kept of a person whose seats follow Entra (the routes set it so). Written only in the
     batch that answers the sign-in ok, on that batch's own condition, so a refusal writes nothing of the person. */
  const identStatement = (q, s, now, cond) =>
    "UPDATE persons SET name = COALESCE(" + q(s.keep.name) + ", name), address = COALESCE(" + q(s.keep.address) + ", address), " /* plant:ident-coalesce */
      + "search_name = COALESCE(" + q(foldSearch(s.keep.name)) + ", search_name), search_address = COALESCE(" + q(foldSearch(s.keep.address)) + ", search_address), "
      + "vouched = CASE WHEN " + q(s.keep.address) + " IS NULL THEN (CASE WHEN vouched IS NULL THEN NULL ELSE 0 END) ELSE " + q(s.keep.vouched) + " END, " /* plant:ident-unvouch */
      + "domain = CASE WHEN " + q(s.keep.address) + " IS NULL THEN domain ELSE " + q(s.keep.domain === undefined ? null : s.keep.domain) + " END, signed_at = " + q(now) /* plant:ident-domain-kept */
      + (s.roles === undefined ? "" : ", roles = " + q(s.roles)) + (s.guest === undefined ? "" : ", guest = " + q(s.guest ? 1 : 0)) /* plant:guest-kept */ + " WHERE person = " + q(s.person) + " AND " + cond;
  async function termStatements(db, s, cond) {
    if (!s.keep || s.personal || !s.org || s.org.slice(0, PERSON.length) === PERSON || s.org === PERSONAL) return [];
    const prev = await db.prepare("SELECT name, address, search_name, search_address FROM persons WHERE person = ?1").bind(s.person).first();
    const sn = foldSearch(s.keep.name) || (prev && (prev.search_name || foldSearch(prev.name))) || null;
    const sa = foldSearch(s.keep.address) || (prev && (prev.search_address || foldSearch(prev.address))) || null;
    const terms = searchTerms(sn, sa);
    const out = [statementOf(db, q => "DELETE FROM person_terms WHERE person = " + q(s.person) + " AND " + cond(q))];
    for (const term of terms) out.push(statementOf(db, q => "INSERT INTO person_terms (org, term, person) SELECT "
      + [q(s.org), q(term), q(s.person)].join(", ") + " WHERE " + cond(q) + " ON CONFLICT DO NOTHING"));
    return out;
  }

  const PROOF_MS = PROOF_DAYS * DAY;
  /* A pooled desk's certificate runs a day (section 12, the test architect's finding). */
  const POOLED_CERT_MS = DAY;
  /* A proof lapsed: freed (0) or older than PROOF_DAYS. */
  const lapsed = (proved, now) => !(proved > 0) || now - proved >= PROOF_MS; /* plant:proof-lapse */

  /* THE SET THAT STAYS WHEN SEATS IN FORCE FALL BELOW THE SEATED (the ruling): for a licence, the
     persons currently seated on it (seen within grace and proved within the window), ordered owner first, then chosen in seat_stays
     (oldest choice first), then longest-seated (seated_at ascending, person to break a tie), capped at the in-force count. */
  /* capNowSql, where given, is the instant the cap is read at (a cancel's paid_until, still ahead); the renewal path passes none, so
     the cap is now. The active-seat window stays on nowSql either way. */
  /* Ranked and capped by a WHERE, never a LIMIT, so licSql may name an outer row's column (seatHolds): SQLite refuses a correlated LIMIT. */
  const stayingPersons = (licSql, nowSql, freshSql, capNowSql) => { const capAt = capNowSql || nowSql;
    return "SELECT ranked.person FROM (SELECT s.person AS person, ROW_NUMBER() OVER ("
    + "ORDER BY IFNULL(l.owner = s.person, 0) DESC, " /* plant:seat-stay-owner */ /* plant:seat-stay-list-owner */
    + "(st.person IS NOT NULL) DESC, " /* plant:seat-stay-chosen */
    + "st.at ASC, " /* plant:seat-stay-choice-order */
    + "s.seated_at ASC, s.person ASC " /* plant:seat-stay-longest */
    + ") AS pos FROM seats s JOIN licences l ON l.id = s.licence "
    + "LEFT JOIN seat_stays st ON st.licence = s.licence "
    + "AND st.person = s.person "
    + "WHERE s.licence = " + licSql + " "
    + "AND s.seen_at > " + nowSql + " - l.grace_days * " + DAY + " AND s.proved_at > " + freshSql + " " /* plant:seat-stay-active-only */
    + ") ranked WHERE ranked.pos <= (SELECT " + inForceCol("seats", "licences.id", capAt, "") + " FROM licences WHERE id = " + licSql + ")"; /* plant:seat-stay-cap */
  };

  /* ROOM SEEN FROM THE LICENCE'S ROW, no other person's seat read: true only where fewer others than the seats in force are seated on
     licence L beside person P. licences.seats_held (its triggers) counts every seat seen since last freed, never fewer than a count below finds;
     past the cap, those unseen past the grace come off it, read by their own range. Asked before a count or a ranking, never in place of one;
     where the answer is a value rather than a condition, ask it with CASE (orElse): SQLite evaluates both sides of an OR there. */
  const heldRoom = (L, P, NOW, D) => { const cut = NOW + " - hl.grace_days * " + D, cap = inForceCol("seats", "hl.id", NOW, "hl");
    const own = since => " - (SELECT COUNT(*) FROM seats hm WHERE hm.person = " + P + " AND hm.licence = hl.id AND hm.seen_at > " + since + ")";
    return "EXISTS (SELECT 1 FROM licences hl WHERE hl.id = " + L + " AND (hl.seats_held" + own("0") + " < " + cap /* plant:held-room */
      + " OR hl.seats_held" + own(cut) + " - (SELECT COUNT(*) FROM seats hs WHERE hs.licence = hl.id AND hs.seen_at > 0 AND hs.seen_at <= " + cut + ") < " + cap + "))"; /* plant:held-stale */
  };

  const orElse = (held, rest) => "CASE WHEN " + held + " THEN 1 ELSE " + rest + " END";

  /* A REDUCTION KNOWN AHEAD (piece b): only a cancelled subscription whose paid_until is still ahead. A renewal that writes fewer
     seats is known only when it lands; nothing here invents a source for it. The first such date at which the in-force
     count, read through inForceCol at that paid_until, is below the number seated now. Null where none is. */
  async function comingReduction(db, licence, now) {
    const seatedRow = await db.prepare("SELECT COUNT(*) AS n FROM seats s JOIN licences l ON l.id = s.licence WHERE s.licence = ?1 "
      + "AND s.seen_at > ?2 - l.grace_days * ?3 AND s.proved_at > ?4").bind(licence, now, DAY, now - PROOF_MS).first();
    const seated = seatedRow ? seatedRow.n : 0;
    const dates = await db.prepare("SELECT DISTINCT paid_until AS at FROM pay_subs WHERE licence = ?1 "
      + "AND status = 'canceled' AND paid_until > ?2 AND seats > 0 ORDER BY paid_until").bind(licence, now).all(); /* plant:seat-stay-list-reduction */
    for (const d of dates.results) {
      const row = await db.prepare("SELECT " + inForceCol("seats", "id", "?2") + " AS n FROM licences WHERE id = ?1").bind(licence, d.at).first();
      if (row && seated > row.n) return { at: dayOf(d.at), seats: row.n, seated, atMs: d.at };
    }
    return null; /* plant:seat-stay-list-none */
  }

  /* A SEAT, AND WHAT PROVES IT, IN ONE BATCH (A4; decision 15 items 1 and 5). The person takes (or keeps, or
     moves to) their one seat on `licence` only while fewer other persons than the licence's seats are
     seen there within its grace and proved within PROOF_DAYS; a seat that is neither is not counted and stays where it is.
     o.proved sets proved_at, as a fresh proof does; without it (the quiet check) a freed or lapsed seat is left as it is. o.window
     is the licence's proof window (windowOf), PROOF_DAYS where not given.
     o.digest is the token's replay digest: the seat is taken only where the token is unspent, and the token spent only
     where the seat was taken, so a refused attempt leaves it unspent. o.renew takes only a seat already held and not
     freed; o.deskKey records the desk within DESKS_PER_PERSON in the same batch, and o.notFreed takes nothing where the
     person's seat of this kind on this licence was freed. The person's code is made here, where they have none, and a lead
     seat takes it; o.held {org} holds the desk key for its person (person_desks) as signin/desk's first sign-in does. Each is
     written only where the seat is held now, after the seat's statement in the same batch, so a seat not taken writes no
     person, no held desk and no list entry here (review, finding 2; the test architect's survey);
     what a desk's wait for a free seat records, signin/desk records on purpose (decision 32). THE OWNER IS NEVER LOCKED OUT (checkpoint 4; the floor of 2026-11-12: "an owner can never lose
     their licence"): a lead seat on a licence its person owns is taken whatever the others hold, since only the owner frees a
     lead seat and an owner who freed their own while co-leads filled the rest could otherwise never sign in again. Co-leads
     still count the owner's seat, so they never pass the count; the owner alone may stand one past it, until a lead is freed or
     lapses. {ok, row, spent, desks}: ok where this call holds the seat now. o.notOut, a desk's renewal: taken only where the desk is not
     signed out for licence `licence` (DESK_OUT), read in the batch itself, so an act whose batch ran after the renewal's own reads still
     refuses it. */
  /* A DESK SIGNED OUT FOR LICENCE L: marked since its person's last sign-in on it (signOutStatements' person_desks.out_at, or a desk's own
     sign-out, which zeroes signed_at), and holding no live place on L. person_desks names no licence, so a desk that still holds a place on
     another licence renews there, and is asked a sign-in only where it would seat on one it holds no place on. P, K and L are SQL expressions
     the caller binds. */
  const DESK_OUT = (P, K, L) => "EXISTS (SELECT 1 FROM person_desks d WHERE d.person = " + P + " AND d.desk_key = " + K + " AND d.out_at >= d.signed_at"
    + " AND NOT EXISTS (SELECT 1 FROM desk_keys k WHERE k.licence = " + L + " AND k.person = d.person AND k.desk_key = d.desk_key AND k.seen_at > 0)" /* plant:desk-out-live */
    + ")";
  /* STILL ADMITTED, READ IN THE BATCH THAT WRITES (the cold review's finding 6): on a licence whose seats are admitted, the person is its owner,
     or admitted by name, or by their organisation while the owner's switch seats colleagues, as deskLicence chose it; so a withdrawal or the
     switch turned off between a sign-in's reads and its seat write wins. A licence that follows Entra seats by role and is not asked. */
  const STILL_ADMITTED = (q, P, PROV, ORG, L) => "EXISTS (SELECT 1 FROM licences a WHERE a.id = " + L + " AND (a.seat_source <> 'admit' OR a.owner = " + P
    + " OR NOT EXISTS (SELECT 1 FROM licence_exclusions x WHERE x.licence = a.id AND x.person = " + P + ") AND EXISTS (SELECT 1 FROM admits m WHERE m.licence = a.id AND m.provider = " + PROV + " AND (m.org = " + q(PERSON) + " || " + P
    + " OR (a.org_desks = 1 AND m.org = " + ORG + ")))))"; /* plant:seat-still-admitted */
  /* The organisation the owner's choice to seat everyone at it reads for `s`: none for its directory's guest (guestOf). */
  const asColleague = s => (s.guest ? null : s.org); /* plant:guest-no-colleague */
  /* A licence's end: its trial's where it is one, else its paid end. */
  const licenceEnd = row => (row.trial_ends !== null && row.trial_ends !== undefined ? row.trial_ends : row.paid_until);
  /* Licence L, as it stands, runs at NOW and ends no earlier than END, the end a read saw: not refunded, and its end, the trial's where it
     is one, neither past nor brought forward since. A payment that ends a trial brings its end forward, whatever the clock read. */
  const RUNS_AS_READ = (L, NOW, END) => "EXISTS (SELECT 1 FROM licences r WHERE r.id = " + L + " AND r.refunded = 0 AND "
    + "CASE WHEN r.trial_ends IS NULL THEN r.paid_until ELSE r.trial_ends END > " + NOW + " AND "
    + "CASE WHEN r.trial_ends IS NULL THEN r.paid_until ELSE r.trial_ends END >= " + END + ")";
  const runsAsRead = async (db, licence, now, end) => !!(await db.prepare("SELECT " + RUNS_AS_READ("?1", "?2", "?3") + " AS r").bind(licence, now, end).first()).r;
  async function takeSeat(db, s, licence, now, o) {
    const opt = o || {};
    const renewing = !!(opt.renew || opt.notFreed); /* plant:seat-stay-renew-gate */
    /* +cs.licence keeps the lookup on the person's own key: SQLite otherwise walks the licence's seats by (licence, seen_at). */
    const seatedHere = (q, P, L, NOW, FRESH) => "EXISTS (SELECT 1 FROM seats cs JOIN licences cl ON cl.id = cs.licence WHERE "
      + "cs.person = " + P + " AND +cs.licence = " + L + " AND cs.seen_at > " + NOW + " - cl.grace_days * " + q(DAY) + " AND cs.proved_at > " + FRESH + ")";
    /* POOLED (section 12.2 point 3): the person's pooled desks share one place, so a pooled desk counts only their ordinary desks
       against DESKS_PER_PERSON and frees their other pooled desks' places in the batch that records it. */
    const pooled = opt.pooled === true && !!opt.deskKey; /* plant:pooled-new */
    /* Each fragment names its values through the statement's own q, so every statement binds exactly what it names. */
    const grace = q => "(SELECT grace_days FROM licences WHERE id = " + q(licence) + ") * " + q(DAY);
    /* THE PLACES THIS DESK COUNTS AGAINST: the person's other desks on this licence seen within its grace, a pooled desk counting only
       their ordinary ones (their pooled desks share its one place). deskRoom asks for room among them; the replacement below reads the same set. */
    const others = q => "licence = " + q(licence) + " AND person = " + q(s.person)
      + " AND desk_key <> " + q(opt.deskKey) + (pooled ? " AND pooled = 0" : "") /* plant:pooled-room */
      + " AND seen_at > " + q(now) + " - " + grace(q);
    const deskRoom = q => "(SELECT COUNT(*) FROM desk_keys WHERE " + others(q) + ") < " + q(DESKS_PER_PERSON) + " "; /* plant:desk-cap */
    /* A KEY THAT NEVER HELD A PLACE for this person, on any licence: a desk whose interactive sign-in waited for a free seat (decision 32)
       and whose renewal now seats it for the first time. That renewal is the sign-in's deferred take, so it takes a place as a sign-in does.
       A key that held one keeps its row when it is replaced, signed out, freed or unseen past the grace, so it is never this. */
    const neverHeld = q => "NOT EXISTS (SELECT 1 FROM desk_keys WHERE person = " + q(s.person) + " AND desk_key = " + q(opt.deskKey) + ") "; /* plant:never-held */
    /* Taken by this batch: the seat on this licence, seen and proved now, and the desk recorded now. */
    const taken = (q, seatOnly) => "EXISTS (SELECT 1 FROM seats WHERE person = " + q(s.person) + " AND licence = "
      + q(licence) + " AND seen_at = " + q(now) + " AND proved_at = " + q(now) + ")" + (opt.deskKey && !seatOnly
      ? " AND EXISTS (SELECT 1 FROM desk_keys WHERE licence = " + q(licence) + " AND person = " + q(s.person)
        + " AND desk_key = " + q(opt.deskKey) + " AND seen_at = " + q(now) + ")" : "");
    /* Held by this batch, proved or not (the quiet check proves nothing): the seat on this licence seen now, and the desk recorded now. */
    const heldNow = q => "EXISTS (SELECT 1 FROM seats WHERE person = " + q(s.person) + " AND licence = "
      + q(licence) + " AND seen_at = " + q(now) + ")" + (opt.deskKey
      ? " AND EXISTS (SELECT 1 FROM desk_keys WHERE licence = " + q(licence) + " AND person = " + q(s.person)
        + " AND desk_key = " + q(opt.deskKey) + " AND seen_at = " + q(now) + ")" : "");
    const statement = build => { const q = params(); const sql = build(q); return db.prepare(sql).bind(...q.values); };

    const stmts = [], at = {};
    if (opt.digest) {
      at.spent = stmts.push(db.prepare("SELECT EXISTS (SELECT 1 FROM seen WHERE digest = ?1) AS spent").bind(opt.digest)) - 1;
      stmts.push(db.prepare("DELETE FROM seen WHERE until < ?1").bind(now));
    }
    stmts.push(statement(q => {
      const P = q(s.person), L = q(licence), NOW = q(now), FRESH = q(now - (opt.window || PROOF_MS));
      const counted = "(SELECT COUNT(*) FROM seats WHERE licence = " + L + " "
        + "AND person <> " + P + " AND seen_at > " + NOW + " - " + grace(q) + " " /* plant:grace */
        + "AND proved_at > " + FRESH + ") " /* plant:proof-count */
        + "< (SELECT " + inForceCol("seats", "licences.id", NOW, "") + " FROM licences WHERE id = " + L + ") "; /* plant:seat-room */
      const room = "(" + orElse(heldRoom(L, P, NOW, q(DAY)), counted) + ") "; /* a full licence alone is counted */
      /* A PERSON WHO STAYS IS SEATED AT ONCE, ON ANY SIGN-IN (the test architect's read of 7e15261b, class B): where in-force seats are below the
         seated, room counts every other person seated and so refuses even a person the rule keeps until the others' grace runs out. A person the
         rule keeps is admitted by it; anyone else by room as before (room is false for a seated person it does not keep, in a reduction). */
      const admission = renewing
        ? "CASE WHEN " + seatedHere(q, P, L, NOW, FRESH) + " THEN " + orElse(heldRoom(L, P, NOW, q(DAY)), P + " IN (" + stayingPersons(L, NOW, FRESH) + ")") + " ELSE (" + room + ") END "
        : "(" + room + "OR " + P + " IN (" + stayingPersons(L, NOW, FRESH) + ")) "; /* plant:seat-stay-signin-room */
      let gate = "WHERE (" + admission
        + "OR EXISTS (SELECT 1 FROM licences WHERE id = " + L + " AND owner = " + P + ")) "; /* plant:owner-room */
      gate += "AND " + STILL_ADMITTED(q, P, q(s.provider), q(asColleague(s)), L) + " "; /* plant:seat-admitted-gate */
      if (opt.digest) gate += "AND NOT EXISTS (SELECT 1 FROM seen WHERE digest = " + q(opt.digest) + ") "; /* plant:seat-unspent */
      if (opt.renew) gate += "AND EXISTS (SELECT 1 FROM seats WHERE person = " + P + " AND proved_at > 0) "; /* plant:renew-freed */
      /* THE NEWEST SIGN-IN WINS A PLACE (the owner's decision): a sign-in takes its desk's place whatever the person's others
         hold, and the batch gives it room below by taking the place of the one seen longest ago. A renewal takes no one's place: it asks
         for room, and a desk that finds none was replaced; only the renewal that is a waiting sign-in's first take (neverHeld) is let in.
         A renewal at a full count is therefore refused here before any machine-mark takeover runs; a reinstall makes a new key, so its
         interactive sign-in (or deferred first renewal) still takes over. */
      if (opt.deskKey && renewing) gate += "AND (" + deskRoom(q) + "OR " + neverHeld(q) + ") "; /* plant:desk-renew-room */
      /* Whichever licence the seat is on: a person has one seat, so one freed on another licence is freed here too. */
      if (opt.notFreed) gate += "AND NOT EXISTS (SELECT 1 FROM seats WHERE person = " + P
        + " AND proved_at = 0) "; /* plant:desk-renew-freed */
      /* Not signed out, as the renewal's own reads found it: a sign-out of the desk (signed_at 0, every place unseen) or of its person landing
         after them refuses it here. */
      if (opt.notOut) gate += "AND NOT " + DESK_OUT(P, q(opt.deskKey), L) + " "; /* plant:renew-out-batch */
      /* Still held, as the renewal's own read found it: an erasure landing after that read leaves no held desk, so nothing is written again. */
      if (opt.notOut) gate += "AND EXISTS (SELECT 1 FROM person_desks WHERE person = " + P + " AND desk_key = " + q(opt.deskKey) + " AND signed_at > 0) "; /* plant:renew-held-batch */
      /* o.runs, a renewal's licence end as its read saw it running: taken only while the row, as it stands, still runs and ends no earlier,
         so a trial its owner's payment ended after that read takes back no seat the payment moved. */
      if (opt.runs) gate += "AND " + RUNS_AS_READ(L, NOW, q(opt.runs)) + " "; /* plant:renew-runs-batch */
      return "INSERT INTO seats (person, licence, provider, org, tid, oid, seated_at, seen_at, proved_at, code) SELECT "
        + [P, L, q(s.provider), q(s.org), q(s.tid), q(s.oid), NOW, NOW, q(opt.proved ? now : 0),
          "(SELECT code FROM persons WHERE person = " + P + ")"].join(", ") + " " + gate
        + "ON CONFLICT (person) DO UPDATE SET licence = excluded.licence, provider = excluded.provider, "
        + "org = excluded.org, tid = excluded.tid, oid = excluded.oid, seen_at = excluded.seen_at, "
        + "proved_at = CASE WHEN excluded.proved_at > 0 THEN excluded.proved_at ELSE seats.proved_at END, "
        + "code = COALESCE(seats.code, excluded.code), "
        + "seated_at = CASE WHEN seats.licence = excluded.licence THEN seats.seated_at ELSE excluded.seated_at END "
        + "WHERE excluded.proved_at > 0 OR seats.proved_at > " + FRESH; /* plant:check-retake */
    }));
    /* o.release: the licence that follows Entra whose seat this is, for an assigned person: their seats before the turn released, only
       where this batch took the seat (releaseBefore). */
    if (opt.release) for (const build of releaseBefore(s.person, opt.release, q => taken(q, true), now)) stmts.push(statement(build)); /* plant:release-taken */
    /* A person proved back onto a seat they were removed from is no longer removed from it, nor from the trial it was bought after: a later removal counts its
       days afresh. */
    stmts.push(statement(q => "DELETE FROM removals WHERE (licence = " + q(licence)
      + " OR licence IN (" + TRIAL_BEFORE(q(licence)) + ")" /* plant:removal-cleared-trial */
      + ") AND person IN (" + q(s.person) + ", '" + AWAITED + "' || " + q(s.person) + ")"
      + " AND " + taken(q, true))); /* plant:removal-cleared */
    /* THE PLACE TAKEN FROM THE ONE SEEN LONGEST AGO, in the batch that seats the desk, as the pooled branch below takes over a pooled place:
       of the places this desk counts against (others), the DESKS_PER_PERSON - 1 seen latest stay and the rest stop counting, only where
       this batch took the seat, so a sign-in that waits or is refused replaces nobody. Where there is room nothing is beyond them, so a
       renewal that found room, and a sign-in that did, replaces nobody. A tie in seen_at goes by key, so every run chooses alike.
       WHY IT HOLDS UNDER A RACE: a batch runs whole, one after another, so a second sign-in's batch counts what the first one left: the
       first's desk, seen now, is the newest and stays, and the two of them replace the two seen longest ago, never four places held. A
       desk seen moments ago is replaced only where every other place was seen as lately. The replaced desk's row stays, unseen, so its
       renewal asks for room and is refused "replaced"; a pooled one on a licence that follows Entra is named freed to the relay first.
       THIS BATCH'S OWN TAKE, NOT A TWIN'S: taken reads the seat seen and proved at `now`, which another desk of the person seated in the same
       millisecond also writes; so a renewal replaces only where its own gate let it in without room (neverHeld), and one refused for room in
       that millisecond replaces nobody. A sign-in's gate refuses this desk alone only for its token spent, which only its own first use,
       racing it, can have done; that use left the desk the newest place, so nothing is beyond the two seen latest for the refused one to
       replace, short of two more of the person's sign-ins in that same millisecond, and even then three places stay held. */
    /* MACHINE MARK TAKEOVER: where a desk signs in with a machine mark matching any live desk_keys row of the same person on this
       licence (never an unmarked row, where mark IS NULL), those earlier keys are named freed to the relay and zeroed before the
       fourth-desk check runs, so the new key takes the place without widening the count or displacing another computer.
       The stored mark is made from the computer's operating system identifier, hashed one way on the computer with the person's
       sign-in account, and hashed again on the service with the service's HASH_KEY secret (KEYED.mark), per licence and person; not the
       identifier, and not comparable across licences or accounts. */
    const markTake = opt.deskKey && typeof opt.mark === "string" && opt.cfg ? await deskMarkFor(opt.cfg, licence, s.person, opt.mark) : null; /* plant:mark-take-opt */
    const markMatch = q => "licence = " + q(licence) + " AND person = " + q(s.person) + " AND desk_key <> " + q(opt.deskKey)
      + " AND seen_at > " + q(now) + " - " + grace(q) + " AND mark IS NOT NULL AND mark = " + q(markTake); /* plant:mark-match */
    const markWhen = q => taken(q, true) + (renewing ? " AND (" + deskRoom(q) + "OR " + neverHeld(q) + ")" : "");
    if (markTake) stmts.push(statement(q => "INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, desk_key, " + q(now) + ", " + deskFreedUntil(q(now))
      + " FROM desk_keys WHERE " + markMatch(q) + " AND " + NOBODY_ELSE_ON_KEY + " AND " + markWhen(q)
      + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED)); /* plant:mark-freed */
    if (markTake) stmts.push(statement(q => "UPDATE desk_keys SET seen_at = 0 WHERE " + markMatch(q) + " AND " + markWhen(q))); /* plant:mark-take */
    const replacing = q => taken(q, true) + (renewing ? " AND " + neverHeld(q) : ""); /* plant:replace-renew */
    const replaced = q => others(q) + " AND desk_key NOT IN (SELECT desk_key FROM desk_keys WHERE " + others(q)
      + " ORDER BY seen_at DESC, desk_key DESC LIMIT " + q(DESKS_PER_PERSON - 1) + ")"; /* plant:replace-order */
    if (opt.deskKey) stmts.push(statement(q => "INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, desk_key, " + q(now) + ", " + deskFreedUntil(q(now))
      + " FROM desk_keys WHERE " + replaced(q) + " AND " + NOBODY_ELSE_ON_KEY /* plant:replace-freed-shared */ + " AND " + replacing(q)
      + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED)); /* plant:replace-freed */
    if (opt.deskKey) stmts.push(statement(q => "UPDATE desk_keys SET seen_at = 0 WHERE " + replaced(q) + " AND " + replacing(q))); /* plant:replace-oldest */
    /* A desk's pooled status is its latest sign-in's: a desk whose policy is set or cleared is pooled or ordinary from then on.
       pooled_only stays 1 only while every sign-in was pooled, as an ordinary certificate from before runs its full span (deskFreedUntil).
       A set machine mark may change: the row's own key is the authority for where it now runs, so the newest non-null mark from
       that key wins and a missing mark keeps the stored one. */
    if (opt.deskKey) stmts.push(statement(q => "INSERT INTO desk_keys (licence, person, desk_key, seen_at, pooled, pooled_only, mark, fresh_at) SELECT "
      + [q(licence), q(s.person), q(opt.deskKey), q(now), q(pooled ? 1 : 0), q(pooled ? 1 : 0), q(markTake), q(opt.fresh ? now : 0)].join(", ")
      + " WHERE " + taken(q, true) + " AND " + deskRoom(q)
      + "ON CONFLICT (licence, person, desk_key) DO UPDATE SET seen_at = excluded.seen_at, pooled = excluded.pooled, "
      + "pooled_only = MIN(desk_keys.pooled_only, excluded.pooled_only), "
      + "fresh_at = MAX(excluded.fresh_at, desk_keys.fresh_at), " /* a renewal leaves it as it was */
      + "mark = COALESCE(excluded.mark, desk_keys.mark)")); /* plant:mark-gain */
    /* A desk seated again is no longer named, unless another person's row on its key may hold a certificate from before the freeing: the row
       then stays, at no later than now, so this desk's certificate issued now opens and the earlier one stays refused to the row's end. */
    const othersOnKey = q => "EXISTS (SELECT 1 FROM desk_keys o WHERE o.licence = " + q(licence) + " AND o.desk_key = " + q(opt.deskKey) + " AND o.person <> " + q(s.person) + ")";
    if (opt.deskKey) stmts.push(statement(q => "DELETE FROM freed_desks WHERE licence = " + q(licence) + " AND desk_key = " + q(opt.deskKey) + " AND " + taken(q) + " AND NOT " + othersOnKey(q))); /* plant:freed-reseated */
    if (opt.deskKey) stmts.push(statement(q => "UPDATE freed_desks SET at = MIN(at, " + q(now) + ") WHERE licence = " + q(licence) + " AND desk_key = " + q(opt.deskKey)
      + " AND " + taken(q) + " AND " + othersOnKey(q)));
    if (opt.mineLeave) for (const build of opt.mineLeave(q => taken(q, true))) stmts.push(statement(build));
    /* o.also: statements a route rides on the seat taken (signin/desk's invitation, the one act), each on that condition. */
    if (opt.also) for (const build of opt.also(q => taken(q, true))) stmts.push(statement(build));
    /* The relay is told which desks were freed so (option (d), migration 0018), whatever the licence's seat source (finding 2): the keys
       this frees, recorded with the instant in the same batch, before the update that frees them. */
    if (pooled) stmts.push(statement(q => "INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, desk_key, " + q(now) + ", " + deskFreedUntil(q(now))
      + " FROM desk_keys WHERE person = " + q(s.person) + " AND pooled = 1 AND desk_key <> " + q(opt.deskKey) + " AND seen_at > 0 AND "
      + taken(q) + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED)); /* plant:pooled-freed */
    /* The place taken over: the person's other pooled desks stop counting, only where this one was recorded now, so a refusal frees
       nothing. Their keys stay held for their renewal, which takes the place back in turn. */
    if (pooled) stmts.push(statement(q => "UPDATE desk_keys SET seen_at = 0 WHERE person = " + q(s.person) + " AND pooled = 1 AND desk_key <> "
      + q(opt.deskKey) + " AND " + taken(q))); /* plant:pooled-free */
    /* The person's code where they have none, then the seat's code from it, both where the seat is held now. */
    stmts.push(statement(q => "INSERT INTO persons (person, provider, code, made) SELECT " + [q(s.person), q(s.provider),
      "COALESCE((SELECT code FROM seats WHERE person = " + q(s.person) + "), " + q(makeSeatCode()) + ")", q(now)].join(", ")
      + " WHERE " + heldNow(q) + " ON CONFLICT (person) DO NOTHING")); /* plant:person-held */
    stmts.push(statement(q => "UPDATE seats SET code = (SELECT code FROM persons WHERE person = " + q(s.person) + ") "
      + "WHERE person = " + q(s.person) + " AND code IS NULL AND " + heldNow(q))); /* plant:seat-code */
    /* What is kept of the person, from a fresh proof only and only where this batch took the seat (identStatement). */
    if (opt.proved && s.keep) {
      stmts.push(statement(q => identStatement(q, s, now, taken(q)))); /* plant:ident-taken */
      stmts.push(...(await termStatements(db, s, taken)));
    }
    /* A fresh sign-in that takes a place ends a sign-out's mark, as one that waits does (signin/desk's holdAndSpend). */
    if (opt.held) stmts.push(statement(q => "INSERT INTO person_desks (person, desk_key, signed_at, org) SELECT "
      + [q(s.person), q(opt.deskKey), q(now), q(opt.held.org)].join(", ") + " WHERE " + taken(q) /* plant:held-taken */
      + " ON CONFLICT (person, desk_key) DO UPDATE SET signed_at = excluded.signed_at, org = excluded.org, out_at = 0"));
    if (opt.digest) at.spend = stmts.push(statement(q => "INSERT INTO seen (digest, until) SELECT " + q(opt.digest) + ", " + q(opt.until)
      + " WHERE " + taken(q) + " ON CONFLICT (digest) DO NOTHING")) - 1; /* plant:spend-taken */
    at.row = stmts.push(db.prepare("SELECT licence, seen_at, proved_at, code FROM seats WHERE person = ?1").bind(s.person)) - 1;
    if (opt.deskKey) at.desks = stmts.push(statement(q => "SELECT COALESCE(SUM(desk_key <> " + q(opt.deskKey) + (pooled ? " AND pooled = 0" : "") + "), 0) AS others, "
      + "COALESCE(SUM(desk_key = " + q(opt.deskKey) + " AND seen_at = " + q(now) + "), 0) AS mine, "
      /* Whether the key held a place for this person before, read after the batch's writes: where the seat was not taken nothing of the
         key was written, so a renewal refused for room is told "replaced" only where it had a place to lose (neverHeld's opposite). */
      + "(SELECT COUNT(*) FROM desk_keys WHERE person = " + q(s.person) + " AND desk_key = " + q(opt.deskKey) + ") AS held FROM desk_keys WHERE licence = "
      + q(licence) + " AND person = " + q(s.person) + " AND seen_at > " + q(now) + " - " + grace(q))) - 1;
    if (renewing) at.stay = stmts.push(statement(q => {
      const P = q(s.person), L = q(licence), NOW = q(now), FRESH = q(now - (opt.window || PROOF_MS));
      return "SELECT " + seatedHere(q, P, L, NOW, FRESH) + " AS seated, "
        + "(" + orElse(seatedHere(q, P, L, NOW, FRESH) + " AND " + heldRoom(L, P, NOW, q(DAY)), P + " IN (" + stayingPersons(L, NOW, FRESH) + ")") + ") AS stays";
    })) - 1;
    /* o.last: statements that read what this batch wrote, the roles among it (roleGone). */
    const res = await db.batch(stmts.concat(opt.last || []));
    const row = res[at.row].results[0] || null;
    const spent = opt.digest ? res[at.spent].results[0].spent === 1 : false;
    let ok = !!row && row.licence === licence && row.seen_at === now;
    if (opt.digest) ok = ok && res[at.spend].meta.changes === 1; /* plant:token-once */
    const displaced = renewing && !ok && !spent && !!res[at.stay].results[0]
      && res[at.stay].results[0].seated === 1 && res[at.stay].results[0].stays === 0; /* plant:seat-stay-waiting-not-signin */
    return { ok, row, spent, displaced, desks: opt.deskKey ? res[at.desks].results[0] : null };
  }

  /* A SIGN-IN'S PROOF OF ITS KEY, IN THE BATCH THAT SPENDS ITS TOKEN, so that a Sign out everywhere or a removal landing after it finds the proof and ends
     it, and bindPerson, which reads it, writes none again. A key another person signed in on passes to this one, named freed where it was; one of
     the person's own stays on its licence until bindPerson moves it with the others. The administrator's proofs go with it (`admins`). */
  const keyProved = (person, lead, licence, now, spend, admins) => cond => {
    const on = q => cond(q) + " AND " + unspent(spend)(q), own = "bindings.person IS excluded.person";
    return [
      q => "INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, lead, " + q(now) + ", " + q(now + KEY_FREED_MS) + " FROM bindings WHERE lead = " + q(lead) + " AND person IS NOT " + q(person)
        + " AND licence <> " + q(licence) + " AND " + on(q) + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED, /* plant:key-taken-freed */
      q => "INSERT INTO bindings (lead, licence, bound_at, seen_at, person, proved_at) SELECT " + [q(lead), q(licence), q(now), q(now), q(person), q(now)].join(", ") + " WHERE " + on(q)
        + " ON CONFLICT (lead) DO UPDATE SET licence = CASE WHEN " + own + " THEN bindings.licence ELSE excluded.licence END, "
        + "bound_at = CASE WHEN " + own + " OR bindings.licence = excluded.licence THEN bindings.bound_at ELSE excluded.bound_at END, "
        + "cert_until = CASE WHEN " + own + " THEN bindings.cert_until ELSE 0 END, seen_at = excluded.seen_at, person = excluded.person, proved_at = excluded.proved_at",
    ].concat(admins ? adminProofs(person, lead, now, on) : []); /* plant:admin-proof-spend */
  };
  /* THE KEY, BOUND THROUGH THE PERSON'S SEAT, IN ONE BATCH: this key bound (or moved) to `licence`, a binding a purchase
     key made before taken over; every key of the person follows to it; and of the person's keys only the DEVICES_PER_SEAT
     seen latest stay, the rest released (recorded, so their check says so). Each key leaving a licence is named freed there first, and a
     released key on `licence`, so no certificate from before the move opens a team the seat has left. `proved`, where this batch rides the person's proof on this key (a sign-in or a renewal it
     signed), sets the key's own proof to now and its platform to the one it named; a quiet check's move leaves both as they were.
     `proved` "renew", a quiet renewal: the whole batch writes only where the key is still bound through `person` and its own proof is not
     ended (0), as each statement finds it, so a removal or Sign out everywhere whose batch ran after the renewal's reads refuses it and the
     refused renewal moves, marks seen and releases nothing. True where the key stands proved at `now` after the batch. */
  /* `own`, the request's computer (computerNo), where it names one: a sign-in makes or keeps its row and a renewal proves it, neither where it
     has been ended, and the batch then proves nothing; only a sign-in in the browser makes a row or writes fresh_at. THE CAP COUNTS COMPUTERS
     (DEVICES): each by its row, and each leader's key no computer stands under as one, an earlier Studio's; the ones past it are ended, and a
     leader's key is released once its last computer has, unless a team's door stands under it (endComputer); an earlier Studio's is released. */
  async function bindPerson(db, lead, person, licence, now, proved, platform, own) {
    const tag = randomHex(16), named = "ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED;
    const left = "SELECT licence, lead FROM bindings WHERE (person = ?1 OR lead = ?4) AND licence <> ?2";
    const proves = proved === true || proved === "renew";
    const at = proves ? now : 0, os = proves && PLATFORMS.includes(platform) ? platform : null;
    /* SQL over the statement's own placeholders L (the key) and P (the person). D1 refuses a bound value no placeholder names, so a statement
       whose L is a placeholder of its own binds the key only where held names it (`heldKey`). */
    const comp = proves && own && HEX64.test(String(own.computer)) ? own.computer : null;
    /* A former key's renewal is this key's alone: its computer, under the key in place, is neither proved by it nor counted again. */
    const former = !!comp && own.former === true && !!own.row && own.row.lead !== lead;
    const stands = comp && proved === "renew" ? " AND EXISTS (SELECT 1 FROM computers hc WHERE hc.key = '" + comp + "' AND hc.ended_at = 0 AND hc.proved_at > 0)" : "";
    /* A sign-in's proof was written as its token was spent (keyProved), so one ended since is not written again here. */
    const held = (L, P) => (!proves ? "1" : "EXISTS (SELECT 1 FROM bindings h WHERE h.lead = " + L + " AND h.person = " + P
      + (proved === true ? " AND h.proved_at >= " + now + ")" /* plant:key-signin-batch */ : " AND h.proved_at > 0)" /* plant:key-renew-batch */)) + stands;
    const heldKey = proves ? [lead] : [];
    /* A proof records on this key alone the end its certificate is given (certificateFor: PROOF_DAYS ahead, cut at the licence's end), which
       followSeat reads to ask this key a fresh proof once the licence runs past it; another computer's proof never writes it. */
    const certUntil = proves ? "MIN(?5 + " + PROOF_MS + ", (SELECT COALESCE(trial_ends, paid_until) FROM licences WHERE id = ?2))" : "0"; /* plant:cert-until-kept */
    const res = await db.batch([
      /* The teams left behind on another's licence are told so, once; not by a trial of their own, which nobody chose: it ends before the key's thirty days. */
      db.prepare(REMOVED_LEAD("?1", "t.licence", "?3", LEFT_BY("t", "?2", "?3") + " AND t.licence <> ?2 AND t.removed <= 0 "
        + "AND NOT EXISTS (SELECT 1 FROM licences y WHERE y.id = ?2 AND y.trial_ends IS NOT NULL) " /* plant:own-trial-no-leaving */
        + "AND " + held("?4", "?1"), 1)).bind(person, licence, now, ...heldKey), /* plant:keys-left-behind */
      /* A removal a relay did not take is tried again at once: another licence's grant posted there before it would clear it. */
      db.prepare("UPDATE freed_notices SET next_at = 0 WHERE removed > back AND rt IN (SELECT rt FROM teams WHERE person = ?1)").bind(person), /* plant:move-told-first */
      /* Every other goes with them before its key is named freed, so `back` reaches it (leadGivenBack); and one left behind comes along, at whichever sign-in or
         renewal first finds nothing holding it there, where they lead: never one a person took from them, or gave to another leader. */
      db.prepare("UPDATE teams SET licence = ?2 WHERE person = ?1 AND ended_at = 0 AND licence IS NOT ?2 AND NOT " + LEFT_BY("teams", "?2", "?3") + " AND ((removed <= 0"
        + " AND EXISTS (SELECT 1 FROM bindings m WHERE m.person = ?1 AND m.licence <> ?2)" /* plant:follow-a-move */
        + ") OR (removed > 0 AND " + leadsOn("?1", "?2")
        + " AND moved = 1" /* plant:come-along-moved */
        + " AND NOT EXISTS (SELECT 1 FROM move_orders o WHERE o.licence = teams.licence AND o.team = teams.team AND o.whole = 1)" /* plant:come-along-given */
        + ")) AND " + held("?4", "?1")).bind(person, licence, now, ...heldKey), /* plant:teams-follow */
      db.prepare("INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, lead, ?3, ?3 + " + KEY_FREED_MS + " FROM (" + left + ") WHERE " + held("?4", "?1") + " " + named)
        .bind(person, licence, now, lead),
      db.prepare("INSERT INTO bindings (lead, licence, bound_at, seen_at, person, proved_at, platform, cert_until) SELECT ?1, ?2, ?3, ?3, ?4, ?5, ?6, " + certUntil + " WHERE " + held("?1", "?4") /* plant:renew-batch-whole */ + " "
        + "ON CONFLICT (lead) DO UPDATE SET licence = excluded.licence, seen_at = excluded.seen_at, person = excluded.person, "
        + "proved_at = CASE WHEN excluded.proved_at > 0 THEN excluded.proved_at WHEN bindings.person IS excluded.person THEN bindings.proved_at ELSE 0 END, " /* plant:key-proved-set */
        + "platform = COALESCE(excluded.platform, bindings.platform), "
        + "cert_until = CASE WHEN excluded.proved_at > 0 THEN excluded.cert_until WHEN bindings.person IS excluded.person THEN bindings.cert_until ELSE 0 END, " /* plant:key-cert-until */
        + "bound_at = CASE WHEN bindings.licence = excluded.licence THEN bindings.bound_at ELSE excluded.bound_at END") /* plant:s4-take-over */
        .bind(lead, licence, now, person, at, os),
      db.prepare("UPDATE bindings SET licence = ?1 WHERE person = ?2 AND " + held("?3", "?2")).bind(licence, person, ...heldKey), /* plant:keys-follow */
      /* A team another person leads by this very key is told it is theirs no longer, once: a second account is not its leader. */
      db.prepare("INSERT INTO freed_notices (rt, url, lead, licence, desk_key, at, removed) SELECT t.rt, t.url, k.lead, COALESCE(t.licence, 0), k.lead, MAX(?3, ABS(k.removed) + 1, k.named), MAX(?3, ABS(k.removed) + 1, k.named) "
        + "FROM team_leads k JOIN teams t ON t.rt = k.rt WHERE k.lead = ?2 AND k.removed <= 0 AND t.person IS NOT NULL AND t.person <> ?1 AND t.ended_at = 0 AND t.url IS NOT NULL AND " + held("?2", "?1")
        + " ON CONFLICT (rt, desk_key) DO UPDATE SET at = MAX(at, excluded.at), removed = MAX(removed, excluded.removed), tries = 0, next_at = 0").bind(person, lead, now), /* plant:second-account */
    ].concat(!comp ? [] : [former ? leftRow(db, person, lead, now) : proved === "renew"
      ? db.prepare("UPDATE computers SET proved_at = ?1, seen_at = ?1, platform = COALESCE(?2, platform), cert_until = (SELECT cert_until FROM bindings WHERE lead = ?3) "
        + "WHERE key = ?5 AND person = ?4 AND " + held("?3", "?4")).bind(now, os, lead, person, comp)
      : computerSigned(db, comp, person, lead, now, os, held("?3", "?2"))], former ? [] : [
      db.prepare("UPDATE computers SET ended_at = ?1, fresh_at = 0 WHERE key IN (SELECT key FROM " + DEVICES("?2") + " ORDER BY seen DESC, at DESC, key DESC LIMIT -1 OFFSET ?3) AND "
        + held("?4", "?2")).bind(now, person, DEVICES_PER_SEAT, ...heldKey),
      db.prepare("DELETE FROM proofs WHERE computer IN (SELECT key FROM computers WHERE person = ?1 AND ended_at = ?2)").bind(person, now),
      ...["directory_cards", "admin_proofs"].map(t => db.prepare("DELETE FROM " + t + " WHERE person = ?1 AND lead IN (SELECT lead FROM computers WHERE person = ?1 AND ended_at = ?2) AND "
        + NO_COMPUTER(t + ".lead")).bind(person, now)),
      db.prepare("INSERT INTO releases (licence, lead, at, token) SELECT ?1, lead, ?2, ?3 || lead FROM bindings WHERE person = ?4 AND " + held("?6", "?4") + " "
        + "AND ((" + NO_COMPUTER("bindings.lead") + " AND EXISTS (SELECT 1 FROM computers e WHERE e.lead = bindings.lead AND e.ended_at = ?2) AND NOT EXISTS (SELECT 1 FROM doors o WHERE o.lead = bindings.lead)) "
        + "OR lead IN (SELECT key FROM " + DEVICES("?4") + " ORDER BY seen DESC, at DESC, key DESC LIMIT -1 OFFSET ?5))").bind(licence, now, tag, person, DEVICES_PER_SEAT, ...heldKey), /* plant:key-cap */
    ], releasedStatements(db, person, licence, now, tag), [!comp || former ? db.prepare("SELECT proved_at FROM bindings WHERE lead = ?1").bind(lead)
      : db.prepare("SELECT MIN(b.proved_at, k.proved_at) AS proved_at FROM bindings b JOIN computers k ON k.key = ?2 AND k.lead = b.lead AND k.ended_at = 0 WHERE b.lead = ?1").bind(lead, comp)]));
    /* The key this computer signed in under before goes where nothing is left under it. */
    if (comp && own.row && own.row.lead !== lead) await leadGone(db, own.row.person, own.row.lead, now);
    const kept = res[res.length - 1].results[0];
    return !!kept && kept.proved_at === now;
  }
  /* The leader's key of bindings row B with no computer under it and its proof ended (0), or a computer ended since anything last proved it: what a Sign out, or a computer gone over to
     another key (leadLeft), left standing for its teams' doors, and no computer of the person's. One proved since is an earlier Studio's, which names none. */
  const LEFT_STANDING = B => "(" + NO_COMPUTER(B + ".lead") + " AND (" + B + ".proved_at = 0 OR EXISTS (SELECT 1 FROM computers g WHERE g.lead = " + B + ".lead AND g.ended_at >= " + B + ".proved_at)))";
  /* THE COMPUTERS A PERSON P IS SIGNED IN ON (SQL, as {key, seen, at}): each by its own key, and an earlier Studio's, which names none, by the
     leader's key it signs under. */
  const DEVICES = P => "(SELECT k.key AS key, k.seen_at AS seen, k.proved_at AS at FROM computers k WHERE k.person = " + P + " AND k.ended_at = 0 AND k.proved_at > 0 "
    + "UNION ALL SELECT d.lead, d.seen_at, d.bound_at FROM bindings d WHERE d.person = " + P + " AND " + NO_COMPUTER("d.lead") + " AND NOT " + LEFT_STANDING("d") + ")";
  /* A computer's row, written by a sign-in in the browser alone, while `cond` holds; an ended one is left ended. */
  const computerSigned = (db, key, person, lead, now, os, cond, ...more) => db.prepare("INSERT INTO computers (key, person, lead, platform, fresh_at, proved_at, cert_until, seen_at) "
    + "SELECT ?1, ?2, ?3, ?4, ?5, ?5, COALESCE((SELECT cert_until FROM bindings WHERE lead = ?3 AND person = ?2), 0), ?5 WHERE " + cond + " ON CONFLICT (key) DO UPDATE SET person = excluded.person, lead = excluded.lead, "
    + "platform = COALESCE(excluded.platform, computers.platform), fresh_at = excluded.fresh_at, proved_at = excluded.proved_at, cert_until = excluded.cert_until, "
    + "seen_at = excluded.seen_at WHERE computers.ended_at = 0").bind(key, person, lead, os || null, now, ...more);
  /* A LEADER'S KEY NO COMPUTER STANDS UNDER ANY MORE, released as one past the cap is, with its administrator's proofs and card; nothing where one
     still does. Where a team's door stands under it the key stays for the door, recorded as left by an ended row of its own under its own name,
     which LEFT_STANDING reads, so it is never counted as a computer. */
  function leadLeft(db, person, licence, lead, now) {
    const tag = randomHex(16), none = NO_COMPUTER("?1") + " AND NOT EXISTS (SELECT 1 FROM doors o WHERE o.lead = ?1)";
    return [db.prepare("INSERT INTO releases (licence, lead, at, token) SELECT licence, lead, ?2, ?3 || lead FROM bindings WHERE lead = ?1 AND person = ?4 AND " + none).bind(lead, now, tag, person)]
      .concat(releasedStatements(db, person, licence, now, tag),
        [db.prepare("DELETE FROM directory_cards WHERE lead = ?1 AND person = ?2 AND " + none).bind(lead, person),
          db.prepare("DELETE FROM admin_proofs WHERE lead = ?1 AND person = ?2 AND " + none).bind(lead, person),
          leftRow(db, person, lead, now)]);
  }
  /* The ended row of a leader's key's own that says no computer stands under it (LEFT_STANDING). */
  const leftRow = (db, person, lead, now) => db.prepare("INSERT INTO computers (key, person, lead, seen_at, ended_at) SELECT lead, person, lead, ?3, ?3 FROM bindings WHERE lead = ?1 AND person = ?2 AND " + NO_COMPUTER("?1")
    + " ON CONFLICT (key) DO UPDATE SET person = excluded.person, ended_at = excluded.ended_at WHERE computers.lead = computers.key").bind(lead, person, now);
  async function leadGone(db, person, lead, now) {
    const at = await db.prepare("SELECT licence FROM bindings WHERE lead = ?1 AND person = ?2").bind(lead, person).first();
    await db.batch(leadLeft(db, person, at ? at.licence : null, lead, now));
  }
  /* ONE COMPUTER OF THE PERSON ENDED, for good, with the keys it registered, its sign-in and card, all in one batch. THE DOORS OF THE PERSON'S TEAMS
     CLOSE ONLY WITH THEIR LAST COMPUTER: until then a leader's key no computer is left under stands while a team's door does, so new people go on
     joining (LEFT_STANDING), and goes at once where none does; the last computer's end releases every key so left. {ended, others}: whether it
     stood, and whether the person is signed in on another computer still. */
  async function endComputer(db, person, key, now) {
    const at = await db.prepare("SELECT k.lead AS lead, COALESCE((SELECT b.licence FROM bindings b WHERE b.lead = k.lead AND b.person = k.person), "
      + "(SELECT b.licence FROM bindings b WHERE b.person = k.person LIMIT 1)) AS licence FROM computers k "
      + "WHERE k.key = ?1 AND k.person = ?2 AND k.ended_at = 0").bind(key, person).first();
    if (!at) return { ended: false, others: false };
    const tag = randomHex(16), others = "EXISTS (SELECT 1 FROM " + DEVICES("?1") + ")";
    const res = await db.batch([db.prepare("UPDATE computers SET ended_at = ?2, fresh_at = 0 WHERE key = ?1 AND ended_at = 0").bind(key, now),
      db.prepare("DELETE FROM proofs WHERE computer = ?1").bind(key),
      db.prepare("INSERT INTO releases (licence, lead, at, token) SELECT r.licence, r.lead, ?2, ?3 || r.lead FROM bindings r WHERE r.person = ?1 AND " + LEFT_STANDING("r")
        + " AND (NOT " + others + " OR NOT EXISTS (SELECT 1 FROM doors o WHERE o.lead = r.lead))").bind(person, now, tag)]
      .concat(releasedStatements(db, person, at.licence, now, tag), ["directory_cards", "admin_proofs"].map(t =>
        db.prepare("DELETE FROM " + t + " WHERE lead = ?1 AND person = ?2 AND " + NO_COMPUTER("?1")).bind(at.lead, person)),
      [db.prepare("SELECT " + others + " AS others").bind(person)]));
    return { ended: res[0].meta.changes > 0, others: res[res.length - 1].results[0].others === 1 };
  }
  /* THE KEYS RELEASED BY ONE BATCH, those whose releases row carries `tag` before the key (bindPerson's past the cap, keys/end's one): each
     named freed on `licence`, so each relay team it may be on refuses it once the freed notice posted after this
     call reaches it (freedNotices); its doors deleted, after the notice's rows were written; its binding deleted. */
  function releasedStatements(db, person, licence, now, tag) {
    const named = "ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED;
    return [
      db.prepare("INSERT INTO freed_desks (licence, desk_key, at, until) SELECT ?1, lead, ?2, ?2 + " + KEY_FREED_MS + " FROM releases WHERE token = ?3 || lead "
        + named).bind(licence, now, tag),
      /* A released key's doors are never handed again (doorsOf reads a door through its key's binding), and with the binding gone no
         erasure of the person can find them, so they go in this batch. */
      db.prepare("DELETE FROM doors WHERE lead IN (SELECT lead FROM releases WHERE token = ?1 || releases.lead)").bind(tag), /* plant:release-doors */
      /* A released key administers nothing either: the gate's proof arm would admit a key with no binding on its proof alone. */
      db.prepare("DELETE FROM admin_proofs WHERE lead IN (SELECT lead FROM releases WHERE token = ?1 || releases.lead)").bind(tag), /* plant:release-admin-proofs */
      /* Nor reads on an administrator's card beside it: the card's arm admits a key once it is bound to nothing. */
      db.prepare("DELETE FROM directory_cards WHERE lead IN (SELECT lead FROM releases WHERE token = ?1 || releases.lead)").bind(tag), /* plant:release-cards */
      db.prepare("DELETE FROM bindings WHERE person = ?1 AND lead IN (SELECT lead FROM releases WHERE token = ?2 || releases.lead)")
        .bind(person, tag),
    ];
  }
  /* A PERSON BACK ON THEIR OWN LICENCE BOUGHT BEFORE THE TURN (second review, finding 4; "stays
     theirs and reachable"): their keys, bound there now, lose the mark a licence following Entra gave them, so their grants there are plain,
     as before the turn, rather than none (grantFor). The relay keeps the gate it set on the teams those keys led while marked, since a grant
     without seats changes nothing there and only a signed release lifts it. A marked key bound to anyone else's licence keeps its mark (RS8). */
  const unmarkOwn = (db, person) => db.prepare("DELETE FROM entra_keys WHERE lead IN (SELECT lead FROM bindings WHERE person = ?1)").bind(person).run(); /* plant:entra-key-unmark */

  /* THE COUNT on a licence: the seats seen within its grace and proved within PROOF_DAYS, and how many it has. */
  async function seatCounts(db, row, now) {
    const got = await db.prepare("SELECT COUNT(*) AS n FROM seats WHERE licence = ?1 AND seen_at > ?2 AND proved_at > ?3")
      .bind(row.id, now - row.grace_days * DAY, now - windowOf(row)).first();
    const cap = await inForceOf(db, row, now); /* plant:counts-in-force */
    return { held: got ? got.n : 0, of: cap.seats };
  }

  /* THE SEAT FOLLOWS THE ORGANISATION'S CURRENT LICENCE at a quiet check: for a key bound through a
     person, that person's lead seat is taken again on the organisation's current licence (the one it is on, where none is
     newer), and the person's keys follow; where no seat is free there it is a released key's holding. A freed or lapsed
     seat is never taken here: the holding is "signin", and nothing is taken, moved or granted (decision 15 item 1). Such a
     key's holding carries who it is: `me`, its seat's code, `owner`, and `due` from PROOF_ASK_DAYS. Any other key's holding
     is as it was. WHERE NO LICENCE ADMITS THE PERSON NOW, the key holds
     nothing: the seat is never kept on the licence it is bound to by that binding alone (a refunded one still answers as
     refunded). */
  /* MANAGED ON EVERY OK ANSWER (the test architect's R1 on board 1020): where followSeat finds no person behind the key, no lead seat
     row, or no licence to follow, the answer still says managed when the key's licence follows Entra or the seat's organisation has a licence
     that does, as who() says it on every other path, so Studio keeps its mark and offers no Buy; {} otherwise. */
  const managedOf = async (db, h, seat) => ((h.row && h.row.seat_source === "entra")
    || (seat && typeof seat.org === "string" && seat.org.slice(0, PERSON.length) !== PERSON && await entraLicence(db, { provider: seat.provider, org: seat.org }))
    ? { managed: true } : {}); /* plant:follow-managed */
  /* `asker`, the asking computer's row: its own proof and its own certificate's end, never another computer's under the same leader's key. */
  async function followSeat(db, lead, h, now, asker) {
    if (h.kind === "none" || h.kind === "signin") return h;
    const b = await db.prepare("SELECT person, proved_at, cert_until FROM bindings WHERE lead = ?1").bind(lead).first();
    if (b && asker) { b.proved_at = Math.min(b.proved_at, asker.proved_at); b.cert_until = asker.cert_until; }
    if (!b || !b.person) return Object.assign({}, h, await managedOf(db, h, null));
    const seat = await db.prepare("SELECT licence, provider, org, tid, oid, proved_at, code, (SELECT seat_source FROM licences WHERE id = seats.licence) AS source, "
      + "(SELECT guest FROM persons WHERE person = seats.person) AS guest FROM seats WHERE person = ?1").bind(b.person).first(); /* plant:guest-check */
    if (!seat) return Object.assign({}, h, await managedOf(db, h, null)); /* plant:follow-no-seat-managed */
    /* THE KEY'S PROOF (KEY_PROOF): the older of its own and its seat's, so a key unproved on itself lapses and is asked to renew by its own
       date, whatever its person proved on another computer. */
    const proof = keyProof(seat.proved_at, b.proved_at);
    if (lapsed(proof, now)) return { kind: "signin" };
    if (seat.source === "entra" && now - proof >= ENTRA_PROOF_MS) return { kind: "signin" }; /* plant:entra-lapse */
    const cur = await seatLicence(db, { person: b.person, provider: seat.provider, org: seat.org, guest: seat.guest === 1 }, seat, now);
    let target = cur || (h.row.refunded ? h.row : null); /* plant:follow */
    if (!target) return Object.assign({ kind: "none", released: false }, await managedOf(db, h, seat)); /* plant:follow-admitted */
    /* A person of a tenant whose licence follows Entra holds outside it only their licence bought before the turn, as their sign-in would
       seat them (entraLead): a trial or a later licence is no longer handed, and a sign-in, asked for here, tells them the tenant is managed. */
    let mineBefore = false;
    if (!target.refunded) {
      const pre = await outsideEntra(db, b.person, seat, target);
      if (pre === false) return { kind: "signin" }; /* plant:follow-entra-own */
      if (pre) { target = pre; mineBefore = true; }
    }
    const ask = await askOwner(db, seat, target, now);
    /* A CERTIFICATE CUT SHORT (a trial bought, a paid end renewed): this key's last proof's certificate ended at the licence's end then,
       before PROOF_DAYS ran out, and the licence now runs past it, so the Studio holds a certificate that ended while its licence runs; a
       fresh proof is asked at once, which brings one to the new end. The key's own (bindings.cert_until), never the seat's, so a desk's
       renewal on the same seat hides nothing. 0, a key proved before its end was kept, asks nothing more. */
    const endOf = row => (row.trial_ends !== null && row.trial_ends !== undefined ? row.trial_ends : row.paid_until);
    const cut = row => !row.refunded && b.cert_until > 0 && b.cert_until < b.proved_at + PROOF_MS && endOf(row) > b.cert_until; /* plant:proof-cut */
    const who0 = row => ({ person: b.person, me: seat.code, owner: row.seat_source !== "entra" && !!row.owner && row.owner === b.person,
      due: now - proof >= PROOF_ASK_DAYS * DAY || cut(row), ask }); /* plant:proof-due */
    /* On a licence whose seats follow Entra, the answer says so, and a proof is asked from half its window. A person of such a tenant on
       a licence of their own bought before it turned is told so too, and why, as the sign-in that seated them was. */
    const ent = typeof seat.org === "string" && seat.org.slice(0, PERSON.length) !== PERSON ? await entraLicence(db, { provider: seat.provider, org: seat.org }) : null;
    const own = ent && target.seat_source !== "entra" ? "own-licence" : ent && await ownBefore(db, b.person, ent, true) ? "assigned" : undefined; /* plant:check-cause */
    const who = row => Object.assign(who0(row), row.seat_source === "entra" ? { managed: true, due: now - proof >= ENTRA_PROOF_MS / 2 } : {},
      ent ? { managed: true } : {}, own ? { cause: own } : {});
    if (target.refunded) return Object.assign({}, h, who(h.row));
    const s = { person: b.person, provider: seat.provider, org: seat.org, tid: seat.tid, oid: seat.oid, guest: seat.guest === 1 };
    const got = await takeSeat(db, s, target.id, now, { window: windowOf(target) });
    if (!got.ok) return got.row && lapsed(got.row.proved_at, now) ? { kind: "signin" }
      : Object.assign({ kind: "none", released: true }, who(target)); /* plant:stale-check */
    if (target.id !== h.row.id) await bindPerson(db, lead, b.person, target.id, now);
    if (mineBefore) await unmarkOwn(db, b.person);
    return Object.assign(holdingOfRow(target), who(target), { me: got.row.code });
  }
  /* A KEY THAT MAY LIST AND END ITS PERSON'S KEYS (keys/list, keys/end of another): bound through a person whose seat is proved and
     within its licence's window, and whose own proof is too. {person, licence} or null. */
  async function provedKey(db, lead, now) {
    const k = await db.prepare("SELECT b.person AS person, b.licence AS licence, b.proved_at AS proved_at, s.proved_at AS seat, "
      + "(SELECT seat_source FROM licences WHERE id = s.licence) AS source FROM bindings b JOIN seats s ON s.person = b.person "
      + "WHERE b.lead = ?1 AND b.person IS NOT NULL").bind(lead).first();
    return k && !keyLapsed(keyProof(k.seat, k.proved_at), k.source, now) ? k : null; /* plant:keys-proved-own */
  }
  /* A PERSON'S KEY BY THE HANDLE keys/list gives it: keyed under HASH_KEY over the person and the key, 32 hex. */
  const keyHandle = async (cfg, person, lead) => (await keyedHash(cfg.hmac, KEYED.keyOut, person + "\n" + lead)).slice(0, 32);
  /* ONE KEY OF THE PERSON ENDED, as bindPerson releases one past the cap (releasedStatements), in one batch. */
  async function endKey(db, person, licence, lead, now) {
    const tag = randomHex(16);
    await db.batch([db.prepare("INSERT INTO releases (licence, lead, at, token) SELECT licence, lead, ?2, ?3 || lead FROM bindings WHERE lead = ?1 AND person = ?4")
      .bind(lead, now, tag, person)].concat(releasedStatements(db, person, licence, now, tag), /* plant:keys-end-release */
      [db.prepare("DELETE FROM directory_cards WHERE lead = ?1 AND person = ?2").bind(lead, person)], /* plant:keys-end-cards */
      [db.prepare("DELETE FROM admin_proofs WHERE lead = ?1 AND person = ?2").bind(lead, person)])); /* plant:keys-end-proofs */
  }
  /* A SEATLESS ADMINISTRATOR'S KEY (seatlessAdmin): bound to nothing, its person's proof within PROOF_DAYS; {person} or null. */
  const proofKey = (db, lead, now) => db.prepare("SELECT person FROM admin_proofs WHERE lead = ?1 AND proved_at > ?2 AND NOT EXISTS (SELECT 1 FROM bindings WHERE lead = ?1) "
    + "LIMIT 1").bind(lead, now - PROOF_MS).first();
  /* A person's keys: each bound through them, each held by their administrator's proof alone while it stands, and each held by an administrator's card
     alone (directory_cards), newest seen first. */
  /* Each computer by its own key first; a leader's key only where no computer signed in stands under it, an earlier Studio's. */
  const keysOf = (db, person) => db.prepare("SELECT key AS lead, platform, proved_at, seen_at, NULL AS licence, 1 AS computer FROM computers WHERE person = ?1 AND ended_at = 0 AND proved_at > 0 UNION ALL "
    + "SELECT lead, platform, proved_at, seen_at, licence, 0 FROM bindings WHERE person = ?1 AND " + NO_COMPUTER("bindings.lead") + " AND NOT " + LEFT_STANDING("bindings") + " UNION ALL "
    + "SELECT lead, NULL, MAX(proved_at), MAX(proved_at), NULL, 0 FROM admin_proofs a WHERE person = ?1 AND proved_at > 0 AND NOT EXISTS (SELECT 1 FROM bindings WHERE lead = a.lead) "
    + "AND " + NO_COMPUTER("a.lead") + " GROUP BY lead UNION ALL SELECT lead, NULL, proved_at, proved_at, NULL, 0 FROM directory_cards d WHERE person = ?1 " /* plant:keys-cards */
    + "AND " + NO_COMPUTER("d.lead") + " AND NOT EXISTS (SELECT 1 FROM bindings WHERE lead = d.lead) AND NOT EXISTS (SELECT 1 FROM admin_proofs p WHERE p.lead = d.lead) "
    + "ORDER BY 4 DESC, 1").bind(person).all(); /* plant:keys-seatless */
  /* A STUDIO KEY'S PROOF (bindings.proved_at beside seats.proved_at): the older of the two, the key's own being when its person last proved
     themselves on that very key, 0 where a removal ended it. followSeat, seatLapsed and SQL's KEY_PROOF read a key's lapse and its renewal
     by it, PROOF_DAYS or, where the seats follow Entra, ENTRA_PROOF_DAYS, so a key unproved on itself stops working whatever its person
     does on other computers. */
  const keyProof = (seatProved, keyProved) => Math.min(seatProved, keyProved); /* plant:key-proof */
  const KEY_PROOF = (seat, key) => "MIN(" + seat + ".proved_at, " + key + ".proved_at)"; /* plant:key-proof-sql */
  const keyLapsed = (proved, source, now) => lapsed(proved, now) || (source === "entra" && now - proved >= ENTRA_PROOF_MS);
  /* Whether a key bound through a person holds a seat freed or lapsed, which followSeat answers "signin"; read only, for
     the grant fetch, which must give such a key nothing a check would not. */
  async function seatLapsed(db, lead, now) {
    const b = await db.prepare("SELECT person, proved_at FROM bindings WHERE lead = ?1").bind(lead).first();
    if (!b || !b.person) return false;
    const seat = await db.prepare("SELECT provider, org, proved_at, (SELECT seat_source FROM licences WHERE id = seats.licence) AS source FROM seats "
      + "WHERE person = ?1").bind(b.person).first();
    if (!seat) return false;
    const proof = keyProof(seat.proved_at, b.proved_at);
    if (lapsed(proof, now) || (seat.source === "entra" && now - proof >= ENTRA_PROOF_MS)) return true;
    /* A key an Entra tenant's person holds outside it on anything but their licence bought before the turn: followSeat asks it to sign in. */
    const row = await db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE id = (SELECT licence FROM bindings WHERE lead = ?1)").bind(lead).first();
    const pre = row && !row.refunded ? await outsideEntra(db, b.person, seat, row) : null;
    if (pre === false || (!!pre && pre.id !== row.id)) return true; /* plant:grant-entra-own */
    /* A seat that no longer holds (seatHolds), which the check answers as a released key's: the fetch gives it nothing a check would not. */
    return !(await db.prepare("SELECT 1 AS h FROM seats h JOIN licences l ON l.id = h.licence WHERE h.person = ?1 AND "
      + seatHolds("h", "?2", "?3", "?4", "?5")).bind(b.person, now, DAY, now - PROOF_MS, now - ENTRA_PROOF_MS).first()); /* plant:grant-holds */
  }
  /* WHAT AN ENTRA TENANT'S PERSON MAY HOLD OUTSIDE ITS LICENCE: `row` a licence not following
     Entra that a key of `person` is on, `seat` their lead seat ({provider, org}). Null where their organisation has no licence following Entra
     (or `row` follows it); else the licence of their own bought before the turn (ownBefore), which alone they may hold there, or false for none. */
  async function outsideEntra(db, person, seat, row) {
    if (!row || row.seat_source === "entra" || typeof seat.org !== "string" || seat.org.slice(0, PERSON.length) === PERSON) return null;
    const ent = await entraLicence(db, { provider: seat.provider, org: seat.org });
    if (!ent) return null;
    return (await ownBefore(db, person, ent, true)) || false;
  }
  const holdingOfRow = row => (row.trial_ends !== null && row.trial_ends !== undefined
    ? { kind: "trial", ends: row.trial_ends, row } : { kind: "licence", row });
  /* ASK THE OWNER: a person on a trial whose organisation holds a running paid licence that does not seat them is told so beside the
     trial, never in its place. */
  const askOwner = async (db, seat, row, now) => row.trial_ends !== null && row.trial_ends !== undefined && typeof seat.org === "string"
    && seat.org.slice(0, PERSON.length) !== PERSON && await orgHolds(db, seat.provider, seat.org, now); /* plant:ask-owner */
  /* What the owner of a paid licence is told of its switch. */
  const switchOf = (row, owner) => (owner && row && (row.trial_ends === null || row.trial_ends === undefined)
    ? { orgDesks: row.org_desks === 1 } : {});
  /* Whose figures a team leader on licence `row` sees, told to Studio beside its check, sign-in and renewal, and to no desk. */
  const statsOf = row => (row ? { statsPeople: row.stats_people === 1 } : {});
  /* What an ok answer for a key bound through a person adds: its seat's code, whether it owns the licence, a proof due, the ask. */
  const whoOf = h => (h.person ? Object.assign({ me: h.me, owner: h.owner }, h.due ? { proof: "due" } : {}, h.ask ? { ask: "owner" } : {},
    switchOf(h.row, h.owner), h.managed ? { managed: true } : {}, h.cause ? { cause: h.cause } : {}) : h.managed ? { managed: true } : {}); /* plant:who-managed */

  /* THE SEATS A GRANT CARRIES on a licence whose seats follow Entra (decision 49, option (b)): the reference its desks' certificates
     name, and the latest proof among the seats it holds, which the relay reads as evidence that the service and Microsoft were
     working and never lowers (relay/core.cjs seatGate, takeSeats). None on any other licence, so its grants are as before. */
  /* A key's mark: its licence, and `held` while that licence runs and the key is not released. */
  async function entraKeyOf(db, lead, now) {
    const m = await db.prepare("SELECT e.licence AS licence, e.released AS released, l.refunded AS refunded, l.paid_until AS paid FROM entra_keys e "
      + "JOIN licences l ON l.id = e.licence WHERE e.lead = ?1").bind(lead).first();
    if (!m) return null;
    return { licence: m.licence, held: m.released !== 1 && m.refunded === 0 && m.paid > now }; /* plant:entra-key-held */
  }
  /* The desk keys a lead freed on an ordinary licence whose certificate from before it could still be current, newest first, at most
     FREED_MAX, each {key, at}, `at` named as now where a clock ahead wrote it later; null where there are none (grantFor). */
  /* Rows whose own end has passed leave the list (finding 9); past FREED_MAX the rows ending soonest go first, a row of no known end read as
     ending a certificate's span after its freeing. `at` older than PROOF_MS goes whatever its end: an ordinary team's relay takes a
     certificate only until its own until (anySeat), and every certificate on the key was issued by `at`; the margin in `until` is a seat-gated team's. */
  const freedEnded = (db, row, now) => db.prepare("DELETE FROM freed_desks WHERE until > 0 AND until <= ?1 AND licence = ?2").bind(now, row.id).run();
  /* The ties whose admission and ask both went since the last read, stamped ended now, on licence `licence` or, null, on every licence. */
  const tiesEnded = (db, now, licence) => db.prepare("UPDATE team_ties SET ended = ?1 WHERE ended < 0 AND (?2 IS NULL OR licence = ?2)").bind(now, licence).run(); /* plant:tie-stamp */
  /* ONE LEAD'S FREED ROWS (?5, a standing lead's person; NULL reads every row): the teams a desk could knock on are its lead's, as doorsOf hands
     them, so a lead's grant, which each of its relay teams keeps, names the keys of persons ever tied to it (team_ties, which outlives the
     admission), its own person's, and for the owner those of persons no standing lead admitted; a row with no desk_keys row (a Studio
     key, or one whose person is gone) goes to every lead. Each lead's list is capped at FREED_MAX, as each relay team's is.
     A TIE THAT ENDED (team_ties.ended, ?6 the earliest end still read) counts for the longest an ordinary licence's certificate runs and the
     relay's margin (KEY_FREED_MS) after the end; -1 is an end its triggers marked, stamped now by freedLoose, seatsOf or the nightly purge.
     THE FREED LIST DOES NOT SEPARATE TEAMS: the relay takes any current certificate of its own licence, bound to no team (relay/core.cjs,
     seatCertWhy), so team separation rests on doorsOf. A desk holding X's door can use X's relay with a Y certificate for as long as it sits
     under Y, and for at most one certificate span after X's window ends and Y signs it out. The same holds on a licence whose seats follow
     Entra (FREED_MANAGED). */
  const TIE_LIVE = "(t.ended <= 0 OR t.ended > ?6)"; /* plant:tie-window */
  const LEAD_STANDS = lead => "(" + lead + " = l.owner OR EXISTS (SELECT 1 FROM lead_names n WHERE n.licence = l.id AND n.person = " + lead + "))";
  const FREED_TEAM = "?5 IS NULL OR NOT EXISTS (SELECT 1 FROM desk_keys k WHERE k.licence = freed_desks.licence AND k.desk_key = freed_desks.desk_key) "
    + "OR EXISTS (SELECT 1 FROM desk_keys k JOIN licences l ON l.id = k.licence WHERE k.licence = freed_desks.licence AND k.desk_key = freed_desks.desk_key AND (k.person = ?5 "
    + "OR EXISTS (SELECT 1 FROM team_ties t WHERE t.licence = k.licence AND t.person = k.person AND t.lead = ?5 AND " + TIE_LIVE + ") " /* plant:freed-team-tie */
    + "OR (l.owner = ?5 AND (l.org_desks = 1 OR NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = k.licence AND a.person = k.person AND " + LEAD_STANDS("a.lead") + ") " /* plant:freed-team-owner */
    + "OR EXISTS (SELECT 1 FROM team_ties t WHERE t.licence = k.licence AND t.person = k.person AND " + TIE_LIVE + " AND NOT " + LEAD_STANDS("t.lead") + ")))))"; /* plant:freed-team-owner-tie */
  /* A LEAD WHO STANDS WHERE THE SEATS FOLLOW ENTRA, over licences l: a seat there proved since `fresh`, the start of ENTRA_PROOF_DAYS, whose
     person's token carried Etiuda.Lead (leadsOn). Owning the licence does not count there, as no doorsOf clause reads it. */
  const ENTRA_STANDS = (lead, fresh) => "EXISTS (SELECT 1 FROM seats s WHERE s.person = " + lead + " AND s.licence = l.id "
    + "AND s.proved_at > " + fresh + " AND " + leadsOn("s.person", "s.licence") + ")"; /* plant:managed-freed-fresh */
  /* ONE LEAD'S FREED ROWS WHERE THE SEATS FOLLOW ENTRA (?5, a standing lead's person; NULL reads every row): a desk is handed the doors of the
     teams its person joined (admitted_by, written by a Join) and its own person's (doorsOf), so a lead's list names the keys of persons ever
     tied to it (team_ties, which every admission writes and which outlives it, ?6 the earliest end still read) and its own person's. A row
     whose person no standing lead admitted (?4 the start of ENTRA_PROOF_DAYS), or with no desk_keys row, goes to every lead. */
  const FREED_MANAGED = "?5 IS NULL OR NOT EXISTS (SELECT 1 FROM desk_keys k WHERE k.licence = freed_desks.licence AND k.desk_key = freed_desks.desk_key) "
    + "OR EXISTS (SELECT 1 FROM desk_keys k JOIN licences l ON l.id = k.licence WHERE k.licence = freed_desks.licence AND k.desk_key = freed_desks.desk_key AND (k.person = ?5 "
    + "OR EXISTS (SELECT 1 FROM team_ties t WHERE t.licence = k.licence AND t.person = k.person AND t.lead = ?5 AND " + TIE_LIVE + ") " /* plant:managed-freed-tie */
    + "OR NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = k.licence AND a.person = k.person AND " + ENTRA_STANDS("a.lead", "?4") + ")))"; /* plant:managed-freed-loose */
  /* A desk keeps its key across sign-outs and is named no more once seated on it again (freed-reseated), so a team's rows are bounded by its
     desks; a non-persistent desk that cannot open its kept key makes a new one, whose row ends a pooled certificate's day and grace after. */
  async function freedLoose(db, row, now, lead) {
    if (row.seat_source === "entra") return null;
    await freedEnded(db, row, now);
    await tiesEnded(db, now, row.id);
    /* A lead key bound with no person, or whose person no longer leads, hands no doors (doorsOf); its grant keeps the whole licence's list.
       A key rebound to another lead is read as that lead's, with the bound seatsOf states. */
    const by = lead ? await db.prepare("SELECT b.person AS person FROM bindings b JOIN licences l ON l.id = b.licence WHERE b.lead = ?1 AND b.licence = ?2 "
      + "AND b.person IS NOT NULL AND " + LEAD_STANDS("b.person")).bind(lead, row.id).first() : null;
    const got = await db.prepare("SELECT desk_key, MIN(at, ?3) AS at FROM (SELECT * FROM freed_desks WHERE licence = ?1 AND (" + FREED_TEAM + ")) "
      + "WHERE licence = ?1 AND at > ?4 ORDER BY CASE WHEN until > 0 THEN until ELSE at + "
      + KEY_FREED_MS + " END DESC, at DESC, desk_key LIMIT ?2")
      .bind(row.id, FREED_MAX, now, now - PROOF_MS, by ? by.person : null, now - KEY_FREED_MS).all(); /* plant:freed-loose-span */
    /* Chosen by end, listed newest freed first, as the relay takes a list (freedShaped). */
    return got.results.length ? got.results.map(r => ({ key: r.desk_key, at: r.at })).sort((p, q) => q.at - p.at || (p.key < q.key ? -1 : p.key > q.key ? 1 : 0)) : null;
  }
  async function seatsOf(db, cfg, row, now, lead) {
    if (!db || !row || row.seat_source !== "entra") return undefined; /* plant:seats-entra */
    const got = await db.prepare("SELECT MAX(proved_at) AS live FROM seats WHERE licence = ?1 AND proved_at > 0 AND proved_at <= ?2")
      .bind(row.id, now).first(); /* plant:seats-live */
    const out = { licence: await refOf(cfg, row.id), live: got && Number.isSafeInteger(got.live) ? got.live : 0 };
    /* (d): the desks freed on it within the span that could knock on lead key `lead`'s teams (FREED_MANAGED), the older rows going first,
       each with the instant it was freed, so the relay refuses only a certificate issued before it (a desk its person comes back to opens).
       An instant past now, from a clock ahead, is named as now, since the relay refuses an entry freed after the grant's issue. */
    await db.prepare("DELETE FROM freed_desks WHERE at <= ?1 AND licence = ?2").bind(now - FREED_SPAN_MS, row.id).run(); /* plant:freed-span */
    await freedEnded(db, row, now);
    await tiesEnded(db, now, row.id);
    /* A lead key bound with no person, or whose person holds no standing Lead seat there, hands no doors; its grant keeps the whole list.
       A KEY REBOUND TO ANOTHER LEAD IS READ AS THAT LEAD'S: where X's key, whose team enrolled P, is signed in on by Y while X still stands on
       another key, the key's list follows Y and drops P, so a freed P's desk still holding X's door can use that relay team until its last
       certificate ends: ENTRA_PROOF_MS and FREED_MARGIN_MS here, KEY_FREED_MS in freedLoose, whose lookup reads the binding the same way. */
    const by = lead ? await db.prepare("SELECT b.person AS person FROM bindings b JOIN licences l ON l.id = b.licence WHERE b.lead = ?1 AND b.licence = ?2 "
      + "AND b.person IS NOT NULL AND " + ENTRA_STANDS("b.person", "?3")).bind(lead, row.id, now - ENTRA_PROOF_MS).first() : null; /* plant:managed-freed-by */
    /* Past FREED_MAX the rows ending soonest go, a row of no known end read as ending with the span; listed newest freed first. Each lead's
       list is capped at FREED_MAX, as each relay team's is, so no other team's rows push a team's own out. */
    const freed = await db.prepare("SELECT desk_key, MIN(at, ?3) AS at FROM freed_desks WHERE licence = ?1 AND (" + FREED_MANAGED + ") ORDER BY CASE WHEN until > 0 THEN until ELSE at + "
      + FREED_SPAN_MS + " END DESC, at DESC, desk_key LIMIT ?2")
      .bind(row.id, FREED_MAX, now, now - ENTRA_PROOF_MS, by ? by.person : null, now - KEY_FREED_MS).all(); /* plant:managed-freed-scope */
    if (freed.results.length) out.freed = freed.results.map(r => ({ key: r.desk_key, at: r.at })).sort((p, q) => q.at - p.at || (p.key < q.key ? -1 : p.key > q.key ? 1 : 0)); /* plant:freed-read */
    return out;
  }

  /* What a sign-in answers once seated: a paid licence with a grant while paid, or a trial's licence and grant, with the
     seat's code and whether this person owns the licence, and the trials of the person the key is bound through (trialsOfKey).
     PAST A PAID LICENCE'S END (licenceFor's paidUntil, which holds the days of grace) no licence and no grant: `ended` says why, as a
     refunded licence's check does, by its own word (PAID_ENDED), so a Studio tells the two apart. The seat, the binding and everything
     else the answer carries stay as they were, so the quiet check goes on and a payment after it brings the file back at the next one. */
  /* Whether `person` owns or co-administers a paid licence, running and not refunded, on which the gate's proof arm would admit them. */
  const administersAny = async (db, person, now) => !!(await db.prepare("SELECT 1 AS a FROM licences l WHERE l.seat_source = 'admit' AND l.refunded = 0 "
    + "AND l.trial_ends IS NULL AND l.paid_until > ?2 AND (l.owner = ?1 OR EXISTS (SELECT 1 FROM co_admins a WHERE a.licence = l.id AND a.person = ?1 "
    + "AND a.became_at IS NOT NULL)) LIMIT 1").bind(person, now).first());
  /* A SEATLESS ADMINISTRATOR'S SIGN-IN: the token spent with the person's row, their administrator's proof written for this key, a transfer
     to them completed, and 200 with no licence and no grant. The key is bound to nothing, or to a licence that seats them no more, so nothing
     a seat gates opens for it. */
  async function seatlessAdmin(c, b, s, j, tokenHash) {
    const spend = await tokenSpend(c.cfg, tokenHash, j.exp);
    const terms = await termStatements(c.db, s, unspent(spend));
    const res = await c.db.batch([personRow(c.db, s, c.now, spend.digest)]
      .concat(s.keep ? [statementOf(c.db, q => identStatement(q, s, c.now, unspent(spend)(q)))] : [])
      .concat(terms)
      .concat(adminProofs(s.person, b.lead, c.now, unspent(spend)).map(x => statementOf(c.db, x))) /* plant:seatless-proof */
      /* The gate reads the older of that proof and the key's own, so a key still bound to a licence they left is proved with it, by the sign-in on it.
         It opens nothing there: a seat's own proof, and the licence's own end, are read beside it. */
      .concat([statementOf(c.db, q => "UPDATE bindings SET proved_at = " + q(c.now) + " WHERE lead = " + q(b.lead) + " AND person = " + q(s.person) + " AND " + unspent(spend)(q))]) /* plant:seatless-key-proof */
      .concat(computerProof(c, s.person, b.lead, true, b.platform, spend))
      .concat([c.db.prepare("INSERT INTO seen (digest, until) VALUES (?1, ?2) ON CONFLICT (digest) DO NOTHING").bind(spend.digest, spend.until)]));
    if (res[res.length - 1].meta.changes !== 1) return badToken();
    await ownerMoved(c, s.person);
    /* Signed out everywhere since the token was spent, they sign in afresh. */
    if (!await computerStands(c, s.person, b.lead, true)
      || !await c.db.prepare("SELECT 1 AS p FROM admin_proofs WHERE lead = ?1 AND person = ?2 AND proved_at > 0 LIMIT 1").bind(b.lead, s.person).first() /* plant:seatless-ended */) return signinAgain();
    const me = await c.db.prepare("SELECT code FROM persons WHERE person = ?1").bind(s.person).first();
    return answer(200, Object.assign({ ok: true, licence: null, grant: null, me: me.code, owner: false }, await buyerOf(c.db, c.env, s.person, c.now), await administersOf(c.cfg, c.db, b.lead, c.now, s.person)));
  }
  /* THE COMPUTER OF A PERSON WITH NO SEAT, an administrator's: kept by a sign-in in the browser (`fresh`), and proved by any later token of that same
     person's, as statements for the batch that spends it. */
  const SPENT_NOT = n => "NOT EXISTS (SELECT 1 FROM seen WHERE digest = ?" + n + ")";
  const computerProof = (c, person, lead, fresh, platform, spend) => (!c.own || !c.own.computer ? []
    : [fresh ? computerSigned(c.db, c.own.computer, person, lead, c.now, PLATFORMS.includes(platform) ? platform : null, SPENT_NOT(6), spend.digest)
      : c.db.prepare("UPDATE computers SET proved_at = ?1, seen_at = ?1 WHERE key = ?2 AND person = ?3 AND lead = ?4 AND ended_at = 0 AND proved_at > 0 AND " + SPENT_NOT(5))
        .bind(c.now, c.own.computer, person, lead, spend.digest)]);
  const COMPUTER_STANDS = (key, person, lead) => "EXISTS (SELECT 1 FROM computers cs WHERE cs.key = " + key + " AND cs.person = " + person + " AND cs.lead = " + lead + " AND cs.ended_at = 0 AND cs.proved_at > 0)";
  /* ...and, once it has run, whether that computer stands: false where it was ended or signed out, true where the request names none. */
  async function computerStands(c, person, lead, fresh) {
    const own = c.own;
    if (!own || !own.computer) return true;
    if (!(await c.db.prepare("SELECT " + COMPUTER_STANDS("?1", "?2", "?3") + " AS s").bind(own.computer, person, lead).first()).s) return false;
    if (fresh && own.row && own.row.lead !== lead) await leadGone(c.db, own.row.person, own.row.lead, c.now);
    return true;
  }
  /* WHAT THE KEY'S PERSON ADMINISTERS, for Studio's licence chooser: each paid licence, not refunded, they own or co-administer, or whose
     seats follow Entra where they hold a seat and the directory's administrator role, by its public reference, its organisation's name (null
     where it holds none), the role and its seats held and in force. Answered only where there is one. */
  async function administersOf(cfg, db, lead, now, person) {
    const k = person ? { person } : await db.prepare("SELECT person FROM bindings WHERE lead = ?1 AND person IS NOT NULL UNION SELECT person FROM admin_proofs "
      + "WHERE lead = ?1 AND NOT EXISTS (SELECT 1 FROM bindings WHERE lead = ?1) LIMIT 1").bind(lead).first();
    if (!k) return {};
    const rows = (await db.prepare("SELECT " + LICENCE_COLUMNS.split(", ").map(x => "l." + x).join(", ") + ", CASE WHEN l.seat_source = 'entra' THEN 'directory' "
      + "WHEN l.owner = ?1 THEN 'owner' ELSE 'coadmin' END AS role FROM licences l WHERE l.refunded = 0 AND l.trial_ends IS NULL AND ((l.seat_source = 'admit' "
      + "AND (l.owner = ?1 OR EXISTS (SELECT 1 FROM co_admins a WHERE a.licence = l.id AND a.person = ?1 AND a.became_at IS NOT NULL))) OR (l.seat_source = 'entra' "
      + "AND EXISTS (SELECT 1 FROM seats s WHERE s.licence = l.id AND s.person = ?1) AND EXISTS (SELECT 1 FROM persons p WHERE p.person = ?1 AND (p.roles & "
      + ROLE_BITS.admin + ") <> 0))) ORDER BY l.id LIMIT 20").bind(k.person).all()).results; /* plant:administers-rows */
    const out = [];
    for (const r of rows) {
      const n = await seatCounts(db, r, now);
      out.push({ licence: await refOf(cfg, r.id), name: r.org === TRIAL_ORG ? null : r.org, role: r.role, held: n.held, of: n.of });
    }
    return Object.assign(out.length ? { administers: out } : {}, await toldOf(cfg, db, k.person));
  }
  /* WHAT CAME OF A REQUEST FOR A LICENCE'S OWNERSHIP, told to `person` alone until they close it (owner_notes, every kind but 'take'; lapse/dismiss): each
     names the licence and its organisation, since the person need not administer it any more, and `pays` where the subscription is still theirs. Beside a
     refused sign-in (`refused`), which binds no key, each line's handle is kept with it, so the Studio told it can still close it. */
  async function toldOf(cfg, db, person, refused) {
    const told = [];
    for (const r of (await db.prepare("SELECT n.id AS id, n.licence AS licence, n.kind AS kind, n.at AS at, l.org AS org, p.name AS name, p.address AS address, "
      + "n.kind = 'passed' AND EXISTS (SELECT 1 FROM pay_subs s WHERE s.licence = n.licence AND s.person = n.person AND " + payingWhere("s") + ") AS pays "
      + "FROM owner_notes n JOIN licences l ON l.id = n.licence LEFT JOIN persons p ON p.person = n.taker WHERE n.person = ?1 AND n.kind <> 'take' ORDER BY n.at, n.id LIMIT 20").bind(person).all()).results) {
      const note = await handleOf(cfg, "note", r.licence, String(r.id));
      if (refused) await db.prepare("UPDATE owner_notes SET handle = ?2 WHERE id = ?1").bind(r.id, note).run(); /* plant:told-refused */
      told.push(Object.assign({ note, licence: await refOf(cfg, r.licence), org: r.org === TRIAL_ORG ? null : r.org, kind: r.kind,
        name: typeof r.name === "string" ? r.name : null, address: typeof r.address === "string" ? r.address : null, at: dayOf(r.at) }, r.pays ? { pays: true } : {}));
    }
    return told.length ? { told } : {};
  }
  /* THE DAYS A PAID LICENCE IS PAID TO AND HAS NEWER VERSIONS TO (paidDayOf), beside its end wherever a program is told that, unsigned and for
     words alone; {} for a trial, which has one day. */
  const paidDays = row => (row.trial_ends !== null && row.trial_ends !== undefined ? {} : { paidDay: paidDayOf(row.paid_until), updatesDay: paidDayOf(Date.parse(row.updates_until)) });
  async function signedIn(cfg, row, lead, now, who0, db, env) {
    const who = Object.assign({ ref: await refOf(cfg, row.id) }, who0, switchOf(row, who0.owner), await trialsOfKey(db, lead)); /* plant:studio-trials */
    Object.assign(who, statsOf(row)); /* plant:stats-signin */
    Object.assign(who, await administersOf(cfg, db, lead, now)); /* plant:administers-signin */
    Object.assign(who, await buyerOfKey(db, env, lead, now)); /* plant:studio-buyer */
    Object.assign(who, await leftOfKey(db, cfg, lead, now)); /* plant:studio-left */
    if (row.trial_ends !== null && row.trial_ends !== undefined) {
      const ends = row.trial_ends;
      return answer(200, Object.assign({ ok: true, licence: await trialLicenceFor(cfg, ends, now), trial: { ends },
        grant: ends > now ? await grantFor(cfg, lead, false, ends, now, row, db) : null }, who)); /* plant:trial-signin-row */
    }
    if (!(row.paid_until > now)) return answer(200, Object.assign({ ok: true, licence: null, grant: null, ended: PAID_ENDED }, who)); /* plant:paid-end-signin */
    return answer(200, Object.assign({ ok: true, licence: await licenceFor(cfg, row, now, db),
      grant: row.paid_until > now ? await grantFor(cfg, lead, true, row.paid_until, now, row, db) : null }, paidDays(row), who));
  }

  /* A LICENCE'S PUBLIC REFERENCE: 32 hex of its id's keyed hash, handed to its leads and named by each seat certificate, so a
     lead's Studio knows a certificate is for its own licence and nobody learns the id or counts licences by it. */
  const refOf = async (cfg, id) => (await keyedHash(cfg.hmac, KEYED.ref, String(id))).slice(0, 32); /* plant:ref-keyed */
  /* The person's store mark (64 hex) for seat code `code`: what the relay binds a store to, so it never holds the code. */
  const storeMarkOf = (cfg, code) => keyedHash(cfg.hmac, KEYED.storeMark, String(code));
  /* The person's seat mark (64 hex) on licence row `id` for code `code`: what a seat certificate names, so no certificate carries the code,
     and per licence, so it links no more than the certificate's `person` does. */
  const seatMarkOf = (cfg, id, code) => keyedHash(cfg.hmac, KEYED.seatMark, String(id) + "\n" + String(code));
  /* A person as one licence's leads know them: a keyed pseudonym of the licence and the person, never the same on two licences. */
  const personOutOf = (cfg, id, person) => keyedHash(cfg.hmac, KEYED.personOut, id + "\n" + person);
  /* A machine mark as desk_keys keeps and matches it: made from the computer's operating system identifier, hashed one way on the
     computer with the person's sign-in account, and hashed again on the service with a secret only the service holds, per licence
     and person; not the identifier, and not comparable across licences or accounts. */
  const deskMarkFor = (cfg, licence, person, mark) => keyedHash(cfg.hmac, KEYED.mark, licence + "\n" + person + "\n" + mark); /* plant:mark-rekey */
  /* AN ADDRESS AS AN INVITATION OR A NAMING KEEPS IT (board 1017's rule 5): HMAC under HASH_KEY of the service's one fold of it (keyOfAddress),
     so a sign-in's own address is matched against it and nothing kept reads back as an address; null for none. Its HANDLE on licence `id`,
     32 hex of a keyed hash of the kind ("desk" an invitation, "lead" a naming), the licence and that hash: what a lead's Studio is answered
     in the address's place, keeping beside it what it typed (the word: "the owner's own Studio remembering what it typed for its
     list"), and never the same for one address on two licences. */
  const addressKeyed = (cfg, v) => (typeof v === "string" && v ? keyedHash(cfg.hmac, KEYED.address, keyOfAddress(v)) : Promise.resolve(null)); /* plant:address-keyed */
  const handleOf = async (cfg, kind, id, hash) => (await keyedHash(cfg.hmac, KEYED.inviteOut, kind + "\n" + id + "\n" + hash)).slice(0, 32);

  /* A DESK'S SEAT CERTIFICATE (the interface of 2026-11-12): what a lead's Studio checks under the delegation, naming no token,
     name or address. Its end is the earliest of PROOF_DAYS ahead, the licence's paid date and a trial's end; a pooled desk's, one day
     ahead (section 12), since it renews at every logon and a place taken over must stop within the day.
     `pooled` true also marks the certificate, signed, for the relay's grace (cert.pooled). `lead` true marks the certificate of a
     Studio whose person holds the team leader role, signed (cert.lead), the one the relay takes where it asks a lead's; a desk's
     and a store's never carry it. */
  async function certificateFor(cfg, row, desk, person, code, now, pooled, lead) {
    const end = row.trial_ends !== null && row.trial_ends !== undefined ? row.trial_ends : row.paid_until;
    const span = pooled === true ? POOLED_CERT_MS : PROOF_MS; /* plant:pooled-span */
    const cert = { kind: CERT_KIND, format: CERT_FORMAT, licence: await refOf(cfg, row.id), desk,
      person: await personOutOf(cfg, row.id, person), mark: await seatMarkOf(cfg, row.id, code), issued: now, until: Math.min(now + span, end), /* plant:cert-until */
      via: cfg.delegation, sig: { alg: LICENCE_SIG_ALG, keyId: cfg.delegation.key.id } };
    /* A desk's own trial admits its owner alone, so its desk is told it works without a team. */
    if (isDeskTrial(row)) cert.deskOnly = true; /* plant:cert-desk-only */
    if (pooled === true) cert.pooled = true; /* plant:cert-pooled */
    if (row.seat_source === "entra") cert.until = Math.min(cert.until, now + ENTRA_PROOF_MS); /* plant:entra-cert-until */
    if (lead === true) cert.lead = true; /* plant:cert-lead */
    cert.sig.value = await signHex(cfg, Q.seatCertBytes(cert));
    return cert;
  }

  /* WHAT A SEAT IS AND WHEN EACH TRIAL ENDS, for the words a desk and Studio show (design note B-0, point 3): unsigned facts beside the
     answer, never in a certificate, read by no gate. seatOf: `on` the desk's own trial ("trial"), the person's own Studio trial
     ("studio-trial"), a licence they own ("own"), one that admitted them by name ("team", `lead` the name kept of the lead who admitted
     them, where one is kept) or their organisation's ("org"); `ends` the licence's end as kept here, a trial's end or the paid one, and beside a paid one `paidDay`. */
  async function seatOf(db, row, person) {
    const trial = row.trial_ends !== null && row.trial_ends !== undefined, ends = trial ? row.trial_ends : row.paid_until;
    if (isDeskTrial(row)) return { on: "trial", ends }; /* plant:seat-trial */
    if (row.seat_source === "entra") return { on: "org", ends }; /* plant:seat-entra */
    if (row.owner === person) return { on: trial ? "studio-trial" : "own", ends }; /* plant:seat-own */
    if (!(await db.prepare("SELECT 1 AS n FROM admits WHERE licence = ?1 AND org = ?2").bind(row.id, PERSON + person).first())) return { on: "org", ends }; /* plant:seat-named */
    /* The lead: of those who admitted them, one who still leads it (TEAM_LEADS), one who placed them on a team, then the first by key. */
    const lead = await db.prepare("SELECT p.name AS name FROM admitted_by a JOIN licences l ON l.id = a.licence LEFT JOIN persons p ON p.person = a.lead "
      + "WHERE a.licence = ?1 AND a.person = ?2 ORDER BY (a.lead = l.owner OR EXISTS (SELECT 1 FROM lead_names n WHERE n.licence = a.licence AND n.person = a.lead)) DESC, "
      + "(a.team IS NOT NULL) DESC, a.lead LIMIT 1").bind(row.id, person).first();
    return lead && typeof lead.name === "string" ? { on: "team", ends, lead: lead.name } : { on: "team", ends }; /* plant:seat-lead */
  }
  /* THE PERSON'S COMPUTERS ON A LICENCE, for the desk's Account (unsigned, beside the answer, read by no gate): the places takeSeat's
     deskRoom counts, each ordinary desk seen within the licence's grace one place and all their pooled desks together one, of
     DESKS_PER_PERSON. */
  async function computersOf(db, licence, person, now) {
    const r = await db.prepare("SELECT COALESCE(SUM(pooled = 0), 0) AS ordinary, COALESCE(MAX(pooled), 0) AS pool FROM desk_keys WHERE licence = ?1 AND person = ?2 "
      + "AND seen_at > ?3 - (SELECT grace_days FROM licences WHERE id = ?1) * ?4").bind(licence, person, now, DAY).first(); /* plant:computers-grace */
    return { held: Number(r && r.ordinary) + (r && Number(r.pool) > 0 ? 1 : 0), of: DESKS_PER_PERSON }; /* plant:computers-pool */
  }
  /* What a Studio key's answer adds of trialsOf: {trials} for the person the key is bound through by sign-in, else nothing. */
  const trialsOfKey = async (db, lead) => {
    const b = db ? await db.prepare("SELECT person FROM bindings WHERE lead = ?1").bind(lead).first() : null;
    const trials = b && b.person ? await trialsOf(db, b.person) : undefined;
    return trials ? { trials } : {};
  };
  /* WHAT A BUYER'S OWN PROGRAMS ARE TOLD OF THEIR PAYMENTS (board 1020; pay.mjs buyerFacts): "pays" where a subscription they pay holds a
     licence, with the provider's portal where more seats are bought, and "held" for a payment held naming them or a checkout not yet
     paid; nothing where neither. Beside every sign-in answer for a person, Studio's and the desk's (signin/desk writes them as literal keys,
     pays and held, so the record the engine reads, s110, can read each answer), and Studio's quiet check. */
  const buyerOf = (db, env, person, now) => buyerFacts(db, person, now, { stripe: stripePortal(env) });
  /* WHERE THE PERSON'S SEAT LEFT ANOTHER OWNER'S LICENCE FOR ONE THEY BOUGHT (departures, attach.mjs step 4): {left: [{licence, team, why, at}]}
     beside the desk's certified answer and Studio's sign-in and check, the licence by its public reference and the team their admission there
     named, or null; within LEFT_SHOWN_DAYS and while they hold no seat there again; nothing where none. */
  const leftOf = async (db, cfg, person, now) => {
    const rows = (await db.prepare("SELECT d.licence AS licence, d.why AS why, d.at AS at, (SELECT x.team FROM admitted_by x WHERE x.licence = d.licence "
      + "AND x.person = d.person AND x.team IS NOT NULL ORDER BY x.lead LIMIT 1) AS team FROM departures d WHERE d.why = 'own-licence' AND d.person = ?1 AND d.at > ?2 " /* plant:left-window */
      + "AND NOT EXISTS (SELECT 1 FROM seats s WHERE s.person = d.person AND s.licence = d.licence) ORDER BY d.at DESC, d.licence LIMIT ?3") /* plant:left-back */
      .bind(person, now - LEFT_SHOWN_DAYS * DAY, LEFT_MAX).all()).results;
    const left = [];
    for (const r of rows) left.push({ licence: await refOf(cfg, r.licence), team: r.team, why: r.why, at: r.at });
    /* A TRIAL'S PERSON LEFT WITHOUT A SEAT (departures 'no-seat', attach.mjs step 5): the trial by its reference and the team their admission on
       the paid licence names, while they hold no seat there, within LEFT_SHOWN_DAYS. */
    const short = (await db.prepare("SELECT d.licence AS licence, d.at AS at, (SELECT x.team FROM admitted_by x WHERE x.licence = d.to_licence AND x.person = d.person "
      + "AND x.team IS NOT NULL ORDER BY x.lead LIMIT 1) AS team FROM departures d WHERE d.why = 'no-seat' AND d.person = ?1 AND d.at > ?2 "
      + "AND NOT EXISTS (SELECT 1 FROM seats s WHERE s.person = d.person AND s.licence = d.to_licence) ORDER BY d.at DESC, d.licence LIMIT ?3") /* plant:left-no-seat */
      .bind(person, now - LEFT_SHOWN_DAYS * DAY, LEFT_MAX).all()).results;
    for (const r of short) left.push({ licence: await refOf(cfg, r.licence), team: r.team, why: "no-seat", at: r.at });
    return left.length ? { left: left.slice(0, LEFT_MAX) } : {};
  };
  /* WHETHER PERSON P WAITS ON LICENCE L FOR WANT OF A SEAT AFTER A TRIAL THEY WERE ON (departures 'no-seat'): their sign-in there is refused, or
     waits, as "trial-full", so the desk and Studio say why. */
  const trialFull = async (db, P, L, now) => !!(await db.prepare("SELECT 1 AS f FROM departures WHERE why = 'no-seat' AND person = ?1 AND to_licence = ?2 AND at > ?3")
    .bind(P, L, now - LEFT_SHOWN_DAYS * DAY).first()); /* plant:trial-full */
  const leftOfKey = async (db, cfg, lead, now) => {
    const b = db ? await db.prepare("SELECT person FROM bindings WHERE lead = ?1").bind(lead).first() : null;
    return b && b.person ? leftOf(db, cfg, b.person, now) : {};
  };
  /* Of a key bound through its person, or held by their administrator's proof alone: a payer may have no seat. */
  const buyerOfKey = async (db, env, lead, now) => {
    const b = db ? await db.prepare("SELECT person FROM bindings WHERE lead = ?1 UNION ALL SELECT person FROM admin_proofs WHERE lead = ?1 AND NOT EXISTS (SELECT 1 FROM bindings WHERE lead = ?1) LIMIT 1").bind(lead).first() : null;
    return b && b.person ? buyerOf(db, env, b.person, now) : {};
  };
  /* trialsOf: the end of each trial the person has had, running or ended ({desk, studio}, either absent where never had), read by unit, so
     a trial stays had after its owner's erasure; undefined where neither. */
  async function trialsOf(db, person) {
    const r = await db.prepare("SELECT (SELECT MAX(trial_ends) FROM licences WHERE trial_unit = ?1) AS desk, " /* plant:trials-desk */
      + "(SELECT MAX(trial_ends) FROM licences WHERE trial_unit = ?2) AS studio").bind(DESK_TRIAL + person, PERSON + person).first(); /* plant:trials-studio */
    if (!r || (r.desk === null && r.studio === null)) return undefined;
    return Object.assign({}, r.desk !== null ? { desk: r.desk } : {}, r.studio !== null ? { studio: r.studio } : {});
  }

  /* THE STORE CERTIFICATE (a person's store): the desk key and the person's code, for a day, in the pinned relay's form and judged by its
     storeCertWhy before it leaves; null where the pin has no such form. */
  const STORE_CERT_MS = DAY;
  /* How recently the asking desk must have been seated by its own sign-in: it asks right after each renewal. */
  const STORE_PROOF_MS = HOUR;
  const storeForms = () => typeof rules.storeCertBytes === "function" && typeof rules.storeCertWhy === "function"
    && typeof rules.noticeBytes === "function" && typeof rules.noticeWhy === "function";
  async function storeCertFor(cfg, desk, code, now) {
    if (!storeForms()) return null;
    const until = Math.min(now + STORE_CERT_MS, cfg.delegation.until); /* plant:store-cert-day */
    if (!(until > now)) return null;
    const cert = { kind: "etiuda-store-certificate", format: 1, desk, mark: await storeMarkOf(cfg, code), issued: now, until, via: cfg.delegation,
      sig: { alg: LICENCE_SIG_ALG, keyId: cfg.delegation.key.id } };
    cert.sig.value = await signHex(cfg, rules.storeCertBytes(cert));
    const why = rules.storeCertWhy(cert, desk, now, roots);
    if (why !== null) throw new Error("a store certificate the relay would refuse: " + why);
    return cert;
  }
  /* A store's row as store/grant and store/studio keep it: written where there is none, trial_only where its maker's seat is a trial's; and one
     the count ended is live again for the very person, S and licence it was made with, whose seat the route has just read. */
  const STORE_KEPT = "INSERT INTO stores (rt, person, code, lead, licence, made_at, trial_only, kind) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8) ON CONFLICT (rt) DO UPDATE SET "
    + "ended_at = 0, unseated_at = 0 WHERE stores.unseated_at > 0 AND stores.person = excluded.person AND stores.lead = excluded.lead AND stores.licence IS excluded.licence AND stores.kind = excluded.kind"; /* plant:store-grant-again */
  /* WHO A STORE IS ASKED FOR, one judgement for every route that asks: {person, code, id, paid_until, trial_ends}, id the licence their seat is on,
     or null. `desk` a desk's own sign-in within the hour, `place` ({person, id}) a desk holding its place, and `studio` the signing key of a
     Studio whose person holds their seat. */
  const storeSeat = {
    async desk(c, b) {
      /* This very desk, seated by a sign-in of its own (desk_keys, which every seated signin/desk stamps and a sign-out, a freed seat or a
         withdrawal zeroes), on its person's desk seat proved within PROOF_DAYS on a running licence: a computer whose sign-in ended at the
         provider, or whose seat was freed, is handed no store certificate after its last, which runs a day. */
      let fresh = 0;
      fresh = c.now - STORE_PROOF_MS; /* plant:store-grant-fresh */
      return c.db.prepare("SELECT d.person AS person, p.code AS code, l.id AS id, l.paid_until AS paid_until, l.trial_ends AS trial_ends "
        + "FROM desk_keys d JOIN persons p ON p.person = d.person JOIN licences l ON l.id = d.licence "
        + "JOIN seats s ON s.person = d.person AND s.licence = d.licence "
        + "WHERE d.desk_key = ?1 AND d.seen_at > ?2 AND s.proved_at > ?3 AND l.refunded = 0 AND (l.paid_until > ?4 OR l.trial_ends > ?4) "
        /* Only the account signed in on this desk last (the cold review's finding 5): another's sign-in since, seated or not, ends the grants
           of the one before, so a shared desk never acts for the previous person. */
        + "AND d.person = (SELECT pd.person FROM person_desks pd WHERE pd.desk_key = ?1 AND pd.signed_at > 0 ORDER BY pd.signed_at DESC LIMIT 1) " /* plant:store-grant-last-signer */
        + "ORDER BY d.seen_at DESC, (l.trial_ends IS NULL) DESC, l.paid_until DESC LIMIT 1").bind(b.desk, fresh, c.now - PROOF_MS, c.now).first();
    },
    async place(c, b) {
      /* A DESK HOLDING ITS PLACE NOW: its place on a licence (desk_keys), which a sign-out,
         a freed seat, a withdrawal, an Entra removal and a pooled desk's place taken over each zero, seen within that licence's grace, as
         store/grant's desk must be; not a desk merely ever signed in (person_desks), which none of those touch but the sign-out. The store
         ended is still only that desk's person's own. */
      return c.db.prepare("SELECT d.person AS person, d.licence AS id FROM desk_keys d JOIN licences l ON l.id = d.licence WHERE d.desk_key = ?1 "
        + "AND d.seen_at > ?2 - l.grace_days * ?3 ORDER BY d.seen_at DESC LIMIT 1").bind(b.desk, c.now, DAY).first(); /* plant:store-end-placed */
    },
    async studio(c, b) {
      const bound = await c.db.prepare("SELECT person FROM bindings WHERE lead = ?1").bind(b.lead).first();
      const seat = bound && bound.person ? await c.db.prepare("SELECT s.licence AS licence, s.proved_at AS proved_at, p.code AS code FROM seats s JOIN persons p ON p.person = s.person "
        + "WHERE s.person = ?1").bind(bound.person).first() : null; /* plant:store-studio-any-seat */
      let seated = false;
      seated = !!seat && !lapsed(seat.proved_at, c.now) && !(await seatLapsed(c.db, b.lead, c.now)); /* plant:store-studio-seat */
      if (!seated) return null;
      const row = await c.db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE id = ?1").bind(seat.licence).first();
      const trial = !!row && row.trial_ends !== null && row.trial_ends !== undefined;
      if (!row || row.refunded || !(trial ? row.trial_ends > c.now : row.paid_until > c.now)) return null;
      return { person: bound.person, code: seat.code, id: row.id, paid_until: row.paid_until, trial_ends: row.trial_ends };
    },
  };
  /* THE STORE-END NOTICE, posted to the relay's notice route at once: true where the relay took it, or holds no such store any more. */
  async function postStoreEnd(cfg, env, row, now) {
    const n = { kind: "etiuda-service-notice", format: 1, what: "store-end", rt: row.rt, mark: await storeMarkOf(cfg, row.code), issued: now, via: cfg.delegation,
      sig: { alg: GRANT_SIG_ALG, keyId: cfg.delegation.key.id, value: "" } };
    n.sig.value = await signHex(cfg, rules.noticeBytes(n));
    if (rules.noticeWhy(n, row.rt, now, roots) !== null) return false;
    try {
      const res = await fetchOut(relayOf(env) + "/t/" + row.rt + "/notice", { method: "POST", redirect: "manual",
        headers: { "content-type": "application/json" }, body: JSON.stringify({ notice: n }) });
      const body = await res.json().catch(() => null);
      return res.status === 200 || (res.status === 403 && !!body && body.error === "not-enrolled"); /* plant:store-end-taken */
    } catch { return false; }
  }
  /* Every open store matching `where` (over the stores table, its values ?1 on) is ended by its person, so no seat brings it back, and
     the kept keys that name it end in the same act, as store/keys ends them: marked so, then posted; a row the relay took goes. */
  async function endStores(db, cfg, env, where, values, now) {
    if (!storeForms()) return 0;
    const at = "?" + (values.length + 1), these = STORE_OPEN + " AND " + where;
    const [, rows] = await db.batch([
      db.prepare("UPDATE store_keys SET rev = rev + 1, sealed = '', sealed_by = 0, at = " + at + ", ended_at = " + at + " WHERE ended_at = 0 AND (person, kind, rt) IN (SELECT person, kind, rt FROM stores WHERE " + these + ")").bind(...values, now),
      db.prepare("UPDATE stores SET ended_at = " + at + ", unseated_at = 0 WHERE " + these + " RETURNING rt, code").bind(...values, now),
    ]);
    await postEnded(db, cfg, env, rows.results, now);
    return rows.results.length;
  }
  /* Where a team leader's keys were handed out, newest first: the computer by the handle keys/list gives it, and when. */
  async function handedOf(c, person) {
    const rows = (await c.db.prepare("SELECT computer, at FROM store_key_uses WHERE person = ?1 ORDER BY at DESC, rowid DESC LIMIT ?2").bind(person, HANDED_MAX).all()).results;
    const list = [];
    for (const r of rows) list.push({ computer: await keyHandle(c.cfg, person, r.computer), at: r.at });
    return list;
  }
  /* A COMPANY COPY'S KEYS FOLLOW ITS STORE to the paid licence that took its trial's place (STORE_PAID). The licence is part of what a row is sealed
     to, so each is opened and sealed again for the new one; `person` alone, or everyone's, a run's worth. */
  async function storeKeysMoved(db, keep, person) {
    const rows = (await db.prepare("SELECT * FROM (SELECT person, kind, licence, rev, sealed, sealed_by, ended_at, " + STORE_KEYS_PAID + " AS paid FROM store_keys WHERE kind = 'company' AND (?1 IS NULL OR person = ?1)) "
      + "WHERE paid IS NOT NULL LIMIT ?2").bind(person || null, KEEP_WALK).all()).results;
    for (const r of rows) {
      const keys = r.ended_at > 0 ? null : await openKeep(keep, storeKeysBound(r), r.sealed, r.sealed_by);
      if (r.ended_at === 0 && !keys) continue;
      const made = keys ? await sealKeep(keep, storeKeysBound(Object.assign({}, r, { licence: r.paid })), keys) : { sealed: "", by: 0 };
      await db.prepare("UPDATE OR IGNORE store_keys SET licence = ?1, sealed = ?2, sealed_by = ?3 WHERE person = ?4 AND kind = 'company' AND licence = ?5 AND rev = ?6 AND sealed = ?7")
        .bind(r.paid, made.sealed, made.by, r.person, r.licence, r.rev, r.sealed).run();
    }
  }
  /* Each ended row judged again just before its notice: one the count ended whose person holds a seat is not posted, and the next run brings it
     back. Once the relay has taken the notice the row goes, and with it the person's row the store alone still held (STORE_HELD). */
  async function postEnded(db, cfg, env, rows, now) {
    for (const row of rows) {
      const due = await db.prepare("SELECT person, unseated_at FROM stores WHERE rt = ?1 AND ended_at > 0 AND (unseated_at = 0 OR NOT " + STORE_SEATED("stores", "?2") + ")")
        .bind(row.rt, now).first(); /* plant:store-post-judged */
      if (!due || !await postStoreEnd(cfg, env, row, now)) continue;
      await db.prepare("DELETE FROM stores WHERE rt = ?1 AND ended_at > 0").bind(row.rt).run(); /* plant:store-end-post */
      /* One the count ended takes its keys with it; one its person ended leaves the mark that they did. */
      await db.prepare("DELETE FROM store_keys WHERE ?3 > 0 AND person = ?1 AND rt = ?2 AND ended_at = 0").bind(due.person, row.rt, due.unseated_at).run();
      if (due.unseated_at > 0) await db.prepare("DELETE FROM persons WHERE person = ?1 AND person NOT IN (SELECT person FROM person_desks) AND " + ORPHANED + STORE_HELD)
        .bind(due.person).run(); /* plant:store-person-gone */
    }
  }
  /* THE FREED NOTICE: the service names the keys it freed straight to each relay team its door names, so that team refuses them
     without waiting for a lead's Studio to carry a grant. freed_notices holds one row per team and key, written by its triggers whenever
     freed_desks names a key (migrations/0043_freed_notices.sql, 0078_freed_teams.sql), for each door on the licence and each standing team's
     record (teams) whose team the key may be on at that instant, so a door closed before, or deleted in the same batch, is still told. Each team is told only the keys its lead key's grant would name now
     (freedLoose, seatsOf), so a freeing scoped to one team reaches that team alone, and a row that grant no longer names (its span over,
     its key seated again) goes unposted, so the table holds no more than the teams times the keys freed within KEY_FREED_MS. Posted
     after every call, at most FREED_POSTS of them, and on the Worker's schedule; a relay that does not take it is tried again later,
     backing off to an hour. One relay team may have keys waiting under two licences, or two leads: each such group is asked of its own grant, posted
     and put back alone, since another licence's would drop the key, or name it as of its earlier leaving.
     A LEAD REMOVED (freed_notices.removed, REMOVED_LEAD) is told with `removed`, by which the relay refuses the key for as long as it leads the team.
     It waits on the row beside the instant, so a retry sends it still, and past the span too: FREED_KEEP_MS, or until taken; the role given back since
     (freed_notices.back, leadGivenBack) goes in its place, as `back`. A relay from before the fields refuses the whole notice, and is told the keys
     freed as any freeing meanwhile, a role given back not at all. */
  const FREED_NOTICE_KEYS = 20, FREED_POSTS = 8, FREED_SWEEP_POSTS = 500, FREED_BACKOFF_MS = HOUR;
  /* How far past the posting call's clock a named instant is carried (FREED_AT names one just past the act's clock where a renewal's clock ran
     ahead of it), well inside the five minutes either way the relay allows a notice's issue. */
  const NOTICE_AHEAD_MS = 60000;
  /* Of `keys`, those lead key `lead`'s grant would name now, each with its instant: freedLoose's and seatsOf's own reading (FREED_TEAM,
     FREED_MANAGED, the binding read the same way), asked of these keys alone rather than the whole list, past FREED_MAX included. */
  async function grantFreedOf(db, licence, lead, now, keys) {
    const row = await db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE id = ?1").bind(licence).first();
    if (!row) return new Map();
    const entra = row.seat_source === "entra";
    await freedEnded(db, row, now);
    await tiesEnded(db, now, row.id);
    const byOf = "SELECT b.person AS person FROM bindings b JOIN licences l ON l.id = b.licence WHERE b.lead = ?1 AND b.licence = ?2 AND b.person IS NOT NULL AND ";
    const by = entra ? await db.prepare(byOf + ENTRA_STANDS("b.person", "?3")).bind(lead, row.id, now - ENTRA_PROOF_MS).first()
      : await db.prepare(byOf + LEAD_STANDS("b.person")).bind(lead, row.id).first();
    const named = "SELECT desk_key, at FROM freed_desks WHERE licence = ?1 AND desk_key IN (SELECT value FROM json_each(?2)) AND ("; /* plant:notice-at-raw */
    const values = [row.id, JSON.stringify(keys), now, now - (entra ? ENTRA_PROOF_MS : PROOF_MS), by ? by.person : null, now - KEY_FREED_MS];
    const got = entra ? await db.prepare(named + FREED_MANAGED + ") AND at > ?7").bind(...values, now - FREED_SPAN_MS).all()
      : await db.prepare(named + FREED_TEAM + ") AND at > ?4").bind(...values).all();
    return new Map(got.results.map(r => [r.desk_key, r.at]));
  }
  /* True once taken, or the relay holds no such team; "refused" where it, or the pin's judgement of it, takes no such notice. */
  async function postFreed(cfg, team, keys, now) {
    /* Issued no earlier than the latest instant it names (FREED_AT may stand a moment past this call's clock), as the relay takes no entry
       freed after its notice's issue. */
    const issued = Math.max(now, ...keys.map(k => k.at)); /* plant:notice-issued-at */
    const n = { kind: "etiuda-service-notice", format: 1, what: "freed", rt: team.rt, keys, issued, via: cfg.delegation,
      sig: { alg: GRANT_SIG_ALG, keyId: cfg.delegation.key.id, value: "" } };
    n.sig.value = await signHex(cfg, rules.noticeBytes(n));
    if (rules.noticeWhy(n, team.rt, now, roots) !== null) return "refused";
    try {
      const res = await fetchOut(String(team.url).replace(/\/$/, "") + "/t/" + team.rt + "/notice", { method: "POST", redirect: "manual",
        headers: { "content-type": "application/json" }, body: JSON.stringify({ notice: n }) });
      const body = await res.json().catch(() => null);
      return res.status === 200 || (res.status === 403 && !!body && (body.error === "not-enrolled" || (body.error === "bad-grant" && "refused")));
    } catch { return false; }
  }
  async function freedNotices(db, cfg, env, now, most) {
    if (!db || !cfg || typeof rules.noticeBytes !== "function" || typeof rules.noticeWhy !== "function") return 0;
    const due = await db.prepare("SELECT rt, licence, lead, MIN(url) AS url FROM freed_notices WHERE next_at <= ?1 "
      + "GROUP BY rt, licence, lead ORDER BY MIN(next_at), rt, licence, lead LIMIT ?2").bind(now, most).all();
    if (!due.results.length) return 0;
    let told = 0;
    /* Only as it was read: a word written since, while the notice was on its way, stays to be told, and waits for no try but its own. */
    const AS_READ = "WHERE rt = ?1 AND licence = ?2 AND lead = ?3 AND EXISTS (SELECT 1 FROM json_each(?4) j WHERE json_extract(j.value, '$.desk_key') = desk_key"
      + " AND json_extract(j.value, '$.at') = at AND json_extract(j.value, '$.removed') = removed AND json_extract(j.value, '$.back') = back" /* plant:freed-notice-as-read */
      + ")";
    for (const team of due.results) {
      const rows = (await db.prepare("SELECT desk_key, at, removed, back FROM freed_notices WHERE rt = ?1 AND licence = ?2 AND lead = ?3").bind(team.rt, team.licence, team.lead).all()).results;
      const named = await grantFreedOf(db, team.licence, team.lead, now, rows.map(r => r.desk_key));
      /* What a plain freeing says of each key, for a relay from before the marks; then each key's last word, a removal or the role given back. */
      const plainly = new Map(named), marks = new Map();
      for (const r of rows) for (const m of [r.back >= r.removed ? "back" : "removed"]) if (r[m] > now - FREED_KEEP_MS) { /* plant:freed-notice-removed */
        named.set(r.desk_key, Math.max(r[m], named.get(r.desk_key) || 0));
        if (m === "removed") plainly.set(r.desk_key, named.get(r.desk_key));
        else if (!(plainly.get(r.desk_key) > r.back)) plainly.delete(r.desk_key);
        marks.set(r.desk_key, { [m]: r[m] });
      }
      const gone = rows.filter(r => !named.has(r.desk_key));
      if (gone.length) await db.prepare("DELETE FROM freed_notices " + AS_READ)
        .bind(team.rt, team.licence, team.lead, JSON.stringify(gone)).run(); /* plant:freed-notice-scope */
      const keys = rows.filter(r => named.has(r.desk_key)).map(r => ({ key: r.desk_key, at: Math.min(named.get(r.desk_key), now + NOTICE_AHEAD_MS) })) /* plant:freed-notice-named */
        .map(k => { const m = marks.get(k.key) || {}; for (const n of Object.keys(m)) k[n] = Math.min(m[n], k.at); return k; }) /* plant:freed-notice-class */
        .sort((p, q) => q.at - p.at || (p.key < q.key ? -1 : p.key > q.key ? 1 : 0));
      for (let i = 0; i < keys.length; i += FREED_NOTICE_KEYS) {
        const part = keys.slice(i, i + FREED_NOTICE_KEYS), names = JSON.stringify(rows.filter(r => part.some(k => k.key === r.desk_key)));
        const took = await postFreed(cfg, team, part, now);
        const bare = took === "refused" && part.some(k => marks.has(k.key)) ? part.filter(k => plainly.has(k.key)).map(k => ({ key: k.key, at: Math.min(plainly.get(k.key), k.at) })).sort((p, q) => q.at - p.at) : [];
        if (bare.length) await postFreed(cfg, team, bare, now); /* plant:freed-notice-older-relay */
        if (took === true) {
          told++;
          await db.prepare("DELETE FROM freed_notices " + AS_READ).bind(team.rt, team.licence, team.lead, names).run(); /* plant:freed-notice-sent */
        } else {
          await db.prepare("UPDATE freed_notices SET tries = tries + 1, next_at = ?5 + MIN(?6, 60000 * (1 << MIN(tries, 10))) "
            + AS_READ).bind(team.rt, team.licence, team.lead, names, now, FREED_BACKOFF_MS).run(); /* plant:freed-notice-retry */
        }
      }
    }
    return told;
  }
  /* THE TEAM-END NOTICE: a team whose whole membership an order moved (team/leader) is ended at its own relay, so a leader removed for cause
     publishes to nobody not yet moved. team_ends holds one row per relay team until that relay takes it, posted after every call and on the
     Worker's schedule as the freed notices are, backing off to an hour on a relay that does not take it. A relay that holds no such team
     takes it as said. */
  const TEAM_END_POSTS = 8, TEAM_END_SWEEP_POSTS = 200;
  const postTeamEnd = (cfg, row, now) => postNotice(cfg, row, { what: "team-end" }, now);
  /* A notice of `fields` to the relay team `row` names, signed; true once that relay has taken it, or holds no such team. */
  async function postNotice(cfg, row, fields, now) {
    const n = Object.assign({ kind: "etiuda-service-notice", format: 1, rt: row.rt, issued: now, via: cfg.delegation,
      sig: { alg: GRANT_SIG_ALG, keyId: cfg.delegation.key.id, value: "" } }, fields);
    n.sig.value = await signHex(cfg, rules.noticeBytes(n));
    if (rules.noticeWhy(n, row.rt, now, roots) !== null) return false;
    try {
      const res = await fetchOut(String(row.url).replace(/\/$/, "") + "/t/" + row.rt + "/notice", { method: "POST", redirect: "manual",
        headers: { "content-type": "application/json" }, body: JSON.stringify({ notice: n }) });
      const body = await res.json().catch(() => null);
      return res.status === 200 || (res.status === 403 && !!body && body.error === "not-enrolled");
    } catch { return false; }
  }
  async function teamEnds(db, cfg, now, most) {
    if (!db || !cfg || typeof rules.noticeBytes !== "function" || typeof rules.noticeWhy !== "function") return 0;
    const due = (await db.prepare("SELECT rt, url FROM team_ends WHERE next_at <= ?1 ORDER BY next_at, rt LIMIT ?2").bind(now, most).all()).results;
    let told = 0;
    for (const row of due) {
      if (await postTeamEnd(cfg, row, now)) {
        told++;
        await db.prepare("DELETE FROM team_ends WHERE rt = ?1").bind(row.rt).run(); /* plant:team-end-sent */
      } else {
        await db.prepare("UPDATE team_ends SET tries = tries + 1, next_at = ?2 + MIN(?3, 60000 * (1 << MIN(tries, 10))) WHERE rt = ?1")
          .bind(row.rt, now, FREED_BACKOFF_MS).run(); /* plant:team-end-retry */
      }
    }
    return told;
  }
  /* THE AUTHOR-END NOTICE: a permission to write one catalog of a team, ended (author_ends, written by catalog_offers' triggers), told straight to
     that team's relay by the offer's id, so an author stopped or gone writes nothing more there before its leader's Studio is next open. Posted and
     retried as the team-end notices are. */
  async function authorEnds(db, cfg, now, most) {
    if (!db || !cfg || typeof rules.noticeBytes !== "function" || typeof rules.noticeWhy !== "function") return 0;
    const due = (await db.prepare("SELECT id, rt, url FROM author_ends WHERE next_at <= ?1 ORDER BY next_at, id LIMIT ?2").bind(now, most).all()).results;
    let told = 0;
    for (const row of due) {
      if (await postNotice(cfg, row, { what: "author-end", id: row.id }, now)) {
        told++;
        await db.prepare("DELETE FROM author_ends WHERE id = ?1").bind(row.id).run(); /* plant:author-end-sent */
      } else {
        await db.prepare("UPDATE author_ends SET tries = tries + 1, next_at = ?2 + MIN(?3, 60000 * (1 << MIN(tries, 10))) WHERE id = ?1")
          .bind(row.id, now, FREED_BACKOFF_MS).run(); /* plant:author-end-retry */
      }
    }
    return told;
  }
  /* THE MOVE DOOR'S SIGNED BYTES: the pinned engine's where it carries them (rules.moveBytes); until the pin moves to the engine's commit
     of them, restated here from that commit: the kind's line, then the door's canonical text (keys sorted, no space) with its signature's
     value left out, as noticeBytes lays out a notice. Its judge, rules.moveWhy, is read where the pin carries it and waits for the pin
     otherwise. */
  const MOVE_KIND = "etiuda-move-door";
  const canonOf = v => v === null || typeof v !== "object" ? JSON.stringify(v) : Array.isArray(v) ? "[" + v.map(canonOf).join(",") + "]"
    : "{" + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ":" + canonOf(v[k])).join(",") + "}";
  const moveBytes = typeof rules.moveBytes === "function" ? rules.moveBytes
    : m => new TextEncoder().encode(MOVE_KIND + "\n" + canonOf(Object.assign({}, m, { sig: { alg: m.sig.alg, keyId: m.sig.keyId } })));


  /* The sign-in refusals, one body each whatever the cause. */
  const badToken = () => answer(403, { ok: false, reason: "token" });
  const noLicence = () => answer(403, { ok: false, reason: "no-licence" });
  const noSeat = extra => answer(409, Object.assign({ ok: false, reason: "full" }, extra || {}));
  /* The same for a person the trial they were on had a seat for and the licence bought after it has none (departures 'no-seat'). */
  const trialFullNo = extra => answer(409, Object.assign({ ok: false, reason: "trial-full" }, extra || {}));
  const signinAgain = () => answer(403, { ok: false, reason: "signin" });
  const accessNeeded = () => answer(409, { ok: false, reason: "access-token", managed: true }); /* plant:managed-said */
  const otherAccount = () => answer(409, { ok: false, reason: "other-account" });
  /* A KEY HELD BY ITS SEAT: the licence `lead` is bound to through another person than `person`, whose seat there is not
     freed (a lapsed proof still holds it), on a paid licence running and not refunded; null otherwise. A sign-in by `person` that would
     seat them on any other licence is refused "other-account" with nothing written; a freed seat, an ended licence and a key no
     seat stands behind sign in as before. */
  async function keyHeld(db, lead, person, now) {
    const r = await db.prepare("SELECT b.licence AS licence FROM bindings b JOIN licences l ON l.id = b.licence WHERE b.lead = ?1 AND b.person IS NOT NULL "
      + "AND b.person <> ?2 " /* plant:key-held-other */
      + "AND l.trial_ends IS NULL AND l.refunded = 0 AND l.paid_until > ?3 " /* plant:key-held-running */
      + "AND EXISTS (SELECT 1 FROM seats s WHERE s.person = b.person AND s.licence = b.licence AND s.proved_at > 0)") /* plant:key-held-seat */
      .bind(lead, person, now).first();
    return r ? r.licence : null;
  }

  /* A TOKEN ANSWERS ONCE: its digest, keyed, is what the replay record keeps of it, until the token expires (takeSeat spends
     it in the batch that takes the seat). */
  async function tokenSpend(cfg, hash, exp) {
    return { digest: await keyedHash(cfg.hmac, KEYED.token, hash), until: exp * 1000 + skew };
  }
  /* A TRUE REFUSAL OF A PROVED PERSON SPENDS THE TOKEN AND WRITES NOTHING ELSE (decision 32, superseding decision
     15 item 5 for "full" and "desks": a token left unspent stayed replayable): false where another request spent it first. */
  async function spendOnly(db, spend, now, also) { /* `also`: what an administrator's card writes with it, each on the token unspent */
    const res = await db.batch([db.prepare("DELETE FROM seen WHERE until < ?1").bind(now)].concat(also || [],
      [db.prepare("INSERT INTO seen (digest, until) VALUES (?1, ?2) ON CONFLICT (digest) DO NOTHING").bind(spend.digest, spend.until)]));
    return res[res.length - 1].meta.changes === 1;
  }

  /* NO ROLE FOR THIS SEAT on a licence whose seats follow Entra (decision 49, sections 11.8 and 11.9): the person's seat of `kind` there,
     and for a desk their places, freed in the batch that spends the token, and nothing else written: no trial, no person, no held desk.
     False where another request spent the token first. */
  const unspent = spend => q => "NOT EXISTS (SELECT 1 FROM seen WHERE digest = " + q(spend.digest) + ")";
  /* A pooled desk's certificate's span and the relay's pooled grace after it. A row's end merged on conflict is FREED_UNTIL_MERGED
     (erase.mjs). */
  const POOLED_FREED_MS = POOLED_CERT_MS + POOLED_GRACE_MS;
  /* A freed desk row's own end, over desk_keys, freed at the SQL `at`: a key only ever pooled, by every person with a row for
     it on the licence, a pooled certificate and grace from then; an ordinary one, its latest certificate at the longest span and the relay's margin, issued in the batch that stamped its seen_at
     (signin/desk), the Entra span where its licence followed Entra by then (certificateFor caps it); any other (zeroed, or pooled after an
     ordinary sign-in), the longest span from `at`, before which every certificate on it was issued.
     Rows past their end leave the list, so a lead's grant names at most FREED_MAX (1000) of its teams' rows still live (freedLoose); past that
     those ending soonest go, and the relay, past its own FREED_MAX, keeps first what the newest grant names (relay/core.cjs, freed-cap-by-grant). */
  const deskFreedUntil = at => "CASE WHEN desk_keys.pooled = 1 AND NOT EXISTS (SELECT 1 FROM desk_keys e WHERE e.licence = desk_keys.licence AND e.desk_key = desk_keys.desk_key "
    + "AND e.pooled_only = 0) THEN " + at + " + " + POOLED_FREED_MS
    + " WHEN desk_keys.pooled = 0 AND desk_keys.seen_at > 0 THEN desk_keys.seen_at + CASE WHEN EXISTS (SELECT 1 FROM licences l WHERE l.id = desk_keys.licence "
    + "AND l.seat_source = 'entra' AND l.entra_at <= desk_keys.seen_at) THEN " + (ENTRA_PROOF_MS + FREED_MARGIN_MS) + " ELSE " + KEY_FREED_MS + " END"
    + " ELSE " + at + " + " + KEY_FREED_MS + " END";
  /* THE INSTANT A FREEING NAMES, over desk_keys, from the batch's own state: the act's `now`, or past the place's last seating where that is later.
     A desk's certificate is issued at the instant its seating batch writes to seen_at, so a renewal whose batch ran before the act's, at a later
     clock, holds a certificate issued before this instant and the relay refuses it once the freed notice lands. D1 runs one batch after another
     and nothing between two calls, so the act's own batch is the only place this can be read and written as one. */
  const FREED_AT = at => "MAX(" + at + ", desk_keys.seen_at + 1)"; /* plant:freed-at-seen */
  /* THE PLACES A SIGN-OUT OR AN ENTRA REMOVAL FREES, NAMED TO THE RELAY (the sign-in and seats review, finding 2): the statement recording, at
     `now`, every place matching `where` (over desk_keys, its values ?1 on) and still held, pooled or not, on any licence, for the batch that
     frees them and before the statement that zeroes them, so a certificate issued before the act stops at the relay once the freed notice
     posted after the call reaches its teams (freedNotices). */
  const freedPlaces = (db, where, values, now) => db.prepare("INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, desk_key, " + FREED_AT("?" + (values.length + 1))
    + ", " + deskFreedUntil(FREED_AT("?" + (values.length + 1))) + " FROM desk_keys WHERE " + where + " AND seen_at > 0 "
    + "ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED).bind(...values, now);
  /* THE INSTANT A STUDIO KEY'S FREEING NAMES, over bindings, as FREED_AT for a desk: the act's `now`, or past the key's own proof where that is
     later. A Studio's certificate is issued at the instant its sign-in's or renewal's binding batch writes to proved_at, so one whose batch
     ran before the act's, at a later clock, is issued before this instant and the relay refuses it once the freed notice lands. */
  const KEY_FREED_AT = at => "MAX(" + at + ", bindings.proved_at + 1)";
  /* A LEAD'S STUDIO KEYS NAMED FREED on licence ?2 at ?3 (KEY_FREED_AT): person ?1's keys bound there, each until a certificate issued before
     then has ended, where `cond` (its values ?4 on) holds; for the batch that frees or removes that lead. */
  const freedLeadKeys = (db, person, licence, now, cond, values) => db.prepare("INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, lead, "
    + KEY_FREED_AT("?3") + ", " + KEY_FREED_AT("?3") + " + " + KEY_FREED_MS + " FROM bindings WHERE person = ?1 AND licence = ?2 AND " + cond /* plant:key-freed-at */
    + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED).bind(person, licence, now, ...values);
  /* AN OWNER'S OR ADMINISTRATOR'S REMOVAL ENDS EVERY KEY OF THE PERSON (bindings.proved_at 0), beside freedLeadKeys and on its condition, so
     only a fresh sign-in on each key brings that key back; the person's sign-in on one computer brings back no other. Every key proved before
     the instant freedLeadKeys names is ended, which is every key, a sign-in whose batch ran first at a later clock included. */
  const endedLeadKeys = (db, person, licence, now, cond, values) => db.prepare("UPDATE bindings SET proved_at = 0 WHERE person = ?1 AND licence = ?2 "
    + "AND proved_at < " + KEY_FREED_AT("?3") + " AND " + cond).bind(person, licence, now, ...values); /* plant:removal-ends-keys */
  /* A LEAD REMOVED FROM LICENCE ?2 (REMOVED_LEAD), beside freedLeadKeys and on its condition: every team they lead, whatever licence its record is
     still on, but one on a licence they own, or on another where their seat is now, which this licence's administrators have no say in. */
  const removedLead = (db, person, licence, now, cond, values) => db.prepare(REMOVED_LEAD("?1", "?2", "?3", "NOT EXISTS (SELECT 1 FROM licences o WHERE o.id = t.licence AND o.owner = ?1) " /* plant:removed-not-owner */
    + "AND NOT (t.licence IS NOT ?2 AND EXISTS (SELECT 1 FROM seats e WHERE e.person = ?1 AND e.licence = t.licence AND e.proved_at > 0)) AND " + cond)).bind(person, licence, now, ...values);
  /* A LEADER BACK (freed_notices.back): to each team whose record stands on the licence they lead on now, seated, for each key signed in there that the
     team was set under (team_leads): where its leader was told removed (teams.removed), or that key was, or was named freed since, as by a sign-out.
     Told once for each, and past it: a relay that still holds a licence this one replaced takes no certificate of this one otherwise, and
     would shut a leader who signed out of their trial out of their own team once it was paid for. */
  const leadGivenBack = (db, person, licence, now) => {
    const at = "MAX(?3, ABS(t.removed) + 1, ABS(k.removed) + 1, k.named)";
    return db.prepare("INSERT INTO freed_notices (rt, url, lead, licence, desk_key, at, back) SELECT t.rt, t.url, b.lead, ?2, b.lead, " + at + ", " + at
      + " FROM teams t JOIN team_leads k ON k.rt = t.rt JOIN bindings b ON b.lead = k.lead WHERE t.person = ?1 AND t.licence = ?2 AND t.ended_at = 0 AND t.url IS NOT NULL AND b.person = ?1 AND b.licence = ?2 AND b.proved_at > 0 "
      + "AND (t.removed > 0 OR k.removed > 0 OR k.named > ABS(k.removed)) " /* plant:back-signed-out */
      + "AND EXISTS (SELECT 1 FROM seats e WHERE e.person = ?1 AND e.licence = ?2 AND e.proved_at > 0) AND " + leadsOn("?1", "?2") /* plant:back-leads-here */
      + " ON CONFLICT (rt, desk_key) DO UPDATE SET lead = excluded.lead, licence = excluded.licence, at = MAX(at, excluded.at), back = MAX(back, excluded.back), tries = 0, next_at = 0").bind(person, licence, now).run();
  };
  /* The same for a person the directory gives no seat role any more, moving to a licence of their own: the teams they led on `ent` alone. */
  const removedFromEnt = (person, ent, now, cond) => q => REMOVED_LEAD(q(person), q(ent.id), q(now), "t.licence = " + q(ent.id) + " AND NOT EXISTS (SELECT 1 FROM licences o WHERE o.id = t.licence "
    + "AND o.owner = " + q(person) + ") AND " + cond(q));
  /* And their removal's day there (removalStamp), as a statement on `cond`. */
  const stampGone = (person, ent, now, cond) => q => "INSERT INTO removals (licence, person, at) SELECT " + [q(ent.id), q(person), q(now)].join(", ")
    + " WHERE NOT EXISTS (SELECT 1 FROM licences WHERE id = " + q(ent.id) + " AND owner = " + q(person) + ") AND " + cond(q) + " ON CONFLICT (licence, person) DO NOTHING";
  /* The directory took Etiuda.Lead and left Etiuda.Agent: told once, as the kept roles still hold the leader's, so before they are written; the seat, the
     desks and the keys' proofs stay. A token whose roles say nothing readable is no agent's, and never comes here. Of someone who leaves the
     company and never signs in again nothing is heard, and their last certificate runs to its end. */
  const roleLost = (person, ent, roles, now) => cond => (seatRoleOf(roles) && !roles.has(ROLE.lead) ? [removedFromEnt(person, ent, now, q => "EXISTS (SELECT 1 FROM persons lp WHERE lp.person = " + q(person)
    + " AND (IFNULL(lp.roles, 0) & " + ROLE_BITS.lead + ") <> 0) AND " + cond(q))] : []); /* plant:role-lost */
  /* THE DIRECTORY SAYS A PERSON LEADS NO MORE: their token carries a role of Etiuda's and not Etiuda.Lead, so an order to them is put back, after their
     roles are written in that batch. One with none of its roles may be a group read late, and puts nothing back: the daily run does, a day after the
     first such token (AWAITED). */
  const roleGone = async (db, s, ent, now) => (!ent || (s.roles & ROLE_BITS.lead) || !(await ordersTo(db, ent.id, [s.person])).has(s.person) ? []
    : s.roles > 0 ? ordersLost(db, ent.id, s.person, now, "lapse") /* plant:lost-directory */
    : [db.prepare("INSERT INTO removals (licence, person, at) SELECT ?1, '" + AWAITED + "' || ?2, ?3 WHERE NOT " + leadsOn("?2", "?1") + " ON CONFLICT (licence, person) DO NOTHING").bind(ent.id, s.person, now)]); /* plant:lost-day */
  /* AND THAT AN AWAITED LEADER LEADS AGAIN, where no seat is free for them, so none is taken to say it (takeSeat): the roles kept and the order's day ended,
     while the token is unspent. Only the leader's role is written so: one lost is told first (roleLost). */
  const roleBack = async (db, s, ent, spend) => (!ent || !(s.roles & ROLE_BITS.lead) || !(await ordersTo(db, ent.id, [s.person])).has(s.person) ? [] : [
    statementOf(db, q => "UPDATE persons SET roles = " + q(s.roles) + " WHERE person = " + q(s.person) + " AND " + unspent(spend)(q)),
    statementOf(db, q => "DELETE FROM removals WHERE licence = " + q(ent.id) + " AND person = '" + AWAITED + "' || " + q(s.person) + " AND " + unspent(spend)(q))]); /* plant:role-back */
  /* `roles`, where given, the token's roles as persons.roles keeps them, written in the same batch (keepRoles). */
  async function noRole(db, spend, person, licence, now, roles, also, lost) {
    const UNSPENT = " AND NOT EXISTS (SELECT 1 FROM seen WHERE digest = ?3)";
    /* AN ENTRA REMOVAL IS A REMOVAL (decision 50, the erasure's section 13): the seat this frees is stamped removed in the same batch, by
       removalStamp, which never stamps the owner; only where a seat was held here. */
    const held = !!(await db.prepare("SELECT 1 AS h FROM seats WHERE person = ?1 AND licence = ?2 AND proved_at > 0").bind(person, licence).first());
    /* The seat's places, and its Studio keys are named freed, and its keys ended. */
    const res = await db.batch([db.prepare("DELETE FROM seen WHERE until < ?1").bind(now),
      db.prepare("UPDATE seats SET seen_at = 0, proved_at = 0 WHERE person = ?1 AND licence = ?2" + UNSPENT).bind(person, licence, spend.digest), /* plant:no-role-free */
      freedPlaces(db, "person = ?1 AND licence = ?2 AND NOT EXISTS (SELECT 1 FROM seen WHERE digest = ?3) AND " + NOBODY_ELSE_ON_KEY, [person, licence, spend.digest], now), /* plant:no-role-freed */
      db.prepare("UPDATE desk_keys SET seen_at = 0 WHERE person = ?2 AND licence = ?1" + UNSPENT).bind(licence, person, spend.digest),
      freedLeadKeys(db, person, licence, now, "NOT EXISTS (SELECT 1 FROM seen WHERE digest = ?4)", [spend.digest]),
      removedLead(db, person, licence, now, "NOT EXISTS (SELECT 1 FROM seen WHERE digest = ?4)", [spend.digest]), /* plant:no-role-removed */
      statementOf(db, stayGone(person, licence, unspent(spend)))]
      .concat(held ? [removalStamp(db, licence, person, now)] : []) /* plant:removal-entra */
      .concat(roles === undefined ? [] : [db.prepare("UPDATE persons SET roles = ?2 WHERE person = ?1" + UNSPENT).bind(person, roles, spend.digest)])
      /* A token without Etiuda.Admin ends every administrator's card of the person, on any key (directoryOf). */
      .concat(roles === undefined ? [] : [db.prepare("DELETE FROM directory_cards WHERE person = ?1 AND (?2 & " + ROLE_BITS.admin + ") = 0" + UNSPENT)
        .bind(person, roles, spend.digest)]) /* plant:no-role-cards */
      .concat(lost || [])
      .concat([endedLeadKeys(db, person, licence, now, "NOT EXISTS (SELECT 1 FROM seen WHERE digest = ?4)", [spend.digest])]) /* plant:no-role-ends-keys */
      .concat(also || []) /* the administrator's computer, after the keys' end, which ends the computers under them */
      .concat([db.prepare("INSERT INTO seen (digest, until) VALUES (?1, ?2) ON CONFLICT (digest) DO NOTHING").bind(spend.digest, spend.until)]));
    return res[res.length - 1].meta.changes === 1;
  }
  /* A SEAT ON A LICENCE WHOSE SEATS FOLLOW ENTRA, for signin (renew false) and signin/renew: the token's roles hold Etiuda.Agent or Etiuda.Lead, or
     no seat ("no-role"); the owner is seated by its role as anyone is and acts as no owner there. A key a purchase key bound to another
     licence is taken over, as signin takes one over (stage 4; second review, finding 5C: the refusal it answered
     before, boundElsewhere, went with the front door and threw here). Proved, seated and spent as a lead on any licence is. */
  async function entraLead(c, b, s, j, tokenHash, ent, renew, roles, held) {
    const spend = await tokenSpend(c.cfg, tokenHash, j.exp);
    keepRoles(s, roles);
    const own = await ownBefore(c.db, s.person, ent, true), cause = causeOf(own, roles), mine = !seatRoleOf(roles) && !!own; /* plant:own-lead */
    const release = seatRoleOf(roles) ? ent : null; /* plant:release-before */
    /* Beside the refusal, that the tenant is managed, why, and that the token holds the Administrator's role, for Studio's view. */
    if (!mine && !seatRoleOf(roles)) {
      /* The administrator's card follows with a refreshed token, which makes no computer known, so this sign-in does. */
      const known = !renew && !!roles && roles.has(ROLE.admin);
      if (!await noRole(c.db, spend, s.person, ent.id, c.now, s.roles, known ? computerProof(c, s.person, b.lead, true, b.platform, spend) : [], await roleGone(c.db, s, ent, c.now))) return badToken(); /* plant:entra-lead-role */
      if (known && !await computerStands(c, s.person, b.lead, true)) return signinAgain();
      return answer(403, Object.assign({ ok: false, reason: "no-role", managed: true }, cause ? { cause } : {}, roles && roles.has(ROLE.admin) ? { admin: true } : {}));
    }
    const row = mine ? own : ent;
    /* `held`, signin's keyHeld: the key leads on another licence through someone else, and stays there. */
    if (held !== undefined && held !== null && row.id !== held) return otherAccount(); /* plant:key-held-entra */
    /* A person who keeps no seat role and moves to their own licence leaves the company's: their seat is the one row that moves, and bindPerson
       frees its keys. A sign-in refused for no seat free on their own licence writes nothing but the spent token, and the seat stays. */
    const left = mine && !!(await c.db.prepare("SELECT 1 AS h FROM seats WHERE person = ?1 AND licence = ?2 AND proved_at > 0").bind(s.person, ent.id).first());
    const gone = mine ? cond => [stayGone(s.person, ent.id, cond)].concat(left ? [removedFromEnt(s.person, ent, c.now, cond), stampGone(s.person, ent, c.now, cond)] : []) /* plant:own-lead-removed */ : roleLost(s.person, ent, roles, c.now); /* plant:role-lost-studio */
    const also = renew ? gone : cond => gone(cond).concat(keyProved(s.person, b.lead, row.id, c.now, spend)(cond)); /* plant:key-spend-entra */
    const got = await takeSeat(c.db, s, row.id, c.now, Object.assign({ proved: true, renew: !!renew, window: windowOf(row), release, also, last: await roleGone(c.db, s, ent, c.now) }, spend));
    if (!got.ok) return got.spent ? badToken() : renew && (got.displaced /* plant:seat-stay-entra-lead-refusal */ || (got.row && !(got.row.proved_at > 0))) ? signinAgain()
      : await spendOnly(c.db, spend, c.now, await roleBack(c.db, s, ent, spend)) /* plant:role-back-full */ ? noSeat() : badToken();
    const proved = await bindPerson(c.db, b.lead, s.person, row.id, c.now, renew ? "renew" : true, b.platform, c.own); /* plant:key-proved-entra */
    /* A renewal of a key ended since its reads is refused, as signin/renew's is, and its keys keep their marks. */
    if (!proved) return signinAgain(); /* plant:entra-renew-key-batch */
    if (mine) await unmarkOwn(c.db, s.person);
    await leadGivenBack(c.db, s.person, row.id, c.now); /* plant:back-entra */
    if (!mine && roles && roles.has(ROLE.lead)) await ledAgain(c.db, row.id, s.person); /* plant:led-again-studio */
    /* A LEAD SEAT ON A LICENCE WHOSE SEATS FOLLOW ENTRA carries the seat certificate a desk's is, named for the Studio's signing key, which its
       own team's relay session carries, marked a lead seat's and running the window from this proof; it is the Studio's own certificate too.
       One on a licence of the person's own is an ordinary seat and carries the Studio's own alone. */
    const lead = mine ? undefined : await certificateFor(c.cfg, row, b.lead, s.person, got.row.code, c.now, false, !!roles && roles.has(ROLE.lead)); /* plant:lead-cert */
    const studio = mine ? await studioCertificate(c, row, b.lead, s.person, got.row.code) : lead;
    const certs = studio ? Object.assign(lead ? { lead } : {}, { studio }) : undefined;
    return signedIn(c.cfg, row, b.lead, c.now, Object.assign({ me: got.row.code, owner: mine && row.owner === s.person, managed: true }, certs ? { certificates: certs } : {},
      cause ? { cause } : {}, roles && roles.has(ROLE.admin) ? { admin: true } : {}), c.db, c.env);
  }
  /* THE STUDIO'S OWN SEAT CERTIFICATE (review xi: Studio's gate rests on the sign-in's seat certificate alone): on
     every lead sign-in and renewal while the licence or trial runs, the certificate a desk's is, named for the Studio's signing key, marked
     a lead seat's, ending at the earliest of PROOF_DAYS ahead, the paid date and a trial's end; Studio works on it (src/desk-seat.mjs checkOwnSeat). On a
     licence that follows Entra the lead certificate is that one. */
  const studioCertificate = async (c, row, lead, person, code) => (running(row, c.now)
    ? certificateFor(c.cfg, row, lead, person, code, c.now, false, await leadsHere(c.db, person, row.id)) : undefined); /* plant:studio-cert */
  /* Whether `person` holds the team leader role on licence `licence` (leadsOn). */
  const leadsHere = async (db, person, licence) => (await db.prepare("SELECT " + leadsOn("?1", "?2") + " AS l").bind(person, licence).first()).l === 1; /* plant:leads-here */
  const leadAnswerCerts = studio => (studio ? { certificates: { studio } } : {});
  /* A KEY WHOSE LICENCE FOLLOWS ENTRA (section 11.4): bound to one, by its role's seat or by the attach that moved its owner's keys. Who
     holds a seat there is Entra's, so its person, list and seat acts answer "managed" and change nothing. */
  const managedKey = async (db, lead) => !!(await db.prepare("SELECT 1 AS m FROM bindings b JOIN licences l ON l.id = b.licence "
    + "WHERE b.lead = ?1 AND l.seat_source = 'entra'").bind(lead).first());
  const managed = () => answer(403, { ok: false, reason: "managed" });
  /* A TEAM'S OWN ACTS THERE (the ruling on joining a team on such a licence: the role decides the seat and a team is only membership):
     invite, invite/withdraw, person/list and a removal from one team are answered to a key leadOf admits whose person's latest proved
     sign-in held Etiuda.Lead (persons.roles), on its own team alone; null for anyone else, who is answered "managed" as before. */
  async function managedLead(db, lead, now) {
    const mine = await leadOf(db, lead, now);
    if (!mine) return null;
    const r = await db.prepare("SELECT roles FROM persons WHERE person = ?1").bind(mine.person).first();
    return r && (r.roles & ROLE_BITS.lead) === ROLE_BITS.lead ? mine : null;
  }

  /* WHO A TOKEN NAMES, as kept: the person (keyed (iss, sub)), Entra's tid and oid keyed, and the organisation as admits
     holds it, keyed, a personal account being its own. */
  async function personOf(cfg, j) {
    const person = await keyedHash(cfg.hmac, KEYED.person, j.iss + "\n" + j.sub);
    const org = j.personal ? PERSON + person : await orgKeyed(cfg.hmac, j.provider.id, j.org);
    return { person, org, provider: j.provider.id, personal: j.personal, guest: j.guest,
      tid: j.tid ? await keyedHash(cfg.hmac, KEYED.tid, j.tid.toLowerCase()) : null,
      oid: j.oid ? await keyedHash(cfg.hmac, KEYED.oid, j.oid.toLowerCase()) : null };
  }
  /* What a key holds now: a licence it is bound to by sign-in, or nothing (and whether its person's later keys released it).
     A key a purchase key or address bound, or one holding a trial by code, holds "signin": only signing in keeps a seat now.
     Read only: the quiet check marks the key seen itself, once it is not refused. */
  async function holdingOf(db, lead) {
    const bound = await db.prepare("SELECT licence, person FROM bindings WHERE lead = ?1").bind(lead).first();
    if (bound) {
      if (bound.person === null || bound.person === undefined) return { kind: "signin" }; /* plant:s4-key-bound */
      const row = await db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE id = ?1").bind(bound.licence).first();
      if (row) return holdingOfRow(row);
    }
    if (await db.prepare("SELECT 1 AS t FROM trials WHERE lead = ?1").bind(lead).first()) return { kind: "signin" }; /* plant:s4-code-trial */
    const rel = await db.prepare("SELECT 1 AS r FROM releases WHERE lead = ?1 LIMIT 1").bind(lead).first();
    return { kind: "none", released: !!rel };
  }

  /* THE LICENCE THAT ADMITS A DESK'S PERSON, the service's choice and never the desk's (the interface of 2026-11-12): of the
     licences not refunded and running now (paid until later, or a trial not ended), one admitting the person by name ("person:",
     as a lead admits by code, and as a trial admits its owner), or their organisation's where its owner's switch seats colleagues
     (org_desks), or else a desk-only licence the person owns: a paid one before a trial, then by name before by organisation (a
     team is its lead's own: a colleague a second buyer admitted sits on that buyer's licence), then the latest paid date, then the
     newest. Null for none.
     ONE WITH A DESK SEAT FREE FOR THEM FIRST (second review, finding 9B; review of 2026-11-17, finding 10):
     among team licences and any paid desk-only licence, one where fewer others hold a desk seat than it has, counted as takeSeat counts
     them, comes before one with none, so a full licence never leaves a desk waiting behind it when another team licence or the person's
     own paid desk-only licence has room; among licences with room, team licences still precede desk-only; a desk-only trial stays the
     fallback after every team's (s54a), and with no room anywhere the order above picks the wait (decision 32), save where a
     licence of the person's own runs, which comes before any other's with no room, or ownTrialFirst (below) gives the choice to their own desk trial.
     THE PERSON'S OWN PAID LICENCE BEFORE ANOTHER'S AT A FRESH SIGN-IN, in both programs, whatever else names them or is paid for longer; a desk's moves
     no seat they have on another's paid licence that still has it for them.
     THE PERSON'S OWN PAID LICENCE BEFORE A TRIAL OF THEIR OWN (the decision, the vendor's to overturn: "a person who bought
     reads 'a seat on your licence, paid until', never 'trial'; the trial's clock runs on unseen"): among licences with room, the person's own
     Studio trial comes after every other, so a desk-only licence they bought is chosen before it, and so never gives way to their desk trial.
     A QUIET RENEWAL STAYS WHERE IT IS (review 11's finding 2 (a); review 47's finding 2, the ruling, the vendor's to overturn: "a
     quiet renewal never changes which licence seats a person while that licence runs and still seats them; this is mend 1's principle made
     whole, for an owner as for a member, whatever code was given"): with `renew`, the licence the person's desk seat is on, not freed, comes
     before everything above while it runs and still admits them, whatever it is: a paid team or desk-only licence, their own Studio trial
     bare or not, another owner's team trial; so another person's act (an admission by code elsewhere) moves nobody's desk without their own
     fresh sign-in, which reads the order above alone. THE ONE EXCEPTION (C1: "at a quiet renewal a
     person's OWN DESK TRIAL alone gives way to a running licence that admits them; every other running licence holds"): the desk's own
     trial is the stop-gap of a full licence and of a purchase, so a renewal on it reads the order above (TW8, Q14's newcomer, s77d).
     AND THE PERSON'S OWN PURCHASE OUTRANKS THEIR OWN TRIAL (review 48's finding 10, the words: "the regression from 7166b357: a
     person's own running paid licence outranks their own trial"): where their desk seat is on a trial of their own, Studio's or the desk's, a
     running paid licence they own with a seat free for them comes before it at a renewal too, buying being their own act.
     ONLY A SEAT THAT STILL HOLDS PINS (review 48's finding 11, the words: "pin only a seat inside its grace and proof"): the
     licence holds a renewal only where the seat on it was seen within its grace and proved within PROOF_MS, as takeSeat counts a seat; one
     lapsed past them holds nothing there, and the renewal reads the order above (the licence is never Entra's here).
     BECOMING A LICENCE'S OWNER MOVES NOBODY'S SEAT (a ruling): a licence whose ownership passed to the person (tookOver) comes after every other while the
     seat they last held is on another paid licence that runs and still has it for them, signed out or lapsed since or not, at a fresh sign-in and a renewal, in
     either program; they administer the one received with no seat there. With no such seat it comes first, in either program too. A licence the person bought
     is no such one: buying it is their own act, moves their seat at the order (attach.mjs), and leaves the order above as it is. */
  /* A DESK SEAT FREE FOR THE PERSON (?5) on the row `licences` at ?1: fewer others hold one than its seats in force, counted as takeSeat counts
     them (seen within the grace, ?6 a day, and proved within PROOF_MS, ?7). */
  const DESK_COUNTED = "((SELECT COUNT(*) FROM seats o WHERE o.licence = licences.id AND o.person <> ?5 AND o.seen_at > ?1 - licences.grace_days * ?6 "
      + "AND o.proved_at > ?1 - ?7) < " + inForceCol("seats", "licences.id", "?1", "licences") + ")"; /* plant:desk-room-in-force */
  const DESK_ROOM = "(" + orElse(heldRoom("licences.id", "?5", "?1", "?6"), DESK_COUNTED) + ")";
  /* THE LICENCE WHOSE DESK SEAT THE PERSON KEEPS IN A REDUCTION (the test architect's read of 7e15261b, class B): where in-force seats are below
     the seated, DESK_ROOM is false for every desk, the one the staying rule keeps included, and a sign-in would answer that person with a trial of
     their own or a wait. Their seat's licence where they are seated on it now and the rule names them, else null. Read apart because the rule's
     LIMIT cannot be correlated with deskLicence's rows; the licence id the rule is asked about is the seat's own. Asked only where that licence has
     no desk seat free for them (DESK_ROOM false: seated beyond its seats in force, a reduction), so every other sign-in reads nothing more. */
  async function keptDeskLicence(db, person, now) {
    const held = await db.prepare("SELECT licences.id AS licence FROM seats s JOIN licences ON licences.id = s.licence WHERE s.person = ?5 "
      + "AND s.proved_at > ?1 - ?7 AND NOT " + DESK_ROOM).bind(now, null, null, null, person, DAY, PROOF_MS).first();
    if (!held) return null;
    const r = await db.prepare("SELECT ?1 IN (" + stayingPersons("?2", "?3", "(?3 - ?4)") + ") AS kept").bind(person, held.licence, now, PROOF_MS).first();
    return r && r.kept === 1 ? held.licence : null;
  }
  /* A DESK'S OWN TRIAL (DESK_TRIAL's unit), over the row `licences`: the trial a desk's sign-in starts. */
  const DESK_TRIAL_ROW = "(trial_ends IS NOT NULL AND substr(IFNULL(trial_unit, ''), 1, " + DESK_TRIAL.length + ") = '" + DESK_TRIAL + "')";
  async function deskLicence(db, s, now, renew, studio) {
    const kept = await keptDeskLicence(db, s.person, now);
    const named = "(id IN (SELECT licence FROM admits WHERE provider = ?2 AND org = ?3))"; /* plant:desk-named */
    const byOrg = "(org_desks = 1 AND id IN (SELECT licence FROM admits WHERE provider = ?2 AND org = ?4))"; /* plant:desk-org */
    const own = "(owner = ?5)"; /* plant:desk-only-owner */
    const room = "(" + DESK_ROOM + " OR licences.id IS ?9" /* plant:seat-stay-signin-room-desk */
      /* An owner has a seat on a paid licence of theirs, full or not, as takeSeat gives it. */
      + " OR (licences.trial_ends IS NULL AND IFNULL(licences.owner = ?5, 0))" /* plant:desk-owner-room */
      + ")";
    const admits = "refunded = 0 AND ((trial_ends IS NULL AND paid_until > ?1) OR trial_ends > ?1) "
      + "AND seat_source = 'admit' " /* plant:desk-admit-only */
      + "AND (" + own + " OR ((" + named + " OR " + byOrg + ") AND id NOT IN (SELECT licence FROM licence_exclusions WHERE person = ?5))) "; /* plant:desk-excluded */
    const took = "(IFNULL(owner = ?5, 0) AND trial_ends IS NULL AND " + tookOver("licences.id", "?5") + ")", stays = "(SELECT id FROM seat_stays_on)";
    const row = await db.prepare("WITH seat_stays_on AS MATERIALIZED (SELECT id FROM licences WHERE id = (SELECT licence FROM seats WHERE person = ?5) AND trial_ends IS NULL AND " + admits + "AND " + room + ") "
      + "SELECT " + LICENCE_COLUMNS + ", " + room + " AS room FROM licences WHERE " + admits
      + "ORDER BY (IFNULL(id <> " + stays + ", 0) AND " + took + ") ASC, " /* plant:owner-seat-stays */
      + "(?8 = 1 AND trial_ends IS NULL AND IFNULL(owner = ?5, 0) AND " + room + " AND EXISTS (SELECT 1 FROM seats s0 JOIN licences t0 ON t0.id = s0.licence "
      + "WHERE s0.person = ?5 AND s0.proved_at > 0 AND t0.owner = ?5 AND t0.trial_ends IS NOT NULL)) DESC, " /* plant:desk-own-paid-over-trial */
      /* Studio's check, as before the one seat, leaves the person's own Studio trial for any paid licence admitting them with a seat free. */
      + "(?8 = 1 AND ?10 = 1 AND trial_ends IS NULL AND " + room + " AND EXISTS (SELECT 1 FROM seats s1 JOIN licences t1 ON t1.id = s1.licence "
      + "WHERE s1.person = ?5 AND s1.proved_at > 0 AND t1.owner = ?5 AND t1.trial_ends IS NOT NULL AND NOT (substr(IFNULL(t1.trial_unit, ''), 1, "
      + DESK_TRIAL.length + ") = '" + DESK_TRIAL + "'))) DESC, " /* plant:studio-paid-over-trial */
      + "(?8 = 1 AND NOT " + DESK_TRIAL_ROW + " " /* plant:desk-renew-holds */
      + "AND id IN (SELECT licence FROM seats WHERE person = ?5 AND proved_at > 0 "
      + "AND proved_at > ?1 - ?7 AND seen_at > ?1 - licences.grace_days * ?6)) DESC, " /* plant:desk-renew-stays */ /* plant:desk-renew-window */
      /* Studio's sign-in, as before the one seat, takes a paid licence the person owns first, where it has a seat free. */
      + "(?10 = 1 AND trial_ends IS NULL AND IFNULL(owner = ?5, 0) AND " + room + ") DESC, " /* plant:studio-own-paid-first */
      /* A desk's, where no seat of theirs on another's paid licence would be moved by it (stays), alike... */
      + "(?8 = 0 AND ?10 = 0 AND trial_ends IS NULL AND IFNULL(owner = ?5, 0) AND " + room + " AND IFNULL(id = " + stays + ", 1)) DESC, " /* plant:desk-own-paid-first */
      /* ...and where the ownership passed to them and no seat of theirs stays elsewhere, at a renewal too. */
      + "(" + took + " AND " + room + ") DESC, " /* plant:desk-took-first */
      + "(NOT (trial_ends IS NOT NULL AND owner = ?5) AND " + room + ") DESC, " /* plant:desk-room-first */
      + "(?8 = 1 AND " + DESK_TRIAL_ROW + " AND owner = ?5 AND id IN (SELECT licence FROM seats WHERE person = ?5 AND proved_at > 0)) DESC, " /* plant:desk-renew-stays-trial */
      + "(NOT " + DESK_TRIAL_ROW + " AND trial_ends IS NOT NULL AND owner = ?5 AND " + room + ") DESC, "
      /* A licence not their own with no seat free for them comes after every running licence of their own but the desk's trial, whichever id is
         newer; the desk's trial stays last, a fresh sign-in's fallback (ownTrialFirst) and never a quiet renewal's. */
      + DESK_TRIAL_ROW + " ASC, (NOT " + room + " AND NOT IFNULL(owner = ?5, 0)) ASC, "
      + "(trial_ends IS NULL) DESC, " + named + " DESC, paid_until DESC, id DESC LIMIT 1") /* plant:desk-named-first */
      .bind(now, s.provider, PERSON + s.person, asColleague(s), s.person, DAY, PROOF_MS, renew ? 1 : 0, kept, studio ? 1 : 0).first();
    /* Studio's quiet check, as before the one seat, hands a running trial of the person's own where the licence has no room for them. */
    if (renew && studio && row && row.room === 0 && !isTrial(row)) return (await ownStudioTrial(db, s.person, now)) || row; /* plant:studio-check-trial-when-full */
    if (renew || !row) return row; /* plant:desk-renew-no-trial */
    if (studio) return row.room === 0 && !(isTrial(row) && row.owner === s.person) ? (await ownStudioTrial(db, s.person, now)) || row : row; /* plant:studio-trial-when-full */
    return ownTrialFirst(row, s.person) ? (await ownDeskTrial(db, s.person, now)) || row : row;
  }
  /* STUDIO'S LICENCE: the one the desk's choice gives, the person's one trial included, whichever program started it (Studio's sign-in
     makes a desk trial of theirs Studio's: startTrial). With nothing running, a licence the person owns or leads that has ended, so Studio
     says it ended rather than starting a trial. */
  async function studioLicence(db, s, now, renew) {
    const row = await deskLicence(db, s, now, renew, true);
    return row || db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE refunded = 0 AND seat_source = 'admit' AND NOT " + DESK_TRIAL_ROW + " AND "
      + leadsOn("?1", "licences.id") + " ORDER BY (trial_ends IS NULL) DESC, paid_until DESC, trial_ends DESC, id DESC LIMIT 1").bind(s.person).first(); /* plant:studio-ended */
  }
  /* THE LICENCE A PERSON'S ONE SEAT FOLLOWS at Studio's quiet check: on a licence whose seats follow Entra, the one the seat is on, while it
     is; else Studio's choice. `seat` {licence, source} the person's seat, where they hold one. */
  async function seatLicence(db, s, seat, now, renew) {
    if (seat && seat.source === "entra") return db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE id = ?1 AND refunded = 0").bind(seat.licence).first(); /* plant:seat-licence-entra */
    return studioLicence(db, s, now, renew === undefined ? true : renew);
  }
  /* A TRIAL OF THE PERSON'S OWN FIRST, for the licence a sign-in chose that has no seat free for them (DESK_ROOM), whatever admits them (the
     decisions, the vendor's to overturn: "a newcomer whose organisation's licence is full works on their own fourteen days", then "by
     organisation or by name alike"). Such a choice gives way to a running trial of their own, and a desk's fresh sign-in starts the desk's
     trial once; a person whose trials are used up waits. A trial of their own is never such a choice. */
  const isTrial = row => row.trial_ends !== null && row.trial_ends !== undefined;
  const isDeskTrial = row => isTrial(row) && typeof row.trial_unit === "string" && row.trial_unit.slice(0, DESK_TRIAL.length) === DESK_TRIAL;
  /* THE DESK'S OWN TRIAL FIRST, for the licence a desk's sign-in chose: any licence with no seat free for them (DESK_ROOM) gives way to their
     own desk trial while it runs, and a fresh sign-in starts that trial where the person had no trial (startTrial). The desk's own trial is
     never such a choice. */
  const ownTrialFirst = (row, person) => row.room === 0 && !isDeskTrial(row); /* plant:desk-trial-when-full */
  const ownDeskTrial = (db, person, now) => db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE owner = ?1 AND refunded = 0 AND trial_ends > ?2 "
    + "AND " + DESK_TRIAL_ROW + " LIMIT 1").bind(person, now).first(); /* plant:own-desk-trial-running */
  /* The person's own running trial, whichever program started it. */
  const ownStudioTrial = (db, person, now) => db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE owner = ?1 AND refunded = 0 "
    + "AND trial_ends > ?2 ORDER BY trial_ends DESC, id DESC LIMIT 1").bind(person, now).first(); /* plant:own-trial-either */

  /* A SEAT THAT STILL HOLDS: the seat `s` on licence `l` seen within the licence's
     grace, or with room for it there, counted as takeSeat counts (others seen within the grace and proved within the window), or its
     person's owning the licence, whose seat always finds room. A seat that does not, the quiet check answers as a released key's (s44d), so
     the grant fetch, a lead's acts and the doors handed give it nothing either. The placeholders name now, a day, and the two windows'
     starts (PROOF_DAYS', ENTRA_PROOF_DAYS'). */
  /* SEEN WITHIN THE GRACE holds only where the staying rule keeps the seat (the cold review's finding 4): in a reduction, a person seen lately but
     outside the seats in force is a released key's, as the quiet check answers them, and the grant fetch and a leader's acts give them nothing.
     `s` must not be stayingPersons' own alias. */
  const seatKept = (s, NOW, D, FRESH, FRESH_ENTRA) => "(" + s + ".person IN (" + stayingPersons(s + ".licence", NOW, "(CASE l.seat_source WHEN 'entra' THEN " + FRESH_ENTRA
    + " ELSE " + FRESH + " END)") + ") OR l.owner = " + s + ".person " /* plant:seat-holds-staying */
    + "OR (SELECT COUNT(*) FROM seats o WHERE o.licence = " + s + ".licence AND o.person <> " + s + ".person AND o.seen_at > " + NOW
    + " - l.grace_days * " + D + " AND o.proved_at > (CASE l.seat_source WHEN 'entra' THEN " + FRESH_ENTRA + " ELSE " + FRESH + " END)) < " + inForceCol("seats", "l.id", NOW, "l") + ")"; /* plant:lead-holds-in-force */
  const seatHolds = (s, NOW, D, FRESH, FRESH_ENTRA) => "(" + heldRoom(s + ".licence", s + ".person", NOW, D) + " OR " + seatKept(s, NOW, D, FRESH, FRESH_ENTRA) + ")";

  /* THE LICENCE A KEY LEADS, for person/admit, person/withdraw, person/list, seat/list, seat/free and seat/stay: a key bound by sign-in through a person
     with a seat on it proved within PROOF_DAYS, the licence not refunded, who holds the team leader role there (leadsOn). Whether that person may
     act as the licence's own authority is adminOf's alone. The owner is held to the same seat, so an owner freed, lapsed or gone from the
     provider acts on nothing. Null for any other key. */
  /* A KEY SEATED ON ITS LICENCE NOW, over bindings b and licences l: leadOf's conditions but the team leader role, ?2 the start of PROOF_DAYS,
     ?3 of ENTRA_PROOF_DAYS, ?4 now and ?5 a day. */
  const KEY_SEATED = "1 "
    /* A LICENCE NO LONGER RUNNING IS LED BY NOBODY (review 48's finding 2, the words: "lead/name and leadOf require a running
       licence"): paid past now, grace included, or a trial not ended; so no lead act, a naming above all, is taken on one that has ended. */
    + "AND ((l.trial_ends IS NULL AND l.paid_until > ?4) OR l.trial_ends > ?4) " /* plant:lead-of-running */
    + "AND b.person IS NOT NULL AND l.refunded = 0 AND EXISTS (SELECT 1 FROM seats s WHERE " /* plant:lead-owner */
    + "s.person = b.person AND s.licence = b.licence AND " + KEY_PROOF("s", "b") + " > ?2) " /* plant:admit-lead */
    + "AND EXISTS (SELECT 1 FROM seats h WHERE h.person = b.person AND h.licence = b.licence AND " + seatHolds("h", "?4", "?5", "?2", "?3") + ") " /* plant:lead-holds */
    + "AND (l.seat_source = 'admit' OR EXISTS (SELECT 1 FROM seats e WHERE e.person = b.person AND e.licence = b.licence AND " + KEY_PROOF("e", "b") + " > ?3)) "; /* plant:entra-lead-of */
  const leadOf = (db, lead, now) => db.prepare("SELECT b.licence AS licence, b.person AS person "
    + "FROM bindings b JOIN licences l ON l.id = b.licence WHERE b.lead = ?1 AND " + KEY_SEATED
    + "AND " + leadsOn("b.person", "b.licence")) /* plant:lead-of-named */
    .bind(lead, now - PROOF_MS, now - ENTRA_PROOF_MS, now, DAY).first();
  /* The key's licence and person where KEY_SEATED holds, whatever role the person has there; null for any other key. */
  const keySeated = (db, lead, now) => db.prepare("SELECT b.licence AS licence, b.person AS person "
    + "FROM bindings b JOIN licences l ON l.id = b.licence WHERE b.lead = ?1 AND " + KEY_SEATED)
    .bind(lead, now - PROOF_MS, now - ENTRA_PROOF_MS, now, DAY).first();

  /* THE ONE AUTHORITY GATE: the owner or administrator is the licence's final authority over everyone on it, whether or not any team has a
     leader, and a leader's delegated power adds to that authority without replacing it. Every act taken with the licence's own authority asks
     this, and nothing else, whether the asker holds it: on an ordinary licence, the key leadOf admits (`mine` where the route read it), or any
     key on its licence now (keySeated), bound through the person who owns the licence, "owner", or one of its co-administrators, "coadmin",
     while it has an owner. It never asks whether a team has a leader. A team leader's acts on their own team are theirs by delegation and
     are not judged here. What only the owner may do is ownerAllows' alone. ONLY ON THE LICENCE THE REQUEST NAMES (namedOf): never inferred
     from the key, so an act naming none is admitted by nobody. {licence, person, via, owner} or null. */
  /* A LICENCE WITH NO OWNER (its owner's erasure): the gate admits nobody to act, so every act that needs an owner waits until a
     co-administrator takes the ownership (owner/take); `reading` (READS: the Administration tab's reads and owner/take itself) admits that
     licence's co-administrators, with `owner` null (ownerlessOf). Where only the missing owner refused the asker, c.ownerless is set, so the
     gate's refusal says so (gateRefused). */
  async function adminOf(c, lead, mine, reading) {
    const L = await namedOf(c, lead);
    if (L === null) return null; /* plant:admin-names-licence */
    await requestMet(c, L, lead);
    const m = mine === undefined ? await keySeated(c.db, lead, c.now) : mine;
    if (m && m.licence === L) { /* plant:admin-on-named */
      const own = await c.db.prepare("SELECT 1 AS o FROM licences WHERE id = ?1 AND owner = ?2 AND seat_source = 'admit'").bind(m.licence, m.person).first(); /* plant:gate-owner */
      if (own) return { licence: m.licence, person: m.person, via: "owner", owner: m.person };
      const co = await c.db.prepare("SELECT l.owner AS owner FROM co_admins a JOIN licences l ON l.id = a.licence WHERE a.licence = ?1 AND a.person = ?2 "
        + "AND a.became_at IS NOT NULL AND l.seat_source = 'admit' AND l.owner IS NOT NULL").bind(m.licence, m.person).first(); /* plant:gate-coadmin */
      if (co) return { licence: m.licence, person: m.person, via: "coadmin", owner: co.owner };
    }
    /* AN ADMINISTRATOR WITHOUT A SEAT there (rule 7): a key whose own proof and its administrator's proof (admin_proofs) are both fresh, as
       KEY_PROOF judges a seat's, on the licence named, running and paid, that its person still owns or co-administers. Counted by no seat,
       and admitted to nothing a seat gates. */
    const p = await c.db.prepare("SELECT ap.licence AS licence, ap.person AS person, l.owner AS owner, CASE WHEN l.owner = ap.person THEN 'owner' ELSE 'coadmin' END AS via "
      + "FROM admin_proofs ap LEFT JOIN bindings b ON b.lead = ap.lead JOIN licences l ON l.id = ap.licence "
      + "WHERE ap.lead = ?1 AND ap.licence = ?4 AND ((b.lead IS NULL AND ap.proved_at > ?2) /* plant:proof-alone */ OR (b.person = ap.person AND " + KEY_PROOF("ap", "b") + " > ?2)) AND l.refunded = 0 AND l.seat_source = 'admit' AND l.owner IS NOT NULL "
      + "AND l.trial_ends IS NULL AND l.paid_until > ?3 "
      + "AND (l.owner = ap.person OR EXISTS (SELECT 1 FROM co_admins a WHERE a.licence = ap.licence AND a.person = ap.person AND a.became_at IS NOT NULL)) "
      + "LIMIT 1").bind(lead, c.now - PROOF_MS, c.now, L).first(); /* plant:gate-admin-proof */
    /* With no owner, its co-administrator reads and takes it; one owned since the arms above read it is answered here to the take alone (as
       "owned"), so this arm never stands in for the arms above. */
    if (!p) {
      const o = await ownerlessOf(c, L, m, lead);
      if (o && (o.owner ? reading === TAKES : reading === READS || reading === TAKES)) return o; /* plant:gate-ownerless-reads */
      if (o && !o.owner) c.ownerless = true;
      if (!o && await proofEnded(c, L, lead)) c.unproved = true; /* plant:gate-proof-ended */
    }
    return p ? { licence: p.licence, person: p.person, via: p.via, owner: p.owner } : null;
  }
  const READS = "reads", TAKES = "takes";
  /* AN ADMINISTRATOR WHOSE PROOF ENDED: key `lead` holds a proof of its person on licence L, or the binding such a proof is read with, past PROOF_DAYS
     or ended by a sign-out, nobody else on the key, L ordinary, paid or on trial and running, and that person still owns or co-administers it. A
     sign-in gives them the act back; anyone else is told they do not administer it. */
  const proofEnded = async (c, L, lead) => !!(await c.db.prepare("SELECT 1 AS e FROM licences l JOIN (SELECT person, proved_at FROM admin_proofs WHERE lead = ?1 AND licence = ?2 "
    + "UNION ALL SELECT b.person, b.proved_at FROM bindings b WHERE b.lead = ?1 AND (b.licence = ?2 OR EXISTS (SELECT 1 FROM admin_proofs a WHERE a.lead = ?1 AND a.licence = ?2 "
    + "AND a.person = b.person))) h WHERE l.id = ?2 AND h.proved_at <= ?3 AND l.refunded = 0 AND l.seat_source = 'admit' "
    + "AND ((l.trial_ends IS NULL AND l.paid_until > ?4) OR l.trial_ends > ?4) "
    + "AND (l.owner = h.person OR EXISTS (SELECT 1 FROM co_admins a WHERE a.licence = l.id AND a.person = h.person AND a.became_at IS NOT NULL)) " /* plant:proof-ended-admin */
    + "AND NOT EXISTS (SELECT 1 FROM bindings b WHERE b.lead = ?1 AND b.person IS NOT h.person) LIMIT 1").bind(lead, L, c.now - PROOF_MS, c.now).first());
  /* A CO-ADMINISTRATOR OF A LICENCE WITH NO OWNER, on licence L the request names: the key's person, seated there now (`m`, as the gate's
     first arm reads it) or by an administrator's own proof as its last arm reads one, a co-administrator who has become one of L, an ordinary
     licence not refunded, paid and running, whose owner was erased. {licence, person, via: "coadmin", owner: null} or null; `owner` names the
     owner where one took it since the gate's first arms read none, so the asker is answered as the co-administrator they now are. */
  const ownerlessOf = async (c, L, m, lead) => {
    const P = m && m.licence === L ? m.person : ((await c.db.prepare("SELECT ap.person AS person FROM admin_proofs ap LEFT JOIN bindings b ON b.lead = ap.lead "
      + "WHERE ap.lead = ?1 AND ap.licence = ?3 AND ((b.lead IS NULL AND ap.proved_at > ?2) OR (b.person = ap.person AND " + KEY_PROOF("ap", "b") + " > ?2))") /* plant:ownerless-proof */
      .bind(lead, c.now - PROOF_MS, L).first()) || {}).person;
    if (!P) return null;
    /* Only a co-administrator who has become one: none is ever added without an owner, so a purchase key's licence, with no owner by design,
       has none and is never taken. */
    const r = await c.db.prepare("SELECT l.owner AS owner FROM co_admins a JOIN licences l ON l.id = a.licence WHERE a.licence = ?1 AND a.person = ?2 AND a.became_at IS NOT NULL " /* plant:ownerless-coadmin */
      + "AND l.seat_source = 'admit' " /* plant:ownerless-admit */
      + "AND l.refunded = 0 " /* plant:ownerless-refunded */
      + "AND l.trial_ends IS NULL " /* plant:ownerless-trial */
      + "AND l.paid_until > ?3").bind(L, P, c.now).first(); /* plant:ownerless-of */
    return r ? { licence: L, person: P, via: "coadmin", owner: r.owner } : null;
  };
  /* AN ADMINISTRATOR'S OWN PROOF, written at their Studio sign-in or renewal on key `lead`: one row per paid licence that person owns
     or co-administers, proved now. */
  /* A key proves one person at a time: another person's proofs on it go first, so a shared computer's next sign-in never acts as the last. */
  /* A sign-in's are written in the batch that spends its token (`on`), those Sign out everywhere ended (proved_at 0) among them. */
  const ADMINISTERED = P => "l.seat_source = 'admit' AND l.refunded = 0 AND l.trial_ends IS NULL AND (l.owner = " + P + " OR EXISTS (SELECT 1 FROM co_admins a WHERE a.licence = l.id AND a.person = " + P
    + " AND a.became_at IS NOT NULL))";
  const adminProofs = (person, lead, now, on) => [
    q => "DELETE FROM admin_proofs WHERE lead = " + q(lead) + " AND (person <> " + q(person) + " OR proved_at = 0) AND " + on(q), /* plant:admin-proof-one-person */
    q => { const P = q(person); return "INSERT INTO admin_proofs (lead, licence, person, proved_at) SELECT " + q(lead) + ", l.id, " + P + ", " + q(now) + " FROM licences l WHERE " + ADMINISTERED(P) + " AND " + on(q)
      + " ON CONFLICT (lead, licence) DO UPDATE SET person = excluded.person, proved_at = excluded.proved_at"; }];
  /* What follows it, and a renewal, proves again only a proof that stands, and adds one for a licence administered since. */
  const adminProved = (c, person, lead) => c.db.prepare("INSERT INTO admin_proofs (lead, licence, person, proved_at) SELECT ?1, l.id, ?2, ?3 FROM licences l "
    + "WHERE " + ADMINISTERED("?2")
    /* Only for a key still proved: one ended since the call read it gains none. */
    + " AND EXISTS (SELECT 1 FROM bindings WHERE lead = ?1 AND person = ?2 AND proved_at > 0)" /* plant:admin-proof-key-held */
    + " ON CONFLICT (lead, licence) DO UPDATE SET person = excluded.person, proved_at = excluded.proved_at"
    + " WHERE admin_proofs.proved_at > 0") /* plant:admin-proof-ended-stays */
    .bind(lead, person, c.now).run(); /* plant:admin-proof-written */
  /* THE OWNER'S OWN, the one test of it: an act only the owner takes (`whom` undefined: renewing, transferring, paying for or closing the
     licence) passes for the owner alone, and an act on a person (`whom`, as the service keys them) passes unless a co-administrator takes it
     on the owner. The directory's administrator, on a licence with no co-administrators, is judged as before. */
  const ownerAllows = (admin, whom) => (whom === undefined ? !!admin && admin.via === "owner" /* plant:owner-only */
    : !admin || admin.via !== "coadmin" || whom !== admin.owner); /* plant:owner-untouched */
  /* Making or unmaking a co-administrator never names the owner, whoever asks (rule 2): the owner is above the co-administrators. */
  const notOwner = (admin, whom) => whom !== admin.owner; /* plant:coadmin-not-owner */
  /* The answer to an act ownerAllows refuses: nothing is written. */
  const ownersOnly = () => answer(403, { ok: false, reason: "owner" });
  /* A TEAM LEADER ON AN ADMINISTRATOR: `by`, neither the owner of L nor its co-administrator, acting on P, a co-administrator of L. Such an act
     (a withdrawal, a seat freed) is refused "administrator", nothing written: only the owner or another administrator takes it. */
  const leaderOnAdmin = async (db, L, by, P) => !await liftsRemoval(db, L, by)
    && !!(await db.prepare("SELECT 1 AS c FROM co_admins WHERE licence = ?1 AND person = ?2 AND became_at IS NOT NULL").bind(L, P).first());
  const aboveLeader = () => answer(403, { ok: false, reason: "administrator" });
  /* THE ASKER ?3 STILL ADMINISTERS licence ?1, the owner or a co-administrator who has become one, read inside a batch's own statement; a licence
     whose owner was erased between the gate and the batch has no administrator for an owner's act. */
  const ADMIN_STILL = "(EXISTS (SELECT 1 FROM licences WHERE id = ?1 AND owner IS NOT NULL) " /* plant:admin-still-owned */
    + "AND (EXISTS (SELECT 1 FROM licences WHERE id = ?1 AND owner = ?3) OR EXISTS (SELECT 1 FROM co_admins s WHERE s.licence = ?1 "
    + "AND s.person = ?3 AND s.became_at IS NOT NULL)))";
  /* WHO ASKS A ROUTE A TEAM LEADER OR THE GATE MAY ANSWER: the key leadOf admits, else the one the gate admits, as `mine`; a co-administrator
     who leads no team is answered there as the owner would be, each act on a person still judged by ownerAllows. */
  const leaderOrAdmin = async (c, lead, reading) => {
    const mine = await leadOf(c.db, lead, c.now);
    if (mine && (c.ref === null || mine.licence === await namedOf(c, lead))) return mine;
    return adminOf(c, lead, undefined, reading);
  };
  /* THE LICENCE THE REQUEST NAMES (c.ref, its public reference), as one of the asking key's own: the licence it is bound to, or one an
     administrator's own proof on it names (admin_proofs). Null where none is named or it is none of these; read once per request. */
  async function namedOf(c, lead) {
    if (c.ref === null || c.ref === undefined) return null;
    if (c.named !== undefined) return c.named;
    const rows = await c.db.prepare("SELECT licence FROM bindings WHERE lead = ?1 AND licence IS NOT NULL UNION SELECT licence FROM admin_proofs WHERE lead = ?1 "
      + "UNION SELECT licence FROM directory_cards WHERE lead = ?1")
      .bind(lead).all();
    c.named = null;
    for (const r of rows.results) if (await refOf(c.cfg, r.licence) === c.ref) { c.named = r.licence; break; }
    return c.named;
  }
  /* The bytes a route signs, with the licence it names as their last line (requests.mjs licenceLine). */
  const namedBytes = (c, bytes) => (c.ref === null || c.ref === undefined ? bytes : new Uint8Array([...bytes, ...new TextEncoder().encode("\nlicence:" + c.ref)]));
  /* IN WHOSE NAME AN ACT IS WRITTEN: a co-administrator's in the owner's, so each row naming a lead (an admission, a team falling to the
     owner, a seat freed as the owner frees one) reads as the owner's own act leaves it; adminAct records who took it. */
  const actsAs = (mine, admin) => (admin && admin.via === "coadmin" ? { licence: mine.licence, person: admin.owner } : mine);
  /* THE DIRECTORY'S ADMINISTRATOR, READING (seat/list, its find, org/teams, org/people): on the licence the request names, whose seats follow Entra and
     which runs, the key keySeated admits there whose person's latest proved sign-in held Etiuda.Admin (persons.roles), or a key bound to
     nothing holding that licence's administrator's card proved within ENTRA_PROOF_DAYS (directory_cards). It admits one act, the choice of whose
     figures team leaders see (statsByEntra); every other takes a fresh token (adminByToken). {licence, person, via: "directory", owner} or null. */
  async function directoryOf(c, lead) {
    const id = await namedOf(c, lead);
    if (id === null) return null;
    const l = await c.db.prepare("SELECT owner FROM licences WHERE id = ?1 AND seat_source = 'entra' AND refunded = 0 AND trial_ends IS NULL AND paid_until > ?2")
      .bind(id, c.now).first();
    if (!l) return null;
    const m = await keySeated(c.db, lead, c.now);
    const who = m && m.licence === id
      ? await c.db.prepare("SELECT person FROM persons WHERE person = ?1 AND (roles & " + ROLE_BITS.admin + ") <> 0").bind(m.person).first() /* plant:dir-role */
      : await c.db.prepare("SELECT person FROM directory_cards d WHERE lead = ?1 AND licence = ?2 AND proved_at > ?3 "
        + "AND NOT EXISTS (SELECT 1 FROM bindings WHERE lead = ?1) " /* plant:dir-card-unbound */
        /* A proved sign-in after the card whose roles lack Etiuda.Admin ends it, whichever key it came by. */
        + "AND NOT EXISTS (SELECT 1 FROM persons p WHERE p.person = d.person AND p.signed_at > d.proved_at AND (p.roles & " + ROLE_BITS.admin + ") = 0)") /* plant:dir-card-role */
        .bind(lead, id, c.now - ENTRA_PROOF_MS).first(); /* plant:dir-card */
    return who ? { licence: id, person: who.person, via: "directory", owner: l.owner } : null;
  }
  /* WHO CHOOSES WHOSE FIGURES TEAM LEADERS SEE where the seats follow Entra, on the licence the request names: its directory's administrator,
     as directoryOf knows them, or its owner where one is named. The log names them as it names the directory's other acts. */
  async function statsByEntra(c, lead) {
    const dir = await directoryOf(c, lead);
    if (dir) return { licence: dir.licence, person: dir.person, via: "admin" };
    const L = await namedOf(c, lead), m = L === null ? null : await keySeated(c.db, lead, c.now);
    if (!m || m.licence !== L) return null;
    const own = await c.db.prepare("SELECT 1 AS o FROM licences WHERE id = ?1 AND owner = ?2 AND seat_source = 'entra'").bind(L, m.person).first();
    return own ? { licence: L, person: m.person, via: "owner" } : null; /* plant:stats-entra-owner */
  }
  /* THE GATE'S DIRECTORY ARM, for a licence whose seats follow Entra: the call carries the person's ID token and the licence service's access
     token, signed under the Studio key b.lead over `bytes`, which name both tokens' hashes and the seed, and is judged as licence/admin judges
     the administrator's card: a first sign-in's token bound to that key and the seed, else a refreshed one issued within RENEW_IAT_MS; spent
     once; its tenant's licence the one acted on; the access token's roles holding Etiuda.Admin. No seat is asked for. {admin} or {no}, the
     answer to give. */
  /* `want`, where given, is the licence the request names: one other than the directory's is refused "no-licence" before the token is spent. */
  async function adminByToken(c, b, bytes, want) {
    const no = await signedOk(c.db, c.cfg, bytes, b.lead, b.sig, b.t, c.now);
    if (no) return { no: await unsigned(c, no) };
    if (await signedOver(c)) return { no: slowDown() };
    const providers = providersOf(c.env);
    if (!providers) return { no: unavailable() };
    const p = providers.get(b.provider);
    if (!p) return { no: badToken() };
    const j = await judgeToken(b.idToken, p, providers, c.now);
    if (!j) return { no: badToken() };
    if (b.seed !== undefined ? j.nonce === null || j.nonce !== await Q.signinNonce(boundTo(c, b.lead), b.seed)
      : c.now - j.iat * 1000 > RENEW_IAT_MS) return { no: badToken() }; /* plant:gate-token-fresh */
    if (await keyOnly(c, b.lead)) return { no: slowDown() };
    const s = await personOf(c.cfg, j);
    if (c.own && c.own.row && c.own.row.person !== s.person) return { no: badToken() };
    await requestsSeen(c, s.person, true);
    const ent = await entraLicence(c.db, s);
    const r = ent ? await rolesIn(b, p, j, c.now) : null;
    if (r && r.no) return { no: r.no };
    if (ent && want !== null && want !== undefined && await refOf(c.cfg, ent.id) !== want) return { no: noLicence() }; /* plant:everywhere-token-named */
    const spentId = await tokenSpend(c.cfg, await Q.tokenHash(b.idToken), j.exp);
    if (!await spendOnly(c.db, spentId, c.now)) return { no: badToken() };
    if (!ent) return { no: noLicence() };
    if (!r.roles || !r.roles.has(ROLE.admin)) return { no: answer(403, { ok: false, reason: "no-role" }) }; /* plant:gate-admin-role */
    return { admin: { licence: ent.id, person: s.person, via: "admin" } };
  }
  /* THE SEATS FOUND BY NAME OR ADDRESS (seat/list with q): the gate's own, at most FIND_MAX seats held now on the asker's licence, by
     pseudonym, code, name and address, the team each was placed on ({team, label}, the first by id, or null), whether each leads a team,
     is a co-administrator or the owner, and whether there are more. One read of FIND_MAX + 1 rows, so a licence of thousands answers as
     one of ten. */
  async function seatsFound(c, lead, q, dir) {
    const admin = dir || await adminOf(c, lead, undefined, READS); /* plant:seat-find-gate */
    if (!admin) return gateRefused(c);
    const L = admin.licence;
    const rows = (await c.db.prepare("SELECT s.person AS person, s.code AS code, p.name AS name, p.address AS address, " + leadsOn("s.person", "s.licence") + " AS leader, "
      + "EXISTS (SELECT 1 FROM co_admins a WHERE a.licence = s.licence AND a.person = s.person AND a.became_at IS NOT NULL) AS coadmin, "
      + "(SELECT MIN(t.team) FROM admitted_by t WHERE t.licence = s.licence AND t.person = s.person) AS team "
      + "FROM seats s JOIN persons p ON p.person = s.person WHERE s.licence = ?1 AND s.proved_at > 0 "
      + "AND (instr(' ' || COALESCE(p.search_name, ''), ' ' || ?2) > 0 OR substr(COALESCE(p.search_address, ''), 1, length(?2)) = ?2) " /* plant:seat-find-match */
      + "ORDER BY p.search_name, s.person LIMIT " + (FIND_MAX + 1)).bind(L, q).all()).results; /* plant:seat-find-limit */
    const seats = [], named = await teamNames(c.db, c.env, rows.map(r => [L, r.team]));
    for (const r of rows.slice(0, FIND_MAX)) seats.push(Object.assign({ person: await personOutOf(c.cfg, L, r.person), code: r.code,
      name: typeof r.name === "string" ? r.name : null, address: typeof r.address === "string" ? r.address : null,
      team: typeof r.team === "string" ? { team: r.team, label: named(L, r.team) } : null, leader: r.leader === 1, /* plant:seat-find-team */
      you: r.person === admin.person }, r.person === admin.owner ? { owner: true } : {}, r.coadmin === 1 ? { coadmin: true } : {}));
    return answer(200, { ok: true, seats, more: rows.length > FIND_MAX });
  }

  /* One seat as an administrator's list names it (seat/list, whole or a page): `made` the day each team leader was made, `teams` their sizes. */
  async function adminSeatRow(c, mine, row, teams, made, r) {
    return Object.assign({ person: await personOutOf(c.cfg, mine.licence, r.person), code: r.code, /* plant:seat-list-person */
      name: typeof r.name === "string" ? r.name : null, address: typeof r.address === "string" ? r.address : null,
      seen: r.seen_at > 0 ? dayOf(r.seen_at) : null, proved: r.proved_at > 0 ? dayOf(r.proved_at) : null, you: r.person === mine.person,
      leader: r.leader === 1, team: teams.get(r.person) || 0 }, r.person === row.owner ? { owner: true } : {}, /* plant:seat-list-leader */
      r.leader === 1 && r.person !== row.owner && made.get(r.person) > 0 ? { namedAt: dayOf(made.get(r.person)) } : {}); /* plant:seat-list-named-at */
  }

  /* WHAT AN ADMINISTRATOR'S LIST OF SEATS ADDS beyond the seats (seat/list, whole or its first page): whether colleagues' desks are seated by
     the organisation, how the gate admitted the asker (`as`), the co-administrators, what lapsed and an open transfer. */
  async function seatListExtras(c, mine, admin, row) {
    /* The licence's co-administrators: each one by pseudonym, with the name and address kept and the day they became one; each still pending
       by its handle and the day it was added. A transfer still open names its new owner. `as` is how the gate admitted the asker. */
    const coadmins = [];
    for (const r of (await c.db.prepare("SELECT a.person AS person, a.address AS keyed, a.added_at AS added, a.became_at AS became, p.name AS name, p.address AS address "
      + "FROM co_admins a LEFT JOIN persons p ON p.person = a.person WHERE a.licence = ?1 ORDER BY a.added_at, a.person, a.address").bind(mine.licence).all()).results)
      coadmins.push(r.became !== null ? { person: await personOutOf(c.cfg, mine.licence, r.person), name: typeof r.name === "string" ? r.name : null,
        address: typeof r.address === "string" ? r.address : null, since: dayOf(r.became) }
        : { coadmin: await handleOf(c.cfg, "coadmin", mine.licence, r.keyed), added: dayOf(r.added), lapses: dayOf(r.added + PENDING_MS) }); /* plant:seat-list-coadmins */
    const move = await c.db.prepare("SELECT to_person, asked_at FROM ownership_moves WHERE licence = ?1 AND kind = 'transfer' AND " + MOVE_OPEN).bind(mine.licence).first();
    /* What lapsed, each by its own handle and the day: a transfer, to the owner alone, by the pseudonym, name and address it was to; an
       address, to every administrator, by its pending handle (the service keeps no address but keyed, so Studio says the one it typed). */
    const lapsed = [];
    for (const r of (await c.db.prepare("SELECT l.id AS id, l.person AS person, l.address AS keyed, l.at AS at, p.name AS name, p.address AS address "
      + "FROM admin_lapses l LEFT JOIN persons p ON p.person = l.person WHERE l.licence = ?1 ORDER BY l.at, l.id").bind(mine.licence).all()).results)
      if (r.person === null || admin.via === "owner") /* plant:lapse-owner-only */
        lapsed.push(Object.assign({ lapse: await handleOf(c.cfg, "lapse", mine.licence, String(r.id)), at: dayOf(r.at) },
          r.person !== null ? { to: await personOutOf(c.cfg, mine.licence, r.person), name: typeof r.name === "string" ? r.name : null,
            address: typeof r.address === "string" ? r.address : null } : { coadmin: await handleOf(c.cfg, "coadmin", mine.licence, r.keyed) }));
    const to = move && await c.db.prepare("SELECT name, address FROM persons WHERE person = ?1").bind(move.to_person).first();
    /* Who took the ownership of this licence after its owner's erasure, each line the asker's own, by its handle, the taker's pseudonym,
       name and address kept, and the day, named only where there is one; and whether the licence has no owner, said to a co-administrator the gate's ownerless arm admitted. */
    const notes = [];
    for (const r of (await c.db.prepare("SELECT n.id AS id, n.taker AS taker, n.at AS at, p.name AS name, p.address AS address FROM owner_notes n LEFT JOIN persons p ON p.person = n.taker "
      + "WHERE n.licence = ?1 AND n.person = ?2 AND n.kind = 'take' ORDER BY n.at, n.id").bind(mine.licence, admin.person).all()).results) /* plant:notes-own */
      notes.push({ note: await handleOf(c.cfg, "note", mine.licence, String(r.id)), by: await personOutOf(c.cfg, mine.licence, r.taker),
        name: typeof r.name === "string" ? r.name : null, address: typeof r.address === "string" ? r.address : null, at: dayOf(r.at) });
    return Object.assign({ orgDesks: row.org_desks === 1, as: admin.via, coadmins, lapsed }, notes.length ? { notes } : {},
      admin.via === "coadmin" && admin.owner === null ? { noOwner: true } : {},
      admin.via === "coadmin" && admin.owner !== null ? await awayOf(c, admin) : {},
      move ? { transfer: { to: await personOutOf(c.cfg, mine.licence, move.to_person), name: to && typeof to.name === "string" ? to.name : null,
        address: to && typeof to.address === "string" ? to.address : null, asked: dayOf(move.asked_at), lapses: dayOf(move.asked_at + PENDING_MS) } } : {});
  }

  /* THE LIST OF SEATS A PAGE AT A TIME (seat/list with `page`): SEAT_PAGE rows of what the whole list answers the same asker, by the person's own
     key, which nothing changes, so whoever is on the licence throughout is on exactly one page whatever joins, leaves or moves between two.
     `next` seals the last row's key, absent on the last page. An administrator's row also names the person's team ({team, label} or null, as
     the search's rows), and the first page alone carries `counts` and seatListExtras, so a later page reads its own rows and no more. */
  async function seatPage(c, lead, mine, dir, page) {
    const L = mine.licence, after = page === "" ? [L, "seat/list", ""] : await orgCursorOpen(c.cfg.hmac, page);
    if (!after || after[0] !== L || after[1] !== "seat/list") return malformed(); /* plant:seat-page-cursor */
    const row = await c.db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE id = ?1").bind(L).first();
    const admin = dir || await adminOf(c, lead, mine, READS);
    /* A team leader is answered the leaders and the co-administrators alone, as the whole list answers one. */
    const VIEW = admin ? "" : " WHERE x.proved_at > 0 AND (x.leader = 1 OR x.coadmin = 1)"; /* plant:seat-page-view */
    const ROWS = "SELECT s.person AS person, s.code AS code, s.seen_at AS seen_at, s.proved_at AS proved_at, p.name AS name, p.address AS address, "
      + leadsOn("s.person", "s.licence") + " AS leader, "
      + "EXISTS (SELECT 1 FROM co_admins a WHERE a.licence = s.licence AND a.person = s.person AND a.became_at IS NOT NULL) AS coadmin, "
      + "(SELECT MIN(t.team) FROM admitted_by t WHERE t.licence = s.licence AND t.person = s.person) AS team "
      + "FROM seats s LEFT JOIN persons p ON p.person = s.person WHERE s.licence = ?1 AND s.person > ?2"; /* plant:seat-page-after */
    const got = (await c.db.prepare("SELECT x.* FROM (" + ROWS + ") x" + VIEW + " ORDER BY x.person LIMIT " + (SEAT_PAGE + 1)).bind(L, after[2]).all()).results;
    const rows = got.slice(0, SEAT_PAGE), last = rows[rows.length - 1];
    const made = new Map((await c.db.prepare("SELECT person, at FROM lead_names WHERE licence = ?1").bind(L).all()).results.map(n => [n.person, n.at]));
    /* The owner's team counts everyone no other leader admitted, so it alone reads the whole licence; another leader's reads its own admissions. */
    const teams = await teamSizes(c.db, row, c.now, rows.some(r => r.person === row.owner) ? null : rows.filter(r => made.has(r.person)).map(r => r.person));
    const seats = [];
    if (!admin) {
      for (const r of rows) seats.push(Object.assign({ person: await personOutOf(c.cfg, L, r.person), you: r.person === mine.person, leader: r.leader === 1 },
        r.person === row.owner ? { owner: true } : {}, r.person === mine.person ? { team: teams.get(r.person) || 0 } : {}, r.coadmin === 1 ? { coadmin: true } : {}));
    } else {
      const named = await teamNames(c.db, c.env, rows.map(r => [L, r.team]));
      for (const r of rows) seats.push(Object.assign(await adminSeatRow(c, mine, row, teams, made, r),
        { onTeam: typeof r.team === "string" ? { team: r.team, label: named(L, r.team) } : null })); /* plant:seat-page-team */
    }
    const first = page === "" ? { counts: await seatCounts(c.db, row, c.now) } : {};
    if (admin && page === "") { /* plant:seat-page-extras */
      await c.db.batch(pendingLapse(c.db, c.now, L));
      Object.assign(first, await seatListExtras(c, mine, admin, row));
    }
    return answer(200, Object.assign({ ok: true, seats }, first, got.length > SEAT_PAGE ? { next: await cursorSeal(c.cfg.hmac, [L, "seat/list", last.person]) } : {}));
  }

  /* THE ORGANISATION'S READS (org/teams, org/people): for the owner, a co-administrator or the directory's administrator reading, never a team
     leader; then the page asked, its cursor sealed for this licence and this route. {admin, after} or {no}. */
  async function orgGate(c, bytesOf) {
    const b = c.body;
    if (!exactly(b, ["lead", "page", "t", "sig"]) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))
        || typeof b.page !== "string" || (b.page !== "" && !CURSOR_RE.test(b.page))) return { no: malformed() };
    const no = await signedOk(c.db, c.cfg, namedBytes(c, bytesOf({ lead: b.lead, page: b.page, t: b.t })), b.lead, b.sig, b.t, c.now);
    if (no) return { no: await unsigned(c, no) };
    if (await keyOver(c, b.lead, b.page !== "" ? "page" : undefined)) return { no: slowDown() };
    const dir = await directoryOf(c, b.lead);
    if (!dir && await managedKey(c.db, b.lead)) return { no: managed() };
    const admin = dir || await adminOf(c, b.lead, undefined, READS);
    if (!admin) return { no: gateRefused(c) };
    const after = b.page === "" ? null : await orgCursorOpen(c.cfg.hmac, b.page);
    if (b.page !== "" && (!after || after[0] !== admin.licence || after[1] !== c.route)) return { no: malformed() };
    return { admin, after };
  }
  /* THE TEAMS OF LICENCE L, read so that no statement pairs every team with every admission: each team recorded
     there, or brought by a leader who sets its door there, not ended, with a door, a left team or an admission; and each whole team's order
     that still names no team, by the order. `looseOf` gives each former leader's teams on which their admissions naming no team count, as
     Change team leader's ON counts them (moveMembers): a team no order waits on, on a licence not following Entra, whose leader sets no door
     of another team here. */
  async function orgTeamsOf(c, L, entra) {
    const listed = (await c.db.prepare("WITH d AS (SELECT DISTINCT team FROM doors WHERE licence = ?1), "
      + "a AS (SELECT DISTINCT team, CASE WHEN team IS NULL THEN lead END AS lead FROM admitted_by WHERE licence = ?1), "
      + "k AS (SELECT team, person, at FROM teams WHERE licence = ?1 AND ended_at = 0 "
      + "UNION SELECT t.team, t.person, t.at FROM doors td JOIN bindings tb ON tb.lead = td.lead JOIN teams t ON t.team = td.team AND t.person = tb.person "
      + "WHERE td.licence = ?1 AND t.ended_at = 0) "
      + "SELECT k.team AS team, k.person AS person, k.at AS since FROM k WHERE k.team IN (SELECT team FROM d) OR k.team IN (SELECT team FROM teams_left WHERE licence = ?1) "
      + "OR k.team IN (SELECT team FROM a WHERE team IS NOT NULL) OR k.person IN (SELECT lead FROM a WHERE lead IS NOT NULL)").bind(L).all()).results
      .filter(r => DOOR_TEAM_RE.test(String(r.team)));
    const waits = (await c.db.prepare("SELECT o.id AS id, o.team AS team, o.from_person AS person, o.to_person AS toPerson, o.at AS at, "
      + "p.name AS toName, (SELECT t.at FROM teams t WHERE t.team = o.team) AS since FROM move_orders o LEFT JOIN persons p ON p.person = o.to_person WHERE o.licence = ?1 AND o.whole = 1 AND o.to_team IS NULL "
      + "ORDER BY o.at, o.id").bind(L).all()).results.filter(r => DOOR_TEAM_RE.test(String(r.team)));
    const waiting = new Map(waits.map(r => [r.team, r]));
    const doorsOf = new Map();
    for (const r of (await c.db.prepare("SELECT DISTINCT ob.person AS person, od.team AS team FROM doors od JOIN bindings ob ON ob.lead = od.lead AND ob.licence = od.licence "
      + "WHERE od.licence = ?1").bind(L).all()).results) { if (!doorsOf.has(r.person)) doorsOf.set(r.person, new Set()); doorsOf.get(r.person).add(r.team); }
    const seen = new Set(), all = [];
    for (const r of listed.filter(x => !waiting.has(x.team)).concat(waits)) if (!seen.has(r.team)) { seen.add(r.team); all.push(r); }
    const loose = [];
    for (const r of all) if (!entra && r.person !== null && !waiting.has(r.team) && [...(doorsOf.get(r.person) || [])].every(t => t === r.team)) loose.push([r.person, r.team]);
    return { all, waiting, loose: JSON.stringify(loose) };
  }
  /* WHO IS ON WHICH TEAM of L: (person, team) pairs, an admission naming a team, or naming none where its leader's team counts it (looseOf);
     of every admission, or of the persons in the JSON list `persons` alone. */
  /* For named persons each arm starts from them: started from the leaders it reads every person once for each leader. */
  const ORG_ON = persons => persons
    ? "SELECT a.person AS person, a.team AS team FROM json_each(?3) p CROSS JOIN admitted_by a ON a.licence = ?1 AND a.person = p.value WHERE a.team IS NOT NULL"
      + " UNION SELECT a.person AS person, json_extract(j.value, '$[1]') AS team FROM json_each(?3) p CROSS JOIN admitted_by a ON a.licence = ?1 AND a.person = p.value "
      + "AND a.team IS NULL CROSS JOIN json_each(?2) j ON json_extract(j.value, '$[0]') = a.lead"
    : "SELECT a.person AS person, a.team AS team FROM admitted_by a WHERE a.licence = ?1 AND a.team IS NOT NULL"
      + " UNION SELECT a.person AS person, json_extract(j.value, '$[1]') AS team FROM json_each(?2) j JOIN admitted_by a ON a.licence = ?1 "
      + "AND a.lead = json_extract(j.value, '$[0]') AND a.team IS NULL";

  /* A SEAT FREED, the statements seat/free writes in one batch, for person P on mine.licence as mine.person frees it (FREES_DESK): the seat
     unseen (the first statement, RETURNING the person where it was this asker's to free), the gate's row for `act`, its desks named freed
     and unseen, the removal stamped, its Studio keys named freed and their proofs ended, and a team leader's teams falling to the
     asker, and where a team waits for them (`waits`, ordersTo) its order put back. The person's company store there is kept, and counts from the
     next daily run (storeEnds). */
  function seatFreeStatements(c, mine, admin, P, leader, act, waits) {
    const freesAt = FREES_DESK.replace(/\?[123]/g, m => ({ "?1": "?2", "?2": "?1", "?3": "?4" }[m]));
    const keysAt = FREES_DESK.replace(/\?[123]/g, m => ({ "?1": "?1", "?2": "?2", "?3": "?4" }[m]));
    return [
        c.db.prepare("UPDATE seats SET seen_at = 0, proved_at = 0 WHERE person = ?1 AND licence = ?2 AND " + FREES_DESK
          + " RETURNING person").bind(P, mine.licence, mine.person), /* plant:free-unseen */
      ].concat(admin && act ? [adminAct(c, admin, act, { whom: P, when: "changes() > 0" })] : [], [ /* plant:gate-row-free-desk */
        c.db.prepare("INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, desk_key, " + FREED_AT("?4") + ", " + deskFreedUntil(FREED_AT("?4")) + " FROM desk_keys WHERE person = ?1 AND licence = ?2 AND " + FREES_DESK + " AND " + NOBODY_ELSE_ON_KEY /* plant:free-shared */
          + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED).bind(P, mine.licence, mine.person, c.now), /* plant:free-freed */
        c.db.prepare("UPDATE desk_keys SET seen_at = 0 WHERE person = ?1 AND licence = ?2 AND " + FREES_DESK).bind(P, mine.licence, mine.person), /* plant:free-desks */
        removalStamp(c.db, mine.licence, P, c.now, null, { cond: freesAt, vals: [mine.person] }), /* plant:removal-free-desk */
        statementOf(c.db, stayGone(P, mine.licence, q => FREES_DESK.replace(/\?([123])/g, (m, n) => q([P, mine.licence, mine.person][n - 1])))),
        /* Their Studio keys named freed, and their keys' proofs ended, on the same condition (finding 2). */
        freedLeadKeys(c.db, P, mine.licence, c.now, keysAt, [mine.person]),
        removedLead(c.db, P, mine.licence, c.now, keysAt, [mine.person]), /* plant:free-removed */
        endedLeadKeys(c.db, P, mine.licence, c.now, keysAt, [mine.person]), /* plant:free-person-ends-keys */
      ], leader ? unnamed(c.db, mine.licence, P, mine.person) : [], /* plant:free-unnames */
      waits && admin ? ordersOver(c, admin, P) : []); /* plant:lost-free */
  }
  /* A PERSON REMOVED FROM A LICENCE (person/remove; licence_exclusions): whether they are excluded there; whether `by` may add them again,
     the owner or a co-administrator, which lifts it (`lifted`); and the refusal every admission they would otherwise take answers. */
  const removedOn = (db, L, P) => db.prepare("SELECT 1 AS x FROM licence_exclusions WHERE licence = ?1 AND person = ?2").bind(L, P).first();
  const liftsRemoval = (db, L, by) => db.prepare("SELECT 1 AS a FROM licences l WHERE l.id = ?1 AND (l.owner = ?2 OR EXISTS (SELECT 1 FROM co_admins a "
    + "WHERE a.licence = ?1 AND a.person = ?2 AND a.became_at IS NOT NULL))").bind(L, by).first(); /* plant:lifts-admin */
  const removedByName = async (c, L, pseudonym) => {
    const rows = await c.db.prepare("SELECT x.person AS person, p.provider AS provider FROM licence_exclusions x JOIN persons p ON p.person = x.person "
      + "WHERE x.licence = ?1").bind(L).all();
    for (const r of rows.results) if (await personOutOf(c.cfg, L, r.person) === pseudonym) return r;
    return null;
  };
  const lifted = (db, L, P) => db.prepare("DELETE FROM licence_exclusions WHERE licence = ?1 AND person = ?2").bind(L, P);
  /* The lift inside a take's own batch, on that batch's condition `when`, so a take refused or not done lifts nothing (placeStatements' `lifts` alike). */
  const liftedWhen = (db, L, P, when) => statementOf(db, q => "DELETE FROM licence_exclusions WHERE licence = " + q(L) + " AND person = " + q(P) + " AND " + when(q));
  const removedAnswer = extra => answer(403, Object.assign({ ok: false, reason: "removed" }, extra || {}));
  /* The invitations waiting for the person a fresh Studio sign-in proves, as signin/desk lists them; {} where none waits. */
  const waitingFor = async (c, s) => {
    const list = await invitedOf(c.db, c.env, c.cfg, { person: s.person, provider: s.provider, org: s.personal ? null : s.org,
      address: s.keep && s.keep.address ? await addressKeyed(c.cfg, s.keep.address) : null, vouched: !!s.keep && s.keep.vouched === 1 }, c.now);
    return list.length ? { invited: list } : {};
  };
  /* When a person was last removed from a running ordinary licence, 0 where from none, read by a sign-in that would otherwise fall back to their
     own trial or to nothing. */
  const removedAnywhere = async (db, P, now) => (await db.prepare("SELECT MAX(x.at) AS at FROM licence_exclusions x JOIN licences l ON l.id = x.licence WHERE x.person = ?1 "
    + "AND l.refunded = 0 AND l.seat_source = 'admit' AND ((l.trial_ends IS NULL AND l.paid_until > ?2) OR l.trial_ends > ?2)").bind(P, now).first()).at || 0;
  /* AN OWNERSHIP MOVE STILL OPEN: not done, refused or made void; at most one per licence (ownership_moves_open). */
  const MOVE_OPEN = "done_at IS NULL AND refused_at IS NULL AND void_at IS NULL";
  /* A TRANSFER COMPLETES at the new owner's next signed-in open (rule 6): a quiet check, sign-in or renewal of a key proved through `person`,
     for each open transfer to them whose licence the asker still owns and on which they are still a co-administrator. One batch: the move
     done, the owner swapped, the new owner's co-administrator row gone and the old owner made one, the old owner kept a team leader so their
     teams stand, and the act written with the new owner its actor and no `whom`, as owner/take's: the old owner's erasure must not take it, which
     says whose the subscription is not (pay.mjs buyerFacts). Anything else leaves the move open. Answers the ids of the licences moved,
     so the same call's answer names the new owner as the owner (ownership 14). */
  async function ownerMoved(c, person) {
    const moved = new Set();
    const open = await c.db.prepare("SELECT id, licence, from_person AS person FROM ownership_moves WHERE to_person = ?1 AND kind = 'transfer' AND " + MOVE_OPEN
      + " AND asked_at > ?2").bind(person, c.now - PENDING_MS).all(); /* plant:transfer-done-read */ /* plant:transfer-lapses */
    for (const m of open.results) {
      const DONE = "EXISTS (SELECT 1 FROM ownership_moves WHERE id = ?1 AND done_at = ?2)";
      const res = await c.db.batch([
        c.db.prepare("UPDATE ownership_moves SET done_at = ?2 WHERE id = ?1 AND " + MOVE_OPEN + " AND EXISTS (SELECT 1 FROM licences WHERE id = ?3 AND owner = ?4 "
          + "AND seat_source = 'admit' AND refunded = 0) AND EXISTS (SELECT 1 FROM co_admins WHERE licence = ?3 AND person = ?5 AND became_at IS NOT NULL)")
          .bind(m.id, c.now, m.licence, m.person, person),
        c.db.prepare("UPDATE licences SET owner = ?4 WHERE id = ?3 AND " + DONE).bind(m.id, c.now, m.licence, person), /* plant:transfer-done-owner */
        c.db.prepare("DELETE FROM co_admins WHERE licence = ?3 AND person = ?4 AND " + DONE).bind(m.id, c.now, m.licence, person),
        c.db.prepare("INSERT INTO co_admins (licence, person, added_by, added_at, became_at) SELECT ?3, ?4, ?5, ?2, ?2 WHERE " + DONE + " ON CONFLICT DO NOTHING")
          .bind(m.id, c.now, m.licence, m.person, person), /* plant:transfer-done-coadmin */
        c.db.prepare("INSERT INTO lead_names (licence, person, named_by, at) SELECT ?3, ?4, ?5, ?2 WHERE " + DONE + " ON CONFLICT DO NOTHING")
          .bind(m.id, c.now, m.licence, m.person, person), /* plant:transfer-done-leads */
        adminAct(c, { licence: m.licence, person, via: "coadmin" }, "owner/transfer:done", {
          when: "EXISTS (SELECT 1 FROM ownership_moves WHERE id = ?9 AND done_at = ?8)", vals: [m.id] }),
        /* A former owner to whom it had passed is no longer told it is theirs. */
        c.db.prepare("DELETE FROM owner_notes WHERE licence = ?3 AND person = ?4 AND kind = 'became' AND " + DONE).bind(m.id, c.now, m.licence, m.person), /* plant:became-passed-on */
        /* The new owner pressed nothing, so they are told it is theirs, as one whose request passed is. */
        c.db.prepare("INSERT INTO owner_notes (licence, person, taker, at, kind) SELECT ?3, ?4, ?5, ?2, 'became' WHERE " + DONE).bind(m.id, c.now, m.licence, person, m.person), /* plant:transfer-told */
      ]);
      if (res[0].meta.changes === 1) moved.add(m.licence);
    }
    return moved;
  }
  /* WHEN PERSON `P` LAST SIGNED IN, on any computer and in either program (SQL, ms; 0 where nothing says): the newest of their own row's times, which each
     proved sign-in and renewal and, for an owner, each token judged good (requestsSeen) write, and of every seat's, key's, computer's and desk's proof.
     Signing out and a seat freed set a proof to 0, never the person's own row. */
  const SEEN_AT = P => "MAX(" + ["SELECT MAX(signed_at, owner_seen) FROM persons WHERE person = ", "SELECT MAX(proved_at) FROM seats WHERE person = ", "SELECT MAX(proved_at) FROM bindings WHERE person = ",
    "SELECT MAX(proved_at) FROM admin_proofs WHERE person = ", "SELECT MAX(MAX(proved_at, fresh_at)) FROM computers WHERE person = ", "SELECT MAX(signed_at) FROM person_desks WHERE person = "].map(q => "COALESCE((" + q + P + "), 0)").join(", ") + ")";
  /* A REQUEST CAN STAND on licence L, owned by `owner`, for `asker`, at `now` (SQL): an ordinary paid licence that runs, still theirs, the asker still a
     co-administrator. */
  const standsFor = (L, owner, asker, now) => "(EXISTS (SELECT 1 FROM licences q WHERE q.id = " + L + " AND q.owner = " + owner + " AND q.seat_source = 'admit' AND q.refunded = 0 "
    + "AND q.trial_ends IS NULL AND q.paid_until > " + now + ") AND EXISTS (SELECT 1 FROM co_admins a WHERE a.licence = " + L + " AND a.person = " + asker + " AND a.became_at IS NOT NULL))";
  const REQUEST_STANDS = standsFor("?1", "?2", "?3", "?4");
  const REQUEST_COLUMNS = "id, licence, from_person AS owner, to_person AS asker, asked_at AS at, week_at AS week, mail, lang";
  /* WHEN A REQUEST PASSES: once the day its OWNER_REFUSE_DAYS end on is over (UTC), counted from `week`, the ask or the email that went late, so not
     within the day every text names; and only where the owner was emailed (mail 'sent'). */
  const weekOver = week => (Math.floor((week + OWNER_REFUSE_MS) / DAY) + 1) * DAY;
  /* The owner signed in since: no proof newer than OWNER_AWAY_DAYS before the ask can stand when one is written, so one that does came with it or after. */
  const ownerBack = async (c, m) => (await c.db.prepare("SELECT " + SEEN_AT("?1") + " AS at").bind(m.owner).first()).at > m.at - OWNER_AWAY_MS; /* plant:request-seen */
  const requestOn = (c, L) => c.db.prepare("SELECT " + REQUEST_COLUMNS + " FROM ownership_moves WHERE licence = ?1 AND kind = 'request' AND " + MOVE_OPEN).bind(L).first();
  const transferOpen = (c, L) => c.db.prepare("SELECT 1 AS o FROM ownership_moves WHERE licence = ?1 AND kind = 'transfer' AND " + MOVE_OPEN).bind(L).first();
  /* The lines a request leaves, one each to the owner and to who asked, only where the statement before them wrote its row. */
  const requestTold = (c, m, toOwner, toAsker) => c.db.prepare("INSERT INTO owner_notes (licence, person, taker, at, kind) SELECT ?1, column1, column2, ?2, column3 "
    + "FROM (VALUES (?3, ?4, ?5), (?4, ?3, ?6)) WHERE changes() > 0").bind(m.licence, c.now, m.owner, m.asker, toOwner, toAsker);
  /* THE OWNER SIGNED IN, so the request is over, written with its row and both told. */
  const requestEnded = (c, m) => c.db.batch([
    c.db.prepare("UPDATE ownership_moves SET refused_at = ?2 WHERE id = ?1 AND " + MOVE_OPEN).bind(m.id, c.now),
    adminAct(c, { licence: m.licence, person: m.owner, via: "owner" }, "owner/request:refused", { whom: m.asker, when: "changes() > 0" }),
    requestTold(c, m, "asked", "ended"),
  ]);
  /* THE REQUEST OPEN ON LICENCE L, MET BY ANY CALL ABOUT IT: made void where it can no longer stand, ended where the owner signed in since (ownerBack), and once
     its week is over (weekOver) passed in one batch whose first statement judges all of that again: the asker the owner and no more a co-administrator, the
     old owner one and still a team leader, the act written as a transfer's is (ownerMoved), both told. A call by the owner's own Studio (`lead`), whose
     sign-in is not renewed yet, passes nothing. Answers the new owner where it passed. */
  async function requestMet(c, L, lead) {
    const m = await requestOn(c, L);
    if (!m) return null;
    const dead = await c.db.prepare("UPDATE ownership_moves SET void_at = ?4 WHERE id = ?5 AND " + MOVE_OPEN + " AND NOT " + REQUEST_STANDS).bind(L, m.owner, m.asker, c.now, m.id).run();
    if (dead.meta.changes > 0) return null;
    if (await ownerBack(c, m)) { await requestEnded(c, m); return null; }
    if (m.mail !== "sent" || c.now < weekOver(m.week)) return null;
    if (lead && await c.db.prepare("SELECT 1 AS o FROM bindings WHERE lead = ?1 AND person = ?2 UNION SELECT 1 FROM admin_proofs WHERE lead = ?1 AND person = ?2").bind(lead, m.owner).first()) return null; /* plant:request-own-key */
    const DONE = "EXISTS (SELECT 1 FROM ownership_moves WHERE id = ?1 AND done_at = ?2)";
    const res = await c.db.batch([
      c.db.prepare("UPDATE ownership_moves SET done_at = ?4 WHERE id = ?5 AND " + MOVE_OPEN + " AND week_at = ?6 AND mail = 'sent' AND " + REQUEST_STANDS + " AND " + SEEN_AT("?2") + " <= asked_at - " + OWNER_AWAY_MS)
        .bind(L, m.owner, m.asker, c.now, m.id, m.week), /* plant:request-mail-sent */
      adminAct(c, { licence: L, person: m.asker, via: "coadmin" }, "owner/request:done", { when: "changes() > 0" }),
      requestTold(c, m, "passed", "became"),
      /* As at a transfer: the line that it is theirs can still stand, its thirty days counted from the quiet check that completed one. */
      c.db.prepare("DELETE FROM owner_notes WHERE licence = ?3 AND person = ?4 AND kind = 'became' AND " + DONE).bind(m.id, c.now, L, m.owner), /* plant:became-request-passed */
      c.db.prepare("UPDATE licences SET owner = ?4 WHERE id = ?3 AND " + DONE).bind(m.id, c.now, L, m.asker),
      c.db.prepare("DELETE FROM co_admins WHERE licence = ?3 AND person = ?4 AND " + DONE).bind(m.id, c.now, L, m.asker),
      c.db.prepare("INSERT INTO co_admins (licence, person, added_by, added_at, became_at) SELECT ?3, ?4, ?5, ?2, ?2 WHERE " + DONE + " ON CONFLICT DO NOTHING").bind(m.id, c.now, L, m.owner, m.asker),
      c.db.prepare("INSERT INTO lead_names (licence, person, named_by, at) SELECT ?3, ?4, ?5, ?2 WHERE " + DONE + " ON CONFLICT DO NOTHING").bind(m.id, c.now, L, m.owner, m.asker),
    ]);
    return res[0].meta.changes === 1 ? m.asker : null;
  }
  /* PERSON `person` AT A CALL OF THEIR OWN, with a token the provider vouches for where `proved`: it is kept as an owner's latest sign-in and ends each
     request open on a licence they own, whatever the call answers after; one on the licence they are seated on or ask for is met. Answers whether one
     passed to them. */
  async function requestsSeen(c, person, proved) {
    let mine = false;
    if (proved) await c.db.prepare("UPDATE persons SET owner_seen = ?2 WHERE person = ?1 AND owner_seen < ?2 AND EXISTS (SELECT 1 FROM licences WHERE owner = ?1)").bind(person, c.now).run(); /* plant:request-owner-seen */
    for (const m of (await c.db.prepare("SELECT " + REQUEST_COLUMNS + " FROM ownership_moves WHERE kind = 'request' AND " + MOVE_OPEN
      + " AND (from_person = ?1 OR to_person = ?1 OR licence IN (SELECT licence FROM seats WHERE person = ?1))").bind(person).all()).results)
      if (m.owner === person) { if (proved) await requestEnded(c, m); } /* plant:request-owner-back */
      else if (await requestMet(c, m.licence) === person) mine = true;
    return mine;
  }
  /* WHAT A CO-ADMINISTRATOR IS TOLD OF AN OWNER WHO DOES NOT SIGN IN, and nobody else: `away`, since when and for how many days, and the `request` open for
     the ownership, who asked, until when and how its email went. Nothing where none could be asked for: the owner cannot be emailed, or transfers it. */
  async function awayOf(c, admin) {
    const r = await c.db.prepare("SELECT " + SEEN_AT("?2") + " AS at FROM licences WHERE id = ?1 AND owner = ?2 AND seat_source = 'admit' AND refunded = 0 AND trial_ends IS NULL AND paid_until > ?3")
      .bind(admin.licence, admin.owner, c.now).first();
    if (!r || !(r.at > 0) || c.now - r.at < OWNER_AWAY_MS) return {};
    const m = await requestOn(c, admin.licence);
    if (!m && (await transferOpen(c, admin.licence) || (await ownerReach(c, admin.owner)).no)) return {}; /* plant:request-hidden */
    const who = m && await c.db.prepare("SELECT name, address FROM persons WHERE person = ?1").bind(m.asker).first();
    return Object.assign({ away: { since: dayOf(r.at), days: Math.floor((c.now - r.at) / DAY) } },
      m ? { request: { by: await personOutOf(c.cfg, admin.licence, m.asker), name: who && typeof who.name === "string" ? who.name : null, address: who && typeof who.address === "string" ? who.address : null,
        you: m.asker === admin.person, asked: dayOf(m.at), ends: dayOf(m.week + OWNER_REFUSE_MS), mail: m.mail } } : {});
  }
  /* A CO-ADMINISTRATOR ADDED BY ADDRESS BECOMES ONE (rule 4) at their person's Studio sign-in with that address vouched by the provider, as an
     invitation's safeguard reads one (inviteSafe): every pending row for the address, on an ordinary licence they do not own, takes the
     person, and one left where they already are a co-administrator or the owner goes. */
  async function coadminsBecome(c, s) {
    if (!s.keep || s.keep.vouched !== 1 || !s.keep.address) return; /* plant:coadmin-vouched */
    const key = await addressKeyed(c.cfg, s.keep.address);
    await c.db.batch([
      /* A row added after the person's removal is the owner's or an administrator's re-add, which lifts the removal as a re-add by name does;
         one from the removal's own instant or before (a race; removal deletes the rest) does not. */
      c.db.prepare("DELETE FROM licence_exclusions WHERE person = ?2 AND licence IN (SELECT a.licence FROM co_admins a WHERE a.address = ?1 AND a.became_at IS NULL "
        + "AND a.added_at > ?3 - " + PENDING_MS + " AND a.added_at > licence_exclusions.at)").bind(key, s.person, c.now), /* plant:coadmin-readd-lifts */
      c.db.prepare("UPDATE OR IGNORE co_admins SET person = ?2, address = NULL, became_at = ?3 WHERE address = ?1 AND became_at IS NULL AND added_at > ?3 - " + PENDING_MS + " " /* plant:pending-lapses */
        /* A licence with no owner (its owner's erasure) makes no one an administrator until someone takes it: the row waits. */
        + "AND NOT EXISTS (SELECT 1 FROM licences l WHERE l.id = co_admins.licence AND (l.owner IS ?2 OR l.owner IS NULL OR l.seat_source <> 'admit')) " /* plant:coadmin-become-ownerless */
        + "AND NOT EXISTS (SELECT 1 FROM licence_exclusions x WHERE x.licence = co_admins.licence AND x.person = ?2) "
        + "AND NOT EXISTS (SELECT 1 FROM coadmin_revokes v WHERE v.licence = co_admins.licence AND v.person = ?2 AND v.at >= co_admins.added_at)") /* plant:coadmin-become-revoked */
        .bind(key, s.person, c.now), /* plant:coadmin-become */
      c.db.prepare("DELETE FROM co_admins WHERE address = ?1 AND became_at IS NULL AND (EXISTS (SELECT 1 FROM co_admins o WHERE o.licence = co_admins.licence "
        + "AND o.person = ?2) OR EXISTS (SELECT 1 FROM licences l WHERE l.id = co_admins.licence AND l.owner IS ?2) "
        + "OR EXISTS (SELECT 1 FROM coadmin_revokes v WHERE v.licence = co_admins.licence AND v.person = ?2 AND v.at >= co_admins.added_at))").bind(key, s.person),
    ]);
  }

  /* ONE ROW FOR AN ACT THE GATE LET THROUGH (admin_acts): the act, who took it and how the gate admitted them, whom it touched where that is a
     person, the team, what else it named (an ask's id, a kind or a switch), and when. Persons as the service keys them, never a name, nor an address
     even keyed: one waiting on an address says so by naming nobody. A statement for
     the act's own batch, so the row and the act are written together or not at all; `o.when`, SQL over ?1 (the licence) and ?9 on (`o.vals`),
     holds it to the act having taken effect, `changes() > 0` reading the statement just before it. */
  const adminAct = (c, admin, act, o) => c.db.prepare("INSERT INTO admin_acts (licence, act, actor, via, whom, team, what, at) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8"
    + (o && o.when ? " WHERE " + o.when : "")).bind(admin.licence, act, admin.person, admin.via, (o && o.whom) || null, (o && o.team) || null,
    (o && o.what) || null, c.now, ...((o && o.vals) || [])); /* plant:gate-row */
  /* THE ORDERS TO SOMEBODY AN ADMINISTRATOR'S ACT LEAVES NO TEAM LEADER (ordersLost): put back by that act, never run out of time, each with a row as the
     order back writes one (moveBack), of what move_ended says ended now. */
  const ordersOver = (c, admin, person) => ordersLost(c.db, admin.licence, person, c.now, "back").concat([ /* plant:over-back */
    c.db.prepare("INSERT INTO admin_acts (licence, act, actor, via, whom, team, what, at) SELECT e.licence, CASE e.whole WHEN 1 THEN 'team/leader' ELSE 'team/move' END, ?3, ?4, e.from_person, e.team, e.id, e.at "
      + "FROM move_ended e WHERE e.licence = ?1 AND e.to_person = ?2 AND e.how = 'back' AND e.at = ?5 ORDER BY e.id").bind(admin.licence, person, admin.person, admin.via, c.now)]); /* plant:over-row */
  /* The row placed before a batch's last statement, the SELECT a route reads its answer from. */
  const beforeLast = (stmts, row) => stmts.slice(0, -1).concat([row], stmts.slice(-1));

  /* SIGN OUT EVERYWHERE, for a call the gate (adminOf, or its directory arm) has already let through: each person named by their pseudonym
     on the licence, all of them found there or the call is no-seat and nothing is written; then one batch per person, with its own row
     (`rowOf`, the route's adminAct for that person). */
  const SIGNOUT_PERSONS_MAX = 50;
  /* Who Sign out everywhere may name on L: a seat, a bound key, a desk, an administrator's proof or card there. */
  const signOutOn = c => L => c.db.prepare("SELECT person FROM seats WHERE licence = ?1 UNION SELECT person FROM bindings WHERE licence = ?1 "
    + "AND person IS NOT NULL UNION SELECT person FROM desk_keys WHERE licence = ?1 UNION SELECT person FROM admin_proofs WHERE licence = ?1 "
    + "UNION SELECT person FROM directory_cards WHERE licence = ?1").bind(L).all(); /* plant:everywhere-here */
  async function signOutEverywhere(c, admin, persons, rowOf) {
    const L = admin.licence, here = await signOutOn(c)(L);
    const byOut = new Map();
    for (const r of here.results) byOut.set(await personOutOf(c.cfg, L, r.person), r.person);
    if (!persons.every(p => byOut.has(p))) return noSeatHere(); /* plant:everywhere-found */
    /* A co-administrator signs out anyone but the owner, as every act on a person (ownerAllows); nothing is written otherwise. */
    if (!persons.every(p => ownerAllows(admin, byOut.get(p)))) return ownersOnly(); /* plant:everywhere-owner */
    const waits = await ordersTo(c.db, L, persons.map(p => byOut.get(p)));
    for (const p of persons) await c.db.batch(signOutStatements(c, admin, byOut.get(p), waits.has(byOut.get(p))).concat([rowOf(byOut.get(p))])); /* plant:everywhere-row */
    return answer(200, { ok: true });
  }

  /* The trials person ?1 may have been left on for want of a seat on licence ?2: the one they wait after (departures 'no-seat', kept for a month alone), and
     its owner's, once over, unless they wait after it for another licence; while it runs a seat there is their own. A wait for another licence older than that
     month is not seen here, and ends with this removal. The owner themselves is never taken off a licence of theirs. */
  const LEFT_ON = now => "licence IN (SELECT d.licence FROM departures d WHERE d.person = ?1 AND d.to_licence = ?2 AND d.why = 'no-seat'"
    + " UNION " + TRIAL_BEFORE("?2") /* plant:left-after-month */
    + " AND bt.trial_ends <= " + now /* plant:left-trial-over */
    + " AND NOT EXISTS (SELECT 1 FROM departures o WHERE o.licence = bt.id AND o.person = ?1 AND o.why = 'no-seat' AND o.to_licence <> ?2)" /* plant:left-other-wait */
    + ")";
  /* WHAT A PERSON TAKEN OFF LICENCE ?2 LEFT ON A TRIAL IT HAD NO SEAT FOR THEM AFTER (LEFT_ON, read before the departures go): their computers' places and
     Studio keys there, seated since or not, named freed on ?2, where the trial's teams are now; every team there is told of a computer with no place on ?2. One
     with a place of theirs there is named by that place's own freeing while they are seated there, at its own instant, and never at an earlier one; one
     somebody else holds a place on, on either licence, by none. */
  const freedLeft = (db, P, L, now) => [
    db.prepare("INSERT INTO freed_desks (licence, desk_key, at, until) SELECT ?2, desk_key, " + FREED_AT("?3") + ", " + deskFreedUntil(FREED_AT("?3")) + " FROM desk_keys WHERE person = ?1 AND " + LEFT_ON("?3") + " AND " + NOBODY_ELSE_ON_KEY
      + " AND NOT EXISTS (SELECT 1 FROM desk_keys h WHERE h.licence = ?2 AND h.desk_key = desk_keys.desk_key AND ((h.person = ?1 AND EXISTS (SELECT 1 FROM seats e WHERE e.person = ?1 AND e.licence = ?2)) " /* plant:remove-left-seated */
      + "OR (h.person <> ?1 AND h.seen_at > 0)))" /* plant:remove-left-shared */
      + " UNION ALL SELECT ?2, lead, " + KEY_FREED_AT("?3") + ", " + KEY_FREED_AT("?3") + " + " + KEY_FREED_MS + " FROM bindings WHERE person = ?1 AND " + LEFT_ON("?3") /* plant:remove-left-studio */
      + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = MAX(freed_desks.at, excluded.at), " + FREED_UNTIL_MERGED).bind(P, L, now),
    /* Then their seat and places there end: a later order would carry them back (attach.mjs step 5), and two people with no seat who share a computer would
       each keep the other's from being named. */
    db.prepare("UPDATE seats SET seen_at = 0, proved_at = 0 WHERE person = ?1 AND " + LEFT_ON("?3")).bind(P, L, now), /* plant:left-seat-ends */
    db.prepare("UPDATE desk_keys SET seen_at = 0 WHERE person = ?1 AND " + LEFT_ON("?3")).bind(P, L, now), /* plant:left-places-end */
    /* And the day of the removal on the trial, where that freed seat is: signed in since, they take a seat as they are accepted (placeStatements' FREED). */
    db.prepare("INSERT INTO removals (licence, person, at) SELECT licence, ?1, ?3 FROM (SELECT licence FROM departures WHERE person = ?1 AND to_licence = ?2 AND why = 'no-seat' "
      + "UNION SELECT licence FROM seats WHERE person = ?1 AND " + LEFT_ON("?3") + ") WHERE 1"
      + " ON CONFLICT (licence, person) DO NOTHING").bind(P, L, now), /* plant:left-removal */
  ];
  /* Then the proofs of their Studio keys there, and the wait itself; after removedLead too, which reads the proofs to name an instant past them. */
  const leftOver = (db, P, L, now) => [
    db.prepare("UPDATE bindings SET proved_at = 0 WHERE person = ?1 AND " + LEFT_ON("?3")).bind(P, L, now), /* plant:left-keys-end */
    db.prepare("DELETE FROM departures WHERE person = ?1 AND to_licence = ?2 AND why = 'no-seat'").bind(P, L), /* plant:left-wait-ends */
  ];

  /* A PERSON REMOVED, the batch person/remove writes for P on L after the seat freed (`stmts`, seatFreeStatements); `key` their address keyed. */
  const removeStatements = (c, admin, L, P, stmts, key) => stmts.concat([
    ...freedLeft(c.db, P, L, c.now), /* plant:remove-left */
    c.db.prepare("DELETE FROM admits WHERE licence = ?1 AND org = ?2").bind(L, PERSON + P), /* plant:remove-admits */
    c.db.prepare("DELETE FROM admitted_by WHERE licence = ?1 AND person = ?2").bind(L, P), /* plant:remove-admitted-by */
    statementOf(c.db, stayGone(P, L)), /* with no seat row here too */
    removedLead(c.db, P, L, c.now, "1", []), /* plant:remove-removed */ /* and their keys moved or signed out of before */
    /* Off every team's list here too, one they were seated beside without an admission included. */
    c.db.prepare("DELETE FROM team_key_people WHERE person = ?2 AND team IN (SELECT team FROM teams WHERE licence = ?1)").bind(L, P),
    c.db.prepare("DELETE FROM admin_proofs WHERE licence = ?1 AND person = ?2").bind(L, P), /* plant:remove-admin-proofs */
    seatlessEnded(c.db, P, L),
    c.db.prepare("INSERT INTO licence_exclusions (licence, person, address, by, at) VALUES (?1, ?2, ?5, ?3, ?4) ON CONFLICT (licence, person) "
      + "DO UPDATE SET address = excluded.address, by = excluded.by, at = excluded.at").bind(L, P, admin.person, c.now, key), /* plant:remove-excluded */
    adminAct(c, admin, "person/remove", { whom: P }), /* plant:remove-row */
    /* What would let them back by their own press, or as an administrator: invitations to them or their address, their open asks, and a
       pending co-administrator row at their address. */
    c.db.prepare("DELETE FROM invites WHERE licence = ?1 AND (person = ?2 OR address = ?3)").bind(L, P, key), /* plant:remove-invites */
    c.db.prepare("DELETE FROM asks WHERE licence = ?1 AND person = ?2 AND state IN ('open', 'offered')").bind(L, P), /* plant:remove-asks */
    c.db.prepare("DELETE FROM co_admins WHERE licence = ?1 AND became_at IS NULL AND address = ?2").bind(L, key), /* plant:remove-pending-coadmin */
    /* A trial's person kept waiting for a seat here waits no longer. */
    ...leftOver(c.db, P, L, c.now), /* plant:remove-no-seat-wait */
    /* A team they had left themselves they ask for no more (againOf). */
    c.db.prepare("UPDATE people_orders SET left_at = 0, by = 'left' WHERE licence = ?1 AND person = ?2 AND left_at > 0").bind(L, P), /* plant:again-licence */
  ]);

  /* SEVERAL PEOPLE AT ONCE (seat/free and person/remove with `persons`, person/signout with `each`), for an asker the gate let through:
     each pseudonym answered in the order asked, "done", "already" (nothing written) or "kept" with why: "gone" (not on L), "you", "owner",
     "coadmin" (removal alone). One kept person never refuses the rest. One batch a person, its first statement (MANY_MAY) reading again,
     inside the batch, that the asker still administers L and the act is theirs to take and not yet taken; so a cut leaves each person
     wholly done or untouched, and a repeat answers "already". `led` where a team leader's seat was released or they were removed. */
  const MANY_MAX = { "seat/free": 50, "person/remove": 25, "person/signout": 50 };
  const MANY_OWNER = "EXISTS (SELECT 1 FROM licences WHERE id = ?1 AND owner = ?2)";
  const MANY_MAY = {
    "seat/free": "?2 <> ?3 AND NOT " + MANY_OWNER + " AND EXISTS (SELECT 1 FROM seats WHERE licence = ?1 AND person = ?2 AND proved_at > 0)",
    "person/remove": "?2 <> ?3 AND NOT " + MANY_OWNER + " AND NOT EXISTS (SELECT 1 FROM co_admins WHERE licence = ?1 AND person = ?2) "
      + "AND NOT EXISTS (SELECT 1 FROM licence_exclusions WHERE licence = ?1 AND person = ?2)",
    "person/signout": "(NOT " + MANY_OWNER + " OR EXISTS (SELECT 1 FROM licences WHERE id = ?1 AND owner = ?3))",
  };
  const manyBody = (b, also) => exactly(b, ["persons", "lead", "t", "sig"].concat(also || []), []) && Array.isArray(b.persons) && b.persons.length >= 1
    && b.persons.every(p => HEX64.test(String(p))) && new Set(b.persons).size === b.persons.length
    && HEX64.test(String(b.lead)) && isT(b.t) && HEX128.test(String(b.sig));
  async function manyAct(c, admin, persons, on, statementsOf) {
    const L = admin.licence, route = c.route, guarded = admin.via === "owner" || admin.via === "coadmin";
    const byOut = new Map();
    for (const r of (await on(L)).results)
      byOut.set(await personOutOf(c.cfg, L, r.person), r.person);
    const named = persons.filter(p => byOut.has(p)).map(p => byOut.get(p)), list = JSON.stringify(named);
    /* Read once for all: who leads a team, who is a co-administrator, each address, and who is already done (answered without a batch). */
    const [leaders, coadmins, kept, taken] = route === "person/signout" ? [[], [], [], []] : (await c.db.batch([
      c.db.prepare("SELECT person FROM lead_names WHERE licence = ?1 AND person IN (SELECT value FROM json_each(?2))").bind(L, list),
      c.db.prepare("SELECT person FROM co_admins WHERE licence = ?1 AND person IN (SELECT value FROM json_each(?2))").bind(L, list),
      c.db.prepare("SELECT person, address FROM persons WHERE person IN (SELECT value FROM json_each(?1))").bind(list),
      c.db.prepare(route === "seat/free" ? "SELECT value AS person FROM json_each(?2) WHERE NOT EXISTS (SELECT 1 FROM seats WHERE licence = ?1 AND person = value AND proved_at > 0)"
        : "SELECT person FROM licence_exclusions WHERE licence = ?1 AND person IN (SELECT value FROM json_each(?2))").bind(L, list)])).map(r => r.results);
    const leader = new Set(leaders.map(r => r.person)), coadmin = new Set(coadmins.map(r => r.person)), address = new Map(kept.map(r => [r.person, r.address]));
    const already = new Set(taken.map(r => r.person)), waits = await ordersTo(c.db, L, named);
    const people = [];
    let led = false;
    for (const out of persons) {
      const P = byOut.get(out), keep = why => people.push({ person: out, did: "kept", why });
      if (P === undefined) { keep("gone"); continue; }
      if (route !== "person/signout" && P === admin.person) { keep("you"); continue; }
      if (route !== "person/signout" ? P === admin.owner : !ownerAllows(admin, P)) { keep("owner"); continue; }
      if (route === "person/remove" && coadmin.has(P)) { keep("coadmin"); continue; }
      if (already.has(P)) { people.push({ person: out, did: "already" }); continue; }
      const key = typeof address.get(P) === "string" ? await addressKeyed(c.cfg, address.get(P)) : null;
      const stmts = statementsOf(P, leader.has(P), key, waits.has(P));
      try {
        const res = await c.db.batch((guarded ? [c.db.prepare("SELECT json(CASE WHEN " + ADMIN_STILL + " AND " + MANY_MAY[route]
          + " THEN '0' ELSE 'changed meanwhile' END) AS ok").bind(L, P, admin.person)] : []).concat(stmts));
        const did = route !== "seat/free" || res[guarded ? 1 : 0].results.length ? "done" : "already";
        if (did === "done" && leader.has(P)) led = true;
        people.push({ person: out, did });
      } catch (e) {
        if (!/JSON/i.test(String(e && e.message))) throw e;
        const now = await c.db.prepare("SELECT " + ADMIN_STILL + " AS still, " + MANY_OWNER + " AS owner, EXISTS (SELECT 1 FROM co_admins WHERE licence = ?1 "
          + "AND person = ?2) AS co").bind(L, P, admin.person).first();
        if (!now.still) return gateRefused(c);
        if (now.owner) keep("owner");
        else if (route === "person/remove" && now.co) keep("coadmin");
        else people.push({ person: out, did: "already" });
      }
    }
    const row = await c.db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE id = ?1").bind(L).first();
    return answer(200, Object.assign({ ok: true, people, seats: await seatCounts(c.db, row, c.now) }, led ? { led: true } : {}));
  }
  /* The gate of seat/free and person/remove with `persons`: the owner or a co-administrator of an ordinary licence, as adminOf admits them. */
  async function manyGate(c, bytesOf) {
    const b = c.body;
    if (!manyBody(b) || b.persons.length > MANY_MAX[c.route]) return { no: malformed() };
    const no = await signedOk(c.db, c.cfg, namedBytes(c, bytesOf({ persons: b.persons, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
    if (no) return { no: await unsigned(c, no) };
    if (await keyOver(c, b.lead, "many")) return { no: slowDown() };
    if (await managedKey(c.db, b.lead)) return { no: managed() };
    const admin = await adminOf(c, b.lead);
    return admin ? { admin } : { no: gateRefused(c) };
  }
  /* Who an act on several may name on L: a seat, an admission by name, or an admission of theirs (person/remove's own reading). */
  const manyOn = c => L => c.db.prepare("SELECT person FROM seats WHERE licence = ?1 UNION SELECT substr(org, ?2) FROM admits WHERE licence = ?1 "
    + "AND substr(org, 1, ?3) = ?4 UNION SELECT person FROM admitted_by WHERE licence = ?1").bind(L, PERSON.length + 1, PERSON.length, PERSON).all();

  /* THE COMPUTERS OF A PERSON WITH NO SEAT, proved and fresh no more: their leader's key is bound to nothing, so no trigger on bindings reaches them.
     One whose key still administers another licence stays. */
  const seatlessEnded = (db, person, licence) => db.prepare("UPDATE computers SET proved_at = 0, fresh_at = 0 WHERE person = ?1 AND ended_at = 0 "
    + "AND NOT EXISTS (SELECT 1 FROM bindings b WHERE b.lead = computers.lead) "
    + ["admin_proofs", "directory_cards"].map(t => "AND NOT EXISTS (SELECT 1 FROM " + t + " o WHERE o.lead = computers.lead AND o.person = ?1 AND o.licence <> ?2 AND o.proved_at > 0)").join(" "))
    .bind(person, licence);
  /* One person signed out on the licence: every Studio key bound there named freed and its own proof ended, and every
     desk place there named freed (a computer another person still holds there excepted, as an Entra removal does), unseen and marked
     signed out (person_desks.out_at), so each key and desk is answered "signin" and asks a sign-in, which seats them again where they are
     still entitled. The provider's session is not ended, so a computer whose session there is still live may complete that sign-in without
     the person. The desks stay held for the person, so a renewal says "signin" rather than "token", which a desk would take for a passing
     fault. Not a removal: the seats keep their proof, so each stays the person's within the licence's grace (grace_days) and no newcomer
     takes it meanwhile; the admissions, namings and company store stay. The relay is told by the freed notice after the call.
     desksOut is the desks' part alone, which a person signs out of their own accord too (keys/end "others" with `desks`). */
  const desksOut = (c, L, P) => {
    const now = c.now;
    return [
      freedPlaces(c.db, "person = ?1 AND licence = ?2 AND " + NOBODY_ELSE_ON_KEY, [P, L], now), /* plant:everywhere-desk-keys */
      /* A desk holding a place here, read before the zeroing below, and a desk of the person's waiting for one here (no place anywhere, and
         their desk seat here, or none anywhere with the desk's organisation or the person by name admitted here; one admitted here by name
         whose desk waits on its organisation's licence elsewhere is marked too, which asks one fresh sign-in there and lets nothing past).
         A desk whose place here was already left (one moved to the person's own licence) is not marked. The mark is at least the desk's
         last sign-in, so one whose batch ran before this one is marked whatever its clock; a renewal reads the mark against the licence it
         would seat on (DESK_OUT). */
      c.db.prepare("UPDATE person_desks SET out_at = MAX(?3, signed_at) " /* plant:everywhere-out-signed */
        + "WHERE person = ?1 AND (desk_key IN (SELECT desk_key FROM desk_keys WHERE person = ?1 AND licence = ?2 AND seen_at > 0)" /* plant:everywhere-desks-out */
        + " OR (NOT EXISTS (SELECT 1 FROM desk_keys k WHERE k.person = ?1 AND k.desk_key = person_desks.desk_key AND k.seen_at > 0)"
        + " AND (EXISTS (SELECT 1 FROM seats s WHERE s.person = ?1 AND s.licence = ?2)"
        + " OR (NOT EXISTS (SELECT 1 FROM seats s WHERE s.person = ?1)"
        + " AND EXISTS (SELECT 1 FROM admits a WHERE a.licence = ?2 AND (a.org = person_desks.org OR a.org = ?4 || ?1))))))") /* plant:everywhere-waiting-here */
        .bind(P, L, now, PERSON), /* plant:everywhere-desks-waiting */
      c.db.prepare("UPDATE desk_keys SET seen_at = 0 WHERE person = ?1 AND licence = ?2").bind(P, L), /* plant:everywhere-desk-places */
    ];
  };
  /* A PERSON'S ONE SEAT ON L (HERE, over ?1 the person and ?2 the licence, read in the batch) follows them here from wherever they were before: a
     desk or a Studio key left on an earlier licence and not opened since would renew onto this one, or go on administering another. So where the
     seat is here, released or not, every desk, key and administrator's proof of theirs ends with those on L, each named freed on the licence it was
     left on, until a sign-in in the browser: a release first must not save what a sign-out alone would end. Where the seat has moved to another
     licence since, nothing off L is touched. */
  const signOutStatements = (c, admin, P, waits) => {
    const L = admin.licence, now = c.now;
    const HERE = "EXISTS (SELECT 1 FROM seats h WHERE h.person = ?1 AND h.licence = ?2)";
    const off = (sql, ...more) => c.db.prepare(sql + " AND " + HERE).bind(P, L, ...more);
    return [
      seatlessEnded(c.db, P, L),
      freedLeadKeys(c.db, P, L, now, "1", []), /* plant:everywhere-studio-keys */
      endedLeadKeys(c.db, P, L, now, "1", []), /* plant:everywhere-key-proofs */
      ...desksOut(c, L, P),
      /* Ended rather than deleted, so a renewal on a key bound elsewhere does not prove it again (adminProved). */
      c.db.prepare("UPDATE admin_proofs SET proved_at = 0 WHERE person = ?1 AND licence = ?2").bind(P, L), /* plant:everywhere-admin-proofs */
      /* And every administrator's card of theirs there, so a lost computer holding one reads no more; the next card proves it again. */
      c.db.prepare("DELETE FROM directory_cards WHERE person = ?1 AND licence = ?2").bind(P, L), /* plant:everywhere-cards */
      /* What they left on any other licence. */
      c.db.prepare("INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, lead, " + KEY_FREED_AT("?3") + ", " + KEY_FREED_AT("?3") + " + " + KEY_FREED_MS
        + " FROM bindings WHERE person = ?1 AND licence <> ?2 AND " + HERE + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED).bind(P, L, now),
      off("UPDATE bindings SET proved_at = 0 WHERE person = ?1 AND licence <> ?2"),
      freedPlaces(c.db, "person = ?1 AND licence <> ?2 AND " + HERE + " AND " + NOBODY_ELSE_ON_KEY, [P, L], now),
      off("UPDATE desk_keys SET seen_at = 0 WHERE person = ?1 AND licence <> ?2"),
      off("UPDATE person_desks SET out_at = MAX(?3, signed_at) WHERE person = ?1", now),
      off("UPDATE admin_proofs SET proved_at = 0 WHERE person = ?1 AND licence <> ?2"),
      off("DELETE FROM directory_cards WHERE person = ?1 AND licence <> ?2"),
      /* A key bound to nothing is reached by no trigger on bindings (seatlessEnded), and its proofs elsewhere have just ended. */
      off("UPDATE computers SET proved_at = 0, fresh_at = 0 WHERE person = ?1 AND ended_at = 0"),
      /* A sign-out takes no role, but one who holds none any more takes no team either. */
      ...(waits ? ordersOver(c, admin, P) : []), /* plant:lost-signout */
    ];
  };

  /* WHO FREES A SEAT (board 1000; decision 46, the chief of staff's, under a delegation), held by both of
     seat/free's desk statements, ?1 the person, ?2 the licence, ?3 the asker's person: the licence's owner frees any; another lead
     only a person it admitted by code (admitted_by, decision 27 (a)), and only while no organisation the licence admits seats them
     (the seat's org a tenant or domain in admits, never the person's own "person:" row), else a co-lead could list, admit and free
     another team's member (the ruling). An admission kept from before 0007 has no lead beside it and is the
     owner's to free. NEVER THE OWNER, NOR ANOTHER LEAD'S PERSON (third review, finding 1; the chief of staff's
     decision, the owner's to overturn: "FREES_DESK never covers the owner or another lead's admission"): person/admit writes an
     admission for any person whose code a lead holds, the licence's owner's included (seat/list hands it), so the admission is no
     proof the person is the asker's; a lead who does not own the licence frees neither the owner nor a person a standing lead
     (the owner, or a team leader, still seated; as person/withdraw reads `other`) admitted too. */
  const FREES_DESK = "EXISTS (SELECT 1 FROM seats s WHERE s.person = ?1 AND s.licence = ?2 AND ("
    + "EXISTS (SELECT 1 FROM licences WHERE id = ?2 AND owner = ?3) OR (EXISTS (SELECT 1 FROM admitted_by " /* plant:free-admitter */
    + "WHERE licence = ?2 AND person = ?1 AND lead = ?3) AND NOT EXISTS (SELECT 1 FROM licences WHERE id = ?2 AND owner = ?1) " /* plant:free-not-owner */
    + "AND NOT EXISTS (SELECT 1 FROM admitted_by x WHERE x.licence = ?2 AND x.person = ?1 AND x.lead <> ?3 " /* plant:free-not-other-lead */
    + "AND EXISTS (SELECT 1 FROM seats sl WHERE sl.person = x.lead AND sl.licence = x.licence AND sl.proved_at > 0) " /* plant:free-other-standing */
    + "AND (x.lead = (SELECT owner FROM licences WHERE id = ?2) OR EXISTS (SELECT 1 FROM lead_names n WHERE n.licence = ?2 AND n.person = x.lead))) "
    + "AND NOT EXISTS (SELECT 1 FROM admits a WHERE a.licence = ?2 "
    + "AND a.provider = s.provider AND a.org = s.org AND a.org <> '" + PERSON + "' || ?1))))"; /* plant:free-org */

  /* A DESK KEY NOBODY ELSE HOLDS A PLACE ON (the test architect's F3 on c69b8aac, as the erasure's nobodyElse): over a desk_keys row, no other
     person's row for the same key on the same licence still placed (seen_at > 0); a key two people share is not written freed for one of them. */
  const NOBODY_ELSE_ON_KEY = "NOT EXISTS (SELECT 1 FROM desk_keys o WHERE o.licence = desk_keys.licence AND o.desk_key = desk_keys.desk_key "
    + "AND o.person <> desk_keys.person AND o.seen_at > 0)";
  /* A PERSON'S TEAMS on licence ?1 (a team is its lead's own): the leads who admitted person ?4 by name and still lead, the owner or
     one the owner named; a person none of them admitted, seated by the organisation, is the owner's. `l` is the licence's row. */
  const TEAM_LEADS = "SELECT a.lead FROM admitted_by a WHERE a.licence = ?1 AND a.person = ?4 AND (a.lead = l.owner "
    + "OR EXISTS (SELECT 1 FROM lead_names n WHERE n.licence = ?1 AND n.person = a.lead))";

  /* THE DOORS A CERTIFIED DESK IS HANDED (the door-finding): those on the licence `licence` whose lead key still leads it now, by
     leadOf's own conditions read at the handing (bound by sign-in through a person with a lead seat on it proved within PROOF_DAYS,
     the licence not refunded), so a lead freed, lapsed or gone hands nothing and no row need be cleaned for it; at most
     DOORS_HANDED, ONE LEAD'S AT A TIME (review, finding 3: "the sixteen newest" let one co-lead's
     sixteen crowd out every other lead's): each lead key's newest door first, then each one's second newest, and so on, the
     newest first within a round. A row a lead set on a licence its key no longer leads is not handed either. A desk is handed only
     its own team's doors (TEAM_LEADS) and its own person's, so two teams on one licence never meet. On a licence whose seats follow
     Entra, where no admission is read, a desk is handed its own person's doors alone, and a lead's stand while its role's seat does. */
  /* A DOOR WHOSE LEAD STILL LEADS, as doorsOf hands one and acceptAsk names one: over doors d, bindings b and licences l, with ?2 the start of
     PROOF_DAYS, ?5 of ENTRA_PROOF_DAYS, ?6 now and ?7 a day. A freed, lapsed or unnamed lead's rows, kept a while, never count. */
  const DOOR_LEAD_LIVE = "b.person IS NOT NULL AND l.refunded = 0 AND EXISTS (SELECT 1 FROM seats s WHERE s.person = b.person "
      + "AND s.licence = b.licence AND " + KEY_PROOF("s", "b") + " > ?2) " /* plant:door-hand-lead */
      + "AND EXISTS (SELECT 1 FROM seats h WHERE h.person = b.person AND h.licence = b.licence AND " + seatHolds("h", "?6", "?7", "?2", "?5") + ") " /* plant:door-hand-holds */
      + "AND (l.seat_source = 'admit' OR EXISTS (SELECT 1 FROM seats e WHERE e.person = b.person AND e.licence = b.licence AND " + KEY_PROOF("e", "b") + " > ?5)) "
      + "AND " + leadsOn("b.person", "d.licence") + " "; /* plant:door-leads */
  async function doorsOf(db, licence, person, now) {
    const rows = await db.prepare("SELECT team, rt, url, keyId, lead, box FROM (SELECT d.team AS team, d.rt AS rt, d.url AS url, "
      + "d.key_id AS keyId, d.lead AS lead, d.box AS box, d.at AS at, "
      + "ROW_NUMBER() OVER (PARTITION BY d.lead ORDER BY d.at DESC, d.team) AS round " /* plant:door-hand-fair */
      + "FROM doors d JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence JOIN licences l ON l.id = d.licence "
      + "WHERE d.licence = ?1 " /* plant:door-hand-licence */
      + "AND " + DOOR_LEAD_LIVE
      + "AND ((b.person = ?4 OR (l.seat_source = 'admit' AND (b.person IN (" + TEAM_LEADS + ") OR (b.person = l.owner AND NOT EXISTS (" + TEAM_LEADS + "))))) " /* plant:door-team */
      /* ...or, where the seats follow Entra, the door of the one team the person joined, its lead's (joinTeam). */
      + "OR (l.seat_source = 'entra' AND EXISTS (SELECT 1 FROM admitted_by m WHERE m.licence = ?1 AND m.person = ?4 AND m.lead = b.person AND m.team = d.team))) "
      /* A team an administrator took them off is offered them no more, though the owner's doors or its leader's other team would bring it. */
      + "AND (b.person = ?4 OR NOT " + TAKEN_OFF("?1", "?4", "d.team") + ") "
      + ") ORDER BY round, at DESC, team, lead LIMIT ?3").bind(licence, now - PROOF_MS, DOORS_HANDED, person, now - ENTRA_PROOF_MS, now, DAY).all();
    return rows.results.map(r => ({ team: r.team, rt: r.rt, url: r.url, keyId: r.keyId, lead: r.lead, box: r.box }));
  }

  /* THE TEAM KEY A DESK IS HANDED beside its team's door, {team, epoch, key}, or null: only where its own person signed in on it in the browser
     within FRESH_MS (freshWithin), is on that team's list and admitted to that very team on this licence, or leads it, and the desk was not taken off
     it. The list alone admits nobody, so an older Studio's brings nobody back. A key that does not open is not handed, and the sign-in stands. */
  async function teamKeyFor(c, licence, desk, person, doors) {
    const keep = keepOf(c.env);
    if (!keep || !doors.length || await freshWithin(c, "desk", desk) !== person) return null;
    const row = await c.db.prepare("SELECT * FROM (SELECT k.team AS team, k.epoch AS epoch, k.rev AS rev, k.sealed AS sealed, k.sealed_by AS sealed_by, j.key AS n, t.person IS ?2 AS leads, "
      + "EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = ?1 AND a.person = ?2 AND a.team = k.team) AS on_team "
      + "FROM json_each(?4) j JOIN team_keys k ON k.team = j.value JOIN teams t ON t.team = k.team AND t.licence = ?1 AND t.ended_at = 0 "
      + "WHERE EXISTS (SELECT 1 FROM team_key_people p WHERE p.team = k.team AND p.person = ?2) "
      + "AND NOT EXISTS (SELECT 1 FROM team_key_removed x WHERE x.team = k.team AND x.desk_key = ?3)) WHERE on_team OR leads ORDER BY on_team DESC, n LIMIT 1")
      .bind(licence, person, desk, JSON.stringify(doors.map(d => d.team))).first();
    const key = row ? await openKeep(keep, teamKeyBound(row), row.sealed, row.sealed_by) : null;
    return key ? { team: row.team, epoch: row.epoch, key } : null;
  }

  /* A MOVE DOOR IS READABLE from the order itself, over doors d, bindings b and licences l: the new leader's key sets the door of the team the
     order names, that leader still holds a seat and the role on the licence, the seat not freed (proved_at 0), the key not ended by a removal or a sign out
     everywhere (its own proved_at 0), and the licence is not refunded; a leader freed, unnamed or signed out hands nothing until signed in.
     How lately that leader proved or was seen is not asked: the order is the authority's, the team it leaves is ended at once, and its
     members knock at the new team's relay until that leader's Studio lets them in. */
  const MOVE_DOOR_READABLE = "b.person IS NOT NULL AND l.refunded = 0 AND EXISTS (SELECT 1 FROM seats s WHERE s.person = b.person "
    + "AND s.licence = b.licence AND s.proved_at > 0) " /* plant:move-door-seat */
    + "AND b.proved_at > 0 " /* plant:move-door-key */
    + "AND " + leadsOn("b.person", "d.licence") + " ";
  /* THE MOVE DOOR (the move of the members): beside the certificate a seated answer hands, for a desk an order moved, one standing order of that
     desk's whose door is readable (MOVE_DOOR_READABLE): the order, the relay team the desk leaves and the door it joins, bound to this
     certificate and signed by the key that signed it (moveBytes), so the desk takes no move this service did not hand it beside this
     certificate. Handed at every seated answer while the order stands, a desk off for days, its certificate lapsed, included.
     WHICH ORDER, AND FROM WHICH TEAM: the desk's oldest order it has not yet taken, and no later one before it, since a desk follows one move
     at a time; once it has taken them all, the one least lately handed. An older order not yet taken holds a later one back even while its
     door cannot be read (its new leader signed out, or yet to name a team), for as long as that leader still leads and the two share a relay
     team (one leaves or joins a team the other leaves or joins), the only case where the order a desk takes them in can change where it ends;
     an older order naming no team yet may name any team its new leader leads, so each of those counts as one it joins;
     one whose leader no longer does (freed, unnamed, erased) may never be handed, so it holds nothing. Of the relay teams the desk may be on (move_desks.froms, written where
     one order moved its members on before the desk took the last: moveMembers) the next in turn, so a desk off through two moves walks
     straight to the last one from the team it is on, and a desk handed a door it never used is handed it again from its old team. A desk has
     TAKEN its order once it has been handed the door from every one of those teams, so an order is never counted done (purgeRetention) on a
     handing from a team the desk was not on. An order whose every team is the one it leads to has nothing to hand and is taken as it stands.
     The door is judged before anything is written, so a door refused counts as no handing.
     The hand-up (`handUp`): on a whole team's order, the first desk handed the door from that team itself seals the team's current edition to
     the new team and hands it up, at this answer and any later one; an order moving some members, or a door from a team before it, hands none.
     A desk that took the order before it was named hands up at its next door that asks it to, so any desk handed the door from the team left
     may be named.
     THE NEXT DESK (HAND_NAMED): where the first desk was named MOVE_HAND_MINUTES ago or holds no place now, and the new leader's Studio
     has not said it took the catalog in (move/taken, hand_taken), the next desk handed the door from the team left is named too, and no
     third: the catalog goes up at most twice per move. A desk answering says nothing of its hand-up, since one that holds no edition hands
     none up, so only the Studio's word closes the wait. The new leader's Studio keeps the higher revision of the two (src/move.mjs
     handUpsDue, src/studio.mjs takeUpHandUps). A slot holding '' is closed with no desk in it: its desk was erased (erase.mjs). */
  /* Names desk ?2, handed the door from the team left, on order ?1 at ?3, with ?4 the start of the wait, in one statement, so two desks
     answering at once cannot both be named. The place the first desk holds is its named member's, not another person's at that computer. */
  const HAND_NAMED = "UPDATE move_orders SET hand_desk = COALESCE(hand_desk, ?2), " /* plant:move-hand-once */
    + "hand_at = CASE WHEN hand_desk IS NULL THEN ?3 ELSE hand_at END, "
    + "hand_next = CASE WHEN hand_next IS NOT NULL OR hand_desk IS NULL OR hand_desk = ?2 THEN hand_next " /* plant:move-hand-next-once */
    + "WHEN hand_taken > 0 THEN hand_next " /* plant:move-hand-taken */
    + "WHEN hand_at <= ?4 " /* plant:move-hand-wait */
    + "OR NOT EXISTS (SELECT 1 FROM desk_keys p WHERE p.licence = move_orders.licence AND p.desk_key = move_orders.hand_desk AND p.seen_at > 0 " /* plant:move-hand-placed */
    + "AND p.person = (SELECT f.person FROM move_desks f WHERE f.id = ?1 AND f.desk_key = move_orders.hand_desk)) " /* plant:move-hand-person */
    + "THEN ?2 ELSE hand_next END WHERE id = ?1 RETURNING hand_desk, hand_next";
  async function moveDoorFor(c, licence, desk, person, certificate) {
    const rows = (await c.db.prepare("SELECT o.id AS id, o.at AS at, o.rt AS fromRt, o.whole AS whole, o.hand_desk AS handDesk, o.hand_next AS handNext, k.taken_at AS taken, "
      + "k.froms AS froms, k.hands AS hands, "
      + "d.team AS team, d.rt AS rt, d.url AS url, d.key_id AS keyId, d.lead AS lead, d.box AS box FROM move_desks k JOIN move_orders o ON o.id = k.id "
      + "JOIN doors d ON d.licence = o.licence AND d.team = o.to_team JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence AND b.person = o.to_person "
      + "JOIN licences l ON l.id = d.licence WHERE k.desk_key = ?1 AND k.person = ?2 AND o.licence = ?3 AND " + MOVE_DOOR_READABLE /* plant:move-door-live */
      /* An order kept past its days hands its door only to someone its new leader still has on that team. */
      + "AND (o.kept = 0 OR EXISTS (SELECT 1 FROM admitted_by ka WHERE ka.licence = o.licence AND ka.person = k.person AND ka.lead = o.to_person AND ka.team = o.to_team) OR k.person = o.to_person) " /* plant:take-door-member */
      + "AND NOT " + TAKEN_OFF("o.licence", "k.person", "o.to_team") + " "
      + "ORDER BY k.taken_at = 0 DESC, CASE k.taken_at WHEN 0 THEN o.at ELSE k.handed_at END, " /* plant:move-door-first */
      + "k.handed_at, o.at, o.id, d.at DESC").bind(desk, person, licence).all()).results; /* plant:move-door-turn */
    let m = null, froms = [];
    for (const r of rows) {
      if (m && m.id === r.id) continue;
      let f = null;
      try { f = JSON.parse(r.froms || "null"); } catch { f = null; }
      f = [...new Set(Array.isArray(f) && f.length ? f : [r.fromRt])].filter(x => x !== r.rt);
      if (f.length) { m = r; froms = f; break; }
      m = r;
      await c.db.prepare("UPDATE move_desks SET taken_at = ?3 WHERE id = ?1 AND desk_key = ?2 AND taken_at = 0").bind(r.id, desk, c.now).run(); /* plant:move-from-none */
    }
    if (!m || !froms.length) return null;
    if (m.taken === 0) {
      const older = (await c.db.prepare("SELECT o.rt AS fromRt, k.froms AS froms, (SELECT json_group_array(d.rt) FROM doors d WHERE d.licence = o.licence "
        + "AND (d.team = o.to_team " /* plant:move-hold-to-named */
        + "OR (o.to_team IS NULL AND EXISTS (SELECT 1 FROM bindings b WHERE b.lead = d.lead AND b.licence = d.licence AND b.person = o.to_person)))) " /* plant:move-hold-to-unnamed */
        + "AS toRts FROM move_desks k JOIN move_orders o ON o.id = k.id JOIN licences l ON l.id = o.licence "
        + "WHERE k.desk_key = ?1 AND k.person = ?2 AND o.licence = ?3 AND k.taken_at = 0 AND o.at < ?4 " /* plant:move-hold */
        + "AND NOT " + TAKEN_OFF("o.licence", "k.person", "o.to_team") + " "
        + "AND EXISTS (SELECT 1 FROM seats s WHERE s.person = o.to_person AND s.licence = o.licence AND s.proved_at > 0) " /* plant:move-hold-leads */
        + "AND " + leadsOn("o.to_person", "o.licence"))
        .bind(desk, person, licence, m.at).all()).results;
      const list = s => { try { const v = JSON.parse(s || "null"); return Array.isArray(v) ? v : []; } catch { return []; } };
      const ours = new Set([m.fromRt, m.rt, ...froms]);
      if (older.some(r => [r.fromRt, ...list(r.froms), ...list(r.toRts)].some(t => ours.has(t)))) return null; /* plant:move-hold-shared */
    }
    const from = froms[(Number(m.hands) || 0) % froms.length]; /* plant:move-from-turn */
    const door = async handUp => {
      const move = { kind: MOVE_KIND, format: 1, move: m.id, cert: certificate.sig.value, from, team: m.team, rt: m.rt, url: m.url, keyId: m.keyId,
        lead: m.lead, box: m.box, handUp, issued: certificate.issued, sig: { alg: GRANT_SIG_ALG, keyId: certificate.via.key.id, value: "" } };
      move.sig.value = await signHex(c.cfg, moveBytes(move));
      return typeof rules.moveWhy === "function" && rules.moveWhy(move, certificate) !== null ? null : move; /* plant:move-door-judged */
    };
    /* A shortcut: the batch below decides. A door from a team before the one left names nobody. */
    const mayHand = m.whole === 1 && from === m.fromRt /* plant:move-hand-left */
      && (m.handDesk === null || m.handNext === null || m.handDesk === desk || m.handNext === desk);
    let move = await door(mayHand);
    if (!move) return null;
    const handed = c.db.prepare("UPDATE move_desks SET taken_at = CASE WHEN taken_at = 0 AND hands + 1 >= ?4 THEN ?3 ELSE taken_at END, handed_at = ?3, " /* plant:move-taken-all */
      + "hands = hands + 1 WHERE id = ?1 AND desk_key = ?2").bind(m.id, desk, c.now, froms.length); /* plant:move-taken */
    if (!mayHand) await handed.run();
    else {
      const done = await c.db.batch([c.db.prepare(HAND_NAMED).bind(m.id, desk, c.now, c.now - MOVE_HAND_MS), handed]);
      const hand = done[0].results && done[0].results[0];
      if (!hand || (hand.hand_desk !== desk && hand.hand_next !== desk)) move = await door(false); /* plant:move-hand-up */
    }
    return move ? { move } : null;
  }
  /* THE MOVES A TEAM LEADER'S LIST NAMES (person/list's `moves`, on its first page): each standing order moving members to the asker
     ("in"), with the people it moved by their pseudonym, so their desks are let in with nobody acting, and each whole team of the asker's an
     order moved away ("out"), so their Studio says once that it has moved. A row: the order, its kind, the team the members left, the team
     they join or null until the new leader's Studio names one (move/team), the old team's name while that team stands, the new leader's name where it is
     kept, whether the whole team moved (Change team leader, whose first desk hands the catalog up) or some of its members, how many of the moved members with a live desk at the order there were and how many of them a desk of has taken the move door,
     and when it was ordered. Both kinds newest first, at most LIST_MAX each; none where there is none, so such a list is answered as before.
     A TEAM ITS OWN LEADER TOOK UP (kept) has the same person on both sides, so the asking key chooses: "in" to the key that took it, with the
     people still on that team, and "out" to the key that led it; a desk with no place when it was taken up is not counted.
     A MOVE BY A LEADER'S INVITATION (invited) is not listed: a row names the team left, which the inviting leader is never told, and the order
     to let the person in (ordersListed) does without it. */
  async function movesListed(c, mine, key) {
    const COUNTS = "o.id AS id, o.team AS team, o.to_team AS intoTeam, o.at AS at, o.whole AS whole, (SELECT p.name FROM persons p WHERE p.person = o.to_person) AS toName, "
      + "(SELECT COUNT(DISTINCT k.person) FROM move_desks k WHERE k.id = o.id AND k.added = 0) AS total, "
      + "(SELECT COUNT(DISTINCT k.person) FROM move_desks k WHERE k.id = o.id AND k.added = 0 AND k.taken_at > 0) AS taken ";
    const ins = (await c.db.prepare("SELECT " + COUNTS + "FROM move_orders o WHERE o.licence = ?1 AND o.to_person = ?2 AND o.invited = 0 " /* plant:list-moves-invited */
      + "AND (o.kept = 0 OR o.to_lead = ?4) ORDER BY o.at DESC, o.id LIMIT ?3") /* plant:list-moves-in */
      .bind(mine.licence, mine.person, LIST_MAX, key).all()).results;
    const outs = (await c.db.prepare("SELECT " + COUNTS + "FROM move_orders o WHERE o.licence = ?1 AND o.from_person = ?2 AND o.whole = 1 AND (o.kept = 0 OR o.from_lead = ?4) ORDER BY o.at DESC, o.id LIMIT ?3") /* plant:list-moves-out */
      .bind(mine.licence, mine.person, LIST_MAX, key).all()).results;
    const named = await teamNames(c.db, c.env, ins.concat(outs).map(r => [mine.licence, r.team]));
    const row = (r, kind, persons) => ({ move: r.id, kind, team: r.team, into: r.intoTeam, name: named(mine.licence, r.team) || "", to: typeof r.toName === "string" ? r.toName : "",
      whole: r.whole === 1, total: r.total, taken: r.taken, at: r.at, persons }); /* plant:list-moves-whole */
    const out = [];
    for (const r of ins) {
      const moved = (await c.db.prepare("SELECT p.person AS person FROM move_persons p JOIN move_orders o ON o.id = p.id WHERE p.id = ?1 AND (o.kept = 0 OR EXISTS (SELECT 1 "
        + "FROM admitted_by a WHERE a.licence = o.licence AND a.person = p.person AND a.lead = o.to_person AND a.team = o.to_team)) "
        + "AND NOT " + TAKEN_OFF("o.licence", "p.person", "COALESCE(o.to_team, o.team)") + " ORDER BY p.person").bind(r.id).all()).results;
      const persons = [];
      for (const p of moved) persons.push(await personOutOf(c.cfg, mine.licence, p.person));
      out.push(row(r, "in", persons));
    }
    for (const r of outs) out.push(row(r, "out", []));
    return out;
  }
  /* THE ORDERS NOBODY TOOK THAT ENDED WITHOUT EFFECT a list names (person/list's `movesEnded`, on its first page): each one the asker was the
     former or the new leader of, and on the licence owner's list every one of the licence, newest first, at most LIST_MAX, so a Studio drops
     what it held of the order and the owner reads which end it came to. A row: the order, the team, "back" (put back) or "lapse" (run out),
     whether the whole team was ordered, whether its former leader still led it as it ended and that leader's name where kept, the team's
     name while the team stands, and when it ended. None where there is none, so such a list is answered as before. */
  async function movesEnded(c, mine) {
    const rows = (await c.db.prepare("SELECT " + ENDED_COLUMNS + " FROM move_ended e WHERE e.licence = ?1 AND (e.from_person = ?2 OR e.to_person = ?2 "
      + "OR EXISTS (SELECT 1 FROM licences l WHERE l.id = ?1 AND l.owner = ?2)) ORDER BY e.at DESC, e.id LIMIT ?3").bind(mine.licence, mine.person, LIST_MAX).all()).results; /* plant:list-ended */
    const named = await teamNames(c.db, c.env, rows.map(r => [mine.licence, r.team]));
    return rows.map(r => endedOut(r, named(mine.licence, r.team)));
  }
  /* An ended order's row as movesEnded and move/state answer it. */
  const ENDED_COLUMNS = "e.id AS id, e.team AS team, e.how AS how, e.whole AS whole, e.leads AS leads, e.at AS at, "
    + "(SELECT p.name FROM persons p WHERE p.person = e.from_person) AS oldName";
  const endedOut = (r, name) => ({ move: r.id, team: r.team, how: r.how, whole: r.whole === 1, leads: r.leads === 1,
    old: r.leads === 1 && typeof r.oldName === "string" ? r.oldName : "", name: name || "", at: r.at }); /* plant:list-ended-old */

  /* ---- the one act: asks, invitations, and the leads a newcomer is shown (part S2) -------------------------------------------- */

  /* NOBODY IS MOVED BY ANOTHER PERSON'S ACT ALONE (the criterion, labelled as the owner's to
     overturn: "NOBODY IS MOVED OFF A LICENCE THEY OWN, OR LOSES A SEAT OR A TEAM THEY HOLD, BY ANOTHER PERSON'S ACT ALONE. Being named, invited
     or accepted elsewhere takes effect at once only for a person who holds nothing; where they already own a licence or hold a seat or a team,
     it waits for that person's own press [...], and an invitation from an organisation the person's licence does not admit never moves an owner
     at all"). A STATED EXCEPTION: "a person whose only holding is a trial of their own (no paid
     licence, no seat and no team elsewhere) is moved by a naming at their own Studio's next check; anyone else is not". A trial of their own
     and nothing else means "a trial on which the person has admitted NO desk but their own and made no team"; one
     with a colleague's desk or a team waits. His reason: "the person gave their code to the owner, which is their act, and a bare trial
     holds nothing they could lose." It stands until Studio has a press for a naming, which replaces it. The move never writes the trial's
     end; a person freed later returns to what is left of it. WHAT A PERSON HOLDS BESIDE licence L, as a subquery of one column, tok, one row per thing: a seat of either kind not freed on
     another licence ("seat:<id>"), the ownership of another licence not refunded, a trial of their own included ("own:<id>"), a team
     anywhere but `lead`'s on L ("team:<id>:<lead>"), and a naming on another licence ("lead:<id>"). An ask keeps what this held when its person
     pressed (asks.held), which pressing agreed to leave; an Accept takes effect at once only where nothing outside it is held now. `L` and
     `lead` are SQL text (a q() or a column). */
  const holdLive = (q, col, now) => (now === undefined ? "1" : "EXISTS (SELECT 1 FROM licences hl WHERE hl.id = " + col + " AND hl.refunded = 0 AND ((hl.trial_ends IS NULL AND hl.paid_until > " + q(now) + ") OR hl.trial_ends > " + q(now) + "))"); /* plant:holdings-running */
  /* `but`, where given, is SQL text naming licence ids left out of the seat and ownership tokens (signin/desk's taken invitation, below). */
  const holdings = (q, P, L, lead, now, but) => "SELECT 'seat:' || licence AS tok FROM seats WHERE person = " + q(P) + " AND proved_at > 0 AND licence <> " + L /* plant:holds-seat */
    + " AND " + holdLive(q, "seats.licence", now) + (but ? " AND licence NOT IN (" + but + ")" : "")
    + " UNION SELECT 'own:' || id FROM licences WHERE owner = " + q(P) + " AND refunded = 0 AND id <> " + L /* plant:holds-own */
    + " AND " + holdLive(q, "licences.id", now) + (but ? " AND id NOT IN (" + but + ")" : "")
    + " UNION SELECT 'team:' || licence || ':' || lead FROM admitted_by WHERE person = " + q(P) + " AND NOT (licence = " + L + " AND lead = " + lead + ")" /* plant:holds-team */
    + " AND " + holdLive(q, "admitted_by.licence", now)
    + " UNION SELECT 'lead:' || licence FROM lead_names WHERE person = " + q(P) + " AND licence <> " + L
    + " AND " + holdLive(q, "lead_names.licence", now);
  /* AN OWNER'S BAR (the same criterion: "an invitation from an organisation the person's licence does not admit never moves an owner at all"):
     where P owns a paid licence not refunded, licence L (SQL text) must admit an organisation, never a person, that one of P's paid licences
     admits too; otherwise the invitation is offered to nobody and taken by no press. A trial is no paid licence, and A PAID LICENCE NO LONGER
     RUNNING IS NONE (review 47's finding 14, the words: "an expired own paid licence bars no invitation: one clause, as mend 9 did
     for holdings"): both clauses read only P's paid licences whose paid time, grace included, runs past `now` (ms). */
  const ownerBars = (q, P, L, now) => "(EXISTS (SELECT 1 FROM licences o WHERE o.owner = " + q(P) + " AND o.refunded = 0 AND o.trial_ends IS NULL AND o.id <> " + L
    + " AND o.paid_until > " + q(now) + ") " /* plant:owner-bars-running */
    + "AND NOT EXISTS (SELECT 1 FROM admits a JOIN admits b ON b.provider = a.provider AND b.org = a.org JOIN licences o ON o.id = b.licence "
    + "WHERE a.licence = " + L + " AND substr(a.org, 1, " + q(PERSON.length) + ") <> " + q(PERSON) + " AND o.owner = " + q(P)
    + " AND o.refunded = 0 AND o.trial_ends IS NULL AND o.paid_until > " + q(now) + " AND o.id <> " + L + "))"; /* plant:owner-bars */
  /* THE SAFEGUARD: an invitation by address is taken by the person's own press only where their provider vouches the address (`who.vouched`);
     any other Join waits for the lead's Confirm. ONE RULE, NO BRANCHES (the rule on B2 of 2026-11-22: "A Join
     by an unvouched address waits for the lead's Confirm like any unvouched one, with no exception for an admitted organisation and no domain
     matching. Being inside an admitted tenant isn't the provider vouching the address, and one rule with no branches stays right when a tenant
     has several domains."): the organisation exception of the ruling is gone; an organisation's own vouched accounts are
     taken as before. `q` and licence L (SQL text) are kept in the signature its callers share. An invitation naming its person (invites.person,
     core.mjs invitableAt) is that person's to take, vouched or not; `i` is the invitation's alias. */
  const inviteSafe = (q, who, L, i) => "(" + (who.vouched ? "1" : "0") /* plant:invite-vouched */ + " OR COALESCE(" + i + ".person = " + q(who.person) + ", 0))"; /* plant:invite-person-safe */
  /* WHICH INVITATIONS ARE `who`'s: one naming them as its person, under whatever address they now sign in with, or one by address alone to
     their address; one naming another person is never theirs, the same address or not. */
  const inviteFor = (q, who, i) => "(" + i + ".person = " + q(who.person) /* plant:invite-for-person */
    + (who.address ? " OR (" + i + ".person IS NULL AND " + i + ".address = " + q(who.address) + ")" : "") + ")"; /* plant:invite-for-address */
  /* AN INVITATION STILL STANDING WHERE THE SEATS FOLLOW ENTRA: its lead holds a seat on its licence proved within ENTRA_PROOF_DAYS that
     it can still act on (seatHolds, as leadOf reads it), its latest proved sign-in held Etiuda.Lead, as managedLead admits one, and a door of
     that lead's holds its team. A filter, never a delete:
     the invitation is offered again once the role or the door is back. `i` the invitation's alias. */
  const inviteLeadLive = (q, i, now) => "EXISTS (SELECT 1 FROM seats ls JOIN persons r ON r.person = ls.person JOIN licences l ON l.id = ls.licence WHERE"
    + " ls.person = " + i + ".lead AND ls.licence = " + i + ".licence AND ls.proved_at > " + q(now - ENTRA_PROOF_MS) + " AND (r.roles & " + q(ROLE_BITS.lead) + ") = " + q(ROLE_BITS.lead)
    + " AND " + seatHolds("ls", q(now), q(DAY), q(now - PROOF_MS), q(now - ENTRA_PROOF_MS)) + ")"; /* plant:invite-lead-holds */
  const inviteDoorLive = i => "EXISTS (SELECT 1 FROM doors d2 JOIN bindings b2 ON b2.lead = d2.lead AND b2.licence = d2.licence WHERE d2.licence = " + i + ".licence"
    + " AND d2.team = " + i + ".team AND b2.person = " + i + ".lead)";
  const inviteStands = (q, i, now) => "(" + inviteLeadLive(q, i, now) /* plant:invite-lead-live */ + " AND " + inviteDoorLive(i) /* plant:invite-door-live */ + ")";
  /* AN INVITATION STILL OPEN: within its days and not declined by the person it is to (invite/decline); `i` its alias. */
  const inviteOpen = (q, i, now) => i + ".declined_at = 0 AND " + i + ".at > " + q(now - INVITE_MS); /* plant:invite-open */
  /* An invitation one may take: the safeguard holds and no owner's bar refuses it; `i` the invitation's alias, named by every caller. */
  const inviteTakes = (q, who, L, now, i) => inviteSafe(q, who, L, i) + " AND NOT " + ownerBars(q, who.person, L, now);
  /* A LICENCE ONE MAY ASK OR JOIN: running, paid or a trial, not refunded, its seats not following Entra; `l` its alias. A trial holds
     TRIAL_SEATS so its owner can seat colleagues; a superseded trial has ended (attach.mjs) and is joined by nobody. */
  const JOINABLE = (q, now) => "l.refunded = 0 AND l.seat_source = 'admit' AND ((l.trial_ends IS NULL AND l.paid_until > " + q(now) + ") OR l.trial_ends > " + q(now) + ")"; /* plant:joinable-trial */
  /* ONE WHOSE SEATS FOLLOW ENTRA, JOINED ON AN INVITATION ALONE (the ruling on joining a team there): running and paid, not refunded;
     a Join there writes membership and no seat (joinTeam). INVITE_JOINABLE is either, where an invitation is read. */
  const MEMBER_JOINABLE = (q, now) => "l.refunded = 0 AND l.seat_source = 'entra' AND l.trial_ends IS NULL AND l.paid_until > " + q(now);
  const INVITE_JOINABLE = (q, now) => "((" + JOINABLE(q, now) + ") OR (" + MEMBER_JOINABLE(q, now) + "))";
  /* WHO MAY JOIN A TEAM WHERE THE SEATS FOLLOW ENTRA (the ruling on joining a team there): someone of an organisation licence `l` admits (never
     through a person), whose latest proved sign-in held Etiuda.Agent (persons.roles): "only a person holding the Agent role can be invited
     with a desk". Read again inside the batch that writes the membership, so a role or an admission gone meanwhile writes nothing. */
  const MEMBER_OF = (q, who, l) => (who.org ? l + ".id IN (SELECT licence FROM admits WHERE provider = " + q(who.provider) + " AND org = " + q(who.org) + ")" : "0") /* plant:member-org */
    + " AND EXISTS (SELECT 1 FROM persons r WHERE r.person = " + q(who.person) + " AND (r.roles & " + q(ROLE_BITS.agent) + ") = " + q(ROLE_BITS.agent) + ")"; /* plant:member-agent */

  /* WHO ASKS: the person behind a signed-in desk key (person_desks, not signed out; the latest where two people share a computer) or a Studio
     key bound by sign-in, with their provider, the organisation they signed in from (keyed; null for a personal account), and the address
     and vouched mark the service keeps of them (identOf). Null for any other key. */
  /* SIGNED IN NOW (the test architect's E2 on S2: the press moves a seat): a proof within PROOF_DAYS, the person's last for a desk key
     (persons.signed_at, which every sign-in and proof writes), the seat's for a Studio key, as leadOf asks of a lead. */
  /* The address comes back as an invitation keeps it (addressKeyed, board 1017's rule 5), so every comparison below is of keyed hashes. */
  async function askerOf(db, cfg, kind, key, now) {
    const r = kind === "desk"
      ? await db.prepare("SELECT d.person AS person, d.org AS org, p.provider AS provider, p.address AS address, p.vouched AS vouched FROM person_desks d "
        + "JOIN persons p ON p.person = d.person WHERE d.desk_key = ?1 AND d.signed_at > 0 "
        + "AND p.signed_at > ?2 " /* plant:asker-desk-proof */
        + "ORDER BY d.signed_at DESC LIMIT 1").bind(key, now - PROOF_MS).first()
      : await db.prepare("SELECT b.person AS person, s.org AS org, p.provider AS provider, p.address AS address, p.vouched AS vouched FROM bindings b "
        + "JOIN seats s ON s.person = b.person JOIN persons p ON p.person = b.person WHERE b.lead = ?1 AND b.person IS NOT NULL "
        + "AND " + KEY_PROOF("s", "b") + " > ?2").bind(key, now - PROOF_MS).first(); /* plant:asker-studio-proof */
    if (!r) return null;
    const org = typeof r.org === "string" && r.org.slice(0, PERSON.length) !== PERSON ? r.org : null;
    return { person: r.person, provider: r.provider, org, address: await addressKeyed(cfg, r.address), vouched: r.vouched === 1 }; /* plant:asker-keyed */
  }
  /* The licences `who` may ask, newest paid first, each with its public reference: one admitting their organisation (never through a person),
     one holding an open invitation for their address that no owner's bar refuses (a Join press: taken where the safeguard holds, inviteTakes,
     else a request the lead confirms, askOrTake; board 1017's rule 1), or one where a lead accepted them and it waits for their press
     ("offered"). On the Test Service alone (`staging`), the organisation's running Studio trial besides (ORG_TRIAL). */
  async function askable(db, cfg, who, now, staging) {
    const q = params();
    const sql = "SELECT l.id AS id, l.owner AS owner, l.seat_source AS source FROM licences l WHERE ((" + JOINABLE(q, now) + " AND ("
      + (who.org ? "l.id IN (SELECT licence FROM admits WHERE provider = " + q(who.provider) + " AND org = " + q(who.org) + ")" : "0") /* plant:ask-org */
      + (who.org && staging === true ? " OR " + ORG_TRIAL("l", q(who.provider), q(who.org), q(who.person), q(now)) : "")
      + " OR EXISTS (SELECT 1 FROM invites i WHERE i.licence = l.id AND " + inviteFor(q, who, "i") + " AND " + inviteOpen(q, "i", now)
        + " AND NOT " + ownerBars(q, who.person, "l.id", now) + ")" /* plant:ask-invited */
      + " OR EXISTS (SELECT 1 FROM asks a WHERE a.licence = l.id AND a.person = " + q(who.person) + " AND a.state = 'offered' AND a.at > " + q(now - ASK_MS) + ")"
      /* ...or, where the seats follow Entra, one holding an invitation for them that they may join (MEMBER_OF). */
      + ")) OR (" + (who.org ? MEMBER_JOINABLE(q, now) + " AND " + MEMBER_OF(q, who, "l")
        + " AND EXISTS (SELECT 1 FROM invites i WHERE i.licence = l.id AND " + inviteFor(q, who, "i") + " AND " + inviteOpen(q, "i", now) + ")" : "0")
      + ")) ORDER BY l.paid_until DESC, l.id DESC LIMIT 16";
    const rows = (await db.prepare(sql).bind(...q.values).all()).results;
    const out = [];
    for (const r of rows) out.push(Object.assign({ ref: await refOf(cfg, r.id) }, r));
    return out;
  }
  /* A SAME-ORGANISATION COLLEAGUE ELIGIBLE TO BE ADMITTED BY PSEUDONYM, found by their per-licence pseudonym: signed in within LIST_DAYS
     from a non-person, non-personal organisation admitted on `licence`, with a name or address kept and an active desk or lead
     sign-in (never a person: guest, personal account, signed-out desk or person past LIST_DAYS). */
  async function onSearchableOrg(c, licence, pseudonym) {
    const cut = c.now - LIST_DAYS * DAY;
    const rows = await c.db.prepare("SELECT p.person AS person, p.provider AS provider FROM persons p "
      + "WHERE p.signed_at > ?2 AND (p.name IS NOT NULL OR p.address IS NOT NULL) AND ("
      + "EXISTS (SELECT 1 FROM person_desks d JOIN admits a ON a.licence = ?1 AND a.provider = p.provider AND a.org = d.org "
      + "WHERE d.person = p.person AND d.signed_at > ?2 AND substr(a.org, 1, ?3) <> ?4 AND a.org <> ?5) "
      + "OR EXISTS (SELECT 1 FROM seats s JOIN admits a ON a.licence = ?1 AND a.provider = s.provider AND a.org = s.org "
      + "WHERE s.person = p.person AND s.seen_at > ?2 AND s.proved_at > 0 "
      /* A seat in use at Studio (a key bound there) or at a desk still signed in; a desk signed out leaves it unsearchable. */
      + "AND (EXISTS (SELECT 1 FROM bindings bd WHERE bd.licence = s.licence AND bd.person = s.person) "
      + "OR EXISTS (SELECT 1 FROM desk_keys dk WHERE dk.licence = s.licence AND dk.person = s.person AND dk.seen_at > ?2)) " /* plant:searchable-signed-in */
      + "AND substr(a.org, 1, ?3) <> ?4 AND a.org <> ?5))")
      .bind(licence, cut, PERSON.length, PERSON, PERSONAL).all();
    for (const r of rows.results) if (await personOutOf(c.cfg, licence, r.person) === pseudonym) return r;
    return null;
  }
  /* THE LEAD WHOSE INVITATION TO `who`'s address on `lic` stands, named by the pseudonym invitedOf gave (a licence whose seats follow Entra, where
     a lead is one by role and no naming is kept); null for anyone else. */
  async function inviterNamed(c, lic, who, pseudonym) {
    const rows = await statementOf(c.db, q => "SELECT i.lead AS lead FROM invites i WHERE i.licence = " + q(lic.id) + " AND " + inviteFor(q, who, "i")
      + " AND " + inviteOpen(q, "i", c.now)).all();
    for (const r of rows.results) if (await personOutOf(c.cfg, lic.id, r.lead) === pseudonym) return r.lead;
    return null;
  }
  /* AN ADDRESS ONE MAY INVITE WHERE THE SEATS FOLLOW ENTRA (the ruling on joining a team there): a colleague one may invite, found
     by the whole address as their sign-in gave it (person_terms holds the folded address whole) in an organisation the licence admits, signed
     in within LIST_DAYS, whose latest proved sign-in held Etiuda.Agent. Anyone else, someone who never signed in included, is no invitation.
     Answers every such person behind the address, none where there is no one; `roles` 0 answers everyone signed in behind it, whatever role. */
  async function invitableAt(c, licence, address, roles = ROLE_BITS.agent) {
    const want = await addressKeyed(c.cfg, address);
    const rows = (await c.db.prepare("SELECT DISTINCT p.person AS person, p.address AS address FROM person_terms t JOIN persons p ON p.person = t.person "
      + "WHERE t.term = ?2 AND t.org IN (SELECT org FROM admits WHERE licence = ?1 AND substr(org, 1, ?3) <> ?4 AND org <> ?5) "
      + "AND p.signed_at > ?6 AND (p.roles & ?7) = ?7 LIMIT ?8")
      .bind(licence, (foldSearch(address) || "").slice(0, ADDRESS_MAX), PERSON.length, PERSON, PERSONAL, c.now - LIST_DAYS * DAY, roles, FIND_MAX).all()).results;
    const found = new Set();
    for (const r of rows) if (await addressKeyed(c.cfg, r.address) === want) found.add(r.person);
    return [...found];
  }
  /* A LEAD OF `lic` named by the pseudonym a sign-in answer gave: its owner or a lead it named (lead_names); null for anyone else. */
  async function leadNamed(db, cfg, lic, pseudonym) {
    const rows = await db.prepare("SELECT owner AS person FROM licences WHERE id = ?1 AND owner IS NOT NULL UNION SELECT person FROM lead_names WHERE licence = ?1").bind(lic.id).all();
    for (const r of rows.results) if (await personOutOf(cfg, lic.id, r.person) === pseudonym) return r.person;
    return null;
  }
  /* WHETHER `lead` (a person) LEADS `team`, as the team's record says: whatever becomes of its door, which a sign-out or a lost key takes away. While
     a whole team's order waits for its new leader to name a team, nobody leads it. */
  const leadsTeam = async (db, lead, team) => !!(await db.prepare("SELECT 1 AS t FROM teams WHERE team = ?2 AND person = ?1 AND ended_at = 0 "
    + "AND NOT EXISTS (SELECT 1 FROM move_orders o WHERE o.team = ?2 AND o.whole = 1 AND o.to_team IS NULL)").bind(lead, team).first());
  /* ...and whether a desk can be let in there now too: a door one of their Studio keys set for it on licence L stands. Asked where people are
     about to be brought to that team. */
  const leadsNow = async (db, L, lead, team) => await leadsTeam(db, lead, team) && !!(await db.prepare("SELECT 1 AS t FROM doors d JOIN bindings b ON b.lead = d.lead "
    + "AND b.licence = d.licence WHERE d.licence = ?1 AND b.person = ?2 AND d.team = ?3").bind(L, lead, team).first());
  /* THE NAMES OF MANY TEAMS AT ONCE, the one way a name is read: `pairs` of [licence, team], answered by (licence, team) => the name or null. A
     licence reads only the name of a team that stands and is on it: recorded there, or with a door, a leaderless row or a whole order waiting there.
     One read and one key for them all, so an answer may name every team of a licence. Null for every team without the service's secret. */
  async function teamNames(db, env, pairs) {
    const want = new Map(pairs.filter(p => typeof p[1] === "string").map(p => [p.join("/"), p])), got = new Map(), keep = want.size ? keepOf(env) : null;
    const rows = !keep ? [] : (await db.prepare("SELECT j.l AS l, n.team AS team, n.sealed AS sealed, n.sealed_by AS sealed_by FROM (SELECT json_extract(value, '$[0]') AS l, "
      + "json_extract(value, '$[1]') AS team FROM json_each(?1)) j JOIN team_names n ON n.team = j.team JOIN teams t ON t.team = j.team AND t.ended_at = 0 WHERE t.licence = j.l "
      + "OR EXISTS (SELECT 1 FROM doors d WHERE d.licence = j.l AND d.team = j.team) OR EXISTS (SELECT 1 FROM teams_left tl WHERE tl.licence = j.l AND tl.team = j.team) "
      + "OR EXISTS (SELECT 1 FROM move_orders o WHERE o.licence = j.l AND o.team = j.team AND o.whole = 1 AND o.to_team IS NULL)") /* plant:team-names-here */
      .bind(JSON.stringify([...want.values()])).all()).results;
    const keys = new Map();
    await Promise.all(rows.map(async r => { const name = await openKeep(keep, teamNameBound(r), r.sealed, r.sealed_by, keys); if (typeof name === "string") got.set(r.l + "/" + r.team, name); }));
    return (licence, team) => got.get(licence + "/" + team) || null;
  }
  /* AN OFFER OF A CATALOG (catalog_offers): its rows with the team's relay and leader, by name, and the author's name. */
  const OFFER_ID_RE = /^[0-9a-f]{32}$/, CATALOG_ID_RE = /^[a-z0-9][a-z0-9-]{2,63}$/;
  /* A leader chooses catalog ids freely, so a licence's standing offers are capped: the cap bounds its rows and the list answered, which
     Studio reads only so far (LIST_ANSWER_MAX). 3,000 is 1,000 teams with 3 catalogs each. */
  const OFFERS_MAX = 3000, OFFERS_SHOWN = OFFERS_MAX + 500;
  /* One author has room for a third of them, one catalog on each of 1,000 teams, so nobody fills a licence alone. */
  const OFFERS_AUTHOR_MAX = 1000;
  /* TEAM `t` CAN BE OFFERED A CATALOG by the key `author` on licence `l` (SQL): it stands there with a door and a leader who is somebody else, and waits for no new one. */
  const OFFER_TEAM = (l, t, author) => "EXISTS (SELECT 1 FROM teams t JOIN doors d ON d.team = t.team AND d.licence = " + l + " WHERE t.team = " + t + " AND t.licence = " + l + " AND t.ended_at = 0 AND t.person IS NOT NULL " /* plant:offer-licence */
    + "AND NOT EXISTS (SELECT 1 FROM bindings ab WHERE ab.lead = " + author + " AND ab.person = t.person) " /* plant:offer-other */
    + "AND NOT EXISTS (SELECT 1 FROM move_orders o WHERE o.team = " + t + " AND o.whole = 1 AND o.to_team IS NULL))";
  const OFFER_ROWS = "SELECT o.*, t.rt AS rt, t.url AS url, t.person AS person, (t.ended_at > 0) AS team_ended, lp.name AS leader, ap.name AS author_name, op.name AS offered_name, "
    + "(SELECT group_concat(d.lead) FROM doors d WHERE d.team = o.team AND d.licence = o.licence AND d.rt = t.rt) AS leads FROM catalog_offers o "
    + "LEFT JOIN teams t ON t.team = o.team LEFT JOIN persons lp ON lp.person = t.person LEFT JOIN persons ap ON ap.person = o.author_person LEFT JOIN persons op ON op.person = o.offered_by ";
  /* A TEAM OF LICENCE ?1, over teams t: recorded there, or one its recorded leader sets a door of there (a leader who brought their team along). */
  const TEAM_HERE = "(t.licence = ?1 OR EXISTS (SELECT 1 FROM doors td JOIN bindings tb ON tb.lead = td.lead WHERE td.licence = ?1 AND td.team = t.team AND tb.person = t.person))";

  /* THE LEADS TO ASK (the design's 1.2: "The sign-in answers carry, where the person is not seated and their organisation's licence is found, the
     leads to ask"; who sees what, its 2.2: a colleague sees "the leads' names and their teams' names, in the chooser; never an address"): the
     organisation's running paid licence, by its public reference, and its owner (marked the administrator, whom "I do not know" asks) and the
     leads it named, each by their pseudonym on it and the name the service keeps of them, with their teams by id and name. Null for a personal
     account and where the organisation holds no such licence. `staging` true on the Test Service alone, where ORG_TRIAL counts too. */
  async function leadsFor(db, env, cfg, s, now, staging) {
    if (s.personal) return null;
    const lic = await db.prepare("SELECT id, owner FROM licences l WHERE (l.refunded = 0 AND l.seat_source = 'admit' AND l.trial_ends IS NULL "
      + "AND l.paid_until > ?1 AND l.id IN (SELECT licence FROM admits WHERE provider = ?2 AND org = ?3))"
      + (staging === true ? " OR " + ORG_TRIAL("l", "?2", "?3", "?4", "?1") : "") + " ORDER BY l.paid_until DESC, l.id DESC LIMIT 1")
      .bind(...[now, s.provider, s.org].concat(staging === true ? [s.person] : [])).first();
    if (!lic) return null;
    const rows = await db.prepare("SELECT p.person AS person, p.name AS name, (p.person IS ?2) AS admin FROM persons p WHERE p.person IS ?2 "
      + "OR p.person IN (SELECT person FROM lead_names WHERE licence = ?1) ORDER BY admin DESC, p.name, p.person LIMIT ?3").bind(lic.id, lic.owner, LIST_MAX).all();
    const doors = await db.prepare("SELECT b.person AS person, d.team AS team FROM doors d JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence "
      + "WHERE d.licence = ?1 AND b.person IS NOT NULL ORDER BY d.at DESC, d.team").bind(lic.id).all();
    const people = [], lead = new Set(rows.results.map(r => r.person)), named = await teamNames(db, env, doors.results.filter(d => lead.has(d.person)).map(d => [lic.id, d.team]));
    for (const r of rows.results) {
      const teams = [];
      for (const d of doors.results) if (d.person === r.person && !teams.some(x => x.team === d.team)) teams.push({ team: d.team, label: named(lic.id, d.team) });
      people.push(Object.assign({ person: await personOutOf(cfg, lic.id, r.person), name: r.name }, r.admin === 1 ? { admin: true } : {}, { teams }));
    }
    return { ref: await refOf(cfg, lic.id), people };
  }

  /* THE PERSON'S OPEN REQUESTS (piece asked): each ask of this person that is still open (state open or offered, within ASK_MS),
     the licence by the reference a sign-in already gives and the lead in the shape leadsFor gives a lead, with asks.at, the service's
     clock when the request was made. One read, and nothing written. Empty where they have none: the answer then carries no asked key.
     A request answered (accepted or refused), taken back (the row deleted), past ASK_MS, or on a licence one may no longer
     join (JOINABLE) is not in the read. One passed to another lead stays, and names that lead. */
  async function askedOf(db, env, cfg, person, now) {
    const rows = (await db.prepare("SELECT a.id AS id, a.licence AS licence, a.lead AS lead, a.at AS at, p.name AS name, (a.source = 'unconfirmed' AND a.state = 'open') AS hidden, "
      + "(p.person = l.owner) AS admin, d.team AS team FROM asks a "
      + "JOIN persons p ON p.person = a.lead JOIN licences l ON l.id = a.licence "
      + "LEFT JOIN bindings b ON b.licence = a.licence AND b.person = a.lead "
      + "LEFT JOIN doors d ON d.licence = b.licence AND d.lead = b.lead "
      + "WHERE a.person = ?1 /* plant:asked-person */ "
      + "AND a.state IN ('open', 'offered') /* plant:asked-state */ "
      + "AND a.at > ?2 /* plant:asked-expiry */ "
      + "AND l.refunded = 0 AND l.seat_source = 'admit' AND ((l.trial_ends IS NULL AND l.paid_until > ?3) OR l.trial_ends > ?3) /* plant:asked-joinable */ "
      + "ORDER BY a.at, a.id, d.at DESC, d.team").bind(person, now - ASK_MS, now).all()).results;
    const out = [], byId = new Map(), named = await teamNames(db, env, rows.filter(r => Number(r.hidden) !== 1).map(r => [r.licence, r.team]));
    for (const r of rows) {
      let e = byId.get(r.id);
      /* A request the safeguard could not take, still open, names no lead name, admin mark or team, as its invitation named none (invitedOf). */
      const hidden = Number(r.hidden) === 1; /* plant:asked-unconfirmed */
      if (!e) {
        const lead = Object.assign({ person: await personOutOf(cfg, r.licence, r.lead), name: hidden ? null : r.name },
          !hidden && Number(r.admin) === 1 ? { admin: true } : {}, { teams: [] });
        e = { licence: await refOf(cfg, r.licence), lead, at: r.at, seen: new Set() };
        byId.set(r.id, e);
        out.push(e);
      }
      if (!hidden && typeof r.team === "string" && !e.seen.has(r.team)) { e.seen.add(r.team); e.lead.teams.push({ team: r.team, label: named(r.licence, r.team) }); }
    }
    return out.map(e => ({ licence: e.licence, lead: e.lead, at: e.at }));
  }

  /* A CONFIRMED REQUEST'S DOOR: where person P's own Join on licence L, on an invitation the safeguard could not take (asks.source
     "unconfirmed"), was accepted while the request lives, the team their admission there names and the lead key that lead's door for it
     stands under, chosen as invitedOf chooses; {licence, team, key}, or null. invitedOf withholds both until then, so this is the first
     answer that names them, and the desk knocks that door as it knocks a vouched Join's. */
  async function confirmedOf(db, cfg, L, P, now) {
    const r = await db.prepare("SELECT a.team AS team, d.lead AS door_key FROM asks k JOIN admitted_by a ON a.licence = k.licence AND a.person = k.person "
      + "JOIN doors d ON d.licence = a.licence AND d.team = a.team AND d.lead IN (SELECT b.lead FROM bindings b WHERE b.licence = a.licence AND b.person = a.lead) "
      + "WHERE k.licence = ?1 AND k.person = ?2 AND k.source = 'unconfirmed' AND k.state = 'accepted' AND k.at > ?3 /* plant:confirmed-accepted */ "
      + "AND a.team IS NOT NULL ORDER BY k.answered_at DESC, d.at DESC, d.lead LIMIT 1").bind(L, P, now - ASK_MS).first();
    return r && typeof r.team === "string" && typeof r.door_key === "string" && HEX64.test(r.door_key) ? { licence: await refOf(cfg, L), team: r.team, key: r.door_key } : null;
  }

  /* An admission already there, put on a team by an act made at the time given: a later act that had put them there still counts. */
  /* When the row `a` of admitted_by was put on its team: as its last change of leader found it (came_from), or its own time where that is later than the change. */
  const PUT_ON = a => "COALESCE((SELECT json_extract(h.value, '$[5]') FROM json_each(" + a + ".came_from) h WHERE json_extract(h.value, '$[3]') > " + a + ".put_at ORDER BY h.key DESC LIMIT 1), " + a + ".put_at)";
  const PUT_LATEST = "placed_at = CASE WHEN team IS excluded.team THEN MAX(placed_at, excluded.placed_at) ELSE excluded.placed_at END, put_at = MAX(put_at, excluded.put_at)"; /* plant:put-latest */

  /* The trial of the owner of licence `L`: where somebody it had no seat for was removed, their day is kept there too (freedLeft), and goes as they are seated.
     Found by its unit, which is its owner, since a sign-in reads this and `owner` has no index. */
  const TRIAL_BEFORE = L => "SELECT bt.id FROM licences bl JOIN licences bt ON bt.trial_unit = '" + PERSON + "' || bl.owner WHERE bl.id = " + L + " AND bt.trial_ends IS NOT NULL";
  /* THE PLACE TAKEN, IN ONE BATCH (ruled 22:15: "A seat is taken at Accept, or at the person's own sign-in when invited by address"): person P
     seated by a desk seat on licence L, counted as takeSeat counts (P excluded), their one desk seat moved here from wherever it was; admitted
     there by name, on `lead`'s `team`, any other lead's team on L left (a desk is on one team at a time, 21:35); an invitation to their address
     there spent (`spend`, which the caller places in its batch). Every statement only where `go(q)` holds; the admission only where the seat was taken now or P's desk seat is freed somewhere
     (a freed seat is taken again only by its person's fresh proof: they are admitted, and seated at their next sign-in). WHAT WAS HELD AND LEFT
     GOES (the test architect's hold 1 on S2; the design's A2, the acceptance "leaves any other team first"): `held`, the JSON list of what the
     person held when they pressed (holdings), names the licences where they held a desk seat or a team, and on each but L their admission by
     name and their teams go in the same batch, so no admission elsewhere puts the desk back at its next renewal. An organisation's admission
     elsewhere is not theirs and stays (a name outranks it). {stmts, done(q)}, done the condition the place was taken on, for the statements after. `put`
     is when the leader's act this completes was made, their invitation or their Accept, else now: they are on the team as of that, so a removal made
     between it and the press still stands over it. */
  function placeStatements(db, o) {
    const { P, L, lead, team, provider, org, proved, now, go, held } = o, put = o.put === undefined ? now : o.put;
    const LEFT = q => "SELECT CAST(substr(value, 6) AS INTEGER) FROM json_each(" + q(held || "[]") + ") WHERE value LIKE 'seat:%' "
      + "UNION SELECT CAST(substr(value, 6, instr(substr(value, 6), ':') - 1) AS INTEGER) FROM json_each(" + q(held || "[]") + ") WHERE value LIKE 'team:%'";
    /* A SEAT FREED BEFORE ITS PERSON'S LAST FRESH SIGN-IN IS FREED NO LONGER (review 48's finding 9, A5c; the words: "freed
       on A, waiting on B: quiet renewals 403 until a fresh sign-in"): the fresh proof the comment above asks for is a desk's interactive sign-in,
       which alone writes person_desks.signed_at (a quiet renewal writes it nowhere but on an Entra licence, whose renewal carries its token
       too); where it is later than the removal stamped on the freed seat's licence, the person has proved afresh, and the place is taken now.
       A seat freed after that sign-in, or freed with no stamp, stays freed, as before. */
    const FREED = q => "EXISTS (SELECT 1 FROM seats s WHERE s.person = " + q(P) + " AND s.proved_at = 0"
      + " AND NOT EXISTS (SELECT 1 FROM removals r WHERE r.person = s.person AND r.licence = s.licence"
      + " AND r.at < (SELECT MAX(d.signed_at) FROM person_desks d WHERE d.person = s.person)))"; /* plant:place-freed-reproved */
    const TAKEN = q => "EXISTS (SELECT 1 FROM seats WHERE person = " + q(P) + " AND licence = " + q(L) + " AND seen_at = " + q(now) + ")";
    const done = q => go(q) + " AND (" + TAKEN(q) + (o.freedDone === false ? "" : " OR " + FREED(q)) + ")"; /* plant:ask-freed-done */
    /* The room a seat needs on L: a free seat, or P being kept by the rule. The insert below and askOrTake's reading of a refusal share it. */
    const ROOM = q => "((SELECT COUNT(*) FROM seats o WHERE o.licence = " + q(L) + " AND o.person <> " + q(P) + " AND o.seen_at > " + q(now)
        + " - (SELECT grace_days FROM licences WHERE id = " + q(L) + ") * " + q(DAY) + " AND o.proved_at > " + q(now - PROOF_MS) + ") "
        + "< (SELECT " + inForceCol("seats", "licences.id", q(now)) + " FROM licences WHERE id = " + q(L) + ") " /* plant:place-room */
        /* A PERSON WHO STAYS KEEPS THEIR SEAT ON THE PRESS TOO (the test architect's rating of the invite path, class B): where in-force seats are
           below the seated, room counts every other person seated and refuses even a person the rule keeps; the sign-in admits them by the rule
           (takeSeat), and so does this press, on the licence they sit on now (the rule lists only persons seated there). */
        + "OR " + q(P) + " IN (" + stayingPersons(q(L), q(now), q(now - PROOF_MS)) + ")) "; /* plant:place-stays */
    const stmts = [
      statementOf(db, q => "INSERT INTO seats (person, licence, provider, org, seated_at, seen_at, proved_at, code) SELECT "
        + [q(P), q(L), q(provider), q(org), q(now), q(now), q(proved), "(SELECT code FROM persons WHERE person = " + q(P) + ")"].join(", ") + " WHERE " + go(q) + " AND NOT " + FREED(q) + " AND " + ROOM(q)
        + "ON CONFLICT (person) DO UPDATE SET licence = excluded.licence, provider = excluded.provider, org = excluded.org, seen_at = excluded.seen_at, "
        + "proved_at = MAX(seats.proved_at, excluded.proved_at), seated_at = CASE WHEN seats.licence = excluded.licence THEN seats.seated_at ELSE excluded.seated_at END"),
      statementOf(db, q => "INSERT INTO admits (licence, provider, org) SELECT " + q(L) + ", " + q(provider) + ", " + q(PERSON + P) + " WHERE " + done(q) + " ON CONFLICT DO NOTHING"),
      statementOf(db, q => "DELETE FROM admitted_by WHERE licence = " + q(L) + " AND person = " + q(P) + " AND lead <> " + q(lead) + " AND " + done(q)), /* plant:place-one-team */
      statementOf(db, q => "INSERT INTO admitted_by (licence, person, lead, team, placed_at, put_at) SELECT " + [q(L), q(P), q(lead), q(team), q(put), q(put)].join(", ") + " WHERE " + done(q)
        + " ON CONFLICT (licence, person, lead) DO UPDATE SET team = excluded.team, " + PUT_LATEST), /* plant:place-team */
      statementOf(db, q => "DELETE FROM admits WHERE org = " + q(PERSON + P) + " AND licence <> " + q(L) + " AND licence IN (" + LEFT(q) + ") AND " + done(q)), /* plant:place-left-admits */
      statementOf(db, q => "DELETE FROM admitted_by WHERE person = " + q(P) + " AND licence <> " + q(L) + " AND licence IN (" + LEFT(q) + ") AND " + done(q)), /* plant:place-left-teams */
      statementOf(db, q => "DELETE FROM seat_stays WHERE person = " + q(P) + " AND licence <> " + q(L) + " AND licence IN (" + LEFT(q) + ") AND " + done(q)),
      statementOf(db, q => "DELETE FROM removals WHERE person = " + q(P) + " AND licence IN (" + TRIAL_BEFORE(q(L)) + ") AND " + go(q) + " AND " + TAKEN(q)), /* plant:place-removal-cleared */
    ];
    /* `o.lifts`: a removal from L is lifted where the place is taken, read right after the seat, before anything below spends what `go` reads. */
    if (o.lifts) stmts.splice(1, 0, statementOf(db, q => "DELETE FROM licence_exclusions WHERE licence = " + q(L) + " AND person = " + q(P) + " AND " + done(q)));
    /* The invitation is spent by the caller after these: where its `go` reads that invitation, after every statement done(q) guards. */
    const spend = statementOf(db, q => "DELETE FROM invites WHERE licence = " + q(L) + " AND address = " + q(o.addressKey === undefined ? null : o.addressKey) + " AND " + done(q)); /* plant:place-fold */
    return { stmts, spend, done, admitted: o.lifts ? 4 : 3, freed: FREED, room: ROOM };
  }
  /* What placing P needs that the service keeps: their provider, the organisation their latest desk signed in from (keyed; a personal account
     its own), and their last proof (persons.signed_at), which the seat counts from. */
  /* ONE FOLD (the test architect's hold 5): an address is compared folded by the service, in JavaScript, never by SQL's lower(), which leaves a
     capital outside ASCII as it is; keyOfAddress is that fold, at every write and every comparison. */
  const placeOf = (db, P) => db.prepare("SELECT p.provider AS provider, p.signed_at AS proved, p.address AS address, (SELECT d.org FROM person_desks d WHERE d.person = p.person "
    + "ORDER BY d.signed_at DESC LIMIT 1) AS org FROM persons p WHERE p.person = ?1").bind(P).first();

  /* WHEN A PERSON JOINED, written beside each of their own Joins while `when(q)` holds: their place is dated by the invitation, so that a leader's removal
     made since stands over it, and only this says that the Join came later than their own word of having left (teamLeft). An ask answered at once, by the
     key it was pressed on, kept as long as that place stands (purgeRetention) and gone with the person's data as any ask. */
  const joinSaid = (db, o, when) => statementOf(db, q => "INSERT INTO asks (id, licence, person, lead, team, key, source, at, state, answered_at) SELECT " + [q(randomHex(16)), q(o.L), q(o.P), q(o.lead), q(o.team), q(o.key), "'org'", q(o.now), "'accepted'", q(o.now)].join(", ")
    + (when ? " WHERE " + when(q) : ""));

  /* A JOIN WHERE THE SEATS FOLLOW ENTRA (the ruling on joining a team there: "joining touches no seat"): the person's own press, from a desk, on
     an invitation to them from the lead it names that the safeguard lets them take (inviteSafe) and that still stands (inviteStands) puts them
     on that lead's team in one batch: their membership (admitted_by, on the invitation's team, which a press naming a team must name), any
     other lead's team on the licence left, an open ask there gone, every invitation to them there spent, other leads' included. No seat,
     admission or holding elsewhere is written or moved: the desk keeps the seat its role gave. Anything else, one the safeguard cannot take
     included, is answered as a key with no seat, nothing written. */
  async function joinTeam(c, who, lic, lead, b) {
    const now = c.now, L = lic.id, P = who.person;
    /* A team is the whole of what joining gives, so an invitation naming none is taken by nobody, and the press joins the invitation's team. */
    /* Only an invitation still standing (inviteStands) is taken, so a press on one whose lead or door has gone leaves the person's own team as it
       was. No owner's bar is read: this Join moves no seat. */
    const takes = q => "i.licence = " + q(L) + " AND " + inviteFor(q, who, "i") + " AND i.lead = " + q(lead) + " AND i.team IS NOT NULL" /* plant:join-team-named */
      + (b.team !== undefined ? " AND i.team = " + q(b.team) : "") + " AND " + inviteOpen(q, "i", now)
      + " AND " + inviteStands(q, "i", now) /* plant:join-stands */
      + " AND " + inviteSafe(q, who, q(L), "i"); /* plant:join-no-owner-bar */
    const inv = await statementOf(c.db, q => "SELECT i.team AS team, i.at AS at FROM invites i WHERE " + takes(q)).first();
    if (await isLeader(c.db, L, P)) return noSeatHere();
    if (!inv) return await joinedOn(c, P, b) ? answer(200, { ok: true, state: "accepted" }) : noSeatHere();
    if (await removedOn(c.db, L, P) && !await liftsRemoval(c.db, L, lead)) return removedAnswer();
    const team = inv.team;
    const still = q => "NOT " + LEADER(q, P, L) + " AND EXISTS (SELECT 1 FROM invites i JOIN licences l ON l.id = i.licence WHERE " + takes(q) + " AND " + MEMBER_JOINABLE(q, now) /* plant:member-still-joinable */
      + " AND " + MEMBER_OF(q, who, "l") + ")"; /* plant:member-still-of */
    const said = { L, P, lead, team, key: b.key, now }, spent = [joinSaid(c.db, said),
      statementOf(c.db, q => "DELETE FROM asks WHERE licence = " + q(L) + " AND person = " + q(P) + " AND state IN ('open', 'offered')"),
      statementOf(c.db, q => "DELETE FROM invites WHERE licence = " + q(L) + " AND " + inviteFor(q, who, "invites"))];
    const moved = await joinMoves(c, { L, P, lead, team, named: true, put: inv.at, go: still, after: spent });
    if (moved !== null) return moved === "moved" ? answer(200, { ok: true, state: "accepted" }) : noSeatHere();
    const res = await c.db.batch([
      statementOf(c.db, q => "DELETE FROM admitted_by WHERE licence = " + q(L) + " AND person = " + q(P) + " AND lead <> " + q(lead) + " AND " + still(q)),
      statementOf(c.db, q => "INSERT INTO admitted_by (licence, person, lead, team, placed_at, put_at) SELECT " + [q(L), q(P), q(lead), q(team === undefined ? null : team), q(inv.at), q(inv.at)].join(", ")
        + " WHERE " + still(q) + " ON CONFLICT (licence, person, lead) DO UPDATE SET team = excluded.team, " + PUT_LATEST), /* plant:join-put-invited */
      statementOf(c.db, q => "DELETE FROM asks WHERE licence = " + q(L) + " AND person = " + q(P) + " AND state IN ('open', 'offered') AND " + still(q)),
      liftedWhen(c.db, L, P, still),
      joinSaid(c.db, said, still), /* plant:join-said-entra */
      statementOf(c.db, q => "DELETE FROM invites WHERE licence = " + q(L) + " AND " + inviteFor(q, who, "invites") + " AND " + still(q)),
    ]);
    /* D1 counts a trigger's rows in `changes`, and admitted_by has triggers: a row that landed there is "> 0", never "=== 1". */
    return res[1].meta.changes > 0 ? answer(200, { ok: true, state: "accepted" }) : noSeatHere();
  }

  /* THE PERSON'S PRESS (route ask): where a lead of `lic` already pressed for `who` (an invitation to their address there that they may take, or
     an Accept that waits for them, "offered"), it takes effect now, in one batch; else the ask is kept, with what they hold now (holdings),
     which pressing agreed to leave. The answer's state: "accepted", or "waiting" with the ask's end; a full licence "full", writing nothing. */
  async function askOrTake(c, who, lic, lead, b) {
    const now = c.now, L = lic.id, P = who.person;
    /* A PRESS completes what a lead pressed, from a desk or a Studio alike: an ask is for the one seat. */
    const offered = await c.db.prepare("SELECT id, lead, team, at, source, answered_at AS put FROM asks WHERE licence = ?1 AND person = ?2 AND state = 'offered' AND at > ?3").bind(L, P, now - ASK_MS).first();
    /* Only an invitation they may take (the safeguard holds, no owner's bar) is a pending press (the test architect's hold 7); any other leaves the
       press an ordinary ask, and "full" is said only by a full licence. */
    const leads = await staysPut(c.db, L, P, now);
    /* The refusal of a press on an invitation that may not move them: its own code where they lead on another licence (LEADS_AWAY), said to them alone,
       with no reason in it. The leader's own acts (acceptAsk) and their list never carry it. */
    const leadsAway = async () => !!(await statementOf(c.db, q => "SELECT 1 AS l WHERE " + LEADS_AWAY(q, P, L, now)).first());
    const heldBack = async () => (await leadsAway() ? answer(409, { ok: false, reason: "cannot-join" }) : noSeatHere()); /* plant:cannot-join-said */
    if (leads && (offered ? offered.source === "unconfirmed" : await statementOf(c.db, q => "SELECT 1 AS i FROM invites i WHERE i.licence = " + q(L) + " AND i.lead = " + q(lead) + " AND " + inviteFor(q, who, "i")
      + " AND " + inviteOpen(q, "i", now)).first())) return heldBack(); /* plant:press-leads */
    const invited = !offered && !leads ? await statementOf(c.db, q => "SELECT i.address AS address, i.lead AS lead, i.team AS team, i.at AS put FROM invites i WHERE i.licence = "
      + q(L) + " AND " + inviteFor(q, who, "i") + " AND " + inviteOpen(q, "i", now) + " AND " + inviteTakes(q, who, q(L), now, "i") + " ORDER BY i.lead = " + q(lead) + " DESC").first() : null; /* plant:pending-takes */
    const pending = offered || invited;
    /* A person removed here takes only what the owner or a co-administrator pressed, which lifts the removal; anything else is "removed". */
    if (await removedOn(c.db, L, P) && (!pending || !await liftsRemoval(c.db, L, pending.lead))) return removedAnswer(); /* plant:press-removed */
    if (pending) {
      const still = offered
        ? q => "EXISTS (SELECT 1 FROM asks WHERE id = " + q(offered.id) + " AND state = 'offered')" + (offered.source === "unconfirmed" ? " AND NOT " + STAYS(q, P, L, now) : "")
        : q => "NOT " + STAYS(q, P, L, now) + " AND EXISTS (SELECT 1 FROM invites i JOIN licences l ON l.id = i.licence WHERE i.licence = " + q(L) + " AND i.address = " + q(invited.address) + " AND " + inviteOpen(q, "i", now)
          + " AND " + JOINABLE(q, now) + " AND " + inviteTakes(q, who, q(L), now, "i") + ")"; /* plant:join-still */
      const p = await placeOf(c.db, P);
      const heldNow = (await statementOf(c.db, q => "SELECT json_group_array(tok) AS h FROM (" + holdings(q, P, q(L), q(pending.lead), now) + ")").first()).h;
      /* The request's team only where it names the lead whose invitation or Accept this completes; else that lead's own (the test architect's hold 3
         on S2: the request's team was checked against the lead it names, while the place is written under pending.lead). */
      const team = b.team !== undefined && lead === pending.lead ? b.team : pending.team; /* plant:press-team */
      /* A WAITING ACCEPT WHOSE LEAD IS NO LONGER A LEAD OF THE LICENCE (LEAD_STANDS), on a team or none, goes back to the owner as below. */
      if (offered && !await c.db.prepare("SELECT 1 AS s FROM licences l WHERE l.id = ?1 AND " + LEAD_STANDS("?2")).bind(L, pending.lead).first()) { /* plant:press-lead-named */
        await c.db.prepare("UPDATE asks SET state = 'open', answered_at = 0, lead = COALESCE((SELECT owner FROM licences WHERE id = ?1), lead) WHERE id = ?2 AND state = 'offered'")
          .bind(L, offered.id).run();
        return answer(200, { ok: true, state: "waiting", until: offered.at + ASK_MS });
      }
      /* A WAITING ACCEPT WHOSE LEAD NO LONGER HOLDS A LIVE DOOR ON ITS TEAM (DOOR_LEAD_LIVE) seats nobody: the ask goes back to the owner, open,
         for a team with a live door or a refusal, and the press is answered as a kept ask. */
      if (offered && team !== null && team !== undefined && !await c.db.prepare("SELECT 1 AS t FROM doors d JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence "
          + "JOIN licences l ON l.id = d.licence WHERE d.licence = ?1 AND d.team = ?4 AND b.person = ?3 AND " + DOOR_LEAD_LIVE)
          .bind(L, now - PROOF_MS, pending.lead, team, now - ENTRA_PROOF_MS, now, DAY).first()) { /* plant:press-door-live */
        await c.db.prepare("UPDATE asks SET state = 'open', answered_at = 0, lead = COALESCE((SELECT owner FROM licences WHERE id = ?1), lead) WHERE id = ?2 AND state = 'offered'")
          .bind(L, offered.id).run();
        return answer(200, { ok: true, state: "waiting", until: offered.at + ASK_MS });
      }
      const place = placeStatements(c.db, { addressKey: await addressKeyed(c.cfg, p.address), P, L, lead: pending.lead, team: team === undefined ? null : team, provider: p.provider,
        org: p.org || PERSON + P, proved: p.proved, now, put: pending.put, go: still, held: heldNow, freedDone: false, lifts: true }); /* plant:press-put */
      const why = async () => {
        if ((invited || offered.source === "unconfirmed") && await staysPut(c.db, L, P, now)) return heldBack();
        /* "signin" only where the freed seat was what stopped the press: the invitation still stands and the licence has room. */
        if (await statementOf(c.db, q => "SELECT 1 AS f WHERE " + place.freed(q) + " AND " + still(q) + " AND " + place.room(q)).first()) return signinAgain(); /* plant:press-freed-signin */
        return noSeat();
      };
      const said = { L, P, lead: pending.lead, team, key: b.key, now };
      if (invited || offered.source === "unconfirmed") {
        const moved = await joinMoves(c, { L, P, lead: pending.lead, team, named: lead === pending.lead && (b.team === undefined || b.team === pending.team), put: pending.put, go: still, place, provider: p.provider, after: [joinSaid(c.db, said), /* plant:join-said-moved */
          statementOf(c.db, q => "UPDATE asks SET state = 'accepted', answered_at = " + q(now) + " WHERE licence = " + q(L) + " AND person = " + q(P) + " AND state IN ('open', 'offered')"),
          statementOf(c.db, q => "DELETE FROM invites WHERE licence = " + q(L) + " AND " + inviteFor(q, who, "invites"))] });
        if (moved !== null) return moved === "moved" ? answer(200, { ok: true, state: "accepted" }) : moved === "full" ? why() : heldBack();
      }
      const answered = statementOf(c.db, q => "UPDATE asks SET state = 'accepted', answered_at = " + q(now) + " WHERE licence = " + q(L)
        + " AND person = " + q(P) + " AND state IN ('open', 'offered') AND " + place.done(q));
      /* The guard reads the invitation, so it is spent last; or the waiting Accept, so that is answered last. */
      const res = await c.db.batch(place.stmts.concat(typeof team === "string" ? [joinSaid(c.db, said, place.done)] : [], /* plant:join-said */
        offered ? [place.spend, answered] : [answered, place.spend])); /* plant:press-spend-order */
      return res[place.admitted].meta.changes > 0 ? answer(200, { ok: true, state: "accepted" }) : why();
    }
    /* A JOIN ON AN INVITATION THE SAFEGUARD CANNOT TAKE (board 1017's rule 1, the word: "Not vouched: their
       Accept only makes them a candidate; the seat is taken when the owner confirms that named person [...] shown with what the provider says
       of them (name, provider, account kind)"; for a member, "the lead confirms the person, as an owner does for a lead"): the press is kept
       as an ask marked unconfirmed, which only a lead's Accept (person/admit with `ask`) seats, the lead's list showing the person's name,
       provider and account kind beside it. Only the person's own press writes one; a sign-in writes none (signin/desk). Its invitation named
       them no team (invitedOf), so a press naming none is kept on the team of that lead's own invitation there, read by lead apart from the
       safeguard's test; a press naming another lead is kept on no team. */
    const unconfirmed = !leads && !!(await statementOf(c.db, q => "SELECT 1 AS u FROM invites i WHERE i.licence = " + q(L) + " AND " + inviteFor(q, who, "i")
      + " AND i.person IS NULL AND " + inviteOpen(q, "i", now) + " AND NOT " + inviteSafe(q, who, q(L), "i")).first()); /* plant:press-unconfirmed */
    /* On a team here already, only an invitation moves them: a press on one that no longer stands asks nobody, and one repeated after it moved
       them is answered as the first was. Nor is such a press kept as a request of a team leader, here or on another licence: it is refused as any
       other on an invitation that is over. */
    if (!unconfirmed && b.team !== undefined) {
      if (await joinedOn(c, P, b)) return answer(200, { ok: true, state: "accepted" });
      if (!leads && (await standing(c.db, L, P)).on.size) return noSeatHere();
      if (leads) return heldBack(); /* plant:press-leads-away */
    }
    if (!unconfirmed && leads && await isLeader(c.db, L, P)) return heldBack(); /* plant:press-leads-over */
    const invTeam = unconfirmed && b.team === undefined ? await c.db.prepare("SELECT team FROM invites WHERE licence = ?1 AND address = ?2 AND lead = ?3 AND at > ?4 AND declined_at = 0") /* plant:ask-invite-lead */
      .bind(L, who.address, lead, now - INVITE_MS).first() : null;
    const askTeam = b.team !== undefined ? b.team : invTeam && typeof invTeam.team === "string" ? invTeam.team : null; /* plant:ask-invite-team */
    const id = randomHex(16);
    await c.db.batch([
      c.db.prepare("DELETE FROM asks WHERE licence = ?1 AND person = ?2 AND state IN ('open', 'offered')").bind(L, P),
      statementOf(c.db, q => "INSERT INTO asks (id, licence, person, lead, team, key, source, held, at) SELECT " + [q(id), q(L), q(P), q(lead), q(askTeam),
        q(b.key), q(unconfirmed ? "unconfirmed" : "org"), "(SELECT json_group_array(tok) FROM (" + holdings(q, P, q(L), q(lead), now) + "))", q(now)].join(", ")), /* plant:ask-held */
    ]);
    return answer(200, { ok: true, state: "waiting", until: now + ASK_MS });
  }

  /* A LEAD ACCEPTS AN ASK (person/admit with `ask`; ruled 22:15: "A seat is taken at Accept"): the ask open and naming this lead, or any on the
     licence for its owner. It takes effect at once, in one batch, only where the person holds
     nothing now beyond what they held when they pressed (FITS; the criterion names "an Accept of an ask whose person has
     since been seated elsewhere"); otherwise the ask is "offered" and waits for the person's own press (route ask), the answer saying it waits for
     the person. The team is the one named here, else the ask's, and the accepting lead's, or for the owner the lead's whose door holds it;
     THE OWNER CONFIRMS ANY ASK ON THEIR LICENCE, ONTO ANY TEAM A DOOR WHOSE LEAD STILL LEADS HOLDS (DOOR_LEAD_LIVE), the owner's or a co-lead's:
     an ask whose lead's seat was freed passes to the owner with its team as it was (unnamed). A team whose only doors are freed or lapsed
     leads' is refused ("team-unled"), the ask's own team included, since the person would be seated on a team that hands no door; the
     ask stays open, for a team with a live door or a refusal. A full licence is "full", writing nothing. */
  async function acceptAsk(c, b, asker) {
    const now = c.now, L = asker.licence, admin = await adminOf(c, b.lead, asker), mine = actsAs(asker, admin);
    const a = await c.db.prepare("SELECT a.person AS person, a.lead AS lead, a.team AS team, a.held AS held, a.source AS source, " + AGAIN("a") + " AS again FROM asks a WHERE a.id = ?1 AND a.licence = ?2 AND a.state = 'open' "
      + "AND a.at > ?3 AND (?5 = 1 OR " + ASK_FOR("a", "?4") + ")").bind(b.ask, L, now - ASK_MS, mine.person, admin ? 1 : 0).first();
    if (!a) return noSeatHere(); /* plant:accept-desk */
    const team = b.team !== undefined ? b.team : a.team;
    if (a.again === 1) return team === a.team ? acceptAgain(c, await againAsk(c, b.ask, mine, admin), admin) : noSeatHere();
    if (team !== null && team !== undefined && !admin /* plant:accept-team-owner */ && !await leadsTeam(c.db, mine.person, team)) return noSeatHere(); /* plant:accept-team */
    /* The owner's team is one a door on the licence holds whose lead still leads (DOOR_LEAD_LIVE): never a team nobody leads. One no door holds
       is answered as any; one only freed or lapsed leads' doors hold has its own reason, which Studio says with what the owner may do instead. */
    if (team !== null && team !== undefined && admin) {
      const door = await c.db.prepare("SELECT MAX(CASE WHEN " + DOOR_LEAD_LIVE + "THEN 1 ELSE 0 END) AS live FROM doors d LEFT JOIN bindings b ON b.lead = d.lead "
        + "AND b.licence = d.licence JOIN licences l ON l.id = d.licence WHERE d.licence = ?1 AND d.team = ?4").bind(L, now - PROOF_MS, null, team, now - ENTRA_PROOF_MS, now, DAY).first();
      if (!door || door.live === null) return noSeatHere(); /* plant:accept-team-door */
      if (door.live !== 1) return answer(409, { ok: false, reason: "team-unled" }); /* plant:accept-team-live */
    }
    /* THE TEAM'S LEAD IS THE ONE WHOSE DOOR HOLDS IT: the owner confirming on a team admits the person under a lead whose door for it is handed
       (DOOR_LEAD_LIVE), the ask's own lead first, then the owner, then the door set last, as doorsOf and confirmedOf read an admission; where
       no such door stands, under the owner. "Set last" is d.at, the lead's own signed time, as doorsOf orders by: the service writes no time
       of its own on a door, and it orders only other leads' doors, where neither the ask's lead nor the owner holds one. */
    const by = team === null || team === undefined || !admin ? mine.person : ((await c.db.prepare("SELECT b.person AS person FROM doors d "
      + "JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence JOIN licences l ON l.id = d.licence WHERE d.licence = ?1 AND d.team = ?4 "
      + "AND " + DOOR_LEAD_LIVE /* plant:accept-door-live */
      + "ORDER BY b.person = ?3 DESC, b.person = l.owner DESC, d.at DESC, d.lead LIMIT 1").bind(L, now - PROOF_MS, a.lead, team, now - ENTRA_PROOF_MS, now, DAY).first())
      || { person: mine.person }).person; /* plant:accept-door-lead */
    const P = a.person, p = await placeOf(c.db, P);
    if (!p) return noSeatHere();
    /* A person removed here is admitted again by the owner or a co-administrator alone, which lifts the removal; a team leader's Accept is "removed". */
    if (!admin && await removedOn(c.db, L, P)) return removedAnswer(); /* plant:accept-removed */
    /* E5 (the test architect's): on a licence running and paid now (JOINABLE), else nothing is written and the ask stays open. */
    if (!await statementOf(c.db, q => "SELECT 1 AS j FROM licences l WHERE l.id = " + q(L) + " AND " + JOINABLE(q, now)).first()) return noSeatHere(); /* plant:accept-joinable */
    const OPEN = q => "EXISTS (SELECT 1 FROM asks WHERE id = " + q(b.ask) + " AND licence = " + q(L) + " AND state = 'open' AND at > " + q(now - ASK_MS)
      + " AND (lead = " + q(mine.person) + " OR " + q(admin ? 1 : 0) + " = 1)) AND EXISTS (SELECT 1 FROM licences l WHERE l.id = " + q(L) + " AND " + JOINABLE(q, now) + ")";
    const FITS = q => "NOT EXISTS (SELECT 1 FROM (" + holdings(q, P, q(L), q(by), now) + ") h WHERE h.tok NOT IN (SELECT value FROM json_each((SELECT held FROM asks WHERE id = "
      + q(b.ask) + "))))"; /* plant:accept-fits */
    const addressKey = await addressKeyed(c.cfg, p.address);
    /* An unconfirmed ask comes of an invitation (STAYS). */
    const MAY = q => FITS(q) + (a.source === "unconfirmed" ? " AND NOT " + STAYS(q, P, L, now) : "");
    if (a.source === "unconfirmed" && await staysPut(c.db, L, P, now)) return noSeatHere();
    const place = placeStatements(c.db, { addressKey, P, L, lead: by, team: team === undefined ? null : team, provider: p.provider, org: p.org || PERSON + P,
      proved: p.proved, now, go: q => OPEN(q) + " AND " + MAY(q), held: a.held, lifts: true }); /* plant:accept-lifts */
    /* Confirmed on an invitation, someone on another team here is moved as their own Join would have moved them (joinMoves). */
    if (a.source === "unconfirmed" && await statementOf(c.db, q => "SELECT 1 AS f WHERE " + OPEN(q) + " AND " + MAY(q)).first()) {
      const moved = await joinMoves(c, { L, P, lead: by, team, named: true, go: q => OPEN(q) + " AND " + MAY(q), place, provider: p.provider, after: [
        statementOf(c.db, q => "DELETE FROM invites WHERE licence = " + q(L) + " AND address = " + q(addressKey)),
        statementOf(c.db, q => "UPDATE asks SET state = 'accepted', answered_at = " + q(now) + " WHERE id = " + q(b.ask))].concat(admin ? [adminAct(c, admin, "person/admit:ask", { whom: P, team, what: b.ask })] : []) });
      if (moved !== null) return moved === "moved" ? answer(200, { ok: true, admitted: b.ask, person: await personOutOf(c.cfg, L, P), seated: true }) : moved === "full" ? noSeat() : noSeatHere();
    }
    const res = await c.db.batch(place.stmts.concat([place.spend,
      statementOf(c.db, q => "UPDATE asks SET state = 'accepted', answered_at = " + q(now) + " WHERE id = " + q(b.ask) + " AND " + place.done(q)),
      statementOf(c.db, q => "UPDATE asks SET state = 'offered', answered_at = " + q(now) + ", lead = " + q(by) + ", team = " + q(team === undefined ? null : team)
        + " WHERE id = " + q(b.ask) + " AND " + OPEN(q) + " AND NOT " + FITS(q)), /* plant:accept-offered */
    ], admin ? [adminAct(c, admin, "person/admit:ask", { whom: P, team, what: b.ask, /* plant:gate-row-accept */
      when: "EXISTS (SELECT 1 FROM asks WHERE id = ?7 AND licence = ?1 AND state IN ('accepted', 'offered') AND answered_at = ?8)" })] : [], [
      c.db.prepare("SELECT state FROM asks WHERE id = ?1").bind(b.ask),
    ]));
    const state = (res[res.length - 1].results[0] || {}).state, person = await personOutOf(c.cfg, L, P);
    if (state === "offered") return answer(200, { ok: true, admitted: b.ask, person, waits: "person" });
    if (state === "accepted" && res[place.admitted].meta.changes > 0) return answer(200, { ok: true, admitted: b.ask, person, seated: res[0].meta.changes > 0 });
    return state === "open" && !(a.source === "unconfirmed" && await staysPut(c.db, L, P, now)) ? noSeat() : noSeatHere();
  }


  /* WHOM NO INVITATION MOVES ON LICENCE L (SQL over q): person P where they hold the team leader role there (leadsOn), and nobody else: a team's record
     keeps the name of a leader whose role was taken away, who stands on it as its members do (ownPlace). Wherever a leader's desk stands, none is
     shown to them, and a press on one, or a leader's confirm of such a press, is refused, read in the act's own batch. */
  const LEADER = (q, P, L) => leadsOn(q(P), q(L)); /* plant:leader-role */
  const isLeader = async (db, L, P) => !!(await statementOf(db, q => "SELECT 1 AS l WHERE " + LEADER(q, P, L)).first());
  /* NOR ONE FROM ANOTHER LICENCE WHILE THEY LEAD A TEAM WHERE THEY SIT: a Join on licence L would move their one seat, and so take them off the
     licence they lead on. Only while that team exists, not ended, on the licence their seat is on, they hold the role there, and its paid time
     or trial runs at `now`; a trial they own and lead no team on, one that ran out, a refunded licence and an ended team bar nothing. */
  const LEADS_AWAY = (q, P, L, now) => { const t = q(now); return "EXISTS (SELECT 1 FROM seats ws JOIN licences wl ON wl.id = ws.licence JOIN teams wt ON wt.person = ws.person AND wt.ended_at = 0 "
    + "WHERE ws.person = " + q(P) + " AND ws.proved_at > 0 AND ws.licence <> " + q(L) + " AND wl.refunded = 0 AND ((wl.trial_ends IS NULL AND wl.paid_until > " + t + ") OR wl.trial_ends > " + t + ") " /* plant:leads-away-running */
    + "AND " + leadsOn("ws.person", "ws.licence") + " AND (wt.licence = ws.licence OR EXISTS (SELECT 1 FROM doors wd JOIN bindings wb ON wb.lead = wd.lead WHERE wd.licence = ws.licence AND wd.team = wt.team AND wb.person = wt.person)))"; };
  /* Whom no invitation to L seats there: either of the two. Where the seats follow Entra a Join moves no seat, so LEADER alone is asked. */
  const STAYS = (q, P, L, now) => "(" + LEADER(q, P, L) + " OR " + LEADS_AWAY(q, P, L, now) + ")";
  const staysPut = async (db, L, P, now) => !!(await statementOf(db, q => "SELECT 1 AS l WHERE " + STAYS(q, P, L, now)).first());
  /* WHERE PERSON P STANDS ON LICENCE L, as the Administration tab counts a team's people (ORG_ON): `on`, by team id, each team they are on and do
     not lead, {team, person, leader} with its leader and their name, none where the record names P, who leads it no more; and whether no
     invitation moves them there (`leads`, LEADER). */
  async function standing(db, L, P) {
    const entra = !!(await db.prepare("SELECT 1 AS e FROM licences WHERE id = ?1 AND seat_source = 'entra'").bind(L).first());
    const T = await orgTeamsOf({ db }, L, entra), on = new Map(), leads = await isLeader(db, L, P);
    for (const r of (await db.prepare(ORG_ON(true) + " ORDER BY 2").bind(L, T.loose, JSON.stringify([P])).all()).results) {
      const t = T.all.find(x => x.team === r.team);
      if (!t || (leads && t.person === P)) continue; /* plant:standing-role */
      const p = t.person === null || t.person === P ? null : await db.prepare("SELECT name FROM persons WHERE person = ?1").bind(t.person).first();
      on.set(t.team, { team: t.team, person: t.person, leader: p ? p.name : null });
    }
    return { on, leads };
  }
  /* Whether P is already on the team a press `b` names, on its licence and under the leader it names; never where it names none. */
  async function joinedOn(c, P, b) {
    if (b.team === undefined) return false;
    for (const r of (await c.db.prepare("SELECT DISTINCT licence FROM admitted_by WHERE person = ?1").bind(P).all()).results) if (await refOf(c.cfg, r.licence) === b.licence) {
      const t = (await standing(c.db, r.licence, P)).on.get(b.team);
      return !!t && t.person !== null && t.person !== P && await personOutOf(c.cfg, r.licence, t.person) === b.lead;
    }
    return false;
  }
  /* The team a Join on `team` takes them off, as their own desk is told it (`leaves`): its name and its leader's, each null where none is kept;
     null where they stand (`here`, standing) on no other. */
  async function leavesOf(db, env, licence, here, team) {
    const from = typeof team === "string" && !here.on.has(team) ? here.on.values().next().value : undefined;
    return from ? { name: (await teamNames(db, env, [[licence, from.team]]))(licence, from.team) || null, leader: typeof from.leader === "string" ? from.leader : null } : null;
  }
  /* Which of several leaders' invitations to one address the list of `mine` shows and a Withdraw takes: their own, then an open one, then the newest. */
  const INVITE_SHOWN = (i, mine) => "(" + i + ".lead = " + mine + ") DESC, (" + i + ".declined_at = 0) DESC, " + i + ".at DESC, " + i + ".lead";
  /* An invitation the person declined, as its leader's list says it: that alone, never why or what they lead. */
  const declinedSaid = r => (r.declined_at ? { declined: true } : {});
  /* WHICH OF A LEADER'S OWN INVITATIONS (`rows` {address, person, team}) WAIT FOR SOMEONE ON ANOTHER TEAM OF LICENCE L, for the leader's list, as a
     set of those rows. Only whether, never which team or whose. An invitation the safeguard cannot take (inviteSafe) is never among them, nor one
     to someone who leads a team there (LEADER). */
  async function elsewhereOf(c, L, rows) {
    const out = new Set(), asked = rows.filter(r => typeof r.team === "string");
    if (!asked.length) return out;
    const byAddress = new Map();
    if (asked.some(r => typeof r.person !== "string")) for (const p of (await c.db.prepare("SELECT DISTINCT p.person AS person, p.address AS address FROM admitted_by a "
      + "JOIN persons p ON p.person = a.person WHERE a.licence = ?1 AND p.vouched = 1 AND p.address IS NOT NULL").bind(L).all()).results) {
      const k = await addressKeyed(c.cfg, p.address);
      if (!byAddress.has(k)) byAddress.set(k, []);
      byAddress.get(k).push(p.person);
    }
    const whose = r => (typeof r.person === "string" ? [r.person] : byAddress.get(r.address) || []), people = [...new Set(asked.flatMap(whose))];
    if (!people.length) return out;
    const entra = !!(await c.db.prepare("SELECT 1 AS e FROM licences WHERE id = ?1 AND seat_source = 'entra'").bind(L).first());
    const T = await orgTeamsOf(c, L, entra), listed = new Set(T.all.map(t => t.team)), on = new Map();
    for (const r of (await c.db.prepare(ORG_ON(true)).bind(L, T.loose, JSON.stringify(people)).all()).results) if (listed.has(r.team)) { /* plant:elsewhere-role */
      if (!on.has(r.person)) on.set(r.person, new Set());
      on.get(r.person).add(r.team);
    }
    for (const p of [...on.keys()]) if (await isLeader(c.db, L, p)) on.delete(p);
    for (const r of asked) if (whose(r).some(p => on.has(p) && !on.get(p).has(r.team))) out.add(r);
    return out;
  }

  /* THE INVITATIONS WAITING FOR A PERSON (board 1017, the member invitation: "the signed-in member's desk shows the invitation waiting (who,
     which team) with one Join press and no paste"), for `who` as askerOf gives one: every open invitation to them on a licence they may join,
     one per inviting lead, that no owner's bar refuses (none is read where the seats follow Entra), that still stands there (inviteStands),
     and that they are not on already (on that team, leading one there, or holding an open request there), newest first,
     at most LIST_MAX, `leaves` naming the team of that licence a Join takes them off, and its leader, where they are on one, vouched or not: it is
     read from the account signed in (`who.person`), never from the address invited, so one that only claims it learns nothing of another. The
     licence by its reference, the lead who invited them in the shape leadsFor gives a lead, the team by id and
     name, its end, and `confirm` where the safeguard cannot take it (the Join is then a request the lead confirms, and the team and key are
     withheld until then: confirmedOf). The Join is route ask, naming that licence, that lead and that team where one is named. The lead
     carries `key`, the lead key its door for that team stands under, so the desk knocks that door and no other lead's of the same team id;
     where two of its keys hold such a door, the one set last, then the lowest key. Nothing written.
     `held` true answers THE INVITATIONS A TEAM LEADER CANNOT TAKE instead, for their own Studio (catalog/offers): those left out above because
     no invitation moves whoever leads (STAYS), only where the safeguard holds: who invites, to which team, until when; `owner` where the role
     is a licence owner's, which nobody can remove, or another licence of their own would bar the Join all the same. */
  async function invitedOf(db, env, cfg, who, now, held) {
    const q = params();
    const rows = (await db.prepare("SELECT i.licence AS licence, i.lead AS lead, i.team AS team, i.at AS at, p.name AS name, (p.person = l.owner) AS admin, d.lead AS door_key, l.seat_source AS source, "
      + "(COALESCE(l.owner = " + q(who.person) + ", 0) OR EXISTS (SELECT 1 FROM seats os JOIN licences ol ON ol.id = os.licence WHERE os.person = " + q(who.person) + " AND ol.owner = os.person)" + (held === true ? " OR " + ownerBars(q, who.person, "i.licence", now) : "") + ") AS owns, " /* plant:held-owns */
      + inviteSafe(q, who, "i.licence", "i") + " AS safe, EXISTS (SELECT 1 FROM admits a WHERE a.licence = i.licence AND a.org = " + q(PERSON + who.person) + ") AS byName, "
      + "(SELECT COALESCE(MAX(y.placed_at), 0) FROM admitted_by y WHERE y.licence = i.licence AND y.person = " + q(who.person) + " AND (y.team = i.team OR y.team IS NULL)) AS placed "
      + "FROM invites i JOIN licences l ON l.id = i.licence LEFT JOIN persons p ON p.person = i.lead "
      + "LEFT JOIN doors d ON d.licence = i.licence AND d.team = i.team AND d.lead IN (SELECT b.lead FROM bindings b WHERE b.licence = i.licence AND b.person = i.lead) "
      + "WHERE " + inviteFor(q, who, "i") + " AND " + inviteOpen(q, "i", now) + " AND " + INVITE_JOINABLE(q, now)
      /* No owner's bar where the seats follow Entra: a Join there moves no seat (joinTeam); nor for a leader told of one they cannot take. */
      + (held === true ? "" : " AND (l.seat_source = 'entra' OR NOT " + ownerBars(q, who.person, "i.licence", now) + ")") /* plant:invited-bars */
      /* Where the seats follow Entra, only someone who may join there (MEMBER_OF) is shown it: never a personal or another organisation's account. */
      + " AND (l.seat_source <> 'entra' OR " + MEMBER_OF(q, who, "l") + ")" /* plant:invited-member */
      /* ...and only one still standing there (inviteStands), its lead's role and its door both live. */
      + " AND (l.seat_source <> 'entra' OR " + inviteStands(q, "i", now) + ")" /* plant:invited-stands */
      /* To someone removed there, only one whose Join lifts the removal (liftsRemoval, askOrTake). */
      + " AND (NOT EXISTS (SELECT 1 FROM licence_exclusions e WHERE e.licence = i.licence AND e.person = " + q(who.person) + ") OR (" + inviteSafe(q, who, "i.licence", "i")
      + " AND (COALESCE(l.owner = i.lead, 0) OR EXISTS (SELECT 1 FROM co_admins ca WHERE ca.licence = i.licence AND ca.person = i.lead AND ca.became_at IS NOT NULL))))" /* plant:invited-removed */
      + " AND NOT EXISTS (SELECT 1 FROM asks k WHERE k.licence = i.licence AND k.person = " + q(who.person) + " AND k.state IN ('open', 'offered') AND k.at > " + q(now - ASK_MS) + ")"
      + " ORDER BY i.at DESC, i.licence, d.at DESC, d.lead LIMIT " + q(LIST_MAX)).bind(...q.values).all()).results;
    /* One entry per licence and inviting lead, its newest door's: several leads' invitations to one person stand side by side (invite). */
    const out = [], seen = new Set(), at = new Map(), named = await teamNames(db, env, rows.filter(r => r.safe === 1 && r.door_key !== null).map(r => [r.licence, r.team]));
    for (const r of rows) {
      if (seen.has(r.licence + "/" + r.lead)) continue; /* plant:invited-per-lead */
      seen.add(r.licence + "/" + r.lead);
      if (!at.has(r.licence)) at.set(r.licence, await standing(db, r.licence, who.person));
      const here = at.get(r.licence);
      const stays = here.leads || (r.source === "admit" && await staysPut(db, r.licence, who.person, now));
      if (stays !== (held === true) || (held === true && r.safe !== 1)) continue; /* plant:held-safe */
      /* Someone admitted there by name: not for no team, nor for the team they are on, but where it is later than what put them on it. Its leader may
         have taken their computer off, of which this service never heard, and the Join puts them on it anew. */
      if (r.byName === 1 && (typeof r.team !== "string" || (here.on.has(r.team) && !(r.at > r.placed)))) continue;
      if (held === true) {
        out.push(Object.assign({ licence: await refOf(cfg, r.licence), from: await personOutOf(cfg, r.licence, r.lead), name: typeof r.name === "string" ? r.name : null,
          team: typeof r.team === "string" ? r.team : null, label: typeof r.door_key === "string" ? named(r.licence, r.team) : null, until: r.at + INVITE_MS }, r.owns === 1 ? { owner: true } : {}));
        continue;
      }
      const left = await leavesOf(db, env, r.licence, here, r.team);
      /* An address not vouched (the safeguard, inviteSafe) reads no lead name, admin mark, team id, team label or door key until the lead
         confirms them: its Join names the licence and the lead by pseudonym alone, and askOrTake takes the team from the invitation. */
      const shown = r.safe === 1;
      const lead = Object.assign({ person: await personOutOf(cfg, r.licence, r.lead), name: shown && typeof r.name === "string" ? r.name : null }, shown && Number(r.admin) === 1 ? { admin: true } : {},
        shown && typeof r.door_key === "string" && HEX64.test(r.door_key) ? { key: r.door_key } : {}); /* plant:invited-unsafe-key */
      out.push(Object.assign({ licence: await refOf(cfg, r.licence), lead, team: shown && typeof r.team === "string" ? r.team : null /* plant:invited-unsafe-team */, label: shown && typeof r.door_key === "string" ? named(r.licence, r.team) : null, /* plant:invited-unsafe-name */
        until: r.at + INVITE_MS }, left ? { leaves: left } : {}, r.safe === 1 ? {} : { confirm: true })); /* plant:invited-confirm */
    }
    return held === true ? out : (await offeredOf(db, env, cfg, who, now)).concat(out).slice(0, LIST_MAX); /* plant:offered-listed */
  }

  /* THE ACCEPTS WAITING FOR THIS PERSON'S OWN PRESS (acceptAsk's "offered"), listed first among their invitations, marked `offered`, in an
     invitation's shape so the Join that completes it is route ask: the licence, the accepting lead with the key of their door for the team,
     the team and its label, and the ask's end. A team whose door that lead no longer holds is not named, nor its key, so the press names none
     and askOrTake reads the ask's own (DOOR_LEAD_LIVE). Nothing once the ask is answered, taken back, past ASK_MS or its licence unpaid. */
  async function offeredOf(db, env, cfg, who, now) {
    const rows = (await db.prepare("SELECT k.licence AS licence, k.lead AS lead, k.team AS team, k.at AS at, k.source AS source, p.name AS name, (p.person = l.owner) AS admin, "
      + "d.lead AS door_key, l.owner AS owner, po.name AS owner_name, " + LEAD_STANDS("k.lead") + " AS named "
      + "FROM asks k JOIN licences l ON l.id = k.licence LEFT JOIN persons p ON p.person = k.lead LEFT JOIN persons po ON po.person = l.owner "
      + "LEFT JOIN doors d ON d.licence = k.licence AND d.team = k.team AND d.lead IN (SELECT b.lead FROM bindings b WHERE b.licence = k.licence AND b.person = k.lead) "
      + "WHERE k.person = ?1 /* plant:offered-person */ AND k.state = 'offered' /* plant:offered-state */ AND k.at > ?2 /* plant:offered-expiry */ "
      + "AND l.refunded = 0 AND l.seat_source = 'admit' AND ((l.trial_ends IS NULL AND l.paid_until > ?3) OR l.trial_ends > ?3) /* plant:offered-joinable */ "
      + "ORDER BY k.at DESC, k.licence, d.at DESC, d.lead").bind(who.person, now - ASK_MS, now).all()).results;
    const out = [], seen = new Set(), named = await teamNames(db, env, rows.map(r => [r.licence, r.team]));
    for (const r of rows) {
      if (seen.has(r.licence)) continue;
      seen.add(r.licence);
      /* PASSED TO THE OWNER (`passed`), named with no team: its lead no longer a lead of the licence, or no longer holding a door for its team;
         the press then hands it back to the owner, open (askOrTake). One whose lead is gone on a licence with no owner nobody can take: not listed. */
      if (r.source === "unconfirmed" && await staysPut(db, r.licence, who.person, now)) continue;
      const lost = Number(r.named) !== 1, owner = typeof r.owner === "string"; /* plant:offered-lead-named */
      if (lost && !owner) continue; /* plant:offered-honoured */
      const doorOk = typeof r.team === "string" && typeof r.door_key === "string" && HEX64.test(r.door_key);
      const passed = owner && (lost || (typeof r.team === "string" && !doorOk)); /* plant:offered-passed */
      const door = !passed && doorOk; /* plant:offered-door */
      const lead = passed ? { person: await personOutOf(cfg, r.licence, r.owner), name: typeof r.owner_name === "string" ? r.owner_name : null, admin: true }
        : Object.assign({ person: await personOutOf(cfg, r.licence, r.lead), name: typeof r.name === "string" ? r.name : null },
          Number(r.admin) === 1 ? { admin: true } : {}, door ? { key: r.door_key } : {});
      out.push({ licence: await refOf(cfg, r.licence), lead, team: door ? r.team : null, label: door ? named(r.licence, r.team) : null,
        until: r.at + ASK_MS, offered: true }); /* plant:offered-mark */
      if (passed) out[out.length - 1].passed = true;
      /* Confirmed on an invitation, its Join moves them (joinMoves). */
      const left = door && r.source === "unconfirmed" ? await leavesOf(db, env, r.licence, await standing(db, r.licence, who.person), r.team) : null;
      if (left) out[out.length - 1].leaves = left;
    }
    return out;
  }

  /* THE LEAD'S LIST WHERE THE SEATS FOLLOW ENTRA (person/list for managedLead; the ruling on joining a team there): the members of the asking
     lead's own teams (admitted_by, written by a Join, on a team whose door that lead sets now), each by the pseudonym on the licence, the day of
     their last desk sign-in, their name and address, the team, when they were last put on it (`placed`), whether their desk seat there is held
     now (proved within ENTRA_PROOF_DAYS and seen within the grace), and `agent`, whether their latest proved sign-in held Etiuda.Agent, so the lead sees a member the organisation no
     longer gives the role and can remove them; then that lead's own open invitations. No other lead's team, no ask and no seat count. */
  /* WHETHER `licence` IS A PERSONAL ACCOUNT'S, on what a sign-in showed: its owner's seat is their own organisation, and is of Microsoft's
     personal tenant, or their Google identity is kept with no company domain. A placement writes "person:" for an organisation nothing
     named, so the seat alone says nothing. No seat, nothing shown, or a licence following Entra: false. */
  async function personalOwner(c, licence) {
    const s = await c.db.prepare("SELECT s.provider AS provider, s.tid AS tid, p.address AS address, p.domain AS domain FROM licences l JOIN seats s ON s.person = l.owner "
      + "AND s.licence = l.id JOIN persons p ON p.person = l.owner WHERE l.id = ?1 AND l.seat_source = 'admit' AND substr(s.org, 1, ?2) = ?3").bind(licence, PERSON.length, PERSON).first();
    if (!s || s.domain !== null) return false;
    if (s.provider === "google") return s.address !== null;
    const providers = providersOf(c.env), personal = providers && providers.get(s.provider) && providers.get(s.provider).personal;
    return !!personal && s.tid === await keyedHash(c.cfg.hmac, KEYED.tid, personal.toLowerCase());
  }
  /* WHO MAY BE INVITED BY EMAIL on `licence`, and on which ground. true: a person of the licence at exactly that address, a domain its own
     people sign in with or one the owner listed, a public mail service neither. Its own people: a work account of the owner or of an
     organisation it admits, never a guest admitted by name; on a paid personal account's licence, which admits by name alone, also a
     work account of anyone on it, by its verified domain or confirmed address alone. "personal": any other address on such a licence, whose list counts for nothing. "listed": the invitation is
     made and nothing may be emailed there, on a trial. */
  async function mayInvite(c, licence, address) {
    const db = c.db, key = keyOfAddress(address), domain = asciiDomain(key.slice(key.lastIndexOf("@") + 1));
    const row = await db.prepare("SELECT mail_domains, trial_ends FROM licences WHERE id = ?1").bind(licence).first();
    if (await db.prepare("SELECT 1 AS k FROM persons p WHERE lower(p.address) = ?2 AND (EXISTS (SELECT 1 FROM seats s WHERE s.person = p.person AND s.licence = ?1) "
      + "OR EXISTS (SELECT 1 FROM admitted_by x WHERE x.person = p.person AND x.licence = ?1)) LIMIT 1").bind(licence, key).first()) return true;
    const personal = await personalOwner(c, licence);
    const OWN = "(l.owner = s.person OR EXISTS (SELECT 1 FROM admits a WHERE a.licence = ?1 AND a.provider = s.provider AND a.org = s.org))";
    const theirs = publicDomain(domain) ? [] : (await db.prepare("SELECT DISTINCT p.domain AS d, CASE WHEN p.vouched = 1 OR " + OWN
      + " THEN substr(lower(p.address), instr(p.address, '@') + 1) END AS a FROM seats s JOIN persons p ON p.person = s.person "
      + "JOIN licences l ON l.id = s.licence WHERE s.licence = ?1 AND substr(s.org, 1, ?2) <> ?3 AND (?4 = 1 OR " + OWN + ")")
      .bind(licence, PERSON.length, PERSON, personal && row.trial_ends === null ? 1 : 0).all()).results;
    if (theirs.some(r => [r.d, r.a].some(x => x && asciiDomain(x) === domain))) return true;
    if (personal) return row.trial_ends !== null ? "listed" : "personal";
    if (publicDomain(domain) || !String((row && row.mail_domains) || "").split(",").some(d => asciiDomain(d) === domain)) return false;
    return row.trial_ends !== null ? "listed" : true;
  }
  /* A PLACE IN TODAY'S SENDS (mail.mjs PER_DAY) for this team, licence and address, taken whole or not at all by one statement, so two
     presses at once never pass one ceiling. The address is counted by the keyed hash of its inbox (countedAs); a day's counts go once over.
     Answers the places a failed send gives back, the inbox's never among them so one address is not tried without end; null where no room. */
  async function mailRoom(c, licence, team, key, personal) {
    const row = await c.db.prepare("SELECT trial_ends FROM licences WHERE id = ?1").bind(licence).first();
    const want = [["team:" + licence + ":" + team, PER_DAY.team],
      ["licence:" + licence, row && row.trial_ends !== null ? PER_DAY.trial : PER_DAY.licence], ["to:" + key, PER_DAY.address]]
      .concat(personal ? [["personal:" + licence, PERSONAL_PER_DAY]] : []);
    return mailPlaces(c, want);
  }
  async function mailPlaces(c, want) {
    const day = Math.floor(c.now / DAY);
    const at = i => "?" + (2 + 2 * i), room = want.map((_, i) => "(bucket = " + at(i) + " AND n < ?" + (3 + 2 * i) + ")").join(" OR ");
    const res = await c.db.batch([c.db.prepare("DELETE FROM mail_counts WHERE day < ?1").bind(day)].concat(
      want.map(([bucket]) => c.db.prepare("INSERT INTO mail_counts (bucket, day, n) VALUES (?1, ?2, 0) ON CONFLICT (bucket, day) DO NOTHING").bind(bucket, day)),
      [c.db.prepare("UPDATE mail_counts SET n = n + 1 WHERE day = ?1 AND bucket IN (" + want.map((_, i) => at(i)).join(", ") + ") AND "
        + "(SELECT COUNT(*) FROM mail_counts WHERE day = ?1 AND (" + room + ")) = " + want.length).bind(day, ...want.flat())]));
    return res[res.length - 1].meta.changes === want.length ? want.map(([bucket]) => bucket).filter(x => !x.startsWith("to:")) : null;
  }
  /* The places of an email that failed, given back; never of one "unsure", which may still arrive. */
  const mailPlacesBack = async (c, places) => {
    if (places) try {
      await c.db.prepare("UPDATE mail_counts SET n = n - 1 WHERE day = ?1 AND n > 0 AND bucket IN (SELECT value FROM json_each(?2))").bind(Math.floor(c.now / DAY), JSON.stringify(places)).run();
    } catch { /* the place then stays taken */ }
  };
  /* THE OWNER'S OWN ADDRESS for the email about a request, and why none can go (`no`): "off", this service emails no one; "none", no address their provider
     confirmed; "held", not on the service's list. */
  const ownerReach = async (c, owner) => {
    const address = await shownAddress(c.db, owner);
    return { address, no: !mailSends(c.env) ? "off" : !address ? "none" : !mailListed(c.env, address) ? "held" : null };
  };
  /* THE OWNER EMAILED that `asker` asks for licence `L`, whose time to keep it ends at `ends`: "sent" or why not, as inviteMail says it, counted in
     places of the licence's requests alone, so no invitation to the same address can use them up. */
  async function requestMail(c, { licence, owner, asker, lang, ends }) {
    const set = mailSetup(c.env), { address, no } = await ownerReach(c, owner);
    if (no) return no;
    let places = null, mail = "failed";
    try {
      const l = await c.db.prepare("SELECT org, " + SEEN_AT("?2") + " AS at FROM licences WHERE id = ?1").bind(licence, owner).first();
      const who = await c.db.prepare("SELECT name FROM persons WHERE person = ?1").bind(asker).first();
      places = await mailPlaces(c, [["request:" + licence, PER_DAY.address]]); /* plant:request-places */
      mail = !places ? "limit" : await sendOne(set.binding, Object.assign({ to: address, from: { email: set.from, name: SENDER_NAME } },
        ownerAskedMail({ name: plainName(who && who.name) || null, org: l.org === TRIAL_ORG ? null : plainName(l.org) || null, from: await shownAddress(c.db, asker), address,
          days: Math.floor((c.now - l.at) / DAY), ends, lang, firm: set.firm })));
    } catch { mail = "failed"; }
    if (mail === "failed") await mailPlacesBack(c, places);
    return mail;
  }
  /* THE SENDER'S ADDRESS AN EMAIL SHOWS: the one their provider confirmed at sign-in, as kept, never one a request carries; null where
     none is confirmed or the email may not print it (sendable). */
  const shownAddress = async (db, person) => {
    const p = await db.prepare("SELECT address FROM persons WHERE person = ?1 AND vouched = 1").bind(person).first();
    return p && typeof p.address === "string" && sendable(p.address) ? p.address : null;
  };
  /* What a list says of the email before a press: that one is sent, and the address of the asker's it will show. */
  const mailingSaid = async (c, person) => {
    if (!mailSends(c.env)) return {};
    const from = await shownAddress(c.db, person);
    return from ? { mailing: true, mailFrom: from } : { mailing: true };
  };
  /* THE INVITATION'S EMAIL, after the invitation is written, which stands whatever comes of this: {mail, mailAt}, kept beside it, "sent" or why
     not: "off" (this service emails no one), "listed" (mayInvite, or not sendable), "held" (the address is not on the service's list), "limit" (today's
     ceiling), "failed", "unsure" (the sender had not answered in time). The invited address goes to the mail sender and nowhere else. */
  async function inviteMail(c, o) {
    const set = mailSetup(c.env);
    let mail = !mailSends(c.env) ? "off" : o.listed || !sendable(o.address) ? "listed" : !mailListed(c.env, o.address) ? "held" : null, places = null;
    /* The invitation is already written: a fault from here on is an email not sent, never a failed request. */
    try {
      if (!mail) {
        const names = await teamNames(c.db, c.env, [[o.licence, o.team]]), team = plainName(names(o.licence, o.team));
        const who = await c.db.prepare("SELECT name FROM persons WHERE person = ?1").bind(o.by).first(), name = plainName(who && who.name);
        if (!name || !team) mail = "failed";
        else if (!(places = await mailRoom(c, o.licence, o.team, await addressKeyed(c.cfg, countedAs(o.address)), o.personal))) mail = "limit";
        else mail = await sendOne(set.binding, Object.assign({ to: o.address, from: { email: set.from, name: SENDER_NAME } },
          invitationMail({ name, team, from: await shownAddress(c.db, o.by), address: o.address, lang: o.lang, firm: set.firm, bound: o.bound })));
      }
    } catch { mail = "failed"; }
    if (mail === "failed") await mailPlacesBack(c, places);
    try {
      await c.db.prepare("UPDATE invites SET mail = ?4, mail_at = ?5 WHERE licence = ?1 AND address = ?2 AND lead = ?3").bind(o.licence, o.key, o.lead, mail, c.now).run();
    } catch { /* the row then says nothing of an email */ }
    return { mail, mailAt: c.now };
  }
  /* Whether an invitation's email went, as a list says it: yesterday's "limit" is only "not sent". */
  const mailSaid = (r, now) => (r.mail ? { mail: r.mail === "limit" && Math.floor(r.mail_at / DAY) < Math.floor(now / DAY) ? "failed" : r.mail, mailAt: r.mail_at } : {});

  /* WHAT A LEADER'S LIST READS (person/list), one reading for the list and for who may be handed their pictures (person/pictures): the rows,
     whether the asker is answered for the whole licence (own) and the oldest ask still open (cut). */
  async function listRows(c, mine, b, at) {
    /* `at` {after, n}: the rows past the person `after` in their keys' order, at most n and `more`; else the window's newest LIST_MAX and
       every joined row, as pictures and the unpaged list read them. */
    const size = at ? at.n + 1 : LIST_MAX;
    /* THE ASKER'S OWN TEAM (a team is its lead's own): the people it admitted by name; for the owner also those a lead no longer
       leading admitted, and the organisation's colleagues no lead now leading admitted. `added`: seated by name, or by the
       organisation where the owner's switch seats colleagues; a colleague not added waits for an Add. */
    const STANDING = "(x.lead = l.owner OR EXISTS (SELECT 1 FROM lead_names n WHERE n.licence = ?1 AND n.person = x.lead))";
    const VIA_ORG = "(p.guest = 0 /* plant:guest-listed */ AND d.org IN (SELECT org FROM admits WHERE licence = ?1 AND provider = p.provider))"; /* plant:list-org */
    /* SEATED NOW, for person column `who` (board 1017's B): their desk seat on this licence not freed or withdrawn, proved within PROOF_DAYS and
       seen within the licence's grace. One text for both queries below, so each condition's plant reaches both. */
    const SEATED = who => "EXISTS (SELECT 1 FROM seats s WHERE s.person = " + who + " AND s.licence = ?1 "
      + "AND s.proved_at > ?6 " /* plant:list-seated-proved */
      + "AND s.seen_at > ?7 - l.grace_days * ?8) AS seated "; /* plant:list-seated-grace */
    const own = (await adminOf(c, b.lead, mine)) ? 1 : 0, cut = c.now - ASK_MS; /* ?9 below: the gate's answer, never an inline owner test */
    const rows = await c.db.prepare("SELECT d.person AS person, p.name AS name, p.address AS address, p.picture_hash AS picture, MAX(d.signed_at) AS at, MAX(" + VIA_ORG + ") AS viaOrg, "
      + "EXISTS (SELECT 1 FROM admits WHERE licence = ?1 AND provider = p.provider AND org = ?5 || d.person) AS byName, l.org_desks AS orgDesks, "
      + "(SELECT x.team FROM admitted_by x WHERE x.licence = ?1 AND x.person = d.person AND x.lead = ?4) AS team, " /* plant:list-row-team */
      + "(SELECT x.placed_at FROM admitted_by x WHERE x.licence = ?1 AND x.person = d.person AND x.lead = ?4) AS placed, "
      + SEATED("d.person")
      + "FROM person_desks d JOIN persons p ON p.person = d.person JOIN licences l ON l.id = ?1 WHERE d.signed_at > ?2 " /* plant:list-recent */
      + "AND (EXISTS (SELECT 1 FROM admitted_by x WHERE x.licence = ?1 AND x.person = d.person AND x.lead = ?4) " /* plant:list-team */
      + "OR (?9 = 1 AND (EXISTS (SELECT 1 FROM admitted_by x WHERE x.licence = ?1 AND x.person = d.person AND NOT " + STANDING + ") " /* plant:list-orphans */
      + "OR (l.org_desks = 1 AND " + VIA_ORG + " AND NOT EXISTS (SELECT 1 FROM admitted_by x WHERE x.licence = ?1 AND x.person = d.person AND " + STANDING + "))))) " /* plant:list-owner-org */
      + "AND (EXISTS (SELECT 1 FROM admits WHERE licence = ?1 AND provider = p.provider AND org = ?5 || d.person) OR (l.org_desks = 1 AND " + VIA_ORG + ")) " /* plant:list-no-unadded */
      + (at ? "AND d.person > ?10 " : "") /* plant:list-page-after */
      + "GROUP BY d.person ORDER BY " + (at ? "d.person" : "at DESC, d.person") + " LIMIT ?3").bind(mine.licence, c.now - LIST_DAYS * DAY, size, mine.person, PERSON, c.now - PROOF_MS, c.now, DAY, own, ...(at ? [at.after] : [])).all(); /* plant:list-max */
    /* THE TEAM AND THE SEAT (board 1017, fold 95's B: a member seated by their own Join is let in at their relay team's door; the chief of staff's
       conditions of 2026-11-22: carried "only for teams the asking lead leads, never for a team of another lead on the same licence"): `team`
       is the door team the asker's own admission placed the person on (admitted_by.team, written by a Join, a confirm or a team-named
       admission), where the asker leads it (its record, as leadsTeam reads one), else null; `seated`, beside a team only, whether the
       person's desk seat on this licence is held now: not freed or withdrawn, proved within PROOF_DAYS and seen within the grace; and `placed`, when
       that admission last put them on that team, by this service's clock, 0 where no time is kept. */
    const ownTeams = new Set((await c.db.prepare("SELECT team FROM teams WHERE person = ?1 AND ended_at = 0").bind(mine.person).all()).results.map(r => r.team));
    /* EVERY PERSON THE ASKER'S OWN ADMISSION PLACED ON ONE OF ITS OWN TEAMS (the test architect's finding 2 on c2ccb0e1): listed whatever their
       last interactive sign-in and outside LIST_MAX, since a Join, or a desk that only renews quietly, writes no sign-in the window counts, and
       the lead's watch must find every member of its relay teams; so a person missing from the list is on none of them. At most one row per
       person, after the window's rows, newest sign-in first; bounded by the teams' own size. */
    const inWindow = new Set(rows.results.map(r => r.person));
    const joinedRows = await c.db.prepare("SELECT x.person AS person, p.name AS name, p.address AS address, p.picture_hash AS picture, MAX(d.signed_at) AS at, MAX(" + VIA_ORG + ") AS viaOrg, "
      + "EXISTS (SELECT 1 FROM admits WHERE licence = ?1 AND provider = p.provider AND org = ?5 || x.person) AS byName, l.org_desks AS orgDesks, "
      + "x.team AS team, x.placed_at AS placed, " + SEATED("x.person")
      + "FROM admitted_by x JOIN persons p ON p.person = x.person JOIN person_desks d ON d.person = x.person JOIN licences l ON l.id = ?1 "
      + "WHERE x.licence = ?1 AND x.lead = ?4 " /* plant:list-joined-lead */
      + "AND x.team IN (SELECT team FROM teams WHERE person = ?4 AND ended_at = 0) " /* plant:list-joined-team */
      + (at ? "AND x.person > ?9 GROUP BY x.person ORDER BY x.person LIMIT ?3" : "GROUP BY x.person ORDER BY at DESC, x.person"))
      .bind(mine.licence, c.now - LIST_DAYS * DAY, size, mine.person, PERSON, c.now - PROOF_MS, c.now, DAY, ...(at ? [at.after] : [])).all();
    for (const r of joinedRows.results) if (!inWindow.has(r.person)) rows.results.push(r); /* plant:list-joined-all */
    if (!at) return { rows, own, cut, ownTeams, STANDING };
    /* Each read gave its first n + 1, so the first n + 1 of the two together are among them. */
    const page = pageOf(rows.results, "person", at.n);
    rows.results = page.rows;
    return { rows, own, cut, ownTeams, STANDING, more: page.more };
  }
  /* Whether a row of the list is someone added, whose name and address it says. */
  const listAdded = r => r.byName === 1 || (r.viaOrg === 1 && r.orgDesks === 1);
  /* One page of rows read by a key that nothing changes: in that key's order the first n, and whether any is past them. */
  const pageOf = (rows, key, n) => {
    const sorted = rows.slice().sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));
    return { rows: sorted.slice(0, n), more: sorted.length > n };
  };
  /* The open asks the list names, each with what is kept of its person. `at` {after, n}: by the ask's own id, n + 1 of them.
     `againOnly`: those asking again for a team they left, all a directory's licence lists, so picked in the query, ahead of the limit. */
  async function listAsks(c, mine, own, cut, at, againOnly) {
    const askRows = await c.db.prepare("SELECT a.id AS id, a.person AS person, a.team AS team, a.source AS source, a.at AS at, " + AGAIN("a") + " AS again, p.name AS name, "
      + "p.address AS address, CASE WHEN a.source = 'unconfirmed' THEN NULL ELSE p.picture_hash END AS picture, p.vouched AS vouched, p.provider AS provider, p.domain AS domain, COALESCE((SELECT d.org FROM person_desks d WHERE d.person = a.person "
      + "ORDER BY d.signed_at DESC LIMIT 1), (SELECT s.org FROM seats s WHERE s.person = a.person)) AS org "
      + "FROM asks a LEFT JOIN persons p ON p.person = a.person WHERE a.licence = ?1 AND a.state = 'open' AND a.at > ?2 "
      + "AND (?4 = 1 OR " + ASK_FOR("a", "?3") + ")" + ASK_SHOWN("a") + " " + (againOnly ? "AND " + AGAIN("a") + " " : "")
      + (at ? "AND a.id > ?6 ORDER BY a.id" : "ORDER BY (a.lead = ?3) DESC, a.at DESC, a.id") + " LIMIT ?5")
      .bind(mine.licence, cut, mine.person, own, at ? at.n + 1 : LIST_MAX, ...(at ? [at.after] : [])).all(); /* plant:list-asks */
    return askRows.results;
  }
  /* One of them as the list says it, `again` where it is by someone who left that team and asks for it again. */
  const askSaid = async (c, L, r) => Object.assign({ ask: r.id, person: await personOutOf(c.cfg, L, r.person), name: r.name, address: r.address, /* plant:ask-name-unconfirmed */
    vouched: r.vouched === 1, provider: r.provider, account: typeof r.org === "string" && r.org.slice(0, PERSON.length) !== PERSON ? "work" : "personal", /* plant:ask-account */
    domain: typeof r.domain === "string" ? r.domain : null, /* plant:ask-domain */
    source: r.source, team: r.team, until: r.at + ASK_MS }, r.again === 1 ? { again: true } : {}, pictureSaid(r.picture));
  /* WHOM person/pictures' "team" asker is shown by name, with a picture kept: {licence, people} or {no}, the list's own gate. */
  async function teamPictured(c, b) {
    if (await managedKey(c.db, b.lead)) {
      const lead = await managedLead(c.db, b.lead, c.now);
      if (!lead) return { no: managed() };
      const rows = (await c.db.prepare("SELECT x.person AS person FROM admitted_by x JOIN persons p ON p.person = x.person WHERE x.licence = ?1 AND x.lead = ?2 " /* plant:picture-members-lead */
        + "AND x.team IN (SELECT team FROM teams WHERE person = ?2 AND ended_at = 0) AND p.picture IS NOT NULL").bind(lead.licence, lead.person).all()).results;
      /* ...and whoever's request to join again that list shows, read as memberList reads it. */
      const again = (await listAsks(c, lead, 0, c.now - ASK_MS, null, true)).filter(r => r.picture);
      return { licence: lead.licence, people: rows.map(r => r.person).concat(again.map(r => r.person)) /* plant:picture-again */ };
    }
    const mine = await leaderOrAdmin(c, b.lead);
    if (!mine) return { no: gateRefused(c) }; /* plant:picture-team-gate */
    const { rows, own, cut } = await listRows(c, mine, b);
    const people = new Set(rows.results.filter(r => listAdded(r) && r.picture).map(r => r.person)); /* plant:picture-team-added */
    for (const r of await listAsks(c, mine, own, cut)) if (r.picture) people.add(r.person);
    return { licence: mine.licence, people: [...people] };
  }
  /* The same for the "org" asker: everyone org/people lists, by the gate org/people keeps. */
  async function orgPictured(c, lead) {
    const dir = await directoryOf(c, lead);
    if (!dir && await managedKey(c.db, lead)) return { no: managed() };
    const admin = dir || await adminOf(c, lead, undefined, READS);
    if (!admin) return { no: gateRefused(c) }; /* plant:picture-org-gate */
    const rows = (await c.db.prepare(ORG_IDS + "SELECT i.person AS person FROM ids i JOIN persons p ON p.person = i.person WHERE p.picture IS NOT NULL AND " + ORG_KEPT_IN) /* plant:picture-org-ids */
      .bind(admin.licence).all()).results;
    return { licence: admin.licence, people: rows.map(r => r.person) };
  }
  /* The place a page of person/list starts at: {people, asks, invites}, each the last key read ("" for none yet), or null where the cursor is
     not one this licence's list sealed. */
  async function listPlace(cfg, licence, page) {
    const v = page === "" ? [licence, "person/list", "", "", ""] : await cursorPlace(cfg.hmac, page);
    return Array.isArray(v) && v.length === 5 && v[0] === licence && v[1] === "person/list" && v.slice(2).every(k => typeof k === "string") /* plant:list-page-cursor */
      ? { people: v[2], asks: v[3], invites: v[4] } : null;
  }
  /* The `next` of a page, none once all three are read to their ends; "~" sorts past every key. */
  async function listNext(cfg, licence, got) {
    if (!got.some(g => g.more)) return {};
    const keys = got.map(g => (g.more ? g.last : "~"));
    return { next: await cursorSeal(cfg.hmac, [licence, "person/list", ...keys]) };
  }
  const lastOf = (page, key) => (page.rows.length ? page.rows[page.rows.length - 1][key] : "");
  async function memberList(c, mine, b) {
    /* A PAGE AT A TIME (the scale the ruling's licences reach, thousands of people and many teams): LIST_PAGE members and LIST_PAGE invitations
       from `page` (0 where the request names none), read through admitted_by_lead and invites_by_lead, `more` while a later page holds any;
       on any other licence `page` changes nothing. */
    const paged = typeof b.page === "string", place = paged ? await listPlace(c.cfg, mine.licence, b.page) : null;
    if (paged && !place) return malformed();
    const from = paged ? 0 : (b.page || 0) * LIST_PAGE, size = paged ? LIST_ROWS : LIST_PAGE, first = paged ? b.page === "" : !b.page;
    const rows = (await c.db.prepare("SELECT x.person AS person, x.team AS team, x.placed_at AS placed, p.name AS name, p.address AS address, p.picture_hash AS picture, p.roles AS roles, "
      + "(SELECT MAX(d.signed_at) FROM person_desks d WHERE d.person = x.person) AS at, "
      + "EXISTS (SELECT 1 FROM seats s JOIN licences l ON l.id = s.licence WHERE s.person = x.person AND s.licence = ?1 "
      + "AND s.proved_at > ?3 AND s.seen_at > ?4 - l.grace_days * ?5) AS seated "
      + "FROM admitted_by x JOIN persons p ON p.person = x.person WHERE x.licence = ?1 AND x.lead = ?2 "
      + "AND x.team IN (SELECT team FROM teams WHERE person = ?2 AND ended_at = 0) "
      + (paged ? "AND x.person > ?7 ORDER BY x.person LIMIT ?6" : "ORDER BY x.person LIMIT ?6 OFFSET ?7"))
      .bind(mine.licence, mine.person, c.now - ENTRA_PROOF_MS, c.now, DAY, size + 1, paged ? place.people : from).all()).results;
    const people = [];
    for (const r of rows.slice(0, size)) people.push({ person: await personOutOf(c.cfg, mine.licence, r.person), signedIn: dayOf(Number(r.at) || 0), added: true, ...pictureSaid(r.picture),
      name: typeof r.name === "string" ? r.name : null, address: typeof r.address === "string" ? r.address : null, team: r.team, seated: r.seated === 1, placed: r.placed,
      agent: ((Number(r.roles) || 0) & ROLE_BITS.agent) === ROLE_BITS.agent });
    const inv = (await c.db.prepare("SELECT address, team, at, person, mail, mail_at, declined_at FROM invites WHERE licence = ?1 AND lead = ?2 AND at > ?3 "
      + (paged ? "AND address > ?5 ORDER BY address LIMIT ?4" : "ORDER BY at DESC, address LIMIT ?4 OFFSET ?5"))
      .bind(mine.licence, mine.person, c.now - INVITE_MS, size + 1, paged ? place.invites : from).all()).results;
    const invites = [], elsewhere = await elsewhereOf(c, mine.licence, inv.slice(0, size).filter(r => !r.declined_at));
    for (const r of inv.slice(0, size)) invites.push(Object.assign({ invite: await handleOf(c.cfg, "desk", mine.licence, r.address), team: r.team, until: r.at + INVITE_MS, claimed: 0 },
      mailSaid(r, c.now), declinedSaid(r), elsewhere.has(r) ? { elsewhere: true } : {}));
    const moves = first ? await movesListed(c, mine, b.lead) : [], ended = first ? await movesEnded(c, mine) : [], orders = first ? await ordersListed(c, mine) : {};
    const askRead = paged || first ? await listAsks(c, mine, 0, c.now - ASK_MS, paged ? { after: place.asks, n: LIST_ROWS } : null, true) : [];
    const askPage = paged ? pageOf(askRead, "id", LIST_ROWS) : null, asks = [];
    for (const r of paged ? askPage.rows : askRead) asks.push(await askSaid(c, mine.licence, r));
    const further = paged ? await listNext(c.cfg, mine.licence, [{ more: rows.length > size, last: rows.length ? rows.slice(0, size).pop().person : "" },
      { more: askPage.more, last: lastOf(askPage, "id") }, { more: inv.length > size, last: inv.length ? inv.slice(0, size).pop().address : "" }])
      : rows.length > size || inv.length > size ? { more: true } : {};
    return answer(200, Object.assign({ ok: true, people, asks, invites, notJoined: 0 }, further,
      await mailingSaid(c, mine.person),
      orders,
      ended.length ? { movesEnded: ended } : {}, /* plant:list-ended-managed */
      moves.length ? { moves } : {})); /* plant:list-moves-managed */
  }

  /* A CHECK CARRIES THE COUNT of the open asks its list shows (listAsks): those naming the key's person where they lead the licence the check answers
     for, every one there for its owner or a co-administrator, whether or not they lead. Read here, not by adminOf: a check names no licence. */
  async function asksFor(db, lead, h, now) {
    if (!h.row || h.row.refunded) return {};
    const mine = await keySeated(db, lead, now);
    if (!mine || mine.licence !== h.row.id) return {};
    const as = await db.prepare("SELECT EXISTS (SELECT 1 FROM licences l WHERE l.id = ?1 AND l.seat_source = 'admit' AND l.owner IS NOT NULL AND (l.owner = ?2 " /* plant:check-asks-admin */
      + "OR EXISTS (SELECT 1 FROM co_admins a WHERE a.licence = l.id AND a.person = ?2 AND a.became_at IS NOT NULL))) AS admin, " + leadsOn("?2", "?1") + " AS leads").bind(mine.licence, mine.person).first();
    if (!as.admin && !as.leads) return {}; /* plant:check-asks-whose */
    const n = await db.prepare("SELECT COUNT(*) AS n FROM asks a WHERE a.licence = ?1 AND a.state = 'open' AND a.at > ?2 AND (?4 = 1 OR " + ASK_FOR("a", "?3") + ")" + ASK_SHOWN("a")) /* plant:check-asks */
      .bind(mine.licence, now - ASK_MS, mine.person, as.admin).first();
    return n.n > 0 ? { asks: n.n } : {};
  }

  /* ---- the routes ------------------------------------------------------------------------------------------------- */

  /* MAKING A TEAM LEADER, AS ONE BATCH (lead/make): on a licence seated by admission, running and not refunded, `who` seated on it is written a
     team leader by `by`, the owner or an administrator, any number of them, with nobody's press asked; their admission by name and, where they
     have none, their admission by `by` are written beside it so they stay on the licence's lists; a place kept for them since an earlier role
     went goes (ownPlaceGone). The last statement reads whether they lead. */
  function leaderStatements(c, licence, who, by) {
    const LEADER = "EXISTS (SELECT 1 FROM lead_names WHERE licence = ?1 AND person = ?2)";
    return [
      c.db.prepare("INSERT INTO lead_names (licence, person, named_by, at) SELECT ?1, ?2, ?3, ?4 WHERE EXISTS (SELECT 1 FROM licences "
        + "WHERE id = ?1 AND seat_source = 'admit' AND refunded = 0 AND owner IS NOT ?2 AND ((trial_ends IS NULL AND paid_until > ?4) OR trial_ends > ?4)) " /* plant:make-running */
        + "AND EXISTS (SELECT 1 FROM seats WHERE licence = ?1 AND person = ?2 AND proved_at > 0) " /* plant:make-seated */
        + "ON CONFLICT DO NOTHING").bind(licence, who.person, by, c.now),
      c.db.prepare("INSERT INTO admits (licence, provider, org) SELECT ?1, ?3, ?4 || ?2 WHERE " + LEADER + " ON CONFLICT DO NOTHING")
        .bind(licence, who.person, who.provider, PERSON), /* plant:make-admits */
      ownPlaceGone(c.db, licence, who.person, by), /* plant:make-own-gone */
      c.db.prepare("INSERT INTO admitted_by (licence, person, lead, placed_at, put_at) SELECT ?1, ?2, ?3, ?4, ?4 WHERE " + LEADER + " AND NOT EXISTS (SELECT 1 FROM admitted_by "
        + "WHERE licence = ?1 AND person = ?2) ON CONFLICT DO NOTHING").bind(licence, who.person, by, c.now),
      c.db.prepare("SELECT " + LEADER + " AS named").bind(licence, who.person),
    ];
  }

  const ROUTES = {
    async "check"(c) {
      const b = c.body;
      if (!exactly(b, ["lead", "t", "sig"], ["proofs"]) || !HEX64.test(String(b.lead)) || !isT(b.t)
          || !HEX128.test(String(b.sig))) return malformed();
      if (b.proofs !== undefined && (!Array.isArray(b.proofs) || b.proofs.length > PROOFS_MAX
          || !b.proofs.every(p => HEX64.test(String(p))) || new Set(b.proofs).size !== b.proofs.length)) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.checkBytes({ lead: b.lead, t: b.t, proofs: b.proofs }), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      /* The key is marked seen only once the check is not refused (a refusal writes nothing; the test architect's survey of
         2026-11-12), so a key asked to sign in again keeps the seen_at it had. */
      const h = await followSeat(c.db, b.lead, await holdingOf(c.db, b.lead), c.now, c.own && c.own.row); /* plant:check-unseen */
      const rev = revokedOf(c.env);
      /* A seat freed or lapsed (decision 15 item 1): Studio is asked to prove its person again; nothing is taken or granted. */
      if (h.kind === "signin") return answer(403, Object.assign({ ok: false, reason: "signin" }, rev)); /* plant:check-signin */
      /* A key whose proof followSeat read (h.person) is marked seen only while that proof is not ended, as this statement finds it, so Sign out
         everywhere or a removal landing after the check's reads still asks it to sign in; no further statement. */
      const seen = await c.db.prepare("UPDATE bindings SET seen_at = ?1 WHERE lead = ?2 AND (?3 = 0 OR proved_at > 0)").bind(c.now, b.lead, h.person ? 1 : 0).run(); /* plant:check-seen */
      if (h.person && seen.meta.changes !== 1) return answer(403, Object.assign({ ok: false, reason: "signin" }, rev)); /* plant:check-key-batch */
      const computer = c.own && c.own.row ? c.own.row.key : "";
      if (computer) await c.db.prepare("UPDATE computers SET seen_at = ?1 WHERE key = ?2 AND ended_at = 0").bind(c.now, computer).run();
      if (h.person && h.row && (await ownerMoved(c, h.person)).has(h.row.id)) h.owner = true; /* plant:transfer-at-check */
      if (h.person && await requestsSeen(c, h.person, false) && h.row && (await c.db.prepare("SELECT owner FROM licences WHERE id = ?1").bind(h.row.id).first()).owner === h.person) h.owner = true;
      /* A key held by its administrator's proof alone (no seat) opens a transfer to its person too (ownership 13). */
      if (!h.person) {
        const ap = await c.db.prepare("SELECT person FROM admin_proofs WHERE lead = ?1 AND proved_at > 0").bind(b.lead).first();
        if (ap) { await ownerMoved(c, ap.person); /* plant:transfer-seatless-check */ await requestsSeen(c, ap.person, false); }
      }
      if (h.kind !== "none" && b.proofs !== undefined) {
        /* This computer's own, and those registered before computers had keys: another under the same leader's key registers its own (schema.sql proofs). */
        await c.db.batch([c.db.prepare("DELETE FROM proofs WHERE lead = ?1 AND computer IN (?2, '')").bind(b.lead, computer)]
          .concat(b.proofs.map(p => c.db.prepare("INSERT INTO proofs (lead, proof, computer) VALUES (?1, ?2, ?3)").bind(b.lead, p, computer))));
      }
      /* A lead's answer names its licence's public reference, which its desks' certificates name (refOf). */
      const who = Object.assign(h.row && !h.row.refunded ? { ref: await refOf(c.cfg, h.row.id) } : {}, whoOf(h), await erasedFor(c.db, b.lead, h, c.now),
        await asksFor(c.db, b.lead, h, c.now), await trialsOfKey(c.db, b.lead)); /* plant:check-trials */
      Object.assign(who, statsOf(h.row)); /* plant:stats-check */
      Object.assign(who, await buyerOfKey(c.db, c.env, b.lead, c.now)); /* plant:check-buyer */
      Object.assign(who, await administersOf(c.cfg, c.db, b.lead, c.now)); /* plant:administers-check */
      Object.assign(who, await leftOfKey(c.db, c.cfg, b.lead, c.now)); /* plant:check-left */
      if (h.kind === "licence") {
        if (h.row.refunded) return answer(200, Object.assign({ ok: true, licence: null, grant: null, ended: "refunded" }, who, rev)); /* plant:refund */
        /* Past its paid end, as signedIn answers it: a refund is said first, whatever its paid date. */
        if (!(h.row.paid_until > c.now)) return answer(200, Object.assign({ ok: true, licence: null, grant: null, ended: PAID_ENDED }, who, rev)); /* plant:paid-end-check */
        return answer(200, Object.assign({ ok: true, licence: await licenceFor(c.cfg, h.row, c.now, c.db),
          grant: h.row.paid_until > c.now ? await grantFor(c.cfg, b.lead, true, h.row.paid_until, c.now, h.row, c.db) : null }, paidDays(h.row), who, rev));
      }
      if (h.kind === "trial") return answer(200, Object.assign({ ok: true, licence: await trialLicenceFor(c.cfg, h.ends, c.now), /* plant:trial-check-licence */
        trial: { ends: h.ends },
        grant: h.ends > c.now ? await grantFor(c.cfg, b.lead, false, h.ends, c.now, h.row, c.db) : null }, who, rev)); /* plant:trial-check-row */
      return answer(200, Object.assign({ ok: true, licence: null, grant: null, released: h.released }, who, rev)); /* plant:revoked-sent */
    },

    async "grant"(c) {
      const b = c.body;
      if (!exactly(b, ["lead", "proof", "t", "sig"]) || !HEX64.test(String(b.lead)) || !HEX64.test(String(b.proof))
          || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.grantFetchBytes({ lead: b.lead, proof: b.proof, t: b.t }), b.proof, b.sig, b.t, c.now); /* plant:domain */
      if (no) return unsigned(c, no);
      /* The key that signs is counted, never the lead it names: a key that is no proof of the lead would otherwise spend the lead's hour. */
      if (await keyOver(c, b.proof)) return slowDown(); /* plant:grant-signer */
      if (b.proof !== b.lead) {
        const reg = await c.db.prepare("SELECT 1 AS r FROM proofs WHERE lead = ?1 AND proof = ?2").bind(b.lead, b.proof).first();
        if (!reg) return refused(); /* plant:proof */
      }
      if (await seatLapsed(c.db, b.lead, c.now)) return refused(); /* plant:grant-signin */
      const h = await holdingOf(c.db, b.lead); /* plant:s4-grant */
      let grant = null;
      if (h.kind === "licence" && !h.row.refunded && h.row.paid_until > c.now) /* plant:holding */
        grant = await grantFor(c.cfg, b.lead, true, h.row.paid_until, c.now, h.row, c.db);
      else if (h.kind === "trial" && h.ends > c.now) grant = await grantFor(c.cfg, b.lead, false, h.ends, c.now, h.row, c.db); /* plant:trial-grant-row */
      if (!grant) return refused();
      return answer(200, { ok: true, grant });
    },

    async "signin"(c) {
      const b = c.body;
      if (!exactly(b, ["provider", "idToken", "lead", "t", "sig"], ["seed", "accessToken", "platform"]) || typeof b.provider !== "string"
          || !/^[a-z][a-z0-9-]{1,30}$/.test(b.provider) || typeof b.idToken !== "string" || !HEX64.test(String(b.lead))
          || !isT(b.t) || !HEX128.test(String(b.sig)) || (b.seed !== undefined && !HEX64.test(String(b.seed)))
          || (b.accessToken !== undefined && typeof b.accessToken !== "string") || !platformOk(b)) return malformed();
      /* The seed is required (below): a body without one is refused as a bad token, alike with one that does not bind. */
      const tokenHash = await Q.tokenHash(b.idToken), later = {};
      const signinAccess = b.accessToken === undefined ? undefined : await Q.tokenHash(b.accessToken);
      const no = await signedOk(c.db, c.cfg, await seedSigned(seed => (signinAccess === undefined ? Q.signinBytes({ provider: b.provider, tokenHash, lead: b.lead, t: b.t, seed, platform: b.platform })
        : Q.signinManagedBytes({ provider: b.provider, tokenHash, accessHash: signinAccess, lead: b.lead, t: b.t, seed, platform: b.platform })), b.seed, b.lead, b.sig), b.lead, b.sig, b.t, c.now, later);
      if (no) return unsigned(c, no);
      /* A replay of a validly signed call spends the address's backstop here, and its unsigned bucket below, but no key's hour. */
      if (await signedOver(c)) return slowDown(); /* plant:signin-key-late */
      const providers = providersOf(c.env);
      if (!providers) return unavailable();
      const p = providers.get(b.provider);
      if (!p) return badToken();
      const j = await judgeToken(b.idToken, p, providers, c.now);
      if (!j) return badToken();
      /* The token's nonce must be the one the signed lead and the seed make (above, A TOKEN IS BOUND TO THE KEY THAT SIGNS); a
         token with none, or a body with no seed, is refused alike (on stage 1: required once the stages join). */
      if (j.nonce === null || b.seed === undefined || j.nonce !== await Q.signinNonce(boundTo(c, b.lead), b.seed)) return badToken(); /* plant:nonce-bound */
      const once = await seenOnce(c.db, later.digest, c.now); /* plant:signin-seen-later */
      if (once) return unsigned(c, once);
      if (await keyOnly(c, b.lead)) return slowDown();
      const s = await personOf(c.cfg, j);
      await requestsSeen(c, s.person, true); /* plant:request-signin */
      const own = PERSON + s.person;
      /* A tenant whose licence follows Entra: its roles alone decide, and no trial, naming or admission is read or started. */
      const ent = await entraLicence(c.db, s); /* plant:entra-signin */
      s.keep = j.ident; /* plant:ident-entra-signin */
      const held = await keyHeld(c.db, b.lead, s.person, c.now);
      if (ent) { const r = await rolesIn(b, p, j, c.now, c); return r.no || entraLead(c, b, s, j, tokenHash, ent, false, r.roles, held); }
      /* THE ONE SEAT: Studio sits on the licence the desk would (studioLicence). */
      let row = await studioLicence(c.db, s, c.now, false);
      if (held !== null && (!row || row.id !== held /* plant:key-held-same */)) return otherAccount(); /* plant:key-held-signin */
      /* AN ADMINISTRATOR NEEDS NO SEAT: a person no licence admits (none, or only a trial of their own that is over) who owns or co-administers a paid
         licence, or becomes a co-administrator by this sign-in's vouched address, starts no trial; the key holds their administrator's proof
         alone (admin_proofs, no binding) and the answer is 200 with no licence and no grant, only `me` and what they administer. Before the
         removal's refusal: an exclusion elsewhere does not lock them out of a licence they administer (coadminsBecome skips the excluding one).
         A trial of their own that runs keeps their seat, and they administer beside it. */
      let administers = false;
      if (!row || (isTrial(row) && row.owner === s.person)) { /* plant:seatless-over-trial */
        await coadminsBecome(c, s);
        administers = await administersAny(c.db, s.person, c.now);
        if (administers && !(row && running(row, c.now) /* plant:coadmin-trial-seat */)) return seatlessAdmin(c, b, s, j, tokenHash); /* plant:seatless-admin */
      }
      /* Removed from a licence, with no other admitting them: "removed", nothing written, never a trial of their own instead; an invitation
         waiting for them is their way on, so it is told beside it. */
      if (!administers && (!row || (isTrial(row) && row.owner === s.person)) && await removedAnywhere(c.db, s.person, c.now)) return removedAnswer(Object.assign(await waitingFor(c, s), await toldOf(c.cfg, c.db, s.person, true))); /* plant:signin-removed */
      if (!row || (isDeskTrial(row) && row.owner === s.person)) {
        /* decision 15 (a): a person no licence admits starts a trial of their own, once for both programs: a desk trial of theirs,
           running or ended, becomes Studio's with its end, and no second trial starts. */
        await startTrial(c.db, s, trialOncePer === "person" ? own : s.org, c.now, { had: DESK_TRIAL + s.person }); /* plant:studio-fresh-trial */
        row = await studioLicence(c.db, s, c.now, false);
        /* NO LICENCE, AND STILL A CODE (the test architect's read of the held integration, erasure part, finding 4): the person's code is
           made here where they have none, as signin/desk's answer of no licence makes it, in the batch that spends the token, and answered
           as `me`, so a person whose trial was had and who was erased since can still be bought for: a payment binds to the code. */
        if (!row) {
          const spend = await tokenSpend(c.cfg, tokenHash, j.exp);
          const terms = await termStatements(c.db, s, unspent(spend));
          const res = await c.db.batch([personRow(c.db, s, c.now, spend.digest)] /* plant:no-licence-code */
            .concat(s.keep ? [statementOf(c.db, q => identStatement(q, s, c.now, unspent(spend)(q)))] : []) /* plant:ident-no-licence */
            .concat(terms)
            .concat([c.db.prepare("INSERT INTO seen (digest, until) VALUES (?1, ?2) ON CONFLICT (digest) DO NOTHING").bind(spend.digest, spend.until)]));
          if (res[res.length - 1].meta.changes !== 1) return badToken();
          const me = await c.db.prepare("SELECT code FROM persons WHERE person = ?1").bind(s.person).first();
          const trials = await trialsOf(c.db, s.person); /* plant:no-licence-trials */
          return answer(403, Object.assign({ ok: false, reason: "no-licence", me: me.code, trials }, await buyerOf(c.db, c.env, s.person, c.now), await toldOf(c.cfg, c.db, s.person, true))); /* plant:no-licence-buyer */
        }
      }
      /* The seat, proved now, and the token's first use, in one batch (decision 15 item 5): a refusal leaves it unspent. */
      const spend = await tokenSpend(c.cfg, tokenHash, j.exp);
      const got = await takeSeat(c.db, s, row.id, c.now, Object.assign({ proved: true, also: keyProved(s.person, b.lead, row.id, c.now, spend, true) /* plant:key-spend-signin */ }, spend));
      /* No seat free, and the person is or becomes an administrator: administration takes no seat, so they sign in as one without. */
      if (!got.ok && !got.spent) { /* plant:full-admin-seatless */
        await coadminsBecome(c, s);
        if (await administersAny(c.db, s.person, c.now)) return seatlessAdmin(c, b, s, j, tokenHash);
      }
      /* No seat free is a true refusal at Studio (decision 32; an owner's seat always finds room, takeSeat): the token spent, nothing else. */
      if (!got.ok) return got.spent ? badToken() : await spendOnly(c.db, spend, c.now) ? (await trialFull(c.db, s.person, row.id, c.now) ? trialFullNo : noSeat)(await toldOf(c.cfg, c.db, s.person, true)) : badToken(); /* plant:lead-full-spent */
      const signed = await bindPerson(c.db, b.lead, s.person, row.id, c.now, true, b.platform, c.own); /* plant:key-proved-signin */
      if (!signed) return signinAgain(); /* plant:signin-key-ended */
      await coadminsBecome(c, s);
      const movedHere = (await ownerMoved(c, s.person)).has(row.id);
      await adminProved(c, s.person, b.lead);
      await leadGivenBack(c.db, s.person, row.id, c.now); /* plant:back-signin */
      const studio = await studioCertificate(c, row, b.lead, s.person, got.row.code); /* plant:studio-signin */
      return signedIn(c.cfg, row, b.lead, c.now, Object.assign({ me: got.row.code, owner: movedHere || (!!row.owner && row.owner === s.person) }, leadAnswerCerts(studio),
        await askOwner(c.db, s, row, c.now) ? { ask: "owner", leads: await leadsFor(c.db, c.env, c.cfg, s, c.now) } : {}), c.db, c.env); /* plant:leads-studio */
    },

    /* A STUDIO'S QUIET RENEWAL OF ITS PERSON'S SEAT (decision 15 item 1). A refreshed ID token carries no nonce, so it binds by four
       conditions together: the request is signed by the key already bound through the token's person, so its sub is the
       seat's; the token judges as signin's does, its nonce, if any, unread; it was issued within RENEW_IAT_MS; and it is
       used once, spent in the batch that proves the seat. A seat freed by the owner is not renewed ("signin"): its person
       signs in afresh. Only a licence that admits the person now is renewed on, never the one the key is bound to by that
       binding alone: none is "no-licence". */
    async "signin/renew"(c) {
      const b = c.body;
      if (!exactly(b, ["provider", "idToken", "lead", "t", "sig"], ["accessToken", "platform"]) || typeof b.provider !== "string"
          || !/^[a-z][a-z0-9-]{1,30}$/.test(b.provider) || typeof b.idToken !== "string" || !HEX64.test(String(b.lead))
          || !isT(b.t) || !HEX128.test(String(b.sig)) || (b.accessToken !== undefined && typeof b.accessToken !== "string") || !platformOk(b)) return malformed();
      const tokenHash = await Q.tokenHash(b.idToken);
      const no = await signedOk(c.db, c.cfg, b.accessToken === undefined ? Q.signinRenewBytes({ provider: b.provider, tokenHash, lead: b.lead, t: b.t, platform: b.platform })
        : Q.signinRenewManagedBytes({ provider: b.provider, tokenHash, accessHash: await Q.tokenHash(b.accessToken), lead: b.lead, t: b.t, platform: b.platform }), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const providers = providersOf(c.env);
      if (!providers) return unavailable();
      const p = providers.get(b.provider);
      if (!p) return badToken();
      const j = await judgeToken(b.idToken, p, providers, c.now);
      if (!j) return badToken();
      if (c.now - j.iat * 1000 > RENEW_IAT_MS) return badToken(); /* plant:renew-iat */
      const s = await personOf(c.cfg, j);
      const bound = await c.db.prepare("SELECT licence, person, proved_at FROM bindings WHERE lead = ?1").bind(b.lead).first();
      if (!bound || bound.person !== s.person) return badToken(); /* plant:renew-person */
      await requestsSeen(c, s.person, true); /* plant:request-renew */
      const seat = await c.db.prepare("SELECT licence, proved_at FROM seats WHERE person = ?1").bind(s.person).first();
      if (!seat) return badToken();
      const ent = await entraLicence(c.db, s); /* plant:entra-renew */
      /* A freed seat is renewed by no token. */
      if (!ent && !(seat.proved_at > 0 && bound.proved_at > 0) && await removedOn(c.db, seat.licence, s.person)) return removedAnswer(); /* plant:renew-removed */
      if (!(seat.proved_at > 0)) return signinAgain(); /* plant:renew-freed-read */
      /* A key a removal ended (its own proof 0) is not renewed, though its person signed in again elsewhere: it signs in afresh itself. */
      if (!(bound.proved_at > 0)) return signinAgain(); /* plant:renew-key-ended */
      s.keep = j.ident; /* plant:ident-entra-renew */
      if (ent) { const r = await rolesIn(b, p, j, c.now, c); return r.no || entraLead(c, b, s, j, tokenHash, ent, true, r.roles); }
      const row = await studioLicence(c.db, s, c.now, true); /* plant:renew-admitted */
      if (!row || row.refunded) return noLicence();
      const spend = await tokenSpend(c.cfg, tokenHash, j.exp);
      const runs = running(row, c.now) ? licenceEnd(row) : 0;
      const got = await takeSeat(c.db, s, row.id, c.now, Object.assign({ proved: true, renew: true, runs }, spend));
      /* Its licence ended after this renewal's reads (a trial its owner's payment ended): a passing refusal, so the next renewal reads afresh. */
      if (!got.ok && !got.spent && runs && !await runsAsRead(c.db, row.id, c.now, runs)) return unavailable(); /* plant:renew-runs-answer */
      if (!got.ok) return got.spent ? badToken() : got.displaced /* plant:seat-stay-lead-refusal */ || (got.row && !(got.row.proved_at > 0)) ? signinAgain()
        : await spendOnly(c.db, spend, c.now) ? (await trialFull(c.db, s.person, row.id, c.now) ? trialFullNo() : noSeat()) : badToken(); /* plant:renew-trial-full */
      /* A key ended since this call's reads (Sign out everywhere, a removal) is not proved again by it: it signs in afresh, with no certificate. */
      if (!await bindPerson(c.db, b.lead, s.person, row.id, c.now, "renew", b.platform, c.own) /* plant:key-proved-renew */) return signinAgain(); /* plant:renew-key-batch */
      const movedHere = (await ownerMoved(c, s.person)).has(row.id);
      /* A former key administers nothing by its renewal. */
      if (!(c.own && c.own.former)) {
        await adminProved(c, s.person, b.lead); /* plant:admin-proof-renew */
      }
      await leadGivenBack(c.db, s.person, row.id, c.now); /* plant:back-renew */
      const studio = await studioCertificate(c, row, b.lead, s.person, got.row.code); /* plant:studio-renew */
      return signedIn(c.cfg, row, b.lead, c.now, Object.assign({ me: got.row.code, owner: movedHere || (!!row.owner && row.owner === s.person) }, leadAnswerCerts(studio),
        await askOwner(c.db, s, row, c.now) ? { ask: "owner", leads: await leadsFor(c.db, c.env, c.cfg, s, c.now) } : {}), c.db, c.env);
    },

    /* THE DESK SIGNS ITS PERSON IN ITSELF (decision 18; the interface of 2026-11-12), signed by its own key, never through
       a lead. A first sign-in carries the seed of the token's nonce, which must be signinNonce(desk, seed), so a token captured
       for one desk is no token for another; the desk key is then held for that person (person_desks), seated or not. A body with
       no seed is the desk's renewal, the provider's refreshed token carrying no nonce, taken by a lead's four conditions
       together: a desk key held for the token's person, so its sub is theirs; iat within RENEW_IAT_MS; and first use, spent in
       the batch that proves the seat. A renewal of a seat its lead freed is "signin". The service chooses the licence
       (deskLicence); where none admits the person, the answer is no certificate and their code, and the desk asks again at its
       next renewal. WHAT IS WRITTEN IS WRITTEN ON PURPOSE (review, finding 2; the decision
       32: "'No free seat' is not a refusal, it is a wait"): the desk key is held, and the person made, in the batch that seats it
       (takeSeat's o.held), or, where no licence admits them or their licence has no free seat (THE WAIT, answered ok with no
       certificate and the reason "waiting"), in the batch that spends the token; the lead then lists them, and the desk's next
       quiet renewal seats it once a seat is free. A person's fourth desk takes the place of the one seen longest ago (takeSeat), and that
       desk's renewal is refused "replaced", a true refusal: the token spent, nothing else written. */
    async "signin/desk"(c) {
      /* The record reads each return answer(...) (s110b). This binding adds asked to an ok answer when carryAsked has read a
         request, and leaves the key off when that list is empty. A refusal has ok false, so it carries nothing. */
      /* It adds invited the same way (board 1017, the member invitation): the invitations waiting for this person (invitedOf), read by
         carryAsked, the key left off when there are none. */
      /* And confirmed (confirmedOf), only beside a certificate whose doors include the one it names. */
      /* And teamKey (teamKeyFor), only beside a certificate and that team's door, at a sign-in in the browser. */
      /* And orders (ordersTold), only beside a certificate, where an administrator added, moved or took off this person. */
      /* And own (ownTeamsOf), only beside a certificate, where this person leads a team whose door it hands. */
      /* And again (againTold), only beside a certificate, the teams this person left and may ask for. */
      let openAsked = null, openInvited = null, openConfirmed = null, openMove = null, openKey = null, openOrders = null, openOwn = null, openAgain = null;
      const answer = (status, obj) => {
        if (openMove && status === 200 && obj && obj.ok === true && obj.certificate) Object.assign(obj, openMove); /* plant:desk-move */
        if (openAsked && openAsked.length && status === 200 && obj && obj.ok === true) obj.asked = openAsked;
        if (openInvited && openInvited.length && status === 200 && obj && obj.ok === true) obj.invited = openInvited; /* plant:desk-invited */
        if (openConfirmed && status === 200 && obj && obj.ok === true && obj.certificate) obj.confirmed = openConfirmed; /* plant:desk-confirmed */
        if (openKey && status === 200 && obj && obj.ok === true && obj.certificate) obj.teamKey = openKey;
        if (openOrders && status === 200 && obj && obj.ok === true && obj.certificate) obj.orders = openOrders;
        if (openOwn && status === 200 && obj && obj.ok === true && obj.certificate) obj.own = openOwn;
        if (openAgain && openAgain.length && status === 200 && obj && obj.ok === true && obj.certificate) obj.again = openAgain;
        return answerPlain(status, obj);
      };
      const b = c.body;
      if (!exactly(b, ["provider", "idToken", "desk", "t", "sig"], ["seed", "accessToken", "pooled", "mark"]) || typeof b.provider !== "string"
          || !/^[a-z][a-z0-9-]{1,30}$/.test(b.provider) || typeof b.idToken !== "string" || !HEX64.test(String(b.desk))
          || !isT(b.t) || !HEX128.test(String(b.sig)) || (b.seed !== undefined && !HEX64.test(String(b.seed)))
          || (b.accessToken !== undefined && typeof b.accessToken !== "string")
          || (b.mark !== undefined && (typeof b.mark !== "string" || !HEX64.test(b.mark))) /* plant:desk-mark-shape */
          || (b.pooled !== undefined && b.pooled !== true)) return malformed(); /* plant:desk-pooled-shape */
      /* POOLED (section 12.2 point 3): only a desk whose machine policy sets NonPersistent sends it, and only as true, so the claim is
         the company administrator's; it is signed under its own line, and every answer without it is as before. */
      const pooled = b.pooled === true;
      /* The revoked keys' list rides every answer that names a seat or asks for a sign-in, as the check's does; undefined where
         REVOKED is unset, and so absent from the answer. */
      const revoked = revokedOf(c.env).revoked; /* plant:desk-revoked-sent */
      const again = () => answer(403, { ok: false, reason: "signin", revoked });
      /* The same, where the person was signed out everywhere (person_desks.out_at) rather than freed: "why" tells the desk which to say. */
      const signedOut = () => answer(403, { ok: false, reason: "signin", why: "signed-out", revoked }); /* plant:why-signed-out */
      /* THE STORE OFFERED (the desk's gate, engine e6648abe, reads it as j.storeOffer === true): every ok answer below says "storeOffer": true
         exactly where a store grant this desk asks once seated would not be answered "unavailable" for want of the store itself, which is
         storeForms (the pinned relay's rules carry the store's forms); otherwise the key is absent, and the answer is byte for byte as before
         it. A Worker's rules are one pin's, so one Worker offers to everybody or to nobody (tests/licence-service.mjs s147). */
      /* THE SWITCH THAT CLOSES IT: the variable STORE_OFFER, exactly the text "closed", takes the key out of every answer without a deploy of
         code or a pin move, so sync ends on each desk at its next seating answer; anything else, unset or mistyped included, leaves
         the offer as the rules make it (a typo never closes it silently, nor breaks sign-in). store/grant and store/end do not read it. */
      const storeOffer = storeForms() && !(c.env && c.env.STORE_OFFER === "closed") ? true : undefined; /* plant:store-offer */
      const tokenHash = await Q.tokenHash(b.idToken);
      /* Four signed forms: plain, managed (the access token's hash beside), and each pooled under a line of its own;
         when mark is present, each carries "mark <hex>" at the end. */
      const accessHash = b.accessToken === undefined ? undefined : await Q.tokenHash(b.accessToken), later = {};
      const no = await signedOk(c.db, c.cfg, await seedSigned(seed => (accessHash === undefined
        ? (pooled ? Q.signinDeskPooledBytes : Q.signinDeskBytes)({ provider: b.provider, tokenHash, desk: b.desk, t: b.t, seed, mark: b.mark }) /* plant:desk-pooled-bytes */
        : (pooled ? Q.signinDeskManagedPooledBytes : Q.signinDeskManagedBytes)({ provider: b.provider, tokenHash, accessHash, desk: b.desk, t: b.t, seed, mark: b.mark })), /* plant:desk-managed-pooled-bytes */
        b.seed, b.desk, b.sig), b.desk, b.sig, b.t, c.now, later);
      if (no) return unsigned(c, no);
      /* A replay of a validly signed call spends the address's backstop here, and its unsigned bucket below, but no key's hour. */
      if (await signedOver(c)) return slowDown();
      const providers = providersOf(c.env);
      if (!providers) return unavailable();
      const p = providers.get(b.provider);
      if (!p) return badToken();
      const j = await judgeToken(b.idToken, p, providers, c.now);
      if (!j) return badToken();
      const renew = b.seed === undefined;
      if (!renew && (j.nonce === null || j.nonce !== await Q.signinNonce(b.desk, b.seed))) return badToken(); /* plant:desk-nonce */
      if (renew && c.now - j.iat * 1000 > RENEW_IAT_MS) return badToken(); /* plant:desk-renew-iat */
      const s = await personOf(c.cfg, j);
      const carryAsked = async () => {
        if (openAsked === null) openAsked = await askedOf(c.db, c.env, c.cfg, s.person, c.now);
        if (openInvited === null) {
          /* With no address kept, an invitation naming the person is still theirs (inviteFor). */
          const all = await invitedOf(c.db, c.env, c.cfg, { person: s.person, provider: s.provider, org: s.personal ? null : s.org,
            address: s.keep && s.keep.address ? await addressKeyed(c.cfg, s.keep.address) : null, vouched: !!s.keep && s.keep.vouched === 1 }, c.now);
          /* Where the seats follow Entra, that licence's own invitations alone: a Join there moves no seat (joinTeam), one elsewhere would. */
          const entRef = ent ? await refOf(c.cfg, ent.id) : null;
          openInvited = ent ? all.filter(x => x.licence === entRef) : all; /* plant:desk-invited-entra */
        }
      };
      if (renew) {
        /* A key its desk signed out of (signed_at 0) is held no longer: only an interactive sign-in takes it again. */
        const held = await c.db.prepare("SELECT 1 AS h FROM person_desks WHERE person = ?1 AND desk_key = ?2 AND signed_at > 0") /* plant:signout-renew */
          .bind(s.person, b.desk).first();
        if (!held) return badToken(); /* plant:desk-renew-held */
      }
      const once = await seenOnce(c.db, later.digest, c.now); /* plant:desk-seen-later */
      if (once) return unsigned(c, once);
      if (await keyOnly(c, b.desk)) return slowDown();
      const spend = await tokenSpend(c.cfg, tokenHash, j.exp);
      /* A token already spent is refused before anything is written, so its replay never holds a signed-out key again. */
      const used = await c.db.prepare("SELECT 1 AS u FROM seen WHERE digest = ?1 AND until >= ?2").bind(spend.digest, c.now).first();
      if (used) return badToken(); /* plant:desk-spent-first */
      await requestsSeen(c, s.person, true); /* plant:request-desk */
      /* The organisation is kept for the lead's list; a personal account has none, so it is never listed. */
      const heldOrg = s.personal ? null : s.org; /* plant:list-personal */
      const codeOf = async () => (await c.db.prepare("SELECT code FROM persons WHERE person = ?1").bind(s.person).first()).code;
      /* A tenant whose licence follows Entra: a desk seat for Etiuda.Agent or Etiuda.Lead, or none ("no-role"); no trial, no admission. */
      const ent = await entraLicence(c.db, s); /* plant:entra-desk */
      s.keep = j.ident; /* plant:ident-entra-desk */
      let roles = null, own = null, cause;
      if (ent) {
        const acc = await accessFor(b, p, j, c.now);
        if (acc && acc.need) return accessNeeded();
        if (!acc) return badToken();
        if (!await accessSpent(c, b.accessToken, acc.exp)) return badToken();
        roles = acc.roles;
        keepRoles(s, roles);
        own = await ownBefore(c.db, s.person, ent, false); /* plant:own-desk */
        cause = causeOf(own, roles);
      }
      const release = ent && seatRoleOf(roles) ? ent : null; /* plant:release-before-desk */
      const mine = !!ent && !seatRoleOf(roles) && !!own;
      /* An Entra removal frees the desk seat at once (decision 50). */
      if (ent && !mine && !(roles && (roles.has(ROLE.agent) || roles.has(ROLE.lead)))) { /* plant:entra-desk-role */
        if (!await noRole(c.db, spend, s.person, ent.id, c.now, s.roles, [], await roleGone(c.db, s, ent, c.now))) return badToken();
        return answer(403, { ok: false, reason: "no-role", managed: true });
      }
      /* A PERSON WITH A LICENCE OF THEIR OWN FROM BEFORE THE TURN, WITH NO SEAT ROLE NOW: removed from the company's licence all the same, as one with none is above, before the desk moves to their own (or waits
         there, or is refused "replaced"): their places there named freed, their places zeroed, their desk seat there unseen so it counts for
         nobody, the removal stamped where they held one, on the token unspent. The seat row keeps its proof, so the move to their own licence is the renewal it is and never reads as a seat their
         lead freed (the person-wide freed read). */
      let mineLeave = null;
      const lost = ent && !mine ? roleLost(s.person, ent, roles, c.now) : () => [];
      if (mine) {
        const held = !!(await c.db.prepare("SELECT 1 AS h FROM seats WHERE person = ?1 AND licence = ?2 AND proved_at > 0").bind(s.person, ent.id).first());
        mineLeave = cond => [
          q => "INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, desk_key, " + FREED_AT(q(c.now)) + ", " + deskFreedUntil(FREED_AT(q(c.now))) + " FROM desk_keys WHERE person = " + q(s.person)
            + " AND licence = " + q(ent.id) + " AND seen_at > 0 AND " + NOBODY_ELSE_ON_KEY + " AND "
            + cond(q) + " ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED,
          q => "UPDATE desk_keys SET seen_at = 0 WHERE person = " + q(s.person) + " AND licence = " + q(ent.id) + " AND " + cond(q),
          q => "UPDATE seats SET seen_at = 0 WHERE person = " + q(s.person) + " AND licence = " + q(ent.id) + " AND " + cond(q), /* plant:own-left-seat */
          stayGone(s.person, ent.id, cond),
          ...(held ? [removedFromEnt(s.person, ent, c.now, cond)] : []), /* plant:own-left-removed */
        ].concat(held ? [stampGone(s.person, ent, c.now, cond)] : []); /* plant:own-left */
      }
      /* AN INVITATION BY ADDRESS IS NEVER TAKEN AT A SIGN-IN (board 1017; the word: "Join is the only
         way. Nobody is put on a team or a licence at sign-in by another person's act alone, whether or not they hold anything. The invitation
         waits, and their own Join press takes it."). It replaces the take at the first sign-in of a person who held nothing (the ruling:
         "or at the person's own sign-in when invited by address", and E3 of 2026-11-17). A sign-in, interactive
         or quiet, writes nothing of an invitation: it lists those waiting (invitedOf), and the person's own Join (ask) takes one the safeguard
         holds, or makes a request a lead confirms where it does not (board 1017's rule 1). */
      const also = cond => [] /* plant:signin-takes-no-invite */
        /* A person freed from a licence by name who is diverted by a fresh sign-in onto a trial of their own has proved themselves after the
           removal, so that removal stamp goes in the same batch that seats them on the trial and purgeRetention keeps their admission while
           they sit on it or renew onto waiting (review 47, finding 15). */
        .concat(!ent && !renew && row && isTrial(row) && row.owner === s.person ? [
          q => "DELETE FROM removals WHERE person = " + q(s.person) + " AND EXISTS (SELECT 1 FROM admits a JOIN licences l "
            + "ON l.id = a.licence WHERE a.licence = removals.licence AND a.org = " + q(PERSON + s.person) + " AND l.seat_source = 'admit' "
            + "AND l.refunded = 0 AND ((l.trial_ends IS NULL AND l.paid_until > " + q(c.now) + ") OR l.trial_ends > " + q(c.now) + ")) AND " + cond(q), /* plant:desk-trial-clears-removal */
        ] : []);
      let row = ent ? ((mine ? own : ent) && running(mine ? own : ent, c.now) ? (mine ? own : ent) : null) : await deskLicence(c.db, s, c.now, renew);
      /* REMOVED FROM A LICENCE, WITH NO OTHER ADMITTING THEM: "removed" alone, nothing written. A fresh sign-in with an invitation or a request of
         theirs waiting is answered as one no licence admits, with what waits: the desk is held and signed in, or the Join would be refused, and
         no trial starts. So is a renewal of a desk signed in since the removal, or it would drop the sign-in the Join, or a leader's later yes,
         needs; a desk not signed in since puts its certificate aside. `row` is dropped, so nothing below clears the removal or moves the seat it freed. */
      /* Not one who administers a paid licence, on a running trial of their own: it seats them, as in Studio (signin). */
      const beside = !ent && !!row && await administersAny(c.db, s.person, c.now); /* plant:desk-coadmin-trial */
      const goneAt = !ent && !beside && (!row || (isTrial(row) && row.owner === s.person)) ? await removedAnywhere(c.db, s.person, c.now) : 0, gone = goneAt > 0; /* plant:desk-removed */
      if (gone) {
        const since = !renew || !!await c.db.prepare("SELECT 1 AS s FROM person_desks WHERE person = ?1 AND desk_key = ?2 AND signed_at > ?3").bind(s.person, b.desk, goneAt).first(); /* plant:removed-renew-since */
        if (since) await carryAsked();
        if (!since || !(openInvited.length || openAsked.length)) return answer(403, { ok: false, reason: "removed", revoked });
        row = null;
      }
      if (!ent && !renew && !gone /* plant:removed-no-trial */ && (!row || ownTrialFirst(row, s.person))) { /* plant:desk-trial-beside */
        await startTrial(c.db, s, DESK_TRIAL + s.person, c.now, { deskOnly: true, digest: spend.digest, had: PERSON + s.person }); /* plant:desk-fresh-trial */
        row = await deskLicence(c.db, s, c.now); } /* plant:desk-trial */
      /* A desk an owner or administrator signed out since its person's last sign-in on it (signOutEverywhere) asks a fresh sign-in, where it
         holds no live place on the licence chosen (or none is); takeSeat reads the same again in its batch (notOut). */
      const outHere = async () => !!(await c.db.prepare("SELECT " + DESK_OUT("?1", "?2", "?3") + " AS o").bind(s.person, b.desk, row ? row.id : null).first()).o;
      if (renew && await outHere()) return signedOut(); /* plant:everywhere-desk-renew */
      /* ASK YOUR LEAD (decision 47's addition, with the edit): a person their organisation's licence does not seat,
         its owner's switch seating only people admitted, is told so beside what they are answered, their own trial included, never
         in its place; a lead's later admission moves them at their next sign-in (by name before anything else). With the switch on,
         such a person is seated by the organisation and never reaches the ask. */
      const ask = !s.personal && !gone && (!row || isTrial(row))
        && await orgHolds(c.db, s.provider, s.org, c.now, onTestService(c.env) ? s.person : null); /* plant:ask-lead */
      /* THE LEADS TO ASK beside it (the one act; leadsFor). */
      const leads = ask ? await leadsFor(c.db, c.env, c.cfg, s, c.now, onTestService(c.env)) : null; /* plant:leads-desk */
      /* Signed in with no seat taken: the token spent, once, and the person and the desk key held only by the batch that spends it
         (each where it is still unspent, before the statement that spends it), and held again at a renewal on a licence whose seats
         follow Entra, so its administrator's card counts the desk waiting. False where another request spent it first. */
      const holdAndSpend = async () => {
        const leave = mineLeave ? mineLeave(unspent(spend)).map(build => statementOf(c.db, build)) : [];
        const terms = await termStatements(c.db, s, unspent(spend));
        /* Still held, as the renewal's own read found it (as takeSeat's notOut batch reads it): an erasure landing after that read leaves no
           held desk, so the token is spent first and nothing below, the person's row included, is written again. */
        const stillHeld = renew ? [c.db.prepare("INSERT INTO seen (digest, until) SELECT ?1, ?2 WHERE NOT EXISTS (SELECT 1 FROM person_desks "
          + "WHERE person = ?3 AND desk_key = ?4 AND signed_at > 0) ON CONFLICT (digest) DO NOTHING").bind(spend.digest, spend.until, s.person, b.desk)] : []; /* plant:wait-renew-held */
        const base = [c.db.prepare("DELETE FROM seen WHERE until < ?1").bind(c.now)].concat(stillHeld, lost(unspent(spend)).map(build => statementOf(c.db, build)) /* plant:role-lost-wait */, [personRow(c.db, s, c.now, spend.digest)])
          .concat(s.keep ? [statementOf(c.db, q => identStatement(q, s, c.now, unspent(spend)(q)))] : []) /* plant:ident-wait */
          .concat(terms)
          .concat(renew && !ent ? [] : [c.db.prepare("INSERT INTO person_desks (person, desk_key, signed_at, org) SELECT ?1, ?2, ?3, ?4 " /* plant:wait-held */
            + "WHERE NOT EXISTS (SELECT 1 FROM seen WHERE digest = ?5) "
            + "ON CONFLICT (person, desk_key) DO UPDATE SET signed_at = excluded.signed_at, org = excluded.org"
            /* A fresh sign-in that waits ends a sign-out's mark, in the same millisecond too, as one that takes a place does (takeSeat); a
               renewal never moves the sign-in of a desk signed out, even by a sign-out that landed after its reads, so the mark it would pass
               over stands. */
            + (renew ? " WHERE person_desks.signed_at > 0 AND person_desks.out_at < person_desks.signed_at" /* plant:wait-renew-out */ : ", out_at = 0" /* plant:wait-clears-out */))
            .bind(s.person, b.desk, c.now, heldOrg, spend.digest)])
          .concat(release ? releaseBefore(s.person, release, unspent(spend), c.now).map(build => statementOf(c.db, build)) : []) /* plant:release-wait */
          .concat(also(unspent(spend)).map(build => statementOf(c.db, build)))
          .concat(leave, await roleGone(c.db, s, ent, c.now), await roleBack(c.db, s, ent, spend) /* plant:role-back-wait */);
        const res = await c.db.batch(base
          /* A FRESH SIGN-IN THAT WAITS HAS PROVED ITS PERSON: a desk seat its lead or a
             removal freed is proved again now, still unseen, so it counts for nobody until a seat is free, its next quiet renewal takes it
             then, and the administrator's card counts it waiting; a renewal proves nothing here, as it never retakes a freed seat. A SEAT FREED
             ON ANOTHER LICENCE comes here too (review 48's finding 9, the words: "freed on A, waiting on B: quiet renewals 403 until a
             fresh sign-in"): this sign-in has proved its person afresh, so the seat their lead freed elsewhere waits on this licence, unseen. */
          .concat(!renew && row ? [statementOf(c.db, q => "UPDATE seats SET licence = " + q(row.id) + ", provider = " + q(s.provider)
            + ", org = " + q(s.org) + ", tid = " + q(s.tid) + ", oid = " + q(s.oid)
            + ", seen_at = CASE WHEN licence = " + q(row.id) + " THEN seen_at ELSE 0 END, proved_at = " + q(c.now)
            + " WHERE person = " + q(s.person) + " AND ((licence = " + q(row.id) + " AND proved_at = 0) OR proved_at = 0" /* plant:wait-freed-anywhere */
            + " OR EXISTS (SELECT 1 FROM removals r WHERE r.licence = " + q(row.id) + " AND r.person = " + q(s.person) + "))" /* plant:wait-diverted-proves */
            /* A WAIT NEVER OVERWRITES A SEAT HELD ELSEWHERE (review 47's finding 1, the words: "a wait never overwrites a seen, proved
               seat on another running licence"): a seat on another licence still running, seen within that licence's grace and proved within
               its window, as takeSeat counts a seat, stays where it is; only a seat freed here, or one whose licence has ended or which no
               longer holds there, is brought back to wait on this licence. */
            + " AND NOT EXISTS (SELECT 1 FROM licences h WHERE h.id = seats.licence AND h.id <> " + q(row.id) + " AND h.refunded = 0"
            + " AND ((h.trial_ends IS NULL AND h.paid_until > " + q(c.now) + ") OR h.trial_ends > " + q(c.now) + ")"
            + " AND seats.seen_at > " + q(c.now) + " - h.grace_days * " + q(DAY)
            + " AND seats.proved_at > " + q(c.now) + " - (CASE h.seat_source WHEN 'entra' THEN " + q(ENTRA_PROOF_MS) + " ELSE " + q(PROOF_MS) + " END))" /* plant:wait-held-elsewhere */
            + " AND " + STILL_ADMITTED(q, q(s.person), q(s.provider), q(asColleague(s)), q(row.id)) /* plant:wait-admitted */
            + " AND " + unspent(spend)(q))] : []) /* plant:wait-proves */
          .concat([c.db.prepare("INSERT INTO seen (digest, until) VALUES (?1, ?2) ON CONFLICT (digest) DO NOTHING").bind(spend.digest, spend.until)]));
        const ok = res[res.length - 1].meta.changes === 1; /* plant:desk-none-once */
        return ok;
      };
      if (!row) {
        /* Signed in, and no licence admits them yet. */
        if (!await holdAndSpend()) return badToken();
        await carryAsked();
        const code = await codeOf(), trials = await trialsOf(c.db, s.person); /* plant:desk-trials-none */
        const { pays: bPays, held: bHeld } = await buyerOf(c.db, c.env, s.person, c.now); /* plant:desk-buyer-none */
        if (ent) return answer(200, { ok: true, certificate: null, code, managed: true, trials, revoked, storeOffer, pays: bPays, held: bHeld });
        return ask ? answer(200, { ok: true, certificate: null, code, ask: "lead", leads, trials, revoked, storeOffer, pays: bPays, held: bHeld }) : answer(200, { ok: true, certificate: null, code, trials, revoked, storeOffer, pays: bPays, held: bHeld });
      }
      /* A pooled claim is honoured only on a licence its attach allowed (pooled_ok); elsewhere this is an ordinary desk, so the claim,
         the desk's own word, cannot lift the person's cap (the test architect's finding). */
      /* ...or an Entra licence, whose company administrator sets NonPersistent by the same policy that makes it managed (the relay seats'
         grace reads the mark there, option (b)). */
      const allows = pooled ? await c.db.prepare("SELECT pooled_ok FROM licences WHERE id = ?1").bind(row.id).first() : null;
      const honoured = pooled && ((!!allows && allows.pooled_ok === 1) || row.seat_source === "entra"); /* plant:pooled-allowed */
      /* A desk seat freed, on whichever licence it is: the person has one, and a renewal onto
         another licence the service now chooses would skip the fresh sign-in the free asks for, as signin/renew's lead read never does. */
      const freed = () => c.db.prepare("SELECT 1 AS f FROM seats WHERE person = ?1 AND proved_at = 0").bind(s.person).first(); /* plant:desk-freed-anywhere */
      if (renew && await freed()) return again(); /* plant:desk-renew-freed-read */
      const got = await takeSeat(c.db, s, row.id, c.now,
        Object.assign({ proved: true, deskKey: b.desk, fresh: !renew, pooled: honoured /* plant:desk-pooled-read */, notFreed: renew, notOut: renew, runs: renew ? licenceEnd(row) : 0, held: renew ? null : { org: heldOrg }, window: windowOf(row), release, mineLeave: mineLeave || lost /* plant:role-lost-desk */, also, last: await roleGone(c.db, s, ent, c.now), mark: b.mark, cfg: c.cfg }, spend));
      if (!got.ok) {
        if (got.spent) return badToken();
        /* Its licence ended after this renewal's reads (a trial its owner's payment ended): a passing refusal, so the next renewal reads afresh. */
        if (renew && !await runsAsRead(c.db, row.id, c.now, licenceEnd(row))) return unavailable(); /* plant:desk-renew-runs-answer */
        /* A sign-out that landed between this renewal's reads and its batch is answered as it would have been before them. */
        if (renew && !await c.db.prepare("SELECT 1 AS h FROM person_desks WHERE person = ?1 AND desk_key = ?2 AND signed_at > 0").bind(s.person, b.desk).first()) return badToken(); /* plant:renew-held-after */
        if (renew && (got.displaced /* plant:seat-stay-desk-refusal */ || await freed() || await outHere() /* plant:renew-out-after */)) return await outHere() ? signedOut() : again(); /* plant:renew-out-why */
        /* REPLACED (the newest sign-in wins): a renewal finding its person's other places full, a newer sign-in having taken this desk's.
           Never "signin" (the seat is not freed), and the desk shows its sign-in door with that reason; a sign-in is never refused so. */
        if (renew && got.desks.held > 0 /* plant:replaced-held */ && got.desks.others >= DESKS_PER_PERSON) return await spendOnly(c.db, spend, c.now) ? answer(403, { ok: false, reason: "replaced", revoked }) : badToken(); /* plant:replaced-spent */
        /* THE WAIT (decision 32): no free seat on their licence; signed in, held, listed, and seated by a later renewal. */
        if (!await holdAndSpend()) return badToken();
        await carryAsked();
        const trials = await trialsOf(c.db, s.person); /* plant:desk-trials-wait */
        const { pays: bPays, held: bHeld } = await buyerOf(c.db, c.env, s.person, c.now); /* plant:desk-buyer-wait */
        if (ent) return cause ? answer(200, { ok: true, certificate: null, code: await codeOf(), reason: "waiting", managed: true, cause, trials, revoked, storeOffer, pays: bPays, held: bHeld })
          : answer(200, { ok: true, certificate: null, code: await codeOf(), reason: "waiting", managed: true, trials, revoked, storeOffer, pays: bPays, held: bHeld });
        const why = await trialFull(c.db, s.person, row.id, c.now) ? "trial-full" : "waiting"; /* plant:desk-trial-full */
        return answer(200, { ok: true, certificate: null, code: await codeOf(), reason: why, trials, revoked, storeOffer, pays: bPays, held: bHeld });
      }
      /* Where the seats follow Entra the role comes and goes with the directory's, read here first: gone, the team they led keeps them, once, unless they
         left it or were moved off it since (formerOff), or wait to be; back, that place goes. Asked first, so a sign-in with nothing to change writes nothing after its own batch;
         one cut here is made good by the next. */
      const led = ent && await c.db.prepare("SELECT " + leadsOn("?2", "?1") + " AS leads FROM teams WHERE person = ?2 AND ended_at = 0 LIMIT 1").bind(row.id, s.person).first(); /* plant:entra-own-asked */
      if (led && led.leads === 0) await ownPlace(c.db, row.id, s.person, s.person, "NOT " + leadsOn("?2", "?1") + " AND NOT EXISTS (SELECT 1 FROM people_orders o WHERE o.team = t.team AND o.person = ?2 AND o.kind = 'off')" /* plant:entra-own-place */
        + " AND NOT EXISTS (SELECT 1 FROM move_orders o JOIN move_persons p ON p.id = o.id WHERE o.team = t.team AND o.to_team IS NULL AND p.person = ?2)" /* plant:entra-own-moved */).run();
      if (led && led.leads === 1) await ledAgain(c.db, row.id, s.person); /* plant:entra-own-gone */
      await carryAsked();
      /* The doors on that licence ride with the certificate (the door-finding), so a new computer finds its team, signed by the key
         that signed the certificate, over seatDoorsBytes, so a desk takes no door this service did not hand it (decision 35). */
      const code = await codeOf(), certificate = await certificateFor(c.cfg, row, b.desk, s.person, code, c.now, honoured);
      const doors = await doorsOf(c.db, row.id, s.person, c.now); /* plant:door-hand */
      const cf = await confirmedOf(c.db, c.cfg, row.id, s.person, c.now);
      openConfirmed = cf && doors.some(d => d.team === cf.team && d.lead === cf.key) ? cf : null; /* plant:confirmed-door */
      const doorsSig = await signHex(c.cfg, Q.seatDoorsBytes({ certificate, doors })); /* plant:door-sign */
      openMove = await moveDoorFor(c, row.id, b.desk, s.person, certificate);
      openKey = renew ? null : await teamKeyFor(c, row.id, b.desk, s.person, doors);
      openOrders = await ordersTold(c, row.id, s.person);
      openOwn = await ownTeamsOf(c, row.id, s.person, doors);
      openAgain = await againTold(c.db, c.env, c.cfg, row.id, s.person, c.now);
      /* Beside the certificate and outside every signature: what the seat is, and the person's trials (seatOf, trialsOf). */
      const seat = await seatOf(c.db, row, s.person), trials = await trialsOf(c.db, s.person); /* plant:desk-seat-words */
      const { paidDay } = paidDays(row);
      if (seat && paidDay) seat.paidDay = paidDay;
      const computers = await computersOf(c.db, row.id, s.person, c.now); /* plant:desk-computers */
      const { pays: bPays, held: bHeld } = await buyerOf(c.db, c.env, s.person, c.now); /* plant:desk-buyer */
      const { left: bLeft } = await leftOf(c.db, c.cfg, s.person, c.now); /* plant:desk-left */
      /* A tenant whose licence follows Entra is told so, and why where the person holds a licence of their own. */
      if (ent) return cause ? answer(200, { ok: true, certificate, code, doors, doorsSig, managed: true, cause, seat, trials, computers, revoked, storeOffer, pays: bPays, held: bHeld, left: bLeft })
        : answer(200, { ok: true, certificate, code, doors, doorsSig, managed: true, seat, trials, computers, revoked, storeOffer, pays: bPays, held: bHeld, left: bLeft });
      return ask ? answer(200, { ok: true, certificate, code, doors, doorsSig, ask: "lead", leads, seat, trials, computers, revoked, storeOffer, pays: bPays, held: bHeld, left: bLeft }) : answer(200, { ok: true, certificate, code, doors, doorsSig, seat, trials, computers, revoked, storeOffer, pays: bPays, held: bHeld, left: bLeft });
    },

    /* A DESK SIGNS OUT (decision 20 (a)), signed by its own key: that computer's place among its person's three is freed
       at once, on every licence and for every person it held, and its renewal is taken no longer. The seat stays the person's
       and nothing is removed. Answered alike whether or not the key held a place, so the answer tells a stranger nothing. */
    async "signout/desk"(c) {
      const b = c.body;
      if (!exactly(b, ["desk", "t", "sig"]) || !HEX64.test(String(b.desk)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.signoutDeskBytes({ desk: b.desk, t: b.t }), b.desk, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.desk)) return slowDown();
      await c.db.batch([
        /* Every place freed here, pooled or not, on every licence, is named to the relay as freed, so a certificate issued before the
           sign-out opens nothing (finding 2): one seat signing in and out on more keys never holds more places than it pays for. */
        freedPlaces(c.db, "desk_key = ?1", [b.desk], c.now), /* plant:signout-freed */
        c.db.prepare("UPDATE desk_keys SET seen_at = 0, fresh_at = 0 WHERE desk_key = ?1").bind(b.desk), /* plant:signout-place */
        c.db.prepare("UPDATE person_desks SET signed_at = 0 WHERE desk_key = ?1").bind(b.desk), /* plant:signout-held */
      ]);
      return answer(200, { ok: true });
    },

    /* A PERSON LEAVES A TEAM, their own press on their desk, signed by its key: {team, desk, left, t}, who by the key alone, and `left` in
       this service's own time as that computer last heard it, never its clock's, so nobody put on the team since is taken off. Off it as an administrator's
       order would take them, their seat kept, and its leader's Studio is told (teamLeft). "signin" where nobody can be told from the key: the word is
       good once they sign in there. Every other answer is final, whether or not anybody was taken off. */
    async "team/leave"(c) {
      const b = c.body;
      if (!exactly(b, ["team", "desk", "left", "t", "sig"]) || !DOOR_TEAM_RE.test(String(b.team)) || !HEX64.test(String(b.desk)) || !isT(b.left) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.teamLeaveBytes({ team: b.team, desk: b.desk, left: b.left, t: b.t }), b.desk, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.desk)) return slowDown();
      /* The person signed in on it now; signed out, the one it was last of, where it was of one alone. None once it was signed out from elsewhere. */
      const rows = (await c.db.prepare("SELECT person, signed_at FROM person_desks WHERE desk_key = ?1 AND (out_at < signed_at OR (signed_at = 0 AND out_at = 0)) ORDER BY signed_at DESC LIMIT 2").bind(b.desk).all()).results; /* plant:leave-out */
      const P = rows.length && (rows[0].signed_at > 0 || rows.length === 1) ? rows[0].person : null; /* plant:leave-one */
      if (P === null) return answer(403, { ok: false, reason: "signin" }); /* plant:leave-nobody */
      if (!await teamLeft(c, P, b.team, Math.min(b.left, c.now), b.desk)) return slowDown(); /* plant:leave-time */
      return answer(200, { ok: true });
    },

    /* A LEAD ADMITS A PERSON BY THEIR CODE (decision 18, choice 3): a key bound by sign-in through a person who leads the
       licence (a lead seat on it, proved within PROOF_DAYS) or owns it adds the person whose code it is to the licence's admits,
       as "person:" and their keyed hash, so their desks are seated there at their next sign-in or renewal. The lead learns the
       person's pseudonym on its licence and nothing else. A key holding no such seat and a code nobody holds are refused alike.
       BY PSEUDONYM (a lead is named by email address and no code shows on any screen): the same admission of the person
       whose pseudonym on this licence person/list or seat/list gave (onSearchableOrg, else removedByName), under its own signed line, answered with that pseudonym;
       a pseudonym of nobody on those lists is refused as a code nobody holds is. The code's shape stays only while a Studio in use still
       sends it, and leaves the service with the other code routes. */
    async "person/admit"(c) {
      const b = c.body;
      /* BY AN ASK (the one act, acceptAsk), under its own signed line; or BY PSEUDONYM under its own (owner only, for colleagues
         eligible by onSearchableOrg, kept while shipped Studio's Team screen still calls admitPerson). Admission by sign-in code is retired. */
      const byAsk = b.ask !== undefined, byPerson = !byAsk && b.person !== undefined;
      if ((byAsk ? !exactly(b, ["ask", "lead", "t", "sig"], ["team"]) || !ASK_ID_RE.test(String(b.ask)) || (b.team !== undefined && !DOOR_TEAM_RE.test(String(b.team)))
          : byPerson ? !exactly(b, ["person", "lead", "t", "sig"]) || !HEX64.test(String(b.person)) /* plant:admit-person-shape */
          : true /* plant:admit-code-retired */) || !HEX64.test(String(b.lead))
          || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, byAsk ? Q.personAdmitAskBytes({ ask: b.ask, team: b.team, lead: b.lead, t: b.t })
        : Q.personAdmitPersonBytes({ person: b.person, lead: b.lead, t: b.t }) /* plant:admit-person-bytes */), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (await managedKey(c.db, b.lead)) { /* plant:managed-admit */
        /* Where the seats follow Entra a leader admits nobody but someone who left their team and asks for it again. */
        const leads = byAsk ? await managedLead(c.db, b.lead, c.now) : null, a = leads ? await againAsk(c, b.ask, leads, null) : null;
        return a && (b.team === undefined || b.team === a.team) ? acceptAgain(c, a, null) : managed();
      }
      const asker = await leaderOrAdmin(c, b.lead);
      if (!asker) return gateRefused(c);
      if (byAsk) return acceptAsk(c, b, asker);
      const admin = await adminOf(c, b.lead, asker); /* plant:admit-person-owner */
      if (!admin) return gateRefused(c);
      const mine = actsAs(asker, admin);
      const searched = await onSearchableOrg(c, mine.licence, b.person); /* plant:admit-person-on */
      /* A person removed from this licence is added again by name wherever their organisation stands. */
      const who = searched || await removedByName(c, mine.licence, b.person); /* plant:admit-removed-by-name */
      if (!who) return noSeatHere();
      if (!ownerAllows(admin, who.person)) return ownersOnly();
      /* The admission is the licence's, and which lead made it is kept beside it (decision 27 (a)), so one lead's withdrawal
         leaves another's standing. */
      await c.db.batch([
        c.db.prepare("INSERT INTO admits (licence, provider, org) VALUES (?1, ?2, ?3) ON CONFLICT DO NOTHING")
          .bind(mine.licence, who.provider, PERSON + who.person),
        /* One naming no team says when it was made; on a team already it leaves when they were put on it, since it may be meant for another: put_at alone
           says they were admitted again, which a removal made before it leaves standing. */
        c.db.prepare("INSERT INTO admitted_by (licence, person, lead, placed_at, put_at) VALUES (?1, ?2, ?3, ?4, ?4) ON CONFLICT (licence, person, lead) DO UPDATE SET put_at = excluded.put_at, "
          + "placed_at = CASE WHEN team IS NULL THEN excluded.placed_at ELSE placed_at END")
          .bind(mine.licence, who.person, mine.person, c.now), /* plant:admit-by */
        adminAct(c, admin, "person/admit", { whom: who.person }),
        lifted(c.db, mine.licence, who.person), /* plant:admit-lifts */
      ]);
      const person = await personOutOf(c.cfg, mine.licence, who.person);
      return answer(200, { ok: true, admitted: person, person });
    },

    /* A LEAD WITHDRAWS AN ADMISSION BY NAME (decision 22: "Remove means out"): a key leadOf admits names a person by the
       pseudonym person/admit and their certificates gave it, and the licence's "person:" row for them is deleted while, in the
       same batch, their desk seats there are marked unseen and unproved and their desks' places freed, as seat/free frees them;
       nothing else is deleted. They take no seat on it until a lead admits them again and they sign in. Only that row goes: an
       organisation's tenant or domain admission, which may still seat the same person, is not touched. The licence's owner is
       never withdrawn, nor a lead seat's person but by the owner, since only the owner frees a lead (decision 15 (b)). A
       person not admitted so, or kept by either rule, is answered alike, so the answer tells a lead nothing and a retry is safe.
       EACH LEAD'S OWN (decision 27 (a), and the word: "If two leads on one licence can each have admitted the
       same person, the other lead's admission must not fall with it"): admitted_by keeps which leads admitted the person, and
       while another lead still holding a lead seat here has admitted them, only this lead's own row there goes and the person
       keeps their seat. An admission kept with no lead beside it is no lead's to withdraw. THE OWNER TAKING OUT A
       CO-LEAD (decision 27 (c)): every lead's admission of them goes, since only the owner frees a lead, and their lead seat is
       freed in the same batch, as seat/free frees one. */
    async "person/withdraw"(c) {
      const b = c.body;
      /* A DIRECTORY ADMINISTRATOR TAKES A PERSON OFF ANY TEAM of their licence, or with no team out of the whole licence, the gate's directory arm
         judging their tokens; whoever leads it, or nobody. Answered alike whether or not that person was on it. */
      if (b.idToken !== undefined) {
        if (!exactly(b, ["person", "lead", "t", "sig", "provider", "idToken", "accessToken"], ["seed", "team"]) || !HEX64.test(String(b.person))
            || (b.team !== undefined && !DOOR_TEAM_RE.test(String(b.team))) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig)) || typeof b.provider !== "string"
            || !/^[a-z][a-z0-9-]{1,30}$/.test(b.provider) || typeof b.idToken !== "string" || typeof b.accessToken !== "string"
            || (b.seed !== undefined && !HEX64.test(String(b.seed)))) return malformed();
        const g = await adminByToken(c, b, Q.personWithdrawAdminBytes({ person: b.person, team: b.team, lead: b.lead, t: b.t, provider: b.provider,
          tokenHash: await Q.tokenHash(b.idToken), accessHash: await Q.tokenHash(b.accessToken), seed: b.seed }));
        if (g.no) return g.no;
        /* Without a team, out of the whole licence: every admission they hold here ends, whoever made it; the seat stays the directory's. */
        if (b.team === undefined) {
          const held = await c.db.prepare("SELECT person FROM admitted_by WHERE licence = ?1 UNION SELECT t.person FROM teams t WHERE t.person IS NOT NULL AND t.ended_at = 0 AND " + TEAM_HERE).bind(g.admin.licence).all(); /* plant:gate-led-whole */
          for (const r of held.results) if (await personOutOf(c.cfg, g.admin.licence, r.person) === b.person) {
            const tag = randomHex(8);
            await c.db.batch([ledOff(c, g.admin.licence, r.person, undefined, g.admin.person, tag), c.db.prepare("DELETE FROM admitted_by WHERE licence = ?1 AND person = ?2").bind(g.admin.licence, r.person), /* plant:gate-admin-whole */
              adminAct(c, g.admin, "person/withdraw", { whom: r.person, when: LED_LOGGED, vals: [tag] })].concat(await invitesSpent(c, g.admin.licence, r.person, null, undefined, c.now)));
            break;
          }
          await leftNoMore(c, g.admin.licence, b.person); /* plant:gate-left */
          return answer(200, { ok: true });
        }
        const rows = await c.db.prepare("SELECT person FROM admitted_by WHERE licence = ?1 AND team = ?2 UNION SELECT t.person FROM teams t WHERE t.team = ?2 AND t.person IS NOT NULL AND t.ended_at = 0 AND " + TEAM_HERE).bind(g.admin.licence, b.team).all(); /* plant:gate-led-team */
        for (const r of rows.results) if (await personOutOf(c.cfg, g.admin.licence, r.person) === b.person) {
          const tag = randomHex(8);
          await c.db.batch([ledOff(c, g.admin.licence, r.person, b.team, g.admin.person, tag), c.db.prepare("DELETE FROM admitted_by WHERE licence = ?1 AND person = ?2 AND team = ?3").bind(g.admin.licence, r.person, b.team), /* plant:gate-admin-off-team */
            adminAct(c, g.admin, "person/withdraw:team", { whom: r.person, team: b.team, when: LED_LOGGED, vals: [tag] })].concat(await invitesSpent(c, g.admin.licence, r.person, null, b.team, c.now)));
          break;
        }
        await leftNoMore(c, g.admin.licence, b.person, b.team);
        return answer(200, { ok: true });
      }
      if (!exactly(b, ["person", "lead", "t", "sig"], ["team", "removed"]) || !HEX64.test(String(b.person)) || !HEX64.test(String(b.lead))
          || !isT(b.t) || (b.removed !== undefined && !isT(b.removed)) || !HEX128.test(String(b.sig)) || (b.team !== undefined && !DOOR_TEAM_RE.test(String(b.team)))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.personWithdrawBytes({ person: b.person, team: b.team, lead: b.lead, t: b.t, removed: b.removed }), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      /* Where the seats follow Entra, a removal from one team alone (`team`), by a lead holding Etiuda.Lead (managedLead); a withdrawal from the
         licence frees a seat, which the role decides there, and stays "managed". */
      const isManaged = await managedKey(c.db, b.lead);
      if (isManaged && b.team === undefined) return managed(); /* plant:managed-withdraw */
      /* A team leader's own act; the owner's or a co-administrator's removal of a person is person/remove. */
      const leads = isManaged ? await managedLead(c.db, b.lead, c.now) : await leadOf(c.db, b.lead, c.now);
      /* Someone seated here who leads no more is heard only of a team that has another leader now, for what they removed while it was theirs. */
      const mine = leads || await keySeated(c.db, b.lead, c.now); /* plant:withdraw-former */
      if (!mine) return isManaged ? managed() : noSeatHere(); /* plant:withdraw-lead */
      /* "not-yours": the asker's key stands and they do not lead the team, ended, another's or never heard of alike, so no later word of theirs can take
         anybody off it. While the team is still theirs, their role gone, or waits for a new leader, it may come back to them or go to another with its people, and
         that, like a sign-in that has run out, is "no-seat", which a Studio asks again. */
      const notYours = () => answer(403, { ok: false, reason: "not-yours" });
      const comesBack = team => c.db.prepare("SELECT 1 AS n FROM move_orders WHERE team = ?1 AND from_person = ?2 AND whole = 1 AND to_team IS NULL "
        + "UNION ALL SELECT 1 FROM teams WHERE (?1 IS NULL OR team = ?1) AND licence = ?3 AND person = ?2 AND ended_at = 0 LIMIT 1").bind(team === undefined ? null : team, mine.person, mine.licence).first(); /* plant:withdraw-not-yours */
      /* A WITHDRAWAL SENT LATE, from a computer that was closed or offline, takes off nobody put on the team since the removal it is for (`removed`, the
         lead's own word for when): what was put there after it stands, and the answer is alike, so it is owed no more. Never later than now, the word
         can only leave more standing than a withdrawal without it does. The invitations its lead made before it are spent. */
      const until = Math.min(b.removed === undefined ? c.now : b.removed, c.now); /* plant:withdraw-until */
      /* OFF ONE TEAM ONLY, with `team` (board 1017's B; the test architect's read of ec990251: a lead's Remove must hold on its other computer, and be
         judged on one clock): the asker's own admission of that person ends, so person/list names the team for them on
         no computer of this lead's until a place made after this one; their admission to the licence, their seat and their other teams stay. Where
         the asker has a door of another team here, it stays and names none, since it is then their admission to that lead's other teams.
         Answered alike whether or not that admission placed them there. */
      if (b.team !== undefined) {
        /* The condition 1: only a team the asking lead leads, as leadsTeam reads one, or one of theirs that has another leader since, where the change
           carried the person (carriedBy); any other is refused, nothing written. One of theirs that ended, or is another's for good, is owed nothing more. */
        if (!leads || !await leadsTeam(c.db, mine.person, b.team)) { /* plant:withdraw-team-lead */
          const carried = await carriedBy(c, mine.licence, mine.person, b.person, b.team, until); /* plant:withdraw-carried */
          for (const r of carried) {
            if (await leaderOnAdmin(c.db, mine.licence, mine.person, r.person)) return aboveLeader();
            const off = await carriedOff(c, mine.licence, mine.person, r);
            try { await c.db.batch(off.first.concat(off.stmts, await invitesSpent(c, mine.licence, r.person, r.lead, r.team, until))); } catch (e) { if (!changedSince(e)) throw e; return slowDown(); }
          }
          return carried.length || (leads && await c.db.prepare("SELECT 1 AS w FROM teams WHERE team = ?1 AND person = ?2 AND ended_at > 0 UNION ALL SELECT 1 FROM move_orders WHERE team = ?1 AND from_person = ?2 AND whole = 1 AND to_team IS NOT NULL LIMIT 1")
            .bind(b.team, mine.person).first()) ? answer(200, { ok: true }) : await comesBack(b.team) ? noSeatHere() : notYours(); /* plant:withdraw-moved-settled */
        }
        /* Where the seats follow Entra the membership is the whole of it (joinTeam), so it goes. */
        if (isManaged) {
          const rows = await c.db.prepare("SELECT person FROM admitted_by WHERE licence = ?1 AND lead = ?2 AND team = ?3").bind(mine.licence, mine.person, b.team).all();
          for (const r of rows.results) if (await personOutOf(c.cfg, mine.licence, r.person) === b.person) {
            await c.db.prepare("DELETE FROM admitted_by WHERE licence = ?1 AND person = ?2 AND lead = ?3 AND team = ?4 AND placed_at <= ?5 AND put_at <= ?5").bind(mine.licence, r.person, mine.person, b.team, until).run(); /* plant:withdraw-managed-since */
            break;
          }
          await invitesSpentBy(c, mine.licence, mine.person, b.person, b.team, until);
          await leftNoMore(c, mine.licence, b.person, b.team);
          return answer(200, { ok: true });
        }
        const own = await c.db.prepare("SELECT person FROM admitted_by WHERE licence = ?1 AND lead = ?2 AND team = ?3").bind(mine.licence, mine.person, b.team).all();
        for (const r of own.results) {
          if (await personOutOf(c.cfg, mine.licence, r.person) !== b.person) continue;
          /* Off one team too, a team leader does not act on an administrator (ownership 10): refused, the placement kept. */
          if (await leaderOnAdmin(c.db, mine.licence, mine.person, r.person)) return aboveLeader(); /* plant:withdraw-team-coadmin */
          /* Admitted again by name since, on a team already: that admission stands, naming no team. */
          await c.db.batch(["DELETE FROM admitted_by WHERE licence = ?1 AND person = ?2 AND lead = ?3 AND team = ?4 AND placed_at <= ?5 AND put_at <= ?5 AND NOT EXISTS (SELECT 1 FROM doors d "
              + "JOIN bindings o ON o.lead = d.lead AND o.licence = d.licence WHERE d.licence = ?1 AND o.person = ?3 AND d.team <> ?4)",
            "UPDATE admitted_by SET team = NULL WHERE licence = ?1 AND person = ?2 AND lead = ?3 AND team = ?4 AND placed_at <= ?5" /* plant:withdraw-team */
          ].map(sql => c.db.prepare(sql).bind(mine.licence, r.person, mine.person, b.team, until)));
        }
        /* On the team by another's admission: the owner's, which those of a leader whose role went became, and stay once it is theirs again. */
        for (const r of (await c.db.prepare("SELECT person, lead, team, put_at AS put FROM admitted_by a WHERE licence = ?1 AND team = ?2 AND lead <> ?3 AND person <> ?3 AND placed_at <= ?4 AND put_at <= ?4 AND " + PUT_ON("a") + " <= ?4").bind(mine.licence, b.team, mine.person, until).all()).results) {
          if (await personOutOf(c.cfg, mine.licence, r.person) !== b.person) continue;
          if (await leaderOnAdmin(c.db, mine.licence, mine.person, r.person)) return aboveLeader();
          const off = await carriedOff(c, mine.licence, mine.person, Object.assign({ quiet: true }, r));
          try { await c.db.batch(off.first.concat(off.stmts)); } catch (e) { if (!changedSince(e)) throw e; return slowDown(); } /* plant:withdraw-role-back */
        }
        await invitesSpentBy(c, mine.licence, mine.person, b.person, b.team, until);
        await leftNoMore(c, mine.licence, b.person, b.team);
        return answer(200, { ok: true });
      }
      const carried = await carriedBy(c, mine.licence, mine.person, b.person, undefined, until), away = JSON.stringify(carried.map(r => [r.lead, r.team]));
      if (!leads) return await comesBack() ? noSeatHere() : notYours(); /* the seat is no former leader's to free; each team's own word takes them off it */
      const rows = await c.db.prepare("SELECT provider, org FROM admits WHERE licence = ?1 AND substr(org, 1, ?2) = ?3")
        .bind(mine.licence, PERSON.length, PERSON).all();
      for (const r of rows.results) {
        const person = r.org.slice(PERSON.length);
        if (await personOutOf(c.cfg, mine.licence, person) !== b.person) continue;
        /* A team leader does not act on an administrator: a co-administrator is withdrawn by the owner or another administrator alone. */
        if (await leaderOnAdmin(c.db, mine.licence, mine.person, person)) return aboveLeader(); /* plant:withdraw-coadmin */
        const kept = await c.db.prepare("SELECT 1 AS k FROM licences WHERE id = ?1 AND (owner = ?2 OR EXISTS (SELECT 1 FROM lead_names "
          + "WHERE person = ?2 AND licence = ?1))").bind(mine.licence, person).first();
        if (kept) break; /* plant:withdraw-kept */
        /* A LEAD WITHDRAWS ONLY WHAT IT MAY FREE (second review, finding 2; FREES_DESK,
           decision 46): a person it admitted itself, never one only another lead admitted, that lead's seat freed or not, nor one nobody is
           recorded as admitting, as an administrator's taking off a team leaves them with their seat (team/people); and where the organisation seats them (their seat's organisation admitted
           here and the owner's switch on), their "person:" row goes as before but their seat, desks and company store stay, so admitting a
           colleague by code is no way round seat/free's "not-yours". */
        /* Nor where that admission was made, or put them on a team, since the removal this is for. One a change of the team's leader carried to another is
           still the asker's, unless that leader had admitted them too. */
        const held = await c.db.prepare("SELECT 1 AS k FROM admitted_by WHERE licence = ?1 AND person = ?2 AND lead = ?3 AND placed_at <= ?4 AND put_at <= ?4").bind(mine.licence, person, mine.person, until).first(); /* plant:withdraw-since */
        if (!held && !carried.length) break;
        const offs = [];
        for (const x of carried) offs.push(await carriedOff(c, mine.licence, mine.person, x));
        const first = offs.flatMap(x => x.first), off = offs.flatMap(x => x.stmts);
        for (const x of carried) off.push(...await invitesSpent(c, mine.licence, person, x.lead, x.team, until));
        const byOrg = !!(await c.db.prepare("SELECT 1 AS k FROM seats s JOIN licences l ON l.id = s.licence WHERE s.person = ?2 "
          + "AND s.licence = ?1 AND l.org_desks = 1 AND EXISTS (SELECT 1 FROM admits a WHERE a.licence = ?1 AND a.provider = s.provider AND a.org = s.org "
          + "AND a.org <> ?3 || ?2) AND NOT EXISTS (SELECT 1 FROM persons g WHERE g.person = ?2 AND g.guest = 1)").bind(mine.licence, person, PERSON).first()); /* plant:withdraw-org */
        /* A lead's withdrawal ends its own admission where another standing lead's holds the person too, or any made since the removal, its own included. What
           a change of leader carried is no such one, each named by its leader and team (?5), as it is ended here itself. */
        const NOT_CARRIED = a => " AND NOT EXISTS (SELECT 1 FROM json_each(?5) j WHERE json_extract(j.value, '$[0]') = " + a + ".lead AND json_extract(j.value, '$[1]') IS " + a + ".team)"; /* plant:withdraw-not-carried */
        const SINCE = "SELECT 1 AS k FROM admitted_by m WHERE m.licence = ?1 AND m.person = ?2 AND m.lead = ?3 AND (m.placed_at > ?4 OR m.put_at > ?4)" + NOT_CARRIED("m");
        const OTHER = "SELECT 1 AS k FROM admitted_by a WHERE a.licence = ?1 AND a.person = ?2 AND a.lead <> ?3" + NOT_CARRIED("a") + " AND (a.placed_at > ?4 OR a.put_at > ?4 "
          + "OR (EXISTS (SELECT 1 FROM seats s WHERE s.person = a.lead AND s.licence = a.licence AND s.proved_at > 0) "
          + "AND (a.lead = (SELECT owner FROM licences WHERE id = ?1) OR EXISTS (SELECT 1 FROM lead_names n WHERE n.licence = ?1 AND n.person = a.lead))))";
        const other = carried.some(x => x.own) || await c.db.prepare(OTHER + " UNION ALL " + SINCE).bind(mine.licence, person, mine.person, until, away).first(); /* plant:withdraw-other */
        if (other) {
          try { await c.db.batch(first.concat(off, [c.db.prepare("DELETE FROM admitted_by WHERE licence = ?1 AND person = ?2 AND lead = ?3 AND placed_at <= ?4 AND put_at <= ?4").bind(mine.licence, person, mine.person, until)])); }
          catch (e) { if (!changedSince(e)) throw e; return slowDown(); }
          break;
        }
        /* Every desk key of the seat this frees goes to freed_desks at the instant of the act, or past its last seating (FREED_AT), as seat/free
           writes it (a lead's own act). */
        const frees = byOrg ? [] : [
          c.db.prepare("INSERT INTO freed_desks (licence, desk_key, at, until) SELECT licence, desk_key, " + FREED_AT("?3") /* plant:withdraw-freed-at */ + ", " + deskFreedUntil(FREED_AT("?3")) + " FROM desk_keys WHERE person = ?1 AND licence = ?2 AND " + NOBODY_ELSE_ON_KEY + " " /* plant:withdraw-shared */
            + "ON CONFLICT (licence, desk_key) DO UPDATE SET at = excluded.at, " + FREED_UNTIL_MERGED).bind(person, mine.licence, c.now), /* plant:withdraw-freed */
          ...freedLeft(c.db, person, mine.licence, c.now), /* plant:withdraw-left */
          c.db.prepare("UPDATE seats SET seen_at = 0, proved_at = 0 WHERE person = ?1 AND licence = ?2").bind(person, mine.licence), /* plant:withdraw-seat */
          c.db.prepare("UPDATE desk_keys SET seen_at = 0 WHERE person = ?1 AND licence = ?2").bind(person, mine.licence), /* plant:withdraw-desks */
          statementOf(c.db, stayGone(person, mine.licence)),
        ];
        /* Put on a team between the reads above and here, they are left, and it is asked again. */
        try { await c.db.batch([
          ...first,
          c.db.prepare("SELECT json(CASE WHEN EXISTS (" + OTHER + ") OR EXISTS (" + SINCE + ") THEN 'placed meanwhile' ELSE '0' END) AS ok")
            .bind(mine.licence, person, mine.person, until, away),
          ...off,
          c.db.prepare("DELETE FROM admits WHERE licence = ?1 AND provider = ?2 AND org = ?3").bind(mine.licence, r.provider, r.org), /* plant:withdraw-row */
        ].concat(frees, [
          c.db.prepare("DELETE FROM admitted_by WHERE licence = ?1 AND person = ?2").bind(mine.licence, person),
        ], byOrg ? [] : [removalStamp(c.db, mine.licence, person, c.now)]) /* plant:removal-withdraw */
          .concat(byOrg ? [] : [freedLeadKeys(c.db, person, mine.licence, c.now, "1", []), removedLead(c.db, person, mine.licence, c.now, "1", []), /* plant:withdraw-removed */
            endedLeadKeys(c.db, person, mine.licence, c.now, "1", []), /* plant:withdraw-ends-keys */
            ...leftOver(c.db, person, mine.licence, c.now)])); /* plant:withdraw-no-seat-wait */
        } catch (e) { if (!changedSince(e)) throw e; return slowDown(); }
        break;
      }
      await invitesSpentBy(c, mine.licence, mine.person, b.person, undefined, until);
      await leftNoMore(c, mine.licence, b.person);
      return answer(200, { ok: true });
    },

    /* THE LEAD'S LIST OF PEOPLE (decision 20 (c); the Team screen), asked by the leads person/admit admits for: the people
       whose desk signed in within LIST_DAYS from an organisation the licence admits, newest first, at most LIST_MAX, each by code,
       the pseudonym a certificate on this licence names, and the day. Nothing from the provider. A personal account is never
       here (no organisation is kept for it), nor a desk signed out. Anyone else is answered as a key with no seat. */
    async "person/list"(c) {
      const b = c.body;
      if (!exactly(b, ["lead", "t", "sig"], ["page"]) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))
          || (b.page !== undefined && (typeof b.page === "string" ? b.page !== "" && !CURSOR_RE.test(b.page) : !Number.isSafeInteger(b.page) || b.page < 1 || b.page > LIST_PAGES))) return malformed();
      const paged = typeof b.page === "string";
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.personListBytes({ lead: b.lead, t: b.t, page: b.page })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead, paged && b.page !== "" ? "page" : undefined)) return slowDown();
      if (await managedKey(c.db, b.lead)) { /* plant:managed-list */
        const lead = await managedLead(c.db, b.lead, c.now);
        return lead ? memberList(c, lead, b) : managed();
      }
      const mine = await leaderOrAdmin(c, b.lead);
      if (!mine) return gateRefused(c);
      const place = paged ? await listPlace(c.cfg, mine.licence, b.page) : null;
      if (paged && !place) return malformed();
      /* What the first page alone says: everything that is not a row of the three lists. */
      const first = !paged || b.page === "";
      const { rows, own, cut, ownTeams, STANDING, more: morePeople } = await listRows(c, mine, b, paged ? { after: place.people, n: LIST_ROWS } : null);
      const people = [];
      for (const r of rows.results) people.push({ person: await personOutOf(c.cfg, mine.licence, r.person), signedIn: dayOf(r.at),
        added: listAdded(r) }); /* plant:list-no-code */
      rows.results.forEach((r, i) => { const team = typeof r.team === "string" && ownTeams.has(r.team) ? r.team : null; /* plant:list-team-own */
        people[i].team = team;
        if (team !== null) Object.assign(people[i], { seated: r.seated === 1, placed: r.placed }); });
      rows.results.forEach((r, i) => { const on = people[i].added === true;
        Object.assign(people[i], { name: on ? r.name : null, address: on ? r.address : null }, on ? pictureSaid(r.picture) : {}); }); /* plant:picture-list-added */
      /* Count of same-organisation colleagues who signed in within LIST_DAYS and have not joined (org_desks = 0, not admitted by name or standing lead). */
      const njRow = !first ? null : await c.db.prepare("SELECT COUNT(DISTINCT d.person) AS n FROM person_desks d JOIN persons p ON p.person = d.person JOIN licences l ON l.id = ?1 "
        + "WHERE l.org_desks = 0 AND d.signed_at > ?2 " /* plant:list-not-joined */
        + "AND d.org IN (SELECT org FROM admits WHERE licence = ?1 AND provider = p.provider AND substr(org, 1, ?3) <> ?4 AND org <> ?5) "
        + "AND NOT EXISTS (SELECT 1 FROM admits WHERE licence = ?1 AND provider = p.provider AND org = ?4 || d.person) "
        + "AND NOT EXISTS (SELECT 1 FROM admitted_by x WHERE x.licence = ?1 AND x.person = d.person AND " + STANDING + ")")
        .bind(mine.licence, c.now - LIST_DAYS * DAY, PERSON.length, PERSON, PERSONAL).first();
      const notJoined = Number(njRow && njRow.n) || 0;
      /* THE ONE ACT: the open asks naming this lead, or every open ask for the owner, each with the name and address kept of its person (shown
         because their own press sent them, the design's 2.2), where it came from, the team and when it ends; and the open
         invitations this lead made, or every one for the owner, each address with its team and end. */
      const askRead = await listAsks(c, mine, own, cut, paged ? { after: place.asks, n: LIST_ROWS } : null);
      const askPage = paged ? pageOf(askRead, "id", LIST_ROWS) : null, askRows = paged ? askPage.rows : askRead;
      const asks = [];
      /* WHAT THE PROVIDER SAYS OF THE PERSON BESIDE EVERY ASK (board 1017's rule 1: the person is confirmed "shown with what the provider says of
         them (name, provider, account kind)"): their name, the address their own sign-in gave, whether their provider vouched it, the provider,
         and the account kind ("work" for an organisation's account, "personal" for one that is its own organisation). An unconfirmed ask is
         one the person pressed on an invitation the safeguard could not take, so it carries the name as any ask does: their press sent it (the
         design's 2.2; the test architect's hold 6 held while a sign-in wrote such an ask with no press, which none does now). */
      /* HOW MANY CLAIM ONE INVITATION (board 1017, the word: "a count of the people who have claimed each naming and each
         invitation"): an unconfirmed ask is a claim on the invitation to the address its person's sign-in gave; claimants counts the open
         unconfirmed asks on this licence whose person gives the same address (keyed as the invitation keeps it), and each invitation below says
         how many claim it. Read from every open unconfirmed ask on the licence, whichever lead it names. */
      const claimRows = await c.db.prepare("SELECT p.address AS address FROM asks a JOIN persons p ON p.person = a.person WHERE a.licence = ?1 AND a.state = 'open' AND a.at > ?2 "
        + "AND a.source = 'unconfirmed'").bind(mine.licence, cut).all();
      const claims = new Map();
      for (const r of claimRows.results) { const k = await addressKeyed(c.cfg, r.address); if (k) claims.set(k, (claims.get(k) || 0) + 1); } /* plant:claims-count */
      for (const r of askRows) asks.push(Object.assign(await askSaid(c, mine.licence, r), r.source === "unconfirmed" ? { claimants: claims.get(await addressKeyed(c.cfg, r.address)) || 1 } : {})); /* plant:ask-claimants */
      /* The invitations by their handle (handleOf), never an address: a Studio keeps what it typed beside the handle `invite` answered. */
      /* The asker's own asks and invitations first, so another lead's volume never pushes them past LIST_MAX (the sign-in and seats review,
         finding 8): a Studio prunes its own address book to what this list names. */
      /* One row an address (INVITE_SHOWN), since a handle stands for the address: an administrator's own hides another leader's. */
      const inv = await c.db.prepare("SELECT address, team, at, person, lead, mail, mail_at, declined_at FROM (SELECT v.*, ROW_NUMBER() OVER (PARTITION BY v.address ORDER BY " + INVITE_SHOWN("v", "?3") + ") AS nth FROM invites v "
        + "WHERE v.licence = ?1 AND v.at > ?2 AND (v.lead = ?3 OR ?4 = 1)" + (paged ? " AND v.address > ?6" : "") + ") WHERE nth = 1 ORDER BY " + (paged ? "address" : "(lead = ?3) DESC, at DESC, address") + " LIMIT ?5") /* plant:list-one-invite */
        .bind(mine.licence, c.now - INVITE_MS, mine.person, own, paged ? LIST_ROWS + 1 : LIST_MAX, ...(paged ? [place.invites] : [])).all();
      const invPage = paged ? pageOf(inv.results, "address", LIST_ROWS) : null;
      if (paged) inv.results = invPage.rows;
      for (const r of inv.results) r.handle = await handleOf(c.cfg, "desk", mine.licence, r.address); /* plant:list-handle */
      for (const r of inv.results) r.claimed = claims.get(r.address) || 0; /* plant:invite-claimed */
      const elsewhere = await elsewhereOf(c, mine.licence, inv.results.filter(r => r.lead === mine.person && !r.declined_at));
      /* A reduction known ahead, and who stays under it (the future cap, not today's). stays is on every row only then. A desk that
         holds no seat because this licence is full is marked waiting, reduction or not; a seated desk is not, and the field is absent
         otherwise. Neither mark adds a row. */
      const red = await comingReduction(c.db, mine.licence, c.now);
      const staysKept = [];
      if (red) {
        const stayRows = await c.db.prepare(stayingPersons("?1", "?2", "?3", "?4")).bind(mine.licence, c.now, c.now - PROOF_MS, red.atMs).all();
        const staySet = new Set(stayRows.results.map(r => r.person));
        people.forEach((p, i) => { p.stays = staySet.has(rows.results[i].person); }); /* plant:seat-stay-list-default */
        const listedIds = new Set(rows.results.map(r => r.person));
        const keptRows = !first ? { results: [] } : await c.db.prepare(
          "SELECT st.person FROM seat_stays st JOIN seats s ON s.licence = st.licence AND s.person = st.person "
          + "WHERE st.licence = ?1 ORDER BY st.at ASC"
        ).bind(mine.licence).all();
        for (const r of keptRows.results) {
          if (!listedIds.has(r.person)) staysKept.push(await personOutOf(c.cfg, mine.licence, r.person)); /* plant:seat-stay-list-kept */
        }
      }
      const fullRow = await c.db.prepare("SELECT " + inForceCol("seats", "id", "?2") + " AS room, (SELECT COUNT(*) FROM seats s JOIN licences l "
        + "ON l.id = s.licence WHERE s.licence = licences.id AND s.seen_at > ?2 - l.grace_days * ?3 AND s.proved_at > ?4) AS seated "
        + "FROM licences WHERE id = ?1").bind(mine.licence, c.now, DAY, c.now - PROOF_MS).first();
      if (fullRow && fullRow.seated >= fullRow.room) { /* plant:seat-stay-list-full */
        const waitRows = await c.db.prepare("SELECT DISTINCT d.person AS person FROM person_desks d WHERE d.signed_at > ?2 "
          + "AND NOT EXISTS (SELECT 1 FROM seats s WHERE s.person = d.person AND s.licence = ?1 "
          + "AND ((s.seen_at > ?3 - (SELECT grace_days FROM licences WHERE id = ?1) * ?4 AND s.proved_at > ?5) OR s.proved_at = 0)) " /* plant:seat-stay-list-seated */
          + "AND NOT EXISTS (SELECT 1 FROM seats o WHERE o.person = d.person AND o.licence <> ?1 AND o.seen_at > 0 AND o.proved_at > 0)"
          + (paged ? " AND d.person IN (SELECT value FROM json_each(?6))" : ""))
          .bind(mine.licence, c.now - LIST_DAYS * DAY, c.now, DAY, c.now - PROOF_MS, ...(paged ? [JSON.stringify(rows.results.map(r => r.person))] : [])).all();
        const waitingIds = new Set(waitRows.results.map(r => r.person));
        people.forEach((p, i) => { if (waitingIds.has(rows.results[i].person)) p.waiting = true; }); /* plant:seat-stay-list-waiting */
      }
      const listed = { ok: true, people, asks, invites: inv.results.map(r => Object.assign({ invite: r.handle, team: r.team, until: r.at + INVITE_MS, claimed: r.claimed },
        mailSaid(r, c.now), declinedSaid(r), elsewhere.has(r) ? { elsewhere: true } : {})), notJoined };
      if (paged) Object.assign(listed, await listNext(c.cfg, mine.licence, [{ more: morePeople, last: lastOf({ rows: rows.results }, "person") },
        { more: askPage.more, last: lastOf(askPage, "id") }, { more: invPage.more, last: lastOf(invPage, "address") }]));
      if (!first) return answer(200, listed);
      Object.assign(listed, await mailingSaid(c, mine.person));
      const moves = await movesListed(c, mine, b.lead);
      if (moves.length) listed.moves = moves; /* plant:list-moves */
      Object.assign(listed, await ordersListed(c, mine));
      const ended = await movesEnded(c, mine);
      if (ended.length) listed.movesEnded = ended; /* plant:list-ended-field */
      /* WHO LEFT FOR A LICENCE OF THEIR OWN (departures): for the owner or an administrator every such seat off this licence, for a leader those
         of persons tied to them (team_ties), each by the pseudonym here, the team the asker's admission named, why and when, as leftOf bounds them. */
      const leftRows = (await c.db.prepare("SELECT d.person AS person, d.why AS why, d.at AS at, (SELECT x.team FROM admitted_by x WHERE x.licence = d.licence "
        + "AND x.person = d.person AND x.lead = ?2) AS team FROM departures d WHERE d.why = 'own-licence' AND d.licence = ?1 AND d.at > ?3 " /* plant:list-left-window */
        + "AND (?4 = 1 OR EXISTS (SELECT 1 FROM team_ties t WHERE t.licence = d.licence AND t.person = d.person AND t.lead = ?2)) " /* plant:list-left-tied */
        + "AND NOT EXISTS (SELECT 1 FROM seats s WHERE s.person = d.person AND s.licence = d.licence) ORDER BY d.at DESC, d.person LIMIT ?5") /* plant:list-left-back */
        .bind(mine.licence, mine.person, c.now - LEFT_SHOWN_DAYS * DAY, own, LIST_MAX).all()).results; /* plant:list-left */
      if (leftRows.length) listed.left = await Promise.all(leftRows.map(async r => ({ person: await personOutOf(c.cfg, mine.licence, r.person), team: r.team, why: r.why, at: r.at })));
      /* WHO THE TRIAL'S PEOPLE WERE THAT THIS LICENCE HAD NO SEAT FOR (departures 'no-seat', attach.mjs step 5): for the owner or an
         administrator, each by the pseudonym here and the name the service keeps, while they hold no seat here, within LEFT_SHOWN_DAYS. */
      const shortRows = own ? (await c.db.prepare("SELECT d.person AS person, d.at AS at, p.name AS name, (SELECT x.team FROM admitted_by x WHERE x.licence = d.to_licence "
        + "AND x.person = d.person AND x.team IS NOT NULL ORDER BY x.lead LIMIT 1) AS team FROM departures d LEFT JOIN persons p ON p.person = d.person "
        + "WHERE d.why = 'no-seat' AND d.to_licence = ?1 AND d.at > ?2 AND NOT EXISTS (SELECT 1 FROM seats s WHERE s.person = d.person AND s.licence = d.to_licence) "
        + "ORDER BY d.at, d.person LIMIT ?3").bind(mine.licence, c.now - LEFT_SHOWN_DAYS * DAY, LIST_MAX).all()).results : []; /* plant:list-no-seat */
      if (shortRows.length) listed.left = (listed.left || []).concat(await Promise.all(shortRows.map(async r => ({ person: await personOutOf(c.cfg, mine.licence, r.person),
        team: r.team, why: "no-seat", name: typeof r.name === "string" ? r.name : null, at: r.at }))));
      if (red) {
        listed.reduction = { at: red.at, seats: red.seats, seated: red.seated };
        if (staysKept.length) listed.staysKept = staysKept;
      }
      return answer(200, listed);
    },

    /* A PERSON'S OWN PICTURE, sent by their program, or taken off ("" for none): from a desk the account signed in on it last, from a Studio
       the person its key is bound through by a proof that stands. Kept only while a name or an address is kept of them and no newer look's is
       held; `kept` says whether it was, and either answer settles that picture until the next sign-in. Never decoded: pictureShape judges its markers. */
    async "person/picture"(c) {
      const b = c.body;
      if (!exactly(b, ["from", "key", "picture", "at", "t", "sig"]) || (b.from !== "desk" && b.from !== "studio") || !HEX64.test(String(b.key))
          || typeof b.picture !== "string" || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      /* When the provider was looked at: never after the request's own time, so no picture can shut out the ones that follow. */
      if (!isT(b.at) || b.at > b.t) return malformed(); /* plant:picture-time */
      const bytes = b.picture === "" ? null : base64Bytes(b.picture);
      if (b.picture !== "" && (!bytes || !Q.pictureShape(bytes))) return malformed(); /* plant:picture-judged */
      const hash = bytes ? await Q.sha256Hex(bytes) : "-";
      const no = await signedOk(c.db, c.cfg, Q.personPictureBytes({ from: b.from, hash, key: b.key, at: b.at, t: b.t }), b.key, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.key)) return slowDown();
      /* A desk speaks for the person last signed in on its key and not signed out: within thirty days of that sign-in, a seat or none, and
         after them while their seat is proved, a quiet renewal moving no sign-in's time. */
      const P = b.from === "desk" ? await c.db.prepare("SELECT d.person AS person FROM (SELECT person, signed_at FROM person_desks WHERE desk_key = ?1 AND signed_at > 0 AND out_at < signed_at " /* plant:picture-desk-signed */
        + "ORDER BY signed_at DESC LIMIT 1) d WHERE d.signed_at > ?2 " /* plant:picture-desk-last */
        + "OR EXISTS (SELECT 1 FROM seats s WHERE s.person = d.person AND s.proved_at > ?2)").bind(b.key, c.now - PROOF_MS).first() /* plant:picture-desk-proved */
        : (await provedKey(c.db, b.key, c.now)) || (await proofKey(c.db, b.key, c.now));
      if (!P) return signinAgain(); /* plant:picture-bound */
      /* A look older than the one kept, and a person nothing is kept of, change nothing: `kept` false, which settles it for the sender. */
      const set = await c.db.prepare("UPDATE persons SET picture = ?2, picture_hash = ?3, picture_at = ?4 WHERE person = ?1 AND (name IS NOT NULL OR address IS NOT NULL) " /* plant:picture-named */
        + "AND (picture_at IS NULL OR picture_at <= ?4)").bind(P.person, bytes ? b.picture : null, bytes ? hash : null, b.at).run(); /* plant:picture-newest */
      return answer(200, { ok: true, kept: set.meta.changes === 1 });
    },

    /* THE PICTURES OF THE PEOPLE A LIST SHOWS, asked by pseudonym for those whose picture the asker's Studio does not hold, and answered only
       for those whose name the same asker's list shows now ("team", person/list; "org", org/people), judged by the same gate and the same
       reading as the list. Nothing is served by a hash. Anyone else, anyone with no picture and a pseudonym of nobody are left out alike. */
    async "person/pictures"(c) {
      const b = c.body;
      if (!exactly(b, ["view", "people", "lead", "t", "sig"]) || (b.view !== "team" && b.view !== "org") || !Array.isArray(b.people) || b.people.length < 1
          || b.people.length > PICTURES_MAX || !b.people.every(p => typeof p === "string" && HEX64.test(p)) || !HEX64.test(String(b.lead)) || !isT(b.t)
          || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.personPicturesBytes({ view: b.view, people: b.people, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const shown = b.view === "org" ? await orgPictured(c, b.lead) : await teamPictured(c, b);
      if (shown.no) return shown.no;
      const wanted = new Set(b.people), asked = new Map();
      for (const person of shown.people) { /* a pseudonym is a hash made per person: no more are made once everyone asked is found */
        if (asked.size === wanted.size) break;
        const out = await personOutOf(c.cfg, shown.licence, person);
        if (wanted.has(out)) asked.set(person, out); /* plant:picture-shown */
      }
      const rows = asked.size ? (await c.db.prepare("SELECT person, picture, picture_hash AS hash FROM persons WHERE picture IS NOT NULL "
        + "AND person IN (SELECT value FROM json_each(?1))").bind(JSON.stringify([...asked.keys()])).all()).results : [];
      return answer(200, { ok: true, pictures: rows.map(r => ({ person: asked.get(r.person), hash: r.hash, picture: r.picture })) });
    },

    /* A LEAD SETS ITS DOORS (the door-finding): a key leadOf admits sets, in one batch, the doors on its licence the list it signed names
       and closes those `closed` names, each row stamped with the set's t. A DOOR THE SET NAMES IN NEITHER STANDS: one key is on several
       computers of its person, none of which need know the teams of another. Another lead's rows on the licence are never touched, so one
       lead can neither take nor close another's door. The list's lead key id is the signer's canonical one or the set is malformed (the test
       architect's read: an id is never a claim). Of two sets that SET one team's door the later signed stands, whichever lands first, as
       does a later set over an older close, and the others it names are not touched by that. A close leaves no row to compare with, so an older
       set landing after a later close opens that door again. A set that only closes is taken also from a key bound by sign-in whose seat lapsed or was
       freed, as the relay lets a lapsed team close its door, on a licence not refunded, as every other act of a lead. A signed set that
       names no door, to set or to close, is answered and changes nothing. A set that only closes turns no computer to its key, and
       releases none, for it may be the key in place, just taken up; one that says it is a former key's (FORMER_ACTS) releases that key here once neither
       a door nor a computer stands under it. The doors closed go first, so each frees its place among the DOORS_PER_LEAD one key may hold.
       THE TEAM'S RECORD (teams) is written first, and a door only under it: a door whose team or relay team is recorded for another is passed
       over by itself, the rest of the set written, and named in the answer (`passed`: the team and why, "held" for another's, "ended" for a
       team that has ended, "moving" for one a whole order took, "full" for one past the DOORS_PER_LEAD or under a key past the team's LEAD_KEYS, "later" for one to close that a
       later set set again).
       Anyone else is answered as a key with no seat. */
    async "door/set"(c) {
      const b = c.body;
      if (!exactly(b, ["lead", "t", "doors", "sig"], ["closed"]) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))
          || !doorsShape(b.doors, await Q.leadKeyId(b.lead), onTestService(c.env)) || !closedShape(b.closed, b.doors)) return malformed();
      if (c.own && !b.doors.length) c.own.stays = true;
      const no = await signedOk(c.db, c.cfg, Q.doorSetBytes({ lead: b.lead, t: b.t, doors: b.doors, closed: b.closed }), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (!b.doors.length && !b.closed) return answer(200, { ok: true, doors: 0 }); /* plant:door-names-none */
      const mine = b.doors.length ? await leadOf(c.db, b.lead, c.now)
        : await c.db.prepare("SELECT b.licence AS licence FROM bindings b JOIN licences l ON l.id = b.licence WHERE b.lead = ?1 "
          + "AND b.person IS NOT NULL AND l.refunded = 0").bind(b.lead).first(); /* plant:door-clear */
      if (!mine) return noSeatHere(); /* plant:door-lead */
      const closed = b.closed || [];
      const STANDS = "AND NOT EXISTS (SELECT 1 FROM teams WHERE team = ?4 AND ended_at > 0) " /* plant:door-set-ended */
        + "AND NOT EXISTS (SELECT 1 FROM move_orders WHERE licence = ?1 AND team = ?4 AND whole = 1) "; /* plant:door-set-moving */
      /* Two computers of one key together never hold more than one may: each door new to the key is counted as it is written. */
      const ROOM = "AND (EXISTS (SELECT 1 FROM doors WHERE licence = ?1 AND lead = ?2 AND team = ?4) OR (SELECT COUNT(*) FROM doors WHERE licence = ?1 AND lead = ?2) < "
        + DOORS_PER_LEAD + ") "; /* plant:door-room */
      /* A team's relay may be led by any key it was set under, so each is kept, and a door is set under none that is not. */
      const KEPT = (rt, lead) => "AND (EXISTS (SELECT 1 FROM team_leads WHERE rt = " + rt + " AND lead = " + lead + " AND at > 0) OR (SELECT COUNT(*) FROM team_leads WHERE rt = " + rt + " AND at > 0) < "
        + LEAD_KEYS + ") "; /* plant:team-leads-bound */
      const set = await c.db.batch([c.db.prepare("DELETE FROM doors WHERE licence = ?1 AND lead = ?2 AND at <= ?3 AND team IN (SELECT value FROM json_each(?4))") /* plant:door-closed */
        .bind(mine.licence, b.lead, b.t, JSON.stringify(closed))]
        .concat(b.doors.map(d => c.db.prepare("INSERT INTO teams (team, rt, url, person, licence, at) SELECT ?4, ?5, ?6, ?7, ?1, ?8 WHERE 1 " + STANDS + KEPT("?5", "?2")
        + "AND NOT EXISTS (SELECT 1 FROM teams o WHERE o.rt = ?5 AND o.team <> ?4) " /* plant:team-rt-one */
        + "ON CONFLICT (team) DO UPDATE SET url = excluded.url, licence = " + TEAM_LICENCE + " WHERE teams.ended_at = 0 AND teams.rt = excluded.rt "
        + "AND teams.person = excluded.person") /* plant:team-first-record */
        .bind(mine.licence, b.lead, b.t, d.team, d.rt, d.url, mine.person, c.now)))
        .concat(b.doors.map(d => c.db.prepare("INSERT INTO team_leads (rt, lead, at) SELECT ?1, ?2, ?3 WHERE EXISTS (SELECT 1 FROM teams WHERE team = ?4 AND rt = ?1 AND person = ?5 AND ended_at = 0) "
          + KEPT("?1", "?2") + "ON CONFLICT (rt, lead) DO UPDATE SET at = excluded.at").bind(d.rt, b.lead, c.now, d.team, mine.person)))
        .concat(b.doors.map(d => c.db.prepare("INSERT INTO doors (licence, lead, team, rt, url, key_id, box, at) "
        + "SELECT ?1, ?2, ?4, ?5, ?6, ?7, ?8, ?3 WHERE 1 " + STANDS + ROOM
        + "AND EXISTS (SELECT 1 FROM teams WHERE team = ?4 AND rt = ?5 AND person = ?9 AND ended_at = 0) " /* plant:door-recorded */
        + "AND EXISTS (SELECT 1 FROM team_leads WHERE rt = ?5 AND lead = ?2) " /* plant:door-key-kept */
        + "ON CONFLICT (licence, lead, team) DO UPDATE SET rt = excluded.rt, url = excluded.url, key_id = excluded.key_id, box = excluded.box, "
        + "at = excluded.at, label = NULL WHERE excluded.at >= doors.at") /* plant:door-label */
        .bind(mine.licence, b.lead, b.t, d.team, d.rt, d.url, d.keyId, d.box, mine.person)))
        .concat([c.db.prepare("SELECT team, why FROM (SELECT j.team AS team, CASE "
          + "WHEN EXISTS (SELECT 1 FROM teams t WHERE t.team = j.team AND t.ended_at > 0 AND (t.person IS NULL OR t.person = ?4)) THEN 'ended' "
          + "WHEN EXISTS (SELECT 1 FROM teams t WHERE (t.team = j.team AND (t.person IS NOT ?4 OR t.rt <> j.rt)) OR (t.rt = j.rt AND t.team <> j.team)) THEN 'held' "
          + "WHEN EXISTS (SELECT 1 FROM move_orders o WHERE o.licence = ?1 AND o.team = j.team AND o.whole = 1) THEN 'moving' ELSE 'full' END AS why "
          + "FROM (SELECT json_extract(value, '$.team') AS team, json_extract(value, '$.rt') AS rt FROM json_each(?5)) j "
          + "WHERE NOT EXISTS (SELECT 1 FROM doors d WHERE d.licence = ?1 AND d.lead = ?2 AND d.team = j.team AND d.at >= ?3) "
          + "UNION ALL SELECT d.team, 'later' FROM doors d WHERE d.licence = ?1 AND d.lead = ?2 AND d.team IN (SELECT value FROM json_each(?6))) ORDER BY team")
          .bind(mine.licence, b.lead, b.t, mine.person || null, JSON.stringify(b.doors.map(d => ({ team: d.team, rt: d.rt }))), JSON.stringify(closed))])); /* plant:door-passed */
      if (c.own && c.own.turns && c.own.stays && c.own.former) await leadGone(c.db, c.own.row.person, b.lead, c.now);
      const passed = set[set.length - 1].results;
      return answer(200, Object.assign({ ok: true, doors: b.doors.length - passed.filter(r => r.why !== "later").length }, passed.length ? { passed: passed.map(r => ({ team: r.team, why: r.why })) } : {}));
    },

    /* THE LIST OF SEATS (one kind of seat): for a key leadOf admits, every seat on its licence held now (proved, not freed) or freed, with
       the person's pseudonym on the licence, the days it was last seen and proved (a freed seat's null), which is the asker's own, which is the
       owner's, and `leader`, whether its person holds the team leader role (the owner from the start). The owner or an administrator also
       learns each seat's code, name and address and each person's team size, every one of them a person lead/make may make a leader; a team
       leader learns the leaders and the co-administrators alone, each co-administrator marked, and their own team's size. `counts` is the
       licence's seats in use and in force. Anyone else is answered as a key with no seat. With `q`, the owner or an administrator alone is answered the seats held now whose person's name has a
       word, or whose address, beginning with q (case and diacritics folded, from FIND_MIN characters), at most FIND_MAX and whether there are
       more: a read bounded whatever the licence's size, never the whole list. With `page`, the same list a page at a time (seatPage); a
       request without it is answered whole, as before. */
    async "seat/list"(c) {
      const b = c.body, finding = b.q !== undefined, paging = b.page !== undefined;
      if (!exactly(b, finding ? ["q", "lead", "t", "sig"] : paging ? ["lead", "page", "t", "sig"] : ["lead", "t", "sig"]) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))
          || (paging && (typeof b.page !== "string" || (b.page !== "" && !CURSOR_RE.test(b.page))))
          || (finding && (typeof b.q !== "string" || b.q.length > FIND_QUERY_MAX || /[\x00-\x1f\x7f]/.test(b.q) || Array.from(foldSearch(b.q) || "").length < FIND_MIN))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, finding ? Q.seatListFindBytes({ q: b.q, lead: b.lead, t: b.t }) : Q.seatListBytes({ lead: b.lead, t: b.t, page: b.page })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead, paging && b.page !== "" ? "page" : undefined)) return slowDown(); /* plant:seat-page-bucket */
      const dir = await directoryOf(c, b.lead); /* plant:dir-seat-list */
      if (!dir && await managedKey(c.db, b.lead)) return managed(); /* plant:managed-seat-list */
      if (finding) return seatsFound(c, b.lead, foldSearch(b.q), dir);
      const mine = dir || await leaderOrAdmin(c, b.lead, READS);
      if (!mine) return gateRefused(c);
      if (paging) return seatPage(c, b.lead, mine, dir, b.page);
      const row = await c.db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE id = ?1").bind(mine.licence).first();
      const rows = await c.db.prepare("SELECT s.person AS person, s.code AS code, s.seen_at AS seen_at, s.proved_at AS proved_at, p.name AS name, p.address AS address, "
        + leadsOn("s.person", "s.licence") + " AS leader FROM seats s LEFT JOIN persons p ON p.person = s.person WHERE s.licence = ?1 "
        + "ORDER BY s.seated_at, s.code, s.person").bind(mine.licence).all(); /* plant:seat-list-all */
      const teams = await teamSizes(c.db, row, c.now);
      const counts = await seatCounts(c.db, row, c.now);
      if (!dir && !await adminOf(c, b.lead, mine, READS)) { /* plant:list-owner */
        const shown = [];
        /* A co-administrator is marked, so a team leader's Studio refuses its own act on one before anything is sent (MU5). */
        const co = new Set((await c.db.prepare("SELECT person FROM co_admins WHERE licence = ?1 AND became_at IS NOT NULL").bind(mine.licence).all()).results.map(r => r.person));
        for (const r of rows.results.filter(r => r.proved_at > 0 && (r.leader === 1 || co.has(r.person)))) shown.push(Object.assign({ person: await personOutOf(c.cfg, mine.licence, r.person) /* plant:list-colead-person */,
          you: r.person === mine.person, leader: r.leader === 1 }, r.person === row.owner ? { owner: true } : {}, r.person === mine.person ? { team: teams.get(r.person) || 0 } : {}, /* plant:seat-list-colead-nocode */
          co.has(r.person) ? { coadmin: true } : {})); /* plant:seat-list-leader-coadmin */
        return answer(200, { ok: true, seats: shown, counts });
      }
      const seats = [], admin = dir || await adminOf(c, b.lead, mine, READS);
      await c.db.batch(pendingLapse(c.db, c.now, mine.licence));
      /* The day each team leader was made, the owner's own row none. */
      const made = new Map((await c.db.prepare("SELECT person, at FROM lead_names WHERE licence = ?1").bind(mine.licence).all()).results.map(n => [n.person, n.at]));
      for (const r of rows.results) seats.push(await adminSeatRow(c, mine, row, teams, made, r));
      return answer(200, Object.assign({ ok: true, seats, counts }, await seatListExtras(c, mine, admin, row)));
    },

    /* THE NAME SEARCH: the owner or a team leader of a licence (leadOf) finds the people of that licence by a prefix of each word of their name
       (case and diacritics folded), from FIND_MIN characters, at most FIND_MAX, answered by code and name alone. Of an ordinary licence,
       the people seated on it or admitted to it; of one whose seats follow Entra, its directory as the service knows it, the people of the
       organisations it admits. Nobody outside the licence is ever answered, and a member who leads nothing is refused as a key with no seat.
       The directory's administrator, who holds no seat, searches through the gate's directory arm: their tokens, judged as adminByToken
       judges them, name the licence. */
    async "person/search"(c) {
      const b = c.body, qStr = typeof b.q === "string" ? b.q : null, rawQ = qStr === null ? "" : qStr.trim(), byToken = b.idToken !== undefined;
      if (!(byToken ? exactly(b, ["q", "lead", "t", "sig", "provider", "idToken", "accessToken"], ["seed"]) && typeof b.provider === "string"
            && /^[a-z][a-z0-9-]{1,30}$/.test(b.provider) && typeof b.idToken === "string" && typeof b.accessToken === "string"
            && (b.seed === undefined || HEX64.test(String(b.seed))) : exactly(b, ["q", "lead", "t", "sig"]))
          || qStr === null || qStr.length > FIND_QUERY_MAX || /[\x00-\x1f\x7f]/.test(qStr)
          || Array.from(rawQ).length < FIND_MIN || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      let mine;
      if (byToken) {
        const g = await adminByToken(c, b, Q.personSearchAdminBytes({ q: b.q, lead: b.lead, t: b.t, provider: b.provider,
          tokenHash: await Q.tokenHash(b.idToken), accessHash: await Q.tokenHash(b.accessToken), seed: b.seed })); /* plant:search-admin */
        if (g.no) return g.no;
        mine = g.admin;
      } else {
        const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.personSearchBytes({ q: b.q, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
        if (no) return unsigned(c, no);
        if (await keyOver(c, b.lead)) return slowDown();
        mine = await leaderOrAdmin(c, b.lead); /* plant:search-leads-only */
        if (!mine) return gateRefused(c);
      }
      const words = (foldSearch(rawQ) || "").split(/\s+/).filter(Boolean).slice(0, 6);
      if (!words.length) return answer(200, { ok: true, people: [], more: false });
      const q = params(), L = q(mine.licence);
      const has = w => { const hi = nextPrefix(w); return "EXISTS (SELECT 1 FROM person_terms t WHERE t.person = p.person AND t.term >= " + q(w) + (hi ? " AND t.term < " + q(hi) : "") + ")"; };
      const onLicence = "(p.person IN (SELECT person FROM seats WHERE licence = " + L + " AND proved_at > 0) "
        + "OR p.person IN (SELECT person FROM admitted_by WHERE licence = " + L + ") OR p.person = (SELECT owner FROM licences WHERE id = " + L + ") "
        + "OR ((SELECT seat_source FROM licences WHERE id = " + L + ") = 'entra' AND EXISTS (SELECT 1 FROM person_terms d WHERE d.person = p.person "
        + "AND d.org IN (SELECT org FROM admits WHERE licence = " + L + "))))"; /* plant:search-on-licence */
      const rows = (await c.db.prepare("SELECT p.code AS code, p.name AS name FROM persons p WHERE p.code IS NOT NULL AND p.name IS NOT NULL AND "
        + onLicence + " AND " + words.map(has).join(" AND ") + " ORDER BY p.signed_at DESC, p.person LIMIT 200").bind(...q.values).all()).results;
      /* A term may come of the address; the name itself must hold each word as a prefix of one of its words. */
      const named = rows.filter(r => { const nw = (foldSearch(r.name) || "").split(/[\s.,@_\-\/'’()]+/); return words.every(w => nw.some(x => x.startsWith(w))); }); /* plant:search-by-name */
      return answer(200, { ok: true, people: named.slice(0, FIND_MAX).map(r => ({ code: r.code, name: r.name })), more: named.length > FIND_MAX });
    },

    /* THE ORGANISATION'S TEAMS (the Administration tab), for the owner, a co-administrator or the directory's administrator (orgGate): the
       teams orgTeamsOf reads, ORG_PAGE a page by team id, each with its name, its team leader by pseudonym where they lead now (leadsOn, as
       Change team leader takes one), the day it was recorded, how many people are on it (ORG_ON), and a change of team leader it waits on or,
       within ORG_LAPSED_DAYS and with none waiting, the one that lapsed; and how many people orders wait on it (ORDER_SHOWN), since when, and when
       the oldest lapsed. Members are org/people's. The first page also carries the frame:
       how the asker was admitted, themselves and the owner by pseudonym, the seats counted, the days a seat counts unconfirmed, the team
       leaders, and what seat/list's first page adds for an administrator; the directory's administrator is given none of those. */
    async "org/teams"(c) {
      const g = await orgGate(c, Q.orgTeamsBytes);
      if (g.no) return g.no;
      const admin = g.admin, L = admin.licence;
      const row = await c.db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE id = ?1").bind(L).first();
      const T = await orgTeamsOf(c, L, row.seat_source === "entra");
      const rest = T.all.sort((x, y) => (x.team < y.team ? -1 : x.team > y.team ? 1 : 0)).filter(r => !g.after || r.team > g.after[2]);
      const shown = rest.slice(0, ORG_PAGE);
      const leaders = (await c.db.prepare("SELECT s.person AS person FROM seats s WHERE s.licence = ?1 AND s.proved_at > 0 AND " + leadsOn("s.person", "?1")
        + " ORDER BY s.person").bind(L).all()).results.map(r => r.person), leads = new Set(leaders);
      const sizes = new Map((await c.db.prepare("SELECT team, COUNT(*) AS n FROM (" + ORG_ON(false) + ") GROUP BY team").bind(L, T.loose).all()).results.map(r => [r.team, r.n]));
      const ended = new Map();
      for (const r of (await c.db.prepare("SELECT e.team AS team, e.to_person AS person, e.how AS how, e.at AS at, p.name AS name, "
        + "EXISTS (SELECT 1 FROM admin_acts d WHERE d.licence = ?1 AND d.act = 'team/dismiss' AND d.what = e.id) AS dismissed FROM move_ended e "
        + "LEFT JOIN persons p ON p.person = e.to_person WHERE e.licence = ?1 AND e.whole = 1 AND e.at > ?2 ORDER BY e.at, e.id").bind(L, c.now - ORG_LAPSED_DAYS * DAY).all()).results)
        ended.set(r.team, r);
      const waits = new Map((await c.db.prepare("SELECT r.team AS team, COUNT(*) AS n, MIN(r.at) AS at FROM people_orders r WHERE " + ORDER_SHOWN + " GROUP BY r.team").bind(L).all()).results
        .map(r => [r.team, { n: r.n, at: r.at }]));
      const named = await teamNames(c.db, c.env, shown.map(r => [L, r.team])), outs = new Map();
      const out = async p => { if (!outs.has(p)) outs.set(p, await personOutOf(c.cfg, L, p)); return outs.get(p); };
      const teams = [];
      for (const r of shown) {
        const w = T.waiting.get(r.team), e = !w && ended.get(r.team);
        teams.push(Object.assign({ team: r.team, name: named(L, r.team), lead: r.person !== null && leads.has(r.person) ? await out(r.person) : null,
          since: Number.isSafeInteger(r.since) && r.since > 0 ? r.since : null, size: sizes.get(r.team) || 0 },
          w ? { waiting: { order: w.id, to: await out(w.toPerson), name: typeof w.toName === "string" ? w.toName : null, at: w.at } } : {},
          e && e.how === "lapse" && !e.dismissed ? { lapsed: { to: e.person ? await out(e.person) : null, name: typeof e.name === "string" ? e.name : null, at: e.at } } : {},
          waits.has(r.team) ? { orders: Object.assign(waits.get(r.team), lapsedOf(waits.get(r.team).at, c.now)) } : {}));
      }
      let frame = {};
      if (!g.after) {
        let extras = { orgDesks: row.org_desks === 1, coadmins: [], lapsed: [] };
        if (admin.via !== "directory") {
          await c.db.batch(pendingLapse(c.db, c.now, L));
          extras = await seatListExtras(c, { licence: L, person: admin.person }, admin, row);
        }
        const leaderOuts = [];
        for (const p of leaders) leaderOuts.push(await out(p));
        frame = { as: admin.via, you: await out(admin.person), owner: row.owner ? await out(row.owner) : null, counts: await seatCounts(c.db, row, c.now),
          window: row.seat_source === "entra" ? ENTRA_PROOF_DAYS : PROOF_DAYS, leaders: leaderOuts, orgDesks: extras.orgDesks,
          coadmins: extras.coadmins, lapsed: extras.lapsed, transfer: extras.transfer || null, notes: extras.notes || [], noOwner: extras.noOwner === true };
        frame.statsPeople = row.stats_people === 1; /* plant:stats-org */
        /* The owner's other domains an invitation may be emailed to, for whoever may set them; none is given where the seats follow Entra, or
           on a personal account's licence, which may invite any address. */
        if (admin.via !== "directory" && row.seat_source !== "entra" && !await personalOwner(c, L)) {
          const set = await c.db.prepare("SELECT mail_domains FROM licences WHERE id = ?1").bind(L).first();
          frame.inviteDomains = String((set && set.mail_domains) || "").split(",").filter(d => d && !publicDomain(d));
        }
      }
      return answer(200, Object.assign({ ok: true }, frame, { teams },
        rest.length > ORG_PAGE ? { next: await cursorSeal(c.cfg.hmac, [L, c.route, shown[shown.length - 1].team]) } : {}));
    },

    /* THE ORGANISATION'S PEOPLE (the Administration tab), for the same askers (orgGate): everyone with a seat here, an admission, the owner and
       each co-administrator, but anyone removed from the licence, ORG_PAGE a page by the service's own key, which never changes, so no row
       crosses a page's edge. Each by pseudonym, with the name and address kept, the seat ("held" as seatCounts counts one, "lapsed",
       "released", or "none" here), the day of the last confirmed sign-in, every team org/teams lists that they are on (ORG_ON), and the people orders that wait on them. */
    async "org/people"(c) {
      const g = await orgGate(c, Q.orgPeopleBytes);
      if (g.no) return g.no;
      const L = g.admin.licence;
      const row = await c.db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE id = ?1").bind(L).first();
      const got = (await c.db.prepare(ORG_IDS
        + "SELECT i.person AS person, s.person IS NOT NULL AS here, s.seen_at AS seen_at, s.proved_at AS proved_at, p.name AS name, p.address AS address, p.picture_hash AS picture FROM ids i "
        + "LEFT JOIN seats s ON s.person = i.person AND s.licence = ?1 LEFT JOIN persons p ON p.person = i.person "
        + "WHERE (?2 IS NULL OR i.person > ?2) AND " + ORG_KEPT_IN
        + "ORDER BY i.person LIMIT " + (ORG_PAGE + 1)).bind(L, g.after ? g.after[2] : null).all()).results;
      const rows = got.slice(0, ORG_PAGE);
      const T = await orgTeamsOf(c, L, row.seat_source === "entra"), listed = new Set(T.all.map(r => r.team)), teamsOf = new Map();
      for (const r of (await c.db.prepare(ORG_ON(true) + " ORDER BY 1, 2").bind(L, T.loose, JSON.stringify(rows.map(r => r.person))).all()).results)
        if (listed.has(r.team)) { if (!teamsOf.has(r.person)) teamsOf.set(r.person, []); teamsOf.get(r.person).push(r.team); }
      const orders = new Map();
      for (const r of (await c.db.prepare("SELECT r.person AS person, r.team AS team, r.kind AS kind, r.at AS at, r.other AS other, r.why AS why, r.was IS NULL OR " + LET_IN("r") + " AS fixed FROM people_orders r "
        + "WHERE " + ORDER_SHOWN + " AND r.person IN (SELECT value FROM json_each(?2)) ORDER BY r.kind, r.at, r.id").bind(L, JSON.stringify(rows.map(r => r.person))).all()).results) {
        if (!orders.has(r.person)) orders.set(r.person, []);
        orders.get(r.person).push(Object.assign({ team: r.team, kind: r.kind === "on" ? "joining" : "leaving", at: r.at }, lapsedOf(r.at, c.now), r.other ? { other: r.other } : {},
          r.why ? { why: r.why } : {}, r.fixed === 1 ? { fixed: true } : {}));
      }
      const held = r => r.seen_at > c.now - row.grace_days * DAY && r.proved_at > c.now - windowOf(row);
      const people = [];
      for (const r of rows) people.push({ person: await personOutOf(c.cfg, L, r.person), name: typeof r.name === "string" ? r.name : null,
        address: typeof r.address === "string" ? r.address : null, ...pictureSaid(r.picture),
        seat: r.here !== 1 ? "none" : !(r.proved_at > 0) ? "released" : held(r) ? "held" : "lapsed",
        proved: r.here === 1 && r.proved_at > 0 ? dayOf(r.proved_at) : null, teams: teamsOf.get(r.person) || [], ...(orders.has(r.person) ? { orders: orders.get(r.person) } : {}) });
      return answer(200, Object.assign({ ok: true, people }, got.length > ORG_PAGE ? { next: await cursorSeal(c.cfg.hmac, [L, c.route, rows[rows.length - 1].person]) } : {}));
    },

    /* A CO-ADMINISTRATOR ADDED (the ownership design's rule 4): a key the gate admits, the owner or a co-administrator, names a person seated
       on its licence by the pseudonym seat/list gives, a co-administrator from this act; or an address, kept keyed as an invitation keeps it,
       whose person becomes one at their first Studio sign-in with that address vouched (coadminsBecome). No mail is sent. The owner is
       answered "owner"; one already added is answered as added and writes nothing; a licence whose seats follow Entra is "managed", its
       administrators the directory's; anyone else is answered as a key with no seat. */
    async "coadmin/add"(c) {
      const b = c.body, byAddress = b.address !== undefined;
      if (!(byAddress ? exactly(b, ["address", "lead", "t", "sig"]) && addressOf(b.address) === b.address : exactly(b, ["person", "lead", "t", "sig"]) && HEX64.test(String(b.person)))
          || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, byAddress ? Q.coadminAddAddressBytes({ address: b.address, lead: b.lead, t: b.t })
        : Q.coadminAddBytes({ person: b.person, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (await managedKey(c.db, b.lead)) return managed();
      const admin = await adminOf(c, b.lead); /* plant:coadmin-add-gate */
      if (!admin) return gateRefused(c);
      const L = admin.licence;
      if (byAddress) {
        const key = await addressKeyed(c.cfg, b.address);
        await c.db.batch(pendingLapse(c.db, c.now, L));
        await c.db.batch([c.db.prepare("INSERT INTO co_admins (licence, address, added_by, added_at) SELECT ?1, ?2, ?3, ?4 WHERE " + ADMIN_STILL
          + " ON CONFLICT DO NOTHING").bind(L, key, admin.person, c.now), adminAct(c, admin, "coadmin/add", { when: "changes() > 0" })]); /* plant:coadmin-add-still */
        if (!await c.db.prepare("SELECT 1 AS x FROM co_admins WHERE licence = ?1 AND address = ?2").bind(L, key).first()) return noSeatHere();
        return answer(200, { ok: true, coadmin: await handleOf(c.cfg, "coadmin", L, key) });
      }
      const held = await c.db.prepare("SELECT person FROM seats WHERE licence = ?1 AND proved_at > 0").bind(L).all();
      let who = null;
      for (const r of held.results) if (await personOutOf(c.cfg, L, r.person) === b.person) { who = r.person; break; }
      if (!who) return noSeatHere();
      if (!notOwner(admin, who)) return ownersOnly(); /* plant:coadmin-add-owner */
      /* Written only while the person still holds a proved seat, is not removed, and the asker still administers, all read in the batch
         itself, so a removal or a lost role landing between the reads and the write leaves no contradictory row (ownership 15, 17). */
      await c.db.batch([c.db.prepare("INSERT INTO co_admins (licence, person, added_by, added_at, became_at) SELECT ?1, ?2, ?3, ?4, ?4 WHERE " + ADMIN_STILL
        + " AND EXISTS (SELECT 1 FROM seats WHERE licence = ?1 AND person = ?2 AND proved_at > 0)"
        + " AND NOT EXISTS (SELECT 1 FROM licence_exclusions WHERE licence = ?1 AND person = ?2) ON CONFLICT DO NOTHING") /* plant:coadmin-add-standing */
        .bind(L, who, admin.person, c.now), adminAct(c, admin, "coadmin/add", { whom: who, when: "changes() > 0" })]); /* plant:coadmin-add-person */
      if (!await c.db.prepare("SELECT 1 AS x FROM co_admins WHERE licence = ?1 AND person = ?2 AND became_at IS NOT NULL").bind(L, who).first()) return noSeatHere();
      return answer(200, { ok: true, person: b.person, coadmin: true });
    },

    /* A CO-ADMINISTRATOR REMOVED (rule 5): a key the gate admits names a co-administrator by the pseudonym seat/list gives, or one still
       pending by its handle, and they are one no more at once; their seat, teams and work stay as they are, and a transfer of ownership to
       them still open is made void in the same batch. The additions they made that still wait on an address go with them, or an account of
       their own under one of those would bring them back; `withdrawn` says how many, where there were any, and `standing` how many they added who have signed in and stay co-administrators,
       which only whoever acts here can judge. The owner is answered "owner" (rule 2: nobody removes the owner); anyone not a
       co-administrator here is answered alike, as removed, and nothing is written. */
    async "coadmin/remove"(c) {
      const b = c.body, byHandle = b.coadmin !== undefined;
      if (!(byHandle ? exactly(b, ["coadmin", "lead", "t", "sig"]) && /^[0-9a-f]{32}$/.test(String(b.coadmin)) : exactly(b, ["person", "lead", "t", "sig"]) && HEX64.test(String(b.person)))
          || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, byHandle ? Q.coadminRemoveHandleBytes({ coadmin: b.coadmin, lead: b.lead, t: b.t })
        : Q.coadminRemoveBytes({ person: b.person, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (await managedKey(c.db, b.lead)) return managed();
      const admin = await adminOf(c, b.lead); /* plant:coadmin-remove-gate */
      if (!admin) return gateRefused(c);
      const L = admin.licence;
      if (byHandle) {
        const rows = await c.db.prepare("SELECT address FROM co_admins WHERE licence = ?1 AND became_at IS NULL").bind(L).all();
        for (const r of rows.results) if (await handleOf(c.cfg, "coadmin", L, r.address) === b.coadmin) {
          await c.db.batch([c.db.prepare("DELETE FROM co_admins WHERE licence = ?1 AND address = ?2 AND became_at IS NULL").bind(L, r.address),
            adminAct(c, admin, "coadmin/remove", { when: "changes() > 0" })]);
          break;
        }
        return answer(200, { ok: true });
      }
      const rows = await c.db.prepare("SELECT person FROM co_admins WHERE licence = ?1 AND became_at IS NOT NULL UNION SELECT owner FROM licences WHERE id = ?1").bind(L).all();
      for (const r of rows.results) if (await personOutOf(c.cfg, L, r.person) === b.person) {
        if (!notOwner(admin, r.person)) return ownersOnly(); /* plant:coadmin-remove-owner */
        /* A revoke ends both routes: a pending addition by the address the person last signed in with goes with the role. */
        const kept = await c.db.prepare("SELECT address FROM persons WHERE person = ?1").bind(r.person).first();
        const keyed = kept ? await addressKeyed(c.cfg, kept.address) : null;
        const res = await c.db.batch([
          c.db.prepare("DELETE FROM co_admins WHERE licence = ?1 AND person = ?2").bind(L, r.person), /* plant:coadmin-remove-row */
          adminAct(c, admin, "coadmin/remove", { whom: r.person, when: "changes() > 0" }),
          c.db.prepare("DELETE FROM co_admins WHERE licence = ?1 AND added_by = ?2 AND became_at IS NULL RETURNING address").bind(L, r.person),
          c.db.prepare("DELETE FROM co_admins WHERE licence = ?1 AND address = ?2 AND became_at IS NULL").bind(L, keyed), /* plant:coadmin-remove-address */
          /* ...and one by any other address waits on this row: added at or before it, it makes them nothing (coadminsBecome). */
          c.db.prepare("INSERT INTO coadmin_revokes (licence, person, at) VALUES (?1, ?2, ?3) ON CONFLICT (licence, person) DO UPDATE SET at = excluded.at")
            .bind(L, r.person, c.now), /* plant:coadmin-revoke-row */
          c.db.prepare("DELETE FROM admin_proofs WHERE licence = ?1 AND person = ?2").bind(L, r.person), /* plant:coadmin-remove-proof */
          seatlessEnded(c.db, r.person, L),
          c.db.prepare("UPDATE ownership_moves SET void_at = ?3 WHERE licence = ?1 AND to_person = ?2 AND " + MOVE_OPEN).bind(L, r.person, c.now), /* plant:coadmin-remove-void */
          c.db.prepare("DELETE FROM owner_notes WHERE licence = ?1 AND person = ?2 AND kind <> 'passed'").bind(L, r.person), /* plant:coadmin-remove-notes */
          c.db.prepare("SELECT COUNT(*) AS n FROM co_admins WHERE licence = ?1 AND added_by = ?2 AND became_at IS NOT NULL").bind(L, r.person),
        ]);
        const withdrawn = res[2].results.length, standing = res[res.length - 1].results[0].n;
        return answer(200, Object.assign({ ok: true }, withdrawn ? { withdrawn } : {}, standing ? { standing } : {}));
      }
      return answer(200, { ok: true });
    },

    /* A PERSON REMOVED FROM THE LICENCE (ordinary licences alone): the owner or a co-administrator names a person by the pseudonym seat/list
       gives, and in one batch their seat is freed as seat/free frees it (seatFreeStatements, as the owner frees one), their admission by
       name and every team admission here end, and an exclusion keeps their organisation's admission from seating them again; an admission
       of them by the owner or a co-administrator, by name or address, lifts it. The owner is "owner"; a co-administrator is "coadmin" until removed as one; a licence whose seats follow Entra
       is "managed", removal there being the directory's; a person not on the licence is answered as a key with no seat. Nothing is written
       on a refusal. */
    async "person/remove"(c) {
      const b = c.body;
      if (b.persons !== undefined) {
        const g = await manyGate(c, Q.personRemoveManyBytes);
        return g.no || manyAct(c, g.admin, b.persons, manyOn(c), (P, leader, key, waits) =>
          removeStatements(c, g.admin, g.admin.licence, P, seatFreeStatements(c, { licence: g.admin.licence, person: g.admin.owner }, g.admin, P, leader, null, waits), key));
      }
      if (!exactly(b, ["person", "lead", "t", "sig"]) || !HEX64.test(String(b.person)) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.personRemoveBytes({ person: b.person, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (await managedKey(c.db, b.lead)) return managed(); /* plant:remove-managed */
      const admin = await adminOf(c, b.lead); /* plant:remove-gate */
      if (!admin) return gateRefused(c);
      const L = admin.licence;
      const on = await c.db.prepare("SELECT person FROM seats WHERE licence = ?1 UNION SELECT substr(org, ?2) FROM admits WHERE licence = ?1 AND substr(org, 1, ?3) = ?4 "
        + "UNION SELECT person FROM admitted_by WHERE licence = ?1").bind(L, PERSON.length + 1, PERSON.length, PERSON).all();
      let P = null;
      for (const r of on.results) if (await personOutOf(c.cfg, L, r.person) === b.person) { P = r.person; break; }
      if (!P) return noSeatHere();
      if (!notOwner(admin, P)) return ownersOnly(); /* plant:remove-owner */
      if (await c.db.prepare("SELECT 1 AS k FROM co_admins WHERE licence = ?1 AND person = ?2").bind(L, P).first())
        return answer(409, { ok: false, reason: "coadmin" }); /* plant:remove-coadmin */
      const mine = { licence: L, person: admin.owner };
      const leader = !!(await c.db.prepare("SELECT 1 AS n FROM lead_names WHERE licence = ?1 AND person = ?2").bind(L, P).first());
      const stmts = seatFreeStatements(c, mine, admin, P, leader, null, (await ordersTo(c.db, L, [P])).has(P));
      const kept = await c.db.prepare("SELECT address FROM persons WHERE person = ?1").bind(P).first();
      const key = kept && typeof kept.address === "string" ? await addressKeyed(c.cfg, kept.address) : null;
      await c.db.batch(removeStatements(c, admin, L, P, stmts, key));
      return answer(200, { ok: true });
    },

    /* OWNERSHIP TRANSFERRED (rule 6): the owner alone (ownerAllows) names a co-administrator by the pseudonym seat/list gives; no fresh
       sign-in is asked. The transfer is written open, replacing one still open; it completes at the new owner's next signed-in open
       (ownerMoved), and until then the owner stays the owner. A person who is not a co-administrator is "not-coadmin" and a trial "trial";
       a co-administrator is "owner"; anyone else is answered as a key with no seat. */
    async "owner/transfer"(c) {
      const b = c.body;
      if (!exactly(b, ["to", "lead", "t", "sig"]) || !HEX64.test(String(b.to)) || !HEX64.test(String(b.lead)) || !isT(b.t)
          || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.ownerTransferBytes({ to: b.to, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (await managedKey(c.db, b.lead)) return managed();
      const admin = await adminOf(c, b.lead); /* plant:transfer-gate */
      if (!admin) return gateRefused(c);
      if (!ownerAllows(admin)) return ownersOnly(); /* plant:transfer-owner-only */
      const L = admin.licence;
      const lic = await c.db.prepare("SELECT trial_ends FROM licences WHERE id = ?1").bind(L).first();
      if (lic.trial_ends !== null) return answer(409, { ok: false, reason: "trial" }); /* plant:transfer-trial */
      const rows = await c.db.prepare("SELECT person FROM co_admins WHERE licence = ?1 AND became_at IS NOT NULL").bind(L).all();
      let to = null;
      for (const r of rows.results) if (await personOutOf(c.cfg, L, r.person) === b.to) { to = r.person; break; }
      if (!to) return answer(409, { ok: false, reason: "not-coadmin" });
      await c.db.batch(pendingLapse(c.db, c.now, L));
      /* Written only while the asker still owns the licence and `to` is still a co-administrator there, as the batch finds them. */
      const STILL = "EXISTS (SELECT 1 FROM licences WHERE id = ?1 AND owner = ?2) AND EXISTS (SELECT 1 FROM co_admins WHERE licence = ?1 AND person = ?3 AND became_at IS NOT NULL)";
      const res = await c.db.batch([
        c.db.prepare("UPDATE ownership_moves SET void_at = ?4 WHERE licence = ?1 AND " + MOVE_OPEN + " AND " + STILL).bind(L, admin.person, to, c.now), /* plant:transfer-replaces */
        c.db.prepare("INSERT INTO ownership_moves (licence, kind, from_person, to_person, asked_at) SELECT ?1, 'transfer', ?2, ?3, ?4 WHERE " + STILL).bind(L, admin.person, to, c.now),
        adminAct(c, admin, "owner/transfer", { whom: to, when: "changes() > 0" }), /* plant:transfer-row */
      ]);
      if (res[1].meta.changes !== 1) return answer(409, { ok: false, reason: "not-coadmin" });
      return answer(200, { ok: true, transfer: { to: b.to, at: c.now, lapses: c.now + PENDING_MS } });
    },

    /* THE OPEN TRANSFER CANCELLED: the owner alone (ownerAllows) makes it void, writing its row; with none open, or the open one not to `to`
       (the transfer the owner was shown, replaced since), "no-transfer" and nothing written, a body with no `to` matching the open one; a co-administrator is "owner"; anyone else is
       answered as a key with no seat. */
    async "owner/transfer/cancel"(c) {
      const b = c.body;
      /* A Studio from before the cancel named the transfer sends {lead, t, sig}, verified over its own bytes and cancelling the open one. */
      const old = exactly(b, ["lead", "t", "sig"]); /* plant:cancel-old-shape */
      if (!(old || (exactly(b, ["to", "lead", "t", "sig"]) && HEX64.test(String(b.to)))) || !HEX64.test(String(b.lead)) || !isT(b.t)
        || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.ownerTransferCancelBytes(old ? { lead: b.lead, t: b.t } : { to: b.to, lead: b.lead, t: b.t })),
        b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (await managedKey(c.db, b.lead)) return managed();
      const admin = await adminOf(c, b.lead); /* plant:cancel-gate */
      if (!admin) return gateRefused(c);
      if (!ownerAllows(admin)) return ownersOnly(); /* plant:cancel-owner-only */
      const L = admin.licence;
      await c.db.batch(pendingLapse(c.db, c.now, L));
      const open = await c.db.prepare("SELECT id, to_person FROM ownership_moves WHERE licence = ?1 AND kind = 'transfer' AND " + MOVE_OPEN).bind(L).first();
      if (!open) return answer(409, { ok: false, reason: "no-transfer" });
      if (!old && await personOutOf(c.cfg, L, open.to_person) !== b.to) return answer(409, { ok: false, reason: "no-transfer" }); /* plant:cancel-names-transfer */
      await c.db.batch([
        c.db.prepare("UPDATE ownership_moves SET void_at = ?2 WHERE id = ?1 AND " + MOVE_OPEN).bind(open.id, c.now), /* plant:cancel-void */
        adminAct(c, admin, "owner/transfer:cancel", { whom: open.to_person, when: "changes() > 0" }),
      ]);
      return answer(200, { ok: true });
    },

    /* OWNERSHIP TAKEN, for a licence whose owner was erased: a co-administrator of it, whom the gate admits only to read (ownerlessOf), becomes
       its owner at once, with no request, waiting or fresh sign-in, and holds no seat for it. One batch, each statement written only while
       the licence has no owner and the asker is still a co-administrator, or, after the first, while the asker owns it and is still in
       co_admins, which only this batch leaves so: the owner set, a line for each other co-administrator (owner_notes), the act, and the
       asker's co-administrator row gone. The first to confirm takes it; one after is "owned" by that write, naming the owner by pseudonym, name
       and address, nothing written; the owner asking again is answered as taken; anyone else is answered as a key with no seat. */
    async "owner/take"(c) {
      const b = c.body;
      if (!exactly(b, ["lead", "t", "sig"]) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.ownerTakeBytes({ lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (await managedKey(c.db, b.lead)) return managed();
      const admin = await adminOf(c, b.lead, undefined, TAKES); /* plant:take-gate */
      if (!admin) return gateRefused(c);
      const L = admin.licence, P = admin.person;
      const owned = async () => {
        const o = await c.db.prepare("SELECT l.owner AS owner, p.name AS name, p.address AS address FROM licences l LEFT JOIN persons p ON p.person = l.owner WHERE l.id = ?1").bind(L).first();
        if (o && o.owner === P) return answer(200, { ok: true });
        return answer(409, { ok: false, reason: "owned", owner: o && o.owner ? await personOutOf(c.cfg, L, o.owner) : null,
          name: o && typeof o.name === "string" ? o.name : null, address: o && typeof o.address === "string" ? o.address : null });
      };
      const TOOK = "EXISTS (SELECT 1 FROM licences WHERE id = ?1 AND owner = ?3) AND EXISTS (SELECT 1 FROM co_admins WHERE licence = ?1 AND person = ?3 AND became_at IS NOT NULL)";
      const res = await c.db.batch([
        c.db.prepare("UPDATE licences SET owner = ?2 WHERE id = ?1 AND owner IS NULL AND seat_source = 'admit' AND refunded = 0 "
          + "AND EXISTS (SELECT 1 FROM co_admins WHERE licence = ?1 AND person = ?2 AND became_at IS NOT NULL)").bind(L, P), /* plant:take-owner */
        c.db.prepare("INSERT INTO owner_notes (licence, person, taker, at) SELECT ?1, a.person, ?3, ?2 FROM co_admins a WHERE a.licence = ?1 "
          + "AND a.became_at IS NOT NULL AND a.person <> ?3 AND " + TOOK).bind(L, c.now, P), /* plant:take-notes */
        adminAct(c, admin, "owner/take", { when: TOOK }), /* plant:take-row */
        c.db.prepare("DELETE FROM co_admins WHERE licence = ?1 AND person = ?2 AND EXISTS (SELECT 1 FROM licences WHERE id = ?1 AND owner = ?2)").bind(L, P), /* plant:take-coadmin-gone */
      ]);
      if (res[0].meta.changes !== 1) return owned(); /* plant:take-lost */
      return answer(200, { ok: true });
    },

    /* THE OWNERSHIP ASKED FOR where the owner has not signed in for OWNER_AWAY_DAYS: a co-administrator's alone, signed by their Studio's key as a transfer
       is by the owner's. The request is written first, only while the owner is still away and nothing else is open, and the owner emailed after, so no
       email ever tells of one that does not stand; until that email has gone nothing passes. Then any sign-in of the owner's ends it, or once its week
       is over the next call about the licence passes it (requestMet). The asker's own request pressed again is answered as it stands. "present" where the
       owner is not away, "asked" where another's stands, naming them, "transfer" where the owner's transfer is open, "unreachable" where no email can
       reach the owner, each with nothing written. */
    async "owner/request"(c) {
      const b = c.body;
      if (!exactly(b, ["lang", "lead", "t", "sig"]) || !LANGS.includes(b.lang) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.ownerRequestBytes({ lang: b.lang, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (await managedKey(c.db, b.lead)) return managed();
      const admin = await adminOf(c, b.lead);
      if (!admin) return gateRefused(c);
      const present = () => answer(409, { ok: false, reason: "present" });
      if (admin.via !== "coadmin") return present();
      const L = admin.licence, P = admin.person, owner = admin.owner;
      /* The move open already: this person's own request, answered as it stands, another's, or a transfer the owner opened. */
      const stands = async () => {
        const m = await requestOn(c, L);
        if (m) return m.asker === P ? answer(200, { ok: true, request: { asked: m.at, ends: weekOver(m.week), mail: m.mail } }) : answer(409, { ok: false, reason: "asked", by: await personOutOf(c.cfg, L, m.asker) });
        return await transferOpen(c, L) ? answer(409, { ok: false, reason: "transfer" }) : null; /* plant:request-transfer */
      };
      await c.db.batch(pendingLapse(c.db, c.now, L));
      const open = await stands();
      if (open) return open;
      if ((await ownerReach(c, owner)).no) return answer(409, { ok: false, reason: "unreachable" }); /* plant:request-unreachable */
      if (!(await awayOf(c, admin)).away) return present();
      /* Written first, its email "unsure" until the sender answers, so the owner is never emailed about a request that does not stand. */
      const res = await c.db.batch([
        c.db.prepare("INSERT INTO ownership_moves (licence, kind, from_person, to_person, asked_at, week_at, mail, lang) SELECT ?1, 'request', ?2, ?3, ?4, ?4, 'unsure', ?5 WHERE " + REQUEST_STANDS
          + " AND " + SEEN_AT("?2") + " BETWEEN 1 AND ?6 ON CONFLICT DO NOTHING").bind(L, owner, P, c.now, b.lang, c.now - OWNER_AWAY_MS), /* plant:request-away */
        adminAct(c, admin, "owner/request", { whom: owner, when: "changes() > 0" }),
      ]);
      if (res[0].meta.changes === 1) {
        const mail = await requestMail(c, { licence: L, owner, asker: P, lang: b.lang, ends: c.now + OWNER_REFUSE_MS });
        await c.db.prepare("UPDATE ownership_moves SET mail = ?2 WHERE licence = ?1 AND kind = 'request' AND to_person = ?3 AND " + MOVE_OPEN).bind(L, mail, P).run();
      }
      return await stands() || present();
    },

    /* A LAPSED CHANGE OF TEAM LEADER DISMISSED (the Administration tab): the owner, a co-administrator (not on a team the owner leads) or with
       their tokens the directory's administrator writes one act row naming the team and the order that lapsed, and org/teams no longer shows
       it to anyone. Nothing lapsed, or dismissed already, answers alike and writes nothing. */
    async "team/dismiss"(c) {
      const b = c.body, byToken = b.idToken !== undefined;
      if (!exactly(b, ["team", "lead", "t", "sig"].concat(byToken ? ["provider", "idToken", "accessToken"] : []), byToken ? ["seed"] : [])
          || !DOOR_TEAM_RE.test(String(b.team)) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig)) || (byToken && (typeof b.provider !== "string"
          || !/^[a-z][a-z0-9-]{1,30}$/.test(b.provider) || typeof b.idToken !== "string" || typeof b.accessToken !== "string"
          || (b.seed !== undefined && !HEX64.test(String(b.seed)))))) return malformed();
      let admin = null;
      if (byToken) {
        const g = await adminByToken(c, b, namedBytes(c, Q.teamDismissAdminBytes({ team: b.team, lead: b.lead, t: b.t, provider: b.provider,
          tokenHash: await Q.tokenHash(b.idToken), accessHash: await Q.tokenHash(b.accessToken), seed: b.seed })), c.ref);
        if (g.no) return g.no;
        admin = g.admin;
      } else {
        const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.teamDismissBytes({ team: b.team, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
        if (no) return unsigned(c, no);
        if (await keyOver(c, b.lead)) return slowDown();
        admin = await adminOf(c, b.lead);
        if (!admin) return gateRefused(c);
      }
      const L = admin.licence;
      const e = await c.db.prepare("SELECT e.id AS id, e.how AS how, t.person AS person FROM move_ended e LEFT JOIN teams t ON t.team = e.team "
        + "WHERE e.licence = ?1 AND e.team = ?2 AND e.whole = 1 AND e.at > ?3 ORDER BY e.at DESC, e.id DESC LIMIT 1").bind(L, b.team, c.now - ORG_LAPSED_DAYS * DAY).first();
      if (!e || e.how !== "lapse") return answer(200, { ok: true });
      if (e.person !== null && !ownerAllows(admin, e.person)) return ownersOnly();
      await adminAct(c, admin, "team/dismiss", { team: b.team, what: e.id,
        when: "NOT EXISTS (SELECT 1 FROM admin_acts WHERE licence = ?1 AND act = ?2 AND what = ?7)" }).run();
      return answer(200, { ok: true });
    },

    /* PEOPLE ADDED TO A TEAM, MOVED BETWEEN TWO, TAKEN OFF ONE, OR SUCH AN ORDER WITHDRAWN (peopleAct), whoever leads it: the owner or a
       co-administrator by key, the directory's administrator by their tokens, as team/leader. `persons` are named for every act but a withdrawal
       naming none, which is every order that waits on the team, PEOPLE_MAX a call. Anyone else is answered as a key with no seat. */
    async "team/people"(c) {
      const b = c.body, byToken = b.idToken !== undefined, all = b.act === "withdraw" && b.persons === undefined;
      if (!exactly(b, ["act", "team", "lead", "t", "sig"].concat(b.act === "move" ? ["into"] : [], all ? [] : ["persons"], byToken ? ["provider", "idToken", "accessToken"] : []), byToken ? ["seed"] : [])
          || !PEOPLE_ACTS.includes(b.act) || !DOOR_TEAM_RE.test(String(b.team)) || (b.act === "move" && (!DOOR_TEAM_RE.test(String(b.into)) || b.into === b.team))
          || (!all && (!Array.isArray(b.persons) || b.persons.length < 1 || b.persons.length > PEOPLE_MAX || !b.persons.every(p => HEX64.test(String(p))) || new Set(b.persons).size !== b.persons.length))
          || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig)) || (byToken && (typeof b.provider !== "string" || !/^[a-z][a-z0-9-]{1,30}$/.test(b.provider)
          || typeof b.idToken !== "string" || typeof b.accessToken !== "string" || (b.seed !== undefined && !HEX64.test(String(b.seed)))))) return malformed();
      const said = { act: b.act, team: b.team, into: b.into, persons: b.persons, lead: b.lead, t: b.t };
      if (byToken) {
        const g = await adminByToken(c, b, namedBytes(c, Q.teamPeopleAdminBytes({ ...said, provider: b.provider, tokenHash: await Q.tokenHash(b.idToken), accessHash: await Q.tokenHash(b.accessToken), seed: b.seed })), c.ref);
        return g.no || peopleAct(c, g.admin, b);
      }
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.teamPeopleBytes(said)), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const admin = await adminOf(c, b.lead);
      return admin ? peopleAct(c, admin, b) : gateRefused(c);
    },
    /* A LEADER'S STUDIO SAYS WHICH PEOPLE ORDERS IT DID (`orders` of its list): each "done", or "not" with a reason, which leaves it waiting. Only
       one on a team the asker's person leads now, that still stands, is written; the answer says how each stands, "done", "waits" or "gone". */
    async "people/done"(c) {
      const b = c.body;
      if (!exactly(b, ["orders", "lead", "t", "sig"], []) || !Array.isArray(b.orders) || b.orders.length < 1 || b.orders.length > PEOPLE_MAX
          || !b.orders.every(o => plain(o) && exactly(o, ["order", "did"].concat(o.did === "not" ? ["why"] : []), []) && ASK_ID_RE.test(String(o.order)) && (o.did === "done" || (o.did === "not"
          && typeof o.why === "string" && PEOPLE_WHY.test(o.why)))) || new Set(b.orders.map(o => o.order)).size !== b.orders.length
          || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.peopleDoneBytes({ orders: b.orders, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const mine = await managedKey(c.db, b.lead) ? await managedLead(c.db, b.lead, c.now) : await leadOf(c.db, b.lead, c.now);
      if (!mine || (c.ref !== null && mine.licence !== await namedOf(c, b.lead))) return noSeatHere();
      const OURS = "r.licence = ?2 AND EXISTS (SELECT 1 FROM teams t WHERE t.team = r.team AND t.person = ?3 AND t.ended_at = 0) AND NOT " + CHANGE_WAITS("r.team") + " AND " + ORDER_STANDS("r");
      const res = await c.db.batch([
        c.db.prepare("UPDATE people_orders AS r SET done_at = CASE json_extract(j.value, '$.did') WHEN 'done' THEN ?4 ELSE 0 END, why = json_extract(j.value, '$.why') FROM json_each(?1) j "
          + "WHERE r.id = json_extract(j.value, '$.order') AND r.done_at = 0 AND " + OURS).bind(JSON.stringify(b.orders), mine.licence, mine.person, c.now),
        c.db.prepare("SELECT r.id AS id, r.done_at AS done FROM people_orders r WHERE r.id IN (SELECT json_extract(value, '$.order') FROM json_each(?1)) AND " + OURS)
          .bind(JSON.stringify(b.orders), mine.licence, mine.person)]);
      const stands = new Map(res[1].results.map(r => [r.id, r.done > 0 ? "done" : "waits"]));
      return answer(200, { ok: true, orders: b.orders.map(o => ({ order: o.order, did: stands.get(o.order) || "gone" })) });
    },

    /* A LAPSE DISMISSED, on every computer: an administrator names one seat/list showed them by its handle, and it is shown no more; a line
       telling who took the ownership (notes) is named alike and closes for that administrator alone; one not found is answered as dismissed, nothing written. A lapsed transfer is the owner's alone, so a co-administrator naming one is "owner";
       anyone else is answered as a key with no seat. */
    async "lapse/dismiss"(c) {
      const b = c.body;
      if (!exactly(b, ["lapse", "lead", "t", "sig"]) || !/^[0-9a-f]{32}$/.test(String(b.lapse)) || !HEX64.test(String(b.lead)) || !isT(b.t)
          || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.lapseDismissBytes({ lapse: b.lapse, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      /* A line telling what came of a request for an ownership is closed by the person it is for, who may administer nothing any more, or be on a licence that
         follows Entra: by the handle a refused sign-in's answer gave them alone (toldOf), or by their key. */
      if ((await c.db.prepare("DELETE FROM owner_notes WHERE handle = ?1").bind(b.lapse).run()).meta.changes > 0) return answer(200, { ok: true });
      for (const r of (await c.db.prepare("SELECT id, licence FROM owner_notes WHERE kind <> 'take' AND person = (SELECT person FROM bindings WHERE lead = ?1 AND proved_at > 0 UNION SELECT person FROM admin_proofs "
        + "WHERE lead = ?1 AND proved_at > 0 AND NOT EXISTS (SELECT 1 FROM bindings WHERE lead = ?1) LIMIT 1)").bind(b.lead).all()).results) /* plant:told-own */
        if (await handleOf(c.cfg, "note", r.licence, String(r.id)) === b.lapse) {
          await c.db.prepare("DELETE FROM owner_notes WHERE id = ?1").bind(r.id).run();
          return answer(200, { ok: true });
        }
      if (await managedKey(c.db, b.lead)) return managed();
      const admin = await adminOf(c, b.lead); /* plant:dismiss-gate */
      if (!admin) return gateRefused(c);
      const L = admin.licence;
      for (const r of (await c.db.prepare("SELECT id, person FROM admin_lapses WHERE licence = ?1").bind(L).all()).results)
        if (await handleOf(c.cfg, "lapse", L, String(r.id)) === b.lapse) {
          if (r.person !== null && !ownerAllows(admin)) return ownersOnly(); /* plant:dismiss-owner-only */
          await c.db.batch([c.db.prepare("DELETE FROM admin_lapses WHERE id = ?1 AND licence = ?2").bind(r.id, L), /* plant:dismiss-row */
            adminAct(c, admin, "lapse/dismiss", { what: b.lapse, when: "changes() > 0" })]);
          return answer(200, { ok: true });
        }
      /* A line telling who took the ownership closes for its own co-administrator alone. */
      for (const r of (await c.db.prepare("SELECT id FROM owner_notes WHERE licence = ?1 AND person = ?2").bind(L, admin.person).all()).results)
        if (await handleOf(c.cfg, "note", L, String(r.id)) === b.lapse) {
          await c.db.batch([c.db.prepare("DELETE FROM owner_notes WHERE id = ?1 AND person = ?2").bind(r.id, admin.person), /* plant:note-closed */
            adminAct(c, admin, "lapse/dismiss", { what: b.lapse, when: "changes() > 0" })]);
          break;
        }
      return answer(200, { ok: true });
    },

    /* A SEAT FREED AT ONCE (decision 14; one kind of seat): a key leadOf admits frees a seat of its own licence, named by the pseudonym its
       certificates and seat/list give, or by its code, where it owns the licence or admitted that person by name, the organisation not seating
       them (FREES_DESK, decision 46). The seat is marked unseen and unproved, so it stops counting now, its row stays, and only its person's
       fresh proof takes it again; their desks' places and Studio keys are named freed at once, their keys' proofs ended, the
       removal stamped, in one batch; their company store there is kept, its count starting at the next daily run. A team leader freed by the owner is no leader after it (unnamed), their
       team passing to the owner. A key with no current seat and role is refused "not-lead"; a seat of a team leader or of the owner, freed by
       anyone but the owner, is "lead-seat"; a seat this lead may not free is "not-yours"; a person with no seat here is no-seat. */
    async "seat/free"(c) {
      const b = c.body;
      if (b.persons !== undefined) {
        const g = await manyGate(c, Q.seatFreeManyBytes);
        return g.no || manyAct(c, g.admin, b.persons, manyOn(c), (P, leader, key, waits) =>
          seatFreeStatements(c, { licence: g.admin.licence, person: g.admin.owner }, g.admin, P, leader, "seat/free", waits));
      }
      if (!exactly(b, ["person", "lead", "t", "sig"]) || !(HEX64.test(String(b.person)) || SEAT_CODE_RE.test(String(b.person)))
          || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.seatFreeBytes({ person: b.person, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (await managedKey(c.db, b.lead)) return managed(); /* plant:managed-free */
      const asker = await leaderOrAdmin(c, b.lead);
      /* An asker with no current seat and role (none, freed, lapsed, refunded) is told so, 403 "not-lead", and about itself alone. */
      if (!asker) return answer(403, { ok: false, reason: "not-lead" }); /* plant:free-lead */
      const admin = await adminOf(c, b.lead, asker), mine = actsAs(asker, admin);
      const held = await c.db.prepare("SELECT person, code FROM seats WHERE licence = ?1").bind(mine.licence).all();
      let P = null;
      for (const r of held.results) {
        if (SEAT_CODE_RE.test(b.person) ? r.code === b.person /* plant:free-by-code */
          : await keyedHash(c.cfg.hmac, KEYED.personOut, mine.licence + "\n" + r.person) === b.person) { P = r.person; break; }
      }
      if (!P) return noSeatHere();
      if (!ownerAllows(admin, P)) return ownersOnly();
      /* A LEADER'S SEAT IS THE OWNER'S TO FREE (the owner's decision 29 (b): "A lead who is not the owner cannot remove another lead, from the
         team or the licence"): a lead who is not the owner frees no seat of the owner or of a team leader, refused "lead-seat", writing nothing. */
      if (!admin && await c.db.prepare("SELECT " + leadsOn("?1", "?2") + " AS l").bind(P, mine.licence).first().then(r => r.l === 1)) /* plant:free-named-lead */
        return answer(403, { ok: false, reason: "lead-seat" }); /* plant:free-colead-desk */
      if (!admin && await leaderOnAdmin(c.db, mine.licence, mine.person, P)) return aboveLeader(); /* plant:free-coadmin */
      /* Only where this asker may free that person (FREES_DESK, decision 46), inside one batch. */
      const leader = !!admin && !!(await c.db.prepare("SELECT 1 AS n FROM lead_names WHERE licence = ?1 AND person = ?2").bind(mine.licence, P).first());
      const res = await c.db.batch(seatFreeStatements(c, mine, admin, P, leader, "seat/free", !!admin && (await ordersTo(c.db, mine.licence, [P])).has(P)));
      if (!res[0].results.length) return answer(403, { ok: false, reason: "not-yours" }); /* plant:free-not-yours */
      const row = await c.db.prepare("SELECT " + LICENCE_COLUMNS + " FROM licences WHERE id = ?1").bind(mine.licence).first();
      return answer(200, { ok: true, freed: "seat", seats: await seatCounts(c.db, row, c.now) });
    },

    /* WHO STAYS (piece b): the licence's owner or a co-administrator replaces this licence's choice, in one batch, and never a team leader, so no
       leader overwrites another's when a licence shrinks. Persons are the pseudonyms seat/list and person/list give, in the order named, which
       is the priority (oldest at first). The owner's seat is never a choice this route can take away: stayingPersons keeps the owner whether or
       not they are named. A managed key is answered "managed"; a key with no current seat and role "not-lead"; a team leader who is neither
       "not-yours"; a person not seated on this licence no-seat, and so is the whole ask, writing nothing. More names than the seats in force is
       "full", writing nothing. */
    async "seat/stay"(c) {
      const b = c.body;
      if (!exactly(b, ["lead", "persons", "t", "sig"])
          || !Array.isArray(b.persons) || b.persons.some(p => !HEX64.test(String(p))) || new Set(b.persons).size !== b.persons.length
          || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.seatStayBytes({ persons: b.persons, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (await managedKey(c.db, b.lead)) return managed(); /* plant:seat-stay-list-managed */
      const mine = await leaderOrAdmin(c, b.lead);
      if (!mine) return answer(403, { ok: false, reason: "not-lead" }); /* plant:seat-stay-list-nonlead */ /* plant:seat-stay-list-colead */
      const admin = await adminOf(c, b.lead, mine); /* plant:seat-stay-chooser */
      if (!admin) return answer(403, { ok: false, reason: "not-yours" });
      const held = await c.db.prepare("SELECT person FROM seats WHERE licence = ?1").bind(mine.licence).all();
      /* Each seat's pseudonym is made once, however many are chosen. */
      const byName = new Map(await Promise.all(held.results.map(async r => [await personOutOf(c.cfg, mine.licence, r.person), r.person])));
      const ids = b.persons.map(p => byName.get(p));
      if (ids.some(id => !id)) return noSeatHere(); /* plant:seat-stay-list-stranger */
      const room = await c.db.prepare("SELECT " + inForceCol("seats", "id", "?2") + " AS n FROM licences WHERE id = ?1").bind(mine.licence, c.now).first();
      if (b.persons.length > room.n) return noSeat(); /* plant:seat-stay-list-cap */
      const stmts = [c.db.prepare("DELETE FROM seat_stays WHERE licence = ?1").bind(mine.licence)];
      /* One statement whatever the choice's size, each at its place in the order chosen. */
      stmts.push(c.db.prepare("INSERT INTO seat_stays (licence, person, at, by) SELECT ?1, j.value, ?2 + j.key, ?3 FROM json_each(?4) j") /* plant:seat-stay-list-renew */
        .bind(mine.licence, c.now, mine.person, JSON.stringify(ids)));
      stmts.push(adminAct(c, admin, "seat/stay"));
      await c.db.batch(stmts);
      return answer(200, { ok: true, stays: ids.length });
    },

    /* THE OWNER MAKES A TEAM LEADER (one kind of seat; the role, not a seat): a key adminOf admits names a person seated on its licence by the
       pseudonym seat/list gives, and they hold the team leader role from this act, nobody's press asked and no cap; their seat does not move.
       The owner holds the role from the start, so naming the owner answers as made and writes nothing. A person with no proved seat here, a
       licence that is not running, or any key but the owner's, is answered as a key with no seat; a licence whose seats follow Entra is
       "managed", the directory's Etiuda.Lead role deciding there. */
    async "lead/make"(c) {
      const b = c.body;
      if (!exactly(b, ["person", "lead", "t", "sig"]) || !HEX64.test(String(b.person)) || !HEX64.test(String(b.lead))
          || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.leadMakeBytes({ person: b.person, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (await managedKey(c.db, b.lead)) return managed(); /* plant:managed-make */
      const admin = await adminOf(c, b.lead); /* plant:make-owner */
      if (!admin) return gateRefused(c);
      const held = await c.db.prepare("SELECT s.person AS person, p.provider AS provider FROM seats s JOIN persons p ON p.person = s.person "
        + "WHERE s.licence = ?1 AND s.proved_at > 0").bind(admin.licence).all();
      let who = null;
      for (const r of held.results) if (await personOutOf(c.cfg, admin.licence, r.person) === b.person) { who = r; break; }
      if (!who) return noSeatHere();
      if (!ownerAllows(admin, who.person)) return ownersOnly();
      if (who.person === admin.owner) return answer(200, { ok: true, person: b.person, leader: true });
      const res = await c.db.batch(beforeLast(leaderStatements(c, admin.licence, who, admin.owner), adminAct(c, admin, "lead/make", { whom: who.person, /* plant:gate-row-make */
        when: "EXISTS (SELECT 1 FROM lead_names WHERE licence = ?1 AND person = ?5 AND at = ?8)" })));
      if (res[res.length - 1].results[0].named !== 1) return noSeatHere();
      await leadGivenBack(c.db, who.person, admin.licence, c.now); /* plant:back-make */
      return answer(200, { ok: true, person: b.person, leader: true });
    },

    /* THE OWNER UNMAKES A TEAM LEADER: a key adminOf admits names a team leader on its licence by pseudonym, and they hold the role no more;
       their seat stays, and the people and asks they held pass to the owner (unnamed), so their team keeps its seats. The owner's own role is
       never taken. A person who is no leader here is answered alike, so a retry is safe; any key but the owner's as a key with no seat.
       THEIR STUDIO KEYS ARE NAMED FREED with the role, since a certificate already issued says leader to its end: each relay team refuses it at
       once, and the next one issued says so no more. Only where this batch took the role, so a press repeated frees no later certificate, and
       after it, so what they gave other teams ends for the role. A freed leader's Studio renews no team's time at the relay: a team of theirs
       runs out unless a new leader takes it, and org/teams names it with no team leader. */
    async "lead/stop"(c) {
      const b = c.body;
      if (!exactly(b, ["person", "lead", "t", "sig"]) || !HEX64.test(String(b.person)) || !HEX64.test(String(b.lead))
          || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.leadStopBytes({ person: b.person, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (await managedKey(c.db, b.lead)) return managed(); /* plant:managed-stop */
      const admin = await adminOf(c, b.lead); /* plant:stop-owner */
      if (!admin) return gateRefused(c);
      const named = await c.db.prepare("SELECT person FROM lead_names WHERE licence = ?1").bind(admin.licence).all();
      for (const r of named.results) {
        if (await personOutOf(c.cfg, admin.licence, r.person) !== b.person) continue;
        const freed = [freedLeadKeys(c.db, r.person, admin.licence, c.now, "changes() > 0", []), removedLead(c.db, r.person, admin.licence, c.now, "1", [])]; /* plant:stop-removed */
        const waits = (await ordersTo(c.db, admin.licence, [r.person])).has(r.person);
        await c.db.batch(unnamed(c.db, admin.licence, r.person, admin.owner, freed).concat(waits ? ordersOver(c, admin, r.person) : [] /* plant:lost-stop */, [ /* plant:stop-unnames */
          adminAct(c, admin, "lead/stop", { whom: r.person })]));
        break;
      }
      return answer(200, { ok: true, person: b.person, leader: false });
    },

    /* THE OWNER'S SWITCH (decision 47's addition): a key leadOf finds owning the licence sets whether colleagues' desks are seated
       by the organisation admission (orgDesks true) or only people admitted by name are. Turned off, in the same batch every desk
       the organisation seats now (proved, seen within the grace) and no lead admitted is admitted by name as the owner's, so
       nobody seated is dropped; a guest of its directory, whom that choice seats no more (guestOf), is not; turned on, nothing that exists changes. Anyone but the owner is answered as a key with no seat.
       The same route takes `statsPeople`, whose figures team leaders see, from the owner or a co-administrator, and where the seats follow Entra
       from those statsByEntra admits: that one column changes. */
    async "licence/set"(c) {
      const b = c.body;
      const domains = b.inviteDomains !== undefined, list = domains ? domainList(b.inviteDomains) : null;
      const stats = b.statsPeople !== undefined, field = domains ? "inviteDomains" : stats ? "statsPeople" : "orgDesks";
      if (!exactly(b, [field, "lead", "t", "sig"]) || (domains ? !list : typeof b[field] !== "boolean")
          || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, domains ? Q.inviteDomainsBytes({ inviteDomains: b.inviteDomains, lead: b.lead, t: b.t })
        : stats ? Q.statsPeopleBytes({ statsPeople: b.statsPeople, lead: b.lead, t: b.t })
        : Q.licenceSetBytes({ orgDesks: b.orgDesks, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const entra = stats ? await statsByEntra(c, b.lead) : null; /* plant:stats-entra */
      if (!entra && await managedKey(c.db, b.lead)) return managed(); /* plant:managed-set */
      const mine = entra || await adminOf(c, b.lead); /* plant:set-owner */
      if (!mine) return gateRefused(c);
      if (domains) {
        const open = list.find(publicDomain);
        if (open) return answer(409, { ok: false, reason: "public-domain", domain: open });
        await c.db.batch([c.db.prepare("UPDATE licences SET mail_domains = ?2 WHERE id = ?1").bind(mine.licence, list.length ? list.join(",") : null),
          adminAct(c, mine, "licence/set", { what: "inviteDomains" })]);
        return answer(200, { ok: true, inviteDomains: list });
      }
      if (stats) {
        await c.db.batch([c.db.prepare("UPDATE licences SET stats_people = ?2 WHERE id = ?1").bind(mine.licence, b.statsPeople ? 1 : 0), /* plant:stats-write */
          adminAct(c, mine, "licence/set", { what: b.statsPeople ? "statsPeople:on" : "statsPeople:off" })]);
        return answer(200, { ok: true, statsPeople: b.statsPeople });
      }
      const BY_ORG = "FROM seats s WHERE s.licence = ?1 AND s.proved_at > 0 "
        + "AND s.seen_at > ?2 - (SELECT grace_days FROM licences WHERE id = ?1) * ?3 "
        + "AND EXISTS (SELECT 1 FROM admits a WHERE a.licence = ?1 AND a.provider = s.provider AND a.org = s.org AND substr(a.org, 1, ?4) <> ?5) "
        + "AND NOT EXISTS (SELECT 1 FROM persons g WHERE g.person = s.person AND g.guest = 1) " /* plant:set-keep-guest */
        + "AND EXISTS (SELECT 1 FROM licences WHERE id = ?1 AND org_desks = 1) ";
      const SEATED = BY_ORG + "AND NOT EXISTS (SELECT 1 FROM admitted_by x WHERE x.licence = ?1 AND x.person = s.person)";
      const keep = b.orgDesks ? [] : [
        /* Whom an administrator's order named, and the organisation seats too, is named from now on as the others are: that order withdrawn takes it back no more (namedGone). */
        c.db.prepare("UPDATE people_orders SET was = json_remove(was, '$.n', '$.f.was.n', '$.t.was.n') WHERE licence = ?1 AND instr(was, '\"n\":true') > 0 AND person IN (SELECT s.person " + BY_ORG + ")")
          .bind(mine.licence, c.now, DAY, PERSON.length, PERSON), /* plant:set-names-ordered */
        c.db.prepare("INSERT INTO admits (licence, provider, org) SELECT ?1, s.provider, ?5 || s.person " + SEATED + " ON CONFLICT DO NOTHING")
          .bind(mine.licence, c.now, DAY, PERSON.length, PERSON), /* plant:set-keep */
        c.db.prepare("INSERT INTO admitted_by (licence, person, lead, placed_at, put_at) SELECT ?1, s.person, ?6, ?2, ?2 " + SEATED + " ON CONFLICT DO NOTHING")
          .bind(mine.licence, c.now, DAY, PERSON.length, PERSON, mine.person),
      ];
      await c.db.batch(keep.concat([c.db.prepare("UPDATE licences SET org_desks = ?2 WHERE id = ?1").bind(mine.licence, b.orgDesks ? 1 : 0), /* plant:set-write */
        adminAct(c, mine, "licence/set", { what: b.orgDesks ? "orgDesks:on" : "orgDesks:off" })]));
      return answer(200, { ok: true, orgDesks: b.orgDesks });
    },

    /* A PERSON'S OWN COMPUTERS (Account's "Signed in on"): every Studio key bound to the person of the key that signs, newest seen first, each
       by a handle of its own (keyHandle), never its key, each computer by its own key and an earlier Studio by the leader's (keysOf), with the platform it named, its own last proof and its last quiet check, and `you`
       on the one that asks. Only a key whose own proof and its person's seat stand (provedKey) is answered; any other is asked to sign in. */
    async "keys/list"(c) {
      const b = c.body;
      if (!exactly(b, ["lead", "t", "sig"]) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.keysListBytes({ lead: b.lead, t: b.t }), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const me = (await provedKey(c.db, b.lead, c.now)) || (await proofKey(c.db, b.lead, c.now));
      if (!me) return signinAgain(); /* plant:keys-list-proved */
      const rows = (await keysOf(c.db, me.person)).results;
      const keys = [];
      for (const r of rows) keys.push(Object.assign({ key: await keyHandle(c.cfg, me.person, r.lead), platform: r.platform || null, signedIn: r.proved_at, seen: r.seen_at },
        r.lead === boundTo(c, b.lead) ? { you: true } : {}));
      return answer(200, { ok: true, keys });
    },

    /* SIGN OUT OF ONE COMPUTER (keys/end), through the release a key past its person's cap takes (releasedStatements): the key named freed,
       so its relay teams refuse it once the freed notice posted after this call reaches them (freedNotices), its doors and its binding
       gone, and its next check told it was released. `key` the signer's own public half is this computer's Sign out, which any key bound through a person may ask, proved or not. Another key, by the handle keys/list
       gave, only of the same person, only by a key whose own proof stands (provedKey), and only with a fresh interactive sign-in on the key
       that asks, as person/erase takes one: the token's nonce signinNonce of that key and the seed beside it, its iat within RENEW_IAT_MS,
       its person the key's own, spent once; without one the answer is "fresh". So a key still proved but stolen cannot sign the person's
       other computers out.
       A COMPUTER WITH A KEY OF ITS OWN is named by it: `key` the signer's `computer` is its own Sign out, and ends that computer alone
       (endComputer), `others` true where the person is signed in on another, whose teams' doors then stand. The leader's
       key named by a Studio that names no computer ends nothing while a computer signed in stands under it.
       `key` "others" ends every other computer of the person's at once, each as it would end alone, and answers how many: with no token, and only
       from a computer its own person signed in on in the browser within FRESH_MS (freshWithin), under the key it signed in with. A leader's key that holds a
       team's door stands, so no team loses its door before it is handed over. `desks` signs out the person's desks on every licence too (desksOut). */
    async "keys/end"(c) {
      const b = c.body;
      const fresh = b.idToken !== undefined, self = boundTo(c, b.lead);
      if (!exactly(b, ["key", "lead", "t", "sig"], ["provider", "idToken", "seed", "desks"]) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))
          || (b.desks !== undefined && (b.desks !== true || b.key !== "others"))
          || !(b.key === self || b.key === "others" || KEY_HANDLE_RE.test(String(b.key))) || (b.provider !== undefined) !== fresh || (b.seed !== undefined) !== fresh
          || (fresh && (typeof b.provider !== "string" || !/^[a-z][a-z0-9-]{1,30}$/.test(b.provider) || typeof b.idToken !== "string" || !HEX64.test(String(b.seed))))
          || (fresh && (b.key === self || b.key === "others"))) return malformed();
      const tokenHash = fresh ? await Q.tokenHash(b.idToken) : undefined;
      const no = await signedOk(c.db, c.cfg, Q.keysEndBytes({ key: b.key, lead: b.lead, t: b.t, provider: b.provider, tokenHash, seed: b.seed, desks: b.desks }), b.lead, b.sig, b.t, c.now); /* plant:keys-end-signed */
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (b.key === self && c.own.row) {
        const out = await endComputer(c.db, c.own.row.person, c.own.row.key, c.now);
        return answer(200, Object.assign({ ok: true, ended: out.ended }, out.others ? { others: true } : {}));
      }
      if (b.key === b.lead) {
        if ((await c.db.prepare("SELECT NOT " + NO_COMPUTER("?1") + " AS h").bind(b.lead).first()).h === 1) return answer(200, { ok: true, ended: false, others: true });
        const mine = await c.db.prepare("SELECT licence, person FROM bindings WHERE lead = ?1 AND person IS NOT NULL").bind(b.lead).first();
        if (!mine) {
          /* A key held by its administrator's proof alone, or by the administrator's card: Sign out ends that. */
          const gone = await c.db.prepare("DELETE FROM admin_proofs WHERE lead = ?1").bind(b.lead).run(); /* plant:keys-end-seatless */
          const card = await c.db.prepare("DELETE FROM directory_cards WHERE lead = ?1").bind(b.lead).run(); /* plant:keys-end-card */
          return answer(200, { ok: true, ended: gone.meta.changes > 0 || card.meta.changes > 0 });
        }
        await endKey(c.db, mine.person, mine.licence, b.lead, c.now);
        return answer(200, { ok: true, ended: true });
      }
      const me = (await provedKey(c.db, b.lead, c.now)) || (await proofKey(c.db, b.lead, c.now));
      if (!me || (c.own.row && c.own.lapsed)) return signinAgain(); /* plant:keys-end-proved */
      if (b.key === "others" && c.own.row && c.own.row.lead === b.lead && await freshWithin(c, "studio", c.own.row.key) === me.person) {
        let ended = 0;
        for (const r of (await keysOf(c.db, me.person)).results.filter(r => r.lead !== self)) {
          if (!r.computer && await c.db.prepare("SELECT 1 AS d FROM doors WHERE lead = ?1 LIMIT 1").bind(r.lead).first()) continue;
          if (!r.computer) await endKey(c.db, me.person, r.licence, r.lead, c.now);
          else if (!(await endComputer(c.db, me.person, r.lead, c.now)).ended) continue;
          ended++;
        }
        const on = b.desks ? (await c.db.prepare("SELECT licence FROM desk_keys WHERE person = ?1 UNION SELECT licence FROM seats WHERE person = ?1").bind(me.person).all()).results : [];
        if (on.length) await c.db.batch(on.flatMap(r => desksOut(c, r.licence, me.person)));
        return answer(200, { ok: true, ended });
      }
      if (!fresh) return answer(403, { ok: false, reason: "fresh" }); /* plant:keys-end-fresh */
      const providers = providersOf(c.env);
      if (!providers) return unavailable();
      const p = providers.get(b.provider);
      if (!p) return badToken();
      const j = await judgeToken(b.idToken, p, providers, c.now);
      if (!j) return badToken();
      if (j.nonce === null || j.nonce !== await Q.signinNonce(self, b.seed)) return badToken(); /* plant:keys-end-nonce */
      if (c.now - j.iat * 1000 > RENEW_IAT_MS) return badToken(); /* plant:keys-end-iat */
      if ((await personOf(c.cfg, j)).person !== me.person) return badToken(); /* plant:keys-end-whom */
      await requestsSeen(c, me.person, true); /* plant:request-keys-end */
      let target = null;
      for (const r of (await keysOf(c.db, me.person)).results.filter(r => r.lead !== self))
        if (await keyHandle(c.cfg, me.person, r.lead) === b.key) { target = r; break; } /* plant:keys-end-same-person */
      if (!target) return noSeatHere();
      if (!await spendOnly(c.db, await tokenSpend(c.cfg, tokenHash, j.exp), c.now)) return badToken(); /* plant:keys-end-once */
      if (target.computer) await endComputer(c.db, me.person, target.lead, c.now);
      else await endKey(c.db, me.person, target.licence, target.lead, c.now);
      return answer(200, { ok: true, ended: true });
    },

    /* SIGN OUT EVERYWHERE (signOutEverywhere): the owner or a co-administrator of an ordinary licence, as adminOf admits them on the licence the
       request names, or with their tokens a directory administrator, as its directory arm judges them, signs out each person named, by their
       pseudonym on the licence; an administrator themselves included, the owner by no co-administrator. Anyone else is answered as a key with
       no seat, and nothing is written. A directory administrator's request that names a licence other than the one its tenant's directory
       follows is answered "no-licence". */
    async "person/signout"(c) {
      const b = c.body, byToken = b.idToken !== undefined, rowOf = admin => P => adminAct(c, admin, "person/signout", { whom: P });
      /* With `each`, every person answered on their own (manyAct), on its own hour (LIMITS' "many") and under its own bytes. */
      const each = b.each === true, bytesOf = each ? [Q.personSignoutEachBytes, Q.personSignoutAdminEachBytes] : [Q.personSignoutBytes, Q.personSignoutAdminBytes];
      if (b.each !== undefined && !each) return malformed();
      if (each) c.kind = "many";
      const finish = admin => (each ? manyAct(c, admin, b.persons, signOutOn(c), (P, leader, key, waits) => signOutStatements(c, admin, P, waits).concat([rowOf(admin)(P)]))
        : signOutEverywhere(c, admin, b.persons, rowOf(admin)));
      if (!exactly(b, ["persons", "lead", "t", "sig"].concat(byToken ? ["provider", "idToken", "accessToken"] : []), (byToken ? ["seed"] : []).concat(each ? ["each"] : []))
          || !Array.isArray(b.persons) || b.persons.length < 1 || b.persons.length > SIGNOUT_PERSONS_MAX /* plant:everywhere-persons-max */
          || !b.persons.every(p => HEX64.test(String(p))) || new Set(b.persons).size !== b.persons.length
          || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig)) || (byToken && (typeof b.provider !== "string"
          || !/^[a-z][a-z0-9-]{1,30}$/.test(b.provider) || typeof b.idToken !== "string" || typeof b.accessToken !== "string"
          || (b.seed !== undefined && !HEX64.test(String(b.seed)))))) return malformed();
      if (byToken) {
        const g = await adminByToken(c, b, namedBytes(c, bytesOf[1]({ persons: b.persons, lead: b.lead, t: b.t, provider: b.provider,
          tokenHash: await Q.tokenHash(b.idToken), accessHash: await Q.tokenHash(b.accessToken), seed: b.seed })), c.ref);
        if (each && !g.no) return finish(g.admin);
        return g.no || signOutEverywhere(c, g.admin, b.persons, rowOf(g.admin)); /* plant:everywhere-by-token */
      }
      const no = await signedOk(c.db, c.cfg, namedBytes(c, bytesOf[0]({ persons: b.persons, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead, c.kind)) return slowDown();
      const admin = await adminOf(c, b.lead); /* plant:everywhere-gate */
      if (!admin) return gateRefused(c);
      return finish(admin);
    },

    /* THE ADMINISTRATOR'S CARD (decision 49, section 11.4): a token of a tenant whose licence follows Entra, holding Etiuda.Admin, read
       under the Studio key that signs: the licence's organisation as it names it, its seats of each kind bought and in use, the desks of
       its tenant signed in within its window and holding no seat (assigned beyond what was bought, or not yet seated), and its two
       dates. It binds nothing and takes no seat. The token answers once: a first sign-in's carries the nonce of the signing key and the
       seed, as signin's does; one with no seed is a refreshed one, issued within RENEW_IAT_MS. Its roles are the access token's
       (judgeAccess); the answer says `admin`, which Studio reads in place of any claim of its own. No role is "no-role"; a tenant with
       no such licence "no-licence"; no access token "access-token". */
    async "licence/admin"(c) {
      const b = c.body;
      if (!exactly(b, ["provider", "idToken", "lead", "t", "sig"], ["seed", "accessToken"]) || typeof b.provider !== "string"
          || !/^[a-z][a-z0-9-]{1,30}$/.test(b.provider) || typeof b.idToken !== "string" || !HEX64.test(String(b.lead))
          || !isT(b.t) || !HEX128.test(String(b.sig)) || (b.seed !== undefined && !HEX64.test(String(b.seed)))
          || (b.accessToken !== undefined && typeof b.accessToken !== "string")) return malformed();
      const tokenHash = await Q.tokenHash(b.idToken);
      const adminAccess = b.accessToken === undefined ? undefined : await Q.tokenHash(b.accessToken);
      const later = {}, no = await signedOk(c.db, c.cfg, await seedSigned(seed => (adminAccess === undefined ? Q.licenceAdminBytes({ provider: b.provider, tokenHash, lead: b.lead, t: b.t, seed })
        : Q.licenceAdminManagedBytes({ provider: b.provider, tokenHash, accessHash: adminAccess, lead: b.lead, t: b.t, seed })), b.seed, b.lead, b.sig, false), b.lead, b.sig, b.t, c.now, later);
      if (no) return unsigned(c, no);
      /* A replay of a validly signed call spends the address's backstop here, and its unsigned bucket below, but no key's hour. */
      if (await signedOver(c)) return slowDown();
      const providers = providersOf(c.env);
      if (!providers) return unavailable();
      const p = providers.get(b.provider);
      if (!p) return badToken();
      const j = await judgeToken(b.idToken, p, providers, c.now);
      if (!j) return badToken();
      if (b.seed !== undefined ? j.nonce === null || j.nonce !== await Q.signinNonce(boundTo(c, b.lead), b.seed)
        : c.now - j.iat * 1000 > RENEW_IAT_MS) return badToken(); /* plant:admin-token */
      const once = await seenOnce(c.db, later.digest, c.now); /* plant:admin-seen-later */
      if (once) return unsigned(c, once);
      if (await keyOnly(c, b.lead)) return slowDown();
      const s = await personOf(c.cfg, j);
      await requestsSeen(c, s.person, true); /* plant:request-admin */
      const ent = await entraLicence(c.db, s);
      const r = ent ? await rolesIn(b, p, j, c.now) : null;
      if (r && r.no) return r.no;
      const spentId = await tokenSpend(c.cfg, tokenHash, j.exp);
      /* The card's proof on this key (directoryOf), kept while the role holds, and written with the token's spending, so that a sign-out landing after it ends
         it. A refreshed token makes no computer known (computerProof), so one this person never signed in on in the browser gets no card. */
      const card = !!ent && !!r.roles && r.roles.has(ROLE.admin), fresh = b.seed !== undefined, named = !!c.own && !!c.own.computer;
      if (!await spendOnly(c.db, spentId, c.now, !card ? [] : computerProof(c, s.person, b.lead, fresh, undefined, spentId).concat([statementOf(c.db, q => {
        const K = q(b.lead), P = q(s.person);
        return "INSERT INTO directory_cards (lead, licence, person, proved_at) SELECT " + [K, q(ent.id), P, q(c.now)].join(", ") + " WHERE " + unspent(spentId)(q) + (named ? " AND " + COMPUTER_STANDS(q(c.own.computer), P, K) : "")
          + " ON CONFLICT (lead) DO UPDATE SET licence = excluded.licence, person = excluded.person, proved_at = excluded.proved_at"; })]))) return badToken();
      if (!ent) return noLicence();
      if (card && !await computerStands(c, s.person, b.lead, fresh)) return signinAgain();
      /* Where the role does not hold, every card of the person ends, on any key. */
      if (!card) await c.db.prepare("DELETE FROM directory_cards WHERE person = ?1").bind(s.person).run(); /* plant:card-kept */
      if (!r.roles || !r.roles.has(ROLE.admin)) return answer(403, { ok: false, reason: "no-role" }); /* plant:admin-role */
      const waiting = await c.db.prepare("SELECT COUNT(DISTINCT d.person) AS n FROM person_desks d WHERE d.signed_at > ?2 "
        + "AND d.org IN (SELECT org FROM admits WHERE licence = ?1 AND substr(org, 1, ?4) <> ?5) "
        + "AND NOT EXISTS (SELECT 1 FROM seats s WHERE s.person = d.person AND s.licence = ?1 "
        + "AND ((s.seen_at > ?3 AND s.proved_at > ?2) OR s.proved_at = 0)) "
        /* Not waiting for this licence: a person whose desk seat sits on another licence, seen and proved (one this licence's removal moved
           to their own from before the turn; the test architect's low on b2803b8a). */
        + "AND NOT EXISTS (SELECT 1 FROM seats o WHERE o.person = d.person AND o.licence <> ?1 AND o.seen_at > 0 AND o.proved_at > 0)")
        .bind(ent.id, c.now - ENTRA_PROOF_MS, c.now - ent.grace_days * DAY, PERSON.length, PERSON).first();
      return answer(200, { ok: true, admin: true, licence: await refOf(c.cfg, ent.id), org: ent.org, seats: await seatCounts(c.db, ent, c.now), waiting: waiting.n,
        paidUntil: dayOf(ent.paid_until), updatesUntil: ent.updates_until, ...paidDays(ent) });
    },

    /* A PERSON ERASES WHAT THE SERVICE KEEPS ABOUT THEM (section 13; decision 50, condition (1): "the erase route
       proves the person exactly as a sign-in does and can never be used to erase somebody else"). The asker is a desk or a Studio,
       signing with its own key, and the person is the one a fresh ID token proves, never anyone the body names: the token's nonce
       must be signinNonce of that very key and the seed beside it, as a first sign-in's, its iat within RENEW_IAT_MS, and it answers
       once, spent before anything is erased. Then one batch, erase.mjs's, on every licence. The answer is counts and what stays,
       each with its end, and nothing about the person; a person the service holds nothing about is answered alike. */
    async "person/erase"(c) {
      const b = c.body;
      if (!exactly(b, ["provider", "idToken", "key", "seed", "t", "sig"]) || typeof b.provider !== "string"
          || !/^[a-z][a-z0-9-]{1,30}$/.test(b.provider) || typeof b.idToken !== "string" || !HEX64.test(String(b.key))
          || !HEX64.test(String(b.seed)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const tokenHash = await Q.tokenHash(b.idToken);
      const no = await signedOk(c.db, c.cfg, Q.personEraseBytes({ provider: b.provider, tokenHash, key: b.key, t: b.t }), b.key, b.sig, b.t, c.now); /* plant:erase-signed */
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.key)) return slowDown();
      const providers = providersOf(c.env);
      if (!providers) return unavailable();
      const p = providers.get(b.provider);
      if (!p) return badToken();
      const j = await judgeToken(b.idToken, p, providers, c.now);
      if (!j) return badToken();
      if (j.nonce === null || j.nonce !== await Q.signinNonce(boundTo(c, b.key), b.seed)) return badToken(); /* plant:erase-nonce */
      if (c.now - j.iat * 1000 > RENEW_IAT_MS) return badToken(); /* plant:erase-iat */
      const s = await personOf(c.cfg, j); /* plant:erase-whom */
      const spend = await tokenSpend(c.cfg, tokenHash, j.exp);
      if (!await spendOnly(c.db, spend, c.now)) return badToken(); /* plant:erase-once */
      const P = s.person, now = c.now;
      const one = async (sql, ...v) => (await c.db.prepare(sql).bind(...v).first()).n;
      const licences = await one("SELECT COUNT(*) AS n FROM (SELECT licence FROM seats WHERE person = ?1 UNION SELECT licence FROM desk_keys WHERE person = ?1 "
        + "UNION SELECT licence FROM bindings WHERE person = ?1 UNION SELECT licence FROM admitted_by WHERE person = ?1 OR lead = ?1 "
        + "UNION SELECT licence FROM lead_names WHERE person = ?1 UNION SELECT id FROM licences WHERE owner = ?1 "
        + "UNION SELECT licence FROM admits WHERE org = ?2 || ?1)", P, PERSON);
      const desks = await one("SELECT COUNT(*) AS n FROM (SELECT desk_key FROM desk_keys WHERE person = ?1 UNION SELECT desk_key FROM person_desks WHERE person = ?1)", P);
      const owned = await one("SELECT COUNT(*) AS n FROM licences WHERE owner = ?1 AND trial_ends IS NULL", P);
      /* WHAT STAYS, read from the rows and from the rules that purge them (purgeRetention), so the answer says no less than is kept (the test
         architect's read of the held integration, erasure part, finding 2). Each is {kept, until}: `until` the day its row goes as the rows
         stand now, or null where no day can be named yet; `while` names what keeps it past that day ("licence": a licence its rows go with,
         a year after it ends, may yet be renewed, which moves the day; "shared": another person's place on the same computer, after which
         ERASURE_DAYS run; "queue": past the first ERASED_MAX names of a licence, each night holds the rest ERASURE_DAYS more); `may` marks
         rows the service cannot tell were this person's, because by a ruling nothing links them to anyone (releases). A licence goes a year
         after it ends: its trial's end, its paid date, or for a refunded one the refund, as purgeRetention reads each. */
      const endOf = l => "CASE WHEN " + l + "refunded = 1 THEN COALESCE(" + l + "refunded_at, MIN(?2, CASE WHEN " + l + "trial_ends IS NOT NULL THEN " + l
        + "trial_ends ELSE " + l + "paid_until END)) WHEN " + l + "trial_ends IS NOT NULL THEN " + l + "trial_ends ELSE " + l + "paid_until END";
      const liveOf = l => "MAX(CASE WHEN " + l + "refunded = 0 THEN 1 ELSE 0 END)";
      const trial = await c.db.prepare("SELECT MAX(trial_ends) AS e FROM licences WHERE trial_unit IN (?1, ?2)").bind(PERSON + P, DESK_TRIAL + P).first(); /* plant:erase-desk-trial */
      /* The payer's row and binding stay while any subscription of theirs stands in pay_subs, which goes with its licence. */
      const paying = await c.db.prepare("SELECT MAX(" + endOf("l.") + ") AS e, " + liveOf("l.") + " AS live FROM pay_subs s JOIN licences l ON l.id = s.licence "
        + "WHERE s.person = ?1").bind(P, now).first(); /* plant:erase-payer-stays */
      const billed = await c.db.prepare("SELECT MAX(" + endOf("") + ") AS e, MAX(CASE WHEN refunded = 0 AND trial_ends IS NULL THEN 1 ELSE 0 END) AS live "
        + "FROM licences WHERE owner = ?1 AND email_hash <> ?3").bind(P, now, NO_KEY).first(); /* plant:erase-billed-stays */
      /* A Studio key released by DEVICES_PER_SEAT keeps its releases row RELEASE_KEEP_DAYS and, on a licence whose seats follow Entra, its
         mark until that licence goes (the rulings under decision 50); with no person on releases, those of a licence the person
         held a seat on are named as may-be-theirs: the releases there, and the marks there whose key nobody holds bound. */
      const leadOn = "SELECT licence FROM seats WHERE person = ?1";
      const released = await c.db.prepare("SELECT MAX(at) AS at FROM releases WHERE licence IN (" + leadOn + ")").bind(P).first(); /* plant:erase-released-stays */
      const marks = await c.db.prepare("SELECT MAX(" + endOf("l.") + ") AS e, " + liveOf("l.") + " AS live FROM entra_keys k JOIN licences l ON l.id = k.licence "
        + "WHERE k.licence IN (" + leadOn + ") AND l.seat_source = 'entra' AND k.lead NOT IN (SELECT lead FROM bindings)").bind(P, now).first(); /* plant:erase-marks-stays */
      /* The person's orders: those of a licence they own or a subscription of theirs paid for (orders.licence, which every writer of orders
         records since 0016), read before the erasure takes the ownership. Named by the purge's own rule (orderLastYear) and the orders
         hold, so the date is the one the purge will keep to: the later of their orders' last years, and the day after it ends. An order
         with no licence recorded, or whose licence has gone, belongs to nobody this service can name, and is not named here. */
      const theirOrders = await c.db.prepare("SELECT MAX(" + orderLastYear("o.") + ") AS y FROM orders o WHERE o.licence IN "
        + "(SELECT id FROM licences WHERE owner = ?1 UNION SELECT licence FROM pay_subs WHERE person = ?1)").bind(P).first(); /* plant:erase-orders-stays */
      const ordersHeld = await one("SELECT COUNT(*) AS n FROM purge_holds WHERE scope = ?1", ORDERS_HOLD) > 0;
      const until = now + ERASURE_MS;
      const kept = await c.db.prepare("SELECT address FROM persons WHERE person = ?1").bind(P).first();
      const stmts = eraseStatements({ person: q => q(P), until, keyUntil: now + KEY_FREED_MS, now, addressKey: kept ? await addressKeyed(c.cfg, kept.address) : null }).map(x => c.db.prepare(x.sql).bind(...x.values));
      const res = await c.db.batch(storeForms() ? stmts.concat(c.db.prepare("SELECT rt, code FROM stores WHERE ended_at > 0 AND person = ?1").bind(P)) : stmts);
      if (storeForms()) await postEnded(c.db, c.cfg, c.env, res[res.length - 1].results, now); /* plant:store-erase-post */
      /* The desks named to the leads, and those held back as shared (erasure's first two statements, as their own batch results count them). */
      const relay = res[0].meta.changes, sharedHeld = res[1].meta.changes; /* plant:erase-shared-stays */
      const queued = relay > 0 && await one("SELECT COUNT(*) AS n FROM (SELECT licence FROM erasures WHERE until > 0 AND licence IN (SELECT licence FROM erasures "
        + "WHERE until = ?1) GROUP BY licence HAVING COUNT(*) > ?2)", until, ERASED_MAX) > 0;
      const storeKept = await one("SELECT COUNT(*) AS n FROM stores WHERE person = ?1 AND ended_at > 0", P); /* plant:store-erase-stays */
      const stays = [];
      const along = (o, live) => (live ? Object.assign(o, { while: "licence" }) : o);
      if (trial && trial.e !== null) stays.push({ kept: "trial-had", until: dayOf(trial.e + RETENTION_MS) });
      if (paying && paying.e !== null) stays.push(along({ kept: "payer", until: dayOf(paying.e + RETENTION_MS) }, paying.live === 1));
      if (billed && billed.e !== null) stays.push(along({ kept: "licence-email", until: dayOf(billed.e + RETENTION_MS) }, billed.live === 1));
      if (relay > 0) stays.push(queued ? { kept: "relay-desks", until: dayOf(until), while: "queue" } : { kept: "relay-desks", until: dayOf(until) });
      if (sharedHeld > 0) stays.push({ kept: "relay-desks-shared", until: null, while: "shared" });
      if (storeKept > 0) stays.push({ kept: "store-end", until: dayOf(now + REMOVAL_MS) });
      if (released && released.at !== null) stays.push({ kept: "released-keys", until: dayOf(released.at + RELEASE_KEEP_MS), may: true });
      if (theirOrders && theirOrders.y !== null) {
        const o = { kept: "orders", until: (Number(theirOrders.y) + 1) + "-01-01" };
        stays.push(ordersHeld ? Object.assign(o, { while: "hold" }) : o); /* plant:erase-orders-hold */
      }
      if (marks && marks.e !== null) stays.push(along({ kept: "released-key-marks", until: dayOf(marks.e + RETENTION_MS), may: true }, marks.live === 1));
      return answer(200, { ok: true, erased: { licences, desks }, owned, stays });
    },

    /* A PERSON'S STORE GRANT AND STORE CERTIFICATE, to a desk its person's own sign-in seated within STORE_PROOF_MS: a store grant for S,
       naming the person's code, running to the seat's licence end within the relay's span, paid where the licence is; and this desk's
       store certificate for a day. The relay team id is kept as the person's store; one kept for another person or another S
       is refused; a desk that made this store because the folder held none (replace) ends the person's other live stores. */
    async "store/grant"(c) {
      const b = c.body;
      if (!exactly(b, ["desk", "rt", "lead", "t", "sig"], ["company", "replace"]) || !HEX64.test(String(b.desk)) || !DOOR_RT_RE.test(String(b.rt))
          || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig)) || (b.company !== undefined && b.company !== true)
          || (b.replace !== undefined && b.replace !== true)) return malformed();
      if (!storeForms()) return unavailable();
      const no = await signedOk(c.db, c.cfg, Q.storeGrantBytes({ desk: b.desk, rt: b.rt, lead: b.lead, t: b.t, company: b.company, replace: b.replace }), b.desk, b.sig, b.t, c.now); /* plant:store-grant-signed */
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.desk)) return slowDown();
      const seat = await storeSeat.desk(c, b);
      if (!seat) return signinAgainStore(); /* plant:store-grant-seat */
      const trial = seat.trial_ends !== null && seat.trial_ends !== undefined;
      const until = Math.min(trial ? seat.trial_ends : seat.paid_until, c.now + grantMax, c.cfg.delegation.until);
      if (!(until > c.now)) return unavailable(); /* plant:store-grant-until */
      const held = { person: seat.person, code: seat.code };
      /* A STORE KEEPS THE KIND AND THE LICENCE IT WAS MADE WITH: a company store is the
         licence's it was made on and follows its person's seat there, and a person's own is no licence's. A store made on a trial goes first to
         the paid licence that took the trial's place (STORE_MOVES), so of two computers asking at once the second finds it there. The row is
         written where none is kept, one the count ended is open again, its person seated now and its relay not yet told, then it is judged as
         kept, so the judgement and the row are one: another person's store, another S, an ended store, the other kind, or a company store
         asked from a seat on another licence is refused, and a refusal makes and ends nothing. */
      const licence = b.company === true ? seat.id : null;
      let replaces = false;
      replaces = b.replace === true; /* plant:store-grant-replace-only */
      const kind = licence === null ? "own" : "company"; /* a team leader's own copy is no desk's to ask */
      const sameOwner = "stores.kind = '" + kind + "' AND EXISTS (SELECT 1 FROM stores s WHERE s.rt = ?1 AND s.person = ?2 AND s.lead = ?3 AND s.ended_at = 0 AND s.licence IS ?4 AND s.kind = '" + kind + "') AND " + STORE_UNNAMED;
      const res = await c.db.batch([
        c.db.prepare(STORE_MOVES + " AND rt = ?1 AND person = ?2").bind(b.rt, held.person), /* plant:store-trial-grant */
        c.db.prepare(STORE_KEPT).bind(b.rt, held.person, held.code, b.lead, licence, c.now, trial ? 1 : 0, kind),
        c.db.prepare("SELECT person, lead, ended_at, licence, kind FROM stores WHERE rt = ?1").bind(b.rt),
      ].concat(replaces && storeForms() ? [c.db.prepare("UPDATE stores SET ended_at = ?5, unseated_at = 0 WHERE " + STORE_OPEN + " AND person = ?2 AND rt <> ?1 AND "
        + sameOwner + " RETURNING rt, code").bind(b.rt, held.person, b.lead, licence, c.now)] : [])); /* plant:store-grant-replaces */
      const kept = res[2].results[0] || null; /* plant:store-grant-as-kept */
      if (!kept || kept.person !== held.person || kept.lead !== b.lead) return answer(403, { ok: false, reason: "store" }); /* plant:store-grant-owner */
      if (kept.licence !== licence) return answer(403, { ok: false, reason: "store" }); /* plant:store-grant-kind */
      if (kept.kind !== kind) return answer(403, { ok: false, reason: "store" });
      if (kept.ended_at > 0) return answer(403, { ok: false, reason: "ended" }); /* plant:store-grant-ended */
      /* Only a desk that made this store because the folder held none says it replaces the person's others; any other grant, two
         computers racing to set up included, ends nothing (the desk adopts the store the folder holds and never asks for its own). */
      if (replaces && storeForms()) await postEnded(c.db, c.cfg, c.env, res[3].results, c.now);
      const grant = { kind: "etiuda-store-grant", format: 1, lead: b.lead, mark: await storeMarkOf(c.cfg, held.code), issued: c.now, until, paid: !trial, via: c.cfg.delegation,
        sig: { alg: GRANT_SIG_ALG, keyId: c.cfg.delegation.key.id, value: "" } };
      grant.sig.value = await signHex(c.cfg, rules.grantBytes(grant));
      const why = rules.grantWhy(grant, b.lead, c.now, roots);
      if (why !== null) throw new Error("a store grant the relay would refuse: " + why);
      const store = await storeCertFor(c.cfg, b.desk, held.code, c.now); /* plant:store-cert-hand */
      return answer(200, { ok: true, grant, store });
    },

    /* A PERSON ENDS THEIR STORE EVERYWHERE, from a desk signed in as them: the store-end notice is posted for that relay team where it is
       the person's open store. Such a desk is answered alike whether or not it was, so the answer tells nothing of anyone else's store. A desk
       that holds no place now ends nothing and is refused "signin", so it keeps the end owed and asks again once its person has signed in. */
    async "store/end"(c) {
      const b = c.body;
      if (!exactly(b, ["desk", "rt", "t", "sig"]) || !HEX64.test(String(b.desk)) || !DOOR_RT_RE.test(String(b.rt)) || !isT(b.t)
          || !HEX128.test(String(b.sig))) return malformed();
      if (!storeForms()) return unavailable();
      const no = await signedOk(c.db, c.cfg, Q.storeEndBytes({ desk: b.desk, rt: b.rt, t: b.t }), b.desk, b.sig, b.t, c.now); /* plant:store-end-signed */
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.desk)) return slowDown();
      const held = await storeSeat.place(c, b);
      if (!held) return signinAgainStore(); /* plant:store-end-signin */
      await endStores(c.db, c.cfg, c.env, "person = ?1 AND rt = ?2 AND kind <> 'lead'", [held.person, b.rt], c.now); /* plant:store-end-person */
      return answer(200, { ok: true });
    },

    /* A STUDIO IN ITS PERSON'S STORE: the store grant and a store certificate for the Studio's own key at the store (desk), asked by the
       Studio's signing key (lead), which a sign-in bound to its person. Only while that person holds their seat, proved and not lapsed, on a
       running licence, whether or not they lead a team: a seat freed, or a sign-in that seated nobody, is handed no certificate, so its
       Studio opens no session at the store and reads nothing of what the store carries. The store row is judged as store/grant
       judges it, so a store kept for another person, another S or the other kind is refused "store". With kind "lead" it is the store of the team
       leader's own copy. */
    async "store/studio"(c) {
      const b = c.body;
      if (!exactly(b, ["lead", "desk", "rt", "store", "t", "sig"], ["company", "replace", "kind"]) || (b.kind !== undefined && (b.kind !== "lead" || b.company !== undefined)) || !HEX64.test(String(b.lead)) || !HEX64.test(String(b.desk))
          || b.desk === b.lead || !DOOR_RT_RE.test(String(b.rt)) || !HEX64.test(String(b.store)) || !isT(b.t) || !HEX128.test(String(b.sig))
          || (b.company !== undefined && b.company !== true) || (b.replace !== undefined && b.replace !== true)) return malformed();
      if (!storeForms()) return unavailable();
      const no = await signedOk(c.db, c.cfg, Q.storeStudioBytes({ lead: b.lead, desk: b.desk, rt: b.rt, store: b.store, t: b.t, company: b.company, replace: b.replace, kind: b.kind }), b.lead, b.sig, b.t, c.now); /* plant:store-studio-signed */
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const seat = await storeSeat.studio(c, b);
      if (!seat) return signinAgainStore();
      const trial = seat.trial_ends !== null && seat.trial_ends !== undefined;
      const until = Math.min(trial ? seat.trial_ends : seat.paid_until, c.now + grantMax, c.cfg.delegation.until);
      if (!(until > c.now)) return unavailable(); /* plant:store-studio-until */
      const held = { person: seat.person, code: seat.code };
      const licence = b.company === true ? seat.id : null, kind = b.kind === "lead" ? "lead" : licence === null ? "own" : "company";
      const sameOwner = "stores.kind = '" + kind + "' AND EXISTS (SELECT 1 FROM stores s WHERE s.rt = ?1 AND s.person = ?2 AND s.lead = ?3 AND s.ended_at = 0 AND s.licence IS ?4 AND s.kind = '" + kind + "') AND " + STORE_UNNAMED;
      const res = await c.db.batch([
        c.db.prepare(STORE_MOVES + " AND rt = ?1 AND person = ?2").bind(b.rt, held.person), /* plant:store-trial-studio */
        c.db.prepare(STORE_KEPT).bind(b.rt, held.person, held.code, b.store, licence, c.now, trial ? 1 : 0, kind),
        c.db.prepare("SELECT person, lead, ended_at, licence, kind FROM stores WHERE rt = ?1").bind(b.rt),
      ].concat(b.replace === true ? [c.db.prepare("UPDATE stores SET ended_at = ?5, unseated_at = 0 WHERE " + STORE_OPEN + " AND person = ?2 AND rt <> ?1 AND "
        + sameOwner + " RETURNING rt, code").bind(b.rt, held.person, b.store, licence, c.now)] : []));
      const kept = res[2].results[0] || null;
      if (!kept || kept.person !== held.person || kept.lead !== b.store || kept.licence !== licence || kept.kind !== kind) return answer(403, { ok: false, reason: "store" }); /* plant:store-studio-owner */
      if (kept.ended_at > 0) return answer(403, { ok: false, reason: "ended" }); /* plant:store-studio-ended */
      if (b.replace === true) await postEnded(c.db, c.cfg, c.env, res[3].results, c.now);
      const grant = { kind: "etiuda-store-grant", format: 1, lead: b.store, mark: await storeMarkOf(c.cfg, held.code), issued: c.now, until, paid: !trial, via: c.cfg.delegation,
        sig: { alg: GRANT_SIG_ALG, keyId: c.cfg.delegation.key.id, value: "" } };
      grant.sig.value = await signHex(c.cfg, rules.grantBytes(grant));
      const why = rules.grantWhy(grant, b.store, c.now, roots);
      if (why !== null) throw new Error("a store grant the relay would refuse: " + why);
      const store = await storeCertFor(c.cfg, b.desk, held.code, c.now); /* plant:store-studio-cert */
      return answer(200, { ok: true, grant, store });
    },

    /* THE KEYS OF A PERSON'S COPY, KEPT WITH THEIR ACCOUNT: `kind`'s row read, created, replaced or ended, the person and their seat judged as
       store/grant judges a desk and store/studio a Studio, and an end from a desk as store/end judges one. The answer says where the row stands
       ({rev, rt, ended}); its keys are beside it only for a computer its own person signed in on in the browser within FRESH_MS, and "sealed"
       stands in their place otherwise. A Studio's names its computer, always (computerNo, COMPUTER_ALWAYS), so a leader's key alone is handed nothing.
       A create needs no live row, and a replace or an end the version it rests on (base), so of two computers at once one is refused and told
       what stands. A row that does not open is "unavailable", never an absent one. */
    async "store/keys"(c) {
      const b = c.body, studio = b.from === "studio", gives = b.act === "create" || b.act === "replace", rests = b.act === "replace" || b.act === "end";
      if (!exactly(b, ["from", "key", "kind", "act", "t", "sig"].concat(gives ? ["keys"] : [], rests ? ["base"] : [], studio ? ["computer", "csig"] : []))
          || (b.from !== "desk" && !studio) || !["read", "create", "replace", "end"].includes(b.act) || !COPY_KINDS.includes(b.kind)
          || (b.kind === "lead" && !studio) || !HEX64.test(String(b.key)) || (gives && !copyKeysOk(b.keys, onTestService(c.env))) || (rests && !isT(b.base))
          || (studio && (!HEX64.test(String(b.computer)) || !HEX128.test(String(b.csig)))) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const keep = keepOf(c.env);
      if (!keep || !storeForms()) return unavailable();
      const no = await signedOk(c.db, c.cfg, Q.storeKeysBytes(b), b.key, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.key)) return slowDown();
      const seat = studio ? await storeSeat.studio(c, { lead: b.key }) : await (b.act === "end" ? storeSeat.place : storeSeat.desk)(c, { desk: b.key });
      if (!seat) return signinAgainStore();
      const P = seat.person, licence = b.kind === "company" ? seat.id : null, fresh = await freshWithin(c, b.from, studio ? b.computer : b.key) === P;
      if (licence !== null) await storeKeysMoved(c.db, keep, P);
      const rowNow = () => c.db.prepare("SELECT person, kind, licence, rt, rev, sealed, sealed_by, ended_at FROM store_keys WHERE person = ?1 AND kind = ?2 AND licence IS ?3").bind(P, b.kind, licence).first();
      const row = await rowNow(), live = !!row && row.ended_at === 0;
      const stands = r => ({ rev: r ? r.rev : 0, rt: r ? r.rt : null, ended: !!r && r.ended_at > 0 });
      const since = async reason => answer(409, Object.assign({ ok: false, reason }, stands(await rowNow())));
      if (b.act === "read") {
        const handed = async () => (b.kind === "lead" ? { handed: await handedOf(c, P) } : {});
        if (!live) return answer(200, Object.assign({ ok: true }, stands(row), await handed()));
        const keys = await openKeep(keep, storeKeysBound(row), row.sealed, row.sealed_by);
        if (!keys) return unavailable();
        if (!fresh) return answer(200, Object.assign({ ok: true }, stands(row), { sealed: true }, await handed()));
        if (b.kind === "lead") await c.db.prepare("INSERT INTO store_key_uses (person, computer, at) VALUES (?1, ?2, ?3)").bind(P, b.computer, c.now).run();
        return answer(200, Object.assign({ ok: true }, stands(row), { keys }, await handed()));
      }
      if (b.act === "create") {
        if (live) return since("taken");
        const rev = (row ? row.rev : 0) + 1, made = await sealKeep(keep, storeKeysBound({ person: P, kind: b.kind, licence, rev }), b.keys);
        const put = await c.db.prepare("INSERT INTO store_keys (person, kind, licence, rt, rev, sealed, sealed_by, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8) "
          + "ON CONFLICT (person, kind, IFNULL(licence, 0)) DO UPDATE SET rt = excluded.rt, rev = excluded.rev, sealed = excluded.sealed, sealed_by = excluded.sealed_by, at = excluded.at, "
          + "ended_at = 0, unseated_at = 0 WHERE store_keys.ended_at > 0 AND store_keys.rev = excluded.rev - 1").bind(P, b.kind, licence, b.keys.rt, rev, made.sealed, made.by, c.now).run();
        return put.meta.changes === 1 ? answer(200, { ok: true, rev, rt: b.keys.rt, ended: false }) : since("taken");
      }
      if (!fresh) return answer(403, { ok: false, reason: "fresh" });
      if (!live || row.rev !== b.base) return since("moved");
      const rev = b.base + 1, AT = "person = ?1 AND kind = ?2 AND licence IS ?3", SINCE = " AND EXISTS (SELECT 1 FROM store_keys k WHERE k.person = ?1 AND k.kind = ?2 AND k.licence IS ?3 AND k.rev = ?4 ";
      const END = "UPDATE stores SET ended_at = ?6, unseated_at = 0 WHERE " + STORE_OPEN + " AND person = ?1 AND kind = ?2 ";
      let res;
      if (b.act === "replace") {
        const made = await sealKeep(keep, storeKeysBound({ person: P, kind: b.kind, licence, rev }), b.keys);
        res = await c.db.batch([
          c.db.prepare("UPDATE store_keys SET rev = ?4, rt = ?5, sealed = ?6, sealed_by = ?7, at = ?8 WHERE " + AT + " AND rev = ?4 - 1 AND ended_at = 0")
            .bind(P, b.kind, licence, rev, b.keys.rt, made.sealed, made.by, c.now),
          /* The person's former store goes here, once their keys name another that stands. */
          c.db.prepare(END + "AND " + STORE_UNNAMED + SINCE + "AND k.rt = ?5) AND EXISTS (SELECT 1 FROM stores n WHERE n.rt = ?5 AND n.person = ?1 AND n.kind = ?2 AND n.ended_at = 0) RETURNING rt, code")
            .bind(P, b.kind, licence, rev, b.keys.rt, c.now),
        ]);
      } else {
        const TEAMS = LEADS_A_TEAM("store_keys");
        if (b.kind === "lead" && (await c.db.prepare("SELECT " + TEAMS + " AS t FROM store_keys WHERE " + AT).bind(P, b.kind, licence).first()).t) return answer(409, { ok: false, reason: "teams" });
        res = await c.db.batch([
          c.db.prepare("UPDATE store_keys SET rev = ?4, sealed = '', sealed_by = 0, at = ?5, ended_at = ?5 WHERE " + AT + " AND rev = ?4 - 1 AND ended_at = 0" + (b.kind === "lead" ? " AND NOT " + TEAMS : ""))
            .bind(P, b.kind, licence, rev, c.now),
          c.db.prepare(END + "AND rt = ?5" + SINCE + "AND k.ended_at = ?6) RETURNING rt, code").bind(P, b.kind, licence, rev, row.rt, c.now),
        ]);
      }
      if (res[0].meta.changes !== 1) return since("moved");
      await postEnded(c.db, c.cfg, c.env, res[1].results, c.now);
      return answer(200, { ok: true, rev, rt: b.act === "end" ? row.rt : b.keys.rt, ended: b.act === "end" });
    },

    /* A SIGNED-IN PERSON ASKS A LEAD (the one act; a newcomer presses once to ask,
       even when there is only one lead. That press is what sends their name and address to the lead, so it's the moment they agree to share
       them). Signed by the asking desk or Studio key, naming the licence by its public reference, the lead by the pseudonym the sign-in answer
       named them by, and a team of that lead's or none. The licence is one the person may ask (askable). Their press completes what a lead has
       pressed already, an invitation to them there or an Accept that waits for them, in one batch; otherwise the ask is kept, one open per person
       per licence, a new one replacing it (askOrTake). A desk's press naming its own person and a team they lead joins that team (joinOwn). Anyone else, and a lead or team not of that licence, is answered as a key with no seat; a press
       on an invitation that may not take them off the licence they sit on, "cannot-join". */
    async "ask"(c) {
      const b = c.body;
      if (!exactly(b, ["kind", "key", "licence", "lead", "t", "sig"], ["team"]) || (b.kind !== "desk" && b.kind !== "studio") || !HEX64.test(String(b.key))
          || !REF_RE.test(String(b.licence)) || !HEX64.test(String(b.lead)) || (b.team !== undefined && !DOOR_TEAM_RE.test(String(b.team)))
          || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.askBytes({ kind: b.kind, key: b.key, licence: b.licence, lead: b.lead, team: b.team, t: b.t }), b.key, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.key)) return slowDown();
      const who = await askerOf(c.db, c.cfg, b.kind, b.key, c.now);
      if (!who) return noSeatHere(); /* plant:ask-who */
      const own = await joinOwn(c, who, b);
      if (own) return own;
      const again = await askedAgain(c, who, b);
      if (again) return again;
      const lic = (await askable(c.db, c.cfg, who, c.now, onTestService(c.env))).find(x => x.ref === b.licence);
      /* The invitation spent by a first press of theirs, from this computer or another, the next is answered as it was. */
      if (!lic && await joinedOn(c, who.person, b)) return answer(200, { ok: true, state: "accepted" });
      if (!lic) return noSeatHere(); /* plant:ask-licence */
      const member = lic.source === "entra";
      const lead = member ? await inviterNamed(c, lic, who, b.lead) : await leadNamed(c.db, c.cfg, lic, b.lead);
      if (!lead && await joinedOn(c, who.person, b)) return answer(200, { ok: true, state: "accepted" });
      if (!lead || lead === who.person) return noSeatHere();
      if (b.team !== undefined && !await leadsTeam(c.db, lead, b.team)) return noSeatHere(); /* plant:ask-team */
      return member ? joinTeam(c, who, lic, lead, b) : askOrTake(c, who, lic, lead, b);
    },

    /* AN ASK ENDED BEFORE IT TAKES EFFECT. A lead refuses one naming them, or the owner any on its licence, by its id ("refused"); or the asker
       takes theirs back ("Take it back", the design's 1.1), signed by the asking key under its own line, every ask of their person not accepted
       going, so their status reads gone.
       Answered alike whether or not there was one. */
    async "ask/refuse"(c) {
      const b = c.body;
      const back = b.ask === undefined;
      if ((back ? !exactly(b, ["kind", "key", "t", "sig"]) || (b.kind !== "desk" && b.kind !== "studio") || !HEX64.test(String(b.key))
          : !exactly(b, ["ask", "lead", "t", "sig"]) || !ASK_ID_RE.test(String(b.ask)) || !HEX64.test(String(b.lead))) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const signer = back ? b.key : b.lead;
      const no = await signedOk(c.db, c.cfg, namedBytes(c, back ? Q.askBackBytes({ kind: b.kind, key: b.key, t: b.t }) : Q.askRefuseBytes({ ask: b.ask, lead: b.lead, t: b.t })),
        signer, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, signer)) return slowDown();
      if (back) {
        const who = await askerOf(c.db, c.cfg, b.kind, b.key, c.now);
        if (who) await c.db.prepare("DELETE FROM asks WHERE person = ?1 AND state <> 'accepted'").bind(who.person).run(); /* plant:ask-back */
        return answer(200, { ok: true });
      }
      const isManaged = await managedKey(c.db, b.lead), mine = isManaged ? await managedLead(c.db, b.lead, c.now) : await leaderOrAdmin(c, b.lead);
      if (!mine) return isManaged ? managed() : gateRefused(c);
      const admin = isManaged ? null : await adminOf(c, b.lead, mine), again = await againAsk(c, b.ask, mine, admin);
      if (isManaged && !again) return managed();
      await c.db.batch([c.db.prepare("UPDATE asks SET state = 'refused', answered_at = ?1 WHERE id = ?2 AND licence = ?3 AND state IN ('open', 'offered') AND at > ?4 "
        + "AND (?6 = 1 OR " + ASK_FOR("asks", "?5") + ")").bind(c.now, b.ask, mine.licence, c.now - ASK_MS, mine.person, admin ? 1 : 0)].concat(admin ? [adminAct(c, admin, "ask/refuse", { what: b.ask, when: "changes() > 0" })] : [])); /* plant:refuse-lead */
      return answer(200, { ok: true });
    },

    /* A LEAD INVITES AN ADDRESS (the one act; the design's 1.1 and 2.1): a person who has not signed in yet, by their work address, kept for
       INVITE_DAYS as a keyed hash and never in the clear (board 1017's rule 5, addressKeyed), so the lead and the administrator see it pending
       by its handle (handleOf, answered here as `invite`), each Studio keeping beside the handle what it typed; on the lead's team or none. One
       per address and inviting lead, a lead's new one replacing its own. It holds no seat, and no sign-in takes it (by the chosen option B,
       where the invited member is seated only when they press Join): it waits, listed in `invited`, and the person's own Join (ask) takes it
       where the safeguard holds, else makes the request a lead confirms. Anyone else is answered as a key with no seat; an address out of shape is malformed. */
    async "invite"(c) {
      const b = c.body;
      if (!exactly(b, ["address", "lead", "t", "sig"], ["team", "person", "list", "lang"]) || (b.lang !== undefined && !LANGS.includes(b.lang)) || addressOf(b.address) !== b.address || (b.team !== undefined && !DOOR_TEAM_RE.test(String(b.team)))
          || (b.person !== undefined && !HEX64.test(String(b.person))) || (b.list !== undefined && b.list !== true)
          || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed(); /* plant:invite-shape */
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.inviteBytes({ address: b.address, team: b.team, lead: b.lead, t: b.t, person: b.person, list: b.list, lang: b.lang })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      /* Where the seats follow Entra, a lead holding Etiuda.Lead invites onto its own team (managedLead); the invitation is membership alone. */
      const isManaged = await managedKey(c.db, b.lead);
      const asker = isManaged ? await managedLead(c.db, b.lead, c.now) : await leaderOrAdmin(c, b.lead);
      if (!asker) return isManaged ? managed() : gateRefused(c);
      /* A team leader's invitation onto their own team is theirs, a co-administrator's role or not; anything else is in the owner's name. */
      const admin = isManaged ? null : await adminOf(c, b.lead, asker);
      const ownTeam = !isManaged && b.team !== undefined && await leadsTeam(c.db, asker.person, b.team); /* plant:invite-own-team */
      const mine = ownTeam ? asker : actsAs(asker, admin);
      if (b.team !== undefined && !await leadsTeam(c.db, mine.person, b.team)) return noSeatHere(); /* plant:invite-team */
      /* An address a person was removed with: the owner's or a co-administrator's invitation lifts the removal, a team leader's is "removed". */
      const removedAt = isManaged ? null : await c.db.prepare("SELECT person FROM licence_exclusions WHERE licence = ?1 AND address = ?2")
        .bind(mine.licence, await addressKeyed(c.cfg, b.address)).first();
      /* One of a pasted list lifts nobody's removal, an administrator's included: only an address typed alone does. */
      if (removedAt && admin && b.list === true) return removedAnswer({ listed: true }); /* plant:invite-list-removed */
      if (removedAt && !admin) return removedAnswer(); /* plant:invite-removed */
      const found = isManaged ? await invitableAt(c, mine.licence, b.address) : [];
      /* ...always onto a team: membership of one is all such an invitation gives. */
      if (isManaged && b.team === undefined) return managed(); /* plant:invite-managed-team */
      /* Nobody one may invite behind the address: a pick from the search is "gone"; an address typed alone is "managed" where someone signed in
         with it holds no Agent role, and "not-signed-in" where nobody has signed in with it. */
      if (isManaged && !found.length) {
        if (b.person !== undefined) return answer(409, { ok: false, reason: "gone" });
        return (await invitableAt(c, mine.licence, b.address, 0)).length ? managed() : answer(409, { ok: false, reason: "not-signed-in" }); /* plant:invite-not-signed-in */
      }
      /* WHOM AN INVITATION BINDS where the seats follow Entra: from the search, the person the lead picked (its pseudonym, `person`), only where that
         person is among those behind the address, any other pick refused "several"; typed, the one person behind the address, and where several
         are, none is guessed: "several". Nothing is ever kept by address instead. Elsewhere every invitation is by address and its vouched rule. */
      let named = null;
      if (isManaged && b.person !== undefined) {
        for (const p of found) if (await personOutOf(c.cfg, mine.licence, p) === b.person) named = p; /* plant:invite-pick */
        if (!named) return answer(409, { ok: false, reason: "several" });
      } else if (isManaged) {
        if (found.length !== 1) return answer(409, { ok: false, reason: "several" }); /* plant:invite-typed-several */
        named = found[0];
      }
      /* Where the service can write, an invitation is made only to whom it may (mayInvite); a colleague found above is one already. */
      const may = !mailSetup(c.env) || found.length > 0 || await mayInvite(c, mine.licence, b.address);
      if (!may) {
        const domain = asciiDomain(b.address.slice(b.address.lastIndexOf("@") + 1));
        return answer(409, Object.assign({ ok: false, reason: "domain", domain }, publicDomain(domain) ? { public: true } : {}));
      }
      /* ONE INVITATION PER INVITING LEAD WHERE THE SEATS FOLLOW ENTRA: another lead's invitation to the address is left as it is, the person
         choosing which to join (joinTeam ends the others), and a lead's own is renewed whole, its latest pick or address binding whom it binds.
         ELSEWHERE THE FIRST INVITATION STANDS (the ruling (b)): another lead's live invitation for this address on this licence
         is not replaced, the owner's included, unless the person declined it, and the refusal names whose it is (that lead's pseudonym and name), which Studio says in its own
         words; its author renews it. */
      const addressKey = await addressKeyed(c.cfg, b.address); /* plant:invite-keyed */
      const insert = "INSERT INTO invites (licence, address, lead, team, at, person) SELECT ?1, ?2, ?3, ?4, ?5, ?6 WHERE " + (isManaged ? "1" /* plant:invite-per-lead */
        : "NOT EXISTS (SELECT 1 FROM invites WHERE licence = ?1 AND address = ?2 AND lead <> ?3 AND declined_at = 0 AND at > ?5 - " + INVITE_MS + ")") /* plant:invite-first-stands */
        + " ON CONFLICT (licence, address, lead) DO UPDATE SET team = excluded.team, at = excluded.at, person = excluded.person, declined_at = 0"; /* plant:invite-again */
      /* Elsewhere another lead's invitation past its days goes in the same batch, so the next lead's is the only one kept. */
      const stale = isManaged ? [] : [c.db.prepare("DELETE FROM invites WHERE licence = ?1 AND address = ?2 AND lead <> ?3 AND at <= ?4 - " + INVITE_MS) /* plant:invite-lead-taken */
        .bind(mine.licence, addressKey, mine.person, c.now)];
      const res = await c.db.batch(stale.concat(removedAt ? [lifted(c.db, mine.licence, removedAt.person)] : [],
        [c.db.prepare(insert).bind(mine.licence, addressKey, mine.person, b.team === undefined ? null : b.team, c.now, named || null)]));
      if (res[res.length - 1].meta.changes !== 1) {
        const held = await c.db.prepare("SELECT i.lead AS lead, p.name AS name FROM invites i LEFT JOIN persons p ON p.person = i.lead WHERE i.licence = ?1 AND i.address = ?2 "
          + "AND i.lead <> ?3 AND i.declined_at = 0 AND i.at > ?4 ORDER BY i.at LIMIT 1").bind(mine.licence, addressKey, mine.person, c.now - INVITE_MS).first();
        return answer(409, Object.assign({ ok: false, reason: "already-invited" }, held ? { lead: await personOutOf(c.cfg, mine.licence, held.lead), /* plant:invite-held-named */
          name: typeof held.name === "string" ? held.name : null } : {}));
      }
      const sent = await inviteMail(c, { licence: mine.licence, lead: mine.person, by: asker.person, team: b.team, address: b.address, key: addressKey, lang: b.lang, listed: may === "listed", personal: may === "personal", bound: !!named });
      /* Whom an invitation went to: their pseudonym, and their name as their latest sign-in gave it, where one is kept. */
      const bound = named ? await c.db.prepare("SELECT name FROM persons WHERE person = ?1").bind(named).first() : null;
      return answer(200, Object.assign({ ok: true, invite: await handleOf(c.cfg, "desk", mine.licence, await addressKeyed(c.cfg, b.address)), until: c.now + INVITE_MS }, sent,
        named ? { person: await personOutOf(c.cfg, mine.licence, named), name: bound && typeof bound.name === "string" ? bound.name : null } : {})); /* plant:invite-bound-said */
    },

    /* A LEAD WITHDRAWS AN INVITATION it made, or the owner any on its licence, by the address as typed or, under its own signed line, by the
       handle invite and person/list answered (for a Studio that did not type it). Answered alike whether or not there was one. */
    async "invite/withdraw"(c) {
      const b = c.body;
      const byHandle = b.invite !== undefined;
      if ((byHandle ? !exactly(b, ["invite", "lead", "t", "sig"]) || !REF_RE.test(String(b.invite))
          : !exactly(b, ["address", "lead", "t", "sig"]) || addressOf(b.address) !== b.address) || !HEX64.test(String(b.lead)) || !isT(b.t)
          || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, byHandle ? Q.inviteWithdrawHandleBytes({ invite: b.invite, lead: b.lead, t: b.t })
        : Q.inviteWithdrawBytes({ address: b.address, lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      /* Where the seats follow Entra, its author's own (managedLead; no owner there, so `lead = ?3` alone holds). */
      const isManaged = await managedKey(c.db, b.lead);
      const mine = isManaged ? await managedLead(c.db, b.lead, c.now) : await leaderOrAdmin(c, b.lead);
      if (!mine) return isManaged ? managed() : gateRefused(c);
      const admin = isManaged ? null : await adminOf(c, b.lead, mine);
      let key = byHandle ? null : await addressKeyed(c.cfg, b.address);
      if (byHandle) {
        const rows = await c.db.prepare("SELECT address FROM invites WHERE licence = ?1 AND (lead = ?2 OR ?3 = 1)").bind(mine.licence, mine.person, admin ? 1 : 0).all();
        for (const r of rows.results) if (await handleOf(c.cfg, "desk", mine.licence, r.address) === b.invite) { key = r.address; break; } /* plant:withdraw-handle */
      }
      /* ONE ROW A PRESS, the one the asker's list shows for the address (INVITE_SHOWN), and the gate's row for that one while it stands. */
      const one = await c.db.prepare("SELECT lead, team FROM invites WHERE licence = ?1 AND address = ?2 AND at > ?5 AND (lead = ?3 OR ?4 = 1) ORDER BY " + INVITE_SHOWN("invites", "?3") + " LIMIT 1") /* plant:withdraw-invite */
        .bind(mine.licence, key, mine.person, admin ? 1 : 0, c.now - INVITE_MS).first();
      if (one) await c.db.batch((admin ? [adminAct(c, admin, "invite/withdraw", { team: one.team, when: "EXISTS (SELECT 1 FROM invites WHERE licence = ?1 AND address = ?9 AND lead = ?10 AND team IS ?6)", vals: [key, one.lead] })] : []) /* plant:gate-row-invite-withdraw */
        .concat([c.db.prepare("DELETE FROM invites WHERE licence = ?1 AND address = ?2 AND lead = ?3").bind(mine.licence, key, one.lead)]));
      return answer(200, { ok: true });
    },

    /* A TEAM LEADER TURNS DOWN AN INVITATION that cannot move them (invitedOf's `held`): on the licence `licence` names, from the leader `from`
       names by the pseudonym the notice gave, to that team and until that time, so one made since is never declined unseen; taken only where the
       safeguard holds. It is kept until its days end, for its leader's list to say
       declined, stops no other leader's invitation, and inviting again opens it anew. One no longer there answers "invite". */
    async "invite/decline"(c) {
      const b = c.body;
      if (!exactly(b, ["licence", "from", "team", "until", "lead", "t", "sig"]) || !REF_RE.test(String(b.licence)) || !HEX64.test(String(b.from)) || (b.team !== null && !DOOR_TEAM_RE.test(String(b.team)))
          || !isT(b.until) || !HEX64.test(String(b.lead)) || !isT(b.t)
          || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.inviteDeclineBytes(b), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const who = await askerOf(c.db, c.cfg, "studio", b.lead, c.now);
      if (!who) return noSeatHere(); /* plant:decline-who */
      const theirs = q => inviteFor(q, who, "invites") + " AND invites.team IS " + q(b.team) + " AND invites.at = " + q(b.until - INVITE_MS) /* plant:decline-seen */ + " AND invites.at > " + q(c.now - INVITE_MS) + " AND " + inviteSafe(q, who, "invites.licence", "invites"); /* plant:decline-safe */
      const rows = (await statementOf(c.db, q => "SELECT DISTINCT licence, lead FROM invites WHERE " + theirs(q)).all()).results;
      for (const r of rows) if (await refOf(c.cfg, r.licence) === b.licence && await personOutOf(c.cfg, r.licence, r.lead) === b.from) { /* plant:decline-whose */
        const res = await statementOf(c.db, q => "UPDATE invites SET declined_at = CASE WHEN declined_at > 0 THEN declined_at ELSE " + q(c.now) + " END WHERE licence = " + q(r.licence) + " AND lead = " + q(r.lead) + " AND " + theirs(q)).run();
        if (res.meta.changes) return answer(200, { ok: true });
      }
      return answer(409, { ok: false, reason: "invite" });
    },

    /* MOVE THE MEMBERS (moveMembers): the owner, or with their tokens the directory administrator, moves the members named of a team to
       another team leader; nothing else of the team changes. */
    async "team/move"(c) {
      const b = c.body, admin = b.idToken !== undefined;
      if (!exactly(b, ["team", "to", "persons", "lead", "t", "sig"].concat(admin ? ["provider", "idToken", "accessToken"] : []), admin ? ["target", "seed"] : ["target"])
          || !moveShaped(b) || !Array.isArray(b.persons) || b.persons.length < 1 || b.persons.length > MOVE_PERSONS_MAX /* plant:move-persons-max */
          || !b.persons.every(p => HEX64.test(String(p))) || new Set(b.persons).size !== b.persons.length) return malformed();
      if (admin) {
        const g = await adminByToken(c, b, Q.teamMoveAdminBytes(Object.assign({}, b, { tokenHash: await Q.tokenHash(b.idToken), accessHash: await Q.tokenHash(b.accessToken) })));
        return g.no || moveMembers(c, g.admin, b, false);
      }
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.teamMoveBytes(b)), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      return moveByOwner(c, b, false);
    },
    /* CHANGE TEAM LEADER: every member of the team moves to the new team leader, its outstanding invitations go with them, and the team is
       ended at its relay (team_ends), whoever led it, or nobody. */
    async "team/leader"(c) {
      const b = c.body, admin = b.idToken !== undefined, make = b.make === true;
      if (!exactly(b, ["team", "to", "lead", "t", "sig"].concat(admin ? ["provider", "idToken", "accessToken"] : []), (admin ? ["target", "seed"] : ["target"]).concat(make ? ["make"] : []))
          || !moveShaped(b) || (make && b.to === "-")) return malformed();
      /* Choosing someone who is not a team leader yet makes them one with the order (moveMaking); a directory decides its own leaders. */
      if (make) {
        if (admin) return managed();
        const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.teamLeaderMakeBytes(b)), b.lead, b.sig, b.t, c.now);
        if (no) return unsigned(c, no);
        if (await keyOver(c, b.lead)) return slowDown();
        return moveMaking(c, b);
      }
      if (admin) {
        const g = await adminByToken(c, b, Q.teamLeaderAdminBytes(Object.assign({}, b, { tokenHash: await Q.tokenHash(b.idToken), accessHash: await Q.tokenHash(b.accessToken) })));
        return g.no || moveMembers(c, g.admin, b, true);
      }
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.teamLeaderBytes(b)), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      return moveByOwner(c, b, true);
    },
    /* THE NEW TEAM LEADER'S STUDIO NAMES THE TEAM IT MADE for an order that named none: one of its person's own teams whose door stands (leadsNow).
       The order's members and invitations are placed on it, so that leader's list names them there and its watch lets their desks in, and
       the move door is handed from then. Named once; the same team again is answered as before. */
    async "move/team"(c) {
      const b = c.body;
      if (!exactly(b, ["order", "team", "lead", "t", "sig"]) || !ASK_ID_RE.test(String(b.order)) || !DOOR_TEAM_RE.test(String(b.team))
          || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.moveTeamBytes(b)), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const mine = await leadOf(c.db, b.lead, c.now);
      if (!mine) return noSeatHere();
      if (c.ref !== null && mine.licence !== await namedOf(c, b.lead)) return noSeatHere(); /* plant:move-team-named */
      const o = await c.db.prepare("SELECT o.team AS team, o.to_team AS to_team, o.whole AS whole, o.from_person AS former, CASE l.seat_source WHEN 'entra' THEN o.from_person ELSE l.owner END AS placed "
        + "FROM move_orders o JOIN licences l ON l.id = o.licence WHERE o.id = ?1 AND o.licence = ?2 AND o.to_person = ?3").bind(b.order, mine.licence, mine.person).first(); /* plant:move-team-own */
      if (!o || !await leadsNow(c.db, mine.licence, mine.person, b.team) || b.team === o.team) return noSeatHere(); /* plant:move-team-leads */
      if (o.to_team !== null) return o.to_team === b.team ? answer(200, { ok: true }) : answer(409, { ok: false, reason: "named", team: o.to_team });
      /* Named only while the order stands naming this team as the batch runs: one named elsewhere, put back or replaced meanwhile writes
         nothing here, its members and invitations left alone. Named, the order can no longer be put back (moveBack), so what it kept goes. */
      let done = null;
      try { done = await c.db.batch([
        c.db.prepare("UPDATE move_orders SET to_team = ?2 WHERE id = ?1 AND to_team IS NULL").bind(b.order, b.team),
        c.db.prepare("SELECT json(CASE WHEN EXISTS (SELECT 1 FROM move_orders WHERE id = ?1 AND to_team = ?2) THEN '0' ELSE 'named elsewhere meanwhile' END) AS ok")
          .bind(b.order, b.team), /* plant:move-team-back */
        c.db.prepare("DELETE FROM move_kept WHERE id = ?1").bind(b.order), /* plant:move-team-kept */
        /* Whoever leads the team left again goes nowhere with it; a whole team's keeps no row of theirs, as it ends. */
        leaderOff(c, mine.licence, o.team, o.whole === 1 ? null : mine.person), /* plant:move-team-led */
        ...["move_desks", "move_persons"].map(t => c.db.prepare("DELETE FROM " + t + " WHERE id = ?1 AND " + LEADS_IT(t + ".person", "?2", "?3")).bind(b.order, o.team, mine.licence)), /* plant:move-team-led-order */
        ...(o.whole === 1 && o.former !== null && o.former !== mine.person ? formerAlong(c, mine.licence, b.order, o, mine.person) : []), /* plant:move-team-former */
        c.db.prepare("UPDATE admitted_by SET team = ?4, placed_at = ?6 WHERE licence = ?1 AND lead = ?2 AND team = ?3 AND person IN (SELECT person FROM move_persons WHERE id = ?5)") /* plant:move-team-scope */
          .bind(mine.licence, mine.person, o.team, b.team, b.order, c.now), /* plant:move-team-members */
      ].concat(o.whole === 1 ? [c.db.prepare("UPDATE invites SET team = ?4 WHERE licence = ?1 AND lead = ?2 AND team = ?3").bind(mine.licence, mine.person, o.team, b.team), /* plant:move-team-invites */
        ...teamEnded(c, { licence: mine.licence, team: o.team, order: b.order, into: b.team }), /* plant:move-team-named-end */
        ...takesOnward(c, { licence: mine.licence, team: o.team, order: b.order, into: b.team, to: mine.person })] : [formerOff(c, mine.licence, o.team, b.order, mine.person)])); /* plant:move-team-off */
      } catch (e) {
        if (!/JSON/i.test(String(e && e.message))) throw e;
      }
      /* Named by another Studio, put back, or replaced by a later order, between the read and the batch: answered as it stands now, nothing ended. */
      if (done === null || done[0].meta.changes === 0) { /* plant:move-team-since */
        const now = await c.db.prepare("SELECT to_team FROM move_orders WHERE id = ?1").bind(b.order).first();
        if (!now) return noSeatHere();
        if (now.to_team !== b.team) return answer(409, { ok: false, reason: "named", team: now.to_team });
      }
      return answer(200, { ok: true });
    },
    /* THE NEW TEAM LEADER'S STUDIO SAYS IT TOOK A WHOLE TEAM'S CATALOG IN from a desk's hand-up, so no further desk is named to hand it up
       (HAND_NAMED). The first saying stands; a later one, or one for an order moving some members, is answered alike and changes nothing. */
    async "move/taken"(c) {
      const b = c.body;
      if (!exactly(b, ["order", "lead", "t", "sig"]) || !ASK_ID_RE.test(String(b.order)) || !HEX64.test(String(b.lead)) || !isT(b.t)
          || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.moveTakenBytes(b), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const mine = await leadOf(c.db, b.lead, c.now);
      if (!mine) return noSeatHere();
      const o = await c.db.prepare("SELECT whole FROM move_orders WHERE id = ?1 AND licence = ?2 AND to_person = ?3 AND (kept = 0 OR to_lead = ?4)").bind(b.order, mine.licence, mine.person, b.lead).first(); /* plant:move-taken-own */
      if (!o) return noSeatHere();
      await c.db.prepare("UPDATE move_orders SET hand_taken = ?2 WHERE id = ?1 AND whole = 1 AND hand_taken = 0").bind(b.order, c.now).run(); /* plant:move-taken-said */
      return answer(200, { ok: true });
    },

    /* A TEAM ENDED BY ITS OWN LEADER, as its record names them: the record ended, its doors gone and its relay told, so no computer sets a door
       of it again, and its open invitations gone, so nobody joins it. Whose members they are is not changed: each keeps their seat and their admission. A team another computer of the leader's
       still leads is not ended from here ("led", that key's handle and when it was last seen), nor one a whole order waits on ("moving"). A
       team that has ended is answered as ended; one recorded for nobody, or for another, as no team of theirs. */
    async "team/end"(c) {
      const b = c.body;
      if (!exactly(b, ["team", "lead", "t", "sig"]) || !DOOR_TEAM_RE.test(String(b.team)) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.teamEndBytes(b), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const mine = await leadOf(c.db, b.lead, c.now);
      if (!mine) return noSeatHere();
      const ENDED = " EXISTS (SELECT 1 FROM teams WHERE team = ?1 AND person = ?2 AND ended_at = ?3)";
      const done = await c.db.batch([
        c.db.prepare("UPDATE teams SET ended_at = ?3, ended_own = 1 WHERE team = ?1 AND person = ?2 AND ended_at = 0 " /* plant:team-end-own */
          + "AND NOT EXISTS (SELECT 1 FROM move_orders WHERE team = ?1 AND whole = 1 AND to_team IS NULL) "
          + "AND NOT EXISTS (" + LED_ELSEWHERE("?1", "?2", "?4", "?5") + ")").bind(b.team, mine.person, c.now, b.lead, c.now - PROOF_MS), /* plant:team-end-led */
        c.db.prepare("INSERT OR IGNORE INTO teams_ended (licence, team, at) SELECT licence, team, ?3 FROM teams WHERE team = ?1 AND licence IS NOT NULL AND" + ENDED).bind(b.team, mine.person, c.now),
        c.db.prepare("INSERT INTO team_ends (rt, url, licence, team, at) SELECT rt, url, COALESCE(licence, ?4), team, ?3 FROM teams WHERE team = ?1 AND rt IS NOT NULL AND" + ENDED
          + " ON CONFLICT (rt) DO UPDATE SET at = excluded.at, tries = 0, next_at = 0").bind(b.team, mine.person, c.now, mine.licence), /* plant:team-end-told */
        c.db.prepare("DELETE FROM doors WHERE team = ?1 AND" + ENDED).bind(b.team, mine.person, c.now),
        c.db.prepare("DELETE FROM invites WHERE team = ?1 AND" + ENDED).bind(b.team, mine.person, c.now), /* plant:team-end-invites */
      ]);
      if (done[0].meta.changes > 0) return answer(200, { ok: true });
      const held = await teamHeld(c, b.team, mine.person, b.lead, "end");
      return held ? held.answer : answer(409, { ok: false, reason: "moved" });
    },

    /* THE OFFERS OF CATALOGS TO TEAMS LED BY SOMEBODY ELSE, those over kept until the daily run takes them away. A team leader is answered the offers
       their own key made or was named in (`made`), those to a team they lead (`got`) and the licence's teams of other leaders (`teams`), each by
       its name and its leader's; an administrator who names the licence, every offer on it (`all`). `waiting`, where there is one, the invitations to that
       leader themselves which their role keeps them from taking (invitedOf). An offer to a team names its author's key and
       box to that team's leader alone, and the team's relay to its author alone; nobody is told anything of the people on a team. */
    async "catalog/offers"(c) {
      const b = c.body;
      if (!exactly(b, ["lead", "t", "sig"]) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, namedBytes(c, Q.catalogOffersBytes({ lead: b.lead, t: b.t })), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const mine = await leadOf(c.db, b.lead, c.now), admin = c.ref ? await adminOf(c, b.lead, undefined, READS) : null; /* plant:offers-admin */
      /* An author who leads no team any more still reads how their own offers ended, and nothing else. */
      const was = mine || admin ? null : await keySeated(c.db, b.lead, c.now);
      if (!mine && !admin && !(was && await c.db.prepare("SELECT 1 AS w FROM catalog_offers WHERE author = ?1 AND licence = ?2 LIMIT 1").bind(b.lead, was.licence).first())) return noSeatHere(); /* plant:offers-author-was */
      const L = (mine || admin || was).licence, P = mine ? mine.person : null;
      const who = mine ? await askerOf(c.db, c.cfg, "studio", b.lead, c.now) : null, waiting = who ? await invitedOf(c.db, c.env, c.cfg, who, c.now, true) : [];
      const rows = (await c.db.prepare(OFFER_ROWS + "WHERE o.licence = ?1 AND (?4 = 1 OR o.author = ?2 OR (?3 IS NOT NULL AND t.person = ?3 AND t.ended_at = 0)) ORDER BY (o.ended_at > 0), o.at DESC, o.id LIMIT " + OFFERS_SHOWN) /* plant:offers-standing-first */
        .bind(L, b.lead, P, admin && admin.licence === L ? 1 : 0).all()).results; /* plant:offers-mine */
      /* Standing ones take the places first, at most OFFERS_MAX of them, so only ended offers fall past OFFERS_SHOWN; said newest first. */
      rows.sort((x, y) => y.at - x.at || (x.id < y.id ? -1 : 1));
      const teams = was ? [] : (await c.db.prepare("SELECT DISTINCT t.team AS team, p.name AS leader, (t.person IS ?2) AS own FROM teams t JOIN doors d ON d.team = t.team AND d.licence = ?1 "
        + "JOIN persons p ON p.person = t.person WHERE t.licence = ?1 AND t.ended_at = 0 ORDER BY p.name, t.team").bind(L, P).all()).results; /* plant:offers-teams-all */
      const named = await teamNames(c.db, c.env, rows.concat(teams).map(r => [L, r.team])), keep = keepOf(c.env), keys = new Map();
      const said = await Promise.all(rows.map(async r => Object.assign({ offer: r.id, catalog: r.catalog, name: keep ? await openKeep(keep, catalogNameBound(r), r.sealed, r.sealed_by, keys) : null,
        team: r.team, label: named(L, r.team), leader: r.leader, author: r.author_name, via: r.via, at: r.at, accepted: r.accepted_at, ended: r.ended_at, by: r.ended_by })));
      const pick = (f, more) => said.flatMap((x, i) => !f(rows[i]) ? [] : [more ? Object.assign({}, x, more(rows[i])) : x]);
      return answer(200, Object.assign({ ok: true,
        made: pick(r => r.author === b.lead, r => Object.assign(r.via === "admin" ? { again: r.offered_name } : {}, r.accepted_at && !r.ended_at ? { rt: r.rt, url: r.url, leads: String(r.leads || "").split(",").filter(Boolean) } : {})), /* plant:offers-again */
        got: pick(r => P !== null && r.person === P && !r.team_ended, r => ({ key: r.author, box: r.box })), /* plant:offers-got */
        teams: teams.filter(r => r.own !== 1).map(r => ({ team: r.team, label: named(L, r.team), leader: r.leader })) },
        admin && admin.licence === L ? { all: said } : {}, waiting.length ? { waiting } : {}));
    },
    /* A CATALOG OFFERED: by its author, a team leader, under the name and the box their Studio gives; or by an administrator, who names an offer of
       that catalog its author has already made, so the key that publishes it is never an administrator's to say. The team stands on the same licence,
       is led by somebody else and has a door. One standing offer a team and catalog: the author's own is answered again, another's is "offered".
       With no room left, the author's own (OFFERS_AUTHOR_MAX) or the licence's, the answer is "offers-full", which blames no team. */
    async "catalog/offer"(c) {
      const b = c.body, also = b.offer !== undefined;
      if (!exactly(b, also ? ["offer", "team", "lead", "t", "sig"] : ["catalog", "name", "team", "box", "lead", "t", "sig"]) || !DOOR_TEAM_RE.test(String(b.team)) || !HEX64.test(String(b.lead))
          || !isT(b.t) || !HEX128.test(String(b.sig)) || (also ? !OFFER_ID_RE.test(String(b.offer)) || !c.ref
            : !CATALOG_ID_RE.test(String(b.catalog)) || !b.name || !teamNameOk(b.name) || !HEX64.test(String(b.box)) || !!c.ref)) return malformed();
      const no = await signedOk(c.db, c.cfg, also ? namedBytes(c, Q.catalogOfferAlsoBytes(b)) : Q.catalogOfferBytes(b), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const mine = also ? await adminOf(c, b.lead) : await leadOf(c.db, b.lead, c.now); /* plant:offer-who */
      if (!mine) return also ? gateRefused(c) : noSeatHere();
      const keep = keepOf(c.env);
      if (!keep) return unavailable();
      const from = also ? await c.db.prepare("SELECT o.* FROM catalog_offers o JOIN bindings b ON b.lead = o.author AND b.licence = o.licence WHERE o.id = ?1 AND o.licence = ?2 "
        + "AND (o.ended_by IS NULL OR o.ended_by NOT IN ('key', 'role')) AND " + leadsOn("b.person", "o.licence")).bind(b.offer, mine.licence).first() : null; /* plant:offer-also-known */
      if (also && !from) return answer(409, { ok: false, reason: "offer" });
      const author = from ? from.author : b.lead, catalog = from ? from.catalog : b.catalog, name = from ? await openKeep(keep, catalogNameBound(from), from.sealed, from.sealed_by) : b.name;
      if (typeof name !== "string") return unavailable();
      const id = randomHex(16), made = await sealKeep(keep, catalogNameBound({ id }), name);
      const res = await c.db.batch([
        c.db.prepare("INSERT INTO catalog_offers (id, licence, catalog, sealed, sealed_by, author, author_person, box, team, via, at, offered_by) SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?11, ?7, ?8, ?9, ?10, ?12 WHERE " + OFFER_TEAM("?2", "?8", "?6") + " "
          + "AND (SELECT COUNT(*) FROM catalog_offers WHERE licence = ?2 AND author_person = ?11 AND ended_at = 0) < " + OFFERS_AUTHOR_MAX + " " /* plant:offers-author-max */
          + "AND (SELECT COUNT(*) FROM catalog_offers WHERE licence = ?2 AND ended_at = 0) < " + OFFERS_MAX + " ON CONFLICT DO NOTHING")
          .bind(id, mine.licence, catalog, made.sealed, made.by, author, from ? from.box : b.box, b.team, also ? "admin" : "author", c.now, from ? from.author_person : mine.person, also ? mine.person : null), /* plant:offer-author-person */
      ].concat(also ? [adminAct(c, mine, "catalog/offer", { team: b.team, what: id, when: "changes() > 0" })] : [],
        [c.db.prepare("SELECT o.id AS id, o.author AS author, " + OFFER_TEAM("?3", "?1", "?4") + " AS fits FROM (SELECT 1) LEFT JOIN catalog_offers o ON o.team = ?1 AND o.catalog = ?2 AND o.ended_at = 0")
          .bind(b.team, catalog, mine.licence, author)]));
      const held = res[res.length - 1].results[0];
      /* None stands: the team takes none, or it does and the room is taken. */
      if (!held.id) return answer(409, { ok: false, reason: held.fits === 1 ? "offers-full" : "team" }); /* plant:offers-full */
      return held.author === author ? answer(200, { ok: true, offer: held.id }) : answer(409, { ok: false, reason: "offered" }); /* plant:offer-one */
    },
    /* THE TEAM LEADER'S ANSWER to an offer on a team of theirs, once: accepting it lets that leader's Studio sign the permission, declining it ends the
       offer. One no longer open, or whose author's key is no longer on the licence, answers "offer". */
    async "catalog/answer"(c) {
      const b = c.body;
      if (!exactly(b, ["offer", "say", "lead", "t", "sig"]) || !OFFER_ID_RE.test(String(b.offer)) || (b.say !== "accept" && b.say !== "decline") || !HEX64.test(String(b.lead)) || !isT(b.t)
          || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.catalogAnswerBytes(b), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const mine = await leadOf(c.db, b.lead, c.now);
      if (!mine) return noSeatHere();
      const LED = " AND licence = ?2 AND EXISTS (SELECT 1 FROM teams t WHERE t.team = catalog_offers.team AND t.person = ?3 AND t.licence = ?2 AND t.ended_at = 0)"; /* plant:answer-led */
      const res = await (b.say === "accept"
        ? c.db.prepare("UPDATE catalog_offers SET accepted_at = CASE WHEN accepted_at > 0 THEN accepted_at ELSE ?4 END WHERE id = ?1 AND ended_at = 0" + LED
          + " AND EXISTS (SELECT 1 FROM bindings ab JOIN seats s ON s.person = ab.person AND s.licence = ab.licence AND s.proved_at > 0 WHERE ab.lead = catalog_offers.author AND ab.licence = ?2)") /* plant:answer-seated */
        : c.db.prepare("UPDATE catalog_offers SET ended_at = ?4, ended_by = 'declined' WHERE id = ?1 AND ended_at = 0 AND accepted_at = 0" + LED))
        .bind(b.offer, mine.licence, mine.person, c.now).run();
      return res.meta.changes === 1 ? answer(200, { ok: true }) : answer(409, { ok: false, reason: "offer" });
    },
    /* ONE STOPPED, by the author's own key, whether or not they still lead a team, or by the team's leader; or, where an administrator names the licence, every offer of that catalog by that
       author, on every team at once. Stopping one already over is said as done. */
    async "catalog/stop"(c) {
      const b = c.body;
      if (!exactly(b, ["offer", "lead", "t", "sig"]) || !OFFER_ID_RE.test(String(b.offer)) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, c.ref ? namedBytes(c, Q.catalogStopAllBytes(b)) : Q.catalogStopBytes(b), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      if (c.ref) {
        const admin = await adminOf(c, b.lead); /* plant:stop-all-admin */
        if (!admin) return gateRefused(c);
        const row = await c.db.prepare("SELECT catalog, author FROM catalog_offers WHERE id = ?1 AND licence = ?2").bind(b.offer, admin.licence).first();
        if (!row) return answer(409, { ok: false, reason: "offer" });
        await c.db.batch([c.db.prepare("UPDATE catalog_offers SET ended_at = ?4, ended_by = 'admin' WHERE licence = ?1 AND catalog = ?2 AND author = ?3 AND ended_at = 0")
          .bind(admin.licence, row.catalog, row.author, c.now), adminAct(c, admin, "catalog/stop", { what: b.offer, when: "changes() > 0" })]);
        return answer(200, { ok: true });
      }
      const leads = await leadOf(c.db, b.lead, c.now), mine = leads || await keySeated(c.db, b.lead, c.now); /* plant:stop-own-key */
      if (!mine) return noSeatHere();
      const row = await c.db.prepare("SELECT o.ended_at AS ended, (o.author = ?2) AS own, EXISTS (SELECT 1 FROM teams t WHERE t.team = o.team AND t.person = ?3 AND t.ended_at = 0) AS led "
        + "FROM catalog_offers o WHERE o.id = ?1").bind(b.offer, b.lead, leads ? mine.person : null).first();
      if (!row || (!row.own && !row.led)) return answer(409, { ok: false, reason: "offer" }); /* plant:stop-whose */
      if (!row.ended) await c.db.prepare("UPDATE catalog_offers SET ended_at = ?2, ended_by = ?3 WHERE id = ?1 AND ended_at = 0").bind(b.offer, c.now, row.own ? "author" : "leader").run();
      return answer(200, { ok: true });
    },

    /* A TEAM'S KEY GIVEN, and the list of who it may be handed to (A TEAM'S KEY, above), from the Studio whose open door the team is, its computer
       named, always (computerNo). Key and list replace the ones held in one batch, only where (epoch, rev) is later than theirs: else "older", with
       the held one's. `people` are the pseudonyms person/list gives, one that names nobody on the licence passed over, so the answer says how many
       were taken. `name` is the team's name, "" where its leader gives none; a Studio from before it sends none and changes none. It is taken with the
       latest list alone, the one held included, so a team whose key is held already has its name by its leader's next start. */
    async "team/key"(c) {
      const b = c.body, listOf = v => Array.isArray(v) && v.length <= TEAM_LIST_MAX && v.every(x => typeof x === "string" && HEX64.test(x)) && new Set(v).size === v.length;
      if (!exactly(b, ["lead", "team", "epoch", "rev", "key", "people", "removed", "t", "sig", "computer", "csig"], ["name"]) || !HEX64.test(String(b.lead)) || !DOOR_TEAM_RE.test(String(b.team))
          || (b.name !== undefined && !teamNameOk(b.name))
          || !isT(b.epoch) || !isT(b.rev) || !HEX64.test(String(b.key)) || !listOf(b.people) || !listOf(b.removed) || !isT(b.t) || !HEX128.test(String(b.sig))
          || !HEX64.test(String(b.computer)) || !HEX128.test(String(b.csig))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.teamKeyBytes(b), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const mine = await leadOf(c.db, b.lead, c.now);
      if (!mine) return noSeatHere();
      const keep = keepOf(c.env);
      if (!keep) return unavailable();
      const LEADS = "EXISTS (SELECT 1 FROM teams t JOIN doors d ON d.team = t.team AND d.licence = t.licence AND d.lead = ?2 WHERE t.team = ?1 AND t.person = ?3 AND t.licence = ?4 AND t.ended_at = 0)";
      const led = [b.team, b.lead, mine.person, mine.licence];
      if (!(await c.db.prepare("SELECT " + LEADS + " AS l").bind(...led).first()).l) return answer(409, { ok: false, reason: "door" });
      const asked = new Set(b.people), people = [];
      const known = asked.size ? (await c.db.prepare("SELECT person FROM seats WHERE licence = ?1 UNION SELECT person FROM admitted_by WHERE licence = ?1 UNION SELECT person FROM bindings "
        + "WHERE licence = ?1 AND person IS NOT NULL").bind(mine.licence).all()).results : [];
      for (const r of known) if (asked.has(await personOutOf(c.cfg, mine.licence, r.person))) people.push(r.person);
      const made = await sealKeep(keep, teamKeyBound({ team: b.team, epoch: b.epoch, rev: b.rev }), b.key), MADE = "EXISTS (SELECT 1 FROM team_keys WHERE team = ?1 AND sealed = ?2)";
      const LATEST = LEADS + " AND NOT EXISTS (SELECT 1 FROM team_keys k WHERE k.team = ?1 AND (k.epoch > ?5 OR (k.epoch = ?5 AND k.rev > ?6)))"; /* plant:team-name-latest */
      const name = b.name ? await sealKeep(keep, teamNameBound({ team: b.team }), b.name) : null;
      const res = await c.db.batch([
        c.db.prepare("INSERT INTO team_keys (team, epoch, rev, sealed, sealed_by, at) SELECT ?1, ?5, ?6, ?7, ?8, ?9 WHERE " + LEADS + " ON CONFLICT (team) DO UPDATE SET epoch = excluded.epoch, "
          + "rev = excluded.rev, sealed = excluded.sealed, sealed_by = excluded.sealed_by, at = excluded.at WHERE excluded.epoch > team_keys.epoch "
          + "OR (excluded.epoch = team_keys.epoch AND excluded.rev > team_keys.rev)").bind(...led, b.epoch, b.rev, made.sealed, made.by, c.now),
        c.db.prepare("DELETE FROM team_key_people WHERE team = ?1 AND " + MADE).bind(b.team, made.sealed),
        c.db.prepare("DELETE FROM team_key_removed WHERE team = ?1 AND " + MADE).bind(b.team, made.sealed),
        c.db.prepare("INSERT INTO team_key_people (team, person) SELECT ?1, value FROM json_each(?3) WHERE " + MADE).bind(b.team, made.sealed, JSON.stringify(people)),
        c.db.prepare("INSERT INTO team_key_removed (team, desk_key) SELECT ?1, value FROM json_each(?3) WHERE " + MADE).bind(b.team, made.sealed, JSON.stringify(b.removed)),
        c.db.prepare("SELECT epoch, rev, sealed = ?2 AS made FROM team_keys WHERE team = ?1").bind(b.team, made.sealed),
      ].concat(b.name === undefined ? [] : [name ? c.db.prepare("INSERT INTO team_names (team, sealed, sealed_by, at) SELECT ?1, ?7, ?8, ?9 WHERE " + LATEST
          + " ON CONFLICT (team) DO UPDATE SET sealed = excluded.sealed, sealed_by = excluded.sealed_by, at = excluded.at").bind(...led, b.epoch, b.rev, name.sealed, name.by, c.now)
        : c.db.prepare("DELETE FROM team_names WHERE team = ?1 AND " + LATEST).bind(...led, b.epoch, b.rev)])); /* plant:team-name-none */
      const held = res[5].results[0];
      if (!held) return answer(409, { ok: false, reason: "door" });
      return held.made ? answer(200, { ok: true, epoch: held.epoch, rev: held.rev, people: people.length }) : answer(409, { ok: false, reason: "older", epoch: held.epoch, rev: held.rev });
    },

    /* A LEADER'S OWN TEAMS, as their records name them, those that have not ended: what a computer holding none of them shows to take up. A
       row: the team; since when it is recorded, null where that is not known; `on`, the licence it stands on, "here" the asker's, "elsewhere" one
       that still runs, which alone can take it, or "none", gone or run out, so taking it up here brings nobody along; `size`, the people taking it up would
       bring; `moving` while a whole order waits on it; and `door`: "here" this key sets it, "elsewhere" another key of theirs whose sign-in
       stands does, with the handle keys/list gives it and when it was last seen, or "none". No name: the leader's own Studio holds it.
       `ended`: the ids of their teams ended by their own press, the latest first, for a computer whose relay holds one of them no more. One a
       whole order took, or whose record does not say, is left out. */
    async "team/mine"(c) {
      const b = c.body;
      if (!exactly(b, ["lead", "t", "sig"]) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.teamMineBytes(b), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const mine = await leadOf(c.db, b.lead, c.now);
      if (!mine) return noSeatHere();
      const rows = (await c.db.prepare("SELECT t.team AS team, t.at AS since, t.licence IS ?2 AS here, " + RUNS_ELSEWHERE("?2", "?3", "?4") + " AS elsewhere, "
        + "EXISTS (SELECT 1 FROM move_orders o WHERE o.team = t.team AND o.whole = 1 AND o.to_team IS NULL) AS waits, "
        + "EXISTS (SELECT 1 FROM doors d WHERE d.team = t.team AND d.lead = ?5) AS held, "
        + "(SELECT COUNT(DISTINCT a.person) FROM admitted_by a WHERE a.licence = ?2 AND (a.team = t.team OR (a.team IS NULL AND a.lead = ?1 AND t.licence IS ?2 "
        + "AND NOT EXISTS (SELECT 1 FROM doors od JOIN bindings ob ON ob.lead = od.lead WHERE od.licence = ?2 AND ob.person = ?1 AND od.lead <> ?5 AND od.team <> t.team)))) AS size "
        + "FROM teams t WHERE t.person = ?1 AND t.ended_at = 0 ORDER BY t.team LIMIT ?6").bind(mine.person, mine.licence, c.now, DAY, b.lead, LIST_MAX).all()).results; /* plant:team-mine-own */
      const teams = [];
      for (const r of rows) {
        const led = r.held ? null : await ledElsewhere(c, r.team, mine.person, b.lead);
        teams.push(Object.assign({ team: r.team, since: r.since, on: r.here ? "here" : r.elsewhere ? "elsewhere" : "none", size: r.size,
          door: r.held ? { state: "here" } : led ? { state: "elsewhere", key: led.key, seen: led.seen } : { state: "none" } }, r.waits ? { moving: true } : {}));
      }
      const ended = (await c.db.prepare("SELECT t.team AS team FROM teams t WHERE t.person = ?1 AND t.ended_at > 0 AND t.ended_own = 1 " /* plant:team-mine-moved */
        + "ORDER BY t.ended_at DESC, t.team LIMIT ?2").bind(mine.person, LIST_MAX).all()).results.map(r => r.team); /* plant:team-mine-ended */
      return answer(200, { ok: true, teams, ended });
    },

    /* A LEADER TAKES UP THEIR OWN TEAM on the computer that asks, always by a press there: the whole team's move (moveMembers) with the same
       person on both sides, from the team its record names them for into `target`, a team this key made and sets a door of. The record alone
       says whose team it is; no team key is handed over, and nothing of the computer that led it is asked for. Its members, its
       invitations and their desks follow to the target, whose key asks for the catalog as a new leader's does; the team left ends.
       WHERE ANOTHER COMPUTER OF THEIRS LEADS IT, its sign-in still standing, the answer is "led" with that key's handle and when it was last
       seen, and nothing is written; `over`, that handle, is the press confirming it, and it holds only while that computer is still the one that
       leads the team, so of two computers asking at once one takes it. That computer stays signed in, its other teams as they were.
       REFUSED, each writing nothing: "no-team", none recorded under them; "ended"; "taken", taken up already by another of their computers;
       "moving", a whole order waits on it; "licence", it stands on another licence that still runs; "yours", this computer leads it already;
       "no-target", the target is no standing team of this key's. The same take asked again is answered as it was. */
    async "team/take"(c) {
      const b = c.body;
      if (!exactly(b, ["team", "target", "lead", "t", "sig"], ["over"]) || !DOOR_TEAM_RE.test(String(b.team)) || !DOOR_TEAM_RE.test(String(b.target)) || b.team === b.target
          || (b.over !== undefined && !KEY_HANDLE_RE.test(String(b.over))) || !HEX64.test(String(b.lead)) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.teamTakeBytes(b), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const mine = await leadOf(c.db, b.lead, c.now);
      if (!mine) return noSeatHere(); /* plant:take-gate */
      for (let again = 0; again < 2; again++) {
        const t = await c.db.prepare("SELECT t.rt AS rt, t.url AS url, t.ended_at AS ended, t.licence IS ?3 AS here, " + RUNS_ELSEWHERE("?3", "?4", "?5") + " AS elsewhere, "
          + "(SELECT d.lead FROM doors d JOIN bindings db ON db.lead = d.lead WHERE d.team = ?2 AND db.person = ?1 ORDER BY d.at DESC, d.lead LIMIT 1) AS led "
          + "FROM teams t WHERE t.team = ?2 AND t.person = ?1").bind(mine.person, b.team, mine.licence, c.now, DAY).first(); /* plant:take-own */
        if (t && t.ended > 0) {
          const went = await c.db.prepare("SELECT id, to_lead, to_team FROM move_orders WHERE team = ?1 AND kept = 1 AND from_person = ?2").bind(b.team, mine.person).first();
          if (went && went.to_lead === b.lead && went.to_team === b.target) return answer(200, { ok: true, order: went.id });
          if (went) return answer(409, { ok: false, reason: "taken" });
        }
        const held = await teamHeld(c, b.team, mine.person, b.lead, "take");
        if (held && held.why !== "led") return held.answer;
        if (t.elsewhere) return answer(409, { ok: false, reason: "licence" }); /* plant:take-licence */
        if (await c.db.prepare("SELECT 1 AS h FROM doors WHERE team = ?1 AND lead = ?2").bind(b.team, b.lead).first()) return answer(409, { ok: false, reason: "yours" });
        if (held && held.key !== b.over) return held.answer; /* plant:take-led */
        const done = await moveMembers(c, { licence: mine.licence, person: mine.person, via: "leader" }, { team: b.team, target: b.target, lead: b.lead }, true, false,
          { door: { rt: t.rt, url: t.url, person: mine.person }, from: t.led, over: held ? held.lead : null, loose: t.here === 1 });
        if (done) return done;
      }
      return answer(409, { ok: false, reason: "moved" });
    },

    /* HOW AN ORDER STANDS, TO ITS FORMER OR NEW LEADER (board 1028): a Studio whose person no longer leads cannot read its list, so it asks of
       an order it holds whether it ended without effect (`ended`, a row as movesEnded names it), still waits for its new leader to name a
       team (`waits`), or neither (taken, or gone). Answered of the asking key's own person's orders on the licence that key is bound to alone,
       whatever that key's seat or proof now, since that person losing the seat is when it is asked; any other order is answered as neither. */
    async "move/state"(c) {
      const b = c.body;
      if (!exactly(b, ["order", "lead", "t", "sig"]) || !ASK_ID_RE.test(String(b.order)) || !HEX64.test(String(b.lead)) || !isT(b.t)
          || !HEX128.test(String(b.sig))) return malformed();
      const no = await signedOk(c.db, c.cfg, Q.moveStateBytes(b), b.lead, b.sig, b.t, c.now);
      if (no) return unsigned(c, no);
      if (await keyOver(c, b.lead)) return slowDown();
      const who = await c.db.prepare("SELECT person, licence FROM bindings WHERE lead = ?1 AND person IS NOT NULL").bind(b.lead).first(); /* plant:move-state-person */
      if (!who) return answer(200, { ok: true });
      const e = await c.db.prepare("SELECT " + ENDED_COLUMNS + " FROM move_ended e WHERE e.id = ?1 AND (e.from_person = ?2 OR e.to_person = ?2) "
        + "AND e.licence = ?3") /* plant:move-state-own */ /* plant:move-state-licence */
        .bind(b.order, who.person, who.licence).first();
      if (e) return answer(200, { ok: true, ended: endedOut(e, (await teamNames(c.db, c.env, [[who.licence, e.team]]))(who.licence, e.team)) }); /* plant:move-state-ended */
      const waits = await c.db.prepare("SELECT 1 AS w FROM move_orders WHERE id = ?1 AND to_team IS NULL AND (from_person = ?2 OR to_person = ?2) "
        + "AND licence = ?3") /* plant:move-state-waits */ /* plant:move-state-waits-licence */
        .bind(b.order, who.person, who.licence).first();
      return answer(200, waits ? { ok: true, waits: true } : { ok: true });
    },

    /* AN ORGANISATION AS ADMITS KEEPS IT, FOR THE VENDOR (decision 15 item 6): signed by one of the roots the service trusts,
       so nobody else can have a guess hashed, and answered with the keyed hash the admits table holds, which is how the
       attach script and the vendor script learn it without HASH_KEY. Anything else is refused alike. */
    async "admin/org"(c) {
      const b = c.body;
      if (!exactly(b, ["provider", "org", "t", "sig"]) || typeof b.provider !== "string" || !/^[a-z][a-z0-9-]{1,30}$/.test(b.provider)
          || typeof b.org !== "string" || !/^[\x21-\x7e]{1,255}$/.test(b.org) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      if (await overLimit(c.db, c.route, [["ip", c.ip]], c.now)) return slowDown();
      const bytes = Q.adminOrgBytes({ provider: b.provider, org: b.org, t: b.t });
      let root = null;
      for (const r of roots) if (await verified(r, bytes, b.sig)) root = r;
      if (!root) return refused(); /* plant:admin-root */
      if (await signedOk(c.db, c.cfg, bytes, root, b.sig, b.t, c.now)) return refused();
      return answer(200, { ok: true, org: await orgKeyed(c.cfg.hmac, b.provider, b.org) });
    },

    /* THE SEALED ROWS WALKED, FOR THE VENDOR (scripts/keep-keys.mjs), KEEP_WALK a call: each opened, and sealed again under the secret's present
       version where it is not. `after` is where the last call stopped. The answer is counts and versions alone: rows opened and rows that do not
       open in this call, every row by the version it is under, and the versions each of the two secrets holds, with no secret every row shut. Signed
       by one of the roots. */
    async "admin/keep"(c) {
      const b = c.body;
      if (!exactly(b, ["after", "t", "sig"]) || typeof b.after !== "string" || !/^(|[0-9]:[0-9]{1,15})$/.test(b.after) || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      if (await overLimit(c.db, c.route, [["ip", c.ip]], c.now)) return slowDown();
      const bytes = Q.adminKeepBytes({ after: b.after, t: b.t });
      let root = null;
      for (const r of roots) if (await verified(r, bytes, b.sig)) root = r;
      if (!root || await signedOk(c.db, c.cfg, bytes, root, b.sig, b.t, c.now)) return refused();
      const under = async () => { const n = {};
        for (const t of KEPT_TABLES) for (const r of (await c.db.prepare("SELECT sealed_by AS v, COUNT(*) AS n FROM " + t.table + " WHERE sealed <> '' GROUP BY sealed_by").all()).results) n[r.v] = (n[r.v] || 0) + r.n;
        return n; };
      const said = async (opened, shut, after) => answer(200, { ok: true, now: keep ? keep.now : 0, held: keepVersions(c.env.KEEP_KEYS), next: keepVersions(c.env.KEEP_KEYS_NEXT),
        opened, shut, under: await under(), after });
      const keep = keepOf(c.env);
      if (!keep) return said(0, Object.values(await under()).reduce((n, x) => n + x, 0), null);
      let [at, from] = (b.after || "0:0").split(":").map(Number), opened = 0, shut = 0;
      const T = KEPT_TABLES[at];
      if (!T) return malformed();
      const rows = (await c.db.prepare("SELECT rowid AS n, * FROM " + T.table + " WHERE rowid > ?1 AND sealed <> '' ORDER BY rowid LIMIT ?2").bind(from, KEEP_WALK).all()).results;
      const again = [];
      for (const r of rows) {
        const value = await openKeep(keep, T.bound(r), r.sealed, r.sealed_by);
        if (!value) { shut++; continue; }
        opened++;
        if (r.sealed_by === keep.now) continue;
        const made = await sealKeep(keep, T.bound(r), value);
        again.push(c.db.prepare("UPDATE " + T.table + " SET sealed = ?1, sealed_by = ?2 WHERE rowid = ?3 AND sealed = ?4").bind(made.sealed, made.by, r.n, r.sealed));
      }
      if (again.length) await c.db.batch(again);
      return said(opened, shut, rows.length === KEEP_WALK ? at + ":" + rows[rows.length - 1].n : at + 1 < KEPT_TABLES.length ? (at + 1) + ":0" : null);
    },

    /* THE INVITATIONS TO AN ADDRESS REMOVED, FOR THE VENDOR (the review's D5 of 2026-11-22; the conditions, carried by
       The lead engineer): for the one case of a person erased by hand (scripts/erase-person.mjs --address), who can no longer sign in, so the route
       erasure's keyed address is not to hand. Signed by one of the roots, as admin/org is; it ONLY REMOVES every invitation to that address
       (as addressKeyed keys it), and answers their count, never an address or its keyed form.
       Anything else is refused alike, writing nothing. */
    async "admin/address"(c) {
      const b = c.body;
      if (!exactly(b, ["address", "t", "sig"]) || addressOf(b.address) !== b.address || !isT(b.t) || !HEX128.test(String(b.sig))) return malformed();
      if (await overLimit(c.db, c.route, [["ip", c.ip]], c.now)) return slowDown();
      const bytes = Q.adminAddressBytes({ address: b.address, t: b.t });
      let root = null;
      for (const r of roots) if (await verified(r, bytes, b.sig)) root = r;
      if (!root) return refused(); /* plant:admin-address-root */
      if (await signedOk(c.db, c.cfg, bytes, root, b.sig, b.t, c.now)) return refused(); /* plant:admin-address-replay */
      const key = await addressKeyed(c.cfg, b.address);
      const res = await c.db.batch([
        c.db.prepare("DELETE FROM invites WHERE address = ?1").bind(key), /* plant:admin-address-invites */
        c.db.prepare("DELETE FROM move_kept WHERE kind = 'invite' AND json_extract(data, '$.address') = ?1").bind(key), /* plant:admin-address-kept */
      ]);
      return answer(200, { ok: true, invites: res[0].meta.changes }); /* plant:admin-address-counts */
    },
  };
  /* THE TEAM-END NOTICE QUEUED for an ended team's relay (team_ends, posted by teamEnds once the call's batch stands), only in the batch that
     makes the order's move doors readable: with the order where it names a team of the new leader's, else with move/team's naming of one.
     So a desk that checks in at once on the notice finds its door, and a team moved to a leader with no team yet is told when one is named. */
  /* A TEAM ENDED for good, once its move doors are readable: told to its relay (teamEndOf) and written ended, so its former leader's Studio,
     still listing it, sets it for nobody once the order has gone (door/set). Its doors went with the whole team's order (moveMembers). */
  /* Where `o.order` is given (move/team), both are written only while that order still names `o.into`, read as the batch runs, so a
     naming that lost to a later order replacing it ends nothing. */
  const ORDER_NAMES = n => " WHERE ?" + n + " IS NULL OR EXISTS (SELECT 1 FROM move_orders WHERE id = ?" + n + " AND to_team = ?" + (n + 1) + ")"; /* plant:move-end-named */
  const teamEnded = (c, o) => [teamEndOf(c, o),
    c.db.prepare("INSERT OR IGNORE INTO teams_ended (licence, team, at) SELECT ?1, ?2, ?3" + ORDER_NAMES(4)).bind(o.licence, o.team, c.now, o.order || null, o.into || null), /* plant:move-team-ended */
    /* The team's own record says it ended, on whatever licence it is asked; teams_ended is this licence's. */
    c.db.prepare("UPDATE teams SET ended_at = ?1 WHERE team = ?2 AND ended_at = 0 AND EXISTS (SELECT 1" + ORDER_NAMES(3) + ")").bind(c.now, o.team, o.order || null, o.into || null)]; /* plant:team-record-ended */
  /* A LEADER'S OWN TAKES LEADING TO A TEAM THAT IS MOVED ON, whole, lead on to the team it moved to (while `o.order`, where given, names it):
     a desk that order still holds, off at this move, is handed the door from either team it may be on. Neither side is told of it again, and no
     catalog is asked. */
  const takesOnward = (c, o) => [c.db.prepare("UPDATE move_desks SET taken_at = 0, hands = 0, froms = json_insert(COALESCE(froms, (SELECT json_array(k.rt) FROM move_orders k "
    + "WHERE k.id = move_desks.id)), '$[#]', (SELECT rt FROM teams WHERE team = ?2)) WHERE id IN (SELECT id FROM move_orders WHERE licence = ?1 AND to_team = ?2 AND kept = 1 AND team <> ?3) "
    + "AND EXISTS (SELECT 1" + ORDER_NAMES(4).replace("?5", "?3") + ")").bind(o.licence, o.team, o.into, o.order || null), /* plant:take-onward-desks */
  c.db.prepare("UPDATE move_orders SET to_team = ?3, to_person = ?4, to_lead = NULL, hand_desk = '', hand_next = '' "
    + "WHERE licence = ?1 AND to_team = ?2 AND kept = 1 AND team <> ?3 AND EXISTS (SELECT 1" + ORDER_NAMES(5).replace("?6", "?3") + ")").bind(o.licence, o.team, o.into, o.to, o.order || null), /* plant:take-onward */
  /* Who asks to join it again asks its new leader, at the team it became. */
  c.db.prepare("UPDATE asks SET team = ?3, lead = ?4 WHERE licence = ?1 AND team = ?2 AND state = 'open' AND " + AGAIN("asks") + " AND EXISTS (SELECT 1" + ORDER_NAMES(5).replace("?6", "?3") + ")")
    .bind(o.licence, o.team, o.into, o.to, o.order || null), /* plant:again-onward */
  ...peopleOnward(c, o, "EXISTS (SELECT 1" + ORDER_NAMES(4).replace("?5", "?3") + ")", o.order || null)];
  /* Told to the relay team the team's record names and to no other, so nobody who only knows a relay team's id has it ended. */
  const teamEndOf = (c, o) => c.db.prepare("INSERT INTO team_ends (rt, url, licence, team, at) SELECT t.rt, t.url, ?1, ?2, ?3 FROM (SELECT rt, url FROM teams "
    + "WHERE team = ?2 AND rt IS NOT NULL) t" + ORDER_NAMES(4) + " ON CONFLICT (rt) DO UPDATE SET at = excluded.at, tries = 0, next_at = 0")
    .bind(o.licence, o.team, c.now, o.order || null, o.into || null); /* plant:move-team-end */
  /* THE COMPUTER THAT LEADS A TEAM NOW, beside the asking one: a key of its leader's other than LEAD that set a door of it and whose own sign-in
     still stands (proved since FRESH), over SQL naming the team, its leader, the asking key and that instant. A key signed out, ended or
     lapsed leads nothing from where it is. */
  const LED_ELSEWHERE = (TEAM, PERSON, LEAD, FRESH) => "SELECT d.lead AS lead, b.seen_at AS seen FROM doors d JOIN bindings b ON b.lead = d.lead WHERE d.team = " + TEAM
    + " AND b.person = " + PERSON + " AND d.lead <> " + LEAD + " AND b.proved_at > " + FRESH; /* plant:team-led-stands */
  const LED_FIRST = " ORDER BY d.at DESC, d.lead LIMIT 1";
  async function ledElsewhere(c, team, person, lead) {
    const led = await c.db.prepare(LED_ELSEWHERE("?1", "?2", "?3", "?4") + LED_FIRST).bind(team, person, lead, c.now - PROOF_MS).first();
    return led ? { lead: led.lead, key: await keyHandle(c.cfg, person, led.lead), seen: led.seen } : null;
  }
  /* Whether a team, over teams t, stands on a licence other than L that still runs, its grace included. */
  const RUNS_ELSEWHERE = (L, NOW, A_DAY) => "EXISTS (SELECT 1 FROM licences le WHERE le.id = t.licence AND le.id <> " + L + " AND le.refunded = 0 "
    + "AND COALESCE(le.trial_ends, le.paid_until) + le.grace_days * " + A_DAY + " > " + NOW + ")";
  /* WHAT STANDS IN THE WAY OF A LEADER'S ACT ON THEIR OWN TEAM, as it is now: null where nothing does, else the answer and, for a team
     another computer of theirs leads (`why` "led"), that computer's key and handle. */
  async function teamHeld(c, team, person, lead, act) {
    const row = await c.db.prepare("SELECT ended_at, (SELECT 1 FROM move_orders o WHERE o.team = teams.team AND o.whole = 1 AND o.to_team IS NULL) AS waits "
      + "FROM teams WHERE team = ?1 AND person = ?2").bind(team, person).first();
    const no = (status, reason) => ({ why: reason, answer: answer(status, { ok: false, reason }) });
    if (!row) return no(404, "no-team");
    if (row.ended_at > 0) return act === "end" ? { why: "ended", answer: answer(200, { ok: true }) } : no(409, "ended");
    if (row.waits) return no(409, "moving");
    const led = await ledElsewhere(c, team, person, lead);
    return led ? Object.assign({ why: "led", answer: answer(409, { ok: false, reason: "led", key: led.key, seen: led.seen }) }, led) : null;
  }
  /* An order's own fields: the team it moves, the leader it moves to, and the leader's team where one is named. `to` "-" with no target is
     the order back to no team leader (moveMembers says where it is taken). */
  const moveShaped = b => DOOR_TEAM_RE.test(String(b.team)) && (HEX64.test(String(b.to)) || (b.to === "-" && b.target === undefined)) /* plant:move-back-none-shape */
    && (b.target === undefined || DOOR_TEAM_RE.test(String(b.target)))
    && HEX64.test(String(b.lead)) && isT(b.t) && HEX128.test(String(b.sig)) && (b.idToken === undefined || (typeof b.provider === "string"
      && /^[a-z][a-z0-9-]{1,30}$/.test(b.provider) && typeof b.idToken === "string" && typeof b.accessToken === "string"
      && (b.seed === undefined || HEX64.test(String(b.seed)))));
  /* THE GATE'S OWNER ARM FOR AN ORDER, its signature judged by the route: the owner's key as adminOf admits it; anyone else is answered as a
     key with no seat, and nothing is written. The directory arm is adminByToken, where the call carries the administrator's tokens. */
  async function moveByOwner(c, b, whole) {
    const admin = await adminOf(c, b.lead); /* plant:move-gate */
    return admin ? moveMembers(c, admin, b, whole) : gateRefused(c);
  }
  /* CHANGE TEAM LEADER TO SOMEONE WHO IS NOT ONE YET (team/leader with `make`): the person, by pseudonym, holding a proved seat here, is made a
     team leader in the order's own batch (leaderStatements, with lead/make's row), or nothing is written and the answer is "not-leader". One
     who leads already is answered as the plain order. A licence whose seats follow Entra is "managed". */
  async function moveMaking(c, b) {
    if (await managedKey(c.db, b.lead)) return managed();
    const admin = await adminOf(c, b.lead);
    if (!admin) return gateRefused(c);
    const held = await c.db.prepare("SELECT s.person AS person, p.provider AS provider, (s.person = l.owner OR EXISTS (SELECT 1 FROM lead_names n WHERE n.licence = ?1 "
      + "AND n.person = s.person)) AS leads FROM seats s JOIN persons p ON p.person = s.person JOIN licences l ON l.id = s.licence WHERE s.licence = ?1 AND s.proved_at > 0")
      .bind(admin.licence).all();
    let who = null;
    for (const r of held.results) if (await personOutOf(c.cfg, admin.licence, r.person) === b.to) { who = r; break; }
    if (!who) return answer(404, { ok: false, reason: "not-leader" });
    return moveMembers(c, admin, b, true, false, undefined, who.leads ? undefined : who);
  }
  /* THE MOVE OF THE MEMBERS, as one batch on the gate's licence. The team, its relay team and its former leader are read from its record
     (teams) and never from a door, whoever set it, so a team whose leader signed out and lost their key, or was erased, moves as any other;
     nothing of that leader's key, Studio or presence is asked for. A door, or the row of an erased leader's team, gives its name alone. The new leader is a person holding a lead seat on
     the licence (on an ordinary licence its owner or one the owner named), never the team's own leader; the target, where named, a team
     of theirs. A member is a person an admission places on the team; on an ordinary licence also one its former leader admitted naming no
     team, while that leader sets no other team's door, since doorsOf hands such a person every door of that leader's. Each moved person's
     admission placing them there becomes the new leader's, placing them on the target (on the team's own id until their Studio names
     one, move/team), where that leader already admits them their own admission is placed there, and the rest go: so their other teams
     stand. Their live desks are written to the order, each to be handed the move door at its next seated answer. A whole team's invitations
     go with it, and the team is ended at its relay once its move doors are readable (teamEndOf). The act's row names the new leader, the team and the order.
     ONWARD FROM AN ORDER NOBODY TOOK: a whole team's order still naming no team took the team's doors, so a later order of that team reads
     the team, and its former leader, from that order's row and replaces it; and any order of the team naming no team gives up to this one
     the members this one moves, going once it moves nobody. An order naming no team has handed no door (moveDoorFor reads the door of the
     team it names), so no desk has taken it; one that names a team is never replaced, and its team is moved on from the team it named.
     A LEADER TAKING UP THEIR OWN TEAM (`own`, team/take, which judged whose it is): the team as its record names it, the same person as its
     new leader, the order kept with both keys, and the target's own door not counted as another team of theirs, so their members admitted
     naming no team come along. Their desks with no place now are written too (`added`), since the order stands until they return. Where
     anything judged has changed since, nothing is written and the answer is null. */
  async function moveMembers(c, admin, b, whole, again, own, make) {
    const L = admin.licence;
    const waiting = own ? null : await c.db.prepare("SELECT id, rt, url, from_person AS person FROM move_orders WHERE licence = ?1 AND team = ?2 AND whole = 1 "
      + "AND to_team IS NULL ORDER BY at DESC, id LIMIT 1").bind(L, b.team).first(); /* plant:move-on-waiting */
    /* Every order of the team naming no team at this read: the new order is written only while each still stands naming none (below). */
    const unnamedAt = JSON.stringify((await c.db.prepare("SELECT id FROM move_orders WHERE licence = ?1 AND team = ?2 AND to_team IS NULL").bind(L, b.team).all()).results.map(r => r.id));
    const door = waiting || (own && own.door) || await c.db.prepare("SELECT t.rt AS rt, t.url AS url, t.person AS person "
      + "FROM teams t WHERE " + TEAM_HERE + " AND t.team = ?2 AND t.ended_at = 0 AND t.rt IS NOT NULL").bind(L, b.team).first(); /* plant:move-team-record */
    if (!door || (!waiting && await c.db.prepare("SELECT 1 AS e FROM move_orders WHERE licence = ?1 AND team = ?2 AND whole = 1").bind(L, b.team).first())) return answer(404, { ok: false, reason: "no-team" }); /* plant:move-ended */
    /* A co-administrator moves no team the owner leads, nor makes the owner a team's leader (ownerAllows). */
    if (door.person !== null && door.person !== undefined && !ownerAllows(admin, door.person)) return ownersOnly(); /* plant:move-owner-team */
    const leads = (await c.db.prepare("SELECT s.person AS person FROM seats s WHERE s.licence = ?1 AND s.proved_at > 0 "
      + "AND " + leadsOn("s.person", "?1")).bind(L).all()).results.concat(make ? [{ person: make.person }] : []); /* plant:move-to-lead */
    /* THE ORDER BACK TO NO TEAM LEADER: a whole team's order nobody took whose former leader is none, or no longer leads, is put back by
       `to` "-", the team left with no team leader as its running out would leave it; where its former leader still leads, the order back is
       to them by name, and "-" is refused, as it is for anything but a waiting whole team's order. */
    if (b.to === "-") {
      if (!whole || !waiting) return answer(404, { ok: false, reason: "no-team" });
      if (waiting.person !== null && leads.some(r => r.person === waiting.person)) return answer(404, { ok: false, reason: "not-leader" }); /* plant:move-back-none-leads */
      const back = await moveBack(c, admin, b, whole, waiting.person, again);
      if (back) return back;
      return again ? answer(409, { ok: false, reason: "moved" }) : moveMembers(c, admin, b, whole, true, own, make);
    }
    let to = own ? door.person : null;
    if (!own) for (const r of leads) if (await personOutOf(c.cfg, L, r.person) === b.to) { to = r.person; break; }
    if (!to) return answer(404, { ok: false, reason: "not-leader" });
    if (!ownerAllows(admin, to)) return ownersOnly(); /* plant:move-to-owner */
    if (to === door.person && to !== null && b.target === undefined) { /* plant:move-back */
      const back = await moveBack(c, admin, b, whole, to, again);
      if (back) return back;
      if (whole && waiting && !again) return moveMembers(c, admin, b, whole, true, own, make); /* named since it was read: answered afresh */
    }
    if (to === door.person && !own) return answer(409, { ok: false, reason: "same" }); /* plant:move-same */
    if (own && !(await leadsTeam(c.db, to, b.target) && await c.db.prepare("SELECT 1 AS t FROM doors WHERE licence = ?1 AND lead = ?2 AND team = ?3").bind(L, b.lead, b.target).first()))
      return answer(404, { ok: false, reason: "no-target" }); /* plant:take-target */
    if (b.target !== undefined && !await leadsNow(c.db, L, to, b.target)) return answer(404, { ok: false, reason: "no-team" }); /* plant:move-target */
    const entra = !!(await c.db.prepare("SELECT 1 AS e FROM licences WHERE id = ?1 AND seat_source = 'entra'").bind(L).first());
    /* ON THE TEAM, over `table`'s rows, with ?1 the licence, ?2 the team, ?3 its former leader and ?4 whether an admission naming no team counts. */
    const ON = table => "(" + table + ".team = ?2 OR (?4 = 1 AND " + table + ".team IS NULL AND " + table + ".lead = ?3 AND NOT EXISTS (SELECT 1 FROM doors od "
      + "JOIN bindings ob ON ob.lead = od.lead AND ob.licence = od.licence WHERE od.licence = ?1 AND ob.person = ?3 AND od.team <> ?2" + (own ? " AND od.team <> '" + b.target + "'" : "") + ")))"; /* plant:move-on-team */ /* plant:take-target-out */
    /* Onward from an order nobody took, its former leader's admissions naming no team were moved with it, so none of theirs counts now. */
    const loose = !waiting && !entra && door.person !== null && (!own || own.loose) ? 1 : 0; /* plant:move-waiting-loose */
    /* The team's own leader, while they hold the role, is moved with its members by nobody but themselves, whatever admission of theirs names it. */
    const stays = own ? "" : " AND NOT (person IS ?3 AND " + leadsOn("?3", "?1") + ")"; /* plant:move-leader-stays */
    const held = (await c.db.prepare("SELECT DISTINCT person FROM admitted_by WHERE licence = ?1 AND " + ON("admitted_by") + stays).bind(L, b.team, door.person, loose).all())
      .results.map(r => r.person);
    let persons = held;
    if (!whole) {
      const want = new Set(b.persons);
      persons = [];
      for (const p of held) if (want.has(await personOutOf(c.cfg, L, p))) persons.push(p);
      if (!persons.length) return answer(200, { ok: true, order: null, moved: 0, desks: 0 });
    }
    const id = randomHex(16), dest = b.target === undefined ? b.team : b.target, P = JSON.stringify(persons);
    /* When they were put on the team: now where this order takes them to another, as it was where the same team only has a new leader. */
    const PLACED_NOW = "placed_at = CASE WHEN team IS ?7 THEN placed_at ELSE ?8 END";
    /* A WHOLE TEAM'S NEW LEADER IS NO ACT ON ITS PEOPLE: each row keeps when they were put there, the latest where the new leader had admitted them too, and
       says where it came from and when they were put on the team, which the new leader's own admission of them by name does not move, so what the leader it
       leaves removed before now still finds it (carriedBy). Members named one by one are put there now. */
    const THEIRS_OF = x => "(SELECT MAX(" + x + ") FROM admitted_by f WHERE f.licence = ?1 AND f.person = admitted_by.person AND f.lead <> ?6 AND " + ON("f") + ")", THEIRS = col => THEIRS_OF("f." + col);
    const OWN_PUT = "CASE WHEN team IS NULL AND " + THEIRS("put_at") + " IS NOT NULL THEN 0 ELSE " + PUT_ON("admitted_by") + " END"; /* plant:carried-by-name */
    const CARRIED = !whole ? "put_at = ?8" : "put_at = MAX(put_at, COALESCE(" + THEIRS("put_at") + ", 0)), came_from = json_insert(COALESCE(" + THEIRS("came_from") + ", came_from, '[]'), '$[#]', "
      + "json_array(?3, ?2, COALESCE(" + THEIRS("placed_at") + ", placed_at), ?8, CASE WHEN lead = ?6 AND " + THEIRS("put_at") + " IS NOT NULL THEN 1 ELSE 0 END, MAX(" + OWN_PUT + ", COALESCE(" + THEIRS_OF(PUT_ON("f")) + ", 0))))"; /* plant:move-carried */
    const IN_P = " AND person IN (SELECT value FROM json_each(?5))";
    /* A DESK AN EARLIER ORDER MOVED INTO THIS TEAM, that order still standing: it may not be here (never handed that order's door, or handed it
       and not yet moved), so this order hands it its door from each relay team it may be on, this one first only where the earlier door was
       handed, and the earlier order's row for that desk goes; a desk off through two moves walks straight to the last. So too a desk an order
       of this team naming no team was to move: it is on this team still, or on a team before it the earlier order carried (its froms). */
    const chained = (await c.db.prepare("SELECT k.id AS id, k.desk_key AS desk, k.froms AS froms, k.hands AS hands, o.rt AS rt, o.to_team IS NULL AS waits FROM move_desks k "
      + "JOIN move_orders o ON o.id = k.id WHERE o.licence = ?1 AND (o.to_team = ?2 " /* plant:move-chain */
      + "OR (o.team = ?2 AND o.to_team IS NULL)) " /* plant:move-chain-waiting */
      + "AND k.person IN (SELECT value FROM json_each(?3)) ORDER BY o.at, o.id").bind(L, b.team, P).all()).results;
    const chain = new Map();
    for (const r of chained) {
      let was = null;
      try { was = JSON.parse(r.froms || "null"); } catch { was = null; }
      const at = chain.get(r.desk) || { froms: [], ids: [] };
      at.froms.push(...(r.hands > 0 ? [door.rt] : []), ...(Array.isArray(was) && was.length ? was : [r.rt])); /* plant:move-chain-taken */
      if (!r.waits) at.ids.push(r.id); /* an order naming no team gives its rows up below, read as the batch runs */
      chain.set(r.desk, at);
    }
    const chainRows = [];
    for (const [desk, at] of chain) {
      const froms = [...new Set(at.froms)];
      if (b.target === undefined) chainRows.push(c.db.prepare("INSERT INTO move_kept (id, kind, person, data) SELECT ?1, 'desk', person, json_object('id', id, 'desk', desk_key, "
        + "'taken_at', taken_at, 'froms', froms, 'handed_at', handed_at, 'hands', hands) FROM move_desks WHERE desk_key = ?2 AND id IN (SELECT value FROM json_each(?3)) "
        + "AND EXISTS (SELECT 1 FROM move_desks n WHERE n.id = ?1 AND n.desk_key = ?2)").bind(id, desk, JSON.stringify(at.ids))); /* plant:kept-desks */
      chainRows.push(c.db.prepare("UPDATE move_desks SET froms = ?3 WHERE id = ?1 AND desk_key = ?2").bind(id, desk, JSON.stringify(froms)),
        c.db.prepare("DELETE FROM move_desks WHERE desk_key = ?2 AND id IN (SELECT value FROM json_each(?3)) AND EXISTS (SELECT 1 FROM move_desks n "
          + "WHERE n.id = ?1 AND n.desk_key = ?2)").bind(id, desk, JSON.stringify(at.ids))); /* plant:move-chain-left */
    }
    /* WHAT THIS ORDER CHANGES, KEPT while it names no team (move_kept), so an order back to the former leader, or its running out of time,
       puts it back (restoreMoved): each admission of a moved person it changes or removes, as it stands; a whole team's invitations and
       doors; and, above, a desk row of an earlier order it replaces. Rows an order of this team naming no team made are not kept again: that
       order's kept rows for whom this one moves pass to this one, all of them where this one replaces it. An order naming a team at once keeps nothing, and the rows it takes over go. */
    const KEPT_OF = "WHERE id IN (SELECT id FROM move_orders WHERE licence = ?1 AND team = ?2 AND to_team IS NULL AND id <> ?3) "
      + "AND (id = ?4 OR (kind IN ('admit', 'desk') AND person IN (SELECT value FROM json_each(?5))))";
    const keptRows = [(b.target === undefined ? c.db.prepare("UPDATE move_kept SET id = ?3 " + KEPT_OF) : c.db.prepare("DELETE FROM move_kept " + KEPT_OF))
      .bind(L, b.team, id, whole && waiting ? waiting.id : null, P)].concat(b.target !== undefined ? [] : [ /* plant:kept-over */
      c.db.prepare("INSERT INTO move_kept (id, kind, person, lead, team, placed_at, put_at, came_from) SELECT ?7, 'admit', person, lead, team, placed_at, put_at, came_from FROM admitted_by WHERE licence = ?1" + IN_P
        + " AND ((lead = ?6 AND (team IS NULL OR " + ON("admitted_by") + ")) OR (lead <> ?6 AND " + ON("admitted_by") + ")) AND NOT EXISTS (SELECT 1 FROM move_orders w "
        + "JOIN move_persons wp ON wp.id = w.id WHERE w.licence = ?1 AND w.team = ?2 AND w.to_team IS NULL AND w.id <> ?7 AND wp.person = admitted_by.person "
        + "AND w.to_person = admitted_by.lead AND admitted_by.team = ?2)").bind(L, b.team, door.person, loose, P, to, id), /* plant:kept-admits */
    ], b.target !== undefined || !whole ? [] : [
      c.db.prepare("INSERT INTO move_kept (id, kind, person, lead, team, data) SELECT ?5, 'invite', person, lead, team, json_object('address', address, 'at', at, 'declined', declined_at) "
        + "FROM invites WHERE licence = ?1 AND " + ON("invites") + " AND NOT EXISTS (SELECT 1 FROM move_orders w WHERE w.licence = ?1 AND w.team = ?2 "
        + "AND w.to_team IS NULL AND w.whole = 1 AND w.id <> ?5 AND w.to_person = invites.lead AND invites.team = ?2)").bind(L, b.team, door.person, loose, id), /* plant:kept-invites */
      c.db.prepare("INSERT INTO move_kept (id, kind, person, lead, team, data) SELECT ?3, 'door', NULL, lead, team, json_object('rt', rt, 'url', url, 'key_id', key_id, "
        + "'box', box, 'at', at) FROM doors WHERE licence = ?1 AND team = ?2").bind(L, b.team, id), /* plant:kept-doors */
    ]);
    /* AN ORDER READ UNNAMED AND NAMED, OR GONE, BEFORE THIS BATCH RUNS, OR A WHOLE ORDER OF THE TEAM WRITTEN SINCE THE READ (named at once or
       not; any whole order the read saw was unnamed, since one there and none waiting is refused above): the new order's to_person is then
       NULL, which its column refuses, so the whole batch rolls back and nothing is written; answered 409 "moved", to be asked again. */
    const staleOf = (u, l, t) => "((SELECT COUNT(*) FROM move_orders WHERE id IN (SELECT value FROM json_each(" + u + ")) AND to_team IS NULL) <> json_array_length(" + u + ")"
      + " OR EXISTS (SELECT 1 FROM move_orders WHERE licence = " + l + " AND team = " + t + " AND whole = 1 " /* plant:move-since-whole */
      + "AND id NOT IN (SELECT value FROM json_each(" + u + "))) OR NOT EXISTS (SELECT 1 FROM teams WHERE team = " + t + " AND ended_at = 0))"; /* plant:move-since-ended */
    /* ...and, for a team its own leader takes up, where it is no longer theirs, or the computer that leads it is not the one the press named, or
       the target or its door has gone: ?person, ?lead, ?over, ?fresh and ?target as the caller numbers them. */
    const ownStale = (p, k, o, f, g, l, t) => " OR NOT EXISTS (SELECT 1 FROM teams WHERE team = " + t + " AND person = " + p + ") OR (SELECT lead FROM (" + LED_ELSEWHERE(t, p, k, f) + LED_FIRST
      + ")) IS NOT " + o + " OR NOT EXISTS (SELECT 1 FROM teams WHERE team = " + g + " AND person = " + p + " AND ended_at = 0) OR NOT EXISTS (SELECT 1 FROM doors WHERE licence = " + l
      + " AND lead = " + k + " AND team = " + g + ")"; /* plant:take-since */
    const ownVals = own ? [b.lead, own.over, c.now - PROOF_MS] : [];
    const stale = own ? "(" + staleOf("?11", "?2", "?3") + ownStale("?7", "?12", "?13", "?14", "?8", "?2", "?3") + ")" : staleOf("?11", "?2", "?3");
    /* The new leader made one first, where asked (moveMaking): the batch rolls back whole if they could not be. */
    const making = make ? leaderStatements(c, L, make, admin.owner).slice(0, -1).concat([
      c.db.prepare("SELECT json(CASE WHEN EXISTS (SELECT 1 FROM lead_names WHERE licence = ?1 AND person = ?2) THEN '0' ELSE 'not made' END) AS ok").bind(L, make.person),
      adminAct(c, admin, "lead/make", { whom: make.person })]) : [];
    let res;
    try { res = await c.db.batch([
      ...making,
      c.db.prepare("INSERT INTO move_orders (id, licence, team, rt, url, from_person, to_person, to_team, whole, at" + (own ? ", kept, to_lead, from_lead" : "")
        + ") VALUES (?1, ?2, ?3, ?4, ?5, ?6, "
        + "CASE WHEN " + stale + " THEN NULL ELSE ?7 END, ?8, ?9, ?10" + (own ? ", 1, ?12, ?15" : "") + ")") /* plant:move-since */
        .bind(id, L, b.team, door.rt, door.url, door.person, to, b.target === undefined ? null : b.target, whole ? 1 : 0, c.now, unnamedAt, ...ownVals, ...(own ? [own.from] : [])),
      c.db.prepare("INSERT INTO move_desks (id, desk_key, person) SELECT ?1, desk_key, MIN(person) FROM desk_keys WHERE licence = ?2 AND seen_at > 0 "
        + "AND person IN (SELECT value FROM json_each(?3)) GROUP BY desk_key").bind(id, L, P), /* plant:move-desks */
      ...(own ? [c.db.prepare("INSERT OR IGNORE INTO move_desks (id, desk_key, person, added) SELECT ?1, desk_key, MIN(person), 1 FROM desk_keys WHERE licence = ?2 AND seen_at = 0 "
        + "AND person IN (SELECT value FROM json_each(?3)) GROUP BY desk_key").bind(id, L, P)] : []), /* plant:take-desks-off */
      c.db.prepare("INSERT INTO move_persons (id, person) SELECT ?1, value FROM json_each(?2)").bind(id, P), /* plant:move-persons */
      ...keptRows,
      ...chainRows,
      /* ORDERS OF THIS TEAM NAMING NO TEAM give up the members this order moves, their desks and their places on the new leader's list; the
         whole order this one replaces goes, as does one left moving nobody (a whole order stays for the team, its invitations and its end). */
      c.db.prepare("DELETE FROM move_desks WHERE id IN (SELECT id FROM move_orders WHERE licence = ?1 AND team = ?2 AND to_team IS NULL AND id <> ?3) "
        + "AND (person IN (SELECT value FROM json_each(?4)) OR id = ?5)").bind(L, b.team, id, P, whole && waiting ? waiting.id : null), /* plant:move-waiting-desks */
      c.db.prepare("DELETE FROM move_persons WHERE id IN (SELECT id FROM move_orders WHERE licence = ?1 AND team = ?2 AND to_team IS NULL AND id <> ?3) "
        + "AND (person IN (SELECT value FROM json_each(?4)) OR id = ?5)").bind(L, b.team, id, P, whole && waiting ? waiting.id : null), /* plant:move-waiting-persons */
      c.db.prepare("DELETE FROM move_orders WHERE licence = ?1 AND team = ?2 AND to_team IS NULL AND id <> ?3 AND (id = ?4 " /* plant:move-waiting-gone */
        + "OR (whole = 0 AND NOT EXISTS (SELECT 1 FROM move_persons p WHERE p.id = move_orders.id)))").bind(L, b.team, id, whole && waiting ? waiting.id : null),
      c.db.prepare("UPDATE admitted_by SET team = ?7, " + PLACED_NOW + ", " + CARRIED + " WHERE licence = ?1 AND lead = ?6" + IN_P + " AND (team IS NULL OR " + ON("admitted_by") + ")")
        .bind(L, b.team, door.person, loose, P, to, dest, c.now), /* plant:move-own-admission */
      c.db.prepare("UPDATE OR IGNORE admitted_by SET lead = ?6, team = ?7, " + PLACED_NOW + ", " + CARRIED + " WHERE licence = ?1 AND lead <> ?6" + IN_P + " AND " + ON("admitted_by"))
        .bind(L, b.team, door.person, loose, P, to, dest, c.now), /* plant:move-admission */
      c.db.prepare("DELETE FROM admitted_by WHERE licence = ?1 AND lead <> ?6" + IN_P + " AND " + ON("admitted_by")).bind(L, b.team, door.person, loose, P, to), /* plant:move-left */
    ].concat(whole ? [
      /* A WHOLE TEAM'S ORDER TAKES THE TEAM'S DOORS at once, so nothing reading a door (a join, an invitation, a team's list) finds the team
         live while the new leader has yet to name one; door/set sets none for it while the order stands. */
      own ? c.db.prepare("DELETE FROM doors WHERE team = ?1").bind(b.team)
        : c.db.prepare("DELETE FROM doors WHERE licence = ?1 AND team = ?2").bind(L, b.team), /* plant:move-doors-gone */
      ...oneInvite.map(sql => c.db.prepare(sql(i => i + ".licence = ?1 AND " + ON(i), () => "?5")).bind(L, b.team, door.person, loose, to)), /* plant:move-one-invite */
      /* Nothing of the former leader's is left for the next: their key and its lists go. */
      ...["team_key_people", "team_key_removed", "team_keys"].map(x => c.db.prepare("DELETE FROM " + x + " WHERE team = ?1").bind(b.team)),
      c.db.prepare("UPDATE invites SET lead = ?5, team = ?6 WHERE licence = ?1 AND " + ON("invites")).bind(L, b.team, door.person, loose, to, dest), /* plant:move-invites */
    ] : [], whole && b.target !== undefined && !own ? [leaderOff(c, L, b.team, null)] /* plant:move-ended-leader */ : [], whole && b.target !== undefined ? [...teamEnded(c, { licence: L, team: b.team }), ...takesOnward(c, { licence: L, team: b.team, into: b.target, to })] : [], whole || b.target === undefined ? [] : [formerOff(c, L, b.team, id, admin.person)], [ /* plant:move-end-readable */
      adminAct(c, admin, own ? "team/take" : whole ? "team/leader" : "team/move", { whom: own ? null : to, team: b.team, what: id }), /* plant:move-row */
      c.db.prepare("SELECT COUNT(*) AS n FROM move_desks WHERE id = ?1 AND added = 0").bind(id),
    ])); } catch (e) {
      if ((await c.db.prepare("SELECT " + staleOf("?1", "?2", "?3") + (own ? ownStale("?4", "?5", "?6", "?7", "?8", "?2", "?3") : "") + " AS s")
        .bind(unnamedAt, L, b.team, ...(own ? [to, ...ownVals, b.target] : [])).first()).s) return own ? null : answer(409, { ok: false, reason: "moved" });
      if (make && /JSON/i.test(String(e && e.message))) return answer(404, { ok: false, reason: "not-leader" });
      throw e;
    }
    return answer(200, { ok: true, order: id, moved: persons.length, desks: res[res.length - 1].results[0].n });
  }
  /* THE ORDER BACK TO THE FORMER LEADER, while orders of the team to another leader name no team: that leader never acted, so the orders are
     put back (restoreMoved) and the members are where they were, nobody asked to do anything. Change team leader puts back every such
     order of the team, its invitations and its doors with it; moving some members puts back those named, from orders moving some members
     only, since a whole team's order took the doors they would knock at (null: answered as before, "same"). One batch, written only while
     every order read still names no team; where a Studio named one meanwhile nothing is written and the call is answered afresh. */
  async function moveBack(c, admin, b, whole, from, again) {
    const L = admin.licence;
    const rows = (await c.db.prepare("SELECT o.id AS id, o.whole AS whole, p.person AS person FROM move_orders o LEFT JOIN move_persons p ON p.id = o.id "
      + "WHERE o.licence = ?1 AND o.team = ?2 AND o.to_team IS NULL AND o.from_person IS ?3 AND " + KEEPS("o") + " ORDER BY o.at, o.id").bind(L, b.team, from).all()).results; /* plant:back-keeps */
    let persons = null, ids = [...new Set(rows.map(r => r.id))];
    if (!whole) {
      if (rows.some(r => r.whole === 1)) return null; /* plant:back-some-whole */
      const want = new Set(b.persons);
      persons = [];
      for (const r of rows) if (r.person !== null && want.has(await personOutOf(c.cfg, L, r.person))) persons.push(r.person);
      ids = [...new Set(rows.filter(r => persons.includes(r.person)).map(r => r.id))];
    }
    if (!ids.length) return null;
    const stmts = restoreMoved(c.db, ids, persons, c.now, "back");
    let res;
    try {
      res = await c.db.batch([
        c.db.prepare("SELECT json(CASE WHEN (SELECT COUNT(*) FROM move_orders WHERE id IN (SELECT value FROM json_each(?1)) AND to_team IS NULL) = ?2 THEN '0' "
          + "ELSE 'named meanwhile' END) AS ok").bind(JSON.stringify(ids), ids.length), /* plant:back-stale */
        ...stmts,
        adminAct(c, admin, whole ? "team/leader" : "team/move", { whom: from, team: b.team, what: ids.join(",") }),
      ]);
    } catch (e) {
      if (!/JSON/i.test(String(e && e.message))) throw e;
      if (again) return answer(409, { ok: false, reason: "moved" });
      return moveMembers(c, admin, b, whole, true);
    }
    return answer(200, { ok: true, order: null, moved: res[1 + RESTORED_AT].results[0].n, desks: 0 });
  }
  /* ---- AN ADMINISTRATOR AND THE MEMBERS OF ANOTHER LEADER'S TEAM (people_orders, migrations/0066_people_orders.sql) ---------------------
     Only the Studio of whoever leads a team can sign who is on it and change its key, so an administrator's act on a member is an order on a
     person at a team, 'on' or 'off', a move being both. What the service holds changes in the act's own batch: the admission ends or is
     written, and someone taken off leaves the list of people the team's key may be handed to. The order then waits for that Studio
     (person/list's `orders`, people/done). The desks of a person moved are handed their door by a move order (move_orders, moveDoorFor).
     SOMEONE'S OWN JOIN ON A LEADER'S INVITATION, from another team of the licence, writes the same orders, marked `invited`, with the inviting
     leader in the administrator's place (joinMoves). SOMEONE WHO LEAVES A TEAM ON THEIR DESK is their own 'off', `by` themselves (teamLeft). */
  /* WHETHER AN ADMISSION PUTS PERSON P ON TEAM T OF LICENCE L (SQL), as orgTeamsOf and ORG_ON read it: it names the team, or names none under its
     leader while no other team of theirs has a door here, `loose` SQL such a one must meet besides. */
  const ADMITTED = (L, P, T, loose) => "EXISTS (SELECT 1 FROM admitted_by pa WHERE pa.licence = " + L + " AND pa.person = " + P + " AND (pa.team = " + T
    + " OR (pa.team IS NULL" + (loose || "") + " AND pa.lead = (SELECT pt.person FROM teams pt WHERE pt.team = " + T + ") AND EXISTS (SELECT 1 FROM licences pl WHERE pl.id = " + L
    + " AND pl.seat_source <> 'entra') AND NOT EXISTS (SELECT 1 FROM doors pd JOIN bindings pb ON pb.lead = pd.lead AND pb.licence = pd.licence WHERE pd.licence = " + L
    + " AND pb.person = pa.lead AND pd.team <> " + T + "))))";
  /* WHETHER P IS ON TEAM T: they lead it, its record theirs and the role still held (leadsOn), or an admission puts them there. */
  const PLACED = (L, P, T) => "((EXISTS (SELECT 1 FROM teams po WHERE po.team = " + T + " AND po.person = " + P + " AND po.ended_at = 0) AND " + leadsOn(P, L) + ") OR " + ADMITTED(L, P, T) + ")"; /* plant:placed-role */
  /* A LEADER WHOSE ROLE GOES STAYS ON THE TEAM THEY LED, as a member of it: person ?2's admission on licence ?1 under ?3, naming their team of record, the
     latest where there are several (one an admission of their own names first), since `at`, the day it was recorded. Nothing where they are on
     someone else's team there, as their desk is on one at a time; an admission under ?3 naming no team, as lead/make writes one, is no such place. Where
     it came from is kept with the same team alone, so no former leader's word finds it on another (carriedBy). `only`: SQL that must hold besides. */
  const ownPlace = (db, L, P, lead, only) => db.prepare("INSERT INTO admitted_by (licence, person, lead, team, placed_at, put_at) SELECT ?1, ?2, ?3, t.team, t.at, t.at FROM teams t WHERE t.person = ?2 AND t.ended_at = 0 AND "
    + TEAM_HERE + " AND NOT EXISTS (SELECT 1 FROM teams x WHERE x.licence = ?1 AND x.ended_at = 0 AND x.person IS NOT ?2 AND " + ADMITTED("?1", "?2", "x.team", " AND pa.lead <> ?3" /* plant:own-place-loose */) + ") AND " + only /* plant:own-place-other */
    + " ORDER BY EXISTS (SELECT 1 FROM admitted_by s WHERE s.licence = ?1 AND s.person = ?2 AND s.team = t.team) DESC, t.at DESC, t.team LIMIT 1 ON CONFLICT (licence, person, lead) DO UPDATE SET team = excluded.team, "
    + "came_from = CASE WHEN team IS excluded.team THEN came_from END, " /* plant:own-place-came */ + PUT_LATEST).bind(L, P, lead);
  /* ...and goes when the role comes back, for a leader is no member of the team they lead: the admission ownPlace wrote under ?3. One a change of leader
     carried stays as it came, and so does one of a change of leader that still waits with them among its people. Only where the role is held. */
  const ownPlaceGone = (db, L, P, lead) => db.prepare("DELETE FROM admitted_by WHERE licence = ?1 AND person = ?2 AND lead = ?3 AND came_from IS NULL AND " + leadsOn("?2", "?1")
    + " AND team IN (SELECT t.team FROM teams t WHERE t.person = ?2 AND t.ended_at = 0 AND NOT EXISTS (SELECT 1 FROM move_orders o JOIN move_persons p ON p.id = o.id AND p.person = ?2 WHERE o.team = t.team AND o.whole = 1 AND o.to_team IS NULL))").bind(L, P, lead); /* plant:own-place-gone */
  /* WHERE THE SEATS FOLLOW ENTRA A FORMER LEADER MOVED BY NAME off the team its record still says they lead is written off it, as an administrator's order of
     one person is: their every sign-in asks whether that team keeps them (ownPlace), and the move itself is forgotten at the nightly clean-up. Quiet, so
     nobody is told of it; it waits, and so stands as long as the team does. For the batch in which the order `order` names a team. */
  const formerOff = (c, L, team, order, by) => c.db.prepare("INSERT OR REPLACE INTO people_orders (id, licence, team, person, kind, other, by, at, quiet) SELECT ?1, ?2, ?3, t.person, 'off', o.to_team, ?5, ?6, 1 "
    + "FROM teams t JOIN move_orders o ON o.id = ?4 AND o.whole = 0 AND o.to_team <> t.team JOIN move_persons p ON p.id = o.id AND p.person = t.person JOIN licences l ON l.id = ?2 AND l.seat_source = 'entra' "
    + "WHERE t.team = ?3 AND t.ended_at = 0 AND NOT " + leadsOn("t.person", "?2")).bind(randomHex(16), L, team, order, by, c.now); /* plant:former-off */
  /* The same by a directory administrator's own removal of person P, from `team` or, with none, from every team recorded as theirs; led again, it is over (ledAgain). `tag`, 16 hex,
     begins the id of each row written; one that waits already is left as it is. */
  const ledOff = (c, L, P, team, by, tag) => c.db.prepare("INSERT OR REPLACE INTO people_orders (id, licence, team, person, kind, by, at, quiet) SELECT ?6 || lower(hex(randomblob(8))), ?1, t.team, ?2, 'off', ?4, ?5, 1 FROM teams t "
    + "WHERE t.person = ?2 AND t.ended_at = 0 AND " + TEAM_HERE + " AND (?3 IS NULL OR t.team = ?3) "
    + "AND NOT EXISTS (SELECT 1 FROM people_orders o WHERE o.team = t.team AND o.person = ?2 AND o.kind = 'off' AND o.done_at = 0)" /* plant:led-off-once */).bind(L, P, team === undefined ? null : team, by, c.now, tag); /* plant:led-off */
  /* When such a removal is logged: where the statement before the log's own took an admission, or ledOff wrote a row under the `tag` that is the log's ?9. */
  const LED_LOGGED = "(changes() > 0 OR EXISTS (SELECT 1 FROM people_orders WHERE licence = ?1 AND person = ?5 AND substr(id, 1, 16) = ?9))"; /* plant:led-logged */
  /* WHERE THE SEATS FOLLOW ENTRA, A SIGN-IN OF A LEADER'S, on their desk or in Studio: the place kept for them while the role was gone goes, and with it what took them off
     the team as anyone else is, so the next time the role goes the team keeps them. Nothing is written where there is neither. */
  async function ledAgain(db, L, P) {
    if (!await db.prepare("SELECT 1 AS a FROM admitted_by a JOIN teams t ON t.team = a.team WHERE a.licence = ?1 AND a.person = ?2 AND a.lead = ?2 AND a.came_from IS NULL AND t.person = ?2 "
      + "UNION ALL SELECT 1 FROM people_orders r JOIN teams t ON t.team = r.team WHERE r.licence = ?1 AND r.person = ?2 AND r.kind = 'off' AND t.person = ?2 AND t.ended_at = 0 LIMIT 1").bind(L, P).first()) return;
    await db.batch([ownPlaceGone(db, L, P, P),
      db.prepare("DELETE FROM people_orders WHERE licence = ?1 AND person = ?2 AND kind = 'off' AND team IN (SELECT team FROM teams WHERE person = ?2 AND ended_at = 0) AND " + leadsOn("?2", "?1")).bind(L, P)]); /* plant:entra-led-again */
  }
  /* WHO LEADS TEAM `team` NOW IS NO MEMBER OF IT (SQL over `P`, the team and the licence as given): the role came back while an order that had them among its people waited, or
     the team goes to another leader and an admission of their own names it still. */
  const LEADS_IT = (P, team, L) => "EXISTS (SELECT 1 FROM teams lt WHERE lt.team = " + team + " AND lt.person = " + P + " AND lt.ended_at = 0 AND " + leadsOn(P, L) + ")";
  /* That leader's rows on it gone, those under `lead` alone where one is given. For the batch before the team ends. */
  const leaderOff = (c, L, team, lead) => c.db.prepare("DELETE FROM admitted_by WHERE licence = ?1 AND team = ?2 AND (?3 IS NULL OR lead = ?3) AND " + LEADS_IT("admitted_by.person", "?2", "?1")).bind(L, team, lead); /* plant:leader-off */
  /* THE FORMER LEADER OF A WHOLE TEAM WHOSE ROLE WENT WHILE ITS ORDER `o` WAITED: made while they led, it moves everyone but them, and ownPlace has put them
     on that team since. Statements for the batch that names the new team, before its members move: they are one of them, their desks too, under the new
     leader `to`; holding the role, that place goes instead (?1 the licence, ?2 the person, ?3 the team, ?4 the order, ?5 the new leader). */
  function formerAlong(c, L, order, o, to) {
    const said = (sql, more) => c.db.prepare(sql).bind(L, o.former, o.team, ...(more || []));
    const ALONG = "licence = ?1 AND person = ?2 AND team = ?3 AND EXISTS (SELECT 1 FROM move_persons p WHERE p.id = ?4 AND p.person = ?2)";
    return [ownPlaceGone(c.db, L, o.former, o.placed),
      said("INSERT OR IGNORE INTO move_persons (id, person) SELECT ?4, ?2 WHERE NOT " + leadsOn("?2", "?1") + " AND EXISTS (SELECT 1 FROM admitted_by WHERE licence = ?1 AND person = ?2 AND team = ?3)", [order]), /* plant:former-role */
      c.db.prepare("INSERT OR IGNORE INTO move_desks (id, desk_key, person) SELECT ?3, desk_key, person FROM desk_keys WHERE licence = ?1 AND person = ?2 AND seen_at > 0 AND EXISTS (SELECT 1 FROM move_persons p WHERE p.id = ?3 AND p.person = ?2)")
        .bind(L, o.former, order), /* plant:former-desks */
      c.db.prepare("UPDATE admitted_by SET team = ?3 WHERE licence = ?1 AND person = ?2 AND lead = ?5 AND team IS NULL AND EXISTS (SELECT 1 FROM admitted_by s WHERE s.licence = ?1 AND s.person = ?2 AND s.team = ?3) "
        + "AND EXISTS (SELECT 1 FROM move_persons p WHERE p.id = ?4 AND p.person = ?2)").bind(L, o.former, o.team, order, to), /* plant:former-own */
      said("UPDATE OR IGNORE admitted_by SET lead = ?5 WHERE lead <> ?5 AND " + ALONG, [order, to]), /* plant:former-lead */
      said("DELETE FROM admitted_by WHERE lead <> ?5 AND " + ALONG, [order, to])];
  }
  /* AN ORDER STANDS, over people_orders `r`, while who is on the team is as it left it: a later act by any route that changed that is the one
     that stands, and the order says nothing more. */
  const ORDER_STANDS = r => "(CASE " + r + ".kind WHEN 'on' THEN " + PLACED(r + ".licence", r + ".person", r + ".team") + " ELSE NOT " + PLACED(r + ".licence", r + ".person", r + ".team") + " END)";
  /* Person P taken off team T, by an order that stands, whichever Studio has done it yet: no door of that team is handed them, by themselves or
     by an earlier move order, and no earlier move order tells its leader to let them in. */
  const TAKEN_OFF = (L, P, T) => "(EXISTS (SELECT 1 FROM people_orders po WHERE po.team = " + T + " AND po.person = " + P + " AND po.kind = 'off') AND NOT " + PLACED(L, P, T) + ")";
  /* A change of leader of the team `T` waits for its new leader's Studio. */
  const CHANGE_WAITS = T => "EXISTS (SELECT 1 FROM move_orders cw WHERE cw.team = " + T + " AND cw.whole = 1 AND cw.to_team IS NULL)";
  /* The other half of the move `r` belongs to is completed as its 'on': the person has been let in there. */
  const LET_IN = r => "EXISTS (SELECT 1 FROM people_orders h WHERE h.id = " + r + ".pair AND h.kind = 'on' AND h.done_at > 0)";
  /* How long an order waits before it reads as lapsed; nothing is written or undone then, and it completes all the same. */
  const PEOPLE_LAPSE_MS = 14 * DAY;
  const lapsedOf = (at, now) => (at + PEOPLE_LAPSE_MS <= now ? { lapsed: at + PEOPLE_LAPSE_MS } : {});
  const PEOPLE_ACTS = ["add", "move", "off", "withdraw"], PEOPLE_MAX = 50, PEOPLE_LISTED = 200, PEOPLE_OFFS = 16;
  const PEOPLE_WHY = /^[a-z][a-z-]{1,30}$/;
  /* The teams of the JSON list ?2 as an order reads them: the record, whether its leader leads now (`leads`), whether they hold the role at least
     (`role`), and whether a change of leader waits. */
  const teamsRead = (c, L, ids) => c.db.prepare("SELECT t.team AS team, t.rt AS rt, t.url AS url, t.person AS person, t.ended_at AS ended, " + CHANGE_WAITS("t.team") + " AS waits, "
    + "EXISTS (SELECT 1 FROM seats s WHERE s.licence = ?1 AND s.person = t.person AND s.proved_at > 0) AND " + leadsOn("t.person", "?1") + " AS leads, " + leadsOn("t.person", "?1") + " AS role "
    + "FROM teams t WHERE " + TEAM_HERE + " AND t.team IN (SELECT value FROM json_each(?2))").bind(L, JSON.stringify(ids));
  /* A person's admissions and orders on licence ?1 as text, so a batch can hold itself to what its reads saw: of an order also whether it, or one it keeps to bring
     back, wrote the person's name, which the company's switch turned off meanwhile makes their own (licence/set). */
  const ADMITTED_TEXT = P => "(SELECT json_group_array(x) FROM (SELECT lead || '|' || COALESCE(team, '') AS x FROM admitted_by WHERE licence = ?1 AND person = " + P + " ORDER BY x))";
  const ORDERS_TEXT = P => "(SELECT json_group_array(x) FROM (SELECT id || '|' || done_at || '|' || (COALESCE(instr(was, '\"n\":true'), 0) > 0) AS x FROM people_orders WHERE licence = ?1 AND person = " + P + " ORDER BY x))";
  /* What is read of the persons `named` before an order on them: their admissions and orders, the key's lists they are on, their live desks,
     the doors an earlier move order was to hand those, and whether they are let in by name. */
  async function peopleRead(c, L, named) {
    const N = JSON.stringify(named), by = rows => { const m = new Map(named.map(p => [p, []])); for (const r of rows) m.get(r.person).push(r); return p => m.get(p); };
    const [admits, orders, keyed, desks, trail, names] = (await c.db.batch([
      c.db.prepare("SELECT person, lead, team FROM admitted_by WHERE licence = ?1 AND person IN (SELECT value FROM json_each(?2)) ORDER BY person, lead").bind(L, N),
      c.db.prepare("SELECT o.*, " + ORDER_STANDS("o") + " AS stands FROM people_orders o WHERE o.licence = ?1 AND o.person IN (SELECT value FROM json_each(?2)) ORDER BY o.at, o.id").bind(L, N),
      c.db.prepare("SELECT p.person AS person, p.team AS team, k.epoch AS epoch, k.rev AS rev FROM team_key_people p JOIN team_keys k ON k.team = p.team "
        + "WHERE p.person IN (SELECT value FROM json_each(?1))").bind(N),
      c.db.prepare("SELECT DISTINCT person, desk_key AS desk FROM desk_keys WHERE licence = ?1 AND seen_at > 0 AND person IN (SELECT value FROM json_each(?2)) ORDER BY desk_key").bind(L, N),
      c.db.prepare("SELECT k.person AS person, k.desk_key AS desk, k.froms AS froms, k.hands AS hands, o.rt AS rt, o.to_team AS into_team, t.rt AS into_rt FROM move_desks k "
        + "JOIN move_orders o ON o.id = k.id JOIN teams t ON t.team = o.to_team WHERE o.licence = ?1 AND k.person IN (SELECT value FROM json_each(?2)) ORDER BY o.at DESC, o.id").bind(L, N),
      c.db.prepare("SELECT j.value AS person FROM json_each(?2) j WHERE EXISTS (SELECT 1 FROM admits a WHERE a.licence = ?1 AND a.org = ?3 || j.value)").bind(L, N, PERSON),
    ])).map(r => r.results);
    return { admits: by(admits), orders: by(orders), keyed: by(keyed), desks: by(desks), trail: by(trail), named: by(names) };
  }
  /* THE DOOR A MOVED PERSON'S DESKS ARE HANDED, as a move order of the one person into team `to` naming it at once: each live desk with the relay
     teams it may be on (`fromsOf`), so one off through two moves walks straight to the last. Those one act takes from one team to another share an
     order (`ids`), so the leader's list has one row of it. `id` null and no statement where no desk is on another. */
  function carried(c, L, P, to, from, desks, ids, fromsOf, invited) {
    const rows = desks.map(d => [d.desk, [...new Set(fromsOf(d.desk))].filter(rt => typeof rt === "string" && rt !== to.rt).slice(0, 16)]).filter(r => r[1].length);
    if (!rows.length || !from || !from.url || !to.rt || !to.person) return { id: null, stmts: [] };
    const way = from.team + to.team, id = ids.get(way) || randomHex(16);
    ids.set(way, id);
    return { id, stmts: [
      c.db.prepare("INSERT OR IGNORE INTO move_orders (id, licence, team, rt, url, from_person, to_person, to_team, whole, at, invited) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 0, ?9, ?10)")
        .bind(id, L, from.team, from.rt || rows[0][1][0], from.url, from.person, to.person, to.team, c.now, invited ? 1 : 0),
      c.db.prepare("INSERT INTO move_desks (id, desk_key, person, froms) SELECT ?1, json_extract(value, '$[0]'), ?2, json_extract(value, '$[1]') FROM json_each(?3)").bind(id, P, JSON.stringify(rows)),
      c.db.prepare("INSERT INTO move_persons (id, person) VALUES (?1, ?2)").bind(id, P)] };
  }
  /* ...and let in by name, as every other placing writes it: the owner's choice to seat everyone at the company may not reach them (guestOf). */
  const namedPut = (c, L, P) => c.db.prepare("INSERT INTO admits (licence, provider, org) SELECT ?1, p.provider, ?3 || p.person FROM persons p WHERE p.person = ?2 ON CONFLICT DO NOTHING").bind(L, P, PERSON);
  /* ...and that name taken back with the order made at `at` that wrote it, before the admissions it made go: not from one who leads there now, nor where an
     admission of theirs says they were named since, on no team, on another, or by the leader of `team` themselves (put_at alone moves then). */
  const namedGone = (c, L, P, at, team) => c.db.prepare("DELETE FROM admits WHERE licence = ?1 AND org = ?3 || ?2 AND NOT " + leadsOn("?2", "?1") + " AND NOT EXISTS (SELECT 1 FROM admitted_by a "
    + "WHERE a.licence = ?1 AND a.person = ?2 AND a.put_at > ?4 AND NOT (a.team IS ?5 AND a.placed_at = a.put_at))").bind(L, P, PERSON, at, team); /* plant:named-gone */
  const orderPut = (c, o) => c.db.prepare("INSERT OR REPLACE INTO people_orders (id, licence, team, person, kind, pair, other, by, at, done_at, quiet, why, move, was, invited, left_at) "
    + "VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16)").bind(o.id, o.licence, o.team, o.person, o.kind, o.pair || null, o.other || null, o.by, o.at, o.done_at || 0,
    o.quiet ? 1 : 0, o.why || null, o.move || null, o.was ? (typeof o.was === "string" ? o.was : JSON.stringify(o.was)) : null, o.invited ? 1 : 0, o.left_at || 0);
  const admitPut = (c, L, P, lead, team, put) => c.db.prepare("INSERT INTO admitted_by (licence, person, lead, team, placed_at, put_at) VALUES (?1, ?2, ?3, ?4, ?5, ?5) "
    + "ON CONFLICT (licence, person, lead) DO UPDATE SET team = excluded.team, " + PUT_LATEST).bind(L, P, lead, team, put === undefined ? c.now : put);
  /* Someone added to a team they are on here already is put on it anew: its leader may have taken their computer off, and this service never heard. */
  const placedAgain = (c, L, P, to) => c.db.prepare("UPDATE admitted_by SET team = ?3, placed_at = ?5, put_at = ?5 WHERE licence = ?1 AND person = ?2 "
    + "AND (team = ?3 OR (team IS NULL AND lead = ?4))").bind(L, P, to.team, to.person, c.now);
  const admitsGone = (c, L, P, rows) => c.db.prepare("DELETE FROM admitted_by WHERE licence = ?1 AND person = ?2 AND lead IN (SELECT value FROM json_each(?3))").bind(L, P, JSON.stringify(rows.map(r => r.lead)));
  /* An admission kept as one by name, on no team: its leader made it themselves, and a removal by the leader before them ends the place alone. */
  const offTeam = (c, L, P, lead) => c.db.prepare("UPDATE admitted_by SET team = NULL, came_from = NULL WHERE licence = ?1 AND person = ?2 AND lead = ?3").bind(L, P, lead); /* plant:carried-kept */
  /* Off the list of people the team's key may be handed to, whatever admission had put them on the team. */
  const unkeyed = (c, team, P) => c.db.prepare("DELETE FROM team_key_people WHERE team = ?1 AND person = ?2").bind(team, P);
  /* An order this one replaces, kept inside it so a withdrawal gives it back: one deep. */
  const keptOrder = o => { if (!o) return null; const was = JSON.parse(o.was || "null"); return Object.assign({}, o, { stands: undefined, was: was && Object.assign(was, { f: null, t: null }) }); };

  /* ONE PERSON ADDED, MOVED OR TAKEN OFF: {did, why} where nothing is to be written, else {stmts}, with `did` where the answer is not "done". `from` and
     `to` are the teams left and joined (teamsRead), either null; `on` the teams of the licence the person is on, `x` what was read of them (peopleRead). `by` who orders it: an
     administrator (adminOf), or {licence, person, invited} the leader whose invitation the person joins on, which is no administrator's act, `also` the relay
     teams of any further team they leave, `own` where that leader is the person, who joins the team they lead: that needs no admission, `put` when the
     invitation was made; or {licence, person, former} the leader the team had when they removed the person (carriedOff), no administrator's act either,
     `keeps` the leader whose admission stays, on no team; or {licence, person, left} that person, who left at `left` (teamLeft), which nobody undoes. */
  function peopleOrdered(c, by, act, P, from, to, on, x) {
    const L = by.licence, invited = by.invited === true, had = x.admits(P), orders = x.orders(P), kept = why => ({ did: "kept", why });
    /* Nobody is taken off a team they lead; nor, by the word of the leader before them (`former`), off one they were made the leader of since. */
    if ((from && from.person === P && (from.role === 1 || by.former === true)) || (to /* plant:ordered-role */ && to.person === P && by.own !== true)) return kept("leads");
    if (to && on.has(to.team)) return from && on.has(from.team) ? kept("on-team") : { did: "already", stmts: [placedAgain(c, L, P, to),
      adminAct(c, by, "team/people", { whom: P, team: to.team, what: "add" })] };
    if (act === "add" && on.size) return kept("on-team");
    if (from && !on.has(from.team)) return act === "off" ? { did: "already" } : kept("off-team");
    /* The rows that put them on the team left, one naming no team under its leader included; and one of the new leader's own, which is placed. */
    const left = from ? had.filter(a => a.team === from.team || (a.team === null && a.lead === from.person)) : [], met = to ? had.filter(a => a.lead === to.person && !left.includes(a)) : [];
    const gone = left.filter(a => !by.keeps || a.lead !== by.keeps);
    /* One admission a leader: on another team of the leader joined, they stay on it. */
    if (met.some(a => a.team !== null && on.has(a.team))) return kept("on-team");
    const key = from ? x.keyed(P).find(k => k.team === from.team) : null, prior = t => (t ? keptOrder(orders.find(o => o.team === t.team)) : null);
    const was = { a: left.concat(met).map(a => [a.lead, a.team]), from: from ? from.team : null, lead: from ? from.person : null, key: key ? [key.epoch, key.rev] : null,
      o: [...on].filter(t => !from || t !== from.team), f: prior(from), t: prior(to) };
    /* Let in by name by this order alone, so a withdrawal takes that back too (namedGone). */
    if (to && by.own !== true && !invited && !x.named(P).length) was.n = true; /* plant:ordered-names */
    const off = randomHex(16), into = randomHex(16);
    /* A desk may still be on a team they were taken off whose leader's Studio has not done it, or on one an earlier move was to bring it from. */
    const waits = orders.filter(o => o.kind === "off" && o.stands && o.done_at === 0 && (!to || o.team !== to.team)), last = waits.length ? x.team(waits[waits.length - 1].team) : null;
    const door = to ? carried(c, L, P, to, from || last, x.desks(P), x.ids, desk => (from ? [from.rt] : []).concat(by.also || [], waits.map(o => (x.team(o.team) || {}).rt),
      from ? x.trail(P).filter(r => r.desk === desk && r.into_team === from.team).flatMap(r => { const f = JSON.parse(r.froms || "null"); return Array.isArray(f) && f.length ? f : [r.rt]; }) : []), invited) : { id: null, stmts: [] };
    return { stmts: [].concat(
      gone.length ? [admitsGone(c, L, P, gone)] : [], gone.length < left.length ? [offTeam(c, L, P, by.keeps)] : [], from ? [unkeyed(c, from.team, P)] : [],
      to && by.own !== true ? [admitPut(c, L, P, to.person, to.team, by.put)] : [],
      to && by.own !== true && !invited ? [namedPut(c, L, P)] : [], /* plant:ordered-named */
      from ? [orderPut(c, { id: off, licence: L, team: from.team, person: P, kind: "off", pair: to ? into : null, other: to ? to.team : null, by: by.person, at: c.now, was: by.left ? null : was, invited, quiet: by.quiet, left_at: by.left })] : [],
      to ? [orderPut(c, { id: into, licence: L, team: to.team, person: P, kind: "on", pair: from ? off : null, other: from ? from.team : null, by: by.person, at: c.now, move: door.id, was, invited })] : [],
      door.stmts, invited || by.former === true || by.left ? [] : [adminAct(c, by, "team/people", { whom: P, team: (from || to).team, what: act === "move" ? "move:" + to.team : act })]) };
  }

  /* ONE PERSON'S ORDER AT `team` WITHDRAWN, both halves of a move together: {did, why} or {stmts}. A LATER ACT STANDS: it is put back only while
     the person's teams are as it left them. Let in at the team joined, it is completed, whatever the team left has still to do. Each half is
     replaced by its opposite, `quiet`, under an id of its own, since the leader's Studio may have acted on it and not yet said so; back on a
     team whose Studio has already taken them off, they wait to be let in again like anyone. */
  function peopleWithdrawn(c, admin, P, team, on, x) {
    const L = admin.licence, orders = x.orders(P), kept = why => ({ did: "kept", why }), r = orders.find(o => o.team === team);
    if (!r || r.quiet) return { did: "already" };
    const half = r.pair ? orders.find(o => o.id === r.pair) : null, into = [r, half].find(o => o && o.kind === "on"), off = [r, half].find(o => o && o.kind === "off");
    if (into ? into.done_at > 0 : off.done_at > 0) return kept("done");
    const was = JSON.parse(r.was || "null");
    if (!was || (r.pair && !half) || [into, off].some(o => o && !o.stands) || [...on].some(t => !was.o.includes(t) && !(into && t === into.team))) return kept("since");
    const back = off ? x.team(off.team) : null, joined = into ? x.team(into.team) : null;
    if ([back, joined].some(t => t && t.person !== null && !ownerAllows(admin, t.person))) return kept("owner");
    if (off && (!back || back.ended > 0)) return kept("ended");
    if (back && back.waits) return kept("moving");
    const now = c.now, had = x.admits(P), stmts = [], redone = off && off.done_at > 0;
    if (into) {
      const door = into.move, prior = was.t;
      if (was.n === true) stmts.push(namedGone(c, L, P, into.at, into.team));
      stmts.push(admitsGone(c, L, P, had.filter(a => a.team === into.team)), unkeyed(c, into.team, P));
      if (door) stmts.push(...["move_desks", "move_persons"].map(t => c.db.prepare("DELETE FROM " + t + " WHERE id = ?1 AND person = ?2").bind(door, P)),
        c.db.prepare("DELETE FROM move_orders WHERE id = ?1 AND NOT EXISTS (SELECT 1 FROM move_persons WHERE id = ?1)").bind(door));
      stmts.push(orderPut(c, prior && prior.kind === "off" ? Object.assign({}, prior, { id: randomHex(16), team: into.team, done_at: 0, quiet: prior.quiet || prior.done_at > 0 })
        : { id: randomHex(16), licence: L, team: into.team, person: P, kind: "off", by: admin.person, at: now, quiet: true }));
    }
    /* Each admission as it was, but one that put them on the team left goes back under whoever leads that team now, on the team it has become. */
    const leader = back && (back.leads || !admin.owner ? back.person || "left:" + back.team : admin.owner);
    for (const [lead, t] of was.a) {
      const theirs = back && (t === was.from || t === null) && lead === was.lead;
      stmts.push(admitPut(c, L, P, theirs ? leader : lead, back && (t === was.from || (theirs && (back.team !== was.from || leader !== lead))) ? back.team : t));
    }
    if (back) {
      if (was.key && !redone) stmts.push(c.db.prepare("INSERT OR IGNORE INTO team_key_people (team, person) SELECT team, ?2 FROM team_keys WHERE team = ?1 AND epoch = ?3 AND rev = ?4")
        .bind(back.team, P, was.key[0], was.key[1]));
      const prior = was.f && was.f.kind === "on" ? was.f : null, id = randomHex(16), fresh = !prior || prior.done_at > 0;
      if (prior && prior.pair) stmts.push(c.db.prepare("UPDATE people_orders SET pair = ?2 WHERE pair = ?1").bind(prior.id, id));
      /* Desks handed the other team's door already are handed one back. */
      const handed = into ? x.trail(P).filter(t => t.hands > 0 && t.into_rt && t.into_rt !== back.rt) : [];
      const door = back.leads ? carried(c, L, P, back, joined, x.desks(P), x.ids, desk => handed.filter(t => t.desk === desk).map(t => t.into_rt)) : { id: null, stmts: [] };
      stmts.push(orderPut(c, fresh ? { id, licence: L, team: back.team, person: P, kind: "on", by: admin.person, at: now, quiet: !redone, move: door.id }
        : Object.assign({}, prior, { id, team: back.team, move: door.id || prior.move })), ...door.stmts);
    }
    stmts.push(adminAct(c, admin, "team/people", { whom: P, team, what: "withdraw" }));
    return { stmts };
  }

  /* THE TEAMS ONE ACT ON LICENCE L READS (teamsRead), each once: `get` one learnt, null where there is none, after `learn`. */
  const teamBook = (c, L) => { const teams = new Map(); return { get: t => teams.get(t) || null,
    learn: async ids => { const want = ids.filter(t => t && !teams.has(t)); if (want.length) for (const r of (await teamsRead(c, L, want).all()).results) teams.set(r.team, r); } }; };
  /* What an order on the persons `ps` reads (peopleRead), with the teams each is on (`on`), `named` counted besides those listed. */
  async function peopleNow(c, L, entra, ps, book, ids, named) {
    const T = await orgTeamsOf(c, L, entra), listed = new Set(T.all.map(r => r.team).concat(named)), on = new Map(ps.map(p => [p, new Set()]));
    for (const r of (await c.db.prepare(ORG_ON(true)).bind(L, T.loose, JSON.stringify(ps)).all()).results) if (listed.has(r.team)) on.get(r.person).add(r.team);
    const x = await peopleRead(c, L, ps);
    await book.learn([...new Set(ps.flatMap(p => x.orders(p).map(o => o.team)))]);
    return Object.assign(x, { ids, on: p => on.get(p), team: book.get });
  }
  /* The first statement of a batch on person P, which fails it as no JSON where P changed since `x` was read, was removed from the licence, or the
     team joined (`dest`) is no longer led by whom it was or waits for a new leader; `still` SQL over ?1 the licence and ?3 `by`. */
  const peopleGuard = (c, L, P, by, still, x, dest) => c.db.prepare("SELECT json(CASE WHEN " + still + " AND " + ADMITTED_TEXT("?2") + " = ?4 AND " + ORDERS_TEXT("?2") + " = ?5 "
    + "AND NOT EXISTS (SELECT 1 FROM licence_exclusions WHERE licence = ?1 AND person = ?2) AND (?6 IS NULL OR (EXISTS (SELECT 1 FROM teams WHERE team = ?6 AND person = ?7 AND ended_at = 0) "
    + "AND NOT " + CHANGE_WAITS("?6") + ")) THEN '0' ELSE 'changed meanwhile' END) AS ok")
    .bind(L, P, by, JSON.stringify(x.admits(P).map(a => a.lead + "|" + (a.team || "")).sort()), JSON.stringify(x.orders(P).map(o => o.id + "|" + o.done_at + "|" + (String(o.was).includes('"n":true') ? 1 : 0)).sort()), dest && dest.team, dest && dest.person);
  const changedSince = e => /JSON/i.test(String(e && e.message));

  /* A JOIN ON AN INVITATION BY SOMEONE ON ANOTHER TEAM OF THE LICENCE: an administrator's move (peopleOrdered), the inviting leader `lead` in the
     administrator's place, in one batch with what the Join spends (`after`) and only while `go` holds (SQL, the invitation still there). The seat
     they hold here is kept as it is; one they do not hold is taken by `place` (placeStatements) in the same batch, or nothing is written. Every other
     team here they are on is left too, a desk being on one at a time, but none they lead. null where they are on no other team here, or the
     invitation names none, and the caller's own way stands; else "moved", also where another press or an administrator put them on it
     meanwhile, "full" where the seat it needs is not there, or "gone", nothing written, where the invitation is not there to take, is not
     the one pressed (`named`), or its team is not led now. `own`: the person's own Join of a team they lead (joinOwn), whose seat the caller read. */
  async function joinMoves(c, o) {
    const { L, P, lead, team, go, place } = o;
    if (typeof team !== "string") return null;
    const by = { licence: L, person: lead, invited: true, own: o.own === true, put: o.put }, entra = o.own ? o.entra : !place, book = teamBook(c, L);
    const seated = !place || !!(await c.db.prepare("SELECT 1 AS s FROM seats WHERE person = ?1 AND licence = ?2 AND proved_at > 0").bind(P, L).first());
    const holds = cond => statementOf(c.db, q => "SELECT json(CASE WHEN " + cond(q) + " THEN '0' ELSE 'changed meanwhile' END) AS ok");
    for (let n = 0; n < 2; n++) {
      const at = await standing(c.db, L, P);
      if (n && at.on.has(team)) { await c.db.batch(o.after); return "moved"; }
      if (o.own && !at.on.size) return n ? "moved" : null;
      if (at.on.has(team) || !at.on.size) return n ? "gone" : null;
      if (!o.named) return "gone";
      /* A team of the inviting leader's own first: one admission a leader. The batch holds itself to each still being theirs, so of two presses at
         once the second finds nothing to leave. */
      const left = [...at.on.values()].sort((a, b) => (b.person === lead) - (a.person === lead));
      await book.learn([team, ...at.on.keys()]);
      const to = book.get(team);
      if (!to || to.ended > 0 || to.waits || !to.leads || to.person !== lead) return "gone";
      /* Of several teams they led, the service cannot tell which their desk is on. */
      const led = o.own ? [] : (await c.db.prepare("SELECT rt FROM teams WHERE person = ?1 AND licence = ?2 AND ended_at = 0").bind(P, L).all()).results; /* plant:join-led-also */
      by.also = left.slice(1).map(t => (book.get(t.team) || {}).rt).concat(led.map(t => t.rt));
      const x = await peopleNow(c, L, entra, [P], book, new Map(), [team]), d = peopleOrdered(c, by, "move", P, book.get(left[0].team), to, new Set([left[0].team]), x);
      if (!d.stmts) return "gone";
      const rest = left.slice(1).flatMap(t => [unkeyed(c, t.team, P), orderPut(c, { id: randomHex(16), licence: L, team: t.team, person: P, kind: "off", other: team, by: lead, at: c.now, invited: true })]);
      try {
        await c.db.batch([peopleGuard(c, L, P, lead, "?3 = ?3", x, to), holds(go), holds(q => left.map(t => PLACED(q(L), q(P), q(t.team))).join(" AND "))].concat(seated ? [] : place.stmts, seated ? [] : [holds(place.done)],
          d.stmts, rest, [c.db.prepare("DELETE FROM admitted_by WHERE licence = ?1 AND person = ?2 AND lead <> ?3").bind(L, P, lead)],
          !place ? [] : [c.db.prepare("INSERT INTO admits (licence, provider, org) VALUES (?1, ?2, ?3) ON CONFLICT DO NOTHING").bind(L, o.provider, PERSON + P)], o.after));
        return "moved";
      } catch (e) { if (!changedSince(e)) throw e; }
    }
    return !seated && await statementOf(c.db, q => "SELECT 1 AS s WHERE " + go(q)).first() ? "full" : "gone";
  }

  /* THE TEAMS A DESK'S PERSON LEADS on licence L, as the doors it is handed beside its certificate name them (signin/desk's `own`): each once,
     {licence, person, team, key, label, leaves}, the licence and themselves as a Join names them, the key its door stands under, the team's
     name, and in `leaves` the team of someone else's they are on there, {team, name, leader}, where a Join takes them off one. A team that
     waits for another leader is none of theirs. Told to that person alone. */
  async function ownTeamsOf(c, L, P, doors) {
    const led = new Set((await c.db.prepare("SELECT t.team || '/' || b.lead AS at FROM teams t JOIN bindings b ON b.person = t.person AND b.licence = ?1 WHERE t.person = ?2 AND t.ended_at = 0 "
      + "AND t.team IN (SELECT value FROM json_each(?3)) AND NOT " + CHANGE_WAITS("t.team")).bind(L, P, JSON.stringify(doors.map(d => d.team))).all()).results.map(r => r.at));
    const mine = doors.filter(d => led.has(d.team + "/" + d.lead)).filter((d, i, a) => a.findIndex(x => x.team === d.team) === i);
    if (!mine.length) return null;
    const from = (await standing(c.db, L, P)).on.values().next().value, licence = await refOf(c.cfg, L), person = await personOutOf(c.cfg, L, P);
    const named = await teamNames(c.db, c.env, mine.concat(from || []).map(d => [L, d.team])), leaves = from ? { leaves: { team: from.team, name: named(L, from.team) || null, leader: typeof from.leader === "string" ? from.leader : null } } : {};
    return mine.map(d => Object.assign({ licence, person, team: d.team, key: d.lead, label: named(L, d.team) || null }, leaves));
  }
  /* A LEADER'S DESK JOINS THE TEAM THEY LEAD (ask, from a desk, naming themselves as the lead): off any other team of the same licence by the
     order a move by invitation is (joinMoves), and nothing written where they are on none. Their role, their keys and the team are as they
     were. null where the press is no such Join: another licence's, another's team, or one whose door no leading key of theirs holds. */
  async function joinOwn(c, who, b) {
    const P = who.person, now = c.now;
    if (b.kind !== "desk" || b.team === undefined) return null;
    const seat = await c.db.prepare("SELECT s.licence AS L, l.seat_source AS source FROM seats s JOIN licences l ON l.id = s.licence WHERE s.person = ?1 AND s.proved_at > 0").bind(P).first();
    if (!seat || await refOf(c.cfg, seat.L) !== b.licence || await personOutOf(c.cfg, seat.L, P) !== b.lead) return null;
    const L = seat.L, go = q => { const p = q(P), l = q(L); return "EXISTS (SELECT 1 FROM seats os WHERE os.person = " + p + " AND os.licence = " + l + " AND os.proved_at > 0) AND " + leadsOn(p, l)
      + " AND EXISTS (SELECT 1 FROM teams ot WHERE ot.team = " + q(b.team) + " AND ot.person = " + p + " AND ot.ended_at = 0) AND EXISTS (SELECT 1 FROM licences l WHERE l.id = " + l + " AND " + INVITE_JOINABLE(q, now) + ")"; };
    const door = await c.db.prepare("SELECT 1 AS d FROM doors d JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence JOIN licences l ON l.id = d.licence WHERE d.licence = ?1 AND d.team = ?4 AND b.person = ?3 AND " + DOOR_LEAD_LIVE)
      .bind(L, now - PROOF_MS, P, b.team, now - ENTRA_PROOF_MS, now, DAY).first();
    if (!door || !await statementOf(c.db, q => "SELECT 1 AS g WHERE " + go(q)).first()) return null;
    const moved = await joinMoves(c, { L, P, lead: P, team: b.team, named: true, own: true, entra: seat.source === "entra", go, after: [] });
    return moved === null || moved === "moved" ? answer(200, { ok: true, state: "accepted" }) : noSeatHere();
  }

  /* WHERE A TEAM'S FORMER LEADER'S REMOVAL FINDS THE PEOPLE A CHANGE OF LEADER CARRIED (admitted_by.came_from): the rows of licence L for the pseudonym
     `out` that came from a team `lead` led, `team` alone where it is given, whose person was on it by `until` and was put on none since, each {person, lead,
     team, put, own}, `put` the row's own time and `own` where a leader it came to had admitted them already. A word made after the change is no removal of that leader's; it may say later
     than it was by as far as the clocks may stand apart (skew). None is heard MOVE_KEEP_DAYS after the change, as its time is the asker's own word. */
  async function carriedBy(c, L, lead, out, team, until) {
    const got = [];
    for (const r of (await c.db.prepare("SELECT person, lead, team, came_from, put_at AS put, " + PUT_ON("a") + " AS made FROM admitted_by a WHERE licence = ?1 AND team IS NOT NULL AND instr(came_from, ?2) > 0").bind(L, lead).all()).results) {
      if (r.made > until) continue; /* plant:carried-since */
      const from = JSON.parse(r.came_from), i = from.findIndex(h => h[0] === lead && (team === undefined || h[1] === team) && h[2] <= until && until <= h[3] + skew /* plant:carried-time */ && c.now - h[3] < MOVE_KEEP_MS);
      if (i >= 0 && await personOutOf(c.cfg, L, r.person) === out) got.push({ person: r.person, lead: r.lead, team: r.team, put: r.put, own: from.slice(i).some(h => h[4] === 1) });
    }
    return got;
  }
  /* One of those taken off the team they are on now, as an administrator's order would, by `lead` who removed them: {first, stmts} for a batch, `first` failing
     it where anything changed since. Someone who leads that team now, or is to once it is named, was made its leader since, and stays; one on a team nobody leads goes by their admission. That team's Studio is told, so a computer of theirs it let in goes too. */
  async function carriedOff(c, L, lead, r) {
    const entra = !!(await c.db.prepare("SELECT 1 AS e FROM licences WHERE id = ?1 AND seat_source = 'entra'").bind(L).first()), book = teamBook(c, L);
    await book.learn([r.team]);
    const x = await peopleNow(c, L, entra, [r.person], book, new Map(), [r.team]), from = book.get(r.team);
    const d = from ? peopleOrdered(c, { licence: L, person: lead, former: true, quiet: r.quiet, keeps: r.own ? r.lead : null }, "off", r.person, from, null, x.on(r.person), x) : {};
    return { first: [peopleGuard(c, L, r.person, lead, "?3 = ?3", x, null), c.db.prepare("SELECT json(CASE WHEN EXISTS (SELECT 1 FROM admitted_by WHERE licence = ?1 AND person = ?2 AND lead = ?3 "
      + "AND team = ?4 AND put_at = ?5) THEN '0' ELSE 'changed meanwhile' END) AS ok").bind(L, r.person, r.lead, r.team, r.put)],
    stmts: r.lead === r.person || d.did === "kept" ? [] : d.stmts || [r.own ? offTeam(c, L, r.person, r.lead) : admitsGone(c, L, r.person, [r])] };
  }
  /* PERSON P OFF THE TEAM `team` THEY LEFT AT `told` as their computer `desk` says, or off the one a change of leader made since has carried them to, on each licence: true once that stands,
     false where it changed under two reads. Whom a later act put on it since stays (PUT_ON), and nobody leaves a team they lead. */
  async function teamLeft(c, P, team, told, desk) {
    const read = async () => (await c.db.prepare("SELECT licence, lead, team, came_from, put_at AS put, " + PUT_ON("a") + " AS made, (SELECT t.team FROM teams t WHERE t.person = a.lead AND t.team = ?2) AS theirs "
      + "FROM admitted_by a WHERE person = ?1").bind(P, team).all()).results;
    const off = [...new Set((await read()).flatMap(r => [team].concat(r.team !== null && r.team !== team && JSON.parse(r.came_from || "[]").some(h => h[1] === team && told <= h[3] + skew) /* plant:leave-carried */ ? [r.team] : [])
      .map(t => r.licence + "|" + t)))];
    for (const x of off) for (let n = 0; ; n++) {
      const L = Number(x.split("|")[0]), t = x.split("|")[1], all = (await read()).filter(r => r.licence === L), mine = all.filter(r => r.team === t || (r.team === null && r.theirs === t));
      const teams = JSON.stringify([...new Set([t, team].concat(mine.flatMap(r => JSON.parse(r.came_from || "[]").map(h => h[1]))))]), OF = "FROM asks WHERE licence = ?1 AND person = ?2 AND state = 'accepted' ";
      /* Never older than a Join pressed on the computer that says it, though it says so: that computer sends what it owes before it joins, but counts on from its last
         certificate, and after a restart from that alone. */
      const at = Math.max(told, (await c.db.prepare("SELECT MAX(answered_at) AS at " + OF + "AND key = ?3 AND team IN (SELECT value FROM json_each(?4))").bind(L, P, desk, teams).first()).at || 0); /* plant:leave-own-join */
      if (!await statementOf(c.db, q => "SELECT 1 AS p WHERE " + ADMITTED(q(L), q(P), q(t))).first() || mine.some(r => r.made > at)) break; /* plant:leave-since */
      /* ...nor anyone who has joined since themselves, on this team or on one it came from (joinSaid). */
      const joined = "EXISTS (SELECT 1 " + OF + "AND answered_at > ?3 AND team IN (SELECT value FROM json_each(?4)))"; /* plant:leave-joined */
      if (await c.db.prepare("SELECT 1 AS j WHERE " + joined).bind(L, P, at, teams).first()) break;
      const entra = !!(await c.db.prepare("SELECT 1 AS e FROM licences WHERE id = ?1 AND seat_source = 'entra'").bind(L).first()), book = teamBook(c, L);
      await book.learn([t]);
      const now = await peopleNow(c, L, entra, [P], book, new Map(), [t]), from = book.get(t);
      const d = from ? peopleOrdered(c, { licence: L, person: P, left: at }, "off", P, from, null, now.on(P), now) : { stmts: [admitsGone(c, L, P, mine.filter(r => r.team === t))] };
      if (!d.stmts) break;
      /* Held to the times read too: someone put on it again meanwhile has the same row, newer. */
      const same = c.db.prepare("SELECT json(CASE WHEN (SELECT MAX(put_at) FROM admitted_by WHERE licence = ?1 AND person = ?2) = ?5 AND NOT " + joined + " THEN '0' ELSE 'changed meanwhile' END) AS ok").bind(L, P, at, teams, Math.max(...all.map(r => r.put)));
      try { await c.db.batch([peopleGuard(c, L, P, P, "?3 = ?3", now, null), same].concat(d.stmts)); break; } catch (e) { if (!changedSince(e)) throw e; if (n) return false; }
    }
    return true;
  }
  /* SOMEONE WHO LEFT A TEAM MAY ASK FOR IT AGAIN, its leader deciding (route ask, then person/admit or ask/refuse). Held by their own leaving alone, over
     people_orders `r`: an administrator's or a leader's taking off leaves no such row, or ends it (leftNoMore, removeStatements). */
  const LEFT_STANDS = r => "(" + r + ".kind = 'off' AND " + r + ".left_at > 0 AND NOT " + PLACED(r + ".licence", r + ".person", r + ".team") + ")";
  /* An open ask `a` made on such a leaving, still standing; never a Join by an address nobody confirmed, whatever its person left before. */
  const AGAIN = a => "(" + a + ".source <> 'unconfirmed' AND EXISTS (SELECT 1 FROM people_orders ar WHERE ar.licence = " + a + ".licence AND ar.person = " + a + ".person AND ar.team = " + a + ".team AND " + LEFT_STANDS("ar") + "))"; /* plant:again-left */
  /* Whether the ask `a` is for the person `who` to answer: the one it names, or for one made on a leaving whoever leads its team now. */
  const ASK_FOR = (a, who) => "CASE WHEN " + AGAIN(a) + " THEN EXISTS (SELECT 1 FROM teams t WHERE t.team = " + a + ".team AND t.person = " + who + " AND t.ended_at = 0) ELSE " + a + ".lead = " + who + " END"; /* plant:ask-for */
  /* Whether the list shows the open ask `a` still: one by someone on a team since they asked again is not. */
  const ASK_SHOWN = a => " AND NOT (" + AGAIN(a) + " AND EXISTS (SELECT 1 FROM admitted_by ae WHERE ae.licence = " + a + ".licence AND ae.person = " + a + ".person AND ae.team IS NOT NULL))"; /* plant:ask-shown */
  /* The teams person P left on licence L that they may ask for, newest first: led now, its door live, and only while they sit there and are on no team of it. */
  async function againOf(db, L, P, now) {
    const here = await standing(db, L, P);
    if (here.leads || here.on.size) return []; /* plant:again-elsewhere */
    const rows = (await db.prepare("SELECT r.team AS team, r.licence AS licence, t.person AS lead, p.name AS name, (t.person = l.owner) AS admin, d.lead AS door_key, "
      + "EXISTS (SELECT 1 FROM asks a WHERE a.licence = r.licence AND a.person = r.person AND a.team = r.team AND a.state = 'open' AND a.at > ?3) AS asked, "
      + "(SELECT a.state = 'refused' AND a.lead = t.person FROM asks a WHERE a.licence = r.licence AND a.person = r.person AND a.team = r.team AND a.at >= r.left_at ORDER BY a.at DESC LIMIT 1) AS declined "
      + "FROM people_orders r JOIN teams t ON t.team = r.team AND t.ended_at = 0 JOIN licences l ON l.id = r.licence JOIN doors d ON d.licence = r.licence AND d.team = r.team "
      + "JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence AND b.person = t.person LEFT JOIN persons p ON p.person = t.person "
      + "WHERE r.licence = ?1 AND r.person = ?4 AND " + LEFT_STANDS("r") + " AND NOT " + CHANGE_WAITS("r.team") + " AND " + DOOR_LEAD_LIVE
      + "AND EXISTS (SELECT 1 FROM seats ms WHERE ms.person = r.person AND ms.licence = r.licence AND ms.proved_at > 0) " /* plant:again-seat */
      + "ORDER BY r.at DESC, d.at DESC, d.lead").bind(L, now - PROOF_MS, now - ASK_MS, P, now - ENTRA_PROOF_MS, now, DAY).all()).results;
    return rows.filter((x, i) => rows.findIndex(y => y.team === x.team) === i).slice(0, LIST_MAX);
  }
  /* As their desk is told (signin/desk's `again`), in an invitation's shape, `asked` while the request waits for the leader, `declined` where this leader refused
     the last one, for as long as that request is kept. */
  async function againTold(db, env, cfg, L, P, now) {
    const rows = await againOf(db, L, P, now), named = rows.length ? await teamNames(db, env, rows.map(x => [L, x.team])) : null, out = [];
    for (const x of rows) out.push(Object.assign({ licence: await refOf(cfg, L), lead: Object.assign({ person: await personOutOf(cfg, L, x.lead), name: typeof x.name === "string" ? x.name : null }, x.admin === 1 ? { admin: true } : {}),
      team: x.team, label: named(L, x.team) || null }, x.asked === 1 ? { asked: true } : x.declined === 1 ? { declined: true } : {}));
    return out;
  }
  /* The person's press on one: kept as a request, and nothing else is written. null where `b` names no such team, or an invitation of its leader stands
     for them, whose Join is their own to take. */
  async function askedAgain(c, who, b) {
    if (b.kind !== "desk" || b.team === undefined) return null;
    const P = who.person, L = ((await c.db.prepare("SELECT licence FROM seats WHERE person = ?1 AND proved_at > 0").bind(P).first()) || {}).licence;
    if (L === undefined || await refOf(c.cfg, L) !== b.licence) return null;
    const x = (await againOf(c.db, L, P, c.now)).find(y => y.team === b.team);
    if (!x || await personOutOf(c.cfg, L, x.lead) !== b.lead) return null;
    if (await statementOf(c.db, q => "SELECT 1 AS i FROM invites i WHERE i.licence = " + q(L) + " AND i.lead = " + q(x.lead) + " AND " + inviteFor(q, who, "i") + " AND " + inviteOpen(q, "i", c.now)).first()) return null;
    await c.db.batch([
      c.db.prepare("DELETE FROM asks WHERE licence = ?1 AND person = ?2 AND state IN ('open', 'offered')").bind(L, P),
      c.db.prepare("INSERT INTO asks (id, licence, person, lead, team, key, source, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'org', ?7)").bind(randomHex(16), L, P, x.lead, x.team, b.key, c.now)]);
    return answer(200, { ok: true, state: "waiting", until: c.now + ASK_MS });
  }
  /* The open ask `id` made on a leaving, for whoever leads its team now or administers; null for any other. */
  const againAsk = (c, id, mine, admin) => c.db.prepare("SELECT a.id AS id, a.licence AS licence, a.person AS person, a.team AS team FROM asks a WHERE a.id = ?1 AND a.licence = ?2 AND a.state = 'open' AND a.at > ?3 AND " + AGAIN("a")
    + " AND (?5 = 1 OR EXISTS (SELECT 1 FROM teams t WHERE t.team = a.team AND t.person = ?4 AND t.ended_at = 0))").bind(id, mine.licence, c.now - ASK_MS, mine.person, admin ? 1 : 0).first(); /* plant:again-whose */
  /* THE LEADER LETS THEM IN: put on the team as an administrator's "add" puts anyone (peopleOrdered), so each of their computers is told to join, with
     the seat they have; in one batch that holds only while the ask is open, they are on no team, and nothing read has changed. */
  async function acceptAgain(c, a, admin) {
    const L = a.licence, P = a.person, entra = !!(await c.db.prepare("SELECT 1 AS e FROM licences WHERE id = ?1 AND seat_source = 'entra'").bind(L).first()), book = teamBook(c, L);
    await book.learn([a.team]);
    const to = book.get(a.team);
    if (!to || to.ended > 0 || to.waits || !to.leads) return noSeatHere();
    for (let n = 0; n < 2; n++) {
      const x = await peopleNow(c, L, entra, [P], book, new Map(), [a.team]), d = (await standing(c.db, L, P)).leads ? {} : peopleOrdered(c, { licence: L, person: to.person, invited: true }, "add", P, null, to, x.on(P), x);
      if (!d.stmts || d.did) return noSeatHere();
      const open = c.db.prepare("SELECT json(CASE WHEN EXISTS (SELECT 1 FROM asks a WHERE a.id = ?1 AND a.state = 'open' AND " + AGAIN("a") + ") AND EXISTS (SELECT 1 FROM seats WHERE person = ?2 AND licence = ?3 AND proved_at > 0) THEN '0' ELSE 'changed meanwhile' END) AS ok").bind(a.id, P, L);
      try {
        await c.db.batch([peopleGuard(c, L, P, to.person, "?3 = ?3", x, to), open].concat(d.stmts, [c.db.prepare("UPDATE asks SET state = 'accepted', answered_at = ?1 WHERE id = ?2").bind(c.now, a.id)],
          admin ? [adminAct(c, admin, "person/admit:ask", { whom: P, team: a.team, what: a.id })] : []));
        return answer(200, { ok: true, admitted: a.id, person: await personOutOf(c.cfg, L, P), seated: true });
      } catch (e) { if (!changedSince(e)) throw e; }
    }
    return noSeatHere();
  }
  /* A leader's or an administrator's own removal of the pseudonym `out`, from `team` or every team where none is given, of someone who had left it already. */
  async function leftNoMore(c, L, out, team) {
    for (const r of (await c.db.prepare("SELECT DISTINCT person FROM people_orders WHERE licence = ?1 AND left_at > 0 AND (?2 IS NULL OR team = ?2)").bind(L, team === undefined ? null : team).all()).results)
      if (await personOutOf(c.cfg, L, r.person) === out) await c.db.batch([
        c.db.prepare("DELETE FROM asks WHERE licence = ?1 AND person = ?2 AND state = 'open' AND team IS NOT NULL AND (?3 IS NULL OR team = ?3)").bind(L, r.person, team === undefined ? null : team),
        c.db.prepare("UPDATE people_orders SET left_at = 0, by = 'left' WHERE licence = ?1 AND person = ?2 AND left_at > 0 AND (?3 IS NULL OR team = ?3)").bind(L, r.person, team === undefined ? null : team)]); /* plant:again-removed */
  }

  /* A REMOVAL SPENDS THE INVITATIONS MADE BEFORE IT, statements: those to person P on L, their waiting Accepts with them, of `lead` alone where one is given,
     onto `team` or none where one is given, made by `until`. One made since stands. */
  async function invitesSpent(c, L, P, lead, team, until) {
    const p = await c.db.prepare("SELECT address FROM persons WHERE person = ?1").bind(P).first(), key = await addressKeyed(c.cfg, p && p.address);
    const which = " AND (?3 IS NULL OR lead = ?3) AND (?4 IS NULL OR team IS NULL OR team = ?4)", vals = [L, P, lead, team === undefined ? null : team, until];
    return [c.db.prepare("DELETE FROM invites WHERE licence = ?1 AND (person = ?2 OR (person IS NULL AND address = ?6))" + which + " AND at <= ?5").bind(...vals, key), /* plant:removal-spends */
      c.db.prepare("DELETE FROM asks WHERE licence = ?1 AND person = ?2 AND state = 'offered'" + which + " AND answered_at <= ?5").bind(...vals)]; /* plant:removal-spends-accept */
  }
  /* The same for a leader's own word of the pseudonym `out`, who may be on no team here any more. */
  async function invitesSpentBy(c, L, lead, out, team, until) {
    if (!await c.db.prepare("SELECT 1 AS i FROM invites WHERE licence = ?1 AND lead = ?2 AND at <= ?3 UNION ALL SELECT 1 FROM asks WHERE licence = ?1 AND lead = ?2 AND state = 'offered' LIMIT 1").bind(L, lead, until).first()) return;
    for (const r of (await c.db.prepare("SELECT person FROM seats WHERE licence = ?1 UNION SELECT person FROM desk_keys WHERE licence = ?1 UNION SELECT person FROM admitted_by WHERE licence = ?1 "
      + "UNION SELECT person FROM invites WHERE licence = ?1 AND person IS NOT NULL UNION SELECT person FROM asks WHERE licence = ?1").bind(L).all()).results)
      if (await personOutOf(c.cfg, L, r.person) === out) { await c.db.batch(await invitesSpent(c, L, r.person, lead, team, until)); break; }
  }

  /* THE ACT ON SEVERAL (team/people), for an asker the gate let through: each person answered in the order asked, one batch a person whose first
     statement holds it to what was read (their admissions and orders, the asker still administering, the team joined still led and still), so a cut
     leaves each wholly done or untouched; a person changed meanwhile is read again once. */
  async function peopleAct(c, admin, b) {
    const L = admin.licence, withdraw = b.act === "withdraw", kept = (person, why) => ({ person, did: "kept", why });
    const entra = !!(await c.db.prepare("SELECT 1 AS e FROM licences WHERE id = ?1 AND seat_source = 'entra'").bind(L).first());
    const book = teamBook(c, L);
    await book.learn([b.team, b.into]);
    const named = book.get(b.team), into = b.act === "move" ? book.get(b.into) : b.act === "add" ? named : null, from = b.act === "move" || b.act === "off" ? named : null;
    if (!named || named.ended > 0 || (b.act === "move" && (!into || into.ended > 0))) return answer(404, { ok: false, reason: "no-team" });
    /* A co-administrator changes no team the owner leads. */
    if ([named, into].some(t => t && t.person !== null && !ownerAllows(admin, t.person))) return ownersOnly();
    if (into && into.waits) return answer(409, { ok: false, reason: "moving" });
    if (into && !into.leads) return answer(409, { ok: false, reason: "no-leader" });
    const byOut = new Map(), ids = new Map();
    let more = false, asked = b.persons;
    if (asked === undefined) {
      const rows = (await c.db.prepare("SELECT r.person AS person FROM people_orders r WHERE r.licence = ?1 AND r.team = ?2 AND r.done_at = 0 AND r.quiet = 0 AND r.was IS NOT NULL AND "
        + ORDER_STANDS("r") + " AND NOT " + LET_IN("r") + " ORDER BY r.at, r.id LIMIT " + (PEOPLE_MAX + 1)).bind(L, b.team).all()).results;
      more = rows.length > PEOPLE_MAX;
      asked = [];
      for (const r of rows.slice(0, PEOPLE_MAX)) { const out = await personOutOf(c.cfg, L, r.person); asked.push(out); byOut.set(out, r.person); }
    } else {
      /* Whom org/people lists: anyone removed from the licence is on no team of it, nor put back on one. */
      const here = (await c.db.prepare("SELECT person FROM (SELECT person FROM seats WHERE licence = ?1 UNION SELECT person FROM admitted_by WHERE licence = ?1 UNION SELECT owner FROM licences "
        + "WHERE id = ?1 AND owner IS NOT NULL UNION SELECT person FROM co_admins WHERE licence = ?1 AND became_at IS NOT NULL) i "
        + "WHERE NOT EXISTS (SELECT 1 FROM licence_exclusions x WHERE x.licence = ?1 AND x.person = i.person)").bind(L).all()).results;
      const want = new Set(asked);
      for (const r of here) { const out = await personOutOf(c.cfg, L, r.person); if (want.has(out)) byOut.set(out, r.person); }
    }
    const read = ps => peopleNow(c, L, entra, ps, book, ids, [b.team, b.into]);
    const guarded = admin.via === "owner" || admin.via === "coadmin", dest = into && { team: into.team, person: into.person };
    const first = byOut.size ? await read([...byOut.values()]) : null, people = [];
    for (const out of asked) {
      const P = byOut.get(out);
      if (P === undefined) { people.push(kept(out, "gone")); continue; }
      if (!ownerAllows(admin, P)) { people.push(kept(out, "owner")); continue; }
      for (let n = 0, x = first; ; n++) {
        const d = withdraw ? peopleWithdrawn(c, admin, P, b.team, x.on(P), x) : peopleOrdered(c, admin, b.act, P, from, into, x.on(P), x);
        if (!d.stmts) {
          if (b.act === "off" && d.did === "already") await leftNoMore(c, L, out, b.team); /* plant:off-left */
          people.push(Object.assign({ person: out }, d));
          break;
        }
        try {
          await c.db.batch([peopleGuard(c, L, P, admin.person, guarded ? ADMIN_STILL : "?3 = ?3", x, dest)].concat(d.stmts, from ? await invitesSpent(c, L, P, null, from.team, c.now) : [])); /* plant:order-spends */
          people.push({ person: out, did: d.did || "done" });
          break;
        } catch (e) {
          if (!changedSince(e)) throw e;
          if (guarded && !(await c.db.prepare("SELECT " + ADMIN_STILL + " AS s, ?2 AS p").bind(L, P, admin.person).first()).s) return gateRefused(c);
          if (n > 0) { people.push(kept(out, "since")); break; }
          x = await read([P]);
        }
      }
    }
    return answer(200, Object.assign({ ok: true, people }, more ? { more: true } : {}));
  }

  /* A TEAM'S ORDERS GO WITH IT to the team its new leader's Studio made, `when` SQL over the caller's own (takesOnward): an 'on' in the place of
     any there, an 'off' only where the team joined has none of that person's; a move's other half names the team it became. */
  const peopleOnward = (c, o, when, order) => ["UPDATE OR IGNORE people_orders SET team = ?3 WHERE licence = ?1 AND team = ?2 AND kind = 'off'",
    "DELETE FROM people_orders WHERE licence = ?1 AND team = ?2 AND kind = 'off' AND ?3 = ?3", "UPDATE OR REPLACE people_orders SET team = ?3 WHERE licence = ?1 AND team = ?2",
    "UPDATE people_orders SET other = ?3 WHERE licence = ?1 AND other = ?2"].map(sql => c.db.prepare(sql + " AND " + when).bind(o.licence, o.team, o.into, order));

  /* THE ORDERS A LEADER'S STUDIO IS TO DO (person/list's `orders`, on its first page): those that stand and wait on a team its person leads now, a
     taking off first and then the oldest, each with the person by pseudonym and name, the administrator who asked by the name kept, `quiet` where
     it is to say nothing, and the row of `moves` that carries the person's computers. ONE ON AN INVITATION (`invited`) tells the leader of the team left
     the team joined, by name (`to`), `by` then its leader; and the inviting leader is told only to let the person in, quietly, never of the team left.
     ONE BY A PERSON WHO JOINED THE TEAM THEY LEAD THEMSELVES (joinOwn, `by` the person) tells the leader of the team left that they moved (`moved`)
     and nothing more: neither which team, nor that they lead one. ONE BY A PERSON WHO LEFT THE TEAM (teamLeft) says that alone, and when by their own desk (`left`). */
  async function ordersListed(c, mine) {
    const rows = (await c.db.prepare("SELECT r.id AS id, r.kind AS kind, r.team AS team, r.person AS person, CASE WHEN r.invited = 1 AND r.kind = 'on' THEN COALESCE((SELECT MIN(r.at, i.placed_at) FROM admitted_by i WHERE i.licence = r.licence "
      + "AND i.person = r.person AND i.team = r.team), r.at) ELSE r.at END AS at, r.quiet AS quiet, r.move AS move, r.other AS other, r.invited AS invited, r.by = r.person AS own, r.left_at AS left_at, p.name AS name, a.name AS asker "
      + "FROM teams t JOIN people_orders r ON r.team = t.team LEFT JOIN persons p ON p.person = r.person LEFT JOIN persons a ON a.person = r.by "
      + "WHERE t.person = ?2 AND t.ended_at = 0 AND r.licence = ?1 AND r.done_at = 0 AND " + ORDER_STANDS("r") + " AND NOT " + CHANGE_WAITS("r.team")
      + " ORDER BY r.kind = 'on', r.at, r.id LIMIT " + (PEOPLE_LISTED + 1)).bind(mine.licence, mine.person).all()).results;
    const orders = [], text = v => (typeof v === "string" ? v : ""), left = r => r.invited === 1 && r.kind === "off" && r.quiet === 0, told = r => left(r) && r.own !== 1;
    const named = await teamNames(c.db, c.env, rows.filter(told).map(r => [mine.licence, r.other]));
    for (const r of rows.slice(0, PEOPLE_LISTED)) orders.push(Object.assign({ order: r.id, kind: r.kind, team: r.team, person: await personOutOf(c.cfg, mine.licence, r.person), name: text(r.name),
      by: (left(r) && r.own === 1) || r.left_at > 0 ? "" : text(r.asker), at: r.at }, r.quiet === 1 || (r.invited === 1 && r.kind === "on") ? { quiet: true } : {}, r.move && r.kind === "on" && r.invited === 0 ? { move: r.move } : {},
      told(r) ? { invited: true, to: text(named(mine.licence, r.other)) } : left(r) ? { moved: true } : r.left_at > 0 ? { left: r.left_at } : {})); /* plant:leave-told */
    return orders.length ? Object.assign({ orders }, rows.length > PEOPLE_LISTED ? { ordersMore: true } : {}) : {};
  }
  /* WHAT A PERSON'S DESK IS TOLD OF THEIR TEAMS (signin/desk's `orders`, beside a certificate): the team they are joining, by its name and its
     leader's, and the one they leave, `invited` where they joined it on an invitation; and the teams they were taken off, `left` where they left it themselves. Never who else asked it. null where
     there is nothing. */
  async function ordersTold(c, L, P) {
    const rows = (await c.db.prepare("SELECT r.kind AS kind, r.team AS team, r.other AS other, r.at AS at, r.invited AS invited, r.left_at AS left_at, (SELECT p.name FROM persons p WHERE p.person = COALESCE((SELECT o.to_person FROM move_orders o "
      + "WHERE o.team = r.team AND o.whole = 1 AND o.to_team IS NULL ORDER BY o.at DESC LIMIT 1), t.person)) AS leader FROM people_orders r JOIN teams t ON t.team = r.team AND t.ended_at = 0 "
      + "WHERE r.person = ?2 AND r.licence = ?1 AND (r.kind = 'on' OR r.quiet = 0) AND " + ORDER_STANDS("r") + " ORDER BY r.at DESC, r.id").bind(L, P).all()).results;
    if (!rows.length) return null;
    const names = await teamNames(c.db, c.env, rows.flatMap(r => (r.other ? [[L, r.team], [L, r.other]] : [[L, r.team]]))), name = t => names(L, t) || "", on = rows.find(r => r.kind === "on");
    return { joining: on ? Object.assign({ team: on.team, name: name(on.team), leader: typeof on.leader === "string" ? on.leader : "", at: on.at }, on.other ? { from: { team: on.other, name: name(on.other) } } : {}, on.invited === 1 ? { invited: true } : {}) : null,
      off: rows.filter(r => r.kind === "off").slice(0, PEOPLE_OFFS).map(r => Object.assign({ team: r.team, name: name(r.team), at: r.at }, r.other ? { moved: true } : {}, r.left_at > 0 ? { left: true } : {})) }; /* plant:leave-everywhere */
  }
  /* The orders the Administration tab counts or names: those that wait, stand and were not left by a withdrawal, of nobody removed. */
  const ORDER_SHOWN = "r.licence = ?1 AND r.done_at = 0 AND r.quiet = 0 AND " + ORDER_STANDS("r") + " AND NOT EXISTS (SELECT 1 FROM licence_exclusions x WHERE x.licence = r.licence AND x.person = r.person)";

  const noSeatHere = () => answer(404, { ok: false, reason: "no-seat" });
  /* THE GATE'S OWN REFUSAL (adminOf, leaderOrAdmin): "no-owner" where it found the asker a co-administrator of a licence with no owner
     (c.ownerless), "signin" where the key's proof as one who still administers it ended (c.unproved), else a key with no seat; a team leader's refusals on their own acts never pass through here. */
  const gateRefused = c => (c.ownerless ? answer(409, { ok: false, reason: "no-owner" }) : c.unproved ? signinAgain() : noSeatHere()); /* plant:no-owner-said */
  const signinAgainStore = () => answer(403, { ok: false, reason: "signin" });

  /* A LEAD UNNAMED BY THE OWNER (a team is its lead's own): its name on the licence goes, and the people it admitted become the
     owner's, so its team keeps its seats. Statements for a batch adminOf has already passed; the first returns the person where a
     name went, and `gone` stands right after it, so its `changes() > 0` reads whether this batch took the role. */
  function unnamed(db, licence, person, owner, gone) {
    const THEIRS = "move_kept.id IN (SELECT id FROM move_orders WHERE licence = ?1 AND to_person = ?2)";
    return [
      /* A TEAM KEEPS ITS PEOPLE: an admission of theirs naming no team, which counts on their one team (orgTeamsOf's reading, on a licence that
         does not follow Entra), is written onto that team before it passes to the owner, so it stays there. Their teams are their live team
         records here with their doors' teams, so a leader whose key was released, and its doors with it, keeps theirs. */
      db.prepare("WITH k AS (SELECT team FROM teams WHERE licence = ?1 AND person = ?2 AND ended_at = 0 UNION SELECT d.team FROM doors d "
        + "JOIN bindings b ON b.lead = d.lead AND b.licence = d.licence WHERE d.licence = ?1 AND b.person = ?2) "
        + "UPDATE admitted_by SET team = (SELECT MIN(team) FROM k) WHERE licence = ?1 AND lead = ?2 AND team IS NULL AND ?2 <> ?3 "
        + "AND EXISTS (SELECT 1 FROM licences WHERE id = ?1 AND seat_source <> 'entra') AND (SELECT COUNT(*) FROM k) = 1").bind(licence, person, owner),
      ownPlace(db, licence, person, owner, "?2 <> ?3"), /* plant:unname-own-place */
      db.prepare("DELETE FROM lead_names WHERE licence = ?1 AND person = ?2 AND ?2 <> ?3 RETURNING person").bind(licence, person, owner), /* plant:unname */
      ...(gone || []),
      ...oneInvite.map(sql => db.prepare(sql(i => i + ".licence = ?1 AND " + i + ".lead = ?2 AND ?2 <> ?3", () => "?3") + " AND licence = ?1").bind(licence, person, owner)), /* plant:unname-one-invite */
      /* AN ORDER NOBODY TOOK TO THEM: what of it falls to the owner below is marked on its kept rows, so putting it back at the end of the batch
         still returns it (ordersLost): an admission with the team the owner's then stands on, the owner's own where it meets one. */
      db.prepare("UPDATE move_kept SET data = json_object('fell', 1, 'team', CASE WHEN EXISTS (SELECT 1 FROM admitted_by w WHERE w.licence = ?1 AND w.lead = ?3 "
        + "AND w.person = move_kept.person) THEN (SELECT w.team FROM admitted_by w WHERE w.licence = ?1 AND w.lead = ?3 AND w.person = move_kept.person) "
        + "ELSE (SELECT o.team FROM move_orders o WHERE o.id = move_kept.id) END) WHERE kind = 'admit' AND ?2 <> ?3 AND EXISTS (SELECT 1 FROM move_orders o "
        + "JOIN admitted_by a ON a.licence = o.licence AND a.lead = o.to_person AND a.team = o.team WHERE o.id = move_kept.id AND o.licence = ?1 "
        + "AND o.to_person = ?2 AND o.to_team IS NULL AND a.person = move_kept.person) AND " + THEIRS).bind(licence, person, owner), /* plant:unname-kept */
      db.prepare("UPDATE move_kept SET data = json_set(data, '$.fell', 1) WHERE kind = 'invite' AND ?2 <> ?3 AND EXISTS (SELECT 1 FROM move_orders o "
        + "JOIN invites i ON i.licence = o.licence AND i.lead = o.to_person AND i.team = o.team WHERE o.id = move_kept.id AND o.licence = ?1 "
        + "AND o.to_person = ?2 AND o.to_team IS NULL AND i.address = json_extract(move_kept.data, '$.address')) AND " + THEIRS).bind(licence, person, owner), /* plant:unname-kept-invites */
      db.prepare("UPDATE OR IGNORE admitted_by SET lead = ?3 WHERE licence = ?1 AND lead = ?2 AND ?2 <> ?3").bind(licence, person, owner), /* plant:unname-team */
      db.prepare("DELETE FROM admitted_by WHERE licence = ?1 AND lead = ?2 AND ?2 <> ?3").bind(licence, person, owner),
      /* The one act: the asks naming them and the invitations they made become the owner's too. */
      db.prepare("UPDATE asks SET lead = ?3 WHERE licence = ?1 AND lead = ?2 AND ?2 <> ?3").bind(licence, person, owner), /* plant:unname-asks */
      db.prepare("UPDATE invites SET lead = ?3 WHERE licence = ?1 AND lead = ?2 AND ?2 <> ?3").bind(licence, person, owner),
    ];
  }

  /* EACH TEAM'S SIZE on a licence: its desk seats seen within the grace and proved within PROOF_DAYS, by lead (a person), each
     counted for every lead now leading who admitted them by name, else for the owner. Given `leads`, people who are not the owner, it reads
     their own admissions alone, so its cost follows their teams, not the licence. */
  async function teamSizes(db, row, now, leads) {
    if (leads && !leads.length) return new Map();
    if (leads) return new Map((await db.prepare("SELECT a.lead AS lead, COUNT(*) AS n FROM json_each(?4) j CROSS JOIN admitted_by a ON a.licence = ?1 AND a.lead = j.value "
      + "CROSS JOIN seats s ON s.person = a.person AND s.licence = a.licence WHERE s.seen_at > ?2 AND s.proved_at > ?3 GROUP BY a.lead")
      .bind(row.id, now - row.grace_days * DAY, now - PROOF_MS, JSON.stringify(leads)).all()).results.map(r => [r.lead, r.n]));
    const STANDING = "(a.lead = ?4 OR EXISTS (SELECT 1 FROM lead_names n WHERE n.licence = ?1 AND n.person = a.lead))";
    const LIVE = "s.licence = ?1 AND s.seen_at > ?2 AND s.proved_at > ?3";
    const got = await db.prepare("SELECT lead, COUNT(*) AS n FROM (SELECT a.lead AS lead FROM seats s JOIN admitted_by a ON a.licence = s.licence "
      + "AND a.person = s.person WHERE " + LIVE + " AND " + STANDING + " UNION ALL SELECT ?4 AS lead FROM seats s WHERE " + LIVE
      + " AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = ?1 AND a.person = s.person AND " + STANDING + ")) GROUP BY lead")
      .bind(row.id, now - row.grace_days * DAY, now - PROOF_MS, row.owner).all();
    return new Map(got.results.map(r => [r.lead, r.n]));
  }

  /* THE DESKS OF PEOPLE WHO ASKED TO BE ERASED (section 13), handed to a key leading the licence its check answers for, as `erased`,
     their public keys alone, so its Studio takes them off the relay teams it leads; for ERASURE_DAYS, and nothing where there are none. */
  async function erasedFor(db, lead, h, now) {
    if (!h.row || h.row.refunded) return {};
    const mine = await leadOf(db, lead, now);
    if (!mine || mine.licence !== h.row.id) return {}; /* plant:erased-lead */
    const rows = await db.prepare("SELECT desk_key FROM erasures WHERE licence = ?1 AND until > ?2 ORDER BY until, desk_key LIMIT ?3").bind(mine.licence, now, ERASED_MAX).all(); /* plant:erased-order */
    return rows.results.length ? { erased: rows.results.map(r => r.desk_key) } : {};
  }

  /* THE REVOKED KEYS' LIST as the deploy set it, for the check's answer: {revoked: the document} where REVOKED is a JSON
     object no longer than a body, else nothing. Judged by Studio, never here. */
  function revokedOf(env) {
    const text = env && env.REVOKED;
    if (typeof text !== "string" || !text || text.length > BODY_MAX) return {};
    try { const doc = JSON.parse(text); return plain(doc) ? { revoked: doc } : {}; } catch { return {}; }
  }

  /* A VERSION NOTE, served as handed (above): a GET alone, under the same configuration and the same limit as every route. */
  async function noteRoute(request, env, name) {
    if (request.method !== "GET") return missing(); /* plant:note-get */
    const now = clock(env);
    if (!Number.isSafeInteger(now)) return fault();
    const cfg = await configOf(env);
    /* The same window and the same keyed address as every route, written apart so each route's own plant finds its line once. */
    const inWindow = !!cfg && now >= cfg.delegation.from && now < cfg.delegation.until;
    if (!inWindow) return unavailable();
    const caller = callerOf(request.headers.get("cf-connecting-ip"));
    const ip = await keyedHash(cfg.hmac, KEYED.ip, caller);
    if (await overLimit(env.DB, name, [["ip", ip]], now)) return slowDown(); /* plant:note-rate */
    const text = env[NOTES[name]];
    if (typeof text !== "string" || !text) return missing();
    const bytes = new TextEncoder().encode(text);
    if (bytes.length > rules.noteMax) return missing(); /* plant:note-max */
    return new Response(bytes, { status: 200, headers: { "content-type": "application/json", "cache-control": "no-store" } });
  }

  /* The routes on which a request may name the licence it acts on (named, namedOf): an act with the licence's own authority is admitted
     (adminOf) only on the licence it names, and a team leader's own act on their own licence names it or none. */
  const NAMES_LICENCE = new Set(["team/dismiss", "team/people", "people/done", "person/admit", "person/list", "person/pictures", "seat/list", "person/search", "coadmin/add", "coadmin/remove",
    "person/remove", "owner/transfer", "owner/transfer/cancel", "lapse/dismiss", "seat/free", "seat/stay", "lead/make", "lead/stop", "licence/set",
    "ask/refuse", "invite", "invite/withdraw", "team/leader", "move/team", "team/move", "person/signout", "owner/take", "owner/request", "org/teams", "org/people",
    "catalog/offers", "catalog/offer", "catalog/stop"]);

  async function route(request, env) {
    const url = new URL(request.url);
    const api = apiPrefixOf(env); /* plant:prefix */
    if (!api) return unavailable();
    if (url.protocol !== "https:" || url.search !== "" || !url.pathname.startsWith(api)) return missing();
    const name = url.pathname.slice(api.length);
    if (name.startsWith("pay/")) return pay(request, env, name.slice(4)); /* plant:paddle-dispatch */
    if (Object.prototype.hasOwnProperty.call(NOTES, name)) return noteRoute(request, env, name);
    if (!Object.prototype.hasOwnProperty.call(ROUTES, name) || request.method !== "POST") return missing();
    const now = clock(env);
    if (!Number.isSafeInteger(now)) return fault();
    const cfg = await configOf(env);
    if (!cfg || now < cfg.delegation.from || now >= cfg.delegation.until) return unavailable();
    const body = await bodyOf(request, BODY_MAX_OF[name]);
    if (!plain(body)) return malformed();
    const ip = await keyedHash(cfg.hmac, KEYED.ip, callerOf(request.headers.get("cf-connecting-ip"))); /* plant:keyed-ip */
    /* THE LICENCE AN ACT NAMES, taken off the body before the route reads it: its public reference, signed as the bytes' last line (named). */
    let ref = null, asked = body;
    if (NAMES_LICENCE.has(name) && body.licence !== undefined) {
      if (!/^[0-9a-f]{32}$/.test(String(body.licence))) return malformed();
      ref = body.licence;
      asked = Object.fromEntries(Object.entries(body).filter(([f]) => f !== "licence"));
    }
    /* THE COMPUTER A STUDIO'S REQUEST NAMES, taken off the body alike (computerNo judges it, with the signature). The two fields stay on a desk's
       route, which refuses them as malformed, and on one that always names a computer (COMPUTER_ALWAYS), which lists them among its own. */
    const asks = studioAsks(name, asked);
    let own = null;
    if (asks) {
      own = { route: name, lead: asks.lead, needed: !asks.may && (asks.always || env.COMPUTER_KEYS !== "off") };
      if (asked.computer !== undefined || asked.csig !== undefined) {
        if (!HEX64.test(String(asked.computer)) || !HEX128.test(String(asked.csig)) || asked.computer === asks.lead) return malformed();
        own.computer = asked.computer;
        own.csig = asked.csig;
        if (asked.former === true && FORMER_ACTS.has(name)) { own.former = true; asked = Object.fromEntries(Object.entries(asked).filter(([f]) => f !== "former")); }
        if (!asks.always) asked = Object.fromEntries(Object.entries(asked).filter(([f]) => f !== "computer" && f !== "csig"));
      }
    }
    const c = { route: name, body: asked, db: env.DB, cfg: Object.assign({}, cfg, { own }), now, ip, env, ref, own };
    const res = await ROUTES[name](c);
    /* Whatever this call freed, the relay teams are told now; a notice not taken waits for a later call or the schedule. */
    try { await freedNotices(c.db, cfg, env, now, FREED_POSTS); } catch { /* told later */ } /* plant:freed-notice-call */
    try { await teamEnds(c.db, cfg, now, TEAM_END_POSTS); } catch { /* told later */ } /* plant:team-end-call */
    try { await authorEnds(c.db, cfg, now, TEAM_END_POSTS); } catch { /* told later */ } /* plant:author-end-call */
    return res;
  }

  return {
    async fetch(request, env) {
      try { return await route(request, env); } catch (e) { return e && e.down ? unavailable() : fault(); }
    },
    /* THE STORES' DAILY RUN, the Worker's schedule (STORE_KEEP_DAYS). In one batch: a trial's company store goes to the paid licence its
       person's seat moved to (STORE_MOVES); a seat held again clears the count and brings back a store the count ended; a store seen without one starts its count at this run, never earlier, and afresh where its person was seated
       since and removed again (removals), or the count reads later than now; and the oldest due are ended, each judged again by the
       statement that ends it. Then the notices no relay has taken are posted, in no order, so one always refused holds up no other. Answers
       how many were asked to the relay, and how many due stores wait for the next run. A read that fails ends nothing. */
    async storeEnds(env) {
      const cfg = await configOf(env);
      if (!cfg || !env || !env.DB || !storeForms()) return { posted: 0, waiting: 0 };
      const db = env.DB, now = clock(env);
      const due = "FROM stores s WHERE s.ended_at = 0 AND s.unseated_at > 0 AND s.unseated_at <= ?1 - CASE WHEN s.kind = 'lead' THEN " + LEAD_KEPT("s") + " WHEN " + STORE_TRIAL_OVER("s", "?1")
        + " THEN " + STORE_TRIAL_KEEP_DAYS + " ELSE " + STORE_KEEP_DAYS + " END * " + DAY + " "
        + "AND NOT " + STORE_SEATED("s", "?1"); /* plant:store-end-judged */
      const keep = keepOf(env);
      if (keep) await storeKeysMoved(db, keep, null);
      const KS = "store_keys";
      const res = await db.batch([
        db.prepare(STORE_MOVES), /* plant:store-trial-paid */
        db.prepare("UPDATE stores SET ended_at = 0, unseated_at = 0, trial_only = CASE WHEN " + STORE_SEATED("stores", "?1", " AND hl.trial_ends IS NULL") + " THEN 0 ELSE trial_only END "
          + "WHERE " + STORE_OPEN + " AND (unseated_at > 0 OR trial_only = 1) AND " + STORE_SEATED("stores", "?1")).bind(now), /* plant:store-seat-clears */
        db.prepare("UPDATE stores SET ended_at = 0, unseated_at = ?1 WHERE " + STORE_OPEN + " AND (unseated_at = 0 OR unseated_at > ?1 "
          + "OR EXISTS (SELECT 1 FROM removals r WHERE r.person = stores.person AND r.at > stores.unseated_at)) " /* plant:store-count-afresh */
          + "AND NOT " + STORE_SEATED("stores", "?1")).bind(now), /* plant:store-unseated */
        db.prepare("UPDATE stores SET ended_at = ?1 WHERE rt IN (SELECT s.rt " + due + " ORDER BY s.unseated_at, s.rt LIMIT " + STORE_ENDS_RUN + ")").bind(now), /* plant:store-count-ends */
        db.prepare("SELECT COUNT(*) AS n " + due).bind(now),
        db.prepare("SELECT rt, code FROM stores WHERE ended_at > 0 ORDER BY RANDOM() LIMIT " + STORE_POSTS_RUN),
        /* The keys' rows counted as their stores are, on a date of their own; one whose store still stands goes with it (postEnded). */
        db.prepare("UPDATE store_keys SET unseated_at = 0 WHERE unseated_at > 0 AND " + STORE_SEATED(KS, "?1")).bind(now),
        db.prepare("UPDATE store_keys SET unseated_at = ?1 WHERE (unseated_at = 0 OR unseated_at > ?1 OR EXISTS (SELECT 1 FROM removals r WHERE r.person = store_keys.person AND r.at > store_keys.unseated_at)) "
          + "AND NOT " + STORE_SEATED(KS, "?1")).bind(now),
        db.prepare("DELETE FROM store_keys WHERE unseated_at > 0 AND unseated_at <= ?1 - CASE WHEN kind = 'lead' THEN " + LEAD_KEPT(KS) + " ELSE " + STORE_KEEP_DAYS + " END * " + DAY
          + " AND NOT EXISTS (SELECT 1 FROM stores s WHERE s.rt = store_keys.rt AND s.person = store_keys.person)").bind(now),
        db.prepare("DELETE FROM store_key_uses WHERE at <= ?1").bind(now - STORE_KEEP_DAYS * DAY),
      ]);
      await postEnded(db, cfg, env, res[5].results, now); /* plant:store-end-retry */
      return { posted: res[5].results.length, waiting: res[4].results[0].n };
    },
    /* THE REQUESTS' NIGHT, the Worker's schedule: each that can stand no longer is made void, so a licence paid again after it ended has none left; and
       each owner its email has not reached is written to again, their OWNER_REFUSE_DAYS counted anew from an email that goes (week_at), so being told late never
       shortens them. None passes here: that takes somebody's call about the licence. Answers how many emails went. */
    async requestMails(env) {
      const cfg = await configOf(env);
      if (!cfg || !env || !env.DB) return 0;
      const c = { db: env.DB, cfg, env, now: clock(env) };
      let sent = 0;
      await c.db.prepare("UPDATE ownership_moves SET void_at = ?1 WHERE kind = 'request' AND " + MOVE_OPEN + " AND NOT "
        + standsFor("ownership_moves.licence", "ownership_moves.from_person", "ownership_moves.to_person", "?1")).bind(c.now).run(); /* plant:request-night-void */
      for (const { licence } of (await c.db.prepare("SELECT licence FROM ownership_moves WHERE kind = 'request' AND mail <> 'sent' AND " + MOVE_OPEN + " ORDER BY RANDOM() LIMIT " + REQUEST_MAILS_RUN).all()).results) {
        try {
          const m = await requestOn(c, licence);
          if (!m) continue;
          if (await ownerBack(c, m)) { await requestEnded(c, m); continue; }
          const mail = await requestMail(c, { licence, owner: m.owner, asker: m.asker, lang: m.lang, ends: c.now + OWNER_REFUSE_MS });
          if (mail === "sent") sent++;
          await c.db.prepare("UPDATE ownership_moves SET mail = ?2, week_at = CASE WHEN ?2 = 'sent' THEN ?3 ELSE week_at END WHERE id = ?1 AND " + MOVE_OPEN)
            .bind(m.id, mail, c.now).run(); /* plant:request-told-anew */
        } catch { /* the next night */ }
      }
      return sent;
    },
    /* The freed and team-end notices no relay has taken yet, posted again: the Worker's schedule. */
    async freedEnds(env) {
      const cfg = await configOf(env);
      if (!cfg || !env || !env.DB) return 0;
      return (await freedNotices(env.DB, cfg, env, clock(env), FREED_SWEEP_POSTS)) + (await teamEnds(env.DB, cfg, clock(env), TEAM_END_SWEEP_POSTS)) /* plant:team-end-sweep */
        + (await authorEnds(env.DB, cfg, clock(env), TEAM_END_SWEEP_POSTS)); /* plant:author-end-sweep */
    },
  };
}

/** The body as JSON, read to `max`, or BODY_MAX, and no further; null where it is longer, absent or not JSON. */
async function bodyOf(request, max) {
  if (!request.body) return null;
  const reader = request.body.getReader();
  const parts = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > (max || BODY_MAX)) { try { await reader.cancel(); } catch { /* gone already */ } return null; }
    parts.push(value);
  }
  const all = new Uint8Array(size);
  let at = 0;
  for (const p of parts) { all.set(p, at); at += p.byteLength; }
  try { return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(all)); } catch { return null; }
}

/* A PERSON REMOVED FROM A LICENCE (section 13): the statement stamping `person`'s seat on `licence` removed at `now`, for a
   batch that frees it (seat/free, person/withdraw, and an Entra removal when the managed half lands). The first removal's day holds
   until the person is proved back (takeSeat); the licence's owner is never stamped, being never removed but by erasure. */
/* `digest`, where given: only while that token is unspent, for a batch that spends it after (the own-licence removal at signin/desk). */
function removalStamp(db, licence, person, now, digest, extra) {
  const cond = extra ? extra.cond : null, vals = extra ? extra.vals : [];
  return db.prepare("INSERT INTO removals (licence, person, at) SELECT ?1, ?2, ?3 WHERE NOT EXISTS (SELECT 1 FROM licences "
    + "WHERE id = ?1 AND owner = ?2)" + (digest ? " AND NOT EXISTS (SELECT 1 FROM seen WHERE digest = ?4)" : "")
    + (cond ? " AND " + cond : "")
    + " ON CONFLICT (licence, person) DO NOTHING").bind(...[licence, person, now].concat(digest ? [digest] : [], vals)); /* plant:removal-owner */
}

/* A person who holds nothing anywhere, over a table with a person column; and, for their persons row, whose code the relay knows their store by, that no
   store of theirs still stands or waits to be ended by its count. */
const ORPHANED = "person NOT IN (SELECT person FROM seats) AND person NOT IN (SELECT person FROM bindings WHERE person IS NOT NULL) "
    + "AND person NOT IN (SELECT person FROM desk_keys) AND person NOT IN (SELECT owner FROM licences WHERE owner IS NOT NULL) "
    + "AND person NOT IN (SELECT person FROM admitted_by) AND person NOT IN (SELECT lead FROM admitted_by) AND person NOT IN (SELECT person FROM lead_names) "
    /* A checkout bound to the person's code and not yet paid (pay_binds, gone FAILED_PAYMENT_DAYS after it was bound) holds the row its
       payment will be applied through (pay.mjs reads the buyer by code): the test architect's condition on the code made at a refusal. */
    + "AND person NOT IN (SELECT p.person FROM persons p JOIN pay_binds b ON b.code = p.code) " /* plant:retention-pay-bind */
    + "AND person NOT IN (SELECT person FROM pay_subs)"; /* plant:retention-payer */
const STORE_HELD = " AND person NOT IN (SELECT person FROM stores WHERE " + STORE_OPEN + ")"; /* plant:store-holds-person */
/* Retention: seat, sign-in and trial records stay RETENTION_DAYS after a licence or trial ends, then are purged beside
   outbox on schedule. Ends at: refunded_at when refunded (stamped when NULL on first pass), trial_ends for a sign-in
   trial, paid_until for a paid licence, ends for an e-mail trial. Invoices (orders) are untouched. */
/* WHAT LAPSES UNANSWERED (PENDING_DAYS), on licence L or on all where L is null: an open transfer is made void and a co-administrator's
   address still pending goes, each leaving an admin_lapses row the owner is shown; a lapse is shown for PENDING_DAYS. Statements for
   one batch, run by the nightly sweep and before a route reads or writes what lapses. */
function pendingLapse(db, now, L) {
  const due = now - PENDING_MS, on = " AND (?2 IS NULL OR licence = ?2)", OPEN = "done_at IS NULL AND refused_at IS NULL AND void_at IS NULL";
  return [
    db.prepare("INSERT INTO admin_lapses (licence, person, at) SELECT licence, to_person, asked_at + " + PENDING_MS + " FROM ownership_moves "
      + "WHERE kind = 'transfer' AND " + OPEN + " AND asked_at <= ?1" + on).bind(due, L === undefined ? null : L), /* plant:lapse-transfer-kept */
    db.prepare("UPDATE ownership_moves SET void_at = asked_at + " + PENDING_MS + " WHERE kind = 'transfer' AND " + OPEN + " AND asked_at <= ?1" + on).bind(due, L === undefined ? null : L),
    db.prepare("INSERT INTO admin_lapses (licence, address, at) SELECT licence, address, added_at + " + PENDING_MS + " FROM co_admins "
      + "WHERE became_at IS NULL AND added_at <= ?1" + on).bind(due, L === undefined ? null : L), /* plant:lapse-address-kept */
    db.prepare("DELETE FROM co_admins WHERE became_at IS NULL AND added_at <= ?1" + on).bind(due, L === undefined ? null : L), /* plant:lapse-address-gone */
    db.prepare("DELETE FROM admin_lapses WHERE at <= ?1" + on).bind(due, L === undefined ? null : L), /* plant:lapse-shown-days */
    db.prepare("DELETE FROM coadmin_revokes WHERE at <= ?1" + on).bind(due, L === undefined ? null : L),
    /* An owner who was away is told whenever they come back, so their two lines wait for them. */
    db.prepare("DELETE FROM owner_notes WHERE at <= ?1 AND kind NOT IN ('asked', 'passed')" + on).bind(due, L === undefined ? null : L), /* plant:notes-shown-days */
  ];
}

async function purgeRetention(db, now) {
  const cutoff = now - RETENTION_MS; /* plant:retention-window */
  const deadPaid = "(refunded = 0 AND trial_ends IS NULL AND paid_until < ?1)"; /* plant:retention-live-paid */
  const deadTrial = "(refunded = 0 AND trial_ends IS NOT NULL AND trial_ends < ?1)"; /* plant:retention-live-trial */
  const deadRefund = "(refunded = 1 AND refunded_at IS NOT NULL AND refunded_at < ?1)"; /* plant:retention-refund */
  const dead = "(" + deadPaid + " OR " + deadTrial + " OR " + deadRefund + ")";
  const deadId = "SELECT id FROM licences WHERE " + dead;
  /* A REMOVAL REMOVAL_DAYS OLD (removalStamp): of that person on that licence, the seat still freed, its desks' places and held keys
     (so a renewal is a fresh sign-in, as a freed seat's is), and its Studio keys with their doors; an admission a lead
     keeps stands, being the lead's. Then, the person holding nothing anywhere, their person-wide rows, and the stamp itself. */
  const cut = now - REMOVAL_MS; /* plant:removal-cut */
  const removed = "EXISTS (SELECT 1 FROM removals r WHERE r.at < ?1 AND r.licence = X.licence AND r.person = X.person)";
  const stillFreed = "NOT EXISTS (SELECT 1 FROM seats s WHERE s.person = X.person AND s.licence = X.licence AND s.proved_at > 0)";
  const on = table => (removed + " AND " + stillFreed).split("X.").join(table + ".");
  const freedLeads = "SELECT b.lead FROM bindings b WHERE b.person IS NOT NULL AND " + on("b");
  const removalStatements = [
    /* Only a desk held for that licence alone: one its person still holds a place from on another licence (their own, where it moved after
       an Entra removal) stays held, or its renewal there would fail thirty days on (H1 on b2803b8a; the
       re-review of the erasure branch, finding 5). */
    db.prepare("DELETE FROM person_desks WHERE EXISTS (SELECT 1 FROM desk_keys k WHERE k.person = person_desks.person AND k.desk_key = person_desks.desk_key AND "
      + on("k") + " AND NOT EXISTS (SELECT 1 FROM desk_keys k2 WHERE k2.person = person_desks.person AND k2.desk_key = person_desks.desk_key "
      + "AND k2.licence <> k.licence))").bind(cut), /* plant:removal-held */
    db.prepare("DELETE FROM desk_keys WHERE " + on("desk_keys")).bind(cut),
    db.prepare("DELETE FROM doors WHERE lead IN (" + freedLeads + ")").bind(cut),
    /* A freed lead's Studio key loses its Entra mark with its binding: the key is the person's, and the relay keeps a gated team gated
       whatever a grant without seats says (relay/core.cjs takeSeats), so the mark guards nothing once the person is gone from the licence. */
    db.prepare("DELETE FROM entra_keys WHERE lead IN (" + freedLeads + ")").bind(cut), /* plant:removal-entra-keys */
    db.prepare("DELETE FROM bindings WHERE person IS NOT NULL AND " + on("bindings")).bind(cut), /* plant:removal-keys */
    db.prepare("DELETE FROM seats WHERE proved_at = 0 AND EXISTS (SELECT 1 FROM removals r WHERE r.at < ?1 AND r.licence = seats.licence "
      + "AND r.person = seats.person)").bind(cut), /* plant:removal-seat */
    /* A freed seat's admission by name goes with it, REMOVAL_DAYS after the free, unless the person took a seat again meanwhile,
       which cleared the stamp (the ruling under decision 50, question 8: "After them they ask their lead again"). The owner
       is never stamped, so the owner's own admission stays; the admitted_by rows then go by the statement after. */
    db.prepare("DELETE FROM admits WHERE substr(org, 1, " + PERSON.length + ") = '" + PERSON + "' AND EXISTS (SELECT 1 FROM removals r WHERE "
      + "r.at < ?1 AND r.licence = admits.licence AND '" + PERSON + "' || r.person = admits.org) AND NOT EXISTS (SELECT 1 FROM seats s "
      + "WHERE s.licence = admits.licence AND '" + PERSON + "' || s.person = admits.org AND s.proved_at > 0)").bind(cut), /* plant:removal-admission */
    db.prepare("DELETE FROM admitted_by WHERE NOT EXISTS (SELECT 1 FROM admits a WHERE a.licence = admitted_by.licence AND a.org = '" + PERSON + "' || admitted_by.person) "
      + "AND " + removed.split("X.").join("admitted_by.")).bind(cut),
    db.prepare("DELETE FROM person_desks WHERE person IN (SELECT person FROM removals WHERE at < ?1) AND " + ORPHANED).bind(cut),
    db.prepare("DELETE FROM persons WHERE person IN (SELECT person FROM removals WHERE at < ?1) AND person NOT IN (SELECT person FROM person_desks) AND "
      + ORPHANED + STORE_HELD).bind(cut), /* plant:removal-person */
    db.prepare("DELETE FROM person_terms WHERE person NOT IN (SELECT person FROM persons)"),
    /* The administrative acts that touched a person removed from a licence go with their rows there, and an act a removed person took keeps
       the act with its actor written 'erased', as at erasure; unless the person took a seat there again meanwhile. */
    db.prepare("DELETE FROM admin_acts WHERE EXISTS (SELECT 1 FROM removals r WHERE r.at < ?1 AND r.licence = admin_acts.licence AND r.person = admin_acts.whom) "
      + "AND NOT EXISTS (SELECT 1 FROM seats s WHERE s.licence = admin_acts.licence AND s.person = admin_acts.whom AND s.proved_at > 0)").bind(cut), /* plant:removal-acts */
    db.prepare("UPDATE admin_acts SET actor = 'erased' WHERE EXISTS (SELECT 1 FROM removals r WHERE r.at < ?1 AND r.licence = admin_acts.licence AND r.person = admin_acts.actor) "
      /* But how the ownership came to the licence's owner, which is read while it is theirs (tookOver). */
      + "AND NOT (act IN (" + TOOK_ACTS + ") AND EXISTS (SELECT 1 FROM licences l WHERE l.id = admin_acts.licence AND l.owner = admin_acts.actor)) " /* plant:owner-acts-kept */
      + "AND NOT EXISTS (SELECT 1 FROM seats s WHERE s.licence = admin_acts.licence AND s.person = admin_acts.actor AND s.proved_at > 0)").bind(cut), /* plant:removal-acts-by */
    /* And from a former owner's, spared above, once they have left: no role there, no seat, signed out or not, and no removal whose days still run (the statement
       above is that one's). Nobody whose place there stands loses their name because the ownership passed on. */
    db.prepare("UPDATE admin_acts SET actor = 'erased' WHERE act IN (" + TOOK_ACTS + ") AND actor <> 'erased' "
      + "AND NOT EXISTS (SELECT 1 FROM licences l WHERE l.id = admin_acts.licence AND l.owner = admin_acts.actor) " /* plant:owner-acts-owner */
      + "AND NOT EXISTS (SELECT 1 FROM co_admins a WHERE a.licence = admin_acts.licence AND a.person = admin_acts.actor) " /* plant:owner-acts-coadmin */
      + "AND NOT EXISTS (SELECT 1 FROM lead_names n WHERE n.licence = admin_acts.licence AND n.person = admin_acts.actor) " /* plant:owner-acts-leader */
      + "AND NOT EXISTS (SELECT 1 FROM seats s WHERE s.licence = admin_acts.licence AND s.person = admin_acts.actor) " /* plant:owner-acts-seat */
      + "AND NOT EXISTS (SELECT 1 FROM removals r WHERE r.licence = admin_acts.licence AND r.person = admin_acts.actor) " /* plant:owner-acts-removal */
      ), /* plant:owner-acts-gone */
    db.prepare("DELETE FROM removals WHERE at < ?1").bind(cut),
  ];
  const year = ms => "CAST(strftime('%Y', " + ms + " / 1000, 'unixepoch') AS INTEGER)";
  /* AN ORDER NOBODY TOOK THAT RUNS OUT OF TIME, as the cut of the orders below reads it, ends as an order back to its former leader does
     (restoreMoved): its members where they were and the team to be ordered again, or, its former leader no longer leading, the team kept
     as a leaderless one. First, so what it puts back meets every cut after it. So does one to somebody who leads there no more, at once where an
     administrator names who leads; where the directory does, only a day after its first token with none of its roles (AWAITED), which one with a role clears. And one to somebody whose seat has been on another owner's licence for a day
     (SEAT_LEFT): each order was made to a seat held here, so a seat released, or waiting for one free, is none of these and keeps it. */
  const SEAT_LEFT = "EXISTS (SELECT 1 FROM seats g JOIN licences gl ON gl.id = g.licence JOIN licences ol ON ol.id = move_orders.licence WHERE g.person = move_orders.to_person "
    + "AND g.licence <> move_orders.licence AND gl.owner IS NOT ol.owner " /* plant:lost-seat-carried */
    /* A purchase moves the seat and leaves its day of seating, and is dated by its departure. */
    + "AND MAX(g.seated_at, IFNULL((SELECT d.at FROM departures d WHERE d.licence = move_orders.licence AND d.person = g.person), 0)) < ?3)"; /* plant:lost-seat-day */
  const lapsed = (await db.prepare("SELECT id FROM move_orders WHERE to_team IS NULL AND " + KEEPS("move_orders") + " AND (at < ?1 OR (at < ?2 AND NOT EXISTS (SELECT 1 FROM move_desks k "
    + "WHERE k.id = move_orders.id AND k.taken_at = 0)) OR (NOT " + leadsOn("move_orders.to_person", "move_orders.licence") + " AND (EXISTS (SELECT 1 FROM licences l WHERE l.id = move_orders.licence "
    + "AND l.seat_source <> 'entra') OR EXISTS (SELECT 1 FROM removals r WHERE r.licence = move_orders.licence AND r.person = '" + AWAITED + "' || move_orders.to_person AND r.at < ?3))) OR " + SEAT_LEFT /* plant:lost-seat */ + ")").bind(now - MOVE_KEEP_MS, now - MOVE_SAID_MS, now - DAY).all()).results.map(r => r.id); /* plant:moves-lapse */
  await db.batch((lapsed.length ? restoreMoved(db, lapsed, null, now, "lapse") : []).concat(removalStatements, pendingLapse(db, now, null), [ /* plant:sweep-lapses */
    db.prepare("DELETE FROM erasures WHERE until > 0 AND until <= ?1").bind(now),
    db.prepare("DELETE FROM mail_counts WHERE day < ?1").bind(Math.floor(now / DAY)),
    /* A freed key whose own end has passed goes with it, as freedEnded reads it, so an erased person's desks leave the list with their erasures rows. */
    db.prepare("DELETE FROM freed_desks WHERE until > 0 AND until <= ?1").bind(now), /* plant:freed-ended-purge */
    /* A shared computer held back at erasure (until = 0) starts its ERASURE_DAYS once the last other person's row on that licence goes. */
    /* That other person may be one this licence had no seat for, whose row is on the trial (PLACE_LEFT). */
    db.prepare("UPDATE erasures SET until = ?1 WHERE until = 0 AND NOT EXISTS (SELECT 1 FROM desk_keys k WHERE k.licence = erasures.licence AND k.desk_key = erasures.desk_key) "
      + "AND NOT " + PLACE_LEFT("erasures.licence", "erasures.desk_key") /* plant:erase-left-wake */
      ).bind(now + ERASURE_MS), /* plant:erase-shared-wake */
    /* A held row's freed row is moved first, as the erasure's end is: the row ends at the later of its own end and the erasure's, and an Entra
       grant read may drop it sooner. */
    db.prepare("UPDATE freed_desks SET until = MAX(until, ?1) WHERE until > 0 AND (licence, desk_key) IN (SELECT licence, desk_key FROM (SELECT licence, desk_key, "
      + "ROW_NUMBER() OVER (PARTITION BY licence ORDER BY until, desk_key) AS n FROM erasures WHERE until > 0) WHERE n > ?2)").bind(now + ERASURE_MS, ERASED_MAX), /* plant:freed-held */
    /* Then every row a check does not name yet (past the first ERASED_MAX of its licence in erasedFor's order) is held ERASURE_MS ahead. */
    db.prepare("UPDATE erasures SET until = MAX(until, ?1) WHERE (licence, desk_key) IN (SELECT licence, desk_key FROM (SELECT licence, desk_key, "
      + "ROW_NUMBER() OVER (PARTITION BY licence ORDER BY until, desk_key) AS n FROM erasures WHERE until > 0) WHERE n > ?2)").bind(now + ERASURE_MS, ERASED_MAX), /* plant:erased-held */
    db.prepare("DELETE FROM orders WHERE " + orderLastYear("") + " < " + year("?1") + " " /* plant:orders-year */
      + "AND NOT EXISTS (SELECT 1 FROM purge_holds WHERE scope = ?2)").bind(now, ORDERS_HOLD), /* plant:orders-hold */
    db.prepare("UPDATE licences SET refunded_at = MIN(?1, CASE WHEN trial_ends IS NOT NULL THEN trial_ends ELSE paid_until END) "
      + "WHERE refunded = 1 AND refunded_at IS NULL").bind(now),
    db.prepare("DELETE FROM doors WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM pay_subs WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM desk_keys WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM erasures WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM seats WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM admitted_by WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM admin_acts WHERE licence IN (" + deadId + ")").bind(cutoff), /* plant:retention-acts */
    db.prepare("DELETE FROM lead_names WHERE licence IN (" + deadId + ")").bind(cutoff), /* plant:retention-names */
    db.prepare("DELETE FROM co_admins WHERE licence IN (" + deadId + ")").bind(cutoff), /* plant:retention-coadmins */
    db.prepare("DELETE FROM ownership_moves WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM admin_proofs WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM directory_cards WHERE licence IN (" + deadId + ") OR proved_at <= ?2").bind(cutoff, now - ENTRA_PROOF_MS), /* plant:retention-cards */
    db.prepare("DELETE FROM admin_lapses WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM coadmin_revokes WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM owner_notes WHERE licence IN (" + deadId + ")").bind(cutoff), /* plant:retention-notes */
    db.prepare("DELETE FROM admits WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM releases WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM releases WHERE at < ?1").bind(now - RELEASE_KEEP_MS), /* plant:release-keep */
    /* A computer ended that long ago, unless its leader's key is bound still and no computer stands under it, since the row is what says so (LEFT_STANDING), and one left under a leader's key nothing is bound through any more. */
    db.prepare("DELETE FROM computers WHERE (ended_at > 0 AND ended_at < ?1 AND NOT (lead IN (SELECT lead FROM bindings) AND " + NO_COMPUTER("computers.lead") + ")) OR (lead NOT IN (SELECT lead FROM bindings) AND lead NOT IN (SELECT lead FROM admin_proofs) "
      + "AND lead NOT IN (SELECT lead FROM directory_cards) AND seen_at < ?1)").bind(now - RELEASE_KEEP_MS),
    db.prepare("DELETE FROM bindings WHERE licence IN (" + deadId + ")").bind(cutoff),
    /* Both REFERENCE licences, and D1 enforces foreign keys in every query: a dead licence's Studio key marks and freed desks go before it,
       or the DELETE FROM licences below fails and the whole night's batch rolls back with it. */
    db.prepare("DELETE FROM entra_keys WHERE licence IN (" + deadId + ")").bind(cutoff), /* plant:retention-entra-keys */
    db.prepare("DELETE FROM asks WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM invites WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM freed_desks WHERE licence IN (" + deadId + ")").bind(cutoff), /* plant:retention-freed */
    db.prepare("DELETE FROM freed_desks WHERE at < ?1").bind(now - FREED_KEEP_MS), /* plant:freed-keep */
    /* A tie serves only a freed row (freedLoose): it goes with its licence, once ended longer ago than freedLoose reads, and once neither its
       admission nor an open or offered ask stands and no key of its person there is placed or named freed. */
    db.prepare("DELETE FROM team_ties WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("UPDATE team_ties SET ended = ?1 WHERE ended < 0").bind(now), /* plant:purge-tie-stamp */
    db.prepare("DELETE FROM team_ties WHERE ended > 0 AND ended <= ?1").bind(now - PROOF_DAYS * DAY - FREED_MARGIN_MS), /* plant:tie-expired-cut */
    db.prepare("DELETE FROM team_ties WHERE NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = team_ties.licence AND a.person = team_ties.person AND a.lead = team_ties.lead) "
      + "AND NOT EXISTS (SELECT 1 FROM asks s WHERE s.licence = team_ties.licence AND s.person = team_ties.person AND s.lead = team_ties.lead "
      + "AND s.state IN ('open', 'offered')) " /* plant:team-ties-cut-ask */
      + "AND NOT EXISTS (SELECT 1 FROM desk_keys k WHERE k.licence = team_ties.licence AND k.person = team_ties.person AND (k.seen_at > 0 "
      + "OR EXISTS (SELECT 1 FROM freed_desks f WHERE f.licence = k.licence AND f.desk_key = k.desk_key)))"), /* plant:team-ties-cut */
    db.prepare("DELETE FROM seat_stays WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM move_orders WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM move_ended WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM people_orders WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM catalog_offers WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM author_ends WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM departures WHERE licence IN (" + deadId + ") OR to_licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM team_ends WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM teams_left WHERE licence IN (" + deadId + ")").bind(cutoff),
    db.prepare("DELETE FROM teams_ended WHERE licence IN (" + deadId + ")").bind(cutoff),
    /* A team outlives its licence, standing on none: the number of a licence deleted below could be given to a later one. */
    db.prepare("UPDATE teams SET licence = NULL WHERE licence IN (" + deadId + ")").bind(cutoff), /* plant:team-no-licence */
    db.prepare("DELETE FROM licences WHERE " + dead).bind(cutoff),
    db.prepare("DELETE FROM trials WHERE ends < ?1").bind(cutoff), /* plant:retention-email-trial */
    db.prepare("DELETE FROM proofs WHERE lead NOT IN (SELECT lead FROM bindings) AND lead NOT IN (SELECT lead FROM trials)"),
    /* The codes and the outbox the emailed codes kept serve nothing now; whatever they still hold goes at the first purge. */
    db.prepare("DELETE FROM codes"), /* plant:s4-codes-gone */
    db.prepare("DELETE FROM outbox"),
    db.prepare("DELETE FROM team_key_people WHERE person NOT IN (SELECT person FROM persons)"),
    db.prepare("DELETE FROM pay_events WHERE at < ?1").bind(cutoff),
    db.prepare("DELETE FROM pay_binds WHERE at < ?1 AND NOT EXISTS (SELECT 1 FROM pay_subs s WHERE s.provider = pay_binds.provider AND s.sub = pay_binds.sub)")
      .bind(now - FAILED_PAYMENT_DAYS * DAY), /* plant:failed-payment-cut */
    db.prepare("DELETE FROM person_desks WHERE signed_at < ?1 AND " + ORPHANED).bind(cutoff), /* plant:retention-orphan-desks */
    db.prepare("DELETE FROM persons WHERE made < ?1 AND person NOT IN (SELECT person FROM person_desks) AND " + ORPHANED + STORE_HELD).bind(cutoff), /* plant:retention-orphan-persons */
    /* An ended team's record names nobody the service no longer keeps; a standing team keeps its leader. */
    db.prepare("UPDATE teams SET person = NULL WHERE ended_at > 0 AND person IS NOT NULL AND person NOT IN (SELECT person FROM persons)"), /* plant:team-ended-person */
    db.prepare("DELETE FROM team_leads WHERE NOT EXISTS (SELECT 1 FROM teams t WHERE t.rt = team_leads.rt AND t.ended_at = 0)"), /* plant:team-ended-leads */
    db.prepare("DELETE FROM person_terms WHERE person NOT IN (SELECT person FROM persons)"),
    /* A held payment names its buyer only while their programs may show it (pay.mjs HELD_SHOWN_DAYS; board 1020), and never a person no
       longer kept; the row itself stays to its own cut above, naming nobody. */
    db.prepare("UPDATE pay_events SET person = NULL WHERE person IS NOT NULL AND (at < ?1 OR person NOT IN (SELECT person FROM persons))")
      .bind(now - HELD_SHOWN_DAYS * DAY), /* plant:retention-held-person */
    /* WHAT IS KEPT OF SOMEONE NOBODY ACCEPTED (ruled 2026-11-16 22:15: "cleared 30 days after the last sign-in for someone nobody accepted, not a
       year"): their name, address and vouched mark, NAMES_DAYS after the sign-in that last wrote them, where they are on no team's licence. On
       one is: its ownership, a seat there, or an admission by name there (a naming always writes one, lead/name), on a licence
       that is not desk-only and not a trial of their own. A trial or a desk-only licence of their own alone is acceptance by nobody. (A licence whose seats follow Entra needs
       no word here: a sign-in there clears what is kept, identStatement.) The row keeps its own end (above). */
    /* An ask and an invitation live ASK_DAYS and INVITE_DAYS, answered or not (the design's 2.1); but the latest that put its person on a team, as long as they are
       on it, or on the one a change of leader made of it: only that says they joined after an older word of their leaving, however late it comes (teamLeft). */
    db.prepare("DELETE FROM asks WHERE at < ?1 AND NOT (state = 'accepted' AND EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = asks.licence AND a.person = asks.person "
      + "AND (a.team = asks.team OR instr(a.came_from, asks.team) > 0)) " /* plant:asks-joined */
      + "AND NOT EXISTS (SELECT 1 FROM asks n WHERE n.licence = asks.licence AND n.person = asks.person AND n.team = asks.team AND n.state = 'accepted' AND n.answered_at > asks.answered_at))").bind(now - ASK_MS), /* plant:asks-cut */
    db.prepare("DELETE FROM invites WHERE at < ?1").bind(now - INVITE_MS), /* plant:invites-cut */
    /* A move order goes once every desk it wrote has been handed its door and MOVE_SAID_DAYS have passed, and at MOVE_KEEP_DAYS whatever
       stands; its desks with it; but one by which a leader took up their own team stands as long as the team it leads to, for a desk off until then. A team kept for an erased leader goes once no admission names it, or at MOVE_KEEP_DAYS, and the members
       its erasure left admitted by nobody with it. */
    db.prepare("DELETE FROM move_orders WHERE (at < ?1 OR (at < ?2 AND NOT EXISTS (SELECT 1 FROM move_desks k WHERE k.id = move_orders.id "
      + "AND k.taken_at = 0))) AND NOT (kept = 1 AND EXISTS (SELECT 1 FROM teams t WHERE t.team = move_orders.to_team AND t.ended_at = 0))") /* plant:take-kept */
      .bind(now - MOVE_KEEP_MS, now - MOVE_SAID_MS), /* plant:moves-cut */
    db.prepare("DELETE FROM move_desks WHERE id NOT IN (SELECT id FROM move_orders)"),
    db.prepare("DELETE FROM move_persons WHERE id NOT IN (SELECT id FROM move_orders)"),
    db.prepare("DELETE FROM move_kept WHERE id NOT IN (SELECT id FROM move_orders WHERE to_team IS NULL)"), /* plant:kept-cut */
    db.prepare("DELETE FROM move_ended WHERE at < ?1").bind(now - MOVE_KEEP_MS), /* plant:ended-cut */
    db.prepare("DELETE FROM catalog_offers WHERE ended_at > 0 AND ended_at < ?1").bind(now - MOVE_KEEP_MS), /* plant:offers-cut */
    /* A people order that waits is kept however long. One completed goes with the move orders whose doors it closes; one whose team has ended, whose
       person is no longer kept, or that a later act has overtaken, at once; an 'on' of someone who leads the team themselves (joinOwn) has no
       admission to wait for and stands while they do. */
    /* THAT SOMEBODY LEFT A TEAM is kept LEFT_KEEP_DAYS from the day, or as long as the team, and goes with the person's data (erase.mjs). One the leader's Studio has
       not done by then stays a taking off that names neither who asked nor that day, so a Studio away longer still takes them off. */
    db.prepare("DELETE FROM people_orders WHERE left_at > 0 AND left_at < ?1 AND done_at > 0").bind(now - LEFT_KEEP_MS), /* plant:left-year */
    db.prepare("UPDATE people_orders SET left_at = 0, by = 'left', quiet = 1, at = ?2 WHERE left_at > 0 AND left_at < ?1").bind(now - LEFT_KEEP_MS, now), /* plant:left-waits */
    ...["t", "f"].map(k => db.prepare("UPDATE people_orders SET was = json_set(was, '$." + k + "', json('null')) WHERE json_extract(was, '$." + k + ".left_at') > 0 AND json_extract(was, '$." + k + ".left_at') < ?1").bind(now - LEFT_KEEP_MS)), /* plant:left-was */
    db.prepare("DELETE FROM people_orders WHERE (done_at > 0 AND done_at < ?1 AND left_at = 0) OR team NOT IN (SELECT team FROM teams WHERE ended_at = 0) OR person NOT IN (SELECT person FROM persons) "
      + "OR (kind = 'off' AND EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = people_orders.licence AND a.person = people_orders.person AND a.team = people_orders.team)) "
      + "OR (kind = 'on' AND NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = people_orders.licence AND a.person = people_orders.person AND (a.team = people_orders.team OR a.team IS NULL)) "
      + "AND NOT EXISTS (SELECT 1 FROM teams l WHERE l.team = people_orders.team AND l.person = people_orders.person AND l.ended_at = 0))") /* plant:orders-led */
      .bind(now - MOVE_KEEP_MS),
    /* A change of leader is forgotten on the rows it carried once its former leader's word is heard no more (carriedBy), those since kept in their order. */
    ...["admitted_by", "move_kept"].map(t => db.prepare("UPDATE " + t + " SET came_from = (SELECT NULLIF(json_group_array(json(h.value)), '[]') FROM (SELECT value FROM json_each(" + t + ".came_from) "
      + "WHERE json_extract(value, '$[3]') > ?1 ORDER BY key) h) WHERE came_from IS NOT NULL AND EXISTS (SELECT 1 FROM json_each(" + t + ".came_from) WHERE json_extract(value, '$[3]') <= ?1)").bind(now - MOVE_KEEP_MS)),
    db.prepare("DELETE FROM departures WHERE at <= ?1").bind(now - LEFT_SHOWN_DAYS * DAY), /* plant:left-cut */
    db.prepare("DELETE FROM teams_left WHERE at < ?1 OR NOT EXISTS (SELECT 1 FROM admitted_by a WHERE a.licence = teams_left.licence "
      + "AND a.team = teams_left.team)").bind(now - MOVE_KEEP_MS), /* plant:teams-left-cut */
    db.prepare("DELETE FROM admitted_by WHERE lead = 'left:' || team AND NOT EXISTS (SELECT 1 FROM teams_left t WHERE t.licence = admitted_by.licence "
      + "AND t.team = admitted_by.team)"), /* plant:left-members-cut */
    db.prepare(NAMES_LEFT), /* plant:names-left-cut */
    db.prepare("UPDATE persons SET name = NULL, address = NULL, vouched = NULL, domain = NULL, search_name = NULL, search_address = NULL "
      + "WHERE (name IS NOT NULL OR address IS NOT NULL OR vouched IS NOT NULL OR domain IS NOT NULL OR search_name IS NOT NULL OR search_address IS NOT NULL) "
      + "AND NOT EXISTS (SELECT 1 FROM asks a WHERE a.person = persons.person AND a.state IN ('open', 'offered')) " /* plant:names-ask */
      + "AND signed_at < ?1 AND NOT EXISTS (SELECT 1 FROM licences l WHERE "
      + "NOT (l.trial_ends IS NOT NULL AND l.owner = persons.person) " /* plant:names-trial-own */
      + "AND (l.owner = persons.person " /* plant:names-owner */
      + "OR EXISTS (SELECT 1 FROM seats s WHERE s.licence = l.id AND s.person = persons.person " /* plant:names-seat */
      + "AND (l.seat_source <> 'entra' OR s.proved_at > ?1)) " /* plant:names-managed-expire */
      + "OR EXISTS (SELECT 1 FROM admitted_by ab WHERE ab.licence = l.id AND ab.person = persons.person) "
      + "OR EXISTS (SELECT 1 FROM admits a WHERE a.licence = l.id AND a.org = '" + PERSON + "' || persons.person) " /* plant:names-admits */
      + "))").bind(now - NAMES_MS), /* plant:names-purge */
    db.prepare("DELETE FROM person_terms WHERE person IN (SELECT person FROM persons WHERE search_name IS NULL AND search_address IS NULL)"),
    /* The addresses a Studio finds someone by go with their name and address. */
    /* A store its person ended whose notice no relay has taken names nobody from here on, and is still posted: the sealed copy ends by that
       notice alone. */
    db.prepare("UPDATE stores SET person = '' WHERE ended_at > 0 AND unseated_at = 0 AND ended_at < ?1 AND person <> ''").bind(cut), /* plant:store-end-cut */
  ]));
}

export { studioAsks, makeService, purgeRetention, ordersErased, keyedHash, KEYED, API, API_STAGING, relayOf, LIMITS, NOTES, LIST_PAGE, LIST_PAGES, LIST_ROWS, SEAT_PAGE, DEVICES_PER_SEAT, TRIAL_DAYS,
  LICENCE_KIND, LICENCE_FORMAT, TRIAL_KIND, TRIAL_FORMAT, PAID_ENDED,
  PROVIDER_DEFAULTS, CONSUMERS_TENANT, TRIAL_ONCE_PER, TRIAL_SEATS, TRIAL_PERSONAL_SEATS, RETENTION_DAYS, RETENTION_MS, KID_REFRESH_MS, KEYS_TTL_MIN,
  KEYS_TTL_MAX, NO_KEY, PERSON, PERSONAL, DESK_TRIAL, DESKS_PER_PERSON, PROOF_DAYS, PROOF_ASK_DAYS, RENEW_IAT_MS, CERT_KIND, CERT_FORMAT,
  SEAT_CODE_RE, LIST_DAYS, LIST_MAX, FIND_MIN, FIND_MAX, DOOR_RELAYS, DOOR_RELAYS_STAGING, doorRelayOk, ORG_DESKS_DEFAULT,
  ENTRA_PROOF_DAYS, STORE_KEEP_DAYS, STORE_TRIAL_KEEP_DAYS, STORE_ENDS_RUN, POOLED_GRACE_MS, FREED_MAX, FREED_SPAN_MS, FREED_MARGIN_MS, ROLE, ROLES, ROLES_MAX, ROLE_MAX, ACCESS_SCOPE, ACCESS_VER, ACCESS_MAX,
  KEY_FREED_MS, REMOVAL_DAYS, REMOVAL_MS, NAMES_DAYS, NAME_MAX, ADDRESS_MAX, ASK_DAYS, INVITE_DAYS, LABEL_MAX, FREED_KEEP_DAYS, ERASURE_DAYS, ERASURE_MS, ERASED_MAX, RELEASE_KEEP_DAYS, ORDER_RETENTION_YEARS, ORDERS_HOLD, FAILED_PAYMENT_DAYS, MOVE_SAID_DAYS, MOVE_KEEP_DAYS, MOVE_PERSONS_MAX, MOVE_HAND_MINUTES, LEFT_SHOWN_DAYS, LEFT_MAX, removalStamp };
