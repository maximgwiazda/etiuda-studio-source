/* SCENARIOS AND VARIABLES ON THE TABLE OF REPLIES (ui/app.js paintTags and paintVarList over ui/page-table.js), in a real page over a
 * scratch catalog, every word invented: node tests/scenarios-variables.mjs [--keep]
 *
 * gate-kind: node
 *
 *   sv1  a scenario moves by Alt and an arrow, and carried by the pointer, each one Undo that puts the file back byte for byte; sorted, it
 *        stays and nothing is written
 *   sv2  Delete takes a scenario off its replies with one Undo; one a variable's rule asks for stays, and the line under it names the variable
 *   sv3  a row shows its linked replies; a filter chip lists the ones with none; New reply makes a reply linked to it; Link replies links and
 *        unlinks in one list, one Undo
 *   sv4  the variables stand in three groups by what they fill in, no brace in a name or in the words; a group folds by Left and opens by Right
 *   sv5  a name nothing fills takes the closest variable in every reply and in an editor open on one, and the Undo puts back both, the same
 *        variable rightly used elsewhere in that editor left alone
 *   sv6  a variable replies use is kept, its editor open where it is used, each reply a press away; one nothing uses goes, and its Undo
 *        brings it back
 *   sv7  the round + makes what the page holds
 *   sv8  a mending undone from the publish window's list of changes leaves an open editor's own uses of that variable as they are
 *   sv9  what is typed in a variable's editor is held through its sections, its button and another page, and nothing is written until Save;
 *        Cancel leaves the file as it was, byte for byte
 *   sv10 closing over typing asks nothing and its Undo brings the window back with it; a restart gives back both a changed and a new one
 *   sv11 a new name goes into the replies, an open reply's typing and the variable's own window in one step, and one Undo takes all of it
 *        back; a name another variable has is refused at its field
 *   sv12 another writer's change to a part left alone is taken in, and Save keeps both; one to the part typed in is said, Save keeps the
 *        window's. The hours too
 *   sv13 a variable deleted elsewhere while typed in becomes a new one with its words, and Create adds it
 *   sv14 a name in a reply's preview opens its variable's editor, a name nothing fills a new variable; Insert variable's menu has a pen
 *        a row and New variable; two new variables stand side by side and nothing asks to discard one
 *   sv15 a rule is added, given its condition, moved and taken away in the window, and Save writes it; Create with nothing said is refused
 *        at its fields
 *   sv16 one of Etiuda's own put back with typing in its window: the Undo returns the typing too
 *   sv17 what is typed in a new variable while its Create is being written stays in the window, now the saved variable's own, unsaved, its
 *        tab in front or not; a name another writer took meanwhile is said on the return
 *   sv18 the same for a new scenario and a new category, the replies ticked for it linked
 *   sv19 the same for a new reply, one text and Steps; a second press of Create while the first writes makes no second reply
 *   sv20 what is typed in a saved reply while its Save is being written stays in the window, unsaved, its tab in front or not
 *   sv21 a new variable's one field holds no placeholder, and "A variable needs a name." goes once the name has filled itself in
 *   sv22 a new scenario or category with nothing written is told as a variable is: a red line under the field, the hand in it, and the
 *        section says Something is missing
 *   sv23 a scenario, category, variable or reply just made is brought into view in its list and selected there
 *   sv24 at 1440 by 900 a reply's window is tall enough for its note, and a variable in its text, or in a new reply's, stands marked
 *   sv25 a catalog with no scenario says so in the middle of the page, with its mark and New scenario
 *   sv26 a category or a variable just made at its list's foot stands clear of the round buttons
 *   sv27 with motion on, a scenario just made stands clear of the bar that rose for it
 *
 * SV_ONLY=<leg> runs one leg. What it cannot see is the real window, which is the window legs'.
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
const SCRATCH = path.join(ROOT, "scratch", "scenarios-variables");
const ONLY = process.env.SV_ONLY || "", KEEP = process.argv.includes("--keep");
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

const LEGS = ["sv1", "sv2", "sv3", "sv4", "sv5", "sv6", "sv7", "sv8", "sv9", "sv10", "sv11", "sv12", "sv13", "sv14", "sv15", "sv16", "sv17", "sv18", "sv19", "sv20", "sv21", "sv22", "sv23", "sv24", "sv25", "sv26", "sv27"];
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

/* ---- the catalog ---------------------------------------------------------------------------------------------------------------- */
clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
let made = 0, C = null, ASIDE = null, KEPT = [];
async function catalog() {
  const root = path.join(SCRATCH, "p" + (++made)), rule = (en, when) => ({ when: when || [], write: { en } });
  fs.mkdirSync(root, { recursive: true });
  const dir = (await S.newProject(root, "Quayside", [{ code: "en", name: "English" }])).dir;
  await S.openProject(dir);
  const shelf = (await S.addTag(dir, "shelf", { en: "Moorings" })).tag.id, T = {}, R = {};
  for (const [k, t] of [["berth", "Berth change"], ["tide", "Tide times"], ["fee", "Night fee"], ["storm", "Storm warning"]]) {
    T[k] = (await S.addTag(dir, "request", { en: t.toLowerCase() })).tag.id;
    await S.saveTag(dir, T[k], { topic: { en: t } });
  }
  for (const [k, t, b, on] of [["one", "Low water", "Low water is {LOW_TIDE}.", ["tide"]], ["two", "High water", "High water: {LOW_TYDE}. Low: {LOW_TIDE}.", ["tide", "berth"]], ["three", "Paying", "Pay at the office.", ["fee"]]]) {
    R[k] = (await S.addCard(dir, shelf, t, b)).card.id;
    await S.saveCard(dir, R[k], { requests: on.map((x) => T[x]) });
  }
  await S.saveVariables(dir, { list: [{ name: "LOW_TIDE", about: "When the tide is low", rules: [rule("at noon")] }, { name: "SPARE_KEY", about: "Where the spare key is", rules: [rule("{AGENT} has it")] },
    { name: "STORM_LINE", about: "A line for a storm", rules: [rule("stay ashore", [{ fact: "intent", op: "is", value: T.storm }]), rule("fair winds")] }] });
  const file = path.join(dir, "draft.json");
  C = { dir, root, shelf, T, R, bytes: () => fs.readFileSync(file), draft: () => JSON.parse(fs.readFileSync(file, "utf8")) };
  C.order = () => C.draft().tags.filter((t) => t.kind === "request").map((t) => Object.keys(T).find((k) => T[k] === t.id)).join();
  C.on = (k) => (C.draft().cards.find((c) => c.id === R[k]).requests || []).map((id) => Object.keys(T).find((x) => T[x] === id)).join();
  C.vr = (n) => ((C.draft().variables || {}).list || []).find((d) => d.name === n) || null;
  C.body = (k) => C.draft().cards.find((c) => c.id === R[k]).body.en;
  return C;
}
const ON = () => ({ dir: C.dir, name: "Quayside" });
const handlers = {
  prefs: async () => ({ theme: "light", lang: "en", tourSeen: true }), projects: async () => ({ root: C.root, made: true, projects: [ON()] }),
  open: async (d) => { const o = await wire(S.openProject(d)); return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] }); },
  tabs: async () => [], host: async () => ({ version: "0.1.0", theme: "light", lang: "en", prefs: {}, signIn: [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [ON()], on: C.dir }, editorsAside: ASIDE || undefined }),
  editorsKept: async (open) => { KEPT = open; return { kept: true }; }, editorsAside: async () => ({ kept: 0 }),
  licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }), teams: async () => ({ ok: true, teams: [] }),
  proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}), tour: async () => ({ offered: true, taken: true }), seatNames: async () => [],
  lintProject: async () => [], shortcuts: async () => ({}),
};
["addTag", "saveTag", "renameTag", "deleteTags", "moveTag", "linkTag", "addCard", "saveCard", "undoBulk", "changedSince", "putVariable", "deleteVariable", "mendVariableName", "changesSince", "undoChange", "publishPlan"]
  .forEach((k) => { handlers[k] = (...a) => wire(S[k](...a)); });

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
  await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 1, { timeout: 20000 });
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


