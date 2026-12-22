/* A WINDOW'S BUBBLES FLOAT OVER IT, AS THE DESK'S MARGIN DOES: node tests/bubbles-float.mjs
 *
 * gate-kind: node
 *
 * The owner's rule: Studio's warning bubbles float like the desk's, or the design language breaks. A bubble is drawn over what is
 * already there and displaces nothing. Three bubbles stood in the flow and pushed the window's content down: the margin's (a likely
 * commitment, and a field hint the pause finds in a reply), the tag window's empty required field, and the new card's empty title.
 *
 * Headless Chrome on ui/index.html, served over a local port so the page imports the pinned engine's bubble.js as the packaged program
 * does, its bridge answered by the real module over a scratch catalog (src/studio.mjs), every word invented. The real layout of real
 * card, intent and new card windows. Reduced motion, so a bubble stands where it lands.
 *
 *   bf1  the margin's commitment bubble: shown, clear of the reply box, outside it on a side, wholly in the body's view, its tip at the
 *        phrase; the Note below keeps its place to the pixel with the bubble and without it
 *   bf2  a field hint the pause finds in a reply: the same, its tip at the name typed; the Note keeps its place through the pause
 *   bf3  the tag window's empty required field, refused at Create: the same against the field, its tip at the field; the next field keeps
 *        its place through the refusal
 *   bf4  the new card's empty title, refused at Create: the same; the Category below keeps its place through the refusal
 *   bf5  the side that fits: the window's body scrolled from top to bottom, wherever the bubble shows it takes the first of below and
 *        above the view holds, outside the box and in the view; both sides are met; and it follows the scroll
 *   bf6  where no side fits (a short window scrolled in steps, its phrase in view and no room above or below) the bubble is hidden, and
 *        at no step is it over the words; the window made tall again shows it
 *   bf7  the box scrolled out of the body's view hides it, and scrolled back shows it again
 *   bf8  hidden while its window is behind another in the stack, gone with the window minimised, and hidden in the showcase; shown again
 *        with its window in front
 *   bf9  it follows the box made taller and the window moved by a wider page: standing above the box, it stays above, clear of it, the
 *        same gap from it
 *   bf10 the answer and F8 as they were: Not a commitment leaves the quiet line in the slot, and F8 brings the next card's bubble, placed
 *   bf11 every leg ran
 *   bf12 a press outside a confirmation hung from a control (Reset Studio?, Leave the team?) leaves what its Cancel leaves: the same page,
 *        the same asks of the shell, the bubble gone
 *   bf13 a press inside it keeps it and changes nothing
 *   bf14 a change of view puts it away; Reset Studio? holding typed text stays through a press elsewhere
 *   bf15 the press that closes it does nothing else: a press on the theme button outside closes the bubble, and the theme is unchanged
 *        and not sent to the shell
 *   bf16 while its own Confirm's act is in flight (Leave the team, awaiting the shell) a press elsewhere leaves it standing
 *   WHAT IS CHECKED: a bubble with a Cancel of the cover's own (cover-close). The undo-restore question is no bubble: it is asked under
 *   its row in the publish window's list. What was typed is read from inputs and textareas; a choice in a select or a radio is not text and is not held.
 *   The account's panel, the proxy's question and the administration's bubble are not here: the first two close by the handlers that were
 *   there (a press elsewhere shuts the panel; the proxy's question is answered, never put away) and the last on its own mousedown hook.
 *
 * PROVED BY MAKING IT FAIL: each plant swaps the line carrying its plant mark in the served page, for one fresh page, and names the leg it
 * reddens. ETIUDA_PLANTS=off skips them and counts each. BUBBLES_FLOAT_ONLY=<leg> runs one leg's scenario and no plant.
 * BUBBLES_FLOAT_UI=<folder> serves the page's ui/ files from that folder where it holds them, which is how each leg was shown red on the
 * tree before the bubbles floated. BUBBLES_FLOAT_SHOTS=<folder> writes a shot of each bubble placed there.
 *
 * WHAT IT CANNOT SEE: how the bubble looks over the fields, which is the window legs' and the owner's eye. Node only, no Electron window.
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
const SCRATCH = path.join(ROOT, "scratch", "bubbles-float");
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const ONLY = process.env.BUBBLES_FLOAT_ONLY || "";
const SHOTS = process.env.BUBBLES_FLOAT_SHOTS ? path.resolve(process.env.BUBBLES_FLOAT_SHOTS) : "";
const UI_FROM = process.env.BUBBLES_FLOAT_UI ? path.resolve(process.env.BUBBLES_FLOAT_UI) : "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }
if (!fs.existsSync(path.join(ROOT, "engine", "pinned", "src", "modules", "bubble.js"))) {
  process.stderr.write("engine/pinned is missing: run tools/engine-fetch.mjs first\n"); process.exit(78);
}

/* Each plant: the line carrying its mark, in the file named, swapped whole for `line`; the leg it reddens. */
const PLANTS = [
  { mark: "mg-float", leg: "bf1", rel: "ui/index.html", line: ".kv .mg-bub{position:relative;margin:10px 0 2px;max-width:100%;overflow:visible}" },
  { mark: "ec-bubble", leg: "bf3", rel: "ui/index.html", line: ".tw-f .mg-bub{position:relative;margin:10px 0 2px;padding:10px 13px;max-width:100%}" },
  { mark: "mg-fit", leg: "bf5", rel: "ui/app.js", line: "      void 0;" },
  { mark: "mg-hide", leg: "bf6", rel: "ui/index.html", line: ".mg-none{}" },
  { mark: "mg-off-away", leg: "bf7", rel: "ui/app.js", line: "    void 0;" },
  { mark: "mg-off-show", leg: "bf8", rel: "ui/app.js", line: "    if (!win || !body || !cb || !body.contains(cb)) return off();" },
  { mark: "mg-wire", leg: "bf9", rel: "ui/app.js", line: "    void seen;" },
  { mark: "cover-away", leg: "bf12", rel: "ui/app.js", line: "    void 0;" },
  { mark: "cover-only", leg: "bf15", rel: "ui/app.js", line: "    void 0;" },
  { mark: "cover-flight", leg: "bf16", rel: "ui/app.js", line: "      void 0;" },
];
const EXPECTED = ONLY ? 1 : 15 + PLANTS.length;

