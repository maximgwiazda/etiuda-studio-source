/* THE IMPORT'S READING: what a file, a workbook or a paste becomes, before anything is written. Facts only: each reply with its
 * row, category, languages, what to check and what it would change in the catalog; what is left out and why; what was changed on
 * the way in. buildImport() makes the chosen replies the document that is written. The reading of bytes and columns is
 * src/import.mjs's. */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { importCsv, idOf, noCategoryNote, engineFindings, lintBlock } from "./import.mjs";
import { examine } from "./source.mjs";
import { mapHeaders } from "./mapping.mjs";
import { plainly, KNOWN } from "./lang.mjs";
import * as Engine from "./engine.mjs";
import { noteOf, refuse } from "./refusal.mjs";
import { createRequire } from "node:module";

const Cutting = createRequire(import.meta.url)("../ui/cutting.js");

const TITLE_WORDS = 5;
/* A spreadsheet's error value left in a cell, as a workbook holds it or a Polish one exports it. */
const ERROR_VALUE = /^#(NULL!|DIV\/0!|VALUE!|REF!|NAME\?|NUM!|N\/A|GETTING_DATA|SPILL!|CALC!|FIELD!|BLOCKED!|UNKNOWN!|CONNECT!|BUSY!|ADR!|ARG!|DZIEL\/0!|LICZBA!|NAZWA\?|ZERO!|N\/D!|ROZLANIE!|OBLICZ!)$/i;
const firstWords = (s) => String(s).split(/\s+/).filter(Boolean).slice(0, TITLE_WORDS).join(" ").replace(/[.,:;!?]+$/, "");
const FIELDS_OF_TEXT = ["title", "body", "note"];
/* A mark a spreadsheet writes where a name goes, [Customer name], ___ or XXXX: the desk fills none. The engine's own step and
   alternative marks and a link's words are not one. */
