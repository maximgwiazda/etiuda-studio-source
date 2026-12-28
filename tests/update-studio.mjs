/* THE UPDATE, STUDIO'S HALF (board 991): node tests/update-studio.mjs
 *
 * The machine that looks, downloads, restarts and says how it ended is the pinned engine's shell/updates/updates.cjs, which
 * the engine's own legs hold; these hold what Studio hands it and how Studio's page reaches it. Every key is a stand-in each
 * run makes, the network is a stand-in net, the helper a stand-in child_process, the build day is given to the machine as the
 * tree has none; no window opens and Studio is not started.
 *
 *   us1  what Studio hands the machine: its app, its service and root, the note's address, the room, its own folders, this
 *        program, the install key of its app id, its helper and its version
 *   us2  a look asks one GET of the note through src/wire.cjs, and what stands is told to the page
 *   us3  a download and a Restart: the file through the same door, the helper asked where the install is and left to run the
 *        plan, its two boxes in the copywriter's words
 *   us4  the same two boxes in Polish
 *   us5  a Restart while the page is sending something is answered "busy", and nothing is started
 *   us6  a Restart while an AI answer is being prepared asks first, and goes on with the person's yes
 *   us7  a page that is not Studio's own gets no state, presses no act and opens nothing; the release page opens by name
 *   us8  an act is a word and at most a yes or a step: anything else is answered "no" before anything is asked
 *   us9  src/wire.cjs fetches the note and the file a note names and nothing else, with at most a Range
 *   us10 machine policy: StudioNoUpdateCheck turns the look off, and NonPersistent leaves the Restart to an administrator
 *   us11 a Reset takes the downloaded setup from the folder in Local
 *   us12 the preload hands the page the four doors, and no address travels
 *   us13 the look runs a minute in and then hourly, never from a harness start, and both timers are cleared with the others
 *   us14 the offline command signs a note with a stand-in root that the reader takes under that root
 *   us15 under a sign-in lab with its own root a note is still judged under the vendor's
 *   us16 which notes a build takes: an ordinary one live notes under the vendor's root alone, a test build test notes, also
 *        under the stand-in key it was packed with
 *   us17 a record another program holds is said to be held to the machine, and one that is not there is only missing
 *   us18 while an update is made ready, a close of the window is the keeping close and never a hide to the tray
 *   us19 the setup's close is refused while the machine says so
 *
 * Plants in a scratch copy prove the refusals (ETIUDA_PLANTS=off skips them). */
import { quietSync } from "./reg-stand-on.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import Module, { createRequire } from "node:module";
import { EventEmitter } from "node:events";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { cacheMark, dropSince, dropEntry } from "./cache-drop.mjs";
import { withGateOpen } from "./seated.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const require = createRequire(import.meta.url);
const MAIN = path.join(ROOT, "shell", "main.js"), UI = path.join(ROOT, "ui", "index.html");
const NOTE = require(path.join(ROOT, "engine", "pinned", "shell", "updates", "note.cjs"));
const { installKey } = require(path.join(ROOT, "engine", "pinned", "shell", "updates", "updates.cjs"));
const SCRATCH = path.join(ROOT, "scratch", "update-studio-legs");
const ONLY = process.env.UPDATE_STUDIO_ONLY || "";
const VENDOR_ROOT = "f78558260ad75c094052f936326a63bffb1a581ac8b91d898ae1fd01b61127ee";
const EXPECTED = 45;

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
function skip(line) { skipped++; process.stdout.write("  SKIP " + line + "\n"); }

const pair = () => {
  const k = crypto.generateKeyPairSync("ed25519");
  return { privateKey: k.privateKey, pub: k.publicKey.export({ type: "spki", format: "der" }).subarray(-32).toString("hex") };
};
const KEY = pair(), OTHER = pair();
const BODY = crypto.randomBytes(3000), SHA = crypto.createHash("sha256").update(BODY).digest("hex");
const NOTE_AT = "https://etiuda.dev/licence/v1/note/studio";
const FILE_AT = "https://etiuda.dev/files/studio/0.2.0/etiuda-studio-0.2.0-setup.exe";
const PAGE_AT = "https://etiuda.dev/new/0.2.0/";
const signWith = (key) => (bytes) => crypto.sign(null, bytes, key.privateKey).toString("hex");
const NOTE_TEXT = NOTE.makeNote({ app: "studio", service: "live", serial: 5, version: "0.2.0", released: "2026-12-01", page: PAGE_AT,
  files: ["win", "deb", "appimage"].map((k) => ({ for: k, url: FILE_AT.replace(/-setup\.exe$/, k === "win" ? "-setup.exe" : k === "deb" ? "-amd64.deb" : ".AppImage"), size: BODY.length, sha256: SHA })) },
  "etiuda-root", signWith(KEY));

const until = async (cond, ms) => {
  const end = Date.now() + (ms || 5000);
  while (Date.now() < end) { if (await cond()) return true; await new Promise((r) => setTimeout(r, 20)); }
  return !!(await cond());
};

