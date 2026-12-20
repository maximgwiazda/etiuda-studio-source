/* NEW CATALOG IS ONE MECHANIC (board 1019 (12)): node tests/new-catalog-one.mjs [--keep].
 *
 * By decision: two identical New catalog buttons sat side by side by the search
 * bar and opened a New catalog window, while the band's "+", also New catalog, opened a tab "New catalog rev 0" with no
 * window: one mechanic, felt as two. One New catalog button sits by the search bar; it and "+" open the
 * same New catalog page in a new tab, holding what the window held; nothing is written until a name is given.
 *
 * The page runs on tests/page-stand-in.mjs over the real verbs of src/studio.mjs on a scratch root, as tests/plus-tab.mjs
 * does; a press is the act the markup carries, called.
 *
 *   nco1  the Library's row carries no New catalog press (the band's "+" is the one; previously it sat beside Search catalogs), and its own bar none
 *   nco2  New catalog opens a tab named New catalog, in front, with no cover and nothing on disk
 *   nco3  "+" opens the same tab, and the two never make two: pressed one after the other there is one such tab
 *   nco4  the page offers what the window offered: the heading, the lede, the name, the declared languages with the pin's
 *         set, adding and removing one, and its press; a language added keeps the name typed
 *   nco5  an empty name writes nothing and the page stays
 *   nco6  the tab closed before a name leaves nothing on disk, no tab and no project, and the tab before it in front
 *   nco7  a name given makes the project the window made, and the tab becomes that catalog's tab where it stood
 *   nco8  the old window is not reachable: no act raises it and no painter draws it
 *   nco9  Enter in the name presses the page's New catalog, and Enter in the language field adds the language
 *   nco10 RETIRED with the places' overlay and its empty place (the canvas's New catalog card is its way in now), kept as it read:
 *        "the places' empty place opens the same New catalog tab, the places taken down, and makes nothing itself"
 *
 * nco1 to nco9 run on tests/page-stand-in.mjs. The page as a page of rows (nc10 and after) runs in headless Chrome: ui/index.html with
 * window.STUDIO the real shell/preload.js, every call answered by the real handler of shell/main.js under a stand-in of Electron,
 * whose thread runs the verbs of src/studio.mjs on a scratch catalogs folder. NEW_CATALOG_SHOTS=<folder> also writes the shots.
 *
 *   nc10  the page is one Settings card of four rows (Name, Folder, Languages, Starts), the columns starting alike in every row, the
 *         name at most 520 px, the cursor in it, the folder a text, the languages pills, the three starts, the buttons under the
 *         card at its right edge, the main one disabled while the name is blank
 *   nc11  the folder shown is the folder Create makes, for awkward names; no name shows the catalogs folder; a folder that exists
 *         refuses an empty catalog and one from a file as before, the refusal under the card left of the buttons
 *   nc12  a linked copy's Folder line shows the next free number, and it is the folder made
 *   nc13  an answer that arrives late for an earlier name never replaces a newer one
 *   nc14  each start's button, what it calls and leaves behind: Empty, From a file (cancelled; the import failing), Linked copy
 *   nc15  the picked original moved away before the press: refused, nothing made
 *   nc16  Linked copy disabled with no catalog to copy (and where all hold a copy); the picker's held and last opened
 *   nc17  changing the start keeps the name and the languages set by hand; a copy's languages are the original's
 *   nc18  a double press makes one catalog
 *   nc19  the keyboard order, the switch by Enter and Space, Enter in the name
 *   nc20  the Polish word for word, and every string the page asks for has its twin
 *   nc21  a narrow window, and a long path wraps
 *   nc22  Make a linked copy in a catalog, naming none, is as it was
 *   nc23  a copy that came to stand before the press is shown, never made over
 *   nc24  a repaint of the page keeps the hand on the control in use, the name's caret included
 *
 * WHAT IT CANNOT SEE, said rather than implied: the real window's focus ring and the look of the page, which are checked by eye in the shots.
 *
 * PROVED BY MAKING IT FAIL: NEW_CATALOG_ONE_APP=<a copy of ui/app.js> reads that copy instead; the report of the build
 * that added this file names the copies planted and what each reddened.
 *
 * Node only, no window, no Electron. Exit 0 when every check holds, 1 when any fails.
 */
import "./reg-stand-on.mjs";
import fs from "node:fs";
import path from "node:path";
import Module, { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";
import * as S from "../src/studio.mjs";
import { DRAFT_FILE } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { uiCode } from "./ui-code.mjs";
import { seatEnv } from "./seated.mjs";
import { dropEntry } from "./cache-drop.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "new-catalog-one");
const EXPECTED = 49;
const SOURCE_AT = process.env.NEW_CATALOG_ONE_APP ? path.resolve(process.env.NEW_CATALOG_ONE_APP) : path.join(ROOT, "ui", "app.js");
const source = fs.readFileSync(SOURCE_AT, "utf8");

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const el = (attrs) => ({ getAttribute: (k) => (attrs[k] == null ? null : attrs[k]) });
const read = (dir, f) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch { return null; } };
const folders = (root) => fs.readdirSync(root).sort().join("|");
const text = (h) => String(h || "").replace(/<[^>]*>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const count = (h, re) => (String(h || "").match(re) || []).length;

/* The band as painted: every tab's class, act, folder or screen, whether it is in front, and its words. */
function band(html) {
  const out = [];
  const re = /<span class="(tab[^"]*)"([^>]*)>([\s\S]*?)(?=<span class="tab|<\/div>|$)/g;
  for (let m; (m = re.exec(html));) {
    const a = (s, k) => (new RegExp(" " + k + '="([^"]*)"').exec(s) || [])[1] || null;
    out.push({ cls: m[1], act: a(m[2], "data-act"), dir: a(m[2], "data-dir"), v: a(m[2], "data-v"),
      title: a(m[2], "title"), on: a(m[2], "aria-current") === "page", said: text(m[3]) });
  }
  return out;
}

function pageOver(root) {
  const calls = [];
  const api = {
    newProject: (n, l, o) => { calls.push("newProject"); return wire(S.newProject(root, n, l, o)); },
    open: (d) => { calls.push("open"); return wire(S.openProject(d)); },
    projects: () => wire(S.listProjects(root)),
    proposals: (d) => wire(S.listProposals(d)),
    saveCard: (d, i, p) => wire(S.saveCard(d, i, p)),
    cardHistory: (d, i) => wire(S.cardHistory(d, i)),
    discardUntouched: (d) => { calls.push("discardUntouched"); return wire(S.discardUntouched(d)); },
  };
  const home = loadPage({ api, uiLang: "en", source });
  const P = home.page;
  P.S.host = { tour: { offered: true }, langs: S.builtLangs() };
  const tabs = () => { P.paint(); return band(home.node("#tabs").innerHTML); };
  const plus = () => tabs().find((t) => /\badd\b/.test(t.cls)) || {};
  const newTabs = () => tabs().filter((t) => t.v === "new");
  async function press(act, attrs) {
    if (!act || !P.ACTS[act]) return false;
    try { await P.ACTS[act](el(Object.assign({ "data-act": act }, attrs || {}))); } catch (e) { P.__threw = e; return false; }
    await sleep(30);
    return true;
  }
  return { P, home, calls, tabs, plus, newTabs, press };
}

/* ---- THE PAGE IN HEADLESS CHROME, OVER THE SHELL'S OWN HANDLERS --------------------------------------------------------------
 * ui/index.html in headless Chrome; window.STUDIO is the real shell/preload.js, whose every call is answered by the real handler of
 * shell/main.js loaded under a stand-in of Electron, whose thread runs the verbs of src/studio.mjs on a scratch catalogs folder. A
 * leg's `delay` holds one answer back, `override` replaces one. Nothing here opens a window, a dialog or a profile of this computer's. */
const require = createRequire(import.meta.url);
const MAIN = path.join(ROOT, "shell", "main.js"), PRELOAD = path.join(ROOT, "shell", "preload.js");
const UI = path.join(ROOT, "ui", "index.html");
const CHROME = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
const SHOTS = process.env.NEW_CATALOG_SHOTS ? path.resolve(process.env.NEW_CATALOG_SHOTS) : "";

