/* A TEAM HAS A NAME: typed by the lead when the team is made, changeable afterwards, signed into the team file and carried to every
 * desk by the file the lead re-signs as at a roster change.
 *
 *     node tests/team-name.mjs
 *
 * gate-kind: node
 *
 * The rule is the pinned engine's (src/modules/catalog-v2.js v2TeamNameWhy and v2TeamNameClean, sliced by src/engine.mjs
 * teamNameRules): 1 to 60 code points, one space between words and none at either end, no control, line-breaking, bidirectional or
 * invisible character. Studio keeps no copy of it.
 *
 * tn1  newTeam with a name writes it, writeTeam signs it, and the pinned engine reads the name and verifies the file
 * tn2  each bound is refused at write, by newTeam and by withName, in its own sentence: empty, too long (60 and 61), a line break,
 *      a control character, a bidirectional mark, stray spaces, and anything not text; nothing is written
 * tn3  startRelayTeam takes the typed name with its whitespace collapsed; none typed makes a team with no name, as before; a name
 *      past the rule is refused and leaves no team file behind
 * tn4  setTeamName on a team with no catalog re-signs its file at the next rev with the new name, which the pinned engine verifies,
 *      and the reply's team carries it; a refused rename leaves the file byte for byte
 * tn5  through the shell: studio:team-new with a name makes the team named, studio:teams names it, studio:team-name renames it at the
 *      team's own place (its id, a team with no catalog), and a refused rename says the bound's sentence and changes nothing
 * tn6  the page names a team by its name wherever it names one (the Team screen's tab, the Overview), else by its catalogs as before;
 *      Make a team asks with the default name written, sends none where it stands and the one typed where it does not; Polish has every new word
 * tn7  the Team screen offers Rename this team, whose cover holds the name now and whose press sends what was typed to teamRename
 * tn11 A TEAM NEVER RENAMED SHOWS THE DEFAULT IN THE UI LANGUAGE: a team this Studio leads with no name is "[Full name]'s team" in
 *      English and "Zespół: [full name]" in Polish, on the Team screen's head and the Overview, the name taken from the
 *      signed-in account ("Family, Given" turned round); a request's toast names it the same way in the shell's language, from the
 *      account the shell keeps; with no name on the account the team is named by its catalogs as before
 * tn12 A RENAMED TEAM KEEPS WHAT WAS TYPED: a team with a name shows it as typed in English and in Polish, never the default; Rename on
 *      a team with none offers the default as the field's placeholder with the field empty, and its press sends exactly what was typed
 * tn14 INSIDE A POLISH SENTENCE A DEFAULT NAME IS THE LEADER'S NAME ALONE in quotation marks ("Rozwiązać zespół „Stanislaw Nowak”?"), after
 *      a colon too; it stands whole where it opens a label; a renamed team keeps its typed name; English always says the whole name
 * tn13 A TEAM WITH A STORED NAME IS UNCHANGED: beside a team never renamed, a team whose file names it shows that name in the head's
 *      menu and on the Overview, in either language; a team led by another key with no name is named by its catalogs, never by this
 *      Studio's account
 * tn17 THE NAME TOLD TO THE LICENCE SERVICE: the one the leader gave, and none for a team with none or on a default for its leader.
 * tn16 A STORED DEFAULT COUNTS AS NO NAME: src/team-default.mjs isDefaultTeamName knows the default for the team's leader in either
 *      language, in today's form ("[Full name]'s team", "Zespół: [full name]") and the older one from the first name; a typed name,
 *      another person's default and a team with no leader are none
 */
import "./reg-stand-on.mjs";
import { ON_RELAY, EMPTY_RING } from "./relay-team.mjs";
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
import * as Engine from "../src/engine.mjs";
import { clearScratch } from "./scratch.mjs";
import { seatEnv, keyConfirmed } from "./seated.mjs";
import { cacheMark, dropSince } from "./cache-drop.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "team-name");
const nodeRequire = createRequire(import.meta.url);
const NL = "\n";
const PASS = "harbour-lamp-passphrase";
const ONLY = process.env.TEAM_NAME_ONLY || "";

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
const said = (r) => JSON.stringify(r || "");
const TEST_VAULT = {
  isEncryptionAvailable: () => true, available: () => true,
  seal: (t) => Buffer.from("sealed:" + Buffer.from(String(t), "utf8").reverse().toString("hex"), "utf8"),
  open: (b) => { const t = Buffer.from(b).toString("utf8"); if (!t.startsWith("sealed:")) throw new Error("not sealed here"); return Buffer.from(t.slice(7), "hex").reverse().toString("utf8"); },
  encryptString: (s) => Buffer.from("sealed:" + Buffer.from(String(s), "utf8").reverse().toString("hex"), "utf8"),
  decryptString: (b) => { const t = Buffer.from(b).toString("utf8"); if (!t.startsWith("sealed:")) throw new Error("not sealed here"); return Buffer.from(t.slice(7), "hex").reverse().toString("utf8"); },
};

/* A Studio with a signing key and nothing else. */
async function world(tag) {
  const ud = path.join(SCRATCH, tag);
  clearScratch(ud);
  const projects = path.join(ud, "projects");
  fs.mkdirSync(projects, { recursive: true });
  const keyPath = path.join(ud, Sign.KEY_FILE);
  fs.writeFileSync(keyPath, JSON.stringify(await Sign.makeKeyFile({ passphrase: PASS }), null, 1) + NL);
  return { ud, projects, keyPath, keyDoc: Sign.readKeyFile(keyPath), tf: Store.teamsFile(ud) };
}
function teamKit(w) {
  const rt = Relay.relayId(), teamId = "t-" + crypto.randomBytes(8).toString("hex"), teamKey = crypto.randomBytes(32);
  Store.keepTeamKey(w.tf, TEST_VAULT, teamId, 1, teamKey);
  const mirror = Store.keepRelay(w.tf, teamId, rt, Relay.RELAY_URL);
  return { rt, teamId, mirror, teamKeys: { [teamId]: { 1: teamKey } } };
}
const startOpts = (w, k, name) => Object.assign({ key: w.keyPath, passphrase: PASS, teamId: k.teamId, rt: k.rt, url: Relay.RELAY_URL, mirror: k.mirror,
  teamKeys: k.teamKeys, userData: w.ud }, name === undefined ? {} : { name });
