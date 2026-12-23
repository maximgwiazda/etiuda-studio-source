/* SETTINGS S3: RESET DEFAULTS, ANIMATIONS, DENSITY, THE KEPT CATALOGS, AND EVERY CATALOG IN A NEW TAB.
 *
 * gate-kind: node
 *
 *     node tests/settings-prefs.mjs [--keep]
 *
 * Proves the six legs of run S3:
 *   sp1  each pref survives a restart (stored in studio.json, read back on restart)
 *   sp2  Reset defaults clears the merged whitelist (settings + tabs, tour, keyNudge, recentCleared) with Undo, and keeps key, licence, root and AI service
 *   sp3  Animations off stills every site the system's reduced motion stills
 *   sp4  Compact shortens table rows
 *   sp5  every catalog opens in a new tab, whatever an older store says, and Settings offers no choice of it
 *   sp6  launch always reopens the kept catalogs
 *
 *   and a store of Studio's own folder that another program holds for a moment is never written over (hs; --held alone)
 *
 * Node only, no Electron window.
 */
import { quietSync } from "./reg-stand-on.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import Module, { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as S from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { useRunKey, startsAtSignIn, studioOn } from "./login-run-stub.mjs";
import OffWindows from "./off-windows.cjs";
import { seatEnv, seatState } from "./seated.mjs";
import { cacheMark, dropSince, dropEntry } from "./cache-drop.mjs";

let labApp = null;
const nodeRequire = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const MAIN = path.join(ROOT, "shell", "main.js");
const UI = path.join(ROOT, "ui", "index.html");
const SCRATCH = path.join(ROOT, "scratch", "settings-prefs");

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
/* A skip is not a pass, and it is said and counted. Only sp2f uses it, off Windows (tests/off-windows.cjs). */
function skip(line) { skipped++; process.stdout.write("  SKIP  " + line + "\n"); }

const NOT_SAVED = "The settings file could not be written.";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));

const TEST_VAULT = {
  available: () => true,
  seal: (b) => Buffer.from("sealed:" + Buffer.from(b).toString("base64")),
  open: (b) => {
    const s = Buffer.from(b).toString("utf8");
    if (!s.startsWith("sealed:")) throw new Error("bad seal");
    return Buffer.from(s.slice(7), "base64");
  },
};

async function loadShellLab(ud) {
  const got = { handlers: {}, windows: [] };

  class Win {
    constructor() {
      this.webContents = {
        id: 1,
        on() {},
        once() {},
        send() {},
        setWindowOpenHandler() {},
        getURL: () => pathToFileURL(UI).href,
      };
      got.windows.push(this);
    }
    on() {}
    once() {}
    isDestroyed() { return false; }
    isMaximized() { return false; }
    isMinimized() { return false; }
    close() {}
    focus() {}
    restore() {}
    loadFile() {}
    show() {}
    showInactive() {}
    setMinimumSize() {}
  }

  const electron = {
    app: {
      commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} },
      getPath: (name) => (name === "userData" ? ud : (name === "documents" ? path.join(ud, "docs") : path.join(ud, name))),
      getVersion: () => "0.1.0",
      getLocale: () => "en-GB",
      requestSingleInstanceLock: () => true,
      isPackaged: false,
      whenReady: () => Promise.resolve(),
      on() {},
      quit() {},
      exit() {},
    },
    BrowserWindow: Object.assign(Win, { fromWebContents: () => got.windows[0] || null, getAllWindows: () => got.windows }),
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) },
    dialog: {
      showMessageBox: () => Promise.resolve({ response: 0 }),
      showOpenDialog: () => Promise.resolve({ canceled: true, filePaths: [] }),
      showSaveDialog: () => Promise.resolve({ canceled: true, filePath: "" }),
    },
    nativeTheme: { themeSource: "system", shouldUseDarkColors: false },
    clipboard: { writeText() {} },
    safeStorage: TEST_VAULT,
    screen: { getAllDisplays: () => [], getPrimaryDisplay: () => ({}), on() {}, removeListener() {} },
    session: {
      defaultSession: {
        setPermissionRequestHandler() {},
        setPermissionCheckHandler() {},
        setDevicePermissionHandler() {},
        setSpellCheckerLanguages() {},
        setSpellCheckerDictionaryDownloadURL() {},
        setSpellCheckerEnabled() {},
      },
    },
    shell: {
      openPath: () => Promise.resolve(""),
      trashItem: async () => {},
    },
    ipcMain: { handle: (ch, fn) => { got.handlers[ch] = fn; }, on() {} },
    net: { fetch: () => Promise.reject(new Error("network forbidden")) },
  };
  useRunKey(electron.app); /* the Run key as Electron keeps it, by name and arguments */
  labApp = electron.app; /* the login-item leg sets packaged and the stored state on it */

  const thread = { call: async () => ({}) };
  const quiet = { on() {}, unref() {}, kill() {}, pid: 0, stdout: { on() {} }, stderr: { on() {} }, stdin: { end() {}, write() {} } };
  const cp = {
    execFileSync: quietSync,
    execSync: () => "",
    spawnSync: () => ({ status: 0, stdout: "", stderr: "" }),
    execFile: () => quiet,
    spawn: () => quiet,
    exec: () => quiet,
    fork: () => quiet,
  };

  const env = {
    STUDIO_NO_PROXY_SERVER: "off",
    STUDIO_TEST_OFFSCREEN: "1",
    STUDIO_PROJECTS: path.join(ud, "projects"),
  };
  /* A Studio that works, as a lead's does (the gate refuses a closed channel of one that does not). */
  Object.assign(env, await seatEnv(ud, true, env), env);
  const was = {};
  for (const k of Object.keys(env)) { was[k] = process.env[k]; process.env[k] = env[k]; }

  dropEntry(nodeRequire.resolve(path.join(ROOT, "src", "wire.cjs")));
  const load = Module._load, write = process.stderr.write, before = cacheMark();

  Module._load = function (req) {
    if (req === "electron") return electron;
    if (req === "node:child_process" || req === "child_process") return cp;
    if (/studio-thread\.cjs$/.test(req)) return thread;
    return load.apply(this, arguments);
  };

  const dropCache = () => dropSince(before, MAIN);

  const restore = () => {
    Module._load = load;
    process.stderr.write = write;
    dropCache();
    for (const k of Object.keys(was)) {
      if (was[k] === undefined) delete process.env[k];
      else process.env[k] = was[k];
    }
  };

  try {
    dropCache();
    got.main = nodeRequire(MAIN);
    const wire = nodeRequire(path.join(ROOT, "src", "wire.cjs"));
    wire.relayConnect = () => null;
  } catch (e) {
    restore();
    throw e;
  }

  got.event = { senderFrame: { parent: null, url: pathToFileURL(UI).href }, sender: got.windows[0] && got.windows[0].webContents };
  got.ask = (ch, ...a) => {
    if (!got.handlers[ch]) throw new Error("no handler for " + ch);
    return got.handlers[ch](got.event, ...a);
  };
  got.restore = restore;
  return got;
}