let SHELL = null;
async function shellWorld() {
  if (SHELL) return SHELL;
  const ud = path.join(SCRATCH, "shell-ud");
  fs.mkdirSync(ud, { recursive: true });
  const got = { handlers: {}, windows: [], ud };
  const bag = (into) => (t, fn) => { (into[t] = into[t] || []).push(fn); };
  class Win {
    constructor(opts) {
      this.opts = opts || {}; this.wcOn = {}; this.winOn = {};
      this.webContents = { id: 1, on: bag(this.wcOn), once: bag(this.wcOn), send() {}, setWindowOpenHandler() {},
        getURL: () => pathToFileURL(UI).href, reload() {}, forcefullyCrashRenderer() {}, getZoomLevel: () => 0, setZoomLevel() {} };
      got.windows.push(this);
    }
    on(t, fn) { bag(this.winOn)(t, fn); } once(t, fn) { bag(this.winOn)(t, fn); }
    isDestroyed() { return false; } isMaximized() { return false; } close() {} loadFile() {} show() {} showInactive() {} setMinimumSize() {}
  }
  const display = { bounds: { x: 0, y: 0, width: 1920, height: 1080 }, workAreaSize: { width: 1920, height: 1032 } };
  const electron = {
    app: { commandLine: { appendSwitch() {}, hasSwitch: () => false, removeSwitch() {} }, getPath: () => ud, getVersion: () => "0.0.0",
      getLocale: () => "en-GB", requestSingleInstanceLock: () => true, whenReady: () => Promise.resolve(), on() {}, quit() {}, exit() {} },
    BrowserWindow: Object.assign(Win, { fromWebContents: () => got.windows[0] || null, getAllWindows: () => got.windows }),
    Menu: { setApplicationMenu() {}, buildFromTemplate: () => ({ popup() {} }) },
    dialog: { showMessageBox: () => Promise.resolve({ response: 0 }), showOpenDialog: () => Promise.resolve({ canceled: true, filePaths: [] }),
      showSaveDialog: () => Promise.resolve({ canceled: true, filePath: "" }) },
    nativeTheme: { themeSource: "system", shouldUseDarkColors: false }, clipboard: { writeText() {} },
    safeStorage: { isEncryptionAvailable: () => false, encryptString: (s) => Buffer.from(String(s)), decryptString: () => "" },
    screen: { getAllDisplays: () => [display], getPrimaryDisplay: () => display, on() {}, removeListener() {} },
    session: { defaultSession: { setPermissionRequestHandler() {}, setPermissionCheckHandler() {}, setDevicePermissionHandler() {},
      setSpellCheckerLanguages() {}, setSpellCheckerDictionaryDownloadURL() {}, setSpellCheckerEnabled() {} } },
    shell: { openPath: () => Promise.resolve(""), showItemInFolder() {}, trashItem: () => Promise.resolve() },
    ipcMain: { handle: (ch, fn) => { got.handlers[ch] = fn; }, on() {} },
  };
  /* The thread's verbs are src/studio.mjs's own, called as the worker calls them. */
  const thread = { call: (verb, ...a) => Promise.resolve().then(() => {
    if (typeof S[verb] !== "function") throw new Error("src/studio.mjs has no verb " + verb);
    return S[verb](...a);
  }) };
  const quiet = { on() {}, unref() {}, kill() {}, pid: 0, stdout: { on() {} }, stderr: { on() {} }, stdin: { end() {}, write() {} } };
  const cp = { execFileSync: () => "", execSync: () => "", spawnSync: () => ({ status: 0, stdout: "", stderr: "" }),
    execFile: (f, a, o, cb) => { const d = [a, o, cb].find((x) => typeof x === "function"); if (d) d(null, "", ""); return quiet; },
    spawn: () => quiet, exec: (c, o, cb) => { const d = [o, cb].find((x) => typeof x === "function"); if (d) d(null, "", ""); return quiet; }, fork: () => quiet };
  const load = Module._load;
  Module._load = function (req) {
    if (req === "electron") return electron;
    if (req === "node:child_process" || req === "child_process") return cp;
    if (/studio-thread\.cjs$/.test(req)) return thread;
    return load.apply(this, arguments);
  };
  /* A Studio that works, as a lead's does (the gate refuses a closed channel of one that does not). */
  for (const [k, v] of Object.entries(await seatEnv(ud, true, {}))) { if (v === null) delete process.env[k]; else process.env[k] = v; }
  try {
    dropEntry(MAIN);
    require(MAIN);
    for (let i = 0; i < 2500 && !got.windows.length; i++) await sleep(10);
  } finally { Module._load = load; }
  const event = { senderFrame: { parent: null, url: pathToFileURL(UI).href }, sender: got.windows[0] && got.windows[0].webContents };
  got.ask = (ch, ...a) => got.handlers[ch](event, ...a);
  /* shell/preload.js as the window loads it, its ipcRenderer answered by the handlers above. */
  let api = null;
  const pre = { contextBridge: { exposeInMainWorld: (n, o) => { api = o; } },
    ipcRenderer: { invoke: (ch, ...a) => got.ask(ch, ...a), send() {}, on() {} }, webUtils: { getPathForFile: () => "" } };
  Module._load = function (req) { if (req === "electron") return pre; return load.apply(this, arguments); };
  try { dropEntry(PRELOAD); require(PRELOAD); } finally { Module._load = load; }
  got.api = api;
  SHELL = got;
  return got;
}

let WORLDS = 0;
/** A catalogs folder with `catalogs` in it (name, opened stamp), the shell pointed at it, and a page open on it. */
async function openWorld(browser, o) {
  const opts = o || {};
  const sh = await shellWorld();
  const base = path.join(SCRATCH, "world-" + (++WORLDS));
  const root = path.join(base, "projects");
  fs.mkdirSync(root, { recursive: true });
  process.env.STUDIO_PROJECTS = root;
  fs.writeFileSync(path.join(sh.ud, "studio.json"), JSON.stringify({}));
  const made = {};
  for (const c of opts.catalogs || []) {
    const m = await S.newProject(root, c.name, c.langs || [{ code: "en" }, { code: "pl" }]);
    const pj = path.join(m.dir, "project.json"), j = JSON.parse(fs.readFileSync(pj, "utf8"));
    if (c.opened) j.opened = c.opened;
    fs.writeFileSync(pj, JSON.stringify(j));
    made[c.name] = m;
  }
  if (opts.prepare) await opts.prepare(made, root);
  const w = { root, base, made, sh, calls: [], answered: [], delay: {}, override: {}, errors: [] };
  const page = await browser.newPage();
  w.page = page;
  await page.setViewport({ width: opts.width || 1440, height: opts.height || 700 });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: opts.dark ? "dark" : "light" }]);
  page.on("pageerror", (e) => w.errors.push(String(e).slice(0, 300)));
  await page.exposeFunction("__studio", async (name, args) => {
    w.calls.push([name].concat(args));
    const hold = w.delay[name] ? w.delay[name](args) : 0;
    if (hold) await sleep(hold);
    let v;
    if (w.override[name]) v = await w.override[name](args);
    else { const f = sh.api[name]; v = typeof f === "function" ? await f(...args) : undefined; }
    if (name === "host" && v && v.tour) v = Object.assign({}, v, { tour: { offered: true, taken: true, at: 0 } }, opts.pl ? { lang: "pl" } : {});
    w.answered.push([name].concat(args));
    return v === undefined ? null : JSON.parse(JSON.stringify(v));
  });
  await page.evaluateOnNewDocument(() => {
    window.STUDIO = new Proxy({}, { get(t, k) {
      if (typeof k !== "string" || k === "then") return undefined;
      if (/^on[A-Z]/.test(k)) return () => {};
      return (...a) => window.__studio(k, a);
    } });
  });
  await page.goto("file:///" + UI.replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForFunction("!!window.STUDIO_READY", { timeout: 30000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 12000 }).catch(() => {});
  await page.evaluate(() => { document.body.classList.remove("e-launch", "e-launch-out"); });
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none !important;animation:none !important}" });
  await sleep(300);
  w.settle = (fn, ...a) => page.waitForFunction(fn, { timeout: 15000 }, ...a);
  w.open = async () => { await page.evaluate(() => document.querySelector('[data-act="new-tab"]').click()); await w.settle(() => !!document.querySelector("#main .newcat #newName")); await sleep(120); };
  /* Typing as a person does: the value set and one input event. */
  w.type = async (v) => { await page.evaluate((v) => { const e = document.querySelector("#newName"); e.focus(); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, v); await sleep(60); };
  w.click = async (sel) => { const ok = await page.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel); await sleep(250); return ok; };
  w.start = (v) => w.click('#main .newcat [data-act="new-start"][data-v="' + v + '"]');
  w.folder = () => page.evaluate(() => (document.querySelector("#newFolder") || {}).textContent || null);
  w.pills = () => page.evaluate(() => Array.from(document.querySelectorAll("#main .newcat .nc-pill")).map((p) => p.querySelector(".mono").textContent));
  w.errText = () => page.evaluate(() => (document.querySelector("#main .newcat .nc-err") || {}).textContent || "");
  w.names = () => fs.readdirSync(root).sort();
  w.close = async () => { await page.close(); };
  return w;
}
const same = (a, b) => path.normalize(String(a)).toLowerCase() === path.normalize(String(b)).toLowerCase();
const ago = (days) => new Date(Date.parse("2026-12-10T10:00:00Z") + days * 86400000).toISOString();

/** One leg run on its own: a throw is that leg failing, never the end of the run. */
async function leg(id, fn) {
  try { await fn(); } catch (e) { check(false, id + " threw: " + String((e && e.message) || e).slice(0, 300)); }
}
async function pageLegs() {
  if (!CHROME) { check(false, "nc0 a Chrome browser to drive"); return; }
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
  try {
    await pageLegsIn(browser);
    await pageLegsMore(browser);
    await pageLegsLast(browser);
    if (SHOTS) await takeShots(browser);
  } finally { await browser.close(); }
}

