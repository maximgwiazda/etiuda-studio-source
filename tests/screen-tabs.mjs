/* SETTINGS IN A TAB OF ITS OWN, AND THE SCREEN TABS IT OPENS IN: node tests/screen-tabs.mjs [--keep].
 *
 * * The tab says "Settings" when Settings are open. Opening a new tab opens a new regular
 * conversation screen, and it is possible to return to the Settings tab until it is closed; option B,
 * section pages with the section list beside them. A screen tab holds a place rather than a catalog; Maintenance joins
 * the same mechanism in a later run (board 967), the tray after that (board 969).
 *
 * The page runs on tests/page-stand-in.mjs over the real verbs of src/studio.mjs on a scratch root, as tests/open-tabs.mjs
 * does; a tab is pressed by calling the act the band painted on it, a key by handing tabKey the event a keydown would.
 *
 *   st1  the Menu's Settings opens a tab named Settings, in front, after the catalogs' tabs, and no cover; Ustawienia in
 *        Polish
 *   st2  a second open fronts it: from a catalog, and with it already in front, there is still one
 *   st3  "+" on the Settings tab opens the New catalog tab, and the catalog named there is in front where that tab stood,
 *        after Settings, which stays to return to (it made a numbered catalog at once until board 1019 (12))
 *   st4  Ctrl+Tab and Ctrl+Shift+Tab walk it with the rest; Ctrl+W and its cross close it and land on the tab
 *        that was in front before it; Ctrl+W on a catalog never closes it
 *   st5  what is kept for the next launch never holds it: no kept tab is a screen, the one on screen is a catalog or none,
 *        and a launch from what was kept shows no Settings tab
 *   st6  RETIRED with the places' overlay (Ctrl+Up now goes to the Overview, and a screen tab keeps no window for the travel to
 *        carry), kept as it read: "the places (Ctrl+Up) list the catalogs' tabs only"
 *   st7  every row of today's Settings cover, and Clear local memory from the Menu, is on the Settings tab exactly once,
 *        and the Menu no longer lists Clear local memory
 *   st8  the key's, the licence's, the About's and Clear local memory's covers close back to the Settings tab, and a
 *        memory cleared from it stays there
 *   st10 the copywriter's rows this run applies are painted, in both languages
 *   st11 the search finds a row by its words in any section, and says the empty line for a text nothing matches
 *
 * WHAT IT CANNOT SEE, said rather than implied: layout, the look of the selected section (Tint), focus, the click and the
 * keys themselves, and both themes at both window sizes, which are the window leg named in the report and the vendor's eye.
 *
 * PROVED BY MAKING IT FAIL: SCREEN_TABS_APP=<a copy of ui/app.js> reads that copy instead; the report of the build that
 * added this file names the copy planted (keepTabs' filter to the catalogs' tabs removed) and what it reddened.
 *
 * Node only, no window, no Electron. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
/* The string table's pairs (ui/lang.js, its PL block): a settled sentence is found by its key, whole or by its opening words,
   and its Polish read beside it, so a change of wording needs no second copy here. */
