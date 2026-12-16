/* STUDIO'S EDITORS LOOK, ANSWER AND MOVE AS THE DESK'S DO: node tests/editors-like-desk.mjs
 *
 * gate-kind: node
 *
 * The owner's notes on Studio's reply, scenario and category editors, measured against the desk's own editor: its sheet is the
 * pinned engine's built page (engine/pinned/engine/etiuda.html), and its markup the desk's card editor's own (src/modules/card-editor.js
 * meLangPanel, src/modules/lang-tabs.js), put in a page with that sheet at the editor's width, so every desk value below is measured
 * and none is copied.
 *
 * Headless Chrome on ui/index.html, served over a local port, its bridge answered by the real module over a scratch catalog
 * (src/studio.mjs), every word invented; 1440 by 900.
 *
 *   eld1  in the dark theme the reply and category windows' face is the desk editor's face and their fields' ground the desk's field
 *         ground, so the face is the lighter of the two, as on the desk
 *   eld2  the language tabs' foot stands as far above the first field's title as the desk's, in the reply and category windows
 *   eld3  Title, Text and Note, and a category's Name, start at the desk's heights
 *   eld4  the fields' titles (Title, Text and Note; Name, Icon and Colour; a scenario's forms) are bold and in full ink, as the desk's
 *   eld5  a fold's heading and its chevron turn Studio's accent under the pointer, as the desk's turn its blue
 *   eld6  under the pointer an unselected language tab brightens to full ink, an icon takes the accent on its soft ground, and a
 *         colour's ring takes its own colour
 *   eld7  the category window has no fold of its replies and no pill of its name under the tabs; the scenario window keeps its fold
 *   eld8  the reply window lists no variables above the Note, for a reply whose text holds them
 *   eld9  the reply window's folds read Linked scenarios and Parent category, in each language from the table
 *   eld10 a fold opened or shut glides the window's height on the resize tier and the sheet's curve; under reduced motion it does not
 *   eld11 minimised, a copy of the window flies to the editors' button on the fly tier, accelerating as the desk's (motion.js E_FLY), and
 *         the button rings on the celebrate tier; under reduced motion the copy only fades, on the reveal tier
 *   eld12 brought back by the button, the window flies out of it on the fly tier and the sheet's curve; under reduced motion it fades
 *   eld13 the showcase opens with its dim fading in on the scrim tier and each window coming in on the surface tier; under reduced
 *         motion they fade
 *   eld14 in the showcase each window carries an X at its upper right, at least 32px on screen, named Close this editor and pressable;
 *         pressed, it closes that window alone and the others stay; the last but one closed ends the showcase
 *   eld0  every leg ran
 *
 * ELD_SHOTS=<folder> writes a shot of each window in both themes and both languages, and the desk's sheet beside them.
 *
 * WHAT IT CANNOT SEE: whether the result pleases the eye, which is the owner's desk. Node only, no Electron window.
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
const SCRATCH = path.join(ROOT, "scratch", "editors-like-desk");
const SHOTS = process.env.ELD_SHOTS ? path.resolve(process.env.ELD_SHOTS) : "";
const DESK = path.join(ROOT, "engine", "pinned", "engine", "etiuda.html");
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }
if (!fs.existsSync(DESK)) { process.stderr.write("engine/pinned is missing: run tools/engine-fetch.mjs first\n"); process.exit(78); }

let checks = 0, fails = 0;
function check(id, ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n");
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const near = (a, b, d) => typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= (d == null ? 1 : d);
const lum = (rgb) => {
  const [r, g, b] = (String(rgb).match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number).map((v) => {
    const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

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

/* ---- the catalog: two languages, a category, a scenario, a reply holding variables ------------------------------------------------- */
clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const dir = (await S.newProject(root, "Harbour", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
const shelf = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
const scen = (await S.addTag(dir, "request", { en: "with a berth", pl: "z miejscem" }, { en: "a berth", pl: "miejsce" })).tag.id;
const c1 = (await S.addCard(dir, shelf, "Berth ready", "x")).card.id;
await S.saveCard(dir, c1, { title: { pl: "Miejsce gotowe" }, requests: [scen],
  body: { en: "{GREET}, {NAME_VOCATIVE}. Your berth is ready.", pl: "{GREET}, {NAME_VOCATIVE}. Miejsce czeka." } });
const c2 = (await S.addCard(dir, shelf, "Opening hours", "Open at eight.")).card.id;
const c3 = (await S.addCard(dir, shelf, "Fuel dock", "Fuel at the north quay.")).card.id;
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
let THEME = "light", LANG = "en";
const handlers = {
  prefs: async () => ({ theme: THEME, lang: LANG, tourSeen: true }),
  projects: async () => ({ root, made: true, projects: [{ dir, name: "Harbour" }] }),
  open: async (d) => {
    const o = await wire(S.openProject(d));
    return Object.assign({}, o, { lint: Object.assign({ errors: 0, warnings: 0, rows: [] }, o.lint || {}), awaiting: o.awaiting || [] });
  },
  tabs: async () => [],
  host: async () => ({ version: "0.1.0", theme: THEME, lang: LANG, signIn: [], providers: [], tour: { offered: true, taken: true },
    langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } }, tabs: { open: [{ dir, name: "Harbour" }], on: dir } }),
  licence: async () => ({ ok: true, by: "signin", provider: "google", email: "alex@example.invalid", name: "Alex" }),
  teams: async () => ({ ok: true, teams: [] }),
  proposals: async () => [], aiDrafts: async () => [], aiSettings: async () => ({}),
  tour: async () => ({ offered: true, taken: true }), seatNames: async () => [], lintProject: async () => [], shortcuts: async () => ({}),
  addTag: (...a) => wire(S.addTag(...a)), saveTag: (...a) => wire(S.saveTag(...a)), addCard: (...a) => wire(S.addCard(...a)),
  saveCard: (...a) => wire(S.saveCard(...a)), cardHistory: (d, i) => wire(S.cardHistory(d, i)),
};

