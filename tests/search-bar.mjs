/* ONE SEARCH BAR IN EVERY TAB (the designer's notes and sheet of 15 December, and her read of the first shots), in headless Chrome.
 *
 *     node tests/search-bar.mjs            SEARCH_BAR_ONLY=<id> runs one check
 *
 * gate-kind: node
 *
 * Headless Chrome on ui/index.html with window.STUDIO stubbed, no Electron window: a press is the element's own click(), typing is the
 * value set and one input event, a key a KeyboardEvent dispatched on the element, a Tab walk and typing into a greyed control the
 * browser's own keyboard. The catalogs a press opens are real drafts made in a scratch folder by src/studio.mjs, one of them in two
 * languages, and Studio's own sample for the pages with rows. The licence's people and teams are invented.
 *
 *   sb1 the bar's row stands in the Overview, Catalogs, Team, Settings, Maintenance, Administration, New catalog and a catalog's pages,
 *       one bar each, at one place and height, with its eraser, saying what it searches there in the sheet's words, with no tooltip on
 *       any part of it; English and Polish
 *   sb2 on a catalog's other pages and on New catalog the bar is greyed at the sheet's --off, takes no press and no
 *       focus, and says "No search on this page"; on Replies, Scenarios, Categories, Paths, Variables, Review, Archive and Statistics
 *       it is live, and on Review it takes the caret (MOVED: Review's bar was greyed and took no focus); EN | PL is greyed, never
 *       removed, wherever pressing it changes nothing (Variables among them), and greyed it marks neither language;
 *       a Tab walk never lands on a greyed control and typing at one changes nothing; at 900px a greyed bar keeps the live bar's
 *       180px floor; English and Polish
 *   sb3 one tab is one place: Catalogs, a catalog, Settings, Maintenance and Administration each keep their words when the tab strip
 *       brings them back, and Settings when the menu does; a press that names a section (the About) clears them; a tab closed and opened
 *       again starts empty
 *   sb4 Escape clears the words with the caret kept in the bar and a second Escape leaves it, on every searchable tab: Catalogs, the
 *       Overview, Replies, Scenarios, Categories, Paths, Variables, Archive, Statistics, Review, Settings, Maintenance and Administration;
 *       the eraser clears and keeps the caret;
 *       while find and replace is open, Escape in the bar closes it and the words stay
 *   sb5 choosing a section on the left clears the words: a Settings section, a catalog's section and a Repertoire place
 *   sb6 the found page: no crumb above it (MOVED with finding 25: the tab's name stood as the crumb), the words as the heading, the results under their sections' names, nothing on the
 *       left marked, fewer rows than the whole; a section's own name brings it whole; with nothing found, the one line; in Maintenance a
 *       tile that is itself a reading is searched and one that only repeats a reading below is not, and an act row and the reset row come only on a match;
 *       English and Polish
 *   sb7 Enter in the bar opens nothing: on a greyed page, Settings, Maintenance, Administration and Catalogs, the tabs and the page in
 *       front are the same at the press and after it
 *   sb8 typing on Replies, Scenarios and Categories narrows the page to fewer rows, and words that match nothing leave none; Paths takes
 *       the words too
 *   sb9 on a found page the results under a heading are counted as shown: the Library's filters count the catalogs the words leave; a
 *       team on Administration's found page found by a member shows that member and keeps its size, a fact of the team, with the members
 *       not shown in its "more" chip, a team found by its name comes whole, and the full numbers stand when the words go (the Team page's
 *       heading is tests/team-page.mjs tp9's); on Review the kinds' counts and the lede count the things the words leave
 *   sb10 the bar says what it searches on each catalog page, each page its own words: Replies, Scenarios, Categories, Paths,
 *       Variables, Review, Archive and Statistics; English and Polish. On Variables, Archive, Statistics (Every answer) and Review typing
 *       narrows the page to fewer rows and words that match nothing leave none, the page saying so in its one line; the catalog's tab keeps
 *       the words while another tab is in front; choosing a section on the left clears them. Review's line is small and dim, at the top
 *       of its stack where the first thing would stand, as every page's is. Every answer heads its columns in the language on screen
 *       (the engine's keys desk and rev said as Team member and Revision), and Archive says its revision as the rest of Studio
 *       does ("rev 3", "wer. 3") beside the edition's dated name, as every other place shows an edition
 *
 * WHAT IT CANNOT SEE: the real window. Administration's found page and its rows are tests/administration-tab.mjs ad33 and ad33b's, the
 * Team page's member search tests/team-page.mjs tp9's. Studio's sample has no path, so sb8 proves Paths takes the words, not that it
 * narrows rows.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";
import * as Studio from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const URL_ = "file:///" + path.join(ROOT, "ui", "index.html").replace(/\\/g, "/");
const SCRATCH = path.join(ROOT, "scratch", "search-bar");
const ONLY = process.env.SEARCH_BAR_ONLY || "";
const executablePath = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
if (!executablePath) { process.stderr.write("No Chrome browser found to drive\n"); process.exit(1); }

let checks = 0, fails = 0;
function check(ok, line, detail) {
  checks++;
  if (ok) process.stdout.write("  ok   " + line + "\n");
  else { fails++; process.stdout.write("  FAIL " + line + (detail !== undefined ? ": " + JSON.stringify(detail).slice(0, 20000) : "") + "\n"); }
}
/** A check whose every flag must be exactly true; what was seen rides beside them, never among them. */
const held = (f) => Object.keys(f).length > 0 && Object.values(f).every((v) => v === true);
const on = (id) => !ONLY || ONLY === id;
/** One check run on its own: a throw is that check failing, never the end of the run. */
async function leg(id, fn) {
  if (!on(id)) return;
  try { await fn(); } catch (e) { check(false, id + " threw: " + String((e && e.message) || e).slice(0, 300)); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))));

/* The sheet's words, each tab's in English and Polish. */
const SAYS = {
  en: { catalogs: "Search catalogs", team: "Search team members", settings: "Search settings", maintenance: "Search maintenance", admin: "Search people and teams",
    cards: "Search replies", intents: "Search scenarios", categories: "Search categories", paths: "Search replies by title",
    variables: "Search variables", proposals: "Search what waits", archive: "Search revisions", stats: "Search statistics",
    none: { variables: "No variable matches this search.", archive: "No revision matches this search.", stats: "Nothing in Statistics matches this search.",
      proposals: "Nothing that waits matches this search." }, off: "No search on this page", noSetting: "No setting matches this search.",
    noMaint: "Nothing in Maintenance matches this search.", settingsTab: "Settings", maintTab: "Maintenance" },
  pl: { catalogs: "Szukaj katalogów", team: "Szukaj członków zespołu", settings: "Szukaj w ustawieniach", maintenance: "Szukaj w Konserwacji", admin: "Szukaj osób i zespołów",
    cards: "Szukaj odpowiedzi", intents: "Szukaj sytuacji", categories: "Szukaj kategorii", paths: "Szukaj odpowiedzi po tytule",
    variables: "Szukaj zmiennych", proposals: "Szukaj wśród oczekujących", archive: "Szukaj wydań", stats: "Szukaj w\u00a0Statystykach",
    none: { variables: "Żadna zmienna nie pasuje do tego wyszukiwania.", archive: "Żadne wydanie nie pasuje do tego wyszukiwania.",
      stats: "Nic w\u00a0Statystykach nie pasuje do tego wyszukiwania.", proposals: "Nic z\u00a0oczekujących nie pasuje do tego wyszukiwania." },
    off: "Na tej stronie nie ma wyszukiwania", noSetting: "Żadne ustawienie nie pasuje do tego wyszukiwania.",
    noMaint: "Nic w Konserwacji nie pasuje do tego wyszukiwania.", settingsTab: "Ustawienia", maintTab: "Konserwacja" },
};

