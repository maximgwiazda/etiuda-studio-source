/* THE REPLIES BLOCK (author-alternatives-and-steps-not-authorable, the Studio batch of 2026-10-12).
 *
 *     node tests/replies-block.mjs
 *
 *   rb1  saveCard's `replies` writes alternatives with the pinned engine's markers, a label where one is given, and a blank
 *        line inside a reply as one line break; the lint finds nothing, and the pinned desk reader reads back every reply
 *        and label in each language as written (the test architect's read, C4)
 *   rb2  steps take no label and open each reply with [step], lint clean and read back the same; one reply joins the
 *        replies at a blank line and keeps the blank lines inside them (C3)
 *   rb3  a language with no reply written is left out of the body, and speaks the primary
 *   rb4  the editor shows a shaped card as its replies, the shown languages side by side, a label box on an alternative,
 *        no marker anywhere and no plain text box; with the engine's module not here yet it shows the plain boxes
 *   rb5  Add, Remove and Move up change the rows and save the whole block, in order
 *   rb6  the shape is chosen in place: to one reply joins the texts; from one, its text is the first reply
 *   rb7  a blank line typed in a reply is said, and saved as one line break; so are a run of space-only lines and a line
 *        holding only a non-breaking space, by v2Mark's own split, and the desk reads one reply (C2)
 *   rb9  an empty reply in a language that has others is named by Studio's lint as an error, since the desk reader drops it
 *        and moves every later reply up, and the editor says so under its box (C1)
 *   rb10 a reply of one text refuses a marker line from the editor's Save, a new reply and a model's draft, with the line named and
 *        nothing written, the draft still waiting; any other line in brackets is text; and the catalog written opens in the pinned engine
 *   rb11 so do Replace, a restored text, an accepted proposal and an import, naming the reply; a catalog that already holds such a line
 *        opens, Checks names the reply, and its other fields can be saved; a catalog file's cover names a line in brackets that divides nothing
 *   rb8  every leg ran
 *
 * Invented words. Node only, no window; how it looks is the vendor's eye.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import * as Engine from "../src/engine.mjs";
import { loadPage } from "./page-stand-in.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXPECTED = 11;
let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}

/* THE DESK'S OWN READ, sliced from the pinned engine and run unchanged (the template is the test architect's round-trip probe):
   catalog-v2.js's catalogFromV2, then card-model.js's parts() and altLabelAt() over each language's body column. */
const MODS = path.join(ROOT, "engine", "pinned", "src", "modules");
const CV2src = fs.readFileSync(path.join(MODS, "catalog-v2.js"), "utf8");
const CM = fs.readFileSync(path.join(MODS, "card-model.js"), "utf8");
const sliceFn = (src, name) => { const i = src.indexOf("function " + name + "("); if (i < 0) throw new Error("card-model.js has no " + name);
  return src.slice(i, src.indexOf("\n}", i) + 2); };
async function deskReader() {
  const CV2 = await import("data:text/javascript;base64," + Buffer.from(CV2src).toString("base64"));
  const fieldKey = (field, l) => (field === "body" ? (l === "en" ? "en" : l === "pl" ? "pl" : "body:" + l) : "");
  const D = new Function("v2PartText", "v2AltLabel", "cardFieldKey", "REWORDED",
    sliceFn(CM, "cardText") + "\n" + sliceFn(CM, "parts") + "\n" + sliceFn(CM, "altLabelAt") + "\n" + sliceFn(CM, "splitPartsRaw")
    + "\nreturn { parts, altLabelAt, cardText };")(CV2.v2PartText, CV2.v2AltLabel, fieldKey, new Map());
  return (dir, id, langs) => {
    const draft = JSON.parse(fs.readFileSync(path.join(dir, "draft.json"), "utf8"));
    const m = (CV2.catalogFromV2(draft).cards || []).find((x) => x.id === id);
    const out = {};
    for (const l of langs) if (D.cardText(m, "body", l)) {
      const ps = D.parts(m, l);
      out[l] = ps.map((p, i) => [p, D.altLabelAt(m, l, i)]);
    }
    return JSON.stringify(out);
  };
}

