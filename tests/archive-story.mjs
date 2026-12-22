/* WHAT EACH REVISION CHANGED, WHO PUBLISHED IT, AND WHAT A RESTORE MAY REPLACE: node tests/archive-story.mjs [--keep]
 *
 * gate-kind: node
 *
 *   as1  the list answers from the reports, and each revision's story is told once and kept beside it
 *   as2  a summary that is missing, damaged or about another file is made again; a catalog that does not read is said as lost, and the
 *        next revision is compared with the one before it
 *   as3  the published-by name: the report's own, the signing key's for another computer's revision, none where there is neither
 *   as4  a restore replaces only the draft the page showed: one another Studio wrote since is refused with that draft, nothing written
 *   as5  the restore's Undo by its number: at once while nothing came after, refused with the count where something did, and with the yes
 *        for a smaller count than there is
 *   as6  one reply's text: a deleted reply comes back as itself in its category, in No category where that is gone, with the scenarios that
 *        stand; a retired one stays retired; each with its Undo
 *   as7  an archive that cannot be read is said; a summary never travels with the catalog
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import * as Pub from "../src/publish.mjs";
import { makePair, signCatalog } from "../src/sign.mjs";
import { SUMMARY_FILE } from "../src/revision-story.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { buildProject } from "./card-life-fixture.mjs";

const SELF = fileURLToPath(import.meta.url), ROOT = path.resolve(path.dirname(SELF), "..");
const SCRATCH = path.join(ROOT, "scratch", "archive-story"), KEEP = process.argv.includes("--keep");
const Travel = createRequire(import.meta.url)("../src/catalog-travel.cjs");
let checks = 0, fails = 0;
const check = (ok, line, detail) => { checks++; if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + line + (ok || detail === undefined ? "" : ": " + JSON.stringify(detail).slice(0, 1500)) + "\n"); };
const readJson = (at) => JSON.parse(fs.readFileSync(at, "utf8"));
const refusal = async (f) => { try { await f(); return null; } catch (e) { return (e && e.said && e.said.frame) || String(e && e.message); } };

clearScratch(SCRATCH);
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const { dir, ids, published } = await buildProject(root);
const draftAt = path.join(dir, "draft.json"), draft = () => readJson(draftAt), bytes = () => fs.readFileSync(draftAt), same = (a, b) => Buffer.compare(a, b) === 0;
const reply = (id) => draft().cards.find((c) => c.id === id) || null;
const sumAt = (rev) => path.join(dir, "archive", published[rev], SUMMARY_FILE);
const tellAll = async () => { const s = await S.archiveStory(dir); const out = { story: Object.assign({}, s.story), lost: s.lost.slice(), made: [] };
  for (const e of s.left) { const r = await S.archiveStory(dir, e); Object.assign(out.story, r.story); out.lost.push(...r.lost.filter((x) => !out.lost.includes(x))); out.made.push(e); } return out; };
const how = (story, rev, id) => { const it = ((story[published[rev]] || {}).items || []).find((x) => x.id === id); return it ? it.how : ""; };

/* ---- as1 ---- */
{
  const t = S.archiveTimeline(dir), first = await S.archiveStory(dir);
  check(t.editions.length === 14 && t.editions.every((e) => e.rev && !e.lost && !e.by) && first.left.length === 14 && first.left[0] === published[14],
    "as1a the list answers with every revision, and says which stories are still to be read, the newest first", first.left);
  const all = await tellAll(), s = all.story;
  const four = s[published[4]].items.find((x) => x.id === ids.bravo), nine = s[published[9]].items.find((x) => x.id === ids.bravo);
  check(s[published[1]].first === true && s[published[1]].items.length === 4 && how(s, 1, ids.alpha) === "new" && !s[published[2]].first,
    "as1b the first revision's story holds each of its replies as new", s[published[1]]);
  check(four.how === "changed" && four.was.title.en === "Bravo" && four.title.en === "Bravo, shorter" && !four.was.body && nine.was.body.en === "The bravo answer, in full."
    && nine.body.en === "The bravo answer, now with a price." && nine.body.pl === nine.was.body.pl && s[published[9]].names[nine.shelf].pl === "Ogolne",
    "as1c a changed reply is told with its words before and after in every language, and its category by name", { four, nine });
  check(how(s, 6, ids.alpha) === "gone" && how(s, 11, ids.alpha) === "back" && how(s, 13, ids.charlie) === "gone" && how(s, 5, ids.alpha) === "",
    "as1d a reply retired, and one in use again, are told as that");
  const again = await S.archiveStory(dir);
  check(again.left.length === 0 && Object.keys(again.story).length === 14 && JSON.stringify(again.story[published[9]]) === JSON.stringify(s[published[9]]),
    "as1e told once, all of it is read back from beside the revisions");
  const pair = await S.diffEditions(dir, published[4], published[9]), to = await S.diffEditions(dir, published[14], "draft");
  check(pair.a === published[4] && pair.items.some((x) => x.id === ids.bravo && x.was.body) && pair.items.some((x) => x.id === ids.alpha && x.how === "gone") && to.items.length === 0,
    "as1f two revisions compared, and one with the draft, are told in the same shape", pair.items.map((x) => [x.id, x.how]));
}
/* ---- as2 ---- */
{
  const was = fs.readFileSync(sumAt(9), "utf8");
  fs.rmSync(sumAt(5)); fs.writeFileSync(sumAt(9), was.slice(0, 200));
  const doc = readJson(sumAt(11)); doc.items.forEach((x) => { x.title = "not words"; }); fs.writeFileSync(sumAt(11), JSON.stringify(doc));
  const s = await S.archiveStory(dir);
  check(s.left.join() === [published[11], published[9], published[5]].join(), "as2a a summary missing, cut short or of another shape is asked for again", s.left);
  await tellAll();
  check(fs.readFileSync(sumAt(9), "utf8") === was && how((await S.archiveStory(dir)).story, 11, ids.alpha) === "back", "as2b and is made again as it was");
  const cat = path.join(dir, "archive", published[7], "catalog.ec"), held = fs.readFileSync(cat);
  const moved = JSON.parse(held.toString("utf8")); moved.cards.find((c) => c.id === ids.delta).body.en = "Told by the revision itself."; fs.writeFileSync(cat, JSON.stringify(moved));
  const m = await S.archiveStory(dir);
  check(m.left.join() === [published[8], published[7]].join() && (await tellAll()).story[published[7]].items[0].body.en === "Told by the revision itself.",
    "as2c a catalog that is not the one the summary was read from is read again, and so is the revision after it", m.left);
  fs.writeFileSync(cat, held.subarray(0, 300));
  const d = await tellAll(), d2 = await S.archiveStory(dir);
  check(d.lost.join() === published[7] && d.story[published[8]] && d2.left.length === 0 && d2.lost.join() === published[7],
    "as2d a catalog that does not read is lost, said once and not read at every visit", { lost: d.lost, left: d2.left });
  fs.rmSync(cat);
  const gone = S.archiveTimeline(dir).editions.find((e) => e.edition === published[7]), g = await tellAll();
  check(gone.lost === true && gone.rev === 7 && g.lost.join() === published[7] && g.story[published[8]].items.find((x) => x.id === ids.delta).was.body.en === "The delta answer, revision 6.",
    "as2e where its file is gone the row says so, and the next revision is compared with the one before it");
  fs.writeFileSync(cat, held); await tellAll();
}
/* ---- as3 ---- */
{
  await S.saveCard(dir, ids.delta, { body: { en: "Published with a name." } });
  const named = await Pub.publishFull({ project: dir, now: "2026-09-26T10:00:00.000Z", by: " Iga Nowak " });
  const row = (e, o) => S.archiveTimeline(dir, o).editions.find((x) => x.edition === e || x.rev === e);
  check(row(named.edition).by === "Iga Nowak" && readJson(path.join(dir, "archive", named.edition, "report.json")).by === "Iga Nowak" && !/Iga/.test(fs.readFileSync(path.join(dir, "archive", named.edition, "catalog.ec"), "utf8")),
    "as3a a publish keeps the person's name in the revision's report, and the desks' catalog says nothing of it");
  check(row(14).by === undefined, "as3b a revision published with no name says none");
  const kept = async (rev, date, pair) => { const doc = readJson(path.join(dir, "archive", named.edition, "catalog.ec")); doc.rev = rev; doc.date = date; delete doc.sig;
    doc.cards.find((c) => c.id === ids.delta).body.en = "From another computer, " + rev + ".";
    const F = await (await import("../src/engine.mjs")).format(); delete doc.hash; doc.hash = F.contentHash(doc);
    const out = pair ? await signCatalog(doc, { privateKey: crypto.createPrivateKey({ key: Buffer.from(pair.der, "hex"), format: "der", type: "pkcs8" }), keyId: pair.keyId }) : doc, at = path.join(SCRATCH, "team", "c.ec");
    fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at, JSON.stringify(out));
    Pub.newerHeld(dir, readJson(path.join(dir, "project.json")), { ecAt: at, id: doc.id, leadPub: pair ? pair.public : "" }); };
  const lead = await makePair();
  await kept(20, "2026-10-01", null);
  await kept(21, "2026-10-02", lead);
  const signers = { [lead.keyId]: "Hania Wrona" };
  check(row(21, { signers }).elsewhere === true && row(21, { signers }).by === "Hania Wrona" && row(21, {}).by === undefined && row(20, { signers }).elsewhere === true && row(20, { signers }).by === undefined,
    "as3c another computer's revision is by the person its key belongs to; unsigned, or by a key no one is known for, it says nothing", S.archiveTimeline(dir, { signers }).editions.slice(-3));
}
/* ---- as4, as5 ---- */
{
  await tellAll();
  const shown = draft(), before = bytes();
  await S.saveCard(dir, ids.bravo, { note: { en: "Written by the other Studio." } });
  const other = bytes(), no = await S.restoreEdition(dir, published[4], shown);
  check(no.refused === "changed" && same(other, bytes()) && no.draft.cards.find((c) => c.id === ids.bravo).note.en === "Written by the other Studio.",
    "as4a a draft another Studio wrote since is not replaced: nothing is written, and the answer is the draft as it is", no.refused);
  const seen = no.draft, yes = await S.restoreEdition(dir, published[4], seen);
  check(!yes.refused && yes.n > 0 && reply(ids.bravo).title.en === "Bravo, shorter", "as4b asked again over that draft, it is restored, one change with its number", yes.refused);
  const back = await S.undoChange(dir, yes.n);
  check(!back.refused && JSON.stringify(draft().cards) === JSON.stringify(seen.cards), "as5a its Undo at once puts the draft back", back.refused);
  const r = await S.restoreEdition(dir, published[4], draft());
  await S.saveCard(dir, ids.alpha, { body: { en: "Typed after the restore." } });
  const held = bytes(), asks = await S.undoChange(dir, r.n);
  check(asks.refused === "later" && asks.later === 1 && same(held, bytes()), "as5b with a change after it the Undo is refused with the count, nothing written", asks);
  await S.addCard(dir, reply(ids.alpha).shelf, "One more", "Later still.");
  const more = bytes(), few = await S.undoChange(dir, r.n, null, { later: 1 });
  check(few.refused === "later" && few.later === 2 && same(more, bytes()), "as5c a yes given for one change does not drop two", few);
  const done = await S.undoChange(dir, r.n, null, { later: 2 });
  check(!done.refused && JSON.stringify(draft().cards) === JSON.stringify(seen.cards), "as5d with the yes for both the draft is as before the restore", done.refused);
  void before;
}
/* ---- as6 ---- */
{
  const strike = (f) => { const d = draft(); f(d); fs.writeFileSync(draftAt, JSON.stringify(d, null, 1)); };
  const shelf = reply(ids.bravo).shelf, scen = (await S.addTag(dir, "request", { en: "a price" })).tag.id, gone = (await S.addTag(dir, "request", { en: "a visit" })).tag.id;
  await S.saveCard(dir, ids.bravo, { requests: [scen, gone] });
  const e = (await Pub.publishFull({ project: dir, now: "2026-10-05T10:00:00.000Z" })).edition;
  await S.deleteTags(dir, [gone]).catch(() => S.deleteTag(dir, gone));
  strike((d) => { d.tags = d.tags.filter((t) => t.id !== gone); d.cards = d.cards.filter((c) => c.id !== ids.bravo); });
  const without = bytes(), place = () => draft().cards.map((c) => c.id).indexOf(ids.bravo);
  const no = await S.restoreText(dir, ids.bravo, e, { id: ids.bravo });
  check(no.refused === "changed" && same(without, bytes()), "as6a a reply the page still showed and the draft no longer holds is not restored unsaid", no.refused);
  const r = await S.restoreText(dir, ids.bravo, e, null);
  check(!r.refused && r.n > 0 && reply(ids.bravo).id === ids.bravo && reply(ids.bravo).shelf === shelf && reply(ids.bravo).requests.join() === scen && place() === 1
    && reply(ids.bravo).body.en === "The bravo answer, now with a price.", "as6b a deleted reply comes back as itself, in its category and its place, with the scenario that stands", reply(ids.bravo));
  const u = await S.undoChange(dir, r.n);
  check(!u.refused && reply(ids.bravo) === null && same(Buffer.from(JSON.stringify(draft().cards)), Buffer.from(JSON.stringify(JSON.parse(without.toString("utf8")).cards))), "as6c its Undo takes it out again");
  const loose = await S.addTag(dir, "shelf", { en: "Other", pl: "Inne" });
  strike((d) => { d.cards.forEach((c) => { c.shelf = loose.tag.id; }); d.tags = d.tags.filter((t) => t.id !== shelf); });
  const tags = draft().tags.length, r2 = await S.restoreText(dir, ids.bravo, e, null), none = draft().tags.find((t) => t.id === reply(ids.bravo).shelf);
  check(!r2.refused && none && none.kind === "shelf" && none.label.en === "No category" && none.label.pl === "Bez kategorii" && draft().tags.length === tags + 1,
    "as6d where its category is gone it stands in No category", none);
  await S.undoChange(dir, r2.n);
  check(draft().tags.length === tags && reply(ids.bravo) === null, "as6e and the Undo takes both out");
  await S.saveCard(dir, ids.charlie, { body: { en: "Written while it is retired." } });
  const c0 = reply(ids.charlie); check(c0.retired === true, "as6f CONTROL: the reply is retired");
  const r3 = await S.restoreText(dir, ids.charlie, published[2], c0);
  check(!r3.refused && reply(ids.charlie).body.en === "The charlie answer, in full." && reply(ids.charlie).retired === true && reply(ids.charlie).shelf === loose.tag.id, "as6g a retired reply whose text is restored stays retired, in the category it has now", r3.refused || reply(ids.charlie));
  await S.undoChange(dir, r3.n);
  check(reply(ids.charlie).retired === true && reply(ids.charlie).body.en === "Written while it is retired.", "as6h and its Undo takes the text alone back");
  const a = reply(ids.alpha), held = bytes(), r4 = await S.restoreText(dir, ids.alpha, e, a);
  check(r4.refused === "no changes" && same(held, bytes()), "as6i the text the draft already holds writes nothing", r4.refused);
  await S.saveCard(dir, ids.delta, { body: { en: "Another Studio's." } });
  const r5 = await S.restoreText(dir, ids.delta, published[2], a && JSON.parse(held.toString("utf8")).cards.find((c) => c.id === ids.delta));
  check(r5.refused === "changed" && reply(ids.delta).body.en === "Another Studio's.", "as6j a reply another Studio wrote since is not replaced unsaid", r5.refused);
}
/* ---- as7 ---- */
{
  await tellAll();
  const b = Travel.bundleOf(dir, { older: (x, y) => x < y });
  const files = Object.keys(JSON.parse(b.text).edition.files), last = JSON.parse(b.text).edition.name;
  check(fs.existsSync(path.join(dir, "archive", last, SUMMARY_FILE)) && files.length > 1 && files.indexOf(SUMMARY_FILE) < 0, "as7a the summary stays with the revision and never travels with the catalog", files);
  const arch = path.join(dir, "archive"), away = path.join(dir, "archive-away"), els = path.join(dir, "elsewhere"), elsAway = path.join(dir, "elsewhere-away");
  fs.renameSync(arch, away); if (fs.existsSync(els)) fs.renameSync(els, elsAway);
  const none = await refusal(async () => S.archiveTimeline(dir));
  fs.writeFileSync(arch, "a file in the folder's place");
  const block = await refusal(async () => S.archiveTimeline(dir));
  fs.rmSync(arch); fs.renameSync(away, arch); if (fs.existsSync(elsAway)) fs.renameSync(elsAway, els);
  check(/has been published, but the folder/.test(none || "") && block === "The catalog's “archive” folder cannot be opened at the moment." && S.archiveTimeline(dir).editions.length > 14, "as7b an archive that is gone or cannot be read is said, never shown as never published", { none, block });
  /* the same revision kept as another computer published it: one row while the file is here, and the copy's own once it is not */
  const twin = published[9], from = path.join(arch, twin), copy = path.join(els, "twin"), gone = path.join(dir, "gone.ec"), rows = () => S.archiveTimeline(dir).editions.filter((x) => x.edition.startsWith(twin));
  fs.cpSync(from, copy, { recursive: true });
  const both = rows(); fs.renameSync(path.join(from, "catalog.ec"), gone);
  const one = rows(); fs.renameSync(gone, path.join(from, "catalog.ec"));
  check(both.length === 1 && one.length === 2 && one.some((x) => x.elsewhere && !x.lost) && one.some((x) => !x.elsewhere && x.lost), "as7c a good copy of a revision whose own file is gone is offered beside it", { both: both.length, one });
}

process.stdout.write("\narchive-story  " + checks + " assertion(s), " + fails + " failure(s)\n");
if (!KEEP) dropScratch(SCRATCH, "archive-story");
process.exit(fails ? 1 : 0);