/* THE LICENCE an administrator's Studio reads: three teams, five seats, and the people the service finds for "gre". */
const P = (c) => c.repeat(32);
const ME = P("a0"), ADA = P("b1"), BEN = P("b2"), GRETA = P("c1"), NADIA = P("c4");
const LIC = { error: null, licence: { status: "active", org: "Harbour Ltd" }, by: "signin", provider: "microsoft", signIn: ["microsoft", "google"], signinOwner: true,
  signinKept: true, checkedAt: 0, administers: [{ licence: "l-1a", name: "Harbour Ltd", role: "owner", held: 5, of: 15 }], adminLicence: "l-1a" };
const SEATS = [{ person: ME, name: "Olga Nowak", address: "olga@example.test", proved: "2026-11-01", you: true, owner: true, leader: true },
  { person: ADA, name: "Ada Lark", address: "ada@example.test", proved: "2026-11-02", you: false, leader: true },
  { person: BEN, name: "Ben Moss", address: "ben@example.test", proved: "2026-11-02", you: false, leader: true },
  { person: GRETA, name: "Greta Ilves", address: "greta@example.test", proved: "2026-11-03", you: false, leader: false },
  { person: NADIA, name: "Nadia Greene", address: "nadia@example.test", proved: "2026-11-03", you: false, leader: false }];
const TEAMS = [{ team: "t-000000000000ab01", label: "Night shift", lead: ADA, size: 5, members: [{ person: GRETA, name: "Greta Ilves", address: null }, { person: P("c2"), name: "Halina Jorda", address: null }] },
  { team: "t-000000000000ab02", label: "Day shift", lead: BEN, size: 1, members: [] },
  { team: "t-000000000000ab03", label: "Returns", lead: ME, size: 2, members: [{ person: NADIA, name: "Nadia Greene", address: null }] }];
const FOUND = { gre: { people: [
  { person: GRETA, name: "Greta Ilves", address: "greta@example.test", team: { team: TEAMS[0].team, label: "Night shift" }, leader: false, you: false, coadmin: false, owner: false, code: "A1" },
  { person: NADIA, name: "Nadia Greene", address: "nadia@example.test", team: { team: TEAMS[2].team, label: "Returns" }, leader: false, you: false, coadmin: false, owner: false, code: "A2" }], more: false } };

/* THE ARCHIVE AND THE TEAM'S ANSWERS the stub hands every catalog: three revisions and three team members, all invented. */
/* An edition is the dated name a publish stamps (src/publish.mjs stampEdition): a day, and a letter for a second publish that day. */
const EDITIONS = [{ edition: "2026-11-02", rev: 1, notes: "First lamps", counts: { cards: 2 } },
  { edition: "2026-11-20", rev: 2, notes: "Winter wicks", counts: { cards: 3 } },
  { edition: "2026-11-20a", rev: 3, notes: "Brass hooks", counts: { cards: 4 } }];
/* The head is the engine's keys, as statsFor hands them; the screen says them in its language. */
const STATS = { error: null, folder: "S:/team", head: ["desk", "rev"], refused: [], views: null,
  /* as src/studio.mjs answers a row: the desk's id, the person it is matched to (the page names them in the first cell), the cells */
  rows: [{ name: "desk-north", person: "Nora North", cells: ["Desk north", "2"] }, { name: "desk-south", person: "Sam South", cells: ["Desk south", "3"] },
    { name: "desk-east", person: "Ewa East", cells: ["Desk east", "3"] }] };

async function boot(browser, o) {
  const page = await browser.newPage();
  await page.setViewport({ width: (o.size || [1280, 800])[0], height: (o.size || [1280, 800])[1] });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  await page.evaluateOnNewDocument((o, A) => {
    const lic = o.admin ? Object.assign({}, A.lic, { checkedAt: Date.now() }) : { error: null, licence: { status: "active" }, signIn: [] };
    const base = {
      host: async () => Object.assign({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, tabs: { open: [], on: "" }, signIn: ["microsoft", "google"] }, o.pl ? { lang: "pl" } : {}),
      projects: async () => ({ root: "C:/studio", projects: o.catalogs, sample: "" }),
      teams: async () => ({ teams: [] }),
      reviewCount: async () => ({ error: null, files: 0, flags: 0, findings: 0, drafts: 0 }),
      aiSettings: async () => ({ error: null, provider: "", endpoint: "", model: "" }),
      rowFacts: async () => ({ error: null, changes: 0, checks: 0, findings: 0 }),
      open: async (dir) => o.opens[dir] || { error: "no such catalog" },
      archive: async () => JSON.parse(JSON.stringify({ error: null, editions: A.editions })),
      stats: async () => JSON.parse(JSON.stringify(A.stats)),
      changesSince: async () => ({ error: null, rev: 0, list: [] }),
      licence: async () => lic, licenceCheck: async () => lic,
      licenceSeats: async () => JSON.parse(JSON.stringify({ ok: true, seats: A.seats, counts: { held: 5, of: 15 }, as: "owner", coadmins: [], lapsed: [], transfer: null })),
      licenceTeams: async () => ({ teams: JSON.parse(JSON.stringify(A.teams)), more: false }),
      licenceSeatFind: async (q) => JSON.parse(JSON.stringify(A.found[String(q).toLowerCase()] || { people: [], more: false })),
      maintenance: async () => ({ error: null, version: "0.1.0", enginePin: "abc1234", spelling: "en, pl", keyPrint: "ab12",
        health: { relay: "reachable", background: "running", lastStart: "2026-12-14 09:00", lastCrash: "not recorded" } }),
    };
    window.STUDIO = new Proxy(base, { get(t, k) {
      if (k in t) return t[k];
      if (typeof k !== "string" || k === "then") return undefined;
      return /^on[A-Z]/.test(k) ? () => {} : async () => ({ error: null });
    } });
  }, o, { lic: LIC, seats: SEATS, teams: TEAMS, found: FOUND, editions: EDITIONS, stats: STATS });
  await page.goto(URL_, { waitUntil: "load" });
  await page.waitForSelector("#rail a", { timeout: 10000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 12000 }).catch(() => {});
  await page.evaluate(() => { document.body.classList.remove("e-launch", "e-launch-out"); });
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none !important;animation:none !important}" });
  await sleep(600);
  return { page, errors };
}
/** An act run as the page runs one: a press on an element made for it and taken away after. */
async function act(page, name, attrs) {
  await page.evaluate((name, attrs) => {
    const b = document.createElement("button");
    b.setAttribute("data-act", name);
    Object.keys(attrs || {}).forEach((k) => b.setAttribute(k, attrs[k]));
    b.style.cssText = "position:fixed;left:-99px;top:-99px";
    document.body.appendChild(b); b.click(); b.remove();
  }, name, attrs || {});
  await sleep(600);
}
const press = async (page, sel) => { const ok = await page.evaluate((s) => { const e = document.querySelector(s); if (e) e.click(); return !!e; }, sel); await sleep(500); return ok; };
/** Types into the bar as a person does: the caret in it, the value set and one input event. */
async function type(page, words) {
  await page.evaluate((w) => { const q = document.querySelector("#chrome #q"); q.focus(); q.value = w; q.dispatchEvent(new Event("input", { bubbles: true })); }, words);
  await sleep(500);
}
const key = async (page, k) => { await page.evaluate((k) => { const t = document.activeElement || document.body;
  t.dispatchEvent(new KeyboardEvent("keydown", { key: k, code: k, bubbles: true, cancelable: true })); }, k); await sleep(300); };
