/* A WORD DOCUMENT READER WITH NO DEPENDENCY: the zip, its ceilings and the XML text of src/workbook.mjs, and a tree of its own,
 * since a document nests tables in tables. It answers the document's blocks (headings by outline level, paragraphs, blank
 * lines, tables) and a count of everything it does not read. No address in the file is ever fetched.
 *
 * A style is known by its outline level, or else by the name of a built-in, which every language of Word writes in English.
 * A paragraph in Title or Subtitle before the first heading names the document: it is no reply, and is counted.
 *
 * WHAT COMES IN. The document as it stands with its tracked changes accepted: deleted and moved-from text never, inserted and
 * moved-to text once. Hidden text and a table of contents do not, and are counted. A field gives its result and not its code.
 *
 * wordSegments() turns the blocks into replies and tables: the heading level that most often heads text gives the titles and the
 * level above it the categories, and text no title heads is split as a paste is. */
import { zipEntries, entryBytes, unescapeXml, attrs, damaged, colLetters, UNPACKED_MAX, CELL_BUDGET } from "./workbook.mjs";
import { splitPaste } from "./paste.mjs";
import { refuse, noteOf } from "./refusal.mjs";

const DEPTH_MAX = 200, NODES_MAX = 1500000, SPAN_MAX = 63, CHAIN_MAX = 20, FIELDS_MAX = 50;
const complex = () => refuse("this Word document is too large or too deeply nested to read. Split it and import the parts", {});

/** A name ending that says the person chose a document of words, whatever its bytes turn out to be. */
const WORD_NAME = /\.(docx|docm|dotx|dotm|doc|rtf|odt)$/i;
const isWordZip = (zip) => Array.from(zip.keys()).some((k) => /^word\/document\d*\.xml$/.test(k));
const oldDocument = () => refuse("this file is an old .doc document or a password-protected one, and neither can be read. Open it in "
  + "Word, save a copy as .docx without a password, and import that", {});
const notWord = () => refuse("this file is not a Word document. Open it in Word, save it as .docx, and import that", {});

/* ---- the tree ----------------------------------------------------------------------------- */

const local = (name) => name.slice(name.indexOf(":") + 1);
const KEEPS_TEXT = new Set(["t", "instrText"]);

/** The '>' that ends the tag opened at `at`, one inside a quoted value passed over; -1 where there is none. */
function tagEnd(xml, at) {
  for (let j = at + 1; j < xml.length; j++) {
    const c = xml[j];
    if (c === ">") return j;
    if (c === '"' || c === "'") { j = xml.indexOf(c, j + 1); if (j < 0) return -1; }
  }
  return -1;
}

/* One forward pass. A tag or an element with no end refuses the file at once, as do a declaration of entities, a nesting past
   DEPTH_MAX and more elements than NODES_MAX. */
function tree(xml) {
  const root = { n: "#", a: "", k: [], t: "" }, stack = [root];
  const past = (mark, from) => { const end = xml.indexOf(mark, from); if (end < 0) throw damaged(true); return end + mark.length; };
  let i = 0, made = 0;
  while (i < xml.length) {
    const at = xml.indexOf("<", i);
    if (at < 0) break;
    const top = stack[stack.length - 1];
    if (at > i && KEEPS_TEXT.has(top.n)) top.t += xml.slice(i, at);
    const c = xml[at + 1];
    if (c === "?") { i = past("?>", at + 2); continue; }
    if (c === "!") {
      if (xml.startsWith("<!--", at)) { i = past("-->", at + 4); continue; }
      if (!xml.startsWith("<![CDATA[", at)) throw damaged(true);
      i = past("]]>", at + 9);
      if (KEEPS_TEXT.has(top.n)) top.t += xml.slice(at + 9, i - 3).replace(/&/g, "&amp;");
      continue;
    }
    const gt = tagEnd(xml, at);
    if (gt < 0) throw damaged(true);
    if (c === "/") {
      if (stack.length < 2 || top.n !== local(xml.slice(at + 2, gt).trim())) throw damaged(true);
      stack.pop();
    } else {
      const self = xml[gt - 1] === "/", body = xml.slice(at + 1, self ? gt - 1 : gt), space = body.search(/\s/);
      const node = { n: local(space < 0 ? body : body.slice(0, space)), a: space < 0 ? "" : body.slice(space), k: [], t: "" };
      top.k.push(node);
      if (++made > NODES_MAX) throw complex();
      if (!self) { stack.push(node); if (stack.length > DEPTH_MAX) throw complex(); }
    }
    i = gt + 1;
  }
  if (stack.length !== 1) throw damaged(true);
  return root;
}

