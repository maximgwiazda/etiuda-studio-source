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
 *   tc11 a catalog renamed, or a suggestion dismissed, after the other computer's edit or removal: the later act stands on both
 *   tc12 a computer that holds more of a catalog than the store and only takes the other's text never stands over that text's next change
 *   tc13 a revision published after the other computer's edit stands on both, though its text was saved before it
 *   tc14 a catalog's name typed over one the other computer changed writes nothing, in Catalog details and in the library's list: the field stays
 *        open with what was typed and the page says so; the next Enter writes it, and Esc leaves the other
 *   tc15 the name of its published file the same
 *   tc16 the disk refusing that second write of a title: the page says it was also changed elsewhere once a later try lands
 *   tc18 a suggestion accepted in Review after the other computer's edit stands on both, though the text was saved before it
 *   tc17 one of Etiuda's own variables put back over rules the other computer changed: the page says so, and the list of changes brings them back
 *   tc19 a suggestion accepted while the catalog's record takes no write: taken, answered so and listed.
 *   tc20 a publish cut off and taken back leaves the catalog dated as before it: the other computer's later edit stands on both.
 *   tc21 a name typed over the other computer's: the line only where a field holds what was typed, both shown again when the person comes back.
 *   tc22 a team handed over: its new lead stands on both computers whichever version of its catalog wins.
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
import { publishAt } from "./plain-publish.mjs";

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
  for (const v of ["saveCard", "saveFacts", "saveTag", "renameTag", "linkTag", "changesSince", "undoChange", "cardHistory", "addCard", "addTag", "putVariable"]) verbs[v] = (...a) => wire(S[v](...a.map((x) => (x === null ? undefined : x))));
  const own = Object.assign(verbs, {
    saveCard: async (...a) => (w.full && (a[3] || {}).title && a[3].title.en === w.full ? { error: "the disk is full", disk: true } : wire(S.saveCard(...a.map((x) => (x === null ? undefined : x))))),
    renameProject: async (d, name, from) => { if (w.slow) await sleep(w.slow); return wire(S.renameProject(d, name, from == null ? {} : { from })); }, changeFileName: (d, name, from) => wire(S.changeFileName(d, name, from == null ? {} : { from })),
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
const NAME = "Renamed to “{NAME}” on another computer. Enter replaces that name; Esc keeps it.";
const FILE = "The file was renamed to “{NAME}” on another computer. Confirm replaces that name; Cancel keeps it.";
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
async function renameInList(page, id, words) {
  const at = await page.evaluate((x) => { const r = document.querySelector('#main tr.pick[data-id="' + x + '"]').getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2 }; }, id);
  await page.mouse.click(at.x, at.y, { button: "right" }); await settle(page);
  await page.evaluate(() => Array.from(document.querySelectorAll('[data-act="ctx-item"]')).find((b) => /Rename/.test(b.textContent)).click()); await settle(page);
  await typeOver(page, "[data-naming]", words); await page.keyboard.press("Enter"); await settle(page, 900);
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
const later = () => sleep(40);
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
  await renameInList(page, w.a, "Lamp bright");
  const kept = titleOf(w), said = (await mainText(page)).indexOf(await T(page, ELSE, { TITLE: "Lamp bright" })) >= 0;
  await undoLast(w);
  return { kept: same(kept, "Lamp bright"), said, back: same(titleOf(w), "Lamp on") };
});
await leg("tc16", "a title renamed over one the other computer changed, the disk refusing the write: the page says it was also changed elsewhere once a later try lands", async (w) => {
  const page = await boot(await quay(w));
  w.told = false; w.full = "Lamp on"; /* the second write, made from the other's title */
  await S.saveCard(w.A.dir(), w.a, { title: { en: "Lamp on" } }); await w.over();
  await renameInList(page, w.a, "Lamp bright");
  const line = await T(page, ELSE, { TITLE: "Lamp bright" }), refused = titleOf(w), early = (await mainText(page)).indexOf(line) < 0;
  w.full = "";
  await page.evaluate(() => { const e = document.createElement("button"); e.setAttribute("data-act", "stx-retry"); document.body.appendChild(e); e.click(); e.remove(); }); await settle(page, 900);
  return { refused: same(refused, "Lamp on"), early, landed: same(titleOf(w), "Lamp bright"), said: (await mainText(page)).indexOf(line) >= 0 };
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
});const nameOn = (c) => JSON.parse(fs.readFileSync(path.join(c.dir(), "project.json"), "utf8")).displayName;
const fieldOf = (page, sel) => page.evaluate((q) => { const f = document.querySelector(q); return f ? f.value + " " + (document.activeElement === f) : "none"; }, sel);
await leg("tc14", "a catalog's name typed over one the other computer changed writes nothing and says so, the typing kept in its field; the next Enter writes it, and Esc leaves the other", async (w) => {
  const page = await boot(await quay(w)), out = {}, row = "#main .cd-name";
  const says = async (name) => (await mainText(page)).indexOf((await T(page, NAME)).replace("{NAME}", name)) >= 0;
  const other = async (name) => { await S.renameProject(w.A.dir(), name); await w.over(); await settle(page, 700); };
  await tap(page, '#rail a[data-v="settings"]'); await settle(page);
  await typeOver(page, row, "Harbour east"); await other("Harbour west");
  await page.keyboard.press("Enter"); await settle(page, 700);
  Object.assign(out, { untouched: same(nameOn(w.B), "Harbour west"), typed: same(await fieldOf(page, row), "Harbour east true"), said: await says("Harbour west") });
  /* Changed there once more: the line shows the newer name, and the press that was made for the older one writes nothing. */
  await later(); await other("Harbour quay");
  await page.keyboard.press("Enter"); await settle(page, 700);
  Object.assign(out, { again: same(nameOn(w.B), "Harbour quay"), saidAgain: await says("Harbour quay"), kept: same(await fieldOf(page, row), "Harbour east true") });
  await page.keyboard.press("Enter"); await settle(page, 900);
  Object.assign(out, { written: same(nameOn(w.B), "Harbour east"), quiet: !(await says("Harbour quay")) });
  await later(); await w.B.tend(); await w.A.tend();
  await tap(page, '[data-act="to-projects"]'); await settle(page, 500);
  await tap(page, '[data-act="home"][data-v="library"]'); await settle(page, 500);
  await page.waitForSelector('#main [data-ctx][data-where="row"][data-dir]', { timeout: 8000 });
  await page.evaluate(() => document.querySelector('#main [data-ctx][data-where="row"][data-dir]').dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, clientX: 500, clientY: 300 }))); await settle(page);
  await page.evaluate(() => Array.from(document.querySelectorAll('[data-act="ctx-item"]')).find((b) => /Rename/.test(b.textContent)).click()); await settle(page);
  await typeOver(page, "[data-naming]", "Harbour north"); await other("Harbour south");
  await page.keyboard.press("Enter"); await settle(page, 900);
  Object.assign(out, { listUntouched: same(nameOn(w.B), "Harbour south"), listTyped: same(await fieldOf(page, "[data-naming]"), "Harbour north true"), listSaid: await says("Harbour south") });
  await page.keyboard.press("Escape"); await settle(page, 700);
  return Object.assign(out, { left: same(nameOn(w.B), "Harbour south"), shown: (await mainText(page)).indexOf("Harbour south") >= 0, off: !(await says("Harbour south")) });
});
await leg("tc15", "a published file's name given over one the other computer changed writes nothing and says so in its question; the next press writes it", async (w) => {
  await quay(w);
  fs.mkdirSync(path.join(SCRATCH, "share" + n));
  await publishAt(S, w.A.dir(), path.join(SCRATCH, "share" + n), { notes: "One." });
  await later(); await w.over();
  const page = await boot(w), file = () => JSON.parse(fs.readFileSync(path.join(w.B.dir(), "project.json"), "utf8")).fileName;
  await tap(page, '#rail a[data-v="settings"]'); await settle(page);
  await tap(page, '#main [data-act="file-name"]'); await settle(page);
  await typeOver(page, "#fileNameSet", "east");
  await later(); await S.changeFileName(w.A.dir(), "west"); await w.over(); await settle(page, 700);
  await tap(page, '#dlg [data-act="file-name-set"]'); await settle(page, 700);
  const first = file(), typed = (await fieldOf(page, "#fileNameSet")).split(" ")[0], said = await page.evaluate(() => document.querySelector("#dlg").innerText);
  await tap(page, '#dlg [data-act="file-name-set"]'); await settle(page, 900);
  return { untouched: same(first, "west.ec"), typed: same(typed, "east"), said: said.indexOf((await T(page, FILE)).replace("{NAME}", "west.ec")) >= 0 ? true : said, written: same(file(), "east.ec"), closed: await page.evaluate(() => !document.querySelector("#fileNameSet")) };
});
await leg("tc17", "one of Etiuda's own variables put back over rules the other computer changed: the page says so, and the list of changes brings them back", async (w) => {
  const greet = (words) => S.putVariable(w.A.dir(), { from: "GREET", name: "GREET", def: { about: "", rules: [{ when: [], write: { en: words } }] } });
  await quay(w); await later(); await greet("Ahoy"); await w.over();
  const page = await boot(w), held = () => (((w.B.draft().variables || {}).list || []).find((d) => d.name === "GREET") || { rules: [{ write: { en: "own" } }] }).rules[0].write.en;
  await tap(page, '#rail a[data-v="variables"]'); await settle(page);
  w.told = false;
  await greet("Welcome aboard"); await w.over();
  const before = held();
  await page.evaluate(() => document.querySelector('#main .reg tr.pick[data-id$="GREET"]').dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, clientX: 500, clientY: 300 }))); await settle(page);
  await page.evaluate(() => Array.from(document.querySelectorAll('[data-act="ctx-item"]')).find((b) => /own/.test(b.textContent)).click()); await settle(page, 900);
  const after = held(), said = await mainText(page), line = (await T(page, ELSE)).split("”")[1];
  await undoLast(w);
  return { before: same(before, "Welcome aboard"), after: same(after, "own"), said: said.indexOf(line) >= 0 ? true : said.slice(0, 300), back: same(held(), "Welcome aboard") };
});

