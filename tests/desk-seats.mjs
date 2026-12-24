/* A DESK'S SEAT, AS ITS LEAD SEES IT (board 980; the person's own sign-in, decision 18).
 *
 *     node tests/desk-seats.mjs
 *
 * THE CRITERION (the agent's own sign-in; ruling 4: the
 * seat certificate, and no token or name ever reaching a lead): the desk signs its person in to the licence service itself and
 * writes the certificate it is given as seat.json; the lead's Studio checks it and sends nothing; a seat never removes a desk, since
 * a removal re-keys the whole team; a lead that did not sign in reads nothing.
 *
 * A real team in scratch, its lead key made here and its desks let in by the watch's own admission (watchAdmit); each
 * desk's seat.json written as the interface of 2026-11-12 states the desk writes it, format 2, its certificate signed here by a
 * test service key under a delegation from a test root, which this process trusts as a development tree does (STUDIO_VENDOR_KEY).
 * Nothing reaches a network, a provider or the licence service: the service's own certificates, and its refusals, are
 * tests/licence-service.mjs s71 to s79, and tests/signin-renewal.mjs sr5 takes one end to end. No window.
 *
 *   ds1  a certificate for this Studio's licence, this desk's roster key and a time ahead is taken: the desk counts as seated,
 *        by the certificate's person and code
 *   ds2  refused: a forged signature, another licence's reference, a certificate for another desk's key (written into this desk's
 *        folder, or moved from another desk's), an expired one, one whose delegation the root did not sign, one running past
 *        thirty days, and format 1, the retired sealed token, read as nothing even where it carries a good certificate
 *   ds2c the certificate's bytes are requests.mjs seatCertBytes, restated in src/desk-seat.mjs from its own line
 *   ds2d a desk-only licence's certificate (deskOnly: true, the line "desk-only" in its bytes) is taken; the field taken off, put
 *        on or false is not; its bytes are requests.mjs seatCertBytes too
 *   ds2f a lead seat's certificate (lead: true, the line "lead" in its bytes) is no desk's seat, but checkOwnSeat takes it for this
 *        Studio's own key; stripped of its mark, or the mark added outside the signature, it fails; its bytes are seatCertBytes too
 *   ds2g a further field the check does not know is ignored, the signature still covering it in the tail (name=canonical JSON, one a
 *        line in name order): taken by checkSeat and, beside the lead mark, by checkOwnSeat; changed, added or a `must` stripped after
 *        the signing it fails; a `must` naming a field this build does not understand is refused as "must", one naming only fields it
 *        understands is taken; a `must` not a list of names, or a further field's name outside its form, is shape
 *   ds2h the shared vectors (tests/fixtures/seat-cert-vectors.json, the engine's copy byte for byte; tools/seat-cert-vectors.mjs): each
 *        certificate's text is requests.mjs seatCertBytes and certBytes alike, today's forms the text they always had (the old line form,
 *        restated here), and checkSeat and checkOwnSeat each give the verdict the file names, a further field's and a must's included;
 *        the one past the size (a further field nested past the stack) has no bytes, seatCertBytes saying so, and is shape, not a throw
 *   ds3  Free seat: a seat the lead freed stays freed while the desk shows the certificate it had, and a newer certificate seats
 *        it again; the team file is the same bytes after, the desk on it with its wrap, the key number unchanged
 *   ds4  removal is never called, and no forward is ever sent: no path names a removal, seat/desk or a token's forward
 *   ds5  the hint: the team file is signed with it, and loses it when the lead no longer signed in; a hint a desk would not read is
 *        refused; personal accounts stay allowed (ds5 and ds5d, the hint an invitation link carried, retired with the link)
 *   ds6  the floor: a lead with no licence reference from a sign-in reads no desk's seat
 *   ds7  the freeing is a signed request through the one door, by the certificate's person
 *   ds8  the Desks screen says each member's seat to a signed-in lead, and Free seat presses the shell's channel; no Free
 *        seat where the shell says this lead may not free it (decision 46)
 *   ds9  A3: a desk asking to join with no invitation, its certificate naming a person a roster desk's names, is let
 *        in with nobody acting and automatic joining off; another person's, another licence's, or any with no reference kept, waits
 *   ds10 a person the lead admitted to the team by code (the Team screen's Admit, recorded in team-people.json beside Studio's
 *        settings): a desk whose certificate names them is let in with nobody acting, their first desk included; a stranger's, or
 *        one admitted to another team, waits
 *   ds11 a seat the lead freed is known by no certificate issued before the freeing, so that person's desk asking with no
 *        invitation waits until certificates issued after it stand; the book keeps whose a desk was once its seat is freed or run out
 *   ds12 A4, a relay team's standing door: a request at the door, its certificate inside it, naming a known person (a roster desk's,
 *        or one admitted by code) is let in with nobody acting and handed back with its door id for the lead's answer; with no
 *        reference kept it waits and nothing is dropped
 *   ds13 a stranger's certified desk at the door, or one of another licence, is not let in and is handed back to be dropped
 *   ds14 a person marked removed is not let in at the door until admitted again, whatever a roster desk of theirs holds
 *   ds18 a desk whose request to join carries one seat document and whose seat.json is a later, different one (or expired or
 *        signed out) is read by seat.json, not the request: Desks state, Free seat, and the same-person set
 *   ds19 a desk's seat.json, and a renewed one, each move the watch's stamp of the team's folder, so the look they move reads them;
 *        the shell's Desks answer carries the seat book
 *   ds20 board 1017, fold 95's B: at a relay team's door a person the lead's list (person/list) shows added, seated and on this team
 *        is kept from it (src/desk-seat.mjs joinedPeople) and their desk let in with nobody acting; seated false, the lead's other
 *        relay team, not added or not listed: not let in, handed back to be dropped
 *   ds21 a kept Join goes when the list shows seated false or no longer lists them, a read naming nobody on the team ignored; a code
 *        admission is left; a removed person is taken back only by a list asked after the service answered the removal
 *   ds22 one look at a relay team's door driven (src/desk-seat.mjs doorLook): no read on a quiet look, one read and a second pass
 *        where a request is refused, nothing dropped while no read may be made, the first pass's refusals dropped with no list at all
 *   ds44 a removed computer nobody can name is asked about once, and again only once its request, its removal or the list has changed
 *   ds26 each computer is matched to its person's full name, never an address, and the team file carries it: written only where a name moves
 *   ds25 the watch's admission and its sign-in hint, each meeting another writer's team file once, read the team again and land on
 *        top of it, both changes standing
 *
 * PLANTED FAULTS, each in a scratch copy (tests/plant-copy.mjs, and tests/plants-tree.mjs for ds18), turn their leg red: the format not read (ds2), the delegation
 * not judged (ds2), the end not read (ds2), a freed seat seated again by its old certificate (ds3), a known person's desk not let
 * in (ds9), any person's desk let in (ds9), an admitted person's desk not let in (ds10),
 * a freed person known by an old certificate (ds11), any door request let in (ds13), a removed person known again (ds14), the request's seat read ahead of seat.json (ds18), a seat.json the watch's stamp does not see (ds19). ETIUDA_PLANTS=off skips that phase and counts each plant as skipped.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as Engine from "../src/engine.mjs";
import * as Studio from "../src/studio.mjs";
import * as D from "../src/desk-seat.mjs";
import * as JOIN from "../src/join.mjs";
import * as C from "../src/licence-client.mjs";
import * as L from "../src/licence.mjs";
import * as Q from "../service/licence/requests.mjs";
import { makeKeyFile, readKeyFile, unlockKey, statsBoxOf } from "../src/sign.mjs";
import { newTeam, withRecovery, writeTeam, heldTeam, withSignin, withChannel, admitAsked, withName, newEpoch, editsAgain, withFullNames, landBeforeNextWrite } from "../src/team.mjs";
import { grantFileOf } from "../src/relay.mjs";
import { unreadAs, unreadOf } from "../src/whole-write.cjs";
import { copyPlants } from "./plant-copy.mjs";
import { plantsTree, treeSha, dropPlantsTree } from "./plants-tree.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "desk-seats");
const EXPECTED = 247; /* the reads of the lead's list that come back: 246 + ds45; a waiting computer asked about once: 245 + ds44; no member certificate: 248 less ds2e and its two plants; nobody let in on a held book: 247 + ds43; a colleague at a removed computer: 244 + ds42 and the plants knock-left, knock-shown; a team another leads: 241 + ds41 and the plants elsewhere-roster, elsewhere-settled; the shared record holds whom and when: 240 + the plant book-holds-who; what a stop, a knock and an order leave in the record: 230 + ds38, ds39, ds40 and 7 plants; one clock for two removals and none dropped: 226 + ds36, ds37 and the plants off-one-person, lb-files-alone; 224 + ds35, the leader's own computer taken off, and its plant own-back; 222 + ds34, the leader's own computer, and its plant own-known; a removal keeps the service's time of its press: 221 + ds33; a person taken off is held to it on every computer: 219 + ds32 and the plant off-person; someone removed is let in again only where they were put on the team since: 215 + ds29, ds30, ds31 and the plant back-since; a computer taken off judged by its request: 213 + ds28 and its plant back-asked; a computer taken off that asks again: 208 + ds27 and its 4 plants (back-named, old-request-left, refused-not-waiting, ad-asked-again); 207 + ds26, the members' full names; the watch's writes meeting another writer: 207 + ds25 and its plant team-write-again; a certificate past the size: 206 + the plant cert-size; the shared vectors: 204 + ds2h and its plant seat-cert-more; a further field ignored and signed, a must honoured: 200 + ds2g and 3 plants (more-bytes, more-ignored, must-understood); a move the list no longer names, asked of the service: 189 + mv28, mv29 and 9 plants (mv-ask-named, mv-ask-age,
   mv-ask-max, mv-state-ended, mv-state-settled, mv-client-move-state, mv-client-state-ended, mv-shell-ask-read, mv-shell-states); the copy a catalog of its own, its line dismissed or gone with its file: 179 + mv27 and 9 plants (mv-copy-new-id, mv-newer-gone,
   mv-kept-stale, mv-shell-gone-drop, mv-shell-prune, mv-shell-dismiss, mv-shell-landed, mv-line-dismiss, mv-dismiss-act); a newer revision left out, said with its copy: 171 + mv26 and 7 plants (mv-shell-closed, mv-shell-copy, mv-keep-newer, mv-view-newer,
   mv-line-newer, mv-line-published, mv-copy-act); the higher revision of two hand-ups: 159 + mv23 to mv25 and 9 plants (mv-handup-rev, mv-hands-open, mv-tell-due, mv-replace-higher,
   mv-replace-untouched, mv-reland, mv-client-move-taken, mv-shell-replace, mv-shell-tell; mv22 rewritten); the hand-up of two named desks: 157 + mv22 and its plant mv-handup-marked; an ended order held against late answers and kept for the service's span: 151 + mv19 to mv21 and their 3 plants; an order
   nobody took that ended without effect: 134 + mv14 to mv18 and their 12 plants; the merge with the move: 136 less ds5 and ds5d, the invitation link's hint, retired with the link; 72 + ds2f and its two plants (the lead
   seat's mark); 69 + ds24 and its two plants (watchAdmit held-grant freed keys) */
/* DESK_SEATS_ONLY=<leg id> runs that leg alone, for a planted control. */
const ONLY = process.env.DESK_SEATS_ONLY || "";
const PASS = "harbour-lamp-passphrase";
const TID = "4f1c2a9e-0b7d-4e55-9a31-6c2d8e0f7a12";
const CONSUMERS = "9188040d-6c67-4c5b-b112-36a304b66dad";
const HINT = { providers: [{ id: "microsoft", issuer: "https://login.microsoftonline.com/{tenantid}/v2.0", clientId: "6f2b1c0e-3a4d-4b8e-9c71-2d5e8f0a1b33", allow: [TID] }] };
const MS = { id: "microsoft", issuer: HINT.providers[0].issuer, clientId: HINT.providers[0].clientId };
const DAY = 24 * 3600000;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
function skip(line) {
  asserted++;
  process.stdout.write("  SKIP " + line + "\n");
}
async function leg(line, fn) {
  if (ONLY && line.split(" ")[0] !== ONLY) return;
  try { check(!!(await fn()), line); }
  catch (e) { check(false, line + " (threw: " + String(e && e.stack || e).split("\n").slice(0, 3).join(" | ").slice(0, 300) + ")"); }
}

const raw = (k) => k.export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
const b64u = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
/* A recorded-shape Microsoft ID token (claims as the v2.0 reference names them), unsigned, for the hint's organisation alone. */
function idToken(c) {
  const now = Math.floor((c.now || Date.now()) / 1000);
  return b64u({ typ: "JWT", alg: "RS256", kid: "stand-in" }) + "." + b64u({ aud: MS.clientId, iss: "https://login.microsoftonline.com/" + (c.tid || TID) + "/v2.0",
    iat: now - 60, nbf: now - 60, exp: now + 3600, sub: c.sub, tid: c.tid || TID, oid: crypto.randomUUID() }) + "." + Buffer.from("stand-in").toString("base64url");
}

/* THE TRUST: a test root this process trusts (a development tree's STUDIO_VENDOR_KEY), a service key it delegates for "licence",
   and a second root's delegation, which nobody here trusts. */
const keyOf = (pk) => ({ privateKey: pk, pub: raw(crypto.createPublicKey(pk)) });
const ROOTK = keyOf(crypto.generateKeyPairSync("ed25519").privateKey), OTHER_ROOT = keyOf(crypto.generateKeyPairSync("ed25519").privateKey);
const SERVICEK = keyOf(crypto.generateKeyPairSync("ed25519").privateKey);
const SERVICE_ID = "studio-" + crypto.createHash("sha256").update(Buffer.from(SERVICEK.pub, "hex")).digest("hex").slice(0, 16);
process.env.STUDIO_VENDOR_KEY = ROOTK.pub;
const NOW = Date.now();
const delegationBy = (root) => L.createTestDelegation({ key: { id: SERVICE_ID, pub: SERVICEK.pub }, may: ["licence", "relay-grant"],
  from: NOW - 60 * DAY, until: NOW + 300 * DAY }, root.privateKey, "etiuda-root-test");
const DELEGATION = delegationBy(ROOTK), STRANGER = delegationBy(OTHER_ROOT);
const REF = "5a".repeat(16), OTHER_REF = "6b".repeat(16);
const personOf = (word) => crypto.createHash("sha256").update("pseudonym\n" + word).digest("hex");
const codeOf = (word) => Array.from(crypto.createHash("sha256").update("code\n" + word).digest(), (b) => "0123456789ABCDEFGHJKMNPQRSTVWXYZ"[b & 31]).slice(0, 16).join("");
const markOf = (word) => crypto.createHash("sha256").update("mark\n" + word).digest("hex");
/** A seat certificate as the licence service makes one (service/licence/core.mjs certificateFor), signed over the bytes the
 *  interface states (signedBytes, below; ds2c and ds2h hold requests.mjs seatCertBytes to them) by `o.signer` (the delegated service key) with `o.via` (the delegation). */
function certFor(deskKey, o) {
  const issued = o.issued !== undefined ? o.issued : NOW - 60000;
  const cert = { kind: "etiuda-seat-certificate", format: 1, licence: o.licence || REF, desk: deskKey, person: personOf(o.person), mark: markOf(o.person),
    issued, until: o.until !== undefined ? o.until : issued + 30 * DAY, via: o.via || DELEGATION, sig: { alg: "Ed25519", keyId: SERVICE_ID } };
  if (o.deskOnly !== undefined) cert.deskOnly = o.deskOnly;
  if (o.lead !== undefined) cert.lead = o.lead;
  if (o.more) Object.assign(cert, o.more);
  cert.sig.value = crypto.sign(null, signedBytes(cert), (o.signer || SERVICEK).privateKey).toString("hex");
  return cert;
}
/* The bytes signed, written here from the interface rather than taken from src/desk-seat.mjs or requests.mjs: the line form, the four
   marks as bare words, then each field outside the ten and the four marks as its name, "=" and its value's JSON with keys sorted, one a
   line in name order. */
const canonOf = (v) => (v === null || typeof v !== "object" ? JSON.stringify(v) : Array.isArray(v) ? "[" + v.map(canonOf).join(",") + "]"
  : "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + canonOf(v[k])).join(",") + "}");
const KNOWN_FIELDS = ["kind", "format", "licence", "desk", "person", "mark", "issued", "until", "via", "sig", "pooled", "deskOnly", "lead"];
function signedBytes(c) {
  const more = Object.keys(c).filter((k) => !KNOWN_FIELDS.includes(k)).sort();
  return Buffer.from(["etiuda-seat-certificate", c.format, c.licence, c.desk, c.person, c.mark, c.issued, c.until, c.sig.keyId]
    .concat(c.pooled === true ? ["pooled"] : [], c.deskOnly === true ? ["desk-only"] : [], c.lead === true ? ["lead"] : [])
    .concat(more.map((k) => k + "=" + canonOf(c[k]))).join("\n"), "utf8");
}

/* A desk: its signing pair, id and box, and a genuine request to join. */
function makeDesk(share, teamId, name) {
  const J = Engine.joinRules();
  const pair = crypto.generateKeyPairSync("ed25519");
  const pub = raw(pair.publicKey), id = J.branchIdOf(pub), box = raw(crypto.generateKeyPairSync("x25519").publicKey);
  const nonce = crypto.randomBytes(32).toString("hex");
  const commit = J.joinCommit(teamId, pub, box, nonce);
  const doc = { format: 1, kind: J.JOIN_KIND, team: teamId, desk: { id, key: pub, box, name }, date: "2026-11-11T21:00:00.000Z",
    commit };
  doc.sig = { alg: "Ed25519", keyId: id };
  doc.sig.value = crypto.sign(null, J.joinSignedBytes(doc), pair.privateKey).toString("hex");
  fs.mkdirSync(path.join(share, "desks", id), { recursive: true });
  fs.writeFileSync(path.join(share, "desks", id, "join.json"), JSON.stringify(doc));
  return { id, pub, priv: pair.privateKey, box };
}

/* A relay team with `n` desks let in as the watch's admission leaves them (src/team.mjs admitAsked on each desk's own request), and the
   seat.json writer. MOVED (the hand-carried link removed): was each desk admitted by an invitation through watchAdmit. */
async function teamWith(n, tag) {
  const base = path.join(SCRATCH, tag), share = path.join(base, "share");
  fs.mkdirSync(path.join(share, "desks"), { recursive: true });
  const keyAt = path.join(base, "lead-key.json");
  const lead = await makeKeyFile({ passphrase: PASS });
  fs.writeFileSync(keyAt, JSON.stringify(lead, null, 1) + "\n");
  const teamKey = crypto.randomBytes(32);
  let team = newTeam({ catalogs: ["harbour-lamps"], lead: { keyId: lead.keyId, public: lead.public } });
  team = withChannel(team, { kind: "relay", rt: "3c".repeat(16), url: "https://etiuda.dev/relay/v1/" }, { format: 1, kind: "etiuda-ring", keys: [] });
  team = withRecovery(team, teamKey, PASS);
  team = (await writeTeam(share, team, { key: keyAt, passphrase: PASS })).team;
  const desks = [];
  for (let i = 0; i < n; i++) desks.push(makeDesk(share, team.id, "Harbour " + (i + 1)));
  const teamKeys = { [team.id]: { 1: teamKey } };
  await letIn(share, keyAt, teamKey, desks);
  const held = (await heldTeam(share, { key: keyAt })).team;
  /* The desk's own write (the interface): format 2, the desk's id, the certificate, straight into share/desks/<id>/seat.json
     (the folder Studio reads, standing for the share as a desk's syncer would leave it, with no separate lead mirror) unless `o.into`. */
  const seat = (desk, o) => {
    const certificate = o.certificate || certFor((o.keyOf || desk).pub, o);
    const doc = { format: 2, desk: (o.as || desk).id, certificate };
    fs.writeFileSync(path.join(share, "desks", (o.into || desk).id, "seat.json"), JSON.stringify(doc));
    return doc;
  };
  const proofs = (o) => Studio.seatProofs(share, keyAt, PASS, Object.assign({ hint: HINT, ref: REF, teamKeys }, o || {}));
  return { share, keyAt, lead, team: held, desks, seat, proofs, teamKeys };
}
const teamFile = (share) => fs.readFileSync(path.join(share, "etiuda-team.json"), "utf8");
/* Each desk's own request at share/desks/<id>/join.json let in as the watch lets one in, and the team written once. */
async function letIn(share, keyAt, teamKey, desks) {
  let team = (await heldTeam(share, { key: keyAt })).team;
  for (const d of desks) team = admitAsked(team, JSON.parse(fs.readFileSync(path.join(share, "desks", d.id, "join.json"), "utf8")), d.id, teamKey, { door: "auto" });
  return (await writeTeam(share, team, { key: keyAt, passphrase: PASS })).team;
}

/* A relay team as its mirror holds it: a team with one desk let in, whose seat.json is written straight into
   w.share/desks/<id>/seat.json (standing here for the relay's mirror, which Studio's watchAdmit reads directly) naming "kasia",
   signed again with the relay channel (as src/relay.mjs's mirror carries it). Nothing reaches a relay: the watch reads the mirror alone. */
async function relayTeamWith(tag) {
  const w = await teamWith(1, tag);
  w.seat(w.desks[0], { person: "kasia" }); /* writes straight into w.share/desks/<id>/seat.json (the relay's mirror, read by Studio) */
  const team = withChannel(w.team, { kind: "relay", rt: "3c".repeat(16), url: "https://etiuda.dev/relay/v1/" }, { format: 1, kind: "etiuda-ring", keys: [] });
  w.team = (await writeTeam(w.share, team, { key: w.keyAt, passphrase: PASS })).team;
  return w;
}
/* A desk's request at the relay team's standing door, as the desk's channel uploads it: its own request to join, carrying its seat
   ({format: 2, desk, certificate}) and the relay's id for the request (`door`), both under the desk's own signature. */
function doorDesk(w, name, o) {
  const J = Engine.joinRules();
  const pair = crypto.generateKeyPairSync("ed25519");
  const pub = raw(pair.publicKey), id = J.branchIdOf(pub), box = raw(crypto.generateKeyPairSync("x25519").publicKey);
  const door = crypto.randomBytes(16).toString("hex");
  const commit = J.joinCommit(w.team.id, pub, box, crypto.randomBytes(32).toString("hex"));
  const doc = { format: 1, kind: J.JOIN_KIND, team: w.team.id, desk: { id, key: pub, box, name }, date: "2026-11-12T05:00:00.000Z",
    commit, seat: { format: 2, desk: id, certificate: certFor(pub, o) } };
  if (!o.noDoor) doc.door = door;
  doc.sig = { alg: "Ed25519", keyId: id };
  doc.sig.value = crypto.sign(null, J.joinSignedBytes(doc), pair.privateKey).toString("hex");
  fs.mkdirSync(path.join(w.share, "desks", id), { recursive: true });
  fs.writeFileSync(path.join(w.share, "desks", id, "join.json"), JSON.stringify(doc));
  return { id, pub, box, door, person: o.person };
}
/* The seat computer `x` left behind in the mirror as it was taken off, naming `person`. */
function seatLeft(w, x, person) {
  const at = path.join(w.share, "desks", x.id, "seat.json"), now = Date.now();
  if (person && !fs.existsSync(at)) fs.writeFileSync(at, JSON.stringify({ format: 2, desk: x.id, certificate: certFor(x.pub, { person, issued: now - 40 * DAY, until: now - 33 * DAY }) }));
}

