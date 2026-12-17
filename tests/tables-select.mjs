/* THE THREE TABLES CHOOSE ROWS, AND OPEN AN EDITOR ONLY WHEN ASKED: node tests/tables-select.mjs
 *
 * gate-kind: node
 *
 * The owner's notes on Replies, Scenarios and Categories: a click on a row chooses it and ticks nothing; Ctrl+click adds a row to what is
 * chosen or takes it out, Shift+click a range; a double click, Enter or the row's edit glyph opens its editor; the right-click menu says
 * Edit and each of its rows acts on every row chosen; a tick draws a tick inside its box; the bar the ticks bring up offers Edit; Replies
 * has a title over its table; Scenarios and Categories hold no field in a row, and take the same ticks, bar and presses; a category shows
 * its glyph and its colour's dot, and a tick for a supporting category and nothing for another.
 *
 * Headless Chrome on ui/index.html served over a local port, its bridge answered by the real module over a scratch catalog
 * (src/studio.mjs), every word invented; 1440 by 900, reduced motion. Presses are the pointer's own (puppeteer's mouse).
 *
 *   ts1 Replies: a click chooses the row, opens no editor and ticks no box; Ctrl+click adds a second and takes the first out again;
 *       Shift+click chooses the range from the last row pressed
 *   ts2 Replies: a double click opens the row's editor; the row's edit glyph opens its editor; Down walks to the next row and chooses it,
 *       and Enter opens that row's editor
 *   ts3 Replies: the right-click menu over one row offers Edit and no Open; over two rows chosen it says how many each act takes
 *       (the designer's words), leaves out Rename, the copies and Show on the Paths map, and puts the delete last under a line; its Edit
 *       opens an editor for each of the two, and its Delete takes both out of the draft on disk
 *   ts4 a ticked box keeps its ground and draws a tick inside, in the light and the dark theme; the table head's box is a box, as
 *       wide as a row's, and not the thin line an empty inline box draws
 *   ts5 the bar the ticks bring up offers Edit, which opens an editor for each reply ticked
 *   ts6 Replies has a title over its table, the page's own name, in English and Polish
 *   ts7 Scenarios and Categories: no field in a row; a tick box in each row; a click chooses the row and opens nothing; Ctrl+click adds;
 *       a double click opens the row's editor; the right-click menu over two rows says Edit and Delete with their count, the delete
 *       last under a line; the bar the ticks bring
 *       up offers Edit and Delete; the row's own buttons stand at full strength with the pointer away
 *   ts8 Categories: the icon cell draws the icon beside its name, the colour cell a dot of that colour beside its name, and the
 *       supporting cell a tick for a supporting category and nothing for another
 *   ts9 the designer's second reading, measured: the ticked bar's content ends 8px before the corner's discs on all three pages; a
 *       catalog page's title stands 14px over what follows; a row of Scenarios and Categories is 43px as a row of Replies; the
 *       supporting tick in dark is the desk's #74a7ff
 *   ts10 her words: the bar's counts, Categories' first column, an icon's and a colour's names in the table and the editor's tooltips,
 *       English and Polish; a clause standing for a missing name is regular and dim
 *   ts11 a box ticked chooses nothing, on all three pages
 *   ts12 several categories deleted from the bar: one change, no question, one Undo; the one replies use stays ticked and is named;
 *       one alone, a category's or a scenario's, the same
 *   ts13 Scenarios and Categories: the pencil, F2 (the editor with the hand in the name) and Enter on a row walked to
 *   ts14 Up, Home, End and the list's edges; a right click on a row not chosen chooses it alone; Shift over a row a search hides,
 *       and the rows chosen marked again when the search goes; Shift in Scenarios and Categories
 *   ts15 on a catalog with an edition: Retire, Restore and Delete only where every row chosen takes them; Retire of two and its Undo
 *   ts16 Shelves: a tile chosen, added, ticked, opened by a double click and Enter, and its menu
 *
 * TABLES_SELECT_ONLY=<leg> runs one leg. TABLES_SELECT_SHOTS=<folder> writes shots of the scenes in both themes and languages.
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
const SCRATCH = path.join(ROOT, "scratch", "tables-select");
const ONLY = process.env.TABLES_SELECT_ONLY || "";
const SHOTS = process.env.TABLES_SELECT_SHOTS ? path.resolve(process.env.TABLES_SELECT_SHOTS) : "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

const LEGS = ["ts1", "ts2", "ts3", "ts4", "ts5", "ts6", "ts7", "ts8", "ts9", "ts10", "ts11", "ts12", "ts13", "ts14", "ts15", "ts16"];
let checks = 0, fails = 0;
function check(id, ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (ok || detail === undefined ? "" : ": " + JSON.stringify(detail).slice(0, 4000)) + "\n");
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

/* ---- the catalog: two languages, two categories (one supporting, with its own icon and colour), two scenarios, five replies ----- */
clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const made = await S.newProject(root, "Quayside", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
const dir = made.dir;
const offered = S.openProject(dir).offered || (await S.openProject(dir)).offered;
const ICON = offered.icons[2], HUE = offered.hues[4];
const moor = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
const tide = (await S.addTag(dir, "shelf", { en: "Tides", pl: "Pływy" })).tag.id;
await S.saveTag(dir, moor, { icon: ICON, hue: HUE.slot, supporting: true });
const ask1 = (await S.addTag(dir, "request", { en: "asking about a berth", pl: "pytaniem o miejsce" })).tag.id;
const ask2 = (await S.addTag(dir, "request", { en: "asking about the fees", pl: "pytaniem o opłaty" })).tag.id;
const R = [];
for (const [shelf, t, p] of [[moor, "Berth ready", "Miejsce gotowe"], [moor, "Berth taken", "Miejsce zajęte"], [tide, "Low water", "Niska woda"],
  [tide, "High water", "Wysoka woda"], [moor, "Key at the office", "Klucz w biurze"]]) {
  const id = (await S.addCard(dir, shelf, t, "The " + t.toLowerCase() + " line.")).card.id;
  await S.saveCard(dir, id, { title: { pl: p }, body: { pl: "Zdanie: " + p.toLowerCase() + "." } });
  R.push(id);
}
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
/* The module's verbs the page calls by the same name; anything else answers as nothing done. */
const VERBS = ["addTag", "saveTag", "deleteTag", "deleteTags", "moveTag", "addCard", "saveCard", "deleteCard", "deleteCards", "retireCard", "retireCards",
  "restoreCard", "duplicateCard", "undoBulk", "undoDelete", "cardHistory", "renameTag"];
let THEME = "light", LANG = "en";
/* The catalog the page opens: Quayside, or the published one ts15 opens. */
let ON = { dir, name: "Quayside" };
const handlers = {
  prefs: async () => ({ theme: THEME, lang: LANG, tourSeen: true }),
  projects: async () => ({ root, made: true, projects: [ON] }),
  open: async (d) => {
    const o = await wire(S.openProject(d));
    return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] });
  },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: THEME, lang: LANG, signIn: [], providers: [], tour: { offered: true, taken: true },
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
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }, { name: "prefers-color-scheme", value: THEME }]);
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
  await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), THEME);
  await sleep(300);
  page.__errs = errs;
  return page;
}
const frames = (page) => page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
/** The point a press lands on: inside the element, near its left, so no button in the row is hit. */
async function at(page, sel, dx) {
  const p = await page.evaluate((q, dx) => {
    const e = document.querySelector(q);
    if (!e) return null;
    e.scrollIntoView({ block: "nearest" });
    const r = e.getBoundingClientRect();
    return { x: r.left + (dx == null ? Math.min(12, r.width / 2) : dx), y: r.top + r.height / 2 };
  }, sel, dx);
  if (!p) throw new Error("nothing shown for " + sel);
  return p;
}
async function click(page, sel, o) {
  const p = await at(page, sel, o && o.dx);
  const mod = o && o.mod;
  if (mod) await page.keyboard.down(mod);
  await page.mouse.click(p.x, p.y, { button: (o && o.button) || "left", count: (o && o.count) || 1 });
  if (mod) await page.keyboard.up(mod);
  await sleep(250); await frames(page);
}
const rowSel = (id) => '#main tr[data-id="' + id + '"]';
const titleOf = (id) => rowSel(id) + " td.t-title";
const tagTitle = (id) => '#main tr[data-id="' + id + '"] td:nth-child(2)';
/** What the page stands on: the rows chosen, the boxes ticked, the editors showing, the menu. */
const state = (page) => page.evaluate(() => {
  const shown = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  return {
    chosen: Array.from(document.querySelectorAll("#main tr.sel[data-id], #main .tile.sel[data-id]")).map((r) => r.getAttribute("data-id")),
    ticked: Array.from(document.querySelectorAll("#main [data-list][data-id] .cbx.on")).map((b) => b.closest("[data-id]").getAttribute("data-id")),
    cards: Array.from(document.querySelectorAll(".edw[data-card]")).filter(shown).map((w) => w.getAttribute("data-card")),
    tagWins: Array.from(document.querySelectorAll('.edw[data-kind="intent"], .edw[data-kind="category"]')).filter(shown)
      .map((w) => (w.querySelector(".tw-pill-l, input[data-tw]") || {}).value || (w.textContent || "").slice(0, 60)),
    menu: Array.from(document.querySelectorAll("#ctxMenu:not([hidden]) > *")).map((e) => (e.tagName === "HR" ? "-" : (e.querySelector("span:not(.ic)") || e).textContent.replace(/\u00a0/g, " ").trim())),
    focus: document.activeElement && document.activeElement.getAttribute ? document.activeElement.getAttribute("data-id") : null,
  };
});
const closeAll = async (page) => {
  await page.keyboard.press("Escape"); await sleep(120);
  await page.evaluate(() => { document.querySelectorAll('.edw [data-act="ed-x"]').forEach((b) => b.click()); });
  await sleep(250);
};
async function shot(page, name) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, name + "-" + THEME + "-" + LANG + ".png") });
}
/** An act pressed as its own button would press it, from a button made for the press and taken away after. */
const act = async (page, name, v) => {
  await page.evaluate((n, v) => { const b = document.createElement("button"); b.setAttribute("data-act", n); if (v != null) b.setAttribute("data-v", v);
    b.style.cssText = "position:fixed;left:-99px;top:-99px"; document.body.appendChild(b); b.click(); b.remove(); }, name, v);
  await sleep(400); await frames(page);
};
const section = (page, v) => act(page, "section", v);
/** Types into the search bar as a person does, and waits for the table to follow. */
const search = async (page, q) => {
  await page.evaluate((q) => { const e = document.getElementById("q"); e.focus(); e.value = q; e.dispatchEvent(new Event("input", { bubbles: true })); }, q);
  await sleep(700); await frames(page);
};
const painted = (page, sel) => page.evaluate((q) => Array.from(document.querySelectorAll(q)).map((r) => r.getAttribute("data-id")), sel || "#main tr.pick");
const changesN = async () => (await S.changesCount(dir));
const draftIds = () => JSON.parse(fs.readFileSync(path.join(dir, "draft.json"), "utf8")).cards.map((c) => c.id);

