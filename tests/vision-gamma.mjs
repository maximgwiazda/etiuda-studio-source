/* The designer's five vision ideas, as they paint and as they write (board 862): node tests/vision-gamma.mjs [--keep].
 * The page's own code runs on tests/page-stand-in.mjs against the real verbs and a real project, as tests/bulk-page.mjs
 * does: every leg reads markup, state and files, never layout, focus or motion. How the ideas look and move is the vendor's eye
 * on the preview. */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import * as Engine from "../src/engine.mjs";
import { DRAFT_FILE, archivedCatalog, editionsIn } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";

import { publishAt } from "./plain-publish.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "vision-gamma");
const EXPECTED = 56;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
const bytes = (dir) => fs.readFileSync(path.join(dir, DRAFT_FILE));
const draftOf = (dir) => JSON.parse(bytes(dir).toString("utf8"));
const text = (html) => String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").replace(/&#39;/g, "'").trim();
const count = (html, needle) => String(html).split(needle).length - 1;
const el = (attrs) => ({ getAttribute: (k) => (attrs[k] == null ? null : attrs[k]), setAttribute() {}, classList: { toggle() {}, add() {}, remove() {} } });

const VERBS = ["moveCards", "undoBulk", "saveCard", "cardHistory", "findPlaces", "replacePlaces", "retireCards", "deleteCards",
  "dismissLikely", "commitCards", "dismissMany", "changesSince", "undoChange", "publishPlan"];

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const made = await S.newProject(root, "Vision gamma", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const dir = made.dir;
  const shelf = {};
  for (const [k, en, pl] of [["del", "Delivery", "Dostawa"], ["ret", "Returns", "Zwroty"], ["ws", "Workshops", "Warsztaty"]])
    shelf[k] = (await S.addTag(dir, "shelf", { en, pl })).tag.id;
  const card = {};
  const LONG = "The parcel leaves the studio on the next working day and travels by courier. A refund goes back the way you paid.";
  for (const [k, sh, title, body] of [["a", "del", "Courier, what it costs", "Courier costs 18 zł in Poland."],
    ["b", "del", "Parcel on its way", LONG], ["c", "ret", "Return, one piece", "One piece can come back on its own."],
    ["d", "ret", "Refund, when it reaches you", "The refund leaves us within three days."]])
    card[k] = (await S.addCard(dir, shelf[sh], title, body)).card.id;

  const calls = [];
  const api = {};
  for (const k of VERBS) api[k] = (...a) => { calls.push(k); return wire(S[k](...a)); };
  const home = loadPage({ api, uiLang: "en" });
  const P = home.page;
  const open = await wire(S.openProject(dir));
  Object.assign(P.S, { open, screen: "project", section: "cards", lang: "en" });
  const mainHtml = () => home.node("#main").innerHTML;
  /* the stand-in answers every selector; the screens these legs paint hold no ".after" line */
  home.doc.absent = new Set(["#main .after, #dlg .after"]);

  /* ---- 1. SHELVES ------------------------------------------------------------------------------ */

  const cycle = [0, 1, 2, 6, 3, 7, 4];
  const looks = open.looks || {};
  check([shelf.del, shelf.ret, shelf.ws].every((id, i) => looks[id] && looks[id].hue === cycle[i] && /<path|<rect|<circle/.test(looks[id].icon)),
    "g1a the open carries each category's dress as a desk deals it, by its place among the shelves: hues "
    + JSON.stringify([shelf.del, shelf.ret, shelf.ws].map(id => looks[id] && looks[id].hue)));
  const L = Engine.catLooks();
  check(L.lookOf({ id: "t-x", hue: 6, icon: "gift" }, 0, "Delivery").hue === 6 && L.lookOf({ id: "t-x", hue: 5 }, 0, "Delivery").hue === 0
        && L.lookOf({ id: "t-x" }, 0, "Refunds") .icon === L.lookOf({ id: "t-y" }, 3, "Money back").icon,
    "g1b CONTROL: a hue the catalog declares is kept, a retired one is dealt again, and the drawing follows the name's hint");

  P.paintChrome();
  const chrome = home.node("#chrome").innerHTML;
  check(/data-act="cards-as" data-v="table"/.test(chrome) && /aria-label="View"/.test(chrome)
        && /role="radio" aria-checked="true"[^>]*data-act="cards-as" data-v="table"/.test(chrome) && /data-v="shelves" tabindex="0">Shelves</.test(chrome),
    "g1c the cards' chrome offers Table and Shelves, Table chosen: " + text(chrome).slice(0, 120));
  P.S.section = "intents"; P.paintChrome();
  check(!/data-act="cards-as"/.test(home.node("#chrome").innerHTML), "g1d CONTROL: another section's chrome does not");
  P.S.section = "cards";

  P.ACTS["cards-as"](el({ "data-v": "shelves" }));
  const sh = mainHtml();
  const order = [...sh.matchAll(/<section class="shelf[^"]*" data-shelf="([^"]+)" data-ec="(\d)"/g)].map(m => [m[1], +m[2]]);
  check(P.S.cardsAs === "shelves" && JSON.stringify(order.map(x => x[0])) === JSON.stringify([shelf.del, shelf.ret, shelf.ws])
        && order.every(([id, ec]) => ec === looks[id].hue) && count(sh, '<article class="tile') === 4,
    "g1e Shelves paints a shelf per category in the catalog's order, in each one's hue, with the 4 cards as tiles");
  check(/<section class="shelf folded" data-shelf="[^"]+" data-ec="\d" aria-label="Workshops">/.test(sh)
        && /class="cat-dot" data-ec="0"/.test(sh) && /data-act="row-pick" data-list="cards" data-id="[^"]+" data-ec="1"/.test(sh),
    /* moved: a tile is a row of Replies since the owner's notes of 16 December, chosen by a press (was data-act="pick") */
    "g1f the empty category is folded to its spine, each head wears the desk's dot, and a tile is a row of Replies in its shelf's hue");

  P.S.q = "refund"; P.paint();
  const found = mainHtml();
  check(count(found, '<article class="tile') === 2 && /<section class="shelf folded"[^>]*aria-label="Workshops"/.test(found)
        && !/<section class="shelf folded"[^>]*aria-label="Returns"/.test(found) && count(found, '<mark class="hit">') >= 3
        && /<p class="tile-b">A <mark class="hit">refund<\/mark> goes back the way you paid\.<\/p>/.test(found),
    "g1g a search keeps the tiles it finds, marks its word, and a word found far into a card shows its own sentence");
  check(/^Found:\s2\sreplies, in\s2\scategories\.$/.test(home.node("#said").textContent),
    "g1h and says what is left for the ear: " + home.node("#said").textContent);
  P.S.q = "";

  const before = bytes(dir);
  /* the journal as it stood before the act, read raw from changes.json and not through the list's filter, so a reversal
     joined into the act's entry (a delete and its undo) shows too: an Undo leaves it so (undoBulk is not journalled) */
  const listOf = async (d) => { try { return JSON.stringify(JSON.parse(fs.readFileSync(path.join(d, "changes.json"), "utf8")).list.map(e => e.n)); }
    catch (e) { return "none"; } };
  const journalWas = await listOf(dir);
  await P.shvMoveTo(card.a, shelf.ret);
  check(draftOf(dir).cards.find(c => c.id === card.a).shelf === shelf.ret && calls.includes("moveCards")
        && P.S.open.draft.cards.find(c => c.id === card.a).shelf === shelf.ret,
    "g1i a tile carried to Returns moves the card there, in the file and in the page");
  P.paintUndo();
  check(/^Moved “Courier, what it costs” to “Returns”\.$/.test(P.S.undo && P.S.undo.said) && /Undo/.test(home.node("#undo").innerHTML)
        && home.node("#said").textContent === P.S.undo.said,
    "g1j the undo bar says which card went where and offers Undo, and the line is said: " + (P.S.undo && P.S.undo.said));
  await P.ACTS["card-undo"]();
  const journalNow = await listOf(dir);
  check(Buffer.compare(bytes(dir), before) === 0 && journalNow === journalWas,
    "g1k one Undo puts the file back byte for byte, and the Changes list as it was: " + journalWas + " then " + journalNow);

  const Q = loadPage({ api, uiLang: "pl" }).page;
  Object.assign(Q.S, { open: await wire(S.openProject(dir)), screen: "project", section: "cards", lang: "pl", cardsAs: "shelves" });
  await Q.shvMoveTo(card.c, shelf.del);
  check(/^Przeniesiono odpowiedź „Return, one piece” do kategorii „Delivery”\.$/.test(Q.S.undo && Q.S.undo.said),
    "g1l in Polish the line is the copywriter's: " + (Q.S.undo && Q.S.undo.said));
  await Q.ACTS["card-undo"]();

  /* ---- 2. IN THE MARGIN ------------------------------------------------------------------------ */

  /* a project of its own, so that its two findings are the only ones */
  const dir2 = (await S.newProject(root, "Margin", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
  const del2 = (await S.addTag(dir2, "shelf", { en: "Delivery", pl: "Dostawa" })).tag.id;
  card.e = (await S.addCard(dir2, del2, "Replacement, on its way", "Thank you for waiting. We will send you a replacement today, as promised.")).card.id;
  card.f = (await S.addCard(dir2, del2, "Postage back", "The postage is on its way back.")).card.id;
  await S.saveCard(dir2, card.f, { body: { pl: "Koszt przesyłki zwrócę jeszcze dziś." } });
  Object.assign(P.S, { open: await wire(S.openProject(dir2)), section: "cards", lang: "en", cardsAs: "table", sel: card.e, q: "" });
  const sugE = P.S.open.likely[card.e];
  P.paint();
  /* MOVED (board 1018, H): the open card's editor is its window over the table, read there where these legs read #main, and the
     finding's language off screen is the window's other tab. Was: g2a to g2d read from #main, g2c with the toolbar's S.lang "pl";
     the sentences are unchanged. */
  const winHtml = () => home.node("#edw-card").innerHTML;
  /* a card the walk reaches has a window of its own, the card in hand's window stays with its card */
  const winOf = (id) => { const w = P.__get("edsHere")().win, k = Object.keys(w).find((v) => w[v].id === id); return k ? home.node("#edw-" + k).innerHTML : ""; };
  const ed = winHtml();
  /** A press in the window that shows card `id`, as its own foot's button is pressed (Save, Cancel). */
  const pressIn = async (act, id) => {
    const w = P.__get("edsHere")().win, k = Object.keys(w).find((v) => w[v].id === id);
    await P.ACTS[act]({ getAttribute: () => null, closest: (sel) => (sel === ".edw" && k ? { getAttribute: (a) => (a === "data-wk" ? k : null) } : null) });
  };
  check(!!sugE && sugE.lang === "en" && /<div class="mg-field"><div class="mg-mirror" aria-hidden="true">Thank you for waiting\. <span class="mg-w">We<\/span> <span class="mg-w">will<\/span>/.test(ed)
        && /<textarea class="ta tall" data-f="body" data-l="en" aria-description="Checks: “We will send you a replacement today” reads like a commitment\.">/.test(ed),
    "g2a the open card's English box carries the phrase under a wave in its mirror, and says it to the ear");
  const bubE = (/<div class="bub mg-bub"[\s\S]*?<\/div><\/div>/.exec(ed) || [""])[0];
  check(text(bubE).startsWith("Reads like " + P.ruleSaid(sugE.kind) + ". If the reply commits the firm, mark it, and desks show it with a stamp.")
        && /data-act="mg-mark"/.test(bubE) && /data-act="mg-not"/.test(bubE) && /1\sof\s2 · <kbd>F8<\/kbd>: next/.test(bubE)
        && !/id="cardLikely"/.test(ed),
    "g2b the bubble under the box names the kind, offers both answers and the walk (1 of 2), and the commitment box no longer says it: " + text(bubE));
  /* the finding's language off screen is the window's other tab (moved, board 1018 H: was the toolbar's S.lang) */
  P.ACTS["ce-tab"]({ getAttribute: () => "pl" });
  /* With no Checks section the off-screen language is marked on its tab, as every finding is where its fix is. */
  check(!/class="bub mg-bub"/.test(winHtml()) && /class="[^"]*ck-tab[^"]*"[^>]*data-v="en"/.test(winHtml()) && !/id="cardLikely"/.test(winHtml()),
    "g2c CONTROL: with the finding's language off screen no bubble is drawn, and that language's tab carries the wave");
  P.ACTS["ce-tab"]({ getAttribute: () => "en" });

  /* F8 under the places overlay is the overlay's: the walk stays where it is (the test architect's read of vision-alpha) */
  const selWas = P.S.sel, placesWere = P.S.places;
  P.S.places = { list: [] };
  P.mgKey({ key: "F8", preventDefault() {} });
  const underPlaces = P.S.sel;
  P.S.places = placesWere;
  check(underPlaces === selWas, "g2h F8 under the places overlay walks nothing: " + JSON.stringify([selWas === card.e, underPlaces === card.e]));
  P.mgKey({ key: "F8", preventDefault() {} });
  check(P.S.sel === card.f && P.S.lang === "pl" && /^Finding\s2\sof\s2:\s“Postage back”, Polish text\.$/.test(home.node("#said").textContent)
        && /class="bub mg-bub"/.test(winOf(card.f)) && /<span class="mg-w">zwrócę<\/span>/.test(winOf(card.f)),
    "g2d F8 opens the next finding's card in its language, Polish, draws its wave and says where it is: " + home.node("#said").textContent);
  P.ACTS["mg-mark"]();
  /* moved: the mark is the card window's, held until its Save, as the desk's editor holds its flags */
  await P.flush();
  const heldMark = draftOf(dir2).cards.find(c => c.id === card.f).commits;
  await pressIn("ce-save", card.f);
  await P.flush();
  check(!heldMark && draftOf(dir2).cards.find(c => c.id === card.f).commits === true && /^Marked as a commitment\. Still to answer:\s1\. F8: next$/.test(P.S.mgDone.said)
        && /<p class="mg-said" id="mgBub">/.test(P.mgSlot(P.S.open.draft.cards.find(c => c.id === card.f), "pl")),
    "g2e Mark as a commitment, then the window's Save, ticks the card's own commitment in the file, and the bubble folds to a line: " + P.S.mgDone.said);

  P.S.sel = card.e; P.S.lang = "en"; P.paint();
  const draftBefore = bytes(dir2);
  const notesOf = (d) => JSON.parse(fs.readFileSync(path.join(d, "project.json"), "utf8")).notPromises || {};
  await P.ACTS["mg-not"]();
  /* moved: held by the card window until its Save, as Mark is */
  const heldNot = { note: notesOf(dir2)[card.e] || null, page: !!P.S.open.likely[card.e], said: P.S.mgDone.said };
  await pressIn("ce-save", card.e);
  await P.flush();
  const notes = notesOf(dir2);
  check(!heldNot.note && heldNot.page && notes[card.e] === sugE.phrase && Buffer.compare(bytes(dir2), draftBefore) === 0
        && heldNot.said === "Every finding is answered." && !P.S.open.likely[card.e],
    "g2f Not a commitment, held by the window until its Save, is then the project's own dismissal, the catalog untouched, and with none"
    + " left the line says so: " + JSON.stringify(heldNot));

  /* g2i: Cancel means Cancel for both answers: the window's Mark and its Not a commitment leave the file, the project and the page's
     finding as they were */
  const dir4 = (await S.newProject(root, "Margin cancelled", [{ code: "en", name: "English" }])).dir;
  const del4 = (await S.addTag(dir4, "shelf", { en: "Delivery" })).tag.id;
  const c4 = (await S.addCard(dir4, del4, "Replacement, today", "We will send you a replacement today.")).card.id;
  Object.assign(P.S, { open: await wire(S.openProject(dir4)), section: "cards", lang: "en", cardsAs: "table", sel: c4, q: "" });
  P.paint();
  const sug4 = !!P.S.open.likely[c4];
  P.ACTS["mg-mark"]();
  await pressIn("ce-cancel", c4); await P.flush();
  const afterMark = { commits: !!draftOf(dir4).cards.find(c => c.id === c4).commits, page: !!P.S.open.likely[c4] };
  P.S.undo = null; P.S.sel = c4; P.paint();
  await P.ACTS["mg-not"]();
  await pressIn("ce-cancel", c4); await P.flush();
  const afterNot = { note: notesOf(dir4)[c4] || null, page: !!P.S.open.likely[c4] };
  check(sug4 && !afterMark.commits && afterMark.page && !afterNot.note && afterNot.page,
    "g2i Cancel after Mark as a commitment, and after Not a commitment, leaves the file, the project and the finding as they were: "
    + JSON.stringify({ sug4, afterMark, afterNot }));

  const QP = loadPage({ api, uiLang: "pl" }).page;
  await S.saveCard(dir2, card.f, { commits: false });
  Object.assign(QP.S, { open: await wire(S.openProject(dir2)), screen: "project", section: "cards", lang: "pl", sel: card.f });
  QP.paint();
  const qb = QP.mgSlot(QP.S.open.draft.cards.find(c => c.id === card.f), "pl");
  check(text(qb).startsWith("Brzmi jak " + QP.ruleSaid(QP.S.open.likely[card.f].kind) + ". Jeśli odpowiedź zobowiązuje firmę")
        && /1\sz\s1 · <kbd>F8<\/kbd>: następna/.test(qb),
    "g2g in Polish the bubble is the copywriter's: " + text(qb).slice(0, 90));

  /* ---- 3. THE TWO VERBS REVIEW'S APPLY CALLS FOR LIKELY COMMITMENTS ------------------------------ */

  const wires = [["commitCards", "studio:cards-commit"], ["dismissMany", "studio:cards-not-promise"]];
  const mainJs = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"), pre2 = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
  check(wires.every(([v, ch]) => typeof S[v] === "function" && new RegExp('^answer\\("' + ch + '"[^\\n]*\\n\\s*(const[^\\n]*\\n\\s*)?return thread\\.call\\("' + v + '"', "m").test(mainJs)
        && new RegExp("^  " + v + ": [^\\n]*\\n?[^\\n]*ipcRenderer\\.invoke\\(\"" + ch + "\"", "m").test(pre2)),
    "g3i both verbs are wired end to end: src/studio.mjs, a channel in shell/main.js through answer(), and the preload's bridge");

  /* ---- 4. THE TRAY ----------------------------------------------------------------------------- */

  Object.assign(P.S, { open: await wire(S.openProject(dir)), screen: "project", section: "cards", lang: "en", cardsAs: "table", sel: null,
    q: "", find: null, ticks: new Set(), tickAt: null, undo: null });
  P.paint();
  P.ACTS.tick(el({ "data-id": card.d }));
  P.ACTS.tick(el({ "data-id": card.a }));
  const bar4 = () => home.node("#bulk").innerHTML;
  const chips4 = () => [...bar4().matchAll(/<span class="tray-chip" data-id="([^"]+)"><svg class="cat-dot" data-ec="(\d)"/g)].map(m => [m[1], +m[2]]);
  check(/^<div class="tr-top"><b title="Shift\+click ticks a range"><span class="tr-n">2<\/span>\sreplies ticked<\/b>/.test(bar4())
        && JSON.stringify(chips4()) === JSON.stringify([[card.d, looks[shelf.ret].hue], [card.a, looks[shelf.del].hue]])
        && /aria-label="Untick “Courier, what it costs”"/.test(bar4()) && /data-act="tray-replace"/.test(bar4())
        && /Kept through searches/.test(bar4()) && /data-act="bulk-untick">Untick all</.test(bar4()),
    "g4a the tray names the ticked cards in the order ticked, each in its category's dress with its own cross, and says they are kept");
  check(/^Ticked “Courier, what it costs”\. Ticked in all:\s2\.$/.test(home.node("#said").textContent),
    "g4b a tick is said with the count: " + home.node("#said").textContent);
  P.S.q = "refund"; P.paint();
  check(P.S.ticks.size === 2 && chips4().length === 2 && !P.visibleCards().some(c => c.id === card.a),
    "g4c CONTROL: a search that hides a ticked card keeps it ticked and in the tray");
  P.S.q = ""; P.paint();
  P.ACTS.tick(el({ "data-id": card.c }));
  P.ACTS["tray-out"](el({ "data-id": card.c }));
  check(P.S.ticks.size === 2 && !P.S.ticks.has(card.c) && !chips4().some(x => x[0] === card.c),
    "g4d a chip's cross unticks that card and no other");

  await P.onTicked((d, ids) => api.moveCards(d, ids, shelf.ws), true);
  check(draftOf(dir).cards.filter(c => c.shelf === shelf.ws).map(c => c.id).sort().join() === [card.a, card.d].sort().join()
        && P.S.ticks.size === 2 && chips4().every(x => x[1] === looks[shelf.ws].hue),
    "g4e Move moves the tray's cards and keeps them in the tray, each chip now in its new category's dress");

  P.ACTS["tray-replace"]();
  P.S.q = "refund"; P.paintChrome(); P.paintMain();
  for (let i = 0; i < 1250 && !(P.S.find && P.S.find.rows); i++) await new Promise(r => setTimeout(r, 20));
  const strip4 = mainHtml();
  check(P.S.find && P.S.find.scope && P.S.find.scope.size === 2 && /placeholder="Find in the ticked replies"/.test(home.node("#chrome").innerHTML)
        && /<span class="chip tr-scope">Ticked:\s2\sreplies<\/span>/.test(strip4)
        && /^2\splaces in\s1\sof the\s2\sticked replies$/.test(P.findSaid(P.findCounts()))
        && count(P.findTable(), 'data-act="find-tick" data-key=') === 1,
    "g4f Replace in these is find and replace bounded to the tray: its scope said, its count, one row though the word stands in an unticked card too: "
    + P.findSaid(P.findCounts()) + "; rows " + (P.S.find && P.S.find.rows ? P.S.find.rows.length : "none")
    + "; scope " + !!(P.S.find && P.S.find.scope));
  P.S.find.to = "repayment";
  await P.ACTS["find-do"]();
  const after4 = draftOf(dir).cards;
  check(/repayment leaves us/.test(after4.find(c => c.id === card.d).body.en) && /A refund goes back/.test(after4.find(c => c.id === card.b).body.en)
        && P.S.ticks.size === 2,
    "g4g the replace writes the ticked card and leaves the unticked one as it was, the tray still holding its two");

  /* ---- 5. SINCE THE LAST EDITION, IN THE PUBLISH WINDOW ------------------------------------------ */

  const dir5 = (await S.newProject(root, "Since", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
  const s5a = (await S.addTag(dir5, "shelf", { en: "Delivery", pl: "Dostawa" })).tag.id;
  const s5b = (await S.addTag(dir5, "shelf", { en: "Returns", pl: "Zwroty" })).tag.id;
  const c5 = {};
  for (const [key, title, body] of [["a", "Parcel today", "The parcel goes today."], ["b", "Parcel back", "A parcel comes back to us."],
    ["c", "Opening hours", "We are open until six."]])
    c5[key] = (await S.addCard(dir5, s5a, title, body)).card.id;
  const share5 = path.join(SCRATCH, "share5");
  fs.mkdirSync(share5, { recursive: true });
  await publishAt(S, dir5, share5, { notes: "first" });
  /* An edition an older Studio published carries the mark it stamped; this one is put back the way that Studio wrote it. */
  const edition5 = editionsIn(dir5).slice(-1)[0], at5 = path.join(dir5, "archive", edition5, "catalog.ec");
  const older5 = JSON.parse(fs.readFileSync(at5, "utf8"));
  older5.evaluation = "evaluation";
  fs.writeFileSync(at5, JSON.stringify(older5, null, 1) + "\n");
  const marked5 = archivedCatalog(dir5, edition5);
  const since5 = await S.changesSince(dir5);
  check(marked5.evaluation === "evaluation" && !("evaluation" in draftOf(dir5)) && since5.list.length === 0,
    "g5q a draft compared with an edition an older Studio stamped with its evaluation mark, of the same content, is the same: mark "
    + JSON.stringify(marked5.evaluation) + ", " + since5.list.length + " change(s)");
  const H = loadPage({ api, uiLang: "en" });
  H.doc.absent = new Set(["#main .after, #dlg .after"]);
  const V = H.page;
  /* The publish window over the catalog as it now stands, on a team, its counts and its list read from it. */
  const pw = async (Vp, d) => {
    Object.assign(Vp.S, { open: await wire(S.openProject(d)), screen: "project", section: "cards", lang: "en", cover: null, err: null });
    Vp.S.open.project.sealedTeam = "t-0123456789abcdef";
    await Vp.ACTS.publish();
  };
  const dlg = () => H.node("#dlg").innerHTML;
  const keysOf = (h) => [...String(h).matchAll(/data-act="pr-count" data-k="([a-z])"/g)].map(m => m[1]).join("");
  await pw(V, dir5);
  check(V.S.cover === "publish" && keysOf(dlg()) === "" && V.S.chg.list.length === 0 && !/data-v="changes"/.test(H.node("#rail").innerHTML),
    "g5a after a publish the publish window's counts open no list, the draft being the edition, and the catalog's list has no Changes row");

  await S.saveCard(dir5, c5.c, { body: { en: "We are open until seven." } });
  await S.saveCard(dir5, c5.c, { body: { en: "We are open until seven on weekdays." } });
  await S.saveCard(dir5, c5.a, { body: { en: "The parcel goes today, by courier." } });
  await S.replacePlaces(dir5, { find: "parcel", replace: "package", whole: true }, [c5.a, c5.b]);
  await S.moveCards(dir5, [c5.b], s5b);
  await pw(V, dir5);
  const lines = () => V.S.chg.list.map(e => V.chgLine(e)).map(l => l.line + (l.size ? " | " + l.size : ""));
  check(JSON.stringify(lines()) === JSON.stringify(["Moved to “Returns”:\u00a01\u00a0reply.", "Replaced “parcel” with “package” | 4\u00a0places in\u00a02\u00a0replies",
          "Edited the English of “Parcel today” | 3\u00a0words", "Edited the English of “Opening hours” | 3\u00a0words"])
        && V.S.open.changes === 4 && keysOf(dlg()) === "c",
    "g5b the window's list holds four changes newest first, two saves of one card's text as one, each with its size, under its count"
    + " of replies changed: " + JSON.stringify(lines()));

  const nOf = (re) => (V.S.chg.list.find(e => re.test(V.chgLine(e).line)) || {}).n;
  await V.ACTS["pr-undo"](el({ "data-n": String(nOf(/Opening hours/)) }));
  const d5 = draftOf(dir5), byId = (d, id) => d.cards.find(c => c.id === id);
  check(byId(d5, c5.c).body.en === "We are open until six." && byId(d5, c5.b).shelf === s5b && /package/.test(byId(d5, c5.b).body.en)
        && V.S.chg.list.length === 3 && /^Undone: Edited the English of “Opening hours”$/.test(H.node("#said").textContent) && V.S.cover === "publish",
    "g5c the oldest change undone on its own from the window: its card's text is back and every newer change stands: " + H.node("#said").textContent);
  const before5 = bytes(dir5);
  await V.ACTS["pr-undo"](el({ "data-n": String(nOf(/Parcel today/)) }));
  check(Buffer.compare(bytes(dir5), before5) === 0 && /has changed since/.test(V.errText ? V.errText() : String(V.S.err)),
    "g5d CONTROL: a change whose card has changed since is refused, the file as it was: " + (V.errText ? V.errText() : ""));
  V.S.err = null;

  const nRep = nOf(/^Replaced/);
  V.ACTS["pr-count"](el({ "data-k": "c" }));
  check(count(dlg(), 'data-act="pr-spot"') === 4 && /<del>parcel<\/del><ins>package<\/ins>/.test(dlg()),
    "g5e the replace's places stand in the list, each struck and written, each with Undo here");
  await V.ACTS["pr-spot"](el({ "data-n": String(nRep), "data-i": "1" }));
  const d5b = draftOf(dir5);
  check(/The parcel goes today/.test(byId(d5b, c5.a).body.en) && byId(d5b, c5.a).title.en === "package today" && /package/.test(byId(d5b, c5.b).body.en)
        && count(dlg(), 'data-act="pr-spot"') === 3 && /<span class="tm">undone<\/span>/.test(dlg()),
    "g5f Undo here puts back that one place and leaves the other three: " + byId(d5b, c5.a).title.en + " / " + byId(d5b, c5.a).body.en);

  const raw = JSON.parse(bytes(dir5).toString("utf8"));
  raw.cards.find(c => c.id === c5.c).body.en = "We are open until five.";
  fs.writeFileSync(path.join(dir5, DRAFT_FILE), JSON.stringify(raw, null, 2));
  await pw(V, dir5);
  check(lines().indexOf("Edited the English of “Opening hours” | 1\u00a0word") >= 0,
    "g5g a card changed outside Studio is found against the last edition and listed as a change of its own");
  await V.ACTS["pr-undo"](el({ "data-n": String(nOf(/Opening hours/)) }));
  check(byId(draftOf(dir5), c5.c).body.en === "We are open until six.", "g5h and undoing it puts back the edition's words");

  await publishAt(S, dir5, share5, { notes: "second" });
  await pw(V, dir5);
  check(keysOf(dlg()) === "" && V.S.open.changes === 0, "g5i a publish starts the list again");

  const wires5 = [["changesSince", "studio:changes"], ["undoChange", "studio:change-undo"]];
  const main5 = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8"), pre5b = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
  check(wires5.every(([v, ch]) => typeof S[v] === "function" && new RegExp('^answer\\("' + ch + '"[^\\n]*\\n\\s*return thread\\.call\\("' + v + '"', "m").test(main5)
        && new RegExp("^  " + v + ": [^\\n]*ipcRenderer\\.invoke\\(\"" + ch + "\"", "m").test(pre5b)),
    "g5j both verbs are wired end to end");
  await S.saveCard(dir5, c5.a, { body: { en: "The parcel goes tomorrow." } });
  const HP = loadPage({ api, uiLang: "pl" });
  HP.doc.absent = new Set(["#main .after, #dlg .after"]);
  await pw(HP.page, dir5);
  HP.page.ACTS["pr-count"](el({ "data-k": "c" }));
  const hpl = HP.node("#dlg").innerHTML;
  check(keysOf(hpl) === "c" && /package today/.test(hpl) && /Cofnij<\/button>/.test(hpl) && !/reply changed|>Undo</.test(hpl),
    "g5k in Polish the window's count and its list are the copywriter's: " + text(HP.node("#pwcLegend").innerHTML).slice(0, 120));

  /* a journal that cannot be written: its file's place taken by a folder */
  const jAt = path.join(dir5, "changes.json");
  fs.rmSync(jAt, { force: true }); fs.mkdirSync(jAt);
  let jSaved = null;
  try { jSaved = await S.saveCard(dir5, c5.b, { body: { en: "A package comes back to the studio." } }); } catch (e) { jSaved = { error: e.message }; }
  fs.rmSync(jAt, { recursive: true, force: true });
  check(jSaved && !jSaved.error && byId(draftOf(dir5), c5.b).body.en === "A package comes back to the studio.",
    "g5l a journal that cannot be written never fails the save it records: " + (jSaved && jSaved.error ? jSaved.error : "saved"));

  /* THE COUNT A VERB ANSWERS IS THE LIST'S (the test architect's read): a save and a save back inside the joining
     window answered 1 while the list held 0, and an undone delete answered 2, counted before its entry left. */
  const dir6 = (await S.newProject(root, "Counts", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
  const s6 = (await S.addTag(dir6, "shelf", { en: "Delivery", pl: "Dostawa" })).tag.id;
  const c6 = (await S.addCard(dir6, s6, "Opening hours", "We are open until six.")).card.id;
  const shown6 = async () => (await S.changesSince(dir6)).list.filter(e => e.n > 0).length;
  await S.saveCard(dir6, c6, { body: { en: "We are open until seven." } });
  const back6 = await S.saveCard(dir6, c6, { body: { en: "We are open until six." } });
  const listed6 = await shown6(), list6 = await listOf(dir6);
  await S.deleteCard(dir6, c6);
  const undone6 = await S.undoDelete(dir6);
  const relisted6 = await shown6(), list6b = await listOf(dir6);
  check(back6.changes === listed6 && undone6.changes === relisted6 && list6b === list6,
    "g5m the count a verb answers is the list's: a save and a save back " + back6.changes + " against " + listed6
    + ", an undone delete " + undone6.changes + " against " + relisted6 + ", the list " + list6 + " then " + list6b);

  /* THE REST OF THE CATALOG IS A CHANGE TOO (the test architect's read): a category renamed after a publish
     left the page saying the draft was the same as the edition, and the count at 0. */
  const dir7 = (await S.newProject(root, "Rest", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
  const s7 = (await S.addTag(dir7, "shelf", { en: "Delivery", pl: "Dostawa" })).tag.id;
  await S.addCard(dir7, s7, "Parcel today", "The parcel goes today.");
  await publishAt(S, dir7, share5, { notes: "first" });
  const tags7 = JSON.stringify(draftOf(dir7).tags);
  const renamed7 = await S.renameTag(dir7, s7, { en: "Shipping", pl: "Wysyłka" });
  await pw(V, dir7);
  const said7 = [keysOf(dlg()), JSON.stringify(V.S.chg.list.map(e => V.chgLine(e).line)), renamed7.changes, V.S.open.changes];
  V.ACTS["pr-count"](el({ "data-k": "o" }));
  const o7 = dlg();
  await V.ACTS["pr-undo"](el({ "data-n": String(nOf(/^Changed the categories$/)) }));
  check(said7[0] === "o" && said7[1] === JSON.stringify(["Changed the categories"]) && said7[2] === 1 && said7[3] === 1
        && /<del>Delivery<\/del><ins>Shipping<\/ins>/.test(o7) && /1 other change/.test(text(o7))
        && JSON.stringify(draftOf(dir7).tags) === tags7 && keysOf(dlg()) === "" && V.S.open.changes === 0,
    "g5n a category renamed after a publish is a change, counted as another change and listed, and undone on its own the draft's"
    + " categories are the edition's again: " + JSON.stringify(said7));
  const raw7 = JSON.parse(bytes(dir7).toString("utf8"));
  raw7.tags[0].label.en = "Post";
  fs.writeFileSync(path.join(dir7, DRAFT_FILE), JSON.stringify(raw7, null, 2));
  await pw(V, dir7);
  const hand7 = [keysOf(dlg()), JSON.stringify(V.S.chg.list.map(e => V.chgLine(e).line))];
  await V.ACTS["pr-undo"](el({ "data-n": String(nOf(/^Changed the categories$/)) }));
  check(hand7[0] === "o" && hand7[1] === JSON.stringify(["Changed the categories"]) && JSON.stringify(draftOf(dir7).tags) === tags7,
    "g5o a category changed outside Studio is found against the edition as one change, and undoing it puts the edition's back: "
    + JSON.stringify(hand7));

  /* PLACES IN ONE FIELD, EACH UNDONE ON ITS OWN, IN EVERY ORDER (the test architect's read): a replace with
     three places in one body, by a longer word and by a shorter, each place undone alone in three orders. Each undo must
     put back its own place, so the text after each step is the replaced text with exactly the undone places restored,
     and after the third it is the text as it was. The recorded places shift by the replacements before them, and the
     places after an undone one shift by the difference; leave either out and the text comes back wrong. */
  const dir8 = (await S.newProject(root, "Places", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }])).dir;
  const s8 = (await S.addTag(dir8, "shelf", { en: "Delivery", pl: "Dostawa" })).tag.id;
  const ORIG8 = "A cat sat. The cat ran. One more cat.";
  const c8 = (await S.addCard(dir8, s8, "Cats", ORIG8)).card.id;
  const wrong8 = [];
  for (const to of ["tiger", "ox"]) for (const order of [[0, 1, 2], [2, 1, 0], [1, 2, 0]]) {
    await S.saveCard(dir8, c8, { body: { en: ORIG8 } });
    await S.replacePlaces(dir8, { find: "cat", replace: to, whole: true }, [c8]);
    const n8 = (await S.changesSince(dir8)).list.find(e => e.did && e.did.kind === "replace").n;
    const done = new Set();
    for (const i of order) {
      try { await S.undoChange(dir8, n8, i); } catch (e) { wrong8.push(to + " " + order.join("") + " at " + i + " refused: " + e.message); break; }
      done.add(i);
      let k = -1;
      const want = ORIG8.replace(/\bcat\b/g, () => (done.has(++k) ? "cat" : to));
      const got = draftOf(dir8).cards.find(c => c.id === c8).body.en;
      if (got !== want) wrong8.push(to + " " + order.join("") + " after " + i + ": " + got);
    }
  }
  check(wrong8.length === 0, "g5p three places in one body, by a longer and a shorter word, each undone on its own in three"
    + " orders, each step putting back its own place: " + (wrong8.length ? JSON.stringify(wrong8.slice(0, 3)) : "6 of 6 runs right"));

  /* EVERY ROW OF THE PUBLISH WINDOW'S LIST says what changed: one change put in the list, the count it belongs to opened. */
  const DP = loadPage({ api, uiLang: "en" }).page;
  Object.assign(DP.S, { open: await wire(S.openProject(dir)), screen: "project", section: "cards" });
  const listFor = (e, k) => {
    DP.S.chg = { dir: DP.S.open.dir, list: [Object.assign({ n: 1, at: "2026-12-01T10:00:00.000Z", hash: "x" }, e)] };
    DP.S.prList = k;
    return String(DP.__get("prListHtml")(""));
  };
  const gift = { id: "c-gift", shelf: shelf.del, title: { en: "Gift cards" }, body: { en: "They do not expire." }, k: "voucher", bodyShape: "steps" };
  const added = listFor({ cards: [{ id: "c-gift", at: 0, was: null, now: gift }] }, "n");
  const gone = listFor({ cards: [{ id: "c-gift", at: 0, was: gift, now: null }] }, "r");
  check(/<b>Gift cards<\/b>/.test(added) && /<ins>They do not expire\.<\/ins>/.test(added) && /<b>Gift cards<\/b>/.test(gone) && /<del>They do not expire\.<\/del>/.test(gone),
    "g6a an added reply stands under new replies whole, underlined, and a deleted one under retired, struck: " + JSON.stringify([text(added), text(gone)]));
  const markup = listFor({ cards: [{ id: card.b, at: 0, was: { id: card.b, body: { en: "Plain." } }, now: { id: card.b, body: { en: "Use <b>bold</b> here." } } }] }, "c");
  check(/&lt;b&gt;bold&lt;\/b&gt;/.test(markup) && !/<b>bold<\/b>/.test(markup),
    "g6a2 a tag typed in a changed reply's text shows as text and is never markup: " + JSON.stringify(markup.slice(0, 200)));
  const fieldHtml = listFor({ cards: [{ id: card.b, at: 0,
    was: { id: card.b, shelf: shelf.del, title: { en: "Parcel on its way" }, k: "post", next: [], requests: [], bodyShape: "plain" },
    now: { id: card.b, shelf: shelf.del, title: { en: "Parcel on its way" }, k: "post, courier", next: [{ to: card.a }], requests: ["t-ask-price"], bodyShape: "alts" } }] }, "c");
  const fieldSaid = text(fieldHtml);
  check(/Keywords/.test(fieldSaid) && /<ins>[^<]*courier[^<]*<\/ins>/.test(fieldHtml) && /Next replies/.test(fieldSaid) && /<ins>Courier, what it costs<\/ins>/.test(fieldHtml)
        && /Advanced/.test(fieldSaid) && /<ins>alternatives<\/ins>/.test(fieldHtml)
        && /Scenarios/.test(fieldSaid) && /<ins>t-ask-price<\/ins>/.test(fieldHtml),
    "g6b a reply whose keywords, next replies and body shape changed shows each before and after: " + JSON.stringify(fieldSaid));
  const otherHtml = listFor({ n: -1, elsewhere: true, cards: [], other: { keys: ["langs"],
    was: { langs: [{ code: "en" }] }, now: { langs: [{ code: "en" }, { code: "pl" }] } } }, "o");
  const tagsHtml = listFor({ n: -2, elsewhere: true, cards: [], other: { keys: ["tags"],
    was: { tags: [{ id: "t-a", kind: "shelf", label: { en: "Old" } }] }, now: { tags: [{ id: "t-a", kind: "shelf", label: { en: "New" } }, { id: "t-b", kind: "shelf", label: { en: "Added" } }] } } }, "o");
  const varsHtml = listFor({ n: -3, elsewhere: true, cards: [], other: { keys: ["variables"], was: { variables: {} }, now: { variables: { SHOP: "Acme" } } } }, "o");
  const restHtml = listFor({ n: -4, elsewhere: true, cards: [], other: { keys: ["footnote"], was: { footnote: "old words" }, now: { footnote: "new words" } } }, "o");
  check(/Variables/.test(text(varsHtml)) && /<ins>SHOP: Acme<\/ins>/.test(varsHtml) && /Catalog/.test(text(restHtml)) && /<del>old<\/del><ins>new<\/ins>/.test(restHtml),
    "g6c2 a variables change and any other key of the catalog show before and after: " + JSON.stringify([text(varsHtml), text(restHtml)]));
  check(/Languages/.test(text(otherHtml)) && /<ins>[^<]*pl[^<]*<\/ins>/.test(otherHtml) && /<del>Old<\/del>/.test(tagsHtml) && /<ins>New<\/ins>/.test(tagsHtml)
        && /<ins>Added<\/ins>/.test(tagsHtml),
    "g6c a change beyond the replies shows what moved: the languages, and the categories added or renamed: " + JSON.stringify([text(otherHtml), text(tagsHtml)]));

  /* THE SHELVES TICK CARDS AS THE TABLE DOES, and say the two ways in on a project with no card (board 908, sense pass finding 7). */
  Object.assign(P.S, { open: await wire(S.openProject(dir)), screen: "project", section: "cards", lang: "en", cardsAs: "shelves", sel: null,
    q: "", find: null, ticks: new Set(), tickAt: null, undo: null });
  P.paint();
  const tileOf = (id) => (new RegExp('<article class="tile[^"]*"[^>]*data-id="' + id + '"[^]*?</article>').exec(home.node("#main").innerHTML) || [""])[0];
  check(new RegExp('<span class="cbx" [^>]*data-act="tick" data-id="' + card.b + '"').test(tileOf(card.b)) && !/class="tile[^"]*ticked/.test(tileOf(card.b)),
    "g7a a tile on the shelves carries a tick, unticked");
  P.ACTS.tick(el({ "data-id": card.b }));
  check(P.S.ticks.has(card.b) && /<article class="tile[^"]* ticked"/.test(tileOf(card.b)) && /<span class="cbx on"/.test(tileOf(card.b))
        && /1\sreply ticked/.test(text(home.node("#bulk").innerHTML)) && !/ticked"/.test(tileOf(card.c)),
    "g7b pressing it ticks that card alone, the tile says so, and the tray holds it");
  P.S.ticks = new Set(); P.paint();
  const ctrlA = { key: "a", ctrlKey: true, altKey: false, metaKey: false, shiftKey: false, preventDefault() {},
    target: { closest: (sel) => (/#shv/.test(sel) ? {} : null) } };
  home.doc.heard.filter((h) => h.type === "keydown").forEach((h) => h.fn(ctrlA));
  check(P.S.ticks.size === P.visibleCards().length && P.S.ticks.size >= 4,
    "g7c Ctrl+A on the shelves ticks every card shown, as in the table: " + P.S.ticks.size);
  P.S.ticks = new Set();
  const inField = Object.assign({}, ctrlA, { target: { closest: (sel) => (/#shv|input/.test(sel) ? {} : null) } });
  home.doc.heard.filter((h) => h.type === "keydown").forEach((h) => h.fn(inField));
  check(P.S.ticks.size === 0, "g7c2 Ctrl+A with the focus in a field on the shelves, a tile's rename, ticks nothing: " + P.S.ticks.size);
  const dirE = (await S.newProject(root, "No cards yet", [{ code: "en", name: "English" }])).dir;
  Object.assign(P.S, { open: await wire(S.openProject(dirE)), ticks: new Set(), tickAt: null });
  P.paint();
  check(/<p class="lede">Write the first reply with \+/.test(home.node("#main").innerHTML) && /class="pad shv-pad"/.test(home.node("#main").innerHTML),
    "g7d a project with no card says the two ways in on the shelves, as the table does");

  process.stdout.write("\nvision-gamma  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  if (asserted !== EXPECTED) {
    process.stderr.write("vision-gamma  expected " + EXPECTED + " assertions, ran " + asserted + "\n");
    failed++;
  }
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "vision-gamma");
  else process.stdout.write("vision-gamma  kept " + SCRATCH + "\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write("vision-gamma  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
