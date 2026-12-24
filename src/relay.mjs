/* THE RELAY, ON THE LEAD'S SIDE (board 900, relay slice 1, step 5).
 *
 *     import { RELAY_URL, relayId, agreeFrom, leadOpened, leadChannel, relaySpace, devicesOf, headOf, relayRunner }
 *       from "./src/relay.mjs";
 *
 * THE MIRROR IS THE TEAM FOLDER. A team on the relay keeps its folder at <user data>/relay/<relay team id>/
 * (src/team-store.mjs keepRelay), and the same channel layer the desk runs, the pinned engine's shell/relay/channel.cjs,
 * keeps it in step with the relay while Studio runs: what Studio writes in its own place there goes out sealed under the
 * team key and signed by the lead's key, and what the desks write in their own places comes in judged by the signed team
 * file alone. Every reader and writer above it works on the mirror as on any folder, so nothing above the layer knows the relay.
 *
 * WHAT THE LEAD ALONE DOES, beside the layer, each a call the lead's key signs over the relay's own bytes (relay/core.cjs):
 * making the team's space; enrolling the roster's desks, the list replacing the last, so a desk taken off is withdrawn by
 * being left out; dropping a refused request at the standing door. And the head: the shape a desk accepts, {v, team, epoch, rev, editions, t, sig}, each led catalog's newest published edition in
 * editions, signed over the head prefix, written every five minutes while Studio runs and whenever an edition at the root
 * moves, which a desk shows by its age and never blocks on (ruled 2026-10-16 19:47). Nothing private is in any of these:
 * ids, public keys, hashes and numbers.
 *
 * THE AGREEMENT IS THE LEAD BOX'S (F1; the test architect's condition 4): `agree` is the X25519 of the very
 * box whose public half every team file Studio signs names as lead.box (src/sign.mjs ensureLeadBox, src/team.mjs
 * writeTeam), opened from the key file at each call, so after a move each remaining desk opens its own line in the new team
 * file. A box of any other key makes lines no desk opens, and nothing says so.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import * as Engine from "./engine.mjs";
import * as Store from "./team-store.mjs";
import { editsAgain, heldTeam, relayOf, withAnswers, withAuthors, withChannel, withoutDesk, writeTeam } from "./team.mjs";
import { readKeyFile, unlockKey, openLeadBox, keyIdFor, signatureHolds } from "./sign.mjs";
import { RING_FILE, ringPath } from "./ring.mjs";
import { writeWhole, refusedRead, readOwn, readSound } from "./whole-write.cjs";
import { readWithin, TEAM_READ_MAX } from "./share-read.cjs";
import { readJson } from "./plain-json.mjs";
import { relayKnown } from "./relay-known.mjs";
import { catalogFiles } from "./kept-apart.mjs";
import * as Authored from "./authored.mjs";
import * as Answers from "./authored-answers.mjs";
import { carriedOn } from "./authored-carried.mjs";
import * as Passed from "./authored-passed.mjs";
import { passedUnread } from "./passed-store.mjs";
import { createRequire } from "node:module";

/* The address is decided once, in src/wire.cjs, by the same installed-copy test and the same shape as the licence
 * origin. A team file names it without the shape's trailing slash, which is the form this constant has always had;
 * the channel strips a trailing slash before it calls, and the door's prefix keeps the slash. */
const require = createRequire(import.meta.url);
const { RELAY_ORIGIN, RELAY_TEST } = require("./wire.cjs");
const RELAY_URL = RELAY_ORIGIN.replace(/\/$/, "");
/* WHERE A NEW TEAM IS MADE: staging's relay in a test service build (src/wire.cjs RELAY_TEST), the relay
   anywhere else. Only a team made here or moved here from a folder takes it; a team already held keeps the address its record
   names, and a record naming none was made before records named one, on the relay, so RELAY_URL stays the fallback. */
const NEW_TEAMS_URL = (RELAY_TEST || RELAY_ORIGIN).replace(/\/$/, ""); /* plant:rts-new-teams */
const GRANT_FILE = "relay-grant.json";
const HEAD_NAME = "etiuda-head.json";
const HEAD_MS = 5 * 60 * 1000;
const RT_RE = /^[0-9a-f]{32}$/;
const DESK_KEY = /^k-[0-9a-f]{16}$/;
const X25519_SPKI = Buffer.from("302a300506032b656e032100", "hex");
const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");
const base = (url) => String(url || "").replace(/\/+$/, "");
/* Whether this build reaches the relay a team's record names: the relay, or staging's in a test service build (src/wire.cjs), the
   address read as new URL writes it. Any other is a team this build does not reach (the runner's sync, below), which it calls nothing
   for: a team a Test Service build made on staging's relay, held again by an ordinary build. */
function relayReached(url) {
  let at = "";
  try { at = new URL(base(url) + "/").href; } catch { return false; }
  return at === RELAY_ORIGIN || (!!RELAY_TEST && at === RELAY_TEST);
}
/* A door's address as the licence service judges it (service/licence/core.mjs doorRelayOk): the string itself, one trailing slash
   taken off, against the relay this build reaches, nothing resolved; the service refuses a whole set for one address it does not
   hold, so a record that only resolves to the relay (a dot segment, the default port) is never sent. The judgement is
   src/relay-known.mjs relayKnown. */
function doorRelayExact(url) {
  return relayKnown(url); /* plant:rts-door-exact */
}

/** A new relay team id: 16 random bytes, 32 lower-case hex characters, never the team's own id. */
function relayId() { return crypto.randomBytes(16).toString("hex"); }

/** The agreement of the lead's box (src/sign.mjs openLeadBox: {public, secretKey}) with another box given as 64 hex: 32
 *  bytes, or null. */
function agreeFrom(box) {
  return (peer) => {
    if (!box || !box.secretKey || !/^[0-9a-f]{64}$/.test(String(peer))) return null;
    try {
      return crypto.diffieHellman({ privateKey: box.secretKey,
        publicKey: crypto.createPublicKey({ key: Buffer.concat([X25519_SPKI, Buffer.from(String(peer), "hex")]), format: "der", type: "spki" }) });
    } catch { return null; }
  };
}

/** The lead's signing key in `keyFile` opened by `secret`, with the box it keeps: {open, box}, or null where it does not
 *  open. The box is the one whose public half writeTeam names as lead.box; none is made here. */
function leadOpened(keyFile, secret) {
  if (!secret) return null;
  let read = null;
  try { read = readKeyFile(keyFile); } catch { return null; }
  if (!read) return null;
  try { const open = unlockKey(read, secret); return { open, box: openLeadBox(read, open) }; } catch { return null; }
}

/* ---- the lead's signed calls --------------------------------------------------------------------------------------- */

const signHex = (open, bytes) => crypto.sign(null, bytes, open.privateKey).toString("hex");

async function post(request, url, json, headers) {
  const h = Object.assign({ "content-type": "application/json" }, headers || {});
  const res = await request("POST", url, h, Buffer.from(JSON.stringify(json), "utf8"));
  let body = null;
  try { body = JSON.parse(Buffer.from(res && res.bytes ? res.bytes : []).toString("utf8")); } catch { body = null; }
  return { status: res ? res.status : 0, json: body };
}
/* A call that sends no body, read the same way as `post`'s answer. */
async function get(request, url, headers) {
  const res = await request("GET", url, Object.assign({}, headers || {}));
  let body = null;
  try { body = JSON.parse(Buffer.from(res && res.bytes ? res.bytes : []).toString("utf8")); } catch { body = null; }
  return { status: res ? res.status : 0, json: body };
}
/* A server not yet changed answers in sentences that name the relay. Said by the refusal's reason code, so the page and the log
   never show the word; a sentence that does not name it is shown as it arrives, and one that does, for a code not here, is
   replaced by the answer's status. The wire, the codes and what is compared are untouched. */
const SERVER_SAID = Object.freeze({
  "no-hello": "The connection to Etiuda's servers was not accepted. Studio will try again.",
  "blob-size": "That file is larger than the server accepts.",
  "recipient-full": "That desk already has as many items waiting as the server holds.",
  "team-size": "The team has reached the space the server keeps.",
  "team-count": "This signing key already holds as many teams as the server allows.",
  "rate": "That many uploads in a minute is more than the server accepts.",
  "missing": "The server has no such file.",
  "bad-grant": "The licence could not be confirmed, so this was not done.",
  "team-lapsed": "This team's licence is waiting for its renewal, so that was not done.",
  "revoked": "The licence could not be confirmed. Sign in again.",
  "seat-lapsed": "This computer's seat could not be confirmed. Sign in again.",
  "fault": "The server could not answer that.",
  "unavailable": "The server could not answer that.",
});
function saidOf(said, reason, status) {
  if (typeof said !== "string") return "The server answered " + status + ".";
  if (!/relay|przeka[zź]ni/i.test(said)) return said;
  return Object.prototype.hasOwnProperty.call(SERVER_SAID, reason) ? SERVER_SAID[reason] : "The server answered " + status + ".";
}
function refusedOf(r) {
  const j = r && r.json;
  const reason = j && typeof j.error === "string" ? j.error : "status-" + (r ? r.status : 0);
  const out = { ok: false, reason, said: saidOf(j ? j.said : null, reason, r ? r.status : 0) };
  /* The desks a withdrawn refusal names, for the line that says which could not be taken off. */
  if (j && Array.isArray(j.desks)) out.desks = j.desks.filter((x) => typeof x === "string" && /^[A-Za-z0-9-]{1,64}$/.test(x)).slice(0, 16);
  return out;
}
/* THE LEAD'S CERTIFICATE ON EACH CALL THAT CHANGES THE TEAM. A relay refuses a lead's devices, invites, door and lead calls on a team that
   holds a licence unless they carry a current certificate for the lead's key of that licence, so each carries the one the caller holds
   (`o.seat`, a function or the certificate), and none where it holds none. A refusal for it is final: nothing changes until the seat does.
   The grant and the create carry it too, so a lead its licence freed and took back again posts them. */
const LEAD_SEAT_SAID = "Nothing was changed: this account no longer leads a team on this licence, or its seat has ended. Sign in again to renew it. If the seat was withdrawn, ask the licence owner.";
/* The same refusal where this Studio's person administers a managed licence without the Team leader
   role (`o.leadRole` answering false): the administrator holds the owner's powers there, and leading stays with that role. */
const LEAD_ROLE_SAID = "Nothing was changed: leading a team needs the Team leader role, assigned in the organisation's Entra by its IT department. Once it is assigned, sign in again under Account.";
/* The words for a refusal for the seat: the role's where the caller says its person holds none, the seat's otherwise. */
function seatSaidOf(o) {
  let roleless = false;
  roleless = !!o && typeof o.leadRole === "function" && o.leadRole() === false; /* plant:lead-role-said */
  return roleless ? LEAD_ROLE_SAID : LEAD_SEAT_SAID;
}
function leadSeatOf(o) {
  const c = o && typeof o.seat === "function" ? o.seat() : o ? o.seat : null;
  return c && typeof c === "object" && !Array.isArray(c) ? c : null;
}
function withLeadSeat(o, body) {
  const seat = leadSeatOf(o);
  return seat ? Object.assign(body, { seat }) : body; /* plant:lead-seat-sent */
}
/* refusedOf, with the seat's refusal said in Studio's words. */
function leadRefusedOf(r, o) {
  const out = refusedOf(r);
  if (out.reason === "seat-lapsed") out.said = seatSaidOf(o); /* plant:lead-seat-said */
  return out;
}
/* THE STANDING DOOR: the licence references a desk's seat certificate may name to ask to join with no invitation,
   posted while the lead is signed in (`d.doorRefs()`, its own licence's) and closed by an empty list once it is not. A Studio that
   never posted one posts nothing while it has none to post, so one that never signed in sends nothing new. The door taken is kept
   with the key that posted it, since a handover clears it at the relay. A refusal is said where the sync's are and asked again at
   the next sync; it stops nothing else, and one for the seat asks a renewal as a sync's does. `d` is the runner's. */
async function keepDoor(d, t, call) {
  const C = Engine.relayRules().core;
  const want = typeof d.doorRefs === "function" ? [].concat(d.doorRefs() || []) : [];
  const refs = Array.from(new Set(want.map(String).filter((r) => /^[0-9a-f]{32}$/.test(r)))).sort().slice(0, C.DOOR_REFS_MAX);
  const now = call.open.public + ":" + refs.join(",");
  const was = typeof t.door === "string" ? t.door : "";
  if (now === was) return;
  if (!refs.length && !/:[0-9a-f]/.test(was)) return; /* plant:a4-door-never */
  const r = await postDoor(call, refs); /* plant:a4-door-post */
  if (r.ok) Store.markRelay(d.teamsFile, t.team, { door: now });
  else seatAskedAgain(d, t.team, r); /* plant:door-seat-asked */
}

/* Whether a sync's answer for `team` is said: every refusal but the seat's, which is said once, until a sync of the team goes through or
   answers another refusal. `seen` keeps the last answer said for each team. */
function sayRefusal(seen, team, r) {
  if (!r || r.ok) { seen.delete(team); return false; }
  const was = seen.get(team);
  seen.set(team, r.reason); /* plant:seat-said-kept */
  if (r.reason !== "seat-lapsed") return true;
  let once = true;
  once = was !== "seat-lapsed"; /* plant:seat-said-once */
  return once;
}
/* A sync's answer refused for the lead's certificate marks the team refused, as a session's refusal does, and asks a renewal, so a Studio
   back from a long time offline takes its new certificate and the next sync goes on with no other act. True where it asked. */
function seatAskedAgain(d, team, r) {
  let lapsed = false;
  lapsed = !!r && r.reason === "seat-lapsed"; /* plant:lead-seat-renew */
  if (!lapsed) return false;
  if (typeof d.onSeat === "function") d.onSeat(team, "refused");
  if (typeof d.seatRenew === "function") Promise.resolve(d.seatRenew()).catch(() => {});
  return true;
}

/* ---- THE GRANT (board 935, slice G3) ---------------------------------------------------------------------------------------
 * The relay makes a team only under a grant: a document the vendor's root key signed over this lead's public key, with the dates
 * it holds for and whether the licence is paid (tools/sign.mjs grant makes one). Studio keeps it in relay-grant.json in the folder
 * its signing key sits in, and judges it with the pinned relay's own grantOk before any request is made, so a lead without one
 * sends nothing and is told so at the place it chooses the relay (shell/main.js studio:team-new). Only a leg names other roots
 * than the pinned constant, through `roots`; production code passes none. Each refusal is the copywriter's. */
const GRANT_SAID = {
  nokey: "This Studio cannot sign yet. Sign in again to restore signing.",
  none: "This Studio has no licence. Sign in under Account to use a licence or start a trial.",
  ended: "The licence ended on {DATE}.",
  lead: "The licence names a different signing key from this Studio's, as happens when the key is made again after the licence was issued.",
  future: "This computer's clock reads a time before the licence begins; once the clock is right, the licence holds.",
  other: "The licence is damaged, or was not issued by Etiuda.",
};

/** Where the grant sits: beside the signing key file, in the folder STUDIO_SIGNING_KEY names for a gate or Studio's settings folder. */
function grantFileOf(keyFile) { return path.join(path.dirname(path.resolve(String(keyFile || ""))), GRANT_FILE); }

/** The grant Studio holds beside `keyFile`, as the document it is, or null where there is no file or it does not read as one. With
 *  `strict`, for a caller that admits by it, a file the system will not let be read throws instead. */
function readGrant(keyFile, strict) {
  try { return readJson(grantFileOf(keyFile), { plain: true }); } catch (e) { if (strict && refusedRead(e)) throw e; return null; }
}

/** Null where `grant` holds for the lead whose public half is `leadPub` at `now` (ms), by the pinned relay's own grantOk; else the
 *  refusal a caller returns without sending anything: {ok: false, reason: "grant", why, said, ...vars}, `why` the pinned core's own word
 *  for it ("ended", "lead", "signature" and so on, "none" for no grant, "nokey" for no key). `roots` is for legs only. */
function grantRefusal(grant, leadPub, now, roots, revoked) {
  const C = Engine.relayRules().core;
  const bad = (why) => {
    const said = GRANT_SAID[why] || GRANT_SAID.other; /* plant:n1-case */
    const out = { ok: false, reason: "grant", why, said };
    if (why === "ended" && grant && grant.until != null) {
      out.vars = { DATE: new Date(grant.until).toISOString().slice(0, 10) };
    }
    return out;
  };
  if (leadPub === null || leadPub === undefined) return bad("nokey");
  if (grant === null || grant === undefined) return bad("none");
  if (!/^[0-9a-f]{64}$/.test(String(leadPub)) || !Number.isSafeInteger(now)) return bad("setup");
  const list = Array.isArray(revoked) ? revoked : (revoked && Array.isArray(revoked.keys) ? revoked.keys : []);
  const signer = grantKeyOf(grant);
  if (signer && list.indexOf(signer) >= 0) return { ok: false, reason: "revoked", why: "revoked", said: REVOKED_SAID }; /* plant:g3-revoked-list */
  if (C.grantOk(grant, String(leadPub), now, roots)) return null; /* plant:g3-ok */
  return bad(C.grantWhy(grant, String(leadPub), now, roots));
}

/** The team's space made on the relay by the lead's signed request: `o` {url, rt, open, request, t, grant, roots}. {ok} or a
 *  refusal. The request carries `o.grant` and is signed over its hash (the pinned create2Bytes); with no grant, or one that has
 *  ended, names another key or does not verify, nothing is sent and the refusal is {ok: false, reason: "grant"}. The same lead
 *  asking again is answered as made. */
async function relaySpace(o) {
  const C = Engine.relayRules().core;
  if (!RT_RE.test(String(o.rt))) throw new Error("a team's id on the server is 32 lower-case hex characters");
  const no = grantRefusal(o.grant, o.open.public, o.t, o.roots, o.revokedKeys || o.revoked); /* plant:g3-judge */
  if (no) return no;
  const r = await post(o.request, base(o.url) + "/teams", withLeadSeat(o, { rt: o.rt, lead: { keyId: o.open.keyId, pub: o.open.public }, t: o.t, grant: o.grant,
    sig: signHex(o.open, C.create2Bytes(o.rt, o.open.keyId, o.t, o.grant)) })); /* plant:g3-create2 */
  return r.status === 200 ? { ok: true } : refusedOf(r);
}

/* ---- THE LAPSE (board 935, G2 on Studio's side) ----------------------------------------------------------------------------
 * The relay keeps the end of the latest grant it was given and stands the team where those ends put it (relay/core.cjs lapseOf): a
 * paid team works 30 days past its grant's end and reads only to 90, a trial's stops at its end and is swept 30 days on. It hears
 * of a later grant only by the grant route, POST /t/<relay team id>/grant {grant}, and answers it with where the team then stands.
 * So whenever Studio holds a grant that ends later than the relay was last given or told (the quiet check kept one, a purchase
 * activated one), the runner's next sync posts it, before any other call the team owes, and keeps the answer's lapse. A refusal
 * changes nothing and is said as the relay's other refusals are; the grant is posted again at the next sync.
 *
 * WHERE THE TEAM STANDS is the relay's word, told to the lead alone: on the grant route's answer, on a session's and on since's
 * etiuda-lapse header (the lead channel hears the last two, below). Between tellings it is read from the told instants by the
 * pinned lapseOf itself, over the row those instants come from, so a team told working whose grant has since ended reads as
 * working past its end, then read-only, without the relay having to say so again. Nothing here removes anything from the mirror. */
const LAPSE_STATES = ["working", "read-only", "lapsed", "gone"];

/** A lapse as the relay tells it, {state, until, readOnly, swept}, read field by field, or null where it is not one. */
function lapseRead(l) {
  if (!l || typeof l !== "object" || Array.isArray(l) || LAPSE_STATES.indexOf(l.state) < 0) return null;
  const at = (v) => (v === null || Number.isSafeInteger(v));
  if (!at(l.until) || !at(l.readOnly) || !at(l.swept)) return null;
  return { state: l.state, until: l.until, readOnly: l.readOnly, swept: l.swept };
}
/** The lapse in a since answer's etiuda-lapse header (base64url of JSON), or null. */
function lapseOfHeader(v) {
  if (typeof v !== "string" || v.length > 1024 || !/^[A-Za-z0-9_-]+$/.test(v)) return null;
  try { return lapseRead(JSON.parse(Buffer.from(v, "base64url").toString("utf8"))); } catch { return null; }
}