/** The bar as it stands: how many, its words, what it says, whether it takes a press, where it is, its eraser and any tooltip. */
const bar = (page) => page.evaluate(() => {
  const bars = document.querySelectorAll("#chrome [data-bar]"), b = bars[0], q = b && b.querySelector("#q"), x = b && b.querySelector(".qclr");
  const r = q ? q.getBoundingClientRect() : null;
  return { n: bars.length, row: !document.querySelector("#chrome").hidden && !document.querySelector("#topline").hidden, value: q ? q.value : null,
    said: q ? q.placeholder : null, disabled: q ? q.disabled : null, tab: q ? q.tabIndex : null, opacity: b ? getComputedStyle(b).opacity : null,
    eraser: !!x && !!x.querySelector("svg"), x: r ? Math.round(r.left) : null, top: r ? Math.round(r.top) : null, h: r ? Math.round(r.height) : null,
    focused: document.activeElement === q, titles: b ? [b].concat(Array.from(b.querySelectorAll("*"))).filter((e) => e.hasAttribute("title")).length : -1 };
});
/** EN | PL in the row as it stands: absent, live or greyed, which part it marks, and whether any part takes the keyboard. */
const langSeg = (page) => page.evaluate(() => {
  const s = document.querySelector("#chrome .seg.langs");
  if (!s) return { here: false };
  const spans = Array.from(s.querySelectorAll("span"));
  return { here: true, off: s.classList.contains("off"), opacity: getComputedStyle(s).opacity, events: getComputedStyle(s).pointerEvents,
    acts: spans.filter((x) => x.hasAttribute("data-act")).length, stops: spans.filter((x) => x.tabIndex >= 0).length, parts: spans.length,
    marked: spans.filter((x) => x.classList.contains("on") || x.getAttribute("aria-checked") === "true").length };
});
const found = (page) => page.evaluate(() => {
  const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
  const main = document.querySelector("#main");
  return { crumb: t(main.querySelector(".sx-page .sx-crumb")), words: t(main.querySelector("[data-found-words]")),
    heads: Array.from(main.querySelectorAll(".sx-page .sx-group h3, .mt-sec h3")).map(t), rows: main.querySelectorAll(".sx-page .sx-row").length,
    mtRows: main.querySelectorAll(".mt-row:not(.mt-act)").length, mtActs: Array.from(main.querySelectorAll(".mt-act .k b")).map(t), tiles: Array.from(main.querySelectorAll(".mt-h b")).map(t),
    mtFirst: main.querySelector(".mt-sec") ? main.querySelector(".mt-sec").querySelectorAll(".mt-row:not(.mt-act)").length : 0, reset: !!main.querySelector("#mtResetRow"),
    none: t(main.querySelector(".sx-none")), noCrumb: !main.querySelector("[data-found-words]") || !main.querySelector("[data-found-words]").previousElementSibling, marked: document.querySelectorAll(".sx-nav a.on, .sx-nav a[aria-current=\"page\"]").length };
});
/** The tabs and the page in front: what an Enter that opened something would change. */
const front = (page) => page.evaluate(() => ({ tabs: document.querySelectorAll("#tabs .tab").length,
  on: ((document.querySelector("#tabs .tab.on") || {}).textContent || "").trim(), cover: !!document.querySelector(".cover:not([hidden]), #cover:not(:empty)"),
  value: (document.querySelector("#chrome #q") || {}).value }));
/** The rows a catalog page draws, by the row's own menu marker. */
const rowsOn = (page) => page.evaluate(() => document.querySelectorAll("#main [data-ctx]").length);

