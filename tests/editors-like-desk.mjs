/* STUDIO'S EDITORS LOOK, ANSWER AND MOVE AS THE DESK'S DO: node tests/editors-like-desk.mjs
 *
 * gate-kind: node
 *
 * The owner's notes on Studio's reply, scenario and category editors, measured against the desk's own editors: the pinned engine's
 * built page (engine/pinned/engine/etiuda.html) is opened in the same browser on the pin's shipped sample, and its own builder draws
 * its New reply editor and its category editor, so every desk value below is measured on what the desk draws. Its motion is read from
 * the pin's motion code (src/modules/motion.js M_MS, E_EASE, E_FLY) and the showcase's rules from its sheet; nothing is copied.
 *
 * Headless Chrome on ui/index.html, served over a local port, its bridge answered by the real module over a scratch catalog
 * (src/studio.mjs), every word invented; 1440 by 900.
 *
 * A COLOUR IS HELD BY ITS ROLE. Studio speaks in violet where the desk speaks in blue, so a colour is never compared across the two:
 * the desk's measured colour is named by the token it equals (ink, dim, accent, the accent's soft ground), and Studio's must equal
 * Studio's token of that role (ROLES below).
 *
 *   eld1  in the dark theme the reply, scenario and category windows' face is the desk editor's face and their fields' ground the
 *         desk's field ground, so the face is the lighter of the two, as on the desk
 *   eld2  the language tabs' foot stands as far above the first field's title as the desk's, in the reply window in English and in
 *         Polish and in the category window (from the tabs' foot to the title's middle)
 *   eld3  Title, Text and Note, and a category's Name, start at the desk's heights, in English and in Polish; the Note can still be
 *         drawn taller by its corner
 *   eld4  the fields' titles (Title, Text and Note; Name, Icon and Colour; a scenario's forms) carry the desk's title weight and the
 *         desk's title role
 *   eld5  a fold's heading and its chevron take the desk's roles at rest and under the pointer (its accent there)
 *   eld6  under the pointer an unselected language tab takes the desk's roles, and a colour's ring takes its own colour at the desk's
 *         strength
 *   eld7  the category window has no fold of its replies and no pill of its name under the tabs; the scenario window keeps its fold
 *   eld8  the reply window lists no variables above the Note, for a reply whose text holds them
 *   eld9  the reply window's folds read Linked scenarios and Parent category, in each language from the table
 *   eld10 a fold opened or shut glides the window's height on the desk's resize tier and curve; under reduced motion it does not
 *   eld11 minimised, a copy of the window leaves from where the window stood and ends on the editors' button, fitted to it, on the
 *         desk's fly tier and its accelerating curve (E_FLY), and the button rings on the celebrate tier; under reduced motion the
 *         copy only fades, on the reveal tier
 *   eld12 brought back by the button, the window starts on the button, fitted to it, and ends where it stands, on the fly tier and
 *         the desk's curve; under reduced motion it fades
 *   eld13 the showcase opens with only its dim fading in, on the desk's scrim tier and easing, its windows standing still from the
 *         first frame as the desk's (its sheet gives them no animation); under reduced motion the dim fades and nothing moves
 *   eld14 in the showcase each window carries an X 40px on screen centred on the window's own X, covering it, clear of the tabs,
 *         the Content line and the stamp, the head's small controls (up, down, minimise, its own X) hidden, named Close this editor
 *         and pressable; pressed, it closes that window alone and the others stay; the last but one closed ends the showcase
 *   eld15 the reply window keeps the desk editor's rhythm, measured on the desk's own: a title's middle to its field, a field to the
 *         next title's middle, Content's middle to the tabs' middle, and one closed section to the next, in English and in Polish;
 *         and the category window's Name to its field and its field to Icon
 *   eld16 the category window's icons stand in 13 columns, Automatic spanning three, filling four rows in English and in Polish;
 *         each icon and colour is named by the table (an icon never by its key), in both languages
 *   eld17 a chosen thing wears one mark, as on the desk's current editors (not read from the pin): only the chosen tile is filled, in the
 *         violet's soft ground with the violet in its glyph, and Automatic is filled when it is the chosen one and not otherwise; a
 *         chosen colour is ringed in the violet and never filled; the pointer tints an unchosen tile in ink, never the chosen fill,
 *         its glyph unchanged; keyboard focus is a 2px violet ring with no fill
 *   eld18 the editors' dim fades as the desk's scrim does, in and out: in, on the desk's fly tier and curve, as an editor shows and as
 *         the editors come back from the button; out, on the same tier and curve as they go to the button (the dim staying drawn and
 *         clear); and, the last window closed, a copy of it fades on the dismiss tier; the blur is the desk's; under reduced motion the
 *         dim comes and goes at once
 *   eld19 with an editor open the corner's actions (Publish, Import, New reply) are visible and are what a press at their centre lands
 *         on; Publish pressed with typing in the window sends the editors to the button, the typing kept, and goes on
 *   eldE  no page error
 *   plant ed-fly-out (eld11) and ed-showx-drop (eld14), each swapped into ui/app.js as the page is served, turn their leg red
 *   eld0  every leg ran
 *
 * ETIUDA_PLANTS=off skips the plants and counts each. ELD_SHOTS=<folder> writes a shot of each window in both themes and both
 * languages, the pointer over a tab, an icon, a colour and a section in the dark, and the desk's two editors beside them.
 * ELD_UI=<folder> serves ui/ from a copy, for a fault planted by hand.
 * ELD_ONLY=dim runs eld18 and eld19 alone.
 *
 * WHAT IT CANNOT SEE: whether the result pleases the eye, which is the owner's desk. Node only, no Electron window.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";
import { clearScratch, dropScratch } from "./scratch.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "editors-like-desk");
const SHOTS = process.env.ELD_SHOTS ? path.resolve(process.env.ELD_SHOTS) : "";
const UI_FROM = process.env.ELD_UI ? path.resolve(process.env.ELD_UI) : "";
const ONLY = process.env.ELD_ONLY || "";
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const PIN = path.join(ROOT, "engine", "pinned");
const DESK = path.join(PIN, "engine", "etiuda.html");
const SAMPLE = path.join(PIN, "shell", "sample-catalog.ec");
const MOTION = path.join(PIN, "src", "modules", "motion.js");
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }
if (![DESK, SAMPLE, MOTION].every((f) => fs.existsSync(f))) { process.stderr.write("engine/pinned is missing: run tools/engine-fetch.mjs first\n"); process.exit(78); }

/* Each plant: the line carrying its mark, in the file named, swapped whole for `line`; the leg it reddens. */
const PLANTS = [
  { mark: "ed-fly-out", leg: "eld11", rel: "ui/app.js", line: "    void ghosts;" },
  { mark: "ed-showx-drop", leg: "eld14", rel: "ui/app.js", line: "    void key;" },
];

