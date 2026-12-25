/* THE ARCHIVE IN THE FORM OF REPLIES (ui/archive-page.js over ui/page-table.js), in a real page over a scratch catalog of fourteen
 * revisions, every word invented: node tests/archive-page.mjs [--keep]
 *
 * gate-kind: node
 *
 *   ap1  a revision is a row with its number, note, what it changed, who published it and its day, the newest open; its changes stand under
 *        it word by word; one with an error, one not sent and one from another computer say so; its acts are in the bar
 *   ap2  a whole revision restored at once, its Undo byte for byte; with a later change the Undo asks, Cancel keeps everything and the yes
 *        puts the draft back
 *   ap3  an editor holding unsaved text stops both restores of what it holds and is shown; another reply's text is restored all the same
 *   ap4  a draft another Studio wrote meanwhile is not replaced: nothing is written, the page takes that draft, and a second press restores
 *   ap5  a deleted reply's text comes back as the same reply from Replies, one Undo; a wording the draft holds offers no restore
 *   ap6  a missing file and a damaged one are said on their rows; a failed read says so and Try again reads
 *   ap7  two revisions compared from the older to the newer whichever was chosen first, one with the draft; Escape goes back to the list
 *   ap8  Replies finds a reply by words it no longer has; a wording read whole steps to the one before; Escape shuts it
 *   ap9  one revision, and none
 *   ap10 a restored text and its Undo stand in the reply's open editor, the same from Replies and from the editor's own History
 *   ap11 the editor's History and Replies name the same revisions, one reworded while retired and one new to the Archive with them
 *   ap13 where a variable's choices changed, both sides of the comparison name them; the name alone would read the same
 *   ap12 a revision never sent, another computer's of the same number and day, and one landed here carry the marks the warning quotes
 *   ap13 a reply that became a commitment, or stopped being one, says so in words, in both languages
 *   ap14 at 900 wide, in both languages: a change's new words are in sight, a revision's count stops at its date and gives way whole before
 *        "Other computer" is cut, and the bar of a chosen revision takes two lines at most
 *
 * AP_ONLY=<leg> runs one leg. What it cannot see is the real window, which is the window legs'.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { buildProject } from "./card-life-fixture.mjs";
import { publishFull } from "../src/publish.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "archive-page");
const ONLY = process.env.AP_ONLY || "", KEEP = process.argv.includes("--keep");
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

const LEGS = ["ap1", "ap2", "ap3", "ap4", "ap5", "ap6", "ap7", "ap8", "ap9", "ap10", "ap11", "ap12", "ap13", "ap14", "ap15"];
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
const built = await buildProject(path.join(SCRATCH, "first"), "Quayside"), { ids, published } = built;
let made = 0, C = null;
/** A leg's catalog: the fourteen revisions in a folder of their own, or `few` of them with nothing published since. */
async function catalog(few) {
  const root = path.join(SCRATCH, "p" + (++made)), dir = path.join(root, path.basename(built.dir));
  fs.cpSync(built.dir, dir, { recursive: true });
  if (few === 0) { fs.renameSync(path.join(dir, "archive"), path.join(SCRATCH, "none" + made)); const at = path.join(dir, "project.json"), p = JSON.parse(fs.readFileSync(at, "utf8")); delete p.edition; delete p.rev; fs.writeFileSync(at, JSON.stringify(p)); }
  if (few === 1) for (let r = 2; r <= 14; r++) fs.renameSync(path.join(dir, "archive", published[r]), path.join(SCRATCH, "few" + r));
  const file = path.join(dir, "draft.json"), catalogOf = (rev) => path.join(dir, "archive", published[rev], "catalog.ec");
  C = { dir, root, file, catalogOf, bytes: () => fs.readFileSync(file), draft: () => JSON.parse(fs.readFileSync(file, "utf8")), body: (k) => (C.draft().cards.find((c) => c.id === ids[k]) || { body: {} }).body.en };
  SENT = []; FAIL = 0;
  return C;
}
/** The words of a revision, without what a restore keeps as the catalog's own. */
const words = (doc) => { const o = Object.assign({}, doc); ["id", "rev", "date", "notes", "hash", "sig", "evaluation", "edited"].forEach((k) => delete o[k]); return JSON.stringify(o); };
let SENT = [], FAIL = 0, LANG = "en", BARE = false;
const ON = () => ({ dir: C.dir, name: "Quayside" });
const handlers = {
  prefs: async () => ({ theme: "light", lang: LANG, tourSeen: true }), projects: async () => ({ root: C.root, made: true, projects: [ON()] }),
  open: async (d) => { const o = await wire(S.openProject(d)); return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] }); },
  tabs: async () => [], host: async () => ({ version: "0.1.0", theme: "light", lang: LANG, prefs: {}, signIn: [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [ON()], on: C.dir } }),
  licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }), teams: async () => ({ ok: true, teams: [] }),
  proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}), tour: async () => ({ offered: true, taken: true }), seatNames: async () => [],
  lintProject: async () => [], shortcuts: async () => ({}),
};
handlers.archive = async (d) => {
  if (FAIL) { FAIL--; return { error: "the folder cannot be opened" }; }
  const r = await wire(S.archiveTimeline(d));
  if (BARE) return r; /* the marks as the program gives them */
  const row = (rev) => (r.editions || []).find((e) => e.edition === published[rev]) || {};
  Object.assign(row(14), { by: "Iga Nowak" }); Object.assign(row(12), { override: "sent as it is" }); Object.assign(row(10), { unsent: true }); Object.assign(row(8), { elsewhere: true, by: "Hania Wrona" });
  return r;
};
["archiveStory", "diffEditions", "restoreEdition", "restoreText", "undoChange", "undoBulk", "changesSince", "changedSince", "cardHistory", "saveCard", "deleteCard", "addCard"]
  .forEach((k) => { handlers[k] = (...a) => { SENT.push(k); return wire(S[k](...a)); }; });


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
const pressUndo = async (page) => { await page.evaluate(() => { const b = document.querySelector('#undo [data-act="card-undo"]'); if (b) b.click(); }); await settle(page); };
const focusRow = async (page, id) => { await page.evaluate((q) => { const r = document.querySelector(q); r.focus(); }, rowOf(id)); await sleep(100); };
const act = async (page, name, v) => {
  await page.evaluate((n, v) => { const b = document.createElement("button"); b.setAttribute("data-act", n); if (v != null) b.setAttribute("data-v", v);
    b.style.cssText = "position:fixed;left:-99px;top:-99px"; document.body.appendChild(b); b.click(); b.remove(); }, name, v);
  await settle(page);
};


