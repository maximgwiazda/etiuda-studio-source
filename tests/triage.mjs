/* REVIEW IS THE ONE WAY TO DECIDE (board 1016, item 7): node tests/triage.mjs [--keep].
 *
 * The requirement: the same mechanics are not written underneath more than once; and of a third
 * "Accept all" button: it is not needed. The rule: no Accept all at
 * the table, Review is the one way, and the table becomes a view with one line that opens Review.
 *
 * The page runs on tests/page-stand-in.mjs over the real verbs of src/studio.mjs on a scratch root: an import into a project
 * with a card of its own, so its rows wait as a proposal.
 *   wy1  no second way to decide: the page has no act that decides a row outside Review (the rows' own Accept and Reject,
 *        Accept all, the one-at-a-time walk and its keys, the table's Land), and none of the walk's functions
 *   wy2  the proposal's table is a view: every row shown, with its words, and no control on it that decides or lands, no
 *        attribution field, and exactly one line that opens Review
 *   wy3  that line opens Review, the proposal's own row in hand, and a reworded passage put back in the view is written
 *        into the proposal on the way, never dropped
 *   wy4  Review still decides: A and R answer at once, what was accepted in the draft and nothing rejected
 *   wy5  the import's own end has one door, never Accept all, and it opens Review on the rows it sent, the card naming the
 *        file they came from
 *   wy6  an edit reads as one (moved from tg7): the words that went struck, the words that came in beside them, the rest once
 *   wy7  in Polish, the line's words
 *   wy8  a passage put back in the view is written on every other way out of it too (the test architect's read, class B):
 *        the rail (wy8a), another tab (wy8b), the list of catalogs (wy8c), closing the tab on screen (wy8d) and the window's
 *        close (wy8e), each sending the press for its own file and dropping the view; and the Review disc (wy8f), Open on
 *        another file in the list beside the view (wy8g), the blue bubble's Review (wy8h), a file dropped into the same
 *        project (wy8i) and Back (wy8j), the test architect's read (F1, F2, T3)
 *   wy9  a row waiting in Review and then changed by the person's own press in its file's view is never said as a
 *        desk's sending it again (F6)
 *   wy10 an import's one press takes exactly its rows needing no check and no row held for checking first (wy10a), says how
 *        many it takes and how many it leaves (wy10b), and is never offered for one row alone (wy10c) (the chief of staff's
 *        decision on F7)
 *   wy11 the presses are written once (the test architect's N1, class B; revertProposalMarks is not idempotent): Back pressed
 *        twice while its write is out sends one write (wy11a), and the rail pressed while Back's write is out sends none of
 *        its own (wy11b)
 *   wy12 the verb itself is idempotent (src/studio.mjs revertProposalMarks): the same call made twice, by any route, leaves the
 *        body and its marks as one call does, on a body with two identical reworded passages where an index would move
 *        onto the second (the second call refused in words since wy21, being a press the file has moved on from, where
 *        a twin is still marked); a bare index, the command line's older form, still puts back the passage it names
 *   wy13 the test architect's probe (P1), with the real verb: a passage put back, Back's write held out, another passage pressed
 *        and the rail pressed; the body ends with exactly the two chosen passages put back, never a third
 *   wy14 a shared card kept by several desks (board 1013) carries its held flag into every keeper's part at the write (P5)
 *   wy15 a press made while Back's write is out is written too before the view is left (P3)
 *   wy16 a passage pressed twice while a write is out, the write refused, stays as the person last chose it (P4)
 *   wy18 a decision the log refuses leaves the draft as it was and the file waiting, so a retry cannot take a rejected change
 *
 *   wy19 an inbox file past 64 MB is listed as refused by its name and not read (kappa, D)
 *   wy20 Bring in's format 1 reader reads a hand-written catalog as data and refuses one that would have to run (kappa, D)
 *   wy21 a press in a view another window has moved on from is never lost silently (the test architect's R2): refused in words,
 *        nothing written, where its passage is still marked (wy21a); answered as before where the other window put it back
 *        (wy21b); lands when pressed again against the newer state (wy21c); the page says it, reads the view again and keeps no
 *        press to be refused again (wy21d), and the press made in that view goes through (wy21e)
 *   an1  one answer is one write: the draft, the log and the file's row agree once it is written, with its line
 *   an2  thirty presses in a row: each lands on its own card and none is lost
 *   an3  a file's last row answered leaves the inbox; Undo brings the file, the draft, the log and the card back
 *   an4  Ctrl Z walks back through the sitting, one press an answer
 *   an5  several in one press are one act: one line, one Undo
 *   an6  an answer is written before anything that sends what waits (flush) goes on
 *   an7  a reply changed since its answer keeps the change: Undo is refused and says so
 *   an8  a row whose file changed after it was shown is not written, comes back, and says why on its card
 *   an9  two proposals for one reply: the second is read against the draft as the first left it, is not written over it
 *        unseen, and Undo walks both back
 * THE PLANTS (tests/plant-copy.mjs), each in a scratch copy: wy-line (the line left out of the view) turns wy2 red, wy-seg (a
 * decide control put back on a row) wy2, wy-want (Review opening on its first card, not the proposal's) wy3, wy-flush (the
 * view's presses dropped, not written) wy3, wy-apply (the answer writing nothing) wy4, wy-door (the import's end opening the
 * proposal's table, not Review) wy5, wy-rail (the rail leaving the presses unwritten) wy8a, wy-leave (a tab or screen
 * change leaving them, which closing the tab on screen reaches through) wy8b, wy8c and wy8d, wy-close (the window's close
 * leaving them) wy8e, wy-load (Review's load leaving them) wy8f and wy8i, wy-opened (opening a proposal leaving them) wy8g,
 * wy-rvload (the queue's read leaving them) wy8h, wy-back (Back leaving them) wy8j, wy-own (the person's edit not known as
 * theirs) wy9, stk-held (the press taking a held row) wy10a, wy-clean-words (the press not saying what it leaves) wy10b,
 * wy-once (the held presses left in place while their write
 * is out) wy11a and wy11b, rv-seen in src/studio.mjs (a call whose body has moved on taken as new) wy12, wy-applied (the view not told what landed)
 * wy13, wy-held-part (a part built without the group's held flag) wy14, wy-all (Back leaving after one write) wy15, wy-newest
 * (a second press deleting the choice) wy16, k-commit (src/review.mjs: the draft kept after the log refused) wy18, k-cap
 * (src/studio.mjs: no size read) wy19, k-data (src/engine.mjs: the converter's evaluator) wy20, rv-said (src/studio.mjs: a press the file has
 * moved on from, its passage still marked, answered ok) wy21a, wy-reread (ui/app.js: the refused press kept and the view not read
 * again) wy21d.
 *
 * RETIRED WITH THE WALK, each sentence old and then new:
 *   tg1  "the review's second door is a press, and it opens the first waiting row as a card with its keys" - the door and the
 *        walk are gone (board 1016 item 7); Review's card and its keys are tests/review-page.mjs rp9 to rp13.
 *   tg2  "Accept decides the row, moves on and says so; Reject the same" - now Review's A and R, rp9 and wy4 here.
 *   tg3  "Undo takes the last decision back" - now Review's Ctrl Z, rp13.
 *   tg4a, tg4 "Accept the rest ... leaves a row marked Check first" - now Review's Shift A, rp12.
 *   tg5  "Start over takes every decision back" - retired with the column: each answer is taken back alone, rp10 and rp13.
 *   tg6  "Land writes the accepted rows into the draft and no rejected one" - now each answer's own write, wy4 here and rp15.
 *   tg7  "an edit reads as one" - moved to wy6 unchanged.
 *   tg8  "the import's Accept all door opens the rows one at a time already decided" - the import's end is one door, wy5.
 *   tg9  the walk in Polish - the line's Polish is wy7; the stack's Polish is rd49.
 *   tg10, tg11, tg12 the walk's way back, its Escape and its Back control - no walk, so no way back from it; the stack's Esc is
 *        rd10 and the view's Back to the stack rd12.
 * RETIRED WITH IT, two files taken out of the tree:
 *   tests/triage-source-screen.mjs (a window leg): "triage for an imported file proposal shows 'Imported from items.csv' with
 *        no attribution field", the same for a paste, and "triage for a desk proposal shows 'Whose proposal this is' with the
 *        attribution field" - Review names an import's file (wy5b here), a paste in words (tests/import-page.mjs
 *        ip17), and its attribution field is on the card in hand (tests/review-page.mjs rp21).
 *   tests/corner-room.mjs: "the rows one at a time end with room for the corner" and "paintTriage writes its screen inside
 *        the pad the rule names" - the screen is gone; Review ends above the round buttons, tests/review-page.mjs rp6.
 *
 * PROVED BY MAKING IT FAIL: TRIAGE_APP=<a copy of ui/app.js> reads that copy instead, and the plants above.
 *
 * Node only, no window, no Electron. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import * as Engine from "../src/engine.mjs";
import { writeTextImport } from "../src/import-text.mjs";
import { DRAFT_FILE } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { setFolder } from "./plain-publish.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "triage");
const EXPECTED = 100;
const source = process.env.TRIAGE_APP ? fs.readFileSync(path.resolve(process.env.TRIAGE_APP), "utf8") : undefined;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
function skip(line) { asserted++; process.stdout.write("  skip " + line + "\n"); }
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const el = (attrs) => ({ getAttribute: (k) => (attrs[k] == null ? null : attrs[k]), closest: () => null,
  classList: { contains: () => false } });
const NB = String.fromCharCode(160);
const plain = (s) => String(s == null ? "" : s).split(NB).join(" ");
const textOf = (html) => plain(String(html || "").replace(/<[^>]*>/g, ""));
const read = (dir, f) => { try { return JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); } catch { return null; } };

/* Every act that decided a proposal outside the stack before board 1016 item 7. */
const SECOND_WAYS = ["rv-decide", "rv-undecide", "rv-all", "rv-undo", "rv-one", "rv-land", "rv-above-no",
  "tri-accept", "tri-reject", "tri-rest", "tri-undo", "tri-back", "tri-over"];
const WALK = ["paintTriage", "triDecide", "triRest", "triUndo", "rvOneStart", "triQueue", "tickAll", "rvLand", "rvDoors"];

const DROPPED = { at: "" };
const CLOSED = { n: 0 };
/* While on, a press the page sends is put into the proposal as the real verb would leave it: the card's words changed and the
   hash recomputed (src/studio.mjs revertProposalMarks), so the stack's next read sees the row change. */
