/* REVIEW AND THE PUBLISH WINDOW TAKE OVER FROM THE CHECKS, CHANGES AND SPREADSHEET PAGES, WHICH GO.
 *
 *     node tests/review-publish.mjs [--keep]
 *
 * The designer's notes and sheets (sections 1 and 2) with the owner's corrections: a likely commitment and a number changed in
 * another reply are ordinary Review cards in the Findings category, one finding a card; the commitment's answers are Mark as a
 * commitment (A), Not a commitment (R), Correct the reply (E) and Later (S), with no press that answers the rest; each change opens in
 * place inside the publish window from its counts, with its own Undo, and the window asks for nothing more; a path's end is no
 * longer a finding anywhere.
 *
 * The page's own code runs on tests/page-stand-in.mjs over the real verbs of src/studio.mjs on a scratch catalog: markup, state and
 * files. The focus, the keys and the note kept across an Undo need a real document: headless Chrome on ui/index.html with a stand-in
 * window.STUDIO answering from the same catalog (no Electron window).
 *   rv1  a likely commitment is a card of its own, found by Studio: the reply's words in the finding's language with the promise
 *        marked to its sentence's end, why it is here beside them; A Mark as a commitment, R Not a
 *        commitment, E Correct the reply, S Later, and no press that answers the other commitments
 *   rv2  a number changed in another reply is a card of its own: the number marked, the reply it was changed in named, and that
 *        change read as one from the list of changes; A Correct the reply, R Leave as it is, S Later, no E
 *   rv3  one reply holding a commitment and a changed number is two cards, keyed apart
 *   rv4  A and R are written at once, each said in the Undo line in its own words
 *   rv5  what they wrote: the reply marked commits the firm, as one listed change; the promise turned down and the number left as
 *        it is are no longer found, and their cards are gone. Ctrl Z walks all three back, one press an answer (rv5u)
 *   rv6  E on a commitment, and A on a number, open the reply's editor at the words in their language and leave the card waiting;
 *        the key E does what the button does
 *   rv7  a path's end is no longer a finding: no lint row, no count, no line in the editor, no mark or press on the Paths map
 *   rv8  the Checks, Changes and Spreadsheet pages are gone: no row in the catalog's list, no page painted for their sections, none
 *        of their painters left; Export replies and Import into this catalog are still acts
 *   rv9  the sentences that offered an undo from Changes name the publish window's list instead, in English and Polish
 *   rv10 five likely commitments: at the open, after Not and after Mark from the editor's bubble, the walk F8 takes, Review's cards
 *        and a fresh open name the same ones, and Review's number on the rail is every finding waiting, the commitments among them
 *   rv11 nothing of the old arrangements is left: no act lint-as, lint-sug or lint-dismiss, no state lintAs or lsugOpen, none of
 *        their words
 *   rv12 the mark the answer wrote is a row of the publish window's list, and its Undo there takes the mark back and the finding returns
 *   rv13 in Polish the two new cards are Polish whole: their chips, lines and answers, no English left
 *   rv15 Not a commitment and Mark as a commitment from the editor's bubble are held by the card window: nothing is written before
 *        its Save, read from a fresh open, and its Save writes each
 *   rv16 the answers of a catalog's Review can be undone after another catalog's Review and a rename; an answer whose reply has
 *        changed since stays, and Undo says why
 *   rv17 a finding no note publishes over, a marker line or a former scenario token, is never offered Leave as it is: not on its card (whose
 *        buttons are its menu), not by R, nor by A where nothing can be opened; the findings beside it are left all the same, and one sent
 *        through anyway is refused as before
 *   rv18 a finding that belongs to no reply, a scenario's, cannot be left: sent through it is refused at the write, so it is not offered either
 *   rv19 the rail's count of replies follows Accept all and its Undo, with no other page opened
 *   pw1  the publish window's counts are buttons that say whether their list is open; a count of nought and "as in rev" are plain;
 *        "1 other change" counts a category renamed
 *   pw2  a count pressed opens its changes in place under the counts, one row a change: the reply, the language, before and after,
 *        the time and one Undo for a change made in two languages; pressed again it shuts, and another count takes its place
 *   pw3  a new reply is shown whole, a retired one struck, a category renamed under "other change"
 *   pw4  Undo undoes that change: the row leaves, the counts and the checks are read again, and Confirm then sends the new draft's
 *        print
 *   pw5  a catalog on no team: the same counts under the teams, headed "In the draft", opening the same rows with the same Undo
 *   pw6  the list asks for nothing: no confirm or "seen" press anywhere in the window, open or shut
 *   The keys (a mouse press keeps the focus, Enter, Escape, the note kept after an Undo) are tests/publish-keys.mjs, in a real
 *   page in headless Chrome, since the stand-in has no focus.
 * THE PLANTS (tests/plant-copy.mjs pageLine, in memory): each marked line of ui/app.js replaced turns its leg red. Off under
 * ETIUDA_PLANTS=off, each then counted as skipped.
 *
 * PROVED BY MAKING IT FAIL: REVIEW_PUBLISH_APP=<a copy of ui/app.js> reads that copy instead.
 *
 * Exit 0 when every check holds, 1 when any fails.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as S from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage, engineVars } from "./page-stand-in.mjs";
import { pageLine } from "./plant-copy.mjs";
import { uiCode, UI_TABLE } from "./ui-code.mjs";
import { LINT_FRAMES } from "../src/lint-said.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "review-publish");
const SOURCE = process.env.REVIEW_PUBLISH_APP ? fs.readFileSync(process.env.REVIEW_PUBLISH_APP, "utf8") : undefined;
const KEEP = process.argv.includes("--keep");
/* rv1 to rv13, rv5b, rv5u, rv10 read at two more steps, rv14, rv15, rv16, rv17, rv18, pw1 to pw7, and eight plants */
const EXPECTED = 14 + 1 + 2 + 1 + 1 + 2 + 7 + 7 + 1 + 1;
const NB = String.fromCharCode(160);

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line, detail) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + (detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n"); }
}
const wire = (p) => Promise.resolve(p)
  .then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const said = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&amp;/g, "&").split(NB).join(" ").replace(/\s+/g, " ").trim();
const el = (attrs) => ({ getAttribute: (k) => (attrs[k] == null ? null : attrs[k]), setAttribute() {}, closest: () => null,
  classList: { toggle() {}, add() {}, remove() {}, contains: () => false } });
const get = (P, n) => { try { return P.__get(n); } catch (e) { return undefined; } };

/* ---- the catalog: invented words, two languages, published once and then changed ---- */
const two = (s) => { const [en, pl] = s.split("|"); return { en, pl }; };
const CARDS = [
  ["Delivery", "Parcel delayed|Opóźniona paczka",
    "The parcel is still with the courier. We will refund the delivery cost if it does not arrive by Friday.|Paczka jest jeszcze u kuriera. Zwrócimy koszt dostawy, jeśli nie dotrze do piątku."],
  ["Delivery", "Courier costs|Koszt kuriera", "Courier delivery costs 18 PLN and takes two working days.|Dostawa kurierem kosztuje 18 PLN i trwa dwa dni robocze."],
  ["Returns", "Returns window|Termin zwrotu", "A lamp can be returned within 30 days of delivery, in its original box.|Lampę można zwrócić w ciągu 30 dni od dostawy, w oryginalnym pudełku."],
  ["Returns", "Return label|Etykieta zwrotna", "The label is attached to this message. It is valid for 30 days, the same as the time for a return.|Etykieta jest w załączniku. Jest ważna 30 dni, tak samo jak termin zwrotu."],
  ["Returns", "Return by courier|Zwrot kurierem", "The courier collects the box from the door on the day chosen.|Kurier odbiera pudełko spod drzwi w wybranym dniu."],
  ["Repairs", "Broken shade|Stłuczony klosz", "We will send a new shade free of charge this week.|Wyślemy nowy klosz bezpłatnie w tym tygodniu."],
  ["Repairs", "Flickering bulb|Migająca żarówka", "A bulb often flickers in a loose socket.|Żarówka często miga w luźnej oprawce."],
  ["Payments", "Paying by transfer|Płatność przelewem", "The order is sent once the transfer arrives.|Zamówienie wychodzi po zaksięgowaniu przelewu."],
];
const SHELVES = { Delivery: "Delivery|Dostawa", Returns: "Returns|Zwroty", Repairs: "Repairs|Naprawy", Payments: "Payments|Płatności" };