const TABLE = (() => {
  const t = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), a = t.indexOf("const PL = {"), b = t.indexOf("const PL_FEW = {");
  return new Map([...t.slice(a, b).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)].map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
})();
const tableSaid = (start, vars) => {
  const k = TABLE.has(start) ? [start] : [...TABLE.keys()].filter((x) => x.startsWith(start));
  if (k.length !== 1) throw new Error("tests/screen-tabs.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  const fill = (t) => Object.keys(vars || {}).reduce((a, n) => a.split("{" + n + "}").join(vars[n]), t);
  return { en: fill(k[0]), pl: fill(TABLE.get(k[0])) };
};
const SCRATCH = path.join(ROOT, "scratch", "screen-tabs");
const EXPECTED = 22;
const source = process.env.SCREEN_TABS_APP ? fs.readFileSync(path.resolve(process.env.SCREEN_TABS_APP), "utf8") : undefined;

/* THE COPYWRITER'S ROWS THIS RUN APPLIES (rows by their 0-based place in its
   JSON array): [row, English, Polish], as she wrote them; the ledes she has since settled are read from the table. */
const tableRow = (n, start) => { const t = tableSaid(start); return [n, t.en, t.pl]; };
const WORDS = [
  [0, "General", "Ogólne"],
  [1, "Appearance", "Wygląd"],
  [3, "Keyboard shortcuts", "Skróty klawiszowe"],
  [4, "Notifications", "Powiadomienia"],
  [5, "Teams and licence", "Zespoły i licencja"],
  [6, "Data and defaults", "Dane i ustawienia domyślne"],
  [7, "About", "O programie"],
  [9, "Settings", "Ustawienia"],
  [10, "Search settings", "Szukaj w ustawieniach"],
  [12, "No setting matches this search.", "Żadne ustawienie nie pasuje do tego wyszukiwania."],
  tableRow(14, "The language, the catalogs folder"),
  tableRow(15, "How Studio looks and moves."),
  [17, "Every shortcut, and how to change it.", "Wszystkie skróty i sposób ich zmiany."],
  [18, "What the app tells you, also while its window is closed.", "O czym program powiadamia, także gdy jego okno jest zamknięte."],
  [20, "This Studio's teams and its licence.", "Zespoły i licencja tego Studia."],
  tableRow(21, "Default settings, and what Studio keeps"),
  tableRow(22, "The version and the licence."),
  [23, "A catalog's name, folder and languages are in its Catalog details.", "Nazwa, folder i języki katalogu są w Szczegółach katalogu."],
  [80, "Catalogs folder", "Folder katalogów"],
  [81, "Where new catalogs are made.", "Tu powstają nowe katalogi."],
];
/* The rows the Settings tab paints in this run; 17 and 18 are the ledes of sections with no row yet, kept for the runs
   that fill them, and 12 is said by the search's empty line (st11). */
const PAINTED_NOW = [0, 1, 5, 6, 7, 9, 10, 14, 15, 20, 21, 22, 23, 80, 81];

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const el = (attrs) => ({ getAttribute: (k) => (attrs[k] == null ? null : attrs[k]) });
const has = (fn) => typeof fn === "function";
const key = (k, o) => Object.assign({ key: k, code: "", ctrlKey: true, shiftKey: false, altKey: false, metaKey: false,
  prevented: false, preventDefault() { this.prevented = true; } }, o || {});
const text = (h) => String(h || "").replace(/<[^>]*>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const count = (h, re) => (String(h || "").match(re) || []).length;

/* The band as painted: every tab's class, act, folder or screen, whether it is in front, and its words. */
function band(html) {
  const out = [];
  const re = /<span class="(tab[^"]*)"([^>]*)>([\s\S]*?)(?=<span class="tab|<\/div>|$)/g;
  for (let m; (m = re.exec(html));) {
    const a = (s, k) => (new RegExp(" " + k + '="([^"]*)"').exec(s) || [])[1] || null;
    out.push({ cls: m[1], act: a(m[2], "data-act"), dir: a(m[2], "data-dir"), v: a(m[2], "data-v"),
      on: a(m[2], "aria-current") === "page", said: text(m[3]), x: (/<span class="x"([^>]*)>/.exec(m[3]) || [])[1] || "" });
  }
  return out;
}

const made = { file: "C:\\ud\\signing-key.json", name: "signing-key.json", keyId: "studio-9a3a782d7f8ff25b", public: "",
  print: "9a3a782d7f8ff25b", kept: "os", backup: null, admitted: 0, problem: null };