/* rb10, rb11: no road puts a marker line into a reply of one text. */
async function markerLines(LAB, P) {
  const root = path.join(LAB, "marks"), made = await S.newProject(root, "Marks", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]), dir = made.dir;
  const at = path.join(dir, "draft.json"), bytes = () => fs.readFileSync(at, "utf8"), cardOf = (id) => JSON.parse(bytes()).cards.find((c) => c.id === id);
  const shelf = (await S.addTag(dir, "shelf", { en: "General", pl: "Ogolne" })).tag.id;
  const id = (await S.addCard(dir, shelf, "Widuma tosork", "Sarnesk kelbun.")).card.id;
  /* What an act answers where it is refused, and whether the draft stayed as it was, byte for byte. */
  const tried = async (act) => { const was = bytes(); let said = null; try { const r = await act(); said = r && r.ok === false ? r.said : null; } catch (e) { said = e && e.said || { frame: String(e && e.message) }; }
    return said ? { frame: said.frame, line: (said.vars || {}).LINE, title: (said.vars || {}).TITLE, same: bytes() === was } : null; };
  const HERE = "The line {LINE} marks a step or an alternative, and this reply is a single text. Change or remove that line.";
  const would = "In the reply “{TITLE}”, the line {LINE} would mark a step or an alternative, but that reply is a single text.";
  const THERE = { replace: "Nothing was replaced. " + would + " Change the replacement text, or leave that reply out.",
    restore: "Nothing was restored. " + would, edition: "Nothing was restored. " + would,
    sheet: "Nothing was imported. " + would + " Change or remove that line in the spreadsheet, then import it again.",
    import: "The catalog was not created. " + would + " Change or remove that line in the file, then import it again.", paste: "The catalog was not created. " + would + " Change or remove that line in the text, then import it again.", file: "The catalog was not created. " + would,
    proposal: would + " The proposal is still waiting.", proposals: would + " The proposals are still waiting." };
  const here = (r, line) => !!r && r.frame === HERE && r.line === line && r.same;
  const there = (r, k, line, title) => !!r && r.frame === THERE[k] && r.line === line && r.title === title && r.same;

  const one = { text: { en: "Ondrave.\n[alt: by post]\nTosork." } };
  const saves = { body: await tried(() => S.saveCard(dir, id, { body: { en: "Ondrave.\n  [step]  \nTosork." } })),
    block: await tried(() => S.saveCard(dir, id, { replies: { shape: "plain", blocks: [one] } })),
    made: await tried(() => S.addCard(dir, shelf, "Second", "[step]\nOndrave.")) };
  const language = (await S.modelDraftKeep(dir, { job: "language", card: id, lang: "pl", fields: { title: { pl: "Widuma" }, body: { pl: "Raz.\n[step]\nDwa." } }, service: "s", model: "m" })).draft;
  const situation = (await S.modelDraftKeep(dir, { job: "situation", fields: { title: { en: "Third" }, body: { en: "One.\n[alt]\nTwo." }, shelf, requests: [] }, service: "s", model: "m" })).draft;
  const drafted = { language: await tried(() => S.modelDraftAccept(dir, language.id, {})), situation: await tried(() => S.modelDraftAccept(dir, situation.id, {})) };
  const waiting = (await S.modelDrafts(dir)).drafts.length;
  const opens = () => { const ec = path.join(LAB, "written.ec"); fs.copyFileSync(at, ec); try { Engine.lint().loadCatalog(ec); return true; } catch (e) { return String(e && e.message); } };
  await S.saveCard(dir, id, { body: { en: "Ondrave.\n[Order number]\nTosork." } });
  const mended = await S.modelDraftAccept(dir, language.id, { langs: ["pl"], titles: ["Widuma"], bodies: ["Raz.\n[Numer]\nDwa."] }).then(() => true, (e) => String(e && e.message));
  const kept = cardOf(id).body, opened = opens();
  check(here(saves.body, "[step]") && here(saves.block, "[alt: by post]") && here(saves.made, "[step]") && here(drafted.language, "[step]") && here(drafted.situation, "[alt]") && waiting === 2
        && mended === true && kept.en === "Ondrave.\n[Order number]\nTosork." && kept.pl === "Raz.\n[Numer]\nDwa." && opened === true,
    "rb10 a reply of one text refuses a marker line from Save, a new reply and a model's draft, which waits still, the line named and nothing written; another line in brackets is text, and the catalog opens in the pinned engine: "
    + JSON.stringify({ saves, drafted, waiting, mended, opened }));

  const title = "Widuma tosork", F = await Engine.format(), write = (p, doc) => { fs.mkdirSync(path.dirname(p), { recursive: true }); delete doc.hash; delete doc.sig; doc.hash = F.contentHash(doc); fs.writeFileSync(p, JSON.stringify(doc, null, 1)); return p; };
  const other = (en, shape) => { const doc = JSON.parse(bytes()), c = doc.cards.find((x) => x.id === id); c.body = Object.assign({}, c.body, { en }); if (shape) c.bodyShape = shape; return doc; };
  const replace = { find: "[Order number]", replace: "[step]" };
  const roads = { replace: await tried(() => S.replacePlaces(dir, replace, [id])) };
  write(path.join(dir, "archive", "2020-01-01", "catalog.ec"), other("[step]\nOld."));
  roads.restore = await tried(() => S.restoreText(dir, id, "2020-01-01"));
  roads.edition = await tried(() => S.restoreEdition(dir, "2020-01-01"));
  const sheet = path.join(LAB, "sheet.csv");
  fs.writeFileSync(sheet, "id,title_en,body_en,category\n" + id + ',Widuma tosork,"Hello.\n[step]\nBye.",General\n');
  const planned = await S.sheetPlan(dir, sheet);
  roads.sheet = await tried(() => S.sheetLand(dir, sheet, planned.fingerprint));
  const inbox = write(path.join(dir, "inbox", "sent.ec"), other("New.\n[step]\nMore."));
  roads.proposal = await tried(() => S.decideProposal(dir, inbox, { ["card:" + id + ":body.en"]: "accept" }, "Desk"));
  const two = other("New.\n[step]\nMore."); two.cards.find((c) => c.id === id).body.pl = "Nowe.";
  const inbox2 = write(path.join(dir, "inbox", "sent-two.ec"), two);
  roads.proposals = await tried(() => S.decideProposal(dir, inbox2, { ["card:" + id + ":body.en"]: "accept", ["card:" + id + ":body.pl"]: "accept" }, "Desk"));
  /* Review puts "Not saved." before it, so there the sentence opens with a capital and says the decision can be made again. */
  const inReview = ["proposal", "proposals"].map((k) => P.__get("stkRefusedLine")({ said: { frame: (roads[k] || {}).frame || "", vars: { TITLE: title, LINE: "[step]" } } }).replace(/\u00a0/g, " "));
  const said = ["The proposal is", "The proposals are"].every((s, i) => inReview[i] === "Not saved. In the reply “" + title + "”, the line [step] would mark a step or an alternative, but that reply is a single text. " + s + " still waiting. The decision can be made again.");
  /* Refused, each waits as it did. */
  const queue = (await S.reviewCounts(dir)).files;
  const csv = path.join(LAB, "pile.csv");
  fs.writeFileSync(csv, 'title,body,category\nWiduma tosork,"Hello.\n[step]\nBye.",General\nOther,Plain.,General\n');
  const folders = fs.readdirSync(root).join();
  roads.import = await tried(() => S.importLand(root, csv));
  roads.paste = await tried(() => S.importLand(root, S.writePaste("Widuma tosork\nHello.\n[step]\nBye.", "", LAB).file, { Title: "title.en", Text: "body.en" }));
  const whole = other("Hello.\n[step]\nBye."); whole.id = "c-whole"; whole.cards.forEach((c) => { if (c.id === id) c.title = { en: " ", pl: "Widuma" }; });
  const bad = write(path.join(LAB, "whole.ec"), whole);
  roads.file = await tried(() => S.upgradeLand(root, bad, "Whole"));
  const refused = Object.keys(roads).every((k) => there(roads[k], k, "[step]", k === "file" ? "Widuma" : title)) && queue === 3 && fs.readdirSync(root).join() === folders;
  /* Already held: written past every road, as an earlier version left it. */
  write(at, other("Held.\n[step]\nText."));
  const back = await S.openProject(dir).then((r) => !!r && !r.damaged, (e) => String(e && e.message));
  const finding = ((await S.lintProject(dir)).rows || []).filter((r) => r.severity === "error" && r.card === id && r.where === title && /bodyShape is plain and the text carries 1 marker/.test(r.what)).length;
  const titled = await S.saveCard(dir, id, { title: { en: title + " two" } }).then((r) => r.card.body.en, (e) => String(e && e.message)), typed = await tried(() => S.saveCard(dir, id, { body: { en: "Held still.\n[step]\nText." } }));
  const file = write(path.join(LAB, "brackets.ec"), other("[step]\nOne.\n[stpe]\nTwo.\n[Number]", "steps"));
  const doc = JSON.parse(fs.readFileSync(file, "utf8")); doc.id = "c-brackets"; doc.cards.forEach((c) => { if (c.id === id) c.body = { en: c.body.en }; }); write(file, doc);
  P.S.up = await S.upgradePlan(root, file);
  const cover = P.__get("upgradeCoverHtml")().replace(/\u00a0/g, " ");
  const noted = !P.S.up.problems.length && cover.includes("In the reply “" + title + " two”, the line [stpe] is in square brackets but does not mark a step or an alternative, so it will be shown as text. Other such lines: 1.");
  P.S.up = null;
  check(refused && said && back === true && finding === 1 && titled === "Held.\n[step]\nText." && here(typed, "[step]") && noted,
    "rb11 Replace, a restored text, a proposal and an import refuse it too, naming the reply; one already held opens, Checks names it and its title still saves; a catalog file's cover names a line in brackets that divides nothing: "
    + JSON.stringify({ roads, queue, refused, inReview, back, finding, titled, typed, noted }));
}

