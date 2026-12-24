/* THE BYTES A SIGNED REQUEST TO THE LICENCE SERVICE COVERS (board 936, S4; the test architect's A4 and his condition (5)).
 *
 * Every signed request is signed over bytes that BEGIN WITH A LINE NAMING ITS ROUTE, so a signature made for one route is
 * never a signature for another, and none is a signature for the delegation ("etiuda-delegation"), the relay's grant
 * ("etiuda-relay-grant"), the relay's own calls ("etiuda-relay-...") or a licence (the catalog fold, which begins "{").
 * After the line come the request's own fields, one per line, each of a fixed shape that holds no newline: hashes and
 * public keys as lower-case hex, `t` as a decimal number of milliseconds. Nothing here is secret and nothing here reads a
 * clock, a key or the network: Studio (S6) and the Worker build the same bytes from the same file, and
 * service/licence/request-vector.json holds one of each, byte for byte, for both to be checked against.
 *
 * activate, activateConfirm and trialConfirm name routes retired with the front door, and leadName, leadAccept, leadNameAddress,
 * leadNamePerson, leadNameWithdraw and leadConfirm the naming retired with the lead seat, and personFind, askStatus, askPass and
 * the join lines routes no program called; their lines stay reserved, so no later route's signature is ever one for them.
 *
 * SIGNIN/DESK BYTE LAYOUT (for the desk half and the Worker; LF-separated lines, UTF-8, no trailing newline):
 *   plain:          etiuda-licence-signin-desk \n provider \n tokenHash \n desk \n t [\n seed:<hex>] [\n mark <hex>]
 *   managed:        etiuda-licence-signin-desk-managed \n provider \n tokenHash \n accessHash \n desk \n t [\n seed:<hex>] [\n mark <hex>]
 *   pooled:         etiuda-licence-signin-desk-pooled \n provider \n tokenHash \n desk \n t [\n seed:<hex>] [\n mark <hex>]
 *   managed pooled: etiuda-licence-signin-desk-managed-pooled \n provider \n tokenHash \n accessHash \n desk \n t [\n seed:<hex>] [\n mark <hex>]
 * Each optional line is appended only when that field is sent (seed:<hex> before mark <hex>). Without mark, every form is
 * byte for byte as before; mark is 64 lower-case hex.
 */

const DOMAINS = Object.freeze({
  activate: "etiuda-licence-activate",
  activateConfirm: "etiuda-licence-activate-confirm",
  trialConfirm: "etiuda-licence-trial-confirm",
  check: "etiuda-licence-check",
  grantFetch: "etiuda-licence-grant-fetch",
  signin: "etiuda-licence-signin",
  seatDesk: "etiuda-licence-seat-desk",
  seatFree: "etiuda-licence-seat-free",
  signinRenew: "etiuda-licence-signin-renew",
  seatList: "etiuda-licence-seat-list",
  adminOrg: "etiuda-licence-admin-org",
  signinDesk: "etiuda-licence-signin-desk",
  personAdmit: "etiuda-licence-person-admit",
  signoutDesk: "etiuda-licence-signout-desk",
  teamLeave: "etiuda-licence-team-leave",
  personList: "etiuda-licence-person-list",
  /* A person's own picture sent to the service, and the pictures of the people a list shows. */
  personPicture: "etiuda-licence-person-picture",
  personPictures: "etiuda-licence-person-pictures",
  /* The name search of a licence's people by its owner or a team leader. */
  personSearch: "etiuda-licence-person-search",
  /* The same search by the directory's administrator, judged by their tokens. */
  personSearchAdmin: "etiuda-licence-person-search-admin",
  personWithdraw: "etiuda-licence-person-withdraw",
  personWithdrawAdmin: "etiuda-licence-person-withdraw-admin",
  personWithdrawAdminAll: "etiuda-licence-person-withdraw-admin-all",
  /* The owner or directory administrator signing persons out everywhere; the directory arm under a line of its own. */
  personSignout: "etiuda-licence-person-signout",
  personSignoutAdmin: "etiuda-licence-person-signout-admin",
  doorSet: "etiuda-licence-door-set",
  leadName: "etiuda-licence-lead-name",
  leadAccept: "etiuda-licence-lead-accept",
  /* The owner making a seated person a team leader, and unmaking one (one kind of seat: leading is a role). */
  leadMake: "etiuda-licence-lead-make",
  leadStop: "etiuda-licence-lead-stop",
  licenceSet: "etiuda-licence-licence-set",
  statsPeople: "etiuda-licence-stats-people",
  licenceAdmin: "etiuda-licence-licence-admin",
  signinManaged: "etiuda-licence-signin-managed",
  signinDeskManaged: "etiuda-licence-signin-desk-managed",
  signinRenewManaged: "etiuda-licence-signin-renew-managed",
  licenceAdminManaged: "etiuda-licence-licence-admin-managed",
  personErase: "etiuda-licence-person-erase",
  signinDeskPooled: "etiuda-licence-signin-desk-pooled",
  signinDeskManagedPooled: "etiuda-licence-signin-desk-managed-pooled",
  storeGrant: "etiuda-licence-store-grant",
  storeEnd: "etiuda-licence-store-end",
  storeStudio: "etiuda-licence-store-studio",
  storeKeys: "etiuda-licence-store-keys",
  teamKey: "etiuda-licence-team-key",
  ask: "etiuda-licence-ask",
  askStatus: "etiuda-licence-ask-status",
  askBack: "etiuda-licence-ask-back",
  askRefuse: "etiuda-licence-ask-refuse",
  askPass: "etiuda-licence-ask-pass",
  invite: "etiuda-licence-invite",
  inviteDomains: "etiuda-licence-invite-domains",
  inviteWithdraw: "etiuda-licence-invite-withdraw",
  personAdmitAsk: "etiuda-licence-person-admit-ask",
  /* A lead admitting a person by the pseudonym its list gave, in place of a sign-in code (board 1017). */
  personAdmitPerson: "etiuda-licence-person-admit-person",
  seatCert: "etiuda-seat-certificate",
  seatDoors: "etiuda-seat-doors",
  seatStay: "etiuda-licence-seat-stay", /* plant:seat-stay-list-bytes */
  /* Board 1017: a lead named by address or from the licence's people, its withdrawal, the owner's confirmation of a candidate, and an
     invitation withdrawn by its handle. */
  leadNameAddress: "etiuda-licence-lead-name-address",
  leadNamePerson: "etiuda-licence-lead-name-person",
  leadNameWithdraw: "etiuda-licence-lead-name-withdraw",
  leadConfirm: "etiuda-licence-lead-confirm",
  inviteWithdrawHandle: "etiuda-licence-invite-withdraw-handle",
  /* A team leader turning down an invitation their role keeps them from taking. */
  inviteDecline: "etiuda-licence-invite-decline",
  /* The vendor asking for an address as an invitation keeps it (the review's D5 of 2026-11-22: the hand erase). */
  adminAddress: "etiuda-licence-admin-address",
  adminKeep: "etiuda-licence-admin-keep",
  /* Colleague search: a team leader searching same-organisation colleagues by prefix. */
  personFind: "etiuda-licence-person-find",
  /* A person's own Studio keys: listed, and one ended (core.mjs keys/list, keys/end). */
  keysList: "etiuda-licence-keys-list",
  keysEnd: "etiuda-licence-keys-end",
  /* A Studio's request to join a team as a teammate: finding the team leader, the request, its status and taking it back; the lead's list,
     Accept and Decline. */
  joinFind: "etiuda-licence-join-find",
  joinAsk: "etiuda-licence-join-ask",
  joinStatus: "etiuda-licence-join-status",
  joinBack: "etiuda-licence-join-back",
  joinList: "etiuda-licence-join-list",
  joinAccept: "etiuda-licence-join-accept",
  joinRefuse: "etiuda-licence-join-refuse",
  /* The owner or directory administrator moving members of a team to another team leader, or giving a whole team a new team leader; and
     the new team leader's Studio naming the team it made for such an order. Each administrative form has a line of its own for the
     directory arm, which carries the administrator's tokens. */
  teamMove: "etiuda-licence-team-move",
  teamMoveAdmin: "etiuda-licence-team-move-admin",
  teamLeader: "etiuda-licence-team-leader",
  teamLeaderAdmin: "etiuda-licence-team-leader-admin",
  teamLeaderMake: "etiuda-licence-team-leader-make",
  teamDismiss: "etiuda-licence-team-dismiss",
  teamDismissAdmin: "etiuda-licence-team-dismiss-admin",
  /* An administrator adding people to a leader's team, moving them between two or taking them off one, and withdrawing such an order, by key or by
     the directory administrator's tokens; and the leader's Studio saying which of them it completed. */
  teamPeople: "etiuda-licence-team-people",
  teamPeopleAdmin: "etiuda-licence-team-people-admin",
  peopleDone: "etiuda-licence-people-done",
  moveTeam: "etiuda-licence-move-team",
  /* The new team leader's Studio saying it has taken a whole team's handed-up catalog in, so no further desk is asked for it. */
  moveTaken: "etiuda-licence-move-taken",
  /* A former or new team leader's Studio asking how one order of theirs stands once it can no longer read its list. */
  moveState: "etiuda-licence-move-state",
  /* The licence's owner reading its teams, each with its team leader and members (the Administration tab). */
  teamList: "etiuda-licence-team-list",
  /* A team leader ending a team of their own; reading the teams recorded under them; and taking one of them up on the computer that asks. */
  teamEnd: "etiuda-licence-team-end",
  teamMine: "etiuda-licence-team-mine",
  teamTake: "etiuda-licence-team-take",
  /* A catalog offered to a team led by somebody else: the offers read; one made by the catalog's author, or by an administrator from an offer already
     made; the team leader's answer; one stopped, or every one of that catalog by an administrator. */
  catalogOffers: "etiuda-licence-catalog-offers",
  catalogOffer: "etiuda-licence-catalog-offer",
  catalogOfferAlso: "etiuda-licence-catalog-offer-also",
  catalogAnswer: "etiuda-licence-catalog-answer",
  catalogStop: "etiuda-licence-catalog-stop",
  catalogStopAll: "etiuda-licence-catalog-stop-all",
  /* An owner or co-administrator adding a co-administrator, by the pseudonym on the licence or by an address, and removing one, by the
     pseudonym or, while pending, by its handle; the owner transferring ownership to a co-administrator, and cancelling it; and the owner
     dismissing a lapse the Administration tab shows. */
  coadminAdd: "etiuda-licence-coadmin-add",
  coadminAddAddress: "etiuda-licence-coadmin-add-address",
  coadminRemove: "etiuda-licence-coadmin-remove",
  coadminRemoveHandle: "etiuda-licence-coadmin-remove-handle",
  ownerTransfer: "etiuda-licence-owner-transfer",
  ownerTransferCancel: "etiuda-licence-owner-transfer-cancel",
  lapseDismiss: "etiuda-licence-lapse-dismiss",
  seatListFind: "etiuda-licence-seat-list-find",
  personRemove: "etiuda-licence-person-remove",
  /* A co-administrator taking the ownership of a licence whose owner was erased. */
  ownerTake: "etiuda-licence-owner-take",
  ownerRequest: "etiuda-licence-owner-request",
  /* An administrator reading the organisation a page at a time: its teams with who holds each role, and its people with every team of theirs. */
  orgTeams: "etiuda-licence-org-teams",
  orgPeople: "etiuda-licence-org-people",
  seatFreeMany: "etiuda-licence-seat-free-many",
  personRemoveMany: "etiuda-licence-person-remove-many",
  personSignoutEach: "etiuda-licence-person-signout-each",
  personSignoutAdminEach: "etiuda-licence-person-signout-admin-each",
});

