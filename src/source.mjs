/* WHAT THE FILE IS, DECIDED BEFORE ANYTHING IS MAPPED. Boards 641 and 642.
 *
 *     import { examine } from "./src/source.mjs";
 *     const src = examine({ file });   // { source, shape, table, fork, notes, ... }
 *
 * Two questions used to be answered by assumption. What kind of file is this - a CSV, or a
 * workbook nobody could open at all - and what shape is inside it: a table with a header row,
 * or one column that comes round in a cycle, or a pile with no structure in it. Both are
 * answered here, from the bytes, and the answer is what the wizard shows before a single
 * column is mapped.
 *
 * THE FORK IS OFFERED AFTER THE FILE HAS BEEN READ (by ruling), which is
 * board 642 and is the reason this module exists rather than a flag on the importer. Whether to
 * spend a model on an import is a choice a person makes, and it cannot be made honestly before
 * the shape is known: a table needs no model, a periodic column needs no model, and a pile with
 * neither is exactly where one earns its keep. So:
 *
 *   - the DETERMINISTIC path is the default wherever structure was found. It is exact, it costs
 *     nothing and it sends nothing off the desk, and those three are stated in `fork` rather
 *     than left for a person to infer from the absence of a warning.
 *   - the MODEL is PROPOSED, never taken, and only where no structure was found. `fork.model`
 *     carries what would be sent and how much of it, because Studio's rulebook says the only
 *     outward call is on the customer's own key, explicit and per action.
 *   - the deterministic table is returned WHATEVER the fork says. A person who declines the
 *     model, or whose key runs out in the middle of an import, still gets what the reader could
 *     find on its own: nothing a model touches is ever the only copy of anything.
 *
 * NOTHING HERE MAPS A COLUMN, GUESSES A LANGUAGE OR WRITES A CARD. What comes back is the table
 * src/csv.mjs's table() would have returned for the same content, so every verdict downstream -
 * the column rules, the language detection, the engine's own lint - is the one a real CSV would
 * have got, and a periodic column is not a second importer.
 */
import fs from "node:fs";
import { decode, rows as csvRows, table as csvTable, agreedWidth, delimiterOf } from "./csv.mjs";
import { readWorkbook, sheetGrid, trimGrid, firstSheetWithCells, colNumber, zipEntries } from "./workbook.mjs";
import { readWord, wordSegments, tableLines, unreadNotes, isWordZip, oldDocument, notWord, WORD_NAME } from "./word.mjs";
import { detect } from "./lang.mjs";
import { detectPeriod, proposePeriodic } from "./periodic.mjs";
import { adapt, shapeOf, COLUMNS as EXPORT_COLUMNS } from "./adapt.mjs";
import { refuse, noteOf, counted } from "./refusal.mjs";
import { mapColumn, mapHeaders, languageNamed, knownLanguage, guessColumns, fuller, key as wordKey } from "./mapping.mjs";
import { splitPaste } from "./paste.mjs";

/* Score bands for periodic cycle clarity (adjustable). */
const CYCLE_BANDS = {
  high: 0.90,
  mid: 0.75,
};

const ZIP_MAGIC = [0x50, 0x4B, 0x03, 0x04];

/** A workbook by its bytes and not by its name. An export saved with the wrong extension is
 *  ordinary, and the first four bytes are not a guess. */
function looksLikeZip(buf) {
  return buf.length >= 4 && ZIP_MAGIC.every((b, i) => buf[i] === b);
}

/** A name is present when, after the same trim csvTable uses, it is a non-empty
 *  string. A first row is a header only if every column of the agreed width that
 *  holds a non-empty cell in any row has a present name: an empty name over empty
 *  cells is not a missing name, and an empty name over content is not a header. */
function headerNamesPresent(raw, width) {
  if (!raw.length) return false;
  const head = raw[0].map(h => String(h).trim());
  for (let j = 0; j < width; j++) {
    if (head[j]) continue;
    if (raw.some(r => String(r[j] == null ? "" : r[j]).trim())) return false;
  }
  return true;
}

/** Three ways csvTable drops a body cell: past the header, under an empty
 *  name, or under a name a later column repeats. Counted apart so one kind
 *  of loss cannot hide another, with the file's rows the first two were in. */
function lossesFrom(raw, head, numbers) {
  const lastAt = new Map();
  head.forEach((h, j) => { if (h) lastAt.set(h, j); });
  let extra = 0, unnamed = 0, overwritten = 0;
  const extraRows = new Set(), unnamedRows = new Set();
  for (let i = 1; i < raw.length; i++) {
    raw[i].forEach((c, j) => {
      if (!String(c == null ? "" : c).trim()) return;
      if (j >= head.length) { extra++; extraRows.add(numbers[i]); }
      else if (!String(head[j] || "").trim()) { unnamed++; unnamedRows.add(numbers[i]); }
      else if (lastAt.get(head[j]) !== j) overwritten++;
    });
  }
  return { extra, unnamed, overwritten, extraRows: [...extraRows], unnamedRows: [...unnamedRows] };
}

/* ---- where the headings are ----------------------------------------------------------------
 * A file may open on a title, on empty rows, or head its columns in two rows, one of them naming languages. */
const TITLE_ROWS = 20, NEAR_ROWS = 5;
const filled = (r) => r.filter(v => String(v == null ? "" : v).trim()).length;
const languageCode = (v) => {
  const s = String(v == null ? "" : v).trim();
  return s ? (knownLanguage(s.toLowerCase()) || languageNamed(s)) : null;
};
const languageRow = (r) => !!r && filled(r) > 0 && r.every(v => !String(v == null ? "" : v).trim() || languageCode(v));
const takesLanguage = (name) => { const c = mapColumn(name); return ["title", "body", "note"].includes(c.field) && !c.lang; };
/* Headings nobody knows pass over the rows above them only where they read as labels, never as lines of prose. */
const labels = (r) => r.every(v => { const s = String(v == null ? "" : v).trim(); return s.length <= 30 && s.split(/\s+/).length <= 4; });

