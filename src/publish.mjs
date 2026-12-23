/* PUBLISH: VALIDATE, BUMP, STAMP, WRITE, ARCHIVE. Course node 7, spec 3.2 and 3.4.
 *
 *     import { publish } from "./src/publish.mjs";
 *     await publish({ csv, folder });                  // what tests/round-trip.mjs calls
 *     await publish({ project, notes, override, now }); // what tools/publish.mjs calls
 *
 * THE TWO SHAPES ARE ONE ACT. The gate hands in a CSV and a folder and wants one unsigned .ec
 * in that folder; a person hands in a project folder and wants the same file plus an archive
 * they can roll back from. Making these two code paths would make the thing the gate proves
 * different from the thing the vendor runs, which is the oldest way to have a green gate over a
 * broken product. So the CSV shape imports into a project held in memory and then does exactly
 * what the project shape does, archive included.
 *
 * REFUSAL IS THE DEFAULT AND THE OVERRIDE IS RECORDED. A lint error means the engine would
 * refuse the file or a desk would show something wrong; publishing over that takes an explicit
 * note, the note goes into the archive beside the catalog, and the release notes say on their
 * face that this revision was published over N errors. A LANGUAGE AWAITING TEXT IS NOT SUCH AN
 * ERROR since board 510: it publishes untouched and is counted per language
 * on the cover and in the notes, which is the difference between an unfinished catalog and a
 * broken one. A quality floor nobody can cross is not
 * a floor, it is a wall, and authors route around walls; a floor with a signed step over it is
 * a floor that holds.
 *
 * DETERMINISM, which the test architect's gate expects and which is easy to lose by accident. The same
 * project published twice with the same clock gives the same bytes. Three things had to be
 * arranged for that: the edition comes from the clock the caller passes rather than from
 * `new Date()`; nothing written carries a timestamp, a duration, a path of this machine or a
 * run id; and the release notes are generated from the diff rather than from the order a
 * directory listing happened to come back in, so every list is sorted by id. The one thing that
 * is NOT deterministic across two publishes of the same project is `rev`, and that is the
 * point of rev: the second publish is a different revision.
 *
 * SIGNING IS LAST AND IS OPTIONAL, since board 605. With a key file
 * and its passphrase the finished payload is signed and the `.ec` carries `sig`; with neither
 * it goes out unsigned exactly as it always did, and the release notes say which on their face.
 * The ORDER is the engine's writer's: `hash` is computed first and over everything but itself,
 * then the signature is taken over the finished document with its own value absent, so signing
 * cannot move the hash and a desk checking one is not checking the other. Nothing between the
 * signature and the write may touch the document, which is why the two writes below - the
 * published file and the archived copy - are handed the same object.
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as Engine from "./engine.mjs";
import { importCsv, awaitingOver } from "./import.mjs";
import { heldMarkerSaid } from "./plain-marker.mjs";
import { unknownTokens, tokensMet, untold, noteless as isNoteless } from "./placeholders.mjs";
import { readKeyFile, unlockKey, signCatalog, verifySignature, signatureHolds } from "./sign.mjs";
import { headNamed } from "./relay.mjs";
/* The ring: which key a desk should trust for this catalog. Written beside the .ec at publish
   and nowhere else, because the binding is to a catalog id and this is where the id is settled. */
import { entryFor, addToRing, ringPath } from "./ring.mjs";
import { diffCatalogs, diffLines, summary } from "./diff.mjs";
import { lintSaid, displayLintSaid } from "./lint-said.mjs";
/* The review queue's own file and its own key, read here and written nowhere else: src/review.mjs
   holds the log's shape, and this file holds the archive's. The import goes one way - review.mjs
   reaches this file only through a dynamic import inside a function - so there is no cycle. */
import { acceptancesSince, markPublished, parseKey, teamKeyOf, readLog,
         ACCOUNT_STATEMENT } from "./review.mjs";
import { readTeam, heldTeam, conflictSiblingName } from "./team.mjs";
import { clearKeyPending, teamsFile, teamForFolder, relayTeams, keptTeam } from "./team-store.mjs";
import { unmarked } from "./format-fields.mjs";
import { rowsOf, teamsOf, teamRow, withRow, owedOf, owedByAll, sentRow, owingRow, plainRow, othersOf, withOthers } from "./on-teams.cjs";
/* THE REFUSALS A PERSON MEETS AT A SCREEN GO THROUGH refuse(), which keeps the English as
   the Error's message and carries the frame and its variables beside it so the page can say
   the same thing in Polish (board 523, src/refusal.mjs). A plain `throw new Error` below
   names a flag or reports a fault in this program, and stays English on purpose. */
import { refuse, say } from "./refusal.mjs";
import { minEngineFor } from "./engine-floor.mjs";
import { CHANGES_FILE, datesFor, datesIntoDraft, undatedDoc } from "./dated.mjs";
import { readJson, jsonText as json } from "./plain-json.mjs";
import { answeredForCatalog, commitPublishedFlags } from "./flags.mjs";
import { writeWhole, renamePatiently } from "./whole-write.cjs";
import { stampProject, readPatiently } from "./stamp-project.mjs";
import { createRequire } from "node:module";
/* Required, not imported, as src/studio.mjs takes it: a CommonJS file the shell does not load at start, reached only by
   an ES import, is linked and run apart, so a require cache cleared between the two leaves newer Node asserting. */
const { redoOnStale } = createRequire(import.meta.url)("./stale-redo.cjs");
import { licenceState, readLicenceFile, defaultLicenceFile, packagedAt, TRIAL_PAUSED, clockFor } from "./licence.mjs";
import { checkOwnSeat } from "./desk-seat.mjs";
/* An installed Studio takes its licence file from the caller or its own folder, never the environment. */
const INSTALLED = packagedAt(path.dirname(fileURLToPath(import.meta.url)));
/** The licence file a publish acts on: the caller's, else a development tree's variable, else the one in o.userData. */
const licenceFileFor = (o) => o.licenceFile
  || (INSTALLED ? "" : process.env.STUDIO_LICENSE_FILE || process.env.STUDIO_LICENCE_FILE || "")
  || (o.userData ? defaultLicenceFile(o.userData) : null);

/**
 * WHETHER THIS STUDIO'S OWN SEAT CERTIFICATE HOLDS (review xi: Studio's gate rests on the sign-in's seat
 * certificate alone): `o.seat`, the certificate the shell holds, for the public half of `o.leadKey`, on the clock licenceState reads by
 * (the shell's `o.seen` floor). The shell has already let the act through on it; this thread judges it again for itself.
 */
export function seatHolds(o, licFile) {
  if (!o.seat || typeof o.seat !== "object" || !o.leadKey) return false;
  let pub = "";
  try { const read = readKeyFile(o.leadKey); pub = read ? String(read.public || "") : ""; } catch { return false; }
  const seen = o.seen && typeof o.seen === "object" ? o.seen : undefined;
  return checkOwnSeat(o.seat, { key: pub, now: clockFor({ now: o.now, seen }, o.seat.issued), trustedKey: o.trustedKey,
    file: licFile, seen }).ok === true; /* plant:publish-seat */
}

const PROJECT_FILE = "project.json";
const DRAFT_FILE = "draft.json";
/** A name that is one plain segment of its folder: not empty, not . or .., no separator of either kind and no drive colon. */
const plainName = (n) => typeof n === "string" && n !== "" && n !== "." && n !== ".." && !/[\\/:]/.test(n);
const ARCHIVE = "archive";
const CATALOG_IN_ARCHIVE = "catalog.ec";
const NOTES_IN_ARCHIVE = "notes.md";
const RELEASE_IN_ARCHIVE = "release-notes.md";
const REPORT_IN_ARCHIVE = "report.json";
const ACCEPTANCES_IN_ARCHIVE = "acceptances.json";
const ELSEWHERE = "elsewhere";

/* One JSON writer for everything, so two files this program writes can never differ in their
   whitespace: the determinism gate compares bytes, and "the same catalog with a different
   indent" would read as a difference. Exported since the authoring screen arrived, because
   src/studio.mjs saves the draft between publishes and a second writer there would make the
   file a person edited differ from the file the importer wrote by its indent alone. */


/* THE PUBLISHED FILE'S NAME: a lower-case slug fixed at the first publish and changed only by
   Studio's changeFileName. Each frame is named once, as ID_REFUSAL is, and the Polish is in the page. */
const TAKEN_REFUSAL = "{FOLDER} already holds {FILE}, which is another catalog's file, so nothing was"
  + " published. Under another file name this one can go out.";
const ELSEWHERE_REFUSAL = "{FOLDER} already holds {FILE}, which is this catalog's file under another name,"
  + " so nothing was published. Choosing {FILE} under Change file name in"
  + " Catalog details, or taking that file away, lets the next publish go out.";
/* A project that has never been published has no Change file name row. The person edited the
   cover's File name, so the refusal points there and only there (board 831). */
const COVER_ELSEWHERE_REFUSAL = "{FOLDER} already holds {FILE}, which is this catalog's file under another name, so"
  + " nothing was published. Putting {FILE} back as the file name on this screen, or taking that file"
  + " out of the folder, lets the publish go out.";
/* Bringing a catalog's latest edition into a team's place (carryEdition) meets a file of the same name that is another
   catalog, or one this Studio cannot open as this one: that file stays as it was and nothing is written. */
/* THE DESTINATION MOVED ON WHILE THE EDITION WAS MADE: another Studio leading the same team wrote a newer edition of this
   catalog there between this publish's first read and its write. Nothing is written over it, the archive gives the edition back,
   and the next publish counts past it. The copywriter's words. */
const MOVED_ON_REFUSAL = "{FILE} in the folder moved on to revision {REV} while this one was being made, so nothing was written"
  + " there. Publishing again goes out above it.";
/* Another copy of Studio is writing the same file at this moment and does not let go of it. */
const BUSY_THERE_REFUSAL = "Another copy of Studio is writing {FILE} just now, so nothing was published. Try again in a moment.";
/* THE TEAM'S KEY MOVED ON WHILE THE EDITION WAS MADE. The copywriter's words. */
const KEY_MOVED_REFUSAL = "The team's key changed while this revision was being made, so nothing was written over {FILE}. The next"
  + " publish seals it under the team's current key.";
const CARRY_TAKEN_REFUSAL = "{FILE} in the team's place is another catalog's file, or a file this Studio cannot open, so it was left"
  + " as it is and nothing was written. Under another file name, this catalog can go there.";
const EMPTY_SLUG_REFUSAL = "{TEXT} leaves no letter from a to z or digit for a file name";

/* A WINDOWS DEVICE NAME IS NO STEM A FILE CAN BE MADE UNDER: `con` and `con.ec` both read as the console. */
const DEVICE_NAME = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;
const FILE_NAME_OK = /^[a-z0-9][a-z0-9-]{0,63}\.ec$/;
const fileNameOk = (n) => typeof n === "string" && FILE_NAME_OK.test(n)
  && !DEVICE_NAME.test(n.slice(0, -3));

/** The slug a file is named by, from any text; "" where the text leaves nothing to name it by. */
async function fileSlug(text) {
  const F = await Engine.format();
  const s = F.slug(String(text == null ? "" : text).trim().replace(/\.ec$/i, ""), 64);
  return DEVICE_NAME.test(s) ? s + "-catalog" : s;
}

/** A catalog's replies as they are counted: those offered, and those retired apart. */
function replyCounts(doc) {
  const all = doc.cards || [], retired = all.filter((c) => c && c.retired).length;
  return { cards: all.length - retired, retired };
}

/** The catalog the file at `at` holds, or null where it will not parse. An envelope counts by the catalog inside where
 *  `teamKeys` opens it ({team id: {epoch: key}}), and otherwise holds none. */
function docHeld(at, teamKeys) { const held = fileHeld(at, teamKeys); return held && held.doc; }
/** The same catalog with its own text, {doc, text}, as it was published: what a signature was made over is kept byte for byte. */
function fileHeld(at, teamKeys) {
  try {
    let doc = readJson(at), text = null;
    if (teamKeys && doc && doc.kind === Engine.sealRules().SEALED_KIND) {
      const key = teamKeyOf(teamKeys, doc.team, doc.epoch);
      text = key ? Engine.sealRules().openSealed(key, doc) : null;
      doc = text === null ? null : JSON.parse(text);
    } else text = fs.readFileSync(at, "utf8");
    return doc && typeof doc === "object" ? { doc, text } : null;
  } catch { return null; }
}

/** The catalog id the file at `at` carries, or "" where it will not parse or names none, read as docHeld reads it. */
function idHeld(at, teamKeys) {
  const doc = docHeld(at, teamKeys);
  return !!doc && typeof doc.id === "string" ? doc.id : "";
}

/** The rev of catalog `id` in the file at `at`, read as docHeld reads it; 0 where it is absent, another catalog's, or carries
 *  no whole rev. The edition about to replace that file goes above it. */
function revHeld(at, id, teamKeys) {
  if (!id || !fs.existsSync(at)) return 0;
  const doc = docHeld(at, teamKeys);
  return !!doc && doc.id === id && Number.isSafeInteger(doc.rev) && doc.rev > 0 ? doc.rev : 0;
}

/* THE NEXT REV, COUNTED ONE WAY FOR THE PUBLISH AND FOR ITS COVER: past the project's record and the archive's last edition, since an
   archived rev may already be on the desks though the record never moved (a publish cut off at its last write); past the file at `o.ecAt` it
   is about to replace, so a newer edition of this catalog there, another Studio's of the same team or one this project's record never
   claimed, is never written over by a lower rev; and past every revision kept from another computer, so a number is never used twice once
   that file is gone or the catalog goes to another place. The head beside the file counts too where `o.leadPub` signed it: it names the
   team's newest even where this computer cannot open the file yet. A catalog on several teams (`o.places`) counts past every one of them, so
   one number is the same on all. `from` is the rev the draft was made from: this computer's last that
   reached the team (sentRecord), or a newer one of another computer's restored whole since (project.draftFrom). `folderNewer` is the team's
   rev where it is ahead of that, else 0. */
