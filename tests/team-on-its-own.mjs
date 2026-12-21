/* A TEAM IS MADE ON ITS OWN, NOT THROUGH A CATALOG (findings 29 and 31 of the pair of 24 November).
 *
 *     node tests/team-on-its-own.mjs
 *
 * gate-kind: node
 *
 * The specification as ruled: a team is made on its own, and a catalog is put on a team afterwards. The findings: it was found out that
 * there is no way to create a team in Studio if there is no catalog; and creating a team kept asking about a catalog,
 * as if a catalog were a prerequisite for creating a team.
 *
 * ton1  startRelayTeam with no catalog writes a sealed relay team that lists none, into the mirror, and touches no project
 * ton2  undoRelayTeam with no catalog takes that team file and its mirror folder back
 * ton3  through the shell's studio:team-new: a signed-in lead with a relay grant makes a team with no catalog open, the team lists
 *       none, teams.json keeps it, no project is touched; a second and a third press make a second and a third
 * tib8  a team with no catalog draws the established page (Roster, Members, Asking to join, the invitation, Who can read what you publish), with
 *       no summary panel, no relay team id and no signing key's print (the owner's ruling, "the team page has one shape")
 * tib9  a team with a catalog shows no signing key's print
 * tib10 Settings, Teams and keys ends in Technical details: each led team's relay address and team id, and Copy for support copies them as text
 * tib11 the Members and Asking to join tables draw no Key column (the owner's ruling)
 * tib12 the Team page draws no line naming the relay under its tabs (the owner's ruling), either shape, EN and PL
 * ton16 past three, a fourth and a fifth press make a fourth and a fifth team: no count of teams refuses (the owner's ruling:
 *       "three teams per Studio go"). MOVED from ton3, whose last clause was "past three the limit's sentence refuses".
 * ton4  through the shell: a Studio with no signing key refuses in the key's sentence and writes nothing
 * ton5  Team with no team and no catalog in the Library offers Make a team (team-new), and says nothing of a catalog
 * ton6  Team with no team and one catalog offers the same press, and not that catalog's own page (no Publishing row, no folder)
 * ton7  Team with no team and two catalogs asks no question about a catalog: no list of catalogs, no team-start-at
 * ton8  Team with a team offers Make another team with no catalog in the Library, and with every catalog on a team
 * ton9  Make a team asks nothing: with no catalog open its press makes the team through teamNew, sending no name, and lands on that
 *       team; a refusal opens the team bubble saying it, with Close and no field
 * ton10 the Overview with no catalog says no catalog comes first, and offers Make a team
 * ton11 Polish: the same screens say Utwórz zespół and carry no English
 *
 * Publishing in the clear to a plain folder is retired (findings 26, 28 and 32):
 * ton14 a catalog's own page with no team: Make a team makes one and the page stays the catalog's, listing the new team with a press to put it on
 * ton13 no sentence of the retired folder mechanics stands in ui/app.js or ui/lang.js, and a team's page carries no Publishing switch
 * ton15 startRelayTeam and undoRelayTeam take no catalog: given a catalog's folder each refuses in its own words and writes nothing, and the same call with no
 *       catalog goes through (the project branch of both, and takeBackCarried with it, are retired 2026-11-26; a catalog joins a team by chooseTeam alone)
 */
import "./reg-stand-on.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as Sign from "../src/sign.mjs";
import * as Team from "../src/team.mjs";
import * as Store from "../src/team-store.mjs";
import * as Relay from "../src/relay.mjs";
import * as Studio from "../src/studio.mjs";
import { clearScratch } from "./scratch.mjs";
import { seatEnv, keyConfirmed } from "./seated.mjs";
import { uiCode } from "./ui-code.mjs";
import { cacheMark, dropSince } from "./cache-drop.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "team-on-its-own");
const nodeRequire = createRequire(import.meta.url);
const NL = "\n";
const PASS = "harbour-lamp-passphrase";
const ONLY = process.env.TEAM_ON_ITS_OWN_ONLY || "";

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + NL);
  else { failed++; process.stderr.write("  FAIL " + line + NL); }
}
async function leg(id, fn) {
  if (ONLY && id !== ONLY) return;
  try { await fn(); }
  catch (err) { check(false, id + " (threw: " + String(err && err.message || err).split(NL)[0].slice(0, 240) + ")"); }
}
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
function snap(dirs) {
  const out = {};
  const walk = (d, rel) => {
    let ents = [];
    try { ents = fs.readdirSync(d, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      const p = path.join(d, e.name), r = rel ? rel + "/" + e.name : e.name;
      if (e.isDirectory()) walk(p, r); else out[r] = sha(fs.readFileSync(p));
    }
  };
  for (const [k, d] of Object.entries(dirs)) walk(d, k);
  return JSON.stringify(out);
}
const TEST_VAULT = {
  isEncryptionAvailable: () => true, available: () => true,
  seal: (t) => Buffer.from("sealed:" + Buffer.from(String(t), "utf8").reverse().toString("hex"), "utf8"),
  open: (b) => { const t = Buffer.from(b).toString("utf8"); if (!t.startsWith("sealed:")) throw new Error("not sealed here"); return Buffer.from(t.slice(7), "hex").reverse().toString("utf8"); },
  encryptString: (s) => Buffer.from("sealed:" + Buffer.from(String(s), "utf8").reverse().toString("hex"), "utf8"),
  decryptString: (b) => { const t = Buffer.from(b).toString("utf8"); if (!t.startsWith("sealed:")) throw new Error("not sealed here"); return Buffer.from(t.slice(7), "hex").reverse().toString("utf8"); },
};

/* A Studio with a signing key and one catalog, and nothing else: no team, no folder. */
async function world(tag) {
  const ud = path.join(SCRATCH, tag);
  clearScratch(ud);
  const projects = path.join(ud, "projects");
  fs.mkdirSync(projects, { recursive: true });
  const keyPath = path.join(ud, Sign.KEY_FILE);
  fs.writeFileSync(keyPath, JSON.stringify(await Sign.makeKeyFile({ passphrase: PASS }), null, 1) + NL);
  const keyDoc = Sign.readKeyFile(keyPath);
  const dir = (await Studio.newProject(projects, "Alpha", [{ code: "en", name: "English" }])).dir;
  const shelf = (await Studio.addTag(dir, "shelf", { en: "General" })).tag.id;
  await Studio.addCard(dir, shelf, "Alpha card", "The answer, in full.");
  return { ud, projects, keyPath, keyDoc, dir, tf: Store.teamsFile(ud) };
}
/* The team a lead's first press makes, as the shell prepares it before the thread is asked. */
function teamKit(w) {
  const rt = Relay.relayId(), teamId = "t-" + crypto.randomBytes(8).toString("hex"), teamKey = crypto.randomBytes(32);
  Store.keepTeamKey(w.tf, TEST_VAULT, teamId, 1, teamKey);
  const mirror = Store.keepRelay(w.tf, teamId, rt, Relay.RELAY_URL);
  return { rt, teamId, mirror, teamKeys: { [teamId]: { 1: teamKey } } };
}
const startOpts = (w, k) => ({ key: w.keyPath, passphrase: PASS, teamId: k.teamId, rt: k.rt, url: Relay.RELAY_URL, mirror: k.mirror, teamKeys: k.teamKeys, userData: w.ud });

// ---- the shell, under a stub electron (as tests/team-choose.mjs loadShell) -------------------------------------------------------
async function loadShell(ud, thread, more) {
  const Module = nodeRequire("node:module");
  const main = path.join(ROOT, "shell", "main.js"), ui = path.join(ROOT, "ui", "index.html");
  const got = { handlers: {}, windows: [], clip: [] };
  class Win {
    constructor() { this.webContents = { id: 1, on() {}, once() {}, send() {}, setWindowOpenHandler() {}, getURL: () => pathToFileURL(ui).href }; got.windows.push(this); }
    on() {} once() {} isDestroyed() { return false; } isMaximized() { return false; } isMinimized() { return false; }
    close() {} focus() {} restore() {} loadFile() {} show() {} showInactive() {} setMinimumSize() {}
  }
  const electron = {
    app: { commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} }, getPath: () => ud, getVersion: () => "0.0.0",
      getLocale: () => "en-GB", requestSingleInstanceLock: () => true, whenReady: () => Promise.resolve(), on() {}, quit() {}, exit() {} },
    BrowserWindow: Object.assign(Win, { fromWebContents: () => got.windows[0] || null, getAllWindows: () => got.windows }),
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) },
    dialog: { showMessageBox: () => Promise.resolve({ response: 0 }), showOpenDialog: () => Promise.resolve({ canceled: true, filePaths: [] }),
      showSaveDialog: () => Promise.resolve({ canceled: true, filePath: "" }) },
    nativeTheme: { themeSource: "system", shouldUseDarkColors: false }, clipboard: { writeText: (t) => { got.clip.push(String(t)); } }, safeStorage: TEST_VAULT,
    screen: { getAllDisplays: () => [], getPrimaryDisplay: () => ({}), on() {}, removeListener() {} },
    session: { defaultSession: { setPermissionRequestHandler() {}, setPermissionCheckHandler() {}, setDevicePermissionHandler() {},
      setSpellCheckerLanguages() {}, setSpellCheckerDictionaryDownloadURL() {}, setSpellCheckerEnabled() {} } },
    shell: { openPath: () => Promise.resolve(""), trashItem: () => Promise.resolve() },
    ipcMain: { handle: (ch, fn) => { got.handlers[ch] = fn; }, on() {} },
    net: { fetch: () => Promise.reject(new Error("network forbidden")) },
  };
  const quiet = { on() {}, unref() {}, kill() {}, pid: 0, stdout: { on() {} }, stderr: { on() {} }, stdin: { end() {}, write() {} } };
  const cp = { execFileSync: () => "", execSync: () => "", spawnSync: () => ({ status: 0, stdout: "", stderr: "" }), execFile: () => quiet, spawn: () => quiet, exec: () => quiet, fork: () => quiet };
  const env = Object.assign({ STUDIO_NO_PROXY_SERVER: "off", STUDIO_TEST_OFFSCREEN: "1", STUDIO_KEY_PASSPHRASE: PASS,
    STUDIO_PROJECTS: path.join(ud, "projects"), STUDIO_SIGNING_KEY: path.join(ud, Sign.KEY_FILE), STUDIO_TEST_RELAY_SYNC: "none" }, more || {});
  const was = {};
  Object.assign(env, await seatEnv(ud, true, (more || {})), (more || {}));
  for (const k of Object.keys(env)) { was[k] = process.env[k]; process.env[k] = env[k]; }
  const load = Module._load, before = cacheMark();
  const dropCache = () => dropSince(before, main);
  Module._load = function (req) {
    if (req === "electron") return electron;
    if (req === "node:child_process" || req === "child_process") return cp;
    if (/studio-thread\.cjs$/.test(req)) return { call: async (verb, ...a) => thread(verb, ...a) };
    return load.apply(this, arguments);
  };
  const restore = () => { Module._load = load; dropCache(); for (const k of Object.keys(was)) { if (was[k] === undefined) delete process.env[k]; else process.env[k] = was[k]; } };
  try {
    dropCache();
    const shell = nodeRequire(main);
    const event = { senderFrame: { parent: null, url: pathToFileURL(ui).href }, sender: got.windows[0] && got.windows[0].webContents };
    return { shell, clip: got.clip, has: (ch) => typeof got.handlers[ch] === "function",
      ask: async (ch, ...a) => { const fn = got.handlers[ch]; if (!fn) throw new Error("no handler for " + ch); keyConfirmed(shell, ch); return fn(event, ...a); },
      done: async () => { try { if (shell.endRelay) await Promise.race([shell.endRelay(), new Promise((r) => setTimeout(r, 3000))]); } catch { /* exit stops it */ } restore(); } };
  } catch (err) { restore(); throw err; }
}
const studioThread = (verb, ...a) => { if (typeof Studio[verb] === "function") return Studio[verb](...a); throw new Error("no verb " + verb); };
const said = (r) => JSON.stringify(r || "");