const child = (node, name) => (node ? node.k.find((x) => x.n === name) : undefined);
/** An attribute by its name, under the document's usual prefix or none. */
const val = (node, name) => {
  if (!node) return undefined;
  const a = attrs(node.a);
  return a["w:" + name] != null ? a["w:" + name] : a[name];
};
/** An on-off property: undefined where it is not said, else what it says. */
const toggle = (props, name) => {
  const el = child(props, name);
  return el ? !["0", "false", "off", "none"].includes(String(val(el, "val"))) : undefined;
};
/** The elements of a name, through the wrappers that stand between them and their parent. */
function members(node, name, out = []) {
  if (node) node.k.forEach((x) => {
    if (x.n === name) out.push(x);
    else if (x.n === "AlternateContent") members(child(x, "Choice") || child(x, "Fallback"), name, out);
    else if (["sdt", "sdtContent", "ins", "moveTo", "customXml", "smartTag"].includes(x.n)) members(x, name, out);
  });
  return out;
}

/* ---- styles and numbering ----------------------------------------------------------------- */

function stylesOf(doc) {
  const styles = new Map();
  let usual = null;
  members(doc && child(doc, "styles"), "style").forEach((s) => {
    const id = val(s, "styleId"), pPr = child(s, "pPr"), numPr = child(pPr, "numPr");
    if (val(s, "type") === "paragraph" && ["1", "true", "on"].includes(val(s, "default"))) usual = id;
    const name = String(val(child(s, "name"), "val") || ""), heading = /^heading ([1-9])$/i.exec(name);
    const level = val(child(pPr, "outlineLvl"), "val");
    styles.set(id, { basedOn: val(child(s, "basedOn"), "val"), outline: level != null ? level : heading ? heading[1] - 1 : undefined,
      title: /^(sub)?title$/i.test(name) || undefined,
      numId: val(child(numPr, "numId"), "val"), ilvl: val(child(numPr, "ilvl"), "val"), vanish: toggle(child(s, "rPr"), "vanish") });
  });
  /* What a style says, or else the style it is based on. */
  const from = (id, key) => {
    const seen = new Set();
    for (let s = styles.get(id); s && !seen.has(s) && seen.size < CHAIN_MAX; s = styles.get(s.basedOn)) {
      if (s[key] != null) return s[key];
      seen.add(s);
    }
    return undefined;
  };
  return { usual, from };
}

