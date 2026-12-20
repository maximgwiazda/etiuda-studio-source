/* STUDIO MAINTENANCE TAB AND HEALTH STRIP: node tests/maintenance-tab.mjs [--keep].
 *
 * gate-kind: node
 *
 * Studio's Maintenance tab in the screen tab mechanism, opened by Ctrl+Shift+M, the Settings
 * nav foot.
 *
 *   mt1  Ctrl+Shift+M opens a tab named Maintenance; in Polish Konserwacja; a second press
 *        fronts it; the nav foot opens it; its page carries no Done, and the tab's close takes it back to the tab before
 *   mt2  F2 still renames
 *   mt3  a failing reading prints "unavailable"
 *   mt4  Copy report produces content-free English text: holds no catalog name, person's name
 *        or library path
 *   mt5  Re-read the library reloads as a start does
 *   mt10 the pages stand in order, each under its own heading, Health under its sub line and the others under their ledes
 *   mt11 every reading of today's page and of the report is on a page, once, by name, under its section
 *   mt12 the search reads every page: a word found on two pages brings both, the tiles that are readings, the reset row, and the
 *        one line when nothing matches
 *   mt13 Copy report stands at the page list's foot and copies the same report from every page, Version, Electron and Windows in it
 *   mt14 in Polish no heading, lede, section or row stays English on any page
 *   bt1  in headless Chrome the reset row stands on Storage only, in the page's flow under its sections, and a window too short
 *        for the page scrolls it into view; its button is red
 *   bt2  Health draws six tiles, the other pages their sections in two columns, one column in a narrow window, with no sideways
 *        overflow in either theme or language
 *   bt3  the keys: Enter on a page of the list opens it and the hand stays on it; the bar's words find across the pages
 *
 * The first part is Node only, no window, no Electron. The second drives headless Chrome on ui/index.html (puppeteer-core), and
 * with ETIUDA_MT_SHOTS=<folder> it also writes a picture of each page, both themes, English and Polish. Exit 0 when every check
 * holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import puppeteer from "puppeteer-core";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "maintenance-tab");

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
const el = (attrs) => ({
  getAttribute: (k) => (attrs[k] == null ? null : attrs[k]),
  closest: (sel) => (sel && sel.indexOf("data-ctx") >= 0 && attrs["data-ctx"] ? el(attrs) : null),
  matches: (sel) => !!(attrs["data-ctx"]),
});
const has = (fn) => typeof fn === "function";
const key = (k, o) => Object.assign({ key: k, code: "", ctrlKey: true, shiftKey: false, altKey: false, metaKey: false,
  prevented: false, preventDefault() { this.prevented = true; } }, o || {});
const text = (h) => String(h || "").replace(/<[^>]*>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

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

const sampleSign = { file: "C:\\ud\\signing-key.json", name: "signing-key.json", keyId: "studio-9a3a782d7f8ff25b", public: "",
  print: "9a3a782d7f8ff25b", kept: "os", backup: { where: "C:\\backup", made: "2026-11-01" }, admitted: 3, problem: null };

function pageOver(root, uiLang, overrides = {}) {
  const calls = [], writes = [];
  let copiedText = "";
  const api = Object.assign({
    newProject: (n, l, o) => { calls.push("newProject"); return wire(S.newProject(root, n, l, o)); },
    open: (d) => { calls.push("open:" + path.basename(d)); return wire(S.openProject(d)); },
    projects: () => { calls.push("projects"); return wire(S.listProjects(root)); },
    proposals: (d) => wire(S.listProposals(d)),
    saveCard: (d, i, p) => wire(S.saveCard(d, i, p)),
    tabs: (v) => { writes.push(JSON.parse(JSON.stringify(v))); return Promise.resolve({ error: null }); },
    signing: () => Promise.resolve({ error: null, signing: sampleSign }),
    licence: () => Promise.resolve({ error: null, licence: { status: "none" } }),
    copy: (txt) => { calls.push("copy"); copiedText = txt; return Promise.resolve({ error: null }); },
    maintenance: () => Promise.resolve({
      error: null,
      version: "0.1.0",
      electron: "44.4.5",
      windows: "Windows 10.0.22631",
      libraryFolder: root,
      dataFolder: "C:\\Users\\alice\\AppData\\Roaming\\Etiuda Studio",
      openCatalogs: 1,
      teamsCount: 2,
      teammatesCount: 5,
      keyPrint: sampleSign.print,
      enginePin: "ed671fc23517621fde06962b41002520464a9d2a",
      spelling: "en-US, pl",
      window: "1280 x 880 (maximised)",
      notifications: "supported",
      localMemory: "12 KB",
      lastStart: "not recorded",
      lastCrash: "not recorded",
      health: {
        library: "present",
        catCount: 1,
        signingKey: "present · backed up",
        relay: "relay reachable",
        background: "running",
        lastStart: "not recorded",
        lastCrash: "not recorded",
      },
    }),
  }, overrides.api || {});

  const home = loadPage({ api, uiLang });
  const P = home.page;
  P.S.host = { tour: { offered: true }, langs: S.builtLangs(), version: "0.1.0", signing: sampleSign };
  const tabs = () => { P.paint(); return band(home.node("#tabs").innerHTML); };
  async function press(act, attrs) {
    if (!P.ACTS[act]) return false;
    try { await P.ACTS[act](el(Object.assign({ "data-act": act }, attrs || {}))); } catch (e) { P.__threw = e; return false; }
    await sleep(40);
    return true;
  }
  const tk = (k, o) => { const e = key(k, o); const did = has(P.tabKey) ? P.tabKey(e) : ""; return { did, e }; };
  const getCopied = () => copiedText;
  return { P, home, calls, writes, tabs, press, tk, getCopied };
}

async function main() {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const L = [{ code: "en" }, { code: "pl" }];
  const secretCatalogName = "SecretCatalogAlpha";
  const cat = await S.newProject(root, secretCatalogName, L);

  const { P, home, calls, tabs, press, tk, getCopied } = pageOver(root, "en");
  P.S.projects = S.listProjects(root).projects;
  await press("to-projects");
  await press("open", { "data-dir": cat.dir });

  /* ---- 1. Ctrl+Shift+M OPENS A TAB NAMED MAINTENANCE ------------------------------------------ */
  const res = tk("M", { ctrlKey: true, shiftKey: true, code: "KeyM" });
  const b1 = tabs();
  const mtTab = b1.find((t) => t.v === "maintenance");
  check(mtTab && mtTab.said === "Maintenance" && mtTab.on && P.S.screen === "maintenance",
    "mt1a Ctrl+Shift+M opens a tab named Maintenance: " + (mtTab ? mtTab.said : "none"));

  /* Second press fronts it */
  await press("to-project", { "data-dir": cat.dir });
  check(P.S.screen === "project", "mt1b back on catalog tab");
  tk("M", { ctrlKey: true, shiftKey: true, code: "KeyM" });
  const b2 = tabs();
  const mtTab2 = b2.filter((t) => t.v === "maintenance");
  check(mtTab2.length === 1 && mtTab2[0].on && P.S.screen === "maintenance",
    "mt1c second Ctrl+Shift+M fronts existing Maintenance tab: " + mtTab2.length);

  /* Polish title */
  const pl = pageOver(root, "pl");
  pl.tk("M", { ctrlKey: true, shiftKey: true, code: "KeyM" });
  const plTab = pl.tabs().find((t) => t.v === "maintenance");
  check(plTab && plTab.said === "Konserwacja" && pl.P.S.screen === "maintenance",
    "mt1d in Polish the tab says Konserwacja: " + (plTab ? plTab.said : "none"));

  /* The nav foot opens it (the About section's row went with the About in Settings) */
  await press("settings");
  check(P.S.screen === "settings", "mt1e on Settings tab");
  await press("to-screen", { "data-v": "maintenance" });
  check(P.S.screen === "maintenance", "mt1f nav foot / to-screen opens Maintenance from Settings");

  const mtHtml = home.node("#main").innerHTML;
  const tilesOf = (html) => [...html.matchAll(/data-mt-h="([^"]+)"><i><\/i><div><b>([^<]*)<\/b><small>([^<]*)<\/small>/g)].map((m) => [m[2].replace(/&#39;/g, "'"), m[3]]);
  check(JSON.stringify(tilesOf(mtHtml).map((t) => t[0])) === JSON.stringify(["Catalogs", "Signing key", "Etiuda's servers", "Background work", "Last start", "Last crash"])
        && mtHtml.indexOf("Relay") < 0 && mtHtml.indexOf("not recorded") >= 0,
    "mt1g Health draws six tiles in order: Catalogs, Signing key, Etiuda's servers, Background work, Last start, Last crash: " + JSON.stringify(tilesOf(mtHtml)));

  /* Moved (no Done): the page carries no Done; the tab's own close takes it back to the previous tab (was: "Done closes
     Maintenance back to Settings", the same act pressed from the page's head). */
  const mtPage = mtHtml.slice(mtHtml.indexOf('id="mtPage"'));
  check(mtPage.length > 0 && mtPage.indexOf('data-act="close-screen"') < 0 && mtPage.indexOf("mt-head-acts") < 0,
    "mt1i the Maintenance page carries no Done button");
  await press("close-screen", { "data-v": "maintenance" });
  check(P.S.screen === "settings", "mt1h the tab's close takes Maintenance back to Settings: " + P.S.screen);

  /* ---- 2. F2 STILL RENAMES --------------------------------------------------------------------- */
  await press("to-project", { "data-dir": P.S.tabs[0].dir });
  const tabEl = el({ "data-ctx": "project", "data-where": "tab", "data-dir": P.S.tabs[0].dir });
  const f2Key = { key: "F2", target: tabEl, ctrlKey: false, shiftKey: false, altKey: false, metaKey: false, preventDefault() { this.defaultPrevented = true; } };
  const didRename = has(P.objectKey) ? P.objectKey(f2Key) : "";
  check(didRename === "rename" || !!(P.S.naming && P.S.naming.where === "tab") || !!f2Key.defaultPrevented,
    "mt2 F2 still renames: " + didRename);

  /* ---- 3. A FAILING READING PRINTS 'unavailable' ----------------------------------------------- */
  const broken = pageOver(root, "en", {
    api: {
      maintenance: () => Promise.resolve({
        error: "failed",
        version: null,
        electron: null,
        windows: null,
        libraryFolder: null,
        dataFolder: null,
        openCatalogs: null,
        teamsCount: null,
        teammatesCount: null,
        keyPrint: null,
        enginePin: null,
        spelling: null,
        window: null,
        notifications: null,
        localMemory: null,
        lastStart: null,
        lastCrash: null,
        health: null,
      }),
    },
  });
  broken.tk("M", { ctrlKey: true, shiftKey: true, code: "KeyM" });
  await sleep(60);
  const mainHtml = broken.home.node("#main").innerHTML;
  check(mainHtml.indexOf("unavailable") >= 0, "mt3 a failing reading prints 'unavailable'");

  /* ---- 4. REPORT HOLDS NO CATALOG NAME, PERSON'S NAME OR LIBRARY PATH -------------------------- */
  const secretPerson = "Alice Smith";
  const secretLibraryPath = "C:\\secret\\library\\path";
  const reportLab = pageOver(secretLibraryPath, "en", {
    api: {
      maintenance: () => Promise.resolve({
        error: null,
        version: "0.1.0",
        electron: "44.4.5",
        windows: "Windows 10.0.22631",
        libraryFolder: secretLibraryPath,
        dataFolder: "C:\\Users\\" + secretPerson + "\\AppData\\Roaming\\Etiuda Studio",
        openCatalogs: 1,
        teamsCount: 1,
        teammatesCount: 2,
        keyPrint: sampleSign.print,
        enginePin: "ed671fc23517",
        spelling: "en-US",
        window: "1280 x 880",
        notifications: "supported",
        localMemory: "10 KB",
        lastStart: "not recorded",
        lastCrash: "not recorded",
        health: {
          library: "present",
          catCount: 1,
          signingKey: "present · backed up",
          relay: "relay reachable",
          background: "running",
          lastStart: "not recorded",
          lastCrash: "not recorded",
        },
      }),
    },
  });
  reportLab.tk("M", { ctrlKey: true, shiftKey: true, code: "KeyM" });
  await sleep(60);
  await reportLab.press("copy-report");
  const reportText = reportLab.getCopied();
  check(reportText.length > 0
        && reportText.indexOf(secretCatalogName) === -1
        && reportText.indexOf(secretPerson) === -1
        && reportText.indexOf(secretLibraryPath) === -1
        && reportText.indexOf("Etiuda Studio") >= 0
        && reportText.indexOf("- Last start: not recorded") >= 0
        && reportText.indexOf("- Last crash: not recorded") >= 0
        && reportText.indexOf("- Etiuda's servers: reachable") >= 0,
    "mt4 report holds no catalog name, person's name or library path");

  /* ---- 5. RE-READ THE LIBRARY RELOADS AS A START DOES ------------------------------------------ */
  calls.length = 0;
  tk("M", { ctrlKey: true, shiftKey: true, code: "KeyM" });
  await press("reread-library");
  check(calls.indexOf("projects") >= 0, "mt5 Re-read the library calls API.projects as a start does: " + JSON.stringify(calls));
  /* mt5b: the open catalog is read again and taken, not left as it was (the action called a function defined nowhere,
     and its try swallowed the error). */
  calls.length = 0;
  const before = P.S.open;
  if (before) before.staleMark = true;
  await press("reread-library");
  check(!!before && calls.indexOf("open:" + path.basename(cat.dir)) >= 0 && !!P.S.open && P.S.open !== before && !P.S.open.staleMark
    && P.S.open.dir === before.dir,
    "mt5b Re-read the library opens the open catalog again and takes what it read: " + JSON.stringify(calls));

  /* ---- 6. POLISH MAINTENANCE TAB AND REPORT FOLLOW PAGE LANGUAGE (finding 9) ------------------- */
  const plLab = pageOver(secretLibraryPath, "pl", {
    api: {
      maintenance: () => Promise.resolve({
        error: null,
        version: "0.1.0",
        electron: "44.4.5",
        windows: "Windows 10.0.22631",
        libraryFolder: secretLibraryPath,
        dataFolder: "C:\\Users\\" + secretPerson + "\\AppData\\Roaming\\Etiuda Studio",
        openCatalogs: 1,
        teamsCount: 1,
        teammatesCount: 2,
        keyPrint: sampleSign.print,
        enginePin: "ed671fc23517",
        spelling: "en-US",
        window: "1280 x 880 (maximised)",
        notifications: "supported",
        localMemory: "10 KB",
        lastStart: "not recorded",
        lastCrash: "not recorded",
        health: {
          library: "present",
          catCount: 1,
          signingKey: "present · backed up",
          relay: "relay reachable",
          background: "running",
          lastStart: "not recorded",
          lastCrash: "not recorded",
        },
      }),
    },
  });
  plLab.tk("M", { ctrlKey: true, shiftKey: true, code: "KeyM" });
  await sleep(60);
  await plLab.press("copy-report");
  const plReportText = plLab.getCopied();
  check(plReportText.length > 0
        && plReportText.indexOf("Odczyty:") >= 0
        && plReportText.indexOf("- Ostatnie uruchomienie: nierejestrowane") >= 0
        && plReportText.indexOf("- Ostatnia awaria: nierejestrowane") >= 0
        && plReportText.indexOf("- Serwery Etiudy: osiągalne") >= 0
        && plReportText.indexOf("- Katalogi:") >= 0
        && plReportText.indexOf("folder jest") >= 0,
    "mt6 in Polish copy report translates readings, labels and health status");

  const plMainHtml = plLab.home.node("#main").innerHTML;
  await plLab.press("mt-page", { "data-v": "catalogs" });
  const plCatalogsHtml = plLab.home.node("#main").innerHTML;
  await plLab.press("mt-page", { "data-v": "storage" });
  const plStorageHtml = plLab.home.node("#main").innerHTML;
  check(plMainHtml.indexOf("Ostatnie uruchomienie") >= 0
        && plMainHtml.indexOf("nierejestrowane") >= 0
        && plMainHtml.indexOf("osiągalne") >= 0
        && plCatalogsHtml.indexOf("otwarte katalogi") >= 0
        && plStorageHtml.indexOf("folder danych") >= 0,
    "mt7 in Polish maintenance page renders Polish readings and strip tiles");

  /* ---- 7. Ctrl+Shift+M OPENS MAINTENANCE WHILE COVER OR TOUR IS UP (Finding 10) ---- */
  home.doc.getElementById = (id) => home.doc.querySelector("#" + id);
  await press("to-project", { "data-dir": cat.dir });
  check(P.S.screen === "project", "mt8 setup back on catalog");
  /* MOVED (board 1018, H): New card is a window of the editors' host now, which rides the tab with the editors; the cover a tab
     keeps is the language cover. Was: S.cover "card" with a field cardTitle. */
  P.S.cover = "lang";
  const dlg = home.doc.querySelector("#dlg");
  if (dlg) dlg.querySelectorAll = () => [{ id: "newLangName", value: "Card Under Maint" }];

  const coverMaint = tk("M", { ctrlKey: true, shiftKey: true, code: "KeyM" });
  check(coverMaint.did === "maintenance" && P.S.screen === "maintenance",
    "mt8a Ctrl+Shift+M opens maintenance while a pop-up cover is up: " + coverMaint.did);
  const catTab = P.S.tabs.find((t) => t.dir === cat.dir);
  check(catTab && catTab.place && catTab.place.cover && catTab.place.cover.kind === "lang"
        && catTab.place.cover.typed && catTab.place.cover.typed.newLangName === "Card Under Maint",
    "mt8b pop-up cover and typed text parked in tab place on opening maintenance");

  await press("to-project", { "data-dir": cat.dir });
  P.S.tour = 0;
  const tourMaint = tk("M", { ctrlKey: true, shiftKey: true, code: "KeyM" });
  check(tourMaint.did === "maintenance" && P.S.screen === "maintenance" && P.S.tour == null,
    "mt8c Ctrl+Shift+M closes tour and opens maintenance while tour is up: " + tourMaint.did);

  /* mt9. THE LIBRARY TILE COUNTS THE LIBRARY. openCatalogs is the open tabs, and it stays on the
     readings row that names them. catCount is how many catalogs the library holds. libraryFolder is
     the path Studio would use, and it is set even when that folder is not there, so the tile reads
     health.library for present or missing. */
  const nb = String.fromCharCode(160);
  const catalogsLine = (n, state) => "catalogs:" + nb + n + " · folder " + state;
  const libTileOf = (html) => {
    const m = /data-mt-h="library"><i><\/i><div><b>Catalogs<\/b><small>([^<]*)</.exec(html);
    return m ? m[1] : "";
  };
  const openRowOf = (html) => {
    const m = /mt-row"><span class="k">open catalogs<\/span><span class="v">([^<]*)</.exec(html);
    return m ? m[1] : "";
  };
  const mtPayload = (healthLibrary, catCount, openCatalogs) => ({
    error: null,
    version: "0.1.0",
    electron: "44.4.5",
    windows: "Windows 10.0.22631",
    libraryFolder: secretLibraryPath,
    dataFolder: "C:\\Users\\alice\\AppData\\Roaming\\Etiuda Studio",
    openCatalogs,
    teamsCount: 2,
    teammatesCount: 5,
    keyPrint: sampleSign.print,
    enginePin: "ed671fc23517",
    spelling: "en-US, pl",
    window: "1280 x 880",
    notifications: "supported",
    localMemory: "12 KB",
    lastStart: "not recorded",
    lastCrash: "not recorded",
    health: {
      library: healthLibrary,
      catCount,
      signingKey: "present · backed up",
      relay: "relay reachable",
      background: "running",
      lastStart: "not recorded",
      lastCrash: "not recorded",
    },
  });
  const counted = pageOver(secretLibraryPath, "en", {
    api: { maintenance: () => Promise.resolve(mtPayload("present", 4, 1)) },
  });
  counted.tk("M", { ctrlKey: true, shiftKey: true, code: "KeyM" });
  await sleep(60);
  const countedHealth = counted.home.node("#main").innerHTML;
  await counted.press("mt-page", { "data-v": "catalogs" });
  const countedHtml = counted.home.node("#main").innerHTML;
  check(libTileOf(countedHealth) === catalogsLine(4, "present") && openRowOf(countedHtml) === "1",
    "mt9a the Library tile counts the library's catalogs and the readings row keeps the open tabs: "
    + JSON.stringify([libTileOf(countedHealth), openRowOf(countedHtml)]));

  const gone = pageOver(secretLibraryPath, "en", {
    api: { maintenance: () => Promise.resolve(mtPayload("missing", 0, 2)) },
  });
  gone.tk("M", { ctrlKey: true, shiftKey: true, code: "KeyM" });
  await sleep(60);
  await gone.press("copy-report");
  const goneHealth = gone.home.node("#main").innerHTML;
  await gone.press("mt-page", { "data-v": "catalogs" });
  const goneHtml = gone.home.node("#main").innerHTML;
  const goneReport = gone.getCopied();
  check(libTileOf(goneHealth) === catalogsLine(0, "missing") && openRowOf(goneHtml) === "2"
        && goneReport.indexOf("- Catalogs: " + catalogsLine(0, "missing")) >= 0
        && goneReport.indexOf("- open catalogs: 2") >= 0
        && goneReport.indexOf(secretLibraryPath) < 0,
    "mt9b a folder that is not there says folder missing even though libraryFolder is a path: "
    + JSON.stringify([libTileOf(goneHealth), openRowOf(goneHtml), goneReport.indexOf("folder missing")]));

  /* ---- 10. THE PAGES, IN ORDER, EACH UNDER ITS OWN HEADING ---------------------------------------- */
  const lab = pageOver(secretLibraryPath, "en", { api: { maintenance: () => Promise.resolve(mtPayload("present", 3, 1)) } });
  const labPl = pageOver(secretLibraryPath, "pl", { api: { maintenance: () => Promise.resolve(mtPayload("present", 3, 1)) } });
  const dec = (x) => String(x).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const navOf = (html) => [...html.matchAll(/<a[^>]*data-act="mt-page"[^>]*data-v="([^"]+)"[^>]*>[\s\S]*?<span>([^<]*)<\/span>/g)].map((m) => [m[1], dec(m[2])]);
  const h2Of = (html) => dec((/<h2[^>]*>([^<]*)<\/h2>/.exec(html) || [])[1] || "");
  const ledeOf = (html) => dec((/<p class="(?:lede|mt-sub)">([^<]*)<\/p>/.exec(html) || [])[1] || "");
  const secsOf = (html) => html.split('<div class="mt-sec">').slice(1).map((chunk) => [dec((/<h3>([^<]*)<\/h3>/.exec(chunk) || [])[1] || ""),
    [...chunk.matchAll(/<span class="k">(?:<b>)?([^<]*)</g)].map((m) => dec(m[1]))]);
  const rowsOf = (html) => [...html.matchAll(/<span class="k">([^<]*)<\/span><span class="v">([^<]*)</g)].map((m) => [dec(m[1]), dec(m[2])]);
  const EN = [
    { id: "health", name: "Health", lede: "What this computer reports, and ways to set things right.", secs: [] },
    { id: "studio", name: "Studio and display", lede: "What runs Etiuda Studio here, and what the screen offers it.",
      secs: [["Studio", ["Version", "Electron", "Windows", "engine", "spelling"]], ["Display", ["window", "notifications"]]] },
    { id: "catalogs", name: "Catalogs and teams", lede: "The catalogs this Studio holds, and its teams.",
      secs: [["Catalogs", ["open catalogs", "catalogs folder", "Re-read the catalogs"]], ["Teams", ["teams", "team members"]]] },
    { id: "storage", name: "Storage", lede: "Where Studio keeps its data on this computer.",
      secs: [["Storage", ["data folder", "local memory used"]], ["Starts", ["Last start", "Last crash"]]] },
  ];
  const PL = [
    { id: "health", name: "Stan", lede: "Co raportuje ten komputer i jak przywrócić porządek.", secs: [] },
    { id: "studio", name: "Studio i ekran", lede: "Co uruchamia tu Etiudę Studio i co daje jej ekran.",
      secs: [["Studio", ["Wersja", "Electron", "Windows", "silnik", "pisownia"]], ["Ekran", ["okno", "powiadomienia"]]] },
    { id: "catalogs", name: "Katalogi i zespoły", lede: "Katalogi, które ma to Studio, i jego zespoły.",
      secs: [["Katalogi", ["otwarte katalogi", "folder katalogów", "Wczytaj katalogi ponownie"]], ["Zespoły", ["zespoły", "członkowie zespołu"]]] },
    { id: "storage", name: "Pamięć", lede: "Gdzie Studio przechowuje swoje dane na tym komputerze.",
      secs: [["Pamięć", ["folder danych", "użyta pamięć lokalna"]], ["Uruchomienia", ["Ostatnie uruchomienie", "Ostatnia awaria"]]] },
  ];
  lab.tk("M", { ctrlKey: true, shiftKey: true, code: "KeyM" });
  labPl.tk("M", { ctrlKey: true, shiftKey: true, code: "KeyM" });
  await sleep(60);
  const seen = {}, seenPl = {};
  for (const [L, want, into] of [[lab, EN, seen], [labPl, PL, seenPl]]) {
    for (const pg of want) {
      await L.press("mt-page", { "data-v": pg.id });
      const html = L.home.node("#main").innerHTML;
      into[pg.id] = html;
    }
  }
  const resetOk = (html, label, here) => !here ? html.indexOf("mtResetRow") < 0 :  (html.match(/id="mtResetRow"/g) || []).length === 1 && html.indexOf('class="btn danger" data-act="reset-studio-ask">' + label + "<") > 0
    && html.indexOf("<b>" + label + "</b>") > 0;
  const pagesOf = (want, got, label, tail) => want.every((pg, i) => {
    const html = got[pg.id];
    return JSON.stringify(navOf(html)) === JSON.stringify(want.map((x) => [x.id, x.name])) && h2Of(html) === pg.name && ledeOf(html) === pg.lede
      && JSON.stringify(secsOf(html)) === JSON.stringify(pg.secs) && resetOk(html, label, pg.id === "storage") && (pg.id !== "storage" || html.indexOf(tail) > 0)
      && (html.match(/aria-current="page"/g) || []).length === 1 && html.indexOf('data-v="' + pg.id + '" tabindex="0"') > 0;
  });
  check(pagesOf(EN, seen, "Reset Etiuda Studio", "To restore only the settings, use Reset defaults in Settings."),
    "mt10a the four pages stand in order (Health, Studio and display, Catalogs and teams, Storage), each under its heading and lede, "
    + "with its sections, the reset row on Storage alone and one page marked: " + JSON.stringify(EN.map((p) => [p.id, h2Of(seen[p.id]), secsOf(seen[p.id]).map((s) => s[0])])));
  check(pagesOf(PL, seenPl, "Zresetuj Etiudę Studio", "wystarczy użyć opcji Przywróć domyślne w Ustawieniach."),
    "mt14 in Polish every page's heading, lede, section and row is Polish, the reset row too: " + JSON.stringify(PL.map((p) => [p.id, h2Of(seenPl[p.id]), secsOf(seenPl[p.id]).map((s) => s[0])])));
  const oldWords = ["Diagnostics and repair.", "Every reading above as text", "Reset defaults is in Settings, under Data and defaults.", "Reset Studio<", "mt-card", "mt-tile", 'class="mt-page"'];
  check(Object.values(seen).every((h) => oldWords.every((w) => h.indexOf(w) < 0)) && Object.values(seenPl).every((h) => h.indexOf("Zresetuj Studio<") < 0),
    "mt10b the old sub line, the Copy report row and its line, the Settings note and the old reset words are gone from every page");

  /* ---- 11. EVERY READING IS ON A PAGE, ONCE, BY NAME ---------------------------------------------- */
  const READINGS = ["Version", "Electron", "Windows", "engine", "spelling", "window", "notifications", "open catalogs", "catalogs folder", "teams",
    "team members", "data folder", "local memory used", "Last start", "Last crash"];
  const onPages = EN.flatMap((pg) => rowsOf(seen[pg.id]).map((r) => r[0]));
  const valued = Object.fromEntries(EN.flatMap((pg) => rowsOf(seen[pg.id])));
  const tileKeys = tilesOf(seen.health).map((t) => t[0]);
  check(JSON.stringify(onPages) === JSON.stringify(READINGS) && tileKeys.length === 6,
    "mt11a every reading of the old page and of the report stands on a page, once and in its order, and the six tiles stand on Health: " + JSON.stringify([onPages, tileKeys]));
  check(valued.Version === "0.1.0" && valued.Electron === "44.4.5" && valued.Windows === "Windows 10.0.22631" && valued.engine === "ed671fc23517"
        && valued.spelling === "en-US, pl" && valued.window === "1280 x 880" && valued.notifications === "supported" && valued["open catalogs"] === "1"
        && valued.teams === "2" && valued["team members"] === "5" && valued["data folder"].indexOf("Etiuda Studio") > 0 && valued["local memory used"] === "12 KB"
        && valued["Last start"] === "not recorded" && valued["catalogs folder"] === secretLibraryPath,
    "mt11b each reading carries its value, Version, Electron and Windows now on the page: " + JSON.stringify(valued));

  /* ---- 12. THE SEARCH READS EVERY PAGE ------------------------------------------------------------ */
  const found = async (words) => { lab.P.S.mtQ = words; lab.P.paint(); await sleep(30); return lab.home.node("#main").innerHTML; };
  const f1 = await found("folder");
  check(h2Of(f1) === "folder" && f1.indexOf("data-found-words") > 0 && JSON.stringify(secsOf(f1).map((s) => s[0])) === JSON.stringify(["Catalogs", "Storage"])
        && secsOf(f1)[0][1].indexOf("catalogs folder") >= 0 && secsOf(f1)[1][1].indexOf("data folder") >= 0 && f1.indexOf('aria-current="page"') < 0 && f1.indexOf('class="on"') < 0,
    "mt12a a word found on two pages brings both pages' rows, under their sections, and no page is marked: " + JSON.stringify(secsOf(f1)));
  const f2 = await found("servers");
  check(JSON.stringify(tilesOf(f2).map((t) => t[0])) === JSON.stringify(["Etiuda's servers"]) && f2.indexOf("mt-sec") < 0,
    "mt12b a tile that is a reading is found: " + JSON.stringify(tilesOf(f2)));
  const f3 = await found("reset");
  check(f3.indexOf('id="mtResetRow"') > 0 && f3.indexOf("data-mt-none") < 0, "mt12c the reset row is found by its words");
  const f4 = await found("zzzz");
  check(f4.indexOf("data-mt-none") > 0 && f4.indexOf("Nothing in Maintenance matches this search.") > 0 && f4.indexOf('id="mtResetRow"') < 0,
    "mt12d with nothing found, the one line, and no reset row");
  const f5 = await found("Starts");
  check(JSON.stringify(secsOf(f5).map((s) => s[0])) === JSON.stringify(["Starts"]) && secsOf(f5)[0][1].length === 2,
    "mt12e a section's own name brings it whole: " + JSON.stringify(secsOf(f5)));
  lab.P.S.mtQ = ""; lab.P.paint();

  /* ---- 13. COPY REPORT, AT THE FOOT OF THE PAGE LIST ---------------------------------------------- */
  const navHtml = (html) => html.slice(html.indexOf("<nav"), html.indexOf("</nav>"));
  const foot = (html) => navHtml(html).slice(navHtml(html).indexOf('<div class="sx-foot"'));
  const copies = [];
  for (const pg of EN) {
    await lab.press("mt-page", { "data-v": pg.id });
    const f = foot(lab.home.node("#main").innerHTML);
    await lab.press("copy-report");
    copies.push([f, lab.getCopied()]);
  }
  check(copies.every(([f]) => f.indexOf('data-act="copy-report"') > 0 && text(f) === "Copy report" && f.indexOf('title="Copy the report: counts and environment only, never your content"') > 0)
        && copies.every(([, c]) => c === copies[0][1]) && copies[0][1].indexOf("- Version: 0.1.0") > 0 && copies[0][1].indexOf("- Electron: 44.4.5") > 0
        && copies[0][1].indexOf("- Windows: Windows 10.0.22631") > 0 && copies[0][1].indexOf(secretLibraryPath) < 0,
    "mt13 Copy report is the last thing of the page list, copies the same report from every page, with Version, Electron and Windows in it");
  const polishFoot = foot(seenPl.health);
  check(text(polishFoot) === "Kopiuj raport" && polishFoot.indexOf('title="Skopiuj raport: tylko liczby i dane o środowisku, nigdy treść odpowiedzi"') > 0,
    "mt13b in Polish the foot says Kopiuj raport and its hover says what it copies");

  await browserChecks();

  process.stdout.write("\nmaintenance-tab  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  process.exit(failed > 0 ? 1 : 0);
}