// ---- the legs ----------------------------------------------------------------------------------------------------------------------
await leg("ton1", async () => {
  const w = await world("ton1"), k = teamKit(w);
  const project = fs.readFileSync(path.join(w.dir, "project.json"), "utf8"), tree = snap({ dir: w.dir });
  const r = await Studio.startRelayTeam(null, startOpts(w, k));
  const held = (await Team.heldTeam(k.mirror, { key: w.keyPath })).team;
  const ok = !!held && held.id === k.teamId && Array.isArray(held.catalogs) && held.catalogs.length === 0 && held.sealed === true
    && !!held.channel && held.channel.kind === "relay" && held.channel.rt === k.rt
    && !!r && !!r.team && r.team.id === k.teamId && snap({ dir: w.dir }) === tree && fs.readFileSync(path.join(w.dir, "project.json"), "utf8") === project;
  if (!ok) process.stderr.write("ton1 " + said({ held: held && { id: held.id, catalogs: held.catalogs, sealed: held.sealed, channel: held.channel }, reply: r && r.team && r.team.id }) + NL);
  check(ok, "ton1 startRelayTeam with no catalog writes a sealed relay team that lists none into the mirror, and no project is touched");
});

await leg("ton2", async () => {
  const w = await world("ton2"), k = teamKit(w);
  await Studio.startRelayTeam(null, startOpts(w, k));
  const had = fs.existsSync(Team.teamPath(k.mirror));
  const r = await Studio.undoRelayTeam(null, { teamId: k.teamId, rt: k.rt, mirror: k.mirror, folder: null, teamKeys: k.teamKeys });
  const ok = had && !!r && r.undone === true && !fs.existsSync(Team.teamPath(k.mirror)) && !fs.existsSync(k.mirror);
  if (!ok) process.stderr.write("ton2 " + said({ had, r, file: fs.existsSync(Team.teamPath(k.mirror)), dir: fs.existsSync(k.mirror) }) + NL);
  check(ok, "ton2 undoRelayTeam with no catalog takes the team file and the mirror folder back");
});

await leg("ton3", async () => {
  const w = await world("ton3");
  const kit = nodeRequire(path.join(ROOT, "engine", "pinned", "relay", "test", "grant-kit.cjs"));
  fs.writeFileSync(path.join(w.ud, "relay-grant.json"), JSON.stringify(kit.grantFor(w.keyDoc.public, Date.now()), null, 1) + NL);
  const sh = await loadShell(w.ud, studioThread, { STUDIO_RELAY_ROOT: kit.ROOT.pub });
  try {
    const out = {};
    const project = fs.readFileSync(path.join(w.dir, "project.json"), "utf8");
    out.handler = sh.has("studio:team-new");
    if (!out.handler) { check(false, "ton3 the shell answers studio:team-new: " + said(out)); return; }
    const r1 = await sh.ask("studio:team-new");
    const rows = () => Store.relayTeams(w.tf);
    out.first = !!r1 && !r1.error && r1.created === true && r1.relay === true && !!r1.team && rows().length === 1;
    const row = rows()[0];
    const held = row ? (await Team.heldTeam(row.folder, { key: w.keyPath })).team : null;
    out.empty = !!held && held.catalogs.length === 0 && held.sealed === true && held.id === (row && row.team);
    out.kept = !!row && Store.keptTeam(w.tf, row.team) && Store.keptTeam(w.tf, row.team).sealed === true;
    out.project = fs.readFileSync(path.join(w.dir, "project.json"), "utf8") === project;
    const r2 = await sh.ask("studio:team-new"), r3 = await sh.ask("studio:team-new");
    out.three = !!r2 && !r2.error && !!r3 && !r3.error && rows().length === 3;
    const ok = Object.values(out).every((v) => v === true);
    if (!ok) process.stderr.write("ton3 " + said(out) + " first=" + said(r1) + NL);
    check(ok, "ton3 through the shell, a lead makes a team with no catalog: it lists none, teams.json keeps it, no project moves, a second and third are made");
  } finally { await sh.done(); }
});

/* ton16, moved from ton3, whose last clause was "the fourth is refused by the limit's sentence" (out.limit, REFUSAL_TEAMS_LIMIT and three rows). */
await leg("ton16", async () => {
  const w = await world("ton16");
  const kit = nodeRequire(path.join(ROOT, "engine", "pinned", "relay", "test", "grant-kit.cjs"));
  fs.writeFileSync(path.join(w.ud, "relay-grant.json"), JSON.stringify(kit.grantFor(w.keyDoc.public, Date.now()), null, 1) + NL);
  const sh = await loadShell(w.ud, studioThread, { STUDIO_RELAY_ROOT: kit.ROOT.pub });
  try {
    const rows = () => Store.relayTeams(w.tf);
    const got = [];
    for (let i = 0; i < 5; i++) got.push(await sh.ask("studio:team-new"));
    const past = { made: got.every((r) => !!r && !r.error && r.created === true), rows: rows().length === 5,
      distinct: new Set(rows().map((x) => x.team)).size === 5 };
    const ok = Object.values(past).every((v) => v === true);
    if (!ok) process.stderr.write("ton16 " + said(past) + " fourth=" + said(got[3]).slice(0, 200) + NL);
    check(ok, "ton16 past three, a fourth and a fifth team are made through the shell, five rows in teams.json, each its own team");
  } finally { await sh.done(); }
});