async function pageLegsIn(browser) {
  const TWO = [{ code: "en" }, { code: "pl" }];

  /* ---- nc10 THE ROWS ---------------------------------------------------------------------------------------------------- */
  await leg("nc10", async () => {
    const w = await openWorld(browser, { catalogs: [{ name: "Harbour lamps", opened: ago(1) }] });
    await w.open();
    const f = await w.page.evaluate(() => {
      const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
      const card = document.querySelector("#main .newcat > .sx-card"), rows = Array.from(card.children);
      const cr = card.getBoundingClientRect(), left = (e) => Math.round(e.getBoundingClientRect().left);
      const acts = document.querySelector("#main .newcat .nc-acts"), btns = Array.from(acts.querySelectorAll("button"));
      const folderRow = rows[1], name = document.querySelector("#newName");
      return {
        rows: rows.map((r) => r.getAttribute("data-row")), card: card.classList.contains("sx-card") && rows.every((r) => r.classList.contains("sx-row")),
        labels: rows.map((r) => t(r.querySelector(".t b"))), lines: rows.map((r) => t(r.querySelector(".t small"))),
        title: t(document.querySelector("#main .newcat h1")), lede: t(document.querySelector("#main .newcat .lede")),
        controlLefts: rows.map((r) => left(r.querySelector(".c"))), labelLefts: rows.map((r) => left(r.querySelector(".t"))),
        cardLeft: Math.round(cr.left), cardWidth: Math.round(cr.width), nameWidth: Math.round(name.getBoundingClientRect().width),
        focused: document.activeElement && document.activeElement.id, nameTag: name.tagName,
        folderTabbable: folderRow.querySelectorAll("input,button,select,textarea,[tabindex]").length, folderIsText: !folderRow.querySelector("input,select,textarea"),
        pills: Array.from(document.querySelectorAll("#main .newcat .nc-pill")).map((p) => t(p)),
        pillRemovals: document.querySelectorAll("#main .newcat .nc-pill button.x").length,
        addField: !!document.querySelector("#newProjLang"), addBtn: t(document.querySelector('[data-act="new-lang-add"]')),
        seg: Array.from(document.querySelectorAll("#main .newcat .seg span")).map((s) => t(s)), segOn: t(document.querySelector("#main .newcat .seg span.on")),
        under: t(document.querySelector("#main .newcat .nc-line")),
        btns: btns.map((b) => t(b)), createOff: btns[1].disabled, below: Math.round(acts.getBoundingClientRect().top) >= Math.round(cr.bottom),
        rightEdge: Math.round(btns[1].getBoundingClientRect().right) === Math.round(cr.right),
        solid: btns[1].classList.contains("solid"), cancelAct: btns[0].getAttribute("data-act"),
      };
    });
    const third = f.cardWidth / 3;
    check(f.rows.join() === "name,folder,langs,start" && f.card && f.title === "New catalog" && /^A catalog is one folder on disk/.test(f.lede)
          && f.labels.join("|") === "Name|Folder|Languages|Starts" && f.lines.join("|") === "|Made on Create, in the catalogs folder.|The first is the primary one. They can be changed later.|",
      "nc10 the page is one Settings card of four rows, Name, Folder, Languages and Starts, each with its label and small line on the left: " + JSON.stringify([f.rows, f.labels, f.lines]));
    check(new Set(f.controlLefts).size === 1 && new Set(f.labelLefts).size === 1 && f.controlLefts[0] - f.cardLeft > third * 0.85 && f.controlLefts[0] - f.cardLeft < third * 1.25
          && f.nameWidth <= 520 && f.nameWidth > 300,
      "nc10a both columns start at the same place in every row, the control column about a third in, and the name field at most 520 px wide: " + JSON.stringify({ l: f.labelLefts, c: f.controlLefts, card: [f.cardLeft, f.cardWidth], name: f.nameWidth }));
    check(f.focused === "newName" && f.nameTag === "INPUT" && f.folderTabbable === 0 && f.folderIsText,
      "nc10b the cursor is in the name field on opening, and the folder is text, not a control: " + JSON.stringify([f.focused, f.folderTabbable]));
    check(f.pills.join("|") === "EN Primary|PL" && f.pillRemovals === 2 && f.addField && /Add a language/.test(f.addBtn)
          && f.seg.join("|") === "Empty|From a file|Linked copy" && f.segOn === "Empty" && f.under === "No replies yet.",
      "nc10c the languages are pills, the first marked Primary, each removable while more than one is left, with Add a language and its code field; the three starts, Empty on, its line under them: " + JSON.stringify([f.pills, f.pillRemovals, f.seg, f.segOn, f.under]));
    check(f.btns.join("|") === "Cancel|Create" && f.createOff === true && f.below && f.rightEdge && f.solid && f.cancelAct === "close-screen",
      "nc10d Cancel and Create stand under the card at its right edge, Create disabled while the name is blank: " + JSON.stringify([f.btns, f.createOff, f.below, f.rightEdge]));
    await w.type("x");
    const on = await w.page.evaluate(() => !document.querySelector("#main .newcat .nc-acts .btn.solid").disabled);
    await w.type("   ");
    const off = await w.page.evaluate(() => document.querySelector("#main .newcat .nc-acts .btn.solid").disabled);
    check(on && off && w.errors.length === 0, "nc10e the main button is enabled by a name and disabled again by blanks: " + JSON.stringify([on, off, w.errors]));
    await w.close();
  });

  /* ---- nc11 THE FOLDER IS THE FOLDER MADE ------------------------------------------------------------------------------- */
  await leg("nc11", async () => {
    const w = await openWorld(browser, { catalogs: [] });
    await w.open();
    const blank = await w.folder();
    const AWKWARD = ["Summer lamps", "a/b:c*d?", "q\"<>|z", "dots...", "trail   ", "  lead", "CON", "con.txt", "Aux.", "Prn ", "x".repeat(300),
      "Ünï cödé", "name.", "..."];
    const seen = [];
    for (const name of AWKWARD) {
      const before = await w.folder();
      await w.type(name);
      await w.settle((was) => (document.querySelector("#newFolder") || {}).textContent !== was, before);
      await sleep(80);
      const shown = await w.folder();
      const was = w.names();
      await w.click('#main .newcat [data-act="do-new"]');
      await w.settle(() => !document.querySelector("#main .newcat"));
      const now = w.names(), added = now.filter((n) => was.indexOf(n) < 0);
      seen.push({ name: name.length > 20 ? name.slice(0, 8) + "..(" + name.length + ")" : name, shown: path.basename(shown), made: added.join("|"),
        ok: added.length === 1 && same(shown, path.join(w.root, added[0])) });
      await w.open();
    }
    check(same(blank, w.root) && seen.every((x) => x.ok),
      "nc11 the folder shown is exactly the folder Create makes, for names Windows refuses characters of, trailing dots and spaces, reserved names, a very long name and names of dots: "
      + JSON.stringify({ blank: path.basename(blank), seen: seen.filter((x) => !x.ok).concat(seen.slice(0, 3)) }));
    await w.type("   ");
    await sleep(150);
    check(same(await w.folder(), w.root), "nc11a with no name, or blanks, it shows the catalogs folder alone");

    /* a folder that exists: refused as today for an empty catalog and one from a file; a copy takes the next number */
    fs.mkdirSync(path.join(w.root, "Taken"));
    await w.type("Taken");
    await w.settle((r) => (document.querySelector("#newFolder") || {}).textContent.endsWith("Taken"), w.root);
    const shownEmpty = await w.folder();
    const was = w.names();
    await w.click('#main .newcat [data-act="do-new"]');
    const e1 = await w.errText();
    const geo = await w.page.evaluate(() => {
      const card = document.querySelector("#main .newcat > .sx-card").getBoundingClientRect(), err = document.querySelector("#main .newcat .nc-err"), btn = document.querySelector('#main .newcat [data-act="close-screen"]');
      if (!err) return null;
      const e = err.getBoundingClientRect(), b = btn.getBoundingClientRect();
      return { under: e.top >= card.bottom - 1, left: e.right <= b.left + 1 };
    });
    check(same(shownEmpty, path.join(w.root, "Taken")) && /already a folder/.test(e1) && w.names().join() === was.join() && geo && geo.under && geo.left,
      "nc11b a name whose folder exists is refused for an empty catalog as today, nothing made, the refusal under the card and left of the buttons: " + JSON.stringify([e1.slice(0, 60), geo]));
    await w.start("file");
    await w.click('#main .newcat [data-act="do-new"]');
    const e2 = await w.errText();
    const door = await w.page.evaluate(() => !!document.querySelector("#wizPaste"));
    check(/already a folder/.test(e2) && w.names().join() === was.join() && !door && w.calls.filter((c) => c[0] === "newProject").length === seen.length + 2,
      "nc11c and for one from a file: refused, nothing made, no import opened: " + JSON.stringify([e2.slice(0, 60), door]));
    await w.close();
  });
}

const tabOn = (page) => page.evaluate(() => ((document.querySelector("#tabs .tab.on") || {}).textContent || "").replace(/\s+/g, " ").trim());
const tabsOf = (page) => page.evaluate(() => Array.from(document.querySelectorAll("#tabs .tab")).map((t) => t.textContent.replace(/\s+/g, " ").trim()));
const jread = (dir, f) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch { return null; } };

