/* The same, as the page paints it (board 834, step 6, C07): node tests/card-life-page.mjs [--keep]. The page's own code runs on
 * tests/page-stand-in.mjs against the real verbs and a real project; every leg reads markup and files, never layout, and
 * the Archive's table is held by its own markup. It reads no git history: the byte for byte hold against the tree
 * before this build was retired, and the constant
 * and import it left were removed when the tree came to be published without its history. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { DRAFT_FILE, ARCHIVE, CATALOG_IN_ARCHIVE, publishFull, editionsIn } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { buildProject } from "./card-life-fixture.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { pageLine } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
/* The string table's pairs (ui/lang.js, its PL block): a settled sentence is found by its key, whole or by its opening words,
   and its Polish read beside it, so a change of wording needs no second copy here. */
const TABLE = (() => {
  const t = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8"), a = t.indexOf("const PL = {"), b = t.indexOf("const PL_FEW = {");
  return new Map([...t.slice(a, b).matchAll(/^ {4}("(?:[^"\\\n]|\\.)*"):\s*\n?\s*("(?:[^"\\]|\\.)*")/gm)].map((m) => [JSON.parse(m[1]), JSON.parse(m[2])]));
})();
const tableSaid = (start, vars) => {
  const k = TABLE.has(start) ? [start] : [...TABLE.keys()].filter((x) => x.startsWith(start));
  if (k.length !== 1) throw new Error("tests/card-life-page.mjs: " + k.length + " keys of the table open with " + JSON.stringify(start));
  const fill = (t) => Object.keys(vars || {}).reduce((a, n) => a.split("{" + n + "}").join(vars[n]), t);
  return { en: fill(k[0]), pl: fill(TABLE.get(k[0])) };
};
const SCRATCH = path.join(ROOT, "scratch", "card-life-page");
const EXPECTED = 61;
const NB = String.fromCharCode(160);
/* An edition's date as the page says it: day, month and, in another year, the year, joined by no-break spaces; dayT reads it as text() does. */
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY = (ed) => { const [y, m, d] = String(ed).slice(0, 10).split("-").map(Number); return d + NB + MON[m - 1] + (y !== new Date().getFullYear() ? NB + y : ""); };
const dayT = (ed) => DAY(ed).replace(/\u00a0/g, " ");
const DAYRE = "\\d+ \\w+(?: \\d{4})?";

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const sha = (p) => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const draftAt = (dir) => path.join(dir, DRAFT_FILE);
const draftOf = (dir) => JSON.parse(fs.readFileSync(draftAt(dir), "utf8"));
function treeHash(dir) {
  const out = [];
  const walk = (d) => fs.readdirSync(d).sort().forEach(n => {
    const p = path.join(d, n);
    if (fs.statSync(p).isDirectory()) walk(p); else out.push(path.relative(dir, p) + " " + sha(p));
  });
  walk(dir);
  return out.join("\n");
}
/** The shell's own wrapping of a verb: `error: null` on success, `{error, said, disk}` on a throw. */
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const text = (html) => String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").replace(/&middot;/g, "·").trim();
const count = (html, needle) => String(html).split(needle).length - 1;

function apiOver(dir) {
  const calls = [];
  const api = {};
  for (const k of ["retireCard", "restoreCard", "undoDelete", "cardHistory", "restoreText",
    "diffCardEditions", "deleteCard", "duplicateCard", "addCard", "saveCard", "diffEditions", "restoreEdition", "undoBulk"]) {
    api[k] = (...a) => { calls.push(k); return wire(S[k](...a)); };
  }
  api.calls = calls;
  return api;
}

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const { dir, ids, published } = await buildProject(root);
  const archiveBefore = treeHash(path.join(dir, ARCHIVE));
  const cardsOnDisk = () => draftOf(dir).cards;

  const api = apiOver(dir);
  const home = loadPage({ api, uiLang: "en" });
  const P = home.page;
  const open = await wire(S.openProject(dir));
  Object.assign(P.S, { open, screen: "project", section: "cards", lang: "en" });
  const mainHtml = () => home.node("#main").innerHTML;
  /* the table the page built last: its rows are the markup rowHtml wrote, in order */
  const rowsOf = () => (home.sandbox.__tables.slice(-1)[0] || {}).__rows || [];

  /* ---- 1. THE FILTER ------------------------------------------------------------------------- */

  P.paint();
  /* the switch sits in the Replies heading (viewBar), beside the page's name */
  const bar = P.viewBar();
  const nums = (html) => [...String(html).matchAll(/data-v="(\w+)"[^>]*>[A-Za-z]+(?: | )(\d+)</g)].reduce((o, m) => { o[m[1]] = +m[2]; return o; }, {});
  const onDisk = cardsOnDisk();
  const retiredOnDisk = onDisk.filter(c => c.retired).length;
  check(JSON.stringify(nums(bar)) === JSON.stringify({ active: onDisk.length - retiredOnDisk, retired: retiredOnDisk, all: onDisk.length })
        && retiredOnDisk === 1,
    "pg1a markup: the table's filter reads Active, Retired and All, and Active is the cards on disk minus the"
    + " retired ones: " + JSON.stringify(nums(bar)) + " against " + onDisk.length + " cards, " + retiredOnDisk + " retired");
  check(/class="on" role="radio" aria-checked="true" data-act="card-view" data-v="active"/.test(bar),
    "pg1b markup: the table opens on Active, set through the page's one door for a chosen segment");
  check(rowsOf().length === 3 && rowsOf().every(r => !/ ret"/.test(r)),
    "pg1c markup: on Active the table lists the three cards that are not retired, none of them marked");
  P.S.cardView = "retired"; P.paintCards();
  check(rowsOf().length === 1 && / ret"[^>]* data-act="row-pick"/.test(rowsOf()[0]) && /class="st">retired</.test(rowsOf()[0]),
    "pg1d markup: on Retired the one retired card, its row marked and wearing the retired chip");
  P.S.cardView = "all"; P.paintCards();
  check(rowsOf().length === 4 && rowsOf().filter(r => / ret"[^>]* data-act="row-pick"/.test(r)).length === 1,
    "pg1e markup: on All the four cards, the retired one in its place and the only one marked");
  P.S.cardView = "active";

  /* ---- 2. THE EDITOR OF A RETIRED CARD ------------------------------------------------------- */

  const charlie = P.cardById(ids.charlie), bravo = P.cardById(ids.bravo);
  P.S.sel = ids.charlie;
  let ed = P.editorHtml(charlie);
  /* MOVED (board 1018, piece H): the editor's heading is the card window's head, edHead. Was: "the editor of a retired card opens
     with the dashed box and a Restore button, and its heading wears the chip". */
  check(/id="retiredBox"/.test(ed) && /data-act="card-restore"/.test(ed)
        && /^Charlie<span class="chip ret">retired<\/span>/.test(P.edHead(charlie)),
    "pg2a markup: the editor of a retired card opens with the dashed box and a Restore button, and the window's head wears the chip");
  check(!/retiredBox/.test(P.editorHtml(bravo)) && !/chip ret/.test(P.editorHtml(bravo)),
    "pg2b CONTROL: the editor of a card that is not retired has neither");
  check(text(P.retBox(charlie)) === "Restore",
    "pg2c until the history has answered the box says nothing about an edition, only the way back: "
    + JSON.stringify(text(P.retBox(charlie))));
  await P.histFor(ids.charlie);
  await sleep(40);
  const said = text(P.retBox(charlie));
  check(said.indexOf(dayT(published[13])) === "Retired in rev 13 (".length && new RegExp("^Retired in rev 13 \\(" + dayT(published[13]) + "\\)\\. The desks keep it out of sight, together with its stars, own edits and counts, until it is restored\\. Restore$").test(said),
    "pg2d markup: once the history has answered, the box names the rev that retired it and its dated edition (board 902): " + JSON.stringify(said));
  const acts = P.cardActs(charlie), actsB = P.cardActs(bravo);
  const order = (h) => ["card-dup", "card-retire", "card-restore", "card-del"].map(a => [h.indexOf('data-act="' + a + '"'), a]).filter(x => x[0] >= 0).sort((a, b) => a[0] - b[0]).map(x => x[1]).join();
  /* MOVED (board 1018, piece H): the acts are the card window's foot, in order. Was: "the acts are Duplicate, Retire,
     Delete card on an active card, and Restore takes Retire's place on a retired one". */
  check(order(acts) === "card-dup,card-restore" && order(actsB) === "card-dup,card-retire",
    "pg2e markup: the acts are Duplicate, Retire on an active card, the window's foot in the sheet's order, and Restore"
    + " takes Retire's place on a retired one: " + order(actsB) + " / " + order(acts));

  /* ---- 3. RETIRE AND RESTORE, PRESSED --------------------------------------------------------- */

  P.S.sel = ids.bravo; P.S.cardView = "active";
  const before = JSON.stringify(cardsOnDisk().filter(c => c.id !== ids.bravo));
  await P.ACTS["card-retire"]();
  const diskBravo = cardsOnDisk().find(c => c.id === ids.bravo);
  check(diskBravo.retired === true && P.cardById(ids.bravo).retired === true
        && JSON.stringify(cardsOnDisk().filter(c => c.id !== ids.bravo)) === before
        && api.calls.indexOf("retireCard") >= 0,
    "pg3a pressing Retire sets the flag on the file and on the page's card, and on no other card");
  const nums2 = nums(P.viewBar());
  check(nums2.active === cardsOnDisk().filter(c => !c.retired).length && nums2.retired === 2 && nums2.all === 4,
    "pg3b markup: the filter now reads " + JSON.stringify(nums2) + ", Active still the cards on disk minus the retired");
  check(!rowsOf().some(r => r.indexOf('data-id="' + ids.bravo + '"') >= 0),
    "pg3c markup: on Active the card that was just retired has left the table, and its editor stays open: "
    + /id="cardEditor"/.test(mainHtml()));
  await P.histFor(ids.bravo); await sleep(40);
  check(/^Retired in this draft\./.test(text(P.retBox(P.cardById(ids.bravo)))),
    "pg3d markup: a card retired in the draft and in no edition says so, and not that an edition retired it: "
    + JSON.stringify(text(P.retBox(P.cardById(ids.bravo))).slice(0, 60)));
  await P.ACTS["card-restore"]();
  check(!("retired" in cardsOnDisk().find(c => c.id === ids.bravo)) && !P.cardById(ids.bravo).retired
        && nums(P.viewBar()).active === 3,
    "pg3e pressing Restore takes the flag off the file and the page, and the filter reads three active again");

  /* ---- 4. DELETE, THE BAR AND UNDO ----------------------------------------------------------- */

  const fresh4 = await wire(S.addCard(dir, open.draft.tags[0].id, "Bravo, shorter", "Unpublished body."));
  P.S.open.draft.cards.push(fresh4.card);
  const bytes0 = fs.readFileSync(draftAt(dir));
  const at0 = cardsOnDisk().findIndex(c => c.id === fresh4.card.id);
  P.S.sel = fresh4.card.id;
  await P.ACTS["card-del"]();
  check(P.S.undo && P.S.undo.title === "Bravo, shorter" && !P.cardById(fresh4.card.id)
        && cardsOnDisk().every(c => c.id !== fresh4.card.id),
    "pg4a pressing Delete card removes the card from the file and the page and opens the undo state with its title");
  const bar4 = home.node("#undo");
  check(bar4.hidden === false && /Deleted the reply “Bravo, shorter”\./.test(text(bar4.innerHTML))
        && /data-act="card-undo"/.test(bar4.innerHTML) && />Ctrl\+Z</.test(bar4.innerHTML),
    "pg4b markup: the bar at the foot says what was deleted, offers Undo and names the key: " + JSON.stringify(text(bar4.innerHTML)));
  await P.ACTS["card-undo"]();
  check(Buffer.compare(fs.readFileSync(draftAt(dir)), bytes0) === 0 && P.S.undo === null && bar4.hidden === true
        && P.S.open.draft.cards.findIndex(c => c.id === fresh4.card.id) === at0 && P.S.sel === fresh4.card.id,
    "pg4c pressing Undo: the draft is byte for byte what it was, the card is back at its place on the page"
    + " and selected, and the bar has gone");
  await P.ACTS["card-del"]();
  const bytes1 = fs.readFileSync(draftAt(dir));
  P.S.sel = ids.delta;
  P.queueSave(ids.delta, { note: { en: "typed after the delete" } });
  check(P.S.undo === null && home.node("#undo").hidden === true,
    "pg4d the bar goes at the next change: the first keystroke of an edit (queueSave) closes it, before it is saved");
  await P.flush();
  check(Buffer.compare(fs.readFileSync(draftAt(dir)), bytes1) !== 0,
    "pg4e CONTROL: that edit did change the draft, which is what Undo would have had to refuse");
  P.S.undo = { title: "x", dir: "another" }; P.paintUndo();
  check(home.node("#undo").hidden === true,
    "pg4f CONTROL: a bar left over from another project is never shown over this one");
  P.S.undo = null;
  /* the project as it was before the delete and the edit, for what follows */
  fs.writeFileSync(draftAt(dir), bytes0);
  await wire(S.deleteCard(dir, fresh4.card.id));
  P.S.open = await wire(S.openProject(dir));
  Object.assign(P.S, { screen: "project", section: "cards" });
  const bytesClean4 = fs.readFileSync(draftAt(dir));
  check(P.S.open.draft.cards.length === 4 && P.cardById(ids.bravo) && Buffer.compare(fs.readFileSync(draftAt(dir)), bytesClean4) === 0,
    "pg4g the draft is put back as it was, for the legs that follow: " + P.S.open.draft.cards.length + " cards");

  /* ---- 5. THE HISTORY IN THE EDITOR ----------------------------------------------------------- */

  P.S.sel = ids.bravo;
  P.S.hist = null;
  await P.histFor(ids.bravo); await sleep(40);
  const hist = P.histHtml(P.cardById(ids.bravo));
  const rowsH = [...hist.matchAll(/<div class="hrow( now)?">([^]*?)<\/div>/g)].map(m => text(m[2]));
  check(rowsH.length === 3 && rowsH[0].indexOf("rev 9 " + dayT(published[9])) === 0 && rowsH[1].indexOf("rev 4 " + dayT(published[4])) === 0 && rowsH[2].indexOf("rev 1 " + dayT(published[1])) === 0
        && new RegExp("rev 9 " + DAYRE + " text “Note for revision 9\\.”").test(rowsH[0]) && new RegExp("rev 4 " + DAYRE + " title “Note for revision 4\\.”").test(rowsH[1])
        && new RegExp("rev 1 " + DAYRE + " added “Note for revision 1\\.”").test(rowsH[2]),
    "pg5a markup: a card changed in revs 4 and 9 shows three rows, newest first, each with its rev, then its date (board 902), kind and"
    + " the first line of the note: " + JSON.stringify(rowsH));
  const segs = hist.split('<div class="hrow').slice(1);
  check(segs.length === 3 && / now"/.test(segs[0].slice(0, 6)) && !/hist-(compare|restore)/.test(segs[0])
        && segs.slice(1).every(g => count(g, 'data-act="hist-compare"') === 1 && count(g, 'data-act="hist-restore"') === 1),
    "pg5b markup: every older row has Compare and Restore this text and the newest row, marked, has neither");
  await P.histFor(ids.charlie); await sleep(40);
  const rowsC = [...P.histHtml(P.cardById(ids.charlie)).matchAll(/<div class="hrow( now)?">([^]*?)<\/div>/g)].map(m => text(m[2]));
  check(rowsC.length === 2 && new RegExp("rev 13 " + DAYRE + " retired").test(rowsC[0]) && new RegExp("rev 1 " + DAYRE + " added").test(rowsC[1]),
    "pg5c markup: the history is asked for per card, and a card retired at 13 shows retired above added: " + JSON.stringify(rowsC));
  const fresh = await wire(S.addCard(dir, open.draft.tags[0].id, "Fresh card", "A body."));
  P.S.open.draft.cards.push(fresh.card);
  P.S.hist = null;
  await P.histFor(fresh.card.id); await sleep(40);
  check(P.histHtml(P.cardById(fresh.card.id)) === "",
    "pg5d markup: a card no edition holds shows no History block at all");
  await wire(S.deleteCard(dir, fresh.card.id));
  P.S.open.draft.cards = P.S.open.draft.cards.filter(c => c.id !== fresh.card.id);

  /* ---- 6. RESTORE THIS TEXT, PRESSED --------------------------------------------------------- */

  P.S.sel = ids.bravo; P.S.hist = null;
  await P.histFor(ids.bravo); await sleep(40);
  const archive6 = treeHash(path.join(dir, ARCHIVE));
  await P.ACTS["hist-restore"]({ getAttribute: (k) => k === "data-e" ? published[4] : null });
  const was4 = JSON.parse(fs.readFileSync(path.join(dir, ARCHIVE, published[4], CATALOG_IN_ARCHIVE), "utf8")).cards.find(c => c.id === ids.bravo);
  const diskNow = cardsOnDisk().find(c => c.id === ids.bravo);
  check(JSON.stringify(diskNow.title) === JSON.stringify(was4.title) && JSON.stringify(diskNow.body) === JSON.stringify(was4.body)
        && JSON.stringify(P.cardById(ids.bravo).title) === JSON.stringify(was4.title)
        && JSON.stringify(P.cardById(ids.bravo).body) === JSON.stringify(was4.body),
    "pg6a pressing Restore this text puts rev 4's title and bodies into the file and into the page's card");
  check(treeHash(path.join(dir, ARCHIVE)) === archive6 && treeHash(path.join(dir, ARCHIVE)) === archiveBefore,
    "pg6b the archive is the same by hash, file for file, after it");

  /* ---- 7. THE PAGE OF ITS OWN ---------------------------------------------------------------- */

  P.S.sel = ids.bravo;
  await P.ACTS["hist-compare"]({ getAttribute: (k) => k === "data-e" ? published[4] : null });
  check(P.S.section === "cardhist" && P.S.cardPage.pair.join() === [published[4], published[9]].join()
        && P.S.cardPage.diff && P.S.cardPage.diff.rows.length >= 1,
    "pg7a Compare on rev 4's row opens the page of its own with rev 4 and the newest row's rev 9 picked, and the"
    + " card's comparison loaded");
  P.paint();
  const pg = home.node("#main").innerHTML;
  check(/<h1 class="hist-h1">Reply history:&nbsp;<span class="nw">Bravo, shorter<\/span><\/h1>/.test(pg) &&/Pick any two revs to compare them in the Archive&#39;s table\./.test(pg),
    "pg7b markup: the page is headed Card history with the card's title and says to pick two revisions");
  const nodesPg = [...pg.matchAll(/<span class="hnode( on)?" role="radio" aria-checked="(\w+)" data-act="hist-pick" data-e="([^"]+)"[^>]*><b>rev (\d+)</g)];
  check(nodesPg.map(m => m[4]).join() === "1,4,9,14" && nodesPg.filter(m => m[2] === "true").map(m => m[4]).join() === "4,9",
    "pg7c markup: the strip holds the card's editions oldest first, rev 1, 4, 9 and the newest edition 14, with 4 and"
    + " 9 picked: " + JSON.stringify(nodesPg.map(m => [m[4], m[2]])));
  check(pg.includes("<h3>What changes · rev" + NB + "4 (" + DAY(published[4]) + ") → rev" + NB + "9 (" + DAY(published[9]) + ") “Note for revision 9.”</h3>")
        && /<th>What changes<\/th><th>Was<\/th><th>Becomes<\/th>/.test(pg) && /<tr><td class="diff"><b>Reply changed<\/b><br>[^<]+<br><span class="n">text EN<\/span><\/td>/.test(pg)
        && !pg.includes(ids.delta) && !pg.includes(ids.bravo + " ") && !/text\.en|placeholder:/.test(pg.slice(pg.indexOf("<h3>What changes"))),
    "pg7d markup: the Archive's own table, headed with the two revisions and the note, over this card's change alone, the row worded by the interface with the reply's title and the field, and no id");
  check(new RegExp('data-act="hist-restore" data-e="' + published[4] + '" title="rev' + NB + '4 \\(' + DAY(published[4]) + '\\)">[^]*?Restore the text of rev 4').test(pg)
        && /It comes back as a new change in the draft\. Nothing in the archive changes\./.test(pg),
    "pg7e markup: one button restores the older text of the pair, and the page says what it does");
  P.paintRail();
  check(/<a class="on" role="link" aria-current="page" data-act="section" data-v="archive"/.test(home.node("#rail").innerHTML),
    "pg7f markup: the rail keeps the Archive lit while the card's page is up");
  await P.ACTS["hist-pick"]({ getAttribute: (k) => k === "data-e" ? published[14] : null });
  check(P.S.cardPage.pair.join() === [published[9], published[14]].join() && P.S.cardPage.diff && P.S.cardPage.diff.same === true,
    "pg7g picking a third edition drops the oldest pick and compares the two left (rev 9 and 14, the same for this card)");
  await P.ACTS["hist-pick"]({ getAttribute: (k) => k === "data-e" ? published[14] : null });
  P.paint();
  check(P.S.cardPage.pair.join() === published[9] && P.S.cardPage.diff === null
        && !home.node("#main").innerHTML.includes("Restore the text of rev"),
    "pg7h picking a picked edition again lets it go, and one pick has no table and no restore button to show");
  await P.ACTS["hist-pick"]({ getAttribute: (k) => k === "data-e" ? published[4] : null });
  await P.ACTS["hist-restore"]({ getAttribute: (k) => k === "data-e" ? published[4] : null });
  /* MOVED (board 1018, piece H): the editor is the card's window. Was: "restoring from the page returns to the card's editor" in
     the work area. */
  check(P.S.section === "cards" && P.S.cardPage === null && /id="cardEditor"/.test(home.node("#edw-card").innerHTML)
        && !/id="cardEditor"/.test(home.node("#main").innerHTML),
    "pg7i restoring from the page returns to the card's editor, its window over the table, which shows the card as it now stands");
  check(treeHash(path.join(dir, ARCHIVE)) === archiveBefore,
    "pg7j the archive is the same by hash after the page's comparisons and restores");

  /* ---- 8. THE ARCHIVE'S OWN TABLE, UNCHANGED ------------------------------------------------- */

  const d = await wire(S.diffEditions(dir, published[4], published[9]));
  const dSame = await wire(S.diffEditions(dir, published[4], published[4]));
  /* a fifteenth edition that adds a card, so the table has a row with nothing on one side */
  await wire(S.addCard(dir, open.draft.tags[0].id, "Echo", "An echo."));
  await publishFull({ project: dir, notes: "Added a card.", now: "2026-09-25T10:00:00.000Z" });
  const dAdded = await wire(S.diffEditions(dir, published[14], editionsIn(dir).slice(-1)[0]));
  const arch = await wire(S.archiveTimeline(dir));
  const archiveMarkup = (pageOf, diff) => {
    Object.assign(pageOf.page.S, { open, screen: "project", section: "archive", lang: "en", arch, diff,
      pair: [published[4], published[9]] });
    pageOf.page.paintArchive();
    return pageOf.node("#main").innerHTML;
  };
  const aNow = archiveMarkup(home, d);
  /* A cut end fades where the line prints three dots (tests/fade-off.mjs): the control puts the dots back,
     so it still holds every other byte of the screen to what it was. */
  /* AND SINCE BOARD 901 AN EDITION'S ROW IS AN OBJECT, marked data-ctx: the control takes the mark out with the fade. */
  check(aNow.includes("<th>What changes</th><th>Was</th><th>Becomes</th>") && count(aNow, '<tr><td class="diff"><b>') === d.rows.length && !aNow.includes('<tr title="') && !aNow.includes(ids.bravo),
    "pg8a markup: the Archive's table has its three columns and a row for each of the " + d.rows.length + " lines, none carrying an id");

  /* The comparison's words and values: the revision number and the date are no rows and no count, a side that is not there is empty, a
     yes/no field says yes or no, and Polish heads the third column Jest. */
  const dWide = await wire(S.diffEditions(dir, published[1], published[14]));
  const plHome = loadPage({ api: apiOver(dir), uiLang: "pl" });
  const aPl = archiveMarkup(plHome, dWide), aEn = archiveMarkup(home, dWide);
  check(dWide.rows.length > 0 && !dWide.rows.some(r => r.item && r.item.kind === "header" && (r.item.field === "rev" || r.item.field === "date")) && dWide.counts.header === 0
        && !aEn.includes("(absent)") && /<td class="mono diff">no<\/td><td class="mono diff">yes<\/td>/.test(aEn),
    "pg8b the revision number and date are not rows, nothing says (absent), and a flag reads no then yes: " + dWide.rows.length + " rows");
  check(aPl.includes("<th>Jest</th>") && !aPl.includes("placeholder:") && /<td class="mono diff">nie<\/td><td class="mono diff">tak<\/td>/.test(aPl),
    "pg8c in Polish the third column is headed Jest and the flag reads nie then tak");

  /* ---- 10. THE HISTORY UNDER THE TEXT, AND A REFUSED UNDO ------------------------------------------------------ */

  P.S.open = await wire(S.openProject(dir));
  Object.assign(P.S, { screen: "project", section: "cards", lang: "en", sel: ids.bravo, hist: null, cardView: "all" });
  await P.histFor(ids.bravo); await sleep(40);
  const ed10 = P.editorHtml(P.cardById(ids.bravo));
  const at10 = (needle) => ed10.indexOf(needle);
  /* MOVED (board 1018, piece H): the window's body order puts the language's Title, Reply and Note first and then the
     folds, the pane's history among the three after them. Was: "the History block sits under the language blocks and above
     Keywords, and Category and Intent sit above the language blocks (board 960)". */
  /* The desk editor's arrangement: Content (Title, Reply, Note), then Next cards, Keywords, Category, Intents, Advanced, the History last. */
  check(at10('data-f="note"') > 0 && at10('id="cardBag"') > ed10.lastIndexOf('data-f="note"') && at10('data-f="shelf"') > at10('id="cardBag"')
        && at10('data-fold="intents"') > at10('data-f="shelf"') && at10('data-fold="adv"') > at10('data-fold="intents"') && at10('id="cardHist"') > at10('data-fold="adv"'),
    "pg10a markup: the language's fields come first, then Keywords, Category, Intents and Advanced, and the History after them, the desk editor's order");
  const fresh10 = await wire(S.addCard(dir, open.draft.tags[0].id, "Foxtrot", "A body."));
  P.S.open.draft.cards.push(fresh10.card);
  const ed10b = P.editorHtml(P.cardById(fresh10.card.id));
  check(!ed10b.includes('id="cardHist"') && ed10b.indexOf('id="cardBag"') > ed10b.lastIndexOf('data-f="note"'),
    "pg10b CONTROL: a card no edition holds has no History block, and Keywords still follow its language blocks");
  await wire(S.deleteCard(dir, fresh10.card.id));
  P.S.open = await wire(S.openProject(dir));
  /* MOVED (board 1018, piece H): a history that arrives fills the History fold's box. Was: "a history that arrives for an editor
     with no block yet is put in just before the Keywords row", and its control "nothing is inserted before Keywords". */
  home.doc.absent = new Set(["#cardHist"]);
  const box10 = home.node("#cardHistBox");
  box10.innerHTML = "";
  P.S.hist = null;
  await P.histFor(ids.bravo); await sleep(40);
  check(box10.innerHTML.includes('id="cardHist"'),
    "pg10c markup: a history that arrives for an editor with no block yet fills the History fold's box");
  home.doc.absent = null;
  box10.innerHTML = "";
  const old10 = home.node("#cardHist");
  P.histPaint();
  check(box10.innerHTML === "" && old10.outerHTML.includes('id="cardHist"'),
    "pg10d CONTROL: with a block already there it is replaced in place and nothing is put into the fold's box");

  const fresh10del = await wire(S.addCard(dir, open.draft.tags[0].id, "Bravo, shorter", "Unpublished body."));
  P.S.open.draft.cards.push(fresh10del.card);
  const bytes10 = fs.readFileSync(draftAt(dir));
  P.S.sel = fresh10del.card.id;
  await P.ACTS["card-del"]();
  const moved = P.S.undo !== null;
  await wire(S.saveCard(dir, ids.delta, { note: { en: "changed behind the page's back" } }));
  const bytes10b = fs.readFileSync(draftAt(dir));
  await P.ACTS["card-undo"]();
  check(moved && P.S.undo === null && home.node("#undo").hidden === true && /has changed since/.test(P.errText())
        && Buffer.compare(fs.readFileSync(draftAt(dir)), bytes10b) === 0,
    "pg10e an Undo refused because the draft moved closes the bar with the refusal, and writes nothing: " + P.errText());
  fs.writeFileSync(draftAt(dir), bytes10);
  P.S.open = await wire(S.openProject(dir)); P.S.err = null;
  P.S.undo = { title: "Bravo, shorter", dir: P.S.open.dir }; P.paintUndo();
  const shown10 = home.node("#undo").hidden === false;
  await P.ACTS["card-undo"]();
  check(shown10 && P.S.undo === null && home.node("#undo").hidden === true && /no longer remembers the deleted reply/.test(P.errText())
        && Buffer.compare(fs.readFileSync(draftAt(dir)), bytes10) === 0,
    "pg10f an Undo refused because the worker has no record (it restarted) closes the bar too, after it was on offer: "
    + P.errText());

  /* ---- 11. ANY OTHER CHANGE CLOSES THE BAR (the spec: "until the next change") --------------------------- */

  for (const [name, press] of [
    ["Retire", () => P.ACTS["card-retire"]()],
    ["Restore", () => P.ACTS["card-restore"]()],
    ["Restore this text", () => P.ACTS["hist-restore"]({ getAttribute: (k) => k === "data-e" ? published[1] : null })],
  ]) {
    fs.writeFileSync(draftAt(dir), bytes10);
    P.S.open = await wire(S.openProject(dir)); P.S.err = null;
    Object.assign(P.S, { screen: "project", section: "cards", lang: "en", cardView: "all", sel: fresh10del.card.id });
    await P.ACTS["card-del"]();
    const up11 = P.S.undo !== null && home.node("#undo").hidden === false;
    P.S.sel = ids.delta; P.S.cardPage = null;
    if (name === "Restore") {
      await P.ACTS["card-retire"]();
      const fresh11 = await wire(S.addCard(dir, open.draft.tags[0].id, "Temp", "Temp"));
      P.S.open.draft.cards.push(fresh11.card);
      P.S.sel = fresh11.card.id;
      await P.ACTS["card-del"]();
      P.S.sel = ids.delta;
    }
    await press();
    check(up11 && P.S.undo === null && home.node("#undo").hidden === true,
      "pg11" + (name === "Retire" ? "a" : name === "Restore" ? "b" : "c") + " the bar goes at the next change that is not typing too: " + name + " on another card closes it");
  }
  fs.writeFileSync(draftAt(dir), bytes10);
  await wire(S.deleteCard(dir, fresh10del.card.id));

  /* ---- 12. THE EDITOR LISTS NO VARIABLES (the owner's ruling: the list above the Note is not wanted) ---- */

  P.S.open = await wire(S.openProject(dir));
  const word = (P.S.open.tokens || [])[0], odd = "nic", card12 = (P.S.open.draft.cards || [])[0];
  const body12 = card12 ? Object.keys(card12.title || { en: "" }).reduce((o, l) => Object.assign(o, { [l]: "{" + word + "} {" + odd + "}" }), {}) : {};
  const ed12 = card12 ? String(P.editorHtml(Object.assign({}, card12, { body: body12 }))) : "";
  check(!!word && !!ed12 && ed12.indexOf("data-chips") < 0 && ed12.indexOf('class="chips"') < 0 && ed12.indexOf('class="chip err"') < 0,
    "pg12a the card editor lists no variables, known or not, for a reply that holds both (moved: was its chips showing a token the engine"
    + " knows plain and a brace pair it does not know in the error class)");

  /* ---- 13. A WHOLE EDITION BACK INTO THE DRAFT, FROM THE ARCHIVE ---- */

  await wire(S.saveCard(dir, ids.delta, { note: { en: "typed since the last edition" } }));
  P.S.open = await wire(S.openProject(dir));
  const arch13 = await wire(S.archiveTimeline(dir));
  Object.assign(P.S, { screen: "project", section: "archive", lang: "en", arch: arch13, diff: null, pair: [], err: null,
    undo: null, cover: null, sent: "" });
  P.paintArchive();
  const a13 = home.node("#main").innerHTML;
  check(count(a13, 'data-act="arch-restore"') === arch13.editions.length && arch13.editions.length === 15
        && new RegExp('data-act="arch-export" data-e="' + published[4] + '">[^]*?</button><button class="btn sm" data-act="arch-restore" data-e="'
          + published[4] + '"><svg [^]*?</svg>Restore to the draft…</button></td>').test(a13),
    "pg13a markup: every edition's row offers Restore to the draft… beside Export, " + count(a13, 'data-act="arch-restore"') + " rows");
  const bytes13 = fs.readFileSync(draftAt(dir)), archive13 = treeHash(path.join(dir, ARCHIVE));
  const next13 = Math.max(...arch13.editions.map(e => e.rev)) + 1;
  await (P.ACTS["arch-restore"] || (() => null))({ getAttribute: (k) => k === "data-e" ? published[4] : null });
  const dlg13 = text(home.node("#dlg").innerHTML);
  check(P.S.cover === "restore-edition" && Buffer.compare(fs.readFileSync(draftAt(dir)), bytes13) === 0
        /* the question and its lines, read from the table, then Cancel and Confirm */
        && dlg13 === [tableSaid("Restore rev {R} to the draft?", { R: 4 }), tableSaid("The draft takes this revision's"),
          tableSaid("The next Publish sends it out", { N: next13 }), tableSaid("Nothing in the archive changes, and every"),
          tableSaid("The restore can be undone from the list of changes"), tableSaid("Cancel"), tableSaid("Confirm")]
          .map((t) => t.en.replace(/&/g, "&amp;").replace(/'/g, "&#39;")).join(" ")
        && /data-act="cover-close"/.test(home.node("#dlg").innerHTML) && /class="btn solid" data-act="cover-close"[^]*class="btn" data-act="arch-restore-go"/.test(home.node("#dlg").innerHTML),
    "pg13b markup: pressing it opens a cover saying what happens, the rev first and its edition after, and nothing is written"
    + " yet: " + JSON.stringify(dlg13));
  await (P.ACTS["arch-restore-go"] || (() => null))();
  const content = (c) => { const o = Object.assign({}, c); ["id", "rev", "date", "notes", "hash", "sig", "evaluation"].forEach(k => delete o[k]);
    return JSON.stringify(o); };
  const cat13 = JSON.parse(fs.readFileSync(path.join(dir, ARCHIVE, published[4], CATALOG_IN_ARCHIVE), "utf8"));
  const bar13 = text(home.node("#undo").innerHTML);
  check(content(draftOf(dir)) === content(cat13) && api.calls.indexOf("restoreEdition") >= 0 && P.S.cover === null
        && P.S.open.draft.cards.length === cat13.cards.length && P.S.undo && P.S.undo.bulk === true
        && home.node("#undo").hidden === false && bar13 === "Restored rev 4 (" + dayT(published[4]) + ") to the draft. Undo Ctrl+Z",
    "pg13c confirming makes the draft rev 4's content on disk and on the page, closes the cover, and the undo bar says what"
    + " was done: " + JSON.stringify(bar13));
  check(treeHash(path.join(dir, ARCHIVE)) === archive13 && P.S.section === "archive",
    "pg13d the archive is the same by hash after it, and the screen stays on the Archive");
  await P.ACTS["card-undo"]();
  check(Buffer.compare(fs.readFileSync(draftAt(dir)), bytes13) === 0 && P.S.undo === null
        && P.S.open.draft.cards.find(c => c.id === ids.delta).note.en === "typed since the last edition",
    "pg13e pressing Undo puts the draft back byte for byte, the change typed since the last edition with it");
  const moved13 = (id) => ({ id, at: 0, was: { id, title: { en: "Was" } }, now: { id, title: { en: "Now" } } });
  const line13 = P.chgLine({ did: { kind: "rollback", edition: published[4], rev: 4 }, cards: [moved13(ids.delta), moved13(ids.bravo)] });
  const line13b = P.chgLine({ did: { kind: "rollback", edition: published[4], rev: null }, cards: [], other: { keys: ["langs"], was: {}, now: {} } });
  /* text() reads the page's no-break spaces (between a number and its word) as spaces */
  check(text(line13.line) === "Restored rev 4 (" + dayT(published[4]) + ") to the draft." && text(line13.size) === "2 replies"
        && text(line13b.line) === "Restored revision " + dayT(published[4]) + " to the draft." && line13b.size === "",
    "pg13f the Changes list names it by its rev and edition, or its edition where there is no rev, with the cards it moved: "
    + JSON.stringify([line13, line13b]));

  /* An acceptance from Proposals of several cards is one line with their count, in each language; of one card, that card's own line. */
  const accLines = (page) => {
    const born = (id) => ({ id, at: 0, was: null, now: { id, title: { en: "Now", pl: "Teraz" } } });
    return { two: page.chgLine({ did: { kind: "accept" }, cards: [born("c-one"), moved13("c-two")] }).line,
             one: page.chgLine({ did: { kind: "accept" }, cards: [born("c-one")] }).line };
  };
  const accEn = accLines(P), accPl = accLines(loadPage({ api, uiLang: "pl" }).page);
  const accOk = (en, pl) => text(en.two) === "Accepted replies from Review: 2" && text(pl.two) === "Przyjęto odpowiedzi z części Do przejrzenia: 2"
    && /^Added the reply /.test(text(en.one));
  check(accOk(accEn, accPl),
    "pg14 an acceptance of several cards from Proposals is one line with their count in English and Polish, and of one card that card's line: "
    + JSON.stringify([accEn, accPl]));
  if (process.env.ETIUDA_PLANTS === "off") { skipped++; process.stdout.write("  skip pg14p plant:chg-accept-many (ETIUDA_PLANTS=off)\n"); }
  else {
    const src = pageLine(ROOT, "chg-accept-many", "    void 0;");
    const planted = src ? accLines(loadPage({ api, uiLang: "en", source: src }).page) : null;
    check(!!planted && !accOk(planted, accPl), "pg14p plant:chg-accept-many made void turns pg14 red: " + JSON.stringify(planted));
  }

  /* A reply's restored text is read by the restored shape in the page at once, in both directions. */
  const shapeTook = (src) => {
    const p = loadPage(Object.assign({ api, uiLang: "en" }, src ? { source: src } : {})).page, St = p.__get("S");
    const go = (from, to) => {
      const c = { id: "x", shelf: "s", title: { en: "A" }, body: { en: "One." } };
      St.open = { dir, draft: { cards: [Object.assign(c, from ? { bodyShape: from } : {})], tags: [], langs: [{ code: "en" }] }, counts: {}, lint: { rows: [] }, awaiting: [] };
      try { p.__get("tookCard")({ restored: "e", card: Object.assign({ id: "x", title: { en: "B" }, body: { en: "Two." } }, to ? { bodyShape: to } : {}) }); } catch (e) { /* what is drawn after the card is taken is not this check's */ }
      const now = St.open.draft.cards[0];
      return [now.body.en, now.bodyShape || ""].join("|");
    };
    return [go("steps", ""), go("", "steps"), go("alts", "plain")].join();
  };
  const shapes = shapeTook(), SHAPES = "Two.|,Two.|steps,Two.|plain";
  check(shapes === SHAPES, "pg15 a restored text's shape is the page's at once, with steps put back, taken off or made one text: " + shapes);
  if (process.env.ETIUDA_PLANTS === "off") { skipped++; process.stdout.write("  skip pg15p plant:restore-shape (ETIUDA_PLANTS=off)\n"); }
  else {
    const src = pageLine(ROOT, "restore-shape", "          void 0;"), off = src ? shapeTook(src) : SHAPES;
    check(off !== SHAPES, "pg15p plant:restore-shape made void turns pg15 red: " + off);
  }

  process.stdout.write("\ncard-life-page  " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)\n");
  if (asserted + skipped !== EXPECTED) {
    process.stderr.write("card-life-page  expected " + EXPECTED + " assertions, ran " + (asserted + skipped) + "\n");
    failed++;
  }
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "card-life-page");
  else process.stdout.write("card-life-page  kept " + SCRATCH + "\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write("card-life-page  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
