/* THE THREE TABLES CHOOSE ROWS, AND OPEN AN EDITOR ONLY WHEN ASKED: node tests/tables-select.mjs
 *
 * gate-kind: node
 *
 * Replies, Scenarios, Catalogs and the Archive hold one selection each: a click on a row selects it alone, its box ticked;
 * Ctrl+click or the box adds a row or takes it out, Shift+click a range; a double click, Enter or the row's edit glyph opens its editor; the
 * right-click menu is headed by the count and acts on every row selected, as the bar does; a tick draws a tick inside its box; Replies
 * has a title over its table; Scenarios and Categories hold no field in a row, and take the same ticks, bar and presses; a category shows
 * its glyph and its colour's dot, and a tick for a supporting category and nothing for another.
 *
 * Headless Chrome on ui/index.html served over a local port, its bridge answered by the real module over a scratch catalog
 * (src/studio.mjs), every word invented; 1440 by 900, reduced motion. Presses are the pointer's own (puppeteer's mouse).
 *
 *   ts1 Replies: a click selects the row and ticks its box, and opens no editor; Ctrl+click adds a second and takes the first out again;
 *       Shift+click chooses the range from the last row pressed
 *   ts2 Replies: a double click opens the row's editor; the row's edit glyph opens its editor; Down walks to the next row and chooses it,
 *       and Enter opens that row's editor
 *   ts3 Replies: the right-click menu over one row offers Edit and no Open; over two rows selected it is headed by their count
 *       (the designer's words), leaves out Rename, the copies and Show on the Paths map, and puts the delete last under a line; its Edit
 *       opens an editor for each of the two, and its Delete takes both out of the draft on disk
 *   ts4 a ticked box keeps its ground and draws a tick inside, in the light and the dark theme; Scenarios' head box is a box, as
 *       wide as a row's, and not the thin line an empty inline box draws; Replies' head holds none
 *   ts5 the bar the ticks bring up offers Edit, which opens an editor for each reply ticked
 *   ts6 Replies has a title over its table, the page's own name, in English and Polish
 *   ts7 Scenarios: no field in a row; a tick box in each row; a click chooses the row and opens nothing; Ctrl+click adds;
 *       a double click opens the row's editor; the right-click menu over two rows is headed by their count, the delete
 *       last under a line; the bar the ticks bring
 *       up offers Edit and Delete; the row's own buttons stand at full strength with the pointer away
 *   ts8 a category's row in Replies: its glyph on its colour, and every scenario for a supporting category and nothing for another
 *   ts9 the designer's second reading, measured: the corner's discs stand where they stood when the bar of the rows selected comes, its
 *       parts ending to their left; a catalog page's title stands 14px over what follows; a row of Scenarios, a reply's and a
 *       category's are 43px
 *   ts10 her words: the bar's counts, a category's icon's and colour's names in its editor's tooltips, English and Polish; a clause
 *       standing for a missing name is regular and dim
 *   ts11 one selection on Replies and Scenarios: a box adds its row to the rows selected, a plain click lets go of the rest, and
 *       Scenarios' heading box stands mixed while some rows are selected
 *   ts12 a used category's Delete refused under its row, with Select these replies; an empty category deleted from its menu, one change
 *       and its Undo, and the same two buttons on every category's row; a scenario's the same
 *   ts13 Scenarios, and the categories in Replies: the pencil, F2 (the editor with the hand in the name) and Enter on a row walked to
 *   ts14 Up, Home, End and the list's edges; a right click on a row not chosen chooses it alone; Shift over a row a search hides,
 *       and the rows chosen marked again when the search goes; Shift in Scenarios
 *   ts15 on a catalog with an edition: Retire, Restore and Delete only where every row chosen takes them; Retire of two and its Undo
 *   ts16 Shelves: a tile chosen, added, ticked, opened by a double click and Enter, and its menu
 *   ts18 Catalogs and the Archive: a click selects a catalog and opens nothing, a double click opens it; two selected are opened by the
 *       bar; the Archive's two picked rows are ticked, a third lets go of the older, and Esc lets go
 *   ts19 the keys and what hides a row: Space adds and takes out, Shift and an arrow takes the range, Ctrl and an arrow only walks, Ctrl+A
 *       takes the rows shown, Esc lets go; a search keeps the selection, the bar counts what it hides, and Show lists exactly the selection
 *   ts17 one row measure for every list, read from Settings' Density: at Comfortable and at Compact a row of Replies, Scenarios,
 *       Categories and the Catalogs list stands at the measure, and so does a row of every other list (a table row, the computers,
 *       seats, changes, catalogs-on-a-team, quick-facts, variables, found-people, team-people and maintenance lists, each with and
 *       without a button); a row whose content needs two lines grows, its padding and least height the shared ones
 *
 * TABLES_SELECT_ONLY=<leg> runs one leg. TABLES_SELECT_SHOTS=<folder> writes shots of the scenes in both themes and languages;
 * TABLES_SELECT_LANG=pl boots a leg in Polish, for its shots alone.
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

const LEGS = ["ts1", "ts2", "ts3", "ts4", "ts5", "ts6", "ts7", "ts8", "ts9", "ts10", "ts11", "ts12", "ts13", "ts14", "ts15", "ts16", "ts17", "ts18", "ts19"];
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
let THEME = "light", LANG = process.env.TABLES_SELECT_LANG || "en", DENSITY = "comfortable";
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
  /* the Archive as the module answers a catalog never published; an answer with no list stopped every paint after it (Settings drew no title) */
  archive: async () => ({ dir: ON.dir, editions: [] }),
  host: async () => ({ version: "0.1.0", theme: THEME, lang: LANG, prefs: { density: DENSITY }, signIn: [], providers: [], tour: { offered: true, taken: true },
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
/** The right-click menu's row of these words, pressed. */
const pressMenu = async (page, words) => {
  await page.evaluate((w) => { const b = Array.from(document.querySelectorAll("#ctxMenu .mi")).find((x) => (x.querySelector("span:not(.ic)") || x).textContent.replace(/\u00a0/g, " ").trim() === w); if (b) b.click(); }, words);
  await sleep(600); await frames(page);
};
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
    f.one = seen.one.chosen.join() === R[1] && seen.one.cards.length === 0 && seen.one.ticked.join() === R[1];
    await click(page, titleOf(R[3]), { mod: "Control" });
    seen.add = await state(page);
    f.add = seen.add.chosen.slice().sort().join() === [R[1], R[3]].sort().join() && seen.add.cards.length === 0 && seen.add.ticked.slice().sort().join() === seen.add.chosen.slice().sort().join();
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
    check("ts1", held(f), "Replies: a click selects the row, ticks its box and opens no editor; Ctrl+click adds and takes out; Shift+click selects the range", { f, seen, errs: page.__errs });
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
    const m = seen.menu.menu, edit = m.indexOf("Edit"), del = m.indexOf("Delete");
    f.menu = m.length >= 4 && m[0] === "2 replies" && edit === 1 && m.indexOf("Duplicate") >= 0 && del === m.length - 1 && m[del - 1] === "-" && seen.menu.chosen.length === 2
      && !m.some((x) => /^(Open|Rename|Copy|Show on the Paths map|Retire|Restore)/.test(x));
    await pressMenu(page, "Edit");
    seen.edit = await state(page);
    f.edit = seen.edit.cards.indexOf(R[0]) >= 0 && seen.edit.cards.indexOf(R[2]) >= 0;
    await closeAll(page);
    await click(page, titleOf(R[0]));
    await click(page, titleOf(R[2]), { mod: "Control" });
    await click(page, titleOf(R[0]), { button: "right" });
    await pressMenu(page, "Delete");
    const ids = draftIds();
    seen.after = ids;
    f.deleted = ids.indexOf(R[0]) < 0 && ids.indexOf(R[2]) < 0 && ids.indexOf(R[1]) >= 0;
    f.clean = page.__errs.length === 0;
    /* the two come back, for the legs after this one */
    await page.evaluate(() => { const b = document.querySelector('#undo [data-act="card-undo"]'); if (b) b.click(); });
    await sleep(600);
    f.back = draftIds().indexOf(R[0]) >= 0 && draftIds().indexOf(R[2]) >= 0;
    await page.close();
    check("ts3", held(f), "Replies: the menu over one row offers Edit and no Open; over two it is headed by their count, leaves out the one-row acts, the delete last under"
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
      /* the head's box on Scenarios: a box of a row's box's size, never the thin line an empty inline box draws; Replies' head holds
         none, its boxes on the reply rows alone */
      const box = () => page.evaluate(() => {
        const r = (e) => (e ? e.getBoundingClientRect() : { width: 0, height: 0 });
        const head = r(document.querySelector('#main th.tk .cbx')), row = r(document.querySelector("#main [data-list][data-id] .cbx"));
        return { hw: head.width, hh: head.height, rw: row.width, rh: row.height };
      });
      seen[theme].heads = { cards: await box() };
      for (const sec of ["intents"]) { await section(page, sec); seen[theme].heads[sec] = await box(); }
      await page.close();
      const sq = (b) => b.hw >= 13 && b.hh >= 13 && b.hw === b.rw && b.hh === b.rh;
      f[theme] = seen[theme].on && seen[theme].bgOn === seen[theme].bgOff && seen[theme].glyph
        && seen[theme].heads.cards.hw === 0 && sq(seen[theme].heads.intents);
    }
    THEME = "light";
    check("ts4", held(f), "a ticked box keeps its ground and draws a tick inside, light and dark; Scenarios' head box is a box, Replies' head holds none", { f, seen });
  });
  await leg("ts5", async () => {
    const page = await boot(browser), f = {}, seen = {};
    await click(page, rowSel(R[1]) + " .cbx");
    await click(page, rowSel(R[3]) + " .cbx");
    seen.bar = await page.evaluate(() => Array.from(document.querySelectorAll("#bulk:not([hidden]) [data-act]")).map((b) => b.getAttribute("data-act") + ":" + b.textContent.trim()));
    const editAt = seen.bar.findIndex((x) => /:Edit$/.test(x));
    f.offers = editAt >= 0;
    if (editAt >= 0) { await page.evaluate((i) => document.querySelectorAll("#bulk [data-act]")[i].click(), editAt); await sleep(400); await frames(page); }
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
        const pad = document.querySelector("#main .pad"), h = pad && pad.querySelector(":scope > .rc-head > h1"), pane = pad && pad.querySelector(":scope > .pane");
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
    for (const [sec, a, b] of [["intents", ask1, ask2]]) {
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
      await click(page, '#main tr[data-id="' + b + '"] .cbx');
      s.bar = await page.evaluate(() => Array.from(document.querySelectorAll("#bulk:not([hidden]) [data-act]")).map((x) => x.textContent.trim()));
      await shot(page, sec);
      const m = s.menu, noun = sec === "intents" ? "2 scenarios" : "2 categories", del = m.indexOf("Delete");
      f[sec] = { rows: s.rows.n === 2 && s.rows.fields === 0 && s.rows.boxes === 2 && s.rows.btns >= 8 && s.rows.dim === 0,
        one: s.one.chosen.join() === a && s.one.tagWins.length === 0 && s.one.ticked.join() === a,
        two: s.two.chosen.slice().sort().join() === [a, b].sort().join() && s.two.tagWins.length === 0,
        menu: m[0] === noun && m[1] === "Edit" && m.indexOf("Open") < 0 && del === m.length - 1 && m[del - 1] === "-" && m.indexOf("Copy the name") < 0,
        dbl: s.dbl.tagWins.length === 1,
        bar: s.bar.indexOf("Edit") >= 0 && s.bar.indexOf("Delete") >= 0,
        clean: page.__errs.length === 0 };
      seen[sec] = { s, errs: page.__errs };
      await page.close();
    }
    const flat = {};
    Object.keys(f).forEach((k) => Object.keys(f[k]).forEach((x) => { flat[k + "." + x] = f[k][x]; }));
    check("ts7", held(flat), "Scenarios: no field in a row, a tick box in each, a click chooses, Ctrl+click adds, a double click opens the editor,"
      + " the menu over two is headed by their count, the delete last under a line, the bar offers Edit and Delete, the row's buttons at full strength", { flat, seen });
  });
  await leg("ts8", async () => {
    const page = await boot(browser), f = {};
    const seen = await page.evaluate((a, b, hue) => {
      const read = (id) => {
        const row = document.querySelector('#main tr.cat[data-id="' + id + '"]'), dot = row && row.querySelector(".cat-dot"), sup = row && row.querySelector(".cf-sup");
        return { glyph: !!dot && !!dot.querySelector("svg path, svg circle, svg rect, svg line, svg polyline, path, circle"), dotBg: dot ? getComputedStyle(dot).backgroundColor : "",
          sup: sup ? sup.textContent.trim() : "", supTip: sup ? sup.title : "" };
      };
      const probe = document.createElement("i"); probe.style.background = "var(--e-c" + hue + ")"; document.body.appendChild(probe);
      const want = getComputedStyle(probe).backgroundColor; probe.remove();
      return { a: read(a), b: read(b), want };
    }, moor, tide, HUE.slot);
    f.glyph = seen.a.glyph && seen.b.glyph;
    f.colour = seen.a.dotBg === seen.want;
    f.supporting = seen.a.sup === "every scenario" && seen.a.supTip === "Supporting category, relevant regardless of the scenario" && seen.b.sup === "";
    f.clean = page.__errs.length === 0;
    await page.close();
    check("ts8", held(f), "a category's row in Replies draws its glyph on its colour, and says every scenario for a supporting category and nothing for another", { f, seen });
  });
  /* ---- the designer's second reading ------------------------------------------------------------------------------------------ */
  await leg("ts9", async () => {
    const f = {}, seen = {};
    for (const theme of ["light", "dark"]) {
      THEME = theme;
      const page = await boot(browser), s = {};
      const discsAt = () => page.evaluate(() => Array.from(document.querySelectorAll("#discs:not([hidden]) .disc"))
        .filter((d) => !(d.classList.contains("q") && !d.classList.contains("on")) && d.getBoundingClientRect().width > 0)
        .map((d) => { const r = d.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.bottom)].join(); }).join(" "));
      for (const [sec, id] of [["cards", R[1]], ["intents", ask1]]) {
        if (sec !== "cards") await section(page, sec);
        const before = await discsAt();
        await click(page, '#main [data-id="' + id + '"] .cbx');
        s[sec] = await page.evaluate(() => {
          const discs = Array.from(document.querySelectorAll("#discs:not([hidden]) .disc"))
            .filter((d) => !(d.classList.contains("q") && !d.classList.contains("on")) && d.getBoundingClientRect().width > 0);
          const left = Math.min.apply(null, discs.map((d) => d.getBoundingClientRect().left));
          const bar = document.querySelector("#bulk:not([hidden])");
          const parts = bar ? Array.from(bar.querySelectorAll(":scope > :not(.spacer)")).filter((e) => e.getBoundingClientRect().width > 0) : [];
          const right = Math.max.apply(null, parts.map((e) => e.getBoundingClientRect().right));
          const h1 = document.querySelector("#main .pad > h1"), next = h1 && h1.nextElementSibling;
          const row = document.querySelector("#main [data-list][data-id]");
          const cat = document.querySelector("#main tr.cat");
          return { discs: discs.length, left, right, parts: parts.length, catH: cat ? Math.round(cat.getBoundingClientRect().height * 10) / 10 : 43, gap: h1 && next ? Math.round((next.getBoundingClientRect().top - h1.getBoundingClientRect().bottom) * 10) / 10 : null,
            rowH: row ? Math.round(row.getBoundingClientRect().height * 10) / 10 : 0 };
        });
        s[sec].still = before === (await discsAt());
        await click(page, '#main [data-id="' + id + '"] .cbx');
      }
      /* the other catalog pages' titles: the rail's first group */
      const pages = await page.evaluate(() => Array.from(document.querySelectorAll("#rail a[data-v]")).map((a) => a.getAttribute("data-v")));
      s.titles = {};
      s.errs = page.__errs.length;   /* the other pages below are visited for their titles alone, over a bridge that answers them nothing */
      /* every other page of the catalog whose title heads its page (a title sharing a head row with its controls is not one) */
      for (const v of pages.filter((x) => ["cards", "intents"].indexOf(x) < 0)) {
        await section(page, v);
        const g = await page.evaluate(() => {
          const h1 = document.querySelector("#main .pad > h1"), next = h1 && h1.nextElementSibling;
          return h1 && next && next.getBoundingClientRect().height > 0 ? Math.round((next.getBoundingClientRect().top - h1.getBoundingClientRect().bottom) * 10) / 10 : null;
        });
        if (g !== null) s.titles[v] = g;
      }
      seen[theme] = { s, errs: page.__errs };
      await page.close();
      /* THE ACTION BUTTONS NEVER MOVE (the owner's rule): the bar of the rows selected comes, and they stand where they stood, its parts
         ending to the left of them */
      f[theme + ".bar"] = ["cards", "intents"].every((k) => s[k].discs > 0 && s[k].parts > 2 && s[k].still && s[k].right <= s[k].left);
      /* Quick facts and Settings are the titled pages left since Checks, Changes and the Spreadsheet went into Review and Publish;
         Replies' title shares its line with the list's controls */
      f[theme + ".title"] = ["intents"].every((k) => s[k].gap === 14) && ["facts", "settings"].every((k) => k in s.titles)
        && Object.keys(s.titles).every((k) => s.titles[k] === 14);
      f[theme + ".rows"] = [s.cards.rowH, s.cards.catH, s.intents.rowH].every((h) => Math.abs(h - 43) <= 0.5);
      f[theme + ".clean"] = s.errs === 0;
    }
    THEME = "light";
    check("ts9", held(f), "on Replies and Scenarios the corner's buttons stand where they stood when the bar of the rows selected comes, its parts ending"
      + " to their left; every catalog page's title stands 14px over what follows; a row of Scenarios, a reply's and a category's are 43px", { f, seen });
  });
  await leg("ts10", async () => {
    const f = {}, seen = {};
    /* the designer's names of the fixture's icon (offered.icons[2]) and colour (offered.hues[3]) */
    const HUE_PL = { Blue: "Niebieski", Orange: "Pomarańczowy", Green: "Zielony", Magenta: "Magenta", Red: "Czerwony", Cyan: "Cyjan", Violet: "Fioletowy", Pink: "Różowy" };
    const W = { en: { icon: ICON === "sharp" ? "Sharp" : "?", hue: HUE.name, one: "1 scenario selected" },
      pl: { icon: ICON === "sharp" ? "Krzyżyk" : "?", hue: HUE_PL[HUE.name] || "?", one: "Zaznaczone sytuacje: 1" } };
    for (const lang of ["en", "pl"]) {
      LANG = lang;
      const page = await boot(browser), s = {};
      await section(page, "intents");
      await click(page, '#main [data-id="' + ask1 + '"] .cbx');
      s.one = await page.evaluate(() => ((document.querySelector("#bulk:not([hidden]) > b") || {}).textContent || "").replace(/\u00a0/g, " "));
      s.stand = await page.evaluate((id) => {
        const n = document.querySelector('#main tr[data-id="' + id + '"] td.t-title .n'), probe = document.createElement("i");
        probe.style.color = "var(--dim)"; document.body.appendChild(probe); const dim = getComputedStyle(probe).color; probe.remove();
        return n ? { weight: getComputedStyle(n).fontWeight, color: getComputedStyle(n).color, dim } : null;
      }, ask1);
      /* a category's editor opens from its row in Replies; its icon and colour are named there */
      await section(page, "cards");
      await click(page, '#main [data-act="tw-open"][data-id="' + moor + '"]');
      s.tips = await page.evaluate((ic, hue) => {
        const w = document.querySelector('.edw[data-kind="category"]:not([hidden])');
        const i = w && w.querySelector('[data-act="tw-icon"][data-v="' + ic + '"]'), h = w && w.querySelector('[data-act="tw-hue"][data-v="' + hue + '"]');
        return { icon: i ? [i.title, i.getAttribute("aria-label")] : null, hue: h ? [h.title, h.getAttribute("aria-label")] : null };
      }, ICON, String(HUE.slot));
      seen[lang] = { s, errs: page.__errs };
      await page.close();
      const w = W[lang];
      f[lang + ".count"] = s.one === w.one;
      f[lang + ".icon"] = !!s.tips.icon && s.tips.icon[0] === w.icon && s.tips.icon[1] === w.icon;
      f[lang + ".hue"] = !!s.tips.hue && s.tips.hue[0] === w.hue && s.tips.hue[1] === w.hue;
      f[lang + ".stand"] = !!s.stand && +s.stand.weight === 400 && s.stand.color === s.stand.dim;
      f[lang + ".clean"] = seen[lang].errs.length === 0;
    }
    LANG = "en";
    check("ts10", held(f), "the designer's words: the bar counts what is ticked, a category's icon and colour are named in its editor's tooltips,"
      + " in English and Polish; a clause standing for a missing name is regular and dim", { f, seen });
  });
  await leg("ts11", async () => {
    const f = {}, seen = {};
    for (const [sec, a, b] of [["cards", R[0], R[2]], ["intents", ask1, ask2]]) {
      const page = await boot(browser), s = {};
      if (sec !== "cards") await section(page, sec);
      const name = sec === "cards" ? titleOf : tagTitle;
      await click(page, '#main [data-id="' + b + '"] .cbx');
      s.none = await state(page);
      s.head = await page.evaluate(() => { const h = document.querySelector("#main th.tk .cbx"); return h ? [h.getAttribute("aria-checked"), h.classList.contains("some")] : null; });
      await click(page, '#main [data-id="' + b + '"] .cbx');
      await click(page, name(a));
      await click(page, '#main [data-id="' + b + '"] .cbx');
      s.other = await state(page);
      await click(page, name(b));
      s.own = await state(page);
      seen[sec] = { s, errs: page.__errs };
      await page.close();
      f[sec] = s.none.chosen.join() === b && s.none.ticked.join() === b && (sec === "cards" ? !s.head : !!s.head && s.head[0] === "mixed" && s.head[1] === true)
        && s.other.chosen.slice().sort().join() === [a, b].sort().join() && s.other.ticked.slice().sort().join() === [a, b].sort().join()
        && s.own.chosen.join() === b && s.own.ticked.join() === b && seen[sec].errs.length === 0;
    }
    check("ts11", held(f), "one selection, its tint and its ticks: a box adds its row and a plain click lets go of the rest, on Replies and Scenarios alike;"
      + " Scenarios' heading box stands mixed, and Replies' heading holds none", { f, seen });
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
      /* a category still in use, deleted from its row's menu: refused, nothing written, the sentence under its row, and one press
         selects the replies that hold it */
      const n0 = await changesN(), tags0 = onDisk().join();
      await click(page, '#main tr.cat[data-id="' + moor + '"] td.cn-c', { button: "right", dx: 60 });
      await pressMenu(page, "Delete");
      seen.used = { tags: onDisk().join() === tags0, changes: (await changesN()) - n0,
        said: await page.evaluate((id) => { const r = document.querySelector('#main tr.rw-refused[data-cat="' + id + '"] .dashed'); return r ? r.textContent.trim() : ""; }, moor),
        under: await page.evaluate((id) => { const r = document.querySelector('#main tr.rw-refused[data-cat="' + id + '"]'), p = r && r.previousElementSibling;
          return !!p && p.getAttribute("data-id") === id; }, moor),
        cover: await page.evaluate(() => !document.querySelector("#scrim").hidden) };
      f.used = seen.used.tags && seen.used.changes === 0 && seen.used.said.length > 10 && seen.used.said.indexOf("{") < 0 && seen.used.under && !seen.used.cover;
      await click(page, '#main tr.rw-refused [data-act="cat-refused-select"]');
      seen.picked = await state(page);
      const inMoor = JSON.parse(fs.readFileSync(path.join(dir, "draft.json"), "utf8")).cards.filter((c) => c.shelf === moor && !c.retired).map((c) => c.id);
      f.picked = inMoor.length > 0 && seen.picked.ticked.slice().sort().join() === inMoor.sort().join();
      /* an empty category deleted from its menu: one change, no question, and its Undo; every category's row holds the same two
         buttons, an empty one's too, so none moves */
      await page.evaluate(() => { const b = document.querySelector('#bulk [data-act="bulk-untick"]'); if (b) b.click(); }); await sleep(200);
      const n1 = await changesN();
      seen.acts = await page.evaluate(() => Array.from(new Set(Array.from(document.querySelectorAll("#main tr.cat td.r-acts"))
        .map((td) => Array.from(td.querySelectorAll("[data-act]")).map((b) => b.getAttribute("data-act")).join()))));
      await click(page, '#main tr.cat[data-id="' + buoy + '"] td.cn-c', { button: "right", dx: 60 });
      await pressMenu(page, "Delete");
      await sleep(400);
      seen.one = { tags: onDisk(), changes: (await changesN()) - n1, undo: await undoBar(page), cover: await page.evaluate(() => !document.querySelector("#scrim").hidden) };
      f.one = seen.acts.join("|") === "cat-add,tw-open" && seen.one.tags.indexOf(buoy) < 0 && seen.one.changes === 1 && !seen.one.cover
        && !!seen.one.undo && seen.one.undo.said === "Deleted the category “Buoys”." && seen.one.undo.undo;
      await pressUndo(page);
      seen.back = { tags: onDisk(), rows: await painted(page, "#main tr.cat") };
      f.oneBack = seen.back.tags.indexOf(buoy) >= 0 && seen.back.rows.indexOf(buoy) >= 0;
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
    check("ts12", held(f), "a category replies still use, deleted from its row's menu in Replies, is refused with nothing written, the sentence under its row,"
      + " and Select these replies ticks them; an empty category deleted from its menu is one change with no question and its Undo, and every"
      + " category's row holds the same two buttons; a scenario"
      + " deleted from its row is the same one change with its Undo", { f, seen });
  });
  await leg("ts13", async () => {
    const f = {}, seen = {};
    /* a category's row stands in Replies; folded, a category walks to the next */
    for (const [sec, a, b, kind, name] of [["intents", ask1, ask2, "intent", "asking about the fees"], ["cards", moor, tide, "category", "Tides"]]) {
      const page = await boot(browser), s = {};
      await section(page, sec);
      if (sec === "cards") await act(page, "reg-fold-all");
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
    check("ts13", held(f), "Scenarios, and the categories in Replies: the row's pencil opens its editor; F2 opens it with the hand in the name; Enter on a row walked to"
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
      && seen.home.focus === moor && seen.home.chosen.join() === moor && seen.above.focus === moor && seen.above.chosen.join() === moor;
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
    /* Shift in Scenarios */
    const ask3 = (await S.addTag(dir, "request", { en: "asking about the weather", pl: "pytaniem o pogodę" })).tag.id;
    try {
      const p2 = await boot(browser);
      for (const [sec, a, z, mid] of [["intents", ask1, ask3, ask2]]) {
        await section(p2, sec);
        await click(p2, tagTitle(a)); await click(p2, tagTitle(z), { mod: "Shift" });
        seen[sec] = await state(p2);
        f[sec] = seen[sec].chosen.slice().sort().join() === [a, mid, z].sort().join() && seen[sec].tagWins.length === 0;
      }
      f.clean2 = p2.__errs.length === 0;
      await p2.close();
    } finally {
      for (const id of [ask3]) { try { await S.deleteTag(dir, id); } catch (e) { /* already gone */ } }
    }
    check("ts14", held(f), "Home, End and the list's edges walk and choose, Home holding the first category; a right click on a row not chosen chooses it alone;"
      + " Shift chooses the rows shown, never one a search hides, and they stay marked when the search goes; Shift chooses a range in Scenarios", { f, seen });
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
      const bad = /^(Retire|Restore|Delete)$/;
      f.mixed = seen.retiredAndLive.length > 0 && !seen.retiredAndLive.some((x) => bad.test(x)) && seen.retiredAndLive[1] === "Edit"
        && seen.pubAndNew.length > 0 && !seen.pubAndNew.some((x) => bad.test(x)) && seen.pubAndNew[1] === "Edit";
      seen.live = await menuOf(P[0], P[1]);
      const ret = seen.live.indexOf("Retire");
      f.offered = ret === seen.live.length - 1 && seen.live[ret - 1] === "-";
      await pressMenu(page, "Retire");
      await sleep(800); await frames(page);
      seen.retired = { flags: flags(), st: await state(page),
        undo: await page.evaluate(() => { const u = document.querySelector("#undo:not([hidden])"); return u ? u.textContent.replace(/\u00a0/g, " ") : ""; }) };
      f.retired = seen.retired.flags[P[0]] && seen.retired.flags[P[1]] && /Retired: 2 replies/.test(seen.retired.undo)
        && seen.retired.st.chosen.length === 0;
      await page.evaluate(() => { const b = document.querySelector('#undo [data-act="card-undo"]'); if (b) b.click(); });
      await sleep(800); await frames(page);
      seen.undone = { flags: flags(), st: await state(page) };
      f.undone = !seen.undone.flags[P[0]] && !seen.undone.flags[P[1]] && seen.undone.flags[P[2]];
      f.clean = page.__errs.length === 0;
      seen.errs = page.__errs;
      await page.close();
    } finally { ON = { dir, name: "Quayside" }; }
    check("ts15", held(f), "Replies with several chosen: Retire, Restore and Delete stand only where every row chosen takes them; Retire of two is one"
      + " change, the rows are let go, and its Undo puts both back", { f, seen });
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
    f.tick = seen.tick.chosen.slice().sort().join() === tiles.slice(0, 3).sort().join() && seen.tick.ticked.slice().sort().join() === tiles.slice(0, 3).sort().join();
    f.dbl = seen.dbl.cards.indexOf(tiles[0]) >= 0;
    f.enter = seen.enter.cards.indexOf(tiles[1]) >= 0;
    f.menu = seen.menu.indexOf("Edit") >= 0 && seen.menu.indexOf("Open") < 0 && seen.menu[0] === "Edit"
      && seen.menu[seen.menu.length - 1] === "Delete reply" && seen.menu[seen.menu.length - 2] === "-";
    f.clean = page.__errs.length === 0;
    seen.errs = page.__errs;
    await page.close();
    check("ts16", held(f), "Shelves: a click chooses a tile, Ctrl or its box adds, a double click or Enter opens its editor,"
      + " and its menu is Replies' own", { f, seen });
  });
  await leg("ts18", async () => {
    const f = {}, seen = {};
    const pm = await S.newProject(root, "Breakwater", [{ code: "en", name: "English" }]);
    const shelf = (await S.addTag(pm.dir, "shelf", { en: "Walls" })).tag.id;
    for (const n of [1, 2, 3]) {
      await S.addCard(pm.dir, shelf, "Wall " + n, "The wall " + n + " line.");
      await publishFull({ project: pm.dir, notes: "Number " + n, now: "2026-10-0" + n + "T10:00:00.000Z" });
    }
    const was = { projects: handlers.projects, archive: handlers.archive, diff: handlers.diffEditions };
    const two = [{ dir, name: "Quayside", edited: 2 }, { dir: pm.dir, name: "Breakwater", edited: 1 }];
    handlers.projects = async () => ({ root, made: true, projects: two });
    handlers.archive = (d) => wire(S.archiveTimeline(d));
    handlers.diffEditions = (...a) => wire(S.diffEditions(...a));
    ON = { dir: pm.dir, name: "Breakwater" };
    const lib = (page) => page.evaluate(() => ({ sel: Array.from(document.querySelectorAll('#main tr.sel[data-list="library"]')).map((r) => r.getAttribute("data-id")),
      on: Array.from(document.querySelectorAll('#main tr[data-list="library"] .cbx.on')).length, bar: (document.querySelector("#bulk:not([hidden])") || {}).textContent || "",
      tabs: Array.from(document.querySelectorAll('.tab[data-act="to-project"]')).length, here: !!document.querySelector("#main .lib-pane") }));
    const esc = (d) => String(d).replace(/\\/g, "\\\\");
    const row = (d) => '#main tr[data-list="library"][data-id="' + esc(d) + '"] td.t-title';
    const arch = (page) => page.evaluate(() => ({ sel: Array.from(document.querySelectorAll('#main tr.sel[data-act="arch-pick"]')).map((r) => r.getAttribute("data-e")),
      on: Array.from(document.querySelectorAll('#main tr[data-act="arch-pick"] .cbx.on')).map((r) => r.getAttribute("data-e")),
      all: Array.from(document.querySelectorAll('#main tr[data-act="arch-pick"]')).map((r) => r.getAttribute("data-e")), panes: document.querySelectorAll("#main .arch-page .pane").length }));
    try {
      const page = await boot(browser);
      await section(page, "archive"); await sleep(400);
      const eds = (await arch(page)).all;
      const ed = (e) => '#main tr[data-act="arch-pick"][data-e="' + e + '"] td.mono';
      for (const e of eds) { await click(page, ed(e)); await sleep(200); }
      seen.third = await arch(page);
      f.third = eds.length === 3 && seen.third.sel.join() === [eds[1], eds[2]].join() && seen.third.on.join() === seen.third.sel.join() && seen.third.panes === 2;
      await shot(page, "archive-selected");
      await page.keyboard.press("Escape"); await sleep(200);
      seen.esc = await arch(page);
      f.archEsc = seen.esc.sel.length === 0 && seen.esc.panes === 1;
      await act(page, "to-projects"); await act(page, "home", "library"); await sleep(300);
      await click(page, row(dir)); seen.one = await lib(page);
      f.one = seen.one.sel.join() === dir && seen.one.on === 1 && seen.one.here;
      await click(page, row(pm.dir), { mod: "Control" }); seen.two = await lib(page);
      f.two = seen.two.sel.length === 2 && seen.two.on === 2 && seen.two.here && !/Remove/.test(seen.two.bar) && /Open/.test(seen.two.bar);
      await shot(page, "catalogs-selected");
      await page.keyboard.press("Escape"); await sleep(200); f.esc = (await lib(page)).sel.length === 0;
      await click(page, row(dir), { count: 2 }); await sleep(500);
      f.dbl = await page.evaluate(() => !document.querySelector("#main .lib-pane") && document.querySelectorAll('#main tr[data-list="cards"]').length > 1);
      f.clean = page.__errs.length === 0; seen.errs = page.__errs;
      await page.close();
    } finally { ON = { dir, name: "Quayside" }; Object.assign(handlers, { projects: was.projects, archive: was.archive, diffEditions: was.diff }); if (!was.archive) delete handlers.archive; if (!was.diff) delete handlers.diffEditions; }
    check("ts18", held(f), "Catalogs: a click selects, Ctrl adds, Esc lets go and a double click opens; the Archive holds two rows, a third lets go of the older, Esc lets go", { f, seen });
  });
  await leg("ts19", async () => {
    const f = {}, seen = {};
    const page = await boot(browser), order = await painted(page);
    const bar = () => page.evaluate(() => { const b = document.querySelector("#bulk:not([hidden])"); return b ? b.textContent.replace(/\u00a0/g, " ") : ""; });
    await click(page, titleOf(order[0]));
    await page.keyboard.down("Control"); await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowDown"); await page.keyboard.up("Control"); await sleep(200);
    seen.walk = await state(page);
    f.walk = seen.walk.chosen.join() === order[0] && seen.walk.focus === order[2];
    await page.keyboard.press("Space"); await sleep(200); seen.add = await state(page);
    f.add = seen.add.chosen.join() === [order[0], order[2]].join() && seen.add.cards.length === 0;
    await page.keyboard.press("Space"); await sleep(200); f.out = (await state(page)).chosen.join() === order[0];
    await click(page, titleOf(order[1]));
    await page.keyboard.down("Shift"); await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowDown"); await page.keyboard.up("Shift"); await sleep(200);
    f.range = (await state(page)).chosen.join() === order.slice(1, 4).join();
    await page.keyboard.down("Control"); await page.keyboard.press("a"); await page.keyboard.up("Control"); await sleep(200);
    f.all = (await state(page)).chosen.join() === order.join();
    await page.keyboard.press("Escape"); await sleep(200);
    f.esc = (await state(page)).chosen.length === 0 && (await bar()) === "";
    /* a search hides one of two selected: both stay selected, the bar says one is hidden, and Show lists the two alone */
    await click(page, titleOf(order[0])); await click(page, titleOf(order[3]), { mod: "Control" });
    const word = await page.evaluate((id) => document.querySelector('#main tr[data-id="' + id + '"] td.t-title').innerText.trim(), order[0]);
    await search(page, word); seen.word = word;
    seen.rows = await painted(page); seen.bar = await bar();
    f.hidden = seen.rows.join() === order[0] && /2 replies selected/.test(seen.bar) && /1 of them not shown/.test(seen.bar) && /Show/.test(seen.bar);
    await shot(page, "search-hides");
    await page.evaluate(() => document.querySelector('#bulk [data-act="sel-show"]').click()); await sleep(300);
    f.show = (await painted(page)).join() === [order[0], order[3]].join() && !/not shown/.test(await bar());
    await page.evaluate(() => document.querySelector('#bulk [data-act="sel-show"]').click()); await sleep(300);
    f.back = (await painted(page)).join() === order[0];
    await page.evaluate(() => document.querySelector('#bulk [data-act="bulk-untick"]').click()); await sleep(200);
    f.clear = (await state(page)).chosen.length === 0 && (await bar()) === "";
    f.clean = page.__errs.length === 0; seen.errs = page.__errs;
    await page.close();
    check("ts19", held(f), "the keys: Ctrl and an arrow walks, Space adds, Shift and an arrow takes the range, Ctrl+A the rows shown, Esc lets go; a search keeps"
      + " the selection and says what it hides, and Show lists it", { f, seen });
  });
  await leg("ts17", async () => {
    const f = {}, seen = {};
    /* the lists that are not a table of this catalog, as markup of their own classes put into the page's own stylesheet; a long variant
       holds a second line of text */
    const one = "<span>Berth ready</span>", two = "<span>Berth ready<br>and a second line of text</span>";
    const btn = '<button class="btn sm">Edit</button>', big = '<button class="btn">Edit</button>';
    const FIX = {
      table: (x) => "<table><tr><td>" + x + "</td><td>b</td></tr></table>",
      "table + button": (x) => "<table><tr><td>" + x + "</td><td>" + btn + "</td></tr></table>",
      "table + full button": (x) => "<table><tr><td>" + x + "</td><td>" + big + "</td></tr></table>",
      computers: (x) => '<div class="ac-g c4">' + x + "<span>b</span><span>c</span><span>d</span></div>",
      "computers + button": (x) => '<div class="ac-g c4">' + x + "<span>b</span><span>c</span>" + btn + "</div>",
      seats: (x) => '<div class="sg">' + x + "<span>b</span><span>c</span><span>d</span></div>",
      "seats + button": (x) => '<div class="sg">' + x + "<span>b</span><span>c</span>" + big + "</div>",
      changes: (x) => '<div class="pwc-chg"><b>' + x + "</b><span>b</span><span>c</span><span>d</span><span>e</span></div>",
      "changes + button": (x) => '<div class="pwc-chg"><b>' + x + "</b><span>b</span><span>c</span><span>d</span>" + big + "</div>",
      "catalogs on a team": (x) => '<div class="clines"><div class="cline"><span></span>' + x + "<span>c</span></div></div>",
      "catalogs on a team + button": (x) => '<div class="clines"><div class="cline"><span></span>' + x + big + "</div></div>",
      "quick facts": (x) => '<ul class="fg-list"><li>' + x + "<span>b</span><span>c</span></li></ul>",
      variables: (x) => '<div class="vr-list"><a class="vr-li">' + x + "</a></div>",
      "found people": (x) => '<ul class="adm-found"><li>' + x + "</li></ul>",
      "team people": (x) => '<div class="wrow">' + x + "</div>",
      maintenance: (x) => '<div class="mt-row"><span class="k">' + x + "</span><span>b</span></div>",
      "maintenance + button": (x) => '<div class="mt-row mt-act"><span class="k">' + x + "</span>" + big + "</div>",
    };
    for (const density of ["comfortable", "compact"]) {
      DENSITY = density;
      const want = density === "compact" ? 33 : 43, pad = density === "compact" ? 5 : 10;
      const page = await boot(browser), s = {};
      s.root = await page.evaluate(() => [document.documentElement.getAttribute("data-density"), getComputedStyle(document.documentElement).getPropertyValue("--row-h").trim()]);
      const rowsOf = () => page.evaluate(() => Array.from(document.querySelectorAll("#main tr[data-id]")).map((r) => Math.round(r.getBoundingClientRect().height * 10) / 10));
      s.cards = await rowsOf();
      await section(page, "intents"); s.intents = await rowsOf();
      await section(page, "categories"); s.categories = await rowsOf();
      await act(page, "to-projects"); await act(page, "home", "library");
      s.library = await page.evaluate(() => Array.from(document.querySelectorAll("#main .lib-pane tr[data-ctx], #main .lib-pane tbody tr")).filter((r) => r.querySelector("td"))
        .map((r) => Math.round(r.getBoundingClientRect().height * 10) / 10));
      s.lists = await page.evaluate((html) => {
        const main = document.getElementById("main"), had = main.className, out = {};
        main.classList.add("adm");
        const host = document.createElement("div");
        host.style.cssText = "position:absolute;left:0;top:0;width:900px;visibility:hidden";
        main.appendChild(host);
        const tall = (el) => Math.round(el.getBoundingClientRect().height * 10) / 10;
        for (const k of Object.keys(html)) {
          const make = (h) => { host.innerHTML = h; return host.querySelector("tr, .ac-g, .sg, .pwc-chg, .cline, .fg-list li, .vr-li, .adm-found li, .wrow, .mt-row"); };
          const a = make(html[k].one), h1 = a ? tall(a) : 0;
          const b = make(html[k].two), h2 = b ? tall(b) : 0, cell = b && b.tagName === "TR" ? b.querySelector("td") : b;
          out[k] = { one: h1, two: h2, padTwo: cell ? parseFloat(getComputedStyle(cell).paddingTop) : -1 };
        }
        host.remove(); main.className = had;
        return out;
      }, Object.fromEntries(Object.entries(FIX).map(([k, fn]) => [k, { one: fn(one), two: fn(two) }])));
      seen[density] = s;
      await page.close();
    }
    DENSITY = "comfortable";
    for (const density of ["comfortable", "compact"]) {
      const want = density === "compact" ? 33 : 43, pad = density === "compact" ? 5 : 10, s = seen[density];
      const at = (h) => Math.abs(h - want) <= 0.5;
      f[density + ".root"] = s.root[0] === density && s.root[1] === want + "px";
      for (const k of ["cards", "intents", "categories", "library"]) f[density + "." + k] = s[k].length > 0 && s[k].every(at);
      for (const k of Object.keys(FIX)) {
        const r = s.lists[k];
        f[density + "." + k] = at(r.one) && r.two > want + 3 && (/\+/.test(k) || r.padTwo === pad);
      }
    }
    check("ts17", held(f), "at Comfortable a row of every list stands at 43px and at Compact at 33px, whatever the list; a row of two lines grows"
      + " and keeps the shared padding", { f, seen });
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
        /* one row by a click and another by its box: both tinted, both ticked */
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
