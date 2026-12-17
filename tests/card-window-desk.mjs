/* THE CARD'S WINDOW PREVIEWS THE REPLY AS THE DESK WRITES IT, IN A BUBBLE THAT TAKES NO HEIGHT.
 *
 * gate-kind: node
 *
 *     node tests/card-window-desk.mjs [--keep]
 *
 * The rulings on the card window: no section of its own for the preview; an opener under each reply, reading Preview, opens
 * Studio's violet bubble over what is there. Over the same stand-in as tests/card-window.mjs (tests/page-stand-in.mjs, its bridge
 * answered by the real module over scratch catalogs), the pinned engine's variables module loaded as the page loads it, the bubble
 * says the reply as a desk writes it for the test customer (a name, a gender, a day, a time; Another customer turns it): the greeting,
 * the address form, the name and the words an inline form picks by gender stand in. The customer is named in the bubble's head alone,
 * never on the opener. Its look and its placing are tests/card-window-float.mjs's and the window legs'.
 *
 *   cwd1   no On the desk and no Checks section: under the Reply, in Content, an opener reading Preview in the window's language,
 *          naming no customer, its bubble shut
 *   cwd2   opened, the bubble carries the test customer's substitution, its head naming her, and its own switch turns it Polish
 *          (Anna, then Anno), the inline form's words for a woman
 *   cwd3   Another customer turns the open bubble: Tomasz, the words for a man, the Polish vocative Tomaszu
 *   cwd4   one language, one bubble and no switch; two, the bubble in the window's language; three, the third language's tab has its
 *          own opener and bubble, substituted too
 *   cwd5   a card of alternatives has an opener under every reply, and the bubble lists every reply, labelled; steps likewise, in order
 *   cwd6   another reply's opener moves the one bubble to it; a second press of the same opener puts it away
 *   cwd7   the preview opened puts the margin's note away, and the walk's F8 puts the preview away: one bubble at a time
 *   cwd9   typing in the reply brings the open bubble up to the words in place
 *   cwdj   a body finding on a card of alternatives lands on a reply box (data-rp) from the Checks list
 *   cwdv   Another customer turns the window's own card, whatever S.sel says
 *   cwd11 to cwd17, cwdo, cwdc   the words are the pinned engine's fill() for the same card and customer, the chips' too
 *   cwdz   every leg ran
 *
 * WHAT IT CANNOT SEE, said rather than implied: how the bubble and the folds look, and the in-place paint on a live page (the stand-in
 * answers any selector with one element, so what is held is the markup written to it). Those are tests/card-window-float.mjs's and
 * the owner's eye.
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs), one plant per deciding line, each named with the leg
 * it reddens at the foot of this file. ETIUDA_PLANTS=off skips them and counts each. CARD_WINDOW_DESK_APP=<a copy of ui/app.js> reads
 * that copy instead, which is how the legs were shown red on the tree before the preview.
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
const EXPECTED = 39;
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
    await S.saveCard(dir, p.c1, { body });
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
  /* The first scenario carries an English nominative alone, so the Polish one borrows the Polish instrumental, never the English name. */
  const REQS = [{ en: "emailing us", pl: "mailem", topic: { en: "email" } }, { en: "changing a booking", pl: "zmianą rezerwacji" }];
  for (const r of REQS) r.id = (await S.addTag(Two.dir, "request", { en: r.en, pl: r.pl }, r.topic || null)).tag.id;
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
  await rowCard("z", "Agreement", "Re {SCENARIO_INSTRUMENTAL}.", "Dot. z {SCENARIO_INSTRUMENTAL}.");
  await rowCard("nom", "Nominative", "About {SCENARIO_NOMINATIVE}.", "Temat: {SCENARIO_NOMINATIVE}.");
  await rowCard("addrA", "Address A", "{NAME}", "{NAME}");
  await rowCard("addrB", "Address B", "{NAME_VOCATIVE}", "{NAME_VOCATIVE}");
  await rowCard("addrC", "Address C", "{NAME_NOMINATIVE}", "{NAME_NOMINATIVE}");
  await rowCard("role", "Role", "{ROLE} chatted", "odpowie {ROLE}, bo");
  await rowCard("lock", "Locked", "{GREET}", "{GREET}", { lockLang: "pl" });
  await rowCard("var", "Variable", "{REPLYBY}", "{REPLYBY}");
  Two.alts = (await S.addCard(Two.dir, Two.shelf, "Greeting", "x")).card.id;
  await S.saveCard(Two.dir, Two.alts, { replies: { shape: "alts", blocks: [
    { label: { en: "Short", pl: "Krótko" }, text: { en: "{GREET}, {PAX}.", pl: "{GREET}, {PAX}." } },
    { label: { en: "Warm", pl: "Ciepło" }, text: { en: "{GREET}, {PAX}, thank you.", pl: "{GREET}, {PAX}, dziękujemy." } }] } });
  Two.steps = (await S.addCard(Two.dir, Two.shelf, "Hand over", "x")).card.id;
  await S.saveCard(Two.dir, Two.steps, { replies: { shape: "steps", blocks: [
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
  /* The preview's bubble as the window draws it: its replies' words, their captions, and its head naming the customer. */
  const bubbles = (html) => (html.match(/<div class="pv-say"[^>]*>[\s\S]*?<\/div>/g) || []).map((b) => plain(b));
  const captions = (html) => (html.match(/<span class="pv-k">([\s\S]*?)<\/span>/g) || []).map((b) => plain(b));
  const who = (html) => plain((/<span class="pv-who">([\s\S]*?)<\/span>/.exec(html) || [])[1] || "");
  const draw = () => { const d = get("edDraw"); if (d) d(keyNow(), true); return card(); };
  /* The opener under box (l, i) pressed in the window in hand, any bubble open before it put away first; the window drawn again. */
  const preview = async (l, i) => {
    if (win()) win().pv = null;
    await press("pv-open", i == null ? { "data-l": l } : { "data-l": l, "data-pv-at": i });
    return draw();
  };
  const openerOf = (html) => (/<button[^>]*data-act="pv-open"[^>]*>[\s\S]*?<\/button>/.exec(html) || [""])[0];

  /* ---- cwd1: no section of its own -------------------------------------------------------------------------------------- */
  await land(Two);
  await press("pick", { "data-id": Two.c1 });
  const html1 = draw(), op1 = openerOf(html1), at1 = html1.indexOf('data-act="pv-open"');
  check(!!win() && !/data-fold="desk"|data-fold="checks"|id="cardChecks"|class="vr-for"/.test(html1) && /data-fold="content"/.test(html1)
        && at1 > html1.indexOf('data-f="body"') && at1 < html1.indexOf('data-f="note"') && /data-l="en"/.test(op1) && plain(op1) === "Preview"
        && /aria-expanded="false"/.test(op1) && !/pv-bub/.test(html1),
    "cwd1 the window has no On the desk and no Checks section: under the Reply, in Content, an opener reading Preview in the window's language, naming no customer, its bubble shut: "
    + J({ opener: plain(op1), lang: (/data-l="([^"]*)"/.exec(op1) || [])[1], desk: /data-fold="desk"/.test(html1), checks: /data-fold="checks"/.test(html1) }));

  /* ---- cwd2: the bubble, as written for the first customer ------------------------------------------------------------------ */
  const h2 = await preview("en"), en2 = bubbles(h2);
  await press("pv-lang", { "data-v": "pl" });
  const pl2 = bubbles(draw());
  check(J(en2) === J([SAY.anna.en]) && J(pl2) === J([SAY.anna.pl]) && who(h2) === "As Anna Kowalska sees it" && /aria-expanded="true"/.test(openerOf(h2)),
    "cwd2 opened, the bubble carries the greeting, the address form and the inline form's words for the test customer, its head naming her,"
    + " and its own switch turns it Polish: " + J({ en: en2, pl: pl2, who: who(h2) }));

  /* ---- cwd3: Another customer ------------------------------------------------------------------------------------------------ */
  await preview("en");
  await press("vr-test");
  const h3 = card(), en3 = bubbles(h3);
  await press("pv-lang", { "data-v": "pl" });
  const pl3 = bubbles(draw());
  check(J(en3) === J([SAY.tomasz.en]) && J(pl3) === J([SAY.tomasz.pl]) && who(h3) === "As Tomasz Nowak sees it",
    "cwd3 Another customer turns the open bubble: the words for a man and the Polish vocative: " + J({ en: en3, pl: pl3, who: who(h3) }));
  await press("vr-test"); await press("vr-test");   /* round to the first customer again: three turns make the circuit */

  /* ---- cwd4: one, two and three languages ---------------------------------------------------------------------------------- */
  await land(One);
  await press("pick", { "data-id": One.c1 });
  const one4h = await preview("en"), one4 = bubbles(one4h);
  await land(Two);
  await press("pick", { "data-id": Two.c1 });
  const two4 = bubbles(await preview("en"));
  await land(Three);
  await press("pick", { "data-id": Three.c1 });
  await press("ce-tab", { "data-v": "zq" });
  const zq4 = (/data-l="([^"]*)"/.exec(openerOf(draw())) || [])[1];
  const three4 = bubbles(await preview(zq4 || "en"));
  check(J(one4) === J([SAY.anna.en]) && !/data-act="pv-lang"/.test(one4h) && J(two4) === J([SAY.anna.en]) && zq4 === "zq" && J(three4) === J([SAY.anna.zq]),
    "cwd4 one language, one bubble and no language switch in it; two, the bubble in the window's language; three, the third language's tab"
    + " has its own opener and bubble, each substituted: " + J({ one: one4, two: two4, zqOpener: zq4, three: three4 }));

  /* ---- cwd5: alternatives and steps ---------------------------------------------------------------------------------------- */
  await land(Two);
  await press("pick", { "data-id": Two.alts });
  const altOpeners = (draw().match(/data-act="pv-open"/g) || []).length;
  const a5 = await preview("en", 1);
  const alts5 = { b: bubbles(a5), k: captions(a5), openers: altOpeners };
  await press("pick", { "data-id": Two.steps });
  const stepOpeners = (draw().match(/data-act="pv-open"/g) || []).length;
  const s5 = await preview("en", 0);
  const steps5 = { b: bubbles(s5), k: captions(s5), openers: stepOpeners };
  check(alts5.openers === 2 && J(alts5.b) === J(["Good afternoon, Anna.", "Good afternoon, Anna, thank you."]) && alts5.k.length === 2 && /Short/.test(alts5.k[0])
        && /Warm/.test(alts5.k[1]) && steps5.openers === 3 && J(steps5.b) === J(["First, Anna.", "Then Good afternoon.", "Last."]) && steps5.k.length === 3,
    "cwd5 on a card of alternatives every reply's row has an opener and the bubble lists every reply with its label; steps likewise, in order: "
    + J({ alts: alts5, steps: steps5 }));

  /* ---- cwd6: one bubble, moved and put away ----------------------------------------------------------------------------------- */
  await press("pick", { "data-id": Two.alts });
  await preview("en", 0);
  await press("pv-open", { "data-l": "en", "data-pv-at": 1 });
  const moved6 = win() && win().pv ? win().pv.i : null;
  await press("pv-open", { "data-l": "en", "data-pv-at": 1 });
  const gone6 = !!win() && !win().pv, h6 = draw();
  check(moved6 === 1 && gone6 && !/pv-bub/.test(h6) && !/data-act="pv-open"[^>]*aria-expanded="true"/.test(h6),
    "cwd6 another reply's opener moves the one bubble to it, and a second press of the same opener puts it away: " + J({ moved: moved6, gone: gone6 }));

  /* ---- cwd7: one bubble at a time ---------------------------------------------------------------------------------------------- */
  await land(Two);
  await press("pick", { "data-id": Two.c1 });
  const ml7 = get("mlOf")(win());
  ml7.at = { k: "a note", lang: "en" };
  await preview("en");
  const noted7 = get("mlOf")(win()).at;
  get("mgNext")();
  const shut7 = !!win() && !win().pv;
  check(noted7 === null && shut7,
    "cwd7 the preview opened puts the margin's note away, one bubble at a time, and the walk's F8 puts the preview away: " + J({ note: noted7, shut: shut7 }));

  /* ---- cwd9: in place ------------------------------------------------------------------------------------------------------------ */
  await land(Two);
  await press("pick", { "data-id": Two.nums });
  await press("ce-tab", { "data-v": "en" });
  await preview("en");
  /* the element the window hands back for its bubble, which the paint in place writes over */
  const root9 = node("#edw-" + keyNow()), q9 = root9.querySelector;
  let bub9 = null;
  root9.querySelector = (sel) => { const e = q9.call(root9, sel); if (sel === "#pvBub") bub9 = e; return e; };
  typeIn('[data-f="body"][data-l="en"]', { "data-f": "body", "data-l": "en" }, "{NAME}, open from 8 to 17.");
  root9.querySelector = q9;
  const pvNow = plain(bub9 ? bub9.outerHTML : "");
  check(/Anna Kowalska, open from 8 to 17\./.test(pvNow),
    "cwd9 typing in the reply brings the open bubble up to the words in place: " + J(pvNow.slice(0, 120)));
  win().pv = null;

  /* ---- cwdj: a body finding on a card of alternatives lands on a reply box --------------------------------------------------- */
  await land(Two);
  await press("pick", { "data-id": Two.altn });
  const rowAlt = (P.S.open.lint.rows || []).find((r) => r.card === Two.altn && r.go);
  focusedSel.length = 0;
  await press("jump", { "data-id": Two.altn, "data-sec": "cards", "data-fld": rowAlt ? rowAlt.go.field : "body", "data-l": "pl" });
  const fromList = focusedSel[focusedSel.length - 1];
  check(!!rowAlt && rowAlt.go.field === "body" && fromList === "#edw-" + keyNow() + ' textarea[data-rp="0"][data-l="pl"]',
    "cwdj a body finding on a card of alternatives lands on its first reply box in the finding's language, from the Checks list: "
    + J({ field: rowAlt && rowAlt.go.field, fromList }));

  /* ---- cwdv: Another customer turns the window's own card, whatever S.sel says ----------------------------------------------- */
  await land(Two);
  await press("pick", { "data-id": Two.c1 });
  await press("ce-tab", { "data-v": "en" });
  const kV = keyNow(), cardV = () => node("#edw-" + kV).innerHTML;   /* the window of Two.c1, read by its key, not by S.sel */
  await preview("en");
  const turnedFrom = bubbles(cardV()).join("|");
  P.S.sel = Two.clean;   /* the Paths map and a Jump leave S.sel on another card; the window keeps its own */
  await press("vr-test");
  const turnedTo = bubbles(cardV()).join("|");
  P.S.sel = Two.c1;
  check(win() && win().id === Two.c1 && turnedFrom === SAY.anna.en && turnedTo !== turnedFrom && /Tomasz/.test(turnedTo),
    "cwdv Another customer turns the window's own card, though S.sel names another: " + J({ from: turnedFrom, to: turnedTo, sel: P.S.sel }));
  await press("vr-test"); await press("vr-test"); await press("vr-test");

  /* ---- cwd11 to cwd17, cwdo: the words are the pinned engine's fill(), for the same card and customer ---------------------------------- */
  const CUST = [{ name: "Anna Kowalska", g: "f", minutes: 17 * 60 + 20, weekday: "2", intent: 0 }, { name: "Tomasz Nowak", g: "m", minutes: 9 * 60 + 5, weekday: "6", intent: 1 },
    { name: "Kim Lee", g: "n", minutes: 21 * 60 + 40, weekday: "4", intent: -1 }];
  const two = (n) => (n < 10 ? "0" : "") + n, today = new Date();
  /* What the pinned fill() writes for a card and a customer, the card and the context written out here by hand and never read from the page. */
  const oracle = (row, k, L, vars) => {
    const cu = CUST[k], rq = cu.intent >= 0 ? REQS[cu.intent] : null;
    const ctx = { clock: { minutes: cu.minutes, weekday: cu.weekday, date: two(today.getMonth() + 1) + "-" + two(today.getDate()) }, langs: ["en", "pl"], lang: "en",
      vars: vars || null, greet: ET.G.greetTableOf(null), pax: cu.name, role: "", agent: "Ola", gender: cu.g,
      intents: rq ? [{ id: rq.id, clause: { en: rq.en, pl: rq.pl }, topic: { en: (rq.topic || {}).en || "", pl: (rq.topic || {}).pl || "" }, cmt: { en: "", pl: "" } }] : [], intentText: "" };
    const flags = {};
    if (row.flags.lockLang) flags.lockLang = row.flags.lockLang;
    const m = Object.assign({ en: row.en, pl: row.pl }, flags), Lp = ET.M.cardLang(m, ["en", "pl"], L);
    return ET.I.fill(row[Lp], m, false, Lp, ctx);
  };
  await land(Two);
  const asked = {}, said = async (key, L) => {
    const row = ROW[key], out = [];
    await press("pick", { "data-id": row.id });
    await press("ce-tab", { "data-v": L });
    await preview(L);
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
    "a z written before {SCENARIO_INSTRUMENTAL} agrees with the customer's scenario in Polish (z, ze, the z as written with none)");
  await rowCheck("cwd17", ["nom"], { "nom:en": ["About email.", "About changing a booking.", "About ."], "nom:pl": ["Temat: mailem.", "Temat: zmianą rezerwacji.", "Temat: ."] },
    "{SCENARIO_NOMINATIVE} is the scenario's nominative, else its instrumental in the same language, never another language's nominative before it");
  await rowCheck("cwd13", ["addrA", "addrB", "addrC"], {
    "addrA:en": ["Anna Kowalska", "Tomasz Nowak", "Kim Lee"], "addrA:pl": ["Anna Kowalska", "Tomasz Nowak", "Kim Lee"],
    "addrB:en": ["Anna", "Tomasz", "Kim"], "addrB:pl": ["Anno", "Tomaszu", "Kimie"],
    "addrC:en": ["Anna", "Tomasz", "Kim"], "addrC:pl": ["Anna", "Tomasz", "Kim"] },
    "the three names: {NAME} the full name, {NAME_VOCATIVE} the address whatever the card's own retired fields say, {NAME_NOMINATIVE} the first name undeclined");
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
  const chipWant = { pl: ["{DAYPART:a|b}=a|{SCENARIO_NOMINATIVE}=mailem", "{DAYPART:a|b}=a|{SCENARIO_NOMINATIVE}=zmianą rezerwacji", "{DAYPART:a|b}=b|{SCENARIO_NOMINATIVE}="],
    en: ["{DAYPART:a|b}=a|{SCENARIO_NOMINATIVE}=email", "{DAYPART:a|b}=a|{SCENARIO_NOMINATIVE}=changing a booking", "{DAYPART:a|b}=b|{SCENARIO_NOMINATIVE}="] };
  const chipGot = { pl: [], en: [] };
  for (let k = 0; k < 3; k++) {
    while (((P.S.vrTest || 0) % 3 + 3) % 3 !== k) await press("vr-test");
    for (const L of ["pl", "en"]) chipGot[L].push(chipsAt("{DAYPART:a|b} {SCENARIO_NOMINATIVE}", L).join("|"));
  }
  while (((P.S.vrTest || 0) % 3 + 3) % 3 !== 0) await press("vr-test");
  check(J(chipGot) === J(chipWant), "cwdc the Reply field's chips write each token by the same fill(): the part of the day, and the scenario's nominative as the desk borrows it: " + J(chipGot));

  /* ---- plants -------------------------------------------------------------------------------------------------------------------- */
  copyPlants({
    root: ROOT, self: SELF, label: "card-window-desk", onlyVar: "CARD_WINDOW_DESK_ONLY", check, skip,
    plants: [
      { mark: "cwd-sub", leg: "cwd2", rel: "ui/app.js", line: "    return String(body || \"\");" },
      { mark: "pv-lang-of", leg: "cwd2", rel: "ui/app.js", line: "    const t = vrTest(), req = vrIntentOf(t), ls = langs(), L = pv.bl;" },
      { mark: "cwd-turn", leg: "cwd3", rel: "ui/app.js", line: "    const t = VR_TEST[0], req = vrIntentOf(t), codes = langs(), tags = draft.tags || [];" },
      { mark: "pv-at-lang", leg: "cwd4", rel: "ui/app.js", line: "    return '<button type=\"button\" class=\"btn sm pv-open\" data-act=\"pv-open\" data-l=\"' + esc(langs()[0]) + '\"' + (i == null ? \"\" : ' data-pv-at=\"' + i + '\"')" },
      { mark: "cwd-each", leg: "cwd5", rel: "ui/app.js", line: "    const ids = boxesOf(c).slice(0, 1);" },
      { mark: "pv-second", leg: "cwd6", rel: "ui/app.js", line: "      if (w.pv && boxKey(w.pv.bl, w.pv.i) === boxKey(l, i)) { pvSet(k, w.pv); return; }" },
      { mark: "pv-one", leg: "cwd7", rel: "ui/app.js", line: "    void 0;" },
      { mark: "pv-f8", leg: "cwd7", rel: "ui/app.js", line: "    void 0;" },
      { mark: "cwd-live-desk", leg: "cwd9", rel: "ui/app.js", line: "    void 0;" },
      { mark: "cwd-reply-box", leg: "cwdj", rel: "ui/app.js", line: "        const at = 1;" },
      { mark: "cwd-own-card", leg: "cwdv", rel: "ui/app.js", line: "    const ks = [];" },
      { mark: "cwd-clock", leg: "cwd11", rel: "ui/app.js", line: "      clock: { minutes: 12 * 60, weekday: String(t.day), date: two(now.getMonth() + 1) + \"-\" + two(now.getDate()) }," },
      { mark: "cwd-intents", leg: "cwd12", rel: "ui/app.js", line: "      intents: []," },
      { mark: "cwd-model", leg: "cwd13", rel: "ui/app.js", line: "    return set ? set.X.fill(String(body || \"\"), {}, false, l, set.ctx) : String(body || \"\");" },
      { mark: "cwd-chip", leg: "cwdc", rel: "ui/app.js", line: "      const val = null;" },
      { mark: "cwd-role", leg: "cwd14", rel: "ui/app.js", line: "      greet: X.greetTableOf(draft.greet || null), pax: t.name, role: \"Ops\"," },
      { mark: "cwd-lock", leg: "cwd15", rel: "ui/app.js", line: "    const Lp = L;" },
      { mark: "cwd-vars", leg: "cwd16", rel: "ui/app.js", line: "      langs: codes, lang: codes[0] || \"en\", commentLang: commentLangOf(draft, codes), vars: null," },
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
