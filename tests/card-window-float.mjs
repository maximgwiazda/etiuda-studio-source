/* THE CARD WINDOW'S PREVIEW FLOATS, AND ITS ADVANCED IS AS COMPACT AS THE DESK'S: node tests/card-window-float.mjs
 *
 * gate-kind: node
 *
 * The rulings on the card window: the preview takes no vertical space until it is opened, opens as Studio's violet bubble drawn
 * over what is there as other bubbles are, and Advanced is as compact as the desk editor's. Decided for the
 * bubble: it stays and redraws while the author types in that reply, and goes on any other press, on Escape or on a second press of its
 * opener; on a card of alternatives every reply's row has the opener and the list scrolls inside the bubble.
 *
 * Headless Chrome on ui/index.html, served over a local port as tests/bubbles-float.mjs serves it, its bridge answered by the real module
 * over a scratch catalog (src/studio.mjs), every word invented; at the sheet's size, 1440 by 900, unless a leg says otherwise. Reduced
 * motion, so a bubble stands where it lands.
 *
 *   cwf1 the opener pressed shows the bubble outside the opener on its side, wholly in the body's view, its tip at the opener; the Note
 *        and the next fold's head keep their places to the pixel, open and shut
 *   cwf2 typed into, the reply the bubble hangs from keeps it shown, and the bubble says the words just typed
 *   cwf3 a press on the Note puts it away; Escape puts it away, gives the hand back to the opener and leaves the window standing; a
 *        second press of the opener puts it away
 *   cwf4 a card of four alternatives in a short page: every reply's row has an opener, the third's bubble shows all four replies, never
 *        passes the body's view, and its list scrolls inside it, standing at the third reply; the window keeps its scroll through the
 *        press and through Another customer, which draws every card window again
 *   cwf8 the bubble's language switch by the keyboard: Space on PL turns it Polish, the hand stays on PL and the list where it stood
 *   cwf5 Advanced open, a plain card, two languages: no taller than the desk's own Advanced for the same card, the desk's measured on the
 *        pinned engine's built page's own stylesheet at the same width; both heights are printed
 *   cwf7 a reply whose numbers differ from the other language's has its label waved and a Warning pill beside it whose tooltip says
 *        the finding; untouched, with the pointer on the pill, in hand and left, no control under its bubble; typed to agree and
 *        saved, the wave, the bubble and the pill go in place, the box not drawn again (moved: they went at the key)
 *   cwf10 a plain card whose numbers differ, alternatives, steps and four alternatives, each with a finding: a severity pill beside
 *        the label; untouched and after the hand leaves, no control of the window shown in its view has its centre under a findings
 *        bubble, nor in hand, the box itself included
 *   cwf11 the box in hand holding a finding: a real press at the middle of Insert variable opens its menu, and one on Preview opens the
 *        preview
 *   cwf12 the Reply's pill pressed opens the findings' bubble under the box, listing both replies' findings, the pill expanded; with
 *        Enter on the pill it opens too
 *   cwf15 the opened bubble hangs from the pill pressed: its top a few px under the pill, its tip over the pill, inside the window's view
 *   cwf13 Escape puts the opened bubble away, leaves the window standing and the hand on the pill; a press elsewhere puts it away
 *   cwf14 a second press of the pill puts it away
 *   cwf9 a card of alternatives with a finding in its second and third replies: one bubble, under the second untouched, under the
 *        third while that is in hand, under the second once the hand leaves; with the preview open from the third, Escape in that
 *        reply puts the preview away and leaves the caret in the reply
 *   cwf16 the hand on a button of the box's margin, the pointer coming to rest on a token opens no token bubble: the margin stays shown
 *        and the hand stays on its button; with the hand in the box, the same rest opens it
 *   cwf17 a token's bubble opened by F1 on a token at the box's left edge and on one ending a line at its right edge stands within
 *        the box side to side, its tip over the token's middle
 *   cwf6 every leg ran
 *
 * PROVED BY MAKING IT FAIL: each plant swaps the line carrying its plant mark in the served page, for one fresh page, and names the leg it
 * reddens. ETIUDA_PLANTS=off skips them and counts each. CARD_WINDOW_FLOAT_ONLY=<leg> runs one leg's scenario and no plant.
 * CARD_WINDOW_FLOAT_UI=<folder> serves the page's ui/ files from that folder where it holds them, which is how each leg was shown red
 * on the tree before the preview. CARD_WINDOW_FLOAT_SHOTS=<folder> writes a shot of each scene in both themes.
 *
 * WHAT IT CANNOT SEE: how the bubble and Advanced look, which is the window legs'. Node only, no Electron window.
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
const SCRATCH = path.join(ROOT, "scratch", "card-window-float");
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const ONLY = process.env.CARD_WINDOW_FLOAT_ONLY || "";
const SHOTS = process.env.CARD_WINDOW_FLOAT_SHOTS ? path.resolve(process.env.CARD_WINDOW_FLOAT_SHOTS) : "";
const UI_FROM = process.env.CARD_WINDOW_FLOAT_UI ? path.resolve(process.env.CARD_WINDOW_FLOAT_UI) : "";
const DESK = path.join(ROOT, "engine", "pinned", "engine", "etiuda.html");
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }
if (!fs.existsSync(DESK)) { process.stderr.write("engine/pinned is missing: run tools/engine-fetch.mjs first\n"); process.exit(78); }

/* Each plant: the line carrying its mark, in the file named, swapped whole for `line`; the leg it reddens. */
const PLANTS = [
  { mark: "pv-float", leg: "cwf1", rel: "ui/index.html", line: ".pv-bub{position:relative;z-index:6;width:444px;max-width:none;box-sizing:border-box;padding:12px 14px 14px}" },
  { mark: "cwd-live-desk", leg: "cwf2", rel: "ui/app.js", line: "    void 0;" },
  { mark: "pv-away", leg: "cwf3", rel: "ui/app.js", line: "      void 0;" },
  { mark: "pv-esc", leg: "cwf3", rel: "ui/app.js", line: "    void 0;" },
  { mark: "pv-second", leg: "cwf3", rel: "ui/app.js", line: "      if (w.pv && boxKey(w.pv.bl, w.pv.i) === boxKey(l, i)) { pvSet(k, w.pv); return; }" },
  { mark: "pv-cut", leg: "cwf4", rel: "ui/app.js", line: "    void 0;" },
  { mark: "ed-keep-scroll", leg: "cwf4", rel: "ui/app.js", line: "    const newBody = null;" },
  { mark: "ck-aim", leg: "cwf9", rel: "ui/app.js", line: "    void 0;" },
  { mark: "pv-to-reply", leg: "cwf4", rel: "ui/app.js", line: "    void 0;" },
  { mark: "pv-lang-hand", leg: "cwf8", rel: "ui/app.js", line: "      void b;" },
  { mark: "tk-clamp", leg: "cwf17", rel: "ui/app.js", line: "      const was = along ? r.left : r.top, at = false ? 0" },
  { mark: "tk-margin-focus", leg: "cwf16", rel: "ui/app.js", line: "    if (!c || !l || !tok) return false;" },
  { mark: "pv-esc-caret", leg: "cwf9", rel: "ui/app.js", line: "    void at;" },
  { mark: "cwd-live", leg: "cwf7", rel: "ui/app.js", line: "    void 0;" },
  { mark: "ck-clear", leg: "cwf10", rel: "ui/app.js", line: "      void R;" },
  { mark: "ck-clear", leg: "cwf11", rel: "ui/app.js", line: "      void R;" },
  { mark: "ck-asked-over", leg: "cwf12", rel: "ui/app.js", line: "      const asked = false;" },
  { mark: "ck-ask-esc", leg: "cwf13", rel: "ui/app.js", line: "    void 0;" },
  { mark: "ck-ask-away", leg: "cwf13", rel: "ui/app.js", line: "      void 0;" },
  { mark: "ck-ask-toggle", leg: "cwf14", rel: "ui/app.js", line: "    ckAsk(p.k, p.key);" },
  { mark: "ck-asked-pill", leg: "cwf15", rel: "ui/app.js", line: "      void pr;" },
];
const EXPECTED = ONLY ? 1 : 16 + PLANTS.length;

