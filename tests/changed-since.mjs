/* WHAT HAS CHANGED SINCE THE LAST PUBLISHED EDITION, ENTRY BY ENTRY: THE READ DOOR.
 *
 *     node tests/changed-since.mjs [--keep]
 *
 * The card, intent and category editors are windows in the desk's own stack, and Studio keeps
 * saving a draft as it is typed, so the amber mark in an editor and the count on the one button mean "changed since the last
 * published revision", not "unsaved". Nothing in Studio gave that per entry: the Publishing strip's comparator (stripFor)
 * answers it for cards, reachable only through publishPlan, and the Changes journal counts. src/studio.mjs changedSince(dir)
 * is the door: the cards, intents and categories whose draft differs from the last edition, by the comparator the strip reads
 * its cards by, so the strip, the Changes list and the mark cannot disagree.
 *
 *   cds1  before a first edition every entry is new: each live card, intent and category, and the strip's `first` says the same
 *   cds2  right after a publish nothing has changed, and a draft that differs from its edition only by dates is no change
 *   cds3  THE BYTE ORACLE: against an edition then edits (a changed card, a new one, an unchanged one, a retired one, a
 *         changed intent, a deleted one, a new category, a changed category) the answer is byte for byte the one a second
 *         implementation reads out of the two files, which knows nothing of src/studio.mjs
 *   cds4  an unchanged card, an unchanged intent and an unchanged category are not named
 *   cds5  the cards the door names as new or changed are the ones the Publishing strip counts as new or changed
 *   cds6  a publish turns every entry back to as it was
 *   cds7  a folder that holds no catalog is refused with the module's own sentence, and the draft's file is left untouched
 *   cds8  every leg ran
 *
 * Every word in the fixtures is invented. Node only, no window, no network. Exit 0 when every check holds, 1 when any fails.
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs): the card comparator taken out
 * (cds-card-same) reddens cds3a; a first edition read against the draft itself (cds-first), cds1; the tag comparator
 * (cds-tag-same), cds3a; a tag and a card gone from the draft left out (cds-gone-tag, cds-gone-card), cds3a. ETIUDA_PLANTS=off skips them and counts each.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as Engine from "../src/engine.mjs";
import { DRAFT_FILE } from "../src/publish.mjs";
import { publishAt } from "./plain-publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "changed-since");
const EXPECTED = 20;
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
function skip(line) { skipped++; process.stdout.write("  skip " + line + "\n"); }
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8").replace(/^﻿/, ""));
const J = JSON.stringify;

/* THE SECOND IMPLEMENTATION. It reads the draft and the last archived edition as files and classifies each entry by the
   engine's canonical form with the date left out, as the rule is worded in src/dated.mjs and the strip's header: "n" new
   since, "c" changed, "r" live in the edition and retired or gone here, and nothing for an entry as it was. */
function oracle(F, draftFile, archiveDir) {
  const draft = readJson(draftFile);
  const eds = fs.existsSync(archiveDir) ? fs.readdirSync(archiveDir).filter((n) => fs.statSync(path.join(archiveDir, n)).isDirectory()).sort() : [];
  const base = eds.length ? readJson(path.join(archiveDir, eds[eds.length - 1], "catalog.ec")) : null;
  const bare = (x) => { const o = Object.assign({}, x); delete o.changedAt; return F.canonical(o); };
  const live = (c) => !!c && !c.retired;
  const out = { first: !base, edition: eds.length ? eds[eds.length - 1] : "", cards: [], intents: [], categories: [], counts: { n: 0, c: 0, r: 0 } };
  const push = (list, id, k) => { list.push({ id, k }); out.counts[k]++; };
  const wasCards = new Map(((base && base.cards) || []).map((c) => [c.id, c]));
  (draft.cards || []).forEach((c) => {
    const w = wasCards.get(c.id);
    const k = !live(c) ? (live(w) ? "r" : null) : !base || !live(w) ? "n" : bare(w) === bare(c) ? null : "c";
    if (k) push(out.cards, c.id, k);
  });
  const ids = new Set((draft.cards || []).map((c) => c.id));
  wasCards.forEach((w, id) => { if (!ids.has(id) && live(w)) push(out.cards, id, "r"); });
  const wasTags = new Map(((base && base.tags) || []).map((t) => [t.id, t]));
  const into = (t, k) => push(t.kind === "request" ? out.intents : out.categories, t.id, k);
  (draft.tags || []).forEach((t) => {
    const w = wasTags.get(t.id);
    if (!base || !w) into(t, "n");
    else if (bare(w) !== bare(t)) into(t, "c");
  });
  const tids = new Set((draft.tags || []).map((t) => t.id));
  wasTags.forEach((w, id) => { if (!tids.has(id)) into(w, "r"); });
  return out;
}
const core = (a) => J({ first: a.first, edition: a.edition, cards: a.cards, intents: a.intents, categories: a.categories, counts: a.counts });