function numberingOf(doc, styles) {
  const root = doc && child(doc, "numbering");
  const abstracts = new Map(), nums = new Map(), linked = new Map();
  members(root, "abstractNum").forEach((a) => {
    const levels = new Map();
    members(a, "lvl").forEach((l) => levels.set(+val(l, "ilvl") || 0,
      { fmt: val(child(l, "numFmt"), "val") || "decimal", start: +(val(child(l, "start"), "val") || 1) }));
    const own = { id: val(a, "abstractNumId"), levels, link: val(child(a, "numStyleLink"), "val") };
    abstracts.set(own.id, own);
    const link = val(child(a, "styleLink"), "val");
    if (link) linked.set(link, own);
  });
  members(root, "num").forEach((n) => {
    const restart = new Map();
    members(n, "lvlOverride").forEach((o) => {
      const start = val(child(o, "startOverride"), "val");
      if (start != null) restart.set(+val(o, "ilvl") || 0, +start);
    });
    nums.set(val(n, "numId"), { abstract: val(child(n, "abstractNumId"), "val"), restart });
  });
  const counters = new Map(), restarted = new Set();
  /* The plain text a list item starts with, as Import writes one: a bullet, or its number. */
  return (numId, ilvl) => {
    const num = nums.get(numId);
    let list = num && abstracts.get(num.abstract);
    if (list && !list.levels.size && list.link) list = linked.get(list.link) || list;
    if (!list) return "";
    const level = list.levels.get(ilvl) || { fmt: "bullet", start: 1 };
    const at = counters.get(list.id) || [];
    counters.set(list.id, at);
    const once = numId + " " + ilvl;
    if (num.restart.has(ilvl) && !restarted.has(once)) { restarted.add(once); at[ilvl] = num.restart.get(ilvl) - 1; }
    at[ilvl] = (at[ilvl] == null ? level.start - 1 : at[ilvl]) + 1;
    at.length = ilvl + 1;
    return level.fmt === "bullet" ? "\u2022 " : level.fmt === "none" ? "" : at[ilvl] + ". ";
  };
}

/* ---- symbols ------------------------------------------------------------------------------ */

/* The symbol fonts hold their characters at codes of their own; the ones a reply is likely to use. */
const SYMBOLS = {
  symbol: { 0xA3: "\u2264", 0xAB: "\u2194", 0xAC: "\u2190", 0xAD: "\u2191", 0xAE: "\u2192", 0xAF: "\u2193", 0xB0: "\u00b0",
    0xB1: "\u00b1", 0xB3: "\u2265", 0xB4: "\u00d7", 0xB7: "\u2022", 0xB8: "\u00f7", 0xB9: "\u2260", 0xBB: "\u2248", 0x6D: "\u03bc",
    0xD2: "\u00ae", 0xD3: "\u00a9", 0xD4: "\u2122", 0xDE: "\u21d2" },
  wingdings: { 0x22: "\u2702", 0x28: "\u260e", 0x29: "\u2706", 0x2A: "\u2709", 0x4A: "\u263a", 0x4C: "\u2639", 0x6C: "\u25cf",
    0x6E: "\u25a0", 0x76: "\u2756", 0xA7: "\u25aa", 0xA8: "\u25fb", 0xD8: "\u27a2", 0xDF: "\u2190", 0xE0: "\u2192", 0xE1: "\u2191",
    0xE2: "\u2193", 0xE8: "\u2794", 0xF0: "\u21e8", 0xFB: "\u2717", 0xFC: "\u2713", 0xFD: "\u2612", 0xFE: "\u2611" },
};
function symbol(font, hex) {
  const code = parseInt(hex, 16), map = SYMBOLS[String(font || "").toLowerCase()];
  if (map && map[code >= 0xF000 ? code - 0xF000 : code]) return map[code >= 0xF000 ? code - 0xF000 : code];
  /* A character only its font can draw is marked as one that could not be read. */
  return code > 0x1F && code < 0xD800 ? String.fromCodePoint(code) : "\uFFFD";
}

/* ---- the text ----------------------------------------------------------------------------- */

const inked = (s) => /\S/.test(s);
const bare = (url) => url.toLowerCase().replace(/^(mailto:|tel:|https?:\/\/)(www\.)?/, "").replace(/\?.*$/, "").replace(/\/$/, "");
/* Whether a run of the text or of a field's result is on show: not an instruction, and no part of a table of contents. */
const shownNow = (st) => st.fields.every((f) => f.result && !f.toc);

/** A link's address after its words, where the words do not already hold it, as a link in HTML is read. */
function address(ctx, start, url) {
  if (!url || !/^(https?|mailto|tel):/i.test(url)) return;
  const words = ctx.parts.slice(start).join("");
  if (inked(words) && !words.toLowerCase().includes(bare(url))) ctx.parts.push(" (" + url.replace(/^(mailto|tel):/i, "") + ")");
}

