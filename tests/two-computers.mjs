/* A CATALOG WORKED ON AT TWO COMPUTERS OF ONE ACCOUNT, WITH STUDIO OPEN ON ONE: node tests/two-computers.mjs
 *
 * gate-kind: node
 *
 * Two folders with one store in memory between them, each with the real travel (src/catalog-travel.cjs over the pinned merge) and the real
 * verbs (src/studio.mjs); headless Chrome on ui/index.html, served over a local port, is the Studio of computer B. Every word is invented.
 *
 *   tc1  a catalog landing on a library already on screen stands in its list, with nothing pressed
 *   tc1b the same under a question that stands over the library
 *   tc2  Quick facts on screen take what the other computer wrote, the caret staying in its line
 *   tc3  other lines landing while a person types: what is typed stays with its caret, and the file holds both
 *   tc4  the same lines landing while a person types: both texts are in the field and in the file, and the page says so, in Polish too
 *   tc5  a title renamed in the list, made from an earlier title than the file's: it is kept, the page says so, and the list of changes
 *        brings the other back
 *   tc6  a reply's Save made from an earlier text writes nothing and says so in the window, the typing kept; the next Save writes it, and
 *        the list of changes brings the other back
 *   tc6b a reply's Save made from an earlier reply writes the field it changed where the other computer changed another
 *   tc7  a category's name the same, and its look
 *   tc8  a reply changed elsewhere while its window is typed in: the typing and the caret stay, and the window says so
 *   tc9  a catalog removed on the other computer while it is on screen: its page says so and the list no longer has it
 *   tc10 the network back is told to the shell once, which then looks at the account's copy (tests/lead-store.mjs le101)
 *   tcE  no page error
 *   tc0  every leg ran
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs); TWO_COMPUTERS_ONLY=<leg> runs one leg.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";

const SELF = fileURLToPath(import.meta.url), ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "two-computers");
const need = createRequire(import.meta.url);
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0, skipped = 0;
const ONLY = process.env.TWO_COMPUTERS_ONLY || "";
const runs = (id) => !ONLY || ONLY === id;
function skip(line) { skipped++; process.stdout.write("  skip " + line + "\n"); }
function check(id, ok, line, detail) {
  if (typeof ok === "string" || line === undefined) { detail = undefined; line = ok; ok = id; id = "~"; }
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css",
  ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  const file = path.resolve(ROOT, decodeURIComponent(String(req.url || "/").split("?")[0]).replace(/^\/+/, ""));
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end(); return; }
  res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream");
  res.setHeader("cache-control", "no-store");
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));

/* ---- two computers and the store between them */
clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const Travel = need("../src/catalog-travel.cjs"), SY = need("../engine/pinned/shell/sync/sync.cjs"), { writeWhole } = need("../src/whole-write.cjs");
const ids = { A: "k-" + "a".repeat(16), B: "k-" + "b".repeat(16) }, keys = { rt: "s", devices: [{ id: ids.A }, { id: ids.B }] };
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
let n = 0;
/** A pair of its own, with the page not told while `told` is false, as between a landing and the page's reading of it. */
function pair() {
  const store = new Map(), base = path.join(SCRATCH, "p" + ++n), w = { told: true, page: null, online: 0 };
  const io = { read: (r) => (store.has(r) ? Buffer.from(store.get(r), "utf8") : null), write: (r, t) => store.set(r, String(t)), list: () => [...store.keys()], remove: (r) => store.delete(r) };
  const computer = (name) => {
    const root = path.join(base, name), bin = path.join(base, name + "-bin");
    fs.mkdirSync(root, { recursive: true }); fs.mkdirSync(bin);
    let st = null;
    const c = { root, landed: [] };
    c.t = Travel.createCatalogTravel({ SY, me: () => ids[name], host: () => name, hostOf: (id) => (id === ids.A ? "LAPTOP-A" : "LAPTOP-B"), roots: () => ({ root, placed: [] }),
      older: (a, b) => a < b, stem: (x) => x, sampleId: "", write: (at, text, was) => writeWhole(at, text, Buffer.isBuffer(was) ? { was } : undefined),
      trash: async (d) => { fs.renameSync(d, path.join(bin, path.basename(d))); return true; }, mayLand: () => true, account: () => Travel.accountMark("tc-person"), busy: () => false,
      landed: (d) => { if (name === "B" && w.told && w.page) w.page.evaluate((x) => { window.__heard.onCatalogMended(x); }, d); },
      now: () => Date.now(), load: () => st, save: (x) => { st = x; }, seen: () => [], see: () => {} });
    c.dir = () => path.join(root, fs.readdirSync(root)[0]);
    c.draft = () => JSON.parse(fs.readFileSync(path.join(c.dir(), "draft.json"), "utf8"));
    c.tend = () => c.t.tend(io, keys, true);
    return c;
  };
  w.A = computer("A"); w.B = computer("B");
  w.over = async () => { await w.A.tend(); await w.B.tend(); };
  return w;
}
/** A catalog of two replies in one of two categories made on A, and taken by B. */
async function quay(w) {
  const d = (await S.newProject(w.A.root, "Harbour", [{ code: "en", name: "English" }])).dir;
  w.shelf = (await S.addTag(d, "shelf", { en: "Moorings" })).tag.id;
  w.a = (await S.addCard(d, w.shelf, "Lamp lit", "The lamp is lit at dusk.")).card.id;
  w.b = (await S.addCard(d, w.shelf, "Rope spare", "A spare rope is in the shed.")).card.id;
  await S.saveFacts(d, "Opens at eight.\nCloses at six.\nFuel by the north quay.");
  await w.over();
  return w;
}

