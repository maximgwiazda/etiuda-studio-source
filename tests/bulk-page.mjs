/* The page of bulk upkeep, as it paints (board 834, step 10, C09): node tests/bulk-page.mjs [--keep].
 * The page's own code runs on tests/page-stand-in.mjs against the real verbs and a real project; every leg reads markup,
 * state and files, never layout, focus or events. How it looks is judged by eye, and what to look at is in the report. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { DRAFT_FILE } from "../src/publish.mjs";
import { rows as csvRows, csvOf } from "../src/csv.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { pageLine, copyPlants } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "bulk-page");
const EXPECTED = 76;
const NB = String.fromCharCode(160);

let asserted = 0, skipped = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const bytes = (dir) => fs.readFileSync(path.join(dir, DRAFT_FILE));
const draftOf = (dir) => JSON.parse(bytes(dir).toString("utf8"));
const text = (html) => String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").replace(/&middot;/g, "·").replace(/&#39;/g, "'").trim();
const count = (html, needle) => String(html).split(needle).length - 1;
const el = (attrs) => ({ getAttribute: (k) => (attrs[k] == null ? null : attrs[k]) });
/* A ceiling, not a delay: the wait returns as soon as f holds. Callers that pass ms keep their own. */
async function until(f, ms) { for (let i = 0; i < (ms || 25000) / 20; i++) { if (f()) return true; await sleep(20); } return f(); }

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const made = await S.newProject(root, "Bulk page", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const dir = made.dir;
  const shelfA = (await S.addTag(dir, "shelf", { en: "Delivery", pl: "Dostawa" })).tag.id;
  const shelfB = (await S.addTag(dir, "shelf", { en: "Workshops", pl: "Warsztaty" })).tag.id;
  const ids = [];
  const PRICE = [1, 1, 1, 0, 0, 0];
  for (let i = 0; i < 3; i++) {
    const r = await S.addCard(dir, shelfA, "Card " + "ABCDEF"[i], "Courier costs " + (PRICE[i] ? "18 zł" : "20 zł") + " in Poland.");
    ids.push(r.card.id);
    /* the first card also holds a word form, so that Whole words and Match case change what a search for kurier finds */
    await S.saveCard(dir, r.card.id, { body: { pl: "Kurier kosztuje " + (PRICE[i] ? "18 zł" : "20 zł") + " w Polsce" + (i === 0 ? ", a kurierem 25 zł." : ".") } });
  }
  const edDir = path.join(dir, "archive", "2026-10-01-a");
  fs.mkdirSync(edDir, { recursive: true });
  fs.writeFileSync(path.join(edDir, "catalog.ec"), JSON.stringify({ rev: 1, cards: draftOf(dir).cards }), "utf8");
  for (let i = 3; i < 6; i++) {
    const r = await S.addCard(dir, shelfB, "Card " + "ABCDEF"[i], "Courier costs " + (PRICE[i] ? "18 zł" : "20 zł") + " in Poland.");
    ids.push(r.card.id);
    await S.saveCard(dir, r.card.id, { body: { pl: "Kurier kosztuje " + (PRICE[i] ? "18 zł" : "20 zł") + " w Polsce." } });
  }
  await S.saveFacts(dir, "Poland: courier 18 zł, locker 14 zł.\nW Polsce kurier kosztuje 18 zł.");

  const calls = [];
  const api = { calls };
  const lastArgs = {};
  for (const k of ["findPlaces", "replacePlaces", "retireCards", "moveCards", "deleteCards", "undoBulk", "undoDelete", "exportCards",
    "sheetPlan", "sheetLand", "cardHistory", "saveCard"]) api[k] = (...a) => { calls.push(k); lastArgs[k] = a; return wire(S[k](...a)); };
  api.importPick = () => { calls.push("importPick"); return Promise.resolve({ error: null, file: pickedSheet }); };
  api.importDropped = () => Promise.resolve({ error: null, file: SHEET });
  api.importPlan = (...a) => { calls.push("importPlan"); lastArgs.importPlan = a; return wire(S.importPlan(root, ...a)); };
  let pickTo = path.join(SCRATCH, "out");
  api.csvPick = () => { calls.push("csvPick"); return Promise.resolve({ error: null, folder: pickTo }); };
  const SHEET = path.join(SCRATCH, "sheet.csv");
  let pickedSheet = SHEET;

  const home = loadPage({ api, uiLang: "en" });
  const P = home.page;
  const open = await wire(S.openProject(dir));
  Object.assign(P.S, { open, screen: "project", section: "cards", lang: "en" });
  const mainHtml = () => home.node("#main").innerHTML;
  const barHtml = () => home.node("#bulk").innerHTML;
  const rowsOf = () => (home.sandbox.__tables.slice(-1)[0] || {}).__rows || [];
  const before = bytes(dir);

  /* ---- 1. THE TICK COLUMN -------------------------------------------------------------------- */

  P.paint();
  const table0 = P.tableHtml(P.visibleCards());
  /* the boxes stand on the reply rows alone (the designer's values); Ctrl+A and the act below tick every row shown */
  check(!/data-act="tick-all"/.test(table0) && count(table0, 'data-act="tick"') === 6 && count(table0, 'aria-checked="false"') === 6,
    "bp1a markup: each of the 6 rows carries a tick, none on, and the head holds none");
  const tickOf = (html, id) => new RegExp('<span class="cbx( on)?" role="checkbox" aria-checked="(\\w+)" data-act="tick" data-id="' + id + '"').exec(html);
  P.ACTS.tick(el({ "data-id": ids[1] }));
  const t1 = P.tableHtml(P.visibleCards());
  check(tickOf(t1, ids[1])[2] === "true" && tickOf(t1, ids[0])[2] === "false" && tickOf(t1, ids[2])[2] === "false" && P.S.ticks.size === 1,
    "bp1b a press ticks that card's row and no other");
  P.__set ? P.__set("shiftNow", true) : null;
  P.ACTS.tick(el({ "data-id": ids[4] }));
  P.__set("shiftNow", false);
  check([...P.S.ticks].sort().join() === ids.slice(1, 5).sort().join(),
    "bp1c a Shift+click ticks the range from the last ticked card to this one, in the order the table shows: " + P.S.ticks.size + " ticked");
  P.ACTS.tick(el({ "data-id": ids[3] }));
  check(!P.S.ticks.has(ids[3]) && P.S.ticks.size === 3, "bp1d CONTROL: a press on a ticked card takes the tick off, and only that one");
  P.ACTS["tick-all"]();
  check(P.S.ticks.size === 6, "bp1e ticking all ticks every card the table shows");
  P.ACTS["tick-all"]();
  check(P.S.ticks.size === 0, "bp1f and a second press takes them all off");

  /* ---- 2. THE BAR ---------------------------------------------------------------------------- */

  P.paintBulk();
  check(home.node("#bulk").hidden === true && barHtml() === "", "bp2a with nothing ticked there is no bar");
  [ids[0], ids[1], ids[2]].forEach(id => P.ACTS.tick(el({ "data-id": id })));
  const bar = barHtml();
  /* One line (the designer's values): the count, the acts with a button of their own, More for the rest and Clear; Shift+click's range is its head's tooltip. Edit leads the acts since the
     owner's notes of 16 December (moved: the acts began at Move to a category). */
  check(home.node("#bulk").hidden === false && text(bar).startsWith("3 replies selected Edit Move to a category Delivery Workshops Retire ")
        && !/data-act="bulk-delete"/.test(bar)
        && /title="Shift\+click selects a range"/.test(bar) && /data-act="sel-more"/.test(bar) && /data-act="bulk-untick">Clear</.test(bar)
        && /<span class="btn sm sel-move"><svg[\s\S]*?<\/svg><select id="bulkMove"/.test(bar) && count(bar, "<option") === 3,
    "bp2b with 3 ticked the bar says so, offers Edit, each category to move to, Retire (published cards only retire, no Delete), More and Clear: " + text(bar));
  P.S.find = { whole: true, matchCase: false, to: "", rows: null, places: 0, off: new Set(), asked: null };
  P.paintBulk();
  check(home.node("#bulk").hidden === true, "bp2c CONTROL: while find and replace is up the bar is not");
  P.S.find = null;
  P.paintBulk();

  /* ---- 3. RETIRE THE TICKED, AND ONE UNDO -------------------------------------------------- */

  await P.ACTS["bulk-retire"]();
  const afterRetire = draftOf(dir);
  check(afterRetire.cards.filter(c => c.retired).length === 3 && calls.includes("retireCards") && P.S.ticks.size === 0,
    "bp3a Retire on 3 ticked cards puts 3 flags in the draft file and clears the ticks");
  P.paintUndo();
  const undoBar = home.node("#undo").innerHTML;
  check(home.node("#undo").hidden === false && text(undoBar).startsWith("Retired: 3 replies.") && /data-act="card-undo"/.test(undoBar),
    "bp3b the undo bar says what was done and offers Undo: " + text(undoBar));
  check(P.S.open.draft.cards.filter(c => c.retired).length === 3 && home.node("#bulk").hidden === true,
    "bp3c the page's own draft took the change and the bar went with the ticks");
  await P.ACTS["card-undo"]();
  check(Buffer.compare(bytes(dir), before) === 0 && P.S.undo === null && P.S.open.draft.cards.every(c => !c.retired),
    "bp3d one Undo takes all 3 flags off, in the file byte for byte and in the page");

  /* A RETIRE THAT CHANGES NOTHING WRITES NOTHING (W3e), as the replace that finds no place does: the cards are retired already,
     so the second press refuses, the file is as it was, the ticks stay, and the bar never says "Retired: 0 cards." */
  [ids[0], ids[1], ids[2]].forEach(id => P.ACTS.tick(el({ "data-id": id })));
  await P.ACTS["bulk-retire"]();
  const retiredFile = bytes(dir);
  [ids[0], ids[1], ids[2]].forEach(id => P.ACTS.tick(el({ "data-id": id })));
  await P.ACTS["bulk-retire"]();
  check(Buffer.compare(bytes(dir), retiredFile) === 0 && P.S.ticks.size === 3 && !!P.S.undo && /^Retired:\s3\sreplies\.$/.test(P.S.undo.said),
    "bp3e Retire on cards that are all retired already writes no file, keeps the ticks and leaves the first act's bar as it was: "
    + (P.S.undo && P.S.undo.said));
  check(!/\b0\b/.test(P.S.undo.said) && calls.filter(c => c === "retireCards").length === 3,
    "bp3f CONTROL: the second press did reach the node half (3 retire calls in all) and no line says 0 cards");
  await P.ACTS["card-undo"]();
  check(Buffer.compare(bytes(dir), before) === 0, "bp3g and the Undo that is still on offer is the first act's, byte for byte");
  P.S.ticks = new Set(); P.S.tickAt = null;

  /* ---- 4. MOVE AND DELETE THE TICKED ---------------------------------------------------------- */

  [ids[3], ids[4]].forEach(id => P.ACTS.tick(el({ "data-id": id })));
  await P.ACTS["bulk-delete"]();
  check(draftOf(dir).cards.length === 4 && P.S.open.draft.cards.length === 4 && /Deleted: 2/.test(text(home.node("#undo").innerHTML) || (P.paintUndo(), text(home.node("#undo").innerHTML))),
    "bp4a Delete on 2 ticked cards takes exactly those, and the undo bar says so");
  await P.ACTS["card-undo"]();
  check(Buffer.compare(bytes(dir), before) === 0 && P.S.open.draft.cards.length === 6, "bp4b and Undo puts both back, byte for byte");

  /* ---- 5. FIND AND REPLACE ------------------------------------------------------------------- */

  P.S.q = "18 zł";
  P.ACTS["find-open"]();
  await until(() => P.S.find && P.S.find.rows !== null);
  P.S.find.to = "19 zł";
  P.findBodyPaint();
  const k0 = P.findCounts();
  const strip = P.findStrip();
  check(k0.places === 8 && k0.ticked === 8 && k0.cards === 3 && k0.facts === true && P.S.find.rows.length === 4,
    "bp5a `18 zł` in the page's find: 8 places, all ticked, 3 cards and the quick facts, in 4 rows");
  check(text(strip) === "Replace with Whole words Match case 8 places: 3 replies, Quick facts Replace the ticked (8) Close",
    "bp5b the strip reads Replace with, Whole words, Match case, the count and the button: " + text(strip));
  check(/class="cbx on" role="checkbox" aria-checked="true" data-act="find-whole"/.test(strip) && /class="cbx" role="checkbox" aria-checked="false" data-act="find-case"/.test(strip)
        && /data-act="find-do">[^]*Replace the ticked \(8\)/.test(strip) && /data-act="find-close">Close</.test(strip),
    "bp5c Whole words is on, Match case is off, the button counts 8");
  const prev = P.findTable();
  check(count(prev, "<del>18 zł</del><ins>19 zł</ins>") === 8 && count(prev, 'data-act="find-tick"') === 4 && /<th>Preview<\/th>/.test(prev)
        && /<td class="t-title">Quick facts<\/td>/.test(prev) && count(prev, '<span class="chip">PL</span>') === 3,
    "bp5d the preview has a row for each card and the facts, each place struck and replaced, the language on the line");
  P.ACTS["find-tick"](el({ "data-key": ids[1] }));
  check(P.findCounts().ticked === 6 && /Replace the ticked \(6\)/.test(text(home.node("#findDo").innerHTML)) && /aria-checked="false" data-act="find-tick" data-key="/.test(P.findTable()),
    "bp5e unticking one row takes its places off the button: 6 of 8");
  await P.ACTS["find-do"]();
  const d1 = draftOf(dir);
  const left = (d) => d.cards.reduce((n, c) => n + Object.values(c.body).filter(t => t.includes("18 zł")).length, 0);
  check(calls.includes("replacePlaces") && left(d1) === 2 && d1.cards.reduce((n, c) => n + Object.values(c.body).filter(t => t.includes("19 zł")).length, 0) === 4
        && !d1.facts.includes("18 zł") && d1.facts.split("19 zł").length - 1 === 2 && d1.cards.find(c => c.id === ids[1]).body.en.includes("18 zł"),
    "bp5f Replace the ticked changes the 6 ticked places and leaves the unticked card as it was");
  check(P.S.find === null && P.S.q === "" && /Replaced: 6 places \(2 replies, Quick facts\)\./.test(text(P.S.undo.said)) ,
    "bp5g the strip closes, the search is cleared, and the undo bar says what was replaced: " + (P.S.undo && P.S.undo.said));
  await P.ACTS["card-undo"]();
  check(Buffer.compare(bytes(dir), before) === 0, "bp5h one Undo puts the whole replacement back, byte for byte");

  P.S.q = "kurier"; P.S.find = null;
  P.ACTS["find-open"]();
  await until(() => P.S.find && P.S.find.rows !== null);
  const whole = P.findCounts().places;
  P.ACTS["find-whole"]();
  P.S.find.rows = null;
  await until(() => P.S.find.rows !== null);
  check(whole > 0 && P.S.find.whole === false && P.findCounts().places >= whole,
    "bp5i turning Whole words off asks again with the new setting: " + whole + " places, then " + P.findCounts().places);
  P.ACTS["find-close"]();
  check(P.S.find === null, "bp5j Close puts the table back");

  /* the two ticks are what the page sends, and what comes back differs by them */
  P.S.q = "kurier"; P.S.find = null;
  P.ACTS["find-open"]();
  await until(() => P.S.find && P.S.find.rows !== null);
  const places = () => P.findCounts().places;
  const ask = async (toggle) => { P.ACTS[toggle](); P.S.find.rows = null; await until(() => P.S.find.rows !== null); return lastArgs.findPlaces[1]; };
  check(places() === 7 && lastArgs.findPlaces[1].whole === true && lastArgs.findPlaces[1].matchCase === false,
    "bp5m kurier with the two ticks as they open (Whole words on, Match case off) is sent so and finds 7 places (6 bodies, 1 in the quick facts): " + places());
  const a1 = await ask("find-whole");
  check(a1.whole === false && a1.matchCase === false && places() === 8,
    "bp5n turning Whole words off sends whole:false and the search finds the word form too, 8 places: " + JSON.stringify(a1) + " " + places());
  await ask("find-whole");
  const a2 = await ask("find-case");
  check(a2.matchCase === true && a2.whole === true && places() === 1,
    "bp5o turning Match case on sends matchCase:true and the capitalised Kurier no longer matches kurier, only the lower-case one in the facts does, 1 place: " + JSON.stringify(a2) + " " + places());
  const a3 = await ask("find-case");
  check(a3.matchCase === false && places() === 7, "bp5p and turning it off again sends matchCase:false and finds the 7 again: " + places());
  /* a new search on its way: the rows on screen are the last one's */
  const find0 = api.findPlaces;
  let letGo = null;
  api.findPlaces = (...a) => new Promise((ok) => { letGo = () => ok(find0(...a)); });
  const go = () => !!P.S.find && / disabled/.test((/<button[^>]*id="findDo"[^>]*>/.exec(P.findStrip()) || [""])[0]);
  const ready = go();
  P.S.find.to = "x"; P.S.q = "zł"; P.findBodyPaint(); P.paint();
  await until(() => !!letGo);
  calls.length = 0;
  const waits = { drawn: go(), button: home.node("#findDo").disabled };
  await P.ACTS["find-do"]();
  const sentEarly = calls.includes("replacePlaces");
  letGo(); api.findPlaces = find0;
  await until(() => !go());
  const then = { drawn: go(), button: home.node("#findDo").disabled };
  /* the search changes again while the press is on its way: what is sent is what the rows were found with */
  api.replacePlaces = (...a) => { lastArgs.replacePlaces = a; return Promise.resolve({ error: null, refused: "changed" }); };
  if (!P.S.find) P.S.find = { to: "", off: new Set() };
  const acted = P.ACTS["find-do"](); P.S.q = "kurier";
  await acted;
  const [, o, sent] = lastArgs.replacePlaces, shown = !!P.S.find && !!P.S.err;
  /* refused with a reply unticked, whose text has changed too and now holds another place: the search made again leaves it unticked */
  P.S.q = "zł"; P.paint();
  await until(() => !go());
  const leave = P.S.find.rows[0].key, ticks = () => P.S.find.rows.map((r) => !P.S.find.off.has(r.key));
  P.ACTS["find-tick"](el({ "data-key": leave }));
  const chosen = ticks(), had = P.findCounts().places;
  api.findPlaces = async (...a) => { const r = await find0(...a); r.rows[0].places.push(r.rows[0].places[0]); return r; };
  await P.ACTS["find-do"]();
  await until(() => !go() && P.findCounts().places === had + 1);
  api.findPlaces = find0;
  const stays = { chosen, after: ticks(), drawn: count(P.findTable(), 'aria-checked="false" data-act="find-tick"') };
  const kept = chosen.filter((t) => !t).length === 1 && JSON.stringify(stays.after) === JSON.stringify(chosen) && stays.drawn === 1 && !lastArgs.replacePlaces[2].includes(leave);
  api.replacePlaces = (...a) => { calls.push("replacePlaces"); lastArgs.replacePlaces = a; return wire(S.replacePlaces(...a)); };
  check(!ready && waits.drawn && waits.button && !sentEarly && !then.drawn && !then.button && o.find === "zł" && o.replace === "x"
      && sent.every((k) => /^[0-9a-f]{64}$/.test((o.prints || {})[k])) && shown && kept,
    "bp5q while a new search is on its way Replace is off and its act sends nothing; it sends the search the rows were found with and their prints, and a refusal is said over the rows read again, where a reply left unticked stays so: " + JSON.stringify({ stays, ready, waits, sentEarly, then, find: o.find, prints: Object.keys(o.prints || {}).length, shown }));
  P.ACTS["find-close"]();
  P.S.q = "";

  P.S.find = { whole: true, matchCase: false, to: "Item", rows: (await S.findPlaces(dir, { find: "Card" })).rows, places: 0, off: new Set(), asked: null };
  const tprev = P.findTable();
  check(P.S.find.rows.length === 6 && count(tprev, '<span class="chip">title</span>') === 6 && count(tprev, '<span class="chip">EN</span>') === 6
        && /<span class="chip">EN<\/span><span class="chip">title<\/span><del>Card<\/del><ins>Item<\/ins> A/.test(tprev),
    "bp5k a title match is its own preview line, marked with its language and the word title, struck and replaced like a body's");
  P.S.find = null;
  const plp = loadPage({ api, uiLang: "pl" }).page;
  Object.assign(plp.S, { open, screen: "project", section: "cards", lang: "en" });
  plp.S.find = { whole: true, matchCase: false, to: "Pozycja", rows: (await S.findPlaces(dir, { find: "Card" })).rows, places: 0, off: new Set(), asked: null };
  check(count(plp.findTable(), '<span class="chip">tytuł</span>') === 6, "bp5l in Polish the mark is tytuł");

  /* ---- 6. A SHEET BROUGHT IN ------------------------------------------------------------------ */
  /* The Spreadsheet page's export door (bp6a, bp6b) went with the page; its door is "Export replies" in the catalog's menu, held by
     that menu's own leg. This leg keeps the act itself (bp9). */

  P.S.section = "cards";
  const ui = ["app.js", "team-page.js", "index.html"].map(f => fs.readFileSync(path.join(ROOT, "ui", f), "utf8")).join("\n");
  check(!/\b(?:sheet-pick|sheet-cancel|sheet-land|catalog-import|copy-import)\b/.test(ui),
    "bp6a2 the old spreadsheet and desk import acts are gone from the UI");

  await S.exportCards(dir, null, path.join(SCRATCH, "x"));
  const grid = csvRows(fs.readFileSync(path.join(SCRATCH, "x", "macros.csv"), "utf8"), ",");
  const head = grid[0], col = (n) => head.indexOf(n);
  const edit = grid.map(r => r.slice());
  edit[2][col("title_en")] = "Retitled in the sheet";
  edit[3][col("body_pl")] = edit[3][col("body_pl")] + " Dziękujemy.";
  const fresh = new Array(head.length).fill("");
  fresh[col("category")] = edit[1][col("category")];
  fresh[col("title_en")] = "Fresh card"; fresh[col("body_en")] = "Fresh body.";
  fresh[col("title_pl")] = "Nowa karta"; fresh[col("body_pl")] = "Nowa treść.";
  edit.push(fresh);
  edit.splice(5, 1);
  fs.writeFileSync(SHEET, csvOf(edit));
  const pickSheet = async () => { await P.ACTS.import(); await P.ACTS["wiz-pick"](); };
  await pickSheet();
  const NOTREAD = "Scenarios and roles are edited in Studio itself, so the sheet's columns for them are passed over.";
  const sheet = P.S.wiz && P.S.wiz.patch;
  check(calls.includes("importPick") && calls.includes("sheetPlan") && !calls.includes("importPlan") && sheet?.counts.changed === 2,
    "bp6c Import routes a sheet with matching ids to the patch preview");
  const pane = mainHtml();
  check(/Changed 2 · New 1 · Unchanged 3 · Not in the sheet 1/.test(text(pane)) && /matched by the id column/.test(text(pane))
        && /<th>What changes<\/th><th>Was<\/th><th>Becomes<\/th>/.test(pane) && /new reply, row 7/.test(text(pane))
        && /not in the sheet/.test(text(pane)) && /stays as it is/.test(text(pane)) && /Put into the draft \(3 replies\)/.test(text(pane)),
    "bp6d markup: the counts, the Archive's three columns, the new card with its row, the missing one left alone, and the button: " + text(pane).slice(0, 220));
  check(sheet?.notRead === true && text(pane).includes(NOTREAD),
    "bp6d2 a sheet with an intents or a role column carries the one line saying they are not read");
  if (sheet) P.S.wiz.patch = { ...sheet, notRead: false };
  P.paintMain();
  check(!!sheet && !text(mainHtml()).includes(NOTREAD), "bp6d3 CONTROL: a sheet with neither column does not");
  if (sheet) P.S.wiz.patch = sheet;
  check(Buffer.compare(bytes(dir), before) === 0, "bp6e reading the sheet wrote nothing");
  await P.ACTS["wiz-patch-land"]?.();
  const d2 = draftOf(dir);
  check(d2.cards.length === 7 && d2.cards[6].title.en === "Fresh card" && /^c-[0-9a-f]{32}$/.test(d2.cards[6].id) && !P.S.wiz
        && d2.cards.find(c => c.id === edit[2][col("id")])?.title.en === edit[2][col("title_en")]
        && d2.cards.find(c => c.id === edit[3][col("id")])?.body.pl === edit[3][col("body_pl")]
        && /Taken from the sheet: 3/.test(text(P.S.undo?.said)),
    "bp6f Put into the draft lands the 3 cards as one change and says so in the undo bar");
  await P.ACTS["card-undo"]();
  check(Buffer.compare(bytes(dir), before) === 0 && P.S.open.draft.cards.length === 6, "bp6g and one Undo takes the whole sheet back, byte for byte");

  /* ---- 6b. A SHEET REFUSED FOR A HEADING TWO COLUMNS CARRY STOPS THE WIZARD ----------------------------- */

  /* Read on as an ordinary import it would keep only the last of the two columns, so the refusal is said and nothing is read on. */
  const TWO = path.join(SCRATCH, "two-headed.csv");
  const twoGrid = [head.concat(["body_en"])].concat(grid.slice(1).map(r => r.concat([r[col("body_en")]])));
  twoGrid[2][col("body_en")] = "Edited in the first of two body columns.";
  fs.writeFileSync(TWO, csvOf(twoGrid));
  const inboxNames = () => { try { return fs.readdirSync(path.join(dir, "inbox")).sort().join(); } catch { return ""; } };
  async function headingsRun(source, uiLang) {
    const h = loadPage({ api, uiLang: uiLang || "en", source }), Pg = h.page;
    Object.assign(Pg.S, { open: await wire(S.openProject(dir)), screen: "project", section: "cards", lang: "en" });
    const was = bytes(dir), box = inboxNames(), from = calls.length;
    pickedSheet = TWO;
    try { Pg.ACTS.import(); await Pg.ACTS["wiz-pick"](); } finally { pickedSheet = SHEET; }
    const shown = text(h.node("#main").innerHTML).replace(/&quot;/g, '"');
    const stopped = !calls.slice(from).includes("importPlan") && !!Pg.S.wiz && !Pg.S.wiz.plan && !Pg.S.wiz.patch;
    const said = uiLang === "pl" ? /Więcej niż jedna kolumna ma nagłówek \u201Ebody_en\u201D, więc arkusza nie zaimportowano/.test(shown)
      : /More than one column is headed "body_en", so the sheet was not imported/.test(shown);
    return { ok: said && stopped && Buffer.compare(bytes(dir), was) === 0 && inboxNames() === box, said, stopped, shown: shown.slice(0, 200) };
  }
  const hr = await headingsRun(), hrPl = await headingsRun(undefined, "pl");
  check(hr.ok && hrPl.ok, "bp6h a sheet with two columns under one heading is refused on the page in its words, naming the heading, in"
    + " English and Polish; the ordinary import is not asked and nothing lands: " + JSON.stringify([hr, hrPl]));
  if (process.env.ETIUDA_PLANTS === "off") { skipped++; process.stdout.write("  SKIP  bp6hp plant:sheet-refused-stop (ETIUDA_PLANTS=off)\n"); }
  else {
    const src = pageLine(ROOT, "sheet-refused-stop", "      void 0;");
    const r = src ? await headingsRun(src) : null;
    check(!!r && !r.ok && !r.stopped, "bp6hp plant:sheet-refused-stop made void turns bp6h red, the wizard reading on into the ordinary import: " + JSON.stringify(r));
  }

  /* ---- 7. IN POLISH -------------------------------------------------------------------------- */

  const pl = loadPage({ api, uiLang: "pl" });
  const Q = pl.page;
  Object.assign(Q.S, { open: await wire(S.openProject(dir)), screen: "project", section: "cards", lang: "en" });
  Q.paint();
  [ids[0], ids[1], ids[2]].forEach(id => Q.ACTS.tick(el({ "data-id": id })));
  const pb = text(pl.node("#bulk").innerHTML);
  check(/3 zaznaczone odpowiedzi Edytuj Przenieś do kategorii/.test(pb) && /Wycofaj/.test(pb)
        && /Odznacz wszystkie/.test(pb) && !/Usuń/.test(pb)
        && /title="Shift\+klik zaznacza zakres"/.test(pl.node("#bulk").innerHTML),
    "bp7a the bar in Polish, in the sheet's words: " + pb);
  Q.S.q = "18 zł";
  Q.S.find = { whole: true, matchCase: false, to: "19 zł", rows: null, places: 0, off: new Set(), asked: null };
  Q.S.find.rows = (await S.findPlaces(dir, { find: "18 zł" })).rows;
  const ps = text(Q.findStrip());
  check(/Zamień na/.test(ps) && /Całe słowa/.test(ps) && /Wielkość liter/.test(ps) && /8 miejsc: 3 odpowiedzi, Szybkie fakty/.test(ps)
        && /Zamień zaznaczone \(8\)/.test(ps) && /Zamknij/.test(ps) && /Podgląd/.test(text(Q.findTable())),
    "bp7b the strip and the preview in Polish, with the sheet's own count line: " + ps);
  Q.S.find = null;
  Q.ACTS.import();
  await Q.ACTS["wiz-pick"]();
  const pp = text(pl.node("#main").innerHTML);
  check(/dopasowanie po kolumnie id/.test(pp) && /Zmienione: 2 · Nowe: 1 · Bez zmian: 3 · Brak w arkuszu: 1/.test(pp) && /nowa odpowiedź, wiersz 7/.test(pp)
        && /nie ma w arkuszu/.test(pp) && /zostaje bez zmian/.test(pp) && /Wprowadź do szkicu \(3 odpowiedzi\)/.test(pp),
    "bp7c the sheet's pane in Polish: " + pp.slice(0, 200));
  Q.S.undo = { dir, bulk: true, said: Q.bulkSaid({ kind: "retire", cards: 3 }) };
  check(/^Wycofano:\s3\sodpowiedzi\.$/.test(Q.S.undo.said), "bp7d the undo bar's line after a Retire is the copywriter's Polish: " + Q.S.undo.said);

  P.ACTS["wiz-cancel"]();
  calls.length = 0;
  await P.dropTake({ path: SHEET });
  check(P.S.wiz?.patch?.counts.changed === 2 && !calls.includes("importPlan") && Buffer.compare(bytes(dir), before) === 0,
    "bp7e dropping the patch sheet takes the same route and writes nothing");
  P.ACTS["wiz-cancel"]();

  pickedSheet = path.join(SCRATCH, "neutral.csv");
  const other = edit[1].slice();
  other[col("id")] = "c-external";
  fs.writeFileSync(pickedSheet, csvOf([head, other]));
  calls.length = 0;
  await pickSheet();
  check(!P.S.wiz?.patch && P.S.wiz?.plan?.columns && calls.includes("importPlan") && !calls.includes("sheetLand"),
    "bp7f a new-cards sheet with an id column still opens the mapping wizard");
  /* Land, held by the leg before anything is written: what the page asks importLand for (bp7l). */
  const landAsked = async () => {
    delete lastArgs.importLand;
    const A = P.__get("API"), was = A.importLand;
    A.importLand = (...a) => { lastArgs.importLand = a; return Promise.resolve({ error: "held by the leg" }); };
    try { await P.ACTS["wiz-land"](); } finally { A.importLand = was; }
    return lastArgs.importLand || null;
  };
  const plainLand = await landAsked();
  P.ACTS["wiz-cancel"]();

  fs.writeFileSync(pickedSheet, csvOf([head, edit[2], other]));
  calls.length = 0;
  await pickSheet();
  const choice = 'data-act="wiz-sheet-route"';
  const asked = count(mainHtml(), choice) === 2 && !calls.includes("importPlan") && !calls.includes("sheetLand");
  const add = el({ "data-v": "new" });
  await P.ACTS["wiz-sheet-route"]?.(add);
  await P.ACTS["wiz-sheet-route"]?.(add);
  const newLand = await landAsked();
  check(!!plainLand && plainLand[4] !== true && !!newLand && newLand[4] === true,
    "bp7l Land after Add every row as a new card asks importLand for new cards only, and Land from the plain wizard does not: "
    + JSON.stringify({ plain: plainLand ? String(plainLand[4]) : "not asked", asNew: newLand ? String(newLand[4]) : "not asked" }));
  const asNew = !mainHtml().includes(choice) && P.S.wiz?.plan?.columns && P.S.wiz.target === "into" && P.S.wiz.into === true
    && P.S.wiz.intoDir === dir && lastArgs.importPlan?.[2] === dir && calls.filter(k => k === "importPlan").length === 1
    && /Catalog: Bulk page/.test(text(mainHtml())) && !/is not touched/.test(text(mainHtml()));
  P.ACTS["wiz-cancel"]();
  calls.length = 0;
  await pickSheet();
  await P.ACTS["wiz-sheet-route"]?.(el({ "data-v": "patch" }));
  P.paint();
  check(asked && asNew && !mainHtml().includes(choice) && P.S.wiz?.patch?.counts.changed === 1 && !calls.includes("importPlan"),
    "bp7g a sheet with matching and foreign ids asks once; Add every row as a new card maps the rows into the open catalog, and the other choice shows the patch preview");
  P.ACTS["wiz-cancel"]();

  /* Add every row as a new card, landed and accepted in the queue: a row whose id is a card's makes a new card too, and that card stays. */
  {
    const nw = await S.newProject(root, "All new", [{ code: "en", name: "English" }]);
    const nShelf = (await S.addTag(nw.dir, "shelf", { en: "General" })).tag.id;
    const kept = (await S.addCard(nw.dir, nShelf, "Card already here", "Body already here.")).card.id;
    const was = JSON.stringify(draftOf(nw.dir).cards.find(c => c.id === kept));
    const allNew = path.join(SCRATCH, "all-new.csv");
    fs.writeFileSync(allNew, csvOf([["id", "category", "title_en", "body_en"], [kept, "general", "Row with a card's id", "First row's body."],
      ["c-external-two", "general", "Row with a foreign id", "Second row's body."]]));
    const landed = await S.importLand(root, allNew, {}, nw.dir, "", true);
    const queue = await S.openProposal(nw.dir, landed.file);
    const ticks = {};
    (queue.changes || []).forEach(c => { if (!c.decided) ticks[c.key] = "accept"; });
    await S.decideProposal(nw.dir, landed.file, ticks, "The lead", null);
    const after = draftOf(nw.dir).cards;
    const titles = after.map(c => c.title.en);
    check(JSON.stringify(after.find(c => c.id === kept)) === was && titles.includes("Row with a card's id") && titles.includes("Row with a foreign id")
          && after.length === 3,
      "bp7h every row of a sheet added as new cards and accepted is a new card, and the card whose id a row carried is as it was: "
      + JSON.stringify({ titles, kept: (after.find(c => c.id === kept) || {}).title }));
  }

  /* Cancel on the choice screen leaves the draft, the page and the calls as they were. */
  fs.writeFileSync(pickedSheet, csvOf([head, edit[2], other]));
  calls.length = 0;
  await pickSheet();
  const atChoice = count(mainHtml(), choice) === 2 && P.S.wiz?.sheetChoice === true;
  P.ACTS["wiz-cancel"]();
  check(atChoice && !P.S.wiz && P.S.section === "cards" && !calls.includes("importPlan") && !calls.includes("sheetLand")
        && Buffer.compare(bytes(dir), before) === 0 && !mainHtml().includes(choice),
    "bp7h Cancel on the choice screen closes the wizard and leaves the draft and the page unchanged");

  /* An empty sheet and a sheet with no id column each open the mapping wizard, not the patch preview. */
  const leaves = async (rows) => {
    fs.writeFileSync(pickedSheet, rows);
    calls.length = 0;
    await pickSheet();
    const w = P.S.wiz, shown = text(mainHtml());
    const f = { patch: !!w?.patch, choice: !!w?.sheetChoice, plan: !!w?.plan, planned: calls.includes("importPlan"),
      landed: calls.includes("sheetLand"), preview: /Put into the draft|matched by the id column/.test(shown), shown };
    P.ACTS["wiz-cancel"]();
    return f;
  };
  const e0 = await leaves(csvOf([head]));
  check(!e0.patch && !e0.choice && e0.planned && !e0.landed && !e0.preview && /header and no rows/.test(e0.shown),
    "bp7i a sheet with a header and no rows goes to the importer's reading, which says so, and not to the patch preview: " + e0.shown.slice(0, 80));
  const noId = head.map((h, i) => i === col("id") ? "internal_ref" : h);
  const e1 = await leaves(csvOf([noId, edit[2]]));
  check(!e1.patch && !e1.choice && e1.plan && e1.planned && !e1.landed && !e1.preview,
    "bp7j a sheet with no id column opens the mapping wizard, not the patch preview");
  check(Buffer.compare(bytes(dir), before) === 0, "bp7k and neither wrote anything");

  /* ---- 8. THE CARDS TABLE IS WHAT IT WAS -------------------------------------------------- */

  P.S.section = "cards"; P.S.ticks = new Set(); P.S.find = null; P.S.cardView = "active";
  P.paint();
  /* each row is also an object since board 901, and wears its two marks before its act; since the owner's notes of 16 December a
     press chooses the row and its menu is the list's own (moved: was data-ctx="card" and data-act="pick", a press opening the card) */
  check(rowsOf().length === 6 && rowsOf().every(r => /^<tr class="pick" data-ctx="row" data-where="card" data-act="row-pick" data-list="cards" data-id="/.test(r) && !/ ret"/.test(r)),
    "bp8a CONTROL: with nothing ticked the table's rows are the same six rows, each still a row of the list");
  check(P.visibleCards().length === 6 && P.S.ticks.size === 0, "bp8b and the page holds no tick it was not given");
  /* The heading's chip for texts missing narrows to the replies awaiting one, and ends by itself when none waits, so no list stays filtered with no control to end it. */
  const awaited = P.S.open.awaiting;
  P.S.open.awaiting = [{ lang: "pl", count: 1, ids: [ids[0]] }];
  P.S.awaitOnly = true;
  const narrowed = P.visibleCards().length;
  P.S.open.awaiting = [];
  check(narrowed === 1 && P.visibleCards().length === 6 && P.S.awaitOnly === false,
    "bp8c the missing-texts chip narrows to the waiting replies, and once none waits the list is whole again with the choice off: " + narrowed + ", " + P.S.awaitOnly);
  P.S.open.awaiting = awaited;

  /* ---- 9. ONE EXPORT BUTTON ------------------------------------------------------------------ */

  /* The tray's button and the same act pressed elsewhere: the ticked cards, or every card where none is ticked. It runs on the
     page as it is, or on a copy of ui/app.js with one line replaced (the plants below). */
  let expN = 0;
  const gridOf = (d) => csvRows(fs.readFileSync(path.join(d, "macros.csv"), "utf8"), ",");
  const two = [ids[0], ids[2]].sort().join();
  async function exportRun(source) {
    const h = loadPage({ api, uiLang: "en", source }), Pg = h.page, f = {};
    Object.assign(Pg.S, { open: await wire(S.openProject(dir)), screen: "project", section: "cards", lang: "en" });
    Pg.paint();
    Pg.ACTS.tick(el({ "data-id": ids[0] })); Pg.ACTS.tick(el({ "data-id": ids[2] }));
    const bar = h.node("#bulk").innerHTML, offered = Pg.__get("cardsActs")(Pg.__get("chosenIds")("cards")).filter(a => a.label === "Export replies");
    f.tray = offered.length === 1 && !offered[0].bar && !/bulk-export|csv-export-all/.test(bar);
    pickTo = path.join(SCRATCH, "exp-" + (++expN)); delete lastArgs.exportCards;
    await Pg.ACTS["export-cards"]();
    const got = lastArgs.exportCards && lastArgs.exportCards[1];
    f.ticked = Array.isArray(got) && got.slice().sort().join() === two && fs.existsSync(path.join(pickTo, "macros.csv"))
      && gridOf(pickTo).slice(1).map(r => r[0]).sort().join() === two && Pg.S.bulkSent === pickTo;
    /* the ticks outlive the tray: leaving the cards table does not clear them */
    Pg.S.bulkSent = ""; Pg.S.section = "intents"; Pg.paint();
    pickTo = path.join(SCRATCH, "exp-" + (++expN)); delete lastArgs.exportCards;
    await Pg.ACTS["export-cards"]();
    f.left = Pg.S.ticks.size === 2 && !!lastArgs.exportCards && lastArgs.exportCards[1] === null && Pg.S.sent === pickTo && gridOf(pickTo).length === 7;
    Pg.S.ticks = new Set(); Pg.S.sent = "";
    pickTo = path.join(SCRATCH, "exp-" + (++expN)); delete lastArgs.exportCards;
    await Pg.ACTS["export-cards"]();
    f.all = !!lastArgs.exportCards && lastArgs.exportCards[1] === null && Pg.S.sent === pickTo && fs.existsSync(path.join(pickTo, "macros.csv"));
    f.same = false;
    if (f.all) {
      const whole = path.join(SCRATCH, "exp-whole-" + expN);
      await S.exportCards(dir, null, whole);
      f.same = Buffer.compare(fs.readFileSync(path.join(pickTo, "macros.csv")), fs.readFileSync(path.join(whole, "macros.csv"))) === 0
        && gridOf(pickTo).length === 7;
    }
    f.gone = typeof Pg.ACTS["bulk-export"] === "undefined" && typeof Pg.ACTS["csv-export-all"] === "undefined";
    return f;
  }
  const ex0 = await exportRun();
  check(ex0.tray && ex0.gone, "bp9a what can be done to the replies selected holds one export, under More, and neither old act is left: " + JSON.stringify(ex0));
  check(ex0.ticked, "bp9b with cards ticked the button exports those cards alone, and the tray carries where they went: " + JSON.stringify(ex0));
  check(ex0.all && ex0.same, "bp9c with none ticked it exports every card, as the same file as the whole export, and the page carries where it went: " + JSON.stringify(ex0));
  check(ex0.left, "bp9f ticks left from the tray, then Export pressed on another page (Scenarios) sends every card, not the ticked ones: " + JSON.stringify(ex0));
  for (const [what, line, leg] of [
    ["bp9d plant:export-ids as every card whatever is ticked turns bp9b red", "      const ids = null;", "ticked"],
    ["bp9e plant:export-ids as the ticked cards only turns bp9c red", "      const ids = Array.from(S.ticks);", "all"],
    ["bp9g plant:export-ids as the ticks on any page turns bp9f red", "      const ids = S.ticks.size ? Array.from(S.ticks) : null;", "left"],
  ]) {
    if (process.env.ETIUDA_PLANTS === "off") { skipped++; process.stdout.write("  SKIP  " + what + " (ETIUDA_PLANTS=off)\n"); continue; }
    const src = pageLine(ROOT, "export-ids", line + " /* plant:export-ids */");
    const r = src ? await exportRun(src) : null;
    check(!!r && r[leg] === false, what + ": " + JSON.stringify(r));
  }

  /* ---- 10. MORE THAN TEN EDITORS ASK FIRST ------------------------------------------------------------------ */

  /* Edit on ten replies opens ten editors at once; on eleven it asks, and Cancel opens none. */
  const many = [...ids];
  for (let i = 6; i < 11; i++) many.push((await S.addCard(dir, shelfA, "Card " + String.fromCharCode(65 + i), "Another reply " + i + ".")).card.id);
  const manyPage = async (n) => {
    const H = loadPage({ api, uiLang: "en" }), E = H.page;
    Object.assign(E.S, { open: await wire(S.openProject(dir)), screen: "project", section: "cards", lang: "en" });
    E.paint();
    many.slice(0, n).forEach(id => E.ACTS.tick(el({ "data-id": id })));
    return { H, E, opened: () => Object.keys((E.S.eds && E.S.eds.win) || {}).length };
  };
  const ten = await manyPage(10);
  ten.E.ACTS["bulk-edit"]();
  check(ten.opened() === 10 && ten.E.S.cover !== "editors-many", "bp10a Edit on ten ticked replies opens ten editors with no question: " + ten.opened());
  const m1 = await manyPage(11);
  m1.E.ACTS["bulk-edit"]();
  const askedMany = { cover: m1.E.S.cover, open: m1.opened() };
  const q = text(m1.H.node("#dlg").innerHTML);
  m1.E.ACTS["cover-close"]();
  const cancelled = { cover: m1.E.S.cover, open: m1.opened() };
  const m2 = await manyPage(11);
  m2.E.ACTS["bulk-edit"]();
  m2.E.ACTS["editors-many-go"]();
  const gone = { cover: m2.E.S.cover, open: m2.opened() };
  check(askedMany.cover === "editors-many" && askedMany.open === 0 && /^Open 11 editors\? Each selected reply opens in an editor of its own\. Three show at a time, and the rest are minimised\. Cancel Open$/.test(q)
        && cancelled.cover === null && cancelled.open === 0 && gone.cover === null && gone.open === 11,
    "bp10b on eleven it asks first and opens none, Cancel opens none, and Open opens all eleven: " + JSON.stringify({ askedMany, q, cancelled, gone }));

  /* The same for scenarios: ten open at once, eleven ask, and the ticks stand through Cancel. */
  const scen = [];
  for (let i = 0; i < 11; i++) {
    const n = "ABCDEFGHIJK"[i];
    scen.push((await S.addTag(dir, "request", { en: "Scenario " + n, pl: "Sytuacja " + n })).tag.id);
  }
  const scenPage = async (n) => {
    const P11 = await manyPage(0), E = P11.E;
    E.S.section = "intents";
    E.paint();
    scen.slice(0, n).forEach(id => E.ACTS.tick(el({ "data-id": id, "data-of": "request" })));
    return Object.assign(P11, { ticked: () => Array.from(E.__get("chosenOf")("request").ids) });
  };
  const tenS = await scenPage(10);
  tenS.E.ACTS["tag-bulk-edit"]();
  check(tenS.opened() === 10 && tenS.E.S.cover !== "editors-many", "bp10c Edit on ten ticked scenarios opens ten editors with no question: " + tenS.opened());
  const s1 = await scenPage(11);
  s1.E.ACTS["tag-bulk-edit"]();
  const askedScen = { cover: s1.E.S.cover, open: s1.opened() };
  const sq = text(s1.H.node("#dlg").innerHTML);
  s1.E.ACTS["cover-close"]();
  const scenShut = { cover: s1.E.S.cover, open: s1.opened(), ticked: s1.ticked().join() === scen.join() };
  const s2 = await scenPage(11);
  s2.E.ACTS["tag-bulk-edit"]();
  s2.E.ACTS["editors-many-go"]();
  const scenGone = { cover: s2.E.S.cover, open: s2.opened() };
  check(askedScen.cover === "editors-many" && askedScen.open === 0 && /^Open 11 editors\? Each selected scenario opens in an editor of its own\. Three show at a time, and the rest are minimised\. Cancel Open$/.test(sq)
        && scenShut.cover === null && scenShut.open === 0 && scenShut.ticked && scenGone.cover === null && scenGone.open === 11,
    "bp10d on eleven scenarios it asks first and opens none, Cancel opens none and keeps the ticks, and Open opens all eleven: " + JSON.stringify({ askedScen, sq, scenShut, scenGone }));

  const bare = (await S.newProject(root, "No scenarios", [{ code: "en", name: "English" }])).dir;
  const none = loadPage({ api, uiLang: "en" });
  Object.assign(none.page.S, { open: await wire(S.openProject(bare)), screen: "project", section: "intents", lang: "en" });
  none.page.paint();
  const empty = none.node("#main").innerHTML;
  check(!/<table|<th/.test(empty) && /A scenario is what the customer came about\./.test(empty) && /data-act="tag-new"/.test(empty)
        && /<table/.test((await scenPage(0)).H.node("#main").innerHTML),
    "bp10e the Scenarios page with no scenario says what one is for, over New scenario, and no headings over nothing: " + text(empty).slice(0, 200));

  /* The deciding lines of Add every row as a new card, each made void in a scratch copy of the tree: its leg turns red. */
  copyPlants({
    root: ROOT, self: SELF, label: "bulk-page", onlyVar: "BULK_PAGE_ONLY", timeout: 240000, check,
    skip: (line) => { skipped++; process.stdout.write("  SKIP  " + line + "\n"); },
    plants: [
      { mark: "bp-route-new", leg: "bp7l", rel: "ui/app.js", line: "      void 0;" },
      { mark: "bp-as-new", leg: "bp7h every row", rel: "src/studio.mjs",
        line: "  const { catalog, report, stem } = await importCsv({ file: at, override: override || {}," },
    ],
  });

  process.stdout.write("\nbulk-page  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  if (asserted + skipped !== EXPECTED) {
    process.stderr.write("bulk-page  expected " + EXPECTED + " assertions, ran " + (asserted + skipped) + "\n");
    failed++;
  }
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "bulk-page");
  else process.stdout.write("bulk-page  kept " + SCRATCH + "\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write("bulk-page  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
