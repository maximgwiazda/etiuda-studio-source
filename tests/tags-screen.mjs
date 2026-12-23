/* THE INTENTS AND THE CATEGORIES, EDITED ON THE SCREEN, AGAINST THE SAME CATALOG BUILT BY HAND.
 *
 *     node tests/tags-screen.mjs [--keep]
 *
 * THE ORACLE IS A SECOND IMPLEMENTATION, not src/studio.mjs's opinion of itself. The five acts
 * the screen performs - add, rename, reorder, delete, and a category's delete that is refused - are
 * applied a second time in this file, to the same starting catalog, by hand: the id comes from
 * the PINNED format's own `tagId`, the hash from its own `contentHash`, and the file is written
 * by the one JSON writer this repository has. The claim is then byte equality between the two
 * files, which is the same claim tests/import-screen.mjs and tests/review-screen.mjs hold their
 * screens to. A leg that called the module the screen calls and compared the answers would be
 * asserting that a function equals itself.
 *
 * THE SECOND ORACLE IS THE PINNED ENGINE'S OWN READER. Byte equality with a hand-built file says
 * the two agree; it does not say either is a catalog a desk would load. So the edited draft goes
 * through the pinned `loadCatalog` and `lintCatalog`, and the ORDER is read back out of the
 * runtime shape the engine maps it into - because the runtime links an intent by POSITION, so
 * "moved one place up on the screen" is only true if the engine's own arrays say so.
 *
 * THE ID IS THE THING MOST WORTH MEASURING HERE. A rename that moved the id would be invisible
 * on the screen and catastrophic on a desk: every card's link and every desk's personal layer is
 * keyed by it (engine item 340). So the id is read before and after the rename, and it is also
 * held against `tagId` of the ORIGINAL name rather than merely against itself, which is what
 * says it was minted once from the name it was made with.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { openStudio } from "./shell-door.mjs";
import { windowWall } from "./window-wall.mjs";
import * as Engine from "../src/engine.mjs";
import { json, PROJECT_FILE, DRAFT_FILE } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { pressWhen, settleOn } from "./press.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "tags-screen");
const ID = "tagscreen-catalog";
const NAME = "Tags, EN and PL";

/* The names the acts use. Invented words, so that nothing in this file can collide with a word
   the interface itself paints and be read as agreement when it is a coincidence. */
const NEW_INTENT = "Ondrave plasule";
const RENAMED_EN = "Ondrave plasib";
const RENAMED_PL = "Widuma tosork";
const THROWAWAY = "Sarnesk kelbun";

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sha = p => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex").slice(0, 16);

/* ---- the catalog both sides start from -------------------------------------------------------
 *
 * Built here rather than imported from a CSV so that every link in it is known to this file:
 * three intents, two categories, four cards, and the cards point at the tags in a pattern the
 * assertions below name one by one. Both languages on every card, because the pinned lint
 * demands Polish on a card whatever the catalog's langs say. */
function startingCatalog(F) {
  const shelves = ["Greeting", "Refunds"].map(n =>
    ({ id: F.tagId(n), kind: "shelf", label: { en: n, pl: n + " PL" } }));
  const requests = ["Asked twice", "Baggage", "Cancelled"].map(n =>
    ({ id: F.tagId(n), kind: "request", clause: { en: n, pl: n + " PL" } }));
  const cards = [
    { id: "c-one", shelf: shelves[0].id, requests: [requests[0].id] },
    { id: "c-two", shelf: shelves[0].id, requests: [requests[0].id, requests[1].id] },
    { id: "c-three", shelf: shelves[1].id, requests: [requests[2].id] },
    { id: "c-four", shelf: shelves[1].id },
  ].map((c, i) => Object.assign(c, {
    bodyShape: "plain",
    title: { en: "Card " + (i + 1), pl: "Karta " + (i + 1) },
    body: { en: "Widuma tosork sarnesk plasib " + (i + 1) + ".",
            pl: "Widuma tosork sarnesk plasib " + (i + 1) + "." },
  }));
  const cat = {
    format: F.FORMAT, kind: F.KIND, id: ID, name: NAME, rev: 0,
    langs: [{ code: "en", label: "EN" }, { code: "pl", label: "PL" }],
    commentLang: "en", tags: shelves.concat(requests), cards, minEngine: "2.0.0",
  };
  cat.hash = F.contentHash(cat);
  return cat;
}

