/* REVIEW IN PLACE (board 862): node tests/review-in-place.mjs [--keep].
 *
 * A file arriving in the inbox while Studio is open is noticed and said: the rail's count and,
 * for a desk's file, the blue bubble beside the Proposals row (the status bar's line for it went with the bar, board 1081). Its review opens beside the list it came from and an edit
 * reads as one. The page runs on tests/page-stand-in.mjs over the real verbs of src/studio.mjs.
 *
 *   rp1  opened, the review stands beside the list, and every first reading of #main (h1, table) is still the review's
 *   rp3  an edit reads as one: the words that went struck, the words that came in; a row with the marker pen's marks keeps them
 *   rp4  a desk's file waiting that was not waiting at the last reading raises the bubble and says so; the first reading of a
 *        project and a reading with nothing new raise nothing; a file no desk sent is counted with no bubble
 *   rp5  the bubble's Review opens that file beside the list; Later takes the bubble down and leaves the file counted
 *   rp7  in Polish
 *   rp14 a file that changes under Review: a press within a second of the changed card's first drawing accepts nothing and a
 *        later one answers, the hand stays on its card when another row changes, and Accept all goes by the same rule; a flag
 *        whose note changes goes by it too
 *   rp11 no row of a file reads the same on both sides: a part of the catalog itself is shown by language and part, and a
 *        difference words cannot show is said or shown whole
 *
 * RETIRED WITH BOARD 1016 ITEM 7 (the stack is the one way to decide, and the proposal's table a view), old and then new:
 *   rp1a "the review stands first, its own h1 and lede leading" - the lede said how many rows were decided here, and nothing
 *        is decided here now: "its own h1 leading, then its facts".
 *   rp2a "a decided row folds to one line saying what was decided, with Undo" and rp2b "Undo takes it back to undecided" - a
 *        row decides nothing, so nothing folds; tests/triage.mjs wy2b holds that no control on the table decides.
 *   rp6a "Land in place writes what was accepted and says it over the list" and rp6b "the file with nothing left reads
 *        Decided" - the table has no Land; each answer in Review is written as it is given, tests/triage.mjs wy4 and
 *        tests/review-page.mjs rp15.
 *
 * WHAT IT CANNOT SEE: the timer that reads the inbox (the stand-in's timers are the leg's own), the bubble's placement (the
 * engine's placer is not imported into the vm), and every motion. The vendor's eye on the preview is the oracle for those.
 *
 * PROVED BY MAKING IT FAIL: INPLACE_APP=<a copy of ui/app.js> reads that copy instead.
 *
 * Node only, no window, no Electron. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import * as Engine from "../src/engine.mjs";
import { publishFull } from "../src/publish.mjs";
import { setFolder } from "./plain-publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { pageLine } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "review-in-place");
const EXPECTED = 47;
const source = process.env.INPLACE_APP ? fs.readFileSync(path.resolve(process.env.INPLACE_APP), "utf8") : undefined;

let asserted = 0, failed = 0, skipped = 0;
/* Each {mark, leg, line, run}: the marked line of ui/app.js replaced turns its leg red. Off under ETIUDA_PLANTS=off. */
const PLANTS = [];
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
const NB = String.fromCharCode(160);
const plain = (s) => String(s == null ? "" : s).split(NB).join(" ");
const textOf = (html) => plain(String(html || "").replace(/<[^>]*>/g, ""));