function pageOver(root, opts = {}) {
  const calls = [], prefsWritten = [];
  let prefsStored = Object.assign({
    animations: true,
    density: "comfortable",
  }, opts.initialPrefs || {});

  const api = {
    newProject: (n, l, o) => wire(S.newProject(root, n, l, o)),
    open: (d) => wire(S.openProject(d)),
    projects: () => wire(S.listProjects(root)),
    proposals: (d) => wire(S.listProposals(d)),
    host: async () => ({
      version: "0.1.0",
      theme: "system",
      uiLang: opts.uiLang || "en",
      tour: { offered: true },
      tabs: opts.tabs || { open: [], away: [], on: "" },
      prefs: Object.assign({}, prefsStored),
      signing: { keyId: "test" },
      langs: S.builtLangs(),
    }),
    tabs: () => Promise.resolve({ error: null }),
    signing: () => Promise.resolve({ error: null, signing: { keyId: "test", kept: "os" } }),
    licence: () => Promise.resolve({ error: null, licence: { status: "none" } }),
    prefs: async (patch) => {
      calls.push("prefs");
      prefsWritten.push(patch);
      if (opts.failPrefs) {
        return {
          error: NOT_SAVED,
          said: { frame: NOT_SAVED, vars: {} }
        };
      }
      Object.assign(prefsStored, patch);
      return { error: null, prefs: Object.assign({}, prefsStored) };
    },
    resetDefaults: async () => {
      calls.push("resetDefaults");
      prefsStored = { animations: true, density: "comfortable" };
      return { error: null, reset: true, theme: "system", lang: "en", prefs: prefsStored };
    },
  };

  if (opts.refuseAll) {
    const no = async () => ({ error: NOT_SAVED, said: { frame: NOT_SAVED, vars: {} } });
    for (const name of ["uiLang", "theme", "setLoginItem", "setClosePolicy", "setNotifications", "setTrayBubble", "setNotifyProposals",
      "setNotifyRequests", "size", "shortcuts", "pickRoot", "aiSave"]) api[name] = no;
    api.aiSettings = async () => JSON.parse(JSON.stringify(Object.assign({ error: null }, opts.aiStored)));
  }

  const home = loadPage({ api, uiLang: opts.uiLang || "en" });
  const P = home.page;
  const rootCls = new Set();
  home.doc.documentElement.classList = {
    add: (...c) => c.forEach((x) => rootCls.add(x)),
    remove: (...c) => c.forEach((x) => rootCls.delete(x)),
    toggle: (c, on) => {
      const want = on === undefined ? !rootCls.has(c) : !!on;
      if (want) rootCls.add(c); else rootCls.delete(c);
      return want;
    },
    contains: (c) => rootCls.has(c),
  };
  P.S.host = {
    tour: { offered: true },
    langs: S.builtLangs(),
    version: "0.1.0",
    signing: { keyId: "test" },
    prefs: Object.assign({}, prefsStored),
    tabs: opts.tabs || { open: [], away: [], on: "" },
  };
  P.S.prefs = Object.assign({}, prefsStored);

  const el = (attrs) => ({ getAttribute: (k) => (attrs[k] == null ? null : attrs[k]) });
  async function press(act, attrs) {
    if (!P.ACTS[act]) return false;
    try { await P.ACTS[act](el(Object.assign({ "data-act": act }, attrs || {}))); } catch (e) { P.__threw = e; return false; }
    await sleep(20);
    return true;
  }

  return { P, home, api, press, calls, prefsWritten, getPrefs: () => prefsStored };
}

/* ---- A STORE ANOTHER PROGRAM HOLDS FOR A MOMENT IS NEVER WRITTEN OVER -------------------------------------------- */
/* `act` run with the first read of `file` refused, as a file another program holds, through every asking again, and every later one answered
   (`tries`: for how many askings): what it threw, or null. */
async function momentHeld(file, act, tries = nodeRequire("../src/whole-write.cjs").READ_TRIES) {
  const real = fs.readFileSync;
  let left = tries;
  fs.readFileSync = (p, ...a) => {
    if (left && path.resolve(String(p)) === file) { left--; throw Object.assign(new Error("EBUSY"), { code: "EBUSY", syscall: "open", path: file }); }
    return real(p, ...a);
  };
  try { await act(); return null; } catch (e) { return e; } finally { fs.readFileSync = real; }
}

