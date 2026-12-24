/* NO WINDOW LIES BEHIND ANOTHER: WHAT GOES FOR WANT OF ROOM COMES BACK AS IT WAS: node tests/editors-room.mjs
 *
 * gate-kind: node
 *
 * The rule itself is ui/editor-stack.js settle(), held by tests/editor-stack.mjs; this is what the page keeps through it. Headless Chrome
 * on ui/index.html, served over a local port, its bridge answered by the real module over a scratch catalog (src/studio.mjs), every
 * word invented.
 *
 *   er1  at 1440 a finding opened from Publish's Checks: the reply stands alone, the keyboard on what the finding is of, Publish on its own round button;
 *        the dim never blinks, and at no frame do two windows stand over one another
 *   er2  that reply closed: Publish is back on its Checks, scrolled where it was, the keyboard on the Open that was pressed
 *   er3  a reply mended and saved from there, then closed: Publish is back without that finding, the keyboard on the next one's Open
 *   er4  at 1920 the two stand side by side; the edge going to and fro over the place, Publish goes once and comes back once, after the edge
 *        has stood still, and the reply in hand stays
 *   er5  a reply that goes as another opens keeps its typing, its language, its section, its scroll and its selection, the editors' button
 *        amber while it is away; the other closed, it is back with all of it and the keyboard in it
 *   er6  the Insert variable menu open in a reply that goes by the keyboard closes with it, and Escape is the next window's
 *   er7  a reply the person minimised stays on the button as the window in hand closes; two away and both fitting, the button brings both
 *   er8  Esc held closes the one standing and the one away, and Undo brings the typing back
 *   er9  a reply with a finding's bubble, away for room and back: the bubble stands where it stood, its section scrolls no further than it
 *        did, and in the showcase its window is as tall as the others
 *   er10 a reply saved and left at once for another, its save landing while it is away: it wears neither the mark of the window in hand nor
 *        that of unsaved work, the button is not amber, and it is back saved
 *   er11 two categories' names the disk refuses, the second left at once: one window alone is ever marked in hand, the name typed is in it
 *        on return, and the first one's name is in its window all through the retry
 *   erE  no page error
 *   er0  every leg ran
 *   plants zk-shelf (er1), zk-spot (er2), zk-scroll (er5), zk-menu (er6), zk-land (er9), zk-marks (er10) and tag-flying (er11), each swapped into ui/app.js as the page is served
 *
 * ETIUDA_PLANTS=off skips the plants and counts each. ER_SHOTS=<folder> writes pictures, light and dark, at 1440 and 1920.
 *
 * WHAT IT CANNOT SEE: whether the flights please the eye. Node only, no Electron window.
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import { clearScratch, dropScratch } from "./scratch.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "editors-room");
const SHOTS = process.env.ER_SHOTS ? path.resolve(process.env.ER_SHOTS) : "";
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

/* Each plant: the line carrying its mark, swapped whole for `line`; the leg it reddens. */
const PLANTS = [
  { mark: "zk-shelf", leg: "er1", line: "    void 0;" },
  { mark: "zk-spot", leg: "er2", line: "    void 0;" },
  { mark: "zk-scroll", leg: "er5", line: "      void 0;" },
  { mark: "zk-menu", leg: "er6", line: "      void 0;" },
  { mark: "zk-land", leg: "er9", line: "" },
  { mark: "zk-marks", leg: "er10", line: "" },
  { mark: "tag-flying", leg: "er11", line: "    const jobs = S.open ? [tagsKept.get(tagKey(S.open.dir, id))] : [];" },
];
const EXPECTED = 12 + PLANTS.length + 1;