/* What the pinned engine makes of a team file's text: its name, the signature's state, and whether the rule takes the name. */
async function engineRead(file) {
  const T = Engine.teamRules(), N = Engine.teamNameRules();
  const r = T.v2TeamRead(fs.readFileSync(file, "utf8"));
  const state = r.team ? await T.v2TeamSigState(r.team) : "none";
  return { name: r.team ? r.team.name : undefined, valid: state === T.states.valid, taken: !!r.team && N.v2TeamNameWhy(r.team.name) === "",
    rev: r.team ? r.team.rev : undefined };
}
const SAID = Team.TEAM_NAME_SAID || {};   /* a tree before names has none, and each check below then reads red rather than the leg stopping */
/* [name, the sentence it is refused in, its variables]. */
const BAD = [
  ["", SAID.empty, {}], ["x".repeat(61), SAID.long, { MAX: 60, N: 61 }], ["\u{1F600}".repeat(61), SAID.long, { MAX: 60, N: 61 }],
  ["Sales\ndesk", SAID.hidden, {}], ["Sales\u0007", SAID.hidden, {}], ["x\u202ey", SAID.hidden, {}], ["x\u200by", SAID.hidden, {}],
  [" Sales", SAID.space, {}], ["Sales  desk", SAID.space, {}], [5, SAID.text, {}], [null, SAID.text, {}],
  ["\u3164", SAID.hidden, {}], ["x\u{E0041}y", SAID.hidden, {}], ["x\uFE0Fy", SAID.hidden, {}],
  ["a\u0301\u0302\u0303", SAID.marks, {}], ["\u0301a", SAID.marks, {}], ["!!!", SAID.blank, {}], ["\u{1F600}".repeat(60), SAID.blank, {}],
];
const refusedAs = (fn, frame, vars) => { try { fn(); return "not refused"; } catch (e) { return e && e.said && e.said.frame === frame && JSON.stringify(e.said.vars) === JSON.stringify(vars) ? "" : "said " + said(e && e.said || e.message); } };

await leg("tn1", async () => {
  const w = await world("tn1"), k = teamKit(w);
  const t = Team.withChannel(Team.newTeam({ id: k.teamId, catalogs: [], lead: { keyId: w.keyDoc.keyId, public: w.keyDoc.public }, name: "Zespół Łódź" }), ON_RELAY, EMPTY_RING);
  const dir = path.join(w.ud, "folder");
  fs.mkdirSync(dir, { recursive: true });
  await Team.writeTeam(dir, t, { key: w.keyPath, passphrase: PASS });
  const got = await engineRead(Team.teamPath(dir));
  /* MOVED with the engine's rule of b20dba24 (a name holds a letter or digit): sixty emoji alone are no name now (tn2 refuses them as
     "blank"), and sixty astral characters beside a letter still are. It said: "tn1 newTeam with a name writes it, writeTeam signs it, the
     pinned engine reads the name and verifies the file, and 60 astral characters are a name", asking "\u{1F600}".repeat(60). */
  const astral = "A" + "\u{1F600}".repeat(59);
  const sixty = Team.withChannel(Team.newTeam({ id: k.teamId, catalogs: [], lead: { keyId: w.keyDoc.keyId, public: w.keyDoc.public }, name: astral }), ON_RELAY, EMPTY_RING);
  const ok = t.name === "Zespół Łódź" && got.name === "Zespół Łódź" && got.valid && got.taken && sixty.name === astral;
  if (!ok) process.stderr.write("tn1 " + said(got) + NL);
  check(ok, "tn1 newTeam with a name writes it, writeTeam signs it, the pinned engine reads the name and verifies the file, and a letter with 59 astral characters is a name");
});

await leg("tn2", async () => {
  const w = await world("tn2"), k = teamKit(w);
  const lead = { keyId: w.keyDoc.keyId, public: w.keyDoc.public };
  const held = (() => { const t = Team.withChannel(Team.newTeam({ id: k.teamId, catalogs: [], lead }), ON_RELAY, EMPTY_RING); return t; })();
  const wrong = [];
  for (const [name, frame, vars] of BAD) {
    const a = refusedAs(() => Team.withChannel(Team.newTeam({ id: k.teamId, catalogs: [], lead, name }), ON_RELAY, EMPTY_RING), frame, vars);
    const b = refusedAs(() => Team.withName(held, name), frame, vars);
    if (a || b) wrong.push(said(name).slice(0, 30) + ": newTeam " + (a || "ok") + ", withName " + (b || "ok"));
  }
  const unnamed = Team.withChannel(Team.newTeam({ id: k.teamId, catalogs: [], lead }), ON_RELAY, EMPTY_RING);
  const ok = !wrong.length && !("name" in unnamed);
  if (!ok) process.stderr.write("tn2 " + wrong.join("; ") + NL);
  check(ok, "tn2 each bound is refused at write by newTeam and withName in its own sentence (empty, 61 characters, a line break, a control, a bidirectional, invisible or filler character, stray spaces, a third accent on one letter or one standing alone, no letter or digit, not text), and a team made with no name carries none");
});