let checks = 0, fails = 0, skipped = 0;
function check(id, ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n");
}
function skip(line) { skipped++; process.stdout.write("  skip " + line + "\n"); }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const near = (a, b, d) => typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= (d == null ? 1 : d);
const lum = (rgb) => {
  const [r, g, b] = (String(rgb).match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number).map((v) => {
    const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** A computed colour as [r, g, b, alpha] on 0 to 255, whether the browser wrote it rgb(), rgba() or color(srgb ...). */
const rgba = (c) => {
  const s = String(c || "");
  let m = /^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)$/.exec(s);
  if (m) return [m[1], m[2], m[3]].map((v) => Math.round(+v * 255)).concat([m[4] == null ? 1 : +m[4]]);
  m = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(s);
  return m ? [+m[1], +m[2], +m[3], m[4] == null ? 1 : +m[4]] : null;
};

/* THE ROLES: each the desk's token and Studio's token, or the expression Studio paints it with, for the same part of speech. */
const ROLES = {
  ink: ["--ink", "--ink"], dim: ["--dim", "--dim"], accent: ["--accent", "--mark"],
  "accent-soft": ["--accent-soft", "color-mix(in srgb,var(--mark) 12%,var(--panel))"],
};
/** The roles a measured colour plays among a side's resolved tokens (`toks`, by role). */
const rolesOf = (c, toks) => Object.keys(toks).filter((k) => toks[k] === c);
/** Studio's colour plays the role the desk's plays: the desk's must have one, and Studio's must equal Studio's token of it. */
const sameRole = (desk, dToks, studio, sToks) => { const r = rolesOf(desk, dToks); return r.length > 0 && r.some((k) => sToks[k] === studio); };

/* ---- the desk's motion, from the pin's code and sheet ------------------------------------------------------------------------------ */
function deskCss() {
  const html = fs.readFileSync(DESK, "utf8"), out = [];
  html.replace(/<style[^>]*>([\s\S]*?)<\/style>/g, (m, css) => { out.push(css); return m; });
  return out.join("\n");
}
function deskMotion() {
  const src = fs.readFileSync(MOTION, "utf8");
  const lit = (name) => {
    const m = new RegExp("const " + name + "\\s*=\\s*(\"[^\"]*\"|\\{[^}]*\\})").exec(src);
    if (!m) throw new Error("the pin's motion.js declares no " + name);
    return Function("return (" + m[1] + ")")();
  };
  const sheet = deskCss();
  const dim = /\.modal\.ed-show:not\(\[hidden\]\) \.modal-bg\{[^}]*animation:eModalBgIn var\(--m-([a-z]+)\) ([a-z-]+)/.exec(sheet);
  /* the editors' scrim in and out: shown (the editor's tier over the dialog's), sent to the button, and left by the last window closing */
  const bgIn = /\.modal\.ed-win:not\(\[hidden\]\) \.modal-bg\{animation-duration:var\(--m-([a-z]+)\)/.exec(sheet);
  const bgAn = /\.modal:not\(\[hidden\]\) \.modal-bg\{animation:eModalBgIn var\(--m-[a-z]+\) ([a-z-]+)/.exec(sheet);
  const bgRest = /\.modal\.ed-rest:not\(\[hidden\]\) \.modal-bg\{[^}]*transition:opacity var\(--m-([a-z]+)\) ([a-z-]+)/.exec(sheet);
  const bgGone = /\.e-gone\{animation:eLeave var\(--m-([a-z]+)\) ([a-z-]+)/.exec(sheet);
  const blur = /--scrim-filter:(blur\([^)]*\))/.exec(sheet);
  return { ms: lit("M_MS"), fly: lit("E_FLY"), ease: lit("E_EASE"), dimTier: dim && dim[1], dimEase: dim && dim[2],
    winsStill: /\.modal\.ed-show \.modal-card\.ed-min\{[^}]*animation:none/.test(sheet),
    bg: { inTier: bgIn && bgIn[1], inEase: bgAn && bgAn[1], restTier: bgRest && bgRest[1], restEase: bgRest && bgRest[2],
      goneTier: bgGone && bgGone[1], goneEase: bgGone && bgGone[2], blur: blur && blur[1] } };
}
const curve = (x) => String(x || "").replace(/\s+/g, "").replace(/([.,(])0\./g, "$1.");

/* ---- the tree served read-only, a plant swapped into one file while it is set ---------------------------------------------------- */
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

/* ---- in a page: one element's box and look, a token or a colour expression resolved, the roles' tokens ---------------------------- */
const MEASURE = String.raw`(() => {
  window.__box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height, w: r.width, mid: r.top + r.height / 2,
      weight: +cs.fontWeight, ink: cs.color, bg: cs.backgroundColor, border: cs.borderTopColor, resize: cs.resize, text: (el.textContent || "").trim() }; };
  window.__tok = (x) => { const s = document.createElement("span"); s.style.color = /^--/.test(x) ? "var(" + x + ")" : x; document.body.appendChild(s);
    const c = getComputedStyle(s).color; s.remove(); return c; };
  window.__toks = (side) => { const o = {}; Object.keys(window.__roles).forEach((k) => { o[k] = window.__tok(window.__roles[k][side]); }); return o; };
  window.__frames = (n) => new Promise((ok) => { let k = n || 2; const f = () => (--k <= 0 ? ok() : requestAnimationFrame(f)); requestAnimationFrame(f); });
  /** The box just above an element in its flow, skipping what draws nothing. */
  window.__above = (el) => { let n = el && el.previousElementSibling; while (n && !(n.getClientRects().length && n.getBoundingClientRect().height > 0)) n = n.previousElementSibling;
    return window.__box(n); };
})();`;
const ROLES_IN = "window.__roles = " + JSON.stringify(ROLES) + ";";
async function shot(page, name) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, name + ".png") });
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

/** A chosen thing's look in the category window: every tile (icons and both Automatics) and swatch as drawn, then after choosing an icon
 *  and a colour, with the pointer over an unchosen tile, and with keyboard focus on one tile and one swatch. */
async function chosenLook(page, cat) {
  const read = (q) => page.evaluate((c) => {
    const one = (e) => { const cs = getComputedStyle(e); return { on: e.classList.contains("on"), auto: e.getAttribute("data-v") === "", bg: cs.backgroundColor, ink: cs.color,
      border: cs.borderTopColor, outline: cs.outlineStyle + " " + cs.outlineWidth + " " + cs.outlineColor }; };
    return { tiles: Array.from(document.querySelectorAll(c + " .tw-ic")).map(one), swatches: Array.from(document.querySelectorAll(c + " .tw-sw")).map(one) };
  }, q);
  const one = (q) => page.evaluate((c) => { const e = document.querySelector(c); if (!e) return null; const cs = getComputedStyle(e);
    return { bg: cs.backgroundColor, ink: cs.color, border: cs.borderTopColor, outline: cs.outlineStyle + " " + cs.outlineWidth + " " + cs.outlineColor }; }, q);
  const ICON = cat + ' .tw-ic[data-act="tw-icon"]:not([data-v=""])', AUTO = cat + ' .tw-ic[data-act="tw-icon"][data-v=""]', SW = cat + " .tw-sw";
  const o = {};
  o.start = await read(cat);
  await page.evaluate((q) => document.querySelector(q).scrollIntoView({ block: "nearest" }), ICON + ":nth-of-type(4)");
  await page.click(ICON + ":nth-of-type(4)"); await sleep(150);
  await page.click(SW + ":nth-of-type(3)"); await sleep(150);
  await page.mouse.move(2, 2); await sleep(80);
  o.chosen = await read(cat);
  const rest = { tile: await one(ICON + ":not(.on)"), auto: await one(AUTO) };
  await page.hover(ICON + ":not(.on)"); await sleep(80);
  const tileOver = await one(ICON + ":not(.on)");
  await page.hover(AUTO); await sleep(80);
  const autoOver = await one(AUTO);
  await page.mouse.move(2, 2); await sleep(80);
  o.hover = { rest, tileOver, autoOver };
  await page.keyboard.press("Shift");
  await page.evaluate((q) => document.querySelector(q).focus(), ICON + ":not(.on)");
  await sleep(80);
  const tileFocus = await one(ICON + ":not(.on)");
  await page.evaluate((q) => document.querySelector(q).focus(), SW + ":not(.on)");
  await sleep(80);
  const swFocus = await one(SW + ":not(.on)");
  await page.evaluate(() => document.activeElement && document.activeElement.blur());
  o.focus = { tileFocus, swFocus };
  return o;
}

/* ---- the desk's editors, drawn by the pinned engine's own page ------------------------------------------------------------------- */
async function deskPage(browser, theme) {
  const page = await browser.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(e.message));
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.evaluateOnNewDocument((t) => { window.E_CATALOG = JSON.parse(t); }, fs.readFileSync(SAMPLE, "utf8"));
  await page.evaluateOnNewDocument(MEASURE);
  await page.evaluateOnNewDocument(ROLES_IN);
  await page.goto(pathToFileURL(DESK).href, { waitUntil: "load" });
  await page.waitForSelector("#addCardFab", { timeout: 15000 });
  /* the first sign-in's door and the launch lifted (the desktop shell's own path), the theme the one asked for */
  await page.evaluate((th) => { document.body.classList.remove("e-launch", "e-launch-out", "e-first-signin"); document.documentElement.setAttribute("data-theme", th); }, theme);
  await sleep(300);
  page.__errs = errs;
  return page;
}
async function deskMeasure(browser, theme) {
  const page = await deskPage(browser, theme);
  /* THE NEW REPLY EDITOR, as its button opens it: Content open in two languages, then the closed sections */
  await page.evaluate(() => document.querySelector("#addCardFab").click());
  await page.waitForFunction(() => { const i = document.querySelector("#me_t_en"); return !!i && i.getClientRects().length > 0; }, { timeout: 8000 });
  await sleep(200);
  const reply = await page.evaluate(() => {
    const B = window.__box, q = (s) => document.querySelector(s), pane = q(".lang-pane.on"), labs = Array.from(pane.querySelectorAll(".mf>label"));
    const wrap = (id) => q(id).closest(".field-wrap") || q(id);
    const closed = Array.from(document.querySelectorAll("#modalCard details.mf-fold:not([open])")).map(B);
    return { tabs: B(q(".lang-tabs")), tabOn: B(q(".lang-tabs button.on")), head: B(q("details.mf-main>summary .mf-lab")),
      labs: labs.map(B), fields: [B(wrap("#me_t_en")), B(q("#me_body_en")), B(wrap("#me_note_en"))],
      above: labs.map((l) => window.__box(l.parentElement.previousElementSibling)),
      closed, face: B(q("#modalCard")).bg, field: B(wrap("#me_t_en")).bg, toks: window.__toks(0),
      tab: B(q('.lang-tabs [data-l="pl"]')), lab: B(q("#modalCard details.mf-fold:not([open])>summary .mf-lab")),
      chev: B(q("#modalCard details.mf-fold:not([open])>summary .acc-tw")) };
  });
  await shot(page, "desk-reply-" + theme);
  const tabHover = await hoverInk(page, '.lang-tabs [data-l="pl"]', null, "ink");
  await page.evaluate(() => { document.querySelector("#modalCard details.mf-fold:not([open])>summary").id = "eldFold"; });
  const foldHover = { label: await hoverInk(page, "#eldFold", "#eldFold .mf-lab", "ink"), chevron: await hoverInk(page, "#eldFold", "#eldFold .acc-tw", "ink") };
  /* THE CATEGORY EDITOR, as a pill's own menu opens it */
  await page.evaluate(() => document.querySelector("#meCancel").click());
  await sleep(300);
  const opened = await page.evaluate(() => {
    const p = Array.from(document.querySelectorAll(".pill[data-k]")).find((x) => x.dataset.k);
    if (!p) return false;
    const r = p.getBoundingClientRect();
    p.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: r.left + 5, clientY: r.top + 5, button: 2 }));
    return true;
  });
  await sleep(300);
  if (opened) await page.evaluate(() => { const b = Array.from(document.querySelectorAll("[role=menuitem], button")).find((x) => /^Edit this category/.test(x.textContent.trim())); if (b) b.click(); });
  await page.waitForFunction(() => !!document.querySelector("#ceIcons .ic-opt"), { timeout: 8000 });
  await sleep(200);
  const cat = await page.evaluate(() => {
    const B = window.__box, q = (s) => document.querySelector(s), name = q(".lang-pane.on .mf>label"), icon = q("#ceIcons").closest(".mf").querySelector("label");
    const sw = q(".col-opt:not(.on)");
    if (sw) sw.id = "eldSw";
    const ic = q(".ic-opt:not(.on)");
    if (ic) ic.id = "eldIc";
    return { tabs: B(q(".lang-tabs")), name: B(name), field: B(q("#ce_name_en").closest(".field-wrap")), icon: B(icon),
      swOwn: sw ? B(sw.querySelector("i")).bg : null };
  });
  await shot(page, "desk-category-" + theme);
  const iconHover = await hoverInk(page, "#eldIc", null);
  const swHover = await hoverInk(page, "#eldSw", null, "border");
  const errs = page.__errs;
  await page.close();
  return { reply, cat, tabHover, foldHover, iconHover: { ink: iconHover.over && iconHover.over.ink, bg: iconHover.over && iconHover.over.bg }, swHover, errs };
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
    (page.__calls = page.__calls || []).push(k);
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
  await page.evaluateOnNewDocument(ROLES_IN);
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
  /* a click on a row only chooses it since the tables of 16 December; the row's edit glyph opens its window */
  await page.evaluate((x) => document.querySelector('#main tr.pick[data-id="' + x + '"] [data-act="card-edit"]').click(), id);
  await page.waitForFunction((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]'); return !!w && w.getClientRects().length > 0; }, { timeout: 8000 }, id);
  await sleep(250); await frames(page);
  return "#" + (await page.evaluate((x) => document.querySelector('.edw[data-card="' + x + '"]').id, id));
}
/** A scenario's or category's window open from its row's pencil: a scenario's on Scenarios, a category's in Replies. */
async function openTag(page, section, id) {
  await press(page, '#rail [data-act="section"][data-v="' + (section === "categories" ? "cards" : section) + '"]');
  await page.waitForFunction((x) => !!document.querySelector('#main [data-act="tw-open"][data-id="' + x + '"]'), { timeout: 8000 }, id);
  await press(page, '#main [data-act="tw-open"][data-id="' + id + '"]');
  const kind = section === "categories" ? "category" : "intent";
  await page.waitForFunction((k) => { const w = document.querySelector("#edw-" + k); return !!w && w.getClientRects().length > 0; }, { timeout: 8000 }, kind);
  await sleep(200); await frames(page);
  return "#edw-" + kind;
}

