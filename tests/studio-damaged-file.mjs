/* A DAMAGED CATALOG FILE IS THE CATALOG'S STATE, NOT A FINDING CARD (board 1080, the ruling on Review's unmendable findings).
 *
 * gate-kind: node
 *
 *     node tests/studio-damaged-file.mjs
 *
 * The verbs are the real ones (src/studio.mjs) on invented catalogs in scratch. The first four legs read the verbs and the page's
 * own code on the stand-in (tests/page-stand-in.mjs); the rest are headless Chrome on ui/index.html and ui/app.js with a stub
 * window.STUDIO answering from the same verbs, since the focus needs a real document. Publish itself is recorded and refused.
 *   df1  a draft whose own frame the reader refuses (grew not an entry) is damaged on its open, its lint and its publish plan, and
 *        that line is no finding row; the plan answers the state and nothing more
 *   df2  a draft that no longer parses, and one that is no format 2 catalog: the lint answers damaged with no finding, and so
 *        does the plan, where it used to throw or list the runtime's lines
 *   df3  a line placed on nothing is told apart by unplacedKind: the file's identity, notes, grew, desk and hash are damage; the
 *        runtime shape and the frame Studio writes (intents, the category maps, variables, stop, tag and reply ids) are
 *        Studio's own bug; anything else (a role listed twice, the {WHO} token), and every line Studio places, is a finding
 *   df4  a stale finding, naming a reply, a category, a scenario or a variable no longer in the draft, or a commitment whose reply
 *        has gone, is no Review card and no count; a finding naming nothing stays, and so does one whose reply is there
 *   df5  en: Publish on a damaged catalog opens the state in place of the window: the designer's sentence, then Open the Archive,
 *        Open the file again and Close in that order, Close holding the focus; no list, no Leave as it is, no do-publish
 *   df6  en: and nothing is written: the draft's and the project's bytes, the share and the archive as they were, no publish sent
 *   df7  en: Open the Archive shuts it and the Archive is the page on screen
 *   df8  en: opening Review on the damaged catalog shows the same state, Close holding the focus
 *   df9  en: the status text holds "{CATALOG} · the file is damaged" with Open the Archive, which opens the Archive
 *   df10 en: the Library's Findings says "file damaged" in the status text's problem colour
 *   df11 pl: df5, df9 and df10 in the designer's Polish
 *   df12 a file damaged after it opened (the reader refuses its grew): Publish reads the plan and opens the state, the status text
 *        then holding its line
 *   df12 also presses Publish in the window wherever one opened, so a plan that lets the window open over the damage publishes
 *   df13 Open the file again, once the file reads whole on disk, reads it: the state and the status text's line go
 *   df14 each trigger the reader refuses, through Studio's own lint: the id, the rev, notes, grew and desk are damaged, no finding
 *   df15 a frame fault in what Studio writes (variables not an entry, its list not a list, stop words not a table): no finding row,
 *        the lint names it as Studio's own fault and the plan answers that state alone; the publish verb refuses it
 *   df16 the fault's details keep the frame and an id, never other text: a reply's words planted in the line are cut
 *   df17 en: Publish over Studio's own fault (a line planted in the engine's lint, carrying a reply's words) opens its state in place
 *        of the window: the designer's sentence, then Copy the details, Open the Archive and Close in that order, Close holding the
 *        focus; no list, no publish, nothing written
 *   df18 en: Copy the details puts the catalog's id and rev and the line's frame on the clipboard, none of the catalog's reply text,
 *        and the button reads "Details copied" a moment, then "Copy the details" again, with no toast
 *   df19 en: the status text holds "{CATALOG} · Studio's own error stops publishing" with Copy the details, which copies the same
 *        details and reads "Details copied" a moment at the same place and size, then its own label again
 *   df23 en: the copy moves nothing: the window and its three buttons stand where they stood before it
 *   df21 en: the fault lifted, the status text's line stays until a publish goes through and its window is closed, and is gone then
 *   df22 Studio's own edits through the page's acts (a category and a scenario renamed and deleted, a category a reply's role uses
 *        renamed, a variable a reply's text uses made, renamed and deleted, a reply retired) leave the engine's lint with no line
 *        of the file's frame, damage or Studio's own
 *   df24 a damaged draft written over by the catalogs' travel while the catalog is open: told so, the page reads it again, the
 *        damaged state goes and the status text names the kept file, with Show in folder and Close; not closed, the next start says it
 *        again; closed, it does not return
 *   df25 the same for a catalog that would not open: the page told, it opens and names the kept file
 *   df0  every leg ran; the plants (tests/plant-copy.mjs, --plants) each turn their leg red in a scratch copy
 *
 * STUDIO_DAMAGED_ONLY=<leg> runs the one group holding that leg (the plants' children); STUDIO_DAMAGED_PLANT=<mark> runs one plant.
 * STUDIO_DAMAGED_HTML=<a copy of ui/index.html beside its scripts> runs the window legs on another page.
 *
 * Exit 0 when every check holds, 1 when any fails; with no Chrome to drive, the window legs are counted skipped.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import * as S from "../src/studio.mjs";
import { LINT_FRAMES } from "../src/lint-said.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";
import * as Engine from "../src/engine.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const HTML_FILE = process.env.STUDIO_DAMAGED_HTML ? path.resolve(process.env.STUDIO_DAMAGED_HTML) : path.join(ROOT, "ui", "index.html");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "studio-damaged-file");
/* Each group's checks, so one group run alone (STUDIO_DAMAGED_ONLY) is counted whole; the plants add one check each and one more. */
const GROUPS = { verbs: ["df1", "df2", "df3", "df14", "df15", "df16"], stale: ["df4"], property: ["df22"],
  damaged: ["df5", "df6", "df7", "df8", "df9", "df10", "df11", "df12", "df13"], fault: ["df17", "df18", "df19", "df20", "df21", "df23"],
  mended: ["df24", "df25"] };
const ONLY = process.env.STUDIO_DAMAGED_ONLY || "";
const ONE_PLANT = process.env.STUDIO_DAMAGED_PLANT || "";
const groupOf = (leg) => (leg === "df0" ? "stale" : Object.keys(GROUPS).find((g) => GROUPS[g].indexOf(leg) >= 0) || "");
const runs = (g) => !ONLY || groupOf(ONLY) === g;

const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line, detail) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + (detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n"); }
}
const wire = (p) => Promise.resolve(p)
  .then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
const attempt = async (f) => { try { return await f(); } catch (e) { return { threw: String((e && e.message) || e) }; } };
const get = (P, n) => { try { return P.__get(n); } catch (e) { return undefined; } };