async function pageLegsMore(browser) {
  /* ---- nc12 A LINKED COPY'S FOLDER TAKES THE NEXT FREE NUMBER, AND THE LINE SHOWS IT --------------------------------------- */
  await leg("nc12", async () => {
    const w = await openWorld(browser, { catalogs: [{ name: "Alpha", opened: ago(1) }, { name: "Bravo", opened: ago(2) }, { name: "Charlie", opened: ago(3) }] });
    fs.mkdirSync(path.join(w.root, "Taken")); fs.mkdirSync(path.join(w.root, "Taken 2"));
    await w.open();
    await w.start("copy");
    const picks = [["Alpha", "Taken"], ["Bravo", "CON"], ["Charlie", "x".repeat(300)]];
    const seen = [];
    for (const [orig, name] of picks) {
      await w.page.select("#newFrom", w.made[orig].dir);
      await sleep(150);
      const before = await w.folder();
      await w.type(name);
      await w.settle((was) => (document.querySelector("#newFolder") || {}).textContent !== was, before);
      await sleep(80);
      const shown = await w.folder(), was = w.names();
      await w.click('#main .newcat [data-act="do-new"]');
      await w.settle(() => !document.querySelector("#main .newcat"));
      const added = w.names().filter((n) => was.indexOf(n) < 0);
      seen.push({ orig, shown: path.basename(shown), made: added.map((n) => n.length > 20 ? n.slice(0, 8) + "..(" + n.length + ")" : n).join("|"),
        ok: added.length === 1 && same(shown, path.join(w.root, added[0])), linked: !!(added[0] && (jread(path.join(w.root, added[0]), "project.json") || {}).linked) });
      await w.open();
      await w.start("copy");
    }
    check(seen.every((x) => x.ok && x.linked) && seen[0].shown === "Taken 3",
      "nc12 for a linked copy the Folder line shows the next free number, as the making takes it, and the folder made is the one shown: " + JSON.stringify(seen));
    await w.close();
  });

  /* ---- nc13 AN ANSWER THAT COMES LATE FOR AN EARLIER NAME NEVER REPLACES A NEWER ONE ----------------------------------------- */
  await leg("nc13", async () => {
    const w = await openWorld(browser, { catalogs: [] });
    w.delay.newFolder = (a) => (a[0] === "slow" ? 600 : 0);
    await w.open();
    await w.type("slow");
    await sleep(40);
    await w.type("fast");
    await sleep(1000);
    const order = w.answered.filter((c) => c[0] === "newFolder").map((c) => c[1]).filter((n) => n === "slow" || n === "fast");
    check(same(await w.folder(), path.join(w.root, "fast")) && order.join() === "fast,slow",
      "nc13 the answer for \"slow\" arrives after the one for \"fast\" and does not replace it: " + JSON.stringify([path.basename(await w.folder()), order]));
    await w.close();
  });

  /* ---- nc14 EACH START: ITS BUTTON, WHAT IT CALLS, WHAT IT LEAVES ----------------------------------------------------------- */
  await leg("nc14", async () => {
    const w = await openWorld(browser, { catalogs: [{ name: "Harbour lamps", opened: ago(1) }, { name: "Quay ropes", opened: ago(2) }] });
    await w.open();
    /* Empty */
    await w.type("Alpha");
    const say0 = await w.page.evaluate(() => document.querySelector("#main .newcat .nc-acts .btn.solid").textContent.trim());
    w.calls.length = 0;
    await w.click('#main .newcat [data-act="do-new"]');
    await w.settle(() => /^Alpha/.test((document.querySelector("#tabs .tab.on") || {}).textContent || ""));
    const a = { calls: w.calls.filter((c) => /^(newProject|linkedCopy)$/.test(c[0])), dir: path.join(w.root, "Alpha"),
      tabs: await tabsOf(w.page), door: await w.page.evaluate(() => !!document.querySelector("#wizPaste")) };
    const ad = jread(a.dir, "draft.json") || {};
    check(say0 === "Create" && a.calls.length === 1 && a.calls[0][0] === "newProject" && a.calls[0][1] === "Alpha"
          && (ad.langs || []).map((l) => l.code).join() === "en,pl" && (ad.cards || []).length === 0
          && a.tabs.some((t) => /^Alpha/.test(t)) && !a.tabs.some((t) => t === "New catalog") && !a.door,
      "nc14 Empty: Create calls the making once with the name, leaves one empty catalog in the folder, and the tab is that catalog's, no import: " + JSON.stringify([say0, a.calls.map((c) => c[0]), a.tabs, a.door]));

    /* From a file, the import cancelled */
    await w.open();
    await w.type("Beta");
    await w.start("file");
    const say1 = await w.page.evaluate(() => document.querySelector("#main .newcat .nc-acts .btn.solid").textContent.trim());
    const line1 = await w.page.evaluate(() => (document.querySelector("#main .newcat .nc-line") || {}).textContent);
    w.calls.length = 0;
    await w.click('#main .newcat [data-act="do-new"]');
    await w.settle(() => !!document.querySelector("#wizPaste"));
    const b1 = { calls: w.calls.filter((c) => c[0] === "newProject").length, on: await tabOn(w.page), cards: (jread(path.join(w.root, "Beta"), "draft.json") || { cards: [1] }).cards.length };
    await w.click('[data-act="wiz-cancel"]');
    const b2 = { door: await w.page.evaluate(() => !!document.querySelector("#wizPaste")), on: await tabOn(w.page), tabs: await tabsOf(w.page),
      cards: (jread(path.join(w.root, "Beta"), "draft.json") || { cards: [1] }).cards.length, made: w.calls.filter((c) => c[0] === "newProject").length };
    check(say1 === "Create and import…" && line1 === "Create opens the import next." && b1.calls === 1 && /^Beta/.test(b1.on) && b1.cards === 0
          && !b2.door && /^Beta/.test(b2.on) && b2.cards === 0 && b2.made === 1 && !b2.tabs.some((t) => t === "New catalog"),
      "nc14a From a file: Create and import… makes the catalog and then opens the import in it; cancelled, the catalog stays, empty, and the tab is its own: " + JSON.stringify([say1, b1, b2]));

    /* From a file, the import failing */
    await w.open();
    await w.type("Gamma");
    await w.start("file");
    w.override.importPaste = () => ({ error: "the import could not be read" });
    await w.click('#main .newcat [data-act="do-new"]');
    await w.settle(() => !!document.querySelector("#wizPaste"));
    await w.page.evaluate(() => { const t = document.querySelector("#wizPaste"); t.focus(); t.value = "some replies"; t.dispatchEvent(new Event("input", { bubbles: true })); });
    await sleep(100);
    await w.click('[data-act="wiz-paste-go"]');
    const said = await w.page.evaluate(() => document.body.innerText.indexOf("the import could not be read") >= 0);
    const c = { on: await tabOn(w.page), cards: (jread(path.join(w.root, "Gamma"), "draft.json") || { cards: [1] }).cards.length, there: fs.existsSync(path.join(w.root, "Gamma")) };
    delete w.override.importPaste;
    check(said && /^Gamma/.test(c.on) && c.cards === 0 && c.there,
      "nc14b From a file, the import failing: the catalog stays, empty, and the tab is its own: " + JSON.stringify([said, c]));

    /* Linked copy */
    await w.open();
    await w.start("copy");
    const sel0 = await w.page.evaluate(() => { const s = document.querySelector("#newFrom"); return { v: s.value, opts: Array.from(s.options).map((o) => o.textContent) }; });
    await w.page.select("#newFrom", w.made["Harbour lamps"].dir);
    await sleep(150);
    const sel = await w.page.evaluate(() => { const s = document.querySelector("#newFrom"); return { v: s.value, opts: Array.from(s.options).map((o) => o.textContent) }; });
    await w.type("Delta");
    const say2 = await w.page.evaluate(() => document.querySelector("#main .newcat .nc-acts .btn.solid").textContent.trim());
    w.calls.length = 0;
    await w.click('#main .newcat [data-act="do-new"]');
    await w.settle(() => /^Delta/.test((document.querySelector("#tabs .tab.on") || {}).textContent || ""));
    const orig = w.made["Harbour lamps"], dd = path.join(w.root, "Delta");
    const dp = jread(dd, "project.json") || {}, dr = jread(dd, "draft.json") || {}, od = jread(orig.dir, "draft.json") || {};
    const lc = w.calls.filter((x) => /^(newProject|linkedCopy)$/.test(x[0]));
    check(say2 === "Create the copy" && sel0.v === path.join(w.root, "Gamma") && sel.v === orig.dir && lc.length === 1 && lc[0][0] === "linkedCopy" && lc[0][1] === orig.dir && lc[0][2] === "Delta"
          && dp.displayName === "Delta" && dp.linked && dp.linked.from === od.id && JSON.stringify(dr.langs) === JSON.stringify(od.langs) && dr.id !== od.id,
      "nc14c Linked copy (the picker opened on Gamma, the catalog last opened, and Harbour lamps picked): Create the copy calls the linked copy of the picked catalog under the name typed, and leaves it linked to the original in the folder: " + JSON.stringify([say2, lc.map((x) => x.slice(0, 3)), dp.linked && dp.linked.from === od.id]));
    check(w.errors.length === 0, "nc14d the page threw nothing in these legs: " + JSON.stringify(w.errors));
    await w.close();
  });

  /* ---- nc15 THE ORIGINAL PICKED MAY BE MOVED OR GONE BY THE PRESS ----------------------------------------------------------- */
  await leg("nc15", async () => {
    const w = await openWorld(browser, { catalogs: [{ name: "Alpha", opened: ago(3) }, { name: "Bravo", opened: ago(2) }] });
    await w.open();
    await w.start("copy");
    await w.page.select("#newFrom", w.made["Alpha"].dir);
    await sleep(120);
    await w.type("Copy of A");
    const moved = path.join(w.base, "moved-alpha");
    fs.renameSync(w.made["Alpha"].dir, moved);
    const was = w.names();
    w.calls.length = 0;
    await w.click('#main .newcat [data-act="do-new"]');
    await sleep(400);
    const shown = await w.errText();
    const lc = w.calls.filter((c) => c[0] === "linkedCopy");
    const ask = await w.sh.api.linkedCopy(w.made["Alpha"].dir, "Copy of A");
    const page = await w.page.evaluate(() => ({ up: !!document.querySelector("#main .newcat"), name: (document.querySelector("#newName") || {}).value }));
    check(lc.length === 1 && lc[0][1] === w.made["Alpha"].dir && /project\.json/.test(shown) && shown.indexOf(w.made["Alpha"].dir) >= 0 && /project\.json/.test(ask.error || "") && w.names().join() === was.join() && page.up && page.name === "Copy of A",
      "nc15 a picked catalog moved away before the press: the copy is refused in the words the shell gives for a catalog that is not there, nothing is made, the page and the name stay: " + JSON.stringify([shown.slice(0, 80), ask.error && ask.error.slice(0, 80), w.names(), page]));
    check(w.names().join() === was.join(), "nc15a and asked again nothing is made either: " + JSON.stringify(w.names()));
    await w.close();
  });

  /* ---- nc16 NO CATALOG THAT CAN BE COPIED, AND THE PICKER'S HELD AND LAST OPENED -------------------------------------------- */
  await leg("nc16", async () => {
    const w = await openWorld(browser, { catalogs: [] });
    await w.open();
    const none = await w.page.evaluate(() => { const s = Array.from(document.querySelectorAll("#main .newcat .seg span")).find((x) => x.getAttribute("data-v") === "copy");
      return { off: s.getAttribute("aria-disabled"), title: s.title, act: s.getAttribute("data-act"), tab: s.tabIndex }; });
    await w.click('#main .newcat .seg [data-v="copy"]');
    const still = await w.page.evaluate(() => document.querySelector("#main .newcat .seg span.on").textContent.trim());
    check(none.off === "true" && none.title === "There is no catalog here that can be copied." && none.act === null && none.tab === -1 && still === "Empty",
      "nc16 with no catalog in Studio, Linked copy is disabled, its hover saying why, and a press leaves Empty on: " + JSON.stringify([none, still]));
    await w.close();

    const SET = [{ name: "Alpha", opened: ago(1) }, { name: "Bravo", opened: ago(5) }, { name: "Charlie", opened: ago(3) }];
    const v = await openWorld(browser, { catalogs: SET });
    await v.open(); await v.start("copy");
    const first = await v.page.evaluate(() => { const s = document.querySelector("#newFrom"); return { v: s.value, opts: Array.from(s.options).map((o) => [o.textContent, o.disabled]) }; });
    await v.close();
    const x = await openWorld(browser, { catalogs: SET, prepare: async (made, root) => { await S.makeLinkedCopy(made["Bravo"].dir, { root }); } });
    await x.open(); await x.start("copy");
    const held = await x.page.evaluate(() => { const s = document.querySelector("#newFrom"); return { v: s.value, opts: Array.from(s.options).map((o) => [o.textContent, o.disabled]) }; });
    check(first.v === v.made["Bravo"].dir && first.opts.map((o) => o[0]).join("|") === "Alpha|Bravo|Charlie" && first.opts.every((o) => !o[1]),
      "nc16a the picker lists the catalogs by name and opens on the one last opened: " + JSON.stringify(first));
    check(held.opts.map((o) => o[0]).join("|") === "Alpha|Bravo · has a linked copy|Charlie" && held.opts.map((o) => o[1]).join() === "false,true,false",
      "nc16b a catalog that already has a linked copy stands in the picker disabled with \"has a linked copy\" beside its name, and a copy is no original: " + JSON.stringify(held.opts));
    check(held.v === x.made["Charlie"].dir,
      "nc16c where the last opened is the disabled one, the picker opens on the next that can be copied: " + JSON.stringify(held.v));
    await x.close();
    /* every original holding its copy: none can be copied */
    const y = await openWorld(browser, { catalogs: SET, prepare: async (made, root) => { for (const n of Object.keys(made)) await S.makeLinkedCopy(made[n].dir, { root }); } });
    await y.open();
    const all = await y.page.evaluate(() => { const s = Array.from(document.querySelectorAll("#main .newcat .seg span")).find((z) => z.getAttribute("data-v") === "copy"); return { off: s.getAttribute("aria-disabled"), title: s.title }; });
    check(all.off === "true" && all.title === "There is no catalog here that can be copied.",
      "nc16d where every catalog already has its copy, none can be copied and Linked copy is disabled with the same hover: " + JSON.stringify(all));
    await y.close();
  });
}