const enc = new TextEncoder();
/* THE SEED, SIGNED WHERE IT RIDES (review 2's finding 12, its residual): a first sign-in's seed, which tells the service an interactive
   sign-in from a renewal, is the last line of the bytes, "seed:" and its hex, wherever the body carries one; a body without one (a
   renewal) signs today's bytes. A copy with the seed taken out, or another seed put in, then fails the signature. An older desk or Studio signs no seed line;
   the service still takes its request as today (core.mjs seedSigned). */
const seedLine = seed => (seed ? ["seed:" + seed] : []);
/* MACHINE MARK (signin/desk): when mark is sent, "mark " and its 64-hex value is appended as the last line of each of the four
   signin/desk forms, so a proxy cannot graft one desk's mark onto another's request; without mark, every form is as before. */
const markLine = mark => (mark ? ["mark " + mark] : []);
/* THE PLATFORM (signin and signin/renew, both forms): where sent, "platform:" and its name is appended after any seed line, so a request
   without it is byte for byte as before; core.mjs PLATFORMS holds the names, none of which holds a newline. */
const platformLine = platform => (platform ? ["platform:" + platform] : []);
/* THE LICENCE AN ACT NAMES: an administrative act names the licence it acts on, "licence:" and its public reference as the last line; a team
   leader's own act may name its licence or none. Where none is named the line is absent and the bytes are as before. */
const licenceLine = licence => (licence === undefined ? [] : ["licence:" + licence]);
const lines = (domain, fields) => enc.encode(domain + "\n" + fields.map(String).join("\n"));

/* THE HASHES THE BYTES CARRY, and the forms they are taken of. Each is SHA-256, as lower-case hex, over a line naming what
   is hashed and then the value, so one kind's hash is never another's. WebCrypto, which node and a Worker both have. */
const HASH_LINES = Object.freeze({
  org: "etiuda-licence-org",
  nonce: "etiuda-licence-signin-nonce",
});
const toHex = buf => Array.from(new Uint8Array(buf), b => b.toString(16).padStart(2, "0")).join("");
async function sha256Hex(bytes) {
  return toHex(await globalThis.crypto.subtle.digest("SHA-256", typeof bytes === "string" ? enc.encode(bytes) : bytes));
}
const hashLine = (kind, value) => sha256Hex(kind + "\n" + value);

/* Crockford base32, the symbols a person's sign-in code is written in (core.mjs makeSeatCode). */
const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
/** A REQUEST THAT SAYS ITS LEADER'S KEY IS A FORMER ONE of its computer's person (core.mjs FORMER_ACTS; the body's `former`): the request's own bytes and
 *  one line more, so the word can be neither added nor taken away. Signed as the request is, by the leader's key and the computer's. */
const formerBytes = bytes => enc.encode(new TextDecoder().decode(bytes) + "\nformer");
export { formerBytes };
/** The quiet check: the lead, t, and the team proof keys it registers (sorted, comma-joined; empty when it registers none,
 *  which leaves what is registered as it was, and "-" when it clears them). Signed by the lead. */
const checkBytes = ({ lead, t, proofs }) => lines(DOMAINS.check,
  [lead, t, proofs === undefined ? "" : proofs.length === 0 ? "-" : proofs.slice().sort().join(",")]);
/** The grant fetch: the lead whose grant is asked for, the proof key that signs, t. Signed by the proof key, which is the
 *  lead's own or one the lead registered at a check. */
const grantFetchBytes = ({ lead, proof, t }) => lines(DOMAINS.grantFetch, [lead, proof, t]);
/** Sign-in (board 980, stage 1): the provider's id, the SHA-256 of the ID token as the provider issued it (tokenHash, so a
 *  signature written to a log carries no token), the lead, t. Signed by the lead. */
