/* A REPLY'S PLACE AND A CATEGORY'S PLACE, ON THE VERBS: node tests/reply-place.mjs
 *
 * gate-kind: node
 *
 * The Replies list carries a reply to a place among its category's replies, or onto another category at a place there, and a
 * category to a place among the categories. Each is one change with one Undo, and none may lose a reply, put it in a category it
 * was not carried to, or touch a reply or a category it was not asked about. The oracle is the draft on disk, read here.
 *
 *   rp1 a reply carried within its category stands before the reply named, every reply still there once, the other category as it was
 *   rp2 two replies carried onto another category stand there in the order given, before the reply named; nothing else moves
 *   rp3 an empty place is the category's end
 *   rp4 one Undo puts the draft back byte for byte
 *   rp5 a place naming a reply of another category, or one of the replies carried, is refused and nothing is written
 *   rp6 without a place the move is as it always was: the file's order untouched
 *   rp7 a carry to where the replies already stand writes nothing and answers refused
 *   rp8 a category moved by several places is one change: the others keep their order, the scenarios theirs, and one Undo puts it back
 *   rp9 the order reaches the desks, so an order-only move counts: a reply's place within its category is one change waiting, listed as
 *       a "place" naming the reply and its category, and its Undo takes it away; a category's place counts as well; a publish where only
 *       the order changed goes and carries the new order, and leaves nothing waiting; undone from the list of changes, the order
 *       comes back and nothing waits
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { DRAFT_FILE, sentIn, archivedCatalog } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { publishAt } from "./plain-publish.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRATCH = path.join(ROOT, "scratch", "reply-place");
let checks = 0, fails = 0;
function check(id, ok, line, detail) {
  checks++;
  if (!ok) fails++;
  process.stdout.write((ok ? "  ok   " : "  FAIL ") + id + " " + line + (ok || detail === undefined ? "" : ": " + JSON.stringify(detail)) + "\n");
}
async function refusal(p) { try { const r = await p; return r && r.refused ? r : null; } catch (e) { return e; } }
const bytes = (dir) => fs.readFileSync(path.join(dir, DRAFT_FILE));
const draft = (dir) => JSON.parse(bytes(dir).toString("utf8"));
const inShelf = (dir, shelf) => draft(dir).cards.filter((c) => c.shelf === shelf).map((c) => c.id);
const ids = (dir) => draft(dir).cards.map((c) => c.id).sort().join();
const shelvesOf = (dir) => draft(dir).tags.filter((t) => t.kind === "shelf").map((t) => t.id);
const asksOf = (dir) => draft(dir).tags.filter((t) => t.kind === "request").map((t) => t.id);

clearScratch(SCRATCH);
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const dir = (await S.newProject(root, "Quayside", [{ code: "en", name: "English" }])).dir;
const A = (await S.addTag(dir, "shelf", { en: "Moorings" })).tag.id;
const B = (await S.addTag(dir, "shelf", { en: "Tides" })).tag.id;
const C = (await S.addTag(dir, "shelf", { en: "Fuel" })).tag.id;
const D = (await S.addTag(dir, "shelf", { en: "Cranes" })).tag.id;
await S.addTag(dir, "request", { en: "asking about a berth" });
await S.addTag(dir, "request", { en: "asking about the fees" });
const add = async (shelf, t) => (await S.addCard(dir, shelf, t, "The " + t.toLowerCase() + " line.")).card.id;
const [a1, b1, a2, a3, b2, a4] = [await add(A, "Berth ready"), await add(B, "Low water"), await add(A, "Berth taken"),
  await add(A, "Key at the office"), await add(B, "High water"), await add(A, "Gate code")];
const all = ids(dir);

/* rp1 */
const was1 = bytes(dir);
const r1 = await S.moveCards(dir, [a3], A, a1);
check("rp1", r1.did && r1.did.kind === "place" && inShelf(dir, A).join() === [a3, a1, a2, a4].join() && ids(dir) === all
  && inShelf(dir, B).join() === [b1, b2].join(), "a reply carried within its category stands before the reply named, nothing lost",
  { did: r1.did, A: inShelf(dir, A) });

/* rp4 */
await S.undoBulk(dir);
check("rp4", Buffer.compare(bytes(dir), was1) === 0, "one Undo puts the draft back byte for byte");

/* rp2 */
const r2 = await S.moveCards(dir, [a4, a2], B, b2);
check("rp2", r2.did && r2.did.kind === "move" && r2.did.cards === 2 && inShelf(dir, B).join() === [b1, a4, a2, b2].join()
  && inShelf(dir, A).join() === [a1, a3].join() && ids(dir) === all,
  "two replies carried onto another category stand there in the order given, before the reply named", { did: r2.did, A: inShelf(dir, A), B: inShelf(dir, B) });