await leg("tn3", async () => {
  /* One Studio each, since the limit of teams counts the ones kept before the press. */
  const w1 = await world("tn3a"), w2 = await world("tn3b"), w3 = await world("tn3c");
  const k1 = teamKit(w1), k2 = teamKit(w2), k3 = teamKit(w3);
  await Studio.startRelayTeam(null, startOpts(w1, k1, "  Customer \n  care "));
  await Studio.startRelayTeam(null, startOpts(w2, k2, ""));
  let refusal = null;
  try { await Studio.startRelayTeam(null, startOpts(w3, k3, "x".repeat(61))); } catch (e) { refusal = e; }
  const a = await engineRead(Team.teamPath(k1.mirror)), b = await engineRead(Team.teamPath(k2.mirror));
  const ok = a.name === "Customer care" && a.valid && b.name === undefined && b.valid
    && !!refusal && !!refusal.said && refusal.said.frame === SAID.long && !fs.existsSync(Team.teamPath(k3.mirror));
  if (!ok) process.stderr.write("tn3 " + said({ a, b, refusal: refusal && (refusal.said || refusal.message), left: fs.existsSync(Team.teamPath(k3.mirror)) }) + NL);
  check(ok, "tn3 startRelayTeam takes the typed name with its whitespace collapsed, makes a team with no name where none is typed, and refuses a name past the rule leaving no team file");
});

await leg("tn4", async () => {
  const w = await world("tn4"), k = teamKit(w);
  await Studio.startRelayTeam(null, startOpts(w, k, "Customer care"));
  const before = await engineRead(Team.teamPath(k.mirror));
  const o = { atFolder: k.mirror, teamKeys: k.teamKeys, userData: w.ud };
  const r = await Studio.setTeamName(k.mirror, w.keyPath, " Night  shift ", PASS, o);
  const after = await engineRead(Team.teamPath(k.mirror));
  const bytes = fs.readFileSync(Team.teamPath(k.mirror));
  let refusal = null;
  try { await Studio.setTeamName(k.mirror, w.keyPath, "Night\u0007shift", PASS, o); } catch (e) { refusal = e; }
  const same = fs.readFileSync(Team.teamPath(k.mirror)).equals(bytes);
  const ok = before.name === "Customer care" && after.name === "Night shift" && after.valid && after.rev > (before.rev || 0)
    && !!r && !!r.team && r.team.name === "Night shift" && !!refusal && !!refusal.said && refusal.said.frame === SAID.hidden && same;
  if (!ok) process.stderr.write("tn4 " + said({ before, after, team: r && r.team && { id: r.team.id, name: r.team.name }, refusal: refusal && (refusal.said || refusal.message), same }) + NL);
  check(ok, "tn4 setTeamName re-signs a team with no catalog at the next rev with the new name, the pinned engine verifies it, the reply's team carries it, and a refused rename leaves the file byte for byte");
});

// ---- the shell, under a stub electron (as tests/team-on-its-own.mjs loadShell) -------------------------------------------------------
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
  for (const key of Object.keys(env)) { was[key] = process.env[key]; process.env[key] = env[key]; }
  const load = Module._load, before = cacheMark();
  const dropCache = () => dropSince(before, main);
  Module._load = function (req) {
    if (req === "electron") return electron;
    if (req === "node:child_process" || req === "child_process") return cp;
    if (/studio-thread\.cjs$/.test(req)) return { call: async (verb, ...a) => thread(verb, ...a) };
    return load.apply(this, arguments);
  };
  const restore = () => { Module._load = load; dropCache(); for (const key of Object.keys(was)) { if (was[key] === undefined) delete process.env[key]; else process.env[key] = was[key]; } };
  try {
    dropCache();
    const shell = nodeRequire(main);
    const event = { senderFrame: { parent: null, url: pathToFileURL(ui).href }, sender: got.windows[0] && got.windows[0].webContents };
    return { shell, has: (ch) => typeof got.handlers[ch] === "function",
      ask: async (ch, ...a) => { const fn = got.handlers[ch]; if (!fn) throw new Error("no handler for " + ch); keyConfirmed(shell, ch); return fn(event, ...a); },
      done: async () => { try { if (shell.endRelay) await Promise.race([shell.endRelay(), new Promise((r) => setTimeout(r, 3000))]); } catch { /* exit stops it */ } restore(); } };
  } catch (err) { restore(); throw err; }
}
const studioThread = (verb, ...a) => { if (typeof Studio[verb] === "function") return Studio[verb](...a); throw new Error("no verb " + verb); };

await leg("tn5", async () => {
  const w = await world("tn5");
  const kit = nodeRequire(path.join(ROOT, "engine", "pinned", "relay", "test", "grant-kit.cjs"));
  fs.writeFileSync(path.join(w.ud, "relay-grant.json"), JSON.stringify(kit.grantFor(w.keyDoc.public, Date.now()), null, 1) + NL);
  const sh = await loadShell(w.ud, studioThread, { STUDIO_RELAY_ROOT: kit.ROOT.pub });
  try {
    const out = {};
    out.handlers = sh.has("studio:team-new") && sh.has("studio:team-name");
    if (!out.handlers) { check(false, "tn5 the shell answers studio:team-new and studio:team-name: " + said(out)); return; }
    const made = await sh.ask("studio:team-new", "Customer care");
    const row = Store.relayTeams(w.tf)[0];
    out.made = !!made && !made.error && !!row && (await engineRead(Team.teamPath(row.folder))).name === "Customer care";
    const teams = await sh.ask("studio:teams");
    out.listed = !!teams && Array.isArray(teams.teams) && teams.teams.some((t) => t && t.id === (row && row.team) && t.name === "Customer care");
    const renamed = await sh.ask("studio:team-name", row && row.team, "Night shift");
    const after = row ? await engineRead(Team.teamPath(row.folder)) : {};
    out.renamed = !!renamed && !renamed.error && after.name === "Night shift" && after.valid;
    const bytes = row ? fs.readFileSync(Team.teamPath(row.folder)) : Buffer.alloc(0);
    const no = await sh.ask("studio:team-name", row && row.team, "x".repeat(61));
    out.refused = !!no && !!no.error && said(no).indexOf("at most") >= 0 && fs.readFileSync(Team.teamPath(row.folder)).equals(bytes);
    const ok = Object.values(out).every((v) => v === true);
    if (!ok) process.stderr.write("tn5 " + said(out) + " made=" + said(made && (made.error || made.team)) + " renamed=" + said(renamed && renamed.error) + " no=" + said(no) + NL);
    check(ok, "tn5 through the shell a team made with a name is named in its file and in studio:teams, studio:team-name renames it at the team's own place, and a name past the rule is refused in its sentence with nothing changed");
  } finally { await sh.done(); }
});