/** `{ at, next, names }`: the row of `rows` that heads the columns, the first row of content after it, and the names. Rows of
 *  one cell and rows naming only languages are passed over; a row near the top with a name some field claims, else the first
 *  row left where it reads as labels, else the first row. */
function headingRows(rows) {
  const heads = [];
  for (let i = 0; i < Math.min(rows.length, TITLE_ROWS); i++)
    if (!languageRow(rows[i]) && filled(rows[i]) >= 2) heads.push(i);
  const named = heads.slice(0, NEAR_ROWS).find(i => rows[i].some(v => String(v).trim() && mapColumn(v).field));
  const at = named != null ? named : heads.length && (heads[0] === 0 || labels(rows[heads[0]])) ? heads[0] : 0;
  let names = (rows[at] || []).map(h => String(h).trim()), next = at + 1;
  const above = at > 0 && languageRow(rows[at - 1]) ? rows[at - 1] : null;
  /* The row under the headings names languages only where the heading above each is blank, repeated or could take one. */
  const under = rows[at + 1];
  const twice = (n) => n && names.indexOf(n) !== names.lastIndexOf(n);
  const below = !above && languageRow(under) && under.some((v, j) => String(v).trim() && (!names[j] || twice(names[j])))
    ? under : null;
  const langs = above || below;
  if (langs) {
    let lang = null, name = "";
    names = names.map((n, j) => {
      const code = languageCode(langs[j]);
      if (code) lang = code;
      if (n) name = n;
      const own = above ? lang : code;
      const base = n || (below && code ? name : "");
      return own && base && takesLanguage(base) ? base + " (" + own + ")" : n;
    });
    if (below) next = at + 2;
  }
  return { at, next, names };
}

/* A heading that reads as a reply is one. */
const aReply = (h) => { const s = String(h).trim(); return s.length > 30 && s.split(/\s+/).length >= 5; };
const lettered = (j) => (j < 26 ? "" : String.fromCharCode(64 + Math.floor(j / 26))) + String.fromCharCode(65 + (j % 26));

/** Where no heading names a field and the heading over the guessed text is itself a reply, the file has none: its first row is
 *  content, and the columns are lettered. */
function unheaded(grid, head) {
  if (head.names.some(n => mapColumn(n).field)) return head;
  const body = grid.slice(head.next);
  const guess = guessColumns(head.names, h => body.map(r => r[head.names.indexOf(h)]));
  const text = guess && Object.keys(guess).find(h => guess[h] === "body");
  return text && aReply(text) ? { at: head.at, next: head.at, names: head.names.map((n, j) => lettered(j)) } : head;
}
const headed = (grid) => unheaded(grid, headingRows(grid));

/** Several sheets as one table. A column goes to the one standing for its field and language, else to the one of its name; a
 *  column naming no language takes the main one. On one sheet a field takes one column, the fuller, and a second keeps its own.
 *  Each row keeps its sheet, and on a sheet with no category column the sheet's name is its category. */
function sheetsTable(chosen, named, primary) {
  const mapped = chosen.map(t => mapHeaders(t.head.names, {}).columns);
  const main = primary || (mapped.flat().find(c => c.field === "body" && c.lang) || {}).lang || "";
  const speaks = ["title", "body", "note"];
  const names = new Map(), heads = new Map(), tabled = new Set();
  /* The text under a document's headings keeps a column of its own name: what it shares a field with is settled, and said, by
     the import. */
  const own = new Set(chosen.some(t => t.prose) ? ["Text"] : []);
  const keys = chosen.map((t, s) => {
    const taken = [], used = new Set();
    const values = (j) => t.body.map(r => r[j]);
    t.head.names.map((n, j) => j).sort((a, b) => fuller(values(a), values(b)) || a - b).forEach((j) => {
      const n = t.head.names[j], c = mapped[s][j];
      if (!n || t.head.names.indexOf(n) !== j) return;
      let key = c.field && !own.has(n) ? c.field + " " + (speaks.includes(c.field) ? c.lang || main : "") : " " + n;
      if (used.has(key)) key = " " + n;
      used.add(key);
      taken[j] = key;
    });
    taken.forEach((key, j) => {
      if (!key) return;
      if (!heads.has(key)) heads.set(key, new Map());
      if (t.body.some(r => String(r[j] == null ? "" : r[j]).trim())) heads.get(key).set(wordKey(t.head.names[j]), t.head.names[j]);
      if (!t.prose) tabled.add(key);
      const had = names.get(key);
      if (!had || (!mapColumn(had).lang && mapColumn(t.head.names[j]).lang)) names.set(key, t.head.names[j]);
    });
    return taken;
  });
  const head = [], at = new Map(), rows = [], dup = new Set(), unnamed = [];
  keys.forEach(taken => taken.forEach((key) => {
    if (!key || at.has(key)) return;
    let h = names.get(key);
    for (let k = 2; head.includes(h); k++) h = names.get(key) + " " + k;
    head.push(h);
    at.set(key, h);
  }));
  chosen.forEach((t, s) => {
    const to = t.head.names.map((n, j) => {
      if (!n) return null;
      const first = t.head.names.indexOf(n);
      if (first !== j) dup.add(n);
      return at.get(keys[s][first]);
    });
    const sheetIsShelf = named && !mapped[s].some(c => c.field === "shelf");
    t.body.forEach((r, k) => {
      if (!filled(r)) return;
      const o = { __row: t.top + t.head.next + k + 1 };
      if (named) o.__sheet = t.sheet.name;
      if (sheetIsShelf) o.__shelf = t.sheet.name;
      if (t.down.has(o.__row)) o.__merged = true;
      to.forEach((h, j) => { if (h) o[h] = r[j] == null ? "" : r[j]; });
      r.forEach((v, j) => { if (!t.head.names[j] && String(v == null ? "" : v).trim()) unnamed.push(o.__row); });
      rows.push(o);
    });
  });
  /* Headings of different names that went to one column, and the columns no table has. */
  const merged = Array.from(heads.values()).filter(m => m.size > 1).map(m => Array.from(m.values()));
  const untabled = Array.from(at.keys()).filter(key => !tabled.has(key)).map(key => at.get(key));
  return { head, rows, duplicateHeaders: Array.from(dup), unnamed, merged, untabled };
}