function pageOver(root, uiLang, planted) {
  const api = {
    newProject: (n, l, o) => wire(S.newProject(root, n, l, o)),
    open: (d) => wire(S.openProject(d)),
    projects: () => wire(S.listProjects(root)),
    proposals: (d) => wire(S.listProposals(d)),
    proposalOpen: (d, f, l) => wire(S.openProposal(d, f, { lang: l })),
    proposalDecide: (d, f, dec, from, note) => wire(S.decideProposal(d, f, dec, from, note)),
    proposalRevert: (d, f, r) => wire(S.revertProposalMarks(d, f, r)),
    tabs: () => Promise.resolve({ error: null }),
    cardHistory: (d, i) => wire(S.cardHistory(d, i)),
    changesSince: (d) => wire(S.changesSince(d)),
    discardUntouched: (d) => wire(S.discardUntouched(d)),
  };
  const home = loadPage({ api, uiLang, source: planted || source });
  home.page.S.host = { tour: { offered: true }, langs: S.builtLangs() };
  return { P: home.page, home };
}

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const L = [{ code: "en" }, { code: "pl" }];
  const a = await S.newProject(root, "North shop", L);
  const delivery = (await S.addTag(a.dir, "shelf", { en: "Delivery", pl: "Dostawa" })).tag.id;
  /* A reply already here, so that what is imported waits in Review. */
  await S.addCard(a.dir, delivery, "Holding", "A moment, please.");
  const csv = path.join(SCRATCH, "rows.csv");
  fs.writeFileSync(csv, ["Title,Body EN,Body PL,Category", "Row 0,Text 0,Tekst 0,Delivery", "Row 1,Text 1,Tekst 1,Delivery"]
    .join("\n") + "\n");
  const landed = await S.importSend(root, csv, {}, a.dir);

  const { P, home } = pageOver(root, "en");
  const names = ["rvRow", "rvAsideHtml", "inboxBase", "inboxTook", "arriveShow", "arriveHide"];
  await P.ACTS["to-projects"]();
  if (!names.every((n) => typeof P[n] === "function")) {
    check(false, "rp1 the page has no review in place (" + names.join(", ") + ")");
    return finish(argv);
  }
  await P.ACTS.open(el({ "data-act": "open", "data-dir": a.dir }));
  await sleep(30);

  /* ---- 1. BESIDE THE LIST ----------------------------------------------------------------------- */

  await P.ACTS.section(el({ "data-act": "section", "data-v": "proposals" }));
  await sleep(30);
  await P.ACTS["rv-open"](el({ "data-act": "rv-open", "data-file": landed.file }));
  const page = () => home.node("#main").innerHTML;
  const h = page(), main = h.indexOf('class="rv-main"'), aside = h.indexOf('class="rv-aside"');
  check(/^<div class="pad rv-in"><div class="rv-main"><h1>rows\.ec<\/h1><div class="pane"[^>]*><div class="facts">/.test(h) && main > 0 && aside > main,
    "rp1a the review stands first, its own h1 leading, then its facts, and the list after it as an aside");
  const side = h.slice(aside);
  check(!/<h1|<table|class="lede"|class="dashed"/.test(side) && /class="rv-file cur" aria-current="true"><span class="nm">rows\.ec/.test(side),
    "rp1b the aside holds the list with the open file marked, and no h1, table, lede or dashed box a reading of #main would take first");

  /* ---- 3. AN EDIT --------------------------------------------------------------------------------- */

  const edit = { key: "card:c-x:body.en", op: "change", scope: "card", kind: "card", id: "c-x", path: "body.en", title: "Holding",
    was: "I will be back with you in two or three minutes.", becomes: "I will be back with you in a few minutes.",
    decided: false, conflict: false, also: null, lang: "en", segs: null };
  const r3 = P.rvRow(edit);
  check(/<p class="ed" aria-hidden="true">I will be back with you in <del>two or three<\/del> <ins>a few<\/ins> minutes\.<\/p>/.test(r3)
        && /<div class="stack sr">/.test(r3),
    "rp3a an edit reads as one, and its two sides stay for a screen reader");
  const marked = Object.assign({}, edit, { segs: [{ i: null, text: "I will be back with you in " }, { i: 0, text: "a few", was: "two or three" },
    { i: null, text: " minutes." }] });
  check(!/class="ed"/.test(P.rvRow(marked)) && /class="mk"/.test(P.rvRow(marked)),
    "rp3b CONTROL: a row with the marker pen's marks keeps them and is not read a second way");

  /* ---- 4. A FILE ARRIVES --------------------------------------------------------------------------- */

  await P.ACTS.section(el({ "data-act": "section", "data-v": "cards" }));
  const anna = { ok: true, pending: 3, file: path.join(a.dir, "inbox", "anna.ec"), name: "anna.ec", desk: { name: "Anna" },
    proposes: { changes: 3 } };
  const listed = (await S.listProposals(a.dir)).proposals;
  const first = P.inboxTook(a.dir, { proposals: listed.concat([anna]), inbox: "x" });
  P.inboxBase("elsewhere", { proposals: [] });
  check(first.length === 1, "rp4a (control setup) a reading against a baseline of this project finds the new file");
  P.inboxBase(a.dir, { proposals: listed });
  P.S.arrived = false; home.node("#arrive").hidden = true;
  const none = P.inboxTook("C:/another", { proposals: [anna] });
  check(none.length === 0 && P.S.arrived === false && home.node("#arrive").hidden === true,
    "rp4b the first reading of another project raises nothing");
  P.inboxBase(a.dir, { proposals: listed });
  const come = P.inboxTook(a.dir, { proposals: listed.concat([anna]), inbox: "x" });
  check(come.length === 1 && home.node("#arrive").hidden === false && home.node("#arriveTitle").textContent === "A file from a team member"
        && plain(home.node("#arriveBody").textContent) === "Anna proposes changes to North shop: 3 changes."
        && home.node("#arriveReview").textContent === "Review" && home.node("#arriveLater").textContent === "Later",
    "rp4c a desk's file raises the bubble: " + JSON.stringify(plain(home.node("#arriveBody").textContent)));
  const said4 = plain(home.node("#said").textContent);
  P.paint();
  check(said4 === "Anna proposes changes to North shop: 3 changes."
        && home.node("#sbEvent").innerHTML === "" && home.node("#sbProblem").innerHTML === "",
    "rp4d it is said, and the status text carries no line for it (MOVED: the status bar held \"Proposals: N files\" for it; the blue bubble, the Review row's"
    + " count and the Review disc say it now): " + JSON.stringify(home.node("#sbEvent").innerHTML));
  const again = P.inboxTook(a.dir, { proposals: listed.concat([anna]), inbox: "x" });
  check(again.length === 0, "rp4e CONTROL: the same reading again raises nothing");
  P.arriveHide(); P.S.arrived = false;
  const agent = { ok: true, pending: 2, file: path.join(a.dir, "inbox", "agent.ec"), name: "agent.ec", desk: null };
  const plainFile = P.inboxTook(a.dir, { proposals: listed.concat([anna, agent]), inbox: "x" });
  check(plainFile.length === 1 && home.node("#arrive").hidden === true && P.S.arrived === true,
    "rp4f a file no desk sent is counted, and no bubble");

  /* A file already waiting that holds something else now: its count is taken, with no bubble and nothing said to have come. */
  const flags = { ok: true, pending: 2, flags: 2, file: path.join(a.dir, "inbox", "dee.ec"), name: "dee.ec", desk: { name: "Dee" }, waits: { flagged: 1, mark: "1" } };
  const saidOf = (p) => { P.inboxBase(a.dir, { proposals: listed }); P.inboxTook(a.dir, { proposals: listed.concat([p]), inbox: "x" }); return plain(home.node("#arriveBody").textContent); };
  const lone = [saidOf(flags), saidOf(Object.assign({}, flags, { waits: { flagged: 2 } })), saidOf(Object.assign({}, flags, { pending: 5, waits: { flagged: 2 } }))];
  check(JSON.stringify(lone) === JSON.stringify(["Dee reports an issue with a reply in North shop.", "Dee reports an issue with 2 replies in North shop.", "Dee proposes changes to North shop: 3 changes. Reported replies: 2."]),
    "rp4g a flag is not said as a change: " + JSON.stringify(lone));
  P.arriveHide(); P.S.arrived = false;
  P.inboxBase(a.dir, { proposals: listed.concat([anna]) });
  P.S.rv.list = listed.concat([anna]);
  const grown = Object.assign({}, anna, { pending: 5, edition: "later" }), count = () => P.__get("reviewCount")();
  const before4 = count(), took4 = P.inboxTook(a.dir, { proposals: listed.concat([grown]), inbox: "x" });
  check(took4.length === 0 && count() === before4 + 2 && home.node("#arrive").hidden === true && P.S.arrived === false,
    "rp4h what more a waiting file brings is counted, with no bubble: " + JSON.stringify([before4, count()]));

  /* ---- 5. THE BUBBLE'S ANSWERS ---------------------------------------------------------------------- */

  P.inboxBase(a.dir, { proposals: [] });
  const real = (await S.listProposals(a.dir)).proposals.map((p) => Object.assign({}, p, { desk: { name: "Anna" } }));
  P.inboxTook(a.dir, { proposals: real, inbox: "x" });
  await P.ACTS["arrive-later"](el({ "data-act": "arrive-later" }));
  check(home.node("#arrive").hidden === true && P.S.arrived === true, "rp5a Later takes the bubble down and leaves the file counted");
  P.arriveShow(real[0]);
  await P.ACTS["arrive-review"](el({ "data-act": "arrive-review", "data-file": landed.file }));
  await sleep(30);
  check(P.S.section === "proposals" && P.S.rv && P.S.rv.open && P.S.rv.open.file === landed.file
        && /class="rv-aside"/.test(page()) && home.node("#arrive").hidden === true && P.S.arrived === false,
    "rp5b Review opens that file beside the list and the line goes");

  /* ---- 7. IN POLISH ---------------------------------------------------------------------------------- */

  const pl = pageOver(root, "pl");
  await pl.P.ACTS["to-projects"]();
  await pl.P.ACTS.open(el({ "data-act": "open", "data-dir": a.dir }));
  await sleep(30);
  pl.P.inboxBase(a.dir, { proposals: [] });
  pl.P.inboxTook(a.dir, { proposals: [anna], inbox: "x" });
  check(pl.home.node("#arriveTitle").textContent === "Nowy plik od członka zespołu"
        && plain(pl.home.node("#arriveBody").textContent) === "Anna proponuje zmiany w katalogu North shop: 3 zmiany."
        && pl.home.node("#arriveReview").textContent === "Przejrzyj" && pl.home.node("#arriveLater").textContent === "Później",
    "rp7 in Polish: " + JSON.stringify(plain(pl.home.node("#arriveBody").textContent)));

  /* ---- 8. A VALUE THAT IS NO TEXT --------------------------------------------------------------- */

  const b = await S.newProject(root, "South shop", L);
  const t = async (kind, en) => (await S.addTag(b.dir, kind, { en, pl: en + " pl" })).tag.id;
  const post = await t("shelf", "Post"), counter = await t("shelf", "Counter"), parcels = await t("request", "parcels");
  const make = async (title) => (await S.addCard(b.dir, post, title, title + " answer text.")).card.id;
  const promise = await make("Promise"), firm = await make("Firm"), linked = await make("Linked");
  const draftAt = path.join(b.dir, "draft.json");
  const draft = JSON.parse(fs.readFileSync(draftAt, "utf8"));
  draft.cards.find((c) => c.id === firm).commits = true;
  fs.writeFileSync(draftAt, JSON.stringify(draft));
  /* published, so the file has a revision to be read against and what it takes away is offered */
  await publishFull({ project: b.dir, notes: "One.", now: "2026-10-01T09:00:00.000Z" });
  const doc = Object.assign(JSON.parse(fs.readFileSync(draftAt, "utf8")), { rev: 1 });
  const its = (id) => doc.cards.find((c) => c.id === id);
  its(promise).commits = true;
  delete its(firm).commits;
  Object.assign(its(linked), { retired: true, shelf: counter, requests: [parcels], next: [{ to: firm }], bodyShape: "alts" });
  doc.modified = true; delete doc.hash; delete doc.sig;
  const file = path.join(b.dir, "inbox", "desk.ec");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(doc));
  const shown = async (uiLang) => {
    const { P: Q } = pageOver(root, uiLang);
    await Q.ACTS["to-projects"]();
    await Q.ACTS.open(el({ "data-act": "open", "data-dir": b.dir }));
    await sleep(30);
    Q.S.rv = Q.rvState({ inbox: "x", proposals: [] });
    const o = await S.openProposal(b.dir, file, { lang: "en" });
    const body = Q.__get("stkRowBody"), of = (id, f) => o.changes.find((c) => c.id === id && c.path === f) || {};
    Q.S.rv.open = o;
    return { card: (id, f) => textOf(body(of(id, f))), row: (id, f) => textOf(Q.rvRow(of(id, f))) };
  };
  const en = await shown("en"), inPl = await shown("pl");
  check(en.card(promise, "commits") === "Marked as a commitmentPromise answer text." && /Marked as a commitment/.test(en.row(promise, "commits"))
        && /commitment mark/.test(en.row(promise, "commits")) && !/true/.test(en.row(promise, "commits")),
    "rp8a a reply's new commitment is said in words, with its text under it: " + JSON.stringify(en.card(promise, "commits")));
  check(en.card(firm, "commits") === "No longer a commitmentFirm answer text." && !/true|false/.test(en.row(firm, "commits")),
    "rp8b and one taken away: " + JSON.stringify(en.card(firm, "commits")));
  const rest = ["retired", "shelf", "requests", "next", "bodyShape"].map((f) => [f, en.card(linked, f), en.row(linked, f)]);
  const raw = rest.filter(([, c, r]) => /true|false|\[|\{"|\bc-|\bt-|\balts\b|commits|retired:|requests|next\b|bodyShape/.test(c + " " + r.replace(/next replies/g, "")));
  check(!raw.length && /Counter/.test(rest[1][1]) && /parcels/.test(rest[2][1]) && /Firm/.test(rest[3][1]) && /Alternatives/.test(rest[4][1]),
    "rp8c every other field that is a flag, a code, an id or a list is said in names and words: " + JSON.stringify(rest.map(([f, c]) => [f, c])));
  check(inPl.card(promise, "commits") === "Oznaczono jako zobowiązaniePromise answer text."
        && inPl.card(firm, "commits") === "Już nie jest zobowiązaniemFirm answer text.",
    "rp8d in Polish: " + JSON.stringify([inPl.card(promise, "commits"), inPl.card(firm, "commits")]));

  /* ---- 9. A VARIABLE IS SAID IN WORDS ----------------------------------------------------------- */

  const c = await S.newProject(root, "West shop", L);
  const tag = (await S.addTag(c.dir, "shelf", { en: "Post", pl: "Poczta" })).tag.id;
  const add = async (title, text) => (await S.addCard(c.dir, tag, title, text)).card.id;
  const hail = await add("Hail", "Hello {NAME_VOCATIVE}, thank you."), greet = await add("Greet", "{DAYPART:good morning|good evening} and welcome.");
  const swapped = await add("Swapped", "Thank you {GENDER:|madam}.");
  const desk = (await S.addTag(c.dir, "shelf", { en: "Desk", pl: "Biurko" })).tag.id, shifted = await add("Moved", "Moved text.");
  const west = JSON.parse(fs.readFileSync(path.join(c.dir, "draft.json"), "utf8"));
  const sent = JSON.parse(JSON.stringify(west));
  const sentCard = (id) => sent.cards.find((x) => x.id === id);
  sentCard(hail).body.en = "Hello {NAME_GENITIVE}, thank you.";
  sentCard(greet).body.en = "{DAYPART:good day|good night} and welcome.";
  sentCard(swapped).body.en = "Thank you {GENDER:madam|}.";
  sentCard(shifted).shelf = desk;
  sent.cards.push({ id: "c-brought", shelf: tag, bodyShape: "plain", title: { en: "Brought", pl: "Przyniesiona" },
    body: { en: "Dear {NAME}, it is here.", pl: "Jest, {NAME_VOCATIVE}." } });
  sent.modified = true; delete sent.hash; delete sent.sig;
  const west2 = path.join(c.dir, "inbox", "desk.ec");
  fs.mkdirSync(path.dirname(west2), { recursive: true });
  fs.writeFileSync(west2, JSON.stringify(sent));
  const worded = async (uiLang, src) => {
    const { P: Q } = pageOver(root, uiLang, src);
    await Q.ACTS["to-projects"]();
    await Q.ACTS.open(el({ "data-act": "open", "data-dir": c.dir }));
    await sleep(30);
    Q.S.rv = Q.rvState({ inbox: "x", proposals: [] });
    Q.S.section = "proposals";
    const o = await S.openProposal(c.dir, west2, { lang: "en" });
    Q.S.rv.open = o;
    Q.S.stack = { refused: {}, passing: new Set() };
    const of = (id) => o.changes.find((x) => x.id === id && x.scope === "card") || {};
    const body = (id) => plain(Q.__get("stkRowBody")(of(id)));
    const asRow = (id) => { const x = of(id), v = Q.__get("rvSides")(x); return { op: x.op, was: v.was, becomes: v.becomes }; };
    /* a passage a model reworded, marked in the whole file and listed under it */
    const marked = () => { const x = Object.assign({}, of(hail), { segs: [{ i: 0, was: "Hi {NAME_VOCATIVE}", text: "Hello {NAME_GENITIVE}" }] });
      Q.S.rv.open = Object.assign({}, o, { changes: [x] });
      return plain(Q.rvRow(x)).split("<p class")[0] + plain(Q.__get("rvMarkList")()); };
    return { body, marked, table: (id) => plain(Q.rvRow(of(id))), short: (id) => plain(Q.__get("stkShort")(asRow(id))),
      named: (id) => plain(Q.__get("stkShort")(Object.assign(asRow(id), { change: of(id) }))),
      card: () => { const x = of("c-brought"); return plain(Q.__get("replyCardHtml")(Q.__get("stkCardOf")(
        { key: "k", kind: "team", op: "add", title: x.title, becomes: x.becomes, beside: Q.__get("stkBeside")(x, []), body: "" }))); } };
  };
  const wEn = await worded("en"), wPl = await worded("pl");
  const all = (w) => [w.body(hail), w.table(hail), w.short(hail), w.body(greet), w.table(greet), w.short(greet), w.body("c-brought")];
  const code = (list) => list.filter((h) => /\{[A-Z]/.test(h.replace(/<[^>]*>/g, "")));
  const nameWas = "<del><u>customer's name</u>,</del>", nameNow = "<ins><u>customer's name (genitive)</u>,</ins>";
  check([wEn.body(hail), wEn.table(hail), wEn.short(hail)].every((h) => h.replace(/&#39;/g, "'").includes(nameWas) && h.replace(/&#39;/g, "'").includes(nameNow)),
    "rp9a a changed variable is said in words, underlined, and still marked as changed: " + JSON.stringify(wEn.body(hail)));
  check(/<del><u>time of day \(good morning \/ good evening\)<\/u><\/del> <ins><u>time of day \(good day \/ good night\)<\/u><\/ins>/.test(wEn.body(greet))
        && [wEn.table(greet), wEn.short(greet)].every((h) => h.includes("good morning / good evening") && h.includes("good day / good night")),
    "rp9b a variable with choices is named with them on every view of Review, so a changed choice is seen: " + JSON.stringify(wEn.body(greet)));
  const held = wEn.card();
  check(!code(all(wEn).concat(held)).length && (held.match(/<u>customer(&#39;|')s name<\/u>/g) || []).length === 2,
    "rp9c a reply brought, and its card with the other language beside it, show no code: " + JSON.stringify([code(all(wEn)), held]));
  check(!code(all(wPl)).length && /<u>/.test(wPl.body(hail)) && !/customer/.test(wPl.body(hail)),
    "rp9d in Polish: " + JSON.stringify(wPl.body(hail)));
  const marks = wEn.marked();
  check(!code([marks]).length && (marks.match(/<u>customer(&#39;|')s name( \(genitive\))?<\/u>/g) || []).length >= 3,
    "rp9e a reworded passage marked in the whole file, and its row in the list under it, show no code: " + JSON.stringify(marks.slice(-260)));

  const turns = [wEn.body(swapped), wPl.body(swapped)];
  check(turns[0].includes("<u>gender (nothing / madam)</u>") && turns[0].includes("<u>gender (madam / nothing)</u>") && /\(nic \/ madam\)/.test(turns[1]) && /\(madam \/ nic\)/.test(turns[1]),
    "rp9f an empty choice keeps its place and is said: " + JSON.stringify(turns));

  const partNamed = (w, said) => w.named(shifted).startsWith('<i class="stk-part">' + said + "</i>");
  check(partNamed(wEn, "Category") && partNamed(wPl, "Kategoria"),
    "rp9g a moved reply's row names the category before its words: " + JSON.stringify([wEn.named(shifted), wPl.named(shifted)]));
  PLANTS.push({ mark: "stk-part-move", leg: "rp9g",
    line: '  const stkPartName = (c) => (c && c.scope === "card" && c.op === "change" && c.path && !/^body(\\.|$)/.test(c.path) ? stkHead(c.path) : "");',
    run: async (src) => partNamed(await worded("en", src), "Category") });

  /* ---- 10. A NEXT REPLY THAT IS GONE ------------------------------------------------------------- */

  const g = await S.newProject(root, "East shop", L);
  const east = (await S.addTag(g.dir, "shelf", { en: "Post", pl: "Poczta" })).tag.id;
  const eastAt = path.join(g.dir, "draft.json");
  const kept = (await S.addCard(g.dir, east, "Kept", "Kept text.")).card.id, lost = "c-lost";
  /* a reply the catalog held before the list of changes knew of it, as one that came with the catalog did */
  const seeded = JSON.parse(fs.readFileSync(eastAt, "utf8"));
  seeded.cards.push({ id: lost, shelf: east, bodyShape: "plain", title: { en: "Lost parcel", pl: "Zagubiona" }, body: { en: "Lost text.", pl: "Tekst." } });
  fs.writeFileSync(eastAt, JSON.stringify(seeded));
  await S.deleteCard(g.dir, lost);
  const eastDraft = JSON.parse(fs.readFileSync(eastAt, "utf8"));
  eastDraft.cards.find((x) => x.id === kept).next = [{ to: lost }];
  fs.writeFileSync(eastAt, JSON.stringify(eastDraft));
  const gone = async (uiLang) => {
    const { P: Q } = pageOver(root, uiLang);
    await Q.ACTS["to-projects"]();
    await Q.ACTS.open(el({ "data-act": "open", "data-dir": g.dir }));
    await sleep(30);
    const r = Q.S.open.lint.rows.find((x) => x.said && /names \{TO\}, which is no reply/.test(x.said.frame));
    const say = () => [plain(Q.__get("findingLine")(r, false)), plain(Q.__get("ckWhat")(r)), plain(Q.__get("ckWhy")(r))];
    const bare = say();
    await Q.__get("chgRead")(g.dir);
    return { bare, named: say() };
  };
  const gEn = await gone("en"), gPl = await gone("pl");
  check(gEn.named[0] === "A next reply no longer exists: Lost parcel." && gEn.named[1] === gEn.named[0] && gEn.named[2] === "",
    "rp10a a next reply that is gone is said by the title it had, once: " + JSON.stringify(gEn.named));
  check(gEn.bare[0] === "A next reply no longer exists." && !/c-|\[|next\[/.test(gEn.bare.join(" ")),
    "rp10b where the title can no longer be known, the sentence stands without it: " + JSON.stringify(gEn.bare));
  check(gPl.named[0] === "Kolejna odpowiedź już nie istnieje: Lost parcel." && gPl.bare[0] === "Kolejna odpowiedź już nie istnieje.",
    "rp10c in Polish: " + JSON.stringify([gPl.named[0], gPl.bare[0]]));

  /* ---- 11. NO ROW WITH TWO SIDES THAT READ THE SAME --------------------------------------------- */

  const hs = await S.newProject(root, "Hill shop", L);
  const hillTag = (await S.addTag(hs.dir, "shelf", { en: "Post", pl: "Poczta" })).tag.id;
  const pair = (await S.addCard(hs.dir, hillTag, "Pair", "{SHIFT} is here.")).card.id, spaced = (await S.addCard(hs.dir, hillTag, "Spaced", "See you soon.")).card.id;
  const other = (await S.addTag(hs.dir, "shelf", { en: "Counter", pl: "Lada" })).tag.id;
  const twin = async (shelf, text) => (await S.addCard(hs.dir, shelf, "Twin", text)).card.id;
  const monday = await twin(hillTag, "Come on Monday. Bring the slip."), away = await twin(other, "Come on Monday. Bring the slip."), later = await twin(hillTag, "Come on Friday. Bring the slip.");
  const byShelf = (await S.addCard(hs.dir, hillTag, "By shelf", "One.")).card.id, byText = (await S.addCard(hs.dir, hillTag, "By text", "Two.")).card.id;
  const hillAt = path.join(hs.dir, "draft.json");
  const hill = JSON.parse(fs.readFileSync(hillAt, "utf8"));
  [byShelf, byText].forEach((id) => { hill.cards.find((x) => x.id === id).next = [{ to: monday }]; });
  const team = (name, en, pl) => ({ name, about: "team", rules: [{ when: [], write: { en, pl } }] });
  hill.greet = { en: ["Good morning", "Good afternoon", "Good evening"], pl: ["Dzie\u0144 dobry", "Dzie\u0144 dobry", "Dobry wiecz\u00f3r"] };
  hill.stop = { en: ["the", "of"], pl: ["i", "w"] };
  hill.variables = { list: [team("SHIFT", "Day shift", "Zmiana dzienna"), team("CREW", "Night crew", "Nocna ekipa")] };
  fs.writeFileSync(hillAt, JSON.stringify(hill));
  const theirs = JSON.parse(JSON.stringify(hill));
  theirs.greet.pl[2] = "Mi\u0142ego wieczoru";
  theirs.stop.pl = ["i", "w", "z"];
  theirs.variables.list[0].rules[0].write.pl = "Zmiana nocna";
  theirs.sample = true;
  theirs.cards.find((x) => x.id === pair).body.en = "{CREW} is here.";
  theirs.cards.find((x) => x.id === spaced).body.en = "See you  soon.";
  theirs.cards.find((x) => x.id === byShelf).next = [{ to: away }];
  theirs.cards.find((x) => x.id === byText).next = [{ to: later }];
  theirs.modified = true; delete theirs.hash; delete theirs.sig;
  const hillFile = path.join(hs.dir, "inbox", "desk.ec");
  fs.mkdirSync(path.dirname(hillFile), { recursive: true });
  fs.writeFileSync(hillFile, JSON.stringify(theirs));
  const sides = async (uiLang) => {
    const { P: Q } = pageOver(root, uiLang);
    await Q.ACTS["to-projects"]();
    await Q.ACTS.open(el({ "data-act": "open", "data-dir": hs.dir }));
    await sleep(30);
    Q.S.rv = Q.rvState({ inbox: "x", proposals: [] });
    const o = await S.openProposal(hs.dir, hillFile, { lang: "en" });
    Q.S.rv.open = o;
    const of = (path, id) => o.changes.find((x) => x.path === path && (id === undefined || x.id === id)) || {};
    const body = (path, id) => plain(Q.__get("stkRowBody")(of(path, id)));
    const same = o.changes.filter((x) => { const v = Q.__get("rvSides")(x); return !v.said && v.was != null && v.becomes != null && textOf(Q.__get("namedHtml")(v.was)) === textOf(Q.__get("namedHtml")(v.becomes)); });
    return { body, same: same.map((x) => x.key), table: (path, id) => plain(Q.rvRow(of(path, id))) };
  };
  const sEn = await sides("en"), sPl = await sides("pl");
  check(!sEn.same.length && !sPl.same.length, "rp11a no row of the file reads the same on both sides: " + JSON.stringify([sEn.same, sPl.same]));
  const gr = textOf(sEn.body("greet"));
  check(/Polish \u00b7 evening: Dobry/.test(gr) && /Mi\u0142ego wieczoru/.test(gr) && !/Good/.test(gr),
    "rp11b a greeting changed in one language and one part is shown as that part, its language named: " + JSON.stringify(gr));
  check(/Polish: i, w/.test(textOf(sEn.body("stop"))) && /<ins>[^<]*z/.test(sEn.body("stop")) && !/the/.test(textOf(sEn.body("stop"))),
    "rp11c and the words search leaves out: " + JSON.stringify(sEn.body("stop")));
  const vr = textOf(sEn.body("variables"));
  check(/team: English: Day shift \/ Polish: Zmiana/.test(vr) && /dzienna/.test(vr) && /nocna/.test(vr) && !/Night crew/.test(vr) && !/SHIFT|\{/.test(vr),
    "rp11d a variable's written words changed in one language are shown, and only that variable: " + JSON.stringify(vr));
  check(textOf(sEn.body("sample")) === "Marked as a sample catalog" && textOf(sPl.body("sample")) === "Oznaczono jako katalog przyk\u0142adowy",
    "rp11e a flag of the catalog is a sentence: " + JSON.stringify([sEn.body("sample"), sPl.body("sample")]));
  const two = sEn.body("body.en", pair).split("\u2060").join(""), twoAll = sEn.table("body.en", pair).split("\u2060").join("");
  check(/\{SHIFT\}/.test(two) && /\{CREW\}/.test(two) && /\{SHIFT\}/.test(twoAll) && /\{CREW\}/.test(twoAll),
    "rp11f where two variables read by one name, the text is shown whole: " + JSON.stringify(two));
  check(textOf(sEn.body("body.en", spaced)) === "Only spacing or line breaks change." && textOf(sPl.body("body.en", spaced)) === "Zmieniaj\u0105 si\u0119 tylko odst\u0119py lub podzia\u0142y wierszy.",
    "rp11g and a difference no text can show is said: " + JSON.stringify(sEn.body("body.en", spaced)));
  const moved = [textOf(sEn.body("next", byShelf)), textOf(sEn.body("next", byText))];
  check(/Post/.test(moved[0]) && /Counter/.test(moved[0]) && /Monday/.test(moved[1]) && /Friday/.test(moved[1]) && !moved.some((m) => /spacing|c-[0-9a-f]{8}/.test(m)),
    "rp11h a next reply moved to another of the same title is named with its category, else with how it starts: " + JSON.stringify(moved));

  const titles = (run) => ["greet", "stop", "variables", "sample"].map((p) => (/<b>([^<]*)<\/b>/.exec(run.table(p)) || [])[1]);
  const named = [titles(sEn), titles(sPl)];
  check(named[0].join("|") === ["greeting", "words search skips", "variables", "sample mark"].map((w) => "The catalog itself \u00b7 " + w).join("|")
      && named[1].join("|") === ["powitanie", "s\u0142owa pomijane w wyszukiwaniu", "zmienne", "oznaczenie katalogu przyk\u0142adowego"].map((w) => "Sam katalog \u00b7 " + w).join("|"),
    "rp11i the catalog's own rows are titled in words: " + JSON.stringify(named));

  /* ---- 12. A DECIDED FILE THAT CANNOT BE PUT AWAY ------------------------------- */
  const n = await S.newProject(root, "North wharf", L);
  const shelf = (await S.addTag(n.dir, "shelf", { en: "Post", pl: "Poczta" })).tag.id;
  const one = (await S.addCard(n.dir, shelf, "Gate", "Come in.")).card.id;
  const came = JSON.parse(fs.readFileSync(path.join(n.dir, "draft.json"), "utf8"));
  came.cards.find((x) => x.id === one).body.en = "Come round.";
  const parcel = path.join(n.dir, "inbox", "came.json"), shut = path.join(n.dir, "decided");
  fs.mkdirSync(path.dirname(parcel), { recursive: true });
  fs.writeFileSync(parcel, JSON.stringify(came));
  fs.writeFileSync(shut, "a file where the folder goes");
  let said = null, stood = "";
  try { said = await S.decideProposal(n.dir, parcel, { ["card:" + one + ":body.en"]: "accept" }, "Anna"); }
  catch (e) { stood = String(e && e.message); }
  const written = JSON.parse(fs.readFileSync(path.join(n.dir, "draft.json"), "utf8")).cards.find((x) => x.id === one).body.en;
  fs.renameSync(shut, shut + "-aside");
  const left = (await S.listProposals(n.dir)).proposals.map((r) => r.name);
  check(!stood && said && said.ok && said.accepted.length === 1 && said.decidedTo === null && written === "Come round." && !left.length && fs.existsSync(path.join(shut, "came.json")),
    "rp12a a decision stands where its file cannot be put away, and the file is put away at the next look: " + JSON.stringify({ stood: stood.slice(0, 120), written, left }));

  /* ---- 13. A FILE THAT OFFERS NOTHING IS NOT CALLED DECIDED ---------------------- */
  const bare = JSON.parse(fs.readFileSync(path.join(n.dir, "draft.json"), "utf8"));
  bare.cards = bare.cards.filter((x) => x.id !== one);
  const thin = path.join(n.dir, "inbox", "thin.json");
  fs.writeFileSync(thin, JSON.stringify(bare));
  const queue = (await S.listProposals(n.dir)).proposals;
  const { P: R, home: seen } = pageOver(root, "en");
  await R.ACTS["to-projects"]();
  await R.ACTS.open(el({ "data-act": "open", "data-dir": n.dir }));
  await sleep(30);
  R.S.rv = R.rvState({ inbox: "x", proposals: queue.concat([{ name: "old.json", file: "old", ok: true, pending: 0, decided: true }]) });
  const listing = plain(R.__get("rvAsideHtml")());
  R.S.rv.open = await S.openProposal(n.dir, thin, { lang: "en" });
  R.__get("paintProposal")();
  const opened = plain(seen.node("#main").innerHTML);
  check(queue.length === 1 && queue[0].pending === 0 && queue[0].decided === false && /thin\.json[\s\S]*Nothing to accept[\s\S]*old\.json[\s\S]*Decided/.test(listing)
    && /<td colspan="3">Nothing to accept\.<\/td>/.test(opened),
    "rp13a a file that offers nothing says so in the list and where its rows would stand: " + JSON.stringify({ rows: queue.map((r) => [r.pending, r.decided, r.dropped]), listing: textOf(listing).slice(0, 200) }));

  /* ---- 14. A FILE THAT CHANGES UNDER REVIEW --------------------------------------------------------------- */
  const m = await S.newProject(root, "Moving shop", L);
  const mShelf = (await S.addTag(m.dir, "shelf", { en: "Delivery", pl: "Dostawa" })).tag.id;
  const names3 = ["Alpha", "Bravo", "Charlie", "Delta"], mIds = [];
  for (const t of names3) mIds.push((await S.addCard(m.dir, mShelf, t, t + " text.")).card.id);
  await setFolder(m.dir, path.join(SCRATCH, "moving-share"));
  await S.publishProject(m.dir, { now: "2026-12-09T10:20:00.000Z" });
  const bodyOf = () => { const d = JSON.parse(fs.readFileSync(path.join(m.dir, "draft.json"), "utf8")); return mIds.map((id) => d.cards.find((c) => c.id === id).body.en); };
  const mF = await Engine.format(), mSent = JSON.parse(fs.readFileSync(path.join(m.dir, "draft.json"), "utf8"));
  mSent.rev = 1;
  /* The desk's file again, proposing these words for the replies. */
  const word = names3.map((t) => t + " proposed.");
  const send = () => {
    mIds.forEach((id, i) => { mSent.cards.find((c) => c.id === id).body.en = word[i]; });
    delete mSent.hash; delete mSent.sig; mSent.hash = mF.contentHash(mSent);
    fs.mkdirSync(path.join(m.dir, "inbox"), { recursive: true });
    fs.writeFileSync(path.join(m.dir, "inbox", "desk.ec"), JSON.stringify(mSent));
  };
  send();
  const { P: V, home: view } = pageOver(root, "en");
  /* the stand-in's rows answer for their own class, as the list is held by it under the pointer */
  const newEl = view.doc.createElement.bind(view.doc);
  view.doc.createElement = (tag) => { const e = newEl(tag); e.classList = { add() {}, remove() {}, toggle() {}, contains: (c) => String(e.className).split(" ").includes(c) }; return e; };
  /* the page's clock is the test's: a press is told from the drawing before it by time */
  let clock = 1000;
  try { V.__set("stkNow", () => clock); } catch (e) { /* a page with no such clock */ }
  await V.ACTS["to-projects"]();
  await V.ACTS.open(el({ "data-act": "open", "data-dir": m.dir }));
  await sleep(30);
  await V.ACTS["disc-review"](el({ "data-act": "disc-review" }));
  await sleep(120);
  const list = view.node("#stkList");
  const handRow = () => list.children.flatMap((g) => g.children).find((r) => / hand\b/.test(r.className));
  const handSaid = () => { const r = handRow(); return r ? textOf(r.innerHTML) : ""; };
  /* rows stand in the order of their random ids, so a card is known by its title */
  const inHand = () => names3.findIndex((t) => handSaid().startsWith(t));
  const over = (on) => view.doc.heard.filter((l) => l.type === "pointermove").forEach((l) => l.fn({ target: { closest: () => (on ? list : null) } }));
  const settle = async () => { await V.__get("stkWritten")(); await sleep(60); };
  const changed = async (i, to) => { word[i] = names3[i] + " " + to + "."; send(); await V.__get("stkResync")(m.dir); await sleep(60); };
  const keys = async (key, shift) => {
    const e = { key, shiftKey: !!shift, ctrlKey: false, altKey: false, metaKey: false, isComposing: false, repeat: false,
      target: { closest: () => null }, preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {} };
    const heard = view.doc.heard.filter((l) => l.type === "keydown");
    heard.filter((l) => l.capture).concat(heard.filter((l) => !l.capture)).forEach((l) => { try { l.fn(e); } catch (x) { /* another page's key */ } });
    await settle();
  };
  over(true);
  const inH = inHand(), drawn = handRow();
  const oldButton = { "data-act": "stk-a", "data-a": "yes", "data-key": drawn ? drawn.getAttribute("data-key") : "" };
  await changed(inH, "newer");
  const redrawn = handSaid();
  clock += 200;
  await V.ACTS["stk-a"](el(oldButton));
  await settle();
  const byButton = bodyOf()[inH];
  await changed(inH, "newest");
  clock += 200;
  await keys("a");
  const byKey = bodyOf()[inH];
  clock += 2000;
  await keys("a");
  check(inH >= 0 && /newer/.test(redrawn) && /Changed since you saw it/.test(redrawn) && byButton === names3[inH] + " text."
    && byKey === names3[inH] + " text." && bodyOf()[inH] === names3[inH] + " newest.",
    "rp14a a file that changes the reply in hand redraws it, and the press made against the old words accepts nothing, by the button"
    + " and by A: " + JSON.stringify({ redrawn: redrawn.slice(0, 120), byButton, byKey, then: bodyOf()[inH] }));
  over(true);
  const next = inHand();
  await changed(next, "newer");
  clock += 2000;
  await keys("a");
  check(next >= 0 && next !== inH && bodyOf()[next] === names3[next] + " newer.",
    "rp14d two seconds after the changed card is drawn, one press of A answers it: " + JSON.stringify([next, bodyOf()]));
  over(false);
  const j = inHand(), k = [0, 1, 2, 3].find((i) => i !== inH && i !== next && i !== j);
  await changed(k, "newer");
  check(j >= 0 && j !== next && inHand() === j, "rp14b the hand stays on its card when another row changes: " + JSON.stringify([next, j, k, inHand()]));
  clock += 200;
  await keys("a", true);
  const once = bodyOf();
  clock += 2000;
  await keys("a", true);
  const twice = bodyOf();
  check(j >= 0 && k >= 0 && once[j] === names3[j] + " text." && once[k] === names3[k] + " text." && twice[j] === word[j] && twice[k] === word[k],
    "rp14c Accept all takes nothing that a file changed under the press, and takes it at the next: " + JSON.stringify([once, twice]));

  /* A flag's note changed while Review stood open: whether "Leave as it is" is taken 200 ms after, and 2 s after. */
  let flagShops = 0;
  const flagAnew = async (src) => {
    const f = await S.newProject(root, "Flag shop " + ++flagShops, L);
    const shelf = (await S.addTag(f.dir, "shelf", { en: "Post", pl: "Poczta" })).tag.id;
    const id = (await S.addCard(f.dir, shelf, "Parcel", "It is on its way.")).card.id;
    const { P: Q } = pageOver(root, "en", src);
    let now = 1000;
    try { Q.__set("stkNow", () => now); } catch (e) { /* a page with no such clock */ }
    await Q.ACTS["to-projects"]();
    await Q.ACTS.open(el({ "data-act": "open", "data-dir": f.dir }));
    await sleep(30);
    await Q.ACTS["disc-review"](el({ "data-act": "disc-review" }));
    await sleep(120);
    const noted = async (note) => {
      Object.assign(Q.S.rv, { flagsCounted: true, flags: [{ card: id, f: ["f1"], langs: ["en"], desk: "", notes: [{ name: "Ann", note }] }] });
      Q.__get("paintMain")();
      await sleep(30);
    };
    const taken = () => {
      Q.ACTS["stk-a"](el({ "data-act": "stk-a", "data-a": "no", "data-key": "flag:" + id }));
      return Object.keys(Q.S.stack.answers).includes("flag:" + id);
    };
    await noted("The time is wrong.");
    await noted("The price is wrong.");
    now += 200;
    const early = taken();
    now += 2000;
    return { early, late: early ? null : taken() };
  };
  const flagged = await flagAnew();
  check(flagged.early === false && flagged.late === true,
    "rp14e a flag whose note changes is not left as it is within a second of being drawn, and is after it: " + JSON.stringify(flagged));
  PLANTS.push({ mark: "stk-flag-anew", leg: "rp14e", line: "      void st.noted;",
    run: async (src) => { const got = await flagAnew(src); return got.early === false && got.late === true; } });

  for (const pl of PLANTS) {
    if (process.env.ETIUDA_PLANTS === "off") { skipped++; process.stdout.write("  SKIP  plant:" + pl.mark + " turns " + pl.leg + " red (ETIUDA_PLANTS=off)\n"); continue; }
    const src = pageLine(ROOT, pl.mark, pl.line);
    let held = true;
    try { held = src ? await pl.run(src) : true; } catch (e) { held = false; }
    check(!!src && !held, "plant:" + pl.mark + " turns " + pl.leg + " red" + (src ? "" : " (the mark is not on one line)"));
  }
  return finish(argv);
}

function finish(argv) {
  process.stdout.write("\nreview-in-place  " + asserted + " assertion(s), " + failed + " failure(s), " + skipped + " skipped\n");
  if (asserted + skipped !== EXPECTED) {
    process.stdout.write("review-in-place  expected " + EXPECTED + " assertions, ran " + (asserted + skipped) + "\n");
    failed++;
  }
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "review-in-place");
  else process.stdout.write("review-in-place  kept " + SCRATCH + "\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stdout.write("review-in-place  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
