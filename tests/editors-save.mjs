/* STUDIO'S EDITORS WRITE AT SAVE, AS THE DESK'S DO: node tests/editors-save.mjs
 *
 * gate-kind: node
 *
 * The owner's note on the editors' Done (item 23 of his findings), as ruled: Cancel and Save replace it, and a saved entry's window holds
 * everything it shows until Save (the desk's src/modules/card-editor.js meSave, and src/modules/editors.js for a category's look). The
 * page reads the saved entry; another writer's change is taken into the window where the window has not changed the same field, and
 * Save asks where both did. Nothing held is lost without a word.
 *
 * Headless Chrome on ui/index.html, served over a local port, its bridge answered by the real module over a scratch catalog
 * (src/studio.mjs), every word invented; 1440 by 900. What is on disk is read back through the same module.
 *
 *   es1  a saved reply's, category's and scenario's window ends in Cancel and Save, with no Done, in each language from the table
 *   es2  typing in a reply's window writes nothing: the disk and the table keep the saved title, and the window is marked unsaved
 *   es3  Save writes only what the window changed, the window stays open, and the mark goes
 *   es4  Cancel discards everything the window holds (its text, its category, its commitment), the disk and the table untouched, and
 *        the Undo bar brings the window back with what it held
 *   es5  a minimised window keeps what was typed in it, and brought back it is still unsaved
 *   es6  the table renaming a reply while its window holds other typing: the window takes the new title, and Save writes only the text
 *   es7  the same field changed in the window and in the table: Save asks which to keep, and the window's is kept when that is chosen
 *   es8  Duplicate copies what the window holds, and the reply it was pressed on keeps its saved text on disk
 *   es9  a reply deleted elsewhere closes its window, and a line says so
 *   es10 a closing nobody asked for (another screen letting the reply in hand go) leaves a window holding changes minimised
 *   es11 Studio's window closing over unsaved editors asks first, in the desk's shape: its title, one editor named or several counted,
 *        Cancel then Confirm, as every bubble of Studio's, with Cancel holding the focus; Cancel keeps Studio, Confirm closes it
 *   es12 a category's window holds its name, icon, colour and supporting mark until Save: Cancel leaves the disk as it was, Save writes
 *   es13 a scenario's window holds its forms until Save
 *   esE  no page error
 *   es0  every leg ran
 *
 * WHAT IT CANNOT SEE: the shell's own close (shell/main.js), which this page's hold answers; tests/tray-studio.mjs holds that wiring.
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
const SCRATCH = path.join(ROOT, "scratch", "editors-save");
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0;
function check(id, ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---- the tree served read-only ----------------------------------------------------------------------------------------------------- */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css",
  ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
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