/** Whether `grant` is owed to the relay for the kept relay team `t` (relayTeams' row): it ends later than the grant the relay last
 *  took by the step (movesOn), or as late and paid where that one was not, or as late from the same key, issued later and moving what the relay acts on,
 *  or later by the step than the end the relay last told; and for a team whose last grant was never kept, as one made before this was kept, it
 *  is owed once. A grant that ends no later, signed by another key, is not owed here, since the relay refuses a grant that does not
 *  move its team on from a key other than the one in force (its renew). A signer the relay has answered revoked is posted by that
 *  path, not by this. */
/* A grant moves the relay on only by GRANT_STEP_MS or more, so the hourly quiet check posts about twice a day; where what the relay holds
   ends within the step (grant.issued being the service's now), any later end is posted. */
const GRANT_STEP_MS = 12 * 60 * 60 * 1000;
const movesOn = (from, grant) => grant.until > from && (grant.until - from >= GRANT_STEP_MS || !Number.isSafeInteger(grant.issued)
  || from - grant.issued <= GRANT_STEP_MS); /* plant:g2s-grant-step */
function owesGrant(t, grant) {
  if (!grant || typeof grant !== "object" || !Number.isSafeInteger(grant.until)) return false;
  /* A grant the relay refused as another lead's (a key made again) waits until the held grant names another key. */
  if (t && t.refusedLead && grant.lead === t.refusedLead) return false; /* plant:g2s-lead-hold */
  const g = t && t.granted, l = t && t.lapse;
  if (!g) return true; /* plant:g2s-unknown */
  if (movesOn(g.until, grant)) return true; /* plant:g2s-later */
  if (grant.until === g.until && grant.paid === true && g.paid !== true) return true;
  /* The same end from the key the relay last took, issued later, where its freed list, seats or licence moved (a desk freed on a
     trial); a record kept before the issue was kept is owed once, and that post records it. A row saved before its grantKey was
     kept ("") holds no key to compare, so the incoming grant's own key stands in: at worst one post of a same-end grant from
     another key, which the relay refuses. */
  const lastKey = t.grantKey ? String(t.grantKey) : grantKeyOf(grant);
  if (grant.until === g.until && grantKeyOf(grant) === lastKey && Number.isSafeInteger(grant.issued)
    && (g.issued == null || (grant.issued > g.issued && Store.grantNews(grant) !== g.news))) return true; /* plant:g2s-reissued */
  return !!l && Number.isSafeInteger(l.until) && movesOn(l.until, grant); /* plant:g2s-told */
}

/* The relay renews a team only for the key it was made with. A key made again holds a licence, and a grant, for itself alone; the
   team on the relay stays with the old key, so this is what the refusal of its grant says, the Licence cover's sentence beside it. */
const OTHER_LEAD_SAID = "This team cannot be renewed from this Studio. Start a new team and invite its team members again.";
/* The relay's "trial-over-paid": this Studio holds a trial's grant, the team a paid licence whose last grant has not run out (a refund, a
   cancellation, a lead seat lost and a trial of its own given). The service stops another account's sign-in before it, so it is the same
   account here. The copywriter's words (ui/lang.js). */
const LICENCE_HELD_SAID = "The team keeps working on its paid licence until the paid time it already holds runs out, within 45 days.";

/* A team whose space, swept, another key made first: the relay refuses its own lead's create. The copywriter's words (ui/lang.js). */
/* The relay's answers to a lead's own create that mean another key holds the team's id; every other refusal is tried again.
   swept-other-lead is the swept id kept for its own lead. not-enrolled is a live team row under another lead. */
const TAKEN_REASONS = ["not-enrolled", "swept-other-lead"]; /* plant:rr-swept-other */
const TAKEN_SAID = "This team is no longer on Etiuda's service. If you ended it on another computer, end it here too. Otherwise, start a new team and invite its members again.";
/* A first create refused because another key holds the id: the copywriter's words (ui/lang.js). */
const TAKEN_SAID_FIRST = "This team could not be set up. Start a new team and invite its team members.";
/* The copywriter's words */
const FIRST_UNREAD_SAID = "This team was made on another computer. Sign in again to work with it here, or select Start a new team here on the Team page and invite its team members again.";
/* One lead key holds at most 25 live teams. The relay answers the create with this reason, and the press says so. */
const TEAM_COUNT_SAID = "This team was not made: this Studio already leads 25 teams, the most allowed. A place opens when an ended team's copy is deleted, or write to us through etiuda.dev.";
/* The relay refused a grant, or a hello or a session standing on one, because its service key is on the root's revoked list.
   Two sentences (ui/lang.js): REVOKED_SAID while a new licence is being fetched, REVOKED_NONE once that fetch has finished
   without a grant the relay accepts. The cover follows the row. */
const REVOKED_SAID = "The team's licence is being renewed. This normally takes minutes, at most an hour. Until then nothing new reaches the team, and Studio cannot publish.";
const REVOKED_NONE = "The team's licence could not be renewed yet. Studio retries each time it opens. Until then nothing new reaches the team, and Studio cannot publish.";
const REVOKED_HOUR_MS = 60 * 60 * 1000;
const REVOKED_RETRY_MS = 5 * 60 * 1000;

/* The team file in a mirror, unread past the desk's cap. Absent or larger than that cap is thrown. */
function teamFileText(folder) {
  return readWithin(path.join(path.resolve(String(folder || "")), Engine.teamRules().V2_TEAM_FILE), TEAM_READ_MAX).toString("utf8");
}
/* The team that file holds, or null where there is none that reads and names a relay. */
function teamInMirror(folder) {
  let text = null;
  try { text = teamFileText(folder); } catch { return null; }
  const t = Engine.teamRules().v2TeamRead(String(text).replace(/^\uFEFF/, "")).team;
  return relayOf(t) ? t : null;
}

/** The public half of the lead the team file in the mirror names, or "" where there is none that reads. */
function mirrorLead(folder) {
  const t = teamInMirror(folder), pub = t && t.lead ? String(t.lead.public || "") : "";
  return /^[0-9a-f]{64}$/.test(pub) ? pub : "";
}

/** How often the team file in the mirror was handed on, 0 where there is none that reads. */
function mirrorSteps(folder) {
  const t = teamInMirror(folder);
  return t && Array.isArray(t.handover) ? t.handover.length : 0;
}

/** The grant `o.grant` posted to the team's grant route: `o` {url, rt, request, grant}. {ok: true, lapse} with the answer's lapse (null
 *  where it held none), or the relay's refusal. The body is the grant alone, which names the lead and nothing else. */
async function renewGrant(o) {
  const r = await post(o.request, base(o.url) + "/t/" + o.rt + "/grant", withLeadSeat(o, { grant: o.grant })); /* plant:g2s-route */
  if (r.status !== 200) return refusedOf(r);
  return { ok: true, lapse: lapseRead(r.json && r.json.lapse) };
}

/* Copywriter's words for relay refusals at the handover step, 2026-10-29. */
const HANDOVER_GONE_SAID = "The team's licence has ended and Etiuda's servers no longer keep the team, so it was not handed over and nothing changed. To go on with the new key, sign in with an account that holds a licence, from the Menu, under Settings, then Account, and start a new team here on the Team page.";
const HANDOVER_NOGRANT_SAID = "The handover did not complete, as no licence was issued for it. Sign in again under Account, then try again.";
const HANDOVER_COUNT_SAID = "The new signing key already leads 25 teams, the most it may, so this team was not handed over and stays as it was, under the old key. A place opens when a team's copy is deleted from Etiuda's servers after its licence ends, or write to us through etiuda.dev.";
const HANDOVER_CATCHALL_SAID = "The handover did not complete. Try again shortly.";
/* The copywriter's words: placeholder for the handover line with no backup-restore wording. */
const HANDOVER_OLD_KEY_SAID = "The team's handover is not complete. Its last step needs the computer that led the team before.";

/* A handover parked after the relay has taken the lead still needs the old signing key to sign the team file.
   The record names that need, and the Desks screen is given one line. Anything earlier is left alone. */
function handoverNeedsOldKey(ho) {
  if (!ho || ho.step !== "(iii)") return null;
  return {
    handover: Object.assign({}, ho, { needs: "the old signing key, to sign the team file" }),
    said: HANDOVER_OLD_KEY_SAID,
  };
}

/** Moves the relay's lead for team `o.rt` to the new signing key `o.newPub`: `o` {url, rt, request, oldOpen, newKeyId, newPub, t, grant}.
 *  Signed by the old lead's key over leadBytes. {ok: true, lead, lapse} on success, or a refusal with the copywriter's exact words. */
async function handoverLead(o) {
  const C = Engine.relayRules().core;
  if (!RT_RE.test(String(o.rt))) throw new Error("a team's id on the server is 32 lower-case hex characters");
  const bytes = C.leadBytes(o.rt, String(o.newKeyId), String(o.newPub), o.t);
  const sig = signHex(o.oldOpen, bytes); /* plant:relay-lead-move */
  let r = null;
  try {
    r = await post(o.request, base(o.url) + "/t/" + o.rt + "/lead", withLeadSeat(o, {
      to: { keyId: String(o.newKeyId), pub: String(o.newPub) },
      t: o.t,
      sig,
      grant: o.grant
    }));
  } catch {
    return { ok: false, reason: "status-0", said: HANDOVER_CATCHALL_SAID, status: 0 };
  }
  if (r.status === 200 && r.json && r.json.ok === true) {
    return { ok: true, lead: r.json.lead, lapse: lapseRead(r.json.lapse) };
  }
  const err = (r.json && typeof r.json.error === "string") ? r.json.error : "";
  let said = HANDOVER_CATCHALL_SAID;
  if (err === "not-enrolled") said = HANDOVER_GONE_SAID;
  else if (err === "bad-grant" || err === "revoked") said = HANDOVER_NOGRANT_SAID;
  else if (err === "team-count") said = HANDOVER_COUNT_SAID;
  else if (err === "seat-lapsed") said = seatSaidOf(o); /* plant:handover-seat-said */
  return { ok: false, reason: err || ("status-" + (r ? r.status : 0)), said, status: r ? r.status : 0 };
}
function isDefiniteRefusal(res) {
  if (!res || res.status === 0) return false;
  const r = String(res.reason || "");
  return r === "team-count" || r === "bad-grant" || r === "revoked" || r === "not-enrolled" || r === "nonce-stale" || r === "seat-lapsed"; /* plant:handover-seat-final */
}
/** The service key that signed `grant`, or "" where the root signed it. A root is never the revoked service key. */
function grantKeyOf(grant) {
  const pub = grant && grant.via && grant.via.key ? grant.via.key.pub : "";
  return /^[0-9a-f]{64}$/.test(String(pub || "")) ? String(pub) : "";
}

/** Where a team stands at `now` by the lapse the relay last told (`lapse`, as relayTeams keeps it): null where none was told or the
 *  team works inside its grant; else {step, until, readOnly, swept}, `step` one of "grace" (working past the grant's end), "read-only",
 *  "lapsed" and "gone", and each instant in ms or null. The told instants are read back into the row they come from (the latest
 *  grant's end, and the latest paid end where the read-only time says there is one) and stood there by the pinned lapseOf. */
function lapseStep(lapse, now) {
  const l = lapse && typeof lapse === "object" ? lapse : null;
  if (!l || LAPSE_STATES.indexOf(l.state) < 0) return null;
  const C = Engine.relayRules().core;
  let state = l.state;
  if (Number.isSafeInteger(l.until) && Number.isSafeInteger(l.swept)) {
    const p = Number.isSafeInteger(l.readOnly) ? l.swept - C.READ_AFTER_MS : null;
    const row = p === null ? { until: l.until, paid: false } : p >= l.until ? { until: l.until, paid: true } : { until: l.until, paid: false, paidUntil: p };
    state = C.lapseOf(row, now).state; /* plant:g2s-step */
  }
  if (state === "working" && !(Number.isSafeInteger(l.until) && now >= l.until)) return null; /* plant:g2s-inside */
  return { step: state === "working" ? "grace" : state, until: l.until, readOnly: l.readOnly, swept: l.swept };
}

/** Whether a team (a row of relayTeams) is gone from the relay for good, and why where this Studio knows: null, or {first, why}, `first` true
 *  where its first create was refused, `why` "ended" where the licence service said so, "swept" where its sweep day had passed, else "". Gone
 *  is a place the relay refuses this key, or a team the relay knew and knows no more before its sweep day. */
function goneFromRelay(row, now) {
  const l = row && row.lapse;
  if (!row || !(row.taken || (!row.revoked && l && l.state === "ended"))) return null; /* plant:gone-ended */
  return { first: row.taken === true && row.takenFirst === true,
    why: row.serviceEnded ? "ended" : row.taken && l && Number.isSafeInteger(l.swept) && now >= l.swept ? "swept" : "" }; /* plant:gone-why */
}

/** The devices the relay is to enrol for a signed team file: each desk its roster names whose id is its key's branch id, by
 *  the layer's own rosterOf, as {id, pub, desk}, in id order. A desk the roster no longer names is left out, which withdraws
 *  it. */
function devicesOf(team) {
  const C = Engine.relayRules().channel;
  return C.rosterOf(team).map((d) => ({ id: d.keyId, pub: d.public, desk: d.deskId }))
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
/* `from` is the epoch and rev of the signed team file the list was read from (relay finding 1): signed with the list and sent
   beside it, so the relay, once it holds one, refuses a list read from an older file, or one naming none, as replay-rev. */
async function enrol(o, keys, rev, from) {
  const C = Engine.relayRules().core;
  const f = from && Number.isSafeInteger(from.epoch) && Number.isSafeInteger(from.rev) ? { epoch: from.epoch, rev: from.rev } : undefined; /* plant:df-from */
  const body = { keys, rev, t: o.t, sig: signHex(o.open, C.devicesBytes(o.rt, rev, o.t, keys, f)) }; /* plant:rs9-sent */
  if (f !== undefined) body.from = f;
  const r = await post(o.request, base(o.url) + "/t/" + o.rt + "/devices", withLeadSeat(o, body));
  return r.status === 200 ? { ok: true } : leadRefusedOf(r, o);
}
/* The bytes a lead signs for the door drop: the relay's invites route, its add and drop empty, `dropDoor` naming door requests. */
function invitesSignedBytes(rt, t, dropDoor) {
  const C = Engine.relayRules().core;
  return Buffer.from("etiuda-relay-invites\n" + rt + "\n" + t + "\n" + C.canon({ add: [], drop: [], dropDoor }), "utf8");
}
/* `dropDoor` names door requests to drop, which the relay takes only of a request it holds as a door's. */
async function invites(o, dropDoor) {
  const body = { add: [], drop: [], dropDoor, t: o.t, sig: signHex(o.open, invitesSignedBytes(o.rt, o.t, dropDoor)) };
  const r = await post(o.request, base(o.url) + "/t/" + o.rt + "/invites", withLeadSeat(o, body));
  if (r.status !== 200) return leadRefusedOf(r, o);
  const j = r.json && typeof r.json === "object" ? r.json : {};
  return { ok: true, dropped: Array.isArray(j.dropped) ? j.dropped.map(String) : [] };
}
/* The lead's door call: the licence references `refs` a certified desk may ask by, signed over the pinned doorBytes, an empty list
   closing the door. {ok: true}, or the relay's refusal. */
async function postDoor(o, refs) {
  const C = Engine.relayRules().core, list = [].concat(refs || []);
  const r = await post(o.request, base(o.url) + "/t/" + o.rt + "/door", withLeadSeat(o, { refs: list, t: o.t, sig: signHex(o.open, C.doorBytes(o.rt, o.t, list)) }));
  return r.status === 200 ? { ok: true } : leadRefusedOf(r, o);
}
/* The lead's list of who else writes a catalog of this team, each {by, over}: `over` the server's file its first revision replaces. {ok: true,
   authors, ended}, `ended` the permissions that are over there for good, or the relay's refusal. */
async function postAuthors(o, authors) {
  const C = Engine.relayRules().core;
  const r = await post(o.request, base(o.url) + "/t/" + o.rt + "/authors", withLeadSeat(o, { authors, t: o.t, sig: signHex(o.open, C.authorsBytes(o.rt, o.t, authors)) }));
  if (r.status !== 200) return leadRefusedOf(r, o);
  const j = r.json && typeof r.json === "object" ? r.json : {}, list = (v) => (Array.isArray(v) ? v : []);
  return { ok: true, authors: list(j.authors), ended: list(j.ended).map(String) };
}
/* What the leader passes on to the author of a catalog, or takes back, and how every item stands: {ok: true, passed}, or a refusal as the server's others.
   Each item is signed by itself too, so its author knows it from one the server made. An empty call only reads. */
async function postPassed(o, put, take) {
  const C = Engine.relayRules().core, named = put.map((x) => ({ id: x.id, offer: x.offer, sha: x.sha }));
  const body = { put: put.map((x) => ({ id: x.id, offer: x.offer, ct: x.ct, sig: signHex(o.open, C.passedItemBytes(o.rt, x.offer, x.id, x.sha)) })), take, t: o.t, sig: signHex(o.open, C.passedBytes(o.rt, o.t, named, take)) };
  const r = await post(o.request, base(o.url) + "/t/" + o.rt + "/passed", withLeadSeat(o, body));
  return r.status === 200 && r.json && Array.isArray(r.json.passed) ? { ok: true, passed: r.json.passed } : Object.assign(leadRefusedOf(r, o), { status: r.status });
}
/* What opens a session for the key `o.open` on the relay's challenge. On a team whose licence follows Entra it carries the lead's seat certificate;
   with none held, nothing is sent. */
function sessionBody(o, challenge) {
  const C = Engine.relayRules().core, key = o.open.keyId, seat = typeof o.seat === "function" ? o.seat() : null;
  return Object.assign(
    { challenge, key, pub: o.open.public, sig: signHex(o.open, C.helloBytes(o.rt, challenge, key)) }, seat ? { seat } : {}); /* plant:c1-states-seat */
}
/* The lead's own session, opened for this call and kept nowhere. The channel's session stays its own. */
async function leadSession(o) {
  try {
    const hello = await post(o.request, base(o.url) + "/t/" + o.rt + "/hello", {});
    const challenge = hello.status === 200 && hello.json && typeof hello.json.challenge === "string" ? hello.json.challenge : "";
    if (!/^[0-9a-f]{32}$/.test(challenge)) return "";
    const ses = await post(o.request, base(o.url) + "/t/" + o.rt + "/session", sessionBody(o, challenge));
    return ses.status === 200 && ses.json && typeof ses.json.session === "string" ? ses.json.session : "";
  } catch {
    return "";
  }
}

/* ---- the head ------------------------------------------------------------------------------------------------------- */

/* A short text the desk will show. The same bounds as the pinned channel's headTextOk: one bad entry refuses the head. */
function headTextOk(s, max) {
  return typeof s === "string" && s.length >= 1 && s.length <= max && !/[\u0000-\u001f\u007f]/.test(s);
}

/* The catalog inside one file at the mirror's root, or null. A sealed envelope opens with the key of the epoch it names. */
function catalogIn(folder, name, keys) {
  let doc = null;
  try { doc = JSON.parse(fs.readFileSync(path.join(folder, name), "utf8").replace(/^\uFEFF/, "")); } catch { return null; }
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) return null;
  const seal = Engine.sealRules();
  if (doc.kind === seal.SEALED_KIND) {
    const key = keys ? keys[doc.epoch] : null;
    if (!key) return null;
    let text = null;
    try { text = seal.openSealed(key, doc); } catch { text = null; }
    if (typeof text !== "string") return null;
    try { doc = JSON.parse(text); } catch { return null; }
    if (!doc || typeof doc !== "object" || Array.isArray(doc)) return null;
  }
  return doc;
}