const errs = [], browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox"] });
const settle = async (page, ms) => { await sleep(ms || 200); await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))); };
/** B's Studio over the pair, its catalog open in a tab where it has one and `shut` is not asked. */
async function boot(w, lang, shut) {
  const has = !shut && fs.readdirSync(w.B.root).length ? [{ dir: w.B.dir(), name: "Harbour" }] : [];
  const verbs = {}, page = await browser.newPage();
  for (const v of ["saveCard", "saveFacts", "saveTag", "renameTag", "linkTag", "changesSince", "undoChange", "cardHistory", "addCard", "addTag"]) verbs[v] = (...a) => wire(S[v](...a.map((x) => (x === null ? undefined : x))));
  const own = Object.assign(verbs, {
    prefs: async () => ({ theme: "light", lang: lang || "en", tourSeen: true }), projects: async () => Object.assign({ made: true }, await S.listProjects(w.B.root)),
    open: async (d) => { const o = await wire(S.openProject(d)); return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] }); },
    tabs: async () => [], licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }), teams: async () => ({ ok: true, teams: [] }),
    host: async () => ({ version: "0.1.0", theme: "light", lang: lang || "en", signIn: [], providers: [], tour: { offered: true, taken: true }, langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } },
      tabs: { open: has, on: has.length ? has[0].dir : "" } }),
    online: async () => { w.online++; }, proposals: async () => [], aiDrafts: async () => ({ drafts: [] }), aiSettings: async () => ({}), tour: async () => ({ offered: true, taken: true }), seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}) });
  page.on("pageerror", (e) => errs.push(e.message));
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.setViewport({ width: 1440, height: 900 });
  await page.exposeFunction("__studio", async (k, args) => (own[k] ? own[k](...(args || [])) : { ok: true }));
  await page.evaluateOnNewDocument(() => {
    window.__heard = {};
    window.STUDIO = new Proxy({}, { get(_t, k) {
      if (typeof k !== "string") return undefined;
      if (/^on[A-Z]/.test(k)) return (fn) => { window.__heard[k] = fn; };
      return (...a) => window.__studio(k, JSON.parse(JSON.stringify(a.map((x) => (x === undefined ? null : x)))));
    } });
  });
  await page.goto("http://127.0.0.1:" + server.address().port + "/ui/index.html", { waitUntil: "load" });
  await page.waitForFunction((x) => !!window.STUDIO_READY && !document.querySelector(".e-launch-veil") && !/e-launch/.test(document.body.className)
    && (!x || document.querySelectorAll("#main tr.pick").length >= 2), { timeout: 20000 }, has.length > 0);
  await settle(page, 400);
  w.page = page;
  return page;
}
const tap = (page, sel) => page.evaluate((q) => { const e = document.querySelector(q); if (e) e.click(); return !!e; }, sel);
const facts = async (page) => { await tap(page, '#rail [data-act="section"][data-v="facts"]'); await settle(page); };
/** Quick facts on screen: the text, the line the caret is in and its place there, and what the page says of both texts. */
const factsNow = (page) => page.evaluate(() => { const f = document.querySelector("#main [data-facts]"), s = document.querySelector("#main [data-facts-both]"), up = f.value.slice(0, f.selectionStart).split("\n");
  return { text: f.value, line: f.value.split("\n")[up.length - 1], at: up.pop().length, hand: document.activeElement === f, said: s ? s.textContent.trim() : "" }; });
