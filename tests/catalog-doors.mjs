/* THE DOORS TO A CATALOG, AND NO SAMPLE BUTTON.
 *
 *     node tests/catalog-doors.mjs
 *
 * Node only, no window: the page's code runs on tests/page-stand-in.mjs over Studio's own verbs, as tests/launch-mark.mjs does.
 * Claims, one section each:
 *   1  "Open a catalog file…" stands in the rail's Start group and in Library's bar beside "Import replies…", which stays
 *      the importer; the act that picks the catalogs folder is named for what it does, "Change catalogs folder…", on the page of
 *      a catalog whose folder is gone and in the dialog it opens, and is no row of the rail or the bar: it stays in Settings
 *      "Import replies…" is spelt with its siblings' ellipsis wherever it opens a file picker (the rail, Library's bar and the
 *      empty block), in English and in Polish, and the picker's own title keeps none
 *   2  the act opens a dialog over catalog files alone and goes straight to the landing road "Import replies" gives a
 *      catalog: the same cover, the same landed catalog; a file that is no catalog is refused there in a sentence and never
 *      reaches the import wizard
 *   3  Studio holds no hard-coded sample: the empty block, the act, the bridge, the shell's channel and the style carry none
 *   4  the sample is an ordinary catalog landed once (Studio.seedSample): into an empty folder as one catalog holding the
 *      file's cards, and into a folder that already holds a catalog not at all
 *   5  the new words are in both languages
 * The seed's landing line is planted in a scratch copy of the tree (tests/plant-copy.mjs, 4a); the shell's flag is planted by
 * tests/shell-guards.mjs 17q. Each page check is planted red in memory (ETIUDA_PLANTS=off skips the plants): the marked line of ui/app.js is changed, the
 * page is loaded from that text and the check must fail. Nothing on disk is touched by a plant.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";
import * as Engine from "../src/engine.mjs";
import * as Studio from "../src/studio.mjs";
import { readCatalogDocument } from "../src/diff.mjs";
import { copyPlants, markHolder } from "./plant-copy.mjs";
import { uiCode } from "./ui-code.mjs";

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
  if (k.length !== 1) throw new Error("tests/catalog-doors.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  const fill = (t) => Object.keys(vars || {}).reduce((a, n) => a.split("{" + n + "}").join(vars[n]), t);
  return { en: fill(k[0]), pl: fill(TABLE.get(k[0])) };
};
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const ONLY = process.env.CATALOG_DOORS_ONLY || ""; /* a scratch copy runs the leg named, its plant planted */
const APP = fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const acts = (html) => (html.match(/data-act="[^"]+"/g) || []).map((a) => a.slice(10, -1)).filter((a) => a !== "team-new");
const tmp = (what) => fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-catalog-doors-" + what + "-"));

/* The page over a projects screen, its bridge answering as the shell does: a throw is the refusal's sentence. */
function stand(source, root, picks, heard, lang) {
  const refused = async (fn) => { try { return await fn(); } catch (e) { return { error: e && e.message, said: (e && e.said) || null }; } };
  const api = {
    projects: async () => Studio.listProjects(root),
    upgradePick: async (title, kind) => { heard.push(["upgradePick", title, kind]); return { error: null, file: picks.shift() || null }; },
    bringPick: async (title, all) => { heard.push(["bringPick", title, all]); const f = picks.shift() || null; return { error: null, file: f, kind: f ? (await Studio.bringKind(f)).kind : "" }; },
    pickRoot: async (title) => { heard.push(["pickRoot", title]); return { root, projects: null }; },
    upgradePlan: (file) => refused(() => Studio.upgradePlan(root, file)),
    upgradeLand: (file, name) => refused(() => Studio.upgradeLand(root, file, name)),
    importPick: async () => { heard.push(["importPick"]); return { file: null }; },
    proposals: async () => ({ error: "stand-in" }),
  };
  const G = loadPage({ api, uiLang: lang || "en", source });
  G.page.S.host = { tour: { offered: true }, langs: Studio.builtLangs() };
  G.page.S.root = root; G.page.S.projects = []; G.page.S.screen = "projects"; G.page.S.q = "";
  return G;
}

/* Sections 1 and 3's page: rail, library bar and the empty block, as they paint. */
function screens(source, lang) {
  const root = tmp("screens");
  try {
    const G = stand(source, root, [], [], lang);
    const S = G.page.S;
    G.page.paintRail();
    const rail = G.node("#rail").innerHTML;
    S.home = "overview"; G.page.paintProjects();
    const empty = G.node("#main").innerHTML;
    S.projects = [{ dir: path.join(root, "a"), name: "a", counts: { cards: 3 }, rev: 0 }];
    S.home = "library"; G.page.paintProjects();
    const bar = G.node("#main").innerHTML;
    return { rail, empty, bar, hasSampleAct: !!(G.page.ACTS && G.page.ACTS["sample-open"]) };
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}
const barOf = (html) => { const m = /<div class="lib-bar-acts">([^]*?)<\/div>/.exec(html); return m ? m[1] : ""; };
const startOf = (rail) => { const i = rail.indexOf(">Start<"); const j = rail.indexOf(">Studio<"); return i >= 0 && j > i ? rail.slice(i, j) : ""; };

function doorsHeld(source) {
  const r = screens(source);
  const start = startOf(r.rail), bar = barOf(r.bar);
  return acts(start).join() === "open-catalog,bring"
    && /Open a catalog file…/.test(start) && /Import replies…/.test(start) && !/Change catalogs folder/.test(start) && !/Open a folder/.test(start)
    && acts(bar).join() === "open-catalog,bring"
    && /Open a catalog file…/.test(bar) && !/Change catalogs folder/.test(bar) && !/Open a folder/.test(bar);
}

/* Section 2: the act, driven, with the sample file as the catalog and a spreadsheet as the other. */
async function actDriven(source) {
  const root = tmp("act"), heard = [];
  const sheet = path.join(root, "replies.csv");
  fs.mkdirSync(root, { recursive: true });
  fs.writeFileSync(sheet, "Question,Reply\nWhere is my order?,It is on its way.\n", "utf8");
  const sample = Engine.sampleCatalog();
  const want = readCatalogDocument(sample).cards.length;
  try {
    const out = {};
    const G = stand(source, root, [sample], heard);
    await G.page.ACTS["open-catalog"]();
    out.cover = G.page.S.cover === "upgrade" && !!G.page.S.up && G.page.S.up.counts.cards === want;
    out.asked = JSON.stringify(heard[0]);
    await G.page.ACTS["do-upgrade"]();
    out.landed = !!G.page.S.open && G.page.S.open.counts.cards === want && Studio.listProjects(root).projects.length === 1;

    /* The same file through Import replies lands the same cover (a second, fresh catalogs folder). */
    const root2 = tmp("bring"), heard2 = [];
    try {
      const B = stand(source, root2, [sample], heard2);
      await B.page.ACTS.bring();
      out.sameCover = B.page.S.cover === "upgrade" && !!B.page.S.up
        && B.page.S.up.counts.cards === want && heard2.length === 1 && heard2[0][0] === "bringPick" && heard2[0][1] === "Import replies";
    } finally { fs.rmSync(root2, { recursive: true, force: true }); }

    /* A spreadsheet: refused with a sentence, no cover, no wizard. */
    const root3 = tmp("refuse"), heard3 = [];
    try {
      const R = stand(source, root3, [sheet], heard3);
      await R.page.ACTS["open-catalog"]();
      const said = R.page.saidText ? R.page.saidText(R.page.S.err) : String(R.page.S.err || "");
      out.refused = !!R.page.S.err && R.page.S.cover === null && !R.page.S.wiz && /not a catalog|table|catalog file/i.test(said)
        && heard3.every((h) => h[0] === "upgradePick") && Studio.listProjects(root3).projects.length === 0;
      out.said = said.slice(0, 90);
    } finally { fs.rmSync(root3, { recursive: true, force: true }); }
    return out;
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}

/* ---- 1 ---- */
{
  const r = screens(APP);
  const start = startOf(r.rail), bar = barOf(r.bar);
  check(acts(start).join() === "open-catalog,bring", "1a the rail's Start group holds Open a catalog file… and Import replies…, in that order, and no act to change the catalogs folder: " + acts(start).join());
  check(acts(bar).join() === "open-catalog,bring", "1b Library's bar holds the same two: " + acts(bar).join());
  check(!/pick-root|Change catalogs folder|Zmień folder katalogów/.test(start + bar) && !/Open a folder/.test(start + bar),
    "1c CONTROL: neither place carries the folder act, under either name");
}

{
  /* 1d: the importer's label opens a picker, so it ends in the ellipsis its siblings use, in every place and both languages */
  const labelIn = (html, label) => html.replace(/<svg[^]*?<\/svg>/g, "").split(">" + label + "<").length - 1;
  for (const [lang, label, bare] of [["en", "Import replies…", "Import replies"], ["pl", "Importuj odpowiedzi…", "Importuj odpowiedzi"]]) {
    const r = screens(APP, lang);
    const start = r.rail;
    const where = { rail: labelIn(start, label), bar: labelIn(barOf(r.bar), label), empty: labelIn(r.empty, label) };
    const bareOnes = labelIn(start, bare) + labelIn(barOf(r.bar), bare) + labelIn(r.empty, bare);
    check(where.rail === 1 && where.bar === 1 && where.empty === 1 && bareOnes === 0,
      "1d " + lang + ": the importer is " + label + " in the rail, Library's bar and the empty block, and nowhere without its ellipsis: " + JSON.stringify(where) + " bare " + bareOnes);
  }
}

{
  /* 1e: the two places the act stays still work: its press asks the folder dialog under its own title (the moved-folder page's
     button, section 6, and Settings' row, tests/screen-tabs.mjs st7b, both run this act) */
  const root = tmp("pick"), heard = [];
  try {
    const G = stand(APP, root, [], heard);
    await G.page.ACTS["pick-root"]();
    check(heard.length === 1 && heard[0][0] === "pickRoot" && heard[0][1] === "Change catalogs folder",
      "1e the folder act still asks the dialog, titled Change catalogs folder: " + JSON.stringify(heard));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
}

/* ---- 2 ---- */
{
  const r = await actDriven(APP);
  check(r.cover && r.asked === JSON.stringify(["upgradePick", "Open a catalog file", "Etiuda catalog file"]),
    "2a Open a catalog file… asks the dialog over Etiuda catalog files alone and shows the upgrade cover of the picked file: " + r.asked);
  check(r.landed, "2b the cover's press lands the file as one catalog holding its cards");
  check(r.sameCover, "2c CONTROL: Import replies, given the same file, shows the same cover through its own door, so the two doors share one landing");
  check(r.refused, "2d a file that is no catalog is refused in a sentence, with no cover, no import wizard and nothing landed: " + JSON.stringify(r.said));
}

/* ---- 3 ---- */
{
  const r = screens(APP);
  const preload = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
  const main = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const html = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8");
  /* MOVED: the start block is the handoff's list, Open a catalog file between New catalog and Bring in your replies. Was:
     acts(...).join() === "new,bring", "3a the empty block offers New catalog and Bring in your replies and no sample"
     MOVED again: Add the practice catalog closes the block, for a person who removed it. */
  check(acts(r.empty.slice(r.empty.indexOf('<div class="none">'))).join() === "new,open-catalog,bring,practice-add" && !/sample/i.test(r.empty) && !r.hasSampleAct,
    "3a the empty block offers New catalog, Open a catalog file, Import replies and Add the practice catalog, and no sample: " + acts(r.empty).join());
  const page = uiCode(ROOT);
  check(!/sample-?pick|samplePick|sample-open/.test(preload + main + page) && !/none-sample|none-note/.test(html + page),
    "3b the bridge, the shell's channel, the act and the style carry no sample press");
}

/* ---- 4 ---- */
{
  const sample = Engine.sampleCatalog();
  const doc = readCatalogDocument(sample);
  const root = tmp("seed");
  const others = [];
  try {
    const first = await Studio.seedSample(root);
    const listed = Studio.listProjects(root).projects;
    check(first.seeded === true && listed.length === 1 && listed[0].counts.cards === doc.cards.length && listed[0].name === "Sample catalog"
          && first.dir === listed[0].dir && fs.readdirSync(root).length === 1,
      "4a an empty catalogs folder gets the sample as one ordinary catalog holding the file's cards (" + doc.cards.length + "), the answer saying where it landed, and nothing else left in the folder: " + JSON.stringify({ listed: listed.map((p) => [p.name, p.counts.cards]), dir: first.dir, entries: fs.readdirSync(root) }));
    let again = null;
    try { again = await Studio.seedSample(root); } catch (e) { again = { seeded: "threw " + (e && e.code) }; }
    check(again.seeded === false && again.why === "not-empty" && Studio.listProjects(root).projects.length === 1,
      "4b a folder that holds a catalog gets none: " + JSON.stringify(again));

    /* 4c: a folder holding some other file is left as it is, never seeded into */
    const busy = tmp("seed-files"); others.push(busy);
    fs.writeFileSync(path.join(busy, "notes.txt"), "a lead's own file", "utf8");
    let c = null;
    try { c = await Studio.seedSample(busy); } catch (e) { c = { seeded: "threw " + (e && e.code) }; }
    check(c.seeded === false && c.why === "not-empty" && fs.readdirSync(busy).join() === "notes.txt" && fs.readFileSync(path.join(busy, "notes.txt"), "utf8") === "a lead's own file",
      "4c a folder holding another file gets none and is left exactly as it was: " + JSON.stringify({ c, entries: fs.readdirSync(busy) }));

    /* 4c2: Studio's own hold file, which a synced or shared folder carries, does not count as another file */
    const held = tmp("seed-hold"); others.push(held);
    fs.writeFileSync(path.join(held, ".etiuda-studio-hold"), "{}", "utf8");
    let h = null;
    try { h = await Studio.seedSample(held); } catch (e) { h = { seeded: "threw " + (e && e.code) }; }
    check(h.seeded === true && Studio.listProjects(held).projects.length === 1,
      "4c2 CONTROL: a folder holding only Studio's own hold file is still Studio's empty folder and gets the sample: " + JSON.stringify(h));

    /* 4d: a landing that fails half way leaves nothing behind, and says so by throwing, so nothing is kept as done */
    const half = tmp("seed-half"); others.push(half);
    const realWrite = fs.writeFileSync;
    fs.writeFileSync = function (f, ...rest) {
      if (typeof f === "string" && /draft\.json$/.test(f) && f.indexOf(".seeding-") >= 0) throw Object.assign(new Error("EIO: stand-in, write " + f), { code: "EIO" });
      return realWrite.call(this, f, ...rest);
    };
    let threw = null;
    try { await Studio.seedSample(half); } catch (e) { threw = e && e.code; } finally { fs.writeFileSync = realWrite; }
    check(threw === "EIO" && fs.readdirSync(half).length === 0 && Studio.listProjects(half).projects.length === 0,
      "4d a landing that fails half way throws and leaves no catalog and no folder behind: " + JSON.stringify({ threw, entries: fs.readdirSync(half) }));
    const retry = await Studio.seedSample(half);
    check(retry.seeded === true && Studio.listProjects(half).projects.length === 1,
      "4d2 CONTROL: the same folder, tried again, lands the sample whole: " + JSON.stringify({ seeded: retry.seeded }));

    /* 4e: the folder's name is in the interface's language; 4f: a folder that is not there yet is made for it */
    const pl = path.join(tmp("seed-pl"), "Etiuda Studio"); others.push(path.dirname(pl));
    const e = await Studio.seedSample(pl, "pl");
    const lp = Studio.listProjects(pl).projects;
    check(e.seeded === true && lp.length === 1 && lp[0].name === "Przykładowy katalog",
      "4e a Polish Studio's sample is named in Polish, and the folder that was not there is made for it (4f): " + JSON.stringify(lp.map((p) => p.name)));
  } finally { fs.rmSync(root, { recursive: true, force: true }); for (const d of others) fs.rmSync(d, { recursive: true, force: true }); }
}

/* ---- 5 ---- */
{
  const en = loadPage({ uiLang: "en" }), pl = loadPage({ uiLang: "pl" });
  const words = { "Open a catalog file…": "Otwórz plik katalogu…", "Open a catalog file": "Otwórz plik katalogu",
    "Change catalogs folder…": "Zmień folder katalogów…", "Change catalogs folder": "Zmień folder katalogów",
    "Import replies…": "Importuj odpowiedzi…", "Import replies": "Importuj odpowiedzi" };
  const ok = Object.keys(words).every((k) => en.sandbox.STUDIO_T.T(k) === k && pl.sandbox.STUDIO_T.T(k) === words[k]);
  check(ok, "5a the six words read in English and in Polish");
}

/* ---- 6: the screen of a catalog whose folder moved, 7: the Changes screen's one line about its list ---- */
/* The button there runs pick-root, which CHANGES THE CATALOGS ROOT (a single catalog's folder: its parent becomes the root and that catalog
   opens in a new tab; a folder of catalogs: it becomes the root), so it is named for that, as the rail's is, and not "Open a folder". */
function movedHeld(source, lang, id) {
  const G = loadPage({ uiLang: lang, source });
  const S = G.page.S;
  if (id) S.tabs = [{ dir: "C:\\Gone\\Alpha", name: "Alpha", rev: 1, id }];
  S.screen = "unopened"; S.unopened = { dir: "C:\\Gone\\Alpha", name: "Alpha", err: { frame: "{DIR} holds no catalog", vars: { DIR: "C:\\Gone\\Alpha" } } };
  G.page.paintMain();
  const html = G.node("#main").innerHTML;
  const want = lang === "pl" ? "Zmień folder katalogów…" : "Change catalogs folder…";
  /* The copywriter's sentence for the moved catalog, read from the table: with the second act where the tab remembers the catalog's id. */
  const enc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const opening = "{NAME}'s folder is no longer at {FOLDER}. If its drive is disconnected, the catalog opens again when the drive is connected. If ";
  const said = enc(tableSaid(opening + (id ? "this" : "the whole"), { NAME: "Alpha", FOLDER: "C:\\Gone\\Alpha" })[lang]);
  const point = /data-act="point-catalog"/.test(html);
  return /data-act="pick-root"/.test(html) && html.replace(/<svg[^]*?<\/svg>/g, "").indexOf(">" + want + "<") >= 0 && !/Open a folder|Otwórz folder/.test(html)
    && html.indexOf(said) >= 0 && point === !!id;
}
/* A real catalog whose list of changes was damaged (set aside on the next change) or cannot be read at all (a folder where the file
   is), then changed for real: the publish window's count opens the list, and the quiet line heads it; a set-aside list still lists the
   change made since, whose Undo takes it back with the line still there. */
const wireUp = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))),
  (e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
async function noteHeld(source, lang, kind) {
  const root = tmp("note-" + kind);
  const dir = (await Studio.newProject(root, "Alpha", [{ code: "en", name: "English" }, { code: "pl", name: "Polski" }])).dir;
  const shelf = (await Studio.addTag(dir, "shelf", { en: "Docks", pl: "Doki" })).tag.id;
  const card = (await Studio.addCard(dir, shelf, "Wharf lantern", "Lit at dusk.")).card;
  const list = path.join(dir, "changes.json");
  if (kind === "set-aside") fs.writeFileSync(list, "{ not a list", "utf8");
  else { fs.renameSync(list, list + ".moved"); fs.mkdirSync(list); }
  await Studio.saveCard(dir, card.id, { body: { en: "Lit at dawn." } });
  const api = { open: (d) => wireUp(Studio.openProject(d)), publishPlan: (d) => wireUp(Studio.publishPlan(d)),
    changesSince: (d) => wireUp(Studio.changesSince(d)), undoChange: (d, n, s) => wireUp(Studio.undoChange(d, n, s)),
    desks: async () => ({ error: null, desks: [] }), teams: async () => ({ error: null, teams: [] }) };
  const G = loadPage({ uiLang: lang, source, api });
  const S = G.page.S;
  const open = await wireUp(Studio.openProject(dir));
  open.project.teams = [{ team: "t-0123456789abcdef" }];
  Object.assign(S, { screen: "project", section: "cards", lang: "en", open, sel: null });
  try { await G.page.ACTS.publish(); } catch (e) { return false; }
  const note = S.chg && S.chg.note;
  if (!note || note.kind !== kind) return false;
  const dlg = () => String(G.node("#dlg").innerHTML);
  const count = (/data-act="pr-count" data-k="([a-z])"/.exec(dlg()) || [])[1];
  if (!count) return false;
  G.page.ACTS["pr-count"]({ getAttribute: (k) => (k === "data-k" ? count : null) });
  const words = {
    en: { "set-aside": tableSaid("The earlier list of changes could not be read.", { FILE: note.file }).en,
          unread: "The list of changes could not be read, nor a copy of it written, so changes to this catalog are not being listed here and cannot be undone. The catalog itself saves as usual." },
    pl: { "set-aside": tableSaid("The earlier list of changes could not be read.", { FILE: note.file }).pl,
          unread: "Nie udało się odczytać listy zmian ani zapisać jej kopii, więc zmiany w tym katalogu nie trafiają teraz na tę listę i nie można ich cofnąć. Sam katalog zapisuje się jak zwykle." },
  };
  const line = '<p class="lede chg-note" data-note="' + kind + '">' + words[lang][kind].replace(/&/g, "&amp;");
  const h1 = dlg();
  if (h1.indexOf('<div class="pwc-list" id="pwcList"') < 0 || h1.indexOf(line) < 0) return false;
  if (kind === "unread") return !/data-act="pr-undo"/.test(h1);
  const n = +((/data-act="pr-undo" data-n="(\d+)"/.exec(h1) || [])[1] || 0);
  if (!n) return false;
  await G.page.ACTS["pr-undo"]({ getAttribute: (k) => (k === "data-n" ? String(n) : null) });
  const back = (await Studio.openProject(dir)).draft.cards.find((c) => c.id === card.id);
  const h2 = dlg();
  return !!back && back.body.en === "Lit at dusk." && h2.indexOf(line) >= 0 && h2.indexOf('data-n="' + n + '"') < 0;
}
{
  check(movedHeld(APP, "en") && movedHeld(APP, "pl"),
    "6 the moved catalog's screen offers the pick-root act under the rail's own name, Change catalogs folder…, and its sentence names that button and says it tells Studio where to look for all its catalogs, in English and in Polish, where the tab remembers no id");
  check(movedHeld(APP, "en", "c-alpha") && movedHeld(APP, "pl", "c-alpha"),
    "6b where the tab remembers the catalog's id the screen offers Point to this catalog's folder… beside it, and its sentence names both, in English and in Polish");
  const notes7 = [];
  for (const l of ["en", "pl"]) for (const k of ["set-aside", "unread"]) notes7.push(await noteHeld(APP, l, k));
  check(notes7.every(Boolean),
    "7 a real change made after the list of changes was damaged or became unreadable: the publish window's count opens the list, which says in one quiet line, in English and in Polish, that the earlier list was set aside as a copy (the copy's path) or could not be read, and that the catalog itself saves as usual; a change listed since the copy is undone there, the line staying: " + JSON.stringify(notes7));
}

/* ---- the plants: each turns its check red on a copy of the page's text ---- */
if (PLANTS_OFF) console.log("  NOT RUN the plants, each turning a check above red on a copy of ui/app.js (ETIUDA_PLANTS=off)");
else if (!ONLY) {
  const plant = (tag, from, to, unmark) => {
    const at = markHolder(ROOT, "ui/app.js", tag), text = fs.readFileSync(path.join(ROOT, at), "utf8");
    const lines = text.split("\n").filter((l) => l.includes("/* plant:" + tag + " */"));
    if (lines.length !== 1) throw new Error("plant " + tag + " is on " + lines.length + " lines");
    if (lines[0].split(from).length !== 2) throw new Error("plant " + tag + " substitution does not match once");
    const out = text.replace(lines[0], lines[0].replace(from, to));
    return { [at]: unmark ? out.replace(unmark, "") : out };
  };
  const plants = [
    ["oc-rail", "1a, rail loses the file door", () => doorsHeld(plant("oc-rail", 'railAct("open-catalog"', 'railAct("open-catalog-gone"'))],
    ["oc-bar", "1b, bar loses the file door", () => doorsHeld(plant("oc-bar", 'data-act="open-catalog"', 'data-act="open-catalog-gone"'))],
    ["moved-label", "6, the moved screen's button back to Open a folder", () => movedHeld(plant("moved-label", 'T("Change catalogs folder…")', 'T("Open a folder")'), "en")],
    ["chg-note", "7, the list's line not painted", () => noteHeld(plant("chg-note", 'return \'<p class="lede chg-note"', 'return "" && \'<p class="lede chg-note"', "/* plant:chg-note */"), "en", "set-aside")],
    ["oc-pick", "2a, dialog not over catalog files", async () => { const r = await actDriven(plant("oc-pick", 'T("Etiuda catalog file")', 'T("All files")')); return r.cover && r.asked === JSON.stringify(["upgradePick", "Open a catalog file", "Etiuda catalog file"]); }],
  ];
  let red = 0;
  for (const [tag, what, run] of plants) {
    const held = await run();
    if (!held) red++;
    check(!held, "plant " + tag + " (" + what + ") turns its check red");
  }
  check(red === plants.length, "all " + plants.length + " plants were red");
}

/* The seed's own line, in src/studio.mjs, planted in a scratch copy of the tree where the page's text cannot reach it. */
if (!ONLY) copyPlants({
  root: ROOT, self: fileURLToPath(import.meta.url), label: "catalog-doors", onlyVar: "CATALOG_DOORS_ONLY", timeout: 240000,
  check, skip: (line) => console.log("  skip " + line),
  plants: [
    { mark: "seed-road", leg: "4a", rel: "src/studio.mjs", line: "    return { seeded: false, why: \"planted\" };" },
    { mark: "seed-not-empty", leg: "4c", rel: "src/studio.mjs", line: "  void 0;" },
    { mark: "seed-clean", leg: "4d", rel: "src/studio.mjs", line: "    try { void 0; }" },
  ],
});

console.log("catalog-doors " + (asserted - failed) + "/" + asserted);
/* Exits itself: the page stand-in keeps timers that would hold the process open after the last line. */
process.exit(failed ? 1 : 0);
