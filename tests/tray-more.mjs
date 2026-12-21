/* THE BAR OF THE ROWS SELECTED STANDS ON ONE LINE: node tests/tray-more.mjs
 *
 * gate-kind: node
 *
 * The designer's values: however many replies are selected the bar is one line, the count, how many are not shown with Show, the acts with
 * a button of their own, More for the rest, and Clear.
 *
 * Headless Chrome on ui/index.html served over a local port, its bridge answered by the real module over a scratch catalog
 * (src/studio.mjs), every word invented; 1440 by 900, reduced motion. Layout is read from the page.
 *
 *   tm1 15 replies selected and a search that hides most of them, English and Polish: every part of the bar stands on one line, apart, inside
 *       the window and clear of the corner's buttons
 *   tm2 More opens the rows' menu headed by the count, whole in view over the bar, with the acts that have no button; Escape closes it and
 *       the rows stay selected
 *   tm3 the list scrolled to its end shows its last row whole over the bar
 *
 * TRAY_MORE_ONLY=<leg> runs one leg. WHAT IT CANNOT SEE: the real window. Node only, no Electron window.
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
const SCRATCH = path.join(ROOT, "scratch", "tray-more");
const ONLY = process.env.TRAY_MORE_ONLY || "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

const LEGS = ["tm1", "tm2", "tm3"];
let checks = 0, fails = 0;
function check(id, ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (ok || detail === undefined ? "" : ": " + JSON.stringify(detail).slice(0, 3000)) + "\n");
}
const held = (f) => Object.keys(f).length > 0 && Object.values(f).every((v) => v === true);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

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

clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const made = await S.newProject(root, "Quayside", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
const dir = made.dir;
const moor = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
const R = [];
for (let i = 0; i < 15; i++) {
  /* the last one's title holds a word no other does: a number would also be found in a reply's own random id */
  const t = "Berth number " + (i + 1) + (i === 14 ? " is lantern lit" : " is ready"), p = "Miejsce numer " + (i + 1) + " jest gotowe";
  const id = (await S.addCard(dir, moor, t, "The line " + (i + 1) + ".")).card.id;
  await S.saveCard(dir, id, { title: { pl: p }, body: { pl: "Zdanie " + (i + 1) + "." } });
  R.push(id);
}
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
const VERBS = ["addTag", "saveTag", "deleteTag", "deleteTags", "moveTag", "addCard", "saveCard", "deleteCard", "deleteCards", "retireCard", "retireCards",
  "restoreCard", "duplicateCard", "undoBulk", "undoDelete", "cardHistory", "renameTag"];