function emit(ctx, st, s) {
  if (ctx.gone || !shownNow(st)) { ctx.removed = true; return; }
  if (ctx.hidden) {
    ctx.removed = true;
    if (!st.inHidden && inked(s)) { st.unread.hidden++; st.inHidden = true; }
    return;
  }
  if (inked(s)) st.inHidden = false;
  ctx.parts.push(s);
}

const holdsText = (node) => (node.n === "t" && inked(unescapeXml(node.t))) || node.k.some(holdsText);

/* A drawing's text boxes, pictures, charts and diagrams, counted and not read. */
function countDrawn(node, st) {
  node.k.forEach((x) => {
    if (x.n === "txbxContent") { if (holdsText(x)) st.unread.textboxes++; return; }
    if (x.n === "textpath") st.unread.textboxes++;
    else if (x.n === "blip" || x.n === "imagedata") st.unread.pictures++;
    else if (x.n === "chart" || x.n === "relIds") st.unread.objects++;
    if (x.n === "AlternateContent") countDrawn(child(x, "Choice") || child(x, "Fallback") || x, st);
    else countDrawn(x, st);
  });
}

/* A thing that is not text: counted where it is on show, and its paragraph is left no blank line by it. */
function skipped(ctx, st, count) {
  ctx.removed = true;
  if (!ctx.gone && !ctx.hidden && shownNow(st)) count();
}

function fieldChar(node, ctx, st) {
  const type = val(node, "fldCharType"), top = st.fields[st.fields.length - 1];
  if (type === "begin") {
    const list = child(child(node, "ffData"), "ddList"), n = st.begins++;
    if (list) {
      const at = val(child(list, "result"), "val") ?? val(child(list, "default"), "val") ?? 0;
      emit(ctx, st, val(list.k.filter((x) => x.n === "listEntry")[at], "val") || "");
    }
    if (st.broken.has(n)) return;
    st.fields.push({ n, instr: "", result: false, toc: false });
    if (st.fields.length > FIELDS_MAX) throw complex();
  } else if (type === "separate" && top) {
    top.result = true;
    if (/^\s*TOC\b/i.test(top.instr)) { if (!ctx.gone) st.unread.toc++; top.toc = true; }
    top.ctx = ctx; top.start = ctx.parts.length;
  } else if (type === "end" && top) {
    st.fields.pop();
    const link = /^\s*HYPERLINK\s+(?:"([^"]*)"|([^\s\\]+))/i.exec(top.instr);
    if (link && top.result && !ctx.gone && shownNow(st)) address(ctx, top.ctx === ctx ? top.start : 0, link[1] || link[2]);
  }
}

function run(node, ctx, st) {
  const rPr = child(node, "rPr");
  let hidden = toggle(rPr, "vanish");
  if (hidden === undefined) hidden = st.styles.from(val(child(rPr, "rStyle"), "val"), "vanish");
  if (hidden === undefined) hidden = st.styles.from(ctx.style, "vanish");
  ctx.hidden = !!hidden;
  const each = (x) => {
    if (x.n === "t") emit(ctx, st, unescapeXml(x.t).replace(/\r\n?|\n/g, " "));
    else if (x.n === "tab" || x.n === "ptab") emit(ctx, st, "\t");
    else if (x.n === "br" || x.n === "cr") emit(ctx, st, val(x, "type") === "page" ? "\n\n" : "\n");
    else if (x.n === "noBreakHyphen") emit(ctx, st, "\u2011");
    else if (x.n === "sym") emit(ctx, st, symbol(val(x, "font"), val(x, "char")));
    else if (x.n === "instrText") { const f = st.fields[st.fields.length - 1]; if (f && !f.result) f.instr += unescapeXml(x.t); }
    else if (x.n === "fldChar") fieldChar(x, ctx, st);
    else if (x.n === "ruby") { const base = child(x, "rubyBase"); if (base) walk(base, ctx, st); }
    else if (x.n === "drawing" || x.n === "pict") skipped(ctx, st, () => countDrawn(x, st));
    else if (x.n === "object") skipped(ctx, st, () => st.unread.objects++);
    else if (x.n === "footnoteReference") skipped(ctx, st, () => st.unread.footnotes++);
    else if (x.n === "endnoteReference") skipped(ctx, st, () => st.unread.endnotes++);
    else if (x.n === "AlternateContent") (child(x, "Choice") || child(x, "Fallback") || x).k.forEach(each);
  };
  node.k.forEach(each);
  ctx.hidden = false;
}

