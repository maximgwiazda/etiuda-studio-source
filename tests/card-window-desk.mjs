/* THE CARD'S WINDOW SHOWS THE REPLY AS THE DESK SHOWS IT, AND THE CARD'S OWN CHECKS (board 1018, piece K).
 *
 * gate-kind: node
 *
 *     node tests/card-window-desk.mjs [--keep]
 *
 * Two folds in the card's window, over the same stand-in as tests/card-window.mjs (tests/page-stand-in.mjs, its bridge answered by
 * the real module over scratch catalogs), the pinned engine's variables module loaded as the page loads it:
 *
 *   On the desk   the reply drawn as a bubble, written as a desk writes it for the test customer (a name, a gender, a day, a time:
 *                 the Reply field's own "Shown for ..." line, and the same Another customer turns it): the greeting, the address form,
 *                 the name and the words an inline form picks by gender stand in. One bubble, in the window's language; a card of
 *                 alternatives or steps one bubble per reply. Where the customer is said, and how the reply is drawn, are words and
 *                 look the copywriter and the designer settle; what is held here is what the bubble says.
 *   Checks        the card's own findings from the catalog's lint, each with the sentence the Checks list gives it (one function
 *                 words both), and a Jump that lands on the field it names in this window; a card with none says so.
 *
 *   cwd1   the folds stand in the window: On the desk first among them and Checks before History, each head saying what it holds
 *   cwd2   the bubble carries the test customer's substitution in English and in Polish: the greeting, the address form (Anna, then
 *          Anno), and the inline form's words for a woman
 *   cwd3   Another customer turns the bubble: Tomasz, the words for a man, the Polish vocative Tomaszu
 *   cwd4   one language, one bubble; two, one bubble, in the window's tab, and the other tab draws the other language; three, one
 *          bubble in the third language's tab, substituted too
 *   cwd5   a card of alternatives draws one bubble per reply, labelled; steps likewise, in order
 *   cwd6   Checks holds the card's findings and no other card's, each with the Checks list's own pill, sentence and reason
 *   cwd7   a card with no finding says none in the fold's head and draws no row
 *   cwd8   a Jump in the fold lands on the field it names in this window: the language the finding is in, the window still shown
 *   cwd9   typing in the Reply field brings the bubble up to the words in place; a save that mends a finding takes its row out of
 *          the fold in place
 *   cwdj  a body finding on a card of alternatives lands on a reply box (data-rp), from the fold and from the Checks list
 *   cwdv   Another customer turns the window's own card, whatever S.sel says
 *   cwdr   the Shown for line stands once: under the Reply field while the fold is closed, in the fold alone while it is open
 *   cwdz  every leg ran
 *
 * WHAT IT CANNOT SEE, said rather than implied: how the bubble and the folds look, and the in-place paint on a live page (the stand-in
 * answers any selector with one element, so what is held is the markup written to it). Those are the headless shots of this piece and
 * the owner's eye.
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs), one plant per deciding line, each named with the leg
 * it reddens at the foot of this file. ETIUDA_PLANTS=off skips them and counts each. CARD_WINDOW_DESK_APP=<a copy of ui/app.js> reads
 * that copy instead, which is how the leg was shown red on the tree before the folds.
 *
 * Every word in the fixtures is invented. Node only, no window, no network. Exit 0 when every check holds, 1 when any fails.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as Engine from "../src/engine.mjs";
import { DRAFT_FILE } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { loadEngineText, dropEngineText } from "./engine-text.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "card-window-desk");
const EXPECTED = 42;
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const source = process.env.CARD_WINDOW_DESK_APP ? fs.readFileSync(path.resolve(process.env.CARD_WINDOW_DESK_APP), "utf8") : undefined;

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
function skip(line) { skipped++; process.stdout.write("  skip " + line + "\n"); }
const J = JSON.stringify;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wire = (p) => Promise.resolve(p)
  .then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
const plain = (h) => String(h || "").replace(/<[^>]*>/g, "").split("&quot;").join('"').split("&#39;").join("'")
  .split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&").replace(/\s+/g, " ").trim();
const at = (s, words) => words.map((w) => s.indexOf(w));
const rising = (xs) => xs.every((x, i) => x >= 0 && (i === 0 || x > xs[i - 1]));

/* The pinned engine's two modules as the page loads them (the same reading tests/variables-page.mjs makes). */
function engineVars() {
  const mod = (f, names) => new Function(fs.readFileSync(path.join(Engine.PINNED, "src", "modules", f), "utf8")
    .replace(/\nexport \{[\s\S]*$/, "\n") + "\nreturn {" + names.join(",") + "};")();
  const src = fs.readFileSync(path.join(Engine.PINNED, "src", "modules", "variables.js"), "utf8");
  const names = (/\nexport \{([\s\S]*)\};?\s*$/.exec(src) || [, ""])[1].split(",").map((s) => s.trim()).filter(Boolean);
  return Object.assign(mod("variables.js", names), mod("polish.js", ["plVocative", "zForm"]));
}

/* The desk's words for the fixtures' bodies, written out by hand from what the engine writes for the test customer (the first,
   Anna Kowalska, a woman, at 17:20, afternoon; the second, Tomasz Nowak, a man, at 09:05, morning): not read back from the page's own function. */
const BODY = {
  en: "{GREET}, {PAX}. Your parcel is with {GENDER:him|her|them}.",
  pl: "{GREET}, {PAX}. Paczka jest u {GENDER:niego|niej|nich}.",
  zq: "{GREET}, {PAX}. Zq parcel.",
};
const SAY = {
  anna: { en: "Good afternoon, Anna. Your parcel is with her.", pl: "Dzień dobry, Anno. Paczka jest u niej.", zq: "Good afternoon, Anna. Zq parcel." },
  tomasz: { en: "Good morning, Tomasz. Your parcel is with him.", pl: "Dzień dobry, Tomaszu. Paczka jest u niego.", zq: "Good morning, Tomasz. Zq parcel." },
};

async function main(argv) {
  clearScratch(SCRATCH);
  const S = await import("../src/studio.mjs");
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const EN = { code: "en", name: "English" }, PL = { code: "pl", name: "Polish" }, ZQ = { code: "zq", name: "Zq" };

  async function project(name, L) {
    const made = await S.newProject(root, name, L);
    const dir = made.dir, p = { dir, file: path.join(dir, DRAFT_FILE), L };
    p.shelf = (await S.addTag(dir, "shelf", L.length > 1 ? { en: "Moorings", pl: "Cumowanie" } : { en: "Moorings" })).tag.id;
    p.c1 = (await S.addCard(dir, p.shelf, "Parcel", "x")).card.id;
    const body = {};
    L.forEach((l) => { body[l.code] = BODY[l.code]; });
    await S.saveCard(dir, p.c1, { body, firstOnly: true, paxVoc: 1 });
    return p;
  }
  const One = await project("Solo", [EN]), Two = await project("Pair", [EN, PL]), Three = await project("Triple", [EN, PL, ZQ]);
  /* In the two-language catalog: a clean card, a card whose numbers differ between the languages (a finding), a card of
     alternatives and a card of steps. */
  Two.clean = (await S.addCard(Two.dir, Two.shelf, "Berths", "Berths are given at the quay.")).card.id;
  await S.saveCard(Two.dir, Two.clean, { title: { pl: "Miejsca" }, body: { pl: "Miejsca przydziela nabrzeże." } });
  Two.nums = (await S.addCard(Two.dir, Two.shelf, "Opening hours", "Open from 8 to 17.")).card.id;
  await S.saveCard(Two.dir, Two.nums, { title: { pl: "Godziny" }, body: { pl: "Otwarte od 8 do 18." } });
  Two.nums2 = (await S.addCard(Two.dir, Two.shelf, "Closing hours", "Closed after 6 and 7.")).card.id;
  await S.saveCard(Two.dir, Two.nums2, { title: { pl: "Zamknięcie" }, body: { pl: "Zamknięte po 6 i 9." } });
  Two.altn = (await S.addCard(Two.dir, Two.shelf, "Late hours", "x")).card.id;
  await S.saveCard(Two.dir, Two.altn, { title: { pl: "Pozne godziny" }, replies: { shape: "alts", blocks: [
    { label: { en: "Short", pl: "Krotko" }, text: { en: "Open from 8 to 17.", pl: "Otwarte od 8 do 18." } },
    { label: {}, text: { en: "We open early.", pl: "Otwieramy wczesnie." } }] } });
  const REQS = [{ en: "emailing us", pl: "mailem" }, { en: "changing a booking", pl: "zmianą rezerwacji" }];
  for (const r of REQS) r.id = (await S.addTag(Two.dir, "request", { en: r.en, pl: r.pl })).tag.id;
  const VARS_LIT = { list: [{ name: "REPLYBY", rules: [{ when: [{ fact: "daypart", op: "is", value: "evening" }], write: { en: "tomorrow", pl: "jutro" } },
    { when: [], write: { en: "today", pl: "dziś" } }] }] };
  await S.saveVariables(Two.dir, VARS_LIT);
  const ROW = {};
  async function rowCard(key, title, en, pl, flags) {
    const id = (await S.addCard(Two.dir, Two.shelf, title, "x")).card.id;
    await S.saveCard(Two.dir, id, Object.assign({ body: { en, pl } }, flags || {}));
    ROW[key] = { id, en, pl, flags: flags || {} };
  }
  /* a card with a path, which the reader of a one-card document would refuse were the path kept */
  await rowCard("dp", "Day part", "{DAYPART:a|b}", "{DAYPART:a|b}", { next: [Two.c1] });
  await rowCard("z", "Agreement", "Re {Z} {INTENT}.", "Dot. {Z} {INTENT}.");
  await rowCard("addrA", "Address A", "{PAX}", "{PAX}");
  await rowCard("addrB", "Address B", "{PAX}", "{PAX}", { firstOnly: true, paxVoc: 1 });
  await rowCard("addrC", "Address C", "{PAX}", "{PAX}", { firstOnly: true, paxVoc: 0, paxOwn: 1 });
  await rowCard("role", "Role", "{ROLE} chatted", "odpowie {ROLE}, bo");
  await rowCard("lock", "Locked", "{GREET}", "{GREET}", { lockLang: "pl" });
  await rowCard("var", "Variable", "{REPLYBY}", "{REPLYBY}");
  Two.alts = (await S.addCard(Two.dir, Two.shelf, "Greeting", "x")).card.id;
  await S.saveCard(Two.dir, Two.alts, { firstOnly: true, paxVoc: 1, replies: { shape: "alts", blocks: [
    { label: { en: "Short", pl: "Krótko" }, text: { en: "{GREET}, {PAX}.", pl: "{GREET}, {PAX}." } },
    { label: { en: "Warm", pl: "Ciepło" }, text: { en: "{GREET}, {PAX}, thank you.", pl: "{GREET}, {PAX}, dziękujemy." } }] } });
  Two.steps = (await S.addCard(Two.dir, Two.shelf, "Hand over", "x")).card.id;
  await S.saveCard(Two.dir, Two.steps, { firstOnly: true, paxVoc: 1, replies: { shape: "steps", blocks: [
    { label: {}, text: { en: "First, {PAX}.", pl: "Najpierw, {PAX}." } },
    { label: {}, text: { en: "Then {GREET}.", pl: "Potem {GREET}." } },
    { label: {}, text: { en: "Last.", pl: "Na koniec." } }] } });

  const known = {
    addTag: (...a) => wire(S.addTag(...a)), saveTag: (...a) => wire(S.saveTag(...a)), addCard: (...a) => wire(S.addCard(...a)),
    saveCard: (...a) => wire(S.saveCard(...a)), deleteCard: (...a) => wire(S.deleteCard(...a)), retireCard: (...a) => wire(S.retireCard(...a)),
    restoreCard: (...a) => wire(S.restoreCard(...a)), cardHistory: (d, i) => wire(S.cardHistory(d, i)),
  };
  const api = new Proxy(known, { get: (o, k) => (k in o ? o[k] : typeof k === "string" ? async () => ({ error: "not in this leg" }) : undefined) });
  const h = loadPage({ uiLang: "en", api, source, vars: engineVars() }), P = h.page;
  const node = (sel) => h.node(sel);
  const get = (n) => { try { return P.__get(n); } catch (e) { return undefined; } };
  const CV2 = await import("data:text/javascript;base64," + Buffer.from(fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "catalog-v2.js"), "utf8")).toString("base64"));
  P.__set("CV2", CV2);
  const ET = await loadEngineText();
  try { P.__set("TXT", { fill: ET.I.fill, greetTableOf: ET.G.greetTableOf, cardLang: ET.M.cardLang }); } catch (e) { /* a page with no hand for the engine's text stays red here */ }
  const opened = async (p) => {
    const o = await wire(S.openProject(p.dir));
    return Object.assign({}, o, { lint: o.lint || { errors: 0, warnings: 0, rows: [] }, awaiting: o.awaiting || [] });
  };
  P.S.host = { tour: { offered: true }, langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } } };
  P.S.screen = "projects"; P.S.tabs = [];
  ["intent", "category", "card"].forEach((k) => { node("#edw-" + k).offsetHeight = 500; });
  node("#edw-card").querySelector = (sel) => ({ sel, focus() {} });
  const press = async (act, attrs) => {
    if (typeof P.ACTS[act] !== "function") return;
    await P.ACTS[act]({ getAttribute: (k) => ((attrs || {})[k] == null ? null : String((attrs || {})[k])) });
    await sleep(0);
  };
  const typeIn = (sel, attrs, v) => {
    const e = node(sel); e.value = v;
    Object.keys(attrs || {}).forEach((k) => { e.attrs[k] = attrs[k]; });
    h.doc.heard.filter((x) => x.type === "input").forEach((x) => x.fn({ target: e }));
  };
  const focusedSel = [];
  const q0 = h.doc.querySelector;
  h.doc.querySelector = (sel) => {
    const e = q0.call(h.doc, sel);
    if (!e.__seen) { e.__seen = true; const f = e.focus; e.focus = (...a) => { focusedSel.push(String(sel)); return f && f.apply(e, a); }; }
    return e;
  };
  const eds = () => (get("edsHere") ? get("edsHere")() : null);
  /* The window of the card in hand: since the windows are keyed by entry (board 1018), a second card has its own (#edw-card-2);
     was: always the first, #edw-card. */
  const keyNow = () => (get("ceKeyOf") && get("ceKeyOf")(P.S.sel)) || "card";
  const win = () => (eds() && eds().win ? eds().win[keyNow()] || null : null);
  const card = () => node("#edw-" + keyNow()).innerHTML;
  const land = async (p, section) => { P.landOn(await opened(p)); P.S.section = section || "cards"; P.paint(); };
  /* A fold's inner markup, by its key, out of the window's. */
  const foldOf = (html, key) => {
    const i = html.indexOf('data-fold="' + key + '"');
    if (i < 0) return "";
    const next = html.indexOf('<div class="ce-fold"', i + 10);
    return html.slice(i, next < 0 ? undefined : next);
  };
  const headOf = (html, key) => plain((new RegExp('data-fold-v="' + key + '">([^<]*)<').exec(html) || [])[1] || "");
  /* The bubbles of a fold, as their text and their captions. */
  const bubbles = (html) => (foldOf(html, "desk").match(/<div class="ce-say"[^>]*>[\s\S]*?<\/div>/g) || []).map((b) => plain(b));
  const captions = (html) => (foldOf(html, "desk").match(/<span class="ce-say-k">[\s\S]*?<\/span>/g) || []).map((b) => plain(b));

  /* ---- cwd1: the folds ------------------------------------------------------------------------------------------------- */
  await land(Two);
  await press("pick", { "data-id": Two.c1 });
  const html1 = card();
  const order1 = at(html1, ['data-f="note"', 'data-fold="desk"', 'data-fold="category"', 'data-fold="intents"', 'data-fold="own"',
    'data-fold="checks"', 'data-fold="history"']);
  check(!!win() && rising(order1) && headOf(html1, "desk") === "Anna Kowalska",
    "cwd1 the window has On the desk first among its folds and Checks after Card settings, the first head saying the test customer: "
    + J({ order: order1, desk: headOf(html1, "desk"), checks: headOf(html1, "checks") }));

  /* ---- cwd2: the bubble, as written for the first customer ------------------------------------------------------------------ */
  const en2 = bubbles(html1);
  await press("ce-tab", { "data-v": "pl" });
  const pl2 = bubbles(card());
  check(J(en2) === J([SAY.anna.en]) && J(pl2) === J([SAY.anna.pl]),
    "cwd2 the bubble carries the greeting, the address form and the inline form's words for the test customer, in English and in Polish: "
    + J({ en: en2, pl: pl2 }));
  await press("ce-tab", { "data-v": "en" });

  /* ---- cwd3: Another customer ------------------------------------------------------------------------------------------------ */
  await press("vr-test");
  const en3 = bubbles(card());
  await press("ce-tab", { "data-v": "pl" });
  const pl3 = bubbles(card());
  await press("ce-tab", { "data-v": "en" });
  check(J(en3) === J([SAY.tomasz.en]) && J(pl3) === J([SAY.tomasz.pl]) && headOf(card(), "desk") === "Tomasz Nowak",
    "cwd3 Another customer turns the bubble: the words for a man and the Polish vocative: " + J({ en: en3, pl: pl3, head: headOf(card(), "desk") }));
  await press("vr-test"); await press("vr-test");   /* round to the first customer again: three turns make the circuit */

  /* ---- cwd4: one, two and three languages ---------------------------------------------------------------------------------- */
  await land(One);
  await press("pick", { "data-id": One.c1 });
  const one4 = bubbles(card());
  await land(Two);
  await press("pick", { "data-id": Two.c1 });
  const two4 = bubbles(card());
  await land(Three);
  await press("pick", { "data-id": Three.c1 });
  await press("ce-tab", { "data-v": "zq" });
  const three4 = bubbles(card());
  check(J(one4) === J([SAY.anna.en]) && J(two4) === J([SAY.anna.en]) && J(three4) === J([SAY.anna.zq]),
    "cwd4 one language one bubble; two, one bubble in the window's tab; three, one bubble in the third language's tab, each substituted: "
    + J({ one: one4, two: two4, three: three4 }));

  /* ---- cwd5: alternatives and steps ---------------------------------------------------------------------------------------- */
  await land(Two);
  await press("pick", { "data-id": Two.alts });
  const alts5 = { b: bubbles(card()), k: captions(card()) };
  await press("pick", { "data-id": Two.steps });
  const steps5 = { b: bubbles(card()), k: captions(card()) };
  check(J(alts5.b) === J(["Good afternoon, Anna.", "Good afternoon, Anna, thank you."]) && alts5.k.length === 2 && /Short/.test(alts5.k[0]) && /Warm/.test(alts5.k[1])
        && J(steps5.b) === J(["First, Anna.", "Then Good afternoon.", "Last."]) && steps5.k.length === 3,
    "cwd5 alternatives draw one bubble per reply with its label, steps one per step in order: " + J({ alts: alts5, steps: steps5 }));

  /* ---- cwd6, cwd7: the Checks fold ------------------------------------------------------------------------------------------- */
  P.S.section = "lint"; P.paint();
  const list = node("#main").innerHTML;
  const listRows = (id) => (list.match(/<tr data-ctx="finding"[^>]*>[\s\S]*?<\/tr>/g) || []).filter((r) => r.indexOf('data-id="' + id + '"') >= 0).map((r) => {
    const td = r.match(/<td[^>]*>[\s\S]*?<\/td>/g) || [];
    return { pill: plain(td[0]), what: plain(td[1]), why: plain(td[3]) };
  });
  const every = (P.S.open.lint.rows || []).filter((r) => r.card && r.severity !== "awaiting").map((r) => r.card);
  const others = every.filter((x) => x !== Two.nums).length;
  P.S.section = "cards"; P.paint();
  await press("pick", { "data-id": Two.nums });
  const html6 = card();
  const foldRows = (html) => (foldOf(html, "checks").match(/<li class="ck-row"[\s\S]*?<\/li>/g) || []).map((r) => ({
    pill: plain((/<span class="chip[^"]*">([\s\S]*?)<\/span>/.exec(r) || [])[1]), what: plain((/<span class="ck-what">([\s\S]*?)<\/span>/.exec(r) || [])[1]),
    why: plain((/<span class="ck-why">([\s\S]*?)<\/span>/.exec(r) || [])[1]) }));
  const mine = foldRows(html6), theirs = listRows(Two.nums);
  check(mine.length >= 1 && mine.length === theirs.length && J(mine) === J(theirs) && others >= 1
        && /Numbers differ between languages/.test(mine.map((r) => r.what).join(" ")) && headOf(html6, "checks") !== "none",
    "cwd6 Checks holds the card's findings with the Checks list's own pill, sentence and reason, and the head says how many: "
    + J({ fold: mine, list: theirs, head: headOf(html6, "checks"), others }));
  await press("pick", { "data-id": Two.clean });
  const html7 = card();
  check(foldRows(html7).length === 0 && headOf(html7, "checks") === "none" ,
    "cwd7 a card with no finding says none and draws no row, while the list holds other cards' findings: " + J({ head: headOf(html7, "checks"), rows: foldRows(html7).length }));

  /* ---- cwd8: Jump --------------------------------------------------------------------------------------------------------------- */
  await press("pick", { "data-id": Two.nums });
  const row8 = (P.S.open.lint.rows || []).find((r) => r.card === Two.nums && r.go);
  const was8 = win() && win().lang;
  focusedSel.length = 0;
  await press("ck-jump", { "data-id": Two.nums, "data-fld": row8 ? row8.go.field : "body", "data-l": "pl" });
  check(!!row8 && was8 === "en" && win() && win().lang === "pl" && win().id === Two.nums && !eds().st.rest && !(eds().st.active || {}).min
        && /data-act="ck-jump"/.test(foldOf(html6, "checks")) && focusedSel[focusedSel.length - 1] === "#edw-" + keyNow() + ' [data-f="body"][data-l="pl"]', /* was: the bare selector, page-wide */
    "cwd8 a Jump in the fold lands on the field it names in this window, the Polish body took the focus, the window still shown: "
    + J({ was: was8, now: win() && win().lang, rest: eds().st.rest, focused: focusedSel }));
  await press("ce-tab", { "data-v": "en" });

  /* ---- cwd9: in place ------------------------------------------------------------------------------------------------------------ */
  typeIn('[data-f="body"][data-l="en"]', { "data-f": "body", "data-l": "en" }, "{PAX}, open from 8 to 17.");
  const deskNow = plain(node("#edw-" + keyNow() + " #cardDesk").outerHTML); /* was: #cardDesk, page-wide */
  await press("ce-tab", { "data-v": "pl" });
  typeIn('[data-f="body"][data-l="pl"]', { "data-f": "body", "data-l": "pl" }, "Otwarte od 8 do 17.");
  await get("flush")(); await sleep(0);
  const checksNow = node("#edw-" + keyNow() + " #cardChecks").outerHTML; /* was: #cardChecks, page-wide */
  check(/Anna Kowalska, open from 8 to 17\./.test(deskNow) && !/ck-row/.test(checksNow) && /id="cardChecks"/.test(checksNow),
    "cwd9 typing in the Reply field brings the bubble up in place, and a save that mends the finding takes its row out of the fold: "
    + J({ desk: deskNow.slice(0, 90), checks: checksNow.slice(0, 90) }));

  /* ---- cwdr: the line stands once ---- */
  await land(Two);
  await press("pick", { "data-id": Two.c1 });
  const outside = (html) => { const f = foldOf(html, "desk"); return (html.replace(f, "").match(/class="vr-for"/g) || []).length; };
  const inside = (html) => (foldOf(html, "desk").match(/class="vr-for"/g) || []).length;
  const shownShut = card(), cOut = outside(shownShut), cShut = /class="ce-fold-b" hidden/.test(foldOf(shownShut, "desk"));
  await press("ce-fold", { "data-v": "desk" });
  const shownOpen = card(), oOut = outside(shownOpen), oIn = inside(shownOpen), oShown = !/class="ce-fold-b" hidden/.test(foldOf(shownOpen, "desk"));
  await press("ce-fold", { "data-v": "desk" });
  const shownBack = card();
  check(cOut === 1 && cShut && oOut === 0 && oIn === 1 && oShown && outside(shownBack) === 1,
    "cwdr the Shown for line stands once: under the Reply field while the On the desk fold is closed, in the fold alone while it is open, back under the field when it shuts: "
    + J({ closed: { under: cOut, foldShut: cShut }, open: { under: oOut, inFold: oIn }, shut: outside(shownBack) }));

  /* ---- cwdj: a body finding on a card of alternatives lands on a reply box --------------------------------------------------- */
  await land(Two);
  await press("pick", { "data-id": Two.altn });
  const rowAlt = (P.S.open.lint.rows || []).find((r) => r.card === Two.altn && r.go);
  const altFold = foldRows(card()).length;
  focusedSel.length = 0;
  await press("ck-jump", { "data-id": Two.altn, "data-fld": rowAlt ? rowAlt.go.field : "body", "data-l": "pl" });
  const fromFold = focusedSel[focusedSel.length - 1];
  focusedSel.length = 0;
  await press("jump", { "data-id": Two.altn, "data-sec": "cards", "data-fld": rowAlt ? rowAlt.go.field : "body", "data-l": "pl" });
  const fromList = focusedSel[focusedSel.length - 1];
  check(!!rowAlt && rowAlt.go.field === "body" && altFold >= 1 && fromFold === "#edw-" + keyNow() + ' textarea[data-rp="0"][data-l="pl"]' && fromList === fromFold, /* was: the bare selector */
    "cwdj a body finding on a card of alternatives lands on its first reply box in the finding's language, from the fold and from the Checks list: "
    + J({ field: rowAlt && rowAlt.go.field, fromFold, fromList }));

  /* ---- cwdv: Another customer turns the window's own card, whatever S.sel says ----------------------------------------------- */
  await land(Two);
  await press("pick", { "data-id": Two.c1 });
  await press("ce-tab", { "data-v": "en" });
  const kV = keyNow(), cardV = () => node("#edw-" + kV).innerHTML;   /* the window of Two.c1, read by its key, not by S.sel */
  const turnedFrom = bubbles(cardV()).join("|");
  P.S.sel = Two.clean;   /* the Paths map and a Jump leave S.sel on another card; the window keeps its own */
  await press("vr-test");
  const turnedTo = bubbles(cardV()).join("|");
  P.S.sel = Two.c1;
  check(win() && win().id === Two.c1 && turnedFrom === SAY.anna.en && turnedTo !== turnedFrom && /Tomasz/.test(turnedTo),
    "cwdv Another customer turns the window's own card, though S.sel names another: " + J({ from: turnedFrom, to: turnedTo, sel: P.S.sel }));
  await press("vr-test"); await press("vr-test"); await press("vr-test");

  /* ---- cwd11 to cwd16, cwdo: the words are the pinned engine's fill(), for the same card and customer ---------------------------------- */
  const CUST = [{ name: "Anna Kowalska", g: "f", minutes: 17 * 60 + 20, weekday: "2", intent: 0 }, { name: "Tomasz Nowak", g: "m", minutes: 9 * 60 + 5, weekday: "6", intent: 1 },
    { name: "Kim Lee", g: "n", minutes: 21 * 60 + 40, weekday: "4", intent: -1 }];
  const two = (n) => (n < 10 ? "0" : "") + n, today = new Date();
  /* What the pinned fill() writes for a card and a customer, the card and the context written out here by hand and never read from the page. */
  const oracle = (row, k, L, vars) => {
    const cu = CUST[k], rq = cu.intent >= 0 ? REQS[cu.intent] : null;
    const ctx = { clock: { minutes: cu.minutes, weekday: cu.weekday, date: two(today.getMonth() + 1) + "-" + two(today.getDate()) }, langs: ["en", "pl"], lang: "en",
      vars: vars || null, greet: ET.G.greetTableOf(null), pax: cu.name, role: "", agent: "Ola", gender: cu.g,
      intents: rq ? [{ id: rq.id, clause: { en: rq.en, pl: rq.pl }, topic: { en: "", pl: "" }, cmt: { en: "", pl: "" } }] : [], intentText: "" };
    const flags = {};
    if (row.flags.firstOnly) flags.firstOnly = 1;
    if (row.flags.paxVoc != null) flags.paxVoc = row.flags.paxVoc;
    if (row.flags.paxOwn != null) flags.paxOwn = row.flags.paxOwn;
    if (row.flags.lockLang) flags.lockLang = row.flags.lockLang;
    const m = Object.assign({ en: row.en, pl: row.pl }, flags), Lp = ET.M.cardLang(m, ["en", "pl"], L);
    return ET.I.fill(row[Lp], m, false, Lp, ctx);
  };
  await land(Two);
  const asked = {}, said = async (key, L) => {
    const row = ROW[key], out = [];
    await press("pick", { "data-id": row.id });
    await press("ce-tab", { "data-v": L });
    for (let k = 0; k < 3; k++) {
      while (((P.S.vrTest || 0) % 3 + 3) % 3 !== k) await press("vr-test");
      out.push(bubbles(card()).join("|"));
    }
    while (((P.S.vrTest || 0) % 3 + 3) % 3 !== 0) await press("vr-test");
    asked[key + ":" + L] = out;
    return out;
  };
  const rowCheck = async (id, keys, want, line) => {
    const got = {};
    for (const key of keys) for (const L of ["en", "pl"]) got[key + ":" + L] = await said(key, L);
    check(J(got) === J(want), id + " " + line + ": " + J(got) + (J(got) === J(want) ? "" : " wanted " + J(want)));
  };
  await rowCheck("cwd11", ["dp"], { "dp:en": ["a", "a", "b"], "dp:pl": ["a", "a", "b"] },
    "a two-part {DAYPART} gives the evening its second part and every other hour the first, for the three test customers (09:05, 17:20, 21:40)");
  await rowCheck("cwd12", ["z"], { "z:en": ["Re emailing us.", "Re changing a booking.", "Re ."], "z:pl": ["Dot. z mailem.", "Dot. ze zmianą rezerwacji.", "Dot. z ."] },
    "{Z} is Polish agreement with the customer's intent (z, ze, a plain z with none) and nothing in English");
  await rowCheck("cwd13", ["addrA", "addrB", "addrC"], {
    "addrA:en": ["Anna Kowalska", "Tomasz Nowak", "Kim Lee"], "addrA:pl": ["Anna Kowalska", "Tomasz Nowak", "Kim Lee"],
    "addrB:en": ["Anna", "Tomasz", "Kim"], "addrB:pl": ["Anno", "Tomaszu", "Kimie"],
    "addrC:en": ["Anna", "Tomasz", "Kim"], "addrC:pl": ["Anna", "Tomasz", "Kim"] },
    "the card's own address settings shape {PAX}: none writes the full name, first name and vocative the first name and its vocative, the manual override its two boxes");
  await rowCheck("cwd14", ["role"], { "role:en": ["chatted", "chatted", "chatted"], "role:pl": ["odpowie, bo", "odpowie, bo", "odpowie, bo"] },
    "an empty {ROLE} takes its space with it, the one before the punctuation where a comma follows");
  await rowCheck("cwd15", ["lock"], { "lock:en": ["Dzień dobry", "Dzień dobry", "Dobry wieczór"], "lock:pl": ["Dzień dobry", "Dzień dobry", "Dobry wieczór"] },
    "a card pinned to Polish is shown in Polish on the English tab");
  await rowCheck("cwd16", ["var"], { "var:en": ["today", "today", "tomorrow"], "var:pl": ["dziś", "dziś", "jutro"] },
    "the catalog's own variable is written by its rules for the customer's hour");
  const rowsAll = Object.keys(asked).flatMap((key) => { const [name, L] = key.split(":"); return asked[key].map((got, k) => ({ key, k, got, want: oracle(ROW[name], k, L, name === "var" ? VARS_LIT : null) })); });
  const off = rowsAll.filter((x) => x.got !== x.want);
  check(rowsAll.length === 3 * Object.keys(asked).length && off.length === 0,
    "cwdo every one of the " + rowsAll.length + " bubbles above is what the pinned fill() writes for the same card and customer"
    + (off.length ? ": " + J(off.slice(0, 3)) : ""));
  /* the Reply field's chips say what each token writes, by the same fill() */
  const chipsAt = (body, L) => {
    const html = P.chipsFor(body, L, P.cardById(ROW.dp.id));
    return [...html.matchAll(/<span class="chip">([^<]*)<\/span>(?:<span class="vr-val">([^<]*)<\/span>)?/g)].map((m) => m[1] + "=" + (m[2] || ""));
  };
  const chipWant = { pl: ["{DAYPART:a|b}=a|{Z}=z", "{DAYPART:a|b}=a|{Z}=ze", "{DAYPART:a|b}=b|{Z}=z"], en: ["{DAYPART:a|b}=a|{Z}=", "{DAYPART:a|b}=a|{Z}=", "{DAYPART:a|b}=b|{Z}="] };
  const chipGot = { pl: [], en: [] };
  for (let k = 0; k < 3; k++) {
    while (((P.S.vrTest || 0) % 3 + 3) % 3 !== k) await press("vr-test");
    for (const L of ["pl", "en"]) chipGot[L].push(chipsAt("{DAYPART:a|b} {Z}", L).join("|"));
  }
  while (((P.S.vrTest || 0) % 3 + 3) % 3 !== 0) await press("vr-test");
  check(J(chipGot) === J(chipWant), "cwdc the Reply field's chips write each token by the same fill(): the part of the day, and {Z} as z, ze or nothing: " + J(chipGot));

  /* ---- plants -------------------------------------------------------------------------------------------------------------------- */
  copyPlants({
    root: ROOT, self: SELF, label: "card-window-desk", onlyVar: "CARD_WINDOW_DESK_ONLY", check, skip,
    plants: [
      { mark: "cwd-order", leg: "cwd1", rel: "ui/app.js", line: "    const order = [\"category\", \"intents\", \"next\", \"keywords\", \"shape\", \"desk\"];" },
      { mark: "cwd-sub", leg: "cwd2", rel: "ui/app.js", line: "    return String(body || \"\");" },
      { mark: "cwd-turn", leg: "cwd3", rel: "ui/app.js", line: "    const t = VR_TEST[0], req = vrIntentOf(t), codes = langs(), tags = draft.tags || [];" },
      { mark: "cwd-lang", leg: "cwd4", rel: "ui/app.js", line: "    const ls = langs();" },
      { mark: "cwd-each", leg: "cwd5", rel: "ui/app.js", line: "    const ids = boxesOf(c).slice(0, 1);" },
      { mark: "cwd-card", leg: "cwd6", rel: "ui/app.js", line: "    return all;" },
      { mark: "cwd-none", leg: "cwd7", rel: "ui/app.js", line: "    if (key === \"checks\") { const n = cardChecks(c).length; return esc(C(n, \"{N} finding\", \"{N} findings\")); }" },
      { mark: "cwd-jump", leg: "cwd8", rel: "ui/app.js", line: "    void 0;" },
      { mark: "cwd-once", leg: "cwdr", rel: "ui/app.js", line: "    return vrInlineHtml(body) + vrForHtml(t)" },
      { mark: "cwd-reply-box", leg: "cwdj", rel: "ui/app.js", line: "        const at = 1;" },
      { mark: "cwd-own-card", leg: "cwdv", rel: "ui/app.js", line: "    const ks = [];" },
      { mark: "cwd-clock", leg: "cwd11", rel: "ui/app.js", line: "      clock: { minutes: 12 * 60, weekday: String(t.day), date: two(now.getMonth() + 1) + \"-\" + two(now.getDate()) }," },
      { mark: "cwd-intents", leg: "cwd12", rel: "ui/app.js", line: "      intents: []," },
      { mark: "cwd-model", leg: "cwd13", rel: "ui/app.js", line: "    return set ? set.X.fill(String(body || \"\"), {}, false, l, set.ctx) : String(body || \"\");" },
      { mark: "cwd-chip", leg: "cwdc", rel: "ui/app.js", line: "      const val = null;" },
      { mark: "cwd-role", leg: "cwd14", rel: "ui/app.js", line: "      greet: X.greetTableOf(draft.greet || null), pax: t.name, role: \"Ops\"," },
      { mark: "cwd-lock", leg: "cwd15", rel: "ui/app.js", line: "      const Lp = l;" },
      { mark: "cwd-vars", leg: "cwd16", rel: "ui/app.js", line: "      langs: codes, lang: codes[0] || \"en\", vars: null," },
      { mark: "cwd-live", leg: "cwd9", rel: "ui/app.js", line: "    void 0;" },
      { mark: "cwd-live-desk", leg: "cwd9", rel: "ui/app.js", line: "    void 0;" },
    ],
  });

  check(asserted + skipped + 1 === EXPECTED,
    "cwdz every leg ran: " + (asserted + skipped + 1) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
  process.stdout.write("card-window-desk: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)"
    + (PLANTS_OFF ? " (ETIUDA_PLANTS=off)" : "") + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  dropEngineText(ET);
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "card-window-desk");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stdout.write("  FAIL tests/card-window-desk.mjs threw: " + (e && e.stack || e) + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + (failed + 1) + " expected=" + EXPECTED + "\n");
  process.exit(1);
});