/** The places the catalog's file stands at, [{team, ecAt}]: `o.places`, one for each team, or the one file `o.ecAt`. */
function standsAt(project, o) {
  if (o && Array.isArray(o.places)) return o.places;
  return o && o.ecAt ? [{ team: (teamsOf(project)[0] || {}).team || "", ecAt: o.ecAt }] : [];
}
function revAhead(home, project, o) {
  const revOf = (v) => (Number.isFinite(+v) ? +v : 0), all = editionsIn(home), sent = sentRecord(home, project);
  let last = 0;
  if (all.length) { try { last = revOf(archivedCatalog(home, all[all.length - 1]).rev); } catch { last = 0; } }
  const from = Math.max(revOf(sent && sent.rev), sent === project ? last : 0, revOf(project && project.draftFrom));
  let there = 0;
  for (const { team, ecAt } of standsAt(project, o)) { /* plant:ct-rev-all */
    const atRev = revHeld(ecAt, o.id, o.teamKeys); /* plant:r2-dest-rev */
    const said = team && o.leadPub ? headNamed(path.dirname(ecAt), { id: String(team) }, [o.leadPub]).find((e) => e.catalog === o.id) : null;
    there = Math.max(there, atRev, said && Number.isSafeInteger(said.rev) ? said.rev : 0);
  }
  return { rev: Math.max(revOf(project && project.rev), last, from, there, ...elsewhereIn(home).map((e) => e.rev)) + 1, from, there, folderNewer: there > from ? there : 0 };
}
/** The public half of the key file a publish or its plan is led by, or "". */
function leadPubOf(file) {
  try { const read = file ? readKeyFile(file) : null; return read ? String(read.public || "") : ""; } catch { return ""; }
}

/** A revision's rev and hash as its report says them, read from the catalog itself only where the report does not. */
function headIn(home, e) {
  let r = null;
  try { r = readJson(path.join(home, ARCHIVE, e, REPORT_IN_ARCHIVE)); } catch { /* none, or damaged */ }
  if (r && Number.isSafeInteger(r.rev) && typeof r.hash === "string" && r.hash) return { rev: r.rev, hash: r.hash };
  try { const c = archivedCatalog(home, e); return { rev: Number(c.rev), hash: c.hash }; } catch { return { rev: NaN, hash: null }; }
}
/* THE REVISIONS ANOTHER COMPUTER PUBLISHED, shown in the Archive and kept beside it, never in it. Everything that counts, dates or
   compares against the last edition reads `archive` (editionsIn), which stays what this computer's line of the catalog published; the
   Archive's screen and a reply's history read both (revisionsIn). One folder a revision: the catalog's text as published, and its
   rev, date and counts. `key` is the name the Archive knows it by: its date, with its rev where an edition here has that date. One that
   has since come into the archive itself (src/catalog-travel.cjs) is `landed`: elsewhereIn leaves it out, and what it names in
   `instead` still holds. */
const elsewhereIn = (home) => keptIn(home).filter((e) => !e.landed);
function keptIn(home) {
  const dir = path.join(home, ELSEWHERE), out = [];
  let names = [];
  try { names = fs.readdirSync(dir).sort(); } catch { return out; }
  const own = new Set(editionsIn(home));
  for (const name of names) {
    const at = path.join(dir, name);
    let r = null;
    try { r = readJson(path.join(at, REPORT_IN_ARCHIVE)); } catch { continue; }
    if (!r || !Number.isSafeInteger(r.rev) || typeof r.edition !== "string" || !r.edition) continue;
    let same = false;
    /* one whose file is gone from the archive is not here, so the copy another computer published is shown */
    if (own.has(r.edition) && fs.existsSync(path.join(home, ARCHIVE, r.edition, CATALOG_IN_ARCHIVE))) { const h = headIn(home, r.edition).hash; same = !!h && h === r.hash; }
    let key = r.edition;
    if (!same && (own.has(key) || out.some((e) => e.key === key))) key = r.edition + " (" + r.rev + ")";
    if (!same && out.some((e) => e.key === key)) key = r.edition + " (" + name + ")";
    out.push({ key, landed: same, dated: r.edition, rev: r.rev, at, instead: Array.isArray(r.instead) ? r.instead.map(String) : [] });
  }
  return out.sort((x, y) => x.rev - y.rev);
}
/* THIS COMPUTER'S REVISIONS THAT NEVER REACHED THE TEAM, another computer's having come first under their number. The kept revision that
   came first names them (`instead`, takeIn). They stay in the archive, count towards the next number and date, and are in nothing that
   says what was published: that reads sentIn and sentRecord. One another of the catalog's teams turned out to have is none of them. */
function unsentIn(home) {
  const named = new Set(keptIn(home).flatMap((e) => e.instead));
  if (!named.size) return [];
  try { for (const r of rowsOf(readJson(path.join(home, PROJECT_FILE)))) if (r.sent) named.delete(r.sent.edition); } catch { /* no record says a team has one */ } /* plant:ct-unsent-sent */
  return editionsIn(home).filter((e) => named.has(e));
}
function sentIn(home) {
  const not = new Set(unsentIn(home));
  return editionsIn(home).filter((e) => !not.has(e));
}
/** Whether the last revision this computer published is still owed to a team (its row's `owed`): it has not arrived there. */
function owedLast(home, project) {
  const sent = sentIn(home), last = sent[sent.length - 1];
  return !!last && teamsOf(project).some((r) => owedOf(r).includes(last));
}
/** The presses of this computer behind its last revisions, {press: "sent" or "owed"}: "owed" one no team has yet. One another computer came
 *  before, or whose revision never came to be, is not named (ui/publish-window.js keeps the press's note by it). */
function pressesIn(home, project) {
  const owed = owedByAll(project), beaten = teamsOf(project).every((r) => r.why === "other" || r.why === "again"), out = {};
  for (const e of sentIn(home).slice(-20)) {
    let r = null;
    try { r = readJson(path.join(home, ARCHIVE, e, REPORT_IN_ARCHIVE)); } catch { continue; }
    if (r && typeof r.press === "string" && !(owed.includes(e) && beaten)) out[r.press] = owed.includes(e) ? "owed" : "sent";
  }
  return out;
}
/** The teams a report's copies were sealed for, [{team, epoch}]. */
const sealedIn = (report) => (report && Array.isArray(report.sealed) ? report.sealed : []);
/** What this computer knows of the newest revision of this catalog that reached the team at `o` {team, ecAt}, sealed for it: {rev, keyId}
 *  or null. Read from the reports of the revisions this computer sent and of those kept from another computer of the leader's, and from the
 *  team's own file where it is sealed for the team and opens here. `keyId` is the key that signed it, "" where it is unsigned. A catalog sent
 *  before only as a file, in the clear, or to another team is not known, and a team's computers meet its next revision as the first. */
function teamKnown(home, project, o) {
  const row = teamRow(project, o && o.team), team = row ? row.team : "", found = [];
  if (!team) return null;
  const note = (rev, sig) => { if (Number.isSafeInteger(rev)) found.push({ rev, keyId: sig && sig.keyId ? String(sig.keyId) : "" }); };
  const report = (at) => { try { const r = readJson(path.join(at, REPORT_IN_ARCHIVE)); if (r && (sealedIn(r).some((x) => x.team === team) || (row.sent && row.sent.edition === r.edition))) note(r.rev, r.sig); } catch { /* not a report */ } };
  /* What this computer still owes the team has not reached it: the editions in the row's `owed`, and the team's file where it is one of them. */
  const owed = new Set(owedOf(row));
  sentIn(home).filter((e) => !owed.has(e)).forEach((e) => report(path.join(home, ARCHIVE, e)));
  elsewhereIn(home).forEach((e) => report(e.at));
  if (o && o.ecAt && !owedHeld(home, project, o)) {
    try {
      const raw = readJson(o.ecAt), held = raw && raw.kind === Engine.sealRules().SEALED_KIND && raw.team === team ? fileHeld(o.ecAt, o.teamKeys) : null;
      if (held && held.doc.id === o.id) note(held.doc.rev, held.doc.sig);
    } catch { /* no file, or not one this computer opens */ }
  }
  return found.length ? found.reduce((x, y) => (y.rev >= x.rev ? y : x)) : null;
}
/** The project's record as a screen reads it: itself, or, where this computer's last revision never reached the team, the rev, edition and
 *  day of the last one that did. */
function sentRecord(home, project) {
  const not = unsentIn(home), all = not.length ? editionsIn(home) : [];
  if (!not.length || !not.includes(all[all.length - 1])) return project;
  const last = all.filter((e) => !not.includes(e)).pop() || "";
  let rev = 0;
  if (last) { try { rev = Number(archivedCatalog(home, last).rev) || 0; } catch { rev = 0; } }
  return Object.assign({}, project, { rev, edition: last, published: last ? last.slice(0, 10) : null });
}
/** Every revision the Archive shows, oldest first: this computer's in their order, each of another computer's before the first with a
 *  higher rev. */
function revisionsIn(home) {
  const out = editionsIn(home), others = elsewhereIn(home);
  if (!others.length) return out;
  const revs = new Map(out.map((e) => [e, headIn(home, e).rev]));
  for (const o of others) {
    const i = out.findIndex((e) => revs.get(e) > o.rev);
    out.splice(i < 0 ? out.length : i, 0, o.key);
    revs.set(o.key, o.rev);
  }
  return out;
}
/** The folder of a revision the Archive shows, by the name it knows it by. */
function revisionAt(home, key) {
  const at = path.join(home, ARCHIVE, key);
  if (fs.existsSync(at)) return at;
  const other = elsewhereIn(home).find((e) => e.key === key);
  return other ? other.at : at;
}
function keepElsewhere(home, doc, text, instead) {
  const name = doc.rev + "-" + crypto.createHash("sha256").update(text, "utf8").digest("hex").slice(0, 12), at = path.join(home, ELSEWHERE, name);
  if (fs.existsSync(at)) {
    const was = readJson(path.join(at, REPORT_IN_ARCHIVE)), all = Array.from(new Set([].concat(was.instead || [], instead)));
    if (all.length > (was.instead || []).length) writeWhole(path.join(at, REPORT_IN_ARCHIVE), json(Object.assign({}, was, { instead: all })));
    return;
  }
  const staging = path.join(home, ELSEWHERE + "." + name + "." + process.pid + ".tmp");
  const note = doc.notes ? leadNoteText(doc.notes, doc.langs) : "", desk = Engine.countRules().ecCounts(doc);
  fs.rmSync(staging, { recursive: true, force: true });
  try {
    fs.mkdirSync(staging, { recursive: true });
    fs.writeFileSync(path.join(staging, CATALOG_IN_ARCHIVE), text, "utf8");
    if (note) fs.writeFileSync(path.join(staging, NOTES_IN_ARCHIVE), note + "\n", "utf8");
    fs.writeFileSync(path.join(staging, REPORT_IN_ARCHIVE), json({ kind: "etiuda-studio-elsewhere", schema: 1, id: doc.id, rev: doc.rev, edition: doc.date,
      hash: doc.hash, ...(signedDoc(doc) && doc.sig.keyId ? { signer: String(doc.sig.keyId) } : {}), ...(instead.length ? { instead } : {}), counts: { ...replyCounts(doc), macros: desk.macros, intents: desk.intents, cats: desk.cats } }), "utf8");
    fs.mkdirSync(path.join(home, ELSEWHERE), { recursive: true });
    renamePatiently(staging, at);
  } finally { fs.rmSync(staging, { recursive: true, force: true }); }
}
/* THE TEAM'S FILE TAKEN AMONG THE ARCHIVE'S REVISIONS where another computer published it, before this computer's next publish writes over
   it. False where it is signed by another key than this lead's, or unsigned after signed ones: that is no revision of this lead's, so
   nothing is said of it. On a team of Etiuda's servers it names this computer's own that never went out because it came first, each one
   still owed to every team the catalog is on (src/on-teams.cjs owedByAll): those of its number and above, and one the relay's channel set aside
   beside it. Where another of the teams has this computer's, the team's own of that number is kept and names none. An edition here that is not owed may be the other computer's, come in with the person's catalogs (src/catalog-travel.cjs), and is never named. */
function takeIn(home, project, o) { return standsAt(project, o).map((at) => takeInAt(home, project, Object.assign({}, o, at))).every(Boolean); } /* plant:ct-take-all */
function takeInAt(home, project, o) {
  const held = fileHeld(o.ecAt, o.teamKeys), doc = held && held.doc.id === o.id ? held.doc : null;
  if (!doc || !Number.isSafeInteger(doc.rev)) return true;
  const eds = editionsIn(home).reverse(), row = teamRow(project, o.team), relay = !!(row && row.relay && row.relay.rt), read = new Map();
  const own = (e) => { if (!read.has(e)) { try { read.set(e, archivedCatalog(home, e)); } catch { read.set(e, {}); } } return read.get(e); };
  /* This computer's edition that is `d` itself, looked for among those of its rev and above; `above` those passed on the way. */
  const ownOf = (d, above) => {
    for (const e of eds) {
      if (!(own(e).rev >= d.rev)) return "";
      if (own(e).rev === d.rev && own(e).hash === d.hash) return e;
      if (above) above.push(e);
    }
    return "";
  };
  const owed = relay ? owedByAll(project) : []; /* plant:ct-unsent-all */
  const above = [], known = Math.max(+project.rev || 0, eds.length ? +own(eds[0]).rev || 0 : 0);
  const here = ownOf(doc, above), instead = here ? [] : above.filter((e) => owed.includes(e));
  const beside = !here && owedOf(row).some((e) => Number(own(e).rev) <= doc.rev); /* plant:ct-take-beside */
  if (here ? !owed.length || owed.includes(here) : doc.rev <= known && !instead.length && !beside) return true;
  if (signedDoc(doc) ? !signatureHolds(doc, o.leadPub) : signedDoc(eds.length ? own(eds[0]) : null)) return false;
  const stem = path.basename(o.ecAt, ".ec") + " (conflicted copy";
  try {
    if (owed.length) for (const name of fs.readdirSync(path.dirname(o.ecAt)).filter((n) => n.startsWith(stem) && n.endsWith(".ec"))) {
      const mine = docHeld(path.join(path.dirname(o.ecAt), name), o.teamKeys), e = mine && mine.id === o.id ? ownOf(mine) : "";
      if (e && owed.includes(e) && !instead.includes(e) && !(here && own(e).rev > doc.rev)) instead.push(e);
    }
    if (here && !instead.length) return true;
    if (typeof doc.date === "string" && doc.date) keepElsewhere(home, doc, held.text, instead);
  } catch (e) { process.stderr.write("studio  a newer revision of the team's could not be kept in the archive: " + String(e && e.message || e) + "\n"); }
  return true;
}
/**
 * THE TEAM'S REVISION THIS DRAFT WAS NOT MADE FROM: {ahead, newer}, `ahead` revAhead's answer for the same file and `newer`
 * {rev, from, opens}, or null. It is taken among the Archive's revisions first (takeIn); `opens` is whether the Archive has it. `unsent` is
 * there where this computer's own revision of that number never went out because the team's came first: its rev. That one is said until
 * this computer publishes again or the team's is restored whole, also where the team's has since landed in the archive itself.
 */
