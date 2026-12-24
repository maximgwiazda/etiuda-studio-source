/* ONE CATALOG ON SEVERAL TEAMS OF ONE LEADER (src/on-teams.cjs).
 *
 *     node tests/catalog-teams.mjs
 *
 * gate-kind: node
 *
 * ct1   a second team gets the current revision at once, under its own key, with no new revision; the first team's folder keeps its bytes
 * ct2   one press gives both teams one number, from one archived revision, each file opening under its own team's key and no other
 * ct3   a team that cannot be reached keeps its last revision, is named with its reason, and gets the same revision after a restart; the other
 *       has it already, and nothing is published again
 * ct4   a stop between two teams leaves no part revision and no second number: the second team gets the same one after a restart
 * ct5   where no team can take the revision nothing is published and nothing is recorded
 * ct6   off one team, the other keeps its row, file and team file; off the last, the catalog publishes nowhere
 * ct7   a place that turns out to hold another team's file is given nothing
 * ct8   a record of the one team an older Studio kept opens with its replies, on no team, and joins its team again
 * ct10  a team going to another leader leaves the list at once: nothing owed to it is sent, a publish passes it by, the other has everything;
 *       put back, it is sent what it was owed; once the new leader has it, its row is gone and every reply is still here
 * ct11  proposals come from every team, each naming its own; the same desk on two teams is one row, its new team's; the same change from a
 *       desk of each is answered once and waits at neither; the next revision reaches both
 * ct12  statistics from every team, each row naming its own, a person who moved counted once, and the teams' figures adding up to the total
 * ct9   what travels to the leader's other computer of a team is which it is and where it stands on the server, and landing keeps this
 *       computer's own of it
 * ct13  the leader's two computers publish one number, each first at one team: the retry writes over neither, the other's text is kept in the
 *       Archive, and the next revision reaches both
 * ct17  the Archive compares another computer's revision with the newest earlier one the team received, never with one that was never sent
 * ct14  a further revision stands as well, and a team left with neither waits for the next publish
 * ct21  a refused publish stopped while it is taken back stays refused
 * ct20  a publish cut off before its last mark is finished as the catalog opens, and no later edit leaves the list of changes with it
 * ct19  the plan names the presses of this computer whose revision went out or is on its way, and none another computer came before
 * ct18  a publish stopped after any one write it makes leaves the catalog as it was, or the revision goes out whole at the next start
 * ct15  a team added, or given back, while a publish is writing keeps its row and is sent that revision
 * ct16  a team added that already has another computer's revision keeps it, and its row says so from the start
 */
import "./reg-stand-on.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as Sign from "../src/sign.mjs";
import * as Team from "../src/team.mjs";
import * as Store from "../src/team-store.mjs";
import * as Relay from "../src/relay.mjs";
import * as Pub from "../src/publish.mjs";
import * as Studio from "../src/studio.mjs";
import * as Engine from "../src/engine.mjs";
import * as Move from "../src/move.mjs";
import { withDesk } from "../src/team.mjs";
import { clearScratch } from "./scratch.mjs";
import { asSent } from "./stats-answer.mjs";

const nodeRequire = createRequire(import.meta.url);
const On = nodeRequire("../src/on-teams.cjs"), Travel = nodeRequire("../src/catalog-travel.cjs");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRATCH = path.join(ROOT, "scratch", "catalog-teams");
const PASS = "harbour-lamp-passphrase", ONLY = process.env.CATALOG_TEAMS_ONLY || "";
const VAULT = { available: () => true, isEncryptionAvailable: () => true, seal: (t) => Buffer.from(String(t)), open: (b) => Buffer.from(b).toString("utf8"),
  encryptString: (t) => Buffer.from(String(t)), decryptString: (b) => Buffer.from(b).toString("utf8") };

let asserted = 0, failed = 0;
function check(cond, line, seen) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + (seen === undefined ? "" : ": " + JSON.stringify(seen)) + "\n"); }
}
async function leg(id, fn) {
  if (ONLY && id !== ONLY) return;
  try { await fn(); } catch (e) { check(false, id + " threw: " + String(e && e.stack || e)); }
}
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const projectOf = (dir) => JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8"));
const putProject = (dir, more) => fs.writeFileSync(path.join(dir, "project.json"), JSON.stringify(Object.assign(projectOf(dir), more), null, 1) + "\n");
const files = (dir) => { const out = {}; for (const n of fs.existsSync(dir) ? fs.readdirSync(dir) : []) if (fs.statSync(path.join(dir, n)).isFile()) out[n] = sha(fs.readFileSync(path.join(dir, n))); return JSON.stringify(out); };

/* A leader with one catalog and `n` teams on the server, none of them holding it yet. */
async function world(tag, n) {
  const ud = path.join(SCRATCH, tag);
  clearScratch(ud);
  const projects = path.join(ud, "projects");
  fs.mkdirSync(projects, { recursive: true });
  const key = path.join(ud, Sign.KEY_FILE), tf = Store.teamsFile(ud);
  fs.writeFileSync(key, JSON.stringify(await Sign.makeKeyFile({ passphrase: PASS }), null, 1) + "\n");
  const dir = (await Studio.newProject(projects, "Alpha", [{ code: "en", name: "English" }])).dir;
  const shelf = (await Studio.addTag(dir, "shelf", { en: "General" })).tag.id;
  await Studio.addCard(dir, shelf, "Alpha card", "The answer, in full.");
  const w = { ud, projects, key, tf, dir, shelf, teams: [], teamKeys: {}, id: String(Pub.readProject(dir).draft.id) };
  for (let i = 0; i < n; i++) {
    const id = "t-" + String(i + 1).repeat(16), rt = Relay.relayId(), teamKey = crypto.randomBytes(32);
    Store.keepTeamKey(tf, VAULT, id, 1, teamKey);
    const mirror = Store.keepRelay(tf, id, rt, Relay.RELAY_URL);
    w.teamKeys[id] = { 1: teamKey };
    await Studio.startRelayTeam(null, { key, passphrase: PASS, teamId: id, rt, url: Relay.RELAY_URL, mirror, teamKeys: w.teamKeys, userData: ud, name: "Team " + (i + 1) });
    w.teams.push({ id, rt, mirror });
  }
  return w;
}
const here = (w, more) => Object.assign({ userData: w.ud, teamKeys: w.teamKeys, leadKey: w.key }, more || {});
const place = (w, t) => ({ key: w.key, passphrase: PASS, teamId: t.id, folder: t.mirror, work: t.mirror, relay: { rt: t.rt, url: Relay.RELAY_URL }, teamKeys: w.teamKeys, userData: w.ud, root: w.projects });
const add = async (w, t) => Studio.chooseTeam(w.dir, place(w, t));
const press = async (w, more) => Studio.publishProject(w.dir, here(w, Object.assign({ key: w.key, passphrase: PASS }, more || {})));
const settled = (w, t) => Studio.owedSent(w.dir, t.id, here(w));
/* A team whose place already holds what it is owed, and waits for the server alone, is left out. */
const again = async (w) => (await Studio.sendOwedTo(w.dir, here(w))).filter((x) => !x.there);
/* The revision a team's file holds, as that team's key alone opens it; 0 where it does not. */
const revAt = (w, t, by) => {
  const at = path.join(t.mirror, projectOf(w.dir).fileName || "alpha.ec"), k = (by || t).id;
  return fs.existsSync(at) ? Pub.revHeld(at, w.id, { [t.id]: w.teamKeys[k] }) : 0;
};
const row = (w, t) => On.teamRow(projectOf(w.dir), t.id);
const archived = (w) => Pub.editionsIn(w.dir).length;