const REWRITE = { on: false };
/* While `p` is set, a press the page sends waits for it, as a write still on its way to a slow share does. */
const GATE = { p: null };
/* While on, a press the page sends is refused, as a share that is away refuses it. */
const REFUSE = { on: false };
/* While on, a press goes to the real verb (src/studio.mjs revertProposalMarks), still recorded first. */
const REAL = { on: false };
async function rewrite(f, r) {
  const F = await Engine.format();
  const cat = JSON.parse(fs.readFileSync(f, "utf8"));
  (r || []).forEach((w) => {
    const card = (cat.cards || []).find((c) => c && String(c.id) === String(w.card));
    if (card && card.body) card.body[w.lang] = String(card.body[w.lang] || "") + " (put back)";
  });
  delete cat.hash; delete cat.sig;
  cat.hash = F.contentHash(cat);
  fs.writeFileSync(f, JSON.stringify(cat, null, 1), "utf8");
}
function pageOver(root, uiLang, file, reverts) {
  const api = {
    newProject: (n, l, o) => wire(S.newProject(root, n, l, o)),
    open: (d) => wire(S.openProject(d)),
    projects: () => wire(S.listProjects(root)),
    proposals: (d) => wire(S.listProposals(d)),
    proposalOpen: (d, f, l) => wire(S.openProposal(d, f, { lang: l })),
    proposalDecide: (d, f, dec, from, note, seen) => wire(S.decideProposal(d, f, dec, from, note, { seen })),
    /* A press is recorded as the page sends it: a CSV import carries no reworded passage for the real verb to put back. */
    proposalRevert: async (d, f, r) => {
      if (reverts) reverts.push({ file: f, reverts: r });
      if (GATE.p) await GATE.p;
      if (REFUSE.on) return { error: "the share is away" };
      if (REAL.on) return wire(S.revertProposalMarks(d, f, r));
      if (REWRITE.on) await rewrite(f, r);
      return { error: null, ok: true, reverted: 1 };
    },
    answerUndo: (d, id) => wire(S.undoAnswer(d, id)),
    tabs: () => Promise.resolve({ error: null }),
    importRead: (f, ch, i) => wire(S.importRead(root, f, ch || {}, i || "")),
    importSend: (f, ch, i, fp, ids, name) => wire(S.importSend(root, f, ch || {}, i || "", fp, ids, name)),
    /* The file the shell says was dropped: `file`, or the one a leg names in DROPPED.at. */
    importDropped: () => Promise.resolve({ error: null, file: DROPPED.at || file }),
    cardHistory: (d, i) => wire(S.cardHistory(d, i)),
    discardUntouched: (d) => wire(S.discardUntouched(d)),
    close: () => { CLOSED.n++; return Promise.resolve({ error: null }); },
    desks: () => Promise.resolve({ error: null, desks: [] }),
    aiDrafts: () => Promise.resolve({ error: null, drafts: [] }),
  };
  const home = loadPage({ api, uiLang, source });
  home.page.S.host = { tour: { offered: true }, langs: S.builtLangs() };
  return { P: home.page, home };
}

async function imported(P, dir) {
  await P.ACTS.open(el({ "data-act": "open", "data-dir": dir }));
  await sleep(30);
  await dropIn(P, "rows.csv");
}
/* A file dropped, read, and its replies sent from the Import page. */
async function dropIn(P, name) {
  await P.dropTake({ name });
  await P.ACTS["im-send"]();
  await sleep(60);
}