const signinBytes = ({ provider, tokenHash, lead, t, seed, platform }) => lines(DOMAINS.signin, [provider, tokenHash, lead, t].concat(seedLine(seed), platformLine(platform)));
/** A desk person's proof a lead once forwarded to seat/desk, a route now gone: the desk signs in itself (signinDeskBytes). Kept on
 *  purpose, with its line, so request-vector.json's entry stays as it was and no other route's signature can ever be one for it. */
const seatDeskBytes = ({ tokenHash, lead, t }) => lines(DOMAINS.seatDesk, [tokenHash, lead, t]);
/** A desk's own sign-in and its renewal (board 980, the person's own sign-in): the provider's id, the ID token's SHA-256, the
 *  desk's Ed25519 public half (the key its team's roster names it by), t. Signed by the desk's key, to which a first sign-in's
 *  token is bound by its nonce, signinNonce(desk, seed). */
const signinDeskBytes = ({ provider, tokenHash, desk, t, seed, mark }) => lines(DOMAINS.signinDesk, [provider, tokenHash, desk, t].concat(seedLine(seed), markLine(mark)));
/** A lead admitting a person to its licence by the person's sign-in code: the code, the lead, t. Signed by the lead. */
const personAdmitBytes = ({ code, lead, t, licence }) => lines(DOMAINS.personAdmit, ([code, lead, t]).concat(licenceLine(licence)));
/** A lead withdrawing a person's admission by name from its licence (decision 22): the person as the service named them to
 *  this lead (person/admit's and a seat certificate's per-licence pseudonym), the lead, t. Signed by the lead. */
/* With `team` (board 1017's B: off that one team only), the team's line after the person's; with `removed`, when the lead took them off, its line
   last; without either, the bytes as they always were. */
const personWithdrawBytes = ({ person, team, lead, t, removed }) => lines(DOMAINS.personWithdraw, (team === undefined ? [person, lead, t] : [person, team, lead, t])
  .concat(removed === undefined ? [] : ["removed:" + removed]));
/** A directory administrator taking a person off one team, or with no team out of the whole licence under a line of its own (person/withdraw
 *  with the administrator's tokens; core.mjs adminByToken): the person, the team where one is named, the Studio key that signs, t, the
 *  provider, the ID token's hash, the access token's hash, and the seed where the ID token is a first sign-in's. Signed by that key. */
const personWithdrawAdminBytes = ({ person, team, lead, t, provider, tokenHash, accessHash, seed }) => (team === undefined
  ? lines(DOMAINS.personWithdrawAdminAll, [person, lead, t, provider, tokenHash, accessHash].concat(seedLine(seed)))
  : lines(DOMAINS.personWithdrawAdmin, [person, team, lead, t, provider, tokenHash, accessHash].concat(seedLine(seed))));
/** The owner signing persons out everywhere on their licence (person/signout): the number of persons, each one's pseudonym on the licence in
 *  the order sent, the Studio key that signs, t. With the directory administrator's tokens (personSignoutAdmin), then the provider, the ID
 *  token's hash, the access token's hash and the seed where the ID token is a first sign-in's. Signed by that key. Either names its
 *  licence last (licenceLine). */
const personSignoutBytes = ({ persons, lead, t, licence }) => lines(DOMAINS.personSignout, [persons.length].concat(persons, [lead, t], licenceLine(licence)));
const personSignoutAdminBytes = ({ persons, lead, t, provider, tokenHash, accessHash, seed, licence }) => lines(DOMAINS.personSignoutAdmin,
  [persons.length].concat(persons, [lead, t, provider, tokenHash, accessHash], seedLine(seed), licenceLine(licence)));
/* The same, each person answered on their own (person/signout with `each`): under domains of their own, so neither signature is the other's. */
const personSignoutEachBytes = ({ persons, lead, t, licence }) => lines(DOMAINS.personSignoutEach, [persons.length].concat(persons, [lead, t], licenceLine(licence)));
const personSignoutAdminEachBytes = ({ persons, lead, t, provider, tokenHash, accessHash, seed, licence }) => lines(DOMAINS.personSignoutAdminEach,
  [persons.length].concat(persons, [lead, t, provider, tokenHash, accessHash], seedLine(seed), licenceLine(licence)));
export { personSignoutBytes, personSignoutAdminBytes, personSignoutEachBytes, personSignoutAdminEachBytes };
/** A lead setting the doors of the relay teams it leads (board 980, the door-finding; the yeses):
 *  the lead, t, the number of doors, then each door's team id, relay team id, relay address, the lead key's id and the lead's box,
 *  one a line, the doors in the order of their team ids, so the same set is the same bytes whatever order it was sent in. Then, where it
 *  closes any, "closed:" and the team id of each, in their order. Signed by the lead. A relay address holds no whitespace (core.mjs DOOR_URL_RE), so no field holds a newline. */
/* A TEAM'S NAME (the one act): where any door in the set carries a label, each door's lines end with "label:" and its label (empty for
   one without), so a set without labels is the bytes it was; a label holds no newline (core.mjs labelOk), and no other field begins so. */
const doorSetBytes = ({ lead, t, doors, closed }) => { const labelled = doors.some(d => d.label !== undefined);
  return lines(DOMAINS.doorSet, [lead, t, doors.length].concat(doors.slice()
    .sort((a, b) => (String(a.team) < String(b.team) ? -1 : String(a.team) > String(b.team) ? 1 : 0))
    .flatMap(d => [d.team, d.rt, d.url, d.keyId, d.box].concat(labelled ? ["label:" + (d.label === undefined ? "" : d.label)] : [])) /* plant:door-label-bytes */
    .concat((closed || []).slice().sort().map(t => "closed:" + t)))); }; /* plant:door-closed-bytes */
/** The owner making a person seated on its licence a team leader (lead/make), or unmaking one (lead/stop): the person's pseudonym on
 *  the licence (64 hex, as seat/list gives it), the lead, t. Signed by the owner's key. */
const leadMakeBytes = ({ person, lead, t, licence }) => lines(DOMAINS.leadMake, ([person, lead, t]).concat(licenceLine(licence)));
const leadStopBytes = ({ person, lead, t, licence }) => lines(DOMAINS.leadStop, ([person, lead, t]).concat(licenceLine(licence)));
/** The owner setting its licence's switch (decision 47's addition): "1" where colleagues' desks are seated by themselves, "0"
 *  where only people admitted are, the lead, t. Signed by the owner's key. */
const licenceSetBytes = ({ orgDesks, lead, t, licence }) => lines(DOMAINS.licenceSet, ([orgDesks === true ? "1" : "0", lead, t]).concat(licenceLine(licence)));
/** The company's choice of whose figures team leaders see (licence/set): "1" the whole team and each person, "0" the whole team only, the
 *  lead, t. Signed by the owner's or a co-administrator's key. */
const statsPeopleBytes = ({ statsPeople, lead, t, licence }) => lines(DOMAINS.statsPeople, ([statsPeople === true ? "1" : "0", lead, t]).concat(licenceLine(licence)));
/** The owner's other domains an invitation may be emailed to (licence/set), comma-joined, the lead, t. Signed by the owner's key. */
const inviteDomainsBytes = ({ inviteDomains, lead, t, licence }) => lines(DOMAINS.inviteDomains, ([inviteDomains.join(","), lead, t]).concat(licenceLine(licence)));
/** The administrator's card on a licence whose seats follow Entra (decision 49): the provider, the ID token's hash, the Studio key,
 *  t. Signed by that Studio key, which it binds to nothing. */
const licenceAdminBytes = ({ provider, tokenHash, lead, t, seed }) => lines(DOMAINS.licenceAdmin, [provider, tokenHash, lead, t].concat(seedLine(seed)));
/* THE MANAGED VARIANTS (decision 49, section 11.11): a request that carries the licence service's own access token beside the ID token
   is signed over both tokens' hashes, under a line of its own, so an ordinary request's bytes stay as they were. */