/** A leg's page: its catalog open on the Archive, every revision told, and how it reads what stands there. */
async function open(few) {
  await catalog(few);
  const page = await boot(browser);
  page.go = async (v) => { await page.evaluate((v) => document.querySelector('#rail [data-act="section"][data-v="' + v + '"]').click(), v); await settle(page); await settle(page); };
  page.text = (q) => page.evaluate((q) => { const e = document.querySelector(q); return e && !e.closest("[hidden]") ? e.textContent.replace(/\s+/g, " ").trim() : ""; }, q);
  page.tap = async (q) => { await page.evaluate((q) => { const e = document.querySelector(q); if (!e) throw new Error("nothing at " + q); e.click(); }, q); await settle(page); };
  page.told = () => page.waitForFunction(() => !/Being read/.test((document.querySelector("#main") || {}).textContent || ""), { timeout: 20000 });
  /* a click on a row's name chooses it, Control beside another */
  page.choose = async (id, more) => { const p = await at(page, rev(id) + " .cat-n", 6); if (more) await page.keyboard.down("Control"); await page.mouse.click(p.x, p.y); if (more) await page.keyboard.up("Control"); await settle(page); };
  page.bar = async (said) => { await page.evaluate((said) => { const b = Array.from(document.querySelectorAll("#bulk button")).find((b) => b.textContent.trim() === said); if (!b) throw new Error("no " + said + " in the bar: " + document.querySelector("#bulk").textContent); b.click(); }, said); await settle(page); };
  page.find = async (t) => { await page.evaluate((t) => { const q = document.querySelector("#q"); q.focus(); q.value = t; q.dispatchEvent(new InputEvent("input", { bubbles: true })); }, t); await settle(page); };
  page.key = async (k) => { await page.keyboard.press(k); await settle(page); };
  if (few !== 0) { await page.go("archive"); await page.told(); }
  return page;
}
const rev = (n) => '#main .reg tr.cat[data-id="' + (published[n] || n) + '"]';
const typeInto = async (page, id, words) => {
  await page.go("cards"); await focusRow(page, id); await page.keyboard.press("Enter"); await settle(page);
  await page.evaluate((w) => { const e = document.querySelector('.edw [data-f="body"][data-l="en"]'); e.focus(); e.value = w; e.dispatchEvent(new Event("input", { bubbles: true })); }, words); await settle(page);
};
const edText = (page) => page.evaluate(() => { const e = document.querySelector('.edw [data-f="body"][data-l="en"]'), w = e && e.closest(".edw"); return e ? { said: e.value, up: w.getBoundingClientRect().height > 60 && getComputedStyle(w).visibility !== "hidden" } : null; });
const same = (a, b) => Buffer.compare(a, b) === 0;