/* ---- HEADLESS CHROME: what only a laid-out page shows ---------------------------------------------------------- */
const CHROME = [process.env.ETIUDA_CHROME, "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"].filter(Boolean).find((p) => fs.existsSync(p));
const PAGE_URL = "file:///" + path.join(ROOT, "ui", "index.html").replace(/\\/g, "/");
const SHOTS = process.env.ETIUDA_MT_SHOTS || "";
const BROWSER_PAYLOAD = {
  error: null, version: "0.1.0", electron: "44.4.5", windows: "Windows 10.0.22631", libraryFolder: "C:\\Users\\alice\\Documents\\Etiuda Studio\\Catalogs",
  dataFolder: "C:\\Users\\alice\\AppData\\Roaming\\Etiuda Studio", openCatalogs: 2, teamsCount: 2, teammatesCount: 5, keyPrint: "9a3a782d7f8ff25b",
  enginePin: "ed671fc23517621fde06962b41002520464a9d2a", spelling: "en-US, pl", window: "1280 x 880 (maximised)", notifications: "supported",
  localMemory: "12 KB", lastStart: "2026-12-14 09:00", lastCrash: "not recorded",
  health: { library: "present", catCount: 4, signingKey: "present", relay: "relay reachable", background: "running", lastStart: "2026-12-14 09:00", lastCrash: "not recorded" },
};
async function bootMaintenance(browser, o) {
  const page = await browser.newPage();
  await page.setViewport({ width: o.size[0], height: o.size[1] });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: o.dark ? "dark" : "light" }]);
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  await page.evaluateOnNewDocument((o, payload) => {
    const base = {
      host: async () => Object.assign({ version: "0.1.0", tour: { offered: true, taken: true, at: 0 }, tabs: { open: [], on: "" }, signIn: [] }, o.pl ? { lang: "pl" } : {}),
      projects: async () => ({ root: "C:/studio", projects: [], sample: "" }),
      teams: async () => ({ teams: [] }),
      licence: async () => ({ error: null, licence: { status: "active" }, signIn: [] }),
      maintenance: async () => JSON.parse(JSON.stringify(payload)),
    };
    window.STUDIO = new Proxy(base, { get(t, k) {
      if (k in t) return t[k];
      if (typeof k !== "string" || k === "then") return undefined;
      return /^on[A-Z]/.test(k) ? () => {} : async () => ({ error: null });
    } });
  }, o, BROWSER_PAYLOAD);
  await page.goto(PAGE_URL, { waitUntil: "load" });
  await page.waitForSelector("#rail a", { timeout: 15000 });
  await page.waitForFunction(() => !document.querySelector(".e-launch-veil"), { timeout: 12000 }).catch(() => {});
  await page.evaluate((dark) => {
    document.body.classList.remove("e-launch", "e-launch-out");
    if (dark != null) document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  }, o.dark === undefined ? null : !!o.dark);
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none !important;animation:none !important}" });
  await page.evaluate(() => {
    const b = document.createElement("button");
    b.setAttribute("data-act", "to-screen"); b.setAttribute("data-v", "maintenance");
    b.style.cssText = "position:fixed;left:-99px;top:-99px";
    document.body.appendChild(b); b.click(); b.remove();
  });
  await page.waitForSelector("#mtPage", { timeout: 8000 });
  await sleep(250);
  return { page, errors };
}
const goPage = async (page, id) => {
  await page.evaluate((id) => {
    const b = document.querySelector('.sx-nav a[data-act="mt-page"][data-v="' + id + '"]');
    if (b) b.click();
  }, id);
  await sleep(250);
};
const geometry = (page) => page.evaluate(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top * 10) / 10, bottom: Math.round(b.bottom * 10) / 10, left: Math.round(b.left * 10) / 10, right: Math.round(b.right * 10) / 10, width: Math.round(b.width) }; };
  const pg = document.querySelector("#mtPage"), reset = document.querySelector("#mtResetRow"), btn = document.querySelector("#mtResetRow .btn");
  const secs = Array.from(document.querySelectorAll(".mt-sec"));
  return { page: r(pg), reset: r(reset), inPage: !!(pg && reset && pg.contains(reset)), lastSec: secs.length ? r(secs[secs.length - 1]) : null, height: innerHeight, fits: pg ? pg.scrollHeight <= pg.clientHeight + 1 : null,
    sideways: pg ? pg.scrollWidth > pg.clientWidth + 1 : null, scrolls: pg ? pg.scrollHeight - pg.clientHeight : 0,
    ink: btn ? getComputedStyle(btn).color : "", h2: (document.querySelector("#mtPage h2") || {}).textContent || "",
    tiles: document.querySelectorAll(".mt-h").length, dots: Array.from(document.querySelectorAll(".mt-h i")).map((i) => getComputedStyle(i).backgroundColor),
    secs: Array.from(document.querySelectorAll(".mt-sec")).map((e) => Math.round(e.getBoundingClientRect().left)) };
});
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + ".png") }); };