const signinManagedBytes = ({ provider, tokenHash, accessHash, lead, t, seed, platform }) => lines(DOMAINS.signinManaged, [provider, tokenHash, accessHash, lead, t].concat(seedLine(seed), platformLine(platform)));
const signinDeskManagedBytes = ({ provider, tokenHash, accessHash, desk, t, seed, mark }) => lines(DOMAINS.signinDeskManaged, [provider, tokenHash, accessHash, desk, t].concat(seedLine(seed), markLine(mark)));
const signinRenewManagedBytes = ({ provider, tokenHash, accessHash, lead, t, platform }) => lines(DOMAINS.signinRenewManaged, [provider, tokenHash, accessHash, lead, t].concat(platformLine(platform)));
const licenceAdminManagedBytes = ({ provider, tokenHash, accessHash, lead, t, seed }) => lines(DOMAINS.licenceAdminManaged, [provider, tokenHash, accessHash, lead, t].concat(seedLine(seed)));
/* THE POOLED VARIANTS (decision 49, section 12.2 point 3): a desk whose machine policy sets NonPersistent sends `pooled: true`, and
   signs it under a line of its own, so the claim cannot be added to or taken from a request in flight and an ordinary request's
   bytes stay as they were. The fields are the plain and managed desk forms' own, in the same order. */
const signinDeskPooledBytes = ({ provider, tokenHash, desk, t, seed, mark }) => lines(DOMAINS.signinDeskPooled, [provider, tokenHash, desk, t].concat(seedLine(seed), markLine(mark)));
const signinDeskManagedPooledBytes = ({ provider, tokenHash, accessHash, desk, t, seed, mark }) => lines(DOMAINS.signinDeskManagedPooled, [provider, tokenHash, accessHash, desk, t].concat(seedLine(seed), markLine(mark)));
/** A Studio key's own id, as Studio's src/sign.mjs keyIdFor makes it: "studio-" and the first 16 hex of the SHA-256 of the public
 *  half's bytes. A door names its lead key by this id and no other (the test architect's read of the door-finding), so the id a desk
 *  pins is never a claim the lead made up. */
const leadKeyId = async pubHex => "studio-" + (await sha256Hex(Uint8Array.from(String(pubHex).match(/../g) || [], h => parseInt(h, 16)))).slice(0, 16);
/** A desk signing out (decision 20 (a)): the desk's public half, t. Signed by the desk's key; frees that computer's place
 *  among its person's three, the person's seat staying theirs. */
const signoutDeskBytes = ({ desk, t }) => lines(DOMAINS.signoutDesk, [desk, t]);
/** A person leaving a team on their desk (core.mjs team/leave): the team, the desk's public half, when they left in the service's own time
 *  as that computer last heard it, and t by its clock. Signed by the desk's key. */
const teamLeaveBytes = ({ team, desk, left, t }) => lines(DOMAINS.teamLeave, [team, desk, left, t]);
/** A lead asking for the people of its licence's organisations who signed in on a desk (the Team screen's list): the lead, t.
 *  Signed by the lead. */
/* `page`, from 1, only where a later page of a paged list is asked (core.mjs memberList); page 0 is the request without it. */
const personListBytes = ({ lead, t, page, licence }) => lines(DOMAINS.personList, (page === undefined ? [lead, t] : [lead, page, t]).concat(licenceLine(licence)));
/** The owner or a team leader searching the licence's people by name (core.mjs person/search): the query (no control characters), the
 *  lead, t. Signed by the lead. */
const personSearchBytes = ({ q, lead, t, licence }) => lines(DOMAINS.personSearch, ([q, lead, t]).concat(licenceLine(licence)));
/** The directory administrator's search (core.mjs person/search, the gate's directory arm): the query, the lead, t, the provider, both
 *  tokens' hashes and the seed when sent. Signed by the Studio key. */
const personSearchAdminBytes = ({ q, lead, t, provider, tokenHash, accessHash, seed }) => lines(DOMAINS.personSearchAdmin,
  [q, lead, t, provider, tokenHash, accessHash].concat(seedLine(seed)));
/** The owner moving members of team `team` to the team leader `to` (each a pseudonym on the licence, 64 hex), onto that leader's team
 *  `target` or "-" for one their Studio makes: the team, the leader, the target, the number of members, each member's pseudonym in the
 *  order sent, the Studio key that signs, t. With the directory administrator's tokens (teamMoveAdmin), then the provider, the ID token's
 *  hash, the access token's hash and the seed where the ID token is a first sign-in's. Signed by that key. The owner's or a
 *  co-administrator's names its licence last (licenceLine). */
const teamMoveBytes = ({ team, to, target, persons, lead, t, licence }) => lines(DOMAINS.teamMove, [team, to, target || "-", persons.length].concat(persons, [lead, t], licenceLine(licence)));
const teamMoveAdminBytes = ({ team, to, target, persons, lead, t, provider, tokenHash, accessHash, seed }) => lines(DOMAINS.teamMoveAdmin,
  [team, to, target || "-", persons.length].concat(persons, [lead, t, provider, tokenHash, accessHash], seedLine(seed)));
/** Change team leader: every member of team `team` to the team leader `to`, onto `target` or "-", and the team ended: the team, the leader,
 *  the target, the key, t; the administrator's form then the provider, both tokens' hashes and the seed. Signed by that key. */
const teamLeaderBytes = ({ team, to, target, lead, t, licence }) => lines(DOMAINS.teamLeader, ([team, to, target || "-", lead, t]).concat(licenceLine(licence)));
const teamLeaderAdminBytes = ({ team, to, target, lead, t, provider, tokenHash, accessHash, seed }) => lines(DOMAINS.teamLeaderAdmin,
  [team, to, target || "-", lead, t, provider, tokenHash, accessHash].concat(seedLine(seed)));
/* Change team leader to someone made a team leader by the same act (team/leader with `make`), the same fields under a line of its own. */
const teamLeaderMakeBytes = ({ team, to, target, lead, t, licence }) => lines(DOMAINS.teamLeaderMake, ([team, to, target || "-", lead, t]).concat(licenceLine(licence)));
/* A lapsed change of team leader dismissed (team/dismiss): the team, the key, t; with the directory administrator's tokens, then the provider,
   both tokens' hashes and the seed. Either names its licence last. */
const teamDismissBytes = ({ team, lead, t, licence }) => lines(DOMAINS.teamDismiss, ([team, lead, t]).concat(licenceLine(licence)));
const teamDismissAdminBytes = ({ team, lead, t, provider, tokenHash, accessHash, seed, licence }) => lines(DOMAINS.teamDismissAdmin,
  [team, lead, t, provider, tokenHash, accessHash].concat(seedLine(seed), licenceLine(licence)));
/** People added to team `team`, moved from it `into` another, taken off it, or such an order withdrawn (team/people; `act` "add", "move", "off" or
 *  "withdraw"): the act, the team, the team moved into or "-", how many persons then each one's pseudonym in the order sent (none for every order
 *  that waits on the team), the key, t; the administrator's form then the provider, both tokens' hashes and the seed. The licence is named last. */
const teamPeopleLines = ({ act, team, into, persons, lead, t }) => [act, team, into || "-", (persons || []).length].concat(persons || [], [lead, t]);
const teamPeopleBytes = o => lines(DOMAINS.teamPeople, teamPeopleLines(o).concat(licenceLine(o.licence)));
const teamPeopleAdminBytes = o => lines(DOMAINS.teamPeopleAdmin, teamPeopleLines(o).concat([o.provider, o.tokenHash, o.accessHash], seedLine(o.seed), licenceLine(o.licence)));
/** A team leader's Studio saying which people orders it completed (people/done): how many, then each order's id, "done" or "not", and the reason or
 *  "-"; the lead, t, and the licence named last. Signed by the lead. */
