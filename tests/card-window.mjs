/* THE CARD AS A WINDOW: THE CARD EDITOR STANDS OVER THE TABLE IN THE EDITORS' STACK, NEVER BESIDE IT (board 1018, piece H).
 *
 * gate-kind: node
 *
 *     node tests/card-window.mjs [--keep]
 *
 * The owner's rule for the editors: the card, intent and category editors are windows over the table, never docked, in the
 * desk's own manner (ui/editor-stack.js, hosted by ui/app.js; tests/editor-host.mjs holds the host); an editor more capable
 * than the table's own fields; nothing assuming two languages. This leg holds the card's window on the page: that a pick opens
 * it over a table that keeps its whole width, that its body runs in the sheet's order, that its language tabs follow the one
 * rule the three windows share, that New card is the same window in new mode with nothing written until Create, and where the
 * keyboard goes. It runs on tests/page-stand-in.mjs with its bridge answered by the real module over a scratch catalog, so what
 * the window saves and creates is written to a real draft and read back from the file.
 *
 *   ckw1   a row's pick opens the card's window in the host, not the cover: Edit card and the card's title in its head, the
 *          editor (#cardEditor) inside it, one window alone at 2400; the table is painted without the editor's column (no
 *          .cols, no #cardEditor in the work area) and S.sel is the card in the window
 *   ckw2   the panel runs Content, Category, Scenarios, Next replies, Keywords, Layout and History, Content holding the language
 *          tabs, Title, Reply and Note, each row saying what it holds; the foot Duplicate, Retire, the save line, Cancel and Save
 *   ckw3   two languages, two tabs and no Both; the tab picks the language the fields are drawn in, the toolbar's language
 *          left as it was
 *   ckw4   one language, no strip, the one language's fields; three (the third an invented code), three tabs and no Both
 *   ckw5   another row's pick opens that card's own window beside the first, which keeps its card, S.sel following; minimised,
 *          a pick of its card brings it back (moved with the windows keyed by entry: was "another row's pick takes the same
 *          window (one card window), S.sel following; minimised, a pick of its card brings it back")
 *   ckw6   New card is the same window in new mode: New card in its head, the title, category and text fields and Create;
 *          what is typed is staged and the draft holds no new card
 *   ckw7   a short Esc on a new card with typing in it closes the window and keeps the typing for Undo, which brings it back;
 *          Cancel keeps nothing
 *   ckw8   Create writes the card from what was staged, and the window becomes that card's own, in hand
 *   ckw9   a key in the window's title is held by the window, the draft untouched, and Save writes it (moved: it saved as typed,
 *          before Cancel and Save replaced Done)
 *   ckw10  the keyboard goes to the window's first field on opening: the title in the tab's language, and in new mode the
 *          new card's title
 *   ckw11  Cancel closes the window, S.sel is cleared and the table's row loses its mark (moved: was Done)
 *   ckw12  a tab switch hides the window and the tab coming back shows it, a new card's staged typing in place
 *   ckw13  Prev and Next step to the card before and after in the table's order
 *   ckw14  a Jump to a finding on a card's category opens the window at the Category section
 *   ckw15  a deleted card's window closes with it
 *   ckw15b a card that leaves the draft with S.sel still naming it (deleted behind the page) closes its window too
 *   ckw20  a key in the card window's title is held for the card the window shows, and its Save writes that card, though the Paths
 *          map set S.sel to another card
 *          (open A, minimise, the map picks B, bring A back, a paint leaves S.sel at B, a key in A's title)
 *   ckw20b the same with the save deferred: a key in A's title, then, inside the save's pause, a full paint with S.sel at B; the
 *          save that follows writes A, not B (the save carries the card of the key, never a later S.sel)
 *   ckw20c Retire pressed in A's window while a save of A goes first, a paint inside that save setting S.sel to B: A is retired,
 *          not B (the window's acts take their card at the press, before any await)
 *   ckw21  a Jump to the card whose window is minimised brings the window forward
 *   ckw22  while a new card holds typing, a row pick goes through: the picked card opens in its own window beside the new card,
 *          which stays with its typing, nothing said and nothing to an Undo (moved with the windows keyed by entry: was "while a
 *          new card holds typing, a row pick is refused: the new card's window comes forward with its typing and says why,
 *          nothing goes to an Undo (an interim rule, until the windows are keyed by entry)")
 *   ckw23  the tab's X over a minimised new card with typing keeps the tab and brings the window forward
 *   ckw24  a short Escape closes the card window though a model's job is drafting for another card
 *   ckw25  after Prev or Next, Done hands the keyboard back to the row of the card the arrows landed on
 *   ckw26  two card windows each write to their own card: a key in each window's title, then its Save, saves that window's card; a key in the
 *          second, a full paint inside the save's pause leaving S.sel at the first's card, still saves the second's; Retire
 *          pressed in the second window retires its card, not the first's
 *   ckw27  two card windows stand side by side at 1920 (188 and 972, one top); at 1440 and 900 the
 *          one in hand stands alone, the other on the button until there is room again
 *   ckw28  minimise and the button per window: each window minimises alone, the button counts 1 then 2, the showcase holds both
 *          and a digit brings one back; the button says nothing of what waits for a publish;
 *          only the window holding a new card's typing is marked unsaved, and the button says it is kept
 *   ckw29  the tab's X refuses while any window of it holds a new entry's typing, the new card in a third window: the tab stays,
 *          that window comes forward with its typing, the two saved windows still open
 *   ckw30  a fourth window opened with three showing puts the least recently used of the others on the button, minimised, never
 *          closed: four windows open, three showing, the button counting one, nothing to an Undo; brought back, the new card it
 *          held has its typing, and the next least recently used goes to the button in its place (moved with the windows that
 *          never vanish unasked: was "a fourth entry with three windows open takes the place of the least recently used window of
 *          its kind that holds nothing unsaved, never the new card's: still three windows, the new card's typing in place, nothing
 *          to an Undo")
 *   ckw31b Next from a window holding changes leaves them on the Undo bar; ckw31c a closing nobody asked for minimises it; ckw31d
 *          stepped back to that card, its typing is in its window again, a change made in the file meanwhile taken in or said
 *   ckw31  Prev and Next step their own window, or bring forward the window already showing the card stepped to, the other
 *          card window left as it was; a short Esc closes the window in hand and leaves the other
 *   ckw32  a reply typed in the first window of two shaped cards, the second drawn after it, is saved to the first card at its Save
 *   ckw33  a card's window, a new intent and a new category typed in, then a saved category opened: the card's window goes to
 *          the button with its card, nothing is closed or reopened by the paint after, the typing in both new windows stays, and
 *          the window opened is in hand
 *   ckw34  Mark as a commitment in the margin ticks the commitment box of the card in hand's own window, the second of two
 *   ckw35  a card window drawn again with the keyboard in it puts the focus back on its own field, never on the first window's
 *          field of the same id
 *   ckw36  with one window minimised, closing the other hands the keyboard to the remaining window's own way in (the row that
 *          opened it), not to whatever opened the first window of all
 *   ckw16  S.cover and the host were never modal at once, at every step of this leg, a language cover opened over the card's
 *          window among them
 *   ckw19  an Escape with the variables menu open is the menu's, the window staying; the next Escape is the window's
 *   ckw18  Enter in the new card's title presses the window's Create (moved here from tests/cover-enter.mjs ce17, where the New
 *          card cover was pressed from nothing)
 *   ckw50  two card windows and the live note: the wave, the tip and the fold are the card's own window's, the paint too whichever card is in hand (a,
 *          b, c, d); ckw51 the same for a window put back over Paths; ckw52 one pause per window, none for a window on the button or
 *          for another catalog; ckw53 a finding is said once; ckw54 F8 is one walk of one length from every card, an answer skips
 *          nothing; ckw55 a language is named in the interface's language
 *   ckw56  a reply moved or taken out takes its base with it, a card made plain or given replies drops them, a restored text or a
 *          bulk change (and its undo) is the new base: ckw56a to c, ckw57a and b
 *   ckw58  a name in double braces is no token, a box is read as the field reads it (CR LF); ckw59 the marks a paint and a key give the
 *          mirror; ckw60 a window closed within its pause is not spoken for
 *   ckw61  F8 to a card with no window opens one and steps no other card's; ckw62 a bulk answer re-bases the cards it changed only; ckw63 an
 *          undone change and a language change do too; ckw64 a new card's empty title is refused in its own window; ckw65 Mark over
 *          Paths ticks the window's own box; ckw66 a quiet line stays per card; ckw67 a second finding in the same words is said, a
 *          window under the showcase is not spoken for
 *   ckw68  an F8 step puts the reached window back and in front; ckw69 F8 with the caret in a window walks on; ckw70 the walk leaves one
 *          window of its own at most; ckw71 a new card's first key ends its own bubble only; ckw72 a quiet line is its catalog's
 *   ckw73  an answer from the walk's bubble and a save in flight leave the walk's window the walk's, a picked card's window is the person's;
 *          ckw74 no more windows stand than fit when the walk raises one; ckw75 the keyboard goes where the walk goes
 *   ckw80  Save pressed in another section opens the section and language of what is missing; ckw81 the rows marked unsaved;
 *          ckw82 section, language and caret survive minimising and a next start; ckw83 held blocks and another writer's both stay,
 *          ckw84 a new reply takes every language,
 *          ckw85 typing for a deleted entry opens as a new one, only in its own catalog, the caret kept from the first section
 *   ckw17  every leg ran
 *
 * WHAT IT CANNOT SEE, said rather than implied: how the window looks, its real height, the caret, the dim's blur. Those are the
 * window legs' (cards-screen, edit-save) and the owner's eye, with the headless shots of this piece.
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs), one plant per deciding line, each named with
 * the leg it reddens at the foot of this file. ETIUDA_PLANTS=off skips them and counts each. CARD_WINDOW_APP=<a copy of
 * ui/app.js> reads that copy instead, which is how the leg was shown red on the tree before the window.
 *
 * Every word in the fixtures is invented. Node only, no window, no network. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DRAFT_FILE } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
/* Three of the editor panel's 760 stand side by side; a leg about the room sets its own width. */
const WIDE = 2400;
import { copyPlants } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "card-window");
const EXPECTED = 3 + 79 + 3 + 2 + 17 + 2 + 18 + 12 + 17 + 5 + 7 + 5 + 4 + 11 + 12 + 5 + 5 + 5 + 7 + 4 + 1 + 1 + 1 + 2 + 4 + 1 + 10 + 10; /* and ckw31d, ckw39c, ckw80 to 85d, ckw55c, ckw55d */
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const source = process.env.CARD_WINDOW_APP ? fs.readFileSync(path.resolve(process.env.CARD_WINDOW_APP), "utf8") : undefined;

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
/* Where each of `words` first stands in `s`, or -1: an order is read as these places rising. */
const at = (s, words) => words.map((w) => (typeof w === "string" ? s.indexOf(w) : s.search(w)));
const rising = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || x > xs[i - 1]));