async function main() {
  clearScratch(SCRATCH);
  const now = Date.now();

  await leg("ds1 a certificate for this Studio's licence, the roster's key for its desk and a time ahead is taken, and the desk counts as seated by its person", async () => {
    const w = await teamWith(2, "ds1");
    const [x, y] = w.desks;
    /* Writes straight into w.share/desks/<x.id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
    w.seat(x, { person: "mira" });
    const r = await w.proofs();
    const got = r.opened[x.id].got;
    const book = D.seatBook({}, r.opened, now);
    /* MOVED for board 1017 (Studio sends no person's code): the answer names the person and carries no code. Was: "got.code === codeOf("mira")". */
    return w.team.roster.length === 2 && got.ok === true && got.person === personOf("mira") && !("code" in got)
      && book.desks[x.id].state === "seated" && book.desks[x.id].seat === personOf("mira") && book.desks[y.id].state === "none" && !book.desks[y.id].seat
      && r.opened[y.id].got === null;
  });

  await leg("ds2 refused: a forged signature, another licence's reference, another desk's key, an expired certificate, a delegation the root did not sign, one past thirty days, and format 1", async () => {
    const w = await teamWith(2, "ds2");
    const [x, y] = w.desks;
    /* Each write lands straight in w.share/desks/<id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
    const why = async (o, desk) => { w.seat(desk || x, o); return (await w.proofs()).opened[(o.into || desk || x).id].got; };
    const forged = await why({ person: "p", signer: keyOf(crypto.generateKeyPairSync("ed25519").privateKey) });
    const elsewhere = await why({ person: "p", licence: OTHER_REF });
    const otherKey = await why({ person: "p", keyOf: y });
    const moved = await why({ person: "p", into: y, as: x });
    const expired = await why({ person: "p", issued: now - 31 * DAY, until: now - DAY });
    const stranger = await why({ person: "p", via: STRANGER });
    const long = await why({ person: "p", until: now + 40 * DAY });
    /* Writes straight into w.share/desks/<x.id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
    fs.writeFileSync(path.join(w.share, "desks", x.id, "seat.json"), JSON.stringify({ format: 1, desk: x.id, sealed: { kind: "etiuda-seat-sealed" }, sig: {} }));
    const r = await w.proofs();
    const old = r.opened[x.id].got;
    const book = D.seatBook({}, r.opened, now);
    /* Writes straight into w.share/desks/<x.id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
    const good = w.seat(x, { person: "p" });
    fs.writeFileSync(path.join(w.share, "desks", x.id, "seat.json"), JSON.stringify(Object.assign({}, good, { format: 1 })));
    const oldShape = (await w.proofs()).opened[x.id].got;
    const seen = { forged: forged.why, elsewhere: elsewhere.why, otherKey: otherKey.why, moved: moved.why, expired: expired.why, stranger: stranger.why, long: long.why, old: old.why, oldShape: oldShape.why };
    const want = { forged: "sig", elsewhere: "licence", otherKey: "desk", moved: "desk", expired: "expired", stranger: "delegation", long: "shape", old: "shape", oldShape: "shape" };
    return JSON.stringify(seen) === JSON.stringify(want) && book.desks[x.id].state === "bad" && !book.desks[x.id].seat
      && D.seatBook({}, { [x.id]: { key: x.pub, got: elsewhere } }, now).desks[x.id].state === "elsewhere"
      && D.seatBook({}, { [x.id]: { key: x.pub, got: expired } }, now).desks[x.id].state === "expired" || (console.error("ds2 " + JSON.stringify(seen)), false);
  });

  await leg("ds2c the certificate's bytes are requests.mjs seatCertBytes, restated in src/desk-seat.mjs from its own line", async () => {
    const c = certFor("ab".repeat(32), { person: "p" });
    return Buffer.compare(D.certBytes(c), Buffer.from(Q.seatCertBytes(c))) === 0 && D.CERT_LINE === Q.DOMAINS.seatCert;
  });

  await leg("ds2d a desk-only licence's certificate is taken, its field signed; taken off, put on or false it is not; its bytes are seatCertBytes", async () => {
    const pair = crypto.generateKeyPairSync("ed25519"), pub = raw(pair.publicKey), id = Engine.deskRules().branchIdOf(pub);
    const o = { desk: id, deskKey: pub, ref: REF, now: NOW }, doc = (c) => ({ format: 2, desk: id, certificate: c });
    const only = certFor(pub, { person: "solo", deskOnly: true }), stripped = Object.assign({}, only);
    delete stripped.deskOnly;
    const added = Object.assign(certFor(pub, { person: "solo" }), { deskOnly: true }), falsy = certFor(pub, { person: "solo", deskOnly: false });
    const why = (c) => { const r = D.checkSeat(doc(c), o); return r.ok ? "ok" : r.why; };
    return why(only) === "ok" && why(certFor(pub, { person: "solo" })) === "ok" && why(stripped) === "sig" && why(added) === "sig" && why(falsy) === "shape"
      && Buffer.compare(D.certBytes(only), Buffer.from(Q.seatCertBytes(only))) === 0 && D.certBytes(only).toString("utf8").endsWith("\ndesk-only")
      || (console.error("ds2d " + JSON.stringify([why(only), why(stripped), why(added), why(falsy)])), false);
  });

  await leg("ds2f a lead seat's certificate, its mark signed, is no desk's seat but this Studio's own: checkSeat refuses it, checkOwnSeat takes it, and stripped of its mark or with the mark added outside the signature it fails; its bytes are seatCertBytes", async () => {
    const pair = crypto.generateKeyPairSync("ed25519"), pub = raw(pair.publicKey), id = Engine.deskRules().branchIdOf(pub);
    const o = { desk: id, deskKey: pub, ref: REF, now: NOW }, doc = (c) => ({ format: 2, desk: id, certificate: c });
    const marked = certFor(pub, { person: "solo", lead: true }), stripped = Object.assign({}, marked), added = Object.assign(certFor(pub, { person: "solo" }), { lead: true });
    delete stripped.lead;
    const desk = (c) => { const r = D.checkSeat(doc(c), o); return r.ok ? "ok" : r.why; };
    const own = (c) => { const r = D.checkOwnSeat(c, { key: pub, now: NOW }); return r.ok ? "ok" : r.why; };
    const parts = [desk(marked), own(marked), own(stripped), own(added), own(certFor(pub, { person: "solo" })), own(certFor(pub, { person: "solo", lead: "yes" }))];
    return JSON.stringify(parts) === JSON.stringify(["shape", "ok", "sig", "sig", "ok", "shape"])
      && Buffer.compare(D.certBytes(marked), Buffer.from(Q.seatCertBytes(marked))) === 0 && D.certBytes(marked).toString("utf8").endsWith("\nlead")
      || (console.error("ds2f " + JSON.stringify(parts)), false);
  });

  await leg("ds2g a further field is ignored and still signed; changed, added or a must stripped after signing it fails; a must naming a field this build does not understand is refused", async () => {
    const pair = crypto.generateKeyPairSync("ed25519"), pub = raw(pair.publicKey), id = Engine.deskRules().branchIdOf(pub);
    const o = { desk: id, deskKey: pub, ref: REF, now: NOW }, doc = (c) => ({ format: 2, desk: id, certificate: c });
    const desk = (c) => { const r = D.checkSeat(doc(c), o); return r.ok ? "ok" : r.why; };
    const own = (c) => { const r = D.checkOwnSeat(c, { key: pub, now: NOW }); return r.ok ? "ok" : r.why; };
    const more = { region: "eu-west", limits: { teams: 3, at: [1, 2] } };
    const extra = certFor(pub, { person: "solo", more }), leadExtra = certFor(pub, { person: "solo", lead: true, more });
    const changed = Object.assign({}, extra, { region: "us-east" }), added = Object.assign(certFor(pub, { person: "solo" }), { region: "eu-west" });
    const mustOther = certFor(pub, { person: "solo", more: { region: "eu-west", must: ["region"] } });
    const stripped = Object.assign({}, mustOther);
    delete stripped.must;
    const mustKnown = certFor(pub, { person: "solo", lead: true, more: { must: ["lead", "until"] } });
    const parts = {
      extra: desk(extra), leadExtra: own(leadExtra), changed: desk(changed), added: desk(added), mustOther: [desk(mustOther), own(mustOther)],
      stripped: desk(stripped), mustKnown: own(mustKnown), mustText: desk(certFor(pub, { person: "solo", more: { must: "region" } })),
      mustNumber: desk(certFor(pub, { person: "solo", more: { must: [3] } })), badName: desk(certFor(pub, { person: "solo", more: { "re-gion": 1 } })),
      plainBytes: Buffer.compare(D.certBytes(certFor(pub, { person: "solo" })), Buffer.from(Q.seatCertBytes(certFor(pub, { person: "solo" })))) === 0,
      tailBytes: Buffer.compare(D.certBytes(extra), signedBytes(extra)) === 0 && D.certBytes(extra).toString("utf8").endsWith("\nlimits={\"at\":[1,2],\"teams\":3}\nregion=\"eu-west\""),
    };
    const want = { extra: "ok", leadExtra: "ok", changed: "sig", added: "sig", mustOther: ["must", "must"], stripped: "sig", mustKnown: "ok",
      mustText: "shape", mustNumber: "shape", badName: "shape", plainBytes: true, tailBytes: true };
    return JSON.stringify(parts) === JSON.stringify(want) || (console.error("ds2g " + JSON.stringify(parts)), false);
  });

  await leg("ds2h the shared vectors: each certificate's text is seatCertBytes and certBytes alike, today's forms as they always were, one past the size none, and checkSeat and checkOwnSeat give the file's verdicts", async () => {
    const V = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "seat-cert-vectors.json"), "utf8"));
    const id = Engine.deskRules().branchIdOf(V.desk);
    /* The line form before further fields, restated from the interface: what every certificate of today's forms is signed over, the
       person's mark in the fifth line. */
    const before = (c) => ["etiuda-seat-certificate", c.format, c.licence, c.desk, c.person, c.mark, c.issued, c.until, c.sig.keyId]
      .concat(c.pooled === true ? ["pooled"] : [], c.deskOnly === true ? ["desk-only"] : [], c.lead === true ? ["lead"] : []).join("\n");
    const o = { desk: id, deskKey: V.desk, ref: V.licence, now: V.now, trustedKey: V.root };
    const said = (r) => (r.ok ? "ok" : r.why);
    /* A certificate past the size has no bytes (null): seatCertBytes says so without walking it, and certBytes is never asked. */
    const bytesWrong = (v) => (v.bytes === null ? Q.seatCertBytes(v.cert) !== null
      : Buffer.from(Q.seatCertBytes(v.cert)).toString("utf8") !== v.bytes || D.certBytes(v.cert).toString("utf8") !== v.bytes);
    const wrong = V.vectors.filter((v) => bytesWrong(v)
      || (/^today/.test(v.name) && v.bytes !== before(v.cert))
      || said(D.checkSeat({ format: 2, desk: id, certificate: v.cert }, o)) !== v.verdict.studioDesk
      || said(D.checkOwnSeat(v.cert, { key: V.desk, now: V.now, trustedKey: V.root })) !== v.verdict.studioOwn).map((v) => v.name);
    return V.vectors.length >= 16 && V.vectors.filter((v) => /^today/.test(v.name)).length === 4 && V.vectors.filter((v) => v.bytes === null).length === 1
      && wrong.length === 0 || (console.error("ds2h " + JSON.stringify(wrong)), false);
  });

  await leg("ds3 a seat the lead freed stays freed while the desk shows its old certificate, and a newer one seats it again; the team file is the same bytes after", async () => {
    const w = await teamWith(1, "ds3");
    const [x] = w.desks;
    /* Both writes go straight into w.share/desks/<x.id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
    w.seat(x, { person: "ola", issued: now - 3600000 });
    const b1 = D.seatBook({}, (await w.proofs()).opened, now);
    const before = teamFile(w.share);
    const freed = D.seatFreed(b1, personOf("ola"), now);
    const still = D.seatBook(freed, (await w.proofs()).opened, now + 1000);
    w.seat(x, { person: "ola", issued: now + 2000 });
    const again = D.seatBook(still, (await w.proofs()).opened, now + 3000);
    const held = (await heldTeam(w.share, { key: w.keyAt })).team;
    return b1.desks[x.id].state === "seated" && freed.desks[x.id].state === "freed" && !freed.desks[x.id].seat
      && still.desks[x.id].state === "freed" && !still.desks[x.id].seat && again.desks[x.id].state === "seated" && again.desks[x.id].seat === personOf("ola")
      && before === teamFile(w.share) && held.roster.some((e) => e.desk.id === x.id && e.wrap) && held.epoch === w.team.epoch;
  });

  await leg("ds4 no path names a removal, seat/desk or a token's forward: src/desk-seat.mjs, the thread's seatProofs, the shell's seat pass and Free seat, the client", async () => {
    const seatSrc = fs.readFileSync(path.join(ROOT, "src", "desk-seat.mjs"), "utf8");
    const studio = fs.readFileSync(path.join(ROOT, "src", "studio.mjs"), "utf8");
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    const client = fs.readFileSync(path.join(ROOT, "src", "licence-client.mjs"), "utf8");
    const between = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i + 1); return i >= 0 && j > i ? s.slice(i, j) : ""; };
    const proofs = between(studio, "async function seatProofs(", "/* THE SEALED EDITIONS AT THE EPOCH JUST CLOSING.");
    const pass = between(shell, "const deskSeatLib = lazy(", 'answer("studio:licence-check"');
    const code = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
    const removal = /removeMember|newEpoch|withoutDesk|closeRequest|member-remove|moveEpoch/;
    const forward = /seat\/desk|forwardDesk|seatDeskBytes|sealSeat|openSeat|hpkeOpen/;
    return !!proofs && !!pass && [seatSrc, proofs, pass].every((s) => !removal.test(code(s)) && !forward.test(code(s)))
      && !/seat\/desk|forwardDesk|seatDeskBytes/.test(code(client)) && C.forwardDesk === undefined && !/licenceRequest/.test(code(between(pass, "async function seatPass(", "/** Where each desk")));
  });

  /* RETIRED with the hand-carried link: ds5, "an invitation from a signed-in lead carries the hint, read back the same, and one from any
     other lead carries none", and ds5d, "a pin whose reader gives the hint back as its providers still makes the invitation". The hint
     rides the team file alone now (ds5b, ds5c). */
  await leg("ds5b the team file is signed with the hint, keeps it while it stands, and loses it when the lead no longer signed in", async () => {
    const w = await teamWith(1, "ds5b");
    const r1 = await w.proofs();
    const t1 = (await heldTeam(w.share, { key: w.keyAt })).team;
    const r2 = await w.proofs();
    const r3 = await w.proofs({ hint: null });
    const t3 = (await heldTeam(w.share, { key: w.keyAt })).team;
    return r1.hinted === true && JSON.stringify(t1.signin) === JSON.stringify(D.hintOf(HINT)) && r2.hinted === false
      && r3.hinted === true && t3.signin === undefined && t3.roster.length === 1;
  });

  await leg("ds5c a hint a desk would not read is refused by the team file; personal accounts stay allowed", async () => {
    const t = newTeam({ catalogs: ["harbour-lamps"], lead: { keyId: "studio-0123456789abcdef", public: "ab".repeat(32) } });
    let refused = false;
    try { withSignin(t, { providers: [{ id: "microsoft", issuer: MS.issuer, clientId: MS.clientId, allow: ["not a domain!"] }] }); } catch { refused = true; }
    const personalMs = D.hintFor(MS, D.orgOf(MS, idToken({ sub: "p", tid: CONSUMERS })));
    const google = { id: "google", issuer: "https://accounts.google.com", clientId: "1234-abc.apps.googleusercontent.com" };
    const gTok = (hd) => b64u({ alg: "RS256" }) + "." + b64u(Object.assign({ iss: "https://accounts.google.com", sub: "g1", exp: 9e9 }, hd ? { hd } : {})) + ".x";
    return refused && personalMs.providers[0].allow === "personal" && D.orgOf(google, gTok(null)) === "personal"
      && D.orgOf(google, gTok("Harbour-Tools.example")) === "harbour-tools.example"
      && JSON.stringify(D.hintFor(MS, TID).providers[0].allow) === JSON.stringify([TID]) && D.hintFor(null, TID) === null;
  });

  await leg("ds6 a lead with no licence reference from a sign-in reads no desk's seat", async () => {
    const w = await teamWith(1, "ds6");
    /* Writes straight into w.share/desks/<id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
    w.seat(w.desks[0], { person: "p" });
    const r = await w.proofs({ ref: "" });
    return !!r.team && Object.keys(r.opened).length === 0 && Object.keys(D.seatBook({}, r.opened, now).desks).length === 0;
  });

  await leg("ds6b the shell reads desks' seats only where the lead signed in and kept its licence reference, and the pass stops on it", async () => {
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    const client = fs.readFileSync(path.join(ROOT, "src", "licence-client.mjs"), "utf8");
    const GUARDS = ['if (st.by !== "signin" || typeof st.signinOrg !== "string" || !st.signinOrg) return null; /* plant:s3-hint-floor */',
      'return st.by === "signin" && typeof st.licenceRef === "string" && /^[0-9a-f]{32}$/.test(st.licenceRef) ? st.licenceRef : "";',
      "if (!ref || !r || !r.team) return; /* plant:s3-pass-floor */", "delete next.licenceRef;"];
    const holds = (text) => GUARDS.every((g) => text.includes(g)) && /next\.licenceRef = a\.ref;/.test(client);
    /* Each guard planted away in memory turns this leg red; with ETIUDA_PLANTS=off the plants are not made (plant-hold pk-off). */
    const plantsHold = process.env.ETIUDA_PLANTS === "off" || GUARDS.every((g) => !holds(shell.split(g).join("")));
    return holds(shell) && plantsHold;
  });

  await leg("ds6c nothing local waits on a sign-in: a desk with no seat, or one that is not read, keeps its place and wrap on the roster", async () => {
    const w = await teamWith(2, "ds6c");
    /* Writes straight into w.share/desks/<id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
    fs.writeFileSync(path.join(w.share, "desks", w.desks[1].id, "seat.json"), "{\"format\":2}");
    const r = await w.proofs();
    const p = D.seatBook({}, r.opened, now);
    const held = (await heldTeam(w.share, { key: w.keyAt })).team;
    return p.desks[w.desks[0].id].state === "none" && p.desks[w.desks[1].id].state === "bad"
      && w.desks.every((d) => held.roster.some((e) => e.desk.id === d.id && e.wrap));
  });

  await leg("ds7 the freeing is signed by the lead over requests.mjs's bytes, by route name through the one door, naming the certificate's person", async () => {
    const lead = crypto.generateKeyPairSync("ed25519");
    const open = { privateKey: lead.privateKey, public: raw(lead.publicKey) };
    const sent = [];
    const ask = async (route, bytes) => { sent.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: 200, bytes: Buffer.from("{\"ok\":true}") }; };
    const person = certFor("cd".repeat(32), { person: "p" }).person;
    /* One seat: the freeing names the person alone, no kind. */
    await C.freeSeat(ask, open, person, 1793610000001);
    const [b] = sent.map((x) => x.body);
    const verify = (bytes, sig) => crypto.verify(null, Buffer.from(bytes), lead.publicKey, Buffer.from(sig, "hex"));
    return sent.length === 1 && sent[0].route === "seat/free" && Object.keys(b).sort().join() === "lead,person,sig,t" && b.person === person && b.t === 1793610000001
      && verify(Q.seatFreeBytes({ person, lead: open.public, t: b.t }), b.sig);
  });

  await leg("ds7b the watch wakes on a desk's new seat: the folder's stamp moves when a seat.json is written", async () => {
    const { folderStamp } = await import("../src/team-watch.mjs");
    const w = await teamWith(1, "ds7b");
    const a = folderStamp(w.share, new Map());
    /* Writes straight into w.share/desks/<id>/seat.json (the folder folderStamp watches, standing for the share as a desk's syncer would leave it). */
    w.seat(w.desks[0], { person: "p" });
    return a !== folderStamp(w.share, new Map());
  });

  /* MOVED 2026-12-02 (the Team page redrawn, one state word a member; a desk's Free seat removed, the owner's ruling): was
     "ds8 the Desks screen says each member's seat to a signed-in lead, in both languages, and Free seat frees by the shell's channel; a lead not
     signed in sees neither" (the words "has a seat", "the person's fourth desk, so no seat" and a Free seat on A's row). */
  await leg("ds8 the Team page says beside a member why they cannot sign in, to a signed-in lead, in both languages, and nothing beside one in order, with no Free seat; a lead not signed in sees no seat state", async () => {
    const { loadPage } = await import("./page-stand-in.mjs");
    const A = "k-a11ce0a11ce0a111", B = "k-b22df0b22df0b222", C = "k-c33ef0c33ef0c333";
    const member = (id, name) => ({ id, name, own: "", rosterName: null, said: name, invite: "", key: id.slice(2), admitted: true, kind: "desk", door: "auto", version: "", below: false });
    const facts = (signedIn) => ({ error: null, folder: "C:/share", file: "ours", signing: "studio-0123456789abcdef", inside: false, canKeep: true, mark: null,
      restorable: null, requests: [], keyHeld: true, keyOpens: true, invites: [],
      team: { id: "t-0123456789abcdef", epoch: 1, catalogs: 1, sealed: false, lists: true, exportsSealed: false, recovery: true, relay: true, leadPrint: "0123456789abcdef",
        roster: [member(A, "Harbour one"), member(B, "Harbour two"), member(C, "Harbour three")] },
      /* C holds a seat this lead may not free (decision 46): the shell's `free` false, so no Free seat on its row. */
      seats: { signedIn, desks: { [A]: { state: "seated", held: true, free: true }, [B]: { state: "full", held: false }, [C]: { state: "seated", held: true, free: false } } } });
    let signedIn = true;
    const freed = [];
    const api = { desks: async () => facts(signedIn), seatFree: async (dir, id) => { freed.push([dir, id]); return facts(signedIn); } };
    const project = { dir: "C:/Projects/harbour", name: "Harbour", editions: [{ n: 1 }], counts: { cards: 0, intents: 0, cats: 0, rv: 0 },
      lint: { errors: 0, warnings: 0, notes: 0, suggestions: 0 }, draft: { langs: [{ code: "en" }], cards: [], rules: [] },
      project: { id: "p-0123456789abcdef", title: "Harbour", rev: 0, folder: "C:/share", fileName: "harbour.ec" } };
    const seen = {};
    for (const lang of ["en", "pl"]) {
      const home = loadPage({ api, uiLang: lang }), P = home.page, T = P.T;
      Object.assign(P.S, { open: JSON.parse(JSON.stringify(project)), screen: "projects", home: "team", teamDir: project.dir, lang: "en", host: { tour: { offered: true } } });
      signedIn = true;
      await P.desksLoad();
      const h = home.node("#main").innerHTML;
      const rowText = (h, name) => { const i = h.indexOf(">" + name + "<"), j = h.indexOf('class="tm-go"', i); return i < 0 || j < 0 ? "?" : h.slice(i, j).replace(/<[^>]*>/g, " ").replace(/\s+/g, " "); };
      const inOrder = (h, name) => { const s = rowText(h, name); return s !== "?" && !s.includes(T("Signed in")) && !s.includes(T("Cannot sign in")); };
      /* MOVED (the copywriter's one state): a desk with no seat free reads "Cannot sign in"; was "Desk limit reached". */
      seen[lang] = inOrder(h, "Harbour one") && rowText(h, "Harbour two").includes(T("Cannot sign in"))
        && inOrder(h, "Harbour three") && !/data-act="seat-free"|Release seat|Zwolnij miejsce/.test(h)
        && (lang === "en" || T("Cannot sign in") !== "Cannot sign in");
      if (lang === "en") {
        signedIn = false;
        await P.desksLoad();
        const off = home.node("#main").innerHTML;
        seen.press = freed.length === 0 && typeof P.__get("ACTS")["seat-free"] === "undefined";
        seen.off = !/data-act="seat-free"/.test(off) && !off.includes("Cannot sign in") && inOrder(off, "Harbour two") && !off.includes("data-seat=");
      }
    }
    return Object.values(seen).every((v) => v === true) || (console.error("ds8 " + JSON.stringify(seen)), false);
  });

  await leg("ds9 a desk asking to join with no invitation, its certificate naming a person a roster desk's names, is let in with nobody acting; another person's, another licence's, or with no reference kept, waits", async () => {
    const w = await teamWith(1, "ds9");
    const [a] = w.desks;
    /* All four writes go straight into w.share/desks/<id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
    w.seat(a, { person: "kasia" });
    const known = makeDesk(w.share, w.team.id, "Kasia's second"), stranger = makeDesk(w.share, w.team.id, "Stranger"), other = makeDesk(w.share, w.team.id, "Elsewhere");
    w.seat(known, { person: "kasia" });
    w.seat(stranger, { person: "piotr" });
    w.seat(other, { person: "kasia", licence: OTHER_REF });
    const unkept = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: "" });
    const r = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF });
    const held = (await heldTeam(w.share, { key: w.keyAt })).team;
    const on = (d) => held.roster.some((e) => e.desk.id === d.id && e.wrap);
    return unkept.admitted.length === 0 && r.admitted.length === 1 && r.admitted[0] === known.id && on(known) && !on(stranger) && !on(other)
      && held.roster.find((e) => e.desk.id === known.id).door === "auto" || (console.error("ds9 " + JSON.stringify({ unkept: unkept.admitted, r: r.admitted })), false);
  });

  await leg("ds10 a desk whose certificate names a person the lead admitted to this team by code is let in with nobody acting, the person's first desk included, from the record given or the shell's team-people.json; a stranger's, or one admitted to another team, waits", async () => {
    const w = await teamWith(0, "ds10");
    const first = makeDesk(w.share, w.team.id, "Kit's first"), stranger = makeDesk(w.share, w.team.id, "Stranger");
    /* Both writes go straight into w.share/desks/<id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
    w.seat(first, { person: "kit" });
    w.seat(stranger, { person: "zed" });
    const kit = { [personOf("kit")]: { code: codeOf("kit"), at: NOW } };
    const elsewhere = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, people: { "t-elsewhere": kit } });
    const r = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, people: { [w.team.id]: kit } });
    const held = (await heldTeam(w.share, { key: w.keyAt })).team;
    const on = (d) => held.roster.some((e) => e.desk.id === d.id && e.wrap);
    /* The same from the file the shell writes, read where the watch is handed Studio's settings folder. */
    const v = await teamWith(0, "ds10-file");
    const again = makeDesk(v.share, v.team.id, "Kit's first");
    /* Writes straight into v.share/desks/<id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
    v.seat(again, { person: "kit" });
    const ud = path.join(SCRATCH, "ds10-userdata");
    fs.mkdirSync(ud, { recursive: true });
    fs.writeFileSync(path.join(ud, "team-people.json"), JSON.stringify({ [v.team.id]: kit }));
    const fromFile = await Studio.watchAdmit(v.share, v.keyAt, PASS, { auto: false, teamKeys: v.teamKeys, seatRef: REF, userData: ud });
    return elsewhere.admitted.length === 0 && r.admitted.length === 1 && r.admitted[0] === first.id && on(first) && !on(stranger)
      && held.roster.find((e) => e.desk.id === first.id).door === "auto" && fromFile.admitted.length === 1 && fromFile.admitted[0] === again.id
      || (console.error("ds10 " + JSON.stringify({ elsewhere: elsewhere.admitted, r: r.admitted, fromFile: fromFile.admitted })), false);
  });

  await leg("ds11 a seat the lead freed is known by no certificate issued before the freeing: that person's desk asking with no invitation waits, from the book given or the shell's desk-seats.json, and is let in once certificates issued after it stand; the book keeps whose a desk was once its seat is freed or run out", async () => {
    const w = await teamWith(1, "ds11");
    const [a] = w.desks;
    /* All four writes go straight into w.share/desks/<id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
    w.seat(a, { person: "lena", issued: NOW - 3600000 });
    const second = makeDesk(w.share, w.team.id, "Lena's second");
    w.seat(second, { person: "lena", issued: NOW - 3600000 });
    const book = { [w.team.id]: { desks: { [a.id]: { state: "freed", seat: "", code: "", until: 0, freed: { seat: personOf("lena"), at: NOW - 1000 } } } } };
    const given = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, seatBooks: book });
    const ud = path.join(SCRATCH, "ds11-userdata");
    fs.mkdirSync(ud, { recursive: true });
    fs.writeFileSync(path.join(ud, "desk-seats.json"), JSON.stringify(book));
    const fromFile = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, userData: ud });
    w.seat(a, { person: "lena", issued: NOW });
    w.seat(second, { person: "lena", issued: NOW });
    const later = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, seatBooks: book });
    const got = { ok: true, person: personOf("lena"), code: codeOf("lena"), issued: NOW, until: NOW + DAY };
    const seated = D.seatBook({}, { [a.id]: { key: a.pub, got } }, NOW);
    const freed = D.seatFreed(seated, personOf("lena"), NOW + 1);
    const runOut = D.seatBook(seated, { [a.id]: { key: a.pub, got: { ok: false, why: "expired" } } }, NOW + 2 * DAY);
    const lasts = [seated, freed, runOut].map((b) => b.desks[a.id].last);
    return given.admitted.length === 0 && fromFile.admitted.length === 0 && later.admitted.length === 1 && later.admitted[0] === second.id
      && lasts.every((p) => p === personOf("lena")) && !runOut.desks[a.id].seat
      || (console.error("ds11 " + JSON.stringify({ given: given.admitted, fromFile: fromFile.admitted, later: later.admitted, lasts })), false);
  });

  /* ---- A4, the relay team's standing door: a request at the door carries its certificate inside it ----------------------- */
  await leg("ds12 on a relay team a request at the standing door, its certificate inside it naming a person a roster desk's names or one admitted by code, is let in with nobody acting and handed back for the lead's answer at its id; with no reference kept it waits and nothing is dropped", async () => {
    /* relayTeamWith writes seat.json straight into w.share/desks/<id>/seat.json (the relay's mirror, read by Studio). */
    const w = await relayTeamWith("ds12");
    const known = doorDesk(w, "Kasia's second", { person: "kasia" }), byCode = doorDesk(w, "Kit's first", { person: "kit" });
    const kit = { [personOf("kit")]: { code: codeOf("kit"), at: NOW } };
    const unkept = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: "", people: { [w.team.id]: kit } });
    const r = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: true, teamKeys: w.teamKeys, seatRef: REF, people: { [w.team.id]: kit } });
    const held = (await heldTeam(w.share, { key: w.keyAt })).team;
    const on = (d) => held.roster.some((e) => e.desk.id === d.id && e.wrap && e.door === "auto");
    const doors = JSON.stringify((r.doors || []).slice().sort((a, b) => (a.desk < b.desk ? -1 : 1)));
    const want = JSON.stringify([known, byCode].map((d) => ({ desk: d.id, door: d.door, box: d.box })).sort((a, b) => (a.desk < b.desk ? -1 : 1)));
    return unkept.admitted.length === 0 && (unkept.dropDoors || []).length === 0 && r.admitted.length === 2 && on(known) && on(byCode)
      && held.channel.kind === "relay" && doors === want && (r.dropDoors || []).length === 0
      || (console.error("ds12 " + JSON.stringify({ unkept: unkept.admitted, r: r.admitted, doors: r.doors, drop: r.dropDoors })), false);
  });

  await leg("ds13 on a relay team a stranger's certified desk at the door is not let in, automatic joining on or off, and its request is handed back to be dropped, as is one whose certificate is another licence's; a request that names no door id is left as it is", async () => {
    /* relayTeamWith writes seat.json straight into w.share/desks/<id>/seat.json (the relay's mirror, read by Studio). */
    const w = await relayTeamWith("ds13");
    const stranger = doorDesk(w, "Stranger", { person: "piotr" }), other = doorDesk(w, "Elsewhere", { person: "kasia", licence: OTHER_REF });
    const quiet = doorDesk(w, "No door id", { person: "zed", noDoor: true });
    const r = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: true, teamKeys: w.teamKeys, seatRef: REF });
    const held = (await heldTeam(w.share, { key: w.keyAt })).team;
    const drop = (r.dropDoors || []).map((x) => x.desk + ":" + x.door).sort();
    return r.admitted.length === 0 && held.roster.length === 1
      && JSON.stringify(drop) === JSON.stringify([stranger, other].map((d) => d.id + ":" + d.door).sort()) && !drop.some((x) => x.startsWith(quiet.id))
      || (console.error("ds13 " + JSON.stringify({ r: r.admitted, drop })), false);
  });

  await leg("ds14 a person marked removed is not let in at the door, whatever a roster desk of theirs holds or a code admission said, and the request is handed back to be dropped; admitted again, their next desk is let in", async () => {
    /* relayTeamWith writes seat.json straight into w.share/desks/<id>/seat.json (the relay's mirror, read by Studio). */
    const w = await relayTeamWith("ds14");
    const again = doorDesk(w, "Kasia's new", { person: "kasia" });
    const removed = { [w.team.id]: { [personOf("kasia")]: { code: codeOf("kasia"), at: NOW - 2000, removed: NOW - 1000 } } };
    const ud = path.join(SCRATCH, "ds14-userdata");
    fs.mkdirSync(ud, { recursive: true });
    fs.writeFileSync(path.join(ud, "team-people.json"), JSON.stringify(removed));
    const held = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, userData: ud });
    const readmitted = { [w.team.id]: { [personOf("kasia")]: { code: codeOf("kasia"), at: NOW } } };
    const r = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, people: readmitted });
    return held.admitted.length === 0 && (held.dropDoors || []).length === 1 && held.dropDoors[0].desk === again.id
      && r.admitted.length === 1 && r.admitted[0] === again.id
      || (console.error("ds14 " + JSON.stringify({ held: held.admitted, drop: held.dropDoors, r: r.admitted })), false);
  });

  await leg("ds15 strangers at the door with the roster at 29 of 30: a request with no invitation is asked of known() before the teammates' limit, so a stranger never takes the last place, is handed back to be dropped rather than waiting as \"limit\", and the known desk is let in", async () => {
    const results = [];
    for (const relay of [true]) {
      /* When relay is true, relayTeamWith writes seat.json straight into w.share/desks/<id>/seat.json (the relay's mirror, read by Studio). */
      const w = relay ? await relayTeamWith("ds15r") : await teamWith(1, "ds15f");
      const strangers = [doorDesk(w, "Stranger one", { person: "piotr" }), doorDesk(w, "Stranger two", { person: "zofia" })];
      const friend = doorDesk(w, "Kasia's second", { person: "kasia" });
      /* The limit as studio.mjs's canAdmit keeps it: 29 teammates, room for one more, each place taken as it is granted. */
      let count = 29, granted = [];
      const canAdmit = (id) => { if (count < 30) { count++; granted.push(id); return true; } return "limit"; };
      const known = (id) => id === friend.id;
      const teamKey = w.teamKeys[w.team.id][1];
      const r = JOIN.admitWaiting(w.share, w.team, teamKey, NOW, null, canAdmit, known);
      const drop = (r.refused || []).map((x) => x.desk).sort();
      results.push({ relay, admitted: r.admitted, granted, limit: r.skipped.filter((s) => s.why === "limit").map((s) => s.id), drop,
        ok: r.admitted.length === 1 && r.admitted[0] === friend.id && JSON.stringify(granted) === JSON.stringify([friend.id])
          && !r.skipped.some((s) => s.why === "limit")
          && (relay ? JSON.stringify(drop) === JSON.stringify(strangers.map((d) => d.id).sort()) : drop.length === 0) });
    }
    return results.every((x) => x.ok) || (console.error("ds15 " + JSON.stringify(results)), false);
  });

  await leg("ds16 a certificate under a revoked service key names no known person: watchAdmit given the revoked list lets the known person's desk wait, and given none lets it in; and every watchAdmit and seatProofs call the shell makes hands over the revoked list (revokedKeysNow)", async () => {
    const run = async (revoked, tag) => {
      const w = await teamWith(1, tag);
      /* Both writes go straight into w.share/desks/<id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
      w.seat(w.desks[0], { person: "kasia" });
      const known = makeDesk(w.share, w.team.id, "Kasia's second");
      w.seat(known, { person: "kasia" });
      const r = await Studio.watchAdmit(w.share, w.keyAt, PASS, Object.assign({ teamKeys: w.teamKeys, seatRef: REF }, revoked ? { revoked } : {}));
      return r.admitted.length;
    };
    const cut = await run([SERVICEK.pub], "ds16-revoked"), open = await run([], "ds16-none");
    /* The shell's calls, each from its thread.call to the call's close, carry the revoked list. */
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    const calls = (text) => [...text.matchAll(/thread\.call\("(watchAdmit|seatProofs)",[\s\S]*?\)\);/g)].map((m) => m[0]);
    const carry = (text) => { const c = calls(text); return c.length >= 2 && c.every((x) => /revoked: await revokedKeysNow\(\)/.test(x)); };
    /* Each call's revoked list planted away in memory turns this leg red; with ETIUDA_PLANTS=off the plants are not made (plant-hold pk-off). */
    const plantsHold = process.env.ETIUDA_PLANTS === "off" || calls(shell).every((x) => !carry(shell.split(x).join(x.replace(/revoked: await revokedKeysNow\(\), /, ""))));
    return cut === 0 && open === 1 && carry(shell) && plantsHold
      || (console.error("ds16 " + JSON.stringify({ cut, open, calls: calls(shell).map((x) => x.slice(0, 40) + (/revoked:/.test(x) ? " +revoked" : " -revoked")) })), false);
  });

  await leg("ds17 a seat file whose issued lies past the Date range is shape, read alone and in the pass, and the team's other desks are still judged", async () => {
    const w = await teamWith(2, "ds17");
    const [a, b] = w.desks, far = 8640000000000001;
    /* Both writes go straight into w.share/desks/<id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
    w.seat(a, { person: "kasia", issued: far, until: far + 1000 });
    w.seat(b, { person: "piotr" });
    let alone = null, r = null;
    try { alone = D.checkSeat(JSON.parse(fs.readFileSync(path.join(w.share, "desks", a.id, "seat.json"), "utf8")), { desk: a.id, deskKey: a.pub, ref: REF, now: NOW }).why; }
    catch { alone = "threw"; }
    try { r = await w.proofs(); } catch { r = null; }
    const got = (d) => r && r.opened[d.id] && r.opened[d.id].got;
    return alone === "shape" && !!got(a) && got(a).why === "shape" && !!got(b) && got(b).ok === true
      || (console.error("ds17 " + JSON.stringify({ alone, pass: r ? { a: got(a), b: got(b) && got(b).ok } : "threw" })), false);
  });

  await leg("ds18 a desk whose request to join carries one seat document and whose seat.json is a later, different one (or expired or signed out) is read by seat.json, not the request: Desks state, what Free seat would send, and the same-person set", async () => {
    const w = await teamWith(0, "ds18");
    /* A desk admitted with a request to join (w.share/desks/<a.id>/join.json) carrying an in-date seat for "mira". */
    /* Let in as the watch lets a request in (was: by an invitation it proved, before the hand-carried link was removed). */
    const a = doorDesk(w, "Harbour one", { person: "mira", issued: now - 2 * DAY, until: now + 28 * DAY, noDoor: true });
    w.team = await letIn(w.share, w.keyAt, w.teamKeys[w.team.id][1], [a]);
    /* Before any seat.json arrives, the request's copy stands in. */
    const b0 = D.seatBook({}, (await w.proofs()).opened, now);
    /* Case 1: a later, different in-date seat.json ("piotr") reaches w.share/desks/<a.id>/seat.json (standing for the lead's mirror). */
    w.seat(a, { person: "piotr", issued: now - 60000 });
    const b1 = D.seatBook({}, (await w.proofs()).opened, now);
    const piotrSecond = makeDesk(w.share, w.team.id, "Piotr's second");
    /* Writes straight into w.share/desks/<piotrSecond.id>/seat.json (standing for the lead's mirror). */
    w.seat(piotrSecond, { person: "piotr" });
    /* Asking desk whose join.json carries "piotr" while its w.share/desks/<miraSecond.id>/seat.json (the lead's mirror) carries "mira". */
    const miraSecond = doorDesk(w, "Mira's second", { person: "piotr", issued: now - 2 * DAY, until: now + 28 * DAY, noDoor: true });
    w.seat(miraSecond, { person: "mira", issued: now - 60000 });
    const admit1 = await Studio.watchAdmit(w.share, w.keyAt, PASS, { teamKeys: w.teamKeys, seatRef: REF });

    /* Case 2a: request's seat is still in date ("mira"), while w.share/desks/<a.id>/seat.json (the lead's mirror) holds an expired certificate. */
    w.seat(a, { person: "mira", issued: now - 31 * DAY, until: now - DAY });
    const b2 = D.seatBook(b1, (await w.proofs()).opened, now);
    const admit2 = await Studio.watchAdmit(w.share, w.keyAt, PASS, { teamKeys: w.teamKeys, seatRef: REF });

    /* Case 2b: request's seat is still in date ("mira"), while w.share/desks/<a.id>/seat.json (the lead's mirror) is cleared / signed out ({format:2}). */
    fs.writeFileSync(path.join(w.share, "desks", a.id, "seat.json"), "{\"format\":2}");
    const b3 = D.seatBook(b2, (await w.proofs()).opened, now);
    const admit3 = await Studio.watchAdmit(w.share, w.keyAt, PASS, { teamKeys: w.teamKeys, seatRef: REF });

    const case0 = b0.desks[a.id].state === "seated" && b0.desks[a.id].seat === personOf("mira");
    const case1 = b1.desks[a.id].state === "seated" && b1.desks[a.id].seat === personOf("piotr")
      /* MOVED for board 1017 (Studio sends no person's code): the entry holds no code. Was: "b1.desks[a.id].code === codeOf("piotr")". */
      && !("code" in b1.desks[a.id]) && b1.desks[a.id].seat !== personOf("mira")
      && admit1.admitted.length === 1 && admit1.admitted[0] === piotrSecond.id;
    const case2a = b2.desks[a.id].state === "expired" && !b2.desks[a.id].seat && admit2.admitted.length === 0;
    const case2b = b3.desks[a.id].state === "bad" && !b3.desks[a.id].seat && admit3.admitted.length === 0;
    return case0 && case1 && case2a && case2b
      || (console.error("ds18 " + JSON.stringify({ case0, case1, case2a, case2b, s1: b1.desks[a.id].state, a1: admit1.admitted, s2: b2.desks[a.id].state, a2: admit2.admitted, s3: b3.desks[a.id].state, a3: admit3.admitted })), false);
  });

  /* The half of it that is the
     seat door. Its other half, a seat.json landing in a mirror through that syncer, went with the syncer; a relay team's mirror
     is read as this folder is, by the same watch. */
  await leg("ds19 a desk's seat.json moves the watch's stamp of the team's folder, so the look it moves reads it, and a renewed one moves it again; and the shell's Desks answer carries the seat book", async () => {
    const w = await teamWith(1, "ds19");
    const [x] = w.desks;
    const W = await import("../src/team-watch.mjs");
    const stamp = () => W.folderStamp(w.share, new Map());
    const s0 = stamp();
    w.seat(x, { person: "mira", issued: now - 60000 });
    const s1 = stamp();
    const b1 = D.seatBook({}, (await w.proofs()).opened, now);
    await new Promise((r) => setTimeout(r, 40));
    w.seat(x, { person: "mira", issued: now - 30000 });
    const s2 = stamp();
    /* The shell's Desks answer: withLapse hands the page the seat book the watch's pass kept (seatsShown); planted away in memory it
       is red, and ETIUDA_PLANTS=off makes no plant (plant-hold pk-off). */
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    const GUARD = "withLicence.seats = await seatsShown(withLicence.team.id); /* plant:s3-desks-seats */";
    const carries = (text) => text.includes(GUARD) && /async function withLapse\(/.test(text);
    const plantHolds = process.env.ETIUDA_PLANTS === "off" || !carries(shell.split(GUARD).join(""));
    const ok = s0 !== s1 && s1 !== s2 && b1.desks[x.id] && b1.desks[x.id].state === "seated" && carries(shell) && plantHolds;
    if (!ok) console.error("ds19 " + JSON.stringify({ moved1: s0 !== s1, moved2: s1 !== s2, state: b1.desks[x.id] && b1.desks[x.id].state, carries: carries(shell), plantHolds }));
    return ok;
  });

  /* ---- board 1017, fold 95's B: a member seated by their own Join is let in at their relay team's door ------------------- */
  await leg("ds20 at a relay team's door a desk whose certificate names a person the lead's list shows added, seated and on this team is let in with nobody acting, kept from the list; one listed seated false, on the lead's other relay team, not added, or not listed is not let in and is handed back to be dropped", async () => {
    /* relayTeamWith writes seat.json straight into w.share/desks/<id>/seat.json (the relay's mirror, read by Studio). */
    const w = await relayTeamWith("ds20");
    const other = "t-" + "0f".repeat(8);
    const jo = doorDesk(w, "Jo's first", { person: "jo" }), freed = doorDesk(w, "Fen's", { person: "fen" }), moved = doorDesk(w, "Oli's", { person: "oli" });
    const bare = doorDesk(w, "Nia's", { person: "nia" }), unlisted = doorDesk(w, "Una's", { person: "una" }), notAdded = doorDesk(w, "Ned's", { person: "ned" });
    const listed = [{ person: personOf("jo"), team: w.team.id, seated: true }, { person: personOf("fen"), team: w.team.id, seated: false },
      { person: personOf("oli"), team: other, seated: true }, { person: personOf("nia"), added: false }, { person: personOf("ned"), added: false, team: w.team.id, seated: true }];
    const people = D.joinedPeople({}, w.team.id, listed, NOW) || {};
    const r = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, people });
    const drop = (r.dropDoors || []).map((x) => x.desk).sort();
    const kept = Object.keys(people[w.team.id] || {});
    return r.admitted.length === 1 && r.admitted[0] === jo.id && JSON.stringify(kept) === JSON.stringify([personOf("jo")])
      && people[w.team.id][personOf("jo")].via === "join" && !people[other]
      && JSON.stringify(drop) === JSON.stringify([freed.id, moved.id, bare.id, unlisted.id, notAdded.id].sort())
      || (console.error("ds20 " + JSON.stringify({ r: r.admitted, kept, drop })), false);
  });

  /* MOVED (the test architect's read of c2ccb0e1, findings 1 and 4). Old sentence: "a member kept from the list stays known past its window and goes
     when it shows them seated false; an admission by code is left as it is; a person the lead removed is taken back only by a read after the removal
     with no withdrawal owed". New (moved again for the read of ec990251, which held the service's place time against Studio's removal time, two
     clocks): the list names every Join of the lead's teams, so a kept Join missing from it goes too; a read naming no row on the team is ignored; a
     removed person comes back only by a list asked after the service answered the removal. */
  await leg("ds21 a member kept from the list goes when it shows them seated false or no longer lists them, a read naming nobody on the team being ignored; an admission by code is left as it is; a person the lead removed is taken back only by a list asked after the service answered the removal, never while it is owed, and never on a mark with no answer", async () => {
    /* relayTeamWith writes seat.json straight into w.share/desks/<id>/seat.json (the relay's mirror, read by Studio). */
    const w = await relayTeamWith("ds21");
    const T = w.team.id, JO = personOf("jo"), KIT = personOf("kit"), REM = personOf("rem");
    const kept = D.joinedPeople({}, T, [{ person: JO, team: T, seated: true }], NOW);
    const again = D.joinedPeople(kept, T, [{ person: JO, team: T, seated: true }], NOW + DAY);
    const missing = D.joinedPeople(kept, T, [{ person: personOf("ann"), team: T, seated: true }], NOW + DAY);
    /* MOVED (the test architect's read of ff35a9e5, finding 5): old, a read naming nobody on the team changed nothing; new, it drops nothing and marks
       the kept Join unsure, once, until a read naming the team confirms it. */
    const blank = D.joinedPeople(kept, T, [], NOW + DAY);
    const ignored = [D.joinedPeople(blank, T, [{ person: JO, team: null }], NOW + DAY)];
    const sure = blank ? D.joinedPeople(blank, T, [{ person: JO, team: T, seated: true }], NOW + DAY) : null;
    const byCode = Object.assign({}, kept, { [T]: Object.assign({}, kept[T], { [KIT]: { code: codeOf("kit"), at: NOW } }) });
    const gone = D.joinedPeople(byCode, T, [{ person: JO, team: T, seated: false }, { person: KIT, team: T, seated: false }], NOW + 2 * DAY);
    /* On a team of its own, where no roster desk's certificate names Jo (a roster person is known by that path, ds9 and ds12). */
    const v = await relayTeamWith("ds21-after");
    const third = doorDesk(v, "Jo's third", { person: "jo" });
    const after = await Studio.watchAdmit(v.share, v.keyAt, PASS, { auto: false, teamKeys: v.teamKeys, seatRef: REF, people: gone ? { [v.team.id]: gone[T] } : {} });
    const keptHere = await Studio.watchAdmit(v.share, v.keyAt, PASS, { auto: false, teamKeys: v.teamKeys, seatRef: REF, people: { [v.team.id]: kept[T] } });
    const row = [{ person: REM, team: T, seated: true }];
    const mark = (extra) => ({ [T]: { [REM]: Object.assign({ via: "join", at: NOW - 3000, removed: NOW - 1000 }, extra) } });
    const stillOut = [D.joinedPeople(mark({ withdraw: true, ackAt: NOW - 500 }), T, row, NOW), D.joinedPeople(mark({ unplace: true, ackAt: NOW - 500 }), T, row, NOW),
      D.joinedPeople(mark({}), T, row, NOW + DAY), D.joinedPeople(mark({ ackAt: NOW + 500 }), T, row, NOW)];
    const fresh = D.joinedPeople(mark({ ackAt: NOW - 500 }), T, row, NOW);
    return !!kept && kept[T][JO].via === "join" && kept[T][JO].at === NOW && again === null && !!missing && !missing[T][JO] && ignored.every((x) => x === null)
      && !!blank && blank[T][JO].unsure === true && blank[T][JO].via === "join" && !!sure && !("unsure" in sure[T][JO])
      && !!gone && !gone[T][JO] && !!gone[T][KIT] && gone[T][KIT].code === codeOf("kit")
      && after.admitted.length === 0 && (after.dropDoors || []).some((x) => x.desk === third.id) && keptHere.admitted.length === 1 && keptHere.admitted[0] === third.id
      && stillOut.every((x) => x === null) && !!fresh && fresh[T][REM].via === "join" && fresh[T][REM].at === NOW && !("removed" in fresh[T][REM])
      || (console.error("ds21 " + JSON.stringify({ kept, again, missing, blank, ignored, sure, gone, after: after.admitted, keptHere: keptHere.admitted, stillOut, fresh })), false);
  });

  /* MOVED (the test architect's read of c2ccb0e1: ds22's shell half matched the source). Old sentence: "a refused request at the door is dropped only
     once a list read after it was first refused still refuses it, and every one where no list is to be had; the shell reads the list and keeps its
     Joins before the watch's admission and on the people screen, drops only what that leaves, and counts a kept Join as its own admission for Remove".
     New: the look itself (src/desk-seat.mjs doorLook, the shell's own) is driven with the watch's admission stood in. */
  await leg("ds22 one look at the door, driven: the first pass admits without the kept Joins and reads nothing where it refuses nothing; a refused request makes one read at or after the look, the Joins it names kept, a second pass by that read's own rows, and a drop of what that still refuses; a read naming nobody on the team admits nobody by older kept Joins; no read allowed now drops nothing and asks a later look; no list at all drops the first pass's refusals; the shell hands its watch to that look", async () => {
    const T = "t-" + "ab".repeat(8), JO = personOf("jo"), STALE = personOf("old");
    const run = async (o) => {
      let store = o.store || { [T]: { [STALE]: { via: "join", at: 1 } } };
      const calls = { admit: [], fresh: [], drop: [], relook: 0 };
      const admit = async (people) => {
        calls.admit.push(Object.keys(people[T] || {}));
        const known = new Set(Object.keys(people[T] || {}));
        const asking = o.asking || [];
        return { admitted: asking.filter((x) => known.has(x.person)).map((x) => x.desk), dropDoors: asking.filter((x) => !known.has(x.person)).map((x) => ({ desk: x.desk, door: x.door })) };
      };
      const r = await D.doorLook({ team: T, lookAt: 1000, people: () => store, admit,
        fresh: async (since) => { calls.fresh.push(since); return o.fresh; },
        keep: (people, at) => { const next = D.joinedPeople(store, T, people, at); if (next) store = next; },
        drop: async (refused) => { calls.drop.push(refused.map((x) => x.desk)); }, relook: () => { calls.relook++; } });
      return { r, calls, store };
    };
    const jo = { desk: "k-" + "1a".repeat(8), door: "d1", person: JO }, eve = { desk: "k-" + "2b".repeat(8), door: "d2", person: personOf("eve") };
    const quiet = await run({ asking: [], fresh: { at: 1001, people: [] } });
    const member = await run({ asking: [jo, eve], fresh: { at: 1001, people: [{ person: JO, team: T, seated: true }] } });
    const blank = await run({ asking: [jo], store: { [T]: { [JO]: { via: "join", at: 1 } } }, fresh: { at: 1001, people: [{ person: JO, team: null }] } });
    const wait = await run({ asking: [jo], fresh: null });
    const noList = await run({ asking: [jo, eve], fresh: false });
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").replace(/\r\n/g, "\n");
    const parts = {
      quiet: quiet.r.passes === 1 && quiet.calls.fresh.length === 0 && quiet.calls.drop.length === 0 && JSON.stringify(quiet.calls.admit) === "[[]]",
      member: member.r.passes === 2 && JSON.stringify(member.calls.fresh) === "[1000]" && JSON.stringify(member.calls.admit) === JSON.stringify([[], [JO]])
        && JSON.stringify(member.calls.drop) === JSON.stringify([[eve.desk]]) && !member.store[T][STALE] && member.store[T][JO].via === "join",
      wait: wait.r.read === "wait" && wait.calls.drop.length === 0 && wait.calls.relook === 1 && wait.calls.admit.length === 1,
      blank: blank.r.passes === 2 && JSON.stringify(blank.calls.admit) === "[[],[]]" && JSON.stringify(blank.calls.drop) === JSON.stringify([[jo.desk]])
        && !!blank.store[T][JO],
      noList: noList.r.read === "no-list" && JSON.stringify(noList.calls.drop) === JSON.stringify([[jo.desk, eve.desk]]) && noList.calls.admit.length === 1,
      shell: shell.includes("await (await deskSeatLib()).doorLook({ team: t.team, lookAt: Date.now(), people: readTeamPeople, admit: admitOnce,")
        && shell.includes("fresh: (since) => joinedFresh(t.team, since), keep: (people, at) => joinedKept(t.team, people, at),")
        && /answer\("studio:person-confirm"[\s\S]{0,900}joinList = Object\.assign\(\{\}, joinList, \{ at: 0 \}\);/.test(shell)
        /* MOVED for board 1017 (Studio sends no person's code): an entry by pseudonym (via "admit") counts as an admission too.
           Was: shell.includes("(typeof m[person].code === \"string\" || m[person].via === \"join\")"). */
        && shell.includes("(typeof m[person].code === \"string\" || m[person].via === \"admit\" || m[person].via === \"join\")"),
    };
    return Object.values(parts).every(Boolean) || (console.error("ds22 " + JSON.stringify({ parts, member: member.calls, blank: blank.calls, wait: wait.calls, noList: noList.calls })), false);
  });

  await leg("ds27 a computer taken off the team and asking again is let in only where the list read at this look names its person on the team, or this Studio admitted them since; people kept from before the removal let nobody in; its old request is never handed back, a refused one is, and the Team page shows neither waiting", async () => {
    /* relayTeamWith writes seat.json straight into w.share/desks/<id>/seat.json (the relay's mirror, read by Studio). */
    const w = await relayTeamWith("ds27"), Store = await import("../src/team-store.mjs"), T = w.team.id, JO = personOf("jo"), KIT = personOf("kit");
    const ud = path.join(SCRATCH, "ds27-userdata"), tf = Store.teamsFile(ud);
    fs.mkdirSync(ud, { recursive: true });
    Store.keepRelay(tf, T, "3c".repeat(16), "https://etiuda.dev/relay/v1/");
    const jo = doorDesk(w, "Jo's", { person: "jo" }), kit = doorDesk(w, "Kit's", { person: "kit" }), eve = doorDesk(w, "Eve's", { person: "eve" });
    for (const x of [jo, kit, eve]) Store.markAsked(tf, T, x.id, { id: crypto.randomBytes(16).toString("hex"), epoch: 1, counter: 1, door: x.door });
    const off = (x, at, epoch) => Store.markRemoved(tf, T, { id: x.id, key: x.pub }, at, epoch, {});
    const look = (people, named) => Studio.watchAdmit(w.share, w.keyAt, PASS, { teamKeys: w.teamKeys, seatRef: REF, teamsFile: tf, people: { [T]: people }, named });
    const dropped = (r) => (r.dropDoors || []).map((x) => x.desk).sort(), waits = async () => (await Studio.teamFacts("", { atFolder: w.share, key: w.keyAt, teamsFile: tf })).requests.map((x) => x.id).sort();
    const T0 = Date.now(), was = { [JO]: { via: "order", at: T0 - 9 * DAY }, [KIT]: { via: "move", at: T0 - 9 * DAY } };
    for (const x of [jo, kit]) { seatLeft(w, x, x.person); off(x, T0 + 1000, 2); }
    const old = await look({}, []), judgedOld = Store.askedDoorDesks(tf, T);
    for (const x of [jo, kit]) off(x, T0 - DAY, 3);
    const stale = await look(was, []), judged = Store.askedDoorDesks(tf, T), waiting = await waits();
    Store.markAskedDone(tf, T, eve.id, eve.door);
    const after = await waits();
    const back = await look(Object.assign({}, was, { [KIT]: { via: "order", at: T0 - 1000 } }), [{ person: JO, placed: T0 - 1000 }]);
    const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const parts = { old: !old.admitted.length && eq(dropped(old), [eve.id]) && eq(judgedOld, [eve.id]),
      stale: !stale.admitted.length && eq(dropped(stale), [jo.id, kit.id, eve.id].sort()) && eq(judged, [jo.id, kit.id, eve.id].sort()),
      waiting: eq(waiting, [eve.id]) && !after.length, back: eq(back.admitted.slice().sort(), [jo.id, kit.id].sort()) };
    return Object.values(parts).every(Boolean) || (console.error("ds27 " + JSON.stringify({ parts, old: dropped(old), stale: [stale.admitted, dropped(stale)], judged, waiting, after, back: back.admitted })), false);
  });

  await leg("ds28 a computer taken off the team is judged by the certificate inside its new request, never by the seat.json it left behind: let in where that file has run out or is from before its seat was freed, and not on a file that names a person the list names where the request names another", async () => {
    const w = await relayTeamWith("ds28"), Store = await import("../src/team-store.mjs"), T = w.team.id, JO = personOf("jo"), KIT = personOf("kit");
    const ud = path.join(SCRATCH, "ds28-userdata"), tf = Store.teamsFile(ud), at = Date.now();
    fs.mkdirSync(ud, { recursive: true });
    Store.keepRelay(tf, T, "3d".repeat(16), "https://etiuda.dev/relay/v1/");
    const jo = doorDesk(w, "Jo's", { person: "jo", issued: at - 1000 }), kit = doorDesk(w, "Kit's", { person: "kit", issued: at - 1000 }), eve = doorDesk(w, "Eve's", { person: "eve", issued: at - 1000 });
    const left = (x, o) => fs.writeFileSync(path.join(w.share, "desks", x.id, "seat.json"), JSON.stringify({ format: 2, desk: x.id, certificate: certFor(x.pub, o) }));
    left(jo, { person: "jo", issued: at - 40 * DAY, until: at - 33 * DAY });
    left(kit, { person: "kit", issued: at - 3 * DAY, until: at + 4 * DAY });
    left(eve, { person: "jo", issued: at - 3 * DAY, until: at + 4 * DAY });
    for (const x of [jo, kit, eve]) {
      Store.markAsked(tf, T, x.id, { id: crypto.randomBytes(16).toString("hex"), epoch: 1, counter: 1, door: x.door });
      Store.markRemoved(tf, T, { id: x.id, key: x.pub }, at - 2 * DAY, 2, {});
    }
    const people = { [JO]: { via: "order", at: at - DAY }, [KIT]: { via: "order", at: at - DAY }, [personOf("eve")]: { via: "order", at: at - 9 * DAY } };
    const got = await Studio.watchAdmit(w.share, w.keyAt, PASS, { teamKeys: w.teamKeys, seatRef: REF, teamsFile: tf, people: { [T]: people }, named: [JO, KIT].map((person) => ({ person, placed: at - DAY })),
      grant: { freed: [{ key: kit.pub, at: at - 2 * DAY }] } });
    const parts = { ranOut: got.admitted.includes(jo.id), freed: got.admitted.includes(kit.id), other: !got.admitted.includes(eve.id) };
    return Object.values(parts).every(Boolean) || (console.error("ds28 " + JSON.stringify(parts)), false);
  });

  /* A team of the leader's with two computers, each its own teams file: `off` records a removal on the first, by its clock and, where given, the
     service's; `share` carries the removal record to the second as the lead book does; `door` is a look at the second's door over the list's `rows`. */
  const twoStudios = async (tag) => {
    const w = await relayTeamWith(tag), Store = await import("../src/team-store.mjs"), Book = await import("../src/lead-book.mjs"), T = w.team.id;
    const files = ["a", "b"].map((x) => { const ud = path.join(SCRATCH, tag + "-userdata-" + x); fs.mkdirSync(ud, { recursive: true }); return Store.teamsFile(ud); });
    for (const f of files) Store.keepRelay(f, T, "3e".repeat(16), "https://etiuda.dev/relay/v1/");
    return { w, T, Store, files, off: (x, at, epoch, service, person, file, left) => (!person && left !== "" && seatLeft(w, x, left || x.person), Store.markRemoved(file || files[0], T, { id: x.id, key: x.pub }, at, epoch, {}, { service, person: person && personOf(person) })),
      share: async () => { const held = async () => (await heldTeam(w.share, { key: w.keyAt })).team, book = { folder: w.share, keyFile: w.keyAt, secret: PASS };
        await Book.publishLeadBook(Object.assign({ team: await held(), teamsFile: files[0], teamKey: (w.teamKeys[T] || {})[1] }, book));
        const got = await Book.absorbLeadBook(Object.assign({ team: await held(), teamsFile: files[1] }, book));
        if (!got.book) throw new Error("the lead book did not reach the second computer"); },
      asks: (x) => { for (const f of files) Store.markAsked(f, T, x.id, { id: crypto.randomBytes(16).toString("hex"), epoch: 1, counter: 1, door: x.door }); },
      row: (person, placed) => ({ person: personOf(person), signedIn: "2026-11-01", team: T, seated: true, placed }),
      door: async (rows, kept, file) => { const seen = { admitted: [], dropped: [] }; let book = { [T]: kept || {} };
        await D.doorLook({ team: T, lookAt: Date.now(), people: () => book, fresh: async () => (rows ? { at: Date.now(), people: rows } : false), relook: () => {},
          keep: async (people, at) => { book = D.joinedPeople(book, T, people, at) || book; }, knew: async (k) => { seen.knocks = k; }, drop: async (r) => { seen.dropped = r.map((x) => x.desk).sort(); },
          admit: async (people, named) => { const r = await Studio.watchAdmit(w.share, w.keyAt, PASS, { teamKeys: w.teamKeys, seatRef: REF, teamsFile: file || files[1], people, named });
            seen.admitted = seen.admitted.concat(r.admitted || []); return r; } });
        return seen; } };
  };

  await leg("ds29 someone removed on one of the leader's computers, or on a computer whose person nobody knew, is not let in by the other for being on the service's list still: only where they were put on the team since, by an administrator, an invitation joined or a move, by the service's clock whichever way this computer's stands", async () => {
    const S = await twoStudios("ds29"), now = Date.now(), M = 60000, parts = {}, only = (r, x) => r.admitted.join() === x.id && !r.dropped.length, none = (r, x) => !r.admitted.length && r.dropped.join() === x.id;
    const ask = (name, person) => { const x = doorDesk(S.w, name, { person }); S.asks(x); return x; };
    /* The service was never told: it names each as it did. `placed` before the removal, then after it. */
    const jo = ask("Jo's", "jo");
    S.off(jo, now - 60 * M, 2, now - 60 * M); await S.share();
    parts.stillNamed = none(await S.door([S.row("jo", now - 90 * M)]), jo);
    parts.noTime = none(await S.door([S.row("jo", undefined)]), jo) && none(await S.door([S.row("jo", 0)]), jo);
    /* The Join kept here at that look, at this computer's own time now, is that list and no word of its own. */
    parts.keptJoin = none(await S.door([S.row("jo", now - 90 * M)], { [personOf("jo")]: { via: "join", at: now } }), jo);
    /* A move or an order this computer reads late is from when the service was given it. */
    parts.late = none(await S.door([S.row("jo", now - 90 * M)], { [personOf("jo")]: { via: "move", at: now, placed: now - 95 * M } }), jo);
    parts.again = only(await S.door([S.row("jo", now - 59 * M)]), jo);
    /* A computer whose person this Studio did not know as it took it off, so the service was told nothing: the same at that Studio's own door, the
       person's Join still kept there. */
    const una = ask("Una's", "una"), kept = { [personOf("una")]: { via: "join", at: now - 80 * M } };
    S.off(una, now - 60 * M, 2, now - 60 * M);
    parts.nobodyKnown = none(await S.door([S.row("una", now - 90 * M)], kept, S.files[0]), una) && only(await S.door([S.row("una", now - 59 * M)], kept, S.files[0]), una);
    const kit = ask("Kit's", "kit");
    S.off(kit, now - 60 * M, 2, now - 60 * M); await S.share();
    parts.order = only(await S.door([S.row("kit", now - 90 * M)], { [personOf("kit")]: { via: "order", at: now, placed: now - 59 * M } }), kit);
    /* This computer four minutes behind the service: put on a minute before the removal, whose own time reads earlier still; then a minute after. */
    const eve = ask("Eve's", "eve");
    S.off(eve, now - 64 * M, 2, now - 60 * M); await S.share();
    parts.behind = none(await S.door([S.row("eve", now - 61 * M)]), eve) && only(await S.door([S.row("eve", now - 59 * M)]), eve);
    /* Four minutes ahead of it: added again a minute after, though the removal's own time reads later. */
    const ola = ask("Ola's", "ola");
    S.off(ola, now - 56 * M, 2, now - 60 * M); await S.share();
    parts.ahead = only(await S.door([S.row("ola", now - 59 * M)]), ola);
    /* The service's time never learnt: the most the clocks may differ is waited out, and nobody slips in. */
    const jan = ask("Jan's", "jan");
    S.off(jan, now - 60 * M, 2); await S.share();
    parts.unknown = none(await S.door([S.row("jan", now - 56 * M)]), jan) && only(await S.door([S.row("jan", now - 54 * M)]), jan);
    return Object.values(parts).every(Boolean) || (console.error("ds29 " + JSON.stringify(parts)), false);
  });

  await leg("ds30 the removal record keeps when a computer was taken off by the service's clock, added to the same removal where it was written first without it and shared with the leader's other computers; someone on the team by another computer comes back with the one taken off; and a person a removal may have been of is not said to be on the team already", async () => {
    const S = await twoStudios("ds30"), now = Date.now(), M = 60000, parts = {}, at = (f, x) => (S.Store.removedOf(S.files[f], S.T)[x.id] || {}).service;
    const jo = doorDesk(S.w, "Jo's", { person: "jo" });
    S.off(jo, now - 60 * M, 2);
    const bare = at(0, jo);
    const added = S.off(jo, now - 60 * M, 2, now - 61 * M), first = at(0, jo);
    const second = S.off(jo, now - 60 * M, 2, now), later = S.off(jo, now - 59 * M, 2);
    parts.kept = bare === undefined && added === true && first === now - 61 * M && second === false && later === true && at(0, jo) === undefined;
    S.off(jo, now - 58 * M, 3, now - 58 * M);
    await S.share();
    parts.shared = at(1, jo) === now - 58 * M;
    parts.time = S.Store.offTime({ at: 5, service: 3 }) === 3 && S.Store.offTime({ at: 5 }) === 5 + 5 * M;
    /* Jo's other computer is let in and on the team; the one taken off then comes back with it. */
    const other = doorDesk(S.w, "Jo's second", { person: "jo" });
    S.asks(other);
    const on = await S.door([S.row("jo", now - 90 * M)]);
    S.asks(jo);
    const both = await S.door([S.row("jo", now - 90 * M)]);
    parts.another = on.admitted.join() === other.id && both.admitted.join() === jo.id;
    const row = (placed, o) => Object.assign({ person: personOf("eve"), team: S.T, seated: true, placed }, o), off = now - 60 * M, join = { via: "join", at: now };
    parts.offSince = D.offSince(row(off - 1), S.T, join, off) && D.offSince(row(undefined), S.T, join, off) && !D.offSince(row(off + 1), S.T, join, off) && !D.offSince(row(off - 1), S.T, join, 0)
      && !D.offSince(row(off - 1, { team: "t-" + "0".repeat(16) }), S.T, join, off) && !D.offSince(row(off - 1), S.T, { via: "order", at: now, placed: off + 1 }, off);
    return Object.values(parts).every(Boolean) || (console.error("ds30 " + JSON.stringify({ parts, bare, added, first, second, later, on, both })), false);
  });

  await leg("ds31 this Studio reads the service's clock off its answers and hands each removal its time there: an administrator's order by the order's own, one that waited by the press; an Admit is after every removal on record; and the list's time of each person reaches the door and the page", async () => {
    const text = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8"), shell = text("shell/main.js"), wire = text("src/wire.cjs"), C = await import("../src/licence-client.mjs"), O = await import("../src/people-orders.mjs"), Move = await import("../src/move.mjs"), T = "t-" + "a".repeat(16), P = "7".repeat(64);
    const src = wire.slice(wire.indexOf("const DATE_WITHIN_MS"), wire.indexOf("/** The relay's socket at"));
    const at = (asked, came, date) => { let clock = asked; const got = new Function("Date", src + "\nreturn { dated, serviceTime };")({ now: () => clock, parse: Date.parse });
      return { before: got.serviceTime(asked), go: async () => { await got.dated(asked, (async () => { clock = came; return { header: (n) => (n === "date" ? date : null) }; })()); return got.serviceTime(asked); } }; };
    const S = Date.parse("Mon, 02 Nov 2026 09:00:00 GMT"), date = new Date(S).toUTCString(), behind = at(S - 240000, S - 239000, date), slow = at(S, S + 6000, date), none = at(S, S + 10, null);
    const parts = { clock: behind.before === null && await behind.go() === S + 999 && await slow.go() === null && await none.go() === null,
      doors: (wire.match(/return dated\(Date\.now\(\), bounded\("the (?:server|licence service)"/g) || []).length === 2,
      record: /d\.service = Number\.isFinite\(orderedAt\) \? orderedAt : Number\.isFinite\(pressed\) \? pressed : wire\.serviceTime\(r && r\.removedAt\);/.test(shell) && /ordersOff\(t, new Map\(/.test(shell)
        && /removeDeskNow\("", t\.team, desks, t\.folder, persons\)/.test(shell),
      page: /!D\.offSince\(p, teamId, admitted\[p\.person\], lastOff\(p\.person\)\)\)\) \/\* plant:members-off \*\//.test(shell),
      order: O.markOn({}, { team: T, person: P, order: "1".repeat(32), at: 5 }, 9)[T][P].placed === 5,
      move: Move.notePeople({}, T, [{ kind: "in", into: T, move: "2".repeat(32), at: 6, persons: [P] }], 9)[T][P].placed === 6 };
    const open = { privateKey: crypto.generateKeyPairSync("ed25519").privateKey, public: "ab".repeat(32) }, people = [{ person: P, signedIn: "2026-11-01", team: T, seated: true, placed: 7 }, { person: "8".repeat(64), signedIn: "2026-11-01", team: null, placed: 7 }];
    const got = await C.listPeople(async () => ({ status: 200, bytes: Buffer.from(JSON.stringify({ ok: true, people }), "utf8") }), open, S);
    parts.client = got.ok === true && got.people.find((p) => p.person === P).placed === 7 && !("placed" in got.people.find((p) => p.person !== P));
    return Object.values(parts).every(Boolean) || (console.error("ds31 " + JSON.stringify({ parts, got })), false);
  });

  await leg("ds32 a person taken off the team is held to it on every computer of theirs, one never seen before too, at each of the leader's computers: let in only where they were put on the team or admitted since; a removal of a computer whose person nobody knew holds that computer alone, and nobody on the team by another computer is held", async () => {
    const S = await twoStudios("ds32"), now = Date.now(), M = 60000, parts = {}, only = (r, x) => r.admitted.join() === x.id && !r.dropped.length, none = (r, x) => !r.admitted.length && r.dropped.join() === x.id;
    /* A computer taken off that does not ask again, by its id and key; and one that asks. */
    const make = () => ({ id: "k-" + crypto.randomBytes(8).toString("hex"), pub: crypto.randomBytes(32).toString("hex") }), ask = (name, person) => { const x = doorDesk(S.w, name, { person }); S.asks(x); return x; }, kept = (person, e) => ({ [personOf(person)]: e });
    const rec = (f, x) => S.Store.removedOf(S.files[f], S.T)[x.id] || {};
    /* The person known: their next computer is refused at both of the leader's computers, whatever this one kept of them from before. */
    S.off(make(), now - 60 * M, 2, now - 60 * M, "jo"); await S.share();
    const jo = ask("Jo's next", "jo"), named = [S.row("jo", now - 90 * M)];
    parts.next = none(await S.door(named), jo) && none(await S.door(named, null, S.files[0]), jo);
    parts.before = none(await S.door(named, kept("jo", { via: "order", at: now, placed: now - 95 * M })), jo) && none(await S.door(named, kept("jo", { via: "admit", at: now - 70 * M })), jo);
    parts.placed = only(await S.door([S.row("jo", now - 59 * M)]), jo);
    S.off(make(), now - 60 * M, 2, now - 60 * M, "kit"); await S.share();
    const kit = ask("Kit's next", "kit");
    parts.admitted = only(await S.door([S.row("kit", now - 90 * M)], kept("kit", { via: "admit", at: now, placed: now - 50 * M })), kit);
    /* The person not known: that computer alone, as the record has nothing else to go by. */
    const una = make();
    S.off(una, now - 60 * M, 2, now - 60 * M); await S.share();
    const una2 = ask("Una's next", "una");
    parts.unknown = !("person" in rec(1, una)) && only(await S.door([S.row("una", now - 90 * M)]), una2);
    /* Kasia is on the team by another computer: the record of one of hers does not hold the rest. */
    S.off(make(), now - 60 * M, 2, now - 60 * M, "kasia"); await S.share();
    const kasia = ask("Kasia's next", "kasia");
    parts.another = only(await S.door([S.row("kasia", now - 90 * M)]), kasia);
    /* The later of two removals holds, whichever of the leader's computers made it and on whichever of the person's; one computer's two records merge to the later. */
    const eve = make(), eveTwo = make();
    S.off(eve, now - 90 * M, 2, now - 90 * M, "eve"); S.off(eve, now - 30 * M, 5, now - 30 * M, "eve", S.files[1]); S.off(eveTwo, now - 80 * M, 3, now - 80 * M, "eve"); await S.share();
    const eveNext = ask("Eve's next", "eve");
    parts.later = rec(1, eve).epoch === 5 && rec(1, eve).person === personOf("eve") && rec(1, eveTwo).person === personOf("eve")
      && none(await S.door([S.row("eve", now - 40 * M)]), eveNext) && only(await S.door([S.row("eve", now - 29 * M)]), eveNext);
    /* One computer taken off as Ann's and, at a later key number, as Bea's: both stay off at both of the leader's computers, each by their own time. */
    const twice = make();
    S.off(twice, now - 60 * M, 2, now - 60 * M, "ann"); S.off(twice, now - 30 * M, 3, now - 30 * M, "bea"); await S.share();
    const ann = ask("Ann's next", "ann");
    parts.earlier = none(await S.door([S.row("ann", now - 90 * M)]), ann) && none(await S.door([S.row("ann", now - 90 * M)], null, S.files[0]), ann) && only(await S.door([S.row("ann", now - 59 * M)]), ann);
    const bea = ask("Bea's next", "bea");
    parts.both = rec(1, twice).person === personOf("bea") && none(await S.door([S.row("bea", now - 90 * M)]), bea) && only(await S.door([S.row("bea", now - 29 * M)]), bea);
    /* Recorded first with neither (a removal whose reseal failed), then filled in, and never emptied. */
    const ola = make();
    S.off(ola, now - 60 * M, 2);
    const filled = S.off(ola, now - 60 * M, 2, now - 60 * M, "ola"), again = S.off(ola, now - 60 * M, 2);
    parts.filled = filled === true && again === false && rec(0, ola).person === personOf("ola") && rec(0, ola).service === now - 60 * M;
    return Object.values(parts).every(Boolean) || (console.error("ds32 " + JSON.stringify(parts)), false);
  });

  await leg("ds36 two of the leader's computers taking the same computer off at one key number: the later by the service's clock holds, however their own clocks stand, by their own where neither knew the service's, and what either knew of the person is kept", async () => {
    const Store = await import("../src/team-store.mjs"), T = "t-" + "d".repeat(16), M = 60000, S = Date.parse("Mon, 02 Nov 2026 09:00:00 GMT"), JO = personOf("jo"), parts = {}, F = { "desks/x/stats.estat": "a".repeat(64) };
    let n = 0;
    /* The record after `list` is written in turn, each {at, service, epoch, person, stays, files}. */
    const after = (...list) => { const file = path.join(SCRATCH, "ds36-" + n++, "teams.json"), d = { id: "k-" + "e".repeat(16), key: "f".repeat(64) }; fs.mkdirSync(path.dirname(file), { recursive: true });
      for (const r of list) Store.markRemoved(file, T, d, r.at, r.epoch || 2, r.files || {}, r);
      return Store.removedOf(file, T)[d.id]; };
    const both = (a, b, ok) => ok(after(a, b)) && ok(after(b, a));
    /* The first computer an hour ahead of the service, the second right: made a minute later, though its own time reads earlier. */
    parts.service = both({ at: S + 60 * M, service: S }, { at: S + M, service: S + M }, (r) => r.service === S + M && r.at === S + M);
    parts.own = both({ at: S + M }, { at: S }, (r) => r.at === S + M && !("service" in r));
    parts.one = both({ at: S, service: S }, { at: S - 4 * M }, (r) => r.at === S - 4 * M && r.service === undefined) && both({ at: S + 9 * M, service: S }, { at: S - 6 * M }, (r) => r.service === S);
    parts.person = both({ at: S, service: S, person: JO }, { at: S + M, service: S + M }, (r) => r.service === S + M && r.person === JO) && both({ at: S, service: S }, { at: S - M, service: S - M, person: JO }, (r) => r.service === S && r.person === JO);
    parts.stays = both({ at: S, service: S, stays: true }, { at: S + M, service: S + M }, (r) => r.stays === true && !("person" in r)) && both({ at: S, service: S, stays: true }, { at: S + M, service: S + M, person: JO }, (r) => r.person === JO && !("stays" in r));
    parts.epoch = both({ at: S + 60 * M, service: S + 60 * M, person: JO }, { at: S, service: S, epoch: 3 }, (r) => r.epoch === 3 && !("person" in r));
    parts.files = both({ at: S, service: S, files: F }, { at: S + M, service: S + M }, (r) => r.service === S + M && JSON.stringify(r.files) === JSON.stringify(F));
    return Object.values(parts).every(Boolean) || (console.error("ds36 " + JSON.stringify(parts)), false);
  });

  await leg("ds37 the seventieth removal of a team loses none of those before it at the leader's other computer: whom each took off and when is shared, and past the bound the oldest go without the list of what their folders held", async () => {
    const S = await twoStudios("ds37"), now = Date.now(), M = 60000, N = 70, F = { "desks/x/stats.estat": "a".repeat(64) };
    const made = Array.from({ length: N }, (_, i) => ({ id: "k-" + crypto.randomBytes(8).toString("hex"), pub: crypto.randomBytes(32).toString("hex"), at: now - (N - i) * M, who: i ? "p" + i : "jo" }));
    for (const x of made) S.Store.markRemoved(S.files[0], S.T, { id: x.id, key: x.pub }, x.at, 2, F, { service: x.at, person: personOf(x.who) });
    await S.share();
    const got = S.Store.removedOf(S.files[1], S.T), jo = doorDesk(S.w, "Jo's next", { person: "jo" });
    S.asks(jo);
    const r = await S.door([S.row("jo", now - 90 * M)]), without = made.filter((x) => got[x.id] && !Object.keys(got[x.id].files).length).map((x) => x.id);
    const parts = { all: made.every((x) => got[x.id] && got[x.id].person === personOf(x.who) && got[x.id].service === x.at), files: without.join() === made.slice(0, 6).map((x) => x.id).join(),
      kept: made.every((x) => Object.keys(S.Store.removedOf(S.files[0], S.T)[x.id].files).length === 1), held: !r.admitted.length && r.dropped.join() === jo.id };
    return Object.values(parts).every(Boolean) || (console.error("ds37 " + JSON.stringify({ parts, n: Object.keys(got).length, without: without.length, r })), false);
  });

  /* The shell's own removal over a teams file and two clocks (`studio`), with what the legs below ask of it. */
  const removalShell = async () => {
    const shell = fs.readFileSync(path.join(ROOT, "shell/main.js"), "utf8"), wire = fs.readFileSync(path.join(ROOT, "src/wire.cjs"), "utf8"), Store = await import("../src/team-store.mjs"), Relay = await import("../src/relay.mjs");
    const fn = (name) => { const i = shell.indexOf("async function " + name + "("); return shell.slice(i, shell.indexOf("\n}\n", i) + 3); };
    const src = wire.slice(wire.indexOf("const DATE_WITHIN_MS"), wire.indexOf("/** The relay's socket at"));
    const T = "t-" + "b".repeat(16), D = "k-" + "c".repeat(16), P = "7".repeat(64), M = 60000, S = Date.parse("Mon, 02 Nov 2026 09:00:00 GMT");
    /* The shell's own removal over this record and this clock: `now` the service's time, `ahead` how far this computer's clock stands ahead of it. */
    const studio = (tag) => {
      const w = { now: S, ahead: 0, inStep: false, on: [D], epoch: 1, who: () => P, told: [], published: 0, up: true, file: path.join(SCRATCH, tag, "teams.json") }, Clock = { now: () => w.now + w.ahead, parse: Date.parse };
      const clock = new Function("Date", src + "\nreturn { dated, serviceTime };")(Clock), nothing = async () => null, roster = () => w.on.map((id) => ({ id, name: "Ada", key: "x" }));
      fs.mkdirSync(path.dirname(w.file), { recursive: true });
      w.heard = () => clock.dated(Clock.now(), Promise.resolve({ header: () => new Date(w.now).toUTCString() }));
      const names = { require: () => crypto, Date: Clock, wire: clock, vault: null, relayRunner: null, RELAY_CAUGHT_UP_TEST: false, process: { stderr: { write() {} } }, teamStore: async () => Object.assign({}, Store, { relayTeams: () => [Object.assign({ team: T, folder: "" }, w.row)], keepTeamKey() {} }),
        teamsAt: async () => w.file, projectDir: () => "", teamPlaceOf: nothing, withHere: (o) => o, removalWaits: () => ({ waits: true }), keyFileNow: async () => "", keySecret: async () => (w.book ? "s" : ""), readSeatBooks: () => ({}), personOfDesk: (team, d) => w.who(d),
        teamLib: async () => ({ heldTeam: async () => ({ team: {} }), recoveryOf: nothing }), leadBook: async () => ({ openLeadBook: () => w.book }), rosterAsked: async () => ({ epoch: w.epoch, keys: new Map([[D, "d".repeat(64)]]), asked: new Map(w.on.map((d) => [d, ""])) }), relayOnceLent: nothing, relayLib: async () => ({ catchUpBeforeMove: async () => ({ ok: w.inStep }), goneFromRelay: Relay.goneFromRelay }), formersNow: () => [], teamInStepNow: () => w.inStep, teamsNow: async () => ({}),
        thread: { call: async (verb) => (verb === "teamFacts" ? { team: { id: T, epoch: 1, roster: roster() } } : (w.on = [], { removed: D, removedDesk: { id: D, key: "d".repeat(64) }, removedFiles: {}, removedAt: Clock.now(), team: { id: T, epoch: 2, roster: [] } })) },
        forgetAdmitted: async (team, gone) => { w.told.push(...gone.map((d) => d.service)); w.people = gone.map((d) => d.person); }, withdrawOwed: nothing, keepWritten: nothing, publishLead: async () => { w.published++; return w.up; }, removedLib: () => import("../src/removed.mjs"), teamWriteSettled: async () => true, relaySync() {}, withKept: (r) => r, withLapse: (r) => r, desksNow: nothing,
        readTeamPeople: () => ({}), seatPass: nothing };
      return Object.assign(w, new Function(...Object.keys(names), (shell.match(/^const (teamGone|pressStands) = .*;/gm) || []).join("\n") + "\n" + fn("removeDeskOnce") + fn("removalsLetGo") + fn("bookHolds") + fn("removalsElsewhere")
        + "return { remove: removeDeskOnce, letGo: removalsLetGo, elsewhere: typeof removalsElsewhere === \"function\" ? removalsElsewhere : async () => false };")(...Object.values(names)));
    };
    return { Store, studio, T, D, P, M, S };
  };

  await leg("ds33 a removal that waited is dated by the service's clock as its press found it, however this computer's clock was corrected before it landed, and by the landing where the press found none: in the shared record, in what the service is told, and where another computer landed it", async () => {
    const { Store, studio, T, D, M, S } = await removalShell(), parts = {};
    /* Pressed offline at S by a clock `ahead` of the service's, `known` where the service had answered before; the clock is set right, the service answers, and it lands ten minutes on. */
    const run = async (tag, ahead, known, o) => {
      const w = studio(tag);
      w.ahead = ahead;
      if (known) await w.heard();
      const first = await w.remove("", T, D);
      if (o && o.again) { w.now += M; w.ahead = o.again.ahead; await w.remove("", T, D); }
      w.now = S + 10 * M; w.ahead = 0; w.inStep = true;
      await w.heard();
      if (o && o.elsewhere) await w.letGo(T, [D], []); else await w.remove("", T, D, true);
      const rec = Store.removedOf(w.file, T)[D] || {};
      return { waited: first.waits === true, told: w.told, rec: rec.service };
    };
    const near = (n, at) => n >= at && n <= at + 1000, both = (r, at) => r.waited && r.told.length === 1 && near(r.told[0], at) && near(r.rec, at), got = {};
    got.slow = await run("ds33slow", -60 * M, true); got.fast = await run("ds33fast", 60 * M, true); got.right = await run("ds33right", 0, true);
    parts.press = [got.slow, got.fast, got.right].every((r) => both(r, S));
    /* No answer before the press: the landing's time, never one worked out from a clock since corrected. */
    got.none = await run("ds33none", -60 * M, false);
    parts.landing = both(got.none, S + 10 * M);
    /* Pressed again: the last press is the one meant. */
    got.again = await run("ds33again", -60 * M, true, { again: { ahead: -60 * M } });
    parts.again = both(got.again, S + M);
    /* Off the file already when it could land: what the service is told and the record, alike. */
    const there = both;
    got.other = await run("ds33other", -60 * M, true, { elsewhere: true }); got.otherNone = await run("ds33othernone", -60 * M, false, { elsewhere: true });
    parts.elsewhere = there(got.other, S) && there(got.otherNone, S + 10 * M);
    return Object.values(parts).every(Boolean) || (console.error("ds33 " + JSON.stringify({ parts, S, got })), false);
  });

  await leg("ds38 a stop between the team's file and the removal's record loses neither: the removal that waited is written into the record the leader's computers share as it is let go of, naming the person or that they stay by another computer, and waits on until the record can be shared; one recorded since is only told whom it took off, and that is shared too, a computer let in again is not recorded, and one pressed again while it waits is the later press's", async () => {
    const { Store, studio, T, D, P, S } = await removalShell(), parts = {}, rec = (w) => Store.removedOf(w.file, T)[D] || null, waits = (w) => Store.removalsOf(w.file, T).length;
    /* Pressed with the service's clock known, the file moved on to key number 2 without the computer, and Studio stopped there. */
    const stopped = async (tag) => { const w = studio("ds38" + tag); await w.heard(); await w.remove("", T, D); Object.assign(w, { on: [], epoch: 2, now: S + 600000 }); return w; };
    const a = await stopped("a"), before = [rec(a), waits(a)];
    await a.letGo(T, [D], []);
    const ra = rec(a) || {};
    parts.kept = before[0] === null && before[1] === 1 && ra.person === P && ra.key === "d".repeat(64) && ra.epoch === 2 && Math.abs(ra.service - S) <= 1000 && ra.at === S && a.published === 1 && !waits(a) && a.people.join() === P;
    const b = await stopped("b");
    await b.letGo(T, [D], ["k-" + "9".repeat(16)]);
    parts.stays = (rec(b) || {}).stays === true && !("person" in rec(b)) && !b.told.length && !waits(b);
    const c = await stopped("c");
    c.up = false; await c.letGo(T, [D], []);
    const held = waits(c);
    c.up = true; await c.letGo(T, [D], []);
    parts.waits = held === 1 && !!rec(c) && !waits(c);
    const d = await stopped("d");
    Store.markRemoved(d.file, T, { id: D, key: "e".repeat(64) }, S + 5, 3, {});
    await d.letGo(T, [D], []);
    parts.since = rec(d).epoch === 3 && rec(d).at === S + 5 && rec(d).key === "e".repeat(64) && rec(d).person === P;
    const e = await stopped("e");
    await e.letGo(T, [D], [D]);
    parts.again = rec(e) === null && !waits(e);
    /* The leader's other computer had recorded it knowing neither the person nor the service's time: what is filled in here is shared before it is let go of, and once. */
    const g = await stopped("g"), shared = () => ({ removed: JSON.parse(JSON.stringify(Store.removedOf(g.file, T))) });
    Store.markRemoved(g.file, T, { id: D, key: "e".repeat(64) }, S + 5, 3, {});
    g.book = shared(); g.up = false;
    await g.letGo(T, [D], []);
    const filled = [g.published, waits(g), rec(g).person === P];
    g.book = shared(); await g.letGo(T, [D], []);
    parts.filled = filled.join() === "1,1,true" && g.published === 1 && !waits(g);
    const f = path.join(SCRATCH, "ds38f", "teams.json"), row = { desk: D, name: "Two", key: "p", pub: "d".repeat(64), person: P, epoch: 2, asked: "" };
    fs.mkdirSync(path.dirname(f), { recursive: true });
    Store.addRemovals(f, T, [row], S, S); Store.addRemovals(f, T, [row], S + 60000, S + 60000);
    const twice = Store.removalsOf(f, T)[0];
    parts.pressed = twice.at === S && twice.pressed === S + 60000 && twice.service === S + 60000 && twice.pub === row.pub;
    return Object.values(parts).every(Boolean) || (console.error("ds38 " + JSON.stringify({ parts, ra, b: rec(b), c: held, d: rec(d) })), false);
  });

  await leg("ds41 a removal pressed offline is not lost where the team is another leader's by the time this Studio is back: the service is told by the press's own time and the record kept here, with nothing waited for in a file this leader can write no more; whoever is on the team by another computer in the file read last stays; and nothing is let go of while the server only was not reached, the licence lapsed or that file does not read", async () => {
    const { Store, studio, T, D, P, S } = await removalShell(), parts = {}, D2 = "k-" + "9".repeat(16), rec = (w) => Store.removedOf(w.file, T)[D] || {}, waits = (w) => Store.removalsOf(w.file, T).length, taken = { taken: true, created: true };
    const pressed = async (tag, o) => { const w = Object.assign(studio("ds41" + tag), { up: false }, o); await w.heard(); await w.remove("", T, D); w.now = S + 86400000; return w; };
    const a = await pressed("a"), held = [];
    for (const row of [{}, { lapse: { state: "lapsed", swept: 1 } }]) { a.row = row; held.push(await a.elsewhere(T), waits(a)); }
    Object.assign(a, { row: taken, epoch: 0 }); held.push(await a.elsewhere(T), waits(a)); a.epoch = 1;
    parts.held = held.join() === "false,1,false,1,false,1" && !a.told.length;
    const done = await a.elsewhere(T);
    parts.told = done === true && !waits(a) && a.people.join() === P && a.told.length === 1 && Math.abs(a.told[0] - S) <= 1000 && rec(a).person === P && a.published === 0;
    const b = await pressed("b", { on: [D, D2] });
    b.row = taken; await b.elsewhere(T);
    parts.stays = !waits(b) && !b.told.length && rec(b).stays === true && !("person" in rec(b));
    const c = await pressed("c", { row: { lapse: { state: "ended" } } });
    parts.press = !waits(c) && c.told.length === 1 && rec(c).person === P;
    const shell = fs.readFileSync(path.join(ROOT, "shell/main.js"), "utf8");
    parts.sync = /try \{ await goneAsk\(\); \}[^\n]*\n[^\n]*\n  try \{ await removalsOfGone\(\); \}/.test(shell);
    return Object.values(parts).every(Boolean) || (console.error("ds41 " + JSON.stringify({ parts, held, a: [waits(a), a.told, rec(a)], b: [waits(b), b.told, rec(b)], c: [waits(c), c.told, rec(c)] })), false);
  });

  await leg("ds39 a computer taken off while nobody knew whose it was says so by its own knock: refused, its person is taken off this team at the service alone and named in the record, so no other computer of theirs is let in at either of the leader's computers; not where they are on the team by another, nor while one on it is nobody's known, nor where the file it left names someone else", async () => {
    const shell = fs.readFileSync(path.join(ROOT, "shell/main.js"), "utf8"), S = await twoStudios("ds39"), now = Date.now(), M = 60000, parts = {}, nothing = async () => null;
    const cut = (name) => { const i = shell.indexOf("async function " + name + "("); return i < 0 ? "" : shell.slice(i, shell.indexOf("\n}\n", i) + 3); };
    const ask = (name, person) => { const x = doorDesk(S.w, name, { person }); S.asks(x); return x; }, rec = (f, x) => S.Store.removedOf(S.files[f], S.T)[x.id] || {}, none = (r, x) => !r.admitted.length && r.dropped.join() === x.id;
    /* The shell's own act on `knocks`, the team's computers being `on` ({desk: its person}), over the first computer's record and people. */
    const act = async (knocks, on) => { let people = {}; const names = { Date, wire: { serviceTime: () => null }, fs: { mkdirSync() {} }, path, teamStore: async () => S.Store, teamsAt: async () => S.files[0], seatPass: nothing, readSeatBooks: () => ({}), writeSeatBooks() {}, personOfDesk: (t, d) => on[d] || "",
        rosterAsked: async () => ({ asked: new Map(Object.keys(on).map((d) => [d, ""])) }), publishLead: async () => true, withdrawOwed() {}, heldTeamIds: async () => [S.T], relayIdOf: async () => "r", readTeamPeople: () => people, admittedHere: () => true, inOtherTeams: () => false,
        teamPeopleAt: () => "x/y", seatBooksAt: () => "x/z", mayWrite() {}, writeTeamPeople: (next) => { people = next; } };
      if (cut("knockedOff")) await new Function(...Object.keys(names), cut("forgetAdmitted") + cut("knockedOff") + "return knockedOff;")(...Object.values(names))({ team: S.T, folder: S.w.share }, knocks, "");
      return people[S.T] || {}; };
    const una = ask("Una's", "una"), UNA = personOf("una");
    S.off(una, now - 60 * M, 2, now - 60 * M);
    const r = await S.door([S.row("una", now - 90 * M)], null, S.files[0]), other = { ["k-" + "1".repeat(16)]: personOf("jo") };
    parts.knock = none(r, una) && JSON.stringify(r.knocks) === JSON.stringify([{ desk: una.id, person: UNA }]);
    const by = await act(r.knocks || [], Object.assign({ ["k-" + "2".repeat(16)]: UNA }, other)), unknown = await act(r.knocks || [], Object.assign({ ["k-" + "2".repeat(16)]: "" }, other));
    parts.not = !Object.keys(by).length && !Object.keys(unknown).length && !rec(0, una).person;
    const told = (await act(r.knocks || [], other))[UNA] || {};
    parts.told = told.unplace === true && !("withdraw" in told) && told.service === now - 60 * M;
    await S.share();
    const next = ask("Una's next", "una"), at = async (f, placed) => S.door([S.row("una", placed)], null, S.files[f]);
    const kept = [await at(0, now - 90 * M), await at(1, now - 90 * M)];
    parts.held = rec(1, una).person === UNA && kept.every((x) => !x.admitted.length && x.dropped.includes(next.id));
    parts.back = (await at(1, now - 59 * M)).admitted.includes(next.id);
    /* The file it left behind names somebody else: whoever sits at it now is not whom the removal took off. A record that says they stay asks nothing. */
    const eve = ask("Eve's", "eve"), ola = ask("Ola's", "ola");
    fs.writeFileSync(path.join(S.w.share, "desks", eve.id, "seat.json"), JSON.stringify({ format: 2, desk: eve.id, certificate: certFor(eve.pub, { person: "jan", issued: now - 40 * DAY, until: now - 33 * DAY }) }));
    S.off(eve, now - 60 * M, 2, now - 60 * M);
    S.Store.markRemoved(S.files[0], S.T, { id: ola.id, key: ola.pub }, now - 60 * M, 2, {}, { service: now - 60 * M, stays: true });
    const two = await S.door([S.row("eve", now - 90 * M), S.row("ola", now - 90 * M)], null, S.files[0]);
    parts.others = two.dropped.join() === ola.id && !(two.knocks || []).length;
    parts.shell = /knew: async \(knocks\) => \{ await knockedOff\(t, knocks, secret\);/.test(shell) && /stays: stay\.has\(row\.person\) \}\)/.test(shell);
    return Object.values(parts).every(Boolean) || (console.error("ds39 " + JSON.stringify({ parts, r, told, two })), false);
  });

  await leg("ds42 a colleague admitted here with no computer yet, asking from one taken off while nobody knew whose it was, is not taken for the person removed: that computer is refused and stays among the requests to join, whether it left nobody's name behind or another's, and their own computer is let in", async () => {
    const S = await twoStudios("ds42"), now = Date.now(), M = 60000, parts = {}, rows = [];
    const shown = async () => (await Studio.teamFacts("", { atFolder: S.w.share, key: S.w.keyAt, teamsFile: S.files[0] })).requests.map((r) => r.id);
    for (const [who, left] of [["kit", ""], ["eve", "jan"]]) {
      const x = doorDesk(S.w, "The old one", { person: who }), people = { [personOf(who)]: { via: "admit", at: now - 90 * M } };
      S.asks(x); S.off(x, now - 60 * M, 2, now - 60 * M, "", null, left);
      const r = await S.door([], people, S.files[0]), waits = await shown(), noList = await S.door(null, people, S.files[0]);
      for (const k of r.knocks || []) S.Store.markRemoved(S.files[0], S.T, { id: k.desk, key: x.pub }, now - 60 * M, 2, {}, { service: now - 60 * M, person: k.person });
      const own = doorDesk(S.w, "Their own", { person: who });
      S.asks(own);
      const next = await S.door([], people, S.files[0]);
      parts[who] = !r.admitted.length && !r.dropped.length && !noList.dropped.length && !(r.knocks || []).length && waits.join() === x.id && !(S.Store.removedOf(S.files[0], S.T)[x.id] || {}).person && next.admitted.includes(own.id);
      rows.push([r, waits, x.id, next, own.id]);
      S.Store.markAskedDone(S.files[0], S.T, x.id, x.door);
    }
    parts.done = !(await shown()).length;
    return Object.values(parts).every(Boolean) || (console.error("ds42 " + JSON.stringify({ parts, rows })), false);
  });

  await leg("ds44 a computer taken off that nobody can name is asked about once: looks after that read no list and leave it waiting, a colleague's Join beside it is read for and let in at once, a list read since for another reason judges it with no read, and a new request or removal of it is asked about again", async () => {
    const S = await twoStudios("ds44"), now = Date.now(), M = 60000, file = S.files[0], asked = new Map(), seen = [], parts = {};
    let list = null, reads = 0, book = { [S.T]: { [personOf("kit")]: { via: "admit", at: now - 90 * M } } };
    const look = async (rows) => { const was = reads, in_ = [], drop = [];
      await D.doorLook({ team: S.T, lookAt: Date.now(), people: () => book, relook: () => {}, knew: async () => {}, drop: async (r) => { drop.push(...r.map((x) => x.desk)); },
        fresh: async () => { reads++; list = { at: Date.now(), people: rows || [] }; return list; }, keep: async (people, at) => { book = D.joinedPeople(book, S.T, people, at) || book; },
        asked, newer: (at) => (list && list.at > at ? list : null), stampOf: (x) => JSON.stringify([x.door, S.Store.removedOf(file, S.T)[x.desk] || null]),
        admit: async (people, named) => { const r = await Studio.watchAdmit(S.w.share, S.w.keyAt, PASS, { teamKeys: S.w.teamKeys, seatRef: REF, teamsFile: file, people, named }); in_.push(...(r.admitted || [])); return r; } });
      const r = { reads: reads - was, in: in_, drop }; seen.push(r); return r; };
    const eq = (r, n, who) => r.reads === n && r.in.join() === (who || "") && !r.drop.length;
    const old = doorDesk(S.w, "The old one", { person: "kit" });
    S.Store.markAsked(file, S.T, old.id, { id: crypto.randomBytes(16).toString("hex"), epoch: 1, counter: 1, door: old.door });
    S.off(old, now - 60 * M, 2, now - 60 * M, "", file, "");
    parts.once = eq(await look(), 1) && eq(await look(), 0) && eq(await look(), 0);
    const jo = doorDesk(S.w, "Jo's", { person: "jo" });
    S.Store.markAsked(file, S.T, jo.id, { id: crypto.randomBytes(16).toString("hex"), epoch: 1, counter: 1, door: jo.door });
    parts.beside = eq(await look([S.row("jo", now)]), 1, jo.id) && eq(await look(), 0);
    S.off(old, now - 50 * M, 3, now - 50 * M, "", file, "");
    parts.removed = eq(await look(), 1) && eq(await look(), 0);
    await new Promise((r) => setTimeout(r, 5));
    list = { at: Date.now(), people: [S.row("kit", now - 55 * M)] };
    parts.before = eq(await look(), 0) && eq(await look(), 0);
    await new Promise((r) => setTimeout(r, 5));
    list = { at: Date.now(), people: [S.row("kit", now)] };
    parts.newer = eq(await look(), 0, old.id);
    return Object.values(parts).every(Boolean) || (console.error("ds44 " + JSON.stringify({ parts, seen })), false);
  });

  await leg("ds40 an administrator's removal is done only once the record the leader's computers share holds each person, by the order's own time, after a stop before it was written and where they had no computer here; one the record holds since is not written again; and a removal still owed is sent before an invitation", async () => {
    const shell = fs.readFileSync(path.join(ROOT, "shell/main.js"), "utf8"), Store = await import("../src/team-store.mjs"), T = "t-" + "4".repeat(16), P = "7".repeat(64), Q = "8".repeat(64), S = Date.parse("Mon, 02 Nov 2026 09:00:00 GMT"), M = 60000, parts = {}, nothing = async () => null;
    const cut = (name) => { const i = shell.indexOf("async function " + name + "("); return shell.slice(i, shell.indexOf("\n}\n", i) + 3); }, file = path.join(SCRATCH, "ds40", "teams.json");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    let up = false;
    const names = { keySecret: async () => "s", teamCaughtUp: async () => true, seatPass: nothing, teamLib: async () => ({ heldTeam: async () => ({ team: { roster: [] } }) }), keyFileNow: async () => "", readSeatBooks: () => ({}), personOfDesk: () => "", removeDeskNow: nothing,
      teamStore: async () => Store, teamsAt: async () => file, rosterAsked: async () => ({ epoch: 4 }), bookHolds: async () => false, publishLead: async () => up, teamWriteSettled: async () => true };
    const off = new Function(...Object.keys(names), shell.match(/const awayId = .*;/)[0] + "\n" + cut("ordersOff") + "return ordersOff;")(...Object.values(names)), rec = () => Object.values(Store.removedOf(file, T));
    Store.markRemoved(file, T, { id: "k-" + "5".repeat(16), key: "5".repeat(64) }, S + M, 3, {}, { service: S + M, person: Q });
    const first = await off({ team: T, folder: "" }, new Map([[P, S], [Q, S]]));
    up = true;
    const second = await off({ team: T, folder: "" }, new Map([[P, S], [Q, S]])), of = (p) => rec().filter((r) => r.person === p);
    parts.order = first === false && second === true && of(P).length === 1 && of(P)[0].service === S && of(P)[0].epoch === 4 && of(Q).length === 1;
    await off({ team: T, folder: "" }, new Map([[Q, S + 2 * M]]));
    parts.later = of(Q).some((r) => r.service === S + 2 * M);
    const said = [], asks = { refusal: async () => ({ refuse: (x) => new Error(String(x)) }), licenceClient: async () => ({ addressForm: (x) => x, invitePerson: async () => { said.push("invite"); return { ok: true, invite: "i" }; } }), licenceSaid: String, licenceSaidElse: String, inviteReasons: [],
      teamActReady: async () => ({ teamId: T, open: {}, relayId: T }), withdrawOwed: async () => { await null; said.push("owed"); }, wire: {}, recoveryLang: () => "en", keepTyped() {} };
    await new Function(...Object.keys(asks), cut("invitePersonAct") + "return invitePersonAct;")(...Object.values(asks))("", "a@b.example", {}, false);
    parts.invite = said.join() === "owed,invite";
    return Object.values(parts).every(Boolean) || (console.error("ds40 " + JSON.stringify({ parts, first, second, said, rec: rec() })), false);
  });

  await leg("ds35 the leader's own computer they took off the team is let in again by a request made since, by the service's clock whichever of their computers took it off, which their press alone makes; never by one from before, though this Studio sees it only now, nor where it does not know them, nor somebody else's; one never taken off is not held to the others' removals", async () => {
    const OLAF = personOf("olaf"), M = 60000, now = Date.now(), parts = {};
    /* One asking computer in a team of its own: its certificate `issued`, taken off at `at` by the clock of the computer that did it and `service` by the service's; `other`, the record is another computer's of the same person. */
    const lets = async (tag, o) => {
      const S = await twoStudios("ds35" + tag), who = o.who || "olaf", x = doorDesk(S.w, "Theirs", { person: who, issued: o.issued });
      S.off(o.other ? { id: "k-" + "5".repeat(16), pub: "5".repeat(64) } : x, o.at, 2, o.service, who, S.files[1]);
      S.asks(x);
      const r = await Studio.watchAdmit(S.w.share, S.w.keyAt, PASS, { teamKeys: S.w.teamKeys, seatRef: REF, teamsFile: S.files[1], self: o.self === undefined ? OLAF : o.self, named: [], people: { [S.T]: { [personOf(who)]: { removed: o.at, service: o.service } } } });
      return r.admitted.join() === x.id;
    };
    parts.since = await lets("since", { issued: now - 30 * M, at: now - 60 * M, service: now - 60 * M });
    parts.old = !await lets("old", { issued: now - 61 * M, at: now - 60 * M, service: now - 60 * M });
    parts.ahead = await lets("ahead", { issued: now - M / 2, at: now + 3 * M, service: now - M });
    parts.behind = !await lets("behind", { issued: now - 61 * M, at: now - 64 * M, service: now - 60 * M });
    parts.unknown = !await lets("unknowna", { issued: now - 56 * M, at: now - 60 * M }) && await lets("unknownb", { issued: now - 54 * M, at: now - 60 * M });
    parts.unheld = !await lets("unheld", { issued: now - 30 * M, at: now - 60 * M, service: now - 60 * M, self: "" });
    parts.elses = !await lets("elses", { issued: now - 30 * M, at: now - 60 * M, service: now - 60 * M, who: "jo" });
    parts.next = await lets("next", { issued: now - 90 * M, at: now - 60 * M, service: now - 60 * M, other: true });
    return Object.values(parts).every(Boolean) || (console.error("ds35 " + JSON.stringify(parts)), false);
  });

  /* Board 1017 (Studio sends no person's code): the seat book keeps the person's pseudonym and never
     their code. A seated desk's entry and checkSeat's answer carry none, and a book an older Studio wrote with codes is read without them. */
  await leg("ds23 the seat book holds no person's code: a seated desk's entry and checkSeat's answer carry none, and a book an older Studio wrote with codes is read with them taken out", async () => {
    const w = await teamWith(1, "ds23");
    const [x] = w.desks;
    w.seat(x, { person: "ola" });
    const r = await w.proofs();
    const got = r.opened[x.id].got;
    const book = D.seatBook({}, r.opened, now);
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").replace(/\r\n/g, "\n");
    const at = shell.indexOf("function bookCodesOut(all) {");
    const strip = at < 0 ? null : new Function("return (" + shell.slice(at, shell.indexOf("\n}\n", at) + 2) + ");")();
    const older = { [w.team.id]: { desks: { [x.id]: { state: "seated", seat: personOf("ola"), code: codeOf("ola"), until: now + DAY, last: personOf("ola") } } }, other: "kept" };
    const read = strip ? strip(older) : null;
    const parts = {
      answer: got.ok === true && got.person === personOf("ola") && !("code" in got),
      entry: book.desks[x.id].state === "seated" && !("code" in book.desks[x.id]) && !JSON.stringify(book).includes(codeOf("ola")),
      read: !!read && !JSON.stringify(read).includes(codeOf("ola")) && read[w.team.id].desks[x.id].seat === personOf("ola") && read.other === "kept",
      wired: /return s && typeof s === "object" && !Array.isArray\(s\) \? bookCodesOut\(s\) : \{\};/.test(shell),
    };
    return Object.values(parts).every(Boolean) || (console.error("ds23 " + JSON.stringify(parts)), false);
  });

  await leg("ds24 watchAdmit refuses a desk key the held relay grant lists as freed (grant.freed, grant.seats.freed, or relay-grant.json beside keyFile) when issued before the freeing, and admits once issued at or after it", async () => {
    const w = await relayTeamWith("ds24");
    const freed = doorDesk(w, "Kasia freed", { person: "kasia", issued: NOW - 1000 });
    const byTop = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, now: NOW, grant: { freed: [{ key: freed.pub, at: NOW }] } });
    const bySeats = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, now: NOW, grant: { seats: { freed: [{ key: freed.pub, at: NOW }] } } });
    const grantAt = grantFileOf(w.keyAt);
    fs.writeFileSync(grantAt, JSON.stringify({ freed: [{ key: freed.pub, at: NOW }] }));
    let byFile;
    try {
      byFile = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, now: NOW });
    } finally {
      try { fs.unlinkSync(grantAt); } catch {}
    }
    const w2 = await relayTeamWith("ds24-r");
    doorDesk(w2, "Kasia second", { person: "kasia", issued: NOW });
    const rosterFreed = await Studio.watchAdmit(w2.share, w2.keyAt, PASS, { auto: false, teamKeys: w2.teamKeys, seatRef: REF, now: NOW, grant: { freed: [{ key: w2.desks[0].pub, at: NOW + 1 }] } });
    const fresh = doorDesk(w, "Kasia fresh", { person: "kasia", issued: NOW });
    const afterTop = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, now: NOW, grant: { freed: [{ key: freed.pub, at: NOW }, { key: fresh.pub, at: NOW }] } });
    const parts = {
      byTop: byTop.admitted.length === 0 && (byTop.dropDoors || []).some((d) => d.desk === freed.id),
      bySeats: bySeats.admitted.length === 0 && (bySeats.dropDoors || []).some((d) => d.desk === freed.id),
      byFile: byFile.admitted.length === 0 && (byFile.dropDoors || []).some((d) => d.desk === freed.id),
      rosterFreed: rosterFreed.admitted.length === 0,
      afterTop: afterTop.admitted.length === 1 && afterTop.admitted[0] === fresh.id,
    };
    return Object.values(parts).every(Boolean) || (console.error("ds24 " + JSON.stringify(parts)), false);
  });

  await leg("ds43 while a book the watch's admission reads cannot be read (the people, the removal record, the seats, the relay grant) nobody is let in and nothing is dropped, so the request is met again; let go, the known person's desk is let in; an absent book is empty", async () => {
    const Store = await import("../src/team-store.mjs"), parts = {};
    const held = async (file, act) => {
      const real = fs.readFileSync;
      fs.readFileSync = (p, ...a) => {
        if (path.resolve(String(p)) === path.resolve(file)) throw Object.assign(new Error("EBUSY"), { code: "EBUSY", syscall: "open", path: file });
        return real(p, ...a);
      };
      try { return { got: await act() }; } catch (e) { return { code: e.code }; } finally { fs.readFileSync = real; }
    };
    let last = null;
    for (const which of ["people", "removals", "seats", "grant"]) {
      const w = await relayTeamWith("ds43-" + which), T = w.team.id, ud = path.join(SCRATCH, "ds43-userdata-" + which), tf = Store.teamsFile(ud);
      const books = { people: path.join(ud, "team-people.json"), removals: tf, seats: path.join(ud, "desk-seats.json"), grant: grantFileOf(w.keyAt) };
      const next = doorDesk(w, "Kasia next", { person: "kasia", issued: NOW });
      const look = () => Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, now: NOW, userData: ud, teamsFile: tf });
      fs.mkdirSync(ud, { recursive: true });
      Store.markRemoved(tf, T, { id: "k-" + "0".repeat(16), key: "a".repeat(64) }, NOW - DAY, 1, {});
      fs.writeFileSync(books.people, "{}");
      fs.writeFileSync(books.seats, "{}");
      fs.writeFileSync(books.grant, JSON.stringify({ freed: [] }));
      const r = await held(books[which], look);
      parts[which] = r.code === "EBUSY";
      last = { look, next, books, tf, T };
      if (which !== "grant") fs.unlinkSync(books.grant);
    }
    parts.readers = (await held(last.tf, () => Store.removedOf(last.tf, last.T))).code === "EBUSY"
      && (await held(last.tf, () => Store.removalsOf(last.tf, last.T))).code === "EBUSY";
    const done = await last.look();
    parts.after = done.admitted.join() === last.next.id;
    for (const f of Object.values(last.books)) fs.unlinkSync(f);
    parts.absent = Object.keys(Store.removedOf(last.tf, last.T)).length === 0 && Store.removalsOf(last.tf, last.T).length === 0;
    /* The shell's look hands its own reading to the thread: the mark has to reach both passes, and a look so refused is made again. */
    const refusal = Object.assign(new Error("EBUSY"), { code: "EBUSY" }), seen = [];
    await D.doorLook({ team: last.T, lookAt: NOW, people: () => unreadAs({}, refusal), admit: async (p) => { seen.push(unreadOf(p) === refusal); return {}; } });
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    parts.shell = seen.join() === "true" && shell.includes("if (unreadOf(people)) throw unreadOf(people);")
      && shell.includes("if (refusedRead(err)) watchDeferred = true;");
    return Object.values(parts).every(Boolean) || (console.error("ds43 " + JSON.stringify(parts)), false);
  });

  await leg("ds45 thirty people asking fourteen seconds apart, and one more after them, each need a read of the lead's list: whoever finds none to be had is let in at the next, two minutes later at the most, and never more than forty-five are made in an hour; a clock set back an hour stops nothing, and nobody is judged by a list older than their asking", async () => {
    /* The shell's own reads (from its constants to joinedKept), on a clock and timers of this leg's: a look serves everybody waiting, or asks for a later one. */
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").replace(/\r\n/g, "\n"), from = shell.indexOf("const JOIN_MIN_MS"), text = shell.slice(from, shell.indexOf("async function joinedKept", from));
    const S = 1000, M = 60 * S, start = Date.UTC(2030, 0, 7, 8);
    const morning = async (asks, back) => {
      const w = { t: 0, off: 0, timers: [], reads: [], waiting: [], waits: [], old: 0 }, team = { team: "t-" + "4".repeat(16), folder: "mirror" };
      const clock = { now: () => start + w.t + w.off }, quiet = async () => {};
      const hands = { Date: clock, setTimeout: (fn, ms) => { w.timers.push({ at: w.t + ms, fn }); return w.timers.length; }, relayIdOf: async () => "relay", readServiceState: () => ({ by: "signin" }), leadOpen: async () => ({}),
        licenceClient: async () => ({ listPeople: async () => { w.reads.push(w.t); return { ok: true, people: [] }; } }), wire: {}, leaderList: () => {}, moveKept: quiet, deskSeatLib: async () => D, teamWatch: () => { w.look = true; } };
      const own = new Function(...Object.keys(hands), text + "\nreturn { joinedFresh, joinRelookFor };")(...Object.values(hands));
      const look = async () => { w.look = false; if (!w.waiting.length) return;
        const got = await own.joinedFresh(team.team, clock.now());
        if (got) { w.old += w.waiting.filter((x) => !(w.reads[w.reads.length - 1] >= x)).length; w.waits.push(...w.waiting.map((x) => w.t - x)); w.waiting = []; } else await own.joinRelookFor(team); };
      const ahead = asks.map((at) => ({ at, fn: () => { w.waiting.push(at); w.look = true; } })).concat(back === undefined ? [] : [{ at: back, fn: () => { w.off = -60 * M; } }]);
      for (let turn = 0; turn < 5000; turn++) {
        const next = ahead.concat(w.timers).sort((a, b) => a.at - b.at)[0];
        if (!next) break;
        for (const list of [ahead, w.timers]) if (list.includes(next)) list.splice(list.indexOf(next), 1);
        w.t = Math.max(w.t, next.at); next.fn();
        if (w.look) await look();
      }
      return { left: w.waiting.length, old: w.old, served: w.waits.length, longest: Math.max(...w.waits) / S, hour: Math.max(...w.reads.map((r) => w.reads.filter((x) => x >= r && x < r + 60 * M).length)) };
    };
    const every = (n, ms) => Array.from({ length: n }, (_, i) => i * ms), two = 2 * 60 + 2;
    const busy = await morning(every(31, 14 * S)), long = await morning(every(600, 14 * S)), set = await morning(every(31, 14 * S), 5 * M), said = JSON.stringify({ busy, long, set });
    process.stdout.write("  ds45 longest waits in seconds: " + said + "\n");
    return [busy, long, set].every((x) => x.old === 0) && busy.served === 31 && busy.longest <= two && long.served === 600 && long.longest <= two && long.hour <= 45 && long.hour > 30 && set.served === 31 && set.longest <= 2 * two || (console.error("ds45 " + said), false);
  });

  await leg("ds34 a computer of the very person this Studio is signed in as is let in at the door of the team they lead with nobody acting, one of theirs taken off before or not; one of the same name, of a co-administrator, or of theirs on another licence waits, and so does every one where Studio does not hold its own certificate on that licence", async () => {
    const w = await relayTeamWith("ds34"), olaf = "Olaf Ferris";
    const own = doorDesk(w, olaf, { person: "olaf" }), named = doorDesk(w, olaf, { person: "olaf-other" }), admin = doorDesk(w, "Orla", { person: "orla" }), far = doorDesk(w, olaf, { person: "olaf", licence: OTHER_REF });
    const look = (o) => Studio.watchAdmit(w.share, w.keyAt, PASS, Object.assign({ teamKeys: w.teamKeys, seatRef: REF }, o)), ids = (r) => r.admitted.join();
    const without = [ids(await look({})), ids(await look({ self: "" })), ids(await look({ self: olaf })), ids(await look({ self: personOf("olaf"), seatRef: "" }))];
    const r = await look({ self: personOf("olaf") }), drop = (r.dropDoors || []).map((d) => d.desk).sort();
    const second = doorDesk(w, "Olaf's next", { person: "olaf" }), marked = await look({ self: personOf("olaf"), people: { [w.team.id]: { [personOf("olaf")]: { removed: NOW - 1000 } } } });
    /* The shell's own answer to who that is: its certificate's person, only where it holds and names the licence this Studio's desks are held to. */
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").replace(/\r\n/g, "\n"), at = shell.indexOf("function ownPersonNow("), said = [];
    try {
      const make = new Function("asKeyHere", "seatFor", "seatRefNow", shell.slice(at, shell.indexOf("\n}\n", at) + 3) + "return ownPersonNow;");
      for (const c of [{ licence: REF, person: personOf("olaf") }, { licence: OTHER_REF, person: personOf("olaf") }, undefined]) said.push(await make((fn) => fn(), async () => c, () => REF)());
      said.push(await make((fn) => fn(), async () => ({ licence: "", person: personOf("olaf") }), () => "")());
    } catch { said.push("threw"); }
    const parts = { without: without.every((x) => x === ""), own: ids(r) === own.id, drop: JSON.stringify(drop) === JSON.stringify([named, admin, far].map((d) => d.id).sort()), marked: ids(marked) === second.id,
      shell: JSON.stringify(said) === JSON.stringify([personOf("olaf"), "", "", ""]) && /thread\.call\("watchAdmit",[\s\S]*?self: await ownPersonNow\(\)[\s\S]*?\)\);/.test(shell) };
    return Object.values(parts).every(Boolean) || (console.error("ds34 " + JSON.stringify({ parts, without, r: ids(r), drop, marked: ids(marked), said })), false);
  });

  await leg("ds26 each computer is matched to its person's full name by the seat book and the lead's list, never to an address; the team file carries the names, is signed again only where one moves, and a person taken off leaves no name in it", async () => {
    const w = await teamWith(3, "ds26"), [a, b, c] = w.desks;
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").replace(/\r\n/g, "\n");
    const cut = (from) => { const at = shell.indexOf(from); return at < 0 ? "" : shell.slice(at, shell.indexOf("\n}\n", at) + 3); };
    const books = { [w.team.id]: { desks: { [a.id]: { seat: personOf("ola") }, [b.id]: { last: personOf("jan") }, [c.id]: { state: "none" } } } };
    let names = null;
    try {
      const { personName } = await import("../src/full-name.mjs");
      const m = new Function("fullName", "readSeatBooks", "seatRefNow", "const peopleNamed = new Map(), peopleAddressed = new Map();\n" + cut("function peopleHeard(") + cut("function fullNamesOf(") + cut("function personOfDesk(")
        + "return { peopleHeard, fullNamesOf };")(personName, () => books, () => REF);
      m.peopleHeard([{ person: personOf("ola"), name: "Aleksandra Wilk", address: "ola@harbour.example" }, { person: personOf("jan"), name: "jan@harbour.example", address: "jan@harbour.example" }]);
      names = m.fullNamesOf(w.team.id);
    } catch { names = null; }
    const named = async () => (await heldTeam(w.share, { key: w.keyAt })).team.roster.map((e) => e.name || "").join("|");
    const keep = (n, fill) => (Studio.keepNames ? Studio.keepNames(w.share, w.keyAt, PASS, { names: n, fill, teamKeys: w.teamKeys }) : {});
    const first = await keep(names || {}), at1 = await named(), bytes = teamFile(w.share);
    const again = await keep(names || {}), still = teamFile(w.share) === bytes;
    const filled = await keep({ [a.id]: "Ola Wilk", [b.id]: "Jan Maj" }, true), at2 = await named();
    const t = (await heldTeam(w.share, { key: w.keyAt })).team;
    /* Two of the leader's computers filling in different names at once is no edit to be told of: the standing name holds. */
    const as = (n) => { const x = JSON.parse(JSON.stringify(t)); x.roster[0].name = n; return x; }, met = editsAgain(t, as("Ola W."), withFullNames(t, { [a.id]: "Ola Wilk-Maj" })) || {};
    const gone = (await newEpoch(t, { key: w.keyAt, passphrase: PASS, secret: PASS, remove: [a.id] })).team;
    const parts = { match: JSON.stringify(names) === JSON.stringify({ [a.id]: "Aleksandra Wilk" }), first: first.written === true && at1 === "Aleksandra Wilk||",
      once: again.written === false && still, fill: filled.written === true && at2 === "Aleksandra Wilk|Jan Maj|",
      met: !!met.both && met.both.length === 0 && met.team === null, gone: !JSON.stringify(gone).includes("Wilk") && JSON.stringify(gone).includes("Jan Maj") };
    return Object.values(parts).every(Boolean) || (console.error("ds26 " + JSON.stringify(parts) + " " + JSON.stringify([names, at1, at2])), false);
  });

  await leg("ds25 the watch's two writes of the team file, an admission and the sign-in hint, each meeting another writer's file once, read the team again and land on top of it: the desk let in, the hint written, the other writer's name standing", async () => {
    const w = await teamWith(1, "ds25");
    const [a] = w.desks;
    /* Both writes go straight into w.share/desks/<id>/seat.json (the folder Studio reads, standing for the share as a desk's syncer would leave it). */
    w.seat(a, { person: "kasia" });
    const known = makeDesk(w.share, w.team.id, "Kasia's second");
    w.seat(known, { person: "kasia" });
    let landed = 0;
    const landOnce = (name) => landBeforeNextWrite(async (folder) => {
      const t = (await heldTeam(folder, { key: w.keyAt })).team;
      await writeTeam(folder, withName(t, name), { key: w.keyAt, passphrase: PASS });
      landed++;
    });
    landOnce("Harbour lamps");
    const r = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF });
    const t1 = (await heldTeam(w.share, { key: w.keyAt })).team;
    landOnce("Harbour lights");
    const p = await w.proofs();
    const t2 = (await heldTeam(w.share, { key: w.keyAt })).team;
    const on = (t, d) => t.roster.some((e) => e.desk.id === d.id && e.wrap);
    const seen = { admitted: r.admitted.length === 1 && r.admitted[0] === known.id, in1: on(t1, known), name1: t1.name === "Harbour lamps",
      hinted: p.hinted === true, hint: JSON.stringify(t2.signin) === JSON.stringify(D.hintOf(HINT)), in2: on(t2, known), name2: t2.name === "Harbour lights",
      landed: landed === 2 };
    return Object.values(seen).every((v) => v === true) || (console.error("ds25 " + JSON.stringify(seen)), false);
  });

  /* ---- the move of a team's members (the licence service's order; this Studio is told by the lead's list, src/move.mjs) ------------------ */
  /* The service's own answers: the rows of person/list's `moves`, move/team's request and its answers (tests/fixtures/move-service-answers.json). */
  const FX = JSON.parse(fs.readFileSync(path.join(ROOT, "tests", "fixtures", "move-service-answers.json"), "utf8"));
  const MOVE_A = FX.rows.inNamed.move, MOVE_B = "b2".repeat(16), T_OLD = FX.teams.old, T_NEW = FX.teams.new, TOLD = "2026-11-01T09:00:00.000Z";
  const moveRow = (o) => Object.assign({}, FX.rows.inNamed, o);
  const moveLib = () => import("../src/move.mjs");
  /* The old team's current edition as a member desk holds it, open. */
  async function oldEdition(rev) {
    const F = await Engine.format();
    const doc = { format: 2, kind: "etiuda-catalog", id: "quay-notes", rev, name: "Quay notes", date: "2026-11-30", langs: [{ code: "en", label: "English" }],
      tags: [{ id: "t-lanterns", kind: "shelf", label: { en: "Lanterns" } }],
      cards: [{ id: "c-lantern-shift", shelf: "t-lanterns", bodyShape: "plain", title: { en: "Lantern shift" }, body: { en: "The lantern is lit at dusk by the pier keeper." } }] };
    doc.hash = F.contentHash(doc);
    return doc;
  }
  /* A member desk's hand-up as the pinned engine's box copy: the statement the desk signs, sealed to the team leader's box. `o` bends one thing. */
  async function handUp(w, desk, move, o) {
    const opt = o || {}, R = Engine.branchLeadRules(), M = await moveLib();
    const box = statsBoxOf(unlockKey(readKeyFile(w.keyAt), PASS)).public;
    const file = opt.file || await oldEdition(3);
    const said = { format: 1, kind: R.BRANCH_LEAD_INNER, team: opt.team || w.team.id, content: opt.at === undefined ? TOLD : opt.at, chain: [file.id], file,
      handup: { move }, sig: { alg: "Ed25519", keyId: desk.id } };
    if (opt.at === null) delete said.content;
    said.sig.value = crypto.sign(null, R.branchLeadSignedBytes(said), (opt.signWith || desk.priv)).toString("hex");
    const at = path.join(w.share, "desks", opt.into || desk.id, M.HANDUP_FILE);
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.writeFileSync(at, JSON.stringify(R.sealBranchLead(box, w.team.id, w.team.lead.keyId, opt.sealedFor || opt.into || desk.id, JSON.stringify(said)), null, 1) + "\n");
    return at;
  }
  const deskKeysOf = (w) => Object.fromEntries((w.team.roster || []).filter((e) => e && e.desk).map((e) => [e.desk.id, e.desk.key]));
  const draftsOf = (root) => (fs.existsSync(root) ? fs.readdirSync(root) : []).map((n) => {
    const dir = path.join(root, n);
    try { const p = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8")); return { dir, name: p.displayName, id: p.id, rev: p.rev }; } catch { return null; }
  }).filter(Boolean);

  await leg("mv1 the lead's list carries the moves as the service names them: every row of the service's own answer (a move into a team named and not yet named, one of some members, the former leader's, with and without the new leader's name) comes through whole, a row with a bad id, kind or team is dropped, and an answer that names none is the answer it was", async () => {
    const pair = crypto.generateKeyPairSync("ed25519"), open = { public: raw(pair.publicKey), privateKey: pair.privateKey };
    const rows = [FX.rows.inPending, FX.rows.inNamed, FX.rows.inSome, FX.rows.inNoField, FX.rows.out, FX.rows.outNameless];
    const ask = (moves) => async () => ({ status: 200, bytes: Buffer.from(JSON.stringify(Object.assign({ ok: true, people: [{ person: FX.persons[0], signedIn: "2026-12-01" }] }, moves === undefined ? {} : { moves }))) });
    const bad = rows[1];
    const got = await C.listPeople(ask(rows.concat([Object.assign({}, bad, { move: "x" }), Object.assign({}, bad, { kind: "side" }), Object.assign({}, bad, { team: "t-1" })])), open, NOW);
    const none = await C.listPeople(ask(undefined), open, NOW);
    return got.ok === true && JSON.stringify(got.moves) === JSON.stringify(rows) && none.ok === true && !("moves" in none) && none.people.length === 1
      || (console.error("mv1 " + JSON.stringify({ got: got.moves, none })), false);
  });

  await leg("mv2 the team a move goes into lets the moved desks in with nobody acting: a desk with no invitation whose certificate names a moved person is let in and handed back for the lead's answer, a stranger's waits, a move into another team or out of this one lets nobody in, and a person this Studio removed stays out unless the move was ordered after the removal", async () => {
    const M = await moveLib();
    const w = await teamWith(1, "mv2");
    const pia = doorDesk(w, "Pia's", { person: "pia" }), pol = doorDesk(w, "Pol's", { person: "pol" }), sam = doorDesk(w, "Sam's", { person: "sam" });
    const rows = [moveRow({ persons: [personOf("pia"), personOf("pol")] })];
    const people = M.notePeople({}, w.team.id, [moveRow({ into: w.team.id, persons: [personOf("pia"), personOf("pol")] })], NOW) || {};
    const r = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, people });
    const bare = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, people: {} });
    const aside = [M.notePeople({}, w.team.id, rows, NOW), M.notePeople({}, w.team.id, [moveRow({ kind: "out", into: w.team.id, persons: [personOf("pia")] })], NOW)];
    const out = { [w.team.id]: { [personOf("pia")]: { via: "join", at: NOW - 5000, removed: NOW - 1000 } } };
    const older = M.notePeople(out, w.team.id, [moveRow({ into: w.team.id, at: NOW - 2000, persons: [personOf("pia")] })], NOW);
    const newer = M.notePeople(out, w.team.id, [moveRow({ into: w.team.id, at: NOW + 6 * 60000, persons: [personOf("pia")] })], NOW);
    /* The order's time is the service's, so it is held against the removal's by that clock, this computer's an hour behind or ahead of it; where that is not known, by the latest it can have been. */
    const against = (removed, service, at) => M.notePeople({ [w.team.id]: { [personOf("pia")]: Object.assign({ via: "join", at: 1, removed }, service ? { service } : {}) } }, w.team.id, [moveRow({ into: w.team.id, at, persons: [personOf("pia")] })], NOW) !== null;
    const HOUR = 3600000, clocks = [against(NOW - HOUR, NOW, NOW - 1000), against(NOW - HOUR, NOW, NOW + 1000), against(NOW + HOUR, NOW, NOW - 1000), against(NOW + HOUR, NOW, NOW + 1000), against(NOW, 0, NOW + 60000)].map(Number).join("");
    const held = M.notePeople({ [w.team.id]: { [personOf("pia")]: { code: codeOf("pia"), at: 1 } } }, w.team.id, [moveRow({ into: w.team.id, persons: [personOf("pia")] })], NOW);
    return JSON.stringify(r.admitted.slice().sort()) === JSON.stringify([pia.id, pol.id].sort())
      && (r.dropDoors || []).map((x) => x.desk).join() === sam.id && (r.doors || []).length === 2
      && bare.admitted.length === 0 && aside.every((x) => x === null)
      && clocks === "01010" && older === null && !!newer && newer[w.team.id][personOf("pia")].via === "move" && !("removed" in newer[w.team.id][personOf("pia")]) && held === null
      || (console.error("mv2 " + JSON.stringify({ r: r.admitted, drop: r.dropDoors, bare: bare.admitted, aside, older, newer, held, clocks })), false);
  });

  await leg("mv3 the hand-up becomes a draft named for the team it came from, keeping the catalog's id and revision, and nothing is published: no edition in the team's place, the team file as it was; of two hand-ups for the same move the higher revision's is the one, and a second for a move taken up changes nothing where it is no newer", async () => {
    const M = await moveLib();
    const w = await teamWith(2, "mv3"), root = path.join(SCRATCH, "mv3-root"), work = path.join(SCRATCH, "mv3-work");
    await handUp(w, w.desks[0], MOVE_A);
    await handUp(w, w.desks[1], MOVE_A, { file: await oldEdition(4) });
    const before = teamFile(w.share), editions = () => fs.readdirSync(w.share).filter((n) => /\.ec$/i.test(n));
    const o = { moves: [MOVE_A], names: { [MOVE_A]: "Quay team" }, root, work };
    const first = await Studio.takeUpHandUps(w.share, w.keyAt, PASS, o);
    const drafts = draftsOf(root);
    const draft = drafts.length ? JSON.parse(fs.readFileSync(fs.readdirSync(drafts[0].dir).filter((n) => /\.draft\.json$|^draft\.json$/.test(n)).map((n) => path.join(drafts[0].dir, n))[0], "utf8")) : null;
    const book = M.noteMoves({}, [moveRow({ into: w.team.id })], NOW);
    const once = M.noteTakenUp(book, MOVE_A, NOW + 1), twice = once ? M.noteTakenUp(once, MOVE_A, NOW + 2) : null;
    const later = await Studio.takeUpHandUps(w.share, w.keyAt, PASS, Object.assign({}, o, { moves: [] }));
    return first.taken.length === 1 && first.taken[0].move === MOVE_A && first.taken[0].desk === w.desks[1].id && first.taken[0].rev === 4
      && drafts.length === 1 && drafts[0].name === "Quay team" && drafts[0].id === "quay-notes" && !!draft && draft.id === "quay-notes" && draft.rev === 4
      && teamFile(w.share) === before && editions().length === 0 && !!once && once[MOVE_A].handUp === NOW + 1 && twice === null
      && later.taken.length === 0 && draftsOf(root).length === 1 && !fs.existsSync(work)
      || (console.error("mv3 " + JSON.stringify({ first, drafts, rev: draft && draft.rev, same: teamFile(w.share) === before, editions: editions(), once: !!once, twice, later })), false);
  });

  await leg("mv4 the leader a team moved from is told once: a move read again is the same entry, so its line stands once on the old team's row and on no other, in English and in Polish, in the agreed wording, with her heading where the service names no new leader, and the counts only grow", async () => {
    const M = await moveLib(), { loadPage } = await import("./page-stand-in.mjs");
    const out = FX.rows.out, nameless = FX.rows.outNameless;
    const book = M.noteMoves({}, [out], NOW);
    const again = book ? M.noteMoves(book, [out], NOW + DAY) : null;
    const grown = book ? M.noteMoves(book, [Object.assign({}, out, { taken: 2 }), Object.assign({}, out, { taken: 1 })], NOW + 2 * DAY) : null;
    const view = book ? M.teamView(book, T_OLD, NOW + DAY) : null, other = book ? M.teamView(book, T_NEW, NOW + DAY) : undefined;
    /* The service names a move by its old team only while that team stands; the name read before stays here. */
    const waits = M.noteMoves({}, [Object.assign({}, out, { into: null })], NOW), ended = M.noteMoves(waits, [Object.assign({}, out, { name: "" })], NOW + DAY), unnamed = M.noteMoves(waits, [Object.assign({}, out, { name: "", into: null })], NOW + DAY);
    const stays = !!ended && !!out.name && ended[out.move].name === out.name && ended[out.move].into === out.into && !!unnamed && unnamed[out.move].name === "";
    const bare = M.teamView(M.noteMoves({}, [nameless], NOW) || {}, T_OLD, NOW + DAY);
    const seen = {};
    for (const lang of ["en", "pl"]) for (const [k, v] of [["named", view], ["bare", bare]]) {
      const team = { id: T_OLD, connection: "relay", folder: "", relay: { rt: "0123456789abcdef0123456789abcdef", url: "https://etiuda.dev" }, sealed: true, led: true, leadPrint: "aaaa111122223333",
        name: "Quay team", catalogs: [], projects: [], teammates: [], count: 0, move: v };
      const P = loadPage({ uiLang: lang === "pl" ? "pl" : undefined, api: { teams: () => Promise.resolve({ teams: [team] }), projects: () => Promise.resolve({ root: "C:\\Projects", projects: [] }) } });
      Object.assign(P.page.S, { screen: "projects", home: "team", projects: [], teams: [team], teamTab: 0, host: { tour: { offered: true } } });
      P.page.paintTeams();
      seen[lang + k] = P.node("#main").innerHTML.replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\u00a0/g, " ");
    }
    const lines = (h, text) => h.split(text).length - 1;
    /* MOVED (the copywriter's rewording): was "Bea Lead has been Quay team's team leader since". */
    const en = "Bea Lead has led Quay team since";
    return !!book && again === null && stays && !!grown && grown[MOVE_A].taken === 2 && !!view && view.gone.to === "Bea Lead" && view.ins.length === 0 && other === null
      && lines(seen.ennamed, en) === 1 && /Bea Lead has led Quay team since [^.]*\. The catalog stays here, but no longer reaches the team\./.test(seen.ennamed)
      && lines(seen.plnamed, "liderem zespołu Quay team jest Bea Lead") === 1 && /Od [^.]*liderem zespołu Quay team jest Bea Lead\. Katalog zostaje w Studiu, ale nie trafia już do zespołu\./.test(seen.plnamed)
      && !!bare && bare.gone.to === "" && lines(seen.enbare, "Quay team has a new team leader") === 1 && lines(seen.plbare, "Zespół Quay team ma nowego lidera") === 1
      && !/has led|liderem zespołu Quay team jest/.test(seen.enbare + seen.plbare)
      && !/until|returns|wróci/.test(Object.values(seen).join("\n"))
      || (console.error("mv4 " + JSON.stringify({ book: !!book, again, stays, grown: grown && grown[MOVE_A].taken, view, bare, other, en: lines(seen.ennamed, en), html: seen.enbare.slice(0, 600) })), false);
  });

  await leg("mv5 a hand-up is taken up only where it is genuine: one from a desk off the roster, one signed by another key or another desk, one sealed for another team or another desk, one for a move the team does not await and one with no told stamp or no catalog are each refused by name, and no draft is made", async () => {
    const M = await moveLib();
    const w = await teamWith(5, "mv5"), root = path.join(SCRATCH, "mv5-root"), work = path.join(SCRATCH, "mv5-work");
    const [forged, foreign, unawaited, unstamped, empty] = w.desks;
    const stranger = makeDesk(w.share, w.team.id, "Stranger", null);
    await handUp(w, stranger, MOVE_A, { into: stranger.id });
    await handUp(w, forged, MOVE_A, { signWith: crypto.generateKeyPairSync("ed25519").privateKey });
    await handUp(w, foreign, MOVE_A, { team: "t-" + "0c".repeat(8) });
    await handUp(w, unawaited, MOVE_B);
    await handUp(w, unstamped, MOVE_A, { at: "not a time" });
    await handUp(w, empty, MOVE_A, { file: Object.assign({}, await oldEdition(3), { cards: [] }) });
    const refused = [];
    const read = readKeyFile(w.keyAt), boxes = [statsBoxOf(unlockKey(read, PASS)).secretKey];
    const due = M.handUpsDue(w.share, { team: w.team.id, moves: [MOVE_A], deskKeys: deskKeysOf(w), boxes, refused });
    const why = Object.fromEntries(refused.map((x) => [x.desk, x.why]));
    return due.length === 0 && why[stranger.id] === "a hand-up from a desk that is not on the roster"
      && why[forged.id] === "a hand-up not signed by this desk's roster key"
      && why[foreign.id] === "a hand-up signed for another team"
      && why[unawaited.id] === "a hand-up for a move this team does not await"
      && why[unstamped.id] === "a hand-up that carries no told stamp" && why[empty.id] === "a hand-up that carries no catalog"
      && !draftsOf(root).length && !fs.existsSync(work)
      || (console.error("mv5 " + JSON.stringify({ due: due.length, why })), false);
  });

  await leg("mv6 a team leader on a new computer, a fresh Studio for the same person with no book and no kept people, still lets the moved desks in and takes the hand-up up as a draft, as the first computer did", async () => {
    const M = await moveLib();
    const second = async (tag) => {
      const w = await teamWith(1, tag), root = path.join(SCRATCH, tag + "-root"), work = path.join(SCRATCH, tag + "-work");
      const pia = doorDesk(w, "Pia's", { person: "pia" });
      await handUp(w, w.desks[0], MOVE_A);
      const rows = [moveRow({ into: w.team.id, persons: [personOf("pia")] })];
      const book = M.noteMoves(M.readBook(path.join(SCRATCH, tag + "-none", M.MOVE_FILE)), rows, NOW);
      const people = M.notePeople({}, w.team.id, rows, NOW) || {};
      const admitted = await Studio.watchAdmit(w.share, w.keyAt, PASS, { auto: false, teamKeys: w.teamKeys, seatRef: REF, people });
      const took = await Studio.takeUpHandUps(w.share, w.keyAt, PASS, { moves: Object.keys(book || {}).filter((k) => !Number.isFinite(book[k].handUp)), names: { [MOVE_A]: "Quay team" }, root, work });
      return { pia: pia.id, admitted: admitted.admitted, took: took.taken.length, drafts: draftsOf(root).map((d) => d.name), fresh: !!book && !Number.isFinite(book[MOVE_A].handUp) };
    };
    const first = await second("mv6-a"), again = await second("mv6-b");
    return [first, again].every((x) => x.fresh && JSON.stringify(x.admitted) === JSON.stringify([x.pia]) && x.took === 1 && JSON.stringify(x.drafts) === JSON.stringify(["Quay team"]))
      || (console.error("mv6 " + JSON.stringify({ first, again })), false);
  });

  await leg("mv7 the move's progress and arrival lines stand on the receiving team's row in the agreed wording, in English and in Polish: members moved while any is to come, the switched-off desks' line beside it, the catalog's coming line until its hand-up is taken up, then its arrival line, and nothing of a date or a return", async () => {
    const M = await moveLib(), { loadPage } = await import("./page-stand-in.mjs");
    const row = moveRow({ into: T_NEW, name: "Quay team", total: 4, taken: 1 });
    const mid = M.noteMoves({}, [row], NOW), done = M.noteMoves(mid, [moveRow({ into: T_NEW, name: "Quay team", total: 4, taken: 4 })], NOW + DAY);
    const came = M.noteTakenUp(done, MOVE_A, NOW + 2 * DAY);
    const stale = M.teamView(came, T_NEW, NOW + 2 * DAY + 8 * DAY);
    const views = { mid: M.teamView(mid, T_NEW, NOW), done: M.teamView(done, T_NEW, NOW + DAY), came: M.teamView(came, T_NEW, NOW + 3 * DAY) };
    const html = {};
    for (const lang of ["en", "pl"]) for (const k of Object.keys(views)) {
      const team = { id: T_NEW, connection: "relay", folder: "", relay: { rt: "0123456789abcdef0123456789abcdef", url: "https://etiuda.dev" }, sealed: true, led: true, leadPrint: "bbbb111122223333",
        name: "Quay team", catalogs: [], projects: [], teammates: [], count: 0, move: views[k] };
      const P = loadPage({ uiLang: lang === "pl" ? "pl" : undefined, api: { teams: () => Promise.resolve({ teams: [team] }), projects: () => Promise.resolve({ root: "C:\\Projects", projects: [] }) } });
      Object.assign(P.page.S, { screen: "projects", home: "team", projects: [], teams: [team], teamTab: 0, host: { tour: { offered: true } } });
      P.page.paintTeams();
      html[lang + k] = P.node("#main").innerHTML.replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\u00a0/g, " ");
    }
    const has = (h, t) => h.indexOf(t) >= 0;
    const COMING = "Quay team is now led from here. Its catalog is on its way: it arrives once a team member's computer is online, usually within minutes.";
    const COMING_PL = "Zespół Quay team jest teraz prowadzony z tego Studia. Katalog zespołu jest w drodze: dotrze, gdy komputer któregoś z członków zespołu połączy się z siecią, zwykle w ciągu kilku minut.";
    const text = Object.values(html).join("\n");
    const parts = {
      views: !!views.mid && views.mid.ins[0].moving === true && views.mid.ins[0].catalog === "coming" && views.done.ins[0].moving === false && views.done.ins[0].catalog === "coming"
        && views.came.ins[0].catalog === "came" && stale === null && (() => { const v = M.teamView(M.noteMoves({}, [FX.rows.inSome], NOW), T_NEW, NOW); return !!v && v.ins[0].moving === true && v.ins[0].catalog === ""; })(),
      moving: has(html.enmid, "team members moved: 1 of 4") && has(html.enmid, "Desks that are switched off move when next opened.") && has(html.enmid, COMING),
      done: has(html.endone, COMING) && !has(html.endone, "members moved"),
      /* MOVED (the copywriter's rewording): was "Quay team's catalog has arrived." */
      came: has(html.encame, "The catalog for Quay team has arrived.") && !has(html.encame, "is on its way"),
      polish: has(html.plmid, "przeniesieni członkowie zespołu: 1 z 4") && has(html.plmid, "Wyłączone stanowiska przejdą po ponownym uruchomieniu.") && has(html.plmid, COMING_PL)
        && has(html.plcame, "Katalog zespołu Quay team dotarł."),
      none: !/until|returns to|do kiedy|wróci/i.test(text),
    };
    return Object.values(parts).every(Boolean) || (console.error("mv7 " + JSON.stringify({ parts, views, stale })), false);
  });

  await leg("mv8 the shell wires it: the moves of every read of the lead's list are kept in the book beside its settings, their persons kept as the team's people, a team made where a move goes into none, the hand-up taken up in the watch's pass for the moves its team awaits, a hand-up file moving the folder's stamp, and each team on the page's list carrying its own view", async () => {
    const M = await moveLib(), W = await import("../src/team-watch.mjs");
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").replace(/\r\n/g, "\n");
    const lib = fs.readFileSync(path.join(ROOT, "src", "licence-client.mjs"), "utf8").replace(/\r\n/g, "\n");
    const preload = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8").replace(/\r\n/g, "\n");
    const w = await teamWith(1, "mv8"), before = W.folderStamp(w.share);
    await handUp(w, w.desks[0], MOVE_A);
    const parts = {
      kept: /async function moveKept\(a, asked\)[\s\S]{0,1400}const next = M\.afterList\(/.test(shell) && shell.includes("(await moveLib()).MOVE_FILE") && /await movePeopleKept\(next\.book\);/.test(shell),
      people: /async function movePeopleKept\([\s\S]{0,900}notePeople\(/.test(shell),
      list: /joinList = \{ at, people: a\.people \};\s*await moveKept\(a, at\);/.test(shell) && /joinList = \{ at: listAt, people: a\.people \};\s*await moveKept\(a, listAt\);/.test(shell),
      read: /await moveRead\(\); await moveMakeTeams\(\); await movePeopleKept\(await readMoveBook\(\)\);/.test(shell) && /licenceClient\(\)\)\.moveTeam\(wire\.licenceRequest, open, move, made,/.test(shell) && /M\.afterNaming\(await readMoveBook\(\), move, made, answer, Date\.now\(\)\)/.test(shell) && /M\.namingDue\(m, Date\.now\(\)\)/.test(shell) && /M\.clearStuck\(M\.readBook\(at\)\)/.test(shell) && /thread\.call\("endLedTeam", got\.drop,/.test(shell) && /async function moveMakeTeams\(\)[\s\S]{0,700}startTeamOnRelay\(m\.name \|\| ""\)/.test(shell),
      take: /teamAct\(t\.team, \(\) => moveTakeUp\(t, secret\)\)/.test(shell) && /thread\.call\("takeUpHandUps", t\.folder, await keyFileNow\(\), secret,/.test(shell) && /noteTakenUp\(now, x\.move, Date\.now\(\), x\)/.test(shell)
        && /const open = M\.handsOpen\(book, t\.team\);/.test(shell) && /\{ moves: awaiting, open, names,/.test(shell) && /M\.noteReplaced\(now, x\.move, x\)/.test(shell),
      tell: /const tells = M\.tellsDue\(await readMoveBook\(\)\);/.test(shell) && /licenceClient\(\)\)\.moveTaken\(wire\.licenceRequest, lead, move, Date\.now\(\)\)/.test(shell)
        && /M\.noteTold\(await readMoveBook\(\), move\)/.test(shell),
      closed: /for \(const x of \(r && Array\.isArray\(r\.closed\) \? r\.closed : \[\]\)\) \{ const n = M\.noteReplaced\(now, x\.move, null, x, Date\.now\(\)\);/.test(shell)
        && /keep: await moveKeptAt\(""\) \}\);/.test(shell),
      copy: /answer\("studio:move-copy"[\s\S]{0,600}chosen\.keep\("v1", file\)/.test(shell) && /moveCopy: \(move\) => ipcRenderer\.invoke\("studio:move-copy", move\)/.test(preload)
        && /const WORK_NAMES = \[[^\]]*"handup-kept", "moves\.json"/.test(shell),
      stamp: W.folderStamp(w.share) !== before,
      view: /\.teamView\(moves, t\.id, Date\.now\(\)\)/.test(shell),
      client: lib.includes("parseMoves(a.moves)"),
      clear: /const WORK_NAMES = \[[^\]]*"moves\.json"/.test(shell),
    };
    void M;
    return Object.values(parts).every(Boolean) || (console.error("mv8 " + JSON.stringify(parts)), false);
  });

  await leg("mv9 the new leader's Studio names the team it made for an order, as the service takes it: the request's bytes and signature are the service's own (its request vector), the call is move/team with exactly its five fields, the service's answers (taken, taken again, a second team named, no seat) come back as it gives them with the team already named, and what is no order or no team sends nothing", async () => {
    const mt = FX.moveTeam, rq = mt.request, calls = [];
    const PKCS8 = Buffer.from("302e020100300506032b657004220420", "hex");
    const open = { public: FX.lead.pub, privateKey: crypto.createPrivateKey({ key: Buffer.concat([PKCS8, Buffer.from(FX.lead.seed, "hex")]), format: "der", type: "pkcs8" }) };
    const SPKI = Buffer.from("302a300506032b6570032100", "hex");
    const pub = crypto.createPublicKey({ key: Buffer.concat([SPKI, Buffer.from(FX.lead.pub, "hex")]), format: "der", type: "spki" });
    const ask = (answer) => async (route, bytes) => { calls.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: answer.ok ? 200 : answer.reason === "named" ? 409 : 404, bytes: Buffer.from(JSON.stringify(answer)) }; };
    const named = await C.moveTeam(ask(mt.answers.named), open, rq.order, rq.team, rq.t);
    const body = calls[0] && calls[0].body;
    const second = await C.moveTeam(ask(mt.answers.second), open, rq.order, FX.teams.second, rq.t);
    const noSeat = await C.moveTeam(ask(mt.answers.noSeat), open, rq.order, rq.team, rq.t);
    const before = calls.length;
    const bads = [await C.moveTeam(ask(mt.answers.named), open, "x", rq.team, rq.t), await C.moveTeam(ask(mt.answers.named), open, rq.order, "t-1", rq.t)];
    const Q = await import("../service/licence/requests.mjs");
    const parts = {
      route: !!body && calls[0].route === "move/team" && Object.keys(body).sort().join() === "lead,order,sig,t,team" && body.order === rq.order && body.team === rq.team && body.lead === rq.lead && body.t === rq.t,
      bytes: !!body && body.sig === mt.sig && crypto.verify(null, Buffer.from(mt.text, "utf8"), pub, Buffer.from(mt.sig, "hex")),
      same: typeof Q.moveTeamBytes !== "function" || Buffer.from(Q.moveTeamBytes(rq)).toString("utf8") === mt.text,
      named: named.ok === true,
      second: second.ok === false && second.reason === "named" && second.team === mt.answers.second.team,
      noSeat: noSeat.ok === false && noSeat.reason === "no-seat" && !("team" in noSeat),
      nothing: bads.every((x) => x.ok === false) && calls.length === before,
    };
    return Object.values(parts).every(Boolean) || (console.error("mv9 " + JSON.stringify({ parts, body })), false);
  });

  await leg("mv10 what the book holds once the service has answered the naming: the team stands as the move's where the service took it or already held it; where it held another that one is adopted and this Studio's own is to be ended; any other answer, or an unknown move, writes nothing and is asked again", async () => {
    const M = await moveLib();
    const book = M.noteMoves({}, [FX.rows.inPending], NOW), mine = FX.teams.second, theirs = FX.teams.new;
    const made = Object.assign({}, book, { [MOVE_A]: Object.assign({}, book[MOVE_A], { made: mine }) });
    const ok = M.afterNaming(made, MOVE_A, mine, FX.moveTeam.answers.named);
    const adopt = M.afterNaming(made, MOVE_A, mine, { ok: false, reason: "named", team: theirs });
    const same = M.afterNaming(made, MOVE_A, theirs, { ok: false, reason: "named", team: theirs });
    const later = [M.afterNaming(made, MOVE_A, mine, { ok: false, reason: "unreached" }, NOW), M.afterNaming(made, MOVE_B, mine, FX.moveTeam.answers.named, NOW), M.afterNaming(made, MOVE_A, "x", FX.moveTeam.answers.named, NOW)];
    const then = M.noteMoves(adopt.book || {}, [Object.assign({}, FX.rows.inPending, { into: null })], NOW + DAY);
    return !!ok.book && ok.book[MOVE_A].into === mine && ok.book[MOVE_A].made === mine && ok.drop === null
      && !!adopt.book && adopt.book[MOVE_A].into === theirs && !adopt.book[MOVE_A].made && adopt.drop === mine
      && !!same.book && same.book[MOVE_A].into === theirs && same.drop === null
      && later.every((x) => x.book === null && x.drop === null)
      && then === null
      || (console.error("mv10 " + JSON.stringify({ ok, adopt, same, later, then })), false);
  });

  await leg("mv11 an in row with no whole field is read as some members, not the whole team: only whole true expects the hand-up and says the catalog is on its way, and the progress line shows for either", async () => {
    const M = await moveLib();
    const view = (row) => M.teamView(M.noteMoves({}, [row], NOW), T_NEW, NOW);
    const bare = Object.assign({}, FX.rows.inNamed);
    delete bare.whole;
    const whole = view(FX.rows.inNamed), none = view(FX.rows.inNoField), some = view(FX.rows.inSome), gone = view(bare);
    const ok = (v) => !!v && v.ins.length === 1 && v.ins[0].catalog === "" && v.ins[0].moving === true;
    return FX.rows.inNamed.whole === true && !("whole" in FX.rows.inNoField) && !!whole && whole.ins[0].catalog === "coming" && whole.ins[0].moving === true && ok(none) && ok(some) && ok(gone)
      || (console.error("mv11 " + JSON.stringify({ whole, none, some, gone })), false);
  });

  await leg("mv12 a naming the service refuses is not asked for ever: each refusal is tried again later (after ten minutes, then twenty, forty and eighty), the fifth stops it for a day at a time and keeps a line for the lead on the team made, in English and in Polish; an unreached service counts none, and a later read of the list does not start it again", async () => {
    const M = await moveLib(), { loadPage } = await import("./page-stand-in.mjs");
    const mine = FX.teams.second, MIN = 60000;
    const first = M.noteMoves({}, [FX.rows.inPending], NOW);
    let book = Object.assign({}, first, { [MOVE_A]: Object.assign({}, first[MOVE_A], { made: mine }) });
    const steps = [], waits = [];
    let at = NOW;
    for (let i = 1; i <= 5; i++) {
      const was = M.namingDue(book[MOVE_A], at);
      const got = M.afterNaming(book, MOVE_A, mine, FX.moveTeam.answers.noSeat, at);
      book = got.book || book;
      const m = book[MOVE_A];
      steps.push({ i, was, tries: m.tries, stuck: m.stuck === true, early: M.namingDue(m, at + MIN) });
      waits.push((m.retry - at) / MIN);
      if (i < 5) steps[steps.length - 1].viewed = M.teamView(book, mine, at);
      at = m.retry;
    }
    const unreached = M.afterNaming(first, MOVE_A, mine, { ok: false, reason: "unreached" }, NOW);
    const reread = M.noteMoves(book, [FX.rows.inPending], at + DAY);
    const view = M.teamView(book, mine, at + DAY);
    const seen = {};
    for (const lang of ["en", "pl"]) {
      const team = { id: mine, connection: "relay", folder: "", relay: { rt: "0123456789abcdef0123456789abcdef", url: "https://etiuda.dev" }, sealed: true, led: true, leadPrint: "bbbb111122223333",
        name: "Support north", catalogs: [], projects: [], teammates: [], count: 0, move: view };
      const P = loadPage({ uiLang: lang === "pl" ? "pl" : undefined, api: { teams: () => Promise.resolve({ teams: [team] }), projects: () => Promise.resolve({ root: "C:\\Projects", projects: [] }) } });
      Object.assign(P.page.S, { screen: "projects", home: "team", projects: [], teams: [team], teamTab: 0, host: { tour: { offered: true } } });
      P.page.paintTeams();
      seen[lang] = P.node("#main").innerHTML.replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\u00a0/g, " ");
    }
    const parts = {
      waits: JSON.stringify(waits) === JSON.stringify([10, 20, 40, 80, 1440]),
      tries: steps.map((s) => s.tries).join() === "1,2,3,4,5" && steps.map((s) => s.stuck).join() === "false,false,false,false,true",
      due: steps.every((s) => s.was === true) && steps.every((s) => s.early === false),
      quiet: steps.slice(0, 4).every((s) => s.viewed === null) && !M.namingDue(book[MOVE_A], at - 1) && !M.namingDue(book[MOVE_A], at - DAY + MIN) && M.namingDue(book[MOVE_A], at),
      unreached: unreached.book === null,
      reread: reread === null,
      line: !!view && view.ins.length === 1 && view.ins[0].stuck === true && seen.en.includes("The members of Support north are waiting for the licence service to accept the team. If this lasts, the licence owner or the organisation's IT can check that this account is still a team leader and has a seat.")
        && seen.pl.includes("Członkowie zespołu czekają, aż usługa licencji przyjmie zespół. Zespół: Support north. Jeśli trwa to długo, właściciel licencji lub dział IT organizacji może sprawdzić, czy to konto nadal jest liderem zespołu i ma miejsce w licencji.") && !/members moved|on its way/.test(seen.en),
    };
    return Object.values(parts).every(Boolean) || (console.error("mv12 " + JSON.stringify({ parts, steps, waits, view })), false);
  });

  await leg("mv13 a naming given up is not lost: after the fifth refusal a success brings the members in and the line goes, and the move is cleared of its refusals when the service's list for it changes or when Studio starts, while an unchanged read keeps them and the line", async () => {
    const M = await moveLib();
    const mine = FX.teams.second;
    const first = M.noteMoves({}, [FX.rows.inPending], NOW);
    let book = Object.assign({}, first, { [MOVE_A]: Object.assign({}, first[MOVE_A], { made: mine }) });
    let at = NOW;
    for (let i = 0; i < 5; i++) { book = M.afterNaming(book, MOVE_A, mine, FX.moveTeam.answers.noSeat, at).book; at = book[MOVE_A].retry; }
    const stuck = book;
    const lineBefore = M.teamView(stuck, mine, at);
    const kept = M.noteMoves(stuck, [FX.rows.inPending], at + 1);
    const changed = M.noteMoves(stuck, [Object.assign({}, FX.rows.inPending, { taken: 1 })], at + 1);
    const started = M.clearStuck(stuck);
    const calm = M.clearStuck(first);
    const again = M.afterNaming(stuck, MOVE_A, mine, FX.moveTeam.answers.noSeat, at);
    const win = M.afterNaming(stuck, MOVE_A, mine, FX.moveTeam.answers.named, at);
    const after = win.book && win.book[MOVE_A];
    const lines = win.book ? M.teamView(win.book, mine, at) : null;
    const people = win.book ? M.notePeople({}, mine, M.rowsOf(win.book), at) : null;
    const gone = (m) => !!m && !("tries" in m) && !("retry" in m) && !("stuck" in m);
    const parts = {
      stuck: stuck[MOVE_A].stuck === true && !!lineBefore && lineBefore.ins[0].stuck === true && M.namingDue(stuck[MOVE_A], at) && !M.namingDue(stuck[MOVE_A], at - 1),
      daily: again.book[MOVE_A].stuck === true && again.book[MOVE_A].retry === at + DAY,
      keeps: kept === null,
      list: !!changed && gone(changed[MOVE_A]) && changed[MOVE_A].taken === 1,
      start: !!started && gone(started[MOVE_A]) && started[MOVE_A].made === mine && calm === null,
      win: !!after && after.into === mine && gone(after),
      line: !!lines && lines.ins.length === 1 && lines.ins[0].stuck !== true && lines.ins[0].moving === true && lines.ins[0].catalog === "coming",
      members: !!people && FX.rows.inPending.persons.every((p) => people[mine][p] && people[mine][p].via === "move"),
    };
    return Object.values(parts).every(Boolean) || (console.error("mv13 " + JSON.stringify({ parts })), false);
  });

  /* ---- an order nobody took that ended without effect: put back by the owner or run out of time (the list's movesEnded) ---------------- */
  const pageOf = async (lang, team) => {
    const { loadPage } = await import("./page-stand-in.mjs");
    const P = loadPage({ uiLang: lang === "pl" ? "pl" : undefined, api: { teams: () => Promise.resolve({ teams: [team] }), projects: () => Promise.resolve({ root: "C:\\Projects", projects: [] }) } });
    Object.assign(P.page.S, { screen: "projects", home: "team", projects: [], teams: [team], teamTab: 0, host: { tour: { offered: true } } });
    P.page.paintTeams();
    return P.node("#main").innerHTML.replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\u00a0/g, " ");
  };
  const teamRowOf = (id, name, move) => ({ id, connection: "relay", folder: "", relay: { rt: "0123456789abcdef0123456789abcdef", url: "https://etiuda.dev" }, sealed: true, led: true,
    leadPrint: "aaaa111122223333", name, catalogs: [], projects: [], teammates: [], count: 0, move });

  await leg("mv14 the lead's list carries the orders that ended without effect as the service names them: each row of its own answer (put back, run out, run out with no leader, some members) comes through whole, a row with a bad id, team or end is dropped, and an answer that names none is the answer it was", async () => {
    const pair = crypto.generateKeyPairSync("ed25519"), open = { public: raw(pair.publicKey), privateKey: pair.privateKey };
    const rows = [FX.ended.back, FX.ended.lapse, FX.ended.leaderless, FX.ended.some];
    const ask = (movesEnded) => async () => ({ status: 200, bytes: Buffer.from(JSON.stringify(Object.assign({ ok: true, people: [{ person: FX.persons[0], signedIn: "2026-12-01" }] }, movesEnded === undefined ? {} : { movesEnded }))) });
    const bad = FX.ended.back;
    const got = await C.listPeople(ask(rows.concat([Object.assign({}, bad, { move: "x" }), Object.assign({}, bad, { team: "t-1" }), Object.assign({}, bad, { how: "named" })])), open, NOW);
    const none = await C.listPeople(ask(undefined), open, NOW);
    return got.ok === true && JSON.stringify(got.movesEnded) === JSON.stringify(rows) && none.ok === true && !("movesEnded" in none)
      || (console.error("mv14 " + JSON.stringify({ got: got.movesEnded, none })), false);
  });

  await leg("mv15 the new leader's Studio drops a move into no team yet that the service no longer has: one a whole read of the list no longer names goes, and the team made for it is to be ended; one a read cut short leaves out stays, as does a move named into a team; one the service names as ended goes whatever the read", async () => {
    const M = await moveLib(), mine = FX.teams.second;
    const made = (row) => { const b = M.noteMoves({}, [row], NOW); return Object.assign({}, b, { [row.move]: Object.assign({}, b[row.move], { made: mine }) }); };
    const waiting = made(FX.rows.inPending);
    const whole = M.afterList(waiting, [], [], NOW + DAY);
    const filler = Array.from({ length: M.LIST_KEPT }, (_, i) => Object.assign({}, FX.rows.inNamed, { move: (i + 0x90).toString(16).padStart(2, "0").repeat(16), into: FX.teams.new }));
    const cut = M.afterList(waiting, filler, [], NOW + DAY);
    const named = M.afterList(M.noteMoves({}, [FX.rows.inNamed], NOW), [], [], NOW + DAY);
    const told = M.afterList(waiting, filler, [Object.assign({}, FX.ended.back, { move: FX.rows.inPending.move })], NOW + DAY);
    const listed = M.afterList(waiting, [FX.rows.inPending], [], NOW + DAY);
    const parts = {
      whole: !!whole.book && !(FX.rows.inPending.move in whole.book) && JSON.stringify(whole.drop) === JSON.stringify([mine]),
      cut: !!cut.book && cut.book[FX.rows.inPending.move] && cut.book[FX.rows.inPending.move].made === mine && cut.drop.length === 0,
      named: named.book === null && named.drop.length === 0,
      told: !!told.book && told.book[FX.rows.inPending.move].kind === "ended" && JSON.stringify(told.drop) === JSON.stringify([mine]),
      listed: listed.book === null && listed.drop.length === 0,
    };
    return Object.values(parts).every(Boolean) || (console.error("mv15 " + JSON.stringify({ parts, whole, cut: cut.drop, named, told: told.drop })), false);
  });

  await leg("mv16 the former leader's Studio holds no move of a team the service names as put back or run out: the leader's line goes, the team's row and the owner's reading say which end it came to and where the team stands (withdrawn or lapsed, and the former leader's name or no leader, a change put back to no team leader among them), only for a whole team's change and for as long as the arrival line stands; an older order of the team replaced on the way goes too, and a later order of the team is told as before", async () => {
    const M = await moveLib();
    const out = M.noteMoves({}, [FX.rows.outNameless], NOW);
    const older = Object.assign({}, FX.rows.outNameless, { move: "a1".repeat(16), at: FX.rows.outNameless.at - DAY });
    const both = M.noteMoves(out, [older], NOW);
    const back = M.afterList(both, [], [FX.ended.back], NOW + DAY), lapse = M.afterList(out, [], [FX.ended.lapse], NOW + DAY);
    const none = M.afterList(out, [], [FX.ended.leaderless], NOW + DAY), some = M.afterList({}, [], [FX.ended.some], NOW + DAY);
    /* Put back to no team leader: the service names it put back with no leader. */
    const backNone = M.afterList(out, [], [Object.assign({}, FX.ended.back, { leads: false, old: "" })], NOW + DAY);
    const again = M.afterList(back.book, [], [FX.ended.back], NOW + 2 * DAY);
    const later = M.noteMoves(back.book, [Object.assign({}, FX.rows.out, { move: "c3".repeat(16), at: FX.ended.back.at + DAY })], NOW + 2 * DAY);
    const T = FX.teams.old;
    const parts = {
      dropped: !!back.book && back.book[FX.rows.outNameless.move].kind === "ended" && !(older.move in back.book) && back.drop.length === 0,
      back: JSON.stringify(M.teamView(back.book, T, NOW + DAY)) === JSON.stringify({ gone: null, ins: [], ended: { kind: "withdrawn", old: "Ada Lead" } })
        && JSON.stringify(M.endedOf(back.book, T, NOW + DAY)) === JSON.stringify({ kind: "withdrawn", old: "Ada Lead", at: FX.ended.back.at }),
      lapse: JSON.stringify(M.endedOf(lapse.book, T, NOW + DAY)) === JSON.stringify({ kind: "lapsed", old: "Ada Lead", at: FX.ended.lapse.at }),
      none: JSON.stringify(M.endedOf(none.book, T, NOW + DAY)) === JSON.stringify({ kind: "lapsed", old: null, at: FX.ended.leaderless.at }),
      backNone: JSON.stringify(M.endedOf(backNone.book, T, NOW + DAY)) === JSON.stringify({ kind: "withdrawn", old: null, at: FX.ended.back.at }),
      some: !!some.book && M.endedOf(some.book, T, NOW + DAY) === null && M.teamView(some.book, T, NOW + DAY) === null,
      once: again.book === null && M.endedOf(back.book, T, NOW + DAY + M.LINE_MS + 1) === null && M.teamView(back.book, T, NOW + DAY + M.LINE_MS + 1) === null,
      other: M.endedOf(back.book, FX.teams.new, NOW + DAY) === null,
      later: !!later && M.teamView(later, T, NOW + 2 * DAY).gone.to === "Bea Lead" && !("ended" in M.teamView(later, T, NOW + 2 * DAY)),
    };
    return Object.values(parts).every(Boolean) || (console.error("mv16 " + JSON.stringify({ parts, back: back.book && M.teamView(back.book, T, NOW + DAY) })), false);
  });

  await leg("mv17 the team's row says a change of team leader that ended without effect, what happened and then where the team stands, together and once, in English and in Polish, and no longer says the team has a new leader", async () => {
    const view = (e) => ({ gone: null, ins: [], ended: e });
    const seen = {};
    for (const lang of ["en", "pl"]) for (const [k, e] of [["back", { kind: "withdrawn", old: "Ada Lead" }], ["lapse", { kind: "lapsed", old: "Ada Lead" }], ["none", { kind: "lapsed", old: null }]])
      seen[lang + k] = await pageOf(lang, teamRowOf(FX.teams.old, "Quay team", view(e)));
    const n = (h, t) => h.split(t).length - 1;
    const W = "The change of team leader was withdrawn.", L = "The change of team leader lapsed: the new team leader's Studio did not take the team over.";
    const WP = "Zmianę lidera zespołu wycofano.", LP = "Zmiana lidera zespołu wygasła: Studio nowego lidera zespołu nie przejęło zespołu.";
    const parts = {
      back: n(seen.enback, W) === 1 && n(seen.enback, "Ada Lead stays team leader.") === 1 && seen.enback.indexOf(W) < seen.enback.indexOf("Ada Lead stays team leader.") && n(seen.enback, L) === 0,
      lapse: n(seen.enlapse, L) === 1 && n(seen.enlapse, "Ada Lead stays team leader.") === 1 && n(seen.enlapse, W) === 0,
      none: n(seen.ennone, L) === 1 && n(seen.ennone, "This team has no team leader.") === 1 && n(seen.ennone, "stays team leader") === 0,
      polish: n(seen.plback, WP) === 1 && n(seen.plback, "Lider zespołu bez zmian: Ada Lead.") === 1 && n(seen.pllapse, LP) === 1 && n(seen.plnone, "Ten zespół nie ma lidera.") === 1,
      newLeader: !/has a new team leader|has led Quay team|ma nowego lidera/.test(Object.values(seen).join("\n")),
      noCount: !/\d+ days|\d+ dni/.test(Object.values(seen).join("\n")),
    };
    return Object.values(parts).every(Boolean) || (console.error("mv17 " + JSON.stringify({ parts, html: seen.enback.slice(0, 800) })), false);
  });

  await leg("mv18 the shell wires it: every read of the lead's list hands its moves and its ended orders to the book, a read naming none included, and ends each team made for a move that went only while it holds nothing; an empty such team is ended and one with a desk or a catalog stays", async () => {
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").replace(/\r\n/g, "\n");
    const lib = fs.readFileSync(path.join(ROOT, "src", "licence-client.mjs"), "utf8").replace(/\r\n/g, "\n");
    const body = (shell.match(/async function moveKept\(a, asked\) \{[\s\S]*?\n\}/) || [""])[0];
    const Store = await import("../src/team-store.mjs"), { makeVault } = await import("./relay-lab.mjs");
    const ud = path.join(SCRATCH, "mv18-ud"), keyAt = path.join(ud, "lead-key.json");
    fs.mkdirSync(ud, { recursive: true });
    fs.writeFileSync(keyAt, JSON.stringify(await makeKeyFile({ passphrase: PASS }), null, 1) + "\n");
    const lead = readKeyFile(keyAt), file = path.join(ud, "teams.json"), vault = makeVault();
    const EMPTY = "t-00000000000000f1", HELD = "t-00000000000000f2", LISTS = "t-00000000000000f3";
    for (const [id, roster, catalogs] of [[EMPTY, [], []], [HELD, [{ desk: { id: "k-1111111111111111", key: "aa".repeat(32) }, name: "Ada" }], []], [LISTS, [], ["c-one"]]]) {
      Store.keepTeamKey(file, vault, id, 1, crypto.randomBytes(32));
      Store.chooseSealed(file, id, true, null, { id, epoch: 1, lead: { keyId: lead.keyId, public: lead.public }, catalogs, roster });
    }
    const empty = await Studio.endLedTeam(EMPTY, keyAt, { teamsFile: file, userData: ud, onlyEmpty: true });
    const held = await Studio.endLedTeam(HELD, keyAt, { teamsFile: file, userData: ud, onlyEmpty: true });
    const lists = await Studio.endLedTeam(LISTS, keyAt, { teamsFile: file, userData: ud, onlyEmpty: true });
    const parts = {
      read: /movesEnded/.test(body) && /M\.afterList\(M\.readBook\(at\), rows, ended, Date\.now\(\)\)/.test(body) && !/if \(!rows\.length\) return;/.test(body),
      end: /await moveBookKept\(at, next\);/.test(body) && /for \(const id of next\.drop\)[\s\S]{0,200}thread\.call\("endLedTeam", id, await keyFileNow\(\), withHere\(\{ onlyEmpty: true \}\)\)/
        .test((shell.match(/async function moveBookKept\(at, next\) \{[\s\S]*?\n\}/) || [""])[0])
        && /if \(got\.drop\) await thread\.call\("endLedTeam", got\.drop, await keyFileNow\(\), withHere\(\{ onlyEmpty: true \}\)\)/.test(shell),
      client: lib.includes("parseEnded(a.movesEnded)"),
      empty: !!empty && empty.ended === EMPTY && Store.keptTeam(file, EMPTY) === null,
      held: !!held && held.ended === null && !!Store.keptTeam(file, HELD) && !!lists && lists.ended === null && !!Store.keptTeam(file, LISTS),
    };
    return Object.values(parts).every(Boolean) || (console.error("mv18 " + JSON.stringify({ parts, empty, held })), false);
  });

  await leg("mv19 a list answer asked before an order ended and landing after the read that names the end brings nothing back: the new leader's Studio holds no move into no team for it and drops nothing more, the former leader's row stays on the end and not on the new leader, the end is told from when it was first learned, and a row of the same id ordered after the end is taken", async () => {
    const M = await moveLib(), mine = FX.teams.second, T = FX.teams.old, id = FX.rows.inPending.move;
    const nb = M.noteMoves({}, [FX.rows.inPending], NOW), waiting = Object.assign({}, nb, { [id]: Object.assign({}, nb[id], { made: mine }) });
    const told = M.afterList(waiting, [], [FX.ended.back], NOW + DAY);
    const staleIn = M.afterList(told.book, [FX.rows.inPending], [], NOW + DAY + 1000);
    const back = M.afterList(M.noteMoves({}, [FX.rows.outNameless], NOW), [], [FX.ended.back], NOW + DAY);
    const staleOut = M.afterList(back.book, [FX.rows.outNameless], [], NOW + DAY + 1000);
    const afterOut = staleOut.book || back.book, next = M.afterList(afterOut, [], [FX.ended.back], NOW + 3 * DAY);
    const newer = M.noteMoves(back.book, [Object.assign({}, FX.rows.outNameless, { at: FX.ended.back.at + DAY })], NOW + 2 * DAY);
    const parts = {
      newSide: told.book[id].kind === "ended" && staleIn.book === null && staleIn.drop.length === 0,
      oldSide: staleOut.book === null && JSON.stringify(M.teamView(afterOut, T, NOW + 2 * DAY)) === JSON.stringify({ gone: null, ins: [], ended: { kind: "withdrawn", old: "Ada Lead" } }),
      seen: next.book === null && M.endedOf(next.book || afterOut, T, NOW + DAY + M.LINE_MS + 1) === null,
      newer: !!newer && newer[id].kind === "out",
    };
    return Object.values(parts).every(Boolean) || (console.error("mv19 " + JSON.stringify({ parts, staleIn: staleIn.book && staleIn.book[id], staleOut: staleOut.book && staleOut.book[id] })), false);
  });

  await leg("mv20 the former leader's Studio keeps an order of the team made after the one named as ended where a read cut short does not name it, while the older order and the ended one go as before", async () => {
    const M = await moveLib();
    const later = Object.assign({}, FX.rows.out, { move: "0a".repeat(16), at: FX.ended.back.at + DAY });
    const held = M.noteMoves(M.noteMoves({}, [FX.rows.outNameless], NOW), [later], NOW);
    const filler = Array.from({ length: M.LIST_KEPT }, (_, i) => Object.assign({}, FX.rows.inNamed, { move: (i + 0x90).toString(16).padStart(2, "0").repeat(16), into: FX.teams.new }));
    const cut = M.afterList(held, filler, [FX.ended.back], NOW + DAY);
    const parts = {
      kept: !!cut.book && !!cut.book[later.move] && cut.book[later.move].kind === "out",
      ended: !!cut.book && cut.book[FX.rows.outNameless.move].kind === "ended",
    };
    return Object.values(parts).every(Boolean) || (console.error("mv20 " + JSON.stringify({ parts })), false);
  });

  await leg("mv21 an order kept as ended stays in the book while the service may still name it, and goes once the read no longer names it and 60 days have passed both since it ended and since this Studio learned it", async () => {
    const M = await moveLib(), id = FX.rows.outNameless.move, END = Object.assign({}, FX.ended.back, { at: NOW });
    const back = M.afterList(M.noteMoves({}, [FX.rows.outNameless], NOW), [], [END], NOW);
    const kept = M.afterList(back.book, [], [], NOW + 60 * DAY - 1000);
    const named = M.afterList(back.book, [], [END], NOW + 61 * DAY);
    const gone = M.afterList(back.book, [], [], NOW + 60 * DAY + 1000);
    const learnedLate = M.afterList(M.noteMoves({}, [FX.rows.outNameless], NOW), [], [END], NOW + 30 * DAY);
    const parts = {
      kept: back.book[id].kind === "ended" && kept.book === null,
      named: named.book === null,
      gone: !!gone.book && !(id in gone.book),
      learnedLate: M.afterList(learnedLate.book, [], [], NOW + 61 * DAY).book === null,
    };
    return Object.values(parts).every(Boolean) || (console.error("mv21 " + JSON.stringify({ parts })), false);
  });

  /* The watch's pass as the shell runs it (moveTakeUp): the moves into this team not yet taken up and those taken up that a higher revision
     may still replace, taken up, then what was taken, replaced or closed kept in the book. */
  async function takePass(w, book, root, work) {
    const M = await moveLib();
    const moves = Object.keys(book).filter((id) => book[id] && book[id].kind === "in" && book[id].into === w.team.id && !Number.isFinite(book[id].handUp));
    const open = M.handsOpen(book, w.team.id);
    if (!moves.length && !Object.keys(open).length) return { book, r: { taken: [], replaced: [], closed: [], refused: [] } };
    const r = await Studio.takeUpHandUps(w.share, w.keyAt, PASS, { moves, open, names: { [MOVE_A]: "Quay team" }, root, work, keep: path.join(work + "-data", M.KEPT_DIR) });
    let next = book;
    for (const x of r.taken) next = M.noteTakenUp(next, x.move, NOW + 1, x) || next;
    for (const x of r.replaced || []) next = M.noteReplaced(next, x.move, x) || next;
    for (const x of r.closed || []) next = M.noteReplaced(next, x.move, null, x, NOW + 2) || next;
    return { book: next, r };
  }
  /* The two desks of a team, the lower id first: the service names the second at random, so the lower may hold the older edition. */
  const lowHigh = (w) => w.desks.slice().sort((a, b) => (a.id < b.id ? -1 : 1));

  await leg("mv22 two desks the service named hand up the same move in one pass, the lower desk id holding revision 5 and the higher revision 6: the one draft is revision 6", async () => {
    const M = await moveLib();
    const w = await teamWith(2, "mv22"), root = path.join(SCRATCH, "mv22-root"), work = path.join(SCRATCH, "mv22-work");
    const [low, high] = lowHigh(w);
    await handUp(w, low, MOVE_A, { file: await oldEdition(5) });
    await handUp(w, high, MOVE_A, { file: await oldEdition(6) });
    const one = await takePass(w, M.noteMoves({}, [moveRow({ into: w.team.id })], NOW), root, work);
    const drafts = draftsOf(root);
    return one.r.taken.length === 1 && one.r.taken[0].desk === high.id && drafts.length === 1 && drafts[0].rev === 6 && one.book[MOVE_A].hand.rev === 6
      || (console.error("mv22 " + JSON.stringify({ taken: one.r.taken, drafts: drafts.map((d) => d.rev) })), false);
  });

  await leg("mv23 across two passes, revision 5 taken up first and revision 6 arriving later from the other desk: the draft, untouched, becomes revision 6 in its own folder; a later hand-up of a lower or the same revision changes nothing", async () => {
    const M = await moveLib();
    const w = await teamWith(2, "mv23"), root = path.join(SCRATCH, "mv23-root"), work = path.join(SCRATCH, "mv23-work");
    const [low, high] = lowHigh(w);
    await handUp(w, low, MOVE_A, { file: await oldEdition(5) });
    const one = await takePass(w, M.noteMoves({}, [moveRow({ into: w.team.id })], NOW), root, work);
    const dir = one.r.taken.length ? one.r.taken[0].dir : "";
    await handUp(w, high, MOVE_A, { file: await oldEdition(6) });
    const two = await takePass(w, one.book, root, work);
    const after6 = draftsOf(root);
    await handUp(w, high, MOVE_A, { file: await oldEdition(4) });
    await handUp(w, low, MOVE_A, { file: await oldEdition(6) });
    const three = await takePass(w, two.book, root, work);
    const after = draftsOf(root);
    const parts = {
      one: one.r.taken.length === 1 && one.r.taken[0].rev === 5,
      two: two.r.taken.length === 0 && two.r.replaced.length === 1 && two.r.replaced[0].dir === dir && after6.length === 1 && after6[0].dir === dir && after6[0].rev === 6
        && two.book[MOVE_A].hand.rev === 6 && two.book[MOVE_A].handUp === NOW + 1,
      three: three.r.replaced.length === 0 && three.r.taken.length === 0 && after.length === 1 && after[0].rev === 6 && !fs.existsSync(work),
    };
    return Object.values(parts).every(Boolean) || (console.error("mv23 " + JSON.stringify({ parts, one: one.r, two: two.r, three: three.r, after: after.map((d) => d.rev) })), false);
  });

  await leg("mv24 a draft taken up that was edited, or published from, is never replaced by a later hand-up of a higher revision: it stays as it is, the refusal is said, and the move is looked at no more", async () => {
    const M = await moveLib();
    const run = async (tag, change, kept) => {
      const w = await teamWith(2, tag), root = path.join(SCRATCH, tag + "-root"), work = path.join(SCRATCH, tag + "-work");
      const [low, high] = lowHigh(w);
      await handUp(w, low, MOVE_A, { file: await oldEdition(5) });
      const one = await takePass(w, M.noteMoves({}, [moveRow({ into: w.team.id })], NOW), root, work);
      change(one.r.taken[0].dir);
      await handUp(w, high, MOVE_A, { file: await oldEdition(6) });
      const two = await takePass(w, one.book, root, work);
      await handUp(w, high, MOVE_A, { file: await oldEdition(7) });
      const three = await takePass(w, two.book, root, work);
      const drafts = draftsOf(root);
      return { ok: two.r.replaced.length === 0 && two.r.closed.length === 1 && two.r.refused.length === 1 && two.book[MOVE_A].hand.closed === true
        && Object.keys(M.handsOpen(two.book, w.team.id)).length === 0 && three.r.replaced.length === 0 && drafts.length === 1 && drafts[0].rev === kept,
        two: two.r, drafts: drafts.map((d) => d.rev) };
    };
    const draftOf = (dir) => path.join(dir, fs.readdirSync(dir).filter((n) => /\.draft\.json$|^draft\.json$/.test(n))[0]);
    const edited = await run("mv24a", (dir) => { const at = draftOf(dir), d = JSON.parse(fs.readFileSync(at, "utf8"));
      d.cards[0].title.en = "Lantern shift, edited"; fs.writeFileSync(at, JSON.stringify(d, null, 1) + "\n"); }, 5);
    /* A publish from the draft: its own next revision and edition written into project.json. */
    const published = await run("mv24b", (dir) => { const at = path.join(dir, "project.json"), p = JSON.parse(fs.readFileSync(at, "utf8"));
      p.rev = 6; p.edition = "2026-12-01"; fs.writeFileSync(at, JSON.stringify(p, null, 1) + "\n"); }, 6);
    return edited.ok && published.ok || (console.error("mv24 " + JSON.stringify({ edited, published })), false);
  });

  await leg("mv26 a newer revision left out because the draft taken up was changed is said on the receiving team's row, in English and in Polish, and kept so its one act, Add as a separate catalog, opens the cover any catalog file lands by and lands it as a catalog of its own (a new id at revision 0, so neither publishes as the other's next): called newer while the catalog here has not gone out at that revision, and not called newer once it has; a line with its catalog kept stands past the week, one with none goes", async () => {
    const M = await moveLib(), { loadPage } = await import("./page-stand-in.mjs");
    const run = async (tag, change) => {
      const w = await teamWith(2, tag), root = path.join(SCRATCH, tag + "-root"), work = path.join(SCRATCH, tag + "-work");
      const [low, high] = lowHigh(w);
      await handUp(w, low, MOVE_A, { file: await oldEdition(5) });
      const one = await takePass(w, M.noteMoves({}, [moveRow({ into: w.team.id, name: "Quay team" })], NOW), root, work);
      change(one.r.taken[0].dir);
      await handUp(w, high, MOVE_A, { file: await oldEdition(6) });
      const two = await takePass(w, one.book, root, work);
      const c = two.r.closed[0] || {};
      let kept = null;
      try { kept = JSON.parse(fs.readFileSync(c.file, "utf8")); } catch { kept = null; }
      const plan = c.file ? await Studio.upgradePlan(root, c.file) : null;
      /* Landed as the cover lands it, then each one's next publish as the publisher plans it. */
      let copy = null;
      try {
        const landed = await Studio.upgradeLand(root, c.file, "");
        const draftOf = (d) => JSON.parse(fs.readFileSync(path.join(d, fs.readdirSync(d).filter((n) => /\.draft\.json$|^draft\.json$/.test(n))[0]), "utf8"));
        const mine = JSON.parse(fs.readFileSync(path.join(landed.dir, "project.json"), "utf8")), team = JSON.parse(fs.readFileSync(path.join(one.r.taken[0].dir, "project.json"), "utf8"));
        copy = { id: mine.id, rev: mine.rev, name: path.basename(landed.dir), text: fs.readFileSync(path.join(landed.dir, "project.json"), "utf8") + JSON.stringify(draftOf(landed.dir)),
          teamId: team.id, plans: [await Studio.publishPlan(landed.dir), await Studio.publishPlan(one.r.taken[0].dir)].map((x) => ({ id: x.id, next: x.next })) };
      } catch (e) { copy = { error: String(e && e.message || e) }; }
      return { c, kept, plan, copy, view: M.teamView(two.book, w.team.id, NOW + 3), late: M.teamView(two.book, w.team.id, NOW + 3 + 90 * DAY), team: w.team.id };
    };
    const edited = await run("mv26a", (dir) => { const at = path.join(dir, fs.readdirSync(dir).filter((n) => /\.draft\.json$|^draft\.json$/.test(n))[0]), d = JSON.parse(fs.readFileSync(at, "utf8"));
      d.cards[0].title.en = "Lantern shift, edited"; fs.writeFileSync(at, JSON.stringify(d, null, 1) + "\n"); });
    const published = await run("mv26b", (dir) => { const at = path.join(dir, "project.json"), p = JSON.parse(fs.readFileSync(at, "utf8"));
      p.rev = 6; p.edition = "2026-12-01"; fs.writeFileSync(at, JSON.stringify(p, null, 1) + "\n"); });
    const html = {}, pressed = {};
    for (const lang of ["en", "pl"]) for (const [k, r] of [["edited", edited], ["published", published]]) {
      const team = { id: r.team, connection: "relay", folder: "", relay: { rt: "0123456789abcdef0123456789abcdef", url: "https://etiuda.dev" }, sealed: true, led: true, leadPrint: "bbbb111122223333",
        name: "Quay team", catalogs: [], projects: [], teammates: [], count: 0, move: r.view };
      const asked = [];
      const P = loadPage({ uiLang: lang === "pl" ? "pl" : undefined, api: { teams: () => Promise.resolve({ teams: [team] }), projects: () => Promise.resolve({ root: "C:\\Projects", projects: [] }),
        moveCopy: (m) => { asked.push(m); return Promise.resolve({ file: r.c.file }); }, upgradePlan: (f) => Promise.resolve(Object.assign({}, r.plan, { file: f })) } });
      Object.assign(P.page.S, { screen: "projects", home: "team", projects: [], teams: [team], teamTab: 0, host: { tour: { offered: true } } });
      P.page.paintTeams();
      html[lang + k] = P.node("#main").innerHTML.replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\u00a0/g, " ");
      if (lang === "en" && P.page.ACTS["tp-move-copy"]) { await P.page.ACTS["tp-move-copy"]({ getAttribute: () => MOVE_A }); pressed[k] = { asked, cover: P.page.S.cover, file: P.page.S.up && P.page.S.up.file }; }
    }
    const has = (h, t) => !!h && h.indexOf(t) >= 0;
    const NEWER = "A newer revision came from a team member's computer after the catalog was changed here, so it was not taken in.";
    const SAME = "Revision 6 came from a team member's computer after revision 6 was published here, so it was not taken in.";
    const parts = {
      kept: edited.c.rev === 6 && edited.c.here === 5 && !!edited.kept && edited.kept.id === "quay-notes" && edited.kept.rev === 6 && published.c.here === 6 && !!published.kept,
      plan: !!edited.plan && edited.plan.id !== "quay-notes" && /^[0-9a-f-]{36}$/.test(edited.plan.id) && edited.plan.rev === 0 && edited.plan.problems.length === 0 && edited.plan.differs.length === 0,
      copy: [edited, published].every((r) => !!r.copy && !r.copy.error && r.copy.id !== "quay-notes" && r.copy.rev === 0 && r.copy.name === "Quay notes" && r.copy.text.indexOf("quay-notes") < 0
        && r.copy.teamId === "quay-notes" && r.copy.plans[0].id === r.copy.id && r.copy.plans[0].next === 1 && r.copy.plans[1].id === "quay-notes" && r.copy.plans[1].next > 1),
      view: !!edited.view && !!edited.view.ins[0].newer && edited.view.ins[0].newer.published === false && edited.view.ins[0].newer.copy === true
        && !!published.view && published.view.ins[0].newer.published === true
        && [edited, published].every((r) => !!r.late && r.late.ins.length === 1 && !!r.late.ins[0].newer && r.late.ins[0].newer.copy === true),
      en: has(html.enedited, NEWER) && /data-act="tp-move-copy" data-move="[0-9a-f]{32}"/.test(html.enedited) && has(html.enedited, "Add as a separate catalog")
        && has(html.enpublished, SAME) && !has(html.enpublished, "newer revision"),
      pl: has(html.pledited, "Z komputera członka zespołu przyszła nowsza wersja katalogu, ale katalog zmieniono już tutaj, więc jej nie przyjęto.")
        && has(html.pledited, "Dodaj jako osobny katalog")
        && has(html.plpublished, "Z komputera członka zespołu przyszła wersja 6, ale tutaj opublikowano już wersję 6, więc nie została przyjęta."),
      act: !!pressed.edited && pressed.edited.asked[0] === MOVE_A && pressed.edited.cover === "upgrade" && pressed.edited.file === edited.c.file,
    };
    return Object.values(parts).every(Boolean) || (console.error("mv26 " + JSON.stringify({ parts, c: [edited.c, published.c], copy: [edited.copy, published.copy], plan: edited.plan, view: edited.view, pressed })), false);
  });

  await leg("mv27 the newer revision's line goes once its kept copy is deleted or added as a separate catalog; with no copy it is closed and runs out in a week; a kept folder is let go only where its line was taken off, its team is no longer here or no such move is known, and one that is no move is left; the press reads Delete this copy with the bin where a copy is kept and Close with the cross where none is, English and Polish", async () => {
    const M = await moveLib(), { loadPage } = await import("./page-stand-in.mjs");
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").replace(/\r\n/g, "\n");
    const preload = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8").replace(/\r\n/g, "\n");
    const took = M.noteTakenUp(M.noteMoves({}, [moveRow({ into: T_NEW, name: "Quay team" })], NOW), MOVE_A, NOW + 1, { rev: 5, desk: "k-0", dir: "d", sums: { draft: "a", project: "b" } });
    const left = took ? M.noteReplaced(took, MOVE_A, null, { rev: 6, here: 5, file: "f" }, NOW + 2) : null;
    const gone = left ? M.noteNewerGone(left, MOVE_A) : null;
    const OTHER = "6c".repeat(16);
    const none = took ? M.noteReplaced(took, MOVE_A, null, { rev: 6, here: 5, file: "" }, NOW + 2) : null, LATE = NOW + 2 + M.LINE_MS + 1;
    const stale = (book, at, held) => JSON.stringify(M.keptStale(book, [MOVE_A, OTHER, "not-a-move"], at, held)), newerAt = (book, at) => { const v = M.teamView(book, T_NEW, at); return !!v && v.ins.some((x) => x.newer); };
    /* The page: the press asks the shell for the move, and the teams are read again. */
    const team = { id: T_NEW, connection: "relay", folder: "", relay: { rt: "0123456789abcdef0123456789abcdef", url: "https://etiuda.dev" }, sealed: true, led: true, leadPrint: "bbbb111122223333",
      name: "Quay team", catalogs: [], projects: [], teammates: [], count: 0, move: left ? M.teamView(left, T_NEW, NOW + 3) : null };
    const asked = [], reads = [];
    const P = loadPage({ api: { teams: () => { reads.push(1); return Promise.resolve({ teams: [Object.assign({}, team, { move: gone ? M.teamView(gone, T_NEW, NOW + 3) : null })] }); },
      projects: () => Promise.resolve({ root: "C:\\Projects", projects: [] }), moveDismiss: (m) => { asked.push(m); return Promise.resolve({ ok: true }); } } });
    Object.assign(P.page.S, { screen: "projects", home: "team", projects: [], teams: [team], teamTab: 0, host: { tour: { offered: true } } });
    P.page.paintTeams();
    const before = P.node("#main").innerHTML, readsBefore = reads.length;
    /* The press as drawn, its icon and its words, with a copy kept and with none. */
    const press = (book, lang) => {
      const p = loadPage({ uiLang: lang === "pl" ? "pl" : undefined, api: {} });
      Object.assign(p.page.S, { screen: "projects", home: "team", projects: [], teams: [Object.assign({}, team, { move: M.teamView(book, T_NEW, NOW + 3) })], teamTab: 0, host: { tour: { offered: true } } });
      p.page.paintTeams();
      const b = (p.node("#main").innerHTML.match(/<button [^>]*data-act="tp-move-dismiss"[^>]*>[\s\S]*?<\/button>/) || [""])[0];
      return b.replace(/^<button [^>]*>/, "").replace(/<\/button>$/, "") === p.page.__get("I")(book === left ? "delete" : "close") + { en: ["Delete this copy", "Close"], pl: ["Usuń tę kopię", "Zamknij"] }[lang][book === left ? 0 : 1];
    };
    if (P.page.ACTS["tp-move-dismiss"]) await P.page.ACTS["tp-move-dismiss"]({ getAttribute: () => MOVE_A });
    const parts = {
      gone: !!gone && !gone[MOVE_A].hand.newer && gone[MOVE_A].hand.closed === true && M.noteNewerGone(gone, MOVE_A) === null && (() => { const v = M.teamView(gone, T_NEW, NOW + 3); return !v || !v.ins.some((x) => x.newer); })(),
      stale: stale(left, NOW + 3) === JSON.stringify([OTHER]) && stale(gone, NOW + 3) === JSON.stringify([MOVE_A, OTHER])
        && stale(left, LATE) === JSON.stringify([OTHER]) && stale(left, NOW + 365 * DAY, new Set([T_NEW])) === JSON.stringify([OTHER]) && stale(none, LATE) === JSON.stringify([MOVE_A, OTHER]),
      teamGone: stale(left, NOW + 3, new Set([T_OLD])) === JSON.stringify([MOVE_A, OTHER]),
      line: newerAt(left, LATE) && newerAt(left, NOW + 365 * DAY) && newerAt(none, NOW + 3) && !newerAt(none, LATE),
      words: ["en", "pl"].every((l) => press(left, l) && press(none, l)),
      page: /data-act="tp-move-dismiss" data-move="[0-9a-f]{32}"/.test(before) && before.indexOf("Dismiss") < 0 && asked[0] === MOVE_A && reads.length > readsBefore
        && Array.isArray(P.page.S.teams) && !(P.page.S.teams[0].move && P.page.S.teams[0].move.ins.some((x) => x.newer)),
      shell: /answer\("studio:move-dismiss"[\s\S]{0,300}await moveNewerGone\(/.test(shell) && /moveDismiss: \(move\) => ipcRenderer\.invoke\("studio:move-dismiss", move\)/.test(preload)
        && /const landed = await thread\.call\("upgradeLand"[\s\S]{0,500}await moveNewerGone\(move\); await moveKeptDrop\(move\);/.test(shell)
        && (shell.match(/moveKeptDrop\(/g) || []).length === 3 && /try \{ await moveKeptPrune\(\); \}/.test(shell)
        && /of M\.keptStale\(book, names, Date\.now\(\), held\)\) await moveKeptLetGo\(book, move\);/.test(shell),
    };
    return Object.values(parts).every(Boolean) || (console.error("mv27 " + JSON.stringify({ parts, asked, reads: reads.length })), false);
  });

  await leg("mv25 a hand-up taken up is told to the licence service once (move/taken), so it names no further desk: the request's bytes and signature are the service's own (its request vector), with exactly its four fields; a move told is not told again, a book read again keeps what was taken and told, and something that is no order id sends nothing", async () => {
    const M = await moveLib();
    const V = JSON.parse(fs.readFileSync(path.join(ROOT, "service", "licence", "request-vector.json"), "utf8"));
    const e = (V.entries || []).find((x) => x.route === "move/taken"), calls = [];
    const [, order, lead, t] = e ? e.text.split("\n") : [];
    const PKCS8 = Buffer.from("302e020100300506032b657004220420", "hex");
    const open = { public: FX.lead.pub, privateKey: crypto.createPrivateKey({ key: Buffer.concat([PKCS8, Buffer.from(FX.lead.seed, "hex")]), format: "der", type: "pkcs8" }) };
    const ask = async (route, bytes) => { calls.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: 200, bytes: Buffer.from(JSON.stringify({ ok: true })) }; };
    const said = typeof C.moveTaken === "function" ? await C.moveTaken(ask, open, order, Number(t)) : null;
    const body = calls[0] && calls[0].body, before = calls.length;
    const bad = typeof C.moveTaken === "function" ? await C.moveTaken(ask, open, "x", Number(t)) : null;
    const Q = await import("../service/licence/requests.mjs");
    const book = M.noteTakenUp(M.noteMoves({}, [moveRow({ into: T_NEW })], NOW), MOVE_A, NOW + 1, { rev: 5, desk: "k-0", dir: "d", sums: { draft: "a", project: "b" } });
    const due = book ? M.tellsDue(book) : [], told = book ? M.noteTold(book, MOVE_A) : null;
    const reread = told ? M.noteMoves(told, [moveRow({ into: T_NEW, taken: 2 })], NOW + 2) : null;
    const parts = {
      route: !!body && calls[0].route === "move/taken" && Object.keys(body).sort().join() === "lead,order,sig,t" && body.order === order && body.lead === lead && body.t === Number(t) && lead === FX.lead.pub,
      bytes: !!body && !!e && body.sig === e.sig && !!said && said.ok === true,
      same: !!e && typeof Q.moveTakenBytes === "function" && Buffer.from(Q.moveTakenBytes({ order, lead, t: Number(t) })).toString("utf8") === e.text,
      due: JSON.stringify(due) === JSON.stringify([MOVE_A]) && !!told && M.tellsDue(told).length === 0 && M.noteTold(told, MOVE_A) === null,
      kept: !!reread && reread[MOVE_A].handTold === true && reread[MOVE_A].hand.rev === 5 && reread[MOVE_A].taken === 2,
      nothing: !!bad && bad.ok === false && calls.length === before,
    };
    return Object.values(parts).every(Boolean) || (console.error("mv25 " + JSON.stringify({ parts, body })), false);
  });

  await leg("mv28 a move the lead's list no longer names, its leader's seat gone so the list is refused, is asked of the service: newest first and a few at a read, never one the list names, one held as ended or settled, or one ordered too long ago; an order named as ended takes the leader's line away and says where the team stands, one still waiting is left, and one neither is settled with its line standing", async () => {
    const M = await moveLib(), at0 = FX.rows.outNameless.at, now = at0 + DAY, T = FX.teams.old;
    const out = M.noteMoves({}, [FX.rows.outNameless], now);
    const mk = (n, d) => Object.assign({}, FX.rows.outNameless, { move: n.repeat(16), at: at0 - d * DAY });
    const many = M.noteMoves(out, ["a1", "a2", "a3", "a4", "a5"].map((n, i) => mk(n, i + 1)), now);
    const old = M.noteMoves(out, [mk("a6", 200)], now);
    const asked = M.asksDue(many, [], [], now), named = M.asksDue(out, [FX.rows.outNameless], [], now), endedNamed = M.asksDue(out, [], [FX.ended.back], now);
    /* Put back to no team leader, the former leader not leading: the line goes and the row says so. */
    const backNone = Object.assign({}, FX.ended.back, { leads: false, old: "" });
    const ended = M.afterStates(out, [{ move: FX.rows.outNameless.move, ended: backNone }], now + 1);
    const waits = M.afterStates(out, [{ move: FX.rows.outNameless.move, waits: true }], now + 1);
    const neither = M.afterStates(out, [{ move: FX.rows.outNameless.move }], now + 1);
    const elsewhere = M.afterStates(out, [{ move: FX.rows.outNameless.move, ended: Object.assign({}, backNone, { move: "a1".repeat(16) }) }], now + 1);
    const made = "t-" + "c4".repeat(8), inBook = { ["d7".repeat(16)]: Object.assign({}, FX.rows.inNamed, { move: "d7".repeat(16), into: null, made, at: at0, seen: now }) };
    const inEnded = M.afterStates(inBook, [{ move: "d7".repeat(16), ended: Object.assign({}, backNone, { move: "d7".repeat(16) }) }], now + 1);
    const parts = {
      asked: JSON.stringify(asked) === JSON.stringify([FX.rows.outNameless.move, "a1".repeat(16), "a2".repeat(16), "a3".repeat(16)]) && M.ASK_MAX === 4,
      named: named.length === 0 && endedNamed.length === 0 && JSON.stringify(M.asksDue(old, [], [], now)) === JSON.stringify([FX.rows.outNameless.move]),
      ended: !!ended.book && ended.book[FX.rows.outNameless.move].kind === "ended" && ended.drop.length === 0
        && JSON.stringify(M.teamView(ended.book, T, now + 1)) === JSON.stringify({ gone: null, ins: [], ended: { kind: "withdrawn", old: null } })
        && M.asksDue(ended.book, [], [], now + 1).length === 0,
      waits: waits.book === null && JSON.stringify(M.asksDue(out, [], [], now + 1)) === JSON.stringify([FX.rows.outNameless.move]),
      neither: !!neither.book && neither.book[FX.rows.outNameless.move].settled === true && M.asksDue(neither.book, [], [], now + 1).length === 0
        && !!M.teamView(neither.book, T, now + 1) && !!M.teamView(neither.book, T, now + 1).gone && M.afterStates(neither.book, [{ move: FX.rows.outNameless.move }], now + 2).book === null,
      elsewhere: !!elsewhere.book && elsewhere.book[FX.rows.outNameless.move].kind === "out",
      made: !!inEnded.book && !("d7".repeat(16) in inEnded.book && inEnded.book["d7".repeat(16)].kind === "in") && JSON.stringify(inEnded.drop) === JSON.stringify([made]),
    };
    return Object.values(parts).every(Boolean) || (console.error("mv28 " + JSON.stringify({ parts, asked, ended: ended.book, neither: neither.book })), false);
  });

  await leg("mv29 the shell asks after every read of the lead's list the service answered, ok or refused, each move the list did not name (move/state): the request's bytes and signature are the service's own (its request vector), with exactly its four fields; the answer is kept as ended only for the order asked, as waiting, or as neither; something that is no order id sends nothing", async () => {
    const V = JSON.parse(fs.readFileSync(path.join(ROOT, "service", "licence", "request-vector.json"), "utf8"));
    const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").replace(/\r\n/g, "\n");
    const e = (V.entries || []).find((x) => x.route === "move/state"), calls = [];
    const [, order, lead, t] = e ? e.text.split("\n") : [];
    const PKCS8 = Buffer.from("302e020100300506032b657004220420", "hex");
    const open = { public: FX.lead.pub, privateKey: crypto.createPrivateKey({ key: Buffer.concat([PKCS8, Buffer.from(FX.lead.seed, "hex")]), format: "der", type: "pkcs8" }) };
    let reply = { ok: true };
    const ask = async (route, bytes) => { calls.push({ route, body: JSON.parse(Buffer.from(bytes).toString("utf8")) }); return { status: 200, bytes: Buffer.from(JSON.stringify(reply)) }; };
    const state = (r) => { reply = r; return typeof C.moveState === "function" ? C.moveState(ask, open, order, Number(t)) : null; };
    const neither = await state({ ok: true }), body = calls[0] && calls[0].body;
    const ended = await state({ ok: true, ended: Object.assign({}, FX.ended.back, { move: order }) });
    const other = await state({ ok: true, ended: Object.assign({}, FX.ended.back, { move: "a1".repeat(16) }) });
    const waits = await state({ ok: true, waits: true }), before = calls.length;
    const bad = typeof C.moveState === "function" ? await C.moveState(ask, open, "x", Number(t)) : null;
    const Q = await import("../service/licence/requests.mjs");
    const parts = {
      route: !!body && calls[0].route === "move/state" && Object.keys(body).sort().join() === "lead,order,sig,t" && body.order === order && body.lead === lead && body.t === Number(t) && lead === FX.lead.pub,
      bytes: !!body && !!e && body.sig === e.sig,
      same: !!e && typeof Q.moveStateBytes === "function" && Buffer.from(Q.moveStateBytes({ order, lead, t: Number(t) })).toString("utf8") === e.text,
      answers: JSON.stringify(neither) === JSON.stringify({ ok: true }) && !!ended && ended.ended && ended.ended.move === order && ended.ended.how === "back"
        && JSON.stringify(other) === JSON.stringify({ ok: true }) && JSON.stringify(waits) === JSON.stringify({ ok: true, waits: true }),
      nothing: !!bad && bad.ok === false && calls.length === before,
      read: /if \(a && a\.ok === true\) await moveKept\(a, at\);\n[^\n]*\n\s*if \(a && \(a\.ok === true \|\| \(a\.reason !== "unreached"[^\n]*\)\)\) await moveAsk\(open, a\);/.test(shell),
      asks: /async function moveAsk\(open, a\) \{[\s\S]{0,300}M\.asksDue\(M\.readBook\(at\), ok && Array\.isArray\(a\.moves\) \? a\.moves : \[\], ok && Array\.isArray\(a\.movesEnded\) \? a\.movesEnded : \[\]/.test(shell)
        && /C\.moveState\(wire\.licenceRequest, open, move, Date\.now\(\)\)/.test(shell) && /const next = M\.afterStates\(M\.readBook\(at\), answers, Date\.now\(\)\);[^\n]*\n\s*if \(next\.book\) await moveBookKept\(at, next\);/.test(shell),
    };
    return Object.values(parts).every(Boolean) || (console.error("mv29 " + JSON.stringify({ parts, body, ended, other })), false);
  });

  /* ---- planted faults, each in a scratch copy ------------------------------------------------------------------------ */
  if (!ONLY) {
    copyPlants({ root: ROOT, self: SELF, label: "desk-seats", onlyVar: "DESK_SEATS_ONLY", check: (ok, line) => check(ok, line), skip, plants: [
      { mark: "team-write-again", leg: "ds25", rel: "src/studio.mjs", line: "  catch (e) { throw e; }" },
      { mark: "a1-format", leg: "ds2", rel: "src/desk-seat.mjs", line: "  if (!plain(doc) || !plain(doc.certificate)) return { ok: false, why: \"shape\" };" },
      { mark: "a1-via", leg: "ds2", rel: "src/desk-seat.mjs", line: "  if (c.sig.keyId !== c.via.key.id) return { ok: false, why: \"delegation\" };" },
      { mark: "a1-until", leg: "ds2", rel: "src/desk-seat.mjs", line: "  void x.now;" },
      { mark: "a1-day-range", leg: "ds17", rel: "src/desk-seat.mjs", line: "  ;" },
      { mark: "a1-day-finite", leg: "ds17", rel: "src/desk-seat.mjs", line: "const utcDay = (ms) => new Date(ms).toISOString().slice(0, 10);" },
      { mark: "a1-desk-only-bytes", leg: "ds2d", rel: "src/desk-seat.mjs", line: "    .concat([])" },
      { mark: "a1-desk-only-field", leg: "ds2d", rel: "src/desk-seat.mjs", line: "  const marksOk = MARK_FIELDS.every((k) => !has(k) || c[k] === true || k === \"deskOnly\")" },
      /* The lead seat's mark: its line in the bytes, and checkOwnSeat alone taking the field. */
      { mark: "a1-lead-bytes", leg: "ds2f", rel: "src/desk-seat.mjs", line: "    .concat([])" },
      { mark: "own-seat-lead-field", leg: "ds2f", rel: "src/desk-seat.mjs", line: "    && !has(\"lead\");" },
      /* A further field: signed in the tail, ignored by the check, and a `must` naming a field this build does not understand refused. */
      { mark: "more-bytes", leg: "ds2g", rel: "src/desk-seat.mjs", line: "    ;" },
      { mark: "more-ignored", leg: "ds2g", rel: "src/desk-seat.mjs", line: "  const moreOk = more.length === 0;" },
      { mark: "must-understood", leg: "ds2g", rel: "src/desk-seat.mjs", line: "  void must;" },
      /* The service signs a further field in the same tail. */
      { mark: "seat-cert-more", leg: "ds2h", rel: "service/licence/requests.mjs", line: "  );" },
      /* A certificate past the size is shape before any field is read, never a throw. */
      { mark: "cert-size", leg: "ds2h", rel: "src/desk-seat.mjs", line: "  void certWithin;" },
      { mark: "a1-freed", leg: "ds3", rel: "src/desk-seat.mjs", line: "      if (false) e.state = \"freed\";" },
      /* Board 1017: the book and checkSeat's answer keep no person's code. */
      { mark: "cr-seat-no-code", leg: "ds23", rel: "src/desk-seat.mjs", line: "  return { ok: true, person: c.person, code: c.code, issued: c.issued, until: c.until };" },
      { mark: "cr-book-seated", leg: "ds23", rel: "src/desk-seat.mjs", line: "      else { Object.assign(e, { state: \"seated\", seat: got.person, code: got.code, until: got.until, last: got.person }); delete e.freed; }" },
      { mark: "cr-book-read", leg: "ds23", rel: "shell/main.js", line: "      void kept;" },
      { mark: "a3-person", leg: "ds9", rel: "src/studio.mjs", line: "      return c.ok === true;" },
      { mark: "nd20-admitted", leg: "ds10", rel: "src/studio.mjs", line: "    void admittedPeople;" },
      { mark: "a3-freed", leg: "ds11", rel: "src/studio.mjs", line: "    const stands = (got) => got && got.ok === true;" },
      { mark: "watch-freed-key", leg: "ds24", rel: "src/studio.mjs", line: "    const keyStands = (got) => stands(got);" },
      { mark: "watch-freed-ask", leg: "ds24", rel: "src/studio.mjs", line: "      void deskKey;" },
      { mark: "a4-relay-known", leg: "ds13", rel: "src/join.mjs", line: "    if (false) {" },
      { mark: "own-known", leg: "ds34", rel: "src/studio.mjs", line: "    if (typeof opts.self === \"string\" && opts.self) persons.has = () => true;" },
      { mark: "a4-removed", leg: "ds14", rel: "src/studio.mjs", line: "    void people.removed;" },
      /* A computer taken off the team that asks again. */
      /* What two removals keep of each other, and what a stop, a knock and an order leave in the record. */
      { mark: "off-one-person", leg: "ds36", rel: "src/team-store.mjs", line: "      void one;" },
      { mark: "lb-files-alone", leg: "ds37", rel: "src/lead-book.mjs", line: "  while (gone.length > MAX_REMOVED_FILES) gone.shift();" },
      { mark: "let-go-record", leg: "ds38", rel: "shell/main.js", line: "      void [files, stays];" },
      { mark: "elsewhere-roster", leg: "ds41", rel: "shell/main.js", line: "  await removalsLetGo(team, left.map((w) => w.desk), [], true);" },
      { mark: "elsewhere-settled", leg: "ds41", rel: "shell/main.js", line: "  if (!t) return false;" },
      { mark: "book-holds-who", leg: "ds38", rel: "shell/main.js", line: "    && !!K);" },
      { mark: "let-go-shared", leg: "ds38", rel: "shell/main.js", line: "    if (noted.length) await publishLead(teamId, t.folder);" },
      { mark: "knock-named", leg: "ds39", rel: "src/studio.mjs", line: "      void leftUnnamed;" },
      { mark: "knock-left", leg: "ds42", rel: "src/studio.mjs", line: "  return false && left;" },
      { mark: "knock-shown", leg: "ds42", rel: "src/desk-seat.mjs", line: "  const toDrop = (r) => (Array.isArray(r.dropDoors) ? r.dropDoors : []);" },
      { mark: "knock-knew", leg: "ds39", rel: "src/desk-seat.mjs", line: "  void second;" },
      { mark: "knock-stays", leg: "ds39", rel: "shell/main.js", line: "  const due = knocks.filter((k) => off[k.desk]); void on;" },
      { mark: "order-record", leg: "ds40", rel: "shell/main.js", line: "      void when;" },
      { mark: "invite-after-owed", leg: "ds40", rel: "shell/main.js", line: "  void withdrawOwed;" },
      { mark: "off-person", leg: "ds32", rel: "src/studio.mjs", line: "      const held = off[desk] ? [off[desk]] : [];" },
      { mark: "back-since", leg: "ds29", rel: "src/studio.mjs", line: "      if (named.has(p)) return true;" },
      { mark: "back-named", leg: "ds27", rel: "src/studio.mjs", line: "      void back;" },
      { mark: "own-back", leg: "ds35", rel: "src/studio.mjs", line: "      const own = c.person === opts.self;" },
      { mark: "back-asked", leg: "ds28", rel: "src/studio.mjs", line: "      void seat;" },
      { mark: "old-request-left", leg: "ds27", rel: "src/studio.mjs", line: "  const dropDoors = r.refused || []; void letIn;" },
      { mark: "refused-not-waiting", leg: "ds27", rel: "src/studio.mjs", line: "    requests: listJoins(folder, held.team) }); void over;" },
      { mark: "ad-asked-again", leg: "ds27", rel: "src/team-store.mjs", line: "  void r;" },
      { mark: "jd-added", leg: "ds20", rel: "src/desk-seat.mjs", line: "    && row.team === teamId && row.seated === true;" },
      { mark: "jd-team", leg: "ds20", rel: "src/desk-seat.mjs", line: "    && row.added !== false && row.seated === true;" },
      { mark: "jd-seated", leg: "ds20", rel: "src/desk-seat.mjs", line: "    && row.added !== false && row.team === teamId;" },
      { mark: "jd-drop", leg: "ds21", rel: "src/desk-seat.mjs", line: "    void e;" },
      { mark: "jd-removed", leg: "ds21", rel: "src/desk-seat.mjs", line: "    void was;" },
      { mark: "jd-no-team", leg: "ds21", rel: "src/desk-seat.mjs", line: "  const names = true;" },
      { mark: "jd-unsure", leg: "ds21", rel: "src/desk-seat.mjs", line: "      void e;" },
      { mark: "jd-second", leg: "ds22", rel: "src/desk-seat.mjs", line: "  const second = (await o.admit(o.people())) || {}; void bare;" },
      { mark: "jd-without", leg: "ds22", rel: "src/desk-seat.mjs", line: "      m[p] = e;" },
      { mark: "jd-wait", leg: "ds22", rel: "src/desk-seat.mjs", line: "  if (!got) { await o.drop(refused); return { passes: 1, read: \"wait\", dropped: refused }; }" },
      { mark: "jd-drop-after", leg: "ds22", rel: "src/desk-seat.mjs", line: "  void still;" },
      { mark: "jd-shell-look", leg: "ds22", rel: "shell/main.js", line: "            await (async (o) => { await o.admit(o.people()); })({ lookAt: Date.now(), people: readTeamPeople, admit: admitOnce," },
      { mark: "jd-shell-confirm", leg: "ds22", rel: "shell/main.js", line: "  void joinList;" },
      { mark: "jd-shell-here", leg: "ds22", rel: "shell/main.js", line: "  return Object.values(people).some((m) => m && typeof m === \"object\" && m[person] && typeof m[person].code === \"string\");" },
      { mark: "s3-seat-stamp", leg: "ds19", rel: "src/team-watch.mjs", line: "    id + \":seat=\"," },
      /* The move of a team's members: what it reads, whom it lets in, the hand-up it takes up, the lines it shows. */
      { mark: "mv-client-moves", leg: "mv1", rel: "src/licence-client.mjs", line: "  const moves = [];" },
      { mark: "mv-admit", leg: "mv2", rel: "src/move.mjs", line: "      void p;" },
      { mark: "mv-removed", leg: "mv2", rel: "src/move.mjs", line: "      void was;" },
      { mark: "mv-land", leg: "mv3", rel: "src/studio.mjs", line: "      const landed = { dir: \"\" };" },
      { mark: "mv-one-desk", leg: "mv3", rel: "src/move.mjs", line: "    found.set(move + \":\" + desk, { move, desk, catalog: doc.file });" },
      { mark: "mv-handup-once", leg: "mv3", rel: "src/move.mjs", line: "  if (!m) return null;" },
      { mark: "mv-handup-marked", leg: "mv23", rel: "src/move.mjs", line: "  return Object.assign({}, book);" },
      { mark: "mv-handup-rev", leg: "mv22", rel: "src/move.mjs", line: "    if (had) continue;" },
      { mark: "mv-hands-open", leg: "mv23", rel: "src/move.mjs", line: "    if (false) {" },
      { mark: "mv-tell-due", leg: "mv25", rel: "src/move.mjs", line: "    && false).map(([id]) => id);" },
      { mark: "mv-replace-higher", leg: "mv23", rel: "src/studio.mjs", line: "    if (false) continue;" },
      { mark: "mv-replace-untouched", leg: "mv24", rel: "src/studio.mjs", line: "    if (false) {" },
      { mark: "mv-reland", leg: "mv23", rel: "src/studio.mjs", line: "        const dir = String(was.dir);" },
      { mark: "mv-ask-named", leg: "mv28", rel: "src/move.mjs", line: "    .filter(([id, m]) => MOVE_RE.test(id) && plain(m) && (m.kind === \"in\" || m.kind === \"out\") && m.settled !== true" },
      { mark: "mv-ask-age", leg: "mv28", rel: "src/move.mjs", line: "      && now === now)" },
      { mark: "mv-ask-max", leg: "mv28", rel: "src/move.mjs", line: "    .sort((a, b) => count(b[1].at) - count(a[1].at)).map(([id]) => id);" },
      { mark: "mv-state-ended", leg: "mv28", rel: "src/move.mjs", line: "    void endInto;" },
      { mark: "mv-state-settled", leg: "mv28", rel: "src/move.mjs", line: "    void 0;" },
      { mark: "mv-client-move-state", leg: "mv29", rel: "src/licence-client.mjs", line: "  const a = await call(ask, \"move/state\", { order: String(order), lead, t, sig: \"00\".repeat(64) });" },
      { mark: "mv-client-state-ended", leg: "mv29", rel: "src/licence-client.mjs", line: "  const ended = parseEnded([a.ended])[0];" },
      { mark: "mv-shell-ask-read", leg: "mv29", rel: "shell/main.js", line: "  void moveAsk;" },
      { mark: "mv-shell-states", leg: "mv29", rel: "shell/main.js", line: "  const next = { book: null, drop: [] };" },
      { mark: "mv-client-move-taken", leg: "mv25", rel: "src/licence-client.mjs", line: "  return call(ask, \"move/taken\", { order: String(order), lead, t, sig: \"00\".repeat(64) });" },
      { mark: "mv-shell-replace", leg: "mv8", rel: "shell/main.js", line: "    void M;" },
      { mark: "mv-shell-tell", leg: "mv8", rel: "shell/main.js", line: "    answer = null;" },
      { mark: "mv-shell-closed", leg: "mv8", rel: "shell/main.js", line: "    void now;" },
      { mark: "mv-shell-copy", leg: "mv8", rel: "shell/main.js", line: "  return { file: null };" },
      { mark: "mv-keep-newer", leg: "mv26", rel: "src/studio.mjs", line: "    void at;" },
      { mark: "mv-view-newer", leg: "mv26", rel: "src/move.mjs", line: "    const newer = null;" },
      { mark: "mv-line-newer", leg: "mv26", rel: "ui/team-page.js", line: "    return '<p class=\"lede\" data-move-newer>' + esc(said);" },
      { mark: "mv-line-published", leg: "mv26", rel: "ui/team-page.js", line: "    const said = false" },
      { mark: "mv-copy-act", leg: "mv26", rel: "ui/team-page.js", line: "      void r;" },
      { mark: "mv-copy-new-id", leg: "mv26", rel: "src/studio.mjs", line: "    if (false)" },
      { mark: "mv-newer-gone", leg: "mv27", rel: "src/move.mjs", line: "  return Object.assign({}, book);" },
      { mark: "mv-kept-stale", leg: "mv27", rel: "src/move.mjs", line: "    return !(n && now - count(n.at) <= LINE_MS);" },
      { mark: "mv-newer-stands", leg: "mv27", rel: "src/move.mjs", line: "const newerOf = (m, now) => (plain(m) && plain(m.hand) && plain(m.hand.newer) && now - count(m.hand.newer.at) <= LINE_MS ? m.hand.newer : null);" },
      { mark: "mv-shell-prune", leg: "mv27", rel: "shell/main.js", line: "  void names;" },
      { mark: "mv-shell-dismiss", leg: "mv27", rel: "shell/main.js", line: "  void id;" },
      { mark: "mv-shell-landed", leg: "mv27", rel: "shell/main.js", line: "  void at;" },
      { mark: "mv-line-dismiss", leg: "mv27", rel: "ui/team-page.js", line: "      + \"</p>\";" },
      { mark: "mv-dismiss-act", leg: "mv27", rel: "ui/team-page.js", line: "      paint();" },
      { mark: "mv-once", leg: "mv4", rel: "src/move.mjs", line: "      taken: Math.min(total, Math.max(count(r.taken), was ? count(was.taken) : 0)), at: count(r.at), seen: now," },
      { mark: "mv-gone", leg: "mv4", rel: "src/move.mjs", line: "    void m;" },
      { mark: "mv-roster", leg: "mv5", rel: "src/move.mjs", line: "    if (!key) { no(\"a hand-up from a desk that is not on the roster\"); }" },
      { mark: "mv-signed", leg: "mv5", rel: "src/move.mjs", line: "    if (!plain(doc) || doc.kind !== R.BRANCH_LEAD_INNER) { no(\"a hand-up not signed by this desk's roster key\"); continue; }" },
      { mark: "mv-awaited", leg: "mv5", rel: "src/move.mjs", line: "    void move;" },
      { mark: "mv-line-gone", leg: "mv4", rel: "ui/team-page.js", line: "    const gone = false ? line(\"gone\", typed ? \"x\"" },
      { mark: "mv-line-moving", leg: "mv7", rel: "ui/team-page.js", line: "      return \"\"" },
      { mark: "mv-line-coming", leg: "mv7", rel: "ui/team-page.js", line: "        + (m.catalog === \"none\" ? \"\"" },
      { mark: "mv-handup-stamp", leg: "mv8", rel: "src/team-watch.mjs", line: "    id + \":handup=-\"," },
      { mark: "mv-shell-book", leg: "mv8", rel: "shell/main.js", line: "  const next = null;" },
      { mark: "mv-shell-people", leg: "mv8", rel: "shell/main.js", line: "    const got = null;" },
      { mark: "mv-shell-list", leg: "mv8", rel: "shell/main.js", line: "  void a;" },
      { mark: "mv-shell-people-list", leg: "mv8", rel: "shell/main.js", line: "  void a;" },
      { mark: "mv-shell-read", leg: "mv8", rel: "shell/main.js", line: "  try { await moveRead(); } catch (err) { process.stderr.write(\"studio  the moves of team members could not be read: \" + String(err && err.message || err) + \"\\n\"); }" },
      { mark: "mv-shell-make", leg: "mv8", rel: "shell/main.js", line: "      const r = null;" },
      { mark: "mv-shell-take", leg: "mv8", rel: "shell/main.js", line: "  for (const x of (r && Array.isArray(r.taken) ? r.taken : [])) void x;" },
      { mark: "mv-shell-take-call", leg: "mv8", rel: "shell/main.js", line: "      void secret;" },
      { mark: "mv-shell-view", leg: "mv8", rel: "shell/main.js", line: "    for (const t of read.teams) void t;" },
      { mark: "mv-clear", leg: "mv8", rel: "shell/main.js", line: "  \"team-people.json\", \"typed-addresses.json\", \"catalog-landed.json\", \"account-picture.json\"];" },
      { mark: "mv-client-named-team", leg: "mv9", rel: "src/licence-client.mjs", line: "  void json;" },
      { mark: "mv-client-move-team", leg: "mv9", rel: "src/licence-client.mjs", line: "  return call(ask, \"move/team\", { order: String(order), team: String(team), lead, t, sig: \"00\".repeat(64) });" },
      { mark: "mv-named-ok", leg: "mv10", rel: "src/move.mjs", line: "  if (a.ok === true) return { book: null, drop: null };" },
      { mark: "mv-named-adopt", leg: "mv10", rel: "src/move.mjs", line: "  if (a.reason === \"named\" && TEAM_RE.test(String(a.team))) return take(made, null);" },
      { mark: "mv-whole", leg: "mv7", rel: "src/move.mjs", line: "    const came = Number.isFinite(m.handUp) ? (now - m.handUp <= LINE_MS ? \"came\" : \"\") : \"coming\";" },
      { mark: "mv-line-gone-nameless", leg: "mv4", rel: "ui/team-page.js", line: "      : \"\";" },
      { mark: "mv-shell-name", leg: "mv8", rel: "shell/main.js", line: "      const answer = { ok: false };" },
      { mark: "mv-shell-drop", leg: "mv8", rel: "shell/main.js", line: "      if (got.drop) void got;" },
      { mark: "mv-client-whole", leg: "mv1", rel: "src/licence-client.mjs", line: "    persons: (Array.isArray(x.persons) ? x.persons : []).filter((p) => PERSON_RE.test(String(p))).slice(0, 5000) }));" },
      { mark: "mv-whole-absent", leg: "mv11", rel: "src/move.mjs", line: "    const came = m.whole === false ? \"\" : Number.isFinite(m.handUp) ? (now - m.handUp <= LINE_MS ? \"came\" : \"\") : \"coming\";" },
      { mark: "mv-name-bound", leg: "mv12", rel: "src/move.mjs", line: "    void tries;" },
      { mark: "mv-name-wait", leg: "mv12", rel: "src/move.mjs", line: "    const next = Object.assign({}, m, { tries, retry: now });" },
      { mark: "mv-name-kept", leg: "mv12", rel: "src/move.mjs", line: "    void was;" },
      { mark: "mv-name-due", leg: "mv12", rel: "src/move.mjs", line: "function namingDue(m, now) { return !!m && m.kind === \"in\" && !m.into; }" },
      { mark: "mv-name-unreached", leg: "mv12", rel: "src/move.mjs", line: "  if (a.ok === false) {" },
      { mark: "mv-name-line", leg: "mv12", rel: "src/move.mjs", line: "    void m;" },
      { mark: "mv-line-stuck", leg: "mv12", rel: "ui/team-page.js", line: "      if (false) return line(\"stuck\", \"\");" },
      { mark: "mv-shell-due", leg: "mv8", rel: "shell/main.js", line: "    if (!m || m.kind !== \"in\" || m.into) continue;" },
      { mark: "mv-stuck-daily", leg: "mv12", rel: "src/move.mjs", line: "    const next = Object.assign({}, m, { tries, retry: now + NAME_WAIT_MS * 2 ** (tries - 1) });" },
      { mark: "mv-stuck-clear-success", leg: "mv13", rel: "src/move.mjs", line: "    const rest = m;" },
      { mark: "mv-stuck-clear-list", leg: "mv13", rel: "src/move.mjs", line: "    const same = true;" },
      { mark: "mv-stuck-clear-start", leg: "mv13", rel: "src/move.mjs", line: "    void rest;" },
      { mark: "mv-shell-start", leg: "mv8", rel: "shell/main.js", line: "  moveStuckCleared = true;" },
      /* An order nobody took that ended without effect: the list's ended orders, the book that drops what the service no longer has, the lines. */
      { mark: "mv-client-ended", leg: "mv14", rel: "src/licence-client.mjs", line: "    name: \"\", at: 0 }));" },
      { mark: "mv-unlisted", leg: "mv15", rel: "src/move.mjs", line: "    void m;" },
      { mark: "mv-unlisted-full", leg: "mv15", rel: "src/move.mjs", line: "  for (const [id, m] of Object.entries(out)) {" },
      { mark: "mv-drop-made", leg: "mv15", rel: "src/move.mjs", line: "    void m;" },
      { mark: "mv-ended-drop", leg: "mv15", rel: "src/move.mjs", line: "    void m;" },
      { mark: "mv-ended-out", leg: "mv16", rel: "src/move.mjs", line: "    void named;" },
      { mark: "mv-ended-kind", leg: "mv16", rel: "src/move.mjs", line: "    if (!best || count(m.at) > best.at) best = { kind: \"withdrawn\", old: m.leads === true ? (typeof m.old === \"string\" ? m.old : \"\") : null, at: count(m.at) };" },
      { mark: "mv-ended-line", leg: "mv16", rel: "src/move.mjs", line: "    ;" },
      { mark: "mv-line-ended", leg: "mv17", rel: "ui/team-page.js", line: "    const ended = !e ? \"\" : \"\"" },
      { mark: "mv-line-stands", leg: "mv17", rel: "ui/team-page.js", line: "      + \"\";" },
      { mark: "mv-shell-end-gone", leg: "mv18", rel: "shell/main.js", line: "    try { void id; }" },
      { mark: "mv-end-empty", leg: "mv18", rel: "src/studio.mjs", line: "  ;" },
      { mark: "mv-ended-stale", leg: "mv19", rel: "src/move.mjs", line: "    void was;" },
      { mark: "mv-ended-out-at", leg: "mv20", rel: "src/move.mjs", line: "    for (const [id, x] of Object.entries(out)) if (MOVE_RE.test(id) && plain(x) && x.kind === \"out\" && x.team === e.team && !named.has(id)) gone(id);" },
      { mark: "mv-ended-prune", leg: "mv21", rel: "src/move.mjs", line: "    void m;" },
    ] });
    if (process.env.ETIUDA_PLANTS === "off") {
      skip("plant seat-file-first turns ds18 red in a scratch copy (ETIUDA_PLANTS=off)");
    } else {
      const before = treeSha(ROOT);
      const copy = plantsTree(ROOT, "desk-seats-file-first");
      let rosterRed = false, askRed = false, restored = false;
      try {
        const at = path.join(copy, "src", "studio.mjs");
        const rawStudio = fs.readFileSync(at, "utf8");
        const runLeg = () => spawnSync(process.execPath, [path.join(copy, "tests", "desk-seats.mjs")], {
          cwd: copy, encoding: "utf8", timeout: 120000,
          env: Object.assign({}, process.env, { DESK_SEATS_ONLY: "ds18", ETIUDA_PLANTS: "off" }),
        });
        const rosterFrom = "readSeat(folder, id) || seatAsked(folder, id)";
        const rosterTo = "seatAsked(folder, id) || readSeat(folder, id)";
        if (rawStudio.split(rosterFrom).length === 2) {
          fs.writeFileSync(at, rawStudio.replace(rosterFrom, rosterTo));
          const r1 = runLeg();
          const out1 = String(r1.stdout || "") + String(r1.stderr || "");
          rosterRed = r1.status !== 0 && r1.status !== null && out1.includes("FAIL ds18");
          fs.writeFileSync(at, rawStudio);
        }
        const askFrom = "readSeat(h.folder, desk) || seatAsked(h.folder, desk)";
        const askTo = "seatAsked(h.folder, desk) || readSeat(h.folder, desk)";
        if (rawStudio.split(askFrom).length === 2) {
          fs.writeFileSync(at, rawStudio.replace(askFrom, askTo));
          const r2 = runLeg();
          const out2 = String(r2.stdout || "") + String(r2.stderr || "");
          askRed = r2.status !== 0 && r2.status !== null && out2.includes("FAIL ds18");
          fs.writeFileSync(at, rawStudio);
        }
        restored = fs.readFileSync(at, "utf8") === rawStudio;
      } finally {
        dropPlantsTree(copy, ROOT);
      }
      check(rosterRed && askRed && restored && treeSha(ROOT) === before,
        "plant seat-file-first (roster and asking desk preferring request over seat.json) turns ds18 red in a scratch copy, checkout unchanged");
    }
  }

  process.stdout.write("#counts checks=" + asserted + " skipped=0 failed=" + failed + " expected=" + EXPECTED + "\n");
  if (!ONLY && asserted !== EXPECTED) { process.stderr.write("SUITE DID NOT COMPLETE: " + asserted + " of " + EXPECTED + " checks ran\n"); process.exitCode = 1; }
  if (failed) process.exitCode = 1;
  else dropScratch(SCRATCH);
  process.stdout.write("\ndesk-seats  " + asserted + " assertion(s), " + failed + " failure(s)\n");
}

main().catch((e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exitCode = 1; });
