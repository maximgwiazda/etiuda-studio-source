/* A REPLY OR A CATEGORY CARRIED IN THE REPLIES LIST LANDS WHERE THE HAND LEFT IT, AND NOWHERE ELSE: node tests/replies-carry.mjs
 *
 * gate-kind: node
 *
 * Replies and Categories are one list: each category a parent row, its replies under it. A reply takes a place among its
 * category's replies, or goes to another category, by Alt and an arrow, its menu's Move up and Move down, or carried by the
 * pointer; a category takes its place among the categories the same ways. Each is one change with one Undo, and nothing else in
 * the file moves.
 *
 * Headless Chrome on ui/index.html served over a local port, its bridge answered by the real module over a scratch catalog
 * (src/studio.mjs), every word invented; 1440 by 900, reduced motion. Presses are the pointer's own (puppeteer's mouse).
 *
 *   rc1 Alt+Down on a reply: one place down in its category, the other replies and every category where they were; the Undo
 *       puts the file back byte for byte
 *   rc2 a reply carried onto another category's row lands at that category's end, its own category one shorter, nothing else moved
 *   rc3 a reply carried between two replies of another category stands between them; two replies ticked are carried together,
 *       in their order
 *   rc4 a category carried below another, and Alt+Up on a category: the categories' order changes, the replies stay in theirs,
 *       and one Undo each puts the file back
 *   rc5 Escape while carrying puts the row back: nothing written; a press released where it began moves nothing
 *   rc6 while the replies are sorted, Alt+Down writes nothing and the menu's Move down is greyed with the reason
 *   rc7 a reply saved in its editor: the heading, its row and its category say at once what now lacks a text and what waits to be
 *       published, with no strip over the heading and the field being typed in left as it was; a category renamed waits too
 *   rc8 after a Save that makes a finding, and one that mends it, the line at the list's foot counts the findings Review counts, and
 *       says the same when the list is drawn again
 *   rc9 a Save of a missing text leaves the line about a synced folder standing, alone over the list
 *   rc10 with a search in the bar, a category's Next goes to the next category the list shows, and is off at the last
 *   rc11 the sorted column says so on its heading cell, up and then down, no other cell and no button does, and the third press ends it
 *   rc12 with a filter on and two replies ticked, a Save that takes one out of the list: the bar says at once that one is not shown
 *   rc13 a Save leaves the keyboard where it stood: on a filter chip, Fold all, New category, or a row's box or pencil
 *   rc14 a title begun in a row before a Save of that reply answers is kept, field and words, and Enter then saves it
 *   rc15 a retired reply the list does not show is stepped past: Move up and Alt+Down always change what is seen, and the first
 *       reply shown has Move up greyed
 *   rc16 in Polish at 900 by 560 a category's count gives way by losing its word, the number after its name, and both of its
 *        chips stand whole
 *
 * RC_ONLY=<leg> runs one leg.
 *
 * WHAT IT CANNOT SEE: the real window, which is the window legs'. Node only, no Electron window.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { publishFull } from "../src/publish.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "replies-carry");
const ONLY = process.env.RC_ONLY || "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

const LEGS = ["rc1", "rc2", "rc3", "rc4", "rc5", "rc6", "rc7", "rc8", "rc9", "rc10", "rc11", "rc12", "rc13", "rc14", "rc15", "rc16", "rc17"];
let checks = 0, fails = 0;
function check(id, ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (ok || detail === undefined ? "" : ": " + JSON.stringify(detail).slice(0, 3000)) + "\n");
}
const held = (f) => Object.keys(f).length > 0 && Object.values(f).every((v) => v === true);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---- the tree served read-only ----------------------------------------------------------------------------------------------- */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml",
  ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(String(req.url || "/").split("?")[0]).replace(/^\/+/, "");
  const file = path.resolve(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end(); return; }
  res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream");
  res.setHeader("cache-control", "no-store");
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL_PAGE = "http://127.0.0.1:" + server.address().port + "/ui/index.html";