function pageOver(root, uiLang) {
  const calls = [], writes = [];
  const api = {
    newProject: (n, l, o) => { calls.push("newProject"); return wire(S.newProject(root, n, l, o)); },
    open: (d) => { calls.push("open:" + path.basename(d)); return wire(S.openProject(d)); },
    projects: () => wire(S.listProjects(root)),
    proposals: (d) => wire(S.listProposals(d)),
    saveCard: (d, i, p) => wire(S.saveCard(d, i, p)),
    cardHistory: (d, i) => wire(S.cardHistory(d, i)),
    discardUntouched: (d) => wire(S.discardUntouched(d)),
    tabs: (v) => { writes.push(JSON.parse(JSON.stringify(v))); return Promise.resolve({ error: null }); },
    signing: () => Promise.resolve({ error: null, signing: made }),
    licence: () => Promise.resolve({ error: null, licence: { status: "none" } }),
    resetDefaults: async () => { calls.push("resetDefaults"); return { error: null, reset: true, recentCleared: null, theme: "system", lang: uiLang || "en" }; },
    resetDefaultsUndo: async () => { calls.push("resetDefaultsUndo"); return { error: null, undone: true, store: {} }; },
  };
  const home = loadPage({ api, uiLang, source });
  const P = home.page;
  P.S.host = { tour: { offered: true }, langs: S.builtLangs(), version: "0.1.0", signing: made };
  const tabs = () => { P.paint(); return band(home.node("#tabs").innerHTML); };
  async function press(act, attrs) {
    if (!P.ACTS[act]) return false;
    try { await P.ACTS[act](el(Object.assign({ "data-act": act }, attrs || {}))); } catch (e) { P.__threw = e; return false; }
    await sleep(40);
    return true;
  }
  /** A press through the page's own door, run(), as a click on the Menu's row would be. */
  async function run(act, attrs) {
    if (!has(P.run)) return false;
    let ok = false;
    try { ok = P.run(el(Object.assign({ "data-act": act }, attrs || {}))); } catch (e) { P.__threw = e; return false; }
    await sleep(60);
    return ok;
  }
  const tk = (k, o) => { const e = key(k, o); const did = has(P.tabKey) ? P.tabKey(e) : ""; return { did, e }; };
  const where = () => P.S.screen === "project" && P.S.open ? path.basename(P.S.open.dir) : P.S.screen;
  return { P, home, calls, writes, tabs, press, run, tk, where };
}

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const L = [{ code: "en" }, { code: "pl" }];
  const A = await S.newProject(root, "Alpha project", L), B = await S.newProject(root, "Beta project", L);

  const { P, home, writes, tabs, press, run, tk, where } = pageOver(root, "en");
  P.S.projects = S.listProjects(root).projects;
  await press("to-projects");
  await press("open", { "data-dir": A.dir });
  await press("open", { "data-dir": B.dir });
  await press("to-project", { "data-dir": A.dir });

  /* ---- 1. THE MENU'S SETTINGS OPENS A TAB NAMED SETTINGS --------------------------------------------------------- */
  await press("menu");
  await run("settings");
  const b1 = tabs();
  const st = b1.filter((t) => /\bscreen\b/.test(t.cls));
  check(st.length === 1 && st[0].said === "Settings" && st[0].on && st[0].v === "settings" && P.S.screen === "settings"
        && !P.S.cover && P.S.menu === false && b1.indexOf(st[0]) === b1.length - 2 && b1[b1.length - 1].act === "new-tab"
        && b1.filter((t) => t.on).length === 1,
    "st1a the Menu's Settings opens a tab named Settings, in front and alone in front, after the catalogs' tabs and before"
    + " \"+\", and no cover: " + JSON.stringify(b1.map((t) => t.said + (t.on ? "*" : ""))));
  check(/data-act="close-screen"/.test(st[0] ? st[0].x : "") && /title="Close"/.test(st[0] ? st[0].x : ""),
    "st1b it carries a cross that closes it: " + JSON.stringify(st[0] && st[0].x));
  const pl = pageOver(root, "pl");
  await pl.press("settings");
  const plTab = pl.tabs().find((t) => /\bscreen\b/.test(t.cls)) || {};
  check(plTab.said === "Ustawienia" && pl.P.S.screen === "settings",
    "st1c in Polish the tab says Ustawienia: " + JSON.stringify(plTab.said));

  /* ---- 2. A SECOND OPEN FRONTS IT ----------------------------------------------------------------------------- */
  await press("settings");
  const again = tabs().filter((t) => /\bscreen\b/.test(t.cls));
  await press("to-project", { "data-dir": B.dir });
  await press("settings");
  const fronted = tabs().filter((t) => /\bscreen\b/.test(t.cls));
  check(again.length === 1 && fronted.length === 1 && fronted[0].on && P.S.screen === "settings"
        && P.S.tabs.map((t) => path.basename(t.dir)).join() === "Alpha project,Beta project",
    "st2 Settings asked for again, with it in front and from a catalog, fronts the one tab and never makes a second: "
    + again.length + " then " + fronted.length);

  /* ---- 3. "+" STILL MAKES A NEW CATALOG, THROUGH ITS PAGE ---------------------------------------------------- */
  await press("new-tab");
  const page3 = P.S.screen;
  home.node("#newName").value = "New catalog";
  await press("do-new");
  const b3 = tabs();
  const fresh = P.S.tabs[P.S.tabs.length - 1] || {};
  check(page3 === "new" && P.S.screen === "project" && P.S.open && P.S.open.dir === fresh.dir && /^New catalog/.test(fresh.name || "")
        && P.S.tabs.length === 3 && b3.filter((t) => /\bscreen\b/.test(t.cls)).length === 1
        && b3.map((t) => t.said.replace(/\s*rev \d+$/, "")).join() === "Repertoire,Alpha project,Beta project,Settings,New catalog,",
    "st3a \"+\" on the Settings tab opens the New catalog tab, and the catalog named there is in front where that tab stood,"
    + " the Settings tab staying in the band: " + JSON.stringify(b3.map((t) => t.said + (t.on ? "*" : ""))));
  const C = fresh.dir;
  /* The new catalog opens its first reply's window, and the keys that switch tabs wait while a window stands: it is closed. */
  for (const k of P.__get("Object.keys(edsHere().win)")) await press("ed-x", { "data-k": k });
  await press("to-screen", { "data-v": "settings" });
  check(P.S.screen === "settings" && tabs().filter((t) => t.on).map((t) => t.said).join() === "Settings",
    "st3b and pressing it returns to Settings: " + where());

  /* ---- 4. THE KEYS --------------------------------------------------------------------------------------------- */
  await press("to-projects");
  const walk = [];
  for (let i = 0; i < 5; i++) { const k = tk("Tab"); await sleep(70); walk.push(where() + (k.e.prevented ? "" : "!")); }
  check(walk.join(" > ") === "Alpha project > Beta project > settings > " + path.basename(C) + " > projects",
    "st4a Ctrl+Tab walks the band round, the Settings tab in its place: " + walk.join(" > "));
  const back = [];
  for (let i = 0; i < 2; i++) { const k = tk("Tab", { shiftKey: true }); await sleep(70); back.push(where() + (k.e.prevented ? "" : "!")); }
  check(back.join(" > ") === path.basename(C) + " > settings",
    "st4b Ctrl+Shift+Tab walks it backwards: " + back.join(" > "));
  await press("to-project", { "data-dir": A.dir });
  const onCatalog = tk("w", { code: "KeyW" }); await sleep(80);
  check(onCatalog.did === "close" && P.S.tabs.every((t) => t.dir !== A.dir) && P.S.screens && P.S.screens.indexOf("settings") >= 0,
    "st4c Ctrl+W on a catalog closes that catalog and leaves the Settings tab: " + JSON.stringify(P.S.screens));
  await press("to-project", { "data-dir": B.dir });
  await press("settings");
  const kw = tk("w", { code: "KeyW" }); await sleep(80);
  check(kw.did === "close" && kw.e.prevented && where() === "Beta project" && tabs().every((t) => !/\bscreen\b/.test(t.cls)),
    "st4d Ctrl+W on the Settings tab closes it and lands on the tab in front before it: " + where());
  await press("to-projects");
  await press("settings");
  const kf = tk("w", { code: "KeyW" }); await sleep(80);
  const afterW = where();
  await press("to-project", { "data-dir": C });
  await press("settings");
  await press("close-screen", { "data-v": "settings" });
  check(kf.did === "close" && afterW === "projects" && where() === path.basename(C) && tabs().every((t) => !/\bscreen\b/.test(t.cls)),
    "st4e from the Library Ctrl+W on it lands on the Library it was opened from, and its cross on the catalog it was opened from: "
    + afterW + ", " + where());
  P.S.cover = "licence";
  await press("settings");
  P.S.cover = null;
  await press("settings");
  P.S.cover = "licence";
  const quiet = [tk("w", { code: "KeyW" }), tk("Tab")];
  P.S.cover = null;
  check(quiet.every((q) => !q.did && !q.e.prevented) && P.S.screen === "settings",
    "st4f under a cover the keys leave the Settings tab alone: " + JSON.stringify(quiet.map((q) => q.did)));

  /* ---- 5. NEVER KEPT ------------------------------------------------------------------------------------------- */
  await press("to-project", { "data-dir": B.dir });
  await press("settings");
  await press("close-tab", { "data-dir": C });
  await press("to-projects");
  await press("settings");
  const dirs = new Set([A.dir, B.dir, C]);
  /* The tab's own fields, its folder left out: a tree whose path holds the word is not a Settings tab. */
  const saysSettings = (t) => /settings/i.test(JSON.stringify(Object.assign({}, t, { dir: undefined })));
  const bad = writes.filter((w) => !Array.isArray(w.open) || w.open.some((t) => !t || !dirs.has(t.dir) || saysSettings(t))
    || (w.on !== "" && !dirs.has(w.on)));
  const last = writes[writes.length - 1] || {};
  check(writes.length > 0 && bad.length === 0 && (P.S.screens || []).indexOf("settings") >= 0,
    "st5a of " + writes.length + " writes of what the next launch opens, none holds the Settings tab or a tab with no folder,"
    + " and none names it as the one on screen: " + JSON.stringify(bad.slice(0, 2)));
  const second = pageOver(root, "en");
  second.P.S.projects = S.listProjects(root).projects;
  if (has(second.P.restoreTabs)) await second.P.restoreTabs(last);
  check(second.tabs().every((t) => !/\bscreen\b/.test(t.cls)) && (second.P.S.screens || []).length === 0
        && second.P.S.screen !== "settings",
    "st5b a launch from what was kept opens no Settings tab: " + second.where());

  /* ---- 7. EVERY ROW OF TODAY'S COVER, ONCE ---------------------------------------------------------------------- */
  await press("settings");
  const pages = {};
  const navHtml = () => { const m = /<nav class="sx-nav"[\s\S]*?<\/nav>/.exec(home.node("#main").innerHTML); return m ? m[0] : ""; };
  const shown = (navHtml().match(/data-act="sx-sec" data-v="([a-z]+)"/g) || []).map((s) => s.split('data-v="')[1].slice(0, -1));
  for (const id of shown) { await press("sx-sec", { "data-v": id }); pages[id] = home.node("#main").innerHTML.replace(/<nav class="sx-nav"[\s\S]*?<\/nav>/, ""); }
  const all = Object.values(pages).join("\n");
  /* MOVED (About in Settings): the tour's row left the About section, which is the About page itself (the Menu and the rail keep the tour). */
  const ROWS = { root: /data-row="root"/g, theme: /data-row="theme"/g, lang: /data-row="lang"/g,
    about: /data-row="about"/g, licence: /data-row="licence"/g, reset: /data-row="reset"/g };
  const counts = Object.fromEntries(Object.entries(ROWS).map(([k, re]) => [k, count(all, re)]));
  check(Object.values(counts).every((n) => n === 1),
    "st7a each of today's rows, the folder, the theme, the language, the About, the licence and"
    + " Reset defaults, is on exactly one section page once: " + JSON.stringify(counts));
  /* MOVED (About in Settings): the tour's press and the About's door are no longer on a section page (were 1 each). */
  const ACTS7 = { "pick-root": 1, "set-theme": 3, "set-lang": 2, "tour-show": 0, about: 0, licence: 1, "reset-defaults": 1, "key-aside": 0 };
  const acts = Object.fromEntries(Object.keys(ACTS7).map((a) => [a, count(all, new RegExp('data-act="' + a + '"', "g"))]));
  check(Object.entries(ACTS7).every(([a, n]) => acts[a] === n),
    "st7b and each of its presses once (the theme's three, the language's two): " + JSON.stringify(acts));
  await press("menu");
  const menu = home.node("#menuList").innerHTML;
  await press("menu");
  check(!/clear-ask/.test(menu) && /data-act="settings"/.test(menu) && /data-act="tour-show"/.test(menu) && /data-act="about"/.test(menu)
        && !has(P.settingsCoverHtml),
    "st7d the Menu is Settings…, the tour and the About again, with no Clear local memory, and the cover is gone");

  /* ---- 8. COVERS CLOSE BACK TO THE SETTINGS TAB ----------------------------------------------------------------- */
  const back8 = {};
  /* MOVED (B1b): ["key-backup", "key"] left the list with the key's backup cover. */
  /* MOVED (About in Settings): ["about", "about"] left the list with the About's cover. */
  for (const [act, cover] of [["licence", "licence"]]) {
    await press("settings");
    await press(act);
    const up = P.S.cover;
    await press("cover-close");
    back8[act] = up === cover && !P.S.cover && P.S.screen === "settings" && tabs().filter((t) => t.on).map((t) => t.said).join() === "Settings";
  }
  check(Object.values(back8).every(Boolean),
    "st8a the licence's cover closes back to the Settings tab: " + JSON.stringify(back8));
  await press("reset-defaults");
  check(P.S.screen === "settings" && !P.S.cover && P.S.tabs.length === 0 && P.S.clearedMemory === true
        && tabs().filter((t) => t.on).map((t) => t.said).join() === "Settings" && /data-act="defaults-undo"/.test(home.node("#undo").innerHTML),
    "st8b a reset from Settings clears the catalogs' tabs and stays on the Settings tab, with its Undo: " + where());

  /* ---- 10. THE COPYWRITER'S WORDS -------------------------------------------------------------------------------- */
  await press("sx-sec", { "data-v": "general" });
  const enAll = text(Object.values(pages).join("\n") + navHtml() + tabs().map((t) => t.said).join(" "));
  await pl.press("settings");
  const plPages = [];
  for (const id of shown) { await pl.press("sx-sec", { "data-v": id }); plPages.push(pl.home.node("#main").innerHTML); }
  const plAll = text(plPages.join("\n") + pl.tabs().map((t) => t.said).join(" "));
  const enMiss = WORDS.filter(([n, en]) => PAINTED_NOW.indexOf(n) >= 0 && enAll.indexOf(text(en)) < 0 && n !== 10);
  const plMiss = WORDS.filter(([n, , plw]) => PAINTED_NOW.indexOf(n) >= 0 && plAll.indexOf(text(plw)) < 0 && n !== 10);
  /* MOVED (the designer's notes of 15 December): the Settings search is the bar in the tab's row, no longer a field in the nav. */
  const search = /placeholder="Search settings"/.test(home.node("#chrome").innerHTML) && /placeholder="Szukaj w ustawieniach"/.test(pl.home.node("#chrome").innerHTML)
    && !/<input/.test(navHtml());
  check(enMiss.length === 0 && plMiss.length === 0 && search,
    "st10b and those it paints now are on the tab, its nav and its pages, in each language: "
    + JSON.stringify({ en: enMiss.map((r) => r[0]), pl: plMiss.map((r) => r[0]), search }));

  /* ---- 11. THE SEARCH ------------------------------------------------------------------------------------------- */
  const find = async (q) => { P.S.sx.q = q; P.paint(); return home.node("#main").innerHTML.replace(/<nav class="sx-nav"[\s\S]*?<\/nav>/, ""); };
  const hTheme = has(P.paint) && P.S.sx ? await find("theme") : "";
  const hClear = P.S.sx ? await find("defaults") : "";
  const hNone = P.S.sx ? await find("zzz") : "";
  if (P.S.sx) P.S.sx.q = "";
  check(/data-row="theme"/.test(hTheme) && !/data-row="lang"/.test(hTheme) && /data-row="reset"/.test(hClear)
        && text(hNone).indexOf("No setting matches this search.") >= 0 && !/data-row="/.test(hNone),
    "st11 the search finds Theme by its word and Reset defaults by its button's, across sections, and says the empty"
    + " line for zzz: " + JSON.stringify(text(hNone).slice(0, 60)));

  /* ---- 12. A BUBBLE GOES WITH ITS CONTEXT ----------------------------------------------------------------------- */
  /* A bubble hung from one control is cancelled when the Settings section or the tab changes; a repaint in the same place keeps
     it, and a larger cover (the About) is not a bubble and is left alone. */
  const b12 = {};
  await press("settings");
  await press("sx-sec", { "data-v": "about" });
  await press("reset-studio-ask");
  b12.opened = P.S.cover === "reset-studio";
  P.paint();
  b12.keptOnRepaint = P.S.cover === "reset-studio";
  await press("sx-sec", { "data-v": "general" });
  b12.goneOnSection = P.S.cover === null && P.S.screen === "settings";
  await press("reset-studio-ask");
  await press("to-projects");
  b12.goneOnTab = P.S.cover === null && P.S.screen === "projects";
  await press("settings");
  await press("reset-studio-ask");
  await press("sx-all");
  b12.goneOnAll = P.S.cover === null;
  /* About is a Settings section now, no cover; the Licence's cover stands for a cover that is no bubble. */
  await press("licence");
  const coverUp = P.S.cover === "licence";
  await press("sx-sec", { "data-v": "general" });
  b12.coverStays = coverUp && P.S.cover === "licence";
  await press("cover-close");
  check(Object.values(b12).every(Boolean),
    "st12 a bubble from Reset Studio stays through a repaint and is cancelled when the Settings section or the tab changes; the Licence's cover is no bubble and stays: "
    + JSON.stringify(b12));

  process.stdout.write("\nscreen-tabs  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  if (asserted !== EXPECTED) {
    process.stdout.write("screen-tabs  expected " + EXPECTED + " assertions, ran " + asserted + "\n");
    failed++;
  }
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "screen-tabs");
  else process.stdout.write("screen-tabs  kept " + SCRATCH + "\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stdout.write("screen-tabs  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