/* ---- in a page: one element's box and look, a colour token resolved -------------------------------------------------------------- */
const MEASURE = String.raw`(() => {
  window.__box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height, w: r.width, weight: +cs.fontWeight, ink: cs.color,
      bg: cs.backgroundColor, border: cs.borderTopColor, text: (el.textContent || "").trim() }; };
  window.__tok = (name) => { const s = document.createElement("span"); s.style.color = "var(" + name + ")"; document.body.appendChild(s);
    const c = getComputedStyle(s).color; s.remove(); return c; };
  window.__frames = (n) => new Promise((ok) => { let k = n || 2; const f = () => (--k <= 0 ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); });
})();`;

/* ---- the desk's editor, on the pinned engine's sheet ------------------------------------------------------------------------------- */
function deskCss() {
  const html = fs.readFileSync(DESK, "utf8"), out = [];
  html.replace(/<style[^>]*>([\s\S]*?)<\/style>/g, (m, css) => { out.push(css); return m; });
  return out.join("\n");
}
/* The markup the pinned card editor builds for Content in two languages (meLangPanel, langTabs, mfSec), its inputs in the wraps
   dressDialogInputs puts them in, then the Next replies fold; and the category editor's colour picker (catLookHtml's .col-pick). */
const DESK_EDITOR = '<div class="modal"><div class="modal-card" id="modalCard" style="width:560px"><h2><span class="modal-t">Edit reply</span></h2>'
  + '<div class="modal-body"><details class="mf mf-fold mf-main" data-fold="text" open><summary><span class="acc-tw" aria-hidden="true"></span>'
  + '<span class="mf-lab">Content</span><span class="mf-sum">EN + PL</span></summary>'
  + '<div class="lang-tabs" role="tablist"><span class="lang-tabs-lab">Editing</span><button type="button" role="tab" data-l="en" class="on">English</button>'
  + '<button type="button" role="tab" data-l="pl" data-alt="1">Polski</button></div>'
  + '<div class="lang-pane on" data-l="en"><div class="mf mf-titled"><label id="dkT">Title</label><button type="button" class="me-stamp" aria-pressed="false"><span>Commits the firm</span></button>'
  + '<span class="field-wrap" id="dkTw"><input id="me_t_en" value="Berth ready" autocomplete="off"></span><p class="me-stamp-note" hidden></p></div>'
  + '<div class="mf"><label id="dkB">Text</label><div class="me-macro"><textarea id="me_body_en" spellcheck="true">Your berth is ready.</textarea>'
  + '<div class="me-mirror" aria-hidden="true"></div></div></div>'
  + '<div class="mf"><label id="dkN">Note</label><span class="field-wrap" id="dkNw"><input id="me_note_en" value="" autocomplete="off"></span></div></div>'
  + '</details><details class="mf mf-fold" data-fold="next"><summary id="dkFold"><span class="acc-tw" aria-hidden="true"></span><span class="mf-lab">Next replies</span>'
  + '<span class="mf-sum">none</span></summary></details>'
  + '<div class="mf"><label>Colour</label><div class="col-pick"><button type="button" class="col-opt" id="dkSw" style="--sw:#2a78d6"><i></i></button></div></div>'
  + '</div></div></div>';