// ---- the page ------------------------------------------------------------------------------------------------------------------
const { loadPage } = await import("./page-stand-in.mjs");
const actsIn = (html) => [...String(html).matchAll(/data-act="([^"]+)"/g)].map((m) => m[1]);
const ENT = { "&#39;": "'", "&quot;": '"', "&lt;": "<", "&gt;": ">", "&amp;": "&" };
const textOf = (html) => String(html).replace(/<[^>]*>/g, " ").replace(/&#39;|&quot;|&lt;|&gt;|&amp;/g, (m) => ENT[m]);
const wait = () => new Promise((r) => setTimeout(r, 30));
const TID = "t-0123456789abcdef";
function teamRow(name) {
  return Object.assign({ id: TID, sealed: true, led: true, connection: "relay", teammates: [], catalogs: ["c-lantern"],
    projects: [{ id: "c-lantern", dir: "C:\\catalogs\\Lantern", name: "Lantern" }],
    relay: { url: "https://relay.etiuda.test/relay/v1", rt: "0123456789abcdef0123456789abcdef" } }, name ? { name } : {});
}
async function homeTeam(teams, more) {
  const calls = [];
  let current = teams.slice();
  const api = {
    teams: async () => ({ teams: current }), projects: async () => ({ root: "C:\\Projects", projects: [] }),
    desks: async () => ({ error: null, folder: null, mark: null, signing: "", file: "none", reason: "", inside: false, keyHeld: false, canKeep: true, restorable: null, requests: [], team: null }),
    licence: async () => ({}), followState: async () => ({ follow: null }),
    teamNew: async (...a) => { calls.push(["teamNew"].concat(a)); return { created: true, relay: true, team: { id: TID } }; },
    teamRename: async (dir, name) => { calls.push(["teamRename", dir, name]); current = current.map((t) => Object.assign({}, t, { name })); return { error: null, team: null, requests: [] }; },
    teamEnd: async (id) => {
      calls.push(["teamEnd", id]);
      if (more && more.endRefused) return { error: more.endRefused };
      current = current.filter((t) => t.id !== id); return { ended: id, teamsCount: current.length };
    },
  };
  const home = loadPage({ uiLang: (more && more.uiLang) || "en", api, vars: more && more.vars });
  const P = home.page;
  Object.assign(P.S, { screen: "projects", home: "overview", projects: [], teams: current, teamTab: 0, teamPickDir: "", teamDir: "", desks: null, desksLoadedFor: "",
    open: null, host: { tour: { offered: true } } }, more && more.lic ? { lic: more.lic } : {});
  await P.ACTS.home({ getAttribute: (k) => (k === "data-v" ? "team" : null) }); await wait();
  return { P, main: () => home.node("#main").innerHTML, calls, home };
}

await leg("tn6", async () => {
  const out = {};
  const named = await homeTeam([teamRow("Customer care")]), unnamed = await homeTeam([teamRow("")]);
  out.named = textOf(named.main()).indexOf("Customer care") >= 0;
  out.fallback = textOf(unnamed.main()).indexOf("Lantern") >= 0 && textOf(unnamed.main()).indexOf("Customer care") < 0;
  /* The canvas (2026-11-29) draws the teams beside the catalogs and, with no catalog at all, only the start block, so the Overview is
     read with one catalog on no team; the team's card then names the team. Was: read with no catalog, the map naming the team. */
  named.P.S.projects = [{ dir: "C:/Projects/Buoys", id: "c-buoys", name: "Buoys", counts: { cards: 1 }, rev: 0 }];
  named.P.S.home = "overview"; named.P.paintProjects();
  out.overview = textOf(named.main()).indexOf("Customer care") >= 0;
  /* The default is written in the field; left so no name is sent, and the default stands until Rename; changed, what was typed is. */
  const make = async (typed) => {
    const h = await homeTeam([], { lic: { accountName: "Stanislaw Nowak" } });
    await h.P.ACTS["team-new"](); await wait();
    const cover = h.P.teamCoverHtml(), asked = h.P.S.cover === "team" && h.calls.length === 0 && /id="teamNewName"[^>]*value="Stanislaw Nowak(&#39;|')s team"/.test(cover);
    h.home.node("#teamNewName").value = typed;
    await h.P.ACTS["do-team-new"](); await wait(); await wait();
    return { asked, sent: h.calls.filter((c) => c[0] === "teamNew").map((c) => c.join("|")).join(), shut: h.P.S.cover === null };
  };
  const kept = await make("Stanislaw Nowak's team"), typed = await make("Night shift ");
  out.field = kept.asked && typed.asked && kept.shut && typed.shut;
  out.sent = kept.sent === "teamNew" && typed.sent === "teamNew|Night shift";
  const pl = await homeTeam([teamRow("Customer care")], { uiLang: "pl" });
  await pl.P.ACTS["team-rename"](); await wait();
  const plRename = textOf(pl.P.teamCoverHtml());
  out.polish = /Nazwa zespołu/.test(plRename) && /Zmiana nazwy zespołu/.test(plRename) && !/Rename|Team name/.test(plRename);
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tn6 " + said(out) + " cover=" + said(textOf(cover).replace(/\s+/g, " ").slice(0, 200)) + " pl=" + said(plCover.replace(/\s+/g, " ").slice(0, 200)) + NL);
  check(ok, "tn6 the page names a team by its name on the Team screen and the Overview, by its catalogs where it has none; New team asks with the default name written, and sends only a name that was changed; Polish has every new word");
});

await leg("tn7", async () => {
  const h = await homeTeam([teamRow("Customer care")]);
  const acts = actsIn(h.main());
  await h.P.ACTS["team-rename"](); await wait();
  const cover = h.P.teamCoverHtml ? h.P.teamCoverHtml() : "";
  const shown = acts.indexOf("team-rename") >= 0 && h.P.S.cover === "team" && h.P.S.teamWant === "rename" && /value="Customer care"/.test(cover)
    && actsIn(cover).indexOf("do-team-rename") >= 0;
  h.home.node("#teamRenameName").value = "Night shift";
  await h.P.ACTS["do-team-rename"](); await wait(); await wait();
  const sent = h.calls.some((c) => c[0] === "teamRename" && c[2] === "Night shift") && h.P.S.cover === null && textOf(h.main()).indexOf("Night shift") >= 0;
  if (!(shown && sent)) process.stderr.write("tn7 " + said({ shown, sent, acts, calls: h.calls, cover: h.P.S.cover }) + NL);
  check(shown && sent, "tn7 the Team screen offers Rename this team, its cover holds the name now, and its press sends what was typed to teamRename and shows the new name");
});

/* THE HEAD'S THREE ACTS ASK IN A BUBBLE: Rename…, End team… and New team… each open a confirmation bubble hung from
   the button pressed, holding Cancel and Confirm; End team acts only on its Confirm, and a refusal is said in the bubble. */
await leg("tn8", async () => {
  const out = {};
  const bare = Object.assign(teamRow("Customer care"), { catalogs: [], projects: [] });
  const foot = (html) => [...String(html).matchAll(/<button class="btn( solid)?" data-act="([^"]+)"[^>]*>([^<]*)<\/button>/g)].map((m) => [m[2], m[3], !!m[1]]);
  const hung = (h, act) => {
    const F = h.P.__get("COVER_FROM"), f = F && F[h.P.S.cover];
    const sel = typeof f === "function" ? String(f() || "") : "";
    return sel.indexOf('[data-act="' + act + '"]') === 0;
  };
  const asks = (h, act, press) => {
    const f = foot(h.P.teamCoverHtml()), T = h.P.T;
    return h.P.S.cover === "team" && hung(h, act)
      && f.some(([a, w]) => a === "cover-close" && w === T("Cancel")) && f.some(([a, w]) => a === press && w === T("Confirm"));
  };
  const r = await homeTeam([bare]);
  await r.P.ACTS["team-rename"](); await wait();
  out.rename = asks(r, "team-rename", "do-team-rename") && /id="teamRenameName"[^>]*value="Customer care"/.test(r.P.teamCoverHtml());
  const n = await homeTeam([bare]);
  out.newOffered = actsIn(n.main()).indexOf("team-new") >= 0;
  await n.P.ACTS["team-new"](); await wait();
  out.newTeam = asks(n, "team-new", "do-team-new") && n.calls.every((c) => c[0] !== "teamNew");
  await n.P.ACTS["cover-close"](); await wait();
  out.newCancelled = n.P.S.cover === null && n.calls.every((c) => c[0] !== "teamNew");
  const e = await homeTeam([bare]);
  const endBtn = { getAttribute: (k) => (k === "data-team" ? TID : k === "data-act" ? "team-end" : null) };
  out.endOffered = new RegExp('data-act="team-end" data-team="' + TID + '"').test(e.main());
  await e.P.ACTS["team-end"](endBtn); await wait();
  out.endAsks = asks(e, "team-end", "do-team-end") && e.calls.every((c) => c[0] !== "teamEnd");
  await e.P.ACTS["cover-close"](); await wait();
  out.cancelled = e.P.S.cover === null && e.calls.every((c) => c[0] !== "teamEnd");
  await e.P.ACTS["team-end"](endBtn); await wait();
  if (e.P.ACTS["do-team-end"]) await e.P.ACTS["do-team-end"]();
  await wait();
  out.ended = e.P.S.cover === null && e.calls.filter((c) => c[0] === "teamEnd").map((c) => c[1]).join() === TID && !(e.P.S.teams || []).length;
  const NOT_LEAD = "This Studio does not lead that team, so the team was not ended.";
  const x = await homeTeam([bare], { endRefused: NOT_LEAD });
  await x.P.ACTS["team-end"](endBtn); await wait();
  if (x.P.ACTS["do-team-end"]) await x.P.ACTS["do-team-end"]();
  await wait();
  out.refusalSaid = x.P.S.cover === "team" && /data-err/.test(x.P.teamCoverHtml()) && textOf(x.P.teamCoverHtml()).indexOf(x.P.T(NOT_LEAD)) >= 0;
  const pl = await homeTeam([bare], { uiLang: "pl" });
  await pl.P.ACTS["team-end"](endBtn); await wait();
  out.polish = pl.P.T("Confirm") !== "Confirm" && asks(pl, "team-end", "do-team-end");
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tn8 " + said(out) + NL);
  check(ok, "tn8 Rename, New team and End team each open a confirmation bubble hung from the button pressed, with Cancel and Confirm; End team acts only on Confirm, Cancel does nothing, and a refusal is said in the bubble; Polish has Confirm");
});

/* A TEAM BUBBLE GOES WITH ITS CONTEXT: Rename's and End's bubbles are cancelled, as by Cancel, when the screen or the tab changes;
   nothing is sent. */
await leg("tn9", async () => {
  const out = {};
  const bare = Object.assign(teamRow("Customer care"), { catalogs: [], projects: [] });
  const endBtn = { getAttribute: (k) => (k === "data-team" ? TID : k === "data-act" ? "team-end" : null) };
  const r = await homeTeam([bare]);
  await r.P.ACTS["team-rename"](); await wait();
  out.renameUp = r.P.S.cover === "team" && r.P.S.teamWant === "rename";
  await r.P.ACTS.home({ getAttribute: (k) => (k === "data-v" ? "overview" : null) }); await wait();
  out.renameGoneOnScreen = r.P.S.cover === null && r.P.S.home === "overview";
  const e = await homeTeam([bare]);
  await e.P.ACTS["team-end"](endBtn); await wait();
  out.endUp = e.P.S.cover === "team" && e.P.S.teamWant === "end";
  if (e.P.ACTS.settings) await e.P.ACTS.settings();
  await wait();
  out.endGoneOnTab = e.P.S.cover === null && e.P.S.screen === "settings" && e.calls.every((c) => c[0] !== "teamEnd" && c[0] !== "teamRename");
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tn9 " + said(out) + NL);
  check(ok, "tn9 Rename's and End team's bubbles are cancelled when the screen or the tab changes, and nothing is sent");
});

/* END'S BUBBLE BELONGS TO ITS TEAM: switching to another team from the head's menu cancels it, so its Confirm never acts on a team
   no longer on screen. */
await leg("tn10", async () => {
  const out = {};
  const OTHER = "t-fedcba9876543210";
  const one = Object.assign(teamRow("Customer care"), { catalogs: [], projects: [] });
  const two = Object.assign(teamRow("Night shift"), { id: OTHER, catalogs: [], projects: [] });
  const h = await homeTeam([one, two]);
  await h.P.ACTS["team-end"]({ getAttribute: (k) => (k === "data-team" ? TID : k === "data-act" ? "team-end" : null) }); await wait();
  out.endUp = h.P.S.cover === "team" && h.P.S.teamWant === "end" && h.P.S.teamEnding === TID;
  await h.P.ACTS["team-tab"]({ getAttribute: (k) => (k === "data-i" ? "1" : null), closest: () => null }); await wait();
  out.goneOnTeamTab = h.P.S.teamTab === 1 && h.P.S.cover === null && !h.P.S.teamEnding && h.calls.every((c) => c[0] !== "teamEnd");
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tn10 " + said(out) + NL);
  check(ok, "tn10 End team's bubble is cancelled when another team is chosen, its team forgotten, and nothing is sent");
});

// ---- the default name ----------------------------------------------------------------------------------------------------------
const ACCOUNT = { accountName: "Stanislaw Nowak" };
const headOf = (h) => textOf((/<div class="tp-head"><h1>([\s\S]*?)<\/h1>/.exec(h.main()) || [, ""])[1]).trim();
async function overviewOf(h) {
  h.P.S.projects = [{ dir: "C:\\catalogs\\Lantern", id: "c-lantern", name: "Lantern", counts: { cards: 1 }, rev: 1 }];
  h.P.S.home = "overview"; h.P.paintProjects();
  return textOf(h.main()).replace(/\s+/g, " ");
}
/* A request's toast as the shell shows it (src/waiting.mjs checkWaiting), for a team with no name, from the leader's full name. */
async function toastTitle(lang, leadName, stored) {
  const W = await import("../src/waiting.mjs");
  const shown = [];
  class Note { constructor(o) { this.opts = o; shown.push(this); } on() { return this; } show() {} }
  await W.checkWaiting({ electron: { app: { setAppUserModelId() {} }, Notification: Note }, projects: [{ dir: "/catalogs/lantern", name: "Lantern" }],
    listProposals: async () => ({ proposals: [] }), desksFor: async () => ({ team: Object.assign({ id: TID, roster: [] }, stored ? { name: stored } : {}), requests: [{ id: "desk-req-1", name: "Ola", state: "asks" }] }),
    licencePaused: false, store: { told: [] }, writeStore: () => {}, windowState: { isVisible: true, isMinimized: false, isFocused: false },
    lang, leadName, genitive: (n) => Engine.polishRules().plGenitive(n) });
  return shown.length ? String(shown[0].opts.title) : "";
}

await leg("tn11", async () => {
  const out = {};
  const en = await homeTeam([teamRow("")], { lic: ACCOUNT });
  out.enHead = headOf(en) === "Stanislaw Nowak's team";
  out.enOverview = (await overviewOf(en)).indexOf("Stanislaw Nowak's team") >= 0;
  const pl = await homeTeam([teamRow("")], { uiLang: "pl", lic: ACCOUNT });
  out.plHead = headOf(pl) === "Zespół: Stanislaw Nowak";
  out.plOverview = (await overviewOf(pl)).indexOf("Zespół: Stanislaw Nowak") >= 0 && !/Nowak's|Stanisława/.test(textOf(pl.main()));
  const family = await homeTeam([teamRow("")], { lic: { accountName: "Nowak, Stanislaw" } });
  out.familyFirst = headOf(family) === "Stanislaw Nowak's team";
  const none = await homeTeam([teamRow("")], { lic: {} });
  out.noAccount = headOf(none) === "Lantern";
  const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  out.toastEn = (await toastTitle("en", "Nowak, Stanislaw")) === "Ola requests to join Stanislaw Nowak's team";
  /* MOVED: was "do zespołu Stanisława"; a Polish sentence takes a default as the leader's name in quotation marks (tn14). */
  out.toastPl = (await toastTitle("pl", "Stanislaw Nowak")) === "Prośba o dołączenie do zespołu „Stanislaw Nowak”: Ola";
  out.toastNone = (await toastTitle("en", "")) === "Ola requests to join this team" && (await toastTitle("pl", "")) === "Prośba o dołączenie do tego zespołu: Ola";
  /* A stored name that is a default for the leader, the older form included, is drawn as none given. */
  out.toastOld = (await toastTitle("pl", "Stanislaw Nowak", "Zespół Stanisława")) === "Prośba o dołączenie do zespołu „Stanislaw Nowak”: Ola";
  out.shellHands = /leadName: accountFullName\(\),/.test(shell) && /genitive: \(n\) => require\("\.\.\/src\/engine\.mjs"\)\.polishRules\(\)\.plGenitive\(n\)/.test(shell);
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tn11 " + said(out) + " en=" + said(headOf(en)) + " pl=" + said(headOf(pl)) + " toast=" + said(await toastTitle("pl", "Stanislaw Nowak")) + NL);
  check(ok, "tn11 a team never renamed is Stanislaw Nowak's team in English and Zespół: Stanislaw Nowak in Polish on the Team screen and the Overview, the full name the account's (Family, Given turned round), and so in a request's toast in the shell's language; with no account name it keeps its catalogs' name");
});

await leg("tn12", async () => {
  const out = {};
  const en = await homeTeam([teamRow("Night shift")], { lic: ACCOUNT });
  const pl = await homeTeam([teamRow("Night shift")], { uiLang: "pl", lic: ACCOUNT });
  out.en = headOf(en) === "Night shift" && !/Stanislaw/.test(textOf(en.main()));
  out.pl = headOf(pl) === "Night shift" && !/Stanisław|Stanislaw/.test(textOf(pl.main()));
  const r = await homeTeam([teamRow("")], { lic: ACCOUNT });
  await r.P.ACTS["team-rename"](); await wait();
  const cover = r.P.teamCoverHtml();
  out.placeholder = /id="teamRenameName"[^>]*placeholder="Stanislaw Nowak&#39;s team"[^>]*value=""/.test(cover) || /id="teamRenameName"[^>]*placeholder="Stanislaw Nowak's team"[^>]*value=""/.test(cover);
  r.home.node("#teamRenameName").value = "Nocna zmiana";
  await r.P.ACTS["do-team-rename"](); await wait(); await wait();
  out.sent = r.calls.some((c) => c[0] === "teamRename" && c[2] === "Nocna zmiana") && headOf(r) === "Nocna zmiana";
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tn12 " + said(out) + " cover=" + said(cover.slice(0, 600)) + NL);
  check(ok, "tn12 a renamed team shows what was typed in English and in Polish, never the default; Rename on a team with none offers the default as the placeholder, empty, and sends what was typed");
});

await leg("tn14", async () => {
  const out = {};
  const pl = await homeTeam([teamRow("")], { uiLang: "pl", lic: ACCOUNT }), T = pl.P.T, name = pl.P.__get("teamName");
  const drawn = name(teamRow(""));
  out.drawn = drawn === "Zespół: Stanislaw Nowak";
  out.goes = T("Part way off {TEAM}", { TEAM: drawn }) === "W trakcie odłączania od zespołu „Stanislaw Nowak”";
  out.end = T("End {TEAM}?", { TEAM: drawn }) === "Rozwiązać zespół „Stanislaw Nowak”?";
  out.leader = T("{TEAM} has a new team leader", { TEAM: drawn }) === "Zespół „Stanislaw Nowak” ma nowego lidera";
  out.colon = T("Give {TEAM} a team leader", { TEAM: drawn }) === "Nowy lider dla zespołu: „Stanislaw Nowak”";
  out.alone = T("{TEAM}. Computers: {N}. Computers with the new revision: {K}. Enter opens Team.", { TEAM: drawn, N: 1, K: 1 }).indexOf("Zespół: Stanislaw Nowak. ") === 0;
  const typed = name(teamRow("Nocna zmiana"));
  out.renamed = T("Part way off {TEAM}", { TEAM: typed }) === "W trakcie odłączania od zespołu Nocna zmiana" && T("End {TEAM}?", { TEAM: typed }) === "Rozwiązać zespół Nocna zmiana?";
  const en = await homeTeam([teamRow("")], { lic: ACCOUNT });
  out.english = en.P.T("Part way off {TEAM}", { TEAM: en.P.__get("teamName")(teamRow("")) }) === "Part way off Stanislaw Nowak's team";
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tn14 " + said(out) + " goes=" + said(T("Part way off {TEAM}", { TEAM: drawn })) + NL);
  check(ok, "tn14 inside a Polish sentence, after a colon too, a default name is the leader's full name alone in quotation marks, and it stands whole where it opens a label; a renamed team keeps its typed name, and English the whole name");
});

await leg("tn13", async () => {
  const out = {};
  const OTHER = "t-fedcba9876543210";
  const named = teamRow("Customer care"), unnamed = Object.assign(teamRow(""), { id: OTHER, catalogs: [], projects: [] });
  for (const lang of ["en", "pl"]) {
    const h = await homeTeam([named, unnamed], { uiLang: lang, lic: ACCOUNT });
    out[lang + "Head"] = headOf(h) === "Customer care";
    h.P.S.tpMenu = true; h.P.paint(); await wait();
    const menu = textOf((/data-tp-menu>([\s\S]*?)<\/div>/.exec(h.main()) || [, ""])[1]);
    out[lang + "Menu"] = menu.indexOf("Customer care") >= 0 && menu.indexOf(lang === "pl" ? "Zespół: Stanislaw Nowak" : "Stanislaw Nowak's team") >= 0;
    out[lang + "Overview"] = (await overviewOf(h)).indexOf("Customer care") >= 0;
  }
  const elsewhere = await homeTeam([Object.assign(teamRow(""), { led: false })], { lic: ACCOUNT });
  out.ledElsewhere = headOf(elsewhere) === "Lantern";
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tn13 " + said(out) + NL);
  check(ok, "tn13 a team whose file names it shows that name in the head, its menu and the Overview in either language beside a team showing the default; a team led by another key with no name keeps its catalogs' name");
});

/* The genitive is the pinned engine's own, as the shell hands it. */
await leg("tn16", async () => {
  const { isDefaultTeamName } = await import("../src/team-default.mjs");
  const gen = Engine.polishRules().plGenitive, who = "Stanislaw Nowak", out = {};
  const is = (name, person) => isDefaultTeamName(name, person === undefined ? who : person, gen);
  out.today = is("Stanislaw Nowak's team") && is("Zespół: Stanislaw Nowak");
  out.older = is("Stanislaw's team") && is("Zespół Stanisława") && is("Zespół Stanislaw");
  out.family = is("Stanislaw Nowak's team", "Nowak, Stanislaw") && is("Zespół: Stanislaw Nowak", "Nowak, Stanislaw") && is("Stanislaw's team", "Nowak, Stanislaw") && is("Zespół Stanisława", "Nowak, Stanislaw");
  out.another = !is("Ada's team") && !is("Zespół Ady") && !is("Zespół: Ada Lovelace") && !is("Stanislaw Kowalski's team");
  out.typed = !is("Night shift") && !is("Stanislaw") && !is("Zespół") && !is("Zespół Stanisława, nocny") && !is("");
  out.nobody = !is("'s team", "") && !is("Zespół ", "") && !is("Zespół: ", null);
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tn16 " + said(out) + NL);
  check(ok, "tn16 a stored name counts as none given where it is a default for the team's leader, in either language, in today's form or the older one from the first name; a typed name and another person's default do not");
});

/* Each plant is the line carrying its mark, replaced in a scratch copy; the copy's own run of the one leg must go red (tests/plant-copy.mjs). */
await leg("tn17", async () => {
  const told = (name, person) => Team.teamNameTold(name === undefined ? {} : { name }, person === undefined ? "Stanislaw Nowak" : person), out = {};
  out.given = told("Night shift") === "Night shift" && told("Ada's team") === "Ada's team" && told("Night shift", null) === "Night shift";
  out.none = told() === "" && Team.teamNameTold(null, "Stanislaw Nowak") === "" && told("two\nlines") === "";
  out.default = ["Stanislaw Nowak's team", "Zespół: Stanislaw Nowak", "Stanislaw's team", "Zespół Stanisława"].every((n) => told(n) === "");
  /* The shell gives it with every key it gives, read of the team's file and the account signed in. */
  const pass = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8").split("async function teamKeysPass() {")[1].split("\n}\n")[0];
  out.shell = pass.includes("name = T.teamNameTold(file, readServiceState().signinName)") && pass.includes(".slice(0, TEAM_KEY_REMOVED), name }") && pass.includes("was.same && was.name === name");
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tn17 " + said(out) + NL);
  check(ok, "tn17 the licence service is given the name the leader gave a team, and none for a team with no name, a name past the rule or a default for its leader; the shell gives it with the team's key, again where only the name differs");
});

const PLANTS = [
  { mark: "team-name-refuse", leg: "tn2", rel: "src/team.mjs", line: "  return null;" },
  { mark: "new-team-name", leg: "tn2", rel: "src/team.mjs", line: "  ;" },
  { mark: "with-name-field", leg: "tn4", rel: "src/team.mjs", line: "  ;" },
  { mark: "start-team-name", leg: "tn3", rel: "src/studio.mjs", line: "    {}));" },
  { mark: "summary-team-name", leg: "tn4", rel: "src/studio.mjs", line: "    ...({})," },
  { mark: "reader-team-name", leg: "tn5", rel: "src/team-reader.mjs", line: "      ...({})," },
  { mark: "ui-team-name", leg: "tn6", rel: "ui/app.js", line: "  const teamName = (t) => false" },
  /* ui-new-name-field went with Make a team's cover. ui-new-name-sent RE-AIMED: was "API.teamNew()" sending nothing typed, now a name sent. */
  { mark: "ui-new-name-sent", leg: "tn6", rel: "ui/app.js", line: "      try { r = await API.teamNew(\"Team\"); } catch (e) { r = null; }" },
  { mark: "ui-team-default", leg: "tn11", rel: "ui/app.js", line: "    || \"\";" },
  { mark: "ui-team-default-pl", leg: "tn11", rel: "ui/app.js", line: "    const full = T(\"{PERSON}'s team\", { PERSON: person.split(\" \")[0] });" },
  { mark: "toast-team-default", leg: "tn11", rel: "src/waiting.mjs", line: "    const teamName = named;" },
  { mark: "st-toast-first", leg: "tn11", rel: "shell/main.js", line: "    leadName: \"\"," },
  { mark: "ui-team-own", leg: "tn13", rel: "ui/app.js", line: "  const teamOwnName = (t) => false" },
  { mark: "ui-rename-default", leg: "tn12", rel: "ui/app.js", line: "      const shown = \"\";" },
  { mark: "team-zesp", leg: "tn14", rel: "ui/lang.js", line: "  const teamSlot = (name) => name;" },
  { mark: "ui-team-zesp-said", leg: "tn14", rel: "ui/app.js", line: "    void full;" },
  { mark: "ui-rename-btn", leg: "tn7", rel: "ui/app.js", line: "          + \"\"" },
  { mark: "ui-rename-cover", leg: "tn7", rel: "ui/app.js", line: "        + \"</div>\";" },
];
if (!ONLY) {
  const { copyPlants } = await import("./plant-copy.mjs");
  const skip = (line) => process.stdout.write("  SKIP " + line + NL);
  copyPlants({ root: ROOT, self: fileURLToPath(import.meta.url), label: "team-name", onlyVar: "TEAM_NAME_ONLY", plants: PLANTS, check, skip });
}

process.stdout.write("team-name: asserted " + asserted + ", failed " + failed + NL);
process.exit(failed ? 1 : 0);
