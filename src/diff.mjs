/* TWO REVISIONS OF ONE CATALOG, OVER THE FORMAT'S OWN STRUCTURE.
 *
 * A textual diff of two format 2 documents is useless: the cards are a JSON array, one added
 * card shifts every line after it, and a field renamed inside a card looks like the card being
 * replaced. So the comparison here is over the shape the format actually has - tags and cards
 * matched BY THEIR IDS, which is exactly what ids are for, and then field by field inside a
 * matched pair.
 *
 * WHAT COUNTS AS A CHANGE, stated so a second tool could be written from it:
 *   added / removed    an id in one revision and not the other, by kind (shelf, request, card).
 *   changed            a matched pair whose canonical form differs, listed as one row per
 *                      differing field path, with the field's value on each side.
 *   moved              a card whose `shelf` changed, which is called out separately because it
 *                      is the change an author most often makes by accident.
 *   request order      the intents both revisions hold, in each one's order, where the order differs: a desk links an
 *                      intent by its position, so the order is content. One row, `moved   requests`.
 *   a list             is one value: a card's `next` changing is ONE row at the path `next`, the
 *                      whole list on each side, because its order is its meaning. `retired` and
 *                      `commits` are flags and row like any other field (tests/format-pass.mjs).
 *   header             the catalog's own fields: name, rev, date, langs, role, minEngine. `hash`
 *                      is NOT compared: it is derived from everything else, so reporting it
 *                      would be reporting that something changed, which the rest of the report
 *                      has just said in detail. `evaluation` is left out the same way: it is a
 *                      publish-time stamp of the edition (an evaluation copy, or one from a
 *                      newer build), never content.
 *   a date             a card's or a tag's `changedAt` is NOT compared either (board 982, src/dated.mjs): Studio
 *                      writes it at publish because the rest changed, and a date read as a change would leave every
 *                      published card changed for ever, and offer a desk's own date as a row to accept.
 *
 * THE CANONICAL FORM IS THE ENGINE'S, handed in rather than reimplemented, so two documents
 * this tool calls equal are two documents the engine would hash the same.
 *
 * VALUES ARE SHOWN, and that is a decision rather than an oversight. The engine's own converter
 * prints paths and never values, because it runs against a customer's catalog inside a public
 * repository. Studio runs on the machine of the person who owns the content, and a diff that
 * says "card c-refund-late: body.pl changed" without saying how is a diff nobody can review. A
 * caller that wants the converter's discretion passes `values: false`.
 */

import fs from "node:fs";
import { parsePlain, HOSTILE } from "./plain-json.mjs";
import { undated } from "./dated.mjs";

const HEADER_FIELDS = ["rev", "date", "langs", "role", "minEngine", "commentLang",
                       "greet", "stop", "sample", "facts", "variables"];

/* ONE READER FOR A CATALOG DOCUMENT ON DISK, wherever it came from: a `.ec` or a `.json`, each the
 * document as it stands. It lived in tools/diff.mjs until the review queue needed the same thing
 * for an agent's export; two readers of one container is exactly the duplication this
 * repository's one-door rule exists to prevent, so it moved here and the tool imports it.
 * A document that parses and is not plain data is refused as it stands (src/plain-json.mjs). */
function readCatalogDocument(file) {
  return catalogFromText(fs.readFileSync(file, "utf8"), file);
}
/** The same reading of text already read. */
function catalogFromText(text, file) {
  const raw = String(text).replace(/^\uFEFF/, "").trim();
  try { return parsePlain(raw); }
  catch (e) {
    if (e && e.said) throw e;
    throw new Error("not a catalog document in " + file);
  }
}

function byId(list) {
  const out = new Map();
  (Array.isArray(list) ? list : []).forEach(x => { if (x && x.id) out.set(String(x.id), x); });
  return out;
}

