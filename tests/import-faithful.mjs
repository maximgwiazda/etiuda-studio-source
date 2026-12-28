/* WHAT AN IMPORT KEEPS, against the review of 2026-11-15, findings 8, 5, 7, 9, 11, 6 and 10.
 *
 *     node tests/import-faithful.mjs
 *
 * One leg per finding. IMPORT_FAITHFUL_ONLY names a single leg, which is how a plant's scratch
 * copy runs. ETIUDA_PLANTS=off skips the plants and prints NOT RUN for each, which is what a
 * merge's area run does. The inputs are invented here.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decode } from "../src/csv.mjs";
import { exportCsv } from "../src/export-csv.mjs";
import * as Studio from "../src/studio.mjs";
import { readImport } from "../src/reading.mjs";
import { examine } from "../src/source.mjs";
import { importCsv } from "../src/import.mjs";
import { readWorkbook } from "../src/workbook.mjs";
import { book } from "../tools/fixtures/workbook.mjs";
import { adapt } from "../src/adapt.mjs";
import { splitPaste } from "../src/paste.mjs";
import { checkSpans, importText } from "../src/import-text.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { pasteAs } from "./paste-road.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "import-faithful");
const ONLY = process.env.IMPORT_FAITHFUL_ONLY || "";

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
function skip(line) {
  skipped++;
  process.stdout.write("  NOT RUN " + line + "\n");
}
const want = (id) => !ONLY || ONLY === id;

/* A real U+FFFD is the three bytes EF BF BD, which are legal UTF-8. A lone 0xE0 is not. */
function leg8() {
  const kept = Buffer.concat([
    Buffer.from("a", "utf8"),
    Buffer.from([0xEF, 0xBF, 0xBD]),
    Buffer.from("łb", "utf8"),
  ]);
  const got = decode(kept);
  check(got.encoding === "utf-8" && got.text === "a\uFFFDłb" && got.replaced === 0
    && Array.isArray(got.offsets) && got.offsets.length === 0,
    "f8 a valid UTF-8 file that contains U+FFFD stays UTF-8, the letter and the replacement"
    + " character both kept, encoding " + got.encoding + ", replaced " + got.replaced);

  const head = Buffer.from("Title,Body\r\nHello,caf", "utf8");
  const badAt = head.length;
  const bad = Buffer.concat([head, Buffer.from([0xE0]), Buffer.from("\r\n", "utf8")]);
  const cp = decode(bad);
  check(cp.encoding === "windows-1252" && cp.text.indexOf("\u00E0") >= 0
    && Array.isArray(cp.offsets) && cp.offsets.indexOf(badAt) >= 0,
    "f8 a byte that is not UTF-8 is still read as " + cp.encoding
    + ", and the illegal offset is named " + JSON.stringify(cp.offsets));
  return { kept, bad, badAt };
}

async function leg8Cover(kept, bad, badAt) {
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });
  const plain = await importCsv({
    text: "Title,Body\r\nSee,a\uFFFDłb\r\n",
    dir: SCRATCH, id: "f8kept",
  });
  const warned = (plain.report.findings || []).filter(f => /not valid UTF-8/.test(String(f.what)));
  const body = plain.catalog.cards.map(c => Object.values(c.body || {}).join(" ")).join(" "); /* whichever language it reads as */
  check(plain.report.encoding === "utf-8" && warned.length === 0 && body.indexOf("\uFFFD") >= 0
    && body.indexOf("ł") >= 0,
    "f8 the same file imported as CSV stays UTF-8, with no encoding warning and both characters"
    + " in the card, encoding " + plain.report.encoding + ", warnings " + warned.length);

  const file = path.join(SCRATCH, "west.csv");
  fs.writeFileSync(file, bad);
  const west = await importCsv({ file, dir: SCRATCH, id: "f8west" });
  const said = (west.report.findings || []).map(f => String(f.what)).join(" ");
  check(west.report.encoding === "windows-1252" && !/not valid UTF-8|^Read as /.test(said) && said.indexOf(String(badAt)) < 0,
    "f8 a western file is read as windows-1252 and the cover names no byte offset: " + JSON.stringify(said.slice(0, 180)));

  const seen = examine({ buf: kept });
  check(seen.encoding === "utf-8" && seen.replaced === 0,
    "f8 examine agrees: encoding " + seen.encoding + ", replaced " + seen.replaced);
}

/* Built-in 9 is 0%, 11 is scientific, 3 is thousands. 164, 165 and 166 are this book's own. */
const NUMBER_STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
  + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'
  + '<numFmts count="3">'
  + '<numFmt numFmtId="164" formatCode="000"/>'
  + '<numFmt numFmtId="165" formatCode="&quot;$&quot;#,##0.00"/>'
  + '<numFmt numFmtId="166" formatCode="#,##0;(#,##0)"/>'
  + '</numFmts>'
  + '<cellXfs count="7">'
  + '<xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>'
  + '<xf numFmtId="9" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/>'
  + '<xf numFmtId="164" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/>'
  + '<xf numFmtId="165" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/>'
  + '<xf numFmtId="11" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/>'
  + '<xf numFmtId="3" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/>'
  + '<xf numFmtId="166" fontId="0" fillId="0" borderId="0" applyNumberFormat="1"/>'
  + '</cellXfs></styleSheet>';

function numberBook() {
  const rows = [{ r: 1, cells: [
    { ref: "A1", n: "0.5", s: 1 },
    { ref: "B1", n: "7", s: 2 },
    { ref: "C1", n: "12.5", s: 3 },
    { ref: "D1", n: "1234", s: 4 },
    { ref: "E1", n: "42", s: 0 },
    { ref: "F1", n: "1234567", s: 5 },
    { ref: "G1", n: "-12", s: 6 },
  ] }];
  return book([{ name: "Numbers", rows }], [], { styles: NUMBER_STYLES });
}

function leg7() {
  const html = "<p>It&rsquo;s ready, &#322; and &#xF3;.</p>"
    + "<script>secret()</script><style>.x{color:red}</style>"
    + "<p>See <a href=\"https://help.example/page\">the page</a>"
    + " and &lt;b&gt;kept&lt;/b&gt;.</p>";
  const rows = adapt("templates-list", {
    templates: [{ id: "rowf7", name: "Text", body: html }],
  });
  const body = rows[0].body;
  check(body.indexOf("\u2019") >= 0 && body.indexOf("\u0142") >= 0 && body.indexOf("\u00F3") >= 0
    && body.indexOf("secret()") < 0 && body.indexOf("color:red") < 0
    && body.indexOf("https://help.example/page") >= 0 && body.indexOf("<b>") >= 0
    && body.indexOf("&rsquo;") < 0,
    "f7 an HTML reply decodes references, keeps the link address, drops script and style,"
    + " and leaves an escaped tag visible: " + JSON.stringify(body));
  const two = adapt("templates-list", {
    templates: [{ id: "rowf7b", name: "Two", body: "<p>One para.</p><p>Two para.</p>" }],
  });
  check(two[0].body === "One para.\n\nTwo para.",
    "f7 two paragraphs stay two paragraphs: " + JSON.stringify(two[0].body));
  const plain = adapt("macros-actions", { macros: [{
    id: "rowf7c", title: "Shelf::Title",
    actions: [
      { field: "comment_value", value: "plain words" },
      { field: "comment_value_html", value: "<p>html words</p>" },
    ],
  }] });
  check(plain[0].body === "plain words",
    "f7 a plain field is kept and the HTML is not used: " + JSON.stringify(plain[0].body));
}

function leg9() {
  const plain = "Opened\n\nfirst reply\n\nSecond heading\n\nsecond reply";
  const merged = splitPaste(plain, "<h1>Opened</h1><h1>not closed<h2>Second heading</h2>");
  check(merged.length === 2
    && merged[0].title === "Opened" && merged[0].body === "first reply"
    && merged[1].title === "Second heading" && merged[1].body === "second reply",
    "f9 an unclosed heading does not swallow the next one: " + merged.length + " card(s) "
    + JSON.stringify(merged.map(c => c.title + " / " + c.body)));
  const literal = splitPaste(plain, "<h1>Opened<h2>Second heading</h2>");
  check(literal.length === 2
    && literal[1] && literal[1].title === "Second heading" && literal[1].body === "second reply",
    "f9 a first heading that is never closed still leaves the later heading: " + literal.length
    + " card(s) " + JSON.stringify(literal.map(c => c.title + " / " + c.body)));
  const alone = splitPaste("Intro\nAlpha\nunder", "<h1>Alpha");
  check(alone.length === 1 && alone[0].title === "Intro" && alone[0].body === "Alpha\nunder",
    "f9 an unclosed heading with nothing after it is still not a heading");
}