/* Each catalog the team leads, its newest published edition at the mirror's root: the catalog id, the rev, the dated
   edition and that same date as the publish time. The catalog carries no clock beside the date the publish stamped, and
   the desk shows that date. An entry the desk would refuse is left out.

   ONLY THE TEAM'S LEAD KEY MOVES THE HEAD. The head is signed, and a
   desk on a team takes a catalog only where the lead key it pinned signed it (the pin's shell/main.js catalogLeadOk), so an edition
   is named only where its signature holds under `team.lead.public`. A plain file at the root, one sealed under the team key that
   every desk holds, or one another key signed, whatever rev and date it claims, moves nothing.
   A FILE THAT DOES NOT OPEN OR VERIFY TAKES NOTHING OFF IT EITHER. Such a file may be the edition of a catalog the head already
   names (sealed for an epoch this Studio does not hold, or put there by another hand), so for a catalog the team still lists the
   head this lead last signed is read beside the files (`o.leads`, the publics whose head is taken, the team's lead by default; a
   handover passes the old lead's too): where the files are in doubt for a catalog, one that verified naming its id, or any one
   that did not open as a catalog naming an id, the head keeps the better of the edition it named and the one found. With every
   file opening and verifying, a catalog with no edition at the root leaves the head as before. `o.unread`, an array where given,
   is handed the name of each file in doubt, for the caller to say. */
function editionsLed(folder, team, keys, o) {
  const opts = o || {};
  const led = new Set((Array.isArray(team.catalogs) ? team.catalogs : []).map(String));
  const idOk = Engine.relayRules().blob.isId;
  const lead = team && team.lead && /^[0-9a-f]{64}$/.test(String(team.lead.public || "")) ? String(team.lead.public) : "";
  const holds = (doc, pub) => { try { return !!pub && signatureHolds(doc, pub); } catch { return false; } };
  /* A catalog somebody else writes is signed by the author the lead's permission in the team file names for it. */
  const rt = team && team.channel ? String(team.channel.rt || "") : "", authors = Engine.relayRules().blob.authorsOf(team, rt);
  const authored = (doc) => authors.some((a) => a.catalog === doc.id && holds(doc, a.public)); /* plant:au-head */
  let names = [];
  try { names = catalogFiles(folder); } catch { names = []; } /* plant:ka-head */
  const best = new Map(), doubt = new Set();
  let blind = false;
  const unread = (name) => { if (Array.isArray(opts.unread)) opts.unread.push(name); };
  for (const name of names) {
    const cat = catalogIn(folder, name, keys);
    if (!cat || typeof cat.id !== "string" || !cat.id) { blind = true; unread(name); continue; } /* plant:m9-blind */
    const catalogId = cat.id;
    if (!led.has(catalogId) || !idOk(catalogId)) continue;
    if (!holds(cat, lead) && !authored(cat)) { doubt.add(catalogId); unread(name); continue; } /* plant:m9-lead-signed */
    const rev = cat.rev;
    if (!Number.isSafeInteger(rev) || rev < 0) continue;
    const edition = typeof cat.date === "string" ? cat.date : "";
    if (!headTextOk(edition, 80)) continue;
    const prev = best.get(catalogId);
    if (!prev || rev > prev.rev || (rev === prev.rev && edition > prev.edition)) /* plant:rs5-first */
      best.set(catalogId, { catalog: catalogId, rev, edition, published: edition });
  }
  if (blind || doubt.size) {
    for (const e of headNamed(folder, team, Array.isArray(opts.leads) ? opts.leads : [lead], undefined, true)) {
      if (!led.has(e.catalog) || !(blind || doubt.has(e.catalog))) continue;
      const found = best.get(e.catalog);
      if (!found || e.rev > found.rev || (e.rev === found.rev && e.edition > found.edition)) best.set(e.catalog, e); /* plant:m9-keep-named */
    }
  }
  return Array.from(best.values()).sort((a, b) => (a.catalog < b.catalog ? -1 : a.catalog > b.catalog ? 1 : 0));
}

/* The editions the head at `folder` names, where it is this team's and one of `leads` signed it, judged as the pinned desk judges a head
   (`text`, a head the channel holds back, is read in its place;
   channel.cjs headJudged: its signedBytes under HEAD_PREFIX, blob.cjs verifySigned, headEditions, which refuses the whole head for one
   entry out of shape); [] for no head, another team's, or a signature that does not hold. */
function headNamed(folder, team, leads, text, strict) {
  const C = Engine.relayRules().channel, B = Engine.relayRules().blob;
  let doc = null;
  /* `strict`, for a head about to be written: a held one throws rather than name nothing, and a damaged one is moved aside. */
  try {
    const at = path.join(folder, HEAD_NAME);
    const raw = typeof text === "string" ? text : strict ? readSound(at, "utf8", true) : readOwn(at, "utf8");
    doc = JSON.parse(String(raw).replace(/^\uFEFF/, ""));
  } catch (e) { if (strict && e && e.code) throw e; return []; }
  if (!doc || typeof doc !== "object" || Array.isArray(doc) || doc.v !== 1 || doc.team !== String(team.id) || !doc.sig || typeof doc.sig !== "object") return [];
  let bytes = null;
  try { bytes = C.signedBytes(doc); } catch { return []; }
  const signedBy = (pub) => { try { return /^[0-9a-f]{64}$/.test(String(pub || "")) && B.verifySigned(String(pub), C.HEAD_PREFIX, bytes, doc.sig.value) === true; } catch { return false; } };
  if (!leads.some(signedBy)) return []; /* plant:m9-named-signed */
  let list = null;
  try { list = C.headEditions(doc.editions); } catch { list = null; }
  return (list || []).filter((e) => headTextOk(e.edition, 80) && headTextOk(e.published, 80));
}

/* WHETHER THE HEAD SHOULD GO (board 962 stage 6, 3.1 step 3): the team leads no catalog with an edition at the root, and every .ec
   there opens under `keys` as a catalog naming its id, so the emptiness is known and not a key this Studio lacks or a file it cannot
   read. A head left standing then names catalogs the team no longer lists, which a desk's headView already ignores; one deleted where
   a file only failed to open would hide a catalog the team still leads, so that case keeps the head as it was. */
function headGone(folder, team, keys) {
  if (editionsLed(folder, team, keys).length) return false;
  let names = [];
  try { names = fs.readdirSync(folder).filter((n) => /\.ec$/i.test(n)); } catch { return false; }
  return names.every((n) => { const c = catalogIn(folder, n, keys); return !!c && typeof c.id === "string" && !!c.id; }); /* plant:head-gone-known */
}

/** The head the lead signs for `team` at `t`, the shape the pinned desk accepts: {v: 1, team, epoch, rev, editions, t,
 *  sig}. `editions` is each led catalog's newest published edition. Signed over the layer's head prefix and the canonical
 *  bytes the desk's headJudged checks. */
function headOf(open, team, t, editions) {
  const C = Engine.relayRules().channel;
  const doc = { v: 1, team: String(team.id), epoch: team.epoch, rev: team.rev, editions: editions, t: t,
    sig: { alg: "Ed25519", keyId: open.keyId } };
  doc.sig.value = signHex(open, Buffer.concat([Buffer.from(C.HEAD_PREFIX, "utf8"), C.signedBytes(doc)]));
  return doc;
}
/* What moves the head besides its five minutes: the editions at the mirror's root, by name and bytes. */
function rootStamp(folder) {
  let names = [];
  try { names = fs.readdirSync(folder).filter((n) => /\.ec$/i.test(n)).sort(); } catch { names = []; }
  return sha256(names.map((n) => { let b = ""; try { b = sha256(fs.readFileSync(path.join(folder, n))); } catch { b = "-"; } return n + "=" + b; }).join("\n"));
}

/* ---- the channel ---------------------------------------------------------------------------------------------------- */

/* One channel's calls while a catch-up before a move is in flight (board 911, F-omega1). The pinned channel does not say
   whether the catch-up inside a cycle finished, so the request handed to it is wrapped and the calls kept here. */
const catchNotes = new WeakMap();
/* The pinned channel's since page (channel.cjs SINCE_MAX). It is not exported, and that catch-up ends on a short page (since
   engine 7f52282d, on one that names nothing past where it was asked from: channel.cjs pageEnds). */
const SINCE_PAGE = 1000;

/** The headers a since page lists, by blob id. An item at `to:<desk id>` (the relay's addressed place, board 1013) is a desk's mail to
 *  another desk: no desk's file and no team blob, so it is passed over and never taken for either. An entry with no id is too. */
function listedMetas(list) {
  const out = new Map();
  if (!Array.isArray(list)) return out;
  for (const e of list) {
    if (!e || !e.meta || typeof e.meta.id !== "string") continue;
    if (typeof e.meta.place === "string" && e.meta.place.startsWith("to:")) continue; /* plant:rs-to-passed */
    out.set(e.meta.id, e.meta);
  }
  return out;
}

/* Whether `ct` under the header `m` carries its writer's own upload signature: `pub` must be the key the writer's id is made from
   (k- and the first 16 hex of its sha256), and the signature over the blob's header fields and ciphertext must hold under it. */
function signedBy(rt, m, ct) {
  const B = Engine.relayRules().blob;
  if (typeof m.pub !== "string" || !/^[0-9a-f]{64}$/.test(m.pub) || !DESK_KEY.test(String(m.writer))) return false;
  if ("k-" + sha256(Buffer.from(m.pub, "hex")).slice(0, 16) !== m.writer) return false;
  const aad = B.aadOf({ relayTeamId: rt, epoch: m.epoch, id: m.id, supersedes: m.supersedes == null ? null : m.supersedes,
    writerKeyId: m.writer, counter: m.counter });
  try { return !!aad && B.verifyUpload(m.pub, aad, Buffer.from(ct || []), m.sig) === true; } catch { return false; }
}
function servedMeta(res) {
  const h = res && typeof res.header === "function" ? res.header("etiuda-blob") : null;
  if (typeof h !== "string" || !h) return null;
  try { const m = JSON.parse(Buffer.from(h, "base64url").toString("utf8")); return m && typeof m === "object" ? m : null; } catch { return null; }
}

/** The channel layer over a led team's mirror, as the desk's shell makes its own: `o` {rt, url, mirror, team, lead {keyId,
 *  public}, open() the signing key opened or null, agree(box), keyFor(epoch), sealEpoch(), request, connect, say, onTeam, clock,
 *  watch, pollMs, onAsked(writer, {id, epoch, counter, door})}, `door` the id the relay served for a door request. `onAsked` is
 *  told each request a desk sent at the door that carries that desk's own signature (signedBy), and `onRoot(meta, bytes)` each file of the
 *  lead's own at the root, as the relay served it. Its record sits beside the mirror (<mirror>.json), so the floors survive a restart. */
function leadChannel(o) {
  const C = Engine.relayRules().channel;
  const note = { seen: [], on: false };
  const listed = new Map();
  const request = async (method, url, headers, body) => {
    let res = await o.request(method, url, headers, body);
    if (typeof o.onLapse === "function") heardLapse(o.onLapse, method, String(url), res);
    if (typeof o.onAsked === "function" && method === "GET" && res && res.status === 200) {
      const u = String(url);
      if (/\/since\/\d+$/.test(u)) {
        listed.clear();
        try {
          const list = JSON.parse(Buffer.from(res.bytes || []).toString("utf8"));
          for (const [id, m] of listedMetas(list)) listed.set(id, m);
        } catch { /* a list that does not read is the channel's to judge */ }
      } else if (/\/b\/[0-9a-f]{32}$/.test(u)) {
        const id = u.slice(-32), head = servedMeta(res);
        const m = head && head.id === id ? head : listed.get(id) || null;
        if (m && typeof o.onRoot === "function" && m.writer === o.lead.keyId && !m.place && m.del !== true) o.onRoot(m, res.bytes);
        if (m && typeof m.pub === "string" && m.writer !== o.lead.keyId && m.del !== true && signedBy(o.rt, m, res.bytes)) {
          /* A request a desk sent at the standing door (the relay serves the box its door hello signed beside it), its upload
             signature holding under the key its id is made from: kept as the request that desk last asked with, so only a
             withdrawal of that very request counts (withdrawnOff). */
          o.onAsked(String(m.writer), { id: String(m.id), epoch: m.epoch, counter: m.counter, door: m.door }); /* plant:rp-asked */
        }
      }
    }
    if (note.on) {
      const u = String(url);
      let json = null;
      if (method === "GET" && /\/since\/\d+$/.test(u)) {
        try { json = JSON.parse(Buffer.from(res && res.bytes ? res.bytes : []).toString("utf8")); } catch { json = null; }
      }
      note.seen.push({ method: method, url: u, status: res && typeof res.status === "number" ? res.status : 0, json: json, noTeam: helloNoTeam(method, u, res), why: refusedWhy(res) });
    }
    return res;
  };
  const ch = C.createChannel({ rt: o.rt, url: o.url, mirror: o.mirror, stateFile: o.mirror + ".json", write: writeWhole, /* plant:rs-floors */
    pin: () => ({ teamId: o.team, rt: o.rt, lead: { keyId: o.lead.keyId, public: o.lead.public } }),
    /* The lead's box, its public half: the pinned channel makes the key a request at the standing door is sealed under from it, so
       with none no door request opens. */
    me: () => { const k = o.open(); return k ? { keyId: k.keyId, public: k.public, privateKey: k.privateKey, place: "root", box: typeof o.box === "function" ? String(o.box() || "") : "" } : null; }, /* plant:a4-me-box */
    agree: o.agree, agreement: o.agreement, keyFor: o.keyFor, sealEpoch: o.sealEpoch, sealEdition: o.sealEdition,
    /* The pinned channel opens a request a desk sent at the door only where it is handed this list, which holds no key now. */
    inviteKeys: () => [],
    request, connect: o.connect, say: o.say, onTeam: o.onTeam, onHere: o.onHere, clock: o.clock, watch: o.watch, pollMs: o.pollMs, /* plant:rs-watch */
    seat: o.seat, seatRenew: o.seatRenew, onSeat: o.onSeat }); /* plant:c1-lead-seat */
  catchNotes.set(ch, note);
  return ch;
}

/* The relay's own reason where it refused a call, or "". */
function refusedWhy(res) {
  if (!res || res.status === 200) return "";
  try { return String(JSON.parse(Buffer.from(res.bytes || []).toString("utf8")).error || ""); } catch { return ""; }
}
/* Whether a call's answer is the relay knowing no team by that id: a hello refused not-enrolled, before any key is asked. */
const helloNoTeam = (method, url, res) => method === "POST" && /\/t\/[0-9a-f]{32}\/hello$/.test(url) && refusedWhy(res) === "not-enrolled";
/* The lapse a call's answer tells: a session's in its body, since's in its etiuda-lapse header. Anything else tells none. */
function heardLapse(to, method, url, res) {
  if (!res || res.status !== 200) return;
  let l = null;
  if (method === "POST" && /\/t\/[0-9a-f]{32}\/session$/.test(url)) {
    try { const j = JSON.parse(Buffer.from(res.bytes || []).toString("utf8")); l = lapseRead(j && j.lapse); } catch { l = null; }
  } else if (method === "GET" && /\/t\/[0-9a-f]{32}\/since\/\d+$/.test(url) && typeof res.header === "function") {
    l = lapseOfHeader(res.header("etiuda-lapse")); /* plant:g2s-since */
  }
  if (l) to(l);
}

/* ---- the runner: every team this Studio leads on the relay ----------------------------------------------------------- */

/** Whether the desk `id` is on the team file's roster at all. */
function onRoster(team, id) {
  return (team.roster || []).some((e) => e && e.desk && e.desk.id === id);
}


/** The epoch of the team file in `folder`, or null where that file is absent or will not read. The channel seals at this
 *  epoch, not at a key kept before the file moves. */
function mirrorEpoch(folder, teamsFile, team, lead) {
  const t = teamInMirror(folder), n = t && t.epoch;
  if (!Number.isInteger(n) || n < 1) return null;
  if (teamsFile && t && (!lead || (t.lead && t.lead.keyId === lead.keyId && t.lead.public === lead.public))) {
    Store.clearKeyPending(teamsFile, team || t.id, n); /* plant:rs920-stale */
  }
  return n;
}

/** Runs the relay for every team the teams file `d.teamsFile` keeps on it: `d` {teamsFile, vault, keyFile, secret() the
 *  signing key's secret now or "", request, connect, say, clock, watch, pollMs, roots, onLapse(team) told when the relay says something
 *  new of where a team stands, fetchGrant() the quiet check asked at once when a revoked key cannot be posted past,
 *  revokedKeys() the service keys the licence root has revoked, doorRefs() the licence references the standing door is open to, none
 *  where the lead is not signed in, serviceDoors(doors, closed) the set of this lead key's open doors handed to the licence service,
 *  answering {ok}}. `sync()` makes the lead's calls each team
 *  owes and starts, keeps or stops its channel; `stop()` stops them all. The space of a team is made under the grant held beside
 *  `keyFile` (relay-grant.json, above), judged under `roots` where a leg names them and under the vendor's root where none is named. */
