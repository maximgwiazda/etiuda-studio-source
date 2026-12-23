/* THE COMPANY IN A LAB: PEOPLE, THEIR DESKS, THEIR LEADERS' STUDIOS AND ONE CLOCK, for the legs about people moving between teams
 * (tests/moving-e2e.mjs). Not a gate: it is imported.
 *
 *     import { movingWorld } from "./moving-lab.mjs";
 *     const w = await movingWorld("name", { seats: 8, leaders: ["anna", "boris"] });   // the owner is "olga"
 *     const anna = await w.studio("anna"), boris = await w.studio("boris"), olga = await w.studio("olga");
 *     const A = await anna.team("Lodz Claims", "Warm opening"), B = await boris.team("Porto Claims", "Calm closing");
 *     const ada = await w.desk("ada");
 *     await w.joins(ada, A);
 *     await olga.moves(A, B, ["ada"]);
 *     await w.until(async () => (await ada.answersFrom()) === B.catalog);            // the clock moves on until it holds
 *     w.done();
 *
 * WHAT RUNS. One program is one child process, so a stop is a stop and a start reads back what the last run really wrote:
 *   - the licence service is its Worker over tests/d1-stand-in.mjs, in the test's own process, and so is the relay
 *     (tests/relay-lab.mjs), the pin's or, with MOVING_ENGINE, that tree's: the service's notices reach the relay,
 *     and its daily work and the relay's alarms run as the clock passes;
 *   - a leader's or an administrator's Studio is shell/main.js, its worker thread included, asked through its own channels;
 *   - a desk is the pinned shell/main.js with the pinned page (engine/etiuda.html) and the pinned bridge between them
 *     (shell/preload.js) in headless Chrome, so what the desk shows, and what it does with a person's own work, is the page's own act;
 *   - everybody signs in through their program's own sign-in: the browser is handed the provider's address and lands on the loopback.
 *
 * ONE CLOCK. `w.pass(ms)` moves the service, the relay, every Studio, every desk and every page on together: a timer that would have
 * run by then runs, once, as after a sleep. `w.until(fn)` lets time pass in steps of five minutes until fn holds, and answers how
 * much passed, so a wait is measured in the time a person would wait. Nothing is asked of a program that it does not do by itself.
 *
 * WHAT IS STOOD IN:
 *   - Electron, by the stubs below: windows, tray, dialogs and notifications do nothing, and the operating system's sealing is a
 *     reversible one; every other program and the registry (tests/reg-stand-on.mjs);
 *   - Studio's page: a leader's and an administrator's acts and lists are asked of the shell by the channels the page asks;
 *   - Microsoft: test keys, one work tenant that marks its addresses as its own, and no picture;
 *   - Cloudflare: the service over an in-memory SQLite, the relay over its own in-memory store and sockets, and no signed list of
 *     revoked keys; the network, by calls between the processes, and nothing outside them is reached (`w.foreign` holds what was asked);
 *   - buying: the licence, its owner and its team leaders are rows written as the vendor's script writes them;
 *   - time: a program at rest for a day is told of it at once, so what a day of small ticks would do each time is done once.
 */
import "./reg-stand-on.mjs";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import crypto from "node:crypto";
import module, { createRequire } from "node:module";
import { fork } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const PIN = path.join(ROOT, "engine", "pinned");
/* The desk's own files and the relay's: the pin's, or an engine checkout's (MOVING_ENGINE), to try a mend of either before the pin moves;
   MOVING_RELAY=pin keeps the pinned relay beside that desk. */
const DESK = process.env.MOVING_ENGINE ? path.resolve(process.env.MOVING_ENGINE) : PIN;
const RELAY = process.env.MOVING_RELAY === "pin" ? PIN : DESK;
const nodeRequire = createRequire(import.meta.url);
const NL = "\n";
export const MINUTE = 60000, HOUR = 60 * MINUTE, DAY = 24 * HOUR;
const LICENCE_BASE = "https://etiuda.dev/licence/v1/", RELAY_BASE = "https://etiuda.dev/relay/v1/";
const MS_CLIENT = "00001111-aaaa-2222-bbbb-3333cccc4444", TENANT = "aaaabbbb-0000-cccc-1111-dddd2222eeee";
const MS_JWKS = "https://login.microsoftonline.com/common/discovery/v2.0/keys", MS_TOKEN = "https://login.microsoftonline.com/common/oauth2/v2.0/token";
const ISSUER = "https://login.microsoftonline.com/" + TENANT + "/v2.0";
const sleep = (ms) => new Promise((r) => REAL.setTimeout(r, ms));
const REAL = { setTimeout: globalThis.setTimeout, now: Date.now.bind(Date) };

/* ---- the clock --------------------------------------------------------------------------------------------------------------- */

/* The clock of the global object `g`, `off()` ms ahead of the machine's: Date and performance.now read it, and a timer of a second or
   more is kept, so that `g.__clock.moved()`, called after the offset grew, runs once each one that is due and shortens the rest.
   Carried to the page and the worker thread as text, so it names nothing outside itself. */
function clockShim(g, off) {
  const D = g.Date, now = () => D.now() + off();
  const perf = g.performance, perf0 = perf.now.bind(perf);
  const sT = g.setTimeout, cT = g.clearTimeout, sI = g.setInterval, cI = g.clearInterval, held = new Map();
  g.Date = new Proxy(D, {
    construct: (T, a, N) => Reflect.construct(T, a.length ? a : [now()], N === g.Date ? T : N),
    apply: () => new D(now()).toString(),
    get: (T, k) => (k === "now" ? now : Reflect.get(T, k)),
  });
  Object.defineProperty(perf, "now", { configurable: true, value: () => perf0() + off() });
  const arm = (t) => {
    if (t.real !== undefined) cT(t.real);
    t.real = sT(() => run(t), Math.max(0, t.due - now()));
    if (t.loose && t.real && t.real.unref) t.real.unref();
  };
  const run = (t) => {
    cT(t.real);
    if (t.every) { t.due = now() + t.every; arm(t); } else held.delete(t.id);
    t.fn.apply(g, t.args);
  };
  const keep = (fn, ms, args, every) => {
    const first = sT(() => run(t), ms), t = { fn, args, every, due: now() + ms, id: first, real: first, loose: false };
    if (first && first.unref) { const un = first.unref.bind(first), re = first.ref.bind(first); first.unref = () => { t.loose = true; if (t.real === first) un(); else t.real.unref(); return first; }; first.ref = () => { t.loose = false; if (t.real === first) re(); else t.real.ref(); return first; }; }
    held.set(first, t);
    return first;
  };
  const drop = (id, clear) => { const t = held.get(id); if (t) { held.delete(id); cT(t.real); } else clear(id); };
  const as = (name, fn, was) => { for (const k of Object.getOwnPropertySymbols(was)) Object.defineProperty(fn, k, Object.getOwnPropertyDescriptor(was, k)); g[name] = fn; };
  as("setTimeout", (fn, ms, ...a) => (typeof fn === "function" && Number(ms) >= 1000 ? keep(fn, Number(ms), a, 0) : sT.call(g, fn, ms, ...a)), sT);
  as("setInterval", (fn, ms, ...a) => (typeof fn === "function" && Number(ms) >= 1000 ? keep(fn, Number(ms), a, Number(ms)) : sI.call(g, fn, ms, ...a)), sI);
  as("clearTimeout", (id) => drop(id, cT.bind(g)), cT);
  as("clearInterval", (id) => drop(id, cI.bind(g)), cI);
  g.__clock = { moved: () => {
    const at = now(), all = Array.from(held.values()).sort((a, b) => a.due - b.due);
    for (const t of all) if (held.get(t.id) === t) { if (t.due <= at) { try { run(t); } catch (e) { sT(() => { throw e; }, 0); } } else arm(t); }
  } };
}