const PROPERTIES = new Set(["pPr", "rPr", "sdtPr", "sdtEndPr"]);

function walk(node, ctx, st) {
  node.k.forEach((x) => {
    if (PROPERTIES.has(x.n)) return;
    if (x.n === "r") run(x, ctx, st);
    /* Deleted text is walked for its field marks alone, and leaves the paragraph the line it is. */
    else if (x.n === "del" || x.n === "moveFrom") walk(x, Object.assign({}, ctx, { gone: true }), st);
    else if (x.n === "hyperlink") {
      const start = ctx.parts.length;
      walk(x, ctx, st);
      if (!ctx.gone) address(ctx, start, st.links.get(attrs(x.a)["r:id"]));
    } else if (x.n === "fldSimple") {
      const instr = String(val(x, "instr") || ""), start = ctx.parts.length;
      if (/^\s*TOC\b/i.test(instr)) { skipped(ctx, st, () => st.unread.toc++); return; }
      walk(x, ctx, st);
      const link = /^\s*HYPERLINK\s+"([^"]*)"/i.exec(instr);
      if (link && !ctx.gone) address(ctx, start, link[1]);
    } else if (x.n === "AlternateContent") walk(child(x, "Choice") || child(x, "Fallback") || x, ctx, st);
    else if (x.n === "drawing" || x.n === "pict") skipped(ctx, st, () => countDrawn(x, st));
    else if (x.n === "object") skipped(ctx, st, () => st.unread.objects++);
    else if (x.n === "oMath") skipped(ctx, st, () => st.unread.equations++);
    else walk(x, ctx, st);
  });
}

/* ---- paragraphs and tables ---------------------------------------------------------------- */

function paragraph(node, st, gone) {
  const pPr = child(node, "pPr"), mark = child(pPr, "rPr"), numPr = child(pPr, "numPr");
  const style = val(child(pPr, "pStyle"), "val") || st.styles.usual;
  const ctx = { parts: [], gone, hidden: false, removed: false, style };
  walk(node, ctx, st);
  const said = (node0, name, key) => { const v = val(child(node0, name), "val"); return v != null ? v : st.styles.from(style, key); };
  const outline = +said(pPr, "outlineLvl", "outline");
  return { text: ctx.parts.join(""), removed: ctx.removed || gone || !!toggle(mark, "vanish"),
    markGone: !!(child(mark, "del") || child(mark, "moveFrom")),
    level: outline >= 0 && outline <= 8 ? outline : null, title: !!st.styles.from(style, "title"),
    numId: said(numPr, "numId", "numId"), ilvl: Math.min(8, Math.max(0, +said(numPr, "ilvl", "ilvl") || 0)) };
}

/* The blocks of a body or a cell. A paragraph whose end was deleted under tracked changes runs into the next one. */
function blocksIn(node, st, gone, cell) {
  const out = [];
  let carry = "";
  const flush = () => { if (inked(carry)) out.push({ kind: "p", text: carry }); carry = ""; };
  const take = (x, goneHere) => {
    const p = paragraph(x, st, goneHere);
    if (p.markGone) { carry += p.text; return; }
    const text = carry + p.text;
    carry = "";
    if (!inked(text) && p.removed) return;
    const marker = p.numId && p.numId !== "0" ? st.marker(p.numId, p.ilvl) : "";
    if (!inked(text)) out.push({ kind: "blank" });
    else if (p.level != null && !cell) out.push({ kind: "h", level: p.level, title: p.title, text: text.replace(/[ \t\r\n]+/g, " ").trim() });
    else out.push({ kind: "p", title: p.title, text: marker + text });
  };
  const go = (n, goneHere) => n.k.forEach((x) => {
    if (x.n === "p") take(x, goneHere);
    else if (x.n === "tbl") { flush(); const t = table(x, st, goneHere); if (t.grid.length) out.push(t); }
    else if (x.n === "del" || x.n === "moveFrom") go(x, true);
    else if (x.n === "AlternateContent") go(child(x, "Choice") || child(x, "Fallback") || x, goneHere);
    else if (x.n === "altChunk") { if (!goneHere) st.unread.objects++; }
    else if (x.n === "oMath") { if (!goneHere) st.unread.equations++; }
    else if (x.n !== "sectPr" && x.n !== "tcPr" && !PROPERTIES.has(x.n)) go(x, goneHere);
  });
  go(node, gone);
  flush();
  return out;
}