let labs = 0;
/** shell/main.js under an Electron stand-in, its own folders in the scratch. `o`: policy, lang, gate, hang (a thread call that never ends), record (update.json as an earlier
    start left it), silent (the helper never answers, and the start is not waited for). */
async function shellLab(o) {
  const opts = o || {};
  const dir = path.join(SCRATCH, "lab-" + (++labs)), ud = path.join(dir, "etiuda-studio"), local = path.join(dir, "local");
  const helper = path.join(dir, "helper", "update-helper.exe");
  for (const d of [ud, local, path.join(dir, "downloads"), path.join(dir, "projects", "cat"), path.dirname(helper)]) fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(helper, "a stand-in helper");
  if (opts.record) fs.writeFileSync(path.join(ud, "update.json"), JSON.stringify(opts.record));
  const got = { dir, ud, local, helper, handlers: {}, heard: {}, net: [], ask: [], spawn: [], sent: [], asked: [], opened: [], busyWord: "", started: false,
    windows: [], app: {}, quits: 0, hidden: 0, refuses: false, askedAs: [] };
  const webContents = { id: 1, on() {}, once() {}, send: (ch, v) => got.sent.push({ ch, v }), setWindowOpenHandler() {}, getURL: () => pathToFileURL(UI).href,
    executeJavaScript: async (src) => { got.asked.push(src); return /STUDIO_HOLD\.busy/.test(src) ? got.busyWord : true; } };
  const windows = got.windows;
  class Win {
    constructor() { this.webContents = webContents; this.seen = {}; windows.push(this); }
    hide() { got.hidden++; }
    on(ev, fn) { this.seen[ev] = fn; } once() {} isDestroyed() { return false; } isMaximized() { return false; } isMinimized() { return false; }
    close() {} focus() {} restore() {} loadFile() {} show() {} showInactive() {} setMinimumSize() {}
  }
  const electron = {
    app: { commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} },
      getPath: (name) => (name === "userData" ? ud : path.join(dir, name === "documents" ? "docs" : name)), getVersion: () => "0.1.0",
      getLocale: () => "en-GB", requestSingleInstanceLock: () => true, isPackaged: false, whenReady: () => Promise.resolve(), on: (ev, fn) => { got.app[ev] = fn; }, quit: () => { got.quits++; }, exit() {} },
    BrowserWindow: Object.assign(Win, { fromWebContents: () => windows[0] || null, getAllWindows: () => windows }),
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) },
    dialog: { showMessageBox: async () => ({ response: 0 }), showOpenDialog: async () => ({ canceled: true, filePaths: [] }), showSaveDialog: async () => ({ canceled: true }) },
    nativeTheme: { themeSource: "system", shouldUseDarkColors: false }, clipboard: { writeText() {} },
    safeStorage: { isEncryptionAvailable: () => true, encryptString: (s) => Buffer.from(s), decryptString: (b) => String(b) },
    screen: { getAllDisplays: () => [], getPrimaryDisplay: () => ({}), on() {}, removeListener() {} },
    session: { defaultSession: { setPermissionRequestHandler() {}, setPermissionCheckHandler() {}, setDevicePermissionHandler() {}, setSpellCheckerLanguages() {},
      setSpellCheckerDictionaryDownloadURL() {}, setSpellCheckerEnabled() {} } },
    shell: { openPath: async () => "", trashItem: async () => {}, openExternal: async (at) => { got.opened.push(at); }, showItemInFolder() {} },
    ipcMain: { handle: (ch, fn) => { got.handlers[ch] = fn; }, on: (ch, fn) => { got.heard[ch] = fn; } },
    net: { fetch: async (url, init) => {
      got.net.push({ url: String(url), init });
      if (String(url) === NOTE_AT) return new Response(NOTE_TEXT, { status: 200 });
      if (String(url) === FILE_AT) return new Response(BODY, { status: 200 });
      return new Response("", { status: 404 });
    } },
  };
  if (opts.tray) {
    electron.Tray = class { setToolTip() {} setContextMenu() {} setImage() {} popUpContextMenu() {} displayBalloon() {} destroy() {} on() {} isDestroyed() { return false; } };
    electron.nativeImage = { createFromPath: () => ({ isEmpty: () => false }) };
  }
  const quiet = { on() {}, unref() {}, kill() {}, pid: 0, stdout: { on() {} }, stderr: { on() {} }, stdin: { end() {}, write() {} } };
  const cp = {
    execFileSync: quietSync, execSync: () => "", spawnSync: () => ({ status: 0, stdout: "", stderr: "" }), exec: () => quiet, fork: () => quiet,
    execFile: (file, args, options, cb) => {
      if (path.basename(file) === "update-helper.exe") { got.ask.push({ file, args }); if (!opts.silent) setImmediate(() => cb(null, args[0] === "who" ? "limited\r\n" : "user\r\n")); }
      return quiet;
    },
    spawn: (file, args, options) => {
      const c = new EventEmitter(); c.stdout = new EventEmitter(); c.unref = () => {};
      got.spawn.push({ file, args, options });
      return c;
    },
  };
  const env = { STUDIO_NO_PROXY_SERVER: "off", STUDIO_TEST_OFFSCREEN: "1", STUDIO_PROJECTS: path.join(dir, "projects"), LOCALAPPDATA: local,
    STUDIO_VENDOR_KEY: KEY.pub, STUDIO_LANG: opts.lang || "" };
  const was = {};
  for (const k of Object.keys(env)) { was[k] = process.env[k]; if (env[k]) process.env[k] = env[k]; else delete process.env[k]; }
  for (const f of ["wire.cjs", "update-run.cjs", "ai-policy.cjs"]) dropEntry(path.join(ROOT, "src", f));
  const load = Module._load, before = cacheMark();
  Module._load = function (req) {
    if (req === "electron") return electron;
    if (req === "node:child_process" || req === "child_process") return cp;
    if (/studio-thread\.cjs$/.test(req)) return { call: (op) => (opts.hang === op ? new Promise(() => {}) : Promise.resolve({})) };
    if (/ai-policy\.cjs$/.test(req)) return { aiPolicyText: () => (opts.policy === null ? null : opts.policy || ""), aiPolicyLook: (done) => done(opts.policy || ""), aiPolicyUnread: () => "" };
    if (/[\\/]updates[\\/]updates\.cjs$/.test(req)) {
      const real = load.apply(this, arguments);
      return Object.assign({}, real, { createUpdates: (given) => {
        got.given = given;
        const made = real.createUpdates(Object.assign({}, given, { built: () => "2020-01-01", free: async () => 1e12, kind: "win", helper }));
        return Object.assign({}, made, { start: async () => { await made.start(); got.started = true; }, refuses: (asked) => { got.askedAs.push(asked); return got.refuses; } });
      } });
    }
    return load.apply(this, arguments);
  };
  got.restore = () => {
    Module._load = load;
    dropSince(before, MAIN);
    for (const k of Object.keys(was)) { if (was[k] === undefined) delete process.env[k]; else process.env[k] = was[k]; }
  };
  try {
    dropEntry(MAIN);
    const start = () => require(MAIN);
    got.main = opts.gate ? withGateOpen(MAIN, start) : start();
    got.event = { senderFrame: { parent: null, url: pathToFileURL(UI).href }, sender: webContents };
    got.foreign = { senderFrame: { parent: null, url: "https://example.com/" }, sender: webContents };
    got.call = (ch, ev, ...a) => { if (!got.handlers[ch]) throw new Error("no channel " + ch); return got.handlers[ch](ev, ...a); };
    got.act = (...a) => got.call("studio:update-act", got.event, ...a);
    got.state = () => got.call("studio:update-state", got.event);
    if (!opts.silent && !(await until(() => got.started, 20000))) throw new Error("the update was not started");
    /* The look the timers would make, and the file it offers brought down. */
    got.ready = async () => { await got.main.noteOnce(); await got.act("download"); return until(async () => (await got.state()).is === "ready"); };
    return got;
  } catch (e) { got.restore(); throw e; }
}

