/* THE IMPORT PAGE, on the verbs and the page's own code: node tests/import-page.mjs [--keep]. Every leg reads markup, state and
 * files, never layout, focus or events. The reading itself is tests/import-faithful.mjs; the look is judged by eye.
 *   ip1 to ip3  the sentence's counts and filters, and a choice changing the replies
 *   ip22        no number on the page stands apart from its word, in either language
 *   ip4 to ip6  a send over a catalog changed meanwhile, the send, and Undo
 *   ip7, ip8    another page visited, and pasted text kept across a quit
 *   ip9         nothing reaches the organisation's model but a press on its button
 *   ip10        Review holds an imported reply as one card in all its languages
 *   ip11 to ip14  a dropped file: the veil, where it is taken, and the page it opens
 *   ip15, ip16  Enter sends; an empty catalog takes the replies straight into its draft
 *   ip17        Review names a pasted import in words and no file
 *   ip18        the Undo of an older send ends at the first typing on the page
 *   ip19        replies rejected before are said, and where none would wait nothing is sent
 *   ip20        a category the catalog has lost while the replies wait is offered again; a decided send stays
 *   ip21        of two rows with one title, the one the catalog holds word for word takes the reply
 *   ip23, ip24  a Word file: what it left out is named on the page and no row is numbered; an old .doc is refused on it
 *   ip25, ip26  marks made by hand: at once in the replies, and one history with the typing, a visit to another page between
 *   ip27        a text file's text in the same field, its marks its own, the file on disk as it was
 *   ip28        a text's marks come back with it at the next start
 *   ip29        every reply is in the list, none behind a press
 *   ip30        a send right after a mark sends the replies as they are marked
 *   ip31        the running text of a Word file in the same field, its one heading a mark
 *   ip32        a reply's variables read as words, and the field keeps them as they were pasted
 *   ip33        the language named under the text is the one its replies were read in, a reply marked this moment included
 *   ip36, ip37  a send whose text cannot be written sends nothing and says why; a refused file leaves the text read as it stands
 *   ip38        a file read in another encoding keeps its marks when it is opened again
 *   ip39        every marked or typed text of the page comes back at the next start, the ones not on show too
 *   ip40        a marked file changed on disk says so, one never marked does not
 *   ip35        a reply cut by a mark is in its own language at once, as the reading then says
 *   ip34        a document saved by Word: its columns named, those read as one said, a reply in another language marked
 *   ip41        a column whose replies come in two languages is called the text, with no language
 *   ip42        rows that name no category are not counted as one in "in N categories"
 *   ip54        a table waiting over an open catalog is kept with its choices, and Sign out asks nothing about it
 *   ip56        it comes back on the Import page, at the place it was left
 *   ip57, ip58  its file changed since is read without the old choices and said; gone, it is said and the choices wait for it
 *   ip59        a choice made just before a quit is written before the window goes
 *   ip60, ip61  choices remembered for a file name are laid over the same contents alone, a table and a text, after a restart
 *   ip63        the sentence stays on the page over a restart and leaves at the next choice; with none made, none
 *   ip62        an import over each of two catalogs, both back after a restart
 *   ip64        cells pasted from a spreadsheet are read as a table, and Paste text instead gives the text back
 *   ip67        cells with no heading row are lettered, and the first row stays a reply
 *   ip65, ip66  a reply the catalog has retired is counted apart and told, on the page and on Review's card
 *   ip43        the reason a file is refused is a sentence of its own in Polish too (ip24, ip36 in English)
 *   ip44 to ip53  an import with no catalog: opened from the question, by paste or a dropped file; Cancel, a used name, a disk
 *               that refuses and an opening that fails leave nothing; kept like other typing and by a sign-out; Save makes it whole
 *   ip55        the language question and the column list name the language most replies were filed under */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import * as S from "../src/studio.mjs";
import { reviewProposal } from "../src/review.mjs";
import { csvOf } from "../src/csv.mjs";
import { zip } from "../tools/fixtures/workbook.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { copyPlants } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "import-page");
const SELF = fileURLToPath(import.meta.url);
const EXPECTED = 66;
/* IMPORT_PAGE_ONLY=ip64 runs that leg alone, which is how its plant's scratch copy runs. */
const ONLY = process.env.IMPORT_PAGE_ONLY || "";
const require = createRequire(import.meta.url);
const Typing = require(path.join(ROOT, "src", "typing-kept.cjs"));

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const skip = (line) => process.stdout.write("  NOT RUN " + line + "\n");
const wire = (p) => Promise.resolve(p)
  .then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(f) { for (let i = 0; i < 1000 && !f(); i++) await sleep(10); return f(); }
const text = (html) => String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").replace(/&#39;/g, "'").trim();
const button = (attrs) => ({ getAttribute: (k) => (attrs[k] == null ? null : attrs[k]), closest: () => null, isConnected: false });

/* Cells copied from a spreadsheet: a table, read as a file is, not one long reply. */
async function legPasted() {
  const root = path.join(SCRATCH, "cells"), work = path.join(SCRATCH, "cells-work");
  fs.mkdirSync(root, { recursive: true });
  const dir = (await S.newProject(root, "Cells", [{ code: "en", name: "English" }])).dir;
  const api = {};
  api.proposals = (d) => wire(S.listProposals(d));
  api.open = (d) => wire(S.openProject(d));
  api.projects = async () => ({ error: null, root, projects: [await S.openProject(dir)] });
  api.importRead = (file, ch, into) => wire(S.importRead(root, file, ch, into));
  api.importPaste = (words, cut, name, old) => wire(S.writeCut(words, cut, name, work, old));
  const home = loadPage({ api, uiLang: "en" });
  const P = home.page;
  P.S.host = { tour: { offered: true }, langs: S.builtLangs() };
  const open = await wire(S.openProject(dir));
  P.S.projects = [{ dir, name: "Cells", langs: open.langs, counts: open.counts }];
  P.landOn(open);
  P.ACTS.import(button({}));
  const im = () => P.__get("imHere()");
  const cells = 'Title\tText\tCategory\nDelay\t"Your bag is late.\n\nWe will write."\tBags\nSeat\tPick a "window" seat\tSeats\n';
  const target = { id: "imText", value: cells, selectionStart: cells.length, selectionEnd: cells.length };
  P.__get('document.querySelector("#imText")').value = cells;
  home.doc.heard.filter((h) => h.type === "input").forEach((h) => { try { h.fn({ target, inputType: "insertFromPaste" }); } catch (e) { if (/import-/.test(String(e.stack))) throw e; } });
  await until(() => !!im().file && !!im().R && !im().reading && !im().pending);
  const R = im().R;
  const columns = (R && R.columns || []).map((c) => c.field).join();
  const bodies = (R && R.replies || []).map((r) => r.body.en);
  const said = text(P.__get('document.querySelector("#main")').innerHTML);
  P.ACTS["im-text"](button({}));
  const back = im().text;
  /* A list copied with its numbers is one text, whatever its tabs. */
  const bare = await api.importPaste("Delay\tYour bag is late.\nSeat\tPick a seat.\n", { table: true }, "", "");
  const head = fs.readFileSync(bare.file, "utf8").split("\r\n").slice(0, 2).join("|");
  check(head === '"A"\t"B"|"Delay"\t"Your bag is late."', "ip67 cells with no heading row are lettered, and the first row stays a reply: " + head);
  const list = await api.importPaste("1.\tOpen the page.\n2.\tPress Send.\n", { table: true }, "", "");
  check(columns === "title,body,shelf" && JSON.stringify(bodies) === JSON.stringify(["Your bag is late.\n\nWe will write.", 'Pick a "window" seat'])
    && /from the pasted text/.test(said) && !/pasted-/.test(said) && back === cells && !im().file && list.file === "",
    "ip64 cells pasted from a spreadsheet are read as a file's table, quoted cells whole, Paste text instead gives the text back, and a "
    + "numbered list is no table: " + JSON.stringify([columns, bodies, said.slice(0, 120), back === cells, list.file]));
}