function plant(root, folder, catalog) {
  const dir = path.join(root, folder);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, DRAFT_FILE), json(catalog), "utf8");
  fs.writeFileSync(path.join(dir, PROJECT_FILE),
    json({ id: catalog.id, name: catalog.name, rev: 0, edition: "", draft: DRAFT_FILE,
           folder: null }), "utf8");
  return dir;
}

/* ---- the same five acts, by hand -------------------------------------------------------------
 *
 * The second implementation. It knows nothing of src/studio.mjs: it appends a tag whose id is
 * the pinned format's slug of the name it was made with, sets the two clause languages, swaps
 * the last two request SLOTS of the tags array (which is the file's own order and therefore the
 * runtime's), adds and removes a throwaway so that its absence is proved rather than assumed,
 * and rehashes with the engine's own function.
 */
function byHand(F, start) {
  const cat = JSON.parse(JSON.stringify(start));
  const id = F.tagId(NEW_INTENT);
  cat.tags.push({ id, kind: "request", clause: { en: RENAMED_EN, pl: RENAMED_PL } });
  /* The throwaway is added and deleted, so the hand-built file simply never carries it. That is
     what the screen's half has to end up agreeing with. */
  const slots = cat.tags.map((t, i) => (t.kind === "request" ? i : -1)).filter(i => i >= 0);
  const a = slots[slots.length - 1], b = slots[slots.length - 2];
  const keep = cat.tags[a]; cat.tags[a] = cat.tags[b]; cat.tags[b] = keep;
  delete cat.hash; delete cat.sig;
  cat.hash = F.contentHash(cat);
  return cat;
}

/* COUNTS:PREDICATES
   Members that must be there, in order where the order is the claim.
   One more member still passes. A missing member is named. A floor stays
   where a scanner that saw nothing would otherwise pass. */
function missingMembers(seen, required, ordered) {
  const have = (seen || []).map(s => String(s));
  if (!ordered) return required.filter(name => have.indexOf(String(name)) < 0);
  let from = 0;
  const missing = [];
  for (const name of required) {
    const at = have.indexOf(String(name), from);
    if (at < 0) missing.push(name);
    else from = at + 1;
  }
  return missing;
}

/* The Scenarios list's heads: the name, the comment action in the language shown, the count of replies. */
const TAG_HEADS = ["Scenario", "Replies"];
const TAG_LANGS = ["Scenario", "In the internal comment"];
function tagHeadsHeld(heads) {
  const list = (heads || []).map(s => String(s));
  const missing = missingMembers(list, TAG_HEADS, true);
  const cardsAt = list.indexOf("Replies");
  const before = (cardsAt < 0 ? list : list.slice(0, cardsAt)).filter(s => s !== "");
  if (before.length !== TAG_LANGS.length || before.some((s, i) => s !== TAG_LANGS[i])) {
    before.forEach(s => { if (TAG_LANGS.indexOf(s) < 0) missing.push(s); });
    TAG_LANGS.forEach(s => { if (before.indexOf(s) < 0) missing.push(s); });
  }
  if (list.length < TAG_HEADS.length) missing.push("columns under " + TAG_HEADS.length);
  return { ok: missing.length === 0, missing };
}
/* COUNTS:END */