/* ---- the catalog: two languages, two categories, a scenario, four replies ---------------------------------------------------------- */
clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const dir = (await S.newProject(root, "Harbour", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
const shelf = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
const shelf2 = (await S.addTag(dir, "shelf", { en: "Fuel", pl: "Paliwo" })).tag.id;
const scen = (await S.addTag(dir, "request", { en: "with a berth", pl: "z miejscem" }, { en: "a berth", pl: "miejsce" })).tag.id;
const c1 = (await S.addCard(dir, shelf, "Berth ready", "Your berth is ready.")).card.id;
const c2 = (await S.addCard(dir, shelf, "Opening hours", "Open at eight.")).card.id;
const c3 = (await S.addCard(dir, shelf, "Fuel dock", "Fuel at the north quay.")).card.id;
const c4 = (await S.addCard(dir, shelf, "Showers", "Showers by the office.")).card.id;
await S.saveCard(dir, c1, { requests: [scen] });
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
/* Every write the page sends, by verb, with what it named. */
const SENT = [];
const sent = (verb) => SENT.filter((x) => x.verb === verb);
let LANG = "en", CLOSED = 0;
const handlers = {
  prefs: async () => ({ theme: "light", lang: LANG, tourSeen: true }),
  projects: async () => ({ root, made: true, projects: [{ dir, name: "Harbour" }] }),
  open: async (d) => {
    const o = await wire(S.openProject(d));
    return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] });
  },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: "light", lang: LANG, signIn: [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [{ dir, name: "Harbour" }], on: dir } }),
  licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }),
  teams: async () => ({ ok: true, teams: [] }),
  proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}),
  tour: async () => ({ offered: true, taken: true }), seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}),
  addTag: (...a) => wire(S.addTag(...a)), addCard: (...a) => wire(S.addCard(...a)), cardHistory: (d, i) => wire(S.cardHistory(d, i)),
  saveCard: (d, id, patch) => { SENT.push({ verb: "saveCard", id, keys: Object.keys(patch || {}).sort() }); return wire(S.saveCard(d, id, patch)); },
  saveTag: (d, id, patch) => { SENT.push({ verb: "saveTag", id, keys: Object.keys(patch || {}).sort() }); return wire(S.saveTag(d, id, patch)); },
  renameTag: (d, id, text) => { SENT.push({ verb: "renameTag", id }); return wire(S.renameTag(d, id, text)); },
  duplicateCard: (d, id) => { SENT.push({ verb: "duplicateCard", id }); return wire(S.duplicateCard(d, id)); },
  deleteCard: (d, id) => { SENT.push({ verb: "deleteCard", id }); return wire(S.deleteCard(d, id)); },
  moveCards: (d, ids, to) => { SENT.push({ verb: "moveCards", ids }); return wire(S.moveCards(d, ids, to)); },
  close: async () => { CLOSED++; return { ok: true }; },
};
const disk = async () => (await S.openProject(dir)).draft;
const diskCard = async (id) => (await disk()).cards.find((c) => c.id === id) || null;
const diskTag = async (id) => (await disk()).tags.find((t) => t.id === id) || null;

/* ---- a page: the catalog open on Replies ------------------------------------------------------------------------------------------ */
async function boot(browser, lang) {
  LANG = lang || "en";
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
const settle = async (page, ms) => { await sleep(ms || 200); await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))); };
/** A control pressed as a script presses it; false where there is none. */
const tap = (page, sel) => page.evaluate((q) => { const e = document.querySelector(q); if (!e) return false; e.click(); return true; }, sel);
/** An act run as its own button runs it, through the page's one press handler, for a door this page has no button for. */
const act = (page, name) => page.evaluate((a) => { const b = document.createElement("button"); b.setAttribute("data-act", a); b.hidden = true;
  document.body.appendChild(b); b.click(); b.remove(); }, name);
