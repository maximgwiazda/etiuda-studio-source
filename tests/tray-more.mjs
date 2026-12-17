/* THE TICKED BAR SHOWS WHOLE CHIPS AND THEN "+N MORE": node tests/tray-more.mjs
 *
 * gate-kind: node
 *
 * The designer's note: with many replies ticked the bar's name chips overlapped one another until nothing could be read. The bar shows
 * as many whole chips as its row holds, then "+{N} more" ("+{N} więcej"), and that opens the full list over the bar.
 *
 * Headless Chrome on ui/index.html served over a local port, its bridge answered by the real module over a scratch catalog
 * (src/studio.mjs), every word invented; 1440 by 900, reduced motion. Layout is read from the page.
 *
 *   tm1 15 replies ticked, English and Polish: no two chips overlap, each chip stands whole inside the row, and the row ends in
 *       "+{N} more" / "+{N} więcej" with N the chips not shown
 *   tm2 the button opens a list of all 15 ticked, each whole and in view; a cross in it unticks that reply; Escape and a press
 *       elsewhere close it
 *   tm3 few ticked (three): every chip shows and no button stands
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
  const t = "Berth number " + (i + 1) + " is ready", p = "Miejsce numer " + (i + 1) + " jest gotowe";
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
/** The ticked bar as laid out: each chip's box and whether it is drawn, the button, the list. */
const bar = (page) => page.evaluate(() => {
  const box = document.querySelector("#bulk .tr-chips");
  const r = (e) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
  const drawn = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  const chips = Array.from(document.querySelectorAll("#bulk .tr-chips > .tray-chip")).filter(drawn).map((e) => ({ id: e.getAttribute("data-id"), box: r(e) }));
  const more = document.querySelector("#bulk .tr-more");
  const list = document.querySelector("#bulk .tr-list");
  return {
    row: box ? r(box) : null,
    chips,
    all: document.querySelectorAll("#bulk .tr-chips > .tray-chip").length,
    more: more && drawn(more) ? { text: more.textContent.replace(/\u00a0/g, " ").trim(), box: r(more), open: more.getAttribute("aria-expanded") } : null,
    list: list && drawn(list) ? { box: r(list), items: Array.from(list.querySelectorAll(".tray-li")).map((e) => ({ id: e.getAttribute("data-id"), box: r(e) })) } : null,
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
/** Replies ticked all together, as the table head's box ticks them. */
const tickAll = (page) => act(page, "tick-all");
try {
  await leg("tm1", async () => {
    const f = {}, seen = {};
    for (const lang of ["en", "pl"]) {
      LANG = lang;
      const page = await boot(browser);
      await tickAll(page);
      const b = await bar(page);
      seen[lang] = b;
      const w = lang === "en" ? /^\+(\d+) more$/ : /^\+(\d+) więcej$/;
      const m = b.more && w.exec(b.more.text);
      f[lang + "All"] = b.all === 15;
      f[lang + "Some"] = b.chips.length >= 2 && b.chips.length < 15;
      f[lang + "Apart"] = noOverlap(b.chips.map((c) => c.box));
      f[lang + "Whole"] = b.chips.every((c) => c.box.w >= 170 && c.box.l >= b.row.l - 0.5 && c.box.r <= b.row.r + 0.5);
      f[lang + "Button"] = !!m && +m[1] === 15 - b.chips.length && !!b.more && b.more.box.r <= b.row.r + 0.5
        && noOverlap(b.chips.map((c) => c.box).concat([b.more.box]));
      f[lang + "Clean"] = page.__errs.length === 0;
      await page.close();
    }
    LANG = "en";
    check("tm1", held(f), "15 ticked, English and Polish: whole chips apart inside the row, then the count of the rest on a button", { f, seen });
  });
  await leg("tm2", async () => {
    const f = {}, seen = {};
    const page = await boot(browser);
    await tickAll(page);
    await press(page, "#bulk .tr-more");
    const b = await bar(page);
    seen.open = b;
    f.open = !!b.list && b.more && b.more.open === "true";
    f.items = !!b.list && b.list.items.length === 15 && noOverlap(b.list.items.map((x) => x.box));
    f.inView = !!b.list && b.list.items.every((x) => x.box.w >= 170) && b.list.box.t >= 0 && b.list.box.l >= 0 && b.list.box.r <= b.view.w
      && b.list.box.b <= b.row.t;
    /* a list taller than its bubble scrolls, and the last reply scrolled to is whole inside it */
    seen.last = await page.evaluate((id) => {
      const l = document.querySelector("#bulk .tr-list"), e = l.querySelector('.tray-li[data-id="' + id + '"]');
      e.scrollIntoView({ block: "nearest" });
      const a = l.getBoundingClientRect(), c = e.getBoundingClientRect();
      return { in: c.top >= a.top - 0.5 && c.bottom <= a.bottom + 0.5, scrolls: l.scrollHeight >= l.clientHeight };
    }, R[14]);
    f.last = seen.last.in && seen.last.scrolls;
    await page.evaluate(() => { document.querySelector("#bulk .tr-list").scrollTop = 0; });
    await press(page, '#bulk .tr-list .tray-li[data-id="' + R[0] + '"] .x');
    const after = await bar(page);
    seen.after = after;
    f.unticked = after.all === 14 && (!after.list || after.list.items.length === 14) && !(after.list && after.list.items.some((x) => x.id === R[0]));
    await page.keyboard.press("Escape"); await sleep(200);
    f.escape = !(await bar(page)).list;
    await press(page, "#bulk .tr-more");
    f.reopen = !!(await bar(page)).list;
    await press(page, "#main .tr-title, #main h1, #main table th:nth-child(2)");
    f.away = !(await bar(page)).list;
    f.clean = page.__errs.length === 0;
    await page.close();
    check("tm2", held(f), "the button opens the list of all 15, whole and in view; a cross unticks; Escape and a press elsewhere close it", { f, seen });
  });
  await leg("tm3", async () => {
    const f = {}, seen = {};
    const page = await boot(browser);
    for (const id of R.slice(0, 3)) await page.evaluate((id) => { const c = document.querySelector('#main tr[data-id="' + id + '"] .cbx'); if (c) c.click(); }, id);
    await sleep(300); await frames(page);
    const b = await bar(page);
    seen.b = b;
    f.three = b.chips.length === 3 && b.all === 3 && !b.more && noOverlap(b.chips.map((c) => c.box));
    await page.close();
    check("tm3", held(f), "three ticked: every chip shows and no button stands", { f, seen });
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