const caretAt = (page, pos) => page.evaluate((x) => { const f = document.querySelector("#main [data-facts]"), i = f.value.indexOf(x) + x.length; f.focus(); f.setSelectionRange(i, i); }, pos);
const T = (page, s, v) => page.evaluate((x, y) => window.STUDIO_T.T(x, y || undefined), s, v || null);
const noteIn = (page, k) => page.evaluate((q) => { const e = document.querySelector(q + " .edw-note"); return e ? e.textContent.trim() : ""; }, k);
const mainText = (page) => page.evaluate(() => document.querySelector("#main").innerText);
const BOTH = "The same lines were also changed elsewhere, so both texts are kept: first the one typed here, then the other.";
const ELSE = "“{TITLE}” was also changed elsewhere. The change made here was kept. Undoing it in the list of changes in the Publish window brings the other back, until the next publish.";
const REPLY = "This reply changed elsewhere while it was open. Save keeps what is written here; Cancel leaves the change made there.";
const CATEGORY = "This category changed elsewhere while it was open. Save keeps what is written here; Cancel leaves the change made there.";
async function openReply(page, id) {
  await tap(page, '#main tr.pick[data-id="' + id + '"] [data-act="card-edit"]');
  await page.waitForFunction((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]'); return !!w && w.getClientRects().length > 0; }, { timeout: 8000 }, id);
  await settle(page, 250);
  return "#" + (await page.evaluate((x) => document.querySelector('.edw[data-card="' + x + '"]').id, id));
}
async function typeOver(page, sel, words) {
  await page.evaluate((q) => { const f = document.querySelector(q); f.focus(); f.select(); }, sel);
  await page.keyboard.type(words, { delay: 5 });
  await settle(page, 120);
}
const save = async (page, k, act) => { await tap(page, k + ' [data-act="' + act + '"]'); await settle(page, 900); };
const titleOf = (w) => w.B.draft().cards.find((c) => c.id === w.a).title.en;
/** The last change of B's list undone, as the Publish window's Undo asks it. */
const undoLast = async (w) => { const l = (await S.changesSince(w.B.dir())).list, e = l.reduce((a, b) => (b.n > a.n ? b : a)); await S.undoChange(w.B.dir(), e.n); };
/** One leg, on a pair and a page of its own; what throws is the leg's failure. */
async function leg(id, line, run) {
  if (!runs(id)) return;
  const w = pair();
  let got;
  try { got = await run(w); } catch (e) { got = { threw: String((e && e.message) || e) }; }
  if (w.page) await w.page.close().catch(() => {});
  const bad = Object.keys(got).filter((k) => got[k] !== true);
  check(id, !bad.length, line, bad.length ? got : undefined);
}
const same = (a, b) => (a === b ? true : { got: a, want: b });

await leg("tc1", "a catalog landing on a library already on screen stands in its list, with nothing pressed", async (w) => {
  const page = await boot(w);
  await tap(page, '[data-act="home"][data-v="library"]'); await settle(page);
  const before = (await mainText(page)).indexOf("Harbour") < 0;
  await quay(w); await settle(page, 900);
  return { before, listed: (await mainText(page)).indexOf("Harbour") >= 0 };
});
await leg("tc1b", "a catalog landing under a question over the library is in the list once the question is put away", async (w) => {
  const page = await boot(w);
  await tap(page, '[data-act="home"][data-v="library"]'); await settle(page);
  await page.evaluate(() => { const e = document.createElement("button"); e.setAttribute("data-act", "team-new"); document.body.appendChild(e); e.click(); e.remove(); }); await settle(page);
  const over = await page.evaluate(() => { const e = document.querySelector("#scrim .dlg"); return !!e && e.getClientRects().length > 0; });
  await quay(w); await settle(page, 900);
  await page.keyboard.press("Escape"); await settle(page, 400);
  return { over, listed: (await mainText(page)).indexOf("Harbour") >= 0 };
});
await leg("tc2", "Quick facts on screen take what the other computer wrote, the caret staying in its line", async (w) => {
  const page = await boot(await quay(w));
  await facts(page); await caretAt(page, "Closes at");
  await S.saveFacts(w.A.dir(), "Harbour office.\nOpens at nine.\nCloses at six.\nFuel by the north quay."); await w.over(); await settle(page, 900);
  const f = await factsNow(page);
  return { text: same(f.text, w.B.draft().facts), taken: f.text.indexOf("nine") > 0, hand: f.hand, caret: same(f.line + f.at, "Closes at six.9"), quiet: f.said === "" };
});
await leg("tc3", "other lines landing while a person types: what is typed stays with its caret, and the file holds both", async (w) => {
  const page = await boot(await quay(w));
  await facts(page); await caretAt(page, "Closes at six.");
  await S.saveFacts(w.A.dir(), "Office.\nOpens at nine.\nCloses at six.\nFuel by the north quay.");
  await w.A.tend();
  await page.keyboard.type(" Not on", { delay: 5 });
  await w.B.tend();
  await page.keyboard.type(" Sundays.", { delay: 60 }); await settle(page, 1200);
  const f = await factsNow(page), want = "Office.\nOpens at nine.\nCloses at six. Not on Sundays.\nFuel by the north quay.";
  return { file: same(w.B.draft().facts, want), field: same(f.text, want), hand: f.hand, caret: same(f.at, 30), quiet: f.said === "" };
});
await leg("tc4", "the same lines landing while a person types: both texts are in the field and in the file, and the page says so, in Polish too", async (w) => {
  await quay(w);
  const out = {};
  for (const [lang, mine, theirs] of [["en", "half past", "nine"], ["pl", "noon", "ten"]]) {
    const page = await boot(w, lang), first = w.B.draft().facts.split("\n")[0], rest = w.B.draft().facts.split("\n").slice(1);
    w.told = false;
    await facts(page); await caretAt(page, first);
    await S.saveFacts(w.A.dir(), ["Opens at " + theirs + "."].concat(rest).join("\n")); await w.over();
    await page.keyboard.type(" Or " + mine + ".", { delay: 5 }); await settle(page, 1200);
    const f = await factsNow(page), want = [first + " Or " + mine + ".", "Opens at " + theirs + "."].concat(rest).join("\n");
    Object.assign(out, { [lang + "File"]: same(w.B.draft().facts, want), [lang + "Field"]: same(f.text, want), [lang + "Hand"]: f.hand && f.line === first + " Or " + mine + ".", [lang + "Said"]: same(f.said, await T(page, BOTH)) });
    await page.close(); w.page = null; w.told = true;
    await w.over(); await w.B.tend(); await w.A.tend();
  }
  return Object.assign(out, { polish: BOTH !== undefined && out.plSaid === true });
});
await leg("tc5", "a title renamed in the list over one the other computer changed: it is kept, the page says so, and the list of changes brings the other back", async (w) => {
  const page = await boot(await quay(w));
  w.told = false;
  await S.saveCard(w.A.dir(), w.a, { title: { en: "Lamp on" } }); await w.over();
  const at = await page.evaluate((x) => { const r = document.querySelector('#main tr.pick[data-id="' + x + '"]').getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2 }; }, w.a);
  await page.mouse.click(at.x, at.y, { button: "right" }); await settle(page);
  await page.evaluate(() => Array.from(document.querySelectorAll('[data-act="ctx-item"]')).find((b) => /Rename/.test(b.textContent)).click()); await settle(page);
  await typeOver(page, "[data-naming]", "Lamp bright"); await page.keyboard.press("Enter"); await settle(page, 900);
  const kept = titleOf(w), said = (await mainText(page)).indexOf(await T(page, ELSE, { TITLE: "Lamp bright" })) >= 0;
  await undoLast(w);
  return { kept: same(kept, "Lamp bright"), said, back: same(titleOf(w), "Lamp on") };
});
await leg("tc6", "a reply's Save made from an earlier text writes nothing and says so in the window; the next Save writes it, and the list of changes brings the other back", async (w) => {
  const page = await boot(await quay(w)), k = await openReply(page, w.a);
  w.told = false;
  await typeOver(page, k + ' [data-f="title"][data-l="en"]', "Lamp bright");
  await S.saveCard(w.A.dir(), w.a, { title: { en: "Lamp on" } }); await w.over();
  await save(page, k, "ce-save");
  const first = titleOf(w), note = await noteIn(page, k), typed = await page.evaluate((q) => document.querySelector(q).value, k + ' [data-f="title"][data-l="en"]');
  await save(page, k, "ce-save");
  const second = titleOf(w), gone = await noteIn(page, k);
  await undoLast(w);
  return { untouched: same(first, "Lamp on"), note: same(note, REPLY), typed: same(typed, "Lamp bright"), second: same(second, "Lamp bright"), gone: same(gone, ""), back: same(titleOf(w), "Lamp on") };
});
await leg("tc6b", "a reply's Save writes the field it changed where the other computer changed another", async (w) => {
  const page = await boot(await quay(w)), k = await openReply(page, w.a);
  w.told = false;
  await typeOver(page, k + ' [data-f="title"][data-l="en"]', "Lamp bright");
  await S.saveCard(w.A.dir(), w.a, { body: { en: "The lamp is lit at six." } }); await w.over();
  await save(page, k, "ce-save");
  const c = w.B.draft().cards.find((x) => x.id === w.a);
  return { title: same(c.title.en, "Lamp bright"), body: same(c.body.en, "The lamp is lit at six."), note: same(await noteIn(page, k), "") };
});
await leg("tc7", "a category's name made from an earlier one writes nothing and says so in the window; the next Save writes it", async (w) => {
  const page = await boot(await quay(w)), k = "#edw-category", name = () => w.B.draft().tags.find((t) => t.id === w.shelf).label.en;
  await tap(page, '#main [data-act="tw-open"][data-id="' + w.shelf + '"]');
  await page.waitForFunction((q) => { const e = document.querySelector(q); return !!e && e.getClientRects().length > 0; }, { timeout: 8000 }, k); await settle(page);
  w.told = false;
  await typeOver(page, k + " input[data-tw-first]", "Berths");
  await S.saveTag(w.A.dir(), w.shelf, { text: { en: "Quays" }, supporting: true }); await w.over();
  await save(page, k, "tw-save");
  const first = name(), note = await noteIn(page, k);
  await save(page, k, "tw-save");
  return { untouched: same(first, "Quays"), note: same(note, CATEGORY), second: same(name(), "Berths"), look: w.B.draft().tags.find((t) => t.id === w.shelf).supporting === true, gone: same(await noteIn(page, k), "") };
});
await leg("tc8", "a reply changed elsewhere while its window is typed in: the typing and the caret stay, and the window says so", async (w) => {
  const page = await boot(await quay(w)), k = await openReply(page, w.a), sel = k + ' [data-f="title"][data-l="en"]';
  await typeOver(page, sel, "Lamp bright"); await page.keyboard.press("ArrowLeft");
  await S.saveCard(w.A.dir(), w.a, { title: { en: "Lamp on" } }); await w.over(); await settle(page, 900);
  await page.keyboard.type("!");
  const f = await page.evaluate((q) => { const e = document.querySelector(q); return e.value + (document.activeElement === e); }, sel);
  return { typed: same(f, "Lamp brigh!ttrue"), note: same(await noteIn(page, k), REPLY), file: same(titleOf(w), "Lamp on"), row: (await mainText(page)).indexOf("Lamp on") >= 0 };
});
await leg("tc9", "a catalog removed on the other computer while it is on screen: its page says so and the list no longer has it", async (w) => {
  const page = await boot(await quay(w)), d = w.B.dir();
  w.A.t.removed(w.A.draft().id);
  fs.renameSync(w.A.dir(), path.join(SCRATCH, "gone" + n));
  await w.over(); await settle(page, 900);
  const said = await page.evaluate(() => !!document.querySelector("#main [data-unopened]"));
  await tap(page, '[data-act="home"][data-v="library"]'); await settle(page, 600);
  return { gone: !fs.existsSync(d), said, unlisted: await page.evaluate((x) => !document.querySelector('#main [data-dir="' + CSS.escape(x) + '"]'), d) };
});
await leg("tc10", "the network back is told to the shell once, and its loss is not", async (w) => {
  const page = await boot(await quay(w));
  await page.setOfflineMode(true); await settle(page, 300);
  const off = w.online;
  await page.setOfflineMode(false); await settle(page, 300);
  return { off: same(off, 0), on: same(w.online, 1) };
});