await leg("ct1", async () => {
  const w = await world("ct1", 2), [a, b] = w.teams;
  await add(w, a);
  const first = await press(w);
  settled(w, a);
  const was = files(a.mirror), made = archived(w);
  const r = await add(w, b), p = projectOf(w.dir);
  check(first.rev === 1 && r.carried === true && revAt(w, b) === 1 && archived(w) === made && p.rev === 1 && files(a.mirror) === was,
    "ct1 a second team gets the current revision at once, with no new revision, and the first team's folder is as it was", [first.rev, r.carried, revAt(w, b), archived(w), p.rev]);
  check(revAt(w, b, a) === 0 && p.teams.map((x) => x.team).join() === [a.id, b.id].join() && On.owedOf(row(w, b)).length === 1 && !On.owedOf(row(w, a)).length && row(w, a).sent.rev === 1,
    "ct1 under its own key alone, and owed to it until the server has it", p.teams);
  const heldB = (await Team.heldTeam(b.mirror, { key: w.key })).team;
  check(heldB.catalogs.join() === w.id && heldB.ring.keys.every((k) => k.catalog === w.id), "ct1 the second team lists the catalog and vouches for its key", heldB && heldB.catalogs);
});

await leg("ct2", async () => {
  const w = await world("ct2", 2), [a, b] = w.teams;
  await add(w, a); await add(w, b);
  const plan = await Studio.publishPlan(w.dir, here(w));
  const r = await press(w, { coverFolder: plan.place });
  check(!r.refused && r.rev === plan.next && revAt(w, a) === 1 && revAt(w, b) === 1 && archived(w) === 1 && r.teams.map((t) => t.written).join() === "true,true",
    "ct2 one press gives both teams one number, from one archived revision", [r.refused, r.rev, plan.next, revAt(w, a), revAt(w, b), archived(w)]);
  check(revAt(w, a, b) === 0 && revAt(w, b, a) === 0, "ct2 each file opens under its own team's key and no other");
  await Studio.addCard(w.dir, w.shelf, "Beta card", "Another answer, in full.");
  const next = await press(w);
  Studio.publishSent(w.dir, a.id, r.edition);
  check(next.rev === 2 && row(w, a).sent.rev === 1 && On.owedOf(row(w, a)).join() === next.edition,
    "ct2 a revision heard as arrived late clears no newer one: that one is still owed", row(w, a));
  const third = await world("ct2c", 2);
  await add(third, third.teams[0]);
  const old = await Studio.publishPlan(third.dir, here(third));
  await add(third, third.teams[1]);
  const late = await press(third, { coverFolder: old.place });
  check(late.refused === "changed" && archived(third) === 0, "ct2 a team added while the window was open: nothing goes out before it is shown", late);
});

await leg("ct3", async () => {
  const w = await world("ct3", 3), [a, b, c] = w.teams;
  for (const t of w.teams) await add(w, t);
  await press(w);
  for (const t of w.teams) settled(w, t);
  /* The second team's place does not answer: its folder is not there. */
  fs.renameSync(b.mirror, b.mirror + ".away");
  await Studio.addCard(w.dir, w.shelf, "Second card", "Another answer.");
  const r = await press(w), out = Object.fromEntries((r.teams || []).map((t) => [t.team, t]));
  check(r.rev === 2 && out[a.id].written && out[c.id].written && !out[b.id].written && out[b.id].why === "team" && revAt(w, a) === 2 && revAt(w, c) === 2,
    "ct3 two teams have the revision, and the one that could not be reached is named with its reason", r.teams || r);
  const shown = On.teamsShown(projectOf(w.dir)).find((t) => t.team === b.id);
  check(shown.rev === 1 && shown.owed && shown.why === "team" && !fs.existsSync(b.mirror), "ct3 it still stands on its last revision", shown);
  settled(w, a); settled(w, c);
  fs.renameSync(b.mirror + ".away", b.mirror);
  /* A restart: only what is on the disk is known. */
  const got = await again(w), more = await again(w);
  check(got.length === 1 && got[0].written && revAt(w, b) === 2 && archived(w) === 2 && more.length === 0 && settled(w, b) && row(w, b).sent.rev === 2 && !row(w, b).why,
    "ct3 after a restart it gets the same revision, once, with nothing published again", [got, more, revAt(w, b), row(w, b)]);
  const quiet = await Studio.publishPlan(w.dir, here(w));
  check(quiet.unchanged === true && quiet.owed === false && quiet.next === 3, "ct3 and then nothing is left to send", [quiet.unchanged, quiet.owed, quiet.next]);
});

