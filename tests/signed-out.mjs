/* A SIGNED-OUT STUDIO SHOWS ITS DOOR AND NOTHING ELSE: node tests/signed-out.mjs
 *
 * gate-kind: node
 *
 * The criterion: signing out returns to the sign-in screen at once, by whatever way it came, and unsaved editors are asked about first,
 * as Quit asks. ui/app.js signedOutHome and signOutGo, ui/settings-and-signin.js signedOut and signOutAsk.
 *
 * Headless Chrome on ui/index.html, served over a local port, its bridge answered by the real module over a scratch catalog
 * (src/studio.mjs), every word invented; 1440 by 900. The licence the page reads is this file's own, so a sign-out can come from outside.
 *
 *   so1  from Settings, Maintenance, the new catalog's tab, the Library, Team, a catalog and one with an editor open, the shell's signal
 *        that nobody is signed in leaves the door alone: no rail, no chrome, no tab, no editor, no corner button, and no act anywhere a
 *        hand can reach but the door's own and the band's theme, Menu and window buttons
 *   so2  the same over the Menu, a context menu, a cover, the tour and the account's panel: each goes with it, and nothing of the tour is
 *        written
 *   so3  no key opens anything behind the door (the tabs', the Overview's, Maintenance's, Administration's, find's, Undo's, Escape), the
 *        window's size keeps its own; nor an act, the tray, the taskbar's tasks or a catalog opened from the system
 *   so4  the Menu at the door offers About and Quit; About opens over the door with no sign-in, and Quit asks over an editor still held
 *        behind it
 *   so5  a sign-in from the door lands on the Overview, the catalogs listed again, and the catalog's tab opens with its editor and what was
 *        typed, still unsaved
 *   so6  Sign out from Settings with nothing unsaved asks the shell once and lands on the door, its first button in hand
 *   so7  Sign out over an unsaved editor asks first, in the close's own shape and sentence under its own heading, Cancel holding the focus,
 *        hung from Sign out, the shell asked nothing; Cancel and Escape leave the person signed in and the editor as it was
 *   so8  Confirm asks the shell once; what the question said would be lost is gone at the next sign-in, and Studio does not close
 *   so10 a page's edit the disk refuses holds the sign-out once, its sentence on screen and the shell asked nothing; the next press signs out
 *   so11 an edit just made in the table is on disk before the shell is asked
 *   so13 an answer still on its way when the sign-out came (a catalog opening, the Overview's counts) paints nothing over the door
 *   so14 the question in Polish is the table's
 *   so15 a Studio stopped for another reason keeps its other screens: Settings stays in front, and its door its drafts and Sign out
 *   so16 an edit the program refused, which snapped back and waits nowhere, holds the sign-out once too, the refusal on screen
 *   so17 a sign-out held once, then a save that lands, then a new refusal: the next sign-out is held again
 *   so18 a sign-in ended from elsewhere (signed out everywhere, removed, the role taken away) leaves the door alone though the certificate
 *        still runs, its sentence over the buttons; an edit just made in the table is on disk, and the editor is back after the sign-in
 *   so19 a person let back in by a renewal, nothing pressed, lands on the Overview with the list as it now stands
 *   so20 the bar under the band is as high at the door as over the program
 *   so21 an Overview's answer that comes late paints nothing over the door of a Studio stopped for another reason
 *   so22 a close held by a refusal whose sentence a change of screen cleared says it again; the next close goes
 *   so23 another account signed in at the door over the first person's unsaved editor: nothing is asked and the shell is told nothing; the
 *        page hands the shell the editor's typing (STUDIO_HOLD.aside), the next account's start finds no editor, and the first person's start
 *        given that typing back (host editorsAside) finds the editor on that reply with the typing in it, unsaved
 *   so24 a switch the shell held while nothing waits on the page goes on at once: no question over the editor, the shell told once, no editor dropped
 *   so25 the same on a managed computer whose sign-in was ended, for the next person: nothing asked, the typing handed over
 *   so26 an editor changed after Sign out's question was confirmed, while what waits is sent, is asked about again and the shell is not asked
 *   so27 Quick facts the disk refuses while a switch waits, by the shell's own switchGoes and by Restart over an unsaved editor: no restart,
 *        the text and the editor still there, the refusal said in the question, Cancel the shell's "stay"; the next press on Restart goes
 *        ahead. A save that does not answer holds it too: the switch goes by itself once that save lands, an editor typed in or not, and
 *        Restart does not wait for it; the shell keeps the editors' typing the page hands it before it restarts, and where the page does not
 *        hand it over the switch waits; with no page left there is nothing to wait for
 *   so28 typing handed back where one catalog's folder is gone: the rest comes back, the page tells the shell what is still due by its place in
 *        the list, and a start after a quit is handed that typing again, the rest not twice
 *   so29 Sign out over a pasted import and no editor asks nothing, and keeps it for the person who signs in again
 *   so30 a sign-out from outside keeps a pasted import: it is in what the shell is given, and on the page after the sign-in
 *   soE  no page error
 *   so0  every leg ran
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs); SIGNED_OUT_ONLY=<leg> runs that leg alone.
 *
 * WHAT IT CANNOT SEE: the shell's own sign-out and the signal it sends (tests/lead-store.mjs le12).
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { diskRefusal } from "../src/refusal.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "signed-out");
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0, skipped = 0;
const skip = (line) => { skipped++; process.stdout.write("  skip " + line + "\n"); };
const ONLY = process.env.SIGNED_OUT_ONLY || "";
function check(id, ok, line, detail) {
  if (typeof ok === "string" || line === undefined) { detail = undefined; line = ok; ok = id; id = "~"; }
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (ok || detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
/* Words compared as read: the page binds a short Polish word to the next with a no-break space. */
const flat = (s) => String(s || "").replace(/[\s\u00a0\u2060]+/g, " ").trim();

/* ---- the tree served read-only ------------------------------------------------------------------------------------------------- */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css",
  ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const file = path.resolve(ROOT, decodeURIComponent(String(req.url || "/").split("?")[0]).replace(/^\/+/, ""));
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end(); return; }
  res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream");
  res.setHeader("cache-control", "no-store");
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL_PAGE = "http://127.0.0.1:" + server.address().port + "/ui/index.html";

