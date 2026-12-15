/* ONE SEARCH BAR IN EVERY TAB (the designer's notes and sheet of 15 December), in headless Chrome.
 *
 *     node tests/search-bar.mjs            SEARCH_BAR_ONLY=<id> runs one check
 *
 * gate-kind: node
 *
 * Headless Chrome on ui/index.html with window.STUDIO stubbed, no Electron window: a press is the element's own click(), typing is the
 * value set and one input event, a key a KeyboardEvent dispatched on the element. The catalogs a press opens are real drafts made in a
 * scratch folder by src/studio.mjs, one of them in two languages. Every word in the fixtures is invented.
 *
 *   sb1 the bar's row stands in the Overview, Catalogs, Team, Settings, Maintenance, New catalog and a catalog's Replies, one bar each,
 *       at one place and height, with its eraser, saying what it searches there in the sheet's words; English and Polish
 *   sb2 on a catalog's other pages and on New catalog the bar is greyed at the sheet's --off, takes no press and no focus, and says "No
 *       search on this page"; on Replies, Scenarios, Categories and Paths it is live; EN | PL is greyed, never removed, wherever pressing
 *       it changes nothing on the page, and live on Replies, Scenarios, Categories, Paths and Review; English and Polish
 *   sb3 each tab keeps its own words while another is in front: Catalogs, a catalog, Settings and Maintenance, each typed in turn, show
 *       their own words again when they come back, Settings and Maintenance on their found pages
 *   sb4 Escape clears the words with the caret staying in the bar; a second Escape leaves the bar; the eraser clears them and keeps the
 *       caret in the bar
 *   sb5 choosing a section on the left clears the words: a Settings section, a catalog's section and a Repertoire place
 *   sb6 the found page: the tab's name as the crumb, the words as the heading, the results under their sections' names, nothing on the
 *       left marked; a word matching a section's own name brings the whole section; with nothing found, the one line; Settings and
 *       Maintenance; English and Polish
 *
 * WHAT IT CANNOT SEE: the real window. Administration's found page is tests/administration-tab.mjs ad33's, the Team page's member search
 * tests/team-page.mjs tp9's.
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
  else { fails++; process.stdout.write("  FAIL " + line + (detail !== undefined ? ": " + JSON.stringify(detail).slice(0, 2500) : "") + "\n"); }
}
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
  en: { catalogs: "Search catalogs", team: "Search team members", settings: "Search settings", maintenance: "Search maintenance",
    replies: "Search replies, scenarios and categories", off: "No search on this page", noSetting: "No setting matches this search.",
    noMaint: "Nothing in Maintenance matches this search.", settingsTab: "Settings", maintTab: "Maintenance", readings: "Readings" },
  pl: { catalogs: "Szukaj katalogów", team: "Szukaj członków zespołu", settings: "Szukaj w ustawieniach", maintenance: "Szukaj w Konserwacji",
    off: "Na tej stronie nie ma wyszukiwania", noSetting: "Żadne ustawienie nie pasuje do tego wyszukiwania.",
    noMaint: "Nic w Konserwacji nie pasuje do tego wyszukiwania.", settingsTab: "Ustawienia", maintTab: "Konserwacja" },
};

async function boot(browser, o) {
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  await page.evaluateOnNewDocument((o) => {
    const base = {
      host: async () => Object.assign({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, tabs: { open: [], on: "" } }, o.pl ? { lang: "pl" } : {}),
      projects: async () => ({ root: "C:/studio", projects: o.catalogs, sample: "" }),
      teams: async () => ({ teams: [] }),
      reviewCount: async () => ({ error: null, files: 0, flags: 0, findings: 0, drafts: 0 }),
      aiSettings: async () => ({ error: null, provider: "", endpoint: "", model: "" }),
      rowFacts: async () => ({ error: null, changes: 0, checks: 0, findings: 0 }),
      open: async (dir) => o.opens[dir] || { error: "no such catalog" },
      archive: async () => ({ error: null, editions: [] }),
      changesSince: async () => ({ error: null, rev: 0, list: [] }),
      licence: async () => ({ error: null, licence: { status: "active" }, signIn: [] }),
      maintenance: async () => ({ error: null, version: "0.1.0", enginePin: "abc1234", spelling: "en, pl", health: { relay: "reachable", background: "running" } }),
    };
    window.STUDIO = new Proxy(base, { get(t, k) {
      if (k in t) return t[k];
      if (typeof k !== "string" || k === "then") return undefined;
      return /^on[A-Z]/.test(k) ? () => {} : async () => ({ error: null });
    } });
  }, o);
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
  await sleep(400);
}
const escape = async (page) => { await page.evaluate(() => { const t = document.activeElement || document.body;
  t.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true })); }); await sleep(250); };
/** The bar as it stands: how many, its words, what it says, whether it takes a press, where it is, and its eraser. */
const bar = (page) => page.evaluate(() => {
  const bars = document.querySelectorAll("#chrome [data-bar]"), b = bars[0], q = b && b.querySelector("#q"), x = b && b.querySelector(".qclr");
  const r = q ? q.getBoundingClientRect() : null;
  return { n: bars.length, row: !document.querySelector("#chrome").hidden && !document.querySelector("#topline").hidden, value: q ? q.value : null,
    said: q ? q.placeholder : null, disabled: q ? q.disabled : null, tab: q ? q.tabIndex : null, opacity: b ? getComputedStyle(b).opacity : null,
    eraser: !!x && !!x.querySelector("svg"), x: r ? Math.round(r.left) : null, top: r ? Math.round(r.top) : null, h: r ? Math.round(r.height) : null,
    focused: document.activeElement === q };
});
/** EN | PL in the row as it stands: absent, live or greyed, and whether any part takes the keyboard. */
const langSeg = (page) => page.evaluate(() => {
  const s = document.querySelector("#chrome .seg.langs");
  if (!s) return { here: false };
  const spans = Array.from(s.querySelectorAll("span"));
  return { here: true, off: s.classList.contains("off"), opacity: getComputedStyle(s).opacity, events: getComputedStyle(s).pointerEvents,
    acts: spans.filter((x) => x.hasAttribute("data-act")).length, stops: spans.filter((x) => x.tabIndex >= 0).length, parts: spans.length };
});
const found = (page) => page.evaluate(() => {
  const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
  const main = document.querySelector("#main");
  return { crumb: t(main.querySelector(".sx-page .sx-crumb, .mt-head .sx-crumb")), words: t(main.querySelector("[data-found-words]")),
    heads: Array.from(main.querySelectorAll(".sx-page .sx-group h3, .mt-group h3")).map(t), rows: main.querySelectorAll(".sx-page .sx-row, .mt-row, .mt-act-row").length,
    none: t(main.querySelector(".sx-none")), marked: document.querySelectorAll(".sx-nav a.on, .sx-nav a[aria-current=\"page\"]").length };
});