/* ---- the catalog: three categories, two languages, seven replies --------------------------------------------------------------- */
clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const dir = (await S.newProject(root, "Quayside", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
await S.openProject(dir);
const moor = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
const tide = (await S.addTag(dir, "shelf", { en: "Tides", pl: "Pływy" })).tag.id;
const fees = (await S.addTag(dir, "shelf", { en: "Fees", pl: "Opłaty" })).tag.id;
const R = {};
for (const [k, shelf, t] of [["m1", moor, "Berth ready"], ["m2", moor, "Berth taken"], ["m3", moor, "Key at the office"],
  ["t1", tide, "Low water"], ["t2", tide, "High water"], ["f1", fees, "Night fee"], ["f2", fees, "Paying by card"]]) {
  R[k] = (await S.addCard(dir, shelf, t, "The " + t.toLowerCase() + " line.")).card.id;
}
const FILE = path.join(dir, "draft.json");
const bytes = () => fs.readFileSync(FILE);
const draft = () => JSON.parse(fs.readFileSync(FILE, "utf8"));
/** The file's order, as the list reads it: each category, its replies in the file's order. */
const shape = () => { const d = draft(); return d.tags.filter((t) => t.kind === "shelf").map((t) => [t.id, d.cards.filter((c) => c.shelf === t.id).map((c) => c.id)]); };
const name = (id) => Object.keys(R).find((k) => R[k] === id) || ({ [moor]: "moor", [tide]: "tide", [fees]: "fees" })[id] || id;
const said = (sh) => sh.map(([t, ids]) => name(t) + ":" + ids.map(name).join(",")).join(" ");

const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
const VERBS = ["addTag", "saveTag", "deleteTags", "moveTag", "moveCards", "saveCard", "undoBulk", "changedSince", "renameTag"];
const ON = { dir, name: "Quayside" };
let CLOUD = "", SLOW = 0, LANG = "en";
const handlers = {
  prefs: async () => ({ theme: "light", lang: LANG, tourSeen: true }),
  projects: async () => ({ root, made: true, projects: [ON] }),
  open: async (d) => {
    const o = await wire(S.openProject(d));
    return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] }, CLOUD ? { cloud: CLOUD } : {});
  },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: "light", lang: LANG, prefs: {}, signIn: [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [ON], on: ON.dir } }),
  licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }),
  teams: async () => ({ ok: true, teams: [] }),
  proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}),
  tour: async () => ({ offered: true, taken: true }), seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}),
};
VERBS.forEach((k) => { handlers[k] = (...a) => wire(S[k](...a)); });
{ const save = handlers.saveCard; handlers.saveCard = async (...a) => { if (SLOW) await sleep(SLOW); return save(...a); }; }

async function boot(browser) {
  const page = await browser.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.exposeFunction("__studio", async (k, args) => {
    const fn = handlers[k];
    if (!fn) return { ok: true };
    try { return await fn(...(args || [])); } catch (e) { return { error: String((e && e.message) || e) }; }
  });
  await page.evaluateOnNewDocument(() => {
    window.STUDIO = new Proxy({}, { get(_t, k) {
      if (typeof k !== "string") return undefined;
      if (/^on[A-Z]/.test(k)) return () => {};
      return (...a) => window.__studio(k, JSON.parse(JSON.stringify(a.map((x) => (x === undefined ? null : x)))));
    } });
  });
  await page.goto(URL_PAGE, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 2, { timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil") && !document.body.classList.contains("e-launch")
    && !document.body.classList.contains("e-launch-out"), { timeout: 20000 }).catch(() => {});
  await sleep(300);
  page.__errs = errs;
  return page;
}
const frames = (page) => page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
const settle = async (page) => { await sleep(500); await frames(page); };
/** A point in a row: `dx` from its left, `fy` of its height down (a half by default). */
async function at(page, sel, dx, fy) {
  const p = await page.evaluate((q, dx, fy) => {
    const e = document.querySelector(q);
    if (!e) return null;
    e.scrollIntoView({ block: "nearest" });
    const r = e.getBoundingClientRect();
    return { x: r.left + dx, y: r.top + r.height * fy };
  }, sel, dx == null ? 120 : dx, fy == null ? 0.5 : fy);
  if (!p) throw new Error("nothing shown for " + sel);
  return p;
}
const rowOf = (id) => '#main .reg tr[data-id="' + id + '"]';
/** The pointer carries the row from one point to another in steps, as a hand does. */
async function carry(page, from, to, o) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  for (let i = 1; i <= 8; i++) { await page.mouse.move(from.x + (to.x - from.x) * i / 8, from.y + (to.y - from.y) * i / 8); await sleep(30); }
  await sleep(120);
  if (o && o.escape) { await page.keyboard.press("Escape"); await sleep(120); }
  await page.mouse.up();
  await settle(page);
}
const pressUndo = async (page) => { await page.evaluate(() => { const b = document.querySelector('#undo [data-act="card-undo"]'); if (b) b.click(); }); await settle(page); };
const focusRow = async (page, id) => { await page.evaluate((q) => { const r = document.querySelector(q); r.focus(); }, rowOf(id)); await sleep(100); };
const alt = async (page, key) => { await page.keyboard.down("Alt"); await page.keyboard.press(key); await page.keyboard.up("Alt"); await settle(page); };
const act = async (page, name, v) => {
  await page.evaluate((n, v) => { const b = document.createElement("button"); b.setAttribute("data-act", n); if (v != null) b.setAttribute("data-v", v);
    b.style.cssText = "position:fixed;left:-99px;top:-99px"; document.body.appendChild(b); b.click(); b.remove(); }, name, v);
  await settle(page);
};