await leg("ton4", async () => {
  const w = await world("ton4");
  fs.unlinkSync(w.keyPath);
  const sh = await loadShell(w.ud, studioThread);
  try {
    if (!sh.has("studio:team-new")) { check(false, "ton4 the shell answers studio:team-new"); return; }
    /* The seat's own service record is written as the shell starts and as it answers; what the press may write is a team, a key and a mirror. */
    const before = snap({ projects: w.projects });
    const r = await sh.ask("studio:team-new");
    const ok = !!r && !!r.error && said(r).indexOf(Relay.GRANT_SAID.nokey) >= 0 && snap({ projects: w.projects }) === before
      && !fs.existsSync(w.tf) && Store.relayTeams(w.tf).length === 0;
    if (!ok) process.stderr.write("ton4 " + said(r) + NL);
    check(ok, "ton4 with no signing key the press is refused in the key's sentence and writes no team, key or mirror");
  } finally { await sh.done(); }
});

await leg("ton13", async () => {
  const text = uiCode(ROOT);
  const RETIRED = ["Without a team, editions can also be published to a plain folder", "Choose the folder your team reads from",
    "publishes nowhere until it is given a team or a folder", "Plain: any desk that reads this folder can open it.", "Where the team meets",
    "Give this folder its catalog files in the clear", "Seal what this folder is given", "Start a new team in this folder",
    /* the pass over the retired folder mechanics, 2026-11-26: the key the first publish made, the control the folder sentences named, the folder's own caption */
    "Publishing makes this Studio's signing key and signs the edition with it", "Studio made its signing key, and signs every edition with it from now on.",
    "Change folder beside Writes to chooses", "choose the folder the team reads from first", "Publishing needs the folder the team reads from",
    "The edition is in the team's folder.", "This catalog has a team already, so no other was started."];
  const standing = RETIRED.filter((s) => text.indexOf(s) >= 0);
  /* The control: a sentence that stands is found by the same search. */
  const control = text.indexOf("This studio leads no team yet.".replace("studio", "Studio")) >= 0 && text.indexOf("Make a team") >= 0;
  const { loadPage } = await import("./page-stand-in.mjs");
  const facts = { error: null, folder: "C:/ud/relay/" + "a".repeat(32), file: "ours", signing: "studio-aaaa111122223333", inside: false, keyHeld: true, canKeep: true,
    team: { id: "t-0123456789abcdef", epoch: 1, sealed: true, exportsSealed: true, relay: true, leadPrint: "aaaa111122223333", roster: [] }, requests: [], invites: [] };
  const seen = {};
  for (const lang of ["en", "pl"]) {
    const home = loadPage({ api: { desks: async () => JSON.parse(JSON.stringify(facts)), teams: async () => ({ teams: [] }) }, uiLang: lang });
    const P = home.page;
    Object.assign(P.S, { open: { dir: "C:\\h", name: "H", editions: [], project: { sealedTeam: "t-0123456789abcdef", folder: facts.folder } }, screen: "projects", home: "team",
      teamDir: "C:\\h", desks: JSON.parse(JSON.stringify(facts)), host: { tour: { offered: true } } });
    P.paintMain();
    const h = home.node("#main").innerHTML;
    seen[lang] = !/data-act="team-seal"|data-act="settings-folder"|data-act="team-fresh"/.test(h) && !/aria-checked[^>]*data-act="team-seal"/.test(h);
  }
  const ok = standing.length === 0 && control && seen.en && seen.pl;
  if (!ok) process.stderr.write("ton13 " + said({ standing, control, seen }) + NL);
  check(ok, "ton13 no sentence of the retired folder mechanics stands in ui/app.js or ui/lang.js, and a team's page carries no Publishing switch, in both languages"
    + " (the control: a sentence that stands is found by the same search)");
});

