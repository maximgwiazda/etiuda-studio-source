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
 *   ckw5   another row's pick takes the same window (one card window), S.sel following; minimised, a pick of its card
 *          brings it back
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
 *   ckw22  while a new card holds typing, a row pick is refused: the new card's window comes forward with its typing and says
 *          why, nothing goes to an Undo (an interim rule, until the windows are keyed by entry)
 *   ckw23  the tab's X over a minimised new card with typing keeps the tab and brings the window forward
 *   ckw24  a short Escape closes the card window though a model's job is drafting for another card
 *   ckw25  after Prev or Next, Done hands the keyboard back to the row of the card the arrows landed on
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
const EXPECTED = 56;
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
  ["intent", "category", "card"].forEach((k) => { node("#edw-" + k).offsetHeight = 500; });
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

  /* ---- ckw5: one card window ------------------------------------------------------------------------------------------ */
  await press("pick", { "data-id": A.c2 });
  const after5 = { kinds: E().st.wins.map((r) => r.kind + ":" + r.id), sel: P.S.sel, head: /Tides/.test(card()) };
  await press("ed-min", { "data-k": "card" });
  const min5 = { rest: E().st.rest, hidden: node("#edw-card").hidden };
  await press("pick", { "data-id": A.c2 });
  check(J(after5.kinds) === J(["card:" + A.c2]) && after5.sel === A.c2 && after5.head && min5.rest && min5.hidden
        && !E().st.rest && !E().st.active.min && node("#edw-card").hidden === false,
    "ckw5 another pick takes the one card window, S.sel following; minimised, a pick of its card brings it back: " + J({ after5, min5 }));

  /* ---- ckw9: a key saves -------------------------------------------------------------------------------------------------- */
  typeIn('[data-f="title"][data-l="en"]', { "data-f": "title", "data-l": "en" }, "Tide tables");
  await get("flush")(); await sleep(0);
  const saved9 = (readJson(A.file).cards.find((c) => c.id === A.c2) || {}).title;
  check(!!saved9 && saved9.en === "Tide tables", "ckw9 a key in the window's title saves to the draft as the pane's did: " + J(saved9));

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
  P.S.undo = null; P.S.err = null;
  await press("card-new");
  typeIn("#newCard", {}, "Crane hire");
  await press("pick", { "data-id": A.c1 });
  const r22 = { id: W().id, typed: (W().staged || {}).newCard, sel: P.S.sel, undo: !!(P.S.undo && P.S.undo.eds), said: P.S.err,
    shows: !!E().st.active && E().st.active.kind === "card" && !E().st.active.min };
  check(!!win() && r22.id === null && r22.typed === "Crane hire" && r22.sel === null && !r22.undo && r22.shows
        && P.errText() === "Create or cancel the new card first; its typing is kept here",
    "ckw22 while a new card holds typing a row pick is refused: the new card's window stays forward with its typing and says why: " + J(r22));
  P.S.err = null;

  /* ---- ckw23: the tab's X over a minimised new card ---------------------------------------------------------------------- */
  await press("ed-min", { "data-k": "card" });
  await press("close-tab", { "data-dir": A.dir }); await sleep(30);
  const r23 = { tab: P.S.tabs.some((t) => t.dir === A.dir), on: !!P.S.open && P.S.open.dir === A.dir, typed: (W().staged || {}).newCard,
    up: !!E().st.active && E().st.active.kind === "card" && !E().st.active.min && !E().st.rest };
  check(r23.tab && r23.on && r23.typed === "Crane hire" && r23.up,
    "ckw23 the tab's X over a minimised new card with typing keeps the tab and brings the window forward: " + J(r23));
  await press("ce-cancel"); P.S.err = null;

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
      { mark: "ckw-held", leg: "ckw22", rel: "ui/app.js", line: "    if (false) {" },
      { mark: "ckw-staged", leg: "ckw23", rel: "ui/app.js", line: "    if (w.kind === \"card\") return false;" },
      { mark: "ckw-esc-job", leg: "ckw24", rel: "ui/app.js", line: "        || true)" },
      { mark: "ckw-step-focus", leg: "ckw25", rel: "ui/app.js", line: "        void 0;" },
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