/* ---- the catalogs: invented words, two languages, published once ---- */
const two = (s) => { const [en, pl] = s.split("|"); return { en, pl }; };
let made = 0;
async function catalog(root, publish) {
  const name = "Harbour lamps " + (++made);
  const dir = (await S.newProject(root, name, [{ code: "en", name: "English" }, { code: "pl", name: "Polski" }])).dir;
  const shelf = (await S.addTag(dir, "shelf", two("Delivery|Dostawa"))).tag.id;
  const id = {};
  for (const [t, b] of [["Courier costs|Koszt kuriera", "Courier delivery costs 18 PLN.|Dostawa kurierem kosztuje 18 PLN."],
    ["Parcel lockers|Paczkomaty", "A locker keeps the parcel for two days.|Paczkomat trzyma paczkę przez dwa dni."]]) {
    const T2 = two(t), B2 = two(b);
    id[T2.en] = (await S.addCard(dir, shelf, T2.en, B2.en, "plain", { title: T2, body: B2 })).card.id;
  }
  const share = path.join(root, "share-" + made);
  if (publish) {
    fs.mkdirSync(share, { recursive: true });
    await S.setPublishFolder(dir, share);
    await S.publishProject(dir, { now: "2026-12-09T10:20:00.000Z" });
  }
  return { dir, name, id, shelf, share, draftAt: path.join(dir, "draft.json") };
}
/** The draft rewritten by hand with `f`, as a sync tool or an editor outside Studio would leave it. */
function damage(c, f) {
  const d = JSON.parse(fs.readFileSync(c.draftAt, "utf8"));
  f(d);
  fs.writeFileSync(c.draftAt, JSON.stringify(d, null, 1) + "\n", "utf8");
}
const GREW = (d) => { d.grew = "harbour"; };
const draftOf = (c) => JSON.parse(fs.readFileSync(c.draftAt, "utf8"));
/* Every reply text the catalogs hold, which no fault's details may carry. */
const REPLY_TEXTS = ["Courier costs", "Koszt kuriera", "Courier delivery costs 18 PLN.", "Dostawa kurierem kosztuje 18 PLN.",
  "Parcel lockers", "Paczkomaty", "A locker keeps the parcel for two days.", "Paczkomat trzyma paczkę przez dwa dni."];
/* A STUDIO-BUG LINE PLANTED IN THE ENGINE'S LINT, for the one catalog named: the module the verbs read (src/engine.mjs lint) is the
   one patched, so the line goes through the lint, the plan and the page as the engine's own would. It carries a reply's words. */
const LINT = Engine.lint(), lintReal = LINT.lintCatalog;
const PLANTED = "categoriesPl names a category that does not exist: \"" + REPLY_TEXTS[2] + "\"";
let plantedFor = null;
LINT.lintCatalog = (c, ...rest) => {
  const r = lintReal(c, ...rest);
  return plantedFor && c && c.id === plantedFor ? Object.assign({}, r, { errors: r.errors.concat([PLANTED]) }) : r;
};

/* ---- df1 to df3: the verbs ---- */
async function verbs(root) {
  const a = await catalog(root, true);
  damage(a, GREW);
  const opened = await wire(S.openProject(a.dir)), lint = await attempt(() => S.lintProject(a.dir)), plan = await wire(S.publishPlan(a.dir));
  const rowOf = (l) => ((l && l.rows) || []).filter((r) => /^grew/.test(String(r.why || "")));
  check(!opened.error && opened.lint && opened.lint.damaged === true && lint.damaged === true && !rowOf(opened.lint).length && !rowOf(lint).length
      && plan.damaged === true && !("lint" in plan) && !("next" in plan),
    "df1 a draft whose own frame the reader refuses is damaged on its open, its lint and its plan, the line no finding, the plan"
    + " the state alone", { open: opened.lint && { damaged: opened.lint.damaged, rows: rowOf(opened.lint).length }, lint: lint.threw || lint.damaged,
      plan: Object.keys(plan) });

  const b = await catalog(root, false);
  fs.writeFileSync(b.draftAt, fs.readFileSync(b.draftAt, "utf8").slice(0, 120), "utf8");
  const bl = await attempt(() => S.lintProject(b.dir)), bp = await wire(S.publishPlan(b.dir));
  const c = await catalog(root, false);
  damage(c, (d) => { d.kind = "something-else"; });
  const cl = await attempt(() => S.lintProject(c.dir)), cp = await wire(S.publishPlan(c.dir));
  check(bl.damaged === true && bl.rows && bl.rows.length === 0 && bp.damaged === true && !bp.error
      && cl.damaged === true && cl.rows && cl.rows.length === 0 && cp.damaged === true,
    "df2 a draft that no longer parses, and one that is no format 2 catalog: the lint and the plan answer damaged, with no finding",
    { cut: { lint: bl.threw || bl.damaged, plan: bp.error || bp.damaged }, kind: { lint: cl.threw || { damaged: cl.damaged, rows: (cl.rows || []).map((r) => r.why) }, plan: cp.error || cp.damaged } });

  /* Every catalog-wide frame the lint knows, filled, read against a catalog that holds what the placed ones name. */
  const fill = (frame) => frame.replace(/\{([A-Z]+)\}/g, (m, n) => (n === "FIELD" ? "grew" : n === "STATE" ? "malformed" : n === "CODE" ? "pl"
    : n === "PART" ? "key" : n === "NAME" ? "categoriesPl" : n === "K" ? "t-gone" : /^(N|A|HAVE|ALL|I|MAX|M)$/.test(n) ? "2" : "x"));
  const DAMAGE = ["notes: not a table of text by language", "notes.{CODE}: not text", "{FIELD}: not an entry", "grew.id: {STATE}, wanted the id of the catalog it grew from",
    "grew.rev: {STATE}, wanted the rev it grew from", "grew.sha: {STATE}, wanted sha256: and 64 lower-case hex characters",
    "desk.id: {STATE}, wanted k- and 16 lower-case hex characters", "desk.name: not text", "desk.{PART}: {STATE}, wanted 64 lower-case hex characters"];
  const STUDIO = ["intents.{K} length {A} != intents.{PRIMARY} length {N} (engine pads, but alignment is positional - check for a slipped row)",
    "roles.always names a category that does not exist: \"{K}\"", "roles.opener names a category that does not exist: \"{K}\"",
    "{NAME} names a category that does not exist: \"{K}\""];
  const lines = LINT_FRAMES.map(([f]) => ({ line: fill(f), want: DAMAGE.indexOf(f) >= 0 ? "damage" : STUDIO.indexOf(f) >= 0 ? "studio" : null }));
  [["id: malformed, wanted 3 to 64 of a-z, 0-9 and the hyphen", "damage"], ["rev: absent, wanted the catalog's rev, a number from 0", "damage"],
    ["hash: abc is not the hash of what the file holds", "damage"], ["catalog is not an object", "damage"], ["desk: not an entry", "damage"],
    ["variables: not an entry", "studio"], ["variables.list: not a list", "studio"], ["variables[0]: not an entry", "studio"],
    ["stop: not a table of words by language", "studio"], ["stop.pl: not a list of words", "studio"], ["tags[0].id: absent", "studio"],
    ["cards[1].id: absent", "studio"], ["categoriesPl must be an object keyed by category id", "studio"]]
    .forEach(([line, want]) => lines.push({ line, want }));
  const kind = typeof S.unplacedKind === "function" ? S.unplacedKind : null;
  const wrong = kind ? lines.filter((l) => kind(l.line) !== l.want).map((l) => [l.line.slice(0, 60), l.want, kind(l.line)]) : ["no unplacedKind"];
  check(!wrong.length && lines.length > 70,
    "df3 a line placed on nothing is damage (the file's identity, notes, grew, desk, hash), Studio's own bug (the runtime shape and"
    + " the frame Studio writes), or a finding; " + lines.length + " lines read", wrong.slice(0, 8));

  /* df14: each trigger the reader refuses, through the lint the page reads */
  const got = {};
  for (const [n, f] of [["id", (d) => { d.id = "Not An Id"; }], ["rev", (d) => { d.rev = -3; }], ["notes", (d) => { d.notes = 5; }],
    ["grew", GREW], ["desk", (d) => { d.desk = { id: "k-zz" }; }]]) {
    const t = await catalog(root, false);
    damage(t, f);
    const l = await attempt(() => S.lintProject(t.dir));
    const rows = ((l && l.rows) || []).filter((r) => r.severity === "error" || r.severity === "warning").map((r) => r.why);
    got[n] = l.threw || (l.damaged === true && !rows.length ? "damaged" : { damaged: l.damaged, rows });
  }
  check(Object.keys(got).every((k) => got[k] === "damaged"),
    "df14 the id, the rev, notes, grew and desk refused by the reader are each the file damaged, with no finding", got);

  /* df15: a frame fault in what Studio writes */
  const v = await catalog(root, true), whole = fs.readFileSync(v.draftAt), d0 = draftOf(v);
  const seen = {};
  for (const [line, f] of [["variables: not an entry", (d) => { d.variables = "harbour"; }],
    ["variables.list: not a list", (d) => { d.variables = { list: 5 }; }], ["stop: not a table of words by language", (d) => { d.stop = 5; }]]) {
    fs.writeFileSync(v.draftAt, whole);
    damage(v, f);
    const l = await attempt(() => S.lintProject(v.dir)), pl = await wire(S.publishPlan(v.dir));
    const pub = await attempt(() => S.publishProject(v.dir, { now: "2026-12-09T11:00:00.000Z" }));
    const rowed = ((l && l.rows) || []).some((r) => r.why === line);
    const sf = pl.studioFault || {};
    seen[line] = l.threw ? { lint: l.threw } : (!l.damaged && !rowed && JSON.stringify(l.studioFault) === JSON.stringify([line])
      && JSON.stringify(sf.lines) === JSON.stringify([line]) && sf.id === d0.id && sf.rev === d0.rev && !("lint" in pl) && !("next" in pl)
      && !!(pub.threw || pub.refused) ? "held" : { damaged: l.damaged, rowed, lint: l.studioFault, plan: pl.error || pl.studioFault || Object.keys(pl), pub: pub.threw || pub.refused || "published" });
  }
  fs.writeFileSync(v.draftAt, whole);
  check(Object.keys(seen).every((k) => seen[k] === "held"),
    "df15 a frame fault in what Studio writes is no finding row; the lint names it as Studio's own fault, the plan answers that state"
    + " alone with the catalog's id and rev, and the publish verb refuses it", seen);

  /* df16: the details cut what is not the frame or an id */
  const cut = typeof S.faultLines === "function" ? S.faultLines([PLANTED, "roles.always names a category that does not exist: \"t-gone\"",
    "variables: not an entry"]) : null;
  check(!!cut && REPLY_TEXTS.every((t) => cut[0].indexOf(t) < 0) && cut[0].indexOf("categoriesPl names a category that does not exist: ") === 0
      && cut[1] === "roles.always names a category that does not exist: \"t-gone\"" && cut[2] === "variables: not an entry",
    "df16 the fault's details keep the line's frame and an id, and cut a reply's words planted in it", cut);
}