function newerHeld(home, project, o) {
  const ours = takeIn(home, project, o), ahead = revAhead(home, project, o), revOf = (e) => { try { return +archivedCatalog(home, e).rev || 0; } catch { return 0; } };
  const not = unsentIn(home), owed = owedByAll(project);
  const lost = ours && owed.length && not.includes(owed[owed.length - 1]) && !((+project.draftFrom || 0) >= ahead.there)
    ? owed.filter((e) => not.includes(e)).map(revOf).filter(Boolean) : [];
  if (!ours || !(ahead.folderNewer || lost.length)) return { ahead, newer: null };
  const rev = ahead.folderNewer || ahead.there;
  return { ahead, newer: { rev, from: ahead.from, opens: keptIn(home).some((e) => e.rev === rev), ...(lost.length ? { unsent: Math.min(...lost) } : {}) } };
}
/** The edition owed to the team at `o` {team, ecAt} that its file itself is, or "": what a sync has sent once the relay holds that file. */
function owedHeld(home, project, o) {
  const doc = docHeld(o.ecAt, o.teamKeys), owed = owedOf(teamRow(project, o.team));
  if (!doc || doc.id !== o.id) return "";
  return owed.find((e) => { try { return archivedCatalog(home, e).hash === doc.hash; } catch { return false; } }) || "";
}
/** Whether the file at `ecAt` is this catalog in a revision that `mine` {rev, hash} may not be written over: a further one, or another
 *  computer's of the same number. */
function standsOver(ecAt, id, mine, teamKeys) {
  const doc = docHeld(ecAt, teamKeys), rev = Number.isFinite(+mine.rev) ? +mine.rev : 0;
  return !!doc && doc.id === id && Number.isSafeInteger(doc.rev) && (doc.rev > rev || doc.rev === rev && doc.hash !== mine.hash); /* plant:ct-same-number */
}
/** This computer's last edition where the team's file at `o` {ecAt, id, teamKeys} is a revision that stands over it, else "". */
function otherStands(home, o) {
  const newest = latestEdition(home);
  return newest && standsOver(o.ecAt, o.id, newest.catalog, o.teamKeys) ? newest.name : "";
}
/** The edition the next publish is stamped with: past every one here, and past and no older than another computer's, so no two
 *  revisions of the catalog share a date. */
function nextEdition(rules, current, home, taken) {
  const others = elsewhereIn(home).map((e) => e.dated);
  const last = others.reduce((a, b) => (rules.catalogEditionOlder(a, b) ? b : a), current);
  return stampEdition(rules, last, taken.concat(others));
}

/** Whether the file at `at` is a catalog carrying `id`, read as idHeld reads it. */
function holdsId(at, id, teamKeys) {
  return !!id && idHeld(at, teamKeys) === id;
}

/* NO UNSIGNED EDITION AFTER SIGNED ONES. A desk that trusts the lead refuses an
   unsigned file of the catalog once it has taken a signed one, and the next launch then has no catalog. A key whose private half
   will not open on this computer reached here as no key, and the edition went out unsigned over the signed ones. So a publish with
   no key, where the archive's last edition or the file it would replace was signed, is refused before anything is written, and the
   cover says so beforehand. A first edition with no key, and editions after unsigned ones, go out unsigned as they always did.
   The words are a placeholder for the copywriter. */
const SIGNED_BEFORE = "Not published. Earlier revisions of this catalog were signed, and this computer cannot sign "
  + "now. Sign in again to restore signing.";
const SIGNED_BEFORE_CLI = "Nothing was published: earlier revisions of this catalog were signed, the signing key cannot be opened here now, and desks"
  + " that trust it would refuse an unsigned revision. Name the key with --key and its passphrase.";
const signedDoc = (d) => !!d && !!d.sig && typeof d.sig === "object" && typeof d.sig.value === "string" && d.sig.value !== "";
/** Whether an edition of catalog `id` already out was signed: the last one in the archive at `archiveHome`, or the file at `at`
 *  (read as docHeld reads it, a sealed one opened with `teamKeys`), which the next edition would replace. */
function signedEarlier(archiveHome, at, id, teamKeys) {
  const taken = editionsIn(archiveHome);
  if (taken.length) {
    let last = null;
    try { last = archivedCatalog(archiveHome, taken[taken.length - 1]); } catch { last = null; }
    if (signedDoc(last)) return true;
  }
  if (!at || !id || !fs.existsSync(at)) return false;
  const doc = docHeld(at, teamKeys);
  return !!doc && doc.id === id && signedDoc(doc);
}

/** The first free name for a catalog: the slug of `text`, then -2, -3 ... The names in `folder`, one or a list,
 *  that are absent, or are this catalog's own, are free; with no folder nothing is checked. */
async function suggestFileName(text, folder, id, teamKeys) {
  const base = (await fileSlug(text)) || "catalog", folders = [].concat(folder || []);
  /* A copy of this catalog already in the folder keeps its name: a second file with the id would be refused. */
  for (const f of folders) if (!holdsId(path.join(f, base + ".ec"), id, teamKeys)) {
    const twin = copyOf(f, id, base + ".ec", teamKeys);
    if (twin) return twin;
  }
  for (let n = 1; n < 10000; n++) {
    const tail = n === 1 ? "" : "-" + n;
    const name = base.slice(0, 64 - tail.length).replace(/-+$/, "") + tail + ".ec";
    if (folders.every((f) => !fs.existsSync(path.join(f, name)) || holdsId(path.join(f, name), id, teamKeys))) return name;
  }
  throw new Error("no free file name near " + base + " in " + folder);
}

/** A project's name: `displayName` in project.json, else its folder's. The older `name` key is neither read nor rewritten. */
function projectName(home, project) {
  const n = project && typeof project.displayName === "string" ? project.displayName.trim() : "";
  return n || path.basename(home);
}

/** The first other .ec in `folder` that carries `id`, or "": this catalog under a second name.
 *  A conflict copy of `not` is the same file under a sync client's name, not a second catalog. */
function copyOf(folder, id, not, teamKeys) {
  let names = [];
  try { names = fs.readdirSync(folder); } catch { return ""; }
  names = names.filter(n => !conflictSiblingName(not, n)); /* plant:f3-no-elsewhere */
  return names.filter(n => /\.ec$/i.test(n) && n !== not).sort()
    .find(n => holdsId(path.join(folder, n), id, teamKeys)) || "";
}

/* THE READING LANGUAGE OF A CATALOG, and it lives here because three callers now ask.
   Format 2's `langs` is a list of {code,label} and the FIRST is the primary, so a bare
   langs[0] is an object and a key of no title: pick() would then fall back to the card's
   own first language, which is English by accident on everything the importer writes.
   src/studio.mjs held this and src/audit.mjs needed it; one statement, one answer. */
function primaryOf(draft) { return ((((draft || {}).langs || [])[0] || {}).code) || "en"; }

/** A project on disk: project.json beside draft.json, and an archive folder that may be empty. */
/* READ, AND A FILE THAT IS NOT THERE IS SAID SO, rather than asked about first: on a share every
   question is a round trip (sense pass 3, item 20). */
const ABSENT = ["ENOENT", "ENOTDIR"];
function readOr(at, absent, read) {
  try { return read ? read() : readJson(at); }
  catch (e) { if (e && ABSENT.indexOf(e.code) >= 0) throw absent(); throw e; }
}

function readProject(dir) {
  const at = path.join(dir, PROJECT_FILE);
  const project = readOr(at, () => refuse("{DIR} has no project.json: a catalog folder holds"
    + " project.json and draft.json, and an import makes the draft", { DIR: dir },
    "no project.json in {DIR}; a"
    + " project folder holds project.json and draft.json (node tools/import.mjs makes the draft)"));
  /* A draft name that is not one plain segment is refused like one with no file behind it: the join below would leave the folder. */
  if (project.draft && !plainName(project.draft)) throw refuse("the catalog names its draft as {NAME} and there is nothing"
    + " at {P}", { NAME: project.draft, P: dir });
  const draftAt = path.join(dir, project.draft || DRAFT_FILE);
  /* The bytes the draft was parsed from, `draftRaw`, for a writer that changes it to compare against (whole-write.cjs, `was`). */
  let draftRaw = null;
  const draft = readOr(draftAt, () => refuse("the catalog names its draft as {NAME} and there is nothing"
    + " at {P}", { NAME: project.draft || DRAFT_FILE, P: draftAt }),
    () => { draftRaw = fs.readFileSync(draftAt); return JSON.parse(draftRaw.toString("utf8").replace(/^\uFEFF/, "")); });
  return { dir, project, draft, draftAt, draftRaw };
}

/* THE ENGINE'S ORDER OF TWO EDITIONS, read once: the letters after a date run like spreadsheet columns, by length and then
   alphabetically, so a day's 27th publish ("...aa") is newer than its 26th ("...z"), which a plain text sort reverses
   ("...aa" sorts before "...b"). The menu's export, the sign-in door and the list's last edition all take the last of this order. */
let EDITION_OLDER = null;
const editionOlder = () => EDITION_OLDER || (EDITION_OLDER = Engine.editionRules().catalogEditionOlder);

/** Every edition already archived, newest last by the engine's own ordering (catalogEditionOlder); a folder name that is no
 *  edition is placed by text among them. */
function editionsIn(dir) {
  const at = path.join(dir, ARCHIVE);
  if (!fs.existsSync(at)) return [];
  const older = editionOlder();
  return fs.readdirSync(at).filter(n => fs.statSync(path.join(at, n)).isDirectory())
    .sort((x, y) => (older(x, y) ? -1 : older(y, x) ? 1 : x < y ? -1 : x > y ? 1 : 0)); /* plant:cf-order */
}

/** What an archive's notes.md holds where the publish was given no note. The Archive says it in the person's language instead. */
const NO_NOTES = "No notes were given for this rev.";
/** The catalog of an archived edition, or of another computer's revision the Archive shows, for a diff or a rollback. */
function archivedCatalog(dir, edition) {
  const at = path.join(revisionAt(dir, edition), CATALOG_IN_ARCHIVE);
  if (!fs.existsSync(at)) throw refuse("no archived catalog file at {P}", { P: at });
  return readJson(at);
}

/* THE NAME ALREADY FIXED, or null before the first publish. In order: project.json's own record,
   the last archived report's `file` (a publish cut off before project.json), and `<id>.ec` for a
   project whose archive holds any edition, which is every one published before file names were kept. */
function fixedName(home, project, id, archiveHome) {
  if (fileNameOk(project.fileName)) return project.fileName;
  const at = archiveHome || home;
  const eds = editionsIn(at);
  if (!eds.length) return null;
  try {
    const file = readJson(path.join(at, ARCHIVE, eds[eds.length - 1], REPORT_IN_ARCHIVE)).file;
    if (fileNameOk(file)) return file;
  } catch { /* an older or damaged report names none */ }
  return id + ".ec";
}

/* WHAT A PUBLISH OF THIS PROJECT WRITES: the fixed name, else on the first publish the caller's
   own or a suggestion (from the file a brought-in catalog came from, else the project's name). */
async function publishedName(home, archiveHome, project, draft, folder, given, teamKeys) {
  const id = String(draft.id);
  const fixed = fixedName(home, project, id, archiveHome);
  if (fixed) {
    if (given != null && (await fileSlug(given)) + ".ec" !== fixed)
      throw new Error("a file name was handed to a publish of a project whose name is already fixed as "
        + fixed + "; only changeFileName renames it");
    return fixed;
  }
  if (given != null) {
    const slug = await fileSlug(given);
    if (!slug) throw refuse(EMPTY_SLUG_REFUSAL, { TEXT: JSON.stringify(String(given)) });
    return slug + ".ec";
  }
  const from = typeof project.fileNameFrom === "string" ? project.fileNameFrom : projectName(home, project);
  return suggestFileName(from, folder, id, teamKeys);
}

/* WHAT THE AGGREGATE VIEWS NEED OUT OF A PROJECT, and it is here rather than on either door
 * because both doors ask for it: `node tools/stats-read.mjs` with a project named, and the
 * Statistics section through src/studio.mjs. Two copies of these ten lines is how the older one
 * stays wrong, which this tree has already paid for once (board 629).
 *
 * THE ARCHIVE IS OLDEST FIRST BY ITS OWN NAMES. An edition is stamped `YYYY-MM-DD` and then
 * letters, so `editionsIn`'s lexicographic sort is chronological, and the first edition carrying
 * a card id is that card's publication - which is the only date in this tree that says when a
 * card reached a desk. The draft's own cards carry no such date, which is why the views read the
 * archive at all.
 *
 * THE TITLE IS CARRIED AND NEVER COUNTED. It is the primary language's, for a reader of the
 * table; every figure is over ids.
 */
function viewInput(dir) {
  const p = readProject(path.resolve(dir));
  const primary = primaryOf(p.draft);
  const cards = (p.draft.cards || []).map(c => ({
    id: String(c.id),
    title: String(((c.title || {})[primary]) || ""),
    ...(c.retired ? { retired: true } : {}),
  }));
  const editions = sentIn(p.dir).map(ed => {
    const cat = archivedCatalog(p.dir, ed);
    return { edition: ed, rev: +cat.rev || 0, ids: (cat.cards || []).map(c => String(c.id)) };
  });
  return { cards, editions, catalogId: p.project.id || p.draft.id || null };
}

/* THE EDITION STEP IS STUDIO'S OWN. The engine's Export makes a new catalog every time, dated
 * today, so the engine steps no edition and the rule lives here. What an edition is, which is
 * older and what today is called still come from the pin (Engine.editionRules); only the step
 * is this file's, and it must stay the successor under the engine's catalogEditionOlder:
 * "z" steps to "aa", never to "ba". An edition dated today or later gets its next letter, so a
 * publish is never proposed older than the project's; anything else proposes today. */
function nextEditionLetters(s) {
  const a = String(s || "").split("");
  for (let i = a.length - 1; i >= 0; i--) {
    if (a[i] !== "z") { a[i] = String.fromCharCode(a[i].charCodeAt(0) + 1); return a.join(""); }
    a[i] = "a";
  }
  return "a" + a.join("");
}

/** The edition rules a publish stamps by, under a clock of the caller's choosing (null is now). */
function editionRules(fixedNow) {
  const { todayEdition, editionParts, catalogEditionOlder } = Engine.editionRules(fixedNow);
  const proposeEdition = (current) => {
    const today = todayEdition();
    const was = editionParts(current);
    return (was && was.date >= today) ? was.date + nextEditionLetters(was.s) : today;
  };
  return { proposeEdition, nextEditionLetters, editionParts, catalogEditionOlder, todayEdition };
}