await leg("ct4", async () => {
  const w = await world("ct4", 2), [a, b] = w.teams;
  await add(w, a); await add(w, b);
  await press(w);
  for (const t of w.teams) settled(w, t);
  await Studio.addCard(w.dir, w.shelf, "Second card", "Another answer.");
  const went = [];
  for (const [at, stopAfter] of [["the first team", 1], ["the record", 0]]) {
    const before = archived(w), rev = projectOf(w.dir).rev;
    let cut = "";
    try {
      await Pub.publishFull(here(w, { project: w.dir, places: w.teams.map((t) => ({ team: t.id, folder: t.mirror })), key: w.key, passphrase: PASS, stopAfter }));
    } catch (e) { cut = String(e.message); }
    const mid = { a: revAt(w, a), b: revAt(w, b), rev: projectOf(w.dir).rev, archive: archived(w) };
    /* The restart, and the next look. */
    const o = await Studio.openProject(w.dir, here(w));
    const got = await again(w);
    const end = { a: revAt(w, a), b: revAt(w, b), rev: projectOf(w.dir).rev, archive: archived(w), left: projectOf(w.dir).publishing, next: (await Studio.publishPlan(w.dir, here(w))).next };
    for (const t of w.teams) settled(w, t);
    went.push({ at, cut: /stopped after/.test(cut), mid, got, end, ok: mid.b === rev && mid.rev === rev + 1 && mid.archive === before + 1
      && end.a === rev + 1 && end.b === rev + 1 && end.rev === rev + 1 && end.archive === before + 1 && end.left === undefined && end.next === rev + 2 && !!o });
    await Studio.addCard(w.dir, w.shelf, "Card after " + at, "One more answer.");
  }
  check(went.every((x) => x.cut && x.ok), "ct4 a stop after the first team, or before it, leaves both teams on one number once Studio is open again, and the next press counts on from it", went);
});

await leg("ct5", async () => {
  const w = await world("ct5", 2);
  for (const t of w.teams) await add(w, t);
  for (const t of w.teams) fs.renameSync(t.mirror, t.mirror + ".away");
  const was = fs.readFileSync(path.join(w.dir, "project.json"), "utf8");
  let said = "";
  try { const r = await press(w); said = r.refused || ""; } catch (e) { said = String(e.message); }
  check(!!said && archived(w) === 0 && fs.readFileSync(path.join(w.dir, "project.json"), "utf8") === was, "ct5 where no team can take the revision nothing is published and nothing recorded", [said, archived(w)]);
});

await leg("ct6", async () => {
  const w = await world("ct6", 2), [a, b] = w.teams;
  for (const t of w.teams) await add(w, t);
  await press(w);
  for (const t of w.teams) settled(w, t);
  const was = files(a.mirror), rowWas = JSON.stringify(row(w, a));
  await Studio.leaveTeam(w.dir, place(w, b));
  const lists = async (t) => (await Team.heldTeam(t.mirror, { key: w.key })).team.catalogs.includes(w.id);
  check(files(a.mirror) === was && JSON.stringify(row(w, a)) === rowWas && !row(w, b) && revAt(w, b) === 0 && !(await lists(b)) && await lists(a),
    "ct6 off one team, the other keeps its row, its file and its team file", projectOf(w.dir).teams);
  await Studio.leaveTeam(w.dir, place(w, a));
  const p = projectOf(w.dir);
  let said = "";
  try { await press(w); } catch (e) { said = String(e.message); }
  check(!p.teams && !p.folder && /^Assign this catalog to a team/.test(said), "ct6 off the last team it publishes nowhere until it is given one", [p.teams, p.folder, said]);
});

await leg("ct7", async () => {
  const w = await world("ct7", 2), [a, b] = w.teams;
  await add(w, a); await add(w, b);
  const at = path.join(b.mirror, "etiuda-team.json"), was = fs.readFileSync(at);
  fs.copyFileSync(path.join(a.mirror, "etiuda-team.json"), at);
  const r = await press(w), t = r.teams.find((x) => x.team === b.id);
  check(!t.written && !fs.readdirSync(b.mirror).some((n) => /\.ec$/.test(n)) && r.teams.find((x) => x.team === a.id).written, "ct7 a place holding another team's file is given nothing", r.teams);
  const tried = await again(w);
  check(tried.every((x) => !x.written) && !fs.readdirSync(b.mirror).some((n) => /\.ec$/.test(n)), "ct7 nor when it is tried again", tried);
  fs.writeFileSync(at, was);
  const back = await again(w);
  check(back.length === 1 && back[0].written && revAt(w, b) === 1, "ct7 and it gets the revision once its own file is back", back);
});

await leg("ct8", async () => {
  const w = await world("ct8", 1), [a] = w.teams;
  await add(w, a);
  await press(w);
  const p = projectOf(w.dir), draft = fs.readFileSync(path.join(w.dir, p.draft || "draft.json"));
  delete p.teams;
  fs.writeFileSync(path.join(w.dir, "project.json"), JSON.stringify(Object.assign(p, { folder: a.mirror, sealedTeam: a.id, relay: { rt: a.rt, url: Relay.RELAY_URL, lead: "" }, owed: ["2026-01-01"] }), null, 1));
  const o = await Studio.openProject(w.dir, here(w));
  check(o.draft.cards.length === 1 && o.editions.length === 1 && !o.project.teams.length && fs.readFileSync(path.join(w.dir, p.draft || "draft.json")).equals(draft),
    "ct8 a record of the one team an older Studio kept opens with its replies and its archive, on no team", [o.draft.cards.length, o.editions.length, o.project.teams]);
  let said = "";
  try { await press(w); } catch (e) { said = String(e.message); }
  await add(w, a);
  const q = projectOf(w.dir);
  check(/^Assign this catalog/.test(said) && q.teams.length === 1 && !("sealedTeam" in q) && !("relay" in q) && !("owed" in q) && !q.folder, "ct8 it goes nowhere by that record, and joins its team again", [said, Object.keys(q)]);
});

