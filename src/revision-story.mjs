/* WHAT EACH REVISION CHANGED, BY NAME: the replies it changed, added, retired, restored and took out, each with its words before and
 * after, and what changed beside them. The Archive's list and its Replies are made of it, and so is a comparison of any two revisions.
 *
 * A revision's own story is kept beside its catalog as summary.json, so that the list never opens every catalog. It is never the truth
 * over the revision: it names the catalog it was read from and the one before it, by size and time, and one that is missing, damaged or
 * about other files is made again. A catalog's travel between computers leaves it out (src/catalog-travel.cjs).
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import * as Engine from "./engine.mjs";
import { diffCatalogs } from "./diff.mjs";
import { unmarked, nextOnce } from "./format-fields.mjs";
import { readJson } from "./plain-json.mjs";
import { CATALOG_IN_ARCHIVE, revisionsIn, revisionAt, elsewhereIn, unsentIn } from "./publish.mjs";

const need = createRequire(import.meta.url);
const { writeWhole } = need("./whole-write.cjs");
const { SUMMARY_FILE } = need("./catalog-travel.cjs");
const KIND = "etiuda-studio-revision-summary", SCHEMA = 1;

const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v);
/** The details of a catalog that differ between any two revisions, said by the revision's own row. */
const EVERY_TIME = new Set(["rev", "date"]);
const TEXTS = ["title", "body"];