const withLab = async (o, fn) => { const lab = await shellLab(o); try { return await fn(lab); } finally { lab.restore(); } };

const LEGS = [];
const leg = (id, fn) => LEGS.push([id, fn]);

leg("us1", () => withLab({}, async (lab) => {
  const g = lab.given, win = process.platform === "win32";
  const up = win ? path.join(lab.local, "etiuda-studio", "updates") : path.join(lab.ud, "updates");
  const is = { app: g.app, service: g.service, root: g.root, noteUrl: g.noteUrl, kind: g.kind, room: g.room, userData: g.userData, updatesDir: g.updatesDir,
    downloads: g.downloadsDir(), program: g.program, args: g.programArgs, key: g.installKey, helper: g.helper, version: g.version(), built: g.built() };
  const want = { app: "studio", service: "live", root: [KEY.pub], noteUrl: NOTE_AT, kind: win ? "win" : process.env.APPIMAGE ? "appimage" : "deb", room: 1.1e9,
    userData: lab.ud, updatesDir: up, downloads: path.join(lab.dir, "downloads"), program: process.env.APPIMAGE || process.execPath, args: ["--after-update"],
    key: installKey("app.etiuda.studio"), helper: path.join(ROOT, "dist", ".update-helper", "update-helper.exe"), version: "0.1.0", built: "" };
  const off = Object.keys(want).filter((k) => JSON.stringify(is[k]) !== JSON.stringify(want[k])).map((k) => k + "=" + JSON.stringify(is[k]));
  check(off.length === 0, "us1 the machine is handed Studio's own app, root, note address, folders, program, install key, helper and version"
    + (off.length ? "; OFF: " + off.join(", ") : ""));
}));

leg("us2", () => withLab({}, async (lab) => {
  await lab.main.noteOnce();
  const asked = lab.net.map((n) => n.url), init = (lab.net[0] || { init: {} }).init;
  check(asked.join() === NOTE_AT && init.method === "GET" && JSON.stringify(init.headers) === "{}" && init.body === undefined && init.redirect === "error"
    && init.cache === "no-store" && init.credentials === "omit",
    "us2a a look asks one GET of the note: no header, no body, no redirect, nothing cached, no cookie: " + JSON.stringify(asked));
  const state = await lab.state(), told = lab.sent.filter((s) => s.ch === "studio:update-changed").pop();
  check(state && state.is === "out" && state.version === "0.2.0" && state.act === "restart" && !!told && told.v.is === "out" && told.v.version === "0.2.0",
    "us2b what stands is answered to the page and told to it: " + JSON.stringify(state));
}));