/* A reply the catalog has retired, brought in again: it stays retired and is told as such, on this page and in Review. */
async function legRetired() {
  const root = path.join(SCRATCH, "gone"), work = path.join(SCRATCH, "gone-work");
  fs.mkdirSync(root, { recursive: true });
  const base = path.join(root, "base.csv"), again = path.join(root, "again.csv");
  fs.writeFileSync(base, "Title,Text\nDrop,Words for the drop.\nLost,Old words for the lost bag.\nSeat,A seat.\n");
  const dir = (await S.importSend(root, base, {}, "", "", null, "Gone")).dir;
  /* Retired in the draft, as a published reply is: none of these has been published. */
  const draftAt = path.join(dir, fs.readdirSync(dir).find((f) => f.endsWith(".draft.json")));
  const draft = JSON.parse(fs.readFileSync(draftAt, "utf8"));
  draft.cards.slice(0, 2).forEach((c) => { c.retired = true; });
  fs.writeFileSync(draftAt, JSON.stringify(draft, null, 2) + "\n");
  fs.writeFileSync(again, "Title,Text\nDrop,Words for the drop.\nLost,New words for the lost bag.\nSeat,A seat.\n");
  const api = {};
  api.proposals = (d) => wire(S.listProposals(d));
  api.proposalOpen = (d, f, l) => wire(S.openProposal(d, f, { lang: l }));
  api.open = (d) => wire(S.openProject(d));
  api.projects = async () => ({ error: null, root, projects: [await S.openProject(dir)] });
  api.importRead = (file, ch, into) => wire(S.importRead(root, file, ch, into));
  api.importSend = (file, ch, into, fp, ids, name) => wire(S.importSend(root, file, ch, into, fp, ids, name));
  api.importPaste = (words, cut, name, old) => wire(S.writeCut(words, cut, name, work, old));
  api.importPick = async () => ({ error: null, file: again });
  const home = loadPage({ api, uiLang: "en" });
  const P = home.page, St = P.S;
  St.host = { tour: { offered: true }, langs: S.builtLangs() };
  const open = await wire(S.openProject(dir));
  St.projects = [{ dir, name: "Gone", langs: open.langs, counts: open.counts }];
  P.landOn(open);
  P.ACTS.import(button({}));
  P.ACTS["im-pick"](button({}));
  const im = () => P.__get("imHere()");
  await until(() => !!im().R && !!im().file && !im().reading && !im().pending);
  const R = im().R;
  P.paint();
  const said = text(P.__get('document.querySelector("#main")').innerHTML);
  const kinds = R.replies.map((r) => r.checks.map((c) => c.kind).join()).join("|");
  check(kinds === "retired" && /The other 1 is the same as in the catalog\./.test(said) && /Retired in the catalog: 1 ?\./.test(said),
    "ip65 a retired reply brought in again is counted apart from the same, and one whose words changed is to check first: "
    + JSON.stringify([kinds, R.counts, said.slice(0, 200)]));
  P.ACTS["im-send"](button({}));
  await until(() => St.section === "proposals" && !!St.stack && !St.stack.reading && St.stack.items.length);
  const card = St.stack.items[0];
  const why = text((card.beside || []).map((b) => b.html || "").join(" "));
  check(card.held === true && /This reply is retired in the catalog and stays retired\./.test(why),
    "ip66 and Review's card of it says it stays retired, and holds it out of the press for many: " + JSON.stringify([card.held, why]));
}