const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
async function leg(id, line, fn, few) {
  if (ONLY && ONLY !== id) return;
  const f = {}, seen = {};
  try { const page = await open(few); await fn(page, f, seen); seen.errs = page.__errs; f.clean = page.__errs.length === 0; await page.close(); }
  catch (e) { f.threw = false; seen.threw = String((e && e.message) || e).slice(0, 400); }
  check(id, held(f), line, { f, seen });
}
try {
  await leg("ap1", "a revision is a row with its number, note, changes, publisher and day, the newest open; what is wrong with one is said on it; its acts are in the bar", async (page, f, seen) => {
    seen.top = await page.text(rev(14)); f.top = /^Rev 14 ?1 changed ?Iga Nowak ?24 Sep/.test(seen.top);
    seen.open = await page.evaluate(() => Array.from(document.querySelectorAll('#main .reg tr.cat[aria-expanded="true"]')).map((r) => r.getAttribute("data-id"))); f.open = seen.open.join() === published[14];
    seen.under = await page.text("#main .reg tbody"); f.words = /Note for revision 14\.[^]*The delta answer, revision ?13\. ?14\./.test(seen.under);
    seen.four = await page.text(rev(4)); f.four = /^Rev 4 ?Note for revision 4\..* ?2 changed ?14 Sep/.test(seen.four);
    seen.said = [await page.text(rev(12)), await page.text(rev(10)), await page.text(rev(8))];
    f.said = /Published with errors/.test(seen.said[0]) && /Not sent to the team/.test(seen.said[1]) && /Published from another computer.*Hania Wrona/.test(seen.said[2]);
    await page.tap(rev(12) + ' [data-act="ar-fold"]'); seen.why = await page.text("#main .reg tbody"); f.why = /Published with errors: sent as it is/.test(seen.why);
    await page.choose(4); seen.bar = await page.text("#bulk"); f.bar = /1 revision selected/.test(seen.bar) && /Compare with the draft ?Audit ?Export ?Restore to the draft/.test(seen.bar);
    f.quiet = !(await page.text("#main")).includes("placeholder:") && SENT.every((k) => ["archiveStory", "changesSince", "changedSince"].includes(k)); seen.sent = SENT.slice();
  });
  await leg("ap2", "a revision is restored at once and its Undo puts the draft back byte for byte; with a later change the Undo asks first", async (page, f, seen) => {
    const was = C.bytes();
    await page.tap(rev(4) + ' [data-act="ar-restore"]');
    seen.undo = await page.text("#undo"); f.said = /Restored rev 4 \(14 Sep\) to the draft\./.test(seen.undo) && !(await page.text("#dlg"));
    f.restored = words(C.draft()) === words(JSON.parse(fs.readFileSync(C.catalogOf(4), "utf8"))); f.mark = /In the draft/.test(await page.text(rev(4)));
    await pressUndo(page); f.back = same(was, C.bytes()) && !/In the draft/.test(await page.text(rev(4)));
    await page.tap(rev(4) + ' [data-act="ar-restore"]');
    await wire(S.saveCard(C.dir, ids.alpha, { body: { en: "Written after the restore." } }));
    const later = C.bytes();
    await pressUndo(page); seen.asks = await page.text("#dlg"); f.asks = /Undo this restore\? ?The changes made after it are dropped too: 1\. ?Cancel ?Confirm/.test(seen.asks) && same(later, C.bytes());
    await page.tap('#dlg [data-act="cover-close"]'); f.kept = same(later, C.bytes()) && /Undo/.test(await page.text("#undo"));
    await pressUndo(page); await page.tap('#dlg [data-act="undo-ask-go"]');
    f.yes = same(was, C.bytes()) && !(await page.text("#undo"));
  });
  await leg("ap3", "an editor holding unsaved text stops the restores of what it holds and is shown; another reply's text is restored all the same", async (page, f, seen) => {
    await typeInto(page, ids.bravo, "Typed and not saved.");
    const was = C.bytes();
    await page.go("archive"); await page.told();
    await page.tap(rev(4) + ' [data-act="ar-restore"]');
    seen.whole = await edText(page); f.whole = same(was, C.bytes()) && SENT.indexOf("restoreEdition") < 0 && !!seen.whole && seen.whole.up && seen.whole.said === "Typed and not saved.";
    await act(page, "ed-min", null).catch(() => {});
    await page.tap('#main [data-act="ar-view"][data-v="reps"]');
    await page.tap(rev(ids.bravo) + " .tw-b");
    await page.tap('#main .reg tr.pick:has(~ *) [data-act="ar-text"]');
    seen.one = await edText(page); f.one = same(was, C.bytes()) && SENT.indexOf("restoreText") < 0 && !!seen.one && seen.one.said === "Typed and not saved.";
    await page.tap(rev(ids.bravo) + " .tw-b"); await page.tap(rev(ids.delta) + " .tw-b");
    await page.tap('#main .reg tr.pick [data-act="ar-text"]');
    f.other = C.body("delta") === "The delta answer, revision 13." && C.body("bravo") === "The bravo answer, now with a price."; seen.other = [C.body("delta"), C.body("bravo")];
    seen.still = await edText(page); f.still = !!seen.still && seen.still.said === "Typed and not saved.";
    await pressUndo(page); f.back = same(was, C.bytes());
  });
  await leg("ap4", "a draft another Studio wrote meanwhile is not replaced: the page takes it as it is, and a second press restores", async (page, f, seen) => {
    await wire(S.saveCard(C.dir, ids.alpha, { body: { en: "Written in the other Studio." } }));
    const theirs = C.bytes();
    await page.tap(rev(4) + ' [data-act="ar-restore"]');
    seen.said = await page.text("#main .pt-err"); f.said = /^Nothing was restored, because the catalog was changed in another Studio\./.test(seen.said);
    f.kept = same(theirs, C.bytes()) && !(await page.text("#undo"));
    await page.tap(rev(4) + ' [data-act="ar-restore"]'); f.second = C.body("alpha") === "The alpha answer, in full." && !(await page.text("#main .pt-err"));
    await pressUndo(page); f.back = same(theirs, C.bytes());
  });
  await leg("ap5", "a deleted reply's text comes back as the same reply, one Undo; a wording the draft holds offers no restore", async (page, f, seen) => {
    await page.go("cards");
    { const d = C.draft(); d.cards = d.cards.filter((c) => c.id !== ids.bravo); fs.writeFileSync(C.file, JSON.stringify(d, null, 2)); } await page.reload({ waitUntil: "load" }); await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 1, { timeout: 20000 }); await sleep(600);
    const was = words(C.draft());
    await page.go("archive"); await page.told(); await page.tap('#main [data-act="ar-view"][data-v="reps"]');
    seen.row = await page.text(rev(ids.bravo)); f.row = /3 wordings ?Not in the draft/.test(seen.row);
    await page.tap(rev(ids.bravo) + " .tw-b"); await page.tap('#main .reg tr.pick [data-act="ar-text"]');
    const card = C.draft().cards.find((c) => c.id === ids.bravo), then = JSON.parse(fs.readFileSync(C.catalogOf(14), "utf8")).cards.find((c) => c.id === ids.bravo);
    f.same = !!card && JSON.stringify([card.shelf, card.title, card.body]) === JSON.stringify([then.shelf, then.title, then.body]);
    seen.undo = await page.text("#undo"); f.said = /The text of “Bravo, shorter” from rev 14 is in the draft\./.test(seen.undo);
    seen.first = await page.text("#main .reg tr.pick"); f.held = /in the draft/.test(seen.first) && await page.evaluate(() => !document.querySelector("#main .reg tr.pick").querySelector('[data-act="ar-text"]'));
    await pressUndo(page); f.back = was === words(C.draft()) && /Not in the draft/.test(await page.text(rev(ids.bravo)));
  });
  await leg("ap6", "a missing file and a damaged one are said on their rows, and a failed read says so with Try again", async (page, f, seen) => {
    await page.go("cards");
    fs.renameSync(C.catalogOf(7), path.join(C.root, "gone.ec")); fs.writeFileSync(C.catalogOf(5), "{ not a catalog");
    FAIL = 1; await page.go("archive");
    seen.failed = await page.text("#main .rc-pane"); f.failed = /The archive cannot be read ?the folder cannot be opened ?Try again/.test(seen.failed) && !/Nothing published/.test(seen.failed);
    await page.tap('#main [data-act="ar-again"]'); await page.told();
    seen.rows = [await page.text(rev(7)), await page.text(rev(5)), await page.text(rev(6))];
    f.rows = /File missing/.test(seen.rows[0]) && /File damaged/.test(seen.rows[1]) && /2 changed|1 retired/.test(seen.rows[2]);
    f.none = await page.evaluate((a, b) => [a, b].every((q) => !document.querySelector(q + ' [data-act="ar-restore"]')), rev(7), rev(5));
    await page.tap(rev(7) + " .tw-b"); f.said = /The file of this revision is missing from the archive\./.test(await page.text("#main .reg"));
    /* where the heading has room for the numbers alone, each filter still says what it is */
    seen.least = await page.evaluate(() => { const h = document.querySelector("#main .rc-head"); document.querySelector("#main").style.maxWidth = "480px";
      return new Promise((r) => setTimeout(() => r({ least: h.classList.contains("least"), names: Array.from(h.querySelectorAll(".fchip")).map((b) => (b.getAttribute("aria-label") + "|" + b.title).replace(/\u00a0/g, " ")) }), 300)); });
    f.named = seen.least.least && seen.least.names.length === 3 && ["Not sent to the team 1", "File missing 1", "File damaged 1"].every((n) => seen.least.names.indexOf(n + "|" + n) >= 0);
  });
  await leg("ap7", "two revisions are compared from the older to the newer, one with the draft, in the same table; Escape goes back to the list", async (page, f, seen) => {
    await page.choose(9); await page.choose(4, true); await page.bar("Compare"); await page.told();
    seen.pair = await page.text("#main .reg"); f.pair = /Rev 4 to rev 9 ?2 changed, 1 retired/.test(seen.pair) && /The bravo answer, in full\. ?now with a price\./.test(seen.pair);
    await page.key("Escape"); f.list = !/Rev 4 to rev 9/.test(await page.text("#main")) && /Rev 14/.test(await page.text("#main .reg"));
    await page.key("Escape"); await page.choose(9); await page.bar("Compare with the draft"); await page.told();
    seen.draft = await page.text("#main .reg"); f.draft = /Rev 9 to the draft ?1 changed, 1 restored, 1 retired/.test(seen.draft);
    await page.tap('#main [data-act="ar-unpair"]'); f.chip = /Rev 14/.test(await page.text("#main .reg"));
  });
  await leg("ap8", "Replies finds a reply by words it no longer has; a wording read whole steps to the one before, and Escape shuts it", async (page, f, seen) => {
    await page.tap('#main [data-act="ar-view"][data-v="reps"]'); await page.find("bravo in full");
    seen.found = await page.text("#main .reg"); f.found = /Bravo, shorter ?3 wordings/.test(seen.found) && !/Alpha|Delta/.test(seen.found) && /The bravo answer, in full\./.test(seen.found);
    await page.find(""); await page.tap(rev(ids.bravo) + " .tw-b"); await page.tap('#main .reg tr.pick [data-act="ar-see"]');
    seen.whole = await page.text("#arBub"); f.whole = /3 of 3/.test(seen.whole) && /now with a price\./.test(seen.whole) && /Polish ?Odpowiedz bravo, w calosci\./.test(seen.whole);
    await page.tap('#arBub [data-act="ar-step"]'); seen.before = await page.text("#arBub"); f.before = /2 of 3/.test(seen.before) && /The bravo answer, in full\./.test(seen.before);
    /* the bubble stays inside the list, off the left panel, first where it opens and then as the window goes narrower and back */
    const inList = () => page.evaluate(() => { const b = document.querySelector("#arBub").getBoundingClientRect(), v = document.querySelector("#main .rc-pane").getBoundingClientRect();
      return { by: [Math.round(b.left - v.left), Math.round(v.right - b.right)], wide: Math.round(b.width), list: Math.round(v.width), in: b.left >= v.left - 1 && b.right <= v.right + 1 }; });
    seen.in = {}; const at = async (w, k) => { await page.setViewport({ width: w, height: 900 }); await sleep(400); seen.in[k] = await inList(); };
    seen.in.first = await inList(); await at(760, "narrower"); await at(900, "narrow"); await at(1440, "wide");
    await page.key("Escape"); await page.setViewport({ width: 760, height: 900 }); await sleep(400); await page.tap('#main .reg tr.pick [data-act="ar-see"]'); await sleep(200); seen.in.opened = await inList(); await page.setViewport({ width: 1440, height: 900 }); await sleep(400);
    f.inList = Object.values(seen.in).every((x) => x.in) && seen.in.wide.wide === seen.in.first.wide;
    await page.key("Escape"); f.shut = !(await page.text("#arBub")) && await page.evaluate(() => !!document.activeElement && document.activeElement.matches("#main .reg tr.pick"));
  });
  await leg("ap10", "a restored text stands in the reply's open editor, the same from the Archive's Replies and from the editor's own History, and so does its Undo", async (page, f, seen) => {
    const was = C.bytes(), now = "The bravo answer, now with a price.", then = "The bravo answer, in full.", inEditor = async () => { const e = await edText(page); return e && e.up ? e.said : e; };
    await page.go("cards"); await focusRow(page, ids.bravo); await page.keyboard.press("Enter"); await settle(page);
    seen.open = await inEditor(); f.open = seen.open === now;
    await page.go("archive"); await page.told(); await page.tap('#main [data-act="ar-view"][data-v="reps"]'); await page.tap(rev(ids.bravo) + " .tw-b");
    await page.evaluate(() => { const b = document.querySelectorAll('#main .reg tr.pick [data-act="ar-text"]'); b[b.length - 1].click(); }); await settle(page);
    await page.go("cards"); seen.view = await inEditor(); const first = C.draft().cards.find((c) => c.id === ids.bravo); f.view = seen.view === then;
    await pressUndo(page); seen.viewBack = await inEditor(); f.viewBack = seen.viewBack === now && same(was, C.bytes());
    await page.evaluate(() => { const b = document.querySelectorAll('.edw #cardHist [data-act="hist-restore"]'); b[b.length - 1].click(); }); await settle(page);
    seen.own = await inEditor(); const second = C.draft().cards.find((c) => c.id === ids.bravo); f.own = seen.own === then && JSON.stringify([first.title, first.body]) === JSON.stringify([second.title, second.body]);
    await pressUndo(page); seen.ownBack = await inEditor(); f.ownBack = seen.ownBack === now && same(was, C.bytes());
  });
  await leg("ap11", "the editor's History and the Archive's Replies name the same revisions for a reply, one reworded while retired and one new to the Archive with them", async (page, f, seen) => {
    const history = async (k) => { await page.go("cards"); await page.evaluate(() => { const b = document.querySelector('#main [data-act="card-view"][data-v="all"]'); if (b) b.click(); }); await settle(page); await focusRow(page, ids[k]); await page.keyboard.press("Enter"); await settle(page);
      return page.evaluate(() => Array.from(document.querySelectorAll(".edw #cardHist .hrow")).filter((r) => /added|restored|title|text/.test(Array.from(r.querySelectorAll(".chip")).map((c) => c.textContent).join())).map((r) => (/rev\s(\d+)/.exec(r.querySelector("span").textContent) || [])[1])); };
    const view = async (k) => { await page.go("archive"); await page.told(); await page.evaluate(() => { const b = document.querySelector('#main [data-act="ar-view"][data-v="reps"][aria-checked="false"]'); if (b) b.click(); }); await settle(page);
      if (!(await page.evaluate((q) => document.querySelector(q).getAttribute("aria-expanded") === "true", rev(ids[k])))) await page.tap(rev(ids[k]) + " .tw-b");
      return page.evaluate((id) => Array.from(document.querySelectorAll("#main .reg tr.pick")).filter((r) => r.getAttribute("data-id").includes(id)).map((r) => (/Revs? ?(\d+)/.exec(r.textContent.replace(/\u00a0/g, " ")) || [])[1]), ids[k]); };
    seen.before = await history("charlie"); f.before = seen.before.join() === "1"; await page.key("Escape");
    await S.saveCard(C.dir, ids.charlie, { body: { en: "Reworded while retired." } });
    await publishFull({ project: C.dir, notes: "Fifteen.", now: "2026-09-25T10:00:00.000Z" });
    for (const k of ["charlie", "bravo", "alpha"]) { const v = await view(k), h = await history(k); seen[k] = [v, h]; f[k] = v.length > 0 && v.join() === h.join(); await page.key("Escape"); }
    f.reworded = seen.charlie[0].join() === "15,1";
  });
  await leg("ap12", "a revision never sent, another computer's of the same number and day, and one of another computer's landed here each carry the mark the warning quotes, in both languages and at either width", async (page, f, seen) => {
    /* the warning over a draft whose last revision never reached the team (the publish window and the notice of a sync say it) */
    const WARNING = "Revision {N} from this computer was not sent, because the team already had a revision {N} from another computer. Both are in the Archive: this computer's is marked “Not sent to the team”, the other's “Published from another computer”. Publishing the draft makes revision {NEXT} with what the draft holds now, so anything in either revision that is not in the draft will not reach the team. To keep it, restore it from the Archive first.";
    const keep = (rev, name, more) => { const from = path.join(C.dir, "archive", published[rev]), to = path.join(C.dir, "elsewhere", name), at = path.join(to, "report.json"); fs.cpSync(from, to, { recursive: true });
      fs.writeFileSync(at, JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(at, "utf8")), more))); };
    keep(13, "theirs", { hash: "sha256:another", instead: [published[13]] }); keep(12, "landed", {});
    const twin = published[13] + " (13)", marked = (id) => page.evaluate((q) => Array.from(document.querySelectorAll(q + " .cf-s .st")).map((e) => { const n = e.getAttribute("data-at"); const on = e.querySelector(n ? ".sh.f" + n : ".tx"), r = document.createRange(); r.selectNodeContents(on); const w = r.getBoundingClientRect(), box = e.closest(".cf-s").getBoundingClientRect();
      return { said: e.querySelector(".tx").textContent, tip: e.title, short: n ? on.textContent : "", whole: w.width > 20 && w.left >= box.left && w.right <= box.right && Array.from(on.querySelectorAll(".p")).every((p) => p.scrollWidth <= p.clientWidth) }; }), rev(id));
    /* one mark, its words the quoted ones; where the row has no room it shows their short form, and the quoted words stay its tooltip */
    const is = (marks, words, short) => marks.length === 1 && marks[0].said === words && marks[0].tip === words && marks[0].short === short && marks[0].whole, SHORT = { en: ["Not sent", "Other computer"], pl: ["Niewysłana", "Inny komputer"] };
    BARE = true;
    try {
      for (const lang of ["en", "pl"]) for (const width of [1440, 900]) {
        LANG = lang; await page.setViewport({ width, height: 900 }); await page.reload({ waitUntil: "load" }); await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 1, { timeout: 20000 }); await sleep(600);
        await page.go("archive"); await page.waitForFunction(() => !/Being read|Trwa odczyt/.test(document.querySelector("#main").textContent), { timeout: 20000 });
        const at = lang + width, quoted = await page.evaluate((k) => (window.STUDIO_T.T(k, { N: 13, NEXT: 15 }).replace(/\u00a0/g, " ").match(/[“„][^”]+”/g) || []).map((w) => w.slice(1, -1)), WARNING);
        const s = seen[at] = { quoted, own: await marked(13), other: await marked(twin), landed: await marked(12), none: await marked(11), names: [await page.text(rev(13) + " .cat-n"), await page.text(rev(twin) + " .cat-n")], days: [await page.text(rev(13) + " .c-ed"), await page.text(rev(twin) + " .c-ed")] }, sh = width > 1000 ? ["", ""] : SHORT[lang];
        f[at] = quoted.length === 2 && is(s.own, quoted[0], sh[0]) && is(s.other, quoted[1], sh[1]) && is(s.landed, quoted[1], sh[1]) && !s.none.length && s.names[0] === s.names[1] && s.names[0].endsWith(" 13") && s.days.join() === (lang === "pl" ? "23 wrz,23 wrz" : "23 Sep,23 Sep");
        f[at + "restore"] = await page.evaluate((qs) => qs.every((q) => !!document.querySelector(q + ' [data-act="ar-restore"]')), [rev(13), rev(twin)]);
        if (width > 1000) continue;
        /* the same page widened and narrowed: the count beside the mark is whole again, then goes whole again, never cut beside it */
        const count = async (w) => { await page.setViewport({ width: w, height: 900 }); await sleep(500); return page.evaluate((q) => { const e = document.querySelector(q + " .cf-n"); return { shown: e.getClientRects().length > 0, faded: e.classList.contains("is-cut") }; }, rev(13)); };
        const wide = await count(1440), slim = await count(900); s.count = [wide, slim];
        f[at + "count"] = wide.shown && !wide.faded && !slim.shown;
      }
    } finally { BARE = false; LANG = "en"; }
  });
  await leg("ap13", "a reply that became a commitment, or stopped being one, says so in words, in both languages", async (page, f, seen) => {
    await S.saveCard(C.dir, ids.bravo, { commits: true });
    await publishFull({ project: C.dir, notes: "Marked.", now: "2026-09-25T10:00:00.000Z" });
    await S.saveCard(C.dir, ids.bravo, { commits: false });
    try {
      for (const [lang, made, gone, compare] of [["en", "Marked as a commitment", "No longer a commitment", "Compare with the draft"], ["pl", "Oznaczono jako zobowiązanie", "Już nie jest zobowiązaniem", "Porównaj ze szkicem"]]) {
        LANG = lang; await page.reload({ waitUntil: "load" }); await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 1, { timeout: 20000 }); await sleep(600);
        await page.go("archive"); await page.told();
        seen[lang] = await page.text("#main .reg tbody"); f[lang + "Made"] = seen[lang].includes(made) && !/commitment mark|oznaczenie zobowiązania|other detail|: (yes|tak)/.test(seen[lang]);
        await page.choose("2026-09-25"); await page.bar(compare); await page.told();
        seen[lang + "Gone"] = await page.text("#main .reg"); f[lang + "Gone"] = seen[lang + "Gone"].includes(gone);
      }
    } finally { LANG = "en"; }
  });
  await leg("ap14", "at 900 wide a change's new words are in sight, a count stops short of its date and gives way whole to a chip, and the bar takes two lines", async (page, f, seen) => {
    const said = "Thank you for writing to us about the place you asked about for the summer. ";
    await S.saveCard(C.dir, ids.bravo, { body: { en: said + "Take your time." } });
    await publishFull({ project: C.dir, notes: "Long.", now: "2026-09-25T10:00:00.000Z" });
    await S.saveCard(C.dir, ids.bravo, { body: { en: said + "There is no hurry." } });
    await publishFull({ project: C.dir, notes: "Longer.", now: "2026-09-26T10:00:00.000Z" });
    await page.setViewport({ width: 900, height: 760, deviceScaleFactor: 1 });
    try {
      for (const lang of ["en", "pl"]) {
        LANG = lang; await page.reload({ waitUntil: "load" }); await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 1, { timeout: 20000 }); await sleep(600);
        await page.go("archive"); await page.told(); await settle(page);
        const rows = await page.evaluate(() => Array.from(document.querySelectorAll("#main .reg tr.cat")).map((r) => {
          const n = r.querySelector(".cf-n"), box = r.querySelector("td.c-wb"), rg = document.createRange();
          rg.selectNodeContents(n);
          const up = getComputedStyle(n).display !== "none" && !!n.textContent, nb = n.getBoundingClientRect(), ink = rg.getBoundingClientRect();
          const chips = Array.from(r.querySelectorAll(".cf-s .st .tx, .cf-s .st .sh .p")).filter((e) => e.getClientRects().length && e.getBoundingClientRect().width > 2);
          /* what is painted stops where the cell's own words may, short of the date */
          const right = getComputedStyle(n).overflow === "hidden" ? Math.min(ink.right, nb.right) : ink.right;
          return { id: r.getAttribute("data-id"), count: up ? n.textContent : "", run: up && right > box.getBoundingClientRect().right - parseFloat(getComputedStyle(box).paddingRight) + 1,
            chip: chips.length > 0, chipCut: chips.some((e) => { rg.selectNodeContents(e); return rg.getBoundingClientRect().right - e.getBoundingClientRect().right > 1; }),
            countCut: up && ink.right - nb.right > 1 };
        }));
        seen[lang] = rows.filter((r) => r.run || r.chipCut || (r.chip && r.countCut));
        f[lang + "Rows"] = rows.length >= 14 && !seen[lang].length;
        seen[lang + "New"] = await page.evaluate(() => {
          const ins = document.querySelector("#main .reg tr.pick .w-b ins"), wb = ins.closest(".w-b").getBoundingClientRect(), b = ins.getBoundingClientRect();
          return { start: Math.round(b.left - wb.left), box: Math.round(wb.width) };
        });
        f[lang + "New"] = seen[lang + "New"].start < seen[lang + "New"].box - 40;
        await page.choose("2026-09-26");
        /* the room the corner takes with every action button standing */
        seen[lang + "Bar"] = await page.evaluate(() => { document.body.setAttribute("data-discs", "5");
          return Array.from(new Set(Array.from(document.querySelectorAll("#bulk > :is(b, button)")).filter((e) => e.getClientRects().length)
            .map((e) => Math.round((e.getBoundingClientRect().top + e.getBoundingClientRect().bottom) / 20)))).length; });
        f[lang + "Bar"] = seen[lang + "Bar"] === 1 || seen[lang + "Bar"] === 2;
        await page.key("Escape");
      }
    } finally { LANG = "en"; }
  });
  await leg("ap15", "where a variable's choices changed, the comparison names them on both sides", async (page, f, seen) => {
    const say = async (body, n) => { await S.saveCard(C.dir, ids.bravo, { body: { en: body } }); await publishFull({ project: C.dir, notes: "Choices " + n + ".", now: "2026-09-2" + n + "T10:00:00.000Z" }); };
    await say("Dear {GENDER:he|she}, it is here.", 5); await say("Dear {GENDER:sir|madam}, it is here.", 6);
    await page.reload({ waitUntil: "load" }); await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 1, { timeout: 20000 }); await sleep(600);
    await page.go("archive"); await page.told();
    const marked = () => page.evaluate(() => Array.from(document.querySelectorAll("#main .reg tbody del, #main .reg tbody ins")).map((e) => e.tagName + " " + e.textContent.replace(/\s+/g, " ")));
    seen.marked = await marked();
    f.both = seen.marked.some((m) => /^DEL .*gender \(he \/ she\)/.test(m)) && seen.marked.some((m) => /^INS .*gender \(sir \/ madam\)/.test(m));
  });
  await leg("ap9", "one revision: its replies are counted, its note stands and nothing is compared", async (page, f, seen) => {
    seen.one = await page.text("#main .reg"); f.one = /Rev 1 ?First revision, 4 replies/.test(seen.one) && /Its texts are under Replies\./.test(seen.one);
    await catalog(0); await page.reload({ waitUntil: "load" }); await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 1, { timeout: 20000 }); await sleep(600);
    await page.go("archive"); seen.none = await page.text("#main"); f.none = /Nothing published yet ?Every published revision is kept here/.test(seen.none) && await page.evaluate(() => !document.querySelector("#main .th.on") && document.querySelector("#q").disabled);
  }, 1);
} finally {
  await browser.close(); server.close();
  if (!KEEP) dropScratch(SCRATCH, "archive-page");
}
const ran = ONLY ? 1 : LEGS.length;
if (checks !== ran) { process.stdout.write("  FAIL every leg ran: " + checks + " of " + ran + "\n"); fails++; }
process.stdout.write("\narchive-page: " + (checks - fails) + " of " + checks + " held\n");
process.exit(fails ? 1 : 0);