/* The dates the two computers' changes are judged by: no page, each act a moment after the one before it. */
const meet = async (w) => { for (const c of [w.B, w.A, w.B, w.A]) await c.tend(); };
/** The catalog itself on one computer, the copies kept beside it left out: its name, Quick facts and newest revision, or none. */
function stands(c, id) {
  const d = fs.readdirSync(c.root).map((x) => path.join(c.root, x)).find((x) => JSON.parse(fs.readFileSync(path.join(x, "project.json"), "utf8")).id === id);
  if (!d) return "none";
  const p = JSON.parse(fs.readFileSync(path.join(d, "project.json"), "utf8")), f = JSON.parse(fs.readFileSync(path.join(d, p.draft), "utf8")).facts;
  return [p.displayName, f, Object.keys(p.notPromises || {}).length, p.rev].join(" / ");
}
const onBoth = (w, id, want) => ({ a: same(stands(w.A, id), want), b: same(stands(w.B, id), want) });
await leg("tc11", "a catalog renamed, or a suggestion dismissed, after the other computer's edit or removal: the later act stands on both", async (w) => {
  const out = {}, facts = "Opens at eight.\nCloses at six.\nFuel by the north quay.";
  const run = async (key, first, then, want) => {
    const v = pair(); await quay(v); await later();
    const id = v.A.draft().id;
    await first(v, id); await later(); await then(v); await meet(v);
    const r = onBoth(v, id, want); out[key + "A"] = r.a; out[key + "B"] = r.b;
  };
  const edit = (v) => S.saveFacts(v.B.dir(), "Opens at nine."), name = (v) => S.renameProject(v.A.dir(), "Harbour west");
  await run("named", edit, name, "Harbour west / " + facts + " / 0 / 0");
  await run("dismissed", edit, (v) => S.dismissLikely(v.A.dir(), v.a, "is lit"), "Harbour / " + facts + " / 1 / 0");
  await run("removed", (v, id) => { v.B.t.removed(id); fs.renameSync(v.B.dir(), path.join(SCRATCH, "gone" + n)); }, name, "Harbour west / " + facts + " / 0 / 0");
  /* What Studio does by itself as a catalog opens is no later act: a former {PAX} renamed on A leaves B's edit standing. */
  const old = async (v) => { const at = path.join(v.A.dir(), "draft.json"), d = v.A.draft(); d.cards[0].body.en = "The lamp is lit for {PAX}."; fs.writeFileSync(at, JSON.stringify(d)); await v.over(); await edit(v); };
  await run("opened", old, async (v) => { out.renamed = !!(await S.openProject(v.A.dir())).renamed; }, "Harbour / Opens at nine. / 0 / 0");
  return out;
});
await leg("tc12", "a computer that holds more of a catalog than the store and only takes the other's text never stands over that text's next change", async (w) => {
  await quay(w);
  const id = w.A.draft().id, at = path.join(w.A.dir(), "archive", "2026-12-01");
  fs.mkdirSync(at, { recursive: true }); fs.writeFileSync(path.join(at, "catalog.ec"), "{}");
  await later(); await S.saveFacts(w.B.dir(), "The second."); await w.B.tend();
  await later(); await S.saveFacts(w.B.dir(), "The third."); await later();
  await w.A.tend(); await w.A.tend(); await w.B.tend(); await w.A.tend();
  return onBoth(w, id, "Harbour / The third. / 0 / 0");
});
await leg("tc13", "a revision published after the other computer's edit stands on both, though its text was saved before it", async (w) => {
  await quay(w);
  const id = w.A.draft().id, share = path.join(SCRATCH, "share" + n);
  fs.mkdirSync(share);
  await publishAt(S, w.A.dir(), share, { notes: "One." }); await meet(w); await later(); /* a first publish dates the draft, a later one may leave it as it was */
  await S.saveFacts(w.A.dir(), "Saved, then published."); await later();
  await S.saveFacts(w.B.dir(), "An edit in between."); await later();
  const r = await publishAt(S, w.A.dir(), share, { notes: "Two." });
  await meet(w);
  return Object.assign({ out: r.refused ? r : true }, onBoth(w, id, "Harbour / Saved, then published. / 0 / 2"));
});
await leg("tc18", "a suggestion accepted in Review after the other computer's edit stands on both, though the text was saved before it", async (w) => {
  await quay(w); await meet(w); await later();
  await S.saveFacts(w.A.dir(), "Saved, then accepted."); await later();
  await S.saveFacts(w.B.dir(), "An edit in between."); await later();
  const id = w.A.draft().id, sent = w.A.draft(), file = path.join(SCRATCH, "sent" + n + ".json"), text = (d) => JSON.stringify(d.cards.find((c) => c.id === w.a));
  sent.cards.find((c) => c.id === w.a).body.en = "The lamp is lit an hour before dusk.";
  delete sent.hash; delete sent.sig;
  fs.writeFileSync(file, JSON.stringify(sent));
  const r = await S.decideProposal(w.A.dir(), file, { [(await S.openProposal(w.A.dir(), file)).changes[0].key]: "accept" }, "Ada");
  await meet(w);
  const both = [w.A, w.B].map((c) => fs.readdirSync(c.root).map((d) => JSON.parse(fs.readFileSync(path.join(c.root, d, "draft.json"), "utf8"))).find((d) => d.id === id));
  return { taken: r.ok && r.accepted.length === 1 ? true : r, stands: both.every((d) => /an hour before dusk/.test(text(d))) ? true : both.map(text) };
});
await leg("tc19", "a suggestion accepted while the catalog's record takes no write is taken, answered so and listed", async (w) => {
  await quay(w);
  const dir = w.A.dir(), sent = w.A.draft(), file = path.join(SCRATCH, "sent" + n + ".json"), record = path.join(dir, "project.json"), before = (await S.changesSince(dir)).list.length;
  sent.cards.find((c) => c.id === w.a).body.en = "The lamp is lit an hour before dusk.";
  delete sent.hash; delete sent.sig;
  fs.writeFileSync(file, JSON.stringify(sent));
  const key = (await S.openProposal(dir, file)).changes[0].key;
  fs.chmodSync(record, 0o444);
  let r = null;
  try { r = await wire(S.decideProposal(dir, file, { [key]: "accept" }, "Ada")); } finally { fs.chmodSync(record, 0o644); }
  return { taken: r.ok && r.accepted.length === 1 && r.unlisted === false ? true : r, stands: /an hour before dusk/.test(JSON.stringify(w.A.draft())),
    listed: same((await S.changesSince(dir)).list.length, before + 1) };
});
await leg("tc20", "a publish cut off and taken back leaves the catalog dated as before it, so the other computer's later edit stands on both", async (w) => {
  await quay(w); await meet(w); await later();
  const Pub = await import("../src/publish.mjs"), dir = w.A.dir(), record = path.join(dir, "project.json"), read = () => JSON.parse(fs.readFileSync(record, "utf8")), share = path.join(SCRATCH, "share" + n);
  fs.mkdirSync(share);
  fs.writeFileSync(record, JSON.stringify(Object.assign(read(), { others: [{ offer: "ab".repeat(16), team: "t-" + "9".repeat(16), name: "Partner", leader: "Ann", state: "on" }] })));
  await S.saveFacts(dir, "Written first."); await later();
  await S.saveFacts(w.B.dir(), "Written later."); await later();
  const was = read().lastChange;
  let cut = "";
  try { await Pub.publishFull({ project: dir, folder: share, notes: "One.", stopAfter: 0 }); } catch (e) { cut = String(e.message); }
  const claimed = typeof read().publishing === "string" && read().lastChange > was;
  fs.renameSync(path.join(dir, "archive"), path.join(SCRATCH, "gone" + n)); /* the edition the archive gives back */
  await later(); await S.openProject(dir);
  const back = read().lastChange;
  await meet(w); await meet(w);
  const texts = [w.A, w.B].map((c) => c.draft().facts).join(" / ");
  return { cut: /^stopped after the claim/.test(cut) ? true : cut, claimed, dated: same(back, was), stands: same(texts, "Written later. / Written later.") };
});
await leg("tc21", "a name typed over the other computer's says so only where a field holds it: the field shows both again when the person comes back, and Enter writes it", async (w) => {
  const page = await boot(await quay(w)), out = {}, row = "#main .cd-name", at = '#main [data-ctx][data-where="row"][data-dir]';
  const line = async (name) => (await mainText(page)).indexOf((await T(page, NAME)).replace("{NAME}", name)) >= 0;
  const other = async (name) => { await later(); await S.renameProject(w.A.dir(), name); await w.over(); };
  const rename = async () => {
    await page.evaluate((q) => document.querySelector(q).dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, clientX: 500, clientY: 300 })), at); await settle(page);
    await page.evaluate(() => Array.from(document.querySelectorAll('[data-act="ctx-item"]')).find((b) => /Rename/.test(b.textContent)).click()); await settle(page);
  };
  /* Catalog details left for another section and opened again. */
  await tap(page, '#rail a[data-v="settings"]'); await settle(page);
  await typeOver(page, row, "Harbour east"); await other("Harbour west");
  await page.keyboard.press("Enter"); await settle(page, 700);
  await facts(page); await settle(page, 400);
  out.away = !(await line("Harbour west"));
  await tap(page, '#rail a[data-v="settings"]'); await settle(page, 400);
  Object.assign(out, { back: same(await page.evaluate((q) => document.querySelector(q).value, row), "Harbour east"), said: await line("Harbour west"), untouched: same(nameOn(w.B), "Harbour west") });
  await page.evaluate((q) => document.querySelector(q).focus(), row);
  await page.keyboard.press("Enter"); await settle(page, 900);
  Object.assign(out, { written: same(nameOn(w.B), "Harbour east"), off: !(await line("Harbour west")) });
  await later(); await w.B.tend(); await w.A.tend();
  /* A row's name sent, and the hand in the search before the answer. */
  await tap(page, '[data-act="to-projects"]'); await settle(page, 500);
  await tap(page, '[data-act="home"][data-v="library"]'); await page.waitForSelector(at, { timeout: 8000 }); await settle(page, 300);
  await rename(); await typeOver(page, "[data-naming]", "Harbour north"); await other("Harbour south");
  w.slow = 500;
  await page.keyboard.press("Enter");
  const hand = await page.evaluate(() => { const f = Array.from(document.querySelectorAll("input")).find((x) => !x.hasAttribute("data-naming") && /^(text|search)$/.test(x.type) && x.getClientRects().length > 0); if (f) f.focus(); return !!f; });
  await settle(page, 1100); w.slow = 0;
  Object.assign(out, { hand, noField: await page.evaluate(() => !document.querySelector("[data-naming]")), quiet: !(await line("Harbour south")), theirs: (await mainText(page)).indexOf("Harbour south") >= 0 });
  await rename();
  Object.assign(out, { again: same(await fieldOf(page, "[data-naming]"), "Harbour north true"), saidAgain: await line("Harbour south") });
  /* The field left untouched takes its line with it. */
  await page.evaluate(() => document.querySelector("[data-naming]").blur()); await settle(page, 300);
  out.left = !(await line("Harbour south"));
  await rename(); await page.keyboard.press("Enter"); await settle(page, 900);
  return Object.assign(out, { listWritten: same(nameOn(w.B), "Harbour north"), listOff: !(await line("Harbour south")) });
});
await leg("tc22", "a team's new lead stands over the old one on both computers, whichever version of its catalog wins, and in the copy of the one that gave way", async (w) => {
  await quay(w); await meet(w); await later();
  const Team = await import("../src/team.mjs"), Sign = await import("../src/sign.mjs"), { ON_RELAY, EMPTY_RING } = await import("./relay-team.mjs"), pass = "a passphrase of this leg";
  const mirror = path.join(SCRATCH, "team" + n), record = path.join(w.A.dir(), "project.json"), team = "t-" + "7".repeat(16), keyAt = [];
  fs.mkdirSync(mirror);
  for (const k of [1, 2, 3]) { keyAt[k] = path.join(SCRATCH, "key" + n + k + ".json"); fs.writeFileSync(keyAt[k], JSON.stringify(await Sign.makeKeyFile({ passphrase: pass }))); }
  const pub = keyAt.map((f) => Sign.readKeyFile(f)), id = w.A.draft().id;
  await Team.writeTeam(mirror, Team.withChannel(Team.newTeam({ id: team, catalogs: [id], lead: { keyId: pub[1].keyId, public: pub[1].public }, sealed: false, exportsSealed: false }), ON_RELAY, EMPTY_RING), { key: keyAt[1], passphrase: pass });
  fs.writeFileSync(record, JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(record, "utf8")), { teams: [{ team, folder: mirror, relay: { rt: ON_RELAY.rt, url: ON_RELAY.url || "", lead: pub[1].public } }], lastChange: new Date().toISOString() })));
  await meet(w); await later();
  const pressed = Date.now(), hand = (from, to) => S.handoverTeam(w.A.dir(), { key: keyAt[to], passphrase: pass, oldKey: keyAt[from], oldPassphrase: pass, folder: mirror, projectsRoot: w.A.root, pressed });
  const all = [w.A, w.B].map((c) => () => fs.readdirSync(c.root).map((d) => ({ p: JSON.parse(fs.readFileSync(path.join(c.root, d, "project.json"), "utf8")), facts: JSON.parse(fs.readFileSync(path.join(c.root, d, "draft.json"), "utf8")).facts })));
  const leads = () => all.map((f) => Array.from(new Set(f().map((x) => pub.findIndex((k) => k && k.public === x.p.teams[0].relay.lead)))).join()).join(" / "), facts = () => all.map((f) => f().find((x) => x.p.id === id).facts).join(" / ");
  const started = leads();
  /* Pressed, then edited on the other computer, then finished at a later start: the edit wins. */
  await later(); await S.saveFacts(w.B.dir(), "Edited after the press."); await later();
  await hand(1, 2); await meet(w); await meet(w);
  const out = { started: same(started, "1 / 1"), led: same(leads(), "2 / 2"), stands: same(facts(), "Edited after the press. / Edited after the press.") };
  /* Handed on once more in the same run, with an edit there and a later one here: this version wins, and the copy kept of the other is of the same team. */
  await later(); await S.saveFacts(w.B.dir(), "Edited there."); await later();
  await hand(2, 3); await S.saveFacts(w.A.dir(), "Edited here."); await meet(w); await meet(w);
  return Object.assign(out, { chain: same(leads(), "3 / 3"), here: same(facts(), "Edited here. / Edited here."), quiet: same([await w.A.tend(), await w.B.tend(), await w.A.tend()].join(), "false,false,false") });
});

