/* THE EDITORS' HOST: THE INTENT AND CATEGORY WINDOWS STAND OVER THE TABLE IN THE DESK'S OWN STACK (board 1018, piece G).
 *
 * gate-kind: node
 *
 *     node tests/editor-host.mjs [--keep]
 *
 * The rule for the editors, the desk's own: no dragging; each open editor takes its own place, side by side
 * while there is room and a stack when there is not; one action button with a count, which shows the minimised editors side by
 * side, shrunk, to pick one. ui/editor-stack.js is that rule as arithmetic (tests/editor-stack.mjs is its oracle); this leg holds
 * the page's host of it in ui/app.js: that the page opens, places, minimises, brings back, closes and keeps the windows as the
 * rule says, and that a dialog of another kind never leaves two modal layers at once. The page runs on tests/page-stand-in.mjs
 * with its bridge answered by the real module over a scratch catalog, so what a window saves is written to a real draft.
 *
 *   edh1   New intent opens the intent window's new mode in the host, not in the cover: one window, alone, centred under the band
 *   edh2   a category opened from its row's pencil takes its own window beside it at 1920, in a row: 188 and 972, one top
 *   edh3   at 960 the two stack: the one in hand in front a head lower, the other's head above it a step smaller
 *   edh4   minimise: the other stands alone, the minimised one is hidden and not redrawn, and the button shows a count of 1
 *   edh5   the button with one minimised brings it straight back, in hand, the row restored
 *   edh6   the button says the unsaved work is kept while a minimised window holds a new entry's typing, and is not amber for it
 *          (was: amber exactly then; amber is the changed-since mark now, edh27)
 *   edh7   with two minimised the button opens the showcase, both at half size, the last used ringed; a digit picks one back
 *   edh8   a press on the dim minimises every editor and puts the table in front: nothing modal, the dim gone, the button counts 2
 *   edh9   a short Esc is the X of the window in hand: a saved one ends as Cancel does (its typing not written, kept for the Undo
 *          bar; moved: it ended as Done, its typing on disk), a new one ends with
 *          its typing kept for the Undo bar, whose Undo brings the window back with it; a saved intent opened while a new one
 *          holds typing opens its own window beside it, the new one keeping its typing and nothing going to the Undo bar (moved
 *          with the windows keyed by entry: was "a saved intent takes the intent window: the staged one goes to the Undo bar")
 *   edh10  Esc held closes every editor at once, the new entries' typing kept for the one Undo, which brings them back
 *   edh11  F6 walks the windows showing in the order opened, then the desk with every one minimised, then the button
 *   edh12  a tab switch hides the windows and the tab coming back shows them again, the staged typing in place; the other
 *          project shows none of them
 *   edh13  a dialog of another kind opened over editors holds them whole: the host inert under it, the windows not redrawn,
 *          Esc closing the dialog and not a window; it closing gives them back
 *   edh14  S.cover and the host were never modal at once, at every step of this leg
 *   edh15  Enter in a window's field presses that window's own solid button (moved here from tests/cover-enter.mjs ce17, where the
 *          New intent and New category cover was pressed), and edh15b, from nothing, the window in hand's
 *   edh17  a saved entry's window wears Changed exactly while the changed-since door names its entry, asked of the shell for the
 *          project on screen
 *   edh19  Tab and Shift+Tab stay inside the window in front while editors are up under the dim: past the last control to the
 *          first, before the first to the last, from outside the window into it; inside, Tab is the browser's own
 *   edh19b F6 still walks to the table, and with every editor at rest Tab is the page's again
 *   edh17b in Polish that head says Zmieniona, the one item's form (an intent, a category and a card are all feminine), while the
 *          list's chip keeps the plural, Zmienione
 *   edh20  Ctrl+W and Ctrl+F4 step aside while a window stands over the table: a new intent half typed keeps its tab, its window and
 *          its typing, and the keys do nothing
 *   edh21  the tab's X, with every editor minimised and a new entry half typed in one, keeps the tab: the window comes forward with
 *          its typing and says why the catalog stayed open; edh21b, the middle button the same
 *   edh22  Create whose tab went away while the name was being made still writes the rest (an intent's Name and Comment action)
 *          before its window ends there
 *   edh30  stepping on from a category's or a scenario's window holding changes leaves them on the Undo bar, which brings them back;
 *          nothing is written
 *   edh30b with words in the search bar the step goes to the next category the list shows, and at the last one the button is off
 *   edh23  a minimised window brought back after its entry was changed elsewhere shows the entry as it now stands
 *   edh23b a window showing while its entry is changed elsewhere is drawn again with the entry as it now stands
 *   edh24  a Jump on a finding about an intent or a category opens that entry's window over the table, on the finding's language,
 *          the field it names focused; an entry no longer in the draft opens none; edh24b the category's, beside the intent's;
 *          edh24c a Jump from inside a window to a card minimises the windows it came from and opens the card's window in front
 *          (moved with board 1018, H, the editor windows: was "minimises the editors first and shows the card on the table")
 *   edh25  a ticked intent's own button on a card opens the intent's window
 *   edh26  a saved entry's foot says Not saved yet while the window holds its typing (moved: it said Saving while the typing waited to
 *          save), the retry line while the disk has refused its Save, and Saved to the draft once the retry took, each said in place;
 *          another entry's save does not move it
 *   edh27  the button is amber and says "Changes to publish: N" for the minimised windows whose entry the changed-since read names new or
 *          changed, and nothing for the ones it does not name; a window still showing is not counted
 *   edh27b a publish (the catalog's rev moving) asks the read again, so the count and the mark go
 *   edh28  two windows of one kind: a second intent opens its own window beside the first, its fields' ids its own (-w2), and a
 *          key in each window's field, then its Save, saves that window's intent
 *   edh18  every leg ran
 *
 * WHAT IT CANNOT SEE, said rather than implied: how the windows look, the real heights a window measures, the focus and the
 * caret (the stand-in has no layout and no focus), the dim's blur. Those are checked by the window legs and by eye.
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs), one plant per deciding line, each named with
 * the leg it reddens at the foot of this file. ETIUDA_PLANTS=off skips them and counts each. EDITOR_HOST_APP=<a copy of
 * ui/app.js> reads that copy instead, which is how the leg was shown red on the tree before the host.
 *
 * Every word in the fixtures is invented. Node only, no window, no network. Exit 0 when every check holds, 1 when any fails.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DRAFT_FILE } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { copyPlants } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "editor-host");
const EXPECTED = 68 + 8 + 4 + 1 + 1 + 1;
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const pinShortcuts = fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "shortcuts.js"), "utf8");
const source = process.env.EDITOR_HOST_APP ? fs.readFileSync(path.resolve(process.env.EDITOR_HOST_APP), "utf8") : undefined;

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
function skip(line) { skipped++; process.stdout.write("  skip " + line + "\n"); }
const J = JSON.stringify;
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wire = (p) => Promise.resolve(p)
  .then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));

async function main(argv) {
  clearScratch(SCRATCH);
  const S = await import("../src/studio.mjs");
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const L = [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }];

  /* ---- two catalogs and a page over the real verbs --------------------------------------------- */
  async function project(name) {
    const made = await S.newProject(root, name, L);
    const dir = made.dir;
    const p = { dir, file: path.join(dir, DRAFT_FILE) };
    p.shelf = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
    p.shelf2 = (await S.addTag(dir, "shelf", { en: "Fees", pl: "Opłaty" })).tag.id;
    p.r1 = (await S.addTag(dir, "request", { en: "changing your berth", pl: "zmianą miejsca" })).tag.id;
    p.r2 = (await S.addTag(dir, "request", { en: "asking about the tide", pl: "pytaniem o pływ" })).tag.id;
    await S.addCard(dir, p.shelf, "Berths", "Berths are given at the quay.");
    return p;
  }
  const A = await project("Harbour"), B = await project("Marina");
  const known = {
    addTag: (...a) => wire(S.addTag(...a)), saveTag: (...a) => wire(S.saveTag(...a)), renameTag: (...a) => wire(S.renameTag(...a)),
    deleteTag: (...a) => wire(S.deleteTag(...a)), deleteTags: (...a) => wire(S.deleteTags(...a)), cardHistory: (d, i) => wire(S.cardHistory(d, i)),
  };
  /* Whatever else the page asks of the shell answers as a shell with nothing to say would. */
  const api = new Proxy(known, { get: (o, k) => (k in o ? o[k] : typeof k === "string" ? async () => ({ error: "not in this leg" }) : undefined) });
  const h = loadPage({ uiLang: "en", api, source }), P = h.page, sb = h.sandbox;
  const node = (sel) => h.node(sel);
  sb.innerWidth = 1920;   /* two of the editor panel's 760 stand side by side */
  const get = (n) => { try { return P.__get(n); } catch (e) { return undefined; } };
  const opened = async (p) => {
    const o = await wire(S.openProject(p.dir));
    return Object.assign({}, o, { lint: o.lint || { errors: 0, warnings: 0, rows: [] }, awaiting: o.awaiting || [] });
  };
  P.S.host = { tour: { offered: true }, langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } } };
  P.S.screen = "projects"; P.S.tabs = [];
  P.landOn(await opened(A));
  P.S.section = "intents";
  ["intent", "category", "card"].forEach((k) => { node("#edw-" + k).offsetHeight = 500; });
  /* The button's classes, read as the page writes them (the stand-in's classList records nothing). */
  const fabClass = new Set(["disc", "q", "eds"]);
  node("#discEds").classList = { add: (c) => fabClass.add(c), remove: (c) => fabClass.delete(c), contains: (c) => fabClass.has(c),
    toggle: (c, on) => { if (on === undefined ? !fabClass.has(c) : on) fabClass.add(c); else fabClass.delete(c); } };
  const press = async (act, attrs) => {
    const r = P.ACTS[act]({ getAttribute: (k) => ((attrs || {})[k] == null ? null : String((attrs || {})[k])) });
    await r; await sleep(0);
    probe(act);
  };
  /* The keyboard as the page hears it: every keydown listener on the document, capture first, stopping where one stops. */
  function key(k, extra) {
    const ev = Object.assign({ key: k, repeat: false, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, isComposing: false,
      target: h.doc.body, defaultPrevented: false, stopped: false }, extra || {});
    ev.preventDefault = () => { ev.defaultPrevented = true; };
    ev.stopImmediatePropagation = () => { ev.stopped = true; };
    ev.stopPropagation = () => { ev.stopped = true; };
    for (const capture of [true, false]) {
      for (const x of h.doc.heard) {
        if (x.type !== "keydown" || x.capture !== capture) continue;
        x.fn(ev);
        if (ev.stopped) { probe("key " + k); return ev; }
      }
    }
    probe("key " + k);
    return ev;
  }
  const typeIn = (sel, l, field, v) => {
    const e = node(sel); e.id = sel.slice(1); e.value = v; e.attrs["data-tw"] = field; e.attrs["data-l"] = l;
    h.doc.heard.filter((x) => x.type === "input").forEach((x) => x.fn({ target: e }));
  };
  const eds = () => get("edsHere") ? get("edsHere")() : null;
  const lay = () => get("edLast") || { mode: "", items: [] };
  const at = () => lay().items.map((i) => i.kind + " " + i.x + " " + i.y + (i.scale !== 1 ? " s" + i.scale : "")).sort().join(", ");
  const modal = () => (get("edsModal") ? !!get("edsModal")() : false);
  const place = (W) => { sb.innerWidth = W; sb.heardWindow.filter((x) => x.type === "resize" && /edPlace/.test(String(x.fn))).forEach((x) => x.fn()); };
  /* A press inside a window, as the page's pointerdown hears it before the press's own act. */
  const pressIn = (kind) => h.doc.heard.filter((x) => x.type === "pointerdown" && x.capture)
    .forEach((x) => x.fn({ type: "pointerdown", target: { closest: (sel) => (sel === ".edw[data-kind]" ? { getAttribute: () => kind } : null) } }));
  const until = async (cond) => { for (let i = 0; i < 100 && !cond(); i++) await sleep(20); };
  const both = [];
  function probe(step) { if (P.S.cover && modal()) both.push(step); }
  const html = (k) => node("#edw-" + k).innerHTML;
  const fab = () => node("#discEds");

  /* ---- edh1: New intent opens in the host ------------------------------------------------------ */
  const dlgBefore = node("#dlg").innerHTML;
  await press("tag-new");
  const e1 = eds();
  check(P.S.cover === null && node("#dlg").innerHTML === dlgBefore && !!e1 && e1.st.wins.length === 1 && node("#eds").hidden === false
        && /<h2 class="edw-t" id="edwT-intent">New scenario<\/h2>/.test(html("intent")) && /data-act="ed-min" data-k="intent"/.test(html("intent"))
        && /data-act="ed-x" data-k="intent"/.test(html("intent")) && /data-act="tw-create"/.test(html("intent"))
        && lay().mode === "alone" && at() === "intent 580 190" && modal(),
    "edh1 New scenario opens the intent window's new mode in the host, not the cover: one window, alone, centred at 1920 (x 580, top 190"
    + " for a window 500 high): " + J({ cover: P.S.cover, mode: lay().mode, at: at() }));

  /* ---- edh2: a second kind, side by side at 1920 ---------------------------------------------------- */
  typeIn("#tw-topic-en", "en", "topic", "Fuel stop");
  typeIn("#tw-text-en", "en", "text", "stopping for fuel");
  await press("tw-open", { "data-id": A.shelf });
  const pencil = /data-act="tw-open" data-id="/.test(node("#main").innerHTML);
  check(lay().mode === "row" && at() === "category 972 190, intent 188 190" && eds().st.active.kind === "category"
        && P.S.tagWin === eds().win.category && P.S.tagWin.id === A.shelf && /<h2 class="edw-t" id="edwT-category">Edit category<\/h2>/.test(html("category"))
        && /<span class="edw-name">Moorings<\/span>/.test(html("category")) && pencil,
    "edh2 a category opened from its row's pencil stands beside the intent at 1920, in a row (188 and 972, one top), in hand: "
    + J({ mode: lay().mode, at: at(), pencil }));

  /* ---- edh3: at 960 they stack ------------------------------------------------------------------- */
  place(960);
  /* Moved with the band at the desk's 36 (was 40): the first top is the band and 8, so 44, and the head lower 78 (were 48 and 82). */
  check(lay().mode === "stack" && at() === "category 100 78, intent 100 44 s0.97",
    "edh3 at 960 the two stack: the category in front a head lower (78), the intent's head above it at 44, a step smaller: " + at());
  place(1920);

  /* ---- edh4: minimise --------------------------------------------------------------------------- */
  const catHtml = html("category");
  await press("ed-min", { "data-k": "category" });
  check(lay().mode === "alone" && at() === "intent 580 190" && node("#edw-category").hidden === true && html("category") === catHtml
        && fab().attrs["aria-hidden"] === "false" && /<b class="eb" aria-hidden="true">1<\/b>/.test(fab().innerHTML)
        && fab().title === "Bring back the minimised editor" && eds().st.active.kind === "intent",
    "edh4 minimised, the category is hidden and not redrawn, the intent stands alone, and the button counts 1: "
    + J({ mode: lay().mode, at: at(), fab: fab().title }));

  /* ---- edh5: one comes straight back -------------------------------------------------------------- */
  await press("eds-fab");
  check(lay().mode === "row" && at() === "category 972 190, intent 188 190" && eds().st.active.kind === "category" && fab().attrs["aria-hidden"] === "true",
    "edh5 the button with one minimised brings it straight back, in hand, and the row stands again: " + at());

  /* ---- edh6: amber only while a minimised one holds a new entry's typing -------------------------------- */
  await press("ed-min", { "data-k": "category" });
  const cleanMin = { unsaved: get("EDS").marks(eds().st).unsaved, title: fab().title };
  await press("eds-fab");
  await press("ed-min", { "data-k": "intent" });
  const dirtyMin = { unsaved: get("EDS").marks(eds().st).unsaved, title: fab().title, amber: fabClass.has("changed") };
  await press("eds-fab");
  /* Was: "edh6 the button is amber, and says the unsaved work is kept, only while the minimised window holds a new entry's typing".
     Amber is now the changed-since mark (edh27): a new entry's typing, which is in no draft, is kept for the Undo bar and said so in
     the button's words, and turns nothing amber. */
  check(!cleanMin.unsaved && cleanMin.title === "Bring back the minimised editor" && dirtyMin.unsaved && !dirtyMin.amber && !fabClass.has("changed")
        && dirtyMin.title === "Bring back the minimised editor. Its unsaved changes are kept",
    "edh6 the button says the unsaved work is kept while the minimised window holds a new entry's typing, and is not amber for it: " + J([cleanMin, dirtyMin]));

  /* ---- edh7: the showcase ------------------------------------------------------------------------- */
  await press("ed-min", { "data-k": "intent" });
  await press("ed-min", { "data-k": "category" });
  const twoMin = { count: (/<b class="eb" aria-hidden="true">(\d+)<\/b>/.exec(fab().innerHTML) || [])[1], title: fab().title, rest: eds().st.rest };
  await press("eds-fab");
  const show = { mode: lay().mode, items: lay().items.map((i) => i.kind + (i.pick ? "*" : "") + " " + i.scale) };
  key("2");
  const picked = { show: eds().st.show, active: eds().st.active.kind, min: eds().st.wins.filter((r) => r.min).map((r) => r.kind) };
  check(twoMin.count === "2" && twoMin.title === "Choose a minimised editor. Unsaved changes in them are kept" && twoMin.rest
        && show.mode === "show" && J(show.items.sort()) === J(["category* 0.5", "intent 0.5"])
        && !picked.show && picked.active === "category" && J(picked.min) === J(["intent"]),
    "edh7 with two minimised the button opens the showcase, both at half size, the last used ringed, and the digit 2 brings the second back: "
    + J({ twoMin, show, picked }));

  /* ---- edh8: the dim ---------------------------------------------------------------------------------- */
  await press("eds-fab");                  /* the intent back, both showing */
  await press("eds-rest");
  check(eds().st.rest && lay().mode === "rest" && !modal() && node("#edsDim").hidden === false && lay().items.length === 0
        && /<b class="eb" aria-hidden="true">2<\/b>/.test(fab().innerHTML) && P.S.cover === null,
    "edh8 a press on the dim minimises every editor and puts the table in front: nothing modal, the dim left drawn to fade out clear (its fade is eld18 of tests/editors-like-desk.mjs), the button counts 2: "
    + J({ mode: lay().mode, modal: modal() }));

  /* ---- edh9: a short Esc is the X ------------------------------------------------------------------------ */
  key("F6");                               /* from the desk: the button, which opens the showcase of two */
  key("Escape");                           /* leaves the showcase */
  await press("eds-fab"); key("1");        /* the intent back */
  /* Was: "a saved intent takes the intent window: the staged one goes to the Undo bar" (replaced === 1). */
  await press("tw-open", { "data-id": A.r1 });   /* a saved intent opens its own window beside the staged one, which keeps its typing */
  const replaced = P.S.undo && P.S.undo.eds ? P.S.undo.eds.length : 0;
  const besides = { keys: eds().st.wins.map((r) => r.key + ":" + r.id).sort(), typed: ((eds().win.intent || {}).staged || {}).topic };
  P.S.undo = null;
  const topicWas = (readJson(A.file).tags.find((t) => t.id === A.r1).topic || {}).en || null;
  typeIn("#tw-topic-en-w2", "en", "topic", "Berth change");
  key("Escape"); await until(() => !eds().win["intent-2"]);
  const savedOne = { gone: !eds().win["intent-2"], topic: (readJson(A.file).tags.find((t) => t.id === A.r1).topic || {}).en || null,
    kept: !!(P.S.undo && P.S.undo.eds && P.S.undo.eds.some((x) => x.w && x.w.id === A.r1)) };
  P.S.undo = null;
  await press("tag-new");                  /* a new intent, typed, then Esc */
  typeIn("#tw-text-en", "en", "text", "asking about the crane");
  key("Escape"); await sleep(0);
  const offered = { gone: !eds().win.intent, undo: !!(P.S.undo && P.S.undo.eds), said: P.S.undo && P.S.undo.said };
  await press("card-undo");
  const back = eds().win.intent;
  check(replaced === 0 && J(besides.keys) === J(["category:" + A.shelf, "intent-2:" + A.r1, "intent:new"]) && (besides.typed || {}).en === "Fuel stop"
        && savedOne.gone && savedOne.topic === topicWas && topicWas !== "Berth change" && savedOne.kept && offered.gone && offered.undo && offered.said === "Editor closed"
        && !!back && back.id === null && back.staged.text.en === "asking about the crane" && /value="asking about the crane"/.test(html("intent")),
    "edh9 a short Esc closes a saved window as Cancel does (its typing not written, kept for Undo) and a new one with its typing kept for"
    + " Undo, which brings it back: "
    + J({ replaced, besides, savedOne, offered }));

  /* ---- edh10: Esc held ------------------------------------------------------------------------------------- */
  P.S.undo = null;
  key("Escape", { repeat: true });
  const after10 = { wins: eds().st.wins.length, undo: P.S.undo && P.S.undo.eds ? P.S.undo.eds.map((x) => x.kind) : null, hidden: node("#eds").hidden };
  await press("card-undo");
  check(after10.wins === 0 && after10.hidden && J(after10.undo) === J(["intent"]) && eds().st.wins.length === 1 && eds().win.intent.staged.text.en === "asking about the crane",
    "edh10 Esc held closes every editor at once (the clean category with nothing kept), the new intent's typing kept for the one Undo, which"
    + " brings it back: " + J(after10));

  /* ---- edh11: F6 ------------------------------------------------------------------------------------------------ */
  await press("tw-open", { "data-id": A.shelf2 });
  const where = () => (eds().st.show ? "showcase" : eds().st.rest ? "desk" : eds().st.active.kind);
  const walk = [where()];
  key("F6"); walk.push(where());
  key("F6"); walk.push(where());
  key("F6"); walk.push(where());
  key("Escape");
  check(J(walk) === J(["category", "desk", "showcase", "showcase"]),
    "edh11 F6 from the last opened goes to the desk with every editor minimised, from the desk does what the button does (two: the"
    + " showcase), and is the showcase's own while it is up: " + J(walk));
  await press("eds-fab"); key("1"); await press("eds-fab");
  pressIn("intent");
  const walk2 = [where(), lay().mode];
  key("F6"); walk2.push(where());
  key("F6"); walk2.push(where());
  check(J(walk2) === J(["intent", "row", "category", "desk"]),
    "edh11b a press in a window puts it in hand, and F6 walks the showing windows in the order opened, then the desk: " + J(walk2));

  /* ---- edh12: a tab switch --------------------------------------------------------------------------------- */
  /* Bounded, so a button that brings nothing back fails the leg rather than holding it. */
  for (let i = 0; i < 6 && (eds().st.rest || eds().st.wins.some((r) => r.min)); i++) { if (eds().st.show) key("1"); else await press("eds-fab"); }
  const recs = eds().st.wins.map((r) => r.kind + ":" + r.id).sort();
  P.landOn(await opened(B)); await sleep(0); probe("to B");
  const onB = { here: eds(), hidden: node("#eds").hidden, cover: P.S.cover };
  P.landOn(await opened(A)); await sleep(0); probe("to A");
  check(!onB.here && onB.hidden && onB.cover === null && !!eds() && J(eds().st.wins.map((r) => r.kind + ":" + r.id).sort()) === J(recs)
        && node("#eds").hidden === false && /value="asking about the crane"/.test(html("intent")) && P.S.tagWin === eds().win[eds().st.active.kind],
    "edh12 another tab hides the windows and shows none of them; the tab coming back shows them again, the staged typing in place: "
    + J({ onB: { here: !!onB.here, hidden: onB.hidden }, recs }));

  /* ---- edh13: a dialog of another kind over editors ------------------------------------------------------------ */
  const kept13 = html("intent");
  await press("lang-new");
  const under = { cover: P.S.cover, inert: node("#eds").inert === true, hidden: node("#eds").hidden, modal: modal(), same: html("intent") === kept13 };
  key("Escape");
  const afterEsc = { cover: P.S.cover, wins: eds().st.wins.length };
  check(under.cover === "lang" && under.inert && !under.hidden && !under.modal && under.same && afterEsc.cover === null && afterEsc.wins === 2
        && modal() && node("#eds").inert === false && html("intent") === kept13,
    "edh13 a dialog of another kind holds the editors whole under it (inert, not redrawn, not modal), its Esc closes the dialog and"
    + " not a window, and closing it gives them back: " + J({ under, afterEsc }));

  /* ---- edh14: never both modal ------------------------------------------------------------------------------- */
  check(both.length === 0, "edh14 S.cover and the host were never modal at once, at every step of this leg: " + J(both));

  /* ---- edh15: Enter --------------------------------------------------------------------------------------------- */
  const solidIn = (kind) => ({ tagName: "BUTTON", disabled: false, getAttribute: (k) => (k === "data-act" ? (/class="btn solid" data-act="([^"]+)"/.exec(html(kind)) || [])[1] : null) });
  const winBox = (kind) => ({ querySelector: (sel) => (/\.foot button\.btn\.solid/.test(sel) ? solidIn(kind) : /input/.test(sel) ? {} : null) });
  const pressed = [];
  const keep = P.ACTS["tw-create"];
  P.ACTS["tw-create"] = () => { pressed.push("tw-create"); };
  const field = { tagName: "INPUT", id: "tw-text-en", disabled: false, readOnly: false, getAttribute: () => null,
    closest: (sel) => (sel === ".edw" ? winBox("intent") : null) };
  const r15 = P.confirmKey({ key: "Enter", target: field, preventDefault() {} });
  const pressed15 = pressed.slice();
  /* From nothing: the focus on the page itself, the window in hand (the intent, pressed in) answering as its drawn markup does. */
  pressIn("intent");
  const front = node("#edw-" + eds().st.active.kind), qsWas = front.querySelector;
  front.querySelector = winBox(eds().st.active.kind).querySelector;
  const before15b = pressed.length;
  const r15b = P.confirmKey({ key: "Enter", target: h.doc.body, preventDefault() {} });
  front.querySelector = qsWas;
  const restAct = (() => { P.ACTS["eds-rest"]({ getAttribute: () => null }); const r = P.confirmKey({ key: "Enter", target: h.doc.body, preventDefault() {} }); P.ACTS["eds-fab"]({ getAttribute: () => null }); return r; })();
  P.ACTS["tw-create"] = keep;
  check(r15 === "tw-create" && J(pressed15) === J(["tw-create"]),
    "edh15 Enter in a window's field presses that window's own solid button (the new intent's Create): " + J(r15));
  check(r15b === "tw-create" && pressed.length === before15b + 1 && restAct === "",
    "edh15b Enter with the focus on nothing presses the window in hand's solid button, and presses nothing with every editor at rest: "
    + J({ r15b, inHand: eds().st.active.kind, restAct }));

  /* ---- edh17: the Changed mark ----------------------------------------------------------------------------- */
  const asked = [];
  known.changedSince = async (d) => { asked.push(d); return { error: null, first: false, cards: [], intents: [], categories: [{ id: A.shelf, k: "c" }], counts: { n: 0, c: 1, r: 0 } }; };
  key("Escape", { repeat: true }); P.S.undo = null;
  await press("tw-open", { "data-id": A.shelf }); await sleep(10); P.paint(); await sleep(10);
  const onChanged = (lay().items.filter((i) => i.kind === "category")[0] || {}).changed;
  await press("ed-step", { "data-k": "category", "data-d": 1 }); await sleep(10); P.paint(); await sleep(10);
  const onOther = (lay().items.filter((i) => i.kind === "category")[0] || {}).changed;
  check(onChanged === true && onOther === false && asked.length >= 1 && asked.every((d) => d === A.dir) && /<span class="edw-ch">Changed<\/span>/.test(html("category")),
    "edh17 a saved category the door names as changed wears Changed, the next one, not named, does not; the door was asked for this project: "
    + J({ onChanged, onOther, asked: asked.length }));
  sb.STUDIO_T.force("pl"); P.paint(); await sleep(10);
  const plHead = (/<span class="edw-ch">([^<]*)<\/span>/.exec(html("category")) || [])[1], plChip = sb.STUDIO_T.T("Changed");
  sb.STUDIO_T.force("en"); P.paint(); await sleep(10);
  check(plHead === "Zmieniona" && plChip === "Zmienione" && /<span class="edw-ch">Changed<\/span>/.test(html("category")),
    "edh17b in Polish the window's head says Zmieniona, one item's form, and the list's chip keeps Zmienione; back in English, Changed: "
    + J({ plHead, plChip }));

  /* ---- edh30: a step keeps what the window held, and follows the table's search ---------------------------------- */
  const kinds30 = [["category", "categories", A.shelf, A.shelf2, "#tw-name-en"], ["intent", "intents", A.r1, A.r2, "#tw-text-en"]];
  const step30 = {};
  for (const [kind, sec, from, to, field] of kinds30) {
    key("Escape", { repeat: true }); P.S.undo = null; P.S.err = null; P.S.section = sec;
    const disk = J(readJson(A.file).tags);
    await press("tw-open", { "data-id": from }); await sleep(10);
    typeIn(field, "en", "text", "Stepped from " + kind);
    await press("ed-step", { "data-k": kind, "data-d": 1 }); await sleep(10);
    const on = eds().win[kind].id === to, offered = !!(P.S.undo && P.S.undo.eds && P.S.undo.eds.length === 1);
    if (offered) { get("edUndo")(); await sleep(10); }
    const back = Object.keys(eds().win).map((k) => eds().win[k]).find((w) => w.id === from);
    step30[kind] = { on, offered, typed: back ? back.staged.text.en : null, disk: J(readJson(A.file).tags) === disk };
  }
  check(kinds30.every(([k]) => step30[k].on && step30[k].offered && step30[k].typed === "Stepped from " + k && step30[k].disk),
    "edh30 a step from a category's or a scenario's window holding changes leaves them on the Undo bar, which brings them back, nothing written: "
    + J(step30));
  key("Escape", { repeat: true }); P.S.undo = null; P.S.err = null;
  const far = (await S.addTag(A.dir, "shelf", { en: "Mooring lines", pl: "Liny cumownicze" })).tag.id;
  P.landOn(await opened(A)); P.S.section = "cards"; P.S.q = "mooring";
  await press("tw-open", { "data-id": A.shelf }); P.paint(); await sleep(10);
  const ends = () => (html("category").match(/data-act="ed-step"[^>]*/g) || []).map((x) => / disabled/.test(x));
  const first30 = ends();
  await press("ed-step", { "data-k": "category", "data-d": 1 }); await sleep(10); P.paint(); await sleep(10);
  const took30 = eds().win.category.id, last30 = ends();
  check(J(first30) === J([true, false]) && took30 === far && J(last30) === J([false, true]),
    "edh30b with words in the search bar the step goes to the next category the list shows, and its button is off at either end: "
    + J({ first30, took30, far, last30 }));
  P.S.q = ""; P.S.section = "intents";

  /* ---- edh19: the focus stays in the window in front ---------------------------------------------------------- */
  /* Three controls of the window in front, as the page finds them, and one on the table beneath; a focus() moves the stand-in's focus. */
  const ctl = (name) => { const c = { name, disabled: false, hidden: false, getClientRects: () => [1], closest: () => null, getAttribute: () => null };
    c.focus = () => { h.doc.focused = c; }; return c; };
  const c1 = ctl("first field"), c2 = ctl("middle"), c3 = ctl("Done"), beneath = ctl("a table cell");
  const frontKind = eds().st.active.kind, frontNode = node("#edw-" + frontKind), qsaWas = frontNode.querySelectorAll;
  frontNode.querySelectorAll = () => [c1, c2, c3];
  const tab = (from, shift) => { h.doc.focused = from; const ev = key("Tab", { shiftKey: !!shift }); return { to: h.doc.focused && h.doc.focused.name, taken: ev.defaultPrevented }; };
  const trap = { wrap: tab(c3, false), back: tab(c1, true), inside: tab(c2, false), outside: tab(beneath, false), outsideBack: tab(beneath, true) };
  check(modal() && trap.wrap.to === "first field" && trap.wrap.taken && trap.back.to === "Done" && trap.back.taken
        && trap.inside.to === "middle" && !trap.inside.taken && trap.outside.to === "first field" && trap.outside.taken
        && trap.outsideBack.to === "Done" && trap.outsideBack.taken,
    "edh19 Tab and Shift+Tab stay inside the window in front: past the last to the first, before the first to the last, from the table"
    + " into the window, and inside it Tab is the browser's own: " + J(trap));
  h.doc.focused = c2;
  key("F6");
  const afterF6 = where();
  const atRest = tab(beneath, false);
  frontNode.querySelectorAll = qsaWas;
  h.doc.focused = null;
  check(afterF6 === "desk" && atRest.to === "a table cell" && !atRest.taken,
    "edh19b F6 still walks from the window to the table, every editor minimised, and there Tab is the page's again: " + J({ afterF6, atRest }));

  /* ---- edh20: the tab keys step aside while a window is up ---------------------------------------------------- */
  key("Escape", { repeat: true }); P.S.undo = null; P.S.err = null;
  await press("tag-new");
  typeIn("#tw-text-en", "en", "text", "asking about the slipway");
  const ctrlW = key("w", { ctrlKey: true }); await sleep(30);
  const ctrlF4 = key("F4", { ctrlKey: true }); await sleep(30);
  const tabA = () => P.S.tabs.some((t) => t.dir === A.dir);
  const staged = () => (eds() && eds().win.intent && eds().win.intent.staged ? eds().win.intent.staged.text.en : null);
  const kept20 = { tab: tabA(), on: P.S.screen === "project" && !!P.S.open && P.S.open.dir === A.dir, typed: staged(), modal: modal(),
    taken: ctrlW.defaultPrevented || ctrlF4.defaultPrevented, said: P.S.err };
  check(kept20.tab && kept20.on && kept20.typed === "asking about the slipway" && kept20.modal && !kept20.taken && !kept20.said,
    "edh20 Ctrl+W and Ctrl+F4 with a new intent half typed in a window over the table do nothing: the tab, the window and the typing"
    + " stay: " + J(kept20));

  /* ---- edh21: the X and the middle button with every editor minimised -------------------------------------------- */
  const heldSaid = "This catalog stays open while an editor holds a new entry not yet created";
  const afterClose = () => ({ tab: tabA(), on: !!P.S.open && P.S.open.dir === A.dir, rest: !!eds() && eds().st.rest,
    front: eds() && eds().st.active ? eds().st.active.kind + (eds().st.active.min ? " min" : "") : null, typed: staged(),
    said: html("intent").indexOf(heldSaid) >= 0 });
  await press("ed-min", { "data-k": "intent" });
  const rest21 = !!eds() && eds().st.rest && !modal();
  await press("close-tab", { "data-dir": A.dir }); await sleep(30);
  const byX = afterClose();
  check(rest21 && byX.tab && byX.on && !byX.rest && byX.front === "intent" && byX.typed === "asking about the slipway" && byX.said,
    "edh21 the tab's X with every editor minimised and a new intent half typed keeps the tab, brings the window forward with its"
    + " typing and says why: " + J({ rest21, byX }));
  P.S.err = null;
  await press("ed-min", { "data-k": "intent" });
  const tabEl = { getAttribute: (k) => (k === "data-act" ? "to-project" : k === "data-dir" ? A.dir : null) };
  h.doc.heard.filter((x) => x.type === "auxclick").forEach((x) => x.fn({ button: 1, target: { closest: () => tabEl }, preventDefault() {} }));
  await sleep(30);
  const byMiddle = afterClose();
  check(byMiddle.tab && byMiddle.on && !byMiddle.rest && byMiddle.front === "intent" && byMiddle.typed === "asking about the slipway" && byMiddle.said,
    "edh21b the middle button on the tab, every editor minimised, keeps it the same way: " + J(byMiddle));

  /* ---- edh22: Create whose tab went away while the name was made ------------------------------------------------- */
  key("Escape", { repeat: true }); P.S.undo = null; P.S.err = null;
  const idsBefore = new Set(readJson(A.file).tags.map((t) => t.id));
  await press("tag-new");
  typeIn("#tw-topic-en", "en", "topic", "Slipway");
  typeIn("#tw-text-en", "en", "text", "asking about the slipway");
  typeIn("#tw-action-en", "en", "action", "slipway booked");
  const addWas = known.addTag;
  known.addTag = async (...a) => { const r = await addWas(...a); P.landOn(await opened(B)); await sleep(0); return r; };
  await press("tw-create"); await sleep(50);
  known.addTag = addWas;
  const made = readJson(A.file).tags.filter((t) => !idsBefore.has(t.id))[0] || null;
  P.landOn(await opened(A)); await sleep(0);
  const left22 = { win: !!(eds() && eds().win.intent), err: P.S.err };
  check(!!made && J(made.topic || {}) === J({ en: "Slipway" }) && J(made.action || {}) === J({ en: "slipway booked" }) && !left22.win && !left22.err,
    "edh22 Create whose tab went away while the name was made still writes the Name and the Comment action, and its window ends there: "
    + J({ made: made && { topic: made.topic, action: made.action }, left22 }));

  /* ---- edh23: a minimised window brought back after its entry changed ------------------------------------------- */
  key("Escape", { repeat: true }); P.S.undo = null; P.S.err = null;
  await press("tw-open", { "data-id": A.r2 });
  const before23 = /id="tw-text-en"[^>]*value="asking about the tide"/.test(html("intent"));
  await press("ed-min", { "data-k": "intent" });
  /* the clause changed by the page's own save while the window is minimised (moved: it was typed in the table's field, which went with
     the owner's notes of 16 December, the table holding none) */
  get("queueTagSave")(A.r2, "en", "asking about the spring tide");
  await get("flushTag")(); await sleep(0); P.paint(); await sleep(0);
  await press("eds-fab");
  const back23 = html("intent");
  check(before23 && /id="tw-text-en"[^>]*value="asking about the spring tide"/.test(back23) && !/value="asking about the tide"/.test(back23),
    "edh23 a minimised intent window brought back after its clause was changed elsewhere shows the clause as it now stands: "
    + J({ before23, back: (/id="tw-text-en"[^>]*value="([^"]*)"/.exec(back23) || [])[1] }));
  /* the same change made while the window shows: its rebase draws it again (moved: was typed in the table's field, as edh23) */
  get("queueTagSave")(A.r2, "en", "asking about the neap tide");
  await get("flushTag")(); await sleep(0); P.paint(); await sleep(0);
  const shown23 = html("intent");
  check(/id="tw-text-en"[^>]*value="asking about the neap tide"/.test(shown23),
    "edh23b an intent window showing while its clause is changed elsewhere is drawn again with the clause as it now stands: "
    + J({ shown: (/id="tw-text-en"[^>]*value="([^"]*)"/.exec(shown23) || [])[1] }));

  /* ---- edh24: a Jump on an intent or a category opens its window ------------------------------------------------ */
  /* Was, in tests/lint-jump.mjs (a window leg): the Jump put the caret in the rail section's own name field, input[data-tag]. */
  key("Escape", { repeat: true }); P.S.undo = null; P.S.err = null;
  let focusedId = null;
  ["tw-text-pl", "tw-name-pl", "tw-text-en", "tw-name-en"].forEach((id) => { node("#" + id).focus = () => { focusedId = id; }; });
  const jumpAt = (sec, id, fld, l) => ({ "data-sec": sec, "data-id": id, "data-fld": fld, "data-l": l });
  await press("jump", jumpAt("intents", A.r1, "clause", "pl"));
  const j1 = { win: eds().win.intent && eds().win.intent.id, kind: eds().st.active && eds().st.active.kind, section: P.S.section, lang: eds().win.intent && eds().win.intent.lang,
    focus: focusedId, pl: /data-lp="pl">/.test(html("intent")), en: /data-lp="en" hidden>/.test(html("intent")), modal: modal() };
  check(j1.win === A.r1 && j1.kind === "intent" && j1.section === "intents" && j1.lang === "pl" && j1.focus === "tw-text-pl" && j1.pl && j1.en && j1.modal,
    "edh24 a Jump on an intent's clause in Polish opens the intent's window over the intents table, on the Polish tab, the clause field focused: " + J(j1));
  focusedId = null;
  await press("jump", jumpAt("categories", A.shelf, "label", "pl"));
  const j2 = { cat: eds().win.category && eds().win.category.id, intent: eds().win.intent && eds().win.intent.id, wins: eds().st.wins.length, lang: eds().win.category && eds().win.category.lang,
    focus: focusedId, section: P.S.section };
  check(j2.cat === A.shelf && j2.intent === A.r1 && j2.wins === 2 && j2.lang === "pl" && j2.focus === "tw-name-pl" && j2.section === "cards",
    "edh24b a Jump on a category's Polish name opens the category's window beside the intent's, on the Polish tab, the name field focused: " + J(j2));
  const winsBefore = eds().st.wins.length;
  await press("jump", jumpAt("intents", "t-gone", "clause", "en"));
  check(eds().st.wins.length === winsBefore && (eds().win.intent || {}).id === A.r1 && P.S.section === "intents",
    "edh24 an intent no longer in the draft opens no window and leaves the ones standing: " + J({ wins: eds().st.wins.length, section: P.S.section }));
  /* MOVED (board 1018, H): a card is a window of its own now. A Jump from inside a window to a card minimises the windows it came
     from and opens the card's window in front. Was: "a Jump from inside a window to a card minimises the editors first and shows
     the card on the table" (rest, two windows, nothing modal). */
  const cardId = readJson(A.file).cards[0].id;
  await press("jump", jumpAt("cards", cardId, "title", "en"));
  const j3 = { rest: eds().st.rest, wins: eds().st.wins.length, active: eds().st.active && eds().st.active.kind,
    activeMin: !!(eds().st.active && eds().st.active.min), card: (eds().win.card || {}).id === cardId,
    others: eds().st.wins.filter((r) => r.kind !== "card").map((r) => r.kind + (r.min ? " min" : "")).sort(), section: P.S.section, sel: P.S.sel === cardId };
  check(!j3.rest && j3.wins === 3 && j3.active === "card" && !j3.activeMin && j3.card && J(j3.others) === J(["category min", "intent min"])
        && modal() && j3.section === "cards" && j3.sel,
    "edh24c a Jump from inside a window to a card minimises the windows it came from and opens the card's window in front: " + J(j3));

  /* ---- edh25: an intent chip's name opens the intent ------------------------------------------------------------- */
  const chipHtml = get("intentHtml")({ id: "c-chip", requests: [A.r1] });
  const row = (chipHtml.split('<div class="edp-row ed-tick" data-id="' + A.r1 + '">')[1] || "").split('class="edp-row ed-tick"')[0];
  const chipOn = row.indexOf('data-act="intent-remove" data-id="' + A.r1 + '"') >= 0 && row.indexOf('data-act="tw-open" data-id="' + A.r1 + '"') >= 0;
  key("Escape", { repeat: true }); P.S.undo = null; P.S.err = null;
  await press("tw-open", { "data-id": A.r1 });
  check(chipOn && !!eds() && (eds().win.intent || {}).id === A.r1,
    "edh25 an intent ticked on a card carries a button that opens its window, beside its own tick: " + J({ chipOn }));

  /* ---- edh26: the foot says what the entry's own saves are doing ------------------------------------------------------- */
  key("Escape", { repeat: true }); P.S.undo = null; P.S.err = null;
  await press("tw-open", { "data-id": A.r2 });
  await press("tw-open", { "data-id": A.shelf2 });
  pressIn("intent");
  const footOf = (k) => node("#edw-" + k + " .tw-saved").textContent;
  const feet = () => [footOf("intent"), footOf("category")].join(" | ");
  const SAVED = "Saved to the draft", SAVING = "Saving", RETRY = "Not saved yet; Studio tries again";
  const f0 = feet();
  const clauseOf = () => { const t = readJson(A.file).tags.find((x) => x.id === A.r2) || {}; return J([t.label || null, t.clause || null]); };
  const clauseWas = clauseOf();
  typeIn("#tw-text-en", "en", "text", "asking about the tide today");
  const f1 = feet();
  await get("flushTag")(); await sleep(0);
  const clauseHeld = clauseOf();
  const renameWas = known.renameTag;
  known.renameTag = () => wire(Promise.reject(Object.assign(new Error("the disk is full"), { disk: true })));
  await press("tw-save"); await sleep(0);
  const f2 = feet();
  known.renameTag = renameWas;
  await get("flushTag")(); await sleep(0);
  const f3 = feet();
  const clauseOnDisk = clauseOf();
  /* Saving, while a save of the entry waits: the window clean, the page's own save queued (moved: was the table's own cell typed in,
     as edh23) */
  get("queueTagSave")(A.r2, "en", "asking about the tide tonight");
  P.paint(); await sleep(0);
  const f4 = feet();
  await get("flushTag")(); await sleep(0); P.paint(); await sleep(0);
  const f5 = feet();
  check(clauseHeld === clauseWas && f0 === SAVED + " | " + SAVED && f1 === "Not saved yet | " + SAVED && f2 === RETRY + " | " + SAVED && f3 === f0
        && f4 === SAVING + " | " + SAVED && f5 === f0 && clauseOnDisk !== clauseWas && /asking about the tide today/.test(clauseOnDisk),
    "edh26 a saved entry's foot says Not saved yet while the window holds its typing, the retry line while the disk has refused its Save, and Saved to the draft"
    + " once the retry took, in place, Saving while a save of the entry waits, and another entry's foot is not moved by it: " + J([f4, f5, f0, f1, f2, f3, clauseOnDisk]));

  /* ---- edh27: the button's count of changed ------------------------------------------------------------------------------ */
  key("Escape", { repeat: true }); P.S.undo = null; P.S.err = null;
  let named = { intents: [{ id: A.r1, k: "n" }], categories: [{ id: A.shelf, k: "c" }] };
  let askedAt = 0;
  known.changedSince = async () => { askedAt++; return { error: null, first: false, cards: [], intents: named.intents, categories: named.categories, counts: { n: 0, c: 0, r: 0 } }; };
  const resetChanged = () => get("edChanged") && P.__set("edChanged", { dir: "", stamp: "", ids: new Set(), asking: false });
  const fabSay = () => ({ count: (/<b class="eb" aria-hidden="true">(\d*)<\/b>/.exec(fab().innerHTML) || [])[1], ec: (/<b class="ec" aria-hidden="true">([^<]*)<\/b>/.exec(fab().innerHTML) || [])[1] || "",
    amber: fabClass.has("changed"), title: fab().title });
  resetChanged();
  await press("tw-open", { "data-id": A.r1 });
  await press("tw-open", { "data-id": A.shelf });
  await sleep(10); P.paint(); await sleep(10);
  await press("ed-min", { "data-k": "category" });
  const cA = fabSay();
  await press("ed-min", { "data-k": "intent" });
  const cB = fabSay();
  named = { intents: [], categories: [{ id: A.shelf, k: "c" }] };
  resetChanged(); P.paint(); await sleep(10);
  const cC = fabSay();
  named = { intents: [{ id: A.r1, k: "r" }], categories: [] };
  resetChanged(); P.paint(); await sleep(10);
  const cD = fabSay();
  /* Moved: the count follows a colon, as every count on the page does ("changed: N"). Was: "N\u00a0changed" (a counted-noun form few-forms 1d refused). */
  check(cA.count === "1" && cA.amber && cA.ec === "Changes to publish:\u00a01" && cA.title === "Bring back the minimised editor. Changes to publish:\u00a01"
        && cB.count === "2" && cB.amber && cB.ec === "Changes to publish:\u00a02" && cB.title === "Choose a minimised editor. Changes to publish:\u00a02"
        && cC.count === "2" && cC.amber && cC.ec === "Changes to publish:\u00a01" && cC.title === "Choose a minimised editor. Changes to publish:\u00a01"
        && cD.count === "2" && !cD.amber && cD.ec === "" && cD.title === "Choose a minimised editor",
    "edh27 the button is amber and says N changed for the minimised windows whose entry the read names new or changed (a window still showing"
    + " is not counted, a removed entry and an entry not named are not): " + J({ cA, cB, cC, cD }));

  /* ---- edh27b: a publish asks again ------------------------------------------------------------------------------------- */
  named = { intents: [], categories: [{ id: A.shelf, k: "c" }] };
  resetChanged(); P.paint(); await sleep(10);
  const before27 = { say: fabSay(), asked: askedAt };
  named = { intents: [], categories: [] };
  P.S.open.project = Object.assign({}, P.S.open.project, { rev: ((P.S.open.project || {}).rev | 0) + 1 });   /* a publish moves the rev, the draft's tags standing */
  P.paint(); await sleep(10);
  const after27 = { say: fabSay(), asked: askedAt };
  check(before27.say.amber && before27.say.ec === "Changes to publish:\u00a01" && !after27.say.amber && after27.say.ec === "" && after27.asked === before27.asked + 1,
    "edh27b a publish moves the catalog's rev and the read is asked again, so the count and the amber go with the mark: " + J({ before27, after27 }));

  /* ---- edh28: two windows of one kind -------------------------------------------------------------------------------- */
  key("Escape", { repeat: true }); P.S.undo = null; P.S.err = null;
  await press("tw-open", { "data-id": A.r1 });
  await press("tw-open", { "data-id": A.r2 });
  const keys28 = eds().st.wins.map((r) => r.key + ":" + r.id), h1 = html("intent"), h2 = html("intent-2"), mode28 = lay().mode;
  pressIn("intent"); typeIn("#tw-topic-en", "en", "topic", "Quay change"); await press("tw-save");
  pressIn("intent-2"); typeIn("#tw-topic-en-w2", "en", "topic", "Tide change"); await press("tw-save");
  await get("flushTag")(); await sleep(10);
  const topic28 = (id) => (readJson(A.file).tags.find((t) => t.id === id).topic || {}).en;
  const r28 = { keys28, mode28, ids1: /id="tw-topic-en"/.test(h1) && !/-w2"/.test(h1), ids2: /id="tw-topic-en-w2"/.test(h2) && /data-act="ed-x" data-k="intent-2"/.test(h2),
    r1: topic28(A.r1), r2: topic28(A.r2) };
  check(J(keys28) === J(["intent:" + A.r1, "intent-2:" + A.r2]) && mode28 === "row" && r28.ids1 && r28.ids2 && r28.r1 === "Quay change" && r28.r2 === "Tide change",
    "edh28 a second intent opens its own window beside the first, its ids its own, and each window's Save writes its own intent: " + J(r28));

  /* ---- edh29: the editor's chords, from an intent's window ----------------------------------------------------------- */
  key("Escape", { repeat: true }); P.S.undo = null; P.S.err = null;
  const reqs = get("tags")().filter((t) => t.kind === "request").map((t) => t.id);
  await press("tw-open", { "data-id": reqs[1] });
  const box29 = { getAttribute: (k) => ({ "data-wk": "intent", "data-kind": "intent" })[k] || null };
  const field29 = { getAttribute: (k) => ({ "data-tw": "text", "data-l": "en" })[k] || null };
  const inWin = { closest: (sel) => (sel === ".edw[data-kind]" ? box29 : null), getAttribute: () => null };
  const inRow = { closest: (sel) => (sel === ".edw[data-kind]" ? box29 : /\.cn-row/.test(sel) ? {} : null), getAttribute: () => null };
  const alt = (k, target) => key(k, { altKey: true, code: k, target });
  const shows = () => (eds().win.intent || {}).id, langOf = () => (eds().win.intent || {}).lang;
  const down = alt("ArrowDown", inWin); await sleep(10);
  const s1 = shows();
  alt("ArrowUp", inWin); await sleep(10);
  const s2 = shows();
  alt("ArrowUp", inWin); await sleep(10);
  const s3 = shows();
  const end = alt("ArrowUp", inWin); await sleep(10);
  check(s1 === reqs[2] && s2 === reqs[1] && s3 === reqs[0] && shows() === reqs[0] && down.defaultPrevented && down.stopped && end.defaultPrevented,
    "edh29a Alt+Down and Alt+Up inside an intent's window open the entry after and before it, taken from the page, and a dead key at the"
    + " first entry is still the window's: " + J({ s1, s2, s3, reqs }));
  const right = alt("ArrowRight", inWin); await sleep(20);
  const l1 = langOf();
  alt("ArrowRight", inWin); await sleep(20);
  const l2 = langOf();
  alt("ArrowLeft", inWin); await sleep(20);
  const l3 = langOf();
  alt("ArrowLeft", inWin); await sleep(20);
  check(l1 === "pl" && l2 === "pl" && l3 === "en" && langOf() === "en" && right.defaultPrevented && right.stopped,
    "edh29b Alt+Right and Alt+Left inside the window turn its language tab, with ends at the first and last: " + J({ l1, l2, l3 }));
  const before29 = J([shows(), langOf()]);
  const inNext = alt("ArrowDown", inRow), outside = alt("ArrowDown", h.doc.body), outsideL = alt("ArrowLeft", h.doc.body);
  await sleep(10);
  check(J([shows(), langOf()]) === before29 && !inNext.defaultPrevented && !inNext.stopped && !outside.defaultPrevented && !outsideL.defaultPrevented,
    "edh29c the same chords from a list that owns them (the Next cards rows) or from outside every window are not the window's, and"
    + " the page's own (the Next cards move) hears them: " + J({ inNext: inNext.defaultPrevented, outside: outside.defaultPrevented }));
  const inSelect = { closest: (sel) => (sel === ".edw[data-kind]" ? box29 : sel.split(", ").indexOf("select") >= 0 ? {} : null), getAttribute: () => null };
  const onSelect = alt("ArrowDown", inSelect); await sleep(10);
  check(J([shows(), langOf()]) === before29 && !onSelect.defaultPrevented && !onSelect.stopped,
    "edh29i the chords from a select (the card window's Category list, which Alt+Down opens) are the select's own: " + J({ prevented: onSelect.defaultPrevented }));
  const asked29 = [];
  node("#edw-intent").contains = (el) => el === field29;
  node("#edw-intent").querySelector = (sel) => ({ focus: () => asked29.push(sel) });
  h.doc.focused = field29;
  alt("ArrowRight", inWin); await sleep(20);
  h.doc.focused = null;
  alt("ArrowLeft", inWin); await sleep(20);
  check(asked29.some((x) => x.indexOf('[data-tw="text"][data-l="pl"]') >= 0),
    "edh29d the caret in a field crosses with the tab, to the same field of the other language: " + J(asked29));
  const K29 = P.StudioKeys, ch = (code, k) => ({ code, key: k, ctrl: 0, alt: 1, shift: 0, meta: 0 });
  const defs = ["edPrevEntry", "edNextEntry", "edPrevLang", "edNextLang"].map((id) => J(K29.scChord(id)));
  const pinChord = (id) => { const m = new RegExp('id:"' + id + '"[^}]*def:(\{[^}]*\})').exec(pinShortcuts); return m ? J(new Function("return " + m[1])()) : ""; };
  check(["edPrevEntry", "edNextEntry", "edPrevLang", "edNextLang"].every((id, i) => defs[i] === pinChord(id) && !!defs[i]),
    "edh29e the four chords are the pinned desk's own defaults (Alt with the four arrows): " + J(defs));
  K29.scTake("edNextEntry", ch("KeyK", "k"));
  const k1 = alt("k", inWin); await sleep(10);
  const rebound = shows();
  const old = alt("ArrowDown", inWin); await sleep(10);
  check(rebound === reqs[1] && !old.defaultPrevented && shows() === reqs[1],
    "edh29f a rebound chord walks the entries and the old one no longer does: " + J({ rebound, was: reqs[0] }));
  K29.resetShortcuts();
  const take1 = K29.scTake("edNextLang", ch("ArrowUp", "ArrowUp"));
  const own = K29.formatChord(K29.scChord("nextMoveUp"));
  check(take1 && take1.id === "edPrevEntry" && own === "Alt+Up" && K29.scChord("edNextLang").code === "ArrowUp",
    "edh29g an editor chord taken for another editor action clashes with its own kind only: the Next cards move keeps"
    + " the same chord on its own ground: " + J(own));
  K29.resetShortcuts();
  const take2 = K29.scTake("find", ch("ArrowUp", "ArrowUp"));
  const gone = ["nextMoveUp", "edPrevEntry"].map((id) => K29.scChord(id).code + "/" + K29.scChord(id).alt);
  check(!!take2 && J(gone) === J(["/0", "/0"]),
    "edh29h a chord taken by an action that works everywhere displaces every scope's owner of it: " + J(gone));
  K29.resetShortcuts();

  /* ---- plants -------------------------------------------------------------------------------------------- */
  copyPlants({
    root: ROOT, self: SELF, label: "editor-host", onlyVar: "EDITOR_HOST_ONLY", check, skip,
    plants: [
      { mark: "edh-width", leg: "edh2", rel: "ui/app.js", line: "    const w = Math.min(520, W - 32);" },
      { mark: "edh-cover-modal", leg: "edh14", rel: "ui/app.js", line: "    return edsUp() && (e.st.show || (!e.st.rest && EDS.showing(e.st).length > 0));" },
      { mark: "edh-fab", leg: "edh5", rel: "ui/app.js", line: "      if (EDS.openShow(e.st)) edMoved(one ? e.st.active && e.st.active.kind : null);" },
      { mark: "edh-esc", leg: "edh9", rel: "ui/app.js", line: "    void 0;" },
      { mark: "edh-keep", leg: "edh9", rel: "ui/app.js", line: "    void 0;" },
      { mark: "edh-rest", leg: "edh8", rel: "ui/app.js", line: "      if (EDS.minimise(e.st)) { paintEds(); paintDiscs(); edFocusDesk(); }" },
      { mark: "edh-tab", leg: "edh12", rel: "ui/app.js", line: "      eds: null," },
      { mark: "edh-held", leg: "edh13", rel: "ui/app.js", line: "    host.inert = false;" },
      { mark: "edh-changed", leg: "edh17", rel: "ui/app.js", line: "      const changed = false;" },
      { mark: "edh-trap", leg: "edh19", rel: "ui/app.js", line: "      void 0;" },
      { mark: "edh-trap-rest", leg: "edh19b", rel: "ui/app.js", line: "    if (ev.key === \"Tab\" && !st.show && st.active) {" },
      { mark: "edh-tab-key", leg: "edh20", rel: "ui/app.js", line: "    if (S.cover || S.tour != null) return \"\";" },
      { mark: "edh-close-held", leg: "edh21", rel: "ui/app.js", line: "    void 0;" },
      { mark: "edh-create-away", leg: "edh22", rel: "ui/app.js", line: "    if (Object.keys(patch).length && onDir(dir)) {" },
      { mark: "edh-rebase-draw", leg: "edh23b", rel: "ui/app.js", line: "    Object.keys(e.win).filter((k) => edKindOf(k) !== \"card\").forEach((k) => { edDesc(k).rebase(e.win[k]); });" },
      { mark: "edh-ch-word", leg: "edh17b", rel: "ui/app.js", line: "      + '<span class=\"edw-ch\">' + esc(T(\"Changed\")) + \"</span>\"" },
      { mark: "ij-jump-open", leg: "edh24", rel: "ui/app.js", line: "    if (false) return edJumpTag(id, field, lang);" },
      { mark: "ij-jump-lang", leg: "edh24b", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ij-jump-focus", leg: "edh24", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ij-jump-min", leg: "edh24c", rel: "ui/app.js", line: "      if (eds) { if (eds.st.show) EDS.endShow(eds.st); }" },
      { mark: "ij-chip", leg: "edh25", rel: "ui/app.js", line: "        + (t ? '<button type=\"button\" class=\"edp-i\" data-id=\"' + esc(id) + '\" title=\"' + esc(T(\"Edit scenario\"))" },
      { mark: "ij-foot-kept", leg: "edh26", rel: "ui/app.js", line: "    if (false) return T(\"Not saved yet; Studio tries again\");" },
      { mark: "ij-foot-saving", leg: "edh26", rel: "ui/app.js", line: "    if (S.saving) return T(\"Saving\");" },
      { mark: "ij-count", leg: "edh27", rel: "ui/app.js", line: "    return 0;" },
      { mark: "ij-count-named", leg: "edh27", rel: "ui/app.js", line: "    return EDS.minimised(e.st).filter((r) => r.id !== \"new\").length;" },
      { mark: "ij-count-rev", leg: "edh27b", rel: "ui/app.js", line: "    const dir = S.open.dir, stamp = JSON.stringify(tags());" },
      { mark: "ij-count-draw", leg: "edh27", rel: "ui/app.js", line: "      if (onDir(dir) && edsUp()) edPlace();" },
      { mark: "zk-slot", leg: "edh9", rel: "ui/app.js", line: "    return kind;" },
      { mark: "zk-sfx", leg: "edh28", rel: "ui/app.js", line: "    const sfx = \"\";" },
      { mark: "ech-take", leg: "edh29a", rel: "ui/app.js", line: "    if (chord && !st.show && edChord(chord, ev.target)) { return; }" },
      { mark: "ech-own", leg: "edh29c", rel: "ui/app.js", line: "    if (!e || !box || e.st.show) return false;" },
      { mark: "ech-caret", leg: "edh29d", rel: "ui/app.js", line: "    void el;" },
      { mark: "ech-ground", leg: "edh29g", rel: "ui/keys.js", line: "    return true;" },
      { mark: "ech-select", leg: "edh29i", rel: "ui/app.js", line: "  const ED_OWN_ARROWS = \".cn-row, #nextFind, #intentFind, .vr-insm\";" },
    ],
  });

  check(asserted + skipped + 1 === EXPECTED,
    "edh18 every leg ran: " + (asserted + skipped + 1) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
  process.stdout.write("editor-host: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)"
    + (PLANTS_OFF ? " (ETIUDA_PLANTS=off)" : "") + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "editor-host");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stdout.write("  FAIL tests/editor-host.mjs threw: " + (e && e.stack || e) + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + (failed + 1) + " expected=" + EXPECTED + "\n");
  process.exit(1);
});