/** A table's lines as a paste of it holds them: a row a line, its cells apart by a tab, or a line each where one holds several. */
const tableLines = (grid) => grid.map((row) => {
  if (row.some((c) => c.indexOf("\n") >= 0)) return row.filter(Boolean).join("\n");
  let end = row.length;
  while (end && !row[end - 1]) end--;
  return row.slice(0, end).join("\t");
}).filter(inked);

const trimLines = (lines) => {
  let a = 0, b = lines.length;
  while (a < b && !inked(lines[a])) a++;
  while (b > a && !inked(lines[b - 1])) b--;
  return lines.slice(a, b);
};

function cellWords(node, st, gone) {
  return trimLines(blocksIn(node, st, gone, true).map((b) => (b.kind === "blank" ? "" : b.kind === "table"
    ? tableLines(b.grid).join("\n") : b.text))).join("\n");
}

/* A table as a sheet's grid: a cell merged across takes its columns, and one merged down is a region, as a workbook writes it. */
function table(node, st, gone) {
  const grid = [], merges = [], open = new Map();
  const close = (col) => {
    const m = open.get(col);
    if (m && m.to > m.from) merges.push(colLetters(col + 1) + (m.from + 1) + ":" + colLetters(col + 1) + (m.to + 1));
    open.delete(col);
  };
  let cells = 0, width = 0;
  members(node, "tr").forEach((tr) => {
    const trPr = child(tr, "trPr"), rowGone = gone || !!(child(trPr, "del") || child(trPr, "moveFrom"));
    const row = [];
    let col = Math.min(SPAN_MAX, Math.max(0, +val(child(trPr, "gridBefore"), "val") || 0));
    members(tr, "tc").forEach((tc) => {
      const tcPr = child(tc, "tcPr"), merge = child(tcPr, "vMerge");
      const words = cellWords(tc, st, rowGone || !!child(tcPr, "cellDel"));
      if (rowGone || child(tcPr, "cellDel")) return;
      const span = Math.min(SPAN_MAX, Math.max(1, +val(child(tcPr, "gridSpan"), "val") || 1));
      if (merge && val(merge, "val") !== "restart") { if (open.has(col)) open.get(col).to = grid.length; }
      else { close(col); if (merge) open.set(col, { from: grid.length, to: grid.length }); }
      row[col] = words;
      col += span;
      cells += span;
      if (col > width) width = col;
      if (cells > CELL_BUDGET) throw complex();
    });
    if (!rowGone) grid.push(row);
  });
  Array.from(open.keys()).forEach(close);
  if (grid.length * width > CELL_BUDGET) throw complex();
  return { kind: "table", merges, grid: grid.map((row) => Array.from({ length: width }, (x, j) => row[j] || "")) };
}

/* The blocks without the document's own titles: those before the first heading, or where there is no heading those that open it. */
function untitled(blocks, unread) {
  let end = blocks.findIndex((b) => b.kind === "h" && !b.title);
  if (end < 0) {
    end = 0;
    while (end < blocks.length && (blocks[end].kind === "blank" || blocks[end].title)) end++;
  }
  const kept = blocks.slice(0, end).filter((b) => !b.title);
  unread.titles = end - kept.length;
  return kept.concat(blocks.slice(end));
}