/* THE EDITION, and the one place this differs from a fresh proposal.
 *
 * A project has the archive, so the proposal over the project's current edition then advances
 * by nextEditionLetters while that edition is already in the archive. Two publishes on one day
 * therefore land on today and today-a whichever order the project's own field is in, and an
 * archive folder is never written over.
 */
function stampEdition(rules, current, taken) {
  let ed = rules.proposeEdition(current || "");
  const have = new Set(taken);
  while (have.has(ed)) {
    const parts = rules.editionParts(ed);
    ed = parts ? parts.date + rules.nextEditionLetters(parts.s) : ed + "a";
  }
  return ed;
}

/** The lint verdict, the pinned engine's alone. `awaiting` is that engine's own list where it
 *  has one and null where it has not, which is how the class below tells the two pins apart. */
function lintOf(catalog) {
  const { lintCatalog } = Engine.lint();
  const r = lintCatalog(catalog);
  return { errors: r.errors, warnings: r.warnings,
           awaiting: Array.isArray(r.awaiting) ? r.awaiting : null };
}

/* A DRAFT AWAITING A LANGUAGE PUBLISHES, AND SAYS SO EVERYWHERE THE FILE GOES. Board
 * 510: a one-language draft is a state and not a fault, so it goes out with no
 * override note and no tick, and what it is waiting for is counted per language on the publish
 * cover and in the release notes the archive keeps. It refused until this ruling, for the
 * reason it always had: the older engine called every such card an error and this gate refused
 * on the count. Errors refuse as before, and they are a different thing - a broken catalog, not
 * an unfinished one.
 *
 * THE LINES THE STATE ACCOUNTS FOR LEAVE THE ERROR COUNT, and that is what makes the ruling
 * true on the pin this build stands at rather than only on a later one. An engine without an
 * awaiting class of its own calls each such card an error - forty cards, forty errors - so a
 * refusal reading the error count would refuse the very draft the ruling lets through, and the
 * cover would ask for a note the publisher no longer wants. `classed` is the classifier's own
 * set of those lines, the importer builds it the same way for its own report, and the raw count
 * is kept in the archived report so nothing the engine said is lost.
 *
 * The classifier is the IMPORTER'S, one implementation of it in the tree, so the cover, the
 * command line and this gate cannot come to different views of what a draft is waiting for. */
function awaitingOf(catalog, base, contentHash) {
  const { lintCatalog } = Engine.lint();
  const got = awaitingOver(catalog, base, lintCatalog, Engine.builtInLangs(), contentHash);
  return { rows: got.rows, classed: got.classed, notes: got.notes };
}

/** The verdict the publisher acts on: the engine's own warnings less those Studio's placeholder
 *  rule says as an error, its errors less the lines the awaiting state accounts for plus that
 *  rule, and the raw counts it started from. */
function verdictOf(lint, classed, catalog) {
  const tokens = Engine.cardTokens().tokens;
  const errors = lint.errors.filter(e => !classed.has(e))
    .concat(catalog ? unknownTokens(catalog, tokens, lint.errors) : []);
  const warnings = catalog ? untold(lint.warnings, tokensMet(catalog, tokens, lint.errors))
    : lint.warnings;
  return { errors, warnings, raw: lint.errors.length, rawWarnings: lint.warnings.length };
}

/* THE REFUSAL NAMES WHAT IS IN THE WAY. It names errors only since 510: a language nobody has
 * written yet no longer stands in the way, and "fix them" was always the wrong instruction for
 * it. */
/* An engine line as a person reads it: its display frame where lint-said knows the line, else the line as the engine wrote it.
   The record keeps the engine's own lines (errorLines, warningLines). */
const lintShown = (line) => { const s = displayLintSaid(lintSaid(String(line))); return s ? say(s.frame, s.vars) : String(line); };

/* `fixOnly`: the errors are ones no note publishes over (src/placeholders.mjs noteless), so no note is offered.
   `shown` says a line where the engine's own frame is not the sentence for it. */
function refusalLine(lint, fixOnly, shown) {
  return "the lint found " + lint.errors.length + " error(s) and nothing was published."
    + (fixOnly ? "" : " Fix them, or publish over them with an override note that will be recorded in the"
    + " archive and printed in the release notes.")
    + "\n  " + lint.errors.slice(0, 8).map(l => (shown && shown(l)) || lintShown(l)).join("\n  ")
    + (lint.errors.length > 8 ? "\n  " + "and " + (lint.errors.length - 8) + " more" : "");
}

function releaseNotes(o) {
  const L = [];
  /* The rev first and the dated edition after it (board 902, the test architect's condition 4). */
  L.push("# " + o.name + " rev " + o.rev + " (" + o.edition + ")"); /* plant:txrd-rd7-7 */
  L.push("");
  L.push("Rev " + o.rev + " (" + o.edition + "), catalog id `" + o.id + "`."); /* plant:txrd-rd7-4 */
  /* THE ONE LINE THAT SAYS WHETHER THIS FILE IS SIGNED, and it says it in both directions: an
     unsigned catalog is a normal catalog rather than a failure, and a reader of the archive
     months later must not have to infer either state from the absence of a sentence. */
  L.push("Built against engine " + String(o.pin).slice(0, 7) + ", "
    + (o.sig ? "signed with key `" + o.sig.keyId + "` (" + o.sig.alg + ")." : "unsigned."));
  L.push("");
  L.push("## What is in it");
  L.push("");
  L.push("- " + o.counts.cards + " replies" + (o.counts.retired ? ", " + o.counts.retired + " retired" : ""));
  L.push("- " + o.counts.macros + " macros");
  L.push("- " + o.counts.intents + " scenarios");
  L.push("- " + o.counts.cats + " categories");
  L.push("- languages: " + o.langs.join(", "));
  L.push("");
  L.push("## Lint");
  L.push("");
  const awaits = o.awaiting || [];
  if (!o.lint.errors.length && !o.lint.warnings.length && !awaits.length)
    L.push("Clean: no errors, no warnings.");
  else {
    L.push(o.lint.errors.length + " error(s), " + o.lint.warnings.length + " warning(s)"
      + (awaits.length ? ", " + awaits.length + " language(s) awaiting text." : "."));
    /* THE NOTE SAYS WHAT IT WAS WRITTEN OVER, AND SINCE 510 THAT IS ERRORS ALONE. A language
       awaiting text is published without a note at all, so listing it here would say a decision
       had been taken where none was asked for. A note given where nothing refused is still
       recorded, because the author wrote it and the archive keeps what the author wrote. */
    if (o.override) {
      L.push("");
      L.push(o.lint.errors.length
        ? "**Published over " + o.lint.errors.length + " error(s) on an override note.**"
        : "**An override note was given, over nothing that refused.**");
      L.push("");
      L.push("> " + String(o.override).split("\n").join("\n> "));
    }
    if (awaits.length) {
      L.push("");
      awaits.forEach(a => L.push("- awaiting: " + a.lang
        + (a.cards == null ? "" : ", replies lacking text: " + a.cards)));
    }
    if (o.lint.errors.length) {
      L.push("");
      o.lint.errors.slice().sort().forEach(e => L.push("- error: " + lintShown(e)));
    }
    if (o.lint.warnings.length) {
      L.push("");
      o.lint.warnings.slice().sort().forEach(w => L.push("- warning: " + lintShown(w)));
    }
  }
  L.push("");
  /* Board 902: the earlier edition by its rev first and its date after, where the archive gave a rev. */
  const before = !o.previous ? "" : o.previousRev == null ? "revision " + o.previous : "rev " + o.previousRev + " (" + o.previous + ")";
  L.push("## Against " + (o.previous ? before : "nothing"));
  L.push("");
  if (!o.previous) L.push("This is the first published revision of this catalog.");
  else if (o.diff.same) L.push("No structural change: the content is identical to "
    + before + ".");
  else {
    L.push(summary(o.diff));
    L.push("");
    diffLines(o.diff, { values: false }).forEach(l => L.push("- " + l));
  }
  L.push("");
  L.push("## Notes");
  L.push("");
  L.push(o.notes ? o.notes : NO_NOTES);
  L.push("");
  return L.join("\n");
}

/* THE ACCEPTANCE RECORD: WHICH CARDS OF THIS EDITION SOMEBODY APPROVED, WHO, AND WHEN.
 *
 * Board item 606. The audit pack is for an internal quality manager
 * who has to show that every card was approved before it was published, and until now the only
 * place an approval existed was the project's review log - a file that says what the queue
 * decided but not what went out in which edition. So each edition's archive now carries the
 * acceptances that landed since the previous one, grouped by card, and the pack is assembled
 * from the archive alone rather than from a log that keeps moving.
 *
 * WHAT IS RECORDED IS WHAT LANDED. An accepted change that could not be applied - the card had
 * gone from the working copy - is counted and not filed under the card, because an acceptance
 * that never reached the catalog is not evidence about the catalog. The count keeps it visible.
 *
 * THE HONEST HALF IS THE CARDS WITH NOTHING BEHIND THEM. A card edited straight in the
 * authoring program, or a whole catalog imported from a pile, never passes the queue and has no
 * acceptance to show; a record that quietly listed every changed card as approved would be
 * exactly the false evidence an audit pack must not produce. So the diff against the previous
 * edition names what changed, and every changed card with no decision behind it is listed under
 * `changedWithoutAcceptance`, which is the manager's worklist rather than a defect.
 *
 * THE FILE CARRIES ITS OWN CAVEAT, once, in the words src/review.mjs keeps: whose account a name
 * is, and that it does not prove the person.
 */
function acceptanceRecord(o) {
  const cards = new Map(), other = [];
  let notApplied = 0;
  (o.acceptances.reviews || []).forEach(r => {
    const applied = new Set(r.applied || []);
    (r.accepted || []).forEach(key => {
      if (!applied.has(key)) { notApplied++; return; }
      const k = parseKey(key);
      const row = { key, op: k.op, path: k.path,
                    by: r.by == null ? null : String(r.by),
                    at: r.at || null, from: r.from || null, source: r.source || null };
      /* What the change put there, where the review kept it: the audit credits the acceptance only while the edition still holds it. */
      if (r.proved && typeof r.proved[key] === "string") row.hash = r.proved[key];
      if (k.scope === "card" && k.id) {
        if (!cards.has(k.id)) cards.set(k.id, []);
        cards.get(k.id).push(row);
      } else other.push(Object.assign({ scope: k.scope }, row));
    });
  });

  const changed = new Set();
  const d = o.diff && o.diff.cards ? o.diff.cards : { added: [], changed: [], removed: [] };
  ["added", "changed", "removed"].forEach(w =>
    (d[w] || []).forEach(c => { if (c && c.id != null) changed.add(String(c.id)); }));
  const without = Array.from(changed).filter(id => !cards.has(id)).sort();

  /* A decision taken back after an edition had counted it, so this one says it no longer stands. */
  const withdrawn = [];
  (o.acceptances.reviews || []).forEach(r => (r.withdrawn || []).forEach(key =>
    withdrawn.push({ key, by: r.by == null ? null : String(r.by), at: r.at || null, of: r.of || null })));
  const byCard = Array.from(cards.keys()).sort().map(id => ({
    id, accepted: cards.get(id).sort((a, b) => a.key.localeCompare(b.key)) }));
  const decisions = byCard.reduce((n, c) => n + c.accepted.length, 0) + other.length;

  return {
    kind: "etiuda-studio-acceptance-record", schema: 1,
    id: o.id, rev: o.rev, edition: o.edition, previous: o.previous,
    person: { source: "signed-in account, else operating system account", verified: false,
              statement: ACCOUNT_STATEMENT },
    window: { firstReview: o.acceptances.first, lastReview: o.acceptances.through,
              reviews: (o.acceptances.reviews || []).length },
    cards: byCard,
    other: other.sort((a, b) => String(a.key).localeCompare(String(b.key))),
    ...(withdrawn.length ? { withdrawn } : {}),
    changedCards: Array.from(changed).sort(),
    changedWithoutAcceptance: without,
    counts: {
      reviews: (o.acceptances.reviews || []).length,
      acceptedDecisions: decisions,
      acceptedCards: byCard.length,
      changedCards: changed.size,
      changedWithoutAcceptance: without.length,
      acceptedNotApplied: notApplied,
    },
  };
}

/** The archive's note made of the lead's note table, the one rule for every door (publishFull, where no o.notes is given): the
 *  text alone where one language has it, else each led by its code in capitals, in the catalog's order, a blank line between.
 *  "" where no language has one. */
function leadNoteText(given, langs) {
  const lead = leadNotesOf(given, langs) || {};
  const codes = Object.keys(lead);
  return codes.length === 1 ? lead[codes[0]] : codes.map((code) => code.toUpperCase() + ": " + lead[code]).join("\n\n"); /* plant:lead-note-text */
}

/** The note table the edition carries: text by language code, in the catalog's own order, each
 *  trimmed, blank ones left out, and null where nothing is left. A code the catalog does not
 *  declare is a fault of the caller (the engine's v2Problems refuses it in a file), so it throws
 *  here, where nothing has been written. */
function leadNotesOf(given, langs) {
  if (given == null) return null;
  if (typeof given !== "object" || Array.isArray(given))
    throw new Error("the team leader's notes are a table of text by language code");
  const declared = (langs || []).map(l => l.code);
  Object.keys(given).forEach(code => {
    if (typeof given[code] === "string" && given[code].trim() && declared.indexOf(code) < 0)
      throw new Error("the team leader's note names " + JSON.stringify(code)
        + ", a language this catalog does not declare");
  });
  const out = {};
  declared.forEach(code => {
    const v = typeof given[code] === "string" ? given[code].trim() : "";
    if (v) out[code] = v;
  });
  return Object.keys(out).length ? out : null;
}

/* Epochs named as waiting on the team file: a list, or the list `pendingKeys` holds for this team. */
function pendingEpochs(pendingKeys, team) {
  const raw = Array.isArray(pendingKeys) ? pendingKeys
    : (pendingKeys && typeof pendingKeys === "object" ? pendingKeys[String(team)] : null);
  return (Array.isArray(raw) ? raw : []).map(Number).filter((n) => Number.isInteger(n) && n >= 1);
}

/* The newest epoch `teamKeys` holds a usable key (32 bytes) for, for this team, or null where it holds none.
   Epochs in `pending` are kept ahead of the team file and do not count (board 920). */
function newestEpochHeld(teamKeys, team, pending) {
  const own = (o, k) => !!o && typeof o === "object" && Object.prototype.hasOwnProperty.call(o, k);
  const byEpoch = own(teamKeys, String(team)) ? teamKeys[String(team)] : null;
  if (!byEpoch || typeof byEpoch !== "object") return null;
  const skip = new Set((Array.isArray(pending) ? pending : []).map(Number));
  const held = Object.keys(byEpoch).map(Number).filter(e => Number.isFinite(e) && !skip.has(e) && teamKeyOf(teamKeys, team, e));
  return held.length ? Math.max(...held) : null;
}