/* ---- the reply window's measures, then the category's and the scenario's ------------------------------------------------------------- */
async function replyMeasure(page, win) {
  return page.evaluate((W) => {
    const B = window.__box, w = document.querySelector(W), q = (s) => w.querySelector(s);
    const labEl = (txt) => Array.prototype.find.call(w.querySelectorAll(".ce-lang .n, .ce-lang [data-ck-lab]"), (x) => x.textContent.trim() === txt);
    const ce = q(".ce-lang"), note = q('textarea[data-f="note"]'), body = q('textarea[data-f="body"]');
    const between = [];
    if (body && note) for (let n = body.closest(".mg-field"); n && n !== note; n = n.nextElementSibling) if (n !== body.closest(".mg-field")) between.push(n);
    const heads = Array.from(w.querySelectorAll(".ce-fold-h")).map((h) => ({ v: h.getAttribute("data-v"), k: (h.querySelector(".ce-fold-k") || {}).textContent }));
    const T = window.STUDIO_T.T, labs = [T("Title"), T("Text"), T("Note")].map(labEl);
    /* a title's field is the box after it; the Title's label stands in a row with the stamp, so its field follows the row */
    const fieldOf = (l) => { let n = l && (l.closest(".ce-row") || l).nextElementSibling; while (n && !(n.getClientRects().length && n.getBoundingClientRect().height > 0)) n = n.nextElementSibling; return B(n); };
    const closed = Array.from(w.querySelectorAll('.ce-fold:not(.ce-content)')).filter((f) => f.querySelector('.ce-fold-h[aria-expanded="false"]') && f.getClientRects().length).map(B);
    return { tabs: B(q(".tw-tabs")), tabOn: B(q(".tw-tabs .tw-tab.on")), head: B(q('.ce-fold-h[data-v="content"] .ce-fold-k')),
      labs: labs.map(B), fields: [B(q('input[data-f="title"]')), B(body), B(note)], after: labs.map(fieldOf),
      above: labs.map((l) => window.__above(l && (l.closest(".ce-row") || l))), closed,
      face: B(w).bg, field: B(q('input[data-f="title"]')).bg, noteBg: B(note).bg, toks: window.__toks(1),
      chips: !!(ce && ce.querySelector("[data-chips] .chip, [data-chips] .vr-pair")) || between.some((n) => n.querySelector && n.querySelector(".chip")),
      heads, words: { linked: T("Linked scenarios"), parent: T("Parent category") } };
  }, win);
}
async function tagMeasure(page, win) {
  return page.evaluate((W) => {
    const B = window.__box, w = document.querySelector(W), q = (s) => w.querySelector(s);
    const icons = Array.from(w.querySelectorAll('.tw-grid[id^="twIcons"] .tw-ic')), sws = Array.from(w.querySelectorAll(".tw-sw"));
    const cols = (els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().left))).size;
    const rows = (els) => new Set(els.map((e) => Math.round(e.getBoundingClientRect().top))).size;
    const grid = q('.tw-grid[id^="twIcons"]');
    return { tabs: B(q(".tw-tabs")), first: B(q(".tw-pane:not([hidden]) .tw-f label")), name: B(q(".tw-pane:not([hidden]) input.field")),
      iconLab: B(q(".tw-k")),
      labels: Array.from(w.querySelectorAll(".tw-pane:not([hidden]) .tw-f label, .tw-k")).map(B), face: B(w).bg,
      field: B(q(".tw-pane:not([hidden]) input.field")).bg, toks: window.__toks(1),
      fold: !!q(".tw-fold"), pill: !!q(".tw-prev, .tw-pill"),
      grid: grid ? { template: getComputedStyle(grid).gridTemplateColumns.split(" ").length, rows: rows(icons), cols: cols(icons.filter((e) => e.getAttribute("data-v"))),
        autoSpan: getComputedStyle(icons[0]).gridColumnStart,
        n: icons.length - 1, keys: icons.slice(1).map((e) => e.getAttribute("data-v")), names: icons.slice(1).map((e) => e.title),
        labels: icons.slice(1).map((e) => e.getAttribute("aria-label")) } : null,
      hues: sws.map((e) => ({ title: e.title, label: e.getAttribute("aria-label") })) };
  }, win);
}
/** What the table says for the icons and colours, read in the page in its language: the English key's pair, else the English. */
const tableSays = (page, keys) => page.evaluate((list) => list.map((k) => window.STUDIO_T.T(k)), keys);