function relayRunner(d) {
  const clock = typeof d.clock === "function" ? d.clock : Date.now;
  const tell = typeof d.say === "function" ? d.say : () => {};
  /* This team's own revoked line, until the next sync: the channel's "signed by a revoked key". A different 403, and any other
     team's line, is said. */
  const muted = new Set();
  const say = (line) => {
    const text = String(line);
    const who = (/^team ([^:]+): /.exec(text) || [])[1] || "";
    if (who && muted.has(who) && text.indexOf("signed by a revoked key") >= 0) return; /* plant:rr-hide-403 */
    tell(text);
  };
  const saidRevoked = new Set(), saidNone = new Set(), refusedSigner = new Set(), seatSaid = new Map();
  const revokedSince = new Map(), lastFetched = new Map();
  function clearRevokedTracking(team) {
    saidRevoked.delete(team);
    saidNone.delete(team);
    for (const k of revokedSince.keys()) if (k.startsWith(team + ":")) revokedSince.delete(k); /* plant:rr-clear-tracking */
    for (const k of lastFetched.keys()) if (k.startsWith(team + ":")) lastFetched.delete(k);
  }
  let recovering = false;
  const channels = new Map();
  const opened = () => leadOpened(d.keyFile, d.secret ? d.secret() : "");
  const keysOf = (team) => Store.teamKeysOf(d.teamsFile, d.vault)[team] || {};
  /* THE RUNNER'S TEAM WRITES TAKE THE TEAM'S LOCK (board 962 stage 5, T3; the shell's teamAct, handed in as d.teamAct). Each reads
     the team file afresh inside the lock, so an act that wrote it in between is built on and not undone, and writeTeam's stale
     refusal (a writer outside the lock) reads it once more. Without a teamAct, as in a gate that makes a runner alone, the write
     runs as it did. The shell lends an act's lock to the sync that act awaits, so a write here during that act completes. */
  const teamWrite = (team, fn) => (typeof d.teamAct === "function" ? d.teamAct(team, fn) : fn()); /* plant:rs-team-act */
  /* The team file this Studio last wrote, kept as teams.json's entry.file, so a kept copy restored later is not refused as older
     than the floor this write raised. A team this computer keeps no record of is left as it is. */
  const keepWritten = (team, written) => {
    try { const k = Store.keptTeam(d.teamsFile, team); if (k && written) Store.chooseSealed(d.teamsFile, team, k.sealed === true, null, written); } /* plant:rs-keep-file */
    catch (e) { say("team " + team + ": the team file written could not be kept on this computer - " + String(e && e.message || e)); }
  };
  /* Read the relay team afresh and write `change(team)` once; a stale refusal reads it once more. Null where the file is not this
     relay team's any longer, or where change answers null (nothing to write). */
  async function rewriteTeam(t, secret, change) {
    for (let round = 0; ; round++) {
      const fresh = (await heldTeam(t.folder, { key: d.keyFile })).team;
      if (!fresh || !fresh.channel || fresh.channel.kind !== "relay" || fresh.channel.rt !== t.rt) return null;
      /* A gate's hook only (the shell never passes it): another writer between this read and the write, to drive the stale re-read. */
      if (typeof d.afterTeamRead === "function") await d.afterTeamRead(t.team, round);
      const next = change(fresh);
      if (!next) return fresh;
      try {
        const written = (await writeTeam(t.folder, next, { key: d.keyFile, passphrase: secret })).team;
        keepWritten(t.team, written);
        return written;
      } catch (e) { if (e && e.stale && round === 0) continue; throw e; } /* plant:rs-stale-again */
    }
  }

  /* A LEADER'S EDIT PASSED OVER FOR THEIR OTHER COMPUTER'S IS MADE AGAIN ON THE FILE THAT STANDS. The channel keeps one whole team file
     of two changed at once, and says which (`rootClash`). Where the relay's stands, the one passed over is the file this Studio last
     wrote, kept as the relay's lands and before any write replaces it. Where this computer's stands, being the newer, it is the one the
     relay served, opened here as it was fetched, since the upload that follows replaces it there. */
  const served = new Map(), TEAM_FILE = Engine.relayRules().channel.TEAM_NAME;
  const rankOf = (f) => (f ? f.epoch + ":" + f.rev : ""), programOf = (team) => (channels.has(team) ? channels.get(team).ch.program : null);
  const teamClash = (team) => { const p = programOf(team); return p && typeof p.rootClash === "function" ? p.rootClash().find((c) => c && c.path === TEAM_FILE) || null : null; };
  function noteServed(t, lead, m, bytes) {
    const key = keysOf(t.team)[m.epoch];
    if (!key) return;
    const r = Engine.relayRules().blob.openBlob({ relayTeamId: t.rt, epoch: m.epoch, teamKey: key, trust: { lead: { keyId: lead.keyId, public: lead.public }, desks: [] }, counters: {},
      blob: { id: m.id, epoch: m.epoch, supersedes: m.supersedes == null ? null : m.supersedes, writerKeyId: m.writer, counter: m.counter, nonce: m.nonce, signature: m.sig, ciphertext: Buffer.from(bytes || []) } });
    if (!r || !r.ok || r.path !== TEAM_FILE || r.kind !== "file") return;
    try { served.set(t.team, (served.get(t.team) || []).concat([JSON.parse(r.body)]).slice(-4)); } catch { /* the channel says what does not read */ }
  }
  function keepLost(team) {
    const clash = teamClash(team), kept = clash && clash.kept === "team" ? Store.keptTeam(d.teamsFile, team) : null;
    if (kept && rankOf(kept.file) === rankOf(clash.here) && Store.editRows(d.teamsFile, team).seen !== clash.at) Store.keepEditRows(d.teamsFile, team, { lost: kept.file }); /* plant:edit-lost-kept */
  }
  async function editAgain(team) {
    const t = Store.relayTeams(d.teamsFile).find((w) => w.team === team), p = programOf(team);
    if (!t || !p || typeof p.teamInStep !== "function" || !p.teamInStep()) return;
    const rows = Store.editRows(d.teamsFile, team), clash = teamClash(team), secret = d.secret ? d.secret() : "";
    if (clash && clash.at !== rows.seen) {
      if (!secret) return;
      const lost = clash.kept === "team" ? rows.lost : (served.get(team) || []).find((f) => rankOf(f) === rankOf(clash.team)) || null; /* plant:edit-here */
      let both = [];
      if (rows.stood && lost) await teamWrite(team, () => rewriteTeam(t, secret, (fresh) => { const a = editsAgain(rows.stood, lost, fresh); both = a.both; return a.team; })); /* plant:edit-again */
      Store.keepEditRows(d.teamsFile, team, { lost: null, seen: clash.at, told: both.length ? { kept: clash.kept, both } : rows.told });
      if (both.length && typeof d.onSyncNote === "function") d.onSyncNote();
      const c = channels.get(team);
      if (c) { c.ch.kick(); await c.ch.idle(); }
      if (!p.teamInStep()) return;
    }
    const now = await relayTeamIn(t);
    if (now && rankOf(now) !== rankOf(Store.editRows(d.teamsFile, team).stood)) Store.keepEditRows(d.teamsFile, team, { stood: JSON.parse(JSON.stringify(now)) }); /* plant:edit-stood */
  }

  /* Where the relay says the team stands, kept when it says something new, with when it was first heard. */
  function keepLapse(team, l, at) {
    const row = Store.relayTeams(d.teamsFile).find((w) => w.team === team);
    if (!row || !l) return;
    const was = row.lapse;
    if (was && was.state === l.state && was.until === l.until && was.readOnly === l.readOnly && was.swept === l.swept) return;
    Store.markRelay(d.teamsFile, team, { lapse: Object.assign({}, l, { at: Math.floor(at) }) }); /* plant:g2s-keep */
    if (typeof d.onLapse === "function") { try { d.onLapse(team); } catch { /* the word is kept; a listener does not stop the sync */ } }
  }

  /* Every call the runner makes, so a revoked answer on a grant, a hello or a session is read here. The pinned channel
     turns an unknown reason into "answered 403"; the body still carries the relay's word, and this reads it before that. */
  function revokedError(res) {
    try {
      const j = JSON.parse(Buffer.from(res && res.bytes ? res.bytes : []).toString("utf8"));
      return !!(j && j.error === "revoked");
    } catch { return false; }
  }
  const rawRequest = d.request;
  /* A hello, a session or a grant the relay accepted clears a revoked mark. The relay may have taken a grant this Studio
     did not itself post. Any other 200 leaves the mark. */
  function acceptRevoked(url) {
    const found = /\/t\/([0-9a-f]{32})\/(hello|session|grant)$/.exec(String(url).split("?")[0]);
    if (!found) return;
    const row = Store.relayTeams(d.teamsFile).find((w) => w.rt === found[1]);
    if (!row || !row.revoked) return;
    clearRevokedTracking(row.team);
    Store.markRelay(d.teamsFile, row.team, { revoked: false, revokedNone: false });
    if (typeof d.onLapse === "function") { try { d.onLapse(row.team); } catch { /* the record is kept; a listener does not stop the sync */ } }
  }
  async function relayCall(method, url, headers, body) {
    let res = await rawRequest(method, url, headers, body);
    const path = String(url).split("?")[0];
    if (!recovering && revokedError(res)) {
      recovering = true;
      let replaced = false;
      try { replaced = await meetRevoked(path, body); }
      catch { /* the sentence is already said; a fault in the fetch leaves the cover as it is */ }
      finally { recovering = false; }
      if (replaced) { /* plant:rr-retry-call */
        res = await rawRequest(method, url, headers, body);
        if (res && res.status === 200) acceptRevoked(path);
      }
    } else if (res && res.status === 200) acceptRevoked(path); /* plant:rr-clear-hello */
    noteNoTeam(method, path, res);
    noteSyncRefusal(method, path, body, res);
    return res;
  }
  /* A hello the relay refuses for want of any team by that id, before the day its copy would be swept: the team was ended, kept as the state
     "ended" beside the dates last told. A word of where the team stands, heard later, replaces it. */
  function noteNoTeam(method, path, res) {
    const found = helloNoTeam(method, path, res) ? /\/t\/([0-9a-f]{32})\/hello$/.exec(path) : null;
    const row = found ? Store.relayTeams(d.teamsFile).find((w) => w.rt === found[1]) : null;
    if (row && row.lapse && !(Number.isSafeInteger(row.lapse.swept) && clock() >= row.lapse.swept)) keepLapse(row.team, Object.assign({}, row.lapse, { state: "ended" }), clock()); /* plant:gone-noted */
  }
  /* The fetch finished, or was not run, and nothing was posted. The cover leaves the fetching sentence. */
  function noneLeft(team) {
    Store.markRelay(d.teamsFile, team, { revoked: true, revokedNone: true }); /* plant:rr-none */
    if (!saidNone.has(team)) {
      saidNone.add(team);
      say("team " + team + ": " + REVOKED_NONE);
      if (typeof d.onLapse === "function") { try { d.onLapse(team); } catch { /* the record is kept; a listener does not stop the sync */ } }
    }
  }
  /* The relay answered revoked. Say the fetching sentence and mark the row first, so the cover shows it while the fetch
     is in flight. Post any held or fetched grant whose signer is not the one the relay refused and not on the revoked
     list. The signer to avoid is the grantKey the row kept, never whatever is on disk: an empty grantKey is a team
     saved before the field, and the file may already be the replacement. owesGrant is not asked. */
  async function meetRevoked(url, body) {
    const found = /\/t\/([0-9a-f]{32})(?:\/|$)/.exec(url);
    let rt = found ? found[1] : "";
    if (!rt) {
      try {
        const j = JSON.parse(Buffer.from(body || []).toString("utf8"));
        if (j && /^[0-9a-f]{32}$/.test(String(j.rt || ""))) rt = String(j.rt);
      } catch { rt = ""; }
    }
    const teams = Store.relayTeams(d.teamsFile);
    const row = rt ? teams.find((w) => w.rt === rt) : (teams.length === 1 ? teams[0] : null);
    if (!row) return;
    const team = row.team;
    if (row.revokedNone) { /* plant:rr-restart-none */
      if (!saidNone.has(team)) {
        saidNone.add(team);
        say("team " + team + ": " + REVOKED_NONE);
        if (typeof d.onLapse === "function") { try { d.onLapse(team); } catch { /* listener */ } }
      }
    } else {
      Store.markRelay(d.teamsFile, team, { revoked: true, revokedNone: false });
      if (!saidRevoked.has(team)) {
        saidRevoked.add(team);
        say("team " + team + ": " + REVOKED_SAID); /* plant:rr-say-fetching */
        if (typeof d.onLapse === "function") { try { d.onLapse(team); } catch { /* the record is kept; a listener does not stop the sync */ } }
      }
    }
    muted.add(team);
    const x = opened();
    if (!x) { noneLeft(team); return false; }
    const now = Math.floor(clock());
    const held = readGrant(d.keyFile);
    const avoided = row.grantKey || ""; /* plant:rr-avoid-held */
    const list = typeof d.revokedKeys === "function" ? [].concat(await d.revokedKeys() || []) : [];
    const postable = (g) => {
      if (!g || grantRefusal(g, x.open.public, now, d.roots) !== null) return false;
      const signer = grantKeyOf(g);
      if (refusedSigner.has(team + ":" + signer)) return false;
      if (signer && list.indexOf(signer) >= 0) return false;
      if (!signer) return true;
      return signer !== avoided;
    };
    const posted = async (g) => {
      const r = await renewGrant({ url: row.url, rt: row.rt, request: relayCall, grant: g, seat: d.seat });
      if (r.ok) {
        clearRevokedTracking(team);
        Store.markRelay(d.teamsFile, team, { granted: g, grantKey: grantKeyOf(g), revoked: false, revokedNone: false, refusedLead: "", taken: false });
        if (r.lapse) keepLapse(team, r.lapse, now);
        return true;
      }
      if (r.reason === "revoked") refusedSigner.add(team + ":" + grantKeyOf(g));
      /* A swept space answers a renewal not-enrolled, and the worker has already refused the grant that was in force. The grant
         just held is one the relay will take, so the space is made again now, in the pass that fetched it. */
      else if (r.reason === "not-enrolled") {
        const x2 = opened();
        const teamRow = Store.relayTeams(d.teamsFile).find((w) => w.team === team);
        if (x2 && teamRow && teamRow.taken !== true) {
          const made = await remake(teamRow, { url: teamRow.url, rt: teamRow.rt, open: x2.open, request: relayCall, t: now, revokedKeys: list }, g, x2);
          if (made.ok && !made.taken) return true;
          if (!made.taken && made.said) say("team " + team + ": " + made.said);
          return false;
        }
        say("team " + team + ": " + r.said);
      }
      else say("team " + team + ": " + r.said);
      return false;
    };
    if (postable(held) && await posted(held)) return true;
    const before = grantKeyOf(held);
    const fetchedKey = team + ":" + (avoided || before || "none");
    if (!revokedSince.has(fetchedKey)) revokedSince.set(fetchedKey, row.revokedNone ? now - REVOKED_HOUR_MS : now);
    const last = lastFetched.get(fetchedKey) || 0;
    const pastHour = (now - revokedSince.get(fetchedKey)) >= REVOKED_HOUR_MS;
    const retryEvery = pastHour ? REVOKED_HOUR_MS : REVOKED_RETRY_MS; /* plant:rr-slow-hourly */
    const dueFetch = asking || !lastFetched.has(fetchedKey) || (now - last >= retryEvery); /* plant:rr-retry-fetch */
    if (dueFetch && typeof d.fetchGrant === "function") {
      lastFetched.set(fetchedKey, now);
      try {
        await d.fetchGrant(); /* plant:rr-revoked-fetch */
      } catch { /* a fetch that fails, or is not reached, leaves the cover on the nothing-found sentence */ }
    }
    const fresh = readGrant(d.keyFile);
    /* The grant just refused is not posted again. One the fetch kept, or one that was not postable as held, is. */
    const other = fresh && (grantKeyOf(fresh) !== before || !postable(held));
    if (other && postable(fresh) && await posted(fresh)) return true;
    /* plant:rr-first-none */
    const expired = (now - revokedSince.get(fetchedKey)) >= REVOKED_HOUR_MS; /* plant:rr-hour-expired */
    if (asking || expired) noneLeft(team); /* plant:rr-ask-none */
    return false;
  }

  /* A LOOK is one channel cycle for a team (board 932, condition 6). A refusal the relay answers during it is kept for the
     Desks screen: team-size, the live-file cap's answer, or team-full where the device list was refused as too long, rate,
     and bad-signature, replay-counter or epoch on an upload. The third out-of-step look in a row for that team is kept as out-of-step-3. A look that succeeds, and
     recorded none of these, clears the line and the count. What the sync retries, when, and what it keeps, is unchanged. */
  const SYNC_OUT = ["bad-signature", "replay-counter", "epoch"];
  const looks = new Map();
  /* The teams whose device list the relay refused as longer than a team may be: said until a list is taken, whatever a look brings. */
  const overfull = new Set();
  function lookOf(team) {
    let n = looks.get(team);
    if (!n) {
      const row = Store.relayTeams(d.teamsFile).find((w) => w.team === team);
      n = { open: false, waiting: false, gen: 0, kinds: new Set(), succeeded: false,
        streak: row && Number.isSafeInteger(row.syncStreak) && row.syncStreak > 0 ? row.syncStreak : 0 };
      looks.set(team, n);
    }
    return n;
  }
  function beginLook(team) {
    const n = lookOf(team);
    if (n.open) return;
    n.open = true;
    n.gen += 1;
    n.kinds = new Set();
    n.succeeded = false;
  }
  function writeSyncNote(team, note, streak) {
    const row = Store.relayTeams(d.teamsFile).find((w) => w.team === team);
    const was = row ? String(row.syncNote || "") : "";
    Store.markRelay(d.teamsFile, team, { syncNote: note, syncStreak: streak });
    if (note !== was && typeof d.onSyncNote === "function") {
      try { d.onSyncNote(team); } catch { /* the line is kept; a listener does not stop the sync */ }
    }
  }
  function finishLook(team) {
    const n = looks.get(team);
    if (!n || !n.open) return;
    n.open = false;
    /* THE LEAD'S OTHER COMPUTER BEHIND (the ruling): its mirror holds a team file it has no key for
       yet, or the relay holds one it cannot open. That is what its uploads were refused for, so the line is the copywriter's true
       one (behind), not the out-of-step lines, and it clears once the channel holds the relay's file. */
    let behind = false;
    behind = behindOf(team); /* plant:rmo-behind-note */
    if (behind) { writeSyncNote(team, "behind", n.streak); return; }
    if (overfull.has(team)) { writeSyncNote(team, "team-full", n.streak); return; } /* plant:rs932-full */
    if (n.kinds.size === 0) {
      if (n.succeeded) { n.streak = 0; writeSyncNote(team, "", 0); }
      return;
    }
    let kind = "";
    if (n.kinds.has("team-size")) kind = "team-size";
    else if (n.kinds.has("out-of-step")) {
      n.streak += 1; /* plant:rs932-streak */
      kind = n.streak >= 3 ? "out-of-step-3" : "out-of-step";
    } else if (n.kinds.has("rate")) kind = "rate";
    else {
      for (const k of n.kinds) { kind = k; break; }
    }
    if (kind) writeSyncNote(team, kind, n.streak);
  }
  /* Behind the relay's team file: the pinned channel's teamBehind (a newer epoch's blob waits for its key, or the mirror's file came
     through a line of its own), or a blob of the lead's own key at the epoch of the file it holds that it cannot open, its key minted
     apart on the other computer (a fork). A file written here and not yet sent is not behind. */
  function behindOf(team) {
    const c = channels.get(team), p = c && c.ch && c.ch.program;
    if (!p || typeof p.teamBehind !== "function") return false;
    if (p.teamBehind() === true) return true;
    const pin = typeof p.pinned === "function" ? p.pinned() : null, st = typeof p.state === "function" ? p.state() : null;
    let top = 0;
    try { top = typeof p.teamEpoch === "function" ? p.teamEpoch() : 0; } catch (e) { if (!e || !e.held) throw e; return true; } /* held is behind */
    return top > 0 && !!pin && !!st && Array.isArray(st.pending) && st.pending.some((x) => x && x.writer === pin.lead.keyId && x.epoch >= top);
  }
  function armFinish(team, ch) {
    const n = lookOf(team);
    if (!ch || n.waiting) return;
    n.waiting = true;
    const gen = n.gen;
    ch.idle().then(() => {
      const cur = looks.get(team);
      if (!cur) return;
      cur.waiting = false;
      if (cur.gen !== gen || !cur.open) return;
      finishLook(team);
    }, () => { const cur = looks.get(team); if (cur) cur.waiting = false; });
  }
  function markHere(team) {
    const n = lookOf(team);
    if (!n.open) {
      if (overfull.has(team)) return;
      const row = Store.relayTeams(d.teamsFile).find((w) => w.team === team);
      if (n.streak !== 0 || (row && row.syncNote)) { n.streak = 0; writeSyncNote(team, "", 0); }
      return;
    }
    n.succeeded = true;
    finishLook(team);
  }
  function teamOfCall(url, body) {
    const pathOnly = String(url).split("?")[0];
    const found = /\/t\/([0-9a-f]{32})(?:\/|$)/.exec(pathOnly);
    let rt = found ? found[1] : "";
    if (!rt && /\/teams$/.test(pathOnly)) {
      try {
        const j = JSON.parse(Buffer.from(body || []).toString("utf8"));
        if (j && /^[0-9a-f]{32}$/.test(String(j.rt || ""))) rt = String(j.rt);
      } catch { rt = ""; }
    }
    if (!rt) return "";
    const row = Store.relayTeams(d.teamsFile).find((w) => w.rt === rt);
    return row ? row.team : "";
  }
  function noteSyncRefusal(method, url, body, res) {
    if (!res || res.status === 200) return;
    let error = "";
    try {
      const j = JSON.parse(Buffer.from(res.bytes || []).toString("utf8"));
      error = j && typeof j.error === "string" ? j.error : "";
    } catch { error = ""; }
    const upload = method === "PUT" && /\/b\/[0-9a-f]{32}(?:$|\?)/.test(String(url).split("?")[0]);
    let kind = "";
    if (error === "team-size") kind = "team-size";
    else if (error === "rate") kind = "rate";
    else if (upload && SYNC_OUT.indexOf(error) >= 0) kind = "out-of-step";
    else {
      const statusReasons = Engine.relayRules().statusReasons;
      if (!error || !statusReasons.has(error)) {
        const status = Number.isSafeInteger(res.status) ? res.status : 0;
        const valid = typeof error === "string" && /^[a-z0-9-]{1,40}$/.test(error);
        kind = "refused:" + status + (valid ? ":" + error : "");
      }
    }
    const team = teamOfCall(url, body);
    if (!team) return;
    noteKind(team, kind);
  }
  function noteKind(team, kind) {
    const n = lookOf(team);
    if (!n.open) { beginLook(team); const c = channels.get(team); if (c) armFinish(team, c.ch); }
    n.kinds.add(kind); /* plant:rs932-note */
  }

  function channelFor(t) {
    let read = null;
    try { read = readKeyFile(d.keyFile); } catch { read = null; }
    if (!read) return null;
    const ch = leadChannel({ rt: t.rt, url: t.url, mirror: t.folder, team: t.team, lead: { keyId: read.keyId, public: read.public },
      open: () => { const x = opened(); return x ? x.open : null; },
      agree: (peer) => { const x = opened(); return x && x.box ? agreeFrom(x.box)(peer) : null; }, /* plant:rs-agree */
      /* The key file opened once for a whole upload, so no line of the team file is left out by a read that failed between two. */
      agreement: () => { const x = opened(); return x && x.box ? agreeFrom(x.box) : null; }, /* plant:rs-agreement */
      box: () => { const x = opened(); return x && x.box ? x.box.public : ""; },
      keyFor: (e) => keysOf(t.team)[e] || null,
      onLapse: (l) => keepLapse(t.team, l, clock()), /* plant:g2s-heard */
      onHere: () => markHere(t.team),
      sealEpoch: () => mirrorEpoch(t.folder, d.teamsFile, t.team, read), /* plant:rs920-seal */
      sealEdition: (text) => sealTaken(t, text),
      onAsked: (writer, rec) => Store.markAsked(d.teamsFile, t.team, writer, rec),
      onRoot: (m, bytes) => noteServed(t, read, m, bytes),
      onTeam: () => keepLost(t.team),
      seat: d.seat, seatRenew: d.seatRenew, onSeat: d.onSeat ? (s) => d.onSeat(t.team, s) : undefined,
      request: relayCall, connect: d.connect, say: (l) => say("team " + t.team + ": " + l), clock, watch: d.watch, pollMs: d.pollMs }); /* plant:s2-said */
    const rawKick = ch.kick.bind(ch);
    ch.kick = () => { beginLook(t.team); rawKick(); armFinish(t.team, ch); };
    return ch;
  }
  /* The team's channel as it should run now: one kept for another relay team id or another lead key is stopped, and one not
     running is made and started. {c, started}, `started` true where it was started here (its start runs a cycle), and c null
     where the signing key's file does not read. */
  async function openChannel(t) {
    let c = channels.get(t.team);
    const x = opened();
    const pub = x && x.open ? x.open.public : "";
    if (c && (c.rt !== t.rt || (pub && c.lead && c.lead !== pub))) { channels.delete(t.team); await c.ch.stop(); c = null; }
    if (c) return { c, started: false };
    let ch = null;
    /* The channel makes none while another program holds its record: asked again at the next sync. */
    try { ch = channelFor(t); } catch (e) { if (!e || !e.held) throw e; say("team " + t.team + ": the channel waits - " + e.message); }
    if (!ch) return { c: null, started: false };
    /* A space made again (remake): the channel starts over with the relay before its first cycle. */
    if (Store.relayTeams(d.teamsFile).some((w) => w.team === t.team && w.remade)) {
      ch.program.forgetRelay(); /* plant:rr-forget */
      Store.markRelay(d.teamsFile, t.team, { remade: false });
    }
    c = { ch, rt: t.rt, lead: pub }; channels.set(t.team, c); ch.start();
    armFinish(t.team, ch);
    return { c, started: true };
  }
  /* CAUGHT UP BEFORE THE LIST (relay finding 1, Studio's lead half; the test architect's condition). Two
     Studios on one lead key each read the roster from their own mirror, so the one that is behind would enrol a list that leaves
     out desks the other let in since. Before a list is posted, the team's channel runs one cycle, which catches up before it
     flushes, started here where it is not running, and the list is read from the team file as it then stands. A catch-up that
     does not finish (the relay not answering) still posts: the list carries the file it was read from, which the relay judges. */
  async function caughtUp(t) {
    let open = null;
    try { open = await openChannel(t); } catch { open = null; }
    if (!open || !open.c) return;
    try { open.c.ch.kick(); await open.c.ch.idle(); } catch { /* what was fetched before stands; the relay judges the list's file */ }
  }
  /* The team file in the mirror, where it is still this team's on the relay, or null. */
  async function relayTeamIn(t) {
    const tm = (await heldTeam(t.folder, { key: d.keyFile })).team;
    return tm && tm.channel && tm.channel.kind === "relay" && tm.channel.rt === t.rt ? tm : null;
  }
  const fileOf = (team) => ({ epoch: team.epoch, rev: team.rev });

  /* THE TEAM AFTER THE SWEEP (the ruling, option (b)). The relay answers a renewal not-enrolled only once it
     holds nothing of the team, its copy swept after the licence ended. With a grant that covers today, the space is made again under
     the same relay team id and lead key by the same signed create; the channel starts over with the relay at its next start, so the
     mirror's root, the latest edition and the team file among it, goes up again (sync, below); the roster as it stands is enrolled
     at once, so a desk still on it comes back by its kept key and one taken off meanwhile does not. Nothing in the mirror or the project is removed. {ok, t} with the team's row as it now stands, or the refusal. */
  /* The lead the team file names: the one in this computer's mirror, or, when that file is not there yet, the copy this
     Studio kept, then the teams row. A refused create under another key than that one is another lead's team, not a place taken. */
  function leadRecorded(t) {
    const fromMirror = mirrorLead(t.folder);
    if (fromMirror) return fromMirror;
    const kept = Store.keptTeam(d.teamsFile, t.team);
    const fromKept = kept && kept.file && kept.file.lead ? String(kept.file.lead.public || "") : "";
    if (/^[0-9a-f]{64}$/.test(fromKept)) return fromKept;
    return /^[0-9a-f]{64}$/.test(String(t.lead || "")) ? String(t.lead) : "";
  }

  async function remake(t, call, grant, x) {
    /* Only under the key the team was made with: its desks hold that lead's key as the team's, and a space under another would
       be a team none of them follows. */
    const made = leadRecorded(t);
    if (made && made !== x.open.public) {
      Store.markRelay(d.teamsFile, t.team, { refusedLead: grant.lead });
      return { ok: false, reason: "lead", said: OTHER_LEAD_SAID };
    }
    /* Marked before the create is posted, each safe to repeat, so that whatever becomes of the create's answer (lost with a quit
       or a dropped connection after the relay made the space) the next sync enrols the roster and starts the channel over. */
    Store.markRelay(d.teamsFile, t.team, { enrolled: "", remade: true }); /* plant:rr-early */
    const c = channels.get(t.team);
    if (c) { channels.delete(t.team); await c.ch.stop(); }
    const r = await relaySpace(Object.assign({ grant, roots: d.roots }, call)); /* plant:rr-remake */
    if (!r.ok) {
      const named = leadRecorded(t);
      if (placeTaken(r) && named && named !== x.open.public) {
        Store.markRelay(d.teamsFile, t.team, { refusedLead: grant.lead });
        return { ok: false, reason: "lead", said: OTHER_LEAD_SAID };
      }
      return placeTaken(r) ? taken(t, grant) : r;
    }
    clearRevokedTracking(t.team); /* plant:rr-remake-tracking */
    /* The space made again holds no door, so the next sync posts it again where the lead still has one. */
    Store.markRelay(d.teamsFile, t.team, { created: true, granted: grant, lead: x.open.public, refusedLead: "", lapse: null, taken: false, grantKey: grantKeyOf(grant), revoked: false, revokedNone: false, door: "" });
    if (typeof d.onLapse === "function") { try { d.onLapse(t.team); } catch { /* the record is kept; a listener does not stop the sync */ } }
    return { ok: true, t: Store.relayTeams(d.teamsFile).find((w) => w.team === t.team) || t };
  }
  /* Whether the relay refused the lead's own create because another key holds the id: only by an answer in TAKEN_REASONS. Any other
     refusal, an outage or a wrong route among them, and no answer at all, is tried again at the next sync. */
  const placeTaken = (r) => !!r && TAKEN_REASONS.indexOf(r.reason) >= 0; /* plant:rr-taken-reasons */
  /* The team's place on the relay held by another key, at its first create (`first`) or at a remake: said once, kept with the end
     of the grant it was judged under, and nothing
     posted for the team again until a later grant is held or the lead asks (Check now). */
  function taken(t, grant, first) {
    Store.markRelay(d.teamsFile, t.team, { taken: true, takenUntil: grant && Number.isSafeInteger(grant.until) ? grant.until : 0, takenFirst: first === true }); /* plant:rr-taken */
    say("team " + t.team + ": " + (first === true ? TAKEN_SAID_FIRST : TAKEN_SAID));
    if (typeof d.onLapse === "function") { try { d.onLapse(t.team); } catch { /* the record is kept; a listener does not stop the sync */ } }
    return { ok: true, team: false, taken: true };
  }


  /* What the lead owes the relay for one team, in order: its space, the enrolled desks, the invitations, the head and the
     ring inside the team file. Answers {ok} or the first refusal; what is done is kept, so the next sync goes on from it. */
  async function duties(t) {
    const x = opened();
    if (!x) return { ok: false, reason: "key", said: "The signing key does not open on this computer, so nothing is sent yet." };
    const call = { url: t.url, rt: t.rt, open: x.open, request: relayCall, t: Math.floor(clock()), seat: d.seat, leadRole: d.leadRole };
    const grant = readGrant(d.keyFile);
    const askAgain = asking || (!!grant && Number.isSafeInteger(grant.until) && grant.until > t.takenUntil);
    if (t.taken && !askAgain) return { ok: true, team: false, taken: true }; /* plant:rr-held */
    if (!t.created) {
      const list = typeof d.revokedKeys === "function" ? [].concat(await d.revokedKeys() || []) : [];
      const r = await relaySpace(Object.assign({ grant, roots: d.roots, revokedKeys: list }, call)); /* plant:rs-space */
      if (!r.ok) {
        if (r.reason === "revoked") {
          await meetRevoked(call.url + "/t/" + t.rt, JSON.stringify({ rt: t.rt }));
          return { ok: true, team: false, revoked: true };
        }
        /* Not marked made, and not retried as a place taken: the press that asked takes itself back and says this. */
        if (r.reason === "team-count") return { ok: false, reason: "team-count", said: TEAM_COUNT_SAID }; /* plant:rs932-count */
        /* Refused for its place: the team file here names another lead key (this one made again since), which is what the refusal
           says; otherwise another key holds the id, and the team is taken, as a remake's would be. */
        const made = mirrorLead(t.folder), other = !!made && made !== x.open.public;
        const named = leadRecorded(t);
        const restored = !made && !!named && named === x.open.public; /* plant:n1-unread-restored */
        /* N1 of the second computer: a mirror that names no lead yet is a computer that has not read the team from the relay, as a
           second computer of the lead whose own new key is not the one the team was made with. The place may be the lead's own,
           so it is not marked taken and not said as another key's; it is said as that, and the next sync, or Check now once the
           key's backup copy is restored, asks again. */
        if (placeTaken(r) && !made && !restored) return { ok: false, reason: "lead-unread", said: FIRST_UNREAD_SAID }; /* plant:n1-unread */
        if (placeTaken(r) && other) return { ok: false, reason: "lead", said: OTHER_LEAD_SAID };
        return placeTaken(r) ? taken(t, grant, true) : r; /* plant:rr-first-taken */
      }
      clearRevokedTracking(t.team);
      Store.markRelay(d.teamsFile, t.team, { created: true, granted: grant, lead: x.open.public, grantKey: grantKeyOf(grant), revoked: false, revokedNone: false, taken: false });
    } else if (owesGrant(t, grant) && grantRefusal(grant, x.open.public, call.t, d.roots) === null) { /* plant:rr-cover */
      /* A later grant the relay has not been given: posted before any other call, since a lapsed team takes none of them. */
      const r = await renewGrant(Object.assign({ grant }, call)); /* plant:g2s-post */
      if (r.ok) { /* plant:g2s-ok */
        clearRevokedTracking(t.team);
        Store.markRelay(d.teamsFile, t.team, { granted: grant, refusedLead: "", taken: false, grantKey: grantKeyOf(grant), revoked: false, revokedNone: false, licenceHeld: false }); /* plant:g2s-granted */
        if (r.lapse) keepLapse(t.team, r.lapse, call.t); /* plant:g2s-taken */
      } else if (r.reason === "not-enrolled") { /* plant:rr-swept */
        const again = await remake(t, call, grant, x);
        if (!again.ok || again.taken) return again.reason === "revoked" ? { ok: true, team: false, revoked: true } : again;
        t = again.t;
      } else if (r.reason === "revoked") {
        const row = Store.relayTeams(d.teamsFile).find((w) => w.team === t.team);
        /* The fetch inside that renewal makes a swept space again, and the row it wrote is the one this pass enrols. */
        if (row && row.remade === true && row.revoked === false) t = row;
        else if (!row || row.revoked) return { ok: true, team: false, revoked: true };
      } else {
        /* Refused, and the grant names another key than the one the team was made with: the relay will refuse it every time, so it
           is held until the grant names another key, and said as what it is. Any other refusal is posted again at the next sync. */
        const made = leadRecorded(t);
        const other = r.reason === "bad-grant" && !!made && grant.lead !== made;
        if (other) Store.markRelay(d.teamsFile, t.team, { refusedLead: grant.lead }); /* plant:g2s-lead-mark */
        /* A trial's grant over the team's running paid licence: the team stays on it, and the Team page says whose it is not. */
        const held = r.reason === "trial-over-paid";
        if (held && !t.licenceHeld) Store.markRelay(d.teamsFile, t.team, { licenceHeld: true }); /* plant:g2s-trial-held */
        /* The relay's clock does not take the grant, or the team's id is now another key's: a create under this key tells the two
           apart, as the relay answers this lead's own team as made and refuses one another key holds. */
        if (!other && r.reason === "bad-grant") {
          const p = await relaySpace(Object.assign({ grant, roots: d.roots }, call)); /* plant:rr-probe */
          if (!p.ok && placeTaken(p)) {
            const named = leadRecorded(t);
            if (named && named !== x.open.public) {
              Store.markRelay(d.teamsFile, t.team, { refusedLead: grant.lead });
              say("team " + t.team + ": " + OTHER_LEAD_SAID);
              return { ok: false, reason: "lead", said: OTHER_LEAD_SAID };
            }
            return taken(t, grant);
          }
          if (p.ok) {
            /* A repeat create answers 200 and leaves the grant in force, so the record is not moved onto the grant just posted. */
            clearRevokedTracking(t.team);
            Store.markRelay(d.teamsFile, t.team, { refusedLead: "", taken: false, revoked: false, revokedNone: false }); /* plant:pg-probe-keep */
          }
        }
        say("team " + t.team + ": " + (other ? OTHER_LEAD_SAID : held ? LICENCE_HELD_SAID : r.said)); /* plant:g2s-refused */
      }
    } else if (t.licenceHeld) Store.markRelay(d.teamsFile, t.team, { licenceHeld: false }); /* plant:g2s-trial-clear */
    const held = await heldTeam(t.folder, { key: d.keyFile });
    let team = held.team;
    if (!team || !team.channel || team.channel.kind !== "relay" || team.channel.rt !== t.rt) return { ok: true, team: false };
    let keys = devicesOf(team), enrolled = sha256(JSON.stringify(keys));
    if (enrolled !== t.enrolled) {
      await caughtUp(t); /* plant:df-catch */
      const newest = await relayTeamIn(t);
      if (newest) { team = newest; keys = devicesOf(team); enrolled = sha256(JSON.stringify(keys)); }
    }
    /* NO DEVICE LIST FROM A FILE BEHIND THE RELAY'S (the ruling): never one read from a team file the
       relay holds a newer one over, or a fork of, so a desk taken off on the lead's other computer is never enrolled again from this
       one. One cycle first, so the newest file is read; behind still, it waits for
       the key. A file written here and not yet taken (an offline move, a lapsed grant) is not behind, and its list goes as before. */
    let listOk = true;
    listOk = !behindOf(t.team); /* plant:rmo-list-in-step */
    if (!listOk) {
      await caughtUp(t);
      const newest = await relayTeamIn(t);
      if (newest) { team = newest; keys = devicesOf(team); enrolled = sha256(JSON.stringify(keys)); }
      listOk = !behindOf(t.team);
    }
    if (!listOk) return { ok: true, team: true, waits: "behind" };
    if (enrolled !== t.enrolled) {
      let rev = Math.max(t.devicesRev + 1, call.t);
      let r = await enrol(call, keys, rev, fileOf(team)); /* plant:rs-enrol */
      /* A desk let in whose request was taken back at the relay first: the relay enrols no key of a withdrawn request and changes
         nothing in the set (E4 of relay-life-h345). That desk leaves the signed roster, so the rest are enrolled now and a later
         ask is let in as a first one. */
      if (!r.ok && r.reason === "withdrawn") {
        const off = await withdrawnOff(t, call, team); /* plant:e4s-withdrawn */
        if (off) {
          team = off; keys = devicesOf(team); enrolled = sha256(JSON.stringify(keys));
          rev += 1;
          r = await enrol(call, keys, rev, fileOf(team));
        } else if (Array.isArray(r.desks) && r.desks.length && !withdrawnSaid.has(t.team + "|" + r.desks.join(","))) {
          /* A desk's own signed deletion is the only proof it took its request back, and none was read here (another computer of the
             lead fetched the request), so it stays on the roster and the refusal stands; said once for these desks. */
          withdrawnSaid.add(t.team + "|" + r.desks.join(","));
          say("team " + t.team + ": the server holds the request of desk " + r.desks.join(", ") + " as taken back, which this computer cannot read, so it stays on the roster.");
        }
      }
      /* A withdrawn desk not let in at the door has no seal to prove its withdrawal under, so it would refuse every later set. It
         stays on the roster, and the rest are enrolled without its key; the set is kept as enrolled until the roster moves. */
      if (!r.ok && r.reason === "withdrawn" && Array.isArray(r.desks)) {
        const left = new Set((team.roster || []).filter((e) => e && e.desk && r.desks.includes(e.desk.id) && e.door !== "auto").map((e) => e.desk.id));
        if (left.size) { /* plant:wd-nonauto */
          rev += 1;
          r = await enrol(call, keys.filter((k) => !left.has(k.desk)), rev, fileOf(team));
        }
      }
      /* Refused as read from an older team file than the relay's last list (or with a rev it has passed): another computer of
         the lead moved the roster on since this one caught up. It catches up once more and posts once more; refused again, it is
         said where the relay's other out-of-step refusals are, and the next sync posts again. */
      if (!r.ok && r.reason === "replay-rev") { /* plant:df-retry */
        await caughtUp(t);
        const newest = await relayTeamIn(t);
        if (newest) { team = newest; keys = devicesOf(team); enrolled = sha256(JSON.stringify(keys)); }
        rev = Math.max(rev + 1, Math.floor(clock()));
        r = await enrol(call, keys, rev, fileOf(team));
        if (!r.ok && r.reason === "replay-rev") noteKind(t.team, "out-of-step"); /* plant:df-said */
      }
      if (!r.ok) { if (r.reason === "team-size") overfull.add(t.team); return r; }
      Store.markRelay(d.teamsFile, t.team, { devicesRev: rev, enrolled });
    }
    overfull.delete(t.team);
    await keepDoor(d, t, call);
    let now = team;
    const ring = ringIn(t.folder);
    if (ring && Engine.relayRules().channel.canon(ring) !== Engine.relayRules().channel.canon(team.ring || null)) {
      const secret = d.secret ? d.secret() : "";
      if (secret) {
        const canon = Engine.relayRules().channel.canon;
        now = (await teamWrite(t.team, () => rewriteTeam(t, secret,
          (fresh) => (canon(ring) === canon(fresh.ring || null) ? null : withChannel(fresh, fresh.channel, ring))))) || now;
      }
    }
    /* A record of the authors' that cannot be read leaves their part alone for this sync, and the team's other duties go on. */
    try {
      const authors = await authorDuties(t, call, now); /* plant:au-duties */
      if (authors) now = authors;
    } catch (e) {
      if (!e || e.reading !== true) throw e;
      say("team " + t.team + ": who else writes a catalog here is left for the next sync - " + e.message);
      now = (await relayTeamIn(t)) || now;
    }
    try { now = (await answerDuties(t, x)) || now; } /* plant:aa-duties */
    catch (e) { say("team " + t.team + ": what was answered about a catalog somebody else writes is left for the next sync - " + String(e && e.message || e)); now = (await relayTeamIn(t)) || now; }
    const stamp = rootStamp(t.folder) + "|" + now.epoch + "|" + now.rev;
    const unread = [];
    const editions = editionsLed(t.folder, now, keysOf(t.team), { unread });
    /* A head that names no edition is not written, so none is written until a catalog at the root publishes one; and where one
       stands and the team now leads no edition (its last catalog taken off, board 962 stage 6), it is deleted, and the channel owes
       the relay that deletion like any other root file's (headGone says when). The stamp is kept either way: the next change of
       that root is what writes. */
    if (call.t - t.headAt >= HEAD_MS || stamp !== t.headStamp) {
      if (unread.length && stamp !== t.headStamp)
        say("team " + t.team + ": " + unread.length + " file(s) at the root did not open, or were not signed by this team's lead key, so the head keeps what it named for them");
      if (editions.length) writeWhole(path.join(t.folder, HEAD_NAME), JSON.stringify(headOf(x.open, now, call.t, editions), null, 1) + "\n"); /* plant:rs-head */
      else if (headGone(t.folder, now, keysOf(t.team))) { try { fs.unlinkSync(path.join(t.folder, HEAD_NAME)); } catch { /* none stood */ } } /* plant:rs-head-gone */
      Store.markRelay(d.teamsFile, t.team, { headAt: call.t, headStamp: stamp }); /* plant:rs9-keys */
    }
    return { ok: true, team: true };
  }

  /* THE CATALOGS SOMEBODY ELSE WRITES HERE (src/authored.mjs), at every sync: the permissions in the team file brought in line with their offers
     and with the team's key, the server given the same list, and what an author sent kept, so that the one before it can go back. The file goes up
     first, since a desk takes an author's revision by the permission it holds. A computer behind the server's team file posts nothing: its list
     would end what another computer of the leader has let in since. Answers the team file as it then stands, or null. */
  const authorRows = new Map(), authorsEnded = new Map();
  async function authorDuties(t, call, held) {
    /* Most teams have no such catalog: answered before the key is opened or the file read again, and with nothing, so the sync goes on by the file it read. */
    if (!Array.isArray(held.authors) && !authorRows.has(t.team) && !Authored.booksOf(d.teamsFile, t.team).length) return null;
    const secret = d.secret ? d.secret() : "", x = opened();
    let team = await relayTeamIn(t);
    if (!team || !x || !secret) return team;
    const books = () => Authored.booksOf(d.teamsFile, t.team), has = () => Engine.relayRules().blob.authorsOf(team, t.rt);
    const said = typeof d.offers === "function" ? d.offers() : null, offers = said ? said.filter((o) => o.team === t.team) : null;
    for (let round = 0; round < 2; round++) {
      const asks = books().filter((b) => b.ask && !b.done).map((b) => b.ask), doneHere = books().filter((b) => b.done).map((b) => b.offer), out = { ended: [], added: [] };
      const next = await teamWrite(t.team, () => rewriteTeam(t, secret, (fresh) => {
        const key = keysOf(t.team)[fresh.epoch];
        if (!key) return null;
        const r = Authored.permissionsNow(fresh, { rt: t.rt, teamKey: key, open: x.open, t: clock(), offers, asks, doneHere, endedThere: authorsEnded.get(t.team) });
        Object.assign(out, { ended: r.ended, added: r.added });
        return r.rows ? withAuthors(fresh, r.rows, r.added) : null;
      }));
      if (next) team = next;
      for (const e of out.ended) keepBook(t, e.catalog, { ended: { at: Math.floor(clock()), by: e.by } });
      for (const r of has()) keepBook(t, r.catalog, { offer: r.id }, (offers || []).find((o) => o.offer === r.id));
      keepStanding(t);
      dropSettled(t, has(), offers);
      for (const r of has()) placeAt(t, r);
      /* An author's revision that landed as the leader stopped it does not stand. */
      for (const b of books()) if (b.done && b.kept.length) { const here = Authored.standing(t.folder, b.catalog, keysOf(t.team)); if (here && !byLead(here.doc)) await putSigned(t, b, x); } /* plant:au-stop-last */
      await caughtUp(t);
      const c = channels.get(t.team), prog = c && c.ch.program;
      if (!prog || behindOf(t.team) || !prog.teamInStep()) return team; /* plant:au-file-first */
      team = (await relayTeamIn(t)) || team;
      const sent = prog.state().sent || {}, keyOf = Engine.relayRules().channel.pathKey;
      const list = has().map((r) => { const s = sent[keyOf(r.file)]; return { by: r.by, over: s && !s.del ? s.id : null }; });
      if (!list.length && !authorRows.has(t.team) && !out.ended.length && !books().length) return team;
      const r = await postAuthors(Object.assign({}, call, { t: Math.floor(clock()) }), list);
      if (!r.ok) { say("team " + t.team + ": the server did not take who else writes a catalog here - " + (r.said || r.reason)); return team; }
      if (list.length) authorRows.set(t.team, r.authors); else authorRows.delete(t.team);
      for (const b of books()) if (b.done && await offerOver(b.offer, offers)) Authored.dropBook(d.teamsFile, t.team, b.catalog);
      if (!r.ended.length) return team;
      authorsEnded.set(t.team, (authorsEnded.get(t.team) || []).concat(r.ended));
    }
    return team;
  }
  /* WHAT WAS ANSWERED HERE ABOUT THEM (src/authored-answers.mjs), put in the team's file, and what the leader's other computer answered taken from it. A
     computer behind the server's team file waits: its own would be the older one. Answers the team file it wrote, or null. */
  async function answerDuties(t, x) {
    const homes = Answers.homesOf(d.teamsFile, t.team), secret = d.secret ? d.secret() : "";
    if (!homes.length || !x || !secret || behindOf(t.team)) return null;
    /* What the desks still carry, read before the lock: a mirror still owed something carries what it cannot say. */
    const now = await relayTeamIn(t), seen = new Map(), prog = programOf(t.team), owed = !prog || typeof prog.state !== "function" || (prog.state().pending || []).length > 0;
    if (!now) return null;
    let heardNow = false;
    if (passedAny(now, homes)) try { heardNow = await passedTurn(t.team, async () => passedHeard(t, x, (await relayTeamIn(t)) || now, homes)) === true; } catch (e) { say("team " + t.team + ": how what was passed on stands is left for the next sync - " + String(e && e.message || e)); }
    for (const h of homes) if (now.catalogs.includes(h.catalog)) {
      const c = await carriedOn(t.folder, now, h.home, h.catalog, { [t.team]: keysOf(t.team) });
      seen.set(h.catalog, owed ? Object.assign(c, { whole: false }) : c); /* plant:aa-owed */
      try { heardNow = Passed.adopted(h.home, h.catalog, now.answers || [], Answers.answersKey(x.open, t.team, h.catalog), c) || heardNow; } catch { /* a record that does not read adopts nothing, and is said below */ }
    }
    let kept = [], wrote = null, moved = heardNow;
    await teamWrite(t.team, () => rewriteTeam(t, secret, (fresh) => {
      const was = Array.isArray(fresh.answers) ? fresh.answers : [];
      let rows = was; kept = []; wrote = null;
      for (const h of homes) if (fresh.catalogs.includes(h.catalog) && seen.has(h.catalog)) {
        /* One catalog whose record of answers does not read keeps its rows as they are, and the others go on. */
        try {
          const r = Answers.answersNow(rows, h.home, h.catalog, { key: Answers.answersKey(x.open, t.team, h.catalog), by: x.open.keyId }, Date.now(), seen.get(h.catalog));
          rows = r.rows; kept.push([h.home, r.kept]);
        } catch (e) { say("team " + t.team + ": what was answered about " + h.catalog + " stays as it is - " + String(e && e.message || e)); }
      }
      const said = (list) => JSON.stringify(list.map((a) => [a.catalog, a.f, a.o, a.p, a.n, a.k, a.at, a.u].join(" ")).sort());
      if (said(rows) === said(was)) return null;
      /* Kept before the file is written, so no Undo is taken of an answer already on its way. */
      moved = kept.map(([home, k]) => Answers.keepAnswers(home, k)).some(Boolean) || moved; /* plant:aa-before */
      return (wrote = withAnswers(fresh, rows));
    }));
    moved = kept.map(([home, k]) => Answers.keepAnswers(home, k)).some(Boolean) || moved;
    if (moved && typeof d.onSyncNote === "function") d.onSyncNote();
    return wrote ? relayTeamIn(t) : null;
  }
  /* ---- WHAT THIS LEADER PASSES ON TO AN AUTHOR (src/authored-passed.mjs) ---- */
  /* Each call later than the last the server took, as it asks: where another computer of this leader is ahead, its clock or its last call, this one is made
     again as of a little later, within what the server allows a clock to be out. */
  let passedT = 0;
  /* One at a time for a team, from what is made ready to what the server's list says of it: a list asked for before a press would say that press never came. */
  const passedTurns = new Map(), passedMissed = new Map();
  let passedLast = 0;
  /* What was behind a call the server never answered is not asked in its turn as well: it is `unasked` at once. A later one asks again. */
  function passedTurn(team, act, unasked) {
    const no = ++passedLast, mine = (passedTurns.get(team) || Promise.resolve()).then(() => (no <= (passedMissed.get(team) || 0) ? unasked : act())); /* plant:pa-turn */
    passedTurns.set(team, mine.catch(() => {}));
    return mine;
  }
  const UNREACHED = { ok: false, reason: "unreached" };
  async function passedCall(t, x, put, take) {
    try {
      const r = await passedAsk(t, x, put, take);
      if (!r.ok && !r.status) passedMissed.set(t.team, passedLast); /* plant:pa-missed */
      return r;
    } catch (e) { passedMissed.set(t.team, passedLast); throw e; }
  }
  async function passedAsk(t, x, put, take) {
    let r = null;
    for (const ahead of [0, 30, 120, 270]) {
      passedT = Math.max(passedT + 1, Math.floor(clock()) + ahead * 1000);
      r = await postPassed({ url: t.url, rt: t.rt, open: x.open, request: relayCall, seat: d.seat, leadRole: d.leadRole, t: passedT }, put, take);
      if (r.ok || r.reason !== "replay-rev") break; /* plant:pa-behind */
    }
    if (passedT > clock()) passedT = Math.floor(clock());
    return r;
  }
  /* How every item stands, brought into each such catalog's record; whether any changed, or null where the server did not say. */
  async function passedHeard(t, x, team, homes, said) {
    const r = said || await passedCall(t, x, [], []);
    if (!r.ok) return null;
    const authors = Engine.relayRules().blob.authorsOf(team, t.rt), list = Passed.listOf(r.passed, authors, t.rt, x.open.public, (catalog) => Answers.answersKey(x.open, t.team, catalog), Passed.keysKept(homes));
    return Passed.heardEach(homes, list, authors, clock(), (h, e) => say("team " + t.team + ": what was passed on of " + h.catalog + " could not be read - " + String(e && e.message || e)));
  }
  /* The team's server asked only where something was passed on, here or on another computer of this leader. */
  const passedAny = (team, homes) => homes.some((h) => { try { return Passed.anyPassed(h.home); } catch { return false; } }) || (Array.isArray(team.answers) && team.answers.some((a) => a && a.p));
  async function passedAt(team, catalog) {
    const t = Store.relayTeams(d.teamsFile).find((w) => w.team === team), x = opened(), now = t && x ? await relayTeamIn(t) : null;
    const h = now ? Answers.homesOf(d.teamsFile, team).find((y) => y.catalog === catalog) : null;
    return h ? { t, x, now, h, row: Engine.relayRules().blob.authorsOf(now, t.rt).find((r) => r.catalog === catalog) || null } : null;
  }
  /* The one press: {ok: true, ids} once the server has every item, else {ok: false, reason} with everything where it was. `reason` is "gone" where no
     permission of the author's stands, what itemsFor says, "unreached" without an answer, or the server's own. */
  const passOn = (team, catalog, pick) => passedTurn(team, () => passOnNow(team, catalog, pick), UNREACHED), passBack = (team, catalog, ids) => passedTurn(team, () => passBackNow(team, catalog, ids), UNREACHED);
  async function passOnNow(team, catalog, pick) {
    const at = await passedAt(team, catalog);
    if (!at) return { ok: false, reason: "key" };
    const { t, x, now, h, row } = at;
    if (passedUnread(h.home).length) return { ok: false, reason: "record" }; /* plant:pa-record */
    if (!row) return { ok: false, reason: "gone" }; /* plant:pa-standing */
    const key = Answers.answersKey(x.open, team, catalog), made = await Passed.itemsFor(h.home, pick, { key, offer: row.by.id, folder: t.folder, teamKeys: { [team]: keysOf(team) } });
    if (made.why) return { ok: false, reason: made.why };
    /* One whose sending was never heard of goes again only once the server has said how it stands: it may have it, or another computer of this leader taken it back. */
    if (Passed.unheardAny(h.home, made.items.map((i) => i.id)) && (await passedHeard(t, x, now, [h]).catch(() => null)) === null) return { ok: false, reason: "unreached" }; /* plant:pa-hear-first */
    const ready = Passed.prepared(h.home, made.items, row.by, key, clock());
    if (ready.why) return { ok: false, reason: ready.why };
    /* A press of several items, cut in calls: what went before one that failed is with the author, and the refusal counts it. */
    const went = () => made.items.filter((i) => Passed.sentAll(h.home, [i.id])).length, failed = (why) => Object.assign({ ok: false }, why, went() ? { went: went(), of: made.items.length } : {}); /* plant:pa-went */
    for (const part of Passed.cut(ready.send)) {
      let r = null;
      try { r = await passedCall(t, x, part, []); } catch (e) { r = null; say("team " + t.team + ": passing on did not go through - " + String(e && e.message || e)); }
      if (r && !r.ok) say("team " + t.team + ": passing on refused - " + r.status + " " + r.reason);
      /* Another computer of this leader passed the very same on: the server has it, sealed there. */
      if (r && !r.ok && r.reason === "superseded") r = await passedCall(t, x, [], []).catch(() => null);
      if (!r || !r.ok) return failed({ reason: !r || !r.status ? "unreached" : r.reason, said: r && r.reason === "seat-lapsed" ? r.said : "" }); /* plant:pa-said-first */
      await passedHeard(t, x, now, [h], r);
    }
    return Passed.sentAll(h.home, made.items.map((i) => i.id)) ? { ok: true, ids: made.items.map((i) => i.id) } : failed({ reason: "refused" });
  }
  /* Taken back while the author has not answered: {ok: true}, or "answered" where they have. */
  async function passBackNow(team, catalog, ids) {
    const at = await passedAt(team, catalog), unreached = { ok: false, reason: "unreached" };
    if (!at) return { ok: false, reason: "key" };
    const { t, x, now, h } = at;
    if (passedUnread(h.home).length) return { ok: false, reason: "record" };
    const before = await passedHeard(t, x, now, [h]).catch(() => null);
    if (before === null) return unreached;
    if (Passed.answeredAny(h.home, ids)) return { ok: false, reason: "answered" }; /* plant:pa-back-answered */
    const r = await passedCall(t, x, [], ids).catch(() => null);
    if (!r || !r.ok) return !r || !r.status ? unreached : { ok: false, reason: r.reason };
    /* Answered between the look and the call: the server keeps the answer, and its list has it. */
    await passedHeard(t, x, now, [h], r);
    if (Passed.answeredAny(h.home, ids)) return { ok: false, reason: "answered" }; /* plant:pa-back-crossed */
    Passed.takenBack(h.home, ids);
    return { ok: true };
  }
  /* Whether the licence service has an offer as over, told now where it has not. */
  async function offerOver(id, offers) {
    const said = (offers || []).find((o) => o.offer === id);
    if (said && said.ended) return true; /* plant:au-over-listed */
    try { return typeof d.stopOffer === "function" && await d.stopOffer(id) === true; } catch { return false; }
  }
  /* The catalog's file moved to the one name its author writes to, where the team had it under another. */
  function placeAt(t, r) {
    const here = Authored.standing(t.folder, r.catalog, keysOf(t.team));
    if (!here || here.name === r.file) return;
    writeWhole(path.join(t.folder, r.file), here.raw);
    fs.unlinkSync(path.join(t.folder, here.name));
  }
  /* This computer's record of one such catalog, made where the leader said yes on another computer of theirs. One settled here stays so until
     another offer of that catalog comes. */
  function keepBook(t, catalog, more, offer) {
    const was = Authored.readBook(d.teamsFile, t.team, catalog), named = offer ? { name: offer.name || (was && was.name) || "", author: offer.author || (was && was.author) || "" } : {};
    if (was && was.done && (!more.offer || more.offer === was.offer)) return; /* plant:au-done-kept */
    const next = Object.assign({ catalog, name: "", author: "", kept: [] }, was && !was.done ? was : {}, named, more);
    /* Named with its offer, the catalog is let in now: how an earlier offer ended, and what was answered to it, is over. */
    if (more.offer) { delete next.ended; if (was && was.offer !== more.offer) delete next.ask; } /* plant:au-stands-again */
    if (!was || JSON.stringify(was) !== JSON.stringify(next)) Authored.writeBook(d.teamsFile, t.team, next);
  }
  /* What another computer of this leader has settled is not asked here again: a permission it took out as the leader's own stop, an offer it
     declined, one over before anybody said yes to it, and one over whose catalog now stands under the leader's signature. */
  function dropSettled(t, rows, offers) {
    for (const b of Authored.booksOf(d.teamsFile, t.team)) {
      if (b.done || rows.some((r) => r.catalog === b.catalog)) continue;
      const said = (offers || []).find((o) => o.offer === b.offer), here = b.ended && b.kept.some((k) => !k.lead) ? Authored.standing(t.folder, b.catalog, keysOf(t.team)) : null;
      if ((said && said.ended && (!said.accepted || said.by === "leader")) || (here && byLead(here.doc))) Authored.dropBook(d.teamsFile, t.team, b.catalog); /* plant:au-settled-elsewhere */
      else if (said && said.ended && !b.ended) keepBook(t, b.catalog, { ended: { at: Math.floor(clock()), by: said.by } });
    }
  }
  /* The revision each such catalog has in the mirror now, kept where it is not yet: what stood there before an author's first, and any this
     computer took while its record was not there. */
  function keepStanding(t) {
    for (const b of Authored.booksOf(d.teamsFile, t.team)) {
      const here = b.done ? null : Authored.standing(t.folder, b.catalog, keysOf(t.team));
      if (here) Authored.keepRevision(d.teamsFile, t.team, b.catalog, here.text, here.raw, byLead(here.doc));
    }
  }
  /* An author's revision as the channel opened it: sealed under the team's key as every edition is, and kept. */
  function sealTaken(t, text) {
    const epoch = mirrorEpoch(t.folder, null, t.team), key = epoch ? keysOf(t.team)[epoch] : null;
    if (!key) return null;
    const sealed = JSON.stringify(Engine.sealRules().sealCatalog(key, t.team, epoch, text), null, 1) + "\n";
    try { const id = JSON.parse(text).id; keepBook(t, id, {}); Authored.keepRevision(d.teamsFile, t.team, id, text, sealed, false); }
    catch (e) { say("team " + t.team + ": a revision taken could not be kept to go back to - " + String(e && e.message || e)); }
    return sealed;
  }
  /* THE LEADER STOPS AN AUTHOR, or settles what stands once one is over: the revision kept before the present one (`how` "back"), or the present
     one ("keep"), signed by the leader, takes the catalog's place, then the permission leaves the team file. The record stays, `done`, with which
     one it was, until the server and the licence service have both been told (authorDuties), so a stop made offline or cut short is finished
     with the same; the service is told here first, so this leader's other computers hear it as soon. {ok: true, rev}, or {ok: false, reason}. */
  async function stopAuthor(team, catalog, how) {
    const t = Store.relayTeams(d.teamsFile).find((w) => w.team === team), x = opened(), secret = d.secret ? d.secret() : "";
    if (!t || !x || !secret) return { ok: false, reason: "key" };
    keepStanding(t);
    const seen = Authored.readBook(d.teamsFile, team, catalog), here = () => Authored.standing(t.folder, catalog, keysOf(team));
    if (!seen || seen.done) return { ok: false, reason: "gone" };
    /* Settled by what the page showed; then what the author sent since is taken, so that the leader's own goes over it and is not refused for it. */
    const c = Authored.choices(seen, here());
    if (!seen.stop && how !== "back" && c.now && !c.keep) return { ok: false, reason: "below" };
    await caughtUp(t); /* plant:au-stop-caught-up */
    keepStanding(t);
    const book = Authored.readBook(d.teamsFile, team, catalog), now = here();
    if (!book || book.done) return { ok: false, reason: "gone" };
    const pick = seen.stop || (how === "back" ? c.back && c.back.sig : c.now ? c.now.sig : now && now.doc.sig ? String(now.doc.sig.value) : "");
    const kept = seen.kept.concat(book.kept).find((k) => k.sig === pick) || null;
    if (now && !kept) return { ok: false, reason: "gone" };
    const next = Object.assign({}, book, { stop: pick || "", kept: kept ? [kept] : [] });
    delete next.ask;
    if (kept && !(await putSigned(t, next, x))) return { ok: false, reason: "gone" };
    await teamWrite(team, () => rewriteTeam(t, secret, (fresh) => {
      const rows = (Array.isArray(fresh.authors) ? fresh.authors : []).filter((r) => r && r.catalog !== catalog);
      return rows.length === (fresh.authors || []).length ? null : withAuthors(fresh, rows); /* plant:au-stop */
    }));
    Authored.writeBook(d.teamsFile, team, Object.assign(next, { done: true }));
    await offerOver(next.offer, null); /* plant:au-stop-told */
    return { ok: true, rev: kept ? kept.rev : null };
  }
  /* The revision a stop settled on, signed by the leader, at the catalog's place in the mirror; false where it does not open here. */
  async function putSigned(t, book, x) {
    const had = await relayTeamIn(t), key = had ? keysOf(t.team)[had.epoch] : null, kept = book.kept[0];
    const text = key && kept ? Authored.openedText(kept.sealed, keysOf(t.team)) : "", signed = text ? await Authored.signedByLead(text, x.open) : null;
    if (!signed) return false;
    await teamWrite(t.team, () => {
      const here = Authored.standing(t.folder, book.catalog, keysOf(t.team));
      writeWhole(path.join(t.folder, here ? here.name : Authored.authorFile(book.catalog, book.name)), JSON.stringify(Engine.sealRules().sealCatalog(key, t.team, had.epoch, signed), null, 1) + "\n"); /* plant:au-put-back */
    });
    return true;
  }
  const byLead = (doc) => { const read = readKeyFile(d.keyFile); return !!read && signatureHolds(doc, read.public); };

  /* WHOSE REQUEST THE RELAY HOLDS AS TAKEN BACK, read from the relay itself on the lead's own session: every blob it still serves,
     from the start of the team's sequence. A blob carrying `pub` is a desk's upload by its invitation, and the pin takes a deletion
     there only as that desk's own request taken back (admitWithdraw: the key the invitation's session bound, superseding the very
     request it asked with, the key not enrolled). So a desk whose newest such blob is a deletion has withdrawn and not asked again.
     The relay serves the deletion until its keep ends, the same keep that holds the key withdrawn, so this is found whatever order
     the watch, the channel and the book's dates met in, and whatever this Studio fetched or missed (G1 of the test architect's
     triage). The relay's "used" is never read as a withdrawal (H1). What the relay lists is only where to look: nothing is taken
     from it until the desk's own proof is read (proved, below). {session, metas}, `metas` a Map of desk key id to the header of
     that desk's newest such deletion as listed, or null where the relay does not answer. */
  async function withdrawalsAt(call) {
    const session = await leadSession(call);
    if (!/^[0-9a-f]{64}$/.test(session)) return null;
    const newest = new Map();
    let seq = 0;
    for (let round = 0; round < 1000; round++) {
      const r = await get(call.request, base(call.url) + "/t/" + call.rt + "/since/" + seq, { authorization: "Bearer " + session });
      if (r.status !== 200 || !Array.isArray(r.json)) return null;
      for (const e of r.json) {
        if (!e || !Number.isSafeInteger(e.seq) || !e.meta || typeof e.meta !== "object") continue;
        if (e.seq > seq) seq = e.seq;
        const m = e.meta;
        if (typeof m.pub === "string" && DESK_KEY.test(String(m.writer))) newest.set(String(m.writer), m); /* plant:e4s-evidence */
      }
      if (r.json.length < SINCE_PAGE) break;
    }
    return { session, metas: new Map(Array.from(newest).filter(([, m]) => m.del === true)) };
  }

  /* THE DESK'S OWN PROOF THAT IT TOOK ITS REQUEST BACK (H2 of the test architect's read of 4df646e). The signed roster is what
     keeps membership from resting on the relay, so a desk comes off it only on what the desk itself signed: the deletion's bytes,
     fetched, verified under the very key the roster holds for that desk (the header's `pub` must be that key, and the upload
     signature over the blob's own header fields and ciphertext must hold under it), and opened under a seal of an invitation the
     door binds to that desk, to read that it deletes that desk's own request, desks/<id>/join.json. Neither the listed `del` nor
     anything else the relay says counts: the signature does not cover `del`, so a request relabelled a deletion is read as the
     request it is. The deletion's signed `supersedes` must name the request that desk last asked with as this Studio fetched it
     (markAsked), so an old withdrawal served again after the desk asked anew is not taken, whatever the mirror holds since. And the
     request must be gone from the mirror the channel keeps, caught up before. True only on all of these. */
  /* The later of two asked records by (epoch, counter), the same forward-only rule markAsked keeps. */
  function laterAsked(a, b) {
    if (!a) return b || null;
    if (!b) return a;
    const aEpoch = Number(a.epoch) || 0, bEpoch = Number(b.epoch) || 0;
    if (bEpoch > aEpoch) return b;
    if (bEpoch === aEpoch && (Number(b.counter) || 0) > (Number(a.counter) || 0)) return b;
    return a;
  }

  /* The key a door request and its withdrawal are sealed under (the pinned doorSealKey), from the lead's box and the box the roster names
     for the desk, which the withdrawal's header must repeat; null where the entry is no door's or the lead's box is not open. */
  function doorSealOf(call, entry, m) {
    const x = opened(), box = entry && entry.desk ? String(entry.desk.box || "") : "";
    if (!x || !x.box || !entry || entry.door !== "auto" || !/^[0-9a-f]{64}$/.test(box) || m.box !== box) return null;
    const dh = agreeFrom(x.box)(box);
    return dh ? Engine.relayRules().channel.doorSealKey(dh, { rt: call.rt, leadKeyId: call.open.keyId, leadBox: x.box.public, deskKeyId: String(m.writer), deskBox: box }) : null;
  }

  async function proved(t, call, session, entry, m) {
    const B = Engine.relayRules().blob;
    const id = String(entry.desk.id), pub = String(entry.desk.key || "");
    if (m.writer !== id || m.pub !== pub || !/^[0-9a-f]{32}$/.test(String(m.id))) return false;
    /* Only a withdrawal of the request that desk last asked with, as this Studio fetched it signed: an older withdrawal served again
       after the desk asked anew supersedes an older request and takes no one off. */
    const asked = laterAsked(Store.askedOf(d.teamsFile, t.team, id), entry && entry.asked ? entry.asked : null); /* plant:sc-asked */
    if (!asked || m.supersedes !== asked.id) return false; /* plant:rp-supersedes */
    if (fs.existsSync(path.join(t.folder, "desks", id, "join.json"))) return false;
    const res = await call.request("GET", base(call.url) + "/t/" + call.rt + "/b/" + m.id, { authorization: "Bearer " + session });
    if (!res || res.status !== 200) return false;
    const ct = Buffer.from(res.bytes || []);
    /* A desk let in at the standing door sealed its request under the key its box and the lead's make. */
    const door = doorSealOf(call, entry, m);
    const seals = door ? [door] : [];
    for (const seal of seals) {
      const r = B.openBlob({ relayTeamId: call.rt, blob: { id: m.id, epoch: m.epoch, supersedes: m.supersedes == null ? null : m.supersedes,
        writerKeyId: id, counter: m.counter, nonce: m.nonce, signature: m.sig, ciphertext: ct },
        trust: { desks: [{ deskId: id, keyId: id, public: pub }] }, epoch: m.epoch, counters: {}, teamKey: seal });
      if (!r || !r.ok) continue; /* plant:e4s-signed */
      if (r.kind === "delete" && String(r.path).toLowerCase() === ("desks/" + id + "/join.json").toLowerCase()) return true; /* plant:e4s-proof */
    }
    return false;
  }

  /* THE DESKS WHOSE REQUEST WAS TAKEN BACK AT THE RELAY (E4 of relay-life-h345), after the relay refused a set that would enrol one
     of their keys as withdrawn; the refusal names no key. The channel is caught up first, so the withdrawal reaches the mirror where
     a seal still opens it. Then each desk on the roster the relay lists as withdrawn (withdrawalsAt) whose own proof holds (proved)
     is taken off the signed roster, at the same key number, since its key was never enrolled. Answers the team as written, or null where
     none is found, the relay does not answer, or the signing key does not open; the refusal then stands and the next sync asks
     again. */
  const withdrawnSaid = new Set();
  async function withdrawnOff(t, call, team) {
    const secret = d.secret ? d.secret() : "";
    if (!secret) return null;
    const c = channels.get(t.team);
    if (c) { try { c.ch.kick(); await c.ch.idle(); } catch { /* what was fetched before stands */ } }
    let held = null;
    try { held = await withdrawalsAt(call); } catch { held = null; }
    if (!held || !held.metas.size) return null;
    const off = [];
    const provedOf = async (e) => { try { return await proved(t, call, held.session, e, held.metas.get(e.desk.id)); } catch { return false; } };
    for (const e of team.roster || []) {
      if (e && e.desk && held.metas.has(e.desk.id) && await provedOf(e)) off.push(e.desk.id); /* plant:e4s-taken */
    }
    if (!off.length) return null;
    const written = await teamWrite(t.team, () => rewriteTeam(t, secret, (fresh) => {
      let next = fresh;
      for (const id of off) if ((next.roster || []).some((e) => e && e.desk && e.desk.id === id)) next = withoutDesk(next, id);
      return next === fresh ? null : next;
    }));
    if (!written) return null;
    for (const id of off) {
      say("team " + t.team + ": desk " + id + " took its request back at the server, so it was not let in.");
    }
    return written;
  }

  /* The lead's answer to one desk's request, written on the team's own channel (the pinned channel's writeAnswer): `spec`
     {inv, deskId, deskBox, answer}, the lead's box added here from the key the channel agrees with. {ok: true}, or the
     channel's own refusal as it said it (replay-counter on a second write; the relay not answering). */
  async function answerOn(team, spec) {
    const c = channels.get(team), x = opened();
    if (!c || !x || !x.box) return { ok: false, reason: "channel", said: "The connection to the server for this team is not running, or the signing key does not open." };
    try {
      await c.ch.idle();
      return await c.ch.writeAnswer(Object.assign({}, spec, { leadBox: x.box.public })); /* plant:s922-write */
    } catch (e) { return { ok: false, reason: "fault", said: String(e && e.message || e) }; }
  }


  /* THE DOOR REQUESTS THE WATCH REFUSED: each dropped at the relay by the lead's signed invites call, in
     its dropDoor list, which takes only a door request and ends that request's session; a desk refused so asks again by a new request once it may. Each id is sent
     once while this runner runs, and a refusal is asked again at the next look. */
  const doorsDropped = new Set(), doorTries = new Map(), unservedTold = new Set(), DOOR_TRIES = 3;
  async function dropDoors(team, desks) {
    const t = Store.relayTeams(d.teamsFile).find((w) => w.team === team), x = opened();
    if (!t || !x) return { ok: false, reason: "key", said: "The signing key does not open on this computer, so nothing is sent yet." };
    /* Each desk's request by the id the relay served for it when this computer fetched the request, never the id the desk's own file
       names; a desk whose request was not fetched here has none, nothing is dropped for it, and it is named in the answer once. */
    const asked = [].concat(desks || []).map(String).filter((i) => DESK_KEY.test(i)).map((i) => ({ desk: i, door: (() => { const a = Store.askedOf(d.teamsFile, team, i); return a && RT_RE.test(String(a.door)) ? a.door : ""; })() }));
    const unserved = asked.filter((x) => !x.door && !unservedTold.has(team + "|" + x.desk)).map((x) => x.desk); /* plant:dr-unserved */
    for (const x of unserved) unservedTold.add(team + "|" + x); /* plant:dr-told */
    for (const x of asked) if (x.door) unservedTold.delete(team + "|" + x.desk); /* plant:dr-clear */
    const fresh = Array.from(new Set(asked.map((x) => x.door).filter((i) => i && !doorsDropped.has(team + "|" + i))));
    /* A door id done, by a drop the relay confirmed or at the last look, leaves the desks the watch judges (Store.askedDoorDesks). */
    const done = (i) => { for (const x of asked) if (x.door === i) Store.markAskedDone(d.teamsFile, team, x.desk, i); };
    if (!fresh.length) return { ok: true, dropped: [], unserved };
    const r = await invites({ url: t.url, rt: t.rt, open: x.open, request: relayCall, t: Math.floor(clock()), seat: d.seat, leadRole: d.leadRole }, fresh); /* plant:a4-door-drop */
    if (!r.ok) return r;
    /* Only an id the relay says it dropped is done; one it did not hold is asked again at the next look, DOOR_TRIES looks in all, and
       then said once and left, since a request that expired is not held by any later look. */
    for (const i of fresh) {
      const key = team + "|" + i;
      if (r.dropped.indexOf(i) >= 0) {
        doorsDropped.add(key);
        done(i); /* plant:dr-pruned */
        continue;
      }
      const n = (doorTries.get(key) || 0) + 1;
      doorTries.set(key, n);
      if (n >= DOOR_TRIES) { /* plant:dr-giveup */
        doorsDropped.add(key);
        done(i); /* plant:dr-giveup-pruned */
        say("team " + team + ": the request " + i + " was not held by the server at " + n + " looks, so it is left.");
      }
    }
    return Object.assign({}, r, { dropped: r.dropped.filter((i) => fresh.indexOf(i) >= 0), unserved });
  }

  /* THE DOORS AT THE LICENCE SERVICE (board 980, the door-finding): after each sync, the teams
     whose standing door this key holds open at the relay (`door`, which keepDoor posts only while the lead is signed in) are set at
     the service through d.serviceDoors, each {team, rt, url, keyId, box}, so that a desk the licence certifies is handed them and a
     new computer finds its team with no invitation. Set only when the set differs from the one the service last took in this run;
     once a run, at its first sync, where this key ever held a door (so a door closed while Studio was shut is cleared there), and
     never where it held none, so a Studio that never signed in sends nothing. A DOOR GOES ONLY BY NAME: a team this computer knows
     and whose door it closed (handed over, taken or withdrawn at the relay, or signed out) is named as closed, once a run; a door the
     service holds of a team this computer does not know was set by another computer under the same key, and stands. A team ended is
     told to the service as ended (shell/main.js endsTell). A key whose id is not its canonical one (a chosen id) sets nothing,
     since the service takes no id but that. A refusal or no answer is quiet and asked again at the next sync.
     NO TEAM'S DOOR IS DROPPED FOR ANOTHER'S. The service holds at most
     SERVICE_DOORS doors for one key, its computers' together, and passes over one past them. A Studio may lead more teams than that (no fixed number
     caps them here; the relay holds 25 for one key, TEAM_COUNT_SAID), and a restore adds the teams of a key backup (shell/main.js
     relaysBack), so past it the doors kept are the ones the service already took in this run, then the teams in the order this Studio came to hold them (the
     teams file's own order), never the order of their ids, where a new team sorting early took an old team's place. A door left
     out is said, once for each set left out, and it is set the moment a place frees: one the service passed over is asked again at
     each sync, since another computer may have closed one. */
  let serviceDoorsTaken = null, serviceDoorsHeld = new Set(), serviceDoorsLeft = "", serviceDoorsShut = new Set();
  /* After a sign-in: the service may have let this key go since it took the doors, and deleted them with it, so the next sync sets them again. */
  function doorsAgain() { serviceDoorsTaken = null; } /* plant:sd-again */
  /* The doors the licence service takes in one lead's set (service/licence/core.mjs DOORS_PER_LEAD); tests/relay-studio.mjs rsm9c holds
     the two equal. */
  const SERVICE_DOORS = 16;
  const SERVICE_CLOSED = 64; /* the teams one set may name as closed there (DOORS_CLOSED) */
  const DOOR_URL_SHAPE = /^https:\/\/[a-z0-9.-]+(?::[0-9]{1,5})?(?:\/[A-Za-z0-9._~-]+)*\/?$/;
  async function keepServiceDoors() {
    if (typeof d.serviceDoors !== "function") return;
    const x = opened();
    if (!x || !x.box || x.open.keyId !== keyIdFor(x.open.public)) return; /* plant:sd-key-id */
    const teams = Store.relayTeams(d.teamsFile), mine = x.open.public + ":";
    const eligible = teams.filter((t) => t.created && !t.taken && !t.revoked && (!t.lead || t.lead === x.open.public)
      && t.door.startsWith(mine) && /:[0-9a-f]/.test(t.door) /* plant:sd-open */
      && t.url.length <= 256 && DOOR_URL_SHAPE.test(t.url)
      && doorRelayExact(t.url)) /* plant:rts-door */
      .map((t) => ({ team: t.team, rt: t.rt, url: t.url, keyId: x.open.keyId, box: x.box.public }));
    const ranked = eligible.filter((t) => serviceDoorsHeld.has(t.team)).concat(eligible.filter((t) => !serviceDoorsHeld.has(t.team))); /* plant:m9-doors-held */
    const doors = ranked.slice(0, SERVICE_DOORS).sort((a, b) => (a.team < b.team ? -1 : a.team > b.team ? 1 : 0));
    const past = ranked.slice(SERVICE_DOORS).map((t) => t.team);
    const leftOut = (ids) => {
      const left = ids.slice().sort();
      const leftSaid = "the licence service keeps the doors of at most " + SERVICE_DOORS + " teams for one signing key, so the door of team "
        + left.join(", team ") + " is not set there and a new computer finds it only by an invitation; it is set once another team's door closes";
      if (left.join(",") === serviceDoorsLeft) return;
      serviceDoorsLeft = left.join(",");
      if (left.length) say(leftSaid); /* plant:m9-doors-said */
    };
    for (const t of eligible) serviceDoorsShut.delete(t.team);
    const closed = teams.filter((t) => t.door.startsWith(mine) && (t.door === mine || t.taken || t.revoked || (t.lead && t.lead !== x.open.public)) /* plant:sd-closed */
      && !serviceDoorsShut.has(t.team)).map((t) => t.team).sort().slice(0, SERVICE_CLOSED);
    const now = mine + JSON.stringify(doors);
    if (!closed.length && now === serviceDoorsTaken) { leftOut(past); return; } /* plant:sd-once */
    if (!closed.length && !doors.length) return; /* plant:sd-never */
    let r = null;
    try { r = await d.serviceDoors(doors, closed); } catch { r = null; }
    const passed = r && r.ok === true && Array.isArray(r.passed) ? r.passed : [], why = (w) => passed.filter((p) => p && p.why === w).map((p) => String(p.team));
    const full = why("full"), later = why("later");
    leftOut(past.concat(full));
    if (!r || r.ok !== true) return; /* plant:sd-taken */
    serviceDoorsHeld = new Set(doors.map((t) => t.team).filter((id) => !passed.some((p) => p && p.team === id)));
    for (const id of closed) if (!later.includes(id)) serviceDoorsShut.add(id);
    serviceDoorsTaken = full.length ? null : now; /* plant:sd-full */
  }

  /* The teams this runner is for, and the channels of any other stopped. */
  const teamsServed = () => Store.relayTeams(d.teamsFile).filter((t) => typeof d.serves !== "function" || d.serves(t));
  async function letGo() {
    const want = new Set(teamsServed().map((t) => t.team));
    for (const [team, c] of Array.from(channels)) if (!want.has(team)) { channels.delete(team); await c.ch.stop(); }
  }
  /* `o.askTaken`: a team marked taken is asked again at this sync (Check now). */
  let asking = false;
  async function sync(o) {
    muted.clear();
    asking = !!(o && o.askTaken); /* plant:rr-ask */
    /* `d.serves`: which teams it is for, where a Studio runs one for each of several signing keys (runnersJoined). */
    const teams = teamsServed(), out = [];
    await letGo();
    for (const t of teams) {
      /* A TEAM THIS BUILD DOES NOT REACH (on the test service build's relay): nothing is called for it, no
         channel runs and no door is set for it (keepServiceDoors), and the Desks screen says so (syncNote "elsewhere", the
         copywriter's words); its record, key and mirror are left as they are (tests/relay-studio.mjs rts1). A team this build
         reaches drops that line at once, whatever its look then brings. */
      if (!relayReached(t.url)) { /* plant:rts-elsewhere */
        const held = channels.get(t.team);
        if (held) { channels.delete(t.team); await held.ch.stop(); }
        if (t.syncNote !== "elsewhere") { writeSyncNote(t.team, "elsewhere", 0); say("team " + t.team + ": its server is not one this build reaches, so nothing is sent for it"); }
        out.push({ team: t.team, ok: false, reason: "elsewhere" });
        continue;
      }
      if (t.syncNote === "elsewhere") writeSyncNote(t.team, "", 0); /* plant:rts-elsewhere-clear */
      try { fs.mkdirSync(t.folder, { recursive: true }); } catch (e) { say("the folder for the team's files on this computer " + t.folder + " could not be made - " + e.message); continue; }
      beginLook(t.team);
      let r;
      try { r = await duties(t); } catch (e) { r = { ok: false, reason: "fault", said: String(e && e.message || e) }; }
      if (sayRefusal(seatSaid, t.team, r)) say("team " + t.team + ": " + r.said);
      seatAskedAgain(d, t.team, r);
      const c = channels.get(t.team);
      /* A team whose place another key holds runs no channel. */
      if (r.taken || r.reason === "lead-unread" || r.reason === "team-count") { if (c) { channels.delete(t.team); await c.ch.stop(); } out.push(Object.assign({ team: t.team }, r)); continue; }
      const open = await openChannel(t);
      if (open.c && !open.started) { open.c.ch.kick(); armFinish(t.team, open.c.ch); }
      out.push(Object.assign({}, r, { team: t.team }));
    }
    await keepServiceDoors();
    return out;
  }

  /* Whether the relay has taken every file this key owes the team: the team file and all beside it at the root.
     One the relay refused is not owed again until it changes, and is not taken either. */
  function allSent(team) {
    const p = programOf(team), x = opened(), t = Store.relayTeams(d.teamsFile).find((w) => w.team === team);
    if (!p || !x || !t || !p.teamInStep()) return false;
    if (p.owed({ place: "root" }, { mine: x.open.keyId, agree: x.box ? agreeFrom(x.box) : null, inviteKeys: [] }).length) return false; /* plant:rk-all-sent */
    return !refusedAt(team);
  }
  /* Whether the relay refused a file at the team's root that stands there still. */
  function refusedAt(team) {
    const p = programOf(team), t = Store.relayTeams(d.teamsFile).find((w) => w.team === team);
    if (!p || !t) return false;
    const apart = new Set(p.keptApart()), refused = p.state().refused;
    return fs.readdirSync(t.folder).some((n) => /\.(ec|json)$/i.test(n) && !apart.has(n) && !!refused[Engine.relayRules().channel.pathKey(n)]);
  }

  return {
    sync,
    letGo,
    allSent,
    refusedAt,
    channel: (team) => (channels.has(team) ? channels.get(team).ch : null),
    idle: async () => { for (const c of channels.values()) await c.ch.idle(); },
    answer: answerOn,
    stopAuthor, passOn, passBack,
    authors: (team) => authorRows.get(team) || [],
    dropDoors,
    editAgain,
    doorsAgain,
    request: relayCall,
    stopTeam: async (team) => { const c = channels.get(team); if (c) { channels.delete(team); await c.ch.stop(); } },
    stop: async () => { const all = Array.from(channels.values()); channels.clear(); for (const c of all) await c.ch.stop(); },
  };
}