async function main() {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const EN = [{ code: "en", name: "English" }], TWO = [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }];
  const made = [await Studio.newProject(root, "Harbour lamps", TWO), await Studio.newProject(root, "Quay ropes", EN)];
  const opens = {};
  for (const m of made) opens[m.dir] = await wire(Studio.openProject(m.dir));
  const cats = made.map((m, i) => ({ id: (opens[m.dir].project && opens[m.dir].project.id) || "c" + i, name: ["Harbour lamps", "Quay ropes"][i], dir: m.dir, rev: 0,
    editions: 0, counts: { cards: 0 }, langs: i ? ["en"] : ["en", "pl"], opened: "2026-12-01T10:00:00.000Z", edited: "2026-12-01T10:00:00.000Z" }));
  const [A, B] = cats;
  const O = { catalogs: cats, opens };
  const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
  try {
    await leg("sb1", async () => {
      const f = {};
      for (const lang of ["en", "pl"]) {
        const w = SAYS[lang], { page, errors } = await boot(browser, Object.assign({ pl: lang === "pl" }, O));
        const seen = {};
        await act(page, "home", { "data-v": "overview" }); seen.overview = await bar(page);
        await act(page, "home", { "data-v": "library" }); seen.library = await bar(page);
        await act(page, "home", { "data-v": "team" }); seen.team = await bar(page);
        await act(page, "to-screen", { "data-v": "settings" }); seen.settings = await bar(page);
        await act(page, "to-screen", { "data-v": "maintenance" }); seen.maintenance = await bar(page);
        await act(page, "new"); seen.newCatalog = await bar(page);
        await act(page, "to-project", { "data-dir": A.dir }); seen.replies = await bar(page);
        await page.close();
        const all = Object.values(seen), first = seen.overview;
        f[lang + "Row"] = all.every((b) => b.n === 1 && b.row && b.eraser && b.h === 41 && b.x === first.x && b.top === first.top);
        f[lang + "Says"] = seen.overview.said === w.catalogs && seen.library.said === w.catalogs && seen.team.said === w.team && seen.settings.said === w.settings
          && seen.maintenance.said === w.maintenance && seen.newCatalog.said === w.off && seen.newCatalog.disabled === true
          && (lang === "pl" || seen.replies.said === w.replies) && seen.replies.disabled === false;
        f[lang + "Clean"] = errors.length === 0;
        if (!f[lang + "Row"] || !f[lang + "Says"]) f[lang + "Seen"] = seen;
      }
      check(Object.values(f).every((v) => v === true || typeof v === "object"), "sb1 the bar's row stands in the Overview, Catalogs, Team, Settings, Maintenance, New catalog and a"
        + " catalog's Replies, one bar each at one place and height with its eraser, in the sheet's words; English and Polish", f);
    });
    await leg("sb2", async () => {
      const f = {};
      const LIVE = ["cards", "intents", "categories", "paths"], OFF = ["facts", "variables", "import", "lint", "changes", "proposals", "archive", "stats", "settings"];
      const LANG_LIVE = ["cards", "intents", "categories", "paths", "proposals"], LANG_OFF = ["facts", "variables", "import", "changes", "archive", "stats", "settings"];
      for (const lang of ["en", "pl"]) {
        const w = SAYS[lang], { page, errors } = await boot(browser, Object.assign({ pl: lang === "pl" }, O));
        await act(page, "to-project", { "data-dir": A.dir });
        const seen = {}, segs = {};
        for (const sec of LIVE.concat(OFF)) {
          await act(page, "section", { "data-v": sec });
          seen[sec] = await bar(page);
          /* a press on the greyed bar gives it no caret */
          if (OFF.indexOf(sec) >= 0) { await page.evaluate(() => { const q = document.querySelector("#chrome #q"); q.click(); q.focus(); }); seen[sec].pressed = (await bar(page)).focused; }
          segs[sec] = await langSeg(page);
        }
        await page.close();
        f[lang + "Off"] = OFF.every((s) => seen[s].said === w.off && seen[s].disabled === true && seen[s].tab === -1 && seen[s].opacity === "0.45" && seen[s].pressed === false && seen[s].n === 1);
        f[lang + "Live"] = LIVE.every((s) => seen[s].disabled === false && seen[s].opacity === "1" && seen[s].said !== w.off);
        f[lang + "LangLive"] = LANG_LIVE.every((s) => segs[s].here && !segs[s].off && segs[s].acts === segs[s].parts && segs[s].stops === segs[s].parts);
        f[lang + "LangOff"] = LANG_OFF.every((s) => segs[s].here && segs[s].off && segs[s].opacity === "0.45" && segs[s].events === "none" && segs[s].acts === 0 && segs[s].stops === 0);
        f[lang + "Clean"] = errors.length === 0;
        if (!f[lang + "Off"] || !f[lang + "Live"] || !f[lang + "LangLive"] || !f[lang + "LangOff"]) f[lang + "Seen"] = { seen, segs };
      }
      check(Object.values(f).every((v) => v === true || typeof v === "object"), "sb2 on a catalog's other pages the bar is greyed at --off, takes no press and no focus and says"
        + " there is no search on the page, live on Replies, Scenarios, Categories and Paths; EN | PL greyed where it changes nothing, never removed; English and Polish", f);
    });
    await leg("sb3", async () => {
      const { page, errors } = await boot(browser, O);
      await act(page, "home", { "data-v": "library" }); await type(page, "quay");
      await act(page, "to-project", { "data-dir": A.dir }); await type(page, "lamp");
      await act(page, "to-screen", { "data-v": "settings" }); await type(page, "theme");
      await act(page, "to-screen", { "data-v": "maintenance" }); await type(page, "engine");
      const back = {};
      await act(page, "to-projects"); back.library = await bar(page);
      back.libraryRows = await page.evaluate(() => document.querySelectorAll("#main .lib-pane tr [data-proj]").length);
      await act(page, "to-project", { "data-dir": A.dir }); back.catalog = await bar(page);
      await act(page, "to-screen", { "data-v": "settings" }); back.settings = await bar(page); back.settingsPage = await found(page);
      await act(page, "to-screen", { "data-v": "maintenance" }); back.maintenance = await bar(page); back.maintPage = await found(page);
      await act(page, "to-project", { "data-dir": B.dir }); back.other = await bar(page);
      await page.close();
      const f = { library: back.library.value === "quay" && back.libraryRows === 1, catalog: back.catalog.value === "lamp", settings: back.settings.value === "theme" && back.settingsPage.words === "theme",
        maintenance: back.maintenance.value === "engine" && back.maintPage.words === "engine", other: back.other.value === "", clean: errors.length === 0 };
      check(Object.values(f).every(Boolean), "sb3 each tab keeps its own words while another is in front, Settings and Maintenance on their found pages, a tab never typed in empty", { f, back });
    });
    await leg("sb4", async () => {
      const { page, errors } = await boot(browser, O);
      await act(page, "to-screen", { "data-v": "settings" });
      await type(page, "theme");
      const typed = await found(page);
      await escape(page);
      const once = await bar(page), oncePage = await found(page);
      await escape(page);
      const twice = await bar(page);
      await type(page, "theme");
      await press(page, "#chrome .qclr");
      const erased = await bar(page), erasedPage = await found(page);
      await page.close();
      const f = { typed: typed.words === "theme", once: once.value === "" && once.focused && oncePage.words === "", twice: !twice.focused && twice.value === "",
        erased: erased.value === "" && erased.focused && erasedPage.words === "", clean: errors.length === 0 };
      check(Object.values(f).every(Boolean), "sb4 Escape clears the words with the caret kept in the bar, a second Escape leaves the bar, and the eraser clears them keeping the caret", { f, once, twice, erased });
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
      check(Object.values(f).every(Boolean), "sb5 choosing a section on the left clears the words: a Settings section, a catalog's section and a Repertoire place", { f, out });
    });
    await leg("sb6", async () => {
      const f = {};
      for (const lang of ["en", "pl"]) {
        const w = SAYS[lang], { page, errors } = await boot(browser, Object.assign({ pl: lang === "pl" }, O));
        await act(page, "to-screen", { "data-v": "settings" });
        /* a section's own page, its rows counted, then its name typed */
        await press(page, '.sx-nav a[data-act="sx-sec"][data-v="appearance"]');
        const own = await page.evaluate(() => ({ name: document.querySelector(".sx-page h2").textContent.trim(), rows: document.querySelectorAll(".sx-page .sx-row").length }));
        await type(page, own.name.toLowerCase());
        const byName = await page.evaluate((name) => { const g = Array.from(document.querySelectorAll(".sx-page .sx-group")).find((x) => (x.querySelector("h3") || {}).textContent === name);
          return g ? g.querySelectorAll(".sx-row").length : -1; }, own.name);
        const shape = await found(page);
        await type(page, "zzqqxx");
        const none = await found(page);
        await act(page, "to-screen", { "data-v": "maintenance" });
        await sleep(300);
        await type(page, lang === "pl" ? "silnik" : "engine");
        const mt = await found(page);
        const readings = await page.evaluate(() => document.querySelectorAll(".mt-page:not([data-mt-found]) .mt-row").length);
        await type(page, "");
        const allReadings = await page.evaluate(() => document.querySelectorAll(".mt-page .mt-row").length);
        const head = await page.evaluate(() => (document.querySelector(".mt-group h3") || {}).textContent || "");
        await type(page, head.toLowerCase());
        const byHead = await found(page);
        await type(page, "zzqqxx");
        const mtNone = await found(page);
        await page.close();
        f[lang + "Shape"] = shape.crumb === w.settingsTab && shape.words === own.name.toLowerCase() && shape.heads.indexOf(own.name) >= 0 && shape.marked === 0;
        f[lang + "ByName"] = own.rows > 1 && byName === own.rows;
        f[lang + "None"] = none.none === w.noSetting && none.rows === 0;
        f[lang + "Maint"] = mt.crumb === w.maintTab && mt.words === (lang === "pl" ? "silnik" : "engine") && mt.rows >= 1 && mt.rows < allReadings && readings === 0;
        f[lang + "MaintByHead"] = byHead.rows >= allReadings && byHead.heads.indexOf(head) >= 0;
        f[lang + "MaintNone"] = mtNone.none === w.noMaint && mtNone.rows === 0;
        f[lang + "Clean"] = errors.length === 0;
        if (Object.keys(f).filter((k) => k.indexOf(lang) === 0).some((k) => !f[k])) f[lang + "Seen"] = { own, byName, shape, none, mt, allReadings, head, byHead, mtNone };
      }
      check(Object.values(f).every((v) => v === true || typeof v === "object"), "sb6 the found page: the tab's name as the crumb, the words as the heading, results under their"
        + " sections' names, nothing on the left marked; a section's own name brings it whole; nothing found is one line; Settings and Maintenance; English and Polish", f);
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