/* ---- df4: the page's own reading of what waits, on the stand-in ---- */
async function stale(root) {
  const c = await catalog(root, false);
  const api = { open: (d) => wire(S.openProject(d)), projects: () => wire(S.listProjects(root)), desks: () => Promise.resolve({ error: null, desks: [] }) };
  const R = loadPage({ api, uiLang: "en" }), P = R.page;
  P.S.host = { tour: { offered: true }, langs: S.builtLangs() };
  const o = await wire(S.openProject(c.dir));
  const real = c.id["Courier costs"], shelf = c.shelf;
  const row = (why, go, extra) => Object.assign({ severity: "error", what: why, why, where: "", go, card: go && go.section === "cards" ? go.id : null }, extra || {});
  o.lint = { errors: 7, warnings: 0, awaiting: 0, suggestions: 0, rows: [
    row("reply gone", { section: "cards", id: "c-00000000000000000000000000000gone", field: "body", lang: "en" }),
    row("category gone", { section: "categories", id: "t-gone", field: "", lang: "" }),
    row("scenario gone", { section: "intents", id: "t-gone-too", field: "", lang: "" }),
    row("variable gone", { section: "variables", id: "NOSUCH", field: "", lang: "" }),
    Object.assign(row("promise gone", null), { severity: "suggestion", kind: "commitment", card: "c-00000000000000000000000000000gone", phrase: "we will" }),
    row("reply here", { section: "cards", id: real, field: "body", lang: "en" }),
    row("category here", { section: "categories", id: shelf, field: "", lang: "" }),
    row("names nothing", null)] };
  Object.assign(P.S, { open: o, screen: "project", section: "proposals", lang: "en", sel: null });
  const waiting = get(P, "reviewWaiting"), count = get(P, "reviewCount");
  const keys = waiting ? waiting().filter((x) => x.kind === "check").map((x) => x.row.why) : null;
  const n = count ? count() : null;
  const said4 = "df4 a stale finding, naming a reply, category, scenario or variable no longer in the draft or a commitment whose reply"
    + " went, is no Review card and no count; one naming nothing stays";
  check(!!keys && keys.join("|") === "reply here|category here|names nothing" && n === 3, said4, { keys, n }); /* plant:df-drop */
}