/* ONE STUDIO, SEVERAL SIGNING KEYS: `main` the runner of the key in place, and one made by `make(former)` for each former key that still leads a
   team, as formers() names them; `leadOf(team)` the public half of the key a team is led by. Everything asked of one team goes to the
   runner of its key, so the shell speaks to all of them as to one. */
function runnersJoined(main, make, leadOf) {
  const more = new Map();
  const of = (team) => more.get(leadOf(team)) || main, all = () => [main].concat(Array.from(more.values()));
  return {
    formers(list) {
      for (const f of list) if (!more.has(f.pub)) more.set(f.pub, make(f));
      for (const pub of Array.from(more.keys())) if (!list.some((f) => f.pub === pub)) { const r = more.get(pub); more.delete(pub); r.stop().catch(() => {}); }
    },
    /* A team that changed its key leaves the one runner before the other opens its mirror. */
    sync: async (o) => { let out = []; for (const r of all()) await r.letGo(); for (const r of all()) out = out.concat(await r.sync(o)); return out; },
    channel: (team) => of(team).channel(team),
    idle: async () => { for (const r of all()) await r.idle(); },
    allSent: (team) => of(team).allSent(team),
    refusedAt: (team) => of(team).refusedAt(team),
    answer: (team, ...a) => of(team).answer(team, ...a),
    stopAuthor: (team, ...a) => of(team).stopAuthor(team, ...a),
    passOn: (team, ...a) => of(team).passOn(team, ...a),
    passBack: (team, ...a) => of(team).passBack(team, ...a),
    authors: (team) => of(team).authors(team),
    dropDoors: (team, ...a) => of(team).dropDoors(team, ...a),
    editAgain: (team, ...a) => of(team).editAgain(team, ...a),
    doorsAgain: () => main.doorsAgain(),
    request: main.request,
    stopTeam: async (team) => { for (const r of all()) await r.stopTeam(team); },
    stop: async () => { for (const r of all()) await r.stop(); },
  };
}

