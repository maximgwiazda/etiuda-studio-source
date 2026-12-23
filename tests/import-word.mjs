/* A WORD DOCUMENT READ BY THE IMPORT: node tests/import-word.mjs. Invented words throughout; one file saved by Word, the rest made here.
 *   wd1  headings by outline level, through a translated style and a based-on one; a built-in name where there is no level
 *   wd2  one level is the title; with no heading the paragraphs go the way of pasted text
 *   wd3  tracked changes: deleted text never comes in, inserted and moved text comes once; hidden text and comments do not
 *   wd4  a table in two languages, its columns recognised, under a category; two languages one after the other stay one reply
 *   wd5  lists, breaks, tabs, links, no-break spaces, symbols, content controls and fields
 *   wd6  what is not read is named, with its count
 *   wd7  a hostile file is refused
 *   wd8  an old .doc, a password, a damaged file and a file that is no Word file are refused, naming .docx
 *   wd9  a title of the document itself is no reply and is named
 *   wd10 a heading repeated over a table's columns is named, in a document and in a workbook
 *   wd11 a field that never ends hides nothing, and fields nested past reason are refused
 *   wd12 with two levels the one that heads the text is the title
 *   wd13 a heading over a table of replies names its category at any level
 *   wd14 a document saved by Word itself comes in whole, each reply in its language
 *   wd15 a column headed by a language's name is that language's text
 *   wd16 a reply under a heading or pasted comes in as the language it plainly reads as
 *   wd17 columns read as one are named
 *   wd18 a line alone above a table of replies is no reply: it is named as not read, and no column takes it for its example
 *   wd19 text not read as a language told apart takes a German catalog's first language and is asked, and is not Polish
 *   wd20 a sure reading stands in a German catalog too: plain English and Polish are filed as they read
 *   wd21 a table with no language in its headings and nothing surely read is asked about */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { readImport } from "../src/reading.mjs";
import { zip, book } from "../tools/fixtures/workbook.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "import-word");
const EXPECTED = 65;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}

/* ---- the parts of a document ---------------------------------------------------------------- */

const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
  + 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
  + 'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" '
  + 'xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" '
  + 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" '
  + 'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:v="urn:schemas-microsoft-com:vml"';
const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const t = (s) => '<w:t xml:space="preserve">' + esc(s) + "</w:t>";
const r = (s, rPr) => "<w:r>" + (rPr ? "<w:rPr>" + rPr + "</w:rPr>" : "") + t(s) + "</w:r>";
const p = (content, pPr) => "<w:p>" + (pPr ? "<w:pPr>" + pPr + "</w:pPr>" : "") + content + "</w:p>";
const para = (s, style) => p(r(s), style ? '<w:pStyle w:val="' + style + '"/>' : "");
const blank = "<w:p/>";
const cell = (s) => "<w:tc>" + String(s).split("\n").map((x) => para(x)).join("") + "</w:tc>";
const table = (rows) => "<w:tbl><w:tblPr/>" + rows.map((row) => "<w:tr>" + row.map(cell).join("") + "</w:tr>").join("") + "</w:tbl>";
const rels = (list) => head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
  + list.map(([id, type, target, mode]) => '<Relationship Id="' + id + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/'
    + type + '" Target="' + target + '"' + (mode ? ' TargetMode="' + mode + '"' : "") + "/>").join("") + "</Relationships>";

/* Styles under translated ids. The second level is taken from the style it is based on. A style with no level is a heading only
   by a built-in's name, which every language of Word writes in English; a name in Polish says nothing. */
const STYLES = head + "<w:styles " + NS + ">"
  + '<w:style w:type="paragraph" w:default="1" w:styleId="Normalny"><w:name w:val="Normalny"/></w:style>'
  + '<w:style w:type="paragraph" w:styleId="Nagwek1"><w:name w:val="Nagłówek 1"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr></w:style>'
  + '<w:style w:type="paragraph" w:styleId="Poziom2"><w:name w:val="Poziom drugi"/><w:pPr><w:outlineLvl w:val="1"/></w:pPr></w:style>'
  + '<w:style w:type="paragraph" w:styleId="Nagwek2"><w:name w:val="Nagłówek 2"/><w:basedOn w:val="Poziom2"/></w:style>'
  + '<w:style w:type="paragraph" w:styleId="Nagwek4"><w:name w:val="Nagłówek 4"/><w:pPr><w:outlineLvl w:val="2"/></w:pPr></w:style>'
  + '<w:style w:type="paragraph" w:styleId="Nagwek3"><w:name w:val="heading 1"/></w:style>'
  + '<w:style w:type="paragraph" w:styleId="Tytulik"><w:name w:val="Nagłówek 1"/></w:style>'
  + '<w:style w:type="paragraph" w:styleId="Tytul"><w:name w:val="Title"/></w:style>'
  + '<w:style w:type="paragraph" w:styleId="Podtytul"><w:name w:val="Subtitle"/></w:style>'
  + '<w:style w:type="paragraph" w:styleId="Okladka"><w:name w:val="Okładka"/><w:basedOn w:val="Tytul"/></w:style>'
  + '<w:style w:type="character" w:styleId="Ukryty"><w:name w:val="Ukryty"/><w:rPr><w:vanish/></w:rPr></w:style>'
  + "</w:styles>";
const NUMBERING = head + "<w:numbering " + NS + ">"
  + '<w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/></w:lvl></w:abstractNum>'
  + '<w:abstractNum w:abstractNumId="1"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/></w:lvl></w:abstractNum>'
  + '<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num></w:numbering>';