/** `text` with each of a leg's planted faults, [from, to], put in: every `from` stands there once, or the plant is stale and this throws. */
function faulted(text, edits) {
  return (edits || []).reduce((t, [a, b]) => { if (t.split(a).length !== 2) throw new Error("a planted fault is not in the text once: " + a); return t.replace(a, () => b); }, text);
}

/* ---- one program, in its own process ------------------------------------------------------------------------------------------- */

const seal = { isEncryptionAvailable: () => true, getSelectedStorageBackend: () => "gnome_libsecret",
  encryptString: (s) => Buffer.from("sealed:" + Buffer.from(String(s), "utf8").reverse().toString("hex"), "utf8"),
  decryptString: (b) => {
    const t = Buffer.from(b).toString("utf8");
    if (!t.startsWith("sealed:")) throw new Error("not sealed here");
    return Buffer.from(t.slice(7), "hex").reverse().toString("utf8");
  } };

/* The child: Studio's shell or the pinned desk's, loaded as it stands over `cfg.ud`, its electron the stub here, its calls out handed
   to the test's process. */
async function program(cfg) {
  const off = new Float64Array(new SharedArrayBuffer(8));
  off[0] = cfg.off;
  clockShim(globalThis, () => off[0]);
  const Module = nodeRequire("node:module"), realCp = nodeRequire("node:child_process"), wt = nodeRequire("node:worker_threads");
  const desk = cfg.kind === "desk", shell = desk ? path.join(cfg.engine, "shell", "main.js") : path.join(ROOT, "shell", "main.js");
  const page = pathToFileURL(desk ? path.join(cfg.engine, "engine", "etiuda.html") : path.join(ROOT, "ui", "index.html")).href;
  const say = (m) => { if (process.connected) process.send(m); };
  /* Calls out: one id each, answered by the test's process. */
  let seq = 0;
  const out = new Map(), sockets = new Map();
  const ask = (m) => new Promise((resolve, reject) => { const id = ++seq; out.set(id, { resolve, reject }); say(Object.assign({ id }, m)); });
  const bag = () => { const on = {}; return { on, add: (t, fn) => { (on[t] = on[t] || []).push(fn); }, fire: (t, ...a) => { for (const fn of (on[t] || []).slice()) { if (fn.once) on[t].splice(on[t].indexOf(fn), 1); (fn.once || fn)(...a); } } }; };
  const emitter = (o) => { const b = bag(); return Object.assign(o, { fire: b.fire, on: (t, fn) => { b.add(t, fn); return o; }, once: (t, fn) => { b.add(t, Object.assign(() => {}, { once: fn })); return o; }, removeListener() { return o; }, off() { return o; } }); };
  const loose = new Proxy(function () {}, { get: (t, k) => (k === "then" || k === Symbol.toPrimitive ? undefined : loose), set: () => true, apply: () => loose, construct: () => loose });
  const app = emitter({ commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} }, isPackaged: false, isReady: () => true, whenReady: () => Promise.resolve(),
    getPath: (n) => { const at = n === "userData" ? cfg.ud : path.join(cfg.home, n); fs.mkdirSync(at, { recursive: true }); return at; }, setPath() {}, getName: () => (desk ? "Etiuda" : "Etiuda Studio"),
    getVersion: () => cfg.version, getLocale: () => "en-GB", getPreferredSystemLanguages: () => ["en-GB"], requestSingleInstanceLock: () => true, releaseSingleInstanceLock() {},
    getLoginItemSettings: () => ({ openAtLogin: false, launchItems: [] }), setLoginItemSettings() {}, setAppUserModelId() {}, setJumpList() {}, relaunch() { say({ is: "relaunch" }); },
    quit() { say({ is: "quit" }); }, exit() { say({ is: "quit" }); } });
  const windows = [];
  class Win {
    constructor() {
      emitter(this);
      this.webContents = emitter({ id: windows.length + 1, send: (ch, ...a) => { if (this === windows[0]) say({ is: "sent", ch, args: a }); }, setWindowOpenHandler() {}, getURL: () => page,
        reload() { say({ is: "reload" }); }, isDestroyed: () => false, setZoomFactor() {}, getZoomFactor: () => 1, executeJavaScript: () => Promise.resolve(null), session: loose, focus() {}, isLoading: () => false });
      this.shown = false;
      windows.push(this);
    }
    getBounds() { return { x: 0, y: 0, width: 1280, height: 900 }; } getNormalBounds() { return this.getBounds(); }
    isDestroyed() { return false; } isMaximized() { return false; } isMinimized() { return false; } isVisible() { return this.shown; } isFocused() { return true; } isSnapped() { return false; }
    show() { this.shown = true; this.fire("show"); } showInactive() { this.show(); } hide() { this.shown = false; } loadFile() { return Promise.resolve(); } loadURL() { return Promise.resolve(); }
    static fromWebContents(wc) { return windows.find((w) => w.webContents === wc) || windows[0] || null; }
    static getAllWindows() { return windows; }
  }
  for (const k of ["setBounds", "maximize", "unmaximize", "minimize", "restore", "focus", "blur", "close", "destroy", "setMinimumSize", "setSkipTaskbar", "setOverlayIcon", "flashFrame", "setProgressBar", "setAlwaysOnTop", "setTitle", "setThumbarButtons", "hookWindowMessage", "moveTop"]) Win.prototype[k] = function () {};
  const display = { id: 1, bounds: { x: 0, y: 0, width: 1920, height: 1080 }, workArea: { x: 0, y: 0, width: 1920, height: 1032 }, workAreaSize: { width: 1920, height: 1032 }, scaleFactor: 1 };
  const handled = {}, heard = {}, power = emitter({});
  const plain = (h) => { const o = {}; if (h) { if (typeof h.forEach === "function" && !Array.isArray(h)) h.forEach((v, k) => { o[k] = v; }); else Object.assign(o, h); } return o; };
  const electron = { app, BrowserWindow: Win, powerMonitor: power, safeStorage: seal,
    ipcMain: { handle: (ch, fn) => { handled[ch] = fn; }, on: (ch, fn) => { heard[ch] = fn; }, removeHandler() {} },
    net: { isOnline: () => true, fetch: async (url, init) => {
      const i = init || {}, r = await ask({ is: "net", method: String(i.method || "GET"), url: String(url), headers: plain(i.headers), body: i.body == null ? null : Buffer.from(i.body) });
      return new Response(r.body && r.body.length && r.status !== 204 ? r.body : null, { status: r.status, headers: r.headers });
    } },
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) }, Tray: loose, Notification: Object.assign(class { on() {} once() {} show() {} close() {} }, { isSupported: () => false }), nativeImage: loose,
    dialog: { showMessageBox: () => Promise.resolve({ response: 0 }), showOpenDialog: () => Promise.resolve({ canceled: true, filePaths: [] }), showSaveDialog: () => Promise.resolve({ canceled: true, filePath: "" }) },
    nativeTheme: emitter({ themeSource: "system", shouldUseDarkColors: false }), clipboard: { writeText() {}, readText: () => "" }, globalShortcut: { register: () => true, unregister() {}, unregisterAll() {}, isRegistered: () => false },
    screen: emitter({ getAllDisplays: () => [display], getPrimaryDisplay: () => display, getDisplayMatching: () => display, getDisplayNearestPoint: () => display, getCursorScreenPoint: () => ({ x: 0, y: 0 }) }),
    session: {}, protocol: { handle() {} }, systemPreferences: emitter({ getAccentColor: () => "" }), utilityProcess: { fork: () => loose },
    shell: { openPath: () => Promise.resolve(""), trashItem: async (p) => { const bin = path.join(cfg.home, "bin"); fs.mkdirSync(bin, { recursive: true }); fs.renameSync(p, path.join(bin, Date.now() + "-" + path.basename(p))); }, showItemInFolder() {}, openExternal: (url) => { say({ is: "open", url: String(url) }); return Promise.resolve(); } } };
  electron.session.defaultSession = Object.assign({}, { setPermissionRequestHandler() {}, setPermissionCheckHandler() {}, setDevicePermissionHandler() {}, setSpellCheckerLanguages() {}, setSpellCheckerDictionaryDownloadURL() {},
    setSpellCheckerEnabled() {}, setProxy: () => Promise.resolve(), resolveProxy: () => Promise.resolve("DIRECT"), closeAllConnections: () => Promise.resolve() });
  /* The relay's socket: the runtime's WebSocket as both shells use it, carried by the test's process. */
  globalThis.WebSocket = class {
    constructor(url, o) { this.readyState = 0; this.id = ++seq; sockets.set(this.id, this); say({ is: "socket", id: this.id, url: String(url), headers: plain(o && o.headers) }); }
    send(data) { say({ is: "socket-send", id: this.id, data: String(data) }); }
    close() { say({ is: "socket-close", id: this.id }); }
  };
  /* No other program runs: a reg call is the stand-in's, and any other is quiet. */
  const mute = { on() { return mute; }, once() { return mute; }, unref() {}, ref() {}, kill() {}, pid: 0, stdout: { on() {}, setEncoding() {} }, stderr: { on() {}, setEncoding() {} }, stdin: { end() {}, write() {}, on() {} } };
  const isReg = (f) => /^reg(\.exe)?$/i.test(path.win32.basename(String(f || "")));
  const last = (a) => { const fn = a[a.length - 1]; if (typeof fn === "function") setImmediate(() => fn(Object.assign(new Error("no program runs in the lab"), { code: "ENOENT" }), "", "")); return mute; };
  const cp = { execFileSync: (f, ...a) => (isReg(f) ? realCp.execFileSync(f, ...a) : ""), execFile: (f, ...a) => (isReg(f) ? realCp.execFile(f, ...a) : last(a)), execSync: () => "", exec: (f, ...a) => last(a),
    spawnSync: () => ({ status: 1, stdout: "", stderr: "" }), spawn: () => mute, fork: () => mute };
  if (desk) nodeRequire(path.join(cfg.engine, "tests", "reg-stand.cjs")).regStand(cp, { policy: null });
  /* Studio's thread is its own, over the same clock; each thing it is asked it answers once. */
  let threads = 0;
  const Thread = class extends wt.Worker {
    constructor(file, o) {
      super("const { workerData: d, parentPort: p } = require('node:worker_threads'); const off = new Float64Array(d.off); (" + clockShim + ")(globalThis, () => off[0]);"
        + " const early = []; const hold = (m) => early.push(m); p.on('message', hold); import(d.body).then(() => { p.off('message', hold); for (const m of early) p.emit('message', m); });",
      Object.assign({}, o, { eval: true, workerData: { off: off.buffer, body: pathToFileURL(String(file)).href } }));
      this.on("message", () => { threads--; });
    }
    postMessage(m) { threads++; super.postMessage(m); }
  };
  const load = Module._load;
  Module._load = function (req) {
    if (req === "electron") return electron;
    if (req === "node:child_process" || req === "child_process") return cp;
    if (req === "node:worker_threads" || req === "worker_threads") return Object.assign({}, wt, { Worker: Thread });
    /* Studio speaks to the server under trial in its own byte forms: the pin's relay files are read from that tree too. */
    const own = typeof req === "string" && path.isAbsolute(req) ? path.relative(PIN, req) : "..";
    if (!desk && cfg.engine !== PIN && /^(shell[\\/])?relay[\\/]/.test(own)) return load.call(this, path.join(cfg.engine, own), ...Array.from(arguments).slice(1));
    return load.apply(this, arguments);
  };
  const event = (ch) => ({ senderFrame: { parent: null, url: page }, sender: windows[0].webContents, returnValue: undefined, ch });
  const flat = (v) => (v === undefined ? null : JSON.parse(JSON.stringify(v)));
  const verbs = {
    /* What the page asks, by the kind of asking its bridge uses. */
    async ipc(kind, ch, args) {
      const e = event(ch);
      if (kind === "invoke") { if (!handled[ch]) throw new Error("no channel " + ch); return flat(await handled[ch](e, ...args)); }
      if (!heard[ch]) return null;
      heard[ch](e, ...args);
      return flat(e.returnValue);
    },
    /* What the window tells the shell: "focus", "ready-to-show"; and the page's own loads. */
    window(t) { windows[0].fire(t, { preventDefault() {} }); return true; },
    contents(t) { windows[0].webContents.fire(t, { preventDefault() {} }); return true; },
    resume() { power.fire("resume"); return true; },
    async eval(expr) { return flat(await main.peek(String(expr))); },
    async quit() { app.fire("before-quit", { preventDefault() {} }); app.fire("will-quit", { preventDefault() {} }); if (main.exports && main.exports.endRelay) await main.exports.endRelay(); return true; },
  };
  let main = { peek: () => { throw new Error("the shell did not load"); } }, busy = 0;
  process.on("message", (m) => {
    if (m.is === "answer") { const w = out.get(m.id); out.delete(m.id); if (w) { if (m.error) w.reject(new Error(m.error)); else w.resolve(m); } return; }
    /* At rest: nothing asked of the network or the thread is unanswered, and the loop has turned over freely since. */
    if (m.is === "rest") {
      (async () => {
        for (let calm = 0, was = seq; calm < 3;) { await sleep(12); if (out.size || threads || seq !== was) { calm = 0; was = seq; } else calm++; }
        say({ is: "rested", n: m.n });
      })();
      return;
    }
    if (m.is === "clock") { off[0] = m.off; globalThis.__clock.moved(); say({ is: "clock-taken", n: m.n }); return; }
    if (m.is === "socket") {
      const s = sockets.get(m.id);
      if (!s) return;
      if (m.what === "open") { s.readyState = 1; if (s.onopen) s.onopen({}); }
      if (m.what === "message" && s.onmessage) s.onmessage({ data: m.data });
      if (m.what === "close") { s.readyState = 3; sockets.delete(m.id); if (s.onclose) s.onclose({ code: 1000 }); }
      return;
    }
    if (m.is === "verb") {
      busy++;
      Promise.resolve().then(() => verbs[m.verb](...m.args)).then((value) => say({ is: "did", id: m.id, value }), (e) => say({ is: "did", id: m.id, error: String(e && e.stack || e) })).finally(() => { busy--; });
    }
  });
  process.on("disconnect", () => process.exit(0));
  process.on("uncaughtException", (e) => { say({ is: "fault", said: String(e && e.stack || e) }); });
  process.on("unhandledRejection", (e) => { say({ is: "fault", said: String(e && e.stack || e) }); });
  /* The shell's own file, with one line after it that lets a leg read what it holds. */
  const text = fs.readFileSync(shell, "utf8") + NL + ";module.exports.__peek = (expr) => eval(expr);" + NL;
  const mod = new Module(shell, null);
  mod.filename = shell; mod.paths = Module._nodeModulePaths(path.dirname(shell));
  nodeRequire.cache[shell] = mod;
  mod._compile(faulted(text, cfg.edit), shell);
  main = { exports: mod.exports, peek: mod.exports.__peek };
  for (let i = 0; i < 3000 && !(windows.length && Object.keys(handled).length); i++) await sleep(10);
  if (!windows.length) throw new Error("the shell opened no window");
  windows[0].shown = true;
  say({ is: "ready" });
}