let checks = 0, fails = 0, skipped = 0;
const want = (id) => !ONLY || ONLY === id;
function check(id, ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (ok || detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n");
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

/* ---- the catalog: two languages, three cards, two of them reading like a commitment --------------------------------------------- */
clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const made = await S.newProject(root, "Harbour", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
const dir = made.dir;
const shelf = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
const c1 = (await S.addCard(dir, shelf, "Berths", "Berths are given at the quay and we refund the fee.")).card.id;
const c2 = (await S.addCard(dir, shelf, "Tides", "The tide turns twice a day.")).card.id;
const c3 = (await S.addCard(dir, shelf, "Ropes", "Ropes are lent at the office and we replace a lost one.")).card.id;
/* One card writes {ACTION}, so the intent window offers its Comment action field (bf3 measures the field after the clause). */
await S.addCard(dir, shelf, "Slips", "Slips are booked at the office. Noted: {ACTION}");
const likely = {
  [c1]: { lang: "en", phrase: "we refund the fee", kind: "later", rule: "later" },
  [c3]: { lang: "en", phrase: "we replace a lost one", kind: "later", rule: "later" },
};
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
/* Set for the one scene that needs an account button: the host then offers Google and the licence is held by a sign-in. */
let signedOn = false;
/* While set, the Confirm of Leave the team waits for it: a confirmed act in flight. */
let holdLeave = null;
const handlers = {
  prefs: async () => ({ theme: "light", lang: "en", tourSeen: true }),
  projects: async () => ({ root, made: true, projects: [{ dir, name: "Harbour" }] }),
  open: async (d) => {
    const o = await wire(S.openProject(d));
    const lint = Object.assign({ errors: 0, warnings: 0 }, o.lint || {});
    lint.rows = (lint.rows || []).concat(Object.keys(likely).map((card) => ({ severity: "suggestion", kind: "commitment", card, rule: "later", lang: "en" })));
    return Object.assign({}, o, { lint, awaiting: o.awaiting || [], likely });
  },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: "light", lang: "en", signIn: signedOn ? ["google"] : [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [{ dir, name: "Harbour" }], on: dir } }),
  licence: async () => ({ ok: true, error: null, licence: { status: "active" }, by: "signin", provider: "google", signIn: ["google"], email: "alex@example.invalid", name: "Alex" }),
  followState: async () => ({ follow: { state: "following", channel: "relay", leadName: "Ada", catalogs: [] } }),
  followLeave: async () => (holdLeave ? await holdLeave.promise : 0, { error: "no" }),
  teams: async () => ({ ok: true, teams: [] }),
  proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}),
  tour: async () => ({ offered: true, taken: true }), seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}),
  addTag: (...a) => wire(S.addTag(...a)), saveTag: (...a) => wire(S.saveTag(...a)), addCard: (...a) => wire(S.addCard(...a)),
  saveCard: (...a) => wire(S.saveCard(...a)), cardHistory: (d, i) => wire(S.cardHistory(d, i)),
};

