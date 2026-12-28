/* WHAT THE SCREENS ASK THE DISK FOR. One module, called only from shell/main.js, and every
 * function here is a whole verb the authoring screen performs: list the projects, open one,
 * save a card, lint, plan a publish, publish. The page never names a path of its own.
 *
 * IT RE-IMPLEMENTS NOTHING THE ENGINE HAS. The hash, the canonical form, the ids and the lint
 * all arrive through src/engine.mjs, the one door to the pin, and publishing is src/publish.mjs
 * unchanged - the screen's Publish and `node tools/publish.mjs` call the same function with the
 * same arguments, which is what makes "publish from the screen equals publish from the command
 * line" a thing a test can assert byte for byte rather than a thing this file promises.
 *
 * A PROJECT IS A FOLDER, and the folder is the customer's, not Studio's: project.json beside
 * the draft, an `archive` folder of editions, and the notes inside each edition. Studio keeps
 * nothing about a catalog in its own settings, so a project copied to another machine is whole.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import * as Engine from "./engine.mjs";
import { readImport, buildImport } from "./reading.mjs";
import { writeImport, awaitingCards, NO_CATEGORY, REPORT_KIND as IMPORT_REPORT } from "./import.mjs";
import { isPasteFile, pasteFileIn, cellsFile, isPastedTable } from "./paste.mjs";
import { attempt, looksLikeZip, runningText } from "./source.mjs";
import { FIELDS } from "./mapping.mjs";
import { unknownTokens, tokensMet, untold, noteless } from "./placeholders.mjs";
import { lintSaid, displayLintSaid, importLintSaid } from "./lint-said.mjs";
import { likelyCommitment } from "./commitment.mjs";
import { cardNumbers, syncChangedWatches, changedNumberRows, dismissWatches } from "./numbers.mjs";
import { newCardId, findRows, replaceRows, unknownIds, retireMany, moveMany, deleteMany, renameVariableIn } from "./bulk.mjs";
import { exportCsv, RETIRED_ONLY } from "./export-csv.mjs";
import { personName } from "./full-name.mjs";
import { reviewProposal, putAway, unknownHeadKeys, readLog, besideOf, deskOf, openedDeskFile, deskLabel, deskFilesIn, DECIDED, DESKS, REVIEW_LOG, teamKeyOf, recordAccepted, writeLog, whoDecides, sha256, namedBy, parseKey } from "./review.mjs";
import { variablesOf, tagWords, cardsUsing, variablesUsing, tagInUse, unlinkTags, dropLinksTo } from "./tag-links.mjs";
import * as Drafts from "./model-drafts.mjs";
/* THE MARKS ARE src/import-text.mjs's AND SO IS THE ARITHMETIC ON THEM. This module cuts a
   body at them and puts one back; neither operation is written twice. */
import { markSegments, revertMark, writeTextImport, knownFiling, importPieceCount } from "./import-text.mjs";
import { decode } from "./csv.mjs";
import { comparedOf, storiesIn, storyOf, tellNow } from "./revision-story.mjs";
import { diffCatalogs, readCatalogDocument, catalogFromText } from "./diff.mjs";
import { auditFor, writePack } from "./audit.mjs";
import { readKeyFile, defaultKeyFile, keyIdFor, unlockKey, pairOf, openLeadBox, statsKeysOf, signCatalog, signatureHolds, ensureLeadBox, keepLeadBox, recoverySecret } from "./sign.mjs";
import { handUpsDue, KEPT_DIR } from "./move.mjs";
import { openLeadBook, sealLeadBook } from "./lead-book.mjs";
import { readTeam, heldTeam, heldCopy, newTeam, withName, teamNameOf, withSealed, withCatalog, withoutCatalog, withExportsSealed, withSharing, withSignin, withChannel, withHandover, writeTeam, teamPath, newEpoch, withRecovery, openRecovery, recoveryOf,
  rosterName, withFullNames, revsFile, conflictSiblingName, revFloor, raiseRevFloor, forkRevFloor } from "./team.mjs";
import { HEAD_NAME, headOf, headGone, editionsLed, readGrant } from "./relay.mjs";
import { catalogFiles } from "./kept-apart.mjs";
import { RING_KIND, RING_FORMAT, readRingFile, ringPath, addToRing, entryFor } from "./ring.mjs";
import { listJoins, admitWaiting, closeRequest, unmarkRequest, seatAsked } from "./join.mjs";
import { markRemoved, removedOf, offTime, removalsOn, clearKeyPending, teamsFile, folderHere, placesOf, askedOf, askedLetIn, askedDoorDesks,
  REFUSAL_TEAMS_UNREADABLE, studioTeammates, keptTeam, teamHeldBy, endTeam, relayTeams, madeOf } from "./team-store.mjs";
import { hintOf, readSeat, checkSeat } from "./desk-seat.mjs";
import { removedHeld, deskSnapshot } from "./removed.mjs";
import { FLAGS_FILE, validateDeskFlags, deskAllowedForFlags, readFlagStore, settledSetOf, unsettledDeskFlags, aggregateWaitingFlags, flagDigest, passedEntries,
  writeFlagStore, flagsInReviewCount, flagsWaiting, flagKeep, flagsAnswered, removedAt } from "./flags.mjs";
import { draftPrint, nothingNew, owedLast, finishPublish, pressesIn, othersOwe, sendOwed, takeIn, otherStands } from "./publish.mjs";
import { keepAsks } from "./authored.mjs";
import { baseHeld as revisionHeld } from "./authored-place.cjs";
import { authoredHomes } from "./authored-home.mjs";
import { PASSED_FILE, PASSED_IN, readPassedIn, passedInItems, passedUnread } from "./passed-store.mjs";
import * as Passed from "./authored-passed.mjs";
import * as Pass from "./authored-pass.mjs";
import { ANSWERS_FILE, actAt, answeredElsewhere, answersKey, flagsSent, homesOf, keepFormer, setAsideAnswers } from "./authored-answers.mjs";
import { DESK_FILE_HEADER, unmarked, nextOnce } from "./format-fields.mjs";
import { OTHERS_STAY, rowsOf, teamsOf, teamRow, withRow, withoutRow, owedOf, sentRow, owingRow, plainRow, teamsShown, othersOf, withOthers, othersTold, othersShown } from "./on-teams.cjs";
import { readStatsAll, readSpan, writeSpan, rowOf, HEAD, refusalLines, viewsOf, peopleOf, personOf, rowFor, entryOf, coveredBy,
         viewBlocks, spanKept, spanCounted, spanTrackOf, spanPresetRows, ymd } from "./stats.mjs";
import { writeStatsBook } from "./stats-book.mjs";
import { readAllTeams } from "./team-reader.mjs";
/* EVERY REFUSAL A PERSON CAN MEET AT A SCREEN GOES THROUGH refuse(), which keeps the English as
   the Error's message and carries the frame and its variables beside it so the page can say the
   same thing in Polish (board 523). A plain `throw new Error` below is deliberate and means one
   of two things: the sentence names a flag or a tool and can only come from a command line, or
   it reports a fault in this program rather than in what a person did. See src/refusal.mjs. */
import { refuse, refusalOf, counted, say, langNamed, quoted } from "./refusal.mjs";
import { plainMarkerIn, plainMarkerAmong, replyName, heldMarkerSaid, MARKER_HERE, MARKER_THERE } from "./plain-marker.mjs";
import { ENGINE_FLOOR, versionBelow, versionParts } from "./engine-floor.mjs";
import { readJson } from "./plain-json.mjs";
/* DATE MODIFIED (board 982): a card's or a tag's date is written at publish and is never a change, so every comparison of
   the draft with an edition here goes through sameOf, which leaves it out (src/dated.mjs). */
import { CHANGES_FILE, DATE_KEY, editedOf, sameOf, standing, noted, undated, undatedDoc } from "./dated.mjs";
import { findingKey, cardHash, findingsLeftOf, withoutLeft, withLeft } from "./findings-left.mjs";
import { writeWhole, renamePatiently, OWNER_ONLY, refusedRead, readOwn, readSound } from "./whole-write.cjs";
import { stampProject, readPatiently, napSync } from "./stamp-project.mjs";
import { createRequire } from "node:module";
import { HOLD_FILE } from "./root-hold.cjs";
/* Required, not imported: the shell does not load these two at start, and a CommonJS file reached only by an ES import is
   linked and run apart, so a require cache cleared between the two leaves newer Node asserting. */
const requireHere = createRequire(import.meta.url);
const { dateChange, CHANGE_FIELD } = requireHere("./catalog-travel.cjs"), STILL = { still: true };
const { redoOnStale, STALE_MS, STALE_PAUSE_MAX_MS } = requireHere("./stale-redo.cjs");
const { cloudOf } = requireHere("./where.cjs");
import {
  publishFull, catalogAsItStands, signedEarlier, revAhead, leadPubOf, keptIn, owedHeld, elsewhereIn, unsentIn, sentIn, sentRecord, teamKnown, revisionsIn, revisionAt, newerHeld, nextEdition, carryEdition, readProject, editionsIn, archivedCatalog, lintOf, awaitingOf, editionRules,
  viewInput,
  json, primaryOf, fileSlug, suggestFileName, fixedName, projectName, holdsId, EMPTY_SLUG_REFUSAL,
  DEVICE_NAME,
  PROJECT_FILE, DRAFT_FILE, plainName, ARCHIVE, CATALOG_IN_ARCHIVE, NOTES_IN_ARCHIVE, NO_NOTES, REPORT_IN_ARCHIVE,
} from "./publish.mjs";

/* TWO ACTS MINT AN ID FROM WORDS AND BOTH REFUSE IN THE SAME WORDS, so the frame is named once: a
   frame is the key of the page's table, and two copies of one sentence would be two keys the
   copywriter has to keep in step by hand. */
/* A WINDOWS DEVICE NAME IS NO FOLDER THE DESKTOP'S OWN TOOLS CAN OPEN: PowerShell and backup
   tools read `con` as the console, in any case. The folder alone takes a suffix (DEVICE_NAME is
   src/publish.mjs's, which names files by the same rule). */
function projectDir(root, stem) {
  return path.join(root, DEVICE_NAME.test(stem) ? stem + "-project" : stem);
}

/* A NEW CATALOG'S ID IS RANDOM, made once at creation and kept by every edition, never derived
   from its name, since an id minted from a name freezes that name. THE FOLDER IS NAMED BY THE
   RULE THE ENGINE NAMES A CATALOG'S FILE BY, from the name typed, which project.json keeps as typed. */
function newCatalogId(F) {
  const id = crypto.randomUUID();
  if (!F.idOk(id)) throw new Error("a random catalog id failed the format's id rule: " + id);
  return id;
}
function newProjectDir(root, name) {
  return projectDir(root, Engine.fileStem()(name));
}

const ID_REFUSAL = "{TEXT} gives the id {ID}, which the format refuses: an id is 3 to 64"
  + " characters of a to z, 0 to 9 and the hyphen";

/* THE FOUR A PERSON MEETS WHEN THEY DECLARE A LANGUAGE (board 579), named here for the reason
   above: two of them are raised from both the new-project path and the settings screen, and two
   copies of one sentence would be two keys the copywriter has to keep in step by hand. Each
   puts its counted nouns at the head of a clause, behind a colon, because a counted phrase in
   Polish is nominative and can stand nowhere else. */
const LANG_CODE_REFUSAL = "A language code is two or three letters.";
const LANG_TWICE_REFUSAL = "The catalog already has this language.";
const LANG_NONE_REFUSAL = "a catalog speaks at least one language, and none was declared";
const LANG_LAST_REFUSAL = "{CODE} is the only language this catalog declares, and a catalog"
  + " speaks at least one";
/* words: placeholder. "Cards pinned to it: {PINS}." is new in both sentences; the rest is unchanged. */
const LANG_GOING_REFUSAL = "removing {CODE} discards its text and nothing else holds a copy: {CARDS}, {INTENTS}, {CATS}. Replies pinned to it: {PINS}. Ask again to remove it.";
/* Said only when an archived edition still holds text in this language,
   so the sentence above would be false. */
const LANG_GOING_HELD_REFUSAL = "removing {CODE} discards its text from the draft: {CARDS}, {INTENTS}, {CATS}. Replies pinned to it: {PINS}. Published revisions keep the text they were published with, and the removal can be undone from the list of changes in the Publish window, until the next publish. Ask again to remove it.";
const LANG_PRIMARY_REFUSAL = "every reply must carry the primary language, and some have no {CODE} text: {CARDS}. Ask again to make it the primary.";


/* A PROJECT FILE THAT WILL NOT PARSE IS SAID TO BE DAMAGED, BY NAME, AND LEFT AS IT IS (sense pass
   2, finding 8): the parser's own sentence named neither the file nor a way on, and the list
   dropped the project without a word. A fault of the disk itself is rethrown for the shell. */
function readOrRefuse(at, seen) {
  try {
    if (!seen) return readPatiently(() => readJson(at));
    /* The bytes are read once and parsed from that one read, so that what a verb changes and what it later swears it read are the same file. */
    const raw = readPatiently(() => fs.readFileSync(at));
    const doc = JSON.parse(raw.toString("utf8").replace(/^\uFEFF/, ""));
    seen.raw = raw;
    return doc;
  } catch (e) {
    if (e && typeof e.code === "string") throw e;
    const home = path.dirname(at);
    if (editionsIn(home).length) throw refuse("{FILE} is damaged and cannot be read, so this catalog"
      + " cannot open. Studio has left the file as it is; every"
      + " published rev is kept whole in {ARCHIVE}.", { FILE: at, ARCHIVE: path.join(home, ARCHIVE) });
    throw refuse("{FILE} is damaged and cannot be read, so this catalog cannot open. Studio"
      + " has left the file as it is.", { FILE: at });
  }
}

/* A SAVE THAT FOUND THE DRAFT CHANGED UNDER IT READS IT AGAIN AND REDOES ITS CHANGE ON WHAT IS THERE. Two Studios on one projects
   root (src/whole-write.cjs says how a write finds out) take turns this way and neither reverts the other. It is asked again by
   redoOnStale (stale-redo.cjs) for as long as STALE_MS, a little apart and by chance with the pause growing, so that two writers do not meet at the same
   moment for ever; a draft that still is not free after that, or another Studio's lock that will not let go, is a refusal
   marked as the disk's, so the page keeps the edit and sends it with the next save and at the close. The budget is a time
   and not a count: twelve tries a few milliseconds apart ran out in about
   300 ms, and a second Studio rewriting the draft every millisecond through a slow share met every one of them. The time is
   the lock's own wait (whole-write.cjs, LOCK_WAIT_MS). The sentence is the engineer's, a placeholder for the copywriter. */
async function unlessStale(dir, once) {
  const home = path.resolve(dir);
  try { return await redoOnStale(once); }
  catch (e) {
    if (!(e && (e.stale || e.locked || e.stuck))) throw e;
    if (e.stuck) throw Object.assign(refuse("Studio could not remove the folder {LOCK}, left by a copy of Studio that stopped while saving, "
      + "so this change is not saved yet. Once that folder is deleted, it is saved with the next change "
      + "or on leaving the catalog.", { LOCK: e.stuck }), { disk: true });
    throw Object.assign(refuse("Another copy of Studio is saving this catalog in {DIR}, so this change is not saved yet. It is "
      + "saved with the next change or on leaving the catalog.", { DIR: home }), { disk: true });
  }
}

/* ---- the projects in a folder ---------------------------------------------------------------
 *
 * A PROJECT IS RECOGNISED BY ITS DRAFT, not by its name. An immediate subfolder is a project if
 * it holds project.json, or a single `<stem>.draft.json`, which is what `node tools/import.mjs`
 * leaves behind. The second form has no project.json until somebody opens it: listing a folder
 * is a read, and a program that writes into a folder merely because it was looked at is a
 * program nobody can point at a share.
 */
function draftsIn(dir) {
  try { return fs.readdirSync(dir).filter(n => /\.draft\.json$/i.test(n)); }
  catch { return []; }
}

function projectAt(dir) {
  const at = path.join(dir, PROJECT_FILE);
  let p, has = true;
  try { p = readOrRefuse(at); }
  catch (e) { if (!e || (e.code !== "ENOENT" && e.code !== "ENOTDIR")) throw e; has = false; }
  if (has) {
    const draftName = p.draft || DRAFT_FILE;
    /* A DRAFT NAME IS ONE PLAIN SEGMENT, a file in this folder. project.json is joined to the folder as a path, so a name that goes up
       (`..\South lamps\draft.json`) made every save and open here write and read another project's draft (the editing review of
       2026-11-22). Nothing in Studio writes such a name; this is for a project.json edited or damaged by hand, which is not a catalog. */
    if (!plainName(draftName)) return null; /* plant:esv-draft-name */
    if (!fs.existsSync(path.join(dir, draftName))) return null;
    return { project: p, draftName, born: false };
  }
  const found = draftsIn(dir);
  if (found.length !== 1) return null;           /* none, or two, and Studio will not guess */
  const draft = readOrRefuse(path.join(dir, found[0]));
  return {
    project: {
      id: draft.id || "",
      rev: Number.isFinite(+draft.rev) ? +draft.rev : 0, edition: draft.date || "",
      draft: found[0], folder: null,
    },
    draftName: found[0], born: true,
  };
}

/* The counts the rail and the project list show, each by one rule, stated here because a number
   on a screen whose rule is not written down is an impression. Cards: entries in `cards`.
   Intents: tags of kind `request`. Categories: tags of kind `shelf`. These are the draft's, as
   written. The published file is counted by the desk's own rule instead (src/publish.mjs, the
   pinned shell's ecCounts), which agrees on all three but where no request has a clause in the
   primary language: the desk then counts no intents, because it offers none. */
function countsOf(draft) {
  const tags = draft.tags || [], all = draft.cards || [], retired = all.filter(c => c && c.retired).length;
  return {
    cards: all.length - retired, /* a retired reply is counted apart, as nobody is offered it */
    retired,
    intents: tags.filter(t => t.kind === "request").length,
    cats: tags.filter(t => t.kind === "shelf").length,
  };
}

/* ---- the languages a catalog declares (board 579) ----------------------------------------
 *
 * TWO SETS, AND CONFUSING THEM IS THE FAULT THIS SECTION EXISTS TO PREVENT (decision A1.3 of
 * 2026-09-11). A catalog DECLARES a language; a build of the engine HAS SOMETHING OF ITS OWN for
 * one. The declared set is open and is the manager's to choose; the engine's is closed and is
 * the pin's, and `Engine.langSupport()` reads it from the pin rather than from a copy here.
 *
 * A language outside the engine's set is carried, and `grammared` says which rows are inside it.
 *
 * THE COUNTS ARE COMPUTED ONCE, HERE, and travel with every verb that touches the draft. The
 * screen shows them on every row and the removal spends them in its warning; two
 * implementations of one count is how a warning comes to say a number the act then disproves.
 */
const LANG_CODE = /^[a-z]{2,3}$/;

/* THE OLDEST DESK A CATALOG THIS STUDIO WRITES ASKS FOR, stamped into every new draft as `minEngine` and
   said by the About's "Publishes for" row, which reads it from here through the host rather than typing it
   again (tests/studio-about.mjs holds every literal `minEngine` under src/ to this one). */
const MIN_ENGINE = ENGINE_FLOOR;

/** Is there text under this code in this map? An empty string is no text, as it is everywhere
 *  else in this program: a field emptied on purpose is a field with nothing in it. */
const inLang = (o, code) => !!String(((o || {})[code]) || "").trim();

/** What one declared language holds, field by field, so that a warning can spend the same
 *  numbers the removal will. `cards` is cards with ANY text in it, which is what the row says;
 *  the field counts are what the removal block itemises. `pins` is cards whose language pin is
 *  this language: the removal clears each, and the confirmation counts them. */
function langUses(draft, code) {
  const cards = draft.cards || [], tags = draft.tags || [];
  const titles = cards.filter(c => inLang(c.title, code)).length;
  const bodies = cards.filter(c => inLang(c.body, code)).length;
  const notes = cards.filter(c => inLang(c.note, code)).length;
  /* An intent counts where any of its three texts is in the language, since removeLang takes all three (the test
     architect's F2): one whose Polish is only its topic or its comment action loses words too. */
  const intents = tags.filter(t => t.kind === "request"
    && (inLang(t.clause, code) || inLang(t.topic, code) || inLang(t.action, code))).length; /* plant:f2-uses */
  const cats = tags.filter(t => t.kind === "shelf" && inLang(t.label, code)).length;
  /* A variable counts where any rule writes words in the language, since removeLang takes them all. */
  const vars = variablesOf(draft).filter(d => d && Array.isArray(d.rules) && d.rules.some(r => r && inLang(r.write, code))).length;
  /* The same predicate the clearing uses, so the confirmation cannot name a number the act then disproves. */
  const pins = cards.filter(c => c.lockLang === code).length; /* plant:f2-pins */
  /* The greeting's phrases, the ignored words and the draft's revision note, which go with the language too. */
  const many = (v) => (Array.isArray(v) ? v.filter(x => String(x || "").trim()).length : v ? 1 : 0);
  return {
    code,
    cards: cards.filter(c => inLang(c.title, code) || inLang(c.body, code)
                             || inLang(c.note, code)).length,
    titles, bodies, notes, intents, cats, vars, pins,
    greet: many(draft.greet && draft.greet[code]),
    stop: many(draft.stop && draft.stop[code]),
    revNotes: inLang(draft.notes, code) ? 1 : 0,
    total: titles + bodies + notes + intents + cats + vars,
  };
}


/* The declared languages with no greeting. The team's own GREET rules replace the rest, and count only by the rule that writes
   when no other holds; else each of the three parts of the day is written, in the catalog's table or by the engine. */
function noGreetingIn(draft) {
  const own = variablesOf(draft).find((d) => d && d.name === "GREET"), built = Engine.greetLangs();
  const rest = own && (own.rules || []).find((r) => r && !(r.when && r.when.length));
  const greets = (code) => {
    if (own) return !!rest && inLang(rest.write, code);
    const said = (draft.greet || {})[code];
    return said ? [0, 1, 2].every((i) => String(said[i] || "").trim()) : built.includes(code);
  };
  return (draft.langs || []).map((l) => l.code).filter((code) => !greets(code));
}

/** What a language could not be the primary of: replies with no title or no body in it, scenarios with neither form, categories with no name. */
function langLacking(draft, code) {
  const tags = draft.tags || [];
  const cards = (draft.cards || []).filter(c => !inLang(c.title, code) || !inLang(c.body, code)).length;
  const intents = tags.filter(t => t.kind === "request" && !inLang(t.clause, code) && !inLang(t.topic, code)).length;
  const cats = tags.filter(t => t.kind === "shelf" && !inLang(t.label, code)).length;
  return { cards, intents, cats, total: cards + intents + cats };
}

/** Languages an archived edition still holds text in. "No other copy" is true only when this
 *  set does not contain the code: the archive is a copy of what was published. */
function langsHeldInArchive(home) {
  const held = new Set();
  const eds = editionsIn(home);
  for (const ed of eds) {
    let cat = null;
    try { cat = archivedCatalog(home, ed); } catch { cat = null; }
    if (!cat) continue;
    for (const l of cat.langs || []) {
      if (!l || !l.code || held.has(l.code)) continue;
      const u = langUses(cat, l.code);
      if (u.total > 0 || u.greet || u.stop) held.add(l.code);
    }
  }
  return held;
}

/** Every declared language with its counts and the totals it is counted against. One call per verb, never one per row. `home` is
 *  the project directory when the caller has one, so each row can say whether an edition still holds that language; without it,
 *  `held` is false. */
function langState(draft, home) {
  const declared = (draft.langs || []).filter(l => l && l.code);
  const held = home ? langsHeldInArchive(home) : new Set();
  const builtIn = Engine.builtInLangs();
  return {
    builtIn,
    commentLang: draft.commentLang || "",
    of: Object.assign(countsOf(draft), { cards: (draft.cards || []).length, vars: variablesOf(draft).length }),
    rows: declared.map((l, i) => Object.assign(langUses(draft, l.code), {
      /* The language's own name where the platform has one; else what a person wrote, which beats the code's capitals. */
      name: ownName(l.code) || String(l.label || "").trim() || String(l.code).toUpperCase(),
      label: l.label || "",
      primary: i === 0,
      grammared: builtIn.indexOf(l.code) >= 0,
      held: held.has(l.code),
    })),
  };
}

function lastPublishOf(dir) {
  const eds = sentIn(dir);
  if (!eds.length) return null;
  const last = eds[eds.length - 1];
  const at = path.join(dir, ARCHIVE, last, REPORT_IN_ARCHIVE);
  /* The report carries no timestamp on purpose: two publishes of one project must give the same
     bytes, and a clock inside the record is the usual way that stops being true. So the WHEN is
     the project's own, written by publishProject below, and the edition is the archive's. */
  return { edition: last, editions: eds.length, hasReport: fs.existsSync(at) };
}

/** What a catalog taken from another author's was made from, {from, team, rev}, or null on any other. */
function baseRow(project) {
  const b = project && project.base;
  return b && typeof b === "object" && b.from && b.team ? { from: String(b.from), team: String(b.team), rev: Number.isSafeInteger(b.rev) ? b.rev : null } : null; /* plant:czm-row */
}

/** The teams of a record as a page reads them (src/on-teams.cjs teamsShown), each with the folder this computer writes its files to. */
function teamsShownAt(project, o) {
  const at = new Map(placesOf(project, o).map((p) => [p.team, p.folder || ""]));
  return teamsShown(project).map((t) => Object.assign(t, { folder: at.get(t.team) || "" }));
}
function listProjects(root, o) {
  const out = [];
  let names = [], made = true;
  try { names = fs.readdirSync(root); } catch { made = false; }
  /* A CATALOG THE LEAD POINTED AT lies outside the catalogs folder (placedOf, the store's `placed`): listed after the folder's own,
     each once, and never beside the same catalog found in the folder itself, which wins. A folder that is not there is passed over. */
  const dirs = names.sort().map((n) => ({ dir: path.join(root, n), n, placed: false }));
  for (const d of (o && Array.isArray(o.placed) ? o.placed : [])) {
    if (typeof d === "string" && path.isAbsolute(d)) dirs.push({ dir: path.resolve(d), n: path.basename(d), placed: true });
  }
  const seen = new Set();
  for (const { dir, n, placed } of dirs) {
    let stat = null;
    try { stat = fs.statSync(dir); } catch { continue; }
    if (!stat.isDirectory()) continue;
    /* A PROJECT WHOSE FILES WILL NOT READ KEEPS ITS ROW, naming the file, and its Open says why
       (readOrRefuse); a folder that is not a project is still passed over in silence. */
    let found = null, unreadable = null, draft = null;
    try { found = projectAt(dir); }
    catch (e) { unreadable = e && e.said ? String(e.said.vars.FILE) : path.join(dir, PROJECT_FILE); }
    if (!found && !unreadable) continue;
    /* ONLY THE SIGNED-IN ACCOUNT'S CATALOGS ARE LISTED (`o.account`, shell/main.js catalogMark): one in the catalogs folder marked to
       another account is passed over and stays as it is; one marked to none is listed. */
    if (found && !placed && o && typeof o.account === "string" && typeof found.project.account === "string" && found.project.account
      && found.project.account !== o.account) continue; /* plant:ct-list-theirs */
    /* One marked to nobody that another account's record here names is that account's (`o.theirs`, shell/main.js othersCatalogs). */
    if (found && !placed && o && o.account && Array.isArray(o.theirs) && !found.project.account && o.theirs.includes(found.project.id)) continue;
    const at = process.platform === "win32" ? path.resolve(dir).toLowerCase() : path.resolve(dir);
    if (placed && (seen.has(at) || (found && found.project.id && seen.has("id:" + found.project.id)))) continue;
    seen.add(at);
    if (found && found.project.id) seen.add("id:" + found.project.id);
    if (found) {
      /* A draft whose lists are not lists reads as JSON and still cannot be counted: it is a damaged one, not a fault of the whole list. */
      try { draft = readOrRefuse(path.join(dir, found.draftName)); countsOf(draft); }
      catch (e) { unreadable = path.join(dir, found.draftName); }
    }
    const last = lastPublishOf(dir), record = found ? sentRecord(dir, found.project) : null;
    if (unreadable) {
      out.push({ dir, id: "", name: n, fileName: null, rev: 0, edition: "",
        counts: { cards: 0, intents: 0, cats: 0 }, lastEdition: last ? last.edition : "",
        folder: folderHere(found && found.project, o) || null,
        published: (record && record.published) || null, requested: null, opened: null,
        away: false, editions: last ? last.editions : 0, unreadable,
        langs: [], edited: null, changes: null });
      continue;
    }
    out.push({
      dir, id: found.project.id, name: projectName(dir, found.project),
      fileName: fixedName(dir, found.project, String(draft.id || found.project.id)),
      rev: record.rev || 0,
      edition: record.edition || "",
      counts: countsOf(draft),
      langs: (Array.isArray(draft.langs) ? draft.langs : []).map((l) => l && l.code).filter(Boolean),
      edited: found.project.edited || null,
      /* The changes to publish are read after the table shows (rowFacts). */
      changes: null,
      /* The revision is the project's own counter and the EDITION is what the file on a desk
         calls itself, so a row saying rev 14 says nothing a person can hold against the copy
         in front of them. It comes off the archive rather than off project.json, because the
         archive is what was actually written. */
      lastEdition: last ? last.edition : "",
      folder: folderHere(found.project, o) || null,
      published: record.published || null,
      /* WHEN THE DESKS WERE LAST ASKED, and null before they ever were: the channel draft's own
         rule for the desk's sync row (7.2) is that a row reading "never" opens on what is
         missing, and the list obeys it by leaving the cell empty. */
      requested: found.project.requested || null,
      opened: found.project.opened || null,
      away: !!found.project.away,
      editions: last ? last.editions : 0,
      base: baseRow(found.project),
      practice: !!found.project.id && found.project.id === sampleId(),
      team: teamsOf(found.project).length > 0,
      teams: teamsShownAt(found.project, o),
      ...(teamsOf(found.project).some((r) => owedOf(r).length) ? { owed: true } : {}),
      ...(othersOf(found.project).length ? { others: othersShown(found.project) } : {}),
    });
  }
  return made ? { root, projects: out } : { root, made: false, projects: out };
}

/** THE CATALOGS SOMEBODY ELSE WRITES ON THE TEAMS LED HERE (src/authored-home.mjs), each laid out for Review and Statistics and listed apart from this
 *  leader's own, which `root` holds: [{dir, id, name, rev, edition, team, author, ended}]. */
async function authoredCatalogs(root, o) {
  const opts = o || {}, at = teamsFile(opts.userData), rows = relayTeams(at);
  if (!rows.length) return [];
  const teams = [];
  for (const w of rows) { const read = await readTeam(w.folder); teams.push({ team: w.team, folder: w.folder, rt: w.rt, url: w.url, file: (read && read.team) || null }); }
  return authoredHomes({ teamsFile: at, teams, teamKeys: opts.teamKeys, offers: opts.offers, own: listProjects(root, opts).projects.map((p) => p.id).filter(Boolean) });
}

/* ---- the projects open in tabs -------------------------------------------------------------- */

/* THE BAND'S OPEN PROJECTS AS STUDIO'S STORE KEEPS THEM: folders, the name and rev each tab last
   showed, and the one on screen ("" for the list). Only strings and numbers cross, and only so many. */
const TABS_KEPT = 64;
function keptTabs(v) {
  const o = (v && typeof v === "object") ? v : {};
  const seen = new Set(), open = [];
  for (const t of Array.isArray(o.open) ? o.open : []) {
    const dir = t && typeof t.dir === "string" ? t.dir : "";
    if (!dir || !path.isAbsolute(dir) || seen.has(dir) || open.length >= TABS_KEPT) continue;
    seen.add(dir);
    const id = t && typeof t.id === "string" ? t.id.slice(0, 200) : ""; /* the catalog's own id, what Point to this catalog's folder checks a folder by */
    open.push(Object.assign({ dir, name: String(t.name == null ? "" : t.name).slice(0, 200), rev: Number(t.rev) | 0 }, id ? { id } : {}));
  }
  const on = typeof o.on === "string" && seen.has(o.on) ? o.on : "";
  return { open, on };
}

/* WHICH OF THEM COME BACK AT A LAUNCH. A folder that holds no project now is left out; one whose
   parent cannot be read, a share that is down, is held `away` rather than dropped, and the page
   keeps it in what it writes so that the launch that reaches the share again opens it. */
function openTabs(kept) {
  const k = keptTabs(kept);
  const open = [], away = [];
  for (const t of k.open) {
    if (!fs.existsSync(path.dirname(t.dir))) { away.push(t); continue; }
    let found = null;
    try { found = projectAt(t.dir); } catch { found = true; }    /* unreadable: its open says why */
    if (found) open.push(t);
  }
  return { open, away, on: open.some((t) => t.dir === k.on) ? k.on : "" };
}

/* ---- opening one ---------------------------------------------------------------------------- */

/* `o.still` as in src/stamp-project.mjs stampProject. */
function writeProject(dir, project, o) {
  const at = path.join(dir, PROJECT_FILE);
  let was = null;
  try { was = JSON.parse(fs.readFileSync(at, "utf8").replace(/^\uFEFF/, "")); } catch { /* a new one, or one that does not read */ }
  writeWhole(at, json(dateChange(was, project, o)));
}

/* WHAT A DRAFT IS AWAITING, AND WHICH CARDS - THE ONE DOOR TO IT IN THIS FILE (board 548).
 *
 * The state was reachable from the publish window alone: `publishPlan` asked the classifier and
 * `openProject` did not, so the cards table, the card editor and the lint list could not say
 * anything about it and the rail counted two findings while eight cards waited. Three readers
 * ask this now - the open, the save and the cover - so a screen and the cover it opens cannot
 * come to different views of one draft.
 *
 * OVER withHash() RATHER THAN OVER THE DRAFT AS IT LIES, for the reason findings() gives: the
 * probe inside the classifier recomputes the hash, so a stale hash on the base would look like
 * a finding the absent language had caused and inflate the count by one.
 *
 * `ids` IS null WHERE THE ENGINE COULD NOT BE ASKED which cards, and the count still stands;
 * src/import.mjs says at length when that happens and why silence is the right failure.
 */
async function awaitingFor(draft) {
  const doc = withHash(draft);
  const F = await Engine.format();
  FORMAT = F;
  const found = awaitingOf(doc, lintOf(doc));
  const { lintCatalog } = Engine.lint();
  const byCard = awaitingCards(doc, found.rows, lintCatalog);
  return {
    classed: found.classed,
    rows: found.rows.map(a => ({ lang: a.lang, cards: a.cards,
                                 ids: byCard[a.lang] || null, said: a.sample || "" })),
  };
}

/** Everything the authoring screen needs for one project, in one answer: a second round trip
 *  per section would let the draft on the screen and the draft on the disk drift apart. */
/** The person has closed the line naming a replaced draft's kept file (openProject's lostIn). */
async function lostRead(dir) {
  const home = path.resolve(dir), found = projectAt(home);
  if (found && found.project.lost !== undefined) {
    const project = Object.assign({}, found.project);
    delete project.lost;
    writeProject(home, project);
  }
  return { ok: true };
}

async function openProject(dir, o) {
  const home = path.resolve(dir);
  /* Before anything here can be edited. One that cannot be finished now is asked again by the plan, and the catalog opens as it stands. */
  if (!(o && o.noStamp)) try { await settlePublishing(home); } catch { /* the plan's */ } /* plant:ct-open-settles */
  const found = projectAt(home);
  if (!found) throw refuse("{DIR} holds no catalog: a catalog folder holds project.json, or the"
    + " one draft an import wrote", { DIR: home }, "no catalog in {DIR}; a catalog folder holds"
    + " project.json, or one <id>.draft.json that node tools/import.mjs wrote");
  let draft = readOrRefuse(path.join(home, found.draftName));
  /* A catalog somebody else writes is opened as it stands: nothing in it is this leader's to rename or to mend. */
  if (found.project.author) o = Object.assign({}, o, { noStamp: true }); /* plant:ah-open-still */
  /* {PAX} BECOMES {NAME_VOCATIVE} AS THE CATALOG OPENS, one change the undo bar and Changes take back like any other; an open
     that writes nothing (noStamp) leaves it, and so does a catalog whose rename was undone (namesKeep). A {PAX} left in place is
     said on Changes once, in the rename's own line or, where nothing was renamed, in a line of its own (namesSaid). */
  let renamed = null;
  /* THE SCENARIO TOKENS' FORMER SPELLINGS GO FIRST, one change of their own; an open that writes nothing leaves them. */
  if (!(o && o.noStamp) && scenarioRename(JSON.parse(JSON.stringify(draft)))) { /* plant:open-scenario-rename */
    try {
      const r = await changeMany(home, (d) => { const did = scenarioRename(d); return did ? { did } : { refused: "no changes" }; }, STILL);
      if (!r.refused) { renamed = r.did; draft = r.draft; }
    } catch { /* a folder that refuses the write opens as it stands */ }
  }
  const plan = !(o && o.noStamp) && !(found.project || {}).namesKept ? paxRename(JSON.parse(JSON.stringify(draft))) : null;
  if (plan && plan.places) {
    try {
      const r = await changeMany(home, (d) => { const did = paxRename(d); return did && did.places ? { did } : { refused: "no changes" }; }, STILL);
      if (!r.refused) { renamed = r.did; draft = r.draft; UNDO.get(home).names = true; if (r.did.kept) namesKeep(home, "namesSaid", STILL); }
    } catch { /* a folder that refuses the write opens as it stands */ }
  } else if (plan && plan.kept && !(found.project || {}).namesSaid) { /* plant:names-said-once */
    try {
      changesEdit(home, (j) => { j.n = (j.n | 0) + 1; j.list.push({ n: j.n, at: new Date().toISOString(), cards: [], hash: draft.hash, did: plan }); });
      namesKeep(home, "namesSaid", STILL);
    } catch { /* as above */ }
  }
  const project = Object.assign({}, projectAt(home).project, { draft: found.draftName });
  /* The kept file of a damaged draft a mend replaced (src/catalog-travel.cjs), answered by every open until the page closes its line. */
  const lostIn = plainName(project.lost) ? path.join(home, project.lost) : "";
  /* THE OPEN IS THE FIRST WRITE, never the list; but a Studio out of sight (the tray, or a start with Windows) opens what its page restores
     without writing, so that it writes nothing into a folder it holds no hold on (shell/main.js, the hold). */
  if (!(o && o.noStamp)) {
    project.opened = new Date().toISOString();
    /* A catalog marked to no account takes the mark of the account that opens it first (`o.account`, shell/main.js catalogMark). */
    if (o && typeof o.account === "string" && o.account && !project.account) project.account = o.account;
    writeProject(home, project, STILL);
  }
  const awaits = await awaitingFor(draft);
  const shown = Object.assign({}, sentRecord(home, project));
  const here = folderHere(shown, o);
  if (here) shown.folder = here;
  shown.teams = teamsShownAt(project, o);
  shown.others = othersShown(project);
  const env = (o && o.env) || process.env;
  const cloud = cloudOf(home, env); /* plant:c9-cloud-of */
  if (cloud) shown.cloud = cloud;
  return {
    dir: home, name: projectName(home, project),
    fileName: fixedName(home, project, String(draft.id || project.id)), project: shown, draft,
    cloud,
    counts: countsOf(draft),
    langs: langState(draft, home),
    editions: sentIn(home),
    /* What the next publish makes, past every revision the Archive shows. */
    next: revAhead(home, project, {}).rev,
    /* How many revisions the Archive shows, another computer's and those that never reached the team among them. */
    kept: revisionsIn(home).length,
    publishedCards: Array.from((await historiesOf(home)).have.keys()),
    lint: project.author ? noFindings() : findings(draft, awaits.classed, awaits.rows, project.notPromises, project.findingsLeft, project.changedNumbers),
    awaiting: project.author ? [] : awaits.rows,
    tokens: Engine.cardTokens().tokens,
    likely: project.author ? {} : likelyAll(draft, project.notPromises),
    looks: looksOf(draft),
    /* The icons and the colours a category's fields offer (board 1018, piece A; src/engine.mjs catLooks). */
    offered: (LOOKS || (LOOKS = Engine.catLooks())).offered,
    ...(await changesAndEdits(home, draft, project)),
    renamed,
    ...(lostIn ? { lostIn } : {}),
  };
}

/** Each category's dress as a desk shows it (src/engine.mjs catLooks), by tag id: `hue` and `icon`. */
let LOOKS = null;
function looksOf(draft) {
  if (!LOOKS) LOOKS = Engine.catLooks();
  const primary = primaryOf(draft), out = {};
  (draft.tags || []).filter(t => t && t.kind === "shelf").forEach((t, i) => {
    const l = t.label || {};
    out[t.id] = LOOKS.lookOf(t, i, l[primary] || Object.keys(l).map(k => l[k]).find(Boolean) || t.id);
  });
  return out;
}

/* A PROJECT IS BORN IN THE LANGUAGES IT IS GIVEN, and the pair below is a fallback rather than
 * a rule (board 579). It used to be `en` and `pl` written into the literal, so
 * a catalog for a Czech company began life declaring two languages nobody there wrote and the
 * only way out was a hand-edited file. What a caller passes nothing gets is the PINNED ENGINE'S
 * OWN built-in set, which is en and pl today and is what a desk built from this pin can actually
 * read: a project born with no declaration speaks what the thing that reads it speaks. */
async function newProject(root, name, langs, opts) {
  const clean = String(name || "").trim();
  if (!clean) throw refuse("a catalog needs a name");
  const declared = declaredFrom(langs, Engine.builtInLangs());
  const F = await Engine.format();
  const id = newCatalogId(F);
  const { named, dir } = claimProjectDir(root, clean, !!(opts && opts.numbered));
  const draft = {
    format: F.FORMAT, kind: F.KIND, id, rev: 0,
    langs: declared,
    /* THE COMMENT LANGUAGE IS A SEPARATE AXIS and its default is the primary rather than `en`:
       a catalog that declares de and cs has nowhere to put an English comment, and the engine
       does not refuse such a field, it IGNORES it (`setCommentLang`, content-model.js at the
       pin: "A code this catalog does not speak is ignored"), which is worse, because the
       manager's choice then disappears without a word. */
    commentLang: declared[0].code, tags: [], cards: [], minEngine: MIN_ENGINE,
  };
  draft.hash = F.contentHash(draft);
  const text = json(draft);
  fs.writeFileSync(path.join(dir, DRAFT_FILE), text, "utf8");
  /* `born` marks a project whose name nobody chose (the band's "+"), with its draft's bytes as made, for discardUntouched. */
  const born = opts && opts.numbered ? { born: { name: named, draft: sha256Text(text) } } : {};
  writeProject(dir, Object.assign({ id, rev: 0, edition: "", draft: DRAFT_FILE, folder: null, displayName: named }, born));
  return openProject(dir, opts);
}

const sha256Text = (t) => crypto.createHash("sha256").update(String(t), "utf8").digest("hex");

/* A "+" PROJECT NOBODY TOUCHED GOES WHEN ITS TAB CLOSES (22a-A, "Remove it when its tab closes"). Untouched is exact:
   project.json as "+" wrote it but for the open's stamp, the draft byte for byte as made, and nothing else in the
   folder. Each file goes by name and the folder by a plain rmdir; where that fails, both files are written back. */
function discardUntouched(dir) {
  const home = path.resolve(String(dir || "")), keep = { removed: false };
  const draftAt = path.join(home, DRAFT_FILE), projectAt = path.join(home, PROJECT_FILE);
  let names, projectText, draftText, project, draft;
  try {
    names = fs.readdirSync(home).sort().join("|");
    projectText = fs.readFileSync(projectAt, "utf8"); draftText = fs.readFileSync(draftAt, "utf8");
    project = JSON.parse(projectText); draft = JSON.parse(draftText);
  } catch { return keep; }
  const born = project && typeof project === "object" ? project.born : null;
  if (names !== [DRAFT_FILE, PROJECT_FILE].sort().join("|") || !born || typeof born !== "object"
      || Object.keys(born).sort().join("|") !== "draft|name" || typeof born.name !== "string"
      || born.draft !== sha256Text(draftText) || newProjectDir(path.dirname(home), born.name) !== home) return keep;
  const want = { id: draft && draft.id, rev: 0, edition: "", draft: DRAFT_FILE, folder: null, displayName: born.name, born };
  const rest = Object.assign({}, project);
  delete rest.opened; delete rest[CHANGE_FIELD];
  if (Object.keys(rest).sort().join("|") !== Object.keys(want).sort().join("|")
      || Object.keys(want).some((k) => JSON.stringify(rest[k]) !== JSON.stringify(want[k]))) return keep;
  try {
    fs.unlinkSync(draftAt); fs.unlinkSync(projectAt); fs.rmdirSync(home);
  } catch {
    if (!fs.existsSync(draftAt)) fs.writeFileSync(draftAt, draftText, "utf8");
    if (!fs.existsSync(projectAt)) fs.writeFileSync(projectAt, projectText, "utf8");
    return keep;
  }
  return { removed: true };
}

/* A FOLDER THAT EXISTS IS NEVER WRITTEN INTO: the mkdir refuses it. `numbered` then takes the next
   free name on upgradeFacts' rule, "<name> 2" and on, which the tab band's "+" asks for; without
   it the name typed is refused as before. */
function claimProjectDir(root, name, numbered) {
  sweepStaging(root);
  fs.mkdirSync(root, { recursive: true });
  for (let n = 1; n < 100; n++) {
    const { named, dir } = numberedDir(root, name, n);
    try { fs.mkdirSync(dir); return { named, dir }; }
    catch (e) {
      if (e.code !== "EEXIST") throw e;
      if (!numbered) throw refuse("there is already a folder at {DIR}", { DIR: dir });
    }
  }
  throw refuse("there is already a folder at {DIR}", { DIR: newProjectDir(root, name + " 99") });
}
/* The nth candidate of a name, 1 being the name itself: the one rule claimProjectDir and catalogFolder both follow. */
function numberedDir(root, name, n) {
  const named = n === 1 ? name : name + " " + n;
  return { named, dir: newProjectDir(root, named) };
}
/** The folder a catalog named `name` would be made in, by the making's own rule, and nothing written: {dir, exists},
 *  `exists` where that is taken (the making refuses it). No name gives the catalogs folder alone. */
function catalogFolder(root, name) {
  const clean = String(name == null ? "" : name).trim();
  if (!clean) return { dir: path.join(String(root)), exists: false, blank: true };
  const taken = (dir) => { try { fs.lstatSync(dir); return true; } catch (e) { if (e.code === "ENOENT" || e.code === "ENOTDIR") return false; throw e; } };
  const dir = newProjectDir(root, clean);
  return { dir, exists: taken(dir) };
}

/* ---- the lint list ---------------------------------------------------------------------------
 *
 * The verdict is the pinned engine's, whole and unedited: `lintOf` returns its own two lists of
 * sentences and Studio adds one rule, src/placeholders.mjs's unknownTokens, stricter than the
 * engine's warning about the same token, which it drops. What this does add is the one thing a list
 * on a screen needs and a line of text has not got, which is WHERE to go, and it gets it by
 * READING THE ENGINE'S OWN SENTENCE rather than by re-deriving the finding. Deriving it a second
 * time would mean a second linter, and the one thing worse than a lint with no jump is a jump
 * that lands on a card the lint was not talking about.
 *
 * THE PARSE IS DELIBERATELY TIMID, and every shape it knows is written out below. A sentence it
 * does not recognise keeps its whole text and gets NO Jump rather than a wrong one, so the day
 * the engine's wording moves at a pin bump the findings all still show with one fewer affordance.
 * tests/lint-jump.mjs drives one fixture per rule of the pinned linter through the screen and
 * reads back where each landed, so the table above cannot rot quietly.
 *
 * THE ENGINE NAMES A CARD TWO WAYS AND BOTH ARE HERE. Its runtime lint counts `card 7 ("Title")`
 * from 1 over `cards`, because the runtime shape has no ids to speak of; its FILE reader names
 * one `card c-tosan` by the id in the file, and the two sets of sentences arrive in the same
 * list. A `card 7` and a card whose id is a number cannot be confused, because an id is three
 * characters at least and starts a to z or 0 to 9 with a hyphen allowed after - digits alone
 * would have to be a three-digit number, which the index never is in a catalog of that size, so
 * the index form is tried first and the id form only on what it leaves.
 *
 * AN INTENT IS NAMED BY ITS POSITION and a category by its key, which IS the tag id
 * (catalog-v2.js: "The key the runtime uses IS the tag id"). So both resolve to a tag in the
 * draft, and the jump carries the tag's own id rather than the number the sentence used.
 */
const CARD_IX_AT = /^card (\d+)(?: \("([^]*?)"\))?: ([^]*)$/;
const CARD_ID_AT = /^card ([a-z0-9][a-z0-9-]{2,63})(?: \(([a-z]{2,3})\))?: ([^]*)$/;
const INTENT_AT = /^intent (\d+)(?: \("([^]*?)"\))? ([^]*)$/;
const TAG_AT = /^tag ([a-z0-9][a-z0-9-]{2,63})(?: \(([a-z]{2,3})\))?: ([^]*)$/;
/* Studio's line about a former spelling in one of a scenario's forms (src/placeholders.mjs tokensMet): it names the field. */
const TAG_FORM_AT = /^tag ([a-z0-9][a-z0-9-]{2,63}) (clause|topic|action) \(([a-z]{2,3})\): /;
const CAT_NAMED_AT = /names a category that does not exist: "([^"]*)"|^categoriesPl\["([^"]*)"\]/;
const FAV_AT = /^"fav" is a reserved category key/;
/* A line about one of the catalog's variables, the pinned reader's or Studio's own: it jumps to that variable's row. */
const VAR_AT = /^variables ([A-Za-z][A-Za-z0-9_]*)(?: rule \d+ \([a-z]{2,8}(?:-[a-z0-9]{1,8})*\))?: /;
const COVERS_AT = new RegExp("^(?:categoriesPl|categories:([a-z]{2,3})) covers [0-9]+ of [0-9]+"
  + " categories; the rest fall back to [A-Z]{2,3}: (.+)$");

/* WHICH FIELD OF A CARD THE FINDING IS ABOUT, by the engine's own wording for it. The pairs are
   one per sentence the pinned linter and the pinned reader write about a card; anything else
   opens the card with nothing focused, which is still the right card. */
function fieldOf(tail, primary, code) {
  const t = String(tail);
  if (/^English \(en\) is required/.test(t)) return { field: "body", lang: "en" };
  if (/^Polish \(pl\) is required/.test(t)) return { field: "body", lang: "pl" };
  if (/^title \(t\) is required/.test(t) || /^same title as card /.test(t))
    return { field: "title", lang: primary };
  let m = /^no title in ([a-z]{2,3})/.exec(t);
  if (m) return { field: "title", lang: m[1] };
  m = /^no body in ([a-z]{2,3})/.exec(t);
  if (m) return { field: "body", lang: m[1] };
  if (/^shelf /.test(t) || /^unknown category/.test(t)) return { field: "shelf", lang: "" };
  if (/^requests names/.test(t) || /^intent link/.test(t)) return { field: "requests", lang: "" };
  if (/^Polish body puts a bare/.test(t)) return { field: "body", lang: "pl" };
  m = / in the ([A-Z]{2,3}) body is not a token the desk fills/.exec(t);
  if (m) return { field: "body", lang: m[1].toLowerCase() };
  if (/EN blocks vs/.test(t) || /^seq without alt/.test(t)) return { field: "body", lang: primary };
  m = /^reply \d+ is empty in ([A-Z]{2,3})/.exec(t);
  if (m) return { field: "body", lang: m[1].toLowerCase() };
  if (code) return { field: "body", lang: code };
  return { field: "", lang: "" };
}

function whereTo(line, draft) {
  const s = String(line);
  const primary = primaryOf(draft);
  const cards = draft.cards || [];
  const tags = draft.tags || [];
  const card = (c, tail, code) => (c
    ? Object.assign({ section: "cards", id: c.id }, fieldOf(tail, primary, code)) : null);
  const tag = (t, field, lang) => (t
    ? { section: t.kind === "request" ? "intents" : "categories", id: t.id,
        field: field || "", lang: lang || "" } : null);

  let m = CARD_IX_AT.exec(s);
  if (m) return card(cards[(+m[1]) - 1], m[3], "");
  m = CARD_ID_AT.exec(s);
  if (m) return card(cards.find(c => c.id === m[1]), m[3], m[2] || "");
  m = INTENT_AT.exec(s);
  if (m) {
    const t = tags.filter(x => x.kind === "request")[+m[1]];
    /* THE CODE IS READ OUT OF "invisible in XX mode", which is the one half of this sentence
       both engines write. Before the engine's 646 the rule was Polish's alone and said "has no
       Polish clause"; since 646 it is written for every declared language past the primary and
       says "has no PL clause", so a test on the word Polish quietly sends the finding to the
       PRIMARY clause field - the right intent, the wrong language box, and nothing on the screen
       to say so. The trailing clause reads the same in both wordings and carries the code
       itself, so this is right on either side of that pin and right for a code neither engine
       has met. Caught at the pin move to 32af894 by tests/lint-jump.mjs leg 0a. */
    const code = /invisible in ([A-Za-z]{2,3}) mode/.exec(m[3]);
    return tag(t, "clause", code ? code[1].toLowerCase() : primary);
  }
  m = TAG_FORM_AT.exec(s);
  if (m) return tag(tags.find(x => x.id === m[1]), m[2], m[3]);
  m = TAG_AT.exec(s);
  if (m) {
    const t = tags.find(x => x.id === m[1]);
    const lang = m[2] || (/no clause in ([a-z]{2,3})/.exec(m[3]) || [])[1] || "";
    return tag(t, "clause", lang);
  }
  m = CAT_NAMED_AT.exec(s);
  if (m) return tag(tags.find(x => x.id === (m[1] || m[2])), "label", primary);
  if (FAV_AT.test(s)) return tag(tags.find(x => x.id === "fav"), "label", primary);
  m = VAR_AT.exec(s);
  if (m && ((draft.variables && Array.isArray(draft.variables.list)) ? draft.variables.list : []).some(v => v && v.name === m[1]))
    return { section: "variables", id: m[1], field: "", lang: "" }; /* plant:var-jump */
  m = COVERS_AT.exec(s);
  if (m) return tag(tags.find(x => x.id === m[2].split(", ")[0]), "label", m[1] || "pl");
  /* Lines about the catalog as a whole, placed on the page that mends them; any other such line names nothing Studio opens. */
  if (s === "no cards") return { section: "cards", id: "", field: "", lang: "" };
  if (s === "no categories declared") return { section: "categories", id: "", field: "", lang: "" };
  if (/^facts: /.test(s)) return { section: "facts", id: "", field: "", lang: "" };
  m = /^(?:notes|greet|stop)\.([a-z]{2,3}): a language this catalog does not declare$/.exec(s) || /^langs: (?:([a-z]{2,3}) )?/.exec(s);
  if (m) return { section: "settings", id: "", field: "langs", lang: m[1] || "" };
  if (/^variables\.hours: /.test(s)) return { section: "variables", id: "DAYPART", field: "", lang: "" };
  if (/^greet(?:\.[a-z]{2,3})?: /.test(s)) return { section: "variables", id: "GREET", field: "", lang: "" };
  return null;
}

/* The engine's line names each category by its key; the row says each by its name in the primary language. `why` keeps the line. */
function coversSaid(said, draft, m) {
  if (!said) return said;
  const primary = primaryOf(draft);
  const names = m[2].split(", ").map(k => {
    const t = (draft.tags || []).find(x => x.id === k);
    return (t && t.label && t.label[primary]) || k;
  });
  return { frame: said.frame, vars: Object.assign({}, said.vars, { KEYS: names.join(", ") }) };
}

/* `classed` is the awaiting classifier's set of engine lines a language's absence accounts for
   (board 510), and `awaits` its findings. Both arrive from awaitingFor() above, and they are
   two halves of one answer: what the state takes out of the error list and what it puts back
   as a kind of its own.

   THE LIST SHOWS A THIRD KIND SINCE BOARD 544, and the rail's count is the rows a person can
   see. It was ruled so over the drawing that kept the list to faults: a row under
   "What is wrong" does call the state a fault, and the answer to that is the row's own dashed
   pill rather than a second place to look. What the list must not do is count a thing it does
   not show, which is what it did while the cover said eight and the rail said two.

   AN AWAITING ROW NAMES NO CARD AND JUMPS NOWHERE. It is one finding about the catalog however
   many cards it covers, so `card` and `go` are null and the screen's own act is to filter the
   cards table to the ids beside it. `what` here is the English a command line prints; the page
   builds its own sentence from `lang` and `cards`, because a count in Polish is a counted noun
   and a sentence with one cannot be assembled from an English one. */
/* AN EMPTY REPLY IS DROPPED ON THE DESKS (the test architect's read of studio-replies, C1): the pinned reader takes a bare unlabelled
   marker for no reply at all, so that language reads one reply fewer and every reply after it moves up a place, a step 1
   no Polish desk would send. The format's lint counts the marker, so it says nothing; this line says it, as an error. */
function emptyReplies(draft) {
  const out = [];
  (draft.cards || []).forEach((c, i) => {
    if (c.bodyShape !== "alts" && c.bodyShape !== "steps") return;
    for (const l of Object.keys(c.body || {})) {
      const blocks = String(c.body[l] || "").split(/\n\s*\n/).map(b => b.trim());
      const at = blocks.findIndex(b => b === "[alt]" || b === "[step]");
      if (at >= 0) out.push("card " + (i + 1) + ": reply " + (at + 1) + " is empty in " + l.toUpperCase()
        + ", so the desks skip it and every later reply moves up a place");
    }
  });
  return out;
}
/* A LINE STUDIO PLACES ON NOTHING IS NEVER A CARD IN REVIEW. The reader refusing the file's own identity (its id or rev), a field
   Studio never writes into a draft (notes, grew, desk) or its hash is the file damaged: the whole catalog's state (`damaged`), not a
   finding. A frame fault in what Studio does write (the variables, the stop words, a tag's or a reply's id) and a line about the
   runtime shape the engine maps from a file it reads can only come of Studio's own writing, a Studio bug, and are not shown; an
   error of that kind, which the publish refuses, is `studioFault`, a state of its own at Publish. Any other line placed on nothing,
   such as a role listed twice, stays a finding with Leave as it is and Later. */
const DAMAGE_PARTS = [
  "catalog is not an object$",
  "id: |rev: ", /* plant:dmg-identity */
  "notes: not a table of text by language$|notes\\.[a-z]{2,3}: not text$|(?:grew|desk): not an entry$|(?:grew|desk)\\.[a-z]+: ", /* plant:dmg-unwritten */
  "hash: ", /* plant:dmg-hash */
];
const DAMAGE_LINE = new RegExp("^(?:" + DAMAGE_PARTS.join("|") + ")");
const STUDIO_WROTE_LINE = new RegExp("^(?:intents\\.\\S+ length \\d+ != |\\S+ names a category that does not exist: \""
  + "|\\S+ must be an object keyed by category id$|variables(?:\\[\\d+\\])?: not an entry$|variables\\.list: not a list$"
  + "|stop: not a table of words by language$|stop\\.[a-z]{2,3}: not a list of words$|(?:tags|cards)\\[\\d+\\]\\.id: absent$)");
/** What a line placed on nothing is: "damage", "studio" (Studio's own bug) or null, a finding as any other. */
function unplacedKind(line) {
  const s = String(line);
  return DAMAGE_LINE.test(s) ? "damage" : STUDIO_WROTE_LINE.test(s) ? "studio" : null; /* plant:unplaced-kind */
}
/** Studio's own fault lines as a person may copy them to report it: the frame each matched, and what follows only where that is an
 *  id. Anything else (a reply's words, a name) is cut, so the details never carry the catalog's text. */
function faultLines(lines) {
  return (lines || []).map((l) => { const s = String(l), m = STUDIO_WROTE_LINE.exec(s), tail = m ? s.slice(m[0].length) : ""; return m ? m[0] + (/^"?[A-Za-z0-9_.-]{0,64}"?$/.test(tail) ? tail : "\u2026") : "\u2026"; }); /* plant:fault-scrub */
}
/** A draft the reader cannot take for a catalog at all: no object, no list of replies, or not the pinned format (`F`, else the one
 *  awaitingFor kept). */
const notCatalog = (draft, F) => {
  const fm = F || FORMAT;
  return !draft || typeof draft !== "object" || Array.isArray(draft) || !Array.isArray(draft.cards)
    || (!!fm && (+draft.format !== fm.FORMAT || draft.kind !== fm.KIND)); /* plant:dmg-format */
};
/** The lint of a file that is damaged as a whole: no finding, only the state. */
const damagedLint = () => ({ errors: 0, warnings: 0, awaiting: 0, suggestions: 0, rows: [], damaged: true, studioFault: [] });
function findings(draft, classed, awaits, dismissed, left, changedNumbers, publishing) {
  if (notCatalog(draft)) return damagedLint();
  const held = classed || new Set();
  const all = lintOf(Object.assign(withHash(draft), { cards: nextOnce(draft.cards) })); /* what goes out is what is judged */
  const tokens = Engine.cardTokens().tokens;
  /* A CATALOG WITH NO REPLIES IS NEW, NOT AT FAULT: its emptiness is no finding, save to the publish, which cannot write it. */
  const bare = !publishing && !(draft.cards || []).length; /* plant:bare-findings */
  const r = { errors: all.errors.filter(e => !held.has(e) && !(bare && e === "no cards"))
    .concat(unknownTokens(draft, tokens, all.errors)).concat(emptyReplies(draft)),
    warnings: untold(all.warnings, tokensMet(draft, tokens, all.errors)).filter(w => !(bare && w === "no categories declared")) };
  const one = (line, severity) => {
    const go = whereTo(line, draft);
    const m = CARD_IX_AT.exec(String(line));
    /* A ROW ABOUT A CARD IS PLACED BY THE CARD'S TITLE, which is what the table shows; the
       reader's own sentences name it by id (sense pass item 25). */
    const named = go && go.section === "cards"
      ? (draft.cards || []).find(c => c.id === go.id) : null;
    const cov = COVERS_AT.exec(String(line));
    const held = heldMarkerSaid(Engine.bodyRules, draft, line);
    const said = displayLintSaid(cov ? coversSaid(lintSaid(String(line)), draft, cov)
      : lintSaid(m ? m[3] : String(line)));
    return {
      severity,
      what: said ? say(said.frame, said.vars) : m ? m[3] : String(line),
      /* The two sentences as frames where src/lint-said.mjs has one, for a Polish screen. */
      said,
      whySaid: m ? displayLintSaid(lintSaid(String(line))) : said,
      /* The heading where Review shows this finding on a card of its own. */
      ...(cov ? { headSaid: { frame: "Category names", vars: {} } } : {}),
      where: named ? cardTitle(draft, named) : (m ? (m[2] || "") : ""),
      /* Kept beside `go` because it is what the row has always carried and what says, in one
         field, whether this finding is about a card at all. */
      card: go && go.section === "cards" ? go.id : null,
      go,
      why: String(line),
      /* What Publish says of a marker line no note publishes over. */
      ...(held ? { heldSaid: held } : {}),
    };
  };
  const waiting = (awaits || []).map(a => ({
    severity: "awaiting",
    lang: a.lang, cards: a.cards, ids: a.ids || null,
    what: "awaiting its " + String(a.lang).toUpperCase() + " text"
      + (a.cards == null ? "" : ", replies: " + a.cards),
    where: "", card: null, go: null,
    why: a.said || "",
  }));
  const suggested = suggestionsOf(draft, dismissed)
    .concat(changedNumberRows(draft, changedNumbers, cardTitle));
  /* A FINDING LEFT AS IT IS (src/findings-left.mjs) is neither listed nor counted; `left` is project.json's findingsLeft. */
  const keep = leftOut(draft, left);
  /* A NUMBERS WARNING IS LEFT BY THE SAME RULE (not every change requires a correction in both languages): its
     fingerprint is its own line of numbers, so it comes back when the numbers change, and, like any left finding, when its card does. */
  const numberWarns = keep(numbersWarnings(draft)); /* plant:left-numbers */
  const kindOf = (l) => (whereTo(l, draft) ? null : unplacedKind(l));
  const shown = (l) => !kindOf(l);
  const damaged = r.errors.concat(r.warnings).some(l => kindOf(l) === "damage"); /* plant:dmg-verdict */
  /* To the publish an error left is an error still: src/publish.mjs refuses without a note over it. */
  const errors = (publishing ? (rows) => rows : keep)(r.errors.filter(shown).map(l => one(l, "error"))), warnings = keep(r.warnings.filter(shown).map(l => one(l, "warning")));
  return {
    errors: errors.length, warnings: warnings.length + numberWarns.length, awaiting: waiting.length,
    suggestions: suggested.length,
    rows: errors.concat(warnings).concat(numberWarns).concat(waiting).concat(suggested),
    damaged,
    studioFault: damaged ? [] : faultLines(r.errors.filter(l => kindOf(l) === "studio")),
  };
}

/** What is found in a catalog somebody else writes: nothing, since only its author can mend it. */
const noFindings = () => ({ errors: 0, warnings: 0, awaiting: 0, suggestions: 0, rows: [], damaged: false, studioFault: [] });

function numbersWarnings(draft) {
  const rawLangs = Array.isArray(draft && draft.langs) && draft.langs.length
    ? draft.langs : (Array.isArray(draft && draft.languages) ? draft.languages : []);
  const langs = rawLangs.length
    ? rawLangs.map((l) => (typeof l === "string" ? l : l && l.code)).filter(Boolean)
    : ["en"];
  const out = [];
  for (const c of (draft && draft.cards) || []) {
    if (!c || c.retired) continue;
    const res = cardNumbers(c, langs);
    if (!res.differ) continue;
    const why = res.languages
      .map((l) => l + ": " + (res.byLang[l] && res.byLang[l].length ? res.byLang[l].join(", ") : "none"))
      .join("; ");
    out.push({
      severity: "warning",
      kind: "numbers",
      byLang: res.byLang,
      languages: res.languages,
      what: "Numbers differ between languages",
      where: cardTitle(draft, c),
      card: c.id,
      go: { section: "cards", id: c.id, field: "body", lang: res.languages[0] || langs[0] || "en" },
      why,
    });
  }
  return out;
}

/** The filter findings() puts its error and warning rows through, for the draft as it is. */
function leftOut(draft, left) {
  const kept = findingsLeftOf({ findingsLeft: left });
  if (!FORMAT || !Object.keys(kept).length) return (rows) => rows;
  const F = FORMAT, hashes = new Map();
  const hashOf = (id) => {
    if (!hashes.has(id)) hashes.set(id, cardHash(F, undated((draft.cards || []).find(c => c && c.id === id) || null)));
    return hashes.get(id);
  };
  return (rows) => withoutLeft(rows, kept, (line) => findingKey(lintSaid(String(line)), line), hashOf);
}

/** The lead's "Leave as it is" for a finding about a card, kept in the project and never in the draft. `why` is the
 *  finding's own line, as its row carries it; a finding no longer there is not kept, and the answer carries the lint as it is. */
async function leaveFinding(dir, id, why, reason) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const draft = readOrRefuse(path.join(home, found.draftName));
  const card = (draft.cards || []).find(c => c && c.id === id);
  if (!card) throw refuse(NO_CARD, { ID: JSON.stringify(id) });
  const awaits = await awaitingFor(draft);
  const p = found.project, key = findingKey(lintSaid(String(why)), String(why));
  const now = findings(draft, awaits.classed, awaits.rows, p.notPromises, p.findingsLeft, p.changedNumbers);
  /* What no note publishes over is never left either (src/placeholders.mjs noteless). */
  const there = !noteless(why) && now.rows.some(r => (r.severity === "error" || r.severity === "warning") && r.card === id
    && findingKey(lintSaid(String(r.why)), r.why) === key);
  if (!there) return { id, left: false, lint: now };
  const kept = withLeft(findingsLeftOf(p), String(id), key, cardHash(FORMAT, undated(card)), reason);
  writeProject(home, Object.assign({}, p, { draft: found.draftName, findingsLeft: kept }));
  return { id, left: true, lint: findings(draft, awaits.classed, awaits.rows, p.notPromises, kept, p.changedNumbers) };
}

/* THE FOURTH KIND, A SUGGESTION (board 814, S3e), and it is Studio's own: the pinned engine's lint never writes one, so
   none of these comes through `one()` or the engine's sentences, and `errors` and `warnings` count exactly what they
   counted before. A likely commitment, src/commitment.mjs's reading through likelyOf(), so a ticked card and one dismissed
   for the same words have none here either, as they have none in the editor. A reply nothing follows is no finding: most
   are meant to be the last. A RETIRED CARD GETS NONE: no desk offers it, so nobody needs a decision about it.
   A SUGGESTION NEVER HOLDS UP PUBLISHING: src/publish.mjs's verdict is the engine's alone and the cover's note is gated
   on `errors`. `what` and `why` are the English a command line prints; the page words its own card from `phrase` and
   `ruleKind`. */
const RULE_KIND_EN = { later: "a promise for later", dated: "a thing promised by a date", waived: "a charge waived",
  wording: "a promise in so many words", condition: "a promise on a condition", done: "an act reported as done" };

function suggestionsOf(draft, dismissed) {
  const out = [];
  for (const c of draft.cards || []) {
    if (!c || c.retired) continue;
    const lk = likelyOf(draft, c, dismissed);
    if (lk) out.push({
      severity: "suggestion", kind: "commitment",
      phrase: lk.phrase, rule: lk.rule, ruleKind: lk.kind, lang: lk.lang,
      what: "“" + lk.phrase + "” reads like a commitment",
      where: cardTitle(draft, c), card: c.id, go: { section: "cards", id: c.id, field: "commits", lang: lk.lang },
      why: "recognised by: " + (RULE_KIND_EN[lk.kind] || lk.rule),
    });
  }
  return out;
}

/* THE PINNED FORMAT, kept by awaitingFor for findings(), which is synchronous and is called only after awaitingFor has
   answered; where it is not kept yet, no finding is left out. */
let FORMAT = null;

/* THE LINT JUDGES A DOCUMENT WHOSE HASH IS ITS OWN. A draft carries the hash it had when it was
   last written, and the engine's reader calls a stale hash an error, so linting a draft anybody
   has touched would report a defect that does not exist and drown the real ones. src/publish.mjs
   strips and recomputes for exactly this reason and says so at length; this is the same act on
   the working copy, and nothing here is written. */
function withHash(draft) {
  const copy = Object.assign({}, draft);
  delete copy.hash; delete copy.sig;
  return copy;
}

/* WHETHER A DRAFT'S BYTES READ AS A CATALOG, for the catalogs' travel between computers (src/catalog-travel.cjs): parsed as Studio
   opens one, its lists countable, and not the damaged state findings() gives. A later format of this kind reads: a newer Studio's
   draft is not a damaged one. The engine is loaded outside the try, so one that fails to load never makes a draft damaged. */
function draftReads(raw) {
  const F = Engine.formatNow();
  Engine.lint();
  try {
    const draft = JSON.parse(String(raw).replace(/^\uFEFF/, ""));
    if (draft && draft.kind === F.KIND && +draft.format > F.FORMAT) return true;
    if (notCatalog(draft, F)) return false;
    countsOf(draft);
    const r = lintOf(withHash(draft));
    return !r.errors.concat(r.warnings).some((l) => !whereTo(l, draft) && unplacedKind(l) === "damage");
  } catch { return false; }
}

async function lintProject(dir) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  /* A draft that no longer parses is the file damaged, as one the reader refuses is; a fault of the disk is thrown as it came. */
  let draft;
  try { draft = readJson(path.join(home, found.draftName)); }
  catch (e) { if (e instanceof SyntaxError) return damagedLint(); throw e; } /* plant:dmg-parse */
  if (notCatalog(draft, await Engine.format())) return damagedLint();
  const awaits = await awaitingFor(draft);
  return findings(draft, awaits.classed, awaits.rows, found.project.notPromises,
    found.project.findingsLeft, found.project.changedNumbers);
}

/* THE REPLIES AS A BODY (author-alternatives-and-steps-not-authorable, the Studio batch of 2026-10-12): a shape and its replies,
   each in the languages it is written in, become the body by the pinned engine's own v2Mark, so no marker is typed by a
   person. A language with any reply written carries every reply, an empty one as its bare marker, because the format holds
   each language to the primary's count; one with none written is left out and speaks the primary. A blank line inside a
   reply would split it in two on a desk, so it is kept as one line break, by v2Mark's own split (a run of blank lines, or
   a line of spaces or a non-breaking space, is one). One reply keeps its blank lines: the replies it joins stay apart.
   Each marker built here must be one the pinned engine's V2_MARKER_RE reads (the test architect's read of studio-replies). An empty
   reply in a language that has others is written and named by Studio's lint (emptyReplies), since a desk drops it.
   saveCard's `replies` writes through this, and so does addCard's shaped card (E2), so a card born of a shape and a card
   given one in the editor carry the same bytes. */
const REPLY_SHAPES = ["plain", "steps", "alts"];
function repliesBody(shape, given) {
  if (REPLY_SHAPES.indexOf(shape) < 0) throw refuse("a reply holds one text, alternatives or steps");
  const blocks = (Array.isArray(given) ? given : []).map(b => ({
    label: b && b.label && typeof b.label === "object" ? b.label : {},
    text: b && b.text && typeof b.text === "object" ? b.text : {} }));
  if (!blocks.length) throw refuse("a reply needs at least one text that is not empty");
  const flat = (v) => String(v == null ? "" : v).replace(/\r\n?/g, "\n").trim();
  const one = (v) => flat(v).replace(/\n\s*\n/g, "\n").trim();
  const langs = [];
  blocks.forEach(b => Object.keys(b.text).forEach(l => { if (langs.indexOf(l) < 0) langs.push(l); }));
  const R = Engine.bodyRules(), body = {};
  for (const l of langs) {
    const texts = blocks.map(b => (shape === "plain" ? flat : one)(b.text[l]));
    if (!texts.some(Boolean)) continue;
    if (shape === "plain") { body[l] = texts.filter(Boolean).join("\n\n"); continue; }
    body[l] = texts.map((t, i) => {
      const label = shape === "alts" ? String(blocks[i].label[l] || "").replace(/[\]\n\r]/g, " ").trim() : "";
      const marker = shape === "steps" ? "[step]" : label ? "[alt:" + label + "]" : "[alt]";
      if (!R.V2_MARKER_RE.test(marker)) throw refuse("the version of Etiuda this Studio is built on does not read {MARK} as a marker", { MARK: marker });
      return t ? R.v2Mark(t, marker) : marker;
    }).join("\n\n");
  }
  return body;
}

/* ---- saving one card -------------------------------------------------------------------------
 *
 * THE WHOLE DRAFT IS REWRITTEN, HASH LAST, and the hash is the engine's own contentHash over the
 * engine's own canonical form. There is no second writer: a file Studio saves is a file the
 * pinned engine would have written, so a desk's hash check cannot disagree with Studio's, and
 * the leg that proves it reads this file back through the engine's reader rather than through
 * anything here.
 *
 * A PATCH IS A FIELD AND A LANGUAGE, never a whole card. The screen sends what the person typed;
 * everything it did not send is left exactly as it was, so two fields edited in either order
 * give one file. `shelf` takes a tag id or the empty string, `requests` a list of tag ids, and
 * an id naming no tag is refused here rather than written and caught by the lint later.
 *
 * `k` IS THE ONE FIELD WITH NO LANGUAGE, and an emptied one is TAKEN OFF the card rather than
 * written as "". The bag is optional by the ruling, and a card carrying an
 * empty string where it carries nothing is a difference the content hash can see and a reader
 * cannot, so every desk would get a new revision for a field nobody filled.
 */
/* A SAVE NAMES THE TEXT IT WAS MADE FROM (`from`, the patch's own fields as the page read them): where the file holds another by now,
   another computer's work landed here or another Studio's, nothing is written and the answer is refused as "changed", with the draft as it
   stands. A value the file already holds is no other. A save given no `from` writes. */
const changedUnder = (now, from, put) => !sameValue(now, from) && !sameValue(now, put); /* plant:from-compare */
const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const wordOf = (m, k) => String((m && m[k]) == null ? "" : m[k]);
function cardMoved(card, patch, from) {
  if (!from || typeof from !== "object") return false; /* plant:tc-again */
  const next = (l) => (Array.isArray(l) ? l : []).map(e => String(e && typeof e === "object" ? e.to : e)), list = (l) => (Array.isArray(l) ? l.map(String) : []);
  const read = { shelf: v => v || "", k: v => String(v || "").trim(), requests: list, next, commits: v => v === true, lockLang: v => String(v || "").trim() };
  if (["title", "body", "note"].some(f => patch[f] && from[f] && Object.keys(patch[f]).some(l => changedUnder(wordOf(card[f], l), wordOf(from[f], l), wordOf(patch[f], l))))) return true;
  if (Object.keys(read).some(f => f in patch && f in from && changedUnder(read[f](card[f]), read[f](from[f]), read[f](patch[f])))) return true;
  if (!patch.replies || !from.body) return false;
  const words = (m) => Object.keys(m || {}).filter(l => m[l]).sort().map(l => [l, m[l]]), shape = (v) => v || "plain";
  return changedUnder([shape(card.bodyShape), words(card.body)], [shape(from.bodyShape), words(from.body)],
    [patch.replies.shape, words(repliesBody(patch.replies.shape, patch.replies.blocks))]);
}
function saveCard(dir, id, patch, from) { return unlessStale(dir, () => saveCardOnce(dir, id, patch, from)); }
async function saveCardOnce(dir, id, patch, from) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const draftAt = path.join(home, found.draftName);
  const F = await Engine.format();
  const seen = {};
  const draft = readOrRefuse(draftAt, seen);
  const card = (draft.cards || []).find(c => c.id === id);
  if (!card) throw refuse("no reply {ID} in {FILE}",
    { ID: JSON.stringify(id), FILE: draftAt });
  if (cardMoved(card, patch, from)) return changedSinceShown(home, { refused: "changed" });
  const cardWas = JSON.parse(JSON.stringify(card)), hashWas = draft.hash && hashNow(draft, F);

  const tags = draft.tags || [];
  const known = (kind, tid) => tags.some(t => t.id === tid && t.kind === kind);

  if (patch.title && typeof patch.title === "object") {
    card.title = Object.assign({}, card.title);
    for (const k of Object.keys(patch.title)) card.title[k] = String(patch.title[k] == null ? "" : patch.title[k]);
  }
  if (patch.body && typeof patch.body === "object") {
    card.body = Object.assign({}, card.body);
    for (const k of Object.keys(patch.body)) card.body[k] = String(patch.body[k] == null ? "" : patch.body[k]);
  }
  /* THE REPLIES BLOCK (author-alternatives-and-steps-not-authorable, the Studio batch of 2026-10-12): the body is written by
     repliesBody, above, which addCard's shaped card goes through too. */
  if (patch.replies && typeof patch.replies === "object") {
    const body = repliesBody(patch.replies.shape, patch.replies.blocks);
    card.bodyShape = patch.replies.shape;
    card.body = body;
  }
  const marker = plainMarkerIn(Engine.bodyRules(), card, cardWas, true);
  if (marker) throw refuse(MARKER_HERE, { LINE: marker }); /* plant:marker-save */
  /* A NOTE EMPTIED IN ONE LANGUAGE IS TAKEN OFF IN THAT LANGUAGE, and the whole field when none
     is left, by `k`'s reason below: a note is optional, and "" where nothing was moves the hash. */
  if (patch.note && typeof patch.note === "object") {
    const note = Object.assign({}, card.note);
    for (const k of Object.keys(patch.note)) {
      const v = String(patch.note[k] == null ? "" : patch.note[k]);
      if (v.trim()) note[k] = v; else delete note[k];
    }
    if (Object.keys(note).length) card.note = note; else delete card.note;
  }
  if (typeof patch.shelf === "string") {
    if (patch.shelf && !known("shelf", patch.shelf))
      throw refuse("no category {ID} in this catalog", { ID: JSON.stringify(patch.shelf) });
    if (patch.shelf) card.shelf = patch.shelf; else delete card.shelf;
  }
  if (typeof patch.k === "string") {
    const bag = patch.k.trim();
    if (bag) card.k = bag; else delete card.k;
  }
  if (Array.isArray(patch.requests)) {
    const want = patch.requests.map(String).filter((v, i, a) => a.indexOf(v) === i);
    for (const tid of want) if (!known("request", tid))
      throw refuse("no scenario {ID} in this catalog", { ID: JSON.stringify(tid) });
    if (want.length) card.requests = want; else delete card.requests;
  }
  /* THE CARDS THAT FOLLOW, AS IDS IN ORDER (board 814, S3b). An entry already on the card is kept whole, so a key a
     later engine adds to one survives, as the pinned reader keeps it; a new one is `{ to }`. The card itself and a
     repeat are left out, which the pinned reader would refuse, and an emptied list takes the key off. */
  if (Array.isArray(patch.next)) {
    const ids = new Set((draft.cards || []).map(c => c.id));
    const had = new Map((Array.isArray(card.next) ? card.next : [])
      .filter(e => e && typeof e === "object" && typeof e.to === "string").map(e => [e.to, e]));
    const want = patch.next.map(String).filter((v, i, a) => v !== id && a.indexOf(v) === i);
    /* one the reply already names stays, though its reply is gone: another change to the list neither loses it nor is stopped by it */
    for (const to of want) if (!ids.has(to) && !had.has(to)) throw refuse(NO_CARD, { ID: JSON.stringify(to) }); /* plant:nr-dangling */
    if (want.length) card.next = want.map(to => had.get(to) || { to }); else delete card.next;
  }
  /* The pinned reader takes the flag as true or absent, never false. */
  if (typeof patch.commits === "boolean") {
    if (patch.commits) card.commits = true; else delete card.commits;
  }
  /* THE CARD'S LANGUAGE (board 1018, piece B): `lockLang` is a language this catalog declares, or "" for none, and one
     given in a shape the format cannot hold is refused, never skipped. */
  if ("lockLang" in patch && typeof patch.lockLang !== "string")
    throw refuse("{FIELD} cannot be {VALUE}", { FIELD: "lockLang", VALUE: JSON.stringify(patch.lockLang) }); /* plant:f1-card-lock */
  if (typeof patch.lockLang === "string") {
    const l = patch.lockLang.trim();
    const codes = (draft.langs || []).map(x => x && x.code).filter(Boolean);
    if (!l) delete card.lockLang;
    else if (codes.indexOf(l) >= 0) card.lockLang = l; /* plant:b1018-lock */
    else throw refuse("this catalog has no language {CODE}", { CODE: l });
  }

  delete card.firstOnly;
  delete card.paxVoc;
  delete card.paxOwn;
  delete card.address;
  delete card.allIntents;
  delete card.intentTop;

  delete draft.hash; delete draft.sig;
  draft.hash = F.contentHash(draft);
  writeWhole(draftAt, json(draft), { was: seen.raw });
  const listed = journal(home, null, { cards: [cardWas], facts: draft.facts, hash: hashWas }, { cards: [card], facts: draft.facts, hash: draft.hash }, F,
    (draft.cards || []).indexOf(card));

  const changedNumbers = syncChangedWatches(draft.cards, cardWas, card, found.project.changedNumbers,
    draft.langs || draft.languages);
  const edited = new Date().toISOString();
  const project = stampProject(home, found.project, (cur) => {
    const project = Object.assign({}, cur, { draft: found.draftName, id: draft.id }, editedStamp(cur, draft.id, edited));
    if (changedNumbers.length) project.changedNumbers = changedNumbers;
    else delete project.changedNumbers;
    return project;
  });

  /* THE SAVE ANSWERS WITH THE AWAITING STATE AS WELL AS THE LINT, because filling a Polish body
     is exactly the act that ends one: the row's mark, the strip above the table and the rail's
     count all follow the file rather than waiting for the next open. */
  const awaits = await awaitingFor(draft);
  return { card, hash: draft.hash, counts: countsOf(draft), changes: await changesCount(home),
           lint: findings(draft, awaits.classed, awaits.rows, project.notPromises, project.findingsLeft, project.changedNumbers), awaiting: awaits.rows,
           edited: project.edited, likely: likelyOf(draft, card, project.notPromises), unlisted: !listed };
}

/* ---- a likely commitment, suggested and never written (board 814, step 11, S3b) ----
 * src/commitment.mjs reads each language's body at its OPTIONS defaults, in the catalog's language order, and the
 * first that fires is the suggestion. A ticked card gets none, and neither does one dismissed for the same words: a
 * dismissal is the project's (`notPromises` in project.json, card id to the phrase it was given for), because the
 * catalog's flag is true or absent and cannot say "not a commitment". Changed words bring the suggestion back. */
function likelyOf(draft, card, dismissed) {
  if (!card || card.commits || !card.body || typeof card.body !== "object") return null;
  for (const l of (draft.langs || []).map(x => x && x.code).filter(Boolean)) {
    const r = likelyCommitment(String(card.body[l] || ""), l);
    if (!r.likely) continue;
    if (dismissed && typeof dismissed === "object" && dismissed[card.id] === r.phrase) return null;
    return { rule: r.rule, kind: r.kind, phrase: r.phrase, lang: l };
  }
  return null;
}

/** Every card's suggestion, by id, for the cards that have one. */
function likelyAll(draft, dismissed) {
  const out = {};
  (draft.cards || []).forEach((c) => { const r = c && likelyOf(draft, c, dismissed); if (r) out[c.id] = r; });
  return out;
}

/** The lead's "not a commitment" for a card's suggestion, kept in the project and never in the draft. */
async function dismissLikely(dir, id, phrase) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const draft = readOrRefuse(path.join(home, found.draftName));
  if (!(draft.cards || []).some(c => c.id === id)) throw refuse(NO_CARD, { ID: JSON.stringify(id) });
  const kept = Object.assign({}, found.project.notPromises);
  kept[String(id)] = String(phrase == null ? "" : phrase);
  writeProject(home, Object.assign({}, found.project, { draft: found.draftName, notPromises: kept }));
  /* THE LINT TRAVELS WITH THE DISMISSAL (S3e): the list's suggestion row for this card goes with it, and the page takes
     the answer's lint rather than waiting for the next verb that happens to carry one. */
  const awaits = await awaitingFor(draft);
  return { id, dismissed: true, lint: findings(draft, awaits.classed, awaits.rows, kept,
    found.project.findingsLeft, found.project.changedNumbers) };
}

/** Dismisses a changed-number review suggestion for one listed card, kept in project.json and never in the draft. */
async function dismissChangedNumber(dir, id, numberKey, fromId) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const draft = readOrRefuse(path.join(home, found.draftName));
  if (!(draft.cards || []).some(c => c.id === id)) throw refuse(NO_CARD, { ID: JSON.stringify(id) });
  const watches = dismissWatches(found.project.changedNumbers, id, numberKey, fromId);
  const project = Object.assign({}, found.project, { draft: found.draftName });
  if (watches.length) project.changedNumbers = watches;
  else delete project.changedNumbers;
  writeProject(home, project);
  const awaits = await awaitingFor(draft);
  return { id, dismissed: true,
           lint: findings(draft, awaits.classed, awaits.rows, project.notPromises, project.findingsLeft, project.changedNumbers) };
}

/* ---- a suggested next reply turned down ----
 * The team's "B after A" totals reach Studio through the statistics (src/stats.mjs, teamOf's `pairs`), and Next replies draws
 * each pair that is not yet a link as a dotted line the lead may add or dismiss. A dismissal is the project's, as a
 * likely commitment's is (`notPaths` in project.json, a list of {from, to}), never the catalog's: the catalog says which
 * cards follow which and has no way to say "not this one". Both cards must be in the draft. The list comes back whole, and
 * statsFor carries it, so the page that reads the totals reads the dismissals in the same answer. */
const pathKey = (p) => JSON.stringify([String(p && p.from), String(p && p.to)]);
function notPathsOf(project) {
  return (Array.isArray(project && project.notPaths) ? project.notPaths : [])
    .filter(p => p && typeof p.from === "string" && typeof p.to === "string");
}
async function dismissPair(dir, from, to) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const draft = readOrRefuse(path.join(home, found.draftName));
  for (const id of [from, to])
    if (!(draft.cards || []).some(c => c.id === id)) throw refuse(NO_CARD, { ID: JSON.stringify(id) });
  const kept = notPathsOf(found.project);
  const one = { from: String(from), to: String(to) };
  if (!kept.some(p => pathKey(p) === pathKey(one))) kept.push(one);
  writeProject(home, Object.assign({}, found.project, { draft: found.draftName, notPaths: kept }));
  return { from: one.from, to: one.to, dismissed: true, notPaths: kept };
}
/** That dismissal taken back: the pair is suggested again. */
async function returnPair(dir, from, to) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const kept = notPathsOf(found.project).filter(p => pathKey(p) !== pathKey({ from, to }));
  const project = Object.assign({}, found.project, { draft: found.draftName });
  if (kept.length) project.notPaths = kept; else delete project.notPaths;
  writeProject(home, project);
  return { from: String(from), to: String(to), dismissed: false, notPaths: kept };
}

/* ---- the import --------------------------------------------------------------------------------
 *
 * The Import page's two calls, importRead and importSend, over src/reading.mjs. A new catalog is a folder under the
 * catalogs folder, never the one that happens to be open.
 */
/* Where an import would land in a catalog. Null when none was named. */
function landsIn(target, at) {
  return target ? { dir: target.dir, id: target.id, name: target.name,
                    at: path.join(target.dir, INBOX, proposalName(at)) } : null;
}

/* THE TARGET OF AN IMPORT is a new catalog, or this project, and the pile then arrives as a PROPOSAL in the review queue
 * rather than as a draft - additions for the cards this catalog has not got, changes for the
 * ones it has, and nothing at all offered for removal. Why that is the same machinery rather
 * than a second importer is written at checkOrigin in src/review.mjs.
 *
 * `into` IS A FOLDER OR IT IS NOTHING. The page passes the open project's own dir, which it
 * already holds; a dir that is not a project refuses here rather than writing a file into
 * somebody's Documents folder and calling it an inbox.
 */
function intoProject(into) {
  const dir = String(into || "").trim();
  if (!dir) return null;
  const home = path.resolve(dir);
  if (!fs.existsSync(path.join(home, PROJECT_FILE)))
    throw refuse("there is no catalog at {DIR}, so nothing can be imported into it", { DIR: home });
  const p = readProject(home);
  return { dir: home, id: String(p.draft.id || p.project.id || ""),
           name: projectName(home, p.project), draft: p.draft };
}

/* The report beside a file the importer wrote into the inbox, or null. */
function importReportOf(file) {
  try {
    const report = JSON.parse(fs.readFileSync(file.replace(/\.ec$/, ".lint.json"), "utf8"));
    return report && report.kind === IMPORT_REPORT ? report : null;
  } catch { return null; }
}
const decidedSince = (home, file, report) => (readLog(home).reviews || []).some((r) => r.source === path.basename(file)
  && r.at >= String(report.sentAt || "") && (r.accepted.length || r.rejected.length));

/* The waiting import of the same file, nothing in it decided, whose every waiting reply the new send holds too, by its place; ""
   where there is none, so that another sheet or further replies of one file wait beside it. */
async function waitingSame(home, report) {
  let names = [];
  try { names = fs.readdirSync(path.join(home, INBOX)); } catch { return ""; }
  const here = new Set(Object.values(report.places));
  for (const file of names.filter((n) => n.endsWith(".ec")).map((n) => path.join(home, INBOX, n))) {
    const old = importReportOf(file);
    if (!old || old.from !== report.from || decidedSince(home, file, old)) continue;
    const was = await reviewProposal({ project: home, file, rules: [], write: false });
    if (was.ok && was.pending.every((c) => c.scope !== "card" || here.has((old.places || {})[c.id]))) return file; /* plant:import-replaces-all */
  }
  return "";
}

/* The import a send took the place of, by the file it now stands in, for as long as that send can be taken back. */
const REPLACED = new Map();

/* A send of a sheet that is already waiting takes that one's place, and `before` holds its bytes until the send stands. Any other
   file of the same name waits beside, under a number. */
async function writeProposal(target, at, catalog, report) {
  const inbox = path.join(target.dir, INBOX);
  const earlier = report.from ? await waitingSame(target.dir, report) : ""; /* plant:import-replaces */
  let proposalAt = earlier || path.join(inbox, proposalName(at));
  if (!earlier && fs.existsSync(proposalAt)) {
    /* A file of the same name with nothing left to decide is put away first. */
    const was = await reviewProposal({ project: target.dir, file: proposalAt, rules: [], write: false });
    if (was.ok && !was.pending.length) {
      putAway(target.dir, proposalAt);
    } else {
      const ext = path.extname(proposalAt);
      const pstem = path.basename(proposalAt, ext);
      let n = 2;
      while (fs.existsSync(path.join(inbox, `${pstem}-${n}${ext}`))) n++;
      proposalAt = path.join(inbox, `${pstem}-${n}${ext}`);
    }
  }
  fs.mkdirSync(inbox, { recursive: true });
  /* THE PROPOSAL LANDS WITH ITS REPORT OR NOT AT ALL: one left without it would wait in the inbox and refuse the same
     import's next try. Only what this call wrote goes; a report already standing beside the name is left. */
  const lintAt = proposalAt.replace(/\.ec$/, ".lint.json");
  const before = earlier ? [proposalAt, lintAt].map((f) => [f, fs.readFileSync(f)]) : null;
  /* A waiting import is replaced whole, never written in place. */
  const put = before ? writeWhole : (file, text) => fs.writeFileSync(file, text, "utf8");
  let wrote = false;
  try {
    put(proposalAt, json(catalog));
    wrote = true;
    put(lintAt, json(report));
  } catch (e) {
    try {
      if (before) putBack(before);
      else { fs.rmSync(proposalAt, { force: true }); if (wrote) fs.rmSync(lintAt, { force: true }); } /* plant:import-proposal-whole */
    } catch { /* the first fault is the one the person is told */ }
    throw e;
  }
  return { into: true, dir: target.dir, name: target.name, file: proposalAt,
           proposal: path.basename(proposalAt), id: catalog.id, report, before };
}

const putBack = (files) => files.forEach(([file, bytes]) => writeWhole(file, bytes));

/* WHERE `write` MAKES A CATALOG'S FOLDER, a catalogs folder that had to be made for it goes again when it fails. */
/* WHAT A STOPPED WRITE LEFT BEHIND HOLDS REPLIES' TEXT, so a catalog's making removes a staging folder of these two names, directly in
   the catalogs folder and over a day old. A link or a junction is left, and so is a folder that will not go. */
const STAGING = /^\.(importing|seeding)-[A-Za-z0-9]{6}$/;
function sweepStaging(root) {
  let names = [];
  try { names = fs.readdirSync(root); } catch { return; }
  for (const name of names.filter((n) => STAGING.test(n))) {
    const at = path.join(root, name);
    try {
      const st = fs.lstatSync(at); /* a link or a junction is no directory to lstat */
      if (st.isDirectory() && Date.now() - st.mtimeMs > 86400000) fs.rmSync(at, { recursive: true, force: true }); /* plant:stage-sweep */
    } catch { /* left for the next catalog made */ }
  }
}

async function inRoot(root, write) {
  const missing = [];
  for (let at = path.resolve(root); !fs.existsSync(at) && path.dirname(at) !== at; at = path.dirname(at)) missing.push(at);
  fs.mkdirSync(root, { recursive: true });
  sweepStaging(root);
  try { return await write(); }
  catch (e) {
    /* rmdir takes an empty folder alone, so nothing anyone put there meanwhile goes */
    for (const at of missing) { try { fs.rmdirSync(at); } catch { break; } }
    throw e;
  }
}
/* A CATALOG JUST MADE THAT CANNOT THEN BE OPENED GOES AGAIN: it is this call's own folder, and left behind it would refuse
   the next try by its name. */
async function openMade(dir) {
  try { return await openProject(dir); }
  catch (e) {
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* the first fault is the one the person is told */ }
    throw e;
  }
}

async function writeNewCatalog(root, dir, catalog, report, displayName) {
  /* A NEW CATALOG LANDS WHOLE OR NOT AT ALL: it is made in a folder beside where it will stand and moved into place at the
     end, so a write that fails half way leaves no folder to refuse the next try. */
  return inRoot(root, async () => {
    const stage = fs.mkdtempSync(path.join(root, ".importing-"));
    try {
      const made = path.join(stage, path.basename(dir)); /* plant:import-staged */
      const { draftAt } = writeImport(made, catalog, report, path.basename(dir));
      writeProject(made, Object.assign({ id: catalog.id, rev: 0, edition: "", draft: path.basename(draftAt), folder: null },
        displayName ? { displayName } : {}));
      renamePatiently(made, dir);
    } finally {
      try { fs.rmSync(stage, { recursive: true, force: true }); }
      catch { /* sweepStaging takes it when a catalog is made a day or more later */ }
    }
    return Object.assign(await openMade(dir), { report });
  });
}

/* WHERE A NEW CATALOG OF THIS NAME GOES: the name, or the name and the first number that no catalog's folder holds, so that
   importing a corrected file makes a second catalog rather than being refused. */
function freeProjectDir(root, name) {
  for (let n = 1; ; n++) {
    const dir = newProjectDir(root, n === 1 ? name : name + " " + n);
    if (!fs.existsSync(dir)) return dir;
  }
}

/* THE IMPORT PAGE'S TWO CALLS. The reading is of the file or written paste as chosen, against the catalog it would go into;
   nothing is written. A file of running text answers with its text alone, {text, head, encoding, encodings, notes}: a person cuts it
   on the page, and it comes back through writeCut. */
async function importRead(root, file, choices, into) {
  const running = textOf(file, choices);
  if (running) return Object.assign(running, { file: path.resolve(String(file)), base: path.basename(String(file)),
    name: path.basename(freeProjectDir(root, path.basename(String(file)).replace(/\.[^.]+$/, ""))) });
  const { reading, at, fingerprint, target } = await readFor(file, choices, into);
  const { doc, report, catalog, ...facts } = reading;
  const stem = String((report && report.source) || path.basename(at)).replace(/\.[^.]+$/, "");
  const paste = (isPasteFile(at) && !(reading.cut && reading.cut.name)) || isPastedTable(at);
  /* A paste has no name of its own to offer a new catalog. */
  return Object.assign(facts, { file: at, base: path.basename(at), paste, fingerprint,
    into: landsIn(target, at), name: target ? target.name : paste ? "" : path.basename(freeProjectDir(root, stem)) });
}

function textOf(file, choices) {
  const at = path.resolve(String(file || ""));
  if (isPasteFile(at) || isPastedTable(at) || !fs.existsSync(at)) return null;
  try { return runningText({ file: at, encoding: (choices || {}).encoding }); } catch (e) { if (!e || !e.said) throw e; return null; }
}

async function readFor(file, choices, into) {
  const at = path.resolve(String(file || ""));
  if (!fs.existsSync(at)) throw refuse(FILE_GONE, { P: at });
  const target = intoProject(into);
  const seen = shaOf(fs.readFileSync(at));
  const F = await Engine.format();
  const catalog = target ? target.draft : {}, cut = cutOf(at), paste = isPasteFile(at);
  const reading = await readImport({ file: at, choices: choices || {}, catalog, paste, cut, id: newCatalogId(F) });
  /* A paste keeps no name; a text file's words come from the file the person chose. */
  if (((cut && !cut.name) || isPastedTable(at)) && reading.report) reading.report.paste = true;
  reading.cut = cut ? { name: cut.name, from: cut.from } : null;
  if (shaOf(fs.readFileSync(at)) !== seen) throw refuse(FILE_CHANGED);
  return { reading, at, seen, fingerprint: seen + "." + sha256Text(asRead(choices || {}, reading)), target };
}

/* What a reading answers to besides the file's bytes: the choices, and the catalog as it stands for the replies it would change. */
function asRead(choices, reading) {
  const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === "object"
    ? Object.keys(v).sort().reduce((o, k) => { o[k] = sorted(v[k]); return o; }, {}) : v);
  return JSON.stringify(sorted([choices, reading.take, reading.same.map((s) => s.id),
    reading.replies.map((r) => [r.id, r.op, r.shelf, r.shelfNew, r.was || null])]));
}

/* The second call: the chosen replies (`ids`, all where null) of the reading that was shown. Into a catalog that holds replies
   they wait in Review; into an empty one they go to the draft as one change; without `into`, a new catalog called `name`.
   Refused, with nothing written, where the file, the choices or the replies it would change are not as they were read. */
async function importSend(root, file, choices, into, fingerprint, ids, name) {
  const shown = String(fingerprint == null ? "" : fingerprint);
  const { reading, at, seen, fingerprint: now, target } = await readFor(file, choices, into);
  if (shown && shown.split(".")[0] !== seen) throw refuse(FILE_CHANGED);
  if (reading.refused) throw refuse(reading.refused.said.frame, reading.refused.said.vars);
  const known = new Set(reading.replies.map((r) => r.id));
  if ((shown && shown !== now) || (ids || []).some((i) => !known.has(i))) throw refuse(READ_AGAIN);
  const doc = await buildImport(reading, ids);
  if (!doc.cards.length) throw refuse("No reply is chosen to import.");
  const written = isPasteFile(at) || isPastedTable(at), named = (reading.cut || {}).name || "", isPaste = written && !named, n = doc.cards.length;
  /* What to check first stays beside the file in the inbox, for Review's cards. */
  const chosen = new Set(doc.cards.map((c) => c.id));
  /* A retired reply is not among them: Review asks the draft as it then stands. */
  const toCheck = (r) => r.checks.filter((c) => c.kind !== "retired");
  reading.report.checks = Object.fromEntries(reading.replies.filter((r) => chosen.has(r.id) && toCheck(r).length).map((r) => [r.id, toCheck(r)]));
  /* The sheet the import came from, by its full path, which a later send of the same one is known by. */
  const sheet = named ? (reading.cut || {}).from : written ? "" : at;
  if (sheet) reading.report.from = sha256Text(process.platform === "win32" ? path.resolve(sheet).toLowerCase() : path.resolve(sheet));
  /* Where each reply stands in that file: its sheet and row, or its title in a text or a document, whose rows are not named. */
  const titled = reading.textual || reading.word || reading.cut;
  const placeOf = (r) => (titled ? "t\n" + (r.title[reading.primary] || Object.values(r.title)[0]) : r.sheet + "\n" + r.row);
  reading.report.places = Object.fromEntries(reading.replies.filter((r) => chosen.has(r.id)).map((r) => [r.id, placeOf(r)]));
  /* And the catalog as it was read, its changed replies alone, so that Review holds a change only where the reply has moved since. */
  if (target) reading.report.readFrom = Object.assign({}, reading.catalog,
    { cards: reading.replies.filter((r) => r.op === "change" && chosen.has(r.id)).map((r) => r.was) });
  let done;
  if (target && (target.draft.cards || []).length) {
    /* A decision on this file made from now on keeps the send from being taken back. */
    reading.report.sentAt = new Date().toISOString();
    done = await writeProposal(target, named || at, doc, reading.report);
    const before = done.before;
    delete done.before;
    try { Object.assign(done, await whatWaits(target.dir, done.file)); }
    catch (e) { if (before) putBack(before); throw e; }
    if (before) {
      done.replacedEarlier = true;
      REPLACED.set(path.resolve(done.file), { sentAt: reading.report.sentAt, before });
    }
  } else {
    const marked = plainMarkerAmong(Engine.bodyRules(), null, doc.cards);
    if (marked) throw refuse(isPaste ? MARKER_THERE.paste : MARKER_THERE.file, { TITLE: replyName(doc, marked.card), LINE: marked.line });
    if (target) done = Object.assign(await changeMany(target.dir, (draft) => {
      const have = new Set((draft.tags || []).map((t) => t.id)), langs = new Set((draft.langs || []).map((l) => l.code));
      draft.tags = (draft.tags || []).concat(doc.tags.filter((t) => !have.has(t.id)));
      draft.cards = (draft.cards || []).concat(doc.cards);
      draft.langs = (draft.langs || []).concat(doc.langs.filter((l) => !langs.has(l.code)));
      return { did: { kind: "import", cards: n } };
    }), { straight: true, n });
    else {
      /* A name that was given follows New catalog's rule: kept as typed, and refused where its folder is taken. Without one the
         file's name is taken, numbered. */
      const typed = String(name || "").trim();
      if (typed && catalogFolder(root, typed).exists) throw refuse("there is already a folder at {DIR}", { DIR: newProjectDir(root, typed) });
      const dir = typed ? newProjectDir(root, typed) : freeProjectDir(root, String(reading.report.source).replace(/\.[^.]+$/, ""));
      done = Object.assign(await writeNewCatalog(root, dir, doc, reading.report, typed), { n });
    }
  }
  /* The catalog or the proposal is made: a work file another program holds is left, never a send told as failed. */
  if (written) { try { fs.rmSync(at, { force: true }); } catch { /* the work folder's own sweep takes it */ } } /* plant:paste-gone */
  return done;
}

/* How many replies of a file just sent wait in Review, and how many were decided there before, which do not come back. Where
   none would wait, the file goes again and the send is refused. */
async function whatWaits(dir, file) {
  const gone = () => { fs.rmSync(file, { force: true }); fs.rmSync(file.replace(/\.ec$/, ".lint.json"), { force: true }); };
  let sent;
  try { sent = await reviewProposal({ project: dir, file, rules: [], write: false }); } catch (e) { gone(); throw e; }
  const ids = (rows) => new Set(rows.filter((c) => c.scope === "card").map((c) => String(c.id)));
  const waits = ids(sent.pending);
  const decided = (how) => ids(sent.known.filter((k) => k.was.decision === how).map((k) => k.c));
  const rejected = Array.from(decided("reject")).filter((id) => !waits.has(id));
  const accepted = Array.from(decided("accept")).filter((id) => !waits.has(id) && !rejected.includes(id));
  if (!waits.size && (rejected.length || accepted.length)) {
    gone();
    const vars = { N: rejected.length, A: accepted.length };
    if (!accepted.length) throw refuse("Nothing new to send. Already rejected: {N}.", vars);
    if (!rejected.length) throw refuse("Nothing new to send. Already accepted: {A}.", vars);
    throw refuse("Nothing new to send. Already rejected: {N}, already accepted: {A}.", vars);
  }
  return { n: waits.size, rejected: rejected.length, accepted: accepted.length };
}

/* THE SEND TO REVIEW TAKEN BACK: the file Studio wrote into the inbox and its report go, while none of its rows is decided, and
 * the import it replaced is put back. Only a file the importer's own report stands beside is taken. */
async function importUnsend(dir, file) {
  const home = path.resolve(String(dir || "")), at = path.resolve(String(file || ""));
  if (path.dirname(at) !== path.join(home, INBOX) || path.extname(at) !== ".ec") throw refuse("This import is no longer waiting in Review.");
  const lintAt = at.replace(/\.ec$/, ".lint.json"), report = importReportOf(at);
  if (!fs.existsSync(at) || !report) throw refuse("This import is no longer waiting in Review.");
  if (decidedSince(home, at, report)) throw refuse("Part of this import has already been decided, so it stays in Review.");
  const kept = REPLACED.get(at);
  if (kept && kept.sentAt === report.sentAt) putBack(kept.before); /* plant:import-unsend-back */
  else { fs.rmSync(at, { force: true }); fs.rmSync(lintAt, { force: true }); }
  REPLACED.delete(at);
  return { undone: true };
}

/* A TEXT WITH THE LINES ITS REPLIES BEGIN AT, written as a file of its own and read by readImport. `cut` is {starts, joined,
   heads}, lines from 0, as ui/cutting.js view() gives them; `name` the text file it came from, "" for pasted text. The file on disk the
   text came from is never written. `cut` {table: true} asks for pasted cells as a table of their own: {file: ""} where they are none. */
function writeCut(text, cut, name, base, replaces) {
  const words = String(text == null ? "" : text).replace(/\r\n?/g, "\n"), from = cut && typeof cut === "object" ? cut : {};
  if (from.table) return { file: cellsFile(words, base) || "" };
  if (!words.trim()) throw refuse("the paste has no reply in it");
  const lines = (list) => (Array.isArray(list) ? list.filter((i) => Number.isInteger(i) && i >= 0) : []);
  if (replaces && isPasteFile(path.resolve(String(replaces)))) fs.rmSync(path.resolve(String(replaces)), { force: true });
  const at = pasteFileIn(base);
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, JSON.stringify({ text: words, name: path.basename(String(name || "").replace(/\\/g, "/")), from: String(from.from || ""),
    starts: lines(from.starts),
    joined: lines(from.joined), heads: lines(from.heads) }), "utf8");
  return { file: at };
}
const cutOf = (at) => (isPasteFile(at) && /\.json$/i.test(at) ? JSON.parse(fs.readFileSync(at, "utf8")) : null);

/* ---- the review queue's screen ----------------------------------------------------------------
 *
 * WHERE A PROPOSAL ARRIVES: `<project>/inbox`, beside `archive`, and for the archive's reasons.
 * A project is a folder and the folder is the customer's, so a project copied to another machine
 * carries its waiting proposals with it and a project deleted takes them away; nothing about a
 * catalog lives in Studio's own settings. It is also the one folder an agent can be given the
 * path of without being given the working copy, and dropping a file into it is the whole
 * protocol - there is no server here and no live collaboration (spec 3.3). Files directly in it,
 * no recursion: `.ec` and `.json`, and `.js`, which is what a desk's Export writes.
 *
 * AND EVERY DESK'S OWN FILE OF THIS CATALOG (board 834, step 8): `desks/<id>/` in the folder the
 * catalog is published to, where each desk writes its edits as it makes them. A file there is
 * listed only where it is genuine and grew from this catalog; anything else in a desk's folder is
 * ignored here as on every desk. Studio never writes into a desk's folder, so a decided desk file
 * stays where it is and its rows stay decided.
 *
 * THE SCREEN DECIDES NOTHING THE COMMAND LINE CANNOT. A tick on a row becomes one rule of the
 * exact form `node tools/review.mjs --accept <key>` builds, and the same `reviewProposal` does
 * the rest, so tests/review-screen.mjs can hold the two doors to the same draft bytes. The keys
 * are the ones the command line prints, which is also what lets somebody read a queue on one and
 * decide it on the other.
 */
const INBOX = "inbox";


/* THE NAME AN IMPORTED PILE WAITS UNDER, taken from the file the person chose rather than from
   the catalog's id: the person knows which file they picked and will look for that word, and
   two piles named by one catalog id would collide where two named by their files do not. The
   extension becomes `.ec` because that is what the folder holds and what listProposals reads. */
function proposalName(file) {
  const base = path.basename(String(file || "")).replace(/\.[^.]+$/, "");
  return (base || "import") + ".ec";
}

/** Which team keys a listing was handed, as text a kept row is keyed on: a key handed later reads a sealed file afresh. */
function keysStamp(teamKeys) {
  if (!teamKeys || typeof teamKeys !== "object") return "";
  return Object.keys(teamKeys).sort().map(t => t + ":" + Object.keys(teamKeys[t] || {}).sort().join(",")).join(";");
}

/* A LONG INBOX IS READ ONCE (sense pass 3, item 19). Kept per project and process: each file's
 * row while it, its report, the working copy, the log and the archive and decided folders stand;
 * each file's catalog while the file stands, so a changed working copy is compared without
 * reading the inbox again. A card or tag with the JSON text of one held is held once (`pool`),
 * and its canonical form computed once. NOTHING KEPT IS EVER WRITTEN TO: the verbs that decide
 * read every file afresh. */
const LISTED = new Map();
function listedFor(home) {
  let k = LISTED.get(home);
  if (!k) {
    k = { rows: new Map(), docs: new Map(), pool: new Map(), text: new WeakMap(),
          mate: { cards: new Map(), tags: new Map() } };
    LISTED.set(home, k);
  }
  return k;
}
const CANON = new WeakMap(), BARE = new WeakMap();
function canonKept(F) {
  const canon = (v) => {
    if (v === null || typeof v !== "object") return F.canonical(v);
    let c = CANON.get(v);
    if (c === undefined) { c = F.canonical(v); CANON.set(v, c); }
    return c;
  };
  /* A dated card is compared by a copy without its date: the same copy each time, or its form would be made again. */
  canon.kept = (list) => (Array.isArray(list) ? list.map((v) => { if (!v || typeof v !== "object") return v; let c = BARE.get(v); if (!c) { c = undated(v); BARE.set(v, c); } return c; }) : undated(list));
  return canon;
}
/** A file's size and time, or "-" where it is not there: what a kept reading is keyed on. */
function stampOf(at) {
  try { const st = fs.statSync(at); return st.size + ":" + st.mtimeMs; } catch { return "-"; }
}
/** The same, asked without waiting, so that a folder's worth are asked at once. */
function stampNow(at) {
  return fs.promises.stat(at).then(st => st.size + ":" + st.mtimeMs, () => "-");
}
/** Whether two parsed JSON values have the same JSON text, keys in order, without writing it. */
function sameText(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  const list = Array.isArray(a);
  if (list !== Array.isArray(b)) return false;
  if (list) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!sameText(a[i], b[i])) return false;
    return true;
  }
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (let i = 0; i < ka.length; i++) {
    if (ka[i] !== kb[i] || !sameText(a[ka[i]], b[ka[i]])) return false;
  }
  return true;
}
/** Each card and tag of `doc` replaced by the held object with the same JSON text, if any. The
 *  one last held under its id is asked first: a desk file is mostly the working copy's cards. */
function held(kept, doc) {
  const hold = (mates) => (x) => {
    if (!x || typeof x !== "object") return x;
    const mate = mates.get(x.id);
    if (mate && sameText(mate, x)) return mate;
    const t = JSON.stringify(x);
    let was = kept.pool.get(t);
    if (!was) { kept.pool.set(t, x); kept.text.set(x, t); was = x; }
    mates.set(x.id, was);
    return was;
  };
  if (Array.isArray(doc.cards)) doc.cards = doc.cards.map(hold(kept.mate.cards));
  if (Array.isArray(doc.tags)) doc.tags = doc.tags.map(hold(kept.mate.tags));
  return doc;
}
/** The file's catalog as the listing last read it, or from `text`; null where it will not
 *  read, which leaves the refusal to reviewProposal's own reading. */
function docFor(kept, file, stamp, text) {
  const was = kept.docs.get(file);
  if (was && was.stamp === stamp) return was.doc;
  let doc = null;
  try { doc = text == null ? null : catalogFromText(text, file); } catch { doc = null; }
  if (!doc || typeof doc !== "object" || Array.isArray(doc)) {
    kept.docs.delete(file);
    return null;
  }
  kept.docs.set(file, { stamp, doc: held(kept, doc) });
  return doc;
}
/** The pool rebuilt from what the kept catalogs and the working copy still hold, once it has
 *  grown well past them: every save leaves one card nobody holds any more. */
function prunePool(kept, draft) {
  const live = (draft.cards || []).length + (draft.tags || []).length;
  if (kept.pool.size <= 3 * live + 5000) return;
  const pool = new Map();
  const keep = (x) => { const t = kept.text.get(x); if (t !== undefined) pool.set(t, x); };
  [draft].concat(Array.from(kept.docs.values(), d => d.doc)).forEach(d => {
    (d.cards || []).forEach(keep); (d.tags || []).forEach(keep);
  });
  kept.pool = pool;
}

/* ONE LISTING OF A PROJECT AT A TIME: one asked while another runs starts when that one ends,
   from what it kept, and reads the folder afresh. Two at once read every file twice. */
const LISTING = new Map();
/* Whether the log holds an answer given to these bytes. */
function answeredFile(log, file) {
  let sha = "";
  try { sha = sha256(file); } catch { return false; }
  return ((log && log.reviews) || []).some((e) => e.sourceSha256 === sha && ((e.accepted || []).length || (e.rejected || []).length));
}
/* Decided inbox files that would not move, each with its bytes' hash: a later file under the same name stays. */
const UNPUT = new Map();
function putAwayLate(home) {
  for (const [file, sha] of UNPUT) {
    if (path.dirname(file) !== path.join(home, INBOX)) continue;
    try { if (fs.existsSync(file) && sha256(file) === sha) putAway(home, file); UNPUT.delete(file); } catch { /* the look after tries again */ }
  }
}
async function listProposals(dir, o) {
  const home = path.resolve(dir), teamKeys = (o && o.teamKeys) || null, removed = (o && o.removed) || null;
  const ahead = LISTING.get(home) || Promise.resolve();
  const mine = ahead.then(() => readInbox(home, teamKeys, removed, o), () => readInbox(home, teamKeys, removed, o));
  LISTING.set(home, mine);
  const done = () => { if (LISTING.get(home) === mine) LISTING.delete(home); };
  mine.then(done, done);
  return mine;
}

/* HOW MANY THINGS A FILE'S WAITING ROWS MAKE, by the page's rule (ui/app.js rowUnits), so that the count is one before the page
   has read the file and after: one a reply in an import; else one a row, save the words of a reply changed in several languages. */
const WORDS_ROW = /^(?:title|body|note)\.(.+)$/;
function unitsOf(rows, anImport) {
  const spoken = new Map();
  rows.forEach((c) => {
    const m = c.scope === "card" && c.op === "change" && WORDS_ROW.exec(c.path || "");
    if (m) spoken.set(c.id, (spoken.get(c.id) || new Set()).add(m[1]));
  });
  return new Set(rows.map((c) => (anImport ? (c.scope === "card" ? "card " + c.id : c.key)
    : (spoken.get(c.id) || new Set()).size > 1 && WORDS_ROW.test(c.path || "") ? "words " + c.id : c.key))).size;
}

/* WHAT WAITS IN A CATALOG'S REVIEW, READ WITHOUT OPENING IT (the Overview's "Review: N" for a catalog nobody has fronted). The
   parts the page's own count (ui/app.js reviewCount) adds up, from the same sources and by the same rule: an inbox file's waiting rows
   (the listing above, kept by file stamp, with a desk's flags taken out of a file's rows where the flags are counted apart), the
   flags desks raised, the findings the lead has not left as they are (inReview; findings() already leaves those out), and the
   model's drafts, which the page counts only where a service is set. A read; nothing is stamped as opened. */
async function reviewCounts(dir, o) {
  const home = path.resolve(String(dir || ""));
  if (!projectAt(home)) throw refuse("no catalog in {DIR}", { DIR: home });
  const inbox = await listProposals(home, o);
  const lint = projectAt(home).project.author ? noFindings() : await lintProject(home);
  const on = !!(inbox && inbox.flagsCounted);
  const files = ((inbox && inbox.proposals) || []).filter(p => p && p.ok && (p.pending | 0) > 0)
    .reduce((n, p) => n + Math.max(0, (p.pending | 0) - (on ? (p.flags | 0) : 0)), 0); /* plant:rc-files */
  const flags = on && inbox && Array.isArray(inbox.flags) ? inbox.flags.length : 0; /* plant:rc-flags */
  const findings = inReview(lint);
  const drafts = Drafts.draftsRead(home).length;
  return { files, flags, findings, drafts };
}

/* One row per desk catalog. A higher rev wins. An equal rev keeps the name that is not a conflict
   copy of another in the group, else the earlier name. An inbox file, and a file with no catalog
   id, keeps its own row. The identity is how the choice is made and is not a field of the row. */
function revNum(row) {
  const v = row && row.rev;
  return typeof v === "number" && Number.isFinite(v) ? v : -1;
}
function conflictNamedAmong(name, names) {
  for (let i = 0; i < names.length; i++) {
    if (names[i] !== name && conflictSiblingName(names[i], name)) return true;
  }
  return false;
}
function betterProposal(a, b, names) {
  const ar = revNum(a), br = revNum(b);
  if (ar !== br) return ar > br;
  /* A person who moved left the same file at the team they came from: the one of the team they are on is read. */
  if (!a.removed !== !b.removed) return !a.removed; /* plant:ct-inbox-moved */
  const ac = conflictNamedAmong(a.name, names), bc = conflictNamedAmong(b.name, names);
  if (ac !== bc) return !ac;
  if (a.name !== b.name) return a.name < b.name;
  return false;
}
function collapseProposals(rows, identities) {
  const byId = new Map();
  rows.forEach((row, i) => {
    const id = identities[i];
    if (!id) return;
    if (!byId.has(id)) byId.set(id, []);
    byId.get(id).push(i);
  });
  const drop = new Set();
  for (const idxs of byId.values()) {
    if (idxs.length < 2) continue;
    const names = idxs.map(i => rows[i].name);
    let keep = idxs[0];
    for (let n = 1; n < idxs.length; n++) {
      if (betterProposal(rows[idxs[n]], rows[keep], names)) keep = idxs[n];
    }
    idxs.forEach(i => { if (i !== keep) drop.add(i); });
  }
  return rows.filter((row, i) => !drop.has(i));
}

/* A DESK SINCE REMOVED (board 900, F2): `removed` (src/team-store.mjs removedOf, by desk id) names the desks taken off this
   project's team. A file of one is a row only where it is the record of what it said while trusted (src/removed.mjs
   removedHeld), and the row says so (`removed`); anything it sent after its removal is no row at all. */
/* The largest inbox file read, the workbook reader's own ceiling (src/workbook.mjs), and the mark of one larger. */
const INBOX_MAX = 64 * 1024 * 1024;
const TOO_BIG = Symbol("too big");
/* What this author has answered to another team's leader: once it has gone, the text is no longer theirs to ask about, so none of it is taken back. */
const answersTold = (home) => {
  try { const gone = readPassedIn(home).items.filter((x) => x.answer || x.told); return { files: gone.filter((x) => x.file).map((x) => x.file), flags: gone.filter((x) => !x.file).map((x) => flagDigest(x.id)) }; } catch { return { files: [], flags: [] }; }
};
/* Whether what an answer was given to is open no longer: taken back by its leader, past its keep, or its permission over. Undone then, it waits for nobody. */
const withdrawnSince = (home, rec) => {
  try { return readPassedIn(home).items.some((x) => x.gone && (x.file ? !!rec.source && x.file === path.basename(rec.source) : rec.kept.includes(flagDigest(x.id)))); } catch { return false; }
};
const flagsSentOf = (home) => { try { return flagsSent(home); } catch { return []; } };
async function readInbox(home, teamKeys, removed, o) {
  const at = path.join(home, INBOX);
  putAwayLate(home);
  let names = [];
  /* `.lint.json` IS THE ONE NAME THIS FOLDER HOLDS THAT IS NOT A PROPOSAL. An import into this
     project writes the importer's own report beside the pile under the same stem, as
     writeImport does beside a draft, and a report is not a catalog: listed here it would be one
     permanent refusal row on a screen whose whole job is that a row means a decision. */
  try { names = fs.readdirSync(at)
          .filter(n => /\.(ec|json)$/i.test(n) && !/\.lint\.json$/i.test(n)).sort(); }
  catch { names = []; }
  const kept = listedFor(home);
  const countFlags = flagsInReviewCount();
  /* THE PROJECT, THE LOG AND THE CANONICAL FORM ONCE FOR THE WHOLE LISTING. Where the project
     will not read, every file is reviewed on its own as before and says why. */
  let look = null, headStamp = null, desks = [], cardsById = new Map(), cardIds = new Set(), settled = new Set();
  /* STAMPED BEFORE IT IS READ, and the answers read together, before anything is awaited: another computer's answer that lands while this listing
     runs would else be kept out of a row that the new stamp then holds for right. */
  const homeStamp = [REVIEW_LOG, FLAGS_FILE, ANSWERS_FILE, PASSED_FILE, PASSED_IN, ARCHIVE, DECIDED].map((n) => stampOf(path.join(home, n))).join("|"), elsewhere = answeredElsewhere(home); /* plant:in-stamp-first */
  /* A store the disk will not read lists every flag as waiting; a Keep says why it cannot settle one (src/flags.mjs). */
  let storeRead = true;
  try { settled = settledSetOf(readFlagStore(home)); } catch { settled = new Set(); storeRead = false; }
  try {
    const head = readProject(home), draftStamp = stampOf(head.draftAt);
    head.draft = held(kept, head.draft);
    look = { head, log: readLog(home), canon: canonKept(await Engine.format()), passedItems: passedInItems(home) };
    cardsById = new Map((head.draft.cards || []).filter(c => c && c.id).map(c => [String(c.id), c]));
    cardIds = new Set(cardsById.keys());
    /* Each team's desks with that team's own roster and its own list of who was taken off it; a file is known by its team and its path there. */
    const stamped = [], on = placesOf(head.project, o);
    for (const at of on.length ? on : [{ team: "", folder: folderHere(head.project, o) || "" }]) { /* plant:ct-inbox-every */
      if (!at.folder) continue;
      const files = deskFilesIn(at.folder); /* plant:s2-edit */
      const gone = removedAt(removed, at.team), formerly = gone ? removedHeld(at.folder, gone) : {};
      const teamStamp = stampOf(teamPath(at.folder)), read = await readTeam(at.folder), ours = ownTeam(read, o);
      const roster = read && read.team && Array.isArray(read.team.roster)
        ? new Set(read.team.roster.map(e => e && e.desk && e.desk.id).filter(Boolean).map(String)) : null;
      const from = at.team ? { id: at.team, name: teamNameOf(ours) } : null;
      for (const [rel, file] of files) desks.push({ key: at.team + "/" + rel, rel, file, formerly, roster, team: ours, from });
      stamped.push(at.team, JSON.stringify(formerly), teamStamp);
    }
    headStamp = [draftStamp, head.draft.hash, head.project.id, head.project.rev, homeStamp,
      countFlags ? "flags1" : "flags0", keysStamp(teamKeys), stamped.join("|")].join("|");
    prunePool(kept, head.draft);
  } catch { look = null; }
  const ownId = look ? String(look.head.draft.id || look.head.project.id || "") : "";
  const D = desks.length ? Engine.deskRules() : null;
  const opened = (doc, file) => (doc && teamKeys ? openedDeskFile(doc, file, teamKeys, Engine.sealRules(), at) : doc);
  /* EVERY FILE IS ASKED AFTER AT ONCE AND READ AT ONCE, where it has to be read at all: on a
     share each question is a round trip, and two hundred of them one after another were most of
     a listing. */
  const keys0 = names.concat(desks.map(d => d.key));
  const files = names.map(n => path.join(at, n)).concat(desks.map(d => d.file));
  const stamps = await Promise.all(files.map(f => Promise.all([stampNow(f), stampNow(besideOf(f))])));
  /* No row is kept of a look that could not read the flags' answers, nor of a file that would not be read: the next look asks again. */
  const keys = stamps.map(s => headStamp && storeRead && s.concat([headStamp]).join("|")); /* plant:in-unread-store */
  const texts = await Promise.all(files.map((f, i) => {
    const was = kept.rows.get(keys0[i]), doc = kept.docs.get(f);
    if (!look || (keys[i] && was && was.key === keys[i]) || (doc && doc.stamp === stamps[i][0]))
      return null;
    /* NO FILE PAST INBOX_MAX IS READ: the inbox is a folder an agent is given, and a file of gigabytes
       would be held whole on the way into Review. It is listed as refused, by its name. */
    return fs.promises.stat(f).then((st) => (st.size > INBOX_MAX ? TOO_BIG /* plant:k-cap */
    /* Decoded in one piece: readFile's own "utf8" decodes chunk by chunk, and on a long inbox
       that was a quarter of the queue screen's wait. */
      : fs.promises.readFile(f).then(b => b.toString("utf8")))).catch(() => { keys[i] = null; return null; }); /* plant:in-unread-file */
  }));
  const proposals = [];
  const identities = [];
  const flagEntries = [];
  for (let i = 0; i < files.length; i++) {
    const name = path.basename(files[i]), file = files[i], key = keys[i], at0 = keys0[i];
    const was = kept.rows.get(at0);
    /* A desk since removed: its record is a row that says so, and nothing else of its folder is one. */
    const from = i >= names.length ? desks[i - names.length] : null, team = from ? from.team : null;
    const goneId = from ? String(from.rel).split("/")[1] : "";
    const gone = !!goneId && Object.prototype.hasOwnProperty.call(from.formerly, goneId);
    if (gone && !from.formerly[goneId][from.rel]) { kept.rows.delete(at0); continue; } /* plant:f2-queue-after */
    if (key && was && was.key === key) {
      if (was.row) { proposals.push(was.row); identities.push(was.identity || null); flagEntries.push(was.flagEntry || null); }
      continue;
    }
    /* A PAUSE BETWEEN FILES, so that a verb asked for meanwhile is not held behind the rest. */
    await new Promise(r => setImmediate(r));
    let r = null, refusal = null, said = null;
    if (texts[i] === TOO_BIG) {
      const big = refuse("{FILE} is larger than {N} MB, so Etiuda does not read it", { FILE: name, N: INBOX_MAX / (1024 * 1024) });
      proposals.push({ name, file, ok: false, refusal: big.message, said: big.said || null, changes: 0, proposes: null, pending: 0,
        flags: 0, reworded: null, model: null, known: 0, rev: null, edition: null, modified: false });
      identities.push(null); flagEntries.push(null);
      continue;
    }
    /* A DESK'S FILE IS LISTED ONLY AS A PROPOSAL AGAINST THIS CATALOG; anything else there is not a row. */
    const read = look ? docFor(kept, file, stamps[i][0], texts[i]) : null;
    const doc = opened(read, file);
    const desk = i >= names.length ? (() => {
      const d = doc ? deskOf(doc, file, D) : null;
      return d && d.grew && d.grew.id === ownId ? d : null;
    })() : undefined;
    if (desk === null) { if (key) kept.rows.set(at0, { key, row: null }); continue; }
    let deskFlags = [], onFlags = [];
    if (desk && doc.flags !== undefined && deskAllowedForFlags(desk.id, gone, from.roster)) {
      const validated = validateDeskFlags(doc.flags, desk.id, cardIds);
      deskFlags = unsettledDeskFlags(validated.flags, settled);
      onFlags = validated.flags.filter((x) => elsewhere.flag(flagDigest(x.r)));
    }
    try {
      r = await reviewProposal(Object.assign({ project: home, file, rules: [], write: false },
        look || {}, doc ? { proposal: doc } : {}, stamps[i][1] === "-" ? { beside: false } : {},
        desk ? { deskName: deskLabel(desk, rosterName(team, desk.id)) } : {}));
    }
    catch (e) { refusal = e && e.message ? e.message : String(e); said = (e && e.said) || null; }
    if (r && !r.ok) { refusal = r.refusal; said = r.said || null; }
    const row = {
      name, file,
      /* THE SENTENCE AND WHAT IT WAS BUILT FROM, both: `refusal` is what the command line
         prints and what an older page would show, `said` is what ui/app.js says in Polish. */
      ok: !!(r && r.ok), refusal: refusal || null, said,
      changes: r && r.ok ? r.changes.length : 0,
      /* THE SAME FOUR COUNTS THE HEAD PANE CARRIES, so that the size and the kind of a waiting
         file are legible without opening it (539's tail). The number of rows above was all the
         list had, and a folder holding one import of thirty-three rows beside one desk's export
         of two said "33" and "2" in a column called Changes, which is true of the second and
         says nothing useful about the first. proposesOf counts rows of this queue and nothing
         else, so these add up to `changes` and nothing is lost by saying them instead. */
      proposes: r && r.ok ? proposesOf(r.changes) : null,
      pending: (r && r.ok ? unitsOf(r.pending, r.foreign || r.importedFrom || r.paste) : 0) + (countFlags ? deskFlags.length : 0),
      flags: deskFlags.length,
      waits: r && r.ok ? waitsOf(r.pending, countFlags ? deskFlags : [], !r.importedFrom && !r.paste) : null,
      /* HOW MANY REWORDED PASSAGES ARE WAITING IN IT (604). A file the text importer wrote
         is the only one that has any, so the column is empty on every other row rather
         than zero: nothing to read is not the same fact as a model having changed nothing.
         Translated placeholders are deliberately not counted - see attachMarks. */
      reworded: r && r.ok ? r.reworded : null,
      /* THE SERVICE AND MODEL THAT WROTE IT, where the customer's own AI service brought the replies in (board 992, job 1). */
      model: (r && r.ok && r.model) || null,
      known: r && r.ok ? r.known.length : 0,
      /* "Decided" only where an answer was given: a file can wait for nothing because it offered nothing. */
      ...(r && r.ok && !r.pending.length ? { decided: r.known.length > 0 || answeredFile(look.log, file),
        ...(!r.changes.length && r.dropped ? { dropped: r.dropped } : {}), ...(r.unshown ? { unshown: true } : {}) } : {}),
      rev: r && r.ok && r.proposal.rev != null ? r.proposal.rev : null,
      edition: r && r.ok ? (r.proposal.date || null) : null,
      modified: !!(r && r.ok && r.proposal.modified === true),
      /* WHICH OF THE TWO KINDS OF PROPOSAL THIS IS (539): this project's own catalog come back
         from a desk, or another catalog's cards coming in. The list says it per row because the
         two read differently and a person picking one off a folder of four should not have to
         open it to learn which. */
      foreign: !!(r && r.ok && r.foreign), fromCatalog: (r && r.ok && r.foreignId) || null,
      /* A FILE THE IMPORTER WROTE, a sheet's or a paste's (its report beside it): the review door's "Imported" with `foreign`. */
      imported: !!(r && r.ok && (r.importedFrom || r.paste)),
      /* WHOSE OWN FILE IT IS, where it is a desk's: the name it goes by here and its id. */
      desk: r && r.ok && r.desk ? { id: r.desk.id, name: deskLabel(r.desk, rosterName(team, r.desk.id)) } : null,
      /* THE TEAM IT CAME FROM, {id, name}, where it is a desk's. */
      team: from ? from.from : r && r.ok && r.passedIn ? { id: r.passedIn.team, name: r.passedIn.label } : null,
      /* What another team's leader passed on to this author: that leader's name. And how each row of a desk's file this leader passed on stands. */
      ...(r && r.ok && r.passedIn ? { passedIn: { leader: r.passedIn.leader } } : {}),
      ...(r && r.ok && r.changes.some((c) => c.passed && !c.passed.old) ? { passed: r.changes.filter((c) => c.passed && !c.passed.old).map((c) => c.passed.state).sort() } : {}),
    };
    if (gone) row.removed = true; /* plant:f2-queue-mark */
    const identity = desk && doc && typeof doc.id === "string" && doc.id ? desk.id + "\n" + doc.id : null;
    const flagEntry = desk && deskFlags.length ? { deskId: desk.id, deskLabel: deskLabel(desk, rosterName(team, desk.id)) || desk.id, deskName: deskLabel(desk, rosterName(team, desk.id)), team: from.from, flags: deskFlags } : null;
    if (onFlags.length) row.onFlags = { deskId: desk.id, deskLabel: deskLabel(desk, rosterName(team, desk.id)) || desk.id, deskName: deskLabel(desk, rosterName(team, desk.id)), team: from.from, flags: onFlags };
    proposals.push(row);
    identities.push(identity);
    flagEntries.push(flagEntry);
    if (key) kept.rows.set(at0, { key, row, identity, flagEntry }); else kept.rows.delete(at0);
  }
  /* A file gone from the inbox, or from a desk's folder, is forgotten with it. */
  const here = new Set(keys0), there = new Set(files);
  Array.from(kept.rows.keys()).forEach(n => { if (!here.has(n)) kept.rows.delete(n); });
  Array.from(kept.docs.keys()).forEach(f => { if (!there.has(f)) kept.docs.delete(f); });
  let out = proposals;
  out = collapseProposals(out, identities); /* plant:f3-one-proposal */
  const keptRows = new Set(out);
  const keptFlags = flagEntries.filter((e, i) => e && keptRows.has(proposals[i])).concat(look ? passedEntries(home, cardIds, settled) : []);
  /* Each reply whose flags are with the author, or answered by them, with how they stand: one row a reply and an answer. */
  const onBy = new Map();
  for (const p of out) if (p.onFlags) { for (const x of p.onFlags.flags) { const s = elsewhere.flag(flagDigest(x.r)), k = s && s.state; if (!s || s.old) continue; if (!onBy.has(k)) onBy.set(k, []); onBy.get(k).push(Object.assign({}, p.onFlags, { flags: [x], s })); } }
  const passedFlags = [...onBy].flatMap(([state, list]) => aggregateWaitingFlags(list, cardsById).map((g) => Object.assign(g, { state, ids: [...new Set(list.filter((e) => e.flags[0].card === g.card).map((e) => e.s.id))] })));
  const cameFlags = keptFlags.flatMap((e) => e.flags.map((x) => ({ card: x.card, how: elsewhere.cameFlag(flagDigest(x.r)) })).filter((x) => x.how).map((x) => (x.how === "late" ? { card: x.card, late: true } : x.card)));
  out = out.map((p) => { if (!p.onFlags) return p; const q = Object.assign({}, p); delete q.onFlags; return q; });
  return { inbox: at, proposals: out, flags: aggregateWaitingFlags(keptFlags, cardsById), flagsCounted: countFlags, flagsSent: flagsSentOf(home).concat(answersTold(home).flags), filesSent: answersTold(home).files, ...(passedFlags.length ? { passedFlags } : {}), ...(passedUnread(home).length ? { passedUnread: passedUnread(home) } : {}), ...(cameFlags.length ? { cameFlags } : {}) };
}

/* WHAT A ROW IS ABOUT, IN THE WORDS THE CATALOG ITSELF USES (539, the queue being frame E). A
   key is `card:c-refund-late:body.pl`, which is exactly right for reading out over a telephone
   and useless for deciding whether a body should change: the person deciding knows the card by
   its title. The title comes from the working copy where the card is already here and from the
   proposal where it is not, because a card being added has no title here yet. A tag is named by
   its label the same way, and a header row by nothing - it is the catalog itself. */
function rowTitle(head, proposal, c, lang) {
  const pick = (v) => {
    if (v == null) return null;
    if (typeof v === "string") return v;
    return v[lang] != null ? String(v[lang]) : (Object.values(v).find(x => x != null) || null);
  };
  const find = (doc, list, id) => ((doc && doc[list]) || []).find(x => x && String(x.id) === id);
  if (c.scope === "header") return null;
  const id = String(c.id);
  const list = c.scope === "card" ? "cards" : "tags";
  const x = find(head, list, id) || find(proposal, list, id);
  if (!x) return null;
  return c.scope === "card" ? pick(x.title) : pick(x.label) || pick(x.topic) || pick(x.clause);
}

/* WHAT THE FILE PROPOSES, AS FOUR COUNTS, which is the head pane's last column in the designer's
   frame and the sentence on the Accept all door. They count ROWS OF THIS QUEUE and nothing
   else, so the four of them add up to the number in the lede: a person who reads "9 new cards,
   7 changes, 3 intents, 4 categories" and then counts twenty-three rows has been told the
   truth twice. Removals and header rows are counted too, and are always zero for a file from
   another catalog - see proposalChanges - which is why they are not in the frame. */
function proposesOf(changes) {
  const n = (f) => changes.filter(f).length;
  return {
    cards: n(c => c.scope === "card" && c.op === "add"),
    changes: n(c => c.scope === "card" && (c.op === "change" || c.op === "move")),
    intents: n(c => c.scope === "tag" && c.op === "add" && c.kind === "request"),
    cats: n(c => c.scope === "tag" && c.op === "add" && c.kind === "shelf"),
    tagChanges: n(c => c.scope === "tag" && c.op === "change"),
    removed: n(c => c.op === "remove"),
    header: n(c => c.scope === "header"),
  };
}

/* WHAT IN A FILE STILL WAITS, in replies and not in rows, a reply changed in two places being one: for the words said when it comes. A reply
   brought back is no new one, so it stands under `other` with the categories, the scenarios and the catalog's own fields. `keys` names what
   waits, for what is told once, where the file is somebody's suggestion (`sent`); `mark` moves whenever any of it does. */
function waitsOf(pending, flags, sent) {
  const of = (f) => new Set(pending.filter(f).map((c) => c.scope + ":" + (c.id === null ? c.path : c.id))).size;
  const card = (c) => c.scope === "card", back = (c) => card(c) && c.op === "add" && c.why === "gone";
  const flagKeys = flags.map((x) => "flag:" + flagDigest(x.r));
  return {
    changed: of((c) => card(c) && (c.op === "change" || c.op === "move")),
    added: of((c) => card(c) && c.op === "add" && !back(c)),
    removed: of((c) => card(c) && c.op === "remove"),
    flagged: new Set(flags.map((x) => x.card)).size,
    other: of((c) => !card(c) || back(c)),
    ...(sent ? { keys: pending.map((c) => c.key).concat(flagKeys) } : {}),
    mark: crypto.createHash("sha256").update(JSON.stringify([pending.map((c) => [c.key, c.fingerprint, !!c.conflict]), flagKeys])).digest("hex").slice(0, 16),
  };
}

/* WHETHER THIS ROW'S BODY IS CUT AT ITS MARKS (604). Every body is shown whole (rowSides), so
 * the offsets land on the string the screen shows. A row with a `path` is never marked: a text
 * import writes a catalog with its own id, so every card it proposes is an ADD.
 */
function marksShown(c, lang, marks) {
  return !!(c.scope === "card" && c.op === "add" && c.path == null
            && marks && marks[lang] && marks[lang].length);
}

/* WHAT THE TWO SIDES OF A ROW SAY, WHOLE: a row is accepted whole, so nothing in it is cut.
 *
 * A ROW WITH NO PATH IS A WHOLE CARD OR A WHOLE TAG arriving or leaving, and the document it is
 * made of is not what a person decides about: a card coming in showed eighty characters of
 * `{"id":"...","shelf":"...","title":{"en":...` and a thirty-three row import was thirty-three
 * of those. Such a side says the thing the way the rest of the interface says it - a card is
 * its body in the reading language, as the cards table reads it; an intent is its clause and a
 * category its label, as the tags table does - and the title is not repeated here because the
 * row's own first column already carries it.
 *
 * A ROW WITH A PATH IS A FIELD AND ITS VALUE IN WORDS (fieldWords): never a list's brackets, a block's braces or an id.
 *
 * ABSENT AND EMPTY ARE TWO ANSWERS AND THE MODULE DISTINGUISHES THEM: null where the side is
 * not there at all, "" where it is there and has no text in this language. The screen has a
 * word for each, in both languages, where `excerpt`'s own "(absent)" is English and belongs to
 * the command line that prints it.
 */
function rowSides(c, lang, head, proposal) {
  const inLang = (v) => {
    if (v == null) return "";
    if (typeof v === "string") return v;
    return String(v[lang] != null ? v[lang] : "");
  };
  if (c.path == null) {
    const say = (v) => {
      if (v === undefined || v === null) return null;
      return inLang(c.scope === "card" ? v.body : (c.kind === "request" ? v.clause : v.label));
    };
    return [say(c.from), say(c.to)];
  }
  const side = (v) => fieldWords(c, v, lang, head, proposal);
  return [side(c.from), side(c.to)];
}

/* A FIELD'S VALUE AS A PERSON READS IT: an id is named by what it points to, a list by its names, a block by its words in the
   reading language. Null for a flag, a number and where a reply came from: the page, which has the words, says those. */
function fieldWords(c, v, lang, head, proposal) {
  const field = String(c.path).split(".")[0];
  const named = (scope, id) => rowTitle(head, proposal, { scope, id: String(id) }, lang);
  const list = (names) => names.filter(Boolean).join(", ");
  if (v === undefined || v === null || field === "from") return null;
  if (c.scope === "card" && field === "shelf") return named("tag", v) || "";
  if (c.scope === "card" && field === "requests") return list([].concat(v).map((id) => named("tag", id)));
  if (c.scope === "card" && field === "next") return list([].concat(v).map((e) => e && named("card", e.to)));
  if (c.scope === "header" && field === "variables") return list([].concat(v.list || []).map((d) => d && d.name));
  return wordsIn(v, lang);
}
function wordsIn(v, lang) {
  if (typeof v === "string") return v;
  if (!v || typeof v !== "object") return null;
  if (Array.isArray(v)) return v.map((x) => wordsIn(x, lang)).filter(Boolean).join(", ");
  if (typeof v.label === "string") return v.label; /* a language the catalog declares */
  if (v[lang] != null) return wordsIn(v[lang], lang);
  return Object.values(v).map((x) => wordsIn(x, lang)).filter(Boolean).join(" · ");
}

/* THE REST OF THE WORDS A WHOLE CARD OR TAG CARRIES, for a row with no path: the side shows the
 * body (or clause, or label) in the reading language and the first column its title, and an add
 * or a removal accepts every language of every field. Settings and references to ids are not
 * words and are left out; a card's category, scenarios and next replies are said by name. Each is {field, lang, text}.
 */
/* `src` is the converter's note of where a card came from, carried and never a word; `address` is a card's form
   of address, a setting the engine names; and any key on a card the pinned engine does not name is carried whole and
   is none either (`named`). */
const NOT_WORDS = ["id", "kind", "icon", "bodyShape", "lockLang", "src", "address", "from", "changedAt"];
function alsoOf(c, lang, head, proposal, named) {
  if (c.path != null || c.scope === "header") return null;
  const unnamed = (f) => c.scope === "card" && named && named.card.indexOf(f) < 0;
  const v = c.op === "remove" ? c.from : c.to;
  if (!v || typeof v !== "object") return null;
  const shown = c.scope === "card" ? ["title", "body"]
    : ["label", c.kind === "request" ? "clause" : "label"];
  const out = [];
  const first = shown.filter((f) => f in v);
  first.concat(Object.keys(v).filter((f) => first.indexOf(f) < 0)).forEach((f) => {
    const x = v[f];
    if (NOT_WORDS.indexOf(f) >= 0 || unnamed(f)) return;
    if (f === "shelf" && c.scope === "card") {
      const tag = rowTitle(head, proposal, { scope: "tag", id: x }, lang);
      if (tag) out.push({ field: f, lang: null, text: tag });
      return;
    }
    if (c.scope === "card" && (f === "requests" || f === "next")) {
      const words = fieldWords({ scope: c.scope, path: f }, x, lang, head, proposal);
      if (words) out.push({ field: f, lang: null, text: words });
      return;
    }
    if (typeof x === "string") { if (x.trim()) out.push({ field: f, lang: null, text: x }); return; }
    if (!x || typeof x !== "object" || Array.isArray(x)) return;
    Object.keys(x).forEach((l) => {
      if (typeof x[l] !== "string" || !x[l].trim()) return;
      if (l === lang && shown.indexOf(f) >= 0) return;
      out.push({ field: f, lang: l, text: x[l] });
    });
  });
  return out.length ? out : null;
}

/** One proposal as rows a person decides, each carrying the key the command line prints.
 *  `o.lang` is the screen's reading language, where it names one the catalog declares. */
/** A team file read from a mirror, where it is this Studio's own team: it verifies and names the lead key this Studio signs with
 *  (`o.key`, the signing key file). A file any other key signed, or none where no key is given, is no one's roster. */
function ownTeam(read, o) {
  try {
    const key = o && o.key ? readKeyFile(o.key) : null, t = read && read.valid ? read.team : null;
    return key && t && t.lead && t.lead.keyId === key.keyId && t.lead.public === key.public ? t : null;
  } catch { return null; }
}
/** The roster of the team file in the folder a project is published to, the one `file` is a desk's file of where it is given, where ownTeam
 *  takes it: what names a desk that names none itself. Null otherwise. */
async function rosterTeam(project, o, file) {
  try {
    const at = file ? placesOf(project, o).find((p) => p.folder && insideOf(p.folder, [path.resolve(file)])) : null;
    const folder = at ? at.folder : folderHere(project, o);
    return ownTeam(folder ? await readTeam(folder) : null, o);
  } catch { return null; }
}

async function openProposal(dir, file, o) {
  const home = path.resolve(dir);
  const at = path.resolve(file);
  const p = readProject(home);
  const r = await reviewProposal({ project: home, file: at, rules: [], write: false, teamKeys: (o && o.teamKeys) || null,
    inbox: path.join(home, INBOX) });
  const name = path.basename(at);
  const team = r.ok && r.desk ? await rosterTeam(p.project, o, at) : null;
  if (!r.ok) return { ok: false, refusal: r.refusal, said: r.said || null, file: at, name };
  const known = new Set(r.known.map(k => k.c.key));
  const head = p.draft;
  const named = Engine.namedFields();
  /* THE READING LANGUAGE IS A CODE, and `langs` is a list of {code, label}: this line handed
     rowTitle the whole entry, which is not a key of any title, and its pick() fell back to
     whichever language came first in the card. That was English by accident on every catalog
     the importer writes. primaryOf is the answer the rest of this module already uses. */
  const want = o && o.lang ? String(o.lang) : "";
  const lang = want && (head.langs || []).some(l => l && l.code === want) ? want : primaryOf(head);
  return {
    ok: true, file: at, name, notes: r.notes,
    draftAt: r.draftAt,
    model: (r && r.ok && r.model) || null,
    /* THE FILE THE PERSON IMPORTED, where Studio's importer wrote this one (items 18 and 42):
       the head pane says it and the attribution field starts from it. */
    importedFrom: r.importedFrom || null,
    /* A paste, so the queue can say so beside the file's own name. Absent is not a paste. */
    paste: !!r.paste,
    /* A DESK'S OWN FILE: the name it goes by, which the attribution field starts from. */
    desk: r.desk ? { id: r.desk.id, name: deskLabel(r.desk, rosterName(team, r.desk.id)) } : null,
    deskName: r.desk ? deskLabel(r.desk, rosterName(team, r.desk.id)) : null,
    /* The team it came from, {id, name}, where it is a desk's. */
    team: team ? { id: team.id, name: teamNameOf(team) } : r.passedIn ? { id: r.passedIn.team, name: r.passedIn.label } : null,
    ...(r.passedIn ? { passedIn: { leader: r.passedIn.leader } } : {}),
    /* Whether the revision a desk's file was made from is on this computer: without it nothing of it is passed on. */
    based: !!r.desk && !r.unshown && !!revisionHeld(home, r.desk.grew && r.desk.grew.sha),
    /* The head pane's four facts. `fromCatalog` is null where the file is this project's own
       catalog come back from a desk, and the pane says so in its own words rather than showing
       an empty cell. */
    foreign: !!r.foreign, fromCatalog: r.foreignId || null,
    edition: r.proposal.date || null,
    rev: r.proposal.rev == null ? null : r.proposal.rev,
    proposes: proposesOf(r.changes),
    /* WHAT THE ACCEPT ALL DOOR TICKS: every row not decided in an earlier review and not held
       back by src/review.mjs's classify. */
    waiting: proposesOf(r.changes.filter(c => !known.has(c.key) && !c.conflict)),
    /* HOW MANY REWORDED PASSAGES THE WHOLE FILE CARRIES, which is the list's own column and is
       counted in src/review.mjs over the rows of this queue. */
    reworded: r.reworded || 0,
    changes: r.changes.map(c => {
      /* An order is read by the names of what it orders. */
      const names = (ids) => ids.map(id => rowTitle(head, r.proposal, { scope: "tag", id }, lang) || id).join(", ");
      const [was, becomes] = c.scope === "header" && c.op === "move" ? [names(c.from), names(c.to)] : rowSides(c, lang, head, r.proposal);
      const mine = marksShown(c, lang, c.marks) ? c.marks[lang] : null;
      const cardLang = (c.to && c.to.body && Object.keys(c.to.body)[0]) || (c.to && c.to.title && Object.keys(c.to.title)[0]) || lang || "en";
      return { key: c.key, op: c.op, scope: c.scope, kind: c.kind || null, id: c.id,
               path: c.path, title: rowTitle(head, r.proposal, c, lang),
               was, becomes, decided: known.has(c.key), ...(c.passed ? { passed: c.passed } : {}), ...(c.came ? { came: c.came } : {}), ...(Pass.mayGo(c) ? { goes: true } : {}), conflict: !!c.conflict, ...(c.conflict ? { why: c.why } : {}), fingerprint: c.fingerprint,
               also: alsoOf(c, lang, head, r.proposal, named),
               cardLang, origLang: cardLang, from: copyOf(c.from), to: copyOf(c.to),
               /* THE LANGUAGE THE SIDE IS IN, so the press that puts a passage back can name
                  the body it belongs to without the page guessing which one it read. */
               lang: mine ? lang : null,
               /* THE BODY ALREADY CUT AT THE MARKS. The page cannot import this module and
                  Studio's CSP gives it no way to fetch one, so the cutting happens here; and
                  because a segment carries the words it replaced, a press that puts one back is
                  a swap in the page rather than a second implementation of revertMark in it.
                  `i` is the mark's place in the row's own list, which is what the writing verb
                  below takes. */
               segs: mine ? segsOf(becomes, mine) : null,
               marks: mine ? mine.map(m => ({ at: m.at, len: m.len, kind: m.kind })) : null,
               spliced: c.spliced || null, unread: c.unread || null, checks: c.checks || null };
    }),
    pending: r.pending.length, decidedBefore: r.known.length, ...(r.unshown ? { unshown: true } : {}),
    /* A NEWER DESK'S minEngine, AND A FIELD THIS STUDIO DOES NOT KNOW, SAID ONCE BEFORE THE
       FILE IS ARCHIVED. engine is the pin's own version. aboveEngine is that version below the
       proposal's minEngine, by major, minor and patch. unknownHead is a top-level field outside
       the known header. It is not copied onto the draft. Where both apply, the screen says so
       once. */
    minEngine: r.proposal.minEngine == null ? null : r.proposal.minEngine,
    engine: Engine.engineVersion(),
    aboveEngine: versionBelow(Engine.engineVersion(), r.proposal.minEngine) === true, /* plant:u7-above */
    unknownHead: unknownHeadKeys(r.proposal, named.head).length > 0, /* plant:u7-head */
  };
}

/** One body cut into the runs a highlighter paints, each marked run carrying the words it
 *  replaced and its place in the row's list of marks. */
function segsOf(text, list) {
  let i = -1;
  return markSegments(text, list).map(s => s.mark
    ? { text: s.text, was: String(s.mark.was == null ? "" : s.mark.was),
        kind: String(s.mark.kind || "reword"), i: ++i }
    : { text: s.text, i: null });
}

/** The refusal of a press made in a view the file has moved on from; ui/app.js knows it by this frame and reads the file again. */
const PRESS_MOVED_ON = "Nothing was put back: this passage changed in another window after it was shown here. It now shows as it stands, and pressing it again puts that back.";

/**
 * ONE PRESS, WRITTEN: the named marks put back and the proposal rewritten with the file's own
 * words in their place. The sibling of decideProposal, and it runs BEFORE it.
 *
 * WHY IT WRITES THE PROPOSAL AND NOT THE WORKING COPY. Nothing is written into the catalog
 * until the rows are landed, which is what the screen promises in those words, and a revert is
 * not a decision: it changes what the proposal proposes. So the file in the inbox is rewritten
 * and the queue then offers exactly what a person chose to accept. The page holds the presses
 * in session state and calls this once, at Land, the way it holds the ticks (the designer,
 * 2026-09-21).
 *
 * @param reverts  [{card, lang, marks: [i]}], `i` being the mark's place in the sorted list the
 *                 report holds for that body - the same `i` openProposal put on the segment.
 *
 * HIGHEST INDEX FIRST, which is revertBody's own order and the reason it is right: a mark put
 * back moves every mark AFTER it and leaves every mark before it where it was, so taking them
 * from the end makes a set of presses a set rather than a sequence.
 *
 * THE REFUSALS HERE ARE PLAIN ERRORS ON PURPOSE, EXCEPT ONE. Every plain one says the program asked for
 * something the file it was handed a moment ago does not have - a card, a language or a mark
 * that is not in it - and the page builds this call only out of rows this module gave it. There
 * is no sentence a person could act on, which is the test src/refusal.mjs sets. The exception is
 * PRESS_MOVED_ON: a person pressed a passage in a view that another window or program has since
 * moved on from, and there is a sentence they can act on (the view reads the file again; press again).
 */
async function revertProposalMarks(dir, file, reverts) {
  const home = path.resolve(dir);
  const at = path.resolve(String(file || ""));
  const want = (Array.isArray(reverts) ? reverts : [])
    .filter(w => w && ((Array.isArray(w.marks) && w.marks.length) || (w.toLang && w.toLang !== w.lang)));
  if (!want.length) return { ok: true, reverted: 0, wrote: [] };
  if (path.dirname(at) !== path.join(home, INBOX))
    throw new Error("a proposal is reverted where it waits, in " + path.join(home, INBOX)
      + ", and this file is at " + at);
  const lintAt = at.replace(/\.(ec|json)$/i, "") + ".lint.json";
  if (!fs.existsSync(at) || !fs.existsSync(lintAt))
    throw new Error("a mark is put back out of the report the text importer wrote beside the"
      + " proposal, and one of the two is missing: " + at + ", " + lintAt);
  const catalog = JSON.parse(fs.readFileSync(at, "utf8"));
  const report = JSON.parse(fs.readFileSync(lintAt, "utf8"));
  let reverted = 0;
  want.forEach(w => {
    const id = String(w.card), lang = String(w.lang);
    const card = (catalog.cards || []).find(c => c && String(c.id) === id);
    if (!card || !card.body) throw refuse("no reply {ID} in {FILE}", { ID: id, FILE: path.basename(at) });
    const entry = (report.marks || []).find(m => m && String(m.card) === id
                                                && String(m.lang) === lang);
    /* A PASSAGE NAMED BY ITS WORDS, AND THE BODY IT WAS READ IN (board 1016 item 7, the test architect's N1): the page sends
       each mark as {text, was, n}, the n-th marked run of the body reading `text` where the file had `was`, with `seen`, the
       body those runs were read in. A call whose body has moved on since (`seen` no longer the body) was written already
       and changes nothing; a run no longer marked is not looked for under another's index. So the same call made twice, by
       any route, leaves the body as one call does. A bare index is the command line's older form and is taken as it was. */
    const named = (w.marks || []).filter(m => m && typeof m === "object");
    const body0 = String(card.body[lang] == null ? "" : card.body[lang]);
    const stale = named.length > 0 && w.seen != null && String(w.seen) !== body0; /* plant:rv-seen */
    /* A PRESS THE FILE HAS MOVED ON FROM IS SKIPPED, AND SAID WHEN THE PASSAGE IS STILL THERE (the test architect's R2): a view read
       before another window wrote presses a passage the file still marks, and answering ok with nothing put back lost the
       press without a word. Refused before anything is written, so the view reads the file again and the person presses again.
       A passage already put back, by the other window or by the half of a write that landed, is not marked any more and
       stays answered as it was. */
    const marked = (m) => entry.marks.some(x => body0.slice(x.at, x.at + x.len) === String(m.text)
      && String(x.was == null ? "" : x.was) === String(m.was == null ? "" : m.was));
    const stillMarked = stale && !!entry && Array.isArray(entry.marks) && named.some(marked); /* plant:rv-said */
    if (stillMarked)
      throw refuse(PRESS_MOVED_ON); /* Words: placeholder. */
    if (w.marks && w.marks.length && !stale && !(named.length === w.marks.length && (!entry || !Array.isArray(entry.marks)))) {
      if (!entry || !Array.isArray(entry.marks))
        throw new Error("no marks on " + id + " in " + lang + " in " + path.basename(lintAt));
      let text = body0;
      let list = entry.marks.slice().sort((a, b) => a.at - b.at);
      const targets = [];
      named.forEach(m => {
        const same = list.filter(x => text.slice(x.at, x.at + x.len) === String(m.text)
          && String(x.was == null ? "" : x.was) === String(m.was == null ? "" : m.was));
        const t = same[Math.max(0, m.n | 0)];
        if (t && targets.indexOf(t) < 0) targets.push(t);
      });
      Array.from(new Set(w.marks.filter(m => typeof m !== "object").map(Number)))
        .filter(i => Number.isInteger(i) && i >= 0).forEach(i => {
          if (i >= list.length)
            throw new Error("mark " + i + " of " + id + " in " + lang + ": the body has "
              + list.length);
          if (targets.indexOf(list[i]) < 0) targets.push(list[i]);
        });
      /* LAST FIRST, which is revertMark's own order: a run put back moves every run after it, and none before. */
      targets.sort((a, b) => b.at - a.at).forEach(t => {
        const r = revertMark(text, list, list.indexOf(t));
        text = r.text; list = r.marks; reverted++;
      });
      card.body[lang] = text;
      entry.marks = list;
    }
    if (w.toLang && w.toLang !== lang) {
      const toL = String(w.toLang);
      /* A language moves only on a card in one language and only to a language code the card does not hold: on a card the
         model gave in two languages, moving one over the other would lose a reply without a sign. */
      if (!LANG_CODE.test(toL)) throw new Error("no language code for " + id + ": " + JSON.stringify(toL));
      const held = Object.keys(card.body).filter(l => card.body[l] != null);
      if (held.length > 1)
        throw new Error(id + " is in " + held.join(" and ") + ", so its language is not moved to " + toL);
      if (card.body[toL] != null) throw new Error(id + " already has " + toL + ", so " + lang + " is not moved over it");
      if (card.body && card.body[lang] != null) {
        card.body[toL] = card.body[lang];
        delete card.body[lang];
      }
      if (card.title && card.title[lang] != null) {
        card.title[toL] = card.title[lang];
        delete card.title[lang];
      }
      if (entry) entry.lang = toL;
      (report.splices || []).forEach(s => {
        if (s && String(s.card) === id && String(s.lang) === lang) s.lang = toL;
      });
    }
  });
  /* A REVERTED SPAN IS NOT A CHANGE ANY MORE, so its mark goes; `counts` is the import's own
     record of what it proposed on the day and does not move, which is why the two can differ
     and why the report says so itself. */
  report.marks = (report.marks || []).filter(m => m && m.marks && m.marks.length);
  report.reverted = (+report.reverted || 0) + reverted;
  report.revertRule = "marks put back from the review queue since the import ran. `counts` is"
    + " the import's record of what it proposed and does not move; `marks` is what is still a"
    + " change and does.";
  /* THE HASH OF WHAT IT NOW HOLDS, exactly as reviewProposal recomputes the draft's: a catalog
     carrying the hash of what it used to be is a file the engine's reader calls broken. A
     signature over the old bytes goes with it. */
  const F = await Engine.format();
  delete catalog.hash; delete catalog.sig;
  catalog.hash = F.contentHash(catalog);
  /* EACH FILE IS REPLACED WHOLE, the proposal first and its report after (the test architect's P2): a write cut off leaves either file as it was, never truncated. Where the second fails after the first
     landed, a call sent again finds the body moved on from what it read (`seen`, above) and changes nothing, and a press
     named by its words is never looked for at another passage's place, so a half-landed pair is never put back twice. */
  writeWhole(at, json(catalog));
  writeWhole(lintAt, json(report));
  return { ok: true, reverted, wrote: [at, lintAt], hash: catalog.hash };
}

/** The ticks, as the rules `node tools/review.mjs` would have been given. `o.teamKeys` opens a desk's sealed file; `o.seen`, each
 *  ticked row's fingerprint as the screen showed it, leaves waiting a row that has moved since. */
async function decideProposal(dir, file, decisions, from, note, o) {
  /* ONE READ AND ONE WRITE HOWEVER MANY ROWS, and an answer record for each row (answersEach), so each keeps its own Undo. */
  const teamKeys = (o && o.teamKeys) || null;
  /* `o.seen`, the rows' fingerprints as shown: none sent decides as before; anything but a plain object is refused, never read as none. */
  const sent = o ? o.seen : undefined;
  if (sent != null && (typeof sent !== "object" || Array.isArray(sent))) throw new TypeError("decideProposal wants the rows' fingerprints as a plain object"); /* plant:decide-seen-shape */
  const seen = sent != null ? sent : null;
  const home = path.resolve(dir);
  const d = decisions || {};
  /* A CATALOG SOMEBODY ELSE WRITES takes no change here: the text is its author's, and this copy is never sent. */
  if (Object.values(d).includes("accept") && ((projectAt(home) || {}).project || {}).author)
    throw refuse("This catalog is written by somebody else, so a change to it cannot be accepted here."); /* plant:ah-no-accept */
  /* Sorted by key, which changes no outcome - the patterns are exact and share no key, so the
     last-match rule never fires - and makes the call the screen builds reproducible. */
  const rules = Object.keys(d).sort()
    .filter(k => d[k] === "accept" || d[k] === "reject")
    .map(k => ({ verb: d[k], pattern: k }));
  const deskName = await (async () => {
    try { let doc = readCatalogDocument(path.resolve(file));
          if (teamKeys) doc = openedDeskFile(doc, file, teamKeys, Engine.sealRules(), path.join(home, INBOX));
          const dk = deskOf(doc, file, Engine.deskRules());
          return dk ? deskLabel(dk, rosterName(await rosterTeam(readProject(home).project, o), dk.id)) : null; } catch { return null; }
  })();
  /* Read, decided and written again from the draft as it is where another writer saved between (src/stale-redo.cjs redoOnStale);
     `head` is the read of the attempt that wrote, the draft the accepted change is journalled over. */
  let head = null, rows = null;
  const F = await Engine.format();
  let logWas = null;
  try { logWas = readLog(home); } catch { /* the review says what is wrong with it */ }
  const r = await redoOnStale(() => reviewProposal({ project: home, file: path.resolve(file), rules, head: (head = readProject(home)),
    from: typeof from === "string" ? from : null, deskName, by: o && o.by, teamKeys, inbox: path.join(home, INBOX),
    note: typeof note === "string" ? note : null, seen, write: true, around: (rows = rowSteps(sameOf(F))).around }));
  if (!r.ok) return { ok: false, refusal: r.refusal, said: r.said || null };
  /* What was accepted into the draft is a change on the Changes list like any edit, so a rollback's Undo counts it and asks
     before dropping it. The draft before is the one the review read and applied over. */
  const did = { kind: "accept" }, when = r.entry && r.entry.at;
  const units = r.entry ? pressRows(r, d, rows.steps) : [];
  let listed = true;
  /* The accept is in the draft and the log by now: a record that will not take its date is no failure of it, and it is listed all the same. */
  const dated = () => stampProject(home, projectAt(home).project, (cur) => cur, { changed: true }); /* plant:tc-accept-dated */
  if (r.catalog) try { dated(); } catch (e) { process.stderr.write("studio  an accept is in the draft, but the catalog's record could not be dated: " + String(e && e.message || e) + "\n"); } /* plant:tc-accept-undated */
  if (r.catalog) listed = journalSteps(home, did, head.draft.hash ? Object.assign({}, head.draft, { hash: hashNow(head.draft, F) }) : head.draft, r.catalog, units, when); /* plant:cl-accept-journal */
  /* A FILE WITH NOTHING LEFT WAITING LEAVES THE INBOX (item 19), and only a file in this
     project's inbox: a review of a file somewhere else moves nothing that is not the project's. */
  const at = path.resolve(file);
  /* The proposal file is archived by rename, so its bytes stay its own. An unknown field is
     not copied onto the draft on the way. */
  let decidedTo = null;
  if (!r.pending.length && path.dirname(at) === path.join(home, INBOX) && fs.existsSync(at)) {
    /* The decision is written by now: a file that will not move is put away at the next look, not answered as refused. */
    try { decidedTo = putAway(home, at); } catch { UNPUT.set(at, sha256(at)); }
  }
  const out = { ok: true, applied: r.applied, skipped: r.skipped,
           accepted: r.accepted.map(c => c.key), rejected: r.rejected.map(c => c.key),
           pending: r.pending.map(c => c.key), wrote: r.wrote, decidedTo, unlisted: !listed, brought: r.brought, ...(r.held ? { held: r.held } : {}) };
  if (units.length) {
    out.answers = answersEach(home, head, r, units, logWas, out, at);
    const ids = Object.values(out.answers);
    if (ids.length === 1) out.answer = ids[0];
  }
  return out;
}

/* ---- an answer in Review, written at once and taken back on its own ---------------------------------------------------------
 * Every verb an answer is written by notes what it changed: the draft, the changes list, the review log, the project's memory of
 * findings, the settled flags, a model's draft and the proposal's file. Held here for the run; `undoAnswer` puts back what one
 * answer changed and nothing else, so what was done to the same reply since is never lost. */
const ANSWERS = new Map();
let answersMade = 0;
/* The categories and scenarios a reply brought in during this run, by catalog: an Undo takes one back once nothing uses it. */
const BROUGHT = new Map();
const broughtBy = (project) => BROUGHT.get(project) || new Set();

function answerSnap(home) {
  const read = (f, none) => { try { return f(); } catch { return none; } };
  const found = read(() => projectAt(home), null);
  const draft = found && read(() => readOrRefuse(path.join(home, found.draftName)), null);
  if (!draft) return null;
  const flags = read(() => readFlagStore(home), null);
  return { draft, project: found.project, journal: changesOf(home), log: read(() => readLog(home), null),
    kept: flags ? flags.answered.filter((e) => e.o === "kept").map((e) => e.f) : null, drafts: read(() => Drafts.draftsRead(home), []) };
}
/* The items of two keyed lists that differ, each as it was and as it became (undefined where a side lacks it). */
function movedByKey(was, now) {
  const out = [];
  new Set([...was.keys(), ...now.keys()]).forEach((key) => {
    if (JSON.stringify(was.get(key)) !== JSON.stringify(now.get(key))) out.push({ key, was: was.get(key), now: now.get(key) });
  });
  return out;
}
const decidedMap = (log) => new Map((log.decided || []).map((d) => [(d.desk || "") + " " + d.key, d]));
const objectMap = (o) => new Map(Object.entries(o || {}));
const watchMap = (list) => new Map((Array.isArray(list) ? list : []).map((w) => [JSON.stringify([w && w.key, w && w.from]), w]));

/* The categories and scenarios an answer brought, for a later Undo. One accepted on its own row is the lead's own: no later reply's
   Undo takes it. */
function noteBrought(project, out) {
  const brought = (out && out.brought) || [];
  const alone = (out && Array.isArray(out.accepted) ? out.accepted : []).map(String)
    .filter((k) => k.indexOf("tag+:") === 0).map((k) => k.slice(5)).filter((t) => brought.indexOf(t) < 0);
  if (brought.length || alone.length)
    BROUGHT.set(project, new Set([...broughtBy(project), ...brought].filter((t) => alone.indexOf(t) < 0)));
}

/* What each change of one review alone did to the draft, by row key, in the order applied (applyChanges's `around`). */
function rowSteps(same) {
  const steps = new Map();
  const around = (c, out, run, owes) => {
    const id = String(c.id), ids = new Set(owes), keys = new Set();
    if (c.scope === "card") {
      ids.add(id);
      if (c.op === "remove") (out.cards || []).forEach((x) => { if (x && Array.isArray(x.next) && x.next.some((n) => n && n.to === c.id)) ids.add(String(x.id)); });
      else keys.add("tags").add("langs");
    } else if (c.scope === "tag") {
      keys.add("tags");
      if (c.op === "remove") (out.cards || []).forEach((x) => { if (x && (x.requests || []).includes(c.id)) ids.add(String(x.id)); });
    } else keys.add(c.op === "move" ? "tags" : String(c.path).split(".")[0]);
    const read = () => {
      const doc = { cards: [] }, at = new Map();
      (out.cards || []).forEach((x, i) => { if (x && ids.has(String(x.id))) { doc.cards.push(copyOf(x)); at.set(x.id, i); } });
      keys.forEach((k) => { if (out[k] !== undefined) doc[k] = copyOf(out[k]); });
      return { doc, at };
    };
    const was = read();
    run();
    const now = read();
    const change = changeOf(was.doc, now.doc, same);
    if (!change) return;
    change.cards.forEach((x) => { x.at = (x.now === null ? was.at : now.at).get(x.id); });
    steps.set(c.key, change);
  };
  return { steps, around };
}
/* Two changes of one row as one, `a` applied before `b`, either of which only adds to the categories and scenarios. */
function joinChanges(a, b) {
  if (!a || !b) return a || b;
  let other = a.other || b.other;
  if (a.other && b.other) {
    const was = Object.assign({}, b.other.was, a.other.was), now = Object.assign({}, a.other.now, b.other.now);
    if (a.other.now.tags && b.other.now.tags) {
      const had = new Set((b.other.was.tags || []).map((t) => t.id));
      now.tags = a.other.now.tags.concat(b.other.now.tags.filter((t) => !had.has(t.id)));
    }
    other = { keys: Array.from(new Set(a.other.keys.concat(b.other.keys))).sort(), was, now };
  }
  return { cards: a.cards.concat(b.cards), facts: a.facts || b.facts, other, order: a.order || b.order };
}
/* One unit for each row asked and decided, in the order applied: its keys, with what it brought, and what it changed. */
function pressRows(r, asked, steps) {
  const decided = new Set(r.accepted.concat(r.rejected).map((c) => c.key));
  const own = (k) => (asked[k] === "accept" || asked[k] === "reject") && decided.has(k);
  const order = Array.from(steps.keys()).filter(own);
  decided.forEach((k) => { if (own(k) && !steps.has(k)) order.push(k); });
  const byKey = new Map(r.changes.map((c) => [c.key, c]));
  const units = order.map((key) => ({ key, keys: [key], change: null }));
  Array.from(steps.keys()).concat(Array.from(decided)).filter((k, i, a) => !own(k) && decided.has(k) && a.indexOf(k) === i).forEach((key) => {
    const c = byKey.get(key), u = units.find((x) => { const y = byKey.get(x.key); return y && c && namedBy(y).includes(String(c.id)); }) || units[0];
    if (u) u.keys.push(key);
  });
  /* Joined in the order applied, so the list of categories grows as it did. */
  const owner = new Map();
  units.forEach((u) => u.keys.forEach((k) => owner.set(k, u)));
  steps.forEach((step, key) => { const u = owner.get(key); if (u) u.change = joinChanges(u.change, step); });
  return units;
}
/* Each unit's line on the changes list, written at once; each unit is told its line's number. False where the list could not be written. */
function journalSteps(home, did, before, after, units, when) {
  const listed = units.filter((u) => u.change);
  if (!listed.length) return true;
  return changesEdit(home, (j) => {
    let gap = !!(j.draft && before.hash && j.draft !== before.hash);
    listed.forEach((u) => {
      j.n = (j.n | 0) + 1;
      u.n = j.n;
      j.list.push(lineOf(j.n, when || new Date().toISOString(), u.change, after.hash, did, gap));
      gap = false;
    });
    j.draft = after.hash;
  });
}
/* A record for each unit, kept as answerKeep keeps one, from what that unit alone changed; answered by row key. */
function answersEach(home, head, r, units, logWas, out, file) {
  const within = (f) => path.relative(home, path.resolve(f));
  let logNow = null;
  try { logNow = readLog(home); } catch { /* unread: the records carry no decisions */ }
  const owner = new Map();
  units.forEach((u) => u.keys.forEach((k) => owner.set(k, u)));
  const byId = (x) => { const k = parseKey(x.key); return k.scope + " " + k.id; };
  const ofId = new Map(units.map((u) => [byId(u), u]));
  const moved = new Map();
  (logWas && logNow ? movedByKey(decidedMap(logWas), decidedMap(logNow)) : []).forEach((m) => {
    const d = m.now || m.was;
    /* A reply that paid what another reply's list lacked (review.mjs payNext) keeps that change with it. */
    const paid = m.was && m.was.lacks ? m.was.lacks.filter((x) => !((m.now || {}).lacks || []).includes(x)) : [];
    const u = owner.get(d.key) || paid.map((x) => ofId.get("card " + x)).find(Boolean) || ofId.get(byId(d)) || units[0];
    moved.set(u, (moved.get(u) || []).concat([m]));
  });
  noteBrought(head.project.id, out);
  const sha = r.entry.sourceSha256 || "", answers = {};
  units.forEach((u, i) => {
    const rec = { project: head.project.id, change: u.change, added: u.n == null ? [] : [u.n], joined: [], reviews: [r.entry], takes: u.keys,
      decided: moved.get(u) || [], promises: [], left: [], watches: [], kept: [], drafts: [],
      /* The last answered archived the file; one taken back before it finds it in decided/ by its bytes. */
      move: i === units.length - 1 && out.decidedTo ? { from: within(file), to: within(out.decidedTo) } : null,
      sha, source: sha ? within(file) : "" };
    const id = "a" + (++answersMade);
    ANSWERS.set(id, rec);
    answers[u.key] = id;
  });
  return answers;
}
/* Notes what one answer changed and names it; null where it changed nothing. */
function answerKeep(home, was, out, file) {
  const now = was && answerSnap(home);
  if (!now) return null;
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const wasN = was.journal.n | 0;
  const byN = new Map(was.journal.list.map((e) => [e.n, e]));
  /* Named by the catalog's id and paths inside its folder, so a renamed catalog is still the one. */
  const within = (f) => path.relative(home, path.resolve(f));
  const rec = { project: was.project.id,
    change: changeOf(was.draft, now.draft, same),
    added: now.journal.list.filter((e) => e.n > wasN).map((e) => e.n),
    joined: now.journal.list.filter((e) => byN.has(e.n) && !same(byN.get(e.n), e)).map((e) => ({ n: e.n, was: byN.get(e.n), now: e })),
    reviews: was.log && now.log ? now.log.reviews.slice(was.log.reviews.length) : [],
    decided: was.log && now.log ? movedByKey(decidedMap(was.log), decidedMap(now.log)) : [],
    promises: movedByKey(objectMap(was.project.notPromises), objectMap(now.project.notPromises)),
    left: movedByKey(objectMap(was.project.findingsLeft), objectMap(now.project.findingsLeft)),
    watches: movedByKey(watchMap(was.project.changedNumbers), watchMap(now.project.changedNumbers)),
    kept: was.kept && now.kept ? now.kept.filter((f) => was.kept.indexOf(f) < 0) : [],
    drafts: was.drafts.filter((d) => !now.drafts.some((x) => x.id === d.id)),
    move: out && out.decidedTo && file ? { from: within(file), to: within(out.decidedTo) } : null };
  /* The proposal the answer was given to, known by its bytes: a later answer may archive it. */
  const last = rec.reviews[rec.reviews.length - 1];
  rec.sha = last && last.sourceSha256 && typeof file === "string" ? last.sourceSha256 : "";
  rec.source = rec.sha ? within(file) : "";
  if (!rec.change && !rec.reviews.length && !rec.decided.length && !rec.promises.length && !rec.left.length && !rec.watches.length
    && !rec.kept.length && !rec.drafts.length && !rec.move) return null;
  noteBrought(rec.project, out);
  const id = "a" + (++answersMade);
  ANSWERS.set(id, rec);
  return id;
}
/* `act` as it was, its answer carrying the name of what it wrote (`answer`) where it wrote anything. */
function answering(act) {
  return (dir, ...args) => {
    const home = path.resolve(String(dir || ""));
    const was = answerSnap(home);
    const done = (out) => { const id = answerKeep(home, was, out, args[0]); return id ? Object.assign(out, { answer: id }) : out; };
    const out = act(dir, ...args);
    return out && typeof out.then === "function" ? out.then(done) : done(out);
  };
}

/* The tags a change only added, or none where it did anything else to the list. */
function tagsAdded(change, same) {
  const other = change.other;
  if (!other || other.keys.indexOf("tags") < 0) return [];
  const was = other.was.tags || [], now = other.now.tags || [], had = new Set(was.map((t) => t.id));
  return same(now.filter((t) => had.has(t.id)), was) ? now.filter((t) => !had.has(t.id)) : [];
}

/* The categories and scenarios with a change of them taken out, each told by its id, so one added or taken away since is no change
   to it; null where one it changed has moved since. An order it changed is put back among those still there. */
function tagsBack(held, was, now, same) {
  const byId = (list) => new Map((list || []).map((t) => [t.id, t]));
  const h = byId(held), w = byId(was), n = byId(now);
  const mine = new Set(Array.from(new Set([...w.keys(), ...n.keys()])).filter((id) => !same(w.get(id), n.get(id))));
  if (Array.from(mine).some((id) => !same(h.get(id), n.get(id)) && !same(h.get(id), w.get(id)))) return null;
  const run = (list, among) => (list || []).map((t) => t.id).filter((id) => among.has(id));
  const reordered = !same(run(was, n), run(now, w));
  if (reordered) {
    const both = new Set(Array.from(w.keys()).filter((id) => n.has(id) && h.has(id)));
    if (!same(run(held, both), run(now, both)) && !same(run(held, both), run(was, both))) return null;
  }
  const out = (held || []).filter((t) => !(mine.has(t.id) && !w.has(t.id))).map((t) => (mine.has(t.id) ? copyOf(w.get(t.id)) : t));
  (was || []).forEach((t, i) => {
    if (!mine.has(t.id) || out.some((x) => x.id === t.id)) return;
    const before = (was || []).slice(0, i).reverse().find((x) => out.some((y) => y.id === x.id));
    out.splice(before ? out.findIndex((y) => y.id === before.id) + 1 : 0, 0, copyOf(t));
  });
  if (reordered) {
    const order = run(was, byId(out)), slots = out.map((t, i) => (order.includes(t.id) ? i : -1)).filter((i) => i >= 0), held2 = byId(out);
    slots.forEach((i, k) => { out[i] = held2.get(order[k]); });
  }
  return out;
}

/* The draft with `change` taken out again, refused where what it changed has changed since; a part already back as it was is left.
   A category or scenario it added, or `brought` names among its replies, goes only where nothing else uses it. */
function revertAnswer(draft, change, same, brought, taken) {
  const SINCE = "the reply has changed since, so this change can no longer be undone on its own";
  const ELSEWHERE = "the catalog has changed there since, so this change can no longer be undone on its own";
  const cards = draft.cards || (draft.cards = []);
  const place = (id) => cards.findIndex((x) => x.id === id);
  /* A link to a reply that is not there, dropped or left by the Undo of another row of the same press, is no change to this one. */
  const here = new Set(cards.map((x) => x.id));
  const bare = (card) => {
    const next = Array.isArray(card.next) ? card.next.filter((n) => n && here.has(n.to)) : [];
    const out = Object.assign({}, card, { next });
    if (!next.length) delete out.next;
    return out;
  };
  const back = change.cards.filter((c) => {
    const i = place(c.id);
    if (c.now === null) { if (i < 0) return true; if (same(cards[i], c.was)) return false; throw refuse(SINCE); }
    if (c.was === null) { if (i < 0) return false; if (same(bare(cards[i]), bare(c.now))) return true; throw refuse(SINCE); }
    if (i < 0) throw refuse(SINCE);
    const moved = fieldsMoved(c.was, c.now, same);
    if (moved.every((k) => same(cards[i][k], c.was[k]))) return false;
    if (moved.some((k) => !same(cards[i][k], c.now[k]))) throw refuse(SINCE); /* plant:answer-since */
    return true;
  });
  const is = (held, side) => Object.keys(held).every((k) => same(draft[k], side[k]));
  const facts = change.facts && !same(draft.facts, change.facts.was) ? change.facts : null;
  if (facts && !same(draft.facts, facts.now)) throw refuse("the quick facts have changed since, so this change can no longer be undone on its own");
  const keyed = (keys) => keys.reduce((m, k) => { m[k] = 1; return m; }, {});
  const added = tagsAdded(change, same);
  const rest = change.other && added.length ? Object.assign({}, change.other, { keys: change.other.keys.filter((k) => k !== "tags") }) : change.other;
  const other = rest && !is(keyed(rest.keys), rest.was) ? rest : null;
  const tags = other && other.keys.includes("tags") ? tagsBack(draft.tags, other.was.tags, other.now.tags, same) : null; /* plant:rv-undo-by-id */
  if (other && (!is(keyed(other.keys.filter((k) => k !== "tags")), other.now) || (other.keys.includes("tags") && !tags))) throw refuse(ELSEWHERE);
  const made = new Set();
  back.slice().sort((a, b) => a.at - b.at).forEach((c) => {
    const i = place(c.id);
    if (c.now === null) cards.splice(Math.min(c.at, cards.length), 0, copyOf(c.was));
    else if (c.was === null) { cards.splice(i, 1); made.add(c.id); }
    else fieldsMoved(c.was, c.now, same).forEach((k) => { if (c.was[k] === undefined) delete cards[i][k]; else cards[i][k] = copyOf(c.was[k]); });
  });
  if (made.size) dropLinksTo(draft, made);
  if (change.order) orderBack(cards, change.order);
  if (facts) { if (facts.was == null) delete draft.facts; else draft.facts = copyOf(facts.was); }
  const tagsWere = draft.tags || [];
  if (other) other.keys.forEach((k) => { if (k === "tags") draft.tags = tags; else if (k in other.was) draft[k] = copyOf(other.was[k]); else delete draft[k]; });
  /* A language another reply has come to speak stays declared. */
  if (other && other.keys.includes("langs")) (other.now.langs || []).forEach((l) => {
    if (!(draft.langs || []).some((h) => h.code === l.code) && cards.some((c) => ["title", "body", "note"].some((f) => c[f] && c[f][l.code])))
      draft.langs = (draft.langs || []).concat([copyOf(l)]);
  });
  const named = new Set();
  change.cards.forEach((c) => { if (c.now) [c.now.shelf].concat(c.now.requests || []).forEach((t) => named.add(t)); });
  const ours = added.map((t) => t.id).concat(Array.from(brought || []).filter((id) => named.has(id) && !added.some((t) => t.id === id)));
  let stayed = null;
  ours.forEach((id) => {
    const held = (draft.tags || []).find((t) => t && t.id === id), made = added.find((t) => t.id === id);
    if (!held) return;
    const used = cardsUsing(draft, held).length || variablesUsing(draft, held).length;
    if (used || (made && !same(held, made))) { stayed = used ? "used" : "changed"; return; }
    draft.tags = draft.tags.filter((t) => t !== held);
    if (taken) taken.push(id);
  });
  /* The answer that only added a tag has nothing else to take back. */
  if (stayed && !change.cards.length && added.length === 1) {
    if (stayed === "changed") throw refuse(ELSEWHERE);
    throw refuse("a reply is in a category this change made, so the change can no longer be undone on its own");
  }
  const kept = new Set((draft.tags || []).map((t) => t && t.id));
  if (tagsWere.some((t) => t && !kept.has(t.id) && cardsUsing(draft, t).length))
    throw refuse("a reply is in a category this change made, so the change can no longer be undone on its own");
}
/* The sentence where a reply taken back would stand under a category, or on a scenario, deleted since; "" where none would. */
function backGone(draft, change) {
  const held = new Set((draft.tags || []).map((t) => t && t.id)), cards = draft.cards || [];
  for (const c of change.cards) {
    const back = c.was && cards.find((x) => x.id === c.id), now = c.now || {};
    if (!back) continue;
    if (back.shelf && back.shelf !== now.shelf && !held.has(back.shelf))
      return "The category these replies were in has been deleted, so this change can no longer be undone on its own.";
    if ((back.requests || []).some((id) => (now.requests || []).indexOf(id) < 0 && !held.has(id)))
      return "The scenario taken off this reply has been deleted, so this change can no longer be undone on its own.";
  }
  return "";
}
/* A free name beside `at`, where another file has taken it since. */
function freeBeside(at) {
  const ext = path.extname(at), stem = at.slice(0, -ext.length);
  let to = at, n = 2;
  while (fs.existsSync(to)) to = stem + "-" + n++ + ext;
  return to;
}
function moveWithReport(from, to) {
  renamePatiently(from, to);
  if (fs.existsSync(besideOf(from))) renamePatiently(besideOf(from), besideOf(to));
}
/* Where the proposal stands and where it goes back to, or null where nothing is to move. An answer given before the one that
   archived the file records no move, so the file is found in decided/ by its bytes. */
function fileBack(home, rec) {
  const to = rec.move ? path.resolve(home, rec.move.from) : rec.source ? path.resolve(home, rec.source) : "";
  if (!to || path.dirname(to) !== path.join(home, INBOX)) return null;
  const is = (f) => { try { return !rec.sha || sha256(f) === rec.sha; } catch { return false; } };
  const filesIn = (dir) => { try { return fs.readdirSync(dir).filter((f) => path.extname(f) === path.extname(to) && !f.endsWith(".lint.json")).map((f) => path.join(dir, f)); } catch { return []; } };
  /* Already back in the inbox, under its own name or the one it took beside a newer file. */
  if (fs.existsSync(to) && is(to) || rec.sha && filesIn(path.dirname(to)).some(is)) return null;
  const archived = rec.move ? path.resolve(home, rec.move.to) : "";
  const at = [archived].concat(filesIn(path.join(home, DECIDED))).find((f) => f && fs.existsSync(f) && is(f));
  if (at) return { at, to };
  /* Another file under its name is a later proposal, and the answer is taken back beside it. */
  if (fs.existsSync(to)) return null;
  if (!fs.existsSync(path.dirname(to)))
    throw refuse("Could not reach {P}, perhaps because the drive or share it is on is not connected. Once it is, try again.", { P: archived || to });
  throw undoOver(refuse("{P} is no longer there, so this change cannot be undone", { P: archived || to }));
}
/* The entry that says `keys` of `entry` were taken back. */
function withdrawal(entry, keys, account) {
  const { flagKept, ...held } = entry;
  return Object.assign(held, { at: new Date().toISOString(), by: whoDecides(account), note: null, notes: [],
    accepted: [], rejected: [], pending: [], applied: [], skipped: [], proved: {},
    withdrawn: keys, of: entry.at }, flagKept ? { flagTakenBack: flagKept } : {});
}
/* The log with an answer's own entries and decisions taken out. An entry an edition has already counted stays, as the published
   mark is a count of entries, and an entry after it says it was taken back. A decision made again since is left as it is. */
function logWithout(home, rec, account) {
  if (!rec.reviews.length && !rec.decided.length) return null;
  const at = path.join(home, REVIEW_LOG);
  const before = fs.readFileSync(at, "utf8");
  const log = readLog(home);
  const marks = Array.isArray(log.published) ? log.published : [];
  const through = marks.length ? Number(marks[marks.length - 1].through) || 0 : 0;
  rec.reviews.forEach((entry) => {
    const said = JSON.stringify(entry);
    /* One entry holds a whole press: a row's Undo takes its own keys out of it, and the entry goes with the last of them. */
    const i = rec.takes ? log.reviews.findIndex((r) => !r.of && r.at === entry.at && r.source === entry.source && r.sourceSha256 === entry.sourceSha256
      && (r.accepted || []).concat(r.rejected || []).some((k) => rec.takes.includes(k))) : log.reviews.findIndex((r) => JSON.stringify(r) === said);
    const takes = rec.takes && i >= 0 ? (log.reviews[i].accepted || []).concat(log.reviews[i].rejected || []).filter((k) => rec.takes.includes(k)) : null;
    if (takes && takes.length < (log.reviews[i].accepted || []).concat(log.reviews[i].rejected || []).length) { /* plant:rv-press-one-row */
      const held = log.reviews[i], gone = new Set(takes), left = (list) => (list || []).filter((k) => !gone.has(k));
      if (i >= through) {
        const less = (bag) => Object.fromEntries(Object.entries(bag || {}).filter(([k]) => !gone.has(k)));
        log.reviews[i] = Object.assign({}, held, { accepted: left(held.accepted), rejected: left(held.rejected), applied: left(held.applied),
          skipped: (held.skipped || []).filter((x) => !gone.has(x.key)), pending: (held.pending || []).concat(takes), proved: less(held.proved) },
          held.stood ? { stood: less(held.stood) } : {});
        return;
      }
      log.reviews.push(withdrawal(held, takes, account));
      return;
    }
    if (i >= through) { log.reviews.splice(i, 1); return; }
    if (i < 0) return;
    log.reviews.push(withdrawal(entry, takes || (entry.accepted || []).concat(entry.rejected || []), account));
  });
  const decided = decidedMap(log), dated = actAt(home, log);
  rec.decided.forEach(({ key, was, now }) => {
    if (JSON.stringify(decided.get(key)) !== JSON.stringify(now)) return;
    /* A change put aside and taken back is dated, so the leader's other computer can tell which act was later. */
    if (now && now.decision === "reject" && now.desk && !(was && was.decision === "reject" && was.fingerprint === now.fingerprint)) {
      const same = (u) => u.desk === now.desk && u.key === now.key && u.fingerprint === now.fingerprint;
      log.undone = (log.undone || []).filter((u) => !same(u)).concat({ desk: now.desk, key: now.key, fingerprint: now.fingerprint, at: dated(now.desk, now.key, now.fingerprint, new Date().toISOString()) });
    }
    if (was) decided.set(key, was); else decided.delete(key);
  });
  log.decided = Array.from(decided.values())
    .sort((a, b) => a.key.localeCompare(b.key) || String(a.desk || "").localeCompare(String(b.desk || "")));
  writeLog(home, log);
  return () => writeWhole(at, before);
}
/* The project's memory of findings, each item put back only while it still is what the answer left. */
function projectWithout(home, rec) {
  if (!rec.promises.length && !rec.left.length && !rec.watches.length) return;
  const back = (held, moved) => {
    const out = new Map(held);
    moved.forEach(({ key, was, now }) => {
      if (JSON.stringify(out.get(key)) !== JSON.stringify(now)) return;
      if (was === undefined) out.delete(key); else out.set(key, was);
    });
    return out;
  };
  const found = projectAt(home);
  stampProject(home, found.project, (cur) => {
    const p = Object.assign({}, cur);
    const set = (name, value, empty) => { if (empty) delete p[name]; else p[name] = value; };
    if (rec.promises.length) { const m = back(objectMap(p.notPromises), rec.promises); set("notPromises", Object.fromEntries(m), !m.size); }
    if (rec.left.length) { const m = back(objectMap(p.findingsLeft), rec.left); set("findingsLeft", Object.fromEntries(m), !m.size); }
    if (rec.watches.length) { const m = back(watchMap(p.changedNumbers), rec.watches); set("changedNumbers", Array.from(m.values()), !m.size); }
    return p;
  });
}
/** One answer taken back: the file back in the inbox, the record, then the draft, so that a stop between them never loses the
 *  proposal. Refused, with nothing written, where what the answer changed has changed since. */
async function undoAnswer(dir, id, o) {
  const home = path.resolve(dir);
  const rec = ANSWERS.get(String(id));
  const F = await Engine.format(), same = sameOf(F);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  if (!rec || found.project.id !== rec.project) throw undoOver(refuse("Studio no longer remembers this change, so it cannot be undone"));
  const told = answersTold(home), sent = rec.kept.length ? flagsSent(home).concat(told.flags) : [];
  if (rec.kept.some((f) => sent.includes(f)) || (rec.source && told.files.includes(path.basename(rec.source)))) { ANSWERS.delete(String(id)); throw undoOver(refuse("This answer has already been sent, so it cannot be undone.")); } /* plant:aa-undo-over */
  const back = fileBack(home, rec), withdrawn = withdrawnSince(home, rec);
  if (rec.change) {
    const tried = readOrRefuse(path.join(home, found.draftName));
    try { revertAnswer(tried, rec.change, same, broughtBy(rec.project)); }
    catch (e) { if (!e || !e.said) throw e; ANSWERS.delete(String(id)); throw undoOver(e); }
    /* Kept to be asked again: the removal taken back lets this one be. */
    const gone = backGone(tried, rec.change);
    if (gone) throw refuse(gone); /* plant:rv-undo-gone */
  }
  let moved = "", logBack = null, hashWas = "", out = null;
  const taken = [];
  try {
    if (back) { moved = freeBeside(back.to); moveWithReport(back.at, moved); }
    logBack = logWithout(home, rec, o && o.by);
    if (rec.change) {
      out = await withDraft(home, (draft, F2) => { hashWas = hashNow(draft, F2); revertAnswer(draft, rec.change, same, broughtBy(rec.project), taken); return {}; },
        { journal: false, undo: true });
    }
  } catch (e) {
    if (logBack) logBack();
    if (moved) moveWithReport(moved, back.at);
    throw e;
  }
  ANSWERS.delete(String(id));
  if (taken.length) BROUGHT.set(rec.project, new Set([...broughtBy(rec.project)].filter((t) => taken.indexOf(t) < 0)));
  const listed = !(rec.added.length || rec.joined.length || out) || changesEdit(home, (j) => {
    const follows = !!out && j.draft === hashWas;
    rec.added.forEach((n) => {
      const k = j.list.findIndex((x) => x.n === n);
      if (k < 0) return;
      const [gone] = j.list.splice(k, 1);
      if (gone.gap && j.list[k]) j.list[k].gap = true;
    });
    rec.joined.forEach(({ n, was, now }) => {
      const k = j.list.findIndex((x) => x.n === n);
      if (k >= 0 && JSON.stringify(j.list[k]) === JSON.stringify(now)) j.list[k] = was;
    });
    if (follows) j.draft = out.hash;
  });
  projectWithout(home, rec);
  if (rec.kept.length) {
    const store = readFlagStore(home);
    writeFlagStore(home, { answered: store.answered.filter((e) => !(e.o === "kept" && rec.kept.indexOf(e.f) >= 0)) });
  }
  rec.drafts.forEach((d) => Drafts.draftRestore(home, d));
  /* The practice catalog's one edit taken back: it is untouched again, as undoChange leaves it. */
  if (out) {
    const now = projectAt(home);
    if (now.project.editedFirst && !now.project.editedOther && now.project.edited && !editionsIn(home).length
      && await changesCount(home) === 0 && !unlistedIn(changesOf(home), out.hash))
      stampProject(home, now.project, untouchedAgain, { still: true });
  }
  if (withdrawn && moved) { fs.rmSync(moved, { force: true }); moved = ""; Passed.reopened(home, path.basename(rec.source)); } /* plant:pa-withdrawn */
  return Object.assign({ undone: true, file: moved || null }, withdrawn ? { withdrawn: true } : {}, listed ? {} : { unlisted: true });
}
const answeredFlagKeep = answering(flagKeep), answeredCommit = answering(commitCards),
  answeredNotPromises = answering(dismissMany), answeredNumber = answering(dismissChangedNumber), answeredLeave = answering(leaveFinding),
  answeredDraftAccept = answering(modelDraftAccept), answeredDraftDiscard = answering(modelDraftDiscard);

/* ---- "Take as a base": a catalog of the leader's own from one somebody else writes on their team -------------------- */

const NOT_READ_REFUSAL = "the team has no revision of that catalog that opens on this computer, so no copy was made";
const NOT_SIGNED_REFUSAL = "This team's revision was signed with the author's earlier key, so no copy was made. A copy can be made once the author publishes a new revision.";
/* What a publish stamps on an edition, and what names whoever wrote it or where it came from, are never a copy's. Its name is the
   project's own. */
const NOT_THE_COPYS = ["hash", "sig", "evaluation", "modified", "date", "notes", "answered", "name"].concat(DESK_FILE_HEADER);

/** This account's catalog in `root` that was made from catalog `from` of the team `team`, or null. A record another program holds may be
 *  that copy's, so where none is found its refusal is thrown. */
function baseHeld(root, from, team, account) {
  let names = [], held = null;
  try { names = fs.readdirSync(root).sort(); } catch (e) { if (refusedRead(e)) throw e; return null; }
  for (const n of names) {
    let p = null;
    try { p = (projectAt(path.join(root, n)) || {}).project; } catch (e) { if (refusedRead(e)) held = e; continue; } /* plant:czm-half */
    const base = p && baseRow(p);
    if (base && base.from === from && base.team === team && !(account && p.account && p.account !== account)) return path.join(root, n); /* plant:czm-account */
  }
  if (held) throw held; /* plant:czm-held */
  return null;
}
/**
 * TAKE AS A BASE: `taken`, the revision src/authored.mjs copyable answers, made into a catalog of this leader's own: a new id, rev 0, no team,
 * every signature and stamp gone, so nothing it publishes names the author. What it was made from stands in project.json alone, `base`
 * {from, team, rev}, and nothing of the author's reaches it later. One already made is opened, and otherwise this one, as New project opens one.
 */
async function takeBase(taken, o) {
  const opts = o || {};
  if (!taken || !taken.ok || !opts.root) throw refuse(taken && taken.why === "signed" ? NOT_SIGNED_REFUSAL : NOT_READ_REFUSAL);
  const root = path.resolve(String(opts.root)), held = baseHeld(root, taken.catalog, taken.team, opts.account);
  if (held) return openProject(held, opts);
  const F = await Engine.format(), draft = JSON.parse(String(taken.text).replace(/^\uFEFF/, ""));
  NOT_THE_COPYS.forEach((k) => { delete draft[k]; }); /* plant:962s7g-strip */
  draft.id = newCatalogId(F); /* plant:962s7i-id */
  draft.rev = 0;
  draft.hash = F.contentHash(draft);
  const { named, dir } = claimProjectDir(root, nameText(taken.name) || "Catalog", true);
  try {
    fs.writeFileSync(path.join(dir, DRAFT_FILE), json(draft), "utf8");
    writeWhole(path.join(dir, PROJECT_FILE), json({ id: draft.id, rev: 0, edition: "", draft: DRAFT_FILE, folder: null,
      displayName: named, base: { from: taken.catalog, team: taken.team, rev: taken.rev } })); /* plant:czm-made */
  } catch (e) { try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* what is left opens as no catalog */ } throw e; } /* the folder this press made */
  return openProject(dir, opts);
}

/* ---- the archive, and what changed between two editions ----------------------------------------
 *
 * The timeline, what each revision changed, any two compared, one taken out as a file, and one restored to the draft. The editions are
 * `editionsIn`, the catalog of one is `archivedCatalog`, and a comparison is `diffCatalogs` with the pinned engine's canonical form, as the
 * command line's is; src/diff.mjs says why a textual diff of two format 2 files is useless.
 *
 * AN EXPORT IS A COPY AND NOT A RE-SERIALISATION. The archived catalog.ec is written out byte
 * for byte, because it is the file that was published: a catalog rebuilt from its own parse
 * would carry this program's idea of the formatting and a different hash the day either
 * changes, and the one thing a rollback must not do is hand a desk a file that is nearly the
 * one it had.
 */
/** A revision's note, "" where it was given none, and null where the archive does not say. */
function editionNotes(at) {
  try { const said = fs.readFileSync(path.join(at, NOTES_IN_ARCHIVE), "utf8").trim(); return said === NO_NOTES ? "" : said; }
  catch { return null; }
}

/** The Archive's revisions, oldest first, one another computer published marked `elsewhere`, or `fromOther` once it has landed in the archive
 *  itself, one of this computer's that never reached the team `unsent`, and one whose catalog file is not there `lost`. With `o` naming this
 *  computer's teams file, team keys and lead key, a newer one the team holds is taken in first. `by` is who published it: the name its report
 *  keeps, or, for another computer's, the one `o.signers` {key id: name} gives for the key that signed it. No catalog is opened for a revision
 *  whose report reads; what each one changed is archiveStory's. */
function archiveTimeline(dir, o) {
  const home = path.resolve(dir), signers = (o && o.signers) || {};
  if (o && o.leadKey) try { newerFor(home, readProject(home), o); } catch { /* a draft that does not read has its own screen; the archive is still listed */ }
  const kept = keptIn(home), others = new Set(kept.filter(e => !e.landed).map(e => e.key)), unsent = new Set(unsentIn(home));
  const landed = new Set(kept.filter(e => e.landed).map(e => e.key));
  const reportIn = (at) => { try { return readJson(path.join(at, REPORT_IN_ARCHIVE)); } catch { return null; } };
  const signed = new Map(kept.map((e) => { const r = reportIn(e.at); return [e.key, String((r && r.signer) || "")]; }));
  /* A folder that cannot be read is said, and so is one that is gone: neither is a catalog that was never published. */
  let there = true;
  try { fs.readdirSync(path.join(home, ARCHIVE)); } catch (e) { if (!e || e.code !== "ENOENT") throw refuse("The catalog's “archive” folder cannot be opened at the moment."); there = false; } /* plant:ar-unread */
  if (!there && !kept.length && ((projectNow(home) || {}).rev | 0) > 0) throw refuse("This catalog has been published, but the folder {DIR} with its revisions is not there.", { DIR: path.join(home, ARCHIVE) });
  const editions = revisionsIn(home).map(edition => {
    const at = revisionAt(home, edition), notes = editionNotes(at), report = reportIn(at), file = path.join(at, CATALOG_IN_ARCHIVE);
    /* An archive written before the report existed, or one somebody copied in by hand, still
       has its catalog: the counts come off that rather than being left blank. */
    let counts = report && report.counts ? report.counts : null;
    let rev = report ? report.rev : null;
    if (!counts || rev == null) {
      try {
        const cat = archivedCatalog(home, edition);
        counts = counts || countsOf(cat);
        if (rev == null) rev = Number.isFinite(+cat.rev) ? +cat.rev : null;
      } catch { /* an edition folder with no catalog in it is listed and says nothing */ }
    }
    const by = String((report && report.by) || signers[signed.get(edition) || ""] || "");
    return {
      edition, rev, counts: counts || null,
      hash: report ? report.hash : null,
      lint: report ? report.lint : null,
      override: report ? report.override : null,
      notes: notes || "",
      ...(notes === "" || (notes === null && others.has(edition)) ? { noNote: true } : {}),
      at, file,
      ...(by ? { by } : {}), ...(fs.existsSync(file) ? {} : { lost: true }),
      ...(others.has(edition) ? { elsewhere: true } : unsent.has(edition) ? { unsent: true } : landed.has(edition) ? { fromOther: true } : {}),
    };
  });
  return { dir: home, editions };
}

/** What each revision changed, for the Archive's list: with no revision named, what is kept beside them and which are still to be read
 *  (src/revision-story.mjs storiesIn); with one named, that one read from the catalogs and kept. */
async function archiveStory(dir, edition) {
  const home = path.resolve(dir);
  return edition ? storyOf(home, String(edition)) : storiesIn(home);
}

/** Two of the Archive's revisions compared, or one with the draft where `b` is "draft": {a, b, items, names}, as src/revision-story.mjs
 *  comparedOf words them. */
async function diffEditions(dir, a, b) {
  const home = path.resolve(dir);
  const have = revisionsIn(home);
  for (const e of [a, b]) if (have.indexOf(e) < 0 && !(e === b && e === "draft"))
    throw refuse("the archive at {P} has no revision {E}; it has {LIST}",
      { P: path.join(home, ARCHIVE), E: e, LIST: have.join(", ") || "none" });
  return Object.assign({ a, b }, await comparedOf(archivedCatalog(home, a), b === "draft" ? draftOn(home) : archivedCatalog(home, b)));
}

/** The folders of the teams this catalog goes to sealed. */
const sealedPlaces = (project, o) => placesOf(project, o).filter((p) => p.folder && p.row.plain !== true).map((p) => p.folder);
/** One archived edition, written where the person chose, byte for byte. */
function exportEdition(dir, edition, to, o) {
  const home = path.resolve(dir);
  if (revisionsIn(home).indexOf(edition) < 0)
    throw refuse("the archive at {P} has no revision {E}",
      { P: path.join(home, ARCHIVE), E: edition });
  const from = path.join(revisionAt(home, edition), CATALOG_IN_ARCHIVE);
  if (!fs.existsSync(from)) throw refuse("no archived catalog file at {P}", { P: from });
  const at = path.resolve(String(to || ""));
  if (!at || at === from) throw refuse("an export needs a file to write, and not the archived"
    + " copy itself");
  /* The archive's copy is the plain one, which is the lead's to export (the ledger's item 6), but never into a folder this
     project publishes to sealed. */
  const found = projectAt(home), folder = found && sealedPlaces(found.project, o).find((f) => insideOf(f, [at]));
  if (folder)
    throw refuse("{FOLDER} is where this catalog publishes sealed, and a plain copy there would be read by anyone;"
      + " nothing was written.", { FOLDER: path.resolve(folder) });
  fs.copyFileSync(from, at);
  return { file: at, from, bytes: fs.statSync(at).size };
}

/** THE CATALOG AS IT STANDS, written where the person chose (N14): the draft with the edits made since the last edition, a catalog never
 *  published too, unsigned, as src/publish.mjs catalogAsItStands builds it from the steps an edition is. Nothing is archived, no rev is
 *  counted and the project is not touched. The refusals are exportEdition's: a file to write that is not the project's own, and never
 *  into the folder this project publishes to sealed, where a plain copy would be read by anyone. */
async function exportCatalogFile(dir, to, o) {
  const home = path.resolve(dir);
  const at = path.resolve(String(to || ""));
  if (!String(to || "") || at === path.join(home, PROJECT_FILE) || at === path.join(home, DRAFT_FILE))
    throw refuse("an export needs a file to write, and not the archived copy itself");
  const found = projectAt(home), folder = found && sealedPlaces(found.project, o).find((f) => insideOf(f, [at]));
  if (folder)
    throw refuse("{FOLDER} is where this catalog publishes sealed, and a plain copy there would be read by anyone;"
      + " nothing was written.", { FOLDER: path.resolve(folder) });
  const made = await catalogAsItStands(home);
  writeWhole(at, made.text);
  return { file: at, bytes: Buffer.byteLength(made.text), base: made.base };
}

/** THE WAY OUT IN ONE CHOICE (the door's "Save the drafts as files…"): every catalog of the Library at `root`, each in a folder of its own
 *  inside `into`, the one folder the person chose, holding the catalog as it stands (exportCatalogFile: the draft, published or not,
 *  unsigned, which Open a catalog file takes back in as that same catalog, its id kept) and its cards as the importer's sheets
 *  (exportCards). A name already standing in `into` is never written over: the catalog's folder takes the next free " 2", " 3". One
 *  catalog that cannot be written does not stop the rest; the answer counts both and carries the first refusal. Nothing in a project
 *  is touched. Was (the door's press in the page): the newest published edition of each catalog and its cards, two save dialogs for
 *  each catalog, and nothing at all of a catalog never published but its cards. */
async function saveDrafts(root, into, o) {
  const at = path.resolve(String(into || ""));
  if (!String(into || "")) throw new Error("no folder was chosen for the drafts; nothing was written");
  const listed = listProjects(root, o);
  const used = new Set();
  let saved = 0, failed = 0, said = null;
  const folders = [];
  for (const p of (listed && listed.projects) || []) {
    if (!p || !p.dir || p.unreadable) continue;
    const stem = Engine.fileStem()(String(p.fileName || "").replace(/\.ec$/i, "") || String(p.name || "")) || "catalog";
    let name = stem;
    for (let n = 2; used.has(name.toLowerCase()) || fs.existsSync(path.join(at, name)); n++) name = stem + " " + n; /* plant:sd-unique */
    used.add(name.toLowerCase());
    const out = path.join(at, name);
    try {
      fs.mkdirSync(out, { recursive: true });
      await exportCatalogFile(p.dir, path.join(out, name + ".ec"), o); /* plant:sd-draft */
      /* A catalog of retired replies alone has its file and no sheets. */
      await exportCards(p.dir, null, out).catch((e) => { if (!(e.said && e.said.frame === RETIRED_ONLY)) throw e; });
      saved++;
      folders.push(name);
    } catch (e) {
      failed++;
      if (!said) said = (e && e.said) || { frame: String((e && e.message) || e), vars: {} };
    }
  }
  return { folder: at, saved, failed, said, folders };
}

/* ---- a whole edition taken back into the draft (the outside review of 2026-10-21, its item 1) ----
 *
 * THE ROLLBACK GOES FORWARD. An export hands a desk an earlier file, which a desk that already holds a later rev
 * does not take as news; this puts the earlier content into the draft instead, so the next Publish sends it as a
 * new edition with the next rev, sealed or through the relay as every publish is. The archive is only read.
 *
 * ONE CHANGE, THROUGH changeMany, so the undo bar takes it back byte for byte and the Changes list holds it as one
 * entry; the changes the draft held since the last edition are in that snapshot and that entry, never lost.
 *
 * THE CONTENT IS THE EDITION'S WHOLE, its languages included: its cards are written in its languages, so a draft that
 * kept a language the edition lacks would hold every card as awaiting it. What stays the draft's own is what says
 * which catalog this is and what a publish stamps on it: the id, the rev and date (the publisher counts past the
 * project's rev and the archive's, never from these), and the lead's note, which belongs to the edition it went out
 * with. The hash and the signature are withDraft's to write over what the draft now holds, and the evaluation
 * mark is the edition's stamp, so the draft does not keep it. project.json is not
 * touched beyond withDraft's edited stamp, so the file name, the folder, the team and the sealing stay as they were.
 *
 * WHAT THE DRAFT WAS MADE FROM FOLLOWS IT. A whole revision of another computer's makes the draft one made from that revision
 * (project.json `draftFrom`, which revAhead reads and a publish clears); any other takes the mark off, and either Undo puts back
 * the mark there was (`from` in the change). A single text restored moves nothing.
 */
const OWN_ON_ROLLBACK = ["id", "rev", "date", "notes"];

/* THE DRAFT THE PERSON WAS LOOKING AT (`shown`, the page's own) is what a restore may replace. One another Studio has written since is not
   replaced: the answer is refused as "changed" with the draft as it now is, and nothing is written. */
const notShown = (draft, shown, F) => !!shown && !!changeOf(shown, draft, sameOf(F)); /* plant:ar-shown */

/** That refusal with the draft as it is on the disk, for the page to take. */
async function changedSinceShown(home, out) {
  const draft = draftOn(home), project = projectNow(home) || {}, awaits = await awaitingFor(draft);
  return Object.assign({}, out, { draft, tags: draft.tags || [], looks: looksOf(draft), ...(await changesAndEdits(home, draft, project)), counts: countsOf(draft), langs: langState(draft, home),
    lint: findings(draft, awaits.classed, awaits.rows, project.notPromises, project.findingsLeft, project.changedNumbers), awaiting: awaits.rows, likely: likelyAll(draft, project.notPromises) });
}

async function restoreEdition(dir, edition, shown) {
  const home = path.resolve(dir);
  const have = revisionsIn(home), want = String(edition == null ? "" : edition);
  if (have.indexOf(want) < 0)
    throw refuse("the archive at {P} has no revision {E}; it has {LIST}",
      { P: path.join(home, ARCHIVE), E: want, LIST: have.join(", ") || "none" });
  const kept = archivedCatalog(home, want);
  const rev = editionHead(home, want, kept).rev;
  const other = keptIn(home).find((e) => e.key === want), from = other ? other.rev : 0, was = (projectNow(home) || {}).draftFrom | 0;
  const out = await changeMany(dir, (draft, F) => {
    if (notShown(draft, shown, F)) return { refused: "changed" };
    const own = {};
    OWN_ON_ROLLBACK.forEach((k) => { if (k in draft) own[k] = draft[k]; });
    const next = JSON.parse(JSON.stringify(kept));
    OWN_ON_ROLLBACK.forEach((k) => { if (k in own) next[k] = own[k]; else delete next[k]; });
    delete next.hash; delete next.sig; delete next.evaluation;
    if (next.cards) next.cards = unmarked(next.cards);
    const bare = Object.assign({}, draft, draft.cards ? { cards: unmarked(draft.cards) } : {});
    delete bare.hash; delete bare.sig; delete bare.evaluation;
    if (F.canonical(undatedDoc(bare)) === F.canonical(undatedDoc(next))) return { refused: "no changes" };
    Object.keys(draft).forEach((k) => { delete draft[k]; });
    Object.assign(draft, next);
    return { did: Object.assign({ kind: "rollback", edition: want, rev }, was || from ? { from: was } : {}), restored: want, rev };
  }, { from, was });
  if (out.refused === "changed") return changedSinceShown(home, out);
  /* The draft already held that content: it is made from it all the same. */
  if (out.refused === "no changes" && was !== from) stampProject(home, projectAt(home).project, (cur) => madeFrom(Object.assign({}, cur), from));
  return out;
}

/* ---- the audit pack ---------------------------------------------------------------------------
 *
 * TWO VERBS AND NEITHER OF THEM KNOWS ANYTHING. The whole account of an edition is src/audit.mjs,
 * so the screen and `node tools/audit.mjs` read the same walk over the same archive and can be
 * held to the same rows; what this file adds is the two things only a running Studio knows - which
 * edition is meant when nobody named one, and where this copy's signing key file is.
 *
 * THE KEY IS READ FOR ITS PUBLIC HALF AND NOTHING ELSE, exactly as the Settings row reads it: the
 * pack states which key signed the catalog and carries that key's public half so a stranger can
 * check the signature, and no passphrase is asked for anywhere on this path.
 */
function auditEdition(dir, edition, keyFile, o) {
  const home = path.resolve(String(dir || ""));
  const have = editionsIn(home);
  if (!have.length) throw refuse("nothing has been published from {P} yet, so there is no"
    + " revision to account for", { P: home });
  const want = String(edition || "") || have[have.length - 1];
  const opts = o || {};
  return auditFor(home, want, { keyFile: keyFile || null, userData: opts.userData, teamsFile: opts.teamsFile });
}

async function exportAuditPack(dir, edition, to, keyFile, o) {
  const home = path.resolve(String(dir || ""));
  const at = String(to || "");
  if (!at) throw refuse("an audit pack needs a folder to write");
  const pack = await auditEdition(home, edition, keyFile, o);
  return writePack(home, pack.edition, at, { keyFile: keyFile || null, pack, lang: o && o.lang });
}

/* ---- the intents and the categories -----------------------------------------------------------
 *
 * ONE VERB PER ACT, THE DRAFT REWRITTEN WHOLE AND THE HASH LAST, exactly as saveCard does, and
 * through the same engine door: a file Studio writes is a file the pinned engine would have
 * written, and there is no second writer anywhere in this repository.
 *
 * THE TWO BREEDS ARE ONE TABLE WITH TWO NAMES FOR THEIR TEXT. A shelf carries `label`, a request
 * carries `clause`, and the pinned reader refuses a request with no clause in the primary
 * language (catalog-v2.js, v2Problems), so an empty primary name is refused here rather than
 * written and discovered by a desk.
 *
 * THE ID NEVER FOLLOWS THE NAME. It is minted once, from the name, by the pinned format's own
 * tagId, and a rename leaves it exactly as it was. The id is what a card's `shelf` and
 * `requests` point at, what the engine's personal layer has been keyed by since its item 340,
 * and what a diff against an earlier edition matches on; a rename that moved it would silently
 * orphan every desk's own notes about that intent and every card's link to it.
 *
 * ORDER IS CONTENT, for a request. The runtime links an intent BY POSITION - catalogFromV2
 * builds index-aligned arrays out of the request tags in file order - so the order here is the
 * order a desk shows them in, and moving one moves it on every desk at the next publish. A
 * move swaps two slots of the SAME KIND and leaves every other slot where it was, so reordering
 * the intents cannot disturb the categories.
 *
 * A TAG IN USE IS NOT DELETED, IT IS REFUSED, and the refusal carries the cards rather than a
 * count: the person has to go to them, so the screen needs their ids to offer the journey. A
 * card with no shelf is a card the pinned reader refuses outright ("shelf absent"), so deleting
 * a category out from under one would write a file no desk could load.
 */
const TEXT_OF = { shelf: "label", request: "clause" };


/** An id nothing else in this catalog claims. The format allows 64 characters, so the suffix is
 *  cut into the slug rather than appended past the limit. */
function freeId(draft, base) {
  const taken = new Set((draft.tags || []).map(t => t.id)
    .concat((draft.cards || []).map(c => c.id)));
  if (!taken.has(base)) return base;
  for (let n = 2; n < 1000; n++) {
    const suffix = "-" + n;
    const id = base.slice(0, 64 - suffix.length) + suffix;
    if (!taken.has(id)) return id;
  }
  throw refuse("a thousand scenarios and categories already have an id made from {BASE}; a name with different letters makes a new one, since capitals, accents and punctuation do not count", { BASE: JSON.stringify(base) });
}

/* The one read-change-write for every verb below. A function that throws leaves the file exactly
   as it was, because nothing is written until it has returned; a function that answers a refusal
   returns it to the screen with the draft untouched. */
/* THE PRACTICE CATALOG COUNTS AS UNTOUCHED AGAIN WHEN ITS ONE EDIT IS UNDONE (catalog-travel `pristine` reads `edited`, and a catalog
   with an `edited` travels between a person's computers as their own work). Only for a catalog with the sample's id, the first stamp
   notes that `edited` was unset before it (`editedFirst`), and an act that stamps without leaving a journal entry, an undo apart,
   notes that something else was changed (`editedOther`); undoChange takes `edited` out again where neither of those has happened to
   anything else, no change is left in the journal and no edition has been published. */
/* The practice catalog's record with nothing of its one edit left. */
function untouchedAgain(cur) {
  const p = Object.assign({}, cur);
  for (const k of ["edited", "editedFirst", "editedOther", "lastChange"]) delete p[k];
  return p;
}
function editedStamp(cur, id, edited, o) {
  const out = { edited };
  if (!id || id !== sampleId()) return out;
  if (!cur.edited) out.editedFirst = edited;
  if (o && o.journal === false && !o.undo) out.editedOther = true;
  return out;
}
/** The project with the revision its draft was made from set to another computer's `from`, or the mark gone for 0; left alone with none given. */
function madeFrom(project, from) {
  if (from > 0) project.draftFrom = from; else if (from === 0) delete project.draftFrom;
  return project;
}
function withDraft(dir, act, o) { return unlessStale(dir, () => withDraftOnce(dir, act, o)); }
async function withDraftOnce(dir, act, o) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const draftAt = path.join(home, found.draftName);
  const seen = {};
  const draft = readOrRefuse(draftAt, seen);
  /* The bytes read on THIS attempt, for a caller that keeps them as the draft's before-state (changeMany's Undo): a retry overwrites
     them, so what is kept is what the landed write was made from, never what a first, stale attempt read (the test architect's H1). */
  if (o && o.seen) o.seen.raw = seen.raw; /* plant:esv-undo-landed */
  const F = await Engine.format();
  const before = o && o.journal === false ? null : JSON.parse(JSON.stringify(draft));
  if (before && before.hash) before.hash = hashNow(draft, F);
  const out = act(draft, F) || {};
  if (out.refused) return Object.assign({ dir: home }, out);
  /* Every act but an Undo, which puts back what was here. */
  const marked = before && plainMarkerAmong(Engine.bodyRules(), before.cards, draft.cards);
  const kind = out.did && out.did.kind;
  if (marked) throw out.made ? refuse(MARKER_HERE, { LINE: marked.line })
    : refuse(out.restored ? MARKER_THERE.restore : kind === "replace" ? MARKER_THERE.replace : MARKER_THERE.other,
      { TITLE: replyName(draft, marked.card), LINE: marked.line }); /* plant:marker-acts */
  delete draft.hash; delete draft.sig;
  draft.hash = F.contentHash(draft);
  /* `o.exact` is the bytes to write, where the caller has them whole (undoBulk's): written under the same lock and compare as any save. */
  writeWhole(draftAt, o && o.exact ? o.exact : json(draft), { was: seen.raw });
  const listed = !before || journal(home, out.did || null, before, draft, F);
  const edited = new Date().toISOString();
  stampProject(home, found.project, (cur) => madeFrom(Object.assign({}, cur, { draft: found.draftName, id: draft.id },
    editedStamp(cur, draft.id, edited, o)), o ? o.from : undefined), o);
  /* THE AWAITING STATE TRAVELS WITH EVERY VERB THAT TOUCHES THE DRAFT, not with the save alone:
     a new card in a two-language catalog is a card awaiting the second one from the moment it
     exists, and a rail that dropped the state on New card would have counted differently
     depending on which act a person had last performed. */
  const awaits = await awaitingFor(draft);
  return Object.assign({ refused: null, dir: home, tags: draft.tags || [], looks: looksOf(draft), ...(await changesAndEdits(home, draft, found.project)),
    counts: countsOf(draft), langs: langState(draft, home),
    lint: findings(draft, awaits.classed, awaits.rows, found.project.notPromises,
      found.project.findingsLeft, found.project.changedNumbers),
    awaiting: awaits.rows, hash: draft.hash, edited }, listed ? {} : { unlisted: true }, out);
}

/* The primary language in a refusal: its English name, which is what a command line prints; the page says it in the interface's
   language. A code the platform has no name for says its capitals. */
function primarySaid(code) {
  let name = "";
  try { name = new Intl.DisplayNames(["en"], { type: "language" }).of(code) || ""; } catch { name = ""; }
  return langNamed(code, name && name.toLowerCase() !== String(code).toLowerCase() ? name : String(code).toUpperCase()); /* plant:lang-said-name */
}

/** The text of a tag, trimmed; a category's is refused when the primary language is empty, a scenario's by scenarioForms. */
function textFor(draft, kind, text, was) {
  const primary = primaryOf(draft);
  const out = Object.assign({}, was || {});
  for (const code of Object.keys(text || {})) {
    const v = String(text[code] == null ? "" : text[code]).trim();
    if (v) out[code] = v; else delete out[code];
  }
  /* TWO FRAMES AND NOT ONE WITH THE NOUN AS A VARIABLE. The noun takes an article in English
     and a gender in Polish, and the sentence built by concatenation had been saying "a intent"
     since it was written. */
  if (!out[primary] && kind === "shelf") throw refuse("a category needs a name in {LANG}, the catalog's primary language",
    { LANG: primarySaid(primary) });
  return out;
}
/* A SCENARIO NEEDS ONE OF ITS TWO FORMS IN THE PRIMARY LANGUAGE, either, as the pinned format checks it (catalog-v2.js
   v2Problems): the desk fills the missing one from the other. Refused only where neither is there. */
function scenarioForms(draft, clause, topic) {
  const primary = primaryOf(draft);
  if (!String((clause || {})[primary] || "").trim() && !String((topic || {})[primary] || "").trim())
    throw refuse("a scenario needs a name in {LANG}, the catalog's primary language",
      { LANG: primarySaid(primary) });
}

/** A new tag. A scenario may arrive with its nominative (`topic`) beside its instrumental, and either alone names it. */
async function addTag(dir, kind, text, topic) {
  if (kind !== "shelf" && kind !== "request")
    throw new Error("a tag is a shelf or a request, not " + JSON.stringify(kind));
  return withDraft(dir, (draft, F) => {
    const body = textFor(draft, kind, text, null), primary = primaryOf(draft);
    const tp = kind === "request" && topic != null ? optionalText(draft, wordsMap("topic", topic), null) : {};
    if (kind === "request") scenarioForms(draft, body, tp);
    const words = body[primary] || tp[primary];
    const id = freeId(draft, F.tagId(words));
    if (!F.idOk(id)) throw refuse(ID_REFUSAL,
      { TEXT: JSON.stringify(words), ID: JSON.stringify(id) });
    const tag = { id, kind };
    if (Object.keys(body).length) tag[TEXT_OF[kind]] = body;
    if (Object.keys(tp).length) tag.topic = tp;
    draft.tags = (draft.tags || []).concat([tag]);
    return { tag };
  });
}

/* ---- one save verb for a tag (board 1018, piece A) --------------------------------------------
 *
 * EVERY FIELD THE FORMAT CARRIES FOR A TAG IS WRITTEN HERE, and a rename is this verb with the name alone. An intent
 * carries its `clause` (the name the primary requires, by textFor), a `topic` and a comment `action`, each by language; a
 * category its `label`, an `icon`, a `hue` and the `supporting` mark (the pinned catalog-v2.js reads each at catalogFromV2
 * and writes it at catalogToV2). A field the patch does not name is left exactly as it was, and a key this build does not
 * know is kept, as renameTag always kept it.
 *
 * THE SAME VALIDATION THE FORMAT APPLIES, AND THE DESK'S OFFERS. A topic or an action emptied in a language is taken off in
 * that language, and the whole field when none is left, by `note`'s reason in saveCard: "" where nothing was moves the hash.
 * A language this catalog does not declare is refused. An icon is a key the pinned engine offers (src/engine.mjs catLooks
 * `offered`) or the one the category already wears, so a drawing a newer engine retired survives a save; a hue is a slot
 * in the engine's cycle (cat-identity.js hueIsOffered), since a slot outside it reads as no colour on every desk. "" or
 * null clears either, which hands the category back to the look a desk derives. `supporting` is true or absent, never
 * false, as the format reads it. An icon, a hue or the mark on an intent is refused: the format has no home for them there.
 */
const TAG_FIELDS = { shelf: ["label", "icon", "hue", "supporting"], request: ["clause", "topic", "action"] };

/** A text field by language that may be empty: trimmed, emptied languages taken off, undeclared ones refused. */
function optionalText(draft, given, was) {
  const codes = (draft.langs || []).map(l => l && l.code).filter(Boolean);
  const out = Object.assign({}, was && typeof was === "object" ? was : {});
  for (const code of Object.keys(given)) {
    if (codes.indexOf(code) < 0) throw refuse("this catalog has no language {CODE}", { CODE: code });
    const v = String(given[code] == null ? "" : given[code]).trim();
    if (v) out[code] = v; else delete out[code];
  }
  return out;
}

/* A FIELD THE VERB DOES NOT WRITE IS REFUSED, NEVER ANSWERED AS SAVED (the test architect's read of 1018, F1): a key this kind
   of tag does not carry, a text field that is not a map of words by language, a mark that is not true or false. A patch
   that would be answered "saved" while the file stays as it was is a status bar that lies. */
const isMap = (v) => !!v && typeof v === "object" && !Array.isArray(v);
function typeRefusal(field, value) {
  return refuse("{FIELD} cannot be {VALUE}", { FIELD: field, VALUE: JSON.stringify(value) });
}
function wordsMap(field, v) {
  if (!isMap(v) || Object.keys(v).some(k => v[k] != null && typeof v[k] !== "string")) throw typeRefusal(field, v);
  return v;
}

function tagMoved(tag, p, from) {
  if (!from || typeof from !== "object") return false;
  const at = { text: TEXT_OF[tag.kind], topic: "topic", action: "action" }, look = { icon: v => v || "", hue: v => (v == null || v === "" ? null : +v), supporting: v => v === true };
  return Object.keys(at).some(f => isMap(p[f]) && isMap(from[f]) && Object.keys(p[f]).some(l => changedUnder(wordOf(tag[at[f]], l), wordOf(from[f], l), wordOf(p[f], l))))
    || Object.keys(look).some(f => f in p && f in from && changedUnder(look[f](tag[f]), look[f](from[f]), look[f](p[f])));
}
/** `from`, as saveCard's: the fields of `patch` as the page read them. */
async function saveTag(dir, id, patch, from) {
  const p = patch && typeof patch === "object" ? patch : {};
  const r = await withDraft(dir, (draft) => {
    const tag = (draft.tags || []).find(t => t.id === id);
    if (!tag) throw refuse("no tag {ID} in this catalog", { ID: JSON.stringify(id) });
    if (tagMoved(tag, p, from)) return { refused: "changed" };
    const own = TAG_FIELDS[tag.kind] || [];
    const name = TEXT_OF[tag.kind];
    if (tag.kind !== "shelf" && ["icon", "hue", "supporting"].some(f => f in p)) /* plant:a1018-intent-look */
      throw refuse("a scenario has no icon, colour or supporting mark; only a category has them");
    const stray = Object.keys(p).find(k => k !== "text" && own.indexOf(k) < 0); /* plant:f1-tag-stray */
    if (stray) throw refuse(tag.kind === "shelf" ? "a category has no field {FIELD}" : "a scenario has no field {FIELD}", { FIELD: stray });
    for (const f of ["text", name, "topic", "action"]) if (f in p) wordsMap(f, p[f]); /* plant:f1-tag-words */
    if ("supporting" in p && typeof p.supporting !== "boolean") throw typeRefusal("supporting", p.supporting); /* plant:f1-tag-supporting */
    const text = isMap(p.text) ? p.text : (isMap(p[name]) ? p[name] : null);
    const named = text ? textFor(draft, tag.kind, text, tag[name]) : tag[name];
    const more = {};
    for (const f of ["topic", "action"]) if (isMap(p[f])) more[f] = optionalText(draft, p[f], tag[f]);
    if (tag.kind === "request" && (text || "topic" in more)) scenarioForms(draft, named, "topic" in more ? more.topic : tag.topic);
    if (text) { if (Object.keys(named).length) tag[name] = named; else delete tag[name]; }
    for (const f of Object.keys(more)) {
      if (Object.keys(more[f]).length) tag[f] = more[f]; else delete tag[f]; /* plant:a1018-text */
    }
    if (tag.kind === "shelf") {
      const offered = (LOOKS || (LOOKS = Engine.catLooks())).offered;
      if ("icon" in p) {
        const ic = p.icon == null ? "" : String(p.icon);
        if (!ic) delete tag.icon;
        else if (offered.icons.indexOf(ic) >= 0 || ic === tag.icon) tag.icon = ic; /* plant:a1018-icon */
        else throw refuse("{ICON} is not an icon this version of Etiuda offers", { ICON: JSON.stringify(ic) });
      }
      if ("hue" in p) {
        const raw = p.hue;
        const n = typeof raw === "number" ? raw : (typeof raw === "string" && /^\d+$/.test(raw) ? +raw : NaN);
        if (raw == null || raw === "") delete tag.hue;
        else if (Number.isInteger(n) && offered.hues.some(h => h.slot === n)) tag.hue = n; /* plant:a1018-hue */
        else throw refuse("{HUE} is not a colour this version of Etiuda offers", { HUE: JSON.stringify(raw) });
      }
      if (typeof p.supporting === "boolean") {
        if (p.supporting) tag.supporting = true; else delete tag.supporting; /* plant:a1018-supporting */
      }
    }
    return { tag };
  });
  return r.refused === "changed" ? changedSinceShown(r.dir, r) : r;
}

async function renameTag(dir, id, text, from) {
  return saveTag(dir, id, { text: text && typeof text === "object" ? text : {} }, from);
}

/** `delta` places earlier or later among the tags of its own kind, as one change with one Undo; a carry past either end stops there.
 *  Already at that end it is a no-op, and it says so rather than pretending: the screen leaves the buttons up and the file alone. */
async function moveTag(dir, id, delta) {
  return changeMany(dir, (draft) => {
    const tags = draft.tags || [];
    const at = tags.findIndex(t => t.id === id);
    if (at < 0) throw refuse("no tag {ID} in this catalog", { ID: JSON.stringify(id) });
    const slots = tags.map((t, i) => (t.kind === tags[at].kind ? i : -1)).filter(i => i >= 0);
    const which = slots.indexOf(at), d = Math.trunc(+delta) || 0;
    const to = Math.max(0, Math.min(slots.length - 1, which + d));
    if (!d || to === which) return { refused: "at the end", moved: false };
    const kind = slots.map((i) => tags[i]), keep = kind.splice(which, 1)[0];
    kind.splice(to, 0, keep);
    slots.forEach((i, n) => { tags[i] = kind[n]; });
    return { tag: keep, moved: true, did: { kind: "tag-move", of: keep.kind, tag: keep.id } };
  });
}

async function deleteTag(dir, id) {
  return withDraft(dir, (draft) => {
    const tags = draft.tags || [];
    const at = tags.findIndex(t => t.id === id);
    if (at < 0) throw refuse("no tag {ID} in this catalog", { ID: JSON.stringify(id) });
    const tag = tags[at];
    const held = tagInUse(draft, tag);
    if (held) return held;
    tags.splice(at, 1);
    if (tag.kind === "request") unlinkTags(draft, [tag.id]);
    return { tag: { id: tag.id, kind: tag.kind }, deleted: true };
  });
}

/** A scenario linked to replies and taken off others ({add, drop}, their ids), as one change the undo bar takes back. What a list of the
 *  replies did not name keeps the link it has, so another Studio's stays. */
function linkTag(dir, id, what) {
  return changeMany(dir, (draft) => {
    if (!(draft.tags || []).some((t) => t.id === String(id) && t.kind === "request")) return { refused: "gone" };
    const add = new Set(((what && what.add) || []).map(String)), drop = new Set(((what && what.drop) || []).map(String));
    let n = 0;
    (draft.cards || []).forEach((c) => {
      const on = Array.isArray(c.requests) && c.requests.indexOf(String(id)) >= 0;
      if (!on && add.has(c.id)) { c.requests = (c.requests || []).concat([String(id)]); n++; }
      else if (on && drop.has(c.id)) { const left = c.requests.filter((x) => x !== String(id)); if (left.length) c.requests = left; else delete c.requests; n++; }
    });
    return n ? { did: { kind: "tag-link", tag: String(id), cards: n } } : { refused: "no changes" };
  });
}

/* SEVERAL SCENARIOS OR CATEGORIES DELETED AS ONE CHANGE, one or many, which the undo bar takes back whole (undoBulk): a scenario goes
   off its replies with it. A category with a reply in it, and a scenario some variable's rule asks for, stay, named in `kept`; where
   every one named is held nothing is written and the first one's refusal is the answer, as deleteTag gives it. */
function deleteTags(dir, ids) {
  return changeMany(dir, (draft) => {
    const tags = draft.tags || [], list = (Array.isArray(ids) ? ids : []).map(String);
    const miss = list.find((id) => !tags.some((t) => t.id === id));
    if (miss !== undefined) throw refuse("no tag {ID} in this catalog", { ID: JSON.stringify(miss) });
    const named = list.map((id) => tags.find((t) => t.id === id));
    const held = named.map((t) => tagInUse(draft, t)).filter(Boolean);
    const gone = named.filter((t) => !tagInUse(draft, t));
    const kept = held.map((h) => Object.assign({}, h.tag, h.variables ? { variables: h.variables } : {}));
    if (!gone.length) return Object.assign({}, held[0], { kept });
    draft.tags = tags.filter((t) => gone.indexOf(t) < 0);
    const off = unlinkTags(draft, gone.filter((t) => t.kind === "request").map((t) => t.id));
    /* one category deleted is named by what it was called, the draft holding it no longer */
    const one = gone.length === 1 && gone[0].kind === "shelf" ? { one: gone[0] } : {};
    return { did: Object.assign({ kind: "tags-delete", of: gone[0].kind, tags: gone.length, off }, one), deleted: gone.map((t) => ({ id: t.id, kind: t.kind })), kept };
  });
}

/* ---- the cards: one made, one copied, one taken away -------------------------------------------
 *
 * THE SAME READ-CHANGE-WRITE AS EVERY OTHER VERB, through withDraft: the draft is rewritten
 * whole and the engine's own contentHash goes on last, so a card made on the screen sits in a
 * file the pinned engine would have written, and there is no second writer here either.
 *
 * A CARD IS BORN IN A CATEGORY. The pinned reader refuses a card with no shelf outright -
 * "card <id>: shelf absent", catalog-v2.js v2Problems - and a refused file is a catalog no desk
 * can load AT ALL rather than a catalog with one card missing, so a shelf-less card is not a
 * state a person is allowed to reach by pressing a button. The cover therefore carries the
 * category beside the title, and an id naming no shelf is refused here rather than written.
 *
 * THE ID IS RANDOM, MADE ONCE AND NEVER DERIVED FROM A TITLE (decision 12b, as
 * a catalog's id is): an id that reads like a title invites editing in a
 * spreadsheet, the one edit that breaks a round trip. A desk's stars, hides, edits and its own order
 * are all keyed by the card id since the engine's item 340, so an id that moved with a retitling
 * would orphan every one of them silently; an id that never follows the title cannot. It is checked
 * against everything already in the draft by freeId.
 *
 * A DUPLICATE IS THE CARD WORD FOR WORD WITH A NEW ID, and it is deliberately NOT retitled. The
 * pinned linter calls two cards sharing a category and a title a duplicate, because the engine
 * derived its old ids from that pair, so the copy arrives with that error already against it and
 * the lint list says so with a Jump to the title - which is the one place the person is going
 * anyway. Appending a word of this program's own to the title would put wording Studio invented
 * inside somebody's catalog, and content is the one thing this program may not write.
 *
 * EACH OF THE THREE ANSWERS WITH THE ONE CARD, NEVER THE LIST: the page places it where the file
 * does (ui/app.js, tookCard), and tests/card-verbs.mjs holds the order the two agree on.
 *
 * A CARD THE INTENTS REACH IS DELETED LIKE ANY OTHER: the link lives on the
 * card, so nothing is left pointing at it, unlike a tag in use.
 */

function cardTitle(draft, card) {
  return String((card.title || {})[primaryOf(draft)] || card.id);
}

async function addCard(dir, shelf, title, body, shape, more) {
  return withDraft(dir, (draft, F) => {
    const primary = primaryOf(draft);
    const words = String(title == null ? "" : title).trim();
    if (!words) throw refuse("a reply needs a title in {LANG}, the catalog's primary language", { LANG: primarySaid(primary) });
    const tid = String(shelf || "");
    if (!(draft.tags || []).some(t => t.id === tid && t.kind === "shelf"))
      throw refuse("no category {ID} in this catalog", { ID: JSON.stringify(tid) });
    /* A CARD MAY BE BORN SHAPED (the Studio batch of 2026-10-12, E2): the New card cover names Steps or Alternatives, so a
       lead says so once, at the start. No shape, "" and "plain" are the card this verb has always made; a word the format
       has not got is refused in saveCard's words, before anything is written. */
    const form = shape == null || shape === "" ? "plain" : String(shape);
    if (REPLY_SHAPES.indexOf(form) < 0) throw refuse("a reply holds one text, alternatives or steps");
    const id = freeId(draft, newCardId());
    /* The key order the importer writes a card in, so that two cards in one file cannot differ
       by the order of their fields alone. */
    const card = { id, shelf: tid };
    card.title = {}; card.title[primary] = words;
    card.bodyShape = form;
    /* THE BODY IS BORN WITH THE CARD WHEN IT IS GIVEN: a card with none is an error the reader
       refuses on, and that refusal also silences the awaiting count (sense pass item 25). On a
       shaped card the text is its first reply, written by repliesBody as the Replies block writes it. */
    const text = String(body == null ? "" : body);
    if (text.trim() && form === "plain") { card.body = {}; card.body[primary] = text; }
    else if (text.trim()) card.body = repliesBody(form, [{ text: { [primary]: text } }]);
    /* A CARD BORN WHOLE (board 992, finding 6 of its review): `more` gives a plain card its other languages' title and
       body and its intents in the same write, so the card a model's situation draft makes is one change in changes.json and one
       Undo takes it away whole; made and then saved, it was two, and one Undo left the card in its first language alone. Each
       is set as saveCard sets it: a language's text as given where it holds any, an intent only where the catalog has it. */
    const m = more && typeof more === "object" ? more : {};
    const others = (k) => Object.keys(m[k] && typeof m[k] === "object" ? m[k] : {}).filter((l) => l !== primary && String(m[k][l] == null ? "" : m[k][l]).trim());
    others("title").forEach((l) => { card.title[l] = String(m.title[l]); });
    if (form === "plain") others("body").forEach((l) => { card.body = card.body || {}; card.body[l] = String(m.body[l]); });
    if (Array.isArray(m.requests)) {
      const want = m.requests.map(String).filter((v, i, a) => a.indexOf(v) === i);
      for (const rid of want) if (!(draft.tags || []).some(t => t.id === rid && t.kind === "request"))
        throw refuse("no scenario {ID} in this catalog", { ID: JSON.stringify(rid) });
      if (want.length) card.requests = want;
    }
    draft.cards = (draft.cards || []).concat([card]);
    return { card, made: true };
  });
}

async function duplicateCard(dir, id) {
  return withDraft(dir, (draft, F) => {
    const cards = draft.cards || [];
    const at = cards.findIndex(c => c.id === id);
    if (at < 0) throw refuse("no reply {ID} in this catalog", { ID: JSON.stringify(id) });
    const copy = JSON.parse(JSON.stringify(cards[at]));
    /* A copy is never born retired; it keeps `commits` and its own outgoing `next` (the same
       reply), and no card gains a link to it (the lead engineer's ruling, board 834). */
    delete copy.retired;
    copy.id = freeId(draft, newCardId());
    /* Beside the card it was made from rather than at the foot of the list: the table is in
       file order, and a copy that landed two hundred rows away would have to be searched for. */
    cards.splice(at + 1, 0, copy);
    draft.cards = cards;
    return { card: copy, from: id, made: true };
  });
}

/* ---- SINCE THE LAST EDITION (board 862): every change to the draft since the last publish ----
 * Studio kept the last change, for the undo bar; it now keeps each one, in changes.json beside project.json: the cards it
 * touched as they were and as they became, and the quick facts, so any one can be undone on its own while what it
 * changed is still as it left it. A save straight after a save of the same card's same fields joins it. A publish starts
 * the list again; a card changed elsewhere (a proposal landed, a file edited by hand) is found against the last edition. */
const COALESCE_MS = 5 * 60 * 1000;
const freshChanges = () => ({ kind: "etiuda-studio-changes", n: 0, list: [] });
/* A READ FOR SHOWING: a list that cannot be read shows as empty (the card is still found against the last edition,
   changesSince). A write never starts from this: changesEdit reads for itself and refuses where the read fails. */
function changesOf(home) {
  try { const j = readJson(path.join(home, CHANGES_FILE)); if (j && Array.isArray(j.list)) return j; } catch { /* none yet */ }
  return freshChanges();
}
/* THE CHANGES LIST IS WRITTEN AS THE DRAFT IS: READ, CHANGED, AND WRITTEN BACK ONLY WHILE IT STILL HOLDS THE BYTES READ
   (src/whole-write.cjs, `was`), asked again on what is there when another Studio's write came between, for as long as the
   draft's own retry (STALE_MS). It was written whole with no compare, so two Studios saving one catalog could lay one
   another's undo history over each other, and a read that failed became an empty list that the write then put over the
   history. Now a list whose read FAILS (a fault of the disk, with a system code) is left
   exactly as it is and nothing is written; a file that is not there yet starts a fresh list; and a list whose bytes ARE read but
   are no list (damaged) is SET ASIDE, never deleted: its bytes are copied beside it under a dated name (changes.set-aside-<time>.json),
   and a new list begins carrying `earlier`, the copy's name and the time, which Changes says in one quiet line (changesSince's
   `note`). Where the copy cannot be made, the list is left as it is and nothing is
   written, as for a failed read, and the same Changes line says the list could not be read. `mutate` changes the list it is given
   and returns false where there is nothing to write. A JOURNAL THAT CANNOT BE WRITTEN NEVER FAILS THE ACT IT RECORDS: the
   draft is already written by then, and the list still finds the card against the last edition (changesSince). Returns
   whether the list was written. */
function changesEdit(home, mutate) {
  const at = path.join(home, CHANGES_FILE);
  const until = Date.now() + STALE_MS;
  let aside = null; /* { raw, name }: the damaged bytes already copied by an earlier turn of this call */
  for (let ceiling = 8; ; ceiling = Math.min(ceiling * 2, STALE_PAUSE_MAX_MS)) {
    let j = null, was = null, damaged = false;
    try {
      let raw = null;
      try { raw = readPatiently(() => fs.readFileSync(at)); } catch (e) { if (!e || e.code !== "ENOENT") throw e; }
      if (raw) {
        was = raw;
        try {
          j = JSON.parse(raw.toString("utf8").replace(/^\uFEFF/, ""));
          if (!j || !Array.isArray(j.list)) damaged = true;
        } catch (e) { if (e && e.code) throw e; damaged = true; }
      } else j = freshChanges();
    } catch { return false; } /* plant:esv-journal-read */
    if (damaged) j = freshChanges();
    if (mutate(j) === false) return false;
    if (damaged) {
      if (!(aside && aside.raw.equals(was))) {
        const name = "changes.earlier-" + new Date().toISOString().replace(/[:.]/g, "-") + ".json";
        try { fs.copyFileSync(at, path.join(home, name), fs.constants.COPYFILE_EXCL); aside = { raw: was, name }; } /* plant:esv-journal-aside */
        catch { return false; }
      }
      j.earlier = { file: aside.name, at: new Date().toISOString() };
    }
    try { writeWhole(at, json(j), was ? { was } : undefined); return true; } /* plant:esv-journal-was */
    catch (e) {
      if (!(e && e.stale) || Date.now() >= until) return false;
      napSync(1 + Math.floor(Math.random() * ceiling));
    }
  }
}
/* The list written whole on purpose: a publish starts it again where nothing was changed after it (journalFrom). False where it
   could not be written: a journal never fails the act it records, and the act's answer says so (`unlisted`). */
const keepChanges = (home, j) => { try { writeWhole(path.join(home, CHANGES_FILE), json(j)); return true; } catch { return false; } };
/* WHAT THE LIST DOES NOT HOLD. Every write of it names the draft it followed (`draft`, the draft's hash), so a change whose entry could
   not be written shows: as a draft that is not the one named, or, once a later change is listed over it, as that entry's `gap`.
   `since`, where given, looks only after that entry. A list written before it named its draft says nothing. A draft another road brought
   (a catalog from another of the person's computers, a newer hand-up) is missing from this list too, and no write failed there. */
function unlistedIn(j, hash, since) {
  return !!(j.draft && j.draft !== hash) || j.list.some(e => e.gap && (since == null || e.n > since));
}
/** What the draft holds, as a hash, whatever the one written in it says: another program can have changed the draft and left that as it was. */
function hashNow(draft, F) {
  const bare = Object.assign({}, draft);
  delete bare.hash; delete bare.sig;
  return F.contentHash(bare);
}
/* A CHANGE STILL STANDING is src/dated.mjs's `standing` since board 982, where a publish dates what it touched. */
const changesCount = async (home) => {
  const F = await Engine.format();
  const same = sameOf(F);
  const j = changesOf(home);
  return j.list.filter((e, i, a) => standing(e, same, i, a)).length;
};
/* The count, and when each reply was last edited (src/dated.mjs editedOf), from one read of the list. The list dates nothing once the
   project has moved to a revision it was not started from, as a publish leaves it out then. The act it answers for is written already,
   so days that cannot be read leave `edits` out and fail nothing: the page keeps the ones it had. */
async function changesAndEdits(home, draft, project) {
  try {
    const F = await Engine.format(), same = sameOf(F), j = changesOf(home), h = await historiesOf(home);
    const ours = j.since == null || (+j.since || 0) === (+(project || {}).rev || 0);
    return { changes: j.list.filter((e, i, a) => standing(e, same, i, a)).length,
      edits: editedOf({ cards: draft.cards, list: ours ? j.list : [], editions: h.newest, F }) };
  } catch { return { changes: await changesCount(home) }; }
}
const copyOf = (x) => (x === undefined ? null : JSON.parse(JSON.stringify(x)));
/* THE REST OF THE CATALOG: its categories, requests, variables, languages and whatever else it holds beside its cards and
   quick facts, read key by key at the top level, so that a change there is a change too (the test architect's read of
   2026-10-07: a category renamed or added after a publish left the page saying the draft was the same as the edition).
   The hash and signature are the engine's, an edition's rev and date are the publish's stamps, evaluation
   is the mark a publish stamps on an edition, and notes is the lead's note for the desks, the edition's own and never the
   draft's (OWN_ON_ROLLBACK), so none is a change.
   A key a side lacks is left out of that side, so an undo can take it off again. */
const NOT_OTHER = new Set(["cards", "facts", "hash", "sig", "rev", "date", "evaluation", "notes"]); /* plant:not-other-notes */
function otherMoved(was, now, same) {
  const keys = Array.from(new Set(Object.keys(was || {}).concat(Object.keys(now || {}))))
    .filter(k => !NOT_OTHER.has(k) && !same((was || {})[k], (now || {})[k])).sort();
  if (!keys.length) return null;
  const pick = (o) => keys.reduce((m, k) => { if (o && k in o) m[k] = copyOf(o[k]); return m; }, {});
  return { keys, was: pick(was), now: pick(now) };
}
/** The fields of a card that differ between two of its states, by the engine's canonical form. Its date is not a field
 *  a person changed: a publish wrote it (board 982). */
function fieldsMoved(was, now, same) {
  const keys = new Set(Object.keys(was || {}).concat(Object.keys(now || {})));
  return Array.from(keys).filter(k => k !== DATE_KEY && !same((was || {})[k], (now || {})[k])).sort();
}
/* THE REPLIES' ORDER, which reaches the desks: the run of the replies both sides hold whose order differs, as it was and as it became,
   or null. The run is cut to where the two orders part, so a move keeps a few ids and never the whole catalog. */
function orderMoved(wasCards, nowCards) {
  const idsOf = (cs) => (cs || []).map((c) => c && c.id).filter((id) => id != null);
  const nowSet = new Set(idsOf(nowCards)), wasSet = new Set(idsOf(wasCards));
  const was = idsOf(wasCards).filter((id) => nowSet.has(id)), now = idsOf(nowCards).filter((id) => wasSet.has(id));
  let a = 0, b = was.length;
  while (a < b && was[a] === now[a]) a++;
  while (b > a && was[b - 1] === now[b - 1]) b--;
  return a < b ? { was: was.slice(a, b), now: now.slice(a, b) } : null;
}
/** The replies named by an entry's `order` put back in the slots they hold now, in the order they had; false where they no longer
 *  stand in the order the entry left. */
function orderBack(cards, order) {
  const at = new Map(order.now.map((id, i) => [id, i])), slots = [];
  cards.forEach((c, i) => { if (c && at.has(c.id)) slots.push(i); });
  if (slots.length !== order.now.length || slots.some((i, k) => cards[i].id !== order.now[k])) return false;
  const byId = new Map(slots.map((i) => [cards[i].id, cards[i]]));
  slots.forEach((i, k) => { cards[i] = byId.get(order.was[k]); });
  return true;
}
/* `when`, where given, is the entry's time: an acceptance's is the review log's, so the publish dates its cards by the acceptance. False
   where the change is not on the list because the list could not be written. */
/* What moved between two states of the draft: the cards as they were and became, the quick facts, the rest and the order; null where
   nothing did. `at`, where given, is the changed card's place. */
function changeOf(before, after, same, at) {
  const was = new Map((before.cards || []).map((c, i) => [c && c.id, { c, i }]));
  const now = new Map((after.cards || []).map((c, i) => [c && c.id, { c, i }]));
  const cards = [];
  was.forEach((x, id) => { const y = now.get(id);
    if (!y) cards.push({ id, at: x.i, was: copyOf(x.c), now: null });
    else if (!same(x.c, y.c)) cards.push({ id, at: at != null ? at : y.i, was: copyOf(x.c), now: copyOf(y.c) }); });
  now.forEach((y, id) => { if (!was.has(id)) cards.push({ id, at: y.i, was: null, now: copyOf(y.c) }); });
  const facts = same(before.facts, after.facts) ? null : { was: copyOf(before.facts), now: copyOf(after.facts) };
  const other = otherMoved(before, after, same);
  const order = orderMoved(before.cards, after.cards);
  return cards.length || facts || other || order ? { cards, facts, other, order } : null;
}
function lineOf(n, at, { cards, facts, other, order }, hash, did, gap) {
  return Object.assign({ n, at, cards, hash }, facts ? { facts } : {}, other ? { other } : {},
    order ? { order } : {}, did ? { did } : {}, gap ? { gap } : {});
}
function journal(home, did, before, after, F, at, when) {
  const same = sameOf(F);
  let change = changeOf(before, after, same, at);
  /* `notes` is no change against an edition (NOT_OTHER), yet a language removed takes the draft's own note with it, and Undo puts it back. */
  if (!same(before.notes, after.notes)) {
    change = change || { cards: [], facts: null, other: null, order: null };
    const o = change.other || { keys: [], was: {}, now: {} };
    const was = Object.assign({}, o.was), now = Object.assign({}, o.now);
    if (before.notes !== undefined) was.notes = copyOf(before.notes);
    if (after.notes !== undefined) now.notes = copyOf(after.notes);
    change.other = { keys: o.keys.concat("notes").sort(), was, now };
  }
  if (!change) return true;
  const { cards, facts, other } = change;
  return changesEdit(home, (j) => {
    const gap = !!(j.draft && before.hash && j.draft !== before.hash);
    const last = j.list[j.list.length - 1], stamp = when || new Date().toISOString();
    if (!did && !facts && !other && last && !last.did && !last.facts && !last.other && cards.length === 1 && last.cards.length === 1
        && last.cards[0].id === cards[0].id && last.hash === before.hash && Date.parse(stamp) - Date.parse(last.at) < COALESCE_MS
        && fieldsMoved(last.cards[0].was, last.cards[0].now, same).join() === fieldsMoved(cards[0].was, cards[0].now, same).join() && !unmarkedYet(home)) {
      last.cards[0].now = cards[0].now; last.at = stamp; last.hash = after.hash;
    } else {
      j.n = (j.n | 0) + 1;
      const entry = lineOf(j.n, stamp, change, after.hash, did, gap);
      /* A later edit makes the field diff refuse, saying the card has changed since. The draft as it
         was before the rollback is what Changes puts back, including after that edit. */
      if (did && did.kind === "rollback") entry.snap = copyOf(before);
      j.list.push(entry);
    }
    j.draft = after.hash;
  });
}
/** The last change taken out of the list, when the undo bar has just put the draft back from it. */
function unjournal(home, hash, now) {
  changesEdit(home, (j) => {
    const last = j.list[j.list.length - 1];
    if (!(last && last.hash === hash)) return false;
    j.list.pop();
    /* a change not listed before the one taken back is still not listed, and the draft named stays the one before it */
    if (!last.gap) j.draft = now;
  });
}
/** The list starts again from a new edition, with the changes made after the one numbered `to`, the last that edition holds. */
function journalFrom(home, rev, to) {
  const later = (j) => j.list.filter((e) => e.n > to);
  if (!later(changesOf(home)).length) return keepChanges(home, { kind: "etiuda-studio-changes", n: 0, list: [], since: rev });
  return changesEdit(home, (j) => { j.list = later(j); j.since = rev; delete j.earlier; }); /* plant:ct-later-listed */
}
/** A publish of this catalog that has not made its last mark: running, or cut off. An edit made now is never one entry with one it published. */
const unmarkedYet = (home) => { if (PUBLISHING.has(home)) return true; try { return typeof projectAt(home).project.publishing === "string"; } catch { return false; } };

/** Every change since the last edition, newest first, with the edition's rev and what the next publish makes. */
async function changesSince(dir) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const draft = readOrRefuse(path.join(home, found.draftName));
  const F = await Engine.format();
  const same = sameOf(F);
  const j = changesOf(home), record = sentRecord(home, found.project), rev = record.rev | 0, eds = sentIn(home), hash = hashNow(draft, F);
  /* Undoing a rollback drops every journal entry after it, and any later change the list does not hold (`unlisted`). The page asks
     before that drop when there is either. A copy, so the count is not written into changes.json. */
  const list = j.list.filter((e, i, a) => standing(e, same, i, a) || noted(e)).map((e) => { /* plant:note-listed */
    if (!(e.did && e.did.kind === "rollback" && e.snap)) return e;
    return Object.assign({ later: j.list.filter((x) => x.n > e.n).length, unlisted: unlistedIn(j, hash, e.n) }, e);
  });
  let base = null;
  if (eds.length) {
    try { base = archivedCatalog(home, eds[eds.length - 1]); } catch { base = null; }
    /* These have no number of their own that lasts, so each carries the print of what it says, and its Undo names it by that. */
    const printed = (e) => Object.assign(e, { print: crypto.createHash("sha256").update(F.canonical({ cards: e.cards.map((c) => ({ id: c.id, was: c.was, now: c.now })), other: e.other || null })).digest("hex").slice(0, 24) });
    const known = new Set();
    list.forEach(e => e.cards.forEach(c => known.add(c.id)));
    const was = new Map(((base && base.cards) || []).map((c, i) => [c && c.id, { c, i }]));
    const elsewhere = [];
    (draft.cards || []).forEach((c, i) => { if (!c || known.has(c.id)) return; const w = was.get(c.id);
      if (!w) elsewhere.push({ id: c.id, at: i, was: null, now: copyOf(c) });
      else if (!sameReply(same, w.c, c)) elsewhere.push({ id: c.id, at: i, was: copyOf(w.c), now: copyOf(c) }); });
    const ids = new Set((draft.cards || []).map(c => c && c.id));
    was.forEach((w, id) => { if (!ids.has(id) && !known.has(id)) elsewhere.push({ id, at: w.i, was: copyOf(w.c), now: null }); });
    elsewhere.forEach((c, i) => list.unshift(printed({ n: -(i + 1), at: found.project.edited || "", cards: [c], hash: "", elsewhere: true })));
    /* and the rest of the catalog against the edition, where no change listed already holds the key: one line */
    const held = new Set();
    list.forEach(e => e.other && e.other.keys.forEach(k => held.add(k)));
    const rest = base ? otherMoved(base, draft, same) : null;
    const keys = rest ? rest.keys.filter(k => !held.has(k)) : [];
    if (keys.length) list.unshift(printed({ n: -(elsewhere.length + 1), at: found.project.edited || "", cards: [], hash: "", elsewhere: true,
      other: otherMoved(keys.reduce((m, k) => { if (k in base) m[k] = base[k]; return m; }, {}),
        keys.reduce((m, k) => { if (k in draft) m[k] = draft[k]; return m; }, {}), same) }));
  }
  /* What the Publish window's rows are read against (ui/app.js prRows): only a difference from the last revision reaches the team.
     A restore's entry ends every earlier one, so after it the rows come from the comparison itself (`net`). */
  const differs = base ? differsFrom(base, draft, same) : null;
  const net = base && list.some(e => e.did && e.did.kind === "rollback") ? netChange(base, draft, differs, same) : null;
  return { rev, next: revAhead(home, found.project, {}).rev, published: record.published || null, list: list.slice().reverse(), n: j.n | 0, note: changesNote(home) || (unlistedIn(j, hash) ? { kind: "unlisted" } : null),
    ...(differs ? { differs } : {}), ...(net ? { net } : {}) };
}
/** What differs between the last revision `base` and the draft, by the Publishing strip's rule for replies: ids of replies and of
 *  categories and scenarios, the kinds whose order moved, the other keys, and whether the quick facts and the replies' order moved. */
function differsFrom(base, draft, same) {
  const byId = (xs) => new Map((xs || []).filter(x => x && x.id != null).map(x => [x.id, x]));
  const was = byId(base.cards), now = byId(draft.cards), tagsWas = byId(base.tags), tagsNow = byId(draft.tags);
  const either = (a, b) => Array.from(new Set([...a.keys(), ...b.keys()]));
  const order = (a, b, kind) => [...a.values()].filter(t => t.kind === kind && b.has(t.id)).map(t => t.id).join("\n");
  const other = otherMoved(base, draft, same);
  const cards = either(was, now).filter(id => { const w = was.get(id), c = now.get(id); return (liveCard(w) || liveCard(c)) && !(w && c && sameReply(same, w, c)); });
  /* Of a reply both hold, the parts that differ: a field, and for its words a language (`title.en`). */
  const parts = {};
  cards.forEach((id) => {
    if (!was.get(id) || !now.get(id)) return;
    const w = nextOnce([was.get(id)])[0], c = nextOnce([now.get(id)])[0];
    parts[id] = fieldsMoved(w, c, same).flatMap((f) => (/^(title|body|note)$/.test(f)
      ? Object.keys(Object.assign({}, w[f], c[f])).filter((l) => !same((w[f] || {})[l], (c[f] || {})[l])).map((l) => f + "." + l) : [f]));
  });
  return {
    cards, parts,
    tags: either(tagsWas, tagsNow).filter(id => !same(tagsWas.get(id), tagsNow.get(id))),
    orders: ["request", "shelf"].filter(kind => order(tagsWas, tagsNow, kind) !== order(tagsNow, tagsWas, kind)),
    keys: other ? other.keys : [], facts: !same(base.facts, draft.facts), order: !!orderMoved(base.cards, draft.cards),
  };
}
/** The comparison as one change, in the shape of a listed one. */
function netChange(base, draft, differs, same) {
  const c = changeOf(base, draft, same) || { cards: [], facts: null, other: null, order: null };
  return { cards: c.cards.filter(x => differs.cards.indexOf(x.id) >= 0), facts: c.facts, other: c.other, order: c.order };
}
/** WHAT THE CHANGES SCREEN SAYS ABOUT THE LIST ITSELF, once, quietly: null while all is well, or where changes are missing from a list that
 *  reads (changesSince's own `unlisted`); `set-aside` where a damaged list was copied
 *  aside and a new one begun (the copy's name and when), `unread` where the list on disk cannot be read and was left as it is, which is
 *  also where a damaged one could not be copied aside (changesEdit). A publish starts the list again and the note goes with the old one. */
function changesNote(home) {
  const at = path.join(home, CHANGES_FILE);
  let raw = null;
  try { raw = readPatiently(() => fs.readFileSync(at)); }
  catch (e) { return e && e.code === "ENOENT" ? null : { kind: "unread", file: at }; }
  let j = null;
  try { j = JSON.parse(raw.toString("utf8").replace(/^\uFEFF/, "")); } catch { return { kind: "unread", file: at }; }
  if (!j || !Array.isArray(j.list)) return { kind: "unread", file: at };
  const e = j.earlier;
  return e && typeof e.file === "string" ? { kind: "set-aside", file: path.join(home, path.basename(e.file)), at: String(e.at || "") } : null;
}

/** The catalog's project.json as it stands now, or null where the folder holds none. */
function projectNow(home) { const f = projectAt(home); return f ? f.project : null; }
/** One change undone on its own, one place of a replace, or ("order") the change's order of replies alone: refused where what it changed has changed since. `sure` is the person's yes to
 *  a rollback's Undo dropping the changes made after it, {later, unlisted} as they were counted for them: with more there than that, or none
 *  given, the answer is refused as "later" with the count, and nothing is written. `print` names a change found against the edition alone, as it
 *  was shown: its number is only its place in that one reading. */
async function undoChange(dir, n, spot, sure, print) {
  const home = path.resolve(dir);
  const listed = await changesSince(home);
  const e = listed.list.find(x => (+n < 0 ? x.elsewhere && x.print === print : x.n === +n)); /* plant:es-undo-shown */
  if (!e && +n < 0) throw refuse("the catalog has changed there since, so this change can no longer be undone on its own");
  if (!e) throw refuse("Studio no longer holds this change, so it cannot be undone");
  const orderOnly = spot === "order" && !!e.order; /* plant:undo-order */
  const one = !orderOnly && spot != null && e.did && Array.isArray(e.did.spots) ? e.did.spots[+spot] : null;
  if (!orderOnly && spot != null && (!one || one.undone)) throw refuse("this place is no longer in the change, so it cannot be undone");
  /* The rollback keeps the whole pre-restore draft. A later edit does not close this way back:
     the field diff would refuse, and the draft comes back as it was, later edits included in
     that return only as what is left behind. Entries from before the rollback stand again.
     What sits after this one is counted here, under the draft's own compare, so a change another Studio made since is never dropped
     unsaid. */
  const rawRoll = changesOf(home).list.find(x => x.n === e.n);
  if (!one && !orderOnly && rawRoll && rawRoll.snap && rawRoll.did && rawRoll.did.kind === "rollback") {
    const out = await withDraft(home, (draft, F) => {
      const j = changesOf(home), later = j.list.filter((x) => x.n > rawRoll.n).length, unlisted = unlistedIn(j, hashNow(draft, F), rawRoll.n), yes = sure || {};
      if (later > (yes.later | 0) || (unlisted && !yes.unlisted)) return { refused: "later", later, unlisted }; /* plant:cl-undo-unlisted */
      Object.keys(draft).forEach((k) => { delete draft[k]; });
      Object.assign(draft, copyOf(rawRoll.snap));
      return { undone: e.n };
    }, { journal: false, from: rawRoll.did.from });
    if (out.refused) return out;
    if (!changesEdit(home, (j) => { j.list = j.list.filter((x) => x.n < rawRoll.n); if (!rawRoll.gap) j.draft = out.hash; })) out.unlisted = true;
    const found = projectAt(home);
    const back = readOrRefuse(path.join(home, found.draftName));
    return Object.assign(out, { draft: back, ...(await changesAndEdits(home, back, found.project)),
      likely: likelyAll(back, found.project.notPromises) });
  }
  const SINCE = "the reply has changed since, so this change can no longer be undone on its own";
  const was = projectNow(home);
  let after = null, rawDraft = "";
  const out = await withDraft(home, (draft, F) => {
    const same = sameOf(F);
    const cards = draft.cards || (draft.cards = []);
    rawDraft = hashNow(draft, F);
    if (orderOnly) {
      if (!orderBack(cards, e.order)) throw refuse("the catalog has changed there since, so this change can no longer be undone on its own");
      return { undone: e.n };
    }
    if (one) {
      const card = one.id ? cards.find(c => c.id === one.id) : null;
      const text = one.id ? String(((card || {})[one.field] || {})[one.lang] || "") : String(draft.facts || "");
      const to = String(e.did.to);
      /* A REPLACEMENT OF NOTHING LEAVES NOTHING TO FIND AT THE PLACE: the slice below is "" wherever it is looked at, so it cannot say
         the place still stands, and a field rewritten since got the old words put into the middle of it (the editing review of
         2026-11-22: "the  sat" rewritten to "hello there" undid to "hellcato there"). Such a place is undone only while the field is
         still the text this change left, which the journal kept; once it is not, the place has changed. */
      const kept = one.id ? ((e.cards.find(c => c.id === one.id) || {}).now || {})[one.field] : null;
      const leftText = one.id ? String((kept || {})[one.lang] || "") : String(e.facts && e.facts.now != null ? e.facts.now : "");
      const emptyMoved = to === "" && text !== leftText;
      if ((one.id && !card) || emptyMoved /* plant:esv-spot-empty */ || text.slice(one.at, one.at + to.length) !== to)
        throw refuse("this place has changed since, so it can no longer be undone on its own");
      const next = text.slice(0, one.at) + one.was + text.slice(one.at + to.length);
      if (one.id) { card[one.field] = Object.assign({}, card[one.field]); card[one.field][one.lang] = next; after = card; }
      else { draft.facts = next; after = next; }
      return { undone: e.n, spot: +spot };
    }
    for (const c of e.cards) {
      const i = cards.findIndex(x => x.id === c.id);
      if (c.now === null) { if (i >= 0) throw refuse(SINCE); continue; }
      if (i < 0 || (c.was === null ? !same(cards[i], c.now)
        : fieldsMoved(c.was, c.now, same).some(k => !same(cards[i][k], c.now[k])))) throw refuse(SINCE);
    }
    if (e.facts && !same(draft.facts, e.facts.now)) throw refuse("the quick facts have changed since, so this change can no longer be undone on its own");
    if (e.other && e.other.keys.some(k => !same(draft[k], e.other.now[k])))
      throw refuse("the catalog has changed there since, so this change can no longer be undone on its own");
    if (e.order && !orderBack(cards.slice(), e.order))
      throw refuse("the catalog has changed there since, so this change can no longer be undone on its own");
    const tagsWere = draft.tags || [];
    const made = new Set();
    e.cards.slice().sort((a, b) => a.at - b.at).forEach((c) => {
      const i = cards.findIndex(x => x.id === c.id);
      if (c.now === null) cards.splice(Math.min(c.at, cards.length), 0, copyOf(c.was));
      else if (c.was === null) { cards.splice(i, 1); made.add(c.id); }
      else fieldsMoved(c.was, c.now, same).forEach((k) => { if (c.was[k] === undefined) delete cards[i][k]; else cards[i][k] = copyOf(c.was[k]); });
    });
    /* a reply this change made leaves no link to it behind, as a delete leaves none */
    if (made.size) dropLinksTo(draft, made);
    if (e.order) orderBack(cards, e.order);
    if (e.facts) { if (e.facts.was == null) delete draft.facts; else draft.facts = e.facts.was; }
    if (e.other) e.other.keys.forEach((k) => { if (k in e.other.was) draft[k] = copyOf(e.other.was[k]); else delete draft[k]; });
    /* a category this change made, with cards in it since, stays: the cards would name a category the draft lacks */
    const kept = new Set((draft.tags || []).map(t => t && t.id));
    if (tagsWere.some(t => t && !kept.has(t.id) && cardsUsing(draft, t).length))
      throw refuse("a reply is in a category this change made, so the change can no longer be undone on its own");
    /* Nor is a reply put back under a category, or onto a scenario, deleted since. */
    e.cards.forEach((c) => {
      const back = c.was && cards.find((x) => x.id === c.id), now = c.now || {};
      if (!back) return;
      if (back.shelf && back.shelf !== now.shelf && !kept.has(back.shelf))
        throw refuse("The category these replies were in has been deleted, so this change can no longer be undone on its own.");
      if ((back.requests || []).some((id) => (now.requests || []).indexOf(id) < 0 && !kept.has(id)))
        throw refuse("The scenario taken off this reply has been deleted, so this change can no longer be undone on its own.");
      /* Nor is a link put back to a reply deleted since; one the list holds now, gone or not, was no part of this. */
      const held = new Set(linksOf(now).map((x) => x.to)); /* plant:nr-undo-gone */
      if (!same(linksOf(c.was), linksOf(now)) && linksOf(back).some((x) => !held.has(x.to) && !cards.some((y) => y.id === x.to)))
        throw refuse("The next reply taken off this reply has been deleted, so this change can no longer be undone on its own.");
    });
    return { undone: e.n };
  }, { journal: false, undo: true });
  if (out.refused) return out;
  let held = true; /* a change found against the edition alone has no entry to take out, and the list only follows the draft */
  if (!changesEdit(home, (j) => {
    const k = j.list.findIndex(x => x.n === e.n), follows = j.draft === rawDraft;
    if (follows) j.draft = out.hash; /* a change missing before this Undo is still missing after it */
    if (k < 0) { held = follows; return follows ? undefined : false; }
    if (one) {
      const kept = j.list[k], s = kept.did.spots, to = String(kept.did.to);
      s[+spot].undone = true;
      s.forEach((x) => { if (x !== s[+spot] && !x.undone && x.id === one.id && x.field === one.field && x.lang === one.lang && x.at > one.at)
        x.at += String(one.was).length - to.length; });
      const c = one.id ? kept.cards.find(x => x.id === one.id) : null;
      /* Only this place goes back into what the replace left: the field, or the quick facts, as it stands now may hold typing
         made since, and the card's other fields as they stand now are not what the replace left either; the whole undo would
         put either back. A place whose text moved is refused above, so one.at still points into what the replace left. */
      const left = c ? Object.assign({}, (c.now || {})[one.field]) : null;
      if (left) left[one.lang] = String(left[one.lang] || "").slice(0, one.at) + one.was + String(left[one.lang] || "").slice(one.at + to.length); /* plant:esv-spot-splice */
      if (c) c.now = Object.assign({}, c.now, { [one.field]: left }); /* plant:esv-spot-field */
      if (!one.id && kept.facts) kept.facts.now = String(kept.facts.now || "").slice(0, one.at) + one.was + String(kept.facts.now || "").slice(one.at + to.length); /* plant:esv-spot-facts */
      kept.hash = out.hash;
    } else if (orderOnly) {
      delete j.list[k].order; j.list[k].hash = out.hash; /* the change stays listed for what else it did */
    } else {
      /* a change missing from before the one undone is still missing: the next entry says so, or the draft named stays another than this one */
      const [gone] = j.list.splice(k, 1);
      if (gone.gap) { if (j.list[k]) j.list[k].gap = true; else j.draft = rawDraft; } /* plant:es-gap-kept */
    }
  }) && held) out.unlisted = true;
  if (!one && !orderOnly && e.did && e.did.names) namesKeep(home);
  const found = projectAt(home);
  /* The practice catalog's one edit undone: it is untouched again (see editedStamp), unless the draft holds a change its list could not take. */
  const whole = !unlistedIn(changesOf(home), out.hash); /* plant:es-sample-edited */
  const left = await changesCount(home);
  if (was && was.editedFirst && !was.editedOther && was.edited && !editionsIn(home).length && left === 0 && whole)
    stampProject(home, found.project, untouchedAgain, { still: true });
  const back = readOrRefuse(path.join(home, found.draftName));
  return Object.assign(out, { draft: back, ...(await changesAndEdits(home, back, found.project)), likely: likelyAll(back, found.project.notPromises) });
}

/* The last delete per project, kept here and not in the page: the card, its place and the draft's
   hash as the delete left it. Undo is offered only while that hash is still the draft's. */
const GONE = new Map();
/* An Undo no second press can mend, the catalog changed since or nothing remembered: `said.why` tells the page to take its offer away.
   Any other fault, a busy disk above all, leaves what is remembered here as it was, so the offer stands. */
const undoOver = (e) => { e.said.why = "undo-over"; return e; }; /* plant:es-undo-over-said */

async function deleteCard(dir, id) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const draft = readOrRefuse(path.join(home, found.draftName));
  const card = (draft.cards || []).find(c => c.id === id);
  if (!card) throw refuse("no reply {ID} in this catalog", { ID: JSON.stringify(id) });
  const published = (await historiesOf(home)).have;
  if (published.has(String(id))) {
    throw refuse("reply {ID} has already been published, so it can only be retired, not deleted", { ID: JSON.stringify(id) }); /* plant:del-pub-refuse */
  }
  let gone = null;
  const out = await withDraft(dir, (draft) => {
    const cards = draft.cards || [];
    const at = cards.findIndex(c => c.id === id);
    if (at < 0) throw refuse("no reply {ID} in this catalog", { ID: JSON.stringify(id) });
    const card = cards[at];
    gone = { card, at, title: cardTitle(draft, card) };
    cards.splice(at, 1);
    draft.cards = cards;
    gone.links = dropLinksTo(draft, new Set([id]));
    /* The page's copy of each card that lost a link follows the file (ui/app.js, tookCard), as its Undo's does. */
    const unlinked = gone.links.map((was) => {
      const now = cards.find(c => c.id === was.id);
      return { id: was.id, next: now && now.next ? now.next : null };
    });
    return { card: { id: card.id }, deleted: true, title: gone.title, undoable: true, unlinked };
  });
  GONE.set(home, { card: gone.card, at: gone.at, links: gone.links, hash: out.hash });
  return out;
}

/** The deleted card back at its place with its id; refused once anything else has changed the draft. */
async function undoDelete(dir) {
  const home = path.resolve(dir);
  const gone = GONE.get(home);
  if (!gone) throw undoOver(refuse("Studio no longer remembers the deleted reply, so the deletion cannot be undone"));
  const out = await withDraft(dir, (draft, F) => {
    if (hashNow(draft, F) !== gone.hash) { /* plant:es-undo-outside */
      GONE.delete(home);
      throw undoOver(refuse("the catalog has changed since the reply was deleted, so the deletion can no longer be undone"));
    }
    const cards = draft.cards || [];
    cards.splice(Math.min(gone.at, cards.length), 0, gone.card);
    /* The cards that lost a link to it are put back as they were. The draft is the one the delete left (the
       hash above), so each is still there under its id. */
    gone.links.forEach((was) => {
      const i = cards.findIndex(c => c.id === was.id);
      if (i >= 0) cards[i] = was;
    });
    draft.cards = cards;
    return { card: gone.card, at: Math.min(gone.at, cards.length - 1), undone: true,
             title: cardTitle(draft, gone.card),
             relinked: gone.links.map(was => ({ id: was.id, next: was.next || null })) };
  }, { journal: false });
  GONE.delete(home);
  unjournal(home, gone.hash, out.hash);
  /* the count read after the entry has left the list, never inside withDraft before it */
  let back = null, project = null;
  try { const found = projectAt(home); project = found.project; back = readOrRefuse(path.join(home, found.draftName)); } catch { back = null; }
  return Object.assign(out, back ? await changesAndEdits(home, back, project) : { changes: await changesCount(home) });
}

/* ---- retiring a card and restoring it (board 834, step 6, C07) ----
 * A retired card is the card with `retired: true`, and nothing else about it changes. The flag is
 * `true` or absent, never `false`, which the engine's reader refuses (tests/format-pass.mjs fp3b). */
async function flagCard(dir, id, on) {
  const home = path.resolve(dir);
  if (on) {
    const found = projectAt(home);
    if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
    const draft = readOrRefuse(path.join(home, found.draftName));
    const card = (draft.cards || []).find(c => c.id === id);
    if (!card) throw refuse("no reply {ID} in this catalog", { ID: JSON.stringify(id) });
    const published = (await historiesOf(home)).have;
    if (!published.has(String(id))) {
      throw refuse("reply {ID} has never been published, so it can only be deleted, not retired", { ID: JSON.stringify(id) }); /* plant:ret-unpub-refuse */
    }
  }
  return withDraft(dir, (draft) => {
    const card = (draft.cards || []).find(c => c.id === id);
    if (!card) throw refuse("no reply {ID} in this catalog", { ID: JSON.stringify(id) });
    if (on) card.retired = true; else delete card.retired;
    return { card, changed: true };
  });
}
const retireCard = (dir, id) => flagCard(dir, id, true);
const restoreCard = (dir, id) => flagCard(dir, id, false);

/* ---- find and replace, the acts on several cards, and the export (board 834, step 10, C09) ----
 * Every act here is ONE change to the draft, and the answer carries the whole draft so the page takes it as it
 * stands. Undo is a snapshot: the draft as it was and the hash this change left, honoured only while the draft
 * still has that hash (the same guard as undoDelete's), so one press puts back everything the act did.
 * The text and the rules of a place are src/bulk.mjs's. */
const UNDO = new Map();

/* THE OLD NAME OF THE ADDRESS. The pinned desk fills a bare {PAX} exactly as {NAME_VOCATIVE}, under a catalog variable of either
 * name. An inline form picks its words by the rules of the variable of its own name, else Etiuda's own, so it is renamed only
 * where those rules' conditions are the same before and after; a place holding one that is not keeps every {PAX} it has and is
 * counted. Where the catalog defines both names with different rules nothing is renamed. Places: a card's titles, bodies and
 * reply blocks, the quick facts, the variables' words. Answers the change as a replace, or null where there is none. */
const PAX_TOKEN = /\{PAX(?=[:}])/g;
const RULE_WHENS = (d) => JSON.stringify((d && Array.isArray(d.rules) ? d.rules : []).map((r) => (r && r.when) || null));
const BUILTIN_WHENS = JSON.stringify([[]]);
function paxRename(draft) {
  const list = draft.variables && Array.isArray(draft.variables.list) ? draft.variables.list : [];
  const pax = list.find((d) => d && d.name === "PAX"), voc = list.find((d) => d && d.name === "NAME_VOCATIVE");
  /* Every string a place holds, as [holder, key] pairs, so one walk both reads and writes. */
  const places = [];
  const strings = (o, out) => { if (o && typeof o === "object") Object.keys(o).forEach((k) => { if (typeof o[k] === "string") out.push([o, k]); }); return out; };
  (draft.cards || []).forEach((c) => {
    if (!c || typeof c !== "object") return;
    const at = strings(c.title, strings(c.body, []));
    (c.replies && Array.isArray(c.replies.blocks) ? c.replies.blocks : []).forEach((b) => { if (b) strings(b.text, at); });
    places.push({ kind: "card", at });
  });
  if (typeof draft.facts === "string") places.push({ kind: "facts", at: [[draft, "facts"]] });
  list.forEach((d) => { if (d && d !== pax) places.push({ kind: "var", at: (Array.isArray(d.rules) ? d.rules : []).reduce((out, r) => strings(r && r.write, out), []) }); });
  if (pax) places.push({ kind: "var", self: true, at: (Array.isArray(pax.rules) ? pax.rules : []).reduce((out, r) => strings(r && r.write, out), []) });
  const holds = (pl, re) => pl.at.some(([o, k]) => re.test(o[k]));
  const said = { kind: "replace", names: true, find: "{PAX}", to: "{NAME_VOCATIVE}" };
  /* Nothing renamed: the places that keep {PAX}, the variable PAX counted as one; null where there are none. */
  const none = () => {
    const kept = places.filter((pl) => holds(pl, /\{PAX(?=[:}])/)).length + (pax ? 1 : 0);
    return kept ? Object.assign({ places: 0, cards: 0, facts: 0, vars: 0, kept }, said) : null;
  };
  if (pax && voc && JSON.stringify(pax.rules) !== JSON.stringify(voc.rules)) return none();
  /* The variable PAX becomes NAME_VOCATIVE unless that would give an inline {NAME_VOCATIVE:...} other rules to pick by; then
     nothing in the catalog is renamed, since a bare {NAME_VOCATIVE} would be filled by a variable the page lists as PAX. */
  const renameVar = !!pax && (!!voc || RULE_WHENS(pax) === BUILTIN_WHENS || !places.some((pl) => holds(pl, /\{NAME_VOCATIVE:/))); /* plant:pax-inline-voc */
  if (pax && !renameVar) return none(); /* plant:pax-var-whole */
  const inlineSafe = pax ? true : (!voc || RULE_WHENS(voc) === BUILTIN_WHENS); /* plant:pax-inline-safe */
  let n = 0, cards = 0, vars = 0, kept = 0, facts = 0;
  places.forEach((pl) => {
    if (!holds(pl, /\{PAX(?=[:}])/)) return;
    if (!inlineSafe && holds(pl, /\{PAX:/)) { kept++; return; }
    pl.at.forEach(([o, k]) => { o[k] = o[k].replace(PAX_TOKEN, () => { n++; return "{NAME_VOCATIVE"; }); });
    if (pl.kind === "card") cards++; else if (pl.kind === "facts") facts = 1; else if (!pl.self) vars++;
  });
  if (renameVar) {
    if (voc) draft.variables.list = list.filter((d) => d !== pax); else pax.name = "NAME_VOCATIVE";
    n++; vars++;
  }
  if (!n) return kept ? Object.assign({ places: 0, cards: 0, facts: 0, vars: 0, kept }, said) : null;
  return Object.assign({ places: n, cards, facts, vars, kept }, said);
}
/* THE SCENARIO TOKENS' FORMER SPELLINGS, renamed as the pinned engine's converter renames them (tools/catalog-v2/v1-to-v2.mjs):
 * {INTENT} and {TOPIC} with their inline forms, and {Z} as z in Polish and deleted elsewhere (zCut). Only where a desk fills a token
 * or writes the words into a reply: a card's body and reply blocks, the variables' words and a scenario's forms; a title, the quick
 * facts and a doubled brace, {{Z}}, are left as written.
 * No desk reads one, so nothing is kept and an Undo is not remembered. Answers the change as a replace naming each rename made, or
 * null where there is none. */
const SCENARIO_OLD = /\{(Z|INTENT|TOPIC)(:[^{}]*)?\}/g;
/** Where a {Z} at [at, end) of `s` is deleted outside Polish: [from, to, written in its place]. It goes with one space beside it, the
 *  one after where both sides are space; what had space between keeps one, and a mark that closes a sentence takes none before it.
 *  ui/app.js mlZCut is the page's copy. */
const ZCUT_SP = /[ \t]/, ZCUT_HUG = /[.,;:!?)\]}»”"'…\r\n]/;
function zCut(s, at, end) {
  const prev = s.charAt(at - 1), next = s.charAt(end), edge = !prev || prev === "\n" || prev === "\r";
  if (ZCUT_SP.test(next)) return edge || ZCUT_SP.test(prev) ? [at, end + 1, ""] : [at, end, ""];
  if (ZCUT_SP.test(prev)) return !next || ZCUT_HUG.test(next) ? [at - 1, end, ""] : [at, end, ""]; /* plant:open-z-space */
  return edge || !next || ZCUT_HUG.test(next) ? [at, end, ""] : [at, end, " "];
}
function scenarioRename(draft) {
  const places = [];
  const strings = (o, out) => { if (o && typeof o === "object") Object.keys(o).forEach((k) => { if (typeof o[k] === "string") out.push([o, k, k]); }); return out; };
  (draft.cards || []).forEach((c) => {
    if (!c || typeof c !== "object") return;
    const at = strings(c.body, []);
    (c.replies && Array.isArray(c.replies.blocks) ? c.replies.blocks : []).forEach((b) => { if (b) strings(b.text, at); });
    places.push({ kind: "card", at });
  });
  const list = draft.variables && Array.isArray(draft.variables.list) ? draft.variables.list : [];
  list.forEach((d) => { if (d) places.push({ kind: "var", at: (Array.isArray(d.rules) ? d.rules : []).reduce((out, r) => strings(r && r.write, out), []) }); });
  (draft.tags || []).forEach((t) => { if (t && t.kind === "request") places.push({ kind: "scenario", at: ["clause", "topic", "action"].reduce((out, f) => strings(t[f], out), []) }); }); /* plant:open-scenario-forms */
  const made = new Map();
  const did = (find, to) => made.set(find + ">" + to, [find, to]);
  /* A reply's marker line, [alt:label], is no copyable text: its label is left as written, for Checks to name (rename review 10). */
  const MARK = Engine.bodyRules().V2_MARKER_RE;
  const onMarker = (s, at) => { const a = s.lastIndexOf("\n", at - 1) + 1, e = s.indexOf("\n", at); return MARK.test(s.slice(a, e < 0 ? s.length : e).trim()); };
  let n = 0, cards = 0, vars = 0, scenarios = 0;
  places.forEach((pl) => {
    let hit = false;
    pl.at.forEach(([o, k, code]) => {
      const s = o[k];
      let out = "", read = 0, m;
      SCENARIO_OLD.lastIndex = 0;
      while ((m = SCENARIO_OLD.exec(s)) !== null) {
        const at = m.index, end = at + m[0].length;
        if ((s.charAt(at - 1) === "{" && s.charAt(end) === "}") || (m[1] === "Z" && m[2] != null) || at < read) continue; /* plant:open-paired */
        if (pl.kind === "card" && onMarker(s, at)) continue; /* plant:open-label-kept */
        let from = at, to = end, put;
        if (m[1] !== "Z") {
          put = (m[1] === "INTENT" ? "{SCENARIO_INSTRUMENTAL" : "{SCENARIO_NOMINATIVE") + (m[2] || "") + "}";
          did("{" + m[1] + "}", m[1] === "INTENT" ? "{SCENARIO_INSTRUMENTAL}" : "{SCENARIO_NOMINATIVE}");
        } else if (code === "pl") { put = "z"; did("{Z}", "z"); }
        else { [from, to, put] = zCut(s, at, end); did("{Z}", ""); } /* plant:open-z-outside-polish */
        out += s.slice(read, Math.max(read, from)) + put;
        read = to; n++; hit = true;
      }
      o[k] = out + s.slice(read);
    });
    if (hit) { if (pl.kind === "card") cards++; else if (pl.kind === "scenario") scenarios++; else vars++; }
  });
  if (!n) return null;
  const order = ["{INTENT}>{SCENARIO_INSTRUMENTAL}", "{TOPIC}>{SCENARIO_NOMINATIVE}", "{Z}>z", "{Z}>"];
  const pairs = order.filter((k) => made.has(k)).map((k) => made.get(k));
  return { kind: "replace", find: pairs[0][0], to: pairs[0][1], pairs, places: n, cards, facts: 0, vars, scenarios };
}

/* An Undo of that rename, from the undo bar or from the publish window's list, is kept with the catalog (namesKept): it is not renamed again.
   namesSaid: a {PAX} left in place has been said on Changes. */
function namesKeep(home, key, o) {
  const k = key || "namesKept", found = projectAt(home);
  if (found && !(found.project || {})[k]) writeProject(home, Object.assign({}, found.project, { draft: found.draftName, [k]: true }), o);
}

/** Every reply, scenario and category a draft holds, by id. */
const entriesOf = (draft) => (draft.cards || []).concat(draft.tags || []).map((x) => x.id).concat(variablesOf(draft).map((d) => d && d.name).filter(Boolean));
/* `restores` is what this change took out, by id or by a variable's name, read from the draft on disk: the entries its Undo brings back. `n` is the change's own
   number on the list of changes (undoChange), left out where the list could not be written. */
async function changeMany(dir, act, o) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  const was = {};
  let kept = null, had = [];
  const out = await withDraft(dir, (draft, F) => {
    kept = draft; had = entriesOf(draft);
    return act(draft, F);
  }, { seen: was, from: o ? o.from : undefined, still: !!(o && o.still) });
  if (out.refused) return out;
  UNDO.set(home, { raw: was.raw, file: found.draftName, hash: out.hash, from: o ? o.was : undefined });
  const now = new Set(entriesOf(kept)), last = changesOf(home).list.slice(-1)[0];
  if (last && last.hash === out.hash && last.did) out.n = last.n;
  return Object.assign(out, { draft: kept, undoable: true, restores: had.filter((id) => !now.has(id)), likely: likelyAll(kept, found.project.notPromises) });
}

function draftOn(dir) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  return readOrRefuse(path.join(home, found.draftName));
}

const NO_CARD = "no reply {ID} in this catalog";
function knownCards(draft, ids) {
  const list = (Array.isArray(ids) ? ids : []).map(String);
  const miss = unknownIds(draft, list)[0];
  if (miss !== undefined) throw refuse(NO_CARD, { ID: JSON.stringify(miss) });
  return list;
}

/** A found row's print: its places and the whole text of each field that holds one, so a replace can tell the row it was shown. */
function rowPrint(draft, r) {
  const card = r.kind === "facts" ? null : draft.cards.find((c) => c.id === r.id), texts = {};
  r.places.forEach((p) => { texts[p.field + "\n" + p.lang] = card ? card[p.field][p.lang] : draft.facts; });
  return sha256Text(JSON.stringify([texts, r.places.map((p) => [p.field, p.lang, p.start, p.end])]));
}
/** The places the typed text has in the draft on disk, row by row, each row with its print: a read, nothing is written. */
async function findPlaces(dir, opts) {
  const o = opts || {};
  const draft = draftOn(dir), r = findRows(draft, o);
  return { places: r.places, rows: r.rows.map(x => ({ key: x.key, kind: x.kind, id: x.id, title: x.title,
    retired: x.retired, print: rowPrint(draft, x), places: x.places.map(p => ({ field: p.field, lang: p.lang, pre: p.pre, hit: p.hit,
      post: p.post, preCut: p.preCut, postCut: p.postCut })) })) };
}

/** Replaces in the rows named, as one change. `opts.prints`, by row, is what the person was shown (findPlaces): where any row named is no
 *  longer that, nothing is written and the answer is refused as "changed". */
function replacePlaces(dir, opts, keys) {
  const o = opts || {};
  return changeMany(dir, (draft) => {
    const want = new Set((keys || []).map(String)), to = String(o.replace == null ? "" : o.replace), spots = [];
    const rows = findRows(draft, o).rows.filter(r => want.has(r.key));
    if (o.prints && (rows.length !== want.size || rows.some((r) => rowPrint(draft, r) !== o.prints[r.key]))) return { refused: "changed" }; /* plant:rp-prints */
    rows.forEach((r) => {
      const by = new Map();
      r.places.forEach((p) => { const k = p.field + "\n" + p.lang; if (!by.has(k)) by.set(k, []); by.get(k).push(p); });
      by.forEach((ps) => {
        let shift = 0;
        ps.slice().sort((a, b) => a.start - b.start).forEach((p) => {
          spots.push({ id: r.kind === "facts" ? "" : r.id, field: p.field, lang: p.lang, at: p.start + shift, was: p.hit,
            pre: p.pre, post: p.post, preCut: p.preCut, postCut: p.postCut });
          shift += to.length - (p.end - p.start);
        });
      });
    });
    const r = replaceRows(draft, o, keys);
    if (!r.places) return { refused: "no places" };
    return { did: { kind: "replace", places: r.places, cards: r.cards, facts: r.facts, find: String(o.find == null ? "" : o.find),
      to, spots } };
  });
}

async function retireCards(dir, ids) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const draft = readOrRefuse(path.join(home, found.draftName));
  const list = knownCards(draft, ids);
  const published = (await historiesOf(home)).have;
  const unpub = list.find(id => !published.has(String(id)));
  if (unpub !== undefined) {
    throw refuse("reply {ID} has never been published, so it can only be deleted, not retired", { ID: JSON.stringify(unpub) }); /* plant:ret-bulk-unpub */
  }
  return changeMany(dir, (d) => {
    const l = knownCards(d, ids);
    const n = retireMany(d, l);
    if (!n) return { refused: "no changes" };
    return { did: { kind: "retire", cards: n } };
  });
}

/* `before`, where given, is the replies' place in the category: they stand, in the order named, before that reply of the category, or
   at its end where it is "". Left out, the file's order is untouched. A place that moves no reply's category is a "place" change. */
function moveCards(dir, ids, shelf, before) {
  return changeMany(dir, (draft) => {
    const list = knownCards(draft, ids);
    const tid = String(shelf || "");
    const tag = (draft.tags || []).find(t => t.id === tid && t.kind === "shelf");
    if (!tag) throw refuse("no category {ID} in this catalog", { ID: JSON.stringify(tid) });
    const placed = before == null ? null : placeAmong(draft, list, tid, String(before));
    const n = moveMany(draft, list, tid);
    if (placed && placed.moved) draft.cards = placed.cards;
    if (!n && !(placed && placed.moved)) return { refused: "no changes" };
    return { did: n ? { kind: "move", cards: n, shelf: tid } : { kind: "place", cards: list.length, shelf: tid, ids: list } };
  });
}
/** The cards in their new order, the ones named standing before `before` (a card of the category, not one named) or after the
 *  category's last card where it is ""; `moved` is whether the order differs. Refused where `before` is not such a card. */
function placeAmong(draft, list, shelf, before) {
  const cards = draft.cards || [], named = new Set(list);
  /* the page never names such a place; the guard's words are the unknown reply's */
  if (before && (named.has(before) || !cards.some((c) => c.id === before && c.shelf === shelf))) throw refuse(NO_CARD, { ID: JSON.stringify(before) });
  const rest = cards.filter((c) => !named.has(c.id)), going = list.map((id) => cards.find((c) => c.id === id));
  let at = before ? rest.findIndex((c) => c.id === before) : -1;
  if (!before) { for (let i = rest.length - 1; i >= 0; i--) if (rest[i].shelf === shelf) { at = i + 1; break; } }
  if (at < 0) at = rest.length;
  const out = rest.slice(0, at).concat(going, rest.slice(at));
  return { cards: out, moved: out.some((c, i) => c !== cards[i]) };
}

/* ---- the next replies of several replies, written at once ----
 * ONE ACT ON THE DIAGRAM IS ONE WRITE. `changes` is [{ id, was, next, gone }]: each reply's whole list as the page read it and as it
 * is to stand. Every list is held against the draft first, under the write's own lock, and where one differs, a reply is gone or a new
 * link names a reply that is not there, nothing is written and the answer is refused as "changed" with the draft as it stands.
 * `gone` names the links that had no reply when the page read them, which an Undo puts back as they were. The entries go whole, so a
 * key a later engine adds to one survives. */
const linksOf = (c) => (Array.isArray(c && c.next) ? c.next : []);
async function saveLinks(dir, changes) {
  const home = path.resolve(dir), asked = (Array.isArray(changes) ? changes : []).filter(x => x && typeof x === "object");
  const list = (v) => (Array.isArray(v) ? v : []).filter(e => e && typeof e === "object" && !Array.isArray(e) && typeof e.to === "string").map(copyOf);
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  let touched = [];
  const out = await withDraft(dir, (draft) => {
    const by = new Map((draft.cards || []).map(c => [c.id, c])), put = [];
    for (const x of asked) {
      const card = by.get(String(x.id)), next = list(x.next), gone = new Set((Array.isArray(x.gone) ? x.gone : []).map(String));
      if (!card || put.some(p => p.card === card) || !same(linksOf(card), list(x.was))) return { refused: "changed" }; /* plant:nr-whole */
      const had = new Set(linksOf(card).map(e => e.to)), seen = new Set();
      for (const e of next) {
        if ((e.to === card.id && !had.has(e.to)) || seen.has(e.to)) throw refuse(NO_CARD, { ID: JSON.stringify(e.to) });
        seen.add(e.to);
        if (!by.has(e.to) && !had.has(e.to) && !gone.has(e.to)) return { refused: "changed" };
      }
      if (!same(linksOf(card), next)) put.push({ card, next });
    }
    if (!put.length) return { refused: "no changes" };
    put.forEach(({ card, next }) => { if (next.length) card.next = next; else delete card.next; });
    touched = put.map(p => p.card);
    return { did: { kind: "links", cards: put.length } };
  });
  if (out.refused === "changed") return changedSinceShown(home, out);
  if (out.refused) return out;
  linksUnlisted(home);
  return Object.assign(out, { cards: touched.map(copyOf), changes: await changesCount(home) });
}
/** An act and the Undo right after it leave no line on the list of changes: the last entry where it gives back exactly what the one before took. */
function linksUnlisted(home) {
  changesEdit(home, (j) => {
    const [a, b] = j.list.slice(-2);
    if (!b || !a.did || !b.did || a.did.kind !== "links" || b.did.kind !== "links" || b.gap || a.cards.length !== b.cards.length) return false;
    const back = b.cards.every((x) => { const y = a.cards.find((c) => c.id === x.id); return !!y && JSON.stringify([linksOf(y.was), linksOf(y.now)]) === JSON.stringify([linksOf(x.now), linksOf(x.was)]); });
    if (!back) return false;
    j.list.splice(-2);
    /* a change not listed before the act is still not listed, and the draft named stays the one before it */
    if (a.gap) j.draft = a.hash;
  });
}

async function deleteCards(dir, ids) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const draft = readOrRefuse(path.join(home, found.draftName));
  const list = knownCards(draft, ids);
  const published = (await historiesOf(home)).have;
  const pub = list.find(id => published.has(String(id)));
  if (pub !== undefined) {
    throw refuse("reply {ID} has already been published, so it can only be retired, not deleted", { ID: JSON.stringify(pub) }); /* plant:del-bulk-pub */
  }
  return changeMany(dir, (d) => {
    const l = knownCards(d, ids);
    const n = deleteMany(d, l);
    dropLinksTo(d, new Set(l));    /* Undo here is the snapshot of the bytes, which holds every link as it was */
    return { did: { kind: "delete", cards: n } };
  });
}

/* BY KIND (board 862): the ticked findings of one kind marked as commitments, the flag the editor's tick writes, as one
   change the undo bar takes back; and the rest turned down at once, each kept against the words it was given for, as
   dismissLikely keeps one. */
function commitCards(dir, ids) {
  return changeMany(dir, (draft) => {
    const list = new Set(knownCards(draft, ids));
    let n = 0;
    (draft.cards || []).forEach((c) => { if (list.has(c.id) && !c.commits) { c.commits = true; n++; } });
    if (!n) return { refused: "no changes" };
    return { did: { kind: "commit", cards: n } };
  });
}

async function dismissMany(dir, pairs) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const draft = readOrRefuse(path.join(home, found.draftName));
  const list = (Array.isArray(pairs) ? pairs : []).map(p => [String((p || {}).id || ""), String((p || {}).phrase == null ? "" : p.phrase)]);
  knownCards(draft, list.map(p => p[0]));
  const kept = Object.assign({}, found.project.notPromises);
  list.forEach(([id, phrase]) => { kept[id] = phrase; });
  writeProject(home, Object.assign({}, found.project, { draft: found.draftName, notPromises: kept }));
  const awaits = await awaitingFor(draft);
  return { dismissed: list.length, lint: findings(draft, awaits.classed, awaits.rows, kept,
    found.project.findingsLeft, found.project.changedNumbers),
           likely: likelyAll(draft, kept) };
}

/** Takes back the last of the acts above, while the draft is as that act left it. */
async function undoBulk(dir) {
  const home = path.resolve(dir);
  const u = UNDO.get(home);
  if (!u) throw undoOver(refuse("Studio no longer remembers this change, so it cannot be undone"));
  let kept = null;
  /* NOT JOURNALLED, as undoDelete and undoChange are not: the act taken back is the journal's last entry and leaves it
     below (unjournal), where a reversal journalled as a change of its own stayed on the Changes page beside it while
     the draft was as it had been (the test architect's read). */
  const out = await withDraft(dir, (draft, F) => {
    if (hashNow(draft, F) !== u.hash) {
      UNDO.delete(home);
      throw undoOver(refuse("the catalog has changed since, so this change can no longer be undone"));
    }
    Object.keys(draft).forEach(k => { delete draft[k]; });
    Object.assign(draft, JSON.parse(u.raw.toString("utf8").replace(/^﻿/, "")));
    kept = draft;
    return { undone: true };
  }, { journal: false, exact: u.raw, from: u.from });
  /* THE BYTES THE DRAFT HAD ARE WRITTEN BACK, not the draft written afresh: the hash is the same either way
     (it is the engine's, over the content), and the file is then exactly what the person had. They are the one write above
     (`exact`), under the lock and the compare, where a second write after it left a gap another Studio's save could fall in. */
  UNDO.delete(home);
  unjournal(home, u.hash, out.hash);
  if (u.names) namesKeep(home);
  const found = projectAt(home);
  return Object.assign(out, { ...(await changesAndEdits(home, kept, found ? found.project : null)), draft: kept, likely: likelyAll(kept, found ? found.project.notPromises : null) });
}

/** The ticked cards, or every card where none are named, as the importer's three files in `folder`. */
async function exportCards(dir, ids, folder, sep) {
  const draft = draftOn(dir);
  const list = ids == null ? null : knownCards(draft, ids);
  const r = await exportCsv({ catalog: draft, out: folder, ids: list, sep });
  return { folder: path.resolve(folder), cards: r.cards, left: r.left, files: [r.macros, r.categories, path.join(path.resolve(folder), "intents.csv")] };
}

const FILE_GONE = "The file is no longer at {P}, so nothing was imported.";
const FILE_CHANGED = "the file has changed since it was shown, so nothing from it has gone in; chosen again, it shows"
  + " what it holds now";
const READ_AGAIN = "The catalog or the file has changed, so nothing was imported. The replies have been read again.";
const shaOf = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

/* ---- what a card has been: its history, read from the editions already kept ----
 * One row per archived edition in which the card changed, kinds added, retired, restored, title,
 * text, or changed (some other field). All cards are walked in one pass and kept per archive. */
const HISTORY = new Map();

function firstLine(text) { return String(text || "").split(/\r?\n/)[0].trim(); }

function editionHead(home, edition, cat) {
  const at = revisionAt(home, edition);
  let rev = null;
  try { rev = readJson(path.join(at, REPORT_IN_ARCHIVE)).rev; } catch { rev = null; }
  if (rev == null) rev = Number.isFinite(+cat.rev) ? +cat.rev : null;
  return { edition, rev, note: firstLine(editionNotes(at)) };
}

function kindsOf(was, card, same) {
  const kinds = [];
  if (!was) { kinds.push("added"); if (card.retired) kinds.push("retired"); return kinds; }
  if (!was.retired && card.retired) kinds.push("retired");
  if (was.retired && !card.retired) kinds.push("restored");
  if (!same(was.title, card.title)) kinds.push("title");
  if (!same(was.body, card.body)) kinds.push("text");
  if (!kinds.length && !same(was, card)) kinds.push("changed");
  return kinds;
}

/* A revision of another computer's is a step in a card's history, so its text can be restored, and no publish of the card here: `have`
   and `last` are this computer's own that reached the team, and so is `retired`, the edition each retired card's retirement began in. */
async function historiesOf(home) {
  const eds = revisionsIn(home), others = new Set(elsewhereIn(home).map(e => e.key)), unsent = unsentIn(home), apart = new Set([...others, ...unsent]);
  const stamp = eds.map(e => {
    try {
      const s = fs.statSync(path.join(revisionAt(home, e), CATALOG_IN_ARCHIVE));
      return e + ":" + s.size + ":" + s.mtimeMs;
    } catch { return e + ":-"; }
  }).concat(unsent).join("|");
  const kept = HISTORY.get(home);
  if (kept && kept.stamp === stamp) return kept;
  const F = await Engine.format();
  const same = sameOf(F);
  const byId = new Map(), have = new Map(), retired = new Map();
  let prev = new Map(), last = null, own = null;
  for (const edition of eds) {
    let cat;
    try { cat = archivedCatalog(home, edition); } catch { continue; }
    const head = editionHead(home, edition, cat);
    const cur = new Map();
    (Array.isArray(cat.cards) ? unmarked(cat.cards) : []).forEach(c => { if (c && c.id) cur.set(String(c.id), c); });
    cur.forEach((card, id) => {
      const kinds = kindsOf(prev.get(id), card, same);
      if (kinds.length) {
        if (!byId.has(id)) byId.set(id, []);
        byId.get(id).push(Object.assign({ edition, rev: head.rev, kinds, note: head.note }, others.has(edition) ? { elsewhere: true } : {}));
      }
      if (apart.has(edition)) return;
      have.set(id, head);
      if (!card.retired) retired.delete(id); else if (!retired.has(id)) retired.set(id, head); /* plant:txrd-rd7-6 */
    });
    prev = cur;
    if (!apart.has(edition)) { last = head; own = cur; }
  }
  /* The cards of the newest edition of this computer's that reached the team, then of the newest the Archive shows. */
  const newest = [own, prev !== own && prev.size ? prev : null].filter(Boolean);
  const out = { stamp, byId, have, last, retired, newest };
  HISTORY.set(home, out);
  return out;
}

/** One card's history, newest first, the edition its retirement began in, and the newest edition holding it. */
async function cardHistory(dir, id) {
  const home = path.resolve(dir);
  const h = await historiesOf(home);
  const gone = h.retired.get(String(id)) || null;
  return { id: String(id), rows: (h.byId.get(String(id)) || []).slice().reverse(), retiredIn: gone && gone.edition, retiredRev: gone && gone.rev,
           last: h.have.get(String(id)) || null };
}

/** A text kept in a reply whose shape changes under it. It is ONE text first: steps joined, and of alternatives the first alone, since a
 *  customer is sent one of them and never the others after it. One text takes that as it is; steps or alternatives take it as one block.
 *  Answers the `text` and how many alternatives it leaves out, `left`, for the change to say. */
function reshaped(value, shape) {
  const R = Engine.bodyRules(), isMark = (line) => R.V2_MARKER_RE.test(line.trim());
  const lines = String(value || "").replace(/\r\n?/g, "\n").split("\n"), marks = lines.filter(isMark);
  let one = String(value || ""), left = 0;
  if (marks.length) {
    const blocks = [[]];
    lines.forEach(l => (isMark(l) ? blocks.push([]) : blocks[blocks.length - 1].push(l)));
    const texts = blocks.map(b => b.join("\n").trim()).filter(Boolean);
    if (/^\[alt/.test(marks[0].trim())) left = Math.max(0, texts.length - 1);
    one = (/^\[alt/.test(marks[0].trim()) ? texts.slice(0, 1) : texts).join("\n\n"); /* plant:cl-first-alt */
  }
  if (shape !== "steps" && shape !== "alts") return { text: one, left };
  return { text: (shape === "steps" ? "[step]" : "[alt]") + "\n" + one.replace(/\r\n?/g, "\n").replace(/\n\s*\n/g, "\n").trim(), left };
}
/** An older revision's title and bodies written into the draft's reply, as one change with its own Undo: each language the revision held a
 *  text in and the catalog still has. A translation written since in any other language stays, and the shape is the revision's. A retired
 *  reply stays retired. One the draft no longer holds comes back as itself: its own id, its category where that stands, else No category,
 *  and of its scenarios and next replies those that stand. `shown` is the reply the page holds, null where it holds none (notShown). */
async function restoreText(dir, id, edition, shown) {
  const home = path.resolve(dir);
  const have = revisionsIn(home);
  if (have.indexOf(edition) < 0)
    throw refuse("the archive at {P} has no revision {E}; it has {LIST}",
      { P: path.join(home, ARCHIVE), E: edition, LIST: have.join(", ") || "none" });
  const kept = archivedCatalog(home, edition), keptRev = Number.isFinite(+kept.rev) && kept.rev !== null && kept.rev !== "" ? +kept.rev : null;
  const was = (kept.cards || []).find(c => c && c.id === id);
  /* Board 902: the rev first and the dated edition in parentheses after it, or the dated edition where there is no rev. */
  if (!was && keptRev !== null) throw refuse("rev {R} holds no reply {ID}, so there is no text in it to restore", /* plant:txrd-rd7 */
    { R: keptRev + " (" + edition + ")", ID: JSON.stringify(id) });
  if (!was) throw refuse("revision {E} holds no reply {ID}, so there is no text in it to restore",
    { E: edition, ID: JSON.stringify(id) });
  const out = await changeMany(dir, (draft, F) => {
    const cards = draft.cards || (draft.cards = []), same = sameOf(F), before = cards.find(c => c.id === id) || null;
    if (shown !== undefined && (!shown !== !before || (before && fieldsMoved(shown, before, same).length))) return { refused: "changed" }; /* plant:ar-shown-reply */
    const did = { kind: "text", id, edition, rev: keptRev };
    const langs = draft.langs || [], on = (l) => !langs.length || langs.some(x => x && x.code === l); /* plant:cl-restore-off */
    if (!before) { cards.splice(placeBack(cards, kept.cards, id), 0, broughtBack(draft, was, on, F)); return { did, restored: edition }; }
    const card = before, held0 = copyOf(card), shapeOf = (c) => (c.bodyShape === "steps" || c.bodyShape === "alts" ? c.bodyShape : "plain");
    const from = shapeOf(card), to = shapeOf(was);
    for (const f of ["title", "body"]) {
      const held = Object.keys(was[f] || {}).filter(l => on(l) && String(was[f][l] || "").trim());
      if (f === "body" && from !== to) Object.keys(card.body || {}).filter(l => held.indexOf(l) < 0 && String(card.body[l] || "").trim())
        .forEach((l) => { const r = reshaped(card.body[l], to); card.body[l] = r.text; if (r.left) (did.left = did.left || []).push({ lang: l, n: r.left }); }); /* plant:cl-left-alts */
      if (held.length) card[f] = held.reduce((m, l) => Object.assign(m, { [l]: was[f][l] }), Object.assign({}, card[f])); /* plant:cl-restore-later */
    }
    if (was.bodyShape !== undefined) card.bodyShape = was.bodyShape;
    else delete card.bodyShape;
    return fieldsMoved(held0, card, same).length ? { did, restored: edition } : { refused: "no changes" };
  });
  return out.refused === "changed" ? changedSinceShown(home, out) : out;
}
/** The reply `was` of a revision as the draft takes it back. */
function broughtBack(draft, was, on, F) {
  const card = copyOf(was), tags = draft.tags || (draft.tags = []), stands = (kind, id) => tags.some(t => t && t.kind === kind && t.id === id);
  Object.keys(card).forEach((k) => { const v = card[k];
    if (v && typeof v === "object" && !Array.isArray(v) && ["title", "body", "note"].includes(k)) Object.keys(v).filter(l => !on(l)).forEach((l) => { delete v[l]; }); });
  const asked = (card.requests || []).filter(id => stands("request", id)), next = (card.next || []).filter(n => n && (draft.cards || []).some(c => c.id === n.to));
  if (Array.isArray(card.requests)) card.requests = asked;
  if (next.length) card.next = next; else delete card.next;
  if (stands("shelf", card.shelf)) return card;
  const none = F.tagId(NO_CATEGORY.key);
  let shelf = tags.find(t => t && t.kind === "shelf" && t.id === none);
  if (!shelf) {
    const codes = (draft.langs || []).map(l => l.code), label = {};
    (codes.length ? codes : ["en"]).forEach((l, i) => { if (NO_CATEGORY.label[l] || !i) label[l] = NO_CATEGORY.label[l] || NO_CATEGORY.label.en; });
    shelf = { id: freeId(draft, none), kind: "shelf", label };
    tags.push(shelf);
  }
  card.shelf = shelf.id;
  return card;
}
/** Where a reply comes back among `cards`: after the nearest of the replies that stood before it in its revision, else first. */
function placeBack(cards, then, id) {
  for (let i = then.findIndex(c => c && c.id === id) - 1; i >= 0; i--) {
    const at = then[i] ? cards.findIndex(c => c.id === then[i].id) : -1;
    if (at >= 0) return at + 1;
  }
  return 0;
}

/* ---- a catalog file opened as a project -------------------------------------------------------
 *
 * THE UPGRADE IS `node tools/catalog-v2/convert.mjs` AND NOT A SECOND CONVERTER. The pinned
 * `roundTrip` is the whole of it: it converts forward, converts back, compares the two format 1
 * files and classifies every difference as one the converter chose or one nobody chose. The
 * command line calls that function, prints its counts and writes `JSON.stringify(v2, null, 1)`;
 * this calls the same function with the same options and writes through `json`, which is that
 * same line. tests/upgrade-screen.mjs holds the two doors to one sha256 on the file.
 *
 * SO THE SCREEN REFUSES EXACTLY WHAT THE COMMAND LINE REFUSES. A problem, or a difference on
 * the way back that the converter did not choose, means nothing is written at all - not a
 * catalog with a note on it. A conversion nobody can check is a conversion nobody should run
 * over the only copy of somebody's content, which is what roundtrip.mjs says at its head, and a
 * screen that landed one anyway would be the reason that oracle stops meaning anything.
 *
 * WHAT IT CHANGED IS THE CONVERTER'S OWN SENTENCES, each with the count beside it: the same
 * lines `convert.mjs` prints under "declared". They are not translated and not reworded here,
 * for the reason the review queue's screen gives - a line the command line already prints is
 * wording that is already in the product, and an invented paraphrase of it is not.
 *
 * IT RUNS TWICE, ONCE FOR THE COVER AND ONCE FOR THE LANDING, as the import wizard does and for
 * the same reason: holding the first answer and writing it later would make what lands
 * different from what was shown the moment anything about the file changed underneath.
 */
/* WHICH SHAPE THE PICKED FILE IS, ASKED BEFORE A WORD OF IT IS READ. Board item 501.
 *
 * A desk's own catalog picked here read as a ruin: the cards counted, 0 categories, 0 intents,
 * and three findings per card saying it names a category the file does not declare and has no
 * title and no body in the primary language. Nothing was wrong with the file. This door handed
 * EVERY file to the format 1 reader, and a format 1 card carries `c`, `t`, `en` and `pl` where a
 * format 2 card carries `shelf`, `title` and `body`, with the categories and the intents at the
 * head of the document rather than in `tags` - so the converter was faithfully reporting that a
 * format 2 document is not a format 1 one. Measured over the shipped sample, which is the same
 * shape and public: 29 cards, 0 categories, 0 intents, 87 problems, three per card.
 *
 * THE DECLARATION DECIDES AND THE PINNED READER GIVES THE VERDICT. `format` and `kind` are the
 * two fields the format exists to declare, and they are compared with the pinned format's own
 * constants rather than with a literal here; a document that declares them is then handed to the
 * engine's own loadCatalog, and its refusal - a stale hash, a repeated id, anything a desk would
 * turn away - is the problem this cover shows, with nothing written. No shape is guessed from
 * the cards, because guessing is what produced the finding above.
 *
 * A FILE THAT DECLARES NEITHER FALLS THROUGH UNTOUCHED, container and evaluation and all: a
 * hand-written format 1 catalog is a JavaScript object literal with bare keys rather than JSON,
 * so the sniff can only ever be a soft one that the pinned format 1 reader gets to answer for.
 *
 * A FORMAT 2 DOCUMENT IS TAKEN AS IT STANDS. There is nothing to convert, so nothing is declared
 * changed and the cover's What changes row does not appear, and the counts are the tags' own
 * kinds, which is where this format keeps its categories and its intents.
 */
/* WHICH DOOR A FILE GOES THROUGH (import-no-spreadsheet-door, the Studio batch of 2026-10-12): "catalog" for an Etiuda
   catalog, a format 2 document or a format 1 one by the pinned readers, which the upgrade opens; "import" for anything
   else, which the import wizard reads by its bytes. A format 1 reading counts only where it declares format 1 (or the
   format's kind) over a list of cards, so a vendor's JSON export that happens to parse is not taken for a catalog. */
async function bringKind(file) {
  const at = path.resolve(String(file || ""));
  const F = await Engine.format();
  try { const doc = readCatalogDocument(at); if (doc && doc.kind === F.KIND) return { kind: "catalog" }; } catch { /* not format 2 */ }
  /* A FILE THAT NAMES A 1.x CATALOG IN ITS FIRST 4 KB GOES TO THE UPGRADE, at any extension and declared or not (the test architect's
     read of studio-import): the wizard read such a file's source lines as a column and made a project of junk from it.
     The upgrade opens it or refuses it truthfully. The same sniff notACatalog makes. */
  let head = "", held = false;
  try { head = fs.readFileSync(at, "utf8").slice(0, 4096); } catch { head = ""; held = true; }
  if (/\b(PB_CATALOG|PB_SAMPLE)\b/.test(head)) return { kind: "catalog" };
  /* A .ec cut short or held by another program is a catalog file still: the upgrade names what is wrong with it. */
  if (/\.ec$/i.test(at) && (held || /^\uFEFF?\s*\{/.test(head))) return { kind: "catalog" };
  if (/\.(js|json|ec)$/i.test(at)) {
    try { const v1 = Engine.readCatalogV1()(at); if (v1 && (+v1.format === 1 || v1.kind === "playbook-catalog") && Array.isArray(v1.cards)) return { kind: "catalog" }; } catch { /* not format 1 */ }
  }
  return { kind: "import" };
}
async function upgradeOf(file) {
  const at = path.resolve(String(file || ""));
  if (!fs.existsSync(at)) throw refuse(FILE_GONE, { P: at });
  /* A file another program holds is said as that, never as a damaged one, which the readers below would call it. */
  try { fs.closeSync(fs.openSync(at, "r")); fs.readFileSync(at); }
  catch (e) { if (e && typeof e.code === "string") { e.reading = true; e.path = e.path || at; } throw e; }
  const F = await Engine.format();
  let doc = null;
  try { doc = readCatalogDocument(at); } catch { doc = null; }
  if (doc && +doc.format === +F.FORMAT && doc.kind === F.KIND) {
    const { loadCatalog } = Engine.lint();
    const problems = [];
    try { loadCatalog(at); }
    catch (e) { problems.push(e && e.message ? e.message : String(e)); }
    const D = Engine.deskRules();
    /* A newer hand-up kept from a move (src/move.mjs KEPT_DIR) lands as a catalog of its own, as a desk's file does: a new id at revision
       0, so neither it nor the team's catalog it came from ever publishes as the other's next revision. Named for its file. */
    if (!problems.length && keptHandUp(at)) /* plant:mv-copy-new-id */
      return { at, v2: markless(asNewCatalog(doc, F, D), F), declared: [], problems, differs: [], named: path.basename(at).replace(/\.ec$/i, "") };
    if (!problems.length && doc.desk && D.deskFileGenuine(doc, doc.desk.id))
      return { at, v2: markless(asNewCatalog(doc, F, D), F), declared: [], problems, differs: [], adoptedFrom: adoptedFromOf(doc),
               named: path.basename(at).replace(/\.ec$/i, "") };
    return { at, v2: markless(doc, F), declared: [], problems, differs: [] };
  }
  const R = await Engine.converter();
  const readV1 = Engine.readCatalogV1();
  let v1 = null;
  try { v1 = readV1(at); } catch { v1 = null; }
  if (!v1 || typeof v1 !== "object" || Array.isArray(v1)) throw notACatalog(at);
  const r = R.roundTrip(v1, {});
  return {
    at, v2: markless(r.v2, F),
    /* Only the kinds that happened: a row saying that none of something was lost is a row
       about nothing. The counts are the converter's own, in its own order. A converter that
       declares the two retired marks as a loss is not quoted on it: they are left out silently. */
    declared: Object.keys(r.declared).filter(k => r.declared[k] && k !== R.MARK_LOSS)
      .map(k => ({ what: k, n: r.declared[k] })),
    problems: r.problems.slice(),
    /* Paths, never values, exactly as the command line prints them: an unexpected difference is
       a defect in the converter and the path is what finds it, while the words on either side
       belong to whoever wrote the catalog. */
    differs: r.unexpected.map(d => d.path + " (" + d.kind + ")"),
  };
}

/* A DESK'S OWN FILE OPENED AS A PROJECT IS A NEW CATALOG (design note, section 6): one id is one
   catalog, so it is given a new one and comes in at no edition. An import starts its own lineage and keeps no `grew`:
   a desk judges a catalog listed by the ROOT of its grew chain, so a `grew` naming the desk's file would make the
   team's own catalog read unlisted on every member's desk once the lead publishes it (its work sealed to the lead's
   box, Private offered on it). The link back to the file it was made from is kept in the team file's `adopted` (board 1015,
   below), never as a field of the catalog. The desk's block and signature describe the desk's file and stay with it. */
/* WHAT THE TEAM FILE KEEPS OF A MEMBER'S DESK FILE MADE INTO A CATALOG (board 1015): the desk's id and the SHA-256 of the file's own
   id, which a team file never carries itself (the id can hold its author's name, and every member reads the team file). Only a
   genuine desk file has one; null otherwise. It rides in the project's own file until the catalog joins a team. */
function adoptedFromOf(doc) {
  const D = Engine.deskRules();
  if (!doc || !doc.desk || typeof doc.desk.id !== "string" || !doc.id || !D.deskFileGenuine(doc, doc.desk.id)) return null;
  return { desk: doc.desk.id, original: crypto.createHash("sha256").update(String(doc.id), "utf8").digest("hex") };
}
/* A file in a move's folder of Studio's kept hand-ups: <data>/handup-kept/<move id>/<name>.ec. */
const keptHandUp = (at) => path.basename(path.dirname(path.dirname(at))) === KEPT_DIR && /^[0-9a-f]{32}$/.test(path.basename(path.dirname(at)));
/* A file read in leaves the retired marks behind. A document that held one is hashed again, and its signature goes with the
   old bytes. */
function markless(doc, F) {
  const cards = unmarked(doc.cards);
  if (cards === doc.cards) return doc;
  const out = Object.assign({}, doc, { cards });
  delete out.sig;
  out.hash = F.contentHash(out);
  return out;
}
function asNewCatalog(doc, F, D) {
  const out = JSON.parse(JSON.stringify(doc));
  delete out.grew; /* plant:grew-drop */
  ["desk", "sig", "hash", "modified", "date"].forEach(k => { delete out[k]; });
  out.id = newCatalogId(F);
  out.rev = 0;
  out.hash = F.contentHash(out);
  return out;
}

/* WHAT THE FORMAT 1 READER REFUSED, SAID IN A FRAME rather than in its parser's English. A file
   that opens like a catalog is called damaged; one the importer reads as a table is sent to the
   door that reads tables. */
function notACatalog(at) {
  const FILE = path.basename(at);
  let head = "";
  try { head = fs.readFileSync(at, "utf8").slice(0, 4096).replace(/^﻿/, "").trimStart(); }
  catch { head = ""; }
  const catalogLike = /^[{[]/.test(head) || /\b(PB_CATALOG|PB_SAMPLE)\b/.test(head);
  const read = catalogLike ? null : attempt({ file: at });
  if (read && !read.refusal && read.src.table.rows.length
      && ["table", "periodic", "column"].indexOf(read.src.shape) >= 0)
    return refuse("{FILE} is a table rather than a catalog file: Import into this catalog, in any"
      + " open catalog, reads tables and can make one a new catalog", { FILE });
  return refuse("{FILE} could not be read as a catalog file, perhaps because it is damaged or is not"
    + " a catalog file at all", { FILE });
}

/* A CATALOG ALREADY IN STUDIO COMES IN AS A SECOND PROJECT under a name of its own, and keeps
   its id, which is what makes its next publish the next revision of the same catalog on every
   desk. `free` is the first name whose folder is not taken, for the cover to offer. */
function upgradeFacts(root, u) {
  const v2 = u.v2;
  /* A new catalog's folder is named by its file, since its id was minted a moment ago and says nothing. */
  const base = u.named ? Engine.fileStem()(u.named) : v2.id;
  const dir = projectDir(root, base);
  const exists = fs.existsSync(dir);
  let free = null;
  for (let n = 2; exists && !free && n < 100; n++) {
    const name = base + " " + n;
    const at = projectDir(root, Engine.fileStem()(name));
    if (!fs.existsSync(at)) free = { name, dir: at };
  }
  return {
    file: u.at, base: path.basename(u.at),
    id: v2.id, name: path.basename(dir), rev: +v2.rev || 0, edition: v2.date || "",
    dir, exists, free,
    counts: countsOf(v2),
    shapes: ["plain", "steps", "alts"].map(k =>
      ({ shape: k, n: (v2.cards || []).filter(c => c.bodyShape === k).length })),
    langs: (v2.langs || []).map(l => l.code),
    declared: u.declared,
    problems: u.problems,
    /* Each problem as the page says it: a reader's refusal of the file in the desk's words, else as written. */
    problemsSaid: u.problems.map(l => importLintSaid(l, path.basename(u.at)) || null), /* plant:up-problems-said */
    differs: u.differs,
    brackets: bracketLines(v2),
  };
}
/* The lines in brackets that divide nothing, in replies of steps or alternatives, where one may be a marker mistyped: the first with its
   reply, and how many more, as the desk's question on a catalog file has them. Null where none. */
function bracketLines(v2) {
  const R = Engine.bodyRules(), found = [];
  (v2.cards || []).forEach((c) => {
    if (c && (c.bodyShape === "steps" || c.bodyShape === "alts")) (v2.langs || []).forEach((l) => R.v2BracketLines((c.body || {})[l.code], false)
      .forEach((line) => found.push({ title: replyName(v2, c), line })));
  });
  return found.length ? Object.assign({ more: found.length - 1 }, found[0]) : null;
}

async function upgradePlan(root, file) {
  return upgradeFacts(root, await upgradeOf(file));
}

async function upgradeLand(root, file, name, o) {
  const u = await upgradeOf(file);
  if (o && typeof o.id === "string" && o.id) u.v2.id = o.id; /* landKept's, minted before the landing */
  const marked = plainMarkerAmong(Engine.bodyRules(), null, u.v2.cards);
  if (marked) throw refuse(MARKER_THERE.catalog, { TITLE: replyName(u.v2, marked.card), LINE: marked.line }); /* plant:marker-file */
  const facts = upgradeFacts(root, u);
  /* THE BRACKETED PLURAL IS GONE FROM BOTH (board 523): a count is a counted noun, and the
     count stands at the head as the subject because Polish can put it nowhere else. */
  if (facts.problems.length) throw refuse("{PROBLEMS}, nothing written: {LIST}", {
    PROBLEMS: counted(facts.problems.length, "{N} problem", "{N} problems"),
    LIST: facts.problems.slice(0, 4).join("; ") });
  if (facts.differs.length) throw refuse("{DIFFERENCES} on the way back, nothing written: {LIST}", {
    DIFFERENCES: counted(facts.differs.length, "{N} unexpected difference",
      "{N} unexpected differences"),
    LIST: facts.differs.slice(0, 4).join("; ") });
  const named = String(name || "").trim();
  const dir = named ? projectDir(root, Engine.fileStem()(named)) : facts.dir;
  if (fs.existsSync(dir)) throw refuse("there is already a folder at {DIR}, and Studio never writes"
    + " over a catalog that is already there", { DIR: dir });
  /* THE CATALOG LANDS WHOLE OR NOT AT ALL: a write or an opening that fails takes its folder back, and a catalogs folder made
     for it. */
  return inRoot(path.dirname(dir), async () => {
  fs.mkdirSync(dir);
  try {
  fs.writeFileSync(path.join(dir, DRAFT_FILE), json(u.v2), "utf8");
  /* THE REVISION AND THE EDITION COME OFF THE FILE, unlike an import's, which starts at zero: a
     format 1 catalog has been published before, its `version` label became the edition and its
     revision is whatever the converter carried, so the next publish from here is the next
     revision of the same catalog rather than its first. */
  /* A catalog brought in from a file is named from its title on its first publish, so the file it came from is not recorded.
     A caller landing a numbered copy names the un-numbered name its file takes (`o`, landCatalog). */
  const shown = o && typeof o.displayName === "string" ? { displayName: o.displayName } : {};
  /* A member's desk file made into a catalog: who it came from, kept with the project until it joins a team (chooseTeam). */
  const from = (o && o.adoptedFrom) || u.adoptedFrom;
  const came = from && from.desk && from.original ? { adoptedFrom: { desk: String(from.desk), original: String(from.original) } } : {};
  writeProject(dir, Object.assign({ id: u.v2.id, rev: +u.v2.rev || 0,
    edition: u.v2.date || "", draft: DRAFT_FILE, folder: null,
    fileNameFrom: o && typeof o.fileNameFrom === "string" ? o.fileNameFrom : undefined }, shown, came)); /* plant:fn-title-first */
  return Object.assign(await openProject(dir), { upgrade: facts });
  } catch (e) {
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* the first fault is the one the person is told */ }
    throw e;
  }
  });
}

/** A CATALOG KEPT FROM A MOVE, LANDED WITH NOBODY PRESSING (its team ended here while it waited): `file` lands in the catalogs folder `root` by the
 *  road "Add as a separate catalog" takes, under the id `o.id` the caller has kept and marked to `o.account`, a taken folder name numbered. It is
 *  made in a staging folder beside its place and moved in whole, so a landing that fails leaves nothing, and where a catalog of that id is there
 *  already nothing is landed. Answers {dir, landed}. */
async function landKept(root, file, o) {
  const home = path.resolve(String(root)), id = String((o && o.id) || ""), F = await Engine.format();
  if (!F.idOk(id)) throw new Error("a kept catalog lands under an id kept beforehand, and none was given; nothing was written");
  const there = projectDirsUnder(home).find((dir) => { try { const p = projectAt(dir); return !!p && p.project.id === id; } catch { return false; } });
  if (there) return { dir: there, landed: false };
  fs.mkdirSync(home, { recursive: true });
  const stage = fs.mkdtempSync(path.join(home, ".landing-"));
  try {
    const made = (await upgradeLand(stage, file, "", { id })).dir, found = projectAt(made);
    if (o.account) writeProject(made, Object.assign({}, found.project, { draft: found.draftName, account: String(o.account) }));
    const base = path.basename(made);
    let to = path.join(home, base);
    for (let n = 2; n < 100 && fs.existsSync(to); n++) to = projectDir(home, Engine.fileStem()(base + " " + n));
    if (fs.existsSync(to)) throw new Error("no folder name is free for the kept catalog " + base);
    renamePatiently(made, to);
    return { dir: to, landed: true };
  } finally {
    try { fs.rmSync(stage, { recursive: true, force: true }); } catch { /* the staging folder holds nothing listed */ }
  }
}

/* THE PRACTICE CATALOG IS AN ORDINARY CATALOG, MADE ONLY WHEN ASKED FOR (addSample): the pinned engine's sample file comes in
   through upgradeLand, the road any catalog file takes, and from then on it is a catalog like any other, to change, rename,
   publish or remove. It lands WHOLE OR NOT AT ALL: it is made in a folder beside where it will stand and moved into place at the
   end. The folder's name is the catalog's name in the list, in the language of the interface. */
const SAMPLE_NAMES = { en: "Practice catalog", pl: "Przykładowy katalog" };
/* THE PRACTICE CATALOG'S REVIEW. When it is placed, every reply the check raises as a possible commitment is recorded as already
   answered "Not a commitment" (project.json's notPromises, as dismissLikely writes it), except these, which stay for Review to
   answer, the first of them being the one the tour's step on Review takes. Computed from the draft as landed, so it follows the
   sample's text whichever pin is held; it sets no `edited`, so a fresh copy still counts as untouched (catalog-travel pristine). */
const SAMPLE_REVIEW = ["c-holding-the-answer-by-email", "c-holding-an-answer-by-a-set-time", "c-orders-late-leaving-the-studio"];
let sampleIdMemo = null;
/** The pinned sample's id, or "" where there is none; `file` reads another sample (a leg's own copy). */
function sampleId(file) {
  if (file) { try { return String(JSON.parse(fs.readFileSync(file, "utf8")).id || ""); } catch { return ""; } }
  if (sampleIdMemo === null) {
    try { sampleIdMemo = String(JSON.parse(fs.readFileSync(Engine.sampleCatalog(), "utf8")).id || ""); } catch { sampleIdMemo = ""; }
  }
  return sampleIdMemo;
}
function noteSampleReview(dir, account) {
  const found = projectAt(dir);
  if (!found) return;
  const draft = readOrRefuse(path.join(dir, found.draftName));
  const kept = Object.assign({}, found.project.notPromises);
  const raised = likelyAll(draft, kept);
  for (const id of Object.keys(raised)) if (SAMPLE_REVIEW.indexOf(id) < 0) kept[id] = raised[id].phrase;
  /* The account signed in is the copy's from its first moment, so another account on this computer is not shown it and does not take it. */
  const mark = typeof account === "string" && account ? { account } : {};
  /* A copy as placed is nobody's change yet, the same as it sets no `edited`. */
  const next = Object.assign({}, found.project, { draft: found.draftName, notPromises: kept }, mark);
  delete next[CHANGE_FIELD];
  writeProject(dir, next, STILL);
}
/** Lands the sample in a staging folder beside `root` and moves it into place under `name`; the practice catalog's review is recorded. */
async function landSample(root, file, name, account) {
  fs.mkdirSync(root, { recursive: true });
  sweepStaging(root);
  const stage = fs.mkdtempSync(path.join(root, ".seeding-"));
  try {
    const landed = await upgradeLand(stage, file, name); /* plant:seed-road */
    /* The file carries a revision and a date, which upgradeLand keeps for a catalog that was published before; the sample never was, so
       it begins as a new catalog does: revision 0, no edition. */
    const F = await Engine.format(), draftAt = path.join(landed.dir, DRAFT_FILE);
    const draft = JSON.parse(fs.readFileSync(draftAt, "utf8"));
    draft.rev = 0; delete draft.date; delete draft.hash; delete draft.sig;
    draft.hash = F.contentHash(draft);
    fs.writeFileSync(draftAt, json(draft), "utf8");
    writeProject(landed.dir, Object.assign({}, projectAt(landed.dir).project, { rev: 0, edition: "" }));
    noteSampleReview(landed.dir, account);
    const to = path.join(root, path.basename(landed.dir));
    renamePatiently(landed.dir, to);
    return to;
  } finally {
    try { fs.rmSync(stage, { recursive: true, force: true }); } /* plant:seed-clean */
    catch { /* sweepStaging takes it when a catalog is made a day or more later */ }
  }
}
/* "ADD THE PRACTICE CATALOG", for a person who removed it: the same landing, on the person's asking, where no catalog with the sample's
   id is in the folder already (that one is answered, never a second), and never over a folder that stands: a taken name is numbered, as a
   catalog landed beside another is. Only the catalogs this account is shown count (`o.list`, what the person's own list is given: the
   account and the catalogs pointed at), so another account's copy does not stop it. `o.file` names another sample (a leg's own copy). */
async function addSample(root, lang, o) {
  const file = (o && o.file) || Engine.sampleCatalog();
  if (!fs.existsSync(file)) return { added: false, why: "no-file" };
  const id = sampleId(o && o.file);
  const listOpts = o && o.list ? o.list : undefined;
  const there = listProjects(root, listOpts).projects.find((p) => p && p.id && p.id === id);
  if (id && there) return { added: false, why: "there", dir: there.dir };
  const base = SAMPLE_NAMES[lang] || SAMPLE_NAMES.en;
  let name = base;
  for (let n = 2; n < 100 && fs.existsSync(projectDir(root, Engine.fileStem()(name))); n++) name = base + " " + n;
  if (fs.existsSync(projectDir(root, Engine.fileStem()(name)))) return { added: false, why: "folder-there" };
  return { added: true, dir: await landSample(root, file, name, listOpts && listOpts.account) };
}

/* ---- quick facts ------------------------------------------------------------------------------
 *
 * ONE TEXT AND NOT ONE PER LANGUAGE, because that is what the format carries: `facts` is a
 * STRING on the catalog (spec 2.0.0 section 2.4, and catalog-v2.js reads
 * `typeof data.facts === "string"` and nothing else), which the engine paints in its quick facts
 * panel whatever language the desk is reading in. A table keyed by language written here would
 * be hashed into the file and then silently dropped by every desk that loaded it, which is worse
 * than not offering it at all. Whether format 2 should carry one per language is a question for
 * the engine and it is raised there.
 *
 * AN EMPTIED TEXT IS WRITTEN AS THE EMPTY STRING rather than taken out of the file, in the
 * engine's own words at the line that reads it: quick facts emptied on purpose is not quick
 * facts never written, and the reader falls back to its built-in text on absence alone. Nothing
 * writes this key until somebody edits it, so a catalog that never had facts does not gain one.
 *
 * `from`, where given, is the text the page typed over: a file holding another is left as it is, and the answer carries it (`facts`).
 */
async function saveFacts(dir, text, from) {
  return withDraft(dir, (draft) => {
    const now = String(draft.facts || ""), put = String(text == null ? "" : text);
    if (typeof from === "string" && changedUnder(now, from, put)) return { refused: "changed", facts: now };
    draft.facts = put;
    return { facts: draft.facts };
  });
}

/* ---- the team's variables ----------------------------------------------------------------------
 *
 * THE FORMAT'S `variables`, WRITTEN WHOLE: what fills a catalog at once, no window calls it; the editor writes one variable at a time
 * (putVariable). The shape is the engine's (catalog-v2.js v2VarProblems at the pin), which the lint reports. An empty list and no hours leave no
 * key behind, so a catalog that never had variables does not gain one.
 */
async function saveVariables(dir, variables) {
  return withDraft(dir, (draft) => {
    const v = variables && typeof variables === "object" && !Array.isArray(variables) ? variables : {};
    const list = Array.isArray(v.list) ? v.list : [];
    const out = {};
    if (v.hours && typeof v.hours === "object") out.hours = v.hours;
    if (list.length) out.list = list;
    if (Object.keys(out).length) draft.variables = JSON.parse(JSON.stringify(out));
    else delete draft.variables;
    return { variables: draft.variables || null };
  });
}

/* ONE VARIABLE AT A TIME, each act one change with one Undo (changeMany), read and written over the draft as it stands on the disk: another
   Studio's variables stay as it left them, and a name typed in a reply meanwhile is found. Every refusal writes nothing. */

const varFree = (draft, name) => {
  const names = Engine.variableNames();
  return names.pattern.test(name) && names.taken.indexOf(name) < 0 && !variablesOf(draft).some((d) => d && d.name === name);
};
const varOwn = (name) => Engine.variableNames().own.indexOf(name) >= 0;
/** The variables' list as the format carries it: no key where nothing is left in it, no `variables` where both keys are gone. */
function varsTidy(draft) {
  const v = draft.variables;
  if (!v) return;
  if (Array.isArray(v.list) && !v.list.length) delete v.list;
  if (!v.hours) delete v.hours;
  if (!Object.keys(v).length) delete draft.variables;
}
function varPut(draft, name, def) {
  const v = draft.variables = draft.variables && typeof draft.variables === "object" ? draft.variables : {}, list = variablesOf(draft);
  const at = list.findIndex((d) => d && d.name === name);
  if (def && at >= 0) list[at] = def; else if (def) list.push(def); else if (at >= 0) list.splice(at, 1);
  v.list = list;
  varsTidy(draft);
}

/** The rename made in the draft, as the change says it. `renamed` lets the page rename what its open editors hold, and put it back on Undo. */
const renamedDid = (draft, from, to) => Object.assign({ kind: "replace", find: "{" + from + "}", to: "{" + to + "}", renamed: [from, to] }, renameVariableIn(draft, from, to));

/** WHAT SAVE WRITES FOR ONE VARIABLE: its definition, with a new name where it has one, in one change.
 *    o.from    the name it was opened by, "" for a new one; o.name the name it takes, the same or another
 *    o.def     its definition ({about, rules}); null for one of Etiuda's own put back as it came
 *    o.hours   the parts of the day, where the editor holds them: an object, or null for Etiuda's own; left out, they are not touched
 *    o.base    the definition the editor was opened on, null where the catalog held none: where the disk holds another now, the answer is
 *              refused as "changed" with `theirs` and the `hours` it holds, unless o.over says to write over it
 *    o.baseHours  the parts of the day it was opened on, null for Etiuda's own: compared as o.base is, where o.hours is sent
 *  Refused as "name" where the name will not do or is taken, "gone" where a variable opened by its name is no longer there. */
function putVariable(dir, o) {
  const from = String((o && o.from) || ""), name = String((o && o.name) || "");
  const def = o && o.def ? Object.assign(copyOf(o.def), { name }) : null;
  return changeMany(dir, (draft, F) => {
    const own = varOwn(name), now = variablesOf(draft).find((d) => d && d.name === from) || null, same = sameOf(F);
    if (own ? from !== name : from === name ? !now : !varFree(draft, name)) return { refused: from === name ? "gone" : "name" };
    if (from && !own && !now) return { refused: "gone" };
    if (!own && !def) return { refused: "name" };
    const dayNow = (draft.variables || {}).hours || null;
    const moved = (o.base !== undefined && !same(o.base || {}, now || {}))
      || (o.hours !== undefined && o.baseHours !== undefined && !same(o.baseHours || {}, dayNow || {}));
    if (from && !o.over && moved) return { refused: "changed", theirs: copyOf(now), hours: copyOf(dayNow) };
    const before = hashNow(draft, F);
    const did = from && from !== name ? renamedDid(draft, from, name) : { kind: "variable", name, act: def ? (from ? "save" : "new") : "own" };
    /* the definition as typed may name the variable itself, by the name it had */
    if (def && from && from !== name) renameVariableIn({ variables: { list: [def] } }, from, name);
    varPut(draft, name, def);
    if (o.hours !== undefined) {
      const v = draft.variables = draft.variables || {};
      if (o.hours) v.hours = copyOf(o.hours); else delete v.hours;
      varsTidy(draft);
    }
    if (hashNow(draft, F) === before) return { refused: "no changes" };
    return { did, variable: name };
  });
}

/** Every place a variable's token stands: the replies as {id, title}, whether the quick facts hold it, and the names of the scenarios and
 *  of the other variables that do. */
function variablePlaces(draft, name) {
  const re = new RegExp("(?<!\\{)\\{" + name + "(?=[:}])"), primary = primaryOf(draft);
  const holds = (m) => !!m && typeof m === "object" && Object.values(m).some((v) => typeof v === "string" && re.test(v));
  const blocks = (c) => (c.replies && Array.isArray(c.replies.blocks) ? c.replies.blocks : []);
  return {
    replies: (draft.cards || []).filter((c) => c && (holds(c.title) || holds(c.body) || blocks(c).some((b) => b && (holds(b.text) || holds(b.label)))))
      .map((c) => ({ id: c.id, title: String((c.title || {})[primary] || c.id) })),
    facts: typeof draft.facts === "string" && re.test(draft.facts),
    scenarios: (draft.tags || []).filter((t) => t && t.kind === "request" && (holds(t.clause) || holds(t.topic) || holds(t.action))).map((t) => t.id),
    variables: variablesOf(draft).filter((d) => d && d.name !== name && (d.rules || []).some((r) => r && holds(r.write))).map((d) => String(d.name)),
  };
}

/** A team's variable deleted. One still used anywhere is kept and refused as "in use" with its places, read as the change is written. */
function deleteVariable(dir, name) {
  return changeMany(dir, (draft) => {
    const n = String(name || "");
    if (varOwn(n) || !variablesOf(draft).some((d) => d && d.name === n)) return { refused: "gone" };
    const at = variablePlaces(draft, n);
    if (at.replies.length || at.facts || at.scenarios.length || at.variables.length) return { refused: "in use", places: at };
    varPut(draft, n, null);
    return { did: { kind: "variable", name: n, act: "delete" } };
  });
}

/** A name nothing fills mended: another variable put in its place wherever it stands. Refused where the name is a variable after all, or
 *  the other is none. */
function mendVariableName(dir, lost, to) {
  return changeMany(dir, (draft) => {
    const from = String(lost || ""), name = String(to || ""), has = (n) => varOwn(n) || variablesOf(draft).some((d) => d && d.name === n);
    if (!Engine.variableNames().pattern.test(from) || has(from) || !has(name)) return { refused: "name" };
    const did = Object.assign({ mended: true }, renamedDid(draft, from, name));
    return did.places ? { did } : { refused: "no places" };
  });
}

/* ---- the project's own name -------------------------------------------------------------------
 *
 * THE NAME IS PROJECT.JSON'S `displayName` AND THE FOLDER FOLLOWS IT, ALL OR
 * NOTHING: the folder moves first, the name is written after, and a failed write moves the folder back.
 * The older `name` key of a record is neither read nor rewritten (the 2026-09-29 ruling, 0a0e104).
 * `o.from` is the name this one was typed over: where the record holds neither, another writer changed it and nothing is written.
 */
const RENAME_STUCK_REFUSAL = "The name could not be saved, and the folder could not be restored. The catalog is now in {NOW} "
  + "and was in {WAS}. Open it there, or move the folder back manually.";
async function renameProject(dir, name, o) {
  const clean = String(name || "").trim();
  if (!clean) throw refuse("a catalog needs a name");
  const home = path.resolve(String(dir || ""));
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const now = projectName(home, found.project);
  if (o && typeof o.from === "string" && [o.from.trim(), clean].indexOf(now) < 0) return { refused: "changed", name: now }; /* plant:tc-name-from */
  const to = projectDir(path.dirname(home), Engine.fileStem()(clean));
  /* The same folder on disk under another spelling (a change of case, as Windows reads it) is renamed rather than
     refused. It is asked of the disk, not of toLowerCase(), which folds some letters Windows does not. */
  if (to !== home) {
    const same = fs.existsSync(to) && fs.realpathSync.native(to) === fs.realpathSync.native(home);
    if (!same && fs.existsSync(to))
      throw refuse("there is already a folder at {DIR}", { DIR: to });
    /* A share inside the project would move with the folder, away from the desks reading it; the same folder on disk
       moves nothing, so it is not asked. */
    const shares = teamsOf(found.project).length ? placesOf(found.project, o).map((p) => p.folder) : [folderHere(found.project, o)];
    for (const share of shares.filter(Boolean).map((f) => path.resolve(f))) if (!same && insideOf(home, [share]))
      throw refuse("The team reads this catalog from {DIR}, which is inside the catalog's own folder,"
        + " so renaming it would move that folder out of its reach.", { DIR: share });
    renamePatiently(home, to);
  }
  try {
    writeProject(to, Object.assign({}, found.project, { draft: found.draftName, displayName: clean }));
  } catch (e) {
    if (to !== home) {
      try { renamePatiently(to, home); }
      catch { throw refuse(RENAME_STUCK_REFUSAL, { NOW: to, WAS: home }); }
      if (e && typeof e === "object" && e.path) e.path = path.join(home, PROJECT_FILE);
    }
    throw e;
  }
  /* The Undo of a delete or of a bulk act follows the folder, as the page's offer of it does. */
  if (to !== home) [GONE, UNDO].forEach((m) => { if (m.has(home)) { m.set(to, m.get(home)); m.delete(home); } }); /* plant:es-move-undo */
  return { dir: to, was: home, name: clean, id: found.project.id };
}

/* ---- the published file's own name ---------------------------------------------------------------
 *
 * THE ONE ACT THAT RENAMES A FILE DESKS ALREADY READ: it moves the one .ec and records the name, and
 * nothing else on the share, in the archive or in the draft moves (the ring and stats/ are keyed by id).
 */
const CHANGE_TAKEN_REFUSAL = "{FOLDER} already holds a file named {FILE}, so the catalog keeps {NAME}."
  + " Any name not yet in that folder will do.";
const CHANGE_STUCK_REFUSAL = "The name could not be recorded, and the file could not be put back either:"
  + " the catalog file now lies in {FOLDER} as {NOW}, and its record still says {WAS}. Choosing {NOW} under"
  + " Change file name repairs the record, and until then a publish is refused.";
const CHANGE_OTHER_REFUSAL = "{FILE} in {FOLDER} is another catalog's file, so it stays where it is and this"
  + " catalog's file keeps its name.";

async function changeFileName(dir, name, o) {
  const home = path.resolve(String(dir || ""));
  const p = readProject(home);
  const id = String(p.draft.id || p.project.id);
  const from = fixedName(home, p.project, id);
  if (!from) throw new Error("changeFileName is called for a project that has published, and "
    + home + " has not: its first publish fixes the name");
  const slug = await fileSlug(name);
  if (!slug) throw refuse(EMPTY_SLUG_REFUSAL, { TEXT: JSON.stringify(String(name == null ? "" : name)) });
  const to = slug + ".ec";
  if (to === from) return { fileName: from, moved: false, dir: home };
  if (o && typeof o.from === "string" && o.from !== from) return { refused: "changed", fileName: from }; /* as renameProject's */ /* plant:tc-file-from */
  const record = () => writeProject(home, Object.assign({}, p.project, { fileName: to }));
  const folders = (teamsOf(p.project).length ? placesOf(p.project, o).map((x) => x.folder) : [folderHere(p.project, o)]).filter(Boolean).map((f) => path.resolve(f));
  folders.forEach((f) => fs.statSync(f));   /* a share that does not answer throws here, the disk's own refusal */
  const held = folders.filter((f) => fs.existsSync(path.join(f, from)));
  if (!held.length) { record(); return { fileName: to, moved: false, dir: home }; }
  /* One name in every team's folder: each is asked before the first is moved, and what was moved goes back where a later one will not. */
  for (const f of held) {
    if (!holdsId(path.join(f, from), id, o && o.teamKeys)) throw refuse(CHANGE_OTHER_REFUSAL, { FILE: from, FOLDER: f }); /* plant:fp8-rename-keys */
    if (fs.existsSync(path.join(f, to))) throw refuse(CHANGE_TAKEN_REFUSAL, { FOLDER: f, FILE: to, NAME: from });
  }
  const moved = [];
  try {
    for (const f of held) { renamePatiently(path.join(f, from), path.join(f, to)); moved.push(f); }
    record();
  } catch (e) {
    for (const f of moved) {
      try { renamePatiently(path.join(f, to), path.join(f, from)); }
      catch { throw refuse(CHANGE_STUCK_REFUSAL, { FOLDER: f, NOW: to, WAS: from }); }
    }
    throw e;
  }
  return { fileName: to, moved: true, dir: home };
}

/* ---- declaring, ordering and removing a language ------------------------------------------
 *
 * THE FOUR VERBS ARE THE TAG VERBS' SHAPE, deliberately: a declared language is an ordered list
 * a person adds to, moves within and takes out of, and the one above it is the primary. What
 * makes this list different from the tags' is that removing an entry cannot refuse on use - a
 * language is always in use - so the refusal is replaced by a two-step, and the sentence a
 * person meets carries the numbers rather than the word "permanently".
 */

/** A language's own name: the platform's word for it in that language, its first letter large; "" where the platform has none. ui/app.js
 *  has this function too, and tests/card-fields.mjs holds the two to one answer. */
function ownName(code) {
  try {
    /* a locale the platform has no words in would be answered in this computer's language instead */
    if (!Intl.DisplayNames.supportedLocalesOf([code]).length) return "";
    const n = new Intl.DisplayNames([code], { type: "language", fallback: "none" }).of(code) || "";
    const first = n.charAt(0).toLocaleUpperCase(code);
    /* Georgian heads no word with a capital: what its letters raise to is a hand for whole lines */
    return /[\u1c90-\u1cbf]/.test(first) ? n : first + n.slice(1);
  } catch { return ""; }
}

/** What a desk built from the pin can READ, out of the pinned engine's own source, and what each of those languages calls itself: the
 *  two halves of the answer the New project cover and the settings screen both open on. */
function builtLangs() {
  const builtIn = Engine.builtInLangs();
  return { builtIn, endonyms: Object.fromEntries(builtIn.map((c) => [c, ownName(c) || c.toUpperCase()])) };
}

/** The end-user agreement in `lang` (pl, or English for anything else), as the About's "Read the licence"
 *  shows it: packaging/license_<lang>.txt, the installer's own licence page, which electron-builder.js also
 *  ships inside the program for this one reader. Read off the disk the program runs from; nothing is asked
 *  of a network, which is the promise the agreement itself makes. */
function agreementText(lang) {
  const file = new URL("../packaging/license_" + (lang === "pl" ? "pl" : "en") + ".txt", import.meta.url);
  return fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
}

/** The declared set a caller asked for, checked; `fallback` is what nothing asks for. */
function declaredFrom(langs, fallback) {
  const want = Array.isArray(langs) && langs.length ? langs : fallback;
  const out = [];
  for (const x of want) {
    const code = String((x && x.code != null ? x.code : x) || "").trim().toLowerCase();
    if (!LANG_CODE.test(code)) throw refuse(LANG_CODE_REFUSAL, { CODE: JSON.stringify(code) });
    if (out.some(l => l.code === code)) throw refuse(LANG_TWICE_REFUSAL, { CODE: code });
    const label = String((x && x.label) || "").trim()
      || ownName(code) || code.toUpperCase();
    out.push({ code, label });
  }
  if (!out.length) throw refuse(LANG_NONE_REFUSAL);
  return out;
}

/** Whether the platform can name a code, as the page's langName asks it; one it cannot needs a name typed. */
const platformNames = (code) => !!new Intl.DisplayNames(["en"], { type: "language", fallback: "none" }).of(code);

async function addLang(dir, code, label) {
  const want = String(code || "").trim().toLowerCase();
  if (!LANG_CODE.test(want)) throw refuse(LANG_CODE_REFUSAL, { CODE: JSON.stringify(want) });
  return withDraft(dir, (draft) => {
    const langs = draft.langs || (draft.langs = []);
    if (langs.some(l => l && l.code === want)) throw refuse(LANG_TWICE_REFUSAL, { CODE: want });
    const given = String(label || "").trim() || ownName(want);
    /* A value rather than a throw: the page marks the empty Name field with it, as it marks any other. */
    if (!given && !platformNames(want)) return { refused: "no name" };
    const name = given || want.toUpperCase();
    langs.push({ code: want, label: name });
    return { lang: { code: want, label: name } };
  });
}

/** Up or down by `delta` places, and the entry that reaches the head IS the primary: nothing else in the
 *  format says which language a catalog reads first. The refusal at either end is the tag
 *  list's, a value rather than a throw, because pressing an arrow on the top row is not a
 *  mistake a person needs a sentence about.
 *
 *  A LANGUAGE SOME CARDS LACK IS MADE THE PRIMARY ONLY ON THE SECOND ASK, carrying how many
 *  Every card must carry the primary, so one press would otherwise turn
 *  a clean catalog into one the reader refuses. It is removeLang's two-step. */
async function moveLang(dir, code, delta, opts) {
  const o = opts || {};
  return withDraft(dir, (draft) => {
    const langs = draft.langs || [];
    const at = langs.findIndex(l => l && l.code === code);
    if (at < 0) throw new Error("no language " + JSON.stringify(String(code))
      + " in this catalog; moveLang is called with a code the draft it was handed declares");
    const to = at + (Math.trunc(+delta) || 1);
    if (to < 0 || to >= langs.length) return { refused: "at the end", moved: false };
    const was = langs[0].code;
    const keep = langs.splice(at, 1)[0]; langs.splice(to, 0, keep);
    const head = langs[0].code;
    const gap = head === was ? null : langLacking(draft, head);
    if (gap && gap.total && !o.confirm) return Object.assign({ refused: "not confirmed", moved: false,
      lang: head, lacking: gap.cards, lackingIntents: gap.intents, lackingCats: gap.cats, of: (draft.cards || []).length },
      refusalOf(LANG_PRIMARY_REFUSAL,
        { CODE: head, CARDS: counted(gap.cards, "{N} reply", "{N} replies") }));
    return { lang: keep, moved: true, primary: head };
  });
}

/* REMOVING A LANGUAGE DISCARDS ITS TEXT FROM THE DRAFT. Where no archived edition holds that
 * language, nothing else has a copy, and the warning says so. Where one does, that sentence
 * would be false: the edition still holds what was published, and the warning says that instead.
 * Either way the screen says the draft's text can be put back from the publish window's list. The act takes
 * `confirm` and refuses without it, carrying the same counts the screen showed, so a script,
 * an agent and a person all meet a warning that is true.
 *
 * THE GREETING AND THE NOISE WORDS GO WITH IT, and they are not an afterthought: the pinned
 * reader's `v2LangProblems` calls `greet.de` on a catalog that no longer declares de an ERROR,
 * so a removal that left them behind would leave a catalog nothing can load. Measured against
 * the pin rather than remembered.
 */
async function removeLang(dir, code, opts) {
  const o = opts || {};
  return withDraft(dir, (draft) => {
    const langs = draft.langs || [];
    const at = langs.findIndex(l => l && l.code === code);
    if (at < 0) throw new Error("no language " + JSON.stringify(String(code))
      + " in this catalog; removeLang is called with a code the draft it was handed declares");
    if (langs.length < 2) throw refuse(LANG_LAST_REFUSAL, { CODE: code });
    const uses = langUses(draft, code);
    if (!o.confirm) {
      const held = langsHeldInArchive(path.resolve(dir)).has(code);
      /* Removing the primary makes the next one primary without asking about it, so this answer says what that one lacks. */
      const heir = at === 0 ? langs[1].code : "", gap = heir ? langLacking(draft, heir) : null;
      const next = gap ? { next: { lang: heir, lacking: gap.cards, lackingIntents: gap.intents, lackingCats: gap.cats } } : {};
      return Object.assign({ refused: "not confirmed", uses, removed: false, held, langs: langState(draft, path.resolve(dir)) }, next,
        refusalOf(held ? LANG_GOING_HELD_REFUSAL : LANG_GOING_REFUSAL, {
          CODE: code,
          CARDS: counted(uses.cards, "{N} reply", "{N} replies"),
          INTENTS: counted(uses.intents, "{N} scenario", "{N} scenarios"),
          CATS: counted(uses.cats, "{N} category", "{N} categories"),
          PINS: counted(uses.pins, "{N} reply", "{N} replies"),
        }));
    }
    langs.splice(at, 1);
    for (const c of draft.cards || [])
      for (const f of ["title", "body", "note"]) if (c[f]) delete c[f][code];
    for (const t of draft.tags || [])
      for (const f of ["label", "clause", "topic", "action"]) if (t[f]) delete t[f][code];
    /* A topic or an action left with no language goes whole, as saveTag takes it off (board 1018, piece A). */
    for (const t of draft.tags || [])
      for (const f of ["topic", "action"]) if (t[f] && !Object.keys(t[f]).length) delete t[f];
    /* A card pinned to the language goes back to following the language in use (the test architect's F2): a pin to a
       language the catalog no longer declares is one a desk ignores, Studio refuses to set again, and a later add of the
       language would bring back without anyone choosing it. */
    for (const c of draft.cards || []) if (c.lockLang === code) delete c.lockLang; /* plant:f2-pin */
    if (draft.greet) delete draft.greet[code];
    if (draft.stop) delete draft.stop[code];
    /* A revision note a draft carries goes too: the pinned reader refuses one in a language the catalog no longer declares. */
    if (draft.notes) { delete draft.notes[code]; if (!Object.keys(draft.notes).length) delete draft.notes; }
    /* The variables' words in the language go too, as a reply's do; a rule left with none stays, for the desk to write nothing (rename review 7). */
    for (const d of (draft.variables && Array.isArray(draft.variables.list) ? draft.variables.list : []))
      for (const r of (d && Array.isArray(d.rules) ? d.rules : [])) if (r && r.write && typeof r.write === "object") delete r.write[code]; /* plant:lang-off-variables */
    if (draft.commentLang === code) draft.commentLang = langs[0].code;
    /* The mark the list of changes keeps: the change's Undo is then worded as bringing this language back. */
    return { uses, removed: true, primary: langs[0].code, did: { kind: "lang-remove", code } };
  });
}

/** Which language the comments in this catalog are written in, which is an axis of its own: a
 *  catalog may speak five and be commented in one. */
async function setCommentLang(dir, code) {
  return withDraft(dir, (draft) => {
    const langs = draft.langs || [];
    if (!langs.some(l => l && l.code === code))
      throw new Error("no language " + JSON.stringify(String(code)) + " in this catalog;"
        + " setCommentLang is called with a code the draft it was handed declares");
    draft.commentLang = code;
    return { commentLang: code };
  });
}

/* ---- the team at the folder, for the Desks screen (board 834, the sealed team) ---------------------------------------
 * teamFacts reads the folder's team file as this Studio's key judges it; setTeamSealed reads, changes, signs and writes it in
 * one call, because a held team does not cross a thread (src/team.mjs). No team key comes here but a new team's, which the
 * shell has kept under `teamId` before it calls. */
const insideOf = (folder, homes) => homes.some(h => {
  const rel = path.relative(path.resolve(folder), path.resolve(h));
  return !rel || (!rel.startsWith("..") && !path.isAbsolute(rel));
});
/* A desk's key as the desk itself prints it for comparing (the engine's desk-look.js deskKey): the 16 hex of its id. */
const deskPrint = (id) => String(id || "").replace(/^k-/, "");
/* The 16 hex the desks compare for a lead: the public half's own fingerprint, never a keyId a file chose (keyIdFor). */
const leadPrintOf = (publicHex) => keyIdFor(publicHex).slice("studio-".length);

/* EACH DESK'S ETIUDA VERSION, AS THE DESK ALREADY REPORTS IT (the version policy, point 5: the
   Desks table shows each desk's Etiuda version, read from what the desk already reports). A desk says its version in one
   place, the `engine` of its statistics answer (desks/<id>/stats.estat), sealed to the lead's box and signed by the desk;
   it is read here as statsFor reads it, opened and taken only where the roster's key for that folder signed it. A desk with
   no answer yet, or one that does not open, has no version here rather than a guessed one. {desk id: version}. */
function deskVersions(folder, team, keyFile, secret) {
  const out = {};
  if (!folder || !team || !secret) return out;
  const read = readKeyFile(keyFile);
  if (!read) return out;
  let keys = [];
  try { keys = statsKeysOf(read, unlockKey(read, secret)); } catch { keys = []; }
  if (!keys.length) return out;
  const R = Engine.statsRules();
  for (const e of team.roster || []) {
    if (!e || !e.desk || !/^k-[0-9a-f]{16}$/.test(String(e.desk.id))) continue;
    const id = String(e.desk.id);
    let doc = null;
    try { doc = JSON.parse(fs.readFileSync(path.join(folder, "desks", id, "stats.estat"), "utf8").replace(/^\uFEFF/, "")); }
    catch { continue; }
    if (!doc || typeof doc !== "object" || doc.team !== String(team.id)) continue; /* plant:p5-version-team */
    const text = statsOpenAny(R, keys, statsEnvelopeByName(doc), id);
    if (text == null) continue;
    let answer = null;
    try { answer = JSON.parse(text); } catch { continue; }
    if (!R.statsAnswerGenuine(answer, id, String(e.desk.key || ""))) continue; /* plant:p5-version-genuine */
    if (answer && typeof answer.engine === "string" && versionParts(answer.engine)) out[id] = answer.engine;
  }
  return out;
}

/* A desk's statistics opened under the first of `keys` that opens them (src/sign.mjs statsKeysOf), or null. */
function statsOpenAny(R, keys, env, deskId) {
  for (const k of keys) { const text = R.openStatsSealed(k, env, deskId); if (text != null) return text; }
  return null;
}

function teamSummary(team, id, versions) {
  const lists = team.catalogs.indexOf(String(id)) >= 0;
  const v = versions && typeof versions === "object" ? versions : {};
  return { id: team.id, epoch: team.epoch, catalogs: Array.isArray(team.catalogs) ? team.catalogs.length : 0, sealed: team.sealed === true && lists, lists, exportsSealed: team.exportsSealed === true,
    recovery: team.recovery !== undefined,
    ...(teamNameOf(team) ? { name: teamNameOf(team) } : {}), /* plant:summary-team-name */
    ...(team.sharing === "off" ? { sharing: "off" } : {}),
    /* The 16 hex a desk shows the agent to compare once it is let in: the pinned shell's leadPrint, made from the public half. */
    leadPrint: leadPrintOf(team.lead.public),
    roster: team.roster.filter(e => e && e.desk).map(e => {
      const own = personName(e.desk.name), named = personName(rosterName(team, e.desk.id));
      /* What the member says it is, and the door it came by: a label each, granting nothing (board 885, S2). An admitted
         member with no door came by the only door there was before, its request and its code. */
      return { id: e.desk.id, name: named || own || e.desk.id, own: named && own && own !== named ? own : "",
               rosterName: named || null,
               said: own, invite: typeof e.invite === "string" ? e.invite : "",
               key: deskPrint(e.desk.id), admitted: e.wrap !== undefined,
               kind: typeof e.desk.kind === "string" && e.desk.kind ? e.desk.kind : "desk",
               door: e.door === "invitation" || e.door === "auto" ? e.door : e.wrap !== undefined ? "code" : "",
               /* Its Etiuda version as it reports it, "" where it has not. */
               version: typeof v[e.desk.id] === "string" ? v[e.desk.id] : "", /* plant:p5-version-row */ };
    }) };
}

/** The teams of a record this Studio holds no keys for, as a project copied to a new computer names them: this Studio's teams file, read whole,
 *  keeps no row for each. None where teams.json cannot be read, which says nothing of who holds what. */
function letGoRows(project, o) {
  const opts = o || {}, tf = opts.teamsFile || (opts.userData ? teamsFile(opts.userData) : "");
  return tf ? teamsOf(project).filter((r) => teamHeldBy(tf, { team: r.team, rt: r.relay ? String(r.relay.rt || "") : "" }) === "none") : []; /* plant:letgo-held */
}
/** Whether a project's Team screen offers to let go of its team: the one `o.onTeam` names, else its first. */
function letGoOffered(project, o) {
  const row = o && o.onTeam ? teamRow(project, o.onTeam) : teamsOf(project)[0];
  return !!row && letGoRows(project, o).includes(row);
}
const LET_GO_NOT_OFFERED = "This Studio now has that team's keys, or the catalog no longer has a team, so nothing was disconnected.";

/** A project lets go of a team this Studio holds no keys for (a fresh profile after a reinstall, or a projects folder copied to a new
 *  computer), the one `o.onTeam` names, else its first: that team's row comes off its project.json. Nothing else is written: not the draft,
 *  the catalog, the relay, teams.json, the mirror's path or another team's row.
 *  Refused, with nothing written, wherever the Team screen would not have offered it (letGoOffered). */
async function letGoTeam(dir, o) {
  const opts = o || {}, home = path.resolve(String(dir || "."));
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  if (!letGoOffered(found.project, opts)) throw refuse(LET_GO_NOT_OFFERED); /* plant:letgo-refuse */
  writeProject(home, withoutRow(found.project, opts.onTeam || teamsOf(found.project)[0].team)); /* plant:letgo-write */
  return { letGo: true };
}

/** The team's facts for the catalog at `dir`. */
async function teamFacts(dir, o) {
  return teamFactsRead(dir, o);
}
async function teamFactsRead(dir, o) {
  const opts = o || {};
  /* A TEAM WITH NO CATALOG IS READ AT ITS MIRROR (`opts.atFolder`, named by the shell from the team's id): no project is read, so the
     team lists no catalog as this one's and nothing is inside. */
  const own = typeof opts.atFolder === "string" && opts.atFolder !== ""; /* plant:tib-facts-own */
  const home = own ? "" : path.resolve(dir);
  const found = own ? null : projectAt(home);
  if (!own && !found) throw refuse("no catalog in {DIR}", { DIR: home });
  const resolved = own ? opts.atFolder : folderHere(found.project, opts);
  const shown = resolved ? path.resolve(resolved) : null;
  const folder = shown || null;
  const key = readKeyFile(opts.key), id = own ? "" : String(readProject(home).draft.id || "");
  const out = { folder: shown, id, mark: own ? null : ((opts.onTeam ? teamRow(found.project, opts.onTeam) : teamsOf(found.project)[0]) || {}).team || null, signing: key ? key.keyId : "", file: "none", reason: "",
                team: null, inside: false, requests: [], letGo: own ? false : letGoOffered(found.project, opts) };
  if (!folder) return out;
  if (!own) out.inside = insideOf(shown, [home, path.join(home, ARCHIVE)]);
  const read = await readTeam(folder);
  if (!read.team) { out.file = fs.existsSync(read.at) ? "broken" : "none"; return out; }
  /* K8: the key the folder's team trusts, so a Studio with none offers to restore that one before making another. */
  if (read.valid && read.team.lead) {
    out.lead = leadPrintOf(read.team.lead.public);
    out.leadPub = String(read.team.lead.public || "");
    out.leadKeyId = String(read.team.lead.keyId || "");
  }
  const held = key ? await heldTeam(folder, { key: opts.key }) : { team: null, reason: "" };
  if (!held.team) { out.file = held.older ? "older" : "theirs"; out.reason = held.reason; return out; }
  const tf = opts.teamsFile || (opts.userData ? teamsFile(opts.userData) : null);
  if (tf) clearKeyPending(tf, held.team.id, Number(held.team.epoch));
  /* Each desk's version as it reports it, shown on the Team page. */
  const versions = deskVersions(folder, held.team, opts.key, opts.passphrase);
  /* Nobody waits by a request already refused, nor by a taken-off computer's, which is let in at a look by itself or not at all; but for one nobody can
     say whose it was (leftUnnamed), asking since it was taken off. */
  const waitsHere = (id) => { const s = seatAsked(folder, id), p = s && s.certificate ? String(s.certificate.person) : ""; return !!p && !!askedOf(tf, held.team.id, id) && !askedLetIn(tf, held.team.id, id) && leftUnnamed(folder, id, off[id], p); };
  const off = tf ? removedOf(tf, held.team.id) : {}, over = (r) => (!!off[r.id] && !waitsHere(r.id)) || !!(tf && (askedOf(tf, held.team.id, r.id) || {}).done);
  return Object.assign(out, { file: "ours", letGo: false, team: teamSummary(held.team, id, versions),
    requests: listJoins(folder, held.team).filter((r) => !over(r)) }); /* plant:refused-not-waiting */
}

/* THE RECOVERY COPY IS KEPT UNDER THE SIGNING KEY whenever this Studio writes a team whose key it holds (P2): `secret` opens
   the key (src/sign.mjs unlockKey) and the copy is wrapped under what src/team.mjs recoveryOf derives from it, so nothing
   is asked of the lead. A team whose key is not held here keeps whatever copy it had. */
function ownRecovery(team, teamKeys, keyFile, secret) {
  const teamKey = teamKeyOf(teamKeys, team.id, team.epoch);
  return teamKey ? withRecovery(team, teamKey, recoveryOf(keyFile, secret)) : team;
}

/* A TEAM WRITE THAT MET ANOTHER WRITER'S FILE (writeTeam's `stale`: the relay's sync, or another Studio of the lead, landed a newer
   team file between the act's read and its write) runs the act once more from a fresh read, so its change lands on top of the
   other's and neither is lost; the later of two renames stands. A second meeting is thrown as it came. */
async function againIfStale(act) {
  try { return await act(); }
  catch (e) { if (!(e && e.stale)) throw e; } /* plant:team-write-again */
  return act();
}
/* The same for a member change, unless the file that landed moved the team to the key number the key kept for this change names:
   made again, it would take that file for its own write and seal under the wrong key. It is thrown as it came, and the shell keeps
   a relay team's removal waiting for keysAndRemovals, which makes it on top of the newest file. */
async function againIfStaleSameKey(dir, keyFile, o, act) {
  try { return await act(); }
  catch (e) {
    if (!(e && e.stale)) throw e;
    const opts = o || {};
    if (opts.nextEpoch != null) {
      const h = await heldAtProject(dir, keyFile, opts);
      if (h.team && Number(h.team.epoch) === Number(opts.nextEpoch)) throw e; /* plant:team-write-same-key */
    }
  }
  return act();
}

/** Seal what this project's team publishes, or not. No team is made here: with none at the project's place a Sealed is refused, and
 *  a team this Studio kept for it (`o.kept`) is put back where its file has gone. Plain writes the team saying so, and this project's row for it. `o.key` and `o.passphrase`, the key's
 *  secret, sign; `o.teamKeys` refresh the recovery copy. */
async function setTeamSealed(dir, sealed, o) {
  const opts = o || {}, home = path.resolve(dir), on = sealed === true;
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const sealedAt = folderHere(found.project, opts);
  const shown = sealedAt ? path.resolve(sealedAt) : null;
  if (!shown) throw refuse("Assign this catalog to a team before publishing.");
  const folder = shown;
  const key = readKeyFile(opts.key);
  if (!key) throw refuse("A team file is signed with this Studio's signing key, and Settings shows there is none yet.");
  if (on && insideOf(shown, [home, path.join(home, ARCHIVE)]))
    throw refuse("This catalog is kept inside {FOLDER}, so a sealed copy there would sit beside the catalog in the"
      + " clear; nothing was changed.", { FOLDER: shown });
  const id = String(readProject(home).draft.id || "");
  const read = await readTeam(folder);
  if (!read.team && fs.existsSync(read.at))
    throw refuse("The team file in {FOLDER} does not read whole, so it is left as it is.", { FOLDER: shown });
  let base = null;
  if (read.team) {
    /* An older file of this Studio's own team put back is neither written over nor taken for another's. */
    const held = await heldTeam(folder, { key: opts.key });
    if (held.older) throw refuse("The team file in {FOLDER} is older than one this Studio has already seen, so it is left as it is.",
      { FOLDER: shown });
    if (!held.team) throw refuse("The team file in {FOLDER} is not this Studio's own, so it is left as it is.", { FOLDER: shown });
    base = held.team;
  } else if (opts.kept) {
    const copy = await heldCopy(opts.kept, { key: opts.key });
    if (!copy.team) throw new Error("the team file this Studio kept for " + folder + " does not hold: " + copy.reason);
    base = copy.team;
  }
  if (!on && base && Array.isArray(base.catalogs) && base.catalogs.length > 1) { /* plant:td-plain-two */
    throw refuse("Publishing cannot be set to Plain for a team with more than one catalog. Nothing was changed.");
  }
  /* A team is started by its own verb (startRelayTeam), never by sealing a catalog that is on none. */
  if (!base && on) throw refuse("Assign this catalog to a team before publishing.");
  const team = base ? withSealed(base, on, id) : null;
  let written = null;
  if (team) {
    if (!opts.passphrase) throw notOpened();
    /* A kept copy below the floor kept for it is refused by writeTeam itself, which writes nothing; said here as heldTeam's
       older file is said above (board 929). */
    try {
      written = (await writeTeam(folder, ownRecovery(team, opts.teamKeys, opts.key, opts.passphrase),
        { key: opts.key, passphrase: opts.passphrase })).team;
    } catch (e) {
      if (e && e.older === true) throw refuse("The team file in {FOLDER} is older than one this Studio has already seen, so it is left as it is.",
        { FOLDER: shown });
      throw e;
    }
  }
  /* The lead choosing Sealed marks the project now, not at the first sealed publish: between the two the team file alone
     decided, and a file taken away sent that publish out in the clear (the test architect's read; tests/team-desks.mjs
     td2i). exportEdition keys on the same mark. */
  const row = written ? teamRow(found.project, written.id) || (on ? { team: written.id, folder: shown } : null) : null;
  if (row) writeProject(home, withRow(Object.assign({}, found.project, { draft: found.draftName }), plainRow(row, !on)));
  return { folder: shown, team: written ? teamSummary(written, id) : null,
           written: written ? JSON.parse(JSON.stringify(written)) : null };
}

/** A team, made on the Etiuda relay (board 926).
 *  The shell has kept the team's key (`o.teamId`, epoch 1) and the mirror (`o.mirror`, named by `o.rt`; src/team-store.mjs
 *  keepRelay) before it calls, and `o.url` is where this build makes new teams (src/relay.mjs NEW_TEAMS_URL). This writes the
 *  signed team file into the mirror, sealed by default as a new team is, with the relay as its channel and the ring inside it
 *  (src/team.mjs withChannel). The team is made on its own: it lists no catalog and no project is read or written; a catalog
 *  joins it afterwards (chooseTeam), which carries the catalog's latest edition in and points the project at the mirror. The
 *  first argument is kept for the thread's call and is always null: given a catalog's folder this refuses with nothing written.
 *  The relay's own space is not made here: the runner makes it for every kept relay team (src/relay.mjs relayRunner). A failure
 *  leaves nothing behind: the team file this call wrote goes, and the mirror folder where this call made it and it is empty. */
async function startRelayTeam(dir, o) {
  if (dir != null && dir !== "") throw new Error("a team on the server is made on its own and takes no catalog; a catalog joins it by chooseTeam, and nothing was written"); /* plant:ton-own */
  const opts = o || {};
  const key = readKeyFile(opts.key);
  if (!key) throw refuse("A team file is signed with this Studio's signing key, and Settings shows there is none yet.");
  if (!/^t-[0-9a-f]{16}$/.test(String(opts.teamId || "")))
    throw new Error("a new team is named by the id its key was kept under, and none was given; nothing was written");
  const mirror = path.resolve(String(opts.mirror || ""));
  if (!/^[0-9a-f]{32}$/.test(String(opts.rt || "")) || path.basename(mirror) !== String(opts.rt))
    throw new Error("a team on the server is kept in the folder named by its id there, and none was given; nothing was written");
  if (!opts.passphrase) throw notOpened();
  /* A name typed in the cover, its whitespace collapsed as the pinned engine collapses it; none typed leaves the team unnamed. */
  const typed = opts.name == null || opts.name === "" ? "" : Engine.teamNameRules().v2TeamNameClean(opts.name);
  let team = newTeam(Object.assign({ id: opts.teamId, catalogs: [], lead: { keyId: key.keyId, public: key.public }, sealed: true, exportsSealed: true },
    typed ? { name: typed } : {})); /* plant:start-team-name */
  team = withChannel(team, { kind: "relay", rt: String(opts.rt), url: String(opts.url || "") }, { format: RING_FORMAT, kind: RING_KIND, keys: [] }); /* plant:rs926-channel */
  team = ownRecovery(team, opts.teamKeys, opts.key, opts.passphrase);
  const madeDir = !fs.existsSync(mirror);
  fs.mkdirSync(mirror, { recursive: true });
  let written;
  try {
    written = (await writeTeam(mirror, team, { key: opts.key, passphrase: opts.passphrase })).team;
  } catch (e) {
    /* A refusal before the write (another writer's file, or one that will not be read) leaves that file where it is. */
    if (!(e && (e.stale || e.unreadable))) { try { fs.unlinkSync(teamPath(mirror)); } catch { /* never written */ } }
    if (madeDir) { try { fs.rmdirSync(mirror); } catch { /* not empty, or gone */ } } /* plant:rs926-undo */
    throw e;
  }
  return { team: teamSummary(written, ""), written: JSON.parse(JSON.stringify(written)) };
}

/** The catalog's file at each of its teams, [{team, ecAt}], or none before its name is fixed. */
function filesOf(home, project, id, o) {
  const name = fixedName(home, project, id, home);
  return name ? placesOf(project, o).filter((p) => p.folder).map((p) => ({ team: p.team, ecAt: path.join(path.resolve(p.folder), name) })) : [];
}
/* THE SENTENCES OF A CHOOSE (board 962 stage 5, T3). English until the copywriter words them; the shell's own are beside its handler. */
const CHOOSE_NOT_OURS = "The team file in {FOLDER} is not the team this Studio leads, so this catalog did not join it.";
const CHOOSE_NOT_SEALED = "This team's catalogs go out in the clear, so another catalog cannot join it.";
const CHOOSE_TAKEN = "{FOLDER} already holds {FILE}, which is another catalog, so this catalog did not join the team. Under another file name it can.";

/** A catalog joins a sealed team this Studio leads, beside any it is on already. The shell has
 *  checked what only it knows (no move or handover under way, the relay told, the grant) inside the team's lock, and names the
 *  team's place: `o.teamId`, `o.folder` (what the project will publish to, the relay's mirror), `o.work` (where
 *  the team file is read and written), `o.relay` {rt, url}, `o.key`, `o.passphrase` and `o.teamKeys`.
 *
 *  IN THIS ORDER, SO A STOP AT ANY POINT LEAVES NOTHING A DESK MISREADS AND A SECOND PRESS FINISHES IT: the refusals, before
 *  anything is written; the team file listing the catalog, with the lead's ring entry for it where the team carries a ring (a
 *  team listing a catalog with no file at its root names no edition in the head, so a desk sees nothing yet); the catalog's
 *  latest published edition carried in, sealed under the team key (src/publish.mjs carryEdition: nothing where the latest is
 *  unsigned or signed by another key, and then the catalog reaches the team at its next publish); the team's row in the project
 *  last, owing that edition until the relay holds it. A second press finds the id listed and skips the team write. No other team's row,
 *  file or place is touched. */
async function chooseTeam(dir, o) {
  const opts = o || {}, home = path.resolve(String(dir || "."));
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const key = readKeyFile(opts.key);
  if (!key) throw refuse("A team file is signed with this Studio's signing key, and Settings shows there is none yet.");
  const teamId = String(opts.teamId || "");
  if (!/^t-[0-9a-f]{16}$/.test(teamId)) throw new Error("a team is named by its id, and none was given; nothing was written");
  const shown = path.resolve(String(opts.folder || "")), work = path.resolve(String(opts.work || opts.folder || ""));
  if (!opts.folder || !fs.existsSync(work)) throw refuse(CHOOSE_NOT_OURS, { FOLDER: shown });
  const id = String(readProject(home).draft.id || "");
  /* 1. The team as this key leads it, not older than seen, and sealed: a Plain team cannot seal the joining catalog. */
  const held = await heldTeam(work, { key: opts.key });
  if (!held.team || held.team.id !== teamId) throw refuse(CHOOSE_NOT_OURS, { FOLDER: shown }); /* plant:choose-ours */
  if (held.team.sealed !== true) throw refuse(CHOOSE_NOT_SEALED); /* plant:choose-sealed */
  if (!opts.relay || held.team.channel.rt !== String(opts.relay.rt)) throw refuse(CHOOSE_NOT_OURS, { FOLDER: shown });
  /* 2. The file name this catalog publishes under, where it is fixed, must not be another catalog's file at the team's root. */
  const name = fixedName(home, found.project, id, home);
  if (name && fs.existsSync(path.join(work, name)) && !holdsId(path.join(work, name), id, opts.teamKeys)) /* plant:choose-taken */
    throw refuse(CHOOSE_TAKEN, { FOLDER: shown, FILE: name });
  if (!opts.passphrase) throw notOpened();
  /* 3. The team lists the catalog, and vouches for it in its ring where it carries one; a stale refusal reads the file once more. */
  let written = held.team;
  if (written.catalogs.indexOf(id) < 0) {
    const entry = await entryFor(key, id);
    for (let round = 0; ; round++) {
      const base = round ? (await heldTeam(work, { key: opts.key })).team : written;
      if (!base || base.id !== teamId || base.sealed !== true) throw refuse(CHOOSE_NOT_OURS, { FOLDER: shown });
      if (base.catalogs.indexOf(id) >= 0) { written = base; break; }
      try {
        written = (await writeTeam(work, ownRecovery(withCatalog(base, id, entry, found.project.adoptedFrom),opts.teamKeys, opts.key, opts.passphrase),
          { key: opts.key, passphrase: opts.passphrase })).team;
        break;
      } catch (e) {
        if (e && e.stale && round === 0) continue;
        if (e && e.older === true) throw refuse("The team file in {FOLDER} is older than one this Studio has already seen, so it is left as it is.", { FOLDER: shown });
        throw e;
      }
    }
  }
  if (opts.stopAfter === 4) throw new Error("stopped after step 4, as the gate asked");
  /* 4. The latest published edition comes along, sealed under the team key (CARRY_TAKEN_REFUSAL refuses another catalog's file). */
  const carried = await carryEdition({ project: home, folder: work, team: teamId, key: opts.key, teamKeys: opts.teamKeys, from: filesOf(home, found.project, id, opts) }); /* plant:choose-carry */
  /* The head names what the team leads, and the relay's runner writes it at its next sync, from the root this choose leaves behind. */
  if (opts.stopAfter === 5) throw new Error("stopped after step 5, as the gate asked");
  /* 5. The project publishes to the team's place too from now on, and to the places it did. */
  const now = projectAt(home), had = teamRow(now.project, teamId) || { team: teamId };
  const row = Object.assign({}, had, { folder: shown, relay: { rt: String(opts.relay.rt), url: String(opts.relay.url || ""), lead: key.public } });
  /* A team that already has another computer's revision is level only after the next publish, and its row says so. */
  const other = carried || !name ? "" : otherStands(home, { ecAt: path.join(work, name), id, teamKeys: opts.teamKeys });
  writeProject(home, withRow(Object.assign({}, now.project, { draft: now.draftName }), carried ? owingRow(row, carried.edition, "") : other ? owingRow(row, other, "other") : row)); /* plant:choose-project */
  return { folder: shown, team: teamSummary(written, id), written: JSON.parse(JSON.stringify(written)), carried: !!carried };
}

/* THE SENTENCES OF A LEAVE (board 962 stage 6, U1). English until the copywriter words them. */
const LEAVE_NOT_OURS = "The team file in {FOLDER} is not the team this Studio leads, so the catalog was not taken off it. Nothing was changed.";
const LEAVE_OLDER = "The team file in {FOLDER} is older than one this Studio has already seen, so it is left as it is."; // the choose's own sentence

/** A catalog leaves its team (board 962 stage 6, 3.1): `dir` is its project, or null for a catalog the
 *  team lists whose project is not in this library, named then by `o.catalog`. The shell has checked what only it knows inside the
 *  team's lock (no move or handover of the team under way, the relay told, the grant) and names the team's place as it does for
 *  chooseTeam: `o.teamId`, `o.folder` (the relay's mirror), `o.work` (where the team's files are read and written),
 *  `o.relay` {rt, url}, `o.root` the library (every project of the team on this catalog is let go, not only `dir`),
 *  `o.key`, `o.passphrase` and `o.teamKeys`.
 *
 *  IN THIS ORDER, SO A STOP AT ANY POINT LEAVES NOTHING A DESK MISREADS AND A SECOND PRESS FINISHES IT:
 *  1. the team as this key leads it, not older than seen;
 *  2. the team file no longer listing the catalog, nor vouching any key for it in its ring, rev plus one; a stale refusal reads the
 *     file once more. From here no desk's headView names the catalog and no desk seals a copy of it under the team key;
 *  3. the head rewritten to the editions the team still leads, or deleted where it leads none, by the relay's runner at its next sync,
 *     from the root this leave leaves behind;
 *  4. the catalog's files at the team's root taken out: each .ec sealed for this team that opens, under a key this Studio holds, as
 *     this catalog, and nothing else. The relay's runner owes each as a deletion, after its writes;
 *  5. the catalog's entries in etiuda-ring.json at the root dropped: the runner would copy a stale one back into the team file's ring (ringIn);
 *  6. every library project of the team on this catalog without the team's row, and what it was owed with it. Its other teams' rows, places
 *     and files are not touched; off its last team it publishes nowhere until it is given a team.
 *  A second press finds the id unlisted and skips the team write, and finds no file to take out. */
async function leaveTeam(dir, o) {
  const opts = o || {};
  const key = readKeyFile(opts.key);
  if (!key) throw refuse("A team file is signed with this Studio's signing key, and Settings shows there is none yet.");
  const teamId = String(opts.teamId || "");
  if (!/^t-[0-9a-f]{16}$/.test(teamId)) throw new Error("a team is named by its id, and none was given; nothing was written");
  const shown = path.resolve(String(opts.folder || "")), work = path.resolve(String(opts.work || opts.folder || ""));
  if (!opts.folder || !fs.existsSync(work)) throw refuse(LEAVE_NOT_OURS, { FOLDER: shown });
  const home = dir ? path.resolve(String(dir)) : null;
  const found = home ? projectAt(home) : null;
  if (home && !found) throw refuse("no catalog in {DIR}", { DIR: home });
  const id = found ? String(readProject(home).draft.id || "") : String(opts.catalog || "");
  if (!id) throw new Error("a catalog is named by its id, and none was given; nothing was written");
  /* 1. The team as this key leads it. */
  const held = await heldTeam(work, { key: opts.key });
  if (held.older) throw refuse(LEAVE_OLDER, { FOLDER: shown });
  if (!held.team || held.team.id !== teamId) throw refuse(LEAVE_NOT_OURS, { FOLDER: shown }); /* plant:leave-ours */
  if (!opts.relay || held.team.channel.rt !== String(opts.relay.rt)) throw refuse(LEAVE_NOT_OURS, { FOLDER: shown });
  if (!opts.passphrase) throw notOpened();
  /* 2. The team stops listing the catalog, and its ring stops vouching for it. */
  const listsIt = (t) => t.catalogs.indexOf(id) >= 0 || (!!t.ring && Array.isArray(t.ring.keys) && t.ring.keys.some((k) => k && String(k.catalog) === id));
  let written = held.team;
  if (listsIt(written)) {
    for (let round = 0; ; round++) {
      const base = round ? (await heldTeam(work, { key: opts.key })).team : written;
      if (!base || base.id !== teamId) throw refuse(LEAVE_NOT_OURS, { FOLDER: shown });
      if (!listsIt(base)) { written = base; break; }
      try {
        const next = ownRecovery(withoutCatalog(base, id), opts.teamKeys, opts.key, opts.passphrase);
        written = (await writeTeam(work, next, { key: opts.key, passphrase: opts.passphrase })).team; /* plant:leave-team-write */
        break;
      } catch (e) {
        if (e && e.stale && round === 0) continue;
        if (e && e.older === true) throw refuse(LEAVE_OLDER, { FOLDER: shown });
        throw e;
      }
    }
  }
  if (opts.stopAfter === 2) throw new Error("stopped after step 2, as the gate asked");
  /* 3. The head names only what the team still leads, and the relay's runner rewrites it at its next sync, from the root this leave
     leaves behind, so there is nothing to do here. */
  if (opts.stopAfter === 3) throw new Error("stopped after step 3, as the gate asked");
  /* 4. The catalog's files at the root go: sealed for this team and opening as this catalog, nothing else. */
  let removed = 0, names = [];
  try { names = fs.readdirSync(work, { withFileTypes: true }).filter((e) => e.isFile() && /\.ec$/i.test(e.name)).map((e) => e.name).sort(); } catch { names = []; }
  for (const name of names) {
    const at = path.join(work, name);
    let doc = null;
    try { doc = readJson(at); } catch { doc = null; }
    if (!doc || doc.kind !== Engine.sealRules().SEALED_KIND || doc.team !== teamId || !holdsId(at, id, opts.teamKeys)) continue;
    fs.unlinkSync(at); /* plant:leave-take-file */
    removed++;
  }
  if (opts.stopAfter === 4) throw new Error("stopped after step 4, as the gate asked");
  /* 5. The ring file at the root vouches nothing for the catalog. Taking a key out of a ring stays an administrator's act
     (src/ring.mjs); this takes out a catalog that has left the folder, every key for it at once. */
  let ring = null;
  try { ring = readRingFile(ringPath(work)); } catch { ring = null; }
  if (ring && ring.doc.keys.some((k) => k && String(k.catalog) === id)) {
    const keep = ring.doc.keys.filter((k) => !(k && String(k.catalog) === id));
    if (keep.length) {
      writeWhole(ring.file, JSON.stringify(Object.assign({}, ring.doc, { keys: keep }), null, 1) + "\n"); /* plant:leave-ring */
    } else fs.unlinkSync(ring.file);
  }
  if (opts.stopAfter === 5) throw new Error("stopped after step 5, as the gate asked");
  /* 6. Every library project of the team on this catalog lets the team go. */
  const homes = teamProjects(opts.root, teamId, opts.placed).filter((t) => { try { return String(readProject(t.dir).draft.id || "") === id; } catch { return false; } })
    .map((t) => path.resolve(t.dir));
  if (home && homes.indexOf(home) < 0) homes.push(home);
  let freed = 0;
  for (const h of homes) {
    const f = projectAt(h);
    if (!f || !rowsOf(f.project).some((r) => r.team === teamId)) continue;
    writeProject(h, withoutRow(Object.assign({}, f.project, { draft: f.draftName }), teamId)); /* plant:leave-project */
    freed++;
  }
  return { team: teamSummary(written, id), written: JSON.parse(JSON.stringify(written)), removed, freed };
}

/** Takes back what startRelayTeam wrote, for a failure that came after it (board 926, the test architect's edit E1): the shell
 *  threw after the thread's writes landed, its own record of the team or the thread's reply being what failed, and a team
 *  forgotten there with its file left behind could neither be pressed again nor be read. This takes the team file out of the
 *  mirror where it is this team's own, and the mirror folder where it is empty. It touches only what is this team's: a mirror
 *  holding another team's file or a file that will not read is left as it is, and it is safe to run where nothing was written,
 *  or twice. A team is made on its own and no project is read or written, so the first argument is always null; given a
 *  catalog's folder this refuses, as startRelayTeam does. */
async function undoRelayTeam(dir, o) {
  if (dir != null && dir !== "") throw new Error("a team on the server is made on its own and takes no catalog, so none is put back; nothing was changed"); /* plant:ton-undo-own */
  const opts = o || {};
  if (!/^t-[0-9a-f]{16}$/.test(String(opts.teamId || "")))
    throw new Error("a team to take back is named by its id, and none was given; nothing was changed");
  const mirror = path.resolve(String(opts.mirror || ""));
  if (!/^[0-9a-f]{32}$/.test(String(opts.rt || "")) || path.basename(mirror) !== String(opts.rt))
    throw new Error("a team on the server is kept in the folder named by its id there, and none was given; nothing was changed");
  const read = await readTeam(mirror);
  if (read.team && read.team.id === opts.teamId) fs.unlinkSync(teamPath(mirror)); /* plant:rs926-unlink */
  try { fs.rmdirSync(mirror); } catch { /* not empty, or gone */ }
  return { undone: true };
}

/** Hands the team at `dir` (or `o.folder`) to the new signing key `o.key`: appends the handover step signed by `o.oldKey`,
 *  updates the lead to the new key, raises the rev at the same epoch, updates the ring, and writes the signed team file.
 *  THE LEAD BOX FOLLOWS THE HANDOVER'S REASON (the ruling), `o.reason`: "new-computer" carries the old
 *  key's box into the new key file, so a desk away across the handover and a later key change still finds its copy;
 *  "other-hands", or no reason (the behaviour before the ruling), gives the new key a box of its own, so once the team's keys
 *  next change the old key opens nothing published after that. Returns { team, written, box: "kept" or "fresh", desks }, where
 *  `desks` are the admitted desks on the roster at the handover, whom a fresh box may leave behind. */
/* The folders under `root`, and the absolute ones in `placed`, where a project may be. */
function projectDirsUnder(root, placed) {
  let names = [];
  if (root) { try { names = fs.readdirSync(path.resolve(String(root)), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name); } catch { names = []; } }
  return names.map((n) => path.join(path.resolve(String(root)), n))
    .concat((Array.isArray(placed) ? placed : []).filter((d) => typeof d === "string" && path.isAbsolute(d)).map((d) => path.resolve(d)));
}

/* THE CATALOGS BEHIND THE SEALED FILES A HANDOVER COULD NOT OPEN, each once: [{catalog, name}]. A sealed file cannot be read, so
   it is matched to a project in `dirs` by the name a publish of that project writes (fixedName), else to the team catalog id its
   file name begins with (`<id>.ec`, `<id>-2.ec`). The name is the project's (projectName: its displayName, else its folder's);
   with no project, the catalog id, else the file's own stem. */
function unsignedCatalogs(files, catalogs, dirs) {
  if (!files.length) return [];
  const projects = [];
  for (const dir of dirs) {
    let f = null;
    try { f = projectAt(dir); } catch { f = null; }
    if (f && f.project && !projects.some((x) => path.resolve(x.dir) === path.resolve(dir))) projects.push({ dir, project: f.project });
  }
  const out = [], seen = new Set();
  for (const file of files) {
    const stem = file.replace(/\.ec$/i, "");
    let p = projects.find((x) => { try { return fixedName(x.dir, x.project, String(x.project.id || "")) === file; } catch { return false; } }) || null;
    let id = p ? String(p.project.id || "") : "";
    if (!p) {
      id = catalogs.map(String).filter((c) => stem === c || stem.startsWith(c + "-")).sort((a, b) => b.length - a.length)[0] || "";
      p = id ? projects.find((x) => String(x.project.id || "") === id) || null : null;
    }
    const name = p ? projectName(p.dir, p.project) : (id || stem);
    const key = id ? "id:" + id : "name:" + name;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ catalog: id, name });
  }
  return out;
}

/* The projects under `root` whose project.json names team `teamId` among its teams: [{dir, project}], the project as projectAt reads it
   with its draft's name, so writeProject keeps it whole. None where no root is given. */
function teamProjects(root, teamId, placed) {
  if (!root || !teamId) return [];
  let names = [];
  try { names = fs.readdirSync(path.resolve(String(root)), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name); } catch { names = []; }
  /* a catalog the lead pointed at, outside the catalogs folder, is one of the library's too (listProjects) */
  const dirs = names.map((n) => path.join(path.resolve(String(root)), n))
    .concat((Array.isArray(placed) ? placed : []).filter((d) => typeof d === "string" && path.isAbsolute(d)).map((d) => path.resolve(d))); /* plant:leave-placed */
  const out = [];
  for (const dir of dirs) {
    let found = null;
    try { found = projectAt(dir); } catch { found = null; }
    if (found && found.project && rowsOf(found.project).some((r) => r.team === String(teamId)))
      out.push({ dir, project: Object.assign({}, found.project, { draft: found.draftName }) });
  }
  return out;
}

async function handoverTeam(dir, o) { return againIfStale(() => handoverTeamOnce(dir, o)); }
async function handoverTeamOnce(dir, o) {
  const opts = o || {}, home = path.resolve(String(dir || "."));
  const found = projectAt(home);
  const resolved = found ? folderHere(found.project, opts) : null;
  const folder = opts.folder ? path.resolve(String(opts.folder)) : (resolved ? path.resolve(resolved) : home);

  const tf = opts.teamsFile || (opts.userData ? teamsFile(opts.userData) : "");

  const oldRead = readKeyFile(opts.oldKey);
  if (!oldRead) throw new Error("no old key at " + opts.oldKey);
  const oldOpen = unlockKey(oldRead, opts.oldPassphrase);

  const newRead = readKeyFile(opts.key);
  if (!newRead) throw new Error("no new key at " + opts.key);
  const newOpen = unlockKey(newRead, opts.passphrase);

  /* The file as this handover reads it, taken first: writeTeam's own look cannot see a change landed under the old lead's key, as the
     file it replaces names another lead, so the write replaces only these bytes. */
  let readFirst = null;
  try { readFirst = fs.readFileSync(teamPath(folder)); } catch { readFirst = null; }
  const heldOld = await heldTeam(folder, { key: opts.oldKey });
  if (!heldOld.team) {
    /* A handover stopped after its team file landed is finished from the re-sign: the step is not signed or written again. */
    const handed = await handedAlready(folder, opts, oldOpen, newOpen); /* plant:handover-resume */
    if (handed) {
      const oldBox = openLeadBox(oldRead, oldOpen), newBox = openLeadBox(newRead, newOpen);
      return finishHandover({ home, found, folder, opts, oldRead, newOpen, written: handed, held: handed,
        tk: openRecovery(handed, recoverySecret(newOpen)) || teamKeyFor(handed, opts.key, opts.passphrase, "", opts.teamKeys),
        box: oldBox && newBox && newBox.public === oldBox.public ? "kept" : "fresh", desks: rosterDesks(handed) });
    }
    throw new Error("old team leader does not hold team at " + folder + (heldOld.reason ? ": " + heldOld.reason : ""));
  }
  /* The team key at the held epoch, opened once here and used again by the re-sign below. Where none opens, the handover still
     completes (it is how a lead recovers from a lost computer): those editions are left as they are and named in `unsigned`. */
  const tk = openRecovery(heldOld.team, recoverySecret(oldOpen))
    || teamKeyFor(heldOld.team, opts.oldKey, opts.oldPassphrase, "", opts.teamKeys);

  const newLead = { keyId: newOpen.keyId, public: newOpen.public };
  const oldBox = openLeadBox(oldRead, oldOpen);
  /* plant:lead-box-why */
  const keepBox = opts.reason === "new-computer";
  let leadBox = null;
  /* plant:lead-box-keep */
  if (keepBox && oldBox) {
    /* A new key that already carries a box of its own cannot take the team's (keepLeadBox), said to the lead in the copywriter's
       words (0008906f). findOldKey finds the team's old key by the lead the team names, so setting the used key aside and making
       a fresh one leaves the handover's old key where it was. */
    try { leadBox = keepLeadBox(newRead, newOpen, oldBox); }
    catch (e) {
      /* plant:lb-used-key */
      if (/already carries a box of its own/.test(String(e && e.message))) throw refuse("The handover cannot be completed from this computer. Start a new team on the Team page instead.");
      throw e;
    }
  } else {
    leadBox = ensureLeadBox(newRead, newOpen);
    if (oldBox && leadBox && leadBox.public === oldBox.public)
      throw new Error("the new key carries the old key's box, so it cannot have a box of its own for this team; nothing was written");
  }
  if (leadBox && leadBox.public) newLead.box = leadBox.public;
  const boxSaid = oldBox && leadBox && leadBox.public === oldBox.public ? "kept" : "fresh";
  const atHandover = rosterDesks(heldOld.team);

  const step = {
    format: 1,
    kind: "etiuda-team-handover",
    team: heldOld.team.id,
    from: { keyId: oldOpen.keyId, public: oldOpen.public },
    to: { keyId: newOpen.keyId, public: newOpen.public },
    sig: { alg: "Ed25519", keyId: oldOpen.keyId, value: "" }
  };
  const blob = Engine.relayRules().blob;
  const bytes = blob.handoverSignedBytes(step);
  step.sig.value = crypto.sign(null, bytes, oldOpen.privateKey).toString("hex");
  if (!blob.handoverGenuine(step, heldOld.team.id, oldOpen)) throw new Error("handover step could not be verified");

  let teamDoc = withHandover(heldOld.team, step, newLead, opts.same === true);

  /* Reseal recovery and leadBook under new recovery secret */
  /* plant:handover-rebind */
  if (true) {
    const oldRec = recoverySecret(oldOpen);
    const newRec = recoverySecret(newOpen);
    if (tk && heldOld.team.recovery) {
      teamDoc = withRecovery(teamDoc, tk, newRec);
    }
    if (heldOld.team.leadBook) {
      const book = openLeadBook(heldOld.team, oldRec);
      if (book) sealLeadBook(teamDoc, newRec, book);
    }
  }

  /* Update both rings: the file beside the catalogs, and the one inside the team file. */
  const catalogs = Array.isArray(teamDoc.catalogs) ? teamDoc.catalogs : [];
  const ringFile = ringPath(folder);
  for (const catId of catalogs) {
    try {
      const entry = await entryFor(newRead, catId);
      addToRing(ringFile, entry);
    } catch { /* folder may not have ring file yet */ }
  }

  const ringDoc = { format: RING_FORMAT, kind: RING_KIND, keys: teamDoc.ring && Array.isArray(teamDoc.ring.keys) ? teamDoc.ring.keys.slice() : [] };
  for (const catId of catalogs) {
    if (!ringDoc.keys.some((e) => e && e.catalog === catId && e.public === newOpen.public)) {
      ringDoc.keys.push({ catalog: catId, keyId: newOpen.keyId, alg: "Ed25519", public: newOpen.public });
    }
  }
  teamDoc = withChannel(teamDoc, teamDoc.channel, ringDoc);

  /* Carry over rev floor across handover */
  const hadFloor = revFloor(opts.oldKey, heldOld.team.id) || { epoch: heldOld.team.epoch, rev: (heldOld.team && heldOld.team.rev) || 0 };
  raiseRevFloor(opts.key, Object.assign({}, heldOld.team, hadFloor));

  if (tf && heldOld.team.channel) keepAsks(tf, heldOld.team, heldOld.team.channel.rt); /* plant:handover-authors */
  /* What was answered here is the same person's, or somebody else's before them; where the service could not say which, it is left as it is. */
  if (tf) for (const h of homesOf(tf, heldOld.team.id)) {
    if (opts.same === true) keepFormer(h.home, oldOpen.keyId, answersKey(oldOpen, heldOld.team.id, h.catalog)); /* plant:aa-former */
    else if (opts.same === false) setAsideAnswers(h.home, oldOpen.keyId); /* plant:aa-other */
  }
  const written = (await writeTeam(folder, teamDoc, Object.assign({ key: opts.key, passphrase: opts.passphrase }, readFirst ? { was: readFirst } : {}))).team; /* plant:handover-was */
  return finishHandover({ home, found, folder, opts, oldRead, newOpen, written, held: heldOld.team, tk, box: boxSaid, desks: atHandover });
}

/* The desks the team's key is wrapped for, by id. */
function rosterDesks(team) {
  return (Array.isArray(team && team.roster) ? team.roster : []).filter((e) => e && e.desk && e.wrap !== undefined).map((e) => String(e.desk.id));
}

/* The team at `folder` held under the new key, only where its handover list leads from the old key to the new one, in one step or several,
   each signed by the key before it: a handover's own team file, landed by an earlier call that stopped after it. Else null. */
async function handedAlready(folder, opts, oldOpen, newOpen) {
  let held = null;
  try { held = (await heldTeam(folder, { key: opts.key })).team; } catch { held = null; }
  if (!held) return null;
  return Engine.relayRules().blob.handedTo(held, { keyId: oldOpen.keyId, public: oldOpen.public }) ? held : null;
}

/* THE HANDOVER AFTER ITS TEAM FILE LANDED: the old key's floor, the re-sign and every project's lead. A second call runs this
   alone; an edition the new lead already signed is not the old lead's, so the re-sign passes over it. `held` is the team as
   the old lead held it, `written` as the new lead's file names it. */
async function finishHandover(c) {
  const { home, found, folder, opts, oldRead, newOpen, written, held, tk } = c;
  const catalogs = Array.isArray(written.catalogs) ? written.catalogs : [];
  const unsigned = [];

  /* Keep old key's floor raised to the handover rev so older pre-handover files cannot be held or signed */
  /* plant:handover-rev-carry */
  if (true) {
    try { raiseRevFloor(opts.oldKey, written); } catch {}
  }

  /* Re-sign current editions, head and stats-span under new lead key */
  /* plant:handover-resign */
  if (true) {
    const seal = Engine.sealRules();
    let ecFiles = [];
    try { ecFiles = catalogFiles(folder); } catch { ecFiles = []; } /* plant:ka-resign */
    for (const ecFile of ecFiles) {
      const filePath = path.join(folder, ecFile);
      let rawText = "";
      try { rawText = fs.readFileSync(filePath, "utf8"); } catch { continue; }
      let parsed = null;
      try { parsed = JSON.parse(rawText.replace(/^\uFEFF/, "")); } catch { continue; }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) continue;

      let wasSealed = false;
      let catDoc = parsed;
      if (parsed.kind === seal.SEALED_KIND) {
        wasSealed = true;
        /* Sealed for this team at its epoch and not opened: still the old lead's, which desks pinning the new lead refuse. */
        const ours = String(parsed.team) === String(held.id) && Number(parsed.epoch) === Number(held.epoch);
        let text = null;
        if (tk) { try { text = seal.openSealed(tk, parsed); } catch { text = null; } }
        /* One the team's key has moved on from, which a server that never took it leaves behind: opened by its own key, and sealed again by the present one. */
        const past = !ours && String(parsed.team) === String(held.id) && opts.teamKeys && opts.teamKeys[held.id] ? opts.teamKeys[held.id][parsed.epoch] : null;
        if (typeof text !== "string" && tk && past) { try { text = seal.openSealed(Buffer.from(past), parsed); parsed.epoch = written.epoch; } catch { text = null; } } /* plant:rk-past-key */
        if (typeof text !== "string") { if (ours) unsigned.push(ecFile); continue; }
        try { catDoc = JSON.parse(text); } catch { continue; }
      }
      if (!catDoc || typeof catDoc !== "object" || Array.isArray(catDoc)) continue;
      const catalogId = typeof catDoc.id === "string" ? catDoc.id : "";
      if (!catalogs.includes(catalogId)) continue;
      /* Only an edition the old lead signed: a file another hand put at the root,
         unsigned or signed by another key, would otherwise come out of the handover signed by the new lead and named in its head. */
      let own = false;
      try { own = signatureHolds(catDoc, oldRead.public); } catch { own = false; }
      if (!own) continue; /* plant:m9-handover-own */

      const signedCat = await signCatalog(catDoc, { privateKey: newOpen.privateKey, keyId: newOpen.keyId });
      if (wasSealed) {
        const sealedDoc = seal.sealCatalog(tk, written.id, parsed.epoch || written.epoch, json(signedCat));
        writeWhole(filePath, json(sealedDoc));
      } else {
        writeWhole(filePath, json(signedCat));
      }
    }

    /* Re-sign etiuda-head.json if head exists or led editions present. The editions re-signed above open under `tk`, so the head
       names them from the files themselves; the old lead's head is read only for a file that does not open (editionsLed). */
    const headPath = path.join(folder, HEAD_NAME);
    const keys = tk ? { [written.epoch]: tk } : null;
    const editions = editionsLed(folder, written, keys, { leads: [oldRead.public, newOpen.public] });
    if (fs.existsSync(headPath) || editions.length) {
      const headT = opts.now ? Date.parse(opts.now) : Date.now();
      const headDoc = headOf(newOpen, written, Number.isFinite(headT) ? headT : Date.now(), editions);
      writeWhole(headPath, JSON.stringify(headDoc, null, 1) + "\n");
    }

    /* Re-sign stats-span.json if present */
    const spanPath = path.join(folder, "stats-span.json");
    if (fs.existsSync(spanPath)) {
      let spanToken = "rolling-30";
      let held = false, text = null;
      try { text = readSound(spanPath, "utf8", true); } catch { held = true; }
      try {
        const rawSpan = JSON.parse(text);
        const kept = spanKept(rawSpan && rawSpan.span);
        if (kept) spanToken = kept;
      } catch { /* keep default */ }
      if (!held) writeSpan(folder, spanToken, newOpen, opts.now);
    }
  }

  /* `handed` is when the lead's key last changed, later than the change before it even where one press makes several (src/catalog-travel.cjs leadsKept). */
  const ledBy = (project) => {
    const row = teamRow(project, written.id), was = row && row.relay;
    if (!was) return null;
    const handed = was.lead === newOpen.public && was.handed ? was.handed : Math.max(Number.isFinite(opts.pressed) ? opts.pressed : Date.now(), (Number(was.handed) || 0) + 1);
    return withRow(project, Object.assign({}, row, { relay: Object.assign({}, was, { lead: newOpen.public, handed }) }));
  };
  const own = found && found.project ? ledBy(Object.assign({}, found.project, { draft: found.draftName })) : null;
  /* The change is the press's: a last step made at a later start never stands over an edit made elsewhere in between. */
  const led = Number.isFinite(opts.pressed) ? { at: new Date(opts.pressed).toISOString() } : {}; /* plant:handover-pressed */
  if (own) writeProject(home, own, led);
  /* EVERY LIBRARY CATALOG OF THIS TEAM LEARNS THE NEW LEAD, not only the one pressed (board 962 stage 5, T3; decided, question 5):
     a team may list more than one catalog, and a project still naming the old lead would read the relay's team as another key's. */
  for (const other of teamProjects(opts.projectsRoot, written.id, opts.placed)) {
    const next = path.resolve(other.dir) === home ? null : ledBy(other.project); /* plant:handover-every-lead */
    if (next) writeProject(other.dir, next, led);
  }
  const dirs = [home].concat(projectDirsUnder(opts.projectsRoot, opts.placed));
  return { team: teamSummary(written, String(catalogs[0] || "")), written, box: c.box, desks: c.desks,
    unsigned: unsignedCatalogs(unsigned, catalogs, dirs) };
}

/* A DESK'S stats.estat ENVELOPE, ITS FIELDS TAKEN BY NAME (updates 4). The pinned engine's openStatsSealed asks for exactly
   six keys in one order, so a newer desk that added a seventh, or wrote them in another order, would read as a quiet desk. Within
   format 1 the six it reads are handed over by name, in its order, and anything else is left behind: none of it is bound by the
   seal (its info binds the team and the desk, its aad is empty), and the answer inside is still checked against the desk's own
   signature. Another format, or no object, is handed over as it came, for the engine to refuse. */
const STATS_ENVELOPE = ["format", "kind", "team", "keyId", "enc", "ct"];
function statsEnvelopeByName(doc) {
  if (!doc || typeof doc !== "object" || Array.isArray(doc) || doc.format !== 1) return doc;
  const out = {};
  for (const k of STATS_ENVELOPE) out[k] = doc[k];
  return out;
}

/* The days `token` counts on the local calendar day `ymdText`, noon, so the day does not depend on the hour. */
function periodOnDay(token, ymdText) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymdText || ""));
  if (!m) return null;
  return spanCounted(token, new Date(+m[1], +m[2] - 1, +m[3], 12, 0, 0));
}
/** The answer counts this span: the lead's own days, or the same rolling length, month or
 *  range ending on an earlier day that is still inside the span's days. A different length or shape does not, nor one that
 *  ends before the span begins, which shares none of its days. No days matches nothing. */
function periodMatches(r, span) {
  const days = span && span.days;
  if (!days || !days.from || !days.to) return false;
  const d = r && r.data ? r.data : {};
  const p = d.period || {};
  const from = ymd(p.from), to = ymd(p.to);
  if (!from || !to || from > to) return false;
  if (from === days.from && to === days.to) return true;
  const token = span && span.span;
  if (!token || to > days.to) return false;
  if (to < days.from) return false; /* plant:span-559-disjoint */
  if (token === "last-month") return false;
  if (token === "this-month" && from !== days.from) return false;
  const onEnd = periodOnDay(token, to);
  return !!(onEnd && onEnd.from === from && onEnd.to === to);
}
/** The name under the track: the roster name, then the name the answer declares, then the folder id. */
function spanDeskName(team, r) {
  const id = r && r.name ? String(r.name) : "";
  const named = rosterName(team, id);
  if (personName(named)) return personName(named);
  const desk = r && r.data && typeof r.data.desk === "string" ? r.data.desk.trim() : "";
  if (desk && desk !== "-") return desk;
  return id;
}

/** THE DESKS' ANSWERS, AS THE COMMAND LINE PRINTS THEM. Every cell handed to the screen is one
 *  src/stats.mjs made: the header is its HEAD, each row is its rowOf over the file's own object,
 *  the team's figures are its "all desks" block, and a refused file carries its two lines. So
 *  the section cannot show a column, a rounding or a period the tool does not, and
 *  tests/stats-screen.mjs holds the two doors to the same share.
 *
 *  THE REFUSAL IS A FIELD AND NOT A THROW: a share that has no stats folder yet is the ordinary
 *  state of a share published to this morning, and the screen says what it read rather than
 *  showing an error box over a project that is perfectly well. `refusal` rather than `error`
 *  because the shell's own envelope owns that name.
 *
 *  ONE PERSON'S FIGURES ARE GIVEN ONLY WHERE THE CALLER HANDS `o.people`, {of: {team: {desk: person}}, said: {person: {name, address}}}: whose each
 *  computer is, as the shell knows it, and only where the organisation shows them. Then the answer carries `people`, everyone on the catalog's
 *  teams (src/stats.mjs peopleOf), and, for `o.who` one of them, `who`: their name and their figures (personOf), with what is missing of them
 *  in the answer's own fields. The figures beside them stay the team's. */
async function statsFor(dir, o) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const opts = o || {};
  const at = publishPlaces({ project: found.project }, opts).filter((p) => p.folder);
  const shown = at.length ? at[0].folder : null;
  const bare = { folder: shown, folders: at.map((p) => p.folder), head: [], rows: [], refused: [], quiet: [], unknown: [],
                 spanOmitTeam: [], awayTeam: [],
                 live: { n: 0, time: "-" }, span: "rolling-30", days: null, spanOmitDay: [], away: [], part: [],
                 refusal: null,
                 /* the suggested next replies the lead turned down (dismissPair), beside the totals they hide */
                 notPaths: notPathsOf(found.project) };
  if (!shown) return bare;
  const read = opts.key ? readKeyFile(opts.key) : null;
  if (!read || opts.passphrase == null || opts.passphrase === "") return bare;
  const failed = (e) => Object.assign(bare, { refusal: e && e.message ? e.message : String(e) });
  let open, keys = [];
  try { open = unlockKey(read, opts.passphrase); } catch (e) { return failed(e); }
  const teams = [];
  for (const p of at) {
    const held = await heldTeam(p.folder, { key: opts.key });
    if (held.team) teams.push({ folder: p.folder, team: held.team });
  }
  if (!teams.length) return bare;
  let span = null;
  try { span = spanOfAll(teams.map((t) => t.folder), open, opts.now); keys = statsKeysOf(read, open); } catch (e) { return failed(e); }
  try { for (const t of teams) Object.assign(t, await teamAnswers(t.folder, t.team, keys, removedAt(opts.removed, t.team.id))); } catch (e) { return failed(e); }
  let input = {};
  try { input = viewInput(home); } catch (e) { input = { catalogId: found.project.id || null }; }
  countedOnce(teams, input.catalogId);
  /* AN ANSWER THAT COUNTS A DIFFERENT PERIOD is left out of the figures. One that ends on an
     earlier day of this same span still counts. A desk since removed is left out and not named.
     The row stays in the table either way. */
  const omit = [], omitDay = [], omitTeam = [];
  for (const t of teams) t.inSpan = t.got.rows.filter((r) => {
    if (periodMatches(r, span)) return true; /* plant:span-559-omit */
    if (!r.removed) {
      omit.push(spanDeskName(t.team, r));
      omitTeam.push(t.team.id);
      omitDay.push(omittedDay(r, span));
    }
    return false;
  });
  /* Today as the counting period reckons it, so the two agree. */
  const inSpan = teams.flatMap((t) => t.inSpan), over = Object.assign({}, input, { days: span.days, today: spanCounted("rolling-7", opts.now).to });
  const views = viewsOf(inSpan, over);
  /* The answers the figures name: who is on another catalog, and who was counted for part of the period only. */
  const rowNamed = new Map(teams.flatMap((t) => t.inSpan.filter((r) => !r.removed).map((r) => [r.name, { r, team: t.team }])));
  const nameOf = (id) => { const x = rowNamed.get(id); return spanDeskName(x && x.team, x && x.r); };
  const teamOfRow = (id) => { const x = rowNamed.get(id); return x ? x.team.id : ""; };
  const away = views.answers.away.map(nameOf);
  const part = views.answers.part.map((p) => ({ name: nameOf(p.name), team: teamOfRow(p.name), from: p.from, to: p.to }));
  const track = spanTrackOf(teams.flatMap((t) => t.got.rows), opts.now, input.catalogId);
  const presets = spanPresetRows(opts.now, track.first);
  /* Every row says which team it is of. */
  const each = (pick) => teams.flatMap((t) => pick(t).map((x) => Object.assign(x, { team: t.team.id })));
  const times = teams.map((t) => t.got.live.time).filter((x) => x && x !== "-").sort();
  const people = opts.people ? catalogPeople(teams, opts.people) : null, asked = people && opts.who ? people.find((p) => p.person === opts.who) : null;
  /* What is missing of one person: a computer of theirs that counted another period, could not be reached or could not be read. */
  const missing = (ids) => {
    const their = new Set(ids), own = (pick) => teams.flatMap((t) => pick(t).map((x) => ({ x, team: t.team.id }))).filter((e) => their.has(e.x.desk || e.x.name));
    const other = teams.flatMap((t) => t.got.rows.filter((r) => !r.removed && their.has(r.name) && t.inSpan.indexOf(r) < 0).map((r) => ({ r, team: t.team.id })));
    const unread = own((t) => t.got.unknown || []), refused = own((t) => t.got.refused);
    return { spanOmit: other.map(() => asked.name), spanOmitTeam: other.map((x) => x.team), spanOmitDay: other.map((x) => omittedDay(x.r, span)),
      unknown: unread.map((e) => ({ desk: asked.name, team: e.team })), refused: refused.map((e) => ({ person: asked.name, team: e.team })) };
  };
  /* Whose each computer is, those removed among them where the removal or the seat book says. */
  const gone = new Map(teams.flatMap((t) => Object.entries(removedAt(opts.removed, t.team.id) || {}))), whose = new Map();
  if (asked) {
    for (const [d, r] of gone) if (r && r.person) whose.set(d, r.person);
    for (const t of teams) for (const [d, p] of Object.entries((opts.people.of || {})[t.team.id] || {})) whose.set(d, p);
  }
  const deskIds = (mine) => Array.from(whose.keys()).filter((d) => (whose.get(d) === asked.person) === mine);
  /* A removed computer whose figures could not be placed, taken off within the period, that is theirs or nobody's known. */
  const lost = () => teams.some((t) => t.removedLeft.some((l) => { const d = l.name.split("/")[1], at = +(gone.get(d) || {}).at; return (whose.get(d) || asked.person) === asked.person && !(at < Date.parse(span.days.from)); }));
  return Object.assign(bare, !people ? {} : { people: peopleOf(inSpan, people, over) }, !asked ? {} : {
    who: Object.assign({ person: asked.person, name: asked.name, missing: missing(asked.ids) },
      personOf(inSpan, asked.ids, deskIds(false), over, { rows: teams.flatMap((t) => t.got.rows), gone: deskIds(true), lost: lost() })) }, {
    head: HEAD.split("\t"),
    rows: each((t) => t.got.rows.map(r => Object.assign({ name: r.name, person: spanDeskName(t.team, r), cells: rowOf(r.data, input.catalogId).split("\t") },
      r.removed ? { removed: true } : {}))),
    refused: each((t) => t.got.refused.map(r => ({ name: r.name, person: rosterName(t.team, r.name) || "",
                                     lines: refusalLines(r), extra: r.extra, keys: r.keys }))),
    quiet: each((t) => (t.got.quiet || []).map((q) => ({ desk: rosterName(t.team, q.desk) || q.desk, since: q.since || "-" })))
      .concat(views.answers.notYet.map((id) => ({ desk: nameOf(id), since: "-", team: teamOfRow(id) }))),
    unknown: each((t) => (t.got.unknown || []).map((q) => ({ desk: rosterName(t.team, q.desk) || q.desk }))),
    live: { n: teams.reduce((n, t) => n + t.got.live.n, 0), time: times.length ? times[times.length - 1] : "-" },
    span: span.span, days: span.days, removedLeft: each((t) => t.removedLeft),
    views,
    /* The same figures team by team, which add up to the total above: {id, name, desks, uses, misses}. */
    teams: teams.map((t) => { const f = viewsOf(t.inSpan, over).team || {}; return { id: t.team.id, name: teamNameOf(t.team), desks: f.desks | 0, uses: f.uses | 0, misses: f.misses | 0 }; }), /* plant:ct-stats-by-team */
    blocks: viewBlocks(views),
    spanOmit: omit, spanOmitDay: omitDay, spanOmitTeam: omitTeam, away, awayTeam: views.answers.away.map(teamOfRow), part, spanTrack: track, spanPresets: presets,
  });
}
/* An answer last sent before the period began says when, that day; any other left out counted another period, and says "". */
function omittedDay(r, span) {
  const sent = String((r.data && r.data.sync) || "").slice(0, 10);
  return ymd(sent) && span.days && span.days.from && sent < span.days.from ? sent : "";
}
/* EVERYONE ON THE CATALOG'S TEAMS, each once with all their computers, whichever of the teams those are on: {person, name, address, ids}. Whose a computer is
   comes from `known` (statsFor's `o.people`); one whose person is not known there is in nobody's figures, and stays in the team's. */
function catalogPeople(teams, known) {
  const of = known.of || {}, said = known.said || {}, all = new Map();
  for (const t of teams) for (const e of t.team.roster || []) {
    const id = e && e.desk ? String(e.desk.id) : "", person = id && (of[t.team.id] || {})[id]; /* plant:sp-known */
    if (!person) continue;
    const p = all.get(person) || { person, name: personName((said[person] || {}).name), address: String((said[person] || {}).address || ""), ids: [] }; /* plant:sp-joined */
    if (!p.name) p.name = personName(rosterName(t.team, id)) || "";
    if (p.ids.indexOf(id) < 0) p.ids.push(id);
    all.set(person, p);
  }
  return Array.from(all.values());
}
/* ONE PERIOD FOR EVERY TEAM OF THE CATALOG: the one chosen last, by its file's time, is written to a team counting another, and the rolling
   thirty days where none has one. */
function spanOfAll(folders, open, now) {
  const lead = { keyId: open.keyId, public: open.public };
  const had = folders.map((folder) => { let at = 0; try { at = fs.statSync(path.join(folder, "stats-span.json")).mtimeMs; } catch { at = 0; } return { folder, at, span: readSpan(folder, lead, now) }; });
  const last = had.filter((x) => x.span).reduce((a, b) => (!a || b.at > a.at ? b : a), null);
  let span = last && last.span;
  for (const x of had) if (!x.span || !span || x.span.span !== span.span) { const w = writeSpan(x.folder, span ? span.span : "rolling-30", open, now); span = span || w; }
  return span;
}
/* The answers of one team, `team` as this lead holds it at `folder`: {got, removedLeft}. `removedRec` is src/team-store.mjs removedOf for it. */
async function teamAnswers(folder, team, keys, removedRec) {
  const desks = (team.roster || []).filter((e) => e && e.desk), roster = desks.map((e) => String(e.desk.id));
  const keyOf = new Map(desks.map((e) => [String(e.desk.id), String(e.desk.key || "")]));
  /* A DESK SINCE REMOVED (F2): its statistics as it stored them while trusted, read under the key it had then, in the
     totals and never live (src/stats.mjs readLive). */
  const removed = removedRec && typeof removedRec === "object" ? removedRec : {}, formerly = {}, left = [];
  const heldBefore = removedHeld(folder, removed, left);
  /* Its statistics file where Studio cannot place those bytes before the removal: not counted, and said (F-kappa1). */
  const removedLeft = left.filter((l) => l.path === "desks/" + l.desk + "/stats.estat" && roster.indexOf(l.desk) < 0) /* plant:rs-left */
    .map((l) => ({ name: l.path }));
  for (const id of Object.keys(heldBefore)) {
    const sha = heldBefore[id]["desks/" + id + "/stats.estat"];
    if (sha && roster.indexOf(id) < 0) { formerly[id] = sha; keyOf.set(id, String(removed[id].key || "")); }
  }
  /* Opened is not accepted: the lead's box is public, so an answer counts only where the roster's key for that
     folder signed it (the desk's own signature inside the seal, board 891's C1). */
  const opener = keys.length
    ? (doc, deskId) => {
      const R = Engine.statsRules();
      /* The seal binds the team it was sealed for; another team sharing this leader and desk is not this team (flags-stats 16). */
      if (!doc || typeof doc !== "object" || doc.team !== String(team.id)) return null; /* plant:stats-team-bound */
      const text = statsOpenAny(R, keys, statsEnvelopeByName(doc), deskId); /* plant:u4-envelope */
      if (text == null) return null;
      let answer = null;
      try { answer = JSON.parse(text); } catch { return null; }
      return R.statsAnswerGenuine(answer, deskId, keyOf.get(String(deskId)) || "") ? text : null; /* plant:s2-roster-key */
    }
    : () => null;
  const got = await readStatsAll(folder, { roster, open: opener, removed: formerly, signed: keys.length > 0 });
  return { removedLeft, got: Object.assign(got, { rows: got.rows || [], refused: got.refused || [], live: got.live || { n: 0, time: "-" } }) };
}
/* A DAY IS COUNTED ONCE. A desk that moved sends the team it is on no day before it joined, so what it left at another team of this catalog
   stays a row, unless the later begins before the earlier ends: then only the answer to the team it is on is. The day it joined is in both. Two of one kind: the later by its own stamp. */
function countedOnce(teams, catalogId) {
  const apart = (left, on) => { /* plant:sp-moved */
    if (!entryOf(left.data, catalogId) || !entryOf(on.data, catalogId)) return true;
    const until = coveredBy(rowFor(left, catalogId)).to, since = ymd(entryOf(on.data, catalogId).since);
    return !!(until && since && until <= since); /* plant:sp-moved-day */
  };
  const best = new Map(), sync = (r) => String((r.data && r.data.sync) || "");
  for (const t of teams) for (const r of t.got.rows) {
    const was = best.get(r.name);
    if (!was || (!!was.removed !== !!r.removed ? was.removed : sync(r) > sync(was))) best.set(r.name, r);
  }
  for (const t of teams) t.got.rows = t.got.rows.filter((r) => { const b = best.get(r.name); return b === r || (!!r.removed && !b.removed && apart(r, b)); }); /* plant:ct-stats-once */
}

/* A SHEET NAME EXCEL WILL KEEP: 31 characters, and none of the marks a sheet name refuses.
   An empty word becomes the sheet's number, so this file invents no English sentence. */
function sheetTitle(raw, n) {
  let s = String(raw || "").replace(/[:\\/?*[\]]/g, " ").replace(/\s+/g, " ").trim().replace(/^'+|'+$/g, "");
  if (!s) s = String(n);
  return s.slice(0, 31);
}

function uniqueSheetTitles(list) {
  const used = new Set();
  return list.map((raw, i) => {
    let s = sheetTitle(raw, i + 1);
    const key = (x) => x.toLowerCase();
    if (!used.has(key(s))) { used.add(key(s)); return s; }
    let n = 2, next = "";
    do {
      const tail = " " + n;
      next = (s.slice(0, 31 - tail.length) + tail).slice(0, 31);
      n += 1;
    } while (used.has(key(next)));
    used.add(key(next));
    return next;
  });
}

function langHead(pattern, code) {
  const c = String(code || "").toUpperCase();
  const p = String(pattern || "");
  if (!p) return c;
  if (p.indexOf("{LANG}") >= 0) return p.split("{LANG}").join(c);
  return p + " " + c;
}

/** The workbook for the period the Statistics view is showing. The figures are statsFor's,
 *  unread and unrecounted. A number is written as a number. Language totals are the team's,
 *  once, on the last row of the cards sheet. A card's language cells are the counts the desks
 *  sent for that card and language, and a language a desk did not count stays empty.
 *  Every sheet reads the team's figures whose Uses the view paints, whether or not the desks named
 *  their languages. The cards rank as on the screen, by the answers counted by day; the copies the
 *  total holds beyond them, from answers that hold every copy, are one row of their own.
 *
 *  WITH `o.who` THE BOOK IS THAT PERSON'S, and is not written where the figures are not given or the person is no longer among them: the file already
 *  carries their name. The whole team's gains a sheet of its people, where the caller hands them (statsFor's `o.people`). */
async function exportStatsBook(dir, file, words, o) {
  const said = words && typeof words === "object" && !Array.isArray(words) ? words : {};
  const word = (k) => String(said[k] == null ? "" : said[k]);
  const facts = await statsFor(dir, o || {});
  if (facts.refusal) throw new Error(facts.refusal);
  if (!facts.folder || !facts.views) {
    throw refuse("Assign this catalog to a team before publishing.");
  }
  if (o && o.who && !facts.who) throw refuse("This person's figures are no longer available here, so nothing was exported."); /* plant:sp-export-gone */
  const found = readProject(path.resolve(dir));
  const draft = found.draft;
  const primary = primaryOf(draft);
  const codes = ((draft && draft.langs) || []).map((l) => l && l.code).filter(Boolean);
  const asked = word("lang");
  const lang = codes.indexOf(asked) >= 0 ? asked : primary;
  const views = facts.who ? facts.who.views : facts.views;
  const team = views.team || { uses: 0, misses: 0, intents: [], langs: [] }; /* plant:sxe9-one-total */
  const langs = Array.isArray(team.langs) ? team.langs : [];
  const sent = views.cardLangs && typeof views.cardLangs === "object" && !Array.isArray(views.cardLangs)
    ? views.cardLangs : {};
  const langCells = (id) => langs.map((l) => {
    const bag = sent[String(id)];
    const n = bag && typeof bag === "object" ? Number(bag[l.code]) : NaN;
    return Number.isFinite(n) && n > 0 ? n : null;
  });
  const cards = Array.isArray(draft.cards) ? draft.cards : [];
  const byId = new Map(cards.map((c) => [String(c.id), c]));
  const shelves = new Map((draft.tags || []).filter((t) => t && t.kind === "shelf").map((t) => [t.id, t]));
  const requests = new Map((draft.tags || []).filter((t) => t && t.kind === "request").map((t) => [t.id, t]));
  const ranked = views.top && Array.isArray(views.top.every) ? views.top.every : [];
  const seen = new Set();
  const body = [];
  for (const row of ranked) {
    const id = String(row[0]);
    seen.add(id);
    const card = byId.get(id);
    const copies = Number(row[2]);
    const shelf = card ? shelves.get(card.shelf) : null;
    /* A card retired since, still copied in the period, keeps its row and says so in Status (436896c9). */
    body.push([String(row[1] || ""), shelf ? tagWords(shelf, lang, primary) : "", card && card.retired ? word("retired") : "",
      Number.isFinite(copies) ? copies : 0].concat(langCells(id)));
  }
  for (const card of cards) {
    const id = String(card.id);
    if (seen.has(id) || card.retired) continue;
    seen.add(id);
    const shelf = shelves.get(card.shelf);
    const title = String((card.title || {})[primary] || "");
    body.push([title, shelf ? tagWords(shelf, lang, primary) : "", "", 0].concat(langCells(id)));
  }
  const heads = [word("title"), word("category"), word("status"), word("copies")].concat(langs.map((l) => langHead(word("copiesLang"), l.code)));
  const rankedCopies = body.reduce((sum, r) => sum + (Number(r[3]) || 0), 0);
  const periodCopies = Number.isFinite(team.uses) ? team.uses : rankedCopies;
  if (periodCopies > rankedCopies) body.push([word("unranked"), "", "", periodCopies - rankedCopies].concat(langs.map(() => null)));
  const cardRows = [heads].concat(body);
  cardRows.push([word("totals"), "", "", periodCopies].concat(langs.map((l) => {
    const n = Number(l.n);
    return Number.isFinite(n) ? n : 0;
  })));
  const searches = [[word("count")], [Number(team.misses) || 0]];
  const intentRows = [[word("intent"), word("times")]];
  /* A scenario this draft does not hold has no words, and an id is never written. */
  for (const item of team.intents || []) {
    const tag = requests.get(item.id);
    const name = tag ? tagWords(tag, lang, primary) : "";
    if (!name) continue;
    const n = Number(item.n);
    intentRows.push([name, Number.isFinite(n) ? n : 0]);
  }
  /* One without figures keeps their row, its cells empty: nothing was counted, which is not nought. */
  const people = facts.who || !facts.people ? null : [[word("name"), word("uses"), word("used"), word("misses")]].concat(facts.people.map((p) =>
    [(p.name || word("unnamed")) + (p.address ? " (" + p.address + ")" : ""), p.uses, p.used, p.misses]));
  const names = uniqueSheetTitles([word("cards"), word("searches"), word("intents")].concat(people ? [word("people")] : []));
  writeStatsBook(String(file || ""), {
    sheets: [
      { name: names[0], rows: cardRows },
      { name: names[1], rows: searches },
      { name: names[2], rows: intentRows },
    ].concat(people ? [{ name: names[3], rows: people }] : []),
  });
  return { file: String(file || "") };
}

/** Rewrite stats-span.json at once under the lead's key. A token the grammar accepts is kept. Anything else is the rolling thirty days. */
async function setStatsSpan(dir, span, o) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const opts = o || {};
  const folders = publishPlaces({ project: found.project }, opts).map((p) => p.folder).filter(Boolean);
  if (!folders.length) throw refuse("Assign this catalog to a team before publishing.");
  const read = readKeyFile(opts.key);
  if (!read) throw refuse("A team file is signed with this Studio's signing key, and Settings shows there is none yet.");
  let open;
  try { open = unlockKey(read, opts.passphrase); }
  catch (e) { throw refuse("The signing key did not open on this computer, so nothing was written."); }
  /* Every team of the catalog counts the one period; a team this Studio does not hold now takes it at the next reading (spanOfAll). */
  const ours = [];
  let why = "";
  for (const f of folders) { const held = await heldTeam(f, { key: opts.key }); if (held.team) ours.push(f); else why = why || held.reason; }
  if (!ours.length) throw refuse(why || "there is no team here this Studio leads, so there is nothing to open");
  const token = spanKept(span) || "rolling-30";
  const written = ours.map((f) => writeSpan(f, token, open, opts.now))[0];
  return { folder: ours[0], span: written.span, days: written.days, file: "stats-span.json" };
}

/* ---- the publish window ------------------------------------------------------------------------
 *
 * What the cover shows before anything is written, and every line of it is computed the way the
 * publisher will compute it rather than described: the revision by the same increment, the
 * edition by the same proposeEdition advanced past the archive by the same stampEdition,
 * and today's SECOND edition by running that function again with the first already taken. A
 * dialog that predicts differently from the act it introduces is worse than one that predicts
 * nothing.
 */
/** The team's newer revision of the catalog `p` (readProject) at `home`, as the publisher finds it (src/publish.mjs newerHeld), taken into the
 *  Archive: {ahead, newer}, `ahead` the publisher's own count. `name` is the file's, the fixed one where none is given. */
function newerFor(home, p, opts, name) {
  const o = opts || {}, id = String(p.draft.id || p.project.id || "");
  return newerHeld(home, p.project, { places: standsFor(home, p, o, name), id, teamKeys: o.teamKeys, leadPub: leadPubOf(o.leadKey) }); /* plant:r2x-plan-rev */
}
/** Where a publish of the catalog `p` would write, [{team, folder}], one for each of its teams, or its one folder where it is on none. */
function publishPlaces(p, o) {
  if (teamsOf(p.project).length) return placesOf(p.project, o).map((x) => ({ team: x.team, folder: x.folder ? path.resolve(x.folder) : "" }));
  const at = folderHere(p.project, o);
  /* On teams of other leaders alone it is written beside the catalog itself, and sent from its archive. */
  if (!at && p.dir && othersOf(p.project).some((r) => r.state === "on")) return [{ team: "", folder: path.join(p.dir, OTHERS_SENT), beside: true }];
  return at ? [{ team: "", folder: path.resolve(at) }] : [];
}
const OTHERS_SENT = "sent";
/** The catalog's file at each of those, [{team, ecAt}]. */
function standsFor(home, p, o, name) {
  const file = name || fixedName(home, p.project, String(p.draft.id));
  return file ? publishPlaces(p, o).filter((x) => x.folder).map((x) => ({ team: x.team, ecAt: path.join(x.folder, file) })) : [];
}
/** Those places as the one string a cover hands back with its Confirm: the same set in the same folders reads the same. */
const placeOfAll = (places) => places.map((x) => (process.platform === "win32" ? x.folder.toLowerCase() : x.folder)).sort().join("\n");
/** This computer's revision of the catalog that never reached the team, another computer's having come first, for the one notice of it
 *  (shell/main.js relayLapses), or null: its rev, the next, whether the team's opens here, and what stands as published instead (`sent`). */
function unsentRevision(dir, opts) {
  const home = path.resolve(dir), p = readProject(home), { ahead, newer } = newerFor(home, p, opts);
  if (!newer || !newer.unsent) return null;
  const record = sentRecord(home, p.project);
  return { id: String(p.draft.id || p.project.id || ""), name: projectName(home, p.project), rev: newer.unsent, next: ahead.rev, theirs: newer.rev, opens: newer.opens,
    sent: { rev: record.rev | 0, edition: record.edition || "", editions: sentIn(home), kept: revisionsIn(home).length } };
}
/** The relay holds the file of the team `team` as it stands here: the edition of this computer's that file is, owed to that team no more, or
 *  "" where it is none owed. */
function owedSent(dir, team, opts) {
  const home = path.resolve(dir), p = readProject(home), o = opts || {}, at = standsFor(home, p, o).find((x) => x.team === team);
  const e = at ? owedHeld(home, p.project, Object.assign({ id: String(p.draft.id || p.project.id || ""), teamKeys: o.teamKeys }, at)) : "";
  return e && publishSent(home, team, e) ? e : "";
}
/** The relay holds this computer's edition `edition` for the team `team`: what the publish noted against that team is taken off, and no other's. */
function publishSent(dir, team, edition) {
  const home = path.resolve(dir), p = projectAt(home), row = p ? teamRow(p.project, team) : null;
  if (!row || !owedOf(row).includes(edition)) return false;
  const rev = Number(archivedCatalog(home, edition).rev);
  stampProject(home, p.project, (cur) => { const r = teamRow(cur, team); return r ? withRow(cur, sentRow(r, rev, edition)) : cur; }); /* plant:ct-sent-own */
  return true;
}
/** What keeps the team `team` from its revision, said in its row by the shell, which alone knows the server ("server"), or "" for nothing. */
function publishKept(dir, team, why) {
  const home = path.resolve(dir), p = projectAt(home), row = p ? teamRow(p.project, team) : null;
  if (!row || !owedOf(row).length || (row.why || "") === why) return false;
  stampProject(home, p.project, (cur) => {
    const r = teamRow(cur, team), next = Object.assign({}, r);
    if (why) next.why = why; else delete next.why;
    return r ? withRow(cur, next) : cur;
  });
  return true;
}
/* ---- the teams led by somebody else (src/on-teams.cjs `others`) ---- */
/** What the licence service lists of this Studio's own offers, `made`, brought into the record of each catalog under `root` it names: the folders changed. */
function othersHeard(root, made, opts) {
  const out = [];
  for (const x of listProjects(root, opts).projects) {
    if (x.unreadable) continue;
    const mine = made.filter((o) => o.catalog === x.id), p = projectAt(x.dir);
    if (!p || (!mine.length && !othersOf(p.project).length)) continue;
    const latest = sentIn(x.dir).pop() || "", told = (cur) => othersTold(cur, mine, latest);
    if (JSON.stringify(othersOf(told(p.project))) === JSON.stringify(othersOf(p.project))) continue;
    stampProject(x.dir, p.project, told);
    out.push(x.dir);
  }
  return out;
}
/** The revisions teams of other leaders are owed, each with its text: [{dir, offer, team, catalog, edition, rev, text}]. One that waits for the next publish
 *  is left out. */
function othersOwed(root, opts) {
  const out = [];
  for (const x of listProjects(root, opts).projects) {
    const p = x.unreadable ? null : projectAt(x.dir);
    for (const r of p ? othersOf(p.project) : []) {
      const edition = owedOf(r).pop();
      if (r.state !== "on" || !edition || OTHERS_STAY.includes(r.why) || !editionsIn(x.dir).includes(edition)) continue;
      const cat = archivedCatalog(x.dir, edition);
      out.push({ dir: x.dir, offer: r.offer, team: r.team, catalog: x.id, edition, rev: Number(cat.rev), text: fs.readFileSync(path.join(x.dir, ARCHIVE, edition, CATALOG_IN_ARCHIVE), "utf8") });
    }
  }
  return out;
}
/** What came of sending `edition` under `offer`: `why` "" once that team has it, else what keeps it back. Whether the row changed. */
function othersSent(dir, offer, edition, why) {
  const home = path.resolve(dir), p = projectAt(home), was = p ? othersOf(p.project).find((r) => r.offer === offer) : null;
  if (!was || !owedOf(was).includes(edition) || (why && was.why === why)) return false;
  const rev = Number(archivedCatalog(home, edition).rev);
  stampProject(home, p.project, (cur) => withOthers(cur, othersOf(cur).map((r) => (r.offer !== offer ? r : why ? Object.assign({}, r, { why }) : sentRow(r, rev, edition))))); /* plant:au-row-own */
  return true;
}
/** WHAT OTHER TEAMS' LEADERS PASSED ON TO THIS AUTHOR (src/authored-passed.mjs), before each of their servers is asked: `made` the offers the licence service
 *  lists of this Studio's. Each catalog's own items of an offer that is over leave its Review; of the others: [{dir, offer, known, answers}]. `opts.only` names
 *  the offers asked for; `opts.last` where they end now: what was decided in the last minute goes with them, since no Undo is left to wait for. */
async function passedDue(root, made, opts) {
  const out = [];
  for (const x of listProjects(root, opts).projects) {
    const mine = x.unreadable ? [] : made.filter((o) => o.catalog === x.id);
    if (!mine.length) continue;
    const on = mine.filter((o) => o.accepted && !o.ended && o.rt);
    try {
      const gone = Passed.endedOf(x.dir, on.map((o) => o.offer));
      const only = opts && opts.only, last = !!(opts && opts.last);
      for (const o of on) if (!only || only.includes(o.offer)) out.push(Object.assign({ dir: x.dir, offer: o.offer, moved: gone }, await Passed.dueTo(x.dir, o.offer, o.rt, Date.now(), last))); /* plant:pa-last */
    } catch (e) { process.stderr.write("studio  what was passed on to " + x.id + " is left for the next look: " + String(e && e.message || e) + "\n"); }
  }
  return out;
}
/** The offers `ended` end after all not: what was readied for them within its minute and not told waits for that minute again, and its Undo with it. */
function passedKept(root, ended, opts) {
  for (const x of listProjects(root, opts).projects) if (!x.unreadable) try { Passed.unready(x.dir, ended); } catch (e) { process.stderr.write("studio  what was passed on to " + x.id + " could not be put back: " + String(e && e.message || e) + "\n"); }
}
const passedTook = (dir, offer, r, from) => Passed.tookFrom(path.resolve(dir), offer, r, from);
/** THE TEAMS GOING TO ANOTHER LEADER LEAVE EVERY CATALOG'S LIST (src/move.mjs teamsGiven) the moment the order is heard: nothing is published or
 *  sent to one, and what it is owed waits with its row, which comes back where the order is put back and goes for good once the new
 *  leader has a team for it. Answers the folders of the catalogs it changed; each keeps its replies and its other teams. */
function setGiven(root, moves, opts) {
  const m = moves || {}, given = new Set(m.given || []), final = new Set(m.final || []), out = [];
  for (const x of listProjects(root, opts).projects) {
    let p = null;
    try { p = projectAt(x.dir); } catch { continue; }
    const rows = p ? rowsOf(p.project) : [];
    if (!rows.some((r) => final.has(r.team) || (r.given === true) !== given.has(r.team))) continue;
    stampProject(x.dir, p.project, (cur) => rowsOf(cur).reduce((c, r) => {
      if (final.has(r.team)) return withoutRow(c, r.team);
      let next = Object.assign({}, r);
      if (given.has(r.team)) next.given = true; /* plant:ct-given-back */
      else {
        delete next.given;
        /* Published meanwhile: the team that came back is owed the revision the others have. */
        if (r.given === true && cur.edition && !(r.sent && r.sent.edition === cur.edition)) next = owingRow(next, String(cur.edition), "");
      }
      return withRow(c, next);
    }, cur), STILL);
    out.push(x.dir);
  }
  return out;
}
/** WHAT THE CATALOG'S TEAMS ARE STILL OWED, WRITTEN TO EACH THAT CAN TAKE IT NOW (src/publish.mjs sendOwed), after a start and after every sync:
 *  the edition the archive holds, under its own number, never a new one. A publish a stop cut off is finished first, and another computer's
 *  revision standing at a team is taken in before anything is tried there. Answers one [{team, written, edition, why, there, told}] for each
 *  team tried, `o.onTeam` alone where it is named: `there` where its place holds the edition and only the server lacks it, `told` where what
 *  its row says keeps it back has changed. The caller holds their locks. */
async function sendOwedTo(dir, opts) {
  const home = path.resolve(dir), o = opts || {};
  await settlePublishing(home);
  const p = readProject(home), id = String(p.draft.id || p.project.id || ""), from = filesOf(home, p.project, id, o), out = [];
  takeIn(home, p.project, { places: from.filter((x) => !o.onTeam || x.team === o.onTeam), id, teamKeys: o.teamKeys, leadPub: leadPubOf(o.leadKey) }); /* plant:ct-take-first */
  for (const x of placesOf(p.project, Object.assign({}, o, { onTeam: "" }))) {
    if (o.onTeam && x.team !== o.onTeam) continue;
    if (!x.folder || !owedOf(x.row).length) continue;
    const got = await sendOwed({ project: home, team: x.team, folder: path.resolve(x.folder), key: o.leadKey, teamKeys: o.teamKeys, from });
    if (!got) continue;
    let told = false;
    if (got.written && !x.row.relay) publishSent(home, x.team, got.edition);
    else if (!got.there) told = publishKept(home, x.team, got.written ? "" : got.why);
    out.push({ team: x.team, written: got.written, edition: got.edition, why: got.why || "", there: !!got.there, told });
  }
  return out;
}
/* The catalogs a publish is writing now, so that no read of one takes it for a publish a stop cut off. */
const PUBLISHING = new Set();
/** A PUBLISH A STOP CUT OFF BEFORE ITS END IS FINISHED HERE BEFORE ANYTHING READS THE CATALOG: its marks (src/publish.mjs finishPublish), its day
 *  and the Changes list. Its teams still owed it are sendOwedTo's. */
async function settlePublishing(home) {
  if (PUBLISHING.has(home)) return false;
  let p = null;
  try { p = projectAt(home); } catch { return false; }
  if (!p || typeof p.project.publishing !== "string") return false;
  const edition = p.project.publishing, done = await finishPublish(home);
  stampProject(home, p.project, (cur) => {
    let next = Object.assign({}, cur);
    delete next.publishing; delete next.listedTo; delete next.dated;
    if (done && done.rev !== null) return othersOwe(Object.assign(next, { published: new Date().toISOString() }), edition);
    /* The archive gave the edition back, so no team is owed it, and the record is the one before it again. */
    const last = editionsIn(home).pop() || "";
    if (cur.dated && cur.dated.by === cur[CHANGE_FIELD]) next = Object.assign(next, { [CHANGE_FIELD]: cur.dated.was || undefined }); /* plant:tc-claim-undated */
    if (next.edition === edition) Object.assign(next, { edition: last, rev: last ? Number(archivedCatalog(home, last).rev) || 0 : 0 });
    for (const r of rowsOf(next)) {
      const owed = owedOf(r).filter((e) => e !== edition), row = Object.assign({}, r, { owed });
      if (!owed.length) { delete row.owed; delete row.why; }
      next = withRow(next, row);
    }
    return next;
  }, STILL);
  if (done && done.rev !== null) {
    try { journalFrom(home, done.rev, Number(p.project.listedTo) || 0); } catch { /* the list says what it still holds */ }
    if (done.draftHash) undoFollows(home, done.draftHash);
  }
  return true;
}
/* An Undo of a delete or of a bulk act still stands across a publish that wrote the edition's dates into the draft:
   the draft is the one the act left, dates aside, so the hash it is remembered by follows. */
function undoFollows(home, hash) { [GONE, UNDO].forEach((m) => { const u = m.get(home); if (u && u.hash === hash.was) u.hash = hash.now; }); }

async function publishPlan(dir, opts) {
  const home = path.resolve(dir);
  await settlePublishing(home);
  /* A DAMAGED FILE IS NO PLAN: the window says so in its place and offers nothing that writes (`damaged`). */
  let p;
  try { p = readProject(home); }
  catch (e) { if (e instanceof SyntaxError) return { dir: home, damaged: true }; throw e; }
  if (notCatalog(p.draft, await Engine.format())) return { dir: home, damaged: true };
  /* WHAT THE DRAFT IS AWAITING, BY THE SAME CLASSIFIER THE PUBLISHER WILL ASK (board 510), and
     through the one door the open and the save go through since board 548. */
  const awaits = await awaitingFor(p.draft);
  /* A warning left as it is stays left here, as in Review; the cover still asks for the note over every error. */
  const lint = findings(p.draft, awaits.classed, awaits.rows, p.project.notPromises, p.project.findingsLeft, p.project.changedNumbers, true);
  if (lint.damaged) return { dir: home, damaged: true }; /* plant:dmg-plan */
  /* An error the publish refuses that is Studio's own fault: its state, with what a person may copy to report it. */
  if (lint.studioFault.length) return { dir: home, studioFault: { id: String(p.draft.id || ""), rev: p.draft.rev, lines: lint.studioFault } }; /* plant:fault-plan */
  const awaiting = awaits.rows;
  const rules = editionRules(null);
  const taken = editionsIn(home);
  const name = projectName(home, p.project);
  const fixed = fixedName(home, p.project, String(p.draft.id));
  const places = publishPlaces(p, opts), planFolder = places.length && places[0].folder ? places[0].folder : null;
  const suggested = fixed || await suggestFileName(
    typeof p.project.fileNameFrom === "string" ? p.project.fileNameFrom : name,
    places.map((x) => x.folder).filter(Boolean), String(p.draft.id));
  /* The rev the publish will stamp, by the publisher's own count: past the record, the archive and the file it would replace. */
  const { ahead, newer } = newerFor(home, p, opts, suggested);
  await tellNow(home);
  const edition = nextEdition(rules, p.project.edition || p.draft.date || "", home, taken);
  const after = nextEdition(rules, edition, home, taken.concat([edition])), record = sentRecord(home, p.project);
  const stands = standsFor(home, p, opts, suggested), id = String(p.draft.id || p.project.id || "");
  /* On no team there is nobody to send to, and `asSent` says whether the draft is still the last revision. */
  const goes = teamsOf(p.project).length > 0 || othersOf(p.project).some((r) => r.state === "on");
  const asSent = !goes && !newer && sentIn(home).length > 0 && !(await changedSince(home)).total;
  const unchanged = !newer && !!planFolder && await nothingNew(home, p.project, p.draft, { places: stands,
    teamKeys: opts && opts.teamKeys, answered: flagsAnswered(home, { places, teamKeys: opts && opts.teamKeys, userData: opts && opts.userData }) });
  const known = stands.map((x) => teamKnown(home, p.project, Object.assign({ id, teamKeys: opts && opts.teamKeys }, x)));
  return {
    dir: home, name, fileName: suggested, fileFixed: !!fixed, id: p.draft.id,
    rev: record.rev || 0, next: ahead.rev,
    /* Nothing would change for anyone (src/publish.mjs nothingNew): the window offers no Confirm. */
    unchanged,
    asSent,
    /* The last revision has not arrived at the team: the window says so over its offer. */
    owed: owedLast(home, p.project),
    presses: pressesIn(home, p.project),
    /* A revision the team holds that is newer than the one this draft was made from, which publishing goes over: {rev, from, opens, unsent}, or null. */
    newer,
    /* The draft's print as this plan read it, and `folder` below, the place: the cover hands both back with Confirm, and the press
       publishes only that draft (src/publish.mjs coverOutdated), only to that place (publishProject). */
    print: draftPrint(p.draft, await Engine.format()),
    /* The dated edition the last publish was stamped with, for the rev it stands beside (board 902). */
    was: String(record.edition || ""),
    edition, after,
    published: record.published || null,
    /* What this computer knows of the team's newest revision of the catalog, and the key that signed it ("" where unsigned): the words for
       the team's computers, which load by themselves only a revision signed under that same key (ui/app.js prLater). */
    ...(() => { const all = known.length > 0 && known.every(Boolean); return { toTeamBefore: all, lastKeyId: all && known.every((k) => k.keyId === known[0].keyId) ? known[0].keyId : "" }; })(), /* plant:ct-known-all */
    folder: planFolder,
    /* The teams it goes to, and `place`, where, as the cover hands it back. */
    teams: teamsShownAt(p.project, opts), others: othersShown(p.project).filter((r) => r.state === "on"), place: placeOfAll(places),
    editions: sentIn(home).length,
    counts: countsOf(p.draft),
    lint,
    awaiting,
    noGreeting: noGreetingIn(p.draft),
    /* The codes the lead's note can be written in, one box each on the cover. */
    langs: (p.draft.langs || []).map(l => l.code),
    strip: await stripFor(home, p.draft),
    /* Whether an edition already out was signed, so the cover can say an unsigned one will not go (src/publish.mjs signedEarlier,
       review mu). The file in the folder is read where this computer can open it, as the publisher reads it. */
    signedBefore: (stands.length ? stands : [{ ecAt: "" }]).some((x) => signedEarlier(home, x.ecAt, String(p.draft.id || ""), opts && opts.teamKeys)), /* plant:s1-plan */
  };
}

/* ONE CARD AGAINST ITS EDITION, the strip's rule and the door's (changedSince) alike, so the Publishing strip, the Changes list and the
   amber mark in an editor cannot disagree: "n" new since (or before any edition), "c" changed (by the engine's canonical form, a date
   and a second listing of a next reply left out), "u" as it was, "r" live in the edition and retired or gone here, null where it is retired on both sides. */
const liveCard = (c) => !!c && !c.retired;
/* A second listing of a next reply goes out once, so by itself it is no change to a reply. */
function sameReply(same, a, b) { return same(nextOnce([a])[0], nextOnce([b])[0]); }
const cardKind = (c, w, base, same) => (!liveCard(c) ? (liveCard(w) ? "r" : null) : !base || !liveCard(w) ? "n" : sameReply(same, w, c) ? "u" : "c"); /* plant:cds-card-same */

/* THE PRESS'S STRIP (the Publishing window): every card by its category in the draft's order,
   read against the last edition as changesSince reads it: "n" new since, "c" changed, "u" as it was, "r" live there and
   retired or gone here. A card retired on both sides is not drawn; before a first edition every live card is "n". */
async function stripFor(home, draft) {
  const F = await Engine.format();
  const same = sameOf(F);
  const eds = sentIn(home);
  let base = null;
  if (eds.length) { try { base = archivedCatalog(home, eds[eds.length - 1]); } catch { base = null; } }
  const shelves = (cat) => ((cat && cat.tags) || []).filter(t => t && t.kind === "shelf");
  const was = new Map(((base && base.cards) || []).filter(c => c && c.id).map(c => [c.id, c]));
  const groups = new Map();
  shelves(draft).forEach(t => groups.set(t.id, { id: t.id, label: Object.assign({}, t.label || {}), cards: [] }));
  const into = (shelf, k, from) => {
    const id = typeof shelf === "string" ? shelf : "";
    if (!groups.has(id)) {
      const t = shelves(from).find(x => x.id === id);
      groups.set(id, { id, label: t ? Object.assign({}, t.label || {}) : {}, cards: [] });
    }
    groups.get(id).cards.push(k);
  };
  const ids = new Set();
  (draft.cards || []).forEach(c => {
    if (!c || !c.id) return;
    ids.add(c.id);
    const w = was.get(c.id);
    const k = cardKind(c, w, base, same);
    if (k) into(c.shelf, k, draft);
  });
  was.forEach((w, id) => { if (!ids.has(id) && liveCard(w)) into(w.shelf, "r", base); });
  return { first: !base, groups: Array.from(groups.values()).filter(g => g.cards.length) };
}

/* WHAT HAS CHANGED SINCE THE LAST PUBLISHED EDITION, ENTRY BY ENTRY (the read door). The card,
 * intent and category editors are windows in the desk's own stack, and Studio keeps saving a draft as it is typed, so the amber
 * mark in an editor and the count on the one button mean "changed since the last published revision", not "unsaved". Nothing gave that
 * per entry: the strip answers it for cards behind publishPlan, and the Changes list counts. This is the one read of it, by the strip's
 * own rule for a card (cardKind) and the same comparator for a tag: the engine's canonical form of the entry in the draft against the
 * entry of the same id in the last archived edition, a date left out (src/dated.mjs), so a publish's own dating is no change.
 *
 * `total` IS THE CHANGES TO PUBLISH, the one count of unpublished work: every entry named, and what no entry names (unnamedChanges).
 *
 * THE ANSWER names only what differs, as {id, k}, a variable by its name: "n" new since, "c" changed, "r" live in the edition and gone from the draft (a card
 * retired or deleted, an intent or a category deleted). Before a first edition every entry is "n" (the strip's `first`). `counts` is
 * the three kinds' totals, n plus c being what the Publishing strip counts as new and changed, plus the tags. THE ORDER OF THE INTENTS
 * AND OF THE CATEGORIES IS NOT PER ENTRY: a move swaps two slots and changes no entry, so it shows only in the Changes list's line for
 * the tags (the runtime links an intent by position, so that line stays the place it is read). */
async function changedSince(dir) {
  const home = path.resolve(dir);
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const draft = readOrRefuse(path.join(home, found.draftName));
  const F = await Engine.format();
  const same = sameOf(F);
  const eds = sentIn(home);
  let base = null; /* plant:cds-first */
  if (eds.length) { try { base = archivedCatalog(home, eds[eds.length - 1]); } catch { base = null; } }
  const out = { dir: home, first: !base, edition: base ? eds[eds.length - 1] : "", cards: [], intents: [], categories: [], variables: [], counts: { n: 0, c: 0, r: 0 } };
  const put = (list, id, k) => { list.push({ id, k }); out.counts[k]++; };
  const was = new Map(((base && base.cards) || []).filter(c => c && c.id).map(c => [c.id, c]));
  const ids = new Set();
  (draft.cards || []).forEach(c => {
    if (!c || !c.id) return;
    ids.add(c.id);
    const k = cardKind(c, was.get(c.id), base, same);
    if (k && k !== "u") put(out.cards, c.id, k);
  });
  was.forEach((w, id) => { if (!ids.has(id) && liveCard(w)) put(out.cards, id, "r"); }); /* plant:cds-gone-card */
  const wasTags = new Map(((base && base.tags) || []).filter(t => t && t.id).map(t => [t.id, t]));
  const ours = (t) => !!t && (t.kind === "shelf" || t.kind === "request");
  const listOf = (t) => (t.kind === "request" ? out.intents : out.categories);
  const tids = new Set();
  (draft.tags || []).forEach(t => {
    if (!ours(t) || !t.id) return;
    tids.add(t.id);
    const w = wasTags.get(t.id);
    const k = !w ? "n" : same(w, t) ? "u" : "c"; /* plant:cds-tag-same */
    if (k !== "u") put(listOf(t), t.id, k);
  });
  wasTags.forEach((w, id) => { if (!tids.has(id) && ours(w)) put(listOf(w), id, "r"); }); /* plant:cds-gone-tag */
  variablesSince(base, draft, same).forEach((v) => put(out.variables, v.id, v.k));
  out.total = out.counts.n + out.counts.c + out.counts.r
    + unnamedChanges(base, draft, same, (out.intents.length + out.categories.length ? ["tags"] : []).concat(out.variables.length ? ["variables"] : []));
  return out;
}

/** The variables that differ from the edition, by name: a team's own as any entry; one of Etiuda's own is "c" however its rules came or
 *  went, since it is always there. The parts of the day are GREET's and DAYPART's together, one change under the first of them. */
function variablesSince(base, draft, same) {
  const by = (cat) => new Map(variablesOf(cat || {}).filter((d) => d && d.name).map((d) => [String(d.name), d]));
  const was = by(base), now = by(draft), own = Engine.variableNames().own, out = [];
  now.forEach((d, id) => { const w = was.get(id); if (!w || !same(w, d)) out.push({ id, k: w || own.indexOf(id) >= 0 ? "c" : "n" }); });
  was.forEach((w, id) => { if (!now.has(id)) out.push({ id, k: own.indexOf(id) >= 0 ? "c" : "r" }); });
  const hours = (cat) => ((cat || {}).variables || {}).hours || null;
  if (!same(hours(base), hours(draft)) && !out.some((x) => x.id === "GREET" || x.id === "DAYPART")) out.push({ id: "GREET", k: "c" });
  return out;
}

/* WHAT THE ENTRIES DO NOT NAME, one each: the replies' order, the quick facts, the languages, every other part that differs from the
   edition, and the order of categories and scenarios, or of variables, where no entry of theirs differs (`named` holds the parts whose
   entries do), so that nought means publishing changes nothing. */
function unnamedChanges(base, draft, same, named) {
  if (!base) return 0;
  const other = otherMoved(base, draft, same);
  const keys = new Set((other ? other.keys : []).map((k) => (k === "commentLang" ? "langs" : k)));
  named.forEach((k) => keys.delete(k));
  return keys.size + (orderMoved(base.cards, draft.cards) ? 1 : 0) + (same(base.facts, draft.facts) ? 0 : 1);
}

/** The findings the Review holds as cards: errors, warnings, and the suggestions (a likely commitment, a changed number). */
const inReview = (lint) => (lint.errors | 0) + (lint.warnings | 0) + (lint.suggestions | 0);

/** One listed catalog's row: its changes to publish (null where the draft is damaged), and the findings its Review holds. */
async function rowFacts(dir) {
  const lint = await lintProject(dir);
  const findings = inReview(lint);
  const changes = lint.damaged ? null : (await changedSince(dir)).total;
  return { changes, checks: findings, findings, damaged: !!lint.damaged };
}

/** The screen's Publish. One call into src/publish.mjs with the project folder, which is what
 *  tools/publish.mjs does with the same arguments; nothing about the file depends on which of
 *  the two asked for it. */
async function publishProject(dir, o) {
  const home = path.resolve(dir);
  await settlePublishing(home);
  PUBLISHING.add(home);
  try { return await publishNow(home, o || {}); } finally { PUBLISHING.delete(home); }
}
async function publishNow(home, opts) {
  const p = readProject(home);
  /* NO FOLDER, NO PUBLISH (sense pass 2, finding 14): the project's own folder stood in for the
     share and was recorded as one, so the list marked a folder no desk reads as the desks'.
     NO CALLER NAMES THE FOLDER: one a caller named would be published to in the clear. tests/publish-no-plain.mjs holds it out.
     A catalog publishes to its own places: each of its teams' folders on this computer, or the one its project names where it is on none. */
  const onTeams = teamsOf(p.project).length > 0;
  const places = publishPlaces(p, opts), beside = places.length === 1 && places[0].beside === true; /* plant:h2-publish */ /* plant:pnp-ignore */
  if (!places.length || places.some((x) => !x.folder)) throw refuse("Assign this catalog to a team before publishing.");
  const work = places[0].folder;
  /* WHERE THE COVER SAID IS WHERE IT GOES: a catalog bound to another place since the cover read it, a team added or taken off among them, is
     not published, to any, and the page shows the cover again over the places it has now (an edition cannot be recalled). None handed back, no check. */
  if (typeof opts.coverFolder === "string" && placeOfAll(opts.coverFolder.split("\n").filter(Boolean).map((f) => ({ folder: path.resolve(f) }))) !== placeOfAll(places)) /* plant:ct-cover-places */
    return { refused: "changed" };
  let done;
  try {
    done = await publishFull({
      project: home, marksAfter: true,
      ...(onTeams ? { places } : { folder: work }),
      notes: typeof opts.notes === "string" ? opts.notes : null,
      leadNotes: opts.leadNotes && typeof opts.leadNotes === "object" ? opts.leadNotes : null,
      override: typeof opts.override === "string" ? opts.override : null,
      by: typeof opts.by === "string" ? opts.by : "",
      press: typeof opts.press === "string" ? opts.press : "",
      now: typeof opts.now === "string" ? opts.now : null,
      fileName: typeof opts.fileName === "string" ? opts.fileName : undefined,
      userData: opts.userData,
      teamsFile: opts.teamsFile,
      leadKey: opts.leadKey,
      teamKeys: opts.teamKeys,
      pendingKeys: opts.pendingKeys,
      unsealed: opts.unsealed,
      key: opts.key,
      passphrase: opts.passphrase,
      coverShowed: typeof opts.coverShowed === "string" ? opts.coverShowed : null,
      coverNewer: Number.isSafeInteger(opts.coverNewer) ? opts.coverNewer : null,
    });
  } catch (e) {
    if (e && e.refusal === "lint") return { refused: "lint", errors: e.lint.errors, message: e.message };
    /* The draft changed while the cover was open: nothing went out, and the page shows the cover again over a fresh plan. */
    if (e && e.refusal === "changed") return { refused: "changed" };
    throw e;
  }
  /* WHEN, written here and not by the publisher. The publisher's own record carries no clock
     because two publishes of one project must give the same bytes; a project's "last publish"
     is Studio's fact about its own folder, so it lives in project.json where a byte comparison
     never looks. */
  /* The edition is in the folder by now: a record or a journal that will not take it is said with the result, never thrown as a
     failed publish (src/publish.mjs, recordFault). */
  let recordFault = done.recordFault || null, listed = true;
  try {
    const after = projectAt(home);
    listed = journalFrom(home, done.rev, done.listedTo);
    if (after) stampProject(home, after.project, (cur) => { const next = Object.assign({}, cur,
      { draft: after.draftName, published: new Date().toISOString() }, teamsOf(cur).length || beside ? {} : { folder: work }); delete next.publishing; delete next.listedTo; delete next.dated; return next; }); /* last: a stop before it is finished at the next start (settlePublishing) */
  } catch (e) { recordFault = recordFault || String(e && e.message || e); }
  if (done.draftHash) undoFollows(home, done.draftHash);
  await tellNow(home, [done.edition]); await tellNow(home);
  return {
    refused: null, rev: done.rev, edition: done.edition, unlisted: !listed,
    ec: done.ec, archive: done.archive,
    counts: done.counts, folder: path.dirname(done.ec),
    /* What came of each team: [{team, written, why}], `written` its folder here holding the revision, `why` its row's word where not. */
    others: othersShown((projectAt(home) || p).project).filter((r) => r.state === "on"),
    teams: done.places.filter((x) => x.team).map((x) => ({ team: x.team, folder: x.folder, ec: x.ec, written: x.written, why: x.why || "" })),
    lint: { errors: done.lint.errors.length, warnings: done.lint.warnings.length },
    editions: sentIn(home).length,
    /* A newer edition of this catalog the folder already held, which this one went above. */
    ...(done.folderNewer ? { folderNewer: done.folderNewer } : {}),
    ...(recordFault ? { recordFault } : {}),
    /* The review log or the flag store would not take the edition's mark; the edition is out all the same (src/publish.mjs, marksFault). */
    ...(done.marksFault ? { marksFault: done.marksFault } : {}),
    /* The flag store could not be read, so this edition went out without the answers it carried. */
    ...(done.answersUnread ? { answersUnread: done.answersUnread } : {}), /* plant:publish-answers-unread */
  };
}

/** WHERE "OPEN A FOLDER" LANDS (sense pass 2, finding 29). A folder that is itself a project is
 *  opened and the list becomes its parent's; taken as the root, it listed nothing, since a project
 *  holds no projects. */
function rootFor(chosen) {
  const at = path.resolve(String(chosen || ""));
  const own = fs.existsSync(path.join(at, PROJECT_FILE)) || draftsIn(at).length === 1;
  return own ? { root: path.dirname(at), open: at } : { root: at, open: null };
}

/* THE FOLDER A LEAD POINTS AT FOR ONE CATALOG whose own folder has moved. `want` is what the tab remembers, the catalog's id and
   name; the folder is taken only where it holds that catalog, by the id, which is what keeps the team, the link and the place in
   every list: all of them are the catalog's own, none is a path. Nothing is written here, and every refusal says nothing was
   changed, because the caller changes something only on the answer. A link is not followed (projectDir's rule), so a folder that
   is one reads as unreadable. The words are the copywriter's. */
function pointCheck(chosen, want) {
  const dir = path.resolve(String(chosen || ""));
  const w = want && typeof want === "object" ? want : {};
  const id = String(w.id || ""), name = String(w.name || "");
  const unreadable = () => refuse("The catalog in {DIR} could not be read, so nothing was changed.", { DIR: dir });
  let st = null;
  try { st = fs.lstatSync(dir); } catch { st = null; }
  if (!st || !st.isDirectory()) {
    if (st && st.isSymbolicLink()) throw unreadable();
    throw refuse("{DIR} holds no catalog, so nothing was changed.", { DIR: dir });
  }
  let found = null, draft = null;
  try {
    found = projectAt(dir);
    if (found) draft = readOrRefuse(path.join(dir, found.draftName));
  } catch { throw unreadable(); }
  if (!found) throw refuse("{DIR} holds no catalog, so nothing was changed.", { DIR: dir });
  const there = String(found.project.id || (draft && draft.id) || "");
  if (!id || there !== id) { /* plant:point-id */
    const other = projectName(dir, found.project);
    throw other
      ? refuse("{DIR} holds another catalog, {OTHER}, not {NAME}, so nothing was changed.", { DIR: dir, OTHER: other, NAME: name })
      : refuse("{DIR} holds another catalog, not {NAME}, so nothing was changed.", { DIR: dir, NAME: name });
  }
  return { dir, id: there, name: projectName(dir, found.project), rev: found.project.rev | 0 };
}

/* WHICH KEY THIS STUDIO WOULD SIGN WITH, and the reason the shell asks through here rather
 * than reading the file itself: src/ is the only half of this program that knows what a key
 * file is, and the shell's rule is that every verb the page performs is a whole verb in this
 * module (board 605).
 *
 * IT OPENS NOTHING. The keyId and the public half sit in the clear in the key file precisely so
 * that this question can be answered without a passphrase; the private half is untouched here
 * and the settings row shows only what a desk would have to be told anyway.
 *
 * A KEY FILE THAT IS THERE AND WRONG IS A STATE OF ITS OWN and is reported rather than swallowed:
 * absent is `keyId: ""` with no problem, present and unreadable is `keyId: ""` with the sentence
 * src/sign.mjs wrote. A row that showed "no signing key" over a file the person can see on disk
 * would send them looking in the wrong place.
 */
function signingKey(file) {
  const at = path.resolve(String(file || ""));
  try {
    const read = readKeyFile(at);
    return read
      ? { file: read.file, name: path.basename(read.file), keyId: read.keyId, public: read.public,
          print: leadPrintOf(read.public), kept: read.kept, problem: null }
      : { file: at, name: path.basename(at), keyId: "", public: "", print: "", kept: "", problem: null };
  } catch (e) {
    /* `name` is what a screen says: the English and its full path stay for the command line. */
    return { file: at, name: path.basename(at), keyId: "", public: "", print: "", kept: "",
             problem: e && e.message ? e.message : String(e) };
  }
}

/* ---- the signing key the person's store carries (src/lead-store.cjs) --------------------------------------------------------
 * THE STORE ALONE GUARDS IT. What a team leader's Studio keeps in its place in the person's store travels to the relay sealed under
 * the person's content key K, which only the person's own cloud folder holds, and is read only under a store session, which the
 * licence service hands only to a seated team leader. So the copy below is plain inside that seal: the key's private half, its lead
 * box, and the rows a Studio on another computer needs to lead the same teams. No passphrase, no file and no dialog: the copy leaves
 * this thread only as the place's content. */
const notOpened = () => refuse("The signing key did not open on this computer, so nothing was written.");
function openedPair(keyFile, secret) {
  const read = readKeyFile(keyFile);
  if (!read) throw refuse("A team file is signed with this Studio's signing key, and Settings shows there is none yet.");
  try { return pairOf(unlockKey(read, secret)); } catch { throw notOpened(); }
}
const CARRIED_KIND = "etiuda-studio-key-carried";
const RELAY_ROW_MAX = 64;
/* The relay teams this Studio leads, a row each: the team, its place on the relay, the epoch its team file stands at, the relay's
   address where it is https, whether its catalogs are sealed, and when and under which address it was made. The team's key itself is the
   epochs' row. */
function relayRowsCarried(rows) {
  const out = [];
  for (const row of Array.isArray(rows) ? rows : []) {
    if (out.length >= RELAY_ROW_MAX) break;
    if (!row || typeof row !== "object") continue;
    const team = String(row.team || ""), rt = String(row.rt || ""), epoch = row.epoch;
    if (!/^t-[0-9a-f]{16}$/.test(team) || !/^[0-9a-f]{32}$/.test(rt) || !Number.isInteger(epoch) || epoch < 1) continue;
    const built = { team, rt, epoch };
    if (typeof row.url === "string" && /^https:\/\//.test(row.url)) built.url = row.url;
    if (typeof row.sealed === "boolean") built.sealed = row.sealed;
    if (madeOf(row.made)) built.made = madeOf(row.made);
    /* The former signing key that still leads it, where one does (src/replace-keys.cjs). */
    if (/^[0-9a-f]{64}$/.test(String(row.lead))) built.lead = row.lead;
    /* The keys it had before that one whose files the relay may still hold, oldest first. */
    const before = built.lead && Array.isArray(row.before) ? row.before.filter((k) => /^[0-9a-f]{64}$/.test(String(k)) && k !== row.lead).slice(0, 8) : [];
    if (before.length) built.before = before; /* plant:rk-copy-before */
    if (built.lead && row.full === true) built.full = true; /* plant:rk-copy-full */
    /* What the relay had taken of that team, so the next computer waits for it (src/relay.mjs handedMirror). */
    if (built.lead && plainObject(row.onRelay) && Array.isArray(row.onRelay.catalogs)) built.onRelay = { catalogs: row.onRelay.catalogs.filter((c) => typeof c === "string").slice(0, 256), head: row.onRelay.head === true };
    out.push(built);
  }
  return out;
}
/* Every team key the vault opens, one row an epoch, a pending one marked so. */
function epochRowsCarried(rows) {
  const out = [];
  for (const row of Array.isArray(rows) ? rows : []) {
    if (!row || typeof row !== "object") continue;
    const team = String(row.team || ""), epoch = Number(row.epoch);
    if (!/^t-[0-9a-f]{16}$/.test(team) || !Number.isInteger(epoch) || epoch < 1) continue;
    let key;
    try { key = Buffer.from(row.key); } catch { continue; }
    if (key.length !== 32) continue;
    const built = { team, epoch, key: key.toString("hex") };
    if (row.pending === true) built.pending = true;
    out.push(built);
  }
  return out;
}
/* THE TEAM LEADER'S BOOKS OF PEOPLE AND SEATS (the review of 2026-11-12, finding 4 (b)): {people: the shell's
   team-people.json, seats: its desk-seats.json}, each by team id: whom this team leader admitted by code, whom it removed and which
   person each desk's certificate named, by the service's pseudonyms, codes and times, never a token or a name. Without them a team
   leader carrying on from another computer cannot tell its own admission from the organisation's, so a Remove there withdraws nothing
   at the service and lets a removed person's next desk back in. */
const PEOPLE_TEAMS_MAX = 256, PEOPLE_EACH_MAX = 4096;
const UNSAFE_KEYS = new Set(["__proto__", "constructor", "prototype"]);
const plainObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const plainCopy = (v) => JSON.parse(JSON.stringify(v), (k, x) => (UNSAFE_KEYS.has(k) ? undefined : x));
function peopleRowCarried(p) {
  if (!plainObject(p)) return null;
  const people = {}, seats = {};
  const teamsOf = (o) => (plainObject(o) ? Object.keys(o).filter((k) => /^t-[0-9a-f]{16}$/.test(k)).slice(0, PEOPLE_TEAMS_MAX) : []);
  for (const id of teamsOf(p.people)) {
    const m = plainObject(p.people[id]) ? p.people[id] : {}, out = {};
    for (const who of Object.keys(m).filter((k) => /^[0-9a-f]{64}$/.test(k)).slice(0, PEOPLE_EACH_MAX)) if (plainObject(m[who])) out[who] = plainCopy(m[who]);
    if (Object.keys(out).length) people[id] = out;
  }
  for (const id of teamsOf(p.seats)) {
    const desks = plainObject(p.seats[id]) && plainObject(p.seats[id].desks) ? p.seats[id].desks : {}, out = {};
    for (const d of Object.keys(desks).filter((k) => !UNSAFE_KEYS.has(k) && k.length <= 128).slice(0, PEOPLE_EACH_MAX)) if (plainObject(desks[d])) out[d] = plainCopy(desks[d]);
    if (Object.keys(out).length) seats[id] = { desks: out };
  }
  return Object.keys(people).length || Object.keys(seats).length ? { people, seats } : null;
}
/* Whether a lead box opens under the opened key. */
function boxOpens(opened, box) {
  try { return !!openLeadBox({ doc: { box } }, opened); } catch { return false; }
}
/** THE COPY THE PERSON'S STORE CARRIES: the key in `keyFile`, opened by `secret`, with the shell's rows `o.relays`, `o.epochs`
 *  and `o.people`. {copy, public}. */
function storeCopy(keyFile, secret, o) {
  const pair = openedPair(keyFile, secret);
  const copy = { kind: CARRIED_KIND, format: 1, keyId: pair.keyId, public: pair.public, der: pair.der };
  if (pair.box) copy.box = pair.box;
  const relays = relayRowsCarried(o && o.relays);
  if (relays.length) copy.relays = relays;
  const epochs = epochRowsCarried(o && o.epochs);
  if (epochs.length) copy.epochs = epochs;
  const people = peopleRowCarried(o && o.people);
  if (people) copy.people = people;
  /* The former keys that still lead a team travel with the new one, so whichever computer is left can finish handing those teams over. */
  const former = [];
  for (const f of Array.isArray(o && o.formers) ? o.formers : []) {
    const was = openedPair(f.file, f.secret), row = { keyId: was.keyId, public: was.public, der: was.der, spared: f.spared || {} };
    if (was.box) row.box = was.box;
    former.push(row);
  }
  if (former.length) copy.formers = former; /* plant:rk-copy-formers */
  if (plainObject(o && o.replacing)) copy.replacing = o.replacing;
  if (plainObject(o && o.again)) copy.again = o.again;
  return { copy, public: pair.public };
}
/** The key a carried copy holds, as the shell keeps it again for this computer: {keyId, public, der, box}, with `relays` (each with
 *  its team key, from the epochs' row of its epoch), `epochs` and `people` where it carries them. A copy whose private half
 *  is not its public half's is refused; a box that does not open under the key is left off (`boxDropped`). */
function storeOpen(copy) {
  const c = plainObject(copy) ? copy : {};
  if (c.kind !== CARRIED_KIND || c.format !== 1 || !/^[0-9a-f]{64}$/.test(String(c.public)) || !/^[0-9a-f]+$/.test(String(c.der)))
    throw new Error("the store's copy is not a signing key this Studio reads");
  const doc = { wrap: { kdf: "os" }, keyId: String(c.keyId || keyIdFor(c.public)), public: String(c.public) };
  if (plainObject(c.box)) doc.box = c.box;
  let opened;
  try { opened = unlockKey({ doc }, String(c.der)); }
  catch { throw new Error("the store's copy does not hold the key it names"); }
  const pair = pairOf(opened);
  if (pair.box && !boxOpens(opened, pair.box)) { delete pair.box; pair.boxDropped = true; } /* plant:k27-box-opens */
  const epochs = [];
  for (const row of Array.isArray(c.epochs) ? c.epochs : []) {
    if (!plainObject(row) || !/^[0-9a-f]{64}$/.test(String(row.key))) continue;
    const team = String(row.team || ""), epoch = Number(row.epoch);
    if (!/^t-[0-9a-f]{16}$/.test(team) || !Number.isInteger(epoch) || epoch < 1) continue;
    epochs.push(Object.assign({ team, epoch, key: Buffer.from(String(row.key), "hex") }, row.pending === true ? { pending: true } : {}));
  }
  const relays = [];
  for (const row of relayRowsCarried(c.relays)) {
    const k = epochs.find((e) => e.team === row.team && e.epoch === row.epoch);
    if (k) relays.push(Object.assign({}, row, { key: k.key }));
  }
  if (relays.length) pair.relays = relays;
  if (epochs.length) pair.epochs = epochs;
  const people = peopleRowCarried(plainObject(c.people) ? plainCopy(c.people) : null);
  if (people) pair.people = people;
  const formers = (Array.isArray(c.formers) ? c.formers : []).filter((f) => plainObject(f) && f.public !== c.public).map((f) => {
    try { return Object.assign(storeOpen(Object.assign({}, f, { kind: CARRIED_KIND, format: 1, formers: undefined })), { spared: plainObject(f.spared) ? plainCopy(f.spared) : {} }); } catch { return null; }
  }).filter(Boolean);
  if (formers.length) pair.formers = formers;
  if (plainObject(c.replacing)) pair.replacing = plainCopy(c.replacing);
  if (plainObject(c.again)) pair.again = plainCopy(c.again);
  return pair;
}

/* THE DESKS ASKING TO JOIN (board 834, step 12, S5), on the same screen as the Desks roster: the team at the project's folder as
 * this Studio holds it, read only through heldTeam under the key file the shell names, so a team signed by any other key
 * has nothing to open, refuse or admit into. */
async function heldAtProject(dir, keyFile, o) {
  /* A TEAM WITH NO CATALOG HAS NO PROJECT TO NAME ITS FOLDER: the shell names the mirror itself (`o.atFolder`, from the team's id) and
     the team is read there under this Studio's key, as it is at a project's. */
  const at = o && typeof o.atFolder === "string" && o.atFolder ? path.resolve(o.atFolder) : "";
  if (at) { /* plant:tib-held-at */
    if (!readKeyFile(keyFile)) return { folder: at, shown: at, team: null, reason: "there is no signing key here" };
    const held = await heldTeam(at, { key: keyFile });
    return { folder: at, shown: at, team: held.team, reason: held.reason };
  }
  const home = path.resolve(dir), found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const named = o && typeof o.folder === "string" && o.folder ? path.resolve(o.folder) : "";
  /* An act on a team, its people or its names is never aimed by a catalog that is on several. */
  if (!named && !(o && o.onTeam) && teamsOf(found.project).length > 1) /* plant:ct-held-one */
    throw new Error("this catalog is on several teams, so the team is named by its own id; nothing was changed");
  const resolvedHold = folderHere(found.project, o);
  const shown = named || (resolvedHold ? path.resolve(resolvedHold) : null);
  if (!shown) return { folder: null, shown: null, team: null, reason: "this project publishes nowhere yet" };
  const folder = shown;
  if (!readKeyFile(keyFile)) return { folder, shown, team: null, reason: "there is no signing key here" };
  const held = await heldTeam(folder, { key: keyFile });
  return { folder, shown, team: held.team, reason: held.reason };
}
/** The Desks screen's one read: teamFacts, whose `requests` are the desks asking to join. */
async function desksFor(dir, keyFile, o) {
  const opts = o || {};
  return teamFacts(dir, { key: keyFile, now: opts.now, teamsFile: opts.teamsFile, userData: opts.userData,
    passphrase: opts.passphrase, atFolder: opts.atFolder }); /* plant:tib-desks-at */
}
/* The lead's key opened by `secret`, to sign the file of openings (src/join.mjs); refused, with nothing written, where it does not open. */
function joinsSigner(keyFile, secret) {
  if (!String(secret == null ? "" : secret)) throw notOpened();
  try { return unlockKey(readKeyFile(keyFile), secret); } catch { throw notOpened(); }
}
const END_NOT_LEAD = "This Studio does not lead that team, so the team was not ended.";
const END_HOLDS = "The team was not ended. It has members or a catalog added on another computer, which this one has only now received; they are shown on this page. A team can be ended once it has no members and no catalog.";
/** Drops the local slot of a team this key leads. The mirror's team file is left where it is. A team that holds a member or a catalog is
 *  refused with `o.refuseHeld` and answered {ended: null, kept} with `o.onlyEmpty`. */
async function endLedTeam(teamId, keyFile, o) {
  const id = String(teamId || "");
  const opts = o || {};
  const tf = opts.teamsFile || (opts.userData ? teamsFile(opts.userData) : "");
  const kept = tf && /^t-[0-9a-f]{16}$/.test(id) ? keptTeam(tf, id) : null;
  const key = readKeyFile(keyFile);
  if (!kept || !key || !key.public) throw refuse(END_NOT_LEAD);
  let leads = !!(kept.file && kept.file.lead && kept.file.lead.public === key.public && kept.file.lead.keyId === key.keyId);
  let stands = kept.file;
  if (kept.folder) {
    const at = kept.folder;
    if (fs.existsSync(path.join(at, "etiuda-team.json"))) {
      const held = await heldTeam(at, { key: keyFile });
      leads = !!(held.team && held.team.id === id && held.team.lead && held.team.lead.public === key.public);
      if (held.team) stands = held.team;
    }
  }
  if (!leads) throw refuse(END_NOT_LEAD);
  const listed = (k) => (stands && Array.isArray(stands[k]) ? stands[k] : []), holds = listed("roster").some((e) => e && e.desk) || listed("catalogs").length > 0;
  if (opts.refuseHeld === true && holds) throw refuse(END_HOLDS); /* plant:te-held */
  /* `onlyEmpty`: a team made for a move that went before it was named is ended only while it holds nothing. */
  if (opts.onlyEmpty === true && holds) return { ended: null, kept: id }; /* plant:mv-end-empty */
  endTeam(tf, id);
  return { ended: id, teamsCount: studioTeammates(tf, opts).teamsCount };
}
/** The team key this Studio does not hold for the team at the project's folder, out of the team's recovery copy under the
 *  signing key (P2): how a key restored from its backup brings the team back. Null where it holds the key already, there
 *  is no team of its own, or the copy does not open. */
async function teamKeyBack(dir, keyFile, secret, o) {
  const h = await heldAtProject(dir, keyFile, o);
  if (!h.team || teamKeyOf(o && o.teamKeys, h.team.id, h.team.epoch)) return null;
  let key = null;
  try { key = openRecovery(h.team, recoveryOf(keyFile, secret)); } catch { key = null; }
  return key ? { id: h.team.id, epoch: h.team.epoch, key, sealed: h.team.sealed === true, folder: h.shown,
                 written: JSON.parse(JSON.stringify(h.team)) } : null;
}
/** THE KEY OF THE TEAM FILE A RELAY MIRROR HOLDS, out of that file's recovery copy under the signing key (the ruling):
 *  how the lead's other computer, which reached the newest team file through a line of its own in it, takes its
 *  key. {id, epoch, key, aside}: `aside` true where this Studio keeps a different key under that number (one it made in a fork,
 *  to be set aside); null where it holds that key already, the file is not its own, or the copy does not open. */
async function teamKeyFromFile(folder, keyFile, secret, o) {
  let held = null;
  try { held = await heldTeam(String(folder || ""), { key: keyFile }); } catch { held = null; }
  /* A fork: the relay's file, at an epoch or rev below one this Studio wrote and never sent, stands. Its floor comes down to it. */
  if (held && held.older && o && o.fork === true) {
    try {
      const raw = (await readTeam(String(folder || ""))).team;
      if (raw && await forkRevFloor(keyFile, raw)) held = await heldTeam(String(folder || ""), { key: keyFile }); /* plant:rmo-fork-floor */
    } catch { held = null; }
  }
  const team = held && held.team;
  if (!team || !team.lead || !Number.isInteger(team.epoch)) return null;
  let key = null;
  try { key = openRecovery(team, recoveryOf(keyFile, secret)); } catch { key = null; }
  if (!key) return null;
  const have = teamKeyOf(o && o.teamKeys, team.id, team.epoch);
  if (have && Buffer.from(have).equals(key)) return null;
  return { id: team.id, epoch: team.epoch, key, aside: !!have };
}
/** Whether a desk's Export of the team's sealed catalog stays sealed or goes out in the clear (23b-B): the team file's
 *  `exportsSealed`, which the desk's shell reads. Signed with the key `secret` opens; `written` is as writeTeam gives it. */
async function setTeamExports(dir, keyFile, sealed, secret, o) { return againIfStale(() => setTeamExportsOnce(dir, keyFile, sealed, secret, o)); }
async function setTeamExportsOnce(dir, keyFile, sealed, secret, o) {
  const h = await heldAtProject(dir, keyFile, o);
  if (!h.team) throw new Error("no team this Studio leads is at this project's folder (" + h.reason + "); nothing was written");
  if (!String(secret == null ? "" : secret)) throw notOpened();
  const written = (await writeTeam(h.folder, ownRecovery(withExportsSealed(h.team, sealed === true), o && o.teamKeys, keyFile, secret),
    { key: keyFile, passphrase: secret })).team;
  return Object.assign(await desksFor(dir, keyFile, o), { written: JSON.parse(JSON.stringify(written)) });
}

/** Whether the desks may share a card with a named teammate (board 1013, piece 6): the team file's `sharing`, which the desks'
 *  shells read where they read the roster. Signed with the key `secret` opens; `written` is as writeTeam gives it. */
async function setTeamSharing(dir, keyFile, on, secret, o) { return againIfStale(() => setTeamSharingOnce(dir, keyFile, on, secret, o)); }
async function setTeamSharingOnce(dir, keyFile, on, secret, o) {
  const h = await heldAtProject(dir, keyFile, o);
  if (!h.team) throw new Error("no team this Studio leads is at this project's folder (" + h.reason + "); nothing was written");
  if (!String(secret == null ? "" : secret)) throw notOpened();
  const written = (await writeTeam(h.folder, ownRecovery(withSharing(h.team, on === true), o && o.teamKeys, keyFile, secret),
    { key: keyFile, passphrase: secret })).team;
  return Object.assign(await desksFor(dir, keyFile, o), { written: JSON.parse(JSON.stringify(written)) });
}

/** The team's name (the lead's Rename), its whitespace collapsed as the pinned engine collapses a typed name, and refused unless the
 *  engine's rule takes it: the team file re-signed with it, which the relay carries to the desks as it carries a roster change. Signed
 *  with the key `secret` opens; `written` is as writeTeam gives it. */
async function setTeamName(dir, keyFile, name, secret, o) { return againIfStale(() => setTeamNameOnce(dir, keyFile, name, secret, o)); }
async function setTeamNameOnce(dir, keyFile, name, secret, o) {
  const h = await heldAtProject(dir, keyFile, o);
  if (!h.team) throw new Error("no team this Studio leads is at this project's folder (" + h.reason + "); nothing was written");
  if (!String(secret == null ? "" : secret)) throw notOpened();
  const typed = Engine.teamNameRules().v2TeamNameClean(name);
  const written = (await writeTeam(h.folder, ownRecovery(withName(h.team, typed), o && o.teamKeys, keyFile, secret),
    { key: keyFile, passphrase: secret })).team;
  return Object.assign(await desksFor(dir, keyFile, o), { written: JSON.parse(JSON.stringify(written)) });
}

/* ---- auto-admit (board 885, S2) ---------------------------------------------------------------------------------------
 * Studio decides here who is let into a team it leads, and nothing here sends anything. */

/** The team this Studio leads at `folder`, held only through heldTeam under the key file the shell names. */
async function heldAtFolder(folder, keyFile) {
  const at = folder ? path.resolve(String(folder)) : null;
  if (!at) return { folder: null, team: null, reason: "this team names no folder" };
  if (!readKeyFile(keyFile)) return { folder: at, team: null, reason: "there is no signing key here" };
  const held = await heldTeam(at, { key: keyFile });
  return { folder: at, team: held.team, reason: held.reason };
}

/* The team key for the held team's epoch, as an admission finds it: the one the shell keeps (`teamKeys`), else the recovery
   copy under the signing key `secret` opens, else the copy under a passphrase of its own (`recovery`); null where none opens. */
function teamKeyFor(team, keyFile, secret, recovery, teamKeys) {
  const kept = teamKeyOf(teamKeys, team.id, team.epoch);
  if (kept) return kept;
  /* A path, never the opened key: recoveryOf would read the object as a file name and the catch below would hide it as no key. */
  if (typeof keyFile !== "string") throw new TypeError("teamKeyFor wants the signing key's file path");
  let own = null;
  try { own = openRecovery(team, recoveryOf(keyFile, secret)); } catch { own = null; }
  return own || (recovery ? openRecovery(team, recovery) : null);
}

/** The team this Studio leads at this project's folder: the team, the folder and the lead key, with the lead's box where the
 *  team file names one. Refused where this Studio leads no team there. */
async function inviteTarget(dir, keyFile, o) {
  const tf = o && (o.teamsFile || (o.userData ? teamsFile(o.userData) : ""));
  if (tf) {
    const tm = studioTeammates(tf, o);
    if (!tm.ok && tm.unreadable) throw refuse(REFUSAL_TEAMS_UNREADABLE); /* plant:nc-invite-target */
  }
  const h = await heldAtProject(dir, keyFile, o);
  if (!h.team) throw refuse("There is no team here led from this Studio, so nobody can be invited.");
  /* The lead's box as the team file names it (lead.box). */
  const box = /^[0-9a-f]{64}$/.test(String(h.team.lead.box || "")) ? { box: h.team.lead.box } : {};
  return { team: h.team.id, folder: h.shown, lead: Object.assign({ keyId: h.team.lead.keyId, public: h.team.lead.public }, box) }; /* plant:rs-target-box */
}

/* ---- the Group Policy template for the IT department (sense pass finding 17) ------------------------------------------
 * A desk reads the lead's key from machine policy, and the engine's template is what an administrator loads to set it
 * (src/engine.mjs policyTemplate, through the pin). The Desks screen saves that template with this team's lead key in
 * place as its text box's default, so enabling the policy is all that is left; or it copies the value. Nothing else is
 * changed: the ADMX is the pin's bytes, and each ADML is the pin's with one <defaultValue> in the LeadKey box. The key
 * is the team file's own, 64 lowercase hex, as the ADML asks for it. */
const POLICY_VALUES = ["LeadKey"];
const POLICY_HIVES = { Machine: "HKEY_LOCAL_MACHINE", User: "HKEY_CURRENT_USER" };
const attrsOf = (tag) => {
  const out = {};
  String(tag).replace(/([\w:]+)="([^"]*)"/g, (m, k, v) => { out[k] = v; return m; });
  return out;
};
const xmlText = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const noTeamToGive = () => refuse("There is no team here led from this Studio, so there is nothing to give the IT department.");
/** The pin's template with `lead` as the LeadKey box's default: { "etiuda.admx": text, "<lang>/etiuda.adml": text }
 *  and the registry lines the value goes under. A template the pin carries in any other shape refuses whole. */
function policyFilled(lead) {
  const t = Engine.policyTemplate(), value = { LeadKey: String(lead || "") };
  if (!/^[0-9a-f]{64}$/.test(value.LeadKey)) throw new Error("the team leader's key is not 64 lowercase hex");
  const policies = t.admx.match(/<policy\b[\s\S]*?<\/policy>/g) || [], box = {}, lines = [];
  for (const name of POLICY_VALUES) {
    const hits = policies.map((p) => ({ p: attrsOf(p.match(/<policy\b[^>]*>/)[0]),
      text: (p.match(/<text\b[^>]*>/g) || []).map(attrsOf).filter((a) => a.valueName === name) })).filter((x) => x.text.length);
    if (hits.length !== 1 || hits[0].text.length !== 1) throw new Error("the pinned template has " + hits.length + " policies writing " + name);
    const max = Number(hits[0].text[0].maxLength || Infinity);
    if (!value[name] || value[name].length > max) throw new Error("the team's " + name + " does not fit the template's box");
    box[name] = hits[0].text[0].id;
    lines.push((POLICY_HIVES[hits[0].p.class] || hits[0].p.class) + "\\" + hits[0].p.key, name + " = " + value[name]);
  }
  const files = { "etiuda.admx": t.admx };
  for (const [lang, text] of Object.entries(t.adml)) {
    let out = text;
    for (const name of POLICY_VALUES) {
      const id = box[name].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const re = new RegExp('(<textBox refId="' + id + '">[\\s\\S]*?(\\r?\\n[ \\t]*)<label>[\\s\\S]*?</label>)([\\s\\S]*?</textBox>)', "g");
      const found = out.match(re) || [];
      if (found.length !== 1 || found[0].split("<textBox").length !== 2 || /<defaultValue>/.test(found[0]))
        throw new Error("the pinned " + lang + " ADML has no one box for " + name);
      out = out.replace(re, (m, head, indent, tail) => head + indent + "<defaultValue>" + xmlText(value[name]) + "</defaultValue>" + tail);
    }
    files[lang + "/etiuda.adml"] = out;
  }
  return { files, lines: lines.filter((l, i) => lines.indexOf(l) === i) };
}
/** Saves the template, filled for the team this Studio leads at the project's folder, into the folder `out`: etiuda.admx and
 *  <lang>/etiuda.adml, as a PolicyDefinitions folder holds them. */
async function savePolicy(dir, out, keyFile, o) {
  const h = await heldAtProject(dir, keyFile, o);
  if (!h.team) throw noTeamToGive();
  const filled = policyFilled(h.team.lead.public), at = path.resolve(String(out || ""));
  for (const [rel, text] of Object.entries(filled.files)) {
    const file = path.join(at, ...rel.split("/"));
    fs.mkdirSync(path.dirname(file), { recursive: true });
    writeWhole(file, text);
  }
  return { folder: at, files: Object.keys(filled.files) };
}
/** The LeadKey value as text for the clipboard: the registry key the desk reads, then LeadKey. */
async function policyValues(dir, keyFile, o) {
  const h = await heldAtProject(dir, keyFile, o);
  if (!h.team) throw noTeamToGive();
  const eol = process.platform === "win32" ? "\r\n" : "\n";
  return { text: policyFilled(h.team.lead.public).lines.join(eol) + eol };
}

/* The licence reference a desk's certificate must name: `o.seatRef` where given, else the one this Studio's sign-in kept in the
   shell's licence-service.json beside its settings (`o.userData`), else "" and no desk is let in by its certificate. */
function seatRefOf(o) {
  const ok = (v) => (typeof v === "string" && /^[0-9a-f]{32}$/.test(v) ? v : "");
  if (o.seatRef !== undefined) return ok(o.seatRef);
  if (!o.userData) return "";
  try {
    const s = JSON.parse(fs.readFileSync(path.join(String(o.userData), "licence-service.json"), "utf8"));
    return s && s.by === "signin" ? ok(s.licenceRef) : "";
  } catch { return ""; }
}

/* The people of team `teamId` the lead admitted by code, and those marked removed: `o.people` where given ({team id: {person: {code,
   at, removed?}}}), else the shell's team-people.json beside its settings (`o.userData`), else none. An entry with `removed` is a
   person one of whose desks the lead removed (shell/main.js forgetAdmitted), not let in by any certificate until admitted again. */
function teamPeople(o, teamId) {
  let all = o.people;
  if (all === undefined && o.userData) {
    try { all = JSON.parse(readOwn(path.join(String(o.userData), "team-people.json"), "utf8")); }
    catch (e) { if (refusedRead(e)) throw e; all = null; } /* unread, it is not known who was taken off */
  }
  const mine = all && typeof all === "object" && !Array.isArray(all) ? all[String(teamId)] : null;
  const rows = mine && typeof mine === "object" && !Array.isArray(mine) ? Object.entries(mine).filter(([p]) => /^[0-9a-f]{64}$/.test(p)) : [];
  const gone = (v) => !!v && typeof v === "object" && Number.isFinite(v.removed);
  return { admitted: rows.filter(([, v]) => !gone(v)).map(([p]) => p), removed: rows.filter(([, v]) => gone(v)).map(([p]) => p),
    kept: new Map(rows) };
}
function admittedPeople(o, teamId) { return teamPeople(o, teamId).admitted; }

/* When the lead last freed each person's seat on team `teamId` ({person: ms}): `o.seatBooks` where given, else the shell's
   desk-seats.json beside its settings (`o.userData`). A certificate issued then or before seats nobody, as the book reads it. */
function freedPeople(o, teamId) {
  let all = o.seatBooks;
  if (all === undefined && o.userData) {
    try { all = JSON.parse(readOwn(path.join(String(o.userData), "desk-seats.json"), "utf8")); }
    catch (e) { if (refusedRead(e)) throw e; all = null; }
  }
  const book = all && typeof all === "object" && !Array.isArray(all) ? all[String(teamId)] : null;
  const desks = book && book.desks && typeof book.desks === "object" ? book.desks : {};
  const out = {};
  for (const e of Object.values(desks)) {
    const f = e && e.freed;
    if (f && typeof f.seat === "string" && Number.isFinite(f.at)) out[f.seat] = Math.max(out[f.seat] || 0, f.at);
  }
  return out;
}

/* Desk keys the held relay grant names as freed (grant.freed or grant.seats.freed, {key: ms}): o.grant where given, else
   the grant file beside keyFile. A certificate for a listed key issued before its freeing does not stand. */
function freedDesks(o, keyFile) {
  const g = o.grant !== undefined ? o.grant : (keyFile ? readGrant(keyFile, true) : null);
  const list = g && typeof g === "object"
    ? (Array.isArray(g.freed) ? g.freed : (g.seats && Array.isArray(g.seats.freed) ? g.seats.freed : []))
    : [];
  const out = Object.create(null);
  for (const e of list) {
    if (e && typeof e.key === "string" && /^[0-9a-f]{64}$/.test(e.key) && Number.isFinite(e.at))
      out[e.key] = Math.max(out[e.key] || 0, e.at);
  }
  return out;
}

/** Whether nobody can say whose removed computer `desk` was: its record `gone` (removedOf) knew no person, and the seat it left behind in `folder` does not
 *  name `person`, who asks from it now. */
function leftUnnamed(folder, desk, gone, person) {
  if (!gone || gone.person || gone.stays) return false;
  const left = readSeat(folder, desk);
  return !(left && left.certificate && String(left.certificate.person) === person); /* plant:knock-left */
}
/** The watch's admission, nobody present (src/join.mjs admitWaiting, at `o.now`): every desk asking to join the team this
 *  Studio leads at `folder`, on the relay, whose request names a known person's desk (below). The team is signed with the key `secret` opens. With
 *  no secret (a key that needs its passphrase) nothing is let in and `needKey` says so; with no team key, `needRecovery`.
 *  Answers {folder, team, admitted, skipped, doors, dropDoors, written}, `doors` the
 *  desks let in at a relay team's standing door ({desk, door, box}, for the lead's answer) and `dropDoors` the door requests refused
 *  ({desk, door}, to be dropped at the relay), and `knocks` the desks refused that were taken off with nobody knowing whose they were ({desk, person},
 *  the person their request's certificate names, whom the seat left behind names too), and `waits` those refused that nobody can say whose they were, which stay
 *  among the requests to join; nothing is written where nobody was let in. */
async function watchAdmit(folder, keyFile, secret, o) { return againIfStale(() => watchAdmitOnce(folder, keyFile, secret, o)); }
async function watchAdmitOnce(folder, keyFile, secret, o) {
  const opts = o || {};
  const named = folder ? path.resolve(String(folder)) : null;
  const h = await heldAtFolder(named, keyFile);
  const none = { folder: named, team: null, admitted: [], skipped: [], written: null };
  if (!h.team) return Object.assign(none, { reason: h.reason });
  const team = { id: h.team.id, epoch: h.team.epoch };
  if (!String(secret == null ? "" : secret)) return Object.assign(none, { team, needKey: true });
  const teamKey = teamKeyFor(h.team, keyFile, secret, "", opts.teamKeys);
  if (!teamKey) return Object.assign(none, { team, needRecovery: true });
  const askedFn = (desk) => (typeof opts.asked === "function" ? opts.asked(desk) : (opts.asked && typeof opts.asked === "object" && opts.asked[desk] ? opts.asked[desk] : (typeof opts.teamsFile === "string" && opts.teamsFile ? askedOf(opts.teamsFile, h.team.id, desk) : null)));
  /* NO PLACE IS COUNTED HERE: a team is as large as the seats its licence holds, and a desk whose person finds no seat free is told so by
     its own sign-in (the licence service's "full"), never held back by a count of this Studio's (src/team-store.mjs). */
  const canAdmit = null; /* plant:nc-watch */
  /* A KNOWN PERSON'S DESK, NOBODY ACTING (board 980, the person's own sign-in; A4 at a relay team's standing door): a desk asking to join whose seat certificate stands for this Studio's licence and names a person a
     roster desk's certificate names now, one the lead admitted by code, or the one this Studio is signed in as (`o.self`), is let in as automatic joining would let it in. A person
     marked removed is not, whatever another of their desks holds, until the lead admits them again.
     A COMPUTER TAKEN OFF THIS TEAM, OR ANY OF A PERSON TAKEN OFF IT (the removal record, which the leader's computers share, names the person where
     Studio knew them), is let in only for a person on the team now, or put on it since the removal: admitted here, or by the licence service's list as read at this look (`o.named`, [{person, placed}]). Being on that list is
     not enough, since the service may never have heard of the removal; nor is a Join kept here, which is that list as read earlier.
     The leader's own (`o.self`), whom that list never names and nobody else could let in: a computer of theirs taken off comes back by a request made
     since, which their desk makes only at their press of Join, and one never taken off is not held to the others' removals. */
  const ref = seatRefOf(opts);
  let known = null;
  const knocks = new Map(), waits = new Set();
  if (ref) {
    const at = opts.now || Date.now();
    /* A seat the lead freed (Free seat) is not known by a certificate issued before the freeing, the roster's or the asking desk's. */
    const freedAt = freedPeople(opts, h.team.id);
    const freedKey = freedDesks(opts, keyFile);
    const stands = (got) => got && got.ok === true && !(got.issued <= (freedAt[got.person] || 0)); /* plant:a3-freed */
    const keyStands = (got, key) => stands(got) && !(key && freedKey[key] !== undefined && got.issued < freedKey[key]); /* plant:watch-freed-key */
    const persons = new Set(Object.values(seatsOfRoster(h.folder, h.team, { ref, now: at, revoked: opts.revoked }))
      .filter((x) => keyStands(x.got, x.key)).map((x) => x.got.person));
    const onNow = new Set(persons), named = new Map((Array.isArray(opts.named) ? opts.named : []).map((n) => [n.person, n.placed]));
    const off = typeof opts.teamsFile === "string" && opts.teamsFile ? removedOf(opts.teamsFile, h.team.id) : {};
    /* And a person the lead admitted to this team by code (the Team screen's Admit), its first desk included. */
    const people = teamPeople(opts, h.team.id);
    for (const p of people.admitted) persons.add(p); /* plant:nd20-admitted */
    for (const p of people.removed) persons.delete(p); /* plant:a4-removed */
    /* The leader's own next computer: `self` is the person the certificate of this Studio's sign-in names (shell/main.js ownPersonNow), and no one
       else. Nobody could let them in, so taking off a computer of theirs does not hold back another. */
    if (/^[0-9a-f]{64}$/.test(String(opts.self))) persons.add(String(opts.self)); /* plant:own-known */
    /* Whether person `p` was put on the team after desk record `gone`: each time against the removal's by the clock that took it. */
    const since = (p, gone) => {
      const e = people.kept.get(p) || {};
      if (named.get(p) > offTime(gone)) return true; /* plant:back-since */
      return e.via !== "join" && (Number.isFinite(e.placed) ? e.placed > offTime(gone) : e.at > gone.at);
    };
    /* The seat beside the request (a folder's seat.json), else the one inside it (the relay's door uploads the request alone). A computer taken
       off is judged by the one inside: the file is what it left behind, and nothing brings it up to date before it is let in. */
    known = (desk, doc) => {
      const deskKey = doc && doc.desk ? String(doc.desk.key || "") : "";
      let seat = readSeat(h.folder, desk) || seatAsked(h.folder, desk);
      if (off[desk]) seat = seatAsked(h.folder, desk); /* plant:back-asked */
      const c = seatHeld(seat, { desk, deskKey, ref, now: at, revoked: opts.revoked });
      if (!keyStands(c, deskKey)) return false; /* plant:watch-freed-ask */
      const held = removalsOn(off, desk, c.person); /* plant:off-person */
      /* The certificate inside a request says it was made after its issue, by the service's clock, whenever this Studio first saw it. */
      const own = c.person === opts.self && (!off[desk] || c.issued > offTime(off[desk])); /* plant:own-back */
      const back = !own && !onNow.has(c.person) && held.some((gone) => !since(c.person, gone));
      /* Whose it was, where the removal did not know: said by the seat it left behind alone, as a colleague may sit at it now. */
      const unnamed = leftUnnamed(h.folder, desk, off[desk], c.person);
      if (off[desk] && !off[desk].person && !off[desk].stays && c.person !== opts.self && !unnamed) knocks.set(desk, c.person); /* plant:knock-named */
      if (back && unnamed) waits.add(desk);
      if (back) return false; /* plant:back-named */
      return stands(c) && persons.has(c.person); /* plant:a3-person */
    };
  }
  /* The desks whose request the door served, filed in the mirror or not, so one that never opens is still handed back. */
  const askedDesks = typeof opts.asked === "function" ? [] : opts.asked && typeof opts.asked === "object" ? Object.keys(opts.asked)
    : (typeof opts.teamsFile === "string" && opts.teamsFile ? askedDoorDesks(opts.teamsFile, h.team.id) : []);
  const r = admitWaiting(h.folder, h.team, teamKey, opts.now, askedFn, canAdmit, known, askedDesks);
  /* The request a computer was let in by before it was taken off is left where it is. */
  const letIn = (desk) => typeof opts.teamsFile === "string" && opts.teamsFile !== "" && askedLetIn(opts.teamsFile, h.team.id, desk);
  const dropDoors = (r.refused || []).filter((x) => !letIn(x.desk)); /* plant:old-request-left */
  let written = null;
  if (r.admitted.length) {
    written = (await writeTeam(h.folder, withRecovery(r.team, teamKey, recoveryOf(keyFile, secret)),
      { key: keyFile, passphrase: secret })).team;
  }
  return { folder: named, team, admitted: r.admitted, skipped: r.skipped, doors: r.doors || [], dropDoors,
           knocks: Array.from(knocks, ([desk, person]) => ({ desk, person })).filter((k) => r.admitted.indexOf(k.desk) < 0),
           waits: Array.from(waits),
           written: written ? JSON.parse(JSON.stringify(written)) : null };
}

/** THE DESKS' SEATS, AT THE WATCH (board 980; src/desk-seat.mjs): for the team this Studio leads at `folder`, each roster desk's
 *  desks/<id>/seat.json, read where the verbs read (the relay's mirror), its seat certificate checked under the
 *  delegation against `o.ref` (this Studio's licence reference) and the roster's key for that desk (checkSeat, with `o.revoked`).
 *  Where `o.hint` is given (desk-seat.mjs hintFor, null for a lead that did not sign in) and the team file says otherwise, the
 *  team file is signed again with the key `secret` opens, saying it, so a desk already in learns which provider admits it; that is
 *  the one write, and nothing here adds, removes or re-keys a desk: a seat is never the roster's business. Answers
 *  {folder, team: {id, epoch}, opened: {desk id: {key, got}}, hinted}, `got` checkSeat's answer or null where the desk has no
 *  seat.json; {team: null, reason} where no team is held here, and `needKey` where no secret was given. */
async function seatProofs(folder, keyFile, secret, o) { return againIfStale(() => seatProofsOnce(folder, keyFile, secret, o)); }
async function seatProofsOnce(folder, keyFile, secret, o) {
  const opts = o || {};
  const named = folder ? path.resolve(String(folder)) : null;
  const h = await heldAtFolder(named, keyFile);
  const none = { folder: named, team: null, opened: {}, hinted: false };
  if (!h.team) return Object.assign(none, { reason: h.reason });
  if (!String(secret == null ? "" : secret)) return Object.assign(none, { team: { id: h.team.id, epoch: h.team.epoch }, needKey: true });
  let team = h.team, hinted = false;
  if (opts.hint !== undefined) {
    const want = opts.hint === null ? null : hintOf(opts.hint);
    if (JSON.stringify(team.signin === undefined ? null : team.signin) !== JSON.stringify(want)) { /* plant:s3-hint-write */
      team = (await writeTeam(h.folder, ownRecovery(withSignin(team, want), opts.teamKeys, keyFile, secret),
        { key: keyFile, passphrase: secret })).team;
      hinted = true;
    }
  }
  /* A lead with no licence reference from a sign-in has no certificate to check, so nothing of a desk is read for it. */
  if (!opts.ref) return { folder: named, team: { id: team.id, epoch: team.epoch }, opened: {}, hinted }; /* plant:s3-proofs-floor */
  return { folder: named, team: { id: team.id, epoch: team.epoch }, opened: seatsOfRoster(h.folder, team, opts), hinted };
}

/** THE MEMBERS' FULL NAMES, AT THE WATCH: `o.names` ({desk id: its person's full name}, the shell's match) written on the roster of the team
 *  this Studio leads at `folder`, so every member is shown by it; `o.fill` names only the desks that have none. The team file is signed again
 *  only where a name moves, and no catalog is touched. Answers whether it was written. */
async function keepNames(folder, keyFile, secret, o) { return againIfStale(() => keepNamesOnce(folder, keyFile, secret, o)); }
async function keepNamesOnce(folder, keyFile, secret, o) {
  const opts = o || {}, h = await heldAtFolder(folder ? path.resolve(String(folder)) : null, keyFile);
  const next = h.team && String(secret == null ? "" : secret) ? withFullNames(h.team, opts.names, opts.fill === true) : null;
  if (!next) return { written: false };
  await writeTeam(h.folder, ownRecovery(next, opts.teamKeys, keyFile, secret), { key: keyFile, passphrase: secret });
  return { written: true };
}

/** THE TEAM'S FILE SIGNED AGAIN AS IT STANDS, at its next revision: the licence service takes the list of people it holds beside a team's key only with a
 *  later file, and someone added who has no computer yet changes nothing in it. */
async function signTeamAgain(folder, keyFile, secret, o) {
  return againIfStale(async () => {
    const h = await heldAtFolder(folder ? path.resolve(String(folder)) : null, keyFile);
    if (!h.team) throw new Error("no team this Studio leads is here (" + h.reason + "); nothing was written");
    if (!String(secret == null ? "" : secret)) throw notOpened();
    await writeTeam(h.folder, ownRecovery(h.team, o && o.teamKeys, keyFile, secret), { key: keyFile, passphrase: secret });
    return { written: true };
  });
}

/** THE HAND-UP TAKEN UP (the catalog goes with the team): for the relay team this Studio leads at `folder`, each member desk's hand-up of
 *  a move in `o.moves` (src/move.mjs handUpsDue judges it, the higher revision of two) lands as a new draft in the projects folder `o.root`,
 *  named for the team the members came from (`o.names`, {move id: name}), keeping the catalog's id and revision so this Studio's next
 *  publish is the next revision of the same catalog. A move in `o.open` ({move id: {rev, dir, sums}}, src/move.mjs handsOpen) was taken
 *  up before: a hand-up of a higher revision replaces that draft where nothing was edited or published on top of it (its sums as landed),
 *  and is otherwise left and said, the move closed, the newer catalog kept under `o.keep` so it can still be landed as a copy; a lower or
 *  equal revision changes nothing. Nothing is published and the team file is not written. `o.work` is where the catalog waits, in the
 *  clear, while it lands; it goes once read, landed or refused. Answers {taken: [{move, desk, dir, rev, sums}], replaced: [the same],
 *  closed: [{move, desk, rev, here, file}], refused: [{desk, why}], locked, reason?}: `here` the revision the draft taken up stands at
 *  now (a publish moves it), `file` the kept catalog or ""; `locked` where the key needs its passphrase, as the watch's `needKey`. */
async function takeUpHandUps(folder, keyFile, secret, o) {
  const opts = o || {};
  const named = folder ? path.resolve(String(folder)) : null;
  const h = await heldAtFolder(named, keyFile);
  const none = { taken: [], replaced: [], closed: [], refused: [], locked: false };
  if (!h.team) return Object.assign(none, { reason: h.reason });
  const fresh = Array.isArray(opts.moves) ? opts.moves.map(String) : [];
  const open = opts.open && typeof opts.open === "object" ? opts.open : {};
  if (!fresh.length && !Object.keys(open).length) return none;
  if (!String(secret == null ? "" : secret)) return Object.assign(none, { locked: true });
  const read = readKeyFile(keyFile);
  let boxes = [];
  try { boxes = statsKeysOf(read, unlockKey(read, secret)); } catch { boxes = []; }
  if (!boxes.length) return Object.assign(none, { locked: true });
  const refused = [], taken = [], replaced = [], closed = [];
  const deskKeys = Object.fromEntries((h.team.roster || []).filter((e) => e && e.desk && typeof e.desk.id === "string").map((e) => [e.desk.id, String(e.desk.key || "")]));
  const due = handUpsDue(h.folder, { team: h.team.id, moves: fresh.concat(Object.keys(open)), deskKeys, boxes, refused });
  const root = path.resolve(String(opts.root || "")), work = path.resolve(String(opts.work || ""));
  for (const item of due) {
    const was = fresh.indexOf(item.move) < 0 ? open[item.move] : null;
    if (was && !(item.rev > Number(was.rev))) continue; /* plant:mv-replace-higher */
    if (was && !sameSums(handSums(String(was.dir || "")), was.sums)) { /* plant:mv-replace-untouched */
      closed.push({ move: item.move, desk: item.desk, rev: item.rev, here: revHere(String(was.dir || "")), file: keepNewer(opts.keep, item) });
      refused.push({ desk: item.desk, why: "a hand-up of a newer revision that came after the draft taken up was changed or published, left as it is" });
      continue;
    }
    const at = path.join(work, "handup-" + item.move.slice(0, 8) + ".ec");
    try {
      fs.mkdirSync(work, { recursive: true });
      fs.writeFileSync(at, json(item.catalog), "utf8");
      if (was) {
        const dir = await handReland(String(was.dir), at); /* plant:mv-reland */
        replaced.push({ move: item.move, desk: item.desk, dir, rev: item.rev, sums: handSums(dir) });
      } else {
        const base = nameText(opts.names && opts.names[item.move]) || nameText(item.catalog.name) || "Team";
        let name = base;
        for (let n = 2; n < 100 && fs.existsSync(projectDir(root, Engine.fileStem()(name))); n++) name = base + " " + n;
        const landed = await upgradeLand(root, at, name, { displayName: name, fileNameFrom: base }); /* plant:mv-land */
        const dir = landed && landed.dir ? landed.dir : "";
        taken.push({ move: item.move, desk: item.desk, dir, rev: item.rev, sums: handSums(dir) });
      }
    } catch (e) {
      refused.push({ desk: item.desk, why: "a hand-up that does not open as a catalog" });
    } finally {
      try { fs.rmSync(at, { force: true }); } catch { /* the next pass takes it with the next hand-up */ }
      try { fs.rmdirSync(work); } catch { /* not empty, or gone */ }
    }
  }
  return { taken, replaced, closed, refused, locked: false };
}
/* WHAT A DRAFT TAKEN UP STOOD AT: the draft's text and the project as written, its stamp of the last open left out, since opening a draft
   puts nothing on top of it; a draft edited, or a publish, changes one of the two. null where either cannot be read. */
function handSums(dir) {
  try {
    const found = projectAt(path.resolve(dir));
    if (!found) return null;
    const { opened, ...kept } = found.project || {}; void opened;
    return { draft: sha256Text(fs.readFileSync(path.join(path.resolve(dir), found.draftName), "utf8")), project: sha256Text(JSON.stringify(kept, sortedKeys)) };
  } catch { return null; }
}
/* The revision a draft taken up stands at now, its own publishes counted; null where it cannot be read. */
function revHere(dir) {
  try { const found = projectAt(path.resolve(dir)); return found && Number.isFinite(+found.project.rev) ? +found.project.rev : null; } catch { return null; }
}
/* A newer hand-up left because the draft taken up was changed: its catalog kept in Studio's own folder `keep`, one folder per move, named
   for the catalog, so the line that says so can land it as a copy. Answers the file, or "" where nothing could be kept. */
function keepNewer(keep, item) {
  if (!keep) return "";
  try {
    const dir = path.join(path.resolve(String(keep)), item.move);
    const at = path.join(dir, (Engine.fileStem()(nameText(item.catalog.name) || String(item.catalog.id || "")) || "catalog") + ".ec");
    fs.mkdirSync(dir, { recursive: true });
    writeWhole(at, json(item.catalog)); /* plant:mv-keep-newer */
    return at;
  } catch { return ""; }
}
const sortedKeys = (k, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((y) => [y, x[y]])) : x);
const sameSums = (a, b) => !!a && !!b && a.draft === String(b.draft) && a.project === String(b.project);
/* A higher revision's hand-up written over the untouched draft taken up at `dir`, as upgradeLand writes a draft: its id, revision and
   edition into project.json, the rest of the project as it stood; then opened, as a landing is. Answers the folder. */
async function handReland(dir, file) {
  const home = path.resolve(dir), u = await upgradeOf(file), found = projectAt(home);
  if (!found || u.problems.length || u.differs.length) throw new Error("the hand-up does not land");
  fs.writeFileSync(path.join(home, found.draftName), json(u.v2), "utf8");
  writeProject(home, Object.assign({}, found.project, { id: u.v2.id, rev: +u.v2.rev || 0, edition: u.v2.date || "" }));
  await openProject(home);
  return home;
}

/** Each roster desk's seat certificate at `folder`, checked (desk-seat.mjs checkSeat) against `o.ref`, the roster's key, `o.now`
 *  (the clock where none) and `o.revoked`: {desk id: {key, got}}, `got` null where the desk has no seat.json and its request
 *  carries none (a desk let in at a relay team's door, whose request is still in the mirror). */
function seatsOfRoster(folder, team, o) {
  const opened = {};
  for (const e of team.roster || []) {
    if (!e || !e.desk || !/^k-[0-9a-f]{16}$/.test(String(e.desk.id))) continue;
    const id = String(e.desk.id), key = String(e.desk.key || "");
    const doc = readSeat(folder, id) || seatAsked(folder, id);
    opened[id] = { key, got: !doc ? null : seatHeld(doc, { desk: id, deskKey: key, ref: o.ref, now: o.now || Date.now(), revoked: o.revoked }) };
  }
  return opened;
}
/* checkSeat for one desk's file, a throw read as shape, so one file never faults the judgement of the team's others. */
function seatHeld(doc, o) {
  try { return checkSeat(doc, o); } catch { return { ok: false, why: "shape" }; }
}

/* THE SEALED EDITIONS AT THE EPOCH JUST CLOSING. Only *.ec in the publish folder itself: the archive stays in the clear,
 * and a file sealed for an older epoch is what a member already holds. Among one catalog's files at this epoch, the
 * highest revision is sealed again, and a tie on the edition string is sealed again too, so neither copy of the newest
 * stays readable by the key that is about to leave. A file that will not open refuses the whole removal; with
 * `o.skipUnopened` (resealBehind, which no person is waiting on) it is left out instead, as nothing here could seal it. */
function editionsToReseal(folder, team, teamKeys, targetKey, targetEpoch, o) {
  const lenient = !!(o && o.skipUnopened);
  if (!team || team.sealed !== true) return { plan: [], all: [], unopened: [] };
  const S = Engine.sealRules();
  let entries = [];
  try { entries = fs.readdirSync(folder, { withFileTypes: true }); }
  catch (e) { throw e; }
  const current = [], ours = new Set(catalogFiles(folder));
  for (const ent of entries) {
    if (!ent.isFile() || !ours.has(ent.name)) continue; /* plant:ka-reseal */
    const at = path.join(folder, ent.name);
    let doc = null, raw = null;
    try { raw = fs.readFileSync(at, "utf8"); doc = JSON.parse(raw.replace(/^\uFEFF/, "")); } catch { doc = null; }
    if (!doc || typeof doc !== "object" || doc.kind !== S.SEALED_KIND || +doc.format !== 2) continue;
    if (String(doc.team) !== String(team.id)) continue;
    const sealedEpoch = Number(doc.epoch);
    if (!Number.isFinite(sealedEpoch) || sealedEpoch > targetEpoch) continue;
    current.push({ at, name: ent.name, doc, sealedEpoch, raw });
  }
  if (!current.length) return { plan: [], all: [], unopened: [] };
  /* A file the lenient pass holds the key of its number for and still cannot open (sealed under a key this Studio set aside, or
     torn) is named in `unopened`, so its caller counts it owed and looks again, never as done. One at a number whose key this
     Studio never held (an older revision on the lead's other computer) is left out as before: nothing here would reseal it, and
     counting it would keep every look of the watch owed for good. */
  const unopened = [];
  const opened = current.map((f) => {
    const key = f.sealedEpoch === targetEpoch ? targetKey
      : (teamKeyOf(teamKeys, team.id, f.sealedEpoch) || (f.sealedEpoch === team.epoch ? targetKey : null));
    if (!key && lenient) return null;
    if (!key) throw refuse("This Studio does not hold the team's current key, so nobody was removed."); /* plant:txrw-rw1-5 */
    let text = null;
    try { text = S.openSealed(key, f.doc); } catch (e) { if (!lenient) throw e; }
    if (text == null && lenient) { unopened.push(f.name); return null; } /* plant:rmo-unopened-owed */
    if (text == null) throw refuse("A file sealed for the team does not open with the key this Studio holds, so nobody was removed.");
    return { at: f.at, name: f.name, text, sealedEpoch: f.sealedEpoch, raw: f.raw };
  }).filter(Boolean);
  const groups = new Map();
  for (const item of opened) {
    let cat = null;
    try { cat = JSON.parse(item.text); } catch { cat = null; }
    /* A file that names no catalog id is grouped by its own name, behind a character no id holds; built, not typed,
       as few-forms' lexer reads string literals with JSON and refuses the escape. */
    const id = cat && typeof cat.id === "string" && cat.id ? cat.id : String.fromCharCode(0) + item.name;
    const rev = cat && Number.isFinite(+cat.rev) ? +cat.rev : 0;
    const edition = cat && cat.edition != null ? String(cat.edition) : "";
    const list = groups.get(id) || [];
    list.push({ at: item.at, name: item.name, text: item.text, rev, edition, sealedEpoch: item.sealedEpoch, raw: item.raw });
    groups.set(id, list);
  }
  const all = [], plan = [];
  /* plant:tr-two-catalogs-reseal */ for (const list of groups.values()) {
    list.sort((a, b) => (b.rev - a.rev) || (a.edition < b.edition ? 1 : a.edition > b.edition ? -1 : 0)
      || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    const best = list[0];
    const newest = list.filter((x) => x.rev === best.rev && x.edition === best.edition);
    for (const x of newest) {
      all.push(x);
      if (x.sealedEpoch < targetEpoch) plan.push(x);
    }
  }
  return { plan, all, unopened };
}

/* The team file is written before any edition is sealed again. Once the team file lands, a later failure rolls forward,
   not back: the new team file, its key kept durably, and editions already resealed stay. A failure before the team file
   lands restores as before. An edition whose write is refused does not hold back the ones after it, since each left at
   the old key is one the removed key opens; the first refusal is thrown once the rest are written, and what it left is
   sealed again by resealBehind at the watch's next look (board 974, C2). */
async function sealAfterTeam(folder, team, keyFile, secret, plan, teamKey) {
  const at = teamPath(folder), revsAt = revsFile(keyFile);
  let teamWas = null, revsWas = null;
  try { teamWas = fs.readFileSync(at, "utf8"); }
  catch (e) { if (!e || e.code !== "ENOENT") throw e; }
  try { revsWas = fs.readFileSync(revsAt, "utf8"); }
  catch (e) { if (!e || e.code !== "ENOENT") throw e; }
  let wasEpoch = null;
  try { wasEpoch = JSON.parse(teamWas).epoch; } catch {}
  let written = null, landed = wasEpoch === team.epoch;
  if (landed) {
    try { written = JSON.parse(teamWas); } catch {}
  }
  const undone = [];
  try {
    if (!landed) {
      written = (await writeTeam(folder, team, { key: keyFile, passphrase: secret })).team; /* plant:f7-team-first */
      landed = true;
    }
    const S = Engine.sealRules();
    let refused = null;
    for (const item of plan) {
      try {
        const prev = fs.readFileSync(item.at, "utf8");
        let cur = null;
        try { cur = JSON.parse(prev); } catch {}
        if (cur && cur.kind === S.SEALED_KIND && cur.team === team.id && Number(cur.epoch) === Number(team.epoch)) {
          continue;
        }
        writeWhole(item.at, json(S.sealCatalog(teamKey, team.id, team.epoch, item.text)));
        undone.push({ at: item.at, prev });
      } catch (e) {
        if (!refused) refused = e;
      }
    }
    if (refused) throw refused;
  } catch (e) {
    if (landed) { e.landed = true; throw e; } /* plant:f7-roll-forward */
    for (let i = undone.length - 1; i >= 0; i--) {
      if (undone[i].prev === null) fs.rmSync(undone[i].at, { force: true });
      else writeWhole(undone[i].at, undone[i].prev);
    }
    /* A team write refused as stale wrote nothing, and the file there is another writer's, which putting this call's read back would undo. */
    if (!(e && e.stale)) { /* plant:seal-after-stale-kept */
      if (teamWas != null) writeWhole(at, teamWas);
      else { try { fs.rmSync(at, { force: true }); } catch { /* none */ } }
      if (revsWas != null) writeWhole(revsAt, revsWas);
      else { try { fs.rmSync(revsAt, { force: true }); } catch { /* none */ } }
    }
    throw e;
  }
  return { written };
}

/** THE RESEAL A REMOVAL OR A KEY MOVE LEFT UNFINISHED, COMPLETED WITH NO ACT BY THE LEAD (board 974, C2). Once a removal's or a
 *  move's team file has landed, an edition whose reseal was then refused (held open by another program past whole-write's
 *  patience, a mirror gone away) stays at the key number just closed: the removed desk's key still opens the newest edition,
 *  and a desk admitted since cannot open it. A newer edition this lead's other Studio sealed at the old key number, reaching
 *  this folder after the removal, is the same case. The watch calls this (shell/main.js watchOnce) at start, at each look that
 *  finds the folder changed, which a removal's team file does, and at every look after one that left something owed. The
 *  newest edition of each catalog that this Studio's own team at the folder seals, where it is still at an older key number,
 *  is sealed again at the team file's, as the removal would have sealed it. Nothing is signed, so no passphrase is asked. A
 *  file that does not open with a key held here is left as it is (editionsToReseal's skipUnopened); a file that changed since
 *  it was read is left for the next look, so a newer copy that just landed is never overwritten. `owed` is true where
 *  anything was left, and the watch asks again. A file named in `o.skip` is left alone and not counted as owed (the shell's
 *  resealSkip: the mirror no longer lists it, or holds its own copy waiting for a key). */
async function resealBehind(folder, keyFile, o) {
  const opts = o || {};
  const named = folder ? path.resolve(String(folder)) : null;
  const h = await heldAtFolder(named, keyFile);
  const none = { folder: named, team: null, resealed: [], owed: false };
  if (!h.team || h.team.sealed !== true) return none;
  const team = { id: h.team.id, epoch: h.team.epoch };
  const key = teamKeyOf(opts.teamKeys, h.team.id, h.team.epoch);
  if (!key) return Object.assign(none, { team, needKey: true, owed: true });
  const behind = editionsToReseal(h.folder, h.team, opts.teamKeys, key, h.team.epoch, { skipUnopened: true }), plan = behind.plan;
  const S = Engine.sealRules(), resealed = [];
  const skip = new Set((Array.isArray(opts.skip) ? opts.skip : []).map(String));
  /* A file that does not open here is owed, not finished: the watch keeps looking (resealOwed) until it opens or goes. */
  let owed = behind.unopened.length > 0;
  for (const item of plan) {
    let left = false;
    left = skip.has(item.name); /* plant:c3-reseal-left */
    if (left) continue;
    try {
      if (fs.readFileSync(item.at, "utf8") !== item.raw) { owed = true; continue; }
      writeWhole(item.at, json(S.sealCatalog(key, h.team.id, h.team.epoch, item.text)));
      resealed.push(item.name);
    } catch { owed = true; }
  }
  return { folder: named, team, resealed: resealed.sort(), owed };
}

/** AN EDITION SEALED UNDER A KEY SET ASIDE (the ruling, the key this Studio made under a number a fork
 *  gave to the other computer's file): each catalog file in `folder` sealed for team `teamId` at key number `epoch` that does not open
 *  with the key that stands there (`newKey`) and does open with the one set aside (`oldKey`) is sealed again under `newKey`, at the same
 *  number, so a member holding only the standing key reads it, and a removal's reseal opens it; `to` is the number of `newKey` where none
 *  stands at `epoch` here. A file that opens with neither is left as it is. {resealed: [names]}. */
function resealAside(folder, teamId, epoch, oldKey, newKey, to) {
  const S = Engine.sealRules(), named = path.resolve(String(folder || "")), resealed = [];
  const was = oldKey ? Buffer.from(oldKey) : null, now = newKey ? Buffer.from(newKey) : null;
  if (!was || !now || !Number.isSafeInteger(Number(epoch))) return { resealed };
  let entries = [], ours = null;
  try { entries = fs.readdirSync(named, { withFileTypes: true }); ours = new Set(catalogFiles(named)); } catch { return { resealed }; }
  for (const ent of entries) {
    if (!ent.isFile() || !ours.has(ent.name)) continue; /* plant:ka-aside */
    const at = path.join(named, ent.name);
    let raw = null, doc = null;
    try { raw = fs.readFileSync(at, "utf8"); doc = JSON.parse(raw.replace(/^\uFEFF/, "")); } catch { doc = null; }
    if (!doc || doc.kind !== S.SEALED_KIND || +doc.format !== 2 || String(doc.team) !== String(teamId) || Number(doc.epoch) !== Number(epoch)) continue;
    let opensNow = null, text = null;
    try { opensNow = S.openSealed(now, doc); } catch { opensNow = null; }
    if (opensNow != null) continue;
    try { text = S.openSealed(was, doc); } catch { text = null; }
    if (text == null) continue;
    try {
      if (fs.readFileSync(at, "utf8") !== raw) continue;
      writeWhole(at, json(S.sealCatalog(now, String(teamId), Number(to || epoch), text))); /* plant:rmo-reseal-aside */
      resealed.push(ent.name);
    } catch { /* left as it was; the next pass that sets the key aside finds it again */ }
  }
  return { resealed: resealed.sort() };
}

/** Moves the team at the project's folder to a new key and removes nobody. The newest sealed edition of each catalog at
 *  the epoch just closed is sealed again under the new key, as a removal does, and the team file is written before any
 *  of those editions. Nothing is written unless `o.confirm`
 *  is true. Where `o.nextKey` is given it is the new epoch's key, already kept for `o.nextEpoch`. `teamKey` in the
 *  answer is for the shell to keep, and to strip before the page sees it. This does not end an invitation: the caller
 *  has already marked the one it is cancelling. */
async function moveEpoch(dir, keyFile, teamId, secret, o) { return againIfStaleSameKey(dir, keyFile, o, () => moveEpochOnce(dir, keyFile, teamId, secret, o)); }
async function moveEpochOnce(dir, keyFile, teamId, secret, o) {
  const opts = o || {};
  if (opts.confirm !== true) {
    let facts = {};
    try { facts = await desksFor(dir, keyFile, opts); } catch { facts = {}; }
    const said = refuse("The team was not moved to a new key, as the move was not confirmed.");
    return Object.assign(facts, { moved: false, refused: "not confirmed", said: said.said });
  }
  const h = await heldAtProject(dir, keyFile, opts);
  if (!h.team) throw refuse("there is no team here led from this Studio, so there was no team to move to a new key");
  if (String(h.team.id) !== String(teamId || ""))
    throw refuse("This folder holds a different team, so it was not moved to a new key.");
  if (!String(secret == null ? "" : secret)) throw notOpened();
  const handed = opts.nextKey == null ? null : Buffer.from(opts.nextKey);
  if (handed && handed.length !== 32)
    throw new Error("the new team key kept for this move is not 32 bytes long, so nothing was written");
  const completing = opts.nextEpoch != null && Number(opts.nextEpoch) === h.team.epoch;
  if (handed && Number(opts.nextEpoch) !== h.team.epoch + 1 && !completing)
    throw new Error("the new team key kept for this move is for key number " + opts.nextEpoch
      + ", and this team is at key number " + h.team.epoch + ", so nothing was written");
  const targetEpoch = completing ? h.team.epoch : h.team.epoch + 1;
  const targetKey = handed || teamKeyOf(opts.teamKeys, h.team.id, targetEpoch);
  let next = null;
  if (completing) {
    if (!targetKey) throw new Error("no team key held for key number " + targetEpoch);
    next = { team: h.team, teamKey: targetKey };
  } else {
    next = await newEpoch(h.team, Object.assign({ key: keyFile, secret }, targetKey ? { teamKey: targetKey } : {}));
  }
  const reseal = editionsToReseal(h.folder, next.team, opts.teamKeys, next.teamKey, next.team.epoch);
  const written = (await sealAfterTeam(h.folder, next.team, keyFile, secret, reseal.plan, next.teamKey)).written;
  return Object.assign(await desksFor(dir, keyFile, opts), {
    moved: true,
    written: written ? JSON.parse(JSON.stringify(written)) : null,
    teamKey: next.teamKey,
    resealed: reseal.all.map((p) => p.name).sort(),
    epoch: next.team.epoch,
  });
}

/* A removal whose team file has landed, and whose reseal was then refused (board 978). The teammate is already
   removed. {FILE} is the catalog still owed, and resealBehind finishes it at the next look. */
const REMOVAL_RESEAL_OWED_MANY = "Removed from the team: {N}. One catalog, {FILE}, has not yet been sealed again for the team as it now stands. Studio tries again by itself while it is open.";
const REMOVAL_RESEAL_OWED = "{NAME} is off the team. One catalog, {FILE}, has not yet been sealed again for the team as it now stands. Studio tries again by itself while it is open.";

/** Takes `memberId` off the team at the project's folder, forward only. A new epoch and a new team key, wrapped again
 *  for every admitted member who remains (a named desk with no wrap is left unwrapped, as a new epoch already does, so
 *  a removal does not hand the key to a desk that was never admitted), and the newest sealed edition of each catalog
 *  at the epoch just closed sealed again under the new key. The team file is written before any of those editions. The
 *  member's own request to join, where it is still on the mirror, is marked as a removed member's old request (src/join.mjs
 *  closeRequest), so the Desks screen does not list the
 *  desk as asking again. Nothing is written unless `o.confirm` is true. A write that fails before the team file lands
 *  puts back every file written before it, the invitation and its secret included. Once that file has landed, the
 *  removal stands: its record is kept, and a reseal still owed is finished by resealBehind. Where `o.nextKey` is given it is the new epoch's key,
 *  already kept for `o.nextEpoch`, and a removal makes its own only where none was handed in. `teamKey` in the answer
 *  is for the shell to keep, and to strip before the page sees it.
 *  `memberId` may be a list: all of them leave by the one new key and the one team file, or, where any of them is not on the roster
 *  or the file cannot be written, none does. The answer's `removed` is then the list. `removedDesks` holds each one's record. */
async function removeMember(dir, keyFile, teamId, memberId, secret, o) { return againIfStaleSameKey(dir, keyFile, o, () => removeMemberOnce(dir, keyFile, teamId, memberId, secret, o)); }
async function removeMemberOnce(dir, keyFile, teamId, memberId, secret, o) {
  const opts = o || {};
  if (opts.confirm !== true) {
    let facts = {};
    try { facts = await desksFor(dir, keyFile, opts); } catch { facts = {}; }
    const said = refuse("Nobody was removed, as the removal was not confirmed.");
    return Object.assign(facts, { removed: false, refused: "not confirmed", said: said.said });
  }
  const h = await heldAtProject(dir, keyFile, opts);
  if (!h.team) throw refuse("there is no team here led from this Studio, so there is nobody to remove");
  if (String(h.team.id) !== String(teamId || ""))
    throw refuse("This folder holds a different team, so nobody was removed.");
  const many = Array.isArray(memberId), members = Array.from(new Set((many ? memberId : [memberId]).map((m) => String(m || ""))));
  const entryOf = (id) => h.team.roster.find((e) => e && e.desk && e.desk.id === id);
  const onRoster = members.length > 0 && members.every(entryOf); /* plant:rmm-all-on */
  const completing = opts.nextEpoch != null && Number(opts.nextEpoch) === h.team.epoch;
  if (!onRoster && !completing)
    throw refuse("This team member is not on the team's list, so nothing changed.");
  if (!String(secret == null ? "" : secret)) throw notOpened();
  const recordsNow = () => members.map((id) => {
    const e = entryOf(id);
    return { id, key: e ? String(e.desk.key || "") : "", files: deskSnapshot(h.folder, id) };
  });
  const recordOf = (list) => (many ? { removed: members, removedDesks: list }
    : { removed: members[0], removedDesks: list, removedDesk: { id: list[0].id, key: list[0].key }, removedFiles: list[0].files });
  /* The shell keeps this key before it asks, and a stop after the mirror moves must still open with it. A removal
     this module runs on its own makes the key here, as it always did. */
  const handed = opts.nextKey == null ? null : Buffer.from(opts.nextKey);
  if (handed && handed.length !== 32)
    throw new Error("removeMember: the key kept for this removal is 32 bytes; nothing was written");
  if (handed && Number(opts.nextEpoch) !== h.team.epoch + 1 && !completing)
    throw new Error("removeMember: the key kept for this removal is for number " + opts.nextEpoch
      + ", and this team is at " + h.team.epoch + ", so nothing was written");
  const targetEpoch = completing ? h.team.epoch : h.team.epoch + 1;
  const targetKey = handed || teamKeyOf(opts.teamKeys, h.team.id, targetEpoch);
  let next = null;
  if (completing) {
    if (!targetKey) throw new Error("no team key held for key number " + targetEpoch);
    next = { team: h.team, teamKey: targetKey };
  } else {
    next = await newEpoch(h.team, Object.assign({ key: keyFile, remove: members, secret }, targetKey ? { teamKey: targetKey } : {}));
  }
  const reseal = editionsToReseal(h.folder, next.team, opts.teamKeys, next.teamKey, next.team.epoch);
  const signer = completing ? null : joinsSigner(keyFile, secret);
  const undone = [];
  let written = null;
  try {
    if (!completing) {
      for (const id of members) {
        const mark = closeRequest(h.folder, h.team, id, signer);
        if (mark) undone.push(mark);
      }
    }
    written = (await sealAfterTeam(h.folder, next.team, keyFile, secret, reseal.plan, next.teamKey)).written;
  } catch (e) {
    if (!e || !e.landed) {
      for (let i = undone.length - 1; i >= 0; i--) unmarkRequest(undone[i]);
      throw e;
    }
    /* The team file has landed, so the member is off the roster whatever the reseal did. The error keeps the disk's
       own message (EBUSY, and the path of the file). The sentence and the file's name ride beside it, and the record
       is written here so a caller that does not load the shell still has it. The shell writes the same record again,
       which keeps the first one. */
    const file = path.basename(String(e.path || ""));
    const first = entryOf(members[0]), shown = (first && (personName(rosterName(h.team, members[0])) || personName(first.desk.name))) || { frame: "This person", vars: {} };
    e.resealOwed = file;
    e.said = (many ? refusalOf(REMOVAL_RESEAL_OWED_MANY, { N: members.length, FILE: file }) : refusalOf(REMOVAL_RESEAL_OWED, { NAME: shown, FILE: file })).said;
    Object.assign(e, recordOf(recordsNow()));
    e.removedAt = Date.now();
    e.epoch = next.team.epoch;
    e.team = { id: h.team.id, epoch: next.team.epoch };
    e.folder = h.folder;
    e.teamKey = next.teamKey;
    try { e.written = JSON.parse(fs.readFileSync(teamPath(h.folder), "utf8")); } catch { e.written = null; }
    for (const d of typeof opts.teamsFile === "string" && opts.teamsFile ? e.removedDesks : []) {
      if (!/^[0-9a-f]{64}$/.test(d.key)) continue;
      try { markRemoved(opts.teamsFile, h.team.id, d, e.removedAt, next.team.epoch, d.files); }
      catch { /* the shell records the same removal where this write did not land */ }
    }
    throw e;
  }
  return Object.assign(await desksFor(dir, keyFile, opts), {
    /* Each removed desk's key and what its folder holds, for the shell to keep as its record (board 900, F2). */
    ...recordOf(recordsNow()),
    removedAt: Date.now(),
    written: written ? JSON.parse(JSON.stringify(written)) : null,
    teamKey: next.teamKey,
    resealed: reseal.all.map((p) => p.name).sort(),
    epoch: next.team.epoch,
  });
}

/** Land a desk's catalog as a NEW project, whole: the document the desk answered with is the draft, through the door
 *  Studio already opens a desk's own file by (upgradeLand, with asNewCatalog's fork). Every field the document carries
 *  comes with it, including any a newer engine adds, because nothing is rebuilt: no second writer of the format and no
 *  table in between, which lost the variables, the greetings, the comment language and every card flag (the chief of staff's
 *  ruling on "either to inspect or adopt").
 *
 *  WHAT IS NEW, and only this: one id is one catalog, so the copy gets a new id at no edition (rev 0); it keeps no `grew` (it starts its own
 *  lineage, so the team that lists it reads it listed); the desk's block, its signature, the `modified` mark and the edition date describe the
 *  desk's file and stay with it; the hash is the copy's own. The document is written to Studio's own temporary folder
 *  (never the share) and read by the pinned engine's loader there before anything is written to the projects folder,
 *  so a file a desk would refuse is refused here too, with nothing written.
 *
 *  THE PROJECT'S NAME (sense pass finding 21, the pivot plan's item 13): the title the desk's in-use file gives the catalog
 *  (`o.title`), else the catalog's own name, else "<desk name>'s catalog" in the language the lead reads Studio in
 *  (`o.desk`, `o.lang`); a project already under that name takes the next number, as the band's "+" does. The first
 *  publish suggests its file name from the same name, never from the temporary file's. */
const LANDED_NAME = {
  en: { desk: "{DESK}'s catalog", none: "A desk's catalog" },
  pl: { desk: "Katalog od: {DESK}", none: "Katalog od osoby nieznanej z nazwiska" },
};
/** Text fit for a name: no control character and no bidirectional override or isolate (U+202A to U+202E, U+2066 to
 *  U+2069), trimmed, and at most 120 characters counted by code point, so a character outside the basic plane is never
 *  cut in half (the test architect's condition 4 on 27a7110). A name of dots and spaces alone names nothing. */
const BIDI = (c) => (c >= 0x202a && c <= 0x202e) || (c >= 0x2066 && c <= 0x2069);
function nameText(v) {
  if (typeof v !== "string") return "";
  const kept = Array.from(v).filter((ch) => { const c = ch.codePointAt(0); return c >= 32 && c !== 127 && !BIDI(c); }).join("").trim(); /* plant:txin-in7-2 */
  const cut = Array.from(kept).slice(0, 120).join("").trim(); /* plant:txin-in7 */
  return /^[.\s]*$/.test(cut) ? "" : cut; /* plant:txin-in7-3 */
}
/* A COPY THAT CAME BACK AND DOES NOT OPEN AS A CATALOG (board 899): the pinned loader, or the reading Studio opens a
   desk's file by, refuses it. The Error carries `unopened`, so the shell can record that the desk answered and the row can
   say so, with the loader's reason as a frame where src/lint-said.mjs has one and it carries no card's words; a reason it
   cannot frame, or that would carry a card's words to the page, is left out and the row says the rest. */
const CARD_WORDS = ["LINE", "TITLE", "WORDS", "CLAUSE", "FIRST", "VALUE", "ENTRY", "NEAR", "TOKEN"];
function wordsFree(said) {
  return !!said && Object.keys(said.vars || {}).every((k) => CARD_WORDS.indexOf(k) < 0
    && !(said.vars[k] && typeof said.vars[k] === "object" && said.vars[k].frame && !wordsFree(said.vars[k])));
}
function unopenedCopy(reason, said) {
  const line = String(reason || "").replace(/ \(and \d+ more\)$/, "");
  const framed = said || (line ? lintSaid(line) : null);
  /* The message reaches the shell's log, so it carries the loader's line only where the row may show it too (the test
     architect's condition 2 on 27a7110). */
  const clean = !!framed && wordsFree(framed);
  const e = new Error("the copy the desk answered with does not open as a catalog" + (line && clean ? ": " + line : "")); /* plant:txau-clean */
  e.unopened = { why: clean ? displayLintSaid(framed) : null };
  return e;
}
function landedName(catalog, o) {
  const opts = o || {};
  const own = nameText(opts.title) || nameText(catalog && catalog.name); /* plant:txin-in1-2 */
  if (own) return own;
  const words = LANDED_NAME[opts.lang] || LANDED_NAME.en, desk = nameText(opts.desk); /* plant:txin-in3 */
  return desk ? words.desk.replace("{DESK}", desk) : words.none;
}
/* The copy landCopy writes under `tempDir` is a customer's catalog in the clear, so it goes once read, landed or refused, and
   the folder with it when nothing else is in it. */
async function landCatalog(root, catalog, tempDir, o) {
  const dir = path.resolve(String(tempDir || ""));
  const had = new Set(fs.existsSync(dir) ? fs.readdirSync(dir) : []);
  try { return await landCopy(root, catalog, tempDir, o); }
  finally {
    for (const name of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
      if (!had.has(name) && /^brought-[0-9a-f]{8}\.ec$/.test(name)) fs.rmSync(path.join(dir, name), { force: true }); /* plant:brought-gone */
    }
    try { fs.rmdirSync(dir); } catch { /* not empty, or gone */ }
  }
}
async function landCopy(root, catalog, tempDir, o) {
  const cards = Array.isArray(catalog && catalog.cards) ? catalog.cards : [];
  if (!cards.length) throw unopenedCopy("", { frame: "it holds no reply", vars: {} });
  const F = await Engine.format();
  const name = "brought-" + crypto.randomBytes(4).toString("hex");
  const at = path.join(path.resolve(String(tempDir || "")), name + ".ec");
  fs.mkdirSync(path.dirname(at), { recursive: true });
  fs.writeFileSync(at, json(asNewCatalog(catalog, F, Engine.deskRules())), "utf8"); /* plant:txcu-890si */
  let read = null;
  try { read = await upgradeOf(at); } catch (e) { if (e && e.said) throw unopenedCopy(""); throw e; }
  const why = read.problems[0] || read.differs[0] || "";
  if (why) throw unopenedCopy(why); /* plant:txau-throw */
  const base = landedName(catalog, o);
  let named = base;
  for (let n = 2; n < 100 && fs.existsSync(projectDir(root, Engine.fileStem()(named))); n++) named = base + " " + n; /* plant:txin-in2 */
  return upgradeLand(root, at, named, { displayName: named, fileNameFrom: base, adoptedFrom: adoptedFromOf(catalog) }); /* plant:txin-in1 */
}

/* ---- A MODEL'S DRAFTS (board 992, stage 4; src/model-drafts.mjs says what goes and where a draft waits) ---------------- */

/** What a drafting job sends, read off the working copy at `dir` (src/model-drafts.mjs jobParts). */
async function modelJobParts(dir, job, o) {
  const home = path.resolve(String(dir || ""));
  const found = projectAt(home);
  if (!found) throw refuse("no catalog in {DIR}", { DIR: home });
  const draft = readOrRefuse(path.join(home, found.draftName));
  if (String(job) === "import") return importParts(draft, o || {});
  return Drafts.jobParts(draft, String(job), o || {});
}
/* WHAT BRINGING IN OLD REPLIES SENDS (board 992, job 1): the text the lead pasted, or the text of the file they chose ("card",
   which the shell has checked is that choice), its line endings settled as src/import-text.mjs settles them, so what the
   line counts is what goes; and the names of the project's categories and intents, which importText puts in its instruction
   so that a reply is filed where the catalog already files it. A workbook is not text and is refused ("file"), as is a text
   with nothing in it ("empty"). Nothing of the catalog's cards is read into it. */
const AI_IMPORT_MAX = 200000;
const AI_IMPORT_PIECE = 20000;
function importParts(draft, o) {
  let buf = null, file = "";
  if (o.card) {
    file = path.resolve(String(o.card));
    try { buf = fs.readFileSync(file); } catch { return { refused: "file" }; }
    if (looksLikeZip(buf)) return { refused: "file" };
  } else buf = Buffer.from(String(o.text == null ? "" : o.text), "utf8");
  const text = decode(buf).text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (!text.trim()) return { refused: "empty" };
  if (text.length > AI_IMPORT_MAX) return { refused: "ceiling", chars: text.length, max: AI_IMPORT_MAX };
  const langs = Drafts.langsOf(draft);
  const parts = importPieceCount(text, AI_IMPORT_PIECE);
  return { job: "import", text, file: file ? path.basename(file) : "", known: knownFiling(draft, langs[0] || ""),
    texts: [text], chars: text.length, parts, examples: [], category: "" };
}
/* An import's proposal is named for what made it, so the inbox says so and a second one takes the next number. */
const MODEL_IMPORT = "model-import";
const MODEL_IMPORT_NAME = /^model-import(?:-[0-9]+)?\.ec$/;
/** The model's import of old replies, into the project's inbox beside its report (src/import-text.mjs writeTextImport, the one
 *  writer of a text import): {file, name}. */
async function modelImportKeep(dir, catalog, report) {
  const home = path.resolve(String(dir || ""));
  if (!projectAt(home)) throw refuse("no catalog in {DIR}", { DIR: home });
  const inbox = path.join(home, INBOX);
  let name = MODEL_IMPORT + ".ec";
  for (let n = 2; fs.existsSync(path.join(inbox, name)); n++) name = MODEL_IMPORT + "-" + n + ".ec";
  const w = writeTextImport(inbox, name, catalog, report);
  return { file: w.at, name };
}
/** The drafts waiting in the project at `dir`. */
async function modelDrafts(dir) { return { drafts: Drafts.draftsOrThrow(path.resolve(String(dir || ""))) }; } /* plant:up-drafts-read */
/** A model's answer kept as a draft; the working copy is not touched. */
async function modelDraftKeep(dir, draft) { return { draft: Drafts.draftKeep(path.resolve(String(dir || "")), draft) }; }
/** Discard: the draft goes and the card stays as it was. */
async function modelDraftDiscard(dir, id) {
  const home = path.resolve(String(dir || ""));
  /* An import the lead cancelled before its answer came is taken back out of the inbox, unseen: "import:<name>", only a file of
     the model import's own name whose report says a model wrote it. */
  const asked = String(id || "");
  if (asked.indexOf("import:") === 0) {
    const name = asked.slice("import:".length), at = path.join(home, INBOX, name), beside = at.replace(/\.ec$/, ".lint.json");
    let rep = null;
    try { rep = MODEL_IMPORT_NAME.test(name) ? JSON.parse(fs.readFileSync(beside, "utf8")) : null; } catch { rep = null; }
    const ours = !!(rep && rep.model && typeof rep.model === "object");
    if (ours) { fs.unlinkSync(at); fs.unlinkSync(beside); }
    return { discarded: ours, drafts: Drafts.draftsRead(home) };
  }
  return { discarded: Drafts.draftDrop(home, id), drafts: Drafts.draftsRead(home) };
}
/* ACCEPT MAKES IT CATALOG CONTENT, as the lead left it. `edit` is the fields as the lead holds them in the card or the New
   card cover ({title, body} by language, and for a new card {shelf, requests}); a field the lead did not touch is the
   model's. A language draft fills that language's title where the card has none, and its body; a new card is made by
   addCard in the category chosen, its other languages and its intents set after. The decision goes into the review log
   (src/review.mjs recordAccepted) naming the model and the service, edited or not, so the audit pack says who accepted
   what a model wrote. A refusal (a category gone, a card deleted meanwhile) keeps the draft. */
async function modelDraftAccept(dir, id, edit, o) {
  const home = path.resolve(String(dir || ""));
  const d = Drafts.draftFind(home, id);
  /* The copywriter's words ("Accepting a model's draft"), this refusal and the empty text's below. */
  if (!d) throw refuse("the draft is no longer waiting, so nothing was accepted");
  /* The shell hands the fields as lists of strings (shell/main.js studio:ai-draft-accept): the languages, a title and a body
     for each, the category ("" for the model's), the intents, and the text a language's draft may go over. Each is read below by its type. */
  const got = edit && typeof edit === "object" ? edit : {};
  const ls = Array.isArray(got.langs) ? got.langs.map(String) : [];
  const e = { title: {}, body: {} };
  ls.forEach((l, i) => {
    if (Array.isArray(got.titles) && typeof got.titles[i] === "string") e.title[l] = got.titles[i];
    if (Array.isArray(got.bodies) && typeof got.bodies[i] === "string") e.body[l] = got.bodies[i];
  });
  if (typeof got.shelf === "string" && got.shelf) e.shelf = got.shelf;
  if (Array.isArray(got.requests) && d.job === "situation") e.requests = got.requests.map(String);
  const f = d.fields || {};
  const pick = (k, l) => { const v = e[k] && typeof e[k] === "object" ? e[k][l] : undefined; return typeof v === "string" ? v : String(((f[k] || {})[l]) || ""); };
  let edited = false, keys = [], out = null;
  if (d.job === "language") {
    const l = String(d.lang), title = pick("title", l), body = pick("body", l);
    edited = title !== String((f.title || {})[l] || "") || body !== String((f.body || {})[l] || "");
    if (!body.trim()) throw refuse("the draft's text is empty, so nothing was accepted");
    const patch = { body: { [l]: body } };
    const draft = readOrRefuse(path.join(home, projectAt(home).draftName));
    const card = (draft.cards || []).find(c => c.id === d.card);
    if (!(draft.langs || []).some(x => x && x.code === l)) throw refuse("this catalog has no language {CODE}", { CODE: l });
    /* A CARD THAT TOOK STEPS OR ALTERNATIVES SINCE THE DRAFT WAS ASKED FOR: its body is
       the replies block's, which a drafted text cannot fill, so the draft is refused and waits for Discard. */
    /* A LANGUAGE THAT TOOK A TEXT WHILE ITS DRAFT WAITED keeps it: the draft goes over exactly the text the person was shown and chose to
       replace (`over`), and over no other. */
    const there = String(((card || {}).body || {})[l] || ""), over = typeof got.over === "string" ? got.over : "";
    if (there.trim() && over !== there) throw refuse("the reply now has a text in this language, so nothing was accepted; the draft can replace it in the reply's window"); /* plant:ai-accept-over */
    if (card && Drafts.shapedCard(card)) throw refuse("the reply now holds steps or alternatives, and a draft is a single text, so nothing was accepted");
    if (card && !String((card.title || {})[l] || "").trim() && title.trim()) patch.title = { [l]: title };
    out = await saveCard(home, d.card, patch);
    keys = Object.keys(patch).map(k => "card:" + d.card + ":" + k + "." + l);
  } else {
    const draft = readOrRefuse(path.join(home, projectAt(home).draftName));
    const langs = Drafts.langsOf(draft), primary = langs[0] || "en";
    const shelf = typeof e.shelf === "string" ? e.shelf : String(f.shelf || "");
    const requests = Array.isArray(e.requests) ? e.requests.map(String) : (Array.isArray(f.requests) ? f.requests.map(String) : []);
    edited = shelf !== String(f.shelf || "") || requests.join("|") !== (f.requests || []).join("|")
      || langs.some(l => pick("title", l) !== String((f.title || {})[l] || "") || pick("body", l) !== String((f.body || {})[l] || ""));
    /* One write, so one change and one Undo (addCard's `more`). */
    const title = {}, body = {};
    langs.slice(1).forEach(l => { if (pick("title", l).trim()) title[l] = pick("title", l); if (pick("body", l).trim()) body[l] = pick("body", l); });
    const made = await addCard(home, shelf, pick("title", primary), pick("body", primary), "", { title, body, requests });
    const cid = made.card.id;
    keys = ["card+:" + cid];
    out = Object.assign({}, made, { made: cid });
  }
  /* The copywriter's record, "Drafted by the model {MODEL} at {SERVICE}, {EDITED}", in the log's English: who accepted it and
     when are the log's own `by` and `at`, as for every decision. */
  const from = "Drafted by the model " + String(d.model || "") + " at " + String(d.service || "") + (d.host ? " (" + d.host + ")" : "");
  recordAccepted(home, keys, from, edited ? "edited before accepting" : "not edited", "model draft " + d.id, o && o.by);
  /* The card is written: a drafts file that cannot be written now is not a failed accept, or a second press would add it twice. */
  try { Drafts.draftDrop(home, d.id); } catch { /* the draft stays in the file and can be discarded */ }
  return Object.assign({}, out, { accepted: d.id, edited, drafts: Drafts.draftsRead(home).filter((x) => x.id !== d.id) });
}

export { listProjects, authoredCatalogs, openProject, lostRead, newProject, catalogFolder, discardUntouched, saveCard, bringKind, addSample, sampleId, SAMPLE_REVIEW, cloudOf, teamFacts, setTeamSealed, startRelayTeam, chooseTeam, leaveTeam, undoRelayTeam, letGoTeam, handoverTeam, lintProject, faultLines, rootFor, pointCheck,
         keptTabs, openTabs, signingKey, defaultKeyFile,
         publishPlan, publishProject, countsOf, draftReads, findings, whereTo, unplacedKind, importRead, importSend, importUnsend, writeCut, cutOf, landCatalog,
         setStatsSpan, statsFor, exportStatsBook,
         listProposals, reviewCounts, openProposal, decideProposal, revertProposalMarks, undoAnswer,
         flagsWaiting, answeredFlagKeep as flagKeep, flagsAnswered,
         marksShown, INBOX, DECIDED, proposalName,
         addTag, renameTag, saveTag, moveTag, deleteTag, deleteTags, cardsUsing,
         addCard, duplicateCard, deleteCard, undoDelete, retireCard, restoreCard,
         saveLinks, findPlaces, replacePlaces, putVariable, deleteVariable, mendVariableName, linkTag, variablePlaces, retireCards, moveCards, deleteCards, undoBulk, exportCards, answeredCommit as commitCards, answeredNotPromises as dismissMany, changesCount, changesSince, changedSince, rowFacts, undoChange,
         cardHistory, restoreText,
         upgradePlan, upgradeLand, landKept, saveFacts, saveVariables,
         archiveTimeline, archiveStory, unsentRevision, publishSent, owedSent, othersHeard, othersOwed, othersSent, passedDue, passedKept, passedTook, diffEditions, exportEdition, exportCatalogFile, saveDrafts, restoreEdition, renameProject, changeFileName,
         addLang, moveLang, removeLang, setCommentLang, langState, langUses,
         builtLangs, agreementText, MIN_ENGINE,
         auditEdition, exportAuditPack,
         desksFor, removeMember, moveEpoch, moveEpoch as moveTeamKey, resealBehind, resealAside, setTeamExports, setTeamSharing, setTeamName, teamKeyBack, teamKeyFromFile,
         inviteTarget, watchAdmit, takeUpHandUps, seatProofs, keepNames, signTeamAgain, savePolicy, policyValues,
         storeCopy, storeOpen,
         dismissLikely, dismissPair, returnPair, answeredLeave as leaveFinding, answeredNumber as dismissChangedNumber, alsoOf,
         readAllTeams, takeBase, sendOwedTo, publishKept, setGiven, letGoRows, endLedTeam,
         modelJobParts, modelDrafts, modelDraftKeep, answeredDraftDiscard as modelDraftDiscard, answeredDraftAccept as modelDraftAccept, modelImportKeep };