/* The ring a publish wrote at the mirror's root, as a document, or null: on the relay it rides inside the signed team file,
   and the desks read no ring beside it. */
function ringIn(folder) {
  try {
    const g = JSON.parse(fs.readFileSync(ringPath(folder), "utf8").replace(/^﻿/, ""));
    return g && typeof g === "object" && !Array.isArray(g) && Array.isArray(g.keys) ? g : null;
  } catch { return null; }
}

/* ONE CATCH-UP BEFORE A MOVE THAT DROPS A DESK (board 911). The channel has no separate catch-up call: kick runs one
   cycle, which catches up before it flushes, and idle waits until that cycle is done. Where that catch-up finished,
   what the desk stored while trusted is in the mirror before the epoch moves. Where it did not (no session, a listed file
   the channel still holds at idle, the last since page not 200 or not short, or a blob served as anything but 200, 404 or
   410, wherever it stands in the kick), the move is not held, and the lead is told
   that the statistics may leave out what the desk sent since Studio last caught up with it. A listed blob answered 401
   is not judged by that 401: the channel reopens the session and asks again, and that retried call is the answer. */
const CATCH_UP_SAID = "Studio is offline, so the statistics may leave out what this team member sent since Studio last caught up with it.";
const CATCH_UP_SAID_PL = "Studio nie ma połączenia, więc w statystykach może zabraknąć tego, co przyszło od tego członka zespołu, odkąd Studio ostatnio pobrało jego dane.";
/* The GET of this blob after a 401. authed reopens the session and asks once more; the calls between the 401 and that
   GET are the reopen. A since page or a different blob is not the retry, and no retry means the blob was not served. */