/* ---- in the page: what a bubble shows, measured against its field, the body's view and the element after it ----------------------- */
const MEASURE = String.raw`(() => {
  const R = (r) => r ? { top: r.top, left: r.left, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : null;
  window.__bf = function (q) {
    const win = document.querySelector(q.win);
    const bub = win && win.querySelector(q.bub || ".mg-bub");
    const field = win && win.querySelector(q.field), next = q.next && win ? win.querySelector(q.next) : null;
    const body = win && (win.querySelector(".edp-page:not([hidden])") || win.querySelector(".body"));
    const out = { win: !!win, bub: !!bub, field: !!field, nextTop: next ? next.getBoundingClientRect().top : null };
    if (body) {
      const br = body.getBoundingClientRect();
      out.view = { top: Math.max(0, br.top + body.clientTop), left: Math.max(0, br.left + body.clientLeft),
        bottom: Math.min(innerHeight, br.top + body.clientTop + body.clientHeight), right: Math.min(innerWidth, br.left + body.clientLeft + body.clientWidth) };
      out.scroll = body.scrollTop; out.scrollMax = body.scrollHeight - body.clientHeight;
    }
    if (field) out.f = R(field.getBoundingClientRect());
    if (q.word && win) {
      const ws = Array.from(win.querySelectorAll(q.word)).filter((w) => w.getClientRects().length);
      if (ws.length) out.word = { left: Math.min(...ws.map((w) => w.getClientRects()[0].left)), right: Math.max(...ws.map((w) => w.getClientRects()[0].right)),
        top: Math.min(...ws.map((w) => w.getClientRects()[0].top)), bottom: Math.max(...ws.map((w) => w.getClientRects()[0].bottom)) };
    }
    if (!bub) return out;
    out.shown = getComputedStyle(bub).visibility === "visible" && bub.getClientRects().length > 0;
    out.side = bub.getAttribute("data-side");
    out.b = R(bub.getBoundingClientRect());
    const tip = bub.querySelector(":scope > .bub-tip");
    out.t = tip && tip.getClientRects().length ? R(tip.getBoundingClientRect()) : null;
    if (q.next && next) {
      const was = bub.style.display;
      bub.style.display = "none";
      out.nextTopWithout = next.getBoundingClientRect().top;
      bub.style.display = was;
    }
    return out;
  };
  window.__frames = (n) => new Promise((ok) => { let k = n || 2; const f = () => (--k <= 0 ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); });
})();`;

/* What the measure says of a shown bubble: clear of its field, outside it on its side, wholly in the view, its tip at `aim`. */
function placed(m, aim) {
  if (!m || !m.bub || !m.shown || !m.b || !m.f || !m.view) return { ok: false, why: "not shown", m };
  const b = m.b, f = m.f, v = m.view, t = m.t;
  const clear = b.bottom <= f.top + 0.5 || b.top >= f.bottom - 0.5 || b.right <= f.left + 0.5 || b.left >= f.right - 0.5;
  const outside = m.side === "below" ? b.top >= f.bottom - 0.5 : m.side === "above" ? b.bottom <= f.top + 0.5
    : m.side === "right" ? b.left >= f.right - 0.5 : m.side === "left" ? b.right <= f.left + 0.5 : false;
  const inView = b.top >= v.top - 0.5 && b.bottom <= v.bottom + 0.5 && b.left >= v.left - 0.5 && b.right <= v.right + 0.5;
  let tipAt = false;
  if (t && aim) {
    if (m.side === "below" || m.side === "above") {
      const x = t.left + t.width / 2, perp = m.side === "below" ? t.top - f.bottom : f.top - t.bottom;
      tipAt = x >= aim.left - 1 && x <= aim.right + 1 && perp >= -2 && perp <= 12;
    } else {
      const y = t.top + t.height / 2, perp = m.side === "right" ? t.left - f.right : f.left - t.right;
      tipAt = y >= aim.top - 1 && y <= aim.bottom + 1 && perp >= -2 && perp <= 12;
    }
  }
  const r = (x) => Math.round(x * 10) / 10;
  return { ok: clear && outside && inView && tipAt, clear, outside, inView, tipAt, side: m.side,
    b: [r(b.left), r(b.top), r(b.right), r(b.bottom)], f: [r(f.left), r(f.top), r(f.right), r(f.bottom)], v: [r(v.left), r(v.top), r(v.right), r(v.bottom)],
    tip: t ? [r(t.left + t.width / 2), r(t.top + t.height / 2)] : null, aim: aim ? [r(aim.left), r(aim.right)] : null };
}
const still = (m) => m && m.nextTop != null && m.nextTopWithout != null && Math.abs(m.nextTop - m.nextTopWithout) < 0.5;