/* ---- the motion: what runs on the page right after a press, read from the Web Animations the page holds, and sampled -------------- */
/* Each animation on a copy, a window or the dim is paused at its first frame, its middle and its last, its box and opacity read, and
   left running where it was; the windows' boxes before the press and once it has settled, and the button's, are read beside them. */
const ANIMS = String.raw`(sel, act) => new Promise((ok) => {
  const b = document.querySelector(sel);
  if (!b) { ok({ missing: sel }); return; }
  const rect = (el) => { if (!el || !el.getClientRects().length) return null; const r = el.getBoundingClientRect();
    return { l: r.left, t: r.top, w: r.width, h: r.height, op: +getComputedStyle(el).opacity }; };
  const wins = () => { const o = {}; document.querySelectorAll("#eds .edw").forEach((w) => { if (!w.hidden && w.getClientRects().length) o[w.id] = rect(w); }); return o; };
  const nameOf = (el) => el ? (el.id || (el.classList.contains("ed-ghost") ? "ghost" : el.className)) : "";
  const before = wins(), fab0 = rect(document.querySelector("#discEds"));
  b.click();
  const read = () => document.getAnimations().map((a) => {
    const t = a.effect && a.effect.getTiming ? a.effect.getTiming() : {}, el = a.effect && a.effect.target;
    const kf = a.effect && a.effect.getKeyframes ? a.effect.getKeyframes() : [];
    const props = [...new Set(kf.flatMap((k) => Object.keys(k).filter((x) => !/^(offset|easing|composite|computedOffset)$/.test(x))))].sort();
    return { on: nameOf(el), dur: t.duration, ease: t.easing, props, state: a.playState };
  });
  requestAnimationFrame(() => {
    const first = read(), sampled = {}, fab = rect(document.querySelector("#discEds")), at = wins();
    document.getAnimations().forEach((a) => {
      const el = a.effect && a.effect.target, on = nameOf(el);
      if (!el || !/^(ghost|edw-|edsDim)/.test(on)) return;
      const dur = +a.effect.getTiming().duration, was = a.currentTime, running = a.playState === "running";
      a.pause();
      a.currentTime = 0; const start = rect(el);
      a.currentTime = dur / 2; const mid = rect(el);
      a.currentTime = dur; const end = rect(el);
      a.currentTime = was;
      if (running) a.play();
      (sampled[on] = sampled[on] || []).push({ start, mid, end });
    });
    setTimeout(() => ok({ first, later: read(), sampled, before, at, fab0, fab, after: wins() }), act || 0);
  });
})`;
const anims = (page, sel, later) => page.evaluate("(" + ANIMS + ")(" + JSON.stringify(sel) + "," + (later || 0) + ")");
const has = (list, f) => (list || []).some(f);
/** A window shown with a fresh pick, pressed from the table under the dim as a script presses it. */
async function pickRow(page, id) {
  await page.evaluate((x) => document.querySelector('#main tr.pick[data-id="' + x + '"] [data-act="card-edit"]').click(), id);
  await page.waitForFunction((x) => { const w = document.querySelector('.edw[data-card="' + x + '"]'); return !!w && w.getClientRects().length > 0; }, { timeout: 8000 }, id);
  await sleep(300); await frames(page);
  return page.evaluate((x) => document.querySelector('.edw[data-card="' + x + '"]').id, id);
}
async function motion(browser, reduce) {
  const r = {}, page = await boot(browser, { reduce });
  const w1 = await pickRow(page, c1);
  r.w1 = w1;
  r.fold = await anims(page, "#" + w1 + ' .ce-fold-h[data-v="next"]');
  await sleep(400);
  r.min = await anims(page, "#" + w1 + ' [data-act="ed-min"]', 320);
  await sleep(600);
  r.back = await anims(page, "#discEds", 400);
  await sleep(300);
  await page.evaluate((w) => document.querySelector("#" + w + ' [data-act="ed-min"]').click(), w1); await sleep(500);
  const w2 = await pickRow(page, c2);
  await page.evaluate((w) => document.querySelector("#" + w + ' [data-act="ed-min"]').click(), w2); await sleep(500);
  r.show = await anims(page, "#discEds", 400);
  await sleep(300);
  if (!reduce) {
    await page.keyboard.press("Escape"); await sleep(300);
    const w3 = await pickRow(page, c3);
    await page.evaluate((w) => document.querySelector("#" + w + ' [data-act="ed-min"]').click(), w3); await sleep(500);
    await page.evaluate(() => document.querySelector("#discEds").click()); await sleep(500);
    const xs = () => page.evaluate(() => Array.from(document.querySelectorAll("#eds .edw")).filter((w) => w.getClientRects().length && !w.hidden).map((w) => {
      const x = w.querySelector(".edw-showx"), own = w.querySelector('.edw-head [data-act="ed-x"]'), wr = w.getBoundingClientRect();
      const xr = x && x.getClientRects().length ? x.getBoundingClientRect() : null, or = own ? own.getBoundingClientRect() : null;
      const mid = (r) => (r ? [r.left + r.width / 2, r.top + r.height / 2] : null);
      const hit = xr ? document.elementFromPoint(xr.left + xr.width / 2, xr.top + xr.height / 2) : null;
      const onOwn = or ? document.elementFromPoint(or.left + or.width / 2, or.top + or.height / 2) : null;
      const meets = (r, e) => { if (!r || !e || !e.getClientRects().length) return false; const b = e.getBoundingClientRect();
        return r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top; };
      const clear = ["tw-tabs", "ce-fold-v", "ce-stamp", "edw-name"].filter((c) => meets(xr, w.querySelector("." + c)));
      const small = Array.from(w.querySelectorAll(".edw-head .edw-b")).map((e) => getComputedStyle(e).visibility);
      return { win: w.id, card: w.getAttribute("data-card"), x: !!xr, size: xr ? Math.min(xr.width, xr.height) : 0,
        centre: mid(xr), own: mid(or), covers: !!onOwn && !!x && x.contains(onOwn), meets: clear, small,
        outside: !!xr && (xr.right > wr.right || xr.top < wr.top),
        name: x ? x.getAttribute("aria-label") : "", reach: !!hit && !!x && x.contains(hit) && !hit.closest("[inert]") };
    }));
    r.xs = await xs();
    r.word = await page.evaluate(() => window.STUDIO_T.T("Close this editor"));
    const shot1 = await page.evaluate(() => document.querySelector("#eds").classList.contains("show"));
    if (!plant) await shot(page, "side-by-side-x");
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

/* ---- the motion legs, as predicates over a run with motion (M) and one under reduced motion (Q), so a plant can be read by them ---- */
const centre = (r) => (r ? [r.l + r.w / 2, r.t + r.h / 2] : null);
const dist = (a, b) => (a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : Infinity);
/** A box fitted on the button: centred on it, inside it, and as wide or as tall as it. */
const fitted = (r, fab) => !!r && !!fab && dist(centre(r), centre(fab)) <= 2 && r.w <= fab.w + 2 && r.h <= fab.h + 2 && (near(r.w, fab.w, 2) || near(r.h, fab.h, 2));
const sameBox = (a, b, d) => !!a && !!b && near(a.l, b.l, d || 1) && near(a.t, b.t, d || 1) && near(a.w, b.w, d || 1) && near(a.h, b.h, d || 1);
/** A path that travels: its middle frame stands between its start and its end. */
const travels = (f) => !!f && dist(centre(f.mid), centre(f.end)) < dist(centre(f.start), centre(f.end)) - 1 && dist(centre(f.mid), centre(f.start)) > 1;
function motionLegs(D, M, Q) {
  const ease = curve(D.ease), fly = curve(D.fly), easeIs = (x) => curve(x) === ease;
  const growing = (l) => has(l, (a) => /^edw-/.test(a.on) && a.props.includes("height"));
  const legs = {};
  legs.eld10 = { ok: has(M.fold.first, (a) => /^edw-/.test(a.on) && a.props.includes("height") && a.dur === D.ms.resize && easeIs(a.ease)) && !growing(Q.fold.first),
    line: "a fold glides the window's height on the desk's resize tier (" + D.ms.resize + "ms) and curve, and not under reduced motion",
    detail: { on: M.fold.first, reduced: Q.fold.first } };
  const ghostRuns = (l) => (l || []).filter((a) => a.on === "ghost");
  const g = ((M.min.sampled || {}).ghost || [])[0], src = (M.min.before || {})[M.w1];
  const ring = (l) => has(l, (a) => a.on === "discEds" && a.dur === D.ms.celebrate && a.props.includes("boxShadow"));
  legs.eld11 = { ok: has(ghostRuns(M.min.first), (a) => a.dur === D.ms.fly && curve(a.ease) === fly && a.props.includes("transform"))
      && !!g && sameBox(g.start, src) && g.start.op === 1 && fitted(g.end, M.min.fab) && travels(g) && ring(M.min.later)
      && has(ghostRuns(Q.min.first), (a) => a.dur === D.ms.reveal && a.props.join() === "opacity") && ring(Q.min.later),
    line: "minimised, a copy leaves from the window's place and ends fitted on the button, on the desk's fly tier and E_FLY, and the button rings; reduced, the copy fades",
    detail: { runs: M.min.first, frames: g, from: src, button: M.min.fab, reduced: Q.min.first } };
  const b = ((M.back.sampled || {})[M.w1] || [])[0], rest = (M.back.after || {})[M.w1];
  legs.eld12 = { ok: has(M.back.first, (a) => a.on === M.w1 && a.dur === D.ms.fly && easeIs(a.ease) && a.props.includes("transform"))
      && !!b && fitted(b.start, M.back.fab0) && sameBox(b.end, rest, 2) && travels(b)
      && has(Q.back.first, (a) => /^edw-/.test(a.on) && a.dur === D.ms.reveal && a.props.join() === "opacity"),
    line: "brought back, the window starts fitted on the button and ends where it stands, on the fly tier and the desk's curve; reduced, it fades",
    detail: { runs: M.back.first, frames: b, rest, button: M.back.fab0, reduced: Q.back.first } };
  const dim = ((M.show.sampled || {}).edsDim || [])[0];
  const still = (R) => !has(R.show.first, (a) => /^edw-/.test(a.on)) && Object.keys(R.show.after || {}).length >= 2
    && Object.keys(R.show.after).every((k) => sameBox((R.show.at || {})[k], R.show.after[k]));
  legs.eld13 = { ok: D.winsStill && has(M.show.first, (a) => a.on === "edsDim" && a.dur === D.ms[D.dimTier] && a.ease === D.dimEase && a.props.join() === "opacity")
      && !!dim && dim.start.op === 0 && near(dim.end.op, 1, 0.02) && still(M)
      && has(Q.show.first, (a) => a.on === "edsDim" && a.props.join() === "opacity") && still(Q),
    line: "the showcase opens with only its dim fading in, on the desk's " + D.dimTier + " tier and " + D.dimEase + ", its windows still from the first frame; reduced, likewise",
    detail: { runs: M.show.first, dim, at: M.show.at, after: M.show.after, reduced: Q.show.first, desk: { tier: D.dimTier, ease: D.dimEase, still: D.winsStill } } };
  const xs = M.xs || [];
  legs.eld14 = { ok: xs.length === 3 && xs.every((x) => x.x && near(x.size, 40) && dist(x.centre, x.own) <= 1 && x.covers && x.meets.length === 0 && x.outside
      && x.small.length >= 2 && x.small.every((v) => v === "hidden")
      && x.reach && x.name === M.word) && M.afterOne.was
      && M.afterOne.show && M.afterOne.left.length === 2 && M.afterOne.left.every((x) => x.card !== xs[0].card)
      && !M.afterTwo.show && M.afterTwo.shown === 0 && M.afterTwo.count === "1",
    line: "in the showcase each window's X is 40px, centred on its own X and covering it, clear of the tabs, Content's line, the stamp and the name, the head's small controls hidden; pressed, that window alone closes, and the last but one ends the showcase",
    detail: { xs, afterOne: M.afterOne, afterTwo: M.afterTwo } };
  return legs;
}


/* ---- the dim and the corner's actions: the dim's computed animation and transition frame by frame, and a press at an action's centre -- */
const DIMREC = String.raw`(ms) => new Promise((ok) => {
  const t0 = performance.now(), out = [];
  const timing = (a) => ({ n: a.animationName || "", dur: +a.effect.getTiming().duration, ease: (a.effect.getKeyframes()[0] || {}).easing });
  const f = () => {
    const d = document.getElementById("edsDim"), g = document.querySelector(".eds-dim-gone"), h = document.getElementById("eds");
    const cs = d && d.getClientRects().length ? getComputedStyle(d) : null, gs = g ? getComputedStyle(g) : null;
    out.push({ t: Math.round(performance.now() - t0), op: cs ? +cs.opacity : null, bf: cs ? cs.backdropFilter : null,
      an: cs ? d.getAnimations().filter((a) => a.animationName).map(timing) : [],
      tr: cs ? { p: cs.transitionProperty, d: cs.transitionDuration, e: cs.transitionTimingFunction } : null,
      gone: gs ? { op: +gs.opacity, bf: gs.backdropFilter, an: g.getAnimations().map(timing) } : null,
      hidden: !h || h.hidden });
    if (performance.now() - t0 < ms) requestAnimationFrame(f); else ok(out);
  };
  requestAnimationFrame(f);
})`;
/** One act with the dim recorded from the frame before it: the frames, the first one the act's own. */
async function dimDuring(page, act, ms) {
  const rec = page.evaluate("(" + DIMREC + ")(" + (ms || 700) + ")");
  await sleep(40);
  await act();
  return rec;
}
async function dimMotion(browser, reduce) {
  const page = await boot(browser, { reduce }), r = {};
  r.open = await dimDuring(page, () => page.evaluate((x) => document.querySelector('#main tr.pick[data-id="' + x + '"] [data-act="card-edit"]').click(), c1));
  const w1 = await page.evaluate((x) => document.querySelector('.edw[data-card="' + x + '"]').id, c1);
  await sleep(300);
  r.rest = await dimDuring(page, () => page.evaluate((w) => document.querySelector("#" + w + ' [data-act="ed-min"]').click(), w1));
  await sleep(300);
  r.back = await dimDuring(page, () => page.evaluate(() => document.querySelector("#discEds").click()));
  await sleep(300);
  r.close = await dimDuring(page, () => page.evaluate((w) => document.querySelector("#" + w + ' [data-act="ed-x"]').click(), w1), 500);
  r.errors = page.__errs;
  await page.close();
  return r;
}
async function discsRun(browser) {
  const page = await boot(browser, { reduce: true }), r = {};
  const w1 = await pickRow(page, c1);
  const read = () => page.evaluate(() => ["#discPublish", "#discImport", "#discNew"].map((q) => {
    const d = document.querySelector(q), rc = d && d.getBoundingClientRect(), cs = d && getComputedStyle(d);
    const hit = rc && rc.width > 0 ? document.elementFromPoint(rc.left + rc.width / 2, rc.top + rc.height / 2) : null;
    return { q, shown: !!d && !d.hidden && cs.visibility === "visible" && rc.width > 0, hit: !!hit && (hit === d || d.contains(hit)) };
  }));
  r.discs = await read();
  const title = "#" + w1 + ' input[data-f="title"]';
  await page.click(title); await page.keyboard.type(" extra");
  r.typed = await page.evaluate((q) => document.querySelector(q).value, title);
  const at = await page.evaluate(() => { const b = document.querySelector("#discPublish").getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
  page.__calls = [];
  await page.mouse.click(at.x, at.y);
  await sleep(800);
  r.after = await page.evaluate((q) => ({ rest: document.getElementById("eds").classList.contains("rest"),
    value: (document.querySelector(q) || {}).value, count: (document.querySelector("#discEds .eb") || {}).textContent || "",
    }), title);
  r.after.planAsked = page.__calls.indexOf("publishPlan") >= 0;
  r.errors = page.__errs;
  await page.close();
  return r;
}

/** The dim's legs as predicates over the four recorded acts, with motion (M) and under reduced motion (Q). */
function dimLegs(D, M, Q, K) {
  const g = D.bg, ms = (t) => D.ms[t], sec = (x) => Math.round(parseFloat(x) * 1000);
  const shown = (l) => l.filter((f) => f.op != null);
  const mid = (l) => shown(l).filter((f) => f.op > 0.02 && f.op < 0.98).length;
  const anim = (l, name, dur, ease) => l.some((f) => f.an.some((a) => a.n === name && a.dur === dur && a.ease === ease));
  const down = (l) => { const o = shown(l).map((f) => f.op); return o.every((v, i) => !i || v <= o[i - 1] + 0.001) && o[0] === 1 && o[o.length - 1] === 0; };
  const blurred = (l) => shown(l).length > 0 && shown(l).every((f) => f.bf === g.blur);
  const goneOf = (l) => l.filter((f) => f.gone);
  const quiet = (R) => !mid(R.open) && !mid(R.rest) && !mid(R.back) && goneOf(R.close).length === 0
    && !R.open.some((f) => f.an.length) && !R.back.some((f) => f.an.length) && shown(R.rest).every((f) => f.tr && sec(f.tr.d) === 0);
  const moving = anim(M.open, "eModalBgIn", ms(g.inTier), g.inEase) && anim(M.back, "eModalBgIn", ms(g.inTier), g.inEase)
    && mid(M.open) >= 3 && mid(M.back) >= 3 && shown(M.open).pop().op === 1 && shown(M.back).pop().op === 1
    && mid(M.rest) >= 3 && down(M.rest) && shown(M.rest).some((f) => f.tr && f.tr.p === "opacity" && sec(f.tr.d) === ms(g.restTier) && f.tr.e === g.restEase)
    && goneOf(M.close).length > 0 && goneOf(M.close).some((f) => f.gone.an.some((a) => a.n === "eLeave" && a.dur === ms(g.goneTier) && a.ease === g.goneEase))
    && goneOf(M.close).every((f) => f.gone.bf === g.blur) && M.close.some((f) => f.hidden) && !M.close.slice(-1)[0].gone
    && blurred(M.open) && blurred(M.rest) && blurred(M.back);
  return { eld18: { ok: moving && quiet(Q),
    line: "the dim fades in on the desk's " + g.inTier + " tier and " + g.inEase + ", out to the button on " + g.restTier + " and " + g.restEase + ", and a copy of it fades on " + g.goneTier
      + " when the last window closes, under the desk's blur; under reduced motion it comes and goes at once",
    detail: { desk: g, moving: { open: [mid(M.open), M.open.filter((f) => f.an.length).slice(0, 1)], back: [mid(M.back)], rest: [mid(M.rest), shown(M.rest).slice(0, 2)],
      gone: goneOf(M.close).slice(0, 2), blur: shown(M.open).slice(0, 1) }, reduced: { open: mid(Q.open), rest: mid(Q.rest), back: mid(Q.back), gone: goneOf(Q.close).length } } },
    eld19: { ok: K.discs.length === 3 && K.discs.every((d) => d.shown && d.hit) && / extra$/.test(K.typed || "")
      && K.after.rest === true && / extra$/.test(K.after.value || "") && K.after.count === "1" && K.after.planAsked === true,
    line: "with an editor open Publish, Import and New reply are visible and take a press at their centre; Publish sends the editors to the button, the typing kept, and goes on",
    detail: K } };
}

const out = {};
const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox"] });
try {
  const D = deskMotion();
  const desk = { light: await deskMeasure(browser, "light"), dark: await deskMeasure(browser, "dark") };
  const dl = desk.light;
  process.stdout.write("  desk: fields " + dl.reply.fields.map((f) => f.h).join(", ") + ", title weight " + dl.reply.labs[0].weight + ", dark face " + desk.dark.reply.face
    + ", dark field " + desk.dark.reply.field + "; motion " + JSON.stringify({ fly: D.ms.fly, resize: D.ms.resize, E_FLY: D.fly, E_EASE: D.ease, dim: D.dimTier }) + "\n");
  /* THE RHYTHM, one side's: a title's middle to its field, a field to the next title's middle, Content's middle to the tabs' middle,
     one closed section to the next, the tabs' foot to the first title's middle */
  const rhythm = (r, fieldsAfter) => ({
    labToField: r.labs.map((l, i) => +(fieldsAfter[i].top - l.mid).toFixed(1)),
    fieldToLab: r.labs.slice(1).map((l, i) => +(l.mid - r.above[i + 1].bottom).toFixed(1)),
    headToTabs: +(r.tabOn.mid - r.head.mid).toFixed(1),
    rows: r.closed.slice(1).map((f, i) => +(f.top - r.closed[i].top).toFixed(1)),
    tabsToLab: +(r.labs[0].mid - r.tabs.bottom).toFixed(1) });
  const deskRhythm = rhythm(dl.reply, dl.reply.fields);
  const deskCat = { labToField: +(dl.cat.field.top - dl.cat.name.mid).toFixed(1), fieldToLab: +(dl.cat.icon.mid - dl.cat.field.bottom).toFixed(1),
    tabsToLab: +(dl.cat.name.mid - dl.cat.tabs.bottom).toFixed(1) };
  for (const theme of ["light", "dark"]) for (const lang of ["en", "pl"]) {
    const page = await boot(browser, { theme, lang });
    const r = await replyMeasure(page, await openReply(page, c1));
    await shot(page, "reply-" + theme + "-" + lang);
    if (theme === "light") {
      out["rhythm-" + lang] = rhythm(r, r.after);
      out["heights-" + lang] = { studio: r.fields.map((f) => f && f.h), resize: r.fields[2] && r.fields[2].resize };
      out["replyLabels-" + lang] = r.labs.map((x) => (x ? { w: x.weight, ink: x.ink, text: x.text } : null));
      out.replyToks = r.toks;
    }
    if (theme === "light" && lang === "en") {
      out.chips = r.chips;
      out.foldHover = { label: await hoverInk(page, '#edw-card .ce-fold-h[data-v="next"]', '#edw-card .ce-fold-h[data-v="next"] .ce-fold-k', "ink"),
        chevron: await hoverInk(page, '#edw-card .ce-fold-h[data-v="next"]', '#edw-card .ce-fold-h[data-v="next"] .tw-chev', "ink") };
      out.tabHover = await hoverInk(page, "#edw-card .tw-tab:not(.on)", null, "ink");
    }
    if (theme === "dark" && lang === "en") {
      out.darkReply = { face: r.face, field: r.field, note: r.noteBg };
      if (SHOTS) {
        await page.hover("#edw-card .tw-tab:not(.on)"); await sleep(80); await shot(page, "hover-tab-dark");
        await page.hover('#edw-card .ce-fold-h[data-v="next"]'); await sleep(80); await shot(page, "hover-section-dark");
        await page.mouse.move(2, 2);
      }
    }
    out["heads-" + lang] = { heads: r.heads, words: r.words };
    const cat = await openTag(page, "categories", shelf);
    const c = await tagMeasure(page, cat);
    if (theme === "dark" && lang === "en" && SHOTS) {
      await page.hover(cat + ' .tw-ic[data-act="tw-icon"]:not(.on):not([data-v=""])'); await sleep(80); await shot(page, "hover-icon-dark");
      await page.hover(cat + " .tw-sw:not(.on)"); await sleep(80); await shot(page, "hover-colour-dark");
      await page.mouse.move(2, 2); await sleep(60);
    }
    await shot(page, "category-" + theme + "-" + lang);
    if (theme === "light") {
      out["grid-" + lang] = c.grid;
      out["hues-" + lang] = c.hues;
      /* what the table says for each English name, read in this language's page: an icon's name is keyed " ##icon" */
      if (lang === "pl" && out["grid-en"]) out.saidPl = { icons: await tableSays(page, out["grid-en"].names.map((n) => n + " ##icon")),
        hues: await tableSays(page, out["hues-en"].map((h) => h.title)) };
    }
    if (theme === "light" && lang === "en") {
      out.catRhythm = { labToField: c.first && c.name ? +(c.name.top - c.first.mid).toFixed(1) : null,
        fieldToLab: c.name && c.iconLab ? +(c.iconLab.mid - c.name.bottom).toFixed(1) : null, tabsToLab: c.first && c.tabs ? +(c.first.mid - c.tabs.bottom).toFixed(1) : null };
      out.nameH = c.name && c.name.h;
      out.catLabels = c.labels.map((x) => ({ w: x.weight, ink: x.ink, text: x.text }));
      out.catParts = { fold: c.fold, pill: c.pill };
      out.catToks = c.toks;
      const icon = await hoverInk(page, cat + ' .tw-ic[data-act="tw-icon"]:not(.on):not([data-v=""])', null);
      const auto = await hoverInk(page, cat + ' .tw-ic[data-act="tw-icon"][data-v=""]', null, "ink");
      const sw = await hoverInk(page, cat + " .tw-sw:not(.on)", null, "border");
      const swOwn = await page.evaluate((q) => window.__box(document.querySelector(q + " .tw-sw:not(.on) i")).bg, cat);
      out.pickHover = { icon: icon.over ? { ink: icon.over.ink, bg: icon.over.bg } : null, auto, sw, swOwn };
      out.chosenLook = await chosenLook(page, cat);
    }
    if (theme === "dark" && lang === "en") out.darkCat = { face: c.face, field: c.field };
    await page.keyboard.press("Escape"); await sleep(200);
    if (lang === "en") {
      const sc = await openTag(page, "intents", scen);
      const s = await tagMeasure(page, sc);
      if (theme === "light") { out.scenLabels = s.labels.map((x) => ({ w: x.weight, ink: x.ink, text: x.text })); out.scenFold = s.fold; }
      else out.darkScen = { face: s.face, field: s.field };
      await shot(page, "scenario-" + theme + "-" + lang);
    }
    if (page.__errs.length) out.errors = (out.errors || []).concat(page.__errs.map((e) => theme + "/" + lang + ": " + e));
    await page.close();
  }
  /* the table's words for the icons, in English and in Polish, read in a page of each language */
  const dt = desk.dark.reply, dToks = dl.reply.toks, sToks = out.replyToks;
  const dr = out.darkReply || {}, dc = out.darkCat || {}, ds = out.darkScen || {};
  check("eld1", dr.face === dt.face && dr.field === dt.field && dr.note === dt.field && dc.face === dt.face && dc.field === dt.field
    && ds.face === dt.face && ds.field === dt.field && lum(dr.face) > lum(dr.field),
    "in the dark the reply, scenario and category windows' face is the desk's and their fields' ground the desk's, the face the lighter",
    { reply: dr, category: dc, scenario: ds, desk: { face: dt.face, field: dt.field } });
  const R = { en: out["rhythm-en"], pl: out["rhythm-pl"] };
  check("eld2", ["en", "pl"].every((l) => near(R[l].tabsToLab, deskRhythm.tabsToLab)) && near(out.catRhythm.tabsToLab, deskCat.tabsToLab),
    "the tabs' foot stands as far above the first field's title as the desk's", { reply: [R.en.tabsToLab, R.pl.tabsToLab], category: out.catRhythm.tabsToLab,
      desk: { reply: deskRhythm.tabsToLab, category: deskCat.tabsToLab } });
  const dH = dl.reply.fields.map((f) => f.h);
  check("eld3", ["en", "pl"].every((l) => out["heights-" + l].studio.every((h, i) => near(h, dH[i]))) && near(out.nameH, dl.cat.field.h)
    && /vertical|both/.test(out["heights-en"].resize || ""),
    "Title, Text and Note, and a category's Name, start at the desk's heights, and the Note grows by its corner",
    { reply: [out["heights-en"], out["heights-pl"]], name: out.nameH, desk: { reply: dH, name: dl.cat.field.h } });
  const dLab = dl.reply.labs[0];
  const titled = (l, toks) => !!l && l.w === dLab.weight && sameRole(dLab.ink, dToks, l.ink, toks);
  check("eld4", out["replyLabels-en"].every((l) => titled(l, sToks)) && out["replyLabels-pl"].every((l) => titled(l, sToks))
    && out.catLabels.length >= 3 && out.catLabels.every((l) => titled(l, out.catToks)) && out.scenLabels.length >= 2 && out.scenLabels.every((l) => titled(l, out.catToks)),
    "the fields' titles carry the desk's title weight and role", { reply: [out["replyLabels-en"], out["replyLabels-pl"]], category: out.catLabels, scenario: out.scenLabels,
      desk: { weight: dLab.weight, ink: dLab.ink, roles: rolesOf(dLab.ink, dToks) } });
  const fh = out.foldHover, dfh = dl.foldHover;
  check("eld5", sameRole(dfh.label.rest, dToks, fh.label.rest, sToks) && sameRole(dfh.label.over, dToks, fh.label.over, sToks)
    && sameRole(dfh.chevron.rest, dToks, fh.chevron.rest, sToks) && sameRole(dfh.chevron.over, dToks, fh.chevron.over, sToks),
    "a fold's heading and chevron take the desk's roles at rest and under the pointer",
    { studio: fh, desk: dfh, roles: { label: [rolesOf(dfh.label.rest, dToks), rolesOf(dfh.label.over, dToks)], chevron: [rolesOf(dfh.chevron.rest, dToks), rolesOf(dfh.chevron.over, dToks)] } });
  const th = out.tabHover, ph = out.pickHover, dsw = rgba(dl.swHover.over), ssw = rgba(ph.sw.over), own = rgba(ph.swOwn), downR = rgba(dl.cat.swOwn);
  check("eld6", sameRole(dl.tabHover.rest, dToks, th.rest, sToks) && sameRole(dl.tabHover.over, dToks, th.over, sToks)
    && !!dsw && !!downR && dsw.slice(0, 3).join() === downR.slice(0, 3).join() && dsw[3] < 1
    && !!ssw && !!own && ssw.slice(0, 3).join() === own.slice(0, 3).join() && near(ssw[3], dsw[3], 0.01),
    "under the pointer a tab takes the desk's roles, and a colour's ring takes its own colour at the desk's strength",
    { tab: th, pick: ph, desk: { tab: dl.tabHover, ring: dl.swHover.over, own: dl.cat.swOwn,
      roles: { tab: [rolesOf(dl.tabHover.rest, dToks), rolesOf(dl.tabHover.over, dToks)] } } });
  check("eld7", !out.catParts.fold && !out.catParts.pill && out.scenFold === true,
    "the category window has no fold of its replies and no pill under the tabs; the scenario's keeps its fold", { category: out.catParts, scenario: out.scenFold });
  check("eld8", out.chips === false, "the reply window lists no variables above the Note", { chips: out.chips });
  const headsOk = (h) => !!h && h.heads.some((x) => x.v === "intents" && x.k === h.words.linked) && h.heads.some((x) => x.v === "category" && x.k === h.words.parent)
    && h.words.linked !== "Linked scenarios" === (h === out["heads-pl"]);
  check("eld9", headsOk(out["heads-en"]) && headsOk(out["heads-pl"]) && out["heads-en"].words.linked === "Linked scenarios" && out["heads-en"].words.parent === "Parent category",
    "the reply window's folds read Linked scenarios and Parent category, in each language from the table", { en: out["heads-en"], pl: out["heads-pl"] });

  const DM = await dimMotion(browser, false), DQ = await dimMotion(browser, true), DK = await discsRun(browser);
  const dimL = dimLegs(D, DM, DQ, DK);
  if (ONLY === "dim") {
    for (const k of ["eld18", "eld19"]) check(k, dimL[k].ok, dimL[k].line, dimL[k].detail);
    check("eldE", !DM.errors.length && !DQ.errors.length && !DK.errors.length, "no page error", [DM.errors, DQ.errors, DK.errors]);
    await browser.close().catch(() => {}); server.close(); dropScratch(SCRATCH, "editors-like-desk");
    process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + "\n");
    process.exit(fails ? 1 : 0);
  }
  const M = await motion(browser, false), Q = await motion(browser, true);
  const legs = motionLegs(D, M, Q);
  for (const k of ["eld10", "eld11", "eld12", "eld13", "eld14"]) check(k, legs[k].ok, legs[k].line, legs[k].detail);

  const rowsOk = (rows) => rows.length >= 2 && rows.every((x) => near(x, deskRhythm.rows[0])) && deskRhythm.rows.every((x) => near(x, deskRhythm.rows[0]));
  check("eld15", ["en", "pl"].every((l) => R[l].labToField.every((x, i) => near(x, deskRhythm.labToField[i])) && R[l].fieldToLab.every((x, i) => near(x, deskRhythm.fieldToLab[i]))
      && near(R[l].headToTabs, deskRhythm.headToTabs) && rowsOk(R[l].rows))
    && near(out.catRhythm.labToField, deskCat.labToField) && near(out.catRhythm.fieldToLab, deskCat.fieldToLab),
    "the reply and category windows keep the desk editor's rhythm: title to field, field to title, Content to the tabs, section to section",
    { reply: R, category: out.catRhythm, desk: { reply: deskRhythm, category: deskCat } });
  const G = { en: out["grid-en"], pl: out["grid-pl"] }, H = { en: out["hues-en"], pl: out["hues-pl"] };
  const SP = out.saidPl || {};
  const gridOk = (g) => !!g && g.template === 13 && g.autoSpan === "span 3" && g.n >= 40 && g.rows === Math.ceil((g.n + 3) / 13) && g.cols === 13;
  const named = (g) => !!g && g.names.every((n, i) => n === g.labels[i] && n !== g.keys[i]) && new Set(g.names).size === g.n;
  check("eld16", gridOk(G.en) && gridOk(G.pl) && G.en.rows === 4 && G.pl.rows === 4 && named(G.en) && named(G.pl)
    && !!SP.icons && G.pl.names.every((n, i) => n === SP.icons[i]) && SP.icons.filter((n, i) => n !== G.en.names[i]).length >= G.en.n - 2
    && H.en.length >= 7 && H.pl.length === H.en.length && !!SP.hues && H.en.every((h, i) => h.title === h.label && H.pl[i].title === H.pl[i].label && H.pl[i].title === SP.hues[i])
    && SP.hues.filter((n, i) => n !== H.en[i].title).length >= H.en.length - 1,
    "the icons stand in 13 columns, Automatic spanning three, in four rows in English and in Polish, each icon and colour named by the table",
    { grid: G, saidPl: SP, hues: H });
  const CL = out.chosenLook, sk = out.catToks;
  const fillBg = sk["accent-soft"], markInk = sk.accent;
  const clear = (c) => { const x = rgba(c); return !!x && x[3] === 0; };
  const notFill = (x) => !!x && x.bg !== fillBg;
  const t0 = CL && CL.start.tiles, t1 = CL && CL.chosen.tiles, s1 = CL && CL.chosen.swatches;
  const ring = (x) => x.outline.startsWith("solid 2px") && x.outline.endsWith(markInk) && !!x.bg && x.bg === CL.hover.rest.tile.bg;
  check("eld17", !!CL && t0.filter((x) => x.on).length >= 2 && t0.filter((x) => x.on).some((x) => x.auto)
    && t0.every((x) => x.on ? x.bg === fillBg && x.ink === markInk : x.bg !== fillBg)
    && t1.filter((x) => x.on).length === 1 && !t1.find((x) => x.on && x.auto) && t1.filter((x) => x.bg === fillBg).length === 1
    && t1.filter((x) => x.on)[0].bg === fillBg && t1.filter((x) => x.auto).every((x) => x.bg !== fillBg)
    && s1.filter((x) => x.on).length === 1 && s1.every((x) => clear(x.bg)) && s1.filter((x) => x.on)[0].border === markInk
    && s1.filter((x) => !x.on).every((x) => clear(x.border))
    && notFill(CL.hover.tileOver) && notFill(CL.hover.autoOver) && CL.hover.tileOver.bg !== CL.hover.rest.tile.bg && CL.hover.autoOver.bg !== CL.hover.rest.auto.bg
    && CL.hover.tileOver.ink === CL.hover.rest.tile.ink && CL.hover.autoOver.ink === CL.hover.rest.auto.ink && CL.hover.tileOver.ink !== markInk
    && ring(CL.focus.tileFocus) && CL.focus.tileFocus.bg !== fillBg && CL.focus.swFocus.outline.startsWith("solid 2px") && CL.focus.swFocus.outline.endsWith(markInk)
    && clear(CL.focus.swFocus.bg),
    "only the chosen tile is filled (Automatic when chosen), a chosen colour is ringed, the pointer tints in ink and never fills, focus is a ring without fill",
    { fill: fillBg, mark: markInk, start: t0, chosen: CL && CL.chosen, hover: CL && CL.hover, focus: CL && CL.focus });
  for (const k of ["eld18", "eld19"]) check(k, dimL[k].ok, dimL[k].line, dimL[k].detail);
  check("eldE", !out.errors && !M.errors && !Q.errors && !DM.errors.length && !DQ.errors.length && !DK.errors.length, "no page error", [out.errors, M.errors, Q.errors, DM.errors, DQ.errors, DK.errors]);

  /* THE PLANTS: each swapped into the page as it is served, the motion run again, its leg read */
  if (PLANTS_OFF) PLANTS.forEach((p) => skip("plant " + p.mark + " (" + p.leg + ", ETIUDA_PLANTS=off)"));
  else {
    for (const p of PLANTS) {
      plant = Object.assign({ hit: false }, p);
      let red = false;
      try { red = !motionLegs(D, await motion(browser, false), await motion(browser, true))[p.leg].ok; } catch (e) { red = true; }
      check("plant", plant.hit && red, "plant " + p.mark + " (" + p.rel + ") turns " + p.leg + " red", { hit: plant.hit, red });
      plant = null;
    }
  }
} catch (e) {
  check("run", false, "crashed: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | "));
} finally {
  await browser.close().catch(() => {});
  server.close();
}
const EXPECTED = 20 + PLANTS.length;
check("eld0", checks + skipped === EXPECTED, "every leg ran: " + (checks + skipped) + " of " + EXPECTED);
if (!process.argv.includes("--keep")) dropScratch(SCRATCH, "editors-like-desk");
process.stdout.write("#counts checks=" + checks + " skipped=" + skipped + " failed=" + fails + " expected=" + (EXPECTED + 1) + "\n");
process.exitCode = fails ? 1 : 0;
