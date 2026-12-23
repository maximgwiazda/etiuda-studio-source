/* WHAT WAS PASSED ON TO THE AUTHOR OF A CATALOG, as each of the two Studios keeps it (src/authored-passed.mjs does the passing):
 *
 *   passed.json     beside a catalog somebody else writes, on its team leader's computer: {items, list}. An item is {id, offer, sha, sent, lead, author, seed,
 *                   seen, said?, unread?, back?}, with what it is of: `rows` [{desk, key, fingerprint}] of a change, or `card` and `f` of a flag. `sent` only
 *                   once the server said it has it; `back` true where nobody answered it and "late" where that is not known; `list` is what the server last
 *                   said of every item, each answer checked before it is kept; `spent` [{id, shas}] the texts taken back or come back.
 *   passed-in.json  in the author's own catalog: {items}. An item is {id, offer, sha, shas?, words, team, leader, item, to, file?, said?, at, told?,
 *                   gone?, open?, early?}; `told` once the leader's server has the answer, `gone` once its text went without one: taken back, at its keep's end, or with its
 *                   permission. Both stay without their text, so the same text shown again is known; `at` is when it was put before the author, which its
 *                   decisions are kept under, and `open` where some of it was not decided. */
import fs from "node:fs";
import path from "node:path";
import { writeWhole, readOwn } from "./whole-write.cjs";
import { jsonText } from "./plain-json.mjs";

const PASSED_FILE = "passed.json", PASSED_IN = "passed-in.json", KIND = "etiuda-studio-passed";
/* Empty only where there is no file: one that is held or does not read throws, so nothing it holds is written over or taken as answered. */
function read(dir, name) {
  const at = path.join(path.resolve(String(dir || "")), name);
  let text = "";
  try { text = readOwn(at, "utf8"); } catch (e) { if (e && e.code === "ENOENT") return { items: [], list: [], spent: [] }; throw e; }
  const v = JSON.parse(String(text).replace(/^\uFEFF/, ""));
  if (!v || typeof v !== "object" || !Array.isArray(v.items)) throw new Error("what was passed on cannot be read at " + at);
  return { items: v.items.filter((x) => x && typeof x === "object"), list: Array.isArray(v.list) ? v.list : [], spent: (Array.isArray(v.spent) ? v.spent : []).filter((x) => x && Array.isArray(x.shas)) };
}
function write(dir, name, v) {
  const at = path.join(path.resolve(String(dir)), name), text = jsonText({ kind: KIND, schema: 1, items: v.items, ...(v.list && v.list.length ? { list: v.list } : {}), ...(v.spent && v.spent.length ? { spent: v.spent } : {}) });
  let had = "";
  try { had = readOwn(at, "utf8"); } catch (e) { if (!e || e.code !== "ENOENT") throw e; }
  if (had === text || (!had && !v.items.length && !(v.list || []).length)) return false;
  writeWhole(at, text);
  return true;
}
const readPassed = (dir) => read(dir, PASSED_FILE), writePassed = (dir, v) => write(dir, PASSED_FILE, v);
const readPassedIn = (dir) => read(dir, PASSED_IN), writePassedIn = (dir, v) => write(dir, PASSED_IN, v);

/* How long the page goes on showing an answer: a rejected change stays in its agent's file for as long as they keep it. */
const SHOWN_MS = 7 * 24 * 3600 * 1000;
/** How item `id` stands with the author, {id, state: "with" | "yes" | "no" | "part", at, old?}, or null where it is not with them; `old` once its answer has been shown long enough. */
function stateOf(store, id) {
  const own = store.items.find((x) => x.id === id), there = store.list.find((x) => x.id === id), said = (own && own.said) || (there && there.said);
  if (said) return Object.assign({ id, state: said, at: (there && there.at) || (own && own.at) || 0 }, own && own.saidAt && Date.now() - own.saidAt > SHOWN_MS ? { old: true } : {}); /* plant:ps-shown */
  return (own && own.sent) || (!own && there) ? { id, state: "with", at: (there && there.at) || (own && own.at) || 0 } : null; /* plant:ps-with */
}
/** The author's items, none where the record does not read. */
function passedInItems(dir) {
  try { return readPassedIn(dir).items; } catch { return []; }
}
/** The author's item a file of the inbox was made of, or null; `items` where a listing has read them already. */
function passedFileIn(dir, file, items) {
  return (items || passedInItems(dir)).find((x) => x.item && x.file && x.file === path.basename(String(file || ""))) || null;
}
/** What the author still has to answer of the flags passed on to them, as a desk's own entries: the leader's name and team, and each flag under its item's number. */
function flagsPassedIn(dir) {
  let items = [];
  try { items = readPassedIn(dir).items; } catch { return []; }
  const by = new Map();
  for (const x of items) if (x.item && x.item.flag && !x.told) {
    const at = x.offer, e = by.get(at) || { deskId: "passed:" + x.offer, deskLabel: x.leader || "", deskName: x.leader || "", team: { id: x.team, name: x.label || "" }, flags: [] };
    e.flags.push(Object.assign({ card: x.item.flag.card, lang: x.item.flag.lang, seen: x.item.flag.seen, r: x.id }, x.item.flag.note ? { note: x.item.flag.note } : {}));
    by.set(at, e);
  }
  return [...by.values()];
}

/** The records of the catalog in `dir` that are there and do not read: what was passed on is not shown then, and Review says so. */
function passedUnread(dir) {
  return [[PASSED_FILE, readPassed], [PASSED_IN, readPassedIn]].filter(([, get]) => { try { get(dir); return false; } catch { return true; } }).map(([name]) => name); /* plant:ps-unread */
}
/** The numbers of every flag ever passed on to this author, answered ones too: none of them is a desk's, so none goes out in an edition's answers. */
function passedFlagIds(dir) {
  try { return readPassedIn(dir).items.filter((x) => !x.file).map((x) => x.id); } catch { return []; }
}

export { passedFlagIds, passedUnread, PASSED_FILE, PASSED_IN, readPassed, writePassed, readPassedIn, writePassedIn, stateOf, passedInItems, passedFileIn, flagsPassedIn };
