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

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "tables-select");
const ONLY = process.env.TABLES_SELECT_ONLY || "";
const SHOTS = process.env.TABLES_SELECT_SHOTS ? path.resolve(process.env.TABLES_SELECT_SHOTS) : "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

const LEGS = ["ts1", "ts2", "ts3", "ts4", "ts5", "ts6", "ts7", "ts8"];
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
const ICON = offered.icons[2], HUE = offered.hues[3];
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
const VERBS = ["addTag", "saveTag", "deleteTag", "moveTag", "addCard", "saveCard", "deleteCard", "deleteCards", "retireCard", "retireCards",
  "restoreCard", "duplicateCard", "undoBulk", "undoDelete", "cardHistory"];
let THEME = "light", LANG = "en";
const handlers = {
  prefs: async () => ({ theme: THEME, lang: LANG, tourSeen: true }),
  projects: async () => ({ root, made: true, projects: [{ dir, name: "Quayside" }] }),
  open: async (d) => {
    const o = await wire(S.openProject(d));
    return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] });
  },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: THEME, lang: LANG, signIn: [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [{ dir, name: "Quayside" }], on: dir } }),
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
    chosen: Array.from(document.querySelectorAll("#main tr.sel[data-id]")).map((r) => r.getAttribute("data-id")),
    ticked: Array.from(document.querySelectorAll("#main tr[data-id] .cbx.on")).map((b) => b.closest("tr").getAttribute("data-id")),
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
const section = async (page, v) => {
  await page.evaluate((v) => { const b = document.createElement("button"); b.setAttribute("data-act", "section"); b.setAttribute("data-v", v);
    b.style.cssText = "position:fixed;left:-99px;top:-99px"; document.body.appendChild(b); b.click(); b.remove(); }, v);
  await sleep(400); await frames(page);
};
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
    f.single = seen.single.indexOf("Edit") >= 0 && seen.single.indexOf("Open") < 0 && seen.single.indexOf("Rename") >= 0
      && seen.single[seen.single.length - 1] === "Delete reply" && seen.single[seen.single.length - 2] === "-";
    await page.keyboard.press("Escape"); await sleep(150);
    await click(page, titleOf(R[0]));
    await click(page, titleOf(R[2]), { mod: "Control" });
    await click(page, titleOf(R[2]), { button: "right" });
    seen.menu = await state(page);
    const m = seen.menu.menu, edit = m.indexOf("Edit 2 replies"), del = m.indexOf("Delete 2 replies");
    f.menu = edit === 0 && m.indexOf("Duplicate 2 replies") >= 0 && del === m.length - 1 && m[del - 1] === "-" && seen.menu.chosen.length === 2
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
        const after = on ? getComputedStyle(on, "::after") : null;
        const head = document.querySelector('#main th.tk .cbx'), hw = head ? head.getBoundingClientRect().width : 0;
        return { head: hw, rowW: off ? off.getBoundingClientRect().width : 0, on: !!on && on.classList.contains("on"), bgOn: on ? getComputedStyle(on).backgroundColor : "", bgOff: off ? getComputedStyle(off).backgroundColor : "",
          glyph: !!after && after.content !== "none" && parseFloat(after.width) > 4 && parseFloat(after.height) > 2 };
      }, R[1], R[0]);
      await shot(page, "ticks");
      await page.close();
      f[theme] = seen[theme].on && seen[theme].bgOn === seen[theme].bgOff && seen[theme].glyph && seen[theme].head >= 13 && seen[theme].head === seen[theme].rowW;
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
      f[sec] = { rows: s.rows.n === 2 && s.rows.fields === 0 && s.rows.boxes === 2 && s.rows.dim === 0,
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
        if (first) { await click(page, tagTitle(first)); await click(page, '#main tr[data-id="' + first + '"] .cbx'); }
        await shot(page, sec);
      }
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
