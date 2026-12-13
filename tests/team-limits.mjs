/* NO FIXED NUMBER OF TEAMS OR TEAMMATES (the owner's rulings, "no fixed thirty: a team is as large as the seats the
 * licence holds", and 2026-12-01 14:00, "three teams per Studio go"). Was: the thirty teammates limit and the three teams limit (board
 * 962 stage 2).
 *
 *     node tests/team-limits.mjs [--keep]
 *
 * gate-kind: node
 *
 * Claims:
 *   tl-nc1  past thirty teammates (31 on the roster), inviteTarget names the team: nothing refuses for a count (was: open invitations
 *           included, and makeInvite made one; Studio makes no invitation to hand over now)
 *   tl-nc2  past thirty, a known person's desk at the door is let in by watchAdmit and is not skipped (was: a desk asking with a live
 *           invitation)
 *   tl-nc3  no sentence, constant or line of the thirty or the three stands in ui/, shell/main.js or src/, and the team store exports
 *           neither cap (the control: the reading finds the sentence that stays)
 *   (making a fourth and a fifth team through the shell is tests/team-on-its-own.mjs ton16)
 *   4  a desk the roster wraps for is not asking: its new request at the door, by a known person, is not let in and the team file
 *      stays (tl-roster-not-asking; was: its request naming a live invitation, and before that, a roster member always let in)
 *  10  a teams file that cannot be read refuses a new invitation and says so (tl-unreadable-teams)
 *  11  a forged share roster neither fills the count nor lets it overshoot (tl-forged-share-roster)
 *  13  a signed team file below the floor is not counted: 30 at rev 3 stays 30 when rev 1 with 29 is put back, and a genuine newer
 *      rev is counted as it is (962s5-teammates-floor; its "a 31st is refused" went with the thirty)
 *  (14 retired with the hand-carried link: "a signing key kept away from teams.json still makes the count read that key's floor"
 *      (tl-moved-key-floor) was read through the shell's studio:invite-make, which is gone, and no shell act asks the count by the key now)
 *
 * RETIRED 2026-12-01 with the thirty and the three, each claim as it stood:
 *   1  "at 29, 30 and past 30 by invitation: 29 can invite, 30 and past 30 refused" (tl-inv-29, tl-inv-30, tl-inv-past30): tl-nc1
 *   3  "at 29, 30 and past 30 by watchAdmit: 29 can admit new, 30 and past 30 not admitted" (tl-watch-admit-29, -30, -past30): tl-nc2
 *   5  "an expired invitation frees its place so that an invitation and admission succeed" (tl-expired-invite-frees-place): no place
 *   6  "a desk in two teams of this Studio is counted once towards the 30" (tl-desk-two-teams-counted-once): no 30
 *   7  "a teammate of kind studio is counted as one towards the 30" (tl-kind-studio-counted-once): no 30
 *   8  "making a fourth team is refused with the copywriter's sentence" (tl-fourth-team-refused): ton16 makes a fourth and a fifth
 *   9  "a Studio already past three teams keeps them all and cannot add one" (tl-past-three-kept): ton16
 *  12  "a skip at the limit is said once and not again" (tl-skip-limit-said-once): no skip at a limit; tl-nc3 holds the sentence gone
 *   The plants that held them, plant:cap-teammates on MAX_TEAMMATES (tl-inv-30) and plant:cap-teams on MAX_TEAMS
 *   (tl-fourth-team-refused), went with those constants; their marks stay in src/team-store.mjs's comment.
 */
import "./reg-stand-on.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Engine from "../src/engine.mjs";
import { makeKeyFile } from "../src/sign.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";
import * as Studio from "../src/studio.mjs";
import * as TeamStore from "../src/team-store.mjs";
import { newTeam as plainNewTeam, writeTeam, withRecovery, recoveryOf, withDesk, withoutDesk, revFloor, revsFile, withChannel } from "../src/team.mjs";
/* Every fixture team is on the relay: Studio no longer admits at a team kept for a shared folder (the folder team's removal), so the watch's limits
   are those of a relay team (was: a team with no channel, which is the folder's). */