/** A region merged down the rows carries its value to each row it covers that holds anything else, below the headings. */
function fillDown(grid, merges, top, left, first, filledRow) {
  const out = grid.map(r => r.slice());
  (merges || []).forEach((ref) => {
    const m = /^([A-Z]+)(\d+):[A-Z]+(\d+)$/.exec(ref);
    if (!m) return;
    const col = colNumber(m[1]) - 1 - left, from = +m[2] - 1 - top, to = +m[3] - 1 - top;
    if (col < 0 || from < first || from >= grid.length || !String(grid[from][col] || "").trim()) return;
    for (let r = from + 1; r <= Math.min(to, grid.length - 1); r++)
      if (filled(grid[r]) && !String(out[r][col] || "").trim()) { out[r][col] = grid[from][col]; if (filledRow) filledRow(r); }
  });
  return out;
}

/** The file as lines, not as CSV fields. Used only when commas are present and the
 *  rows do not agree, so a comma inside a sentence is not a column break. */
function lineCells(text) {
  const s = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
  return s.split(/\r\n|\n|\r/).filter(line => line.trim());
}

/* BLANK LINES ARE THE ONE STRUCTURE A FILE OF REPLIES RELIABLY HAS.
 * A customer with no export pastes their replies into a text file, one under another
 * with a blank line between, and the reader threw the blank lines away before it looked for a
 * cycle. Six replies whose bodies ran to two lines became thirteen line-cells with titles and
 * bodies mixed, and eight replies of two and three lines came out "a cycle of 7, explaining all
 * of the variation": a confident cut in the wrong places, which is worse than no cut at all.
 *
 * So a block of lines between blank lines is one cell, unless every block has the same number
 * of lines AND the lines come round in a cycle of exactly that length from the first line, in
 * which case the blocks ARE the cycle and reading the lines finds it as it always did (a title
 * line over a body line, blank, and again). A blank line inside a quoted CSV field is part of
 * the field, not a break, so the blocks are asked for only where the CSV reading itself has a
 * blank row.
 *
 * AND A FILE OF BLOCKS HAS NO HEADING. A one-column CSV names its column in its first row; a
 * text file of replies has a reply there, and reading it as the column's name lost the first
 * reply into a heading nobody wrote. The column is named BLOCK_HEAD instead, which no alias
 * claims, so the reply is content and a person says what it becomes.
 */
const BLOCK_HEAD = "blocks";