/* ---- one catalog, and the licence the page reads ---------------------------------------------------------------------------------- */
clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const dir = (await S.newProject(root, "Harbour", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
const shelf = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
const c1 = (await S.addCard(dir, shelf, "Berth ready", "Your berth is ready.")).card.id;
const c2 = (await S.addCard(dir, shelf, "Opening hours", "Open at eight.")).card.id;
const OFFER = ["microsoft", "google"];
const IN = { error: null, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex", works: true, signIn: OFFER,
  licence: { status: "active", org: "Harbour Lights", seats: 2, trial: null } };
const OUT = { error: null, by: null, provider: null, works: false, signIn: OFFER, licence: { status: "none", trial: null } };
const STOPPED = Object.assign({}, IN, { works: false, licence: { status: "trial-ended", trial: { until: "2026-11-01" } } });
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(J(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
/* what a leg sets: the licence read, what a sign-out answers, the language, a disk that refuses a card, an answer held back */
let LIC = IN, INS = () => IN, OUTS = () => OUT, LANG = "en", REFUSED = false, NOFACTS = false, HELD = null, LISTED = [], ASIDE = null, HANDED = null;
const NO_SAVE = "This reply was refused by the program.";
const CALLS = [];
const called = (v) => CALLS.filter((c) => c.split(":")[0] === v);
const handlers = {
  prefs: async () => ({ theme: "light", lang: LANG, tourSeen: true }),
  projects: async () => ({ root, made: true, projects: [{ dir, name: "Harbour" }].concat(LISTED) }),
  open: async (d) => {
    if (HELD) await HELD;
    const o = await wire(S.openProject(d));
    return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] });
  },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: "light", lang: LANG, signIn: OFFER, providers: OFFER, tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [{ dir, name: "Harbour" }], on: dir }, editorsAside: (HANDED = ASIDE) }),
  licence: async () => LIC,
  licenceSignIn: async () => { LIC = INS(); return LIC; },
  accountSwitch: async (how) => { if (how === "stay") LIC = Object.assign({}, LIC, { switching: null, restarts: undefined }); return how === "go" || how === "now" ? Object.assign({}, LIC, { went: !!LIC.switching }) : LIC; },
  /* the shell keeps of what it handed only the places the page says are still due (shell/main.js studio:editors-aside) */
  editorsAside: async (due) => { if (Array.isArray(due) && HANDED) { ASIDE = HANDED.filter((_x, i) => due.indexOf(i) >= 0); if (!ASIDE.length) ASIDE = null; } return { kept: ASIDE ? ASIDE.length : 0 }; },
  editorsKept: async () => ({ kept: true }),
  licenceSignOut: async (how) => { const r = OUTS(how); LIC = Object.assign({}, r); delete LIC.signOut; return r; },
  teams: async () => ({ ok: true, teams: [] }), proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}),
  agreement: async () => ({ text: "Agreement\n\nSeats. One each." }),
  tour: async () => ({ offered: true, taken: true }), seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}),
  cardHistory: (d, i) => wire(S.cardHistory(d, i)),
  saveFacts: async (d, text) => (NOFACTS && NOFACTS.then ? NOFACTS.then(() => wire(S.saveFacts(d, text))) : NOFACTS ? wire(Promise.reject(diskRefusal(Object.assign(new Error("EPERM: operation not permitted"), { code: "EPERM", path: path.join(dir, "draft.json") }))))
    : wire(S.saveFacts(d, text))),
  saveCard: (d, id, patch) => (REFUSED === "program" ? wire(Promise.reject(new Error(NO_SAVE))) : REFUSED ? wire(Promise.reject(diskRefusal(Object.assign(new Error("EPERM: operation not permitted"), { code: "EPERM", path: path.join(dir, "draft.json") }))))
    : wire(S.saveCard(d, id, patch))),
};
const titleNow = (id) => JSON.parse(fs.readFileSync(path.join(dir, "draft.json"), "utf8")).cards.find((c) => c.id === id).title.en;

/* ---- a page: the catalog open on Replies, somebody signed in ----------------------------------------------------------------------- */
const errs = [];
async function boot(browser, lang, aside) {
  LANG = lang || "en"; ASIDE = aside || null; LIC = IN; INS = () => IN; OUTS = () => OUT; REFUSED = false; NOFACTS = false; HELD = null; LISTED = [];
  const page = await browser.newPage();
  page.on("pageerror", (e) => errs.push(String(e.stack || e.message).split("\n").slice(0, 6).join(" / ")));
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.exposeFunction("__studio", async (k, args) => {
    CALLS.push(k + (args && args.length ? ":" + J(args[0]) : ""));
    const fn = handlers[k];
    if (!fn) return { ok: true };
    try { return await fn(...(args || [])); } catch (e) { return { error: String((e && e.message) || e) }; }
  });
  await page.evaluateOnNewDocument(() => {
    window.STUDIO = new Proxy({}, { get(_t, k) {
      if (typeof k !== "string") return undefined;
      if (/^on[A-Z]/.test(k)) return (fn) => { (window.__heard = window.__heard || {})[k] = fn; };
      return (...a) => window.__studio(k, JSON.parse(JSON.stringify(a.map((x) => (x === undefined ? null : x)))));
    } });
  });
  await page.goto(URL_PAGE, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 2 && window.__heard && window.__heard.onLicenceChanged
    && !document.querySelector(".e-launch-veil") && !document.body.classList.contains("e-launch")
    && !document.body.classList.contains("e-launch-out"), { timeout: 20000 });
  CALLS.length = 0;
  return page;
}
const settle = async (page, ms) => { await sleep(ms || 150); await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))); };
const tap = (page, sel) => page.evaluate((q) => { const e = document.querySelector(q); if (!e) return false; e.click(); return true; }, sel);
/** An act run as its own button runs it, through the page's one press handler. */
const act = (page, name, v) => page.evaluate((a, x) => { const b = document.createElement("button"); b.setAttribute("data-act", a); if (x) b.setAttribute("data-v", x); b.hidden = true;
  document.body.appendChild(b); b.click(); b.remove(); }, name, v || "");
const heard = (page, name, arg) => page.evaluate((n, a) => { window.__heard[n](a === null ? undefined : a); }, name, arg === undefined ? null : arg);
const atDoor = (page, ms) => page.waitForSelector("#main > .si-door", { timeout: ms || 5000 }).catch(() => {});
/** The sign-out from outside: the licence now says nobody is signed in, and the shell tells the page. */
async function outside(page) { LIC = OUT; await heard(page, "onLicenceChanged"); await atDoor(page, 2000); await settle(page); }
const ready = (page) => page.evaluate(() => JSON.parse(JSON.stringify(window.STUDIO_READY)));
async function editorOpen(page, id, words) {
  await page.evaluate((x) => document.querySelector('#main tr.pick[data-id="' + x + '"] [data-act="card-edit"]').click(), id);
  const w = '.edw[data-card="' + id + '"]';
  await page.waitForFunction((q) => { const e = document.querySelector(q); return !!e && e.getClientRects().length > 0; }, { timeout: 8000 }, w);
  await settle(page, 250);
  const f = w + ' input.field[data-f="title"][data-l="en"]';
  await page.evaluate((q) => { const e = document.querySelector(q); e.focus(); e.select(); }, f);
  await page.keyboard.type(words, { delay: 4 });
  await settle(page, 120);
}
/** The editor's window as it stands: its title, whether it is marked unsaved, whether it is seen; null where there is none. */
const editorNow = (page, id) => page.evaluate((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]:not([hidden])'); if (!w) return null;
  const f = w.querySelector('input.field[data-f="title"][data-l="en"]'); return { title: f ? f.value : "", dirty: w.classList.contains("ed-dirty"), seen: w.getClientRects().length > 0 }; }, id);
const toCatalog = async (page) => { await tap(page, '#tabs [data-act="to-project"]');
  await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 2, { timeout: 8000 }); await settle(page, 250); };
/** What stands besides the door: [] where the door stands alone. Every act a hand could reach is read off the whole page. */
const beside = (page) => page.evaluate(() => {
  const seen = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden", out = [];
  if (!seen(document.querySelector("#main > .si-door[data-signin-door]"))) out.push("NO-DOOR");
  for (const q of ["#rail", "#chrome", "#tabs", "#eds", "#undo", "#bulk", "#scrim", "#menuList", "#tabList", "#ctxMenu", "#acctPop", "#tourRoot", "#tourInvite", "#places", "#arrive", "#veil"])
    if (seen(document.querySelector(q))) out.push(q);
  document.querySelectorAll("[data-act], input, textarea, select, [tabindex='0']").forEach((e) => {
    if (!seen(e) || e.closest(".si-door")) return;
    const a = e.getAttribute("data-act") || e.id || e.tagName;
    if (["theme", "menu", "win-min", "win-max", "win-close"].indexOf(a) < 0) out.push(a);
  });
  return out;
});
const T = (page, key, vars) => page.evaluate((k, v) => window.STUDIO_T.T(k, v || undefined), key, vars || null);
const cover = (page) => page.evaluate(() => { const d = document.querySelector("#scrim:not([hidden]) #dlg"); if (!d || !d.textContent.trim()) return null;
  return { h: (d.querySelector("h2") || {}).textContent || "", p: (d.querySelector("p") || {}).textContent || "", acts: [...d.querySelectorAll("button")].map((b) => b.getAttribute("data-act") + "=" + b.textContent.trim()),
    focus: (document.activeElement || document.body).getAttribute("data-act") || "", top: Math.round(d.getBoundingClientRect().top), bottom: Math.round(d.getBoundingClientRect().bottom) }; });