const words = (lab) => JSON.parse(fs.readFileSync(path.join(lab.given.updatesDir, "0.2.0", "plan.json"), "utf8")).words;
leg("us3", () => withLab({}, async (lab) => {
  const ready = await lab.ready();
  const file = lab.net.find((n) => n.url === FILE_AT);
  check(ready && !!file && JSON.stringify(file.init.headers) === "{}" && file.init.redirect === "error" && file.init.credentials === "omit",
    "us3a the file is fetched through the same door and held whole: " + ready);
  const said = await lab.act("restart"), run = lab.spawn[0] || { args: [], options: {} };
  const dir = path.join(lab.given.updatesDir, "0.2.0");
  check(said === "done" && lab.spawn.length === 1 && run.file === path.join(dir, "update-helper.exe") && run.args[0] === "run" && run.args[1] === path.join(dir, "plan.json")
    && run.options.detached === true && run.options.windowsHide === true && run.options.cwd === dir && lab.asked.some((s) => /STUDIO_HOLD\.busy/.test(s)),
    "us3b Restart asks the page what it is sending and leaves the copy of the helper to run the plan: " + said + " " + run.args.join(" "));
  const plan = JSON.parse(fs.readFileSync(path.join(dir, "plan.json"), "utf8"));
  check(JSON.stringify(plan.args) === JSON.stringify(["/S", "--updated", "/currentuser"]) && JSON.stringify(plan.programArgs) === JSON.stringify(["--after-update"])
    && plan.program === lab.given.program && lab.ask.length >= 2 && lab.ask.every((a) => a.file === path.join(ROOT, "dist", ".update-helper", "update-helper.exe"))
    && JSON.stringify(lab.ask[0].args) === JSON.stringify(["where", installKey("app.etiuda.studio"), path.dirname(lab.given.program)]) && lab.ask[1].args[0] === "who",
    "us3c the helper beside the program is asked where the install is and who runs, and the plan carries the setup's arguments");
  const w = words(lab);
  check(JSON.stringify(w) === JSON.stringify({ missing: { caption: "Etiuda Studio", title: "Etiuda Studio could not be opened after the update",
    text: "Its data is untouched. Running the installer again puts it right once no other program is using its files.", run: "Run installer", close: "Close" },
  silent: { caption: "Etiuda Studio", title: "Etiuda Studio 0.2.0 did not start",
    text: "Installing it did not change its data. An earlier version can be installed by running that version's installer.", close: "Close" },
  back: { caption: "Etiuda Studio", title: "Etiuda Studio " + lab.given.version() + " did not start", text: "Version 0.2.0 was not installed.", close: "Close" } }),
    "us3d the three boxes in the copywriter's words: " + JSON.stringify(w));
}));

leg("us4", () => withLab({ lang: "pl" }, async (lab) => {
  await lab.ready();
  await lab.act("restart");
  const w = words(lab);
  check(JSON.stringify(w) === JSON.stringify({ missing: { caption: "Etiuda Studio", title: "Po aktualizacji nie udało się otworzyć Etiudy Studio",
    text: "Dane pozostały nienaruszone. Ponowne uruchomienie instalatora przywróci działanie programu, gdy żaden inny program nie będzie używał jego plików.",
    run: "Uruchom instalator", close: "Zamknij" },
  silent: { caption: "Etiuda Studio", title: "Etiuda Studio 0.2.0 nie uruchomiła się",
    text: "Instalacja nie zmieniła danych programu. Można zainstalować wcześniejszą wersję, uruchamiając jej instalator.", close: "Zamknij" },
  back: { caption: "Etiuda Studio", title: "Etiuda Studio " + lab.given.version() + " nie uruchomiła się", text: "Wersja 0.2.0 nie została zainstalowana.", close: "Zamknij" } }),
    "us4 the same three boxes in Polish: " + JSON.stringify(w));
}));

leg("us5", () => withLab({}, async (lab) => {
  await lab.ready();
  lab.busyWord = "publish";
  const said = await lab.act("restart"), after = await lab.state();
  check(said === "busy" && lab.spawn.length === 0 && after.is === "ready", "us5a a Restart while the page is publishing is answered busy and starts nothing: "
    + said + " " + after.is);
  lab.busyWord = "";
  const again = await lab.act("restart");
  check(again === "done" && lab.spawn.length === 1, "us5b once it has finished the same press goes on: " + again);
}));

leg("us6", () => withLab({ gate: true, hang: "modelJobParts" }, async (lab) => {
  await lab.ready();
  const pending = lab.call("studio:ai-job-send", lab.event, "cat", "language", "c1", "en", "", "", "");
  let settled = false;
  pending.then(() => { settled = true; }, () => { settled = true; });
  await new Promise((r) => setTimeout(r, 50));
  const said = await lab.act("restart");
  check(!settled && said === "asks" && lab.spawn.length === 0, "us6a a Restart while an AI answer is being prepared asks first: " + said + " settled=" + settled);
  const yes = await lab.act("restart", true);
  check(yes === "done" && lab.spawn.length === 1, "us6b with the person's yes it goes on: " + yes);
}));