await leg("ct9", async () => {
  const w = await world("ct9", 2), [a, b] = w.teams;
  for (const t of w.teams) await add(w, t);
  await press(w);
  settled(w, a);
  const p = projectOf(w.dir), out = Travel.travellingOf(p);
  check(!("publishing" in Travel.travellingOf(Object.assign({}, p, { publishing: "2026-12-22" }))) && Travel.LOCAL_FIELDS.includes("publishing"),
    "ct9 a publish under way on one computer is not told to the other, which would clear it");
  check(out.teams.length === 2 && out.teams.every((r) => Object.keys(r).sort().join() === "relay,team") && !JSON.stringify(out).includes("mirror") && !out.folder,
    "ct9 a team travels as its id and its place on the server alone", out.teams);
  const landed = Travel.teamsLanded(out.teams.concat([{ team: "t-" + "9".repeat(16), folder: "C:\\elsewhere", owed: ["x"] }]).filter((r) => r.team !== b.id), p);
  check(landed.length === 2 && landed[0].sent && landed[0].folder === a.mirror && Object.keys(landed[1]).join() === "team", "ct9 landing keeps this computer's own of each, and takes no other's", landed);
});

/* ---- the desks of the teams: a pair of keys, a place on the roster, a proposal and a statistics answer signed as a desk signs them ---- */
function newDesk(name) {
  const pair = crypto.generateKeyPairSync("ed25519"), box = crypto.generateKeyPairSync("x25519");
  const raw = (k) => k.export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
  const key = raw(pair.publicKey);
  return { id: "k-" + sha(Buffer.from(key, "hex")).slice(0, 16), key, box: raw(box.publicKey), name, secret: pair.privateKey };
}
async function seat(w, t, desk, on) {
  const held = (await Team.heldTeam(t.mirror, { key: w.key })).team;
  let team = held;
  if (on) {
    team = withDesk(held, { id: desk.id, key: desk.key, box: desk.box, name: desk.name });
    team.roster.find((e) => e.desk.id === desk.id).wrap = Engine.hpkeRules().wrapTeamKey(w.teamKeys[t.id][1], desk.box, t.id, 1, desk.id);
  } else team = Object.assign({}, held, { roster: held.roster.filter((e) => e.desk.id !== desk.id) });
  await Team.writeTeam(t.mirror, team, { key: w.key, passphrase: PASS });
}
let branchEngine = null;
/* A desk's own copy of the last revision with `edit` made in it, in its folder at `t`. */
async function propose(w, t, desk, edit, rev) {
  branchEngine = branchEngine || await import("data:text/javascript;base64," + Buffer.from(fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "catalog-v2.js"), "utf8")).toString("base64"));
  const F = await Engine.format(), V = Engine.sigRules(), eds = Pub.editionsIn(w.dir), from = Pub.archivedCatalog(w.dir, eds[eds.length - 1]);
  const doc = JSON.parse(JSON.stringify(branchEngine.catalogToV2(branchEngine.catalogFromV2(JSON.parse(JSON.stringify(from))))));
  edit(doc);
  Object.assign(doc, { id: desk.id + "-" + sha(Buffer.from(String(from.id))).slice(0, 8), rev: rev || 2, date: "2026-12-20", modified: true,
    grew: { id: String(from.id), rev: Number(from.rev), sha: "sha256:" + sha(Buffer.from(V.v2SignedBytes(from))) }, desk: { id: desk.id, key: desk.key, box: desk.box, name: desk.name } });
  delete doc.hash; delete doc.sig;
  doc.hash = F.contentHash(doc);
  doc.sig = { alg: "Ed25519", keyId: desk.id };
  doc.sig.value = crypto.sign(null, Buffer.concat([Buffer.from("etiuda-desk-branch\n", "utf8"), Buffer.from(V.v2SignedBytes(doc))]), desk.secret).toString("hex");
  const at = path.join(t.mirror, "desks", desk.id, "branch.ec");
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, JSON.stringify(doc, null, 1) + "\n");
  return at;
}
/* `days` where it is not the last thirty from their first: {last, since}, each so many days back. */
async function answers(w, t, desk, card, n, sync, days) {
  const at = path.join(t.mirror, "desks", desk.id, "stats.estat"), day = (back) => new Date(Date.now() - back * 86400000).toISOString().slice(0, 10);
  const doc = asSent({ format: 1, kind: "etiuda-desk-stats", desk: desk.name, engine: "test", period: { from: day(((days && days.last) || 0) + 29), to: day((days && days.last) || 0) }, sync: day((days && days.last) || 0) + " " + sync, cards: [{ id: card, n, at: day(((days && days.last) || 0) + 1) }],
    intents: [], misses: 1, langs: { en: n }, since: day((days && days.since) || 29), pairs: [], catalog: { id: w.id, rev: 1 }, hash: "h", sig: { alg: "Ed25519", keyId: desk.id } });
  doc.sig.value = crypto.sign(null, Engine.statsRules().statsAnswerSignedBytes(doc), desk.secret).toString("hex");
  const lead = (await Team.heldTeam(t.mirror, { key: w.key })).team.lead;
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, JSON.stringify(Engine.statsRules().sealStatsLead(lead.stats || lead.box, t.id, lead.keyId, desk.id, JSON.stringify(doc))) + "\n");
}
const cardOf = (w) => Pub.readProject(w.dir).draft.cards[0].id;
/* A desk taken off `t`, as the removal keeps it: what it had written until then. */
const takenOff = (t, desk) => { const files = {}; const at = path.join(t.mirror, "desks", desk.id); for (const n of fs.existsSync(at) ? fs.readdirSync(at) : []) files["desks/" + desk.id + "/" + n] = sha(fs.readFileSync(path.join(at, n)));
  return { [desk.id]: { key: desk.key, name: desk.name, at: 0, files } }; };