/* Review's functions are the closure's own, reached through the stand-in's eval. */
const get = (P, n) => { try { return P.__get(n); } catch (e) { return undefined; } };
const hand = (P) => { const pile = get(P, "stkPile"); const st = P.S.stack; return pile && st ? pile()[st.at] || null : null; };

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const L = [{ code: "en" }, { code: "pl" }];
  const csv = path.join(SCRATCH, "rows.csv");
  fs.writeFileSync(csv, ["Title,Body EN,Body PL,Category", "Row 0,Text 0,Tekst 0,Delivery", "Row 1,Text 1,Tekst 1,Delivery",
    "Row 2,Text 2,Tekst 2,Delivery", "Row 3,Text 3,Tekst 3,Delivery"].join("\n") + "\n");
  /* A card of its own in each project, so the rows wait in Proposals: a project with no cards takes an import directly
     (first-day review, F5; tests/import-page.mjs ip16). */
  const HELD = "Opening hours";
  const carded = async (dir) => S.addCard(dir, (await S.addTag(dir, "shelf", { en: "Delivery", pl: "Dostawa" })).tag.id, HELD, "We open at nine.");
  const a = await S.newProject(root, "North shop", L);
  await carded(a.dir);

  const reverts = [];
  const { P, home } = pageOver(root, "en", csv, reverts);
  await P.ACTS["to-projects"]();
  const page = () => home.node("#main").innerHTML;

  /* ---- 1. NO SECOND WAY ------------------------------------------------------------------------- */

  const acts = SECOND_WAYS.filter((k) => typeof P.ACTS[k] === "function");
  const walk = WALK.filter((n) => typeof get(P, n) === "function");
  check(acts.length === 0 && walk.length === 0,
    "wy1 no act decides a row outside the stack, and the walk's functions are gone: " + JSON.stringify({ acts, walk }));

  /* ---- 5. THE IMPORT'S END: one door, into the stack --------------------------------------------- */

  await P.ACTS.open(el({ "data-act": "open", "data-dir": a.dir }));
  await sleep(30);
  await P.dropTake({ name: "rows.csv" });
  const acts5 = page();
  check((acts5.match(/data-act="im-send"/g) || []).length === 1 && textOf(acts5).indexOf("Accept all") < 0,
    "wy5a the Import page offers one door and never Accept all");
  await P.ACTS["im-send"]();
  await sleep(60);
  const sent = ((P.S.rv && P.S.rv.list) || []).find((p) => p.ok && p.pending > 0);
  const h5 = hand(P);
  check(!P.S.imps[a.dir] && P.S.section === "proposals" && !!P.S.rv && !P.S.rv.open && !P.S.rv.table && !!P.S.stack
        && !!sent && !!h5 && h5.file === sent.file && h5.src === "rows.csv" && /id="stk"/.test(page()),
    "wy5b and it opens Review, a row of the file it sent in hand, naming its source: " + JSON.stringify({ section: P.S.section, file: sent && sent.file,
      hand: h5 && h5.file, src: h5 && h5.src, open: !!(P.S.rv && P.S.rv.open) }));

  /* A SECOND FILE WAITING, read before the first in the stack's pile, so that a stack opened anywhere but on the proposal's
     own row would show it (the plant wy-want). */
  const early = path.join(SCRATCH, "aaa.csv");
  fs.writeFileSync(early, ["Title,Body EN,Body PL,Category", "Row A0,Text A0,Tekst A0,Delivery", "Row A1,Text A1,Tekst A1,Delivery"].join("\n") + "\n");
  DROPPED.at = early;
  await dropIn(P, "aaa.csv");
  DROPPED.at = "";

  /* ---- 2. THE TABLE IS A VIEW --------------------------------------------------------------------- */

  const file = sent ? sent.file : "";
  if (P.ACTS["rv-open"]) await P.ACTS["rv-open"](el({ "data-act": "rv-open", "data-file": file }));
  await sleep(30);
  const o = P.S.rv && P.S.rv.open;
  const v = page();
  const rows = (v.match(/<tr[ >]/g) || []).length - 1;
  const titles = o ? o.changes.map((c) => c.title || c.id) : [];
  check(!!o && /class="rvq"/.test(v) && titles.length === 4 && titles.every((t) => textOf(v).indexOf(t) >= 0) && rows >= 4,
    "wy2a the proposal's table still shows every row with its words: " + JSON.stringify(titles));
  const deciders = SECOND_WAYS.filter((k) => v.indexOf('data-act="' + k + '"') >= 0);
  check(deciders.length === 0 && v.indexOf('id="rvFrom"') < 0 && !/class="(door|doors|seg)[ "]/.test(v)
        && !/<span[^>]*data-v="(accept|reject)"/.test(v),
    "wy2b no control on it decides or lands, and no attribution field: " + JSON.stringify(deciders));
  const lines = (v.match(/data-act="rv-stack"/g) || []).length;
  check(lines === 1, "wy2c and exactly one line opens Review: " + lines);
  const lineText = (/<button[^>]*data-act="rv-stack"[^>]*>([\s\S]*?)<\/button>/.exec(v) || [])[1] || "";
  check(textOf(lineText).trim() === "Decide the waiting rows in Review", "wy2d the line's words: " + JSON.stringify(textOf(lineText).trim()));

  /* ---- 3. THE LINE OPENS THE STACK ----------------------------------------------------------------- */

  /* A reworded passage on the first row, put back in the view: the press is held until the view is left (604). */
  const c0 = o ? o.changes[0] : null;
  if (c0) {
    c0.segs = [{ text: "Text ", i: null }, { text: "0", was: "Zero", kind: "reword", i: 0 }];
    c0.lang = "en";
    P.paint();
  }
  const marked = page().indexOf('data-act="rv-mark"') >= 0;
  if (P.ACTS["rv-mark"] && c0) await P.ACTS["rv-mark"](el({ "data-act": "rv-mark", "data-k": c0.key, "data-i": "0" }));
  const putBack = page().indexOf('class="mk off"') >= 0 && reverts.length === 0;
  /* The sitting's hand set back to the top of the pile, where another file's row stands first. */
  const pileNow = get(P, "stkPile");
  const otherFirst = !!(pileNow && P.S.stack && pileNow()[0] && pileNow()[0].file !== file);
  if (P.S.stack) { P.S.stack.hand = null; P.S.stack.at = 0; }
  if (P.ACTS["rv-stack"]) await P.ACTS["rv-stack"](el({ "data-act": "rv-stack" }));
  await sleep(60);
  const h3 = hand(P);
  check(P.S.section === "proposals" && !!P.S.rv && !P.S.rv.open && !P.S.rv.table && /id="stk"/.test(page())
        && !!h3 && h3.file === file && otherFirst,
    "wy3a the line opens Review with the proposal's own row in hand, another file's row first on the page: "
    + JSON.stringify({ open: !!(P.S.rv && P.S.rv.open), hand: h3 && h3.file, file, otherFirst }));
  const w = reverts[0];
  check(marked && putBack && reverts.length === 1 && w.file === file && JSON.stringify(w.reverts) === JSON.stringify([{ card: c0.id, lang: "en", marks: [{ text: "0", was: "Zero", n: 0 }], seen: "Text 0" }]),
    "wy3b a passage put back in the view is written into the proposal as the view is left: " + JSON.stringify({ marked, putBack, reverts }));

  /* ---- 4. REVIEW STILL DECIDES ------------------------------------------------------------------ */

  const draft0 = ((read(a.dir, DRAFT_FILE) || {}).cards || []).filter((c) => (c.title || {}).en !== HELD);
  const first = hand(P);
  if (P.ACTS["stk-a"]) P.ACTS["stk-a"](el({ "data-act": "stk-a", "data-a": "yes" }));
  const second = hand(P);
  if (P.ACTS["stk-a"]) P.ACTS["stk-a"](el({ "data-act": "stk-a", "data-a": "no" }));
  const left4 = P.S.stack && first && second ? get(P, "stkPile")().filter((x) => x.key === first.key || x.key === second.key).length : -1;
  check(!!first && !!second && first.key !== second.key && left4 === 0,
    "wy4a A and R each answer the card in hand, and both stop waiting at once: " + left4);
  await get(P, "stkWritten")();
  await sleep(60);
  const after = ((read(a.dir, DRAFT_FILE) || {}).cards || []).map((c) => (c.title || {}).en).filter((t) => t !== HELD).sort();
  check(draft0.length === 0 && !!first && after.join("|") === first.title,
    "wy4b the accepted row is in the draft once written, with no further press, and the rejected one is not: " + JSON.stringify(after));

  /* ---- 6. AN EDIT ---------------------------------------------------------------------------------- */

  const editHtml = get(P, "editHtml");
  const e6 = typeof editHtml === "function" ? editHtml("Wrap the piece in paper as it came to you, and it will travel safely.",
    "Wrap the piece in the paper it came in, and it will travel safely.") : "";
  check(e6 === "Wrap the piece in <del>paper as it came to you,</del> <ins>the paper it came in,</ins> and it will travel safely.",
    "wy6 an edit reads as one: " + JSON.stringify(e6));

  /* ---- 7. IN POLISH -------------------------------------------------------------------------------- */

  const b = await S.newProject(root, "West shop", L);
  await carded(b.dir);
  const pl = pageOver(root, "pl", csv, []);
  await pl.P.ACTS["to-projects"]();
  await imported(pl.P, b.dir, "one");
  const plFile = ((pl.P.S.rv && pl.P.S.rv.list) || []).find((p) => p.ok && p.pending > 0);
  if (pl.P.ACTS["rv-open"] && plFile) await pl.P.ACTS["rv-open"](el({ "data-act": "rv-open", "data-file": plFile.file }));
  const tPl = pl.home.node("#main").innerHTML;
  const plLine = (/<button[^>]*data-act="rv-stack"[^>]*>([\s\S]*?)<\/button>/.exec(tPl) || [])[1] || "";
  check(textOf(plLine).trim() === "Rozstrzygnij oczekujące wiersze w części Do przejrzenia" /* was "… w Przeglądzie" until 2026-11-29 */, "wy7 in Polish, the line's words: " + JSON.stringify(textOf(plLine).trim()));

  /* ---- 8. EVERY OTHER WAY OUT OF THE VIEW WRITES ITS PRESSES ------------------------------------------ */

  /* The view of a file still waiting in `dir`, a reworded passage on its first waiting row put back by a press, held. */
  const markIn = async (dir) => {
    const waitingNow = ((await wire(S.listProposals(dir))).proposals || []).filter((p) => p.ok && p.pending > 0);
    const f = waitingNow.length ? waitingNow[0].file : "";
    P.S.section = "proposals";
    if (f) await P.ACTS["rv-open"](el({ "data-act": "rv-open", "data-file": f }));
    const c = P.S.rv && P.S.rv.open ? P.S.rv.open.changes.find((x) => !x.decided) : null;
    if (c) {
      c.segs = [{ text: "Text ", i: null }, { text: "x", was: "Ex", kind: "reword", i: 0 }];
      c.lang = "en";
      P.paint();
      await P.ACTS["rv-mark"](el({ "data-act": "rv-mark", "data-k": c.key, "data-i": "0" }));
    }
    return { f, c, sent: reverts.length };
  };
  /* The press went out once, for its own file and card, and the view holding it is gone. */
  const wrote = (m) => !!m.c && reverts.length === m.sent + 1 && reverts[reverts.length - 1].file === m.f
    && JSON.stringify(reverts[reverts.length - 1].reverts) === JSON.stringify([{ card: m.c.id, lang: "en", marks: [{ text: "x", was: "Ex", n: 0 }], seen: "Text x" }]);
  const south = await S.newProject(root, "South shop", L);
  await carded(south.dir);
  const backTo = async () => { await P.ACTS.open(el({ "data-act": "open", "data-dir": a.dir })); await sleep(30); };
  await backTo();

  const m8a = await markIn(a.dir);
  await P.ACTS.section(el({ "data-act": "section", "data-v": "cards" }));
  await sleep(30);
  check(wrote(m8a) && !(P.S.rv && P.S.rv.open), "wy8a by the rail: " + JSON.stringify({ sent: reverts.length - m8a.sent }));

  const m8b = await markIn(a.dir);
  await P.ACTS.open(el({ "data-act": "open", "data-dir": south.dir }));
  await sleep(30);
  const keptA = (P.S.tabs.find((t) => t.dir === a.dir) || {}).place || {};
  check(wrote(m8b) && !keptA.rv, "wy8b by another tab, the tab left keeping no stale view: " + JSON.stringify({ sent: reverts.length - m8b.sent }));
  await backTo();

  const m8c = await markIn(a.dir);
  await P.ACTS["to-projects"]();
  await sleep(30);
  check(wrote(m8c), "wy8c by the list of catalogs: " + JSON.stringify({ sent: reverts.length - m8c.sent }));
  await backTo();

  const m8d = await markIn(a.dir);
  const closeTab = get(P, "closeTab");
  if (typeof closeTab === "function") await closeTab(a.dir);
  await sleep(30);
  check(wrote(m8d), "wy8d by closing the tab on screen: " + JSON.stringify({ sent: reverts.length - m8d.sent }));
  await backTo();

  const m8e = await markIn(a.dir);
  const closed0 = CLOSED.n;
  const unload = (home.sandbox.heardWindow || []).filter((h) => h.type === "beforeunload");
  unload.forEach((h) => { try { h.fn({ preventDefault() {}, returnValue: true }); } catch (_) { /* not the close's */ } });
  await sleep(120);
  check(wrote(m8e) && CLOSED.n === closed0 + 1, "wy8e by the window's close, which waits for the write and then closes: "
    + JSON.stringify({ sent: reverts.length - m8e.sent, closed: CLOSED.n - closed0 }));

  /* ---- 8, continued: the disc, the list beside the view, the bubble, a drop, Back --------------------------- */

  const m8f = await markIn(a.dir);
  await P.ACTS["disc-review"](el({ "data-act": "disc-review" }));
  await sleep(30);
  check(wrote(m8f), "wy8f by the Review disc: " + JSON.stringify({ sent: reverts.length - m8f.sent }));

  const m8g = await markIn(a.dir);
  const other = ((await wire(S.listProposals(a.dir))).proposals || []).find((p) => p.ok && p.pending > 0 && p.file !== m8g.f);
  if (other) await P.ACTS["rv-open"](el({ "data-act": "rv-open", "data-file": other.file }));
  await sleep(30);
  check(!!other && wrote(m8g) && P.S.rv && P.S.rv.open && P.S.rv.open.file === other.file,
    "wy8g by Open on another file in the list beside the view: " + JSON.stringify({ sent: reverts.length - m8g.sent }));

  const m8h = await markIn(a.dir);
  if (P.ACTS["arrive-review"]) await P.ACTS["arrive-review"](el({ "data-act": "arrive-review", "data-file": m8h.f }));
  await sleep(30);
  check(wrote(m8h), "wy8h by the blue bubble's Review: " + JSON.stringify({ sent: reverts.length - m8h.sent }));

  const m8i = await markIn(a.dir);
  const late = path.join(SCRATCH, "late.csv");
  fs.writeFileSync(late, ["Title,Body EN,Body PL,Category", "Row L0,Text L0,Tekst L0,Delivery", "Row L1,Text L1,Tekst L1,Delivery",
    "Row L2,Text L2,Tekst L2,Delivery", "Row L3,Text L3,Tekst L3,Delivery"].join("\n") + "\n");
  DROPPED.at = late;
  await dropIn(P, "late.csv");
  DROPPED.at = "";
  check(wrote(m8i), "wy8i by a file dropped into the same project: " + JSON.stringify({ sent: reverts.length - m8i.sent }));

  const m8j = await markIn(a.dir);
  await P.ACTS["rv-back"](el({ "data-act": "rv-back" }));
  await sleep(30);
  check(wrote(m8j) && !(P.S.rv && P.S.rv.open), "wy8j by Back: " + JSON.stringify({ sent: reverts.length - m8j.sent }));

  /* ---- 9. THE PERSON'S OWN EDIT IS SAID AS THEIRS ---------------------------------------------------------- */

  await P.ACTS["disc-review"](el({ "data-act": "disc-review" }));
  await sleep(60);
  const h9 = hand(P);
  if (h9) await P.ACTS["stk-src"](el({ "data-act": "stk-src", "data-file": h9.file }));
  await sleep(30);
  const c9 = P.S.rv && P.S.rv.open && h9 ? P.S.rv.open.changes.find((c) => c.key === h9.row) : null;
  if (c9) {
    c9.segs = [{ text: "Text ", i: null }, { text: "x", was: "Ex", kind: "reword", i: 0 }];
    c9.lang = "en";
    P.paint();
    await P.ACTS["rv-mark"](el({ "data-act": "rv-mark", "data-k": c9.key, "data-i": "0" }));
  }
  REWRITE.on = true;
  await P.ACTS["rv-back"](el({ "data-act": "rv-back" }));
  await sleep(90);
  REWRITE.on = false;
  for (let i = 0; i < 200 && !P.S.stack.items.some((x) => h9 && x.key === h9.key && x.changed); i++) await sleep(30);
  const it9 = P.S.stack && h9 ? P.S.stack.items.find((x) => x.key === h9.key) : null;
  const card9 = it9 ? get(P, "stkCardHtml")(it9) : "";
  check(!!c9 && !!it9 && !!it9.changed && it9.changed.own && textOf(card9).indexOf("Newer text from") < 0,
    "wy9 the person's own edit to a waiting row is never said as a desk's sending it again: "
    + JSON.stringify({ changed: it9 && it9.changed }));

  /* ---- 10. AN IMPORT'S ROWS NEEDING NO CHECK, IN ONE PRESS ------------------------------------------------- */

  const st10 = P.S.stack, pile10 = get(P, "stkPile"), seen10 = get(P, "stkSeen"), view10 = get(P, "stkView"), groupPart = get(P, "stkGroupPart");
  const groupOf = get(P, "stkGroup");
  /* A group's heading as the page draws it, with its press for many where it has one. */
  const headOf = (g) => { const v = view10(); const gr = v.groups.get(g); return gr ? groupPart(gr, v).kids[0].html : ""; };
  if (st10) { st10.filter = "import"; st10.hand = null; st10.at = 0; }
  /* The hand on the first row of the import with the most rows waiting. */
  const all10 = seen10 && st10 ? seen10().filter((y) => y.kind === "import") : [];
  const count10 = (f) => all10.filter((y) => y.file === f).length;
  const x10 = all10.slice().sort((p, q) => count10(q.file) - count10(p.file))[0] || null;
  const same10 = x10 ? all10.filter((y) => y.file === x10.file) : [];
  if (x10) { st10.hand = x10.key; st10.at = pile10().findIndex((y) => y.key === x10.key); }
  /* Two of its rows held for checking first, as a row meeting a card changed here since is (src/review.mjs). */
  same10.slice(0, 2).forEach((y) => { y.held = true; });
  const clean10 = same10.filter((y) => !y.held).map((y) => y.key).sort();
  const words10 = x10 ? textOf(headOf(groupOf(x10))) : "";
  if (x10) P.ACTS["stk-a"](el({ "data-act": "stk-a", "data-a": "rest", "data-g": groupOf(x10) }));
  const took10 = st10 ? Object.keys(st10.answers).filter((k) => same10.some((y) => y.key === k)).sort() : [];
  check(same10.length >= 4 && clean10.length >= 2 && JSON.stringify(took10) === JSON.stringify(clean10)
        && same10.filter((y) => y.held).every((y) => !st10.answers[y.key]),
    "wy10a the one press takes exactly the import's rows needing no check and leaves every row held for checking first: "
    + JSON.stringify({ took: took10.length, clean: clean10.length, held: same10.length - clean10.length }));
  await get(P, "stkWritten")();
  await sleep(60);
  get(P, "stkUndo")();
  await get(P, "stkWritten")();
  await sleep(60);
  check(words10.indexOf("Accept " + clean10.length + ", leave 2 to check") >= 0,
    "wy10b it says how many it takes and how many it leaves: " + JSON.stringify(words10));
  /* One row alone under its heading, in hand: a press for many is neither offered nor taken. */
  const team10 = { key: "row:desk:d1:k", kind: "team", file: "desk-one.ec", row: "k", who: "Desk one", title: "Desk row",
    tag: "", src: "from Desk one", where: "", body: "", op: "change", held: false, sig: "t" };
  let teamWords = "", teamTook = -1;
  if (st10) {
    st10.items.unshift(team10); st10.filter = ""; st10.hand = team10.key; st10.at = pile10().findIndex((y) => y.key === team10.key);
    teamWords = headOf(groupOf(team10));
    P.ACTS["stk-a"](el({ "data-act": "stk-a", "data-a": "rest", "data-g": groupOf(team10) }));
    teamTook = st10.answers[team10.key] ? 1 : 0;
    st10.items.splice(st10.items.indexOf(team10), 1);
    st10.order.splice(st10.order.indexOf(team10.key), 1);
  }
  check(!!teamWords && teamWords.indexOf('data-a="rest"') < 0 && teamTook === 0,
    "wy10c and it is never offered for one row alone, nor taken there: " + JSON.stringify({ words: textOf(teamWords), teamTook }));

  /* ---- 11. THE PRESSES ARE WRITTEN ONCE ------------------------------------------------------------------ */

  const gate = () => { let open; GATE.p = new Promise((r) => { open = r; }); return () => { GATE.p = null; open(); }; };
  await backTo();
  const m11a = await markIn(a.dir);
  let release = gate();
  const back1 = P.ACTS["rv-back"](el({ "data-act": "rv-back" }));
  const back2 = P.ACTS["rv-back"](el({ "data-act": "rv-back" }));
  await sleep(30);
  release();
  await Promise.all([back1, back2]);
  await sleep(30);
  check(wrote(m11a), "wy11a Back pressed twice while its write is out sends one write: " + JSON.stringify({ sent: reverts.length - m11a.sent }));

  await backTo();
  const m11b = await markIn(a.dir);
  release = gate();
  const back3 = P.ACTS["rv-back"](el({ "data-act": "rv-back" }));
  await sleep(10);
  await P.ACTS.section(el({ "data-act": "section", "data-v": "cards" }));
  await sleep(30);
  release();
  await back3;
  await sleep(30);
  check(wrote(m11b), "wy11b the rail pressed while Back's write is out sends nothing more: " + JSON.stringify({ sent: reverts.length - m11b.sent }));

  /* ---- 12. THE VERB ITSELF IS IDEMPOTENT ------------------------------------------------------------------ */

  const twin = await S.newProject(root, "Twin shop", L);
  const twinBody = "AAA one BBB one CCC";
  const twinWrite = () => {
    const cat = { id: "twin-catalog", name: "twin", langs: [{ code: "en" }],
      cards: [{ id: "c-twin", title: { en: "Twin" }, body: { en: twinBody }, bodyShape: "plain" }] };
    const report = { marks: [{ card: "c-twin", lang: "en", marks: [{ at: 4, len: 3, was: "uno", kind: "reword" },
      { at: 12, len: 3, was: "uno", kind: "reword" }] }] };
    return writeTextImport(path.join(twin.dir, "inbox"), "twin.ec", cat, report).at;
  };
  const call = [{ card: "c-twin", lang: "en", marks: [{ text: "one", was: "uno", n: 0 }], seen: twinBody }];
  const twinAt = twinWrite();
  await S.revertProposalMarks(twin.dir, twinAt, call);
  const once1 = read(path.dirname(twinAt), "twin.ec").cards[0].body.en;
  let again12 = "";
  try { await S.revertProposalMarks(twin.dir, twinAt, call); } catch (e) { again12 = String(e && e.message || e); }
  const twice = read(path.dirname(twinAt), "twin.ec").cards[0].body.en;
  const marksLeft = (read(path.dirname(twinAt), "twin.lint.json").marks || []).reduce((n, m) => n + m.marks.length, 0);
  /* The same call a second time is refused in words where a twin of the passage is still marked (wy21), as it is a press in a view the file
     has moved on from; the body and its marks are what wy12a holds. */
  check(once1 === "AAA uno BBB one CCC" && twice === once1 && /changed in another window after it was shown here/.test(again12) && marksLeft === 1,
    "wy12a the same call twice leaves the body and its marks as one call does, the second refused in words where a twin is still marked: " + JSON.stringify({ once1, twice, again12, marksLeft }));
  twinWrite();
  await S.revertProposalMarks(twin.dir, twinAt, [{ card: "c-twin", lang: "en", marks: [1] }]);
  const byIndex = read(path.dirname(twinAt), "twin.ec").cards[0].body.en;
  check(byIndex === "AAA one BBB uno CCC", "wy12b a bare index still puts back the passage it names: " + JSON.stringify(byIndex));

  /* ---- 13. THE PROBE: A PRESS MADE WHILE BACK'S WRITE IS OUT, WITH THE REAL VERB ---------------------------------- */

  const penBody = "AAA one BBB two CCC three DDD";
  const penDir = path.join(twin.dir, "inbox");
  const penCat = { id: "pen-catalog", name: "pen", langs: [{ code: "en" }],
    cards: [{ id: "c-pen", title: { en: "Pen" }, body: { en: penBody }, bodyShape: "plain" }] };
  penCat.hash = (await Engine.format()).contentHash(penCat);
  writeTextImport(penDir, "pen.ec", penCat,
    { kind: "etiuda-studio-text-import-report", marks: [{ card: "c-pen", lang: "en", marks: [{ at: 4, len: 3, was: "uno", kind: "reword" },
      { at: 12, len: 3, was: "dos", kind: "reword" }, { at: 20, len: 5, was: "tres", kind: "reword" }] }] });
  const penAt = path.join(penDir, "pen.ec");
  await P.ACTS.open(el({ "data-act": "open", "data-dir": twin.dir }));
  await sleep(30);
  await P.ACTS.section(el({ "data-act": "section", "data-v": "proposals" }));
  await sleep(60);
  await P.ACTS["rv-open"](el({ "data-act": "rv-open", "data-file": penAt }));
  const cPen = P.S.rv && P.S.rv.open ? P.S.rv.open.changes.find((c) => c.id === "c-pen" && c.segs) : null;
  const press = (i) => P.ACTS["rv-mark"](el({ "data-act": "rv-mark", "data-k": cPen.key, "data-i": String(i) }));
  REAL.on = true;
  if (cPen) {
    await press(0);
    release = gate();
    const back13 = P.ACTS["rv-back"](el({ "data-act": "rv-back" }));
    await sleep(10);
    await press(1);
    await P.ACTS.section(el({ "data-act": "section", "data-v": "cards" }));
    await sleep(10);
    release();
    await back13;
    await sleep(60);
  }
  REAL.on = false;
  const penNow = (read(penDir, "pen.ec") || { cards: [{ body: {} }] }).cards[0].body.en;
  check(!!cPen && penNow === "AAA uno BBB dos CCC three DDD",
    "wy13 the probe: two passages chosen, Back's write held out between them, and the body holds exactly those two put back: "
    + JSON.stringify({ penNow, open: !!(P.S.rv && P.S.rv.open), err: P.S.err && (P.S.err.error || P.S.err), lang: cPen ? cPen.lang || "-" : "-",
      segs: cPen && cPen.segs ? cPen.segs.length : 0 }));

  /* ---- 14. A SHARED CARD'S PARTS CARRY ITS CLASH ------------------------------------------------------------ */

  const stkParts = get(P, "stkParts");
  const group = { key: "kept:g", kind: "team", verdict: "yes", card: { title: "Shared", clash: true, sig: "s" },
    members: [{ file: "a.ec", row: "r1", sig: "s1" }, { file: "b.ec", row: "r2", sig: "s2" }] };
  if (!P.S.stack) P.S.stack = { files: {}, answers: {}, items: [], passing: new Set() };
  const parts14 = typeof stkParts === "function" ? stkParts([group]) : [];
  check(parts14.length === 2 && parts14.every((x) => x.card && x.card.clash === true && x.group === group),
    "wy14 every keeper's part of a shared card changed since carries that, so a yes lands over it: " + JSON.stringify(parts14.map((x) => x.card)));

  /* ---- 15. A PRESS MADE WHILE BACK'S WRITE IS OUT IS WRITTEN TOO ------------------------------------------------ */

  await backTo();
  const m15 = await markIn(a.dir);
  m15.c.segs = [{ text: "Text ", i: null }, { text: "x", was: "Ex", kind: "reword", i: 0 }, { text: " and ", i: null },
    { text: "y", was: "Why", kind: "reword", i: 1 }];
  release = gate();
  const back15 = P.ACTS["rv-back"](el({ "data-act": "rv-back" }));
  await sleep(10);
  await P.ACTS["rv-mark"](el({ "data-act": "rv-mark", "data-k": m15.c.key, "data-i": "1" }));
  release();
  await back15;
  await sleep(30);
  const last15 = reverts[reverts.length - 1];
  check(reverts.length === m15.sent + 2 && last15 && JSON.stringify(last15.reverts[0].marks) === JSON.stringify([{ text: "y", was: "Why", n: 0 }]),
    "wy15 the press made while Back's write was out is written too before the view goes: "
    + JSON.stringify({ sent: reverts.length - m15.sent, last: last15 && last15.reverts }));

  /* ---- 16. A REFUSED WRITE NEVER UNDOES A LATER CHOICE ---------------------------------------------------------- */

  await backTo();
  const m16 = await markIn(a.dir);
  REFUSE.on = true;
  release = gate();
  const back16 = P.ACTS["rv-back"](el({ "data-act": "rv-back" }));
  await sleep(10);
  await P.ACTS["rv-mark"](el({ "data-act": "rv-mark", "data-k": m16.c.key, "data-i": "0" }));
  await P.ACTS["rv-mark"](el({ "data-act": "rv-mark", "data-k": m16.c.key, "data-i": "0" }));
  release();
  await back16;
  await sleep(30);
  REFUSE.on = false;
  const kept16 = P.S.rv && P.S.rv.reverted && P.S.rv.reverted[m16.c.key];
  check(!!(P.S.rv && P.S.rv.open) && !!kept16 && kept16["0"] === false && !!P.S.err,
    "wy16 pressed twice during a refused write, the passage stays as last chosen, its proposed words, and the refusal is said: "
    + JSON.stringify({ kept: kept16, err: !!P.S.err }));
  P.S.err = null;

  /* ---- 18 to 20. THE REVIEW, AS VERIFIED ------------------------------------------------------------ */

  /* 18. The log refuses the decision: the draft goes back, the file waits. The log is there and read, and read-only, so the
     write that replaces it is refused (Windows refuses a rename over a read-only file) after the draft has been written. */
  const logged = await S.newProject(root, "Log shop", L);
  await carded(logged.dir);
  const l18 = await S.importSend(root, csv, {}, logged.dir);
  const draftAt18 = path.join(logged.dir, DRAFT_FILE);
  const draft18 = fs.readFileSync(draftAt18, "utf8");
  const o18 = await wire(S.openProposal(logged.dir, l18.file, {}));
  const dec18 = {};
  ((o18 && o18.changes) || []).forEach((c, n) => { dec18[c.key] = n === 0 ? "reject" : "accept"; });
  const logAt18 = path.join(logged.dir, "review-log.json");
  fs.writeFileSync(logAt18, JSON.stringify({ kind: "etiuda-studio-review-log", schema: 1, reviews: [], decided: [] }), "utf8");
  fs.chmodSync(logAt18, 0o444);
  const r18 = await wire(S.decideProposal(logged.dir, l18.file, dec18, "rows.csv", null));
  fs.chmodSync(logAt18, 0o666);
  check(!!(o18 && o18.ok) && Object.keys(dec18).length > 1 && !!(r18 && (r18.error || !r18.ok))
        && fs.readFileSync(draftAt18, "utf8") === draft18 && fs.existsSync(l18.file),
    "wy18 a decision the log refuses leaves the draft as it was and the file waiting: " + JSON.stringify({ refused: !!(r18 && (r18.error || !r18.ok)),
      same: fs.readFileSync(draftAt18, "utf8") === draft18, waiting: fs.existsSync(l18.file) }));

  /* 19. A file past 64 MB in the inbox is refused by its name. */
  const hugeAt = path.join(twin.dir, "inbox", "huge.json");
  fs.writeFileSync(hugeAt, Buffer.alloc(64 * 1024 * 1024 + 1024, 32));
  const l19 = await wire(S.listProposals(twin.dir));
  const row19 = ((l19 && l19.proposals) || []).find((x) => x.name === "huge.json");
  check(!!row19 && !row19.ok && /huge\.json is larger than 64 MB, so Etiuda does not read it/.test(String(row19.refusal)),
    "wy19 an inbox file past 64 MB is listed as refused, by its name: " + JSON.stringify(row19 && row19.refusal));
  fs.writeFileSync(hugeAt, "");

  /* 20. Bring in's format 1 reader (src/engine.mjs readCatalogV1), which its door and its upgrade ask. */
  const literalAt = path.join(SCRATCH, "hand.js"), programAt = path.join(SCRATCH, "program.js");
  fs.writeFileSync(literalAt, "/* by hand */ window.PB_CATALOG = {format: 1, kind: 'playbook-catalog', cards: [{id: 'a', title: {en: 'A'},},], };");
  fs.writeFileSync(programAt, "window.PB_CATALOG = {format: 1, kind: 'playbook-catalog', cards: [], n: 1 + 1};");
  const v1 = Engine.readCatalogV1();
  let k20a = null, k20b = "";
  try { k20a = v1(literalAt); } catch (e) { k20a = null; }
  try { v1(programAt); k20b = "read"; } catch (e) { k20b = "refused"; }
  check(!!k20a && k20a.cards && k20a.cards[0].id === "a" && k20b === "refused",
    "wy20 Bring in reads a hand-written catalog as data and refuses a file that would have to run: " + JSON.stringify([k20a && k20a.cards, k20b]));

  /* ---- 21. A PRESS IN AN OLDER WINDOW IS NEVER LOST SILENTLY (the test architect's R2) ---------------------------------- */

  /* Two windows on one proposal. This one read the body before the other put back a different passage; its press on a passage
     still marked is refused in words (nothing written, the file as the other window left it), a press on a passage already put
     back is the same as the other's and stays answered, and a press made again against the newer state lands. */
  const oldBody = "AAA one BBB two CCC";
  const oldWrite = async () => {
    const cat = { id: "old-catalog", name: "old", langs: [{ code: "en" }],
      cards: [{ id: "c-old", title: { en: "Old" }, body: { en: oldBody }, bodyShape: "plain" }] };
    cat.hash = (await Engine.format()).contentHash(cat);
    const report = { kind: "etiuda-studio-text-import-report", marks: [{ card: "c-old", lang: "en", marks: [{ at: 4, len: 3, was: "uno", kind: "reword" },
      { at: 12, len: 3, was: "dos", kind: "reword" }] }] };
    return writeTextImport(penDir, "old.ec", cat, report).at;
  };
  const oldAt = await oldWrite();
  const pressOf = (text, was, seen) => [{ card: "c-old", lang: "en", marks: [{ text, was, n: 0 }], seen }];
  const bodyOf = () => read(penDir, "old.ec").cards[0].body.en;
  const marksOf = () => (read(penDir, "old.lint.json").marks || []).reduce((n, m) => n + m.marks.length, 0);
  await S.revertProposalMarks(twin.dir, oldAt, pressOf("two", "dos", oldBody));
  const mid21 = bodyOf();
  const late21 = await wire(S.revertProposalMarks(twin.dir, oldAt, pressOf("one", "uno", oldBody)));
  check(mid21 === "AAA one BBB dos CCC" && !!late21.error && !!late21.said && /changed in another window after it was shown here/.test(String(late21.error))
        && bodyOf() === mid21 && marksOf() === 1,
    "wy21a a press on a passage still marked, in a view read before another window wrote, is refused in words and writes nothing: "
    + JSON.stringify({ mid21, error: late21.error, said: !!late21.said, body: bodyOf(), marks: marksOf() }));
  const gone21 = await wire(S.revertProposalMarks(twin.dir, oldAt, pressOf("two", "dos", oldBody)));
  check(!gone21.error && gone21.ok && gone21.reverted === 0 && bodyOf() === mid21,
    "wy21b CONTROL: a press on a passage the other window already put back is answered, as it was, and changes nothing: " + JSON.stringify(gone21));
  const fresh21 = await wire(S.revertProposalMarks(twin.dir, oldAt, pressOf("one", "uno", mid21)));
  check(!fresh21.error && fresh21.reverted === 1 && bodyOf() === "AAA uno BBB dos CCC" && marksOf() === 0,
    "wy21c pressed again against the newer state, the passage is put back: " + JSON.stringify({ fresh21, body: bodyOf(), marks: marksOf() }));

  /* The page: the refusal is said, the view is read again from the file, and the held press is not kept to be refused again. */
  await oldWrite();
  await P.ACTS.open(el({ "data-act": "open", "data-dir": twin.dir }));
  await sleep(30);
  await P.ACTS.section(el({ "data-act": "section", "data-v": "proposals" }));
  await sleep(60);
  await P.ACTS["rv-open"](el({ "data-act": "rv-open", "data-file": oldAt }));
  const cOld = () => (P.S.rv && P.S.rv.open ? P.S.rv.open.changes.find((c) => c.id === "c-old" && c.segs) : null);
  const c21 = cOld();
  if (c21) await P.ACTS["rv-mark"](el({ "data-act": "rv-mark", "data-k": c21.key, "data-i": "0" }));
  await S.revertProposalMarks(twin.dir, oldAt, pressOf("two", "dos", oldBody));
  REAL.on = true;
  await P.ACTS["rv-back"](el({ "data-act": "rv-back" }));
  await sleep(60);
  REAL.on = false;
  const view21 = cOld();
  const said21 = P.errText ? P.errText() : "";
  check(!!c21 && /changed in another window after it was shown here/.test(said21) && !!view21 && bodyOf() === "AAA one BBB dos CCC"
        && !!P.S.rv.open && Object.keys(P.S.rv.reverted || {}).length === 0
        && view21.segs.filter((x) => x.i !== null && x.i !== undefined).length === 1,
    "wy21d the page says it, shows the passage as the file now holds it, and keeps no press to be refused again: "
    + JSON.stringify({ said21, open: !!P.S.rv.open, held: P.S.rv.reverted, segs: view21 && view21.segs }));
  if (view21) await P.ACTS["rv-mark"](el({ "data-act": "rv-mark", "data-k": view21.key, "data-i": String(view21.segs.find((x) => x.i !== null && x.i !== undefined).i) }));
  REAL.on = true;
  await P.ACTS["rv-back"](el({ "data-act": "rv-back" }));
  await sleep(60);
  REAL.on = false;
  check(bodyOf() === "AAA uno BBB dos CCC" && !P.S.err,
    "wy21e and pressed again in that view, the passage is put back and Back goes through: " + JSON.stringify({ body: bodyOf(), err: P.S.err && (P.S.err.frame || P.S.err.error || P.S.err) }));
  P.S.err = null;

  /* In Polish, the refusal's sentence is the table's, and an English page says the frame as it stands. */
  const frame21 = late21 && late21.said ? late21.said.frame : "";
  const pl21 = loadPage({ api: {}, uiLang: "pl", source }).page, en21 = loadPage({ api: {}, uiLang: "en", source }).page;
  pl21.S.err = late21.said; en21.S.err = late21.said;
  check(!!frame21 && en21.errText() === frame21 && /^Niczego nie przywrócono: ten fragment zmienił się w innym oknie/.test(pl21.errText()),
    "wy21f in Polish the refusal reads as the table's sentence, in English as the frame: " + JSON.stringify([en21.errText(), pl21.errText()]));

  /* ---- 22. AN ANSWER IS WRITTEN AT ONCE ------------------------------------------------------------------ */

  const many22 = await S.newProject(root, "Thirty shop", L);
  await carded(many22.dir);
  const csv22 = path.join(SCRATCH, "many.csv");
  fs.writeFileSync(csv22, ["Title,Body EN,Body PL,Category"].concat(Array.from({ length: 32 },
    (_, i) => "Many " + i + ",Words " + i + ",Slowa " + i + ",Delivery")).join("\n") + "\n");
  const Q = pageOver(root, "en", csv22, []).P;
  await imported(Q, many22.dir, "one");
  const drafted22 = (dir) => ((read(dir, DRAFT_FILE) || {}).cards || []).map((c) => (c.title || {}).en).filter((t) => t !== HELD).sort();
  const logged22 = (dir) => ((read(dir, "review-log.json") || {}).reviews || []).reduce((n, r) => n + (r.accepted || []).length, 0);
  const files22 = (dir, at) => { try { return fs.readdirSync(path.join(dir, at)).filter((f) => !f.endsWith(".lint.json")); } catch { return []; } };
  const written22 = async (R) => { await get(R, "stkWritten")(); await sleep(60); };
  const press22 = (R, a) => { R.S.stack.quiet = 0; R.ACTS["stk-a"](el({ "data-act": "stk-a", "data-a": a || "yes" })); };
  const back22 = async (R) => { get(R, "stkUndo")(); await written22(R); };
  const line22 = (R) => plain((R.S.undo && R.S.undo.said) || "");
  const pile22 = (R) => get(R, "stkPile")();
  /* Everything still waiting, drawn or not. */
  const left22 = (R) => get(R, "stkSeen")();

  const h22 = hand(Q);
  press22(Q);
  const gone22 = !!h22 && !left22(Q).some((x) => x.key === h22.key);
  await written22(Q);
  check(gone22 && drafted22(many22.dir).join("|") === h22.title && logged22(many22.dir) === 1 && files22(many22.dir, S.INBOX).length === 1
        && line22(Q) === "Saved to the draft: " + h22.title && left22(Q).length === 31,
    "an1 one answer is one write, the card gone on the press, the draft and the log holding it, and its line: "
    + JSON.stringify({ draft: drafted22(many22.dir), logged: logged22(many22.dir), line: line22(Q) }));

  const took = [h22.title];
  for (let i = 0; i < 30; i++) { took.push(hand(Q).title); press22(Q); }
  await written22(Q);
  check(new Set(took).size === 31 && drafted22(many22.dir).join("|") === took.slice().sort().join("|") && logged22(many22.dir) === 31
        && left22(Q).length === 1,
    "an2 thirty presses in a row each answer their own card, and none is lost: "
    + JSON.stringify({ pressed: new Set(took).size, drafted: drafted22(many22.dir).length, left: left22(Q).length }));

  const last = hand(Q);
  press22(Q);
  await written22(Q);
  const moved = [files22(many22.dir, S.INBOX).length, files22(many22.dir, S.DECIDED).length];
  await back22(Q);
  const h23 = hand(Q);
  check(moved.join() === "0,1" && files22(many22.dir, S.INBOX).length === 1 && files22(many22.dir, S.DECIDED).length === 0
        && drafted22(many22.dir).indexOf(last.title) < 0 && logged22(many22.dir) === 31 && !!h23 && h23.title === last.title
        && line22(Q) === "Undone: " + last.title,
    "an3 a file's last row answered leaves the inbox, and Undo brings the file, the draft, the log and the card back: "
    + JSON.stringify({ moved, inbox: files22(many22.dir, S.INBOX), decided: files22(many22.dir, S.DECIDED), hand: h23 && h23.title, line: line22(Q), err: Q.errText && Q.errText() }));

  await back22(Q);
  await back22(Q);
  check(drafted22(many22.dir).length === 29 && logged22(many22.dir) === 29 && left22(Q).length === 3 && drafted22(many22.dir).indexOf(took[29]) < 0
        && hand(Q).title === took[29],
    "an4 Ctrl Z walks back through the sitting, one press an answer: " + JSON.stringify({ drafted: drafted22(many22.dir).length, left: left22(Q).length, hand: hand(Q) && hand(Q).title }));

  press22(Q, "rest");
  await written22(Q);
  const several = [drafted22(many22.dir).length, line22(Q)];
  await back22(Q);
  check(several[0] === 32 && several[1] === "Replies saved to the draft: 3" && drafted22(many22.dir).length === 29 && left22(Q).length === 3,
    "an5 several in one press are one act, said once, and one Undo takes them all back: "
    + JSON.stringify({ several, after: drafted22(many22.dir).length, left: left22(Q).length }));

  const h26 = hand(Q);
  press22(Q);
  const flushed = await get(Q, "flush")();
  check(flushed === true && drafted22(many22.dir).indexOf(h26.title) >= 0,
    "an6 what sends what waits goes on only once the answer is written: " + JSON.stringify({ flushed, has: drafted22(many22.dir).indexOf(h26.title) >= 0 }));
  await written22(Q);

  const made = ((read(many22.dir, DRAFT_FILE) || {}).cards || []).find((c) => (c.title || {}).en === h26.title);
  await S.saveCard(many22.dir, made.id, { body: { en: "Words changed since." } });
  await back22(Q);
  const now26 = ((read(many22.dir, DRAFT_FILE) || {}).cards || []).find((c) => c.id === made.id);
  check(!!now26 && now26.body.en === "Words changed since." && !left22(Q).some((x) => x.row === h26.row)
        && /changed since/.test(Q.errText()),
    "an7 a reply changed since its answer keeps the change, and Undo is refused and says so: "
    + JSON.stringify({ body: now26 && now26.body.en, err: Q.errText() }));
  Q.S.err = null;

  const h28 = hand(Q), at28 = h28.file, row28 = ((JSON.parse(fs.readFileSync(at28, "utf8")).cards) || []).find((c) => (c.title || {}).en === h28.title);
  const before28 = drafted22(many22.dir).length;
  await rewrite(at28, [{ card: row28.id, lang: "en" }]);
  press22(Q);
  await written22(Q);
  const it28 = pile22(Q).find((x) => x.key === h28.key);
  check(drafted22(many22.dir).length === before28 && !!it28 && textOf(get(Q, "stkCardHtml")(it28)).indexOf("Not saved. It changed after it was opened.") >= 0,
    "an8 a row whose file changed after it was shown is not written22, comes back to the pile, and says why on its card: "
    + JSON.stringify({ drafted: drafted22(many22.dir).length, before28, card: it28 && textOf(get(Q, "stkCardHtml")(it28)).slice(-200) }));

  /* Two proposals for one reply, each a clean change against the published edition. */
  const east = await S.newProject(root, "East shop", L);
  await carded(east.dir);
  const share = path.join(SCRATCH, "east-share");
  fs.mkdirSync(share, { recursive: true });
  await setFolder(east.dir, share);
  await S.publishProject(east.dir, { now: "2026-12-09T10:20:00.000Z" });
  const F = await Engine.format();
  const hoursOf = () => ((read(east.dir, DRAFT_FILE) || {}).cards || []).find((c) => (c.title || {}).en === HELD);
  const base = read(east.dir, DRAFT_FILE);
  fs.mkdirSync(path.join(east.dir, S.INBOX), { recursive: true });
  [["eight.ec", "We open at eight."], ["ten.ec", "We open at ten."]].forEach(([name, body]) => {
    const doc = JSON.parse(JSON.stringify(base));
    doc.cards.find((c) => (c.title || {}).en === HELD).body.en = body;
    doc.rev = 1;
    delete doc.hash; delete doc.sig;
    doc.hash = F.contentHash(doc);
    fs.writeFileSync(path.join(east.dir, S.INBOX, name), JSON.stringify(doc, null, 1), "utf8");
  });
  const E = pageOver(root, "en", csv22, []).P;
  await E.ACTS.open(el({ "data-act": "open", "data-dir": east.dir }));
  await sleep(30);
  await E.ACTS["disc-review"](el({ "data-act": "disc-review" }));
  await sleep(60);
  const clear = pile22(E).filter((x) => !x.held).length;
  const one = hand(E);
  press22(E);
  const two = hand(E);
  press22(E);
  await written22(E);
  const first29 = hoursOf().body.en;
  const again = pile22(E).find((x) => two && x.key === two.key);
  check(clear === 2 && !!one && !!two && one.key !== two.key && first29 !== "We open at nine." && !!again && again.held === true
        && textOf(get(E, "stkCardHtml")(again)).indexOf("Not saved. ") >= 0,
    "an9a of two proposals for one reply pressed in a row only the first is written; the second comes back read against the draft as"
    + " it now stands, held, and says why: " + JSON.stringify({ clear, first29, held: again && again.held, card: again && textOf(get(E, "stkCardHtml")(again)).slice(-200) }));
  if (again) { E.S.stack.hand = again.key; E.S.stack.at = pile22(E).indexOf(again); }
  press22(E);
  await written22(E);
  const second29 = hoursOf().body.en;
  await back22(E);
  const mid29 = hoursOf().body.en;
  await back22(E);
  check(second29 !== first29 && mid29 === first29 && hoursOf().body.en === "We open at nine." && files22(east.dir, S.INBOX).length === 2
        && pile22(E).length === 2,
    "an9b accepted knowingly it is written, and Undo walks both back to the reply as it was, both files in the inbox: "
    + JSON.stringify({ second29, mid29, now: hoursOf().body.en, inbox: files22(east.dir, S.INBOX), left: pile22(E).length }));

  /* A colleague's proposal that rewords two replies, beside a new catalog of its own, published where `share` names one. */
  const pair = async (name, share) => {
    const p = await S.newProject(root, name, L);
    const shelf = (await S.addTag(p.dir, "shelf", { en: "Returns", pl: "Zwroty" })).tag.id;
    const a = (await S.addCard(p.dir, shelf, "Alpha", "Alpha text.")).card.id, b = (await S.addCard(p.dir, shelf, "Beta", "Beta text.")).card.id;
    if (share) {
      fs.mkdirSync(share, { recursive: true });
      await setFolder(p.dir, share);
      await S.publishProject(p.dir, { now: "2026-12-09T10:20:00.000Z" });
    }
    const doc = read(p.dir, DRAFT_FILE);
    doc.cards.find((c) => c.id === a).body.en = "Alpha proposed.";
    doc.cards.find((c) => c.id === b).body.en = "Beta proposed.";
    doc.rev = 1;
    delete doc.hash; delete doc.sig;
    doc.hash = F.contentHash(doc);
    const file = path.join(p.dir, S.INBOX, "colleague.ec");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(doc, null, 1), "utf8");
    const bodies = () => [a, b].map((id) => read(p.dir, DRAFT_FILE).cards.find((c) => c.id === id).body.en);
    return { dir: p.dir, a, b, file, bodies };
  };
  const reviewing = async (dir) => {
    const R = pageOver(root, "en", csv22, []).P;
    await R.ACTS.open(el({ "data-act": "open", "data-dir": dir }));
    await sleep(30);
    await R.ACTS["disc-review"](el({ "data-act": "disc-review" }));
    await sleep(60);
    return R;
  };
  const inHand22 = (R, id) => {
    const at = pile22(R).findIndex((x) => x.row && x.row.indexOf(id) >= 0);
    R.S.stack.at = at; R.S.stack.hand = at >= 0 ? pile22(R)[at].key : null;
    return at >= 0;
  };
  const offered = (R, id) => pile22(R).some((x) => x.row && x.row.indexOf(id) >= 0);

  const p30 = await pair("Refused shop");
  const R30 = await reviewing(p30.dir);
  inHand22(R30, p30.a); press22(R30); await written22(R30);
  inHand22(R30, p30.b); press22(R30); await written22(R30);
  const archived30 = files22(p30.dir, S.INBOX).length === 0;
  await S.saveCard(p30.dir, p30.b, { body: { en: "Beta edited since." } });
  await back22(R30);
  await back22(R30);
  check(archived30 && p30.bodies().join("|") === "Alpha text.|Beta edited since." && files22(p30.dir, S.INBOX).join() === "colleague.ec"
        && files22(p30.dir, S.DECIDED).length === 0 && offered(R30, p30.a),
    "an10 an earlier answer undone after the archiving one was refused brings the file back, its row offered again: "
    + JSON.stringify({ bodies: p30.bodies(), inbox: files22(p30.dir, S.INBOX), decided: files22(p30.dir, S.DECIDED) }));

  const p31 = await pair("Outside shop");
  const R31 = await reviewing(p31.dir);
  inHand22(R31, p31.a); press22(R31, "no"); await written22(R31);
  const rowB = (await S.openProposal(p31.dir, p31.file, { lang: "en" })).changes.find((c) => c.key.indexOf(p31.b) >= 0).key;
  await S.decideProposal(p31.dir, p31.file, { [rowB]: "accept" }, "Elsewhere", null, {});
  await back22(R31);
  check(p31.bodies().join("|") === "Alpha text.|Beta proposed." && files22(p31.dir, S.INBOX).join() === "colleague.ec" && offered(R31, p31.a),
    "an11 an answer undone after another door answered the last row brings the file back, its row offered again: "
    + JSON.stringify({ bodies: p31.bodies(), inbox: files22(p31.dir, S.INBOX), decided: files22(p31.dir, S.DECIDED) }));

  const p32 = await pair("Published shop", path.join(SCRATCH, "published-share"));
  const rowA = (await S.openProposal(p32.dir, p32.file, { lang: "en" })).changes.find((c) => c.key.indexOf(p32.a) >= 0).key;
  const given = await S.decideProposal(p32.dir, p32.file, { [rowA]: "accept" }, "Colleague", null, {});
  await S.publishProject(p32.dir, { now: "2026-12-10T10:20:00.000Z" });
  await S.undoAnswer(p32.dir, given.answer, { by: "A Leader" });
  const last32 = ((read(p32.dir, "review-log.json") || {}).reviews || []).slice(-1)[0] || {};
  await S.publishProject(p32.dir, { now: "2026-12-11T10:20:00.000Z" });
  const editions = fs.readdirSync(path.join(p32.dir, "archive")).sort();
  const record32 = read(p32.dir, path.join("archive", editions[editions.length - 1], "acceptances.json")) || {};
  check(last32.by === "A Leader" && !!last32.at && (last32.withdrawn || []).join() === rowA && (last32.accepted || []).length === 0
        && (record32.withdrawn || []).map((w) => w.key + " " + w.by).join() === rowA + " A Leader",
    "an12 an answer undone after a publish is recorded as taken back, by whom and when, in the log and in the next edition's record: "
    + JSON.stringify({ entry: { by: last32.by, at: last32.at, withdrawn: last32.withdrawn }, record: record32.withdrawn || null }));

  const p33 = await pair("Line shop");
  const R33 = await reviewing(p33.dir);
  inHand22(R33, p33.a); press22(R33); await written22(R33);
  const named = line22(R33);
  inHand22(R33, p33.b); press22(R33);
  await R33.ACTS["card-undo"](el({ "data-act": "card-undo" }));
  await written22(R33);
  check(named === "Saved to the draft: Alpha" && p33.bodies().join("|") === "Alpha text.|Beta proposed.",
    "an13 the line's Undo takes back the answer the line names, a later one still being written: "
    + JSON.stringify({ named, bodies: p33.bodies() }));

  const p34 = await S.newProject(root, "Group shop", L);
  await carded(p34.dir);
  const csv34 = path.join(SCRATCH, "group.csv");
  fs.writeFileSync(csv34, "Title,Body EN,Body PL,Category\nOne,First,Raz,Delivery\nTwo,Second,Dwa,Delivery\nThree,Third,Trzy,Delivery\n");
  const R34 = pageOver(root, "en", csv34, []).P;
  await imported(R34, p34.dir, "one");
  press22(R34, "rest");
  await written22(R34);
  const made34 = read(p34.dir, DRAFT_FILE).cards.find((c) => (c.title || {}).en === "Two");
  await S.saveCard(p34.dir, made34.id, { body: { en: "Second, edited." } });
  await back22(R34);
  check(drafted22(p34.dir).join() === "Two" && pile22(R34).filter((x) => x.row && x.row.indexOf("card+:") === 0).length === 2
        && plain(R34.errText()).indexOf("Replies that could not be undone: 1. The reply has changed since") === 0,
    "an14 an Undo of several takes back what it can and says how many it could not: "
    + JSON.stringify({ drafted: drafted22(p34.dir), back: pile22(R34).length, err: R34.errText() }));

  const p35 = await pair("Unlisted shop");
  const R35 = await reviewing(p35.dir);
  const api35 = R35.__get("API"), decide35 = api35.proposalDecide;
  api35.proposalDecide = async (...a) => Object.assign(await decide35(...a), { unlisted: true });
  inHand22(R35, p35.a); press22(R35); await written22(R35);
  check(R35.__get("listMissed")[p35.dir] === true,
    "an15 an answer the list of changes does not hold is said as an unlisted change is elsewhere");

  const p36 = await pair("Ordered shop");
  const third = (await S.addCard(p36.dir, read(p36.dir, DRAFT_FILE).tags[0].id, "Gamma", "Gamma text.")).card.id;
  const R36 = await reviewing(p36.dir);
  const api36 = R36.__get("API"), decide36 = api36.proposalDecide, saved36 = [];
  api36.saveCard = (d, id, patch) => { saved36.push(patch.body.en); return wire(S.saveCard(d, id, patch)); };
  let release36 = null;
  const held36 = new Promise((r) => { release36 = r; });
  api36.proposalDecide = async (...a) => { await held36; return decide36(...a); };
  const edited36 = (text) => { R36.__set("pending", { dir: p36.dir, id: third, patch: { body: { en: text } } }); return get(R36, "flush")(); };
  inHand22(R36, p36.a); press22(R36);
  const older = edited36("older");
  inHand22(R36, p36.b); press22(R36);
  const newer = edited36("newer");
  release36();
  await older; await newer; await written22(R36);
  check(saved36.join() === "older,newer",
    "an16 two edits flushed while answers are being written are saved in the order they were made: " + JSON.stringify(saved36));

  const p37 = await S.newProject(root, "Linked shop", L);
  await carded(p37.dir);
  const doc37 = read(p37.dir, DRAFT_FILE), had37 = doc37.cards.length;
  const shelf37 = Object.assign(JSON.parse(JSON.stringify(doc37.tags[0])), { id: "t-later", en: "Later", pl: "Potem" });
  doc37.tags.push(shelf37);
  const card37 = (id, title, to) => Object.assign(JSON.parse(JSON.stringify(doc37.cards[0])),
    { id, shelf: "t-later", title: { en: title, pl: title }, body: { en: title + " text.", pl: title + " tekst." } }, to ? { next: [{ to }] } : {});
  doc37.cards.push(card37("c-later-one", "Later one", "c-later-two"), card37("c-later-two", "Later two"));
  doc37.rev = 1;
  delete doc37.hash; delete doc37.sig;
  doc37.hash = F.contentHash(doc37);
  fs.mkdirSync(path.join(p37.dir, S.INBOX), { recursive: true });
  fs.writeFileSync(path.join(p37.dir, S.INBOX, "linked.ec"), JSON.stringify(doc37, null, 1), "utf8");
  const R37 = await reviewing(p37.dir);
  press22(R37, "rest");
  await written22(R37);
  const made37 = read(p37.dir, DRAFT_FILE);
  await back22(R37);
  const after37 = read(p37.dir, DRAFT_FILE);
  check(made37.cards.length === had37 + 2 && made37.tags.some((t) => t.id === "t-later") && after37.cards.length === had37
        && !after37.tags.some((t) => t.id === "t-later") && !R37.errText() && files22(p37.dir, S.INBOX).join() === "linked.ec",
    "an17 a press that adds a category and two linked replies in it is undone whole: "
    + JSON.stringify({ made: made37.cards.length - had37, left: after37.cards.length - had37, shelf: after37.tags.some((t) => t.id === "t-later"), err: R37.errText() }));

  const p38 = await pair("Renamed shop");
  const R38 = await reviewing(p38.dir);
  inHand22(R38, p38.a); press22(R38); await written22(R38);
  inHand22(R38, p38.b); press22(R38); await written22(R38);
  fs.writeFileSync(p38.file, "{}", "utf8");
  await back22(R38);
  fs.renameSync(p38.file, path.join(SCRATCH, "newer.ec"));
  await back22(R38);
  check(p38.bodies().join("|") === "Alpha text.|Beta text." && !R38.errText() && files22(p38.dir, S.INBOX).join() === "colleague-2.ec",
    "an18 a proposal back under a second name is found there when the newer file has left the inbox: "
    + JSON.stringify({ bodies: p38.bodies(), inbox: files22(p38.dir, S.INBOX), err: R38.errText() }));

  const p39 = await pair("Gone shop");
  const R39 = await reviewing(p39.dir);
  inHand22(R39, p39.a); press22(R39); await written22(R39);
  inHand22(R39, p39.b); press22(R39); await written22(R39);
  fs.renameSync(path.join(p39.dir, S.DECIDED, "colleague.ec"), path.join(SCRATCH, "taken.ec"));
  await back22(R39);
  const said39 = plain(R39.errText()), walk39 = R39.S.stack.acts.length;
  await back22(R39);
  check(/is no longer there, so this change cannot be undone$/.test(said39) && walk39 === 1 && R39.S.stack.acts.length === 0
        && p39.bodies().join("|") === "Alpha proposed.|Beta proposed.",
    "an19 an Undo whose proposal is gone says so and leaves the walk, so Ctrl Z goes on: "
    + JSON.stringify({ said: said39, walk: walk39, then: R39.S.stack.acts.length }));

  /* A NEW REPLY'S OTHER PARTS stand beside its words, each under its name. */
  const p40 = await S.newProject(root, "Parts shop", L);
  const s40 = (await S.addTag(p40.dir, "shelf", { en: "Returns", pl: "Zwroty" })).tag.id;
  const q40 = (await S.addTag(p40.dir, "request", { en: "about a late parcel", pl: "o paczce" }, { en: "Late parcel", pl: "Paczka" })).tag.id;
  const a40 = (await S.addCard(p40.dir, s40, "Alpha", "Alpha text.")).card.id;
  const doc40 = read(p40.dir, DRAFT_FILE);
  doc40.cards.push({ id: "c-refunds", title: { en: "Refunds", pl: "Zwrot" }, body: { en: "We refund in a week.", pl: "Zwracamy w tydzie\u0144." },
    shelf: s40, requests: [q40], k: "money back", next: [{ to: a40 }], note: { en: "Check the order.", pl: "Sprawd\u017a zam\u00f3wienie." } });
  delete doc40.hash; delete doc40.sig; doc40.hash = F.contentHash(doc40);
  fs.mkdirSync(path.join(p40.dir, S.INBOX), { recursive: true });
  fs.writeFileSync(path.join(p40.dir, S.INBOX, "colleague.ec"), JSON.stringify(doc40, null, 1), "utf8");
  const R40 = await reviewing(p40.dir);
  const item40 = R40.S.stack.items.find((x) => x.row && x.row.indexOf("c-refunds") >= 0);
  const html40 = item40 ? get(R40, "stkCardHtml")(item40) : "";
  const side40 = [...String(html40).matchAll(/<h4>(.*?)<\/h4>(.*?)(?=<h4>|<div class="ba-keys")/g)].map((m) => plain(m[1]) + ": " + textOf(m[2]));
  check(side40.join("|") === ["Polish: Zwracamy w tydzie\u0144.", "Title (Polish): Zwrot", "Scenarios: Late parcel", "Keywords: money back",
    "Next replies: Alpha", "Note (English): Check the order.", "Note (Polish): Sprawd\u017a zam\u00f3wienie."].join("|"),
    "an20 a new reply shows its title in the other language, its scenarios, keywords, next replies and note, under their names: "
    + JSON.stringify(side40));

  /* ---- THE PLANTS -------------------------------------------------------------------------------- */

  if (process.env.TRIAGE_LEG) return finish(argv, true);
  copyPlants({
    root: ROOT, self: fileURLToPath(import.meta.url), label: "triage", onlyVar: "TRIAGE_LEG",
    plants: [
      { mark: "answer-since", leg: "an10", rel: "src/studio.mjs", line: "" },
      { mark: "stk-new-parts", leg: "an20", rel: "ui/app.js", line: "" },
      { mark: "stk-flush", leg: "an6", rel: "ui/app.js", line: "" },
      { mark: "wy-line", leg: "wy2c", rel: "ui/app.js", line: "" },
      { mark: "wy-seg", leg: "wy2b", rel: "ui/app.js", line: "      + '<td style=\"text-align:right\"><span data-act=\"rv-decide\" data-v=\"accept\">' + (c.decided" },
      { mark: "wy-want", leg: "wy3a", rel: "ui/app.js", line: "" },
      { mark: "wy-flush", leg: "wy3b", rel: "ui/app.js", line: "" },
      { mark: "wy-apply", leg: "wy4b", rel: "ui/app.js", line: "        const r = { ok: true, accepted: [], rejected: [] };" },
      { mark: "wy-door", leg: "wy5b", rel: "ui/app.js", line: "" },
      { mark: "wy-rail", leg: "wy8a", rel: "ui/app.js", line: "" },
      { mark: "wy-leave", leg: "wy8b", rel: "ui/app.js", line: "" },
      { mark: "wy-leave", leg: "wy8c", rel: "ui/app.js", line: "" },
      { mark: "wy-leave", leg: "wy8d", rel: "ui/app.js", line: "" },
      { mark: "wy-close", leg: "wy8e", rel: "ui/app.js", line: "    const presses = false;" },
      { mark: "wy-load", leg: "wy8f", rel: "ui/app.js", line: "" },
      { mark: "wy-opened", leg: "wy8g", rel: "ui/app.js", line: "" },
      { mark: "wy-rvload", leg: "wy8h", rel: "ui/app.js", line: "" },
      { mark: "wy-load", leg: "wy8i", rel: "ui/app.js", line: "" },
      { mark: "wy-back", leg: "wy8j", rel: "ui/app.js", line: "      if (false) return;" },
      { mark: "wy-own", leg: "wy9", rel: "ui/app.js", line: "        st.changed[x.key] = { who: x.who, own: false };" },
      { mark: "stk-held", leg: "wy10a", rel: "ui/app.js", line: "    && (y.kind === \"team\" || y.kind === \"import\") && !y.members);" },
      { mark: "wy-clean-words", leg: "wy10b", rel: "ui/app.js", line: "        + esc(T(\"Accept all {N}\", { N: many.length })) + \"</button>\" : \"\");" },
      { mark: "wy-once", leg: "wy11a", rel: "ui/app.js", line: "" },
      { mark: "wy-once", leg: "wy11b", rel: "ui/app.js", line: "" },
      { mark: "rv-seen", leg: "wy12a", rel: "src/studio.mjs", line: "    const stale = false;" },
      { mark: "wy-applied", leg: "wy13", rel: "ui/app.js", line: "      if (back && !back.error) { stkOwnEdit(file); return true; }" },
      { mark: "wy-held-part", leg: "wy14", rel: "ui/app.js", line: "    recs.forEach((r) => (r.members || []).forEach((m) => parts.push(Object.assign({}, r, { key: r.key + \"|\" + m.file, file: m.file, row: m.row, card: { sig: m.sig }, group: r }))));" },
      { mark: "wy-all", leg: "wy15", rel: "ui/app.js", line: "" },
      { mark: "wy-newest", leg: "wy16", rel: "ui/app.js", line: "      if (on[i]) delete on[i]; else on[i] = true;" },
      { mark: "k-commit", leg: "wy18", rel: "src/review.mjs", line: "" },
      { mark: "k-cap", leg: "wy19", rel: "src/studio.mjs", line: "    return fs.promises.stat(f).then((st) => (false ? TOO_BIG" },
      { mark: "rv-said", leg: "wy21a", rel: "src/studio.mjs", line: "    const stillMarked = false;" },
      { mark: "wy-reread", leg: "wy21d", rel: "ui/app.js", line: "" },
      { mark: "k-data", leg: "wy20", rel: "src/engine.mjs", line: "    fs.readFileSync, (code) => createRequire(import.meta.url)(\"node:vm\").runInNewContext(code, Object.create(null), { timeout: 5000 }), true," },
    ],
    check, skip,
  });
  return finish(argv);
}

function finish(argv, child) {
  process.stdout.write("\ntriage  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  if (!child && asserted !== EXPECTED) {
    process.stdout.write("triage  expected " + EXPECTED + " assertions, ran " + asserted + "\n");
    failed++;
  }
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "triage");
  else process.stdout.write("triage  kept " + SCRATCH + "\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stdout.write("triage  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