function docx(body, extra) {
  const e = extra || {};
  const main = [["rId1", "styles", "styles.xml"], ["rId2", "numbering", "numbering.xml"]].concat(e.rels || []);
  return zip([
    { name: "[Content_Types].xml", data: head + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>' },
    { name: "_rels/.rels", data: rels([["rId1", "officeDocument", "word/document.xml"]]) },
    { name: "word/document.xml", data: head + "<w:document " + NS + "><w:body>" + body + "<w:sectPr/></w:body></w:document>" },
    { name: "word/_rels/document.xml.rels", data: rels(main) },
    { name: "word/styles.xml", data: STYLES },
    { name: "word/numbering.xml", data: NUMBERING },
  ].concat(e.parts || []), e.zip);
}

let n = 0;
async function read(bytes, name) {
  const file = path.join(SCRATCH, name || "doc" + (n++) + ".docx");
  fs.writeFileSync(file, bytes);
  return readImport({ file, choices: {}, catalog: {}, id: "word-test" });
}
const titles = (R) => R.replies.map((x) => Object.values(x.title)[0]);
const bodies = (R) => R.replies.map((x) => Object.values(x.body)[0]);
const shelves = (R) => R.replies.map((x) => x.shelfNew);
const whats = (R) => R.notes.map((f) => f.what);
const notes = (R) => R.notes.filter((f) => f.loss && f.loss !== "column").map((f) => f.what);
const refusal = async (bytes, name) => {
  const R = await read(bytes, name);
  return R.refused ? R.refused.error : null;
};

async function main() {
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });

  /* ---- wd1: two levels, translated and based-on styles ---- */
  const two = await read(docx(
    para("Luggage", "Nagwek1")
    + para("Missing suitcase", "Nagwek2") + para("We are looking for it.") + blank + para("We will write tomorrow.")
    + para("Bicycles", "Nagwek2") + para("A bicycle travels in a box.")
    + para("Meals", "Nagwek1")
    + para("Special meals", "Nagwek2") + para("Order a week ahead.")));
  check(JSON.stringify(titles(two)) === JSON.stringify(["Missing suitcase", "Bicycles", "Special meals"]),
    "wd1 the lower level is the title, one taken through the style it is based on: " + titles(two).join(" | "));
  check(JSON.stringify(shelves(two)) === JSON.stringify(["Luggage", "Luggage", "Meals"]),
    "wd1 the upper level is the category: " + shelves(two).join(" | "));
  check(bodies(two)[0] === "We are looking for it.\n\nWe will write tomorrow." && !two.out.length,
    "wd1 the paragraphs under a title are its text, an empty one a blank line: " + JSON.stringify(bodies(two)[0]));
  const named = await read(docx(para("Parking", "Nagwek3") + para("Parking is free.") + blank + para("No charge at night.")
    + para("Seats", "Nagwek3") + para("Chosen at booking.")));
  check(JSON.stringify(titles(named)) === '["Parking","Seats"]' && bodies(named)[0] === "Parking is free.\n\nNo charge at night.",
    "wd1 a built-in heading name stands in where the style has no level: " + JSON.stringify([titles(named), bodies(named)]));
  const polish = await read(docx(para("Parking", "Tytulik") + para("Parking is free.") + blank + para("At night") + para("No charge.")));
  check(JSON.stringify(titles(polish)) === '["Parking","At night"]' && !polish.titled,
    "wd1 a style of a translated name and no level is no heading: " + JSON.stringify([titles(polish), bodies(polish)]));

  /* ---- wd2: one level, and none ---- */
  const one = await read(docx(para("Seats", "Nagwek1") + para("Seats are chosen at booking.") + para("Pets", "Nagwek1")
    + para("A small dog travels in the cabin.")));
  check(JSON.stringify(titles(one)) === '["Seats","Pets"]' && one.replies.every((x) => x.noCategory),
    "wd2 with one level in use it is the title and no reply has a category");
  const none = await read(docx(para("Parking") + para("Parking is free for two hours.") + blank + para("Seats") + para("Chosen at booking.")));
  check(JSON.stringify(titles(none)) === '["Parking","Seats"]' && JSON.stringify(bodies(none)) === '["Parking is free for two hours.","Chosen at booking."]'
    && none.textual, "wd2 with no heading an empty paragraph starts a new reply, as in a paste: " + titles(none).join(" | "));

  /* ---- wd3: tracked changes, hidden text, comments ---- */
  const del = (inner) => '<w:del w:id="1" w:author="x">' + inner + "</w:del>";
  const delRun = (s) => '<w:r><w:delText xml:space="preserve">' + esc(s) + "</w:delText></w:r>";
  const ins = (inner) => '<w:ins w:id="2" w:author="x">' + inner + "</w:ins>";
  const from = (inner) => '<w:moveFrom w:id="3" w:author="x">' + inner + "</w:moveFrom>";
  const to = (inner) => '<w:moveTo w:id="3" w:author="x">' + inner + "</w:moveTo>";
  const tracked = await read(docx(
    para("Refunds", "Nagwek1")
    + p(r("A refund takes ") + del(delRun("thirty ")) + ins(r("ten ")) + r("days."))
    + p(from(r("Moved sentence.")), '<w:rPr><w:moveFrom w:id="3" w:author="x"/></w:rPr>')
    + p(del(delRun("Whole paragraph removed.")), '<w:rPr><w:del w:id="4" w:author="x"/></w:rPr>')
    + p(r("Joined "), '<w:rPr><w:del w:id="5" w:author="x"/></w:rPr>') + p(r("to the next."))
    + p(to(r("Moved sentence.")))
    + p(r("Shown") + r(" secret", "<w:vanish/>") + r(" also secret", '<w:rStyle w:val="Ukryty"/>') + r(".") + '<w:r><w:commentReference w:id="0"/></w:r>'),
    { parts: [{ name: "word/comments.xml", data: head + "<w:comments " + NS + '><w:comment w:id="0">' + para("A comment about refunds.") + "</w:comment></w:comments>" }],
      rels: [["rId3", "comments", "comments.xml"]] }));
  const body3 = bodies(tracked)[0] || "";
  check(body3 === "A refund takes ten days.\nJoined to the next.\nMoved sentence.\nShown.",
    "wd3 deleted text stays out, inserted comes in, moved text comes once where it went: " + JSON.stringify(body3));
  check(!/thirty|removed|secret|comment/.test(body3 + titles(tracked).join()) && tracked.replies.length === 1,
    "wd3 nothing deleted, hidden or commented reaches the replies");
  check(notes(tracked).includes("Comments not read: 1.") && notes(tracked).includes("Hidden passages not read: 1."),
    "wd3 comments and hidden text are named: " + JSON.stringify(notes(tracked)));

  /* ---- wd4: two languages ---- */
  const langs = await read(docx(
    para("Luggage", "Nagwek1")
    + table([["Title", "Text (EN)", "Text (PL)"], ["Missing suitcase", "We are looking for it.", "Szukamy walizki."],
      ["Bicycles", "In a box.", "W pudle."]])
    + para("Meals", "Nagwek1") + table([["Title", "Text (EN)", "Text (PL)"], ["Special meals", "Order ahead.", "Zamów wcześniej."]])));
  check(langs.replies.length === 3 && langs.replies.every((x) => x.body.en && x.body.pl) && langs.replies[1].body.pl === "W pudle.",
    "wd4 the table's columns are recognised in both languages: " + JSON.stringify(langs.replies.map((x) => x.body)));
  check(JSON.stringify(shelves(langs)) === '["Luggage","Luggage","Meals"]' && JSON.stringify(titles(langs)) === '["Missing suitcase","Bicycles","Special meals"]'
    && !langs.textual && langs.columns.length >= 3, "wd4 a heading above a table is its category: " + shelves(langs).join(" | "));
  const after = await read(docx(para("Luggage", "Nagwek1") + para("Missing suitcase", "Nagwek2") + para("We are looking for your suitcase.") + blank
    + para("Szukamy Państwa walizki i napiszemy jutro.")));
  check(after.replies.length === 1 && bodies(after)[0] === "We are looking for your suitcase.\n\nSzukamy Państwa walizki i napiszemy jutro.",
    "wd4 two languages one after the other stay one reply, as pasted: " + JSON.stringify(bodies(after)));
  const boxed = await read(docx(para("Parking", "Nagwek1") + table([["Parking is free for two hours, and a ticket is not needed for that long."]])
    + table([["Weight", "Fee"], ["5 kg", "10"]])));
  check(boxed.replies.length === 1 && bodies(boxed)[0] === "Parking is free for two hours, and a ticket is not needed for that long.\nWeight\tFee\n5 kg\t10",
    "wd4 a table of no replies is the text it holds, a cell apart by a tab: " + JSON.stringify(bodies(boxed)));

  /* ---- wd5: what survives ---- */
  const li = (s, num) => p(r(s), '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="' + num + '"/></w:numPr>');
  const link = '<w:hyperlink r:id="rId9">' + r("our page") + "</w:hyperlink>";
  const complex = '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> HYPERLINK "https://example.org/form" </w:instrText></w:r>'
    + '<w:r><w:fldChar w:fldCharType="separate"/></w:r>' + r("the form") + '<w:r><w:fldChar w:fldCharType="end"/></w:r>';
  const all = await read(docx(
    para("Kinds", "Nagwek1")
    + li("Passport", 1) + li("Ticket", 1) + li("Open the page", 2) + li("Press Send", 2)
    + p(r("Line one") + "<w:r><w:br/></w:r>" + r("line two") + "<w:r><w:tab/></w:r>" + r("tabbed\u00a0apart")
      + '<w:r><w:sym w:font="Wingdings" w:char="F0E0"/></w:r>' + "<w:r><w:noBreakHyphen/></w:r>")
    + p(r("See ") + link + r(" and ") + complex + r("."))
    + "<w:sdt><w:sdtPr/><w:sdtContent>" + para("Inside a control.") + "</w:sdtContent></w:sdt>"
    + p(r("Date: ") + '<w:fldSimple w:instr=" DATE ">' + r("1 May") + "</w:fldSimple>")
    + p("<w:r><w:rPr><w:b/><w:color w:val=\"FF0000\"/></w:rPr>" + t("bold words") + "</w:r>"),
    { rels: [["rId9", "hyperlink", "https://example.org/help", "External"]] }));
  const b5 = bodies(all)[0] || "";
  check(b5.startsWith("\u2022 Passport\n\u2022 Ticket\n1. Open the page\n2. Press Send\n"), "wd5 bullets and numbers are their plain text: " + JSON.stringify(b5.slice(0, 60)));
  check(b5.includes("Line one\nline two\ttabbed\u00a0apart\u2192\u2011\n"), "wd5 breaks, tabs, no-break spaces and symbols survive: " + JSON.stringify(b5));
  check(b5.includes("See our page (https://example.org/help) and the form (https://example.org/form).") && !/HYPERLINK/.test(b5),
    "wd5 a link keeps its words and its address, a field its result and not its code");
  check(b5.includes("Inside a control.\nDate: 1 May\nbold words"), "wd5 a content control's text comes in, and bold and colour go");

  /* ---- wd6: what is not read ---- */
  const drawing = (inner) => "<w:r><w:drawing>" + inner + "</w:drawing></w:r>";
  const textbox = "<w:r><mc:AlternateContent><mc:Choice Requires=\"wps\"><w:drawing><wps:wsp><wps:txbx><w:txbxContent>" + para("Boxed words")
    + "</w:txbxContent></wps:txbx></wps:wsp></w:drawing></mc:Choice><mc:Fallback><w:pict><v:textbox><w:txbxContent>" + para("Boxed words")
    + "</w:txbxContent></v:textbox></w:pict></mc:Fallback></mc:AlternateContent></w:r>";
  const hdr = (s) => head + "<w:hdr " + NS + ">" + para(s) + "</w:hdr>";
  const lost = await read(docx(
    para("Delays", "Nagwek1")
    + p(r("A delay over three hours is refunded.") + '<w:r><w:footnoteReference w:id="2"/></w:r><w:r><w:endnoteReference w:id="2"/></w:r>')
    + p(textbox) + p(drawing("<a:graphic><a:graphicData><pic:pic><pic:blipFill><a:blip r:embed=\"rId8\"/></pic:blipFill></pic:pic></a:graphicData></a:graphic>"))
    + p(drawing("<a:graphic><a:graphicData><pic:pic><pic:blipFill><a:blip r:embed=\"rId8\"/></pic:blipFill></pic:pic></a:graphicData></a:graphic>"))
    + p("<w:r><w:object><v:shape><v:imagedata r:id=\"rId7\"/></v:shape></w:object></w:r>"),
    { parts: [{ name: "word/header1.xml", data: hdr("Internal use") }, { name: "word/header2.xml", data: hdr("") },
      { name: "word/footer1.xml", data: hdr("Page footer") }],
    rels: [["rId10", "header", "header1.xml"], ["rId11", "header", "header2.xml"], ["rId12", "footer", "footer1.xml"]] }));
  check(JSON.stringify(notes(lost)) === JSON.stringify(["Text boxes not read: 1.", "Footnotes not read: 1.", "Endnotes not read: 1.",
    "Headers not read: 1.", "Footers not read: 1.", "Pictures not read: 2.", "Embedded objects not read: 1."]),
    "wd6 each thing left out is named once with its count: " + JSON.stringify(notes(lost)));
  check(lost.replies.length === 1 && bodies(lost)[0] === "A delay over three hours is refunded.", "wd6 and none of it is in the reply");

  /* ---- wd7: hostile files ---- */
  const bomb = docx(para("x"), { parts: [{ name: "word/media/big.bin", data: "" }] });
  const huge = docx("<w:p><w:r><w:t>" + " ".repeat(65 * 1024 * 1024) + "</w:t></w:r></w:p>");
  check(/larger than 64 MB once unpacked/.test(await refusal(huge)), "wd7 a document that unpacks past the ceiling is refused");
  const lying = Buffer.from(huge);
  /* The directory says 100 bytes; the inflating is held to the ceiling. */
  for (let i = 0; i < lying.length - 46; i++)
    if (lying.readUInt32LE(i) === 0x02014b50 && lying.toString("utf8", i + 46, i + 46 + lying.readUInt16LE(i + 28)) === "word/document.xml")
      lying.writeUInt32LE(100, i + 24);
  check(/larger than 64 MB once unpacked/.test(await refusal(lying)), "wd7 and one whose directory lies about it");
  const many = Array.from({ length: 10001 }, (x, i) => ({ name: "word/extra/" + i, data: "" }));
  check(/too many parts/.test(await refusal(docx(para("x"), { parts: many }))), "wd7 a file of more parts than the ceiling is refused");
  check(/damaged/.test(await refusal(docx("<w:p><w:r><w:t>open"))) && /damaged/.test(await refusal(docx('<w:p a="' + "x".repeat(100)))),
    "wd7 an element or a tag with no end is refused at once");
  check(/too large or too complex/.test(await refusal(docx("<w:customXml>".repeat(500) + "</w:customXml>".repeat(500)))),
    "wd7 a document nested past the ceiling is refused");
  const dtd = zip([{ name: "word/document.xml", data: head + '<!DOCTYPE d [<!ENTITY a "b">]><w:document ' + NS + "><w:body/></w:document>" }]);
  check(/damaged/.test(await refusal(dtd)), "wd7 a document that declares entities of its own is refused");
  check(bomb.length > 0 && (await read(docx(para("Away") + para("See ") + p('<w:hyperlink r:id="rId9">' + r("here") + "</w:hyperlink>"),
    { rels: [["rId9", "hyperlink", "file://server/share/secret.txt", "External"]] }))).replies.every((x) => !/server|secret/.test(Object.values(x.body)[0])),
    "wd7 an address of a file elsewhere is neither fetched nor written into a reply");

  /* ---- wd8: refusals ---- */
  const ole = Buffer.concat([Buffer.from([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]), Buffer.alloc(600)]);
  const oldSaid = await refusal(ole, "old.doc");
  check(/old \.doc document or is protected with a password/.test(oldSaid) && /\.docx/.test(oldSaid), "wd8 an old .doc is refused and .docx named: " + oldSaid);
  check(/protected with a password/.test(await refusal(ole, "locked.docx")) && /old \.xls workbook/.test(await refusal(ole, "old.xls")),
    "wd8 a password-protected document is refused so, and a workbook still in its own words");
  const whole = docx(para("x"));
  check(/damaged/.test(await refusal(whole.subarray(0, whole.length - 40), "cut.docx")), "wd8 a cut file is refused as damaged");
  const texty = await refusal(Buffer.from("Parking\nParking is free.\n"), "not-word.docx");
  const zipped = await refusal(zip([{ name: "content.xml", data: "<x/>" }]), "other.docx");
  const rtf = await refusal(Buffer.from("{\\rtf1 Parking}"), "note.rtf");
  check([texty, zipped, rtf].every((s) => /not a Word document/.test(s || "") && /\.docx/.test(s || "")),
    "wd8 a file that is no Word file is refused and .docx named: " + [texty, zipped, rtf].join(" / "));
  check(/there is no text in the document itself/.test(await refusal(docx(blank + p(textbox)))), "wd8 a document with no text of its own says so");

  /* ---- wd9: the document's own title ---- */
  const covered = await read(docx(para("Replies of the desk", "Okladka") + para("Spring edition", "Podtytul")
    + para("Luggage", "Nagwek1") + para("Missing suitcase", "Nagwek2") + para("We are looking for it.")
    + para("Kind regards", "Tytul")));
  check(covered.replies.length === 1 && !covered.out.length && bodies(covered)[0] === "We are looking for it.\nKind regards"
    && notes(covered).includes("Document titles not read: 2."),
    "wd9 a title and a subtitle before the first heading are no replies and are named, one after it is text: "
    + JSON.stringify([titles(covered), bodies(covered), covered.out.length, notes(covered)]));
  const plain = await read(docx(para("Replies of the desk", "Tytul") + para("Parking") + para("Parking is free.") + blank
    + para("Seats", "Tytul") + para("Chosen at booking.")));
  check(JSON.stringify(titles(plain)) === '["Parking","Seats"]' && !plain.out.length && notes(plain).includes("Document titles not read: 1."),
    "wd9 with no heading only a title that opens the document is its own: " + JSON.stringify([titles(plain), notes(plain)]));

  /* ---- wd10: a heading repeated over two columns ---- */
  const said = /^More than one column is headed “Text”, and only the last of them was read\./;
  const twice = await read(docx(table([["Title", "Text", "Text"], ["Parking", "Old words.", "Parking is free."]])));
  check(notes(twice).some((x) => said.test(x)) && bodies(twice)[0] === "Parking is free.",
    "wd10 a table's repeated heading is named where the notes stand: " + JSON.stringify([bodies(twice), notes(twice)]));
  const row = (r, ids) => ({ r, cells: ids.map((si, j) => ({ ref: "ABC"[j] + r, si })) });
  const sheet = await read(book([{ name: "Sheet1", rows: [row(1, [0, 1, 1]), row(2, [2, 3, 4])] }],
    ["Title", "Text", "Parking", "Old words.", "Parking is free."]), "twice.xlsx");
  check(notes(sheet).some((x) => said.test(x)), "wd10 and a workbook's the same: " + JSON.stringify([bodies(sheet), notes(sheet)]));

  /* ---- wd11: a field with no end ---- */
  const fld = (type) => '<w:r><w:fldChar w:fldCharType="' + type + '"/></w:r>';
  const toc = fld("begin") + '<w:r><w:instrText xml:space="preserve"> TOC </w:instrText></w:r>' + fld("separate");
  const endless = await read(docx(para("Parking", "Nagwek1") + p(fld("begin") + r("Parking is free."))
    + para("Meals", "Nagwek1") + p(toc + r("Order a week ahead."))));
  check(JSON.stringify(titles(endless)) === '["Parking","Meals"]' && JSON.stringify(bodies(endless)) === '["Parking is free.","Order a week ahead."]'
    && !endless.out.length && !notes(endless).length, "wd11 a field that never ends hides nothing: "
    + JSON.stringify([titles(endless), bodies(endless), notes(endless)]));
  const deep = await refusal(docx(p(fld("begin").repeat(200) + r("Parking is free."))));
  check(/too large or too complex/.test(deep || ""), "wd11 fields open past reason are refused: " + deep);

  /* ---- wd12: two levels, the upper heading the text ---- */
  const upper = await read(docx(para("Luggage", "Nagwek1") + para("We are looking for it.") + para("Bicycles", "Nagwek1") + para("In a box.")
    + para("At the counter", "Nagwek2") + para("Ask the desk.") + para("Meals", "Nagwek1") + para("Order ahead.")));
  check(JSON.stringify(titles(upper)) === '["Luggage","Bicycles","Meals"]' && bodies(upper)[1] === "In a box.\nAt the counter\nAsk the desk."
    && !upper.out.length && upper.replies.every((x) => x.noCategory),
    "wd12 the level that heads the text is the title: " + JSON.stringify([titles(upper), bodies(upper), upper.out.length]));

  /* ---- wd13: a deeper heading over a table ---- */
  const over = await read(docx(para("Handbook", "Nagwek1") + para("Read this first.") + para("Pets", "Nagwek2") + blank
    + table([["Title", "Text"], ["Small dog", "It travels in the cabin."]]) + para("Returns", "Nagwek1") + para("Within a week.")
    + para("By post", "Nagwek4") + para("Keep the receipt.") + para("Refunds", "Nagwek1") + para("Within a month.")));
  check(JSON.stringify(titles(over)) === '["Handbook","Small dog","Returns","Refunds"]' && bodies(over)[0] === "Read this first."
    && shelves(over)[1] === "Pets" && over.replies[0].noCategory,
    "wd13 a heading over a table of replies is its category at any level: " + JSON.stringify([titles(over), bodies(over), shelves(over)]));

  /* ---- wd14: a document saved by Word ---- */
  const byWord = path.join(HERE, "fixtures", "replies-from-word.docx");
  const word = await readImport({ file: byWord, choices: {}, catalog: {}, id: "word-test" });
  const expected = [
    ["Delivery", "Shade broken on the way", { en: "Good morning,\nWe are sorry the shade arrived broken. A new one leaves our warehouse "
      + "tomorrow morning, at no cost.\nPlease send us one photograph of the crack.\nKind regards," }],
    ["Delivery", "Parcel not here yet", { en: "The courier has recorded no movement for two days. Here is what we do now:\n"
      + "\u2022 we ask the courier where the parcel is\n\u2022 we write to you within one working day" }],
    ["Delivery", "Changing a bulb", { en: "1. Switch the lamp off and let it cool.\n2. Turn the old bulb to the left.\n"
      + "3. Put in an E27 bulb of up to 8 W." }],
    ["Zwroty", "Zwrot pieniędzy", { pl: "Dzień dobry,\nzwrot wysłaliśmy dzisiaj. Przelew trwa do dwóch dni roboczych, "
      + "a zwrot na kartę do pięciu." }],
    ["Short answers", "Opening hours", { en: "We answer from 8 to 16, Tuesday to Friday.", pl: "Odpowiadamy od 8 do 16, od poniedziałku do piątku." }],
    ["Short answers", "Lamp hums", { en: "A quiet hum usually comes from the dimmer.", pl: "Cichy szum pochodzi zwykle ze ściemniacza." }],
    ["Short answers", "Invoice", { en: "The invoice is in the parcel.\nA copy waits in your account.", pl: "Faktura jest w paczce." }],
    ["What is not read", "A reply with a footnote", { en: "Our lamps have a warranty of two years." }],
    ["What is not read", "A reply with tracked changes", { en: "The lamp leaves on Monday from our warehouse." }],
  ];
  const came = word.replies.map((x) => [x.shelfNew, Object.values(x.title)[0], x.body]);
  const flat = (list) => JSON.stringify(list.map(([c, n, b]) => [c, n, b.en || "", b.pl || ""]));
  check(flat(came) === flat(expected) && !word.out.length, "wd14 every reply with its category, title, text and language: " + flat(came));
  check(word.replies.every((x) => Object.keys(x.title).join() === Object.keys(x.body)[0] || x.body.en),
    "wd14 a title is in its reply's language: " + JSON.stringify(word.replies.map((x) => Object.keys(x.title))));
  check(JSON.stringify(notes(word)) === '["Text boxes not read: 1.","Footnotes not read: 1."]',
    "wd14 the text box and the footnote are named: " + JSON.stringify(notes(word)));
  check(!word.doubled.length && whats(word).includes('Read as one column, because no row fills more than one of them: Text under headings and “English”.'),
    "wd14 columns that no row fills twice raise no question and are named: " + JSON.stringify([word.doubled, whats(word)]));
  const columns = word.columns.map((c) => c.label || c.header);
  check(JSON.stringify(columns) === '["Title","Text under headings","Upper headings","English","Polish"]',
    "wd14 a column made of the document's headings is named for what it holds: " + JSON.stringify(columns));

  /* ---- wd15: a language's name for a heading ---- */
  const csv = (name, lines) => read(Buffer.from(lines.join("\n") + "\n"), name);
  const free = "Parkowanie jest bezpłatne.";
  const byPolish = await csv("names.csv", ["Title,Polski,angielski", "Parking," + free + ",Parking is free."]);
  check(byPolish.replies.length === 1 && byPolish.replies[0].body.en === "Parking is free." && byPolish.replies[0].body.pl === free,
    "wd15 a CSV's languages by their Polish names: " + JSON.stringify(byPolish.replies.map((x) => x.body)));
  const sheetRow = (r, ids) => ({ r, cells: ids.map((si, j) => ({ ref: "ABC"[j] + r, si })) });
  const byEnglish = await read(book([{ name: "Sheet1", rows: [sheetRow(1, [0, 1, 2]), sheetRow(2, [3, 4, 5])] }],
    ["Title", "English", "Polish", "Parking", "Parking is free.", free]), "names.xlsx");
  check(byEnglish.replies.length === 1 && byEnglish.replies[0].body.en === "Parking is free." && byEnglish.replies[0].body.pl === free,
    "wd15 and a workbook's by their English names: " + JSON.stringify(byEnglish.replies.map((x) => x.body)));
  const beside = await csv("beside.csv", ["Title,Text,English,German", "Parking,Parking is free.,yes,nein"]);
  check(JSON.stringify(beside.replies.map((x) => x.body)) === '[{"en":"Parking is free."}]'
    && beside.columns.filter((c) => !c.field).map((c) => c.header).join() === "English,German",
    "wd15 beside a text column a name stays unclaimed as a bare code does, and a language Studio has none of is no heading: "
    + JSON.stringify(beside.columns.map((c) => [c.header, c.field])));

  const flags = await csv("flags.csv", ["Title,English,Wording", "Parking,yes,Parking is free for two hours and no ticket is needed for that long at all.",
    "Seats,no,Seats are chosen at booking and can be changed up to a day before the departure date.",
    "Pets,yes,A small dog travels in the cabin in a closed carrier that fits under the seat in front."]);
  check(flags.replies.length === 3 && /^Parking is free/.test(bodies(flags)[0]),
    "wd15 a column of yes and no under a language's name is not the text beside a long one: " + JSON.stringify(bodies(flags)));

  /* ---- wd16: each reply in its own language ---- */
  const enpl = { langs: ["en", "pl"], cards: [], tags: [] };
  const mixed = [["Shade", "We will send a new one and you can keep the old one."],
    ["Refund", "We have sent your refund and it will be with you in two days.\nPozdrawiamy."],
    ["Zwrot", "Zwrot wysłaliśmy dzisiaj. Przelew trwa do dwóch dni roboczych, a zwrot na kartę do pięciu."],
    ["Hours", "Monday to Friday."]];
  const langsOf = (R) => R.replies.map((x) => Object.keys(x.body).join("+") + "/" + Object.keys(x.title).join("+"));
  const each = '["en/en","en/en","pl/pl","en/en"]';
  const paste = async (list, choices, catalog) => {
    const file = path.join(SCRATCH, "paste" + (n++) + ".txt");
    fs.writeFileSync(file, list.map(([a, b]) => a + "\n" + b).join("\n\n") + "\n");
    return readImport({ file, choices: choices || {}, catalog: catalog || enpl, id: "word-test", paste: true });
  };
  const byHeading = path.join(SCRATCH, "mixed.docx");
  fs.writeFileSync(byHeading, docx(mixed.map(([a, b]) => para(a, "Nagwek1") + b.split("\n").map((x) => para(x)).join("")).join("")));
  const under = await readImport({ file: byHeading, choices: {}, catalog: enpl, id: "word-test" });
  check(JSON.stringify(langsOf(under)) === each && !under.unsure,
    "wd16 under headings, a plainly Polish reply is Polish, an unsure one the main language, none split: "
    + JSON.stringify([langsOf(under), under.unsure]));
  const pasted = await paste(mixed);
  check(JSON.stringify(langsOf(pasted)) === each && !pasted.unsure, "wd16 and pasted: " + JSON.stringify([langsOf(pasted), pasted.unsure]));
  const fresh = await paste(mixed, {}, {});
  check(fresh.primary === "en", "wd16 a new catalog's first language is the one most replies are in: " + fresh.primary);
  const chosen = await paste([mixed[0], mixed[1]], { lang: "pl" });
  check(JSON.stringify(langsOf(chosen)) === '["pl/pl","pl/pl"]', "wd16 a language chosen for replies of one language holds: "
    + JSON.stringify(langsOf(chosen)));
  const held = { id: "c-old", title: { en: "Old" }, body: { en: "Old text." } };
  const lone = await paste(mixed, {}, { langs: ["en"], cards: [held], tags: [] });
  check(lone.replies.length === 3 && lone.out.map((x) => x.why + " " + x.title).join() === "language Zwrot" && lone.foreign.map((f) => f.lang).join() === "pl",
    "wd16 a catalog without the language is offered it, as for a column: " + JSON.stringify([lone.out, lone.foreign]));

  const signed = await paste([mixed[0], mixed[1], ["Address", "Your parcel is with Mr Wójcik in Łódź."], ["Sign", "Thank you, Małgorzata Łęcka"]]);
  check(JSON.stringify(langsOf(signed)) === '["en/en","en/en","en/en","en/en"]',
    "wd16 Polish names do not make an English reply Polish: " + JSON.stringify(langsOf(signed)));

  const short = await paste([mixed[0], mixed[1], ["Thanks", "Dziękujemy za kontakt."]]);
  check(JSON.stringify(langsOf(short)) === '["en/en","en/en","pl/pl"]', "wd16 a short Polish reply with no English word is Polish: "
    + JSON.stringify(langsOf(short)));
  const lines = async (blocks, catalog) => {
    const file = path.join(SCRATCH, "lines" + (n++) + ".txt");
    fs.writeFileSync(file, blocks.join("\n\n") + "\n");
    return readImport({ file, choices: {}, catalog, id: "word-test", paste: true });
  };
  const block = ([a, b]) => a + "\n" + b;
  const dropped = await lines([block(mixed[0]), block(mixed[2]), "Pozdrawiamy serdecznie"], { langs: ["en"], cards: [held], tags: [] });
  const again = await lines([block(mixed[0]), block(mixed[1]), block(mixed[0]), "With kind regards"], enpl);
  check(JSON.stringify(bodies(dropped)) === JSON.stringify([mixed[0][1]]) && dropped.out.length === 1
    && JSON.stringify(bodies(again)) === JSON.stringify([mixed[0][1], mixed[1][1]]) && again.out.length === 1,
    "wd16 a line alone under a reply that is left out goes with it: " + JSON.stringify([bodies(dropped), bodies(again)]));

  /* ---- wd19: a language not known ---- */
  const german = [["Lampen", "Wir prüfen die Lampen, und wenn sie heil sind, schicken wir sie zurück. Kommen sie beschädigt an, ersetzen wir sie."],
    ["Dank", "Vielen Dank."]];
  const deutsch = await paste(german, {}, { langs: ["de", "en"], cards: [], tags: [] });
  const anew = await paste(german, {}, {});
  check(JSON.stringify(langsOf(deutsch)) === '["de/de","de/de"]' && deutsch.unsure === "lang" && deutsch.primary === "de" && anew.primary === "en",
    "wd19 German pasted into a German catalog is German and asked, and a new catalog of it is not Polish: "
    + JSON.stringify([langsOf(deutsch), deutsch.unsure, deutsch.primary, anew.primary]));

  /* ---- wd20: a sure reading in a German catalog ---- */
  const deen = { langs: ["de", "en"], cards: [], tags: [] };
  const plainEn = await paste([["Refund", "Thank you for your message. We will refund the order to your card."],
    ["Delay", "Please accept our apology for the delay of your parcel."]], {}, deen);
  const plainPl = await paste([["Zwrot", "Dziękujemy za wiadomość. Zwrócimy pieniądze na kartę."], ["Opóźnienie", "Przepraszamy za opóźnienie przesyłki."]], {}, deen);
  const both = await paste([german[0], ["Refund", "Thank you for your message. We will refund the order to your card."]], {}, deen);
  check(JSON.stringify([langsOf(plainEn), langsOf(plainPl), langsOf(both)]) === '[["en/en","en/en"],["pl/pl","pl/pl"],["de/de","en/en"]]'
      && !plainEn.unsure && plainPl.foreign.map((f) => f.lang).join() === "pl" && both.unsure === "lang",
    "wd20 a sure reading stands in a German catalog, and only the unsure takes its first language: "
    + JSON.stringify([langsOf(plainEn), langsOf(plainPl), plainPl.foreign, langsOf(both), both.unsure]));

  /* ---- wd21: a table asked about ---- */
  const bilingual = { langs: ["en", "pl"], cards: [], tags: [] };
  const shortTable = await readImport({ file: (() => { const f = path.join(SCRATCH, "short.csv"); fs.writeFileSync(f, "Title,Body\nA,Sure.\nB,Done.\n"); return f; })(),
    choices: {}, catalog: bilingual, id: "word-test" });
  const headedTable = await readImport({ file: (() => { const f = path.join(SCRATCH, "named.csv"); fs.writeFileSync(f, "Title,body_en\nA,Sure.\n"); return f; })(),
    choices: {}, catalog: bilingual, id: "word-test" });
  check(shortTable.unsure === "lang" && !headedTable.unsure, "wd21 a short table is asked about, one whose heading names its language is not: "
    + JSON.stringify([shortTable.unsure, headedTable.unsure]));

  /* ---- wd17: columns read as one ---- */
  const together = (x, a, b) => whats(x).includes('Read as one column, because no row fills more than one of them: “' + a + '” and “' + b + '”.');
  const apart = await csv("apart.csv", ["Title,Text,Body", "Parking,Parking is free.,", "Seats,,Chosen at booking."]);
  check(apart.replies.length === 2 && !apart.doubled.length && together(apart, "Text", "Body"), "wd17 a CSV says which columns it read as one: "
    + JSON.stringify(whats(apart)));
  const sheets = await read(book([{ name: "A", rows: [sheetRow(1, [0, 1]), sheetRow(2, [3, 4])] }, { name: "B", rows: [sheetRow(1, [0, 2]), sheetRow(2, [5, 6])] }],
    ["Title", "Text", "Body", "Parking", "Parking is free.", "Seats", "Chosen at booking."]), "sheets.xlsx");
  check(sheets.replies.length === 2 && together(sheets, "Text", "Body"), "wd17 and two sheets of a workbook: " + JSON.stringify(whats(sheets)));
  const full = await csv("full.csv", ["Title,Text,Body", "Parking,one,two"]);
  check(full.doubled.length === 1 && !whats(full).some((x) => /^Read as one column/.test(x)),
    "wd17 two columns a row fills both of stay the question: " + JSON.stringify(whats(full)));

  /* ---- wd18: lines above a table ---- */
  const rowsOf = table([["Title", "Text"], ["Parking", "Parking is free."], ["Seats", "Chosen at booking."]]);
  const headed = await read(docx(para("Replies, December") + blank + rowsOf + para("Written by the desk")
    + table([["Title", "Text"], ["Garage", "The garage shuts at ten."]])));
  const example = headed.columns.map((c) => c.first).join(" | ");
  check(headed.replies.length === 3 && !headed.out.length && notes(headed).join() === "Lines above a table not read: 2." && example === "Parking | Parking is free.",
    "wd18 a line alone above a table is not counted, is named, and no column takes it: " + JSON.stringify([headed.out.map((x) => x.title), notes(headed), example]));
  const signedOff = await read(docx(para("Lost bag") + para("We are looking for it.") + blank + para("With thanks") + rowsOf));
  check(bodies(signedOff)[0] === "We are looking for it.\n\nWith thanks" && !notes(signedOff).length,
    "wd18 a line that ends the reply above it stays with that reply: " + JSON.stringify([bodies(signedOff)[0], notes(signedOff)]));

  dropScratch(SCRATCH, "import-word");
  if (asserted !== EXPECTED) {
    failed++;
    process.stdout.write("  FAIL the leg ran " + asserted + " check(s), " + EXPECTED + " expected\n");
  }
  process.stdout.write("import-word: " + asserted + " check(s), " + failed + " failure(s)\n");
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { process.stdout.write("import-word: " + (e && e.stack ? e.stack : e) + "\n"); process.exit(1); });