await S.undoBulk(dir);

/* rp3 */
const r3 = await S.moveCards(dir, [a1], A, "");
check("rp3", r3.did && inShelf(dir, A).join() === [a2, a3, a4, a1].join() && ids(dir) === all, "an empty place is the category's end",
  { A: inShelf(dir, A) });
await S.undoBulk(dir);

/* rp5 */
const was5 = bytes(dir);
const off = await refusal(S.moveCards(dir, [a1], A, b1));
const self = await refusal(S.moveCards(dir, [a1, a2], A, a2));
check("rp5", !!off && !!self && Buffer.compare(bytes(dir), was5) === 0,
  "a place naming a reply of another category, or one carried, is refused and nothing is written");

/* rp6 */
const r6 = await S.moveCards(dir, [a3], B);
const order6 = draft(dir).cards.map((c) => c.id);
check("rp6", r6.did && r6.did.kind === "move" && order6.join() === [a1, b1, a2, a3, b2, a4].join(),
  "without a place the move is as it always was: the file's order untouched", order6);
await S.undoBulk(dir);

/* rp7 */
const was7 = bytes(dir);
const r7 = await S.moveCards(dir, [a2], A, a3);
check("rp7", !!r7.refused && Buffer.compare(bytes(dir), was7) === 0, "a carry to where the reply already stands writes nothing", r7.refused);

/* rp8 */
const was8 = bytes(dir), asks = asksOf(dir).join();
const r8 = await S.moveTag(dir, D, -3);
check("rp8", r8.moved && shelvesOf(dir).join() === [D, A, B, C].join() && asksOf(dir).join() === asks && ids(dir) === all,
  "a category moved by several places is one change, the others and the scenarios keep their order", shelvesOf(dir));
await S.undoBulk(dir);
check("rp8b", Buffer.compare(bytes(dir), was8) === 0, "and one Undo puts the categories back byte for byte");

/* rp9: from an edition, so the count is what waits for the next publish */
const share = path.join(SCRATCH, "share");
fs.mkdirSync(share, { recursive: true });
await publishAt(S, dir, share, { notes: "one" });
const n0 = await S.changesCount(dir);
const order9 = inShelf(dir, A);
await S.moveCards(dir, [order9[1]], A, order9[0]);
const n1 = await S.changesCount(dir), listed = (await S.changesSince(dir)).list.filter((e) => e.n > 0);
const said = listed.map((e) => e.did && { kind: e.did.kind, shelf: e.did.shelf, ids: e.did.ids });
check("rp9a", n0 === 0 && n1 === 1 && listed.length === 1 && listed[0].did.kind === "place" && listed[0].did.shelf === A
  && String(listed[0].did.ids) === order9[1], "a reply's place within its category is one change waiting, listed as a place", { n0, n1, said });
await S.undoBulk(dir);
const n2 = await S.changesCount(dir);
check("rp9b", n2 === 0 && inShelf(dir, A).join() === order9.join(), "and its Undo takes it away", { n2 });
await S.moveCards(dir, [order9[2]], A, order9[0]);
const n9 = (await S.changesSince(dir)).list.filter((e) => e.n > 0).map((e) => e.n);
const u9 = await S.undoChange(dir, n9[0]);
check("rp9e", n9.length === 1 && !u9.refused && inShelf(dir, A).join() === order9.join() && (await S.changesCount(dir)) === 0,
  "undone from the list of changes, the order comes back and nothing waits", { n9, u9: u9.refused || null, now: inShelf(dir, A) });
await S.moveTag(dir, C, -1);
const n3 = await S.changesCount(dir);
await S.undoBulk(dir);
check("rp9c", n3 === 1 && (await S.changesCount(dir)) === 0, "a category's place counts as one change, and its Undo takes it away", { n3 });
await S.moveCards(dir, [order9[2]], A, "");
const want9 = inShelf(dir, A);
const r9 = await publishAt(S, dir, share, { notes: "two" });
const eds = sentIn(dir);
const ed = eds.length ? archivedCatalog(dir, eds[eds.length - 1]) : { cards: [] };
const out9 = (ed.cards || []).filter((c) => c.shelf === A).map((c) => c.id);
check("rp9d", !!r9 && !r9.refused && !r9.error && out9.join() === want9.join() && (await S.changesCount(dir)) === 0,
  "a publish where only the order changed goes, carries the new order, and leaves nothing waiting", { out9, want9, eds, r9: r9 && (r9.refused || r9.error) });

dropScratch(SCRATCH, "reply-place");
process.stdout.write((fails ? "FAIL" : "ok") + " reply-place: " + (checks - fails) + " of " + checks + "\n");
process.exit(fails ? 1 : 0);