const account = async (page) => { await act(page, "settings"); await settle(page); await tap(page, '[data-act="sx-sec"][data-v="account"]'); await settle(page); };
const signOut = async (page) => { const ok = await tap(page, '#main [data-act="acct-signout"]:not([disabled])'); await settle(page, 350); return ok; };
const signIn = async (page) => { await tap(page, '.si-door [data-act="lic-signin"][data-v="google"]');
  await page.waitForFunction(() => !document.querySelector(".si-door"), { timeout: 5000 }).catch(() => {}); await settle(page); };
/** A reply renamed in the table, as a person does it, Enter not yet pressed: an edit of the page's own, outside any editor. */
async function renameTyped(page, id, words) {
  const at = await page.evaluate((x) => { const r = document.querySelector('#main tr.pick[data-id="' + x + '"]').getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2 }; }, id);
  await page.mouse.click(at.x, at.y, { button: "right" }); await settle(page);
  await page.evaluate(() => { const m = [...document.querySelectorAll('[data-act="ctx-item"]')].find((b) => /Rename/.test(b.textContent)); if (m) m.click(); }); await settle(page);
  await page.evaluate(() => { const f = document.querySelector("[data-naming]"); f.focus(); f.select(); });
  await page.keyboard.type(words, { delay: 4 });
}

const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox", "--hide-scrollbars", "--force-color-profile=srgb"] });
const LEGS = [];
const leg = (id, fn) => LEGS.push([id, fn]);