async function deskMeasure(browser, theme) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.setContent('<!doctype html><html data-theme="' + theme + '"><head><style>' + deskCss() + "</style></head><body>" + DESK_EDITOR + "</body></html>");
  await page.evaluate(MEASURE);
  await sleep(150);
  const rest = await page.evaluate(() => {
    const B = window.__box, q = (s) => document.querySelector(s);
    return { tabs: B(q(".lang-tabs")), t: B(q("#dkT")), b: B(q("#dkB")), n: B(q("#dkN")), tw: B(q("#dkTw")), body: B(q("#me_body_en")), nw: B(q("#dkNw")),
      face: B(q("#modalCard")).bg, field: B(q("#dkTw")).bg, ink: window.__tok("--ink"), accent: window.__tok("--accent"),
      tab: B(q('.lang-tabs [data-l="pl"]')), lab: B(q("#dkFold .mf-lab")), sw: B(q("#dkSw")) };
  });
  await shot(page, "desk-sheet-" + theme);
  await page.hover('.lang-tabs [data-l="pl"]');
  const tabHover = await page.evaluate(() => window.__box(document.querySelector('.lang-tabs [data-l="pl"]')).ink);
  await page.hover("#dkFold");
  const foldHover = await page.evaluate(() => window.__box(document.querySelector("#dkFold .mf-lab")).ink);
  await page.close();
  return Object.assign(rest, { tabHover, foldHover, gap: rest.t.top - rest.tabs.bottom });
}

/* ---- a page: the catalog open on Replies ------------------------------------------------------------------------------------------ */
async function boot(browser, o) {
  THEME = o.theme || "light"; LANG = o.lang || "en";
  const page = await browser.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: o.reduce === false ? "no-preference" : "reduce" }]);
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
async function press(page, sel) {
  const ok = await page.evaluate((q) => { const e = document.querySelector(q); if (!e) return false; e.scrollIntoView({ block: "nearest" }); e.click(); return true; }, sel);
  if (!ok) throw new Error("nothing to press for " + sel);
  await sleep(150); await frames(page, 3);
}
/** The reply's window open and placed. */
async function openReply(page, id) {
  await page.click('#main tr.pick[data-id="' + id + '"]');
  await page.waitForFunction((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]'); return !!w && w.getClientRects().length > 0; }, { timeout: 8000 }, id);
  await sleep(250); await frames(page);
  return "#" + (await page.evaluate((x) => document.querySelector('.edw[data-card="' + x + '"]').id, id));
}
/** A scenario's or category's window open from its section's row. */
async function openTag(page, section, id) {
  await press(page, '#rail [data-act="section"][data-v="' + section + '"]');
  await page.waitForFunction((x) => !!document.querySelector('#main [data-act="tw-open"][data-id="' + x + '"]'), { timeout: 8000 }, id);
  await press(page, '#main [data-act="tw-open"][data-id="' + id + '"]');
  const kind = section === "categories" ? "category" : "intent";
  await page.waitForFunction((k) => { const w = document.querySelector("#edw-" + k); return !!w && w.getClientRects().length > 0; }, { timeout: 8000 }, kind);
  await sleep(200); await frames(page);
  return "#edw-" + kind;
}
async function hoverInk(page, hoverSel, readSel, prop) {
  await page.evaluate((q) => { const e = document.querySelector(q); if (e) e.scrollIntoView({ block: "nearest" }); }, hoverSel);
  await page.mouse.move(2, 2); await sleep(60);
  const rest = await page.evaluate((q) => window.__box(document.querySelector(q)), readSel || hoverSel);
  await page.hover(hoverSel); await sleep(60);
  const over = await page.evaluate((q) => window.__box(document.querySelector(q)), readSel || hoverSel);
  await page.mouse.move(2, 2);
  return prop ? { rest: rest && rest[prop], over: over && over[prop] } : { rest, over };
}
async function shot(page, name) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, name + ".png") });
}