// ---- the page ------------------------------------------------------------------------------------------------------------------
const { loadPage } = await import("./page-stand-in.mjs");
const lib = (name) => ({ dir: "C:\\catalogs\\" + name, name, id: "c-" + name.toLowerCase(), counts: { cards: 0 }, rev: 0 });
const actsIn = (html) => [...String(html).matchAll(/data-act="([^"]+)"/g)].map((m) => m[1]);
const ENT = { "&#39;": "'", "&quot;": '"', "&lt;": "<", "&gt;": ">", "&amp;": "&" };
const textOf = (html) => String(html).replace(/<[^>]*>/g, " ").replace(/&#39;|&quot;|&lt;|&gt;|&amp;/g, (m) => ENT[m]);
const wait = () => new Promise((r) => setTimeout(r, 30));
function teamNamed(id, catalogs) {
  return { id, sealed: true, led: true, connection: "relay", teammates: [], catalogs: catalogs || [], projects: [],
    relay: { url: "https://relay.etiuda.test/relay/v1", rt: "0123456789abcdef0123456789abcdef" } };
}
async function homeTeam(projects, teams, more) {
  const calls = [], args = [];
  let current = teams.slice();
  const api = Object.assign({
    teams: async () => ({ teams: current }), projects: async () => ({ root: "C:\\Projects", projects }),
    desks: async () => ({ error: null, folder: null, mark: null, signing: "", file: "none", reason: "", inside: false, keyHeld: false, canKeep: true, restorable: null, requests: [], team: null }),
    licence: async () => ({}), followState: async () => ({ follow: null }),
    teamNew: async (...a) => { calls.push("teamNew"); args.push(a.length); const t = teamNamed("t-0123456789abcdef"); current = current.concat([t]); return { created: true, relay: true, team: { id: t.id } }; },
  }, (more && more.api) || {});
  const home = loadPage({ uiLang: (more && more.uiLang) || "en", api });
  const P = home.page;
  Object.assign(P.S, { screen: "projects", home: "overview", projects, teams: current, teamTab: 0, teamPickDir: "", teamDir: "", desks: null, desksLoadedFor: "",
    open: null, host: { tour: { offered: true } } });
  await P.ACTS.home({ getAttribute: (k) => (k === "data-v" ? "team" : null) }); await wait();
  return { P, main: () => home.node("#main").innerHTML, calls, args, home };
}

await leg("ton5", async () => {
  const h = await homeTeam([], []);
  const html = h.main(), acts = actsIn(html), text = textOf(html);
  const ok = acts.indexOf("team-new") >= 0 && /Make a team/.test(text) && !/catalog/i.test(text.replace(/Library/g, ""));
  if (!ok) process.stderr.write("ton5 " + said({ acts, text: text.replace(/\s+/g, " ").slice(0, 300) }) + NL);
  check(ok, "ton5 Team with no team and no catalog offers Make a team, and says nothing of a catalog");
});

await leg("ton6", async () => {
  const h = await homeTeam([lib("Lantern")], []);
  const html = h.main(), acts = actsIn(html), text = textOf(html);
  const ok = acts.indexOf("team-new") >= 0 && acts.indexOf("team-make") < 0 && acts.indexOf("team-seal") < 0 && acts.indexOf("settings-folder") < 0
    && !/Publishing|plain folder|folder/i.test(text) && h.P.S.teamPickDir === "";
  if (!ok) process.stderr.write("ton6 " + said({ acts, text: text.replace(/\s+/g, " ").slice(0, 300) }) + NL);
  check(ok, "ton6 Team with no team and one catalog offers Make a team on its own, not that catalog's page with a Publishing row and a folder");
});

await leg("ton7", async () => {
  const h = await homeTeam([lib("Lantern"), lib("Beacon")], []);
  const html = h.main(), acts = actsIn(html), text = textOf(html);
  const ok = acts.indexOf("team-new") >= 0 && acts.indexOf("team-start-at") < 0 && !/Which catalog/.test(text);
  if (!ok) process.stderr.write("ton7 " + said({ acts, text: text.replace(/\s+/g, " ").slice(0, 300) }) + NL);
  check(ok, "ton7 Team with no team and two catalogs asks no question about a catalog");
});

await leg("ton8", async () => {
  const none = await homeTeam([], [teamNamed("t-aaaaaaaaaaaaaaaa")]);
  const held = await homeTeam([Object.assign(lib("Lantern"), { id: "c-lantern" })], [Object.assign(teamNamed("t-bbbbbbbbbbbbbbbb", ["c-lantern"]), { projects: [{ id: "c-lantern", dir: "C:\\catalogs\\Lantern", name: "Lantern" }] })]);
  const press = async (h) => { await h.P.ACTS["team-new"](); await wait(); return h; };
  const a = actsIn(none.main()), b = actsIn(held.main());
  await press(none);
  /* MOVED (Make a team asks nothing): was "the press opens the cover" (cover "team", teamWant "new"); the press makes the team. */
  const opened = none.P.S.cover === null && none.calls.join() === "teamNew";
  const ok = a.indexOf("team-new") >= 0 && b.indexOf("team-new") >= 0 && a.indexOf("team-another") < 0 && b.indexOf("team-another") < 0 && opened
    && !/Every catalog in the Library has a team already|no catalog in the Library/i.test(textOf(none.main()));
  if (!ok) process.stderr.write("ton8 " + said({ a, b, cover: none.P.S.cover, want: none.P.S.teamWant }) + NL);
  check(ok, "ton8 Team with a team offers Make another team with no catalog in the Library and with every catalog on a team, and the press makes a team at once");
});

await leg("ton9", async () => {
  /* MOVED (Make a team asks nothing): was "Make a team opens the team cover (Start a team on the Etiuda relay, do-team-new), and its press
     makes the team". The press now makes it at once, and the bubble opens only to say a refusal. */
  const REFUSED = "This Studio has no licence. Sign in under Account to use a licence or start a trial.";
  const no = await homeTeam([], [], { api: { teamNew: async (name) => ({ error: REFUSED, said: { frame: REFUSED, vars: {} }, name }) } });
  await no.P.ACTS["team-new"](); await wait();
  const cover = no.P.teamCoverHtml ? no.P.teamCoverHtml() : "";
  const acts = actsIn(cover), text = textOf(cover);
  const shown = no.P.S.cover === "team" && no.P.S.teamWant === "new" && text.indexOf(REFUSED) >= 0 && acts.join() === "cover-close"
    && /Close/.test(text) && !/<input/.test(cover) && !/Start a team/.test(text);
  /* Said once: the box of the page behind keeps every other refusal, on Team and on the Overview alike. */
  const inBox = () => no.main().indexOf(REFUSED) >= 0, boxes = [];
  for (const home of ["team", "overview"]) {
    no.P.S.home = home; no.P.S.cover = "team"; no.P.S.teamWant = "new"; no.P.paintProjects(); boxes.push(inBox());
    no.P.S.cover = null; no.P.S.teamWant = ""; no.P.paintProjects(); boxes.push(inBox());
  }
  const once = boxes.join() === "false,true,false,true";
  /* Where a sign-in mends it the bubble offers one, which goes on in Account, where the wait for the browser is shown. */
  const asked = [], KEPT = { error: REFUSED, said: { frame: REFUSED, vars: {}, why: "signin-again" } };
  const si = await homeTeam([], [], { api: { teamNew: async () => KEPT, licenceSignIn: async (p) => { asked.push(p); return { error: "stopped", said: null }; } } });
  si.P.S.host.signIn = ["microsoft"]; si.P.S.lic = { by: "signin", provider: "microsoft", signIn: ["microsoft"] };
  await si.P.ACTS["team-new"](); await wait();
  const offered = /data-act="sign-again" data-v="microsoft"[^>]*>Sign in again</.test(si.P.teamCoverHtml ? si.P.teamCoverHtml() : "");
  if (si.P.ACTS["sign-again"]) await si.P.ACTS["sign-again"]({ getAttribute: (k) => (k === "data-v" ? "microsoft" : null) });
  const signs = offered && asked.join() === "microsoft" && si.P.S.cover === null && si.P.S.sx.sec === "account";
  const h = await homeTeam([], []);
  await h.P.ACTS["team-new"](); await wait(); await wait();
  const landed = h.calls.length === 1 && h.args.join() === "0" && h.calls[0] === "teamNew" && h.P.S.cover === null && (h.P.S.teams || []).length === 1 && h.P.S.teamTab === 0
    /* MOVED 2026-12-02 (the Team page does nothing to a catalog, the owner's ruling): was "which offers Add a catalog"
       (team-add-catalog); a team with no catalog offers Assign a catalog in the Library. */
    && /data-team-page/.test(h.main()) && (h.P.S.desks && h.P.S.desks.team ? h.P.S.desks.team.id : "t-0123456789abcdef") === "t-0123456789abcdef"
    && /data-act="tp-lib" data-dir=""/.test(h.main()) && actsIn(h.main()).indexOf("team-add-catalog") < 0;
  if (!(shown && landed && once && signs)) process.stderr.write("ton9 " + said({ shown, landed, boxes, offered, asked, refused: text.replace(/\s+/g, " ").slice(0, 200), acts, cover: h.P.S.cover, calls: h.calls, args: h.args, main: actsIn(h.main()) }) + NL);
  check(shown && landed && once && signs, "ton9 Make a team asks nothing: its press makes the team through teamNew with no name and lands on that team, which offers Assign a catalog in the Library; a refusal opens the team bubble saying it, with Close and no field, and the page behind does not say it again; one that a sign-in mends offers it");
});

await leg("ton10", async () => {
  const h = await homeTeam([], []);
  h.P.S.home = "overview"; h.P.paintProjects();
  const text = textOf(h.main()), acts = actsIn(h.main());
  const ok = !/a catalog comes first/i.test(text) && (acts.indexOf("to-teams") >= 0 || acts.indexOf("team-new") >= 0) && /Make a team/.test(text);
  if (!ok) process.stderr.write("ton10 " + said({ acts, text: text.replace(/\s+/g, " ").slice(0, 400) }) + NL);
  check(ok, "ton10 the Overview with no catalog does not say a catalog comes first and offers Make a team");
});

await leg("ton11", async () => {
  const h = await homeTeam([lib("Lantern")], [], { uiLang: "pl" });
  const text = textOf(h.main()), acts = actsIn(h.main());
  await h.P.ACTS["team-new"](); await wait();
  const cover = textOf(h.P.teamCoverHtml());
  /* MOVED (Make a team asks nothing): the cover is gone, so the press is read as making a team; was "the cover says zespół". */
  const ok = acts.indexOf("team-new") >= 0 && /Utwórz zespół/.test(text) && !/Make a team/.test(text) && h.calls.join() === "teamNew" && !h.P.S.cover && !/Start a team/.test(cover);
  if (!ok) process.stderr.write("ton11 " + said({ acts, text: text.replace(/\s+/g, " ").slice(0, 300), cover: cover.replace(/\s+/g, " ").slice(0, 300) }) + NL);
  check(ok, "ton11 Polish: Team says Utwórz zespół and carries no English, and its press makes the team");
});

await leg("ton14", async () => {
  const dir = "C:\\catalogs\\Lantern";
  const h = await homeTeam([lib("Lantern")], [], {});
  Object.assign(h.P.S, { teamPickDir: dir, teamDir: dir });
  await h.P.desksLoad(dir); await wait();
  const before = h.main();
  await h.P.ACTS["team-new"](); await wait(); await wait();
  const after = h.main();
  const ok = /data-no-team/.test(before) && !/team-add-pick/.test(before) && /data-no-team/.test(after) && /data-act="team-add-pick"[^>]*data-team="t-0123456789abcdef"/.test(after)
    && h.P.S.cover === null && h.calls.length === 1;
  if (!ok) process.stderr.write("ton14 " + said({ before: textOf(before).slice(0, 200), after: textOf(after).slice(0, 300), cover: h.P.S.cover, calls: h.calls }) + NL);
  check(ok, "ton14 a catalog's own page with no team: Make a team makes one, and the page stays the catalog's, listing the new team with a press to put it on");
});

await leg("ton15", async () => {
  const w = await world("ton15"), k = teamKit(w);
  const project = fs.readFileSync(path.join(w.dir, "project.json"), "utf8"), tree = snap({ dir: w.dir });
  let startThrew = null;
  try { await Studio.startRelayTeam(w.dir, startOpts(w, k)); } catch (e) { startThrew = e; }
  const out = {};
  out.startRefused = !!startThrew && /on its own/.test(String(startThrew.message)) && !fs.existsSync(k.mirror) && !fs.existsSync(Team.teamPath(k.mirror));
  out.projectKept = snap({ dir: w.dir }) === tree && fs.readFileSync(path.join(w.dir, "project.json"), "utf8") === project;
  /* The control: the same call with no catalog makes the team, so the refusal above is the folder's and not the options'. */
  const made = await Studio.startRelayTeam(null, startOpts(w, k));
  out.control = !!made && !!made.team && fs.existsSync(Team.teamPath(k.mirror));
  let undoThrew = null;
  try { await Studio.undoRelayTeam(w.dir, { teamId: k.teamId, rt: k.rt, mirror: k.mirror, folder: null, teamKeys: k.teamKeys }); } catch (e) { undoThrew = e; }
  out.undoRefused = !!undoThrew && /on its own/.test(String(undoThrew.message)) && fs.existsSync(Team.teamPath(k.mirror)) && snap({ dir: w.dir }) === tree;
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("ton15 " + said(out) + " start=" + String(startThrew && startThrew.message).slice(0, 120) + " undo=" + String(undoThrew && undoThrew.message).slice(0, 120) + NL);
  check(ok, "ton15 startRelayTeam and undoRelayTeam given a catalog's folder each refuse and write nothing, and the same call with no catalog goes through");
});

/* AN INVITATION BELONGS TO THE TEAM, NOT TO A CATALOG (the ruling on finding 29: inviting a teammate was keyed to a catalog,
   so an empty team showed Add a catalog first). A team with no catalog is invited to by its own place, the team's id, where a catalog's place
   was its folder: the same blob a desk reads (team, relay, lead, secret), made from the team file the mirror holds. */
const TIB_TEAM = "t-0123456789abcdef";
async function bareTeam(tag) {
  const w = await world(tag);
  const kit = nodeRequire(path.join(ROOT, "engine", "pinned", "relay", "test", "grant-kit.cjs"));
  fs.writeFileSync(path.join(w.ud, "relay-grant.json"), JSON.stringify(kit.grantFor(w.keyDoc.public, Date.now()), null, 1) + NL);
  const sh = await loadShell(w.ud, studioThread, { STUDIO_RELAY_ROOT: kit.ROOT.pub });
  const made = await sh.ask("studio:team-new");
  const row = Store.relayTeams(w.tf)[0];
  return { w, sh, made, row, teamId: row && row.team };
}
await leg("tib1", async () => {
  const b = await bareTeam("tib1");
  try {
    const out = {};
    out.team = !!b.teamId && !b.made.error;
    const before = fs.readFileSync(path.join(b.w.dir, "project.json"), "utf8");
    const r = out.team ? await b.sh.ask("studio:desks", b.teamId) : null;
    /* MOVED (the hand-carried link removed): was "... and its invitations" (an empty list); the reply carries no invitation book now. */
    out.read = !!r && !r.error && r.file === "ours" && !!r.team && r.team.id === b.teamId && Array.isArray(r.team.roster) && r.team.roster.length === 0
      && r.invites === undefined;
    out.project = fs.readFileSync(path.join(b.w.dir, "project.json"), "utf8") === before;
    const ok = Object.values(out).every((v) => v === true);
    if (!ok) process.stderr.write("tib1 " + said(out) + " desks=" + said(r).slice(0, 300) + NL);
    check(ok, "tib1 studio:desks answers a team with no catalog by its id: the team file this Studio leads and its roster, no invitation book, and no project is read");
  } finally { await b.sh.done(); }
});

/* MOVED (the hand-carried link removed): was "tib2 an invitation is made, copied and found again by the team's id with no catalog: the blob
   is the desk's own shape". The team is still found by its id; no invitation is made to hand over. */
await leg("tib2", async () => {
  const b = await bareTeam("tib2");
  try {
    const out = {};
    const target = b.teamId ? await Studio.inviteTarget(b.row.folder, b.w.keyPath, { atFolder: b.row.folder, userData: b.w.ud, teamsFile: b.w.tf })
      .catch((e) => ({ threw: String(e && e.message || e) })) : null;
    out.found = !!target && target.team === b.teamId && !!target.lead && target.lead.keyId === b.w.keyDoc.keyId;
    const tried = [];
    for (const [ch, ...a] of [["studio:invite-make", b.teamId, "Mira Lantern", "Ada Harbour"], ["studio:invite-copy", b.teamId, "0".repeat(32), "text"],
      ["studio:invite-cancel", b.teamId, "0".repeat(32)]]) {
      let got = null;
      try { got = await b.sh.ask(ch, ...a); } catch (e) { got = { threw: String(e && e.message || e) }; }
      tried.push(!got || !!got.threw || !!got.error);
    }
    out.noLink = tried.every(Boolean) && b.sh.clip.length === 0;
    const ok = Object.values(out).every((v) => v === true);
    if (!ok) process.stderr.write("tib2 " + said(out) + " target=" + said(target).slice(0, 300) + NL);
    check(ok, "tib2 a team with no catalog is found by its id, with its lead, and no invitation is made to hand over: invite-make, invite-copy and"
      + " invite-cancel answer nothing and nothing reaches the clipboard");
  } finally { await b.sh.done(); }
});

const tibFacts = (invites) => ({ error: null, folder: "C:/ud/relay/" + "0123456789abcdef".repeat(2), file: "ours", signing: "studio-aaaa111122223333", inside: false, keyHeld: true, canKeep: true,
  relay: true, team: { id: TIB_TEAM, epoch: 1, sealed: true, exportsSealed: true, relay: true, leadPrint: "aaaa111122223333", roster: [] }, requests: [], invites });
async function bareHome(more, lang) {
  const facts = tibFacts([]), calls = [];
  const api = Object.assign({
    desks: async (d) => { calls.push(["desks", d]); return JSON.parse(JSON.stringify(facts)); },
    peopleList: async (d) => { calls.push(["peopleList", d]); return { people: [], invites: [{ invite: "b2".repeat(16), address: "ada@example.com", at: Date.now() }], confirms: [], relay: true }; },
    personInvite: async (d, address) => { calls.push(["personInvite", d, address]); return { invite: "b2".repeat(16) }; },
  }, (more && more.api) || {});
  const h = await homeTeam([], [teamNamed(TIB_TEAM)], { api, uiLang: lang || "en" });
  return Object.assign(h, { facts, callsIn: calls });
}
await leg("tib3", async () => {
  const h = await bareHome();
  const html = h.main(), acts = actsIn(html), text = textOf(html);
  const out = {};
  out.place = h.callsIn.some((c) => c[0] === "desks" && c[1] === TIB_TEAM);
  /* Old sentence beside new: the empty team said "Invite a teammate is offered here once the team holds a catalog, so an empty team starts with
     Add a catalog to this team."; it now offers the invitation by address itself, with no catalog and no sentence of one first.
     MOVED (the hand-carried link removed): was the press Invite a team member, which made a link; the field is the invitation now. */
  out.offered = /data-person-invite/.test(html) && acts.indexOf("invite-new") < 0 && !/offered here once the team holds a catalog/.test(text);
  /* MOVED 2026-12-02 (21:10): was "out.catalogStillOffered", Add a catalog on the page; the page offers Assign a catalog in the Library. */
  out.catalogStillOffered = acts.indexOf("team-add-catalog") < 0 && /data-act="tp-lib" data-dir=""/.test(html);
  out.noCatalogBound = acts.indexOf("publish") < 0 && acts.indexOf("arch-export") < 0 && acts.indexOf("policy-save") < 0 && acts.indexOf("team-sharing") < 0;
  /* MOVED 2026-12-01 (one page shape): was "Invite a teammate before Add a catalog" (out.firstAsked, the invitation's press drawn first). The
     team's page now has the established order, What the team receives above the roster, so both are offered and the order is the page's. */
  const first = html.indexOf("data-person-invite"), second = html.indexOf('data-act="tp-lib"');
  out.bothAsked = first >= 0 && second >= 0;
  out.noLink = typeof h.P.ACTS["invite-new"] !== "function" && typeof h.P.ACTS["do-invite"] !== "function";
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tib3 " + said(out) + " acts=" + said(acts) + " text=" + text.replace(/\s+/g, " ").slice(0, 300) + NL);
  check(ok, "tib3 a team with no catalog offers the invitation by address itself, beside Assign a catalog in the Library and with no sentence of a catalog"
    + " first; no press makes an invitation link and no act is left to make one");
});

await leg("tib4", async () => {
  const h = await bareHome({ api: {} });
  Object.assign(h.P.S, { lic: { by: "signin", provider: "microsoft", signIn: ["microsoft"] } });
  h.P.S.desks = null; h.P.S.desksLoadedFor = ""; h.P.S.people = null;
  await h.P.desksLoad(); await wait(); await wait();
  const html = h.main(), out = {};
  out.row = /data-person-invite-row/.test(html) && /data-person-invited="b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2b2"/.test(html);
  out.listed = h.callsIn.some((c) => c[0] === "peopleList" && c[1] === TIB_TEAM);
  h.home.node("#main input[data-person-invite]").value = "ada@example.com";
  await h.P.ACTS["person-invite"](); await wait(); await wait();
  const sent = h.callsIn.find((c) => c[0] === "personInvite");
  out.sent = !!sent && sent[1] === TIB_TEAM && sent[2] === "ada@example.com";
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tib4 " + said(out) + NL);
  check(ok, "tib4 signed in, a team with no catalog invites by email address: the field is drawn, the list is read for the team's id and the press sends the address for it");
});

await leg("tib5", async () => {
  const h = await bareHome({}, "pl");
  const html = h.main(), text = textOf(html), acts = actsIn(html);
  const ok = acts.indexOf("invite-new") < 0 && /data-person-invite [^>]*placeholder="Imię i nazwisko lub adres e-mail"/.test(html) && !/Invite a teammate|Invitations|Each invitation/.test(text);
  if (!ok) process.stderr.write("tib5 " + said({ acts, text: text.replace(/\s+/g, " ").slice(0, 400) }) + NL);
  check(ok, "tib5 Polish: a team with no catalog draws the invitation field with its Polish placeholder and carries none of the English");
});

/* A team with no catalog moves to a new key by its id, as a used invitation's cancel does (the thread's moveEpoch, which reads its team at the mirror). */
await leg("tib6", async () => {
  const b = await bareTeam("tib6");
  try {
    const keys = Store.teamKeysOf(b.w.tf, TEST_VAULT), out = {};
    out.keys = !!b.teamId && !!keys[b.teamId] && !!keys[b.teamId][1];
    const moved = out.keys ? await Studio.moveTeamKey(b.row.folder, b.w.keyPath, b.teamId, PASS,
      { confirm: true, atFolder: b.row.folder, teamKeys: keys, userData: b.w.ud, teamsFile: b.w.tf }).catch((e) => ({ threw: String(e && e.message || e) })) : null;
    out.moved = !!moved && moved.moved === true && moved.epoch === 2 && !!moved.team && moved.team.id === b.teamId && !moved.threw;
    const ok = Object.values(out).every((v) => v === true);
    if (!ok) process.stderr.write("tib6 " + said(out) + " moved=" + said(moved).slice(0, 300) + NL);
    check(ok, "tib6 a team with no catalog moves to a new key by its id: the thread reads its team at the mirror, the key number goes from 1 to 2 and the reply is the team's own read");
  } finally { await b.sh.done(); }
});

/* THE TEAM'S ID IS A NAME UNDER THE PROJECTS ROOT AND NOTHING ELSE: a page's string is confined by projectDir before the id is read from it, and the
   mirror comes from teams.json, never from the page (the test architect's hold on 333e11fc, ipc-coerce ic2). A path outside the projects root that
   ends in a real team's id, a name that climbs out of it, and an id no team has are each refused by every verb, and nothing is made. */
await leg("tib7", async () => {
  const b = await bareTeam("tib7");
  try {
    const out = {};
    const outside = path.join(b.w.ud, "elsewhere", String(b.teamId)), climbing = path.join(b.w.projects, "..", String(b.teamId)), unknown = "t-" + "0".repeat(16);
    const refused = (r) => !!r && !!r.error;
    for (const [label, place] of [["outside", outside], ["climbing", climbing], ["unknown", unknown]]) {
      const got = [await b.sh.ask("studio:desks", place)];
      out[label] = got.every(refused);
    }
    out.nothingMade = b.sh.clip.length === 0;
    /* The control: the id itself, which tib1 and tib2 read and make by. */
    const control = await b.sh.ask("studio:desks", b.teamId);
    out.control = !!control && !control.error && control.file === "ours";
    const ok = Object.values(out).every((v) => v === true);
    if (!ok) process.stderr.write("tib7 " + said(out) + NL);
    check(ok, "tib7 a path outside the projects root ending in a real team's id, a name that climbs out of it and an id no team has are refused by desks,"
      + " and nothing is made (the control: the id itself reads; was: by invite-make, invite-copy and invite-cancel too, which are gone)");
  } finally { await b.sh.done(); }
});

/* ONE PAGE SHAPE (the owner's ruling, first-hour finding 26): a team with no catalog shows the page a team with one shows,
   its roster empty and the invitation field in it, not a separate summary panel; the signing key's print is on neither page; the relay's
   address and the team's id are in Settings, Teams and keys, Technical details, for support. */
await leg("tib8", async () => {
  const h = await bareHome();
  const html = h.main(), text = textOf(html), out = {};
  /* MOVED 2026-12-02 (the redrawn page, rows that open): was the Roster pane with Asking to join, "No teammate is on the roster yet." and Who
     can read what you publish; the page's groups are Team members with the invitation field, and Team settings, and the team's name heads it. */
  out.roster = /data-tp-members/.test(html) && /Team members/.test(text) && /data-person-invite/.test(html) && !/No teammate is on the roster yet/.test(text);
  out.invite = actsIn(html).indexOf("invite-new") < 0;
  /* Team settings' rows each name a catalog's folder in the shell, so a team with none draws no settings (never a dead control). */
  out.who = !/data-tp-settings/.test(html) && /<h1>[^<]+<\/h1>/.test(html) && !/<h1>t-0123456789abcdef<\/h1>/.test(html);
  out.noSummary = !/sec-box/.test(html) && !/teams-screen/.test(html) && !/\/ 30\)/.test(text) && !/No teammates connected yet/.test(text);
  out.noInternals = text.indexOf("0123456789abcdef0123456789abcdef") < 0 && !/Relay: /.test(text) && !/print/i.test(text)
    && text.indexOf("aaaa111122223333") < 0 && text.indexOf("aaaa 1111 2222 3333") < 0;
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tib8 " + said(out) + " text=" + text.replace(/\s+/g, " ").slice(0, 400) + NL);
  check(ok, "tib8 a team with no catalog draws the established page: Team members with the invitation field, headed by the team's name, never its id, and no Team settings, which each need a catalog; no summary panel, no relay team id and no signing key's print");
});

