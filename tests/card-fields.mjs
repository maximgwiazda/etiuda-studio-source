/* SAVECARD WRITES THE CARD FIELDS THAT HAD NO WRITE PATH, AND THE CARD PANE HOLDS A CONTROL FOR EACH (board 1018, piece B).
 *
 *     node tests/card-fields.mjs [--keep]
 *
 * The format names on a card the three intent and name flags (firstOnly, allIntents, intentTop), the vocative (paxVoc),
 * the manual override of {PAX} (paxOwn) with its form of address per grammar language (address), and the language pin
 * (lockLang); Studio carried them and wrote none. saveCard now writes each by the format's own reading, and the card pane
 * holds a tick or a select for each. The page runs on tests/page-stand-in.mjs with its bridge answered by the real module.
 *
 *   cfl1  the three flags are written as true and taken off by false
 *   cfl2  paxVoc and paxOwn are written as 1 and 0, null hands them back to the derived value, and a value the format
 *         would refuse is refused with the file left byte for byte
 *   cfl3  a form of address is written per language, "" takes that language off and the key when none is left; a form
 *         not offered and a language with no grammar for it are refused, byte for byte
 *   cfl4  the language pin is written for a declared language, taken off by "", and refused for one not declared
 *   cfl5  a field the desk cannot show yet still round-trips: a form this build does not know and a pin on a third
 *         language survive saves of other fields, a reopen and a publish
 *   cfl6  reopened, the draft carries every field, and the open answer the forms a card may take
 *   cfl7  published, the edition carries every field, and the pinned reader loads it with each in its runtime field
 *   cfl8  the window's Advanced holds the two intent ticks and the pin, each showing what the card holds, and no control for the
 *         retired forms of the name, the pin's segment out of the Tab order while its tick is off; a catalog of one language has no
 *         pin, and a catalog with no Polish shows nothing Polish; there, a pin on a language no longer declared shows and is cleared
 *   cfl9  ticks pressed and the pin turned in the page land in the file through saveCard, and the page's card follows it
 *   cfl11 a field given in a shape the format cannot hold is refused, never skipped
 *   cfl12 removing a language takes the pin off a card pinned to it
 *   cfl13 the removal's confirmation counts the cards whose language pin it will clear
 *   cfl10 every leg ran
 *
 * WHAT IT CANNOT SEE, said rather than implied: how the block looks in the pane, which is judged by eye against the sheet.
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs): the flags' write taken out
 * (b1018-flags) reddens cfl1; the vocative and override (b1018-pax), cfl2; the form of address (b1018-address), cfl3;
 * the pin (b1018-lock), cfl4; the pin's segment kept out of the Tab order while off (pin-off-keys), cfl8a; the page's tick
 * save (b1018-flag-act), cfl9a; a flag that is not true or false
 * (f1-card-types), cfl11; an address that is not words by language (f1-card-address), cfl11; a pin that is not a
 * string (f1-card-lock), cfl11; the clearing of a pin on the removed language (f2-pin), cfl12; the confirmation's
 * count of those cards (f2-pins), cfl13. ETIUDA_PLANTS=off skips them and counts each.
 *
 * Node only, no window, no Electron. Exit 0 when every check holds, 1 when any fails.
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

import { publishAt } from "./plain-publish.mjs";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "card-fields");
const EXPECTED = 32;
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
const pick = (c) => { const o = {}; ["firstOnly", "allIntents", "intentTop", "paxVoc", "paxOwn", "address", "lockLang"].forEach((k) => { if (k in c) o[k] = c[k]; }); return o; };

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

  await S.saveCard(dir, ca, { firstOnly: true, allIntents: true, intentTop: true });
  const c1a = pick(cardIn(ca));
  await S.saveCard(dir, ca, { allIntents: false, intentTop: false });
  const c1b = pick(cardIn(ca));
  check(J(c1a) === J({ firstOnly: true, allIntents: true, intentTop: true }) && J(c1b) === J({ firstOnly: true }),
    "cfl1 the three flags are written as true, and false takes each off: " + J([c1a, c1b]));

  await S.saveCard(dir, ca, { paxVoc: false, paxOwn: true });
  const c2a = pick(cardIn(ca));
  await S.saveCard(dir, ca, { paxVoc: null });
  const c2b = pick(cardIn(ca));
  const b2 = bytes();
  const bad = await wire(S.saveCard(dir, ca, { paxOwn: "yes" }));
  check(c2a.paxVoc === 0 && c2a.paxOwn === 1 && !("paxVoc" in c2b) && c2b.paxOwn === 1 && bad.error && Buffer.compare(bytes(), b2) === 0,
    "cfl2 paxVoc and paxOwn are written as 0 and 1, null takes paxVoc back to the derived value, and \"yes\" is refused"
    + " byte for byte: " + J([c2a, c2b, bad.error]));

  await S.saveCard(dir, ca, { address: { pl: "titleFirst", en: "titleSurname" } });
  const c3a = pick(cardIn(ca));
  await S.saveCard(dir, ca, { address: { en: "" } });
  const c3b = pick(cardIn(ca));
  await S.saveCard(dir, ca, { address: { pl: "" } });
  const c3c = pick(cardIn(ca));
  const b3 = bytes();
  const r3 = [await wire(S.saveCard(dir, ca, { address: { pl: "madam" } })), await wire(S.saveCard(dir, ca, { address: { de: "none" } }))];
  check(J(c3a.address) === J({ pl: "titleFirst", en: "titleSurname" }) && J(c3b.address) === J({ pl: "titleFirst" }) && !("address" in c3c)
        && r3.every((r) => r.error) && Buffer.compare(bytes(), b3) === 0,
    "cfl3 a form is written per language, \"\" takes that language off and the key when none is left, and a form not"
    + " offered or a language with no grammar for it is refused byte for byte: " + J([c3a.address, c3b.address, "address" in c3c, r3.map((r) => r.error)]));

  await S.saveCard(dir, cb, { lockLang: "en" });
  const c4a = pick(cardIn(cb));
  await S.saveCard(dir, cb, { lockLang: "" });
  const c4b = pick(cardIn(cb));
  const b4 = bytes();
  const r4 = await wire(S.saveCard(dir, cb, { lockLang: "sv" }));
  check(c4a.lockLang === "en" && !("lockLang" in c4b) && r4.error && Buffer.compare(bytes(), b4) === 0,
    "cfl4 the pin is written for a declared language, \"\" takes it off, and an undeclared one is refused byte for byte: " + J([c4a, c4b, r4.error]));

  /* A form this build does not offer, written as a newer desk might, and a pin on the catalog's third language. */
  const F = await Engine.format();
  const d5 = readJson(file);
  d5.cards.find((c) => c.id === cb).address = { pl: "formalPlural" };
  delete d5.hash; d5.hash = F.contentHash(d5);
  fs.writeFileSync(file, JSON.stringify(d5, null, 1) + "\n");
  await S.saveCard(dir, cb, { lockLang: "de" });
  await S.saveCard(dir, cb, { title: { en: "Internal note, tide" } });
  await S.saveCard(dir, cb, { address: { pl: "formalPlural" } });
  const c5 = pick(cardIn(cb));
  check(J(c5) === J({ address: { pl: "formalPlural" }, lockLang: "de" }),
    "cfl5a a form this build does not know and a pin on a third language survive saves of other fields: " + J(c5));

  await S.saveCard(dir, ca, { paxVoc: true, address: { pl: "none" }, intentTop: true });
  const wantA = pick(cardIn(ca)), wantB = pick(cardIn(cb));
  const opened = await S.openProject(dir);
  const oc = (id) => pick(opened.draft.cards.find((c) => c.id === id));
  check(J(oc(ca)) === J(wantA) && J(oc(cb)) === J(wantB) && opened.offered && J(opened.offered.address) === J(Engine.addressForms()),
    "cfl6 reopened, the draft carries every field, and the answer the forms a card may take: " + J([oc(ca), oc(cb), opened.offered && opened.offered.address]));

  const pub = await publishAt(S, dir, share, { notes: "card fields" });
  const ed = pub && pub.ec ? readJson(pub.ec) : { cards: [] };
  const ec = (id) => pick(ed.cards.find((c) => c.id === id) || {});
  check(J(ec(ca)) === J(wantA) && J(ec(cb)) === J(wantB),
    "cfl7a published, the edition carries every field, the unknown form and the third language's pin included: " + J([ec(ca), ec(cb)]));
  check(J(ec(cb)) === J({ address: { pl: "formalPlural" }, lockLang: "de" }),
    "cfl5b and so the field the desk cannot show yet round-trips through a publish: " + J(ec(cb)));
  const { loadCatalog, lintCatalog } = Engine.lint();
  let read = null, why = "";
  try { read = loadCatalog(pub.ec); } catch (e) { why = String(e && e.message || e); }
  const errs = read ? lintCatalog(read).errors : ["unread"];
  const ra = read ? read.cards.find((m) => m.id === ca) || {} : {};
  const rb = read ? read.cards.find((m) => m.id === cb) || {} : {};
  check(!why && errs.length === 0 && ra.firstOnly === 1 && ra.intentTop === 1 && ra.paxVoc === 1 && ra.paxOwn === 1 && ra.addressPl === "none"
        && rb.lockLang === "de" && rb.addressPl === "formalPlural",
    "cfl7b and the pinned reader loads it, no lint error, each field in its runtime field: " + J({ why, errs, ra: pick(ra), rb: { lockLang: rb.lockLang, addressPl: rb.addressPl } }));

  /* ---- the page --------------------------------------------------------------------------------- */
  const calls = [], calls0 = calls;
  const api = { saveCard: (d, i, p) => { calls.push(p); return wire(S.saveCard(d, i, p)); } };
  /* CARD_FIELDS_APP=<a copy of ui/app.js> reads that copy instead, which is how the page's legs were shown red before Advanced */
  const home = loadPage({ uiLang: "en", api, source: process.env.CARD_FIELDS_APP ? fs.readFileSync(path.resolve(process.env.CARD_FIELDS_APP), "utf8") : undefined });
  const P = home.page;
  /* the pinned reader of a catalog, which reads a card's reply shape, as the page loads it */
  P.__set("CV2", await import("data:text/javascript;base64," + Buffer.from(fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "catalog-v2.js"), "utf8")).toString("base64")));
  const o = await wire(S.openProject(dir));
  P.S.host = { tour: { offered: true }, langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } } };
  P.S.open = Object.assign({}, o, { lint: o.lint || { errors: 0, warnings: 0, rows: [] }, awaiting: o.awaiting || [] });
  P.S.screen = "project"; P.S.section = "cards"; P.S.lang = "en"; P.S.sel = ca; P.S.q = "";
  const own = (id) => P.cardOwnHtml(P.cardById(id));
  const tickOn = (h, k) => new RegExp('class="cbx on"[^>]*data-act="card-flag" data-k="' + k + '"').test(h);
  const tickHas = (h, k) => new RegExp('data-act="card-flag" data-k="' + k + '"').test(h);
  const segOf = (h, act) => (h.match(new RegExp('data-act="' + act + '" data-v="[^"]*"', "g")) || []).map((x) => /data-v="([^"]*)"/.exec(x)[1]);
  const segOn = (h, act) => (new RegExp('class="on"[^>]*data-act="' + act + '" data-v="([^"]*)"').exec(h)
    || new RegExp('data-act="' + act + '" data-v="([^"]*)"[^>]*aria-checked="true"').exec(h) || [])[1] || "";
  const pinOn = (h) => /class="cbx on"[^>]*data-act="card-pin"/.test(h);
  /* the segment's radios out of the keyboard's reach: each tabindex -1 and aria-disabled, none in the Tab order */
  const segKeys = (h, act) => (h.match(new RegExp('<span[^>]*data-act="' + act + '"[^>]*>', "g")) || []).map((x) => /tabindex="-1"/.test(x) && /aria-disabled="true"/.test(x) ? "off" : /tabindex="0"/.test(x) ? "on" : "?");
  const retired = (h) => ["firstOnly", "paxVoc", "paxOwn"].some((k) => tickHas(h, k)) || /card-address|card-lock|vocative|Polish only/i.test(h);
  const hA = own(ca), hB = own(cb);
  check(tickHas(hA, "allIntents") && tickHas(hA, "intentTop") && !tickOn(hA, "allIntents") && tickOn(hA, "intentTop")
        && J(segOf(hA, "rp-shape")) === J(["plain", "alts", "steps"]) && J(segOf(hA, "card-pin-lang")) === J(["en", "pl", "de"])
        && !pinOn(hA) && /class="adv-pin off"/.test(hA) && pinOn(hB) && segOn(hB, "card-pin-lang") === "de" && !retired(hA) && !retired(hB)
        && J(segKeys(hA, "card-pin-lang")) === J(["off", "off", "off"]) && J(segKeys(hB, "card-pin-lang")) === J(["on", "on", "on"]),
    "cfl8a Advanced holds the shape, the two intent ticks showing what the card holds, and the pin as a tick and a segment of the"
    + " catalog's languages showing the card's, greyed and out of the Tab order while off; no first-name, vocative, own-form or address control: "
    + J({ shape: segOf(hA, "rp-shape"), pin: segOf(hA, "card-pin-lang"), pinB: segOn(hB, "card-pin-lang"), keys: [segKeys(hA, "card-pin-lang"), segKeys(hB, "card-pin-lang")], retired: [retired(hA), retired(hB)] }));
  const solo = await S.newProject(root, "Solo", [{ code: "en", name: "English" }]);
  const soloShelf = (await S.addTag(solo.dir, "shelf", { en: "Moorings" })).tag.id;
  const cs = (await wire(S.addCard(solo.dir, soloShelf, "Greeting", "Good morning, {NAME_VOCATIVE}."))).card.id;
  await S.saveCard(solo.dir, cs, { firstOnly: true, paxVoc: 1, lockLang: "en" });
  const keep8 = P.S.open, so = await wire(S.openProject(solo.dir));
  P.S.open = Object.assign({}, so, { lint: so.lint || { errors: 0, warnings: 0, rows: [] }, awaiting: so.awaiting || [] });
  const hS = own(cs), soloWhole = P.editorHtml(P.cardById(cs));
  /* a pin on a language the catalog no longer declares, as a draft written elsewhere can hold */
  const pinStale = P.cardById(cs);
  pinStale.lockLang = "de";
  const hStale = own(cs), soloSel = P.S.sel, soloCalls = calls0.length;
  P.S.sel = cs;
  P.ACTS["card-pin"]({ getAttribute: () => null });
  await P.flush(); await settle();
  const staleGone = !("lockLang" in pinStale), staleSent = J(calls0.slice(soloCalls));
  P.S.sel = soloSel;
  P.S.open = keep8;
  check(tickHas(hS, "allIntents") && tickHas(hS, "intentTop") && !/data-act="card-pin/.test(hS) && !retired(hS) && !/data-l="pl"|Polish|Polski/.test(soloWhole),
    "cfl8b a catalog of one language shows no pin, though the card holds one, and nothing Polish anywhere in the card's editor: "
    + J({ pin: /card-pin/.test(hS), polish: /data-l="pl"|Polish|Polski/.test(soloWhole) }));
  check(pinOn(hStale) && !/data-act="card-pin-lang"/.test(hStale) && staleGone && staleSent === J([{ lockLang: "" }]),
    "cfl8c on a catalog of one language a pin on a language it no longer declares shows ticked with no segment, and its tick clears it: "
    + J({ ticked: pinOn(hStale), seg: /card-pin-lang/.test(hStale), gone: staleGone, sent: staleSent }));

  calls.length = 0;
  P.S.sel = cb;
  const press = (act, extra, value) => P.ACTS[act]({ getAttribute: (n) => Object.assign({ "data-act": act }, extra)[n] || null, value });
  const was9 = pick(cardIn(cb));
  press("card-flag", { "data-k": "allIntents" });
  press("card-pin-lang", { "data-v": "pl" });
  await P.flush(); await settle();
  const c9 = pick(cardIn(cb));
  check(J(c9) === J(pick(Object.assign({}, was9, { allIntents: true, lockLang: "pl" }))) && calls.length === 1 && J(calls[0]) === J({ allIntents: true, lockLang: "pl" }),
    "cfl9a a tick pressed and the pin's segment turned go as one save and land in the file, the retired fields left as they were: " + J([was9, c9, calls]));
  const pc = P.cardById(cb);
  calls.length = 0;
  press("card-pin", {});
  await P.flush(); await settle();
  const off9 = pick(cardIn(cb));
  press("card-pin-lang", { "data-v": "pl" });   /* the segment is greyed while the tick is off, and writes nothing */
  await P.flush(); await settle();
  press("card-pin", {});
  await P.flush(); await settle();
  check(!("lockLang" in off9) && cardIn(cb).lockLang === "en" && J(pick(pc)) === J(pick(cardIn(cb))) && J(calls) === J([{ lockLang: "" }, { lockLang: "en" }]),
    "cfl9b the pin's tick takes the pin off, the segment then writes nothing, and the tick pressed again pins the catalog's first language, the page's card following the file: "
    + J({ off: off9, now: pick(cardIn(cb)), calls }));

  /* ---- additional type and pin checks --------------------------------------------------------------- */
  const b11 = bytes();
  const types = [];
  for (const patch of [{ firstOnly: "yes" }, { intentTop: 1 }, { address: "pl" }, { address: null }, { address: { pl: 5 } }, { lockLang: 5 }]) {
    const r = await wire(S.saveCard(dir, ca, patch));
    types.push(r.error ? "refused" : "answered");
  }
  check(types.every((x) => x === "refused") && Buffer.compare(bytes(), b11) === 0,
    "cfl11 a flag that is not true or false, an address that is not words by language and a pin that is not a code are"
    + " refused, never skipped, and the file is left byte for byte: " + J(types));

  await S.saveCard(dir, ca, { lockLang: "pl" });
  await S.saveCard(dir, cb, { lockLang: "de" });
  const pinBytes = bytes();
  const pinHold = readJson(file).cards.filter((c) => c.lockLang === "pl").length;
  const pinAsk = await wire(S.removeLang(dir, "pl"));
  const pinOpen = await S.openProject(dir);
  P.S.open = Object.assign({}, pinOpen, {
    lint: pinOpen.lint || { errors: 0, warnings: 0, rows: [] }, awaiting: pinOpen.awaiting || [],
  });
  P.S.screen = "project"; P.S.section = "settings"; P.S.langGoing = "pl"; P.S.err = null;
  P.paintProjectSettings();
  const pinHtml = String((home.doc.querySelector("#main") || {}).innerHTML || "");
  const pinAt = pinHtml.indexOf("Pinned cards");
  const pinMono = pinAt < 0 ? [] : (pinHtml.slice(pinAt).match(/>([0-9]+)\/([0-9]+)</) || []);
  const pinPhrase = "Cards pinned to it: " + pinHold + (pinHold === 1 ? " card." : " cards.");
  const pinOf = (pinOpen.draft && pinOpen.draft.cards || []).length;
  check(pinAsk.refused === "not confirmed" && pinAsk.uses && pinAsk.uses.pins === pinHold && pinHold >= 1
        && pinAsk.said && pinAsk.said.vars.PINS && pinAsk.said.vars.PINS.n === pinHold
        && String(pinAsk.message || "").indexOf(pinPhrase) >= 0
        && pinMono[1] === String(pinHold) && pinMono[2] === String(pinOf)
        && Buffer.compare(bytes(), pinBytes) === 0,
    "cfl13 the removal's confirmation counts the cards whose language pin it will clear, on the screen and in the"
    + " warning, and writes nothing: " + J({ hold: pinHold, uses: pinAsk.uses && pinAsk.uses.pins,
      said: pinAsk.said && pinAsk.said.vars && pinAsk.said.vars.PINS, message: pinAsk.message,
      mono: pinMono[1] + "/" + pinMono[2] }));
  await S.removeLang(dir, "pl", { confirm: true });
  check(!("lockLang" in cardIn(ca)) && cardIn(cb).lockLang === "de",
    "cfl12 removing Polish takes the pin off a card pinned to it, and a card pinned to another language keeps its pin: "
    + J([pick(cardIn(ca)), pick(cardIn(cb))]));

  copyPlants({
    root: ROOT, self: SELF, label: "card-fields", onlyVar: "CARD_FIELDS_ONLY", check, skip,
    plants: [
      { mark: "b1018-flags", leg: "cfl1", rel: "src/studio.mjs", line: "    void 0;" },
      { mark: "b1018-pax", leg: "cfl2", rel: "src/studio.mjs", line: "    else if (typeof v === \"boolean\" || v === 0 || v === 1) void 0;" },
      { mark: "b1018-address", leg: "cfl3", rel: "src/studio.mjs", line: "      else if (forms[L].indexOf(v) >= 0 || v === ad[L]) void 0;" },
      { mark: "b1018-lock", leg: "cfl4", rel: "src/studio.mjs", line: "    else if (codes.indexOf(l) >= 0) void 0;" },
      { mark: "b1018-flag-act", leg: "cfl9a", rel: "ui/app.js", line: "      void on;" },
      { mark: "pin-seg", leg: "cfl9b", rel: "ui/app.js", line: "      if (!c || langs().indexOf(v) < 0 || v === c.lockLang) return;" },
      { mark: "pin-tick", leg: "cfl9b", rel: "ui/app.js", line: "      const v = langs()[0];" },
      { mark: "pin-off-keys", leg: "cfl8a", rel: "ui/app.js", line: "      + pinSeg + \"</div>\";" },
      { mark: "f1-card-types", leg: "cfl11", rel: "src/studio.mjs", line: "    void 0;" },
      { mark: "f1-card-address", leg: "cfl11", rel: "src/studio.mjs", line: "    void 0;" },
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