let checks = 0, fails = 0, skipped = 0;
function check(id, ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css",
  ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
let plant = null, refused = false, late = 0;   /* the disk refuses each write, or takes its time over one */
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(String(req.url || "/").split("?")[0]).replace(/^\/+/, ""), file = path.resolve(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end(); return; }
  res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream");
  res.setHeader("cache-control", "no-store");
  let body = fs.readFileSync(file);
  if (plant && file === path.join(ROOT, "ui", "app.js")) {
    const lines = body.toString("utf8").split("\n"), at = lines.findIndex((l) => l.indexOf("/* plant:" + plant.mark + " */") >= 0);
    if (at >= 0) { lines[at] = plant.line; plant.hit = true; }
    body = Buffer.from(lines.join("\n"), "utf8");
  }
  res.end(body);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL_PAGE = "http://127.0.0.1:" + server.address().port + "/ui/index.html";

/* ---- the catalog, made anew for each run: replies whose words promise a day, each a finding of the Checks, and a long one ------------- */
clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const TEAM = "t-0123456789abcdef";
let made = 0, dir = "", ids = [], long = "", THEME = "light";
async function harbour() {
  const root = path.join(SCRATCH, "projects-" + ++made);
  fs.mkdirSync(root, { recursive: true });
  dir = (await S.newProject(root, "Harbour", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
  const shelf = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
  await S.addTag(dir, "shelf", { en: "Deliveries", pl: "Dostawy" });
  ids = [];
  for (const n of ["Lamp", "Rope", "Ferry", "Crane", "Buoy", "Slipway", "Anchor", "Fender", "Pilot", "Tide"]) {
    const id = (await S.addCard(dir, shelf, n + " notice", "We will send the " + n.toLowerCase() + " notice by Friday.")).card.id;
    await S.saveCard(dir, id, { title: { pl: "Pismo: " + n }, body: { pl: "Pismo czeka na nabrzeżu." } });
    ids.push(id);
  }
  long = (await S.addCard(dir, shelf, "Harbour rules", Array.from({ length: 60 }, (_, i) => "Rule " + (i + 1) + ": boats keep clear of the quay.").join("\n"))).card.id;
  await S.saveCard(dir, long, { title: { pl: "Zasady portu" }, body: { pl: Array.from({ length: 60 }, (_, i) => "Zasada " + (i + 1) + ": łodzie omijają nabrzeże.").join("\n") } });
}
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
const handlers = {
  prefs: async () => ({ theme: THEME, lang: "en", tourSeen: true }),
  projects: async () => ({ root: path.dirname(dir), made: true, projects: [{ dir, name: "Harbour", teams: [{ team: TEAM }] }] }),
  open: async (d) => {
    const o = await wire(S.openProject(d));
    o.project.teams = [{ team: TEAM }];
    return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] });
  },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: THEME, lang: "en", signIn: [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [{ dir, name: "Harbour" }], on: dir } }),
  licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }),
  teams: async () => ({ ok: true, teams: [] }), proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}),
  tour: async () => ({ offered: true, taken: true }), seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}),
  saveCard: async (...a) => { await sleep(late); return wire(S.saveCard(...a)); },
  renameTag: async (...a) => { if (!refused) return wire(S.renameTag(...a)); await sleep(900); return { error: "Could not write to the draft", disk: true }; },
  addCard: (...a) => wire(S.addCard(...a)), cardHistory: (d, i) => wire(S.cardHistory(d, i)),
  publishPlan: (d) => wire(S.publishPlan(d).then((p) => Object.assign(p, { licence: null, teams: [{ team: TEAM }] }))),
  changesSince: (d) => wire(S.changesSince(d)),
};

