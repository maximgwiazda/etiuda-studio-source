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
 *   df10 en: the Library's Checks says "file damaged" in the status text's problem colour
 *   df11 pl: df5, df9 and df10 in the designer's Polish
 *   df12 a file damaged after it opened (it no longer parses): Publish reads the plan and opens the state, the status text then
 *        holding its line
 *   df13 Open the file again, once the file reads whole on disk, reads it: the state and the status text's line go
 *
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

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const HTML_FILE = process.env.STUDIO_DAMAGED_HTML ? path.resolve(process.env.STUDIO_DAMAGED_HTML) : path.join(ROOT, "ui", "index.html");
const SCRATCH = path.join(ROOT, "scratch", "studio-damaged-file");
const EXPECTED = 13;
const WINDOW_LEGS = 9;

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
  check(!!keys && keys.join("|") === "reply here|category here|names nothing" && n === 3,
    "df4 a stale finding, naming a reply, category, scenario or variable no longer in the draft or a commitment whose reply went,"
    + " is no Review card and no count; one naming nothing stays", { keys, n });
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
  await page.exposeFunction("__real", async (name, args) => {
    if (name === "open") return wire(S.openProject(args[0]).then((o) => { o.project.sealedTeam = "t-0123456789abcdef"; return o; }));
    if (name === "projects") return wire(S.listProjects(root));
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
    const real = (name) => async (...args) => { window.__inflight++; try { return await window.__real(name, args); } finally { window.__inflight--; } };
    const base = {
      host: async () => ({ version: "0.1.0", uiLang: lang, tour: { offered: true, taken: true, at: 0 }, lang: lang === "en" ? "" : lang }),
      projects: real("projects"), open: real("open"), publishPlan: real("publishPlan"), changesSince: real("changesSince"),
      rowFacts: real("rowFacts"), lintProject: real("lintProject"),
      teams: async () => ({ teams: [{ id: "t-0123456789abcdef", name: "North quay", projects: [{ id: "harbour", dir, name: "Harbour lamps" }], teammates: [] }] }),
      desks: async () => ({ error: null, desks: [] }),
      publish: async (d, o) => { window.__published.push(o || {}); return { error: "Held by the leg: nothing is published." }; },
      onMaximized: () => {}, onTrayGo: () => {}, onOpenDir: () => {}, onTask: () => {},
      onTeamMoved: () => {}, onRelayLapse: () => {}, onRelaySyncNote: () => {},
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
/** The Library's Checks cell for the one catalog, once its facts are read. */
async function checksCell(page) {
  await until(page, () => { const c = document.querySelector("#main [data-col='checks']"); return !!c && c.textContent.trim() !== ""; }, "the Checks cell to fill");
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
  return {
    shown,
    said: shown ? (d.textContent || "").replace(/\s+/g, " ").trim() : "",
    buttons: shown ? Array.from(d.querySelectorAll(".foot button")).map((b) => b.textContent.replace(/\s+/g, " ").trim()) : [],
    focus: a ? a.textContent.replace(/\s+/g, " ").trim() + "|" + (a.closest && a.closest("#dlg") ? "dlg" : "out") : "",
    publishes: !!document.querySelector('#dlg [data-act="do-publish"]'),
    list: !!document.querySelector("#dlg #pwcList, #dlg .pwc-cnt"),
    leave: /Leave as it is|Zostaw bez zmian/.test(shown ? d.textContent : ""),
    /* The line's words, then its one button's, with what it does. */
    status: sb && !sb.hidden ? Array.from(sb.childNodes).filter((n) => n.tagName !== "BUTTON").map((n) => n.textContent).join("").replace(/\s+/g, " ").trim()
      + Array.from(sb.querySelectorAll("button")).map((b) => " [" + b.textContent.replace(/\s+/g, " ").trim() + "]").join("") : "",
    statusAct: sb && !sb.hidden ? Array.from(sb.querySelectorAll("button")).map((b) => b.getAttribute("data-act")) : [],
    page: (document.querySelector("#rail a[aria-current='page']") || {}).getAttribute ? document.querySelector("#rail a[aria-current='page']").getAttribute("data-v") : "",
    published: window.__published.length,
  };
});
/** A press on what `sel` names, where it stands; a page without it is left as it is, and the checks after read that. */
async function press(page, sel) {
  const there = await page.evaluate((s) => { const b = document.querySelector(s); if (b) b.click(); return !!b; }, sel);
  await idle(page);
  return there;
}
const bytes = (f) => (fs.existsSync(f) ? fs.readFileSync(f).toString("base64") : null);
const listing = (d) => (fs.existsSync(d) ? fs.readdirSync(d).sort().join(",") : null);
/* The status text's problem colour in each theme (ui/index.html .sbar .bad). */
const PROBLEM = { light: "rgb(163, 74, 8)", dark: "rgb(245, 166, 35)" };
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
    "df10 en: the Library's Checks says \"file damaged\" in the status text's problem colour", cell);
  await openIt(page);
  const was = { draft: bytes(c.draftAt), project: bytes(path.join(c.dir, "project.json")), share: listing(c.share), archive: listing(path.join(c.dir, "archive")) };
  await press(page, "#discPublish");
  const x5 = await look(page);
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
    "df11 pl: the state, the status text's line and Checks in the designer's Polish", { p5, status: p9.status, cell: pcell });
  await page.close();

  /* df12 and df13: a file damaged after it opened, then mended on disk */
  const d = await catalog(rootB, true);
  page = await boot(browser, rootB, d.dir, "en");
  await openIt(page);
  const whole = fs.readFileSync(d.draftAt);
  fs.writeFileSync(d.draftAt, whole.subarray(0, 100));
  await press(page, "#discPublish");
  const x12 = await look(page);
  check(stateHolds(x12, WORDS.en) && x12.status === d.name + WORDS.en.line + " [" + WORDS.en.b[0] + "]",
    "df12 a file damaged after it opened: Publish reads the plan and opens the state, the status text then holding its line", x12);
  fs.writeFileSync(d.draftAt, whole);
  if (x12.shown) await press(page, '#dlg [data-act="dmg-reopen"]');
  const x13 = await look(page);
  check(x12.shown && !x13.shown && x13.status === "" && x13.published === 0,
    "df13 Open the file again, once the file reads whole, reads it: the state and the status text's line go", { shown: x13.shown, status: x13.status });
  await page.close();
}

async function main() {
  const t0 = Date.now();
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  let browser = null;
  try {
    await verbs(path.join(SCRATCH, "verbs"));
    await stale(path.join(SCRATCH, "stale"));
    if (!executablePath) { skipped += WINDOW_LEGS; process.stdout.write("  SKIP df5 to df13: no Chrome browser found to drive\n"); }
    else {
      browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
      await windows(browser, root);
    }
  } catch (e) {
    asserted++; failed++;
    process.stdout.write("  FAIL threw: " + (e && e.stack ? e.stack : e) + "\n");
  } finally {
    if (browser) await browser.close();
    dropScratch(SCRATCH, "tests/studio-damaged-file.mjs");
  }
  check(asserted + skipped === EXPECTED, "df0 every leg ran: " + (asserted + skipped) + " of " + EXPECTED);
  process.stdout.write("\n" + (asserted - failed) + " of " + asserted + " hold, " + failed + " fail, " + skipped + " skipped (" + (Date.now() - t0) + " ms)\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + (EXPECTED + 1) + "\n");
  process.exit(failed ? 1 : 0);
}
main();