const peopleDoneBytes = ({ orders, lead, t, licence }) => lines(DOMAINS.peopleDone, [orders.length].concat(...orders.map(o => [o.order, o.did, o.why || "-"]),
  [lead, t], licenceLine(licence)));
/** A team leader's Studio naming its own team `team` as the one a move order (its id, 32 hex) brings members to: the order, the team, the
 *  lead, t. Signed by the lead. */
const moveTeamBytes = ({ order, team, lead, t, licence }) => lines(DOMAINS.moveTeam, ([order, team, lead, t]).concat(licenceLine(licence)));
/** A team leader's Studio saying it has taken in the catalog a desk handed up for move order `order` (32 hex): the order, the lead, t.
 *  Signed by the lead. */
const moveTakenBytes = ({ order, lead, t }) => lines(DOMAINS.moveTaken, [order, lead, t]);
/** A Studio asking how move order `order` (32 hex) of its own person stands: the order, the key, t. Signed by that key. */
const moveStateBytes = ({ order, lead, t }) => lines(DOMAINS.moveState, [order, lead, t]);
/** The offers of catalogs the asker's key made or was made, and, naming the licence, an administrator's of all of it (catalog/offers): the lead, t. An
 *  offer by its author (catalog/offer): the catalog's id and name, the team, the author's box; by an administrator, an offer already made and the team.
 *  The team leader's answer (catalog/answer), "accept" or "decline". A stop (catalog/stop) of one offer, or with `all` of every one of its catalog. */
const catalogOffersBytes = ({ lead, t, licence }) => lines(DOMAINS.catalogOffers, [lead, t].concat(licenceLine(licence)));
const catalogOfferBytes = ({ catalog, name, team, box, lead, t }) => lines(DOMAINS.catalogOffer, [catalog, name, team, box, lead, t]);
const catalogOfferAlsoBytes = ({ offer, team, lead, t, licence }) => lines(DOMAINS.catalogOfferAlso, [offer, team, lead, t].concat(licenceLine(licence)));
const catalogAnswerBytes = ({ offer, say, lead, t }) => lines(DOMAINS.catalogAnswer, [offer, say, lead, t]);
const catalogStopBytes = ({ offer, lead, t }) => lines(DOMAINS.catalogStop, [offer, lead, t]);
const catalogStopAllBytes = ({ offer, lead, t, licence }) => lines(DOMAINS.catalogStopAll, [offer, lead, t].concat(licenceLine(licence)));
/** A team leader ending their own team `team`: the team, the lead, t. Signed by the lead. */
const teamEndBytes = ({ team, lead, t }) => lines(DOMAINS.teamEnd, [team, lead, t]);
/** A team leader reading the teams recorded under them: the lead, t. Signed by the lead. */
const teamMineBytes = ({ lead, t }) => lines(DOMAINS.teamMine, [lead, t]);
/** A team leader taking up their own team `team` into the team `target` this computer made: the team, the target, the lead, t, and where the
 *  press confirmed that another computer of theirs leads it, "over:" and that computer's handle. Signed by the lead. */
const teamTakeBytes = ({ team, target, lead, t, over }) => lines(DOMAINS.teamTake, [team, target, lead, t].concat(over === undefined ? [] : ["over:" + over]));
/** A team leader giving the service their team's key, for the computers of the people listed (team/key): the lead, the team, its key's epoch, the list's
 *  version rev, the key, t, then "people" and how many, each person's pseudonym, and "removed" and how many, each key of a computer taken off the
 *  team, both lists in order; then, where the request gives the team's name, "name:" and it, empty for none given (core.mjs teamNameOk: no newline).
 *  Signed by the lead, and by its computer's own key over the same bytes. */
const teamKeyBytes = ({ lead, team, epoch, rev, key, t, people, removed, name }) => lines(DOMAINS.teamKey, [lead, team, epoch, rev, key, t, "people:" + people.length]
  .concat(people.slice().sort(), ["removed:" + removed.length], removed.slice().sort(), name === undefined ? [] : ["name:" + name])); /* plant:team-name-bytes */
/** A seat certificate's signed bytes: its format, the licence's public reference, the desk key, the person's per-licence
 *  pseudonym, the person's code, issued and until (ms), and the key id that signs, then the line "desk-only" where the
 *  certificate says deskOnly: true (a desk-only licence's), and nothing where it does not, so every other is as before.
 *  Signed by the service's delegated key; a
 *  lead's Studio checks it under the delegation (src/desk-seat.mjs restates these bytes, held equal by tests/desk-seats.mjs). */
/* `pooled`, only ever true, marks a pooled desk's certificate for the relay's grace (relay/core.cjs POOLED_GRACE_MS): the line "pooled"
   after the key id, before any "desk-only"; `lead`, only ever true, marks a lead seat's certificate (core.mjs certificateFor),
   which the relay asks wherever it asks a lead's, the line "lead" last; without any the bytes are as before.
   THE MARKS ARE CLOSED. A FIELD ADDED AFTER THEM is signed only in the tail: each field outside the ten and the three marks, as its name,
   "=" and its value's canonical JSON (keys sorted, no spaces), one a line in name order, so a certificate with none has the bytes it
   always had, and Studio, the desks and the relay, which sign and check the same tail, take a field they do not know and ignore it.
   The trap: a field that RESTRICTS what the holder may do must never be ignored by an older build, so it is also named in the
   certificate's `must` (a list of field names, itself a further field), and every build refuses a certificate whose `must` names a
   field it does not understand. A field that only adds or informs needs no `must`.
   A CERTIFICATE PAST SEAT_CERT_MAX has no bytes (null): its canonical form (keys sorted, no spaces) is measured without walking past
   that many bytes, as the relay's canonBytesWithin measures it, so a value nested past the stack is never walked; every checker
   refuses such a certificate before reading any field, and none the service issues comes near it. */
const SEAT_CERT_MAX = 4096;
const seatCertWithin = v => {
  let left = SEAT_CERT_MAX;
  const spend = n => (left -= n) >= 0;
  const text = s => s.length + 2 <= left && spend(enc.encode(JSON.stringify(s)).length);
  const walk = x => {
    if (typeof x === "string") return text(x);
    if (x === null || typeof x !== "object") return spend(String(JSON.stringify(x)).length);
    const list = Array.isArray(x), parts = list ? x : Object.keys(x).filter(k => x[k] !== undefined);
    if (!spend(parts.length ? parts.length * (list ? 1 : 2) + 1 : 2)) return false;
    return list ? parts.every(walk) : parts.every(k => text(k) && walk(x[k]));
  };
  return !!v && typeof v === "object" && !Array.isArray(v) && walk(v);
};
const SEAT_CERT_FIELDS = ["kind", "format", "licence", "desk", "person", "mark", "issued", "until", "via", "sig", "pooled", "deskOnly", "lead"];
const canonJson = v => (v === null || typeof v !== "object" ? JSON.stringify(v) : Array.isArray(v) ? "[" + v.map(canonJson).join(",") + "]"
  : "{" + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ":" + canonJson(v[k])).join(",") + "}");
const seatCertBytes = c => (seatCertWithin(c) || null) && lines(DOMAINS.seatCert, [c.format, c.licence, c.desk, c.person, c.mark, c.issued, c.until, c.sig && c.sig.keyId] /* plant:seat-cert-size */
  .concat(c.pooled === true ? ["pooled"] : []) /* plant:seat-cert-pooled */
  .concat(c.deskOnly === true ? ["desk-only"] : []) /* plant:seat-cert-desk-only */
  .concat(c.lead === true ? ["lead"] : []) /* plant:seat-cert-lead */
  .concat(Object.keys(c).filter(k => SEAT_CERT_FIELDS.indexOf(k) < 0).sort().map(k => k + "=" + canonJson(c[k])))); /* plant:seat-cert-more */