if (process.argv[2] === "--moving-program" && process.send) {
  program(JSON.parse(process.argv[3])).catch((e) => { process.send({ is: "fault", said: String(e && e.stack || e), fatal: true }); });
}

/* ---- the desk's page ------------------------------------------------------------------------------------------------------------- */

/* The bridge's electron, inside the page: a synchronous question is a synchronous request to the loopback, everything else is not. */
function pageElectron(at) {
  const on = {};
  const go = (kind, ch, args) => {
    const x = new XMLHttpRequest();
    x.open("POST", at, false);
    x.send(JSON.stringify({ kind, ch, args }));
    const r = JSON.parse(x.responseText);
    if (r.error) throw new Error(r.error);
    return r.value;
  };
  window.__told = (ch, args) => { for (const fn of on[ch] || []) { try { fn({}, ...args); } catch (e) { console.error(e); } } };
  const ipcRenderer = { sendSync: (ch, ...a) => go("sync", ch, a), on: (ch, fn) => { (on[ch] = on[ch] || []).push(fn); },
    send: (ch, ...a) => { fetch(at, { method: "POST", keepalive: true, body: JSON.stringify({ kind: "send", ch, args: a }) }).catch(() => {}); },
    invoke: (ch, ...a) => fetch(at, { method: "POST", body: JSON.stringify({ kind: "invoke", ch, args: a }) }).then((r) => r.json()).then((r) => { if (r.error) throw new Error(r.error); return r.value === null ? null : r.value; }) };
  return { ipcRenderer, webUtils: { getPathForFile: () => "" }, contextBridge: { exposeInMainWorld: (k, v) => { window[k] = v; }, executeInMainWorld: (o) => o.func(...(o.args || [])) } };
}