/* ---- the reply window's measures, then the category's and the scenario's ------------------------------------------------------------- */
async function replyMeasure(page, win) {
  return page.evaluate((W) => {
    const B = window.__box, w = document.querySelector(W), q = (s) => w.querySelector(s);
    const lab = (txt) => Array.prototype.find.call(w.querySelectorAll(".ce-lang .n, .ce-lang [data-ck-lab]"), (x) => x.textContent.trim() === txt);
    const ce = q(".ce-lang"), note = q('textarea[data-f="note"]'), body = q('textarea[data-f="body"]');
    const between = [];
    if (body && note) for (let n = body.closest(".mg-field"); n && n !== note; n = n.nextElementSibling) if (n !== body.closest(".mg-field")) between.push(n);
    const heads = Array.from(w.querySelectorAll(".ce-fold-h")).map((h) => ({ v: h.getAttribute("data-v"), k: (h.querySelector(".ce-fold-k") || {}).textContent }));
    return { tabs: B(q(".tw-tabs")), t: B(lab(window.STUDIO_T.T("Title"))), b: B(lab(window.STUDIO_T.T("Text"))), n: B(lab(window.STUDIO_T.T("Note"))),
      title: B(q('input[data-f="title"]')), body: B(body), note: B(note), face: B(w).bg, field: B(q('input[data-f="title"]')).bg,
      noteBg: B(note).bg, ink: window.__tok("--ink"), mark: window.__tok("--mark"),
      chips: !!(ce && ce.querySelector("[data-chips] .chip, [data-chips] .vr-pair")) || between.some((n) => n.querySelector && n.querySelector(".chip")),
      heads, words: { linked: window.STUDIO_T.T("Linked scenarios"), parent: window.STUDIO_T.T("Parent category") } };
  }, win);
}
async function tagMeasure(page, win) {
  return page.evaluate((W) => {
    const B = window.__box, w = document.querySelector(W), q = (s) => w.querySelector(s);
    return { tabs: B(q(".tw-tabs")), first: B(q(".tw-pane:not([hidden]) .tw-f label")), name: B(q(".tw-pane:not([hidden]) input.field")),
      labels: Array.from(w.querySelectorAll(".tw-pane:not([hidden]) .tw-f label, .tw-k")).map(B), face: B(w).bg,
      field: B(q(".tw-pane:not([hidden]) input.field")).bg, ink: window.__tok("--ink"), mark: window.__tok("--mark"),
      fold: !!q(".tw-fold"), pill: !!q(".tw-prev, .tw-pill") };
  }, win);
}