const GAP = /\[(?!(?:step|alt)(?::[^\]]*)?\])(?![^\]]*:\/\/)(?=[^\]\r\n]*\p{L})[^[\]\r\n]{1,40}\](?!\()|_{3,}|(?<![\p{L}\p{N}])(?:X{4,}|x{4,})(?![\p{L}\p{N}])/gu;
const gapsIn = (r) => Object.values(r.title).concat(Object.values(r.body)).join("\n").match(GAP) || [];
const gapKey = (g) => (g[0] === "_" ? "___" : g.toLowerCase().replace(/^x+$/, "xxxx"));
/* A text as it is compared: the same words, whatever space stands around them. */
const tidy = (s) => String(s == null ? "" : s).replace(/\r\n?/g, "\n").trim();
/* A name as it is looked up, in any alphabet: never a slug, which holds Latin letters and figures alone. */
const fold = (s) => tidy(s).normalize("NFC").replace(/\s+/g, " ").toLowerCase();
const wordsOf = (t) => fold(Object.values((t && (t.clause || t.topic)) || {})[0]);

/** `file` with the person's `choices`, against `catalog` ({langs, cards, tags}; empty for a new one). A choice is
 *  `{sheets: [name], columns: {header: "field.lang"|""}, add: {lang: bool}, lang, encoding, shelf: ""|id|"=name",
 *  match: ""|"new"}`. `paste` says the file is a written paste; `cut` is a text with the lines its replies begin at, in place of the
 *  file ({text, name, starts, joined, heads}, src/studio.mjs writeCut), its replies numbered by those lines. Each reply's id follows
 *  from the file and the catalog alone. */
async function readImport(o) {
  const choices = o.choices || {}, catalog = o.catalog || {};
  const F = await Engine.format();
  const pieces = o.cut ? Cutting.pieces(o.cut.text, o.cut) : null, pieceAt = new Map((pieces || []).map((p) => [p.at, p]));
  if (pieces && !pieces.length) throw refuse("the paste has no reply in it");
  const columns = {};
  Object.keys(choices.columns || {}).forEach((h) => { columns[h] = choices.columns[h] || null; });
  const langs = (catalog.langs || []).map((l) => (typeof l === "string" ? l : l.code));
  let made;
  try {
    made = await importCsv({ held: langs, file: o.cut && o.cut.name ? path.join(path.dirname(o.file), o.cut.name) : o.file, pieces, id: o.id || "import", override: columns, sheets: choices.sheets,
      encoding: choices.encoding, primary: choices.lang || undefined });
  } catch (e) {
    if (!e || !e.said) throw e;
    return Object.assign(nothing(), { refused: { error: e.message, said: e.said } }, pieces ? {} : headingsOf(o.file, choices, columns, langs));
  }
  const { catalog: doc, report, rowNumbers, rowSheets, ownIds } = made;

  const cards = catalog.cards || [], bare = !cards.length;
  const found = {};
  doc.cards.forEach((c) => Object.keys(c.body || {}).forEach((l) => { found[l] = (found[l] || 0) + 1; }));
  const some = Object.keys(found).some((l) => langs.includes(l));
  const foreign = [], take = langs.slice();
  Object.keys(found).forEach((l) => {
    if (langs.includes(l)) return;
    const on = choices.add && choices.add[l] != null ? !!choices.add[l] : bare || !some;
    if (langs.length) foreign.push({ lang: l, n: found[l], on });
    if (on || !langs.length) take.push(l);
  });
  const primary = !bare && langs.length ? langs[0] : found[report.primary] ? report.primary : take.find((l) => found[l]) || report.primary;

  const byId = new Map(cards.map((c) => [c.id, c])), byTitle = new Map();
  cards.forEach((c) => Object.values(c.title || {}).forEach((t) => {
    const k = fold(t);
    if (k) byTitle.set(k, (byTitle.get(k) || new Set()).add(c));
  }));
  const shelves = (catalog.tags || []).filter((t) => t.kind === "shelf");
  const shelvesNamed = (name) => shelves.filter((t) => (F.slug(name) && t.id === F.tagId(name))
    || Object.values(t.label || {}).some((v) => fold(v) === fold(name)));
  const docTags = new Map(doc.tags.map((t) => [t.id, t]));
  const held = new Map((catalog.tags || []).map((t) => [t.id, t]));
  const asked = (ids, from) => (ids || []).map((id) => wordsOf(from.get(id))).filter(Boolean).sort().join("\n");
  const at = (i) => ({ row: rowNumbers[i], sheet: rowSheets[i] });
  const changed = {};
  Object.keys(made.changed).forEach((k) => { changed[k] = made.changed[k].map(at); });
  const noCategory = new Set(made.changed.noCategory), cleaned = new Set(made.changed.html);
  const unfilled = new Map();
  made.unfilled.forEach((u) => { if (!unfilled.has(u.card)) unfilled.set(u.card, u.token); });
  const ownId = (i) => String(ownIds[i] || "").replace(/_/g, "-");

  /* In a paste or a text file of replies, a line standing alone among fuller blocks ends the reply above it. */
  const textual = o.paste || made.textual;
  const doubtful = new Set(made.doubtful);
  const mostlyFull = doc.cards.filter((c) => c.body).length * 2 >= doc.cards.length;

  /* First the rows that are replies, so that a title can be counted among them before any is matched. */
  const rows = [], out = [], same = [], retired = [], seen = new Map();
  /* The block directly above: `r` its reply, or none where it was left out with text of its own, which a line alone under it shares. */
  let above = null;
  doc.cards.forEach((c, i) => {
    const pick = (m) => { const map = {}; take.forEach((l) => { if (m && m[l]) map[l] = m[l]; }); return map; };
    const title = pick(c.title), body = pick(c.body), note = pick(c.note);
    let say = title[primary] || Object.values(title)[0] || Object.values(c.title || {})[0] || "";
    const loose = pieces ? 0 : o.paste || made.source === "text" ? 1 : made.loose[i];
    /* A line alone has no text in any language: a reply in a language left out is not one, and is listed as left out. */
    if (loose && mostlyFull && !Object.keys(c.body || {}).length && say && above && above.loose === loose) {
      const last = above.r;
      if (!last) return;
      const l = Object.keys(last.body)[0];
      last.body[l] += "\n\n" + say;
      if (!last.checks.some((k) => k.kind === "joined")) last.checks.push({ kind: "joined" });
      return;
    }
    if (!Object.keys(body).length) {
      above = Object.keys(c.body || {}).length ? { loose, r: null } : null;
      const mine = byId.get(ownId(i));
      /* A reply of the catalog that has no text of its own comes back as it went. */
      if (mine && !Object.keys(pick(mine.body)).length) (mine.retired ? retired : same).push(Object.assign(at(i), { id: mine.id, title: say }));
      else out.push(Object.assign(at(i), { title: say, why: Object.keys(c.body || {}).length ? "language" : "text" }));
      return;
    }
    const piece = pieceAt.get(rowNumbers[i]), untitled = piece ? !piece.named : !say;
    if (!say) { say = firstWords(body[primary] || Object.values(body)[0]); title[body[primary] ? primary : Object.keys(body)[0]] = say; }
    const key = JSON.stringify([c.shelf, take.map((l) => tidy(title[l])), take.map((l) => tidy(body[l]))]);
    if (seen.has(key)) { above = { loose, r: null }; out.push(Object.assign(at(i), { title: say, why: "twice", of: seen.get(key) })); return; }
    seen.set(key, at(i));
    const r = Object.assign({ id: c.id, checks: [], untitled, cleaned: cleaned.has(i), title, body }, at(i));
    if (piece) ["joined", "long"].forEach((kind) => { if (piece[kind]) r.checks.push({ kind }); });
    if (Object.keys(note).length) r.note = note;
    if (c.k) r.k = c.k;
    if (c.requests) r.requests = c.requests;
    r.bodyShape = c.bodyShape;
    rows.push({ i, c, r, say, loose });
    above = { loose, r };
  });

  const titled = new Map();
  rows.forEach(({ r, say }) => { if (!r.untitled) titled.set(fold(say), (titled.get(fold(say)) || 0) + 1); });
  /* How many replies of the file each such mark stands in. */
  const gaps = new Map();
  rows.forEach(({ r }) => new Set(gapsIn(r).map(gapKey)).forEach((k) => gaps.set(k, (gaps.get(k) || 0) + 1)));
  /* A reply's text as written, language by language; the catalog's replies in use, by each text they hold, built once. */
  const textOf = (body) => take.map((l) => tidy((body || {})[l]));
  const byText = new Map();
  cards.filter((c) => !c.retired).forEach((c) => Object.entries(c.body || {}).forEach(([l, v]) => {
    const k = l + "\n" + tidy(v);
    if (!byText.has(k)) byText.set(k, []);
    byText.get(k).push(c);
  }));
  /* The one that holds every text of `body` as it stands. */
  const holding = (body) => {
    const own = Object.keys(body);
    return (byText.get(own[0] + "\n" + tidy(body[own[0]])) || [])
      .find((c) => own.every((l) => tidy(body[l]) === tidy(c.body[l])));
  };
  const firstAt = new Map();
  const used = new Set();
  let matched = 0, byOwnId = false;
  /* A reply the file names by its own id is taken first, so that no title can take its place. */
  const mine = new Map();
  rows.forEach(({ i }) => { const c = byId.get(ownId(i)); if (c && !used.has(c.id) && choices.match !== "new") { mine.set(i, c); used.add(c.id); } }); /* plant:bp-as-new */
  /* Of rows that share a title, the one that is a reply of its category word for word takes that reply before the first does. */
  if (choices.match !== "new") rows.forEach(({ i, c, r, say }) => {
    if (mine.has(i) || r.untitled || (titled.get(fold(say)) || 0) < 2) return;
    const tag = docTags.get(c.shelf), here = shelvesNamed(tag ? tag.label[report.primary] || Object.values(tag.label)[0] : "").map((t) => t.id);
    const same = Array.from(byTitle.get(fold(say)) || []).find((x) => !used.has(x.id) && (noCategory.has(i) || here.includes(x.shelf))
      && FIELDS_OF_TEXT.every((f) => take.every((l) => !(r[f] && r[f][l]) || tidy(r[f][l]) === tidy((x[f] || {})[l]))));
    if (same) { mine.set(i, same); used.add(same.id); }
  });
  const replies = [], landing = [];
  rows.forEach(({ i, c, r, say }) => {
    const tag = docTags.get(c.shelf), label = tag ? tag.label[report.primary] || Object.values(tag.label)[0] : "";
    const here = noCategory.has(i) ? [] : shelvesNamed(label).map((t) => t.id);
    const named = r.untitled ? [] : Array.from(byTitle.get(fold(say)) || []);
    let hit = mine.get(i) || null;
    if (!hit && choices.match !== "new") {
      /* By title and category; by title alone only where one reply of the catalog and one of the file have it. */
      const there = named.filter((x) => here.includes(x.shelf));
      const one = there.length === 1 ? there[0] : named.length === 1 && titled.get(fold(say)) === 1 ? named[0] : null;
      if (one && !used.has(one.id)) hit = one;
    }
    if (hit) {
      used.add(hit.id);
      matched++;
      byOwnId = byOwnId || hit.id === ownId(i);
      const changes = [];
      FIELDS_OF_TEXT.forEach((field) => take.forEach((l) => {
        const now = r[field] && r[field][l];
        if (now && !(r.untitled && field === "title") && tidy(now) !== tidy((hit[field] || {})[l])) changes.push({ field, lang: l });
      }));
      const moved = !noCategory.has(i) && !!label && !here.includes(hit.shelf);
      if (moved) changes.push({ field: "shelf", lang: "" });
      if (r.k && tidy(r.k) !== tidy(hit.k)) changes.push({ field: "k", lang: "" });
      if (r.requests && asked(r.requests, docTags) !== asked(hit.requests, held)) changes.push({ field: "requests", lang: "" });
      /* A retired reply stays retired, and is counted apart so that nobody takes it for one in use. */
      if (!changes.length) { (hit.retired ? retired : same).push(Object.assign(at(i), { id: hit.id, title: say })); return; } /* plant:retired-told */
      if (hit.retired) r.checks.push({ kind: "retired" });
      Object.assign(r, { op: "change", id: hit.id, was: hit, changes, shelf: moved ? here[0] || "" : hit.shelf,
        shelfNew: moved && !here.length ? label : "" });
    } else {
      r.op = "new";
      if (!F.idOk(r.id) || byId.has(r.id) || used.has(r.id)) {
        const base = "c-" + crypto.createHash("sha256").update(JSON.stringify([r.sheet, r.row, r.title, r.body])).digest("hex").slice(0, 24);
        r.id = base;
        for (let n = 2; byId.has(r.id) || used.has(r.id); n++) r.id = base + "-" + n;
      }
      used.add(r.id);
      /* A title the catalog already has, on a row that no rule ties to one reply, is for the person to look at. */
      if (named.length && choices.match !== "new") r.checks.push({ kind: "title" });
      const copy = holding(r.body);
      if (copy) r.checks.push({ kind: "copy", value: (copy.title || {})[primary] || Object.values(copy.title || {})[0] || copy.id }); /* plant:same-text */
      /* Two rows of a sheet with one text; running text and a document have no rows to name. */
      const text = JSON.stringify(textOf(r.body)), twin = firstAt.get(text);
      if (!twin) firstAt.set(text, r);
      else if (!copy && !textual && made.source !== "word") r.checks.push({ kind: "samerow", value: twin.row + (twin.sheet === r.sheet ? "" : ", " + twin.sheet) });
      let shelf = "", shelfNew = "";
      if (noCategory.has(i)) {
        r.noCategory = true;
        const chosen = String(choices.shelf || ""), found = shelvesNamed(label)[0];
        if (chosen.charAt(0) === "=") shelfNew = chosen.slice(1);
        else if (chosen) shelf = chosen;
        else if (found) shelf = found.id;
        else shelfNew = (tag && (tag.label[primary] || label)) || "No category";
      } else if (here.length) shelf = here[0];
      else shelfNew = label;
      r.shelf = shelf; r.shelfNew = shelfNew;
      if (!bare && !r.body[primary]) r.bare = true;
    }
    if (doubtful.has(i)) r.checks.push({ kind: "lang" });
    const token = unfilled.get(c.id);
    const gap = token || gapsIn(r).find((g) => gaps.get(gapKey(g)) > 1);
    if (gap) r.checks.push({ kind: "token", value: gap }); /* plant:name-gaps */
    if (Object.values(r.title).concat(Object.values(r.body)).some((v) => v.indexOf("\uFFFD") >= 0)) r.checks.push({ kind: "letters" });
    const error = Object.values(r.body).map(tidy).find((v) => ERROR_VALUE.test(v));
    if (error) r.checks.push({ kind: "error", value: error });
    replies.push(r);
    landing.push(c);
  });

  /* A language is asked for only of text that names none, in a catalog of more than one: of running text where some reply reads
     as neither and no language is most of the replies' (in a catalog holding a language not told apart, wherever one does), of a
     table where nothing was read for sure. */
  const blind = langs.some((l) => !KNOWN.includes(l));
  const guesses = replies.map((r) => plainly(Object.values(r.body)[0]));
  const readingAs = (l) => guesses.filter((g) => g === l).length;
  const unsure = !choices.lang && langs.length > 1 && (textual || (made.byRow && !made.unread)
    ? guesses.includes(null) && (blind || readingAs("en") === readingAs("pl")) : made.unread) ? "lang" : "";
  const count = (test) => replies.filter(test).length;
  /* What was changed is counted over the replies that would land, not over the rows left out. */
  const kept = new Set(replies.map((r) => r.sheet + "\n" + r.row));
  Object.keys(changed).forEach((k) => { changed[k] = changed[k].filter((c) => kept.has(c.sheet + "\n" + c.row)); });
  /* The sentence about replies with no category counts the same ones. */
  const n = changed.noCategory.length, frame = noCategoryNote(n).said.frame;
  const told = report.findings.findIndex((f) => f.said && f.said.frame === frame);
  if (told >= 0 && !n) report.findings.splice(told, 1);
  else if (told >= 0) {
    const said = noCategoryNote(n);
    report.findings[told] = Object.assign({}, report.findings[told], { what: said.message, said: said.said });
  }
  if (landing.length !== doc.cards.length) countOver(F, doc, report, landing);
  return {
    replies, out, same, retired, foreign, take, primary, unsure, changed, matched, byId: byOwnId,
    shelves: Array.from(new Set(replies.filter((r) => r.shelfNew).map((r) => r.shelfNew))), doubled: made.doubled,
    columns: report.columns.map((c) => Object.assign({ first: made.first[c.header] || "" }, c)),
    guessed: report.columns.some((c) => c.rule === "guessed by content"),
    guessedTitle: (report.columns.find((c) => c.rule === "title guessed by content") || {}).header || "",
    sheets: made.sheets, textual: made.textual, word: made.source === "word",
    titled: made.source === "word" && made.loose.some((l) => !l), encoding: report.encoding, encodings: made.samples, notes: report.findings,
    counts: { replies: replies.length, new: count((r) => r.op === "new"), change: count((r) => r.op === "change"),
      same: same.length, retired: retired.length, out: out.length, check: count((r) => r.checks.length) },
    doc, report, catalog,
  };
}

/* The counts of what would land alone: what the engine says of those replies. */
function countOver(F, doc, report, cards) {
  const used = new Set();
  cards.forEach((c) => { used.add(c.shelf); (c.requests || []).forEach((id) => used.add(id)); });
  const sub = Object.assign({}, doc, { cards, tags: doc.tags.filter((t) => used.has(t.id)) });
  sub.hash = F.contentHash(sub);
  const ids = new Set(cards.map((c) => c.id));
  const twins = new Set((report.duplicates.exact || []).map((d) => d.twin).filter((id) => ids.has(id)));
  const { found, engineLint, awaits } = cards.length ? engineFindings(F, Engine.lint().lintCatalog, sub, twins)
    : { found: [], engineLint: null };
  report.findings = report.findings.filter((f) => !f.engine).concat(found);
  if (engineLint) report.engineLint = lintBlock(engineLint, awaits);
  report.errors = report.findings.filter((f) => f.severity === "error").length;
  report.warnings = report.findings.filter((f) => f.severity === "warning").length;
  report.awaiting = report.findings.filter((f) => f.severity === "awaiting").length;
}

function nothing() {
  return { replies: [], out: [], same: [], retired: [], foreign: [], take: [], primary: "", unsure: "", changed: {}, matched: 0, byId: false, doubled: [],
    shelves: [], columns: [], guessed: false, sheets: null, encoding: "", encodings: null, notes: [],
    counts: { replies: 0, new: 0, change: 0, same: 0, retired: 0, out: 0, check: 0 } };
}

/** What a refused reading can still say: the headings, so that a column can be chosen, and the sheets and encodings. */
function headingsOf(file, choices, columns, held) {
  try {
    const src = examine({ buf: fs.readFileSync(file), name: file, sheets: choices.sheets, encoding: choices.encoding });
    const first = src.table.rows[0] || {};
    return { columns: src.table.head.length ? mapHeaders(src.table.head, columns, null, null, held).columns.map((c) =>
      Object.assign({ first: String(first[c.header] || "") }, c)) : [],
      sheets: src.sheets, encoding: src.encoding, encodings: src.samples };
  } catch (e) {
    if (!e || !e.said) throw e;
    return {};
  }
}

/** The chosen replies of a reading (all where `ids` is null) as a catalog document: a change is the catalog's card with the
 *  changed text laid over it, a new reply a new card; only the categories and scenarios they name. */
async function buildImport(reading, ids) {
  const F = await Engine.format();
  const { doc, catalog, take } = reading;
  const chosen = ids == null ? reading.replies : reading.replies.filter((r) => ids.includes(r.id));
  const held = new Map((catalog.tags || []).map((t) => [t.id, t])), from = new Map(doc.tags.map((t) => [t.id, t]));
  const tags = new Map();
  const free = (id) => { let x = id, n = 2; while (held.has(x) || tags.has(x)) x = id.slice(0, F.ID_MAX - 4) + "-" + n++; return x; };
  const keep = (id) => { if (held.has(id) && !tags.has(id)) tags.set(id, held.get(id)); return id; };
  const made = new Map(), asked = new Map();
  const shelfNamed = (name) => {
    if (!made.has(name)) {
      const same = doc.tags.find((t) => t.kind === "shelf" && Object.values(t.label).some((v) => v === name));
      const label = same ? Object.assign({}, same.label) : Object.fromEntries(take.map((l) => [l, name]));
      const id = free(same ? same.id : idOf(F, F.tagId, "t-", name));
      tags.set(id, { id, kind: "shelf", label });
      made.set(name, id);
    }
    return made.get(name);
  };
  /* A scenario the catalog already words the same is that one. */
  const request = (id) => {
    if (!asked.has(id)) {
      const t = from.get(id), same = (catalog.tags || []).find((h) => h.kind === "request" && wordsOf(h) === wordsOf(t));
      if (same) asked.set(id, keep(same.id));
      else { const nid = free(id); tags.set(nid, Object.assign({}, t, { id: nid })); asked.set(id, nid); }
    }
    return asked.get(id);
  };
  const cards = chosen.map((r) => {
    if (r.op === "change") {
      const card = JSON.parse(JSON.stringify(r.was));
      r.changes.forEach(({ field, lang }) => {
        if (field === "shelf") card.shelf = r.shelf || shelfNamed(r.shelfNew);
        else if (field === "k") card.k = r.k;
        else if (field === "requests") card.requests = r.requests.map(request);
        else card[field] = Object.assign({}, card[field], { [lang]: r[field][lang] });
      });
      keep(card.shelf);
      (card.requests || []).forEach(keep);
      return card;
    }
    const card = { id: r.id, shelf: r.shelf ? keep(r.shelf) : shelfNamed(r.shelfNew), title: r.title, body: r.body, bodyShape: r.bodyShape };
    if (r.note) card.note = r.note;
    if (r.k) card.k = r.k;
    if (r.requests) card.requests = r.requests.map(request);
    return card;
  });
  const out = Object.assign({}, doc, { cards, tags: Array.from(tags.values()),
    langs: take.map((code) => (doc.langs || []).find((l) => l.code === code) || { code, label: code.toUpperCase() }) });
  out.hash = F.contentHash(out);
  return out;
}

export { readImport, buildImport };