leg("us7", () => withLab({}, async (lab) => {
  await lab.ready();
  const asked = lab.asked.length, net = lab.net.length;
  const state = await lab.call("studio:update-state", lab.foreign), said = await lab.call("studio:update-act", lab.foreign, "restart");
  lab.heard["studio:update-open"](lab.foreign);
  await new Promise((r) => setTimeout(r, 50));
  check(state === null && said === null && lab.opened.length === 0 && lab.spawn.length === 0 && lab.asked.length === asked && lab.net.length === net,
    "us7a a page that is not Studio's own gets nothing and presses nothing: " + JSON.stringify([state, said, lab.opened]));
  lab.heard["studio:update-open"](lab.event);
  await until(() => lab.opened.length > 0);
  check(lab.opened.join() === PAGE_AT + "?lang=en", "us7b the release page opens by its name, the note's own: " + lab.opened.join());
}));

leg("us8", () => withLab({}, async (lab) => {
  await lab.ready();
  const asked = lab.asked.length, net = lab.net.length;
  const bad = [["restart", { path: "C:/x" }], ["restart", "https://example.com/x.exe"], ["restart", 1], [["restart"]], [5], ["closed", "C:/x"]];
  const said = [];
  for (const a of bad) said.push(await lab.act(...a));
  check(said.every((s) => s === "no") && lab.asked.length === asked && lab.net.length === net && lab.spawn.length === 0,
    "us8 an act is a word and at most a yes or a step, anything else answered no before the page or the machine is asked: " + JSON.stringify(said));
}));

/** src/wire.cjs under a stand-in net that records what it was asked. */
async function wireAsked(tries) {
  const load = Module._load, seen = [];
  const electron = { net: { fetch: async (url, init) => { seen.push({ url: String(url), init }); return new Response("x"); } } };
  const at = path.join(ROOT, "src", "wire.cjs");
  Module._load = function (req) { return req === "electron" ? electron : load.apply(this, arguments); };
  try {
    dropEntry(at);
    const wire = require(at), out = [];
    for (const [url, init] of tries) { let ok = true; try { await wire.updateRequest(url, init); } catch { ok = false; } out.push(ok); }
    return { out, seen };
  } finally { Module._load = load; dropEntry(at); }
}
leg("us9", async () => {
  const yes = [NOTE_AT, FILE_AT, FILE_AT.replace("-setup.exe", "-amd64.deb")];
  const no = ["https://etiuda.dev/licence/v1/note/desk", "https://etiuda.dev/licence/v1/check", FILE_AT.replace("/studio/", "/desk/"),
    FILE_AT.replace("/files/", "/files-staging/"), FILE_AT + "?x=1", FILE_AT + "#x", FILE_AT.replace("etiuda.dev/", "etiuda.dev:8443/"),
    FILE_AT.replace("https:", "http:"), "https://example.com/files/studio/0.2.0/a.exe", "https://etiuda.dev/files/studio/0.2.0/../../licence/v1/check",
    "https://etiuda.dev/files/studio/0.2.0/a.msi"];
  const got = await wireAsked(yes.concat(no).map((u) => [u]));
  check(got.out.slice(0, yes.length).every((o) => o) && got.out.slice(yes.length).every((o) => !o) && got.seen.map((s) => s.url).join() === yes.join(),
    "us9a the note and the files a note names are fetched and no other address is asked: " + JSON.stringify(got.seen.map((s) => s.url)));
  const ranged = await wireAsked([[FILE_AT, { method: "POST", headers: { Range: "bytes=100-", Cookie: "x" }, redirect: "follow", body: "x" }],
    [FILE_AT, { headers: { Range: "bytes=0-10, 20-" } }]]);
  const a = (ranged.seen[0] || { init: {} }).init, b = (ranged.seen[1] || { init: {} }).init;
  check(a.method === "GET" && JSON.stringify(a.headers) === JSON.stringify({ Range: "bytes=100-" }) && a.redirect === "error" && a.body === undefined
    && a.cache === "no-store" && a.credentials === "omit" && JSON.stringify(b.headers) === "{}",
    "us9b of what it is handed the door keeps a Range from a byte on and nothing else: " + JSON.stringify([a.headers, b.headers]));
});

const policy = (...rows) => ["", "HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Etiuda", ...rows.map(([n, v]) => "    " + n + "    REG_DWORD    " + v), ""].join("\r\n");
leg("us10", async () => {
  await withLab({ policy: policy(["StudioNoUpdateCheck", "0x1"]) }, async (lab) => {
    await lab.main.noteOnce();
    const state = await lab.state();
    check(lab.net.length === 0 && state.is === "unchecked", "us10a under StudioNoUpdateCheck the service is never asked and nothing is offered: " + lab.net.length + " " + state.is);
  });
  await withLab({ policy: policy(["NonPersistent", "0x1"]) }, async (lab) => {
    await lab.main.noteOnce();
    const state = await lab.state();
    check(state.is === "admin" && state.version === "0.2.0", "us10b on a computer reset at every restart the update is the administrator's: " + state.is);
  });
});