let made = 0;
async function catalog(root, { publish = true, change = true } = {}) {
  const dir = (await S.newProject(root, "Harbour lamps " + (++made), [{ code: "en", name: "English" }, { code: "pl", name: "Polski" }])).dir;
  const shelf = {}, id = {};
  for (const [k, v] of Object.entries(SHELVES)) shelf[k] = (await S.addTag(dir, "shelf", two(v))).tag.id;
  for (const [sh, t, b] of CARDS) { const T2 = two(t), B2 = two(b); id[T2.en] = (await S.addCard(dir, shelf[sh], T2.en, B2.en, "plain", { title: T2, body: B2 })).card.id; }
  if (publish) {
    const share = path.join(root, "share-" + made);
    fs.mkdirSync(share, { recursive: true });
    await S.setPublishFolder(dir, share);
    await S.publishProject(dir, { now: "2026-12-09T10:20:00.000Z" });
  }
  if (change) {
    /* the number 30 changed to 14 in one reply while another still has it; a change in two languages at once; a new reply; a retired
       one; a category renamed */
    await S.saveCard(dir, id["Returns window"], { body: two("A lamp can be returned within 14 days of delivery, in its original box.|Lampę można zwrócić w ciągu 14 dni od dostawy, w oryginalnym pudełku.") });
    await S.saveCard(dir, id["Courier costs"], { body: two("Courier delivery costs 22 PLN and takes two working days.|Dostawa kurierem kosztuje 22 PLN i trwa dwa dni robocze.") });
    id["Spare bulbs"] = (await S.addCard(dir, shelf.Repairs, "Spare bulbs", "Every lamp takes an E27 bulb, up to 60 W.", "plain",
      { title: two("Spare bulbs|Zapasowe żarówki"), body: two("Every lamp takes an E27 bulb, up to 60 W.|Do każdej lampy pasuje żarówka E27, do 60 W.") })).card.id;
    await S.retireCard(dir, id["Return by courier"]);
    await S.renameTag(dir, shelf.Payments, two("Payments and invoices|Płatności i faktury"));
  }
  return { dir, id, shelf };
}

const VERBS = ["saveCard", "commitCards", "dismissLikely", "dismissChangedNumber", "leaveFinding", "changesSince", "undoChange",
  "dismissMany", "undoBulk", "cardHistory", "listProposals"];