leg("so1", async (id) => {
  const from = {
    settings: (p) => account(p),
    maintenance: (p) => act(p, "to-screen", "maintenance"),
    "new catalog": (p) => act(p, "new-tab"),
    library: async (p) => { await act(p, "to-projects"); await settle(p); await act(p, "home", "library"); },
    team: async (p) => { await act(p, "to-projects"); await settle(p); await act(p, "home", "team"); },
    catalog: async () => {},
    editor: (p) => editorOpen(p, c1, "Berth held"),
  };
  const bad = {}, were = {};
  for (const [name, go] of Object.entries(from)) {
    const page = await boot(browser);
    await go(page); await settle(page, 250);
    const was = await beside(page);
    were[name] = (await ready(page)).screen + (was.indexOf("NO-DOOR") >= 0 ? "" : " AT-DOOR") + (was.indexOf("#eds") >= 0 ? " eds" : "");
    await outside(page);
    const b = await beside(page), r = await ready(page);
    if (b.length || r.screen !== "projects" || r.cover) bad[name] = { beside: b, screen: r.screen, cover: r.cover };
    await page.close();
  }
  check(id, !Object.keys(bad).length && J(Object.values(were)) === J(["settings-tab", "maintenance-tab", "new-tab", "projects", "projects", "cards", "cards eds"]),
    "whatever screen was in front, a sign-out from outside leaves the door alone", { bad, were });
});
leg("so2", async (id) => {
  const over = {
    menu: [(p) => tap(p, "#btnMenu"), "#menuList"],
    context: [async (p) => { const at = await p.evaluate((x) => { const r = document.querySelector('#main tr.pick[data-id="' + x + '"]').getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2 }; }, c1);
      await p.mouse.click(at.x, at.y, { button: "right" }); }, "#ctxMenu"],
    cover: [(p) => act(p, "licence"), "#dlg"],
    tour: [(p) => act(p, "tour-show"), "#tourCard"],
    account: [(p) => act(p, "acct-pop"), "#acctPop"],
  };
  const bad = {}, stood = {};
  let toured = -1;
  for (const [name, [go, q]] of Object.entries(over)) {
    const page = await boot(browser);
    await go(page); await settle(page, 400);
    stood[name] = await page.evaluate((x) => { const e = document.querySelector(x); return !!e && e.getClientRects().length > 0; }, q);
    const tours = CALLS.filter((c) => /^tour/.test(c)).length;
    await outside(page);
    if (name === "tour") toured = CALLS.filter((c) => /^tour/.test(c)).length - tours;
    const b = await beside(page);
    if (b.length) bad[name] = b;
    await page.close();
  }
  check(id, !Object.keys(bad).length && Object.values(stood).every(Boolean) && toured === 0,
    "what stood over the screen goes with it: the Menu, a context menu, a cover, the tour, the account's panel", { bad, stood, toured });
});
leg("so3", async (id) => {
  const page = await boot(browser);
  await outside(page);
  const bad = {};
  const still = async (what) => { await settle(page, 60); const b = await beside(page), r = await ready(page); if (b.length || r.screen !== "projects" || r.cover) bad[what] = [b, r.screen, r.cover]; };
  const chords = [["Control", "Shift", "KeyM"], ["Control", "Shift", "KeyA"], ["Control", "ArrowUp"], ["Control", "KeyH"], ["Control", "KeyZ"], ["Control", "Tab"],
    ["Control", "Shift", "Tab"], ["Control", "KeyW"], ["F8"], ["F2"], ["Escape"], ["ArrowDown"], ["Delete"]];
  /* what the page's own listeners are still handed of these keys: none of them, and the window's size all the same */
  await page.evaluate(() => { window.__keys = []; document.addEventListener("keydown", (e) => { if (["Control", "Shift"].indexOf(e.key) < 0) window.__keys.push(e.code); }); });
  for (const c of chords) {
    for (const k of c.slice(0, -1)) await page.keyboard.down(k);
    await page.keyboard.press(c[c.length - 1]);
    for (const k of c.slice(0, -1).reverse()) await page.keyboard.up(k);
    await still(c.join("+"));
  }
  const reached = await page.evaluate(() => window.__keys.splice(0));
  await page.keyboard.down("Control"); await page.keyboard.press("Equal"); await page.keyboard.up("Control");
  const sized = await page.evaluate(() => window.__keys.splice(0));
  CALLS.length = 0;
  for (const [a, v] of [["settings"], ["to-screen", "maintenance"], ["licence"], ["new-tab"], ["to-projects"], ["home", "library"], ["home", "team"], ["tour-show"], ["acct-open"], ["acct-signout"], ["to-admin"], ["open-catalog"], ["bring"]]) {
    await act(page, a, v); await still(a + (v || "")); }
  const asked = CALLS.slice();
  for (const [n, a] of [["onTrayGo", "settings"], ["onTrayGo", { where: "proposals", dir }], ["onTrayGo", { where: "desks", dir }], ["onTask", "settings"], ["onTask", "library"], ["onTask", "new-catalog"], ["onOpenDir", dir]]) {
    await heard(page, n, a); await settle(page); await still(n + J(a)); }
  const opened = called("open").length;
  /* the tabs the sign-in comes back to are the ones there were: nothing pressed at the door was waiting behind it */
  await signIn(page);
  const tabs = await page.evaluate(() => [...document.querySelectorAll("#tabsBar [data-act]")].map((e) => e.getAttribute("data-act")).filter((a) => a !== "close-tab"));
  check(id, !Object.keys(bad).length && !reached.length && J(sized) === J(["Equal"]) && !asked.length && opened === 0 && J(tabs) === J(["to-project"]),
    "no key, no act, no tray or taskbar task and no catalog opened from the system reaches anything behind the door; the window's size keeps its keys", { bad, reached, sized, asked, opened, tabs });
  await page.close();
});
leg("so4", async (id) => {
  const page = await boot(browser);
  await editorOpen(page, c1, "Berth held");
  await outside(page);
  await tap(page, "#btnMenu"); await settle(page);
  const rows = await page.evaluate(() => [...document.querySelectorAll("#menuList [data-act]")].map((e) => e.getAttribute("data-act")));
  CALLS.length = 0;
  await tap(page, '#menuList [data-act="about"]'); await settle(page, 300);
  const about = await page.evaluate(() => { const c = document.querySelector("#dlg .ab-ver"), d = document.querySelector("#dlg"); return { up: !!c && c.getClientRects().length > 0, licence: !!d.querySelector('[data-act="about-licence"]'), rail: !!document.querySelector("#rail [data-act]"), door: !!document.querySelector(".si-door") }; });
  await tap(page, '#dlg [data-act="about-licence"]'); await settle(page, 300);
  const fold = await page.evaluate(() => !!document.querySelector("#dlg .ab-legal"));
  await tap(page, '#dlg [data-act="cover-close"]'); await settle(page, 300);
  const shut = await page.evaluate(() => document.querySelector("#scrim").hidden);
  await tap(page, "#btnMenu"); await settle(page);
  await tap(page, '#menuList [data-act="quit"]'); await settle(page, 300);
  const ask = await cover(page), head = await T(page, "Quit Etiuda Studio?");
  await page.keyboard.press("Escape"); await settle(page);
  const after = await beside(page);
  check(id, J(rows) === J(["about", "quit"]) && about.up && about.licence && !about.rail && about.door && fold && shut && ask && ask.h === head && !called("closeQuit").length && !after.length,
    "the Menu at the door offers About and Quit; About opens with no sign-in and closes; Quit asks over an editor held behind the door", { rows, about, fold, shut, ask, after });
  await page.close();
});
leg("so5", async (id) => {
  const page = await boot(browser);
  await editorOpen(page, c1, "Berth held");
  await outside(page);
  CALLS.length = 0;
  await signIn(page);
  const at = await page.evaluate(() => ({ overview: !!document.querySelector("#main .pad.ov"), rail: !!document.querySelector("#rail [data-act]"), door: !!document.querySelector(".si-door") }));
  const read = called("projects").length;
  await toCatalog(page);
  const ed = await editorNow(page, c1), disk = titleNow(c1);
  check(id, at.overview && at.rail && !at.door && read >= 1 && ed && ed.title === "Berth held" && ed.dirty && ed.seen && disk === "Berth ready",
    "a sign-in lands on the Overview, the catalogs read again; the catalog's tab brings back its editor with what was typed, unsaved", { at, read, ed, disk });
  await page.close();
});
leg("so6", async (id) => {
  const page = await boot(browser);
  await account(page);
  CALLS.length = 0;
  const pressed = await signOut(page);
  const b = await beside(page), focus = await page.evaluate(() => document.activeElement && document.activeElement.getAttribute("data-act"));
  check(id, pressed && J(called("licenceSignOut")) === J(["licenceSignOut"]) && !b.length && focus === "lic-signin",
    "Sign out from Settings with nothing unsaved asks the shell once and lands on the door, its first button in hand", { pressed, calls: called("licenceSignOut"), b, focus });
  await page.close();
});
leg("so7", async (id) => {
  const page = await boot(browser);
  await editorOpen(page, c1, "Berth held");
  await account(page);
  CALLS.length = 0;
  await signOut(page);
  const ask = await cover(page);
  const btn = await page.evaluate(() => { const r = document.querySelector('#main [data-act="acct-signout"]').getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom) }; });
  const words = { h: await T(page, "Sign out of Etiuda Studio?"), p: await T(page, "Unsaved changes in “{TITLE}” will be lost.", { TITLE: "Berth ready" }),
    acts: ["cover-close=" + await T(page, "Cancel"), "studio-close-go=" + await T(page, "Sign out")] };
  await tap(page, "#scStay"); await settle(page);
  const r1 = await ready(page), gone1 = await cover(page);
  await signOut(page);
  await page.keyboard.press("Escape"); await settle(page);
  const r2 = await ready(page), gone2 = await cover(page), shell = called("licenceSignOut");
  await toCatalog(page);
  const ed = await editorNow(page, c1);
  /* hung from the button: the bubble's edge within the pointer's reach of it */
  const near = ask && Math.min(Math.abs(ask.top - btn.bottom), Math.abs(btn.top - ask.bottom)) <= 40;
  check(id, ask && ask.h === words.h && ask.p === words.p && J(ask.acts) === J(words.acts) && ask.focus === "cover-close" && near
    && !gone1 && !gone2 && r1.screen === "settings-tab" && r2.screen === "settings-tab" && !shell.length && ed && ed.title === "Berth held" && ed.dirty,
    "Sign out over an unsaved editor asks first, in the close's shape; Cancel and Escape leave everything as it was and the shell unasked", { ask, words, btn, r1: r1.screen, r2: r2.screen, shell, ed });
  await page.close();
});
leg("so8", async (id) => {
  const page = await boot(browser);
  await editorOpen(page, c1, "Berth held");
  await account(page);
  CALLS.length = 0;
  await signOut(page);
  await tap(page, '#dlg [data-act="studio-close-go"]'); await atDoor(page); await settle(page);
  const b = await beside(page), outs = called("licenceSignOut"), closed = CALLS.filter((c) => /^close/.test(c)), told = called("editorsUnsaved").pop();
  await signIn(page); await toCatalog(page);
  const ed = await editorNow(page, c1);
  check(id, !b.length && J(outs) === J(["licenceSignOut"]) && !closed.length && told === "editorsUnsaved:false" && !(ed && ed.dirty),
    "Confirm signs out, asking the shell once, and what the question said would be lost is gone; Studio does not close", { b, outs, closed, told, ed });
  await page.close();
});
leg("so10", async (id) => {
  const page = await boot(browser);
  REFUSED = true;
  await renameTyped(page, c2, "Hours held"); await page.keyboard.press("Enter"); await settle(page, 700);
  await account(page);
  CALLS.length = 0;
  await signOut(page); await settle(page, 400);
  const held = { asked: called("licenceSignOut").length, sent: called("saveCard").length, screen: (await ready(page)).screen,
    said: await page.evaluate(() => (document.querySelector("#main [data-err]") || {}).textContent || "") };
  await signOut(page); await atDoor(page); await settle(page);
  const b = await beside(page), outs = called("licenceSignOut").length;
  check(id, held.asked === 0 && held.sent >= 1 && held.screen === "settings-tab" && held.said.length > 20 && outs === 1 && !b.length && titleNow(c2) === "Opening hours",
    "an edit the disk refuses holds the sign-out once with its sentence on screen; the next press signs out", { held, outs, b });
  await page.close();
});
leg("so11", async (id) => {
  const page = await boot(browser);
  let before = "";
  OUTS = () => { before = called("saveCard").length + "/" + titleNow(c2); return OUT; };
  await renameTyped(page, c2, "Hours sent");
  CALLS.length = 0;
  await page.evaluate(() => { const f = document.querySelector("[data-naming]"); f.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    const b = document.createElement("button"); b.setAttribute("data-act", "acct-signout"); b.hidden = true; document.body.appendChild(b); b.click(); b.remove(); });
  await atDoor(page); await settle(page);
  const b = await beside(page);
  await S.saveCard(dir, c2, { title: { en: "Opening hours" } });
  check(id, before === "1/Hours sent" && !b.length, "an edit just made in the table is on disk before the shell is asked to sign out", { before, b });
  await page.close();
});
leg("so13", async (id) => {
  const page = await boot(browser);
  await act(page, "to-projects"); await settle(page, 300);
  let go = null;
  HELD = new Promise((r) => { go = r; });
  await tap(page, '#tabs [data-act="to-project"]'); await settle(page);
  await outside(page);
  go(); HELD = null;
  await settle(page, 600);
  await heard(page, "onRelayLapse"); await settle(page, 300);
  const b = await beside(page), r = await ready(page);
  check(id, !b.length && r.screen === "projects" && !r.cover && !errs.length, "an answer still on its way when the sign-out came paints nothing over the door, and faults nothing", { b, r, errs });
  await page.close();
});
leg("so14", async (id) => {
  const page = await boot(browser, "pl");
  await editorOpen(page, c1, "Berth held");
  await account(page); await signOut(page);
  const ask = await cover(page), h = await T(page, "Sign out of Etiuda Studio?"), p = await T(page, "Unsaved changes in “{TITLE}” will be lost.", { TITLE: "Berth ready" });
  check(id, ask && h !== "Sign out of Etiuda Studio?" && flat(ask.h) === flat(h) && flat(ask.p) === flat(p) && flat(ask.acts[1]) === "studio-close-go=Wyloguj się", "the question in Polish is the table's", { ask, h, p });
  await page.close();
});
leg("so15", async (id) => {
  const page = await boot(browser);
  await account(page);
  LIC = STOPPED; await heard(page, "onLicenceChanged"); await settle(page, 300);
  const stays = (await ready(page)).screen;
  await act(page, "to-projects"); await atDoor(page); await settle(page);
  const door = await page.evaluate(() => ({ save: !!document.querySelector(".si-door [data-act='door-save']"), out: !!document.querySelector(".si-door [data-act='acct-signout']") }));
  await act(page, "settings"); await settle(page, 300);
  const back = (await ready(page)).screen;
  check(id, stays === "settings-tab" && door.save && door.out && back === "settings-tab", "a Studio stopped for another reason keeps Settings, its drafts' way out and its Sign out", { stays, door, back });
  await page.close();
});
leg("so16", async (id) => {
  const page = await boot(browser);
  REFUSED = "program";
  await renameTyped(page, c2, "Hours refused"); await page.keyboard.press("Enter"); await settle(page, 700);
  await account(page);
  const said = () => page.evaluate(() => (document.querySelector("#main [data-err]") || {}).textContent || "");
  await signOut(page); await settle(page, 400);
  const held = { asked: called("licenceSignOut").length, screen: (await ready(page)).screen, said: await said() };
  await signOut(page); await atDoor(page); await settle(page);
  const b = await beside(page), outs = called("licenceSignOut").length;
  check(id, held.asked === 0 && held.screen === "settings-tab" && held.said.indexOf(NO_SAVE) >= 0 && outs === 1 && !b.length,
    "an edit the program refused holds the sign-out once with the refusal on screen; the next press signs out", { held, outs, b });
  await page.close();
});
leg("so17", async (id) => {
  const page = await boot(browser);
  const edit = async (words, how) => { REFUSED = how; await toCatalog(page); await renameTyped(page, c2, words); await page.keyboard.press("Enter"); await settle(page, 700); };
  await edit("Hours one", "program");
  await account(page); await signOut(page); await settle(page, 400);
  const first = called("licenceSignOut").length;
  await edit("Hours two", false);
  await edit("Hours three", "program");
  await account(page); await signOut(page); await settle(page, 400);
  const second = called("licenceSignOut").length, screen = (await ready(page)).screen;
  await S.saveCard(dir, c2, { title: { en: "Opening hours" } });
  check(id, first === 0 && second === 0 && screen === "settings-tab", "a save that lands between two refusals takes the first hold back, so the second refusal holds the sign-out again", { first, second, screen });
  await page.close();
});
const ENDED = (why) => Object.assign({}, IN, { signinAsk: true, signinOut: why, signinRemoved: why === "removed" });
leg("so18", async (id) => {
  const said = { ended: "The sign-in on this computer was ended. The work is still here, kept for the account that was signed in.", removed: "An administrator has removed you from this licence. To work on it again, ask them to add you back.",
    role: "Your organisation no longer gives this account access to Etiuda." };
  const bad = {};
  for (const [why, words] of Object.entries(said)) {
    const page = await boot(browser);
    await editorOpen(page, c1, "Berth held");
    await page.evaluate(() => { const w = document.querySelector('.edw [data-act="ed-min"]'); if (w) w.click(); }); await settle(page, 200);
    await renameTyped(page, c2, "Hours " + why);
    LIC = ENDED(why);
    await page.evaluate(() => { const f = document.querySelector("[data-naming]"); f.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })); window.__heard.onLicenceChanged(); });
    await atDoor(page); await settle(page, 700);
    const b = await beside(page), line = await page.evaluate(() => (document.querySelector(".si-door [data-signin-why]") || {}).textContent || "");
    const onDisk = titleNow(c2);
    await signIn(page); await toCatalog(page);
    const ed = await page.evaluate((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]'), q = w && w.querySelector('input.field[data-f="title"][data-l="en"]'); return q ? q.value : ""; }, c1);
    await S.saveCard(dir, c2, { title: { en: "Opening hours" } });
    if (b.length || line !== words || onDisk !== "Hours " + why || ed !== "Berth held") bad[why] = { b, line, onDisk, ed };
    await page.close();
  }
  const pl = await boot(browser, "pl");
  LIC = ENDED("ended"); await heard(pl, "onLicenceChanged"); await atDoor(pl); await settle(pl);
  const polish = flat(await pl.evaluate(() => (document.querySelector(".si-door [data-signin-why]") || {}).textContent || ""));
  if (polish !== "Logowanie na tym komputerze zostało zakończone. Praca jest tu nadal, zachowana dla konta, które było zalogowane.") bad.pl = polish;
  await pl.close();
  check(id, !Object.keys(bad).length, "a sign-in ended from elsewhere leaves the door alone with its sentence, an edit on its way on disk and the editor back after the sign-in", bad);
});
leg("so19", async (id) => {
  const page = await boot(browser);
  LIC = ENDED("ended"); await heard(page, "onLicenceChanged"); await atDoor(page); await settle(page);
  const out = await beside(page);
  LISTED = [{ dir: dir + "-quay", name: "Quay" }];
  LIC = IN; await heard(page, "onLicenceChanged");
  await page.waitForFunction(() => !document.querySelector(".si-door"), { timeout: 3000 }).catch(() => {}); await settle(page, 400);
  const r = await ready(page), rail = await page.evaluate(() => (document.querySelector('#rail [data-act="home"][data-v="overview"]') || { classList: { contains: () => false } }).classList.contains("on"));
  await act(page, "home", "library"); await settle(page, 400);
  const quay = await page.evaluate(() => /Quay/.test(document.querySelector("#main").textContent));
  check(id, !out.length && r.screen === "projects" && rail && quay, "let back in by a renewal, the person lands on the Overview with the list as it now stands", { out, r, rail, quay });
  await page.close();
});
leg("so20", async (id) => {
  const page = await boot(browser), high = () => page.evaluate(() => document.querySelector("#topline").getBoundingClientRect().height), at = {};
  at.catalog = await high();
  await act(page, "to-projects"); await settle(page, 300); at.overview = await high();
  await account(page); at.settings = await high();
  await outside(page); at.door = await high();
  check(id, at.door === at.overview && at.door === at.catalog && at.door === at.settings, "the bar under the band keeps one height, the door's included", at);
  await page.close();
});
leg("so21", async (id) => {
  const page = await boot(browser);
  await act(page, "to-projects"); await settle(page, 300);
  LIC = STOPPED; await heard(page, "onLicenceChanged"); await act(page, "to-projects"); await atDoor(page); await settle(page);
  await heard(page, "onRelayLapse"); await settle(page, 400);
  const door = await page.evaluate(() => !!document.querySelector("#main > .si-door"));
  LIC = IN; await heard(page, "onLicenceChanged"); await settle(page, 400);
  const back = await page.evaluate(() => !document.querySelector("#main > .si-door") && !!document.querySelector("#main .pad.ov"));
  check(id, door && back, "a late answer paints nothing over the door of a stopped Studio, and the Overview is there again once it works", { door, back });
  await page.close();
});
leg("so22", async (id) => {
  const page = await boot(browser);
  const said = () => page.evaluate(() => (document.querySelector("#main [data-err]") || {}).textContent || "");
  /* true where the window goes: nothing prevented it */
  const close = async () => { const goes = await page.evaluate(() => dispatchEvent(new Event("beforeunload", { cancelable: true }))); await settle(page, 700); return goes; };
  REFUSED = "program";
  await renameTyped(page, c2, "Hours refused"); await page.keyboard.press("Enter"); await settle(page, 700);
  await account(page);
  const before = await said();
  const held = { goes: await close(), sent: called("close").length, said: await said() };
  const goes = await close();
  check(id, before === "" && !held.goes && held.sent === 0 && held.said.indexOf(NO_SAVE) >= 0 && goes,
    "a close held by a refusal whose sentence was cleared says it again; the next close goes", { before, held, goes });
  await page.close();
});
/* Another account signed in: the shell still holds the first person, and its switch waits for their editors. */
const OTHER = () => Object.assign({}, LIC, { switching: true, restarts: true });
const atDoorSignIn = async (page) => { await tap(page, '.si-door [data-act="lic-signin"][data-v="google"]'); await settle(page, 500); };
const switchWords = async (page) => ({ h: flat(await T(page, "Restart Studio to use another account?")), p: flat(await T(page, "Unsaved changes in “{TITLE}” will be lost.", { TITLE: "Berth ready" })),
  acts: ["cover-close=" + await T(page, "Cancel"), "studio-close-go=" + await T(page, "Restart")] });