await leg("tib9", async () => {
  const facts = Object.assign(tibFacts([]), { team: Object.assign(tibFacts([]).team, { catalogs: ["cat1"],
    roster: [{ id: "k-1111222233334444", key: "ab".repeat(32), name: "Ada Harbour", admitted: true, kind: "desk", door: "invitation" }] }) });
  const team = Object.assign(teamNamed(TIB_TEAM, ["cat1"]), { projects: [{ id: "cat1", dir: "C:\\Projects\\Lantern", name: "Lantern" }] });
  const h = await homeTeam([lib("Lantern")], [team], { api: { desks: async () => JSON.parse(JSON.stringify(facts)) } });
  h.P.S.teamDir = "C:\\Projects\\Lantern";
  await h.P.desksLoad("C:\\Projects\\Lantern"); await wait();
  const html = h.main(), text = textOf(html), out = {};
  out.page = /Team settings/.test(text) && /Ada Harbour/.test(text); /* MOVED 2026-12-02: was /Who can read what you publish/, the old pane's name */
  out.noPrint = text.indexOf("aaaa 1111 2222 3333") < 0 && text.indexOf("aaaa111122223333") < 0;
  /* The control: the facts did carry the print. */
  out.control = facts.team.leadPrint === "aaaa111122223333";
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tib9 " + said(out) + " text=" + text.replace(/\s+/g, " ").slice(0, 400) + NL);
  check(ok, "tib9 a team with a catalog shows no signing key's print on its page (the facts carry it)");
});