function chromeAt() {
  const names = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium"];
  const at = names.find((p) => p && fs.existsSync(p));
  if (!at) throw new Error("no Chrome to run the desk's page in: set ETIUDA_CHROME");
  return at;
}

/* ---- the world --------------------------------------------------------------------------------------------------------------------- */

const hex = (n) => crypto.randomBytes(n).toString("hex");
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");

/** A licence of one organisation, `o.owner` its owner and `o.leaders` its team leaders, `o.seats` seats; and everything that serves it. */
export async function movingWorld(name, o) {
  const opts = Object.assign({ owner: "olga", leaders: [], seats: 10 }, o);
  let off = 0;
  clockShim(globalThis, () => off);
  module.registerHooks({ load(url, context, next) {
    const mine = /\/engine\/pinned\/src\/modules\/catalog-v2\.js$/.test(url);
    const r = next(url, mine ? Object.assign({}, context, { format: "module" }) : context);
    return mine ? Object.assign({}, r, { format: "module" }) : r;
  } });
  const at = (rel) => pathToFileURL(path.join(ROOT, rel)).href;
  const Worker = await import(at("service/licence/worker.mjs")), L = await import(at("src/licence.mjs"));
  const { standInD1 } = await import("./d1-stand-in.mjs"), RL = await import("./relay-lab.mjs");
  const lab = RL.labDir("moving-" + name), foreign = [], programs = new Set(), log = [];
  const relay = await RL.relayWorld(RELAY), down = { relay: false, service: false };
  Object.defineProperty(relay.R.clock, "now", { configurable: true, get: () => Date.now(), set() {} });

  /* The provider. */
  const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 }), jwk = publicKey.export({ format: "jwk" });
  const codes = new Map(), refreshes = new Map();
  const personOf = (word) => ({ word, sub: "sub-" + word, oid: "9a8b7c6d-5e4f-4a3b-8c2d-" + sha(word).slice(0, 12), name: word[0].toUpperCase() + word.slice(1) + " Example", address: word + "@quillmoor.example.invalid" });
  const b64u = (b) => Buffer.from(b).toString("base64url");
  function idToken(p, nonce) {
    const now = Math.floor(Date.now() / 1000), h = b64u(JSON.stringify({ typ: "JWT", alg: "RS256", kid: "ms-1" }));
    const c = b64u(JSON.stringify(Object.assign({ aud: MS_CLIENT, iss: ISSUER, iat: now, nbf: now, exp: now + 3600, oid: p.oid, sub: p.sub, tid: TENANT, uti: crypto.randomBytes(16).toString("base64url"), ver: "2.0",
      name: p.name, preferred_username: p.address, email: p.address, xms_edov: true }, nonce ? { nonce } : {})));
    return h + "." + c + "." + b64u(crypto.sign("sha256", Buffer.from(h + "." + c), privateKey));
  }
  /* Every real server says when it answered; a removal waits for the service's clock (wire.serviceTime). */
  const dated = (r) => Object.assign({ date: new Date(Date.now()).toUTCString() }, Object.fromEntries(r.headers));
  const json = (status, doc) => ({ status, headers: { "content-type": "application/json" }, body: Buffer.from(JSON.stringify(doc)) });
  function tokens(form) {
    const f = new URLSearchParams(form), got = f.get("grant_type") === "refresh_token" ? refreshes.get(f.get("refresh_token")) : codes.get(f.get("code"));
    if (!got) return json(400, { error: "invalid_grant" });
    const refresh = "refresh-" + hex(16);
    refreshes.set(refresh, { person: got.person });
    return json(200, { token_type: "Bearer", expires_in: 3600, scope: "openid profile email offline_access", access_token: "access-" + hex(8), refresh_token: refresh, id_token: idToken(got.person, got.nonce) });
  }
  /* The person at the browser the program opened: signs in, and the page lands on the program's loopback. */
  function browse(person, url) {
    const u = new URL(url), back = u.searchParams.get("redirect_uri");
    if (u.host !== "login.microsoftonline.com" || !back) { foreign.push("open " + url); return; }
    const code = "code-" + hex(16), to = new URL(back);
    codes.set(code, { person, nonce: u.searchParams.get("nonce") || "" });
    to.searchParams.set("code", code); to.searchParams.set("state", u.searchParams.get("state") || "");
    http.get(to.href, (r) => r.resume()).on("error", () => {});
  }

  /* The service. */
  const key = crypto.generateKeyPairSync("ed25519").privateKey, pub = crypto.createPublicKey(key).export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
  const db = standInD1(fs.readFileSync(path.join(ROOT, "service", "licence", "schema.sql"), "utf8"));
  const delegation = L.createTestDelegation({ key: { id: "studio-" + sha(Buffer.from(pub, "hex")).slice(0, 16), pub }, may: ["licence", "relay-grant"], from: Date.now() - DAY, until: Date.now() + 300 * DAY },
    RL.grantKit.ROOT.privateKey, RL.grantKit.ROOT.id);
  const env = { DB: db, SERVICE_KEY: key.export({ type: "pkcs8", format: "der" }).toString("hex"), DELEGATION: JSON.stringify(delegation), HASH_KEY: hex(32), PROVIDERS: JSON.stringify([{ id: "microsoft", clientId: MS_CLIENT }]),
    KEEP_KEYS: JSON.stringify({ now: 1, keys: { 1: hex(32) } }) };
  const service = Worker.serviceWith({ roots: [RL.GRANT_ROOT_PUB], clock: () => Date.now(), fetch: async (url, init) => {
    if (url === MS_JWKS) return new Response(JSON.stringify({ keys: [{ kty: "RSA", use: "sig", kid: "ms-1", x5t: "ms-1", n: jwk.n, e: jwk.e, issuer: "https://login.microsoftonline.com/{tenantid}/v2.0" }] }),
      { status: 200, headers: { "content-type": "application/json", "cache-control": "public, max-age=86400" } });
    if (String(url).startsWith(RELAY_BASE)) { if (down.relay) throw new Error("the relay does not answer"); return relay.relayFetch(String(url), init); }
    foreign.push("service " + url);
    throw new Error("no stand-in answers " + url);
  } });
  const mac = (...lines) => crypto.createHmac("sha256", Buffer.from(env.HASH_KEY, "hex")).update(lines.join(NL)).digest("hex");
  const handleOf = (word) => mac("etiuda-licence-person", ISSUER, personOf(word).sub);
  const licence = Number(db.raw.prepare("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until, lead_seats, owner) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run(hex(32), "unused", "Quillmoor Works", opts.seats, "2027-11-02", Date.now() + 365 * DAY, 9, handleOf(opts.owner)).lastInsertRowid);
  db.raw.prepare("INSERT INTO admits (licence, provider, org) VALUES (?, ?, ?)").run(licence, "microsoft", mac("etiuda-licence-org", "microsoft", TENANT));
  for (const word of opts.leaders) {
    db.raw.prepare("INSERT INTO admits (licence, provider, org) VALUES (?, ?, ?)").run(licence, "microsoft", "person:" + handleOf(word));
    db.raw.prepare("INSERT INTO lead_names (licence, person, named_by, at) VALUES (?, ?, ?, ?)").run(licence, handleOf(word), handleOf(opts.owner), Date.now());
  }
  const signin = path.join(lab, "signin-lab.json");
  fs.writeFileSync(signin, JSON.stringify({ service: LICENCE_BASE, clientIds: { microsoft: MS_CLIENT }, root: RL.GRANT_ROOT_PUB }));

  /* The network between them. `p.offline` is one program with no network; `w.down` a server that answers nobody, `w.down.answer` the
     requests to the licence service that are done and whose answer is lost. */
  let flying = 0, touched = 0, ip = 0;
  async function net(p, m) {
    const line = [p.name, m.method, m.url.replace(/^https:\/\/etiuda\.dev/, ""), 0];
    log.push(line);
    const answer = await reach(p, m);
    line[3] = answer.status >= 400 ? answer.status + " " + Buffer.from(answer.body || "").toString("utf8").slice(0, 60) : answer.status;
    return answer;
  }
  async function reach(p, m) {
    if (p.offline) throw new Error("net::ERR_INTERNET_DISCONNECTED");
    const init = { method: m.method, headers: m.headers, body: m.body || undefined };
    if (m.url.startsWith(LICENCE_BASE)) {
      if (down.service) throw new Error("the service does not answer");
      const r = await service.fetch(new Request(m.url, Object.assign({}, init, { headers: Object.assign({}, m.headers, { "cf-connecting-ip": "198.51.100." + ((ip = ip + 1) % 250) + "-" + ip }) })), env);
      if (down.answer && down.answer.test(m.url)) throw new Error("the service's answer is lost");
      return { status: r.status, headers: dated(r), body: Buffer.from(await r.arrayBuffer()) };
    }
    if (m.url.startsWith(RELAY_BASE)) {
      if (down.relay) throw new Error("the relay does not answer");
      const r = await relay.relayFetch(m.url, init);
      return { status: r.status, headers: dated(r), body: Buffer.from(await r.arrayBuffer()) };
    }
    if (m.url === MS_TOKEN) return tokens(Buffer.from(m.body || "").toString("utf8"));
    if (m.url.startsWith("https://graph.microsoft.com/")) return json(404, {});
    foreign.push(p.name + " " + m.method + " " + m.url);
    throw new Error("nothing answers there");
  }
  async function connect(p, m) {
    const tell = (what, data) => { touched++; p.post({ is: "socket", id: m.id, what, data }); };
    let ws = null;
    try {
      if (!p.offline && !down.relay && m.url.startsWith(RELAY_BASE.replace("https:", "wss:"))) {
        const r = await relay.relayFetch(m.url.replace(/^wss:/, "https:"), { method: "GET", headers: Object.assign({ upgrade: "websocket" }, m.headers) });
        const id = r.status === 200 ? r.headers.get("x-stand-in-socket") : null;
        if (id) for (const n of relay.R.stores.keys()) ws = ws || relay.R.socket(n, id);
      }
    } catch { ws = null; }
    if (!ws || p.gone) { tell("close"); return; }
    const send = ws.send, close = ws.close;
    ws.send = (d) => { send.call(ws, d); setImmediate(() => tell("message", String(d))); };
    ws.close = (c, why) => { close.call(ws, c, why); p.sockets.delete(m.id); setImmediate(() => tell("close")); };
    p.sockets.set(m.id, ws);
    tell("open");
  }

  /* The loopback a desk's page asks its shell by, one path a desk. */
  const pages = new Map();
  const bridge = http.createServer((req, res) => {
    const parts = [], head = { "access-control-allow-origin": "*", "content-type": "application/json" };
    req.on("data", (d) => parts.push(d));
    req.on("end", async () => {
      const p = pages.get(req.url);
      let r = { error: "the shell is not running" };
      if (p) { try { const q = JSON.parse(Buffer.concat(parts).toString("utf8")); r = { value: await p.call("ipc", q.kind, q.ch, q.args) }; } catch (e) { r = { error: String(e && e.message || e) }; } }
      res.writeHead(200, head); res.end(JSON.stringify(r));
    });
  });
  let browser = null;
  const chrome = async () => {
    if (browser) return browser;
    await new Promise((r) => bridge.listen(0, "127.0.0.1", r));
    const { default: puppeteer } = await import("puppeteer-core");
    browser = await puppeteer.launch({ executablePath: chromeAt(), headless: true, args: ["--no-first-run", "--disable-gpu", "--no-sandbox", "--disable-web-security", "--allow-file-access-from-files",
      "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"] });
    return browser;
  };
  const pageAt = () => {
    const own = path.join(DESK, "engine", "etiuda.html"), edits = (opts.faults || {}).page;
    if (!edits) return pathToFileURL(own).href;
    const at2 = path.join(lab, "engine", "etiuda.html");
    fs.mkdirSync(path.dirname(at2), { recursive: true });
    fs.writeFileSync(at2, faulted(fs.readFileSync(own, "utf8"), edits));
    return pathToFileURL(at2).href;
  };
  const preload = fs.readFileSync(path.join(DESK, "shell", "preload.js"), "utf8");

  class Program {
    constructor(kind, word, tag) { this.kind = kind; this.person = personOf(word); this.name = kind + ":" + word + (tag ? ":" + tag : ""); this.dir = path.join(lab, this.name.replace(/:/g, "-")); this.offline = false; this.gone = true; this.said = []; this.faults = []; this.sockets = new Map(); this.page = null; }
    post(m) { if (this.child && this.child.connected) this.child.send(m); }
    call(verb, ...args) {
      if (this.gone) return Promise.reject(new Error(this.name + " is not running"));
      const id = ++this.seq;
      return new Promise((resolve, reject) => { this.waits.set(id, { resolve, reject }); this.post({ is: "verb", id, verb, args }); });
    }
    /** A channel asked as the program's own page asks it. */
    ask(ch, ...args) { return this.call("ipc", "invoke", ch, args); }
    async start() {
      const home = path.join(this.dir, "home"), ud = path.join(this.dir, "ud");
      fs.mkdirSync(path.join(home, "temp"), { recursive: true }); fs.mkdirSync(ud, { recursive: true });
      const clean = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(ETIUDA|STUDIO|NODE_OPTIONS)/i.test(k)));
      Object.assign(clean, { USERPROFILE: home, HOME: home, APPDATA: path.join(home, "appdata"), LOCALAPPDATA: path.join(home, "local"), TEMP: path.join(home, "temp"), TMP: path.join(home, "temp"), XDG_CURRENT_DESKTOP: "GNOME", XDG_CONFIG_HOME: path.join(home, "config"),
        ETIUDA_SIGNIN_LAB: signin });
      if (this.kind === "studio") Object.assign(clean, { STUDIO_NO_PROXY_SERVER: "off", STUDIO_PROJECTS: path.join(this.dir, "catalogs"), STUDIO_VENDOR_KEY: RL.GRANT_ROOT_PUB, STUDIO_RELAY_ROOT: RL.GRANT_ROOT_PUB });
      this.waits = new Map(); this.rests = []; this.seq = 0; this.gone = false;
      const child = this.child = fork(SELF, ["--moving-program", JSON.stringify({ kind: this.kind, ud, home, off, version: "9.9.9", engine: DESK, edit: (opts.faults || {})[this.kind] })], { env: clean, stdio: ["ignore", "pipe", "pipe", "ipc"], serialization: "advanced", execArgv: ["--no-warnings"] });
      programs.add(this);
      for (const s of [child.stdout, child.stderr]) s.on("data", (d) => { for (const l of String(d).split(/\r?\n/)) if (l.trim()) this.said.push(l.trim()); });
      let ready, failed;
      const up = new Promise((a, b) => { ready = a; failed = b; });
      child.on("exit", () => { this.gone = true; for (const w of this.waits.values()) w.reject(new Error(this.name + " stopped")); this.waits.clear(); for (const ws of this.sockets.values()) { try { ws.close(1001, ""); } catch { /* gone */ } } failed(new Error(this.name + " stopped before it was ready: " + this.said.concat(this.faults).slice(-6).join(" / "))); });
      child.on("message", (m) => {
        if (m.is === "rested") { for (const r of this.rests.splice(0)) r(); return; }
        touched++;
        if (m.is === "ready") ready();
        else if (m.is === "fault") { this.faults.push(m.said); if (m.fatal) { failed(new Error(m.said)); child.kill(); } }
        else if (m.is === "did") { const w = this.waits.get(m.id); this.waits.delete(m.id); if (w) { if (m.error) w.reject(new Error(m.error)); else w.resolve(m.value); } }
        else if (m.is === "clock-taken") { if (this.clockTaken) this.clockTaken(); }
        else if (m.is === "net") { flying++; net(this, m).then((r) => this.post(Object.assign({ is: "answer", id: m.id }, r)), (e) => this.post({ is: "answer", id: m.id, error: String(e && e.message || e) })).finally(() => { flying--; touched++; }); }
        else if (m.is === "socket") connect(this, m);
        else if (m.is === "socket-close") { const ws = this.sockets.get(m.id); if (ws) { try { ws.close(1000, ""); } catch { /* gone */ } } }
        else if (m.is === "open") browse(this.person, m.url);
        else if (m.is === "sent") { if (this.page) this.page.evaluate((ch, a) => window.__told && window.__told(ch, a), m.ch, m.args === undefined ? [] : JSON.parse(JSON.stringify(m.args))).catch(() => {}); }
        else if (m.is === "reload") { if (this.page) this.page.reload().catch(() => {}); }
      });
      await up;
      if (this.kind === "desk") await this.show();
      else { await this.call("window", "ready-to-show"); await this.call("contents", "did-finish-load"); }
      await settle();
      return this;
    }
    /* The desk's window: the pinned page over the pinned bridge. */
    async show() {
      const b = await chrome(), path0 = "/" + hex(12);
      pages.set(path0, this); this.path0 = path0;
      this.context = await b.createBrowserContext();
      const page = await this.context.newPage();
      await page.setViewport({ width: 1280, height: 900 });
      await page.setBypassCSP(true);
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      page.on("pageerror", (e) => this.faults.push("page: " + (e && e.stack || e)));
      page.on("domcontentloaded", () => { this.call("contents", "dom-ready").catch(() => {}); });
      page.on("load", () => { this.call("contents", "did-finish-load").catch(() => {}); });
      await page.exposeFunction("__offNow", () => off);
      await page.evaluateOnNewDocument("(() => { const s = { off: " + off + " }; window.__shift = s; (" + clockShim + ")(window, () => s.off); window.__offNow().then((v) => { if (v !== s.off) { s.off = v; window.__clock.moved(); } });"
        + " const at = " + JSON.stringify("http://127.0.0.1:" + bridge.address().port + path0) + "; const electron = (" + pageElectron + ")(at); const process = { argv: [] };"
        + " ((require) => {" + preload + NL + "})((n) => { if (n === 'electron') return electron; throw new Error('no ' + n); }); })();");
      this.page = page;
      await page.goto(pageAt(), { waitUntil: "load", timeout: 60000 });
      await this.call("window", "ready-to-show");
    }
    /** Closed as a person closes it, or `cut` as the power going: only what was written stays. */
    async stop(cut) {
      if (this.gone) return this;
      this.watching = false;
      if (this.page) { pages.delete(this.path0); const c = this.context; this.page = null; await c.close().catch(() => {}); }
      if (!cut) await Promise.race([this.call("quit"), sleep(15000)]).catch(() => {});
      this.gone = true; programs.delete(this);
      const ended = new Promise((r) => this.child.once("exit", r));
      if (this.child.exitCode === null) { this.child.kill(); await ended; }
      return this;
    }
  }

  /* Until every program is at rest and none has said anything while the others were asked. */
  async function settle(ms) {
    const end = REAL.now() + (ms || 20000);
    while (REAL.now() < end) {
      const from = touched;
      await Promise.all([...programs].filter((p) => !p.gone).map((p) => Promise.race([new Promise((r) => { p.rests.push(r); p.post({ is: "rest" }); }), sleep(Math.max(1, end - REAL.now()))])));
      if (!flying && touched === from) return true;
      await sleep(10);
    }
    return false;
  }
  async function pass(ms) {
    if (!(await settle())) log.push(["", "not at rest", "", 0]);
    off += ms;
    const n = REAL.now();
    await Promise.all([...programs].map((p) => Promise.race([new Promise((r) => { p.clockTaken = r; p.post({ is: "clock", off, n }); }), sleep(3000)])
      .then(() => p.page && p.page.evaluate((v) => { if (window.__shift) { window.__shift.off = v; window.__clock.moved(); } }, off).catch(() => {}))));
    for (const name of [...relay.R.alarms.keys()]) await relay.R.ring(name);
    if (Math.floor((Date.now() - ms) / DAY) !== Math.floor(Date.now() / DAY)) await service.scheduled({}, env);
    await settle();
  }
  /** Lets time pass, `step` ms at a time and `within` in all, until `fn` holds: {ok, took} with the ms that passed, or a fault's words. */
  async function until(fn, o2) {
    const step = (o2 && o2.step) || 5 * MINUTE, within = (o2 && o2.within) || 3 * HOUR, from = off;
    let err = "";
    for (;;) {
      await settle();
      for (let i = 0; i < 3; i++) { try { if (await fn()) return { ok: true, took: off - from }; } catch (e) { err = String(e && e.message || e); } await sleep(60); }
      if (off - from >= within) return Object.assign({ ok: false, took: off - from }, err ? { err } : {});
      await pass(step);
    }
  }
  const w = { lab, env, db, relay, licence, foreign, log, down, programs, personOf, handleOf, settle, pass, until, clock: () => Date.now(), Program,
    async done() { for (const p of [...programs]) await p.stop(true).catch(() => {}); if (browser) await browser.close().catch(() => {}); bridge.close(); } };
  Object.assign(w, people(w));
  return w;
}