/* ---- the file ----------------------------------------------------------------------------- */

/** A target of a relationship as an entry name, from the folder of the part that names it. */
function entryPath(folder, target) {
  const out = [];
  (target.startsWith("/") ? target : folder + target).split("/").forEach((s) => {
    if (s === "..") out.pop(); else if (s && s !== ".") out.push(s);
  });
  return out.join("/");
}

/** `{ blocks, unread }` of a .docx's bytes. Nothing is fetched: an outside address is only ever text. */
function readWord(buf) {
  const zip = zipEntries(buf, true);
  let spent = 0;
  const part = (name) => {
    if (!name || !zip.has(name)) return null;
    const bytes = entryBytes(buf, zip.get(name), UNPACKED_MAX - spent, true);
    spent += bytes.length;
    return tree(bytes.toString("utf8"));
  };
  const relations = (name) => members(child(part(name), "Relationships"), "Relationship").map((r) => attrs(r.a));
  const office = relations("_rels/.rels").find((r) => /\/officeDocument$/.test(r.Type || ""));
  const main = office ? entryPath("", office.Target || "") : "word/document.xml";
  const folder = main.slice(0, main.lastIndexOf("/") + 1);
  const doc = part(main);
  const body = child(child(doc, "document"), "body");
  if (!body) throw notWord();
  const rels = relations(folder + "_rels/" + main.slice(folder.length) + ".rels");
  const named = (kind) => rels.filter((r) => String(r.Type || "").endsWith("/" + kind) && r.TargetMode !== "External")
    .map((r) => entryPath(folder, r.Target || ""));
  const styles = stylesOf(part(named("styles")[0] || folder + "styles.xml"));
  const numbering = part(named("numbering")[0] || folder + "numbering.xml");
  const links = new Map(rels.filter((r) => r.TargetMode === "External").map((r) => [r.Id, r.Target]));
  const through = (broken) => {
    const st = {
      styles, links, marker: numberingOf(numbering, styles), fields: [], begins: 0, broken, inHidden: false,
      unread: { titles: 0, textboxes: 0, footnotes: 0, endnotes: 0, headers: 0, footers: 0, pictures: 0, objects: 0, equations: 0,
        comments: 0, hidden: 0, toc: 0 },
    };
    return { st, blocks: untitled(blocksIn(body, st, false, false), st.unread) };
  };
  let got = through(new Set());
  /* A field begun and never ended would hide all that follows: the body is read again as though it had not begun. */
  if (got.st.fields.length) got = through(new Set(got.st.fields.map((f) => f.n)));
  const { st, blocks } = got;
  const holds = (node) => ["drawing", "pict", "object"].includes(node.n) || (node.n === "t" && inked(unescapeXml(node.t))) || node.k.some(holds);
  [["header", "headers"], ["footer", "footers"]].forEach(([kind, key]) => {
    st.unread[key] = named(kind).filter((name) => { const d = part(name); return !!d && holds(d); }).length;
  });
  st.unread.comments = members(child(part(named("comments")[0] || folder + "comments.xml"), "comments"), "comment").length;
  return { blocks, unread: st.unread };
}

/* What is left out, each kind once with how many there are. */
function unreadNotes(u) {
  return [
    u.titles && noteOf("Document titles not read: {N}.", { N: u.titles }),
    u.above && noteOf("Lines above a table not read: {N}.", { N: u.above }),
    u.textboxes && noteOf("Text boxes not read: {N}.", { N: u.textboxes }),
    u.footnotes && noteOf("Footnotes not read: {N}.", { N: u.footnotes }),
    u.endnotes && noteOf("Endnotes not read: {N}.", { N: u.endnotes }),
    u.headers && noteOf("Headers not read: {N}.", { N: u.headers }),
    u.footers && noteOf("Footers not read: {N}.", { N: u.footers }),
    u.pictures && noteOf("Pictures not read: {N}.", { N: u.pictures }),
    u.objects && noteOf("Embedded objects not read: {N}.", { N: u.objects }),
    u.equations && noteOf("Equations not read: {N}.", { N: u.equations }),
    u.comments && noteOf("Comments not read: {N}.", { N: u.comments }),
    u.hidden && noteOf("Hidden passages not read: {N}.", { N: u.hidden }),
    u.toc && noteOf("Tables of contents not read: {N}.", { N: u.toc }),
  ].filter(Boolean);
}