await leg("tib10", async () => {
  const two = [teamNamed(TIB_TEAM), Object.assign(teamNamed("t-fedcba9876543210"), { name: "Refunds", relay: { url: "https://relay.etiuda.test/relay/v1", rt: "fe".repeat(16) } })];
  const copied = [];
  const home = loadPage({ uiLang: "en", api: { teams: async () => ({ teams: two }), projects: async () => ({ root: "C:\\Projects", projects: [] }),
    followState: async () => ({ follow: null }), copy: async (s) => { copied.push(s); return { copied: true }; } } });
  const P = home.page;
  Object.assign(P.S, { screen: "settings", sx: { sec: "teams", q: "" }, teams: two, host: { tour: { offered: true } } });
  const html = P.settingsPageHtml(), text = textOf(html), out = {};
  const at = html.indexOf("data-tech"), groups = html.split('class="sx-group"').length - 1;
  out.group = at >= 0 && /Technical details/.test(text) && html.lastIndexOf('class="sx-group"') < at && groups >= 2;
  out.rows = text.indexOf("0123456789abcdef0123456789abcdef") >= 0 && text.indexOf("fe".repeat(16)) >= 0 && text.split("relay.etiuda.test").length - 1 === 2 && text.indexOf("https://") < 0 && text.indexOf("/relay/v1") < 0
    && /Server address/.test(text) && !/Relay address/.test(text) && /Team id/.test(text) && /Refunds/.test(text);
  await P.ACTS["tech-copy"]({ classList: { add() {}, remove() {} }, getAttribute: () => null });
  const c = copied[0] || "";
  out.copy = copied.length === 1 && c.indexOf("0123456789abcdef0123456789abcdef") >= 0 && c.indexOf("fe".repeat(16)) >= 0 && /Server address: relay\.etiuda\.test\n/.test(c) && c.indexOf("/relay/v1") < 0 && /Refunds/.test(c);
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tib10 " + said(out) + " copied=" + said(copied).slice(0, 300) + " text=" + text.replace(/\s+/g, " ").slice(-500) + NL);
  check(ok, "tib10 Settings, Teams and keys ends in Technical details: each team this Studio leads with its relay address and team id, and Copy for support puts every team's block on the clipboard as text");
});