/* ---- what people do, and what they would answer -------------------------------------------------------------------------------------- */

function people(w) {
  const { Program } = w, wordAt = (address) => String(address || "").split("@")[0].split(" ")[0].toLowerCase();
  const good = (r, what) => { if (!r || r.error || r.refused) throw new Error(what + ": " + JSON.stringify(r).slice(0, 400)); return r; };

  /** A leader's Studio, or an administrator's. */
  class Studio extends Program {
    constructor(word, tag) { super("studio", word, tag); this.word = word; }
    async signIn() { good(await this.ask("studio:licence-signin", "microsoft"), "the sign-in"); good(await this.ask("studio:licence-check"), "the check"); return this; }
    /** A team of this leader with one catalog of one reply, `title`, published. */
    async team(name, title) { return this.catalogOf({ id: good(await this.ask("studio:team-new", name), "the team").team.id, name, lead: this }, title); }
    async catalogOf(t, title) {
      const dir = good(await this.ask("studio:new", t.name + " replies", [{ code: "en", label: "English" }]), "the catalog").dir;
      const tag = good(await this.ask("studio:tag-add", dir, "shelf", { en: "Openers" }), "the shelf").tags[0].id;
      Object.assign(t, { dir, tag, replies: [], catalog: JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8")).id });
      await this.publishes(t, title);
      return t;
    }
    /** One more reply on the team's catalog, published to the team. */
    async publishes(t, title) {
      good(await this.ask("studio:card-add", t.dir, t.tag, title, title + ", in the words of " + t.name + "."), "the reply");
      if (!t.replies.length) good(await this.ask("studio:team-choose", t.dir, t.id), "the team chosen");
      good(await this.ask("studio:publish", t.dir, { notes: "Adds " + title + "." }), "the edition");
      t.replies.push(title);
      await w.settle();
    }
    invites(t, word) { return this.ask("studio:person-invite", t.dir, w.personOf(word).address).then((r) => good(r, "the invitation")); }
    /** The leader comes back to the window, as a person who looks at the page does. */
    async looks() { await this.call("window", "focus"); await w.settle(); }

    /* What the pages list. */
    /** The Team page of `t`: the people on it, once a computer; who is offered, asked or invited beside them. */
    async teamPage(t) {
      const d = good(await this.ask("studio:desks", t.dir), "the Team page"), l = good(await this.ask("studio:people-list", t.dir), "the people");
      const kept = d.team && Array.isArray(d.team.roster) ? d.team.roster : [];
      return { on: kept.filter((x) => x.admitted).map((x) => wordAt(x.rosterName || x.name)).sort(), waiting: kept.filter((x) => !x.admitted).map((x) => wordAt(x.name)).concat((d.requests || []).map((x) => wordAt(x.name))).sort(),
        offered: (l.people || []).map((x) => wordAt(x.address || x.name)).sort(), invited: (l.invites || []).map((x) => wordAt(x.address)), confirms: (l.confirms || []).map((x) => wordAt(x.address)), said: [d.reason, d.syncNote, d.lapse].filter(Boolean), raw: d };
    }
    /** What the Studio says it did, or could not do, for an administrator. */
    async told() { return good(await this.ask("studio:people-orders"), "the orders").due; }
    /** The Administration page: the teams by name, and each person by their word with the teams they are on, what waits and their seat. */
    async adminPage() {
      const o = good(await this.ask("studio:licence-org"), "the organisation").org, p = good(await this.ask("studio:licence-people"), "the people");
      const called = new Map(o.teams.map((t) => [t.team, t.name])), wordOf = new Map(p.people.map((x) => [x.person, wordAt(x.address)]));
      return { licence: o.licence, seats: o.counts, handles: Object.fromEntries([...wordOf].map(([k, v]) => [v, k])),
        teams: Object.fromEntries(o.teams.map((t) => [t.name, { size: t.size, waits: t.orders ? t.orders.n : 0, lead: wordOf.get(t.lead) || t.lead }])),
        people: Object.fromEntries(p.people.map((x) => [wordOf.get(x.person), { teams: (x.teams || []).map((t) => called.get(t) || t).sort(), seat: x.seat,
          waits: (x.orders || []).map((y) => y.kind + " " + (called.get(y.team) || y.team) + (y.why ? " (" + y.why + ")" : "") + (y.lapsed ? " lapsed" : "")).sort() }])) };
    }
    async act(act, t, into, words) {
      const page = await this.adminPage(), named = words.map((x) => { if (!page.handles[x]) throw new Error("the Administration page lists no " + x); return page.handles[x]; });
      const r = good(await this.ask("studio:licence-team-people", act, t.id, into ? into.id : "", named, page.licence), act);
      await w.settle();
      return Object.fromEntries((r.people || []).map((x) => [words[named.indexOf(x.person)], x.did + (x.why ? " " + x.why : "")]));
    }
    adds(t, words) { return this.act("add", t, null, words); }
    moves(t, into, words) { return this.act("move", t, into, words); }
    takesOff(t, words) { return this.act("off", t, null, words); }
    withdraws(t, words) { return this.act("withdraw", t, null, words); }
    /** The team's leader changed by an administrator to `word`. */
    async givesTeam(t, word, make) {
      const page = await this.adminPage();
      return good(await this.ask("studio:licence-org-leader", t.id, page.handles[word], page.licence, make === true), "the change of team leader");
    }
    /** The team `name` this Studio was given to lead, with a catalog of its own of one reply, published; null while it has not come. */
    async takesTeam(name, title) {
      const got = good(await this.ask("studio:teams"), "the teams").teams.find((t) => t.name === name && t.led);
      return got ? this.catalogOf({ id: got.id, name, lead: this }, title) : null;
    }
    /** A new signing key for this leader, as Account's Replace makes one: every team of theirs stands under it afterwards. */
    async replacesKey() {
      good(await this.ask("studio:keys-replace"), "the new key");
      const r = await w.until(async () => (await this.ask("studio:licence-check")).replacing.done);
      if (!r.ok) throw new Error(this.name + " did not replace its key");
    }
  }

  /** A person's desk. */
  class Desk extends Program {
    constructor(word, tag) { super("desk", word, tag); this.word = word; }
    async press(sel, words) {
      /* The one a person can press: named, and nothing over it. */
      const find = (s, t) => [...document.querySelectorAll(s)].find((b) => { if (!b.getClientRects().length || (t && b.textContent.trim() !== t)) return false; b.scrollIntoView({ block: "nearest" }); const r = b.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!x && b.contains(x); }) || null;
      const over = (s) => { const b = [...document.querySelectorAll(s)].find((x) => x.getClientRects().length); if (!b) return "not drawn"; const r = b.getBoundingClientRect(), x = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return "under " + (x ? x.tagName + "#" + x.id + ": " + ((x.closest(".bub,[role=dialog]") || x).innerText || "").replace(/\s+/g, " ").slice(0, 300) : "nothing"); };
      for (let go = 1; ; go++) {
        const h = await this.page.waitForFunction(find, { timeout: 10000 }, sel, words || "").catch(async () => { throw new Error(this.name + " shows no " + sel + " " + (words || "") + " (" + await this.page.evaluate(over, sel).catch(() => "page gone") + ")"); });
        /* Redrawn between the look and the press, which was then never made: looked for again. */
        try { await h.asElement().click(); break; } catch (e) { if (go === 4 || !/detached|not clickable/i.test(String(e && e.message))) throw e; }
      }
      await w.settle();
    }
    async signIn() {
      await this.press('[data-e-open="signin"][data-e-provider="microsoft"]');
      await this.page.waitForSelector("#signinBtn", { visible: true, timeout: 15000 });
      /* On the next computer of a person on a team the tour is drawn only once the team's catalog has come; account() skips it then. */
      const up = () => { const b = document.querySelector("#tourSkip"); return !!b && b.getClientRects().length > 0; };
      if (await this.page.$("#tourSkip") && await this.page.waitForFunction(up, { timeout: 10000 }).then(() => true, () => false)) await this.press("#tourSkip");
      await w.settle();
      return this;
    }
    /** The account's rows as they stand: on the sign-in screen where it covers the desk, else in the account's bubble, opened for it. */
    async account() {
      const up = () => this.page.evaluate(() => { const b = [...document.querySelectorAll("[data-signin-act]")].find((x) => x.getClientRects().length); return b ? (b.closest(".bub") || document.body).innerText : ""; });
      if (!(await up())) {
        /* A slow computer opens the tour after the sign-in's own look for it, and offers the sample catalog after the tour. */
        const drawn = (s) => this.page.evaluate((s) => { const b = document.querySelector(s); return !!b && b.getClientRects().length > 0; }, s);
        if (await drawn("#tourSkip")) { await this.press("#tourSkip"); await sleep(600); }
        if (await drawn("#ecNo")) await this.press("#ecNo");
        await this.press("#signinBtn"); await sleep(400);
      }
      return up();
    }
    drawnAct(act) { return this.page.evaluate((a) => [...document.querySelectorAll('[data-signin-act="' + a + '"]')].some((b) => b.getClientRects().length > 0), act); }
    /** The account's bubble, open with `act` or Join in it: one that opens late closes it, and it is then opened again. */
    async opensAct(act) {
      let said = "";
      for (let i = 0; i < 20 && !(await this.drawnAct(act)) && !(await this.drawnAct("join")); i++) {
        /* On a slow computer the desk's own offer of the team this account leads may stand first; it is put off, or it is read as the account's bubble. */
        if (act !== "own" && await this.page.evaluate(() => [...document.querySelectorAll('.bub [data-signin-act="own"]')].some((b) => b.getClientRects().length > 0))) { await this.press("button", "Not now"); await sleep(400); }
        said = await this.account(); await sleep(500);
      }
      if (!(await this.drawnAct(act)) && !(await this.drawnAct("join"))) throw new Error(this.name + " shows no " + act + "; its account says: " + said.replace(/\s+/g, " ").slice(0, 400));
    }
    /** Join, pressed on the invitation the desk shows; and the question before it, answered yes. */
    async pressesJoin() {
      await w.pass(31000); /* a desk that signed in less than thirty seconds ago asks nothing at Check now */
      const there = (act) => this.drawnAct(act), opens = (act) => this.opensAct(act);
      await opens("check");
      if (!(await there("join"))) { await this.press('[data-signin-act="check"]'); await sleep(300); } /* else it came by itself */
      await opens("join");
      await this.press('[data-signin-act="join"]'); await sleep(400);
      await this.press("button", "Confirm");
    }

    /* What the person would answer. */
    /** The catalog in use, by its id, "" where there is none. */
    answersFrom() { return this.page.evaluate(() => (typeof pack === "object" && document.getElementById("list").querySelector(".card") ? JSON.parse(lsGet("eCatalog") || "{}").id || "" : "")); }
    /** The replies the list shows, by title. */
    replies() { return this.page.evaluate(() => [...document.querySelectorAll("#list .card[data-id]")].map((c) => cardTitle(findCard(c.dataset.id))).sort()); }
    /** Every bubble's Close, pressed. */
    async closes() { for (let i = 0; i < 4; i++) { const b = await this.page.evaluateHandle(() => [...document.querySelectorAll(".bub button")].find((x) => x.getClientRects().length && !x.closest(".e-gone") && x.textContent.trim() === "Close") || null); if (!b.asElement()) return; await b.asElement().click(); await sleep(350); await w.settle(); } }
    async type(sel, text) { await this.page.waitForSelector(sel, { visible: true, timeout: 10000 }); for (let calm = 0; calm < 3;) { await sleep(60); if (await this.page.evaluate((x) => { const e = document.querySelector(x); if (document.activeElement === e) return true; e.focus(); return false; }, sel)) calm++; else calm = 0; } await this.page.keyboard.type(text); await sleep(60); }
    /** The person's own work, by the page's own acts: a reply of their own, an edit of the team's reply `of`, their quick facts. */
    async works(of) {
      const mine = this.mark = { own: "Own reply of " + this.word, edit: "Reworded by " + this.word + ".", facts: "Desk hours of " + this.word + ": nine to five." };
      await this.closes();
      await this.press("#addCardFab"); await this.type("#me_t_en", mine.own); await this.type("#me_body_en", mine.own + ", its text.");
      await this.page.evaluate(() => document.querySelector("#meCatPick .cat-chip[data-k]").click()); await this.press("#meSave"); await sleep(200); await this.press("#meCancel"); await sleep(300);
      await this.page.evaluate((t) => openCardEditor([...document.querySelectorAll("#list .card[data-id]")].map((c) => c.dataset.id).find((id) => cardTitle(findCard(id)) === t)), of);
      await this.type("#me_body_en", mine.edit + " "); await this.press("#meSave"); await sleep(200); await this.press("#meCancel"); await sleep(300);
      await this.press("#factsBtn"); await this.press("#factsEditBtn"); await this.type("#factsEdit", mine.facts + " "); await this.press("#factsSaveBtn"); await this.page.keyboard.press("Escape"); await sleep(200);
      await w.settle();
    }
    /** A conversation begun, and a new reply being typed and not saved; `ends` saves the one and closes the other. */
    async begins() { await this.type("#pax", "Rowan Bench"); await this.press("#addCardFab"); await this.type("#me_t_en", "Half typed"); await w.settle(); }
    async ends() { await this.press("#meCancel"); await sleep(300); for (const b of ["#ucDiscard", "#edDiscard"]) if (await this.page.$(b)) await this.press(b); await this.press("#paxClear"); await sleep(300); await w.settle(); }
    /** What stands of it: each part true where the person finds it as they left it. */
    mine() {
      return this.page.evaluate((m) => { const at = (t) => [...document.querySelectorAll("#list .card[data-id]")].map((c) => findCard(c.dataset.id)).find(t), up = document.getElementById("me_t_en");
        return { own: !!at((c) => cardTitle(c) === m.own), edit: !!at((c) => cardText(c, "body", "en").includes(m.edit)), facts: (document.getElementById("facts") || {}).textContent.includes(m.facts),
          talk: document.getElementById("pax").value === "Rowan Bench", typing: !!up && up.value === "Half typed" }; }, this.mark);
    }
    /** The Library's catalogs, as its rows say them. */
    async library() {
      await this.page.evaluate(() => window.openManage()); await this.page.waitForSelector('#screenHost .sx-sec[data-lm="data"]', { timeout: 10000 });
      await this.page.evaluate(() => document.querySelector('#screenHost .sx-sec[data-lm="data"]').click()); await sleep(600); await w.settle();
      const rows = await this.page.evaluate(() => [...document.querySelectorAll("#mgCatList .ec-row")].map((r) => ({ panel: r.closest(".ec-pn").getAttribute("data-ec-panel"), text: r.innerText.replace(/\s+/g, " ").trim(), use: !!r.querySelector(".ec-inuse"),
        kept: (r.querySelector("[data-ec-kept-load]") || { dataset: {} }).dataset.ecKeptLoad || "", file: (r.querySelector("[data-ec-load]") || { dataset: {} }).dataset.ecLoad || "" })));
      return rows;
    }
    async leavesLibrary() { for (let i = 0; i < 3 && await this.page.evaluate(() => screenOn); i++) { await this.page.keyboard.press("Escape"); await sleep(400); } await w.settle(); }
    /** A catalog of the Library loaded, the row whose words hold `text`, and the question answered yes. */
    async loads(text) {
      const row = (await this.library()).find((x) => x.text.includes(text) && !x.use);
      if (!row) throw new Error(this.name + "'s Library offers no " + text);
      await this.press(row.kept ? '[data-ec-kept-load="' + row.kept + '"]' : '[data-ec-load="' + row.file + '"]'); await sleep(500);
      if (await this.page.evaluate(() => { const b = document.querySelector("#ecYes"); return !!b && b.getClientRects().length > 0; })) await this.press("#ecYes");
      await sleep(500); await w.settle(); await this.leavesLibrary();
    }
    /** From now on, every catalog the desk answers from, in order, "" for a moment with none; read ten times a second in the page. */
    async watches() { this.had = []; if (!this.watching) { this.watching = true; await this.page.exposeFunction("__had", (v) => { if (this.had[this.had.length - 1] !== v) this.had.push(v); }); } await this.page.evaluate(() => { clearInterval(window.__hadBy); window.__hadBy = setInterval(() => window.__had(!document.querySelector("#list .card[data-id]") ? "" : JSON.parse(lsGet("eCatalog") || "{}").id || ""), 100); }); }
    /** Everything the desk says of itself at the moment: the bubbles, the catalog's name, the status text. */
    says() { return this.page.evaluate(() => ({ bubbles: [...document.querySelectorAll(".bub")].filter((b) => b.getClientRects().length && !b.classList.contains("e-gone")).map((b) => b.innerText.replace(/\s+/g, " ").trim()),
      catalog: (document.getElementById("catNow") || {}).innerText || "", empty: (document.querySelector("#list .empty") || {}).innerText || "" })); }
    shot(name) { return this.page.screenshot({ path: name }); }
  }
  const started = async (p) => { await p.start(); await p.signIn(); return p; };
  return { Studio, Desk, studio: (word, tag) => started(new Studio(word, tag)), desk: (word, tag) => started(new Desk(word, tag)),
    /** The leader's invitation and the person's own Join, until the desk answers from the team's catalog. */
    async joins(desk, t) {
      await t.lead.invites(t, desk.word);
      await desk.pressesJoin();
      const r = await w.until(async () => (await desk.answersFrom()) === t.catalog);
      if (!r.ok) throw new Error(desk.name + " did not come to " + t.name + ": " + JSON.stringify(await desk.says()));
      return r;
    } };
}