leg("us11", () => withLab({}, async (lab) => {
  await lab.ready();
  const up = lab.given.updatesDir, file = path.join(up, "0.2.0", "etiuda-studio-0.2.0-setup.exe");
  const had = fs.existsSync(file);
  fs.writeFileSync(path.join(lab.ud, ".reset-pending"), "1");
  lab.main.performPendingReset(lab.ud);
  check(had && !fs.existsSync(up) && !fs.existsSync(path.join(lab.ud, "update.json")), "us11 a Reset takes the downloaded setup and the record: " + had);
}));

const src = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
leg("us12", () => {
  const pre = src("shell/preload.js");
  check(/updateState: \(\) => ipcRenderer\.invoke\("studio:update-state"\),/.test(pre) && /updateAct: \(name, arg\) => ipcRenderer\.invoke\("studio:update-act", name, arg\),/.test(pre)
    && /updateOpen: \(\) => ipcRenderer\.send\("studio:update-open"\),/.test(pre) && /onUpdate: \(fn\) => ipcRenderer\.on\("studio:update-changed", \(_e, state\) => fn\(state\)\),/.test(pre),
    "us12 the preload hands the page the state, one act by name, the release page by name and the shell's word of a change");
});

leg("us13", () => {
  const main = src("shell/main.js"), count = (s) => main.split(s).length - 1;
  const arm = main.slice(main.indexOf("function armNoteLook() {"), main.indexOf("async function pageBusy() {"));
  check(/const NOTE_FIRST_MS = 60000;/.test(main) && /const NOTE_TICK_MS = 3600000;/.test(main) && /armLicenceCheck\(\);\n\s*startUpdates\(\);\n\s*armNoteLook\(\);/.test(main)
    && arm.indexOf("harnessLaunch()") > 0 && arm.indexOf("harnessLaunch()") < arm.indexOf("setTimeout"),
    "us13a the shell looks a minute in and then hourly, armed beside the licence check, never from a harness start");
  check(count("clearArmed(licenceTick, clearInterval); licenceTick = null;") === count("clearArmed(noteTick, clearInterval); noteTick = null;")
    && count("clearArmed(noteFirst, clearTimeout); noteFirst = null;") === 3, "us13b both timers are cleared wherever the licence's are");
});