/** The editor of a reply opened by Enter on its row, `put` typed into its fields ("title pl": words), and saved. */
async function saveReply(page, id, put) {
  await page.evaluate(() => { const x = document.querySelector('.edw [data-act="ed-x"]'); if (x) x.click(); });
  await settle(page);
  await page.evaluate((id) => document.querySelector('#main tr[data-id="' + id + '"]').focus(), id);
  await page.keyboard.press("Enter");
  await settle(page);
  for (const [k, words] of Object.entries(put)) {
    const [f, l] = k.split(" ");
    await page.evaluate((l) => { const t = document.querySelector('.edw [data-act="ce-tab"][data-v="' + l + '"]'); if (t) t.click(); }, l);
    await settle(page);
    await page.evaluate((f, l, words) => { const e = document.querySelector('.edw [data-f="' + f + '"][data-l="' + l + '"]'); e.focus(); e.value = words;
      e.dispatchEvent(new Event("input", { bubbles: true })); }, f, l, words);
  }
  await page.evaluate(() => document.querySelector('.edw [data-act="ce-save"]').click());
  await settle(page); await settle(page);
}
/** What the page says of the whole list: the line at its foot, Review's count, the strips over it. */
const says = (page) => page.evaluate(() => {
  const t = (q) => Array.from(document.querySelectorAll(q)).map((e) => e.textContent.replace(/\u00a0/g, " ").trim());
  return { foot: t('#main [data-lede="cards"]').join("|"), review: t('#rail a[data-v="proposals"] .num').join("|"),
    strips: t("#main .strip:not([data-cloud-project])"), cloud: document.querySelectorAll("#main .strip[data-cloud-project]").length };
});