function blobRetried(list, i, blobId) {
  let j = i;
  while (j < list.length) {
    const r = list[j], ru = String(r && r.url || "");
    const isGet = !!(r && r.method === "GET");
    const isBlob = isGet && /\/b\/[0-9a-f]{32}$/.test(ru);
    const isSince = isGet && /\/since\/\d+$/.test(ru);
    if (isSince || (isBlob && !ru.endsWith("/b/" + blobId))) return { call: null, next: i };
    j += 1;
    if (isBlob) return { call: r, next: j };
  }
  return { call: null, next: i };
}
/* Whether the calls of one kick are a catch-up that did not finish, in whatever order the channel made them: nothing here
   leans on a blob's GET following its list entry, since the pinned channel holds a desk's listed file and fetches it once
   the list is read (channel.cjs catchUp, landLater). Every GET of a blob whose answer, after a 401's retry, is not 200, 404
   or 410 is a miss wherever it stands; the last since page must be answered 200 with a list, so a page refused with no good
   page after it is a miss; and that last page must be short. A kick whose calls were not noted is a miss. */
function catchUpMissed(calls) {
  if (!Array.isArray(calls)) return true;
  let last = null;
  for (let i = 0; i < calls.length; i++) {
    const c = calls[i], url = String(c && c.url || "");
    if (!(c && c.method === "GET")) continue;
    if (/\/since\/\d+$/.test(url)) { last = c; continue; }
    const blob = /\/b\/([0-9a-f]{32})$/.exec(url);
    if (!blob) continue;
    const answered = c.status === 401 ? blobRetried(calls, i + 1, blob[1]).call : c;
    if (!answered || (answered.status !== 200 && answered.status !== 404 && answered.status !== 410)) return true; /* plant:rs-catch-closed */
  }
  return !last || last.status !== 200 || !Array.isArray(last.json) || last.json.length >= SINCE_PAGE;
}
/* Whether the channel still holds, at idle, a file the relay listed and the mirror lacks: one a catch-up page held for the
   list's end (program.later(), let go only once it landed, was refused, or the relay said it is gone) or a handover held so
   (program.ahead()). The wire cannot show such a file: it may have had no fetch in this kick, or one answered 200 without
   its description (channel.cjs landLater, its stay). A channel that cannot say is taken as holding one. */