async function browserChecks() {
  if (!CHROME) { process.stderr.write("No Chrome browser found to drive\n"); asserted++; failed++; return; }
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: ["--hide-scrollbars", "--no-sandbox", "--allow-file-access-from-files"] });
  const IDS = ["health", "studio", "catalogs", "storage"];
  try {
    /* bt1: the reset row is pinned at the foot of every page, on a window too short for the page. */
    {
      const { page, errors } = await bootMaintenance(browser, { size: [1000, 400] });
      const rows = [];
      for (const id of IDS) {
        await goPage(page, id);
        const before = await geometry(page);
        await page.evaluate(() => { const p = document.querySelector("#mtPage"); p.scrollTop = p.scrollHeight; });
        await sleep(100);
        const after = await geometry(page);
        rows.push({ id, before, after });
      }
      const st = rows.find((r) => r.id === "storage");
      const others = rows.filter((r) => r.id !== "storage");
      const inFlow = !!st.before.reset && st.before.inPage && st.before.reset.top >= st.before.lastSec.bottom - 0.5
        && st.after.reset.bottom <= st.after.page.bottom + 0.5 && st.after.reset.top < st.before.reset.top;
      const scrolling = rows.filter((r) => r.before.scrolls > 8).map((r) => r.id);
      check(inFlow && others.every((r) => !r.before.reset) && st.before.scrolls > 8 && errors.length === 0,
        "bt1a at 1000 x 400 the reset row stands on Storage alone, inside the page under its sections, and scrolling the page brings it wholly into view; the other pages have none"
        + (inFlow ? "" : ": " + JSON.stringify([st.before.reset, st.after.reset, st.before.lastSec, st.after.page])));
      const m = /rgb\((\d+), (\d+), (\d+)\)/.exec(st.before.ink);
      check(!!m && +m[1] > 150 && +m[2] < 100 && +m[3] < 100, "bt1b the reset button is red: " + st.before.ink);
      await page.close();
    }
    /* bt2: the tiles, the sections, the narrow window, both themes and languages. */
    for (const [dark, pl] of [[false, false], [true, false], [false, true], [true, true]]) {
      const tag = (dark ? "dark" : "light") + (pl ? " Polish" : "");
      const wide = await bootMaintenance(browser, { size: [1280, 800], dark, pl });
      const g = {};
      for (const id of IDS) {
        await goPage(wide.page, id);
        g[id] = await geometry(wide.page);
        await shot(wide.page, "studio-" + id + "-" + (dark ? "dark" : "light") + (pl ? "-pl" : "") + "-1280x800");
      }
      check(g.health.tiles === 6 && g.health.dots.every((c) => c !== "rgba(0, 0, 0, 0)") && g.studio.secs.length === 2 && g.studio.secs[0] !== g.studio.secs[1]
            && g.catalogs.secs.length === 2 && g.storage.secs.length === 2 && IDS.every((id) => g[id].sideways === false) && !!g.storage.reset && IDS.every((id) => id === "storage" || !g[id].reset),
        "bt2a (" + tag + ") 1280 x 800: Health draws six tiles with their dots, the other pages two sections side by side, nothing runs sideways, the reset row on Storage alone");
      await wide.page.close();
      const narrow = await bootMaintenance(browser, { size: [900, 600], dark, pl });
      const n = {};
      for (const id of IDS) {
        await goPage(narrow.page, id);
        n[id] = await geometry(narrow.page);
        await shot(narrow.page, "studio-" + id + "-" + (dark ? "dark" : "light") + (pl ? "-pl" : "") + "-900x600");
      }
      check(IDS.every((id) => n[id].sideways === false)
            && n.studio.secs[0] === n.studio.secs[1] && narrow.errors.length === 0 && wide.errors.length === 0,
        "bt2b (" + tag + ") 900 x 600: one column of sections, nothing runs sideways");
      await narrow.page.close();
    }
    /* bt3: the keys. */
    {
      const { page, errors } = await bootMaintenance(browser, { size: [1280, 800] });
      await page.focus('.sx-nav a[data-v="storage"]');
      await page.keyboard.press("Enter");
      await sleep(300);
      const k = await page.evaluate(() => ({ h2: document.querySelector("#mtPage h2").textContent, on: document.activeElement && document.activeElement.getAttribute("data-v"),
        marked: document.activeElement && document.activeElement.getAttribute("aria-current") }));
      check(k.h2 === "Storage" && k.on === "storage" && k.marked === "page", "bt3a Enter on a page of the list opens it, marks it and leaves the hand on it: " + JSON.stringify(k));
      await page.keyboard.press("Tab");
      const next = await page.evaluate(() => document.activeElement.getAttribute("data-act"));
      check(next === "copy-report", "bt3b Tab from the last page reaches Copy report, the foot of the list: " + next);
      await page.keyboard.press("Enter");
      await sleep(200);
      await page.focus("#chrome #q");
      await page.keyboard.type("folder");
      await sleep(400);
      const f = await page.evaluate(() => ({ h2: (document.querySelector("#mtPage h2") || {}).textContent, secs: Array.from(document.querySelectorAll(".mt-sec h3")).map((e) => e.textContent),
        marks: document.querySelectorAll('.sx-nav a[aria-current="page"]').length, reset: !!document.querySelector("#mtResetRow") }));
      check(f.h2 === "folder" && f.secs.join() === "Catalogs,Storage" && f.marks === 0 && f.reset,
        "bt3c the bar's words find across the pages: the words stand as the heading, the sections that hold them, the reset row that holds them too, no page marked: " + JSON.stringify(f));
      await shot(page, "studio-found-light-1280x800");
      await page.keyboard.press("Escape");
      await sleep(300);
      const back = await page.evaluate(() => ({ q: document.querySelector("#chrome #q").value, h2: (document.querySelector("#mtPage h2") || {}).textContent,
        marks: document.querySelectorAll('.sx-nav a[aria-current="page"]').length }));
      check(back.q === "" && back.h2 === "Storage" && back.marks === 1, "bt3d Escape clears the words and the page they left comes back: " + JSON.stringify(back));
      check(errors.length === 0, "bt3e no page error in the run: " + JSON.stringify(errors));
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  process.stderr.write("maintenance-tab failed: " + (err && err.stack ? err.stack : err) + "\n");
  process.exit(1);
});
