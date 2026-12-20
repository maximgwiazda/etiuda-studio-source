/* EVERY FINDING IS MARKED WHERE ITS FIX IS: the card window has no Checks section.
 *
 * gate-kind: node
 *
 *     node tests/card-window-marks.mjs [--keep]
 *
 * The ruling: the card window takes the desk editor's arrangement, so it has no Checks section, and every finding Studio holds
 * about a card is still seen in that card's window, at the place where it is fixed. Over the stand-in of tests/card-window.mjs
 * (tests/page-stand-in.mjs, its bridge answered by the real module over a scratch catalog), the findings the real lint writes for the
 * fixtures and, for the kinds a small catalog cannot raise, rows written here in the shape their producers write (src/studio.mjs
 * whereTo and lint, src/numbers.mjs). One leg per kind, the Content fold open and shut:
 *
 *   mk1   a body finding with words (an unknown variable): the margin's wave under those words, not under the Reply label, the box
 *         described by the finding, the other language's tab waved and described where it holds one too; Content shut, its head
 *         counts them
 *   mk2   a body finding with no words in the box (numbers that differ between the languages): the wave under the Reply label, the
 *         box as a whole, its tooltip the finding's pill and sentence, and under the other language's tab; Content shut, its head
 *         counts it
 *   mk3   a number another card no longer uses (Still uses): the wave under that number; its bubble says the finding and offers
 *         Dismiss before the box is touched, as the margin's does, and in hand; Content shut, its head counts it
 *   mk4   a Title finding in the other language: that tab waved and this Title not; on that tab, the Title label waved and the Reply's
 *         not; Content shut, its head counts it
 *   mk5   an empty reply of a card of alternatives: that reply's box described by the finding, the first not; the Reply label waved
 *   mk6   a Category finding stands on the Category head in place of its summary, shut and open
 *   mk7   an Intents finding stands on the Intents head in place of its summary, shut and open
 *   mk8   a card with nothing after it carries no terminus: the Next cards head says its summary, shut and open, and the fold no line
 *   mk9   a finding that names no field stands on the window's head beside the card's name, and Content shut does not count it
 *   mk10  a likely commitment keeps the margin's wave and its bubble with Mark as a commitment; on the other language's tab, its own
 *         language's tab is waved; Content shut counts it
 *   mk11  a card with no finding carries no mark anywhere, while other cards hold findings
 *   mk12  a finding's Jump lands on the marks: a Category finding opens that fold and focuses the category, a body finding opens
 *         a shut Content on the finding's language and focuses that box
 *   mk13  on a card of alternatives, Review's Mend lands on the reply its finding names: an unknown variable in the third
 *         reply on the third, and an empty second reply, Content shut, opens Content on the second
 *   mk14  one findings bubble a window, shown untouched: on the first box holding findings, and on the box in hand where it holds them
 *   mk15  a language with a model's draft waiting keeps the Title label's wave
 *   mk16  a language tab turned with the preview open puts the preview away
 *   mk17  a box's findings have a severity pill beside its label, in the worst one's colour, every finding in its tooltip, and it stays
 *         while a quiet line speaks and no findings bubble stands; a clean card has none
 *   mk18  with the reply in hand, a quiet line on it keeps its slot over the box's findings bubble
 *   mk19  the pill says its count and the worst severity to a screen reader, and its tooltip and the bubble say each finding without
 *         the lint's lead naming the card
 *   mk20  the bubble the Reply's pill opens lists every finding of the replies, as a dialog named by the pill's heading
 *   mk21  a screen reader hears every finding from the pill: it is described by a line that holds each of them
 *   mk22  Dismiss in the opened bubble dismisses the number still used, and the window's marks follow in place
 *   mkz   every leg ran
 *
 * WHAT IT CANNOT SEE: how the marks look, and a paint in place on a live page (the stand-in answers any selector with one element):
 * tests/card-window-float.mjs holds a box taken in hand and a save that mends a finding on a real page; the look is the window legs'.
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs), one plant per deciding line, each named with the leg
 * it reddens at the foot of this file. ETIUDA_PLANTS=off skips them and counts each. CARD_WINDOW_MARKS_APP=<a copy of ui/app.js> reads
 * that copy instead, which is how each leg was shown red on the tree before the marks.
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
const SCRATCH = path.join(ROOT, "scratch", "card-window-marks");
const EXPECTED = 47;
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const source = process.env.CARD_WINDOW_MARKS_APP ? fs.readFileSync(path.resolve(process.env.CARD_WINDOW_MARKS_APP), "utf8") : undefined;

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

async function main(argv) {
  clearScratch(SCRATCH);
  const S = await import("../src/studio.mjs");
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const made = await S.newProject(root, "Harbour", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const dir = made.dir, A = { dir, file: path.join(dir, DRAFT_FILE) };
  A.shelf = (await S.addTag(dir, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
  const card = async (title, en, pl, more) => {
    const id = (await S.addCard(dir, A.shelf, title, en)).card.id;
    await S.saveCard(dir, id, Object.assign({ title: { pl: title + " pl" }, body: { pl } }, more || {}));
    return id;
  };
  A.tok = await card("Greeting", "Hello {OLDX}, welcome aboard.", "Witaj {OLDX}, zapraszamy.");
  A.hrs = await card("Hours", "Open at 8.", "Otwarte o 9.");
  A.fee = await card("Fees", "The fee is 17 a night.", "Opłata to 17 za noc.");
  A.ttl = await card("Plain", "Plain words here.", "Zwykłe słowa.");
  A.cat = await card("Shelved", "Berths by the quay.", "Miejsca przy nabrzeżu.");
  A.int = await card("Linked", "Ask at the office.", "Zapytaj w biurze.");
  A.end = await card("Last word", "That is all.", "To wszystko.");
  A.lead = await card("Lead in", "First this.", "Najpierw to.", { next: [A.end] });
  A.hd = await card("Headed", "A quiet card.", "Cicha karta.");
  A.cm = await card("Refunds", "We refund the fee within a week.", "Zwracamy opłatę w tydzień.");
  A.clean = await card("Clean", "Nothing to say.", "Nic do dodania.");
  A.three = (await S.addCard(dir, A.shelf, "Three ways", "x")).card.id;
  await S.saveCard(dir, A.three, { title: { pl: "Trzy drogi" }, replies: { shape: "alts", blocks: [
    { label: {}, text: { en: "One way.", pl: "Jedna droga." } }, { label: {}, text: { en: "Two ways {OLDQ}.", pl: "Dwie drogi {OLDQ}." } },
    { label: {}, text: { en: "Third way {OLDZ}.", pl: "Trzecia droga {OLDZ}." } }] } });
  A.alt = (await S.addCard(dir, A.shelf, "Choices", "x")).card.id;
  await S.saveCard(dir, A.alt, { title: { pl: "Wybór" }, replies: { shape: "alts", blocks: [
    { label: {}, text: { en: "One way.", pl: "Jedna droga." } }, { label: {}, text: { en: "", pl: "Druga droga." } }] } });

  /* The rows a small catalog cannot raise, each in the shape its producer writes. */
  const go = (id, field, lang) => ({ section: "cards", id, field, lang });
  const EXTRA = [
    { severity: "suggestion", kind: "changed-number", number: "17", numberKey: "17", from: A.hrs, fromTitle: "Hours", langs: ["en"],
      what: "Still uses 17", where: "Fees", card: A.fee, go: go(A.fee, "body", "en"), why: "Removed from Hours" },
    { severity: "error", what: "no title in pl", where: "Plain", card: A.ttl, go: go(A.ttl, "title", "pl"), why: "card 4: no title in pl" },
    { severity: "error", what: "unknown category c-gone", where: "Shelved", card: A.cat, go: go(A.cat, "shelf", ""), why: "card 5: unknown category c-gone" },
    { severity: "warning", what: "intent link to an intent that is gone", where: "Linked", card: A.int, go: go(A.int, "requests", ""), why: "card 6: intent link" },
    { severity: "warning", what: "the card reads oddly as a whole", where: "Headed", card: A.hd, go: go(A.hd, "", ""), why: "card 9: as a whole" },
    { severity: "suggestion", kind: "commitment", what: "“We refund the fee” reads like a commitment", where: "Refunds", card: A.cm,
      go: go(A.cm, "commits", "en"), lang: "en", rule: "later", why: "recognised by: a promise of later" },
  ];
  const LIKELY = { [A.cm]: { lang: "en", phrase: "We refund the fee", kind: "later", rule: "later" } };

  const known = {
    addTag: (...a) => wire(S.addTag(...a)), saveTag: (...a) => wire(S.saveTag(...a)), addCard: (...a) => wire(S.addCard(...a)),
    saveCard: (...a) => wire(S.saveCard(...a)), cardHistory: (d, i) => wire(S.cardHistory(d, i)),
    /* a number dismissed: the lint as the module would give it again, that card's row gone */
    dismissChangedNumber: async (d, id, key, from) => {
      dismissed.push([id, key, from]);
      const lint = P.S.open.lint;
      return { lint: Object.assign({}, lint, { rows: lint.rows.filter((r) => !(r.card === id && r.kind === "changed-number")) }) };
    },
  };
  const dismissed = [];
  const api = new Proxy(known, { get: (o, k) => (k in o ? o[k] : typeof k === "string" ? async () => ({ error: "not in this leg" }) : undefined) });
  const h = loadPage({ uiLang: "en", api, source }), P = h.page;
  const node = (sel) => h.node(sel);
  const get = (n) => { try { return P.__get(n); } catch (e) { return undefined; } };
  /* the pinned reader of a catalog, which cuts a card of alternatives into its replies, as the page loads it */
  P.__set("CV2", await import("data:text/javascript;base64," + Buffer.from(fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "catalog-v2.js"), "utf8")).toString("base64")));
  P.S.host = { tour: { offered: true }, langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } } };
  P.S.screen = "projects"; P.S.tabs = [];
  ["intent", "category", "card"].forEach((k) => { node("#edw-" + k).offsetHeight = 500; });
  const press = async (act, attrs) => {
    if (typeof P.ACTS[act] !== "function") return;
    await P.ACTS[act]({ getAttribute: (k) => ((attrs || {})[k] == null ? null : String((attrs || {})[k])) });
    await sleep(0);
  };
  const focusedSel = [];
  const q0 = h.doc.querySelector;
  h.doc.querySelector = (sel) => {
    const e = q0.call(h.doc, sel);
    if (!e.__seen) { e.__seen = true; const f = e.focus; e.focus = (...a) => { focusedSel.push(String(sel)); return f && f.apply(e, a); }; }
    return e;
  };
  const o = await wire(S.openProject(dir));
  const lint = Object.assign({ errors: 0, warnings: 0 }, o.lint || {});
  lint.rows = (lint.rows || []).concat(EXTRA);
  P.landOn(Object.assign({}, o, { lint, awaiting: o.awaiting || [], likely: LIKELY }));
  P.S.section = "cards"; P.paint();
  const eds = () => (get("edsHere") ? get("edsHere")() : null);
  const keyNow = () => (get("ceKeyOf") && get("ceKeyOf")(P.S.sel)) || "card";
  const win = () => (eds() && eds().win ? eds().win[keyNow()] || null : null);
  /* The window drawn again from its state, its markup read whole. */
  const draw = () => { const d = get("edDraw"); if (d) d(keyNow(), true); return node("#edw-" + keyNow()).innerHTML; };
  const open = async (id, lang) => {
    await press("pick", { "data-id": id });
    if (win()) { win().lang = lang || "en"; win().folds = {}; }
    return draw();
  };
  const shut = (key) => { win().folds = Object.assign({}, win().folds, { [key]: key === "content" ? false : undefined }); return draw(); };
  const unfold = (key) => { win().folds = Object.assign({}, win().folds, { [key]: true }); return draw(); };
  const head = (html, key) => (new RegExp('data-fold-v="' + key + '">([\\s\\S]*?)</span></button>').exec(html) || [])[1] || "";
  const mirror = (html, l, rp) => {
    const at = html.indexOf(rp == null ? 'data-f="body" data-l="' + l + '"' : 'data-rp="' + rp + '" data-l="' + l + '"');
    const from = at < 0 ? -1 : html.lastIndexOf('<div class="mg-mirror"', at);
    return from < 0 ? "" : html.slice(from, at);
  };
  const box = (html, l, rp) => (new RegExp("<textarea[^>]*" + (rp == null ? 'data-f="body"' : 'data-rp="' + rp + '"') + ' data-l="' + l + '"[^>]*>').exec(html) || [])[0] || "";
  const lab = (html, k) => (new RegExp('data-ck-lab="' + k + '">([\\s\\S]*?)</span>(?!</span>)').exec(html) || [])[1] || "";
  const waved = (html, k) => /class="mg-w lit"/.test((new RegExp('data-ck-lab="' + k + '">(<span class="mg-w lit"[^>]*>)?').exec(html) || [])[0] || "");
  /* the wave's tooltip: the finding's pill and sentence */
  const tip = (html, k) => ((new RegExp('data-ck-lab="' + k + '"><span class="mg-w lit" title="([^"]*)"').exec(html) || [])[1] || "");
  const tabWaved = (html, l) => new RegExp('class="[^"]*tw-tab[^"]*ck-tab[^"]*"[^>]*data-v="' + l + '"').test(html)
    || new RegExp('data-v="' + l + '"[^>]*><span class="mg-w lit">').test(html);
  const chip = (s) => plain((/<span class="chip [a-z]+">([^<]*)<\/span>/.exec(s) || [])[1] || "");

  /* ---- mk1: words in the body ---- */
  const h1 = await open(A.tok, "en");
  const m1 = mirror(h1, "en");
  const tab1 = (/<button[^>]*data-v="pl"[^>]*>/.exec(h1) || [""])[0];
  check(/<span class="mg-w">\{OLDX\}<\/span>/.test(m1) && !waved(h1, "r") && /aria-description="Finding: /.test(box(h1, "en")) && tabWaved(h1, "pl")
        && /aria-description="Finding: [^"]*OLDX/.test(tab1),
    "mk1 a body finding with words is waved under those words, not under the Reply label, the box described, the Polish tab waved and described: "
    + J({ mirror: plain(m1), label: waved(h1, "r"), box: box(h1, "en").slice(0, 160), pl: tabWaved(h1, "pl"), tab: tab1 }));
  const h1s = shut("content");
  check(chip(head(h1s, "content")) === "2 findings" && /chip err/.test(head(h1s, "content")) && !/class="mg-mirror"/.test(h1s.replace(/<div class="ce-fold-b" hidden>[\s\S]*$/, "")),
    "mk1s Content shut, its head counts the two findings inside it, the worst one's colour: " + J(plain(head(h1s, "content"))));

  /* ---- mk2: the box as a whole ---- */
  const h2 = await open(A.hrs, "en");
  check(waved(h2, "r") && /^Warning: Numbers differ/.test(tip(h2, "r")) && !/class="mg-w"/.test(mirror(h2, "en")) && tabWaved(h2, "pl") && !waved(h2, "t"),
    "mk2 numbers that differ wave the Reply label, the box as a whole, its tooltip saying the finding's pill and sentence, and the Polish tab, the words unmarked: "
    + J({ label: lab(h2, "r"), tip: tip(h2, "r"), mirror: plain(mirror(h2, "en")), pl: tabWaved(h2, "pl") }));
  const h2s = shut("content");
  check(chip(head(h2s, "content")) === "1 finding" && /chip warn/.test(head(h2s, "content")),
    "mk2s Content shut, its head counts the one finding: " + J(plain(head(h2s, "content"))));

  /* ---- mk3: a number still used ---- */
  const h3 = await open(A.fee, "en");
  const c3 = P.cardById(A.fee), slotOut = get("mgSlot")(c3, "en", null) || "";
  win().ckAt = "en";
  const slotIn = get("mgSlot")(c3, "en", null) || "";
  win().ckAt = null;
  check(/<span class="mg-w">17<\/span>/.test(mirror(h3, "en")) && /data-ck/.test(slotIn) && /Still uses 17/.test(plain(slotIn)) && /data-act="number-dismiss"/.test(slotIn)
        && /data-ck/.test(slotOut) && /Still uses 17/.test(plain(slotOut)) && /data-act="number-dismiss"/.test(slotOut) && /chip note/.test(slotOut),
    "mk3 a number still used is waved under it; its bubble says it with its pill and offers Dismiss untouched, and in hand: "
    + J({ mirror: plain(mirror(h3, "en")), inHand: plain(slotIn).slice(0, 120), out: plain(slotOut).slice(0, 60) }));
  const h3s = shut("content");
  check(chip(head(h3s, "content")) === "1 finding", "mk3s Content shut, its head counts the number still used: " + J(plain(head(h3s, "content"))));

  /* ---- mk4: the Title ---- */
  const h4 = await open(A.ttl, "en");
  const h4pl = (() => { win().lang = "pl"; return draw(); })();
  check(tabWaved(h4, "pl") && !waved(h4, "t") && waved(h4pl, "t") && !waved(h4pl, "r"),
    "mk4 a Polish Title finding waves the Polish tab on English, and on Polish the Title label and not the Reply's: "
    + J({ enTab: tabWaved(h4, "pl"), enTitle: waved(h4, "t"), plTitle: waved(h4pl, "t"), plReply: waved(h4pl, "r") }));
  const h4s = shut("content");
  check(chip(head(h4s, "content")) === "1 finding", "mk4s Content shut, its head counts the Title finding: " + J(plain(head(h4s, "content"))));

  /* ---- mk5: an empty reply ---- */
  const h5 = await open(A.alt, "en");
  check(/aria-description="Finding: box.2.is empty/.test(box(h5, "en", 1)) && !/box.2.is empty/.test(box(h5, "en", 0)) && waved(h5, "r"),
    "mk5 an empty reply's box is described by its finding, the first reply's not, and the Reply label is waved: "
    + J({ second: box(h5, "en", 1).slice(0, 200), first: box(h5, "en", 0).slice(0, 220), label: lab(h5, "r"), labs: (h5.match(/data-ck-lab="r"/g) || []).length }));

  /* ---- mk6, mk7: Category and Intents ---- */
  const h6 = await open(A.cat, "en"), h6o = unfold("category");
  check(/unknown category/.test(plain(head(h6, "category"))) && !/Moorings/.test(plain(head(h6, "category"))) && /chip err/.test(head(h6, "category"))
        && /unknown category/.test(plain(head(h6o, "category"))),
    "mk6 a Category finding stands on its head in place of the category, shut and open: " + J({ shut: plain(head(h6, "category")), open: plain(head(h6o, "category")) }));
  const h7 = await open(A.int, "en"), h7o = unfold("intents");
  check(/intent link/.test(plain(head(h7, "intents"))) && /chip warn/.test(head(h7, "intents")) && /intent link/.test(plain(head(h7o, "intents"))),
    "mk7 an Intents finding stands on its head in place of its summary, shut and open: " + J({ shut: plain(head(h7, "intents")), open: plain(head(h7o, "intents")) }));

  /* ---- mk8: no terminus ---- */
  const ends = (P.S.open.lint.rows || []).some((r) => r.card === A.end && r.kind === "ends");
  const h8 = await open(A.end, "en"), h8o = unfold("next");
  check(!ends && plain(head(h8, "next")) === "none" && plain(head(h8o, "next")) === "none" && !/terminus|cn-end/i.test(h8 + h8o),
    "mk8 a card with nothing after it carries no terminus: the Next cards head says none, shut and open, and the fold no line: "
    + J({ lint: ends, shut: plain(head(h8, "next")), open: plain(head(h8o, "next")), line: /class="cn-end"/.test(h8o) }));

  /* ---- mk9: no field ---- */
  const h9 = await open(A.hd, "en"), h9s = shut("content");
  const head9 = (/<div class="head"[\s\S]*?<\/div>/.exec(h9) || [])[0] || h9.slice(0, 1200);
  check(/data-ck-head[^>]*>the card reads oddly as a whole</.test(h9) && head9.indexOf("data-ck-head") > head9.indexOf("edw-name") && !/class="chip/.test(head(h9s, "content")),
    "mk9 a finding that names no field stands on the window's head after the card's name, and Content shut does not count it: "
    + J({ head: plain(head9).slice(0, 120), content: plain(head(h9s, "content")) }));

  /* ---- mk10: a likely commitment ---- */
  const h10 = await open(A.cm, "en");
  const c10 = P.cardById(A.cm), slot10 = get("mgSlot")(c10, "en", null) || "";
  const h10pl = (() => { win().lang = "pl"; return draw(); })();
  win().lang = "en";
  const h10s = shut("content");
  const waved10 = (mirror(h10, "en").match(/<span class="mg-w[^"]*"[^>]*>[^<]*<\/span>/g) || []).map(plain).join(" ");
  check(waved10 === "We refund the fee" && /data-act="mg-mark"/.test(slot10) && chip(head(h10s, "content")) === "1 finding" && tabWaved(h10pl, "en") && !tabWaved(h10, "pl"),
    "mk10 a likely commitment keeps the margin's wave and bubble with Mark as a commitment, and Content shut counts it: "
    + J({ mirror: plain(mirror(h10, "en")), slot: plain(slot10).slice(0, 80), content: plain(head(h10s, "content")) }));

  /* ---- mk11: a clean card ---- */
  const h11 = await open(A.clean, "en"), h11s = shut("content");
  const others = (P.S.open.lint.rows || []).filter((r) => r.card && r.card !== A.clean && r.severity !== "awaiting").length;
  check(others >= 6 && !/mg-w/.test(h11) && !/ck-tab/.test(h11) && !/data-ck-head/.test(h11) && !/class="chip/.test(head(h11s, "content"))
        && plain(head(h11s, "content")) === "EN + PL",
    "mk11 a card with no finding carries no mark, its shut Content saying its languages, while other cards hold findings: "
    + J({ others, waves: (h11.match(/mg-w/g) || []).length, content: plain(head(h11s, "content")) }));

  /* ---- mk12: a finding's Jump ---- */
  await open(A.cat, "en");
  focusedSel.length = 0;
  await press("jump", { "data-id": A.cat, "data-sec": "cards", "data-fld": "shelf", "data-l": "" });
  const catOpen = !!(win() && win().folds && win().folds.category), catFocus = focusedSel[focusedSel.length - 1] || "";
  await open(A.hrs, "en"); shut("content");
  focusedSel.length = 0;
  await press("jump", { "data-id": A.hrs, "data-sec": "cards", "data-fld": "body", "data-l": "pl" });
  const bodyOpen = !!win() && (win().folds || {}).content !== false, bodyLang = win() && win().lang, bodyFocus = focusedSel[focusedSel.length - 1] || "";
  check(catOpen && /\[data-f="shelf"\]/.test(catFocus) && bodyOpen && bodyLang === "pl" && /\[data-f="body"\]\[data-l="pl"\]/.test(bodyFocus),
    "mk12 a finding's Jump opens the Category fold on its finding and focuses it, and a shut Content on the body's language, focusing that box: "
    + J({ catOpen, catFocus, bodyOpen, bodyLang, bodyFocus }));

  /* ---- mk13: Review's Mend on a card of alternatives ---- */
  const rows13 = P.S.open.lint.rows || [];
  const said13 = (r) => [r.what, r.why, r.said && JSON.stringify(r.said)].join(" ");
  const fz = rows13.find((r) => r.card === A.three && /\{OLDZ\}/.test(said13(r))), fe = rows13.find((r) => r.card === A.alt && /box.2.is empty/.test(said13(r)));
  const jumped = [], jump0 = P.ACTS.jump;
  P.ACTS.jump = (el) => { const a = {}; ["data-id", "data-sec", "data-fld", "data-l", "data-rp"].forEach((k) => { a[k] = el.getAttribute(k); }); jumped.push(a); return jump0(el); };
  const mend = async (r) => { P.S.stack = P.S.stack || { stale: false }; get("stkMend")({ kind: "check", finding: r }); await sleep(0); return jumped[jumped.length - 1] || {}; };
  await open(A.three, "en");
  focusedSel.length = 0;
  const jz = fz ? await mend(fz) : {};
  const zFocus = focusedSel[focusedSel.length - 1] || "";
  await open(A.alt, "en"); shut("content");
  focusedSel.length = 0;
  const je = fe ? await mend(fe) : {};
  P.ACTS.jump = jump0;
  const eOpen = !!win() && (win().folds || {}).content !== false, eFocus = focusedSel[focusedSel.length - 1] || "";
  check(jz["data-rp"] === "2" && /textarea\[data-rp="2"\]\[data-l="en"\]/.test(zFocus) && je["data-rp"] === "1" && eOpen && /textarea\[data-rp="1"\]\[data-l="en"\]/.test(eFocus),
    "mk13 on a card of alternatives Review's Mend lands on the reply its finding names: the third's variable on the third, the empty second, Content shut, on the second with Content open: "
    + J({ third: jz["data-rp"], zFocus, empty: je["data-rp"], eOpen, eFocus }));

  /* ---- mk14: one bubble a window ---- */
  await open(A.three, "en");
  const c14 = P.cardById(A.three), slot14 = (i) => /data-ck/.test(get("mgSlot")(c14, "en", i) || "");
  const out14 = [0, 1, 2].map(slot14);
  win().ckAt = get("ckKeyOf")("en", 2, false);
  const in14 = [0, 1, 2].map(slot14);
  win().ckAt = get("ckKeyOf")("en", 0, false);
  const none14 = [0, 1, 2].map(slot14);
  win().ckAt = null;
  check(J(out14) === J([false, true, false]) && J(in14) === J([false, false, true]) && J(none14) === J(out14),
    "mk14 one findings bubble a window, shown untouched on the first box holding findings, on the box in hand where it holds them, and where the box in hand holds none on the first again: "
    + J({ untouched: out14, thirdInHand: in14, firstInHand: none14 }));

  /* ---- mk15: a model's draft waiting ---- */
  await open(A.ttl, "pl");
  const ai15 = get("aiDraftLangHtml")(P.cardById(A.ttl), "pl", { id: "d-15", job: "language", card: A.ttl, lang: "pl", fields: {} }) || "";
  check(waved(ai15, "t") && /^Error: no title in pl/.test(tip(ai15, "t")),
    "mk15 a language with a model's draft waiting keeps the Title label's wave for its finding: " + J({ label: lab(ai15, "t"), tip: tip(ai15, "t") }));

  /* ---- mk16: a tab turned with the preview open ---- */
  await open(A.fee, "en");
  win().pv = { bl: "en", i: null, l: "en" };
  await press("ce-tab", { "data-v": "pl" });
  check(!!win() && win().lang === "pl" && !win().pv,
    "mk16 a language tab turned, by the keyboard as by a press, puts the open preview away: " + J({ lang: win() && win().lang, pv: win() && win().pv }));

  /* ---- mk17: the pill ---- */
  const pillOf = (html, k) => (new RegExp('<button[^>]*data-ck-pill="' + k + '"[^>]*>[^<]*</button>').exec(html) || [""])[0];
  const h17 = await open(A.hrs, "en"), p17 = pillOf(h17, "r");
  get("mgPutDone")({ id: A.hrs, lang: "en", at: null, marked: false, said: "Noted." });
  const h17d = draw(), p17d = pillOf(h17d, "r"), slot17 = get("mgSlot")(P.cardById(A.hrs), "en", null) || "";
  get("mgDropDone")(A.hrs);
  const h17c = await open(A.clean, "en");
  check(/class="chip ck-pill warn"/.test(p17) && plain(p17) === "Warning" && /title="Warning: Numbers differ/.test(p17) && !!p17d && !/data-ck/.test(slot17)
        && /mg-said/.test(slot17) && !/data-ck-pill/.test(h17c),
    "mk17 the Reply label carries the findings' pill, Warning in its colour with the finding in its tooltip, kept while a quiet line speaks and no bubble stands; a clean card none: "
    + J({ pill: p17, withLine: !!p17d, slot: plain(slot17).slice(0, 60), clean: /data-ck-pill/.test(h17c) }));

  /* ---- mk18: the quiet line keeps its slot ---- */
  await open(A.fee, "en");
  const c18 = P.cardById(A.fee);
  get("mgPutDone")({ id: A.fee, lang: "en", at: null, marked: false, said: "Noted." });
  win().ckAt = "en";
  const slot18 = get("mgSlot")(c18, "en", null) || "";
  win().ckAt = null;
  get("mgDropDone")(A.fee);
  check(/mg-said/.test(slot18) && !/data-ck/.test(slot18),
    "mk18 with the reply in hand, a quiet line on it keeps its slot over the box's findings bubble: " + J(plain(slot18).slice(0, 80)));

  /* ---- mk19: the pill's words ---- */
  const h19 = await open(A.three, "en"), p19 = pillOf(h19, "r");
  win().ckAt = get("ckKeyOf")("en", 2, false);
  const b19 = get("mgSlot")(P.cardById(A.three), "en", 2) || "";
  win().ckAt = null;
  const tip19 = (/title="([^"]*)"/.exec(p19) || [])[1] || "";
  check(/aria-label="2.findings, most serious: Error"/.test(p19) && /^Error: \{OLDQ\} is not a variable/.test(tip19) && /OLDZ/.test(tip19) && !/card c-/.test(p19)
        && /\{OLDZ\} is not a variable/.test(plain(b19)) && !/card c-/.test(b19),
    "mk19 the pill says its count and the worst severity, and its tooltip and the bubble say each finding without the lint's lead naming the card: "
    + J({ pill: p19.slice(0, 300), bubble: plain(b19).slice(0, 140) }));

  /* ---- mk20: the bubble the pill opens ---- */
  await open(A.three, "en");
  const c20 = P.cardById(A.three);
  win().ckOpen = get("ckKeyOf")("en", 1, false);
  const b20 = get("mgSlot")(c20, "en", 1) || "", h20 = draw();
  win().ckOpen = null;
  check(/data-ck-asked/.test(b20) && /role="dialog"/.test(b20) && /aria-label="2.findings, most serious: Error"/.test(b20) && /OLDQ/.test(plain(b20)) && /OLDZ/.test(plain(b20))
        && /data-ck-pill="r"[^>]*aria-expanded="true"/.test(h20),
    "mk20 the bubble the Reply's pill opens lists every finding of the replies, a dialog named by the pill's heading, the pill expanded: "
    + J({ bubble: plain(b20).slice(0, 200), expanded: /data-ck-pill="r"[^>]*aria-expanded="true"/.test(h20) }));

  /* ---- mk21: what a screen reader hears ---- */
  const h21 = await open(A.three, "en"), p21 = pillOf(h21, "r"), by21 = (/aria-describedby="([^"]*)"/.exec(p21) || [])[1] || "";
  const said21 = by21 ? plain((new RegExp('<span class="sr" id="' + by21 + '">([^<]*)</span>').exec(h21) || [])[1] || "") : "";
  check(!!by21 && /OLDQ/.test(said21) && /OLDZ/.test(said21) && /Error/.test(said21),
    "mk21 a screen reader hears every finding from the pill, the line it is described by holding each: " + J({ by: by21, said: said21 }));

  /* ---- mk22: Dismiss from the opened bubble ---- */
  await open(A.fee, "en");
  const c22 = P.cardById(A.fee);
  win().ckOpen = "en";
  const b22 = get("mgSlot")(c22, "en", null) || "";
  const at22 = {};
  ((/<button[^>]*data-act="number-dismiss"[^>]*>/.exec(b22) || [""])[0]).replace(/(data-[a-z]+)="([^"]*)"/g, (m, k, v) => { at22[k] = v; return m; });
  const root22 = node("#edw-" + keyNow()), q22 = root22.querySelector, slots22 = [];
  root22.querySelector = (sel) => { const e = q22.call(root22, sel); if (/mg-slot\[data-mg="en"\]/.test(sel)) slots22.push(e); return e; };
  await press("number-dismiss", at22);
  await sleep(10);
  root22.querySelector = q22;
  const after22 = slots22.map((e) => String(e.innerHTML || "")).pop() || "";
  win().ckOpen = null;
  check(/data-ck-asked/.test(b22) && J(dismissed) === J([[A.fee, "17", A.hrs]]) && !(P.S.open.lint.rows || []).some((r) => r.card === A.fee && r.kind === "changed-number")
        && slots22.length > 0 && !/Still uses/.test(after22),
    "mk22 Dismiss in the opened bubble dismisses the number still used, and the box's slot is written again without it: "
    + J({ dismissed, writes: slots22.length, after: plain(after22).slice(0, 80) }));

  /* ---- plants ---- */
  copyPlants({
    root: ROOT, self: SELF, label: "card-window-marks", onlyVar: "CARD_WINDOW_MARKS_ONLY", check, skip,
    plants: [
      { mark: "ck-span", leg: "mk1", rel: "ui/app.js", line: "    return [];" },
      { mark: "ck-tab", leg: "mk1", rel: "ui/app.js", line: "    const ck = (v) => false;" },
      { mark: "ck-content", leg: "mk1s", rel: "ui/app.js", line: "      return \"\";" },
      { mark: "ck-whole", leg: "mk2", rel: "ui/app.js", line: "      .find((p) => t);" },
      { mark: "ck-bubble", leg: "mk3", rel: "ui/app.js", line: "    if (!w || !w.id || w.ckAt !== ckKeyOf(l, i, t) || !list.length || pvOf(c)) return \"\";" },
      { mark: "ck-tip", leg: "mk2", rel: "ui/app.js", line: "    return '<span class=\"n\" data-ck-lab=\"' + (t ? \"t\" : \"r\") + '\">' + (p ? '<span class=\"mg-w lit\">' + esc(word) + \"</span>\" : esc(word)) + pill + \"</span>\";" },
      { mark: "ck-jump-rp", leg: "mk13", rel: "ui/app.js", line: "      at[\"data-rp\"] = null;" },
      { mark: "ck-shown", leg: "mk14", rel: "ui/app.js", line: "    void 0;" },
      { mark: "ck-ai-labs", leg: "mk15", rel: "ui/app.js", line: "      + \"\"" },
      { mark: "pv-tab", leg: "mk16", rel: "ui/app.js", line: "      void 0;" },
      { mark: "ck-pill", leg: "mk17", rel: "ui/app.js", line: "    return \"\";" },
      { mark: "ck-done-slot", leg: "mk18", rel: "ui/app.js", line: "    const done = null;" },
      { mark: "ck-what", leg: "mk19", rel: "ui/app.js", line: "    return w;" },
      { mark: "ck-asked-all", leg: "mk20", rel: "ui/app.js", line: "    const list = ckOfBox(c, l, i, t);" },
      { mark: "ck-said", leg: "mk21", rel: "ui/app.js", line: "      + '<span class=\"sr\" id=\"' + esc(said) + '\">' + esc(ckPillSays(list[0].r)) + \"</span>\";" },
      { mark: "ck-dismiss", leg: "mk22", rel: "ui/app.js", line: "    const acts = \"\"; void list.filter((p) => p.r.kind === \"changed-number\").map((p) => '' + esc(c.id)" },
      { mark: "ck-fold", leg: "mk6", rel: "ui/app.js", line: "    return \"\";" },
      { mark: "ck-head", leg: "mk9", rel: "ui/app.js", line: "      return { r, at: \"body\", ls: [], i: null, find: \"\" };" },
      { mark: "cwd-card", leg: "mk11", rel: "ui/app.js", line: "    return all;" },
    ],
  });

  check(asserted + skipped + 1 === EXPECTED,
    "mkz every leg ran: " + (asserted + skipped + 1) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
  process.stdout.write("card-window-marks: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)"
    + (PLANTS_OFF ? " (ETIUDA_PLANTS=off)" : "") + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "card-window-marks");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stdout.write("  FAIL tests/card-window-marks.mjs threw: " + (e && e.stack || e) + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + (failed + 1) + " expected=" + EXPECTED + "\n");
  process.exit(1);
});