function heldAtIdle(ch) {
  const p = ch && ch.program;
  if (!p || typeof p.later !== "function" || typeof p.ahead !== "function") return true;
  const later = p.later(), ahead = p.ahead();
  return !Array.isArray(later) || !Array.isArray(ahead) || later.length > 0 || ahead.length > 0;
}
async function catchUpBeforeMove(runner, teamId) {
  const ch = runner && typeof runner.channel === "function" ? runner.channel(teamId) : null;
  const offline = { ok: false, offline: true, said: CATCH_UP_SAID, saidPl: CATCH_UP_SAID_PL };
  if (!ch) return offline;
  const note = catchNotes.get(ch);
  if (note) { note.seen = []; note.on = true; }
  ch.kick(); /* plant:rs-catch-before */
  await ch.idle();
  const seen = note ? note.seen.slice() : null;
  if (note) note.on = false;
  if (seen && seen.some((c) => c.noTeam)) return Object.assign({ gone: true }, offline);
  /* Past its licence the relay refuses every call of the team but its renewal; while it is read-only, only what writes. */
  if (seen && seen.some((c) => c.why === "team-lapsed" && !(c.method === "PUT" || c.method === "DELETE"))) return Object.assign({ lapsed: true }, offline);
  if (heldAtIdle(ch)) return offline; /* plant:rs-catch-idle */
  const ran = ch.online() && !catchUpMissed(seen); /* plant:rs-catch-held */
  if (!ran) return offline; /* plant:rs-catch-offline */
  return { ok: true, offline: false };
}

/** What this computer knows the relay holds of the team at `folder`, by the channel's own record of what it sent and took: {catalogs, the ids of those at
 *  the root in order; head, whether a head is among it}. A catalog connected and never published is not among them, nor is one the relay never took. */
function relayHolds(folder, team, keys) {
  const C = Engine.relayRules().channel, own = (o, k) => (Object.prototype.hasOwnProperty.call(o, k) ? o[k] : null);
  let st = null, names = [];
  try { st = C.stateOf(JSON.parse(fs.readFileSync(folder + ".json", "utf8")), Date.now()); names = fs.readdirSync(folder); } catch { return { catalogs: [], head: false }; }
  const took = (n) => { const k = C.pathKey(n), s = own(st.sent, k); return (!!s && !s.del) || !!own(st.applied, k); };
  const ids = names.filter((n) => /\.ec$/i.test(n) && took(n)).map((n) => catalogIn(folder, n, keys)).filter((c) => c && (team.catalogs || []).indexOf(c.id) >= 0).map((c) => String(c.id));
  return { catalogs: Array.from(new Set(ids)).sort(), head: took(HEAD_NAME) };
}

/* The channel's record set to read the list from its start. The keys' counters go too, or a file missed the first time would count as a replay beside the
   later ones already taken; the head's time and the team file's own floor stay, so an older one of either is still refused. */
function listAgain(file, writers) {
  const st = JSON.parse(fs.readFileSync(file, "utf8")), c = st.counters || {};
  const counters = Object.fromEntries(Object.keys(c).filter((k) => !writers.some((w) => k.startsWith("c\n" + w + "\n"))).map((k) => [k, c[k]]));
  writeWhole(file, JSON.stringify(Object.assign(st, { seq: 0, counters })));
}

/** THE MIRROR OF A TEAM THE RELAY ALREADY GIVES THE NEW KEY, fetched before that key signs anything more of it. The oldest key's files are read as its own
 *  Studio would read them, under its pin and record, and any a later key sent after them as that key's own, so each is known as sent and is
 *  replaced later, never sent beside the old one. The session is the new key's throughout, since the relay lists nothing to a former one, and nothing
 *  is sent. `o` {row, the team's row; leads, the keys it was handed on through, oldest first and the new one last, as leadOpened opens them; here, that
 *  last one; seat(); keys, the team's keys by number; request; say}. "whole"
 *  where everything the relay lists is here, each catalog the head names, and what the team's row says the relay had taken (`onRelay`, relayHolds); "file" where
 *  one of these is missing, and the list is then read from its start the next time, since the channel never asks again for a file it passed over; "later" for
 *  anything else. */
async function handedMirror(o) {
  const t = o.row, was = o.leads[0].open, ids = o.leads.map((l) => l.open.keyId), none = (status) => ({ status, header: () => null, bytes: Buffer.alloc(0) });
  let more = false, ch = null, lacks = false;
  const read = async (as, later) => {
    const request = async (method, url, headers, body) => {
      if (method !== "GET" && !/\/(hello|session)$/.test(url)) return none(503);
      if (method === "GET" || /\/hello$/.test(url)) {
        const r = await o.request(method, url, headers, body);
        if (!later.length || r.status !== 200 || !/\/since\/\d+$/.test(url)) return r;
        /* A key could write nothing once the relay had the next one, so its files end where a later key's begin. */
        const list = JSON.parse(Buffer.from(r.bytes).toString("utf8")), at = list.findIndex((e) => e && e.meta && later.indexOf(e.meta.writer) >= 0);
        if (at < 0) return r;
        more = true;
        return { status: 200, header: (n) => r.header(n), bytes: Buffer.from(JSON.stringify(list.slice(0, at)), "utf8") };
      }
      const challenge = JSON.parse(Buffer.from(body).toString("utf8")).challenge;
      return o.request(method, url, headers, Buffer.from(JSON.stringify(sessionBody({ rt: t.rt, open: o.here.open, seat: o.seat }, challenge)), "utf8"));
    };
    ch = leadChannel({ rt: t.rt, url: t.url, mirror: t.folder, team: t.team, lead: { keyId: was.keyId, public: was.public }, open: () => as.open,
      agree: (peer) => (as.box ? agreeFrom(as.box)(peer) : null), box: () => (as.box ? as.box.public : ""), keyFor: (e) => o.keys[e] || null,
      sealEpoch: () => null, request, connect: () => null, say: o.say, watch: false });
    ch.start();
    const up = await catchUpBeforeMove({ channel: () => ch }, t.team);
    await ch.stop();
    /* A file of any of the keys sealed under a team key not held here waits for it. */
    return up.ok === true && !ch.program.pending().some((p) => ids.indexOf(p.writer) >= 0 && !o.keys[p.epoch]);
  };
  try {
    for (let i = 0; i === 0 || (more && i < ids.length); i++) { more = false; if (!(await read(o.leads[i], ids.slice(i + 1)))) return "later"; }
    const team = teamInMirror(t.folder), leads = o.leads.map((l) => l.open.public), late = ch.program.state().heldHead;
    if (!team) { lacks = true; return "file"; }
    const here = catalogFiles(t.folder).map((n) => catalogIn(t.folder, n, o.keys)).filter(Boolean); /* plant:ka-arrived */
    const named = headNamed(t.folder, team, leads).concat(late ? headNamed(t.folder, team, leads, late.body) : []);
    const known = t.onRelay || { catalogs: [], head: false }, sure = known.catalogs.filter((id) => (team.catalogs || []).indexOf(id) >= 0);
    lacks = !named.every((e) => (team.catalogs || []).indexOf(e.catalog) < 0 || here.some((c) => c.id === e.catalog && c.rev >= e.rev));
    if ((known.head && sure.length && !named.length) || !sure.every((id) => here.some((c) => c.id === id))) lacks = true; /* plant:rk-left-out */
    return lacks ? "file" : "whole";
  } catch (e) {
    o.say("the team's files could not be fetched - " + String(e && e.message || e));
    return "later";
  } finally {
    if (ch) await ch.stop();
    if (lacks) listAgain(t.folder + ".json", ids); /* plant:rk-list-again */
  }
}

/** "joined" for each desk the watch let in at the team's standing door (board 980, A4): `o` {team, doors}, `doors` watchAdmit's
 *  ({desk, door, box}), each answer written at the relay's id its request named, sealed to the box it signed, as an invitation's.
 *  Nothing is dropped: enrolment ends that request's session. The refusals, each with its reason; empty where all went. */
async function answerDoors(runner, o) {
  const x = o || {}, refused = [];
  if (!runner || typeof runner.answer !== "function") return refused;
  for (const g of Array.isArray(x.doors) ? x.doors : []) {
    if (!g || !RT_RE.test(String(g.door)) || !DESK_KEY.test(String(g.desk)) || !/^[0-9a-f]{64}$/.test(String(g.box))) continue;
    const r = await runner.answer(x.team, { inv: String(g.door), deskId: String(g.desk), deskBox: String(g.box), answer: "joined" }); /* plant:a4-door-joined */
    if (!r || r.ok !== true) refused.push({ ok: false, reason: r && r.reason ? String(r.reason) : "fault", desk: String(g.desk) });
  }
  return refused;
}

export { postDoor, answerDoors, RELAY_URL, NEW_TEAMS_URL, HEAD_NAME, HEAD_MS, RING_FILE, GRANT_FILE, GRANT_SAID, relayId, agreeFrom, leadOpened, relaySpace, grantFileOf, readGrant,
  grantRefusal, devicesOf, enrol, headOf, headGone, headNamed, mirrorLead, mirrorSteps, leadChannel, listedMetas, ringIn, editionsLed,
  relayRunner, runnersJoined, catchUpBeforeMove, handedMirror, relayHolds, invites as leadInvites, invitesSignedBytes,
  lapseRead, lapseOfHeader, owesGrant, renewGrant, handoverLead, leadSession, isDefiniteRefusal,
  LEAD_SEAT_SAID, LEAD_ROLE_SAID, seatAskedAgain, keepDoor, sayRefusal, HANDOVER_GONE_SAID, HANDOVER_NOGRANT_SAID, HANDOVER_COUNT_SAID, HANDOVER_CATCHALL_SAID, HANDOVER_OLD_KEY_SAID, handoverNeedsOldKey, lapseStep, goneFromRelay, OTHER_LEAD_SAID, TAKEN_SAID, TAKEN_SAID_FIRST, TAKEN_REASONS, REVOKED_SAID, REVOKED_NONE, FIRST_UNREAD_SAID, TEAM_COUNT_SAID,
  REVOKED_HOUR_MS, REVOKED_RETRY_MS };