/* NO KEY COLUMN (the owner's ruling): neither Members nor Asking to join draws a desk's key, for a team with a catalog. */
await leg("tib11", async () => {
  const KEY = "cd".repeat(32), ASK = "9b12e0040c71b2e4";
  const base = tibFacts([]);
  const facts = Object.assign(base, { requests: [{ id: "k-" + ASK, name: "Ola", asked: "2026-10-04T09:20:00.000Z", state: "ready", kind: "desk", door: "invitation" }],
    team: Object.assign(base.team, { catalogs: ["cat1"], roster: [{ id: "k-1111222233334444", key: KEY, name: "Ada Harbour", admitted: true, kind: "desk", door: "invitation" }] }) });
  const team = Object.assign(teamNamed(TIB_TEAM, ["cat1"]), { projects: [{ id: "cat1", dir: "C:\\catalogs\\Lantern", name: "Lantern" }] });
  const h = await homeTeam([lib("Lantern")], [team], { api: { desks: async () => JSON.parse(JSON.stringify(facts)) } });
  h.P.S.teamDir = "C:\\catalogs\\Lantern";
  await h.P.desksLoad("C:\\catalogs\\Lantern"); await wait();
  const html = h.main(), out = {};
  /* MOVED 2026-12-02 (rows that open; the sweep's C): was the two tables, Members and Asking to join, read for a Key column. Members are rows
     now, and a request that joins by itself is not drawn. MOVED (the hand-carried link removed): a request tied with another drew a Waiting
     row; no request is tied now, and none is drawn. */
  facts.requests[0].tied = true;
  h.P.S.tpOpen = "d:k-1111222233334444";
  await h.P.desksLoad("C:\\catalogs\\Lantern"); await wait();
  const page = h.main(), tables = [page];
  h.P.S.tpOpen = "";
  out.both = /Ada Harbour/.test(page) && !/data-tp-waiting/.test(page) && !/Ola/.test(page) && !/<table class="desks">/.test(page);
  out.noKey = tables.every((x) => !/class="ksig"|kcell|<th>Key<\/th>|data-key=/.test(x) && x.indexOf("cdcd cdcd") < 0 && x.indexOf("9b12 e004") < 0 && x.indexOf("cdcdcdcd") < 0);
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tib11 " + said(out) + " tables=" + said(tables).slice(0, 400) + NL);
  check(ok, "tib11 the Team members rows, opened or not, draw no Key column and no desk's key, and a request draws no row");
});

/* THE TEAM PAGE DOES NOT SPEAK OF THE RELAY (the owner's ruling): the line under the tabs that named the transport, a chip
   "the Etiuda relay" whose dot is a fixed colour and "One roster for every catalog that publishes through the relay.", is gone, for a team
   with a catalog and one without, English and Polish. */
await leg("tib12", async () => {
  const out = {};
  for (const lang of ["en", "pl"]) {
    const h = await bareHome({}, lang);
    const facts = Object.assign(tibFacts([]), { team: Object.assign(tibFacts([]).team, { catalogs: ["cat1"] }) });
    const team = Object.assign(teamNamed(TIB_TEAM, ["cat1"]), { projects: [{ id: "cat1", dir: "C:\\catalogs\\Lantern", name: "Lantern" }] });
    const e = await homeTeam([lib("Lantern")], [team], { uiLang: lang, api: { desks: async () => JSON.parse(JSON.stringify(facts)) } });
    e.P.S.teamDir = "C:\\catalogs\\Lantern";
    await e.P.desksLoad("C:\\catalogs\\Lantern"); await wait();
    const relay = h.P.T("Etiuda's servers"), roster = h.P.T("One roster for every catalog that publishes through the relay.");
    out[lang] = [h.main(), e.main()].every((html) => html.indexOf(relay) < 0 && html.indexOf(roster) < 0 && !/class="lede where"/.test(html))
      && /Team settings|Ustawienia zespołu/.test(textOf(e.main())); /* MOVED 2026-12-02: was /Who can read what you publish|Kto odczyta/ */
  }
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tib12 " + said(out) + NL);
  check(ok, "tib12 the Team page draws no line naming the relay under its tabs, for a team with a catalog and one without, English and Polish");
});

/* A LIST OF ADDRESSES PASTED INTO THE INVITATION FIELD: one request an address that needs one, one after another and once each, and one row each
   with its outcome; a repeat, a non-address and a person already on the team send nothing; the servers silent once, nothing more is sent and the rest
   is "not sent"; Try again sends only those; the page is busy and the field shut while it runs. */
await leg("tib13", async () => {
  const MIRA = "a".repeat(64), NEWER = "b".repeat(64), out = {};
  const refused = (why, vars) => ({ error: "x", said: { frame: why, vars: vars || {}, why } });
  const answers = { "ada@example.com": { invite: "c3".repeat(16) }, "silent@example.com": refused("unreached"), "late@example.com": { invite: "c4".repeat(16) },
    "held@example.com": refused("already-invited-named", { NAME: "Ada Lead" }), "newer@example.com": { invite: "c5".repeat(16) },
    "a1@example.com": { invite: "d1".repeat(16) }, "a2@example.com": { invite: "d2".repeat(16) }, "a3@example.com": { invite: "d3".repeat(16) }, "a4@example.com": { invite: "d4".repeat(16) },
    "ewa@new.example.com": { invite: "e1".repeat(16) }, "zed@example.com": { invite: "e2".repeat(16) } };
  let up = false, limited = false, gate = null, release = null;
  const sent = [];
  const facts = tibFacts([]);
  facts.team.roster = [{ id: "k-1111222233334444", key: "ab".repeat(32), name: "Mira Lantern", admitted: true, kind: "desk", door: "invitation" }];
  facts.seats = { signedIn: true, desks: { "k-1111222233334444": { state: "seated", held: true, free: false, person: MIRA, joined: Date.now() } }, removal: {} };
  const h = await bareHome({ api: {
    desks: async () => JSON.parse(JSON.stringify(facts)),
    /* The shell's own shape: the people already admitted or seated are left out of `people`, and their addresses ride in `members`. */
    peopleList: async () => ({ people: [], members: ["mira@example.com"],
      invites: [{ invite: "b2".repeat(16), address: "kit@example.com", at: Date.now() }], confirms: [], relay: true }),
    personInvite: async (d, address) => {
      sent.push(address);
      if (gate && address === "ada@example.com") await gate;
      if (limited && address === "a2@example.com") return refused("slow-down");
      if (up && address === "silent@example.com") return { invite: "c6".repeat(16) };
      return answers[address] || refused("unreached");
    },
  } });
  Object.assign(h.P.S, { lic: { by: "signin", provider: "microsoft", signIn: ["microsoft"] } });
  h.P.S.desks = null; h.P.S.desksLoadedFor = ""; h.P.S.people = null;
  await h.P.desksLoad(); await wait(); await wait();
  const field = () => h.home.node("#main input[data-person-invite]");
  const rows = () => [...h.main().matchAll(/data-invite-row="\d+" data-outcome="([a-z]*)"/g)].map((m) => m[1]);
  const words = () => textOf(h.main()).replace(/\s+/g, " ");
  const T = (k, v) => h.P.T(k, v).replace(/\s+/g, " ");
  gate = new Promise((r) => { release = r; });
  field().value = "Ada <ada@example.com>\nADA@example.com; nobody@, mira@example.com kit@example.com silent@example.com late@example.com";
  const running = h.P.ACTS["person-invite"]();
  await wait();
  out.busy = /data-invite-list aria-busy="true"/.test(h.main()) && /data-person-invite [^>]*disabled/.test(h.main());
  await h.P.ACTS["person-invite"](); /* a second press while it runs sends nothing */
  field().value = "again@example.com"; await h.P.ACTS["person-invite"](); out.once = sent.length === 1;
  release(); await running; await wait();
  out.asked = sent.join() === "ada@example.com,silent@example.com";
  out.outcomes = rows().join() === "invited,dup,bad,team,mine,unsent,unsent";
  out.said = [T("Invited"), T("More than once in the list, counted once"), T("Not an email address"), T("Already invited, waiting for an answer"), T("Already on the team"),
    T("Not sent: Etiuda's servers did not answer")].every((w) => words().indexOf(w) >= 0) && words().indexOf(T("Invited: {N}. Not invited: {M}.", { N: 1, M: 5 })) >= 0;
  /* The press that lets the list go is named for what it does: Clear the list while an address is still unsent, else Close. */
  const goesBy = (act, word) => h.main().indexOf('data-act="' + act + '">' + h.P.__get("I")("close") + h.P.T(word) + "</button>") >= 0;
  out.clearWord = goesBy("invite-list-dismiss", "Clear the list");
  out.retryOffered = actsIn(h.main()).indexOf("invite-list-retry") >= 0 && !/aria-busy/.test(h.main());
  out.fieldFree = !/data-person-invite [^>]*disabled/.test(h.main());
  /* A repaint keeps the list. */
  h.P.paint(); out.kept = rows().length === 7;
  up = true;
  await h.P.ACTS["invite-list-retry"](); await wait(); await wait();
  out.retry = sent.slice(2).join() === "silent@example.com,late@example.com" && rows().join() === "invited,dup,bad,team,mine,invited,invited"
    && actsIn(h.main()).indexOf("invite-list-retry") < 0 && words().indexOf(T("Invited: {N}. Not invited: {M}.", { N: 3, M: 3 })) >= 0;
  out.closeWord = goesBy("invite-list-dismiss", "Close");
  /* The result under the waiting requests only closes. */
  h.P.S.waitDone = { dir: h.P.teamTargetDir ? h.P.teamTargetDir() : h.P.__get("teamTargetDir")(), act: "person-decline", rows: [{ key: "k1", name: "Kit", state: "done" }] }; h.P.paint();
  out.waitWord = goesBy("waiting-dismiss", "Close"); h.P.S.waitDone = null; h.P.paint();
  /* The team's own member goes as "on the team" when the roster names the address, and another leader's invitation is said by name. */
  field().value = "mira@example.com, held@example.com; newer@example.com";
  await h.P.ACTS["person-invite"](); await wait(); await wait();
  out.team = rows().join() === "team,held,invited";
  out.named = words().indexOf(T("Already invited by {NAME}", { NAME: "Ada Lead" })) >= 0 && sent.slice(4).join() === "held@example.com,newer@example.com";
  await h.P.ACTS["invite-list-dismiss"](); out.dismissed = rows().length === 0 && !/data-invite-list/.test(h.main());
  /* The hourly limit is true of every address after it: the rest are not asked, each row says so, nothing is said once above the rows, and Try again
     sends exactly those. */
  limited = true;
  field().value = "a1@example.com, a2@example.com, a3@example.com, a4@example.com";
  await h.P.ACTS["person-invite"](); await wait(); await wait();
  out.limitAsked = sent.slice(6).join() === "a1@example.com,a2@example.com";
  out.limitRows = rows().join() === "invited,limit,limit,limit" && !/data-invite-stop/.test(h.main())
    && words().split(T("Not sent: the limit for one hour has been reached")).length === 4 && actsIn(h.main()).indexOf("invite-list-retry") >= 0;
  limited = false;
  await h.P.ACTS["invite-list-retry"](); await wait(); await wait();
  out.limitRetry = sent.slice(8).join() === "a2@example.com,a3@example.com,a4@example.com" && rows().join() === "invited,invited,invited,invited";
  /* A name written before <address> is not an address: an address used as a name, or a contact written with its own address, is asked once. */
  field().value = "ewa@old.example.com <ewa@new.example.com>, zed@example.com <zed@example.com>";
  await h.P.ACTS["person-invite"](); await wait(); await wait();
  out.names = sent.slice(11).join() === "ewa@new.example.com,zed@example.com" && rows().join() === "invited,invited";
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tib13 " + said(out) + " sent=" + sent.length + " rows=" + rows().join() + NL);
  check(ok, "tib13 a pasted list asks once for each address that needs it, one after another, says every outcome, stops asking once the servers are silent and"
    + " sends only those again; the page is busy meanwhile, the list survives a repaint and goes on its press, Clear the list while one is unsent and Close once none is, as the waiting requests' result closes");
});