/* SEALED WHERE THE TEAM AT THE FOLDER SAYS SO (board 834, step 12, S6). A team file there that lists this catalog and says
 * `sealed` gets the share's copy sealed for the team's epoch by the pinned engine's sealCatalog, and only where the file is
 * this Studio's own (heldTeam, under `o.key`) and `o.teamKeys` holds that epoch's key; otherwise, or where the team file
 * will not read whole, or where `o.teamKeys` holds a newer epoch than the file's (a rollback), nothing is written. The archive keeps the catalog in the clear, so it may not sit inside the folder. */
async function sealedByFile(folder, id, homes, o) {
  const read = await readTeam(folder);
  if (!read.team) {
    if (!fs.existsSync(read.at)) return null;
    throw new Error("the team file at " + read.at + " does not read whole, so whether it seals this catalog cannot be told;"
      + " nothing was written");
  }
  if (read.team.catalogs.indexOf(String(id)) < 0 || read.team.sealed !== true) return null;
  const lead = o.leadKey || o.key;
  const held = lead ? await heldTeam(folder, { key: lead }) : { team: null, reason: "no signing key was named" };
  if (!held.team) throw new Error("the team file at " + read.at + " seals this catalog and is not this Studio's own: " + held.reason + "; nothing was written");
  const key = teamKeyOf(o.teamKeys, held.team.id, held.team.epoch);
  if (!key) throw new Error("the team at " + path.resolve(folder) + " seals this catalog, and this Studio does not hold the team's"
    + " current key; nothing was written"); /* plant:txrw-rw1-7 */
  const tf = o.teamsFile || (o.userData ? teamsFile(o.userData) : null);
  if (tf) clearKeyPending(tf, held.team.id, Number(held.team.epoch));
  if (Array.isArray(o.pendingKeys)) {
    o.pendingKeys = o.pendingKeys.filter((e) => Number(e) > Number(held.team.epoch));
  } else if (o.pendingKeys && typeof o.pendingKeys === "object" && Array.isArray(o.pendingKeys[held.team.id])) {
    o.pendingKeys[held.team.id] = o.pendingKeys[held.team.id].filter((e) => Number(e) > Number(held.team.epoch));
  }
  /* A team file older than a key this Studio holds is a rollback: a desk removed at the newer epoch still holds the older
     epoch's key and may write its older file back. Nothing is sealed for the older epoch, and nothing goes out in the clear. */
  const newer = newestEpochHeld(o.teamKeys, held.team.id, pendingEpochs(o.pendingKeys, held.team.id)); /* plant:rs920-pending */
  if (newer !== null && newer > Number(held.team.epoch))
    throw new Error("the team file at " + read.at + " is older than a team key this Studio holds, so this is an older file"
      + " of the team's written back; nothing was written");
  homes.forEach(h => {
    const rel = path.relative(path.resolve(folder), path.resolve(h));
    if (!rel || (!rel.startsWith("..") && !path.isAbsolute(rel)))
      throw new Error("the catalog is kept in the clear at " + path.resolve(h) + ", inside the folder it would be published"
        + " to sealed; nothing was written");
  });
  return { team: held.team.id, epoch: held.team.epoch, key };
}

/* NOTHING IN THE CLEAR INTO A SEALED TEAM'S PLACE (board 962 stage 6, 3.1, widened by finding 4). A catalog the team does
 * not list, with no seal mark of its own, used to go out in the clear wherever the folder's team file did not list it; a catalog
 * taken off a team, or pointed at a team's folder by Change, would then sit there readable by anyone who reads the share. So a
 * publish with no sealing is refused, with nothing written, where the folder holds a team file that says sealed (this Studio's or
 * another's, verified or not), or where this computer's teams file keeps the folder, or the share it mirrors (`o.shown`), as a
 * sealed team of this Studio's that the lead has not turned to Plain here (`o.unsealed`). A team file that does not read is refused
 * by sealedByFile before this. */
const CLEAR_INTO_SEALED = "{FOLDER} is the place of a sealed team, and this catalog is not one of its catalogs, so it was not"
  + " published there in the clear. Nothing was written.";
async function clearRefused(folder, o) {
  const opts = o || {}, at = path.resolve(String(folder));
  const shownAt = opts.shown ? path.resolve(String(opts.shown)) : at;
  const read = await readTeam(at);
  if (read.team && read.team.sealed === true) throw refuse(CLEAR_INTO_SEALED, { FOLDER: shownAt });
  const tf = opts.teamsFile || (opts.userData ? teamsFile(opts.userData) : null);
  if (!tf) return;
  const same = (a, b) => (process.platform === "win32" ? a.toLowerCase() === b.toLowerCase() : a === b);
  const ids = new Set();
  for (const f of new Set([at, shownAt])) {
    const t = teamForFolder(tf, f);
    if (t) ids.add(t);
    for (const w of relayTeams(tf)) if (w.folder && same(path.resolve(String(w.folder)), f)) ids.add(w.team);
  }
  const plain = [].concat(opts.unsealed || []).map(String);
  for (const t of ids) {
    const kept = keptTeam(tf, t);
    if (kept && kept.sealed === true && plain.indexOf(String(t)) < 0) throw refuse(CLEAR_INTO_SEALED, { FOLDER: shownAt });
  }
}

/* ONCE SEALED, SEALED (the test architect's read of S6's Studio half). A project whose lead has chosen Sealed for a team
 * (setTeamSealed, src/studio.mjs), or that has published sealed for one, keeps a row for it in its own record (src/on-teams.cjs), and from then
 * on the team file at the folder can no longer send it out in the clear: a file deleted, unsigned, saying not sealed or
 * dropping the catalog leaves the share untouched. Only the lead's own Plain, made in this Studio and handed in as
 * `o.unsealed` (team ids), lets it out in the clear again. */
async function sealingFor(folder, id, homes, o, mark) {
  const sealing = await sealedByFile(folder, id, homes, o);
  /* The key is the one of the team the file at the folder names, and that is the team this copy is for. */
  if (sealing && mark && String(sealing.team) !== String(mark))
    throw new Error("the team file at " + path.resolve(folder) + " is another team's; nothing was written"); /* plant:ct-seal-own */
  if (sealing) return sealing;
  if (!mark || [].concat(o.unsealed || []).map(String).indexOf(String(mark)) >= 0) {
    await clearRefused(folder, o); /* plant:clear-into-sealed */
    return null;
  }
  const read = await readTeam(folder);
  const lead = o.leadKey || o.key;
  const held = read.team && lead ? await heldTeam(folder, { key: lead }) : null;
  const why = !fs.existsSync(read.at) ? "the folder holds no team file now"
    : !held || !held.team ? "the team file at " + read.at + " is not this Studio's own"
      + (held && held.reason ? ": " + held.reason : "")
    : held.team.id !== String(mark) ? "the team file at " + read.at + " is another team's"
    : "the team file at " + read.at + " says it does not seal this catalog, and only Plain on the Desks screen turns sealing off";
  throw new Error("this project has published sealed for team " + mark + ", and " + why + "; nothing was written");
}

/* THE CONTENT OF AN EDITION, the one place it is made: the draft with its revision and edition on it, dated, floored, noted and hashed.
   A publish calls it with the next rev and edition and goes on to lint, sign and write; the export of a catalog as it stands
   (catalogAsItStands) calls it with the rev and edition the catalog already has, signs nothing and writes nothing of the
   archive, so the file a desk reads is built by the same steps as an edition and cannot come to a different view of a card.
   `c.answeredFor(catalog)` returns the answered flags to carry (a publish asks the team's record; the export asks nobody). */
async function editionContent(c) {
  const { F, home, project, draft, before, rev, edition } = c;
  const revOf = (v) => (Number.isFinite(+v) ? +v : 0);
  /* The published document: the draft with its revision and edition on it, and the engine's
     own content hash recomputed last, because the hash covers everything but itself. */
  const catalog = Object.assign({}, draft, { rev, date: edition });
  delete catalog.hash; delete catalog.sig;
  if (catalog.cards) catalog.cards = unmarked(catalog.cards); /* a draft may still hold them; no edition does */
  /* DATE MODIFIED (board 982, src/dated.mjs): each card, shelf and request new or changed against the edition before is
     dated from what Studio recorded, never from this clock, before the lint, the hash and the signature, which cover it.
     The journal counts only while it is this edition's: Studio starts it again at each publish of its own (journalFrom,
     src/studio.mjs), and one left from before a publish made elsewhere would date a change by an older one. */
  const acceptances = acceptancesSince(home);
  let changes = null;
  if (c.fromProject) {
    try { changes = readJson(path.join(home, CHANGES_FILE)); } catch { changes = null; }
    if (changes && changes.since != null && revOf(changes.since) !== revOf(project.rev)) changes = null;
  }
  Object.assign(catalog, datesFor({ before, doc: catalog, journal: changes, acceptances: acceptances.reviews, parseKey,
    edited: c.fromProject ? project.edited : null, F }));
  /* THE OLDEST DESK THIS EDITION ASKS FOR is the floor this line of Studio writes for, raised only by a feature the edition
     uses that older desks cannot show (src/engine-floor.mjs; the version policy, point 1). Whatever the draft carried, an
     import of a newer desk's file included, does not raise it. */
  catalog.minEngine = minEngineFor(catalog); /* plant:p1-min-engine */
  /* THE LEAD'S NOTE FOR THIS EDITION, written before the hash and the signature because both
     cover it. It is the engine's own `notes` table (text by language), which the desk's offer
     shows; it is not the archive's notes.md, which stays the author's account of the revision.
     Nobody gave a note, or every box was blank, and the edition carries none, not even an older
     note the draft brought in; a draft without one publishes as its own to the byte. */
  const lead = leadNotesOf(c.leadNotes, catalog.langs);
  if (lead) catalog.notes = lead; else delete catalog.notes;
  /* An older Studio stamped a mark on an edition it published; a draft that carries one (it travels with a copied project) goes out
     without it, before the hash and the signature, both of which cover every key. */
  delete catalog.evaluation;
  const answered = c.answeredFor ? c.answeredFor(catalog) : [];
  if (answered.length) catalog.answered = answered;
  else delete catalog.answered;
  catalog.hash = F.contentHash(catalog);
  return { catalog, acceptances };
}

/* NOTHING WOULD CHANGE FOR ANYONE: every team's file is the last revision sent, and a publish would
   write that revision again (its number, date and note aside) with no answer to a flag it does not carry. Any doubt is false. */
async function nothingNew(home, project, draft, o) {
  const sent = sentIn(home), last = sent[sent.length - 1], rows = teamsOf(project), at = standsAt(project, o);
  /* A revision still owed is itself something to send, and this computer's copy of the team's file already holds it. */
  if (!last || !rows.length || at.length !== rows.length || owedLast(home, project)) return false; /* plant:nn-owed */
  try {
    const before = archivedCatalog(home, last), report = readJson(path.join(home, ARCHIVE, last, REPORT_IN_ARCHIVE));
    if (!rows.every((r) => sealedIn(report).some((x) => x.team === r.team) || (r.sent && r.sent.edition === last))) return false; /* plant:nn-team */
    if (!at.every((p) => revHeld(p.ecAt, String(draft.id || project.id || ""), o.teamKeys) === before.rev)) return false; /* plant:nn-held */
    const carried = new Set((before.answered || []).map((a) => a.f + " " + a.o));
    if (o.answered.some((a) => !carried.has(a.f + " " + a.o))) return false; /* plant:nn-answer */
    const F = await Engine.format();
    const { catalog } = await editionContent({ F, home, project, draft, before, rev: before.rev, edition: last, fromProject: true,
      leadNotes: null, answeredFor: null });
    const bare = (c) => {
      const x = Object.assign({}, undatedDoc(c));
      ["rev", "date", "hash", "sig", "notes", "answered"].forEach((k) => delete x[k]);
      return F.canonical(x);
    };
    return bare(catalog) === bare(before);
  } catch { return false; }
}

/* A CATALOG AS IT STANDS (N14), the file the menu's Export catalog file… writes: the draft as the person has it now, edits since the last
   edition included, a catalog never published too. It is built by editionContent, the steps an edition is, at the rev and edition the catalog
   already has (nothing is counted past them: no edition is made, nothing is archived and the project's record does not move), and it is
   NOT SIGNED, so a desk takes it as a personal catalog and the team's key vouches for nothing it holds. `base` is the edition it
   stands on ({edition, rev}), null before the first publish. The lint is not a gate here: the file is a copy of work in progress,
   and a desk says what it finds as it says it of any file. */
async function catalogAsItStands(dir) {
  const read = readProject(path.resolve(String(dir || "")));
  const { project, draft } = read, home = read.dir;
  const taken = editionsIn(home);
  const last = taken.length ? taken[taken.length - 1] : null;
  const before = last ? archivedCatalog(home, last) : null; /* plant:cf-never */
  const revOf = (v) => (Number.isFinite(+v) ? +v : 0);
  const rev = Math.max(revOf(project.rev), before ? revOf(before.rev) : 0) || revOf(draft.rev);
  const edition = last || project.edition || draft.date || "";
  const F = await Engine.format();
  const { catalog } = await editionContent({ F, home, project, draft, before, rev, edition, fromProject: true, leadNotes: null, answeredFor: null });
  return { catalog, text: json(catalog), base: last ? { edition: last, rev: before && Number.isFinite(+before.rev) ? +before.rev : null } : null }; /* plant:cf-hash */
}

