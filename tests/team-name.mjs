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
 *      Make a team carries a Team name field and its press sends what was typed; Polish has every new word
 * tn7  the Team screen offers Rename this team, whose cover holds the name now and whose press sends what was typed to teamRename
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
import * as Engine from "../src/engine.mjs";
import { clearScratch } from "./scratch.mjs";
import { seatEnv } from "./seated.mjs";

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
  const t = Team.newTeam({ id: k.teamId, catalogs: [], lead: { keyId: w.keyDoc.keyId, public: w.keyDoc.public }, name: "Zespół Łódź" });
  const dir = path.join(w.ud, "folder");
  fs.mkdirSync(dir, { recursive: true });
  await Team.writeTeam(dir, t, { key: w.keyPath, passphrase: PASS });
  const got = await engineRead(Team.teamPath(dir));
  /* MOVED with the engine's rule of b20dba24 (a name holds a letter or digit): sixty emoji alone are no name now (tn2 refuses them as
     "blank"), and sixty astral characters beside a letter still are. It said: "tn1 newTeam with a name writes it, writeTeam signs it, the
     pinned engine reads the name and verifies the file, and 60 astral characters are a name", asking "\u{1F600}".repeat(60). */
  const astral = "A" + "\u{1F600}".repeat(59);
  const sixty = Team.newTeam({ id: k.teamId, catalogs: [], lead: { keyId: w.keyDoc.keyId, public: w.keyDoc.public }, name: astral });
  const ok = t.name === "Zespół Łódź" && got.name === "Zespół Łódź" && got.valid && got.taken && sixty.name === astral;
  if (!ok) process.stderr.write("tn1 " + said(got) + NL);
  check(ok, "tn1 newTeam with a name writes it, writeTeam signs it, the pinned engine reads the name and verifies the file, and a letter with 59 astral characters is a name");
});

await leg("tn2", async () => {
  const w = await world("tn2"), k = teamKit(w);
  const lead = { keyId: w.keyDoc.keyId, public: w.keyDoc.public };
  const held = (() => { const t = Team.newTeam({ id: k.teamId, catalogs: [], lead }); return t; })();
  const wrong = [];
  for (const [name, frame, vars] of BAD) {
    const a = refusedAs(() => Team.newTeam({ id: k.teamId, catalogs: [], lead, name }), frame, vars);
    const b = refusedAs(() => Team.withName(held, name), frame, vars);
    if (a || b) wrong.push(said(name).slice(0, 30) + ": newTeam " + (a || "ok") + ", withName " + (b || "ok"));
  }
  const unnamed = Team.newTeam({ id: k.teamId, catalogs: [], lead });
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
  const load = Module._load, before = new Set(Object.keys(nodeRequire.cache));
  const dropCache = () => { delete nodeRequire.cache[main]; for (const key of Object.keys(nodeRequire.cache)) if (!before.has(key)) delete nodeRequire.cache[key]; };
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
      ask: async (ch, ...a) => { const fn = got.handlers[ch]; if (!fn) throw new Error("no handler for " + ch); return fn(event, ...a); },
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
    teamNew: async (name) => { calls.push(["teamNew", name]); return { created: true, relay: true, team: { id: TID } }; },
    teamRename: async (dir, name) => { calls.push(["teamRename", dir, name]); current = current.map((t) => Object.assign({}, t, { name })); return { error: null, team: null, requests: [] }; },
  };
  const home = loadPage({ uiLang: (more && more.uiLang) || "en", api });
  const P = home.page;
  Object.assign(P.S, { screen: "projects", home: "overview", projects: [], teams: current, teamTab: 0, teamPickDir: "", teamDir: "", desks: null, desksLoadedFor: "",
    open: null, host: { tour: { offered: true } } });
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
  const fresh = await homeTeam([]);
  await fresh.P.ACTS["team-new"](); await wait();
  const cover = fresh.P.teamCoverHtml ? fresh.P.teamCoverHtml() : "";
  out.field = /id="teamNewName"/.test(cover) && /Team name/.test(textOf(cover));
  fresh.home.node("#teamNewName").value = "  Customer care ";
  await fresh.P.ACTS["do-team-new"](); await wait(); await wait();
  out.sent = fresh.calls.length === 1 && fresh.calls[0][0] === "teamNew" && fresh.calls[0][1] === "  Customer care ";
  const pl = await homeTeam([teamRow("Customer care")], { uiLang: "pl" });
  await pl.P.ACTS["team-new"](); await wait();
  const plCover = textOf(pl.P.teamCoverHtml());
  await pl.P.ACTS["team-rename"](); await wait();
  const plRename = textOf(pl.P.teamCoverHtml());
  out.polish = /Nazwa zespołu/.test(plCover) && !/Team name|For example/.test(plCover) && /Zmiana nazwy zespołu/.test(plRename) && !/Rename/.test(plRename);
  const ok = Object.values(out).every((v) => v === true);
  if (!ok) process.stderr.write("tn6 " + said(out) + " cover=" + said(textOf(cover).replace(/\s+/g, " ").slice(0, 200)) + " pl=" + said(plCover.replace(/\s+/g, " ").slice(0, 200)) + NL);
  check(ok, "tn6 the page names a team by its name on the Team screen and the Overview, by its catalogs where it has none; Make a team carries a Team name field and sends what was typed; Polish has every new word");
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

/* Each plant is the line carrying its mark, replaced in a scratch copy; the copy's own run of the one leg must go red (tests/plant-copy.mjs). */
const PLANTS = [
  { mark: "team-name-refuse", leg: "tn2", rel: "src/team.mjs", line: "  return null;" },
  { mark: "new-team-name", leg: "tn2", rel: "src/team.mjs", line: "  ;" },
  { mark: "with-name-field", leg: "tn4", rel: "src/team.mjs", line: "  ;" },
  { mark: "start-team-name", leg: "tn3", rel: "src/studio.mjs", line: "    {}));" },
  { mark: "summary-team-name", leg: "tn4", rel: "src/studio.mjs", line: "    ...({})," },
  { mark: "reader-team-name", leg: "tn5", rel: "src/team-reader.mjs", line: "      ...({})," },
  { mark: "ui-team-name", leg: "tn6", rel: "ui/app.js", line: "  const teamName = (t) => false" },
  { mark: "ui-new-name-field", leg: "tn6", rel: "ui/app.js", line: "        + \"\"" },
  { mark: "ui-new-name-sent", leg: "tn6", rel: "ui/app.js", line: "      try { r = await API.teamNew(); } catch (e) { r = null; }" },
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