const newTeam = (o) => withChannel(plainNewTeam(o), { kind: "relay", rt: "5a".repeat(16), url: "https://etiuda.dev" }, { format: 1, kind: "etiuda-ring", keys: [] });
import { uiScripts } from "./ui-code.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = path.join(ROOT, "tests", "team-limits.mjs");
const SCRATCH = path.join(ROOT, "scratch", "team-limits");
const PASS = "test-passphrase-limits";

const ONLY = process.env.TEAM_LIMITS_ONLY || "";
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}

async function leg(line, fn) {
  try { check(!!(await fn()), line); }
  catch (e) { check(false, line + " (threw: " + String(e && e.message || e).split("\n")[0].slice(0, 160) + ")"); }
}

const rawPublic = (k) => crypto.createPublicKey(k).export({ type: "spki", format: "der" }).subarray(-32);
const sha256 = (b) => crypto.createHash("sha256").update(b).digest("hex");

function newDesk(name, kind) {
  const sign = crypto.generateKeyPairSync("ed25519"), box = crypto.generateKeyPairSync("x25519");
  const key = rawPublic(sign.privateKey).toString("hex");
  const id = Engine.joinRules().branchIdOf(key);
  const block = { id, key, box: rawPublic(box.privateKey).toString("hex"), name: name || id, kind: kind || "desk" };
  return { id, name: block.name, block, pub: key, pair: sign, boxKey: box.privateKey, signKey: sign.privateKey };
}

const VAULT = {
  available: () => true,
  seal: (t) => Buffer.from("sealed:" + Buffer.from(String(t), "utf8").reverse().toString("hex"), "utf8"),
  open: (b) => {
    const t = Buffer.from(b).toString("utf8");
    if (!t.startsWith("sealed:")) throw new Error("not sealed here");
    return Buffer.from(t.slice(7), "hex").reverse().toString("utf8");
  }
};

async function writeLeadKey(filePath) {
  const leadKey = await makeKeyFile({ passphrase: PASS });
  fs.writeFileSync(filePath, JSON.stringify(leadKey, null, 1) + "\n");
  return leadKey;
}

function writeProjectJson(dir, title, draftId, folder) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "project.json"), JSON.stringify({
    format: 1,
    kind: "etiuda-project",
    title: title || "Project",
    draft: "draft.json",
    folder: folder || null,
  }, null, 1) + "\n");
  fs.writeFileSync(path.join(dir, "draft.json"), JSON.stringify({
    format: 1,
    kind: "etiuda-catalog",
    id: draftId || "cat-1",
    rev: 1,
    cards: [],
  }, null, 1) + "\n");
}

/* A KNOWN PERSON AT THE DOOR: a seat certificate for licence DOOR_REF, issued by a service key a throwaway root delegates (that
   root made this process's trusted key), naming DOOR_PERSON, whom the lead admitted to the team (watchAdmit's `people`). */
const DOOR_REF = "5a".repeat(16);
const DOOR_PERSON = sha256(Buffer.from("pseudonym\nnela"));
const DOOR_CODE = "NEKA0123456789AB";
let doorKit = null;
async function doorSeat() {
  if (doorKit) return doorKit;
  const L = await import(pathToFileURL(path.join(ROOT, "src", "licence.mjs")).href);
  const Q = await import(pathToFileURL(path.join(ROOT, "service", "licence", "requests.mjs")).href);
  const keyOf = () => { const k = crypto.generateKeyPairSync("ed25519").privateKey; return { privateKey: k, pub: rawPublic(k).toString("hex") }; };
  const root = keyOf(), service = keyOf();
  const serviceId = "studio-" + sha256(Buffer.from(service.pub, "hex")).slice(0, 16);
  process.env.STUDIO_VENDOR_KEY = root.pub;
  const now = Date.now(), day = 24 * 3600000;
  const via = L.createTestDelegation({ key: { id: serviceId, pub: service.pub }, may: ["licence", "relay-grant"], from: now - 60 * day, until: now + 300 * day },
    root.privateKey, "etiuda-root-test");
  doorKit = {
    seat: (desk, deskKey) => {
      const cert = { kind: "etiuda-seat-certificate", format: 1, licence: DOOR_REF, desk: deskKey, person: DOOR_PERSON, mark: "4d".repeat(32),
        issued: now - 60000, until: now - 60000 + 30 * day, via, sig: { alg: "Ed25519", keyId: serviceId } };
      cert.sig.value = crypto.sign(null, Buffer.from(Q.seatCertBytes(cert)), service.privateKey).toString("hex");
      return { format: 2, desk, certificate: cert };
    },
    people: (teamId) => ({ [teamId]: { [DOOR_PERSON]: { code: DOOR_CODE, at: now - day } } }),
  };
  return doorKit;
}