let LANG = "en";
const ON = { dir, name: "Quayside" };
const handlers = {
  prefs: async () => ({ theme: "light", lang: LANG, tourSeen: true }),
  projects: async () => ({ root, made: true, projects: [ON] }),
  open: async (d) => {
    const o = await wire(S.openProject(d));
    return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] });
  },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: "light", lang: LANG, signIn: [], providers: [], tour: { offered: true, taken: true },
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
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }, { name: "prefers-color-scheme", value: "light" }]);
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.exposeFunction("__studio", async (k, args) => {
    const fn = handlers[k];
    if (!fn) return { ok: true };
    try { return await fn(...(args || [])); } catch (e) { return { error: String((e && e.message) || e) }; }
  });
  await page.evaluateOnNewDocument(() => {
    try { localStorage.setItem("studio.tourDone", "1"); } catch (e) { /* no storage */ }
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
const act = async (page, name, v) => {
  await page.evaluate((n, v) => { const b = document.createElement("button"); b.setAttribute("data-act", n); if (v != null) b.setAttribute("data-v", v);
    b.style.cssText = "position:fixed;left:-99px;top:-99px"; document.body.appendChild(b); b.click(); b.remove(); }, name, v);
  await sleep(400); await frames(page);
};
/** A press with the pointer on the middle of an element. */
async function press(page, sel) {
  const p = await page.evaluate((q) => {
    const e = document.querySelector(q);
    if (!e) return null;
    const r = e.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, sel);
  if (!p) throw new Error("nothing shown for " + sel);
  await page.mouse.click(p.x, p.y);
  await sleep(250); await frames(page);
}
/** The bar as laid out: each part's box and words, the corner's buttons, the menu. */
const bar = (page) => page.evaluate(() => {
  const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height, text: e.tagName === "SELECT" ? "" : e.textContent.replace(/\u00a0/g, " ").trim() }; };
  const drawn = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  const box = document.querySelector("#bulk:not([hidden])"), menu = document.querySelector("#ctxMenu:not([hidden])");
  return {
    row: box ? r(box) : null,
    parts: box ? Array.from(box.querySelectorAll(":scope > :not(.spacer)")).filter(drawn).map(r) : [],
    discs: Array.from(document.querySelectorAll("#discs:not([hidden]) .disc")).filter((d) => drawn(d) && d.getBoundingClientRect().width > 0 && getComputedStyle(d).opacity !== "0").map(r),
    menu: menu ? { box: r(menu), head: (menu.querySelector(".mi-head") || {}).textContent || "", items: Array.from(menu.querySelectorAll(".mi")).map(r) } : null,
    selected: document.querySelectorAll('#main tr.sel[data-list="cards"]').length,
    view: { w: innerWidth, h: innerHeight },
  };
});
const apart = (a, b) => a.r <= b.l + 0.5 || b.r <= a.l + 0.5 || a.b <= b.t + 0.5 || b.b <= a.t + 0.5;
const noOverlap = (boxes) => boxes.every((x, i) => boxes.every((y, j) => i >= j || apart(x, y)));

const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
const want = (id) => (!ONLY || ONLY === id);
async function leg(id, fn) {
  if (!want(id)) return;
  try { await fn(); } catch (e) { check(id, false, "threw: " + String((e && e.message) || e).slice(0, 300)); }
}
/** Every reply selected, as the table head's box selects them. */
const tickAll = (page) => act(page, "tick-all");
const search = async (page, q) => {
  await page.evaluate((q) => { const e = document.getElementById("q"); e.focus(); e.value = q; e.dispatchEvent(new Event("input", { bubbles: true })); }, q);
  await sleep(700); await frames(page);
};
try {
  await leg("tm1", async () => {
    const f = {}, seen = {};
    for (const lang of ["en", "pl"]) {
      LANG = lang;
      const page = await boot(browser);
      await tickAll(page); await search(page, "lantern");
      const b = await bar(page);
      seen[lang] = b;
      const mid = (x) => (x.t + x.b) / 2, off = b.parts.filter((x) => /14/.test(x.text));
      f[lang + "Parts"] = b.parts.length >= 6 && /15/.test(b.parts[0].text) && off.length === 1;
      f[lang + "Line"] = b.parts.every((x) => Math.abs(mid(x) - mid(b.parts[0])) <= 1.5) && noOverlap(b.parts);
      f[lang + "Inside"] = b.parts.every((x) => x.l >= 0 && x.r <= b.view.w) && b.discs.length >= 3 && b.discs.every((d) => b.parts.every((x) => x.r <= d.l || d.b <= x.t));
      f[lang + "Clean"] = page.__errs.length === 0;
      await page.close();
    }
    LANG = "en";
    check("tm1", held(f), "15 selected, 14 of them not shown, English and Polish: the bar's parts stand on one line, apart, inside the window and clear of the corner's buttons", { f, seen });
  });
  await leg("tm2", async () => {
    const f = {}, seen = {};
    const page = await boot(browser);
    await tickAll(page);
    await press(page, '#bulk [data-act="sel-more"]');
    const b = await bar(page);
    seen.open = b;
    f.head = !!b.menu && b.menu.head.replace(/\u00a0/g, " ") === "15 replies";
    f.items = !!b.menu && ["Duplicate", "Replace in these", "Export replies"].every((w) => b.menu.items.some((x) => x.text === w));
    f.inView = !!b.menu && b.menu.box.t >= 0 && b.menu.box.l >= 0 && b.menu.box.r <= b.view.w && b.menu.box.b <= b.row.t + 12;
    await page.keyboard.press("Escape"); await sleep(200);
    const after = await bar(page);
    f.escape = !after.menu && after.selected === 15;
    f.clean = page.__errs.length === 0;
    await page.close();
    check("tm2", held(f), "More opens the rows' menu headed by the count, whole in view over the bar; Escape closes it and the rows stay selected", { f, seen });
  });
  await leg("tm3", async () => {
    const f = {}, seen = {};
    const page = await boot(browser);
    await page.setViewport({ width: 1100, height: 520, deviceScaleFactor: 1 });
    await tickAll(page);
    seen.last = await page.evaluate(() => {
      const rows = document.querySelectorAll('#main tr[data-list="cards"]'), e = rows[rows.length - 1];
      let p = e; while (p) { p.scrollTop = p.scrollHeight; p = p.parentElement; }
      const a = e.getBoundingClientRect(), b = document.querySelector("#bulk:not([hidden])").getBoundingClientRect();
      return { row: [a.top, a.bottom], bar: b.top };
    });
    f.whole = seen.last.row[1] <= seen.last.bar + 0.5 && seen.last.row[0] > 0;
    await page.close();
    check("tm3", held(f), "the list scrolled to its end shows its last row whole over the bar", { f, seen });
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