function pageOn(root, uiLang, extra, src) {
  const api = {
    open: (d) => wire(S.openProject(d)),
    projects: () => wire(S.listProjects(root)),
    proposals: (d) => wire(S.listProposals(d)),
    proposalOpen: (d, f, l) => wire(S.openProposal(d, f, { lang: l })),
    desks: () => Promise.resolve({ error: null, desks: [] }),
    tabs: () => Promise.resolve({ error: null }),
    publishPlan: (d) => wire(S.publishPlan(d)),
  };
  /* The page's verbs as the shell serves them: an answer's writes go through the named exports, and its Undo through answerUndo. */
  for (const k of VERBS) api[k] = (...a) => wire(S[k](...a));
  api.answerUndo = (d, id) => wire(S.undoAnswer(d, id));
  Object.assign(api, extra || {});
  const R = loadPage({ api, uiLang, source: src === undefined ? SOURCE : src, vars: engineVars() });
  R.page.S.host = { tour: { offered: true }, langs: S.builtLangs() };
  return R;
}
async function onReview(R, dir, uiLang) {
  const P = R.page;
  Object.assign(P.S, { open: await wire(S.openProject(dir)), screen: "project", section: "proposals", lang: uiLang || "en", sel: null });
  const load = get(P, "stkLoad");
  if (load) await load();
  return P;
}
const items = (P) => (P.S.stack && P.S.stack.items) || [];
const findingCards = (P, kind) => items(P).filter((x) => x.kind === "check" && x.finding && x.finding.kind === kind);
function inHand(P, key) {
  const pile = get(P, "stkPile")(), st = P.S.stack, at = pile.findIndex((x) => x.key === key);
  st.at = at; st.hand = key; st.quiet = 0;
  return pile[at];
}
const keysOf = (h) => [...String(h).matchAll(/<button type="button" class="stk-k[^"]*"[^>]*><kbd>([^<]+)<\/kbd>([^<]*)<\/button>/g)].map((m) => m[1] + " " + m[2]);

async function review(root) {
  const { dir, id } = await catalog(root);
  const sent = [];
  const R = pageOn(root, "en", { dismissMany: (d, list) => { sent.push(JSON.parse(JSON.stringify(list))); return wire(S.dismissMany(d, list)); } });
  const P = await onReview(R, dir);
  const card = get(P, "stkCardHtml");

  /* ---- rv1 ---- */
  const cm = findingCards(P, "commitment"), parcel = cm.find((x) => x.finding.card === id["Parcel delayed"]);
  const h1 = parcel && card ? card(parcel) : "";
  const mark1 = (/<mark class="stk-mk">([^<]*)<\/mark>/.exec(h1) || [])[1] || "";
  const side1 = said((/<div class="ba-side">([\s\S]*?)<\/div>/.exec(h1) || [])[1]);
  const found1 = (await S.openProject(dir)).lint.rows.filter((r) => r.kind === "commitment").map((r) => r.card + "|" + r.phrase).sort();
  check(JSON.stringify(cm.map((x) => x.finding.card + "|" + x.finding.phrase).sort()) === JSON.stringify(found1) && found1.length >= 2
      && !!parcel && /^Studio found \d+ /.test(said(get(P, "stkHeadHtml")([...get(P, "stkView")().groups.values()].find((g) => g.rows.some((x) => x.key === parcel.key)))))
      && mark1 === "We will refund the delivery cost if it does not arrive by Friday." && /^The parcel is still with the courier\./.test(said((/<div class="ba-words">([\s\S]*)/.exec(h1) || [])[1]))
      && /Why it is here/.test(side1) && /carries a stamp on every desk\.$/.test(side1.trim())
      && keysOf(h1).join("|") === "A Mark as a commitment|R Not a commitment|E Correct the reply|S Later"
      && !/Shift R|rest are not/i.test(h1),
    "rv1 a likely commitment is a Review card of its own found by Studio, the promise marked to its sentence's end, why it is here beside it,"
    + " and A, R, E and S its four answers; every commitment the catalog holds is a card",
    { n: cm.length, found: found1.length, mark1, side1, keys: keysOf(h1) });

  /* ---- rv2 ---- */
  const nm = findingCards(P, "changed-number"), label = nm.find((x) => x.finding.card === id["Return label"]);
  const h2 = label && card ? card(label) : "";
  const note2 = (/<p class="stk-flag-note[^"]*">([\s\S]*?)<\/p>/.exec(h2) || [])[1] || "";
  check(!!label && label.tag === "Number changed elsewhere" && /<mark class="stk-mk">30<\/mark>/.test(h2)
      && said(h2).indexOf("30 was changed in “Returns window”. This reply still has it.") >= 0
      && /^<b>Returns window<\/b><br>/.test(note2) && /<del>30<\/del>/.test(note2) && /<ins>14<\/ins>/.test(note2)
      && keysOf(h2).join("|") === "A Correct the reply|R Leave as it is|S Later",
    "rv2 a number changed elsewhere is a Review card of its own: the number marked, the reply it changed in and that change,"
    + " and A, R and S its answers", { tag: label && label.tag, text: said(h2), note2, keys: keysOf(h2) });

  /* ---- rv3: one reply holding both ---- */
  await S.saveCard(dir, id["Return label"], { body: two("We will refund the label if it does not arrive by Friday. It is valid for 30 days.|Zwrócimy koszt etykiety, jeśli nie dotrze do piątku. Jest ważna 30 dni.") });
  P.S.open = await wire(S.openProject(dir));
  if (P.S.stack) P.S.stack.stale = true;
  if (get(P, "stkLoad")) await get(P, "stkLoad")();
  const both = items(P).filter((x) => x.kind === "check" && x.finding && x.finding.card === id["Return label"]);
  check(both.length === 2 && both[0].key !== both[1].key && both.map((x) => x.finding.kind).sort().join() === "changed-number,commitment",
    "rv3 a reply holding a likely commitment and a changed number is two cards, keyed apart", both.map((x) => x.key));

  /* ---- rv4: A, R and R are written at once ---- */
  const answer = get(P, "stkAnswer");
  const shade = findingCards(P, "commitment").find((x) => x.finding.card === id["Broken shade"]);
  const parcel2 = findingCards(P, "commitment").find((x) => x.finding.card === id["Parcel delayed"]);
  const label2 = findingCards(P, "changed-number").find((x) => x.finding.card === id["Return label"]);
  const listBefore = (await S.changesSince(dir)).list.length;
  const written = async () => { await get(P, "stkWritten")(); await sleep(30); };
  const lineNow = () => String((P.S.undo && P.S.undo.review && P.S.undo.said) || "").split(NB).join(" ");
  const answers = [[shade, "yes"], [parcel2, "no"], [label2, "no"]], lines = [];
  for (const [x, a] of answers) if (x) { inHand(P, x.key); answer(a); await written(); lines.push(lineNow()); }
  const disk = await S.openProject(dir), shadeCard = disk.draft.cards.find((c) => c.id === id["Broken shade"]);
  check(!!shade && !!parcel2 && !!label2 && JSON.stringify(lines) === JSON.stringify(["Marked as a commitment: Broken shade",
      "Not a commitment: Parcel delayed", "Left as it is: Return label"]) && !!shadeCard && shadeCard.commits === true,
    "rv4 A and R are written at once, each said in the Undo line in its own words", { lines, commits: !!(shadeCard && shadeCard.commits) });

  /* ---- rv5: what they wrote ---- */
  const after = disk, listed = await S.changesSince(dir);
  const shadeNow = shadeCard;
  const gone = [shade, parcel2, label2].filter(Boolean).every((x) => !get(P, "stkPile")().some((y) => y.key === x.key));
  const notes5 = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8")).notPromises || {};
  const likely5 = get(P, "likelyFor");
  const bubbles = [id["Parcel delayed"], id["Broken shade"]].filter((c) => !!likely5(P.cardById(c)));
  check(!!parcel2 && JSON.stringify(sent) === JSON.stringify([[{ id: id["Parcel delayed"], phrase: parcel2.finding.phrase }]])
      && notes5[id["Parcel delayed"]] === parcel2.finding.phrase && !bubbles.length,
    "rv5b Not a commitment sends the card and its words in one dismissMany, the project keeps them, and neither the reply turned down"
    + " nor the one marked offers the editor's commitment bubble any more", { sent, notes5, bubbles });
  check(!!shadeNow && shadeNow.commits === true && listed.list.length === listBefore + 1
      && !after.lint.rows.some((r) => r.kind === "commitment" && (r.card === id["Parcel delayed"] || r.card === id["Broken shade"]))
      && !after.lint.rows.some((r) => r.kind === "changed-number" && r.card === id["Return label"]) && gone,
    "rv5 the reply is marked as one listed change, the promise turned down and the number left are no longer found, and their"
    + " cards are gone", { commits: shadeNow && shadeNow.commits, listed: [listBefore, listed.list.length], gone });

  /* ---- rv5u: Ctrl Z walks them back, one press an answer ---- */
  const walk = [];
  for (let i = 0; i < 3; i++) { get(P, "stkUndo")(); await written(); walk.push(lineNow()); }
  const undone = await S.openProject(dir), shadeBack = undone.draft.cards.find((c) => c.id === id["Broken shade"]);
  const kept5 = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8"));
  const pile5 = get(P, "stkPile")();
  check(JSON.stringify(walk) === JSON.stringify(["Undone: Return label", "Undone: Parcel delayed", "Undone: Broken shade"])
      && !!shadeBack && !shadeBack.commits && !(kept5.notPromises || {})[id["Parcel delayed"]] && !kept5.findingsLeft
      && undone.lint.rows.some((r) => r.kind === "commitment" && r.card === id["Parcel delayed"])
      && undone.lint.rows.some((r) => r.kind === "changed-number" && r.card === id["Return label"])
      && (await S.changesSince(dir)).list.length === listBefore
      && [shade, parcel2, label2].every((x) => x && pile5.some((y) => y.key === x.key)),
    "rv5u Ctrl Z walks the three back, one press an answer: the mark off, the findings found again, the cards in the pile",
    { walk, commits: shadeBack && shadeBack.commits, left: kept5.findingsLeft, err: P.errText && P.errText() });
  for (const [x, a] of answers) if (x) { inHand(P, x.key); answer(a); await written(); }

  /* ---- rv12: the mark the answer wrote, in the publish window's list, and its Undo there ---- */
  const opened12 = await wire(S.openProject(dir));
  opened12.project.teams = [{ team: "t-0123456789abcdef" }];
  Object.assign(P.S, { open: opened12, screen: "project", section: "cards", sel: null, cover: null, tabs: [{ dir, name: "Harbour lamps", rev: 1 }] });
  await P.ACTS.publish();
  const mark12 = (P.S.chg && P.S.chg.list || []).find((e) => (e.cards || []).some((c) => c && c.id === id["Broken shade"] && c.now && c.now.commits));
  const rows12 = get(P, "prRows")(), k12 = ["n", "c", "r", "o"].find((k) => rows12[k].some((x) => mark12 && x.e.n === mark12.n));
  P.S.prList = k12 || null;
  const list12 = k12 ? String(get(P, "prListHtml")("")) : "";
  const row12 = rowsOf(list12).find((r) => /Broken shade/.test(said(r))) || "";
  if (mark12 && P.ACTS["pr-undo"]) await P.ACTS["pr-undo"](el({ "data-n": String(mark12.n) }));
  await sleep(30);
  const back12 = await S.openProject(dir), shade12 = back12.draft.cards.find((c) => c.id === id["Broken shade"]);
  check(!!mark12 && k12 === "c" && /This reply commits the firm/.test(said(row12)) && row12.indexOf('data-act="pr-undo" data-n="' + mark12.n + '"') >= 0
      && !!shade12 && !shade12.commits && back12.lint.rows.some((r) => r.kind === "commitment" && r.card === id["Broken shade"]),
    "rv12 the mark the answer wrote is a row of the publish window's list under the replies changed, and its Undo there takes the mark"
    + " back, the commitment found again", { n: mark12 && mark12.n, k12, row: said(row12), commits: shade12 && shade12.commits });
  P.S.cover = null; P.S.prList = null;

  /* ---- rv6: E and the number's A open the editor at the words, on a catalog of its own, its findings not yet answered ---- */
  const { dir: dir6 } = await catalog(root);
  const R6 = pageOn(root, "en");
  const P6 = await onReview(R6, dir6);
  const answer6 = get(P6, "stkAnswer");
  const jumps6 = [], jump6 = P6.ACTS.jump;
  P6.ACTS.jump = (e) => { jumps6.push(e.getAttribute("data-find")); return jump6(e); };
  const flick = findingCards(P6, "commitment")[0];
  let e6 = null;
  if (flick) {
    inHand(P6, flick.key);
    answer6("edit");
    e6 = { section: P6.S.section, sel: P6.S.sel, lang: P6.S.lang, answered: Object.keys(P6.S.stack.answers).length };
  }
  P6.S.section = "proposals"; P6.S.lang = "en";
  if (get(P6, "stkLoad")) await get(P6, "stkLoad")();
  const stillE = !!flick && items(P6).some((x) => x.key === flick.key);
  const num = findingCards(P6, "changed-number")[0];
  let a6 = null;
  if (num) {
    inHand(P6, num.key);
    answer6("yes");
    a6 = { section: P6.S.section, sel: P6.S.sel, lang: P6.S.lang, answered: Object.keys(P6.S.stack.answers).length };
  }
  P6.S.section = "proposals"; P6.S.lang = "en";
  if (get(P6, "stkLoad")) await get(P6, "stkLoad")();
  const stillA = !!num && items(P6).some((x) => x.key === num.key);
  /* the key: E on the card in hand, as the button */
  let k6 = null;
  const flick2 = findingCards(P6, "commitment")[0];
  if (flick2) {
    inHand(P6, flick2.key);
    const ev = { key: "e", target: { closest: () => null }, ctrlKey: false, shiftKey: false, altKey: false, metaKey: false,
      preventDefault() {}, stopImmediatePropagation() {} };
    R6.doc.heard.filter((h) => h.type === "keydown").forEach((h) => h.fn(ev));
    k6 = { section: P6.S.section, sel: P6.S.sel };
  }
  const finds6 = !!flick && !!num && jumps6[0] === get(P6, "mgPhrase")(flick.finding.phrase) && jumps6[1] === String(num.finding.number)
    && jumps6[2] === jumps6[0];
  check(finds6 && !!e6 && e6.section === "cards" && e6.sel === flick.finding.card && e6.lang === flick.finding.lang && e6.answered === 0 && stillE
      && !!a6 && a6.section === "cards" && a6.sel === num.finding.card && num.finding.langs.indexOf(a6.lang) >= 0 && a6.answered === 0 && stillA
      && !!k6 && k6.section === "cards" && k6.sel === flick2.finding.card,
    "rv6 E on a commitment and A on a number open the reply at the words in their language, the card still waiting; the key E as the"
    + " button; the editor is told the words to find", { e6, a6, k6, stillE, stillA, jumps6 });
  R6.page.S.open = null;
  R.page.S.open = null;
  return { dir, id };
}

/* ---- rv7: a path's end is no longer a finding ---- */
async function pathEnds(root) {
  const { dir, id } = await catalog(root, { publish: false, change: false });
  await S.saveCard(dir, id["Parcel delayed"], { next: [id["Courier costs"]] });
  const o = await S.openProject(dir);
  const rows = o.lint.rows.filter((r) => r.kind === "ends" || /terminus/i.test(String(r.what || "")));
  const R = pageOn(root, "en");
  const P = R.page;
  Object.assign(P.S, { open: await wire(S.openProject(dir)), screen: "project", section: "paths", lang: "en", sel: id["Courier costs"] });
  const c = P.cardById(id["Courier costs"]);
  const there = typeof P.nextHtml === "function" && typeof P.pathsModel === "function";
  const next = there ? P.nextHtml(c) : "";
  const model = P.pathsModel ? P.pathsModel(id["Parcel delayed"]) : null;
  const ends = model && model.nodes ? Object.values(model.nodes).filter((n) => n.ends).length : 0;
  let map = "";
  /* the map from the path's first reply, not the index of maps */
  try { if (there) get(P, "pm")().root = id["Parcel delayed"]; P.paint(); map = R.node("#main").innerHTML; } catch (e) { map = "threw " + e.message; }
  const nodes = (map.match(/data-ctx="card" data-where="node"/g) || []).length;
  const code = SOURCE !== undefined ? SOURCE : fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");
  check(there && nodes >= 2 && !rows.length && !("ends" in o.lint) && !/Terminus/i.test(next) && !/end-dismiss/.test(next) && !ends
      && !/paths-ends-meant|pm-ends/.test(map) && !/Confirm these termini|Terminus: nothing comes next/.test(code),
    "rv7 a path's end is no longer a finding: no row, no count, no line in the editor, no mark or press on the map",
    { there, nodes, rows: rows.length, ends: o.lint.ends, next: /Terminus/i.test(next), model: ends, map: /pm-ends|paths-ends-meant/.test(map) });
}

/* ---- rv8: the three pages are gone ---- */
async function pages(root) {
  const { dir } = await catalog(root, { publish: false, change: false });
  const R = pageOn(root, "en");
  const P = R.page;
  Object.assign(P.S, { open: await wire(S.openProject(dir)), screen: "project", section: "cards", lang: "en", sel: null });
  P.paintRail();
  const rail = R.node("#rail").innerHTML;
  const rows = ["lint", "changes", "import"].filter((v) => rail.indexOf('data-v="' + v + '"') >= 0);
  const painted = [];
  for (const [sec, words] of [["lint", "What the checks found"], ["changes", "since rev"], ["import", "To a spreadsheet"]]) {
    P.S.section = sec;
    try { P.paintMain(); } catch (e) { painted.push(sec + ":threw"); continue; }
    if (R.node("#main").innerHTML.indexOf(words) >= 0) painted.push(sec);
  }
  const left = ["paintLint", "paintChanges", "paintImportAffordance", "bkHtml", "bkGroups", "chgRowHtml"].filter((n) => typeof get(P, n) === "function");
  const acts = ["export-cards", "import"].filter((a) => typeof P.ACTS[a] !== "function");
  check(!rows.length && !painted.length && !left.length && !acts.length,
    "rv8 the Checks, Changes and Spreadsheet pages are gone from the catalog's list, from its sections and from the code; Export"
    + " replies and Import into this catalog stay acts", { rows, painted, left, acts });

  /* The designer's words for where an undo now lives; only the reference to Changes changed. */
  const NEW = [
    ["The removal can be undone from the list of changes in the Publish window.", "Usunięcie można cofnąć na liście zmian w oknie publikacji."],
    ["removing {CODE} discards its text from the draft: {CARDS}, {INTENTS}, {CATS}. Replies pinned to it: {PINS}. A published revision keeps a copy, and the removal can be undone from the list of changes in the Publish window. Ask again to remove it.",
      "usunięcie {CODE} usuwa jego tekst ze szkicu: {CARDS}, {INTENTS}, {CATS}. Odpowiedzi przypięte do niego: {PINS}. Kopia zostaje w opublikowanej wersji, a usunięcie można cofnąć na liście zmian w oknie publikacji. Ponowne kliknięcie usunie ten język."],
  ];
  const Ppl = loadPage({ api: {}, uiLang: "pl", source: SOURCE }).page;
  const unpaired = NEW.filter(([en, pl]) => Ppl.T(en) !== pl).map(([en]) => en.slice(0, 40));
  const texts = ["ui/app.js", "ui/lang.js", "src/studio.mjs"].map((f) => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n");
  const stale = (texts.match(/undone from Changes|na liście Zmiany/g) || []).length;
  const framed = fs.readFileSync(path.join(ROOT, "src", "studio.mjs"), "utf8").indexOf(JSON.stringify(NEW[1][0])) >= 0;
  check(!unpaired.length && !stale && framed,
    "rv9 the removal's and a language removal's sentences send the person to the list of changes in the Publish"
    + " window, in English and in Polish, and nothing names the Changes page", { unpaired, stale, framed });
}

/* ---- rv10: the walk, Review and a fresh open name the same commitments; the rail counts them with the rest ---- */
const ROUTES = [["d1", "Refund, three days", "The refund leaves us within three days."],
  ["d2", "Refund, reaching the card", "The refund reaches your card within three days of the parcel."],
  ["l1", "Postage back", "I'll refund the postage today."],
  ["d3", "Refund, back the way you paid", "The parcel travels by courier. A refund goes back the way you paid, and the money shows in a few days."],
  ["n1", "Refund, sent", "I've refunded the full amount."],
  ["x1", "Opening hours", "The studio is open from nine to five."]];
/** A press in the window that shows card `id`, as its own foot's button is pressed. */
async function pressIn(P, act, id) {
  const w = P.__get("edsHere")().win, k = Object.keys(w).find((v) => w[v].id === id);
  await P.ACTS[act]({ getAttribute: () => null, closest: (sel) => (sel === ".edw" && k ? { getAttribute: (a) => (a === "data-wk" ? k : null) } : null) });
}
const commits = async (dir, cid) => !!((await S.openProject(dir)).draft.cards.find((c) => c.id === cid) || {}).commits;
const likelyOf = async (dir, cid) => (await S.openProject(dir)).lint.rows.some((r) => r.kind === "commitment" && r.card === cid);
async function routes(root, src) {
  const dir = (await S.newProject(root, "Routes " + (++made), [{ code: "en", name: "English" }, { code: "pl", name: "Polski" }])).dir;
  const shelf = (await S.addTag(dir, "shelf", { en: "Returns", pl: "Zwroty" })).tag.id;
  const id = {};
  for (const [k, title, body] of ROUTES) id[k] = (await S.addCard(dir, shelf, title, body)).card.id;
  const R = pageOn(root, "en", null, src), P = R.page;
  Object.assign(P.S, { open: await wire(S.openProject(dir)), screen: "project", section: "cards", lang: "en", sel: null });
  const waits = (r) => r.severity === "error" || r.severity === "warning" || r.kind === "commitment" || r.kind === "changed-number";
  const look = async () => {
    const walk = get(P, "mgWalk")().filter((x) => x.r && x.r.kind === "commitment").map((x) => x.card).sort();
    const was = { section: P.S.section, sel: P.S.sel };
    P.S.section = "proposals";
    if (P.S.stack) P.S.stack.stale = true;
    await get(P, "stkLoad")();
    const review = findingCards(P, "commitment").map((x) => x.finding.card).sort();
    P.paintRail();
    const rail = +((/data-v="proposals"[^>]*>[\s\S]*?<span class="num">(\d+)<\/span>/.exec(R.node("#rail").innerHTML) || [])[1] || -1);
    Object.assign(P.S, was);
    const fresh = (await S.openProject(dir)).lint.rows;
    const found = fresh.filter((r) => r.kind === "commitment").map((r) => r.card).sort();
    const n = { walk, review, rail, found, waiting: fresh.filter(waits).length };
    n.ok = JSON.stringify(walk) === JSON.stringify(found) && JSON.stringify(review) === JSON.stringify(found) && rail === n.waiting;
    return n;
  };
  const steps = [["at the open", await look()]];
  Object.assign(P.S, { section: "cards", sel: id.l1 });
  P.paint();
  await P.ACTS["mg-not"]();
  /* moved: was written at the press; Not a commitment is held by the card window until its Save, as Mark is */
  const held = { notWritten: !(await likelyOf(dir, id.l1)) };
  await pressIn(P, "ce-save", id.l1);
  await P.flush();
  held.notSaved = !(await likelyOf(dir, id.l1));
  steps.push(["after Not from the bubble", await look()]);
  Object.assign(P.S, { section: "cards", sel: id.n1 });
  P.paint();
  P.ACTS["mg-mark"]();
  /* moved: was written at the press; the mark from the margin is the card window's, held until that window's Save */
  await P.flush();
  held.markWritten = await commits(dir, id.n1);
  await pressIn(P, "ce-save", id.n1);
  await P.flush();
  held.markSaved = await commits(dir, id.n1);
  steps.push(["after Mark from the bubble", await look()]);
  const ok = steps.every((s) => s[1].ok) && steps[0][1].found.length === 5 && steps[2][1].found.length === 3;
  const heldOk = !held.notWritten && held.notSaved && !held.markWritten && held.markSaved;
  return { ok, steps, held, heldOk };
}

/* ---- rv11: nothing of the old arrangements is left ---- */
const OLD_WORDS = ["One list", "Arrange", "By kind", "Show them", "Hide them", "Promise suggestions: {N}", "Replies that read like a promise, to look over."];
function leftovers(src) {
  const R = loadPage({ api: {}, uiLang: "en", source: src === undefined ? SOURCE : src });
  const acts = ["lint-as", "lint-sug", "lint-dismiss"].filter((a) => typeof R.page.ACTS[a] === "function");
  const mine = src === undefined ? SOURCE : src;
  const code = typeof mine === "string" ? mine : mine && typeof mine === "object" ? Object.values(mine).join("\n") : uiCode(ROOT, { except: [UI_TABLE] });
  const table = fs.readFileSync(path.join(ROOT, UI_TABLE), "utf8");
  const words = OLD_WORDS.filter((w) => code.indexOf('T("' + w + '"') >= 0 || table.indexOf('"' + w + '":') >= 0);
  const state = ["lintAs", "lsugOpen"].filter((n) => new RegExp("\\b" + n + "\\b").test(code));
  return { ok: !acts.length && !words.length && !state.length, acts, words, state };
}

/* ---- rv13: the new cards in Polish ---- */
async function polish(root) {
  const { dir, id } = await catalog(root);
  const R = pageOn(root, "pl");
  const P = await onReview(R, dir, "pl");
  const card = get(P, "stkCardHtml");
  const cm = findingCards(P, "commitment").find((x) => x.finding.card === id["Parcel delayed"]);
  const nm = findingCards(P, "changed-number").find((x) => x.finding.card === id["Return label"]);
  const h = (cm ? card(cm) : "") + (nm ? card(nm) : "");
  /* the words of the page, not the reply's: the strip, the lines under the words and the answers */
  const page = h.replace(/<div class="ba-words"><p>[\s\S]*?<\/p>/g, "").replace(/<mark[^>]*>[\s\S]*?<\/mark>/g, "");
  const ui = said(page);
  const EN = ["Why it is here", "Number changed elsewhere", "found by Studio", "Mark as a commitment", "Not a commitment",
    "Correct the reply", "Leave as it is", "Later", "carries a stamp", "was changed in", "still has it", "English"];
  const english = EN.filter((w) => ui.indexOf(w) >= 0);
  const T = P.T, PL = ["Why it is here", "Number changed elsewhere", "Mark as a commitment", "Not a commitment", "Correct the reply",
    "Leave as it is", "Later"].map((w) => T(w));
  const polishMissing = PL.filter((w) => ui.indexOf(w) < 0);
  check(!!cm && !!nm && !english.length && !polishMissing.length && PL[0] !== "Why it is here",
    "rv13 in Polish the commitment's card and the changed number's card are Polish whole: their tags, lines and answers, no"
    + " English left", { english, polishMissing, ui: ui.slice(0, 300) });
  R.page.S.open = null;
}

/* ---- rv17: what no note publishes over is not offered to be left ---- */
async function noteless(root, src) {
  const { dir, id } = await catalog(root, { publish: false, change: false });
  const at = path.join(dir, "draft.json"), doc = JSON.parse(fs.readFileSync(at, "utf8")), bodyOf = (t) => doc.cards.find((c) => c.id === id[t]).body;
  bodyOf("Broken shade").en = "We post a shade.\n[step]\nIt comes soon.";
  bodyOf("Paying by transfer").en += " About {INTENT}.";
  bodyOf("Flickering bulb").en += " {LINEX}";
  bodyOf("Courier costs").en += " {LINEY}";
  fs.writeFileSync(at, JSON.stringify(doc, null, 1));
  const R = pageOn(root, "en", null, src), P = R.page;
  /* Opened without writing, so the former token is not renamed on the way in. */
  Object.assign(P.S, { open: await wire(S.openProject(dir, { noStamp: true })), screen: "project", section: "proposals", lang: "en", sel: null });
  await get(P, "stkLoad")();
  const st = P.S.stack, answer = get(P, "stkAnswer"), card = get(P, "stkCardHtml"), given = () => Object.keys(st.answers).length;
  const about = (re) => items(P).find((x) => x.kind === "check" && re.test(String(x.finding.why || "")));
  const marker = about(/bodyShape is plain/), token = about(/\{INTENT\} is no longer/), free = [about(/\{LINEX\}/), about(/\{LINEY\}/)];
  if (!marker || !token || !free[0] || !free[1]) return { ok: false, found: items(P).map((x) => x.finding && x.finding.why) };
  const shown = [marker, token, free[0]].map((x) => keysOf(card(x)).join("|"));
  for (const x of [marker, token]) for (const a of ["no", "rest"]) { inHand(P, x.key); answer(a); }
  const byKey = given();
  /* Nothing in Studio opens it: Later alone, and neither A nor R answers. */
  const shut = Object.assign({}, marker, { key: "check:rv17", finding: Object.assign({}, marker.finding, { go: null }) }), was = st.items;
  st.items = [shut]; const alone = keysOf(card(shut)).join("|");
  for (const a of ["yes", "no"]) { inHand(P, shut.key); answer(a); }
  st.items = was;
  const byShut = given();
  for (const x of free) { inHand(P, x.key); answer("no"); }
  await get(P, "stkWritten")();
  const act17 = { dir, seq: ++st.seq, ids: [], recs: [get(P, "stkRecord")(st, marker, "no")] };
  await get(P, "stkWrite")(st, act17); await sleep(30);
  const left = Object.keys(JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8")).findingsLeft || {}).sort();
  const ref = P.S.stack.refused[marker.key], line = ref ? get(P, "stkRefusedLine")(ref) : "";
  const only = Object.keys(P.S.stack.refused).join() === marker.key;
  const ok = shown[0] === "A Correct the reply|S Later" && shown[1] === shown[0] && shown[2] === "A Correct the reply|R Leave as it is|S Later" && byKey === 0
    && alone === "S Later" && byShut === 0 && JSON.stringify(left) === JSON.stringify(free.map((x) => x.finding.card).sort())
    && only && said(line) === "Not saved. It changed after it was opened. The decision can be made again.";
  return { ok, shown, byKey, alone, byShut, left, line, only };
}

/* ---- rv18: a finding that belongs to no reply ---- */
async function unplaced(root) {
  const { dir } = await catalog(root, { publish: false, change: false });
  const sid = (await S.addTag(dir, "request", two("Lamp broke|Lampa zepsuta"))).tag.id;
  const at = path.join(dir, "draft.json"), doc = JSON.parse(fs.readFileSync(at, "utf8")), tag = doc.tags.find((t) => t.id === sid);
  delete tag.clause; delete tag.topic;
  fs.writeFileSync(at, JSON.stringify(doc, null, 1));
  const P = await onReview(pageOn(root, "en"), dir), st = P.S.stack;
  const x = items(P).find((y) => y.kind === "check" && y.finding.go && y.finding.go.section === "intents");
  if (!x) return { ok: false, found: items(P).map((y) => y.finding && y.finding.why) };
  const keys = keysOf(get(P, "stkCardHtml")(x)).join("|");
  inHand(P, x.key); get(P, "stkAnswer")("no");
  const byKey = Object.keys(st.answers).length;
  const act18 = { dir, seq: ++st.seq, ids: [], recs: [get(P, "stkRecord")(st, x, "no")] };
  await get(P, "stkWrite")(st, act18); await sleep(30);
  const ref = P.S.stack.refused[x.key], line = ref ? said(get(P, "stkRefusedLine")(ref)) : "";
  const kept = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8")).findingsLeft || {};
  const waits = (await S.openProject(dir)).lint.rows.some((r) => r.why === x.finding.why);
  const refused = /^Not saved\. /.test(line) && !Object.keys(kept).length && waits;
  return { ok: refused && keys === "A Correct the scenario|S Later" && byKey === 0, refused, why: x.finding.why, card: x.finding.card, line, kept, waits, keys, byKey };
}

/* ---- rv14: a finding's first act names and opens what it mends ----
 * Every line the lint's frames know (src/lint-said.mjs), filled against one catalog, plus the engine's lines outside them that
 * Studio places, read through Studio's own placing (whereTo): the card's first button names the thing, and its press opens it;
 * where nothing can be opened, and so no reply is named, the card keeps Later only, and A answers nothing. */
const MEND = { reply: "Correct the reply", scenario: "Correct the scenario", category: "Correct the category", variable: "Correct the variable",
  details: "Correct in Catalog details", replies: "Add a reply", categories: "Add a category", facts: "Correct in Quick facts" };
/* Lines said after "card N (title): ", the reply's own. */
const TAILS = new Set(["title ({KEY}) is required", "{LANG} ({KEY}) is required", "unknown category \"{C}\"", "intent link {X} is out of range (0..{MAX})",
  "intent link \"{X}\" is not numeric - fine locally, fragile in a distributed file", "intent link {X} is out of range",
  "seq without alt does nothing (blocks only split when alt is set)", "{BASE} {PRIMARY} blocks vs {N} {LANG} blocks - copies at the same index will diverge",
  "same title as card {N} in this category, so at the desk the two are hard to tell apart; one needs a title of its own, or the two can become one card",
  "Polish body puts a bare \"{WORDS}\" in front of {TOKEN}, which takes z or ze", "{TOKEN} in the {CODE} body is not a token the desk fills, so it is copied as written",
  "reply {N} is empty in {CODE}, so the desks skip it and every later reply moves up a place",
  "This card gives {VAR} fewer words than it has rules; the rest write the first.",
  "This card gives {GENDER} no words for nonbinary, so for a nonbinary customer the desk leaves that place to the agent."]);
const HEADS = new Set(["card {N} (\"{TITLE}\"): {WHAT}", "card {N}: {WHAT}"]);
/* The catalog-wide lines, each with what it names; "none" where nothing in Studio can open what it is about. */
const WHOLE = new Map([
  ["intents.{K} length {A} != intents.{PRIMARY} length {N} (engine pads, but alignment is positional - check for a slipped row)", "none"],
  ["\"fav\" is a reserved category key (virtual Favourites)", "category"],
  ["roles.always names a category that does not exist: \"{K}\"", "none"], ["roles.opener names a category that does not exist: \"{K}\"", "none"],
  ["{NAME} names a category that does not exist: \"{K}\"", "none"], ["{NAME}[\"{K}\"] is empty - drop the key instead", "category"],
  ["{MAP} covers {HAVE} of {ALL} categories; the rest fall back to {CODE}: {KEYS}", "category"],
  ["who: duplicate entry \"{ENTRY}\"", "none"], ["{WHO} token in {N} place(s) - the engine no longer resolves it, rename to {ROLE}: {LIST}", "none"],
  ["no categories declared", "categories"], ["no cards", "replies"],
  ["facts: {N} line(s) over 100 chars - the panel is white-space:pre and will scroll sideways", "facts"],
  ["notes: not a table of text by language", "none"], ["notes.{CODE}: a language this catalog does not declare", "details"], ["notes.{CODE}: not text", "none"],
  ["{FIELD}: not an entry", "none"], ["grew.id: {STATE}, wanted the id of the catalog it grew from", "none"],
  ["grew.rev: {STATE}, wanted the rev it grew from", "none"], ["grew.sha: {STATE}, wanted sha256: and 64 lower-case hex characters", "none"],
  ["desk.id: {STATE}, wanted k- and 16 lower-case hex characters", "none"], ["desk.name: not text", "none"],
  ["desk.{PART}: {STATE}, wanted 64 lower-case hex characters", "none"],
]);
/* The engine's own lines with no frame that Studio places, and one it does not. */
const UNFRAMED = [["variables.hours: wanted morning before afternoon before evening", "variable", "DAYPART"],
  ["greet: not a table of phrases by language", "variable", "GREET"], ["greet.pl: wanted 3 phrases, morning, afternoon and evening", "variable", "GREET"],
  ["langs: pl is declared twice", "details"], ["stop.de: a language this catalog does not declare", "details"],
  ["hash: abc is not the hash of what the file holds", "none"]];
function placeOf(frame) {
  if (HEADS.has(frame)) return null;
  if (TAILS.has(frame)) return "reply";
  if (/^card \{ID\}/.test(frame)) return "reply";
  if (/^tag \{ID\}/.test(frame)) return "category";
  if (/^intent \{N\}/.test(frame)) return "scenario";
  if (/^variables \{NAME\}/.test(frame)) return "variable";
  return WHOLE.has(frame) ? WHOLE.get(frame) : "unplaced";
}
async function mends(root, src) {
  const { dir, id, shelf } = await catalog(root, { publish: false, change: false });
  const sc = [(await S.addTag(dir, "request", two("Lamp broke|Lampa zepsuta"))).tag.id, (await S.addTag(dir, "request", two("Parcel late|Paczka spóźniona"))).tag.id];
  await S.saveVariables(dir, { list: [{ name: "REPLYBY", rules: [{ when: [], write: { en: "today", pl: "dziś" } }] }] });
  const o = await wire(S.openProject(dir));
  o.draft.tags.push({ id: "fav", kind: "shelf", label: { en: "Favourites", pl: "Ulubione" } });
  const draft = o.draft, card1 = draft.cards[0], cat = shelf.Repairs, card2 = draft.cards[1].id;
  const fill = (frame, names) => {
    const v = {};
    names.forEach((n) => {
      v[n] = n === "ID" ? (/^tag /.test(frame) ? cat : card1.id) : n === "TO" ? card2 : n === "CODE" && /covers/.test(frame) ? "EN" : /^(LANG|CODE)$/.test(n) ? "pl" : n === "PRIMARY" ? "en"
        : n === "NAME" ? (/^variables /.test(frame) ? "REPLYBY" : "categoriesPl") : n === "K" ? (/is empty/.test(frame) ? cat : /^intents/.test(frame) ? "pl" : "t-gone")
        : n === "KEYS" ? cat : n === "MAP" ? "categoriesPl" : n === "FIELD" && /^tag /.test(frame) ? "clause" : n === "N" ? "1" : n === "I" ? "0" : /^(M|A|HAVE|ALL|MAX)$/.test(n) ? "2" : "x";
    });
    return frame.replace(/\{([A-Z]+)\}/g, (m, n) => (n in v ? v[n] : m));
  };
  const lines = [];
  for (const [frame, names] of LINT_FRAMES) {
    const kind = placeOf(frame);
    if (kind === null) continue;
    const body = fill(frame, names);
    lines.push({ frame, kind, line: TAILS.has(frame) ? "card 1 (\"" + card1.title.en + "\"): " + body : body });
  }
  UNFRAMED.forEach(([line, kind, v]) => lines.push({ frame: line, kind, line, v }));
  const want = (k, l, go) => k === "reply" ? { section: "cards", sel: card1.id } : k === "scenario" ? { section: "intents", tag: (go && go.id) || sc[1] }
    : k === "category" ? { section: "cards", tag: /fav/.test(l.frame) ? "fav" : cat } : k === "variable" ? { section: "variables", vr: l.v || "REPLYBY" }
    : k === "details" ? { section: "settings" } : k === "replies" ? { win: "new-reply" } : k === "categories" ? { win: "new-category" }
    : k === "facts" ? { section: "facts" } : null;
  const R = pageOn(root, "en", null, src), P = R.page;
  const bad = [];
  for (const l of lines) {
    if (l.kind === "unplaced") { bad.push({ frame: l.frame, why: "no place written for this frame in rv14" }); continue; }
    const go = typeof S.whereTo === "function" ? S.whereTo(l.line, draft) : null;
    const row = { severity: "error", what: l.line, why: l.line, go, card: go && go.section === "cards" ? go.id : null, where: "" };
    Object.assign(P.S, { open: o, screen: "project", section: "proposals", lang: "en", sel: null, vn: null, cover: null });
    const load = get(P, "stkLoad"); if (load && !P.S.stack) await load();
    const x = { key: "check:rv14:" + lines.indexOf(l), kind: "check", finding: row, title: "t", tag: "Error", body: "<p>" + l.line + "</p>", n: 1 };
    const st = P.S.stack;
    Object.assign(st, { items: [x], answers: {}, later: {}, at: 0, hand: x.key, quiet: 0 });
    const keys = keysOf(get(P, "stkCardHtml")(x));
    let opened = null;
    try {
      get(P, "stkAnswer")("yes");
      const e = get(P, "edsHere") ? get(P, "edsHere")() : null, tagOpen = (tid) => { const w = get(P, "tagWinOpen")(tid);
        return !!(w && e && e.win[get(P, "edKeyOf")(get(P, "ED_OF_TAG")[w.kind], tid)]); };
      const w = want(l.kind, l, go);
      opened = !w ? P.S.section === "proposals" && !st.answers[x.key]
        : w.win ? !!(e && e.win[w.win === "new-reply" ? get(P, "ceNewKey")() : get(P, "edKeyOf")(get(P, "ED_OF_TAG").shelf, null)])
        : P.S.section === w.section && (!w.sel || P.S.sel === w.sel) && (!w.tag || tagOpen(w.tag)) && (!w.vr || !!(e && e.win[get(P, "edKeyOf")("variable", w.vr)]));
    } catch (err) { opened = "threw " + err.message; }
    const first = keys[0] || "", ok = l.kind === "none"
      ? keys.length === 1 && first === "S Later" && opened === true
      : first === "A " + MEND[l.kind] && opened === true && !(l.kind !== "reply" && keys.some((k) => /Correct the reply/.test(k)));
    if (!ok) bad.push({ line: l.line.slice(0, 70), kind: l.kind, keys, go, opened });
    if (P.S.cover) P.S.cover = null;
  }
  return { ok: !bad.length && lines.length > 60, lines: lines.length, bad };
}

/* ---- pw: the publish window ---- */
const legendOf = (h) => (/id="pwcLegend">([\s\S]*?)<\/div>/.exec(h) || [])[1] || "";
const countButtons = (h) => [...legendOf(h).matchAll(/<button type="button" class="pwc-cnt([^"]*)" aria-expanded="(true|false)" data-act="pr-count" data-k="([a-z])"[^>]*>([\s\S]*?)<\/button>/g)]
  .map((m) => ({ on: /\bon\b/.test(m[1]), open: m[2] === "true", k: m[3], said: said(m[4]) }));
const listOf = (h) => (/<div class="pwc-list" id="pwcList"[^>]*>([\s\S]*?)<\/div><!--pwcList-->/.exec(h) || [])[1] || "";
const rowsOf = (h) => [...listOf(h).matchAll(/<div class="pwc-chg[^"]*"[^>]*>([\s\S]*?)<\/div>(?=<div class="pwc-chg|$)/g)].map((m) => m[1]);

async function publish(root) {
  const { dir, id } = await catalog(root);
  const R = pageOn(root, "en");
  const P = R.page;
  const opened = await wire(S.openProject(dir));
  opened.project.teams = [{ team: "t-0123456789abcdef" }];
  Object.assign(P.S, { open: opened, screen: "project", section: "cards", lang: "en", sel: null,
    tabs: [{ dir, name: "Harbour lamps", rev: 1 }] });
  await P.ACTS.publish();
  const dlg = () => R.node("#dlg").innerHTML;
  const h = dlg(), btns = countButtons(h), lg = said(legendOf(h));

  /* ---- pw1 ---- */
  const k = btns.map((b) => b.k).join("");
  check(P.S.cover === "publish" && k === "ncro" && btns.every((b) => !b.open && !b.on)
      && btns.find((b) => b.k === "o").said === "1 other change" && /\d+ replies as in rev 1/.test(lg)
      && !/<button[^>]*>[^<]*as in rev/.test(legendOf(h)),
    "pw1 the counts are buttons saying whether their list is open, \"as in rev\" stays plain, and a category renamed is \"1 other change\"",
    { k, btns, lg });

  /* ---- pw2: a count opens its rows in place ---- */
  const press = (k2) => P.ACTS["pr-count"] && P.ACTS["pr-count"](el({ "data-k": k2 }));
  press("c");
  const hc = dlg(), rc = rowsOf(hc), cb = countButtons(hc).find((b) => b.k === "c");
  const courier = rc.filter((r) => said(r).indexOf("Courier costs") >= 0 || r.indexOf('class="pwc-chg more"') >= 0);
  const row1 = rc.find((r) => said(r).indexOf("Courier costs") >= 0) || "";
  const undos = (s) => (s.match(/data-act="pr-undo"/g) || []).length;
  const courierRows = rc.slice(rc.indexOf(row1), rc.indexOf(row1) + 2);
  check(P.S.prList === "c" && !!cb && cb.open && cb.on && courierRows.length === 2
      && /English/.test(said(courierRows[0])) && /Polski|Polish/.test(said(courierRows[1]))
      && /<del>18<\/del>/.test(courierRows[0]) && /<ins>22<\/ins>/.test(courierRows[0]) && /\d\d:\d\d/.test(said(courierRows[0]))
      && undos(courierRows[0]) === 1 && undos(courierRows[1]) === 0,
    "pw2 a count pressed opens its changes in place: the reply, the language, before and after, the time, and one Undo for a change"
    + " made in two languages", { list: P.S.prList, cb, rows: courierRows.map(said) });
  press("c");
  const shut = P.S.prList == null || P.S.prList === "";
  press("n");
  const hn = dlg();
  press("r");
  const hr = dlg();
  press("o");
  const ho = dlg();
  const nRows = rowsOf(hn), rRows = rowsOf(hr), oRows = rowsOf(ho);
  check(shut && countButtons(ho).filter((b) => b.open).length === 1
      && nRows.length >= 1 && /Spare bulbs/.test(said(nRows[0])) && /<ins>[^<]*E27/.test(nRows.join(""))
      && rRows.length >= 1 && /Return by courier/.test(said(rRows.join(""))) && /<del>/.test(rRows.join(""))
      && oRows.length === 2 && undos(oRows[0]) === 1 && undos(oRows[1]) === 0 && /Payments/.test(said(oRows[0])) && /invoices/.test(said(oRows[0]))
      && /Polish/.test(said(oRows[1])) && /faktury/.test(said(oRows[1])),
    "pw3 pressed again a count shuts; one list is open at a time; a new reply shows whole, a retired one struck, a category renamed"
    + " under \"other change\"", { shut, n: nRows.map(said), r: rRows.map(said), o: oRows.map(said) });

  /* ---- pw4: Undo ---- */
  press("c");
  const before = countButtons(dlg()).find((b) => b.k === "c");
  const n4 = +((/data-act="pr-undo" data-n="(-?\d+)"/.exec(rowsOf(dlg()).find((r) => /Courier costs/.test(said(r))) || "") || [])[1]);
  if (P.ACTS["pr-undo"] && n4) await P.ACTS["pr-undo"](el({ "data-n": String(n4) }));
  await sleep(30);
  const h4 = dlg(), after = countButtons(h4).find((b) => b.k === "c");
  const fresh = await S.publishPlan(dir);
  const disk = await S.openProject(dir), cc = disk.draft.cards.find((c) => c.id === id["Courier costs"]);
  check(!!n4 && cc.body.en.indexOf("18 PLN") >= 0 && cc.body.pl.indexOf("18 PLN") >= 0
      && !rowsOf(h4).some((r) => /Courier costs/.test(said(r))) && !!before && !!after && after.said !== before.said
      && P.S.plan && P.S.plan.print === fresh.print && P.S.cover === "publish" && !/catalog changed while this was open/.test(h4),
    "pw4 Undo undoes that change: its rows leave, the counts are read again, and Confirm sends the new draft's print",
    { n4, en: cc.body.en, before: before && before.said, after: after && after.said, print: P.S.plan && P.S.plan.print === fresh.print });

  /* ---- pw6: the list asks for nothing ---- */
  const words = said(h + hc + hn + hr + ho + h4);
  check(!/\bseen\b|Mark as read|Confirm these|Confirm the changes/i.test(words) && (h4.match(/data-act="do-publish"/g) || []).length === 1,
    "pw6 the list asks for nothing: no seen or confirm press of its own, and one Confirm in the window, open or shut");
}

async function noTeam(root) {
  const { dir } = await catalog(root);
  const R = pageOn(root, "en", { teams: () => Promise.resolve({ error: null, teams: [] }) });
  const P = R.page;
  const opened = await wire(S.openProject(dir));
  delete opened.project.teams;
  Object.assign(P.S, { open: opened, screen: "project", section: "cards", lang: "en", sel: null, tabs: [{ dir, name: "Harbour lamps", rev: 1 }] });
  await P.ACTS.publish();
  const h = R.node("#dlg").innerHTML;
  const draft = (/<div class="pwc-nt"[^>]*>([\s\S]*)$/.exec(h) || [])[1] || "";
  if (P.ACTS["pr-count"]) P.ACTS["pr-count"](el({ "data-k": "c" }));
  const hc = R.node("#dlg").innerHTML, rows = rowsOf(hc);
  check(P.S.cover === "pr-noteam" && /<h3>In the draft<\/h3>/.test(draft) && countButtons(h).map((b) => b.k).join("") === "ncro"
      && rows.some((r) => /Courier costs/.test(said(r)) && /data-act="pr-undo"/.test(r)),
    "pw5 a catalog on no team: the same counts under the teams, headed \"In the draft\", open the same rows with the same Undo",
    { cover: P.S.cover, draft: said(draft).slice(0, 160), rows: rows.length });
}

/* ---- pw7: a draft restored to the last edition counts nought, and its list still holds the restore ---- */
async function afterRestore(root) {
  const { dir, id } = await catalog(root, { change: false });
  await S.saveCard(dir, id["Courier costs"], { body: two("Courier delivery costs 22 PLN and takes two working days.|Dostawa kurierem kosztuje 22 PLN i trwa dwa dni robocze.") });
  const eds = S.editionsIn ? S.editionsIn(dir) : fs.readdirSync(path.join(dir, "archive")).sort();
  await S.restoreEdition(dir, eds[eds.length - 1]);
  const R = pageOn(root, "en");
  const P = R.page;
  const opened = await wire(S.openProject(dir));
  opened.project.teams = [{ team: "t-0123456789abcdef" }];
  Object.assign(P.S, { open: opened, screen: "project", section: "cards", lang: "en", sel: null, tabs: [{ dir, name: "Harbour lamps", rev: 1 }] });
  await P.ACTS.publish();
  const btns = countButtons(R.node("#dlg").innerHTML);
  const held = (P.S.chg && P.S.chg.list || []).some((e) => e.did && e.did.kind === "rollback");
  const k = btns.find((b) => b.k === "c");
  if (k) P.ACTS["pr-count"](el({ "data-k": "c" }));
  const undo = rowsOf(R.node("#dlg").innerHTML).some((r) => /data-act="pr-undo"/.test(r));
  check(held && !!k && undo,
    "pw7 a draft restored to the last edition counts nought changed, and its changes still open from the count that holds the restore, with its Undo",
    { held, buttons: btns.map((b) => b.k + ":" + b.said), undo });
}

/* ---- rv16: the answers of a catalog's Review, undone after another catalog was looked at ---- */
async function away(root) {
  const a = await catalog(root), b = await catalog(root, { publish: false, change: false });
  const R = pageOn(root, "en"), P = await onReview(R, a.dir), answer = get(P, "stkAnswer");
  const of = (title) => findingCards(P, "commitment").find((x) => x.finding.card === a.id[title]);
  const parcel = of("Parcel delayed"), shade = of("Broken shade");
  for (const x of [shade, parcel]) if (x) { inHand(P, x.key); answer("no"); }
  await get(P, "stkWritten")();
  await onReview(R, b.dir);
  const there = { dir: P.S.stack.dir === b.dir, acts: P.S.stack.acts.length };
  /* meanwhile one reply is changed, and the catalog is renamed */
  await S.saveCard(a.dir, a.id["Broken shade"], { body: two("The shade is in stock.|Klosz jest w magazynie.") });
  const now = (await S.renameProject(a.dir, "Harbour lamps renamed")).dir;
  get(P, "moveProject")(a.dir, now);
  await onReview(R, now);
  const notes = () => JSON.parse(fs.readFileSync(path.join(now, "project.json"), "utf8")).notPromises || {};
  const before = Object.keys(notes()).length;
  get(P, "stkUndo")(); await get(P, "stkWritten")(); await sleep(30);
  const first = { left: Object.keys(notes()), line: String((P.S.undo && P.S.undo.said) || "").split(NB).join(" ") };
  check(!!parcel && !!shade && there.dir && there.acts === 0 && now !== a.dir && before === 2
      && JSON.stringify(first.left) === JSON.stringify([a.id["Broken shade"]]) && first.line === "Undone: Parcel delayed"
      && items(P).some((x) => x.key === parcel.key),
    "rv16 after another catalog's Review and a rename, Ctrl Z takes the answer back in the renamed catalog, the card in the pile again",
    { there, moved: now !== a.dir, before, first, err: P.errText && P.errText() });
}

/* ---- rv19: the rail's counts after an answer ---- */
async function railFollows(root) {
  const { dir } = await catalog(root, { publish: false, change: false });
  const csv = path.join(root, "rows-" + made + ".csv");
  fs.writeFileSync(csv, ["Title,Body EN,Body PL,Category", "Row one,Text one,Tekst jeden,Delivery", "Row two,Text two,Tekst dwa,Delivery",
    "Row three,Text three,Tekst trzy,Delivery"].join("\n") + "\n");
  await S.importLand(root, csv, {}, dir);
  const R = pageOn(root, "en", { proposalDecide: (d, f, dec, from, note, seen) => wire(S.decideProposal(d, f, dec, from, note, { seen })) });
  const P = await onReview(R, dir);
  const rail = () => +((/data-v="cards"[^>]*>[\s\S]*?<span class="num">(\d+)<\/span>/.exec(R.node("#rail").innerHTML) || [])[1] || -1);
  const held = async () => (await S.openProject(dir)).counts.cards;
  const landed = async () => { await get(P, "stkWritten")(); await sleep(150); return { rail: rail(), catalog: await held() }; };
  P.paintRail();
  const before = { rail: rail(), catalog: await held() };
  const row = items(P).find((x) => x.kind === "import");
  await P.ACTS["stk-a"]({ getAttribute: (k) => (k === "data-g" && row ? get(P, "stkGroup")(row) : null) });
  const accepted = await landed();
  get(P, "stkUndo")();
  const undone = await landed();
  return { ok: before.rail === before.catalog && accepted.catalog === before.catalog + 3 && accepted.rail === accepted.catalog
      && undone.catalog === before.catalog && undone.rail === undone.catalog, before, accepted, undone };
}

async function main() {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const t0 = Date.now();
  try {
    await review(root);
    await pathEnds(root);
    await pages(root);
    const r10 = await routes(root);
    r10.steps.forEach(([what, n], i) => check(n.ok && (i ? true : n.found.length === 5) && (i < 2 || n.found.length === 3),
      "rv10" + "abc"[i] + " " + what + ": the walk F8 takes, Review's cards and a fresh open name the same commitments, and Review's"
      + " number on the rail is every finding waiting", n));
    check(r10.heldOk, "rv15 Not a commitment and Mark as a commitment from the editor's bubble write nothing before the card window's"
      + " Save, read from a fresh open, and its Save writes each", r10.held);
    const r11 = leftovers();
    check(r11.ok, "rv11 nothing of the old arrangements is left: no act lint-as, lint-sug or lint-dismiss, no state lintAs or lsugOpen,"
      + " none of their words", r11);
    await polish(root);
    await publish(root);
    await noTeam(root);
    await afterRestore(root);
    await away(root);
    const r14 = await mends(root);
    check(r14.ok, "rv14 for every finding the lint can raise (" + r14.lines + " lines), the card's first act names what it mends, a reply,"
      + " a scenario, a category, a variable, Catalog details or Quick facts, and its press opens that thing; a catalog with no replies"
      + " or no categories offers Add a reply or Add a category, its press opening the new one's editor at once;"
      + " where nothing can be opened the card offers only Later, and A answers nothing", r14.bad);
    const r17 = await noteless(root);
    check(r17.ok, "rv17 a marker line and a former scenario token are offered Correct the reply and Later, never Leave as it is, and R answers neither;"
      + " the findings beside them are left all the same, and one sent through anyway is refused as before", r17);
    const r18 = await unplaced(root);
    check(r18.ok, "rv18 a scenario's finding, which belongs to no reply, is refused at the write when it is sent through, and is offered Correct the scenario and Later, never Leave as it is", r18);
    const r19 = await railFollows(root);
    check(r19.ok, "rv19 Accept all and its Undo are both read on the rail's count of replies at once, with no other page opened", r19);
    /* THE PLANTS: each marked line of ui/app.js replaced, its leg run on that copy, which must turn red. */
    const PLANTS = [
      { mark: "cmr-walk", leg: "rv10", line: "    void rows;", run: async (src) => (await routes(root, src)).ok },
      { mark: "es-not-held", leg: "rv15", line: "      void hw;", run: async (src) => (await routes(root, src)).heldOk },
      { mark: "es-not-save", leg: "rv15", line: "      const ok = true;", run: async (src) => (await routes(root, src)).heldOk },
      { mark: "stk-not-many", leg: "rv5b", line: "      const r = await call(() => (commit ? (x.verdict === \"yes\" ? API.commitCards(dir, [f.card]) : API.dismissMany(dir, [{ id: f.card }]))",
        run: async (src) => { const { dir, id } = await catalog(root); const sent = [];
          const P = await onReview(pageOn(root, "en", { dismissMany: (d, l) => { sent.push(l); return wire(S.dismissMany(d, l)); } }, src), dir);
          const x = findingCards(P, "commitment").find((y) => y.finding.card === id["Parcel delayed"]);
          if (!x) return false;
          inHand(P, x.key); get(P, "stkAnswer")("no"); await get(P, "stkWritten")(); await sleep(30);
          return JSON.stringify(sent) === JSON.stringify([[{ id: x.finding.card, phrase: x.finding.phrase }]]); } },
      { mark: "stk-mend-find", leg: "rv6", line: "    const at = r.kind === \"commitment\" ? { \"data-sec\": \"cards\", \"data-id\": r.card, \"data-fld\": \"body\", \"data-l\": r.lang || go.lang }",
        run: async (src) => { const { dir } = await catalog(root); const P = await onReview(pageOn(root, "en", null, src), dir);
          const seen = [], j = P.ACTS.jump; P.ACTS.jump = (e) => { seen.push(e.getAttribute("data-find")); return j(e); };
          const x = findingCards(P, "commitment")[0];
          if (!x) return false;
          inHand(P, x.key); get(P, "stkAnswer")("edit");
          return seen[0] === get(P, "mgPhrase")(x.finding.phrase); } },
      { mark: "stk-noteless", leg: "rv17", line: "  const stkLeaves = () => true;", run: async (src) => (await noteless(root, src)).ok },
      { mark: "stk-mend-none", leg: "rv14", line: "    if (!go) return { said: T(\"Correct the reply\"), at: {} };", run: async (src) => (await mends(root, src)).ok },
    ];
    for (const pl of PLANTS) {
      if (process.env.ETIUDA_PLANTS === "off") { skipped++; process.stdout.write("  SKIP  plant:" + pl.mark + " turns " + pl.leg + " red (ETIUDA_PLANTS=off)\n"); continue; }
      const src = pageLine(ROOT, pl.mark, pl.line);
      let held = true;
      try { held = src ? await pl.run(src) : true; } catch (e) { held = false; }
      check(!!src && !held, "plant:" + pl.mark + " turns " + pl.leg + " red" + (src ? "" : " (the mark is not on one line)"));
    }
  } catch (e) {
    failed++;
    process.stderr.write("  FAIL threw: " + (e && e.stack ? e.stack : e) + "\n");
  } finally {
    if (!KEEP) dropScratch(SCRATCH);
  }
  process.stdout.write("\n" + (asserted - failed) + " of " + asserted + " hold, " + failed + " fail, " + skipped + " skipped (" + (Date.now() - t0) + " ms)\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  if (asserted + skipped !== EXPECTED) { process.stderr.write("review-publish  expected " + EXPECTED + " assertions, ran " + (asserted + skipped) + "\n"); process.exit(1); }
  process.exit(failed ? 1 : 0);
}
main();