/** Every leaf path where two values differ, as dotted paths with array indices in brackets. */
function paths(a, b, at, out) {
  const ca = canonicalish(a), cb = canonicalish(b);
  if (ca === cb) return out;
  const objectish = v => v && typeof v === "object" && !Array.isArray(v);
  if (objectish(a) && objectish(b)) {
    const keys = Array.from(new Set(Object.keys(a).concat(Object.keys(b)))).sort()
      .filter(k => !HOSTILE.has(k));
    keys.forEach(k => paths(a[k], b[k], at ? at + "." + k : k, out));
    return out;
  }
  out.push({ path: at || "(whole)", from: a, to: b });
  return out;
}
function canonicalish(v) { return JSON.stringify(v === undefined ? null : v); }

function asText(v) {
  if (v === undefined) return null;
  return typeof v === "string" ? v : JSON.stringify(v);
}

/* A WINDOW ON THE DIFFERENCE, NOT ON THE HEAD OF THE STRING.
 *
 * Truncating a changed body at its first seventy characters shows the seventy characters that
 * did not change, which is the one part of it nobody needs. Measured: a sentence appended to a
 * card body produced two identical excerpts and a diff that said a field had changed without
 * showing anything that had. So the window is centred on the first character where the two
 * sides part company, and a leading or trailing cut is marked with three plain dots in the lines. */
function excerpt(from, to, n) {
  const a = asText(from), b = asText(to);
  const head = (s) => s === null ? "(absent)" : short(s, n);
  if (a === null || b === null) return [head(a), head(b)];
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const start = Math.max(0, i - Math.floor(n / 3));
  const win = (s) => (start > 0 ? "..." : "") + s.slice(start, start + n) + (start + n < s.length ? "..." : "");
  return [win(a), win(b)];
}
function short(s, n) { return s.length > n ? s.slice(0, n) + "..." : s; }

/** `a` and `b` are format 2 documents. `canonical` is the engine's. */
function diffCatalogs(a, b, canonical, opts) {
  const o = opts || {};
  /* The same text is the same value; only what differs as text is put in the engine's form. A canonical that keeps what it made (`kept`) is
     asked at once: it answers a second reading of a card without writing it out. */
  const eq = (x, y) => (!canonical.kept && canonicalish(x) === canonicalish(y)) || canonical(x === undefined ? null : x) === canonical(y === undefined ? null : y);

  const header = HEADER_FIELDS.filter(k => !eq(a[k], b[k]))
    .map(k => ({ field: k, from: a[k], to: b[k] }));

  const bare = canonical.kept || undated;
  const kinds = {};
  const at = byId(bare(a.tags)), bt = byId(bare(b.tags));
  const ac = byId(bare(a.cards)), bc = byId(bare(b.cards));
  const kindOf = (m, id) => String((m.get(id) || {}).kind || "tag");

  const tagAdded = Array.from(bt.keys()).filter(id => !at.has(id))
    .map(id => ({ id, kind: kindOf(bt, id) }));
  const tagRemoved = Array.from(at.keys()).filter(id => !bt.has(id))
    .map(id => ({ id, kind: kindOf(at, id) }));
  const tagChanged = [];
  at.forEach((x, id) => {
    if (!bt.has(id)) return;
    const y = bt.get(id);
    if (eq(x, y)) return;
    tagChanged.push({ id, kind: kindOf(at, id), fields: paths(x, y, "", []) });
  });

  const cardAdded = Array.from(bc.keys()).filter(id => !ac.has(id)).map(id => ({ id }));
  const cardRemoved = Array.from(ac.keys()).filter(id => !bc.has(id)).map(id => ({ id }));
  const cardChanged = [], cardMoved = [];
  ac.forEach((x, id) => {
    if (!bc.has(id)) return;
    const y = bc.get(id);
    if (eq(x, y)) return;
    const fields = paths(x, y, "", []);
    const shelf = fields.find(f => f.path === "shelf");
    if (shelf) cardMoved.push({ id, from: shelf.from, to: shelf.to });
    cardChanged.push({ id, fields });
  });

  /* The ids of the request tags both sides hold, in this side's order; an added or removed one is its own row above. */
  const requestOrder = (doc, other) => (Array.isArray(doc.tags) ? doc.tags : [])
    .filter(t => t && t.kind === "request" && t.id && other.has(String(t.id))).map(t => String(t.id));
  const aOrder = requestOrder(a, bt), bOrder = requestOrder(b, at);
  const order = aOrder.join("\n") === bOrder.join("\n") ? null : { from: aOrder, to: bOrder }; /* plant:diff-request-order */

  kinds.shelves = { added: tagAdded.filter(t => t.kind === "shelf").length,
                    removed: tagRemoved.filter(t => t.kind === "shelf").length };
  kinds.requests = { added: tagAdded.filter(t => t.kind === "request").length,
                     removed: tagRemoved.filter(t => t.kind === "request").length };

  return {
    header,
    tags: { added: tagAdded, removed: tagRemoved, changed: tagChanged },
    cards: { added: cardAdded, removed: cardRemoved, changed: cardChanged, moved: cardMoved },
    order,
    kinds,
    same: !header.length && !tagAdded.length && !tagRemoved.length && !tagChanged.length && !order
          && !cardAdded.length && !cardRemoved.length && !cardChanged.length,
    values: o.values !== false,
  };
}