async function main(argv) {
  clearScratch(SCRATCH);
  if (ONLY) {
    await (/^ip6[47]$/.test(ONLY) ? legPasted() : legRetired());
    process.stdout.write("import-page " + asserted + " assertion(s), " + failed + " failure(s)\n");
    process.exit(failed ? 1 : 0);
  }
  const root = path.join(SCRATCH, "projects"), work = path.join(SCRATCH, "work");
  fs.mkdirSync(root, { recursive: true });
  const made = await S.newProject(root, "Harbour lines", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const dir = made.dir;
  const bags = (await S.addTag(dir, "shelf", { en: "Baggage", pl: "Bagaż" })).tag.id;
  const lost = (await S.addCard(dir, bags, "Lost bag", "We are looking for your bag and will write within a day.")).card.id;
  await S.saveCard(dir, lost, { body: { pl: "Szukamy bagażu i napiszemy w ciągu doby." }, title: { pl: "Zaginiony bagaż" } });
  const csv = path.join(SCRATCH, "autumn.csv");
  fs.writeFileSync(csv, csvOf([
    ["Title", "Title_pl", "Category", "Text", "Text_pl", "Text_de"],
    ["Lost bag", "Zaginiony bagaż", "Baggage", "We are looking for your bag and will write within two days.", "Szukamy bagażu i napiszemy w ciągu dwóch dni.", ""],
    ["Meal request", "", "Booking", "Special meals are ordered a week before the flight.", "Posiłki specjalne zamawia się tydzień przed lotem.", "Sondermahlzeiten eine Woche vorher."],
    ["Pets", "", "Booking", "#REF!", "", ""],
    ["Empty", "", "Booking", "", "", ""],
  ]));
  const txt = path.join(SCRATCH, "notes.txt");
  fs.writeFileSync(txt, "Parking\nParking is free for two hours.\n\nSeats\nSeats can be chosen at booking.\n");

  const sent = [], sends = [];
  const api = {};
  api.proposals = (d) => wire(S.listProposals(d));
  api.proposalOpen = (d, f, l) => wire(S.openProposal(d, f, { lang: l }));
  api.proposalDecide = (d, f, decs, from, note) => wire(S.decideProposal(d, f, decs, from, note));
  api.undoBulk = (d) => wire(S.undoBulk(d));
  api.saveCard = (d, id, patch) => wire(S.saveCard(d, id, patch));
  api.open = (d) => wire(S.openProject(d));
  api.projects = async () => ({ error: null, root, projects: [await S.openProject(dir)] });
  api.importRead = (file, ch, into) => wire(S.importRead(root, file, ch, into));
  api.importSend = (file, ch, into, fp, ids, name) => { sends.push(into); return wire(S.importSend(root, file, ch, into, fp, ids, name)); };
  api.importUnsend = (d, f) => wire(S.importUnsend(d, f));
  let refusePaste = false;
  api.importPaste = (words, cut, name, old) => (refusePaste ? Promise.resolve({ error: "the disk is full" }) : wire(S.writeCut(words, cut, name, work, old)));
  let picked = csv;
  api.importPick = async () => ({ error: null, file: picked });
  let dropped = null;
  api.importDropped = async () => ({ error: null, file: dropped });
  /* Every verb that sends to the organisation's model, noted whenever it is asked for. */
  api.aiJobSend = async (...a) => { sent.push(a); return { error: null }; };
  api.aiJobLine = async () => ({ error: null, line: null });
  api.aiSettings = async () => ({ error: null, provider: "stand-in" });

  const home = loadPage({ api, uiLang: "en" });
  const P = home.page;
  /* The tour already offered, so no invite is placed over the page. */
  P.S.host = { tour: { offered: true }, langs: S.builtLangs() };
  const St = P.S, main = () => P.__get('document.querySelector("#main")').innerHTML;
  /* The list is drawn into its own place, only what is in view. */
  const list = () => P.__get('document.querySelector("#imVl")').innerHTML;
  const im = () => P.__get("imHere()");
  const act = (name, attrs) => P.ACTS[name](button(attrs || {}));
  const open = await wire(S.openProject(dir));
  St.projects = [{ dir, name: "Harbour lines", langs: open.langs, counts: open.counts }];
  P.landOn(open);
  St.section = "cards";
  P.paint();
  const bytes = (d) => fs.readFileSync(path.join(d, "draft.json"), "utf8");
  const inbox = () => (fs.existsSync(path.join(dir, "inbox")) ? fs.readdirSync(path.join(dir, "inbox")).filter((f) => /\.ec$/.test(f)) : []);
  /* Typing as the field tells it: the whole of `value` in the place of what was there. */
  const typeIn = (value) => {
    const target = { id: "imText", value, selectionStart: value.length, selectionEnd: value.length, closest: () => null, getAttribute: () => null };
    home.doc.heard.filter((h) => h.type === "input").forEach((h) => { try { h.fn({ target, inputType: "insertFromPaste" }); } catch (e) { if (/import-/.test(String(e.stack))) throw e; } });
  };
  const Field = require(path.join(ROOT, "ui", "cutting.js"));
  /* A press beside the line that begins with `s`. */
  const mark = (s) => {
    const lines = im().text.split("\n").map(() => ({})), l = lines[im().text.split("\n").findIndex((x) => x.startsWith(s))];
    l.parentNode = { children: lines };
    home.doc.heard.filter((h) => h.type === "click").forEach((h) => { try { h.fn({ target: { closest: (q) => (q === ".tf-l" ? l : null) } }); } catch (e) { if (/import-/.test(String(e.stack))) throw e; } });
  };
  const titles = () => (im().R ? im().R.replies.map((r) => Object.values(r.title)[0]) : []);
  const read = () => until(() => im() && im().R && !im().pending && !im().reading && !im().busy);

  /* ---- the sentence and its filters --------------------------------------------------------------------------- */
  act("import");
  act("im-pick");
  await read();
  let said = text(main());
  check(/2 new and 1 that changes a reply in the catalog/.test(said) && /1 to check first/.test(said) && /1 row is left out/.test(said),
    "ip1 the sentence counts the new, the changed, the one to check and the row left out: " + said.slice(0, 160));
  act("im-show", { "data-v": "change" });
  const changed = text(list());
  act("im-show", { "data-v": "out" });
  const left = text(list());
  act("im-show", { "data-v": "" });
  check(im().show === "" && /Lost bag/.test(changed) && !/Meal request/.test(changed) && /Meal request/.test(text(list()))
    && /Row 5 .*No text in this row/.test(left),
    "ip2 each part of the sentence shows its own: the changes alone, and the rows left out with row and reason: " + left.slice(0, 90));
  const before = im().R.replies.length, german = () => im().R.replies.filter((r) => r.body.de).length;
  const none = german();
  act("im-add", { "data-v": "1" });
  await read();
  check(none === 0 && german() === 1 && im().R.replies.length === before,
    "ip3 a choice changes the replies on the page: the added language is in them, " + german() + " of " + before);

  const loose = (lang) => {
    P.__get("window.STUDIO_T.set")(lang);
    P.__get("paint()");
    const words = (main() + "|" + list()).replace(/<\/(p|div|h2|h4|li|header|button|span)>/g, "|").replace(/<[^>]*>/g, "");
    return words.match(/(?<![\p{L}\d.:_\/-])\d+[ \t\r\n]+\p{L}+|[\p{L}:]+[ \t\r\n]+\d+(?![\p{L}\d]|[-.:]\d)/gu) || [];
  };
  const apart = loose("pl").concat(loose("en"));
  check(!apart.length, "ip22 no number on the page stands apart from its word, in Polish or in English: " + JSON.stringify(apart.slice(0, 6)));

  /* ---- sending ------------------------------------------------------------------------------------------------- */
  const chosen = JSON.stringify(im().ch);
  await S.saveCard(dir, lost, { body: { en: "We are looking for your bag and will write soon." } });
  act("im-send");
  await until(() => !im().busy && !!im().err);
  check(!!im().err && JSON.stringify(im().ch) === chosen && inbox().length === 0,
    "ip4 a send over a catalog changed meanwhile writes nothing, reads again, says so and keeps the choices: " + im().err.slice(0, 80));
  await read();
  act("im-send");
  await until(() => !!(St.undo && St.undo.sent) && St.stack && !St.stack.reading);
  const cards = () => St.stack.items.filter((x) => x.kind === "import" && x.reply);
  const lostCard = cards().find((x) => x.change.id === lost);
  check(St.section === "proposals" && inbox().length === 1 && cards().length === 3 && !!lostCard && lostCard.members.length === 2
    && cards().some((x) => x.held && /spreadsheet error/.test(JSON.stringify(x.beside))),
    "ip10 Review holds one card a reply, its two languages together, the error value held with its reason: " + cards().length + " cards");
  act("card-undo");
  await until(() => St.section === "import" && !!im() && !!im().R && !im().reading);
  check(inbox().length === 0 && JSON.stringify(im().ch) === chosen && !St.undo,
    "ip6 Undo takes the send out of the inbox and brings the import back as it was left");

  /* ---- leaving, keeping ----------------------------------------------------------------------------------------- */
  const kept = im();
  St.section = "cards"; P.paint();
  act("import");
  check(im() === kept && St.section === "import", "ip7 another page visited and the Import button brings the same import back");

  act("im-cancel");
  act("import");
  act("im-text");
  typeIn("Parking\nParking is free for two hours.");
  const aside = P.__get("editorsAsideNow()") || [];
  const store = Typing.typingKept({ dir: () => SCRATCH, write: (at, t) => fs.writeFileSync(at, t) });
  store.put(aside.concat([{ dir, w: { id: "" } }]));
  store.closing();
  const onDisk = JSON.parse(fs.readFileSync(path.join(SCRATCH, "editors-typing.json"), "utf8")).open;
  check(aside.length === 1 && onDisk.length === 1 && onDisk[0].im.text === im().text,
    "ip8 pasted text waiting is kept as typing is, and a quit that loses the editors' keeps it: " + JSON.stringify(onDisk).slice(0, 90));

  /* ---- the organisation's model --------------------------------------------------------------------------------- */
  act("im-cancel");
  picked = txt;
  act("import");
  act("im-pick");
  await read();
  const two = im().R.replies.length;
  act("im-show", { "data-v": "new" });
  act("im-show", { "data-v": "" });
  P.__get("paint()");
  await sleep(50);
  check(two === 2 && sent.length === 0, "ip9 a text file read, filtered and painted sends nothing to the organisation's model: " + sent.length);

  /* ---- a file dropped ----------------------------------------------------------------------------------------- */
  const veil = () => [home.node("#veilHead").textContent, home.node("#veilLine").textContent];
  act("im-cancel");
  home.node("#veil").hidden = true;
  P.__get("veilShow")(true);
  const enVeil = veil();
  P.__get("veilShow")(false);
  const pl = loadPage({ api, uiLang: "pl" });
  Object.assign(pl.page.S, { open, screen: "project", section: "cards" });
  pl.node("#veil").hidden = true;
  pl.page.__get("veilShow")(true);
  check(enVeil[0] === "Import into Harbour lines" && enVeil[1] === "The replies in it are shown before the catalog changes."
    && pl.node("#veilHead").textContent === "Import do katalogu Harbour lines",
    "ip11 the veil names the catalog and says what comes first, in English and in Polish: " + JSON.stringify(enVeil));
  const open4 = P.__get("dropOpen");
  const where = { catalog: open4() };
  St.cover = "licence"; where.cover = open4(); St.cover = null;
  St.tour = 0; where.tour = open4(); St.tour = null;
  St.places = { list: [] }; where.places = open4(); St.places = null;
  St.screen = "projects"; St.home = "overview"; where.list = open4(); St.home = "import"; where.library = open4(); St.screen = "project";
  check(where.catalog && where.library && !where.cover && !where.tour && !where.places && !where.list,
    "ip12 a drop is taken on a catalog's screens and on the library's Import page: " + JSON.stringify(where));
  St.section = "cards"; St.home = "overview";
  dropped = null;
  await P.__get("dropTake")({ name: "a folder" });
  check(St.section === "cards" && !im() && home.node("#veil").hidden === true, "ip13 a drop the shell answered with no file opens nothing");
  dropped = csv;
  await P.__get("dropTake")({ name: "autumn.csv" });
  await read();
  check(St.section === "import" && im().file === csv && im().key === dir && im().R.replies.length === 3,
    "ip14 a dropped file is at once the page of the catalog on screen: " + (im().R && im().R.replies.length) + " replies");

  /* ---- Enter, and a catalog with nothing in it ----------------------------------------------------------------- */
  const press = (key, more) => home.doc.heard.filter((h) => h.type === "keydown").forEach((h) => {
    try { h.fn(Object.assign({ key, shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, target: { closest: () => null },
      preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {} }, more)); } catch (_) { /* a listener for a real event */ }
  });
  const was = bytes(dir);
  press("Enter");
  await until(() => St.section === "proposals" && !!St.stack && !St.stack.reading);
  check(St.section === "proposals" && bytes(dir) === was, "ip15 Enter sends to Review and leaves the draft as it was: " + St.section);
  act("card-undo");
  await until(() => St.section === "import" && !!im() && !!im().R && !im().reading);
  act("im-cancel");
  const bare = (await S.newProject(root, "Empty shelf", [{ code: "en", name: "English" }])).dir;
  const empty = await wire(S.openProject(bare));
  P.landOn(empty);
  St.section = "cards";
  picked = txt;
  act("import");
  act("im-pick");
  await read();
  act("im-send");
  await until(() => !!(St.undo && St.undo.im) && !im());
  check(JSON.parse(bytes(bare)).cards.length === 2 && inbox().length === 0 && !fs.existsSync(path.join(bare, "inbox", "notes.ec"))
    && St.section === "cards", "ip16 a catalog with no replies takes them straight into its draft: " + JSON.parse(bytes(bare)).cards.length);

  /* ---- a paste named in words ---------------------------------------------------------------------------------- */
  P.landOn(await wire(S.openProject(dir)));
  St.section = "cards";
  act("import");
  act("im-text");
  typeIn("Parking\nParking is free for two hours.\n\nSeats\nSeats can be chosen at booking.");
  await read();
  act("im-send");
  await until(() => St.section === "proposals" && !!St.stack && !St.stack.reading && St.stack.items.some((x) => x.paste));
  const card = St.stack.items.find((x) => x.paste) || {};
  const said2 = text(P.__get("stkHeadHtml")({ id: card.file, rows: St.stack.items.filter((x) => x.file === card.file) }));
  check(/^Pasted text brings /.test(said2) && !/\.(csv|ec)\b/.test(said2), "ip17 Review names a pasted import in words and no file: " + said2);

  /* ---- a second import beside the first ------------------------------------------------------------------------- */
  act("import");
  typeIn("Lockers\nLockers are free for a day.");
  if (St.undo) act("card-undo");
  await read();
  check(!St.undo && !!im() && im().text === "Lockers\nLockers are free for a day.",
    "ip18 once something is typed the older send's Undo is gone and the new text stays: " + JSON.stringify(im() && im().text));
  act("im-cancel");

  /* ---- replies decided before ----------------------------------------------------------------------------------- */
  const sheet = (name, rows) => { const at = path.join(SCRATCH, name); fs.writeFileSync(at, csvOf([["Title", "Category", "Text"]].concat(rows))); return at; };
  const again = sheet("again.csv", [["Lockers", "Baggage", "Lockers are free for a day."], ["Taxis", "Baggage", "Taxis wait outside."]]);
  const first = await S.importSend(root, again, {}, dir, "", null, "");
  const open1 = await reviewProposal({ project: dir, file: first.file, rules: [], write: false });
  await S.decideProposal(dir, first.file, Object.fromEntries(open1.pending.map((c) => [c.key, "reject"])), "Lead");
  P.landOn(await wire(S.openProject(dir)));
  St.section = "cards";
  picked = again;
  act("import");
  act("im-pick");
  await read();
  const waiting = inbox().length;
  act("im-send");
  await until(() => !im() || (!im().busy && !!im().err));
  const refused = (im() && im().err) || "";
  const stayed = St.section === "import" && inbox().length === waiting;
  fs.appendFileSync(again, "Buses,Baggage,Buses leave hourly.\r\n");
  act("im-cancel");
  act("import");
  act("im-pick");
  await read();
  act("im-send");
  await until(() => !!(St.undo && St.undo.sent));
  check(/Already rejected:\s2\./.test(refused) && stayed && /^Sent to Review:\s1\. Already rejected:\s2/.test((St.undo || {}).said || ""),
    "ip19 rejected before: nothing is sent and the page stays; with one new reply the two are said: " + JSON.stringify([refused, stayed, (St.undo || {}).said]));

  /* ---- a category lost while the replies wait ------------------------------------------------------------------- */
  const spare = (await S.addTag(dir, "shelf", { en: "Extras", pl: "Dodatki" })).tag.id;
  const extra = await S.importSend(root, sheet("extra.csv", [["Lounge", "Extras", "The lounge opens at five."],
    ["Showers", "Wellness", "Showers are on level two."]]), {}, dir, "", null, "");
  const rows = async () => (await reviewProposal({ project: dir, file: extra.file, rules: [], write: false })).pending;
  const added = async () => (await rows()).filter((c) => c.scope === "tag" && c.op === "add").map((c) => c.to.label.en).sort();
  const atSend = await added();
  const wellness = (await rows()).find((c) => c.scope === "tag" && c.to.label.en === "Wellness");
  await S.decideProposal(dir, extra.file, { [wellness.key]: "accept" }, "Lead");
  const back = await wire(S.importUnsend(dir, extra.file));
  await S.deleteTag(dir, spare);
  await S.deleteTag(dir, wellness.id);
  const after = await added();
  check(JSON.stringify(atSend) === '["Wellness"]' && JSON.stringify(after) === '["Extras","Wellness"]' && /already been decided/.test(back.error || ""),
    "ip20 a category deleted while its replies wait is offered again, one accepted before included, and a decided send is not taken back: " + JSON.stringify([atSend, after, back.error]));

  /* ---- two rows of one title ------------------------------------------------------------------------------------ */
  const now = JSON.parse(bytes(dir)).cards.find((c) => c.id === lost).body.en;
  const twins = await S.importRead(root, sheet("twins.csv", [["Lost bag", "Baggage", "A bag not found in a week is paid for."],
    ["Lost bag", "Baggage", now]]), {}, dir);
  check(twins.same.length === 1 && twins.replies.length === 1 && twins.replies[0].op === "new",
    "ip21 the row the catalog holds word for word takes the reply, and the other is new: " + JSON.stringify([twins.same.length, twins.replies.map((r) => r.op)]));

  /* ---- a Word file ------------------------------------------------------------------------------------------------ */
  const para = (words, level) => "<w:p>" + (level == null ? "" : '<w:pPr><w:outlineLvl w:val="' + level + '"/></w:pPr>')
    + (words ? "<w:r><w:t>" + words + "</w:t></w:r>" : "") + "</w:p>";
  const word = path.join(SCRATCH, "winter.docx");
  fs.writeFileSync(word, zip([{ name: "word/document.xml", data: '<?xml version="1.0"?><w:document xmlns:w="w"><w:body>'
    + para("Snow", 0) + para("Flights may be late in snow.") + para("Ice", 0) + para("Fog", 0)
    + para("Flights may be late in fog.") + "<w:p><w:r><w:drawing><a:blip/></w:drawing></w:r></w:p></w:body></w:document>" }]));
  if (im()) act("im-cancel");
  picked = word;
  act("import");
  act("im-pick");
  await read();
  const page = text(main());
  act("im-show", { "data-v": "out" });
  const gone = text(list()), unnumbered = /class="im-out of"/.test(list());
  check(/2 new replies from winter\.docx/.test(page) && /1 reply is left out/.test(page) && /Pictures not read: 1\./.test(page)
    && /Ice .*No text/.test(gone) && !/Row \d/.test(page + gone) && unnumbered,
    "ip23 a Word file names what it left out beside the file and numbers no row, nor keeps room for one: " + JSON.stringify([page.slice(0, 200), gone.slice(0, 80)]));
  act("im-cancel");
  const old = path.join(SCRATCH, "autumn.doc");
  fs.writeFileSync(old, Buffer.concat([Buffer.from([0xD0, 0xCF, 0x11, 0xE0, 0xA1, 0xB1, 0x1A, 0xE1]), Buffer.alloc(600)]));
  picked = old;
  act("import");
  act("im-pick");
  await until(() => im() && !im().going && !!im().bad);
  check(/autumn\.doc could not be read\. It is an old \.doc document.*save it as \.docx without a password, and import that copy\./.test(text(main())),
    "ip24 an old .doc is refused on the page in a sentence of its own, saying what to do: " + text(main()).slice(0, 200));
  act("im-cancel");
  P.__get("window.STUDIO_T.set")("pl");
  act("import");
  act("im-pick");
  await until(() => im() && !im().going && !!im().bad);
  const powod = (text(main()).match(/autumn\.doc\.\s+(.*?) (?:Wklejony|Anuluj)/) || [])[1] || "";
  check(/^\p{Lu}.*\.$/u.test(powod), "ip43 and so it is in Polish: " + JSON.stringify(powod));
  P.__get("window.STUDIO_T.set")("en");

  act("im-cancel");

  /* ---- marks made by hand --------------------------------------------------------------------------------------------- */
  const prose = "Refund\nA refund arrives within two weeks.\n\nIt goes to the same card.\n\nThe bank may take a day longer than that.\nWindow seat\n"
    + "A window seat is chosen at booking, {NAME}.\nChild seat\nA child under two travels on a lap.";
  act("import");
  typeIn(prose);
  await read();
  const guessed = titles().length, asked = Field.view(im().doc).ask;
  mark("It goes");
  const atOnce = titles();
  await read();
  const settled = titles();
  check(asked && guessed === 3 && JSON.stringify(atOnce) === JSON.stringify(settled) && settled.length === 2 && im().R === im().real,
    "ip25 a press joins a reply at once, and the shell's reading says the same: " + JSON.stringify([guessed, atOnce, settled]));
  mark("Window seat");
  typeIn(prose + " So does a cot.");
  const before2 = titles().length;
  St.section = "cards"; P.paint();
  act("import");
  mark("Child seat");
  const seen = [titles().length];
  const step = (k) => press(k, { ctrlKey: true });
  step("z"); seen.push(im().text.endsWith("cot."), Field.view(im().doc).pieces.length);
  step("z"); seen.push(im().text === prose, Field.view(im().doc).pieces.length);
  step("z"); seen.push(Field.view(im().doc).pieces.length);
  step("z"); seen.push(Field.view(im().doc).pieces.length);
  step("y"); step("y"); step("y"); seen.push(im().text.endsWith("cot."), Field.view(im().doc).pieces.length);
  check(JSON.stringify(seen) === JSON.stringify([before2 + 1, true, 3, true, 3, 2, 3, true, 3]),
    "ip26 Ctrl+Z takes back the mark made after a visit to another page, the typing before it and the marks before that, and Ctrl+Y makes them again: " + JSON.stringify(seen));

  const gap = path.join(SCRATCH, "ferry.txt"), bytesOf = () => fs.readFileSync(gap, "utf8");
  fs.writeFileSync(gap, prose.replace(/\n/g, "\r\n"));
  const onFile = bytesOf(), mine = im().text;
  picked = gap;
  act("im-pick");
  await until(() => im() && im().src === gap && !im().going);
  await read();
  const fromFile = [text(main()), im().text === prose, im().doc.past.length];
  mark("It goes");
  mark("Window seat");
  act("im-text");
  const back2 = [im().text === mine, im().doc.past.length];
  act("im-pick");
  await until(() => im() && im().src === gap && !im().going);
  await read();
  check(/from ferry\.txt/.test(fromFile[0]) && fromFile[1] && fromFile[2] === 0 && back2[0] && back2[1] === 0 && Object.keys(im().doc.hand).length === 2 && bytesOf() === onFile,
    "ip27 a text file stands in the field under its name, each text with its own marks, no step back into another, and the file is not written: "
      + JSON.stringify([fromFile, back2, im().doc.hand]));

  const aside2 = JSON.parse(JSON.stringify(P.__get("editorsAsideNow()") || [])).find((x) => x.im);
  const hands = JSON.stringify(im().doc.hand), cut2 = titles();
  P.__get("imForget")(dir);
  P.__get("imGiveBack")(aside2);
  P.paint();
  act("import");
  await read();
  check(JSON.stringify(im().doc.hand) === hands && JSON.stringify(titles()) === JSON.stringify(cut2) && im().texts[""].doc.text === mine,
    "ip28 a text comes back at the next start with its marks, and the pasted one beside it: " + JSON.stringify([im().doc.hand, titles(), im().texts[""] && im().texts[""].doc.text.length, mine.length]));

  const lane = home.node("#imVl").innerHTML, named = P.__get("(r) => { imHere().open = r; paint(); return document.querySelector('#imVl').innerHTML; }")(im().R.replies.find((r) => /\{NAME\}/.test(Object.values(r.body)[0])).id);
  check(!/\{NAME\}/.test(lane + named) && /<u>customer(&#39;|')s name<\/u>/.test(named) && im().text.includes("{NAME}"),
    "ip32 a reply's variable reads as words, underlined, and the field keeps it as pasted: " + (named.match(/booking[^.]*\./) || [""])[0]);

  act("im-text");
  let many = "";
  for (let i = 1; i <= 40; i++) many += "Berth " + i + "\nBerth number " + i + " is on the lower deck.\n\n";
  typeIn(many);
  await read();
  P.paint();
  /* What is not in view is room above and below the rows drawn, forty points a row, five rows for the open one. */
  const drawn = home.node("#imVl"), rows40 = (drawn.innerHTML.match(/<article/g) || []).length + (parseFloat(drawn.style.paddingTop) + parseFloat(drawn.style.paddingBottom)) / 40 - (/im-r open/.test(drawn.innerHTML) ? 0 : 4);
  check(im().R.replies.length === 40 && rows40 === 40 && !/Show all: /.test(main() + home.node("#imList").innerHTML), "ip29 the list holds every reply, none behind a press: " + rows40);

  mark("Berth 7");
  act("im-send");
  await until(() => !!(St.undo && St.undo.sent) || (im() && im().err));
  check(!!St.undo && /^Sent to Review:\s39/.test(St.undo.said) && !fs.readdirSync(path.join(work, "etiuda-studio-paste")).some((f) => /\.json$/.test(f) && fs.readFileSync(path.join(work, "etiuda-studio-paste", f), "utf8").includes("Berth 39")),
    "ip30 a send right after a mark sends the replies as they are marked, and leaves no working file: " + JSON.stringify([(St.undo || {}).said, (im() || {}).err]));

  const run = path.join(SCRATCH, "running.docx");
  fs.writeFileSync(run, zip([{ name: "word/document.xml", data: '<?xml version="1.0"?><w:document xmlns:w="w"><w:body>'
    + para("Winter on the coast", 0) + para("Boats leave an hour later.") + para("") + para("Ice on deck is cleared before sailing.") + para("") + para("Blankets are on board.") + "</w:body></w:document>" }]));
  St.section = "cards"; P.paint();
  picked = run;
  act("import");
  act("im-pick");
  await until(() => im() && !im().going && !!im().text);
  await read();
  check(im().src === run && im().text.split("\n").length === 6 && titles().join() === "Winter on the coast" && Field.view(im().doc).ask,
    "ip31 a Word file's running text stands in the field, cut at its one heading, and where replies begin is asked: " + JSON.stringify([im().text.split("\n").length, titles()]));
  act("im-cancel");

  act("import");
  typeIn("Prom odwołany\nPrzykro nam, prom dzisiaj nie odpłynie z powodu wiatru.\nBilet zachowuje ważność przez cały rok.\n\nZgubiony bagaż\nSzukamy bagażu i odpiszemy jeszcze dzisiaj wieczorem.\n");
  await read();
  const named2 = () => (/value="(\w+)" selected/.exec(home.node("#imFoot").innerHTML.split('data-im="lang"')[1] || "") || [])[1];
  const lacking = () => im().R.replies.filter((r) => r.bare).length;
  P.paint();
  const wasNamed = [named2(), lacking(), im().R.primary];
  mark("Bilet");
  const nowNamed = [named2(), lacking(), im().R.replies.length];
  check(wasNamed.join() === "pl,2,en" && nowNamed.join() === "pl,3,3", "ip33 a Polish text in an English catalog is named Polish, and a reply marked this moment is counted as the others are: " + JSON.stringify([wasNamed, nowNamed]));
  act("im-cancel");

  act("import");
  typeIn("Late ferry\nThe ferry is late and we are sorry for the delay.\n\nZgubiony bagaż\nSzukamy bagażu i odpiszemy jeszcze dzisiaj wieczorem.\nBilet zachowuje ważność przez cały rok.\n\nChild seat\nA child under two travels on a lap and that is free of charge.\n");
  await read();
  mark("Bilet");
  const tongues = () => im().R.replies.map((r) => Object.keys(r.body).join("+")).join(), chips = () => (text(home.node("#imVl").innerHTML).match(/ Polish /g) || []).length;
  P.paint();
  const cutNow = [tongues(), chips()];
  await read();
  P.paint();
  const cutRead = [tongues(), chips()];
  check(cutNow.join("|") === cutRead.join("|") && cutRead[0] === "en,pl,pl,en" && cutRead[1] === 2,
    "ip35 a reply cut from a Polish one is Polish at once and after the reading, its chip with it: " + JSON.stringify([cutNow, cutRead]));
  act("im-cancel");

  picked = path.join(ROOT, "tests", "fixtures", "replies-from-word.docx");
  act("import");
  act("im-pick");
  await read();
  const sample = text(main()), shown = text(list());
  check(/9 new replies/.test(sample) && /Text under headings/.test(sample) && /Upper headings/.test(sample)
    && /Read as one column, because no row fills more than one of them: Text under headings and .{1,8}English/.test(sample)
    && /Zwrot pieniędzy Polish /.test(shown) && !/Changing a bulb (English|Polish)/.test(shown),
    "ip34 columns named, those read as one said, the Polish reply marked: " + JSON.stringify([sample.slice(0, 600), shown.slice(0, 700)]));
  const chosenOf = (h) => ((new RegExp('data-h="' + h + '"[^>]*>(?:(?!</select>).)*? selected>([^<]*)<').exec(main()) || [])[1]);
  check(chosenOf("Text") === "Text" && chosenOf("English") === "Text (English)",
    "ip41 the column of two languages names none, a column of one keeps it: " + JSON.stringify([chosenOf("Text"), chosenOf("English")]));
  act("im-cancel");

  /* ---- a text and its marks are never sent short, nor lost ------------------------------------------------------------- */
  const quay = "Late ferry\nThe ferry is late and we are sorry.\n\nChild seat\nA child under two travels on a lap.\nIt is free.\n";
  act("import");
  typeIn(quay);
  await read();
  const sentWas = sends.length;
  typeIn(quay + "And quiet.");
  refusePaste = true;
  act("im-send");
  await until(() => im() && !im().busy && !im().reading);
  const stopped = [sends.length - sentWas, !!im() && im().err === "The disk is full.", JSON.stringify(im() && im().R.replies.map((r) => Object.values(r.body)[0])).includes("And quiet.")];
  refusePaste = false;
  check(stopped.join() === "0,true,true", "ip36 a letter typed, the text refused by the disk, and Send: nothing is sent, the reason is said and the letter is in its reply: " + JSON.stringify(stopped));
  const broken = path.join(SCRATCH, "broken.pdf");
  fs.writeFileSync(broken, Buffer.from("%PDF-1.4\n\x00\x01\x02"));
  await read();
  mark("It is free");
  picked = broken;
  act("im-pick");
  await until(() => im().bad === "broken.pdf" && !im().going);
  await until(() => im().read === Field.view(im().doc));
  act("im-send");
  await until(() => !im() || (!im().busy && !im().reading));
  check(sends.length - sentWas === 1 && !!St.undo && /^Sent to Review:\s3/.test(St.undo.said), "ip37 a mark, a file that cannot be read, and Send: the three replies on the page go: " + JSON.stringify([sends.length - sentWas, (St.undo || {}).said]));

  St.section = "cards"; P.paint();
  const pierFile = path.join(SCRATCH, "pier.txt"), boatFile = path.join(SCRATCH, "boat.txt");
  fs.writeFileSync(pierFile, Buffer.concat([Buffer.from("Pier\nThe pier opens at six"), Buffer.from([0xb9, 0x9c]), Buffer.from(".\nIt closes at nine.\n\nBerth\nThe berth is on the left.\n")]));
  fs.writeFileSync(boatFile, "Boat\nThe boat leaves at ten.\nIt is on time.\n\nDeck\nThe deck is open.\n");
  const pick = async (f) => { picked = f; act("im-pick"); await until(() => im() && im().src === f && !im().going); await read(); };
  act("import");
  typeIn(quay);
  await read();
  mark("It is free");
  await read();
  await pick(pierFile);
  const other = im().doc.tag === "iso-8859-2" ? "windows-1250" : "iso-8859-2";
  P.ACTS["im-enc"](button({ "data-v": other }));
  await until(() => im().doc.tag === other);
  await read();
  mark("It closes");
  await read();
  const markedText = im().text;
  await pick(boatFile);
  await pick(pierFile);
  check(im().text === markedText && Object.keys(im().doc.hand).length === 1 && im().doc.tag === other,
    "ip38 a file read in another encoding, marked, and opened again after another file has its marks: " + JSON.stringify([im().doc.tag, im().doc.hand]));

  await pick(boatFile);
  mark("It is on time");
  await read();
  await pick(csv);
  const keep3 = JSON.parse(JSON.stringify(P.__get("editorsAsideNow()") || [])).find((x) => x.im);
  P.__get("imForget")(dir);
  P.__get("imGiveBack")(keep3);
  St.section = "cards"; P.paint();
  act("import");
  await read();
  const backs = [Object.keys(im().doc.hand).length];
  await pick(pierFile); backs.push(Object.keys(im().doc.hand).length);
  await pick(boatFile); backs.push(Object.keys(im().doc.hand).length);
  check(backs.join() === "1,1,1", "ip39 after a restart the pasted text and both marked files have their marks, a table being on show: " + JSON.stringify(backs));

  const CHANGED = /The file has changed and was read again\. Anything typed or marked here was removed\./;
  const before4 = CHANGED.test(text(main()));
  await pick(pierFile);
  fs.writeFileSync(boatFile, "Boat\nThe boat leaves at eleven.\n\nDeck\nThe deck is open.\n");
  await pick(boatFile);
  P.paint();
  const said4 = CHANGED.test(text(main()));
  await pick(csv);
  fs.writeFileSync(boatFile, "Boat\nThe boat leaves at noon.\n\nDeck\nThe deck is open.\n");
  await pick(boatFile);
  P.paint();
  check(!before4 && said4 && !CHANGED.test(text(main())) && !Object.keys(im().doc.hand).length,
    "ip40 a marked file changed on disk says that its marks begin anew, and one never marked says nothing: " + JSON.stringify([before4, said4, CHANGED.test(text(main()))]));

  const noCat = path.join(SCRATCH, "three.csv");
  fs.writeFileSync(noCat, csvOf([["Title", "Category", "Text"], ["Gangway", "Boarding", "The gangway opens at nine."],
    ["Ramp", "Vehicles", "The ramp takes cars only."], ["Lookout", "", "The lookout is open all day."]]));
  await pick(noCat);
  P.paint();
  const counted = text(main()).replace(/\u00a0/g, " ");
  check(/3 new replies from three\.csv ?, in 2 categories\./.test(counted), "ip42 rows that name no category are not counted as one: " + counted.slice(0, 200));

  home.doc.heard.filter((h) => h.type === "change").forEach((h) => h.fn({ target: { value: "", getAttribute: (a) => (a === "data-im" ? "col" : a === "data-h" ? "Category" : null) } }));
  await read();
  const chose4 = JSON.stringify(im().ch), count4 = im().R.replies.length;
  const keep4 = JSON.parse(JSON.stringify(P.__get("editorsAsideNow()") || [])).find((x) => x.im);
  const asks4 = P.__get("edsClear(null, 'signout', 'signout')");
  P.__get("imForget")(dir);
  if (keep4) P.__get("imGiveBack")(keep4);
  P.paint();
  if (im() && im().file) await read();
  check(/"Category":""/.test(chose4) && !!keep4 && keep4.im.file === noCat && asks4 === true
    && !!im() && JSON.stringify(im().ch) === chose4 && !!im().R && im().R.replies.length === count4,
    "ip54 a table waiting over an open catalog is kept with its choices, and Sign out asks nothing about it: "
    + JSON.stringify([asks4, chose4, keep4 && [keep4.im.file === noCat, keep4.im.ch], im() && [im().base, im().ch]]));

  /* ---- the page, the place, and a file changed since ----------------------------------------------------------------- */
  {
  const pane = () => P.__get('document.querySelector("#main")');
  const entry = () => JSON.parse(JSON.stringify(P.__get("editorsAsideNow()") || [])).find((x) => x.im);
  /* The page is painted whole or its spoken part alone, so both are read, and emptied before what is looked for. */
  const page = () => pane().innerHTML + home.node("#imSay").innerHTML;
  const wipe = () => { pane().innerHTML = ""; home.node("#imSay").innerHTML = ""; };
  const restart = async (entry) => {
    P.__get("imForget")(dir);
    St.section = "cards"; P.paint();
    pane().scrollTop = 0;
    wipe();
    await P.__get("editorsBack(" + JSON.stringify([entry]) + ")");
  };
  const second = im().R.replies[1].id;
  act("im-show", { "data-v": "new" });
  act("im-open", { "data-v": second });
  im().from = "proposals";
  pane().scrollTop = 120;
  const stood = entry();
  await restart(stood);
  await read();
  const back = () => [St.section, im().show, im().open, im().from, pane().scrollTop];
  check(!!im() && JSON.stringify(back()) === JSON.stringify(["import", "new", second, "proposals", 120]) && JSON.stringify(im().ch) === chose4,
    "ip56 the import comes back on its page, with what it showed, the reply opened and where it was scrolled to: " + JSON.stringify(im() && back()));

  const left = entry();
  fs.writeFileSync(noCat, csvOf([["Title", "Category", "Text"], ["Gangway", "Boarding", "The gangway opens at eight."],
    ["Lifts", "", "The lifts run all night."]]));
  await restart(left);
  await read();
  const CHANGED_SAID = '<p class="im-bad" role="alert">The file has changed and was read again. Anything typed or marked here was removed.</p>';
  check(!!im() && JSON.stringify(im().ch) === "{}" && im().R.replies.length === 2
    && page().includes(CHANGED_SAID) && entry().im.mark !== left.im.mark,
    "ip57 a file changed since is read anew, none of the old choices laid over it, and the page says so: "
    + JSON.stringify([im() && im().ch, im() && im().R && im().R.replies.length, text(page()).slice(0, 300)]));

  home.doc.heard.filter((h) => h.type === "change").forEach((h) => h.fn({ target: { value: "", getAttribute: (a) => (a === "data-im" ? "col" : a === "data-h" ? "Category" : null) } }));
  await read();
  const chosen5 = entry(), away = noCat + ".away";
  fs.renameSync(noCat, away);
  await restart(chosen5);
  await until(() => im() && !!im().err && !im().reading);
  const gone = [text(main()), JSON.stringify(im().ch), (entry() || { im: {} }).im.mark];
  fs.renameSync(away, noCat);
  await restart(entry());
  await read();
  check(/The file is no longer at /.test(gone[0]) && gone[1] === JSON.stringify(chosen5.im.ch) && gone[2] === chosen5.im.mark
    && JSON.stringify(im().ch) === JSON.stringify(chosen5.im.ch) && !page().includes(CHANGED_SAID),
    "ip58 a file gone is said, its choices wait, and they are applied again only to the same contents: " + JSON.stringify([gone[1], im() && im().ch]));

  const rewrite = (hour) => fs.writeFileSync(noCat, csvOf([["Title", "Category", "Text"], ["Gangway", "Boarding", "The gangway opens at " + hour + "."],
    ["Lifts", "", "The lifts run all night."]]));
  rewrite("ten");
  await restart(entry());
  await read();
  const shown = [page().includes(CHANGED_SAID)];
  await restart(entry());
  await read();
  shown.push(page().includes(CHANGED_SAID));
  wipe();
  home.doc.heard.filter((h) => h.type === "change").forEach((h) => h.fn({ target: { value: "", getAttribute: (a) => (a === "data-im" ? "col" : a === "data-h" ? "Category" : null) } }));
  await read();
  shown.push(/im-lede/.test(page()), page().includes(CHANGED_SAID));
  const bare = entry();
  bare.im.ch = {};
  rewrite("noon");
  await restart(bare);
  await read();
  shown.push(/im-lede/.test(page()), page().includes(CHANGED_SAID), entry().im.mark !== bare.im.mark);
  check(JSON.stringify(shown) === "[true,true,true,false,true,false,true]",
    "ip63 the sentence stays over a restart and leaves at the next choice, and a changed file with none made says nothing: " + JSON.stringify(shown));

  const written = [];
  api.editorsKept = async (l) => { written.push(JSON.stringify(l)); return { kept: true }; };
  P.__get("edKept.go([])");
  act("im-match", { "data-v": "new" });
  P.__get("leaveWindow")({ preventDefault() {} });
  const sentAtClose = written.slice();
  delete api.editorsKept;
  P.__get("edKept.hold()");
  check(sentAtClose.length === 1 && /"match":"new"/.test(sentAtClose[0]),
    "ip59 a choice made just before a quit is written before the window goes: " + JSON.stringify(sentAtClose).slice(0, 120));

    /* Another folder's file of the same name: the same bytes, then other ones. */
    const elsewhere = path.join(SCRATCH, "elsewhere"), copy = path.join(SCRATCH, "copy");
    fs.mkdirSync(elsewhere); fs.mkdirSync(copy);
    const take = async (f) => { picked = f; wipe(); act("im-pick"); await until(() => im() && (im().file === f || im().src === f) && !im().going); await read(); };
    const choose = async (what, value) => {
      home.doc.heard.filter((h) => h.type === "change").forEach((h) => h.fn({ target: { value, getAttribute: (a) => (a === "data-im" ? what : a === "data-h" ? "Category" : null) } }));
      await read();
    };
    const remembered = async (first, between, choiceOf) => {
      const same = path.join(copy, path.basename(first)), changed = path.join(elsewhere, path.basename(first));
      fs.copyFileSync(first, same);
      fs.writeFileSync(changed, fs.readFileSync(first, "utf8").replace(/nine|half past/g, "ten"));
      await take(first);
      await choose(...choiceOf);
      const made = JSON.stringify(im().ch);
      await take(between);
      await restart(entry());
      await read();
      await take(same);
      const kept = [JSON.stringify(im().ch), page().includes(CHANGED_SAID)];
      await take(between);
      await take(changed);
      return { made, kept, other: [JSON.stringify(im().ch), page().includes(CHANGED_SAID)] };
    };
    const rota = path.join(SCRATCH, "rota.csv"), notes = path.join(SCRATCH, "notes.txt");
    fs.writeFileSync(rota, csvOf([["Title", "Category", "Text"], ["Gate", "Boarding", "The gate shuts at nine."], ["Deck", "", "The deck is open."]]));
    fs.writeFileSync(notes, "Gate\nThe gate shuts at half past.\n\nDeck\nThe deck is open.\n");
    const table = await remembered(rota, csv, ["col", ""]);
    check(table.made !== "{}" && table.kept[0] === table.made && !table.kept[1] && table.other[0] === "{}" && table.other[1],
      "ip60 a table's choices are laid over a file of its name with the same contents, never over other ones, which is said: " + JSON.stringify(table));
    const words = await remembered(notes, csv, ["lang", "pl"]);
    check(words.made === '{"lang":"pl"}' && words.kept[0] === words.made && !words.kept[1] && words.other[0] === "{}" && words.other[1],
      "ip61 and so are a text file's: " + JSON.stringify(words));

    const two = (await S.newProject(root, "Pier notes", [{ code: "en", name: "English" }])).dir;
    P.landOn(await wire(S.openProject(two)));
    act("import");
    typeIn("Parking\nParking is free for two hours.");
    const both = JSON.parse(JSON.stringify(P.__get("editorsAsideNow()") || [])).filter((x) => x.im);
    P.__get("imForget")(dir); P.__get("imForget")(two);
    await P.__get("openDir(" + JSON.stringify(dir) + ")");
    St.section = "cards"; St.tabs.splice(St.tabs.findIndex((t) => t.dir === two), 1); P.paint();
    await P.__get("editorsBack(" + JSON.stringify(both) + ")");
    await read();
    const first = [St.open.dir === dir, St.section, !!im() && !!im().R];
    await P.__get("openDir(" + JSON.stringify(two) + ")");
    await read();
    check(both.length === 2 && JSON.stringify(first) === '[true,"import",true]' && St.section === "import" && /Parking is free/.test(im().text),
      "ip62 two catalogs with an import each have both back, each on its page: " + JSON.stringify([both.length, first, St.section]));
    P.__get("imForget")(two);
    await P.__get("openDir(" + JSON.stringify(dir) + ")");
    St.tabs.splice(St.tabs.findIndex((t) => t.dir === two), 1);
    P.paint();
  }

  /* A Polish table into a catalog whose first language is English: both replies are filed as Polish. */
  const poles = path.join(SCRATCH, "poles.csv");
  fs.writeFileSync(poles, "Title,Text\nZgubiony bagaż,Szukamy bagażu i odpiszemy jeszcze dzisiaj wieczorem.\nBilet,Bilet zachowuje ważność przez cały rok.\n");
  act("im-cancel");
  picked = poles;
  St.section = "cards"; P.paint();
  act("import");
  act("im-pick");
  await read();
  const wasLangs = St.open.draft.langs;
  St.open.draft.langs = [{ code: "en" }, { code: "pl" }];
  im().memo.lang = true;
  P.paint();
  const askSeg = main().split('role="radiogroup"').find((s2) => s2.includes('data-act="im-lang"')) || "";
  const askedOn = (/class="on"[^>]*data-v="(\w+)"/.exec(askSeg) || [])[1];
  const listedAs = (/<option value="body\.(\w+)" selected/.exec(main()) || [])[1];
  St.open.draft.langs = wasLangs;
  check(askedOn === "pl" && listedAs === "pl", "ip55 the question and the column list name the language the replies were filed under: "
    + JSON.stringify([askedOn, listedAs, im().R.primary]));
  act("im-cancel");

  await beforeACatalog();
  await legPasted();
  await legRetired();

  process.stdout.write("\nimport-page  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  if (asserted !== EXPECTED) { process.stderr.write("import-page  expected " + EXPECTED + " assertions, ran " + asserted + "\n"); failed++; }
  copyPlants({ root: ROOT, self: SELF, label: "import-page", onlyVar: "IMPORT_PAGE_ONLY", check, skip,
    plants: [{ mark: "paste-cells", leg: "ip64", rel: "ui/import-page.js", line: "    void all;" },
      { mark: "lettered", leg: "ip67", rel: "src/paste.mjs", line: "  void letter;" },
      { mark: "retired-told", leg: "ip65", rel: "src/reading.mjs", line: "      if (!changes.length) { same.push(Object.assign(at(i), { id: hit.id, title: say })); return; }" },
      { mark: "retired-review", leg: "ip66", rel: "ui/app.js", line: "      const gone = false;" }] });
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "import-page");
  process.exit(failed ? 1 : 0);
}

/* ---- before there is a catalog --------------------------------------------------------------------------------------- */
async function beforeACatalog() {
  const root = path.join(SCRATCH, "bare-projects"), work = path.join(SCRATCH, "bare-work");
  const rows = path.join(SCRATCH, "rota_list-autumn.csv");
  fs.writeFileSync(rows, csvOf([["Title", "Category", "Text"], ["Gangway", "Boarding", "The gangway opens at nine."],
    ["Ramp", "Vehicles", "The ramp takes cars only."]]));
  const asked = [];
  let dropped = rows;
  const api = {
    projects: async () => wire(S.listProjects(root)),
    newFolder: async (name) => wire(S.catalogFolder(root, name)),
    open: (d) => wire(S.openProject(d)),
    importRead: (file, ch, into) => wire(S.importRead(root, file, ch, into)),
    importSend: (file, ch, into, fp, ids, name) => wire(S.importSend(root, file, ch, into, fp, ids, name)),
    importPaste: (words, cut, name, old) => wire(S.writeCut(words, cut, name, work, old)),
    importPick: async () => { asked.push("import"); return { error: null, file: rows }; },
    bringPick: async () => { asked.push("bring"); return { error: null, file: null, kind: "" }; },
    importDropped: async () => ({ error: null, file: dropped }),
    proposals: async () => ({ error: "stand-in" }),
  };
  const home = loadPage({ api, uiLang: "en" });
  const P = home.page, St = P.S;
  P.S.host = { tour: { offered: true }, langs: S.builtLangs() };
  Object.assign(St, { screen: "projects", home: "overview", projects: [], root, rootMissing: true });
  P.paint();
  const main = () => P.__get('document.querySelector("#main")').innerHTML;
  const im = () => P.__get('S.imps[""]');
  const read = () => until(() => im() && im().R && !im().pending && !im().reading && !im().busy && !im().going);
  const hear = (type, e) => home.doc.heard.filter((h) => h.type === type).forEach((h) => h.fn(Object.assign({ preventDefault() {} }, e)));
  const target = () => ({ closest: () => null, getAttribute: () => null });
  const paste = (words) => hear("paste", { target: target(), clipboardData: { getData: (k) => (k === "text/plain" ? words : "") } });
  const drop = () => hear("drop", { target: target(), dataTransfer: { types: ["Files"], files: [{ name: path.basename(dropped) }] } });
  const typeName = (value) => hear("input", { target: Object.assign(target(), { id: "imName", value }) });
  const nothing = () => !fs.existsSync(root);
  const made = () => (fs.existsSync(root) ? fs.readdirSync(root).sort() : []);

  await P.ACTS.bring();
  const page = main();
  check(St.home === "import" && !asked.length && /id="imName" value="Team replies"/.test(page) && /Catalog name/.test(page)
    && /before anything is saved\./.test(page) && nothing(),
    "ip44 the first answer opens the Import page with no dialog, the new catalog's name field, and nothing on disk: " + JSON.stringify([St.home, asked]));

  P.ACTS["im-cancel"]();
  paste("Parking\nParking is free for two hours.\n\nSeats\nSeats can be chosen at booking.\n");
  await read();
  const before = !!im() && im().text.length > 0 && im().R.replies.length;
  P.ACTS["im-cancel"]();
  const cancelled = !im() && St.home === "overview" && nothing();
  paste("Parking\nParking is free for two hours.\n");
  await read();
  check(before === 2 && cancelled && St.home === "import" && /Parking is free/.test(im().text) && nothing(),
    "ip45 a paste on the question starts the import with it, and Cancel leaves the disk and the lists as they were: " + JSON.stringify([before, cancelled]));
  P.ACTS["im-cancel"]();

  St.home = "overview"; P.paint();
  drop();
  await read();
  check(St.home === "import" && !!im() && im().base === "rota_list-autumn.csv" && im().name === "Rota list autumn" && im().R.replies.length === 2 && nothing(),
    "ip46 a file dropped on the question starts its import, the catalog named from the file's name: " + JSON.stringify(im() && [im().base, im().name]));

  /* ---- a name already used ------------------------------------------------------------------------------------ */
  fs.mkdirSync(path.join(root, "Rota list autumn"), { recursive: true });
  P.ACTS["im-cancel"]();
  St.home = "overview"; P.paint();
  drop();
  await read();
  const proposed = im().name;
  typeName("Rota list autumn");
  await P.ACTS["im-send"]();
  await until(() => im() && !im().busy && !!im().err);
  check(proposed === "Rota list autumn 2" && /there is already a folder at/i.test(im().err) && made().join() === "Rota list autumn"
    && !fs.readdirSync(path.join(root, "Rota list autumn")).length && im().R.replies.length === 2,
    "ip47 a used name is numbered when proposed, and typed it is refused at Save, nothing made and the replies still on the page: "
    + JSON.stringify([proposed, im() && im().err, made()]));
  fs.rmSync(root, { recursive: true, force: true });

  /* ---- a disk that refuses, and an open that fails ------------------------------------------------------------ */
  const full = () => Object.assign(new Error("ENOSPC: no space left on device"), { code: "ENOSPC" });
  const real = { write: fs.writeFileSync, open: fs.openSync, read: fs.readFileSync };
  let hit = 0;
  const half = (p) => /[\\/]\.importing-[^\\/]+[\\/].*project\.json/.test(String(p));
  fs.writeFileSync = (p, ...a) => { if (half(p)) { hit++; throw full(); } return real.write(p, ...a); };
  fs.openSync = (p, ...a) => { if (half(p)) { hit++; throw full(); } return real.open(p, ...a); };
  try { await P.ACTS["im-send"](); await until(() => im() && !im().busy && !!im().err); }
  finally { fs.writeFileSync = real.write; fs.openSync = real.open; }
  const refused = !!im() && !!im().err && im().R.replies.length === 2;
  check(hit > 0 && refused && nothing(), "ip48 a disk that refuses half way leaves nothing, not the catalogs folder it had to make, and the replies stay on the page: "
    + JSON.stringify([hit, made()]));

  const final = path.join(root, String(im().name));
  let shut = 0;
  const busy = (read) => (p, ...a) => { if (String(p).startsWith(final + path.sep)) { shut++; throw Object.assign(new Error("EBUSY: resource busy"), { code: "EBUSY", path: String(p) }); } return read(p, ...a); };
  fs.readFileSync = busy(real.read);
  fs.openSync = busy(real.open);
  try { await P.ACTS["im-send"](); await until(() => !im() || (!im().busy && !!im().err)); }
  finally { fs.readFileSync = real.read; fs.openSync = real.open; }
  check(shut > 0 && !!im() && !!im().err && nothing(), "ip49 a catalog made whose opening then fails goes again, so none is left behind: " + JSON.stringify([shut, made()]));

  /* ---- an unsaved import is work ------------------------------------------------------------------------------ */
  typeName("Harbour rota");
  const kept = JSON.parse(JSON.stringify(P.__get("editorsAsideNow()") || [])).find((x) => x.im);
  const asks = P.__get("edsClear(null, 'signout', 'signout')");
  P.__get("imForget")("");
  St.home = "overview"; P.paint();
  if (kept) P.__get("imGiveBack")(kept);
  P.paint();
  await read();
  check(!!kept && kept.im.file === rows && asks === true && St.home === "import" && !!im() && im().name === "Harbour rota"
    && im().R.replies.length === 2,
    "ip50 an import of a table with no catalog is kept and given back with its name on its page, and Sign out asks nothing: "
    + JSON.stringify([kept && [kept.im.file, kept.im.name], im() && im().name]));

  const enter = () => hear("keydown", { key: "Enter", target: Object.assign(target(), { id: "imName" }) });
  enter();
  await until(() => !im());
  const list = S.listProjects(root).projects;
  const open = list.length === 1 ? await S.openProject(list[0].dir) : null;
  check(!!open && list[0].name === "Harbour rota" && path.basename(list[0].dir) === "Harbour rota" && open.counts.cards === 2 && St.screen === "project"
    && made().join() === "Harbour rota",
    "ip51 Enter in the name makes the catalog with every reply, under the name typed, and opens it: " + JSON.stringify(list.map((p) => [p.name, p.counts])));

  /* English replies read in a Polish Studio: the category they have not got is said in the page's language. */
  const pl = loadPage({ api, uiLang: "pl" });
  pl.page.S.host = { tour: { offered: true }, langs: S.builtLangs() };
  Object.assign(pl.page.S, { screen: "projects", home: "overview", projects: [], root: path.join(SCRATCH, "bare-polish"), rootMissing: true });
  pl.page.paint();
  pl.doc.heard.filter((h) => h.type === "paste").forEach((h) => h.fn({ preventDefault() {}, target: target(), clipboardData: { getData: () => "Parking\nParking is free for two hours.\n" } }));
  const got = () => pl.page.__get('S.imps[""]');
  await until(() => got() && got().R && !got().pending && !got().reading && !got().busy);
  pl.page.paint();
  const shown = text(pl.node("#imVl").innerHTML).replace(/\u00a0/g, " ");
  check(got().R.replies.length === 1 && /Bez kategorii/.test(shown) && !/No category/.test(shown),
    "ip52 in Polish a reply with no category of its own is said to be \"Bez kategorii\", whatever language the reply is in: " + shown.slice(0, 160));
  const marked = () => (/<a class="ra on"[^>]*data-act="bring"/.test(pl.node("#rail").innerHTML) ? "bring" : /class="ra on"/.test(pl.node("#rail").innerHTML) ? "other" : "");
  const during = marked();
  pl.page.ACTS["im-cancel"]();
  check(during === "bring" && marked() === "", "ip53 the left panel marks Import replies… while the import with no catalog is open, and no longer after Cancel: "
    + JSON.stringify([during, marked()]));
}

main(process.argv.slice(2)).catch((e) => {
  process.stderr.write("import-page  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