await leg("ct10", async () => {
  const w = await world("ct10", 2), [a, b] = w.teams;
  for (const t of w.teams) await add(w, t);
  await press(w);
  settled(w, a);
  const order = (more) => ({ ["0".repeat(31) + "1"]: Object.assign({ kind: "out", team: b.id, into: null, name: "Team 2", to: "Nia Holm", total: 3, taken: 0, at: Date.now(), seen: Date.now(), whole: true, persons: [] }, more || {}) });
  const given = Move.teamsGiven(order(), Date.now()), some = Move.teamsGiven(order({ whole: false }), Date.now());
  fs.rmSync(path.join(b.mirror, projectOf(w.dir).fileName));
  const changed = Studio.setGiven(w.projects, given, here(w));
  await Studio.addCard(w.dir, w.shelf, "Second card", "Another answer.");
  const none = await again(w), r = await press(w), shown = (await Studio.openProject(w.dir, here(w))).project.teams.map((t) => t.team);
  check(given.given.join() === b.id && !given.final.length && !some.given.length && changed.length === 1 && !none.length && r.rev === 2 && r.teams.length === 1 && revAt(w, a) === 2 && revAt(w, b) === 0 && shown.join() === a.id
    && Move.teamView(order(), b.id, Date.now()).gone.to === "Nia Holm", "ct10 a team going to another leader leaves the list, is sent nothing it was owed, and a publish passes it by", [given, some, changed, none, r.teams, shown]);
  settled(w, a);
  Studio.setGiven(w.projects, { given: [], final: [] }, here(w));
  const back = await again(w);
  check(back.length === 1 && back[0].team === b.id && back[0].written && revAt(w, b) === 2 && On.teamsOf(projectOf(w.dir)).length === 2, "ct10 put back, it is sent the revision the other has", [back, projectOf(w.dir).teams]);
  const done = Move.teamsGiven(order({ into: "t-" + "f".repeat(16) }), Date.now());
  Studio.setGiven(w.projects, done, here(w));
  const p = projectOf(w.dir), o = await Studio.openProject(w.dir, here(w));
  check(done.final.join() === b.id && p.teams.length === 1 && p.teams[0].team === a.id && o.draft.cards.length === 2, "ct10 once the new leader has it its row is gone, and every reply is here", p.teams);
});

await leg("ct11", async () => {
  const w = await world("ct11", 2), [a, b] = w.teams, mover = newDesk("Mira Vale"), ann = newDesk("Ann Reed"), ben = newDesk("Ben Cole");
  for (const t of w.teams) await add(w, t);
  await press(w);
  for (const t of w.teams) settled(w, t);
  await seat(w, b, mover, true); await seat(w, a, ann, true); await seat(w, b, ben, true);
  const card = cardOf(w), edit = (d) => { d.cards.find((c) => c.id === card).body.en = "The answer, reworded."; };
  await propose(w, a, mover, edit); await propose(w, b, mover, edit);
  const removed = { byTeam: { [a.id]: takenOff(a, mover) } }, look = async () => (await Studio.listProposals(w.dir, here(w, { removed, key: w.key }))).proposals.filter((p) => p.desk);
  const one = await look();
  check(one.length === 1 && one[0].team.id === b.id && one[0].team.name === "Team 2" && one[0].desk.id === mover.id, "ct11 a person who moved is one row, from the team they are on", one.map((p) => [p.file, p.team, p.refusal]));
  await propose(w, a, ann, edit); await propose(w, b, ben, edit);
  const three = await look(), of = (d) => three.find((p) => p.desk.id === d.id);
  check(three.length === 3 && of(ann).team.id === a.id && of(ben).team.id === b.id && three.every((p) => p.pending === 1), "ct11 each row names its own team", three.map((p) => [p.desk.name, p.team, p.pending]));
  const opened = await Studio.openProposal(w.dir, of(ann).file, here(w, { removed, key: w.key }));
  check(opened.team && opened.team.id === a.id, "ct11 so does the one that is opened", opened.team);
  await Studio.decideProposal(w.dir, of(ann).file, { [opened.changes[0].key]: "accept" }, undefined, undefined, here(w));
  const after = await look();
  const r = await press(w);
  check(after.every((p) => p.pending === 0) && r.teams.every((t) => t.written) && revAt(w, a) === 2 && revAt(w, b) === 2 && Pub.archivedCatalog(w.dir, Pub.editionsIn(w.dir)[1]).cards[0].body.en === "The answer, reworded.",
    "ct11 one answer to the same change from a desk of each team leaves neither waiting, and both teams get it", [after.map((p) => [p.desk.name, p.pending]), r.teams]);
});

await leg("ct12", async () => {
  const w = await world("ct12", 2), [a, b] = w.teams, mover = newDesk("Mira Vale"), ann = newDesk("Ann Reed");
  for (const t of w.teams) await add(w, t);
  await press(w);
  await seat(w, a, ann, true); await seat(w, b, mover, true);
  const card = cardOf(w);
  await answers(w, a, ann, card, 5, "09:00"); await answers(w, a, mover, card, 4, "08:00"); await answers(w, b, mover, card, 7, "09:00");
  const s = await Studio.statsFor(w.dir, here(w, { key: w.key, passphrase: PASS, removed: { byTeam: { [a.id]: takenOff(a, mover) } } }));
  const rows = s.rows.map((r) => r.person + " " + r.team).sort(), uses = (s.views && s.views.team && s.views.team.uses) | 0;
  check(!s.refusal && rows.join() === ["Ann Reed " + a.id, "Mira Vale " + b.id].join(), "ct12 every answer names its team, and a person who moved is counted once, on the team they are on", [s.refusal, rows, s.refused, s.removedLeft]);
  check(s.teams.length === 2 && s.teams.map((t) => t.uses).join() === "5,7" && uses === 12 && s.teams.map((t) => t.name).join() === "Team 1,Team 2", "ct12 and the teams' figures add up to the total", [s.teams, uses]);
  /* What a desk sends the team it moved to begins the day it joined, so the days before are in its last answer to the one it left alone. */
  await answers(w, a, mover, card, 4, "08:00", { last: 10, since: 39 }); await answers(w, b, mover, card, 7, "09:00", { since: 9 });
  const ada = "a".repeat(64), people = { of: { [b.id]: { [mover.id]: ada } }, said: { [ada]: { name: "Mira Vale", address: "" } } };
  const m = await Studio.statsFor(w.dir, here(w, { key: w.key, passphrase: PASS, removed: { byTeam: { [a.id]: takenOff(a, mover) } }, people, who: ada }));
  check(m.teams.map((t) => t.uses).join() === "9,7" && m.views.team.uses === 16 && m.views.answers.own === 2 && m.people.length === 1 && m.people[0].uses === 7 && m.who.views.team.uses === 7,
    "ct12 days counted for the team they left and for the one they joined are both in the catalog's figures, one computer, and only the second in the person's", [m.teams, m.views.team, m.views.answers.own, m.people]);
  await answers(w, a, mover, card, 4, "00:01", { last: 9, since: 38 });
  const n = await Studio.statsFor(w.dir, here(w, { key: w.key, passphrase: PASS, removed: { byTeam: { [a.id]: takenOff(a, mover) } } }));
  check(n.teams.map((t) => t.uses).join() === "9,7" && n.views.team.uses === 16, "ct12 a desk that joined on the day its last answer was sent keeps its earlier days", [n.teams, n.views.team]);
});