/** A leg's page: its catalog open on the section, and how it reads what stands there. */
async function open(section) {
  await catalog();
  const page = await boot(browser);
  page.go = async (v) => { await page.evaluate((v) => document.querySelector('#rail [data-act="section"][data-v="' + v + '"]').click(), v); await settle(page); await settle(page); };
  await page.go(section);
  page.ids = () => page.evaluate(() => Array.from(document.querySelectorAll("#main .reg tr.pick")).map((r) => r.getAttribute("data-id")));
  page.text = (q) => page.evaluate((q) => { const e = document.querySelector(q); return e && !e.closest("[hidden]") ? e.textContent.replace(/\s+/g, " ").trim() : ""; }, q);
  page.tap = async (q) => { await page.evaluate((q) => { const e = document.querySelector(q); if (!e) throw new Error("nothing at " + q); e.click(); }, q); await settle(page); };
  page.menu = async (id, said) => {
    const p = await at(page, rowOf(id) + " td.t-title", 20);
    await page.mouse.click(p.x, p.y, { button: "right" }); await sleep(250);
    const did = await page.evaluate((said) => { const b = Array.from(document.querySelectorAll("#ctxMenu .mi")).find((b) => b.textContent.trim().startsWith(said)); if (!b) return Array.from(document.querySelectorAll("#ctxMenu .mi")).map((x) => x.textContent); b.click(); return ""; }, said);
    if (did) throw new Error("no " + said + " in the menu: " + did.join(" | "));
    await settle(page);
  };
  return page;
}
const same = (a, b) => Buffer.compare(a, b) === 0;
/* ---- a variable's editor ------------------------------------------------------------------------------------------------------- */
/** The variable's window in hand, or the one named by its key. */
const W = (key) => '.edw[data-wk' + (key ? "" : "^") + '="' + (key || "variable") + '"]:not([hidden])';
const openVar = (page, id) => page.tap(rowOf(id) + ' [data-act="vn-open"]');
/** A field of a window given a value, as a hand types it. */
const put = async (page, sel, v) => {
  await page.evaluate((q, v) => { const e = document.querySelector(q); if (!e) throw new Error("no field " + q); e.focus(); if (e.isContentEditable) e.textContent = v; else e.value = v;
    e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); }, sel, v);
  await settle(page);
};
const read = (page, sel) => page.evaluate((q) => { const e = document.querySelector(q); return !e ? null : e.isContentEditable ? e.textContent : e.value; }, sel);
/** What another Studio wrote, read by this one. */
const readAgain = async (page) => { await page.evaluate(() => window.STUDIO_HOLD.shown({ again: true })); await settle(page); };
const windows = (page) => page.evaluate(() => Array.from(document.querySelectorAll('.edw[data-wk^="variable"]')).filter((e) => !e.hidden).length);