/** The doors handed beside a seat certificate, signed by the key that signed it (decision 35): the certificate's signature value,
 *  so they belong to that certificate alone, the number of doors, then each door's team id, relay team id, relay address, lead key
 *  id, lead key and box, one a line, in the order handed. The desk restates these bytes (the engine's shell/main.js
 *  signinDoorsSigned), held equal by tests/licence-service.mjs s104. */
const seatDoorsBytes = ({ certificate, doors }) => lines(DOMAINS.seatDoors, [certificate.sig.value, doors.length]
  .concat(doors.flatMap(d => [d.team, d.rt, d.url, d.keyId, d.lead, d.box])));
/** An ID token's hash as the sign-in bytes carry it: plain SHA-256 of the token's own characters, as lower-case hex. */
const tokenHash = idToken => sha256Hex(String(idToken));
/* AN ORGANISATION a licence admits, as kept: a provider's id and the organisation's own value (Microsoft's tenant id,
   Google's hd domain, lower case), under the line HASH_LINES.org, plain SHA-256 so that the admin script that attaches an
   invoice's seats finds it without the Worker's HASH_KEY (core.mjs, ORGANISATIONS). */
const orgHash = (provider, value) => hashLine(HASH_LINES.org, String(provider) + "\n" + String(value).toLowerCase());
/** A lead freeing a seat at once (board 980, the join; decision 14): the person as the service named them to this lead (the per-licence
 *  pseudonym) or their seat's code, the lead, t. Signed by the lead. */
const seatFreeBytes = ({ person, lead, t, licence }) => lines(DOMAINS.seatFree, ([person, lead, t]).concat(licenceLine(licence)));
/** The owner naming who stays when the seats in force fall below the people seated (the ruling): how many persons, then each person in
 *  the order named (the per-licence pseudonym the lists give), the lead, t. The order is the choice's order, oldest first, so the
 *  same names in another order are other bytes. An empty list is a count of 0 and no person line, which clears the choice. Signed
 *  by the lead. Studio's client (piece c) signs these bytes and no others. */
const seatStayBytes = ({ persons, lead, t, licence }) => lines(DOMAINS.seatStay, ([persons.length].concat(persons, [lead, t])).concat(licenceLine(licence)));
/** A quiet renewal of a lead seat (board 980, stage H; decision 15): the provider's id, the refreshed ID token's
 *  SHA-256, the lead, t. Signed by the Studio key already bound to that seat, since a refreshed token carries no nonce. */
const signinRenewBytes = ({ provider, tokenHash, lead, t, platform }) => lines(DOMAINS.signinRenew, [provider, tokenHash, lead, t].concat(platformLine(platform)));
/** A person asking to be erased (section 13; decision 50): the provider's id, the fresh ID token's SHA-256, the key
 *  that asks (a desk's or a Studio's public half, whose signinNonce the token carries), t. Signed by that key. */
const personEraseBytes = ({ provider, tokenHash, key, t }) => lines(DOMAINS.personErase, [provider, tokenHash, key, t]);
/** A signed-in desk asking for its person's store grant (section 14.12): the desk's public half, the store's relay team id, the store's
 *  lead key S's public half, t; then "company" where the desk's policy makes it the company's store, and "replace" where this desk made
 *  the store because the folder held none, so it replaces the person's others. Signed by the desk. */
const storeGrantBytes = ({ desk, rt, lead, t, company, replace }) => lines(DOMAINS.storeGrant, [desk, rt, lead, t]
  .concat(company === true ? ["company"] : [], replace === true ? ["replace"] : []));
/** A signed-in desk ending its person's store everywhere: the desk's public half, the store's relay team id, t. Signed by the desk. */
const storeEndBytes = ({ desk, rt, t }) => lines(DOMAINS.storeEnd, [desk, rt, t]);
/** A seated team leader's Studio asking its person's store grant: the Studio's signing key bound to them (lead), the Studio's own key at the
 *  store (desk), the store's relay team id, the store's lead key S's public half (store), t; then "company" and "replace" as storeGrantBytes
 *  has them, and "lead" for the team leader's own copy. Signed by the signing key. */
const storeStudioBytes = ({ lead, desk, rt, store, t, company, replace, kind }) => lines(DOMAINS.storeStudio, [lead, desk, rt, store, t]
  .concat(company === true ? ["company"] : [], replace === true ? ["replace"] : [], kind === "lead" ? ["lead"] : []));
/** The keys of a person's copy kept with their account (store/keys): who asks ("desk" or "studio"), the asking key (the desk's, or the Studio's
 *  signing key), the kind of copy, the act, t; then the keys given ("keys:" and k, s, the relay team id and the relay address) and the row's
 *  version the act rests on ("base:" and it). Signed by the asking key, and for a Studio by its computer's own key over the same bytes. */
const storeKeysBytes = ({ from, key, kind, act, t, keys, base }) => lines(DOMAINS.storeKeys, [from, key, kind, act, t]
  .concat(keys === undefined ? [] : ["keys:" + keys.k, keys.s, keys.rt, keys.url], base === undefined ? [] : ["base:" + base]));
/* THE ONE ACT (part S2). A team absent is the line "-", which no team id (t- and 16 hex) is. */
/** A signed-in person asking a lead: the asking key's kind ("desk" or "studio"), the key, the licence's public reference, the lead as the
 *  sign-in answer named them (the per-licence pseudonym), the team or "-", t. Signed by the asking key. */
const askBytes = ({ kind, key, licence, lead, team, t }) => lines(DOMAINS.ask, [kind, key, licence, lead, team || "-", t]);
/** The asker taking their open ask back: the kind, the key, t. Signed by the asking key. */
const askBackBytes = ({ kind, key, t }) => lines(DOMAINS.askBack, [kind, key, t]);
/** A lead refusing an ask: the ask's id, the lead, t. Signed by the lead's key. */
const askRefuseBytes = ({ ask, lead, t, licence }) => lines(DOMAINS.askRefuse, ([ask, lead, t]).concat(licenceLine(licence)));
/** A lead inviting an address, and withdrawing it: the address as sent, the team or "-" (invite only), the lead, t. An address holds no
 *  newline (core.mjs addressOf). Signed by the lead's key. */
/* `person`, where the lead picked someone from the colleague search, is that person's pseudonym on the licence (core.mjs invite). `list` marks an
   invitation made as one of a pasted list: a line "list" before the licence line, and `lang`, the email's language, a line "lang:xx" after it; without them nothing is added. */
const inviteBytes = ({ address, team, lead, t, person, licence, list, lang }) => lines(DOMAINS.invite, (person === undefined ? [address, team || "-", lead, t] : [address, team || "-", person, lead, t])
  .concat(list === true ? ["list"] : [], lang === undefined ? [] : ["lang:" + lang], licenceLine(licence)));
const inviteWithdrawBytes = ({ address, lead, t, licence }) => lines(DOMAINS.inviteWithdraw, ([address, lead, t]).concat(licenceLine(licence)));
/** A team leader's Studio declining an invitation to its own person (invite/decline): the licence by its public reference, the inviting leader by the
 *  pseudonym the notice gave, the team or "-", when it ends, the lead, t. Signed by the lead. */
const inviteDeclineBytes = ({ licence, from, team, until, lead, t }) => lines(DOMAINS.inviteDecline, [licence, from, team || "-", until, lead, t]);
/** A lead withdrawing an invitation by the handle invite and person/list answered (32 hex), the lead, t. Signed by the lead's key. */
const inviteWithdrawHandleBytes = ({ invite, lead, t, licence }) => lines(DOMAINS.inviteWithdrawHandle, ([invite, lead, t]).concat(licenceLine(licence)));
/** A lead accepting an ask (person/admit by an ask, its own line, so a code's bytes stay as they were): the ask's id, the team or "-", the
 *  lead, t. Signed by the lead's key. */