async function openReply(page, id) {
  await page.evaluate((x) => document.querySelector('#main tr.pick[data-id="' + x + '"]').click(), id);
  await page.waitForFunction((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]'); return !!w && w.getClientRects().length > 0; }, { timeout: 8000 }, id);
  await settle(page, 250);
  return "#" + (await page.evaluate((x) => document.querySelector('.edw[data-card="' + x + '"]').id, id));
}
async function openTag(page, section, id) {
  await tap(page, '#rail [data-act="section"][data-v="' + section + '"]'); await settle(page);
  await page.waitForFunction((x) => !!document.querySelector('#main [data-act="tw-open"][data-id="' + x + '"]'), { timeout: 8000 }, id);
  await tap(page, '#main [data-act="tw-open"][data-id="' + id + '"]');
  const kind = section === "categories" ? "category" : "intent";
  await page.waitForFunction((k) => { const w = document.querySelector("#edw-" + k); return !!w && w.getClientRects().length > 0; }, { timeout: 8000 }, kind);
  await settle(page);
  return "#edw-" + kind;
}
/** Typed as a person types: the field focused, its text selected and replaced key by key. */
async function typeIn(page, sel, words) {
  await page.evaluate((q) => { const f = document.querySelector(q); f.focus(); f.select(); }, sel);
  await page.keyboard.type(words, { delay: 5 });
  await settle(page, 120);
}
const valueOf = (page, sel) => page.evaluate((q) => { const f = document.querySelector(q); return f ? f.value : null; }, sel);
const rowTitle = (page, id) => page.evaluate((x) => { const r = document.querySelector('#main tr[data-id="' + x + '"] .t-title');
  return r ? r.textContent.replace(/\s+/g, " ").trim() : null; }, id);
const dirty = (page, w) => page.evaluate((q) => { const e = document.querySelector(q); return !!e && e.classList.contains("ed-dirty"); }, w);
const shown = (page, w) => page.evaluate((q) => { const e = document.querySelector(q); return !!e && !e.hidden && e.getClientRects().length > 0
  && !e.classList.contains("ed-min"); }, w);
/** The window standing for a reply, minimised or not; an element the host has put away (hidden) is no window. */
const winOf = (page, id) => page.evaluate((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]:not([hidden])'); return w ? "#" + w.id : null; }, id);
async function minimise(page, w) { await tap(page, w + ' [data-act="ed-min"]'); await settle(page, 300); }
async function bringBack(page) { await tap(page, "#discEds"); await settle(page, 300); }
/** The table's own Rename on a row, from its context menu: the name typed and kept with Enter. */
async function renameRow(page, id, words) {
  const at = await page.evaluate((x) => { const r = document.querySelector('#main tr.pick[data-id="' + x + '"]').getBoundingClientRect();
    return { x: r.left + 40, y: r.top + r.height / 2 }; }, id);
  await page.mouse.click(at.x, at.y, { button: "right" }); await settle(page);
  const ok = await page.evaluate(() => { const m = Array.from(document.querySelectorAll('[data-act="ctx-item"]')).find((b) => /Rename/.test(b.textContent));
    if (!m) return false; m.click(); return true; });
  if (!ok) throw new Error("no Rename in the row's menu");
  await settle(page);
  await page.evaluate(() => { const f = document.querySelector("[data-naming]"); f.focus(); f.select(); });
  await page.keyboard.type(words, { delay: 5 });
  await page.keyboard.press("Enter");
  await settle(page, 600);
}
async function deleteRow(page, id) {
  const at = await page.evaluate((x) => { const r = document.querySelector('#main tr.pick[data-id="' + x + '"]').getBoundingClientRect();
    return { x: r.left + 40, y: r.top + r.height / 2 }; }, id);
  await page.mouse.click(at.x, at.y, { button: "right" }); await settle(page);
  await page.evaluate(() => { const m = Array.from(document.querySelectorAll('[data-act="ctx-item"]')).find((b) => /Delete reply/.test(b.textContent)); if (m) m.click(); });
  await settle(page, 600);
}
const T = (page, s, v) => page.evaluate((x, y) => window.STUDIO_T.T(x, y || undefined), s, v || null);
const errs = [];

const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-first-run", "--no-default-browser-check", "--disable-gpu"] });
try {
  /* ---- es1: the foot, in English and in Polish -------------------------------------------------------------------------------- */
  for (const lang of ["en", "pl"]) {
    const page = await boot(browser, lang);
    const foot = (w) => page.evaluate((q) => Array.from(document.querySelectorAll(q + " .foot [data-act]")).map((b) => [b.getAttribute("data-act"), b.textContent.trim()]), w);
    const rw = await openReply(page, c1), reply = await foot(rw);
    await tap(page, rw + ' [data-act="ed-x"]'); await settle(page, 300);
    const cw = await openTag(page, "categories", shelf), cat = await foot(cw);
    await tap(page, cw + ' [data-act="ed-x"]'); await settle(page, 300);
    const sw = await openTag(page, "intents", scen), sc = await foot(sw);
    const words = { cancel: await T(page, "Cancel"), save: await T(page, "Save") };
    const ends = (f, c, s) => { const a = f.map((x) => x[0]), i = a.indexOf(c), j = a.indexOf(s);
      return i >= 0 && j === a.length - 1 && i === j - 1 && !a.some((x) => /done/.test(x)) && f[i][1] === words.cancel && f[j][1] === words.save; };
    check("es1-" + lang, ends(reply, "ce-cancel", "ce-save") && ends(cat, "tw-cancel", "tw-save") && ends(sc, "tw-cancel", "tw-save")
      && (lang === "en" ? words.cancel === "Cancel" && words.save === "Save" : words.cancel === "Anuluj" && words.save === "Zapisz"),
      "a saved reply's, category's and scenario's window ends in Cancel and Save, with no Done (" + lang + ")", { reply, cat, sc, words });
    errs.push(...page.__errs);
    await page.close();
  }

  /* ---- es2 to es5: one reply's window typed in, saved, cancelled, minimised ------------------------------------------------------- */
  {
    const page = await boot(browser, "en");
    let w = await openReply(page, c1);
    const title = w + ' input.field[data-f="title"][data-l="en"]', body = w + ' textarea[data-f="body"][data-l="en"]';
    SENT.length = 0;
    await typeIn(page, title, "Berth ready now");
    await sleep(900);
    const d2 = await diskCard(c1);
    check("es2", d2.title.en === "Berth ready" && sent("saveCard").length === 0 && (await rowTitle(page, c1)) === "Berth ready"
      && (await valueOf(page, title)) === "Berth ready now" && (await dirty(page, w)),
      "typing in a reply's window writes nothing: the disk and the table keep the saved title, and the window is marked unsaved",
      { disk: d2.title, sent: SENT.slice(), row: await rowTitle(page, c1), field: await valueOf(page, title), dirty: await dirty(page, w) });

    await typeIn(page, body, "Your berth waits at the north pontoon.");
    await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900);
    const d3 = await diskCard(c1), keys = sent("saveCard").map((x) => x.keys.join("+"));
    check("es3", d3.title.en === "Berth ready now" && d3.body.en === "Your berth waits at the north pontoon." && (d3.requests || []).join() === scen
      && keys.length === 1 && keys[0] === "body+title" && (await shown(page, w)) && !(await dirty(page, w)) && (await rowTitle(page, c1)) === "Berth ready now",
      "Save writes only what the window changed, the window stays open, and the mark goes",
      { disk: { title: d3.title, body: d3.body, requests: d3.requests }, keys, shown: await shown(page, w), dirty: await dirty(page, w) });

    SENT.length = 0;
    await typeIn(page, title, "Berth gone");
    await page.evaluate((q, to) => { const s = document.querySelector(q + ' select[data-f="shelf"]'); s.value = to; s.dispatchEvent(new Event("change", { bubbles: true })); }, w, shelf2);
    await tap(page, w + ' .ce-stamp[data-act="commits"]'); await settle(page, 300);
    const heldCat = await page.evaluate((q) => document.querySelector(q + ' select[data-f="shelf"]').value, w);
    await tap(page, w + ' [data-act="ce-cancel"]'); await settle(page, 600);
    const d4 = await diskCard(c1), gone = !(await winOf(page, c1)) || !(await shown(page, w));
    const bar = await page.evaluate(() => { const b = document.querySelector("#undo"); return b && !b.hidden ? b.textContent.trim() : ""; });
    await tap(page, '#undo [data-act="card-undo"]'); await settle(page, 500);
    w = await winOf(page, c1);
    const back = w ? { field: await valueOf(page, w + ' input.field[data-f="title"][data-l="en"]'), dirty: await dirty(page, w), shown: await shown(page, w) } : null;
    check("es4", heldCat === shelf2 && gone && d4.title.en === "Berth ready now" && d4.shelf === shelf && !d4.commits && sent("saveCard").length === 0
      && sent("moveCards").length === 0 && (await rowTitle(page, c1)) === "Berth ready now" && !!bar && !!back && back.field === "Berth gone" && back.dirty && back.shown,
      "Cancel discards what the window holds (text, category, commitment), the disk and the table untouched, and Undo brings it back",
      { heldCat, gone, disk: { title: d4.title, shelf: d4.shelf, commits: d4.commits }, sent: SENT.slice(), bar, back });

    await minimise(page, w);
    const minned = !(await shown(page, w));
    await bringBack(page);
    check("es5", minned && (await shown(page, w)) && (await valueOf(page, w + ' input.field[data-f="title"][data-l="en"]')) === "Berth gone" && (await dirty(page, w))
      && (await diskCard(c1)).title.en === "Berth ready now",
      "a minimised window keeps what was typed in it, and brought back it is still unsaved", { minned });
    errs.push(...page.__errs);
    await page.close();
  }

  /* ---- es6 and es7: another writer while a window holds typing -------------------------------------------------------------------- */
  {
    const page = await boot(browser, "en");
    let w = await openReply(page, c3);
    await typeIn(page, w + ' textarea[data-f="body"][data-l="en"]', "Fuel at the south quay.");
    await minimise(page, w);
    SENT.length = 0;
    await renameRow(page, c3, "Fuel berth");
    const renamed = (await diskCard(c3)).title.en;
    await bringBack(page);
    w = await winOf(page, c3);
    const took = await valueOf(page, w + ' input.field[data-f="title"][data-l="en"]'), kept = await valueOf(page, w + ' textarea[data-f="body"][data-l="en"]');
    SENT.length = 0;
    await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 900);
    const d6 = await diskCard(c3), keys = sent("saveCard").map((x) => x.keys.join("+"));
    check("es6", renamed === "Fuel berth" && took === "Fuel berth" && kept === "Fuel at the south quay." && d6.title.en === "Fuel berth"
      && d6.body.en === "Fuel at the south quay." && keys.length === 1 && keys[0] === "body",
      "the table renaming a reply while its window holds other typing: the window takes the new title, and Save writes only the text",
      { renamed, took, kept, disk: { title: d6.title, body: d6.body }, keys });
    await tap(page, w + ' [data-act="ed-x"]'); await settle(page, 300);

    w = await openReply(page, c2);
    await typeIn(page, w + ' input.field[data-f="title"][data-l="en"]', "Hours by the window");
    await minimise(page, w);
    await renameRow(page, c2, "Hours by the table");
    await bringBack(page);
    w = await winOf(page, c2);
    SENT.length = 0;
    await tap(page, w + ' [data-act="ce-save"]'); await settle(page, 500);
    const asked = await page.evaluate(() => ({ mine: !!document.querySelector('#dlg [data-act="ed-clash-mine"]'), theirs: !!document.querySelector('#dlg [data-act="ed-clash-theirs"]') }));
    const before = (await diskCard(c2)).title.en, wrote = sent("saveCard").length;
    await tap(page, '#dlg [data-act="ed-clash-mine"]'); await settle(page, 900);
    const d7 = await diskCard(c2);
    check("es7", asked.mine && asked.theirs && before === "Hours by the table" && wrote === 0 && d7.title.en === "Hours by the window" && !(await dirty(page, w)),
      "the same field changed in the window and in the table: Save asks which to keep, and keeps the window's when that is chosen",
      { asked, before, wrote, after: d7.title });
    errs.push(...page.__errs);
    await page.close();
  }

  /* ---- es8 to es10: Duplicate, a delete elsewhere, a closing nobody asked for ------------------------------------------------------ */
  {
    const page = await boot(browser, "en");
    let w = await openReply(page, c4);
    await typeIn(page, w + ' input.field[data-f="title"][data-l="en"]', "Showers twice");
    const n0 = (await disk()).cards.length;
    await tap(page, w + ' [data-act="card-dup"]'); await settle(page, 1000);
    const after = await disk(), made = after.cards.find((c) => c.id !== c4 && /^Showers twice/.test((c.title || {}).en || ""));
    check("es8", after.cards.length === n0 + 1 && !!made && (made.body || {}).en === "Showers by the office." && after.cards.find((c) => c.id === c4).title.en === "Showers",
      "Duplicate copies what the window holds, and the reply it was pressed on keeps its saved text on disk",
      { titles: after.cards.map((c) => (c.title || {}).en) });
    await page.close();

    const p2 = await boot(browser, "en");
    w = await openReply(p2, c4);
    await typeIn(p2, w + ' input.field[data-f="title"][data-l="en"]', "Showers soon");
    await minimise(p2, w);
    await deleteRow(p2, c4);
    const line = await p2.evaluate(() => (document.querySelector("#main") || document.body).textContent.replace(/\s+/g, " "));
    const want = await T(p2, "“{TITLE}” was deleted elsewhere, so its editor closed.", { TITLE: "Showers" });
    const gone4 = !(await diskCard(c4));
    check("es9", gone4 && !(await winOf(p2, c4)) && line.indexOf(want) >= 0,
      "a reply deleted elsewhere closes its window, and a line says so", { want, gone: gone4, window: await winOf(p2, c4), said: line.indexOf(want) >= 0 });

    w = await openReply(p2, c1);
    await typeIn(p2, w + ' input.field[data-f="title"][data-l="en"]', "Berth for later");
    await minimise(p2, w);
    await act(p2, "await-show"); await settle(p2, 400);
    const left = await p2.evaluate(() => { const b = document.querySelector("#discEds"); return b && !b.hidden ? b.textContent.trim() : ""; });
    await bringBack(p2);
    w = await winOf(p2, c1);
    check("es10", left === "1" && !!w && (await shown(p2, w)) && (await valueOf(p2, w + ' input.field[data-f="title"][data-l="en"]')) === "Berth for later" && (await dirty(p2, w)),
      "a closing nobody asked for leaves a window holding changes minimised, and brought back it holds them", { left, w });
    errs.push(...p2.__errs);
    await p2.close();
  }

  /* ---- es11: Studio's window closing over unsaved editors ------------------------------------------------------------------------ */
  {
    const page = await boot(browser, "en");
    const unload = () => page.evaluate(() => { const e = new Event("beforeunload", { cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; });
    let w = await openReply(page, c2);
    await typeIn(page, w + ' input.field[data-f="title"][data-l="en"]', "Hours, one");
    const held1 = await unload(); await settle(page, 300);
    const ask1 = await page.evaluate(() => ({ h: (document.querySelector("#dlg h2, #dlg h3") || {}).textContent || "",
      p: (document.querySelector("#dlg p") || {}).textContent || "",
      acts: Array.from(document.querySelectorAll("#dlg button")).map((b) => [b.getAttribute("data-act"), b.textContent.trim()]),
      focus: document.activeElement && document.activeElement.textContent.trim() }));
    const named = (await diskCard(c2)).title.en;
    const words = { title: await T(page, "Close Etiuda Studio?"), one: await T(page, "Unsaved changes in “{TITLE}” will be lost.", { TITLE: named }),
      many: await T(page, "Editors with unsaved changes that will be lost: {N}.", { N: 2 }), confirm: await T(page, "Confirm"), cancel: await T(page, "Cancel") };
    await page.evaluate(() => document.activeElement && document.activeElement.click()); await settle(page, 300);
    const stayed = CLOSED === 0 && !!(await winOf(page, c2));
    await minimise(page, w);
    w = await openReply(page, c3);
    await typeIn(page, w + ' input.field[data-f="title"][data-l="en"]', "Fuel, two");
    await unload(); await settle(page, 300);
    const ask2 = await page.evaluate(() => (document.querySelector("#dlg p") || {}).textContent || "");
    await tap(page, '#dlg [data-act="studio-close-go"]'); await settle(page, 400);
    check("es11", held1 && ask1.h === words.title && ask1.p === words.one && ask1.acts.length === 2 && ask1.acts[0][1] === words.cancel && ask1.acts[1][1] === words.confirm
      && ask1.focus === words.cancel && stayed && ask2 === words.many && CLOSED === 1,
      "Studio closing over unsaved editors asks first, in the desk's shape, Cancel holding the focus; Cancel keeps it, Confirm closes",
      { held1, ask1, ask2, words, closed: CLOSED });
    errs.push(...page.__errs);
    await page.close();
  }

  /* ---- es12 and es13: a category's and a scenario's window ----------------------------------------------------------------------- */
  {
    const page = await boot(browser, "en");
    let w = await openTag(page, "categories", shelf);
    SENT.length = 0;
    const was = await diskTag(shelf);
    await typeIn(page, w + ' input[data-tw="text"][data-l="en"]', "Berths");
    await page.evaluate((q) => { const b = Array.from(document.querySelectorAll(q + ' [data-act="tw-icon"]')).find((x) => x.getAttribute("data-v")); if (b) b.click(); }, w);
    await settle(page);
    await page.evaluate((q) => { const b = Array.from(document.querySelectorAll(q + ' [data-act="tw-hue"]')).find((x) => x.getAttribute("data-v")); if (b) b.click(); }, w);
    await settle(page);
    await tap(page, w + ' .cbx[data-act="tw-sup"]'); await settle(page, 700);
    const held = { sent: SENT.length, disk: JSON.stringify(await diskTag(shelf)) === JSON.stringify(was), dirty: await dirty(page, w) };
    await tap(page, w + ' [data-act="tw-cancel"]'); await settle(page, 500);
    const after = JSON.stringify(await diskTag(shelf)) === JSON.stringify(was) && SENT.length === 0;
    w = await openTag(page, "categories", shelf);
    const fresh = await valueOf(page, w + ' input[data-tw="text"][data-l="en"]');
    await typeIn(page, w + ' input[data-tw="text"][data-l="en"]', "Berths");
    await page.evaluate((q) => { const b = Array.from(document.querySelectorAll(q + ' [data-act="tw-hue"]')).find((x) => x.getAttribute("data-v")); if (b) b.click(); }, w);
    await settle(page);
    await tap(page, w + ' [data-act="tw-save"]'); await settle(page, 900);
    const t12 = await diskTag(shelf);
    check("es12", held.sent === 0 && held.disk && held.dirty && after && fresh === "Moorings" && t12.label.en === "Berths" && Number.isInteger(t12.hue)
      && !t12.supporting && (await shown(page, w)) && !(await dirty(page, w)),
      "a category's window holds its name, icon, colour and supporting mark until Save: Cancel leaves the disk as it was, Save writes",
      { held, after, fresh, saved: { label: t12.label, hue: t12.hue, icon: t12.icon, supporting: t12.supporting } });
    await tap(page, w + ' [data-act="ed-x"]'); await settle(page, 300);

    w = await openTag(page, "intents", scen);
    SENT.length = 0;
    await typeIn(page, w + ' input[data-tw="topic"][data-l="en"]', "a mooring");
    await sleep(700);
    const heldTopic = (await diskTag(scen)).topic.en, wrote = SENT.length;
    await tap(page, w + ' [data-act="tw-save"]'); await settle(page, 900);
    check("es13", heldTopic === "a berth" && wrote === 0 && (await diskTag(scen)).topic.en === "a mooring",
      "a scenario's window holds its forms until Save", { heldTopic, wrote, saved: (await diskTag(scen)).topic });
    errs.push(...page.__errs);
    await page.close();
  }
  check("esE", !errs.length, "no page error", errs);
} catch (e) {
  check("run", false, "crashed: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | "));
} finally {
  await browser.close().catch(() => {});
  server.close();
}
const EXPECTED = 15;
check("es0", checks === EXPECTED, "every leg ran: " + checks + " of " + EXPECTED);
if (!process.argv.includes("--keep")) dropScratch(SCRATCH, "editors-save");
process.stdout.write("#counts checks=" + checks + " failed=" + fails + " expected=" + (EXPECTED + 1) + "\n");
process.exitCode = fails ? 1 : 0;