const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
const want = (id) => (!ONLY || ONLY === id);
async function leg(id, fn) {
  if (!want(id)) return;
  try { await fn(); } catch (e) { check(id, false, "threw: " + String((e && e.message) || e).slice(0, 300)); }
}
try {
  await leg("rc1", async () => {
    const page = await boot(browser), f = {}, seen = {};
    const was = bytes();
    await page.mouse.click(...Object.values(await at(page, rowOf(R.m1) + " td.t-title", 20))); await sleep(200);
    await focusRow(page, R.m1);
    await alt(page, "ArrowDown");
    seen.after = said(shape());
    f.moved = seen.after === "moor:m2,m1,m3 tide:t1,t2 fees:f1,f2";
    seen.undo = await page.evaluate(() => { const u = document.querySelector("#undo:not([hidden])"); return u ? u.textContent.replace(/\s+/g, " ").trim() : ""; });
    f.said = /Moved “Berth ready” within “Moorings”\./.test(seen.undo);
    seen.painted = await page.evaluate(() => Array.from(document.querySelectorAll("#main .reg tr[data-k][data-id]")).map((r) => r.getAttribute("data-id")));
    f.painted = seen.painted.join() === [moor, R.m2, R.m1, R.m3, tide, R.t1, R.t2, fees, R.f1, R.f2].join();
    await pressUndo(page);
    f.back = Buffer.compare(bytes(), was) === 0;
    f.clean = page.__errs.length === 0;
    seen.errs = page.__errs;
    await page.close();
    check("rc1", held(f), "Alt+Down moves a reply one place down in its category and nothing else, the Undo bar names it, and its Undo puts the file back byte for byte", { f, seen });
  });
  await leg("rc2", async () => {
    const page = await boot(browser), f = {}, seen = {};
    const was = bytes();
    await carry(page, await at(page, rowOf(R.m2) + " td.t-title", 20), await at(page, rowOf(fees) + " td.cn-c", 60));
    seen.after = said(shape());
    f.moved = seen.after === "moor:m1,m3 tide:t1,t2 fees:f1,f2,m2";
    await pressUndo(page);
    f.back = Buffer.compare(bytes(), was) === 0;
    f.clean = page.__errs.length === 0;
    seen.errs = page.__errs;
    await page.close();
    check("rc2", held(f), "a reply carried onto another category's row lands at its end, nothing else moved, and the Undo puts the file back", { f, seen });
  });
  await leg("rc3", async () => {
    const page = await boot(browser), f = {}, seen = {};
    const was = bytes();
    /* the upper half of Paying by card: the reply stands before it, after Night fee */
    await carry(page, await at(page, rowOf(R.t1) + " td.t-title", 20), await at(page, rowOf(R.f2) + " td.t-title", 40, 0.25));
    seen.one = said(shape());
    f.one = seen.one === "moor:m1,m2,m3 tide:t2 fees:f1,t1,f2";
    await pressUndo(page);
    f.oneBack = Buffer.compare(bytes(), was) === 0;
    /* two ticked, Key at the office and Berth ready, carried by one of them below Low water: in their order, before High water */
    await page.mouse.click(...Object.values(await at(page, rowOf(R.m1) + " td.t-title", 20))); await sleep(150);
    await page.keyboard.down("Control");
    await page.mouse.click(...Object.values(await at(page, rowOf(R.m3) + " td.t-title", 20))); await sleep(150);
    await page.keyboard.up("Control");
    await carry(page, await at(page, rowOf(R.m3) + " td.t-title", 20), await at(page, rowOf(R.t1) + " td.t-title", 40, 0.8));
    seen.two = said(shape());
    f.two = seen.two === "moor:m2 tide:t1,m1,m3,t2 fees:f1,f2";
    await pressUndo(page);
    f.twoBack = Buffer.compare(bytes(), was) === 0;
    f.clean = page.__errs.length === 0;
    seen.errs = page.__errs;
    await page.close();
    check("rc3", held(f), "a reply carried between two replies of another category stands between them; two ticked go together in their order; each Undo puts the file back", { f, seen });
  });
  await leg("rc4", async () => {
    const page = await boot(browser), f = {}, seen = {};
    const was = bytes();
    await act(page, "reg-fold-all");
    /* Moorings carried to the lower half of Tides: after it, before Fees */
    await carry(page, await at(page, rowOf(moor) + " td.cn-c", 60), await at(page, rowOf(tide) + " td.cn-c", 60, 0.85));
    seen.carried = said(shape());
    f.carried = seen.carried === "tide:t1,t2 moor:m1,m2,m3 fees:f1,f2";
    await pressUndo(page);
    f.carriedBack = Buffer.compare(bytes(), was) === 0;
    await focusRow(page, fees);
    await alt(page, "ArrowUp");
    seen.stepped = said(shape());
    f.stepped = seen.stepped === "moor:m1,m2,m3 fees:f1,f2 tide:t1,t2";
    seen.undo = await page.evaluate(() => { const u = document.querySelector("#undo:not([hidden])"); return u ? u.textContent.replace(/\s+/g, " ").trim() : ""; });
    f.said = /Moved the category “Fees”\./.test(seen.undo);
    await pressUndo(page);
    f.steppedBack = Buffer.compare(bytes(), was) === 0;
    f.clean = page.__errs.length === 0;
    seen.errs = page.__errs;
    await page.close();
    check("rc4", held(f), "a category carried below another, and Alt+Up on a category, change the categories' order alone, and each Undo puts the file back", { f, seen });
  });
  await leg("rc5", async () => {
    const page = await boot(browser), f = {}, seen = {};
    const was = bytes();
    await carry(page, await at(page, rowOf(R.m1) + " td.t-title", 20), await at(page, rowOf(fees) + " td.cn-c", 60), { escape: true });
    f.escaped = Buffer.compare(bytes(), was) === 0;
    seen.ghost = await page.evaluate(() => !!document.getElementById("regGhost") || document.documentElement.classList.contains("carrying"));
    f.gone = !seen.ghost;
    const p = await at(page, rowOf(R.m2) + " td.t-title", 20);
    await carry(page, p, { x: p.x + 2, y: p.y + 2 });
    f.still = Buffer.compare(bytes(), was) === 0;
    f.clean = page.__errs.length === 0;
    seen.errs = page.__errs;
    await page.close();
    check("rc5", held(f), "Escape while carrying puts the row back and writes nothing; a press released where it began moves nothing", { f, seen });
  });
  await leg("rc6", async () => {
    const page = await boot(browser), f = {}, seen = {};
    const was = bytes();
    await act(page, "reg-sort", "title");
    await focusRow(page, R.m1);
    await alt(page, "ArrowDown");
    f.still = Buffer.compare(bytes(), was) === 0;
    const p = await at(page, rowOf(R.m1) + " td.t-title", 20);
    await page.mouse.click(p.x, p.y, { button: "right" }); await sleep(300);
    seen.menu = await page.evaluate(() => Array.from(document.querySelectorAll("#ctxMenu .mi")).filter((b) => /Move down/.test(b.textContent))
      .map((b) => ({ off: b.disabled, why: b.title })));
    f.greyed = seen.menu.length === 1 && seen.menu[0].off && seen.menu[0].why === "The replies are sorted or narrowed; the catalog's order shows while they are not.";
    await page.keyboard.press("Escape"); await sleep(150);
    f.clean = page.__errs.length === 0;
    seen.errs = page.__errs;
    await page.close();
    check("rc6", held(f), "while the replies are sorted, Alt+Down writes nothing and the menu's Move down is greyed with the reason", { f, seen });
  });
  await leg("rc8", async () => {
    const page = await boot(browser), f = {}, seen = {};
    const review = async () => { await act(page, "section", "intents"); await act(page, "section", "cards"); return says(page); };
    seen.before = await says(page);
    await saveReply(page, R.m1, { "title en": "Berth taken" });
    seen.made = await says(page); seen.madeDrawn = await review();
    await saveReply(page, R.m1, { "title en": "Berth ready" });
    seen.mended = await says(page); seen.mendedDrawn = await review();
    const n = (x) => +((/(\d+) findings?/.exec(x.foot) || [])[1] || -1);
    f.made = n(seen.made) === n(seen.before) + 1 && String(n(seen.made)) === seen.made.review && seen.madeDrawn.foot === seen.made.foot;
    f.mended = seen.mended.foot === seen.before.foot && seen.mendedDrawn.foot === seen.before.foot;
    f.clean = page.__errs.length === 0; seen.errs = page.__errs;
    await page.close();
    check("rc8", held(f), "after a Save that makes a finding, and one that mends it, the line at the list's foot counts the findings Review counts", { f, seen });
  });
  await leg("rc9", async () => {
    CLOUD = "onedrive";
    const page = await boot(browser), f = {}, seen = {};
    seen.before = await says(page);
    await saveReply(page, R.m1, { "title pl": "Miejsce gotowe", "body pl": "Miejsce jest gotowe." });
    seen.table = await says(page);
    f.strips = seen.before.strips.length === 0 && seen.table.strips.length === 0 && seen.before.cloud === 1 && seen.table.cloud === 1;
    f.clean = page.__errs.length === 0; seen.errs = page.__errs;
    await page.close();
    CLOUD = "";
    check("rc9", held(f), "a Save of a missing text leaves the line about a synced folder standing, alone over the list", { f, seen });
  });
  await leg("rc10", async () => {
    const page = await boot(browser), f = {}, seen = {};
    await page.evaluate(() => { const e = document.getElementById("q"); e.focus(); e.value = "ing"; e.dispatchEvent(new Event("input", { bubbles: true })); });
    await settle(page); await settle(page);
    seen.shown = await page.evaluate(() => Array.from(document.querySelectorAll("#main .reg tr.cat")).map((r) => r.getAttribute("data-id")));
    await page.evaluate((id) => document.querySelector('#main .reg tr.cat[data-id="' + id + '"] [data-act="tw-open"]').click(), moor); await settle(page);
    const steps = () => page.evaluate(() => Array.from(document.querySelectorAll('.edw [data-act="ed-step"]')).map((b) => b.disabled));
    const named = () => page.evaluate(() => (document.querySelector("#tw-name-en") || {}).value);
    seen.first = await steps();
    await page.evaluate(() => document.querySelector('.edw [data-act="ed-step"][data-d="1"]').click()); await settle(page);
    seen.to = await named(); seen.last = await steps();
    f.shown = seen.shown.join() === [moor, fees].join();
    f.step = seen.to === "Fees" && seen.first.join() === "true,false" && seen.last.join() === "false,true";
    f.clean = page.__errs.length === 0; seen.errs = page.__errs;
    await page.close();
    check("rc10", held(f), "with a search in the bar, a category's Next goes to the next category the list shows, and is off at the last", { f, seen });
  });
  await leg("rc11", async () => {
    const page = await boot(browser), f = {}, seen = [];
    const sorted = () => page.evaluate(() => Array.from(document.querySelectorAll("#main .reg [aria-sort]")).map((e) => e.tagName + " " + (e.querySelector(".th") || e).textContent.trim() + " " + e.getAttribute("aria-sort")).join("|"));
    seen.push(await sorted());
    for (let i = 0; i < 3; i++) { await act(page, "reg-sort", "title"); seen.push(await sorted()); }
    f.said = seen.join("; ") === "; TH Reply ascending; TH Reply descending; ";
    f.clean = page.__errs.length === 0;
    await page.close();
    check("rc11", held(f), "the sorted column says so on its heading cell, up and then down, and no other cell and no button does", { f, seen });
  });
  await leg("rc12", async () => {
    const page = await boot(browser), f = {}, seen = {};
    const bar = () => page.evaluate(() => { const b = document.querySelector("#bulk:not([hidden])"); return b ? b.textContent.replace(/\u00a0/g, " ") : ""; });
    await act(page, "await-filter");
    await page.evaluate((a) => a.forEach((q) => document.querySelector(q + " .cbx").click()), [rowOf(R.m2), rowOf(R.t1)]); await settle(page);
    seen.before = await bar();
    await saveReply(page, R.m2, { "title pl": "Miejsce zajęte", "body pl": "Miejsce jest zajęte." });
    seen.after = await bar(); seen.gone = await page.evaluate((q) => !document.querySelector(q), rowOf(R.m2));
    f.bar = seen.gone && /^2 replies selected/.test(seen.before) && !/not shown/.test(seen.before) && /1 of them not shown/.test(seen.after);
    f.clean = page.__errs.length === 0; seen.errs = page.__errs;
    await page.close();
    check("rc12", held(f), "with a filter on and two replies ticked, a Save that takes one out of the list: the bar says at once that one is not shown", { f, seen });
  });
  await leg("rc13", async () => {
    const page = await boot(browser), f = {}, seen = {};
    const at = { chip: '#main [data-act="await-filter"]', fold: '#main [data-act="reg-fold-all"]', add: '#main .rc-head [data-act="tag-new"]',
      box: rowOf(R.m3) + " .cbx", pencil: rowOf(R.m3) + ' [data-act="card-edit"]' };
    await saveReply(page, R.m3, { "body en": "The key is at the office." });
    for (const [k, q] of Object.entries(at)) {
      await page.evaluate((words) => { const e = document.querySelector('.edw [data-f="body"][data-l="en"]'); e.value = words; e.dispatchEvent(new Event("input", { bubbles: true })); }, "The key, " + k + ".");
      await page.evaluate((q) => document.querySelector(q).focus(), q);
      const stood = await page.evaluate((q) => { document.querySelector(q).__was = true; return document.activeElement === document.querySelector(q); }, q);
      await page.evaluate(() => document.querySelector('.edw [data-act="ce-save"]').click());
      await settle(page); await settle(page);
      seen[k] = await page.evaluate((q) => ({ on: document.activeElement === document.querySelector(q), at: document.activeElement.outerHTML.slice(0, 80) }), q);
      f[k] = stood && seen[k].on && draft().cards.find((c) => c.id === R.m3).body.en === "The key, " + k + ".";
    }
    f.clean = page.__errs.length === 0; seen.errs = page.__errs;
    await page.close();
    check("rc13", held(f), "a Save leaves the keyboard where it stood: on a filter chip, Fold all, New category, or a row's box or pencil", { f, seen });
  });
  await leg("rc14", async () => {
    const page = await boot(browser), f = {}, seen = {};
    await saveReply(page, R.m3, { "body en": "The key is by the door." });
    await page.evaluate(() => { const e = document.querySelector('.edw [data-f="body"][data-l="en"]'); e.value = "The key is on the hook."; e.dispatchEvent(new Event("input", { bubbles: true })); });
    SLOW = 1500;
    await page.evaluate(() => document.querySelector('.edw [data-act="ce-save"]').click());
    await focusRow(page, R.m3); await page.keyboard.press("F2"); await sleep(150);
    await page.keyboard.down("Control"); await page.keyboard.press("a"); await page.keyboard.up("Control");
    await page.keyboard.type("Key on the hook");
    const field = () => page.evaluate((q) => { const e = document.querySelector(q + " [data-naming]"), i = e && (e.matches("input") ? e : e.querySelector("input")); return i ? { v: i.value, on: document.activeElement === i } : null; }, rowOf(R.m3));
    seen.begun = await field(); seen.saved0 = draft().cards.find((c) => c.id === R.m3).body.en;
    await sleep(2000); SLOW = 0;
    seen.kept = await field(); seen.saved1 = draft().cards.find((c) => c.id === R.m3).body.en;
    f.kept = !!seen.begun && seen.saved0 !== seen.saved1 && seen.saved1 === "The key is on the hook." && !!seen.kept && seen.kept.v === "Key on the hook" && seen.kept.on;
    await page.keyboard.press("Enter"); await sleep(900); await settle(page);
    seen.title = draft().cards.find((c) => c.id === R.m3).title.en;
    f.saved = seen.title === "Key on the hook";
    f.clean = page.__errs.length === 0; seen.errs = page.__errs;
    await page.close();
    check("rc14", held(f), "a title begun in a row before a Save of that reply answers is kept, field and words, and Enter then saves it", { f, seen });
  });
  await leg("rc17", async () => {
    const f = {}, seen = {};
    await S.addTag(dir, "request", { en: "Where is my berth", pl: "Gdzie jest moje miejsce" });
    const page = await boot(browser);
    const read = () => page.evaluate(() => {
      const n = (q) => document.querySelectorAll(q).length, t = (q) => Array.from(document.querySelectorAll(q)).map((e) => e.textContent.replace(/\u00a0/g, " ").trim());
      return { chips: t("#main .fchip .fl"), dots: n("#main tr .pd"), marks: n("#main tr .st.new"), facts: t("#main .cfx").filter((x) => /to publish/i.test(x)), rows: n("#main tr.pick") };
    });
    const waiting = async (chip) => { await page.evaluate((q) => document.querySelector(q).click(), chip); await settle(page); return read(); };
    const bare = (r) => r.dots === 0 && r.marks === 0 && r.facts.length === 0;
    const counted = (r) => r.chips.some((c) => /^Changes to publish: \d+$/.test(c));
    seen.replies = await read();
    seen.filtered = await waiting('#main [data-act="reg-waiting"]');
    await page.evaluate((q) => document.querySelector(q).focus(), rowOf(R.t1));
    await page.keyboard.press("Enter"); await settle(page);
    seen.head = await page.evaluate(() => { const w = document.querySelector(".edw"); return w.classList.contains("ed-changed") || w.querySelector(".edw-ch").offsetParent !== null; });
    await page.evaluate(() => { const x = document.querySelector('.edw [data-act="ed-x"]'); if (x) x.click(); });
    await act(page, "section", "intents");
    seen.scenarios = await read();
    seen.scFiltered = await waiting('#main [data-act="sc-only"][data-v="wait"]');
    f.replies = bare(seen.replies) && counted(seen.replies) && bare(seen.filtered) && seen.filtered.rows >= 7;
    f.head = seen.head === false;
    f.scenarios = bare(seen.scenarios) && counted(seen.scenarios) && bare(seen.scFiltered) && seen.scFiltered.rows === 1;
    f.clean = page.__errs.length === 0; seen.errs = page.__errs;
    await page.close();
    check("rc17", held(f), "a catalog never published marks nothing as new: no dot, no \"new\", no count on a category or in a reply's window, while the counts by the"
      + " Replies and Scenarios titles stand and still show what waits", { f, seen });
  });
  /* this and the legs after it publish, so they are last */
  await leg("rc7", async () => {
    const f = {}, seen = {};
    /* every reply with its Polish, and a revision out: nothing lacks a text and nothing waits */
    for (const id of Object.values(R)) await S.saveCard(dir, id, { title: { pl: "Tytuł " + name(id) }, body: { pl: "Zdanie." } });
    await publishFull({ project: dir, folder: path.join(SCRATCH, "share"), notes: "One." });
    const page = await boot(browser);
    const read = () => page.evaluate((reply, cat) => {
      const words = (e) => (e ? e.textContent.replace(/\u00a0/g, " ") : ""), row = (id) => document.querySelector('#main .reg tr[data-id="' + id + '"]');
      return { chips: Array.from(document.querySelectorAll("#main .rc-head .fchip .fl")).map(words), strips: document.querySelectorAll("#main .pad > .strip").length,
        row: words(row(reply).querySelector(".st.miss")), dot: (row(reply).querySelector(".pd") || { title: "" }).title.replace(/\u00a0/g, " "),
        cat: words(row(cat).querySelector(".cfx")), catDot: !!row(cat).querySelector(".cn .pd") };
    }, R.t1, tide);
    const type = (sel, v) => page.evaluate((q, v) => { const e = document.querySelector(q); e.focus(); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, sel, v);
    const press = async (sel, ms) => { await page.evaluate((q) => document.querySelector(q).click(), sel); await sleep(ms || 500); await frames(page); };
    await sleep(500);
    seen.start = await read();
    f.start = seen.start.chips.length === 0 && !seen.start.row && !seen.start.dot;
    const ed = '.edw[data-card="' + R.t1 + '"]', field = ed + ' textarea[data-f="body"][data-l="pl"]';
    await press(rowOf(R.t1) + ' [data-act="card-edit"]');
    await press(ed + ' [data-act="ce-tab"][data-v="pl"]');
    await type(field, "");
    await page.evaluate((q) => { document.querySelector(q).__was = true; }, field);
    await press(ed + ' [data-act="ce-save"]', 1500);
    seen.lacks = await read();
    /* the editor's head, painted again by the Save, says what the row's dot says */
    const head = (q) => page.evaluate((q) => document.querySelector(q + " .edw-ch").textContent.replace(/\u00a0/g, " "), q);
    seen.head = await head(ed);
    f.head = seen.head === seen.lacks.dot;
    f.lacks = seen.lacks.chips.join("|") === "Changes to publish: 1|No Polish text 1" && seen.lacks.strips === 0 && seen.lacks.row === "No Polish text"
      && seen.lacks.dot === "Changed since rev 1" && /Changes to publish: 1/.test(seen.lacks.cat) && /1 without a text/.test(seen.lacks.cat);
    f.field = await page.evaluate((q) => { const e = document.querySelector(q); return !!e && e.__was === true; }, field);
    await type(field, "Zdanie, i drugie.");
    await press(ed + ' [data-act="ce-save"]', 1500);
    seen.has = await read();
    f.has = seen.has.chips.join("|") === "Changes to publish: 1" && !seen.has.row && !/without a text/.test(seen.has.cat);
    await press(rowOf(tide) + ' [data-act="tw-open"]');
    await type('.edw.ed-front input[data-tw="text"][data-l="en"]', "Tide times");
    await press('.edw.ed-front [data-act="tw-save"]', 1500);
    seen.cat = await read();
    seen.catHead = await head('.edw.ed-front[data-kind="category"]');
    f.catHead = seen.catHead === "Changed since rev 1";
    f.cat = seen.cat.chips.join("|") === "Changes to publish: 2" && seen.cat.catDot;
    f.clean = page.__errs.length === 0;
    seen.errs = page.__errs;
    await page.close();
    check("rc7", held(f), "a reply saved without its Polish is said at once in the heading, on its row and on its category, as lacking a text and waiting to be"
      + " published, with no strip over the heading and the field typed in never drawn again; given its text it lacks nothing; a category renamed waits too; and each editor's head says it in the list's words", { f, seen });
  });
  await leg("rc15", async () => {
    const f = {}, seen = {};
    /* only a published reply can be retired */
    await publishFull({ project: dir, folder: path.join(SCRATCH, "share"), notes: "Out." });
    const was = bytes();
    await S.retireCards(dir, [R.m2]);
    const page = await boot(browser);
    const list = () => page.evaluate((c) => Array.from(document.querySelectorAll('#main .reg tr.pick[data-cat="' + c + '"]')).map((r) => r.getAttribute("data-id")), moor);
    const order = async () => (await list()).map(name).join();
    seen.start = await order();
    await focusRow(page, R.m3);
    await alt(page, "ArrowUp");
    seen.up = await order();
    f.up = seen.start === "m1,m3" && seen.up === "m3,m1";
    await focusRow(page, R.m3);
    await alt(page, "ArrowDown");
    seen.down = await order();
    f.down = seen.down === "m1,m3";
    await page.close();
    fs.writeFileSync(FILE, was);
    await S.retireCards(dir, [R.m1]);
    const second = await boot(browser), held0 = bytes();
    await focusRow(second, R.m2);
    await alt(second, "ArrowUp");
    f.top = Buffer.compare(bytes(), held0) === 0 && !(await second.evaluate(() => document.querySelector("#undo:not([hidden])")));
    f.clean = second.__errs.length === 0;
    seen.errs = second.__errs;
    await second.close();
    fs.writeFileSync(FILE, was);
    check("rc15", held(f), "a retired reply the list does not show is stepped past, and the first reply shown cannot move up", { f, seen });
  });
  await leg("rc16", async () => {
    const f = {}, seen = {};
    for (const id of Object.values(R)) await S.saveCard(dir, id, { title: { pl: "Tytuł " + name(id) }, body: { pl: "Zdanie." } });
    await publishFull({ project: dir, folder: path.join(SCRATCH, "share"), notes: "Narrow." });
    await S.saveCard(dir, R.t1, { body: { pl: "Zdanie zmienione." } });
    await S.saveCard(dir, R.t2, { body: { pl: "" } });
    LANG = "pl";
    const page = await boot(browser);
    await page.setViewport({ width: 900, height: 560, deviceScaleFactor: 1 });
    await settle(page);
    seen.row = await page.evaluate((id) => {
      const row = document.querySelector('#main .reg tr.cat[data-id="' + id + '"]'), num = row.querySelector(".cat-num"), words = row.querySelector(".cf-n");
      const chips = Array.from(row.querySelectorAll(".cf-s .st"));
      /* the words a chip shows are its sentence, or the short form standing in for it */
      const on = (c) => c.querySelector(c.getAttribute("data-at") ? ".sh.f" + c.getAttribute("data-at") : ".tx");
      return { num: num && getComputedStyle(num).display !== "none" ? num.textContent : "", after: !!num && num.previousElementSibling.classList.contains("cat-n"),
        hidden: words.getBoundingClientRect().width <= 1, said: words.textContent.replace(/\u00a0/g, " "),
        shown: chips.map((c) => on(c).textContent.replace(/\s+/g, " ").trim()),
        whole: chips.every((c) => on(c).getBoundingClientRect().right <= c.closest(".cf-s").getBoundingClientRect().right + 0.5
          && [on(c)].concat(Array.from(on(c).querySelectorAll(".p"))).every((p) => p.scrollWidth <= p.clientWidth + 1)) };
    }, tide);
    seen.head = await page.evaluate(() => Array.from(document.querySelectorAll("#main .rc-head .fchip")).map((c) => c.innerText.replace(/\s+/g, " ").trim()));
    f.count = seen.row.num === "2" && seen.row.after && seen.row.hidden && seen.row.said === "2 odpowiedzi";
    f.chips = seen.row.shown.join("|") === "Do publikacji: 2|Braki: 1" && seen.row.whole;
    f.head = seen.head.join("|") === "Do publikacji: 2|Braki: 1";
    f.clean = page.__errs.length === 0;
    seen.errs = page.__errs;
    await page.close();
    LANG = "en";
    check("rc16", held(f), "in Polish at 900 by 560 a category's count gives way by losing its word, the number after its name, and both chips stand whole", { f, seen });
  });
} finally {
  await browser.close();
  server.close();
  dropScratch(SCRATCH);
}
const ran = ONLY ? 1 : LEGS.length;
if (checks !== ran) { process.stdout.write("  FAIL every leg ran: " + checks + " of " + ran + "\n"); fails++; }
process.stdout.write("\n" + (checks - fails) + " of " + checks + " held\n");
process.exit(fails ? 1 : 0);
