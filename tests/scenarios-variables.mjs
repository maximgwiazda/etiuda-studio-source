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
 *   sv6  a variable replies use is kept, with the way to those replies; one nothing uses goes, and its Undo brings it back
 *   sv7  the round + makes what the page holds
 *   sv8  a mending undone from the publish window's list of changes leaves an open editor's own uses of that variable as they are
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

const LEGS = ["sv1", "sv2", "sv3", "sv4", "sv5", "sv6", "sv7", "sv8"];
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
let made = 0, C = null;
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
  C.body = (k) => C.draft().cards.find((c) => c.id === R[k]).body.en;
  return C;
}
const ON = () => ({ dir: C.dir, name: "Quayside" });
const handlers = {
  prefs: async () => ({ theme: "light", lang: "en", tourSeen: true }), projects: async () => ({ root: C.root, made: true, projects: [ON()] }),
  open: async (d) => { const o = await wire(S.openProject(d)); return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] }); },
  tabs: async () => [], host: async () => ({ version: "0.1.0", theme: "light", lang: "en", prefs: {}, signIn: [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [ON()], on: C.dir } }),
  licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }), teams: async () => ({ ok: true, teams: [] }),
  proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}), tour: async () => ({ offered: true, taken: true }), seatNames: async () => [],
  lintProject: async () => [], shortcuts: async () => ({}),
};
["addTag", "saveTag", "deleteTags", "moveTag", "linkTag", "addCard", "saveCard", "undoBulk", "changedSince", "saveVariables", "putVariable", "deleteVariable", "mendVariableName", "renameVariable", "changesSince", "undoChange", "publishPlan"]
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
    seen.undo = await page.text("#undo"); f.said = /Deleted “Tide times” and took it off 2 replies\./.test(seen.undo);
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
    await page.tap(rowOf("LOW_TYDE") + ' [data-act="vn-open"]'); seen.line = await page.text("#main .rw-refused");
    f.offered = /Nothing fills \{LOW_TYDE\}, so the customer sees it as typed in 1 reply\. ?Use “When the tide is low” instead/.test(seen.line);
    await page.tap('#main [data-act="vn-near"]');
    f.mended = C.body("two") === "High water: {LOW_TIDE}. Low: {LOW_TIDE}." && (await page.ids()).indexOf("LOW_TYDE") < 0;
    seen.held = await typed(); f.held = seen.held === "High water: {LOW_TIDE}. Low: {LOW_TIDE}. Mind it.";
    await pressUndo(page); f.back = same(was, C.bytes());
    seen.after = await typed(); f.heldBack = seen.after === seen.typed && /\{LOW_TYDE\}\. Low: \{LOW_TIDE\}\. Mind it\.$/.test(seen.after);
  });
  await leg("sv6", "a variable replies use is kept, with the way to them; one nothing uses goes, and its Undo brings it back", "variables", async (page, f, seen) => {
    const was = C.bytes();
    await page.menu("LOW_TIDE", "Delete"); seen.kept = await page.text("#main .rw-refused");
    f.kept = same(was, C.bytes()) && /Not deleted, because these replies still use it\. ?Show them in Replies/.test(seen.kept);
    await page.menu("SPARE_KEY", "Delete"); f.gone = (await page.ids()).indexOf("SPARE_KEY") < 0 && !C.draft().variables.list.some((d) => d.name === "SPARE_KEY");
    seen.undo = await page.text("#undo"); f.said = /Deleted “Where the spare key is”\./.test(seen.undo);
    await pressUndo(page); f.back = same(was, C.bytes()) && (await page.ids()).indexOf("SPARE_KEY") >= 0;
    await page.menu("LOW_TIDE", "Delete"); await page.tap('#main [data-act="vn-show"]');
    f.shown = (await page.ids()).sort().join() === [C.R.one, C.R.two].sort().join();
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
    await page.tap(rowOf("LOW_TYDE") + ' [data-act="vn-open"]'); await page.tap('#main [data-act="vn-near"]');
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
} finally {
  await browser.close(); server.close();
  if (!KEEP) dropScratch(SCRATCH, "scenarios-variables");
}
const ran = ONLY ? 1 : LEGS.length;
if (checks !== ran) { process.stdout.write("  FAIL every leg ran: " + checks + " of " + ran + "\n"); fails++; }
process.stdout.write("\nscenarios-variables: " + (checks - fails) + " of " + checks + " held\n");
process.exit(fails ? 1 : 0);
