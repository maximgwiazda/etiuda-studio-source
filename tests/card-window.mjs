/* THE CARD AS A WINDOW: THE CARD EDITOR STANDS OVER THE TABLE IN THE EDITORS' STACK, NEVER BESIDE IT (board 1018, piece H).
 *
 * gate-kind: node
 *
 *     node tests/card-window.mjs [--keep]
 *
 * The owner's rule for the editors: the card, intent and category editors are windows over the table, never docked, in the
 * desk's own stack (ui/editor-stack.js, hosted by ui/app.js; tests/editor-host.mjs holds the host); an editor more capable
 * than the table's own fields; nothing assuming two languages. This leg holds the card's window on the page: that a pick opens
 * it over a table that keeps its whole width, that its body runs in the sheet's order, that its language tabs follow the one
 * rule the three windows share, that New card is the same window in new mode with nothing written until Create, and where the
 * keyboard goes. It runs on tests/page-stand-in.mjs with its bridge answered by the real module over a scratch catalog, so what
 * the window saves and creates is written to a real draft and read back from the file.
 *
 *   ckw1   a row's pick opens the card's window in the host, not the cover: Edit card and the card's title in its head, the
 *          editor (#cardEditor) inside it, one window alone at 1280; the table is painted without the editor's column (no
 *          .cols, no #cardEditor in the work area) and S.sel is the card in the window
 *   ckw2   the window's body runs in the sheet's order: the language tabs, Title, Reply, Note, then the folds Category,
 *          Intents, Next cards, Keywords and Reply shape, each head saying what it holds; the foot Delete, Duplicate, Retire,
 *          the save line and Done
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
 *   ckw9   a key in the window's title saves to the draft as the pane's did (the window is the editor)
 *   ckw10  the keyboard goes to the window's first field on opening: the title in the tab's language, and in new mode the
 *          new card's title
 *   ckw11  Done closes the window, S.sel is cleared and the table's row loses its mark
 *   ckw12  a tab switch hides the window and the tab coming back shows it, a new card's staged typing in place
 *   ckw13  Prev and Next step to the card before and after in the table's order
 *   ckw14  a Jump to a finding on a card's category opens the window with the Category fold open
 *   ckw15  a deleted card's window closes with it
 *   ckw15b a card that leaves the draft with S.sel still naming it (deleted behind the page) closes its window too
 *   ckw20  a key in the card window's title writes the card the window shows, though the Paths map set S.sel to another card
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
 *   ckw26  two card windows each write to their own card: a key in each window's title saves that window's card; a key in the
 *          second, a full paint inside the save's pause leaving S.sel at the first's card, still saves the second's; Retire
 *          pressed in the second window retires its card, not the first's
 *   ckw27  two card windows stand side by side at 1280 and 1440 (the desk's row: 68 and 652, 148 and 732, one top) and stack at
 *          900, the one in hand in front a head lower, the other's head above it a step smaller
 *   ckw28  minimise and the button per window: each window minimises alone, the button counts 1 then 2, the showcase holds both
 *          and a digit brings one back; "unpublished: N" counts each minimised window whose card the changed-since read names;
 *          only the window holding a new card's typing is marked unsaved, and the button says it is kept
 *   ckw29  the tab's X refuses while any window of it holds a new entry's typing, the new card in a third window: the tab stays,
 *          that window comes forward with its typing, the two saved windows still open
 *   ckw30  a fourth window opened with three showing puts the least recently used of the others on the button, minimised, never
 *          closed: four windows open, three showing, the button counting one, nothing to an Undo; brought back, the new card it
 *          held has its typing, and the next least recently used goes to the button in its place (moved with the windows that
 *          never vanish unasked: was "a fourth entry with three windows open takes the place of the least recently used window of
 *          its kind that holds nothing unsaved, never the new card's: still three windows, the new card's typing in place, nothing
 *          to an Undo")
 *   ckw31  Prev and Next step their own window, or bring forward the window already showing the card stepped to, the other
 *          card window left as it was; a short Esc closes the window in hand and leaves the other
 *   ckw32  a reply typed in the first window of two shaped cards, the second drawn after it, is saved to the first card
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
 *   ckw19  an Escape with the card's intent picker open is the picker's, the window staying; the next Escape is the window's
 *   ckw18  Enter in the new card's title presses the window's Create (moved here from tests/cover-enter.mjs ce17, where the New
 *          card cover was pressed from nothing)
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
const SCRATCH = path.join(ROOT, "scratch", "card-window");
const EXPECTED = 78;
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
  const known = {
    addTag: (...a) => wire(S.addTag(...a)), saveTag: (...a) => wire(S.saveTag(...a)), addCard: (...a) => wire(S.addCard(...a)),
    saveCard: (...a) => wire(S.saveCard(...a)), deleteCard: (...a) => wire(S.deleteCard(...a)), retireCard: (...a) => wire(S.retireCard(...a)), restoreCard: (...a) => wire(S.restoreCard(...a)), cardHistory: (d, i) => wire(S.cardHistory(d, i)),
  };
  const api = new Proxy(known, { get: (o, k) => (k in o ? o[k] : typeof k === "string" ? async () => ({ error: "not in this leg" }) : undefined) });
  const h = loadPage({ uiLang: "en", api, source }), P = h.page, sb = h.sandbox;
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
  check(P.S.cover === null && !!win() && W().id === A.c1 && P.S.sel === A.c1 && /<h2 class="edw-t" id="edwT-card">Edit card<\/h2>/.test(html1)
        && /Berths/.test((/<span class="edw-name[^"]*"[^>]*>([\s\S]*?)<\/span>/.exec(html1) || [])[1] || "") && /id="cardEditor"/.test(html1)
        && lay().mode === "alone" && atLay() === "card 360 190" && modal(),
    "ckw1 a row's pick opens the card's window in the host, Edit card and its title in the head, the editor inside, alone at 1280: "
    + J({ cover: P.S.cover, sel: P.S.sel, mode: lay().mode, at: atLay() }));
  check(!/class="cols"/.test(main1) && !/id="cardEditor"/.test(main1) && /<div class="pad">/.test(main1),
    "ckw1b the table is painted without the editor's column: no .cols and no #cardEditor in the work area: "
    + J({ cols: /class="cols"/.test(main1), editor: /id="cardEditor"/.test(main1) }));

  /* ---- ckw2: the order of the body ------------------------------------------------------------------------------------ */
  const order = at(html1, ['data-act="ce-tab"', 'data-f="title"', 'data-f="body"', 'data-f="note"', 'data-fold="category"',
    'data-fold="intents"', 'data-fold="next"', 'data-fold="keywords"', 'data-fold="shape"']);
  const foot = (/<div class="foot">([\s\S]*)<\/div>\s*$/.exec(html1) || [])[1] || "";
  const footOrder = at(foot, ['data-act="card-del"', 'data-act="card-dup"', 'data-act="card-retire"', 'class="tw-saved"', 'data-act="ce-done"']);
  const heads = {
    category: (/data-fold-v="category">([^<]*)</.exec(html1) || [])[1], keywords: /data-fold-v="keywords">/.test(html1),
    shape: (/data-fold-v="shape">([^<]*)</.exec(html1) || [])[1], next: (/data-fold-v="next">([^<]*)</.exec(html1) || [])[1] };
  check(rising(order) && heads.category === "Moorings" && heads.shape === "One reply" && heads.next === "none" && heads.keywords,
    "ckw2 the body runs tabs, Title, Reply, Note, then Category, Intents, Next cards, Keywords and Reply shape, each head saying"
    + " what it holds: " + J({ order, heads }));
  check(rising(footOrder),
    "ckw2b the foot runs Delete, Duplicate, Retire, the save line and Done: " + J(footOrder));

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
  const saved9 = (readJson(A.file).cards.find((c) => c.id === A.c2) || {}).title;
  check(!!saved9 && saved9.en === "Tide tables", "ckw9 a key in the window's title saves to the draft as the pane's did: " + J(saved9));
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

  /* ---- ckw19: an Escape a picker keeps ----------------------------------------------------------------------------------- */
  P.S.intentPick = { dir: A.dir, id: A.c1, q: "", at: 0, open: true };
  const esc19 = key("Escape");
  const kept19 = { win: !!win(), taken: esc19.stopped };
  P.S.intentPick = null;
  key("Escape"); await sleep(10);
  check(kept19.win && !kept19.taken && !win() && P.S.sel === null,
    "ckw19 an Escape with the card's intent picker open is the picker's and the window stays; the next Escape closes it: " + J(kept19));
  await press("pick", { "data-id": A.c1 });

  /* ---- ckw11: Done ------------------------------------------------------------------------------------------------------ */
  await press("ce-done");
  P.paint();
  check(!win() && P.S.sel === null && !modal() && !/class="pick sel/.test((get("rowHtml") ? get("rowHtml")(P.cardById(A.c1)) : "x sel")),
    "ckw11 Done closes the window, S.sel is cleared and the row loses its mark: " + J({ win: !!win(), sel: P.S.sel }));

  /* ---- ckw6: New card in new mode ----------------------------------------------------------------------------------- */
  const n6 = draftCards(A);
  focused.length = 0;
  await press("card-new");
  const html6 = card(), f10b = focused.slice();
  typeIn("#newCard", {}, "Slipway");
  typeIn("#newCardBody", {}, "The slipway opens at dawn.");
  check(P.S.cover === null && !!win() && W().id === null && /<h2 class="edw-t" id="edwT-card">New card<\/h2>/.test(html6)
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
  P.S.undo = null;
  key("Escape"); await sleep(0);
  const offered7 = { gone: !win(), undo: !!(P.S.undo && P.S.undo.eds), said: P.S.undo && P.S.undo.said };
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
        && !!win() && W().id === made.id && P.S.sel === made.id && /<h2 class="edw-t" id="edwT-card">Edit card<\/h2>/.test(card())
        && E().st.active && E().st.active.kind === "card" && !E().st.active.min,
    "ckw8 Create writes the card from the window and the window becomes that card's own, in hand: "
    + J({ made: made && { id: made.id, shelf: made.shelf }, win: win() && W().id }));
  await press("ce-done");
  await press("card-new");
  typeIn("#newCard", {}, "Crane");
  await press("ce-cancel");
  check(!win() && !(P.S.undo && P.S.undo.eds) && draftCards(A) === n6 + 1,
    "ckw7b Cancel on a new card closes it and keeps nothing: " + J({ win: !!win(), undo: !!(P.S.undo && P.S.undo.eds) }));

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
  const html14 = card();
  check(!!win() && W().id === A.c3 && !!W().folds && W().folds.category === true
        && /data-fold="category"[^>]*>[\s\S]*?aria-expanded="true"/.test(html14),
    "ckw14 a Jump to a finding on a card's category opens its window with the Category fold open: " + J({ win: win() && W().id, folds: win() && W().folds }));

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
  P.S.sel = A.c2;                                 /* the map's pick of another card, as paintPaths writes it */
  await press("eds-fab");                          /* A's window back, in hand */
  P.S.sel = A.c2;                                 /* a full paint on the map writes the map's card again */
  const field20 = node('[data-f="title"][data-l="en"]');
  field20.closest = (sel) => (sel === "#edw-card" ? node("#edw-card") : null);
  field20.attrs["data-f"] = "title"; field20.attrs["data-l"] = "en"; field20.value = "Berths at the quay";
  for (const capture of [true, false]) h.doc.heard.filter((x) => x.type === "input" && x.capture === capture).forEach((x) => x.fn({ target: field20 }));
  await get("flush")(); await sleep(0);
  const r20 = { a: titleOf(A.c1), b: titleOf(A.c2), sel: P.S.sel === A.c1 };
  check(r20.a === "Berths at the quay" && r20.b === bBefore && r20.sel,
    "ckw20 a key in the card window's title writes the card the window shows, though the map set S.sel to another: " + J(r20));

  /* ---- ckw20b: a deferred save, a paint inside its pause ----------------------------------------------------------------- */
  field20.value = "Berths at the far quay";
  for (const capture of [true, false]) h.doc.heard.filter((x) => x.type === "input" && x.capture === capture).forEach((x) => x.fn({ target: field20 }));
  P.S.section = "paths"; P.S.sel = A.c2;          /* the map's paint, inside the 350 ms pause */
  try { P.paint(); } catch (e) { /* the stand-in's map may not paint; S.sel is what the map leaves */ }
  P.S.sel = A.c2;
  await sleep(450); await get("flush")(); await sleep(0);
  const r20b = { a: titleOf(A.c1), b: titleOf(A.c2) };
  check(r20b.a === "Berths at the far quay" && r20b.b === bBefore,
    "ckw20b a key in A's title, a full paint inside the save's pause leaving S.sel at B: the save writes A, not B: " + J(r20b));

  /* ---- ckw20c: Retire in A's window, a paint inside the save that goes first ------------------------------------------------ */
  field20.value = "Berths, retired";
  for (const capture of [true, false]) h.doc.heard.filter((x) => x.type === "input" && x.capture === capture).forEach((x) => x.fn({ target: field20 }));
  const saveWas = known.saveCard;
  known.saveCard = async (...a) => { const r = await saveWas(...a); P.S.sel = A.c2; return r; };   /* a map paint while the save is out */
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
  P.S.undo = null; P.S.err = null;
  await press("card-new");
  typeIn("#newCard", {}, "Crane hire");
  await press("pick", { "data-id": A.c1 });
  const w22 = (k) => (E().win || {})[k] || {};
  const r22 = { id: w22("card").id, typed: (w22("card").staged || {}).newCard, other: w22("card-2").id, sel: P.S.sel, undo: !!(P.S.undo && P.S.undo.eds),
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
  keyIn("card", "Tides, both windows"); await get("flush")(); await sleep(0);
  keyIn("card-2", "Berths, both windows"); await get("flush")(); await sleep(0);
  const own26 = { c2: titleIn(A.c2), c1: titleIn(A.c1) };
  keyIn("card-2", "Berths, the second window");
  P.S.sel = A.c2;                                                       /* a paint inside the pause, the first window's card in hand */
  try { P.paint(); } catch (e) { /* what the paint leaves in S.sel is what this asks */ }
  P.S.sel = A.c2;
  await sleep(450); await get("flush")(); await sleep(0);
  const late26 = { c2: titleIn(A.c2), c1: titleIn(A.c1) };
  P.S.sel = A.c2;
  clickIn("card-2");                                                    /* Retire pressed in the second window */
  await press("card-retire"); await sleep(10);
  const ret26 = { c1: !!(readJson(A.file).cards.find((c) => c.id === A.c1) || {}).retired, c2: !!(readJson(A.file).cards.find((c) => c.id === A.c2) || {}).retired };
  P.S.sel = A.c1; await press("card-restore"); await sleep(10);
  check(J(keys26) === J(["card:" + A.c2, "card-2:" + A.c1]) && own26.c2 === "Tides, both windows" && own26.c1 === "Berths, both windows"
        && late26.c1 === "Berths, the second window" && late26.c2 === "Tides, both windows" && ret26.c1 && !ret26.c2,
    "ckw26 two card windows each write to their own card, a deferred save and an act included: " + J({ keys26, own26, late26, ret26 }));

  /* ---- ckw27: side by side and stacked, by width ------------------------------------------------------------------------- */
  const place = (Wd) => { sb.innerWidth = Wd; sb.heardWindow.filter((x) => x.type === "resize" && /edPlace/.test(String(x.fn))).forEach((x) => x.fn()); };
  const keyLay = () => lay().mode + ": " + lay().items.map((i) => i.key + " " + i.x + " " + i.y + (i.scale !== 1 ? " s" + i.scale : "")).sort().join(", ");
  clickIn("card-2");
  const elLay = () => ["card", "card-2"].map((k) => { const n = node("#edw-" + k); return k + " " + (n.hidden ? "hidden" : n.style.left + " " + n.style.top); }).join(", ");
  const at27 = {}, el27 = {};
  for (const Wd of [900, 1280, 1440]) { place(Wd); at27[Wd] = keyLay(); el27[Wd] = elLay(); }
  place(1280);
  check(at27[1280] === "row: card 68 190, card-2 652 190" && at27[1440] === "row: card 148 190, card-2 732 190"
        && at27[900] === "stack: card 170 48 s0.97, card-2 170 82"
        && el27[1280] === "card 68px 190px, card-2 652px 190px" && el27[1440] === "card 148px 190px, card-2 732px 190px"
        && el27[900] === "card 170px 48px, card-2 170px 82px",
    "ckw27 two card windows side by side at 1280 and 1440, stacked at 900 with the one in hand in front, each window where its key"
    + " stands: " + J({ at27, el27 }));

  /* ---- ckw28: minimise, the button, the count and the unsaved mark per window --------------------------------------------- */
  const fabNode = node("#discEds");
  const count = () => (/<b class="eb" aria-hidden="true">(\d*)<\/b>/.exec(fabNode.innerHTML) || [])[1] || "";
  known.changedSince = async () => ({ error: null, cards: [{ k: "c", id: A.c1 }, { k: "c", id: A.c2 }], intents: [], categories: [] });
  P.__set("edChanged", { dir: "", stamp: "", ids: new Set(), asking: false });
  P.paint(); await sleep(10); P.paint();
  await press("ed-min", { "data-k": "card-2" });
  const one28 = { count: count(), alone: lay().mode, hidden: node("#edw-card-2").hidden, first: node("#edw-card").hidden === false,
    chg: /unpublished: 1/.test(fabNode.innerHTML) };
  await press("ed-min", { "data-k": "card" });
  const two28 = { count: count(), rest: E().st.rest, chg: /unpublished: 2/.test(fabNode.innerHTML) };
  await press("eds-fab");
  const show28 = { mode: lay().mode, keys: lay().items.map((i) => i.key).sort() };
  key("1");
  const back28 = { show: E().st.show, active: E().st.active && E().st.active.key, min: E().st.wins.filter((r) => r.min).map((r) => r.key) };
  delete known.changedSince;
  P.__set("edChanged", { dir: "", stamp: "", ids: new Set(), asking: false });
  await press("card-new");
  typeIn("#newCard", {}, "Ferry times");
  await press("ed-min", { "data-k": "card-3" });
  const dirty28 = { recs: E().st.wins.filter((r) => r.dirty).map((r) => r.key), title: fabNode.title };
  check(one28.count === "1" && one28.alone === "alone" && one28.hidden && one28.first && one28.chg && two28.count === "2" && two28.rest && two28.chg
        && show28.mode === "show" && J(show28.keys) === J(["card", "card-2"]) && !back28.show && back28.active === "card" && J(back28.min) === J(["card-2"])
        && J(dirty28.recs) === J(["card-3"]) && / Its unsaved changes are kept|Unsaved changes in them are kept/.test(dirty28.title),
    "ckw28 each window minimises alone, the button counts 1 then 2, the showcase holds both and a digit brings one back, unpublished: N"
    + " counts the minimised windows' cards, and only the new card's window is unsaved: " + J({ one28, two28, show28, back28, dirty28 }));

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
  P.S.undo = null;
  await press("pick", { "data-id": slip });
  const shown30 = () => E().st.wins.filter((r) => !r.min).map((r) => r.key).sort();
  const r30 = { wins: E().st.wins.map((r) => r.key + ":" + r.id).sort(), shown: shown30(), count: count(), undo: !!(P.S.undo && P.S.undo.eds) };
  await press("eds-fab");                                               /* the one minimised comes back */
  const back30 = { shown: shown30(), active: E().st.active && E().st.active.key, typed: ((E().win["card-3"] || {}).staged || {}).newCard, count: count() };
  check(!!slip && J(r30.wins) === J(["card-2:" + A.c1, "card-3:new", "card-4:" + slip, "card:" + A.c2]) && J(r30.shown) === J(["card", "card-2", "card-4"])
        && r30.count === "1" && !r30.undo && J(back30.shown) === J(["card", "card-3", "card-4"]) && back30.active === "card-3"
        && back30.typed === "Ferry times" && back30.count === "1",
    "ckw30 a fourth window puts the least recently used on the button, never closed, and brought back it has its typing: " + J({ r30, back30 }));
  await press("ed-x", { "data-k": "card-3" });     /* the new card's X: its typing to the Undo bar */
  await press("eds-fab");                          /* card-2 back, then its Done */
  await press("ed-x", { "data-k": "card-2" });
  P.S.undo = null;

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
  const r32 = { one: bodyOf(B.c1), two: bodyOf(B.c2) };
  check(/Then B one, kept\./.test(r32.one) && /Then B two\./.test(r32.two) && !/kept/.test(r32.two),
    "ckw32 a reply typed in the first window of two shaped cards, the second drawn after it, is saved to the first card: " + J(r32));
  for (let i = 0; i < 6 && E().st.wins.length; i++) await press("ed-x", { "data-k": E().st.active.key });
  P.landOn(await opened(A)); P.S.section = "cards"; P.paint();

  /* ---- ckw33: a fourth window with typing in two new ones -------------------------------------------------------------------- */
  P.S.undo = null; P.S.err = null;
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
    undo: !!(P.S.undo && P.S.undo.eds) };
  check(J(r33.wins) === J(["card:" + A.c1 + ":min", "category-2:" + A.shelf2, "category:new", "intent:new"]) && r33.active === "category-2"
        && J(after33.wins) === J(r33.wins) && (after33.intent || {}).en === "asking about the slipway" && (after33.category || {}).en === "Slipways"
        && !after33.undo,
    "ckw33 a saved category opened beside a card and two new entries puts the card's window on the button, nothing closed or"
    + " reopened, the typing kept, the window opened in hand: " + J({ r33, after33 }));
  for (let i = 0; i < 6 && E().st.wins.some((r) => r.min); i++) { if (E().st.show) key("1"); else await press("eds-fab"); }
  key("Escape", { repeat: true }); P.S.undo = null; P.S.tagWin = null;

  /* ---- ckw34: Mark as a commitment from the margin, in the second window ---------------------------------------------------- */
  await press("pick", { "data-id": A.c2 }); await press("pick", { "data-id": A.c1 });
  const ticks34 = [], commitsWas = P.ACTS.commits;
  P.ACTS.commits = (el) => { ticks34.push(el && el.__sel); };
  const c34 = P.cardById(A.c1), had34 = c34.commits;
  c34.commits = false;
  try { P.ACTS["mg-mark"](); } catch (e) { ticks34.push("threw " + e.message); }
  P.ACTS.commits = commitsWas; c34.commits = had34;
  check(P.S.sel === A.c1 && J(ticks34) === J(['#edw-card-2 #cardCommit [data-act="commits"]']),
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

  /* ---- ckw16: never both modal ------------------------------------------------------------------------------------------- */
  check(coverUp.cover === "lang" && !coverUp.modal && both.length === 0,
    "ckw16 S.cover and the host were never modal at once, at every step of this leg, a language cover over the card's window among them: "
    + J({ coverUp, both }));

  /* ---- plants -------------------------------------------------------------------------------------------------------- */
  copyPlants({
    root: ROOT, self: SELF, label: "card-window", onlyVar: "CARD_WINDOW_ONLY", check, skip,
    plants: [
      { mark: "ckw-pick", leg: "ckw1", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ckw-order", leg: "ckw2", rel: "ui/app.js", line: "    const order = [\"shape\", \"category\", \"intents\", \"next\", \"keywords\"];" },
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
      { mark: "ckw-tab-keep", leg: "ckw12", rel: "ui/app.js", line: "      eds: null," },
      { mark: "ckw-gone", leg: "ckw15b", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ckw-cover-modal", leg: "ckw16", rel: "ui/app.js", line: "    return edsUp() && (e.st.show || (!e.st.rest && EDS.showing(e.st).length > 0));" },
      { mark: "ckw-enter", leg: "ckw18", rel: "ui/app.js", line: "    const dlg = t.closest && t.closest(\"#dlg\");" },
      { mark: "ckw-rebind", leg: "ckw20", rel: "ui/app.js", line: "    void 0;" },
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
      { mark: "zk-spare", leg: "ckw30", rel: "ui/app.js", line: "      const lru = e.st.hist.filter((r) => !r.min && r !== e.st.active).pop();" },
      { mark: "zk-step", leg: "ckw31", rel: "ui/app.js", line: "        const k = ceInto(to);" },
      { mark: "zk-shelf", leg: "ckw33", rel: "ui/app.js", line: "    void 0;" },
      { mark: "zk-mg-mark", leg: "ckw34", rel: "ui/app.js", line: "      const c = cardById(S.sel), box = document.querySelector('#cardCommit [data-act=\"commits\"]');" },
      { mark: "zk-draw-focus", leg: "ckw35", rel: "ui/app.js", line: "    const back = atId && typeof document.getElementById === \"function\" ? document.getElementById(atId) : null;" },
      { mark: "zk-way-in", leg: "ckw36", rel: "ui/app.js", line: "    const back = edDeskFocus && edDeskFocus.isConnected ? edDeskFocus : null;" },
      { mark: "zk-rp", leg: "ckw32", rel: "ui/app.js", line: "    const rpCard = rpAt != null && rpAt !== \"\" && S.sel ? cardById(S.sel) : null, rpOf = S.rp && S.rp.id === S.sel ? S.rp : null;" },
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