function askJoin(share, teamId, seatOf, deskObj) {
  const Jr = Engine.joinRules();
  const d = deskObj || newDesk();
  const pub = d.pub, id = d.id, box = d.block.box;
  const nonce = crypto.randomBytes(32).toString("hex");
  const commit = Jr.joinCommit(teamId, pub, box, nonce);
  const doc = {
    format: 1,
    kind: Jr.JOIN_KIND,
    team: teamId,
    desk: { id, key: pub, box, name: d.name, kind: d.block.kind },
    date: new Date().toISOString(),
    commit,
  };
  if (seatOf) doc.seat = seatOf(id, pub);
  doc.sig = { alg: "Ed25519", keyId: id };
  doc.sig.value = crypto.sign(null, Jr.joinSignedBytes(doc), d.pair.privateKey).toString("hex");
  fs.mkdirSync(path.join(share, "desks", id), { recursive: true });
  fs.writeFileSync(path.join(share, "desks", id, "join.json"), JSON.stringify(doc, null, 1));
  return { id, desk: d, doc, nonce };
}

const LEGS = {};

/* NO THIRTY (the owner's ruling, "no fixed thirty: a team is as large as the seats the licence holds"): the team is named
   for its lead, and a known person's desk at the door is let in, however many teammates this Studio already has. */
async function pastThirty(label) {
  const dir = path.join(SCRATCH, label);
  const ud = path.join(dir, "ud"), share = path.join(dir, "share"), proj = path.join(dir, "proj");
  fs.mkdirSync(ud, { recursive: true }); fs.mkdirSync(share, { recursive: true });
  const keyFile = path.join(dir, "lead.key");
  const leadKey = await writeLeadKey(keyFile);
  const teamId = "t-" + crypto.randomBytes(8).toString("hex");
  const teamKey = crypto.randomBytes(32);
  const tf = TeamStore.teamsFile(ud);
  const roster = [];
  for (let i = 0; i < 31; i++) {
    const d = newDesk("desk-" + i);
    roster.push({ desk: d.block, name: d.name });
  }
  const team = newTeam({ id: teamId, catalogs: ["cat-1"], lead: { keyId: leadKey.keyId, public: leadKey.public }, sealed: true });
  team.roster = roster;
  await writeTeam(share, withRecovery(team, teamKey, recoveryOf(keyFile, PASS)), { key: keyFile, passphrase: PASS });
  TeamStore.keepTeamKey(tf, VAULT, teamId, 1, teamKey);
  TeamStore.chooseSealed(tf, teamId, true, share, team);
  writeProjectJson(proj, "Proj", "cat-1", share);
  return { ud, share, proj, keyFile, teamId, teamKey, tf };
}

LEGS["tl-nc1"] = async () => {
  const w = await pastThirty("nc1");
  const count = TeamStore.studioTeammates(w.tf).count;
  let target = null, err = null;
  try {
    target = await Studio.inviteTarget(w.proj, w.keyFile, { userData: w.ud, teamsFile: w.tf });
  } catch (e) { err = e; }
  process.stdout.write("       count " + count + " target " + !!(target && target.team === w.teamId) + " refused " + JSON.stringify(err && err.message) + "\n");
  return count === 31 && !err && !!target && target.team === w.teamId;
};

