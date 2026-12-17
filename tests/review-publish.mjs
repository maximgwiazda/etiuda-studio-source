/* REVIEW AND THE PUBLISH WINDOW TAKE OVER FROM THE CHECKS, CHANGES AND SPREADSHEET PAGES, WHICH GO.
 *
 *     node tests/review-publish.mjs [--keep]
 *
 * The designer's notes and sheets (sections 1 and 2) with the owner's corrections: a likely commitment and a number changed in
 * another reply are ordinary Review cards in the Checks category, one finding a card; the commitment's answers are Mark as a
 * commitment (A), Not a commitment (R), Mend the reply (E) and Later (S), with no press that answers the rest; each change opens in
 * place inside the publish window from its counts, with its own Undo, and the window asks for nothing more; a path's end is no
 * longer a finding anywhere.
 *
 * The page's own code runs on tests/page-stand-in.mjs over the real verbs of src/studio.mjs on a scratch catalog: markup, state and
 * files. The focus, the keys and the note kept across an Undo need a real document: headless Chrome on ui/index.html with a stand-in
 * window.STUDIO answering from the same catalog (no Electron window).
 *   rv1  a likely commitment is a card of its own in Checks: its tag, the reply's words in the finding's language with the promise
 *        marked to its sentence's end, that language named first and then what recognised it; A Mark as a commitment, R Not a
 *        commitment, E Mend the reply, S Later, and no press that answers the other commitments
 *   rv2  a number changed in another reply is a card of its own: the number marked, the reply it was changed in named, and that
 *        change read as one from the list of changes; A Mend the reply, R Leave as it is, S Later, no E
 *   rv3  one reply holding a commitment and a changed number is two cards, keyed apart
 *   rv4  A and R are records: Decided says "A commitment", "Not a commitment" and "Left as it is", and nothing is written
 *   rv5  Apply writes them: the reply marked commits the firm, as one listed change; the promise turned down and the number left as
 *        it is are no longer found, and their cards are gone
 *   rv6  E on a commitment, and A on a number, open the reply's editor at the words in their language and leave the card waiting;
 *        the key E does what the button does
 *   rv7  a path's end is no longer a finding: no lint row, no count, no line in the editor, no mark or press on the Paths map
 *   rv8  the Checks, Changes and Spreadsheet pages are gone: no row in the catalog's list, no page painted for their sections, none
 *        of their painters left; Export replies and Import into this catalog are still acts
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
import { loadPage } from "./page-stand-in.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "review-publish");
const SOURCE = process.env.REVIEW_PUBLISH_APP ? fs.readFileSync(process.env.REVIEW_PUBLISH_APP, "utf8") : undefined;
const KEEP = process.argv.includes("--keep");
const NB = String.fromCharCode(160);

let asserted = 0, failed = 0;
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
function pageOn(root, uiLang, extra) {
  const api = {
    open: (d) => wire(S.openProject(d)),
    projects: () => wire(S.listProjects(root)),
    proposals: (d) => wire(S.listProposals(d)),
    proposalOpen: (d, f, l) => wire(S.openProposal(d, f, { lang: l })),
    desks: () => Promise.resolve({ error: null, desks: [] }),
    tabs: () => Promise.resolve({ error: null }),
    publishPlan: (d) => wire(S.publishPlan(d)),
  };
  for (const k of VERBS) api[k] = (...a) => wire(S[k](...a));
  Object.assign(api, extra || {});
  const R = loadPage({ api, uiLang, source: SOURCE });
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
  const R = pageOn(root, "en");
  const P = await onReview(R, dir);
  const card = get(P, "stkCardHtml");

  /* ---- rv1 ---- */
  const cm = findingCards(P, "commitment"), parcel = cm.find((x) => x.finding.card === id["Parcel delayed"]);
  const h1 = parcel && card ? card(parcel) : "";
  const mark1 = (/<mark class="stk-mk">([^<]*)<\/mark>/.exec(h1) || [])[1] || "";
  const was1 = said((/<p class="stk-was">([\s\S]*?)<\/p>/.exec(h1) || [])[1]);
  check(cm.length >= 2 && !!parcel && parcel.tag === "Possible commitment" && /Checks/.test(said(get(P, "stkKindsHtml")()))
      && mark1 === "We will refund the delivery cost if it does not arrive by Friday." && /^The parcel is still with the courier\./.test(said((/<div class="stk-scroll">([\s\S]*)/.exec(h1) || [])[1]))
      && /^English\. Recognised by: \S.* Once marked, desks show the reply with a stamp\.$/.test(was1)
      && keysOf(h1).join("|") === "A Mark as a commitment|R Not a commitment|E Mend the reply|S Later"
      && !/Shift R|rest are not/i.test(h1),
    "rv1 a likely commitment is a Review card of its own in Checks, the promise marked to its sentence's end, its language named first,"
    + " and A, R, E and S its four answers", { n: cm.length, tag: parcel && parcel.tag, mark1, was1, keys: keysOf(h1) });

  /* ---- rv2 ---- */
  const nm = findingCards(P, "changed-number"), label = nm.find((x) => x.finding.card === id["Return label"]);
  const h2 = label && card ? card(label) : "";
  const note2 = (/<p class="stk-flag-note[^"]*">([\s\S]*?)<\/p>/.exec(h2) || [])[1] || "";
  check(!!label && label.tag === "Number changed elsewhere" && /<mark class="stk-mk">30<\/mark>/.test(h2)
      && said(h2).indexOf("30 was changed in “Returns window”. This reply still has it.") >= 0
      && /^<b>Returns window<\/b><br>/.test(note2) && /<del>30<\/del>/.test(note2) && /<ins>14<\/ins>/.test(note2)
      && keysOf(h2).join("|") === "A Mend the reply|R Leave as it is|S Later",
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

  /* ---- rv4: A, R and R are records, nothing written ---- */
  const answer = get(P, "stkAnswer");
  const shade = findingCards(P, "commitment").find((x) => x.finding.card === id["Broken shade"]);
  const parcel2 = findingCards(P, "commitment").find((x) => x.finding.card === id["Parcel delayed"]);
  const label2 = findingCards(P, "changed-number").find((x) => x.finding.card === id["Return label"]);
  if (shade) { inHand(P, shade.key); answer("yes"); }
  if (parcel2) { inHand(P, parcel2.key); answer("no"); }
  if (label2) { inHand(P, label2.key); answer("no"); }
  const recs = Object.values((P.S.stack && P.S.stack.answers) || {});
  const saidOf = (x) => { const r = x && P.S.stack.answers[x.key]; return r ? get(P, "stkSaid")(r) : ""; };
  const disk = await S.openProject(dir), shadeCard = disk.draft.cards.find((c) => c.id === id["Broken shade"]);
  check(recs.length === 3 && saidOf(shade) === "A commitment" && saidOf(parcel2) === "Not a commitment" && saidOf(label2) === "Left as it is"
      && !shadeCard.commits && disk.lint.rows.some((r) => r.kind === "commitment" && r.card === id["Parcel delayed"])
      && disk.lint.rows.some((r) => r.kind === "changed-number" && r.card === id["Return label"]),
    "rv4 A and R are records Decided names in their own words, and nothing is written before Apply",
    { n: recs.length, said: [saidOf(shade), saidOf(parcel2), saidOf(label2)], commits: !!(shadeCard && shadeCard.commits) });

  /* ---- rv5: Apply writes them ---- */
  const listBefore = (await S.changesSince(dir)).list.length;
  if (get(P, "stkApply")) await get(P, "stkApply")();
  await sleep(30);
  const after = await S.openProject(dir), listed = await S.changesSince(dir);
  const shadeNow = after.draft.cards.find((c) => c.id === id["Broken shade"]);
  const gone = [shade, parcel2, label2].filter(Boolean).every((x) => !items(P).some((y) => y.key === x.key));
  check(!!shadeNow && shadeNow.commits === true && listed.list.length === listBefore + 1
      && !after.lint.rows.some((r) => r.kind === "commitment" && (r.card === id["Parcel delayed"] || r.card === id["Broken shade"]))
      && !after.lint.rows.some((r) => r.kind === "changed-number" && r.card === id["Return label"]) && gone
      && Object.keys(P.S.stack.answers).length === 0,
    "rv5 Apply marks the reply as one listed change, the promise turned down and the number left are no longer found, and their"
    + " cards are gone", { commits: shadeNow && shadeNow.commits, listed: [listBefore, listed.list.length], gone,
      left: Object.keys(P.S.stack.answers) });

  /* ---- rv6: E and the number's A open the editor at the words, on a catalog of its own, its findings not yet answered ---- */
  const { dir: dir6 } = await catalog(root);
  const R6 = pageOn(root, "en");
  const P6 = await onReview(R6, dir6);
  const answer6 = get(P6, "stkAnswer");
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
  check(!!e6 && e6.section === "cards" && e6.sel === flick.finding.card && e6.lang === flick.finding.lang && e6.answered === 0 && stillE
      && !!a6 && a6.section === "cards" && a6.sel === num.finding.card && num.finding.langs.indexOf(a6.lang) >= 0 && a6.answered === 0 && stillA
      && !!k6 && k6.section === "cards" && k6.sel === flick2.finding.card,
    "rv6 E on a commitment and A on a number open the reply at the words in their language, the card still waiting; the key E as the"
    + " button", { e6, a6, k6, stillE, stillA });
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
  const next = P.nextHtml ? P.nextHtml(c) : "";
  const model = P.pathsModel ? P.pathsModel(id["Parcel delayed"]) : null;
  const ends = model && model.nodes ? Object.values(model.nodes).filter((n) => n.ends).length : 0;
  let map = "";
  try { P.paint(); map = R.node("#main").innerHTML; } catch (e) { map = "threw " + e.message; }
  const code = fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");
  check(!rows.length && !("ends" in o.lint) && !/Terminus/i.test(next) && !/end-dismiss/.test(next) && !ends
      && !/paths-ends-meant|pm-ends/.test(map) && !/Confirm these termini|Terminus: nothing comes next/.test(code),
    "rv7 a path's end is no longer a finding: no row, no count, no line in the editor, no mark or press on the map",
    { rows: rows.length, ends: o.lint.ends, next: /Terminus/i.test(next), model: ends, map: /pm-ends|paths-ends-meant/.test(map) });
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
  opened.project.sealedTeam = "t-0123456789abcdef";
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
      && oRows.length === 1 && /<del>Payments<\/del>/.test(oRows[0].replace(/\s+/g, " ")) === false && /Payments/.test(said(oRows[0])) && /invoices/.test(said(oRows[0])),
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
  delete opened.project.sealedTeam;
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

async function main() {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const t0 = Date.now();
  try {
    await review(root);
    await pathEnds(root);
    await pages(root);
    await publish(root);
    await noTeam(root);
  } catch (e) {
    failed++;
    process.stderr.write("  FAIL threw: " + (e && e.stack ? e.stack : e) + "\n");
  } finally {
    if (!KEEP) dropScratch(SCRATCH);
  }
  process.stdout.write("\n" + (asserted - failed) + " of " + asserted + " hold, " + failed + " fail (" + (Date.now() - t0) + " ms)\n");
  process.exit(failed ? 1 : 0);
}
main();