/** The same report as lines a person reads. Deterministic: ids sort, nothing is timestamped.
 *  `opts.cuts`, an array, receives one entry per line: null, or {was, becomes} each {l, r}, the
 *  ends of that side the window cut, which the screen fades where the line prints dots.
 *  `opts.items`, an array, receives one entry per line: what the line is about as data (verb, kind,
 *  id, field, and the raw sides), for a screen that words the row itself and shows no id. */
const KIND_WORD = new Map([["shelf", "category"], ["request", "scenario"], ["card", "reply"]]);
const FIELD_WORD = new Map([
  ["body", "text"], ["requests", "scenarios"], ["shelf", "category"],
  ["next", "next replies"], ["bodyShape", "text shape"], ["k", "keywords"],
]);
const kindWord = kind => KIND_WORD.get(kind) || kind;
const fieldWord = field => field.replace(/^[^.\[]+/, key => FIELD_WORD.get(key) || key);
/** A differing path as its field and what follows it: "body.pl" is the field body and the rest pl. */

function diffLines(d, opts) {
  const o = opts || {};
  const width = o.width || 70;
  const values = d.values && o.values !== false;
  const out = [];
  const val = (f, t) => (values ? "  " + excerpt(f, t, width).join("  ->  ") : "");
  d.header.slice().sort((x, y) => x.field.localeCompare(y.field)).forEach(h => out.push("header  " + h.field + val(h.from, h.to)));
  const sortId = (x, y) => String(x.id).localeCompare(String(y.id));
  d.tags.added.slice().sort(sortId).forEach(t => out.push("added   " + kindWord(t.kind) + " " + t.id));
  d.tags.removed.slice().sort(sortId).forEach(t => out.push("removed " + kindWord(t.kind) + " " + t.id));
  d.tags.changed.slice().sort(sortId).forEach(t => t.fields.forEach(f =>
    out.push("changed " + kindWord(t.kind) + " " + t.id + " " + fieldWord(f.path) + val(f.from, f.to))));
  if (d.order) out.push("moved   scenarios" + val(d.order.from.join(", "), d.order.to.join(", ")));
  d.cards.added.slice().sort(sortId).forEach(c => out.push("added   reply " + c.id));
  d.cards.removed.slice().sort(sortId).forEach(c => out.push("removed reply " + c.id));
  d.cards.moved.slice().sort(sortId).forEach(c => out.push("moved   reply " + c.id + "  " + c.from + "  ->  " + c.to));
  d.cards.changed.slice().sort(sortId).forEach(c => c.fields
    .filter(f => f.path !== "shelf")
    .forEach(f => out.push("changed reply " + c.id + " " + fieldWord(f.path) + val(f.from, f.to))));
  return out;
}

function summary(d) {
  return "replies added: " + d.cards.added.length + ", " + d.cards.removed.length + " removed, "
    + d.cards.changed.length + " changed (" + d.cards.moved.length + " moved category), "
    + (d.tags.added.length + d.tags.removed.length + d.tags.changed.length + (d.order ? 1 : 0))
    + " tag change(s), " + d.header.length + " header field(s)";
}

export { diffCatalogs, diffLines, summary, paths, excerpt, short, readCatalogDocument, catalogFromText, HEADER_FIELDS };