LEGS["tl-nc2"] = async () => {
  const w = await pastThirty("nc2");
  const candidate = newDesk("candidate-nc2");
  const kit = await doorSeat();
  const asked = askJoin(w.share, w.teamId, kit.seat, candidate);
  const r = await Studio.watchAdmit(w.share, w.keyFile, PASS, {
    userData: w.ud, teamsFile: w.tf, teamKeys: { [w.teamId]: { 1: w.teamKey } }, seatRef: DOOR_REF, people: kit.people(w.teamId), now: Date.now()
  });
  const skipped = (r && r.skipped) || [];
  process.stdout.write("       admitted " + JSON.stringify(r && r.admitted) + " skipped " + JSON.stringify(skipped) + "\n");
  return !!r && Array.isArray(r.admitted) && r.admitted.includes(asked.id) && !skipped.some((s) => s && s.id === asked.id);
};

/* No sentence, constant or line of the thirty or the three stands in Studio's code or words (the owner's rulings
   and 2026-12-01 14:00): the team store exports neither cap, and nothing the page, the shell or the library says states one. */
LEGS["tl-nc3"] = async () => {
  const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
  const files = uiScripts(ROOT).concat(["shell/main.js"]).concat(fs.readdirSync(path.join(ROOT, "src")).filter((n) => /\.(mjs|cjs|js)$/.test(n)).map((n) => "src/" + n));
  const gone = [
    "This Studio already has 30 teammates",
    "already has 30, open invitations included",
    "This Studio already leads three teams",
    "To Studio ma już 30 członków",
    "To Studio prowadzi już trzy zespoły",
    "\" / 30)",
    "MAX_TEAMS",
    "MAX_TEAMMATES",
    "REFUSAL_TEAMMATES_LIMIT",
    "REFUSAL_TEAMS_LIMIT",
    "limitSkipped",
    "data-limit-skipped",
  ];
  const found = [];
  for (const rel of files) {
    const text = read(rel);
    for (const g of gone) if (text.indexOf(g) >= 0) found.push(rel + ": " + g);
  }
  const exports = ["MAX_TEAMS", "MAX_TEAMMATES", "REFUSAL_TEAMMATES_LIMIT", "REFUSAL_TEAMS_LIMIT"].filter((k) => k in TeamStore);
  /* The control: the same reading finds the team store's sentence that stays. */
  const control = read("src/team-store.mjs").indexOf(TeamStore.REFUSAL_TEAMS_UNREADABLE) >= 0;
  if (found.length || exports.length) process.stdout.write("       found " + JSON.stringify(found) + " exports " + JSON.stringify(exports) + "\n");
  return found.length === 0 && exports.length === 0 && control;
};

// RETIRED, P2 (an admission is no longer made by a code typed in a row, so admitDesks is gone): tl2, tl-admit-desks-29, -30 and -past30, "at 29, 30 and past 30 by admitDesks: 29 can admit new, 30 and past 30 refused". The limit is held at the invitation (tl1) and at the watch's admission (tl3).