/* The leader's other computer: everything of `w`, with its own copy of each team's place. */
function otherComputer(w, tag) {
  const ud = path.join(SCRATCH, tag), at = (p) => path.join(ud, path.relative(w.ud, p));
  clearScratch(ud);
  fs.cpSync(w.ud, ud, { recursive: true });
  const o = Object.assign({}, w, { ud, projects: at(w.projects), key: at(w.key), tf: at(w.tf), dir: at(w.dir), teams: w.teams.map((t) => Object.assign({}, t, { mirror: at(t.mirror) })) });
  putProject(o.dir, { teams: projectOf(o.dir).teams.map((r) => Object.assign({}, r, { folder: at(r.folder) })) });
  return o;
}
const fileAt = (w, t) => path.join(t.mirror, projectOf(w.dir).fileName);
const said = (w, t) => On.teamsShown(projectOf(w.dir)).find((x) => x.team === t.id);

await leg("ct13", async () => {
  const w = await world("ct13", 2), [a, b] = w.teams;
  for (const t of w.teams) await add(w, t);
  await press(w);
  for (const t of w.teams) settled(w, t);
  const z = otherComputer(w, "ct13b");
  await Studio.addCard(w.dir, w.shelf, "Here", "Written on this computer.");
  await Studio.addCard(z.dir, z.shelf, "There", "Written on the other computer.");
  const mine = await press(w), theirs = await press(z);
  /* The server took the other computer's for the first team and this one's for the second. */
  fs.copyFileSync(fileAt(z, z.teams[0]), fileAt(w, a));
  const was = sha(fs.readFileSync(fileAt(w, a))), tried = await again(w);
  settled(w, b);
  const next = await again(w), other = Pub.elsewhereIn(w.dir);
  check(mine.rev === 2 && theirs.rev === 2 && sha(fs.readFileSync(fileAt(w, a))) === was && tried.concat(next).every((x) => !x.written) && said(w, a).why === "other" && said(w, a).owed,
    "ct13 another computer's revision of the same number is never written over by the retry, and the row says the team has another", [mine.rev, theirs.rev, tried, next, said(w, a)]);
  check(!said(w, b).owed && said(w, b).rev === 2 && Pub.sentIn(w.dir).length === 2 && other.length === 1 && other[0].rev === 2 && fs.readFileSync(path.join(other[0].at, "catalog.ec"), "utf8").includes("Written on the other computer."),
    "ct13 the team that has this computer's keeps it as sent, and the other's text is kept in the Archive", [said(w, b), Pub.sentIn(w.dir), other]);
  const r = await press(w);
  for (const t of w.teams) settled(w, t);
  check(r.rev === 3 && w.teams.every((t) => revAt(w, t) === 3 && !said(w, t).owed && !said(w, t).why), "ct13 publishing again gives both the next number", [r.rev, w.teams.map((t) => said(w, t))]);
});

await leg("ct14", async () => {
  /* Neither team has this computer's: the first has the other's, further on, and the second has none. A publish that finds it there says so too. */
  const w = await world("ct14", 2), [a, b] = w.teams;
  for (const t of w.teams) await add(w, t);
  await press(w);
  for (const t of w.teams) settled(w, t);
  const z = otherComputer(w, "ct14b"), old = fs.readFileSync(fileAt(w, b));
  await Studio.addCard(w.dir, w.shelf, "Here", "Written on this computer.");
  await press(w);
  await press(z); await Studio.addCard(z.dir, z.shelf, "There", "Written on the other computer."); await press(z);
  /* As the sync leaves the first team's place: the other's file, and this computer's set aside beside it. */
  fs.copyFileSync(fileAt(w, a), fileAt(w, a).replace(/\.ec$/, " (conflicted copy 1).ec"));
  fs.copyFileSync(fileAt(z, z.teams[0]), fileAt(w, a)); fs.writeFileSync(fileAt(w, b), old);
  await again(w);
  check(revAt(w, a) === 3 && revAt(w, b) === 1 && said(w, a).why === "other" && said(w, b).why === "again",
    "ct14 a further revision stands too, and a team with neither waits for the next publish and not for a retry", [revAt(w, a), revAt(w, b), said(w, a), said(w, b)]);
});

await leg("ct16", async () => {
  /* The other computer added the second team and published there first; this one adds it too, with its own revision of that number. */
  const w = await world("ct16", 2), [a, b] = w.teams;
  await add(w, a); await press(w); settled(w, a);
  const z = otherComputer(w, "ct16b");
  await add(z, z.teams[1]);
  await Studio.addCard(z.dir, z.shelf, "There", "Written on the other computer."); await press(z);
  await Studio.addCard(w.dir, w.shelf, "Here", "Written on this computer."); await press(w); settled(w, a);
  fs.copyFileSync(fileAt(z, z.teams[1]), fileAt(w, b));
  const was = sha(fs.readFileSync(fileAt(w, b)));
  await add(w, b);
  const now = said(w, b);
  await again(w);
  check(sha(fs.readFileSync(fileAt(w, b))) === was && now.why === "other" && now.owed && said(w, b).why === "other",
    "ct16 a team added that already has another computer's revision keeps it, and its row says so from the start", [now, said(w, b)]);
});