let checks = 0, fails = 0, skipped = 0;
const want = (id) => !ONLY || ONLY === id;
function check(id, ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n");
}
function skip(line) { skipped++; process.stdout.write("  skip " + line + "\n"); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---- the tree served read-only, a plant swapped into one file while it is set ------------------------------------------------- */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css",
  ".svg": "image/svg+xml", ".json": "application/json", ".png": "image/png", ".woff2": "font/woff2" };
let plant = null;
const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(String(req.url || "/").split("?")[0]).replace(/^\/+/, "");
  const file = path.resolve(ROOT, rel);
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.statusCode = 404; res.end(); return; }
  res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream");
  res.setHeader("cache-control", "no-store");
  const alt = UI_FROM && rel.startsWith("ui/") ? path.join(UI_FROM, rel.slice(3)) : "";
  let body = fs.readFileSync(alt && fs.existsSync(alt) ? alt : file);
  if (plant && file === path.join(ROOT, plant.rel)) {
    const lines = body.toString("utf8").split("\n"), at = lines.findIndex((l) => l.indexOf("/* plant:" + plant.mark + " */") >= 0);
    if (at >= 0) { lines[at] = plant.line; plant.hit = true; }
    body = Buffer.from(lines.join("\n"), "utf8");
  }
  res.end(body);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const URL_PAGE = "http://127.0.0.1:" + server.address().port + "/ui/index.html";

/* ---- the catalog: two languages, a plain card and a card of four alternatives --------------------------------------------------- */
clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const made = await S.newProject(root, "Harbour", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
const dir = made.dir;
const shelf = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
const c1 = (await S.addCard(dir, shelf, "Berth ready", "x")).card.id;
await S.saveCard(dir, c1, { title: { pl: "Miejsce gotowe" }, body: { en: "{GREET}, {NAME_VOCATIVE}. Your berth is ready at the east quay, and the harbour office keeps the key.",
  pl: "{GREET}, {NAME_VOCATIVE}. Miejsce czeka przy wschodnim nabrzeżu, a klucz jest w kapitanacie." } });
const cN = (await S.addCard(dir, shelf, "Opening hours", "Open at 8.")).card.id;
await S.saveCard(dir, cN, { title: { pl: "Godziny" }, body: { pl: "Otwarte o 9." } });
const LONG = (n) => "Reply " + n + ": the berth is painted by hand before the season, so the number melts into the quay rather than sitting on top, "
  + "and no tide will wear it away; the office opens at eight and closes when the last boat is in.";
const cT = (await S.addCard(dir, shelf, "Three berths", "x")).card.id;
await S.saveCard(dir, cT, { title: { pl: "Trzy miejsca" }, replies: { shape: "alts", blocks: [
  { label: {}, text: { en: "The west quay.", pl: "Zachodnie nabrzeże." } }, { label: {}, text: { en: "The east quay {OLDQ}.", pl: "Wschodnie nabrzeże {OLDQ}." } },
  { label: {}, text: { en: "The north quay {OLDZ}.", pl: "Północne nabrzeże {OLDZ}." } }] } });
const cS = (await S.addCard(dir, shelf, "Berth steps", "x")).card.id;
await S.saveCard(dir, cS, { title: { pl: "Kroki" }, replies: { shape: "steps", blocks: [
  { label: {}, text: { en: "Moor at the buoy.", pl: "Zacumuj przy boi." } }, { label: {}, text: { en: "Call the office {OLDS}.", pl: "Zadzwoń do biura {OLDS}." } },
  { label: {}, text: { en: "Pay at the desk.", pl: "Zapłać w recepcji." } }] } });
/* the second alternative holds a name the desk does not fill, so the four alternatives carry a finding too */
const cA = (await S.addCard(dir, shelf, "Berth choices", "x")).card.id;
await S.saveCard(dir, cA, { title: { pl: "Wybór miejsca" }, replies: { shape: "alts", blocks: [1, 2, 3, 4].map((n) => (
  { label: { en: "Choice " + n, pl: "Wybór " + n }, text: { en: LONG(n) + (n === 2 ? " {OLDA}" : ""),
    pl: "Odpowiedź " + n + ": miejsce jest malowane ręcznie przed sezonem." + (n === 2 ? " {OLDA}" : "") } })) } });
/* a box with tokens the bubble explains, whose margin takes a note with buttons once English is edited (cwf16) */
const cK = (await S.addCard(dir, shelf, "Berth note", "x")).card.id;
await S.saveCard(dir, cK, { body: { en: "{GREET}, Anna. The berth is ready and {NAME_VOCATIVE} can come.", pl: "{GREET}. Miejsce gotowe." } });
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
let THEME = "light";
const handlers = {
  prefs: async () => ({ theme: THEME, lang: "en", tourSeen: true }),
  projects: async () => ({ root, made: true, projects: [{ dir, name: "Harbour" }] }),
  open: async (d) => {
    const o = await wire(S.openProject(d));
    return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] });
  },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: THEME, lang: "en", signIn: [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [{ dir, name: "Harbour" }], on: dir } }),
  licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }),
  teams: async () => ({ ok: true, teams: [] }),
  proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}),
  tour: async () => ({ offered: true, taken: true }), seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}),
  addTag: (...a) => wire(S.addTag(...a)), saveTag: (...a) => wire(S.saveTag(...a)), addCard: (...a) => wire(S.addCard(...a)),
  saveCard: (...a) => wire(S.saveCard(...a)), cardHistory: (d, i) => wire(S.cardHistory(d, i)),
};

