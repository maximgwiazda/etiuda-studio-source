/* SAVECARD WRITES THE CARD FIELDS THAT HAD NO WRITE PATH, AND THE CARD PANE HOLDS A CONTROL FOR EACH (board 1018, piece B).
 *
 *     node tests/card-fields.mjs [--keep]
 *
 * The format names on a card the language pin (lockLang); saveCard writes it by the format's own reading and the card
 * window offers it. The two marks a reply once had (allIntents, intentTop) are gone: a catalog that still holds them opens,
 * and nothing writes, publishes or brings them in. The page runs on tests/page-stand-in.mjs with its bridge answered by the real module.
 *
 *   cfl1  a save asked for either retired mark writes neither
 *   cfl4  the language pin is written for a declared language, taken off by "", and refused for one not declared
 *   cfl5  a pin on a third language survives saves of other fields, a reopen and a publish
 *   cfl6  a draft holding the retired marks reopens with every field and no finding it did not have
 *   cfl7  published or exported as it stands, the file carries the pin and neither mark, and the pinned reader loads it with each in its runtime field
 *   cfl8  the window's Layout holds the shape and the reply's language, each showing what the card holds, and no control for the
 *         retired marks or forms of the name; a catalog of one language has no language choice, and a catalog with no Polish shows
 *         nothing Polish; there, a pin on a language no longer declared shows and is cleared
 *   cfl9  a language chosen in the page lands in the file through saveCard, and the page's card follows it
 *   cfl11 a field given in a shape the format cannot hold is refused, never skipped
 *   cfl12 removing a language takes the pin off a card pinned to it
 *   cfl13 the removal's confirmation counts the cards whose language pin it will clear
 *   cfl14 saving a title clears the six retired fields and preserves the rest of the card
 *   cfl15 a catalog file holding the marks comes in with nothing said of them and without them
 *   cfl16 and so does a file of the older format
 *   cfl17 a file taken through the review offers no change of the marks, and an added reply lands without them
 *   cfl18 a revision that holds the marks, compared with a later one or the draft, and a reply's history, show no change for them
 *   cfl19 a revision that holds the marks is restored without them, and a draft differing only in them is no change
 *   cfl20 removing the primary language says which one becomes primary and what it lacks
 *   cfl21 Add a language refuses a code it cannot name at the Name field, and says what is wrong with the other two
 *   cfl22 a language added by its code alone is called what it calls itself, on a catalog and on New catalog alike
 *   cfl23 a refused code is said beside the buttons and marked on the Code field, until it is typed in
 *   cfl10 every leg ran
 *
 * WHAT IT CANNOT SEE, said rather than implied: how the block looks in the pane, which is judged by eye against the sheet.
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs): the pin's write taken out
 * (b1018-lock) reddens cfl4; the page's language save (pin-seg), cfl9a; a pin that is not a string (f1-card-lock),
 * cfl11; the clearing of a pin on the removed
 * language (f2-pin), cfl12; the confirmation's count of those cards (f2-pins), cfl13. ETIUDA_PLANTS=off skips them and counts each.
 *
 * Node only, no window, no Electron. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as Engine from "../src/engine.mjs";
import { DRAFT_FILE, catalogAsItStands, revisionsIn, revisionAt, CATALOG_IN_ARCHIVE } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { copyPlants } from "./plant-copy.mjs";

import { publishAt } from "./plain-publish.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "card-fields");
const EXPECTED = 33 + 4;
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
function skip(line) { skipped++; process.stdout.write("  skip " + line + "\n"); }
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const J = JSON.stringify;
const wire = (p) => Promise.resolve(p)
  .then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
const settle = () => new Promise((r) => setTimeout(r, 0));
const pick = (c) => { const o = {}; ["allIntents", "intentTop", "lockLang"].forEach((k) => { if (k in c) o[k] = c[k]; }); return o; };

async function main(argv) {
  clearScratch(SCRATCH);
  const S = await import("../src/studio.mjs");
  const root = path.join(SCRATCH, "projects");
  const share = path.join(SCRATCH, "share");
  fs.mkdirSync(root, { recursive: true });
  fs.mkdirSync(share, { recursive: true });
  const made = await S.newProject(root, "Card fields", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }, { code: "de", name: "German" }]);
  const dir = made.dir;
  const file = path.join(dir, DRAFT_FILE);
  const cardIn = (id) => readJson(file).cards.find((c) => c.id === id);
  const bytes = () => fs.readFileSync(file);
  const shelf = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie", de: "Liegeplatz" })).tag.id;
  const ca = (await S.addCard(dir, shelf, "Greeting", "Good morning, {NAME_VOCATIVE}.")).card.id;
  const cb = (await S.addCard(dir, shelf, "Internal note", "Customer asked about the tide.")).card.id;

  await S.saveCard(dir, ca, { allIntents: true, intentTop: true });
  const c1 = pick(cardIn(ca));
  check(J(c1) === J({}), "cfl1 a save asked for either retired mark writes neither: " + J(c1));

  await S.saveCard(dir, cb, { lockLang: "en" });
  const c4a = pick(cardIn(cb));
  await S.saveCard(dir, cb, { lockLang: "" });
  const c4b = pick(cardIn(cb));
  const b4 = bytes();
  const r4 = await wire(S.saveCard(dir, cb, { lockLang: "sv" }));
  check(c4a.lockLang === "en" && !("lockLang" in c4b) && r4.error && Buffer.compare(bytes(), b4) === 0,
    "cfl4 the pin is written for a declared language, \"\" takes it off, and an undeclared one is refused byte for byte: " + J([c4a, c4b, r4.error]));

  /* A pin on the catalog's third language surviving saves of other fields. */
  await S.saveCard(dir, cb, { lockLang: "de" });
  await S.saveCard(dir, cb, { title: { en: "Internal note, tide" } });
  const c5 = pick(cardIn(cb));
  check(J(c5) === J({ lockLang: "de" }),
    "cfl5a a pin on a third language survives saves of other fields: " + J(c5));

  /* A draft as it may still stand: the marks written into the file itself, on a reply no save touches again. */
  const F0 = await Engine.format();
  const clean = await S.openProject(dir);
  const held = readJson(file);
  Object.assign(held.cards.find((c) => c.id === ca), { allIntents: true, intentTop: true });
  delete held.hash;
  held.hash = F0.contentHash(held);
  fs.writeFileSync(file, J(held));
  const opened = await S.openProject(dir);
  const oc = (id) => pick(opened.draft.cards.find((c) => c.id === id));
  const found = (o) => J((o.lint && o.lint.rows || []).map((r) => r.what));
  check(J(oc(ca)) === J({ allIntents: true, intentTop: true }) && J(oc(cb)) === J({ lockLang: "de" }) && found(opened) === found(clean),
    "cfl6 a draft holding the retired marks reopens with every field and no finding it did not have: " + J([oc(ca), oc(cb), found(opened)]));

  const pub = await publishAt(S, dir, share, { notes: "card fields" });
  const ed = pub && pub.ec ? readJson(pub.ec) : { cards: [] };
  const ec = (id) => pick(ed.cards.find((c) => c.id === id) || {});
  const stands = (await catalogAsItStands(dir)).catalog;
  const xc = (id) => pick(stands.cards.find((c) => c.id === id) || {});
  check(ed.cards.length === 2 && J([ec(ca), xc(ca)]) === J([{}, {}]) && J([ec(cb), xc(cb)]) === J([{ lockLang: "de" }, { lockLang: "de" }]),
    "cfl7a published or exported as it stands, the file carries the pin and neither mark the draft holds: " + J([ec(ca), ec(cb), xc(ca), xc(cb)]));
  check(J(pick(cardIn(ca))) === J({}), "cfl7c and the publish leaves the draft without them too, as the edition is: " + J(pick(cardIn(ca))));
  check(J(ec(cb)) === J({ lockLang: "de" }),
    "cfl5b and so the pin on the third language round-trips through a publish: " + J(ec(cb)));
  const { loadCatalog, lintCatalog } = Engine.lint();
  let read = null, why = "";
  try { read = loadCatalog(pub.ec); } catch (e) { why = String(e && e.message || e); }
  const errs = read ? lintCatalog(read).errors : ["unread"];
  const ra = read ? read.cards.find((m) => m.id === ca) || {} : {};
  const rb = read ? read.cards.find((m) => m.id === cb) || {} : {};
  check(!why && errs.length === 0 && J(pick(ra)) === J({}) && rb.lockLang === "de",
    "cfl7b and the pinned reader loads it, no lint error, each field in its runtime field: " + J({ why, errs, ra: pick(ra), rb: { lockLang: rb.lockLang } }));

  /* ---- the page --------------------------------------------------------------------------------- */
  const calls = [], calls0 = calls;
  const api = { saveCard: (d, i, p) => { calls.push(p); return wire(S.saveCard(d, i, p)); }, cardHistory: (d, i) => wire(S.cardHistory(d, i)) };
  /* CARD_FIELDS_APP=<a copy of ui/app.js> reads that copy instead, which is how the page's legs were shown red before Advanced */
  const home = loadPage({ uiLang: "en", api, source: process.env.CARD_FIELDS_APP ? fs.readFileSync(path.resolve(process.env.CARD_FIELDS_APP), "utf8") : undefined });
  const P = home.page;
  /* the pinned reader of a catalog, which reads a card's reply shape, as the page loads it */
  P.__set("CV2", await import("data:text/javascript;base64," + Buffer.from(fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "catalog-v2.js"), "utf8")).toString("base64")));
  const o = await wire(S.openProject(dir));
  P.S.host = { tour: { offered: true }, langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } } };
  P.S.open = Object.assign({}, o, { lint: o.lint || { errors: 0, warnings: 0, rows: [] }, awaiting: o.awaiting || [] });
  P.S.screen = "project"; P.S.section = "cards"; P.S.lang = "en"; P.S.sel = ca; P.S.q = "";
  const own = (id) => P.layoutHtml(P.cardById(id));
  const radios = (h, act) => Array.from(h.matchAll(new RegExp('role="radio" aria-checked="(true|false)"[^>]*data-act="' + act + '" data-v="([^"]*)"', "g")), (m) => [m[2], m[1] === "true"]);
  const segOf = (h, act) => radios(h, act).map((x) => x[0]);
  const segOn = (h, act) => radios(h, act).filter((x) => x[1]).map((x) => x[0]).join(",") || (radios(h, act).length ? "none" : "");
  const retired = (h) => /card-flag|card-address|card-pin|vocative|Polish only/i.test(h);
  const hA = own(ca), hB = own(cb);
  check(J(segOf(hA, "rp-shape")) === J(["plain", "alts", "steps"]) && J(segOf(hA, "ce-lock")) === J(["", "en", "pl", "de"])
        && radios(hA, "ce-lock")[0][1] === true && segOn(hB, "ce-lock") === "de" && !retired(hA) && !retired(hB),
    "cfl8a Layout holds the shape and the reply's language, the conversation's or one of the catalog's, each showing what the reply"
    + " holds; no tick for the retired marks, no first-name, vocative, own-form or address control: "
    + J({ shape: segOf(hA, "rp-shape"), lock: radios(hA, "ce-lock"), lockB: segOn(hB, "ce-lock"), retired: [retired(hA), retired(hB)] }));
  const solo = await S.newProject(root, "Solo", [{ code: "en", name: "English" }]);
  const soloShelf = (await S.addTag(solo.dir, "shelf", { en: "Moorings" })).tag.id;
  const cs = (await wire(S.addCard(solo.dir, soloShelf, "Greeting", "Good morning, {NAME_VOCATIVE}."))).card.id;
  await S.saveCard(solo.dir, cs, { lockLang: "en" });
  const keep8 = P.S.open, so = await wire(S.openProject(solo.dir));
  P.S.open = Object.assign({}, so, { lint: so.lint || { errors: 0, warnings: 0, rows: [] }, awaiting: so.awaiting || [] });
  const hS = own(cs), soloWhole = P.editorHtml(P.cardById(cs));
  /* a pin on a language the catalog no longer declares, as a draft written elsewhere can hold */
  const pinStale = P.cardById(cs);
  pinStale.lockLang = "de";
  const hStale = own(cs), soloSel = P.S.sel, soloCalls = calls0.length;
  P.S.sel = cs;
  P.ACTS["ce-lock"]({ getAttribute: (n) => (n === "data-v" ? "" : null) });
  await P.flush(); await settle();
  const staleGone = !("lockLang" in pinStale), staleSent = J(calls0.slice(soloCalls));
  P.S.sel = soloSel;
  P.S.open = keep8;
  check(!/data-act="ce-lock"/.test(hS) && !retired(hS) && !/data-l="pl"|Polish|Polski/.test(soloWhole),
    "cfl8b a catalog of one language shows no language choice, though the card holds one, and nothing Polish anywhere in the card's editor: "
    + J({ lock: /ce-lock/.test(hS), polish: /data-l="pl"|Polish|Polski/.test(soloWhole) }));
  check(segOn(hStale, "ce-lock") === "de" && J(segOf(hStale, "ce-lock")) === J(["", "de"]) && staleGone && staleSent === J([{ lockLang: "" }]),
    "cfl8c on a catalog of one language a pin on a language it no longer declares shows chosen, and the conversation's clears it: "
    + J({ lock: radios(hStale, "ce-lock"), gone: staleGone, sent: staleSent }));

  calls.length = 0;
  P.S.sel = cb;
  const press = (act, extra, value) => P.ACTS[act]({ getAttribute: (n) => { const a = Object.assign({ "data-act": act }, extra); return n in a ? a[n] : null; }, value });
  const was9 = pick(cardIn(cb));
  press("ce-lock", { "data-v": "pl" });
  await P.flush(); await settle();
  const c9 = pick(cardIn(cb));
  check(J(c9) === J(pick(Object.assign({}, was9, { lockLang: "pl" }))) && calls.length === 1 && J(calls[0]) === J({ lockLang: "pl" }),
    "cfl9a a language chosen goes as one save and lands in the file, the card's other marks as they were: " + J([was9, c9, calls]));
  const pc = P.cardById(cb);
  calls.length = 0;
  press("ce-lock", { "data-v": "" });
  await P.flush(); await settle();
  const off9 = pick(cardIn(cb));
  press("ce-lock", { "data-v": "en" });
  await P.flush(); await settle();
  check(!("lockLang" in off9) && cardIn(cb).lockLang === "en" && J(pick(pc)) === J(pick(cardIn(cb))) && J(calls) === J([{ lockLang: "" }, { lockLang: "en" }]),
    "cfl9b the conversation's takes the pin off, and a language chosen again pins it, the page's card following the file: "
    + J({ off: off9, now: pick(cardIn(cb)), calls }));

  /* ---- additional type and pin checks --------------------------------------------------------------- */
  const b11 = bytes();
  const types = [];
  for (const patch of [{ lockLang: 5 }]) {
    const r = await wire(S.saveCard(dir, ca, patch));
    types.push(r.error ? "refused" : "answered");
  }
  check(types.every((x) => x === "refused") && Buffer.compare(bytes(), b11) === 0,
    "cfl11 a pin that is not a code is refused, never skipped, and the file is left byte for byte: " + J(types));

  await S.saveCard(dir, ca, { lockLang: "pl" });
  await S.saveCard(dir, cb, { lockLang: "de" });
  const pinBytes = bytes();
  const pinHold = readJson(file).cards.filter((c) => c.lockLang === "pl").length;
  const pinAsk = await wire(S.removeLang(dir, "pl"));
  const pinOpen = await S.openProject(dir);
  P.S.open = Object.assign({}, pinOpen, {
    lint: pinOpen.lint || { errors: 0, warnings: 0, rows: [] }, awaiting: pinOpen.awaiting || [],
  });
  P.S.screen = "project"; P.S.section = "settings"; P.S.langGoing = "pl"; P.S.err = null; P.S.cover = "lang-rm";
  P.paintCover();
  const pinHtml = String((home.doc.querySelector("#dlg") || {}).innerHTML || "");
  const pinShown = (/Pinned replies: ([0-9]+)</.exec(pinHtml.replace(/\u00a0/g, " ")) || [])[1];
  P.S.cover = null; P.S.langGoing = null;
  const pinPhrase = "Replies pinned to it: " + pinHold + (pinHold === 1 ? " reply." : " replies.");
  check(pinAsk.refused === "not confirmed" && pinAsk.uses && pinAsk.uses.pins === pinHold && pinHold >= 1
        && pinAsk.said && pinAsk.said.vars.PINS && pinAsk.said.vars.PINS.n === pinHold
        && String(pinAsk.message || "").indexOf(pinPhrase) >= 0
        && pinShown === String(pinHold)
        && Buffer.compare(bytes(), pinBytes) === 0,
    "cfl13 the removal's confirmation counts the cards whose language pin it will clear, on the screen and in the"
    + " warning, and writes nothing: " + J({ hold: pinHold, uses: pinAsk.uses && pinAsk.uses.pins,
      said: pinAsk.said && pinAsk.said.vars && pinAsk.said.vars.PINS, message: pinAsk.message,
      shown: pinShown }));
  await S.removeLang(dir, "pl", { confirm: true });
  check(!("lockLang" in cardIn(ca)) && cardIn(cb).lockLang === "de",
    "cfl12 removing Polish takes the pin off a card pinned to it, and a card pinned to another language keeps its pin: "
    + J([pick(cardIn(ca)), pick(cardIn(cb))]));

  const legacyDraft = readJson(file);
  const legacyCard = legacyDraft.cards.find((c) => c.id === cb);
  const title = { en: "Updated title" };
  const expectedCard = { ...legacyCard, title: { ...legacyCard.title, ...title } };
  const retiredFields = { firstOnly: true, paxVoc: 1, paxOwn: 0, address: { en: "Example" }, allIntents: true, intentTop: true };
  Object.assign(legacyCard, retiredFields);
  const F = await Engine.format();
  delete legacyDraft.hash;
  legacyDraft.hash = F.contentHash(legacyDraft);
  fs.writeFileSync(file, J(legacyDraft));
  await S.saveCard(dir, cb, { title });
  const savedCard = cardIn(cb);
  const remaining = Object.keys(retiredFields).filter((k) => Object.hasOwn(savedCard, k));
  check(J(savedCard) === J(expectedCard),
    "cfl14 saving a title clears the six retired fields and preserves the rest of the card (retired keys remaining: "
    + J(remaining) + ")");

  /* ---- a catalog file that holds the marks -------------------------------------------------------- */
  const MARKS = /allIntents|intentTop/;
  const broughtIn = async (at, name) => {
    const home = path.join(SCRATCH, name);
    fs.mkdirSync(home, { recursive: true });
    const plan = await S.upgradePlan(home, at);
    const landed = await S.upgradeLand(home, at);
    const draft = readJson(path.join(landed.dir, landed.project.draft));
    return { said: J([plan.declared, plan.differs, plan.problems]), marks: draft.cards.filter((c) => "allIntents" in c || "intentTop" in c).length,
      cards: draft.cards.length, hash: draft.hash === F.contentHash(Object.assign({}, draft, { hash: undefined, sig: undefined })),
      lint: landed.lint.errors };
  };
  const file2 = Object.assign({}, ed, { id: "cat-" + "0123456789abcdef", cards: ed.cards.map((c) => Object.assign({}, c, { allIntents: true, intentTop: true })) });
  delete file2.hash; delete file2.sig;
  file2.hash = F.contentHash(file2);
  const at2 = path.join(SCRATCH, "held.ec");
  fs.writeFileSync(at2, J(file2));
  const in2 = await broughtIn(at2, "from-two");
  check(!MARKS.test(in2.said) && in2.cards === 2 && in2.marks === 0 && in2.hash && in2.lint === 0,
    "cfl15 a catalog file holding the marks comes in with nothing said of them and without them: " + J(in2));
  const at1 = path.join(SCRATCH, "older.js");
  fs.writeFileSync(at1, [
    "window.PB_SAMPLE={",
    '  format:1, kind:"playbook-catalog", name:"Older marks", version:"2026-09-17",',
    '  categories:{ gr:"Greeting" }, categoriesPl:{ gr:"Powitanie" },',
    '  intents:{ en:["Asked twice"], pl:["Pytane dwa razy"], cmt:["a first ask"], cmtPl:["pierwsze pytanie"] },',
    "  cards:[",
    '    { c:"gr", t:"One", en:"Good morning.", pl:"Dzie\u0144 dobry.", intents:[0], allIntents:1 },',
    '    { c:"gr", t:"Two", en:"Good evening.", pl:"Dobry wiecz\u00f3r.", intents:[0], intentTop:1 }',
    "  ]",
    "};",
    "",
  ].join("\n"), "utf8");
  const in1 = await broughtIn(at1, "from-one");
  check(!MARKS.test(in1.said) && in1.cards === 2 && in1.marks === 0 && in1.lint === 0,
    "cfl16 and so does a file of the older format: " + J(in1));

  const { reviewProposal } = await import("../src/review.mjs");
  const here = readJson(file), offer = JSON.parse(J(here));
  Object.assign(offer.cards.find((c) => c.id === ca), { allIntents: true, intentTop: true });
  offer.cards.push({ id: "c-offered", shelf, bodyShape: "plain", title: { en: "Offered", de: "Angeboten" },
    body: { en: "An offered reply.", de: "Eine angebotene Antwort." }, allIntents: true, intentTop: true });
  delete offer.hash;
  offer.hash = F.contentHash(offer);
  const atOffer = path.join(SCRATCH, "offer.ec");
  fs.writeFileSync(atOffer, J(offer));
  const seen = await reviewProposal({ project: dir, file: atOffer, rules: [], write: false });
  await reviewProposal({ project: dir, file: atOffer, rules: seen.changes.map((c) => ({ verb: "accept", pattern: c.key })), from: "offer.ec", write: true });
  const added = cardIn("c-offered") || {};
  check(J(seen.changes.map((c) => c.key)) === J(["card+:c-offered"]) && added.id === "c-offered" && J(pick(added)) === J({}) && J(pick(cardIn(ca))) === J({}),
    "cfl17 a file taken through the review offers no change of the marks, and an added reply lands without them: "
    + J([seen.changes.map((c) => c.key), pick(added)]));

  /* ---- a revision that holds the marks ------------------------------------------------------------- */
  const old = await S.newProject(root, "Older", [{ code: "en", name: "English" }]);
  const oldShelf = (await S.addTag(old.dir, "shelf", { en: "Moorings" })).tag.id;
  const oa = (await S.addCard(old.dir, oldShelf, "Greeting", "Good morning.")).card.id;
  const ob = (await S.addCard(old.dir, oldShelf, "Farewell", "Good evening.")).card.id;
  const oldShare = path.join(SCRATCH, "old-share");
  fs.mkdirSync(oldShare, { recursive: true });
  await publishAt(S, old.dir, oldShare, { notes: "one" });
  const first = revisionsIn(old.dir)[0], firstAt = path.join(revisionAt(old.dir, first), CATALOG_IN_ARCHIVE);
  const oldDoc = readJson(firstAt);
  Object.assign(oldDoc.cards.find((c) => c.id === oa), { allIntents: true, intentTop: true });
  delete oldDoc.hash;
  oldDoc.hash = F.contentHash(oldDoc);
  fs.writeFileSync(firstAt, J(oldDoc));
  await S.saveCard(old.dir, ob, { title: { en: "Farewell, later" } });
  await publishAt(S, old.dir, oldShare, { notes: "two" });
  const second = revisionsIn(old.dir)[1];
  const told = async (b) => (await S.diffEditions(old.dir, first, b)).items.map((i) => i.id);
  const between = await told(second), toDraft = await told("draft"), history = (await S.cardHistory(old.dir, oa)).rows.length;
  check(J([between, toDraft, history]) === J([[ob], [ob], 1]),
    "cfl18 a revision that holds the marks shows no change for them, against a later one, the draft or in the reply's history: "
    + J({ between, toDraft, history }));

  /* ---- a revision that holds the marks, taken back into the draft ---------------------------------- */
  const marksIn = () => readJson(path.join(old.dir, DRAFT_FILE)).cards.filter((c) => "allIntents" in c || "intentTop" in c).length;
  const restored = await S.restoreEdition(old.dir, first);
  const afterRestore = marksIn(), oldDraft = path.join(old.dir, DRAFT_FILE), heldAgain = readJson(oldDraft);
  Object.assign(heldAgain.cards.find((c) => c.id === oa), { allIntents: true, intentTop: true });
  delete heldAgain.hash;
  heldAgain.hash = F.contentHash(heldAgain);
  fs.writeFileSync(oldDraft, J(heldAgain));
  const same2 = await S.restoreEdition(old.dir, first);
  check(restored.restored === first && afterRestore === 0 && same2.refused === "no changes",
    "cfl19 a revision that holds the marks is restored without them, and a draft that differs from it only in them is no change: "
    + J({ restored: restored.restored === first, marks: afterRestore, again: same2.refused || same2.restored }));

  /* ---- the languages' two bubbles --------------------------------------------------------------- */
  const tongues = await S.newProject(root, "Tongues", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const tShelf = (await S.addTag(tongues.dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
  await S.addCard(tongues.dir, tShelf, "Greeting", "Good morning.");
  const langApi = { removeLang: (d, c, sure) => wire(S.removeLang(d, c, { confirm: !!sure })), addLang: (d, c, n) => wire(S.addLang(d, c, n)) };
  const lp = loadPage({ uiLang: "en", api: langApi }), L = lp.page;
  L.S.host = { tour: { offered: true }, langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } } };
  const opens = async () => {
    const o = await wire(S.openProject(tongues.dir));
    L.S.open = Object.assign({}, o, { lint: o.lint || { errors: 0, warnings: 0, rows: [] }, awaiting: o.awaiting || [] });
    L.S.screen = "project"; L.S.section = "settings"; L.S.cover = null; L.S.err = null;
  };
  const dlg = () => String((lp.doc.querySelector("#dlg") || {}).innerHTML || "").replace(/\u00a0/g, " ");
  const asked = async (code) => { await L.ACTS["lang-rm"]({ getAttribute: () => code }); return dlg(); };
  await opens();
  const ofEn = await asked("en");
  await opens();
  const ofPl = await asked("pl");
  check(ofEn.indexOf("<p>Polish becomes the primary language. Every reply must carry the primary language. Without text in this one: 1 reply.</p>") >= 0
        && !/becomes the primary/.test(ofPl),
    "cfl20 removing the primary language says which becomes primary, and what that one lacks; CONTROL: removing another says neither: "
    + J([ofEn.slice(0, 400), ofPl.slice(0, 200)]));
  await opens();
  L.S.cover = "lang"; L.paintCover();
  const add = async (code, name) => {
    lp.node("#newLang").value = code; lp.node("#newLangName").value = name; L.S.err = null;
    await L.ACTS["do-lang-new"]();
    return dlg();
  };
  const declared = () => readJson(path.join(tongues.dir, DRAFT_FILE)).langs.map((l) => l.code + ":" + l.label).join(",");
  const was21 = declared(), noName = await add("xx", ""), twice = await add("en", ""), bad = await add("x1", ""), after21 = declared();
  await add("de", ""); /* a code the platform can name needs none */
  L.S.cover = "lang"; L.paintCover();
  await add("xx", "Example");
  check(after21 === was21 && /<label for="newLangName">Name<\/label><div class="edp-missing" role="alert" id="newLangMiss">Required<\/div><input[^>]*id="newLangName"[^>]*aria-invalid="true"/.test(noName)
        && twice.indexOf("The catalog already has this language.") >= 0 && !/Required/.test(twice) && bad.indexOf("A language code is two or three letters.") >= 0
        && declared() === was21 + ",de:Deutsch,xx:Example",
    "cfl21 a code with no name of its own is refused at the Name field, and the other two refusals say what is wrong: "
    + J({ was: was21, after: after21, then: declared(), noName: noName.slice(-420), twice: twice.slice(-200), bad: bad.slice(-200) }));
  /* a refused code: said on the buttons' own row, marked on the Code field, and both ended by typing there */
  L.S.screen = "project"; L.S.section = "settings"; L.S.cover = "lang"; L.S.err = null; L.S.langUnnamed = null; L.paintCover();
  const refused23 = await add("en", "");
  const code23 = lp.node("#newLang"), line23 = lp.node("#newLangNo");
  let focused23 = 0, gone23 = 0;
  code23.focus = () => { focused23++; };
  await add("x1", "");
  line23.remove = () => { gone23++; };
  code23.setAttribute("aria-invalid", "true");
  const typing23 = (id) => lp.doc.heard.filter((l) => l.type === "input").forEach((l) => l.fn({ target: id === "newLang" ? code23 : lp.node("#" + id) }));
  code23.id = "newLang"; lp.node("#newLangName").id = "newLangName";
  typing23("newLangName");
  const kept23 = !!L.S.err && !gone23;
  typing23("newLang");
  check(/<input class="field" id="newLang" maxlength="3" aria-invalid="true" aria-describedby="newLangNo">/.test(refused23)
        && /<div class="foot"><b class="cd-no" id="newLangNo" role="alert" data-err>The catalog already has this language\.<\/b><button class="btn" data-act="cover-close">/.test(refused23)
        && !/<p data-err>/.test(refused23) && focused23 === 1 && kept23 && !L.S.err && gone23 === 1 && !code23.hasAttribute("aria-invalid"),
    "cfl23 a refused code is said beside the buttons and marked on the Code field, where the cursor stands, and typing there ends both: "
    + J({ html: refused23.slice(-520), focused: focused23, kept: kept23, err: L.S.err, gone: gone23 }));
  /* code-end */
  /* by code alone, on a catalog born with them and on New catalog, whose field takes a code and no name */
  const codes22 = ["en", "pl", "uk", "de", "ka", "tr", "tlh", "xx"];
  const born22 = (await S.newProject(root, "Own names", codes22.map((code) => ({ code })))).dir;
  const module22 = readJson(path.join(born22, DRAFT_FILE)).langs.map((l) => l.label);
  L.S.host = { tour: { offered: true }, langs: { builtIn: ["en", "pl"], endonyms: {} } };
  L.S.screen = "new"; L.S.newLangs = null;
  const opening22 = L.__get("newLangs")().map((l) => l.label);
  L.S.newLangs = [];
  for (const code of codes22) { lp.node("#newProjLang").value = code; L.ACTS["new-lang-add"](); }
  const page22 = L.S.newLangs.map((l) => l.label);
  check(J(module22) === J(["English", "Polski", "\u0423\u043a\u0440\u0430\u0457\u043d\u0441\u044c\u043a\u0430", "Deutsch", "\u10e5\u10d0\u10e0\u10d7\u10e3\u10da\u10d8", "T\u00fcrk\u00e7e", "TLH", "XX"])
        && J(page22) === J(module22) && J(opening22) === J(["English", "Polski"]),
    "cfl22 a language added by its code alone is called what it calls itself, its capitals where the platform has no such name, the same on the page: "
    + J({ module: module22, page: page22, opening: opening22 }));

  /* A next reply listed twice, as a draft may hold it: the desk refuses such a file, so it goes out once and is no finding. */
  const two = readJson(file);
  two.cards.find((c) => c.id === ca).next = [{ to: cb }, { to: cb }];
  delete two.hash;
  two.hash = F0.contentHash(two);
  fs.writeFileSync(file, J(two));
  const said24 = (await S.openProject(dir)).lint.rows.filter((r) => /a second time/.test(J(r))).length;
  const pub24 = await publishAt(S, dir, share, { notes: "next once" }), ed24 = pub24 && pub24.ec ? readJson(pub24.ec) : { cards: [] };
  const out24 = [ed24, (await catalogAsItStands(dir)).catalog].map((d) => (d.cards.find((c) => c.id === ca) || {}).next);
  const read24 = pub24 && pub24.ec ? lintCatalog(loadCatalog(pub24.ec)).errors : ["unread"];
  check(said24 === 0 && J(out24) === J([[{ to: cb }], [{ to: cb }]]) && !read24.length,
    "cfl24 a next reply listed twice is published and exported once, with no finding about it: " + J([said24, out24, read24, pub24 && pub24.error]));
  /* The draft comes to hold what went out, and a second listing alone is no change to the reply. */
  const held25 = (readJson(file).cards.find((c) => c.id === ca) || {}).next, marked25 = (await S.changedSince(dir)).cards;
  const again25 = readJson(file);
  again25.cards.find((c) => c.id === ca).next = [{ to: cb }, { to: cb }];
  delete again25.hash;
  again25.hash = F0.contentHash(again25);
  fs.writeFileSync(file, J(again25));
  const twice25 = (await S.changedSince(dir)).cards;
  check(J(held25) === J([{ to: cb }]) && !marked25.some((x) => x.id === ca) && !twice25.some((x) => x.id === ca),
    "cfl25 after publishing the reply holds its next reply once and counts as unchanged: " + J([held25, marked25, twice25]));
  const listed26 = (await S.changesSince(dir)).list.filter((e) => e.elsewhere && e.cards.some((c) => c.id === ca));
  check(!listed26.length, "cfl26 the Changes list has no line for a reply whose next reply is only listed a second time: " + J(listed26));
  const items27 = (await S.diffEditions(dir, (await S.changedSince(dir)).edition, "draft")).items.filter((x) => x.id === ca);
  check(!items27.length, "cfl27 and the draft compared with its revision has nothing of that reply: " + J(items27));

  copyPlants({
    root: ROOT, self: SELF, label: "card-fields", onlyVar: "CARD_FIELDS_ONLY", check, skip,
    plants: [
      { mark: "b1018-lock", leg: "cfl4", rel: "src/studio.mjs", line: "    else if (codes.indexOf(l) >= 0) void 0;" },
      { mark: "pin-seg", leg: "cfl9a", rel: "ui/app.js", line: "      queueSave(c.id, { lockLang: \"\" });" },
      { mark: "f1-card-lock", leg: "cfl11", rel: "src/studio.mjs", line: "    void 0;" },
      { mark: "f2-pin", leg: "cfl12", rel: "src/studio.mjs", line: "    void 0;" },
      { mark: "f2-pins", leg: "cfl13", rel: "src/studio.mjs", line: "  const pins = 0;" },
    ],
  });

  check(asserted + skipped + 1 === EXPECTED,
    "cfl10 every leg ran: " + (asserted + skipped + 1) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
  process.stdout.write("card-fields: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)"
    + (PLANTS_OFF ? " (ETIUDA_PLANTS=off)" : "") + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "card-fields");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stdout.write("  FAIL tests/card-fields.mjs threw: " + (e && e.stack || e) + "\n");
  process.exit(1);
});
