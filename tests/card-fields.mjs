/* SAVECARD WRITES THE CARD FIELDS THAT HAD NO WRITE PATH, AND THE CARD PANE HOLDS A CONTROL FOR EACH (board 1018, piece B).
 *
 *     node tests/card-fields.mjs [--keep]
 *
 * The format names on a card the two intent flags (allIntents, intentTop) and the language pin (lockLang); Studio
 * carried them and wrote none. saveCard writes each by the format's own reading; the card window offers the pin, and keeps
 * the two flags as the file holds them. The page runs on tests/page-stand-in.mjs with its bridge answered by the real module.
 *
 *   cfl1  the intent flags are written as true and taken off by false
 *   cfl4  the language pin is written for a declared language, taken off by "", and refused for one not declared
 *   cfl5  a pin on a third language survives saves of other fields, a reopen and a publish
 *   cfl6  reopened, the draft carries every field
 *   cfl7  published, the edition carries every field, and the pinned reader loads it with each in its runtime field
 *   cfl8  the window's Layout holds the shape and the reply's language, each showing what the card holds, and no control for the
 *         retired marks or forms of the name; a catalog of one language has no language choice, and a catalog with no Polish shows
 *         nothing Polish; there, a pin on a language no longer declared shows and is cleared
 *   cfl9  a language chosen in the page lands in the file through saveCard, and the page's card follows it
 *   cfl11 a field given in a shape the format cannot hold is refused, never skipped
 *   cfl12 removing a language takes the pin off a card pinned to it
 *   cfl13 the removal's confirmation counts the cards whose language pin it will clear
 *   cfl14 saving a title clears the four retired name fields and preserves the rest of the card
 *   cfl10 every leg ran
 *
 * WHAT IT CANNOT SEE, said rather than implied: how the block looks in the pane, which is judged by eye against the sheet.
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs): the flags' write taken out
 * (b1018-flags) reddens cfl1; the pin (b1018-lock), cfl4; the page's language save (pin-seg), cfl9a; a flag that is not true
 * or false (f1-card-types), cfl11; a pin that is not a string (f1-card-lock), cfl11; the clearing of a pin on the removed
 * language (f2-pin), cfl12; the confirmation's count of those cards (f2-pins), cfl13. ETIUDA_PLANTS=off skips them and counts each.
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
const EXPECTED = 28 - 3;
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
  const c1a = pick(cardIn(ca));
  await S.saveCard(dir, ca, { allIntents: false, intentTop: false });
  const c1b = pick(cardIn(ca));
  check(J(c1a) === J({ allIntents: true, intentTop: true }) && J(c1b) === J({}),
    "cfl1 the intent flags are written as true, and false takes each off: " + J([c1a, c1b]));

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

  await S.saveCard(dir, ca, { intentTop: true });
  const wantA = pick(cardIn(ca)), wantB = pick(cardIn(cb));
  const opened = await S.openProject(dir);
  const oc = (id) => pick(opened.draft.cards.find((c) => c.id === id));
  check(J(oc(ca)) === J(wantA) && J(oc(cb)) === J(wantB),
    "cfl6 reopened, the draft carries every field: " + J([oc(ca), oc(cb)]));

  const pub = await publishAt(S, dir, share, { notes: "card fields" });
  const ed = pub && pub.ec ? readJson(pub.ec) : { cards: [] };
  const ec = (id) => pick(ed.cards.find((c) => c.id === id) || {});
  check(J(ec(ca)) === J(wantA) && J(ec(cb)) === J(wantB),
    "cfl7a published, the edition carries every field, the third language's pin included: " + J([ec(ca), ec(cb)]));
  check(J(ec(cb)) === J({ lockLang: "de" }),
    "cfl5b and so the pin on the third language round-trips through a publish: " + J(ec(cb)));
  const { loadCatalog, lintCatalog } = Engine.lint();
  let read = null, why = "";
  try { read = loadCatalog(pub.ec); } catch (e) { why = String(e && e.message || e); }
  const errs = read ? lintCatalog(read).errors : ["unread"];
  const ra = read ? read.cards.find((m) => m.id === ca) || {} : {};
  const rb = read ? read.cards.find((m) => m.id === cb) || {} : {};
  check(!why && errs.length === 0 && ra.intentTop === 1 && rb.lockLang === "de",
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
  await S.saveCard(solo.dir, cs, { allIntents: true, lockLang: "en" });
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
  for (const patch of [{ allIntents: "yes" }, { intentTop: 1 }, { lockLang: 5 }]) {
    const r = await wire(S.saveCard(dir, ca, patch));
    types.push(r.error ? "refused" : "answered");
  }
  check(types.every((x) => x === "refused") && Buffer.compare(bytes(), b11) === 0,
    "cfl11 a flag that is not true or false and a pin that is not a code are refused, never skipped, and the file is left byte for byte: " + J(types));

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
  const pinAt = pinHtml.indexOf("Pinned replies");
  const pinMono = pinAt < 0 ? [] : (pinHtml.slice(pinAt).match(/>([0-9]+)\/([0-9]+)</) || []);
  const pinPhrase = "Replies pinned to it: " + pinHold + (pinHold === 1 ? " reply." : " replies.");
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

  const legacyDraft = readJson(file);
  const legacyCard = legacyDraft.cards.find((c) => c.id === cb);
  const title = { en: "Updated title" };
  const expectedCard = { ...legacyCard, title: { ...legacyCard.title, ...title } };
  const retiredFields = { firstOnly: true, paxVoc: 1, paxOwn: 0, address: { en: "Example" } };
  Object.assign(legacyCard, retiredFields);
  const F = await Engine.format();
  delete legacyDraft.hash;
  legacyDraft.hash = F.contentHash(legacyDraft);
  fs.writeFileSync(file, J(legacyDraft));
  await S.saveCard(dir, cb, { title });
  const savedCard = cardIn(cb);
  const remaining = Object.keys(retiredFields).filter((k) => Object.hasOwn(savedCard, k));
  check(J(savedCard) === J(expectedCard),
    "cfl14 saving a title clears the four retired name fields and preserves the rest of the card (retired keys remaining: "
    + J(remaining) + ")");

  copyPlants({
    root: ROOT, self: SELF, label: "card-fields", onlyVar: "CARD_FIELDS_ONLY", check, skip,
    plants: [
      { mark: "b1018-flags", leg: "cfl1", rel: "src/studio.mjs", line: "    void 0;" },
      { mark: "b1018-lock", leg: "cfl4", rel: "src/studio.mjs", line: "    else if (codes.indexOf(l) >= 0) void 0;" },
      { mark: "pin-seg", leg: "cfl9a", rel: "ui/app.js", line: "      queueSave(c.id, { lockLang: \"\" });" },
      { mark: "f1-card-types", leg: "cfl11", rel: "src/studio.mjs", line: "    void 0;" },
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