/* ---- in the page: the bubble against its opener and the body's view, and what stands below it ------------------------------------ */
const MEASURE = String.raw`(() => {
  const R = (r) => r ? { top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : null;
  window.__pv = function (win) {
    const w = document.querySelector(win), body = w && w.querySelector(".body"), bub = w && w.querySelector(".pv-bub");
    const op = w && w.querySelector('[data-act="pv-open"][aria-expanded="true"]');
    const out = { win: !!w, bub: !!bub, op: op ? R(op.getBoundingClientRect()) : null };
    if (body) {
      const br = body.getBoundingClientRect();
      out.view = { top: Math.max(0, br.top + body.clientTop), left: Math.max(0, br.left + body.clientLeft),
        bottom: Math.min(innerHeight, br.top + body.clientTop + body.clientHeight), right: Math.min(innerWidth, br.left + body.clientLeft + body.clientWidth) };
    }
    const note = w && w.querySelector('textarea[data-f="note"]'), next = w && w.querySelector('.ce-fold[data-fold="next"]');
    out.below = [note ? note.getBoundingClientRect().top : null, next ? next.getBoundingClientRect().top : null];
    out.focus = document.activeElement && document.activeElement.getAttribute ? document.activeElement.getAttribute("data-act") : null;
    const a = document.activeElement;
    out.hand = a && a.getAttribute ? (a.getAttribute("data-act") || a.tagName) + ":" + (a.getAttribute("data-v") || a.getAttribute("data-rp") || "") : "";
    if (!bub) return out;
    out.shown = getComputedStyle(bub).visibility === "visible" && bub.getClientRects().length > 0;
    out.side = bub.getAttribute("data-side");
    out.b = R(bub.getBoundingClientRect());
    const tip = bub.querySelector(":scope > .bub-tip");
    out.t = tip && tip.getClientRects().length ? R(tip.getBoundingClientRect()) : null;
    out.says = Array.from(bub.querySelectorAll(".pv-say")).map((x) => x.textContent);
    const list = bub.querySelector(".pv-list");
    const lr = list && list.getBoundingClientRect(), row3 = list && list.children[2] ? list.children[2].getBoundingClientRect() : null;
    out.list = list ? { scroll: list.scrollHeight, client: list.clientHeight, more: list.classList.contains("pv-more"), top: list.scrollTop,
      third: !!row3 && row3.top >= lr.top - 0.5 && row3.top < lr.bottom - 8 } : null;
    out.lang = Array.from(bub.querySelectorAll('[data-act="pv-lang"][aria-checked="true"]')).map((x) => x.getAttribute("data-v")).join("");
    return out;
  };
  /* every control of the window shown in its body's view whose centre lands in a findings bubble */
  window.__covered = function (win) {
    const w = document.querySelector(win), body = w && w.querySelector(".body");
    if (!body) return ["no window"];
    const v = body.getBoundingClientRect(), out = [];
    w.querySelectorAll('button, input, textarea, select, a[href], [role="radio"], [role="checkbox"], [data-act]').forEach((el) => {
      if (el.closest(".mg-bub, .pv-bub") || !el.getClientRects().length || getComputedStyle(el).visibility !== "visible") return;
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
      if (y < v.top || y > v.bottom || x < v.left || x > v.right || y > innerHeight || x > innerWidth) return;
      const hit = document.elementFromPoint(x, y);
      if (hit && hit.closest(".mg-bub")) out.push((el.getAttribute("data-act") || el.tagName) + ":" + (el.getAttribute("data-rp") || el.getAttribute("data-f") || ""));
    });
    return out;
  };
  /* the points of a box (its centre and four corners, 4px in) that land in a findings bubble */
  window.__overBox = function (win, sel) {
    const el = document.querySelector(win + " " + sel);
    if (!el) return ["no box"];
    const r = el.getBoundingClientRect(), pts = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 4, r.top + 4], [r.right - 4, r.top + 4], [r.left + 4, r.bottom - 4], [r.right - 4, r.bottom - 4]];
    return pts.filter(([x, y]) => { const h = document.elementFromPoint(x, y); return !!h && !!h.closest(".mg-bub"); }).map((p) => p.map(Math.round).join(","));
  };
  window.__frames = (n) => new Promise((ok) => { let k = n || 2; const f = () => (--k <= 0 ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); });
})();`;

/* What the measure says of a shown bubble: outside its opener on its side, wholly in the view, its tip over the opener. */
function placed(m) {
  if (!m || !m.bub || !m.shown || !m.b || !m.op || !m.view) return { ok: false, why: "not shown", m };
  const b = m.b, o = m.op, v = m.view, t = m.t;
  const outside = m.side === "below" ? b.top >= o.bottom - 0.5 : m.side === "above" ? b.bottom <= o.top + 0.5 : false;
  const inView = b.top >= v.top - 0.5 && b.bottom <= v.bottom + 0.5 && b.left >= v.left - 0.5 && b.right <= v.right + 0.5;
  const x = t ? t.left + t.width / 2 : -1, tipAt = !!t && x >= o.left - 1 && x <= o.right + 1;
  const r = (n) => Math.round(n * 10) / 10;
  return { ok: outside && inView && tipAt, outside, inView, tipAt, side: m.side, b: [r(b.left), r(b.top), r(b.right), r(b.bottom)],
    op: [r(o.left), r(o.top), r(o.right), r(o.bottom)], v: [r(v.left), r(v.top), r(v.right), r(v.bottom)] };
}
const same = (a, b) => !!a && !!b && a.length === b.length && a.every((x, i) => x != null && b[i] != null && Math.abs(x - b[i]) < 0.5);