const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
const want = (id) => (!ONLY || ONLY === id);
/** One leg run on its own: a throw is that leg failing, never the end of the run. */
async function leg(id, fn) {
  if (!want(id)) return;
  try { await fn(); } catch (e) { check(id, false, "threw: " + String((e && e.message) || e).slice(0, 300)); }
}
try {
  await leg("ts1", async () => {
    const page = await boot(browser), f = {}, seen = {};
    await click(page, titleOf(R[1]));
    seen.one = await state(page);
    f.one = seen.one.chosen.join() === R[1] && seen.one.cards.length === 0 && seen.one.ticked.length === 0;
    await click(page, titleOf(R[3]), { mod: "Control" });
    seen.add = await state(page);
    f.add = seen.add.chosen.slice().sort().join() === [R[1], R[3]].sort().join() && seen.add.cards.length === 0 && seen.add.ticked.length === 0;
    await click(page, titleOf(R[1]), { mod: "Control" });
    seen.out = await state(page);
    f.out = seen.out.chosen.join() === R[3];
    await click(page, titleOf(R[0]), { mod: "Shift" });
    seen.range = await state(page);
    const order = await page.evaluate(() => Array.from(document.querySelectorAll("#main tr.pick")).map((r) => r.getAttribute("data-id")));
    const a = order.indexOf(R[1]), b = order.indexOf(R[0]);
    f.range = seen.range.chosen.slice().sort().join() === order.slice(Math.min(a, b), Math.max(a, b) + 1).sort().join() && seen.range.cards.length === 0;
    f.clean = page.__errs.length === 0;
    await page.close();
    check("ts1", held(f), "Replies: a click chooses the row, opens no editor and ticks no box; Ctrl+click adds and takes out; Shift+click chooses the range", { f, seen, errs: page.__errs });
  });
  await leg("ts2", async () => {
    const page = await boot(browser), f = {}, seen = {};
    await click(page, titleOf(R[0]), { count: 2 });
    seen.dbl = await state(page);
    f.dbl = seen.dbl.cards.indexOf(R[0]) >= 0;
    await closeAll(page);
    seen.glyph = await page.evaluate((id) => !!document.querySelector('#main tr[data-id="' + id + '"] [data-act="card-edit"] svg'), R[2]);
    if (seen.glyph) { await click(page, rowSel(R[2]) + ' [data-act="card-edit"]'); seen.byGlyph = await state(page); }
    f.glyph = !!seen.glyph && !!seen.byGlyph && seen.byGlyph.cards.indexOf(R[2]) >= 0;
    await closeAll(page);
    await click(page, titleOf(R[0]));
    const was = await state(page);
    await page.keyboard.press("ArrowDown"); await sleep(200);
    seen.walk = await state(page);
    const order = await page.evaluate(() => Array.from(document.querySelectorAll("#main tr.pick")).map((r) => r.getAttribute("data-id")));
    const next = order[order.indexOf(R[0]) + 1];
    f.walk = was.cards.length === 0 && seen.walk.focus === next && seen.walk.chosen.join() === next && seen.walk.cards.length === 0;
    await page.keyboard.press("Enter"); await sleep(300); await frames(page);
    seen.enter = await state(page);
    f.enter = seen.enter.cards.indexOf(next) >= 0;
    f.clean = page.__errs.length === 0;
    await page.close();
    check("ts2", held(f), "Replies: a double click, the row's edit glyph and Enter on a row walked to open its editor; Down walks and chooses", { f, seen, errs: page.__errs });
  });
  await leg("ts3", async () => {
    const page = await boot(browser), f = {}, seen = {};
    await click(page, titleOf(R[4]), { button: "right" });
    seen.single = (await state(page)).menu;
    f.single = seen.single.length >= 4 && seen.single.indexOf("Edit") >= 0 && seen.single.indexOf("Open") < 0 && seen.single.indexOf("Rename") >= 0
      && seen.single[seen.single.length - 1] === "Delete reply" && seen.single[seen.single.length - 2] === "-";
    await page.keyboard.press("Escape"); await sleep(150);
    await click(page, titleOf(R[0]));
    await click(page, titleOf(R[2]), { mod: "Control" });
    await click(page, titleOf(R[2]), { button: "right" });
    seen.menu = await state(page);
    const m = seen.menu.menu, edit = m.indexOf("Edit 2 replies"), del = m.indexOf("Delete 2 replies");
    f.menu = m.length >= 4 && edit === 0 && m.indexOf("Duplicate 2 replies") >= 0 && del === m.length - 1 && m[del - 1] === "-" && seen.menu.chosen.length === 2
      && !m.some((x) => /^(Open|Edit|Rename|Copy|Show on the Paths map|Retire|Restore)/.test(x) && !/ 2 replies$/.test(x));
    if (edit >= 0) await page.evaluate((i) => document.querySelectorAll("#ctxMenu .mi")[i].click(), m.filter((x) => x !== "-").indexOf("Edit 2 replies"));
    await sleep(400); await frames(page);
    seen.edit = await state(page);
    f.edit = seen.edit.cards.indexOf(R[0]) >= 0 && seen.edit.cards.indexOf(R[2]) >= 0;
    await closeAll(page);
    await click(page, titleOf(R[0]));
    await click(page, titleOf(R[2]), { mod: "Control" });
    await click(page, titleOf(R[0]), { button: "right" });
    const m2 = (await state(page)).menu;
    if (m2.indexOf("Delete 2 replies") >= 0) await page.evaluate((i) => document.querySelectorAll("#ctxMenu .mi")[i].click(), m2.filter((x) => x !== "-").indexOf("Delete 2 replies"));
    await sleep(600); await frames(page);
    const ids = draftIds();
    seen.after = ids;
    f.deleted = ids.indexOf(R[0]) < 0 && ids.indexOf(R[2]) < 0 && ids.indexOf(R[1]) >= 0;
    f.clean = page.__errs.length === 0;
    /* the two come back, for the legs after this one */
    await page.evaluate(() => { const b = document.querySelector('#undo [data-act="card-undo"]'); if (b) b.click(); });
    await sleep(600);
    f.back = draftIds().indexOf(R[0]) >= 0 && draftIds().indexOf(R[2]) >= 0;
    await page.close();
    check("ts3", held(f), "Replies: the menu over one row offers Edit and no Open; over two it counts its acts, leaves out the one-row acts, the delete last under"
      + " a line; Edit opens both, Delete takes both", { f, seen, errs: page.__errs });
  });
  await leg("ts4", async () => {
    const f = {}, seen = {};
    for (const theme of ["light", "dark"]) {
      THEME = theme;
      const page = await boot(browser);
      await click(page, rowSel(R[1]) + " .cbx");
      seen[theme] = await page.evaluate((a, b) => {
        const on = document.querySelector('#main tr[data-id="' + a + '"] .cbx'), off = document.querySelector('#main tr[data-id="' + b + '"] .cbx');
        const after = on ? getComputedStyle(on, "::after") : null, mask = after ? String(after.maskImage || after.webkitMaskImage || "") : "";
        return { on: !!on && on.classList.contains("on"), bgOn: on ? getComputedStyle(on).backgroundColor : "", bgOff: off ? getComputedStyle(off).backgroundColor : "",
          /* the tick is the drawn stroke, an SVG mask over the box's ground, never the box filled */
          glyph: !!after && after.content !== "none" && parseFloat(after.width) > 4 && parseFloat(after.height) > 2 && /svg/.test(mask) && /M4\.5 12\.5/.test(decodeURIComponent(mask)) };
      }, R[1], R[0]);
      await shot(page, "ticks");
      /* the head's box on each of the three tables: a box of a row's box's size, never the thin line an empty inline box draws */
      const box = () => page.evaluate(() => {
        const r = (e) => (e ? e.getBoundingClientRect() : { width: 0, height: 0 });
        const head = r(document.querySelector('#main th.tk .cbx')), row = r(document.querySelector("#main [data-list][data-id] .cbx"));
        return { hw: head.width, hh: head.height, rw: row.width, rh: row.height };
      });
      seen[theme].heads = { cards: await box() };
      for (const sec of ["intents", "categories"]) { await section(page, sec); seen[theme].heads[sec] = await box(); }
      await page.close();
      const sq = (b) => b.hw >= 13 && b.hh >= 13 && b.hw === b.rw && b.hh === b.rh;
      f[theme] = seen[theme].on && seen[theme].bgOn === seen[theme].bgOff && seen[theme].glyph
        && sq(seen[theme].heads.cards) && sq(seen[theme].heads.intents) && sq(seen[theme].heads.categories);
    }
    THEME = "light";
    check("ts4", held(f), "a ticked box keeps its ground and draws a tick inside, light and dark; the head's box is a box", { f, seen });
  });
  await leg("ts5", async () => {
    const page = await boot(browser), f = {}, seen = {};
    await click(page, rowSel(R[1]) + " .cbx");
    await click(page, rowSel(R[3]) + " .cbx");
    seen.bar = await page.evaluate(() => Array.from(document.querySelectorAll("#bulk:not([hidden]) .tr-acts [data-act]")).map((b) => b.getAttribute("data-act") + ":" + b.textContent.trim()));
    const editAt = seen.bar.findIndex((x) => /:Edit$/.test(x));
    f.offers = editAt >= 0;
    if (editAt >= 0) { await page.evaluate((i) => document.querySelectorAll("#bulk .tr-acts [data-act]")[i].click(), editAt); await sleep(400); await frames(page); }
    seen.after = await state(page);
    f.opens = seen.after.cards.indexOf(R[1]) >= 0 && seen.after.cards.indexOf(R[3]) >= 0;
    f.clean = page.__errs.length === 0;
    await page.close();
    check("ts5", held(f), "the bar the ticks bring up offers Edit, which opens an editor for each reply ticked", { f, seen, errs: page.__errs });
  });
  await leg("ts6", async () => {
    const f = {}, seen = {};
    for (const lang of ["en", "pl"]) {
      LANG = lang;
      const page = await boot(browser);
      seen[lang] = await page.evaluate(() => {
        const pad = document.querySelector("#main .pad"), h = pad && pad.querySelector(":scope > h1"), pane = pad && pad.querySelector(":scope > .pane");
        return { title: h ? h.textContent.trim() : "", above: !!h && !!pane && !!(h.compareDocumentPosition(pane) & Node.DOCUMENT_POSITION_FOLLOWING),
          rail: ((document.querySelector('#rail a[data-v="cards"] .rl') || document.querySelector('#rail a[data-v="cards"]') || {}).textContent || "").replace(/\d+/g, "").trim() };
      });
      await page.close();
      f[lang] = seen[lang].above && seen[lang].title === (lang === "pl" ? "Odpowiedzi" : "Replies");
    }
    LANG = "en";
    check("ts6", held(f), "Replies has a title over its table, the page's own name, in English and Polish", { f, seen });
  });
  await leg("ts7", async () => {
    const f = {}, seen = {};
    for (const [sec, a, b] of [["intents", ask1, ask2], ["categories", moor, tide]]) {
      const page = await boot(browser), s = {};
      await section(page, sec);
      s.rows = await page.evaluate(() => ({ n: document.querySelectorAll("#main tr[data-id]").length,
        fields: document.querySelectorAll("#main tr[data-id] input, #main tr[data-id] select, #main tr[data-id] textarea").length,
        boxes: document.querySelectorAll("#main tr[data-id] td .cbx[data-act]").length,
        btns: document.querySelectorAll("#main tr[data-id] .row2 .btn.sm").length,
        dim: Array.from(document.querySelectorAll("#main tr[data-id] .row2 .btn.sm")).map((x) => getComputedStyle(x).opacity).filter((o) => o !== "1").length }));
      await page.mouse.move(5, 5);
      await click(page, tagTitle(a));
      s.one = await state(page);
      await click(page, tagTitle(b), { mod: "Control" });
      s.two = await state(page);
      await click(page, tagTitle(b), { button: "right" });
      s.menu = (await state(page)).menu;
      await page.keyboard.press("Escape"); await sleep(150);
      await click(page, tagTitle(a), { count: 2 });
      s.dbl = await state(page);
      await closeAll(page);
      await click(page, '#main tr[data-id="' + a + '"] .cbx');
      s.bar = await page.evaluate(() => Array.from(document.querySelectorAll("#bulk:not([hidden]) .tr-acts [data-act]")).map((x) => x.textContent.trim()));
      await shot(page, sec);
      const m = s.menu, noun = sec === "intents" ? " 2 scenarios" : " 2 categories", del = m.indexOf("Delete" + noun);
      f[sec] = { rows: s.rows.n === 2 && s.rows.fields === 0 && s.rows.boxes === 2 && s.rows.btns >= 8 && s.rows.dim === 0,
        one: s.one.chosen.join() === a && s.one.tagWins.length === 0 && s.one.ticked.length === 0,
        two: s.two.chosen.slice().sort().join() === [a, b].sort().join() && s.two.tagWins.length === 0,
        menu: m[0] === "Edit" + noun && m.indexOf("Open") < 0 && del === m.length - 1 && m[del - 1] === "-" && m.indexOf("Copy the name") < 0,
        dbl: s.dbl.tagWins.length === 1,
        bar: s.bar.indexOf("Edit") >= 0 && s.bar.indexOf("Delete") >= 0,
        clean: page.__errs.length === 0 };
      seen[sec] = { s, errs: page.__errs };
      await page.close();
    }
    const flat = {};
    Object.keys(f).forEach((k) => Object.keys(f[k]).forEach((x) => { flat[k + "." + x] = f[k][x]; }));
    check("ts7", held(flat), "Scenarios and Categories: no field in a row, a tick box in each, a click chooses, Ctrl+click adds, a double click opens the editor,"
      + " the menu over two counts Edit and Delete, the delete last under a line, the bar offers Edit and Delete, the row's buttons at full strength", { flat, seen });
  });
  await leg("ts8", async () => {
    const page = await boot(browser), f = {};
    await section(page, "categories");
    const seen = await page.evaluate((a, b, hue) => {
      const cells = (id) => Array.from(document.querySelectorAll('#main tr[data-id="' + id + '"] td'));
      const head = Array.from(document.querySelectorAll("#main table tr:first-child th")).map((h) => h.textContent.trim());
      const col = (w) => head.indexOf(w);
      const read = (id) => {
        const c = cells(id), ic = c[col("Icon")], co = c[col("Colour")], su = c[col("Supporting category")];
        const dot = co && co.querySelector("[data-ec], .tw-sw-dot, i");
        return { icon: !!ic && !!ic.querySelector("svg path, svg circle, svg rect, svg line, svg polyline") && ic.textContent.trim().length > 0,
          colour: !!dot && getComputedStyle(dot).backgroundColor !== "rgba(0, 0, 0, 0)" && co.textContent.trim().length > 0,
          dotBg: dot ? getComputedStyle(dot).backgroundColor : "", sup: su ? { svg: !!su.querySelector("svg"), cbx: !!su.querySelector(".cbx"), text: su.textContent.trim(),
            color: su.querySelector("svg") ? getComputedStyle(su.querySelector("svg")).color : "" } : null };
      };
      const probe = document.createElement("i"); probe.style.background = "var(--e-c" + hue + ")"; document.body.appendChild(probe);
      const want = getComputedStyle(probe).backgroundColor; probe.remove();
      return { head, a: read(a), b: read(b), want };
    }, moor, tide, HUE.slot);
    const blue = (c) => { const m = /rgb\((\d+), (\d+), (\d+)/.exec(c || ""); return !!m && +m[3] > +m[1] + 60 && +m[3] > +m[2]; };
    f.icon = seen.a.icon && seen.b.icon;
    f.colour = seen.a.colour && seen.a.dotBg === seen.want && seen.b.colour;
    f.supporting = !!seen.a.sup && seen.a.sup.svg && !seen.a.sup.cbx && blue(seen.a.sup.color) && !!seen.b.sup && !seen.b.sup.svg && !seen.b.sup.cbx && seen.b.sup.text === "";
    f.clean = page.__errs.length === 0;
    await page.close();
    check("ts8", held(f), "Categories: the icon cell draws the icon, the colour cell a dot of that colour, the supporting cell a blue tick or nothing", { f, seen });
  });
  /* ---- the designer's second reading ------------------------------------------------------------------------------------------ */
  await leg("ts9", async () => {
    const f = {}, seen = {};
    for (const theme of ["light", "dark"]) {
      THEME = theme;
      const page = await boot(browser), s = {};
      for (const [sec, id] of [["cards", R[1]], ["intents", ask1], ["categories", moor]]) {
        if (sec !== "cards") await section(page, sec);
        await click(page, '#main [data-id="' + id + '"] .cbx');
        s[sec] = await page.evaluate(() => {
          const discs = Array.from(document.querySelectorAll("#discs:not([hidden]) .disc"))
            .filter((d) => !(d.classList.contains("q") && !d.classList.contains("on")) && d.getBoundingClientRect().width > 0);
          const left = Math.min.apply(null, discs.map((d) => d.getBoundingClientRect().left));
          const bar = document.querySelector("#bulk:not([hidden])");
          const parts = bar ? Array.from(bar.querySelectorAll(".tr-acts > *, .tr-top > *")).filter((e) => e.getBoundingClientRect().width > 0) : [];
          const right = Math.max.apply(null, parts.map((e) => e.getBoundingClientRect().right));
          const h1 = document.querySelector("#main .pad > h1"), next = h1 && h1.nextElementSibling;
          const row = document.querySelector("#main [data-list][data-id]");
          const sup = document.querySelector("#main .tg-sup svg");
          return { discs: discs.length, left, right, parts: parts.length, gap: h1 && next ? Math.round((next.getBoundingClientRect().top - h1.getBoundingClientRect().bottom) * 10) / 10 : null,
            rowH: row ? Math.round(row.getBoundingClientRect().height * 10) / 10 : 0, sup: sup ? getComputedStyle(sup).color : "" };
        });
        await click(page, '#main [data-id="' + id + '"] .cbx');
      }
      /* the other catalog pages' titles: the rail's first group */
      const pages = await page.evaluate(() => Array.from(document.querySelectorAll("#rail a[data-v]")).map((a) => a.getAttribute("data-v")));
      s.titles = {};
      s.errs = page.__errs.length;   /* the other pages below are visited for their titles alone, over a bridge that answers them nothing */
      /* every other page of the catalog whose title heads its page (a title sharing a head row with its controls is not one) */
      for (const v of pages.filter((x) => ["cards", "intents", "categories"].indexOf(x) < 0)) {
        await section(page, v);
        const g = await page.evaluate(() => {
          const h1 = document.querySelector("#main .pad > h1"), next = h1 && h1.nextElementSibling;
          return h1 && next && next.getBoundingClientRect().height > 0 ? Math.round((next.getBoundingClientRect().top - h1.getBoundingClientRect().bottom) * 10) / 10 : null;
        });
        if (g !== null) s.titles[v] = g;
      }
      seen[theme] = { s, errs: page.__errs };
      await page.close();
      f[theme + ".bar"] = ["cards", "intents", "categories"].every((k) => s[k].discs > 0 && s[k].parts > 2 && s[k].right <= s[k].left - 8);
      /* Quick facts and Settings are the titled pages left since Checks, Changes and the Spreadsheet went into Review and Publish */
      f[theme + ".title"] = ["cards", "intents", "categories"].every((k) => s[k].gap === 14) && ["facts", "settings"].every((k) => k in s.titles)
        && Object.keys(s.titles).every((k) => s.titles[k] === 14);
      f[theme + ".rows"] = [s.cards.rowH, s.intents.rowH, s.categories.rowH].every((h) => Math.abs(h - 43) <= 0.5);
      if (theme === "dark") f.darkTick = s.categories.sup === "rgb(116, 167, 255)";
      f[theme + ".clean"] = s.errs === 0;
    }
    THEME = "light";
    check("ts9", held(f), "on all three pages the bar's content ends 8px before the corner's buttons begin; every catalog page's title stands 14px"
      + " over what follows; a row of Scenarios and Categories is 43px, as a row of Replies; the supporting tick in dark is the desk's #74a7ff", { f, seen });
  });
  await leg("ts10", async () => {
    const f = {}, seen = {};
    /* the designer's names of the fixture's icon (offered.icons[2]) and colour (offered.hues[3]) */
    const HUE_PL = { Blue: "Niebieski", Orange: "Pomarańczowy", Green: "Zielony", Magenta: "Magenta", Red: "Czerwony", Cyan: "Cyjan", Violet: "Fioletowy", Pink: "Różowy" };
    const W = { en: { name: "Name (English)", icon: ICON === "sharp" ? "Sharp" : "?", hue: HUE.name, one: "1 scenario ticked", two: "2 categories ticked" },
      pl: { name: "Nazwa (angielski)", icon: ICON === "sharp" ? "Krzyżyk" : "?", hue: HUE_PL[HUE.name] || "?", one: "Zaznaczone sytuacje: 1", two: "Zaznaczone kategorie: 2" } };
    for (const lang of ["en", "pl"]) {
      LANG = lang;
      const page = await boot(browser), s = {};
      await section(page, "intents");
      await click(page, '#main [data-id="' + ask1 + '"] .cbx');
      s.one = await page.evaluate(() => ((document.querySelector("#bulk:not([hidden]) .tr-top > b") || {}).textContent || "").replace(/\u00a0/g, " "));
      s.stand = await page.evaluate((id) => {
        const n = document.querySelector('#main tr[data-id="' + id + '"] td.t-title .n'), probe = document.createElement("i");
        probe.style.color = "var(--dim)"; document.body.appendChild(probe); const dim = getComputedStyle(probe).color; probe.remove();
        return n ? { weight: getComputedStyle(n).fontWeight, color: getComputedStyle(n).color, dim } : null;
      }, ask1);
      await section(page, "categories");
      await click(page, '#main [data-id="' + moor + '"] .cbx'); await click(page, '#main [data-id="' + tide + '"] .cbx');
      s.two = await page.evaluate(() => ((document.querySelector("#bulk:not([hidden]) .tr-top > b") || {}).textContent || "").replace(/\u00a0/g, " "));
      s.cells = await page.evaluate((id) => {
        const head = Array.from(document.querySelectorAll("#main table tr:first-child th")).map((h) => h.textContent.trim());
        const c = Array.from(document.querySelectorAll('#main tr[data-id="' + id + '"] td')).map((td) => td.textContent.trim());
        return { head, c };
      }, moor);
      await click(page, '#main [data-act="tw-open"][data-id="' + moor + '"]');
      s.tips = await page.evaluate((ic, hue) => {
        const w = document.querySelector('.edw[data-kind="category"]:not([hidden])');
        const i = w && w.querySelector('[data-act="tw-icon"][data-v="' + ic + '"]'), h = w && w.querySelector('[data-act="tw-hue"][data-v="' + hue + '"]');
        return { icon: i ? [i.title, i.getAttribute("aria-label")] : null, hue: h ? [h.title, h.getAttribute("aria-label")] : null };
      }, ICON, String(HUE.slot));
      seen[lang] = { s, errs: page.__errs };
      await page.close();
      const w = W[lang];
      f[lang + ".count"] = s.one === w.one && s.two === w.two;
      f[lang + ".head"] = s.cells.head[1] === w.name;
      f[lang + ".icon"] = s.cells.c.indexOf(w.icon) >= 0 && !!s.tips.icon && s.tips.icon[0] === w.icon && s.tips.icon[1] === w.icon;
      f[lang + ".hue"] = s.cells.c.indexOf(w.hue) >= 0 && !!s.tips.hue && s.tips.hue[0] === w.hue && s.tips.hue[1] === w.hue;
      f[lang + ".stand"] = !!s.stand && +s.stand.weight === 400 && s.stand.color === s.stand.dim;
      f[lang + ".clean"] = seen[lang].errs.length === 0;
    }
    LANG = "en";
    check("ts10", held(f), "the designer's words: the bar counts what is ticked, Categories' first column is Name (English), an icon and a colour"
      + " are named in the table and the editor's tooltips, in English and Polish; a clause standing for a missing name is regular and dim", { f, seen });
  });
  await leg("ts11", async () => {
    const f = {}, seen = {};
    for (const [sec, a, b] of [["cards", R[0], R[2]], ["intents", ask1, ask2], ["categories", moor, tide]]) {
      const page = await boot(browser), s = {};
      if (sec !== "cards") await section(page, sec);
      const name = sec === "cards" ? titleOf : tagTitle;
      await click(page, '#main [data-id="' + b + '"] .cbx');
      s.none = await state(page);
      await click(page, '#main [data-id="' + b + '"] .cbx');
      await click(page, name(a));
      await click(page, '#main [data-id="' + b + '"] .cbx');
      s.other = await state(page);
      await click(page, '#main [data-id="' + a + '"] .cbx');
      s.own = await state(page);
      seen[sec] = { s, errs: page.__errs };
      await page.close();
      f[sec] = s.none.chosen.length === 0 && s.none.ticked.join() === b
        && s.other.chosen.join() === a && s.other.ticked.join() === b
        && s.own.chosen.join() === a && s.own.ticked.slice().sort().join() === [a, b].sort().join() && seen[sec].errs.length === 0;
    }
    check("ts11", held(f), "tint is chosen and a tick is ticked: a box ticked chooses nothing, on Replies, Scenarios and Categories alike", { f, seen });
  });
  await leg("ts12", async () => {
    const f = {}, seen = {};
    const slip = (await S.addTag(dir, "shelf", { en: "Slipway", pl: "Pochylnia" })).tag.id;
    const buoy = (await S.addTag(dir, "shelf", { en: "Buoys", pl: "Boje" })).tag.id;
    const ask3 = (await S.addTag(dir, "request", { en: "asking about the weather", pl: "pytaniem o pogodę" })).tag.id;
    const onDisk = () => JSON.parse(fs.readFileSync(path.join(dir, "draft.json"), "utf8")).tags.map((t) => t.id);
    const undoBar = (page) => page.evaluate(() => {
      const u = document.querySelector("#undo:not([hidden])");
      return u ? { said: (u.querySelector("span") || u).textContent.replace(/\u00a0/g, " ").trim(), undo: !!u.querySelector('[data-act="card-undo"]') } : null;
    });
    const pressUndo = async (page) => { await page.evaluate(() => { const b = document.querySelector('#undo [data-act="card-undo"]'); if (b) b.click(); }); await sleep(700); await frames(page); };
    try {
      const page = await boot(browser);
      await section(page, "categories");
      for (const id of [slip, moor, buoy]) await click(page, '#main [data-id="' + id + '"] .cbx');
      const n0 = await changesN();
      await page.evaluate(() => { const b = document.querySelector('#bulk [data-act="tag-bulk-delete"]'); if (b) b.click(); });
      await sleep(800); await frames(page);
      seen.many = { tags: onDisk(), changes: (await changesN()) - n0, undo: await undoBar(page), st: await state(page),
        said: await page.evaluate(() => Array.from(document.querySelectorAll("#main .dashed")).map((e) => e.textContent.trim()).join(" | ")),
        cover: await page.evaluate(() => !document.querySelector("#scrim").hidden) };
      f.many = seen.many.tags.indexOf(slip) < 0 && seen.many.tags.indexOf(buoy) < 0 && seen.many.tags.indexOf(moor) >= 0 && seen.many.changes === 1 && !seen.many.cover;
      f.kept = seen.many.st.ticked.join() === moor && seen.many.said === "Not deleted, because replies still use them: Moorings.";
      f.manyUndo = !!seen.many.undo && seen.many.undo.said === "Categories deleted: 2" && seen.many.undo.undo;
      await pressUndo(page);
      seen.back = { tags: onDisk(), rows: await painted(page, "#main tr.tag-row") };
      f.back = seen.back.tags.indexOf(slip) >= 0 && seen.back.tags.indexOf(buoy) >= 0 && seen.back.rows.indexOf(slip) >= 0 && seen.back.rows.indexOf(buoy) >= 0;
      /* one alone, from its row's own Delete: the same one change and its Undo */
      await click(page, '#main tr[data-id="' + buoy + '"] [data-act="tag-del"]');
      await sleep(400);
      seen.one = { tags: onDisk(), undo: await undoBar(page) };
      f.one = seen.one.tags.indexOf(buoy) < 0 && !!seen.one.undo && seen.one.undo.said === "Categories deleted: 1";
      await pressUndo(page);
      f.oneBack = onDisk().indexOf(buoy) >= 0;
      await section(page, "intents");
      await click(page, '#main tr[data-id="' + ask3 + '"] [data-act="tag-del"]');
      await sleep(400);
      seen.ask = { tags: onDisk(), undo: await undoBar(page) };
      f.ask = seen.ask.tags.indexOf(ask3) < 0 && !!seen.ask.undo && seen.ask.undo.said === "Scenarios deleted: 1";
      f.clean = page.__errs.length === 0;
      seen.errs = page.__errs;
      await page.close();
    } finally {
      for (const id of [slip, buoy, ask3]) { try { await S.deleteTag(dir, id); } catch (e) { /* already gone */ } }
    }
    check("ts12", held(f), "several categories deleted from the bar are one change with no question and one Undo, the one replies still use stays"
      + " ticked and named; one deleted from its row, a category or a scenario, is the same one change with its Undo", { f, seen });
  });
  await leg("ts13", async () => {
    const f = {}, seen = {};
    for (const [sec, a, b, kind, name] of [["intents", ask1, ask2, "intent", "asking about the fees"], ["categories", moor, tide, "category", "Tides"]]) {
      const page = await boot(browser), s = {};
      await section(page, sec);
      await click(page, '#main [data-act="tw-open"][data-id="' + a + '"]');
      s.pencil = (await state(page)).tagWins.length;
      await closeAll(page);
      await click(page, tagTitle(b));
      await page.keyboard.press("F2"); await sleep(400); await frames(page);
      s.f2 = await page.evaluate((kind) => {
        const a = document.activeElement, w = a && a.closest ? a.closest(".edw") : null;
        const text = w && w.querySelector('input[data-tw="text"]');
        return { first: !!a && a.hasAttribute("data-tw-first"), kind: w ? w.getAttribute("data-kind") : "", text: text ? text.value : "" };
      }, kind);
      await closeAll(page);
      await click(page, tagTitle(a));
      await page.keyboard.press("ArrowDown"); await sleep(200);
      await page.keyboard.press("Enter"); await sleep(400); await frames(page);
      s.enter = await state(page);
      seen[sec] = { s, errs: page.__errs };
      await page.close();
      f[sec] = s.pencil === 1 && s.f2.first && s.f2.kind === kind && s.f2.text === name && s.enter.chosen.join() === b && s.enter.tagWins.length === 1
        && seen[sec].errs.length === 0;
    }
    check("ts13", held(f), "Scenarios and Categories: the row's pencil opens its editor; F2 opens it with the hand in the name; Enter on a row walked to"
      + " opens it", { f, seen });
  });
  await leg("ts14", async () => {
    const f = {}, seen = {};
    const page = await boot(browser);
    const order = await painted(page);
    /* the keys: Home, End, and the list's two edges */
    await click(page, titleOf(order[2]));
    await page.keyboard.press("End"); await sleep(200); seen.end = await state(page);
    await page.keyboard.press("ArrowDown"); await sleep(200); seen.past = await state(page);
    await page.keyboard.press("ArrowUp"); await sleep(200); seen.up = await state(page);
    await page.keyboard.press("Home"); await sleep(200); seen.home = await state(page);
    await page.keyboard.press("ArrowUp"); await sleep(200); seen.above = await state(page);
    const last = order[order.length - 1];
    const prev = order[order.length - 2];
    f.keys = seen.up.focus === prev && seen.up.chosen.join() === prev && seen.end.focus === last && seen.end.chosen.join() === last && seen.past.focus === last && seen.past.chosen.join() === last
      && seen.home.focus === order[0] && seen.home.chosen.join() === order[0] && seen.above.focus === order[0] && seen.above.chosen.join() === order[0];
    /* a right click on a row not chosen chooses it alone */
    await click(page, titleOf(order[0])); await click(page, titleOf(order[1]), { mod: "Control" });
    await click(page, titleOf(order[3]), { button: "right" }); await sleep(150);
    seen.right = await state(page);
    await page.keyboard.press("Escape"); await sleep(150);
    f.right = seen.right.chosen.join() === order[3] && seen.right.menu.length > 0 && seen.right.menu.indexOf("Edit") >= 0;
    /* Shift across a row the search hides: the range is the rows shown */
    let term = "", shown = [];
    for (const t of ["ow", "er", "ea", "ig", "at", "ke", "re", "ta", "ad", "gh", "wa", "he"]) {
      await search(page, t);
      const p = await painted(page);
      const at = p.map((id) => order.indexOf(id));
      if (p.length >= 2 && at[at.length - 1] - at[0] + 1 > p.length) { term = t; shown = p; break; }
    }
    seen.term = term;
    if (term) {
      await click(page, titleOf(shown[0])); await click(page, titleOf(shown[shown.length - 1]), { mod: "Shift" });
      seen.range = await state(page);
      const hidden = order.slice(order.indexOf(shown[0]), order.indexOf(shown[shown.length - 1]) + 1).filter((id) => shown.indexOf(id) < 0);
      seen.hidden = hidden;
      f.filtered = hidden.length > 0 && seen.range.chosen.slice().sort().join() === shown.slice().sort().join();
      /* the search let go: the rows chosen are still marked, and the hidden ones were never chosen */
      await search(page, "");
      seen.after = await state(page);
      f.repaint = seen.after.chosen.slice().sort().join() === shown.slice().sort().join();
    } else f.filtered = false;
    f.clean = page.__errs.length === 0;
    seen.errs = page.__errs;
    await page.close();
    /* Shift in Scenarios and Categories */
    const ask3 = (await S.addTag(dir, "request", { en: "asking about the weather", pl: "pytaniem o pogodę" })).tag.id;
    const slip = (await S.addTag(dir, "shelf", { en: "Slipway", pl: "Pochylnia" })).tag.id;
    try {
      const p2 = await boot(browser);
      for (const [sec, a, z, mid] of [["intents", ask1, ask3, ask2], ["categories", moor, slip, tide]]) {
        await section(p2, sec);
        await click(p2, tagTitle(a)); await click(p2, tagTitle(z), { mod: "Shift" });
        seen[sec] = await state(p2);
        f[sec] = seen[sec].chosen.slice().sort().join() === [a, mid, z].sort().join() && seen[sec].tagWins.length === 0;
      }
      f.clean2 = p2.__errs.length === 0;
      await p2.close();
    } finally {
      for (const id of [ask3, slip]) { try { await S.deleteTag(dir, id); } catch (e) { /* already gone */ } }
    }
    check("ts14", held(f), "Home, End and the list's edges walk and choose; a right click on a row not chosen chooses it alone; Shift chooses the"
      + " rows shown, never one a search hides, and they stay marked when the search goes; Shift chooses a range in Scenarios and Categories", { f, seen });
  });
  await leg("ts15", async () => {
    const f = {}, seen = {};
    /* a catalog with an edition: two replies published and live, one published and retired, one never published */
    const pm = await S.newProject(root, "Harbourmaster", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
    const shelf = (await S.addTag(pm.dir, "shelf", { en: "Berths", pl: "Miejsca" })).tag.id;
    const P = [];
    for (const t of ["Gate code", "Fuel dock", "Old crane"]) P.push((await S.addCard(pm.dir, shelf, t, "The " + t.toLowerCase() + " line.")).card.id);
    await publishFull({ project: pm.dir, notes: "First", now: "2026-10-01T10:00:00.000Z" });
    const U = (await S.addCard(pm.dir, shelf, "New pontoon", "The new pontoon line.")).card.id;
    await S.retireCard(pm.dir, P[2]);
    const flags = () => JSON.parse(fs.readFileSync(path.join(pm.dir, "draft.json"), "utf8")).cards.reduce((o, c) => { o[c.id] = !!c.retired; return o; }, {});
    ON = { dir: pm.dir, name: "Harbourmaster" };
    try {
      const page = await boot(browser);
      await act(page, "card-view", "all");
      const menuOf = async (a, b) => {
        await click(page, titleOf(a)); await click(page, titleOf(b), { mod: "Control" });
        await click(page, titleOf(b), { button: "right" }); await sleep(150);
        const m = (await state(page)).menu;
        return m;
      };
      seen.retiredAndLive = await menuOf(P[2], P[0]); await page.keyboard.press("Escape"); await sleep(150);
      seen.pubAndNew = await menuOf(P[0], U); await page.keyboard.press("Escape"); await sleep(150);
      const bad = /^(Retire|Restore|Delete) /;
      f.mixed = seen.retiredAndLive.length > 0 && !seen.retiredAndLive.some((x) => bad.test(x)) && seen.retiredAndLive[0] === "Edit 2 replies"
        && seen.pubAndNew.length > 0 && !seen.pubAndNew.some((x) => bad.test(x)) && seen.pubAndNew[0] === "Edit 2 replies";
      seen.live = await menuOf(P[0], P[1]);
      const ret = seen.live.indexOf("Retire 2 replies");
      f.offered = ret === seen.live.length - 1 && seen.live[ret - 1] === "-";
      if (ret >= 0) await page.evaluate((i) => document.querySelectorAll("#ctxMenu .mi")[i].click(), seen.live.filter((x) => x !== "-").indexOf("Retire 2 replies"));
      await sleep(800); await frames(page);
      seen.retired = { flags: flags(), st: await state(page),
        undo: await page.evaluate(() => { const u = document.querySelector("#undo:not([hidden])"); return u ? u.textContent.replace(/\u00a0/g, " ") : ""; }) };
      f.retired = seen.retired.flags[P[0]] && seen.retired.flags[P[1]] && /Retired: 2 replies/.test(seen.retired.undo)
        && seen.retired.st.chosen.slice().sort().join() === [P[0], P[1]].sort().join();
      await page.evaluate(() => { const b = document.querySelector('#undo [data-act="card-undo"]'); if (b) b.click(); });
      await sleep(800); await frames(page);
      seen.undone = { flags: flags(), st: await state(page) };
      f.undone = !seen.undone.flags[P[0]] && !seen.undone.flags[P[1]] && seen.undone.flags[P[2]]
        && seen.undone.st.chosen.slice().sort().join() === [P[0], P[1]].sort().join();
      f.clean = page.__errs.length === 0;
      seen.errs = page.__errs;
      await page.close();
    } finally { ON = { dir, name: "Quayside" }; }
    check("ts15", held(f), "Replies with several chosen: Retire, Restore and Delete stand only where every row chosen takes them; Retire of two is one"
      + " change, the rows stay chosen, and its Undo puts both back", { f, seen });
  });
  await leg("ts16", async () => {
    const f = {}, seen = {};
    const page = await boot(browser);
    await act(page, "cards-as", "shelves");
    const tiles = await painted(page, "#shv .tile[data-id]");
    const tile = (id) => '#shv .tile[data-id="' + id + '"] .tile-t';
    await click(page, tile(tiles[0])); seen.one = await state(page);
    await click(page, tile(tiles[1]), { mod: "Control" }); seen.two = await state(page);
    await click(page, '#shv .tile[data-id="' + tiles[2] + '"] .cbx'); seen.tick = await state(page);
    await click(page, tile(tiles[0]), { count: 2 }); seen.dbl = await state(page);
    await closeAll(page);
    await click(page, tile(tiles[1]));
    await page.keyboard.press("Enter"); await sleep(400); await frames(page);
    seen.enter = await state(page);
    await closeAll(page);
    await click(page, tile(tiles[3]), { button: "right" }); await sleep(150);
    seen.menu = (await state(page)).menu;
    f.one = tiles.length >= 4 && seen.one.chosen.join() === tiles[0] && seen.one.cards.length === 0;
    f.two = seen.two.chosen.slice().sort().join() === [tiles[0], tiles[1]].sort().join() && seen.two.cards.length === 0;
    f.tick = seen.tick.chosen.slice().sort().join() === [tiles[0], tiles[1]].sort().join() && seen.tick.ticked.join() === tiles[2];
    f.dbl = seen.dbl.cards.indexOf(tiles[0]) >= 0;
    f.enter = seen.enter.cards.indexOf(tiles[1]) >= 0;
    f.menu = seen.menu.indexOf("Edit") >= 0 && seen.menu.indexOf("Open") < 0 && seen.menu.indexOf("Copy the title") === 0
      && seen.menu[seen.menu.length - 1] === "Delete reply" && seen.menu[seen.menu.length - 2] === "-";
    f.clean = page.__errs.length === 0;
    seen.errs = page.__errs;
    await page.close();
    check("ts16", held(f), "Shelves: a click chooses a tile, Ctrl adds, a box ticks and chooses nothing, a double click or Enter opens its editor,"
      + " and its menu is Replies' own", { f, seen });
  });
  if (SHOTS) {
    /* the scenes for the owner's eye: Replies with rows chosen and the menu, the ticks, and the two other tables, both themes and languages */
    for (const theme of ["light", "dark"]) for (const lang of ["en", "pl"]) {
      THEME = theme; LANG = lang;
      const page = await boot(browser);
      await click(page, titleOf(R[0])); await click(page, titleOf(R[2]), { mod: "Control" }); await click(page, titleOf(R[3]), { mod: "Control" });
      await shot(page, "replies-chosen");
      await click(page, titleOf(R[2]), { button: "right" }); await shot(page, "replies-menu"); await page.keyboard.press("Escape"); await sleep(150);
      await click(page, rowSel(R[1]) + " .cbx"); await click(page, rowSel(R[4]) + " .cbx"); await shot(page, "replies-ticks");
      for (const sec of ["intents", "categories"]) {
        await section(page, sec);
        const first = await page.evaluate(() => (document.querySelector("#main tr[data-id]") || { getAttribute: () => "" }).getAttribute("data-id"));
        const second = await page.evaluate(() => (document.querySelectorAll("#main tr[data-id]")[1] || { getAttribute: () => "" }).getAttribute("data-id"));
        /* one row chosen (tinted) and another ticked (a tick, no tint), so the two read apart */
        if (first) await click(page, tagTitle(first));
        if (second) await click(page, '#main tr[data-id="' + second + '"] .cbx');
        await shot(page, sec);
      }
      await section(page, "cards"); await act(page, "cards-as", "shelves");
      const tl = await painted(page, "#shv .tile[data-id]");
      if (tl.length > 2) { await click(page, '#shv .tile[data-id="' + tl[0] + '"] .tile-t'); await click(page, '#shv .tile[data-id="' + tl[2] + '"] .cbx'); }
      await shot(page, "shelves");
      await page.close();
    }
    THEME = "light"; LANG = "en";
  }
} finally {
  await browser.close();
  server.close();
  dropScratch(SCRATCH);
}
const ran = ONLY ? 1 : LEGS.length;
if (checks !== ran) { process.stdout.write("  FAIL every leg ran: " + checks + " of " + ran + "\n"); fails++; }
process.stdout.write("\n" + (checks - fails) + " of " + checks + " held\n");
process.exit(fails ? 1 : 0);
