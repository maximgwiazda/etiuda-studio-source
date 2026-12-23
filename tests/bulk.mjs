/* Find and replace, the acts on several cards, random card ids and the export, on the verbs (board 834, step 10, C09):
 * node tests/bulk.mjs [--keep]. The oracle is the shipped sample at the pin (Mirabelka, 248 cards) and counts made here by
 * regular expressions of this file's own, never by src/bulk.mjs. Markup is tests/bulk-page.mjs, the wiring tests/bulk-wiring.mjs. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { DRAFT_FILE } from "../src/publish.mjs";
import { importCsv } from "../src/import.mjs";
import { rows as csvRows, csvOf } from "../src/csv.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { shippedSample } from "./shipped-sample.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "bulk");
const EXPECTED = 50;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const draftAt = (dir) => path.join(dir, DRAFT_FILE);
const bytes = (dir) => fs.readFileSync(draftAt(dir));
const draftOf = (dir) => JSON.parse(bytes(dir).toString("utf8"));
const same = (a, b) => Buffer.compare(a, b) === 0;
async function refusal(p) { try { await p; return null; } catch (e) { return e; } }

/* counts by expressions written here: every place of a text in the bodies, and in the facts */
const ALNUM = "\\p{L}\\p{N}";
const rx = (text, whole, matchCase) => new RegExp((whole ? "(?<![" + ALNUM + "])" : "") + text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  + (whole ? "(?![" + ALNUM + "])" : ""), "gu" + (matchCase ? "" : "i"));
const hits = (t, re) => (String(t == null ? "" : t).match(re) || []).length;
const inBodies = (d, re) => d.cards.reduce((n, c) => n + Object.values(c.body || {}).reduce((m, t) => m + hits(t, re), 0), 0);
const inTitles = (d, re) => d.cards.reduce((n, c) => n + Object.values(c.title || {}).reduce((m, t) => m + hits(t, re), 0), 0);
const inFacts = (d, re) => hits(d.facts, re);

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const made = await S.upgradeLand(root, shippedSample().at, "Mirabelka");
  const dir = made.dir;
  const d0 = draftOf(dir);
  const edDir = path.join(dir, "archive", "2026-10-01-a");
  fs.mkdirSync(edDir, { recursive: true });
  fs.writeFileSync(path.join(edDir, "catalog.ec"), JSON.stringify({ rev: 1, cards: d0.cards }), "utf8");
  const before0 = bytes(dir);
  check(d0.cards.length === 248 && typeof d0.facts === "string" && d0.cards.every(c => !c.retired),
    "bk0a the project is the shipped sample: " + d0.cards.length + " cards, quick facts a text, none retired");

  /* ---- 1. FIND ------------------------------------------------------------------------------- */

  const f18 = await S.findPlaces(dir, { find: "18 zł", replace: "19 zł" });
  const rows18 = f18.rows.filter(r => r.kind === "card");
  check(f18.places === 8 && rows18.reduce((n, r) => n + r.places.length, 0) === 6
        && f18.rows.filter(r => r.kind === "facts").map(r => r.places.length).join() === "2" && f18.rows.length === 4,
    "bk1a `18 zł` has 8 places, 6 in bodies (3 cards, both languages) and 2 in the quick facts, in 4 rows: "
    + f18.places + " in " + f18.rows.length);
  check(f18.places === inBodies(d0, rx("18 zł", true)) + inFacts(d0, rx("18 zł", true)),
    "bk1b CONTROL: the same count made by a regular expression of this test's own, over the file: "
    + (inBodies(d0, rx("18 zł", true)) + inFacts(d0, rx("18 zł", true))));
  const body = (r) => r.rows.filter(x => x.kind === "card").reduce((n, x) => n + x.places.length, 0);
  const kWhole = await S.findPlaces(dir, { find: "kurier" });
  const kAny = await S.findPlaces(dir, { find: "kurier", whole: false });
  check(body(kWhole) === 15 && body(kAny) === 34,
    "bk1c whole words: `kurier` has 15 places in the titles and bodies (3 + 12) and does not touch `kuriera` (34 with Whole words off): "
    + body(kWhole) + " and " + body(kAny));
  check(body(kWhole) === inBodies(d0, rx("kurier", true)) + inTitles(d0, rx("kurier", true))
        && body(kAny) === inBodies(d0, rx("kurier", false)) + inTitles(d0, rx("kurier", false)) && kWhole.places === 17,
    "bk1d CONTROL: both counts agree with this test's own expressions, and the two in the quick facts make 17: " + kWhole.places);
  const kCase = await S.findPlaces(dir, { find: "kurier", matchCase: true });
  check(body(kCase) === inBodies(d0, rx("kurier", true, true)) + inTitles(d0, rx("kurier", true, true)) && body(kCase) < body(kWhole),
    "bk1e Match case drops the capitalised places: " + body(kCase) + " against " + body(kWhole));
  const pax = await S.findPlaces(dir, { find: "NAME_VOCATIVE" });
  const tokenBodies = inBodies(d0, /\{NAME_VOCATIVE\}/g);
  check(pax.places === 0 && tokenBodies > 0,
    "bk1f a token is not matched inside its braces: `NAME_VOCATIVE` finds " + pax.places + " places in a catalog with " + tokenBodies + " `{NAME_VOCATIVE}`");
  const paxWhole = await S.findPlaces(dir, { find: "{NAME_VOCATIVE}" });
  check(body(paxWhole) === tokenBodies,
    "bk1g CONTROL: typing the whole token finds all of them, " + body(paxWhole) + " of " + tokenBodies);
  const none = await S.findPlaces(dir, { find: "" });
  check(none.places === 0 && none.rows.length === 0, "bk1h nothing typed, nothing found");
  const titleLines = kWhole.rows.flatMap(r => r.places.filter(p => p.field === "title").map(p => r.kind + ":" + p.lang));
  const firstTitled = kWhole.rows.find(r => r.places.some(p => p.field === "title"));
  const order = firstTitled.places.map(p => p.field);
  check(titleLines.length === 3 && titleLines.every(l => l === "card:pl") && order.indexOf("body") > order.lastIndexOf("title")
        && kAny.rows.reduce((n, r) => n + r.places.filter(p => p.field === "title").length, 0) === 6,
    "bk1i a title match is a place of its own, marked with its language and the field, ahead of that card's body places: 3 whole-word and 6 any-form in the titles, "
    + titleLines.join());
  const kIds = kWhole.rows.filter(r => r.kind === "card").map(r => r.key);
  const noted = d0.cards.filter(c => c.note).length;
  const swap = await S.replacePlaces(dir, { find: "kurier", replace: "przewoźnik" }, kWhole.rows.map(r => r.key));
  const dK = draftOf(dir);
  const keep = (d) => JSON.stringify(d.cards.map(c => [c.k, c.note]));
  check(inTitles(dK, rx("kurier", true)) === 0 && inBodies(dK, rx("kurier", true)) === 0 && inTitles(dK, rx("przewoźnik", true)) === 3
        && swap.did.places === 17 && keep(dK) === keep(d0) && noted > 0,
    "bk1j replacing `kurier` reaches the titles too (3) and the bodies and the facts, and leaves every card's keywords and notes exactly as they were ("
    + noted + " cards carry a note): " + swap.did.places + " places");
  await S.undoBulk(dir);
  check(same(bytes(dir), before0), "bk1k CONTROL: one undo puts the titles and bodies back byte for byte");

  /* ---- 2. REPLACE, AND TAKING IT BACK -------------------------------------------------------- */

  const before = bytes(dir);
  const all = f18.rows.map(r => r.key);
  const spared = rows18[0];
  const some = await S.replacePlaces(dir, { find: "18 zł", replace: "19 zł" }, all.filter(k => k !== spared.key));
  let d1 = draftOf(dir);
  check(some.did.places === 8 - spared.places.length && inBodies(d1, rx("18 zł", true)) + inFacts(d1, rx("18 zł", true)) === spared.places.length,
    "bk2a unticking one row leaves exactly that row's places: " + spared.places.length + " left of 8");
  check(d1.cards.find(c => c.id === spared.id).body.pl.includes("18 zł")
        && JSON.stringify(d1.cards.filter(c => !f18.rows.some(r => r.key === c.id)))
           === JSON.stringify(d0.cards.filter(c => !f18.rows.some(r => r.key === c.id))),
    "bk2b the unticked card and every card with no place are untouched");
  const back1 = await S.undoBulk(dir);
  check(same(bytes(dir), before) && back1.undone === true,
    "bk2c one undo puts the draft back byte for byte");
  const full = await S.replacePlaces(dir, { find: "18 zł", replace: "19 zł" }, all);
  d1 = draftOf(dir);
  check(inBodies(d1, rx("18 zł", true)) + inFacts(d1, rx("18 zł", true)) === 0
        && inBodies(d1, rx("19 zł", true)) + inFacts(d1, rx("19 zł", true)) === 8 && full.did.places === 8
        && full.did.cards === 3 && full.draft.facts === d1.facts,
    "bk2d all ticked: 0 of `18 zł` and 8 of `19 zł` in the draft, three cards and the facts, and the answer carries the draft");
  check(d1.hash !== d0.hash && d1.cards.length === 248, "bk2e the catalog's hash moved and no card was lost");
  await S.undoBulk(dir);
  check(same(bytes(dir), before), "bk2f the undo of the whole replacement is byte for byte too");
  /* C09 row 1: the answer says whether the quick facts were among the places, so the undo bar can say where they were */
  const cardsOnly = await S.replacePlaces(dir, { find: "18 zł", replace: "19 zł" }, all.filter(k => rows18.some(r => r.key === k)));
  check(full.did.facts === true && cardsOnly.did.facts === false && cardsOnly.did.cards === 3 && cardsOnly.did.places === 6,
    "bk2k a replace says whether the quick facts were among its places: " + full.did.facts + " with them, " + cardsOnly.did.facts
    + " with the three cards alone (" + cardsOnly.did.places + " places)");
  await S.undoBulk(dir);
  check(same(bytes(dir), before), "bk2l CONTROL: the cards-only replacement is taken back byte for byte too");
  const gone = await refusal(S.undoBulk(dir));
  check(!!gone && /no longer remembers this change/.test(gone.message), "bk2g CONTROL: a second undo has nothing to take back, and says so");
  await S.replacePlaces(dir, { find: "18 zł", replace: "19 zł" }, all);
  await S.saveCard(dir, spared.id, { k: "something typed after" });
  const afterEdit = bytes(dir);
  const late = await refusal(S.undoBulk(dir));
  check(!!late && same(bytes(dir), afterEdit),
    "bk2h CONTROL: an undo after another change is refused and the draft is left as it is");
  /* restore the baseline for the sections below */
  fs.writeFileSync(draftAt(dir), before);
  const lit = await S.replacePlaces(dir, { find: "18 zł", replace: "$& ($1) zł" }, all);
  d1 = draftOf(dir);
  check(inBodies(d1, /\$& \(\$1\) zł/g) === 6 && lit.did.places === 8,
    "bk2i the replacement is literal: `$&` and `$1` are written as typed");
  fs.writeFileSync(draftAt(dir), before);
  const nothing = await S.replacePlaces(dir, { find: "18 zł", replace: "x" }, []);
  check(nothing.refused === "no places" && same(bytes(dir), before),
    "bk2j nothing ticked writes nothing");
  /* the rows as found, then one ticked reply rewritten by somebody else: nothing is replaced, in that row or any other */
  {
    const seen = (await S.findPlaces(dir, { find: "18 zł" })).rows, prints = (rows) => Object.fromEntries(rows.map((r) => [r.key, r.print]));
    const moved = seen.find((r) => r.kind === "card"), lang0 = moved.places[0].lang;
    await S.saveCard(dir, moved.id, { body: { [lang0]: "Od dziś 18 zł, a za granicę 18 zł." } });
    const there = bytes(dir);
    const stale = await S.replacePlaces(dir, { find: "18 zł", replace: "19 zł", prints: prints(seen) }, seen.map((r) => r.key));
    const asWas = same(bytes(dir), there);
    const anew = (await S.findPlaces(dir, { find: "18 zł" })).rows;
    const went = await S.replacePlaces(dir, { find: "18 zł", replace: "19 zł", prints: prints(anew) }, anew.map((r) => r.key));
    check(stale.refused === "changed" && asWas && !!went.did && (await S.findPlaces(dir, { find: "18 zł" })).places === 0,
    "bk2p a replace whose ticked row holds other text than the preview showed is refused whole and writes nothing; over the rows found again it goes through: " + JSON.stringify({ refused: stale.refused, asWas, did: went.did && went.did.places }));
  }
  fs.writeFileSync(draftAt(dir), before);

  /* ---- 3. SEVERAL CARDS AT ONCE -------------------------------------------------------------- */

  const ids3 = d0.cards.slice(10, 13).map(c => c.id);
  const ret = await S.retireCards(dir, ids3);
  d1 = draftOf(dir);
  check(ret.did.cards === 3 && d1.cards.filter(c => c.retired === true).length === 3
        && ids3.every(id => d1.cards.find(c => c.id === id).retired === true),
    "bk3a retiring 3 ticked cards puts 3 flags in the draft: " + d1.cards.filter(c => c.retired).length);
  await S.undoBulk(dir);
  check(same(bytes(dir), before) && draftOf(dir).cards.every(c => !c.retired),
    "bk3b one undo takes all 3 flags off, byte for byte");
  /* W3e: an act that changes nothing writes nothing and says so, as the replace that finds no place does */
  await S.retireCards(dir, ids3);
  const retiredBytes = bytes(dir);
  const again = await S.retireCards(dir, ids3);
  check(again.refused === "no changes" && same(bytes(dir), retiredBytes) && again.did === undefined,
    "bk3h retiring cards that are all retired already writes nothing and answers refused, never a count of 0: " + JSON.stringify(again.refused));
  const mixed = await S.retireCards(dir, [ids3[0], d0.cards[20].id]);
  check(mixed.did && mixed.did.cards === 1 && draftOf(dir).cards.find(c => c.id === d0.cards[20].id).retired === true,
    "bk3i CONTROL: a list with one retired card and one not still retires the one, and counts one: " + JSON.stringify(mixed.did));
  fs.writeFileSync(draftAt(dir), before);
  const target = d0.tags.filter(t => t.kind === "shelf").find(t => t.id !== d0.cards[10].shelf).id;
  const mv = await S.moveCards(dir, ids3, target);
  d1 = draftOf(dir);
  check(mv.did.cards === ids3.filter(id => d0.cards.find(c => c.id === id).shelf !== target).length
        && ids3.every(id => d1.cards.find(c => c.id === id).shelf === target),
    "bk3c moving to a category files every ticked card there and no other: " + mv.did.cards + " moved");
  const mvBytes = bytes(dir);
  const mvAgain = await S.moveCards(dir, ids3, target);
  check(mvAgain.refused === "no changes" && same(bytes(dir), mvBytes) && mvAgain.did === undefined,
    "bk3j moving cards to the category they are all in already writes nothing and answers refused: " + JSON.stringify(mvAgain.refused));
  await S.undoBulk(dir);
  check(same(bytes(dir), before), "bk3k CONTROL: the undo is still the first move's, byte for byte, after the refused one");
  const noShelf = await refusal(S.moveCards(dir, ids3, "t-nowhere"));
  check(!!noShelf && same(bytes(dir), before), "bk3d CONTROL: a category the catalog lacks is refused and nothing is written");
  const unpubA = (await S.addCard(dir, target, "Temp 1", "Body 1.")).card.id;
  const unpubB = (await S.addCard(dir, target, "Temp 2", "Body 2.")).card.id;
  const unpubC = (await S.addCard(dir, target, "Temp 3", "Body 3.")).card.id;
  const unpub3 = [unpubA, unpubB, unpubC];
  const beforeDel = bytes(dir);
  const del = await S.deleteCards(dir, unpub3);
  d1 = draftOf(dir);
  check(del.did.cards === 3 && d1.cards.length === 248 && unpub3.every(id => !d1.cards.some(c => c.id === id)),
    "bk3e deleting 3 ticked cards takes exactly those: " + d1.cards.length + " left");
  await S.undoBulk(dir);
  check(same(bytes(dir), beforeDel) && draftOf(dir).cards.map(c => c.id).join() === JSON.parse(beforeDel.toString("utf8")).cards.map(c => c.id).join(),
    "bk3f one undo puts all 3 back, at their places, byte for byte");
  fs.writeFileSync(draftAt(dir), before);
  const miss = await refusal(S.retireCards(dir, [ids3[0], "c-not-a-card"]));
  check(!!miss && same(bytes(dir), before) && /c-not-a-card/.test(miss.message),
    "bk3g CONTROL: a list holding a card that is not there is refused whole, naming it, with nothing written");

  /* ---- 4. A NEW CARD'S ID IS RANDOM ---------------------------------------------------------- */

  const RANDOM = /^c-[0-9a-f]{32}$/;
  const shelf = d0.cards[0].shelf;
  const title = "Delivery, how much it costs and when it arrives";
  const add1 = await S.addCard(dir, shelf, title, "Body.");
  const add2 = await S.addCard(dir, shelf, title, "Body.");
  const dup = await S.duplicateCard(dir, d0.cards[3].id);
  check(RANDOM.test(add1.card.id) && RANDOM.test(add2.card.id) && add1.card.id !== add2.card.id && RANDOM.test(dup.card.id),
    "bk4a a card made on the screen and a duplicate each get a random id of the shape c- and 32 hex: " + add1.card.id);
  check(!/deliver|how-much/.test(add1.card.id) && !dup.card.id.includes(d0.cards[3].id.slice(2, 12)),
    "bk4b the id does not contain its title's slug, the original's id, or any word");
  fs.writeFileSync(draftAt(dir), before);
  const F = await (await import("../src/engine.mjs")).format();
  check(F.cardId(title) !== add1.card.id && d0.cards.every(c => F.idOk(c.id)),
    "bk4c CONTROL: the title's own slug (the pinned format's cardId) is a different string, and the sample's old ids are still ids of the format");

  /* ---- 5. THE EXPORT ------------------------------------------------------------------------- */

  const out = path.join(SCRATCH, "sheet");
  const ex = await S.exportCards(dir, null, out);
  const macros = path.join(out, "macros.csv");
  const grid = csvRows(fs.readFileSync(macros, "utf8"), ",");
  const head = grid[0];
  check(ex.cards === 248 && head[0] === "id" && grid.length === 249 && ex.files.length === 3 && ex.files.every(f => fs.existsSync(f)),
    "bk5a the export is three files, `id` first, a row for each of the 248 cards: " + head.slice(0, 3).join(","));
  /* ---- 6. EXPORTING THE TICKED CARDS --------------------------------------------------------- */

  const pick = [d0.cards[40].id, d0.cards[7].id, d0.cards[200].id];
  const part = path.join(SCRATCH, "part");
  const px = await S.exportCards(dir, pick, part);
  const pg = csvRows(fs.readFileSync(path.join(part, "macros.csv"), "utf8"), ",");
  check(px.cards === 3 && pg.length === 4 && pg.slice(1).map(r => r[0]).join() === [d0.cards[7].id, d0.cards[40].id, d0.cards[200].id].join()
        && pg[0][0] === "id",
    "bk6a the ticked cards alone, in the draft's order, `id` first: " + pg.slice(1).map(r => r[0]).join(","));
  const catsAll = csvRows(fs.readFileSync(path.join(part, "categories.csv"), "utf8"), ",").length;
  check(catsAll === d0.tags.filter(t => t.kind === "shelf").length + 1, "bk6b the categories file is whole either way: " + catsAll + " lines");
  const unk = await refusal(S.exportCards(dir, ["c-not-a-card"], part));
  check(!!unk, "bk6c CONTROL: a card that is not there is refused");
  const back = await importCsv({ file: path.join(part, "macros.csv") });
  check(back.catalog.cards.map(c => c.id).sort().join() === pick.slice().sort().join(),
    "bk6d the importer reads the partial export back with the same three ids");
  await S.retireCards(dir, [pick[0]]);
  const mixedOut = await S.exportCards(dir, pick, path.join(SCRATCH, "mixed-out"));
  const sheetAt = path.join(part, "macros.csv"), sheetWas = fs.readFileSync(sheetAt);
  const only = await refusal(S.exportCards(dir, [pick[0]], part));
  check(mixedOut.cards === 2 && mixedOut.left === 1 && !!only && /Only retired replies are selected/.test(only.message)
      && same(fs.readFileSync(sheetAt), sheetWas),
    "bk6f a retired reply is left out and counted, and an export of retired replies alone is refused with the earlier sheet as it was: "
    + JSON.stringify([mixedOut.cards, mixedOut.left, only && only.message]));
  fs.writeFileSync(draftAt(dir), before);
  const idless = path.join(SCRATCH, "idless.csv");
  fs.writeFileSync(idless, csvOf([["title_en", "body_en", "category"], ["Hello there", "Body", "general"]]));
  const old = await importCsv({ file: idless });
  const minted = await importCsv({ file: idless, mintId: () => "c-" + "a".repeat(32) });
  check(old.catalog.cards[0].id === "c-general-hello-there" && minted.catalog.cards[0].id === "c-" + "a".repeat(32),
    "bk6e CONTROL: the importer still mints from the title where no mint is handed it (the command line): " + old.catalog.cards[0].id);

  /* what a person sees of a text: no marker of a step or an alternative, and a form's words but never its variable's name */
  {
    const q = await S.newProject(root, "Sight", [{ code: "en" }]);
    const sh = (await S.addTag(q.dir, "shelf", { en: "Moorings" })).tag.id;
    const steps = (await S.addCard(q.dir, sh, "Steps", "x")).card.id;
    await S.saveCard(q.dir, steps, { replies: { shape: "steps", blocks: [{ label: {}, text: { en: "Take one step." } }, { label: {}, text: { en: "Stop." } }] } });
    const alts = (await S.addCard(q.dir, sh, "Choices", "x")).card.id;
    await S.saveCard(q.dir, alts, { replies: { shape: "alts", blocks: [{ label: { en: "One step" }, text: { en: "Alt text." } },
      { label: {}, text: { en: "Two." } }] } });
    const forms = (await S.addCard(q.dir, sh, "Forms", "Dear {NAME_VOCATIVE:Sir|Madam}, you have {GENDER:been able|been able to} go.")).card.id;
    const plainMark = (await S.addCard(q.dir, sh, "Plain", "Mind the step.")).card.id;
    const count = async (find, o) => (await S.findPlaces(q.dir, Object.assign({ find }, o))).places;
    const seen = { step: await count("step"), alt: await count("alt"), sir: await count("Sir"), able: await count("able"),
      gender: await count("GENDER"), name: await count("NAME_VOCATIVE", { whole: false }), across: await count("Sir|Madam", { whole: false }),
      token: await count("{NAME_VOCATIVE:Sir|Madam}", { whole: false }) };
    check(JSON.stringify(seen) === JSON.stringify({ step: 3, alt: 1, sir: 1, able: 2, gender: 0, name: 0, across: 0, token: 1 }),
      "bk7a a marker line is no place, its label is; a form's words are, its variable's name and its bars are not: " + JSON.stringify(seen));
    const found = await S.findPlaces(q.dir, { find: "step" });
    await S.replacePlaces(q.dir, { find: "step", replace: "stage" }, found.rows.map((r) => r.key));
    const sir = await S.findPlaces(q.dir, { find: "Sir" });
    await S.replacePlaces(q.dir, { find: "Sir", replace: "Friend" }, sir.rows.map((r) => r.key));
    const d = draftOf(q.dir), body = (id) => d.cards.find((c) => c.id === id).body.en;
    check(body(steps) === "[step]\nTake one stage.\n\n[step]\nStop." && body(alts).indexOf("[alt:One stage]") === 0
      && body(forms).indexOf("{NAME_VOCATIVE:Friend|Madam}") >= 0 && body(plainMark) === "Mind the stage.",
      "bk7b and a replace keeps the markers, replacing in the labels and forms: " + JSON.stringify([body(steps), body(alts), body(forms)]));
    /* a replacement holding "]" would end a marker early: a label is no place for it, the text under it still is */
    await S.saveCard(q.dir, alts, { replies: { shape: "alts", blocks: [{ label: { en: "One stage" }, text: { en: "The stage." } },
      { label: {}, text: { en: "Two." } }] } });
    const tight = await S.findPlaces(q.dir, { find: "stage", replace: "st]age" });
    await S.replacePlaces(q.dir, { find: "stage", replace: "st]age" }, tight.rows.map((r) => r.key));
    const cut = draftOf(q.dir).cards.find((c) => c.id === alts).body.en;
    check(cut.indexOf("[alt:One stage]\nThe st]age.") === 0 && tight.places === (await S.findPlaces(q.dir, { find: "st]age" })).places,
      "bk7c a replacement holding a closing bracket leaves a label alone, and the rows found count only what will change: " + JSON.stringify([cut, tight.places]));
  }

  /* ---- 8. A CUT IS SAID TO THE PAGE, which fades the end it falls on ------------------------- */
  {
    const long = "Words before the place, enough of them to run past the window on this side. Zzyzx. Words after the place, enough of them to run past it too.";
    await S.saveCard(dir, d0.cards[0].id, { body: { en: long } });
    const found = (await S.findPlaces(dir, { find: "Zzyzx" })).rows;
    await S.replacePlaces(dir, { find: "Zzyzx", replace: "Qqq" }, found.map((r) => r.key));
    const spot = (await S.changesSince(dir)).list.filter((e) => e.did && e.did.find === "Zzyzx")[0].did.spots[0];
    const flags = [found[0].places[0].preCut, found[0].places[0].postCut, spot.preCut, spot.postCut];
    check(flags.every((x) => x === true), "bk8 a preview's place and a listed change's place each say which side of their words was cut: " + JSON.stringify(flags));
  }

  process.stdout.write("\nbulk  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  if (asserted !== EXPECTED) {
    process.stderr.write("bulk  expected " + EXPECTED + " assertions, ran " + asserted + "\n");
    failed++;
  }
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "bulk");
  else process.stdout.write("bulk  kept " + SCRATCH + "\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write("bulk  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