/* ---- df5 on: headless Chrome ---- */
const WAIT_MS = 8000;
async function until(page, fn, what, arg) {
  try { await page.waitForFunction(fn, { timeout: WAIT_MS, polling: "raf" }, arg); }
  catch (e) { throw new Error("waited " + WAIT_MS + " ms for " + what); }
}
async function idle(page) {
  await until(page, () => !window.__inflight, "the host calls to answer");
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}
async function boot(browser, root, dir, lang) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 900 });
  /* Reduced motion, so a landing publish draws no animation to wait out. */
  await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
  await page.exposeFunction("__real", async (name, args) => {
    if (name === "open") return wire(S.openProject(args[0]).then((o) => { o.project.teams = [{ team: "t-0123456789abcdef" }]; return o; }));
    if (name === "projects") return wire(S.listProjects(root));
    /* The Archive of the damaged catalog, as the shell lists it (shell/main.js studio:archive). */
    if (name === "archive") return wire(S.archiveTimeline(args[0]));
    /* The Library's row facts, as the shell answers them (shell/main.js studio:row-facts). */
    if (name === "rowFacts") return wire((async () => {
      const lint = await S.lintProject(args[0]);
      const findings = (lint.errors | 0) + (lint.warnings | 0);
      return { changes: await S.changesCount(args[0]), checks: findings + (lint.awaiting | 0) + (lint.suggestions | 0), findings, damaged: !!lint.damaged };
    })());
    return wire(S[name](...args));
  });
  await page.evaluateOnNewDocument((dir, lang) => {
    window.__inflight = 0;
    window.__published = [];
    window.__copied = [];
    window.__publishOk = false;
    window.__shown = [];
    window.__mended = null;
    const real = (name) => async (...args) => { window.__inflight++; try { return await window.__real(name, args); } finally { window.__inflight--; } };
    const base = {
      host: async () => ({ version: "0.1.0", uiLang: lang, tour: { offered: true, taken: true, at: 0 }, lang: lang === "en" ? "" : lang }),
      projects: real("projects"), open: real("open"), publishPlan: real("publishPlan"), changesSince: real("changesSince"), archive: real("archive"),
      rowFacts: real("rowFacts"), lintProject: real("lintProject"),
      teams: async () => ({ teams: [{ id: "t-0123456789abcdef", name: "North quay", projects: [{ id: "harbour", dir, name: "Harbour lamps" }], teammates: [] }] }),
      desks: async () => ({ error: null, desks: [] }),
      publish: async (d, o) => {
        window.__published.push(o || {});
        return window.__publishOk ? { rev: 2, edition: "2026-12-09b" } : { error: "Held by the leg: nothing is published." };
      },
      copy: async (t) => { window.__copied.push(String(t)); return { copied: true }; },
      onMaximized: () => {}, onTrayGo: () => {}, onOpenDir: () => {}, onTask: () => {},
      onTeamMoved: () => {}, onRelayLapse: () => {}, onRelaySyncNote: () => {},
      onCatalogMended: (fn) => { window.__mended = fn; },
      show: async (p) => { window.__shown.push(String(p)); return { shown: p }; }, lostRead: real("lostRead"),
    };
    window.STUDIO = new Proxy(base, {
      get(t, k) {
        if (k in t) return t[k];
        if (typeof k !== "string" || k === "then") return undefined;
        return /^on[A-Z]/.test(k) ? () => {} : async () => ({ error: null });
      },
    });
  }, dir, lang);
  page.on("pageerror", (e) => { if (process.env.STUDIO_DAMAGED_DEBUG) process.stderr.write("pageerror " + e.message + "\n"); });
  await page.goto("file:///" + HTML_FILE.replace(/\\/g, "/"), { waitUntil: "load" });
  await page.waitForSelector("#rail a", { timeout: WAIT_MS });
  await until(page, () => !document.querySelector(".e-launch-veil"), "the launch veil to lift");
  await page.evaluate(() => document.querySelector('#rail [data-act="home"][data-v="library"]').click());
  await page.waitForSelector('#main [data-act="open"]', { timeout: WAIT_MS });
  await idle(page);
  return page;
}
/** The Library's Findings cell for the one catalog, once its facts are read. */
async function checksCell(page) {
  await until(page, () => { const c = document.querySelector("#main [data-col='checks']"); return !!c && c.textContent.trim() !== ""; }, "the Findings cell to fill");
  return page.evaluate(() => {
    const c = document.querySelector("#main [data-col='checks']"), w = c.querySelector(".w") || c;
    return { said: c.textContent.replace(/\s+/g, " ").trim(), colour: getComputedStyle(w).color,
      theme: document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light" };
  });
}
async function openIt(page) {
  await page.evaluate(() => document.querySelector('#main [data-act="open"]').click());
  await until(page, () => !!document.querySelector('#rail a[data-v="proposals"]'), "the catalog to open");
  await idle(page);
}
const look = (page) => page.evaluate(() => {
  const d = document.querySelector("#dlg"), a = document.activeElement, sb = document.querySelector("#sbProblem");
  const shown = !!d && !!d.closest && !document.querySelector("#scrim").hidden;
  /* A button's label as it reads: a copy button holds its two labels in one cell, one of them hidden (ui/index.html .si-copy-l). */
  const label = (b) => { const two = b.querySelector(".si-copy-l"); const on = two ? Array.from(two.children).find((x) => getComputedStyle(x).visibility === "visible") : null;
    return (two ? (on ? on.textContent : "") : b.textContent).replace(/\s+/g, " ").trim(); };
  const box = (n) => { const r = n.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(Math.round).join(","); };
  return {
    shown,
    said: shown ? (d.textContent || "").replace(/\s+/g, " ").trim() : "",
    buttons: shown ? Array.from(d.querySelectorAll(".foot button")).map(label) : [],
    focus: a ? a.textContent.replace(/\s+/g, " ").trim() + "|" + (a.closest && a.closest("#dlg") ? "dlg" : "out") : "",
    publishes: !!document.querySelector('#dlg [data-act="do-publish"]'),
    list: !!document.querySelector("#dlg #pwcList, #dlg .pwc-cnt"),
    leave: /Leave as it is|Zostaw bez zmian/.test(shown ? d.textContent : ""),
    /* The line's words, then its one button's, with what it does. */
    status: sb && !sb.hidden ? Array.from(sb.childNodes).filter((n) => n.tagName !== "BUTTON").map((n) => n.textContent).join("").replace(/\s+/g, " ").trim()
      + Array.from(sb.querySelectorAll("button")).map((b) => " [" + label(b) + "]").join("") : "",
    statusBox: sb && !sb.hidden ? Array.from(sb.querySelectorAll("button")).map(box) : [],
    statusAct: sb && !sb.hidden ? Array.from(sb.querySelectorAll("button")).map((b) => b.getAttribute("data-act")) : [],
    page: (document.querySelector("#rail a[aria-current='page']") || {}).getAttribute ? document.querySelector("#rail a[aria-current='page']").getAttribute("data-v") : "",
    published: window.__published.length,
    /* No toast is drawn for a copy: the pressed button says it. */
    toast: (() => { const u = document.querySelector("#undo"); return !!u && !u.hidden; })(),
    /* Where the window and each of its buttons stand. */
    rects: shown ? [d].concat(Array.from(d.querySelectorAll(".foot button"))).map(box) : [],
    theme: document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light",
  };
});
/** A press on what `sel` names, where it stands; a page without it is left as it is, and the checks after read that. */
async function press(page, sel) {
  /* Confirm takes no press for its window's first second. */
  if (/do-publish/.test(sel)) await new Promise((r) => setTimeout(r, 1100));
  const there = await page.evaluate((s) => { const b = document.querySelector(s); if (b) b.click(); return !!b; }, sel);
  await idle(page);
  return there;
}
const bytes = (f) => (fs.existsSync(f) ? fs.readFileSync(f).toString("base64") : null);
const listing = (d) => (fs.existsSync(d) ? fs.readdirSync(d).sort().join(",") : null);
/* The status text's problem colour in each theme (ui/index.html .sbar .bad). */
const PROBLEM = { light: "rgb(163, 74, 8)", dark: "rgb(245, 166, 35)" };
/* A copy button reads its second label for this long (ui/settings-and-signin.js COPIED_MS), then its own again. */
const COPIED_WAIT_MS = 2000;
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const WORDS = {
  en: { s1: "This catalog's file is damaged, so it cannot be published.", s2: "Restore a revision from the Archive, or open the file again.",
    b: ["Open the Archive", "Open the file again", "Close"], line: " · the file is damaged", cell: "file damaged" },
  pl: { s1: "Plik tego katalogu jest uszkodzony, więc nie można go opublikować.", s2: "Należy przywrócić wydanie z Archiwum albo ponownie otworzyć plik.",
    b: ["Otwórz Archiwum", "Otwórz plik ponownie", "Zamknij"], line: " · plik jest uszkodzony", cell: "plik uszkodzony" },
};
const stateHolds = (x, w) => x.shown && x.said.indexOf(w.s1) >= 0 && x.said.indexOf(w.s2) >= 0 && x.buttons.join("|") === w.b.join("|")
  && x.focus === w.b[2] + "|dlg" && !x.publishes && !x.list && !x.leave;

async function windows(browser, root) {
  /* df5 to df10: a catalog damaged before Studio opened it, alone in its folder of catalogs */
  const rootA = path.join(root, "a"), rootB = path.join(root, "b");
  [rootA, rootB].forEach((r) => fs.mkdirSync(r, { recursive: true }));
  const c = await catalog(rootA, true);
  damage(c, GREW);
  let page = await boot(browser, rootA, c.dir, "en");
  const cell = await checksCell(page);
  check(cell.said === WORDS.en.cell && cell.colour === PROBLEM[cell.theme],
    "df10 en: the Library's Findings says \"file damaged\" in the status text's problem colour", cell);
  await openIt(page);
  const was = { draft: bytes(c.draftAt), project: bytes(path.join(c.dir, "project.json")), share: listing(c.share), archive: listing(path.join(c.dir, "archive")) };
  await press(page, "#discPublish");
  const x5 = await look(page);
  /* Publish in the window, wherever a window opened over the damage: the press a person would make. */
  await press(page, '#dlg [data-act="do-publish"]');
  x5.published = (await look(page)).published;
  check(stateHolds(x5, WORDS.en),
    "df5 en: Publish opens the state in place of the window, the designer's sentence and Open the Archive, Open the file again and"
    + " Close in that order, Close holding the focus, with no list, no Leave as it is and no publish", x5);
  const now = { draft: bytes(c.draftAt), project: bytes(path.join(c.dir, "project.json")), share: listing(c.share), archive: listing(path.join(c.dir, "archive")) };
  check(JSON.stringify(now) === JSON.stringify(was) && x5.published === 0,
    "df6 en: and nothing is written: the draft, the project, the share and the archive as they were, no publish sent",
    { same: Object.keys(was).filter((k) => was[k] === now[k]), published: x5.published });
  if (x5.shown && x5.buttons.length) await press(page, '#dlg [data-act="dmg-archive"]');
  const x7 = await look(page);
  check(x5.shown && !x7.shown && x7.page === "archive",
    "df7 en: Open the Archive shuts it and the Archive is the page on screen", { shown: x7.shown, page: x7.page });
  await press(page, '#rail a[data-v="proposals"]');
  const x8 = await look(page);
  check(stateHolds(x8, WORDS.en), "df8 en: opening Review on the damaged catalog shows the same state, Close holding the focus", x8);
  if (x8.shown) await press(page, '#dlg [data-act="cover-close"]');
  const x9 = await look(page);
  const statusOk = x9.status === c.name + WORDS.en.line + " [" + WORDS.en.b[0] + "]" && x9.statusAct.join() === "dmg-archive";
  if (x9.statusAct.length) await press(page, '#sbProblem [data-act="dmg-archive"]');
  const x9b = await look(page);
  check(!x9.shown && statusOk && x9b.page === "archive",
    "df9 en: the status text holds \"" + c.name + WORDS.en.line + "\" with Open the Archive, which opens the Archive",
    { status: x9.status, acts: x9.statusAct, page: x9b.page });
  await page.close();

  /* df11: the same in Polish */
  page = await boot(browser, rootA, c.dir, "pl");
  const pcell = await checksCell(page);
  await openIt(page);
  await press(page, "#discPublish");
  const p5 = await look(page);
  if (p5.shown) await press(page, '#dlg [data-act="cover-close"]');
  const p9 = await look(page);
  check(stateHolds(p5, WORDS.pl) && p9.status === c.name + WORDS.pl.line + " [" + WORDS.pl.b[0] + "]" && pcell.said === WORDS.pl.cell
      && pcell.colour === PROBLEM[pcell.theme],
    "df11 pl: the state, the status text's line and Findings in the designer's Polish", { p5, status: p9.status, cell: pcell });
  await page.close();

  /* df12 and df13: a file damaged after it opened, then mended on disk */
  const d = await catalog(rootB, true);
  page = await boot(browser, rootB, d.dir, "en");
  await openIt(page);
  const whole = fs.readFileSync(d.draftAt);
  damage(d, GREW);
  await press(page, "#discPublish");
  const x12 = await look(page);
  await press(page, '#dlg [data-act="do-publish"]');
  x12.published = (await look(page)).published;
  check(stateHolds(x12, WORDS.en) && x12.status === d.name + WORDS.en.line + " [" + WORDS.en.b[0] + "]" && x12.published === 0,
    "df12 a file damaged after it opened: Publish reads the plan and opens the state, the status text then holding its line;"
    + " nothing is published", x12);
  fs.writeFileSync(d.draftAt, whole);
  if (x12.shown) await press(page, '#dlg [data-act="dmg-reopen"]');
  const x13 = await look(page);
  check(x12.shown && !x13.shown && x13.status === "" && x13.published === 0,
    "df13 Open the file again, once the file reads whole, reads it: the state and the status text's line go", { shown: x13.shown, status: x13.status });
  await page.close();
}

/* ---- df17 to df21: Studio's own fault at Publish, headless Chrome ---- */
const FAULT = {
  en: { s: ["Studio made a mistake in this catalog's draft, so it cannot be published.", "Nothing was changed.",
    "Copy the details to report the fault, or restore a revision from the Archive."],
  b: ["Copy the details", "Open the Archive", "Close"], line: " · Studio's own error stops publishing", copied: "Details copied" },
  pl: { s: ["Studio popełniło błąd w szkicu tego katalogu, więc nie można go opublikować.", "Nic nie zmieniono.",
    "Należy skopiować szczegóły, żeby zgłosić błąd, albo przywrócić wydanie z Archiwum."],
  b: ["Skopiuj szczegóły", "Otwórz Archiwum", "Zamknij"], line: " · błąd Studia wstrzymuje publikację", copied: "Skopiowano szczegóły" },
};
const faultHolds = (x, w) => x.shown && w.s.every((t) => x.said.indexOf(t) >= 0) && x.buttons.join("|") === w.b.join("|")
  && x.focus === w.b[2] + "|dlg" && !x.publishes && !x.list && !x.leave;
const filesOf = (c) => ({ draft: bytes(c.draftAt), project: bytes(path.join(c.dir, "project.json")), share: listing(c.share),
  archive: listing(path.join(c.dir, "archive")) });
const copiedOf = (page) => page.evaluate(() => window.__copied.slice());
/** The clipboard's text holds the catalog's id and rev and the line's frame, and none of its reply text. */
const detailsHold = (t, d) => typeof t === "string" && t.indexOf(d.id) >= 0 && new RegExp("\\brev\\W+" + d.rev + "\\b").test(t)
  && t.indexOf("categoriesPl names a category that does not exist") >= 0 && REPLY_TEXTS.every((r) => t.indexOf(r) < 0);

async function faults(browser, root) {
  const rootC = path.join(root, "c");
  fs.mkdirSync(rootC, { recursive: true });
  const c = await catalog(rootC, true), d = draftOf(c);
  plantedFor = d.id;
  let page = await boot(browser, rootC, c.dir, "en");
  await openIt(page);
  const was = filesOf(c);
  await press(page, "#discPublish");
  const x = await look(page);
  await press(page, '#dlg [data-act="do-publish"]');
  x.published = (await look(page)).published;
  check(faultHolds(x, FAULT.en) && JSON.stringify(filesOf(c)) === JSON.stringify(was) && x.published === 0,
    "df17 en: Publish over Studio's own fault opens its state in place of the window: the designer's sentence, then Copy the details,"
    + " Open the Archive and Close in that order, Close holding the focus; no list, no publish, nothing written", x);
  await press(page, '#dlg [data-act="fault-copy"]');
  const y = await look(page), clip = await copiedOf(page);
  await pause(COPIED_WAIT_MS);
  const y2 = await look(page);
  check(clip.length === 1 && detailsHold(clip[0], d) && y.shown && y.buttons[0] === FAULT.en.copied && !y.toast
      && y2.buttons[0] === FAULT.en.b[0],
    "df18 en: Copy the details puts the catalog's id and rev and the line's frame on the clipboard, none of its reply text, and"
    + " the button reads \"Details copied\" a moment, then \"Copy the details\" again; no toast", { clip, now: y.buttons, later: y2.buttons, toast: y.toast });
  check(x.rects.length === 4 && JSON.stringify(y.rects) === JSON.stringify(x.rects),
    "df23 en: the copy moves nothing: the window and its three buttons stand where they stood", { before: x.rects, after: y.rects });
  if (y.shown) await press(page, '#dlg [data-act="cover-close"]');
  const z = await look(page);
  const zOk = !z.shown && z.status === c.name + FAULT.en.line + " [" + FAULT.en.b[0] + "]" && z.statusAct.join() === "fault-copy";
  if (z.statusAct.length) await press(page, '#sbProblem [data-act="fault-copy"]');
  const z2 = await look(page), clip2 = await copiedOf(page);
  await pause(COPIED_WAIT_MS);
  const z3 = await look(page);
  check(zOk && clip2.length === 2 && clip2[1] === clip2[0] && z2.status === c.name + FAULT.en.line + " [" + FAULT.en.copied + "]" && !z2.toast
      && JSON.stringify(z2.statusBox) === JSON.stringify(z.statusBox) && z3.status === z.status,
    "df19 en: the status text holds \"" + c.name + FAULT.en.line + "\" with Copy the details, which copies the same details and"
    + " reads \"Details copied\" a moment at the same place and size, then its own label again",
    { status: z.status, acts: z.statusAct, copies: clip2.length, now: z2.status, later: z3.status, box: [z.statusBox, z2.statusBox] });

  /* df21: the fault lifted; the line stays until a publish goes through and its window is closed */
  plantedFor = null;
  await press(page, "#discPublish");
  const w = await look(page);
  await page.evaluate(() => { window.__publishOk = true; });
  await press(page, '#dlg [data-act="do-publish"]');
  /* The window stays open over the landed publish until Close, the one press that ends it here, and the line is read after it. */
  const up = (await look(page)).shown, closed = await press(page, '#dlg [data-act="cover-close"]');
  await until(page, () => !document.querySelector("#scrim") || document.querySelector("#scrim").hidden, "the publish window to close").catch(() => null);
  await idle(page);
  const w2 = await look(page);
  check(w.shown && w.publishes && up && closed && !w2.shown && w.status === c.name + FAULT.en.line + " [" + FAULT.en.b[0] + "]" && w2.published === 1 && w2.status === "",
    "df21 en: the fault lifted, the status text's line stays until a publish goes through and its window is closed, and is gone then",
    { window: w.publishes, up, closed, shown: w2.shown, before: w.status, published: w2.published, after: w2.status, w2: process.env.STUDIO_DAMAGED_DEBUG ? w2 : null });
  await page.close();

  /* df20: the same in Polish */
  const rootD = path.join(root, "d");
  fs.mkdirSync(rootD, { recursive: true });
  const c2 = await catalog(rootD, true), d2 = draftOf(c2);
  plantedFor = d2.id;
  page = await boot(browser, rootD, c2.dir, "pl");
  await openIt(page);
  await press(page, "#discPublish");
  const p = await look(page);
  await press(page, '#dlg [data-act="fault-copy"]');
  const p2 = await look(page), pclip = await copiedOf(page);
  if (p2.shown) await press(page, '#dlg [data-act="cover-close"]');
  const p3 = await look(page);
  plantedFor = null;
  check(faultHolds(p, FAULT.pl) && p2.buttons[0] === FAULT.pl.copied && pclip.length === 1 && detailsHold(pclip[0], d2)
      && p3.status === c2.name + FAULT.pl.line + " [" + FAULT.pl.b[0] + "]",
    "df20 pl: the state, the copied label and the status text's line in the designer's Polish", { p, now: p2.buttons, status: p3.status });
  await page.close();
}

/* ---- df22: Studio's own edits leave no frame line, on the stand-in ---- */
/* The pinned engine's variables module as the page loads it (tests/variables-page.mjs engineVars). */
function engineVars() {
  const mod = (f, names) => new Function(fs.readFileSync(path.join(Engine.PINNED, "src", "modules", f), "utf8")
    .replace(/\nexport \{[\s\S]*$/, "\n") + "\nreturn {" + names.join(",") + "};")();
  const src = fs.readFileSync(path.join(Engine.PINNED, "src", "modules", "variables.js"), "utf8");
  const names = (/\nexport \{([\s\S]*)\};?\s*$/.exec(src) || [, ""])[1].split(",").map((x) => x.trim()).filter(Boolean);
  return Object.assign(mod("variables.js", names), mod("polish.js", ["plVocative", "plGenitive", "plFirstName", "zForm"]));
}
async function property(root) {
  const c = await catalog(root, true);
  const scen = (await S.addTag(c.dir, "request", two("Tide times|Pływy"))).tag.id;
  const scen2 = (await S.addTag(c.dir, "request", two("Berth change|Zmiana miejsca"))).tag.id;
  const cat2 = (await S.addTag(c.dir, "shelf", two("Moorings|Cumowanie"))).tag.id;
  await S.saveTag(c.dir, cat2, { supporting: true });
  /* A reply that names what is edited: its category is a supporting one (a role on every desk), and its text uses {QUAY}. */
  const cat3 = (await S.addTag(c.dir, "shelf", two("Berths|Miejsca"))).tag.id;
  await S.saveTag(c.dir, cat3, { supporting: true });
  const office = (await S.addCard(c.dir, cat3, "Berth office", "Ask at {QUAY} for a berth.", "plain",
    { title: two("Berth office|Biuro portu"), body: two("Ask at {QUAY} for a berth.|Pytaj o miejsce w {QUAY}.") })).card.id;
  const via = (n) => (...a) => wire(S[n](...a));
  const api = { renameTag: via("renameTag"), saveTag: via("saveTag"), deleteTags: via("deleteTags"), saveVariables: via("saveVariables"),
    retireCards: via("retireCards"), deleteCards: via("deleteCards"), open: (dd) => wire(S.openProject(dd)),
    projects: () => wire(S.listProjects(root)), desks: () => Promise.resolve({ error: null, desks: [] }) };
  const P = loadPage({ api, uiLang: "en", vars: engineVars() }).page;
  P.S.host = { tour: { offered: true }, langs: S.builtLangs() };
  const reopen = async (section) => {
    const o = await wire(S.openProject(c.dir));
    Object.assign(P.S, { open: o, screen: "project", section: section || "cards", lang: "both", q: "", sel: null, undo: null });
  };
  /* What the engine's own lint says of the file on disk that is of its frame: damage, or Studio's own. */
  const frame = () => { const dd = draftOf(c); delete dd.hash; delete dd.sig; const r = lintReal(dd); return r.errors.concat(r.warnings).filter((l) => S.unplacedKind(l)); };
  const after = {}, landed = {};
  const step = async (name, f, done) => {
    try { await f(); } catch (e) { after[name] = ["threw " + String((e && e.message) || e)]; return; }
    after[name] = frame(); landed[name] = !!done(draftOf(c));
  };
  const tag = (dd, id) => (dd.tags || []).find((t) => t.id === id);
  await reopen("categories");
  await step("category renamed", async () => { P.queueTagSave(c.shelf, "en", "Deliveries"); P.queueTagSave(c.shelf, "pl", "Dostawy"); await P.__get("flushTag")(); },
    (dd) => JSON.stringify(tag(dd, c.shelf).label) === JSON.stringify({ en: "Deliveries", pl: "Dostawy" }));
  await step("a category a reply's role uses renamed", async () => { P.queueTagSave(cat3, "en", "Moorings and berths"); await P.__get("flushTag")(); },
    (dd) => (tag(dd, cat3).label || {}).en === "Moorings and berths" && tag(dd, cat3).supporting === true
      && ((dd.cards || []).find((x) => x.id === office) || {}).shelf === cat3);
  await reopen("intents");
  await step("scenario renamed", async () => { P.queueTagSave(scen, "en", "Tide tables"); P.queueTagSave(scen, "pl", "Tablice pływów"); await P.__get("flushTag")(); },
    (dd) => /Tide tables/.test(JSON.stringify(tag(dd, scen))));
  await reopen("variables");
  P.paint();
  const nameEl = (val) => ({ getAttribute: (k) => (k === "data-vr" ? "name" : null), value: val, parentNode: { querySelector: () => null }, insertAdjacentHTML() {} });
  const usedBy = (dd) => JSON.stringify(((dd.cards || []).find((x) => x.id === office) || {}).body || "");
  await step("variable a reply uses made", async () => { P.ACTS["vr-new"](); P.vrInput(nameEl("QUAY")); await P.flushVars(); },
    (dd) => ((dd.variables || {}).list || []).some((x) => x.name === "QUAY"));
  await step("variable a reply uses renamed", async () => { P.vrInput(nameEl("QUAYSIDE")); await P.flushVars(); },
    (dd) => ((dd.variables || {}).list || []).some((x) => x.name === "QUAYSIDE") && !((dd.variables || {}).list || []).some((x) => x.name === "QUAY"));
  await step("variable a reply uses deleted", async () => { P.ACTS["vr-del"](); await P.flushVars(); },
    (dd) => !((dd.variables || {}).list || []).some((x) => x.name === "QUAYSIDE") && /\{QUAY(SIDE)?\}/.test(usedBy(dd)));
  await reopen("cards");
  const lockers = c.id["Parcel lockers"];
  await step("reply retired", async () => { await P.__get("onThese")(api.retireCards, [lockers]); },
    (dd) => !!((dd.cards || []).find((x) => x.id === lockers) || {}).retired);
  await reopen("categories");
  await step("category deleted", async () => { await P.__get("tagDeleteMany")([cat2]); }, (dd) => !tag(dd, cat2));
  await reopen("intents");
  await step("scenario deleted", async () => { await P.__get("tagDeleteMany")([scen2]); }, (dd) => !tag(dd, scen2));
  await step("the last scenario deleted", async () => { await reopen("intents"); await P.__get("tagDeleteMany")([scen]); }, (dd) => !tag(dd, scen));
  const l = await attempt(() => S.lintProject(c.dir));
  check(Object.keys(after).length === 10 && Object.keys(after).every((k) => !after[k].length && landed[k]) && !l.damaged && !(l.studioFault || []).length,
    "df22 Studio's own edits through the page's acts (a category and a scenario renamed and deleted, a category a reply's role uses"
    + " renamed, a variable a reply's text uses made, renamed and deleted, a reply retired) each land and leave the engine's lint"
    + " with no line of the file's frame",
    { after: Object.keys(after).filter((k) => after[k].length || !landed[k]).map((k) => [k, after[k], landed[k]]), lint: l.threw || { damaged: l.damaged, fault: l.studioFault } });
}

/* ---- df24 and df25: the catalogs' travel wrote over a damaged draft ---- */
const KEPT = "draft.earlier-2026-01-08T09-00-00-000Z.json";
const keptLine = (name) => name + " \u00b7 the damaged file was replaced without the latest changes. The damaged one is kept as " + KEPT + ". [Show in folder] [Close]";
/* The disk as a mend leaves it (src/catalog-travel.cjs): the draft whole, project.json naming the kept file; then the shell's word. */
async function mendOnDisk(page, c, whole) {
  fs.writeFileSync(c.draftAt, whole);
  const at = path.join(c.dir, "project.json");
  fs.writeFileSync(at, JSON.stringify(Object.assign(JSON.parse(fs.readFileSync(at, "utf8")), { lost: KEPT }), null, 1) + "\n");
  await page.evaluate((dir) => { if (window.__mended) window.__mended(dir); }, c.dir);
  await pause(300);
  await idle(page);
}
async function mends(browser, root) {
  const rootE = path.join(root, "e"), rootF = path.join(root, "f2");
  [rootE, rootF].forEach((r) => fs.mkdirSync(r, { recursive: true }));
  const c = await catalog(rootE, true), whole = fs.readFileSync(c.draftAt);
  let page = await boot(browser, rootE, c.dir, "en");
  await openIt(page);
  damage(c, GREW);
  await press(page, "#discPublish");
  await press(page, '#dlg [data-act="cover-close"]');
  const before = await look(page);
  await mendOnDisk(page, c, whole);
  const after = await look(page);
  await press(page, '#sbProblem [data-act="lost-show"]');
  const shown = await page.evaluate(() => window.__shown.slice());
  /* Studio closed before the line was: the next start says it again. */
  await page.close();
  page = await boot(browser, rootE, c.dir, "en");
  await openIt(page);
  const again = await look(page);
  await page.evaluate(() => { const b = document.querySelector('#sbProblem [data-act="lost-close"]'); if (b) b.click(); });
  await idle(page);
  const closed = await look(page);
  await press(page, '#rail a[data-v="archive"]');
  await press(page, '#rail a[data-v="cards"]');
  const later = await look(page);
  await page.close();
  page = await boot(browser, rootE, c.dir, "en");
  await openIt(page);
  const next = await look(page);
  check(before.status.indexOf(WORDS.en.line) >= 0 && after.status === keptLine(c.name) && shown.join() === path.join(c.dir, KEPT)
      && again.status === keptLine(c.name) && closed.status === "" && later.status === "" && next.status === "",
    "df24 en: a damaged draft written over while open: the page reads the catalog again and names the kept file, with Show in folder"
    + " and Close, again at the next start until it is closed",
    { before: before.status, after: after.status, shown, again: again.status, closed: closed.status, later: later.status, next: next.status });
  await page.close();

  const d = await catalog(rootF, true), good = fs.readFileSync(d.draftAt);
  page = await boot(browser, rootF, d.dir, "en");
  await openIt(page);
  await press(page, '[data-act="to-projects"]');
  await press(page, '[data-act="home"][data-v="library"]');
  fs.writeFileSync(d.draftAt, good.subarray(0, 40));
  await press(page, '[data-act="to-project"]');
  const shut = await page.evaluate(() => document.querySelector("#main").textContent);
  await mendOnDisk(page, d, good);
  const open = await look(page);
  check(/is damaged and cannot be read/.test(shut) && open.status === keptLine(d.name),
    "df25 en: a catalog that would not open for a damaged draft opens once it is written over, and names the kept file",
    { shut: shut.slice(0, 120), status: open.status });
  await page.close();
}

/* ---- the plants: each line replaced in a scratch copy turns its leg red (tests/plant-copy.mjs) ---- */
const NOTHING = '  "(?!)",';
const PLANTS = [
  { mark: "dmg-identity", leg: "df14", rel: "src/studio.mjs", line: NOTHING },
  { mark: "dmg-unwritten", leg: "df14", rel: "src/studio.mjs", line: NOTHING },
  { mark: "dmg-hash", leg: "df3", rel: "src/studio.mjs", line: NOTHING },
  { mark: "dmg-parse", leg: "df2", rel: "src/studio.mjs", line: "  catch (e) { throw e; }" },
  { mark: "dmg-format", leg: "df2", rel: "src/studio.mjs", line: "    || false;" },
  { mark: "dmg-verdict", leg: "df6", rel: "src/studio.mjs", line: "  const damaged = false;" },
  { mark: "dmg-plan", leg: "df12", rel: "src/studio.mjs", line: "  void 0;" },
  { mark: "unplaced-kind", leg: "df3", rel: "src/studio.mjs", line: "  return null;" },
  { mark: "fault-plan", leg: "df17", rel: "src/studio.mjs", line: "  void 0;" },
  { mark: "fault-scrub", leg: "df16", rel: "src/studio.mjs", line: "  return (lines || []).map(String);" },
  { mark: "dmg-close-focus", leg: "df5", rel: "ui/app.js", line: "      || null" },
  { mark: "finding-gone", leg: "df4", rel: "ui/app.js", line: "    return false;" },
  { mark: "df-drop", leg: "df0", rel: "tests/studio-damaged-file.mjs", line: "  void 0;" },
].filter((pl) => !ONE_PLANT || pl.mark === ONE_PLANT);

async function main() {
  const t0 = Date.now();
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  let browser = null;
  const windowed = ["damaged", "fault", "mended"].filter(runs);
  try {
    if (runs("verbs")) await verbs(path.join(SCRATCH, "verbs"));
    if (runs("stale")) await stale(path.join(SCRATCH, "stale"));
    if (runs("property")) await property(path.join(SCRATCH, "property"));
    if (windowed.length && !executablePath) {
      windowed.forEach((g) => { skipped += GROUPS[g].length; });
      process.stdout.write("  SKIP the window legs: no Chrome browser found to drive\n");
    } else if (windowed.length) {
      browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
      if (runs("damaged")) await windows(browser, root);
      if (runs("fault")) await faults(browser, path.join(root, "f"));
      if (runs("mended")) await mends(browser, path.join(root, "m"));
    }
  } catch (e) {
    asserted++; failed++;
    process.stdout.write("  FAIL threw: " + (e && e.stack ? e.stack : e) + "\n");
  } finally {
    if (browser) await browser.close();
    dropScratch(SCRATCH, "tests/studio-damaged-file.mjs");
  }
  const want = Object.keys(GROUPS).filter(runs).reduce((n, g) => n + GROUPS[g].length, 0);
  check(asserted + skipped === want, "df0 every leg ran: " + (asserted + skipped) + " of " + want);
  if (!ONLY) {
    copyPlants({ root: ROOT, self: SELF, label: "studio-damaged-file", onlyVar: "STUDIO_DAMAGED_ONLY", plants: PLANTS, timeout: 240000,
      check: (ok, line) => check(ok, line), skip: (line) => { skipped++; process.stdout.write("  SKIP " + line + "\n"); } });
  }
  const expected = want + 1 + (ONLY ? 0 : PLANTS.length + 1);
  process.stdout.write("\n" + (asserted - failed) + " of " + asserted + " hold, " + failed + " fail, " + skipped + " skipped (" + (Date.now() - t0) + " ms)\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + expected + "\n");
  if (asserted + skipped !== expected) { process.stdout.write("  FAIL counted " + (asserted + skipped) + " of " + expected + "\n"); failed++; }
  process.exit(failed ? 1 : 0);
}
main();