async function pageLegsLast(browser) {
  const CAT = [{ name: "Harbour lamps", opened: ago(2) }, { name: "Quay ropes", opened: ago(1) }];

  /* ---- nc17 CHANGING THE START KEEPS THE NAME AND THE LANGUAGES SET BY HAND ------------------------------------------------- */
  await leg("nc17", async () => {
    const w = await openWorld(browser, { catalogs: CAT });
    await w.open();
    await w.type("Keep me");
    await w.page.evaluate(() => { const c = document.querySelector("#newProjLang"); c.value = "uk"; });
    await w.click('[data-act="new-lang-add"]');
    await w.click('.newcat .nc-pill button.x[data-v="pl"]');
    const hand = await w.pills();
    await w.start("file");
    const file = { pills: await w.pills(), name: await w.page.evaluate(() => document.querySelector("#newName").value) };
    await w.start("copy");
    const copy = await w.page.evaluate(() => ({ pills: Array.from(document.querySelectorAll("#main .newcat .nc-pill")).map((p) => p.textContent.replace(/\s+/g, " ").trim()),
      removals: document.querySelectorAll("#main .newcat .nc-pill button.x").length, add: !!document.querySelector("#newProjLang") || !!document.querySelector('[data-act="new-lang-add"]'),
      as: (document.querySelector(".newcat .nc-as") || {}).textContent, small: !!document.querySelector('.newcat [data-row="langs"] .t small'),
      name: document.querySelector("#newName").value, orig: (document.querySelector(".newcat .nc-orig label") || {}).textContent,
      lines: Array.from(document.querySelectorAll(".newcat .nc-line")).map((p) => p.textContent),
      order: Array.from(document.querySelector(".newcat .nc-start").children).map((e) => e.className.split(" ")[0]) }));
    await w.start("empty");
    const back = { pills: await w.pills(), name: await w.page.evaluate(() => document.querySelector("#newName").value) };
    check(hand.join() === "EN,UK" && file.pills.join() === "EN,UK" && file.name === "Keep me" && back.pills.join() === "EN,UK" && back.name === "Keep me",
      "nc17 changing the start keeps the name typed and the languages set by hand, and going back to Empty brings them back: " + JSON.stringify({ hand, file, back }));
    check(copy.pills.join("|") === "EN Primary|PL" && copy.removals === 0 && !copy.add && copy.as === "as the original" && !copy.small && copy.name === "Keep me"
          && copy.orig === "Original" && copy.lines.join("|") === "A copy of a catalog already here. It can later take the original's published changes."
          && copy.order.join() === "seg,nc-orig,nc-line",
      "nc17a for a linked copy the languages are the original's as pills with no remove and no Add, then \"as the original\", the small line gone; under the switch the Original and its picker, then the explanation: " + JSON.stringify(copy));
    await w.close();
  });

  /* ---- nc18 A DOUBLE PRESS MAKES ONE CATALOG -------------------------------------------------------------------------------- */
  await leg("nc18", async () => {
    const w = await openWorld(browser, { catalogs: CAT });
    w.delay.newProject = () => 400; w.delay.linkedCopy = () => 400;
    await w.open();
    await w.type("Twice");
    const was = w.names();
    await w.page.evaluate(() => { const b = document.querySelector('#main .newcat [data-act="do-new"]'); b.click(); b.click(); });
    await w.settle(() => /^Twice/.test((document.querySelector("#tabs .tab.on") || {}).textContent || ""));
    await sleep(600);
    const one = { made: w.names().filter((n) => was.indexOf(n) < 0), calls: w.calls.filter((c) => c[0] === "newProject").length, err: await w.page.evaluate(() => /already a folder/.test(document.body.innerText)) };
    await w.open(); await w.start("copy"); await w.type("Twice copy");
    const was2 = w.names();
    await w.page.evaluate(() => { const b = document.querySelector('#main .newcat [data-act="do-new"]'); b.click(); b.click(); });
    await w.settle(() => /^Twice copy/.test((document.querySelector("#tabs .tab.on") || {}).textContent || ""));
    await sleep(600);
    const two = { made: w.names().filter((n) => was2.indexOf(n) < 0), calls: w.calls.filter((c) => c[0] === "linkedCopy").length };
    check(one.made.join() === "Twice" && one.calls === 1 && !one.err && two.made.join() === "Twice copy" && two.calls === 1,
      "nc18 a double press on the button makes one catalog, for an empty one and for a copy: " + JSON.stringify({ one, two }));
    await w.close();
  });

  /* ---- nc19 THE KEYBOARD: ORDER, THE SWITCH, ENTER IN THE NAME ---------------------------------------------------------------- */
  await leg("nc19", async () => {
    const w = await openWorld(browser, { catalogs: CAT });
    await w.open();
    await w.type("Kbd");
    const at = () => w.page.evaluate(() => { const e = document.activeElement; return e ? (e.id || [e.getAttribute("data-act"), e.getAttribute("data-v")].filter(Boolean).join(":") || e.tagName) : ""; });
    const order = [await at()];
    for (let i = 0; i < 9; i++) { await w.page.keyboard.press("Tab"); order.push(await at()); }
    await w.page.keyboard.down("Shift"); await w.page.keyboard.press("Tab"); await w.page.keyboard.up("Shift");
    const back = await at();
    /* the switch by the keyboard: Enter on From a file, the focus staying on that part */
    await w.page.focus('#main .newcat .seg [data-v="file"]');
    await w.page.keyboard.press("Enter");
    await sleep(250);
    const sw = await w.page.evaluate(() => ({ on: document.querySelector("#main .newcat .seg span.on").textContent.trim(), at: document.activeElement.getAttribute("data-v"), act: document.activeElement.getAttribute("data-act") }));
    await w.page.focus('#main .newcat .seg [data-v="copy"]');
    await w.page.keyboard.press("Space");
    await sleep(250);
    const sp = await w.page.evaluate(() => document.querySelector("#main .newcat .seg span.on").textContent.trim());
    await w.page.focus('#main .newcat .seg [data-v="empty"]');
    await w.page.keyboard.press("Enter");
    await sleep(250);
    const WANT = ["newName", "new-lang-rm:en", "new-lang-rm:pl", "newProjLang", "new-lang-add", "new-start:empty", "new-start:file", "new-start:copy", "close-screen:new", "do-new"];
    check(order.join(" > ") === WANT.join(" > ") && back === "close-screen:new" && sw.on === "From a file" && sw.at === "file" && sw.act === "new-start" && sp === "Linked copy",
      "nc19 the keyboard walks Name, the pills' removals, the code field and its button, the three starts, Cancel and Create in that order, back by Shift+Tab; Enter and Space on a start choose it and the focus stays on it: " + JSON.stringify({ order, back, sw, sp }));
    /* Enter in the name, with and without one */
    await w.close();
    const e = await openWorld(browser, { catalogs: CAT });
    await e.open();
    await e.page.focus("#newName");
    e.calls.length = 0;
    await e.page.keyboard.press("Enter");
    await sleep(300);
    const none = { calls: e.calls.filter((c) => c[0] === "newProject").length, up: await e.page.evaluate(() => !!document.querySelector("#main .newcat")) };
    await e.type("Entered");
    await e.page.keyboard.press("Enter");
    await e.settle(() => /^Entered/.test((document.querySelector("#tabs .tab.on") || {}).textContent || ""));
    check(none.calls === 0 && none.up && e.calls.filter((c) => c[0] === "newProject").length === 1 && fs.existsSync(path.join(e.root, "Entered")),
      "nc19a Enter in the name with no name does nothing, and with a name makes the catalog as before: " + JSON.stringify(none));
    await e.close();
  });

  /* ---- nc20 THE POLISH, WORD FOR WORD, AND EVERY STRING HAS ITS TWIN ------------------------------------------------------------ */
  await leg("nc20", async () => {
    const w = await openWorld(browser, { catalogs: CAT, pl: true });
    await w.open();
    const txt = () => w.page.evaluate(() => {
      const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").replace(/\u00a0/g, " ").trim() : "");
      return { h1: t(document.querySelector("#main .newcat h1")), labels: Array.from(document.querySelectorAll("#main .newcat .sx-row .t b")).map(t),
        small: Array.from(document.querySelectorAll("#main .newcat .sx-row .t small")).map(t), pills: Array.from(document.querySelectorAll("#main .newcat .nc-pill")).map(t),
        code: (document.querySelector("#newProjLang") || {}).placeholder, add: t(document.querySelector('[data-act="new-lang-add"]')),
        seg: Array.from(document.querySelectorAll("#main .newcat .seg span")).map(t), lines: Array.from(document.querySelectorAll("#main .newcat .nc-line")).map(t),
        orig: t(document.querySelector(".newcat .nc-orig label")), as: t(document.querySelector(".newcat .nc-as")),
        opts: Array.from(document.querySelectorAll("#newFrom option")).map(t), btns: Array.from(document.querySelectorAll("#main .newcat .nc-acts button")).map(t),
        remove: (document.querySelector(".newcat .nc-pill button.x") || {}).title };
    });
    const empty = await txt();
    await w.start("file"); const file = await txt();
    await w.start("copy"); const copy = await txt();
    check(empty.h1 === "Nowy katalog" && empty.labels.join("|") === "Nazwa|Folder|Języki katalogu|Na początek"
          && empty.small.join("|") === "Powstanie przy tworzeniu, w folderze katalogów.|Pierwszy jest główny. Można je później zmienić."
          && empty.pills.join("|") === "PL Główny|EN" && empty.code === "Kod" && empty.add === "Dodaj język" && empty.seg.join("|") === "Pusty|Z pliku|Połączona kopia"
          && empty.lines.join("|") === "Bez odpowiedzi." && empty.btns.join("|") === "Anuluj|Utwórz" && empty.remove === "Usuń",
      "nc20 the page's Polish, Empty: " + JSON.stringify(empty));
    check(file.lines.join("|") === "Po utworzeniu otworzy się import." && file.btns.join("|") === "Anuluj|Utwórz i importuj…",
      "nc20a the Polish for From a file: " + JSON.stringify([file.lines, file.btns]));
    check(copy.orig === "Oryginał" && copy.as === "jak w oryginale" && copy.pills.join("|") === "EN Główny|PL" && copy.small.join("|") === "Powstanie przy tworzeniu, w folderze katalogów."
          && copy.lines.join("|") === "Kopia katalogu, który już tu jest. Później można do niej pobierać opublikowane zmiany z oryginału." && copy.btns.join("|") === "Anuluj|Utwórz kopię",
      "nc20b the Polish for Linked copy: " + JSON.stringify(copy));
    await w.close();
    const h = await openWorld(browser, { catalogs: CAT, pl: true, prepare: async (made, root) => { await S.makeLinkedCopy(made["Harbour lamps"].dir, { root }); } });
    await h.open(); await h.start("copy");
    const heldPl = await h.page.evaluate(() => Array.from(document.querySelectorAll("#newFrom option")).map((o) => o.textContent.trim()));
    await h.close();
    const n = await openWorld(browser, { catalogs: [], pl: true });
    await n.open();
    const hover = await n.page.evaluate(() => Array.from(document.querySelectorAll("#main .newcat .seg span")).find((s) => s.getAttribute("data-v") === "copy").title);
    await n.close();
    check(heldPl.join("|") === "Harbour lamps · ma połączoną kopię|Quay ropes" && hover === "Nie ma tu katalogu, który można skopiować.",
      "nc20c the Polish for a catalog that holds a copy and for the disabled Linked copy: " + JSON.stringify([heldPl, hover]));
    const table = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
    const keys = ["Folder", "Made on Create, in the catalogs folder.", "Languages ##catalog", "The first is the primary one. They can be changed later.", "as the original",
      "Starts ##catalog", "Empty", "From a file", "No replies yet.", "Create opens the import next.", "Original", "A copy of a catalog already here. It can later take the original's published changes.",
      "has a linked copy", "There is no catalog here that can be copied.", "Create and import…", "Create the copy"];
    const missing = keys.filter((k) => !new RegExp("\"" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\":\\s*\"[^\"]+\"").test(table));
    const src = uiCode(ROOT);
    const asked = Array.from(src.slice(src.indexOf("function newPageHtml()"), src.indexOf("function paintNewPage(")).matchAll(/\bT\("((?:[^"\\]|\\.)*)"\)/g)).map((m) => m[1]);
    const lacking = asked.filter((k) => !new RegExp("\"" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\":\\s*\"[^\"]+\"").test(table));
    check(missing.length === 0 && lacking.length === 0 && asked.length >= 20,
      "nc20d every string the page asks for has its Polish in the table: " + JSON.stringify({ missing, lacking, asked: asked.length }));
  });

  /* ---- nc21 A NARROW WINDOW, AND A LONG PATH WRAPS ----------------------------------------------------------------------------- */
  await leg("nc21", async () => {
    const w = await openWorld(browser, { catalogs: CAT, width: 900 });
    await w.open();
    await w.type("An exceedingly long catalog name that goes on and on to make the folder path run past the width of the page " + "and on ".repeat(8));
    await w.settle(() => (document.querySelector("#newFolder") || {}).textContent.length > 120);
    const probe = () => w.page.evaluate(() => {
      const page = document.querySelector("#main .newcat"), card = document.querySelector("#main .newcat > .sx-card").getBoundingClientRect(), p = document.querySelector("#newFolder");
      const inside = Array.from(document.querySelectorAll("#main .newcat .sx-card .c > *")).every((e) => e.getBoundingClientRect().right <= card.right + 1);
      const lh = parseFloat(getComputedStyle(p).lineHeight) || 16;
      return { overflowX: page.scrollWidth > page.clientWidth, inside, pathFits: p.scrollWidth <= p.clientWidth, lines: Math.round(p.getBoundingClientRect().height / lh),
        acts: document.querySelector("#main .newcat .nc-acts").getBoundingClientRect().right <= card.right + 1, width: Math.round(card.width) };
    });
    const a = await probe();
    await w.start("copy");
    const b = await probe();
    check(!a.overflowX && a.inside && a.pathFits && a.lines >= 2 && a.acts && !b.overflowX && b.inside && b.acts,
      "nc21 at 900 px nothing runs past the card and a long path wraps, never cut: " + JSON.stringify({ a, b }));
    await w.close();
  });

  /* ---- nc22 MAKE A LINKED COPY IN A CATALOG IS AS IT WAS ------------------------------------------------------------------------ */
  await leg("nc22", async () => {
    const w = await openWorld(browser, { catalogs: [{ name: "Orig", opened: ago(1) }] });
    const r = await w.sh.api.linkedCopy(w.made["Orig"].dir);
    const named = await w.sh.api.linkedCopy(w.made["Orig"].dir, "  ");
    await w.close();
    check(!r.error && path.basename(r.dir) === "Orig (linked copy)"
          && named.dir === r.dir && jread(r.dir, "project.json").displayName === "Orig (linked copy)",
      "nc22 the details page's Make a linked copy, which names no copy, still makes \"<name> (linked copy)\", and a blank name is none: " + JSON.stringify([path.basename(r.dir || ""), named.dir === r.dir]));
  });

  /* ---- nc23 A COPY THAT COMES TO STAND BEFORE THE PRESS IS SHOWN AND NEVER MADE OVER --------------------------------------------- */
  await leg("nc23", async () => {
    const w = await openWorld(browser, { catalogs: [{ name: "Alpha", opened: ago(2) }, { name: "Bravo", opened: ago(1) }] });
    await w.open(); await w.start("copy");
    await w.page.select("#newFrom", w.made["Bravo"].dir);
    await sleep(120);
    await w.type("Late copy");
    await S.makeLinkedCopy(w.made["Bravo"].dir, { root: w.root });
    const was = w.names();
    w.calls.length = 0;
    await w.click('#main .newcat [data-act="do-new"]');
    await sleep(500);
    const page = await w.page.evaluate(() => ({ up: !!document.querySelector("#main .newcat"), name: document.querySelector("#newName").value,
      opts: Array.from(document.querySelectorAll("#newFrom option")).map((o) => [o.textContent.trim(), o.disabled]), on: ((document.querySelector("#tabs .tab.on") || {}).textContent || "").trim() }));
    check(w.calls.filter((c) => c[0] === "linkedCopy").length === 0 && w.names().join() === was.join() && page.up && page.name === "Late copy"
          && page.opts.some((o) => /^Bravo/.test(o[0]) && o[1] && /has a linked copy/.test(o[0])) && /^New catalog/.test(page.on),
      "nc23 a copy of the picked original that came to stand since the page was opened is shown in the picker and no second is asked for, the name typed kept: " + JSON.stringify([page, w.calls.filter((c) => c[0] === "linkedCopy").length]));
    await w.close();
  });

  /* ---- nc24 A REPAINT OF THE PAGE KEEPS THE HAND ON THE CONTROL IN USE ------------------------------------------------------- */
  await leg("nc24", async () => {
    const w = await openWorld(browser, { catalogs: CAT });
    await w.open();
    const at = () => w.page.evaluate(() => { const e = document.activeElement; return e ? (e.id || [e.getAttribute("data-act"), e.getAttribute("data-v")].filter(Boolean).join(":") || e.tagName) : ""; });
    const caret = () => w.page.evaluate(() => { const e = document.querySelector("#newName"); return [e.value, e.selectionStart, e.selectionEnd]; });
    const code = (v) => w.page.evaluate((v) => { document.querySelector("#newProjLang").value = v; }, v);
    /* the name: typed, the caret moved back, then a language added from outside the field: the caret stays where it was */
    await w.page.focus("#newName");
    await w.page.keyboard.type("Kbd");
    await w.page.keyboard.press("ArrowLeft");
    await code("uk");
    await w.click('[data-act="new-lang-add"]');
    const kept = { at: await at(), caret: await caret(), pills: await w.pills() };
    check(kept.at === "newName" && kept.caret.join() === "Kbd,2,2" && kept.pills.join() === "EN,PL,UK",
      "nc24 a repaint with the hand in the name leaves it there with the caret where it was, and only opening the tab puts it there first: " + JSON.stringify(kept));
    /* a language removed, added or refused by the keyboard: the hand stays on the control used, or on the nearest one where it is gone */
    await w.page.focus('.newcat .nc-pill button.x[data-v="uk"]');
    await w.page.keyboard.press("Enter"); await sleep(250);
    const removed = { at: await at(), pills: await w.pills() };
    await code("de");
    await w.page.focus('[data-act="new-lang-add"]');
    await w.page.keyboard.press("Enter"); await sleep(250);
    const added = { at: await at(), pills: await w.pills() };
    await code("1");
    await w.page.focus('[data-act="new-lang-add"]');
    await w.page.keyboard.press("Enter"); await sleep(250);
    const refused = { at: await at(), err: await w.errText() };
    await w.page.focus('.newcat .nc-pill button.x[data-v="de"]');
    await w.page.keyboard.press("Enter"); await sleep(250);
    await w.page.focus('.newcat .nc-pill button.x[data-v="pl"]');
    await w.page.keyboard.press("Enter"); await sleep(250);
    const last = { at: await at(), pills: await w.pills() };
    check(removed.at === "new-lang-rm:en" && removed.pills.join() === "EN,PL" && added.at === "new-lang-add" && added.pills.join() === "EN,PL,DE"
          && refused.at === "new-lang-add" && refused.err !== "" && last.at === "newProjLang" && last.pills.join() === "EN",
      "nc24a a language removed, added or refused by the keyboard leaves the hand on the control used, and on the code field where the one pressed is gone: " + JSON.stringify({ removed, added, refused, last }));
    await w.close();
    /* the starts and the original picked */
    const y = await openWorld(browser, { catalogs: CAT });
    await y.open();
    await y.page.focus('#main .newcat .seg [data-v="file"]');
    await y.page.keyboard.press("Enter"); await sleep(250);
    const file = await y.page.evaluate(() => document.activeElement.getAttribute("data-act") + ":" + document.activeElement.getAttribute("data-v"));
    await y.page.focus('#main .newcat .seg [data-v="copy"]');
    await y.page.keyboard.press("Enter"); await sleep(250);
    await y.page.select("#newFrom", y.made["Harbour lamps"].dir); await sleep(250);
    const from = await y.page.evaluate(() => [document.activeElement.id, document.querySelector("#newFrom").value]);
    check(file === "new-start:file" && from[0] === "newFrom" && from[1] === y.made["Harbour lamps"].dir,
      "nc24b choosing a start by the keyboard, and then an original, leaves the hand on that choice: " + JSON.stringify({ file, from: from[0] }));
    await y.close();
  });
}