/* ---- the comparison ---- */
const byId = (list) => new Map((Array.isArray(list) ? list : []).filter((x) => x && x.id).map((x) => [String(x.id), x]));
const idsOf = (v) => (Array.isArray(v) ? v : []).map((x) => String(plain(x) ? x.to : x));
/** A value as it can be shown: words, a number, a yes or no, or a list of them; anything deeper is left out. */
function shownValue(v) {
  if (v === undefined || v === null) return null;
  if (["string", "number", "boolean"].includes(typeof v)) return v;
  if (Array.isArray(v) && v.every((x) => typeof x === "string" || typeof x === "number")) return v.map(String);
  return undefined;
}
/** A field's path as the field and what follows it: "k.en" is the field k and the rest en. */
function fieldOf(f) {
  const m = /^([^.[]+)\.?(.*)$/.exec(String(f.path)), field = m ? m[1] : String(f.path), rest = m ? m[2] : "";
  if (field === "requests" || field === "next") return { field, rest: "", from: idsOf(f.from), to: idsOf(f.to) };
  const from = shownValue(f.from), to = shownValue(f.to);
  return from === undefined || to === undefined ? { field, rest, deep: true } : { field, rest, from, to };
}

/** What differs from the catalog `a` to the catalog `b`: {items, names}. An item is a reply {kind: "reply", id, how, title, body, shelf, was,
 *  f}, `how` new, out (no longer in the catalog), gone (retired), back (in use again) or changed, `was` its earlier title and body where one
 *  moved and `f` the other fields; or a category, a scenario or a detail of the catalog. `names` says, by id and in every language, the
 *  categories, scenarios and replies the items name. */
async function comparedOf(a, b) {
  /* A revision or a draft may still hold the retired marks or a next reply listed twice, and neither is a change. */
  const bare = (x) => Object.assign({}, x, { cards: nextOnce(unmarked(x.cards)) });
  const F = await Engine.format(), d = diffCatalogs(bare(a), bare(b), F.canonical), items = [], names = {};
  const cards = [byId(b.cards), byId(a.cards)], tags = [byId(b.tags), byId(a.tags)];
  const name = (id) => {
    if (names[id]) return;
    const t = tags[0].get(id) || tags[1].get(id), c = t ? null : cards[0].get(id) || cards[1].get(id);
    const said = t ? (t.kind === "shelf" ? t.label : t.topic || t.clause) : c && c.title;
    if (plain(said)) names[id] = said;
  };
  const reply = (c, how, more) => {
    if (c.shelf) name(String(c.shelf));
    items.push(Object.assign({ kind: "reply", id: String(c.id), how, title: plain(c.title) ? c.title : {}, body: plain(c.body) ? c.body : {}, shelf: String(c.shelf || "") }, more));
  };
  for (const { id, fields } of d.cards.changed) {
    const was = cards[1].get(id), c = cards[0].get(id), before = {}, f = [];
    TEXTS.forEach((k) => { if (fields.some((x) => x.path === k || x.path.startsWith(k + "."))) before[k] = plain(was[k]) ? was[k] : {}; });
    fields.filter((x) => !TEXTS.includes(x.path.split(".")[0]) && x.path !== "retired").forEach((x) => {
      const at = fieldOf(x);
      if (at.field === "shelf") [at.from, at.to].forEach((v) => v && name(String(v)));
      if (at.field === "requests" || at.field === "next") at.from.concat(at.to).forEach(name);
      f.push(at);
    });
    const how = !!was.retired === !!c.retired ? "changed" : c.retired ? "gone" : "back";
    reply(c, how, Object.assign(Object.keys(before).length ? { was: before } : {}, f.length ? { f } : {}));
  }
  d.cards.added.forEach(({ id }) => { const c = cards[0].get(id); reply(c, "new", c.retired ? { retired: true } : {}); });
  d.cards.removed.forEach(({ id }) => reply(cards[1].get(id), "out"));
  const tag = (t, how, more) => { name(t.id); items.push(Object.assign({ kind: t.kind === "shelf" ? "category" : t.kind === "request" ? "scenario" : "tag", id: t.id, how }, more)); };
  d.tags.added.forEach((t) => tag(t, "new"));
  d.tags.removed.forEach((t) => tag(t, "out"));
  d.tags.changed.forEach((t) => tag(t, "changed", { f: t.fields.map(fieldOf) }));
  if (d.order) { d.order.from.concat(d.order.to).forEach(name); items.push({ kind: "scenario", id: "", how: "order", f: [{ field: "order", rest: "", from: d.order.from, to: d.order.to }] }); }
  d.header.filter((h) => !EVERY_TIME.has(h.field)).forEach((h) => {
    const codes = (v) => (Array.isArray(v) ? v : []).map((l) => String((l && l.code) || "")).filter(Boolean);
    items.push({ kind: "header", id: "", how: "changed", f: [h.field === "langs" ? { field: "langs", rest: "", from: codes(h.from), to: codes(h.to) } : fieldOf({ path: h.field, from: h.from, to: h.to })] });
  });
  return { items, names };
}

/* ---- the summary beside a revision ---- */
const stampOf = (at) => { try { const s = fs.statSync(path.join(at, CATALOG_IN_ARCHIVE)); return s.isFile() ? { size: s.size, time: s.mtimeMs } : null; } catch { return null; } };
const sameStamp = (a, b) => !!a && !!b && a.size === b.size && a.time === b.time;

const words = (o) => plain(o) && Object.values(o).every((v) => typeof v === "string");
const fieldsRead = (f) => f === undefined || (Array.isArray(f) && f.every((x) => plain(x) && typeof x.field === "string" && typeof x.rest === "string"));
const itemReads = (i) => plain(i) && typeof i.kind === "string" && typeof i.id === "string" && typeof i.how === "string" && fieldsRead(i.f)
  && (i.kind !== "reply" || (words(i.title) && words(i.body) && (i.was === undefined || (plain(i.was) && Object.values(i.was).every(words)))));
const reads = (d) => plain(d) && d.kind === KIND && d.schema === SCHEMA && plain(d.of)
  && (d.damaged === true || (Array.isArray(d.items) && d.items.every(itemReads) && plain(d.names) && Object.values(d.names).every(words) && (d.from === null || plain(d.from))));

/* A summary the folder would not take, kept here so that it is not made again at every visit; `of` and `from` judge it as they judge a file. */
const UNWRITTEN = new Map();
function summaryAt(at) {
  try { const d = readJson(path.join(at, SUMMARY_FILE), { plain: true }); if (reads(d)) return d; } catch { /* none, or damaged */ }
  return UNWRITTEN.get(at) || null;
}
function keep(at, doc) {
  try { writeWhole(path.join(at, SUMMARY_FILE), JSON.stringify(doc) + "\n"); UNWRITTEN.delete(at); }
  catch { UNWRITTEN.set(at, doc); }
}

/* The last catalogs read, so that a list filled from the newest down reads each once. */
const READ = [];
function catalogRead(at, stamp) {
  const had = READ.find((x) => x.at === at && sameStamp(x.stamp, stamp));
  if (had) return had.catalog;
  const catalog = readJson(path.join(at, CATALOG_IN_ARCHIVE));
  if (!plain(catalog) || !Array.isArray(catalog.cards)) throw new Error("no catalog in " + at);
  READ.unshift({ at, stamp, catalog });
  READ.length = Math.min(READ.length, 2);
  return catalog;
}

/** The Archive's revisions in their order, each with its folder and the stamp of its catalog, null where that file is missing. */
function shelfOf(home) {
  const others = new Map(elsewhereIn(home).map((e) => [e.key, e.at]));
  const unsent = new Set(unsentIn(home));
  return revisionsIn(home).map((key) => { const at = others.get(key) || revisionAt(home, key); return { key, at, stamp: stampOf(at), unsent: unsent.has(key) }; });
}
const told = (d) => ({ first: d.from === null, items: d.items, names: d.names });

/** What is already told of the catalog at `home`: {story: {revision: {first, items, names}}, left, lost}. `left` names the revisions whose
 *  story is still to be made (storyOf), newest first, and `lost` those whose catalog is missing or does not read. */
function storiesIn(home) {
  const story = {}, left = [], lost = [];
  let before = null;
  for (const r of shelfOf(home)) {
    if (!r.stamp) { lost.push(r.key); continue; }
    const d = summaryAt(r.at), about = d && sameStamp(d.of, r.stamp);
    if (about && d.damaged) { lost.push(r.key); continue; }
    if (about && (before ? plain(d.from) && d.from.key === before.key && sameStamp(d.from.of, before.stamp) : d.from === null)) story[r.key] = told(d);
    else left.push(r.key);
    if (!r.unsent) before = r;
  }
  return { story, left: left.reverse(), lost };
}

/** The story of the revision `key` made from the catalogs and written beside it, answered as storiesIn answers it. What a revision is
 *  compared with is the nearest earlier one the team was sent whose catalog reads. */
async function storyOf(home, key) {
  const all = shelfOf(home), i = all.findIndex((r) => r.key === key), out = { story: {}, left: [], lost: [] };
  const read = (r) => {
    if (!r.stamp) return null;
    try { return catalogRead(r.at, r.stamp); }
    catch (e) {
      if (e && e.code) throw e; /* a file held or a folder away is no damage, and is said as it is */
      keep(r.at, { kind: KIND, schema: SCHEMA, of: r.stamp, damaged: true }); out.lost.push(r.key); return null;
    }
  };
  if (i < 0) return out;
  const now = read(all[i]);
  if (!now) { if (!all[i].stamp) out.lost.push(key); return out; }
  let k = i - 1, was = null;
  for (; k >= 0 && !was; k--) was = all[k].unsent ? null : read(all[k]);
  const from = was ? all[k + 1] : null;
  const doc = Object.assign({ kind: KIND, schema: SCHEMA, of: all[i].stamp, from: from && { key: from.key, of: from.stamp } }, await comparedOf(was || { cards: [], tags: [] }, now));
  if (!from) doc.items = doc.items.filter((x) => x.kind === "reply");
  keep(all[i].at, doc);
  out.story[key] = told(doc);
  return out;
}

/** The stories no one has asked for yet of the revisions named, or of those another computer published: made at a publish and as a team's
 *  revision is taken in. Nothing here fails what called it: the Archive makes what is missing. */
async function tellNow(home, keys) {
  try {
    const want = new Set(keys || elsewhereIn(home).map((e) => e.key));
    if (!want.size) return;
    for (const key of storiesIn(home).left.filter((k) => want.has(k))) await storyOf(home, key);
  } catch (e) { process.stderr.write("studio  a revision's summary was not written: " + String((e && e.message) || e) + "\n"); }
}

export { comparedOf, storiesIn, storyOf, tellNow, SUMMARY_FILE };