async function heldStores() {
  const ud = path.join(SCRATCH, "held");
  fs.mkdirSync(ud, { recursive: true });
  const at = (...n) => path.join(ud, ...n);
  const put = (file, doc) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, typeof doc === "string" ? doc : JSON.stringify(doc)); return file; };
  const text = (file) => { try { return fs.readFileSync(file, "utf8"); } catch { return null; } };
  /* The shell's own vault asks the system for these three, so this computer can keep a key here. */
  const system = { isEncryptionAvailable: () => true, encryptString: (v) => TEST_VAULT.seal(Buffer.from(String(v))),
    decryptString: (b) => String(TEST_VAULT.open(b)) };
  Object.assign(TEST_VAULT, system);
  const lab = await loadShellLab(ud);
  const M = lab.main;
  /* `file` holds `doc`; `act` meets it held for a moment; `line` passes where what it held is still there. */
  const kept = async (line, file, doc, act) => {
    if (doc !== undefined) put(file, doc);
    const was = text(file);
    const threw = await momentHeld(file, act);
    check(was !== null && text(file) === was, line + (text(file) === was ? "" : ": now " + String(text(file)).slice(0, 160) + (threw ? " | " + threw.message : "")));
    return threw;
  };
  const P = (c) => c.repeat(64), T1 = "t-" + "1".repeat(16), T2 = "t-" + "2".repeat(16), ID = (c) => c.repeat(32);
  try {
    const state = { by: "signin", signinPerson: ID("a"), lead: "l", seatCerts: { lead: { a: 1 } } };
    await kept("hs1 the sign-in's state", at("licence-service.json"), state, () => M.writeServiceState(Object.assign({}, M.readServiceState(), { tried: 1 })));
    await kept("hs2 the sign-in's token, where it alone is held", at("signin-token.json"), { refreshSealed: "kept" },
      () => M.writeServiceState(Object.assign({}, M.readServiceState(), { tried: 2 })));

    const people = { [T1]: { [P("a")]: { via: "admit", at: 1 } } };
    await kept("hs3 the people of the teams, met by a restore", at("team-people.json"), people, () => M.peopleBack({ people: { [T2]: { [P("b")]: { via: "admit", at: 2 } } } }));
    await kept("hs4 the people of the teams, met by a removal", at("team-people.json"), people,
      () => M.forgetAdmitted(T2, [{ id: "", name: "", person: P("c"), service: null }]));
    await kept("hs5 the seats of the desks", at("desk-seats.json"), { [T1]: { desks: { "k-1111111111111111": { seat: P("a"), state: "held" } } } },
      () => M.peopleBack({ seats: { [T2]: { desks: { "k-2222222222222222": { state: "held" } } } } }));

    const R = await M.refusal();
    const typed = { lead: {}, desk: { [ID("1")]: { address: "a@quillmoor.example.invalid" }, [ID("2")]: { address: "b@quillmoor.example.invalid" } }, coadmin: {} };
    const said = await kept("hs6 the typed addresses", at("typed-addresses.json"), typed, () => M.keepTyped("desk", ID("3"), { address: "c@quillmoor.example.invalid" }, R));
    check(!!said && !!said.said && said.said.frame === "The invitation was sent, but the address was not saved on this computer.",
      "hs7 an address that is not kept is said so: " + (said && said.message));

    await kept("hs23 the typed addresses, at a withdrawn invitation", at("typed-addresses.json"), typed, () => M.forgetTyped(ID("1")));

    const move = { kind: "in", team: T1, into: T2, name: "Ferryl", at: 1, hand: { newer: { file: "kept.ec", at: 1 } } };
    await kept("hs8 the book of moves", at("moves.json"), { [ID("a")]: move }, async () => {
      const book = await M.readMoveBook();
      await M.moveBookKept(at("moves.json"), { book: Object.assign({}, book, { [ID("b")]: { kind: "in", team: T1 } }), drop: [] });
    });
    await kept("hs9 an administrator's orders", at("people-orders.json"), { o1: { kind: "off", team: T1, person: P("a"), pass: 1 } },
      async () => M.ordersKept(Object.assign({}, await M.readOrders(), { o2: { kind: "on", team: T2, person: P("b"), pass: 2 } })));

    const f1 = path.resolve(at("f1")), f2 = path.resolve(at("f2"));
    await kept("hs10 the record of what was landed", at("catalog-landed.json"), { folders: { [f1]: { desks: { d: 1 }, done: { x: true }, unopened: {} } } },
      () => M.writeLanded(f2, M.readLanded(f2)));

    put(at("ai-key.json"), { v: 1, sealed: "kept" });
    seatState(at("licence-service.json"), { by: "signin", provider: "microsoft" }); /* a Studio that works again, for the save */
    let ai = null;
    await kept("hs11 the AI service", at("ai-service.json"), { format: 1, kind: "etiuda-studio-ai", provider: "", endpoint: "https://ai.quillmoor.example.invalid/v1", model: "m" },
      async () => { ai = await lab.ask("studio:ai-save", "", "", "", "", false); });
    check(text(at("ai-key.json")) !== null && !!ai && !!ai.said && ai.said.frame === "The settings file is in use by another program.",
      "hs12 the AI service's key stays, and the save is refused in the settings file's sentence: " + JSON.stringify(ai && ai.said));

    const Team = await import("../src/team.mjs"), keyFile = at("signing-key.json");
    Team.raiseRevFloor(keyFile, { id: T1, epoch: 1, rev: 5 });
    Team.raiseRevFloor(keyFile, { id: T2, epoch: 1, rev: 5 });
    await kept("hs13 the floors of the teams led", at("team-revs.json"), undefined, () => Team.raiseRevFloor(keyFile, { id: T1, epoch: 1, rev: 7 }));

    const Authored = await import("../src/authored.mjs"), teamsFile = at("teams.json");
    Authored.writeBook(teamsFile, T1, { catalog: "lamps", kept: [{ rev: 1, sig: "s", sealed: "x" }] });
    await kept("hs14 the kept revisions of a catalog somebody else writes", at("authored", T1, "lamps.json"), undefined, () => {
      const had = Authored.readBook(teamsFile, T1, "lamps");
      Authored.writeBook(teamsFile, T1, { catalog: "lamps", kept: had ? had.kept : [] });
    });

    const computerFile = at("computer-key.json");
    const computer = async () => { const got = await M.computerFor(ud); if (got.made) await M.computerKeep(ud, got.doc); };
    await computer();
    await kept("hs16 this computer's own key", computerFile, undefined, computer);

    await kept("hs17 whose the work here is", at("work-owner.json"), { person: ID("a") }, () => M.workOwned(ID("b")));
    put(at("work-owner.json"), { person: ID("a") });
    const chose = await momentHeld(at("work-owner.json"), () => M.signInKeyFor(ID("b")));
    check(!!chose && chose.code === "EBUSY", "hs24 with whose the work here is unread, no key is chosen for a sign-in: " + (chose && chose.message));
    put(at("work-owner.json"), { person: ID("a") });
    await kept("hs18 the settings rows waiting for another account", at("kept-work", ID("b"), "studio-fields.json"), { tabs: { open: ["far"] } },
      () => M.signInKeyFor(ID("b")));

    const Kept = nodeRequire("../src/kept-work.cjs"), work = at("work");
    put(path.join(work, "work-owner.json"), { person: ID("a") });
    put(path.join(work, "teams.json"), "t1");
    Kept.moveAtNextStart(work, ID("a"), "");
    await kept("hs19 the settings rows waiting for this account, at a move", path.join(work, "kept-work", ID("a"), "studio-fields.json"), { placed: { c1: "far" } },
      () => Kept.workMover({ ud: work, names: (n) => n === "teams.json", fields: ["tabs"], state: [], read: () => ({ tabs: { open: ["near"] } }), write: () => {} }).settle());

    Kept.moveAtNextStart(work, ID("a"), ID("c"));
    await kept("hs25 a move asked for, met held at a start", path.join(work, Kept.MOVE_MARK), undefined,
      () => Kept.workMover({ ud: work, names: (n) => n === "teams.json", fields: [], state: [], read: () => null, write: () => {} }).settle());

    const LS = nodeRequire("../src/lead-store.cjs"), sd = at("store");
    const stateFile = path.join(sd, LS.STATE_NAME);
    put(stateFile, { gen: 4, since: 7, cat: { rt: "r" } });
    let asked = 0, ls = null;
    const made = () => LS.createLeadStore({ userData: sd, vault: TEST_VAULT, now: Date.now, writeFile: (f, t) => fs.writeFileSync(f, t),
      provider: () => { asked++; return ""; } });
    await momentHeld(stateFile, () => { ls = made(); });
    ls.note("self", "c");
    const after = JSON.parse(text(stateFile));
    check(after.gen === 4 && after.since === 7 && !!after.cat && after.cat.rt === "r" && after.self === "c",
      "hs20 the store's own state, held as Studio starts, is read again and never written over: " + JSON.stringify(after));
    const real = fs.readFileSync;
    let looked = null;
    fs.readFileSync = (p, ...a) => { if (path.resolve(String(p)) === stateFile) throw Object.assign(new Error("EBUSY"), { code: "EBUSY" }); return real(p, ...a); };
    try { ls = made(); asked = 0; looked = await ls.look(true); } finally { fs.readFileSync = real; }
    check(!!looked && looked.state === "unavailable" && asked === 0, "hs21 a store whose state cannot be read asks nothing: " + JSON.stringify(looked));

    const seenFile = at("catalog-accounts.json");
    await kept("hs22 the accounts seen on this computer", seenFile, { seen: [ID("a")] },
      () => LS.seenRecord(seenFile, (f, t) => fs.writeFileSync(f, t)).see(ID("b")));

    const Drafts = await import("../src/model-drafts.mjs"), proj = at("proj"), draftsAt = path.join(proj, Drafts.DRAFTS_FILE);
    fs.mkdirSync(proj, { recursive: true });
    Drafts.draftKeep(proj, { job: "card", fields: {} });
    await kept("hs26 the drafts waiting in a project, at a new one", draftsAt, undefined, () => Drafts.draftKeep(proj, { job: "card", fields: {} }));
    await kept("hs27 the drafts waiting in a project, at one put back", draftsAt, undefined, () => Drafts.draftRestore(proj, { id: "d-000000000000", job: "card" }));

    const Studio = await import("../src/studio.mjs"), Travel = nodeRequire("../src/catalog-travel.cjs"), cats = at("cats"), mine = Travel.accountMark(ID("a"));
    const catalog = async (name, account) => {
      const made = await Studio.newProject(cats, name, [{ code: "en", name: "English" }]), file = path.join(made.dir, "project.json");
      const doc = JSON.parse(fs.readFileSync(file, "utf8"));
      if (account === undefined) delete doc.account; else doc.account = account;
      put(file, doc);
      return { dir: made.dir, id: doc.id };
    };
    const own = await catalog("Mine", mine), theirs = await catalog("Theirs", Travel.accountMark(ID("b")));
    const travel = (seen) => Travel.createCatalogTravel({ SY: { CATALOG_MAX: 4e6 }, account: () => mine, seen, load: () => ({ rt: "r", ledger: {}, kept: [], names: {} }),
      roots: () => ({ root: cats }), older: () => false, sampleId: () => "" });
    const counted = [travel(() => []).counted(own.dir), travel(() => null).counted(own.dir), travel(() => null).counted(theirs.dir)];
    check(JSON.stringify(counted) === JSON.stringify([own.id, own.id, ""]),
      "hs28 with the accounts seen here unread, another account's catalog is still not counted as this one's: " + JSON.stringify(counted));

    const unmarked = await catalog("Unmarked"), record = at("kept-work", ID("b"), "lead-store.json");
    put(at("licence-service.json"), { by: "signin", signinPerson: ID("a") });
    put(record, { cat: { ledger: { ["f:" + unmarked.id + ".ec"]: { h: "x" } } } });
    const told = M.catalogTheirs(unmarked.dir);
    const opened = await momentHeld(record, () => M.catalogTheirs(unmarked.dir));
    const sent = await momentHeld(record, () => M.othersCatalogs(true));
    const main = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
    check(told === true && !!opened && opened.code === "EBUSY" && !!sent && sent.code === "EBUSY" && main.includes("theirs: () => othersCatalogs(true),"),
      "hs29 while another account's record cannot be read, a catalog it may hold is neither opened nor sent for this one: " + [told, opened && opened.code, sent && sent.code].join(" "));

    put(at("team-people.json"), { [T1]: { [P("a")]: { removed: 1 } } });
    const given = M.teamPersons(T1, [], {});
    const unheard = await momentHeld(at("team-people.json"), () => M.teamPersons(T1, [], {}));
    check(Array.isArray(given) && !!unheard && unheard.code === "EBUSY",
      "hs30 while the book of who was taken off cannot be read, the service is told no list of who may have a team's key: " + (unheard && unheard.code));

    /* The acts themselves, the file held for as long as they run. */
    const { makeKeyFile } = await import("../src/sign.mjs"), Replace = nodeRequire("../src/replace-keys.cjs");
    const keyHere = Studio.defaultKeyFile(ud), keyNext = at(Replace.NEXT_DIR, path.basename(keyHere));
    const oldKey = await makeKeyFile({ passphrase: "an old passphrase 1" }), newKey = await makeKeyFile({ passphrase: "a new passphrase 2" });
    put(at("licence-service.json"), { by: "signin", provider: "microsoft", signinPerson: ID("a") });
    put(keyHere, oldKey);
    put(keyNext, newKey);
    const wasKey = text(keyHere), over = await momentHeld(keyNext, () => M.replaceKey({ next: newKey.public }), Infinity);
    const stood = text(keyHere) === wasKey && fs.existsSync(keyNext);
    let taken = false;
    try { await M.replaceKey({ next: newKey.public }); taken = JSON.parse(text(keyHere)).public === newKey.public && !fs.existsSync(keyNext); } catch { taken = false; }
    check(!!over && stood && taken,
      "hs31 while the new key cannot be read the signing key is not written over and the new one is kept; let go, it takes its place: "
      + [!!over, stood, text(keyHere).length].join(" "));

    const signed = at("licence-service.json"), mark = at(Kept.MOVE_MARK), refused = [];
    /* The sign-out's own look at the state met held, and every later one answered: nothing further down is left to refuse for it. */
    const lookHeld = async (act) => {
      const real = fs.readFileSync;
      fs.readFileSync = (p, ...a) => {
        if (path.resolve(String(p)) === signed && /at readServiceState [^\n]*\n\s+at [^\n]*signOutHere /.test(new Error().stack)) {
          throw Object.assign(new Error("EBUSY"), { code: "EBUSY", syscall: "open", path: signed });
        }
        return real(p, ...a);
      };
      try { await act(); return null; } catch (e) { return e; } finally { fs.readFileSync = real; }
    };
    for (const held of [signed, at("computer-key.json")]) {
      put(signed, { by: "signin", provider: "microsoft", signinPerson: ID("a") });
      fs.rmSync(at("signin-token.json"), { force: true });
      fs.rmSync(mark, { force: true });
      const was = text(signed);
      const act = () => M.signOutHere();
      const threw = held === signed ? await lookHeld(act) : await momentHeld(held, act, Infinity);
      refused.push(!!threw && threw.code === "EBUSY" && text(signed) === was && !fs.existsSync(mark));
    }
    check(refused.join() === "true,true",
      "hs32 while the sign-in or this computer's key cannot be read, signing out is refused and nothing is set aside: " + refused.join(" "));

    /* A file denied for good, asked by a clock of this check's own. */
    const WW = nodeRequire("../src/whole-write.cjs"), denied = at("denied");
    let now = 1000, askings = 0;
    const tries = (answers) => {
      askings = 0;
      try { WW.patiently(denied, () => { askings++; if (!answers) throw Object.assign(new Error("EACCES"), { code: "EACCES" }); }, () => now); } catch { /* refused */ }
      return askings;
    };
    const took = [tries(false)];
    now += 4999; took.push(tries(false));
    now += 1; took.push(tries(false), tries(true), tries(false));
    check(took.join() === "10,1,10,1,10",
      "hs33 a file waited for once is asked once for the next five seconds, then waited for again, and one that answers is forgotten: " + took.join());
  } finally {
    lab.restore();
    for (const k of Object.keys(system)) delete TEST_VAULT[k];
  }
}