async function main(argv) {
  clearScratch(SCRATCH);
  const S = await import("../src/studio.mjs");
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const EN = { code: "en", name: "English" }, PL = { code: "pl", name: "Polish" }, ZQ = { code: "zq", name: "Zq" };

  /* ---- three catalogs, of two languages, one and three, and a page over the real verbs ---------------------------------- */
  async function project(name, L) {
    const made = await S.newProject(root, name, L);
    const dir = made.dir;
    const p = { dir, file: path.join(dir, DRAFT_FILE) };
    const two = L.length > 1;
    p.shelf = (await S.addTag(dir, "shelf", two ? { en: "Moorings", pl: "Cumowanie" } : { en: "Moorings" })).tag.id;
    p.shelf2 = (await S.addTag(dir, "shelf", two ? { en: "Fees", pl: "Opłaty" } : { en: "Fees" })).tag.id;
    p.c1 = (await S.addCard(dir, p.shelf, "Berths", "Berths are given at the quay.")).card.id;
    p.c2 = (await S.addCard(dir, p.shelf, "Tides", "The tide turns twice a day.")).card.id;
    p.c3 = (await S.addCard(dir, p.shelf2, "Harbour dues", "Dues are paid at the office.")).card.id;
    if (two) await S.saveCard(dir, p.c1, { title: { pl: "Miejsca" }, body: { pl: "Miejsca przydziela nabrzeże." } });
    return p;
  }
  const A = await project("Harbour", [EN, PL]), B = await project("Marina", [EN, PL]);
  const One = await project("Solo", [EN]), Three = await project("Triple", [EN, PL, ZQ]);
  const edDirA = path.join(A.dir, "archive", "2026-10-01-a");
  fs.mkdirSync(edDirA, { recursive: true });
  fs.writeFileSync(path.join(edDirA, "catalog.ec"), JSON.stringify({ rev: 1, cards: [{ id: A.c1 }, { id: A.c2 }] }), "utf8");
  const known = {
    addTag: (...a) => wire(S.addTag(...a)), saveTag: (...a) => wire(S.saveTag(...a)), addCard: (...a) => wire(S.addCard(...a)),
    saveCard: (...a) => wire(S.saveCard(...a)), deleteCard: (...a) => wire(S.deleteCard(...a)), retireCard: (...a) => wire(S.retireCard(...a)), restoreCard: (...a) => wire(S.restoreCard(...a)), cardHistory: (d, i) => wire(S.cardHistory(d, i)),
  };
  const api = new Proxy(known, { get: (o, k) => (k in o ? o[k] : typeof k === "string" ? async () => ({ error: "not in this leg" }) : undefined) });
  const h = loadPage({ uiLang: "en", api, source }), P = h.page, sb = h.sandbox; h.sandbox.innerWidth = WIDE;
  /* the closed editors' offer the Undo bar would say for the catalog on screen */
  const offer = () => ((P.S.open && P.S.shut.get(P.S.open.dir)) || []).slice(-1)[0] || null;
  const node = (sel) => h.node(sel);
  const get = (n) => { try { return P.__get(n); } catch (e) { return undefined; } };
  const opened = async (p) => {
    const o = await wire(S.openProject(p.dir));
    return Object.assign({}, o, { lint: o.lint || { errors: 0, warnings: 0, rows: [] }, awaiting: o.awaiting || [] });
  };
  P.S.host = { tour: { offered: true }, langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } } };
  P.S.screen = "projects"; P.S.tabs = [];
  P.landOn(await opened(A));
  P.S.section = "cards";
  ["intent", "category", "card", "card-2", "card-3"].forEach((k) => { node("#edw-" + k).offsetHeight = 500; });
  /* Where the keyboard was sent: the window's own query answers with a field that records its focus. */
  const focused = [];
  node("#edw-card").querySelector = (sel) => ({ sel, focus: () => focused.push(sel) });
  const press = async (act, attrs) => {
    /* An act the page does not have (the tree before the window) does nothing, so the leg reads on and says what fails. */
    if (typeof P.ACTS[act] !== "function") { probe(act); return; }
    const r = P.ACTS[act]({ getAttribute: (k) => ((attrs || {})[k] == null ? null : String((attrs || {})[k])) });
    await r; await sleep(0);
    probe(act);
  };
  /** Save pressed in the card window `k`, as its own foot's button presses it: what the window holds goes to the draft. */
  const saveIn = async (k) => {
    await P.ACTS["ce-save"]({ getAttribute: () => null, closest: (sel) => (sel === ".edw" ? { getAttribute: (a) => (a === "data-wk" ? k : null) } : null) });
    await sleep(0);
  };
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
  const typeIn = (sel, attrs, v) => {
    const e = node(sel); e.value = v;
    if (sel[0] === "#") e.id = sel.slice(1);
    Object.keys(attrs || {}).forEach((k) => { e.attrs[k] = attrs[k]; });
    h.doc.heard.filter((x) => x.type === "input").forEach((x) => x.fn({ target: e }));
  };
  const eds = () => (get("edsHere") ? get("edsHere")() : null);
  const win = () => (eds() && eds().win ? eds().win.card || null : null);
  const W = () => win() || { staged: {} };
  const E = () => eds() || { st: { wins: [], active: null } };
  const lay = () => get("edLast") || { mode: "", items: [] };
  const atLay = () => lay().items.map((i) => i.kind + " " + i.x + " " + i.y).sort().join(", ");
  const modal = () => (get("edsModal") ? !!get("edsModal")() : false);
  const both = [];
  function probe(step) { if (P.S.cover && modal()) both.push(step); }
  const card = () => node("#edw-card").innerHTML;
  const draftCards = (p) => readJson(p.file).cards.length;

  /* ---- ckw1: a pick opens the window over the table ----------------------------------------------------------------- */
  P.paint();
  await press("pick", { "data-id": A.c1 });
  const main1 = node("#main").innerHTML, html1 = card();
  check(P.S.cover === null && !!win() && W().id === A.c1 && P.S.sel === A.c1 && /<h2 class="edw-t" id="edwT-card">Edit reply<\/h2>/.test(html1)
        && /Berths/.test((/<span class="edw-name[^"]*"[^>]*>([\s\S]*?)<\/span>/.exec(html1) || [])[1] || "") && /id="cardEditor"/.test(html1)
        && lay().mode === "alone" && atLay() === "card 820 190" && modal(),
    "ckw1 a row's pick opens the card's window in the host, Edit card and its title in the head, the editor inside, alone at 2400: "
    + J({ cover: P.S.cover, sel: P.S.sel, mode: lay().mode, at: atLay() }));
  check(!/class="cols"/.test(main1) && !/id="cardEditor"/.test(main1) && /<div class="pad rc">/.test(main1),
    "ckw1b the table is painted without the editor's column: no .cols and no #cardEditor in the work area: "
    + J({ cols: /class="cols"/.test(main1), editor: /id="cardEditor"/.test(main1) }));

  /* ---- ckw2: the order of the sections and of Content ---------------------------------------------------------------- */
  const order = at(html1, ['data-sec="content"', 'data-sec="cat"', 'data-sec="scn"', 'data-sec="next"', 'data-sec="keys"', 'data-sec="layout"', 'data-sec="hist"',
    'data-page="content"', 'data-act="ce-tab"', 'data-f="title"', 'data-f="body"', 'data-f="note"', 'data-page="cat"']);
  /* the foot, then the showcase's X, which the window draws last */
  const foot = (/<div class="foot edp-foot">([\s\S]*)<\/div><button type="button" class="edw-showx"[^>]*>[\s\S]*<\/button>\s*$/.exec(html1) || [])[1] || "";
  const footOrder = at(foot, ['data-act="card-dup"', 'data-act="card-retire"', 'class="edp-status tw-saved"', 'data-act="ce-cancel"', 'data-act="ce-save"']);
  const rows2 = get("ceSaysOf")(W()), heads = {};
  ["content", "cat", "scn", "next", "layout"].forEach((k) => { heads[k] = String((rows2[k] || {}).text).replace(/\u00a0/g, " "); });
  check(rising(order) && heads.cat === "Moorings" && heads.next === "none yet" && heads.layout === "one text" && heads.content === "English, Polish",
    "ckw2 the panel runs Content, Category, Scenarios, Next replies, Keywords, Layout and History, Content holding its tabs, Title, Reply and"
    + " Note, each row saying what it holds: " + J({ order, heads }));
  check(rising(footOrder),
    "ckw2b the foot runs Duplicate, Retire, the save line, Cancel and Save (moved: was Done): " + J(footOrder));

  /* ---- ckw3: two languages ---------------------------------------------------------------------------------------------- */
  const tabs = (s) => (s.match(/data-act="ce-tab" data-v="([^"]+)"/g) || []).map((x) => /data-v="([^"]+)"/.exec(x)[1]);
  const lang0 = P.S.lang;
  const enOnly = /data-f="title" data-l="en"/.test(html1) && !/data-f="title" data-l="pl"/.test(html1);
  await press("ce-tab", { "data-v": "pl" });
  const html3 = card();
  check(J(tabs(html1)) === J(["en", "pl"]) && !/>Both</.test(html1) && enOnly && /data-f="title" data-l="pl"[^>]*value="Miejsca"/.test(html3)
        && !/data-f="title" data-l="en"/.test(html3) && P.S.lang === lang0 && W().lang === "pl",
    "ckw3 two languages: two tabs and no Both; the tab draws the fields in its language, the toolbar's language as it was: "
    + J({ tabs: tabs(html1), enOnly, toolbar: P.S.lang, win: W().lang }));
  await press("ce-tab", { "data-v": "en" });

  /* ---- ckw5: a window per card --------------------------------------------------------------------------------------- */
  /* Was: "ckw5 another pick takes the one card window, S.sel following; minimised, a pick of its card brings it back". */
  await press("pick", { "data-id": A.c2 });
  const after5 = { wins: E().st.wins.map((r) => r.key + ":" + r.id), sel: P.S.sel, head: /Tides/.test(node("#edw-card-2").innerHTML),
    first: /Berths/.test(card()), mode: lay().mode };
  await press("ed-min", { "data-k": "card-2" });
  const min5 = { min: !!(E().st.wins.find((r) => r.key === "card-2") || {}).min, hidden: node("#edw-card-2").hidden, alone: lay().mode,
    first: node("#edw-card").hidden === false };
  await press("pick", { "data-id": A.c2 });
  const back5 = E().st.wins.find((r) => r.key === "card-2") || {};
  check(J(after5.wins) === J(["card:" + A.c1, "card-2:" + A.c2]) && after5.sel === A.c2 && after5.head && after5.first && after5.mode === "row"
        && min5.min && min5.hidden && min5.alone === "alone" && min5.first && !back5.min && E().st.active === back5 && node("#edw-card-2").hidden === false,
    "ckw5 another pick opens that card's own window beside the first, which keeps its card, S.sel following; minimised, a pick of its card"
    + " brings it back: " + J({ after5, min5 }));
  /* back to one window, the second card's in the first place, for the legs that follow */
  await press("ed-x", { "data-k": "card-2" }); await press("ed-x", { "data-k": "card" });
  await press("pick", { "data-id": A.c2 });

  /* ---- ckw9: a key saves -------------------------------------------------------------------------------------------------- */
  typeIn('[data-f="title"][data-l="en"]', { "data-f": "title", "data-l": "en" }, "Tide tables");
  await get("flush")(); await sleep(0);
  const held9 = (readJson(A.file).cards.find((c) => c.id === A.c2) || {}).title;
  await press("ce-save");
  const saved9 = (readJson(A.file).cards.find((c) => c.id === A.c2) || {}).title;
  check(!!held9 && held9.en === "Tides" && !!saved9 && saved9.en === "Tide tables",
    "ckw9 a key in the window's title is held by the window, the draft untouched, and Save writes it: " + J({ held9, saved9 }));
  await press("ed-x", { "data-k": "card" });      /* the next pick opens in the first window again */

  /* ---- ckw10: the keyboard on opening ---------------------------------------------------------------------------------- */
  focused.length = 0;
  await press("pick", { "data-id": A.c1 });
  const f10 = focused.slice();

  /* ---- ckw13: Prev and Next -------------------------------------------------------------------------------------------- */
  const visible = get("visibleCards")().map((c) => c.id), i13 = visible.indexOf(A.c1);
  await press("ed-step", { "data-k": "card", "data-d": 1 });
  const next13 = P.S.sel;
  await press("ed-step", { "data-k": "card", "data-d": -1 });
  check(i13 >= 0 && next13 === visible[i13 + 1] && P.S.sel === A.c1 && W().id === A.c1 && /data-act="ed-step" data-k="card" data-d="-1"/.test(card()),
    "ckw13 Prev and Next step to the card before and after in the table's order: " + J({ from: A.c1, next: next13, back: P.S.sel }));

  /* ---- ckw19: an Escape a menu keeps -------------------------------------------------------------------------------------- */
  P.S.vrIns = { id: A.c1, l: "en", q: "" };
  const esc19 = key("Escape");
  const kept19 = { win: !!win(), taken: esc19.stopped };
  P.S.vrIns = null;
  key("Escape"); await sleep(10);
  check(kept19.win && !win() && P.S.sel === null,
    "ckw19 an Escape with the variables menu open is the menu's and the window stays; the next Escape closes it: " + J(kept19));
  await press("pick", { "data-id": A.c1 });

  /* ---- ckw11: Cancel --------------------------------------------------------------------------------------------------- */
  await press("ce-cancel");
  P.paint();
  check(!win() && P.S.sel === null && !modal() && !/class="pick sel/.test((get("rowHtml") ? get("rowHtml")(P.cardById(A.c1)) : "x sel")),
    "ckw11 Cancel closes the window, S.sel is cleared and the row loses its mark: " + J({ win: !!win(), sel: P.S.sel }));

  /* ---- ckw6: New card in new mode ----------------------------------------------------------------------------------- */
  const n6 = draftCards(A);
  focused.length = 0;
  await press("card-new");
  const html6 = card(), f10b = focused.slice();
  typeIn("#newCard", {}, "Slipway");
  typeIn("#newCardBody", {}, "The slipway opens at dawn.");
  check(P.S.cover === null && !!win() && W().id === null && /<h2 class="edw-t" id="edwT-card">New reply<\/h2>/.test(html6)
        && /id="newCard"/.test(html6) && /id="newCardBody"/.test(html6) && /id="newCardCat"/.test(html6)
        && /class="btn solid" data-act="do-card-new"/.test(html6) && W().staged.newCard === "Slipway"
        && W().staged.newCardBody === "The slipway opens at dawn." && draftCards(A) === n6 && modal(),
    "ckw6 New card is the same window in new mode, its fields and Create; the typing staged, the draft without a new card: "
    + J({ cover: P.S.cover, id: win() && W().id, staged: win() && W().staged, cards: [n6, draftCards(A)] }));
  check(f10.indexOf("[data-tw-first]") >= 0 && /data-f="title" data-l="en"[^>]*data-tw-first/.test(html1)
        && f10b.indexOf("[data-tw-first]") >= 0 && /id="newCard"[^>]*data-tw-first/.test(html6),
    "ckw10 the keyboard goes to the window's first field on opening: the title in the tab's language, the new card's title: " + J({ f10, f10b }));

  /* ---- ckw12: a tab switch keeps the staged typing ------------------------------------------------------------------------ */
  P.landOn(await opened(B)); await sleep(0); probe("to B");
  const onB = { win: !!win(), hidden: node("#eds").hidden };
  P.landOn(await opened(A)); await sleep(0); probe("to A");
  check(!onB.win && onB.hidden && !!win() && W().id === null && W().staged.newCard === "Slipway" && /value="Slipway"/.test(card())
        && node("#eds").hidden === false,
    "ckw12 another tab hides the window, the tab coming back shows it with the new card's staged typing: " + J(onB));

  /* ---- ckw7: Esc keeps the typing for Undo; Cancel keeps nothing --------------------------------------------------- */
  P.S.undo = null; P.S.shut.clear();
  key("Escape"); await sleep(0);
  const offered7 = { gone: !win(), undo: !!offer(), said: (offer() || {}).said };
  await press("card-undo");
  const back7 = win();
  check(offered7.gone && offered7.undo && offered7.said === "Editor closed" && !!back7 && back7.id === null && back7.staged.newCard === "Slipway"
        && /value="Slipway"/.test(card()) && draftCards(A) === n6,
    "ckw7 a short Esc on a new card with typing closes it and keeps the typing for Undo, which brings it back: " + J(offered7));

  /* ---- ckw8: Create ----------------------------------------------------------------------------------------------------- */
  const pickShelf = node("#newCardCat"); pickShelf.value = A.shelf2;
  node("#newCard").value = "Slipway"; node("#newCardBody").value = "The slipway opens at dawn.";
  h.doc.absent = new Set(["#newCardCatName"]);
  await press("do-card-new"); await sleep(10);
  h.doc.absent = null;
  const made = readJson(A.file).cards.find((c) => (c.title || {}).en === "Slipway") || null;
  check(!!made && made.shelf === A.shelf2 && (made.body || {}).en === "The slipway opens at dawn." && draftCards(A) === n6 + 1
        && !!win() && W().id === made.id && P.S.sel === made.id && /<h2 class="edw-t" id="edwT-card">Edit reply<\/h2>/.test(card())
        && E().st.active && E().st.active.kind === "card" && !E().st.active.min,
    "ckw8 Create writes the card from the window and the window becomes that card's own, in hand: "
    + J({ made: made && { id: made.id, shelf: made.shelf }, win: win() && W().id }));
  await press("ce-cancel");
  P.S.undo = null; P.S.shut.clear();
  await press("card-new");
  typeIn("#newCard", {}, "Crane");
  await press("ce-cancel");
  const undo7 = (offer() || {}).eds || [];
  check(!win() && undo7.length === 1 && (undo7[0].w.staged || {}).newCard === "Crane" && draftCards(A) === n6 + 1,
    "ckw7b Cancel on a new card with a typed title closes it, writes nothing and offers Undo: " + J({ win: !!win(), undo: undo7.length }));
  P.S.undo = null; P.S.shut.clear();

  /* ---- ckw18: Enter in the new card's title presses Create -------------------------------------------------------- */
  await press("card-new");
  const html18 = card(), pressed18 = [];
  const keep18 = P.ACTS["do-card-new"];
  P.ACTS["do-card-new"] = () => { pressed18.push("do-card-new"); };
  const solid18 = { tagName: "BUTTON", disabled: false, getAttribute: (k) => (k === "data-act" ? (/class="btn solid" data-act="([^"]+)"/.exec(html18) || [])[1] : null) };
  const box18 = { querySelector: (sel) => (/\.foot button\.btn\.solid/.test(sel) ? solid18 : null) };
  const title18 = { tagName: "INPUT", id: "newCard", disabled: false, readOnly: false, getAttribute: () => null,
    closest: (sel) => (sel === ".edw" ? box18 : null) };
  const r18 = P.confirmKey({ key: "Enter", target: title18, preventDefault() {} });
  P.ACTS["do-card-new"] = keep18;
  check(r18 === "do-card-new" && J(pressed18) === J(["do-card-new"]),
    "ckw18 Enter in the new card's title presses the window's Create: " + J({ r18, pressed18 }));
  await press("ce-cancel");

  /* ---- ckw14: a Jump opens the fold ------------------------------------------------------------------------------------ */
  await press("jump", { "data-sec": "cards", "data-id": A.c3, "data-fld": "shelf" });
  if (win()) get("edDraw")("card", true);
  const html14 = card();
  check(!!win() && W().id === A.c3 && W().sec === "cat" && /data-page="cat">/.test(html14),
    "ckw14 a Jump to a finding on a card's category opens its window at the Category section: " + J({ win: win() && W().id, sec: win() && W().sec }));

  /* ---- ckw15: a deleted card's window closes --------------------------------------------------------------------------- */
  await press("card-del"); await sleep(10);
  P.paint();
  check(!win() && P.S.sel === null && !readJson(A.file).cards.some((c) => c.id === A.c3),
    "ckw15 a deleted card's window closes with it: " + J({ win: !!win(), sel: P.S.sel }));

  /* ---- ckw15b: a card gone behind the page ------------------------------------------------------------------------- */
  await press("pick", { "data-id": A.c2 });
  P.S.open.draft.cards = P.S.open.draft.cards.filter((c) => c.id !== A.c2);
  P.paint();
  check(!win(), "ckw15b a card that leaves the draft with S.sel still naming it closes its window: " + J({ win: !!win(), sel: P.S.sel }));
  P.landOn(await opened(A)); P.S.section = "cards"; P.paint();

  /* ---- ckw16's cover: a language cover over the card's window, held under it ------------------------------------------ */
  await press("pick", { "data-id": A.c1 });
  await press("lang-new");
  const coverUp = { cover: P.S.cover, modal: modal() };
  key("Escape"); await sleep(0);
  probe("after the cover");

  /* ---- ckw20: the window's card, whatever S.sel says ------------------------------------------------------------------ */
  const titleOf = (id) => ((readJson(A.file).cards.find((c) => c.id === id) || {}).title || {}).en;
  const bBefore = titleOf(A.c2);
  await press("ed-min", { "data-k": "card" });
  P.S.section = "paths";
  P.S.sel = A.c2;                                 /* another reply taken in hand on the diagram */
  await press("eds-fab");                          /* A's window back, in hand */
  P.S.sel = A.c2;                                 /* and again after a paint */
  const field20 = node('[data-f="title"][data-l="en"]');
  field20.closest = (sel) => (sel === "#edw-card" ? node("#edw-card") : null);
  field20.attrs["data-f"] = "title"; field20.attrs["data-l"] = "en"; field20.value = "Berths at the quay";
  for (const capture of [true, false]) h.doc.heard.filter((x) => x.type === "input" && x.capture === capture).forEach((x) => x.fn({ target: field20 }));
  await get("flush")(); await sleep(0);
  const held20 = titleOf(A.c1);
  await saveIn("card");
  const r20 = { held: held20, a: titleOf(A.c1), b: titleOf(A.c2), sel: P.S.sel === A.c1 };
  check(r20.held !== "Berths at the quay" && r20.a === "Berths at the quay" && r20.b === bBefore && r20.sel,
    "ckw20 a key in the card window's title is held for the card the window shows, and Save writes that card, though the diagram set S.sel to"
    + " another: " + J(r20));

  /* ---- ckw20b: a deferred save, a paint inside its pause ----------------------------------------------------------------- */
  /* the page's own writers still defer: one of A's, S.sel moved to B inside its pause, writes A */
  get("queueSave")(A.c1, { title: { en: "Berths by the page" } }, true);
  P.S.sel = A.c2;
  await sleep(450); await get("flush")(); await sleep(0);
  const page20b = { a: titleOf(A.c1), b: titleOf(A.c2) };
  P.S.sel = A.c1;
  field20.value = "Berths at the far quay";
  for (const capture of [true, false]) h.doc.heard.filter((x) => x.type === "input" && x.capture === capture).forEach((x) => x.fn({ target: field20 }));
  P.S.section = "paths"; P.S.sel = A.c2;          /* the diagram's reply in hand, inside the 350 ms pause */
  try { P.paint(); } catch (e) { /* the stand-in's diagram may not paint; S.sel is what it leaves */ }
  P.S.sel = A.c2;
  await sleep(450); await get("flush")(); await sleep(0);
  const held20b = titleOf(A.c1);
  await saveIn("card");
  const r20b = { page: page20b, held: held20b, a: titleOf(A.c1), b: titleOf(A.c2) };
  check(page20b.a === "Berths by the page" && page20b.b === bBefore && r20b.held === "Berths by the page" && r20b.a === "Berths at the far quay" && r20b.b === bBefore,
    "ckw20b a key in A's title, a full paint inside the save's pause leaving S.sel at B: the save writes A, not B: " + J(r20b));

  /* ---- ckw20c: Retire in A's window, a paint inside the save that goes first ------------------------------------------------ */
  /* the window's own typing is held, so the save going first is a page writer's */
  get("queueSave")(A.c1, { title: { en: "Berths, retired" } }, true);
  const saveWas = known.saveCard;
  known.saveCard = async (...a) => { const r = await saveWas(...a); P.S.sel = A.c2; return r; };   /* another reply taken in hand while the save is out */
  P.S.sel = A.c1;                                  /* the press in A's window, as ceRebind leaves it */
  await press("card-retire"); await sleep(10);
  known.saveCard = saveWas;
  const retired = (id) => !!(readJson(A.file).cards.find((c) => c.id === id) || {}).retired;
  const r20c = { a: retired(A.c1), b: retired(A.c2) };
  check(r20c.a && !r20c.b, "ckw20c Retire in A's window, a paint inside the save that goes first leaving S.sel at B: A is retired, not B: " + J(r20c));
  P.S.sel = A.c1;
  await press("card-restore"); await sleep(10);
  field20.closest = () => null;
  P.S.section = "cards";
  if (!win() || W().id !== A.c1) await press("pick", { "data-id": A.c1 });

  /* ---- ckw25: Done after Prev or Next goes back to the card stepped to ------------------------------------------------- */
  const order25 = get("visibleCards")().map((c) => c.id), d25 = order25.indexOf(A.c1) < order25.length - 1 ? 1 : -1;
  P.__set("edDeskFocus", null);
  await press("ed-step", { "data-k": "card", "data-d": d25 });
  const stepped = P.S.sel, deskAt = get("edDeskFocus");
  check(stepped !== A.c1 && deskAt === node('#main tr.pick[data-id="' + stepped + '"]'),
    "ckw25 after Next (or Prev at the table's end), the keyboard's way back is the row of the card the arrow landed on: " + J({ stepped, back: deskAt && deskAt.__sel }));

  /* ---- ckw21: a Jump to the card whose window is minimised --------------------------------------------------------------- */
  await press("ed-min", { "data-k": "card" });
  await press("jump", { "data-sec": "cards", "data-id": stepped, "data-fld": "title", "data-l": "en" });
  const st21 = E().st;
  check(!!win() && W().id === stepped && !st21.rest && st21.active && st21.active.kind === "card" && !st21.active.min && modal(),
    "ckw21 a Jump to the card whose window is minimised brings it forward: " + J({ rest: st21.rest, min: !!(st21.active && st21.active.min) }));

  /* ---- ckw24: Escape though a job drafts for another card ---------------------------------------------------------------- */
  P.S.aiJob = { ["language|c-elsewhere|pl"]: { state: "drafting" } };
  key("Escape"); await sleep(10);
  check(!win(), "ckw24 a short Escape closes the card window though a model's job is drafting for another card: " + J({ win: !!win() }));
  P.S.aiJob = {};

  /* ---- ckw22: a pick while a new card holds typing ---------------------------------------------------------------------- */
  /* Was: "ckw22 while a new card holds typing a row pick is refused: the new card's window stays forward with its typing and says why". */
  P.S.undo = null; P.S.shut.clear(); P.S.err = null;
  await press("card-new");
  typeIn("#newCard", {}, "Crane hire");
  await press("pick", { "data-id": A.c1 });
  const w22 = (k) => (E().win || {})[k] || {};
  const r22 = { id: w22("card").id, typed: (w22("card").staged || {}).newCard, other: w22("card-2").id, sel: P.S.sel, undo: !!offer(),
    said: P.S.err, mode: lay().mode, shows: E().st.wins.every((r) => !r.min), picked: /Berths/.test(node("#edw-card-2").innerHTML) };
  check(r22.id === null && r22.typed === "Crane hire" && r22.other === A.c1 && r22.sel === A.c1 && !r22.undo && r22.said === null
        && r22.mode === "row" && r22.shows && r22.picked && E().st.active && E().st.active.key === "card-2",
    "ckw22 while a new card holds typing a row pick goes through: the card opens in its own window beside the new card, which keeps its"
    + " typing; nothing said, nothing to an Undo: " + J(r22));
  await press("ed-x", { "data-k": "card-2" });

  /* ---- ckw23: the tab's X over a minimised new card ---------------------------------------------------------------------- */
  await press("ed-min", { "data-k": "card" });
  await press("close-tab", { "data-dir": A.dir }); await sleep(30);
  const r23 = { tab: P.S.tabs.some((t) => t.dir === A.dir), on: !!P.S.open && P.S.open.dir === A.dir, typed: (W().staged || {}).newCard,
    up: !!E().st.active && E().st.active.kind === "card" && !E().st.active.min && !E().st.rest };
  check(r23.tab && r23.on && r23.typed === "Crane hire" && r23.up,
    "ckw23 the tab's X over a minimised new card with typing keeps the tab and brings the window forward: " + J(r23));
  await press("ce-cancel"); P.S.err = null;

  /* ---- ckw26: two card windows, each its own card ------------------------------------------------------------------------ */
  const titleIn = (id) => ((readJson(A.file).cards.find((c) => c.id === id) || {}).title || {}).en;
  const fieldIn = (k) => {
    const f = node('[data-f="title"][data-l="en"]');
    f.closest = (sel) => (sel === "#edw-" + k ? node("#edw-" + k) : null);
    f.attrs["data-f"] = "title"; f.attrs["data-l"] = "en";
    return f;
  };
  const keyIn = (k, v) => {
    const f = fieldIn(k); f.value = v;
    for (const capture of [true, false]) h.doc.heard.filter((x) => x.type === "input" && x.capture === capture).forEach((x) => x.fn({ target: f }));
  };
  const clickIn = (k) => {
    const t = { closest: (sel) => (sel === "#edw-" + k ? node("#edw-" + k) : sel === ".edw[data-kind]" ? { getAttribute: () => k } : null) };
    h.doc.heard.filter((x) => x.type === "pointerdown" && x.capture).forEach((x) => x.fn({ type: "pointerdown", target: t }));
  };
  P.S.section = "cards";
  for (let i = 0; i < 6 && E().st.wins.length; i++) await press("ed-x", { "data-k": E().st.active.key });
  await press("pick", { "data-id": A.c2 }); await press("pick", { "data-id": A.c1 });
  const keys26 = E().st.wins.map((r) => r.key + ":" + r.id);
  const was26 = { c2: titleIn(A.c2), c1: titleIn(A.c1) };
  keyIn("card", "Tides, both windows"); await get("flush")(); await sleep(0);
  keyIn("card-2", "Berths, both windows"); await get("flush")(); await sleep(0);
  const held26 = { c2: titleIn(A.c2), c1: titleIn(A.c1) };
  await saveIn("card"); await saveIn("card-2");
  const own26 = { c2: titleIn(A.c2), c1: titleIn(A.c1) };
  keyIn("card-2", "Berths, the second window");
  P.S.sel = A.c2;                                                       /* a paint inside the pause, the first window's card in hand */
  try { P.paint(); } catch (e) { /* what the paint leaves in S.sel is what this asks */ }
  P.S.sel = A.c2;
  await sleep(450); await get("flush")(); await sleep(0); await saveIn("card-2");
  const late26 = { c2: titleIn(A.c2), c1: titleIn(A.c1) };
  P.S.sel = A.c2;
  clickIn("card-2");                                                    /* Retire pressed in the second window */
  await press("card-retire"); await sleep(10);
  const ret26 = { c1: !!(readJson(A.file).cards.find((c) => c.id === A.c1) || {}).retired, c2: !!(readJson(A.file).cards.find((c) => c.id === A.c2) || {}).retired };
  P.S.sel = A.c1; await press("card-restore"); await sleep(10);
  check(J(held26) === J(was26) && J(keys26) === J(["card:" + A.c2, "card-2:" + A.c1]) && own26.c2 === "Tides, both windows" && own26.c1 === "Berths, both windows"
        && late26.c1 === "Berths, the second window" && late26.c2 === "Tides, both windows" && ret26.c1 && !ret26.c2,
    "ckw26 two card windows each write to their own card at its Save, nothing before, a deferred save and an act included: "
    + J({ keys26, was26, held26, own26, late26, ret26 }));

  /* ---- ckw27: side by side and alone, by width ------------------------------------------------------------------------- */
  const place = (Wd) => { sb.innerWidth = Wd; sb.heardWindow.filter((x) => x.type === "resize" && /edPlace/.test(String(x.fn))).forEach((x) => x.fn()); };
  const keyLay = () => lay().mode + ": " + lay().items.map((i) => i.key + " " + i.x + " " + i.y + (i.scale !== 1 ? " s" + i.scale : "")).sort().join(", ");
  clickIn("card-2");
  const elLay = () => ["card", "card-2"].map((k) => { const n = node("#edw-" + k); return k + " " + (n.hidden ? "hidden" : n.style.left + " " + n.style.top); }).join(", ");
  const at27 = {}, el27 = {};
  let band27 = 0;
  for (const Wd of [1920, 1440, 900]) { place(Wd); at27[Wd] = keyLay(); el27[Wd] = elLay(); if (Wd === 900) band27 = lay().band; }
  place(WIDE); await sleep(320);
  const back27 = lay().mode;
  check(band27 > 0 && at27[1920] === "row: card 188 190, card-2 972 190"
        && at27[1440] === "alone: card-2 340 190" && at27[900] === "alone: card-2 70 190" && back27 === "row"
        && el27[1920] === "card 188px 190px, card-2 972px 190px" && el27[1440] === "card hidden, card-2 340px 190px" && el27[900] === "card hidden, card-2 70px 190px",
    "ckw27 two card windows side by side at 1920, the one in hand alone at 1440 and 900 where two do not fit, each window where its key stands,"
    + " and side by side again with the room: " + J({ band27, at27, el27, back27 }));

  /* ---- ckw28: minimise, the button, the count and the unsaved mark per window --------------------------------------------- */
  const fabNode = node("#discEds");
  const count = () => (/<b class="eb" aria-hidden="true">(\d*)<\/b>/.exec(fabNode.innerHTML) || [])[1] || "";
  known.changedSince = async () => ({ error: null, cards: [{ k: "c", id: A.c1 }, { k: "c", id: A.c2 }], intents: [], categories: [] });
  P.__set("edChanged", { dir: "", stamp: "", ids: new Set(), asking: false });
  P.paint(); await sleep(10); P.paint();
  await press("ed-min", { "data-k": "card-2" });
  const one28 = { count: count(), alone: lay().mode, hidden: node("#edw-card-2").hidden, first: node("#edw-card").hidden === false,
    chg: /Changes to publish/.test(fabNode.innerHTML + fabNode.title) };
  await press("ed-min", { "data-k": "card" });
  const two28 = { count: count(), rest: E().st.rest, chg: /Changes to publish/.test(fabNode.innerHTML + fabNode.title) };
  place(1280);
  await press("eds-fab");
  const show28 = { mode: lay().mode, keys: lay().items.map((i) => i.key).sort() };
  key("1");
  const back28 = { show: E().st.show, active: E().st.active && E().st.active.key, min: E().st.wins.filter((r) => r.min).map((r) => r.key) };
  delete known.changedSince;
  P.__set("edChanged", { dir: "", stamp: "", ids: new Set(), asking: false });
  await press("card-new");
  typeIn("#newCard", {}, "Ferry times");
  await press("ed-min", { "data-k": "card-3" });
  place(WIDE); await sleep(320);
  const dirty28 = { recs: E().st.wins.filter((r) => r.dirty).map((r) => r.key), title: fabNode.title };
  check(one28.count === "1" && one28.alone === "alone" && one28.hidden && one28.first && !one28.chg && two28.count === "2" && two28.rest && !two28.chg
        && show28.mode === "show" && J(show28.keys) === J(["card", "card-2"]) && !back28.show && back28.active === "card" && J(back28.min) === J(["card-2"])
        && J(dirty28.recs) === J(["card-3"]) && / Its unsaved changes are kept|Unsaved changes in them are kept/.test(dirty28.title),
    "ckw28 each window minimises alone, the button counts 1 then 2, the showcase holds both and a digit brings one back, the button says nothing"
    + " of what waits for a publish, and only the new card's window is unsaved: " + J({ one28, two28, show28, back28, dirty28 }));

  /* ---- ckw29: the tab's X with a new card in a third window ---------------------------------------------------------------- */
  await press("close-tab", { "data-dir": A.dir }); await sleep(30);
  const r29 = { tab: P.S.tabs.some((t) => t.dir === A.dir), on: !!P.S.open && P.S.open.dir === A.dir,
    typed: ((E().win["card-3"] || {}).staged || {}).newCard, up: !!E().st.active && E().st.active.key === "card-3" && !E().st.active.min,
    wins: E().st.wins.map((r) => r.key + ":" + r.id) };
  check(r29.tab && r29.on && r29.typed === "Ferry times" && r29.up && J(r29.wins) === J(["card:" + A.c2, "card-2:" + A.c1, "card-3:new"]),
    "ckw29 the tab's X refuses while a third window holds a new card's typing: the tab stays, that window forward with its typing: " + J(r29));
  P.S.err = null;

  /* ---- ckw30: a fourth window ------------------------------------------------------------------------------------------------ */
  /* Was: "ckw30 a fourth entry takes the place of the least recently used saved window of its kind, never the new card's". */
  for (let i = 0; i < 3 && E().st.wins.some((r) => r.min); i++) { if (E().st.show) key("1"); else await press("eds-fab"); }
  clickIn("card-3"); clickIn("card-2"); clickIn("card");               /* the new card the least recently used, card-2 the next */
  const slip = (readJson(A.file).cards.find((c) => (c.title || {}).en === "Slipway") || {}).id;
  P.S.undo = null; P.S.shut.clear();
  await press("pick", { "data-id": slip });
  const shown30 = () => E().st.wins.filter((r) => !r.min).map((r) => r.key).sort();
  const r30 = { wins: E().st.wins.map((r) => r.key + ":" + r.id).sort(), shown: shown30(), count: count(), undo: !!offer() };
  await press("eds-fab");                                               /* the one minimised comes back */
  const back30 = { shown: shown30(), active: E().st.active && E().st.active.key, typed: ((E().win["card-3"] || {}).staged || {}).newCard, count: count() };
  check(!!slip && J(r30.wins) === J(["card-2:" + A.c1, "card-3:new", "card-4:" + slip, "card:" + A.c2]) && J(r30.shown) === J(["card", "card-2", "card-4"])
        && r30.count === "1" && !r30.undo && J(back30.shown) === J(["card", "card-3", "card-4"]) && back30.active === "card-3"
        && back30.typed === "Ferry times" && back30.count === "1",
    "ckw30 a fourth window puts the least recently used on the button, never closed, and brought back it has its typing: " + J({ r30, back30 }));
  await press("ed-x", { "data-k": "card-3" });     /* the new card's X: its typing to the Undo bar */
  await press("eds-fab");                          /* card-2 back, then its Done */
  await press("ed-x", { "data-k": "card-2" });
  P.S.undo = null; P.S.shut.clear();

  /* ---- ckw31: Prev and Next step their own window; Esc closes the one in hand ---------------------------------------------- */
  const vis31 = get("visibleCards")().map((c) => c.id), i31 = vis31.indexOf(A.c1);
  clickIn("card-4");
  await press("ed-step", { "data-k": "card-4", "data-d": -1 });      /* to the card the first window shows: that window comes forward */
  const fwd31 = { wins: E().st.wins.map((r) => r.key + ":" + r.id).sort(), active: E().st.active && E().st.active.key, sel: P.S.sel };
  await press("ed-step", { "data-k": "card", "data-d": -1 });        /* to a card no window shows: this window takes it */
  const own31 = { wins: E().st.wins.map((r) => r.key + ":" + r.id).sort(), sel: P.S.sel };
  key("Escape"); await sleep(10);
  const esc31 = { wins: E().st.wins.map((r) => r.key + ":" + r.id) };
  check(J(vis31.slice(i31, i31 + 3)) === J([A.c1, A.c2, slip])
        && J(fwd31.wins) === J(["card-4:" + slip, "card:" + A.c2]) && fwd31.active === "card" && fwd31.sel === A.c2
        && J(own31.wins) === J(["card-4:" + slip, "card:" + A.c1]) && own31.sel === A.c1 && J(esc31.wins) === J(["card-4:" + slip]),
    "ckw31 Prev and Next step their own window (or bring forward the one showing the card stepped to), the other left as it was; a short"
    + " Esc closes the window in hand only: " + J({ fwd31, own31, esc31 }));
  await press("ed-x", { "data-k": "card-4" });

  /* ---- ckw31b: stepping on from a window holding changes leaves them on the Undo bar; ckw31c: a closing nobody asked for minimises it -- */
  P.S.undo = null; P.S.shut.clear(); P.S.err = null;
  await press("pick", { "data-id": A.c1 });
  const disk31b = titleOf(A.c1);
  keyIn("card", "Berths, stepped from"); await get("flush")(); await sleep(0);
  await press("ed-step", { "data-k": "card", "data-d": 1 });
  const r31b = { id: (E().win.card || {}).id, undo: !!offer(), disk: titleOf(A.c1) };
  check(r31b.id === A.c2 && r31b.undo && r31b.disk === disk31b && disk31b !== "Berths, stepped from",
    "ckw31b Next from a window holding changes takes the next card and leaves the changes on the Undo bar, nothing written: " + J(r31b));
  /* ---- ckw31d: stepped back to the card left with changes, its window has the typing again, laid over the file;
     where the file changed meanwhile, the window takes what it left alone and the desk's line says where both changed ---------------- */
  await press("ed-step", { "data-k": "card", "data-d": -1 });
  const at31d = (E().win.card || {}).id;
  const w31d = E().win.card || {}, title31d = (w) => ((((w || {}).hold || {}).card || {}).title || {}).en;
  const r31d = { at: at31d, id: w31d.id, typed: title31d(w31d), wins: E().st.wins.length, offered: !!offer(), disk: titleOf(A.c1) };
  await press("ed-step", { "data-k": "card", "data-d": 1 });
  const saved31d = P.S.open.draft.cards.find((c) => c.id === A.c1), was31d = JSON.parse(JSON.stringify(saved31d));
  saved31d.title = Object.assign({}, saved31d.title, { en: "Berths, changed there" });
  saved31d.note = Object.assign({}, saved31d.note, { en: "A note made there" });
  await press("ed-step", { "data-k": "card", "data-d": -1 });
  const w31e = E().win.card || {};
  const r31e = { id: w31e.id, typed: title31d(w31e), note: (((w31e.hold || {}).card || {}).note || {}).en, clash: get("ceClash")(w31e).length, said: /edw-note/.test(card()) };
  Object.keys(saved31d).forEach((k) => delete saved31d[k]); Object.assign(saved31d, was31d);
  /* cancelled, chosen again and typed in: it keeps its own, and the cancelled typing stays on the Undo bar */
  await press("ce-cancel");
  await press("pick", { "data-id": A.c1 });
  keyIn("card", "Berths, typed again"); await get("flush")(); await sleep(0);
  await press("card-undo");
  const r31f = { typed: title31d(E().win.card), offer: offer() ? offer().eds.map((x) => title31d(x.w)) : null, said: P.S.err };
  await press("ed-step", { "data-k": "card", "data-d": 1 });
  check(r31d.at === A.c1 && r31d.id === A.c1 && r31d.typed === "Berths, stepped from" && r31d.wins === 1 && !r31d.offered && r31d.disk === disk31b
        && r31e.id === A.c1 && r31e.typed === "Berths, stepped from" && r31e.note === "A note made there" && r31e.clash === 1 && r31e.said
        && r31f.typed === "Berths, typed again" && J(r31f.offer) === J(["Berths, stepped from"]) && !!r31f.said && titleOf(A.c1) === disk31b,
    "ckw31d stepped back to the card left with changes, its typing is in its window again, nothing written; where the file changed"
    + " meanwhile the window takes what it left alone and says where both changed; where the window holds typing of its own, both are kept: " + J({ r31d, r31e, r31f }));
  P.S.undo = null; P.S.shut.clear();
  keyIn("card", "Berths, let go"); await get("flush")(); await sleep(0);
  /* moved: was Show the replies (await-show), which went with the Checks page; Statistics' Show them in Replies lets the card in
     hand go, over an answer naming one reply nobody used */
  const idle31 = P.S.open.draft.cards.find((c) => !c.retired && c.id !== A.c2).id;
  P.S.stats = { views: { rotting: { rows: [[idle31]] } } };
  await press("stats-show-cards");
  const rec31c = E().st.wins.find((r) => r.key === "card");
  const r31c = { min: !!(rec31c && rec31c.min), id: (E().win.card || {}).id, held: !!(E().win.card && E().win.card.hold && Object.keys(get("ceChanges")(E().win.card)).length) };
  check(r31c.min && r31c.id === A.c2 && r31c.held,
    "ckw31c a closing nobody asked for (Statistics' Show them in Replies letting the card in hand go) minimises the window holding changes: " + J(r31c));
  P.S.stats = null; P.S.ticks = new Set();
  await press("ed-x", { "data-k": "card" }); P.S.undo = null; P.S.shut.clear(); P.S.err = null; P.paint();

  /* ---- ckw32: a reply typed in the first of two shaped cards' windows ------------------------------------------------------- */
  await S.saveCard(B.dir, B.c1, { replies: { shape: "steps", blocks: [{ label: {}, text: { en: "First of B one." } }, { label: {}, text: { en: "Then B one." } }] } });
  await S.saveCard(B.dir, B.c2, { replies: { shape: "steps", blocks: [{ label: {}, text: { en: "First of B two." } }, { label: {}, text: { en: "Then B two." } }] } });
  const cv2src = fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "catalog-v2.js"), "utf8");
  P.__set("CV2", await import("data:text/javascript;base64," + Buffer.from(cv2src).toString("base64")));
  P.landOn(await opened(B)); P.S.section = "cards"; P.paint();
  await press("pick", { "data-id": B.c1 }); await press("pick", { "data-id": B.c2 });
  get("editorHtml")(P.cardById(B.c1)); get("editorHtml")(P.cardById(B.c2));      /* the second drawn last */
  const rp = node('textarea[data-rp="1"][data-l="en"]');
  Object.assign(rp.attrs, { "data-rp": "1", "data-l": "en" });
  rp.closest = (sel) => (sel === "#edw-card" ? node("#edw-card") : null);
  rp.previousElementSibling = { classList: { contains: (k) => k === "mg-mirror" }, isConnected: true, innerHTML: "" };
  rp.value = "Then B one, kept.";
  for (const capture of [true, false]) h.doc.heard.filter((x) => x.type === "input" && x.capture === capture).forEach((x) => x.fn({ target: rp, data: ".", inputType: "insertText" }));
  await get("flush")(); await sleep(10);
  const bodyOf = (id) => ((readJson(B.file).cards.find((c) => c.id === id) || {}).body || {}).en || "";
  const held32 = bodyOf(B.c1);
  await saveIn("card");
  const r32 = { held: held32, one: bodyOf(B.c1), two: bodyOf(B.c2) };
  check(!/kept/.test(r32.held) && /Then B one, kept\./.test(r32.one) && /Then B two\./.test(r32.two) && !/kept/.test(r32.two),
    "ckw32 a reply typed in the first window of two shaped cards, the second drawn after it, is saved to the first card: " + J(r32));
  for (let i = 0; i < 6 && E().st.wins.length; i++) await press("ed-x", { "data-k": E().st.active.key });
  P.landOn(await opened(A)); P.S.section = "cards"; P.paint();

  /* ---- ckw33: a fourth window with typing in two new ones -------------------------------------------------------------------- */
  P.S.undo = null; P.S.shut.clear(); P.S.err = null;
  await press("pick", { "data-id": A.c1 });
  P.S.section = "intents"; await press("tag-new");
  typeIn("#tw-text-en", { "data-tw": "text", "data-l": "en" }, "asking about the slipway");
  P.S.section = "categories"; await press("tag-new");
  typeIn("#tw-name-en", { "data-tw": "text", "data-l": "en" }, "Slipways");
  P.S.section = "cards";
  await press("tw-open", { "data-id": A.shelf2 });                     /* a saved category, as a chip in the card opens it */
  const at33 = () => E().st.wins.map((r) => r.key + ":" + r.id + (r.min ? ":min" : "")).sort();
  const r33 = { wins: at33(), active: E().st.active && E().st.active.key, sel: P.S.sel };
  P.paint(); await sleep(0);
  const after33 = { wins: at33(), intent: ((E().win.intent || {}).staged || {}).text, category: ((E().win.category || {}).staged || {}).text,
    undo: !!offer() };
  check(J(r33.wins) === J(["card:" + A.c1 + ":min", "category-2:" + A.shelf2, "category:new", "intent:new"]) && r33.active === "category-2"
        && J(after33.wins) === J(r33.wins) && (after33.intent || {}).en === "asking about the slipway" && (after33.category || {}).en === "Slipways"
        && !after33.undo,
    "ckw33 a saved category opened beside a card and two new entries puts the card's window on the button, nothing closed or"
    + " reopened, the typing kept, the window opened in hand: " + J({ r33, after33 }));
  for (let i = 0; i < 6 && E().st.wins.some((r) => r.min); i++) { if (E().st.show) key("1"); else await press("eds-fab"); }
  key("Escape", { repeat: true }); P.S.undo = null; P.S.shut.clear(); P.S.tagWin = null;

  /* ---- ckw34: Mark as a commitment from the margin, in the second window ---------------------------------------------------- */
  await press("pick", { "data-id": A.c2 }); await press("pick", { "data-id": A.c1 });
  const ticks34 = [], commitsWas = P.ACTS.commits;
  P.ACTS.commits = (el) => { ticks34.push(el && el.__sel); };
  const c34 = P.cardById(A.c1), had34 = c34.commits;
  c34.commits = false;
  try { P.ACTS["mg-mark"](); } catch (e) { ticks34.push("threw " + e.message); }
  P.ACTS.commits = commitsWas; c34.commits = had34;
  check(P.S.sel === A.c1 && J(ticks34) === J(['.ce-stamp[data-act="commits"]']),
    "ckw34 Mark as a commitment ticks the box in the card in hand's own window, the second of two: " + J(ticks34));

  /* ---- ckw35: a redraw keeps the focus in its own window ------------------------------------------------------------------- */
  const focus35 = [];
  const mine35 = { id: "intentFind", focus: () => focus35.push("own"), setSelectionRange() {} };
  const first35 = { id: "intentFind", focus: () => focus35.push("first window"), setSelectionRange() {} };
  const win2 = node("#edw-card-2"), qWas = win2.querySelector, cWas = win2.contains, gWas = h.doc.getElementById;
  win2.contains = (x) => x === mine35;
  win2.querySelector = (sel) => (sel === "#intentFind" ? mine35 : qWas.call(win2, sel));
  h.doc.getElementById = (id) => (id === "intentFind" ? first35 : null);
  h.doc.focused = mine35;
  get("edDraw")("card-2", true);
  h.doc.focused = null; win2.querySelector = qWas; win2.contains = cWas; h.doc.getElementById = gWas;
  check(focus35.length > 0 && focus35.every((x) => x === "own"),
    "ckw35 a card window drawn again with the keyboard in it focuses its own field, never the first window's of the same id: " + J(focus35));

  /* ---- ckw36: the remaining window's own way in -------------------------------------------------------------------------------- */
  for (let i = 0; i < 6 && E().st.wins.length; i++) await press("ed-x", { "data-k": E().st.active.key });
  const went36 = [];
  const row36 = (name) => ({ name, isConnected: true, focus: () => went36.push(name), getAttribute: () => null, closest: () => null });
  const rowB = row36("row of B"), rowA = row36("row of A");
  P.__set("edDeskFocus", null);
  h.doc.focused = rowB; await press("pick", { "data-id": A.c2 });     /* B opened from its row first */
  h.doc.focused = rowA; await press("pick", { "data-id": A.c1 });     /* A beside it, from its own row */
  h.doc.focused = null;
  await press("ed-min", { "data-k": "card-2" });                       /* A to the button */
  went36.length = 0;
  await press("ed-x", { "data-k": "card" });                           /* B closes; A, minimised, is the one left in hand */
  check(went36[went36.length - 1] === "row of A",
    "ckw36 closing one of two with the other minimised hands the keyboard to the remaining window's own way in: " + J(went36));
  for (let i = 0; i < 6 && E().st.wins.some((r) => r.min); i++) await press("eds-fab");
  for (let i = 0; i < 6 && E().st.wins.length; i++) await press("ed-x", { "data-k": E().st.active.key });

  /* ---- ckw4: one language and three --------------------------------------------------------------------------------- */
  P.landOn(await opened(One)); P.S.section = "cards"; P.paint();
  await press("pick", { "data-id": One.c1 });
  const one = card();
  P.landOn(await opened(Three)); P.S.section = "cards"; P.paint();
  await press("pick", { "data-id": Three.c1 });
  const three = card();
  check(tabs(one).length === 0 && /data-f="title" data-l="en"/.test(one) && J(tabs(three)) === J(["en", "pl", "zq"]) && !/>Both</.test(three)
        && /data-f="title" data-l="en"/.test(three) && !/data-f="title" data-l="zq"/.test(three),
    "ckw4 one language draws no strip and its own fields; three draw three tabs and no Both: " + J({ one: tabs(one), three: tabs(three) }));

  /* ---- ckw37: the editor's chords from a card's window ------------------------------------------------------------------------ */
  const boxC = { getAttribute: (k) => ({ "data-wk": "card", "data-kind": "card" })[k] || null };
  const fieldC = { getAttribute: (k) => ({ "data-f": "title", "data-l": "en" })[k] || null };
  const inCard = { closest: (sel) => (sel === ".edw[data-kind]" ? boxC : null), getAttribute: () => null };
  const altC = (k) => key(k, { altKey: true, code: k, target: inCard });
  const vis37 = get("visibleCards")().map((c) => c.id), at37 = vis37.indexOf(W().id);
  const dn = altC("ArrowDown"); await sleep(10);
  const to37 = W().id;
  altC("ArrowUp"); await sleep(10);
  check(at37 >= 0 && to37 === vis37[at37 + 1] && W().id === vis37[at37] && P.S.sel === vis37[at37] && dn.defaultPrevented && dn.stopped,
    "ckw37a Alt+Down and Alt+Up inside the card's window step it to the card after and before it in the table's order, as the buttons do,"
    + " taken from the page: " + J({ from: vis37[at37], to: to37 }));
  const langs37 = [];
  node("#edw-card").contains = (el) => el === fieldC;
  focused.length = 0;
  h.doc.focused = fieldC;
  altC("ArrowRight"); langs37.push(W().lang); await sleep(10);
  const crossed = focused.slice();
  h.doc.focused = null;
  altC("ArrowRight"); langs37.push(W().lang);
  altC("ArrowRight"); langs37.push(W().lang);
  altC("ArrowLeft"); langs37.push(W().lang);
  altC("ArrowLeft"); altC("ArrowLeft"); langs37.push(W().lang);
  check(J(langs37) === J(["pl", "zq", "zq", "pl", "en"]),
    "ckw37b Alt+Right and Alt+Left inside the window turn the language tab, stopping at the first and the last of three: " + J(langs37));
  check(crossed.some((x) => x.indexOf('[data-f="title"][data-l="pl"]') >= 0),
    "ckw37c the caret in the title crosses with the tab to the title of the other language: " + J(crossed));

  /* ---- ckw16: never both modal ------------------------------------------------------------------------------------------- */
  check(coverUp.cover === "lang" && !coverUp.modal && both.length === 0,
    "ckw16 S.cover and the host were never modal at once, at every step of this leg, a language cover over the card's window among them: "
    + J({ coverUp, both }));

  /* ---- ckw38 to ckw47: THE LIVE NOTE (the field hints) ---------------------------------------------------------------------- */
  /* The desk's margin in Studio's violet, on the commitment margin the card window already has: after a pause in typing, an unknown field or
     variable name (the nearest known name as the main button) and one language left untouched while the other was edited; the wave under
     the word, or under the other language's tab, the bubble in the slot under the box, F8 and its count, the quiet line once answered.
     Its base is the card as its window opened. A fresh page of its own, so that the legs above leave nothing in the way. */
  const pinMargin = (() => { try { return fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "card-margin.js"), "utf8"); } catch (e) { return ""; } })();
  const LV = await project("Live", [EN, PL]);
  const LV_EN = "Hello {NAME}, berths are given at the quay. {OLD} stays.", LV_PL = "Witaj {NAME}, miejsca przydziela nabrzeże.";
  const TXT = "Hello {NMAE}, berths are given at the quay today. {OLD} stays.", FIXED = "Hello {NAME}, berths are given at the quay today. {OLD} stays.";
  await S.saveCard(LV.dir, LV.c1, { body: { en: LV_EN, pl: LV_PL } });
  const lh = loadPage({ uiLang: "en", api, source }), LP = lh.page, ln = (sel) => lh.node(sel); lh.sandbox.innerWidth = WIDE;
  LP.S.host = { tour: { offered: true }, langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } } };
  LP.S.screen = "projects"; LP.S.tabs = [];
  LP.landOn(await opened(LV));
  LP.S.section = "cards";
  ["intent", "category", "card", "card-2", "card-3"].forEach((k) => { ln("#edw-" + k).offsetHeight = 500; });
  const lget = (n) => { try { return LP.__get(n); } catch (e) { return undefined; } };
  const lcall = (n, ...a) => { const f = lget(n); return typeof f === "function" ? f(...a) : undefined; };
  const lpress = async (act, attrs) => {
    if (typeof LP.ACTS[act] !== "function") return;
    await LP.ACTS[act]({ getAttribute: (k) => ((attrs || {})[k] == null ? null : String((attrs || {})[k])) });
    await sleep(0);
  };
  /* The box as the page sees it: a textarea with a mirror before it and a slot after, each recording what it is given. */
  const lfake = (extra) => Object.assign({ attrs: {}, innerHTML: "", value: "", selectionStart: 0, selectionEnd: 0, sels: [], focused: 0, isConnected: true,
    classList: { contains: () => false, toggle() {}, add() {}, remove() {} },
    setAttribute(k, v) { this.attrs[k] = String(v); }, removeAttribute(k) { delete this.attrs[k]; }, getAttribute(k) { return this.attrs[k] == null ? null : this.attrs[k]; },
    focus() { this.focused++; }, setSelectionRange(a, b) { this.selectionStart = a; this.selectionEnd = b; this.sels.push([a, b]); } }, extra);
  const lmirror = lfake({ classList: { contains: (k) => k === "mg-mirror" } }), lslot = lfake(), lta = lfake({ value: LV_EN, previousElementSibling: lmirror });
  const lta2 = lfake({ value: LV_PL });
  Object.assign(lta.attrs, { "data-f": "body", "data-l": "en" });
  const lsel = 'textarea[data-f="body"][data-l="en"]', lsel2 = 'textarea[data-f="body"][data-l="pl"]';
  ln("#edw-card").querySelector = (sel) => (sel === lsel || sel === ".mg-field>" + lsel ? lta : sel === lsel2 ? lta2 : sel === '.mg-slot[data-mg="en"]' ? lslot : null);
  /* The table binds a number to its word with a no-break space; these legs read plain spaces. */
  const sp = (s) => String(s).split(String.fromCharCode(160)).join(" ");
  const lsaid = () => sp(ln("#said").textContent);
  await lpress("pick", { "data-id": LV.c1 });
  const lc = () => LP.cardById(LV.c1);
  const lwin = () => lget("edsHere")().win.card;
  const ltype = (v) => {
    lta.value = v;
    lh.doc.heard.filter((x) => x.type === "input").forEach((x) => x.fn({ target: lta, data: null, inputType: "insertText" }));
  };
  const lkeys = (fl) => (Array.isArray(fl) ? fl.map((f) => f.kind + ":" + (f.kind === "field" ? f.raw + ">" + f.sug : f.l)) : ["absent"]);
  const lids = (fl) => (Array.isArray(fl) ? fl.map((f) => f.kind + ":" + (f.raw || f.l) + "#" + (f.nth || 0)) : ["absent"]);
  const lflush = async () => { await lget("flush")(); await sleep(10); };
  /* The pause run by hand, then the timer a key left behind let go, so that no later step is overtaken by it. */
  const lpause = async () => { lcall("mlPause", LV.c1); await sleep(80); };
  const defaultPause = lget("mlPauseMs");
  const lset = (n, v) => { try { LP.__set(n, v); } catch (e) { /* absent in this source */ } };
  lset("mlPauseMs", 30);

  /* ckw38: nothing at the key, the note after the pause, and never what the card had when the window opened */
  ltype(TXT);
  /* the card's own finding ({OLD}) has its bubble untouched (data-ck); no live note's stands before the pause */
  const slot38 = sp(lcall("mgSlot", lc(), "en", null) || "");
  const before38 = { finds: lkeys(lcall("mlFinds", lc())), bubble: /id="mgBub"/.test(slot38) && !/data-ck/.test(slot38), said: lsaid() };
  await sleep(120);
  const after38 = { finds: lkeys(lcall("mlFinds", lc())), bubble: /mg-bub/.test(sp(lcall("mgSlot", lc(), "en", null) || "")) };
  check(J(before38.finds) === "[]" && !before38.bubble && !/NAME/.test(before38.said) && after38.bubble
        && J(after38.finds) === J(["field:{NMAE}>{NAME}", "lang:pl"]) && defaultPause === 1000,
    "ckw38a a name the catalog does not fill, typed in the Reply, is said after a pause of one second and not at the key: nothing noticed at once, then the field and the"
    + " untouched Polish, in that order, and the card's own {OLD} left alone: " + J({ before38, after38, defaultPause }));
  const base38 = lwin().mlBase;
  check(!!base38 && base38.en === LV_EN && base38.pl === LV_PL && lkeys(lcall("mlFinds", lc(), true)).every((k) => !/OLD/.test(k)),
    "ckw38b the margin's base is the card as its window opened, every language of it, and a name the card already had is not flagged: " + J({ base38 }));
  ltype(LV_EN);
  const same38 = lkeys(lcall("mlFinds", lc(), true));
  check(J(same38) === "[]",
    "ckw38c text put back to what the window opened with is no finding, the other language included: " + J(same38));

  /* ckw39: the bubble and the wave */
  ltype(TXT);
  await lpause();
  const slot39 = sp(lcall("mgSlot", lc(), "en", null) || "");
  const want39 = '<div class="bub mg-bub" data-side="below" id="mgBub"><span class="bub-tip"></span><p><b>Perhaps <code>{NAME}</code>, the customer&#39;s full name?</b> '
    + '<code>{NMAE}</code> is not a variable this catalog fills, so the customer would see it as typed, braces and all.</p><div class="mg-acts">'
    + '<button class="btn sm solid" data-act="ml-fix">Change it to {NAME}</button><button class="btn sm" data-act="ml-leave">Leave as it is</button>'
    + '<span class="mg-next">1 of 2 · <kbd>F8</kbd>: next</span></div></div>';
  const field39 = sp(lcall("mgField", lc(), "en") || "");
  const lone39 = sp(lcall("mlBubbleOf", { f: lcall("mlFinds", lc(), true)[0], at: 0, all: 1 }, 0) || "");
  check(/data-act="ml-leave">Leave as it is<\/button><\/div><\/div>$/.test(lone39) && lone39.indexOf("F8") < 0,
    "ckw39c a finding that stands alone names no place and no key to a next one: " + lone39.slice(-160));
  check(slot39 === want39,
    "ckw39a the finding is the violet bubble under the box: the name in code, the near name as the main button, Leave as it is, and the F8 count of two: " + slot39);
  check(field39.indexOf('<div class="mg-mirror" aria-hidden="true">Hello <span class="mg-w" data-mg-cur><u>{NMAE}</u></span>, berths are given at the quay today. <span class="mg-w"><u>{OLD}</u></span> stays.\n</div>') > 0
        && field39.indexOf('<textarea class="ta tall" data-f="body" data-l="en" aria-description="Finding: Perhaps {NAME}, the customer&#39;s full name?">') > 0,
    "ckw39b the live wave is under the word in hand and only that word; the card's own {OLD} carries only its Checks finding's wave, never the live note's, and the box is described by the finding: " + field39.slice(0, 460));

  /* ckw40: the one language left untouched takes the wave under its tab */
  const tabs40 = (stale) => lcall("winTabsHtml", lcall("winLangTabs", ["en", "pl"], "en"), "ce-tab", stale) || "";
  const withTab = tabs40("pl"), noTab = tabs40("");
  check(/class="tw-tab mg-stale"[^>]*data-v="pl"><span class="mg-w lit">Polish<\/span><\/button>/.test(withTab)
        && !/mg-w|mg-stale/.test(noTab) && /data-v="en">English<\/button>/.test(withTab),
    "ckw40a the other language's tab carries the wave under its word and no other tab does: " + withTab);
  LP.S.mgDone = null;
  const w40 = lwin(), ml40 = lcall("mlOf", w40) || {};
  ml40.at = (lcall("mlFinds", lc()) || []).find((f) => f.kind === "lang");
  const slot40 = sp(lcall("mgSlot", lc(), "en", null) || "");
  check(slot40.indexOf("<p><b>Polish still has the previous text</b> In that language, the reply still goes out as it was before this edit.</p>") > 0
        && slot40.indexOf('<button class="btn sm solid" data-act="ml-open">Open Polish</button><button class="btn sm" data-act="ml-leave">Leave as it is</button>') > 0
        && slot40.indexOf("2 of 2 · <kbd>F8</kbd>: next") > 0 && lcall("mlStale", lc()) === "pl",
    "ckw40b the language finding's bubble: the tab named, what happens if it is left, Open the tab as the main button, and the F8 count: " + slot40);

  /* ckw41: F8 walks them, each said with its count */
  ml40.at = (lcall("mlFinds", lc()) || []).find((f) => f.kind === "field");
  Object.assign(LP.S, { screen: "project", cover: null, tour: null, wiz: null, places: null });
  const lkey = (k) => {
    const ev = { key: k, code: k, repeat: false, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, isComposing: false, target: lh.doc.body,
      defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, stopImmediatePropagation() {}, stopPropagation() {} };
    for (const capture of [true, false]) for (const x of lh.doc.heard) if (x.type === "keydown" && x.capture === capture) x.fn(ev);
    return ev;
  };
  const atOf = () => (ml40.at ? ml40.at.kind + ":" + (ml40.at.l || ml40.at.raw) : null);
  lkey("F8");
  const f8a = { at: atOf(), said: lsaid(), sel: LP.S.sel };
  lkey("F8");
  const f8b = { at: atOf(), said: lsaid() };
  check(f8a.at === "lang:pl" && f8a.said === "Finding 2 of 2: Polish still has the previous text" && f8a.sel === LV.c1
        && f8b.at === "field:{NMAE}" && f8b.said === "Finding 1 of 2: Perhaps {NAME}, the customer's full name?",
    "ckw41 F8 walks the findings of the card in the window, across the field and the language and round again, each said with its count: " + J({ f8a, f8b }));

  /* ckw42: one press fixes it, the caret where it was, and the answer is a quiet line */
  lta.value = TXT; lta.selectionStart = 40; lta.selectionEnd = 40; lta.sels.length = 0;
  await lpress("ml-fix");
  const slot42 = sp(lcall("mgSlot", lc(), "en", null) || "");
  await lflush();
  const held42 = ((readJson(LV.file).cards.find((c) => c.id === LV.c1) || {}).body || {}).en;
  await lpress("ce-save"); await lflush();
  const saved42 = (readJson(LV.file).cards.find((c) => c.id === LV.c1) || {}).body || {};
  check(held42 !== FIXED && lta.value === FIXED && lc().body.en === FIXED && saved42.en === FIXED && J(lta.sels[lta.sels.length - 1]) === J([40, 40]) && lta.focused > 0,
    "ckw42a Change it to {NAME} writes the near name over the word, the card keeps and saves it, and the caret stays where it was: "
    + J({ value: lta.value, sels: lta.sels, held: held42, saved: saved42.en }));
  check(slot42 === '<p class="mg-said" id="mgBub"><span>Changed to {NAME}. Still to answer: 1. <kbd>F8</kbd>: next</span></p>' && lsaid() === "Changed to {NAME}. Still to answer: 1.",
    "ckw42b the bubble folds into the quiet line with what is left to answer, and the line is said: " + J({ slot42, said: lsaid() }));

  /* ckw43: Open takes the other language's tab; Leave as it is silences that finding and no other */
  const w43 = lwin(), ml43 = lcall("mlOf", w43) || {};
  ml43.at = (lcall("mlFinds", lc(), true) || []).find((f) => f.kind === "lang") || null;
  const had43 = lids(lcall("mlFinds", lc(), true));
  await lpress("ml-open");
  const open43 = { lang: lwin().lang, at: ml43.at, polish: lta2.focused };
  check(J(had43) === J(["lang:pl#0"]) && open43.lang === "pl" && open43.at === null && open43.polish > 0,
    "ckw43a Open Polish turns the window to the Polish tab, ends that finding and puts the keyboard in the Polish box: " + J({ had43, open43 }));
  await lpress("ce-tab", { "data-v": "en" });
  ml43.at = (lcall("mlFinds", lc(), true) || []).find((f) => f.kind === "lang") || null;
  await lpress("ml-leave");
  const left43 = lids(lcall("mlFinds", lc(), true)), said43 = lsaid(), slot43 = sp(lcall("mgSlot", lc(), "en", null) || "");
  check(J(left43) === "[]" && said43 === "Every finding is answered." && slot43 === '<p class="mg-said" id="mgBub"><span>Every finding is answered.</span></p>',
    "ckw43b Leave as it is silences that finding, and with none left the line says every finding is answered: " + J({ left43, said43, slot43 }));
  ltype(FIXED + " {NMAE}");
  await lpause();
  const one43 = lids(lcall("mlFinds", lc()));
  ml43.at = (lcall("mlFinds", lc()) || []).find((f) => f.kind === "field") || null;
  await lpress("ml-leave");
  const mute43 = lids(lcall("mlFinds", lc(), true));
  ltype(FIXED + " {NMAE} {NMAE}");
  const again43 = lids(lcall("mlFinds", lc(), true));
  check(J(one43) === J(["field:{NMAE}#1"]) && J(mute43) === "[]" && J(again43) === J(["field:{NMAE}#1", "field:{NMAE}#2"]),
    "ckw43c a name left as it is stays silent while it stands as often as it did, and speaks again when it is typed once more: " + J({ one43, mute43, again43 }));

  /* ckw44: a screen reader hears each note */
  ltype(FIXED + " {PXQ}.");
  await lpause();
  const slot44 = sp(lcall("mgSlot", lc(), "en", null) || "");
  check(lsaid() === "{PXQ} reaches the customer exactly as typed. This catalog fills no variable by that name." && lta.attrs["aria-description"] === "Finding: {PXQ} reaches the customer exactly as typed"
        && slot44.indexOf('data-act="ml-fix"') < 0 && slot44.indexOf('data-act="ml-leave"') > 0,
    "ckw44 a name with no near one is said as it comes, by the page's live line, and describes the box; its bubble offers only Leave as it is: "
    + J({ said: lsaid(), desc: lta.attrs["aria-description"], slot44 }));

  /* ckw45: the copy is the pin's (skipped, not failed, where the tree has no pin to read) */
  if (!pinMargin) skip("ckw45 the page's copy of the desk's margin logic is held to the pinned module, which this tree does not hold");
  else {
    const cut = (src, marker) => {
      const i = src.indexOf(marker);
      if (i < 0) return "";
      if (marker.startsWith("const")) return src.slice(i, src.indexOf("\n", i));
      let d = 0, started = false;
      for (let k = src.indexOf("{", i); k < src.length; k++) {
        if (src[k] === "{") { d++; started = true; } else if (src[k] === "}") { d--; if (started && !d) return src.slice(i, k + 1); }
      }
      return "";
    };
    const decls = ["const MARGIN_BARE=", "const MARGIN_ARGS=", "const MARGIN_KEPT=", "const MARGIN_NAME=", "const MARGIN_TOKEN=", "function marginKnown(", "function marginTokens(", "function marginDist(",
      "function marginNear(", "function marginNorm(", "function marginCount(", "function marginFindings(", "function marginReplace("].map((m) => cut(pinMargin, m));
    const pinned = new Function(decls.join("\n") + "\nreturn { MARGIN_BARE, MARGIN_ARGS, MARGIN_KEPT, marginKnown, marginTokens, marginNear, marginFindings, marginReplace };")();
    const vars = { list: [{ name: "BOAT" }, { name: "QUAY_NO" }] };
    const known = pinned.marginKnown(vars), mine = lget("mlKnown");
    const texts = ["{NMAE} and {NAME} {PAX} {PAX:a}", "{pax}", "{GENDER:a|b|c} {GENDER} {GREET:x} {DAYPART:a|b}", "{BOAT} {BOT} {QUAY_NO:1}", "{X} {Z} {ZZ} {NAMEE} {NAME_VOCATIVEE}",
      "{ no } {a b c} {{NAME}}", "plain", "", "{PAXX}\n{PAXX} {INTNET}"];
    const bases = [null, "", "{NMAE}", "{NAME} {OLD}", "{PAXX}"];
    let same = typeof mine === "function" && J(lget("ML_BARE")) === J(pinned.MARGIN_BARE) && J(lget("ML_ARGS")) === J(pinned.MARGIN_ARGS)
      && J(lget("ML_KEPT")) === J(pinned.MARGIN_KEPT), n = 0, bad = "";
    const kn = same ? mine(vars) : null;
    for (const t of texts) {
      /* The pin reads {{NAME}} as the name inside the braces; the page does not, as src/placeholders.mjs does not (ckw58a). */
      const a = pinned.marginTokens(t, known).filter((v) => !(t[v.at - 1] === "{" && t[v.end] === "}")), b = same ? lget("mlTokens")(t, kn) : null;
      if (J(a) !== J(b)) { same = false; bad = "tokens " + t; }
      for (const base of bases) for (const sil of [undefined, { fields: { "{NMAE}": 1 }, langs: { pl: "x" } }]) {
        const o = { text: t, base, known, silenced: sil, others: [{ l: "pl", text: "tekst", base: "tekst" }, { l: "tx", text: "t2", base: "t1" }, { l: "de", text: "", base: "" }] };
        /* A box that held no words has no earlier text for another language to be behind: the page says nothing there. */
        const x = pinned.marginFindings(Object.assign({}, o, { base: base || null })), y = same ? lget("mlFindings")(Object.assign({}, o, { known: kn })) : null;
        n++;
        if (J(x) !== J(y)) { same = false; bad = "findings " + t + " | " + base; }
      }
    }
    const near = same && ["PXA", "pxa", "PAXX", "NAMEE", "GENDR", "GENDER", "ZZ", "X", "GREE", "AGNT", "INTNET", "BOT", "quay_no"].every((w) =>
      pinned.marginNear(w, known) === lget("mlNear")(w, kn) && pinned.marginNear(w + ":1", known) === lget("mlNear")(w + ":1", kn));
    const rep = same && pinned.marginReplace("a {NMAE} b", { at: 2, end: 7 }, "{NAME}") === lget("mlReplace")("a {NMAE} b", { at: 2, end: 7 }, "{NAME}");
    check(same && near && rep && n === 90 && /const MARGIN_PAUSE_MS=1000;/.test(pinMargin),
      "ckw45 the page's copy of the desk's margin logic answers as the pin's own functions, sliced out of its text, do: the lists, the tokens, the near name and the findings,"
      + " " + n + " cases: " + J({ same, near, rep, bad }));
  }

  /* ckw46: the commitments and the live findings share one walk and one count */
  LP.S.open.likely = Object.assign({}, LP.S.open.likely, { [LV.c1]: { lang: "en", phrase: "berths are given", kind: "later", rule: "later" } });
  LP.S.open.lint = Object.assign({}, LP.S.open.lint, { rows: [{ severity: "suggestion", kind: "commitment", card: LV.c1, rule: "later" }] });
  const ml46 = lcall("mlOf", lwin()) || {};
  ml46.at = null; LP.S.mgDone = null;
  const slotC = sp(lcall("mgSlot", lc(), "en", null) || "");
  const live46 = (lcall("mlFinds", lc()) || []).length;
  check(live46 > 0 && slotC.indexOf((live46 + 1) + " of " + (live46 + 1) + " · <kbd>F8</kbd>: next") > 0 && slotC.indexOf('id="mgBub"') > 0 && slotC.indexOf("Mark as a commitment") > 0,
    "ckw46 a commitment's bubble counts with the live findings of its card in one walk: " + J({ live46, slotC: slotC.slice(-140) }));
  LP.S.open.likely = {}; LP.S.open.lint = Object.assign({}, LP.S.open.lint, { rows: [] });

  /* ckw42z: the press on a {Z} outside Polish deletes it, keeping the one space between the words beside it */
  ltype("Hello,{Z} {NAME}, berths are given at the quay today. {OLD} stays.");
  await lpause();
  const ml42 = lcall("mlOf", lwin()) || {};
  ml42.at = (lcall("mlFinds", lc(), true) || []).find((f) => f.raw === "{Z}") || null;
  lta.selectionStart = 0; lta.selectionEnd = 0;
  await lpress("ml-fix");
  const z42 = lta.value;
  ltype(FIXED);
  await lflush();
  check(z42 === "Hello, {NAME}, berths are given at the quay today. {OLD} stays.",
    "ckw42z Delete on a {Z} outside Polish takes it out and joins nothing that had space between: " + J(z42));

  /* ckw47: one language says no language finding, and a name the card had at its opening is no finding either */
  const o1 = await project("Solo live", [EN]);
  await S.saveCard(o1.dir, o1.c1, { body: { en: "Berths {NAME} {GONE}." } });
  const oh = loadPage({ uiLang: "en", api, source }), OP = oh.page; oh.sandbox.innerWidth = WIDE;
  OP.S.host = LP.S.host; OP.S.screen = "projects"; OP.S.tabs = [];
  OP.landOn(await opened(o1)); OP.S.section = "cards";
  ["intent", "category", "card", "card-2", "card-3"].forEach((k) => { oh.node("#edw-" + k).offsetHeight = 500; });
  await OP.ACTS.pick({ getAttribute: (k) => (k === "data-id" ? o1.c1 : null) }); await sleep(0);
  const oc = OP.cardById(o1.c1);
  oc.body = Object.assign({}, oc.body, { en: "Berths {NAME} {GONE} {GONER}." });
  const one47 = lids(((p, n) => { try { return p.__get(n)(oc, true); } catch (e) { return undefined; } })(OP, "mlFinds"));
  const w47 = (OP.__get("edsHere")().win.card || {}).mlBase;
  check(J(one47) === J(["field:{GONER}#1"]) && !!w47 && w47.en === "Berths {NAME} {GONE}.",
    "ckw47 at one language there is no language finding, and a name the card had when it opened ({GONE}) is not flagged where the one typed after ({GONER}) is: " + J({ one47, w47 }));
  /* ckw47r: a former spelling of a scenario token is said as one, with what to write in its place as the fix */
  oc.body = Object.assign({}, oc.body, { en: "Berths {NAME} {GONE} {INTENT} {TOPIC} {Z}." });
  const f47r = (((p, n) => { try { return p.__get(n)(oc, true); } catch (e) { return undefined; } })(OP, "mlFinds") || []).filter((f) => f.kind === "field");
  const head47r = f47r.map((f) => OP.__get("mlHead")(f));
  check(J(lkeys(f47r)) === J(["field:{INTENT}>{SCENARIO_INSTRUMENTAL}", "field:{TOPIC}>{SCENARIO_NOMINATIVE}", "field:{Z}>"])
        && J(head47r) === J(["{INTENT} is no longer a variable. Write {SCENARIO_INSTRUMENTAL} in its place.",
          "{TOPIC} is no longer a variable. Write {SCENARIO_NOMINATIVE} in its place.", "{Z} is no longer a variable. Outside Polish nothing takes its place, so delete it."]),
    "ckw47r {INTENT}, {TOPIC} and {Z} typed in an English Reply are each said as former spellings, the new spelling offered as the fix and"
    + " {Z} to be deleted: " + J({ f: lkeys(f47r), head47r }));
  /* ckw47z: outside Polish the fix of "{Z} {INTENT}" leaves what the engine's converter leaves; an inline form keeps its words */
  let s47 = "Hello, {Z} {INTENT}.", ok47 = false, cuts47 = [];
  try {
    const rep47 = OP.__get("mlReplace"), ret47 = OP.__get("mlRetired"), cut47 = OP.__get("mlZCut");
    const del47 = (s) => { const at = s.indexOf("{Z}"), c = cut47(s, at, at + 3); return rep47(s, { at: c.at, end: c.end }, c.to); };
    s47 = del47(s47);
    const at47 = s47.indexOf("{INTENT}");
    s47 = rep47(s47, { at: at47, end: at47 + 8 }, ret47("{INTENT}", "en"));
    cuts47 = ["Hello,{Z} {INTENT}", "Re {Z}.", "Keep {Z}", "Keep {Z}\nnext", "next {Z}{INTENT}", "a{Z}b", "Ask {Z}  now", "{Z} Start", "x{Z}."].map(del47);
    ok47 = ret47("{Z}", "pl") === "z" && ret47("{Z}", "en") === "" && ret47("{INTENT:a|b}", "en") === "{SCENARIO_INSTRUMENTAL:a|b}"
      && ret47("{TOPIC:x}", "pl") === "{SCENARIO_NOMINATIVE:x}" && ret47("{intent}", "en") === null
      && J(cuts47) === J(["Hello, {INTENT}", "Re.", "Keep", "Keep\nnext", "next {INTENT}", "a b", "Ask  now", "Start", "x."]);
  } catch (e) { s47 = String(e && e.message); }
  check(s47 === "Hello, {SCENARIO_INSTRUMENTAL}." && ok47,
    "ckw47z outside Polish {Z} is deleted with one space beside it, never joining what had space between, in Polish it is z, and an inline"
    + " form keeps its words: " + J({ s47, cuts47 }));
  lset("mlPauseMs", defaultPause);

  /* ckw48: the words reach a Polish page, the desk's own */
  const plh = loadPage({ uiLang: "pl", api, source }), PLP = plh.page;
  PLP.S.host = LP.S.host;
  const fld48 = { f: { kind: "field", raw: "{NMAE}", sug: "{NAME}", bl: "en", i: null, nth: 1, at: 6, end: 11 }, at: 0, all: 2 };
  const tab48 = { f: { kind: "lang", l: "pl", bl: "en", i: null }, at: 1, all: 2 };
  const bub48 = (x) => { try { return PLP.__get("mlBubbleHtml")(x, 0); } catch (e) { return ""; } };
  const pl48 = [bub48(fld48), bub48(tab48)].map(sp);
  check(pl48[0].indexOf("<b>Może <code>{NAME}</code>, czyli imię i nazwisko klienta?</b> Zmiennej <code>{NMAE}</code> katalog nie wypełnia, więc klient zobaczyłby ją dosłownie, razem z nawiasami.</p>") > 0
        && pl48[0].indexOf('data-act="ml-fix">Zamień na {NAME}</button><button class="btn sm" data-act="ml-leave">Zostaw bez zmian</button>') > 0
        && pl48[0].indexOf("1 z 2 · <kbd>F8</kbd>: następna") > 0
        && pl48[1].indexOf("<b>W karcie Polski jest jeszcze poprzedni tekst</b> W tym języku odpowiedź nadal wychodzi w postaci sprzed tej zmiany.") > 0
        && pl48[1].indexOf('data-act="ml-open">Otwórz Polski</button>') > 0,
    "ckw48 on a Polish page the bubbles say the desk's own Polish, the main button first: " + J(pl48));
  const ret48 = sp(bub48({ f: { kind: "field", raw: "{Z}", sug: "z", retired: true, bl: "pl", i: null, nth: 1, at: 0, end: 3 }, at: 0, all: 1 }));
  check(ret48.indexOf("<b><code>{Z}</code> nie jest już zmienną. W jej miejsce należy wpisać <code>z</code>.</b> </p>") > 0
        && ret48.indexOf('data-act="ml-fix">Zamień na z</button>') > 0 && ret48.indexOf("ml-leave") < 0,
    "ckw48r on a Polish page a former spelling is said in the designer's Polish, the fix its new spelling, and it is not offered to be left: " + ret48);
  const del48 = sp(bub48({ f: { kind: "field", raw: "{Z}", sug: "", retired: true, cut: 4, bl: "en", i: null, nth: 1, at: 0, end: 3 }, at: 0, all: 2 }));
  let fold48 = "";
  try { fold48 = sp(PLP.__get("T")("Deleted. Still to answer: {N}. F8: next", { N: 1 })); } catch (e) { fold48 = String(e && e.message); }
  check(del48.indexOf("<b><code>{Z}</code> nie jest już zmienną. Poza polskim nic jej nie zastępuje, więc należy ją usunąć.</b> </p>") > 0
        && del48.indexOf('data-act="ml-fix">Usuń</button>') > 0 && fold48 === "Usunięto. Do rozstrzygnięcia: 1. F8: następna",
    "ckw48d on a Polish page a {Z} outside Polish is said in the designer's Polish, its fix deletes it, and the line after says so: " + J({ del48, fold48 }));

  /* ckw49: a shaped card's reply is a box of its own: its names are read, the card's own are not, and no language finding is made of it */
  await S.saveCard(LV.dir, LV.c2, { replies: { shape: "steps", blocks: [{ label: {}, text: { en: "First {NAME}." } }, { label: {}, text: { en: "Then {OLD}." } }] } });
  const cv2src49 = fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "catalog-v2.js"), "utf8");
  lset("CV2", await import("data:text/javascript;base64," + Buffer.from(cv2src49).toString("base64")));
  LP.landOn(await opened(LV)); LP.S.section = "cards"; LP.paint();
  await lpress("pick", { "data-id": LV.c2 });
  const c49 = LP.cardById(LV.c2);
  lcall("editorHtml", c49);
  const rp49 = LP.S.rp;
  if (rp49) rp49.blocks[1].text = Object.assign({}, rp49.blocks[1].text, { en: "Then {OLD} and {NMAE}." });
  const f49 = lids(lcall("mlFinds", c49, true));
  const field49 = lcall("mgField", c49, "en", 1) || "";
  check(J(f49) === J(["field:{NMAE}#1"]) && f49.length === 1 && field49.indexOf("data-rp=\"1\"") > 0,
    "ckw49 in a shaped card's second reply a name typed is found and the card's own is not, and a shaped card has no language finding: " + J({ f49 }));

  /* ---- ckw50 to ckw56: TWO CARD WINDOWS AND THE LIVE NOTE ---------------------------------------------------------------------- */
  /* Every part of the note is read and written in the window of the card it is for. Each window here answers its own queries with
     elements that record what is done to them, and the document answers the same queries with a decoy (the first window's, or a page's
     own: whatever the document finds first), so a part read from the document instead of the window is seen to be the decoy. */
  const TW = await project("Twin", [EN]);
  await S.saveCard(TW.dir, TW.c1, { body: { en: "Hello {NAME} one." } });
  await S.saveCard(TW.dir, TW.c2, { body: { en: "Hello {NAME} two." } });
  await S.saveCard(TW.dir, TW.c3, { body: { en: "Hello {NAME} three." } });
  const th = loadPage({ uiLang: "en", api, source }), TP = th.page, tn = (sel) => th.node(sel); th.sandbox.innerWidth = WIDE;
  TP.S.host = LP.S.host; TP.S.screen = "projects"; TP.S.tabs = [];
  TP.landOn(await opened(TW));
  TP.S.section = "cards";
  ["intent", "category", "card", "card-2", "card-3"].forEach((k) => { tn("#edw-" + k).offsetHeight = 500; });
  Object.assign(TP.S, { screen: "project", cover: null, tour: null, wiz: null, places: null });
  const tget = (n) => { try { return TP.__get(n); } catch (e) { return undefined; } };
  const tcall = (n, ...a) => { const f = tget(n); return typeof f === "function" ? f(...a) : undefined; };
  const tpress = async (act, attrs) => {
    if (typeof TP.ACTS[act] !== "function") return;
    await TP.ACTS[act]({ getAttribute: (k) => ((attrs || {})[k] == null ? null : String((attrs || {})[k])) });
    await sleep(0);
  };
  try { TP.__set("mlPauseMs", 30); } catch (e) { /* absent in this source */ }
  const tsaid = () => sp(tn("#said").textContent);
  const twins = () => (tget("edsHere") ? tget("edsHere")().win : {});
  /* An element that records the animations and the classes it is given, and the box a layout would give it. */
  const trec = (extra) => {
    const el = lfake(Object.assign({ anim: [], lit: 0, offsetHeight: 40, offsetWidth: 300, style: {},
      animate(...a) { el.anim.push(a); return { finished: Promise.resolve() }; },
      getBoundingClientRect: () => ({ left: 10, top: 0, width: 40, height: 20 }) }, extra));
    return el;
  };
  /* One window: its box with a mirror before it and a slot after, its bubble (a bubble while its slot says one, else a quiet line), and one
     waved word. `quiet` tells the document's decoy bubble which of the two it is. */
  const tfake = (k, body) => {
    const root = tn("#edw-" + k), tip = { style: {} };
    const mirror = lfake({ classList: { contains: (c) => c === "mg-mirror" } }), slot = lfake();
    const ta = lfake({ value: body, previousElementSibling: mirror,
      closest: (sel) => (sel === "#edw-" + k ? root : sel === ".edw[data-kind]" ? { getAttribute: () => k } : null) });
    Object.assign(ta.attrs, { "data-f": "body", "data-l": "en" });
    const word = trec({ textContent: "{NMAE}" });
    word.classList = { contains: () => false, toggle() {}, remove() {}, add(c) { if (c === "lit") word.lit++; } };
    const bub = trec({ querySelector: (s) => (s === ".bub-tip" ? tip : null) });
    bub.classList = { contains: (c) => c === "mg-bub" && /mg-bub/.test(slot.innerHTML), add() {}, remove() {}, toggle() {} };
    const commit = trec(), tick = trec();
    const q = { [".mg-field>" + lsel]: ta, [lsel]: ta, '.mg-slot[data-mg="en"]': slot, "#mgBub": bub, ".mg-mirror .mg-w[data-mg-cur]": word,
      '.ce-stamp[data-act="commits"]': commit, ".ce-stamp svg": tick };
    root.querySelector = (sel) => q[sel] || null;
    root.querySelectorAll = (sel) => (sel === ".mg-mirror .mg-w" ? [word] : []);
    return { root, ta, slot, bub, tip, word, mirror, commit };
  };
  const tw = { "card": tfake("card", "Hello {NAME} one."), "card-2": tfake("card-2", "Hello {NAME} two."), "card-3": tfake("card-3", "Hello {NAME} three.") };
  /* What the document finds first: a bubble and a word of some other window, and a box of no window's. */
  const decoy = { tip: { style: {} }, quiet: false, ta: trec({ value: "a box of no window's" }), word: trec({ textContent: "{NMAE}" }) };
  decoy.bub = trec({ querySelector: (s) => (s === ".bub-tip" ? decoy.tip : null) });
  decoy.bub.classList = { contains: (c) => c === "mg-bub" && !decoy.quiet, add() {}, remove() {}, toggle() {} };
  const dq = th.doc.querySelector;
  th.doc.querySelector = (sel) => (sel === "#mgBub" ? decoy.bub : sel === ".mg-mirror .mg-w[data-mg-cur]" ? decoy.word
    : sel === ".mg-field>" + lsel || sel === lsel ? decoy.ta : dq(sel));
  th.doc.querySelectorAll = (sel) => (sel === ".mg-mirror .mg-w" ? [decoy.word] : []);
  const tIn = (k) => {
    const t = { closest: (sel) => (sel === "#edw-" + k ? tw[k].root : sel === ".edw[data-kind]" ? { getAttribute: () => k } : null) };
    th.doc.heard.filter((x) => x.type === "pointerdown" && x.capture).forEach((x) => x.fn({ type: "pointerdown", target: t }));
  };
  const tType = (k, v) => {
    tw[k].ta.value = v;
    for (const capture of [true, false]) th.doc.heard.filter((x) => x.type === "input" && x.capture === capture).forEach((x) => x.fn({ target: tw[k].ta, data: null, inputType: "insertText" }));
  };
  const tKey = (k) => {
    const ev = { key: k, code: k, repeat: false, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, isComposing: false, target: th.doc.body,
      defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, stopImmediatePropagation() {}, stopPropagation() {} };
    for (const capture of [true, false]) for (const x of th.doc.heard) if (x.type === "keydown" && x.capture === capture) x.fn(ev);
  };
  const tml = (id) => { const w = (tget("edsHere") ? tget("edsHere")().win : {}); const k = Object.keys(w).find((x) => w[x].id === id); return k ? tcall("mlOf", w[k]) : null; };
  const tcard = (id) => TP.cardById(id);
  const tAt = (id) => { const m = tml(id); return m && m.at ? m.at.raw : null; };
  const tFresh = (k) => { tw[k].bub.anim.length = 0; tw[k].tip.style = {}; tw[k].word.anim.length = 0; tw[k].word.lit = 0; };
  const tQuiet = () => { decoy.bub.anim.length = 0; decoy.tip.style = {}; decoy.word.anim.length = 0; decoy.word.lit = 0; };
  await tpress("pick", { "data-id": TW.c1 }); await tpress("pick", { "data-id": TW.c2 }); await tpress("pick", { "data-id": TW.c3 });
  const twKeys = Object.keys(twins()).filter((x) => /^card/.test(x) && twins()[x].id).map((x) => x + ":" + (twins()[x].id === TW.c1 ? "c1" : twins()[x].id === TW.c2 ? "c2" : "c3"));

  /* ckw50: the card's own window is the one moved, and the card is not in front */
  tIn("card-2");
  tType("card-2", "Hello {NMAE} two.");
  tIn("card-3");
  const front50 = (tget("edsHere")() || { st: {} }).st.active ? tget("edsHere")().st.active.key : "";
  decoy.quiet = false; tQuiet(); tFresh("card-2"); tFresh("card");
  tw["card-2"].slot.innerHTML = "";
  tcall("mlPause", TW.c2);
  const set50 = { mine: tw["card-2"].tip.style.left, wave: tw["card-2"].word.anim.length, other: tw["card"].bub.anim.length + tw["card"].word.anim.length,
    decoyTip: decoy.tip.style.left, decoyAnim: decoy.bub.anim.length + decoy.word.anim.length };
  check(set50.mine != null && set50.wave > 0 && set50.other === 0 && set50.decoyTip == null && set50.decoyAnim === 0 && front50 === "card-3"
        && /mg-bub/.test(tw["card-2"].slot.innerHTML),
    "ckw50a with three card windows open, the pause on a name typed in the second while the third is in front and in hand draws the wave, puts the bubble in the second's slot and the tip"
    + " in its own window, and moves nothing in the document's first match or in the other window: " + J({ twKeys, front50, set50, slot: tw["card-2"].slot.innerHTML.slice(0, 60) }));
  decoy.quiet = true; tQuiet(); tFresh("card-2");
  const keep50 = tw["card-2"].ta.value;
  tIn("card-2");
  await tpress("ml-fix");
  const fold50 = { value: tw["card-2"].ta.value, saved: tcard(TW.c2).body.en, quiet: tw["card-2"].bub.anim.length, decoy: decoy.bub.anim.length + decoy.word.anim.length,
    sel: TP.S.sel, line: tsaid() };
  check(keep50 === "Hello {NMAE} two." && fold50.value === "Hello {NAME} two." && fold50.saved === "Hello {NAME} two." && fold50.quiet > 0 && fold50.decoy === 0
        && fold50.sel === TW.c2 && fold50.line === "Every finding is answered.",
    "ckw50b Change it to {NAME} pressed in the second of three windows, the document's first match being another's, writes that window's box and card, folds that window's bubble and no other, and says what is left: "
    + J({ keep50, fold50 }));
  tType("card-2", "Hello {NMAE} two."); tcall("mlPause", TW.c2);
  decoy.quiet = false; tQuiet(); tFresh("card-2");
  tcall("mgFold", tcard(TW.c2), false);
  const wipe50 = { mine: tw["card-2"].word.anim.length, decoy: decoy.word.anim.length, said: TP.S.mgDone && sp(TP.S.mgDone.said) };
  check(wipe50.mine > 0 && wipe50.decoy === 0 && wipe50.said === "Noted: not a commitment. Still to answer: 1. F8: next",
    "ckw50c the commitment's answer wipes the words of its own window's mirror, not the document's first, and counts what is left as the walk does, the card's own finding"
    + " included: " + J(wipe50));
  await sleep(5);

  /* ckw50d: the settle after a key, and after a paint, is each window's own */
  decoy.quiet = false; tQuiet(); tFresh("card-2");
  TP.S.mgDone = null; tcall("mlPause", TW.c2);
  tFresh("card-2");
  tType("card-2", "Hello {NMAE} two!");
  TP.S.sel = TW.c1;
  await sleep(20);
  const key50 = { mine: tw["card-2"].tip.style.left, decoy: decoy.tip.style.left };
  tFresh("card-2"); tQuiet();
  TP.S.sel = TW.c1;
  tcall("mgSettleAll");
  const all50 = { mine: tw["card-2"].tip.style.left, decoy: decoy.tip.style.left };
  const drawn50 = Object.keys(tget("mgDrawn") || {});
  check(key50.mine != null && key50.decoy == null && all50.mine != null && all50.decoy == null && drawn50.length > 0 && drawn50.every((k) => k.indexOf(TP.S.open.dir + "|") === 0),
    "ckw50d the settle that follows a key, and the one that follows a paint, move the tip in the window of the card typed in, whichever card is in hand: " + " The drawn mark is kept by catalog and card: " + J({ key50, all50, drawn50 }));
  tType("card-2", "Hello {NAME} two."); await sleep(100);

  /* ckw51: a window restored over the diagram is still its own window */
  TP.S.section = "paths";
  await tpress("ed-min", { "data-k": "card-2" });
  await tpress("eds-fab");
  const back51 = Object.keys(twins()).filter((x) => /^card/.test(x) && twins()[x].id).length;
  tType("card-2", "Hello {NMAE} two."); tcall("mlPause", TW.c2);
  const panel51 = decoy.ta.value;
  tIn("card-2");
  await tpress("ml-fix");
  const fix51 = { panel: decoy.ta.value, window: tw["card-2"].ta.value, saved: tcard(TW.c2).body.en };
  check(back51 === 3 && fix51.panel === panel51 && fix51.window === "Hello {NAME} two." && fix51.saved === "Hello {NAME} two.",
    "ckw51 a card window put back over the diagram takes Change it in its own box, never the first box the document finds: " + J({ back51, fix51 }));
  TP.S.section = "cards";

  /* ckw52: one pause per window, and none for a window that is gone from the screen */
  tType("card", "Hello {NMAE} one."); tType("card-2", "Hello {PXQ} two.");
  await sleep(150);
  const both52 = { c1: tAt(TW.c1), c2: tAt(TW.c2) };
  check(both52.c1 === "{NMAE}" && both52.c2 === "{PXQ}",
    "ckw52a typing in a second window within the first's pause does not cancel the first's check: each window's finding is said after its own pause: " + J(both52));
  tType("card", "Hello {PXB} one.");
  tn("#said").textContent = "";
  await tpress("ed-min", { "data-k": "card" });
  await sleep(150);
  const gone52 = { at: tAt(TW.c1), said: tsaid() };
  check(gone52.at === null && gone52.said === "",
    "ckw52b a window put on the button within its pause is not checked or spoken for: " + J(gone52));
  for (let i = 0; i < 4 && (tget("edsHere")().st.wins.some((r) => r.min)); i++) await tpress("eds-fab");
  tcall("mlPause", TW.c1, "another-catalog");
  const other52 = { at: tAt(TW.c1), said: tsaid() };
  check(other52.at === null && other52.said === "",
    "ckw52c a pause kept for another catalog's window does nothing to this one's, though a card there has the same id: " + J(other52));

  /* ckw53: a finding already said is not said again */
  tType("card", "Hello {NMAE} one.");
  tcall("mlPause", TW.c1);
  const first53 = tsaid();
  tn("#said").textContent = "";
  tcall("mlPause", TW.c1);
  const again53 = tsaid();
  tType("card", "Hello {NMAE} one, today.");
  tcall("mlPause", TW.c1);
  const more53 = tsaid();
  tType("card", "Hello {NMAE} {PXB} one, today.");
  tcall("mlPause", TW.c1);
  const second53 = tsaid();
  check(/^Perhaps \{NAME\}/.test(first53) && again53 === "" && more53 === "" && /^\{PXB\} reaches the customer exactly as typed/.test(second53) && tAt(TW.c1) === "{PXB}",
    "ckw53 a pause with the same finding says nothing again, and a new one typed beside it is said and the bubble goes to it: " + J({ first53, again53, more53, second53 }));
  tn("#said").textContent = "";

  /* ckw54: F8 is one walk of the same length from every card, and an answer does not skip what is left in its card */
  tType("card", "Hello {NMAE} {PXB} one."); tType("card-2", "Hello {PXC} two."); tType("card-3", "Hello {PXD} three.");
  [TW.c1, TW.c2, TW.c3].forEach((id) => tcall("mlPause", id));
  TP.S.open.lint = Object.assign({}, TP.S.open.lint, { rows: [{ severity: "suggestion", kind: "commitment", card: TW.c1, rule: "later", lang: "en" },
    { severity: "suggestion", kind: "commitment", card: TW.c2, rule: "later", lang: "en" }] });
  const walk54 = (tcall("mgWalk") || []).map((x) => (x.f ? x.card.slice(-2) + ":" + x.f.raw : x.card.slice(-2) + ":row"));
  const ids54 = [TW.c1, TW.c2, TW.c3].map((x) => x.slice(-2));
  const want54 = [ids54[0] + ":{NMAE}", ids54[0] + ":{PXB}", ids54[0] + ":row", ids54[1] + ":{PXC}", ids54[1] + ":row", ids54[2] + ":{PXD}"];
  tIn("card");
  const front54 = tget("edsHere")().st.active ? tget("edsHere")().st.active.key : "";
  tcall("mlOf", twins().card).at = (tcall("mlFinds", tcard(TW.c1), true) || [])[0] || null;
  await tpress("ml-fix");
  const hand54 = TP.S.sel;
  TP.S.open.lint = Object.assign({}, TP.S.open.lint, { rows: [{ severity: "suggestion", kind: "commitment", card: TW.c1, rule: "later", lang: "en" },
    { severity: "suggestion", kind: "commitment", card: TW.c2, rule: "later", lang: "en" }] });
  const seen54 = [];
  for (let n = 0; n < 6; n++) { tn("#said").textContent = ""; tKey("F8"); seen54.push({ sel: TP.S.sel === TW.c1 ? "c1" : TP.S.sel === TW.c2 ? "c2" : "c3", said: tsaid() }); }
  check(J(walk54) === J(want54) && hand54 === TW.c1 && J(seen54.map((x) => x.sel + " " + x.said)) === J([
      "c1 Finding 1 of 5: {PXB} reaches the customer exactly as typed", "c1 Finding 2 of 5: “Berths”, English text.",
      "c2 Finding 3 of 5: {PXC} reaches the customer exactly as typed", "c2 Finding 4 of 5: “Tides”, English text.",
      "c3 Finding 5 of 5: {PXD} reaches the customer exactly as typed", "c1 Finding 1 of 5: {PXB} reaches the customer exactly as typed"]),
    "ckw54 F8 walks one list, a card's own findings and then its row, from a window pressed in (S.sel follows the press); Change it to {NAME} on the first leaves the second next, not skipped, and every count is of five: "
    + J({ walk54, front54, hand54, seen54 }));
  const slot54 = sp(tcall("mgSlot", tcard(TW.c1), "en", null) || "");
  check(/1 of 5 · <kbd>F8<\/kbd>: next/.test(slot54) && /^\{PXB\}/.test(String((tcall("mlCurOf", tcard(TW.c1)) || { f: { raw: "" } }).f.raw)),
    "ckw54b the bubble's own count is the walk's: " + slot54.slice(-120));
  tn("#said").textContent = "";

  /* ckw55: a language is named in the interface's language */
  const pagePl = loadPage({ uiLang: "pl", api, source }).page;
  const named = (pg, c) => { try { return pg.__get("langSaid")(c); } catch (e) { return "absent"; } };
  const en55 = ["en", "pl", "de", "tx"].map((c) => named(TP, c)), pl55 = ["en", "pl", "de", "tx"].map((c) => named(pagePl, c));
  const f8pl55 = (() => { try { return pagePl.__get("T")("Finding {AT} of {ALL}: “{TITLE}”, {LANG} text.", { AT: 2, ALL: 5, TITLE: "Berths", LANG: named(pagePl, "en") }); } catch (e) { return "absent"; } })();
  check(J(en55) === J(["English", "Polish", "German", "TX"]) && J(pl55) === J(["angielski", "polski", "niemiecki", "TX"]) && sp(f8pl55) === "Uwaga 2 z 5: „Berths”, język: angielski.",
    "ckw55 a language named in a sentence takes the interface's language, a code with no name its capitals, and the Polish walk line takes it after a colon: " + J({ en55, pl55, f8pl55 }));
  try { TP.__set("mlPauseMs", defaultPause); } catch (e) { /* absent in this source */ }
  const asked55 = (pg, f) => { try { return f(); } catch (e) { return "absent: " + e.message; } };
  const row55 = (pg) => ["en", "pl", "de"].map((c) => asked55(pg, () => [pg.__get("langName")(c), sp(pg.__get("T")("Always {L}", { L: pg.__get("langAlways")(c) }))]));
  const rows55 = { en: row55(TP), pl: row55(pagePl) };
  check(J(rows55.en) === J([["English", "Always English"], ["Polish", "Always Polish"], ["German", "Always German"]])
        && J(rows55.pl) === J([["Angielski", "Zawsze po angielsku"], ["Polski", "Zawsze po polsku"], ["Niemiecki", "Zawsze po niemiecku"]]),
    "ckw55c a tab and a choice name a language by the interface's own name for it, and Polish says Always the way of speaking: " + J(rows55));
  const hist55 = TP.S.hist;
  TP.S.hist = null;
  const part55 = (k) => String(asked55(TP, () => TP.__get("ceSection")(null, tcard(TW.c1), k)));
  const head55 = { layout: part55("layout"), next: part55("next"), hist: part55("hist"), row: asked55(TP, () => TP.__get("ceSaysOf")({ id: TW.c1 }).hist.text) };
  TP.S.hist = hist55;
  check(/<h3>Layout<\/h3>/.test(head55.layout) && !/Layout and language/.test(head55.layout)
        && /<div class="edp-head"><div><h3>Next replies<\/h3><p>After this reply, every desk offers these in this order\. Drag to reorder\.<\/p>/.test(head55.next)
        && /<h3>History<\/h3>/.test(head55.hist) && !/class="k">History|No earlier versions|none yet/.test(head55.hist) && head55.row === "",
    "ckw55d the sections are headed alike, and History says nothing of the archive until it has been read: " + J(head55).slice(0, 900));

  /* ---- ckw56 to ckw59: WHAT THE NOTE KEEPS OF A CARD FOLLOWS WHAT HAPPENS TO THE CARD ------------------------------------------------ */
  /* The base is keyed by the box (a reply by its place), so a reply moved or taken out carries its base with it; a text replaced from outside
     (a restored text, a bulk change and its undo) is the new base, and what was said, answered or silenced against the old text is gone. */
  const lwinOf = (id) => { const w = lget("edsHere")().win; const k = Object.keys(w).find((x) => w[x].id === id); return k ? w[k] : null; };
  const rpKeys = (w) => Object.keys((w && w.mlBase) || {}).filter((k) => /^r\d+-/.test(k)).sort();
  await lpress("pick", { "data-id": LV.c2 });
  LP.S.sel = LV.c2;
  const c56 = LP.cardById(LV.c2);
  lcall("editorHtml", c56);
  const w56 = lwinOf(LV.c2);
  LP.S.rp.blocks[0].text = { en: "First {NAME}." };
  LP.S.rp.blocks[1].text = { en: "Then {OLD} and {NMAE}." };
  await lpress("rp-remove", { "data-i": "0" });
  const removed56 = { order: LP.S.rp.blocks.map((b) => b.text.en), finds: lids(lcall("mlFinds", c56, true)) };
  check(removed56.order.length === 1 && removed56.order[0] === "Then {OLD} and {NMAE}." && J(removed56.finds) === J(["field:{NMAE}#1"]),
    "ckw56a a reply taken out moves the base of the one after it up to its new place: the card's own {OLD} is still its own, and only the name typed is found: " + J(removed56));
  await lpress("rp-add", {});
  LP.S.rp.blocks[1].text = { en: "Last {NAME}." };
  w56.mlBase = Object.assign({}, w56.mlBase, { "r0-en": "Then {OLD}.", "r1-en": "Last {NAME}." });
  await lpress("rp-down", { "data-i": "0" });
  const moved56 = { order: LP.S.rp.blocks.map((b) => b.text.en), finds: lids(lcall("mlFinds", c56, true)), keys: rpKeys(w56).map((k) => k + "=" + w56.mlBase[k]) };
  check(moved56.order[0] === "Last {NAME}." && J(moved56.finds) === J(["field:{NMAE}#1"]),
    "ckw56b a reply moved takes what it was at the opening with it, and only the name typed is found: " + J(moved56));
  ml40.at = null;
  Object.assign(lcall("mlOf", w56), { at: { kind: "field", raw: "{X}", nth: 1, bl: "en", i: 0 }, spoken: { "field|r0-en|{X}|1": true }, told: "x", resume: 0 });
  await lpress("rp-shape", { "data-v": "plain" });
  const shaped56 = { keys: rpKeys(w56), ml: lcall("mlOf", w56) };
  check(shaped56.keys.length === 0 && shaped56.ml.at === null && J(shaped56.ml.spoken) === "{}" && shaped56.ml.told === "" && shaped56.ml.resume === null,
    "ckw56c a card made plain, or given replies, drops what the old replies were at the opening, and what was said and where the bubble was: " + J(shaped56));

  /* ckw57: a restored text and a bulk change are the card as it stands */
  await lpress("pick", { "data-id": LV.c1 });
  LP.S.sel = LV.c1;
  const w57 = lwinOf(LV.c1), c57 = LP.cardById(LV.c1);
  Object.assign(lcall("mlOf", w57), { at: { kind: "lang", l: "pl", bl: "en", i: null }, spoken: { "lang|en|pl": true }, told: "x" });
  const text57 = JSON.parse(JSON.stringify(LP.S.open.draft));
  Object.assign(text57.cards.find((c) => c.id === LV.c1), { title: c57.title, body: { en: "Restored {PXZ}.", pl: LV_PL } });
  known.restoreText = async () => ({ draft: text57, did: { kind: "text", id: LV.c1, edition: "1", rev: 1, left: [{ lang: "pl", n: 2 }] }, n: 1, restored: "1" });
  await lpress("hist-restore", { "data-e": "1" });
  const res57 = { base: (lwinOf(LV.c1).mlBase || {}).en, ml: lcall("mlOf", lwinOf(LV.c1)), now: LP.cardById(LV.c1).body.en, said: (LP.S.undo || {}).said };
  check(/ is in the draft\. Later translations keep only their first alternative\. Alternatives removed: Polish \(2\)\.$/.test(String(res57.said).replace(/\s/g, " ")) && res57.now === "Restored {PXZ}." && res57.base === "Restored {PXZ}." && res57.ml.at === null && J(res57.ml.spoken) === "{}",
    "ckw57a a restored text becomes the base, nothing said before it is kept, and the offer to undo it says which alternatives it removed: " + J(res57));
  Object.assign(lcall("mlOf", lwinOf(LV.c1)), { at: { kind: "lang", l: "pl", bl: "en", i: null }, spoken: { "lang|en|pl": true }, told: "x" });
  const draft57 = JSON.parse(JSON.stringify(LP.S.open.draft));
  draft57.cards.find((c) => c.id === LV.c1).body = { en: "Bulk {PXY}.", pl: LV_PL };
  known.undoBulk = async () => ({ draft: draft57, undone: true });
  LP.S.undo = { dir: LP.S.open.dir, bulk: true, said: "x" };
  await lpress("card-undo");
  const bulk57 = { base: (lwinOf(LV.c1).mlBase || {}).en, ml: lcall("mlOf", lwinOf(LV.c1)), now: LP.cardById(LV.c1).body.en };
  check(bulk57.now === "Bulk {PXY}." && bulk57.base === "Bulk {PXY}." && bulk57.ml.at === null && J(bulk57.ml.spoken) === "{}",
    "ckw57b a bulk change undone, or made, is the base of every open window's card, and nothing said before it is kept: " + J(bulk57));
  delete known.restoreText; delete known.undoBulk;

  /* ---- ckw58 to ckw60: the notes of the reads ---------------------------------------------------------------------------------------------- */
  /* ckw58: a name is a single-brace token, and a box is read as the field reads it */
  const raws58 = ((f, k) => (typeof f === "function" && typeof k === "function" ? f("{{NAME}} {{NMAE}} {NMAE} {NAME} {NAME}} {{PXB}", k()).map((x) => x.raw) : ["absent"]))(tget("mlTokens"), tget("mlKnown"));
  check(J(raws58) === J(["{NMAE}", "{NAME}", "{NAME}", "{PXB}"]),
    "ckw58a a name in a pair of braces is not read as a token, but a name with one stray brace beside it is: " + J(raws58));
  TP.S.sel = TW.c1;
  tcard(TW.c1).body = { en: "Line one.\r\nHello {NMAE} now." };
  tw.card.ta.value = "Line one.\nHello {NMAE} now.";
  tw.card.ta.selectionStart = tw.card.ta.selectionEnd = 26;
  tcall("mlPause", TW.c1);
  tIn("card");
  await tpress("ml-fix");
  check(tw.card.ta.value === "Line one.\nHello {NAME} now." && J(tw.card.ta.sels[tw.card.ta.sels.length - 1]) === J([26, 26]),
    "ckw58b a name after a line break, in a card stored with CR LF, is replaced where the field has it and the caret stays: " + J({ value: tw.card.ta.value, sels: tw.card.ta.sels.slice(-2) }));

  /* ckw59: the marks the mirror is given, by a paint and by a key */
  tcard(TW.c1).body = { en: "Hello {PXE} one." };
  tw.card.ta.value = "Hello {PXE} one.";
  tcall("mlPause", TW.c1);
  tw.card.mirror.innerHTML = "";
  TP.S.sel = TW.c1;
  tcall("mgPaint", tcard(TW.c1));
  const paint59 = tw.card.mirror.innerHTML;
  tw.card.mirror.innerHTML = "";
  tType("card", "Hello {PXE} one!");
  await sleep(20);
  const key59 = tw.card.mirror.innerHTML;
  check(/<span class="mg-w" data-mg-cur><u>\{PXE\}<\/u><\/span>/.test(paint59), "ckw59a a paint of the card draws the wave under the finding it has said: " + J(paint59));
  check(/<span class="mg-w" data-mg-cur><u>\{PXE\}<\/u><\/span>/.test(key59), "ckw59b a key keeps the wave under the finding already said, in the next frame's write of the mirror: " + J(key59));

  /* ckw60: a pause kept for a window that is gone says nothing */
  tn("#said").textContent = "";
  tType("card", "Hello {PXF} one!");
  await tpress("ed-x", { "data-k": "card" });
  await sleep(120);
  const gone60 = { said: tsaid(), at: tAt(TW.c1) };
  check(gone60.said === "" && gone60.at === null,
    "ckw60 a window closed within its pause is not spoken for: " + J(gone60));

  /* ---- ckw61 to ckw68: the cold read's four, and its smaller finds ----------------------------------------------------------------------- */
  const tkey = (id) => Object.keys(twins()).find((k) => /^card/.test(k) && twins()[k].id === id);
  /* ckw61: a step of the walk to a card with no window opens one for it, and never steps another card's window into it */
  if (tkey(TW.c3)) await tpress("ed-x", { "data-k": tkey(TW.c3) });
  if (!tkey(TW.c1)) await tpress("pick", { "data-id": TW.c1 });
  const k61a = tkey(TW.c1), k61b = tkey(TW.c2);
  tType(k61a, "Hello {PXG} one."); tType(k61b, "Hello {PXH} two.");
  [TW.c1, TW.c2].forEach((id) => tcall("mlPause", id));
  TP.S.open.lint = Object.assign({}, TP.S.open.lint, { rows: [TW.c1, TW.c2, TW.c3].map((card) => ({ severity: "suggestion", kind: "commitment", card, rule: "later", lang: "en" })) });
  TP.S.sel = TW.c1;
  tcall("mlOf", twins()[k61a]).at = (tcall("mlFinds", tcard(TW.c1), true) || [])[0] || null;
  const seen61 = [];
  for (let n = 0; n < 5; n++) { tn("#said").textContent = ""; tKey("F8"); seen61.push((TP.S.sel === TW.c1 ? "c1 " : TP.S.sel === TW.c2 ? "c2 " : "c3 ") + tsaid()); }
  const stand61 = { c2: !!tkey(TW.c2), c3: !!tkey(TW.c3), base2: (twins()[tkey(TW.c2)] || {}).mlBase, said2: Object.keys((tml(TW.c2) || {}).spoken || {}).length };
  check(J(seen61) === J(["c1 Finding 2 of 5: “Berths”, English text.", "c2 Finding 3 of 5: {PXH} reaches the customer exactly as typed", "c2 Finding 4 of 5: “Tides”, English text.",
        "c3 Finding 5 of 5: “Harbour dues”, English text.", "c1 Finding 1 of 5: {PXG} reaches the customer exactly as typed"]) && stand61.c2 && stand61.c3 && stand61.said2 > 0,
    "ckw61a F8 stepping from a windowed card's row to a card with no window opens a window for that card, leaves the other cards' windows and their notes as they were, and the walk keeps its five from end to wrap: "
    + J({ seen61, stand61 }));
  const w61 = lwinOf(LV.c1), c61 = LP.cardById(LV.c1);
  if (w61) {
    const body61 = c61.body;
    w61.lang = "en";
    w61.sec = "keys";
    c61.body = { en: "Bulk {PXY} {NEWX}.", pl: LV_PL };
    lcall("mgGo", LV.c1, "pl");
    const kept61 = { lang: lwinOf(LV.c1).lang, sec: lwinOf(LV.c1).sec };
    c61.body = { en: "Bulk {PXY}.", pl: LV_PL };
    w61.lang = "en";
    lcall("mgGo", LV.c1, "pl");
    const moved61 = lwinOf(LV.c1).lang;
    check(kept61.lang === "en" && kept61.sec === "content" && moved61 === "pl",
      "ckw61b a step of the walk to a commitment in the other language leaves the tab where it is while the window has findings in its own (Content, which holds the commitment's stamp, shown), and turns the tab where it has none: "
      + J({ kept61, moved61 }));
    c61.body = body61;
  } else check(false, "ckw61b no window for the first card");

  /* ckw62: a bulk answer re-bases the cards whose text it changed and no other */
  tType(k61a, "Hello {PXG} one, again.");
  const had62 = { at: tAt(TW.c1), base: (twins()[k61a].mlBase || {}).en };
  const draft62 = JSON.parse(JSON.stringify(TP.S.open.draft));
  draft62.cards.find((c) => c.id === TW.c2).body = { en: "Changed under it." };
  known.undoBulk = async () => ({ draft: draft62, undone: true });
  TP.S.undo = { dir: TP.S.open.dir, bulk: true, said: "x" };
  await tpress("card-undo");
  delete known.undoBulk;
  const after62 = { base1: ((twins()[tkey(TW.c1)] || {}).mlBase || {}).en, spoken1: Object.keys((tml(TW.c1) || {}).spoken || {}).length, base2: ((twins()[tkey(TW.c2)] || {}).mlBase || {}).en };
  check(after62.base1 === had62.base && after62.spoken1 > 0 && after62.base2 === "Changed under it.",
    "ckw62 a bulk answer that changed one card's text re-bases that card's window only: another window's base and what it has said stand: " + J({ had62, after62 }));

  /* ckw63: an undone change and a language change re-base the cards they changed, so no language is found stale for it */
  const w63 = lwinOf(LV.c1);
  const draft63 = JSON.parse(JSON.stringify(LP.S.open.draft));
  draft63.cards.find((c) => c.id === LV.c1).body = { en: "Undone text.", pl: LV_PL };
  known.undoChange = async () => ({ draft: draft63 });
  known.changesSince = async () => ({ list: [] });
  LP.S.chg = { dir: LP.S.open.dir, rev: 1, list: [{ n: 1, did: { kind: "delete", cards: 1 } }] };
  const lang63 = (await lcall("chgUndo", 1, null), await sleep(10), lids(lcall("mlFinds", LP.cardById(LV.c1), true)));
  delete known.undoChange; delete known.changesSince;
  check(J(lang63) === "[]" && (lwinOf(LV.c1).mlBase || {}).en === "Undone text.",
    "ckw63a a change undone from the changes list re-bases the card it changed: the other language is not found stale for it: " + J({ lang63, base: (lwinOf(LV.c1).mlBase || {}).en }));
  Object.assign(lcall("mlOf", lwinOf(LV.c1)), { spoken: { x: true } });
  const draft63b = JSON.parse(JSON.stringify(LP.S.open.draft));
  draft63b.cards.find((c) => c.id === LV.c1).body = { en: "Language changed.", pl: LV_PL };
  lcall("tookLangs", { draft: draft63b });
  check((lwinOf(LV.c1).mlBase || {}).en === "Language changed." && J(lcall("mlOf", lwinOf(LV.c1)).spoken) === "{}",
    "ckw63b the answer to a language change re-bases the cards it changed: " + J({ base: (lwinOf(LV.c1).mlBase || {}).en }));

  /* ckw64: a new card's refusal for an empty title is its own window's */
  const nh = loadPage({ uiLang: "en", api, source }), NP = nh.page; nh.sandbox.innerWidth = WIDE;
  NP.S.host = LP.S.host; NP.S.screen = "projects"; NP.S.tabs = [];
  NP.landOn(await opened(TW)); NP.S.section = "cards";
  ["intent", "category", "card", "card-2", "card-3"].forEach((k) => { nh.node("#edw-" + k).offsetHeight = 500; });
  Object.assign(NP.S, { screen: "project", cover: null, tour: null, wiz: null, places: null });
  const npress = async (act, attrs) => { await NP.ACTS[act]({ getAttribute: (k) => ((attrs || {})[k] == null ? null : String((attrs || {})[k])) }); await sleep(0); };
  await npress("pick", { "data-id": TW.c1 });
  await npress("card-new");
  nh.node("#newCard").value = "";
  await npress("do-card-new");
  await sleep(10);
  const eds64 = NP.__get("edsHere")().win, keyNew = Object.keys(eds64).find((k) => eds64[k].id === null && /^card/.test(k)), keySaved = Object.keys(eds64).find((k) => eds64[k].id === TW.c1);
  const newHtml = nh.node("#edw-" + keyNew).innerHTML, savedHtml = nh.node("#edw-" + keySaved).innerHTML;
  NP.paint();
  const savedAfter = nh.node("#edw-" + keySaved).innerHTML, newAfter = nh.node("#edw-" + keyNew).innerHTML;
  const gone64 = [], edge64 = nh.node("#newCard");
  edge64.attrs["aria-invalid"] = "true"; edge64.attrs["aria-describedby"] = "ncMiss"; edge64.id = "newCard"; edge64.value = "Slip";
  nh.node("#ncMiss").remove = () => gone64.push("line");
  nh.doc.heard.filter((v) => v.type === "input").forEach((v) => v.fn({ target: edge64 }));
  const win64 = eds64[keyNew];
  const pl64 = (() => { win64.miss = true; win64.missErr = { frame: "a reply needs a title in {LANG}, the catalog's primary language", vars: { LANG: { lang: "en", name: "English" } } };
    const said = (w) => { try { return NP.__get("tagWinSaid")(w); } catch (err) { return "absent"; } };
    nh.sandbox.STUDIO_T.set("pl"); const v = said(win64); nh.sandbox.STUDIO_T.set("en"); const e = said(win64); win64.miss = false; win64.missErr = null; return [v, e]; })();
  check(NP.S.err === null && /id="newCard"[^>]*aria-invalid="true"[^>]*aria-describedby="ncMiss"/.test(newHtml) && /<div class="edp-missing" role="alert" id="ncMiss">Required in the primary language</.test(newHtml)
        && !/in the primary language|data-err/.test(savedHtml) && !/in the primary language|data-err/.test(savedAfter) && /id="ncMiss"/.test(newAfter),
    "ckw64a a new card with no title is refused in its own window, by the line under the field: the page holds no error and no other window draws the sentence, through a paint of all: "
    + J({ err: NP.S.err, saved: /in the primary language/.test(savedHtml), fieldHtml: (/<input class="field" id="newCard"[^>]*>/.exec(newHtml) || [])[0] }));
  check(gone64.length === 1 && !("aria-invalid" in edge64.attrs) && !("aria-describedby" in edge64.attrs) && !win64.miss
        && pl64[0] === "Wymagany w\u00a0języku głównym" && pl64[1] === "Required in the primary language",
    "ckw64b the first key in the title ends the mark and the bubble in place, and the refusal is kept as the shell gave it, so a Polish screen says it in Polish: " + J({ gone64, attrs: edge64.attrs, pl64 }));

  /* ckw65: Mark as a commitment over the diagram ticks the window's own box */
  TP.S.section = "paths";
  const k65 = tkey(TW.c2) || "card-2";
  tIn(k65);
  const ticks65 = [], commits65 = TP.ACTS.commits, c65 = tcard(TW.c2), had65 = c65.commits;
  c65.commits = false;
  TP.ACTS.commits = (el) => { ticks65.push(el); };
  try { TP.ACTS["mg-mark"](); } catch (e) { ticks65.push("threw " + e.message); }
  TP.ACTS.commits = commits65; c65.commits = had65; TP.S.section = "cards";
  check(ticks65.length === 1 && ticks65[0] === tw[k65].commit,
    "ckw65 Mark as a commitment pressed over the diagram ticks the box in the card's own window, not the first the document finds: " + J({ n: ticks65.length, own: ticks65[0] === tw[k65].commit }));

  /* ckw66: a quiet line an answer left in one window stays when another window answers */
  const f66 = (bl) => ({ kind: "field", raw: "{Z}", nth: 1, bl, i: null, at: 0, end: 3 });
  tcall("mlFold", tcard(TW.c1), f66("en"), "Left as it is. Still to answer: 1. F8: next", 0);
  tcall("mlFold", tcard(TW.c2), f66("en"), "Left as it is. Still to answer: 1. F8: next", 0);
  const slots66 = [TW.c1, TW.c2].map((id) => /class="mg-said"/.test(tcall("mgSlot", tcard(id), "en", null) || ""));
  check(J(slots66) === "[true,true]",
    "ckw66 the quiet line an answer left under one window's box stays there when another window answers: " + J(slots66));

  /* ckw67: a second finding in the same words is a new finding and is said; a window under the showcase is not spoken for */
  tType(k61a, "Hello {NMAE} one."); tcall("mlPause", TW.c1);
  tn("#said").textContent = "";
  tType(k61a, "Hello {NMAE} {NMAE} one."); tcall("mlPause", TW.c1);
  const twice67 = tsaid();
  check(/^Perhaps \{NAME\}/.test(twice67) && tAt(TW.c1) === "{NMAE}" && (tml(TW.c1).at || {}).nth === 2,
    "ckw67a a second {NMAE} typed beside the first, the same words, is said and the bubble goes to it: " + J({ twice67, nth: (tml(TW.c1).at || {}).nth }));
  tType(k61a, "Hello {NMAE} {NMAE} {PXB} one.");
  tn("#said").textContent = "";
  const e67 = tget("edsHere")(); e67.st.show = true;
  tcall("mlPause", TW.c1);
  const show67 = tsaid(); e67.st.show = false;
  check(show67 === "", "ckw67b a window under the showcase is not on screen and is not spoken for: " + J(show67));
  await sleep(60);

  /* ---- ckw68 to ckw72: the re-read's blocker and four ------------------------------------------------------------------------------------ */
  const tKeyIn = (k, id) => {
    const t = { closest: (sel) => (sel === "#edw-" + k ? tw[k].root : sel === ".edw[data-kind]" ? { getAttribute: () => k } : null) };
    const ev = { key: "F8", code: "F8", type: "keydown", repeat: false, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, isComposing: false, target: t,
      defaultPrevented: false, preventDefault() { this.defaultPrevented = true; }, stopImmediatePropagation() {}, stopPropagation() {} };
    for (const capture of [true, false]) for (const x of th.doc.heard) if (x.type === "keydown" && x.capture === capture) x.fn(ev);
  };
  const who = (id) => (id === TW.c1 ? "c1" : id === TW.c2 ? "c2" : "c3");
  const recOf = (k) => (tget("edsHere")().st.wins.find((r) => r.key === k) || {});
  /* ckw68: the walk puts the window of the card it reaches in front, and takes it back from the button */
  const kk1 = tkey(TW.c1), kk2 = tkey(TW.c2);
  const rows68 = () => { TP.S.open.lint = Object.assign({}, TP.S.open.lint, { rows: [TW.c1, TW.c2, TW.c3].map((card) => ({ severity: "suggestion", kind: "commitment", card, rule: "later", lang: "en" })) }); };
  rows68();
  tType(kk1, "Hello {PXG} one."); tType(kk2, "Hello {PXH} two.");
  [TW.c1, TW.c2].forEach((id) => tcall("mlPause", id));
  tIn(kk1);
  tcall("mlOf", twins()[kk1]).at = (tcall("mlFinds", tcard(TW.c1), true) || [])[0] || null;
  tcall("mlOf", twins()[kk2]).at = null;
  await tpress("ed-min", { "data-k": kk2 });
  tIn(kk1);
  const min68 = !!recOf(kk2).min;
  rows68();
  tKey("F8"); tKey("F8");
  const rec68 = recOf(kk2), st68 = tget("edsHere")().st;
  check(min68 && TP.S.sel === TW.c2 && !rec68.min && st68.active === rec68,
    "ckw68 an F8 step to a card whose window is on the button (or put there for want of room) puts that window back and in front: " + J({ min68, sel: who(TP.S.sel), min: rec68.min, front: st68.active && st68.active.key }));

  /* ckw69: F8 pressed with the caret in a card window walks on from where the walk is */
  TP.S.sel = TW.c1; rows68();
  tcall("mlOf", twins()[kk1]).at = (tcall("mlFinds", tcard(TW.c1), true) || [])[0] || null;
  tcall("mlOf", twins()[kk2]).at = null;
  const seen69 = [];
  for (let n = 0; n < 5; n++) { tn("#said").textContent = ""; tKeyIn(kk1); seen69.push(who(TP.S.sel) + " " + tsaid().slice(0, 24)); }
  check(J(seen69) === J(["c1 Finding 2 of 5: “Berths”", "c2 Finding 3 of 5: {PXH} re", "c2 Finding 4 of 5: “Tides”,", "c3 Finding 5 of 5: “Harbour", "c1 Finding 1 of 5: {PXG} re"]),
    "ckw69 F8 pressed with the caret in the first card's window does not take the walk back to that window's card each time: it goes through the five and round: " + J(seen69));

  /* ckw70: the walk leaves no pile of windows: one of its own at most, never the person's, never one the person has used */
  const PLE = await project("Pile", [EN]);
  const more70 = [];
  for (let n = 0; n < 5; n++) more70.push((await S.addCard(PLE.dir, PLE.shelf, "Extra " + n, "Text " + n + ".")).card.id);
  const pl70 = [PLE.c1, PLE.c2, PLE.c3].concat(more70);
  const ph = loadPage({ uiLang: "en", api, source }), HP = ph.page; ph.sandbox.innerWidth = WIDE;
  HP.S.host = LP.S.host; HP.S.screen = "projects"; HP.S.tabs = [];
  HP.landOn(await opened(PLE)); HP.S.section = "cards";
  ["intent", "category", "card", "card-2", "card-3", "card-4", "card-5"].forEach((k) => { ph.node("#edw-" + k).offsetHeight = 500; });
  Object.assign(HP.S, { screen: "project", cover: null, tour: null, wiz: null, places: null });
  await HP.ACTS.pick({ getAttribute: (k) => (k === "data-id" ? PLE.c1 : null) }); await sleep(0);
  HP.S.open.lint = Object.assign({}, HP.S.open.lint, { rows: pl70.map((card) => ({ severity: "suggestion", kind: "commitment", card, rule: "later", lang: "en" })) });
  const hkey = () => { const ev = { key: "F8", code: "F8", type: "keydown", repeat: false, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, isComposing: false, target: ph.doc.body,
    defaultPrevented: false, preventDefault() {}, stopImmediatePropagation() {}, stopPropagation() {} };
    for (const capture of [true, false]) for (const x of ph.doc.heard) if (x.type === "keydown" && x.capture === capture) x.fn(ev); };
  const hwins = () => { const w = HP.__get("edsHere")().win; return Object.keys(w).filter((k) => /^card/.test(k) && w[k].id).map((k) => w[k].id); };
  HP.S.sel = PLE.c1;
  for (let n = 0; n < 8; n++) hkey();
  const after70 = hwins();
  const own70 = after70.filter((id) => id !== PLE.c1);
  const claim70 = (() => {
    const w = HP.__get("edsHere")().win, k = Object.keys(w).find((x) => w[x].id === own70[0]);
    ph.doc.heard.filter((v) => v.type === "pointerdown" && v.capture).forEach((v) => v.fn({ type: "pointerdown", target: { closest: (sel) => (sel === "#edw-" + k ? ph.node("#edw-" + k) : null) } }));
    return own70[0];
  })();
  for (let n = 0; n < 2; n++) hkey();
  const after70b = hwins();
  check(after70.indexOf(PLE.c1) >= 0 && own70.length === 1 && after70b.indexOf(PLE.c1) >= 0 && after70b.indexOf(claim70) >= 0 && after70b.length === 3,
    "ckw70 eight presses of F8 over a catalog of eight commitments, one card's window the person's, leave that window and one of the walk's; a walk window the person then used is theirs and the walk opens another: "
    + J({ after70: after70.length, own70: own70.length, after70b: after70b.length }));

  /* ckw71: the new card's refusal ends its own bubble, never an intent window's beside it */
  const mh = loadPage({ uiLang: "en", api, source }), MP = mh.page; mh.sandbox.innerWidth = WIDE;
  MP.S.host = LP.S.host; MP.S.screen = "projects"; MP.S.tabs = [];
  MP.landOn(await opened(TW)); MP.S.section = "intents";
  ["intent", "category", "card", "card-2", "card-3"].forEach((k) => { mh.node("#edw-" + k).offsetHeight = 500; });
  Object.assign(MP.S, { screen: "project", cover: null, tour: null, wiz: null, places: null });
  const mpress = async (act, attrs) => { await MP.ACTS[act]({ getAttribute: (k) => ((attrs || {})[k] == null ? null : String((attrs || {})[k])) }); await sleep(10); };
  await mpress("tag-new"); await mpress("tw-create");
  const intentMiss = (() => { const w = MP.__get("edsHere")().win.intent; return !!(w && w.miss); })();
  MP.S.section = "cards";
  await mpress("card-new");
  mh.node("#newCard").value = "";
  await mpress("do-card-new");
  const newMiss = (() => { const w = MP.__get("edsHere")().win.card; return !!(w && w.id === null && w.miss); })();
  const gone71 = [];
  mh.node("#twMiss").remove = () => gone71.push("intent window's line");
  mh.node("#ncMiss").remove = () => gone71.push("new card's line");
  const key71 = mh.node("#newCard"); key71.id = "newCard"; key71.value = "S";
  mh.doc.heard.filter((v) => v.type === "input").forEach((v) => v.fn({ target: key71 }));
  check(intentMiss && newMiss && J(gone71) === J(["new card's line"]) && MP.__get("edsHere")().win.intent.miss === true,
    "ckw71 the first key in a new card's title, with an intent window marked beside it, ends the new card's line and leaves the intent window's, which is still marked: " + J({ intentMiss, newMiss, gone71 }));

  /* ckw72: the same card id in two catalogs does not share a quiet line */
  tcall("mlFold", tcard(TW.c2), { kind: "field", raw: "{Z}", nth: 1, bl: "en", i: null, at: 0, end: 3 }, "Left as it is. Still to answer: 3. F8: next", 0);
  const here72 = /class="mg-said"/.test(tcall("mgSlot", tcard(TW.c2), "en", null) || "");
  const dirWas = TP.S.open.dir;
  TP.S.open.dir = dirWas + "-other";
  const other72 = /class="mg-said"/.test(tcall("mgSlot", tcard(TW.c2), "en", null) || "");
  TP.S.open.dir = dirWas;
  const back72 = /class="mg-said"/.test(tcall("mgSlot", tcard(TW.c2), "en", null) || "");
  check(here72 && !other72 && back72,
    "ckw72 a quiet line is its catalog's: the same card id in another catalog shows none of it, and the first catalog has it again: " + J({ here72, other72, back72 }));
  await sleep(60);

  /* ---- ckw73 to ckw76: the third read's two, and its notes ------------------------------------------------------------------------------- */
  const mkPage = async (cardIds, n) => {
    const pg = loadPage({ uiLang: "en", api, source }), P2 = pg.page; pg.sandbox.innerWidth = WIDE;
    P2.S.host = LP.S.host; P2.S.screen = "projects"; P2.S.tabs = [];
    P2.landOn(await opened(PLE)); P2.S.section = "cards";
    ["intent", "category", "card", "card-2", "card-3", "card-4", "card-5", "card-6"].forEach((k) => { pg.node("#edw-" + k).offsetHeight = 500; });
    Object.assign(P2.S, { screen: "project", cover: null, tour: null, wiz: null, places: null });
    const key = () => { const ev = { key: "F8", code: "F8", type: "keydown", repeat: false, ctrlKey: false, altKey: false, metaKey: false, shiftKey: false, isComposing: false, target: pg.doc.body,
      defaultPrevented: false, preventDefault() {}, stopImmediatePropagation() {}, stopPropagation() {} };
      for (const capture of [true, false]) for (const x of pg.doc.heard) if (x.type === "keydown" && x.capture === capture) x.fn(ev); };
    const rows = (ids) => { P2.S.open.lint = Object.assign({}, P2.S.open.lint, { rows: ids.map((card) => ({ severity: "suggestion", kind: "commitment", card, rule: "later", lang: "en" })) }); };
    const wins = () => { const w = P2.__get("edsHere")().win; return Object.keys(w).filter((k) => /^card/.test(k) && w[k].id).map((k) => w[k].id); };
    const press = (kind, id, inside) => { const w = P2.__get("edsHere")().win, k = Object.keys(w).find((x) => w[x].id === id);
      pg.doc.heard.filter((v) => v.type === "pointerdown" && v.capture).forEach((v) => v.fn({ type: "pointerdown", target: { closest: (sel) => (sel === "#edw-" + k ? pg.node("#edw-" + k) : sel === ".mg-bub" && inside ? {} : null) } })); };
    const pick = async (id) => { await P2.ACTS.pick({ getAttribute: (k) => (k === "data-id" ? id : null) }); await sleep(0); };
    return { pg, P: P2, key, rows, wins, press, pick, rec: (id) => { const e = P2.__get("edsHere")(); const k = Object.keys(e.win).find((x) => e.win[x].id === id); return e.st.wins.find((r) => r.key === k) || {}; } };
  };
  /* ckw73: answering from the walk's bubble leaves the window the walk's; a save in flight does not keep it from being reused; a card the
     person picks takes its window from the walk */
  const qa = await mkPage();
  await qa.pick(PLE.c1);
  qa.rows(pl70);
  qa.P.S.sel = PLE.c1;
  for (let n = 0; n < 8; n++) { if (n === 3) qa.P.S.saving = 1; qa.key(); qa.press("answer", qa.P.S.sel, true); if (n === 5) qa.P.S.saving = 0; }
  qa.P.S.saving = 0;
  const wins73 = qa.wins(), walkOwn73 = wins73.filter((id) => id !== PLE.c1);
  check(wins73.indexOf(PLE.c1) >= 0 && walkOwn73.length === 1,
    "ckw73a eight presses of F8, each answered from the bubble in the window reached (and a save in flight over some of them), leave the person's window and one of the walk's: " + J({ n: wins73.length }));
  await qa.pick(walkOwn73[0]);
  qa.key(); qa.key();
  const wins73b = qa.wins();
  check(wins73b.indexOf(walkOwn73[0]) >= 0 && wins73b.length === 3,
    "ckw73b a card whose row the person picks is theirs, with its window: the walk goes on in a window of its own and the picked card's stays: " + J({ n: wins73b.length, kept: wins73b.indexOf(walkOwn73[0]) >= 0 }));

  /* ckw74: no more stand than fit when the walk raises a window from the button */
  const qb = await mkPage();
  for (const id of [PLE.c1, PLE.c2, PLE.c3, PLE.c4 || pl70[3]]) await qb.pick(id);
  const shelved74 = !!qb.rec(PLE.c1).min, showing74a = qb.P.__get("edsHere")().st.wins.filter((r) => !r.min).length;
  qb.rows([pl70[3], PLE.c1]);
  qb.P.S.sel = pl70[3];
  qb.key();
  const st74 = qb.P.__get("edsHere")().st, showing74b = st74.wins.filter((r) => !r.min).length;
  check(shelved74 && showing74a === 3 && qb.rec(PLE.c1).min === false && st74.active === qb.rec(PLE.c1) && showing74b === 3,
    "ckw74 an F8 step to a card whose window is on the button brings it back in front and another goes to the button, so three still show: " + J({ shelved74, showing74a, showing74b }));

  qb.rows([PLE.c1, pl70[4]]);
  qb.P.S.sel = PLE.c1;
  qb.key();
  const showing74c = qb.P.__get("edsHere")().st.wins.filter((r) => !r.min).length;
  check(showing74c === 3 && qb.wins().indexOf(pl70[4]) >= 0,
    "ckw74b an F8 step to a card with no window, three showing already, opens its window and another goes to the button: " + J({ showing74c }));

  /* ckw75: the keyboard goes where the walk goes */
  const kk75 = tkey(TW.c2), before75 = tw[kk75].ta.focused;
  TP.S.sel = TW.c1; { const k1 = tkey(TW.c1); rows68(); tcall("mlOf", twins()[k1]).at = (tcall("mlFinds", tcard(TW.c1), true) || [])[0] || null; tcall("mlOf", twins()[kk75]).at = null; }
  tKey("F8"); tKey("F8");
  check(TP.S.sel === TW.c2 && tw[kk75].ta.focused > before75,
    "ckw75 an F8 step to a finding puts the keyboard in that finding's box, in the window it went to: " + J({ sel: who(TP.S.sel), focused: tw[kk75].ta.focused - before75 }));
  await sleep(60);

  /* ---- ckw80: the sections ------------------------------------------------------------------------------------------ */
  const Sec = await project("Sections", [EN, PL]);
  await S.saveCard(Sec.dir, Sec.c2, { replies: { shape: "alts", blocks: [{ label: { en: "Short" }, text: { en: "Low water at six." } }, { label: { en: "Long" }, text: { en: "Low water at six, high at noon." } }] } });
  const secPage = async () => {
    const pg = loadPage({ uiLang: "en", api, source }), Q = pg.page; pg.sandbox.innerWidth = WIDE;
    Q.S.host = P.S.host; Q.S.screen = "projects"; Q.S.tabs = [];
    Q.__set("CV2", P.__get("CV2"));
    Q.landOn(await opened(Sec)); Q.S.section = "cards";
    ["card", "card-2"].forEach((k) => { pg.node("#edw-" + k).offsetHeight = 500; });
    const act = async (a, attrs) => { await Q.ACTS[a]({ getAttribute: (k) => (k in (attrs || {}) ? String(attrs[k]) : null),
      closest: (sel) => (sel === ".edw" ? { getAttribute: () => "card" } : null) }); await sleep(0); };
    const type = (sel, attrs, v) => {
      const f = pg.node(sel); f.value = v;
      Object.keys(attrs).forEach((k) => { f.attrs[k] = attrs[k]; });
      f.closest = (s2) => (s2 === "#edw-card" || s2 === ".edw" ? pg.node("#edw-card") : null);
      for (const capture of [true, false]) pg.doc.heard.filter((x) => x.type === "input" && x.capture === capture).forEach((x) => x.fn({ target: f }));
    };
    const win = () => (Q.__get("edsHere")() || { win: {} }).win.card || {};
    return { pg, Q, act, type, win };
  };
  const q = await secPage();
  await q.act("pick", { "data-id": Sec.c1 });
  q.type('[data-f="title"][data-l="en"]', { "data-f": "title", "data-l": "en" }, "");
  q.win().sec = "keys"; q.win().lang = "pl";
  await q.act("ce-save");
  const r80 = { sec: q.win().sec, lang: q.win().lang, disk: ((readJson(Sec.file).cards.find((c) => c.id === Sec.c1) || {}).title || {}).en };
  check(r80.sec === "content" && r80.lang === "en" && r80.disk === "Berths",
    "ckw80 Save pressed in another section, with the title emptied, opens Content in the title's language and writes nothing: " + J(r80));

  /* ---- ckw81: what a section's row is marked for, and what survives minimising -------------------------------------------- */
  q.type('[data-f="title"][data-l="en"]', { "data-f": "title", "data-l": "en" }, "Berthing");
  await q.act("ce-lock", { "data-v": "pl" });
  const r81 = Object.keys(q.Q.__get("ceDirtySecs")(q.win())).sort();
  check(J(r81) === J(["content", "layout"]),
    "ckw81 the rows marked unsaved are those holding a change, here Content and Layout: " + J(r81));
  q.win().sec = "layout"; q.win().lang = "pl";
  const held = q.pg.node("#held81");
  held.attrs["data-f"] = "title"; held.attrs["data-l"] = "pl"; held.selectionStart = 2; held.selectionEnd = 5;
  held.closest = (sel) => (sel === ".edw" ? { getAttribute: () => "card" } : null);
  q.pg.doc.focused = held;
  q.pg.doc.heard.filter((x) => x.type === "selectionchange").forEach((x) => x.fn({ target: held }));
  await q.act("ed-min", { "data-k": "card" });
  const list82 = JSON.parse(JSON.stringify(q.Q.__get("editorsAsideNow")()));
  const r82 = list82.map((x) => ({ sec: x.w.sec, lang: x.w.lang, caret: x.w.caret, title: x.w.hold.card.title.en, lock: x.w.hold.card.lockLang }));
  const again = await secPage();
  again.Q.__get("edGiveBack")(list82[0]);
  const back = { sec: again.win().sec, lang: again.win().lang, caret: again.win().caret, open: /data-page="layout"(?![^>]*hidden)/.test(again.pg.node("#edw-card").innerHTML) };
  const caret = { sel: '[data-f="title"][data-l="pl"]', start: 2, end: 5 };
  check(J(r82) === J([{ sec: "layout", lang: "pl", caret, title: "Berthing", lock: "pl" }]) && back.sec === "layout" && back.lang === "pl"
        && J(back.caret) === J(caret) && back.open,
    "ckw82 minimised, the typing is held with its section, language and caret, and a next start opens the window there: " + J({ r82, back }));

  /* ---- ckw83: held blocks and a change made in the file meanwhile -------------------------------------------------------- */
  const b = await secPage();
  await b.act("pick", { "data-id": Sec.c2 });
  b.type('textarea[data-rp="0"][data-l="en"]', { "data-f": "rp", "data-rp": "0", "data-l": "en" }, "Low water at seven.");
  await S.saveCard(Sec.dir, Sec.c2, { replies: { shape: "alts", blocks: [{ label: { en: "Short" }, text: { en: "Low water at six." } }, { label: { en: "Long" }, text: { en: "High water at noon." } }] } });
  b.Q.landOn(await opened(Sec)); b.Q.__get("ceRebaseAll")();
  const r83 = { held: ((b.win().hold || {}).patch || {}).replies };
  await b.act("ce-save"); await b.Q.__get("flush")(); await sleep(0);
  const d83 = String(((readJson(Sec.file).cards.find((c) => c.id === Sec.c2) || {}).body || {}).en);
  check(/at seven/.test(d83) && /High water at noon/.test(d83) && !/high at noon/.test(d83),
    "ckw83 an alternative changed here and another changed in the file meanwhile are both kept at Save: " + J({ d83, r83 }));

  /* ---- ckw84: a new reply in two languages ------------------------------------------------------------------------- */
  const n = await secPage();
  await n.act("card-new");
  const nType = (id, v) => { const f = n.pg.node("#" + id); f.id = id; f.value = v; n.pg.doc.heard.filter((x) => x.type === "input").forEach((x) => x.fn({ target: f })); };
  nType("newCard", "Crane"); nType("newCardBody", "The crane lifts at noon.");
  n.win().lang = "pl";
  nType("newCard_pl", "Dźwig"); nType("newCardBody_pl", "Dźwig podnosi w południe.");
  n.pg.doc.absent = new Set(["#newCardCatName"]);
  n.pg.node("#newCardCat").value = Sec.shelf;
  await n.act("do-card-new"); await sleep(10);
  const two = readJson(Sec.file).cards.find((c) => (c.title || {}).en === "Crane") || {};
  check(J(two.title) === J({ en: "Crane", pl: "Dźwig" }) && J(two.body) === J({ en: "The crane lifts at noon.", pl: "Dźwig podnosi w południe." }),
    "ckw84 a new reply typed in both languages is created with both: " + J({ title: two.title, body: two.body }));

  /* ---- ckw84b: the second write of a Create refused ----------------------------------------------------------------- */
  const n2 = await secPage();
  await n2.act("card-new");
  const n2Type = (id, v) => { const f = n2.pg.node("#" + id); f.id = id; f.value = v; n2.pg.doc.heard.filter((x) => x.type === "input").forEach((x) => x.fn({ target: f })); };
  n2Type("newCard", "Winch"); n2Type("newCardBody", "The winch is manual.");
  n2.win().lang = "pl";
  n2Type("newCard_pl", "Wyciągarka"); n2Type("newCardBody_pl", "Wyciągarka jest ręczna.");
  n2.win().carry = { k: "winch hand" };
  n2.pg.doc.absent = new Set(["#newCardCatName"]);
  n2.pg.node("#newCardCat").value = Sec.shelf;
  const saveCardReal = known.saveCard;
  known.saveCard = async () => ({ error: "the disk is full" });
  await n2.act("do-card-new"); await sleep(10);
  known.saveCard = saveCardReal;
  const w84b = n2.win(), held84 = ((w84b.hold || {}).card || {});
  const r84b = { pl: (held84.title || {}).pl, plBody: (held84.body || {}).pl, k: held84.k };
  await n2.act("ce-save"); await sleep(10);
  const winch = readJson(Sec.file).cards.find((c) => (c.title || {}).en === "Winch") || {};
  check(J(r84b) === J({ pl: "Wyciągarka", plBody: "Wyciągarka jest ręczna.", k: "winch hand" }) && (winch.title || {}).pl === "Wyciągarka" && winch.k === "winch hand",
    "ckw84b a new reply whose second write is refused keeps the second language and the keywords in its window, and Save writes them: " + J([r84b, winch.title, winch.k]));

  /* ---- ckw85: typing for an entry deleted meanwhile ------------------------------------------------------------------ */
  const d = await secPage();
  const goneId = (await S.addCard(Sec.dir, Sec.shelf, "Buoys", "Buoys are red.")).card.id;
  await S.saveCard(Sec.dir, goneId, { note: { en: "Ask the harbour master." }, k: "buoy red" });
  d.Q.landOn(await opened(Sec));
  await d.act("pick", { "data-id": goneId });
  d.type('[data-f="title"][data-l="en"]', { "data-f": "title", "data-l": "en" }, "Buoys, typed");
  const held85 = JSON.parse(JSON.stringify(d.Q.__get("editorsAsideNow")()));
  await S.deleteCard(Sec.dir, goneId);
  const later = await secPage();
  later.Q.__get("edGiveBack")(held85[0]);
  const w85 = later.win(), html85 = later.pg.node("#edw-card").innerHTML;
  const r85 = { id: w85.id, title: (w85.staged || {}).newCard, line: /This reply has been deleted\. Create adds it as a new one\./.test(html85),
    create: /data-act="do-card-new"/.test(html85), drawn: /id="newCard"[^>]*value="Buoys, typed"/.test(html85) && />Buoys are red\.<\/textarea>/.test(html85) };
  /* the stand-in's fields take no value from the markup: as the page's own would hold them */
  later.pg.node("#newCard").value = "Buoys, typed"; later.pg.node("#newCardBody").value = "Buoys are red.";
  later.pg.doc.absent = new Set(["#newCardCatName"]);
  later.pg.node("#newCardCat").value = Sec.shelf;
  await later.act("do-card-new"); await sleep(10);
  const made85 = readJson(Sec.file).cards.find((c) => (c.title || {}).en === "Buoys, typed") || {};
  r85.made = [(made85.body || {}).en, (made85.note || {}).en, made85.k];
  check(!r85.id && r85.title === "Buoys, typed" && r85.line && r85.create && r85.drawn && J(r85.made) === J(["Buoys are red.", "Ask the harbour master.", "buoy red"]),
    "ckw85 typing for a reply deleted meanwhile opens as a new entry saying so, and Create writes it with the parts that window does not draw: " + J(r85));
  /* ckw85c: typing comes back only in the catalog it was written in */
  const other = await secPage();
  const took = other.Q.__get("edGiveBack")(Object.assign(JSON.parse(JSON.stringify(held85[0])), { cat: "another-catalog" }));
  const r85c = { kept: held85[0].cat === readJson(Sec.file).id && !!held85[0].cat, took, open: !!other.win().kind };
  check(r85c.kept && r85c.took === false && !r85c.open, "ckw85c typing kept in one catalog opens nothing in another and stays kept: " + J(r85c));
  /* ckw85d: the caret goes to the same field of the new window from the first section, to no field from another */
  const asNew = (sec, sel) => other.Q.__get("edAsNew")(Object.assign(JSON.parse(JSON.stringify(held85[0].w)), { sec, caret: { sel, start: 2, end: 4 } })).caret;
  const r85d = [asNew("content", '[data-f="title"][data-l="en"]'), asNew(undefined, '[data-rp="0"][data-l="en"]'), asNew("cat", '[data-f="title"][data-l="en"]'),
    asNew("content", '[data-f="note"][data-l="en"]')].map((c) => (c ? c.sel + " " + c.start + " " + c.end : null));
  check(J(r85d) === J(["#newCard 2 4", "#newCardBody 2 4", null, null]), "ckw85d the caret moves to the new reply's same field only from the first section: " + J(r85d));
  /* ckw85b: a scenario's window open when its scenario goes */
  const sc85 = (await S.addTag(Sec.dir, "request", { en: "with a buoy" }, { en: "a buoy" })).tag.id;
  const open85 = await secPage();
  await open85.act("tw-open", { "data-id": sc85 });
  open85.type("#tw-topic-en", { "data-tw": "topic", "data-l": "en" }, "a loose buoy");
  const took85 = [], host85 = open85.pg.node("#edw-intent");
  host85.contains = () => true;
  host85.querySelector = (sel) => ({ focus: () => took85.push(sel), setSelectionRange: (a, b) => took85.push(a + "-" + b), closest: () => null });
  Object.assign(open85.Q.__get("edsHere")().win.intent, { caret: { sel: "#tw-topic-en", start: 3, end: 5 }, sec: "names" });
  open85.pg.doc.focused = open85.pg.node("#tw-topic-en");
  open85.pg.doc.focused.selectionStart = 3; /* a text field, as the page's is */
  await S.deleteTag(Sec.dir, sc85);
  open85.Q.landOn(await opened(Sec)); await sleep(0);
  const back85 = took85.slice(took85.indexOf("#tw-topic-en"));
  const i85 = (open85.Q.__get("edsHere")() || { win: {} }).win.intent || {};
  const r85b = { id: i85.id, topic: ((i85.staged || {}).topic || {}).en, line: /This scenario has been deleted\. Create adds it as a new one\./.test(host85.innerHTML), caret: back85 };
  check(r85b.id === null && r85b.topic === "a loose buoy" && r85b.line && J(back85.slice(0, 2)) === J(["#tw-topic-en", "3-5"]),
    "ckw85b a scenario's window open with typing when its scenario is deleted stays, as a new one, says so and keeps the caret: " + J(r85b));
  /* ckw85f: and it goes on answering */
  open85.type("#tw-topic-en", { "data-tw": "topic", "data-l": "en" }, "a loose buoy two");
  await open85.act("tw-create"); await sleep(10);
  const made85f = readJson(Sec.file).tags.some((t) => (t.topic || {}).en === "a loose buoy two");
  check(made85f && !((open85.Q.__get("edsHere")() || { win: {} }).win.intent),
    "ckw85f a word typed into a scenario's window that became new is kept, and Create makes the scenario and ends the window: " + J([made85f]));
  /* ckw85e: two replies with typing deleted at once */
  const t2 = await secPage();
  const two85 = [];
  for (const title of ["Fender", "Cleat"]) two85.push((await S.addCard(Sec.dir, Sec.shelf, title, title + " words.")).card.id);
  t2.Q.landOn(await opened(Sec));
  await t2.act("pick", { "data-id": two85[0] });
  t2.type('[data-f="title"][data-l="en"]', { "data-f": "title", "data-l": "en" }, "Fender, typed");
  await t2.act("pick", { "data-id": two85[1] });
  const second = t2.pg.node("#typed85e");
  second.attrs["data-f"] = "title"; second.attrs["data-l"] = "en"; second.value = "Cleat, typed";
  second.closest = (sel) => (sel === "#edw-card-2" || sel === ".edw" ? t2.pg.node("#edw-card-2") : null);
  for (const capture of [true, false]) t2.pg.doc.heard.filter((x) => x.type === "input" && x.capture === capture).forEach((x) => x.fn({ target: second }));
  for (const id of two85) await S.deleteCard(Sec.dir, id);
  t2.Q.landOn(await opened(Sec)); await sleep(0);
  const wins85 = () => (t2.Q.__get("edsHere")() || { win: {} }).win;
  const titles = () => Object.keys(wins85()).map((k) => (wins85()[k].staged || {}).newCard).filter(Boolean).sort();
  const both85 = titles(), kept85 = JSON.parse(JSON.stringify(t2.Q.__get("editorsAsideNow")()));
  const after = await secPage();
  kept85.forEach((x) => after.Q.__get("edGiveBack")(x));
  const restored = Object.values((after.Q.__get("edsHere")() || { win: {} }).win).map((w) => (w.staged || {}).newCard).filter(Boolean).sort();
  const eds85 = t2.Q.__get("edsHere")();
  t2.Q.__get("EDS").bringForward(eds85.st, "card"); t2.Q.__get("edBind")();
  t2.pg.node("#newCard").value = "Fender, typed"; t2.pg.node("#newCardBody").value = "Fender words.";
  t2.pg.doc.absent = new Set(["#newCardCatName"]);
  t2.pg.node("#newCardCat").value = Sec.shelf;
  await t2.act("do-card-new"); await sleep(10);
  const left = titles(), made85e = readJson(Sec.file).cards.filter((c) => /, typed$/.test((c.title || {}).en || "")).map((c) => c.title.en);
  check(J(both85) === J(["Cleat, typed", "Fender, typed"]) && J(restored) === J(both85) && made85e.indexOf("Fender, typed") >= 0 && J(left) === J(["Cleat, typed"]),
    "ckw85e two replies with typing deleted at once each become a new one, kept over a restart, and creating the first leaves the second's text: "
    + J({ both: both85, restored, made: made85e, left }));

  /* ---- ckw90 to ckw92: a new reply's window and translating -------------------------------------------------------- */
  const TR = await project("Quay", [EN, PL]);
  const scen90 = (await S.addTag(TR.dir, "request", { en: "Late boat", pl: "Spoznienie" })).tag.id;
  await S.saveCard(TR.dir, TR.c1, { requests: [scen90] });
  const rh = loadPage({ uiLang: "en", api, source }), RP = rh.page; rh.sandbox.innerWidth = WIDE;
  RP.S.host = P.S.host; RP.S.screen = "projects"; RP.S.tabs = [];
  RP.landOn(await opened(TR)); RP.S.section = "cards";
  Object.assign(RP.S, { screen: "project", cover: null, tour: null, wiz: null, places: null });
  ["card", "card-2"].forEach((k) => { rh.node("#edw-" + k).offsetHeight = 500; });
  const rpress = async (act, attrs, extra) => { await RP.ACTS[act](Object.assign({ getAttribute: (k) => ((attrs || {})[k] == null ? null : String((attrs || {})[k])) }, extra || {})); await sleep(0); };
  const rtype = (e, ev) => { rh.doc.heard.filter((x) => x.type === "input").forEach((x) => x.fn(Object.assign({ target: e }, ev || {}))); };
  const rnew = () => { const w = RP.__get("edsHere")(); return w && w.win.card && !w.win.card.id ? w.win.card : null; };
  const rhtml = () => rh.node("#edw-card").innerHTML;
  const catDrawn = () => (/id="newCardCat" value="([^"]*)"/.exec(rhtml()) || [])[1];

  await rpress("card-new");
  const title90 = rh.node("#newCard"); title90.id = "newCard"; title90.value = "Slipway"; rtype(title90);
  await rpress("cat-add", { "data-id": TR.shelf2 });
  const kept90 = { cat: rnew().staged.newCardCat, drawn: catDrawn() };
  await rpress("sc-new-reply", { "data-id": scen90 });
  Object.assign(kept90, { cat2: rnew().staged.newCardCat, scen: rnew().staged.newCardScen || null });
  title90.value = ""; rtype(title90);
  await rpress("cat-add", { "data-id": TR.shelf2 });
  const empty90 = { cat: rnew().staged.newCardCat, drawn: catDrawn() };
  RP.S.section = "intents"; /* a scenario's row is on the Scenarios page, which repaints no reply window of itself */
  await rpress("sc-new-reply", { "data-id": scen90 });
  Object.assign(empty90, { cat2: rnew().staged.newCardCat, drawn2: catDrawn(), scen: rnew().staged.newCardScen });
  RP.S.section = "cards";
  check(J(kept90) === J({ cat: TR.shelf, drawn: TR.shelf, cat2: TR.shelf, scen: null })
        && J(empty90) === J({ cat: TR.shelf2, drawn: TR.shelf2, cat2: TR.shelf, drawn2: TR.shelf, scen: [scen90] }),
    "ckw90 + on a category and New reply on a scenario leave a new reply holding typing as it is, and draw an empty one for the press: "
    + J({ kept90, empty90 }));

  /* ckw91: the new reply's text has Insert variable, the menu on { and the mark under a name nothing fills */
  const mirror91 = { innerHTML: "", classList: { contains: (c) => c === "mg-mirror" } };
  const box91 = rh.node("#newCardBody"); box91.id = "newCardBody"; box91.previousElementSibling = mirror91;
  box91.value = "Hello {NMAE}"; rtype(box91);
  const marked91 = /class="mg-w"[^>]*>(<u>)?\{NMAE\}/.test(mirror91.innerHTML);
  box91.value = "Hello {"; rtype(box91, { data: "{", inputType: "insertText" });
  const menu91 = !!RP.S.vrIns && RP.S.vrIns.brace === true;
  const own91 = rh.node("#edw-card #newCardBody"); own91.value = "Hello {"; own91.selectionStart = own91.selectionEnd = 7;
  await rpress("vr-ins", { "data-v": "NAME" });
  check(/data-act="vr-insert" data-l="en"/.test(rhtml()) && marked91 && menu91 && own91.value === "Hello {NAME}" && rnew().staged.newCardBody === "Hello {NAME}",
    "ckw91 a new reply's text has Insert variable, the menu on { and the mark under a name nothing fills: "
    + J({ button: /vr-insert/.test(rhtml()), marked91, menu91, box: own91.value, staged: rnew().staged.newCardBody }));

  /* ckw92: the original stays in the preview while a window that opened on an empty language is open */
  await rpress("ce-cancel");
  await rpress("pick", { "data-id": TR.c2 });
  const see92 = () => RP.__get("ceSeeHtml")(RP.cardById(TR.c2), "pl");
  const before92 = see92();
  const pl92 = rh.node("#pl92"); pl92.attrs = { "data-f": "body", "data-l": "pl" }; pl92.value = "Przyplyw dwa razy."; rtype(pl92);
  const after92 = see92();
  const orig92 = (h92) => at(h92, [">EN<", "Tides", "The tide turns twice a day."]);
  await rpress("pick", { "data-id": TR.c1 });
  const full92 = RP.__get("ceSeeHtml")(RP.cardById(TR.c1), "pl");
  check(rising(orig92(before92)) && rising(orig92(after92).concat(after92.indexOf("Przyplyw"))) && !/Berths are given/.test(full92),
    "ckw92 a window that opened on an empty language keeps the original, its language and title above the new text: "
    + J({ before: orig92(before92), after: orig92(after92), full: /Berths are given/.test(full92) }));

  /* ---- ckw93: the arrows walk the list as it stood at opening ------------------------------------------------------ */
  const WK = await project("Walk", [EN, PL]);
  RP.landOn(await opened(WK)); RP.S.section = "cards"; RP.S.awaitOnly = true;
  await rpress("pick", { "data-id": WK.c2 });
  const field93 = (f, v) => { const e = rh.node("#f93-" + f); e.attrs = { "data-f": f, "data-l": "pl" }; e.value = v; rtype(e); };
  field93("title", "Plywy"); field93("body", "Przyplyw dwa razy dziennie.");
  await rpress("ce-save", {}, { closest: (sel) => (sel === ".edw" ? { getAttribute: (a) => (a === "data-wk" ? "card" : null) } : null) });
  await rpress("ed-step", { "data-k": "card", "data-d": 1 });
  const step93 = { left: !RP.__get("visibleCards")().some((c) => c.id === WK.c2), at: RP.S.sel };
  await rpress("ed-step", { "data-k": "card", "data-d": -1 });
  Object.assign(step93, { back: RP.S.sel });
  RP.S.awaitOnly = false;
  check(step93.left && step93.at === WK.c3 && step93.back === WK.c2,
    "ckw93 a reply saved out of the filtered list still has a next one, and the way back: " + J(step93));

  /* ckw94: Ctrl+Enter in any field of an editor presses its foot's button, and is listed with the shortcuts */
  await rpress("ce-cancel");
  await rpress("pick", { "data-id": WK.c1 });
  const inWin = (act) => ({ disabled: false, getAttribute: (a) => (a === "data-act" ? act : null), closest: (sel) => (sel === ".edw" ? { getAttribute: (a) => (a === "data-wk" ? "card" : null) } : null) });
  const boxOf = (act) => ({ querySelector: (sel) => (sel === ".foot button.btn.solid:not([disabled])" && act ? inWin(act) : null) });
  const inField = (attrs, act, id) => ({ tagName: "INPUT", id: id || "", disabled: false, getAttribute: (a) => (a in attrs ? attrs[a] : null), closest: (sel) => (sel === ".edw" ? boxOf(act) : null) });
  const rkey = async (target, extra) => {
    const ev = Object.assign({ key: "Enter", ctrlKey: true, altKey: false, metaKey: false, shiftKey: false, repeat: false, isComposing: false, target, defaultPrevented: false }, extra || {});
    ev.preventDefault = () => { ev.defaultPrevented = true; }; ev.stopPropagation = ev.stopImmediatePropagation = () => {};
    for (const capture of [true, false]) rh.doc.heard.filter((x) => x.type === "keydown" && x.capture === capture).forEach((x) => x.fn(ev));
    await sleep(20);
  };
  const title94 = () => readJson(WK.file).cards.find((c) => c.id === WK.c1).title.en;
  const type94 = (v) => { const e = rh.node("#f94"); e.attrs = { "data-f": "title", "data-l": "en" }; e.value = v; rtype(e); };
  type94("Berths, held down");
  await rkey(inField({ "data-f": "title" }, "ce-save"), { repeat: true });
  const held94 = title94();
  await rkey(inField({ "data-f": "title" }, null));
  const none94 = title94();
  await rkey(inField({ "data-f": "title" }, "ce-save"));
  const saved94 = title94();
  RP.S.nextPick = { id: WK.c1, q: "", at: 0 };
  await rkey(inField({}, "ce-save", "nextFind"));
  const next94 = (RP.cardById(WK.c1).next || []).length;
  RP.S.nextPick = null;
  const K94 = rh.sandbox.StudioKeys, listed94 = (K94.SHORTCUTS.find((d) => d.display === "Ctrl+Enter") || {}).label;
  const taken94 = K94.scTake("findings", { key: "Enter", code: "Enter", ctrl: 1, alt: 0, shift: 0, meta: 0 });
  check(held94 === "Berths" && none94 === "Berths" && saved94 === "Berths, held down" && next94 === 0 && listed94 === "Editor: save"
        && taken94 === null && K94.scChord("findings").key === "F8",
    "ckw94 Ctrl+Enter in any field of an editor is its foot's button, once, nothing where there is none, and listed: "
    + J({ held94, none94, saved94, next94, listed94, chord: K94.scChord("findings").key }));

  /* ---- plants -------------------------------------------------------------------------------------------------------- */
  copyPlants({
    root: ROOT, self: SELF, label: "card-window", onlyVar: "CARD_WINDOW_ONLY", check, skip,
    plants: [
      { mark: "ckw-pick", leg: "ckw1", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ce-new-kept", leg: "ckw90", rel: "ui/app.js", line: "    if (true) {" },
      { mark: "nc-marks", leg: "ckw91", rel: "ui/app.js", line: "    return [];" },
      { mark: "ce-orig", leg: "ckw92", rel: "ui/app.js", line: "    const orig = null;" },
      { mark: "ce-order", leg: "ckw93", rel: "ui/app.js", line: "    const kept = null;" },
      { mark: "ctrl-enter", leg: "ckw94", rel: "ui/app.js", line: "    if (false) {" },
      { mark: "ckw-order", leg: "ckw2", rel: "ui/app.js", line: "  const CE_ORDER = [\"content\", \"scn\", \"cat\", \"next\", \"keys\", \"layout\", \"hist\"];" },
      { mark: "ckw-tab", leg: "ckw3", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ckw-one", leg: "ckw5", rel: "ui/app.js", line: "    if (false) {" },
      { mark: "ckw-stage", leg: "ckw6", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ckw-create", leg: "ckw8", rel: "ui/app.js", line: "      void 0;" },
      { mark: "ckw-first", leg: "ckw10", rel: "ui/app.js", line: "      + '<input class=\"field\" data-f=\"title\" data-l=\"' + esc(l) + '\" value=\"'" },
      { mark: "ckw-close", leg: "ckw11", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ckw-step", leg: "ckw13", rel: "ui/app.js", line: "      const list = cards().map((x) => x.id).reverse();" },
      { mark: "ckw-fold", leg: "ckw14", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ckw-esc-own", leg: "ckw19", rel: "ui/app.js", line: "    return !!(S.vrIns" },
      { mark: "ckw-keep", leg: "ckw7", rel: "ui/app.js", line: "    void 0;" },
      { mark: "es-held", leg: "ckw20", rel: "ui/app.js", line: "    void hw;" },
      { mark: "es-save-writes", leg: "ckw20", rel: "ui/app.js", line: "      void patch;" },
      { mark: "es-step-keeps", leg: "ckw31b", rel: "ui/app.js", line: "      void was;" },
      { mark: "es-let-go", leg: "ckw31c", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ckw-tab-keep", leg: "ckw12", rel: "ui/app.js", line: "      eds: null," },
      { mark: "ckw-gone", leg: "ckw15b", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ckw-cover-modal", leg: "ckw16", rel: "ui/app.js", line: "    return edsUp() && (e.st.show || (!e.st.rest && EDS.showing(e.st).length > 0));" },
      { mark: "ckw-enter", leg: "ckw18", rel: "ui/app.js", line: "    const dlg = t.closest && t.closest(\"#dlg\");" },
      { mark: "ckw-rebind", leg: "ckw20", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ech-take", leg: "ckw37a", rel: "ui/app.js", line: "    if (chord && !st.show && edChord(chord, ev.target)) { return; }" },
      { mark: "ech-caret", leg: "ckw37c", rel: "ui/app.js", line: "    void el;" },
      { mark: "ckw-late-id", leg: "ckw20b", rel: "ui/app.js", line: "    const r = await API.saveCard(job.dir, S.sel, job.patch);" },
      { mark: "ckw-late-flag", leg: "ckw20c", rel: "ui/app.js", line: "    const r = await verb(S.open.dir, S.sel);" },
      { mark: "ckw-jump-up", leg: "ckw21", rel: "ui/app.js", line: "      void 0;" },
      { mark: "ckw-held", leg: "ckw22", rel: "ui/app.js", line: "      k = ceNewKey() || edSlot(\"card\");" },
      { mark: "ckw-staged", leg: "ckw23", rel: "ui/app.js", line: "    if (w.kind === \"card\") return false;" },
      { mark: "ckw-esc-job", leg: "ckw24", rel: "ui/app.js", line: "        || true)" },
      { mark: "ckw-step-focus", leg: "ckw25", rel: "ui/app.js", line: "        void 0;" },
      { mark: "zk-rebind", leg: "ckw26", rel: "ui/app.js", line: "    const k = ceKeys()[0], w = k ? e.win[k] : null;" },
      { mark: "zk-place", leg: "ckw27", rel: "ui/app.js", line: "      const it = items.filter((i) => i.kind === k && !i.off)[0];" },
      { mark: "zk-dirty", leg: "ckw28", rel: "ui/app.js", line: "    e.st.wins.forEach((r) => EDS.setDirty(e.st, r.kind, edStaged(e.win[r.kind])));" },
      { mark: "zk-held", leg: "ckw29", rel: "ui/app.js", line: "    return e && e.dir === dir ? ED_KINDS.filter((k) => edStaged(e.win[k])) : [];" },
      { mark: "edh-width", leg: "ckw30", rel: "ui/app.js", line: "    return { hr, W, H, w: Math.min(400, W - 32) };" },
      { mark: "zk-step", leg: "ckw31", rel: "ui/app.js", line: "        const k = ceInto(to);" },
      { mark: "zk-shelf", leg: "ckw33", rel: "ui/app.js", line: "    void 0;" },
      { mark: "zk-mg-mark", leg: "ckw65", rel: "ui/app.js", line: "      const c = cardById(S.sel), box = document.querySelector('.ce-stamp[data-act=\"commits\"]');" },
      { mark: "zk-draw-focus", leg: "ckw35", rel: "ui/app.js", line: "    const back = atId && typeof document.getElementById === \"function\" ? document.getElementById(atId) : null;" },
      { mark: "zk-way-in", leg: "ckw36", rel: "ui/app.js", line: "    const back = edDeskFocus && edDeskFocus.isConnected ? edDeskFocus : null;" },
      { mark: "zk-rp", leg: "ckw32", rel: "ui/app.js", line: "    const rpCard = rpAt != null && rpAt !== \"\" && S.sel ? cardById(S.sel) : null, rpOf = S.rp && S.rp.id === S.sel ? S.rp : null;" },
      { mark: "ml-near", leg: "ckw38a", rel: "ui/app.js", line: "    return \"\";" },
      { mark: "ml-base", leg: "ckw38b", rel: "ui/app.js", line: "      const base = null;" },
      { mark: "ml-open-base", leg: "ckw38b", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ml-spoken", leg: "ckw38a", rel: "ui/app.js", line: "    return out;" },
      { mark: "ml-pause", leg: "ckw38a", rel: "ui/app.js", line: "    mlPause(c.id);" },
      { mark: "ml-marks", leg: "ckw39b", rel: "ui/app.js", line: "    const w = ceWinOf(c.id), marks = [];" },
      { mark: "ml-desc", leg: "ckw39b", rel: "ui/app.js", line: "    const one = i == null, sug = mgSug(c, l, i), v = boxText(c, l, i), desc = \"\";" },
      { mark: "ml-tab", leg: "ckw40a", rel: "ui/app.js", line: "      + saidOn(\"radio\", x.v === lt.on, \"tw-tab\")" },
      { mark: "ml-walk", leg: "ckw41", rel: "ui/app.js", line: "    const step = 0, to = walk[0];" },
      { mark: "ml-f8-tell", leg: "ckw41", rel: "ui/app.js", line: "      void 0;" },
      { mark: "ml-fix", leg: "ckw42a", rel: "ui/app.js", line: "      const want = ta.value;" },
      { mark: "ml-retired-map", leg: "ckw47r", rel: "ui/app.js", line: '  const ML_RETIRED = { "{INTENT}": "{SCENARIO_INSTRUMENTAL}", "{TOPIC}": "{SCENARIO_INSTRUMENTAL}", "{Z}": "z" };' },
      { mark: "ml-retired", leg: "ckw47r", rel: "ui/app.js", line: "        void was;" },
      { mark: "ml-z-outside-polish", leg: "ckw47z", rel: "ui/app.js", line: "    if (m[1] === \"Z\") return now;" },
      { mark: "ml-z-space", leg: "ckw47z", rel: "ui/app.js", line: '    if (sp.test(prev)) return { at, end, to: "" };' },
      { mark: "ml-retired-leave", leg: "ckw48r", rel: "ui/app.js", line: "    acts += '<button class=\"btn sm\" data-act=\"ml-leave\">' + esc(T(\"Leave as it is\")) + \"</button>\";" },
      { mark: "ml-fold", leg: "ckw42b", rel: "ui/app.js", line: "    S.mgDone = null;" },
      { mark: "ml-open", leg: "ckw43a", rel: "ui/app.js", line: "      void 0;" },
      { mark: "ml-leave", leg: "ckw43c", rel: "ui/app.js", line: "      void 0;" },
      { mark: "ml-leave-lang", leg: "ckw43b", rel: "ui/app.js", line: "      void 0;" },
      { mark: "ml-theirs", leg: "ckw45", rel: "ui/app.js", line: "      if (x.known) return;" },
      { mark: "ml-tell", leg: "ckw44", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ml-rebase", leg: "ckw57a", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ml-reindex", leg: "ckw56a", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ml-wire-remove", leg: "ckw56a", rel: "ui/app.js", line: "      void 0;" },
      { mark: "ml-wire-move", leg: "ckw56b", rel: "ui/app.js", line: "      void 0;" },
      { mark: "ml-wire-shape", leg: "ckw56c", rel: "ui/app.js", line: "      if (blocksChanged) void 0;" },
      { mark: "ml-wire-bulk", leg: "ckw57b", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ml-double", leg: "ckw58a", rel: "ui/app.js", line: "      void 0;" },
      { mark: "ml-crlf", leg: "ckw58b", rel: "ui/app.js", line: "    return raw;" },
      { mark: "ml-paint-marks", leg: "ckw59a", rel: "ui/app.js", line: "      if (mirror) mirror.innerHTML = mgMirror(ta.value != null ? ta.value : boxText(c, l, i), sug ? sug.phrase : \"\", []);" },
      { mark: "ml-typed-marks", leg: "ckw59b", rel: "ui/app.js", line: "    const sug = mgSug(c, l, i), marks = (mlTyped(c, l, i), []);" },
      { mark: "ml-go-own", leg: "ckw61a", rel: "ui/app.js", line: "    const k = ceInto(id, Object.keys(e.win).filter((x) => e.win[x].id)[0]);" },
      { mark: "ml-go-lang", leg: "ckw61b", rel: "ui/app.js", line: "      if (true) cw.lang = lang;" },
      { mark: "ml-changed-only", leg: "ckw62", rel: "ui/app.js", line: "      mlRebase(id);" },
      { mark: "ml-wire-chg", leg: "ckw63a", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ml-wire-langs", leg: "ckw63b", rel: "ui/app.js", line: "    if (r.draft) { S.open.draft = r.draft; }" },
      { mark: "nc-miss", leg: "ckw64a", rel: "ui/app.js", line: "        S.err = errOf(r);" },
      { mark: "nc-unmark", leg: "ckw64b", rel: "ui/app.js", line: "      void 0;" },
      { mark: "ml-kept", leg: "ckw66", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ml-told-key", leg: "ckw67a", rel: "ui/app.js", line: "  const mlTold = (f) => mlSaid(f);" },
      { mark: "ml-shows-show", leg: "ckw67b", rel: "ui/app.js", line: "    return !!r && !r.min && !!e.win[k] && e.win[k].id === id;" },
      { mark: "ml-drawn-dir", leg: "ckw50d", rel: "ui/app.js", line: "    mgDrawn[card] = key;" },
      { mark: "ml-paint-hand", leg: "ckw50a", rel: "ui/app.js", line: "    if (!c || S.sel !== c.id) return;" },
      { mark: "ml-go-raise", leg: "ckw68", rel: "ui/app.js", line: "    if (ceKeyOf(id)) return;" },
      { mark: "ml-f8-rebind", leg: "ckw69", rel: "ui/app.js", line: "    if (false) return;" },
      { mark: "ml-walk-claimed", leg: "ckw70", rel: "ui/app.js", line: "    void 0;" },
      { mark: "nc-unmark-key", leg: "ckw71", rel: "ui/app.js", line: "    const line = $(\"#twMiss\" + edSfx(edKeyOfWin(edsHere(), w)));" },
      { mark: "ml-done-dir", leg: "ckw72", rel: "ui/app.js", line: "    return d && d.id === id ? d : (S.mgKept || {})[id] || null;" },
      { mark: "ml-f8-focus", leg: "ckw75", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ml-pick-claims", leg: "ckw73b", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ml-answer-keeps", leg: "ckw73a", rel: "ui/app.js", line: "    if (w.walk && ev.type !== \"focusin\") delete w.walk;" },
      { mark: "ml-go-reuse", leg: "ckw73a", rel: "ui/app.js", line: "    const own = Object.keys(e.win).filter((k) => e.win[k].walk && e.win[k].id && !S.saving)[0];" },
      { mark: "ml-count", leg: "ckw46", rel: "ui/app.js", line: "      const walk = mgWalk().filter((v) => v.r), at = walk.findIndex((v) => v.card === c.id);" },
      { mark: "ml-scope-settle", leg: "ckw50a", rel: "ui/app.js", line: "    const bub = $(\"#mgBub\"), ws = Array.from(document.querySelectorAll(\".mg-mirror .mg-w\"));" },
      { mark: "ml-scope-said", leg: "ckw50b", rel: "ui/app.js", line: "    const say = $(\"#mgBub\");" },
      { mark: "ml-scope-fold", leg: "ckw50c", rel: "ui/app.js", line: "    const ws = Array.from(document.querySelectorAll(\".mg-mirror .mg-w\")), fold = tier(\"move\", 180) + 20;" },
      { mark: "ml-fold-left", leg: "ckw50c", rel: "ui/app.js", line: "    const left = mgRows().filter((r) => r.card !== c.id).length;" },
      { mark: "ml-mirror-id", leg: "ckw50d", rel: "ui/app.js", line: "      if (j.marks && j.marks.length) mgSettle(false);" },
      { mark: "ml-settle-all", leg: "ckw50d", rel: "ui/app.js", line: "    mgSettle(false);" },
      { mark: "ml-q-gate", leg: "ckw51", rel: "ui/app.js", line: "    const k = S.section === \"cards\" ? ceKeyOf(id) : null, root = k ? $(\"#edw-\" + k) : null;" },
      { mark: "ml-timer", leg: "ckw52a", rel: "ui/app.js", line: "    const dir = S.open.dir, key = \"one\";" },
      { mark: "ml-shows", leg: "ckw52b", rel: "ui/app.js", line: "    if (false) return;" },
      { mark: "ml-fresh", leg: "ckw53", rel: "ui/app.js", line: "    const said = mlSaid(ml.at), changed = true;" },
      { mark: "ml-new-at", leg: "ckw53", rel: "ui/app.js", line: "    if (!ml.at || !all.some((f) => mlSame(f, ml.at))) ml.at = all[0];" },
      { mark: "ml-resume", leg: "ckw54", rel: "ui/app.js", line: "    ml.at = null; ml.told = \"\"; ml.resume = null;" },
      { mark: "ml-walk-live", leg: "ckw54", rel: "ui/app.js", line: "      if (c) void 0;" },
      { mark: "ml-walk-other", leg: "ckw54", rel: "ui/app.js", line: "    if (e) void 0;" },
      { mark: "ml-lang-f8", leg: "ckw54", rel: "ui/app.js", line: "    tell(T(\"Finding {AT} of {ALL}: \u201c{TITLE}\u201d, {LANG} text.\", { AT: step + 1, ALL: total, TITLE: c ? titleShown(c) : r.card, LANG: langCode(r.lang) }));" },
      { mark: "lang-lower", leg: "ckw55", rel: "ui/app.js", line: "    return s;" },
      { mark: "lang-intl", leg: "ckw55", rel: "ui/app.js", line: "    return String(code).toUpperCase();" },
    ],
  });

  check(asserted + skipped + 1 === EXPECTED,
    "ckw17 every leg ran: " + (asserted + skipped + 1) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
  process.stdout.write("card-window: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)"
    + (PLANTS_OFF ? " (ETIUDA_PLANTS=off)" : "") + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "card-window");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stdout.write("  FAIL tests/card-window.mjs threw: " + (e && e.stack || e) + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + (failed + 1) + " expected=" + EXPECTED + "\n");
  process.exit(1);
});