/* ---- a page: the catalog open on Cards ------------------------------------------------------------------------------------------- */
async function boot(browser, w, h) {
  const page = await browser.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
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
  await page.evaluateOnNewDocument(MEASURE);
  await page.goto(URL_PAGE, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 2, { timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil") && !document.body.classList.contains("e-launch")
    && !document.body.classList.contains("e-launch-out"), { timeout: 20000 }).catch(() => {});
  await sleep(300);
  page.__errs = errs;
  return page;
}
const frames = (page, n) => page.evaluate((k) => window.__frames(k), n || 3);
const pv = (page, win) => page.evaluate((x) => window.__pv(x), win);
/** A card's editor opened from its row: a double click, since one press only chooses the row (moved: was one press). */
async function pick(page, id) {
  await page.click('#main tr.pick[data-id="' + id + '"] td.t-title', { count: 2 });
  /* the window stands once it is drawn and placed, which can take a few frames past the press */
  await page.waitForFunction((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]'); return !!w && w.getClientRects().length > 0; }, { timeout: 8000 }, id).catch(() => {});
  await sleep(250); await frames(page);
}
const winOf = (page, id) => page.evaluate((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]'); return w ? "#" + w.id : ""; }, id);
/** A real press, pointer down and up, on the first match the page shows, near its top left corner so a bubble beside it is not hit. */
async function press(page, sel) {
  const at = await page.evaluate((q) => {
    const e = Array.from(document.querySelectorAll(q)).find((x) => x.getClientRects().length && getComputedStyle(x).visibility === "visible");
    if (!e) return null;
    e.scrollIntoView({ block: "nearest" });
    const r = e.getBoundingClientRect();
    return { x: r.left + Math.min(10, r.width / 2), y: r.top + Math.min(8, r.height / 2) };
  }, sel);
  if (!at) throw new Error("nothing shown for " + sel);
  await page.mouse.click(at.x, at.y);
  await sleep(120); await frames(page, 3);
}
async function shot(page, name) {
  if (!SHOTS || plant) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, name + "-" + THEME + ".png") });
}

/* ---- the desk's own Advanced for the same card, on the pinned engine's built stylesheet ------------------------------------------- */
function deskCss() {
  const html = fs.readFileSync(DESK, "utf8"), out = [];
  html.replace(/<style[^>]*>([\s\S]*?)<\/style>/g, (m, css) => { out.push(css); return m; });
  return out.join("\n");
}
/* The markup the pinned card editor builds for Advanced (src/modules/card-editor.js, its "adv" fold) on a plain card that sets nothing:
   alternatives, steps and the pin down the left, the two intent ticks and the own form of the name down the right. */
const DESK_ADV = '<details class="mf mf-fold" data-fold="adv" open><summary><span class="acc-tw" aria-hidden="true"></span><span class="mf-lab">Advanced</span>'
  + '<span class="mf-sum">nothing set</span></summary><div class="mf-cols" style="grid-template-rows:repeat(4,auto)">'
  + '<label><input type="checkbox"> Alternatives, split by blank lines</label><label><input type="checkbox" disabled> Steps, in order (STEP badges)</label>'
  + '<div class="mf-pin off"><label><input type="checkbox"> Always one language</label><div class="seg mf-pin-seg" data-n="2"><button type="button" class="on">EN</button><button type="button">PL</button></div></div>'
  + '<label><input type="checkbox"> Wears <span class="cbadge hit">Linked</span> under every intent</label>'
  + '<label><input type="checkbox"> First among the cards marked <span class="cbadge hit">Linked</span></label>'
  + '<div class="mf-own"><label><input type="checkbox" class="mf-switch" role="switch"> Own form of the customer\'s name</label>'
  + '<div class="mf-own-off">The customer\'s name follows the catalog\'s form of address.</div></div><div class="mf-own-body"><label><input type="checkbox"> First name only</label><label><input type="checkbox"> Decline the first name</label></div></div></details>';

/* Each scene that types says words no run before it said, as the catalog keeps what an earlier run typed; spelt in letters, as a
   number in one language only is a finding whose bubble would stand over the opener. */