async function main() {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects"), sampleRoot = path.join(SCRATCH, "sample");
  fs.mkdirSync(root, { recursive: true }); fs.mkdirSync(sampleRoot, { recursive: true });
  const EN = [{ code: "en", name: "English" }], TWO = [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }];
  const made = [await Studio.newProject(root, "Harbour lamps", TWO), await Studio.newProject(root, "Quay ropes", EN)];
  const seeded = await Studio.seedSample(sampleRoot, "en");
  const opens = {};
  for (const m of made) opens[m.dir] = await wire(Studio.openProject(m.dir));
  opens[seeded.dir] = await wire(Studio.openProject(seeded.dir));
  /* REVIEW'S PILE on the sample: three warnings of one kind on three replies, among every other finding of the checks (each a card of
     Review's), and one reply's title (an "Availability" reply's) tells one apart. The pinned sample holds no warning of its own (its
     findings are suggestions), so where it has none its first finding on a reply is laid as one: on that reply, on a reply titled
     Availability and on another reply a finding is on. */
  { const o = opens[seeded.dir], lint = o.lint, had = lint.rows.find((r) => r.severity === "warning");
    const one = had || Object.assign({}, lint.rows.find((r) => r.card), { severity: "warning" });
    const en = (c) => String(((c && c.title) || {}).en || "");
    const avail = had ? null : ((o.draft && o.draft.cards) || []).find((c) => /availability/i.test(en(c)) && c.id !== one.card);
    const found = Array.from(new Set(lint.rows.filter((r) => r.card && r.card !== one.card).map((r) => r.card)));
    const others = had ? found.slice(0, 2) : [avail && avail.id].concat(found.filter((id) => !avail || id !== avail.id).slice(0, 1)).filter(Boolean);
    if (!had) lint.rows.push(one);
    others.forEach((id) => lint.rows.push(Object.assign({}, one, { card: id, go: Object.assign({}, one.go, { id }) })));
    lint.warnings = (lint.warnings | 0) + others.length + (had ? 0 : 1); }
  const entry = (dir, name, langs, i) => ({ id: (opens[dir].project && opens[dir].project.id) || "c" + i, name, dir, rev: 0, editions: 0, counts: { cards: 0 }, langs,
    opened: "2026-12-01T10:00:00.000Z", edited: "2026-12-01T10:00:00.000Z" });
  const cats = [entry(made[0].dir, "Harbour lamps", ["en", "pl"], 0), entry(made[1].dir, "Quay ropes", ["en"], 1), entry(seeded.dir, "Sample catalog", ["en", "pl"], 2)];
  const [A, B, S] = cats;
  const O = { catalogs: cats, opens };
  const OA = Object.assign({ admin: true }, O);
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
  try {
    await leg("sb1", async () => {
      const f = {}, seen = {};
      for (const lang of ["en", "pl"]) {
        const w = SAYS[lang], { page, errors } = await boot(browser, Object.assign({ pl: lang === "pl" }, OA));
        const at = {};
        await act(page, "home", { "data-v": "overview" }); at.overview = await bar(page);
        await act(page, "home", { "data-v": "library" }); at.library = await bar(page);
        await act(page, "home", { "data-v": "team" }); at.team = await bar(page);
        await act(page, "to-screen", { "data-v": "settings" }); at.settings = await bar(page);
        await act(page, "to-screen", { "data-v": "maintenance" }); at.maintenance = await bar(page);
        await act(page, "to-admin"); at.admin = await bar(page);
        await act(page, "new"); at.newCatalog = await bar(page);
        await act(page, "to-project", { "data-dir": A.dir }); at.replies = await bar(page);
        await act(page, "section", { "data-v": "facts" }); at.facts = await bar(page);
        await page.close();
        const all = Object.values(at), first = at.overview;
        f[lang + "Exists"] = all.every((b) => b.n === 1 && b.row && b.value !== null);
        f[lang + "Row"] = all.every((b) => b.eraser && b.h === 41 && b.x === first.x && b.top === first.top);
        f[lang + "Says"] = at.overview.said === w.catalogs && at.library.said === w.catalogs && at.team.said === w.team && at.settings.said === w.settings
          && at.maintenance.said === w.maintenance && at.admin.said === w.admin && at.newCatalog.said === w.off && at.newCatalog.disabled === true
          && at.replies.said === w.cards && at.replies.disabled === false && at.facts.said === w.off;
        f[lang + "NoTooltip"] = all.every((b) => b.titles === 0);
        f[lang + "Clean"] = errors.length === 0;
        seen[lang] = { at, errors };
      }
      check(held(f), "sb1 the bar's row stands in the Overview, Catalogs, Team, Settings, Maintenance, Administration, New catalog and a catalog's pages, one bar"
        + " each at one place and height with its eraser, in the sheet's words, with no tooltip; English and Polish", { f, seen });
    });
    await leg("sb2", async () => {
      const f = {}, seen = {};
      const LIVE = ["cards", "intents", "categories", "paths", "variables", "proposals", "archive", "stats"], OFF = ["facts", "settings"];
      const LANG_LIVE = ["cards", "intents", "categories", "paths", "proposals"], LANG_OFF = ["facts", "variables", "archive", "stats", "settings"];
      for (const lang of ["en", "pl"]) {
        const w = SAYS[lang], { page, errors } = await boot(browser, Object.assign({ pl: lang === "pl" }, O));
        await act(page, "to-project", { "data-dir": A.dir });
        const at = {}, segs = {};
        for (const sec of LIVE.concat(OFF)) {
          await act(page, "section", { "data-v": sec });
          at[sec] = await bar(page);
          if (OFF.indexOf(sec) >= 0 || sec === "proposals") {
            /* a press on the greyed bar gives it no caret, and keys typed at it write nothing */
            const before = await page.evaluate(() => document.querySelector("#main").innerHTML.length);
            await page.evaluate(() => { const q = document.querySelector("#chrome #q"); q.click(); q.focus(); });
            await page.keyboard.type("lamp"); await sleep(200);
            const after = await bar(page), mainAfter = await page.evaluate(() => document.querySelector("#main").innerHTML.length);
            at[sec].pressed = after.focused; at[sec].typed = after.value; at[sec].mainSame = mainAfter === before;
          }
          segs[sec] = await langSeg(page);
        }
        /* A TAB WALK over a greyed page: forty presses of Tab from the top never land in the greyed bar or the greyed EN | PL. */
        await act(page, "section", { "data-v": "facts" });
        await page.evaluate(() => { if (document.activeElement) document.activeElement.blur(); });
        const landed = [];
        for (let i = 0; i < 40; i++) {
          await page.keyboard.press("Tab");
          landed.push(await page.evaluate(() => { const a = document.activeElement; return a ? !!a.closest(".qbar.off, .seg.off") : false; }));
        }
        await page.close();
        f[lang + "Off"] = OFF.every((s) => at[s].said === w.off && at[s].disabled === true && at[s].tab === -1 && at[s].opacity === "0.45" && at[s].pressed === false
          && at[s].typed === "" && at[s].mainSame === true && at[s].n === 1);
        /* MOVED: Review's bar takes the caret and the words; its stack's letters are silent while the caret is in it. */
        f[lang + "Review"] = at.proposals.said === w.proposals && at.proposals.disabled === false && at.proposals.pressed === true && at.proposals.typed === "lamp";
        f[lang + "Live"] = LIVE.every((s) => at[s].disabled === false && at[s].opacity === "1" && at[s].said !== w.off);
        f[lang + "LangLive"] = LANG_LIVE.every((s) => segs[s].here && !segs[s].off && segs[s].acts === segs[s].parts && segs[s].stops === segs[s].parts && segs[s].marked === 1);
        f[lang + "LangOff"] = LANG_OFF.every((s) => segs[s].here && segs[s].off && segs[s].opacity === "0.45" && segs[s].events === "none" && segs[s].acts === 0 && segs[s].stops === 0
          && segs[s].marked === 0);
        f[lang + "TabWalk"] = landed.length === 40 && landed.every((x) => x === false);
        f[lang + "Clean"] = errors.length === 0;
        seen[lang] = { at, segs, landed, errors };
      }
      /* A GREYED BAR KEEPS THE LIVE BAR'S FLOOR: at 900px on a catalog's Settings the greyed bar keeps 180px, as the live one on Replies. */
      const narrow = await boot(browser, Object.assign({ size: [900, 600] }, O));
      await act(narrow.page, "to-project", { "data-dir": A.dir });
      await act(narrow.page, "section", { "data-v": "settings" });
      const otherFloor = await narrow.page.evaluate(() => getComputedStyle(document.querySelector("#chrome #q")).minWidth);
      await act(narrow.page, "section", { "data-v": "cards" });
      const liveFloor = await narrow.page.evaluate(() => getComputedStyle(document.querySelector("#chrome #q")).minWidth);
      await narrow.page.close();
      f.floors = otherFloor === "180px" && liveFloor === "180px";
      f.floorsClean = narrow.errors.length === 0;
      seen.floors = { other: otherFloor, live: liveFloor };
      check(held(f), "sb2 on a catalog's other pages the bar is greyed at --off, takes no press, no focus and no typing, and says there is no"
        + " search on the page, live on Replies, Scenarios, Categories, Paths, Variables, Review, Archive and Statistics; EN | PL greyed where it changes nothing, marking neither language, never removed;"
        + " a Tab walk never lands on a greyed control; at 900px a greyed bar keeps the live bar's 180px floor; English and Polish", { f, seen });
    });
    await leg("sb3", async () => {
      const { page, errors } = await boot(browser, OA);
      const tab = (sel) => press(page, "#tabs " + sel);
      await act(page, "home", { "data-v": "library" }); await type(page, "quay");
      await act(page, "to-project", { "data-dir": A.dir }); await type(page, "lamp");
      await act(page, "to-screen", { "data-v": "settings" }); await type(page, "theme");
      await act(page, "to-screen", { "data-v": "maintenance" }); await type(page, "engine");
      await act(page, "to-admin"); await type(page, "gre"); await sleep(900);
      const back = {};
      await tab('[data-act="to-projects"]'); back.library = await bar(page);
      back.libraryRows = await page.evaluate(() => document.querySelectorAll("#main tr [data-proj]").length);
      await tab('[data-act="to-project"][data-dir="' + A.dir.replace(/\\/g, "\\\\") + '"]'); back.catalog = await bar(page);
      await tab('[data-act="to-screen"][data-v="settings"]'); back.settings = await bar(page); back.settingsPage = await found(page);
      await tab('[data-act="to-screen"][data-v="maintenance"]'); back.maintenance = await bar(page); back.maintPage = await found(page);
      await tab('[data-act="to-admin"]'); back.admin = await bar(page);
      back.adminPage = await page.evaluate(() => ({ found: !!document.querySelector("#main [data-adm-results]"), people: document.querySelectorAll("#admFound li").length }));
      /* the menu's Settings row reaches the open tab as it was left; the About names a section and clears the words */
      await act(page, "settings"); back.byMenu = await bar(page);
      await act(page, "about"); back.byAbout = await bar(page);
      /* a tab closed and opened again starts empty */
      await type(page, "theme");
      await tab('[data-act="close-screen"][data-v="settings"]');
      await act(page, "to-screen", { "data-v": "settings" }); back.settingsAgain = await bar(page);
      await act(page, "to-screen", { "data-v": "maintenance" });
      await tab('[data-act="close-screen"][data-v="maintenance"]');
      await act(page, "to-screen", { "data-v": "maintenance" }); back.maintAgain = await bar(page);
      await act(page, "to-project", { "data-dir": A.dir });
      await tab('[data-act="close-tab"][data-dir="' + A.dir.replace(/\\/g, "\\\\") + '"]');
      await act(page, "to-project", { "data-dir": A.dir }); back.catalogAgain = await bar(page);
      await act(page, "to-project", { "data-dir": B.dir }); back.other = await bar(page);
      await page.close();
      const f = { library: back.library.value === "quay" && back.libraryRows === 1, catalog: back.catalog.value === "lamp",
        settings: back.settings.value === "theme" && back.settingsPage.words === "theme", maintenance: back.maintenance.value === "engine" && back.maintPage.words === "engine",
        admin: back.admin.value === "gre" && back.adminPage.found && back.adminPage.people === 2, byMenu: back.byMenu.value === "theme", byAbout: back.byAbout.value === "",
        settingsAgain: back.settingsAgain.value === "", maintAgain: back.maintAgain.value === "", catalogAgain: back.catalogAgain.value === "", other: back.other.value === "",
        clean: errors.length === 0 };
      check(held(f), "sb3 one tab is one place: Catalogs, a catalog, Settings, Maintenance and Administration keep their words when the tab strip brings them back,"
        + " Settings when the menu does; the About, naming a section, clears them; a tab closed and opened again starts empty", { f, back, errors });
    });
    await leg("sb4", async () => {
      const f = {}, seen = {};
      const { page, errors } = await boot(browser, OA);
      /* each searchable place: how to reach it, the words, and what says the page is no longer narrowed */
      const PLACES = [
        ["library", () => act(page, "home", { "data-v": "library" }), "quay"],
        ["overview", () => act(page, "home", { "data-v": "overview" }), "quay"],
        ["cards", async () => { await act(page, "to-project", { "data-dir": S.dir }); await act(page, "section", { "data-v": "cards" }); }, "opening"],
        ["intents", () => act(page, "section", { "data-v": "intents" }), "order"],
        ["categories", () => act(page, "section", { "data-v": "categories" }), "opening"],
        ["paths", () => act(page, "section", { "data-v": "paths" }), "lamp"],
        ["variables", () => act(page, "section", { "data-v": "variables" }), "greet"],
        ["archive", () => act(page, "section", { "data-v": "archive" }), "wicks"],
        ["stats", async () => { await act(page, "section", { "data-v": "stats" }); await act(page, "stats-view", { "data-v": "every" }); }, "south"],
        ["proposals", () => act(page, "section", { "data-v": "proposals" }), "numbers"],
        ["settings", () => act(page, "to-screen", { "data-v": "settings" }), "theme"],
        ["maintenance", () => act(page, "to-screen", { "data-v": "maintenance" }), "engine"],
        ["admin", () => act(page, "to-admin"), "gre"],
      ];
      for (const [name, go, words] of PLACES) {
        await go();
        await type(page, words); await sleep(name === "admin" ? 900 : 0);
        const typed = await bar(page);
        await key(page, "Escape");
        const once = await bar(page);
        const page1 = await page.evaluate(() => ({ found: !!document.querySelector("#main [data-found-words]"), drawing: !!document.querySelector("#admOrg") }));
        await key(page, "Escape");
        const twice = await bar(page);
        f[name] = typed.value === words && once.value === "" && once.focused === true && !page1.found && twice.focused === false && twice.value === ""
          && (name !== "admin" || page1.drawing);
        seen[name] = { typed: typed.value, once, page1, twice };
      }
      /* the eraser */
      await act(page, "to-screen", { "data-v": "settings" });
      await type(page, "theme");
      await press(page, "#chrome .qclr");
      const erased = await bar(page), erasedPage = await found(page);
      f.eraser = erased.value === "" && erased.focused === true && erasedPage.words === "";
      /* find and replace open: Escape in the bar closes it, the words stay */
      await act(page, "to-project", { "data-dir": S.dir }); await act(page, "section", { "data-v": "cards" });
      await type(page, "opening");
      await act(page, "find-open");
      const findUp = await page.evaluate(() => !!document.querySelector('[data-act="find-close"]'));
      await page.evaluate(() => document.querySelector("#chrome #q").focus());
      await key(page, "Escape");
      const afterFind = await page.evaluate(() => ({ find: !!document.querySelector('[data-act="find-close"]'), value: document.querySelector("#chrome #q").value }));
      f.find = findUp && !afterFind.find && afterFind.value === "opening";
      f.clean = errors.length === 0;
      await page.close();
      check(held(f), "sb4 Escape clears the words with the caret kept and a second Escape leaves the bar, on Catalogs, the Overview, Replies, Scenarios, Categories,"
        + " Paths, Variables, Archive, Statistics, Review, Settings, Maintenance and Administration; the eraser clears keeping the caret; with find and replace open Escape closes it and the words stay", { f, seen, erased, afterFind, errors });
    });
    await leg("sb5", async () => {
      const { page, errors } = await boot(browser, O);
      const out = {};
      await act(page, "to-screen", { "data-v": "settings" }); await type(page, "theme");
      await press(page, '.sx-nav a[data-act="sx-sec"][data-v="general"]');
      out.settings = await bar(page); out.settingsPage = await found(page);
      await act(page, "to-project", { "data-dir": A.dir }); await type(page, "lamp");
      await press(page, '#rail [data-act="section"][data-v="categories"]');
      out.catalog = await bar(page);
      await act(page, "to-projects"); await act(page, "home", { "data-v": "library" }); await type(page, "quay");
      await press(page, '#rail [data-act="home"][data-v="overview"]');
      out.home = await bar(page);
      await page.close();
      const f = { settings: out.settings.value === "" && out.settingsPage.words === "", catalog: out.catalog.value === "", home: out.home.value === "", clean: errors.length === 0 };
      check(held(f), "sb5 choosing a section on the left clears the words: a Settings section, a catalog's section and a Repertoire place", { f, out, errors });
    });
    await leg("sb6", async () => {
      const f = {}, seen = {};
      for (const lang of ["en", "pl"]) {
        const w = SAYS[lang], { page, errors } = await boot(browser, Object.assign({ pl: lang === "pl" }, O));
        await act(page, "to-screen", { "data-v": "settings" });
        await press(page, '.sx-nav a[data-act="sx-all"]');
        const allRows = await page.evaluate(() => document.querySelectorAll(".sx-page .sx-row").length);
        /* a section's own page, its rows counted, then its name typed */
        await press(page, '.sx-nav a[data-act="sx-sec"][data-v="appearance"]');
        const own = await page.evaluate(() => ({ name: document.querySelector(".sx-page h2").textContent.trim(), rows: document.querySelectorAll(".sx-page .sx-row").length }));
        await type(page, own.name.toLowerCase());
        const byName = await page.evaluate((name) => { const g = Array.from(document.querySelectorAll(".sx-page .sx-group")).find((x) => (x.querySelector("h3") || {}).textContent === name);
          return g ? g.querySelectorAll(".sx-row").length : -1; }, own.name);
        const shape = await found(page);
        await type(page, "zzqqxx");
        const none = await found(page);
        /* MAINTENANCE: every page counted first, by the same classes the found page is counted by */
        await act(page, "to-screen", { "data-v": "maintenance" });
        await sleep(300);
        const whole = { rows: 0, tiles: 0, acts: 0 }, per = {};
        for (const id of ["health", "studio", "catalogs", "storage"]) {
          await press(page, '.sx-nav a[data-act="mt-page"][data-v="' + id + '"]');
          per[id] = await found(page);
          whole.rows += per[id].mtRows; whole.tiles += per[id].tiles.length; whole.acts += per[id].mtActs.length;
        }
        const head = per.studio.heads[0] || "";
        const engine = lang === "pl" ? "silnik" : "engine";
        await type(page, engine); const mt = await found(page);
        await type(page, head.toLowerCase()); const byHead = await found(page);
        await type(page, lang === "pl" ? "serwery" : "servers"); const relay = await found(page);
        await type(page, lang === "pl" ? "wczytaj ponownie" : "re-read"); const reread = await found(page);
        await type(page, lang === "pl" ? "ostatnie uruchomienie" : "last start"); const lastStart = await found(page);
        await type(page, lang === "pl" ? "resetuj" : "reset"); const reset = await found(page);
        await type(page, "zzqqxx"); const mtNone = await found(page);
        await page.close();
        /* MOVED (finding 25 of 16 December): no crumb stands above the found page's heading. */
        f[lang + "Shape"] = shape.crumb === "" && shape.noCrumb && shape.words === own.name.toLowerCase() && shape.heads.indexOf(own.name) >= 0 && shape.marked === 0;
        f[lang + "Hides"] = allRows > own.rows && shape.rows === own.rows && shape.rows < allRows;
        f[lang + "ByName"] = own.rows > 1 && byName === own.rows;
        f[lang + "None"] = none.none === w.noSetting && none.rows === 0;
        f[lang + "Maint"] = whole.rows > 1 && mt.crumb === "" && mt.noCrumb && mt.words === engine && mt.mtRows >= 1 && mt.mtRows < whole.rows && mt.tiles.length === 0 && mt.mtActs.length === 0;
        f[lang + "MaintByHead"] = per.studio.mtFirst > 1 && byHead.mtRows === per.studio.mtFirst && byHead.heads.indexOf(head) >= 0;
        f[lang + "MaintTiles"] = whole.tiles === 6 && relay.tiles.length === 1 && lastStart.tiles.length === 0 && lastStart.mtRows === 1;
        f[lang + "MaintActs"] = whole.acts === 1 && reread.mtActs.length === 1 && reset.reset && !mt.reset && !mtNone.reset;
        f[lang + "MaintNone"] = mtNone.none === w.noMaint && mtNone.mtRows === 0 && mtNone.tiles.length === 0 && mtNone.mtActs.length === 0 && !mtNone.reset;
        f[lang + "Clean"] = errors.length === 0;
        seen[lang] = { allRows, own, byName, shape, none, whole, per, mt, head, byHead, relay, reread, lastStart, reset, mtNone, errors };
      }
      check(held(f), "sb6 the found page: no crumb above it, the words as the heading, results under their sections' names, nothing on the left marked,"
        + " the rest hidden; a section's own name brings it whole; nothing found is one line; in Maintenance, across its four pages, a tile that is a reading is searched and one that"
        + " repeats a reading is not, an act row and the reset row come only on a match; English and Polish", { f, seen });
    });
    await leg("sb7", async () => {
      const f = {}, seen = {};
      const { page, errors } = await boot(browser, OA);
      const enter = async (name) => {
        const before = await front(page);
        const atPress = await page.evaluate(() => { const q = document.querySelector("#chrome #q");
          q.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true }));
          return { tabs: document.querySelectorAll("#tabs .tab").length, on: ((document.querySelector("#tabs .tab.on") || {}).textContent || "").trim() }; });
        await sleep(400);
        const after = await front(page);
        f[name] = atPress.tabs === before.tabs && atPress.on === before.on && after.tabs === before.tabs && after.on === before.on && after.cover === before.cover && after.value === before.value;
        seen[name] = { before, atPress, after };
      };
      await act(page, "to-project", { "data-dir": A.dir }); await act(page, "section", { "data-v": "facts" }); await enter("greyed");
      await act(page, "to-screen", { "data-v": "settings" }); await type(page, "theme"); await enter("settings");
      await act(page, "to-screen", { "data-v": "maintenance" }); await type(page, "engine"); await enter("maintenance");
      await act(page, "to-admin"); await type(page, "gre"); await sleep(900); await enter("admin");
      await act(page, "to-projects"); await act(page, "home", { "data-v": "library" }); await type(page, "quay"); await enter("catalogs");
      f.clean = errors.length === 0;
      await page.close();
      check(held(f), "sb7 Enter in the bar opens nothing on a greyed page, Settings, Maintenance, Administration and Catalogs: the tabs and the page in front are the same at the press and after", { f, seen, errors });
    });
    await leg("sb8", async () => {
      const f = {}, seen = {};
      const { page, errors } = await boot(browser, O);
      await act(page, "to-project", { "data-dir": S.dir });
      for (const sec of ["cards", "intents", "categories"]) {
        await act(page, "section", { "data-v": sec });
        const all = await rowsOn(page);
        /* a word from the last row's name (its first field, where the page draws one), so that row stays and rows without it go */
        const word = await page.evaluate(() => { const rows = document.querySelectorAll("#main [data-ctx]"), last = rows[rows.length - 1];
          const cell = last && last.querySelector("input.field"), said = cell ? cell.value : (last && last.innerText) || "";
          const ws = said.toLowerCase().match(/[a-z]{5,}/g) || []; return ws.sort((a, b) => b.length - a.length)[0] || ""; });
        await type(page, word); await sleep(500);
        const narrowed = await rowsOn(page);
        await type(page, "zzqqxx"); await sleep(500);
        const nothing = await rowsOn(page);
        await type(page, ""); await sleep(300);
        f[sec] = all > 1 && !!word && narrowed >= 1 && narrowed < all && nothing === 0;
        seen[sec] = { all, word, narrowed, nothing };
      }
      await act(page, "section", { "data-v": "paths" });
      await type(page, "lamp");
      const paths = await bar(page);
      f.paths = paths.value === "lamp" && paths.disabled === false;
      f.clean = errors.length === 0;
      await page.close();
      check(held(f), "sb8 typing on Replies, Scenarios and Categories narrows the page to fewer rows and words that match nothing leave none; Paths takes the words", { f, seen, errors });
    });
    await leg("sb9", async () => {
      const f = {}, seen = {};
      const { page, errors } = await boot(browser, OA);
      const pills = () => page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll("#main .lib-filters [data-v]"))
        .map((a) => [a.getAttribute("data-v"), +((a.querySelector(".num") || {}).textContent || -1)])));
      const cards = () => page.evaluate(() => Object.fromEntries(Array.from(document.querySelectorAll("#main .team-card")).map((c) => [c.getAttribute("data-label"),
        { count: ((c.querySelector(".ax-h .mono, .ax-count") || {}).textContent || "").trim(), chips: Array.from(c.querySelectorAll(".ax-pchip:not(.more)")).map((x) => x.textContent.trim()),
          more: ((c.querySelector(".ax-pchip.more") || {}).textContent || "").replace(/\s+/g, " ").trim(), text: c.innerText.replace(/\s+/g, " ") }])));
      /* the Library's filters count the catalogs the words leave, and the whole again once they go */
      await act(page, "home", { "data-v": "library" });
      seen.libAll = await pills();
      await type(page, "quay"); seen.libFound = await pills();
      await type(page, ""); seen.libBack = await pills();
      f.library = seen.libAll.all === 3 && seen.libFound.all === 1 && seen.libBack.all === 3;
      /* Administration: a team found by a member shows that member alone and keeps its size; found by its name it comes whole */
      await act(page, "to-admin"); seen.drawn = await cards();
      await type(page, "gre"); await sleep(900); seen.byMember = await cards();
      await type(page, "night"); await sleep(900); seen.byName = await cards();
      await type(page, ""); await sleep(600); seen.back = await cards();
      const names = (c) => JSON.stringify(((c || {}).chips || []).map((x) => x.replace(/\s+/g, " ").replace(/^[A-Z]{2}\s*/, "")));
      /* a team's size is a fact of the team: it stays, and the members not shown go in the drawing's own "more" chip */
      f.byMember = /team members: 5\b/.test((seen.byMember["Night shift"] || {}).text || "") && (seen.byMember["Night shift"] || {}).more === "more: 4"
        && names(seen.byMember["Night shift"]) === JSON.stringify(["Greta Ilves"])
        && /team members: 2\b/.test((seen.byMember.Returns || {}).text || "") && (seen.byMember.Returns || {}).more === "more: 1" && !seen.byMember["Day shift"];
      f.byName = /team members: 5\b/.test((seen.byName["Night shift"] || {}).text || "") && (seen.byName["Night shift"] || {}).more === "more: 3"
        && names(seen.byName["Night shift"]) === JSON.stringify(["Greta Ilves", "Halina Jorda"]);
      f.back = /team members: 5\b/.test((seen.back["Night shift"] || {}).text || "") && /team members: 2\b/.test((seen.back.Returns || {}).text || "");
      /* REVIEW: the kinds' counts and the lede count what the words leave, and the whole again once they go */
      const rv = () => page.evaluate(() => ({ lede: +((/\d+/.exec((document.querySelector("#stkLede") || {}).textContent || "") || [-1])[0]),
        kinds: Array.from(document.querySelectorAll("#stkKinds .stk-kc b")).reduce((n, b) => n + (+b.textContent || 0), 0),
        check: +((document.querySelector("#stkKinds .stk-check b") || {}).textContent || -1) }));
      await act(page, "to-project", { "data-dir": S.dir }); await act(page, "section", { "data-v": "proposals" }); await sleep(600);
      seen.rvAll = await rv();
      await type(page, "availability"); await sleep(400); seen.rvFound = await rv();
      await type(page, ""); await sleep(400); seen.rvBack = await rv();
      f.review = seen.rvAll.check >= 3 && seen.rvAll.lede === seen.rvAll.kinds && seen.rvFound.check >= 1 && seen.rvFound.check < seen.rvAll.check
        && seen.rvFound.lede === seen.rvFound.kinds && seen.rvBack.check === seen.rvAll.check && seen.rvBack.lede === seen.rvAll.lede;
      f.clean = errors.length === 0;
      await page.close();
      check(held(f), "sb9 on a found page the results under a heading are counted as shown: the Library's filters count the catalogs the words leave; a team found by"
        + " a member shows that member and keeps its size, the rest in its more chip, a team found by its name comes whole, and the numbers stand again when the words go;"
        + " on Review the kinds' counts and the lede count what the words leave", { f, seen, errors });
    });
    await leg("sb10", async () => {
      const f = {}, seen = {};
      const PAGES = ["cards", "intents", "categories", "paths", "variables", "proposals", "archive", "stats"];
      for (const lang of ["en", "pl"]) {
        const w = SAYS[lang], { page, errors } = await boot(browser, Object.assign({ pl: lang === "pl" }, O));
        await act(page, "to-project", { "data-dir": S.dir });
        const said = {};
        for (const sec of PAGES) { await act(page, "section", { "data-v": sec }); said[sec] = (await bar(page)).said; }
        /* each page's one line where the words find nothing, in the language on screen */
        const none = {};
        for (const sec of ["variables", "archive", "stats", "proposals"]) {
          await act(page, "section", { "data-v": sec });
          if (sec === "stats") await act(page, "stats-view", { "data-v": "every" });
          await sleep(300); await type(page, "zzqqxx"); await sleep(400);
          none[sec] = await page.evaluate(() => ((document.querySelector("#main [data-none]") || {}).textContent || "").trim());
          if (sec === "proposals") {
            /* Review's line where the first thing would stand: small, dim and to the left, as the other pages' */
            said.rvLine = await page.evaluate(() => { const e = document.querySelector("#stkStage [data-none]"), st = document.querySelector("#stkStage");
              if (!e || !st) return null; const r = e.getBoundingClientRect(), s = st.getBoundingClientRect(), cs = getComputedStyle(e), p = document.querySelector("#main .lede");
              return { size: parseFloat(cs.fontSize), color: cs.color, ledeColor: p ? getComputedStyle(p).color : "", align: cs.textAlign,
                left: Math.round(r.left - s.left), top: Math.round(r.top - s.top) }; });
          }
          await type(page, "");
        }
        said.none = none;
        /* Every answer's heads and Archive's revision and date, in the language on screen */
        await act(page, "section", { "data-v": "stats" }); await act(page, "stats-view", { "data-v": "every" });
        said.heads = await page.evaluate(() => Array.from(document.querySelectorAll("#main table.desks th")).map((e) => e.textContent.trim()));
        await act(page, "section", { "data-v": "archive" });
        said.arch = await page.evaluate(() => Array.from(document.querySelectorAll('#main tr[data-ctx="edition"]')).map((r) =>
          Array.from(r.querySelectorAll("td:not(.tk)")).slice(0, 2).map((d) => d.textContent.replace(/\u00a0/g, " ").trim()))); /* the tick column is not read */
        await page.close();
        f[lang + "Says"] = PAGES.every((sec) => said[sec] === w[sec]) && new Set(PAGES.map((sec) => said[sec])).size === PAGES.length;
        f[lang + "None"] = Object.keys(none).every((sec) => none[sec] === w.none[sec]);
        const rl = said.rvLine;
        f[lang + "ReviewLine"] = !!rl && rl.size <= 15 && rl.align !== "center" && rl.left < 40 && rl.top < 120 && rl.color === rl.ledeColor;
        f[lang + "Heads"] = JSON.stringify(said.heads) === JSON.stringify(lang === "pl" ? ["Członek zespołu", "Wydanie"] : ["Team member", "Revision"]);
        f[lang + "Archive"] = said.arch.length === 3 && said.arch.every((r) => (lang === "pl" ? /^wer\. \d$/ : /^rev \d$/).test(r[0]))
          && JSON.stringify(said.arch.map((r) => r[1])) === JSON.stringify(EDITIONS.map((e) => e.edition).reverse());
        f[lang + "Clean"] = errors.length === 0;
        seen[lang] = { said, errors };
      }
      /* each new page narrowed by a word from its own rows, and emptied by words that match nothing */
      const { page, errors } = await boot(browser, O);
      await act(page, "to-project", { "data-dir": S.dir });
      const COUNT = { variables: "#main .vr-list .vr-li", archive: '#main tr[data-ctx="edition"]', stats: "#main table.desks tr:not(:first-child)" };
      const NARROW = { variables: "greet", archive: "wicks", stats: "south" };
      const count = (sel) => page.evaluate((sel) => document.querySelectorAll(sel).length, sel);
      for (const sec of Object.keys(COUNT)) {
        await act(page, "section", { "data-v": sec });
        if (sec === "stats") await act(page, "stats-view", { "data-v": "every" });
        await sleep(300);
        const all = await count(COUNT[sec]);
        await type(page, NARROW[sec]); await sleep(400);
        const narrowed = await count(COUNT[sec]);
        await type(page, "zzqqxx"); await sleep(400);
        const nothing = await count(COUNT[sec]);
        const unpublished = await page.evaluate(() => /never published/.test(document.querySelector("#main").textContent));
        const line = await page.evaluate(() => Array.from(document.querySelectorAll("#main [data-none]")).map((e) => e.textContent.trim()));
        await type(page, ""); await sleep(300);
        const lineGone = await page.evaluate(() => document.querySelectorAll("#main [data-none]").length === 0);
        f[sec] = all > 1 && narrowed >= 1 && narrowed < all && nothing === 0 && !unpublished && line.length === 1 && line[0] === SAYS.en.none[sec] && lineGone;
        seen[sec] = { all, narrowed, nothing, unpublished, line, lineGone };
      }
      /* Review: the pile's things narrowed, and words that match nothing say so in one line */
      await act(page, "section", { "data-v": "proposals" }); await sleep(600);
      const lede = () => page.evaluate(() => +((/\d+/.exec((document.querySelector("#stkLede") || {}).textContent || "") || [-1])[0]));
      const rvAll = await lede();
      await type(page, "availability"); await sleep(400);
      const rvFound = await lede();
      await type(page, "zzqqxx"); await sleep(400);
      const rvNone = await page.evaluate(() => ({ n: +((/\d+/.exec((document.querySelector("#stkLede") || {}).textContent || "") || [-1])[0]),
        line: ((document.querySelector("#stkStage [data-none]") || {}).textContent || "").trim() })); /* MOVED: the line was the stack's large h2 */
      f.review = rvAll >= 3 && rvFound >= 1 && rvFound < rvAll && rvNone.n === 0 && rvNone.line === SAYS.en.none.proposals;
      seen.review = { rvAll, rvFound, rvNone };
      /* the catalog's tab keeps its words while another tab is in front, on Archive */
      await act(page, "section", { "data-v": "archive" }); await type(page, "wicks");
      await act(page, "to-project", { "data-dir": B.dir });
      const away = await bar(page);
      await press(page, '#tabs [data-act="to-project"][data-dir="' + S.dir.replace(/\\/g, "\\\\") + '"]');
      const back = await bar(page), backRows = await count(COUNT.archive);
      f.kept = away.value === "" && back.value === "wicks" && backRows === 1;
      seen.kept = { away: away.value, back: back.value, backRows };
      /* a section named on the left clears them: from Variables to Archive, from Archive to Statistics, from Statistics to Review */
      const cleared = {};
      for (const [from, to, words] of [["variables", "archive", "greet"], ["archive", "stats", "wicks"], ["stats", "proposals", "south"]]) {
        await act(page, "section", { "data-v": from }); await type(page, words);
        await press(page, '#rail [data-act="section"][data-v="' + to + '"]');
        cleared[from] = (await bar(page)).value;
      }
      f.cleared = Object.values(cleared).every((v) => v === "");
      seen.cleared = cleared;
      f.clean = errors.length === 0;
      seen.errors = errors;
      await page.close();
      check(held(f), "sb10 the bar says what it searches on each catalog page, each its own words (Replies, Scenarios, Categories, Paths, Variables, Review,"
        + " Archive, Statistics), English and Polish; on Variables, Archive, Statistics and Review typing narrows the page and words matching nothing leave"
        + " none, Review saying so; the tab keeps its words; a section chosen on the left clears them", { f, seen });
    });
  } finally {
    await browser.close();
    dropScratch(SCRATCH, "tests/search-bar.mjs");
  }
  process.stdout.write("#counts checks=" + checks + " failed=" + fails + "\n");
  process.stdout.write(fails ? "search-bar: " + fails + " of " + checks + " FAILED\n" : "search-bar: all " + checks + " checks hold\n");
  process.exit(fails ? 1 : 0);
}
main().catch((e) => { process.stderr.write(String((e && e.stack) || e) + "\n"); process.exit(2); });
