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

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "replies-carry");
const ONLY = process.env.RC_ONLY || "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

const LEGS = ["rc1", "rc2", "rc3", "rc4", "rc5", "rc6"];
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
const VERBS = ["addTag", "saveTag", "deleteTags", "moveTag", "moveCards", "saveCard", "undoBulk", "changedSince"];
const ON = { dir, name: "Quayside" };
const handlers = {
  prefs: async () => ({ theme: "light", lang: "en", tourSeen: true }),
  projects: async () => ({ root, made: true, projects: [ON] }),
  open: async (d) => {
    const o = await wire(S.openProject(d));
    return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] });
  },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: "light", lang: "en", prefs: {}, signIn: [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [ON], on: ON.dir } }),
  licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }),
  teams: async () => ({ ok: true, teams: [] }),
  proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}),
  tour: async () => ({ offered: true, taken: true }), seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}),
};
VERBS.forEach((k) => { handlers[k] = (...a) => wire(S[k](...a)); });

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
} finally {
  await browser.close();
  server.close();
  dropScratch(SCRATCH);
}
const ran = ONLY ? 1 : LEGS.length;
if (checks !== ran) { process.stdout.write("  FAIL every leg ran: " + checks + " of " + ran + "\n"); fails++; }
process.stdout.write("\n" + (checks - fails) + " of " + checks + " held\n");
process.exit(fails ? 1 : 0);