const asksSwitch = (ask, w) => !!ask && flat(ask.h) === w.h && flat(ask.p) === w.p && J(ask.acts.map(flat)) === J(w.acts.map(flat)) && ask.focus === "cover-close";
/* What the page hands the shell as Studio restarts for another account: every unsaved editor's typing, by its catalog. */
const asideNow = (page) => page.evaluate(() => (window.STUDIO_HOLD && window.STUDIO_HOLD.aside ? window.STUDIO_HOLD.aside() : null));
/* The next account's start, and the first person's start with the typing handed back: the editor each finds. */
async function aftersOf(aside) {
  const forB = await boot(browser), none = await editorNow(forB, c1);
  await forB.close();
  const forA = await boot(browser, "en", aside);
  await forA.waitForFunction((x) => !!document.querySelector('.edw[data-card="' + x + '"]:not([hidden])'), { timeout: 5000 }, c1).catch(() => {});
  await settle(forA, 300);
  const ed = await editorNow(forA, c1);
  await forA.close();
  return { none, ed };
}
leg("so23", async (id) => {
  const page = await boot(browser);
  await editorOpen(page, c1, "Berth held");
  LIC = ENDED("ended"); await heard(page, "onLicenceChanged"); await atDoor(page); await settle(page);
  INS = OTHER; await atDoorSignIn(page);
  const ask = await cover(page), told = called("accountSwitch"), aside = await asideNow(page);
  await page.close();
  const { none, ed } = await aftersOf(aside);
  check(id, !ask && !told.length && Array.isArray(aside) && J(aside).indexOf("Berth held") >= 0 && !none && !!ed && ed.title === "Berth held" && ed.dirty && ed.seen,
    "another account at the door over the first person's editor asks nothing; the typing goes to the shell, the next account finds no editor, and the first person back finds it as it was", { ask, told, aside: J(aside).slice(0, 200), none, ed });
});
leg("so24", async (id) => {
  const page = await boot(browser);
  await editorOpen(page, c1, "Berth held");
  LIC = Object.assign({}, LIC, { switching: "refused", restarts: true }); await heard(page, "onLicenceChanged"); await settle(page, 600);
  const ask = await cover(page), told = called("accountSwitch"), unsaved = called("editorsUnsaved").pop(), ed = await editorNow(page, c1);
  check(id, !ask && J(told) === J(['accountSwitch:"go"']) && unsaved !== "editorsUnsaved:false" && !!ed && ed.title === "Berth held" && ed.dirty,
    "a switch the shell held while nothing waits on the page goes on at once: no question over the editor, the shell told once, and no editor dropped", { ask, told, unsaved, ed });
  await page.close();
});
leg("so25", async (id) => {
  const page = await boot(browser), managed = { policy: { managed: true, shared: false, personal: false, provider: "", tenant: "", contact: "" } };
  LIC = Object.assign({}, IN, managed); await heard(page, "onLicenceChanged");
  await editorOpen(page, c1, "Berth held");
  LIC = Object.assign(ENDED("role"), managed); await heard(page, "onLicenceChanged"); await atDoor(page); await settle(page);
  INS = OTHER; await atDoorSignIn(page);
  const ask = await cover(page), told = called("accountSwitch"), aside = await asideNow(page);
  check(id, !ask && !told.length && Array.isArray(aside) && J(aside).indexOf("Berth held") >= 0, "a managed computer's next person is asked nothing, and the last one's typing goes to the shell the same way", { ask, told, aside });
  await page.close();
});
leg("so28", async (id) => {
  const first = await boot(browser);
  await editorOpen(first, c1, "Berth held");
  const mine = await asideNow(first);
  await first.close();
  const gone = path.join(root, "Gone catalog"), here = (mine || [])[0] || null;
  const handed = here ? [{ dir: gone, w: JSON.parse(J(here.w).replace(/Berth held/g, "Gone typed")) }, here] : null;
  const a = await boot(browser, "en", handed);
  await a.waitForFunction((x) => !!document.querySelector('.edw[data-card="' + x + '"]:not([hidden])'), { timeout: 5000 }, c1).catch(() => {});
  for (let i = 0; i < 30 && J(ASIDE).indexOf("Berth held") >= 0; i++) await sleep(100);
  const ed = await editorNow(a, c1), kept = J(ASIDE);
  await a.close();
  const b = await boot(browser, "en", ASIDE);
  await settle(b, 600);
  const again = await editorNow(b, c1), still = J(ASIDE);
  await b.close();
  check(id, !!handed && !!ed && ed.title === "Berth held" && ed.dirty && kept.indexOf("Gone typed") >= 0 && kept.indexOf("Berth held") < 0 && !again && still.indexOf("Gone typed") >= 0,
    "typing whose catalog's folder is gone stays with the shell through a quit and is handed over again; the rest comes back once", { ed, kept: kept.slice(0, 120), again, still: still.slice(0, 120) });
});
const PASTED = "Parking\nParking is free for two hours.";
/** Text put into the Import page's box as typing puts it, the catalog in front. */
async function pasted(page) {
  await act(page, "import");
  await page.waitForSelector("#imText", { timeout: 5000 });
  await page.focus("#imText");
  await page.evaluate((w) => document.execCommand("insertText", false, w), PASTED);
  await settle(page, 900);
}
const boxNow = async (page) => { await act(page, "import"); await settle(page, 400); return page.evaluate(() => (document.querySelector("#imText") || {}).value || ""); };
const keptNow = () => called("editorsKept").pop() || "";
leg("so29", async (id) => {
  const page = await boot(browser);
  await pasted(page);
  await account(page);
  const had = keptNow();
  CALLS.length = 0;
  await signOut(page);
  const ask = await cover(page), outs = called("licenceSignOut").length;
  await atDoor(page); await settle(page, 900);
  const after = called("editorsKept");
  await signIn(page); await tap(page, '#tabs [data-act="to-project"]'); await settle(page, 600);   /* the tab may stand on the Import page */
  const box = await boxNow(page);
  check(id, !ask && outs === 1 && had.indexOf("Parking") >= 0 && after.every((c) => c.indexOf("Parking") >= 0) && box === PASTED,
    "Sign out over a pasted import asks nothing, and the import is kept, for the shell and on the page", { ask, outs, had: had.slice(0, 80), after: after.map((c) => c.slice(0, 80)), box });
  await page.close();
});
leg("so30", async (id) => {
  const page = await boot(browser);
  await pasted(page);
  CALLS.length = 0;
  await outside(page); await settle(page, 900);
  const after = called("editorsKept");
  await signIn(page); await tap(page, '#tabs [data-act="to-project"]'); await settle(page, 600);   /* the tab may stand on the Import page */
  const box = await boxNow(page);
  check(id, box === PASTED && after.every((c) => c.indexOf("Parking") >= 0),
    "a sign-out from outside keeps a pasted import, for the shell and on the page", { box, after: after.map((c) => c.slice(0, 80)) });
  await page.close();
});
leg("so26", async (id) => {
  const page = await boot(browser);
  await editorOpen(page, c1, "Berth held");
  await account(page); await signOut(page);
  await page.evaluate((x) => { document.querySelector('#dlg [data-act="studio-close-go"]').click();
    const f = document.querySelector('.edw[data-card="' + x + '"] input.field[data-f="title"][data-l="en"]'); f.value = "Berth again"; f.dispatchEvent(new Event("input", { bubbles: true })); }, c1);
  await settle(page, 500);
  const again = await cover(page), asked = called("licenceSignOut").length;
  await tap(page, '#dlg [data-act="studio-close-go"]'); await atDoor(page); await settle(page);
  const outs = called("licenceSignOut").length;
  check(id, !!again && again.h === await T(page, "Sign out of Etiuda Studio?") && asked === 0 && outs === 1, "an editor changed after Sign out's question was confirmed is asked about again before the shell is", { again, asked, outs });
  await page.close();
});
leg("so27", async (id) => {
  const bad = {}, main = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const part = (from, to) => { const i = main.indexOf(from), j = main.indexOf(to, i); if (i < 0 || j < 0) throw new Error("the shell has no " + from); return main.slice(i, j); };
  const factsTyped = async (page, stuck) => { NOFACTS = stuck || true; await tap(page, '[data-act="section"][data-v="facts"]'); await page.waitForSelector("textarea[data-facts]", { timeout: 5000 });
    await page.focus("textarea[data-facts]"); await page.keyboard.type("Pump closes at nine", { delay: 4 }); };
  const factsNow = async (page) => { await tap(page, '[data-act="section"][data-v="facts"]'); await settle(page); return page.evaluate(() => (document.querySelector("textarea[data-facts]") || {}).value || ""); };
  const asked = (page) => page.evaluate(() => { const d = document.querySelector("#scrim:not([hidden]) #dlg"); return d ? { h: (d.querySelector("h2") || {}).textContent, said: (d.querySelector("[data-err]") || {}).textContent || "" } : null; });
  const restart = async (page) => { await tap(page, '#dlg [data-act="studio-close-go"]'); await settle(page, 600); };
  const SLOW = "Some changes are still being saved, and Studio restarts by itself once they are. Clicking Restart does not wait, and changes not yet saved will be lost.";
  /* The shell's switch over a page: `out.unsaved` is the page's word that an editor holds changes, `out.kept` the editors' typing the shell writes. */
  const shellOver = (run, out, ms) => {
    const win = { isDestroyed: () => false, get etiudaEditorsUnsaved() { return !!out.unsaved; }, webContents: { executeJavaScript: run } };
    return new Function("theWindow", "relaunchAfterReset", "licenceSignal", "HIDE_WAIT_MS", "typingKept", "let verbsRunning = 0; const chosen = { every: () => true };\n" + part("const keptPicks =", "answer(\"studio:editors-kept\"") + part("async function askPage(", "const HIDE_WAIT_MS") + part("async function pageFlushed(", "function goAway(")
      + part("let accountSwitch = null;", "/* A switch not made is dropped") + "accountSwitch = { home: \"\", landed: true }; return { goes: switchGoes, held: switchHeld };")(win, () => { out.exits++; }, () => { out.signals++; }, ms,
      { put: (list) => { out.kept = JSON.parse(J(list)); return true; } });
  };
  const typedKept = (out) => J(out.kept || null).indexOf("Berth held") >= 0;
  {
    const page = await boot(browser), out = { exits: 0, signals: 0 }, shell = shellOver((src) => page.evaluate(src), out, 15000);
    await factsTyped(page);
    await shell.goes();
    const first = { exits: out.exits, signals: out.signals, switching: shell.held() };
    LIC = Object.assign({}, LIC, { switching: shell.held() }); await heard(page, "onLicenceChanged"); await settle(page, 400);
    const ask = await asked(page), kept = await page.evaluate(() => (document.querySelector("textarea[data-facts]") || {}).value || "");
    await restart(page);
    const told = called("accountSwitch");
    await shell.goes(true);
    if (first.exits !== 0 || first.signals !== 1 || !first.switching || !ask || ask.h !== await T(page, "Restart Studio to use another account?") || ask.said.length < 20 || kept !== "Pump closes at nine"
      || J(told) !== J(['accountSwitch:"go"']) || out.exits !== 1) bad.shell = { first, ask, kept, told, exits: out.exits };
    await page.close();
  }
  {
    /* The shell's flush refused (`refused`) over an editor: the question says the refusal and names no editor as lost. */
    const page = await boot(browser);
    await editorOpen(page, c1, "Berth held");
    await factsTyped(page); await settle(page, 600);
    const lost = flat(await T(page, "Unsaved changes in “{TITLE}” will be lost.", { TITLE: "Berth held" }));
    LIC = Object.assign({}, LIC, { switching: "refused", restarts: true }); await heard(page, "onLicenceChanged"); await settle(page, 400);
    const ask = await asked(page), all = flat(await page.evaluate(() => (document.querySelector("#scrim:not([hidden]) #dlg") || {}).textContent || ""));
    const first = called("accountSwitch").length, unsaved = called("editorsUnsaved").pop();
    await tap(page, "#scStay"); await settle(page, 300);
    const kept = await factsNow(page);
    LIC = Object.assign({}, LIC, { switching: "refused", restarts: true }); await heard(page, "onLicenceChanged"); await settle(page, 400);
    await restart(page);
    const told = called("accountSwitch"), after = called("editorsUnsaved").pop();
    if (!ask || ask.said.length < 20 || all.indexOf(lost) >= 0 || first !== 0 || unsaved !== "editorsUnsaved:true" || kept !== "Pump closes at nine"
      || J(told) !== J(['accountSwitch:"stay"', 'accountSwitch:"go"']) || after === "editorsUnsaved:false") bad.page = { ask, all, first, unsaved, kept, told, after };
    await page.close();
  }
  /* A save that has not answered, pressed over and left to land. Last, as what lands stays in the catalog. */
  for (const how of ["pressed", "landed", "typed"]) {
    const press = how === "pressed", typed = how === "typed";
    const page = await boot(browser), out = { exits: 0, signals: 0, unsaved: typed }, shell = shellOver((src) => page.evaluate(src), out, 1500);
    let lands; const stuck = new Promise((r) => { lands = r; });
    if (typed) await editorOpen(page, c1, "Berth held");
    await factsTyped(page, stuck);
    await shell.goes();
    const first = { exits: out.exits, signals: out.signals, switching: shell.held() };
    LIC = Object.assign({}, LIC, { switching: shell.held() }); await heard(page, "onLicenceChanged"); await settle(page, 400);
    const ask = await asked(page), words = await T(page, SLOW), early = called("accountSwitch").length;
    if (press) await restart(page); else { lands(); await settle(page, 900); }
    const told = called("accountSwitch"), left = await asked(page), unsaved = called("editorsUnsaved").pop();
    await shell.goes(true);
    if (first.exits !== 0 || first.signals !== 1 || !first.switching || !ask || ask.said !== words || early !== 0 || J(told) !== J(['accountSwitch:"' + (press ? "now" : "go") + '"'])
      || left || out.exits !== 1 || typedKept(out) !== typed || (typed && unsaved === "editorsUnsaved:false")) bad[how] = { first, ask, early, told, left, unsaved, exits: out.exits, kept: J(out.kept || null).slice(0, 160) };
    await page.close(); lands();
  }
  /* A page that does not hand its editors' typing over holds the switch, as a refused save does. */
  {
    const page = await boot(browser), out = { exits: 0, signals: 0, unsaved: true };
    await editorOpen(page, c1, "Berth held");
    const shell = shellOver((src) => (/\.aside\b/.test(src) ? Promise.resolve("no") : page.evaluate(src)), out, 1500);
    await shell.goes();
    if (out.exits !== 0 || out.signals !== 1 || shell.held() !== "refused" || typedKept(out)) bad.handover = { exits: out.exits, signals: out.signals, held: shell.held() };
    await page.close();
  }
  const gone = { exits: 0, signals: 0 };
  await shellOver(() => Promise.reject(new Error("gone")), gone, 1500).goes();
  if (gone.exits !== 1) bad.gone = gone;
  check(id, !Object.keys(bad).length, "Quick facts the disk refuses hold a waiting switch once: no restart, the text and the editor still there, the refusal in the question; the next Restart goes ahead; "
    + "the editors' typing goes to the shell's store before it restarts, and a page that does not hand it over holds the switch", bad);
});