async function boot(browser, width, height) {
  const page = await browser.newPage();
  page.__errs = [];
  page.on("pageerror", (e) => page.__errs.push(e.message));
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.exposeFunction("__studio", async (k, args) => {
    if (!handlers[k]) return { ok: true };
    try { return await handlers[k](...(args || [])); } catch (e) { return { error: String((e && e.message) || e) }; }
  });
  await page.evaluateOnNewDocument(() => {
    try { localStorage.setItem("studio.tourDone", "1"); } catch (e) { /* no storage */ }
    window.STUDIO = new Proxy({}, { get(_t, k) {
      if (typeof k !== "string") return undefined;
      if (/^on[A-Z]/.test(k)) return () => {};
      return (...a) => window.__studio(k, JSON.parse(JSON.stringify(a.map((x) => (x === undefined ? null : x)))));
    } });
    /* what stands: each window drawn, in order from the left, and whether any two meet */
    window.__wins = () => Array.from(document.querySelectorAll("#eds .edw")).filter((e) => !e.hidden && e.getClientRects().length);
    window.__meet = () => { const r = window.__wins().map((e) => ({ l: e.offsetLeft, t: e.offsetTop, r: e.offsetLeft + e.offsetWidth, b: e.offsetTop + e.offsetHeight }));
      return r.some((a, i) => r.some((b, j) => i < j && a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t)); };
    /* every frame from here on: the dim whole, no two windows meeting, and who stands */
    window.__watch = () => { const w = window.__seen = { frames: 0, blinks: 0, meets: 0, who: [], on: true };
      const f = () => { if (!w.on) return; const d = document.getElementById("edsDim"), e = document.getElementById("eds");
        w.frames++; if (e.hidden || e.classList.contains("rest") || !d.getClientRects().length || +getComputedStyle(d).opacity < 1) w.blinks++;
        if (window.__meet()) w.meets++;
        const now = window.__wins().map((x) => x.getAttribute("data-kind")).join("+"); if (w.who[w.who.length - 1] !== now) w.who.push(now);
        requestAnimationFrame(f); }; f(); };
  });
  await page.goto(URL_PAGE, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 5, { timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil") && !document.body.classList.contains("e-launch")
    && !document.body.classList.contains("e-launch-out"), { timeout: 20000 }).catch(() => {});
  await sleep(300);
  return page;
}
const settle = async (page, ms) => { await sleep(ms || 400); await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))); };
const tap = (page, sel) => page.evaluate((q) => { const e = document.querySelector(q); if (!e) return false; e.focus(); e.click(); return true; }, sel);
const watch = (page) => page.evaluate(() => window.__watch());
const watched = (page) => page.evaluate(() => { window.__seen.on = false; return window.__seen; });
const standing = (page) => page.evaluate(() => ({ who: window.__wins().map((e) => e.getAttribute("data-kind") + (e.getAttribute("data-card") ? ":" + e.getAttribute("data-card") : "")),
  meet: window.__meet(), away: (document.querySelector("#discEds .eb") || {}).textContent || "", amber: document.getElementById("discEds").classList.contains("unsaved"),
  rest: document.getElementById("eds").classList.contains("rest") }));
const winOf = (id) => '.edw[data-card="' + id + '"]';
async function openReply(page, id) {
  await page.evaluate((x) => document.querySelector('#main tr.pick[data-id="' + x + '"] [data-act="card-edit"]').click(), id);
  await page.waitForFunction((q) => { const w = document.querySelector(q); return !!w && w.getClientRects().length > 0; }, { timeout: 8000 }, winOf(id));
  await settle(page);
}
const PW = '.edw[data-kind="publish"]', OPENS = PW + ' [data-page="checks"] [data-act="pb-open"]';
const checksAt = (page) => page.evaluate((q, o) => { const p = document.querySelector(q + ' .edp-page[data-page="checks"]'), a = document.activeElement;
  return { shown: !!p && !p.hidden && p.getClientRects().length > 0, top: p ? Math.round(p.scrollTop) : null, ids: Array.from(document.querySelectorAll(o)).map((b) => b.getAttribute("data-id")),
    hand: a && a.matches(o) ? a.getAttribute("data-id") : "" }; }, PW, OPENS);
async function publishChecks(page) {
  await tap(page, "#discPublish");
  await page.waitForFunction((q) => !!document.querySelector(q), { timeout: 8000 }, PW);
  await settle(page);
  await tap(page, PW + ' .edp-s[data-sec="checks"]'); await settle(page, 200);
  await tap(page, PW + ' [data-page="checks"] [data-act="pb-all"]'); await settle(page, 200);
}