/* The three starts in both themes and both languages, and one at 900 px, as the shots of the look. */
async function takeShots(browser) {
  fs.mkdirSync(SHOTS, { recursive: true });
  const say = { en: { name: "Summer lamps", copy: "Summer lamps copy" }, pl: { name: "Lampy letnie", copy: "Lampy letnie, kopia" } };
  for (const lang of ["en", "pl"]) for (const theme of ["light", "dark"]) {
    const w = await openWorld(browser, { catalogs: [{ name: "Harbour lamps", opened: ago(2) }, { name: "Quay ropes", opened: ago(1) }, { name: "Mooring posts", opened: ago(3) }],
      pl: lang === "pl", dark: theme === "dark" });
    await w.open();
    for (const start of ["empty", "file", "copy"]) {
      await w.start(start);
      await w.type(say[lang].name);
      await sleep(200);
      await w.page.screenshot({ path: path.join(SHOTS, start + "-" + theme + "-" + lang + ".png") });
    }
    if (lang === "pl" && theme === "dark") {
      await w.page.setViewport({ width: 900, height: 700 });
      await sleep(300);
      await w.page.screenshot({ path: path.join(SHOTS, "copy-dark-pl-900.png") });
      await w.start("empty");
      await w.page.screenshot({ path: path.join(SHOTS, "empty-dark-pl-900.png") });
    }
    if (lang === "en" && theme === "light") {
      await w.page.setViewport({ width: 900, height: 700 });
      await sleep(300);
      await w.start("file");
      await w.page.screenshot({ path: path.join(SHOTS, "file-light-en-900.png") });
    }
    await w.close();
  }
  const n = await openWorld(browser, { catalogs: [] });
  await n.open(); await n.type("Summer lamps");
  await n.page.hover('#main .newcat .seg [data-v="copy"]');
  await n.page.screenshot({ path: path.join(SHOTS, "nocopy-light-en.png") });
  await n.close();
}

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const a = await S.newProject(root, "Catalog A", [{ code: "en" }, { code: "pl" }]);
  const b = await S.newProject(root, "Catalog B", [{ code: "en" }, { code: "pl" }]);
  const { P, home, calls, tabs, plus, newTabs, press } = pageOver(root);
  await P.ACTS["to-projects"]();

  /* ---- 1. ONE PRESS BY THE SEARCH -------------------------------------------------------------- */

  P.S.home = "library";
  P.paint();
  const chrome = home.node("#chrome").innerHTML, main1 = home.node("#main").innerHTML;
  const libActs = (/<div class="lib-bar-acts">([\s\S]*?)<\/div>/.exec(main1) || [])[1] || "";
  const nNew = count(chrome + main1, /data-act="new"/g);
  check(nNew === 0 && /id="q"/.test(chrome) && !/data-act="new"/.test(libActs) && /data-act="bring"/.test(libActs),
    "nco1 the Library's row carries no New catalog press, the band's plus makes the catalog, and its own bar none: "
    + nNew + " in all, bar " + JSON.stringify((libActs.match(/data-act="[^"]+"/g) || []).join()));

  /* ---- 2. NEW CATALOG OPENS A TAB --------------------------------------------------------------- */

  const f0 = folders(root);
  await press("new");
  const t2 = tabs(), n2 = t2.filter((t) => t.v === "new");
  check(P.S.screen === "new" && !P.S.cover && n2.length === 1 && n2[0].on && n2[0].said.indexOf("New catalog") === 0
        && folders(root) === f0 && !calls.includes("newProject"),
    "nco2 New catalog opens a tab named New catalog, in front, with no cover and nothing on disk: screen " + P.S.screen
    + ", cover " + JSON.stringify(P.S.cover) + ", tabs " + JSON.stringify(n2.map((t) => t.said)));

  /* ---- 3. "+" OPENS THE SAME ------------------------------------------------------------------- */

  await press("close-screen", { "data-v": "new" });
  await press("to-project", { "data-dir": a.dir });
  await press("to-project", { "data-dir": b.dir });
  await press("to-project", { "data-dir": a.dir });
  const p3 = plus();
  await press(p3.act);
  const viaPlus = { screen: P.S.screen, cover: P.S.cover, n: newTabs().length };
  await press("new");
  const both = { screen: P.S.screen, n: newTabs().length };
  check(p3.act && viaPlus.screen === "new" && !viaPlus.cover && viaPlus.n === 1 && both.screen === "new" && both.n === 1
        && folders(root) === f0 && !calls.includes("newProject") && P.S.tabs.length === 2,
    "nco3 \"+\" opens the same tab, and the two never make two: " + JSON.stringify({ viaPlus, both, catalogs: P.S.tabs.length }));

  /* ---- 4. WHAT THE WINDOW OFFERED -------------------------------------------------------------- */

  P.paint();
  const page = home.node("#main").innerHTML;
  const pinSet = S.builtLangs().builtIn.map((c) => c.toUpperCase());
  const pills = (h) => (String(h).match(/<span class="chip nc-pill"[^>]*><span class="mono">([^<]*)<\/span>/g) || []).map((s) => text(s));
  const rows = pills(page);
  home.node("#newName").value = "Typed and kept";
  home.node("#newProjLang").value = "de";
  P.ACTS["new-lang-add"]();
  const added = pills(home.node("#main").innerHTML);
  const keptName = /id="newName"[^>]*value="Typed and kept"/.test(home.node("#main").innerHTML);
  P.ACTS["new-lang-rm"](el({ "data-v": "de" }));
  const removed = pills(home.node("#main").innerHTML);
  check(/<h1>New catalog<\/h1>/.test(page) && /A catalog is one folder on disk: its draft, its published revisions and its details\./.test(page)
        && /id="newName"/.test(page) && /Languages/.test(page) && rows.join() === pinSet.join()
        && /data-act="new-lang-add"/.test(page) && /data-act="do-new"/.test(page)
        && added.join() === pinSet.concat(["DE"]).join() && keptName && removed.join() === pinSet.join(),
    "nco4 the page offers what the window offered, and a language added keeps the name typed: rows " + rows.join()
    + ", added " + added.join() + ", name kept " + keptName + ", removed " + removed.join());

  /* ---- 5. NO NAME, NOTHING WRITTEN -------------------------------------------------------------- */

  home.node("#newName").value = "   ";
  await press("do-new");
  check(folders(root) === f0 && !calls.includes("newProject") && P.S.screen === "new" && newTabs().length === 1,
    "nco5 an empty name writes nothing and the page stays: screen " + P.S.screen);

  /* ---- 6. CLOSED BEFORE A NAME ------------------------------------------------------------------ */

  await press("close-screen", { "data-v": "new" });
  check(folders(root) === f0 && !calls.includes("newProject") && newTabs().length === 0 && P.S.tabs.length === 2
        && P.S.screen === "project" && P.S.open && P.S.open.dir === a.dir,
    "nco6 the tab closed before a name leaves nothing on disk, no tab and no project, and the tab before it in front: "
    + JSON.stringify({ folders: folders(root), tabs: P.S.tabs.map((t) => t.name), on: P.S.open && P.S.open.name }));

  /* ---- 7. A NAME GIVEN -------------------------------------------------------------------------- */

  await press(plus().act);
  /* the New catalog tab dragged between A and B, so that "where it stood" is not simply the end */
  if (P.S.screenAt) P.S.screenAt.new = 1;
  const before7 = tabs().map((t) => t.v === "new" ? "NEW" : t.dir ? path.basename(t.dir) : null).filter(Boolean);
  home.node("#newName").value = "Made from the page";
  await press("do-new");
  const madeDir = path.join(root, "Made from the page");
  const after7 = tabs().map((t) => t.v === "new" ? "NEW" : t.dir ? path.basename(t.dir) : null).filter(Boolean);
  const draft = read(madeDir, DRAFT_FILE) || {}, proj = read(madeDir, "project.json") || {};
  const ref = read(a.dir, DRAFT_FILE) || {}, refProj = read(a.dir, "project.json") || {};
  const shape = (d) => JSON.stringify(Object.keys(d).sort());
  check(fs.existsSync(madeDir) && calls.filter((c) => c === "newProject").length === 1 && shape(draft) === shape(ref)
        && !("born" in proj) && proj.displayName === "Made from the page" && shape(proj) === shape(refProj)
        && P.S.screen === "project" && P.S.open && P.S.open.dir === madeDir && newTabs().length === 0
        && before7.join() === "Catalog A,NEW,Catalog B" && after7.join() === "Catalog A,Made from the page,Catalog B",
    "nco7 a name given makes the project the window made, and the tab becomes that catalog's tab where it stood: "
    + before7.join() + " -> " + after7.join());

  /* ---- 8. THE OLD WINDOW IS GONE ---------------------------------------------------------------- */

  const covers = [];
  await press("new"); covers.push(P.S.cover);
  await press(plus().act); covers.push(P.S.cover);
  const code = process.env.NEW_CATALOG_ONE_APP ? source : uiCode(ROOT);
  check(covers.every((c) => !c) && !/S\.cover\s*=\s*"new"/.test(code) && !/S\.cover\s*===\s*"new"/.test(code)
        && !/function newCoverHtml\b/.test(code),
    "nco8 the old window is not reachable: no act raises it and no painter draws it: covers " + JSON.stringify(covers));

  /* ---- 9. ENTER ------------------------------------------------------------------------------- */

  const pressed = [];
  const keep = { "do-new": P.ACTS["do-new"], "new-lang-add": P.ACTS["new-lang-add"] };
  P.ACTS["do-new"] = () => { pressed.push("do-new"); };
  P.ACTS["new-lang-add"] = () => { pressed.push("new-lang-add"); };
  const btn = (act) => ({ tagName: "BUTTON", disabled: false, getAttribute: (k) => (k === "data-act" ? act : null), closest: () => null });
  const pageBox = { querySelector: (sel) => (/btn\.solid/.test(sel) ? btn("do-new") : null) };
  const langRow = { querySelector: (sel) => (/^button/.test(sel) ? btn("new-lang-add") : null) };
  const field = (id, row) => ({ tagName: "INPUT", id, disabled: false, readOnly: false, getAttribute: () => null,
    closest: (sel) => (sel === "#dlg" ? null : sel === ".newcat" ? pageBox : sel === ".row2" ? row : null) });
  const key = (t) => (typeof P.confirmKey === "function" ? P.confirmKey({ key: "Enter", target: t, preventDefault() {} }) : "");
  const k1 = key(field("newName", null));
  const k2 = key(field("newProjLang", langRow));
  Object.assign(P.ACTS, keep);
  check(k1 === "do-new" && k2 === "new-lang-add" && pressed.join() === "do-new,new-lang-add",
    "nco9 Enter in the name presses the page's New catalog, and in the language field adds the language: "
    + JSON.stringify([k1, k2]));

  await pageLegs();

  process.stdout.write("\nnew-catalog-one  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  if (asserted !== EXPECTED) {
    process.stdout.write("new-catalog-one  expected " + EXPECTED + " assertions, ran " + asserted + "\n");
    failed++;
  }
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "new-catalog-one");
  else process.stdout.write("new-catalog-one  kept " + SCRATCH + "\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stdout.write("new-catalog-one  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