async function main(argv) {
  clearScratch(SCRATCH);
  const S = await import("../src/studio.mjs");
  const F = await Engine.format();
  const root = path.join(SCRATCH, "projects"), share = path.join(SCRATCH, "share");
  fs.mkdirSync(root, { recursive: true }); fs.mkdirSync(share, { recursive: true });
  const made = await S.newProject(root, "Quay desk", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const dir = made.dir;
  const file = path.join(dir, DRAFT_FILE), archive = path.join(dir, "archive");
  let clock = 0;
  /* The share is the catalog's own place, named first as the product names it (tests/plain-publish.mjs), since publishProject takes no
     folder. Was: const publish = async (notes) => { clock++; return S.publishProject(dir, { folder: share, notes, now: ... }); }; */
  const publish = async (notes) => { clock++; return publishAt(S, dir, share, { notes, now: "2026-11-0" + clock + "T09:00:00.000Z" }); };
  const door = () => S.changedSince(dir);
  const want = () => oracle(F, file, archive);

  const fees = (await S.addTag(dir, "shelf", { en: "Quay fees", pl: "Opłaty portowe" })).tag.id;
  const tides = (await S.addTag(dir, "shelf", { en: "Tide tables", pl: "Tabele pływów" })).tag.id;
  const berth = (await S.addTag(dir, "request", { en: "asking about a berth", pl: "pytaniem o miejsce" })).tag.id;
  const tide = (await S.addTag(dir, "request", { en: "asking about the tide", pl: "pytaniem o pływ" })).tag.id;
  const card = {};
  for (const w of ["Anchor", "Buoy", "Cleat", "Davit", "Eaves"])
    card[w] = (await S.addCard(dir, fees, w, "The " + w.toLowerCase() + " answer, in full.")).card.id;
  await S.saveCard(dir, card.Anchor, { requests: [berth] });

  /* ---- cds1: before a first edition every entry is new ---- */
  const first = await door().catch((e) => ({ error: String(e && e.message || e) }));
  const plan1 = await S.publishPlan(dir, { folder: share });
  check(!first.error && first.first === true && first.edition === ""
    && J(first.cards.map((e) => e.k)) === J(["n", "n", "n", "n", "n"]) && first.cards.map((e) => e.id).join() === Object.values(card).join()
    && J(first.intents.map((e) => e.k)) === J(["n", "n"]) && J(first.categories.map((e) => e.k)) === J(["n", "n"])
    && J(first.counts) === J({ n: 9, c: 0, r: 0 }) && plan1.strip.first === true,
    "cds1 before a first edition every card, intent and category is new, and the strip says first as well: " + J(first));

  const ed1 = await publish("one");

  /* ---- cds2: right after a publish nothing has changed; a date alone is no change ---- */
  const none = await door();
  check(none.first === false && none.edition !== "" && none.cards.length === 0 && none.intents.length === 0
    && none.categories.length === 0 && J(none.counts) === J({ n: 0, c: 0, r: 0 }),
    "cds2a right after a publish nothing has changed: " + J(none));
  const noneRow = await S.rowFacts(dir);
  check(none.total === 0 && noneRow.changes === 0,
    "cds2c and the count of changes to publish is nought, in the door and in a listed catalog's row: " + J([none.total, noneRow.changes]));
  const kept = fs.readFileSync(file);
  const shifted = readJson(file);
  shifted.cards.forEach((c) => { c.changedAt = "2026-01-02T03:04:05.000Z"; });
  shifted.tags.forEach((t) => { t.changedAt = "2026-01-02T03:04:05.000Z"; });
  delete shifted.hash; shifted.hash = F.contentHash(shifted);
  fs.writeFileSync(file, JSON.stringify(shifted, null, 1) + "\n", "utf8");
  const dated = await door();
  fs.writeFileSync(file, kept);
  check(dated.counts.n + dated.counts.c + dated.counts.r === 0,
    "cds2b a draft that differs from its edition only by dates is no change: " + J(dated.counts));

  /* ---- cds3: edits after the edition, then the byte oracle ---- */
  await S.saveCard(dir, card.Anchor, { body: { en: "The anchor answer, reworded by the author." } });   /* a changed card */
  const dock = (await S.addCard(dir, fees, "Dock", "The dock answer, in full.")).card.id;                  /* a new card */
  await S.retireCard(dir, card.Cleat);                                                                    /* live there, retired here */
  /* A published card cannot be removed via deleteCard; the draft file is written directly to simulate a card gone from the draft as if edited on another computer or before the rule. */
  const draftEaves = readJson(file);
  draftEaves.cards = draftEaves.cards.filter((c) => c.id !== card.Eaves);
  fs.writeFileSync(file, JSON.stringify(draftEaves, null, 1) + "\n", "utf8");
  await S.renameTag(dir, berth, { en: "asking about a berth change" });                                   /* a changed intent */
  await S.deleteTag(dir, tide);                                                                           /* an intent gone since */
  const wharf = (await S.addTag(dir, "shelf", { en: "Wharf notes", pl: "Uwagi o nabrzeżu" })).tag.id;      /* a new category */
  await S.saveTag(dir, tides, { hue: Engine.catLooks().offered.hues[3].slot });                           /* a changed category */
  const got = await door();
  const exp = want();
  check(core(got) === core(exp),
    "cds3a the door's answer is byte for byte what a second implementation reads out of the draft's file and the edition's: "
    + J(got) + " against " + J(exp));
  const idsOf = (a) => a.map((e) => e.id + ":" + e.k).join();
  check(idsOf(got.cards) === [card.Anchor + ":c", card.Cleat + ":r", dock + ":n", card.Eaves + ":r"].join()
    && idsOf(got.intents) === [berth + ":c", tide + ":r"].join() && idsOf(got.categories) === [tides + ":c", wharf + ":n"].join(),
    "cds3b the entries are the ones the edits made, in the draft's order and then the gone ones: " + idsOf(got.cards) + " | "
    + idsOf(got.intents) + " | " + idsOf(got.categories));
  check(J(got.counts) === J({ n: 2, c: 3, r: 3 }) && got.first === false && got.edition === exp.edition && got.edition !== "",
    "cds3c with the counts of new, changed and gone, and the edition they are read against: " + J(got.counts) + " " + got.edition);

  const row = await S.rowFacts(dir);
  check(got.total === 8 && row.changes === 8,
    "cds3d one count of changes to publish, the entries named, said by the door and by a listed catalog's row alike: " + J([got.total, row.changes]));

  /* ---- cds4: what was not touched is not named ---- */
  const named = new Set(got.cards.concat(got.intents, got.categories).map((e) => e.id));
  check(!named.has(card.Buoy) && !named.has(card.Davit) && !named.has(fees),
    "cds4 an unchanged card (two), and an unchanged category, are not named: " + J(Array.from(named)));

  /* ---- cds5: the strip's cards are the door's cards ---- */
  const plan5 = await S.publishPlan(dir, { folder: share });
  const stripKinds = plan5.strip.groups.flatMap((g) => g.cards);
  const stripNC = stripKinds.filter((k) => k === "n" || k === "c").length;
  const doorNC = got.cards.filter((e) => e.k === "n" || e.k === "c").length;
  const stripR = stripKinds.filter((k) => k === "r").length;
  check(stripNC === doorNC && stripNC === 2 && stripR === got.cards.filter((e) => e.k === "r").length,
    "cds5 the cards the door names as new or changed are the strip's new and changed (" + stripNC + " and " + doorNC + "), and its retired the door's gone: "
    + J(stripKinds));

  /* ---- cds6: a publish puts every entry back ---- */
  await publish("two");
  const after = await door();
  check(after.cards.length + after.intents.length + after.categories.length === 0 && core(after) === core(want()),
    "cds6 a publish turns every entry back to as it was, and the oracle agrees: " + J(after.counts));

  /* ---- cds9: what no entry names is counted too: the replies' order, and a part beside the replies ---- */
  const moved = readJson(file);
  moved.cards.reverse();
  moved.variables = [{ name: "Berth", label: { en: "Berth" } }];
  delete moved.hash; moved.hash = F.contentHash(moved);
  fs.writeFileSync(file, JSON.stringify(moved, null, 1) + "\n", "utf8");
  const unnamed = await door(), unnamedRow = await S.rowFacts(dir);
  check(unnamed.cards.length === 0 && unnamed.total === 2 && unnamedRow.changes === 2,
    "cds9 a new order of replies and a new variable are one change to publish each, so nought means publishing changes nothing: "
    + J([unnamed.total, unnamedRow.changes]));

  /* ---- cds7: no catalog, no answer ---- */
  const bytes = fs.readFileSync(file);
  const stray = path.join(SCRATCH, "no-catalog-here");
  fs.mkdirSync(stray, { recursive: true });
  let refused = "";
  try { await S.changedSince(stray); } catch (e) { refused = String((e && e.message) || e); }
  check(/no catalog in/.test(refused) && Buffer.compare(bytes, fs.readFileSync(file)) === 0,
    "cds7 a folder with no catalog is refused with the module's sentence, and the draft's file is untouched: " + refused);

  copyPlants({
    root: ROOT, self: SELF, label: "changed-since", onlyVar: "CHANGED_SINCE_ONLY", check, skip,
    plants: [
      { mark: "cds-card-same", leg: "cds3a", rel: "src/studio.mjs", line: 'const cardKind = (c, w, base, same) => (!liveCard(c) ? (liveCard(w) ? "r" : null) : !base || !liveCard(w) ? "n" : "u");' },
      { mark: "cds-first", leg: "cds1", rel: "src/studio.mjs", line: "  let base = draft;" },
      { mark: "cds-tag-same", leg: "cds3a", rel: "src/studio.mjs", line: '    const k = !w ? "n" : "u";' },
      { mark: "cds-gone-tag", leg: "cds3a", rel: "src/studio.mjs", line: "  void 0;" },
      { mark: "cds-gone-card", leg: "cds3a", rel: "src/studio.mjs", line: "  void 0;" },
    ],
  });

  check(asserted + skipped + 1 === EXPECTED,
    "cds8 every leg ran: " + (asserted + skipped + 1) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
  process.stdout.write("changed-since: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)"
    + (PLANTS_OFF ? " (ETIUDA_PLANTS=off)" : "") + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "changed-since");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stdout.write("  FAIL tests/changed-since.mjs threw: " + (e && e.stack || e) + "\n");
  process.exit(1);
});
