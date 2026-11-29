/* PROJECTS AS PLACES (board 862): node tests/places.mjs [--keep].
 *
 * The button left of the tabs, or Ctrl+Up, lays every open project out beside the others as the window it is; one is
 * gone into with a press, Esc comes back, and the empty place makes a project where it stands. The page runs on
 * tests/page-stand-in.mjs over the real verbs of src/studio.mjs on a scratch root, as tests/plus-tab.mjs does.
 * Markup, state, words and files only.
 *
 *   pl1  the Overview tab's title names it and the key that lays the open catalogs side by side, in English and in Polish, and
 *        the tab wears the places' glyph (MOVED: the band's button left with the canvas, which gave its key to the Overview tab.
 *        Was: "the band's button says what one press does and its key, in English and in Polish")
 *   pl2a a tab left keeps the copy of its window that leave() took, inert: the card's face on the Overview, and the window the
 *        travel carries (MOVED: the rest of pl2 read the places' overlay, which the canvas's travel replaced)
 *
 * RETIRED with the places' overlay (the canvas's motion, tests/overview-motion.mjs, holds what replaced each), kept as they read:
 *   pl2  opened, the places are the open tabs in their order, the one on screen marked, a tab left keeping the copy of
 *        its window that leave() took, and each place saying its cards and its last publish; the desk's bubble goes down
 *   pl3  a screen reader is told how many there are and the keys
 *   pl4  the empty place, pressed, takes the places down and opens the New catalog tab, making nothing (it became a name
 *        field until board 1019 (12) made New catalog one way in)
 *   pl5  named there and pressed, the project is made on disk, its tab added after the others and remembered, and it is
 *        on screen (the places stayed up with it among them while the place named it)
 *   pl6  CONTROL: a name of spaces on that page makes nothing
 *   pl7  a place pressed opens its project and takes the places down (now ovm4: a face pressed travels into its catalog)
 *   pl8  Esc takes them down and opens nothing; any other act pressed takes them down first (now ovm7: a press while a
 *        window travels takes the travel down)
 *   pl9  the grid: every place and its caption inside the overlay, none over another, all one size, the window's shape
 *        (now ovm1: the window ends on its card's face)
 *   pl10 in Polish, a place's caption and what a screen reader hears
 *
 * WHAT IT CANNOT SEE, said rather than implied: the motion, the lift, focus and the keys' own listeners (the stand-in
 * has no layout, no events and no animation), and how the copies of the windows look, which is Maxim's eye.
 *
 * PROVED BY MAKING IT FAIL: PLACES_APP=<a copy of ui/app.js> reads that copy instead; the report of the build that
 * added this file lists the copies planted and what each reddened.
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
const SCRATCH = path.join(ROOT, "scratch", "places");
const EXPECTED = 3;
const source = process.env.PLACES_APP ? fs.readFileSync(path.resolve(process.env.PLACES_APP), "utf8") : undefined;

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
const folders = (root) => fs.readdirSync(root).sort().join("|");
const NB = String.fromCharCode(160);
const plain = (s) => String(s == null ? "" : s).split(NB).join(" ");

function pageOver(root, uiLang) {
  const calls = [];
  const api = {
    newProject: (n, l, o) => { calls.push(["newProject", n]); return wire(S.newProject(root, n, l, o)); },
    open: (d) => { calls.push(["open", d]); return wire(S.openProject(d)); },
    projects: () => wire(S.listProjects(root)),
    proposals: (d) => wire(S.listProposals(d)),
    tabs: (v) => { calls.push(["tabs", JSON.parse(JSON.stringify(v))]); return Promise.resolve({ error: null }); },
    saveCard: (d, i, p) => wire(S.saveCard(d, i, p)),
    cardHistory: (d, i) => wire(S.cardHistory(d, i)),
    discardUntouched: (d) => wire(S.discardUntouched(d)),
  };
  const home = loadPage({ api, uiLang, source });
  const P = home.page;
  P.S.host = { tour: { offered: true }, langs: S.builtLangs() };
  return { P, home, calls };
}
const has = (P, ...names) => names.every((n) => typeof P[n] === "function");
const kids = (node) => (node.children || []);

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const a = await S.newProject(root, "North shop", [{ code: "en" }, { code: "pl" }]);
  const shelf = (await S.addTag(a.dir, "shelf", { en: "Delivery", pl: "Dostawa" })).tag.id;
  await S.addCard(a.dir, shelf, "Card A", "Parcels leave on Monday.");
  const b = await S.newProject(root, "South shop", [{ code: "en" }, { code: "pl" }]);

  /* ---- 1. THE BUTTON ------------------------------------------------------------------------- */

  const { P, home, calls } = pageOver(root, "en");
  await P.ACTS["to-projects"]();
  P.paint();
  /* The Overview tab in the band, as paintTabs writes it into #tabs: its title and what it wears. */
  const ovTab = (pg) => {
    const html = pg.node("#tabs").innerHTML;
    const m = html.match(/<span[^>]*data-act="to-projects"[^>]*title="([^"]*)"[^>]*>([\s\S]*?)<\/span>/);
    return m ? { title: m[1], inner: m[2] } : { title: null, inner: "" };
  };
  const tab = ovTab(home);
  check(tab.title === "Go to the Overview (Ctrl+Up)" && /<svg/.test(tab.inner) && typeof P.ACTS["to-projects"] === "function",
    "pl1a the Overview tab is titled with what a press does and its key (the copywriter's \"Go to the Overview\"; was \"Overview (Ctrl+Up)\"), wears a glyph, and its "
    + "press has an act (MOVED twice. Was: \"... and the places have an act\", the places' overlay since gone; and before: \"the band's "
    + "button is titled and labelled with what it does and its key, wears a glyph and has an act\"): " + JSON.stringify(tab.title));
  const pl = pageOver(root, "pl");
  pl.P.paint();
  const plTab = ovTab(pl.home);
  check(plTab.title === "Przejdź do Przeglądu (Ctrl+strzałka w górę)",
    "pl1b in Polish, the Overview tab's title (was \"Przegląd (Ctrl+strzałka w górę)\"; MOVED before from the band's button, \"Pokaż otwarte katalogi obok siebie (Ctrl+strzałka w "
    + "górę)\"): " + JSON.stringify(plTab.title));

  /* ---- 2. A TAB LEFT KEEPS ITS WINDOW ---------------------------------------------------------- */

  await P.ACTS.open(el({ "data-act": "open", "data-dir": a.dir }));
  await sleep(30);
  await P.ACTS.open(el({ "data-act": "open", "data-dir": b.dir }));
  await sleep(30);
  const leftA = (P.S.tabs.find((t) => t.dir === a.dir) || {}).place || {};
  check(leftA.face && /\bface\b/.test(leftA.face.className) && leftA.face.inert === true,
    "pl2a the tab left keeps a copy of its window, inert: " + JSON.stringify(leftA.face && leftA.face.className));
  void calls; void folders; void plain; void kids; void has; void shelf;

  return finish(argv);
}

function finish(argv) {
  process.stdout.write("\nplaces  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  if (asserted !== EXPECTED) {
    process.stdout.write("places  expected " + EXPECTED + " assertions, ran " + asserted + "\n");
    failed++;
  }
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "places");
  else process.stdout.write("places  kept " + SCRATCH + "\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stdout.write("places  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