// tl4: a desk the roster wraps for is not asking: on a relay team of 30, each wrapped at its epoch, its new request at the door, by a
// known person, is neither let in nor skipped and the team file is unchanged (src/join.mjs asking leaves it out, by its id).
LEGS["tl-roster-not-asking"] = async () => {
  const dir = path.join(SCRATCH, "rosterAlways");
  const ud = path.join(dir, "ud"), share = path.join(dir, "share"), proj = path.join(dir, "proj");
  fs.mkdirSync(ud, { recursive: true }); fs.mkdirSync(share, { recursive: true });
  const keyFile = path.join(dir, "lead.key");
  const leadKey = await writeLeadKey(keyFile);
  const teamId = "t-" + crypto.randomBytes(8).toString("hex");
  const teamKey = crypto.randomBytes(32);
  const tf = TeamStore.teamsFile(ud);

  // 30 desks
  const rosterDesks = [];
  const roster = [];
  for (let i = 0; i < 30; i++) {
    const d = newDesk("desk-" + i);
    rosterDesks.push(d);
    roster.push({ desk: d.block, name: d.name, wrap: Engine.hpkeRules().wrapTeamKey(teamKey, d.block.box, teamId, 1, d.id) });
  }
  let team = newTeam({ id: teamId, catalogs: ["cat-1"], lead: { keyId: leadKey.keyId, public: leadKey.public }, sealed: true });
  team.roster = roster;
  if (!team.channel || team.channel.kind !== "relay" || team.epoch !== 1) return false; /* the watch admits at a relay team alone */
  await writeTeam(share, withRecovery(team, teamKey, recoveryOf(keyFile, PASS)), { key: keyFile, passphrase: PASS });

  TeamStore.keepTeamKey(tf, VAULT, teamId, 1, teamKey);
  TeamStore.chooseSealed(tf, teamId, true, share, team);
  writeProjectJson(proj, "Proj", "cat-1", share);

  // Existing desk 0 asks again at the door, as a known person
  const kit = await doorSeat();
  const existingDesk = rosterDesks[0];
  askJoin(share, teamId, kit.seat, existingDesk);
  const before = fs.readFileSync(path.join(share, "etiuda-team.json"));
  const rWatch = await Studio.watchAdmit(share, keyFile, PASS, {
    userData: ud, teamsFile: tf, teamKeys: { [teamId]: { 1: teamKey } }, seatRef: DOOR_REF, people: kit.people(teamId), now: Date.now()
  });
  const watchOk = !!rWatch && Array.isArray(rWatch.admitted) && rWatch.admitted.length === 0
    && !(rWatch.skipped || []).some((x) => x && x.id === existingDesk.id)
    && fs.readFileSync(path.join(share, "etiuda-team.json")).equals(before);
  if (!watchOk) process.stdout.write("       admitted " + JSON.stringify(rWatch && rWatch.admitted) + "\n");

  // RETIRED, P2: "existing desk 1 rejoins via admitDesks" (no code door); the roster member let in by the watch is the leg's whole.

  return watchOk;
};

// tl10: a teams file that cannot be read refuses a new invitation and says so
LEGS["tl-unreadable-teams"] = async () => {
  const dir = path.join(SCRATCH, "unreadableTeams");
  const ud = path.join(dir, "ud"), share = path.join(dir, "share"), proj = path.join(dir, "proj");
  fs.mkdirSync(ud, { recursive: true }); fs.mkdirSync(share, { recursive: true });
  const keyFile = path.join(dir, "lead.key");
  await writeLeadKey(keyFile);
  writeProjectJson(proj, "Proj", "cat-1", share);

  const tf = TeamStore.teamsFile(ud);
  fs.writeFileSync(tf, "{ this is corrupted json! not a teams file", "utf8");

  let err = null;
  try {
    await Studio.inviteTarget(proj, keyFile, { userData: ud, teamsFile: tf });
  } catch (e) {
    err = e;
  }
  return err && err.message === "The teams file cannot be read, so no invitation was made.";
};