/**
 * @param {object} o
 *   o.project   a project folder, or
 *   o.csv       a CSV to import into a project held in memory
 *   o.folder    where the .ec goes. Defaults to the project folder.
 *   o.places    in its place, for a catalog on teams: [{team, folder}], one for each. The revision, its signature and its archive are made
 *               once; the seal and the write are each team's own, and so is what came of them (`places` in the answer). A place that cannot
 *               take the revision is owed it (its row, src/on-teams.cjs) and sent it later by sendOwed; where none can, nothing is published.
 *   o.fileName  the file's name on a project's first publish, as text: its slug is used. Handed
 *               once the name is fixed and different, it is a fault of the caller.
 *   o.press     the name the window gave this press, kept in the revision's report.
 *   o.marksAfter the caller has marks of its own to make, and takes `publishing` off the record after them.
 *   o.notes     the author's notes for this revision. Absent, the archive's are made of o.leadNotes (leadNoteText).
 *   o.leadNotes the lead's note for this edition, {code: text} over the catalog's languages. It is
 *               written into the edition itself, where a desk's offer shows it; o.notes is not.
 *   o.override  a note permitting publication over lint errors. Refuses without one.
 *   o.now       a fixed clock, for the determinism gate. Defaults to the real one.
 *   o.key       a signing key file (src/sign.mjs). Absent, the catalog goes out unsigned.
 *   o.passphrase the passphrase that opens it. Given a key and no passphrase this refuses
 *               rather than publishing unsigned: a person who named a key meant to sign, and
 *               a file that quietly went out unsigned would be discovered at a desk.
 *   o.ring      false to publish signed and write no ring beside the .ec. Anything else, a
 *               signed publish merges this key's entry for this catalog into etiuda-ring.json
 *               in the same folder, adding to whatever is already there.
 *   o.archive   a folder to archive into. Defaults to <project>/archive, and in the CSV shape
 *               to <folder>/.studio, which the desk's own listing cannot see: it lists *.ec in
 *               the folder itself and does not recurse (shell/main.js ecFilesIn).
 *   o.licenceFile the licence to act on; else STUDIO_LICENCE_FILE, else the one in o.userData.
 *   o.trustedKey, o.released  a development tree's alone (src/licence.mjs, contextFor).
 *   o.teamKeys  the team keys this Studio holds, {team id: {epoch: 32 bytes}}: the one for the epoch of a team at
 *               the folder that seals this catalog is what the share's copy is sealed with (sealingFor).
 *   o.pendingKeys epochs kept ahead of the team file, {team id: [epoch]} or one list: a key kept for a removal
 *               whose write has not landed is not a newer epoch than the file (board 920).
 *   o.leadKey   the lead's key file, read for its public half only, so a team file at the folder can be known as this
 *               Studio's own without signing the catalog. Defaults to o.key.
 *   o.unsealed  the team ids the lead has turned to Plain in this Studio: a project that published sealed for one of
 *               them may publish in the clear again, and forgets that it sealed.
 */
/* WHAT THE COVER SHOWED IS WHAT GOES OUT. The lead confirms over the counts the cover showed, and a note over an error is written
   over the errors it listed; a draft changed after the cover read it (`shown`, its print then, which the cover hands back with
   Confirm) is not published, and the page shows the cover again with the counts as they are now. No print, no cover: a caller
   with none (the command line) publishes as before. */
function draftPrint(draft, F) {
  const c = Object.assign({}, draft);
  delete c.hash; delete c.sig;
  return F.contentHash(c);
}
function coverOutdated(shown, draft, F) { return typeof shown === "string" && !!shown && draftPrint(draft, F) !== shown; }
/** The edition's dates in the draft are no change of a person's: a list of changes that named the draft before them names it after them. */
function listFollows(home, hash) {
  const at = path.join(home, CHANGES_FILE);
  try {
    const raw = fs.readFileSync(at), j = JSON.parse(raw.toString("utf8").replace(/^\uFEFF/, ""));
    if (!j || !j.draft || j.draft !== hash.was) return;
    j.draft = hash.now;
    writeWhole(at, json(j), { was: raw });
  } catch { /* no list, or one that cannot be written: the publish stands */ }
}

