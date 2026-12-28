/* WHAT A TEAM'S LEADER PASSES ON TO THE AUTHOR OF A CATALOG THE TEAM USES: an agent's change, or their word that a reply is wrong, as the leader's own.
 *
 * WRITTEN AFRESH FROM A LIST OF WHAT MAY GO, and never the desk's file with things taken out: the change itself, the revision it was made from, the catalog's text it was written over,
 * and of a flag its reply, language and note. Whose it was, their desk, its key, the flag's own number, a shared reply's origin, dates and how
 * many asked are none of them named here, so nothing new in a desk's file can go with it either. A note travels as it was written.
 *
 * The text is sealed to the author's own key: the box the leader's permission names for them, for that permission and that item alone, so an item
 * moved under another's number opens for nobody. */
import crypto from "node:crypto";
import * as Engine from "./engine.mjs";
import { clone, overOf } from "./review.mjs";

const ITEM_KIND = "etiuda-passed-on", ITEM_FORMAT = 1;
/* The most an item may be before it is sealed: under the server's 64 KB with the seal's own bytes. */
const ITEM_MAX = 60 * 1024;
const CARD_FIELDS = ["id", "shelf", "title", "body", "note", "bodyShape", "firstOnly", "paxVoc", "paxOwn", "address", "lockLang", "requests", "retired", "next"];
const TAG_FIELDS = ["id", "kind", "label", "icon", "hue", "supporting", "clause", "topic", "action", "hidden", "always"];
/* Of a catalog's own header, what is its text or how it reads a message: the quick facts, the words the search passes over and the variables. */
const HEAD_FIELDS = ["facts", "greet", "stop", "sample", "variables"];
const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const FIELDS = { card: CARD_FIELDS, tag: TAG_FIELDS }, OPS = ["add", "change", "move", "remove"];
const HEX64 = /^[0-9a-f]{64}$/;
const only = (v, fields) => Object.fromEntries(fields.filter((f) => v[f] !== undefined).map((f) => [f, clone(v[f])]));

/* One change as it goes, or null where it is of something that does not: a field this list does not name. */
function changeOf(c) {
  if (plain(c) && c.scope === "header") return c.op === "change" && HEAD_FIELDS.includes(c.path) ? Object.assign({ scope: "header", op: "change", id: null, path: c.path }, c.to === undefined ? {} : { to: clone(c.to) }) : null; /* plant:ap-head */
  if (!plain(c) || !FIELDS[c.scope] || OPS.indexOf(c.op) < 0 || !c.id) return null;
  const out = { scope: c.scope, op: c.op, id: String(c.id) };
  if (c.op === "add") return plain(c.to) ? Object.assign(out, { to: only(c.to, FIELDS[c.scope]) }) : null; /* plant:ap-listed */
  if (c.op === "remove") return out;
  const field = String(c.path || "").split(".")[0];
  if (FIELDS[c.scope].indexOf(field) < 1) return null; /* plant:ap-field */
  out.path = String(c.path);
  if (c.to !== undefined) out.to = clone(c.to);
  return out;
}
const mayGo = (c) => changeOf(c) !== null;
/* What the agent wrote over, where the leader's Review knew it moved (src/review.mjs overOf): `at(c)` a change's value, null where not known. Kept in the
   shape a desk's file has, of the changes in `list` alone; undefined where there is none. */
function overIn(list, at) {
  const out = {};
  for (const c of list) {
    const v = c.path == null || c.scope === "header" ? undefined : at(c);
    if (v === undefined) continue;
    const kind = c.scope === "card" ? "cards" : "tags", by = out[kind] || (out[kind] = {});
    if (!Object.hasOwn(by, c.id)) Object.defineProperty(by, c.id, { value: { was: {} }, enumerable: true, writable: true, configurable: true });
    by[c.id].was[c.path] = clone(v);
  }
  return Object.keys(out).length ? out : undefined;
}
/** A change to pass on: `changes` as Review's rows have them, a new reply with the category it brings; `base` {rev, sha} the revision they were made from. */
function changesItem(catalog, changes, base, over) {
  const list = (changes || []).map(changeOf);
  if (!list.length || list.some((c) => !c)) return null;
  const was = overIn(list, over || ((c) => { const row = changes.find((x) => String(x.id) === c.id && x.scope === c.scope && x.path === c.path); return row && row.over; })); /* plant:ap-over */
  return { kind: ITEM_KIND, format: ITEM_FORMAT, catalog: String(catalog), changes: list, ...(was ? { over: was } : {}), base: { rev: Number(base && base.rev) || 0, sha: HEX64.test(String((base && base.sha) || "").replace(/^sha256:/, "")) ? String(base.sha) : "" } };
}
/** A flag to pass on: the reply, the language read, the hash of the words that stood and the note. One item a note; how many flagged it is not said, and no
 *  revision is named, since what the leader has is not what the agent read. */
function flagItem(catalog, flag) {
  if (!plain(flag) || !flag.card || !HEX64.test(String(flag.seen || ""))) return null;
  return { kind: ITEM_KIND, format: ITEM_FORMAT, catalog: String(catalog), flag: { card: String(flag.card), lang: String(flag.lang || ""), seen: flag.seen, ...(flag.note ? { note: String(flag.note).slice(0, 500) } : {}) } }; /* plant:ap-flag-bare */
}
/* A reply in full nests a handful deep; past this nothing is copied, since what copies and compares it calls itself a level at a time. */
const DEEP_MOST = 24;
function tooDeep(text) {
  let deep = 0, quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === "\\") i++; else if (c === '"') quoted = false; }
    else if (c === '"') quoted = true;
    else if (c === "{" || c === "[") { if (++deep > DEEP_MOST) return true; }
    else if (c === "}" || c === "]") deep--;
  }
  return false;
}
/** An item as it arrived, held to its size, its depth and the same list before anything reads it; null for anything else. */
function itemRead(text, catalog) {
  const said = String(text);
  if (Buffer.byteLength(said, "utf8") > ITEM_MAX || tooDeep(said)) return null; /* plant:ap-deep */
  let v = null;
  try { v = JSON.parse(said); } catch { return null; }
  if (!plain(v) || v.kind !== ITEM_KIND || v.format !== ITEM_FORMAT || v.catalog !== catalog || !(v.flag || plain(v.base))) return null;
  const item = v.flag ? flagItem(catalog, v.flag) : changesItem(catalog, v.changes, v.base, overOf({ grew: { over: v.over } })); /* plant:ap-read */
  return item && HEX64.test(String(v.to || "")) ? Object.assign(item, { to: v.to }) : item;
}