// tl11: a forged share roster neither fills the count nor lets it overshoot
LEGS["tl-forged-share-roster"] = async () => {
  const dir = path.join(SCRATCH, "forgedRoster");
  const ud = path.join(dir, "ud"), share = path.join(dir, "share");
  fs.mkdirSync(ud, { recursive: true }); fs.mkdirSync(share, { recursive: true });
  const keyFile = path.join(dir, "lead.key");
  const leadKey = await writeLeadKey(keyFile);
  const tf = TeamStore.teamsFile(ud);
  const teamId = "t-" + crypto.randomBytes(8).toString("hex");
  const teamKey = crypto.randomBytes(32);

  // Set up team with 2 genuine teammates in teams.json
  const roster2 = [
    { desk: newDesk("desk-1").block, name: "Desk 1" },
    { desk: newDesk("desk-2").block, name: "Desk 2" },
  ];
  let team = newTeam({ id: teamId, catalogs: ["cat-1"], lead: { keyId: leadKey.keyId, public: leadKey.public }, sealed: true });
  team.roster = roster2;
  await writeTeam(share, withRecovery(team, teamKey, recoveryOf(keyFile, PASS)), { key: keyFile, passphrase: PASS });
  TeamStore.keepTeamKey(tf, VAULT, teamId, 1, teamKey);
  TeamStore.chooseSealed(tf, teamId, true, share, team);

  // An attacker puts a forged etiuda-team.json in the share folder with 30 fake teammates
  const fakeRoster30 = [];
  for (let i = 0; i < 30; i++) {
    const d = newDesk("fake-" + i);
    fakeRoster30.push({ desk: d.block, name: d.name });
  }
  const forged30 = Object.assign({}, team, { roster: fakeRoster30 });
  delete forged30.sig;
  fs.writeFileSync(path.join(share, "etiuda-team.json"), JSON.stringify(forged30, null, 1) + "\n");

  const tm1 = TeamStore.studioTeammates(tf);
  const notFilled = tm1.count === 2; // Must NOT be filled by forged 30

  // Now test overshooting: genuine team in teams.json has 30 teammates
  const roster30 = [];
  for (let i = 0; i < 30; i++) {
    const d = newDesk("genuine-" + i);
    roster30.push({ desk: d.block, name: d.name });
  }
  const team30 = newTeam({ id: teamId, catalogs: ["cat-1"], lead: { keyId: leadKey.keyId, public: leadKey.public }, sealed: true });
  team30.roster = roster30;
  TeamStore.chooseSealed(tf, teamId, true, share, team30);

  // Attacker puts forged etiuda-team.json in share folder with 0 teammates
  const forged0 = Object.assign({}, team30, { roster: [] });
  delete forged0.sig;
  fs.writeFileSync(path.join(share, "etiuda-team.json"), JSON.stringify(forged0, null, 1) + "\n");

  const tm2 = TeamStore.studioTeammates(tf);
  const notOvershot = tm2.count === 30; // Must NOT drop to 0

  return notFilled && notOvershot;
};

// 962s5-teammates-floor: a signed file below the floor does not shrink the count.
LEGS["962s5-teammates-floor"] = async () => {
  const dir = path.join(SCRATCH, "revFloor");
  const ud = path.join(dir, "ud"), share = path.join(dir, "share"), proj = path.join(dir, "proj");
  fs.mkdirSync(ud, { recursive: true }); fs.mkdirSync(share, { recursive: true });
  const keyFile = path.join(ud, "signing-key.json");
  const leadKey = await writeLeadKey(keyFile);
  const teamId = "t-" + crypto.randomBytes(8).toString("hex");
  const teamKey = crypto.randomBytes(32);
  const tf = TeamStore.teamsFile(ud);
  const wrap = (t) => withRecovery(t, teamKey, recoveryOf(keyFile, PASS));

  const roster = [];
  for (let i = 0; i < 29; i++) {
    const d = newDesk("desk-" + i);
    roster.push({ desk: d.block, name: d.name });
  }
  let team = newTeam({ id: teamId, catalogs: ["cat-1"], lead: { keyId: leadKey.keyId, public: leadKey.public }, sealed: true });
  team.roster = roster;
  const w1 = await writeTeam(share, wrap(team), { key: keyFile, passphrase: PASS });
  const rev1Bytes = fs.readFileSync(w1.at);
  const w2 = await writeTeam(share, wrap(w1.team), { key: keyFile, passphrase: PASS });
  const extra = newDesk("desk-extra");
  const w3 = await writeTeam(share, wrap(withDesk(w2.team, extra.block, extra.name)), { key: keyFile, passphrase: PASS });

  TeamStore.keepTeamKey(tf, VAULT, teamId, 1, teamKey);
  TeamStore.chooseSealed(tf, teamId, true, share, w3.team);
  writeProjectJson(proj, "Proj", "cat-1", share);

  const floor = revFloor(keyFile, teamId);
  fs.writeFileSync(path.join(share, "etiuda-team.json"), rev1Bytes);
  const rolled = JSON.parse(fs.readFileSync(path.join(share, "etiuda-team.json"), "utf8"));
  const tm = TeamStore.studioTeammates(tf);
  const held30 = !!(w1.team && w1.team.rev === 1 && w3.team && w3.team.rev === 3 && w3.team.roster.length === 30
    && floor && floor.epoch === 1 && floor.rev === 3
    && rolled.rev === 1 && rolled.roster.length === 29
    && tm.ok === true && tm.count === 30 && tm.rosterDesks.has(extra.id));
  /* RETIRED 2026-12-01: "a 31st is refused" (an invitation asked here answered REFUSAL_TEAMMATES_LIMIT) went with the thirty; the floor's
     reading of the count is the claim that stays. */

  let slim = w3.team;
  const drop = w3.team.roster.slice(0, 3).map((e) => e.desk.id);
  for (const id of drop) slim = withoutDesk(slim, id);
  const w4 = await writeTeam(share, wrap(slim), { key: keyFile, passphrase: PASS });
  const tmNew = TeamStore.studioTeammates(tf);
  const newer = !!(w4.team && w4.team.rev === 4 && tmNew.ok === true && tmNew.count === 27 && !tmNew.rosterDesks.has(drop[0]));

  process.stdout.write("       rev1 " + (w1.team && w1.team.rev) + " rev3 " + (w3.team && w3.team.rev)
    + " floor " + JSON.stringify(floor) + " rolledRev " + rolled.rev + " rolledRoster " + rolled.roster.length
    + " count " + tm.count + " has30th " + tm.rosterDesks.has(extra.id)
    + " newerRev " + (w4.team && w4.team.rev) + " newerCount " + tmNew.count + "\n");
  return held30 && newer;
};