await leg("ct15", async () => {
  /* A team that joins, and one that is given back, while a publish is writing: the act's own record is put in at a write of the publish. */
  const during = async (w, at, act) => {
    const real = fs.renameSync;
    let done = false;
    fs.renameSync = function (from, to) {
      const out = real.apply(this, arguments);
      if (!done && at(String(to))) { done = true; act(); }
      return out;
    };
    try { return await press(w); } finally { fs.renameSync = real; if (!done) throw new Error("the act was never made"); }
  };
  const w = await world("ct15", 2), [a, b] = w.teams;
  await add(w, a); await press(w); settled(w, a);
  const before = projectOf(w.dir);
  await add(w, b);
  const joined = projectOf(w.dir);
  fs.writeFileSync(path.join(w.dir, "project.json"), JSON.stringify(before, null, 1) + "\n");
  await Studio.addCard(w.dir, w.shelf, "Second", "Another answer.");
  const r = await during(w, (to) => path.basename(path.dirname(to)) === "archive", () => putProject(w.dir, { teams: joined.teams, left: "set meanwhile" }));
  check(r.rev === 2 && row(w, b) && row(w, b).folder && row(w, a).owed.length === 1 && projectOf(w.dir).left === "set meanwhile", "ct15 a team added while a publish runs keeps its row", projectOf(w.dir).teams);
  settled(w, a);
  const got = await again(w);
  check(got.length === 1 && got[0].team === b.id && got[0].written && revAt(w, b) === 2, "ct15 and is sent the revision that went out meanwhile", [got, revAt(w, b)]);
  settled(w, b);
  Studio.setGiven(w.projects, { given: [b.id], final: [] }, here(w));
  await Studio.addCard(w.dir, w.shelf, "Third", "One more answer.");
  const back = await during(w, (to) => to === fileAt(w, a), () => Studio.setGiven(w.projects, { given: [], final: [] }, here(w)));
  settled(w, a);
  const then = await again(w);
  check(back.rev === 3 && !!row(w, b) && then.length === 1 && then[0].written && revAt(w, b) === 3, "ct15 a team given back while a publish runs stays on the list and gets that revision", [projectOf(w.dir).teams, then]);
});

await leg("ct17", async () => {
  const w = await world("ct17", 1), [a] = w.teams;
  await add(w, a);
  await press(w);
  settled(w, a);
  const z = otherComputer(w, "ct17b");
  await Studio.addCard(w.dir, w.shelf, "Here", "Written on this computer.");
  await Studio.addCard(z.dir, z.shelf, "There", "Written on the other computer.");
  await press(w); await press(z);
  fs.copyFileSync(fileAt(z, z.teams[0]), fileAt(w, a));
  await again(w);
  const eds = Studio.archiveTimeline(w.dir).editions, theirs = eds.find((e) => e.elsewhere);
  const before = Studio.archiveTimeline(w.dir).editions.filter((e) => e.unsent).length;
  const told = theirs ? (await Studio.archiveStory(w.dir, theirs.edition)).story[theirs.edition] : null;
  const said17 = told ? told.items.filter((x) => x.kind === "reply").map((x) => [x.how, x.title.en]) : null;
  const left = Studio.archiveStory(w.dir);
  check(before === 1 && JSON.stringify(said17) === JSON.stringify([["new", "There"]]) && theirs && !(await left).left.includes(theirs.edition),
    "ct17 the other computer's revision is told against the one the team had, so nothing the team never saw is said taken away", { before, said17 });
});

/* A HARD STOP AFTER ANY ONE WRITE: from the `n`th on, the disk takes nothing more, so what the process still runs leaves no trace. False where the act
   ended before it. */
const WRITES = ["openSync", "writeSync", "writeFileSync", "renameSync", "mkdirSync", "rmSync", "rmdirSync", "unlinkSync", "copyFileSync", "appendFileSync"];
async function stoppedAfter(n, act) {
  const real = Object.fromEntries(WRITES.map((k) => [k, fs[k]])), err = process.stderr.write;
  let made = 0;
  for (const k of WRITES) fs[k] = function (...a) {
    if (k === "openSync" && !/[wax+]/.test(String(a[1] || "r"))) return real[k].apply(this, a);
    if (made >= n) throw Object.assign(new Error("the computer stopped"), { code: "ESTOP" });
    made++;
    return real[k].apply(this, a);
  };
  process.stderr.write = () => true;
  try { await act(); } catch { /* the stop */ } finally { Object.assign(fs, real); process.stderr.write = err; }
  return made >= n;
}
/* A lock the stop left is past its time by the next start. */
const oldLocks = (dir) => { for (const e of fs.readdirSync(dir, { recursive: true, withFileTypes: true })) if (e.isDirectory() && e.name.endsWith(".lock")) fs.utimesSync(path.join(e.parentPath, e.name), new Date(0), new Date(0)); };

await leg("ct19", async () => {
  /* A press names the revision it made, for the window to know its own after a stop: sent, still on its way, or, beaten to its number, not at all. */
  const w = await world("ct19", 1), [a] = w.teams, of = async () => (await Studio.publishPlan(w.dir, here(w))).presses;
  await add(w, a);
  await press(w, { press: "p-1" });
  const going = await of();
  settled(w, a);
  const went = await of(), z = otherComputer(w, "ct19b");
  await Studio.addCard(w.dir, w.shelf, "Here", "Written on this computer.");
  await Studio.addCard(z.dir, z.shelf, "There", "Written on the other computer.");
  await press(w, { press: "p-2" }); await press(z, { press: "p-3" });
  const both = await of();
  fs.copyFileSync(fileAt(z, z.teams[0]), fileAt(w, a));
  await again(w);
  const beaten = await of();
  check(JSON.stringify([going, went, both, beaten]) === JSON.stringify([{ "p-1": "owed" }, { "p-1": "sent" }, { "p-1": "sent", "p-2": "owed" }, { "p-1": "sent" }]),
    "ct19 the plan says which presses of this computer went out, which are on their way, and names none that another computer came before", [going, went, both, beaten]);
});