/* ---- the legs: each returns {ok, line, detail} ---------------------------------------------------------------------------------------- */
async function publishLegs(browser, out) {
  const page = await boot(browser, 1440, 620);
  try {
    await publishChecks(page);
    const before = await page.evaluate((q) => { const l = Array.from(document.querySelectorAll(q)), b = l[l.length - 3]; b.scrollIntoView({ block: "nearest" }); return b.getAttribute("data-id"); }, OPENS);
    await settle(page, 100);
    const at0 = await checksAt(page);
    await watch(page);
    await tap(page, OPENS + '[data-id="' + before + '"]'); await settle(page, 600);
    const seen = await watched(page), alone = await standing(page);
    const field = await page.evaluate((q) => { const a = document.activeElement; return !!a && !!a.closest(q) && a.getAttribute("data-act"); }, winOf(before));
    out.er1 = { ok: at0.top > 0 && alone.who.join() === "card:" + before && !alone.meet && field === "commits" && !seen.blinks && !seen.meets && seen.frames > 10
        && alone.away === "" && await page.evaluate(() => document.getElementById("discPublish").classList.contains("pb-held")),
      line: "at 1440 a finding opened from Publish's Checks stands alone with the keyboard on what it is of, Publish on its round button, the dim whole and no two windows meeting at any frame",
      detail: { at0: { top: at0.top, n: at0.ids.length }, alone, field, seen } };
    await watch(page);
    await tap(page, winOf(before) + ' [data-act="ed-x"]'); await settle(page, 600);
    const seen2 = await watched(page), back = await checksAt(page), stands2 = await standing(page);
    out.er2 = { ok: stands2.who.join() === "publish" && back.shown && back.top === at0.top && back.hand === before && !seen2.blinks && !seen2.meets,
      line: "that reply closed, Publish is back on its Checks, scrolled where it was, the keyboard on the Open that was pressed", detail: { stands2, back: [back.shown, back.top, back.hand === before], seen2 } };
    /* the first finding, mended for real */
    const [first, next] = back.ids;
    await tap(page, OPENS + '[data-id="' + first + '"]'); await settle(page, 600);
    await page.evaluate((q) => { const f = document.querySelector(q + ' textarea[data-f="body"][data-l="en"]'); f.focus(); f.select(); }, winOf(first));
    await page.keyboard.type("The notice is on the quay.", { delay: 3 });
    await tap(page, winOf(first) + ' [data-act="ce-save"]'); await settle(page, 700);
    await tap(page, winOf(first) + ' [data-act="ed-x"]');
    await page.waitForFunction((q, x) => !document.querySelector(q + '[data-id="' + x + '"]'), { timeout: 8000 }, OPENS, first).catch(() => {});
    await settle(page);
    const mended = await checksAt(page);
    out.er3 = { ok: mended.shown && mended.ids.indexOf(first) < 0 && mended.ids.length === back.ids.length - 1 && mended.hand === next && (await standing(page)).who.join() === "publish",
      line: "a finding mended, saved and closed: Publish is back without it, the keyboard on the next one's Open", detail: { left: mended.ids.length, was: back.ids.length, hand: mended.hand === next } };
    /* side by side, and the edge held */
    await page.setViewport({ width: 1920, height: 620, deviceScaleFactor: 1 }); await settle(page);
    await tap(page, OPENS + '[data-id="' + next + '"]'); await settle(page, 600);
    const both = await standing(page);
    await watch(page);
    for (const w of [1700, 1500, 1580, 1540, 1700, 1500, 1800]) { await page.setViewport({ width: w, height: 620, deviceScaleFactor: 1 }); await sleep(60); }
    const held = (await standing(page)).who.join();
    await settle(page, 600);
    const drag = await watched(page), after = await standing(page);
    out.er4 = { ok: both.who.length === 2 && !both.meet && held === "card:" + next && after.who.length === 2 && !after.meet && !drag.blinks && drag.who.length === 3 && drag.who[1] === "card"
        && await page.evaluate((q) => !!document.querySelector(q).closest(".ed-front"), winOf(next)),
      line: "at 1920 the two stand side by side, and the edge going to and fro takes Publish away once and gives it back once, the edge still, the reply in hand staying", detail: { both, held, drag, after } };
    out.errs.push(...page.__errs);
  } finally { await page.close(); }
}
async function replyLegs(browser, out) {
  const page = await boot(browser, 1440, 700), [a, b] = ids, A = winOf(long), B = winOf(a), C = winOf(b);
  const state = () => page.evaluate((q) => { const w = document.querySelector(q), f = w.querySelector('textarea[data-f="body"][data-l="pl"]'), p = f && f.closest(".edp-page"), at = document.activeElement;
    return { value: f ? f.value.slice(0, 14) : "", sel: f ? [f.selectionStart, f.selectionEnd] : null, top: p ? Math.round(p.scrollTop) : null, sec: p ? p.getAttribute("data-page") : "",
      shown: !!p && p.getClientRects().length > 0, hand: at === f, tab: (w.querySelector('[data-act="ce-tab"].on') || { getAttribute: () => "" }).getAttribute("data-v") }; }, A);
  try {
    await openReply(page, long);
    await tap(page, A + ' [data-act="ce-tab"][data-v="pl"]'); await settle(page, 200);
    await page.evaluate((q) => { const f = document.querySelector(q + ' textarea[data-f="body"][data-l="pl"]'); f.focus(); f.setSelectionRange(0, 0); }, A);
    await page.keyboard.type("Uwaga. ", { delay: 5 });
    await page.evaluate((q) => { const f = document.querySelector(q + ' textarea[data-f="body"][data-l="pl"]'); f.setSelectionRange(2, 5); f.closest(".edp-page").scrollTop = 60; }, A);
    await settle(page, 200);
    const was = await state();
    await openReply(page, a);
    const away = await standing(page);
    /* the page draws every reply's window again on a paint, one away too */
    await tap(page, '#rail [data-act="section"][data-v="cards"]'); await settle(page, 200);
    await tap(page, B + ' [data-act="ed-x"]'); await settle(page, 600);
    const now = await state(), stands = await standing(page);
    out.er5 = { ok: was.top > 0 && was.hand && JSON.stringify(now) === JSON.stringify(was) && away.who.join() === "card:" + a && away.away === "1" && away.amber && stands.who.join() === "card:" + long,
      line: "a reply that goes as another opens keeps its typing, language, section, scroll and selection, the button amber, and is back with all of it as the other closes", detail: { was, now, away } };
    /* the menu, left by F6 */
    await openReply(page, a);
    await tap(page, "#discEds"); await settle(page, 600);
    const swapped = await standing(page);
    await tap(page, A + ' [data-act="vr-insert"]'); await settle(page, 200);
    const menu = () => page.evaluate(() => !!document.querySelector(".vr-insm"));
    const open = await menu();
    await page.keyboard.press("F6"); await settle(page, 600);
    const f6 = await standing(page), left = await menu();
    await page.keyboard.press("Escape"); await settle(page, 600);
    const esc = await standing(page);
    out.er6 = { ok: swapped.who.join() === "card:" + long && swapped.away === "1" && open && f6.who.join() === "card:" + a && !left && esc.who.join() === "card:" + long && esc.away === "",
      line: "the Insert variable menu open in a reply that goes by F6 closes with it, and Escape closes the next window, which gives the first back", detail: { swapped, open, f6, left, esc } };
    /* put away by hand */
    await tap(page, A + ' [data-act="ed-min"]'); await settle(page);
    await openReply(page, a);
    await tap(page, B + ' [data-act="ed-x"]'); await settle(page, 600);
    const own = await standing(page);
    await openReply(page, a);
    await tap(page, B + ' [data-act="ed-min"]'); await settle(page);
    await page.setViewport({ width: 1920, height: 700, deviceScaleFactor: 1 }); await settle(page, 600);
    const none = await standing(page);
    await tap(page, "#discEds"); await settle(page, 600);
    const all = await standing(page);
    out.er7 = { ok: own.rest && !own.who.length && own.away === "1" && none.rest && none.away === "2" && all.who.length === 2 && !all.meet && !all.rest
        && await page.evaluate(() => !document.querySelector("#eds.show")),
      line: "a reply the person minimised stays on the button as the window in hand closes and as the width grows; two away that both fit come back together", detail: { own, none, all } };
    /* Esc held */
    await page.setViewport({ width: 1440, height: 700, deviceScaleFactor: 1 }); await settle(page, 600);
    const one = await standing(page);
    await page.keyboard.down("Escape"); await page.keyboard.down("Escape"); await page.keyboard.up("Escape"); await settle(page, 600);
    const gone = await page.evaluate(() => document.getElementById("eds").hidden);
    await page.evaluate(() => { const x = document.createElement("button"); x.setAttribute("data-act", "card-undo"); x.hidden = true; document.body.appendChild(x); x.click(); x.remove(); }); await settle(page, 600);
    const undone = await standing(page), typed = (await state()).value;
    out.er8 = { ok: one.who.length === 1 && one.away === "1" && gone && undone.who.join() === "card:" + long && /^Uwaga\. /.test(typed),
      line: "Esc held closes the one standing and the one away, and Undo brings the typing back", detail: { one, gone, undone, typed } };
    out.errs.push(...page.__errs);
  } finally { await page.close(); }
}
async function bubbleLegs(browser, out) {
  const page = await boot(browser, 1440, 900), [a, b, c] = ids;
  const bubble = () => page.evaluate((q) => { const w = document.querySelector(q), u = w.querySelector(".mg-bub"), p = w.querySelector('.edp-page[data-page="content"]'), o = w.getBoundingClientRect(), r = u && u.getBoundingClientRect();
    return { on: !!u && u.classList.contains("mg-on"), at: r ? [r.left - o.left, r.top - o.top].map(Math.round) : null, over: p.scrollHeight - p.clientHeight }; }, winOf(a));
  try {
    await openReply(page, a); await settle(page);
    const was = await bubble();
    await openReply(page, b);
    await tap(page, winOf(b) + ' [data-act="ed-x"]'); await settle(page, 700);
    const now = await bubble();
    await openReply(page, b); await openReply(page, c);
    await tap(page, "#discEds"); await settle(page, 600);
    const tiles = await page.evaluate(() => ({ show: !!document.querySelector("#eds.show"), tall: window.__wins().map((w) => w.offsetHeight) }));
    out.er9 = { ok: was.on && !was.over && JSON.stringify(now) === JSON.stringify(was) && tiles.show && tiles.tall.length === 3 && new Set(tiles.tall).size === 1,
      line: "a reply away for room and back has its finding's bubble where it stood and no more to scroll, and the showcase draws it as tall as the others", detail: { was, now, tiles } };
    out.errs.push(...page.__errs);
  } finally { await page.close(); }
}
const draft = () => JSON.parse(fs.readFileSync(path.join(dir, "draft.json"), "utf8"));
async function saveLegs(browser, out) {
  const page = await boot(browser, 1440, 900), [a, b] = ids, A = winOf(a);
  const front = () => page.evaluate(() => Array.from(document.querySelectorAll("#eds .edw.ed-front")).map((w) => w.getAttribute("data-wk")));
  try {
    await openReply(page, a);
    await page.evaluate((q) => { const f = document.querySelector(q + ' textarea[data-f="body"][data-l="en"]'); f.focus(); f.select(); }, A);
    await page.keyboard.type("The notice is on the quay.", { delay: 3 }); await settle(page, 100);
    late = 1500;
    await tap(page, A + ' [data-act="ce-save"]');
    await openReply(page, b);
    const marks = () => page.evaluate((q) => { const w = document.querySelector(q); return { away: w.hidden, hand: w.classList.contains("ed-front"), unsaved: w.classList.contains("ed-dirty"), amber: document.getElementById("discEds").classList.contains("unsaved") }; }, A);
    const during = await marks();
    await sleep(1700); late = 0;
    const landed = await marks(), one = await front();
    await tap(page, winOf(b) + ' [data-act="ed-x"]'); await settle(page, 600);
    const back = await marks(), foot = await page.evaluate((q) => document.querySelector(q + " .foot").textContent, A);
    const disk = draft().cards.find((c) => c.id === a).body.en;
    out.er10 = { ok: during.away && !during.hand && during.unsaved && landed.away && !landed.hand && !landed.unsaved && !landed.amber && one.length === 1
        && !back.away && back.hand && !back.unsaved && /Saved to the draft/.test(foot) && disk === "The notice is on the quay.",
      line: "a reply saved and left at once, its save landing while it is away, keeps no mark of the hand or of unsaved work and is back saved", detail: { during, landed, one, back, foot, disk } };

    /* the names: the first category's refused, then the second's typed, saved and left at once */
    await tap(page, A + ' [data-act="ed-x"]'); await settle(page);
    const cats = await page.evaluate(() => Array.from(document.querySelectorAll("#main tr.cat[data-id]")).map((r) => r.getAttribute("data-id")));
    const FIELD = '.edw.ed-front input[data-tw="text"][data-l="en"]';
    const open = async (id) => { await tap(page, '#main [data-act="tw-open"][data-id="' + id + '"]'); await settle(page, 500); };
    const name = async (v) => { await page.evaluate((q) => { const f = document.querySelector(q); f.focus(); f.select(); }, FIELD); await page.keyboard.type(v, { delay: 3 }); };
    const go = async (v) => { await tap(page, '#rail [data-act="section"][data-v="' + v + '"]'); await sleep(150); };
    const shows = () => page.evaluate(() => Array.from(document.querySelectorAll('#eds .edw[data-kind="category"]')).map((w) => w.querySelector('input[data-tw="text"][data-l="en"]').value));
    refused = true;
    await open(cats[0]); await name("Kept on a bad day"); await tap(page, '.edw.ed-front [data-act="tw-save"]'); await sleep(1200);
    await open(cats[1]);
    const hands = [await front()];
    await name("Typed and left at once"); await tap(page, '.edw.ed-front [data-act="tw-save"]');
    await go("intents"); await go("cards");
    const during2 = await shows(); hands.push(await front());
    await open(cats[1]); await sleep(1300);
    const after = await shows(), field = await page.evaluate((q) => document.querySelector(q).value, FIELD);
    hands.push(await front());
    await open(cats[0]);
    const first = await page.evaluate((q) => document.querySelector(q).value, FIELD);
    refused = false;
    await tap(page, '.edw.ed-front [data-act="tw-save"]'); await settle(page, 600);
    await open(cats[1]); await tap(page, '.edw.ed-front [data-act="tw-save"]'); await settle(page, 600);
    const names = draft().tags.filter((t) => cats.indexOf(t.id) >= 0).map((t) => t.label.en);
    const want = JSON.stringify(["Kept on a bad day", "Typed and left at once"]);
    out.er11 = { ok: hands.every((h) => h.length === 1) && JSON.stringify(during2) === want && JSON.stringify(after) === want
        && field === "Typed and left at once" && first === "Kept on a bad day" && JSON.stringify(names) === want,
      line: "two categories' names the disk refuses, the second left at once: one window is marked in hand, and both show what was typed through the retry, on return and on the disk after", detail: { hands, during2, after, field, first, names } };
    out.errs.push(...page.__errs);
  } finally { refused = false; late = 0; await page.close(); }
}
/** Pictures, for the eye: Publish and a reply from its Checks, three editors, the showcase. */
async function pictures(browser) {
  fs.mkdirSync(SHOTS, { recursive: true });
  for (const theme of ["light", "dark"]) for (const [w, h] of [[1440, 900], [1920, 1080]]) {
    THEME = theme;
    const page = await boot(browser, w, h), shot = (n) => page.screenshot({ path: path.join(SHOTS, w + "-" + theme + "-" + n + ".png") });
    try {
      await publishChecks(page); await shot("1-publish");
      await tap(page, OPENS); await sleep(90); await shot("2-reply-coming"); await settle(page, 600); await shot("3-reply-from-publish");
      await tap(page, winOf(ids[0]) + ' [data-act="ed-x"]'); await settle(page, 600); await shot("4-publish-back");
      await tap(page, PW + ' .foot [data-act="ed-x"]'); await settle(page);
      for (const id of ids.slice(0, 3)) await openReply(page, id);
      await shot("5-three-editors");
      await page.evaluate(() => window.__wins().forEach((x) => x.querySelector('[data-act="ed-min"]').click())); await settle(page);
      await openReply(page, ids[0]); await tap(page, "#discEds"); await settle(page, 600); await shot("6-showcase");
    } finally { await page.close(); }
  }
  THEME = "light";
}