await browser.close();
server.close();
if (!ONLY) check("tcE", !errs.length, "no page error", errs.length ? errs : undefined);
const PLANTS = [
  { mark: "tc-list", leg: "tc1b", line: "    if (S.cover) return;\n    await loadProjects();" },
  { mark: "tc-caret", leg: "tc2", line: "    void m;" },
  { mark: "tc-facts", leg: "tc3", line: "    const m = { text: mine, both: false, map: mine.split(\"\\n\").map((_l, i) => i) };" },
  { mark: "tc-both", leg: "tc4", line: "      void two;" },
  { mark: "tc-said", leg: "tc5", line: "    void 0;" },
  { mark: "from-compare", leg: "tc6", rel: "src/studio.mjs", line: "const changedUnder = () => false;" },
  { mark: "tc-again", leg: "tc6b", rel: "src/studio.mjs", line: "  if (from) return true;" },
  { mark: "tc-tag", leg: "tc7", line: "    if (job.win) return true;" },
  { mark: "tc-told", leg: "tc8", line: "          void landedRead;" },
  { mark: "tc-online", leg: "tc10", line: "" },
  { mark: "tc-gone", leg: "tc9", rel: "src/catalog-travel.cjs", line: "          void dir;" },
].map((p) => Object.assign({ rel: "ui/app.js" }, p));
if (!ONLY) copyPlants({ root: ROOT, self: SELF, label: "two-computers", onlyVar: "TWO_COMPUTERS_ONLY", check, skip, timeout: 120000, plants: PLANTS });
const EXPECTED = 13 + PLANTS.length + 1;
if (!ONLY) check("tc0", checks + skipped === EXPECTED, "every leg ran: " + (checks + skipped) + " of " + EXPECTED);
if (!process.argv.includes("--keep")) dropScratch(SCRATCH, "two-computers");
process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + (ONLY ? "" : " expected=" + (EXPECTED + 1)) + "\n");
process.exitCode = fails ? 1 : 0;