async function main(argv) {
  clearScratch(SCRATCH);
  const ud = path.join(SCRATCH, "userdata");
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(ud, { recursive: true });
  fs.mkdirSync(root, { recursive: true });
  /* --held runs the last section alone. */
  const finish = () => {
    process.stdout.write("\nsettings-prefs  " + asserted + " assertion(s), " + (skipped ? skipped + " skipped, " : "") + failed + " failure(s)\n");
    if (!argv.includes("--keep")) dropScratch(SCRATCH, "settings-prefs");
    process.exit(failed ? 1 : 0);
  };
  if (argv.includes("--held")) { await heldStores(); finish(); }

  /* ---- 1. EACH PREF SURVIVES A RESTART (shell studio:prefs handler & store) ---- */
  {
    const lab = await loadShellLab(ud);
    try {
      const initial = await lab.ask("studio:host");
      check(initial && initial.prefs && typeof initial.prefs === "object",
        "sp1a host answer at boot returns prefs object: " + JSON.stringify(initial && initial.prefs));

      const updated = await lab.ask("studio:prefs", {
        animations: false,
        density: "compact",
        openCatalog: "this",
        reopenTabs: false,
      });
      check(updated && updated.prefs && updated.prefs.animations === false
            && updated.prefs.density === "compact" && !("openCatalog" in updated.prefs)
            && !("reopenTabs" in updated.prefs),
        "sp1b studio:prefs updates both preferences and keeps no choice of tab or of reopening: " + JSON.stringify(updated && updated.prefs));
    } finally {
      lab.restore();
    }

    /* Restart shell on same userdata to prove persistence */
    const lab2 = await loadShellLab(ud);
    try {
      const reboot = await lab2.ask("studio:host");
      check(reboot && reboot.prefs && reboot.prefs.animations === false
            && reboot.prefs.density === "compact" && !("openCatalog" in reboot.prefs)
            && !("reopenTabs" in reboot.prefs),
        "sp1c prefs survive restart across shell instances: " + JSON.stringify(reboot && reboot.prefs));
    } finally {
      lab2.restore();
    }

    /* When writeStore fails, studio:prefs refuses and stored value is unchanged */
    const lab3 = await loadShellLab(ud);
    try {
      const before = await lab3.ask("studio:host");
      const Saved = nodeRequire(path.join(ROOT, "src", "saved-format.cjs"));
      const origWriteSaved = Saved.writeSaved;
      Saved.writeSaved = () => false;
      let refused;
      try {
        refused = await lab3.ask("studio:prefs", { animations: true, density: "comfortable" });
      } finally {
        Saved.writeSaved = origWriteSaved;
      }
      check(refused && refused.error && refused.said && refused.said.frame === NOT_SAVED,
        "sp1d with writeStore made to fail, studio:prefs refuses: " + JSON.stringify(refused));

      const after = await lab3.ask("studio:host");
      check(after && after.prefs && after.prefs.animations === before.prefs.animations
            && after.prefs.density === before.prefs.density,
        "sp1e with writeStore made to fail, stored prefs are unchanged: " + JSON.stringify(after && after.prefs));

      const kept = JSON.stringify(await lab3.ask("studio:host"));
      const chord = { rename: { code: "F9", key: "F9", ctrl: 0, alt: 0, shift: 0, meta: 0 } };
      process.env.STUDIO_TEST_ROOT = path.join(SCRATCH, "elsewhere");
      fs.mkdirSync(process.env.STUDIO_TEST_ROOT, { recursive: true });
      Saved.writeSaved = () => false;
      const said = [];
      try {
        for (const [ch, v] of [["studio:ui-lang", "pl"], ["studio:theme", "dark"], ["studio:size", 125], ["studio:close-policy-set", true],
          ["studio:notifications-set", false], ["studio:tray-bubble-set", false], ["studio:notify-proposals-set", false],
          ["studio:notify-requests-set", false], ["studio:shortcuts", chord], ["studio:pick-root", "t"]]) {
          const r = await lab3.ask(ch, v);
          if (!(r && r.said && r.said.frame === NOT_SAVED)) said.push(ch);
        }
      } finally {
        Saved.writeSaved = origWriteSaved;
        delete process.env.STUDIO_TEST_ROOT;
      }
      check(said.length === 0, "sp1f with writeStore made to fail, every setting's channel refuses: " + JSON.stringify(said));
      const close = await lab3.ask("studio:close-policy-state");
      check(JSON.stringify(await lab3.ask("studio:host")) === kept && close.quitOnClose === false,
        "sp1g and nothing Studio says it holds has moved");

      /* the cause the system gave is said, whichever way it came out of the write */
      const store = path.join(ud, "studio.json");
      const faulted = async (code, syscall) => {
        Saved.writeSaved = () => { throw Object.assign(new Error(code), { code, syscall, path: store }); };
        try { const r = await lab3.ask("studio:ui-lang", "pl"); return r && r.said && r.said.frame; }
        finally { Saved.writeSaved = origWriteSaved; }
      };
      const full = await faulted("ENOSPC", "write");
      check(full === "The disk is full.", "sp1h a full disk is said as one: " + full);
      const busy = await faulted("EBUSY", "rename"), heldOpen = await faulted("EPERM", "rename");
      check(busy === "The settings file is in use by another program." && heldOpen === busy,
        "sp1i a file another program holds is said as held: " + busy + " | " + heldOpen);
      const folder = await faulted("EACCES", "open");
      fs.chmodSync(store, 0o444);
      let locked;
      try { locked = await faulted("EPERM", "rename"); } finally { fs.chmodSync(store, 0o644); }
      check(folder === "There is no permission to write the file." && locked === folder,
        "sp1j a file or folder Studio may not write is said as no permission: " + folder + " | " + locked);

      /* a file the system will not let be read is never written over with what an empty reading gave */
      const realRead = fs.readFileSync, was = fs.readFileSync(store, "utf8");
      const unreadable = async (released) => {
        fs.readFileSync = (p, ...a) => {
          if (path.resolve(String(p)) === store) throw Object.assign(new Error("EBUSY"), { code: "EBUSY", syscall: "open", path: store });
          return realRead(p, ...a);
        };
        if (released) Saved.writeSaved = (...a) => { fs.readFileSync = realRead; return origWriteSaved(...a); };
        try { const r = await lab3.ask("studio:ui-lang", "pl"); return r && r.said && r.said.frame; }
        finally { fs.readFileSync = realRead; Saved.writeSaved = origWriteSaved; }
      };
      const heldOn = await unreadable(false), heldThen = await unreadable(true);
      check(heldOn === busy && heldThen === busy && fs.readFileSync(store, "utf8") === was,
        "sp1k a settings file that cannot be read is left as it is: " + heldOn + " | " + heldThen);

      /* Start with Windows is the system's own record, so a refusal there does not speak of the settings file */
      const sp1lAside = OffWindows.standAside("sp1l", "Studio keeps no start-at-login entry off Windows (the Run key is Windows'), so there is no write for Windows to refuse");
      if (sp1lAside) skip(sp1lAside);
      else {
        const A = labApp, set = A.setLoginItemSettings, packaged = A.isPackaged;
        A.isPackaged = true;
        A.setLoginItemSettings = () => { throw Object.assign(new Error("denied"), { code: "EPERM" }); };
        let r;
        try { r = await lab3.ask("studio:login-item-set", true); }
        finally { A.setLoginItemSettings = set; A.isPackaged = packaged; }
        check(r && r.said && r.said.frame === "Windows did not accept the change.",
          "sp1l a refused Start with Windows says Windows did not accept it: " + (r && r.said && r.said.frame));
      }
    } finally {
      lab3.restore();
    }
  }

  /* A settings file that still says the count on the tray icon or the reopening is off: nothing reads it. */
  {
    const dir = path.join(SCRATCH, "old-settings");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "studio.json"), JSON.stringify({ format: 1, writtenBy: "0.1.0",
      trayBadge: false, reopenTabs: false, reopenLast: false }), "utf8");
    const lab = await loadShellLab(dir);
    try {
      const host = await lab.ask("studio:host");
      const told = JSON.stringify({ notifications: host && host.notifications, prefs: host && host.prefs });
      let channel = "";
      try { await lab.ask("studio:tray-badge-set", false); channel = "answers"; } catch (e) { channel = "no handler"; }
      check(!/trayBadge|reopen/i.test(told) && channel === "no handler",
        "sp1f an old file's tray count and reopening choices are not read, and no call sets the count: " + told + " " + channel);
    } finally {
      lab.restore();
    }
  }

  /* ---- 2. RESET DEFAULTS CLEARS EXACTLY THE WHITELIST AND NEVER TABS, TOUR, RECENT, KEY OR LICENCE ---- */
  {
    const lab = await loadShellLab(ud);
    try {
      const storeFile = path.join(ud, "studio.json");
      const savedDoc = {
        format: 1,
        writtenBy: "0.1.0",
        /* Whitelist items that should be cleared */
        theme: "dark",
        lang: "pl",
        animations: false,
        density: "compact",
        openCatalog: "this",
        quitOnClose: true,
        trayNotes: false,
        notifyProposals: false,
        notifyRequests: false,
        /* Protected items that MUST NOT be cleared */
        tabs: [{ dir: "C:\\proj1", name: "Project 1", rev: 1 }],
        tour: { offered: true, taken: true, at: 3 },
        recentCleared: "2026-11-08T12:00:00.000Z",
        keyMade: { pub: "abc", relay: "def" },
        keyBackup: { keyId: "test-id", made: "2026-11-08", where: "C:\\backup" },
        keyNudge: "nudge-id",
        licence: { status: "none", trialFrom: "2026-11-01" },
        root: "C:\\custom-root",
      };
      fs.writeFileSync(storeFile, JSON.stringify(savedDoc, null, 2), "utf8");

      const res = await lab.ask("studio:reset-defaults");
      check(res && res.reset === true, "sp2a studio:reset-defaults succeeds");

      const after = JSON.parse(fs.readFileSync(storeFile, "utf8"));
      check(after.theme === undefined && after.lang === undefined
            && after.animations === undefined && after.density === undefined
            && after.openCatalog === undefined
            && after.prefs === undefined
            && after.quitOnClose === undefined && after.trayNotes === undefined
            && after.notifyProposals === undefined
            && after.notifyRequests === undefined,
        "sp2b Reset defaults clears exactly the settings whitelist: theme/lang/prefs/tray deleted");
      check(res.quitOnClose === false, "sp2d res.quitOnClose is false");
      check(after.tabs === undefined
            && after.tour === undefined
            && typeof after.recentCleared === "string" && after.recentCleared !== "2026-11-08T12:00:00.000Z"
            && after.keyNudge === undefined
            && after.keyMade && after.keyMade.pub === "abc"
            && after.keyBackup && after.keyBackup.keyId === "test-id"
            && after.licence && after.licence.trialFrom === "2026-11-01"
            && after.root === "C:\\custom-root",
        "sp2c Reset defaults clears tabs, tour, keyNudge and stamps recentCleared while keeping key, licence and root: " + JSON.stringify({
          tabsGone: after.tabs === undefined, tourGone: after.tour === undefined, recentStamped: typeof after.recentCleared === "string" && after.recentCleared !== "2026-11-08T12:00:00.000Z",
          hasKey: !!after.keyMade, hasLicence: !!after.licence
        }));
      const undoRes = await lab.ask("studio:reset-defaults-undo");
      const restored = JSON.parse(fs.readFileSync(storeFile, "utf8"));
      check(undoRes && undoRes.undone === true && restored.theme === "dark" && Array.isArray(restored.tabs) && restored.tabs.length === 1 && restored.recentCleared === "2026-11-08T12:00:00.000Z",
        "sp2g studio:reset-defaults-undo restores settings, tabs and recentCleared");

      /* The login item is written only by a packaged Studio, and only when it differs (the test architect's floor). It stands
         aside off Windows (the chief of staff's Linux sweep): Studio keeps no start-at-login entry there. A Linux autostart
         leg waits on a ruling. */
      const sp2fAside = OffWindows.standAside("sp2f", "Studio keeps no start-at-login entry off Windows (the Run key is Windows'), so there is no login item to write or clear");
      if (sp2fAside) skip(sp2fAside);
      else {
        const A = labApp;
        const fresh = (on) => { A._login = { run: {}, calls: 0 }; if (on) studioOn(A); };
        A.isPackaged = false; fresh(true);
        await lab.ask("studio:reset-defaults");
        const unpackaged = A._login.calls;
        A.isPackaged = true; fresh(false);
        await lab.ask("studio:reset-defaults");
        const same = A._login.calls;
        fresh(true);
        await lab.ask("studio:reset-defaults");
        const changed = A._login.calls, still = startsAtSignIn(A);
        await lab.ask("studio:reset-defaults-undo");
        const back = startsAtSignIn(A);
        fresh(false);
        await lab.ask("studio:reset-defaults"); await lab.ask("studio:reset-defaults-undo");
        const offStays = !startsAtSignIn(A);
        A.isPackaged = false; fresh(false);
        check(unpackaged === 0 && same === 0 && changed === 1 && still === false,
          "sp2f an unpackaged Studio's reset writes no login item, nor a packaged one already off; a packaged one that is on is switched off once: "
          + JSON.stringify({ unpackaged, same, changed, still }));
        check(back === true && offStays, "sp2h Undo after Reset defaults starts Studio with the system again where it did before, and only there: " + JSON.stringify({ back, offStays }));
      }
      check(res.notifications && res.notifications.trayNotes === true && res.notifications.notifyProposals === true,
        "sp2e res.notifications reset to defaults (all true)");
    } finally {
      lab.restore();
    }
  }

  /* ---- 3. ANIMATIONS OFF STILLS EVERY SITE THE SYSTEM'S REDUCED MOTION STILLS ---- */
  {
    const { P, home, press } = pageOver(root, { initialPrefs: { animations: true } });
    await press("settings");
    await press("sx-sec", { "data-v": "appearance" });

    check(!home.doc.documentElement.classList.contains("e-still"),
      "sp3a document element has no e-still class when animations are on");

    await press("set-animations", { "data-v": "no" });
    check(home.doc.documentElement.classList.contains("e-still") && P.S.prefs && P.S.prefs.animations === false,
      "sp3b turning animations off sets e-still on document element: " + home.doc.documentElement.className);

    /* When prefs write fails, page shows refusal and pref control reverts to stored value */
    const pageFail = pageOver(root, { initialPrefs: { animations: true }, failPrefs: true });
    await pageFail.press("settings");
    await pageFail.press("sx-sec", { "data-v": "appearance" });
    await pageFail.press("set-animations", { "data-v": "no" });
    const saidRow = pageFail.P.S.sx.said;
    check(saidRow && saidRow.row === "animations" && saidRow.said && saidRow.said.frame === NOT_SAVED,
      "sp3c page shows refusal at the row of a pref whose write failed: " + JSON.stringify(saidRow));
    check(!pageFail.home.doc.documentElement.classList.contains("e-still") && pageFail.P.S.prefs.animations === true,
      "sp3d pref control reverts to stored value when write fails: animations=" + pageFail.P.S.prefs.animations);
  }

  /* ---- 4. COMPACT SHORTENS TABLE ROWS ---- */
  {
    const { P, home, press } = pageOver(root, { initialPrefs: { density: "comfortable" } });
    await press("settings");
    await press("sx-sec", { "data-v": "appearance" });
    const appearance = P.sxPageHtml();
    check(appearance.indexOf('data-row="density"') > appearance.indexOf('data-row="animations"') && appearance.indexOf('data-row="animations"') > 0
          && !/data-v="layout"/.test(P.sxRailHtml ? P.sxRailHtml() : appearance),
      "sp4d Density stands under Appearance, after Animations");

    check(home.doc.documentElement.getAttribute("data-density") !== "compact"
          && !home.doc.documentElement.classList.contains("density-compact"),
      "sp4a document element starts without compact density");

    await press("set-density", { "data-v": "compact" });
    check(home.doc.documentElement.getAttribute("data-density") === "compact"
          && home.doc.documentElement.classList.contains("density-compact")
          && P.S.prefs && P.S.prefs.density === "compact",
      "sp4b turning density to compact applies density-compact / data-density=compact");

    const indexHtml = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
    check(indexHtml.includes("density-compact") || indexHtml.includes("[data-density="),
      "sp4c ui/index.html defines styles for compact density");
  }

  /* ---- 5. EVERY CATALOG OPENS IN A NEW TAB ---- */
  {
    const L = [{ code: "en" }, { code: "pl" }];
    const p1 = await S.newProject(root, "Catalog One", L);
    const p2 = await S.newProject(root, "Catalog Two", L);

    /* Case A: In a new tab (default) */
    const pageNew = pageOver(root, { initialPrefs: { openCatalog: "new" } });
    pageNew.P.S.projects = S.listProjects(root).projects;
    await pageNew.press("open", { "data-dir": p1.dir });
    check(pageNew.P.S.tabs.length === 1 && pageNew.P.S.tabs[0].dir === p1.dir,
      "sp5a first catalog opens in a tab: " + pageNew.P.S.tabs.map(t => t.name).join(", "));
    await pageNew.press("open", { "data-dir": p2.dir });
    check(pageNew.P.S.tabs.length === 2 && pageNew.P.S.tabs[1].dir === p2.dir,
      "sp5b under 'new tab', second catalog adds a second tab: " + pageNew.P.S.tabs.map(t => t.name).join(", "));

    /* Case B: a store an earlier Studio left saying "this tab" opens a new tab all the same */
    const pageThis = pageOver(root, { initialPrefs: { openCatalog: "this", openIn: "this" } });
    pageThis.P.S.projects = S.listProjects(root).projects;
    await pageThis.press("open", { "data-dir": p1.dir });
    check(pageThis.P.S.tabs.length === 1 && pageThis.P.S.tabs[0].dir === p1.dir,
      "sp5c catalog One opens in a tab");
    await pageThis.press("open", { "data-dir": p2.dir });
    check(pageThis.P.S.tabs.length === 2 && pageThis.P.S.tabs[1].dir === p2.dir && pageThis.P.S.open.dir === p2.dir,
      "sp5d a store saying 'this tab' still opens catalog Two in a second tab: " + pageThis.P.S.tabs.map(t => t.name).join(", "));
    pageThis.P.S.sx.sec = "all"; pageThis.P.S.sx.q = "";
    const every = pageThis.P.sxPageHtml();
    check(every.indexOf('data-row="open-in"') < 0 && every.indexOf('data-act="set-open-in"') < 0 && !pageThis.P.ACTS["set-open-in"],
      "sp5e no row and no act chooses where a catalog opens");
    check(every.indexOf('data-row="density"') >= 0 && every.indexOf('data-row="reopen"') < 0 && every.indexOf('data-row="traybadge"') < 0
          && !pageThis.P.ACTS["set-reopen"] && !pageThis.P.ACTS["set-tray-badge"] && every.indexOf(">Layout<") < 0,
      "sp5f Settings has no row or act for reopening or the tray count, and no Layout section");
  }

  /* ---- 6. THE KEPT CATALOGS ALWAYS REOPEN ---- */
  {
    const L = [{ code: "en" }];
    const p1 = await S.newProject(root, "Kept Catalog", L);
    const keptTabs = { open: [{ dir: p1.dir, name: "Kept Catalog", rev: 1 }], on: p1.dir, away: [] };

    const page = pageOver(root, { initialPrefs: { reopenTabs: false, reopenLast: false }, tabs: keptTabs });
    page.P.S.projects = S.listProjects(root).projects;
    const restored = await page.P.restoreTabs(keptTabs);
    check(restored === true && page.P.S.screen === "project" && page.P.S.tabs.length === 1,
      "sp6a launch restores the tabs and lands on the catalog, whatever an old file said: " + page.P.S.screen);
  }

  /* ---- 7. SETTINGS DOES NOT CLEAR COVER BEFORE LEAVE (Finding 2) ---- */
  {
    const L = [{ code: "en" }];
    const p1 = await S.newProject(root, "Cover Keep Catalog", L);
    const page = pageOver(root, {});
    page.P.S.projects = S.listProjects(root).projects;
    await page.press("open", { "data-dir": p1.dir });

    // Open a tab cover and set typed content. MOVED (board 1018, H): New card is a window of the editors' host, which rides the
    // tab with the editors, so the cover a tab keeps is the language cover. Was: S.cover "card" with a field cardTitle.
    page.P.S.cover = "lang";
    const dlg = page.home.doc.querySelector("#dlg");
    if (dlg) {
      dlg.querySelectorAll = () => [{ id: "newLangName", value: "My Typed Card Title" }];
    }
    await page.press("settings");

    const tab = page.P.S.tabs.find((t) => t.dir === p1.dir);
    const keptCover = tab && tab.place && tab.place.cover;
    check(page.P.S.screen === "settings", "sp7a navigating via settings act opens settings screen");
    check(!!keptCover && keptCover.kind === "lang" && keptCover.typed && keptCover.typed.newLangName === "My Typed Card Title",
      "sp7b settings does not clear cover before leave: typed pop-up text parked in tab place");
  }

  /* ---- 8. A REFUSED SAVE PUTS EVERY SWITCH AND CHOICE BACK, AND IS SAID UNDER ITS OWN ROW ---- */
  {
    const stand = { refuseAll: true, failPrefs: true }, { P, home, press } = pageOver(root, stand);
    const at = P.S;
    await press("settings");
    Object.assign(at, { root: "C:/kept", size: 100, theme: "system", uiLang: "en", quitOnClose: false,
      trayBubble: true, trayNotes: true, notifyProposals: true, notifyRequests: true, prefs: { animations: true, density: "comfortable" } });
    Object.assign(at.host, { platform: "win32", sizeSteps: [100, 125], loginItem: { openAtLogin: false } });
    at.ai = { provider: "openai", endpoint: "", address: "", model: "kept", hasKey: true, managed: {}, said: [],
      providers: [{ id: "openai", endpoint: "https://api.openai.com/v1" }, { id: "anthropic", endpoint: "https://api.anthropic.com" }] };
    /* A refused save asks for the AI settings again: the computer answers what it has stored. */
    stand.aiStored = JSON.parse(JSON.stringify(at.ai));
    const rowOf = (key) => P.sxPageHtml().split('<div class="sx-row"').find((h) => h.startsWith(' data-row="' + key + '"')) || "";
    const saidAt = (key) => /data-refused[^>]*>Not saved\.[^<]*could not be written/.test(rowOf(key));
    const act = async (name, attrs, value) => {
      if (value === undefined) await press(name, attrs);
      else { await P.ACTS[name]({ value, getAttribute: () => null }); await sleep(20); }
    };
    const cases = [
      ["set-lang", "general", "lang", () => at.uiLang, "en", { "data-v": "pl" }],
      ["set-theme", "appearance", "theme", () => at.theme, "system", { "data-v": "dark" }],
      ["set-size", "appearance", "size", () => at.size, 100, {}, 125],
      ["set-animations", "appearance", "animations", () => at.prefs.animations, true, { "data-v": "no" }],
      ["set-density", "appearance", "density", () => at.prefs.density, "comfortable", { "data-v": "compact" }],
      ["set-start-win", "general", "startwin", () => at.host.loginItem.openAtLogin, false, { "data-v": "yes" }],
      ["set-close-policy", "general", "closehow", () => at.quitOnClose, false, { "data-v": "quit" }],
      ["set-tray-bubble", "general", "firstclose", () => at.trayBubble, true, { "data-v": "no" }],
      ["set-notifications", "notifications", "notes", () => at.trayNotes, true, { "data-v": "no" }],
      ["set-notify-proposals", "notifications", "notifyproposals", () => at.notifyProposals, true, { "data-v": "no" }],
      ["set-notify-requests", "notifications", "notifyrequests", () => at.notifyRequests, true, { "data-v": "no" }],
      ["pick-root", "general", "root", () => at.root, "C:/kept", {}],
      ["ai-provider", "ai", "ai-service", () => at.ai.provider, "openai", {}, "anthropic"],
      ["ai-forget", "ai", "ai-key", () => at.ai.hasKey, true, {}],
    ];
    for (const [name, sec, key, read, stored, attrs, value] of cases) {
      at.screen = "settings";
      at.sx = { sec, q: "" };
      await act(name, attrs, value);
      const said = saidAt(key);
      check(read() === stored && said && !at.err,
        "sp8 " + name + ", refused, keeps the stored value and says so under its row: " + JSON.stringify({ now: read(), said, page: at.err }));
    }
    const keys = home.sandbox.StudioKeys;
    keys.scTake("rename", { code: "F9", key: "F9", ctrl: 0, alt: 0, shift: 0, meta: 0 });
    at.sx = { sec: "keys", q: "" };
    await press("reset-shortcuts");
    check(keys.scChord("rename").code === "F9" && /data-refused[^>]*>[^<]*could not be written/.test(P.sxPageHtml()),
      "sp8 reset-shortcuts, refused, keeps the stored chords and says so: " + keys.scChord("rename").code);
    await press("sc-bind", { "data-bind": "rename", "data-slot": "1" });
    home.doc.heard.forEach((h) => { if (h.type === "keydown") h.fn({ key: "K", code: "KeyK", ctrlKey: true, shiftKey: true, altKey: false, metaKey: false,
      target: null, preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {} }); });
    await sleep(30);
    check(keys.scChord("rename").code === "F9" && saidAt("rename"),
      "sp8 a shortcut pressed, refused, keeps the stored chord and says so under its row: " + keys.scChord("rename").code);
    await press("sx-sec", { "data-v": "general" });
    check(P.sxPageHtml().indexOf("data-refused") < 0, "sp8 another section lets the refusal go");
  }

  /* ---- 9. ONLY THE NEWEST PRESS OF A SETTING MOVES ITS CONTROL ---- */
  {
    const { P, home, api, press } = pageOver(root);
    const at = P.S;
    await press("settings");
    at.theme = "system";
    at.sx = { sec: "appearance", q: "" };
    const waiting = [], later = () => new Promise((done) => waiting.push(done));
    const no = { error: NOT_SAVED, said: { frame: NOT_SAVED, vars: {} } }, yes = { error: null };
    api.theme = later;
    const twice = async (one, two, first, second) => {
      const went = [one, two].map((v) => P.ACTS["set-theme"]({ getAttribute: () => v }));
      await sleep(20);
      waiting.shift()(first);
      waiting.shift()(second);
      await Promise.all(went);
      return at.theme;
    };
    const taken = await twice("dark", "light", no, yes);
    check(taken === "light" && P.sxPageHtml().indexOf("data-refused") < 0,
      "sp9a an older press refused does not move the control from the newer one taken: " + taken);
    const neither = await twice("dark", "system", no, no);
    check(neither === "light", "sp9b both refused, the control shows what is stored: " + neither);

    const keys = home.sandbox.StudioKeys;
    api.shortcuts = later;
    at.sx = { sec: "keys", q: "" };
    for (const k of ["J", "K"]) {
      await press("sc-bind", { "data-bind": "rename" });
      home.doc.heard.forEach((h) => { if (h.type === "keydown") h.fn({ key: k, code: "Key" + k, ctrlKey: true, shiftKey: true, altKey: false,
        metaKey: false, target: null, preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {} }); });
      await sleep(20);
    }
    waiting.shift()(no);
    waiting.shift()(yes);
    await sleep(30);
    check(keys.scChord("rename").code === "KeyK",
      "sp9c an older shortcut refused does not undo the newer one taken: " + keys.scChord("rename").code);
  }

  /* ---- 10. THE CHOSEN LANGUAGE, EITHER ONE, WINS OVER THE COMPUTER'S, on the page at its first paint ---- */
  {
    const got = [];
    for (const [computer, chosen] of [["pl-PL", "en"], ["en-GB", "pl"], ["pl-PL", null], ["en-GB", null]]) {
      const home = loadPage({ api: {} });
      home.sandbox.navigator = { language: computer };
      home.page.__get("chooseLang")({ uiLang: chosen });
      got.push(home.page.S.uiLang + "/" + home.sandbox.STUDIO_T.lang());
    }
    check(got.join(" ") === "en/en pl/pl pl/pl en/en",
      "sp10 the stored language wins over the computer's, either way round, and none stored follows the computer: " + got.join(" "));
  }

  /* ---- 11. WHO MAY TAKE A SEAT, ASKED OF A CALL THAT REJECTS: said, and the choice shown is the service's ---- */
  {
    const { P, api, press } = pageOver(root);
    api.licenceSwitch = () => Promise.reject(new Error("cut"));
    api.licence = () => Promise.resolve({ signinOwner: true, orgDesks: false, orgDesksAsk: true });
    const got = [];
    for (const [act, attrs] of [["lic-switch", { "data-v": "on" }], ["switch-ask", {}]]) {
      P.S.lic = { signinOwner: true, orgDesks: true, orgDesksAsk: true };
      P.S.licSwitchSaid = null;
      P.S.switchPick = act === "switch-ask" ? "on" : null; /* a radio picks only while the question stands */
      const ran = await press(act, attrs);
      got.push([ran, /did not confirm the change/.test(String(P.S.licSwitchSaid)), P.S.lic.orgDesks, P.S.switchPick || null, P.S.switchAsk === "done"].join());
    }
    check(got.join(" ") === "true,true,false,,false true,true,false,,false",
      "sp11 a rejected call for who may take a seat is said, and the choice shown is what the service holds: " + got.join(" "));
  }

  await heldStores();
  finish();
}

main(process.argv.slice(2)).catch((e) => {
  process.stderr.write("settings-prefs  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