leg("us14", () => {
  const dir = path.join(SCRATCH, "sign");
  fs.mkdirSync(dir, { recursive: true });
  const env = Object.assign({}, process.env, { STUDIO_KEY_PASSPHRASE: "a stand-in passphrase for leg us14" });
  const run = (args, e) => spawnSync(process.execPath, [path.join(ROOT, "tools", "sign.mjs")].concat(args), { cwd: ROOT, env: e || env, encoding: "utf8", timeout: 60000 });
  const root = path.join(dir, "root.json"), out = path.join(dir, "note.json");
  const made = run(["make", "--out", root, "--key-id", "etiuda-root"]);
  const pub = JSON.parse(fs.readFileSync(root, "utf8")).public;
  const pack = (name, size) => { const at = path.join(dir, name); fs.writeFileSync(at, crypto.randomBytes(size)); return at; };
  const exe = pack("etiuda-studio-0.2.0-setup.exe", 3000), deb = pack("etiuda-studio-0.2.0-amd64.deb", 2000), img = pack("etiuda-studio-0.2.0-x86_64.AppImage", 1000);
  const args = (f) => {
    const o = Object.assign({ app: "studio", service: "live", serial: "3", version: "0.2.0", released: "2026-12-01", page: PAGE_AT, out, win: exe }, f || {});
    return ["note", "--root", root].concat(...Object.keys(o).filter((k) => o[k] !== undefined).map((k) => ["--" + k, String(o[k])]));
  };
  const read = (at, service, app) => fs.existsSync(at) ? NOTE.readNote(fs.readFileSync(at), { app: app || "studio", service: service || "live", root: pub }) : { why: "no file" };
  const sum = (at) => crypto.createHash("sha256").update(fs.readFileSync(at)).digest("hex");
  const signed = run(args({ appimage: img, deb }));
  const back = read(out);
  const listed = back.note ? back.note.files.map((f) => [f.for, f.url, f.size, f.sha256].join(" ")) : [];
  const want = [["win", exe], ["deb", deb], ["appimage", img]].map(([k, at]) => [k, "https://etiuda.dev/files/studio/0.2.0/" + path.basename(at), fs.statSync(at).size, sum(at)].join(" "));
  check(made.status === 0 && signed.status === 0 && back.note && back.note.serial === 3 && JSON.stringify(listed) === JSON.stringify(want)
    && /release-update\.mjs --app studio --service live --note /.test(signed.stdout) && signed.stdout.indexOf(env.STUDIO_KEY_PASSPHRASE) < 0,
    "us14a the command signs a note the reader takes under the stand-in root, each file's address, size and sum worked out, win, deb and AppImage in that order: "
    + signed.status + " " + (back.why || listed.length + " files"));
  const noPass = Object.assign({}, env); delete noPass.STUDIO_KEY_PASSPHRASE;
  const bad = [["a release day the calendar lacks", { released: "2026-02-30" }, /--released/], ["a page off etiuda.dev", { page: "https://example.com/new/0.2.0/" }, /--page/],
    ["a test number on the live service", { version: "0.2.0-test.1" }, /--version/], ["the bare host as a live page", { page: "https://etiuda.dev/" }, /--page/],
    ["no package file", { win: undefined }, /at least one/], ["a package named as no address takes", { win: pack("a setup.exe", 10) }, /name/],
    ["another kind's ending", { deb: exe }, /name/], ["an empty package", { win: pack("empty-setup.exe", 0) }, /size/],
    ["no such package", { win: path.join(dir, "absent.exe") }, /no file/], ["no service", { service: undefined }, /--service/],
    ["serial 0", { serial: "0" }, /--serial/]];
  const off = [];
  for (const [i, [what, f, said]] of bad.entries()) {
    const at = path.join(dir, "bad" + i + ".json");
    const r = run(args(Object.assign({ out: at }, f)), noPass);
    if (r.status !== 2 || !said.test(r.stderr) || /passphrase/.test(r.stderr) || fs.existsSync(at)) off.push(what + " (" + r.status + " " + r.stderr.trim().slice(0, 80) + ")");
  }
  check(off.length === 0, "us14b what a reader would refuse is refused before the passphrase is asked, and nothing is written: " + (off.join("; ") || bad.length + " cases"));
  const before = fs.readFileSync(out, "utf8");
  const older = run(args({ serial: "2" })), other = run(args({ app: "desk", serial: "9" })), moved = run(args({ service: "test", serial: "9" })), newer = run(args({ serial: "4" }));
  check(older.status === 2 && other.status === 2 && moved.status === 2 && newer.status === 0 && before !== fs.readFileSync(out, "utf8") && read(out).note.serial === 4,
    "us14c a note replaces only an older one for the same app and service: a lower serial, another app's and another service's are refused, a higher one replaces it");
  const tested = path.join(dir, "test.json");
  const t = run(args({ service: "test", version: "0.2.0-test.2", page: "https://etiuda.dev/", out: tested }));
  const tn = read(tested, "test");
  check(t.status === 0 && tn.note && tn.note.files[0].url === "https://etiuda.dev/files-staging/studio/0.2.0-test.2/etiuda-studio-0.2.0-setup.exe",
    "us14d a test note takes a test number and the bare host as its page, its files under the staging folder: " + t.status + " " + (tn.why || tn.note.files[0].url));
});

leg("us15", () => {
  const lab = path.join(SCRATCH, "signin-lab.json");
  fs.writeFileSync(lab, JSON.stringify({ service: "http://127.0.0.1:9/licence-lab/v1/", root: OTHER.pub }));
  const code = "const L = await import(" + JSON.stringify(pathToFileURL(path.join(ROOT, "src", "licence.mjs")).href) + "); process.stdout.write(L.noteRootNow() + ' ' + L.trustedKeyNow());";
  const env = Object.assign({}, process.env, { ETIUDA_SIGNIN_LAB: lab, STUDIO_VENDOR_KEY: "" });
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", code], { cwd: ROOT, env, encoding: "utf8", timeout: 60000 });
  const [note, licence] = String(r.stdout).split(" ");
  check(r.status === 0 && licence === OTHER.pub && note === VENDOR_ROOT,
    "us15 under a sign-in lab with its own root, a note is still judged under the vendor's: " + String(note).slice(0, 12) + " (licences " + String(licence).slice(0, 12) + ")");
});

leg("us16", () => {
  const { wantOf } = require(path.join(ROOT, "src", "update-want.cjs"));
  const at = "https://etiuda.dev/licence/v1/", stand = OTHER.pub;
  const of = (o) => wantOf(Object.assign({ testService: false, pkg: {}, vendor: KEY.pub, licenceAt: at }, o));
  const is = (w, service, roots, url) => w.service === service && JSON.stringify(w.root) === JSON.stringify(roots) && w.noteUrl === url;
  check(is(of({ pkg: { etiudaUpdateRoot: stand } }), "live", [KEY.pub], at + "note/studio"),
    "us16a an ordinary build takes live notes under the vendor's root alone, whatever its package says of a stand-in");
  check(is(of({ testService: true, pkg: { etiudaUpdateRoot: stand } }), "test", [KEY.pub, stand], at + "note/studio") && is(of({ testService: true }), "test", [KEY.pub], at + "note/studio")
    && is(of({ pkg: { etiudaTestBuild: "app.etiuda.studio.qa", etiudaUpdateRoot: stand } }), "test", [KEY.pub, stand], ""),
    "us16b a test service build takes test notes, the stand-in root only where packed with one, and the installer legs' build has no address to ask");
});