/* Each plant is the line carrying its mark, replaced in a scratch copy; the copy's own run of the one leg must go red (tests/plant-copy.mjs). */
const PLANTS = [
  /* RE-AIMED 2026-11-26: ton-own lifted the reading of "no catalog" (own = false) in startRelayTeam, a line the retirement of its project branch took away. Was: ton1 red on
     "  const opts = o || {}, own = false, home = path.resolve(dir);". Now: the refusal of a catalog's folder, which ton15 holds, and its twin in undoRelayTeam. */
  { mark: "ton-own", leg: "ton15", rel: "src/studio.mjs", line: "  ;" },
  { mark: "ton-undo-own", leg: "ton15", rel: "src/studio.mjs", line: "  ;" },
  /* ton-shell-own retired 2026-11-26 with studio:team-relay: it lifted the shell's reading of "no catalog" into "a catalog", and the shell reads no catalog now (the line is gone; the mark stays as a comment in shell/main.js). */
  { mark: "ton-empty", leg: "ton5", rel: "ui/app.js", line: "        + \"</div>\";" },
  /* RE-AIMED (Make a team asks nothing): was "      S.err = null; paint();" in the act that opened the cover; now the press opening the cover. */
  { mark: "ton-open", leg: "ton8", rel: "ui/app.js", line: "    \"team-new\": async () => { S.teamWant = \"new\"; S.cover = \"team\"; paint(); }," },
  { mark: "ton-refused", leg: "ton9", rel: "ui/app.js", line: "      if (!r || r.error) { S.err = errOf(r); return; }" },
  { mark: "ton-cover", leg: "ton9", rel: "ui/app.js", line: "        + \"</div>\";" },
  { mark: "ton-pick-stay", leg: "ton14", rel: "ui/app.js", line: "        if (false) await desksLoad(S.teamPickDir);" },
  /* RE-AIMED 2026-11-29: the map's invitation card (noneHtml) is gone with the map; the canvas's empty state offers Make a team on a line of its own.
     Was: ton10 red on the card's closing line, "      + \"</div>\");". */
  { mark: "ton-overview", leg: "ton10", rel: "ui/app.js", line: "      const make = \"\";" },
  /* An invitation belongs to the team: the deciding line of each side, changed alone. */
  /* No three: a count of teams put back in studio:team-new is red. */
  { mark: "nc-shell-teams", leg: "ton16", rel: "shell/main.js", line: "    const R = await refusal(), K = await teamStore(), Rl = await relayLib(), S = await signLib(), at = await teamsAt(), key = await keyFileNow(); if (K.relayTeams(at).length >= 3) throw R.refuse(\"three\");" },
  { mark: "tib-place-shape", leg: "tib1", rel: "shell/main.js", line: "  if (true) return null;" },
  { mark: "tib-desks-folder", leg: "tib1", rel: "shell/main.js", line: "  const facts = await withKept(await thread.call(\"teamFacts\", tp.folder, withHere({ key: await keyFileNow()," },
  { mark: "tib-held-at", leg: "tib2", rel: "src/studio.mjs", line: "  if (false) {" },
  { mark: "tib-facts-own", leg: "tib1", rel: "src/studio.mjs", line: "  const own = false;" },
  { mark: "tib-desks-at", leg: "tib6", rel: "src/studio.mjs", line: "    passphrase: opts.passphrase });" },
  { mark: "tib-place-dir", leg: "tib3", rel: "ui/app.js", line: "      return ps[0] ? ps[0].dir : \"\";" },
  { mark: "tib-bare", leg: "tib3", rel: "ui/app.js", line: "  const teamBare = () => false;" },
  /* RE-AIMED 2026-12-01 (one page shape): tib-bare-page lifted the bare page's invitations (tib3, "teamSummaryHtml(curTeam) + teamReceivesHtml(curTeam)");
     it now takes the roster off the bare team's page (tib8). tib-bare-body turned the bare body's early return off ("if (false) {"); it now draws the
     bare team as a team with a catalog, its catalog-bound presses with it (tib3's noCatalogBound). */
  /* RE-AIMED 2026-12-02 (the redrawn page): tib-bare-page now takes the Desks answer off the bare team's page (tib8 red: no invitation field);
     tib-bare-body now draws the bare team's settings as a team with a catalog's (tib3's noCatalogBound red). tib-no-print, key-col-asks,
     key-col-members and tp-no-relay-line are retired with the code they planted: nothing draws a print, a key column or the relay's line, and
     tib9, tib11 and tib12 still hold that none is drawn. */
  { mark: "tib-bare-page", leg: "tib8", rel: "ui/app.js", line: "      const d = null;" },
  { mark: "tib-bare-body", leg: "tib3", rel: "ui/app.js", line: "    const t = d.team, rows = [], asBare = false, open = S.tpSet || {};" },
  { mark: "tech-row", leg: "tib10", rel: "ui/app.js", line: "      return sxRow(\"tech-\" + i, \"sync\", teamName(t), \"\", \"\", \"\");" },
  { mark: "tech-copy", leg: "tib10", rel: "ui/app.js", line: "      const r = API && API.copy ? await API.copy(\"\") : null;" },
];
if (!ONLY) {
  const { copyPlants } = await import("./plant-copy.mjs");
  const skip = (line) => process.stdout.write("  SKIP " + line + NL);
  copyPlants({ root: ROOT, self: fileURLToPath(import.meta.url), label: "team-on-its-own", onlyVar: "TEAM_ON_ITS_OWN_ONLY", plants: PLANTS, check, skip });
}

process.stdout.write("team-on-its-own: asserted " + asserted + ", failed " + failed + NL);
process.exit(failed ? 1 : 0);