let ran = 0;
try {
  for (const [id, fn] of LEGS) {
    if (ONLY && ONLY !== id) continue;
    ran++;
    try { await fn(id); } catch (e) { check(id, false, "could not run: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ")); }
  }
  if (!ONLY) check("soE", !errs.length, "no page error", errs);
} finally {
  await browser.close().catch(() => {});
  server.close();
}
/* ---- each line put wrong turns its leg red, in a scratch copy of the tree -------------------------------------------------------- */
const PLANTS = [
  { mark: "so-door-alone", leg: "so1", line: "    if (false) void 0;" },
  { mark: "so-signal-door", leg: "so1", line: "    void 0;" },
  { mark: "so-door-cover", leg: "so2", line: "    void 0;" },
  { mark: "so-door-keys", leg: "so3", line: "    void 0;" },
  { mark: "so-door-acts", leg: "so3", line: "    void OUT_ACTS;" },
  { mark: "so-menu", leg: "so4", line: "    void 0;" },
  { mark: "up-about-out", leg: "so4", line: "      void 0;" },
  { mark: "so-door-keeps", leg: "so5", line: "      void 0;" },
  { mark: "so-in-list", leg: "so19", line: "    void loadProjects;" },
  { mark: "so-out-door", leg: "so18", line: "    const out = \"\";" },
  { mark: "so-out-why", leg: "so18", line: "    const why = \"\";" },
  { mark: "so-back-signal", leg: "so19", line: "    const door = false;" },
  { mark: "so-bar-high", leg: "so20", rel: "ui/index.html", line: "" },
  { mark: "so-door-late-stopped", leg: "so21", line: "      const stands = false;" },
  { mark: "so-editors-ask", leg: "so7", line: "      void 0;" },
  { mark: "so-ask-words", leg: "so7", line: "    return \"<h2>\" + esc(quit ? T(\"Quit Etiuda Studio?\")" },
  { mark: "so-drop-confirmed", leg: "so8", line: "    void 0;" },
  { mark: "so-refused-holds", leg: "so10", line: "      const holds = false && gone;" },
  { mark: "so-refusal-holds", leg: "so16", line: "      const refused = false;" },
  { mark: "so-refusal-said", leg: "so16", line: "        void refusalAgain;" },
  { mark: "sw-ask", leg: "so27", rel: "ui/app.js", line: "" },
  { mark: "sw-stay-told", leg: "so27", rel: "ui/app.js", line: "" },
  { mark: "sw-names-none", leg: "so27", rel: "ui/app.js", line: "    const list = edUnsavedAll();" },
  { mark: "es-aside", leg: "so23", rel: "ui/app.js", line: "" },
  { mark: "es-back", leg: "so23", rel: "ui/app.js", line: "    void edOpenTag;" },
  { mark: "es-back-due", leg: "so28", rel: "ui/app.js", line: "" },
  { mark: "sw-refused", leg: "so27", rel: "shell/main.js", line: "" },
  { mark: "sw-sends-first", leg: "so27", rel: "ui/app.js", line: "" },
  { mark: "sw-aside-holds", leg: "so27", rel: "shell/main.js", line: "  if (!Array.isArray(list)) return true;" },
  { mark: "sw-lands", leg: "so27", rel: "ui/app.js", line: "    coverCancel();" },
  { mark: "so-changed-asks", leg: "so26", rel: "ui/app.js", line: "" },
  { mark: "so-close-said", leg: "so22", line: "      void refusalAgain;" },
  { mark: "so-hold-back", leg: "so17", line: "    void 0;" },
  { mark: "so-door-late", leg: "so13", line: "    void 0;" },
  { mark: "so-door-home", leg: "so13", line: "      S.open = null; S.screen = \"projects\"; S.home = \"overview\"; S.unopened = null;" },
].map((p) => Object.assign({ rel: "ui/app.js" }, p));
if (!ONLY) copyPlants({ root: ROOT, self: SELF, label: "signed-out", onlyVar: "SIGNED_OUT_ONLY", check, skip, timeout: 240000, plants: PLANTS });
const EXPECTED = ONLY ? ran : LEGS.length + 1 + PLANTS.length + 1;
check("so0", checks + skipped === EXPECTED && ran === (ONLY ? 1 : LEGS.length), "every leg ran: " + (checks + skipped) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
dropScratch(SCRATCH, "signed-out");
process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + " expected=" + (EXPECTED + 1) + "\n");
process.exitCode = fails ? 1 : 0;