const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
const LEGS = { er1: publishLegs, er2: publishLegs, er3: publishLegs, er4: publishLegs, er5: replyLegs, er6: replyLegs, er7: replyLegs, er8: replyLegs, er9: bubbleLegs, er10: saveLegs, er11: saveLegs };
async function run(fn, out) {
  await harbour();
  try { await fn(browser, out); } catch (e) { out.crashed = String((e && e.stack) || e).split("\n").slice(0, 3).join(" | "); }
  return out;
}
try {
  const out = { errs: [] };
  await run(publishLegs, out); const c1 = out.crashed;
  delete out.crashed; await run(replyLegs, out); const c2 = out.crashed;
  delete out.crashed; await run(bubbleLegs, out); const c3 = out.crashed;
  delete out.crashed; await run(saveLegs, out);
  for (const k of Object.keys(LEGS)) check(k, !!out[k] && out[k].ok, (out[k] || {}).line || "did not run", (out[k] || {}).detail || c1 || c2 || c3 || out.crashed);
  check("erE", out.errs.length === 0, "no page error", out.errs.slice(0, 3));
  for (const p of PLANTS) {
    if (PLANTS_OFF) { skipped++; process.stdout.write("  skip plant " + p.mark + "\n"); continue; }
    plant = Object.assign({ hit: false }, p);
    const bad = await run(LEGS[p.leg], { errs: [] });
    check("plant", plant.hit && !(bad[p.leg] && bad[p.leg].ok), p.mark + " turns " + p.leg + " red", { hit: plant.hit });
    plant = null;
  }
  if (SHOTS) { await harbour(); await pictures(browser); }
} finally { await browser.close(); server.close(); }
dropScratch(SCRATCH, "tests/editors-room.mjs");
check("er0", checks + skipped + 1 === EXPECTED, "every leg ran: " + (checks + skipped + 1) + " of " + EXPECTED);
process.stdout.write("editors-room: " + checks + " check(s), " + fails + " failure(s), " + skipped + " skipped\n");
process.exit(fails ? 1 : 0);