await browser.close();
server.close();
if (!ONLY) check("tcE", !errs.length, "no page error", errs.length ? errs : undefined);
const PLANTS = [
  { mark: "tc-accept-dated", leg: "tc18", rel: "src/studio.mjs", line: "  const dated = () => {};" },
  { mark: "tc-accept-undated", leg: "tc19", rel: "src/studio.mjs", line: "  if (r.catalog) dated();" },
  { mark: "tc-claim-undated", leg: "tc20", rel: "src/studio.mjs", line: "" },
  { mark: "tc-name-back", leg: "tc21", line: "        + '\" data-proj=\"' + esc(p.dir) + '\" value=\"' + esc(p.name || \"\") + '\">')" },
  { mark: "ct-lead-kept", leg: "tc22", rel: "src/catalog-travel.cjs", line: "  return r;" },
  { mark: "ct-copy-lead", leg: "tc22", rel: "src/catalog-travel.cjs", line: "" },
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
  { mark: "ct-dated", leg: "tc11", rel: "src/catalog-travel.cjs", line: "  return next;" },
  { mark: "ct-dated-by", leg: "tc12", rel: "src/catalog-travel.cjs", line: "  return Math.max(at || 0, Math.floor(fs.statSync(path.join(dir, DRAFT_FILE)).mtimeMs));" },
  { mark: "ct-dated-publish", leg: "tc13", rel: "src/catalog-travel.cjs", line: "    const t = Object.assign({}, travellingOf(p), { [CHANGE_FIELD]: \"\", rev: 0, edition: \"\", published: \"\", listedTo: 0 });" },
  { mark: "tc-mark-kept", leg: "tc16", line: "    const u = unsaved.get(key), had = u ? u.patch : {}, hadFrom = u ? u.from : {}, other = false;" },
  { mark: "tc-own-base", leg: "tc17", line: "    const ask = () => Object.assign({ from: n, name: n, def: null }, veHasHours(n) ? { hours: null } : {});" },
  { mark: "tc-name-from", leg: "tc14", rel: "src/studio.mjs", line: "" },
  { mark: "tc-file-from", leg: "tc15", rel: "src/studio.mjs", line: "" },
  { mark: "tc-gone", leg: "tc9", rel: "src/catalog-travel.cjs", line: "          void dir;" },
].map((p) => Object.assign({ rel: "ui/app.js" }, p));
if (!ONLY) copyPlants({ root: ROOT, self: SELF, label: "two-computers", onlyVar: "TWO_COMPUTERS_ONLY", check, skip, timeout: 120000, plants: PLANTS });
const EXPECTED = 25 + PLANTS.length + 1;
if (!ONLY) check("tc0", checks + skipped === EXPECTED, "every leg ran: " + (checks + skipped) + " of " + EXPECTED);
if (!process.argv.includes("--keep")) dropScratch(SCRATCH, "two-computers");
process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + (ONLY ? "" : " expected=" + (EXPECTED + 1)) + "\n");
process.exitCode = fails ? 1 : 0;