function blocksOf(text) {
  const s = text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text;
  const out = [];
  let cur = [];
  s.split(/\r\n|\n|\r/).forEach(line => {
    if (line.trim()) cur.push(line);
    else if (cur.length) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  return out;
}

/** The running text of a file that has no table and no replies under headings of their own, for a person to cut: {text, head, encoding,
 *  encodings, notes}, `head` the line of its one heading or -1. Null for any other file. A .txt is a table where its rows are
 *  parted alike, by tabs or under a heading that names a field. */
function runningText(o) {
  const buf = bufOf(o), name = String(o.name || o.file || "");
  const found = (text, more) => (text.trim() ? Object.assign({ text, head: -1, encoding: "", encodings: null, notes: [] }, more) : null);
  if (looksLikeZip(buf)) {
    if (!isWordZip(zipEntries(buf, WORD_NAME.test(name)))) return null;
    const doc = readWord(buf), heads = doc.blocks.filter(b => b.kind === "h");
    if (heads.length > 1 || doc.blocks.some(b => b.kind === "table" && b.grid[0].length > 1 && dataTable(b))) return null;
    const lines = [];
    let head = -1;
    doc.blocks.forEach((b) => {
      if (b.kind === "h") head = lines.length;
      lines.push(...(b.kind === "blank" ? [""] : b.kind === "table" ? tableLines(b.grid) : String(b.text).split("\n")));
    });
    return found(lines.join("\n"), { head,
      notes: unreadNotes(doc.unread).map(n => ({ severity: "warning", what: n.message, said: n.said, loss: true })) });
  }
  if (!/\.(txt|text|md)$/i.test(name) || exportOf(buf)) return null;
  const dec = decode(buf, o.encoding), delim = delimiterOf(dec.text, r => headingRows(r).at);
  const raw = csvRows(dec.text, delim).filter(r => r.some(v => String(v).trim())), head = headingRows(raw);
  if ((delim === "\t" || head.names.some(n => mapColumn(n).field)) && agreedWidth([head.names].concat(raw.slice(head.next))) >= 2) return null;
  return found(dec.text.replace(/^\uFEFF/, ""), { encoding: dec.encoding, encodings: dec.samples });
}
/** Whether a Word table holds replies: a heading names their text, or a column reads as one. */
function dataTable(b) {
  const head = headed(b.grid), body = fillDown(b.grid, b.merges, 0, 0, head.next, () => {}).slice(head.next);
  return body.some(filled) && (head.names.some(n => mapColumn(n).field === "body")
    || !!guessColumns(head.names, h => body.map(r => r[head.names.indexOf(h)])));
}

/** The table a grid of cells means, by the same three rules src/csv.mjs's table() follows:
 *  the first row names the columns, a row of nothing but white space is not a row, and a
 *  short row's missing cells are empty rather than undefined. The row numbers are the
 *  workbook's own, so a finding points at the cell a person can go and look at. */
function gridTable(grid, top) {
  const head = (grid[0] || []).map(h => String(h).trim());
  const dup = head.filter((h, i) => h && head.indexOf(h) !== i);
  const body = [];
  for (let i = 1; i < grid.length; i++) {
    const r = grid[i];
    if (!r.some(v => String(v).trim())) continue;
    const o = { __row: top + i + 1 };
    head.forEach((h, j) => { if (h) o[h] = r[j] == null ? "" : r[j]; });
    body.push(o);
  }
  return { head, rows: body, duplicateHeaders: Array.from(new Set(dup)) };
}

/* ---- the fork ----------------------------------------------------------------------------- */

/** What a model would be handed, measured rather than described: a person deciding whether to
 *  send their content somewhere is owed the size of what leaves. */
function wouldSend(values) {
  const characters = values.reduce((a, v) => a + String(v == null ? "" : v).length, 0);
  return { cells: values.length, characters,
           kilobytes: Math.round(Buffer.byteLength(values.join("\n"), "utf8") / 102.4) / 10 };
}

function forkFor(shape, values, provider) {
  const found = shape !== "column";
  const deterministic = {
    name: "deterministic",
    available: true,
    byDefault: found,
    what: found
      ? (shape === "table" ? "read the header row and map the columns"
                           : "read the repeating cycle and map its positions")
      : "import the file as one column and let a person split it by hand",
    exact: true, sends: "nothing leaves this desk", costs: "nothing",
  };
  const modelWhat = noteOf("ask a model to find the replies in the text");
  const model = {
    name: "model",
    available: !!provider,
    proposed: !found,
    byDefault: false,
    provider: provider || null,
    what: modelWhat.message,
    said: modelWhat.said,
    wouldSend: wouldSend(values),
    why: found
      ? "the file has a structure the reader can follow, so a model would be spending a key on"
        + " a question already answered"
      : "no structure was found in the file, which is where a model is worth asking",
    fixableWithout: true,
  };
  return { paths: [deterministic, model], byDefault: "deterministic",
           why: found ? deterministic.what : model.why };
}

/* ---- the file as it actually is -------------------------------------------------------
 *
 * A COVER THAT SHOWS THE FILE RATHER THAN ASSERTING WHAT WAS FOUND IN IT (by ruling,
 * for a table and for a column alike): the top of the person's own file is
 * drawn beside the reading, so the reader's guess becomes checkable in one glance instead of
 * trusted. That needs the file's OWN cells on the wire - not the import's, which are trimmed,
 * mapped and renamed by the time anything downstream sees them - and it needs them from the one
 * reader, or the cover would be a second reader board 641 was about.
 *
 * SMALL BY CONSTRUCTION, because a plan is made again on every change to the mapping and a
 * refusal carries this too: a header and two rows, or three repeats of a cycle, or six blocks
 * of a pile, each cell cut at 400 characters. Nothing here is a presentation decision - where a
 * cell is cut for the eye is the screen's, and it cuts again.
 */
const SAMPLE_CELL = 400;
const sampleCell = (v) => {
  const s = String(v == null ? "" : v);
  return s.length > SAMPLE_CELL ? s.slice(0, SAMPLE_CELL) : s;
};

function sampleOf(shape, rows0, column, periodic) {
  if (shape === "table" && rows0 && rows0.length) {
    return { kind: "table", head: rows0[0].map(sampleCell),
             rows: rows0.slice(1, 3).map(r => r.map(sampleCell)),
             under: Math.max(0, rows0.length - 1) };
  }
  if (shape === "periodic" && periodic && column) {
    const p = periodic.period | 0, skip = periodic.skip | 0;
    const repeats = [];
    for (let i = skip; p > 0 && i + p <= column.length && repeats.length < 3; i += p)
      repeats.push(column.slice(i, i + p).map(sampleCell));
    /* The roles are NOT repeated here: they are already on the reading, under `periodic`, and a
       sample carrying its own copy is two answers to one question. */
    return { kind: "cycle", repeats, times: periodic.cycles | 0 };
  }
  if (shape === "column" && column)
    return { kind: "pile", cells: column.slice(0, 6).map(sampleCell),
             more: Math.max(0, column.length - 6) };
  return null;
}

/** The bytes, from whichever of the three a caller gave. One place, so that a reading and an
 *  attempt at one cannot differ in what they read before they differ in what they found. */
function bufOf(o) {
  return o.buf ? o.buf
    : (o.text != null ? Buffer.from(String(o.text), "utf8") : fs.readFileSync(o.file));
}

/* A hidden row is still read, and a sheet that is not visible is still the import when no
   visible sheet has a cell. The cover says which. These sentences are English until a twin
   exists; the missing-twin list cannot hold them while its own gate wants that list empty. */
function reportHidden(sheet, note) {
  const n = (sheet && sheet.hiddenRows) || 0;
  if (n) note("warning", noteOf("hidden rows read on the sheet \"{SHEET}\": {N}. They are in the import",
    { SHEET: sheet.name, N: n }));
  if (sheet && sheet.state !== "visible")
    note("warning", noteOf("the sheet \"{SHEET}\" is hidden, and no visible sheet has anything in"
      + " its cells, so the import is this sheet's cells", { SHEET: sheet.name }));
}

/* ---- the whole answer ---------------------------------------------------------------------- */

/** Read a file and say what it is. `file` or `buf` or `text`; `provider` is the name of the
 *  model door the project has configured, or nothing, and is only reported. */
function examine(o) {
  const opts = o || {};
  const buf = opts.pieces ? null : bufOf(opts);
  const notes = [];
  /* A sentence, or a frame built by noteOf() with its English as `what` and the frame beside it
     as `said`, so the wizard can say it in Polish (item 21); see the same helper in import.mjs. */
  const note = (severity, what, more) => notes.push(Object.assign(what && typeof what === "object"
    ? { severity, what: what.message, said: what.said } : { severity, what }, more));

  let source, table, column, workbook = null, encoding = "utf-8", replaced = 0, offsets = [];
  let sheetsRead = null, sure = true, samples = null;
  /* The file's own rows where there are any, kept for the sample alone: the CSV path's `raw`
     is declared below the workbook branch, so done() cannot close over it on both paths. */
  let rows0 = null;
  /* True where the cells are blocks of a text file rather than rows of a column, so the first
     one is content and not the column's name (item 2). */
  let headless = false;

  /* A text already cut (ui/cutting.js pieces): each piece a row, numbered by the line it begins at. */
  if (opts.pieces) {
    source = "text";
    rows0 = [["Title", "Text"]].concat(opts.pieces.map(p => [p.title, p.body]));
    table = gridTable(rows0, 0);
    table.rows.forEach((r, i) => { r.__row = opts.pieces[i].at; r.__prose = true; });
    return Object.assign(done(rows0.map(r => r[0]), "table"), { prose: { header: "Text", alone: true } });
  }

  /* A compound file is an old Word or Excel document, or a password-protected one; by its name and its streams. */
  const fileName = String(opts.name || opts.file || "");
  const compound = buf.length >= 8 && buf.readUInt32LE(0) === 0xE011CFD0;
  if (compound) {
    if (WORD_NAME.test(fileName) || buf.includes(Buffer.from("WordDocument", "utf16le"))) throw oldDocument();
    zipEntries(buf);
  }
  const wordNamed = WORD_NAME.test(fileName);
  const zipped = looksLikeZip(buf) ? zipEntries(buf, wordNamed) : null;
  if (zipped && isWordZip(zipped)) return wordDocument();
  if (wordNamed && !(zipped && zipped.has("xl/workbook.xml"))) throw notWord();
  if (buf.toString("latin1", 0, 5) === "{\\rtf") throw notWord();

  if (looksLikeZip(buf)) {
    source = "workbook";
    workbook = readWorkbook(buf);
    const withCells = workbook.sheets.filter(s => s.cells.length);
    const first = firstSheetWithCells(workbook);
    if (!first) {
      note("error", noteOf("every sheet in this workbook is empty"));
      return done([], null);
    }
    workbook.unread.forEach(u => note("warning", noteOf("not read on a sheet: {WHAT} (parts: {N}). Such content cannot become replies", { WHAT: { frame: u.what }, N: u.parts }), { loss: true }));
    workbook.notes.forEach(n => {
      if (n.what === "date-not-converted")
        note("warning", noteOf("the cell {REF} is formatted as a date and was read as the number"
          + " the file holds, not converted, because a workbook counts its dates from a starting"
          + " day of its own", { REF: n.ref }));
      if (n.what === "number-shown")
        note("warning", noteOf("the cell {REF} shows \"{SHOWN}\" and was read as that text, not as"
          + " the stored number \"{STORED}\"", { REF: n.ref, SHOWN: n.shown, STORED: n.stored }));
      if (n.what === "number-not-shown")
        note("warning", noteOf("the cell {REF} has a number format this import cannot show, so the"
          + " stored number \"{STORED}\" was kept", { REF: n.ref, STORED: n.stored }));
      if (n.what === "formula-without-value")
        note("warning", noteOf("the cell {REF} holds a formula and no saved result, so it was read"
          + " as empty. Open the workbook, let it calculate, save it and import again", { REF: n.ref }), { loss: true });
      if (n.what === "error-value")
        note("warning", noteOf("the cell {REF} holds a spreadsheet error and was read as that"
          + " error's own text", { REF: n.ref }));
      if (n.what === "shared-string-missing")
        note("error", noteOf("the cell {REF} points at text this workbook does not hold",
          { REF: n.ref }), { loss: true });
    });
    /* EVERY SHEET THAT HOLDS REPLIES IS READ: one heading a column of text, or holding long text under unfamiliar ones.
       A hidden sheet is read only where no other holds anything, or where it is named. */
    const tables = withCells.map(sheet => {
      const trimmed = trimGrid(sheetGrid(sheet));
      const grid = trimmed.rows;
      if (!grid.length || grid[0].length < 2) return { sheet, grid, has: false };
      const head = headed(grid), down = new Set();
      const body = fillDown(grid, sheet.merges, trimmed.top, trimmed.left, head.next,
        r => down.add(trimmed.top + r + 1)).slice(head.next);
      const has = head.names.some(n => mapColumn(n).field === "body")
        || !!guessColumns(head.names, h => body.map(r => r[head.names.indexOf(h)]));
      return { sheet, grid, head, body, top: trimmed.top, down, has };
    });
    const wanted = (t) => t.has && (opts.sheets ? opts.sheets.includes(t.sheet.name) : t.sheet.state === "visible" || t.sheet === first);
    let chosen = tables.filter(wanted);
    if (!chosen.length) chosen = tables.filter(t => t.sheet === first);
    sheetsRead = tables.map(t => ({ name: t.sheet.name, rows: t.body ? t.body.filter(filled).length : 0, has: t.has,
      on: chosen.includes(t) }));
    chosen.forEach(t => reportHidden(t.sheet, note)); /* plant:hidden-read */
    const other = tables.filter(t => !chosen.includes(t));
    if (other.length)
      note("warning", noteOf("Sheets not read: {NAMES}.", { NAMES: other.map(t => t.sheet.name).join(", ") }),
        { loss: true });
    const one = chosen.length === 1 ? chosen[0] : null;
    if (one && !one.head) {
      if (!one.grid.length) { note("error", noteOf("the sheet has no cell with anything in it")); return done([], null); }
      column = one.grid.map(r => String(r[0] == null ? "" : r[0]));
      return periodicOrColumn();
    }
    if (one && withCells.length === 1) {
      rows0 = [one.head.names].concat(one.body);
      table = gridTable(rows0, one.top + one.head.next - 1);
      table.rows.forEach((o) => { if (one.down.has(o.__row)) o.__merged = true; });
      return done(rows0.map(r => r[0]), "table");
    }
    table = sheetsTable(chosen.filter(t => t.head), withCells.length > 1, opts.primary);
    if (table.unnamed.length)
      note("warning", noteOf("Some fields have no heading, so they were not imported: {FIELDS}. Add a heading in the file and "
        + "import again.", { FIELDS: counted(table.unnamed.length, "{N} field", "{N} fields") }),
        { loss: true, rows: Array.from(new Set(table.unnamed)) });
    rows0 = [table.head].concat(table.rows.map(r => table.head.map(h => r[h] == null ? "" : r[h])));
    return done(rows0.map(r => r[0]), "table");
  }

  /* A SUPPORT PLATFORM'S JSON EXPORT, read by the same rules
     `node tools/adapt.mjs` writes a CSV by, into the same seven columns, and from there it is
     a table like any other: the mapping, the languages and the lint are the ones a CSV gets.
     Recognised by its first character and a parse, never by its name. A JSON file that is none
     of the four shapes is refused by name rather than read as a column of braces. */
  const exported = exportOf(buf);
  if (exported) {
    source = "export";
    encoding = exported.encoding;
    const grid = [EXPORT_COLUMNS.slice()].concat(exported.rows.map(r =>
      EXPORT_COLUMNS.map(c => r[c] == null ? "" : String(r[c]))));
    table = gridTable(grid, 0);
    rows0 = grid;
    return done(grid.map(r => r[0]), "table");
  }

  source = "csv";
  const dec = decode(buf, opts.encoding);
  encoding = dec.encoding;
  replaced = dec.replaced;
  offsets = dec.offsets || [];
  sure = dec.sure;
  samples = dec.samples;
  /* The separator the rows agree on, comma, semicolon or tab;
     a comma where none of the three makes a table, which is what this read before. */
  const delim = delimiterOf(dec.text, r => headingRows(r).at);
  const numbered = csvRows(dec.text, delim).map((r, i) => ({ r, row: i + 1 })).filter(x => x.r.some(v => String(v).trim()));
  const raw = numbered.map(x => x.r);
  /* A TABLE IS ROWS THAT AGREE, with a header of present names. Max width made a
     comma in one sentence into a spreadsheet; row agreement alone still accepts a
     first line whose second cell is empty, and csvTable then drops every cell
     under that empty name with no note, because spare counts fields past head.length. */
  const head = headingRows(raw);
  let grid = raw.length ? [head.names].concat(raw.slice(head.next)) : [];
  let lines = raw.length ? [numbered[head.at].row].concat(numbered.slice(head.next).map(x => x.row)) : [];
  const agreed = agreedWidth(grid);
  /* A text file of replies is not a table for the commas in its lines: unless a heading names a field, its blocks are read where
     most hold a title and its text. A file of single lines has no replies to tell apart. */
  if (/\.(txt|text|md)$/i.test(String(opts.name || opts.file || "")) && !head.names.some(n => mapColumn(n).field)) {
    const blocks = blocksOf(dec.text);
    if (blocks.length >= 2 && blocks.filter(b => b.length > 1).length * 2 >= blocks.length) return asReplies();
  }
  if (agreed >= 2 && headerNamesPresent(grid, agreed)) {
    /* Only what reads as a table is relabelled, so prose keeps the reading it had. */
    const bare = unheaded(raw, head);
    if (bare !== head) {
      grid = [bare.names].concat(raw.slice(bare.next));
      lines = [numbered[bare.at].row].concat(numbered.slice(bare.next).map(x => x.row));
    }
    rows0 = grid;
    /* The reader's own table refuses a quote left open; the columns are read from the headings found above. */
    csvTable(dec.text, delim);
    table = gridTable(grid, 0);
    table.rows.forEach((o) => { o.__row = lines[o.__row - 1]; });
    const lost = lossesFrom(grid, table.head, lines);
    if (lost.extra) {
      note("warning", noteOf("Some rows have more fields than the heading row, and fields with"
        + " no heading were not imported: {FIELDS} left out, from {ROWS}.", {
          ROWS: counted(lost.extraRows.length, "{N} row", "{N} rows"),
          FIELDS: counted(lost.extra, "{N} field", "{N} fields"),
        }), { loss: true, rows: lost.extraRows });
    }
    if (lost.unnamed) {
      note("warning", noteOf("Some fields have no heading, so they were not imported: {FIELDS}. Add a heading in the file and "
        + "import again.", {
          FIELDS: counted(lost.unnamed, "{N} field", "{N} fields"),
        }), { loss: true, rows: lost.unnamedRows });
    }
    if (table.duplicateHeaders.length) {
      note("warning", noteOf("Some names appear more than once in the heading row, and of the"
        + " columns sharing a name only the last was read: {NAMES} repeated, {FIELDS} left out.", {
          NAMES: counted(table.duplicateHeaders.length, "{N} name", "{N} names"),
          FIELDS: counted(lost.overwritten, "{N} field", "{N} fields"),
        }), { loss: true });
    }
    return done(grid.map(r => r[0]), "table");
  }
  const blankRow = csvRows(dec.text, delim).some(r => !r.some(v => String(v).trim()));
  const blocks = blankRow ? blocksOf(dec.text) : [];
  if (blocks.length >= 2) {
    headless = true;
    const k = blocks[0].length;
    if (blocks.every(b => b.length === k)) {
      const lines = [].concat(...blocks);
      const cyc = k === 1 ? null : detectPeriod(lines);
      if (k === 1 || (cyc.found && cyc.period === k && !cyc.skip)) {
        column = lines;
        return periodicOrColumn();
      }
    }
    column = blocks.map(b => b.join("\n"));
    /* NO CYCLE IS LOOKED FOR AMONG BLOCKS. */
    return periodicOrColumn("its " + blocks.length + " blocks of text have blank lines between"
      + " them and differ in length, so each block was read as one cell and no cycle was looked"
      + " for; nothing in a block was dropped");
  }
  if (raw.some(r => r.length > 1)) {
    column = lineCells(dec.text);
    if (agreed >= 2) {
      note("warning", noteOf("Every row has the same number of fields, but the first row has no name over a column with "
        + "content, so the file was read as one column, not a table. With a name over every column of "
        + "content, it is read as a table."));
    } else {
      note("warning", noteOf("The file has commas, but not the same number on every line, so it was read as one column, not a "
        + "table."));
    }
    return periodicOrColumn();
  }
  column = raw.map(r => String(r[0] == null ? "" : r[0]));
  return periodicOrColumn();

  /* A WORD DOCUMENT: its headed and pasted replies (src/word.mjs) and its tables of replies, each read as a sheet is, under
     the category its heading gives. Rows are numbered in the document's order. */
  function wordDocument() {
    source = "word";
    const doc = readWord(buf);
    const tables = new Map();
    const tableOf = (b) => {
      if (tables.has(b)) return tables.get(b);
      let t = null;
      if (b.grid[0].length >= 2) {
        const head = headed(b.grid), down = new Set();
        const body = fillDown(b.grid, b.merges, 0, 0, head.next, r => down.add(r + 1)).slice(head.next);
        const has = body.some(filled) && (head.names.some(n => mapColumn(n).field === "body")
          || !!guessColumns(head.names, h => body.map(r => r[head.names.indexOf(h)])));
        if (has) t = { head, body, down };
      }
      tables.set(b, t);
      return t;
    };
    const { segments, categories, above } = wordSegments(doc.blocks, (b) => !!tableOf(b));
    unreadNotes({ ...doc.unread, above }).forEach(n => note("warning", n, { loss: true }));
    const prose = segments.flatMap(g => (g.rows || []).map(r => r.text));
    const main = opts.primary || (prose.length ? detect(prose).verdict : "") || "";
    const names = categories ? ["Title", "Text", "Category"] : ["Title", "Text"];
    const loose = [], mine = [];
    const sheets = segments.map((g) => {
      if (g.rows) {
        g.rows.forEach((r) => { loose.push(r.loose); mine.push(true); });
        return { prose: true, sheet: { name: "" }, head: { names, next: 0 }, top: 0, down: new Set(),
          body: g.rows.map(r => names.map(n => r[n.toLowerCase()])) };
      }
      const t = tableOf(g.table);
      t.body.filter(filled).forEach(() => { loose.push(0); mine.push(false); });
      return Object.assign({ sheet: { name: g.category }, top: 0 }, t);
    });
    if (!loose.length) throw refuse("this document has no text that can become replies. Text in text boxes, headers, footers and "
      + "footnotes is not read. Move it into the body of the document and import it again", {});
    table = sheetsTable(sheets, true, main);
    if (table.unnamed.length)
      note("warning", noteOf("Some fields have no heading, so they were not imported: {FIELDS}. Add a heading in the file and "
        + "import again.", { FIELDS: counted(table.unnamed.length, "{N} field", "{N} fields") }), { loss: true });
    table.rows.forEach((o, i) => {
      o.__row = i + 1;
      o.__loose = loose[i];
      o.__prose = mine[i];
      delete o.__sheet;
      if (!o.__shelf) delete o.__shelf;
    });
    rows0 = [table.head].concat(table.rows.map(r => table.head.map(h => r[h] == null ? "" : r[h])));
    const out = done(rows0.map(r => r[0]), "table");
    /* With no table of replies the text names no language, as a paste's does not. */
    out.textual = segments.every(g => !!g.rows);
    /* A column made of the document's headings is named for what it holds, and so is it where it is said to be merged. */
    const underHeadings = segments.some(g => g.rows && g.rows.some(r => !r.loose));
    const called = { Title: underHeadings ? "Headings" : "First lines", Text: underHeadings ? "Text under headings" : "Following lines",
      Category: "Upper headings" };
    out.labels = {};
    table.untabled.forEach((h) => { if (called[h]) out.labels[h] = called[h]; });
    if (prose.length) out.prose = { header: "Text", alone: !!out.labels.Text };
    return out;
  }

  /* BLOCKS WITH MORE THAN ONE LINE ARE REPLIES AS A PASTE IS ONE: each block's first line its title. No cycle is looked for
     among blocks, which would cut a short and a long reply into pairs. */
  function asReplies() {
    source = "text";
    const starts = [];
    dec.text.split(/\r\n|\n|\r/).forEach((line, i, all) => {
      if (line.trim() && (i === 0 || !all[i - 1].trim())) starts.push(i + 1);
    });
    rows0 = [["Title", "Text"]].concat(splitPaste(dec.text, "").map(x => [x.title, x.body]));
    table = gridTable(rows0, 0);
    table.rows.forEach((o) => { o.__row = starts[o.__row - 2]; o.__prose = true; });
    return Object.assign(done(rows0.map(r => r[0]), "table"), { prose: { header: "Text", alone: true } });
  }

  /* ---- the two one-column endings, which is where the whole of 641 lives ------------------- */

  function periodicOrColumn(blockWhy) {
    const found = blockWhy
      ? { found: false, best: null, rows: column.length, considered: [], why: blockWhy }
      : detectPeriod(column);
    if (found.found) {
      const proposed = proposePeriodic(column, column.map((v, i) => i + 1), found);
      table = { head: proposed.head, rows: proposed.rows, duplicateHeaders: [] };
      const rowsCount = counted(proposed.rows.length, "{N} row", "{N} rows");
      if (found.score >= CYCLE_BANDS.high) {
        note("warning", noteOf("The file's single column repeats one pattern, so each repeat became a table row, {ROWS} in all. "
          + "The pattern is clear.", { ROWS: rowsCount }));
      } else if (found.score >= CYCLE_BANDS.mid) {
        note("warning", noteOf("The file's single column repeats one pattern, so each repeat became a table row, {ROWS} in all. "
          + "The pattern is looser in places, so check that each row holds what belongs together.", { ROWS: rowsCount }));
      } else {
        note("warning", noteOf("The file's single column repeats one pattern, so each repeat became a table row, {ROWS} in all. "
          + "The pattern is subtle, so check carefully that each row holds what belongs together.", { ROWS: rowsCount }));
      }
      if (found.ragged)
        note("warning", noteOf("The last repeat is shorter than the others, as in an export that ends"
          + " where its content ends, so the last row's missing fields were left empty."));
      if (found.skip)
        note("warning", noteOf("The column opens with something that belongs to no repeat, a heading"
          + " or a title perhaps, so it was left out of the table: {CELLS}.", {
            CELLS: counted(found.skip, "{N} cell", "{N} cells"),
          }));
      return done(column, "periodic", proposed.periodic);
    }
    /* NO PERIOD MEANS SAY SO AND FALL THROUGH, NEVER GUESS. One column, read the way a CSV of
       one column is read, and the fork proposes a model because this is the case a model is
       for. A wrong period would cut a customer's cards in the wrong place and every card after
       the first would be wrong in the same invisible way. */
    /* THE DETECTOR'S OWN ACCOUNT IS ON THE READING, `detection.why`, which the report keeps;
       the note a person reads names what was found, in a frame the screen can say in Polish. */
    note("warning", blockWhy
      ? noteOf("this file is blocks of text of different lengths with blank lines between them, so each block "
        + "was read as one cell")
      : noteOf("this file is one column with no repeating pattern in it, so it was read as one"
        + " column: {CELLS}", { CELLS: counted(column.length, "{N} cell", "{N} cells") }));
    const head = [headless ? BLOCK_HEAD : String(column[0] || "").trim()];
    const from = headless ? 0 : 1;
    table = { head, rows: column.slice(from).filter(v => String(v).trim()).map((v, i) => {
      const o = { __row: i + 1 + from };
      if (head[0]) o[head[0]] = v;
      return o;
    }), duplicateHeaders: [] };
    return done(column, "column", { detection: found });
  }

  function done(values, shape, extra) {
    return {
      source, shape: shape || "empty",
      table: table || { head: [], rows: [], duplicateHeaders: [] },
      encoding, replaced, offsets, sure, samples, sheets: sheetsRead,
      workbook: workbook
        ? { sheets: workbook.sheets.map(s => ({ name: s.name, state: s.state,
              cells: s.cells.length, rows: s.rows, columns: s.columns,
              merges: s.merges.length, hiddenRows: s.hiddenRows })),
            unread: workbook.unread, date1904: workbook.date1904 }
        : null,
      periodic: (extra && extra.period) ? extra : null,
      merged: (table && table.merged) || [],
      detection: (extra && extra.detection) ? extra.detection : null,
      fork: forkFor(shape || "empty", values, opts.provider),
      /* THE FILE ITSELF, cut small, so a cover can show it rather than assert what it says
         (642). Null where there is nothing to show: a workbook nobody could open has no
         cells, and an absence dressed as a sample would be drawn as an empty file. */
      sample: sampleOf(shape || "empty", rows0, column,
                       (extra && extra.period) ? extra : null),
      notes,
    };
  }
}

/** A JSON export's rows, or null where the bytes are not JSON at all. The shape is asked of the
 *  parsed document, so a file named .txt that holds an export is still one. */
function exportOf(buf) {
  const dec = decode(buf);
  const text = dec.text.charCodeAt(0) === 0xFEFF ? dec.text.slice(1) : dec.text;
  if (!/^\s*\{/.test(text)) return null;
  let doc;
  try { doc = JSON.parse(text); } catch { return null; }
  const shape = shapeOf(doc);
  if (!shape) throw refuse("this JSON file is none of the exports Studio reads: a list of"
    + " macros, of folders of responses, or of templates");
  return { shape, rows: adapt(shape, doc), encoding: dec.encoding };
}

/* ---- a reading that survives a refusal ------------------------------------------------
 *
 * `examine` throws when the bytes cannot be read at all - a zip that is not a workbook, a
 * password-protected book, a sheet with nothing on it - and a caller whose job is to SHOW what
 * is in a file is then left holding a sentence and no facts. The designer's layout of the wizard's
 * first cover is the reason this exists: the cover has to say what was found before it offers
 * the fork, and a file that could not be read is exactly the file a person most needs told
 * about.
 *
 * SO THE THROW BECOMES A VALUE, and nothing else changes. `src` is always an examine-shaped
 * answer and `refusal` is the Error or null; the success path is `examine` itself, to the
 * byte, and only the failure gets a shape of its own.
 */

/** WHAT CAN STILL BE SAID ABOUT A FILE THAT CANNOT BE READ AT ALL. The source is the one
 *  `examine` would have decided, from the first four bytes rather than from the name, so
 *  "we opened this as a workbook and it is not one" survives; nothing else is claimed.
 *  `fork` is NULL on purpose. A fork is a choice between two ways of importing a file and
 *  there is no way at all here, so a path marked unavailable would dress an absence up as a
 *  choice somebody could make. */
function unread(buf) {
  return { source: looksLikeZip(buf) ? "workbook" : "csv", shape: "unread",
           table: { head: [], rows: [], duplicateHeaders: [] },
           encoding: null, replaced: 0, workbook: null, periodic: null, detection: null,
           fork: null, sample: null, notes: [] };
}

/** A reading and a refusal, rather than a reading or a throw. Same arguments as `examine`. */
function attempt(o) {
  const opts = o || {};
  const buf = bufOf(opts);
  try {
    return { src: examine({ buf, name: opts.file, provider: opts.provider || null, sheets: opts.sheets, encoding: opts.encoding }), refusal: null };
  }
  catch (e) {
    /* A FAULT IN THE PROGRAM IS NOT A READING THAT FAILED. Only the refusal class - a sentence
       built for a person, carrying its frame (src/refusal.mjs) - becomes a value here. Anything
       else is a bug and goes on rising, because catching one and calling it "this file could not
       be read" ships a defect to a customer as their own problem. */
    if (!e || !e.said) throw e;
    return { src: unread(buf), refusal: e };
  }
}

export { examine, runningText, attempt, gridTable, looksLikeZip, wouldSend, CYCLE_BANDS };