await leg("ct18", async () => {
  for (const first of [true, false]) {
    const w = await world(first ? "ct18a" : "ct18b", 2), [a, b] = w.teams, other = { offer: "ab".repeat(16), team: "t-" + "9".repeat(16), name: "Partner", leader: "Ann", state: "on" };
    await add(w, a); await add(w, b);
    if (!first) { await press(w); for (const t of w.teams) settled(w, t); }
    putProject(w.dir, { others: [other] });
    await Studio.addCard(w.dir, w.shelf, "One more", "Another answer.");
    const from = first ? 0 : 1, snap = w.ud + ".kept", total = (await Studio.changedSince(w.dir)).total, wrong = [], ends = new Set();
    clearScratch(snap); fs.cpSync(w.ud, snap, { recursive: true });
    let n = 0;
    for (; n < 400; n++) {
      clearScratch(w.ud); fs.cpSync(snap, w.ud, { recursive: true });
      const cut = await stoppedAfter(n, () => press(w));
      oldLocks(w.ud);
      await Studio.openProject(w.dir, here(w));
      await again(w);
      const p = projectOf(w.dir), plan = await Studio.publishPlan(w.dir, here(w)), at = w.teams.map((t) => revAt(w, t));
      const rings = w.teams.every((t) => { try { return JSON.parse(fs.readFileSync(path.join(t.mirror, "etiuda-ring.json"), "utf8")).keys.some((k) => k.catalog === w.id); } catch { return false; } });
      const seen = { n, at, rev: p.rev | 0, archive: archived(w), total: (await Studio.changedSince(w.dir)).total, listed: (await Studio.changesSince(w.dir)).list.filter((e) => e.n > 0).length, day: !!p.published, left: p.publishing, owed: On.owedOf(On.othersOf(p)[0]).length, says: plan.rev, rings: rings || from === at[0] };
      const old = at.every((r) => r === from) && seen.rev === from && seen.archive === from && seen.total === total && seen.listed && !seen.owed && seen.says === from;
      const out = at.every((r) => r === from + 1) && seen.rev === from + 1 && seen.archive === from + 1 && seen.total === 0 && !seen.listed && seen.day && seen.owed === 1 && seen.says === from + 1 && rings;
      ends.add(old ? "old" : out ? "out" : "neither");
      if (!(old || out) || seen.left !== undefined) wrong.push(seen);
      if (!cut) break;
    }
    check(!wrong.length && ends.has("old") && ends.has("out") && n > 20 && n < 400,
      "ct18 " + (first ? "a first" : "a later") + " publish stopped after any one of its writes leaves, once Studio is open again, the state before it or the revision at every team", { n, ends: [...ends], wrong: wrong.slice(0, 6), of: wrong.length });
  }
});

await leg("ct20", async () => {
  /* The revision is out and every team has it, and Studio stopped before its last mark. */
  const cut = async (tag) => {
    const w = await world(tag, 1), [a] = w.teams;
    await add(w, a);
    w.card = (await Studio.addCard(w.dir, w.shelf, "Edited", "Before.")).card.id;
    await Studio.saveCard(w.dir, w.card, { body: { en: "Published." } });
    await Pub.publishFull(here(w, { project: w.dir, places: [{ team: a.id, folder: a.mirror }], key: w.key, passphrase: PASS, marksAfter: true }));
    settled(w, a);
    return w;
  };
  const plan = async (w) => Studio.publishPlan(w.dir, here(w)), own = async (w) => (await Studio.changesSince(w.dir)).list.filter((e) => e.n > 0);
  const w = await cut("ct20a"), stood = projectOf(w.dir).publishing;
  await Studio.openProject(w.dir, here(w));
  const opened = { left: projectOf(w.dir).publishing, day: !!projectOf(w.dir).published, listed: (await own(w)).length };
  await Studio.addCard(w.dir, w.shelf, "Later", "Written after.");
  await plan(w);
  const kept = (await own(w)).map((e) => e.cards[0].now.title.en);
  check(stood && opened.left === undefined && opened.day && opened.listed === 0 && kept.join() === "Later",
    "ct20 a publish cut off before its last mark is finished as the catalog is opened, and what is written after stays on the list of changes", { stood, opened, kept });
  /* The same where the open could not finish it: only what the revision holds leaves the list. */
  const z = await cut("ct20b");
  await Studio.saveCard(z.dir, z.card, { body: { en: "Written after." } });
  await Studio.addCard(z.dir, z.shelf, "Later", "Written after too.");
  await plan(z);
  const left = await own(z), names = left.map((e) => e.cards[0].now.title.en).join(), first = left.find((e) => e.cards[0].id === z.card);
  if (first) await Studio.undoChange(z.dir, first.n);
  const text = Pub.readProject(z.dir).draft.cards.find((c) => c.id === z.card).body.en;
  check(names === "Later,Edited" && text === "Published." && projectOf(z.dir).publishing === undefined,
    "ct20 no edit made after the publish leaves the list with it, and its Undo goes back to the published text", { names, text });
});

await leg("ct21", async () => {
  /* The team's place takes nothing, so the publish is refused; the computer stops after any one write of taking it back. */
  const w = await world("ct21", 1), [a] = w.teams;
  await add(w, a); await press(w); settled(w, a);
  await Studio.addCard(w.dir, w.shelf, "One more", "Another answer.");
  const snap = w.ud + ".kept", open = fs.openSync, wrong = [];
  clearScratch(snap); fs.cpSync(w.ud, snap, { recursive: true });
  let after = 0;
  for (let n = 0; n < 400; n++) {
    clearScratch(w.ud); fs.cpSync(snap, w.ud, { recursive: true });
    let refused = 0;
    fs.openSync = function (f, ...rest) { if (String(f).startsWith(a.mirror) && /\.ec\./.test(String(f))) { refused++; throw Object.assign(new Error("no space"), { code: "ENOSPC" }); } return open.call(fs, f, ...rest); };
    let stopped = false;
    try { stopped = await stoppedAfter(n, () => press(w)); } finally { fs.openSync = open; }
    const back = refused > 0 && archived(w) === 1;
    oldLocks(w.ud);
    await Studio.openProject(w.dir, here(w));
    const p = projectOf(w.dir), seen = { n, rev: p.rev, left: p.publishing, archive: archived(w), owed: On.owedOf(row(w, a)).length, listed: (await Studio.changesSince(w.dir)).list.filter((e) => e.n > 0).length };
    if (back) { after++; if (seen.rev !== 1 || seen.left !== undefined || seen.archive !== 1 || seen.owed || !seen.listed) wrong.push(seen); }
    if (!stopped) break;
  }
  check(after > 2 && !wrong.length, "ct21 a refused publish stopped while it is taken back is never taken for one that went out", { after, wrong: wrong.slice(0, 5) });
});

const EXPECTED = 49;
if (!ONLY && asserted !== EXPECTED) { failed++; process.stderr.write("  FAIL expected " + EXPECTED + " checks and made " + asserted + "\n"); }
process.stdout.write(asserted + " checks, " + failed + " failed\n");
process.exitCode = failed ? 1 : 0;