async function publishFull(o) {
  const opts = o || {};
  if (!opts.project && !opts.csv)
    throw new Error("publish wants a project folder or a CSV");

  let project, draft, home, draftAt = null, importReport = null, listedTo = 0;
  if (opts.project) {
    /* The last change listed as the draft is read: one after it is not in this edition, and stays on the list (src/studio.mjs journalFrom). */
    try { listedTo = Number(readJson(path.join(path.resolve(opts.project), CHANGES_FILE)).n) || 0; } catch { /* none, or none to be read: nothing is taken as published */ }
    const p = readProject(path.resolve(opts.project));
    project = p.project; draft = p.draft; home = p.dir; draftAt = p.draftAt;
  } else {
    const made = await importCsv({ file: opts.csv, primary: opts.primary || null,
                                   id: opts.id || null });
    draft = made.catalog; importReport = made.report;
    project = { id: draft.id, rev: 0, edition: "" };
    home = path.resolve(opts.archive || path.join(path.resolve(opts.folder || "."), ".studio"));
  }
  const rows = opts.project ? teamsOf(project) : [];
  const places = Array.isArray(opts.places) && opts.places.length ? opts.places.map((p) => ({ team: String(p.team), folder: path.resolve(p.folder) }))
    : [{ team: rows.length ? rows[0].team : "", folder: path.resolve(opts.folder || home) }];
  const folder = places[0].folder;
  const archiveHome = path.resolve(opts.archive || home);
  /* The CSV shape keeps <id>.ec, which tests/round-trip.mjs is the contract of. */
  const ecName = opts.project
    ? await publishedName(home, archiveHome, project, draft, places.map((p) => p.folder), opts.fileName, opts.teamKeys)
    : String(draft.id) + ".ec";
  for (const p of places) p.ecAt = path.join(p.folder, ecName);

  /* ---- the licence: a trial or paid period past its end, and no licence at all, are what it refuses ---
     A valid licence publishes, whatever day its build was released. A missing or unusable file is no licence
     (board 745). The state is always computed here from the file, never handed in whole, so no
     caller can publish past a pause by describing a licence it does not have. A licence's clock is
     the newest time the shell has seen, handed in as `seen` with the licence it verified for a held
     read (src/licence.mjs, review xi, A1 and A4), and never an archive folder's name (B6). */
  const licFile = licenceFileFor(opts);
  const lic = await licenceState(readLicenceFile(licFile),
    { file: licFile, trustedKey: opts.trustedKey, released: opts.released, now: opts.now,
      seen: opts.seen && typeof opts.seen === "object" ? opts.seen : undefined });
  /* THE LICENCE FILE GOES AS AN EVERYDAY ENTITLEMENT (as carried out): this Studio's own seat
     certificate publishes, and so does a licence the root signed by hand, the one narrow path; a licence the service issued is read as none. */
  const byHand = lic.root === true;
  if (!seatHolds(opts, licFile) && !(byHand && lic.canPublish)) { /* plant:publish-entitled */
    if (byHand && lic.status === "trial-ended") throw refuse(TRIAL_PAUSED, { DATE: lic.trial.until });
    if (byHand && lic.status === "paid-ended") throw new Error("the paid period ended on " + lic.paidUntil + ", so nothing was published");
    /* Reached by no screen: the shell stops a Studio that holds no licence at the door, before any act (shell/main.js worksNow). */
    if (lic.status === "none" || !byHand) throw new Error("this Studio holds no licence it can use, so nothing was published");
    throw new Error("a licence state of " + lic.status
      + " refused publishing, and only a trial or paid period past its end, or no licence may");
  }

  /* ---- bump, stamp, hash --------------------------------------------------------------- */

  const F = await Engine.format();
  if (opts.project && coverOutdated(opts.coverShowed, draft, F))
    throw Object.assign(new Error("the catalog changed while the cover was open, so nothing was published"), { refusal: "changed" }); /* plant:pl1-cover-showed */
  const rules = editionRules(opts.now == null ? null : opts.now);
  const taken = editionsIn(archiveHome);
  const sent = sentIn(archiveHome), previous = sent.length ? sent[sent.length - 1] : null;
  const before = previous ? archivedCatalog(archiveHome, previous) : null;
  /* The lead is not stopped by a newer edition at the destination: this one goes above it, and the press says the folder held it. */
  const catalogId = String(draft.id || project.id || ""), leadPub = leadPubOf(opts.leadKey || opts.key);
  const place = { places, id: catalogId, teamKeys: opts.teamKeys, leadPub };
  /* Kept before the write below replaces it; and one the cover did not name (`coverNewer`, the newest it did, 0 for none) is said first. */
  const { ahead, newer } = opts.project ? newerHeld(archiveHome, project, place) : { ahead: revAhead(archiveHome, project, place), newer: null };
  const { rev, folderNewer } = ahead;
  if (newer && Number.isSafeInteger(opts.coverNewer) && newer.rev > opts.coverNewer)
    throw Object.assign(new Error("the team took a newer revision while the cover was open, so nothing was published"), { refusal: "changed" });
  const edition = nextEdition(rules, project.edition || draft.date || "", archiveHome, taken);

  /* The published document, made by editionContent above; the flag plan is kept for the commit at the end of the publish. */
  let flagPlan = { answered: [], newlyChanged: [] };
  const { catalog, acceptances } = await editionContent({ F, home, project, draft, before, rev, edition, fromProject: !!opts.project,
    leadNotes: opts.leadNotes,
    answeredFor: opts.project ? (cat) => {
      flagPlan = answeredForCatalog(home, cat, {
        places, teamKeys: opts.teamKeys, removed: opts.removed,
        userData: opts.userData, teamsFile: opts.teamsFile,
      });
      return flagPlan.answered;
    } : null });

  /* ---- validate what will be written, and refuse unless an override note says otherwise ---
   *
   * THE LINT JUDGES THE PUBLISHED CATALOG, NOT THE DRAFT, and the difference is not academic.
   * A draft carries the hash it had when it was last written, so the first edit an author makes
   * leaves a hash that is no longer the hash of what the file holds - which the engine's reader
   * calls an error. Linting the draft would therefore refuse every catalog anybody had touched,
   * and the author's only recourse would be an override note over a defect that does not exist.
   * So the hash is stripped and recomputed above, and what is linted here is the exact document
   * that is about to be written. Nothing has been written at this point: a refusal costs no
   * edition and leaves no folder.
   */
  const engineLint = lintOf(catalog);
  const found = awaitingOf(catalog, engineLint, F.contentHash);
  const awaiting = found.rows;
  const lint = verdictOf(engineLint, found.classed, catalog);
  const override = String(opts.override || "").trim();
  /* A former scenario token, or a marker line in a reply of one text, refuses whatever the note says (src/placeholders.mjs noteless). */
  const unnoted = lint.errors.filter(isNoteless); /* plant:publish-noteless */
  const held = (l) => { const s = heldMarkerSaid(Engine.bodyRules, catalog, l); return s && say(s.frame, s.vars); };
  if ((lint.errors.length && !override) || unnoted.length) {
    const e = new Error(unnoted.length ? refusalLine({ errors: unnoted }, true, held) : refusalLine(lint));
    e.lint = lint;
    e.awaiting = awaiting;
    e.refusal = "lint";
    throw e;
  }

  /* ---- what changed ------------------------------------------------------------------- */

  const diff = diffCatalogs(before || {}, catalog, F.canonical);

  /* ---- counts, by the pinned shell's rules through the file it is about to write --------
     ecCounts itself, sliced (src/engine.mjs countRules), so the release notes and a desk's Library
     row cannot disagree: a macro is a body block, and intents are counted only where a request has
     a clause in the primary language, as the desk counts them (board 858, P5). */

  const desk = Engine.countRules().ecCounts(catalog);
  const counts = {
    ...replyCounts(catalog),
    macros: desk.macros,
    intents: desk.intents,
    cats: desk.cats,
  };

  /* ---- sign, if a key was named -----------------------------------------------------------
   *
   * AFTER THE LINT AND BEFORE THE WRITE, and it is the last thing that touches the document.
   * The signature covers the finished payload with its own value absent, so anything edited
   * afterwards - a field added, a null normalised away, a hash recomputed - invalidates it
   * silently. `published` is therefore what both writes below take, and nothing may be assigned
   * into it past this point.
   *
   * A REFUSAL HERE COSTS NOTHING, because nothing has been written yet: a wrong passphrase
   * leaves no edition, no archive folder and no half-signed file on the share.
   */
  let sig = null, published = catalog, ringEntry = null, open = null;
  if (opts.key) {
    const read = readKeyFile(opts.key);
    if (!read) throw new Error("no signing key file at " + path.resolve(String(opts.key)));
    if (!opts.passphrase) throw new Error("the key file at " + read.file + " needs its"
      + " passphrase; pass one with --passphrase-file or in STUDIO_KEY_PASSPHRASE");
    open = unlockKey(read, opts.passphrase);
    published = await signCatalog(catalog, { privateKey: open.privateKey, keyId: open.keyId });
    sig = { alg: published.sig.alg, keyId: published.sig.keyId };
    /* THE RING, PLANNED HERE AND WRITTEN BELOW (board 605). A signature is worth nothing until a
       desk is told which key to trust for this catalog, and that binding cannot be made earlier
       than this: a key is generated with no catalog in view, and the id is only certainly right
       at the moment the key signs the document that declares it. So the entry is written at
       publish, into the folder the .ec goes to, and a key that has never signed anything has no
       entry anywhere. src/ring.mjs says the rest, including why writing it beside the catalog is
       a convenience rather than the trust.
       THE DRY RUN IS WHAT KEEPS THE REFUSAL FREE: a ring Studio cannot read, or a catalog id the
       format would drop, refuses here where nothing has been written, beside the wrong-passphrase
       refusal and for the same reason. `ring: false` turns the whole thing off for a publish that
       is not meant to carry trust anywhere. */
    if (opts.ring !== false) {
      ringEntry = await entryFor(read, catalog.id);
    }
  }
  /* WHAT KEEPS ONE PLACE FROM TAKING THE REVISION IS THAT PLACE'S ALONE. Every check below is asked of each before anything is written, and
     only where no place is left is the publish refused, in the words of the first. */
  const each = async (act) => {
    for (const p of places) if (!p.fault) { try { await act(p); } catch (e) { if (e && e.stopped) throw e; p.fault = e; } } /* plant:ct-each-own */
    if (places.every((p) => p.fault)) throw places[0].fault;
  };
  if (ringEntry) await each((p) => addToRing(ringPath(p.folder), ringEntry, { dry: true }));

  /* ---- seal, where the team beside the catalogs says so: decided before anything is written --- */
  await each(async (p) => { p.sealing = await sealingFor(p.folder, catalog.id, [home, archiveHome], opts, p.team && !(teamRow(project, p.team) || {}).plain ? p.team : null); });
  /* NO UNSIGNED EDITION AFTER SIGNED ONES, refused here, after the team's own refusals and still before anything is written. */
  if (!opts.key && places.some((p) => signedEarlier(archiveHome, p.ecAt, String(draft.id || project.id || ""), opts.teamKeys)))
    throw refuse(SIGNED_BEFORE, {}, SIGNED_BEFORE_CLI); /* plant:s1-signed-before */

  /* ---- write: the archive, then what each team is owed, then each team's place -----------------
     A desk is only ever given an edition the archive holds: it is staged beside the archive and
     renamed in whole, the places take it after, and where none does it is taken back out. For a catalog on
     teams the project's record claims the edition, owed to every team, between the two: a cut before the claim
     leaves the catalog as it was, and one after it the staged edition for finishPublish and the rest to sendOwed. */
  await each((p) => {
    if (fs.existsSync(p.ecAt) && !holdsId(p.ecAt, catalog.id, opts.teamKeys))
      throw refuse(TAKEN_REFUSAL, { FOLDER: p.folder, FILE: ecName });
    /* A record that lost a name change leaves the file under the new name: a second file with this id would list as a second catalog. */
    const twin = opts.project && !fs.existsSync(p.ecAt) ? copyOf(p.folder, catalog.id, ecName, opts.teamKeys) : "";
    if (twin) throw refuse(fixedName(home, project, String(catalog.id), archiveHome)
      ? ELSEWHERE_REFUSAL : COVER_ELSEWHERE_REFUSAL, { FOLDER: p.folder, FILE: twin });
  });
  const archiveAt = path.join(archiveHome, ARCHIVE, edition);
  if (fs.existsSync(archiveAt))
    throw refuse("the archive already holds {E} at {P}; an archived revision is immutable and"
      + " this one would have been written over", { E: edition, P: archiveAt });
  const staging = path.join(archiveHome, ARCHIVE + "." + edition + "." + process.pid + ".tmp");
  const dropFolder = (p) => { try { fs.rmSync(p, { recursive: true, force: true }); } catch { /* gone */ } };
  /* THE ARCHIVE'S NOTE: the caller's own words, else the lead's note the edition carries, by the one rule (leadNoteText). */
  const noteWords = opts.notes ? String(opts.notes).trim() : catalog.notes ? leadNoteText(catalog.notes, catalog.langs) : ""; /* plant:archive-note-of-lead */
  const notesContent = noteWords || NO_NOTES;
  /* The notes are headed by the project's name, or the CSV's in that shape. */
  const notes = releaseNotes({
    name: opts.project ? projectName(home, project) : path.basename(path.resolve(opts.csv), path.extname(opts.csv)),
    id: catalog.id, rev, edition, counts, lint, awaiting, diff, previous,
    previousRev: before && before.rev != null && Number.isFinite(+before.rev) ? +before.rev : null, /* plant:txrd-rd7-8 */
    langs: (catalog.langs || []).map(l => l.code),
    notes: noteWords,
    override: override || null, pin: Engine.pin().commit, sig,
  });
  const report = {
    kind: "etiuda-studio-publish-report", schema: 1,
    id: catalog.id, rev, edition, hash: catalog.hash, file: ecName,
    /* The person who published it, by the name of the account signed in here; the desks' file says nothing of them. */
    ...(typeof opts.by === "string" && opts.by.trim() ? { by: opts.by.trim() } : {}),
    /* The press that made it, as the window named it (pressesIn). */
    ...(typeof opts.press === "string" && opts.press ? { press: opts.press } : {}),
    /* The teams and epochs its copies are sealed for, and null where it went out in the clear. */
    sealed: places.some((p) => p.sealing) ? places.filter((p) => p.sealing).map((p) => ({ team: p.sealing.team, epoch: p.sealing.epoch })) : null,
    /* What a desk will be told to trust, and null where the file went out unsigned. The
       signature's own value is NOT kept here: the archived catalog carries it, and a second
       copy of it in a report is a second thing to keep in step. */
    sig, counts, previous,
    lint: { errors: lint.errors.length, warnings: lint.warnings.length,
            errorLines: lint.errors.slice().sort(), warningLines: lint.warnings.slice().sort(),
            /* What the pinned engine said before the state took its share of it, so that an
               archived report can be read against that engine's own output. */
            raw: { errors: lint.raw, warnings: lint.rawWarnings },
            awaiting: awaiting.length,
            awaitingLines: awaiting.map(a => a.lang
              + (a.cards == null ? "" : ": replies lacking text: " + a.cards)).sort() },
    override: override || null,
    diff: summary(diff),
    pin: Engine.pin().commit,
    importReport: importReport
      ? { errors: importReport.errors, warnings: importReport.warnings,
          counts: importReport.counts }
      : null,
  };
  /* THE CLAIM: this edition is the project's, owed to every team, with `publishing` until the last write below (finishPublish). */
  const claims = opts.project && (places.some((p) => p.team) || othersOf(project).some((r) => r.state === "on"));
  /* Made from the record as it stands at the write (src/stamp-project.mjs): only this publish's own fields and the rows of the teams it wrote
     to change, so a team added, given back or given away meanwhile keeps its row. */
  const rowIn = (cur, p) => (p.team ? rowsOf(cur).find((r) => r.team === p.team) : p.sealing ? { team: p.sealing.team, folder: p.folder } : null);
  const record = (cur, more) => {
    let next = Object.assign({}, cur, { rev, edition, id: catalog.id, fileName: ecName });
    delete next.draftFrom; delete next.publishing; delete next.listedTo;
    Object.assign(next, more);
    for (const p of places) {
      const row = rowIn(next, p);
      if (!row) continue;
      next = withRow(next, plainRow(p.done && !row.relay ? sentRow(row, rev, edition) : owingRow(row, edition, p.fault ? whyOf(p, row) : ""),
        p.fault ? row.plain === true : !p.sealing));
    }
    return next;
  };
  /* A team that came to the catalog while this publish ran has the revision before it, so it is owed this one. */
  const joined = (cur) => teamsOf(cur).filter((r) => !places.some((p) => (p.team || (p.sealing && p.sealing.team)) === r.team)
    && !owedOf(r).includes(edition) && !(r.sent && r.sent.edition === edition)).reduce((n, r) => withRow(n, owingRow(r, edition, "")), cur); /* plant:ct-joined-owed */
  /* The claim taken back: this publish's fields and rows as they were, and the edition owed to nobody. */
  const unclaimed = (cur) => {
    let next = Object.assign({}, cur);
    for (const k of ["rev", "edition", "id", "fileName", "draftFrom", "publishing", "listedTo"]) if (project[k] === undefined) delete next[k]; else next[k] = project[k];
    for (const r of rowsOf(next)) {
      const was = places.some((p) => p.team === r.team) ? rowsOf(project).find((x) => x.team === r.team) : null;
      const owed = owedOf(r).filter((e) => e !== edition), row = was || Object.assign({}, r, { owed });
      if (!was && !owed.length) { delete row.owed; delete row.why; }
      next = withRow(next, row);
    }
    return next;
  };
  /* The acceptances (read above, where they date what they landed) go into the edition, and the mark that stops them
     being counted into a second one is set only once the share holds it. The review log lives in the project folder, so
     the CSV shape has none and the record is written all the same, saying that nothing was decided. */
  let claimed = false;
  const takeBack = () => { if (claimed) { try { stampProject(home, project, unclaimed); } catch { /* it owes an edition the archive does not have: the next start puts the record right */ } } };
  try {
    [...stagedOf(archiveHome, edition), ...stagedOf(archiveHome, edition, REFUSED)].forEach(dropFolder); /* one an earlier stop left is not this edition */
    fs.mkdirSync(staging, { recursive: true });
    writeWhole(path.join(staging, CATALOG_IN_ARCHIVE), json(published));
    fs.writeFileSync(path.join(staging, NOTES_IN_ARCHIVE), notesContent + "\n", "utf8");
    writeWhole(path.join(staging, RELEASE_IN_ARCHIVE), notes);
    writeWhole(path.join(staging, REPORT_IN_ARCHIVE), json(report));
    writeWhole(path.join(staging, ACCEPTANCES_IN_ARCHIVE), json(acceptanceRecord({ id: catalog.id, rev, edition, previous, diff, acceptances })));
    fs.mkdirSync(path.join(archiveHome, ARCHIVE), { recursive: true });
    if (claims) try { stampProject(home, project, (cur) => record(cur, { publishing: edition, listedTo })); claimed = true; } catch { /* asked again at the end, and said there */ } /* plant:ct-claim */
    renamePatiently(staging, archiveAt);
  } catch (e) { takeBack(); dropFolder(staging); throw e; }

  if (opts.stopAfter === 0) throw new Error("stopped after the claim, as the gate asked");

  let written = 0;
  try { await each(async (p) => {
    const { ecAt, sealing } = p;
    fs.mkdirSync(p.folder, { recursive: true });
    /* Read again at the write, and written only over the bytes this look was of: a revision that landed there since the rev above was counted,
       another computer's of the same instant too, is not written over. */
    await redoOnStale(async () => {
      let was = null;
      try { was = readPatiently(() => fs.readFileSync(ecAt)); } catch (e) { if (!e || e.code !== "ENOENT") throw e; }
      const nowRev = revHeld(ecAt, String(catalog.id), opts.teamKeys);
      if (nowRev >= rev) throw Object.assign(refuse(MOVED_ON_REFUSAL, { FILE: ecName, REV: nowRev }), { other: true }); /* plant:r2-moved-on */
      /* And the team file, for a sealed edition: a removal another Studio of the team made since the seal's epoch was chosen above
         (a new epoch, the editions resealed) is not written over by a seal under the old epoch, which the removed desk still opens. Nothing
         is written, the archive gives the edition back, and the next publish seals under the team's current key, or says this Studio does not hold it yet. */
      if (sealing) {
        const lead = opts.leadKey || opts.key;
        const now = lead ? await heldTeam(p.folder, { key: lead }) : null;
        if (!now || !now.team || String(now.team.id) !== String(sealing.team) || Number(now.team.epoch) !== Number(sealing.epoch))
          throw refuse(KEY_MOVED_REFUSAL, { FILE: ecName }); /* plant:r1-key-moved */
      }
      if (was && !holdsId(ecAt, catalog.id, opts.teamKeys)) throw refuse(TAKEN_REFUSAL, { FOLDER: p.folder, FILE: ecName });
      /* Whole or not at all (src/whole-write.cjs). The sibling it goes through does not end in .ec,
         so a desk listing the share never offers it. */
      const put = (o) => writeWhole(ecAt, sealing ? json(Engine.sealRules().sealCatalog(sealing.key, sealing.team, sealing.epoch, json(published)))
        : json(published), o); /* plant:ct-seal-each */
      /* a lock left behind that this account may not remove guards nothing: the look above stands alone */
      try { put({ was }); } catch (e) { if (!e || !e.stuck) throw e; put(); } /* plant:r2-same-instant */
    }).catch((e) => { throw e && (e.stale || e.locked) ? refuse(BUSY_THERE_REFUSAL, { FILE: ecName }) : e; });
    p.done = true; written++;
    if (opts.stopAfter === written) throw Object.assign(new Error("stopped after " + written + " places, as the gate asked"), { stopped: true });
  }); } catch (e) {
    if (e && e.stopped) throw e;
    /* Renamed out before it is removed, so a removal cut short leaves no part edition behind, and to a name finishPublish does not take up:
       this edition was refused, and a stop before the claim is taken back must not send it. */
    const out = path.join(archiveHome, REFUSED + "." + edition + "." + process.pid + ".tmp");
    try { renamePatiently(archiveAt, out); } catch { /* the rev counts past it */ } /* plant:ct-refused-out */
    takeBack();
    dropFolder(out);
    throw e;
  }
  /* Beside the catalog and immediately after it, so that the two files a person carries to a
     desk are never a step apart. The merge appends: a second key for this catalog, or another
     publisher's catalog in the same folder, leaves every entry already there where it was. */
  let ring = null;
  if (ringEntry) for (const p of places) if (p.done) {
    try { ring = addToRing(ringPath(p.folder), ringEntry) || ring; } catch (e) { if (places.length < 2) throw e; process.stderr.write("studio  a team's ring could not be written: " + String(e && e.message || e) + "\n"); }
  }
  /* The team file's ring and etiuda-head.json are the relay runner's to write, from the mirror at its next sync. */
  /* The edition is in the folder by now: a review log or a flag store that will not take its mark is said with the result, never thrown as a
     failed publish, which would skip the draft's dates and the project's record below. */
  let marksFault = null;
  const mark = (write) => {
    try { write(); } catch (e) {
      marksFault = marksFault || String(e && e.message || e);
      process.stderr.write("studio  the edition is out, but one of its marks could not be written: " + String(e && e.message || e) + "\n");
    }
  };
  if (acceptances.reviews.length)
    mark(() => markPublished(home, { edition, rev, through: acceptances.through }));
  if (opts.project)
    mark(() => commitPublishedFlags(home, flagPlan.newlyChanged));

  /* THE DRAFT TAKES THE EDITION'S DATES, so it holds what the edition holds and the next publish finds them where the
     desks have them. Read again rather than taken from the start of the publish; its own hash is written over what it now
     holds, as every write of the draft does. Written only over the bytes it read, and redone from a fresh read where another
     Studio saved between, so a card saved meanwhile stays. A draft that cannot be written loses nothing: no comparison reads a date.
     It takes the edition's `answered` too, which the publish wrote and nobody edited, so Changes lists no answer of its own making
     and still lists an edit made to the draft's `answered` afterwards. */
  const draftHash = draftAt ? await draftTakes(draftAt, published, F) : null;

  /* The project's own record moves last, with what came of each place. The edition is in the folder by now, so a record
     that cannot be written is no failure of the publish: it is answered as published, with `recordFault` saying the record
     lags, and the next rev counts past the archive. */
  let recordFault = null;
  if (opts.project) {
    try { stampProject(home, project, (cur) => othersOwe(joined(record(cur, opts.marksAfter ? { publishing: edition, listedTo } : {})), edition)); } catch (e) { recordFault = String(e && e.message || e); } /* plant:pl2-record-after */
    if (recordFault) process.stderr.write("studio  the edition is out, but the project's record could not take it: " + recordFault + "\n");
  }

  const sealedTo = report.sealed;
  /* `answersUnread`: the flag store's path where it could not be read, so this edition carries no answers (answeredForCatalog). */
  return { ec: (places.find((p) => p.done) || places[0]).ecAt, fileName: ecName, edition, rev, folderNewer, archive: archiveAt, counts, lint, awaiting, report, sig,
           places: places.map((p) => ({ team: p.team || (p.sealing ? p.sealing.team : ""), folder: p.folder, ec: p.ecAt, written: !!p.done,
             ...(p.fault ? { why: whyOf(p, teamRow(project, p.team)), fault: String(p.fault && p.fault.message || p.fault) } : {}) })),
           sealed: sealedTo, ring, releaseNotes: path.join(archiveAt, RELEASE_IN_ARCHIVE),
           draftHash, listedTo, recordFault, marksFault, answersUnread: flagPlan.unread || null };
}
/** The record with `edition` owed to each team of another leader that has said yes: the shell sends it them (src/studio.mjs othersOwed). */
const othersOwe = (cur, edition) => withOthers(cur, othersOf(cur).map((r) => (r.state === "on" && !(r.sent && r.sent.edition === edition) ? owingRow(r, edition, "") : r))); /* plant:au-owed */
const REFUSED = ARCHIVE + ".refused";
/** The folders `edition` was staged in beside the archive and not renamed into it, or, by the stem REFUSED, was taken out of it to. */
function stagedOf(home, edition, of) {
  const stem = (of || ARCHIVE) + "." + edition + ".";
  try { return fs.readdirSync(home).filter((n) => n.startsWith(stem) && n.endsWith(".tmp")).map((n) => path.join(home, n)); } catch { return []; }
}
/** What kept a place from taking the revision, as its row keeps it: "folder" where a team's folder does not answer, else "team". A team on
 *  the server has no folder a person could reach, so for one it is always "team" here, and "server" is the shell's word. "other" is a place
 *  another computer's revision came to first, which no retry mends. */