leg("us17", () => withLab({}, async (lab) => {
  const at = path.join(lab.ud, "update.json"), real = fs.readFileSync;
  fs.writeFileSync(at, "{}");
  let held = null, gone = null;
  fs.readFileSync = (p, ...a) => { if (path.resolve(String(p)) === at) throw Object.assign(new Error("EBUSY"), { code: "EBUSY" }); return real(p, ...a); };
  try { lab.given.read(at); } catch (e) { held = e; } finally { fs.readFileSync = real; }
  try { lab.given.read(path.join(lab.ud, "none.json")); } catch (e) { gone = e; }
  check(!!held && held.held === true && !!gone && gone.code === "ENOENT" && !gone.held,
    "us17 a record another program holds is said to be held, one not there only missing: " + [held && held.held, gone && gone.code, gone && gone.held].join(" "));
}));

const closes = (lab) => { let held = false; lab.windows[0].seen.close({ preventDefault: () => { held = true; } }); return held; };
const settled = () => new Promise((r) => setTimeout(r, 200));
const leaves = (lab) => lab.asked.filter((s) => /STUDIO_HOLD\.leave/.test(s)).length;

leg("us18", () => withLab({ tray: true }, async (lab) => {
  await lab.ready();
  closes(lab);
  const before = [lab.hidden, lab.quits];
  await lab.act("restart");
  const held = closes(lab);
  await settled();
  check(before.join() === "1,0" && held && lab.hidden === 1 && leaves(lab) === 1 && lab.quits === 1,
    "us18 a close hides to the tray before a Restart, and while the update is made ready it is the keeping close, never a hide: "
    + [before.join(" "), held, lab.hidden, leaves(lab), lab.quits].join(" "));
}));

leg("us19", () => withLab({}, async (lab) => {
  await lab.ready();
  await lab.act("restart");
  const second = () => lab.app["second-instance"]({}, ["studio", "--update-close"]);
  lab.refuses = true;
  second();
  const held = closes(lab);
  await settled();
  const refused = [leaves(lab), lab.quits];
  lab.refuses = false;
  second();
  await settled();
  check(held && refused.join() === "0,0" && leaves(lab) === 1 && lab.quits === 1 && lab.askedAs.join() === "true,false,true",
    "us19 the setup's close is refused while the machine says so, by either way, and taken once it does not; only the setup's own request is said to be one: "
    + [held, refused.join(" "), leaves(lab), lab.quits, lab.askedAs.join(" ")].join(" "));
}));

leg("us20", () => withLab({ record: { note: NOTE_TEXT }, silent: true }, async (lab) => {
  await until(() => lab.ask.length > 0);
  const said = await Promise.race([lab.state(), settled().then(settled).then(() => null)]);
  check(lab.ask.length === 1 && !lab.started && !!said && said.version === "0.2.0",
    "us20 a start whose helper never answers still answers the page at once, with the version that stands: " + JSON.stringify(said && [said.is, said.version]));
}));

leg("us21", () => withLab({ policy: null }, async (lab) => {
  let said = "";
  try { said = String(lab.given.nonPersistent()); } catch { said = "not known"; }
  check(said === "not known", "us21 while the organisation's settings are unread the way to install is not known, and is asked again: " + said);
}));

const PLANTS = [
  { mark: "ipc-frame", leg: "us7", rel: "shell/main.js", line: "    if (false) return null;" },
  { mark: "update-bare", leg: "us8", rel: "shell/main.js", line: "  if (false) return \"no\";" },
  { mark: "wire-update-admit", leg: "us9", rel: "src/wire.cjs", line: "  if (false) throw new Error();" },
  { mark: "update-busy", leg: "us5", rel: "shell/main.js", line: "    busy: () => false," },
  { mark: "update-held", leg: "us17", rel: "shell/main.js", line: "  catch (e) { throw e; }" },
  { mark: "update-quits", leg: "us18", rel: "shell/main.js", line: "" },
  { mark: "update-close-refused", leg: "us19", rel: "shell/main.js", line: "" },
  { mark: "un-service", leg: "us16", rel: "src/update-want.cjs", line: "  const service = \"live\";" },
  { mark: "note-root-no-lab", leg: "us15", rel: "src/licence.mjs", line: "const noteRootNow = () => contextOf({}).trustedKey;" },
];

async function main() {
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });
  for (const [id, fn] of LEGS) {
    if (ONLY && id !== ONLY) continue;
    try { await fn(); }
    catch (e) { check(false, id + " threw: " + (e && e.stack ? e.stack.split("\n").slice(0, 3).join(" / ") : e)); }
  }
  if (!ONLY) copyPlants({ root: ROOT, self: SELF, label: "update-studio", onlyVar: "UPDATE_STUDIO_ONLY", plants: PLANTS, check, skip, timeout: 300000 });
  dropScratch(SCRATCH, "update-studio");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  if (!ONLY && asserted + skipped !== EXPECTED) {
    process.stdout.write("  FAIL us-count " + (asserted + skipped) + " of " + EXPECTED + " checks ran\n");
    return 78;
  }
  return Math.min(failed, 77);
}

main().then((c) => process.exit(c), (e) => { process.stderr.write(String(e && e.stack || e) + "\n"); process.exit(2); });