async function main() {
  const readBack = await deskReader();
  const LAB = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-replies-"));
  const made = await S.newProject(path.join(LAB, "projects"), "Text", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const dir = made.dir;
  const shelf = (await S.addTag(dir, "shelf", { en: "General", pl: "Ogolne" })).tag.id;
  const id = (await S.addCard(dir, shelf, "Widuma tosork", "Sarnesk kelbun.")).card.id;
  await S.saveCard(dir, id, { title: { pl: "Widuma po polsku" } });

  const errorsOf = async () => ((await S.lintProject(dir)).rows || []).filter((r) => r.card === id && r.severity === "error");
  const a = await S.saveCard(dir, id, { replies: { shape: "alts", blocks: [
    { label: { en: "Short", pl: "Krótko" }, text: { en: "Ondrave one.", pl: "Ondrave jeden." } },
    { label: {}, text: { en: "Ondrave two.\n\nStill two.", pl: "Ondrave dwa." } }] } });
  const mine = await errorsOf(), back1 = readBack(dir, id, ["en", "pl"]);
  check(a.card.bodyShape === "alts" && a.card.body.en === "[alt:Short]\nOndrave one.\n\n[alt]\nOndrave two.\nStill two."
        && a.card.body.pl === "[alt:Krótko]\nOndrave jeden.\n\n[alt]\nOndrave dwa." && mine.length === 0
        && back1 === JSON.stringify({ en: [["Ondrave one.", "Short"], ["Ondrave two.\nStill two.", ""]], pl: [["Ondrave jeden.", "Krótko"], ["Ondrave dwa.", ""]] }),
    "rb1 alternatives are written with the engine's markers, the labels and a blank line as one break; the lint finds"
    + " nothing and the desk reads back every reply and label as written: " + back1 + " errors " + mine.length);

  const st = await S.saveCard(dir, id, { replies: { shape: "steps", blocks: [
    { label: { en: "Ignored" }, text: { en: "Step one.", pl: "Krok jeden." } }, { label: {}, text: { en: "Step two.", pl: "Krok dwa." } }] } })
    .catch((e) => ({ card: { body: {}, refused: String(e && e.message) } }));
  const stErrors = (await errorsOf()).length, back2 = readBack(dir, id, ["en", "pl"]);
  const pl = await S.saveCard(dir, id, { replies: { shape: "plain", blocks: [
    { label: {}, text: { en: "First.\n\nStill first.", pl: "Pierwszy." } }, { label: {}, text: { en: "Second.", pl: "" } }] } });
  check(st.card.body.en === "[step]\nStep one.\n\n[step]\nStep two." && st.card.bodyShape === "steps" && stErrors === 0
        && back2 === JSON.stringify({ en: [["Step one.", ""], ["Step two.", ""]], pl: [["Krok jeden.", ""], ["Krok dwa.", ""]] })
        && pl.card.bodyShape === "plain" && pl.card.body.en === "First.\n\nStill first.\n\nSecond." && pl.card.body.pl === "Pierwszy.",
    "rb2 steps take no label and open each reply with [step], lint clean and read back the same; one reply joins the"
    + " replies at a blank line and keeps those inside them: " + JSON.stringify([st.card.body.en, stErrors, back2, pl.card.body.en]));

  const only = await S.saveCard(dir, id, { replies: { shape: "alts", blocks: [
    { label: {}, text: { en: "Only English.", pl: "" } }, { label: {}, text: { en: "Again English.", pl: "" } }] } });
  check(!("pl" in only.card.body) && only.card.body.en === "[alt]\nOnly English.\n\n[alt]\nAgain English.",
    "rb3 a language with no reply written is left out of the body: " + JSON.stringify(Object.keys(only.card.body)));

  /* the page, over a card shaped as rb1 left it, the engine's module handed in as it would arrive */
  await S.saveCard(dir, id, { replies: { shape: "alts", blocks: [
    { label: { en: "Short" }, text: { en: "Ondrave one.", pl: "Ondrave jeden." } },
    { label: {}, text: { en: "Ondrave two.", pl: "Ondrave dwa." } }] } });
  const src = fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "catalog-v2.js"), "utf8");
  const CV2 = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"));
  const saved = [];
  const api = { saveCard: async (d, cid, patch) => { saved.push(JSON.parse(JSON.stringify(patch))); return JSON.parse(JSON.stringify(Object.assign({ error: null }, await S.saveCard(d, cid, patch)))); } };
  const { page: P } = loadPage({ api, uiLang: "en" });
  const open = await S.openProject(dir);
  Object.assign(P.S, { open, screen: "project", section: "cards", lang: "both", sel: id });
  const ed = () => String(P.__get("editorHtml")(P.cardById(id)));
  const before = ed();
  P.__set("CV2", CV2);
  const html = ed();
  const rows = (html.match(/class="rp-row"/g) || []).length, boxes = (html.match(/data-rp="\d"/g) || []).length;
  check(rows === 2 && boxes === 4 && /data-rp-label="0" data-l="en"[^>]*value="Short"/.test(html) && !/\[alt/.test(html)
        && !/data-f="body"/.test(html) && /data-f="body"/.test(before) && !/rp-row/.test(before),
    "rb4 a shaped card shows its two replies, each in both languages with a label box, no marker and no plain box; before the"
    + " engine's module arrives it shows the plain boxes: " + JSON.stringify({ rows, boxes }));

  const el = (attrs) => ({ getAttribute: (k) => (k in attrs ? attrs[k] : null) });
  await P.ACTS["rp-add"]();
  await P.ACTS["rp-up"](el({ "data-i": "1" }));
  await P.ACTS["rp-remove"](el({ "data-i": "2" }));
  await P.flush();
  const last = (saved[saved.length - 1] || {}).replies || {};
  check(last.shape === "alts" && (last.blocks || []).map((b) => b.text.en || "").join("|") === "Ondrave two.|Ondrave one."
        && last.blocks[1].label.en === "Short",
    "rb5 Add, Move up and Remove change the rows and save the whole block in its new order: "
    + JSON.stringify((last.blocks || []).map((b) => b.text.en)));

  saved.length = 0;
  await P.ACTS["rp-shape"](el({ "data-v": "plain" }));
  await P.flush();
  const plainSaved = (saved[saved.length - 1] || {}).replies || {};
  const plainBody = (JSON.parse(fs.readFileSync(path.join(dir, "draft.json"), "utf8")).cards.find((x) => x.id === id).body || {}).en;
  const c = P.cardById(id);
  const plainEd = ed();
  P.S.rp = null;
  c.body = { en: "One body.", pl: "Jedno." }; c.bodyShape = "plain";
  await P.ACTS["rp-shape"](el({ "data-v": "steps" }));
  await P.flush();
  const stepsSaved = (saved[saved.length - 1] || {}).replies || {};
  const written = JSON.parse(fs.readFileSync(path.join(dir, "draft.json"), "utf8")).cards.find((x) => x.id === id);
  check(plainSaved.shape === "plain" && plainSaved.blocks.length === 1 && plainSaved.blocks[0].text.en === "Ondrave two.\n\nOndrave one."
        && /data-f="body"/.test(plainEd) && stepsSaved.shape === "steps" && stepsSaved.blocks.length === 1
        && stepsSaved.blocks[0].text.en === "One body." && written.bodyShape === "steps" && plainBody === "Ondrave two.\n\nOndrave one.",
    "rb6 to one reply joins the texts and gives back the plain box; from one, its text is the first step: "
    + JSON.stringify([plainSaved.shape, stepsSaved.shape]));

  /* typing leaves the block holding what was typed until its save comes back: that state, with a blank line typed */
  const cardNow = P.cardById(id), r = P.repliesOf ? P.repliesOf(cardNow) : P.__get("repliesOf")(cardNow);
  r.blocks[0].text = Object.assign({}, r.blocks[0].text, { en: "Line one.\n\nLine two." });
  r.from = cardNow.body;
  const typed = ed();
  r.blocks[0].text = Object.assign({}, r.blocks[0].text, { en: "Line one.\nLine two." });
  const runs = [];
  for (const t of ["Line one.\n \n \nLine two.", "Line one.\n\u00a0\nLine two."]) {
    r.blocks[0].text = Object.assign({}, r.blocks[0].text, { en: t });
    runs.push(/class="n rp-warn">A blank line/.test(ed()));
  }
  r.blocks[0].text = Object.assign({}, r.blocks[0].text, { en: "Line one.\nLine two." });
  await S.saveCard(dir, id, { replies: { shape: "alts", blocks: [
    { label: {}, text: { en: "Run one.\n \n \nStill one.", pl: "Jeden.\n\u00a0\nNadal jeden." } }, { label: {}, text: { en: "Two.", pl: "Dwa." } }] } });
  const back7 = readBack(dir, id, ["en", "pl"]);
  check(/class="n rp-warn">A blank line would split this text in two/.test(typed) && !/rp-warn/.test(ed()) && runs.join() === "true,true"
        && back7 === JSON.stringify({ en: [["Run one.\nStill one.", ""], ["Two.", ""]], pl: [["Jeden.\nNadal jeden.", ""], ["Dwa.", ""]] }),
    "rb7 a blank line typed in a reply is said under it, and so are space-only and non-breaking-space lines; each is saved"
    + " as one break and the desk reads one reply: " + JSON.stringify(runs) + " " + back7);

  /* rb9: an empty first reply in Polish, which the desk would drop */
  await S.saveCard(dir, id, { replies: { shape: "steps", blocks: [
    { label: {}, text: { en: "Step one.", pl: "" } }, { label: {}, text: { en: "Step two.", pl: "Krok dwa." } }] } });
  const gapErrors = (await errorsOf()).map((x) => String(x.why || ""));
  const back9 = readBack(dir, id, ["pl"]);
  const cardGap = P.cardById(id);
  Object.assign(cardGap, JSON.parse(fs.readFileSync(path.join(dir, "draft.json"), "utf8")).cards.find((x) => x.id === id));
  P.S.rp = null;
  const gapEd = ed();
  check(gapErrors.some((w) => /reply 1 is empty in PL, so the desks skip it and every later reply moves up a place/.test(w))
        && back9 === JSON.stringify({ pl: [["Krok dwa.", ""]] })
        && (gapEd.match(/rp-gap/g) || []).length === 1 && /Empty here, so the desks skip it in PL/.test(gapEd),
    "rb9 an empty reply in a language that has others is an error in Studio's lint, which the desk's own read shows is right"
    + " (it reads " + back9 + "), and the editor says so under that box alone");

  await markerLines(LAB, P);

  check(asserted === EXPECTED - 1, "rb8 every leg ran: " + (asserted + 1) + " of " + EXPECTED);
}

main().then(() => {
  console.log("#counts checks=" + asserted + " failed=" + failed + " expected=" + EXPECTED);
  console.log(failed ? "RESULT: FAIL " + failed + " failed" : "RESULT: ok " + asserted + " check(s)");
  process.exit(failed ? 1 : 0);
}, (e) => { console.log("  FAIL " + (e && e.stack || e)); console.log("RESULT: FAIL the leg did not complete"); process.exit(1); });