let RUNS = 0;
const runWord = (n) => "abcdefghij".charAt(Math.floor(n / 10) % 10) + "abcdefghij".charAt(n % 10);
/* ---- the scenarios ---------------------------------------------------------------------------------------------------------------- */
const SCENES = {
  async plain(browser, out) {
    const page = await boot(browser, 1440, 900);
    try {
      await pick(page, c1);
      const win = await winOf(page, c1);
      const shut = await pv(page, win);
      await press(page, win + ' [data-act="pv-open"]');
      const open = await pv(page, win), p = placed(open);
      await shot(page, "cwf1-preview");
      out.cwf1 = { ok: p.ok && !shut.bub && same(shut.below, open.below), p, below: { shut: shut.below, open: open.below } };
      /* cwf2: typed into its reply */
      const words = " Typed at run " + runWord(++RUNS) + ".";
      await page.evaluate((w, x) => {
        const ta = document.querySelector(w + ' textarea[data-f="body"]');
        ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
        document.execCommand("insertText", false, x);
      }, win, words);
      await sleep(200); await frames(page, 3);
      const typed = await pv(page, win);
      out.cwf2 = { ok: !!typed.bub && !!typed.shown && typed.says.some((s) => s.endsWith(words)), says: typed.says };
      /* cwf3: a press elsewhere, Escape, a second press */
      await press(page, win + ' textarea[data-f="note"]');
      const away = await pv(page, win);
      await press(page, win + ' [data-act="pv-open"]');
      const again = await pv(page, win);
      await page.keyboard.press("Escape");
      await sleep(120); await frames(page, 3);
      const esc = await pv(page, win), stands = !!(await winOf(page, c1));
      await press(page, win + ' [data-act="pv-open"]');
      const third = await pv(page, win);
      await press(page, win + ' [data-act="pv-open"]');
      const second = await pv(page, win);
      out.cwf3 = { ok: !away.bub && again.bub && !esc.bub && esc.focus === "pv-open" && stands && third.bub && !second.bub,
        away: away.bub, reopened: again.bub, esc: { bub: esc.bub, focus: esc.focus, window: stands }, second: second.bub };
    } finally { await page.close(); }
  },
  async alts(browser, out) {
    const page = await boot(browser, 1440, 620);
    try {
      await pick(page, cA);
      const win = await winOf(page, cA);
      const openers = await page.evaluate((w) => document.querySelectorAll(w + ' [data-act="pv-open"]').length, win);
      const scroll = () => page.evaluate((w) => document.querySelector(w + " .body").scrollTop, win);
      await page.evaluate((w) => document.querySelectorAll(w + ' [data-act="pv-open"]')[2].scrollIntoView({ block: "center" }), win);
      await frames(page, 3);
      const was = await scroll();
      const at = await page.evaluate((w) => { const r = document.querySelectorAll(w + ' [data-act="pv-open"]')[2].getBoundingClientRect(); return { x: r.left + 10, y: r.top + 8 }; }, win);
      await page.mouse.click(at.x, at.y);
      await sleep(150); await frames(page, 3);
      const kept = Math.abs((await scroll()) - was) < 1;
      const m = await pv(page, win), p = placed(m);
      await shot(page, "cwf4-alternatives");
      /* Another customer repaints every card window: this one stands where it was scrolled, its bubble open and placed */
      const said = m.says ? m.says.join("|") : "";
      await press(page, win + ' .pv-bub [data-act="vr-test"]');
      const turned = await pv(page, win), p2 = placed(turned), kept2 = Math.abs((await scroll()) - was) < 1;
      out.cwf4 = { ok: openers === 4 && m.says && m.says.length === 4 && p.ok && !!m.list && m.list.scroll > m.list.client + 1 && m.list.more && m.list.third
          && m.list.top > 0 && kept && p2.ok && kept2 && turned.says && turned.says.length === 4,
        openers, replies: m.says ? m.says.length : 0, p, list: m.list, scrollKept: kept, turned: { p: p2, scrollKept: kept2, same: (turned.says || []).join("|") === said } };
      /* cwf8: the switch by the keyboard */
      await page.evaluate((w) => document.querySelector(w + ' .pv-bub [data-act="pv-lang"][data-v="pl"]').focus(), win);
      await page.keyboard.press("Space");
      await sleep(120); await frames(page, 3);
      const k8 = await pv(page, win);
      out.cwf8 = { ok: !!k8.bub && k8.lang === "pl" && k8.hand === "pv-lang:pl" && !!k8.list && k8.list.third && !!k8.says && /Odpowied/.test(k8.says[0] || ""),
        lang: k8.lang, hand: k8.hand, list: k8.list, first: (k8.says || [])[0] };
    } finally { await page.close(); }
  },
  /* cwf7: numbers that differ, a finding about the reply as a whole, taken in hand and then mended by typing. */
  async marks(browser, out) {
    /* the card as it was before any run typed it to agree */
    await S.saveCard(dir, cN, { body: { en: "Open at 8." } });
    const page = await boot(browser, 1440, 900);
    try {
      await pick(page, cN);
      const win = await winOf(page, cN);
      const look = () => page.evaluate((w) => {
        const lab = document.querySelector(w + ' [data-ck-lab="r"]'), bub = document.querySelector(w + " .mg-bub[data-ck]"), pill = lab && lab.querySelector(".ck-pill");
        return { waved: !!(lab && lab.querySelector(".mg-w")), bub: !!bub, shown: !!bub && getComputedStyle(bub).visibility === "visible" && bub.getClientRects().length > 0,
          pill: pill ? pill.textContent + "|" + pill.className : "", tip: pill ? pill.title : "", covered: window.__covered(w).length,
          said: bub ? bub.textContent.replace(/\s+/g, " ").trim().slice(0, 80) : "", same: document.querySelector(w + ' textarea[data-f="body"]') === window.__ta };
      }, win);
      const before = await look();
      /* the pointer on the pill opens the bubble */
      const pillAt = await page.evaluate((w) => { const r = document.querySelector(w + ' [data-ck-lab="r"] .ck-pill').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, win).catch(() => null);
      if (pillAt) { await page.mouse.move(pillAt.x, pillAt.y); await sleep(120); await frames(page, 3); }
      const peek = await look();
      await page.mouse.move(5, 895); await sleep(120); await frames(page, 3);
      await press(page, win + ' textarea[data-f="body"]');
      await page.evaluate((w) => { window.__ta = document.querySelector(w + ' textarea[data-f="body"]'); }, win);
      const held = await look();
      await press(page, win + ' textarea[data-f="note"]');
      const left = await look();
      await page.evaluate((w) => {
        const ta = document.querySelector(w + ' textarea[data-f="body"]');
        ta.focus(); ta.select();
        document.execCommand("insertText", false, "Open at 9.");
      }, win);
      /* moved: the checks read the saved reply, so the finding goes at the window's Save, not at the key; until then it stands and the
         disk holds the old number */
      await sleep(600);
      const typed = await look(), heldDisk = ((await S.openProject(dir)).draft.cards.find((c) => c.id === cN).body || {}).en;
      await press(page, win + ' [data-act="ce-save"]');
      await page.waitForFunction((w) => { const l = document.querySelector(w + ' [data-ck-lab="r"]'); return !!l && !l.querySelector(".mg-w"); }, { timeout: 6000 }, win).catch(() => {});
      const mended = await look();
      await shot(page, "cwf7-marks");
      out.cwf7 = { ok: typed.waved && heldDisk === "Open at 8." && before.waved && /^Warning\|.*ck-pill.*warn/.test(before.pill) && /^Warning: Numbers differ/.test(before.tip) && before.covered === 0
          && peek.covered === 0 && held.covered === 0 && left.covered === 0 && !mended.waved && !mended.bub && !mended.pill && mended.same,
        before, peek, held, left, typed, heldDisk, mended };
    } finally { await page.close(); }
  },
  /* cwf10: on each card with a finding, no control under a findings bubble untouched, and the box in hand never under its own. */
  async cover(browser, out) {
    await S.saveCard(dir, cN, { body: { en: "Open at 8." } });
    const seen = {};
    for (const [name, id, box] of [["plain", cN, 'textarea[data-f="body"]'], ["alternatives", cT, 'textarea[data-rp="1"]'], ["steps", cS, 'textarea[data-rp="1"]'],
      ["four", cA, 'textarea[data-rp="1"]']]) {
      const page = await boot(browser, 1440, 900);
      try {
        await pick(page, id);
        const win = await winOf(page, id);
        const pill = await page.evaluate((w) => !!document.querySelector(w + " .ck-pill"), win);
        const untouched = await page.evaluate((w) => window.__covered(w), win);
        await press(page, win + " " + box);
        const held = await page.evaluate((w, b) => ({ over: window.__overBox(w, b), covered: window.__covered(w) }), win, box);
        await press(page, win + ' textarea[data-f="note"]');
        const left = await page.evaluate((w) => window.__covered(w), win);
        seen[name] = { pill, untouched, held, left };
      } finally { await page.close(); }
    }
    const all = Object.values(seen);
    out.cwf10 = { ok: all.length === 4 && all.every((x) => x.pill && !x.untouched.length && !x.left.length && !x.held.covered.length && !x.held.over.length), seen };
    /* cwf11: the box in hand, a real press at the middle of Insert variable opens its menu, and one on Preview opens the preview */
    const page = await boot(browser, 1440, 900);
    try {
      await pick(page, cT);
      const win = await winOf(page, cT);
      const mid = async (sel) => {
        const at = await page.evaluate((q) => { const e = document.querySelector(q); if (!e) return null; e.scrollIntoView({ block: "nearest" }); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
        if (at) { await page.mouse.click(at.x, at.y); await sleep(150); await frames(page, 3); }
        return !!at;
      };
      await press(page, win + ' textarea[data-rp="1"]');
      await mid(win + ' [data-act="vr-insert"][data-vr-at="1"]');
      const menu = await page.evaluate((w) => { const m = document.querySelector(w + " .vr-insm"); return !!m && m.getClientRects().length > 0; }, win);
      await page.keyboard.press("Escape"); await sleep(120); await frames(page, 3);
      await press(page, win + ' textarea[data-rp="1"]');
      await mid(win + ' [data-act="pv-open"][data-pv-at="1"]');
      const preview = await page.evaluate((w) => !!document.querySelector(w + " .pv-bub"), win);
      out.cwf11 = { ok: menu && preview, menu, preview };
    } finally { await page.close(); }
  },
  /* cwf12 to cwf14: the pill as the opener of the findings' bubble. */
  async asked(browser, out) {
    const page = await boot(browser, 1440, 900);
    try {
      await pick(page, cT);
      const win = await winOf(page, cT);
      const pillSel = win + ' [data-ck-lab="r"] [data-ck-pill]';
      const look = () => page.evaluate((w, ps) => {
        const b = document.querySelector(w + " .mg-bub[data-ck-asked]"), pill = document.querySelector(ps), a = document.activeElement;
        return { open: !!b && b.classList.contains("mg-on") && getComputedStyle(b).visibility === "visible",
          says: b ? b.textContent.replace(/\s+/g, " ") : "", expanded: pill ? pill.getAttribute("aria-expanded") : "",
          hand: a && a.hasAttribute && a.hasAttribute("data-ck-pill") ? "pill" : a ? a.tagName : "", window: !!document.querySelector(w) && document.querySelector(w).getClientRects().length > 0 };
      }, win, pillSel);
      const midClick = async (sel) => {
        const at = await page.evaluate((q) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
        if (!at) throw new Error("nothing at " + sel);
        await page.mouse.click(at.x, at.y); await sleep(150); await frames(page, 3);
      };
      await midClick(pillSel);
      const opened = await look();
      /* where it hangs: under the pill, its tip at the pill, inside the window's view */
      const hang = await page.evaluate((w, ps) => {
        const b = document.querySelector(w + " .mg-bub[data-ck-asked]"), pill = document.querySelector(ps), body = document.querySelector(w + " .body");
        if (!b || !pill || !body) return null;
        const br = b.getBoundingClientRect(), pr = pill.getBoundingClientRect(), v = body.getBoundingClientRect(), tip = b.querySelector(":scope > .bub-tip");
        const tr = tip ? tip.getBoundingClientRect() : null, tx = tr ? tr.left + tr.width / 2 : -1;
        return { below: Math.round((br.top - pr.bottom) * 10) / 10, tipAt: tx >= pr.left - 1 && tx <= pr.right + 1, inView: br.top >= v.top - 0.5 && br.bottom <= v.bottom + 0.5
          && br.left >= v.left - 0.5 && br.right <= v.right + 0.5, tx: Math.round(tx), pill: [Math.round(pr.left), Math.round(pr.right), Math.round(pr.bottom)], top: Math.round(br.top) };
      }, win, pillSel);
      await page.keyboard.press("Escape"); await sleep(150); await frames(page, 3);
      const esc = await look();
      await midClick(pillSel);
      const again = await look();
      await press(page, win + ' textarea[data-f="note"]');
      const away = await look();
      await page.evaluate((ps) => document.querySelector(ps).focus(), pillSel);
      await page.keyboard.press("Enter"); await sleep(150); await frames(page, 3);
      const byKey = await look();
      await midClick(pillSel);
      const second = await look();
      out.cwf12 = { ok: opened.open && /OLDQ/.test(opened.says) && /OLDZ/.test(opened.says) && opened.expanded === "true" && byKey.open, opened, byKey: byKey.open };
      out.cwf13 = { ok: !esc.open && esc.window && esc.hand === "pill" && esc.expanded === "false" && again.open && !away.open && away.expanded === "false", esc, again: again.open, away: { open: away.open, expanded: away.expanded } };
      out.cwf14 = { ok: byKey.open && !second.open && second.expanded === "false", second };
      out.cwf15 = { ok: !!hang && hang.below >= 0 && hang.below <= 16 && hang.tipAt && hang.inView, hang };
    } finally { await page.close(); }
  },
  /* cwf9: findings in two replies, one bubble; then Escape in the reply the preview hangs from. */
  async two(browser, out) {
    const page = await boot(browser, 1440, 900);
    try {
      await pick(page, cT);
      const win = await winOf(page, cT);
      const at = () => page.evaluate((w) => {
        const bubs = Array.from(document.querySelectorAll(w + " .mg-bub[data-ck]"));
        return bubs.map((b) => { const f = b.parentNode.previousElementSibling, ta = f && f.querySelector ? f.querySelector("textarea[data-rp]") : null; return ta ? ta.getAttribute("data-rp") : "?"; }).join(",");
      }, win);
      const untouched = await at();
      await press(page, win + ' textarea[data-rp="2"]');
      const third = await at();
      await press(page, win + ' textarea[data-f="note"]');
      const left = await at();
      await press(page, win + ' [data-act="pv-open"][data-pv-at="2"]');
      await press(page, win + ' textarea[data-rp="2"]');
      const opened = await pv(page, win);
      await page.keyboard.press("Escape");
      await sleep(120); await frames(page, 3);
      const esc = await pv(page, win);
      out.cwf9 = { ok: untouched === "1" && third === "2" && left === "1" && !!opened.bub && !esc.bub && esc.hand === "TEXTAREA:2",
        untouched, third, left, preview: opened.bub, esc: { bub: esc.bub, hand: esc.hand } };
    } finally { await page.close(); }
  },
  /* cwf16: the token bubble never takes the margin from under the hand. */
  async tk(browser, out) {
    const page = await boot(browser, 1440, 900);
    try {
      await pick(page, cK);
      const win = await winOf(page, cK), box = win + ' .mg-field>textarea[data-l="en"]';
      /* the middle of the token's words in the box's mirror, which lays them out as the box does */
      const at = (raw) => page.evaluate((sel, raw) => {
        const ta = document.querySelector(sel), i = ta.value.indexOf(raw), m = ta.previousElementSibling;
        const w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
        let n, k = 0, a = null, b = null;
        while ((n = w.nextNode())) { const L = n.nodeValue.length; if (!a && i <= k + L) a = [n, i - k]; if (a && i + raw.length <= k + L) { b = [n, i + raw.length - k]; break; } k += L; }
        const r = document.createRange(); r.setStart(a[0], a[1]); r.setEnd(b[0], b[1]);
        const q = r.getClientRects()[0];
        return { x: q.left + q.width / 2, y: q.top + q.height / 2 };
      }, box, raw);
      const look = () => page.evaluate((sel) => {
        const ta = document.querySelector(sel), f = ta && ta.parentNode, mg = f && f.nextElementSibling && f.nextElementSibling.querySelector(":scope > .mg-bub");
        const a = document.activeElement;
        return { tk: !!document.querySelector("#tkBub"), marginShown: !!mg && getComputedStyle(mg).visibility === "visible",
          hand: a && a.getAttribute ? a.getAttribute("data-act") || a.tagName : "" };
      }, box);
      /* an edit in English leaves Polish with its previous text: the margin's note says so, with its buttons, after the pause */
      await page.mouse.move(5, 890); await sleep(300);
      await page.focus(box);
      await page.evaluate((sel) => { const t = document.querySelector(sel); t.setSelectionRange(t.value.length, t.value.length); }, box);
      await page.keyboard.type(" Soon."); await sleep(1600); await frames(page, 3);
      const btn = await page.evaluate((sel) => {
        const f = document.querySelector(sel).parentNode, b = f.nextElementSibling && f.nextElementSibling.querySelector(".mg-bub button");
        if (b) b.focus();
        return b ? b.getAttribute("data-act") : null;
      }, box);
      const g = await at("{GREET}");
      await page.mouse.move(g.x, g.y); await sleep(650); await frames(page, 3);
      const held = await look();
      await page.mouse.move(5, 890); await sleep(300);
      await page.focus(box);
      await page.mouse.move(g.x, g.y); await sleep(650); await frames(page, 3);
      const inBox = await look();
      out.cwf16 = { ok: !!btn && !held.tk && held.marginShown && held.hand === btn && inBox.tk, btn, held, inBox: inBox.tk, errs: page.__errs.slice(0, 2) };
    } finally { await page.close(); }
  },
  /* cwf17: the token's bubble kept within its box at either edge. */
  async tkedge(browser, out) {
    const page = await boot(browser, 1440, 900);
    try {
      await pick(page, cK);
      const win = await winOf(page, cK), box = win + ' .mg-field>textarea[data-l="en"]';
      await page.mouse.move(5, 890);
      await page.focus(box);
      /* the box's words set so that {AGENT} ends the first line: the most filler words that keep it there, each read once the mirror
         has drawn them; the box's right gutter, kept for its pill, set to nothing so the words run to its edge */
      const set = async (k, j) => {
        await page.evaluate((sel, k, j) => {
          const ta = document.querySelector(sel);
          [ta, ta.previousElementSibling].forEach((e) => { e.style.paddingRight = "0px"; });
          ta.value = "{GREET} " + "berth ".repeat(k) + "a ".repeat(j) + "{AGENT} more words follow here.";
          ta.dispatchEvent(new Event("input", { bubbles: true }));
        }, box, k, j);
        await frames(page, 2);
        return page.evaluate((sel) => {
          const ta = document.querySelector(sel), m = ta.previousElementSibling, i = ta.value.indexOf("{AGENT}"), w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT);
          let n, k = 0, a = null, b = null;
          while ((n = w.nextNode())) { const L = n.nodeValue.length; if (!a && i <= k + L) a = [n, i - k]; if (a && i + 7 <= k + L) { b = [n, i + 7 - k]; break; } k += L; }
          if (!a || !b) return null;
          const r = document.createRange(); r.setStart(a[0], a[1]); r.setEnd(b[0], b[1]);
          const q = r.getClientRects()[0];
          return q ? { top: q.top, right: q.right } : null;
        }, box);
      };
      const first = await set(0, 0), same = (r) => !!r && !!first && Math.abs(r.top - first.top) <= 2;
      let best = 0, fine = 0;
      for (let k = 1; k < 80; k++) { if (!same(await set(k, 0))) break; best = k; }
      for (let j = 1; j < 12; j++) { if (!same(await set(best, j))) break; fine = j; }
      const fit = { best, fine, end: Math.round(((await set(best, fine)) || {}).right || 0) };
      await sleep(200); await frames(page, 3);
      const one = async (raw) => {
        await page.evaluate((sel, raw) => { const t = document.querySelector(sel), p = t.value.indexOf(raw) + 2; t.focus(); t.setSelectionRange(p, p); }, box, raw);
        await page.keyboard.press("F1"); await sleep(150); await frames(page, 3);
        const m = await page.evaluate((sel, raw) => {
          const ta = document.querySelector(sel), b = document.querySelector("#tkBub"), tip = b && b.querySelector(":scope > .bub-tip");
          if (!b || !tip) return null;
          const i = ta.value.indexOf(raw), mr = ta.previousElementSibling, w = document.createTreeWalker(mr, NodeFilter.SHOW_TEXT);
          let n, k = 0, a = null, e = null;
          while ((n = w.nextNode())) { const L = n.nodeValue.length; if (!a && i <= k + L) a = [n, i - k]; if (a && i + raw.length <= k + L) { e = [n, i + raw.length - k]; break; } k += L; }
          const rg = document.createRange(); rg.setStart(a[0], a[1]); rg.setEnd(e[0], e[1]);
          const c = rg.getClientRects()[0], br = b.getBoundingClientRect(), xr = ta.getBoundingClientRect(), tr = tip.getBoundingClientRect();
          const R = (x) => Math.round(x * 10) / 10;
          return { bub: [R(br.left), R(br.right)], box: [R(xr.left), R(xr.right)], tip: R(tr.left + tr.width / 2), chip: R(c.left + c.width / 2),
            shown: getComputedStyle(b).visibility === "visible" && b.classList.contains("mg-on") };
        }, box, raw);
        await page.keyboard.press("Escape"); await sleep(100);
        return m;
      };
      const left = await one("{GREET}"), right = await one("{AGENT}");
      const inside = (m) => !!m && m.shown && m.bub[0] >= m.box[0] - 0.5 && m.bub[1] <= m.box[1] + 0.5 && Math.abs(m.tip - m.chip) <= 2;
      out.cwf17 = { ok: fit.best > 0 && inside(left) && inside(right), fit, left, right };
    } finally { await page.close(); }
  },
  async adv(browser, out) {
    const page = await boot(browser, 1440, 900);
    try {
      await pick(page, c1);
      const win = await winOf(page, c1);
      await press(page, win + ' [data-act="ce-fold"][data-v="content"]');
      await press(page, win + ' [data-act="ce-fold"][data-v="adv"]');
      const st = await page.evaluate((w) => {
        const f = document.querySelector(w + ' .ce-fold[data-fold="adv"]'), b = f && f.querySelector(".ce-fold-b");
        return f && b ? { fold: f.getBoundingClientRect().height, body: b.getBoundingClientRect().height, width: b.getBoundingClientRect().width } : null;
      }, win);
      await shot(page, "cwf5-advanced");
      let desk = null;
      if (st) {
        const dp = await browser.newPage();
        try {
          await dp.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
          await dp.setContent("<!doctype html><html data-theme=\"light\"><head><style>" + deskCss() + "</style></head><body><div id=\"w\" style=\"width:"
            + st.width + "px;padding:20px\">" + DESK_ADV + "</div></body></html>", { waitUntil: "load" });
          desk = await dp.evaluate(() => {
            const f = document.querySelector("details.mf-fold"), s = f.querySelector("summary");
            return { fold: f.getBoundingClientRect().height, body: f.getBoundingClientRect().height - s.getBoundingClientRect().height };
          });
        } finally { await dp.close(); }
      }
      const r = (n) => Math.round(n * 10) / 10;
      out.cwf5 = { ok: !!st && !!desk && st.body <= desk.body + 0.5,
        studio: st && { fold: r(st.fold), body: r(st.body), width: r(st.width) }, desk: desk && { fold: r(desk.fold), body: r(desk.body) } };
    } finally { await page.close(); }
  },
};
const LEGS = {
  cwf1: ["plain", "the opener pressed shows the bubble outside the opener on its side, wholly in the body's view, its tip at the opener, and the Note and the next fold's head keep their places to the pixel"],
  cwf2: ["plain", "typed into, the reply keeps its bubble shown, and the bubble says the words just typed"],
  cwf3: ["plain", "a press on the Note puts the bubble away; Escape puts it away, the hand back on the opener and the window standing; a second press of the opener puts it away"],
  cwf4: ["alts", "a card of four alternatives in a short page: every reply's row has an opener, the third's bubble shows all four replies in the body's view, its list scrolls inside it standing at the third reply, and the window keeps its scroll, through Another customer too"],
  cwf8: ["alts", "the bubble's language switch by the keyboard: Space on PL turns it Polish, the hand stays on PL and the list stands at the third reply"],
  cwf7: ["marks", "a reply whose numbers differ from the other language's has its label waved and a Warning pill whose tooltip says the finding; untouched, with the pointer on the pill, in hand and left, no control under its bubble; typed to agree, the wave, bubble and pill go in place, the box not drawn again"],
  cwf10: ["cover", "on a plain card whose numbers differ, alternatives, steps and four alternatives: each a pill, and no control's centre under a findings bubble untouched, in hand (the box itself included) or after the hand leaves"],
  cwf11: ["cover", "the box in hand holding a finding, a real press at the middle of Insert variable opens its menu, and one on Preview opens the preview"],
  cwf12: ["asked", "the Reply's pill pressed opens the findings' bubble listing both replies' findings, the pill expanded, and Enter on the pill opens it too"],
  cwf15: ["asked", "the opened bubble hangs from the pill pressed: its top a few px under the pill, its tip over the pill, inside the window's view"],
  cwf13: ["asked", "Escape puts the opened bubble away, the window standing and the hand on the pill; a press elsewhere puts it away"],
  cwf14: ["asked", "a second press of the pill puts the opened bubble away"],
  cwf9: ["two", "findings in the second and third replies: one bubble, under the second untouched, the third in hand, the second once the hand leaves; Escape in the reply the preview hangs from leaves the caret there"],
  cwf16: ["tk", "the hand on a button of the box's margin, a rest on a token opens no token bubble, the margin shown and the hand on its button; with the hand in the box the same rest opens it"],
  cwf17: ["tkedge", "a token's bubble opened on a token at the box's left edge and on one ending a line at its right edge stands within the box side to side, its tip over the token's middle"],
  cwf5: ["adv", "Advanced open on a plain card is no taller than the desk's own Advanced for the same card at the same width"],
};

async function run(browser, legs) {
  const out = {}, scenes = [...new Set(legs.map((l) => LEGS[l][0]))];
  for (const s of scenes) {
    try { await SCENES[s](browser, out); } catch (e) { legs.filter((l) => LEGS[l][0] === s).forEach((l) => { out[l] = { ok: false, crashed: String((e && e.message) || e).split("\n")[0] }; }); }
  }
  return out;
}

const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
try {
  const legs = Object.keys(LEGS).filter(want);
  const out = await run(browser, legs);
  legs.forEach((l) => { const r = out[l] || { ok: false, why: "not measured" }; check(l, !!r.ok, LEGS[l][1], r); });
  if (SHOTS && !ONLY) { THEME = "dark"; await run(browser, legs); THEME = "light"; }
  if (!ONLY) {
    if (PLANTS_OFF) PLANTS.forEach((p) => skip("plant " + p.mark + " (" + p.leg + ", ETIUDA_PLANTS=off)"));
    else {
      for (const p of PLANTS) {
        plant = Object.assign({ hit: false }, p);
        const r = (await run(browser, [p.leg]))[p.leg] || {};
        check("plant", plant.hit && !r.ok, "plant " + p.mark + " (" + p.rel + ") turns " + p.leg + " red", { hit: plant.hit, ok: r.ok });
        plant = null;
      }
    }
  }
} catch (e) {
  check("run", false, "crashed: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | "));
} finally {
  await browser.close().catch(() => {});
  server.close();
}
check("cwf6", checks + skipped + 1 === EXPECTED + 1, "every leg ran: " + (checks + skipped) + " of " + EXPECTED);
if (!process.argv.includes("--keep")) dropScratch(SCRATCH, "card-window-float");
process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + " expected=" + (EXPECTED + 1) + "\n");
process.exitCode = fails ? 1 : 0;