const personAdmitAskBytes = ({ ask, team, lead, t, licence }) => lines(DOMAINS.personAdmitAsk, ([ask, team || "-", lead, t]).concat(licenceLine(licence)));
/** A lead admitting a person to its licence by the pseudonym on it that person/list or seat/list gave (64 hex), never a code (board 1017):
 *  its own line, so the code's and the ask's bytes stay as they were; the person, the lead, t. Signed by the lead's key. */
const personAdmitPersonBytes = ({ person, lead, t, licence }) => lines(DOMAINS.personAdmitPerson, ([person, lead, t]).concat(licenceLine(licence)));
/** A signed-in person's Studio listing the Studio keys bound to them (keys/list): the lead, t. Signed by the lead. */
const keysListBytes = ({ lead, t }) => lines(DOMAINS.keysList, [lead, t]);
/** A Studio ending one of its person's keys (keys/end): the key, its own public half for this one (Sign out) or the handle keys/list gave
 *  for another, or "others" for all the person's others at once, the lead, t; for another by its handle, then the provider's id and the fresh
 *  ID token's SHA-256, and the seed its nonce was made from, "seed:" and its hex, last; for "others", "desks" last where
 *  the person's desks are signed out too. Signed by the lead. */
const keysEndBytes = ({ key, lead, t, provider, tokenHash, seed, desks }) => lines(DOMAINS.keysEnd, [key, lead, t]
  .concat(provider === undefined ? [] : [provider, tokenHash], seedLine(seed), desks === true ? ["desks"] : []));
/** The owner of a licence asking for its lead seats by their codes (stage H): the lead, t. Signed by the lead. */
/* `page` only where the list is asked a page at a time (core.mjs seatPage): "" for the first, then the cursor the last page gave. */
const seatListBytes = ({ lead, t, page, licence }) => lines(DOMAINS.seatList, (page === undefined ? [lead, t] : [lead, page, t]).concat(licenceLine(licence)));
/** The owner of an ordinary licence asking for its teams, each with its team leader and members (team/list): the lead, t. Signed by the lead. */
const teamListBytes = ({ lead, t, licence }) => lines(DOMAINS.teamList, ([lead, t]).concat(licenceLine(licence)));
/** An owner or co-administrator adding a co-administrator (coadmin/add): the person's pseudonym on the licence (64 hex, as seat/list gives
 *  it), or under a line of its own an address as typed; the lead, t. Removing one (coadmin/remove): the pseudonym, or under a line of
 *  its own the handle seat/list gave a pending one; the lead, t. Each signed by the asker's key. */
const coadminAddBytes = ({ person, lead, t, licence }) => lines(DOMAINS.coadminAdd, ([person, lead, t]).concat(licenceLine(licence)));
const coadminAddAddressBytes = ({ address, lead, t, licence }) => lines(DOMAINS.coadminAddAddress, ([address, lead, t]).concat(licenceLine(licence)));
const coadminRemoveBytes = ({ person, lead, t, licence }) => lines(DOMAINS.coadminRemove, ([person, lead, t]).concat(licenceLine(licence)));
const coadminRemoveHandleBytes = ({ coadmin, lead, t, licence }) => lines(DOMAINS.coadminRemoveHandle, ([coadmin, lead, t]).concat(licenceLine(licence)));
/** The owner transferring ownership to a co-administrator (owner/transfer): the co-administrator's pseudonym on the licence, the lead
 *  and t. Signed by the owner's key. */
const ownerTransferBytes = ({ to, lead, t, licence }) => lines(DOMAINS.ownerTransfer, ([to, lead, t]).concat(licenceLine(licence)));
/* The owner cancelling the open transfer (owner/transfer/cancel), naming whom the transfer shown is to, so a transfer replaced since is not
   the one cancelled; and dismissing a lapse by its handle (lapse/dismiss).
   With no `to`, the bytes a Studio signed before it named the transfer, which the service still takes. */
const ownerTransferCancelBytes = ({ to, lead, t, licence }) => lines(DOMAINS.ownerTransferCancel, (to === undefined ? [lead, t] : [to, lead, t]).concat(licenceLine(licence)));
const lapseDismissBytes = ({ lapse, lead, t, licence }) => lines(DOMAINS.lapseDismiss, ([lapse, lead, t]).concat(licenceLine(licence)));
/* The owner's or an administrator's seat/list narrowed to the people whose name or address begins with q. */
const seatListFindBytes = ({ q, lead, t, licence }) => lines(DOMAINS.seatListFind, ([q, lead, t]).concat(licenceLine(licence)));
/* The owner or a co-administrator removing a person from the licence, by the pseudonym seat/list gives. */
const personRemoveBytes = ({ person, lead, t, licence }) => lines(DOMAINS.personRemove, ([person, lead, t]).concat(licenceLine(licence)));
/* An administrator reading the organisation (org/teams, org/people): the lead, the page ("" for the first, then the cursor the last page
   gave) and t. */
const orgTeamsBytes = ({ lead, page, t, licence }) => lines(DOMAINS.orgTeams, ([lead, page, t]).concat(licenceLine(licence)));
const orgPeopleBytes = ({ lead, page, t, licence }) => lines(DOMAINS.orgPeople, ([lead, page, t]).concat(licenceLine(licence)));
/* The owner or a co-administrator releasing or removing several people (seat/free, person/remove with `persons`): their number, each
   pseudonym in the order sent, the lead and t. */
const seatFreeManyBytes = ({ persons, lead, t, licence }) => lines(DOMAINS.seatFreeMany, [persons.length].concat(persons, [lead, t], licenceLine(licence)));
const personRemoveManyBytes = ({ persons, lead, t, licence }) => lines(DOMAINS.personRemoveMany, [persons.length].concat(persons, [lead, t], licenceLine(licence)));
/* A co-administrator taking the ownership of a licence whose owner was erased (owner/take): the lead and t. */
const ownerTakeBytes = ({ lead, t, licence }) => lines(DOMAINS.ownerTake, ([lead, t]).concat(licenceLine(licence)));
/* A co-administrator asking for the ownership of a licence whose owner does not sign in (owner/request): the language of the
   email to the owner, the lead and t. */
const ownerRequestBytes = ({ lang, lead, t, licence }) => lines(DOMAINS.ownerRequest, ([lang, lead, t]).concat(licenceLine(licence)));
/** The vendor asking for an organisation as admits keeps it, keyed (stage H): the provider's id, the organisation's own value
 *  in lower case, t. Signed by a root key, so nobody else can ask the service to hash a guess. */
const adminOrgBytes = ({ provider, org, t }) => lines(DOMAINS.adminOrg, [provider, String(org).toLowerCase(), t]);
/** The vendor asking for an address as an invitation or a naming keeps it, keyed (scripts/erase-person.mjs, for a person who can no longer
 *  sign in): the address as given, t. Signed by a root key, as admin/org is, so nobody else can have a guess hashed. */
const adminAddressBytes = ({ address, t }) => lines(DOMAINS.adminAddress, [address, t]);
/** The vendor walking the rows sealed under KEEP_KEYS (scripts/keep-keys.mjs): where the last call stopped, empty at the start, and t. Signed by a root key. */
const adminKeepBytes = ({ after, t }) => lines(DOMAINS.adminKeep, [after, t]);
/** A person's own picture sent, or taken off (core.mjs person/picture): "desk" or "studio", the SHA-256 of the picture's bytes or "-" for
 *  none, the key that signs, t. Signed by that key. */