const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
async function leg(id, line, section, fn) {
  if (ONLY && ONLY !== id) return;
  const f = {}, seen = {};
  try { const page = await open(section); await fn(page, f, seen); seen.errs = page.__errs; f.clean = page.__errs.length === 0; await page.close(); }
  catch (e) { f.threw = false; seen.threw = String((e && e.message) || e).slice(0, 400); }
  check(id, held(f), line, { f, seen });
}
try {
  await leg("sv1", "a scenario moves by Alt and an arrow and by the pointer, one Undo each; sorted, nothing is written", "intents", async (page, f, seen) => {
    const was = C.bytes();
    await focusRow(page, C.T.berth); await alt(page, "ArrowDown");
    f.stepped = C.order() === "tide,berth,fee,storm";
    seen.undo = await page.text("#undo"); f.said = /Moved “Berth change”\./.test(seen.undo);
    f.hand = await page.evaluate((id) => document.activeElement && document.activeElement.getAttribute("data-id") === id, C.T.berth);
    await pressUndo(page); f.back = same(was, C.bytes());
    await carry(page, await at(page, rowOf(C.T.berth) + " td.t-title", 20), await at(page, rowOf(C.T.fee) + " td.t-title", 40, 0.8));
    seen.carried = C.order(); f.carried = seen.carried === "tide,fee,berth,storm";
    await pressUndo(page); f.carriedBack = same(was, C.bytes());
    await page.tap('#main [data-act="sc-sort"][data-v="name"]');
    await focusRow(page, C.T.berth); await alt(page, "ArrowDown");
    f.sorted = same(was, C.bytes());
  });
  await leg("sv2", "a scenario deleted goes off its replies with one Undo; one a variable's rule asks for stays and names it", "intents", async (page, f, seen) => {
    const was = C.bytes();
    await page.menu(C.T.tide, "Delete");
    f.off = C.on("one") === "" && C.on("two") === "berth" && C.order() === "berth,fee,storm";
    seen.undo = await page.text("#undo"); f.said = /Deleted “Tide times”\. Replies no longer linked to it:[\s ]2\./.test(seen.undo);
    await pressUndo(page); f.back = same(was, C.bytes()) && (await page.ids()).length === 4;
    await page.menu(C.T.storm, "Delete");
    seen.kept = await page.text("#main .rw-refused .dashed");
    f.kept = same(was, C.bytes()) && seen.kept === "Not deleted, because the rules of “A line for a storm” use it.";
  });
  await leg("sv3", "a row shows its linked replies, a chip lists the ones with none, New reply and Link replies work from the row", "intents", async (page, f, seen) => {
    seen.row = await page.text(rowOf(C.T.tide)); f.linked = /Low water ?High water/.test(seen.row);
    await page.tap('#main .fchip[data-v="none"]');
    f.none = (await page.ids()).join() === C.T.storm;
    await page.tap('#main .fchip[data-v="none"]');
    const was = C.bytes();
    await page.menu(C.T.berth, "Link replies");
    await page.type("#linkFind", "wat"); await sleep(150);
    seen.found = await page.evaluate(() => Array.from(document.querySelectorAll("#linkList .lk-r")).map((r) => r.textContent.trim())); f.found = seen.found.join() === "High water,Low water";
    await page.tap('#linkList [data-id="' + C.R.one + '"]'); await page.tap('#linkList [data-id="' + C.R.two + '"]');
    await page.tap('#dlg [data-act="link-save"]');
    f.relinked = C.on("one") === "tide,berth" && C.on("two") === "tide";
    await pressUndo(page); f.back = same(was, C.bytes());
    await page.tap(rowOf(C.T.storm) + ' [data-act="sc-new-reply"]');
    await page.type("#newCard", "Gale tonight"); await page.type("#newCardBody", "Stay ashore.");
    await page.tap('.edw [data-act="do-card-new"]');
    const card = C.draft().cards.find((c) => c.title.en === "Gale tonight"); f.born = !!card && (card.requests || []).join() === C.T.storm;
  });
  await leg("sv4", "three groups, every variable by what it fills in and no brace in its words; Left folds a group and Right opens it", "variables", async (page, f, seen) => {
    seen.groups = await page.evaluate(() => Array.from(document.querySelectorAll("#main tr.cat .cat-n")).map((e) => e.textContent)); f.groups = seen.groups.join("|") === "Names nothing fills|Your team's|Etiuda's own";
    seen.row = await page.evaluate((q) => { const r = document.querySelector(q), t = (s) => r.querySelector(s).textContent.trim(); return [t(".t-title"), t(".w-b"), t(".c-sc"), t(".c-ed")]; }, rowOf("SPARE_KEY"));
    f.row = JSON.stringify(seen.row.slice(0, 3)) === JSON.stringify(["Where the spare key is", "your name has it", "{SPARE_KEY}"]);
    f.used = (await page.text(rowOf("LOW_TIDE") + " .c-ed")) === "2";
    seen.braces = await page.evaluate(() => Array.from(document.querySelectorAll('#main tr.pick:not([data-cat="lost"]) :is(.t-title,.w-b)')).map((e) => e.textContent).filter((t) => /[{}]/.test(t))); f.words = seen.braces.length === 0;
    await focusRow(page, "team"); await page.keyboard.press("ArrowLeft"); await settle(page); f.folded = (await page.ids()).indexOf("SPARE_KEY") < 0;
    await page.keyboard.press("ArrowRight"); await settle(page); f.opened = (await page.ids()).indexOf("SPARE_KEY") >= 0;
  });
  await leg("sv5", "the closest variable takes a lost name's place in every reply and in the editor open on one, and the Undo puts back both", "cards", async (page, f, seen) => {
    const was = C.bytes(), typed = () => page.evaluate(() => { const e = document.querySelector('.edw [data-f="body"][data-l="en"]'); return e ? e.value : null; });
    await focusRow(page, C.R.two); await page.keyboard.press("Enter"); await settle(page);
    await page.evaluate(() => { const e = document.querySelector('.edw [data-f="body"][data-l="en"]'); e.focus(); e.value += " Mind it."; e.dispatchEvent(new Event("input", { bubbles: true })); }); await settle(page);
    seen.typed = await typed();
    await page.go("variables");
    await openVar(page, "LOW_TYDE"); seen.line = await page.text(W() + " .ve-lost");
    f.offered = /Nothing fills \{LOW_TYDE\}, so the customer sees it as typed in 1 reply\. .*put another in its place\. ?Use “When the tide is low” instead/.test(seen.line);
    await page.tap(W() + ' [data-act="ve-near"]'); f.shut = (await windows(page)) === 0;
    f.mended = C.body("two") === "High water: {LOW_TIDE}. Low: {LOW_TIDE}." && (await page.ids()).indexOf("LOW_TYDE") < 0;
    seen.held = await typed(); f.held = seen.held === "High water: {LOW_TIDE}. Low: {LOW_TIDE}. Mind it.";
    await pressUndo(page); f.back = same(was, C.bytes());
    seen.after = await typed(); f.heldBack = seen.after === seen.typed && /\{LOW_TYDE\}\. Low: \{LOW_TIDE\}\. Mind it\.$/.test(seen.after);
  });
  await leg("sv6", "a variable replies use is kept, its editor open where it is used; one nothing uses goes, and its Undo brings it back", "variables", async (page, f, seen) => {
    const was = C.bytes();
    await page.menu("LOW_TIDE", "Delete"); seen.kept = await page.text(W() + ' .edp-page:not([hidden]) .edp-missing');
    f.kept = same(was, C.bytes()) && seen.kept === "Not deleted, because these replies still use it.";
    seen.where = await page.evaluate((q) => Array.from(document.querySelectorAll(q + ' [data-act="jump"]')).map((b) => b.textContent.trim()), W()); f.where = seen.where.join() === "Low water,High water";
    await page.tap(W() + ' [data-act="jump"]'); f.pressed = await page.evaluate((id) => !!document.querySelector('.edw[data-card="' + id + '"]:not([hidden])'), C.R.one);
    await page.tap('.edw[data-card="' + C.R.one + '"] [data-act="ed-x"]'); await page.go("variables");
    await page.menu("SPARE_KEY", "Delete"); f.gone = (await page.ids()).indexOf("SPARE_KEY") < 0 && !C.draft().variables.list.some((d) => d.name === "SPARE_KEY");
    seen.undo = await page.text("#undo"); f.said = /Deleted “Where the spare key is”\./.test(seen.undo);
    await pressUndo(page); f.back = same(was, C.bytes()) && (await page.ids()).indexOf("SPARE_KEY") >= 0;
    await openVar(page, "SPARE_KEY"); await page.tap(W() + ' [data-act="vr-del"]'); f.own = !C.vr("SPARE_KEY") && (await windows(page)) === 0;
  });
  await leg("sv7", "the round + makes a scenario on Scenarios, a variable on Variables and a reply on Replies", "intents", async (page, f, seen) => {
    const plus = () => page.evaluate(() => { const b = document.querySelector("#discNew"); return [b.getAttribute("data-act"), b.getAttribute("aria-label")]; });
    seen.a = await plus(); await page.go("variables"); seen.b = await plus(); await page.go("cards"); seen.c = await plus();
    f.each = seen.a.join() === "tag-new,New scenario" && seen.b.join() === "vr-new,New variable" && seen.c.join() === "card-new,New reply";
  });
  await leg("sv8", "a mending undone from the list of changes leaves what an open editor holds as it is", "cards", async (page, f, seen) => {
    const typed = () => page.evaluate(() => { const e = document.querySelector('.edw [data-f="body"][data-l="en"]'); return e ? e.value : null; });
    await focusRow(page, C.R.one); await page.keyboard.press("Enter"); await settle(page);
    await page.evaluate(() => { const e = document.querySelector('.edw [data-f="body"][data-l="en"]'); e.focus(); e.value += " Mind it."; e.dispatchEvent(new Event("input", { bubbles: true })); }); await settle(page);
    await page.go("variables");
    await openVar(page, "LOW_TYDE"); await page.tap(W() + ' [data-act="ve-near"]');
    f.mended = C.body("two") === "High water: {LOW_TIDE}. Low: {LOW_TIDE}.";
    await page.tap("#discPublish"); await settle(page);
    seen.kinds = await page.evaluate(() => Array.from(document.querySelectorAll('#dlg [data-act="pr-count"]')).map((b) => b.getAttribute("data-k")));
    for (const k of seen.kinds) {
      if (await page.evaluate(() => !!document.querySelector('#dlg [data-act="pr-undo"]'))) break;
      await page.tap('#dlg [data-act="pr-count"][data-k="' + k + '"]');
    }
    seen.rows = await page.evaluate(() => Array.from(document.querySelectorAll("#dlg .pwc-chg")).slice(0, 3).map((r) => r.textContent.replace(/\s+/g, " ").trim()));
    await page.tap('#dlg .pwc-chg[data-ctx="change"] [data-act="pr-undo"]'); await settle(page);
    seen.two = C.body("two"); f.undone = seen.two === "High water: {LOW_TYDE}. Low: {LOW_TIDE}.";
    await page.keyboard.press("Escape"); await settle(page);
    seen.shut = await page.evaluate(() => !document.querySelector('#dlg [data-act="pr-undo"]'));
    seen.held = await typed();
    await page.tap('.edw [data-act="ce-save"]'); await settle(page);
    seen.one = C.body("one"); f.saved = seen.one === "Low water is {LOW_TIDE}. Mind it.";
  });
  const ABOUT = ' [data-vr="about"]', NAME = ' [data-vr="name"]', WORDS = ' [data-vr="write"]', SAVE = ' [data-act="ve-save"]', CANCEL = ' [data-act="ve-cancel"]';
  await leg("sv9", "a variable's typing is held until Save, through its sections, its button and another page, and Cancel leaves the file as it was", "variables", async (page, f, seen) => {
    const was = C.bytes();
    await openVar(page, "LOW_TIDE"); seen.title = await page.text(W() + " .edw-head h2"); f.opened = /Edit variable/.test(seen.title);
    await put(page, W() + ABOUT, "Low tide today"); await put(page, W() + WORDS, "at one");
    f.unwritten = same(was, C.bytes()); seen.status = await page.text(W() + " .edp-status"); f.status = seen.status === "Not saved yet";
    f.dot = await page.evaluate((q) => { const d = document.querySelector(q + ' .edp-s[data-sec="words"] .edp-dot'); return !!d && !d.hidden; }, W());
    seen.see = await page.text(W() + " .pv-say"); f.see = seen.see === "Low water is at one.";
    await page.tap(W() + ' .edp-s[data-sec="where"]'); await page.tap(W() + ' [data-act="ed-min"]'); f.away = (await windows(page)) === 0;
    await page.go("cards"); await page.go("variables"); await openVar(page, "LOW_TIDE");
    f.where = await page.evaluate((q) => document.querySelector(q + ' .edp-s[data-sec="where"]').classList.contains("edp-on"), W());
    seen.held = [await read(page, W() + ABOUT), await read(page, W() + WORDS)]; f.held = seen.held.join() === "Low tide today,at one";
    await page.tap(W() + SAVE); seen.saved = C.vr("LOW_TIDE"); f.saved = seen.saved.about === "Low tide today" && seen.saved.rules[0].write.en === "at one";
    f.stays = (await windows(page)) === 1 && (await page.text(W() + " .edp-status")) === "Saved to the draft";
    const saved = C.bytes(); await put(page, W() + WORDS, "at two"); await page.tap(W() + CANCEL); await openVar(page, "LOW_TIDE"); f.cancelled = same(saved, C.bytes()) && (await read(page, W() + WORDS)) === "at one";
  });
  await leg("sv10", "closing over typing asks nothing and its Undo brings it back; a restart gives back a changed and a new variable", "variables", async (page, f, seen) => {
    await openVar(page, "SPARE_KEY"); await put(page, W() + ABOUT, "Where a key hangs"); await page.tap(W() + CANCEL);
    f.shut = (await windows(page)) === 0 && !(await page.evaluate(() => !!document.querySelector("#dlg button")));
    await pressUndo(page); f.undone = (await read(page, W() + ABOUT)) === "Where a key hangs";
    await page.tap(W() + ' [data-act="ed-min"]'); await page.tap('#main [data-act="vr-new"]'); await put(page, W() + ABOUT, "The harbour's phone number"); await put(page, W() + WORDS, "555 0100");
    seen.name = await read(page, W() + NAME); f.named = seen.name === "HARBOUR_PHONE_NUMBER";
    ASIDE = JSON.parse(JSON.stringify(await page.evaluate(() => window.STUDIO_HOLD.aside()))); seen.aside = ASIDE.length;
    const again = await boot(browser); await settle(again); await settle(again);
    seen.back = await again.evaluate(() => Array.from(document.querySelectorAll('.edw[data-wk^="variable"]')).map((e) => [e.querySelector('[data-vr="about"]').value, e.querySelector('[data-vr="write"]').textContent]).sort());
    f.back = JSON.stringify(seen.back) === JSON.stringify([["The harbour's phone number", "555 0100"], ["Where a key hangs", "{AGENT} has it"]]); f.unwritten = !C.vr(seen.name) && C.vr("SPARE_KEY").about === "Where the spare key is";
    seen.againErrs = again.__errs; await again.close(); ASIDE = null;
  });
  await leg("sv11", "a new name reaches the replies, an open reply's typing and its own window in one step, one Undo takes it back; a name in use is refused", "cards", async (page, f, seen) => {
    const was = C.bytes(), body = '.edw[data-card="' + C.R.one + '"] [data-f="body"][data-l="en"]';
    await focusRow(page, C.R.one); await page.keyboard.press("Enter"); await settle(page); await put(page, body, "Low water is {LOW_TIDE}. Mind it.");
    await page.go("variables"); await openVar(page, "LOW_TIDE");
    await put(page, W() + NAME, "spare key"); await page.tap(W() + SAVE); seen.taken = await page.text(W()); f.taken = same(was, C.bytes()) && seen.taken.includes("{SPARE_KEY} is already a variable here.") && (await read(page, W() + NAME)) === "SPARE_KEY";
    await put(page, W() + NAME, "EBB_HOUR"); seen.note = await page.text(W() + " [data-ve-name]"); f.note = /2/.test(seen.note);
    await page.tap(W() + SAVE);
    seen.bodies = [C.body("one"), C.body("two")]; f.bodies = seen.bodies.join("|") === "Low water is {EBB_HOUR}.|High water: {LOW_TYDE}. Low: {EBB_HOUR}." && !!C.vr("EBB_HOUR") && !C.vr("LOW_TIDE");
    seen.held = await read(page, body); f.held = seen.held === "Low water is {EBB_HOUR}. Mind it.";
    f.window = (await windows(page)) === 1 && (await read(page, W() + NAME)) === "EBB_HOUR";
    await put(page, W() + ABOUT, "The hour of the ebb");
    await pressUndo(page); f.back = same(was, C.bytes()); seen.after = [await read(page, body), await read(page, W() + NAME), await read(page, W() + ABOUT)];
    f.after = seen.after.join("|") === "Low water is {LOW_TIDE}. Mind it.|LOW_TIDE|The hour of the ebb" && (await windows(page)) === 1;
  });
  await leg("sv12", "another writer's change to a part left alone is kept with the window's; to the part typed in it is said, and Save then keeps the window's", "variables", async (page, f, seen) => {
    const theirs = async (n, over) => { const d = C.vr(n); await S.putVariable(C.dir, { from: n, name: n, def: Object.assign({}, d, over) }); };
    await openVar(page, "LOW_TIDE"); await put(page, W() + ABOUT, "Mine");
    await theirs("LOW_TIDE", { rules: [{ when: [], write: { en: "at two" } }] }); await page.tap(W() + SAVE);
    seen.both = C.vr("LOW_TIDE"); f.both = seen.both.about === "Mine" && seen.both.rules[0].write.en === "at two" && (await read(page, W() + WORDS)) === "at two";
    await put(page, W() + WORDS, "at three"); await theirs("LOW_TIDE", { rules: [{ when: [], write: { en: "at four" } }] }); await page.tap(W() + SAVE);
    seen.note = await page.text(W() + " .edw-note"); f.told = C.vr("LOW_TIDE").rules[0].write.en === "at four" && /^This variable changed elsewhere/.test(seen.note) && (await read(page, W() + WORDS)) === "at three";
    await page.tap(W() + SAVE); f.kept = C.vr("LOW_TIDE").rules[0].write.en === "at three" && (await page.text(W() + " .edw-note")) === "";
    await page.tap(W() + CANCEL);
    await openVar(page, "SPARE_KEY"); await put(page, W() + ABOUT, "Mine too"); await theirs("SPARE_KEY", { rules: [{ when: [], write: { en: "ask inside" } }] }); await readAgain(page);
    f.read = (await read(page, W() + WORDS)) === "ask inside" && (await read(page, W() + ABOUT)) === "Mine too"; await page.tap(W() + CANCEL);
    const H = (k) => W() + ' [data-vr="hour"][data-k="' + k + '"]', hours = (o) => S.putVariable(C.dir, { from: "GREET", name: "GREET", def: null, hours: Object.assign({ morning: "05:00", afternoon: "12:00", evening: "18:00" }, o) });
    await openVar(page, "GREET"); await page.tap(W() + ' .edp-s[data-sec="hours"]'); await put(page, H("evening"), "19:00"); await hours({}); await page.tap(W() + SAVE);
    seen.hours = C.draft().variables.hours; f.hours = JSON.stringify(seen.hours) === JSON.stringify({ morning: "05:00", afternoon: "12:00", evening: "19:00" });
    await put(page, H("evening"), "11:00"); await page.tap(W() + SAVE); seen.refused = await page.text(W() + " .edp-page:not([hidden])"); f.refused = /Three times, each later than the one before\./.test(seen.refused) && C.draft().variables.hours.evening === "19:00";
  });
  await leg("sv13", "a variable deleted elsewhere while typed in becomes a new one with its words, and Create adds it", "variables", async (page, f, seen) => {
    await openVar(page, "SPARE_KEY"); await put(page, W() + ABOUT, "Where a key hangs"); await S.deleteVariable(C.dir, "SPARE_KEY"); await readAgain(page);
    seen.head = await page.text(W()); f.told = /This variable has been deleted\. Create adds it as a new one\./.test(seen.head) && /New variable/.test(seen.head);
    seen.held = [await read(page, W() + ABOUT), await read(page, W() + NAME)]; f.held = seen.held.join() === "Where a key hangs,SPARE_KEY";
    await page.tap(W() + SAVE); seen.made = C.vr("SPARE_KEY"); f.made = !!seen.made && seen.made.about === "Where a key hangs" && seen.made.rules[0].write.en === "{AGENT} has it" && (await windows(page)) === 0;
    await openVar(page, "STORM_LINE"); await put(page, W() + ABOUT, "Gale words"); await S.deleteVariable(C.dir, "STORM_LINE"); await page.tap(W() + SAVE);
    seen.met = await page.text(W()); f.met = /Create adds it as a new one/.test(seen.met) && (await read(page, W() + ABOUT)) === "Gale words" && !C.vr("STORM_LINE");
    await page.tap(W() + SAVE); f.metMade = !!C.vr("STORM_LINE") && C.vr("STORM_LINE").rules.length === 2;
  });
  await leg("sv14", "a reply's preview and its Insert variable open the variables' editors, new ones side by side, and nothing asks to discard", "cards", async (page, f, seen) => {
    const R = '.edw[data-card="' + C.R.two + '"]';
    await focusRow(page, C.R.two); await page.keyboard.press("Enter"); await settle(page); await settle(page);
    seen.marks = await page.evaluate((q) => Array.from(document.querySelectorAll(q + " .pv-v")).map((e) => [e.getAttribute("data-v"), e.textContent, e.classList.contains("bad")]), R);
    f.marks = JSON.stringify(seen.marks) === JSON.stringify([["LOW_TYDE", "{LOW_TYDE}", true], ["LOW_TIDE", "at noon", false]]);
    await page.tap(R + ' .pv-v[data-v="LOW_TIDE"]'); f.pressed = (await read(page, W() + NAME)) === "LOW_TIDE"; f.here = await page.evaluate(() => !!document.querySelector("#main .reg:not(.pt-variables)"));
    await page.tap(W() + CANCEL); await page.tap(R + ' .pv-v[data-v="LOW_TYDE"]'); f.lost = (await read(page, W() + NAME)) === "LOW_TYDE" && /New variable/.test(await page.text(W() + " .edw-head"));
    await put(page, W() + ABOUT, "The low tide, misspelt"); await page.tap(W() + ' [data-act="ed-min"]');
    await focusRow(page, C.R.two); await page.keyboard.press("Enter"); await settle(page);
    await page.tap(R + ' [data-act="vr-insert"]'); f.pen = await page.evaluate(() => !!document.querySelector('.vr-insm .vr-pen[data-v="SPARE_KEY"]'));
    await page.tap('.vr-insm [data-act="vr-new"]'); seen.second = await read(page, W() + ABOUT); f.second = seen.second === "";
    await put(page, W() + ABOUT, "Another"); f.both = await page.evaluate(() => { const a = Array.from(document.querySelectorAll('.edw[data-wk^="variable"]')).map((e) => (e.querySelector('[data-vr="about"]') || {}).value); return a.includes("Another") && a.includes("The low tide, misspelt"); });
    f.unasked = !(await page.evaluate(() => !!document.querySelector("#dlg button")));
  });
  await leg("sv15", "a rule is added, given its condition, moved and taken away, Save writes it; Create with nothing said is refused at its fields", "variables", async (page, f, seen) => {
    const was = C.bytes(), rule = (i, a) => W() + ' [data-act="' + a + '"][data-ri="' + i + '"]';
    await openVar(page, "STORM_LINE"); await page.tap(W() + ' [data-act="vr-rule-add"]');
    seen.says = await page.text(W() + ' .edp-s[data-sec="words"]'); f.says = /A rule is unfinished/.test(seen.says);
    await page.tap(rule(1, "vr-fact-menu")); await page.tap(W() + ' .vr-menu [data-v="weekday"]'); await put(page, W() + WORDS, "it is quiet"); await page.tap(rule(1, "ve-rule-up"));
    await page.tap(rule(1, "ve-rule")); seen.when = await page.evaluate((q) => Array.from(document.querySelectorAll(q + " .ve-when")).map((e) => e.textContent.trim()), W()); f.when = seen.when.join("|") === "On Saturday|Otherwise";
    f.unwritten = same(was, C.bytes()); await page.tap(W() + SAVE);
    seen.rules = C.vr("STORM_LINE").rules; f.saved = seen.rules.map((x) => x.write.en).join("|") === "it is quiet|stay ashore|fair winds" && seen.rules[0].when[0].fact === "weekday" && seen.rules[0].when[0].value === 6;
    await page.tap(rule(0, "ve-rule")); await page.tap(rule(0, "vr-rule-del")); await page.tap(W() + SAVE); f.taken = C.vr("STORM_LINE").rules.length === 2;
    await page.tap(W() + CANCEL); await page.tap('#main [data-act="vr-new"]'); await page.tap(W() + SAVE);
    seen.refused = await page.text(W()); f.refused = ["Say what it fills in.", "A variable needs a name.", "A variable needs words to write."].every((x) => seen.refused.includes(x));
    await put(page, W() + ABOUT, "the tide table"); await put(page, W() + WORDS, "on the wall"); await page.tap(W() + SAVE); seen.made = C.vr("TIDE_TABLE"); f.made = !!seen.made && seen.made.about === "the tide table" && (await windows(page)) === 0;
  });
  await leg("sv16", "one of Etiuda's own put back while typed in: the file and the typing both come back with the Undo", "variables", async (page, f, seen) => {
    await openVar(page, "GREET"); await page.tap(W() + " .ve-rl"); await put(page, W() + WORDS, "Ahoy"); await page.tap(W() + SAVE);
    seen.saved = C.vr("GREET"); f.saved = !!seen.saved && seen.saved.rules[0].write.en === "Ahoy" && !("about" in seen.saved); const was = C.bytes();
    await put(page, W() + WORDS, "Ahoy there"); await page.tap(W() + ' [data-act="vr-back"]'); f.own = !C.vr("GREET") && (await read(page, W() + WORDS)) !== "Ahoy there";
    await pressUndo(page); f.back = same(was, C.bytes()); seen.typed = await page.evaluate(() => Array.from(document.querySelectorAll('.edw[data-wk^="variable"] [data-vr="write"]')).map((e) => e.textContent)); f.typed = seen.typed.includes("Ahoy there");
  });
  /* A verb's answer held back, as a slow shared folder holds it: the write goes at `go`. */
  const slow = (k) => { const was = handlers[k]; let go; const wait = new Promise((ok) => { go = ok; }); handlers[k] = async (...a) => { await wait; return was(...a); };
    return () => { handlers[k] = was; go(); }; };
  const away = (page) => page.tap('.tab[data-act="to-projects"]'), again = async (page) => { await page.tap('.tab[data-act="to-project"]'); await settle(page); };
  await leg("sv17", "what is typed in a new variable while Create writes stays, unsaved, in the variable's own window, its tab in front or not; a name refused meanwhile is said on the return", "variables", async (page, f, seen) => {
    const fill = async (name) => { await page.tap('#main [data-act="vr-new"]'); await put(page, W() + ' [data-vr="about"]', "The " + name); await put(page, W() + ' [data-vr="name"]', name); await put(page, W() + WORDS, "first"); };
    for (const [k, name] of [["here", "BERTH_A"], ["gone", "BERTH_B"]]) {
      await fill(name); const go = slow("putVariable");
      await page.tap(W() + SAVE); await put(page, W() + WORDS, "first and later");
      if (k === "gone") await away(page);
      go(); await settle(page); if (k === "gone") await again(page);
      seen[k] = { words: await read(page, W() + WORDS), save: await page.text(W() + SAVE), status: await page.text(W() + " .edp-status"), disk: C.vr(name) };
      f[k] = seen[k].words === "first and later" && seen[k].save === "Save" && /Not saved/.test(seen[k].status) && !!seen[k].disk && seen[k].disk.rules[0].write.en === "first";
      if (!f[k]) return;
      await page.tap(W() + SAVE); f[k + "Saved"] = C.vr(name).rules[0].write.en === "first and later" && C.draft().variables.list.filter((d) => d.name === name).length === 1;
      await page.tap(W() + ' [data-act="ve-cancel"]');
    }
    await fill("BERTH_C"); const go = slow("putVariable"); await page.tap(W() + SAVE); await away(page);
    await S.putVariable(C.dir, { from: "", name: "BERTH_C", def: { name: "BERTH_C", about: "Another", rules: [{ when: [], write: { en: "theirs" } }] } });
    go(); await settle(page); await again(page);
    seen.said = await page.evaluate(() => Array.from(document.querySelectorAll("#main,.edw:not([hidden])")).map((e) => (/\{BERTH_C\} is already a variable here\./.exec(e.textContent) || [""])[0]).join("")); f.said = !!seen.said;
    f.kept = (await read(page, W() + WORDS)) === "first" && C.vr("BERTH_C").about === "Another";
  });
  await leg("sv18", "what is typed in a new scenario or category while Create writes stays, unsaved, in its own window, its tab in front or not, the replies ticked for it linked", "intents", async (page, f, seen) => {
    const T = ".edw[data-wk]:not([hidden])", name = (l) => T + ' input[data-tw="' + l + '"][data-l="en"]';
    for (const [k, kind, where] of [["here", "request", "front"], ["gone", "request", "back"], ["shelf", "shelf", "front"]]) {
      const first = "Name " + k, field = kind === "request" ? "topic" : "text";
      if (kind === "shelf") await page.go("cards");
      await act(page, "tag-new");
      if (kind === "request") { await put(page, name("topic"), first); }
      await put(page, name("text"), first.toLowerCase());
      if (kind === "request") { await page.tap(T + ' .edp-s[data-sec="used"]'); await page.tap(T + ' [data-act="ed-link"][data-id="' + C.R.three + '"]'); await page.tap(T + ' .edp-s'); }
      const go = slow("addTag"); await page.tap(T + ' [data-act="tw-create"]'); await put(page, name(field), first + " later");
      if (where === "back") await away(page);
      go(); await settle(page); if (where === "back") await again(page);
      const tag = () => C.draft().tags.filter((t) => ((t.topic || t.label || {}).en || "").toLowerCase().startsWith(first.toLowerCase()));
      seen[k] = { typed: await read(page, name(field)), save: await page.text(T + ' [data-act="tw-save"]'), disk: tag() };
      f[k] = seen[k].typed === first + " later" && seen[k].save === "Save" && seen[k].disk.length === 1 && (kind === "shelf" || C.draft().cards.find((c) => c.id === C.R.three).requests.includes(seen[k].disk[0].id));
      if (!f[k]) return;
      await page.tap(T + ' [data-act="tw-save"]'); f[k + "Saved"] = tag().length === 1 && new RegExp(first + " later").test(JSON.stringify(tag()[0]));
      await page.tap(T + ' [data-act="ed-x"]');
    }
  });
  const RW = ".edw[data-wk]:not([hidden])", BODY = RW + ' [data-f="body"][data-l="en"]', TITLE = RW + ' [data-f="title"][data-l="en"]', FIRST = RW + ' [data-rp="0"][data-l="en"]';
  const replySays = (page) => page.text(RW + " .tw-saved"), ofTitle = (t) => C.draft().cards.filter((c) => c.title.en.startsWith(t));
  await leg("sv19", "what is typed in a new reply while Create writes stays, unsaved, in the reply's own window with the hand in its field, its tab in front or not; a second press makes no second reply", "cards", async (page, f, seen) => {
    for (const k of ["here", "gone", "steps"]) {
      const t = "Quay " + k;
      await act(page, "card-new"); await put(page, "#newCard", t); await put(page, "#newCardBody", "Open at six.");
      if (k === "steps") { await act(page, "card-new-shape", "steps"); await page.tap(RW + " .edp-s"); }
      const go = slow("addCard"); await page.tap(RW + ' [data-act="do-card-new"]');
      await put(page, "#newCard", t + " hours"); await put(page, "#newCardBody", "Open at six. And later.");
      await page.tap(RW + ' [data-act="do-card-new"]');
      if (k === "gone") await away(page);
      go(); await settle(page); if (k === "gone") await again(page);
      const box = k === "steps" ? FIRST : BODY;
      seen[k] = { body: await read(page, box), title: await read(page, TITLE), says: await replySays(page), made: ofTitle(t).map((c) => c.body.en), hand: await page.evaluate((q) => document.activeElement === document.querySelector(q), box) };
      f[k] = seen[k].body === "Open at six. And later." && seen[k].title === t + " hours" && /Not saved/.test(seen[k].says) && seen[k].made.length === 1 && !/later/.test(seen[k].made[0]) && (k === "gone" || seen[k].hand);
      if (!f[k]) return;
      await page.tap(RW + ' [data-act="ce-save"]'); seen[k].saved = ofTitle(t).map((c) => [c.title.en, c.body.en]);
      f[k + "Saved"] = seen[k].saved.length === 1 && seen[k].saved[0][0] === t + " hours" && /Open at six\. And later\.$/.test(seen[k].saved[0][1].trim());
      await page.tap(RW + ' [data-act="ed-x"]');
    }
  });
  await leg("sv20", "what is typed in a saved reply while its Save writes stays, unsaved, its tab in front or not, words put back as they were included", "cards", async (page, f, seen) => {
    for (const [k, later] of [["here", "Pay at the desk, later."], ["gone", "Pay at the desk, away."], ["back", null]]) {
      const was = C.body("three"), then = later || was, sent = "Pay at the desk " + k + ".";
      await focusRow(page, C.R.three); await page.keyboard.press("Enter"); await settle(page);
      await put(page, BODY, sent); const go = slow("saveCard"); await page.tap(RW + ' [data-act="ce-save"]'); await put(page, BODY, then);
      if (k === "gone") await away(page);
      go(); await settle(page); if (k === "gone") await again(page);
      seen[k] = { body: await read(page, BODY), says: await replySays(page), disk: C.body("three"), note: await page.text(RW + " .edw-note") };
      f[k] = seen[k].body === then && /Not saved/.test(seen[k].says) && seen[k].disk === sent && !seen[k].note;
      await page.tap(RW + ' [data-act="ce-save"]'); f[k + "Saved"] = C.body("three") === then;
      await page.tap(RW + ' [data-act="ed-x"]');
    }
  });
  await leg("sv21", "a new variable's one field holds no placeholder, and the line asking for a name goes once the name has filled itself in", "variables", async (page, f, seen) => {
    await page.tap('#main [data-act="vr-new"]');
    seen.hint = await page.evaluate((q) => document.querySelector(q + ' [data-vr="write"]').getAttribute("data-ph"), W()); f.blank = !seen.hint;
    await page.tap(W() + ' [data-act="ve-save"]');
    const lines = () => page.evaluate((q) => Array.from(document.querySelectorAll(q + " .edp-missing")).map((e) => e.textContent), W());
    seen.before = await lines(); f.asked = seen.before.includes("A variable needs a name.");
    await put(page, W() + ' [data-vr="about"]', "the tide table");
    seen.after = await lines(); seen.name = await read(page, W() + ' [data-vr="name"]');
    f.gone = seen.name === "TIDE_TABLE" && !seen.after.includes("A variable needs a name.") && !seen.after.includes("Say what it fills in.") && seen.after.includes("A variable needs words to write.");
    f.marks = await page.evaluate((q) => !document.querySelector(q + ' [data-vr="name"]').hasAttribute("aria-invalid"), W());
  });
  await leg("sv22", "a new scenario or category with nothing written is told as a variable is, under its field, with the hand in it", "intents", async (page, f, seen) => {
    const T = ".edw[data-wk]:not([hidden])";
    const told = (field) => page.evaluate((q, field) => { const w = document.querySelector(q), i = w.querySelector(field), line = w.querySelector(".edp-missing");
      return { line: line ? line.textContent : "", under: !!line && i.compareDocumentPosition(line) === Node.DOCUMENT_POSITION_FOLLOWING, hand: document.activeElement === i,
        invalid: i.getAttribute("aria-invalid"), section: (w.querySelector(".edp-s.on, .edp-s[aria-selected=true], .edp-s") || {}).textContent, bubble: !!w.querySelector(".bub") }; }, T, field);
    await act(page, "tag-new"); await page.tap(T + ' [data-act="tw-create"]');
    seen.scenario = await told('input[data-tw="topic"][data-l="en"]'); const s = seen.scenario;
    f.scenario = s.line === "Fill in the name or the wording for a sentence." && s.under && s.hand && s.invalid === "true" && /Something is missing/.test(s.section) && !s.bubble;
    await put(page, T + ' input[data-tw="topic"][data-l="en"]', "a late ferry");
    seen.typed = await page.evaluate((q) => ({ lines: document.querySelectorAll(q + " .edp-missing").length, miss: document.querySelectorAll(q + " .edp-miss").length }), T);
    f.gone = seen.typed.lines === 0 && seen.typed.miss === 0;
    await page.tap(T + ' [data-act="ed-x"]'); await page.go("cards"); await act(page, "tag-new"); await page.tap(T + ' [data-act="tw-create"]');
    seen.category = await told('input[data-tw="text"][data-l="en"]'); const c = seen.category;
    f.category = /category needs a name/i.test(c.line) && c.under && c.hand && c.invalid === "true" && /Something is missing/.test(c.section) && !c.bubble;
  });
  await leg("sv23", "a scenario, category, variable or reply just made is brought into view in its list and selected there", "intents", async (page, f, seen) => {
    for (let i = 0; i < 40; i++) await S.addTag(C.dir, "request", { en: "crossing " + i });
    for (let i = 0; i < 40; i++) await S.addCard(C.dir, C.shelf, "Filler " + i, "Words.");
    await readAgain(page);
    const T = ".edw[data-wk]:not([hidden])";
    const row = (sel) => page.evaluate((q) => { const r = document.querySelector(q); if (!r) return null; const p = r.closest(".rc-pane, .pane") || document.querySelector("#main"), a = r.getBoundingClientRect(), b = p.getBoundingClientRect();
      return { sel: r.classList.contains("sel"), seen: a.height > 0 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1 }; }, sel);
    const shown = (k, v) => { seen[k] = v; f[k] = !!v && v.sel && v.seen; };
    await act(page, "tag-new"); await put(page, T + ' input[data-tw="topic"][data-l="en"]', "the last ferry"); await page.tap(T + ' [data-act="tw-create"]');
    const made = (kind, said) => C.draft().tags.find((t) => t.kind === kind && ((t.topic || t.label || {}).en) === said).id;
    shown("scenario", await row(rowOf(made("request", "the last ferry"))));
    await page.go("variables"); await page.tap('#main [data-act="vr-new"]');
    await put(page, W() + ' [data-vr="about"]', "zebra crossing words"); await put(page, W() + ' [data-vr="write"]', "stripes"); await page.tap(W() + ' [data-act="ve-save"]');
    shown("variable", await row(rowOf("ZEBRA_CROSSING_WORDS")));
    await page.go("cards"); await act(page, "tag-new"); await put(page, T + ' input[data-tw="text"][data-l="en"]', "Zulu"); await page.tap(T + ' [data-act="tw-create"]');
    shown("category", await row('#main .reg tr.cat[data-id="' + made("shelf", "Zulu") + '"]'));
    await act(page, "card-new"); await put(page, "#newCard", "Zephyr"); await put(page, "#newCardBody", "A light wind."); await page.tap(T + ' [data-act="do-card-new"]');
    shown("reply", await row(rowOf(C.draft().cards.find((c) => c.title.en === "Zephyr").id)));
  });
  await leg("sv24", "at 1440 by 900 a reply's window holds its note whole, and a variable in its text or a new reply's stands marked", "cards", async (page, f, seen) => {
    const T = ".edw[data-wk]:not([hidden])";
    /* a text long enough that the window's own height would leave the note under its foot */
    await S.saveCard(C.dir, C.R.one, { body: { en: "Low water is {LOW_TIDE}.\n" + "Please wait by the steps.\n".repeat(9) } });
    await readAgain(page);
    await page.tap(rowOf(C.R.one) + ' [data-act="card-edit"]');
    const fit = () => page.evaluate((q) => { const w = document.querySelector(q), p = w.querySelector('.edp-page[data-page="content"]'), n = w.querySelector('textarea[data-f="note"]');
      return { over: p.scrollHeight - p.clientHeight, note: n.getBoundingClientRect().bottom <= p.getBoundingClientRect().bottom, height: w.offsetHeight, foot: Math.round(w.getBoundingClientRect().bottom) }; }, T);
    const marks = () => page.evaluate((q) => Array.from(document.querySelectorAll(q + " .mg-mirror u")).map((u) => ({ said: u.textContent, ground: getComputedStyle(u).backgroundColor !== "rgba(0, 0, 0, 0)" })), T);
    seen.fit = await fit(); f.note = seen.fit.over <= 0 && seen.fit.note && seen.fit.foot <= 900;
    seen.marks = await marks(); f.marked = seen.marks.some((m) => m.said === "{LOW_TIDE}" && m.ground);
    await page.tap(T + ' [data-act="ed-x"]'); await act(page, "card-new"); await put(page, "#newCardBody", "Ask {AGENT} at the desk.");
    seen.made = await marks(); f.typed = seen.made.some((m) => m.said === "{AGENT}" && m.ground);
  });
  await leg("sv25", "a catalog with no scenario says so in the middle of the page, with its mark and New scenario", "intents", async (page, f, seen) => {
    await S.saveVariables(C.dir, { list: [] });
    await S.deleteTags(C.dir, Object.values(C.T));
    await readAgain(page);
    seen.empty = await page.evaluate(() => { const e = document.querySelector("#main .reg .rc-empty"); if (!e) return null;
      return { mark: !!e.querySelector("svg.empty-ic"), title: e.querySelector(".empty-t").textContent, act: (e.querySelector("button[data-act]") || { textContent: "" }).textContent.trim(),
        middle: getComputedStyle(e).textAlign === "center" }; });
    const e = seen.empty;
    f.form = !!e && e.mark && e.middle && e.title === "No scenarios yet" && e.act === "New scenario";
    await page.tap('#main .reg .rc-empty [data-act="tag-new"]');
    f.opens = await page.evaluate(() => !!document.querySelector('.edw[data-wk]:not([hidden]) input[data-tw="topic"]'));
  });
  /* where a row stands: inside its pane, above the bar and above the round buttons, once every motion has ended */
  const stands = (page, sel) => page.evaluate(async (q) => {
    await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {})));
    const r = document.querySelector(q).getBoundingClientRect(), pane = document.querySelector("#main .rc-pane").getBoundingClientRect(), bar = document.querySelector("#bulk");
    const discs = Array.from(document.querySelectorAll(".discs .disc")).filter((d) => getComputedStyle(d).visibility !== "hidden" && d.getBoundingClientRect().height > 0);
    return { top: Math.round(r.top), foot: Math.round(r.bottom), pane: [Math.round(pane.top), Math.round(pane.bottom)], bar: bar.hidden ? null : Math.round(bar.getBoundingClientRect().top),
      discs: discs.length ? Math.round(Math.min(...discs.map((d) => d.getBoundingClientRect().top))) : null };
  }, sel);
  const inPane = (v) => v.top >= v.pane[0] - 1 && v.foot <= v.pane[1] + 1;
  const madeTag = (kind, said) => C.draft().tags.find((t) => t.kind === kind && ((t.topic || t.label || {}).en) === said).id;
  await leg("sv26", "a category or a variable just made at its list's foot stands clear of the round buttons", "cards", async (page, f, seen) => {
    const T = ".edw[data-wk]:not([hidden])";
    for (let i = 0; i < 40; i++) await S.addCard(C.dir, C.shelf, "Filler " + i, "Words.");
    await S.saveVariables(C.dir, { list: Array.from({ length: 40 }, (_, i) => ({ name: "FILLER_" + i, about: "Filler " + i, rules: [{ when: [], write: { en: "x" } }] })) });
    await readAgain(page);
    await act(page, "tag-new"); await put(page, T + ' input[data-tw="text"][data-l="en"]', "Zulu"); await page.tap(T + ' [data-act="tw-create"]');
    seen.category = await stands(page, '#main .reg tr.cat[data-id="' + madeTag("shelf", "Zulu") + '"]');
    await page.go("variables"); await page.tap('#main [data-act="vr-new"]');
    await put(page, W() + ' [data-vr="about"]', "zebra crossing words"); await put(page, W() + ' [data-vr="write"]', "stripes"); await page.tap(W() + ' [data-act="ve-save"]');
    seen.variable = await stands(page, rowOf("ZEBRA_CROSSING_WORDS"));
    for (const k of ["category", "variable"]) f[k] = seen[k].discs !== null && inPane(seen[k]) && seen[k].foot <= seen[k].discs + 1;
  });
  await leg("sv27", "with motion on, a scenario just made stands clear of the bar that rose for it", "intents", async (page, f, seen) => {
    const T = ".edw[data-wk]:not([hidden])";
    for (let i = 0; i < 40; i++) await S.addTag(C.dir, "request", { en: "crossing " + i });
    await readAgain(page);
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
    await act(page, "tag-new"); await put(page, T + ' input[data-tw="topic"][data-l="en"]', "the last ferry"); await page.tap(T + ' [data-act="tw-create"]');
    seen.row = await stands(page, rowOf(madeTag("request", "the last ferry")));
    f.bar = seen.row.bar !== null;
    f.clear = inPane(seen.row) && seen.row.foot <= seen.row.bar + 1;
    /* brought into view under the bar as it stands, not as it was while it rose: the list's whole foot room is left below */
    f.after = seen.row.pane[1] - seen.row.foot >= 71;
  });
} finally {
  await browser.close(); server.close();
  if (!KEEP) dropScratch(SCRATCH, "scenarios-variables");
}
const ran = ONLY ? 1 : LEGS.length;
if (checks !== ran) { process.stdout.write("  FAIL every leg ran: " + checks + " of " + ran + "\n"); fails++; }
process.stdout.write("\nscenarios-variables: " + (checks - fails) + " of " + checks + " held\n");
process.exit(fails ? 1 : 0);