function whyOf(p, row) {
  if (p.fault && p.fault.other) return "other"; /* plant:ct-why-other */
  if (row && row.relay) return "team";
  const code = p.fault && p.fault.code;
  let there = false;
  try { there = fs.statSync(p.folder).isDirectory(); } catch { there = false; }
  return !there || ["ENOENT", "ENOTDIR", "EACCES", "EPERM", "EBUSY", "EIO", "ENETUNREACH", "EHOSTDOWN", "ETIMEDOUT", "UNKNOWN"].includes(code) ? "folder" : "team";
}
/* The draft at `draftAt` with the dates and the answers of the edition `published`: {was, now} of its hash where it was written, else null. */
async function draftTakes(draftAt, published, F) {
    let draftHash = null;
    try {
      draftHash = await redoOnStale(() => {
        const raw = fs.readFileSync(draftAt);
        const was = JSON.parse(raw.toString("utf8").replace(/^\uFEFF/, ""));
        /* The draft comes to hold what the edition holds, so the retired marks leave it too. */
        const cards = was && unmarked(was.cards), held = was && cards !== was.cards ? Object.assign({}, was, { cards }) : was;
        let next = held && typeof held === "object" ? datesIntoDraft(held, published, F) || (held !== was ? held : null) : null;
        if (was && typeof was === "object" && JSON.stringify(was.answered) !== JSON.stringify(published.answered)) { /* plant:fl13-draft-answered */
          next = Object.assign({}, next || was);
          if (published.answered !== undefined) next.answered = published.answered; else delete next.answered;
        }
        if (!next) return null;
        delete next.hash; delete next.sig;
        next.hash = F.contentHash(next);
        writeWhole(draftAt, json(next), { was: raw }); /* plant:esv-dates-compare */
        /* the hash of what stood there, not the one written in it: another program can have changed the one without the other */
        return { was: draftPrint(was, F), now: next.hash };
      });
      if (draftHash) listFollows(path.dirname(draftAt), draftHash);
    } catch (e) { process.stderr.write("studio  the draft could not take the edition's dates: " + String(e && e.message || e) + "\n"); }
    return draftHash;
}
/**
 * A PUBLISH CUT OFF BEFORE ITS END, FINISHED: the project's record claims an edition (`publishing`) whose marks were never made. It was
 * staged whole before the claim, so one not in the archive yet is put there first. The reviews it took in, the flags it answered and the
 * draft's dates are marked from the archive's own copy of it, never from what was decided since. Answers {rev, edition, draftHash} for the caller's own marks, or null where no publish stands unfinished.
 */
async function finishPublish(home) {
  const { project, draftAt } = readProject(home), edition = project.publishing;
  if (typeof edition !== "string" || !edition) return null;
  const at = path.join(home, ARCHIVE, edition), staged = fs.existsSync(at) ? "" : stagedOf(home, edition).find((d) => fs.existsSync(path.join(d, CATALOG_IN_ARCHIVE)));
  if (staged) { fs.mkdirSync(path.join(home, ARCHIVE), { recursive: true }); renamePatiently(staged, at); } /* plant:ct-staged */
  if (!fs.existsSync(path.join(at, CATALOG_IN_ARCHIVE))) return { rev: null, edition, draftHash: null };
  const published = archivedCatalog(home, edition), through = (() => { try { return Number(readJson(path.join(at, ACCEPTANCES_IN_ARCHIVE)).window.lastReview); } catch { return NaN; } })();
  const mark = (write) => { try { write(); } catch (e) { process.stderr.write("studio  a mark of an edition cut off could not be written: " + String(e && e.message || e) + "\n"); } };
  const marks = readLogMarks(home);
  if (Number.isFinite(through) && through > 0 && !marks.some((m) => m && m.edition === edition)) mark(() => markPublished(home, { edition, rev: published.rev, through }));
  mark(() => commitPublishedFlags(home, (Array.isArray(published.answered) ? published.answered : []).filter((a) => a && a.o === "changed").map((a) => a.f)));
  return { rev: published.rev, edition, draftHash: await draftTakes(draftAt, published, await Engine.format()) };
}
const readLogMarks = (home) => { try { const l = readLog(home); return Array.isArray(l.published) ? l.published : []; } catch { return []; } };

/**
 * THE PUBLISHED EDITION COMES ALONG (the test architect's R1, first-hour triage). A project that published before
 * its team moved onto the relay has its latest edition in the place it published to, and the relay's mirror holds none, so the
 * first catch-up of an admitted desk found no catalog. This puts that edition, and the key's entry in the ring, into the mirror
 * the team file has just been written to, sealed as the team's own are, before the first sync.
 *
 * CARRIED, NOT PUBLISHED AGAIN, because the move is the lead's choice of a channel and not of an edition: a second publish cuts
 * rev 2, stamps a new edition, runs the lint over the draft as it stands now (a draft that has changed, or one that published
 * under an override, would refuse the move) and sends the desks content the lead has not pressed Publish for. The carried copy
 * is the archive's own bytes, the edition the desks were already given, signed as it was, so rev and edition stay as they were.
 * It is read from the project's own archive and never from the old place, which may be a share that is gone.
 *
 * WHAT IS CARRIED, ONLY: the newest archived edition, where its signature verifies under this lead's key (a key id that
 * does not verify, a ring entry for another key, or none, would send the desk a catalog it has no reason to trust, so then
 * nothing is carried and the lead's next publish gives the desk its first catalog), where the project's file name is fixed,
 * and where the team file at `o.folder` lists the catalog and seals
 * (sealedByFile, the check a publish makes). A project that never published has no edition and returns null, as the move was.
 * A file of the same name at `o.folder` that is another catalog, or one `o.teamKeys` cannot open as this one, is refused with
 * CARRY_TAKEN_REFUSAL before anything is written (board 962 stage 5); an older edition of this catalog is written over.
 *
 * @param {object} o
 *   o.project   the project folder.
 *   o.folder    the mirror, which already holds the team file.
 *   o.key       the lead's key file (src/sign.mjs); read for its public half only.
 *   o.teamKeys  the team keys this Studio holds, as publishFull takes them.
 * @returns {object|null} what was written ({ec, ring, rev, edition}), or null where nothing was carried.
 */
async function carryEdition(o) {
  const opts = o || {};
  const home = path.resolve(String(opts.project || "")), folder = path.resolve(String(opts.folder || ""));
  const newest = latestEdition(home);
  if (!newest) return null;
  let { catalog } = newest, bytes = null;
  const read = opts.key ? readKeyFile(opts.key) : null;
  const signed = async (c) => !!read && !!c && !!c.sig && c.sig.keyId === read.keyId && await verifySignature(c, read.public);
  /* An edition an earlier key of this lead's signed was signed again at the teams they led when the key was replaced: the same edition, by its
     content's hash, is taken from there. */
  if (read && !await signed(catalog)) { /* plant:r1-signer */
    for (const p of Array.isArray(opts.from) ? opts.from : []) {
      const f = fileHeld(p.ecAt, opts.teamKeys);
      if (f && f.doc.id === catalog.id && f.doc.rev === catalog.rev && f.doc.hash === catalog.hash && await signed(f.doc)) { catalog = f.doc; bytes = f.text; break; } /* plant:ct-carry-resigned */
    }
    if (!bytes) return null;
  }
  if (!read) return null;
  const id = String(catalog.id || "");
  const name = fixedName(home, readProject(home).project, id, home);
  if (!name) return null;
  const sealing = await sealedByFile(folder, id, [home], Object.assign({}, opts, { leadKey: opts.key }));
  if (!sealing || (opts.team && String(sealing.team) !== String(opts.team))) return null; /* plant:ct-carry-own */
  const ecAt = path.join(folder, name);
  /* A file of that name that is not this catalog, or that no team key here opens as this catalog, is another catalog's, and
     writing over it would lose it (board 962 stage 5, section 4). An older edition of this catalog is written over, as before. */
  if (fs.existsSync(ecAt) && !holdsId(ecAt, id, opts.teamKeys)) throw refuse(CARRY_TAKEN_REFUSAL, { FILE: name, FOLDER: folder }); /* plant:ce-taken */
  /* A newer edition of this catalog already in the team's place stays, and so does another computer's of the same number: over it the desks
     would get a lower rev, or two texts under one. The lead's next publish goes above it. */
  if (standsOver(ecAt, id, catalog, opts.teamKeys)) return null; /* plant:r2-carry-newer */
  const entry = await entryFor(read, id);
  addToRing(ringPath(folder), entry, { dry: true });
  if (bytes === null) bytes = newest.text();
  const sealed = json(Engine.sealRules().sealCatalog(sealing.key, sealing.team, sealing.epoch, bytes)); /* plant:r1-seal */
  /* Looked at again, and written only over the bytes of that look, as a publish is. */
  const stood = await redoOnStale(async () => {
    let was = null;
    try { was = readPatiently(() => fs.readFileSync(ecAt)); } catch (e) { if (!e || e.code !== "ENOENT") throw e; }
    if (standsOver(ecAt, id, catalog, opts.teamKeys)) return true;
    try { writeWhole(ecAt, sealed, { was }); } catch (e) { if (!e || !e.stuck) throw e; writeWhole(ecAt, sealed); }
    return false;
  });
  if (stood) return null;
  const ring = addToRing(ringPath(folder), entry); /* plant:r1-ring */
  return { ec: ecAt, ring: ring.file, rev: catalog.rev, edition: catalog.date };
}

/**
 * WHAT ONE TEAM IS STILL OWED, WRITTEN TO ITS PLACE: the last revision, the archive's own bytes, sealed for that team alone. `o` is
 * carryEdition's with `team` and its `folder`, and `ecAt` of every place in `from`. Answers {written, rev, edition}: `written` false where the
 * place still cannot take it, `why` then the row's word, or `there` where a place on the server holds it and waits only for the send; null
 * where the team is owed nothing. "other" is a team that has another revision, "again" one whose revision was set aside: only a new publish
 * brings either level, so nothing is written.
 */
async function sendOwed(o) {
  const home = path.resolve(String(o.project)), { project, draft } = readProject(home), row = teamRow(project, o.team), edition = owedOf(row).pop();
  if (!row || !edition || !editionsIn(home).includes(edition)) return null; /* plant:ct-owed-only */
  const id = String(draft.id || project.id || ""), name = fixedName(home, project, id, home), mine = archivedCatalog(home, edition), rev = Number(mine.rev);
  const place = { team: row.team, ecAt: path.join(path.resolve(o.folder), name || ""), id, teamKeys: o.teamKeys }, kept = (why) => ({ written: false, rev, edition, why });
  if (name && owedHeld(home, project, place) === edition) {
    /* its key's entry in the ring is written after the file, so a stop between the two left none */
    try { const read = o.key ? readKeyFile(o.key) : null; if (read && mine.sig && mine.sig.keyId === read.keyId) addToRing(ringPath(path.resolve(o.folder)), await entryFor(read, id)); }
    catch (e) { process.stderr.write("studio  a team's ring could not be written: " + String(e && e.message || e) + "\n"); }
    return row.relay ? { written: false, there: true, rev, edition } : { written: true, rev, edition };
  }
  if (name && standsOver(place.ecAt, id, mine, o.teamKeys)) return kept("other"); /* plant:ct-other-said */
  if (unsentIn(home).includes(edition)) return kept("again");
  if (edition !== sentIn(home).pop()) return null;
  try {
    const got = await carryEdition(Object.assign({}, o, { project: home }));
    return got ? { written: true, rev, edition } : kept(whyOf({ folder: o.folder }, row));
  } catch (e) {
    process.stderr.write("studio  a team could not take the revision it is owed: " + String(e && e.message || e) + "\n");
    return kept(whyOf({ folder: o.folder, fault: e }, row));
  }
}

/** A project's newest archived edition that reached a team: its folder name, its catalog, and its archived bytes on asking; null before the
 *  first publish. carryEdition carries it into a team's place. */
function latestEdition(home) {
  const taken = sentIn(home);
  if (!taken.length) return null;
  const name = taken[taken.length - 1];
  return { name, catalog: archivedCatalog(home, name),
           text: () => fs.readFileSync(path.join(home, ARCHIVE, name, CATALOG_IN_ARCHIVE), "utf8") };
}

/* THE GATE'S ENTRY POINT, AND WHY IT IS A BARE STRING.
 *
 * tests/round-trip.mjs does `st.ec = await mod.publish(...)` and then hands st.ec to
 * fs.existsSync and path.basename, both of which reject anything but a string PRIMITIVE - a
 * String object with the details hung off it throws inside node's own path validation, which
 * would read as the publisher failing rather than as the shape being wrong. So the contract
 * with the gate is a path and nothing else, and a caller wanting the rest calls publishFull.
 */
async function publish(o) { return (await publishFull(o)).ec; }

export { publish, publishFull, pressesIn, othersOwe, revHeld, finishPublish, sendOwed, takeIn, otherStands, draftPrint, nothingNew, owedLast, catalogAsItStands, signedEarlier, revAhead, leadPubOf, keptIn, owedHeld, elsewhereIn, unsentIn, sentIn, sentRecord, teamKnown, revisionsIn, revisionAt, newerHeld, nextEdition, carryEdition, latestEdition, licenceFileFor, readProject, editionsIn, archivedCatalog, stampEdition, editionRules, lintOf, primaryOf,
         fileSlug, suggestFileName, fixedName, projectName, holdsId, idHeld, EMPTY_SLUG_REFUSAL, CARRY_TAKEN_REFUSAL, DEVICE_NAME,
         awaitingOf, releaseNotes, leadNoteText, acceptanceRecord, json, viewInput,
         PROJECT_FILE, DRAFT_FILE, plainName, ARCHIVE, CATALOG_IN_ARCHIVE, RELEASE_IN_ARCHIVE,
         NOTES_IN_ARCHIVE, NO_NOTES, REPORT_IN_ARCHIVE, ACCEPTANCES_IN_ARCHIVE };