async function main(argv) {
  windowWall("tests/tags-screen.mjs"); /* the wall first: before any scratch, plant or licence */
  const keep = argv.indexOf("--keep") >= 0;
  clearScratch(SCRATCH);
  const projects = path.join(SCRATCH, "projects");
  fs.mkdirSync(projects, { recursive: true });
  const F = await Engine.format();
  const start = startingCatalog(F);
  const dir = plant(projects, ID, start);
  const draftAt = path.join(dir, DRAFT_FILE);
  const before = fs.readFileSync(draftAt);

  const studio = await openStudio("tests/tags-screen.mjs", { words: true,
    projects, userDataDir: path.join(SCRATCH, "ud"),
  });

  let idAfterRename = "", refusal = null, catRefusal = "";
  let orderOnScreen = [];
  try {
    const page = studio.page;
    const press = async (sel, ms) => {
      await pressWhen(page, sel, { who: "tests/tags-screen.mjs" });
      await sleep(ms || 350);
    };
    const type = async (sel, v) => {
      await page.evaluate((s, value) => {
        const e = document.querySelector(s);
        if (!e) throw new Error("nothing at " + s);
        e.value = value; e.dispatchEvent(new Event("input", { bubbles: true }));
      }, sel, v);
      await sleep(150);
    };
    const state = async (js) => JSON.parse(await page.evaluate("JSON.stringify(" + js + ")"));
    /* a scenario reads by its name in its row, or by the clause where it has none; what is typed goes in its editor, which the row's pencil opens */
    const CLAUSES = 'Array.from(document.querySelectorAll("#main .reg tr.pick .t-title")).map(e => e.textContent.trim())';
    const ROW_IDS = 'Array.from(document.querySelectorAll("#main .reg tr.pick")).map(e => e.getAttribute("data-id"))';
    const ROWS = 'document.querySelectorAll("#main .reg tr.pick").length';
    /* one act of a row's menu, the row's right click first */
    const menuAct = async (id, word) => {
      await page.evaluate((id) => { const r = document.querySelector('#main .reg tr.pick[data-id="' + id + '"]'), b = r.getBoundingClientRect();
        r.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2, clientX: b.left + 120, clientY: b.top + b.height / 2 })); }, id);
      await settleOn(page, '!!document.querySelector("#ctxMenu:not([hidden]) .mi")', { bound: 30000 });
      await page.evaluate((w) => Array.from(document.querySelectorAll("#ctxMenu .mi")).find((b) => b.textContent.trim().startsWith(w)).click(), word);
      await sleep(500);
    };
    const IN_FRONT = (l) => '.edw.ed-front input[data-tw="text"][data-l="' + l + '"]';

    /* From the Library (board 982 E, 2026-11-11): Overview shows a catalog only once it has been opened, so a planted one is
       opened from there. */
    await press('#rail [data-act="home"][data-v="library"]', 400);
    await press('[data-act="open"][data-dir="' + dir.replace(/\\/g, "\\\\") + '"]', 900);
    await press('[data-act="section"][data-v="intents"]', 500);
    await settleOn(page, '(window.STUDIO_READY || {}).screen === "intents"', { bound: 30000 });

    const first = await state(`{
      rows: document.querySelectorAll("#main tbody tr, #main table tr").length,
      heads: Array.from(document.querySelectorAll("#main th")).map(e => e.textContent),
      fields: ${CLAUSES},
      h1: (document.querySelector("#main h1") || {}).textContent || "",
      add: (document.querySelector('[data-act="tag-new"]') || {}).textContent || "",
    }`);
    check(first.h1 === "Scenarios" && first.add === "New scenario"
      && first.fields.join("|") === "Asked twice|Baggage|Cancelled",
      "1a the Scenarios section lists the three scenarios as rows, under the rail's own word: "
      + JSON.stringify(first.fields));
    const heads1 = tagHeadsHeld(first.heads);
    check(heads1.ok,
      "1b the name and the comment action, the count of replies beside them"
      + (heads1.missing.length ? ", missing " + heads1.missing.join(", ") : "")
      + ": " + JSON.stringify(first.heads));

    /* ---- the delete that takes a scenario off its replies, and its Undo ------------------------- */
    const usedId = F.tagId("Asked twice");
    await menuAct(usedId, "Delete");
    await settleOn(page, ROWS + ' === 2', { bound: 30000 });
    const gone = JSON.parse(fs.readFileSync(draftAt, "utf8"));
    refusal = await state('(document.querySelector("#undo:not([hidden])") || {}).textContent || ""');
    check(!gone.tags.some((t) => t.id === usedId) && !gone.cards.some((c) => (c.requests || []).indexOf(usedId) >= 0),
      "2a an intent two cards point at is deleted, and is off both of them on disk");
    await press('#undo [data-act="card-undo"]', 600);
    await settleOn(page, ROWS + ' === 3', { bound: 30000 });
    check(Buffer.compare(before, fs.readFileSync(draftAt)) === 0, "2b its Undo puts the draft on disk back byte for byte");

    /* ---- add, rename in both languages, move ------------------------------------------------- */
    /* MOVED (a window leg, not run when it was moved). Was: New intent opened a cover of one field,
       #newTag, and its press was do-tag-new. Now it opens the intent window in new mode: the name this leg types is the intent's Clause, the field the old cover's one field stood for, #tw-text-en, and
       the press is Create, tw-create. The file the screen writes is the same bytes, so 5a's oracle is unchanged.
       MOVED AGAIN (board 1018, G; a window leg, not run when it was moved). Was: the window stood in the cover, so its refusal was
       read from #dlg and "no cover left" was #scrim hidden. Now it stands in the editors' host: the refusal is read from
       #edw-intent, and "nothing left up" is the host hidden. */
    await press('[data-act="tag-new"]', 450);
    /* A refused name stays in its field to be corrected (sense pass item 14). */
    await type("#tw-text-en", "?");
    await press('[data-act="tw-create"]', 600);
    await settleOn(page, '((document.querySelector("#edw-intent [data-err]") || {}).textContent || "").length > 0', { bound: 30000 });
    const kept = await state(`{ v: (document.querySelector("#tw-text-en") || {}).value,
      said: (document.querySelector("#edw-intent [data-err]") || {}).textContent || "" }`);
    check(kept.v === "?" && kept.said.length > 0,
      "3z a refused name is still in its field beside the refusal: " + JSON.stringify(kept));
    await type("#tw-text-en", NEW_INTENT);
    await press('[data-act="tw-create"]', 800);
    await settleOn(page, ROWS + ' === 4', { bound: 30000 });
    const added = await state(`{
      fields: ${CLAUSES},
      ids: ${ROW_IDS},
      rail: (document.querySelector('#rail a[data-v="intents"] .num') || {}).textContent || "",
      /* MOVED (board 1018): the editors' host stands open while any window does (the card Jump opened stays), so "nothing
         left up" is the old cover hidden and no window still in new mode. Was: #scrim and #eds both hidden. */
      cover: !document.querySelector("#scrim").hidden || !!document.querySelector('#eds .edw:not([hidden]) [data-act="tw-create"]'),   /* a closed window stays in the page, hidden */
      /* what stands in the host, for the sentence below: each window's key, kind and whether it is in new mode */
      wins: Array.from(document.querySelectorAll("#eds .edw")).map(w => (w.id || "?") + ":" + (w.getAttribute("data-kind") || "")
        + (w.querySelector('[data-act="tw-create"]') ? ":new" : "") + (w.hidden ? ":hidden" : "")),
    }`);
    idAfterRename = added.ids[added.ids.length - 1];
    check(!added.cover && added.fields.length === 4 && added.rail === "4",
      "3a the new intent lands at the foot of the list and the rail's count follows it (rail "
      + added.rail + ", " + added.fields.length + " rows, cover " + added.cover + ", windows " + JSON.stringify(added.wins) + ")");
    check(added.ids[3] === F.tagId(NEW_INTENT),
      "3b with the id the pinned format's own tagId gives its name: " + added.ids[3]);

    /* MOVED (the language segment lost Both and All): one language shows at a time, so each field is typed and read while
       its own language shows. Was: both read at once.
       MOVED AGAIN (the owner's notes of 16 December): the rename is typed in the scenario's editor, English then the Polish tab,
       and Done closes it; the table's row is read after. Was: the row's own field, under the page's language segment.
       MOVED (an editor holds its typing until Save): Save writes both languages; was Done, which the window no longer has. */
    await press('#main [data-act="tw-open"][data-id="' + added.ids[3] + '"]', 500);
    await settleOn(page, '!!document.querySelector(' + JSON.stringify(IN_FRONT("en")) + ')', { bound: 30000 });
    await type(IN_FRONT("en"), RENAMED_EN);
    await sleep(700);
    await press('.edw.ed-front [data-act="tw-tab"][data-v="pl"]', 450);
    await settleOn(page, '!!document.querySelector(' + JSON.stringify(IN_FRONT("pl")) + ')', { bound: 30000 });
    await type(IN_FRONT("pl"), RENAMED_PL);
    await sleep(900);
    const plSide = await state(`(document.querySelector(${JSON.stringify(IN_FRONT("pl"))}) || {}).value || ""`);
    await press('.edw.ed-front [data-act="tw-save"]', 600);
    await press('[data-act="lang"][data-v="en"]', 450);
    await settleOn(page, CLAUSES + '[3] === ' + JSON.stringify(RENAMED_EN), { bound: 30000 });
    const renamed = await state(`{
      ids: ${ROW_IDS},
      en: ${CLAUSES}[3] || "",
    }`);
    renamed.pl = plSide;
    check(renamed.en === RENAMED_EN && renamed.pl === RENAMED_PL
      && renamed.ids[3] === F.tagId(NEW_INTENT),
      "3c renamed in both languages and the id is still the one minted from the name it was"
      + " made with, " + JSON.stringify(F.tagId(NEW_INTENT)) + ", not "
      + JSON.stringify(F.tagId(RENAMED_EN)));

    /* the first scenario's Move up is off with its reason */
    await page.evaluate((id) => { const r = document.querySelector('#main .reg tr.pick[data-id="' + id + '"]'), b = r.getBoundingClientRect();
      r.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2, clientX: b.left + 120, clientY: b.top + b.height / 2 })); }, usedId);
    await settleOn(page, '!!document.querySelector("#ctxMenu:not([hidden]) .mi")', { bound: 30000 });
    const up = await state('Array.from(document.querySelectorAll("#ctxMenu .mi")).filter((b) => /^Move up/.test(b.textContent.trim())).map((b) => [b.disabled, b.title])');
    await page.keyboard.press("Escape"); await sleep(200);
    check(up.length === 1 && up[0][0] === true && up[0][1] === "The first scenario", "3d1 the first scenario's Move up is off, and says why: " + JSON.stringify(up));

    await menuAct(added.ids[3], "Move up");
    await settleOn(page, CLAUSES + '.indexOf(' + JSON.stringify(RENAMED_EN) + ') === 2', { bound: 30000 });
    orderOnScreen = await state(CLAUSES);
    check(orderOnScreen.join("|") === "Asked twice|Baggage|" + RENAMED_EN + "|Cancelled",
      "3d one press of Move up moves it one place among the intents: "
      + JSON.stringify(orderOnScreen));

    /* ---- one added and deleted, so that delete is proved rather than assumed ------------------ */
    await press('[data-act="tag-new"]', 450);
    await type("#tw-text-en", THROWAWAY);
    await press('[data-act="tw-create"]', 800);
    await settleOn(page, ROWS + ' === 5', { bound: 30000 });
    const five = await state(ROWS);
    await menuAct(F.tagId(THROWAWAY), "Delete");
    await settleOn(page, ROWS + ' === 4', { bound: 30000 });
    const four = await state(`{
      n: ${ROWS},
      rail: (document.querySelector('#rail a[data-v="intents"] .num') || {}).textContent || "",
    }`);
    check(five === 5 && four.n === 4 && four.rail === "4",
      "3e an intent nothing points at is deleted on the press (" + five + " intents, then "
      + four.n + ", rail " + four.rail + ")");

    /* ---- the categories, and the engine's own sentence ---------------------------------------- */
    /* they stand in Replies; a category is deleted from its row's menu */
    await press('[data-act="section"][data-v="cards"]', 500);
    await page.evaluate((id) => { const r = document.querySelector('#main .reg tr.cat[data-id="' + id + '"]'), b = r.getBoundingClientRect();
      r.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2, clientX: b.left + 120, clientY: b.top + b.height / 2 })); }, F.tagId("Greeting"));
    await settleOn(page, '!!document.querySelector("#ctxMenu:not([hidden]) .mi")', { bound: 30000 });
    await page.evaluate(() => { Array.from(document.querySelectorAll("#ctxMenu .mi")).find((b) => /^Delete/.test(b.textContent.trim())).click(); });
    await settleOn(page, '((document.querySelector("#main .rw-refused .dashed") || {}).textContent || "").trim() !== ""', { bound: 30000 });
    const cat = await state(`{
      note: (document.querySelector("#main .rw-refused .dashed") || {}).textContent || "",
      stands: !!document.querySelector('#main .reg tr.cat[data-id="${F.tagId("Greeting")}"]'),
    }`);
    await press('#main [data-act="cat-refused-select"]', 500);
    cat.cards = (await state(`{ of: Array.from(document.querySelectorAll('#main .reg tr.sel td.t-title')).map(e => e.textContent) }`)).of;
    catRefusal = cat.note;
    check(cat.stands && cat.cards.join("|") === "Card 1|Card 2",
      "4a a category two replies sit in is refused and stays, and one press selects them: "
      + JSON.stringify(cat.cards));
    check(/The category “Greeting” holds 2 replies\. Move or delete them first\./.test(cat.note),
      "4b in the engine's own sentence for that refusal: " + JSON.stringify(cat.note));
  } finally {
    await studio.shut();
  }
  await sleep(400);

  /* ---- the two files ---------------------------------------------------------------------- */

  const want = path.join(SCRATCH, "by-hand.json");
  fs.writeFileSync(want, json(byHand(F, start)), "utf8");
  const a = sha(want), b = sha(draftAt);
  check(a === b, "5a the draft the screen wrote and the catalog built by hand from the pinned"
    + " format are the same file, sha256 " + a + " against " + b);

  const onDisk = JSON.parse(fs.readFileSync(draftAt, "utf8"));
  const bare = Object.assign({}, onDisk); delete bare.hash; delete bare.sig;
  check(onDisk.hash === F.contentHash(bare),
    "5b carrying the engine's own content hash over what it holds (" + onDisk.hash + ")");
  check(!(onDisk.tags || []).some(t => t.id === F.tagId(THROWAWAY)),
    "5c and no trace of the intent that was added and deleted again");

  /* ---- the pinned engine reads it, and the ORDER is the engine's own ------------------------- */

  const { loadCatalog, lintCatalog } = Engine.lint();
  let read = null, err = null;
  try { read = loadCatalog(draftAt); } catch (e) { err = e; }
  check(!!read && !err, "6a the pinned engine's own loadCatalog reads the edited draft"
    + (err ? ": " + err.message : ""));
  const l = lintCatalog(read);
  check(l.errors.length === 0 && l.warnings.length === 0,
    "6b and its lint is silent on it: " + l.errors.length + " error(s), "
    + l.warnings.length + " warning(s)"
    + (l.errors.length ? " " + JSON.stringify(l.errors) : "")
    + (l.warnings.length ? " " + JSON.stringify(l.warnings) : ""));

  /* THE RUNTIME LINKS AN INTENT BY POSITION, so this is the assertion that says the arrow moved
     anything at all: the engine's own mapping of the file, not the file's own order. */
  check(read.intents.en.join("|") === "Asked twice|Baggage|" + RENAMED_EN + "|Cancelled",
    "6c the engine maps the file to intents in the order the screen shows them: "
    + JSON.stringify(read.intents.en));
  check(read.intents.pl[2] === RENAMED_PL && read.intentIds[2] === F.tagId(NEW_INTENT),
    "6d with the Polish clause and the original id index-aligned beside it ("
    + read.intentIds[2] + ")");
  /* A card links by index in the runtime shape, so a move that had not carried the links with it
     would show here as a card pointing at the wrong intent. */
  const two = read.cards.find(c => c.id === "c-two");
  check(two.intents.join(",") === "0,1",
    "6e and the card that points at the first two intents still points at those two ("
    + JSON.stringify(two.intents) + ")");

  /* ---- what the refusals said --------------------------------------------------------------- */

  check(/Deleted “Asked twice”\. Replies no longer linked to it:[\s\u00a0]2\./.test(refusal),
    "7a the line beside the Undo names the scenario and counts the replies it came off: " + JSON.stringify(refusal));
  check(/^The category “Greeting” holds 2[ \u00a0]replies\. /.test(catRefusal),
    "7b the category refusal names the category and counts its replies: " + JSON.stringify(catRefusal));

  if (!keep) dropScratch(SCRATCH, "tags-screen");
  process.stdout.write("tags-screen  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write("tags-screen  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