async function leg11() {
  const head = "H".repeat(40);
  const tail = "T".repeat(40);
  const first = head + tail;
  const source = first + "R".repeat(280) + tail;
  const loose = checkSpans([{ from: head, to: tail, chars: 250 }], source, { cursor: { at: 0 } });
  check(loose.ok && loose.body.length === 400 && loose.loose === true,
    "f11 a length near the sum of two replies is kept and marked loose: "
    + (loose.ok ? loose.body.length + " loose=" + loose.loose : loose.why));
  const close = checkSpans([{ from: head, to: tail, chars: 80 }], source, { cursor: { at: 0 } });
  check(close.ok && close.body === first && close.loose !== true,
    "f11 the same anchors with the first reply's length stay that reply and are not loose: "
    + (close.ok ? close.body.length : close.why));
  const missing = checkSpans([{ from: head, to: tail }], source, { cursor: { at: 0 } });
  check(missing.ok === false && missing.anchor === true && /length/.test(String(missing.why)),
    "f11 an anchor without a length is refused: " + (missing.ok ? "kept " + missing.body.length : missing.why));
  const zero = checkSpans([{ from: head, to: tail, chars: 0 }], source, { cursor: { at: 0 } });
  check(zero.ok === false && /length/.test(String(zero.why)),
    "f11 a length of zero is the same refusal: " + (zero.ok ? "kept " + zero.body.length : zero.why));
  const shortSrc = "Reply one. We wrote a short line and stop. Kind regards, the team.";
  const short = checkSpans([{ from: "Reply one.", to: "Kind regards, the team.",
    chars: shortSrc.length }], shortSrc, { cursor: { at: 0 } });
  check(short.ok === false && short.anchor === true && short.why === "anchor shorter than 40",
    "f11 an anchor shorter than 40 characters is refused, not read: "
    + (short.ok ? "kept " + short.body.length : short.why));
  /* Two replies sharing a 40-character opening and closing: an estimate up to a quarter long still gives the first card the first
     reply, since length chooses only between runs that end at the same place (a heading repeating the opening). */
  const open2 = "We are sorry to hear your order arrived late. ", close2 = " Kind regards from the whole service team.";
  const r1 = open2 + "We have refunded the delivery charges to your card, and it should appear within five working days." + close2;
  const r2 = open2 + "The courier confirmed the parcel was left with a neighbour, and we have asked them to return it to the depot so that we can send it to you again, tracked" + close2;
  const twin = r1 + "\n\n" + r2;
  const twins = [223, 215, 231].map((n) => {
    const got = checkSpans([{ from: open2.slice(0, 40), to: close2.slice(-40), chars: n }], twin, { cursor: { at: 0 } });
    return got.ok && got.body === r1 ? "r1" : got.ok && got.body === r2 ? "r2" : "none";
  });
  check(r1.length === 186 && r2.length === 241 && twins.every((t) => t === "r1"),
    "f11 two replies sharing an opening and a closing: an estimate a fifth long for the first still gives the first: "
    + r1.length + "/" + r2.length + " " + JSON.stringify(twins));
  const heading = "We are sorry to hear your order arrived late. Refunds\n" + r1;
  const headed = checkSpans([{ from: open2.slice(0, 40), to: close2.slice(-40), chars: 186 }], heading, { cursor: { at: 0 } });
  check(headed.ok && headed.body === r1,
    "f11 a heading that repeats a reply's first words stays outside the reply: " + (headed.ok ? headed.body.length : headed.why));
  const ask = async () => ({
    ok: true,
    text: JSON.stringify({ cards: [{
      title: { en: "A loose reply" }, category: "imported",
      bodies: [{ lang: "en", spans: [{ from: head, to: tail, chars: 250 }] }],
    }] }),
  });
  let out = null, blown = null;
  try { out = await importText({ text: source, ask, id: "f11loose", join: false }); }
  catch (err) { blown = err; }
  const spliced = out && out.report ? out.report.counts.spliced : null;
  const splices = out && out.report && Array.isArray(out.report.splices) ? out.report.splices.length : null;
  const said = out && out.report
    ? (out.report.findings || []).map(f => String(f.what)).join(" | ")
    : String(blown && (blown.message || blown));
  check(spliced === 1 && splices === 1 && /not as one piece/.test(said),
    "f11 the loose reply is counted as a splice on the cover: spliced " + spliced
    + ", splices " + splices + ", " + said.slice(0, 200));
}

function leg6() {
  const hiddenRows = book([{
    name: "Text",
    rows: [
      { r: 1, cells: [{ ref: "A1", inline: "Title" }] },
      { r: 2, hidden: true, cells: [{ ref: "A2", inline: "old reply" }] },
      { r: 3, hidden: true, cells: [] },
    ],
  }], []);
  const rowsRead = examine({ buf: hiddenRows });
  const rowSaid = rowsRead.notes.map(n => String(n.what)).join(" | ");
  const rowValues = rowsRead.table.rows.map(r => Object.values(r).join(" "));
  check(rowValues.some(v => String(v).indexOf("old reply") >= 0)
    && /hidden rows read on the sheet "Text": 2\. They are in the import/.test(rowSaid)
    && !/is hidden/.test(rowSaid),
    "f6 hidden rows are still read, and the cover says so: " + rowSaid.slice(0, 240));

  const onlyHidden = book([{
    name: "Archive",
    hidden: true,
    rows: [
      { r: 1, cells: [{ ref: "A1", inline: "Title" }] },
      { r: 2, cells: [{ ref: "A2", inline: "hidden reply" }] },
    ],
  }], []);
  const hid = examine({ buf: onlyHidden });
  const hidSaid = hid.notes.map(n => String(n.what)).join(" | ");
  const hidValues = hid.table.rows.map(r => Object.values(r).join(" "));
  check(hidValues.some(v => String(v).indexOf("hidden reply") >= 0)
    && /the sheet "Archive" is hidden, and no visible sheet has anything in its cells, so the import is this sheet's cells/.test(hidSaid)
    && !/hidden row/.test(hidSaid),
    "f6 a hidden sheet's cells are the import, and the cover names the sheet: " + hidSaid.slice(0, 260));

  const both = book([
    { name: "Open", rows: [{ r: 1, cells: [{ ref: "A1", inline: "visible reply" }] }] },
    { name: "Tucked", hidden: true, rows: [
      { r: 1, hidden: true, cells: [{ ref: "A1", inline: "tucked reply" }] },
    ] },
  ], []);
  const mix = examine({ buf: both });
  const mixSaid = mix.notes.map(n => String(n.what)).join(" | ");
  check(mix.workbook && mix.workbook.sheets[0].name === "Open"
    && !/is hidden/.test(mixSaid)
    && /Sheets not read: Tucked\./.test(mixSaid)
    && !/hidden row/.test(mixSaid),
    "f6 a hidden sheet that was not chosen is not given its own line: " + mixSaid.slice(0, 260));
}

async function leg10() {
  const one = path.join(SCRATCH, "f10a");
  fs.mkdirSync(one, { recursive: true });
  const replies = path.join(one, "replies.csv");
  fs.writeFileSync(replies, [
    "Title,Body,Category",
    "A refund,We refund within fourteen days.,refunds",
    "The same,The words are the same as the key.,same",
    "An extra,This key is not in the sibling.,minted",
  ].join("\n"), "utf8");
  fs.writeFileSync(path.join(one, "categories.csv"), [
    "key,label",
    "refunds,not the cell",
    "same,same",
    "spare,nobody used this",
  ].join("\n"), "utf8");
  const out = await importCsv({ file: replies, id: "f10labels" });
  const labels = (out.catalog.tags || []).filter(t => t.kind === "shelf").map(t => t.label && t.label.en);
  const said = (out.report.findings || []).map(f => String(f.what)).join(" | ");
  check(labels.indexOf("not the cell") >= 0 && labels.indexOf("same") >= 0
    && labels.indexOf("minted") >= 0,
    "f10 the sibling label is what lands, and a key the sibling skips keeps its own: "
    + JSON.stringify(labels));
  check(/labels renamed by categories\.csv beside the file: 2\. "refunds" as "not the cell", "same" as "same"/.test(said)
    && said.indexOf("nobody used") < 0,
    "f10 the cover names every shared label, including one that matches its key: "
    + said.slice(0, 320));

  const many = path.join(SCRATCH, "f10b");
  fs.mkdirSync(many, { recursive: true });
  const keys = ["k1", "k2", "k3", "k4", "k5", "k6", "k7", "k8", "k9"];
  fs.writeFileSync(path.join(many, "replies.csv"),
    ["Title,Body,Category"].concat(keys.map(k => k + " title,The reply for " + k + ".," + k)).join("\n"),
    "utf8");
  fs.writeFileSync(path.join(many, "categories.csv"),
    ["key,label"].concat(keys.map(k => k + ",L" + k.slice(1))).join("\n"), "utf8");
  const capped = await importCsv({ file: path.join(many, "replies.csv"), id: "f10nine" });
  const capSaid = (capped.report.findings || []).map(f => String(f.what)).join(" | ");
  check(/labels renamed by categories\.csv beside the file: 9\. "k1" as "L1", "k2" as "L2", "k3" as "L3", "k4" as "L4", "k5" as "L5", "k6" as "L6", "k7" as "L7", "k8" as "L8", and the rest: 1/.test(capSaid)
    && capSaid.indexOf("L9") < 0,
    "f10 the cover shows eight labels and counts the rest: " + capSaid.slice(0, 360));

  const alone = path.join(SCRATCH, "f10c");
  fs.mkdirSync(alone, { recursive: true });
  const bare = path.join(alone, "replies.csv");
  fs.writeFileSync(bare, "Title,Body,Category\nA refund,We refund within fourteen days.,refunds\n", "utf8");
  const none = await importCsv({ file: bare, id: "f10none" });
  const noneSaid = (none.report.findings || []).map(f => String(f.what)).join(" | ");
  check(noneSaid.indexOf("categories.csv beside") < 0,
    "f10 a file with no categories.csv beside it says nothing about one: " + noneSaid.slice(0, 180));
}

function leg5() {
  const bytes = numberBook();
  const wb = readWorkbook(bytes);
  const at = (ref) => wb.sheets[0].cells.find(c => c.ref === ref);
  const value = (ref) => at(ref) ? at(ref).value : null;
  check(value("A1") === "50%" && value("B1") === "007" && value("C1") === "$12.50"
    && value("F1") === "1,234,567" && value("G1") === "(12)",
    "f5 the sheet's own text lands: percent " + JSON.stringify(value("A1"))
    + ", leading zeros " + JSON.stringify(value("B1"))
    + ", currency " + JSON.stringify(value("C1"))
    + ", thousands " + JSON.stringify(value("F1"))
    + ", negative " + JSON.stringify(value("G1")));
  check(value("D1") === "1234" && value("E1") === "42",
    "f5 a format this import cannot show stays " + JSON.stringify(value("D1"))
    + " and a general number stays " + JSON.stringify(value("E1")));
  const src = examine({ buf: bytes });
  const said = src.notes.map(n => String(n.what)).join(" | ");
  check(said.indexOf("A1") >= 0 && said.indexOf("50%") >= 0
    && said.indexOf("B1") >= 0 && said.indexOf("007") >= 0,
    "f5 the cover names the cells and the text that landed: " + said.slice(0, 240));
  check(said.indexOf("D1") >= 0 && said.indexOf("1234") >= 0 && said.indexOf("E1") < 0,
    "f5 the scientific cell is named as kept, and the general cell is not mentioned: "
    + said.slice(0, 240));
}