/* ---- a page: the catalog open on Cards ------------------------------------------------------------------------------------------- */
async function boot(browser, w, h) {
  const page = await browser.newPage();
  const errs = [], calls = [];
  page.__calls = calls;
  page.on("pageerror", (e) => errs.push(e.message));
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await page.exposeFunction("__studio", async (k, args) => {
    calls.push(k);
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
  await page.waitForFunction(() => document.querySelectorAll("#main tr.pick").length >= 3, { timeout: 20000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil") && !document.body.classList.contains("e-launch")
    && !document.body.classList.contains("e-launch-out"), { timeout: 20000 }).catch(() => {});
  await sleep(300);
  page.__errs = errs;
  return page;
}
const shot = (page, name) => (SHOTS && !plant ? page.screenshot({ path: path.join(SHOTS, name + ".png") }) : null);
const frames = (page, n) => page.evaluate((k) => window.__frames(k), n || 3);
const measure = (page, q) => page.evaluate((x) => window.__bf(x), q);
/** A card's editor opened from its row: a double click, since one press only chooses the row (moved: was one press). */
async function pick(page, id) {
  await page.click('#main tr.pick[data-id="' + id + '"] td.t-title', { count: 2 });
  await sleep(250); await frames(page);
}
/** The key of the window showing card `id`. */
const winOf = (page, id) => page.evaluate((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]'); return w ? "#" + w.id : ""; }, id);
const MARGIN = (win) => ({ win, bub: ".mg-slot .mg-bub", field: '.mg-field>textarea[data-f="body"]', word: ".mg-mirror .mg-w", next: 'textarea[data-f="note"]' });
async function scrollTo(page, win, y) {
  await page.evaluate((w, t) => { const b = document.querySelector(w + " .edp-page:not([hidden])") || document.querySelector(w + " .body"); b.scrollTop = t; }, win, y);
  await frames(page, 3);
}

/* ---- the scenarios, each on its own page, each answering its legs; a plant runs the one scenario its leg is in ------------------------ */
const SCENES = {
  /* bf1: one card window alone, its commitment bubble. */
  async margin(browser, out) {
    const page = await boot(browser, 1280, 860);
    try {
      await pick(page, c1);
      const win = await winOf(page, c1);
      const m = await measure(page, MARGIN(win));
      const p = placed(m, m.word);
      await shot(page, "bf1-commitment");
      out.bf1 = { ok: p.ok && still(m), p, nextTop: m.nextTop, nextTopWithout: m.nextTopWithout };
    } finally { await page.close(); }
  },
  /* bf9: a short window, the bubble above the box, then the box made taller and the page made wider. */
  async grow(browser, out) {
    const page = await boot(browser, 1280, 540);
    try {
      await pick(page, c1);
      const win = await winOf(page, c1);
      const gap = (x) => (x && x.b && x.f ? Math.round((x.side === "above" ? x.f.top - x.b.bottom : x.b.top - x.f.bottom) * 10) / 10 : null);
      const m = await measure(page, MARGIN(win));
      await page.evaluate((w) => { const ta = document.querySelector(w + ' .mg-field>textarea[data-f="body"]'); ta.style.height = (ta.offsetHeight + 60) + "px"; }, win);
      await frames(page, 4);
      const m2 = await measure(page, MARGIN(win));
      await page.setViewport({ width: 1600, height: 540, deviceScaleFactor: 1 });
      await sleep(200); await frames(page, 4);
      const m3 = await measure(page, MARGIN(win));
      const p = placed(m, m.word), p2 = placed(m2, m2.word), p3 = placed(m3, m3.word);
      await shot(page, "bf9-above");
      out.bf9 = { ok: p.ok && p2.ok && p3.ok && m.side === "above" && m2.side === "above" && m3.side === "above" && m2.f.bottom - m.f.bottom > 50
          && Math.abs(m3.f.left - m.f.left) > 50 && gap(m2) === gap(m) && gap(m3) === gap(m),
        first: { side: m.side, gap: gap(m) }, taller: { p: p2, gap: gap(m2), grew: m2.f && m.f ? m2.f.bottom - m.f.bottom : null },
        wider: { p: p3, gap: gap(m3), moved: m3.f && m.f ? m3.f.left - m.f.left : null } };
    } finally { await page.close(); }
  },
  /* bf2: a name typed in a reply, the pause's bubble. */
  async hint(browser, out) {
    const page = await boot(browser, 1280, 860);
    try {
      await pick(page, c2);
      const win = await winOf(page, c2);
      await page.evaluate((w) => {
        const ta = document.querySelector(w + ' .mg-field>textarea[data-f="body"]');
        ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
        document.execCommand("insertText", false, " Ask for Dear {NAEM} at the desk.");
      }, win);
      await sleep(150); await frames(page);
      const before = await measure(page, MARGIN(win));
      await sleep(1500); await frames(page);
      const q = Object.assign(MARGIN(win), { word: ".mg-mirror .mg-w[data-mg-cur], .mg-mirror .mg-w" });
      const m = await measure(page, q);
      const p = placed(m, m.word);
      await shot(page, "bf2-hint");
      out.bf2 = { ok: p.ok && still(m) && !(before.bub && before.shown) && Math.abs(m.nextTop - before.nextTop) < 0.5, p,
        before: { bub: before.bub, nextTop: before.nextTop }, nextTop: m.nextTop, nextTopWithout: m.nextTopWithout };
    } finally { await page.close(); }
  },
  /* bf3: New intent, Create with its clause empty. */
  async tag(browser, out) {
    const page = await boot(browser, 1280, 860);
    try {
      await page.click('#rail a[data-act="section"][data-v="intents"]');
      await sleep(250);
      await page.click('[data-act="tag-new"]');
      await sleep(300); await frames(page);
      const q = { win: "#edw-intent", bub: ".tw-f .mg-bub", field: 'input[data-tw="text"]', next: '.tw-f:has(>input[data-tw="action"])' };
      const before = await measure(page, q);
      await page.click('#edw-intent [data-act="tw-create"]');
      await sleep(400); await frames(page);
      const m = await measure(page, q);
      const p = placed(m, m.f);
      await shot(page, "bf3-tag");
      out.bf3 = { ok: p.ok && still(m) && before.nextTop != null && Math.abs(m.nextTop - before.nextTop) < 0.5, p,
        before: { bub: before.bub, nextTop: before.nextTop }, nextTop: m.nextTop, nextTopWithout: m.nextTopWithout };
    } finally { await page.close(); }
  },
  /* bf4: New card, Create with its title empty. */
  async newcard(browser, out) {
    const page = await boot(browser, 1280, 860);
    try {
      await page.click("#discNew");
      await sleep(300); await frames(page);
      const win = await page.evaluate(() => { const i = document.querySelector(".edw #newCard"); const w = i && i.closest(".edw"); return w ? "#" + w.id : ""; });
      const q = { win, bub: ".ed-f .mg-bub", field: "#newCard", next: ".ed-f:has(#newCardBody)" };
      const before = await measure(page, q);
      await page.click(win + ' [data-act="do-card-new"]');
      await sleep(400); await frames(page);
      const m = await measure(page, q);
      const p = placed(m, m.f);
      await shot(page, "bf4-new-card");
      out.bf4 = { ok: p.ok && still(m) && before.nextTop != null && Math.abs(m.nextTop - before.nextTop) < 0.5, p,
        before: { bub: before.bub, nextTop: before.nextTop }, nextTop: m.nextTop, nextTopWithout: m.nextTopWithout };
    } finally { await page.close(); }
  },
  /* bf5, bf7: a short window, its body scrolled from top to bottom in steps. */
  async scroll(browser, out) {
    const page = await boot(browser, 1280, 540);
    try {
      await pick(page, c1);
      const win = await winOf(page, c1);
      const m0 = await measure(page, MARGIN(win));
      const h = m0.b ? m0.b.height : 0, steps = [], bad = [];
      for (let y = 0; y <= (m0.scrollMax || 0) + 20; y += 15) {
        await scrollTo(page, win, y);
        const m = await measure(page, MARGIN(win));
        const v = m.view, f = m.f, s = m.word || f;
        const room = { below: v.bottom - (f.bottom + 10) >= h + 2, above: (f.top - 10) - v.top >= h + 2 };
        const seen = s.bottom > v.top && s.top < v.bottom;
        const wantSide = !seen ? "" : room.below ? "below" : room.above ? "above" : "";
        const p = m.shown ? placed(m, m.word) : null;
        const row = { y: m.scroll, side: m.shown ? m.side : "-", want: wantSide || "-", seen };
        steps.push(row);
        if (m.shown ? !(p.ok && m.side === wantSide) : !!wantSide) bad.push(Object.assign(row, { p }));
      }
      const sides = new Set(steps.filter((r) => r.side !== "-").map((r) => r.side));
      out.bf5 = { ok: !bad.length && sides.has("below") && sides.has("above") && steps.length > 4, sides: [...sides], bad: bad.slice(0, 3),
        path: steps.map((r) => r.y + ":" + r.side + "/" + r.want).join(" ") };
      /* bf7's own steps: a section scrolls less than the whole window did, so room is added under it until the box leaves the view */
      await page.evaluate((w) => { const d = document.createElement("div"); d.style.height = "700px";
        document.querySelector(w + " .edp-page:not([hidden]) .edp-in").appendChild(d); }, win);
      await frames(page, 3);
      const away = [];
      for (let y = 0; y <= 700; y += 40) {
        await scrollTo(page, win, y);
        const m = await measure(page, MARGIN(win));
        const s = m.word || m.f;
        if (!(s.bottom > m.view.top && s.top < m.view.bottom)) away.push({ y: m.scroll, side: m.shown ? m.side : "-" });
      }
      await scrollTo(page, win, 0);
      const back = await measure(page, MARGIN(win));
      out.bf7 = { ok: away.length > 0 && away.every((r) => r.side === "-") && placed(back, back.word).ok, away: away.length,
        shownAway: away.filter((r) => r.side !== "-").map((r) => r.y), back: placed(back, back.word) };
    } finally { await page.close(); }
  },
  /* bf6: a short window, the body scrolled in steps: where the word shows and neither side has room, hidden; then the window tall again. */
  async short(browser, out) {
    const page = await boot(browser, 1280, 380);
    try {
      await pick(page, c1);
      const win = await winOf(page, c1);
      const rows = [];
      const m0 = await measure(page, MARGIN(win));
      const tall0 = await (async () => { await page.setViewport({ width: 1280, height: 860, deviceScaleFactor: 1 }); await sleep(200); await frames(page, 4); return measure(page, MARGIN(win)); })();
      const h = tall0.b ? tall0.b.height : 0;
      await page.setViewport({ width: 1280, height: 380, deviceScaleFactor: 1 });
      await sleep(200); await frames(page, 4);
      for (let y = 0; y <= (m0.scrollMax || 0); y += 10) {
        await scrollTo(page, win, y);
        const m = await measure(page, MARGIN(win));
        const v = m.view, f = m.f, w = m.word || f;
        const none = w.bottom > v.top && w.top < v.bottom && v.bottom - (f.bottom + 10) < h + 2 && (f.top - 10) - v.top < h + 2;
        rows.push({ y: m.scroll, none, shown: !!m.shown, over: m.shown && m.b ? !(m.b.bottom <= f.top + 0.5 || m.b.top >= f.bottom - 0.5) : false });
      }
      await scrollTo(page, win, 0);
      await page.setViewport({ width: 1280, height: 860, deviceScaleFactor: 1 });
      await sleep(250); await frames(page, 4);
      const tall = await measure(page, MARGIN(win));
      const none = rows.filter((r) => r.none);
      out.bf6 = { ok: h > 0 && none.length > 0 && none.every((r) => !r.shown) && rows.every((r) => !r.over) && placed(tall, tall.word).ok,
        steps: rows.length, noSide: none.length, shownWithNoSide: none.filter((r) => r.shown).map((r) => r.y), overTheBox: rows.filter((r) => r.over).map((r) => r.y),
        tall: placed(tall, tall.word) };
    } finally { await page.close(); }
  },
  /* bf8: two card windows stacked at 900, each in front in turn; one minimised; both minimised and the showcase. */
  async states(browser, out) {
    const page = await boot(browser, 900, 760);
    let step = "open";
    try {
      const press = async (sel) => { step = sel; await page.click(sel); await sleep(300); await frames(page, 4); };
      const headAt = async (w) => { step = "head of " + w; const r = await page.evaluate((x) => { const q = document.querySelector(x + " .edw-head").getBoundingClientRect(); return { x: q.left + 60, y: q.top + 6 }; }, w); await page.mouse.click(r.x, r.y); await sleep(300); await frames(page, 4); };
      await pick(page, c1);
      const w1 = await winOf(page, c1);
      await press(w1 + ' [data-act="ed-min"]');
      await pick(page, c2);
      const w2 = await winOf(page, c2);
      await press("#discEds");
      const front = await measure(page, MARGIN(w1));
      await headAt(w2);
      const back = await page.evaluate((w) => document.querySelector(w).classList.contains("ed-back"), w1);
      const behind = await measure(page, MARGIN(w1));
      await headAt(w1);
      const again = await measure(page, MARGIN(w1));
      await press(w1 + ' [data-act="ed-min"]');
      const mini = await measure(page, MARGIN(w1));
      await press(w2 + ' [data-act="ed-min"]');
      await press("#discEds");
      const show = await page.evaluate(() => !!document.querySelector("#eds.show"));
      const inShow = await measure(page, MARGIN(w1));
      const shownIn = (m) => !!(m && m.bub && m.shown);
      out.bf8 = { ok: placed(front, front.word).ok && back && !shownIn(behind) && placed(again, again.word).ok && !shownIn(mini) && show && inShow.bub && !shownIn(inShow),
        front: placed(front, front.word), behind: { back, shown: shownIn(behind) }, again: placed(again, again.word), minimised: shownIn(mini),
        showcase: { on: show, bub: inShow.bub, shown: shownIn(inShow) } };
    } catch (e) { throw new Error(step + ": " + ((e && e.message) || e)); } finally { await page.close(); }
  },
  /* bf10: Not a commitment, then F8. */
  async answer(browser, out) {
    const page = await boot(browser, 1280, 860);
    try {
      await pick(page, c1);
      const w1 = await winOf(page, c1);
      await page.click(w1 + ' .mg-bub [data-act="mg-not"]');
      await sleep(500); await frames(page);
      /* the reply's own slot, under its field: the Title has a slot of its own above it */
      const slot = await page.evaluate((w) => { const s = document.querySelector(w + " .mg-field + .mg-slot"); return s ? s.innerHTML : null; }, w1);
      const left = await page.evaluate((w) => !!document.querySelector(w + " .mg-bub"), w1);
      await page.keyboard.press("F8");
      await sleep(600); await frames(page, 4);
      const w3 = await winOf(page, c3);
      const m = w3 ? await measure(page, MARGIN(w3)) : null;
      const p = m ? placed(m, m.word) : { ok: false, why: "no window for the next card" };
      out.bf10 = { ok: !left && /class="mg-said"/.test(slot || "") && /Noted: not a commitment\. Still to answer:(\s|&nbsp;)1\./.test(slot || "") && p.ok,
        slot: (slot || "").replace(/<[^>]+>/g, "").slice(0, 90), bubbleLeft: left, f8: p };
    } finally { await page.close(); }
  },
  /* bf12 to bf14: the confirmations Studio hangs from a control (Reset Studio?, and Leave the team?) go as their Cancel does. */
  async covers(browser, out) {
    signedOn = true;
    try {
    /* A press the page's own handlers receive; a control that is not there says which. */
    const tap = (page, sel) => page.evaluate((q) => { const e = Array.from(document.querySelectorAll(q)).find((x) => x.getClientRects().length); if (!e) return false; e.click(); return true; }, sel)
      .then((ok) => { if (!ok) throw new Error("no control on screen: " + sel); });
    const ASKS = {
      reset: async (page) => {
        await page.keyboard.down("Control"); await page.keyboard.down("Shift"); await page.keyboard.press("KeyM");
        await page.keyboard.up("Shift"); await page.keyboard.up("Control"); await sleep(500);
        await tap(page, '.sx-nav a[data-act="mt-page"][data-v="storage"]'); await sleep(300);
        await tap(page, '[data-act="reset-studio-ask"]');
      },
      leave: async (page) => {
        await tap(page, "#btnMenu"); await sleep(300);
        await tap(page, '[data-act="settings"]'); await sleep(500);
        await tap(page, '.sx-nav [data-sx="teams"], .sx-nav a[data-v="teams"]'); await sleep(400);
        await tap(page, '[data-act="follow-leave-ask"]');
      },
    };
    const up = (page) => page.evaluate(() => { const d = document.getElementById("dlg"), s = document.getElementById("scrim"); return !!d && !!s && !s.hidden && d.classList.contains("bub") && d.textContent.trim().length > 0; });
    /* What the person sees and what was asked of the shell. Focus is the one thing a press elsewhere may change. */
    const state = (page) => page.evaluate(() => ({ main: document.getElementById("main").innerHTML, dlg: document.getElementById("dlg").innerHTML,
      scrim: document.getElementById("scrim").hidden, bubbled: document.getElementById("scrim").classList.contains("bubbled"), pop: !document.getElementById("acctPop").hidden }))
      .then((s) => ({ s, calls: page.__calls.length }));
    const settle = async (page) => { await sleep(500); await frames(page, 3); };
    const startAsk = async (kind) => {
      const page = await boot(browser, 1280, 860);
      await ASKS[kind](page); await settle(page);
      return page;
    };
    const outside = (page) => page.mouse.click(640, 845);
    const res = { same: {}, inside: {}, view: {} };
    for (const kind of ["reset", "leave"]) {
      const a = await startAsk(kind);
      try {
        const was = await up(a);
        await outside(a); await settle(a);
        const away = { up: await up(a), st: await state(a) };
        const b = await startAsk(kind);
        try {
          const clicked = await b.evaluate(() => { const c = document.querySelector('#dlg [data-act="cover-close"]'); if (c) c.click(); return !!c; });
          await settle(b);
          const cancel = { up: await up(b), st: await state(b) };
          const same = JSON.stringify(away.st) === JSON.stringify(cancel.st);
          res.same[kind] = { ok: was && !away.up && clicked && !cancel.up && same, was, awayUp: away.up, clicked, cancelUp: cancel.up, same, calls: [away.st.calls, cancel.st.calls] };
        } finally { await b.close(); }
      } finally { await a.close(); }
      const c = await startAsk(kind);
      try {
        const before = await state(c);
        await c.click("#dlg h2"); await settle(c);
        const mid = await up(c), after = await state(c);
        res.inside[kind] = { ok: mid && JSON.stringify(before) === JSON.stringify(after), up: mid };
      } finally { await c.close(); }
      const d = await startAsk(kind);
      try {
        /* The view changes by a press on another screen's tab; the press hook is bf12's, so the plant on it leaves this leg green. */
        const moved = await d.evaluate(() => { const t = Array.from(document.querySelectorAll('[data-act="to-project"],[data-act="section"]')).find((e) => e.getClientRects().length && !e.closest("#dlg") && !e.matches(".on")); if (t) t.click(); return !!t; });
        await settle(d);
        res.view[kind] = { ok: moved && !(await up(d)), moved, up: await up(d) };
      } finally { await d.close(); }
    }
    /* The press that closes it does nothing else: the real theme button, pressed with the pointer outside the bubble. */
    const acts = {};
    for (const kind of ["reset", "leave"]) {
      const g = await startAsk(kind);
      try {
        const theme = () => g.evaluate(() => document.documentElement.getAttribute("data-theme"));
        const was = await up(g), t0 = await theme(), n0 = g.__calls.length;
        const r = await g.evaluate(() => { const b = document.getElementById("btnTheme").getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
        await g.mouse.click(r.x, r.y); await settle(g);
        const sent = g.__calls.slice(n0), t1 = await theme();
        acts[kind] = { ok: was && !(await up(g)) && t0 === t1 && !sent.includes("theme"), was, up: await up(g), t0, t1, sent };
      } finally { await g.close(); }
    }
    /* Leave the team's Confirm in flight: the press elsewhere waits for the shell's answer. */
    const f = await startAsk("leave");
    let flight;
    try {
      let release; holdLeave = { promise: new Promise((r) => { release = r; }) };
      await f.evaluate(() => document.querySelector('#dlg [data-act="do-follow-leave"]').click()); await sleep(300);
      const held = await up(f);
      await outside(f); await settle(f);
      const stood = await up(f);
      release(); holdLeave = null; await settle(f);
      flight = { ok: held && stood, held, stood };
    } finally { holdLeave = null; await f.close(); }
    /* What the person typed is not lost to a press elsewhere. */
    const t = await startAsk("reset");
    let typed;
    try {
      await t.type("#resetStudioWord", "RES"); await outside(t); await settle(t);
      const value = await t.evaluate(() => (document.getElementById("resetStudioWord") || {}).value);
      typed = { ok: (await up(t)) && value === "RES", value };
    } finally { await t.close(); }
    const both = (o) => Object.assign({ ok: Object.keys(o).length === 2 && Object.keys(o).every((k) => o[k] && o[k].ok) }, o);
    out.bf12 = both(res.same);
    out.bf13 = both(res.inside);
    out.bf15 = both(acts);
    out.bf16 = flight;
    out.bf14 = { ok: both(res.view).ok && typed.ok, view: res.view, typed };
    } finally { signedOn = false; }
  },
};
const LEGS = {
  bf1: ["margin", "the margin's commitment bubble is shown clear of the reply box, outside it on its side, wholly in the body's view, its tip at the phrase, and the Note below keeps its place to the pixel with the bubble and without it"],
  bf2: ["hint", "a field hint the pause finds in a reply is shown clear of the box, outside it, in view, its tip at the name typed, and the Note keeps its place through the pause and without the bubble"],
  bf3: ["tag", "the tag window's empty clause refused at Create: its bubble is shown clear of the field, outside it, in view, its tip at the field, and the next field keeps its place through the refusal"],
  bf4: ["newcard", "the new card's empty title refused at Create: its bubble is shown clear of the field, outside it, in view, its tip at the field, and the Category keeps its place through the refusal"],
  bf5: ["scroll", "the body scrolled from top to bottom: wherever the bubble shows it takes the first of below and above that the view holds, outside the box, in the view, its tip at the phrase; both sides are met"],
  bf6: ["short", "a short window scrolled in steps: wherever the phrase shows and neither side has room the bubble is hidden, at no step is it over the box, and the window made tall again shows it placed"],
  bf7: ["scroll", "the box and its phrase scrolled out of the body's view hide the bubble at every such step, and scrolled back the bubble is placed again"],
  bf8: ["states", "the bubble is hidden while its window is behind another in the stack, shown placed with its window in front, gone with its window minimised, and hidden in the showcase"],
  bf9: ["grow", "in a short window the bubble stands above the box; the box made 60 px taller and the window moved by a wider page, it stays above, clear of the box, in view, the same gap from it"],
  bf12: ["covers", "a press outside a hung confirmation (Reset Studio?, Leave the team?) leaves what its Cancel leaves: the same page, nothing asked of the shell, the bubble gone"],
  bf13: ["covers", "a press inside the confirmation, on its own words, keeps it standing and changes nothing"],
  bf14: ["covers", "a change of view puts the confirmation away, and a Reset Studio? holding typed text stays through a press elsewhere"],
  bf15: ["covers", "the press that puts a confirmation away does nothing else: a press on a real act outside it (the theme button) closes the bubble and the act does not run"],
  bf16: ["covers", "while a confirmed act is in flight (Leave the team's Confirm, awaiting the shell) a press elsewhere leaves the bubble standing"],
  bf10: ["answer", "Not a commitment leaves no bubble and the quiet line in the slot with what is left, and F8 brings the next card's bubble, placed"],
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
check("bf11", checks + skipped + 1 === EXPECTED + 1, "every leg ran: " + (checks + skipped) + " of " + EXPECTED);
if (!process.argv.includes("--keep")) dropScratch(SCRATCH, "bubbles-float");
process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + " expected=" + (EXPECTED + 1) + "\n");
process.exitCode = fails ? 1 : 0;