/* ---- replies ------------------------------------------------------------------------------ */

/* The next block that is not a blank line. */
const after = (blocks, i) => {
  let k = i + 1;
  while (blocks[k] && blocks[k].kind === "blank") k++;
  return blocks[k];
};

/* Which heading level is the title and which the category, from the whole document. The title is the level that most often heads
   text, the deeper where two do, and the category the level used above it. */
function levelsOf(blocks, isData) {
  const used = Array.from(new Set(blocks.filter((b) => b.kind === "h").map((b) => b.level))).sort((a, b) => a - b);
  const heads = new Map(used.map((l) => [l, 0]));
  blocks.forEach((b, i) => {
    if (b.kind !== "h") return;
    const next = after(blocks, i);
    if (next && (next.kind === "p" || (next.kind === "table" && !isData(next)))) heads.set(b.level, heads.get(b.level) + 1);
  });
  const title = used.reduce((best, l) => (heads.get(l) >= heads.get(best) ? l : best), used[0]);
  const above = used.filter((l) => l < title);
  return { title, category: above.length ? above[above.length - 1] : null };
}

/** The blocks as segments, in the document's order: `{ rows: [{title, text, category, loose}] }` of replies, and `{ table,
 *  category }` for a table whose columns `isData` recognises. `loose` numbers a run of text split as a paste is, 0 a headed
 *  reply. `categories` says whether any segment has one, `above` how many lines stand alone over such a table and are no reply. */
function wordSegments(blocks, isData) {
  const levels = levelsOf(blocks, isData);
  const segments = [];
  let category = "", over = null, head = null, run = [], runs = 1, categories = false, above = 0;
  const shelf = () => (over == null ? category : over);
  const add = (title, text, loose) => {
    let last = segments[segments.length - 1];
    if (!last || !last.rows) segments.push(last = { rows: [] });
    last.rows.push({ title, text, category: shelf(), loose });
    categories = categories || !!shelf();
  };
  const flush = (overTable) => {
    if (head) add(head.title, trimLines(head.lines).join("\n"), 0);
    head = null;
    const pieces = splitPaste(run.join("\n"), "");
    /* Lines standing alone before a table, with no reply's text among them, head the table. */
    if (overTable && pieces.every((x) => !x.body)) above += pieces.length;
    else pieces.forEach((x) => add(x.title, x.body, runs));
    run = [];
    runs++;
  };
  const line = (s) => (head ? head.lines : run).push(s);
  const overReplies = (i) => { const next = after(blocks, i); return !!next && next.kind === "table" && isData(next); };
  blocks.forEach((b, i) => {
    if (b.kind === "h") {
      if (levels.category != null && b.level === levels.category) { flush(); over = null; category = b.text; }
      /* A heading with only blank lines under it before a table of replies names their category, at any level. */
      else if (overReplies(i)) { flush(); if (b.level < levels.title) category = ""; over = b.text; }
      else if (b.level === levels.title) { flush(); over = null; head = { title: b.text, lines: [] }; }
      else if (b.level < levels.title) { flush(); over = null; category = ""; run.push(b.text); }
      else line(b.text);
    } else if (b.kind === "p") line(b.text);
    else if (b.kind === "blank") line("");
    else if (isData(b)) {
      flush(true);
      segments.push({ table: b, category: shelf() });
      categories = categories || !!shelf();
    } else tableLines(b.grid).forEach(line);
  });
  flush();
  return { segments, categories, above };
}

export { readWord, wordSegments, tableLines, unreadNotes, isWordZip, oldDocument, notWord, WORD_NAME };