/** The sum a revision goes by whoever signed it, since the team's copy may stand under the leader's signature and the author's own does not. */
function sumOf(doc, F) {
  const bare = Object.assign({}, doc);
  for (const k of ["sig", "hash", "answered"]) delete bare[k];
  return "sha256:" + crypto.createHash("sha256").update(F.canonical(bare)).digest("hex");
}
/** Whether `doc` holds what the item suggests, word for word: only then is a revision its answer by itself. */
function holds(doc, item, F) {
  const same = (a, b) => F.canonical(a === undefined ? null : a) === F.canonical(b === undefined ? null : b);
  return (item.changes || []).length > 0 && item.changes.every((c) => {
    if (c.scope === "header") return same(doc[c.path], c.to);
    const x = ((c.scope === "card" ? doc.cards : doc.tags) || []).find((y) => y && String(y.id) === c.id);
    if (c.op === "remove") return !x;
    if (!x) return false;
    if (c.op === "add") return same(only(x, FIELDS[c.scope]), c.to);
    return same(String(c.path).split(".").reduce((v, k) => (v && typeof v === "object" && Object.prototype.hasOwnProperty.call(v, k) ? v[k] : undefined), x), c.to); /* plant:ap-holds */
  });
}

const infoOf = (by, id) => Buffer.from("etiuda-passed-on\n" + by.rt + "\n" + by.id + "\n" + id, "utf8");
/* THE ANSWER GOES BACK SEALED to a box made for that one item from a key only the leader's signing key makes (answersKey), so each of the leader's computers
   opens it and nobody else does. One byte, so that a yes, a no and a yes in part are of one length. `seed` is that box's own secret, which opens this one
   answer and nothing else: kept with the item, it opens the answer after the leader's signing key has been replaced. */
const PKCS8_X25519 = Buffer.from("302e020100300506032b656e04220420", "hex"), SAID = { no: 0, yes: 1, part: 2 };
const replySeed = (key, id) => crypto.createHmac("sha256", Buffer.from(key, "hex")).update("etiuda-passed-answer-box\n" + id).digest("hex");
function replyBox(key, id, seed) {
  const privateKey = crypto.createPrivateKey({ key: Buffer.concat([PKCS8_X25519, Buffer.from(seed || replySeed(key, id), "hex")]), format: "der", type: "pkcs8" });
  return { privateKey, public: crypto.createPublicKey(privateKey).export({ type: "spki", format: "der" }).subarray(-32).toString("hex") };
}
const answerInfo = (rt, offer, id, sha) => Buffer.from(["etiuda-passed-answer", rt, offer, id, sha].join("\n"), "utf8");
function sealAnswer(said, to, rt, offer, id, sha) {
  const s = Engine.hpkeRules().hpkeSeal(Buffer.from(to, "hex"), answerInfo(rt, offer, id, sha), Buffer.alloc(0), Buffer.from([SAID[said]])); /* plant:ap-one-length */
  return Buffer.concat([s.enc, s.ct]).toString("base64url");
}
/** "yes", "no", "part", or "" where it does not open as an answer to that very item. */
function openAnswer(sealed, key, rt, offer, id, sha, seed) {
  const b = Buffer.from(String(sealed || ""), "base64url");
  if (b.length < 49) return "";
  const t = Engine.hpkeRules().hpkeOpen(replyBox(key, id, seed).privateKey, b.subarray(0, 32), answerInfo(rt, offer, id, sha), Buffer.alloc(0), b.subarray(32));
  return t && t.length === 1 ? Object.keys(SAID).find((k) => SAID[k] === t[0]) || "" : "";
}

/** The item sealed for permission `by` under number `id`, as the server carries it, `to` the box its answer goes back to; null where it is too large. */
function sealItem(item, by, id, to) {
  const text = Buffer.from(JSON.stringify(to ? Object.assign({}, item, { to }) : item), "utf8");
  if (text.length > ITEM_MAX) return null; /* plant:ap-size */
  const s = Engine.hpkeRules().hpkeSeal(Buffer.from(by.author.box, "hex"), infoOf(by, id), Buffer.alloc(0), text);
  return Buffer.concat([s.enc, s.ct]).toString("base64url");
}
/** What `sealed` says of `catalog` to the author whose box key is `box`, under that permission and number; null where it does not open or is no item. */
function openItem(sealed, by, id, catalog, box) {
  const b = Buffer.from(String(sealed || ""), "base64url");
  if (b.length < 49) return null;
  const text = Engine.hpkeRules().hpkeOpen(box, b.subarray(0, 32), infoOf(by, id), Buffer.alloc(0), b.subarray(32));
  return text ? itemRead(text.toString("utf8"), String(catalog)) : null;
}

export { ITEM_MAX, mayGo, sumOf, holds, replySeed, replyBox, sealAnswer, openAnswer, changesItem, flagItem, itemRead, sealItem, openItem };