/* ---- AN IMPORT LANDS RIGHT OR SAYS SO -------------------------------------------------------------
 * Small files made here. A workbook is a real .xlsx by tools/fixtures/workbook.mjs; the byte pages
 * are written by hand from their own tables, never by the reader under test. */
const dirFor = (name) => { const d = path.join(SCRATCH, name); fs.mkdirSync(d, { recursive: true }); return d; };
const put = (name, file, bytes) => { const at = path.join(dirFor(name), file); fs.writeFileSync(at, bytes); return at; };
/* A sheet of inline strings from rows of values; null leaves a cell out. */
const sheetOf = (name, rows, merges) => ({ name, merges, rows: rows.map((r, i) => ({ r: i + 1,
  cells: r.map((v, j) => (v == null ? null : { ref: "ABCDEFGH"[j] + (i + 1), inline: v })).filter(Boolean) })) });
const csvOfRows = (rows, sep) => rows.map(r => r.map(v => (/[",;\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v))
  .join(sep || ",")).join("\r\n") + "\r\n";
const saidOf = (got) => (got.report.findings || []).map(f => String(f.what));
const read = (file, override, more) => importCsv(Object.assign({ file, id: "lands-test", override }, more));
const shelfOf = (got, i) => { const c = got.catalog.cards[i];
  return (got.catalog.tags.find(t => t.id === c.shelf) || {}).label || {}; };
let minted = 0;
const EMPTY = { langs: [], cards: [], tags: [] };
const reading = (file, choices, catalog, more) => readImport(Object.assign({ file, choices, catalog: catalog || EMPTY,
  newId: () => "c-fresh-" + (++minted) }, more));
const PL = ["Proszę wypełnić formularz.", "Zażółć gęślą jaźń i wyślij.", "Łódź: paczka już czeka.", "Śniadanie o ósmej."];
const PAGE_852 = { "ą": 0xA5, "ć": 0x86, "ę": 0xA9, "ł": 0x88, "ń": 0xE4, "ó": 0xA2, "ś": 0x98, "ź": 0xAB, "ż": 0xBE,
  "Ą": 0xA4, "Ć": 0x8F, "Ę": 0xA8, "Ł": 0x9D, "Ń": 0xE3, "Ó": 0xE0, "Ś": 0x97, "Ź": 0x8D, "Ż": 0xBD };
const enc852 = (s) => Buffer.from(Array.from(s, ch => (ch < "\u0080" ? ch.charCodeAt(0) : PAGE_852[ch])));
const encPage = (page, s) => {
  const table = new Map();
  for (let b = 128; b < 256; b++) table.set(new TextDecoder(page).decode(Buffer.from([b])), b);
  return Buffer.from(Array.from(s, ch => (ch < "\u0080" ? ch.charCodeAt(0) : table.get(ch))));
};
const plRows = [["Category", "Title", "Text"]].concat(PL.map((t, i) => ["Pytania", "Odpowiedź " + (i + 1), t]));

async function legCategory() {
  const merged = put("i2", "merged.xlsx", book([sheetOf("Replies", [["Category", "Title", "Text"],
    ["Seats", "Window", "A window seat."], [null, "Aisle", "An aisle seat."], [null, "Loose", "No category here."],
    ["Baggage", "Bag", "One bag."]], ["A2:A3"])], []));
  const got = await read(merged);
  check(shelfOf(got, 1).en === "Seats" && shelfOf(got, 2).en === "No category" && got.catalog.cards.length === 4
    && saidOf(got).includes('Replies with no category in the file: 1. They are in "No category".'),
    "i2 a merged category covers its rows, and a blank one goes to No category, said once: "
    + JSON.stringify([0, 1, 2, 3].map(i => shelfOf(got, i).en)));
  const polish = put("i2", "pl.csv", csvOfRows([["Kategoria", "Tytuł", "Treść"], ["Loty", "Raz", PL[0]], ["", "Dwa", PL[1]]]));
  const gotPl = await read(polish);
  check(shelfOf(gotPl, 1).pl === "Bez kategorii", "i2 in a Polish file that category is Bez kategorii: " + shelfOf(gotPl, 1).pl);
  const none = await read(put("i2", "nocat.csv", csvOfRows([["Title", "Text"], ["One", "First."], ["Two", "Second."]])));
  check(none.catalog.tags.length === 1 && shelfOf(none, 0).en === "No category",
    "i14 a file with no category column puts its replies in No category: " + JSON.stringify(none.catalog.tags.map(t => t.label)));
  const gap = await Studio.importRead(dirFor("i2-gap"), put("i2", "gap.csv", csvOfRows([["Title", "Text"], ["One", "First."], ["Two", ""]])), {}, "");
  const said = gap.notes.filter(n => n.what.startsWith("Replies with no category")).map(n => n.what);
  check(gap.changed.noCategory.length === 1 && said.length === 1 && said[0].includes(": 1."),
    "i2 the replies said to have no category are the ones that land: " + JSON.stringify([gap.changed.noCategory, said]));
}

async function legExport() {
  const first = await read(put("i3", "start.csv", csvOfRows([["Category", "Title_pl", "Body_pl"]].concat(PL.map((t, i) =>
    ["Ogólne", "Nr " + i, t])))));
  const out = dirFor("i3-out");
  await exportCsv({ catalog: first.catalog, out });
  const marks = ["macros.csv", "categories.csv", "intents.csv"].map(f => fs.readFileSync(path.join(out, f)).subarray(0, 3).toString("hex"));
  check(marks.every(m => m === "efbbbf"), "i3 the three files begin with the mark Excel reads as UTF-8: " + marks);
  const back = await read(path.join(out, "macros.csv"));
  check(back.report.encoding === "utf-8" && back.report.columns[0].field === "id"
    && back.catalog.cards.map(c => c.body.pl).join("|") === PL.join("|") && shelfOf(back, 0).pl === "Ogólne",
    "i3 the marked file comes back unharmed: " + back.report.columns[0].header + ", " + shelfOf(back, 0).pl);
}

async function legHtml() {
  const html = "<p>Hello,</p><p>We have&nbsp;your <b>bag</b>.</p><ul><li>one</li><li>two</li></ul>";
  const tag = "<p>Type &lt;b&gt; for bold. <a href=\"https://help.example/x\">Guide</a></p>";
  const got = await read(put("i4", "html.csv", csvOfRows([["Title", "Text"], ["A", html], ["B", tag], ["C", "Five &amp; six."]])));
  const bodies = got.catalog.cards.map(c => c.body.en);
  check(bodies[0] === "Hello,\n\nWe have your bag.\n\n• one\n• two" && bodies[1] === "Type <b> for bold. Guide (https://help.example/x)"
    && bodies[2] === "Five & six." && saidOf(got).some(x => x === "Replies cleaned of HTML tags: 3."),
    "i4 HTML becomes plain text, a tag spoken of stays, and the page says so: " + JSON.stringify(bodies));
  const plain = await read(put("i4", "plain.csv", csvOfRows([["Title", "Text"], ["A", "Keep 3 < 4 and <name> &copy;"]])));
  check(plain.catalog.cards[0].body.en === "Keep 3 < 4 and <name> &copy;",
    "i4 CONTROL: a column with no markup is left as written: " + plain.catalog.cards[0].body.en);
  const coded = await read(put("i4", "x000d.xlsx", book([sheetOf("S", [["Title", "Text"], ["A", "Hello_x000D_\nthere_x000D_bye"]])], [])));
  const fromCsv = await read(put("i4", "x000d.csv", csvOfRows([["Title", "Text"], ["A", "Hello_x000D_\nthere"]])));
  check(coded.catalog.cards[0].body.en === "Hello\nthere\nbye" && fromCsv.catalog.cards[0].body.en === "Hello\nthere",
    "i4 Excel's _x000D_ is a line break, from a workbook and from a CSV: "
    + JSON.stringify([coded.catalog.cards[0].body.en, fromCsv.catalog.cards[0].body.en]));
}

async function legEncoding() {
  const csv = csvOfRows(plRows);
  const bytes = { ibm852: enc852(csv), "windows-1250": encPage("windows-1250", csv), "iso-8859-2": encPage("iso-8859-2", csv),
    "utf-16le": Buffer.concat([Buffer.from([0xFF, 0xFE]), Buffer.from(csv, "utf16le")]) };
  for (const code of Object.keys(bytes)) {
    const got = await read(put("i5", code + ".csv", bytes[code]));
    const ok = got.report.encoding === code && got.catalog.cards.map(c => Object.values(c.body)[0]).join("|") === PL.join("|")
      && !saidOf(got).some(x => /^Read as |not valid UTF-8/.test(x)) && got.report.primary === "pl";
    check(ok, "i5 " + code + " is read with its Polish letters whole and nothing said of it: " + got.report.encoding + ", "
      + JSON.stringify(Object.values(got.catalog.cards[0].body)[0]));
  }
  /* A file of two pages at once, which no reading takes clean. */
  const mixed = put("i5", "mixed.csv", Buffer.concat([enc852("Title,Text\r\nA," + PL[1] + "\r\n"),
    encPage("windows-1250", "B," + PL[1] + "\r\n")]));
  const unsure = examine({ file: mixed });
  const got = await read(mixed);
  check(unsure.sure === false && unsure.samples.length >= 2 && unsure.samples.every(x => x.sample)
    && saidOf(got).some(x => /^Read as .+\. Check that the accented letters are right\.$/.test(x)),
    "i5 where no page reads clean the page is told, with a line as each reads it: "
    + JSON.stringify((unsure.samples || []).map(x => x.encoding + " " + x.sample)));
  const chosen = await read(mixed, undefined, { encoding: "windows-1250" });
  check(chosen.report.encoding === "windows-1250" && chosen.catalog.cards[1].body[chosen.report.primary] === PL[1],
    "i5 and the leader's choice is the reading: " + chosen.report.encoding);
}

async function legHeadings() {
  const want = (got) => got.catalog.cards.length === 2 && got.catalog.cards[0].body.en === "First.";
  const titled = await read(put("i6", "title.csv", "Replies 2026\r\n\r\nCategory;Title;Text\r\nSeats;One;First.\r\nSeats;Two;Second.\r\n"));
  check(want(titled) && titled.report.columns.map(c => c.field).join() === "shelf,title,body" && titled.rowNumbers[0] === 4,
    "i6 a title and an empty row above the headings are passed over: " + titled.report.columns.map(c => c.header) + " " + titled.rowNumbers);
  const sheet = await read(put("i6", "title.xlsx", book([sheetOf("S", [["Replies 2026"], [null], ["Category", "Title", "Text"],
    ["Seats", "One", "First."], ["Seats", "Two", "Second."]])], [])));
  check(want(sheet) && shelfOf(sheet, 0).en === "Seats" && sheet.rowNumbers[0] === 4,
    "i6 and in a workbook: " + sheet.report.columns.map(c => c.header) + " " + sheet.rowNumbers);
  const both = (got) => got.catalog.cards.length === 1 && got.catalog.cards[0].body.en === "Hello." && got.catalog.cards[0].body.pl === "Cześć."
    && got.catalog.cards[0].title.pl === "Powitanie";
  const under = await read(put("i6", "under.xlsx", book([sheetOf("S", [["Category", "Title", null, "Text", null],
    [null, "English", "Polish", "English", "Polish"], ["Seats", "Greeting", "Powitanie", "Hello.", "Cześć."]],
    ["B1:C1", "D1:E1", "A1:A2"])], [])));
  check(both(under) && shelfOf(under, 0).en === "Seats", "i6 a second heading row naming the languages: "
    + JSON.stringify(under.report.columns.map(c => c.header)));
  const over = await read(put("i6", "over.csv", csvOfRows([["", "English", "", "Polish", ""],
    ["Category", "Title", "Text", "Title", "Text"], ["Seats", "Greeting", "Hello.", "Powitanie", "Cześć."]])));
  check(both(over), "i6 and one naming them above: " + JSON.stringify(over.report.columns.map(c => c.header)));
}

async function legSheets() {
  const two = put("i7", "two.xlsx", book([sheetOf("Winter", [["Title", "Text"], ["One", "First."]]),
    sheetOf("Summer", [["Title", "Text"], ["Two", "Second."], ["Three", "Third."]]),
    sheetOf("Prices", [["Item", "Price"], ["Lamp", "40"], ["Wick", "2"]])], []));
  const r = await reading(two);
  check(r.counts.replies === 3 && r.replies.map(x => x.sheet + " " + x.row + " " + x.shelfNew).join() === "Winter 2 Winter,Summer 2 Summer,Summer 3 Summer"
    && r.sheets.map(x => x.name + ":" + x.has + ":" + x.on).join() === "Winter:true:true,Summer:true:true,Prices:false:false"
    && r.notes.some(n => n.loss && n.what === "Sheets not read: Prices."),
    "i7 every sheet that holds replies is read, its name the category where no column gives one, and the rest are said: "
    + JSON.stringify(r.replies.map(x => [x.sheet, x.row, x.shelfNew])) + " " + JSON.stringify(r.sheets));
  const one = await reading(two, { sheets: ["Summer"] });
  check(one.counts.replies === 2 && one.replies.every(x => x.sheet === "Summer"), "i7 and a sheet can be left out: " + one.counts.replies);
  const bare = await reading(put("i7", "bare.xlsx", book([sheetOf("A", [["Title", "Text"], ["One", "First.", "kept nowhere"]]),
    sheetOf("B", [["Title", "Text"], ["Two", "Second."]])], [])));
  check(bare.counts.replies === 2 && bare.notes.filter(n => n.loss && /no heading/.test(n.what) && n.rows.join() === "2").length === 1,
    "i7 a cell under no heading is said, with its row: " + JSON.stringify(bare.notes.filter(n => n.loss).map(n => n.what)));
  const cut = await reading(put("i7", "comma.csv", "Title,Text\r\nHi,Hello, world\r\nBye,Goodbye.\r\nOk,Fine.\r\nSo,So long, then\r\n"
    + "Yes,Sure.\r\nNo,Sorry.\r\n"));
  const lost = cut.notes.filter(f => f.loss);
  check(lost.length === 1 && JSON.stringify(lost[0].rows) === "[2,5]",
    "i7 text cut at a comma is a loss with its rows: " + JSON.stringify(lost.map(f => f.rows)));
}

/* The contents tell the columns where the headings are unfamiliar. */
async function legGuess() {
  const rows = [["Raport"], ["Nr", "Hasło", "Co piszemy", "Dział sklepu"]];
  const texts = ["Kurier zostawił paczkę u sąsiada, nazwisko jest na kartce.", "Godzinę dostawy można zmienić do północy w wiadomości.",
    "Zwrot pieniędzy robimy w ciągu trzech dni od odbioru paczki.", "Fakturę wysyłamy na adres podany przy zamówieniu w sklepie."];
  texts.forEach((t, i) => rows.push([String(i + 1), "Hasło " + i, t, i < 2 ? "Dostawa" : "Płatności"]));
  const r = await reading(put("guess", "g.csv", csvOfRows(rows)));
  check(r.guessed && r.counts.replies === 4 && r.replies[0].row === 3 && r.replies[0].title.pl === "Hasło 0" && r.replies[0].body.pl === texts[0]
    && r.replies[0].shelfNew === "Dostawa" && r.columns.filter(c => c.field).map(c => c.header + "=" + c.field).join() === "Hasło=title,Co piszemy=body,Dział sklepu=shelf",
    "guess a title above unfamiliar headings is passed over and the columns are told by what they hold: "
    + JSON.stringify(r.columns.map(c => c.header + "=" + c.field)) + " " + (r.replies[0] || {}).row);
}

const CATALOG = { langs: [{ code: "en" }, { code: "pl" }], tags: [{ id: "seats", kind: "shelf", label: { en: "Seats", pl: "Miejsca" } }],
  cards: [{ id: "c-window", shelf: "seats", bodyShape: "plain", k: "okno", title: { en: "Window", pl: "Okno" },
    body: { en: "A window seat.", pl: "Miejsce przy oknie." } },
  { id: "c-aisle", shelf: "seats", bodyShape: "plain", title: { en: "Aisle" }, body: { en: "An aisle seat." } }] };

async function legAgainst() {
  const file = put("against", "a.csv", csvOfRows([["Category", "Title_en", "Text_en", "Text_de"],
    ["Seats", "Window", "A window seat, kept for you.", "Fensterplatz."], ["miejsca", "Aisle", "An aisle seat.", ""],
    ["Bags", "Bag", "One bag.", "Ein Koffer."]]));
  const r = await reading(file, {}, CATALOG);
  const [w, bag] = r.replies;
  check(r.counts.new === 1 && r.counts.change === 1 && r.counts.same === 1 && w.op === "change" && w.id === "c-window"
    && JSON.stringify(w.changes) === '[{"field":"body","lang":"en"}]' && w.was.body.en === "A window seat." && bag.op === "new"
    && bag.shelfNew === "Bags" && JSON.stringify(r.shelves) === '["Bags"]' && r.same[0].id === "c-aisle",
    "against a reply of the catalog by its title is a change, the same text is the same, another is new in a category named before "
    + "it is made: " + JSON.stringify(r.counts) + " " + JSON.stringify(w.changes));
  check(r.foreign.length === 1 && r.foreign[0].lang === "de" && r.foreign[0].on === false && r.take.join() === "en,pl" && !("de" in bag.body),
    "against a language the catalog lacks is asked about and left out: " + JSON.stringify(r.foreign));
  const added = await reading(file, { add: { de: true }, match: "new" }, CATALOG);
  check(added.take.join() === "en,pl,de" && added.counts.change === 0 && added.counts.new === 3 && added.replies[0].body.de === "Fensterplatz."
    && added.replies[0].id !== "c-window", "against added, with its text; and the same titles can be added as new: "
    + JSON.stringify(added.counts) + " " + added.take);
  const byId = await reading(put("against", "id.csv", csvOfRows([["id", "title_en", "body_en"], ["c-aisle", "Aisle seat", "An aisle seat."]])), {}, CATALOG);
  check(byId.byId === true && byId.counts.change === 1 && JSON.stringify(byId.replies[0].changes) === '[{"field":"title","lang":"en"}]'
    && byId.replies[0].shelf === "seats", "against a row with a reply's own id changes that reply, and keeps its category: "
    + JSON.stringify(byId.replies[0] && byId.replies[0].changes));
}

/* The second call writes the chosen ones, and Review reads of them what the reading said. */
async function legSend() {
  const root = dirFor("send-projects");
  const start = put("send", "Start.csv", csvOfRows([["Category", "Title_en", "Text_en"], ["Seats", "Window", "A window seat."],
    ["Seats", "Aisle", "An aisle seat."]]));
  const made = await Studio.importSend(root, start, {}, "", "", null, "Start");
  const home = path.join(root, "Start");
  check(made.n === 2 && fs.existsSync(path.join(home, "Start.draft.json")), "send without a catalog a new one is made with its replies: " + made.n);
  const file = put("send", "More.csv", csvOfRows([["Category", "Title_en", "Text_en"], ["Seats", "Window", "A window seat, kept."],
    ["Bags", "Bag", "One bag."], ["Bags", "Sack", "One sack."]]));
  const shown = await Studio.importRead(root, file, {}, home);
  const before = fs.readFileSync(path.join(home, "Start.draft.json"), "utf8");
  const chosen = shown.replies.filter(x => x.title.en !== "Sack").map(x => x.id);
  const sent = await Studio.importSend(root, file, {}, home, shown.fingerprint, chosen);
  const doc = JSON.parse(fs.readFileSync(sent.file, "utf8"));
  const queue = await Studio.openProposal(home, sent.file);
  check(sent.into && sent.n === 2 && doc.cards.length === 2 && fs.readFileSync(path.join(home, "Start.draft.json"), "utf8") === before
    && queue.changes.filter(c => c.op === "add" && c.scope === "card").length === 1
    && queue.changes.filter(c => c.scope === "card" && c.op !== "add").map(c => c.path).join() === "body.en",
    "send into a catalog the chosen ones wait in Review, one new and one change, and the draft stands: "
    + JSON.stringify((queue.changes || []).map(c => c.scope + " " + c.op + " " + (c.path || ""))) + " " + String(queue.error || ""));
  fs.appendFileSync(file, "Bags,Late,Late.\r\n");
  const stale = await Studio.importSend(root, file, {}, home, shown.fingerprint, null).then(() => "sent", e => e.message);
  check(stale !== "sent", "send a file changed since it was read is refused: " + stale.slice(0, 60));
  const empty = await Studio.newProject(root, "Empty", ["en"]);
  const into = empty.dir;
  const straight = await Studio.importSend(root, start, {}, into, "", null);
  const draft = (await Studio.openProject(into)).draft;
  check(straight.straight === true && straight.did.cards === 2 && straight.undoable === true && draft.cards.length === 2
    && draft.tags.some(t => t.id === draft.cards[0].shelf), "send into an empty catalog they go to the draft as one change that Undo takes back: "
    + draft.cards.length + " " + JSON.stringify(straight.did));
}

async function legBig() {
  const rows = [["Category", "Title_en", "Title_pl", "Text_en", "Text_pl"]];
  for (let i = 0; i < 3000; i++) rows.push(["Orders " + (i % 12), "Question " + i, "Pytanie " + i,
    "Answer number " + i + " about parcel " + (i * 7) + " and the day it leaves.", "Odpowiedź numer " + i + " o paczce " + (i * 7) + " i dniu wysyłki."]);
  const file = put("big", "big.csv", csvOfRows(rows));
  const from = Date.now();
  const r = await reading(file);
  const took = Date.now() - from;
  check(r.counts.replies === 3000 && r.take.join() === "en,pl" && took < 30000, "size 3,000 replies in two languages are read in " + took + " ms");
}

async function legQuiet() {
  const many = [["Title", "Text"]];
  for (let i = 0; i < 300; i++) many.push(["Odpowiedź " + i, "Dzień dobry, paczka numer " + i + " jest już w drodze. Pozdrawiam."]);
  const got = await read(put("i8", "excel.csv", encPage("windows-1250", csvOfRows(many, ";"))));
  const said = saidOf(got);
  const size = said.join("").length;
  check(!said.some(x => /not valid UTF-8|near duplicate/.test(x)) && said.filter(x => /^Similar replies: \d+\.$/.test(x)).length === 1
    && size < 2000, "i8 an ordinary Polish Excel file is read with no byte numbers and one line for the similar replies: " + size + " characters");
  const gap = await read(put("i9", "gap.csv", csvOfRows([["Title", "Text_en", "Text_pl"], ["A", "One.", "Jeden."],
    ["B", "Two.", ""], ["C", "Three.", "Trzy."]])));
  const g = saidOf(gap);
  check(g.filter(x => /with no \S+ text/.test(x)).join() === "replies with no Polish text: 1 of 3. Only the primary language is required, so the catalog can be published as it is." && !g.some(x => /refuses/.test(x)),
    "i9 a reply without the second language is said once, by the language's name, as publishable: " + JSON.stringify(g.filter(x => /text/i.test(x)).map(x => x.slice(0, 60))));
}

async function legTwice() {
  const got = await read(put("i13", "dup.csv", csvOfRows([["id", "Category", "Title", "Text"],
    ["a-1", "Seats", "Window", "A window seat."], ["a-2", "Seats", "Aisle", "An aisle seat."],
    ["a-1", "Seats", "Window", "A window seat."]])));
  const said = saidOf(got);
  check(said.filter(x => x === "Rows 2 and 4 hold the same reply.").length === 1
    && !said.some(x => /claims the id|same title|share one title|same text as|near duplicate|^Similar/.test(x)),
    "i13 one reply listed twice is said once: " + JSON.stringify(said));
  const rows = [["Title", "Text"]];
  for (let i = 0; i < 5000; i++) rows.push(["Question " + i, "Answer number " + i + " about parcel " + (i * 7) + "."]);
  rows.push(["Question 7", "Answer number 7 about parcel 49."]);
  const big = put("i13", "big.xlsx", book([sheetOf("S", rows)], []));
  const from = Date.now();
  const all = await reading(big);
  const took = Date.now() - from;
  check(all.counts.replies === 5000 && all.out.length === 1 && all.out[0].why === "twice" && all.out[0].row === 5002 && all.out[0].of.row === 9
    && saidOf({ report: { findings: all.notes } }).includes("Too many replies to look for similar ones. Identical ones were checked.") && took < 30000,
    "i13 and found in 5,001 rows, where similar ones are not looked for, and left out with the row it repeats: " + took + " ms");
  const few = await reading(put("i13", "few.csv", csvOfRows([["Title", "Text"], ["A", "Same words."], ["B", "Other words."], ["A", "Same words."]])));
  check(few.counts.replies === 2 && few.out[0].why === "twice" && few.out[0].row === 4 && few.out[0].of.row === 2,
    "i13 the second time is left out of the reading: " + JSON.stringify(few.out));
}

async function legNames() {
  const root = dirFor("i11-projects");
  const file = put("i11", "replies.csv", csvOfRows([["Title", "Text"], ["A", "One."]]));
  await Studio.importSend(root, file, {}, "");
  const shown = await Studio.importRead(root, file, {}, "");
  const second = await Studio.importSend(root, file, {}, "", shown.fingerprint, null).catch(e => e);
  check(shown.name === "replies 2" && !(second instanceof Error) && fs.existsSync(path.join(root, "replies 2", "replies 2.draft.json")),
    "i11 a second import of one name lands as a catalog of its own, named before it lands: " + shown.name
    + " " + (second instanceof Error ? second.message.slice(0, 90) : ""));
}

async function legText() {
  const blocks = "Shop, closed for a day\r\nThe shop is closed on Friday.\r\nOrders leave as usual.\r\n\r\nRefund, sent\r\n"
    + "Done today.\r\n\r\nKind regards from all of us.\r\n\r\nDelivery\r\nTomorrow, after noon.\r\n";
  const r = await reading(put("i12", "notes.txt", blocks));
  check(r.counts.replies === 3 && r.replies[0].title.en === "Shop, closed for a day"
    && r.replies[0].body.en === "The shop is closed on Friday.\nOrders leave as usual." && r.replies.map(x => x.row).join() === "1,5,10"
    && r.replies[1].body.en === "Done today.\n\nKind regards from all of us." && r.replies[1].checks.map(c => c.kind).join() === "joined",
    "i12 a text file of replies is read as pasted text is, commas and all, a line standing alone ending the reply above: "
    + JSON.stringify(r.replies.map(x => [x.row, x.title.en, x.body.en])));
  const root = dirFor("i12-projects");
  const wrote = pasteAs(Studio, blocks, dirFor("i12-work"));
  const shown = await Studio.importRead(root, wrote.file, { lang: "pl" }, "");
  check(shown.paste === true && shown.counts.replies === 3 && Object.keys(shown.replies[0].body).join() === "pl",
    "i12 a paste is read the same, in the language chosen: " + JSON.stringify(shown.counts));
}

/* One sheet, two columns that could be the text: one is chosen, the other named, and neither is written over. */
async function legDoubled() {
  const r = await reading(put("doubled", "d.xlsx", book([sheetOf("Replies", [["Title", "Text", "Reply"], ["Bag", "The real reply text.", "checked"]]),
    sheetOf("Info", [["just a note"]])], [])));
  check(r.counts.replies === 1 && r.replies[0].body.en === "The real reply text."
    && JSON.stringify(r.doubled) === '[{"field":"body","lang":"","chosen":"Text","others":["Reply"]}]',
    "doubled two text columns in one sheet of a workbook: the likelier is read and the other named: "
    + JSON.stringify([r.replies.map(x => x.body), r.doubled]));
  const fuller = await reading(put("doubled", "e.csv", csvOfRows([["Title", "Answer", "Text"], ["Bag", "The real reply text.", ""],
    ["Seat", "Another real reply text.", ""], ["Meal", "A third reply.", "old"]])));
  check(fuller.counts.replies === 3 && fuller.doubled[0].chosen === "Answer" && fuller.replies[0].body.en === "The real reply text.",
    "doubled the likelier is the fuller column, not the first named: " + JSON.stringify(fuller.doubled));
}

async function legHeadless() {
  const rows = [["Lost luggage", "We are very sorry that your suitcase has not arrived with your flight today."],
    ["Seat change", "You can change your seat online up to one day before departure."],
    ["Refund", "Your refund has been requested and will reach you within seven days."]];
  const r = await reading(put("headless", "h.csv", csvOfRows(rows)));
  check(r.counts.replies === 3 && r.replies[0].row === 1 && r.replies[0].title.en === "Lost luggage" && r.replies[0].body.en === rows[0][1]
    && !r.notes.some(n => /override/.test(n.what)),
    "headless a file with no headings keeps its first reply, and nothing is said of an override: "
    + JSON.stringify([r.replies.map(x => x.row), r.notes.map(n => n.what.slice(0, 40))]));
  const w = await reading(put("headless", "h.xlsx", book([sheetOf("S", rows)], [])));
  check(w.counts.replies === 3 && w.replies[0].body.en === rows[0][1], "headless and in a workbook: " + w.counts.replies);
}

const SHOP = [["Title", "Category", "Text", "Keywords"], ["Delay", "Luggage", "Your bag is late today.", "bag"],
  ["Delay", "Seats", "Your seat is late today.", "seat"], ["Refund", "Money", "Your money is coming back.", ""]];
async function shop(name) {
  const root = dirFor(name);
  await Studio.importSend(root, put(name, "base.csv", csvOfRows(SHOP)), {}, "", "", null, "Base");
  return { root, home: path.join(root, "Base") };
}
const draftOf = async (home) => (await Studio.openProject(home)).draft;
const inboxOf = (home) => { try { return fs.readdirSync(path.join(home, "inbox")).filter(f => f.endsWith(".ec")); } catch { return []; } };
const refusedBy = (p) => p.then(() => "", e => e.message);

async function legIds() {
  const { root, home } = await shop("ids");
  const file = put("ids", "nw.csv", csvOfRows([["Title", "Category", "Text"], ["Refund", "Money", "A wholly different refund text."],
    ["Привет", "Money", "Здравствуйте."]]));
  const a = await Studio.importRead(root, file, { match: "new" }, home), b = await Studio.importRead(root, file, { match: "new" }, home);
  check(a.replies.map(x => x.id).join() === b.replies.map(x => x.id).join() && a.replies.every(x => /^[a-z0-9-]{3,64}$/.test(x.id))
    && a.fingerprint === b.fingerprint, "ids two readings of one file give each row one id: " + a.replies.map(x => x.id) + " | "
    + b.replies.map(x => x.id));
  const unknown = await refusedBy(Studio.importSend(root, file, { match: "new" }, home, a.fingerprint, [a.replies[0].id, "c-nobody"]));
  check(unknown !== "" && inboxOf(home).length === 0, "ids an id the reading does not hold refuses the whole send, and nothing is written: "
    + unknown.slice(0, 80) + " " + inboxOf(home));
  const sent = await Studio.importSend(root, file, { match: "new" }, home, a.fingerprint, a.replies.map(x => x.id));
  check(sent.n === 2, "ids and the page's choice is what is sent: " + sent.n);
}

async function legIdentical() {
  const r = await reading(put("identical", "p.csv", csvOfRows([["Title", "Text"], ["Fee", "The fee is 10%"], ["Fee", "The fee is 10"],
    ["Fee", "The fee is €10"], ["Fee", " The fee is 10 "]])));
  check(r.counts.replies === 3 && r.out.length === 1 && r.out[0].row === 5 && r.out[0].of.row === 3
    && !r.notes.some(n => /hold the same reply/.test(n.what) && !/3 and 5/.test(n.what)),
    "identical only the same words are one reply: " + JSON.stringify([r.counts.replies, r.out.map(o => [o.row, o.of && o.of.row])]));
  const c = await reading(put("identical", "c.csv", csvOfRows([["Title", "Category", "Text"], ["Привет", "Места", "Здравствуйте, как дела"],
    ["Пока", "Багаж", "До свидания и хорошего дня"], ["Привет", "Багаж", "Здравствуйте, как дела"]])));
  check(c.counts.replies === 3 && c.shelves.join() === "Места,Багаж" && c.replies.every(x => /^[a-z0-9-]{3,64}$/.test(x.id)),
    "identical Cyrillic replies and categories are each their own: " + JSON.stringify([c.counts.replies, c.shelves, c.replies.map(x => x.id)]));
}

async function legMatch() {
  const { root, home } = await shop("match");
  const file = put("match", "up.csv", csvOfRows([["Title", "Category", "Text"], ["Delay", "Seats", "A new seat delay text here."],
    ["Delay", "Meals", "A meal delay text."], ["Refund", "Fees", "Your money is coming back."]]));
  const r = await Studio.importRead(root, file, {}, home);
  const [seat, meal, refund] = r.replies;
  check(r.replies.length === 3 && seat.op === "change" && seat.was.body.en === "Your seat is late today." && meal.op === "new"
    && meal.checks.some(k => k.kind === "title") && refund.op === "change" && refund.was.body.en === "Your money is coming back."
    && JSON.stringify(refund.changes) === '[{"field":"shelf","lang":""}]',
    "match by title and category, by title alone only where one reply has it, and otherwise new and to be checked: "
    + JSON.stringify(r.replies.map(x => [x.op, x.was && x.was.body.en, x.checks.map(k => k.kind), x.changes])));
  const two = await Studio.importRead(root, put("match", "two.csv", csvOfRows([["Title", "Text"], ["Refund", "One."], ["Refund", "Two."]])), {}, home);
  check(two.replies.every(x => x.op === "new" && x.checks.some(k => k.kind === "title")),
    "match a title the file holds twice is no one reply of the catalog: " + JSON.stringify(two.replies.map(x => x.op)));
}

async function legLanguage() {
  const root = dirFor("lang");
  await Studio.importSend(root, put("lang", "base.csv", csvOfRows([["Title_en", "Text_en"], ["Delay", "Your bag is late today."]])), {}, "",
    "", null, "Base");
  const home = path.join(root, "Base");
  const file = put("lang", "pl.csv", csvOfRows([["title_en", "text_en", "text_pl"],
    ["Seat", "Pick a seat online please.", "Proszę wybrać miejsce w samolocie."]]));
  const shown = await Studio.importRead(root, file, { add: { pl: true } }, home);
  const sent = await Studio.importSend(root, file, { add: { pl: true } }, home, shown.fingerprint, null);
  const queue = await Studio.openProposal(home, sent.file);
  const add = queue.changes.filter(c => c.scope === "card" && c.op === "add");
  const before = (await draftOf(home)).langs.map(l => l.code).join();
  const done = await Studio.decideProposal(home, sent.file, { [add[0].key]: "accept" }, "Tester");
  const after = (await draftOf(home)).langs.map(l => l.code).join();
  await Studio.undoAnswer(home, done.answer);
  const back = await draftOf(home);
  check(before === "en" && after === "en,pl" && back.langs.map(l => l.code).join() === "en" && back.cards.length === 1,
    "lang accepting a reply in a language the catalog lacks declares it, and Undo takes it back: " + [before, after, back.langs.map(l => l.code)].join(" | "));
}

async function legWide() {
  const u = Buffer.from("title,text\r\nBag,Proszę czekać na bagaż\r\nSeat,Zmień miejsce\r\n", "utf16le");
  const r = await reading(put("wide", "u.csv", u));
  check(r.encoding === "utf-16le" && r.counts.replies === 2 && r.replies[0].body.pl === "Proszę czekać na bagaż",
    "wide UTF-16 with no mark is read as such: " + r.encoding + " " + JSON.stringify(r.replies.map(x => x.body)));
}

async function legTags() {
  const r = await reading(put("tags", "t.csv", csvOfRows([["Title", "Text"], ["A", "<p>Hello <customer name>,</p><p>bag</p>"],
    ["B", "Keep it under < 5 kg and > 1 kg<br>thanks"], ["C", "<p>Hello &lt;customer name&gt;,</p>"],
    ["D", "<p>&lt; 5 kg and &gt; 1 kg</p>"], ["E", "<o:p></o:p><!-- x --><p>Word <span style=\"a\">text</span></p>"]])));
  const got = r.replies.map(x => x.body.en);
  check(JSON.stringify(got) === JSON.stringify(["Hello <customer name>,\n\nbag", "Keep it under < 5 kg and > 1 kg\nthanks",
    "Hello <customer name>,", "< 5 kg and > 1 kg", "Word text"]),
    "tags only known tags are removed, and what is written as text stays: " + JSON.stringify(got));
}

async function legSheetLang() {
  const r = await reading(put("sheetlang", "m.xlsx", book([sheetOf("A", [["Title", "Text"], ["Bag", "The real reply text."]]),
    sheetOf("B", [["Title", "Text EN"], ["Seat", "Another real reply."]])], [])));
  check(r.counts.replies === 2 && r.out.length === 0 && r.replies.map(x => x.body.en).join() === "The real reply text.,Another real reply.",
    "sheetlang a column with no language takes the main one, so both sheets are read: " + JSON.stringify([r.replies.map(x => x.body), r.out]));
}

async function legKeys() {
  const { root, home } = await shop("keys");
  const file = put("keys", "k.csv", csvOfRows([["Title", "Category", "Text", "Keywords"], ["Refund", "Fees", "Your money is coming back.", "money"]]));
  const r = await Studio.importRead(root, file, {}, home);
  check(r.counts.change === 1 && r.counts.same === 0 && r.replies[0].changes.map(c => c.field).join() === "shelf,k",
    "keys a row that changes only the category or the keywords is a change, shown as such: " + JSON.stringify([r.counts, r.replies.map(x => x.changes)]));
  const sent = await Studio.importSend(root, file, {}, home, r.fingerprint, null);
  const queue = await Studio.openProposal(home, sent.file);
  const paths = queue.changes.filter(c => c.scope === "card").map(c => c.path).sort().join();
  check(paths === "k,shelf", "keys and Review shows the two changes: " + paths);
}

async function legRound() {
  const root = dirFor("round");
  await Studio.importSend(root, put("round", "base.csv", csvOfRows([["Title", "Category", "Text", "Note", "Keywords"],
    ["Delay", "Luggage", "Your bag is late today.", "n1", "k"], ["Seat", "Seats", "Pick a seat online.", "", ""],
    ["Refund", "Money", "Money is coming back.", "", ""]])), {}, "", "", null, "Base");
  const home = path.join(root, "Base");
  const draft = await draftOf(home);
  draft.cards[0].body.en = "Code 007\n\n• item\nPrice < 5 &lt; <br> end";
  draft.cards[1].body.en = " Leading space kept\nand trailing ";
  draft.cards[2].body.en = "=SUM(1) and 'quoted', \"double\"; _x000D_ here <p>x</p>";
  draft.cards[2].title.en = " Refund ";
  const out = dirFor("round/out");
  await exportCsv({ catalog: draft, out });
  const r = await reading(path.join(out, "macros.csv"), {}, draft);
  check(r.counts.same === 3 && r.counts.replies === 0 && r.counts.out === 0,
    "round an export read back in is the same for every reply: " + JSON.stringify([r.counts, r.replies.map(x => [x.op, x.changes, x.body])]));
}

async function legStale() {
  const { root, home } = await shop("stale");
  const file = put("stale", "s.csv", csvOfRows([["Title", "Category", "Text"], ["Refund", "Money", "A new refund text."]]));
  const shown = await Studio.importRead(root, file, {}, home);
  const card = (await draftOf(home)).cards.find(c => c.title.en === "Refund");
  await Studio.saveCard(home, card.id, { body: { en: "Edited meanwhile." } });
  const stale = await refusedBy(Studio.importSend(root, file, {}, home, shown.fingerprint, null));
  check(stale !== "" && inboxOf(home).length === 0, "stale a catalog changed since the reading is refused, and read again: " + stale.slice(0, 80));
  const again = await Studio.importRead(root, file, {}, home);
  const sent = await Studio.importSend(root, file, {}, home, again.fingerprint, null);
  check(again.fingerprint !== shown.fingerprint && sent.n === 1, "stale and the new reading sends: " + sent.n);
}

/* A sheet with a row for each language: the Language column, then the reading where no heading names one. */
const ROWS_PL = ["Paczka czeka na odbiór w punkcie, proszę zabrać ze sobą dowód.", "Zwrot pieniędzy zajmuje zwykle pięć dni roboczych.",
  "Dziękujemy za wiadomość, odpowiemy jeszcze dzisiaj."];
const ROWS_EN = ["Your parcel is waiting at the point, please bring your card with you.", "Your refund will be with you within five working days.",
  "Thank you for the message, we will answer today."];
const BOTH = { langs: ["pl", "en"], cards: [], tags: [] };
const bodiesOf = (r) => r.replies.map(x => Object.keys(x.body).sort().join("+"));

async function legRowLanguage() {
  const file = put("lr", "lr.csv", csvOfRows([["Tytu\u0142", "Tre\u015b\u0107", "J\u0119zyk", "Kategoria"],
    ["Parcel", ROWS_PL[0], "PL", "Post"], ["Parcel", ROWS_EN[0], "EN", "Post"], ["Refund", ROWS_EN[1], "English", "Money"],
    ["Zwrot", ROWS_PL[1], "polski", "Money"], ["Odd", ROWS_EN[2], "", "Post"]]));
  const r = await reading(file, {}, BOTH);
  const got = bodiesOf(r), checks = r.replies.map(x => x.checks.map(c => c.kind).join());
  check(r.counts.replies === 4 && got.join() === "en+pl,en,pl,en" && r.replies[0].body.en === ROWS_EN[0] && r.replies[0].body.pl === ROWS_PL[0]
    && checks.join() === ",,,lang" && !r.unsure,
    "lr a Language column is read row by row, a pair with one title and category is one reply in two languages, and a row "
    + "that names no language is to check first: " + JSON.stringify([got, checks, r.unsure]));
}

async function legRowReading() {
  const file = put("rr", "rr.csv", csvOfRows([["Title", "Text", "Category"], ["A", ROWS_PL[0], "Post"], ["B", ROWS_EN[0], "Post"],
    ["C", ROWS_PL[1], "Money"], ["D", ROWS_EN[1], "Money"], ["E", ROWS_PL[2], "Post"], ["F", "OK 24/7", "Post"]]));
  const r = await reading(file, {}, BOTH);
  const got = bodiesOf(r), checks = r.replies.map(x => x.checks.map(c => c.kind).join());
  check(got.join() === "pl,en,pl,en,pl,pl" && checks.join() === ",,,,,lang",
    "rr where no heading names a language each row is read for its own, and one that reads as neither is to check first: "
    + JSON.stringify([got, checks]));
}

/* Columns that claim one field: tags and a helpdesk's shortcut are search words beside a category and a title. */
async function legHeadedTitles() {
  const r = await reading(put("ht", "a.csv", csvOfRows([["Title (EN)", "Title (PL)", "Text"],
    ["Parcel", "Paczka", "Pana paczka się dziś spóźni."]])), {}, BOTH);
  const got = [r.replies[0].title, Object.keys(r.replies[0].body)];
  check(JSON.stringify(got) === JSON.stringify([{ pl: "Paczka", en: "Parcel" }, ["pl"]]),
    "ht a title headed with a language stays under it beside a text read for its own: " + JSON.stringify(got));
}

const fieldsOf = (r) => r.columns.map(c => c.field || "-").join();

async function legTagColumns() {
  const rows = [["Orders", "urgent, weekend", "Late parcel", "Your parcel is late."]];
  const after = await reading(put("tg", "a.csv", csvOfRows([["Category", "Tags", "Title", "Reply"], ...rows])));
  const before = await reading(put("tg", "b.csv", csvOfRows([["Tags", "Category", "Title", "Reply"], ...rows.map(r => [r[1], r[0], r[2], r[3]])])));
  const alone = await reading(put("tg", "c.csv", csvOfRows([["Tags", "Title", "Reply"], rows[0].slice(1)])));
  check(fieldsOf(after) === "shelf,keys,title,body" && fieldsOf(before) === "keys,shelf,title,body" && after.shelves.join() === "Orders"
    && before.shelves.join() === "Orders" && after.replies[0].k === "urgent, weekend" && before.replies[0].k === "urgent, weekend"
    && fieldsOf(alone) === "shelf,title,body" && alone.shelves.join() === "urgent, weekend",
    "tg beside a category column the tags are keywords in either order, and alone they are the category: "
    + JSON.stringify([fieldsOf(after), fieldsOf(before), after.shelves, before.shelves, before.replies[0].k, fieldsOf(alone)]));
}

async function legClash() {
  const r = await reading(put("cl", "a.csv", csvOfRows([["Category", "Folder", "Title", "Reply"], ["Orders", "Box A", "Late", "Your parcel is late."]])));
  const chosen = await reading(put("cl", "a.csv", csvOfRows([["Category", "Folder", "Title", "Reply"], ["Orders", "Box A", "Late", "Your parcel is late."]])),
    { columns: { Folder: "shelf" } });
  check(fieldsOf(r) === "shelf,-,title,body" && r.shelves.join() === "Orders" && fieldsOf(chosen) === "-,shelf,title,body"
    && chosen.shelves.join() === "Box A" && r.notes.some(n => /have the same field/.test(n.what)) && !r.notes.some(n => /not recognised/.test(n.what)),
    "cl of two columns for one field the one not read stands as Do not import, and the one a person chose is the one read: "
    + JSON.stringify([fieldsOf(r), r.shelves, fieldsOf(chosen), chosen.shelves]));
}

async function legForms() {
  const texts = ["Your parcel is late today.", "Pana paczka się dziś spóźni."];
  const cases = [["Treść polska", "Treść angielska"], ["Treść POL", "Treść ENG"], ["Wersja polska", "Wersja angielska"],
    ["Odpowiedź po polsku", "Odpowiedź po angielsku"], ["PL version", "English version"], ["POL", "ANG"]];
  const got = [];
  for (const [i, [pl, en]] of cases.entries()) {
    const r = await reading(put("lf", "h" + i + ".csv", csvOfRows([["Title", pl, en], ["Parcel", texts[1], texts[0]]])), {}, BOTH);
    const one = r.replies[0];
    got.push(one && one.body.pl === texts[1] && one.body.en === texts[0] ? "ok" : fieldsOf(r));
  }
  const version = await reading(put("lf", "v.csv", csvOfRows([["Title", "Wersja", "Treść"], ["Parcel", "3", texts[1]]])), {}, BOTH);
  check(got.every(x => x === "ok") && fieldsOf(version) === "title,-,body",
    "lf the Polish forms and three-letter codes of a language head its text, and a version number column is none: "
    + JSON.stringify([got, fieldsOf(version)]));
}

async function legQuestions() {
  const rows = [["Pytanie", "Odpowiedź"], ["Gdzie jest moja paczka?", "Paczka jest w drodze i dotrze jutro przed południem."],
    ["Czy mogę zwrócić buty?", "Tak, buty można zwrócić w ciągu czternastu dni od odbioru."]];
  const r = await reading(put("qa", "a.csv", csvOfRows(rows)));
  const spare = await reading(put("qa", "b.csv", csvOfRows([["Link", "Autor", "Odpowiedź"],
    ["https://example.org/a", "Ola", rows[1][1]], ["https://example.org/b", "Ola", rows[2][1]]])));
  check(r.replies.map(x => x.title.pl).join() === rows[1][0] + "," + rows[2][0] && fieldsOf(r) === "title,body"
    && r.columns[0].rule === "title guessed by content" && fieldsOf(spare) === "-,-,body",
    "qa where a heading names the text and none the title, the questions are the titles, and a column of addresses or of one "
    + "name is not: " + JSON.stringify([r.replies.map(x => x.title), fieldsOf(r), fieldsOf(spare)]));
}

async function legShortcut() {
  const r = await reading(put("sc", "a.csv", csvOfRows([["Skr\u00f3t", "Nazwa", "Tre\u015b\u0107", "S\u0142owa kluczowe"],
    ["#zwrot3", "Zwrot", "Zwrot pieni\u0119dzy trwa pi\u0119\u0107 dni.", "pieni\u0105dze"]])));
  const only = await reading(put("sc", "b.csv", csvOfRows([["Shortcut", "Reply"], ["#rf0", "Your refund is on its way."]])));
  check(!r.doubled.length && r.replies[0].title.pl === "Zwrot" && r.replies[0].k === "#zwrot3 pieni\u0105dze" && fieldsOf(r) === "keys,title,body,keys"
    && only.replies[0].title.en === "#rf0",
    "sc a shortcut beside a title is a keyword with the others and nothing is asked, and alone it is the title: "
    + JSON.stringify([r.doubled, r.replies[0].k, fieldsOf(r), only.replies[0].title]));
}

async function legGaps() {
  const r = await reading(put("gp", "a.csv", csvOfRows([["Title", "Text"],
    ["One", "Dear [Customer name], your order is here."], ["Two", "Dear [customer name], call ___ today, or see [step] one."],
    ["Three", "Ring ______ about XXXX and read [the page](https://example.org)."], ["Four", "Once only: [Imi\u0119] and XXXX-1."],
    ["Five", "[step]\nOpen it.\n[step]\nSee [the page](https://example.org)."]])));
  const got = r.replies.map(x => x.checks.map(c => c.kind + ":" + c.value).join());
  check(got.join("|") === "token:[Customer name]|token:[customer name]|token:______|token:XXXX|",
    "gp a mark that stands for a name in more than one reply is to check first, and the engine's own marks and a link are none: "
    + JSON.stringify(got));
}

async function legLinks() {
  const form = "https://example.org/claim?id=7", text = "Please fill in the claim form.";
  const sheet = sheetOf("S", [["Title", "Text"], ["Claim", text], ["Mail", "Write to help@example.org today."], ["Formula", "x"]]);
  sheet.links = [{ ref: "B2", url: form }, { ref: "B3", url: "mailto:help@example.org" }];
  sheet.rows[3].cells[1] = { ref: "B4", f: 'HYPERLINK("https://example.org/f","the form")', fstr: "the form" };
  const r = await reading(put("hl", "a.xlsx", book([sheet], [])));
  check(r.replies.map(x => x.body.en).join("|") === text + " (" + form + ")|Write to help@example.org today.|the form (https://example.org/f)",
    "hl a link behind the words of a cell keeps its address in brackets, once: " + JSON.stringify(r.replies.map(x => x.body.en)));
}

async function legReplaced() {
  fs.rmSync(path.join(SCRATCH, "replaced"), { recursive: true, force: true });
  const { root, home } = await shop("replaced");
  const sheet = (folder, text) => put(folder, "replies.csv", csvOfRows([["Category", "Title_en", "Text_en"], ["Bags", "Strap", text]]));
  const send = (file) => Studio.importSend(root, file, {}, home);
  const first = await send(sheet("rp-a", "One strap."));
  const second = await send(sheet("rp-a", "One strap, no more."));
  const other = await send(sheet("rp-b", "A strap from another desk."));
  const notes = (text) => Studio.writeCut(text, { starts: [0], joined: [], heads: [0], from: path.join(dirFor("rp-a"), "notes.txt") },
    "notes.txt", dirFor("rp-work"));
  await send(notes("Belt\nOne belt.\n").file);
  const fourth = await send(notes("Belt\nOne belt only.\n").file);
  const held = inboxOf(home).sort();
  const reads = (f) => JSON.parse(fs.readFileSync(path.join(home, "inbox", f), "utf8")).cards[0].body.en;
  check(!first.replacedEarlier && second.replacedEarlier === true && !other.replacedEarlier && fourth.replacedEarlier === true
    && held.join() === "notes.ec,replies-2.ec,replies.ec" && reads("replies.ec") === "One strap, no more."
    && reads("replies-2.ec") === "A strap from another desk." && reads("notes.ec") === "One belt only.",
    "rp a sheet sent again takes the place of its own earlier import still waiting whole, and another file of the same name waits beside it: "
    + JSON.stringify([held, first.replacedEarlier, second.replacedEarlier, other.replacedEarlier, fourth.replacedEarlier]));
  const two = put("rp-c", "two.csv", csvOfRows([["Category", "Title_en", "Text_en"], ["Bags", "Handle", "One handle."],
    ["Bags", "Wheel", "One wheel."]]));
  const shown = await Studio.importRead(root, two, {}, home);
  const part = (i) => Studio.importSend(root, two, {}, home, shown.fingerprint, [shown.replies[i].id]);
  const handle = await part(0), wheel = await part(1);
  check(!wheel.replacedEarlier && wheel.file !== handle.file && fs.existsSync(handle.file),
    "rp further replies of the same file wait beside those sent before: " + JSON.stringify([handle.proposal, wheel.proposal]));
  const again = await send(sheet("rp-a", "One strap, once more."));
  await Studio.importUnsend(home, again.file);
  check(again.replacedEarlier === true && reads("replies.ec") === "One strap, no more.",
    "rp a send taken back puts the import it replaced back as it was: " + JSON.stringify([again.proposal, inboxOf(home)]));
}

async function legCopies() {
  fs.rmSync(path.join(SCRATCH, "copies"), { recursive: true, force: true });
  const { root, home } = await shop("copies");
  const held = (await draftOf(home)).cards;
  /* Retired in the draft, as a published reply is: none of these has been published. */
  const draftAt = path.join(home, fs.readdirSync(home).find((f) => f.endsWith(".draft.json")));
  const draft = JSON.parse(fs.readFileSync(draftAt, "utf8"));
  draft.cards[1].retired = true;
  fs.writeFileSync(draftAt, JSON.stringify(draft, null, 2) + "\n");
  const [first, gone] = [held[0], held[1]].map((c) => ({ title: c.title.en, body: c.body.en }));
  const file = put("copies", "c.csv", csvOfRows([["Category", "Title_en", "Text_en"], ["Orders", "Another name", first.body],
    ["Orders", "Back again", gone.body], ["Orders", "Twin", "The same new words."], ["Orders", "Twin two", "The same new words."]]));
  const r = await Studio.importRead(root, file, {}, home);
  const got = r.replies.map((x) => x.checks.map((c) => c.kind + ":" + c.value).join());
  check(got.join("|") === "copy:" + first.title + "|||samerow:4",
    "cp a new reply whose text the catalog holds in use, or an earlier row of the sheet, is said to be so: " + JSON.stringify(got));
}

async function legsLand() {
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });
  /* A leg that throws is its own failure, and the legs after it still run. */
  for (const fn of [legCategory, legExport, legHtml, legEncoding, legHeadings, legSheets, legGuess, legQuiet, legTwice, legNames,
    legText, legAgainst, legSend, legDoubled, legHeadless, legIds, legIdentical, legMatch, legLanguage, legWide,
    legTags, legSheetLang, legKeys, legRound, legStale, legBig]) {
    try { await fn(); }
    catch (e) { check(false, fn.name + " threw: " + String((e && e.message) || e).slice(0, 200)); }
  }
}

const PLANTS = [
  { mark: "utf8-fatal", leg: "f8", rel: "src/csv.mjs",
    line: "  if (false) return { text: \"\", encoding: \"utf-8\", replaced: 0, offsets: [] };" },
  { mark: "number-shown", leg: "f5", rel: "src/workbook.mjs",
    line: "      cell.value = raw;" },
  { mark: "html-faithful", leg: "f7", rel: "src/adapt.mjs",
    line: "  s = s;" },
  { mark: "unclosed-heading", leg: "f9", rel: "src/paste.mjs",
    line: "      if (end < 0) break;" },
  { mark: "anchor-floor", leg: "f11", rel: "src/import-text.mjs",
    line: "  if (false) return { refused: \"anchor shorter than 40\" };" },
  { mark: "anchor-same-end", leg: "f11", rel: "src/import-text.mjs",
    line: "  const sameEnd = runs.filter(r => close(r.end - r.head));" },
  { mark: "hidden-read", leg: "f6", rel: "src/source.mjs",
    line: "    void sheet;" },
  { mark: "sibling-label", leg: "f10", rel: "src/import.mjs",
    line: "    void shelfOrder;" },
  { mark: "row-language", leg: "lr", rel: "src/import.mjs",
    line: "  const langCol = null;" },
  { mark: "row-reading", leg: "rr", rel: "src/import.mjs",
    line: "  const rowsHead = null;" },
  { mark: "tags-keywords", leg: "tg", rel: "src/mapping.mjs",
    line: "    void isTag;" },
  { mark: "clash-unread", leg: "cl", rel: "src/mapping.mjs",
    line: "      void others;" },
  { mark: "language-forms", leg: "lf", rel: "src/mapping.mjs",
    line: "const MORE_NAMES = {};" },
  { mark: "title-beside-text", leg: "qa", rel: "src/mapping.mjs",
    line: "  if (text) { return null;" },
  { mark: "shortcut-keyword", leg: "sc", rel: "src/mapping.mjs",
    line: "    void isShortcut;" },
  { mark: "name-gaps", leg: "gp", rel: "src/reading.mjs",
    line: "    void gap;" },
  { mark: "cell-links", leg: "hl", rel: "src/workbook.mjs",
    line: "    links.forEach((l) => [].forEach((c) => {" },
  { mark: "import-replaces", leg: "rp", rel: "src/studio.mjs",
    line: "  const earlier = \"\";" },
  { mark: "import-replaces-all", leg: "rp", rel: "src/studio.mjs",
    line: "    if (was.ok) return file;" },
  { mark: "import-unsend-back", leg: "rp", rel: "src/studio.mjs",
    line: "  if (false) putBack(kept.before);" },
  { mark: "headed-stays", leg: "ht", rel: "src/import.mjs",
    line: "        void headed;" },
  { mark: "same-text", leg: "cp", rel: "src/reading.mjs",
    line: "      void copy;" },
];

async function main() {
  if (want("f8")) {
    const bag = leg8();
    await leg8Cover(bag.kept, bag.bad, bag.badAt);
  }
  if (want("f5")) leg5();
  if (want("f7")) leg7();
  if (want("f9")) leg9();
  if (want("f11")) await leg11();
  if (want("f6")) leg6();
  if (want("f10")) await leg10();
  if (want("lands")) await legsLand();
  if (want("cp")) await legCopies();
  if (want("ht")) await legHeadedTitles();
  if (want("rp")) await legReplaced();
  if (want("hl")) await legLinks();
  if (want("gp")) await legGaps();
  if (want("sc")) await legShortcut();
  if (want("lf")) await legForms();
  if (want("qa")) await legQuestions();
  if (want("tg")) await legTagColumns();
  if (want("cl")) await legClash();
  if (want("lr")) await legRowLanguage();
  if (want("rr")) await legRowReading();
  if (!ONLY) {
    copyPlants({
      root: ROOT, self: SELF, label: "import-faithful", onlyVar: "IMPORT_FAITHFUL_ONLY",
      plants: PLANTS, check, skip,
    });
  }
  process.stdout.write("import-faithful " + asserted + " assertion(s), " + failed
    + " failure(s), " + skipped + " skipped\n");
  process.exit(failed ? 1 : 0);
}

main().catch((err) => {
  process.stderr.write("FAIL f8 " + (err && err.stack ? err.stack : err) + "\n");
  process.exit(1);
});