/* RETIRED with the hand-carried link: tl-moved-key-floor, "a signing key kept away from teams.json still makes the count read that
   key's floor", read through the shell's studio:invite-make, which is gone. */

const PLANTS = [
  /* RETIRED 2026-12-01 with the constants they stood on: { mark: "cap-teammates", leg: "tl-inv-30", line: "export const MAX_TEAMMATES = Infinity; /* plant:cap-teammates *\/" }
     and { mark: "cap-teams", leg: "tl-fourth-team-refused", line: "export const MAX_TEAMS = Infinity; /* plant:cap-teams *\/" }. A cap put back is red: */
  { mark: "nc-invite-target", leg: "tl-nc1", rel: "src/studio.mjs", line: "    if ((!tm.ok && tm.unreadable) || tm.count >= 30) throw refuse(REFUSAL_TEAMS_UNREADABLE);" },
  { mark: "nc-watch", leg: "tl-nc2", rel: "src/studio.mjs", line: "  const canAdmit = () => \"limit\";" },
  { mark: "nc-words", leg: "tl-nc3", rel: "src/team-store.mjs", line: "export const MAX_TEAMS = 3;" },
  { mark: "962s5-floor", leg: "962s5-teammates-floor", rel: "src/team-store.mjs", line: "  return false; /* plant:962s5-floor */" },
];

async function main(argv) {
  const keep = argv.indexOf("--keep") >= 0;
  clearScratch(SCRATCH);

  for (const name of Object.keys(LEGS)) {
    if (ONLY && name !== ONLY) continue;
    await leg(name, LEGS[name]);
  }

  if (!ONLY) {
    copyPlants({
      root: ROOT,
      self: SELF,
      label: "team-limits",
      onlyVar: "TEAM_LIMITS_ONLY",
      plants: PLANTS,
      check,
      skip: (line) => process.stdout.write("  SKIP " + line + "\n"),
    });
  }

  if (!keep) dropScratch(SCRATCH, "tests/team-limits.mjs");
  process.stdout.write("#counts checks=" + asserted + " failures=" + failed + "\n");
  process.stdout.write("team-limits " + (failed ? "FAILED " + failed + " of " : "passed ") + asserted + " check(s)\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stderr.write("team-limits: " + (e && e.stack || e) + "\n");
  process.exit(2);
});