/* ---- the motion: what runs on the page right after a press, read from the Web Animations the page holds -------------------------- */
const ANIMS = String.raw`(sel, act) => new Promise((ok) => {
  const b = document.querySelector(sel);
  if (!b) { ok({ missing: sel }); return; }
  b.click();
  const read = () => document.getAnimations().map((a) => {
    const t = a.effect && a.effect.getTiming ? a.effect.getTiming() : {}, el = a.effect && a.effect.target;
    const kf = a.effect && a.effect.getKeyframes ? a.effect.getKeyframes() : [];
    const props = [...new Set(kf.flatMap((k) => Object.keys(k).filter((x) => !/^(offset|easing|composite|computedOffset)$/.test(x))))].sort();
    return { on: el ? (el.id || (el.classList.contains("ed-ghost") ? "ghost" : el.className)) : "", dur: t.duration, ease: t.easing, props, state: a.playState };
  });
  requestAnimationFrame(() => { const first = read(); setTimeout(() => ok({ first, later: read() }), act || 0); });
})`;
const anims = (page, sel, later) => page.evaluate("(" + ANIMS + ")(" + JSON.stringify(sel) + "," + (later || 0) + ")");
const has = (list, f) => (list || []).some(f);
/** A window shown with a fresh pick, pressed from the table under the dim as a script presses it. */
async function pickRow(page, id) {
  await page.evaluate((x) => document.querySelector('#main tr.pick[data-id="' + x + '"]').click(), id);
  await page.waitForFunction((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]'); return !!w && w.getClientRects().length > 0; }, { timeout: 8000 }, id);
  await sleep(300); await frames(page);
  return page.evaluate((x) => document.querySelector('.edw[data-card="' + x + '"]').id, id);
}
async function motion(browser, reduce) {
  const r = {}, page = await boot(browser, { reduce });
  const tok = await page.evaluate(() => ({ ease: getComputedStyle(document.documentElement).getPropertyValue("--m-ease").trim() }));
  r.ease = tok.ease;
  const w1 = await pickRow(page, c1);
  r.fold = await anims(page, "#" + w1 + ' .ce-fold-h[data-v="next"]');
  await sleep(400);
  r.min = await anims(page, "#" + w1 + ' [data-act="ed-min"]', 320);
  await sleep(600);
  r.back = await anims(page, "#discEds");
  await sleep(500);
  await page.evaluate((w) => document.querySelector("#" + w + ' [data-act="ed-min"]').click(), w1); await sleep(500);
  const w2 = await pickRow(page, c2);
  await page.evaluate((w) => document.querySelector("#" + w + ' [data-act="ed-min"]').click(), w2); await sleep(500);
  r.show = await anims(page, "#discEds");
  await sleep(500);
  if (!reduce) {
    await page.keyboard.press("Escape"); await sleep(300);
    const w3 = await pickRow(page, c3);
    await page.evaluate((w) => document.querySelector("#" + w + ' [data-act="ed-min"]').click(), w3); await sleep(500);
    await page.evaluate(() => document.querySelector("#discEds").click()); await sleep(500);
    const xs = () => page.evaluate(() => Array.from(document.querySelectorAll("#eds .edw")).filter((w) => w.getClientRects().length && !w.hidden).map((w) => {
      const x = w.querySelector(".edw-showx"), wr = w.getBoundingClientRect(), xr = x && x.getClientRects().length ? x.getBoundingClientRect() : null;
      const hit = xr ? document.elementFromPoint(xr.left + xr.width / 2, xr.top + xr.height / 2) : null;
      return { win: w.id, card: w.getAttribute("data-card"), x: !!xr, size: xr ? Math.min(xr.width, xr.height) : 0,
        corner: !!xr && xr.right <= wr.right + 1 && xr.left >= wr.left + wr.width / 2 && xr.top >= wr.top - 1 && xr.bottom <= wr.top + wr.height / 2,
        name: x ? x.getAttribute("aria-label") : "", reach: !!hit && !!x && x.contains(hit) && !hit.closest("[inert]") };
    }));
    r.xs = await xs();
    r.word = await page.evaluate(() => window.STUDIO_T.T("Close this editor"));
    const shot1 = await page.evaluate(() => document.querySelector("#eds").classList.contains("show"));
    await shot(page, "side-by-side-x");
    const first = r.xs[0];
    if (first && first.x) {
      const at = await page.evaluate((w) => { const r = document.querySelector("#" + w + " .edw-showx").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, first.win);
      await page.mouse.click(at.x, at.y); await sleep(500); await frames(page);
    }
    r.afterOne = { show: await page.evaluate(() => document.querySelector("#eds").classList.contains("show")), left: await xs(), was: shot1 };
    const next = r.afterOne.left[0];
    if (next && next.x) {
      const at = await page.evaluate((w) => { const r = document.querySelector("#" + w + " .edw-showx").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, next.win);
      await page.mouse.click(at.x, at.y); await sleep(500); await frames(page);
    }
    r.afterTwo = await page.evaluate(() => ({ show: document.querySelector("#eds").classList.contains("show"),
      shown: Array.from(document.querySelectorAll("#eds .edw")).filter((w) => w.getClientRects().length && !w.hidden).length,
      count: (document.querySelector("#discEds .eb") || {}).textContent || "" }));
  }
  if (page.__errs.length) r.errors = page.__errs;
  await page.close();
  return r;
}

const out = {};
const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
try {
  const desk = { light: await deskMeasure(browser, "light"), dark: await deskMeasure(browser, "dark") };
  process.stdout.write("  desk: gap " + desk.light.gap.toFixed(1) + ", title " + desk.light.tw.h + ", text " + desk.light.body.h + ", note " + desk.light.nw.h
    + ", dark face " + desk.dark.face + ", dark field " + desk.dark.field + "\n");
  for (const theme of ["light", "dark"]) for (const lang of ["en", "pl"]) {
    const page = await boot(browser, { theme, lang });
    const r = await replyMeasure(page, await openReply(page, c1));
    await shot(page, "reply-" + theme + "-" + lang);
    if (theme === "light" && lang === "en") {
      const d = desk.light;
      out.gapReply = { studio: r.t && r.tabs ? +(r.t.top - r.tabs.bottom).toFixed(1) : null, desk: +d.gap.toFixed(1) };
      out.heights = { studio: [r.title && r.title.h, r.body && r.body.h, r.note && r.note.h], desk: [d.tw.h, d.body.h, d.nw.h] };
      out.replyLabels = [r.t, r.b, r.n].map((x) => (x ? { w: x.weight, ink: x.ink === r.ink, text: x.text } : null));
      out.chips = r.chips;
      const hov = await hoverInk(page, '#edw-card .ce-fold-h[data-v="next"]', '#edw-card .ce-fold-h[data-v="next"] .ce-fold-k', "ink");
      const chev = await hoverInk(page, '#edw-card .ce-fold-h[data-v="next"]', '#edw-card .ce-fold-h[data-v="next"] .tw-chev', "ink");
      out.foldHover = { label: hov, chevron: chev, mark: r.mark, ink: r.ink, desk: { rest: d.lab.ink, over: d.foldHover, accent: d.accent } };
      out.tabHover = Object.assign(await hoverInk(page, '#edw-card .tw-tab:not(.on)', null, "ink"), { ink: r.ink, desk: { rest: d.tab.ink, over: d.tabHover, ink: d.ink } });
    }
    if (theme === "dark" && lang === "en") out.darkReply = { face: r.face, field: r.field, note: r.noteBg, desk: { face: desk.dark.face, field: desk.dark.field } };
    out["heads-" + lang] = { heads: r.heads, words: r.words };
    const cat = await openTag(page, "categories", shelf);
    const c = await tagMeasure(page, cat);
    await shot(page, "category-" + theme + "-" + lang);
    if (theme === "light" && lang === "en") {
      out.gapCat = { studio: c.first && c.tabs ? +(c.first.top - c.tabs.bottom).toFixed(1) : null, desk: +desk.light.gap.toFixed(1) };
      out.nameH = { studio: c.name && c.name.h, desk: desk.light.tw.h };
      out.catLabels = c.labels.map((x) => ({ w: x.weight, ink: x.ink === c.ink, text: x.text }));
      out.catParts = { fold: c.fold, pill: c.pill };
      const icon = await hoverInk(page, cat + ' .tw-ic[data-act="tw-icon"]:not(.on):not([data-v=""])', null);
      const sw = await hoverInk(page, cat + " .tw-sw:not(.on)", null, "border");
      out.pickHover = { icon: icon.rest && icon.over ? { rest: [icon.rest.ink, icon.rest.bg], over: [icon.over.ink, icon.over.bg] } : null, sw, mark: c.mark };
    }
    if (theme === "dark" && lang === "en") out.darkCat = { face: c.face, field: c.field };
    await page.keyboard.press("Escape"); await sleep(200);
    if (theme === "light" && lang === "en") {
      const sc = await openTag(page, "intents", scen);
      const s = await tagMeasure(page, sc);
      out.scenLabels = s.labels.map((x) => ({ w: x.weight, ink: x.ink === s.ink, text: x.text }));
      out.scenFold = s.fold;
      await shot(page, "scenario-" + theme + "-" + lang);
    }
    if (page.__errs.length) out.errors = (out.errors || []).concat(page.__errs.map((e) => theme + "/" + lang + ": " + e));
    await page.close();
  }

  const dr = out.darkReply || {}, dc = out.darkCat || {};
  check("eld1", dr.face === dr.desk.face && dr.field === dr.desk.field && dr.note === dr.desk.field && dc.face === dr.desk.face && dc.field === dr.desk.field
    && lum(dr.face) > lum(dr.field), "in the dark the windows' face is the desk's and their fields' ground the desk's, the face the lighter", { reply: dr, category: dc });
  check("eld2", near(out.gapReply.studio, out.gapReply.desk) && near(out.gapCat.studio, out.gapCat.desk),
    "the tabs' foot stands as far above the first field's title as the desk's", { reply: out.gapReply, category: out.gapCat });
  check("eld3", out.heights.studio.every((h, i) => near(h, out.heights.desk[i])) && near(out.nameH.studio, out.nameH.desk),
    "Title, Text and Note, and a category's Name, start at the desk's heights", { reply: out.heights, name: out.nameH });
  const bold = (l) => !!l && l.w >= 600 && l.ink;
  check("eld4", out.replyLabels.every(bold) && out.catLabels.length >= 3 && out.catLabels.every(bold) && out.scenLabels.length >= 2 && out.scenLabels.every(bold),
    "the fields' titles are bold and in full ink", { reply: out.replyLabels, category: out.catLabels, scenario: out.scenLabels });
  const fh = out.foldHover;
  check("eld5", fh.label.rest === fh.ink && fh.label.over === fh.mark && fh.chevron.over === fh.mark && fh.desk.over === fh.desk.accent,
    "a fold's heading and chevron turn Studio's accent under the pointer, as the desk's turn its blue", fh);
  const th = out.tabHover, ph = out.pickHover;
  check("eld6", th.rest !== th.ink && th.over === th.ink && th.desk.over === th.desk.ink && !!ph.icon && ph.icon.over[0] === ph.mark
    && ph.icon.over[1] !== ph.icon.rest[1] && !!ph.sw && ph.sw.over !== ph.sw.rest,
    "under the pointer a tab brightens to ink, an icon takes the accent on its soft ground, a colour's ring takes its colour", { tab: th, pick: ph });
  check("eld7", !out.catParts.fold && !out.catParts.pill && out.scenFold === true,
    "the category window has no fold of its replies and no pill under the tabs; the scenario's keeps its fold", { category: out.catParts, scenario: out.scenFold });
  check("eld8", out.chips === false, "the reply window lists no variables above the Note", { chips: out.chips });
  const headsOk = (h) => !!h && h.heads.some((x) => x.v === "intents" && x.k === h.words.linked) && h.heads.some((x) => x.v === "category" && x.k === h.words.parent)
    && h.words.linked !== "Linked scenarios" === (h === out["heads-pl"]);
  check("eld9", headsOk(out["heads-en"]) && headsOk(out["heads-pl"]) && out["heads-en"].words.linked === "Linked scenarios" && out["heads-en"].words.parent === "Parent category",
    "the reply window's folds read Linked scenarios and Parent category, in each language from the table", { en: out["heads-en"], pl: out["heads-pl"] });
  const M = await motion(browser, false), Q = await motion(browser, true);
  const E = M.ease.replace(/\s+/g, "").replace(/([.,(])0\./g, "$1."), easeIs = (x) => String(x || "").replace(/\s+/g, "").replace(/([.,(])0\./g, "$1.") === E;
  const growing = (l) => has(l, (a) => /^edw-/.test(a.on) && a.props.includes("height"));
  check("eld10", has(M.fold.first, (a) => /^edw-/.test(a.on) && a.props.includes("height") && a.dur === 200 && easeIs(a.ease)) && !growing(Q.fold.first),
    "a fold glides the window's height on the resize tier and the sheet's curve, and not under reduced motion", { on: M.fold.first, reduced: Q.fold.first, ease: M.ease });
  const fly = (a) => a.on === "ghost" && a.dur === 240 && /^cubic-bezier\(0?\.4,\s*0,\s*1,\s*1\)$/.test(a.ease) && a.props.includes("transform");
  const ring = (l) => has(l, (a) => a.on === "discEds" && a.dur === 420 && a.props.includes("boxShadow"));
  check("eld11", has(M.min.first, fly) && ring(M.min.later) && has(Q.min.first, (a) => a.on === "ghost" && a.dur === 120 && a.props.join() === "opacity") && ring(Q.min.later),
    "minimised, a copy flies to the button on the fly tier, accelerating, and the button rings; reduced, the copy fades", { on: M.min, reduced: Q.min });
  check("eld12", has(M.back.first, (a) => /^edw-/.test(a.on) && a.dur === 240 && easeIs(a.ease) && a.props.includes("transform"))
    && has(Q.back.first, (a) => /^edw-/.test(a.on) && a.dur === 120 && a.props.join() === "opacity"),
    "brought back, the window flies out of the button on the fly tier and the sheet's curve; reduced, it fades", { on: M.back.first, reduced: Q.back.first });
  check("eld13", has(M.show.first, (a) => a.on === "edsDim" && a.dur === 160 && a.props.includes("opacity"))
    && M.show.first.filter((a) => /^edw-/.test(a.on) && a.dur === 180 && easeIs(a.ease) && a.props.includes("opacity")).length >= 2
    && Q.show.first.filter((a) => /^edw-/.test(a.on) && a.props.join() === "opacity").length >= 2,
    "the showcase's dim fades in on the scrim tier and its windows come in on the surface tier; reduced, they fade", { on: M.show.first, reduced: Q.show.first });
  const xs = M.xs || [];
  check("eld14", xs.length === 3 && xs.every((x) => x.x && x.size >= 32 && x.corner && x.reach && x.name === M.word) && M.afterOne.was
    && M.afterOne.show && M.afterOne.left.length === 2 && M.afterOne.left.every((x) => x.card !== xs[0].card)
    && !M.afterTwo.show && M.afterTwo.shown === 0 && M.afterTwo.count === "1",
    "in the showcase each window has its X at its upper right; pressed, that window alone closes, and the last but one ends the showcase",
    { xs, afterOne: M.afterOne, afterTwo: M.afterTwo });
  check("eldE", !out.errors && !M.errors && !Q.errors, "no page error", [out.errors, M.errors, Q.errors]);
} catch (e) {
  check("run", false, "crashed: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | "));
} finally {
  await browser.close().catch(() => {});
  server.close();
}
const EXPECTED = 15;
check("eld0", checks === EXPECTED, "every leg ran: " + checks + " of " + EXPECTED);
if (!process.argv.includes("--keep")) dropScratch(SCRATCH, "editors-like-desk");
process.stdout.write("#counts checks=" + checks + " failed=" + fails + " expected=" + (EXPECTED + 1) + "\n");
process.exitCode = fails ? 1 : 0;