const personPictureBytes = ({ from, hash, key, at, t }) => lines(DOMAINS.personPicture, [from, hash, key, at, t]);
/** The pictures of people a list shows (core.mjs person/pictures): the list ("team" or "org"), the pseudonyms comma-joined, the lead, t.
 *  Signed by the lead. */
const personPicturesBytes = ({ view, people, lead, t, licence }) => lines(DOMAINS.personPictures, ([view, people.join(","), lead, t]).concat(licenceLine(licence)));
/* A PERSON'S PICTURE AS IT TRAVELS AND IS KEPT: a JPEG, PICTURE_SIDE square, at most PICTURE_BYTES, judged by its markers alone and never
   decoded. Refused: another size, a second frame, bytes after the end, and any segment a decoder has no need of: every APPn but one 16-byte
   JFIF, and a comment. */
const PICTURE_SIDE = 96, PICTURE_BYTES = 8192;
/* APP0 of sixteen bytes naming JFIF, which has room for no thumbnail; the segment at `at`, ending at `end`. */
const jfifAt = (b, at, end) => b[at + 1] === 0xe0 && end - at === 18 && b[at + 4] === 0x4a && b[at + 5] === 0x46 && b[at + 6] === 0x49 && b[at + 7] === 0x46 && b[at + 8] === 0;
/* What a sender makes of an encoder's JPEG before it hashes it: SOI, one JFIF APP0 if there is one, the tables, the frame, the scans and
   EOI, every other segment dropped and nothing kept after the end. Null for what is no whole JPEG. Nothing is decoded or encoded. */
function pictureNormalise(b) {
  if (!(b instanceof Uint8Array) || b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  const kept = [b.subarray(0, 2)];
  let at = 2, scan = false, jfif = false;
  while (at + 1 < b.length) {
    const m = b[at + 1];
    if (b[at] !== 0xff || m === 0x00 || (m >= 0xd0 && m <= 0xd7)) { /* a scan's own bytes */
      if (!scan) return null;
      let end = at + (b[at] === 0xff ? 2 : 1);
      while (end < b.length && b[end] !== 0xff) end++;
      kept.push(b.subarray(at, end));
      at = end;
      continue;
    }
    if (m === 0xff) { at++; continue; }
    if (m === 0xd9) {
      kept.push(b.subarray(at, at + 2));
      const out = new Uint8Array(kept.reduce((n, x) => n + x.length, 0));
      kept.reduce((n, x) => (out.set(x, n), n + x.length), 0);
      return out;
    }
    const end = at + 2 + ((b[at + 2] << 8) | b[at + 3]);
    if (!(end >= at + 4) || end > b.length) return null;
    const first = !jfif && jfifAt(b, at, end);
    if (first || [0xc0, 0xc1, 0xc2, 0xc4, 0xda, 0xdb, 0xdd].includes(m)) kept.push(b.subarray(at, end)); /* plant:picture-normalised */
    jfif = jfif || first;
    scan = scan || m === 0xda;
    at = end;
  }
  return null;
}
function pictureShape(b) {
  if (!(b instanceof Uint8Array) || b.length < 4 || b.length > PICTURE_BYTES || b[0] !== 0xff || b[1] !== 0xd8) return false; /* plant:picture-bytes */
  let at = 2, frame = false, scan = false, jfif = false;
  while (at + 1 < b.length) {
    if (b[at] !== 0xff) { if (!scan) return false; at++; continue; }
    const m = b[at + 1];
    if (m === 0xd9) return frame && scan && at + 2 === b.length; /* plant:picture-end */
    if (m === 0xff) { at++; continue; }
    if (scan && (m === 0x00 || (m >= 0xd0 && m <= 0xd7))) { at += 2; continue; }
    const len = (b[at + 2] << 8) | b[at + 3];
    if (!(len >= 2) || at + 2 + len > b.length) return false;
    if (m === 0xc0 || m === 0xc1 || m === 0xc2) {
      if (frame || len < 8 || ((b[at + 5] << 8) | b[at + 6]) !== PICTURE_SIDE || ((b[at + 7] << 8) | b[at + 8]) !== PICTURE_SIDE) return false; /* plant:picture-side */
      frame = true;
    } else if (m === 0xda) { if (!frame) return false; scan = true; }
    else if (m === 0xe0 && !jfif && jfifAt(b, at, at + 2 + len)) jfif = true; /* plant:picture-jfif */
    else if (![0xdb, 0xc4, 0xdd].includes(m)) return false; /* plant:picture-segments */
    at += 2 + len;
  }
  return false;
}

/* THE SIGN-IN'S NONCE, BOUND TO THE KEY THAT SIGNS (board 980, the join): the SHA-256, as lower-case hex, of a line naming it,
   the lead's public half and a fresh random seed of 64 lower-case hex. Studio sends the nonce in the provider's authorization
   request and the seed beside the ID token; the service recomputes it from the signed lead, so a token captured for one Studio
   key is no token for another (the open gap of stage 1's report). Nothing in it is secret. A desk's sign-in makes its nonce the
   same way of its own public key and seed, which signin/desk recomputes from the desk key that signed. */
const signinNonce = (lead, seed) => hashLine(HASH_LINES.nonce, String(lead) + "\n" + String(seed));

export { DOMAINS, HASH_LINES, CROCKFORD, checkBytes, personPictureBytes, personPicturesBytes, pictureShape, pictureNormalise, PICTURE_SIDE, PICTURE_BYTES,
  grantFetchBytes, signinBytes, seatDeskBytes, signinDeskBytes, signoutDeskBytes, teamLeaveBytes, personListBytes, personSearchBytes, personSearchAdminBytes, personAdmitBytes, personWithdrawBytes, personWithdrawAdminBytes, doorSetBytes, leadMakeBytes, leadStopBytes, licenceSetBytes, statsPeopleBytes, inviteDomainsBytes, licenceAdminBytes, signinManagedBytes, signinDeskManagedBytes, signinRenewManagedBytes, licenceAdminManagedBytes, signinDeskPooledBytes, signinDeskManagedPooledBytes, personEraseBytes, storeGrantBytes, storeEndBytes, storeStudioBytes, storeKeysBytes, teamKeyBytes, askBytes, askBackBytes, askRefuseBytes, inviteBytes, inviteWithdrawBytes, inviteWithdrawHandleBytes, inviteDeclineBytes, personAdmitAskBytes, personAdmitPersonBytes, leadKeyId, seatCertBytes, seatDoorsBytes, seatFreeBytes, seatStayBytes, signinRenewBytes, keysListBytes, keysEndBytes, seatListBytes, adminOrgBytes, adminAddressBytes, adminKeepBytes, signinNonce, tokenHash, orgHash,
  teamMoveBytes, teamMoveAdminBytes, teamLeaderBytes, teamLeaderAdminBytes, teamLeaderMakeBytes, teamDismissBytes, teamDismissAdminBytes, teamPeopleBytes, teamPeopleAdminBytes, peopleDoneBytes, moveTeamBytes, moveTakenBytes, moveStateBytes, teamListBytes, catalogOffersBytes, catalogOfferBytes, catalogOfferAlsoBytes, catalogAnswerBytes, catalogStopBytes, catalogStopAllBytes, teamEndBytes, teamMineBytes, teamTakeBytes,
  coadminAddBytes, coadminAddAddressBytes, coadminRemoveBytes, coadminRemoveHandleBytes, ownerTransferBytes, ownerTransferCancelBytes, lapseDismissBytes, seatListFindBytes, personRemoveBytes, ownerTakeBytes, ownerRequestBytes, orgTeamsBytes, orgPeopleBytes, seatFreeManyBytes, personRemoveManyBytes,
  licenceLine, sha256Hex, hashLine, toHex };
