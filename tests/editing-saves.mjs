/* AN EDIT A PERSON MAKES IN STUDIO IS SAVED, OR THEY ARE TOLD IT WAS NOT (the Studio editing review of 2026-11-22, four
 * findings of class B and two of class D, each verified on the real source by the test architect's junior u).
 *
 *     node tests/editing-saves.mjs [--keep]
 *
 * THE CRITERION, one sentence for every leg below: no save is reverted, dropped or written into the wrong place without a word.
 * The page runs on tests/page-stand-in.mjs over the real verbs of src/studio.mjs, answered one at a time as
 * src/studio-thread-body.mjs answers them, on scratch projects; the two Studios are two node processes.
 *
 *   esv1a two processes saving one project, one by a card and one by a tag, back to back, revert nothing of each other's (a
 *         refused save is not a revert: only the disk-marked busy sentence is accepted, under a printed bound)
 *   esv1b writeWhole told what the caller read refuses, and leaves the file, when the file is no longer that
 *   esv1c another Studio holding the draft's lock for a moment makes a save wait and then land, never overwrite
 *   esv1d a lock that never lets go is a refusal the page holds the edit for, in a sentence with a Polish line; the file is untouched
 *   esv1e CONTROL: a lock left by a Studio that died is broken, and the save lands
 *   esv1f a stale lock that cannot be broken (something inside it) is a refusal naming the lock folder, not "another copy is saving"
 *   esv1g a lock is aged by the clock of the folder it stands in, never by this computer's
 *   esv2a every fault a write can meet is marked as the disk's, so the page keeps the edit; a refusal and a plain error are not
 *   esv2b a card save the disk faulted on is kept for the next one, and a close holds for it
 *   esv2c a card save refused for another reason holds the close once, and the close after it goes through
 *   esv3  quick facts the disk refused in one project are kept beside the next project's, and both are saved
 *   esv3b quick facts typed in one project and then another, with nothing sent between (the page moved by a way that flushes nothing), are both saved
 *   esv4a quick facts edited while its project's folder is being renamed (slower than the debounce) land in the new folder
 *   esv4b a card edited the same way lands in the new folder
 *   esv4c quick facts edited in one project and another opened inside the debounce are saved in both
 *   esv4f (esv7) Undo of a bulk change in one Studio, after another Studio saved a card, puts back the bulk's cards and not the other's
 *   esv5a one place of "replace with nothing" cannot be undone once its field was rewritten; the whole-field undo and the
 *         ordinary place still can
 *   esv5b a draft name that is not one plain segment refuses every verb and writes nothing outside the folder
 *   esv10 a write the disk takes only half of leaves the file as it was, or lands it whole
 *   esv11 a card another Studio saves while a publish writes the edition's dates into the draft survives the publish
 *   esv13 a title typed after a replace survives undoing one place of the replace and then the whole replace
 *   esv14 Publish pressed while a card's save stands refused opens no window, and the refusal stays said
 *   esv15 a sentence typed into the replaced field after a replace survives undoing one place and then the whole replace,
 *         or the whole undo is refused
 *   esv16 the same for words typed into the quick facts: one place undone, then the whole undo refused, the words still there
 *   esv17 a reply window's Save the disk refuses and Cancel then drops is not written by the next flush
 *   esv18 a change from the table to a reply whose window's Save the disk refuses is written once the disk takes writes, whether it was on
 *         its way before the Save, sent or waiting while the Save was out, or newer than one the disk had refused before; and nothing the
 *         window held goes with it
 *   esv19 Undo of a delete, of a change to many or of a restore never puts back over what another program wrote into the draft since
 *   esv20 Undo of a change another program made takes back the one shown and no other
 *   esv21a the installer's close (STUDIO_HOLD leave, then go) sends what waits and hands over what the editors hold; only go makes a waiting
 *         removal and lets the window go, asking nothing; before the start is done it says so
 *   esv21b a save the disk refuses keeps Studio: nothing is let go, the edit is kept and a later close still holds for it
 *   esv21c Review's answers or put-backs still being saved past a close's wait keep Studio
 *   esv21d a publish or an import being sent is waited for, the wait ended when Studio is told to stay
 *   esv21e invitations still being sent, one address or a list, are waited for in the same way
 *   esv21f a drafts file that cannot be read for a moment keeps what was typed over its drafts
 *   esv21g a publish, an import or invitations started while a removal is being made keep Studio
 *   esv21h a save the disk refuses as Studio is told to go keeps it, the waiting removal not made
 *   esv21i an ordinary close that ends after Studio is told to stay closes nothing
 *   esv21j a close for the installer while Studio is starting keeps what was given back, until a close is asked about
 *   esv21k a sign-out leaves no situation and no corrections in the page for the next account
 *   esv6  every leg ran
 *
 * WHAT IT CANNOT SEE, said rather than implied: two Studios on two computers over a share (the lock is one directory made at
 * once, which a share keeps, and the leg is two processes on one disk), the window itself closing, and the screen.
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs): the compare before the rename taken out
 * (esv-stale) reddens esv1b (the deterministic check of that compare; esv1a saw it only by chance); the lock taken out (esv-lock) reddens esv1c; the retry taken out (esv-retry) reddens esv7 (esv1a sees it only by chance: the busy refusals it allows are bounded); and
 * so on down the list at the foot of main(). ETIUDA_PLANTS=off skips them and counts each.
 *
 * Node only, no window, no Electron. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { spawn, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { diskRefusal, refuse } from "../src/refusal.mjs";
import { DRAFT_FILE } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { writeWhole } from "../src/whole-write.cjs";
import { publishAt } from "./plain-publish.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "editing-saves");
const EXPECTED = 75;
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
/* The one key of the language table that starts with `start`: the sentence as the table holds it. */
const langKey = (start) => {
  const keys = [...fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8").matchAll(/^ {4}"((?:[^"\\]|\\.)*)":/gm)]
    .map((m) => JSON.parse("\"" + m[1] + "\"")).filter((k) => k.startsWith(start));
  if (keys.length !== 1) throw new Error("language table: " + keys.length + " keys start " + JSON.stringify(start));
  return keys[0];
};
const SAVES = 60;
const STUCK_FRAME = langKey("Studio could not remove the folder {LOCK}");
const BUSY_FRAME_START = "Another copy of Studio is saving this catalog";
const BUSY_BOUND = 6; /* refusals of one Studio in SAVES saves that still count as a pass; printed with the result */
const STALE_FRAME = langKey("Another copy of Studio is saving this catalog");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const J = JSON.stringify;
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const draftOf = (dir) => readJson(path.join(dir, DRAFT_FILE));
const cardText = (dir, id) => ((draftOf(dir).cards.find((c) => c.id === id) || {}).body || {}).en;
const cardTitle = (dir, id) => ((draftOf(dir).cards.find((c) => c.id === id) || {}).title || {}).en;
const labelOf = (dir, id) => ((draftOf(dir).tags.find((t) => t.id === id) || {}).label || {}).en;

/* The answer a verb gets in the shell: a thrown fault goes through diskRefusal and comes back as plain data (shell/main.js guard, bad). */
const wire = (p) => Promise.resolve(p)
  .then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => { const d = diskRefusal(e); return { error: d && d.message ? d.message : String(d), said: (d && d.said) || null, disk: !!(d && d.disk) }; });

/* ---- the second Studio: a child process saving its own field of the one project, checking its last value survived ----------- */
async function child(argv) {
  const [dir, kind, id, tag, n] = argv;
  /* A revert is the disk no longer holding the last value whose save LANDED. A refused save landed nothing, so it moves no
     value: counting it as a revert would count one refusal twice (the editing-saves red of 2026-11-29, one refusal read as
     "reverted 1, errors 1"). A refusal is counted on its own: busy when it is the disk-marked "another copy is saving"
     sentence (the page keeps the edit and sends it with the next save), other when it is anything else. */
  let reverted = 0, busy = 0, other = 0, landed = "", last = "";
  /* WHAT EACH "other" REFUSAL SAID, so that a red names it: the system code, the call, Node's own message and the sentence a person
     would be shown, the folder written as <dir>, each text once, the whole list cut at OTHER_CAP characters. */
  const OTHER_CAP = 400, otherTexts = [];
  const sayOther = (e, d) => {
    let t = [e && e.code, e && e.syscall].filter(Boolean).join(" ") + " " + String(e && e.message);
    if (d && d !== e && d.message && d.message !== (e && e.message)) t += " => " + d.message;
    t = t.trim().split(dir).join("<dir>");
    if (otherTexts.indexOf(t) < 0) otherTexts.push(t);
  };
  const ownNow = () => {
    for (let i = 0; i < 20; i++) {
      try {
        const d = readJson(path.join(dir, DRAFT_FILE));
        return kind === "card" ? ((d.cards.find((c) => c.id === id) || {}).body || {}).en : ((d.tags.find((t) => t.id === id) || {}).label || {}).en;
      } catch { /* a read met the other Studio's rename: asked again */ }
    }
    return "?";
  };
  for (let i = 1; i <= +n; i++) {
    if (landed && ownNow() !== landed) reverted++;
    last = tag + "-" + i;
    try {
      if (kind === "card") await S.saveCard(dir, id, { body: { en: last } });
      else await S.saveTag(dir, id, { text: { en: last } });
      landed = last;
    } catch (e) {
      const d = diskRefusal(e);
      if (d && d.disk && d.said && String(d.said.frame).startsWith(BUSY_FRAME_START)) busy++; else { other++; sayOther(e, d); }
    }
  }
  process.stdout.write(J(Object.assign({ reverted, busy, other, last, landed, mine: ownNow() },
    otherTexts.length ? { otherTexts: otherTexts.join(" | ").slice(0, OTHER_CAP) } : {})) + String.fromCharCode(10));
}
if (process.argv[2] === "--child") { await child(process.argv.slice(3)); process.exit(0); }
/* The other Studio saving one card, once, from a process of its own (the read of 2026-11-22, H1). */
if (process.argv[2] === "--save") {
  const [dir, id, text] = process.argv.slice(3);
  await S.saveCard(dir, id, { body: { en: text } });
  process.exit(0);
}
/* The other Studio holding the lock, from a process of its own: a wait inside this process would stop its timers too. It lets go once the
   save has reached the lock (its temporary file stands beside the draft) or has already landed over it (the draft changed), then reads the
   draft just before it lets go and says whether it changed while held: a lock that holds keeps it as it was, one that does not has it
   changed, in every run and whatever the machine's speed (the test architect's read, the timing of esv1c). It lets go at
   `ms` at the latest. */
if (process.argv[2] === "--hold") {
  const [lock, ms, draft] = process.argv.slice(3);
  const base = path.basename(draft), dir = path.dirname(draft);
  const first = fs.readFileSync(draft, "utf8");
  fs.mkdirSync(lock);
  process.stdout.write("held" + String.fromCharCode(10));
  const t0 = Date.now();
  let seen = 0;
  const tick = setInterval(() => {
    let moved = false, reached = false;
    try { moved = fs.readFileSync(draft, "utf8") !== first; } catch { moved = true; }
    try { reached = fs.readdirSync(dir).some((n) => n.startsWith(base + ".") && n.endsWith(".tmp")); } catch { /* listed again */ }
    if (reached || moved) seen = seen || Date.now();
    if ((seen && Date.now() - seen >= 300) || Date.now() - t0 >= +ms) {
      clearInterval(tick);
      let changed = false;
      try { changed = fs.readFileSync(draft, "utf8") !== first; } catch { changed = true; }
      process.stdout.write((changed ? "changed" : "unchanged") + String.fromCharCode(10));
      try { fs.rmdirSync(lock); } catch { /* gone */ }
      process.exit(0);
    }
  }, 5);
  await new Promise(() => {});
}

/* ---- a page over the real verbs, one answered at a time ----------------------------------------------------------------- */
function pageOver(root, knob) {
  const k = knob || {};
  let q = Promise.resolve();
  const serial = (fn) => (q = q.then(fn, fn));
  const log = [];
  let closed = 0;
  const api = {
    open: (d) => serial(() => wire(S.openProject(d))),
    projects: () => serial(() => wire(S.listProjects(root))),
    proposals: (d) => serial(() => wire(S.listProposals(d))),
    cardHistory: (d, i) => serial(() => wire(S.cardHistory(d, i))),
    saveCard: (d, i, p) => serial(async () => {
      if (k.card) { const r = k.card(d, i, p); if (r) return r; }
      return wire(S.saveCard(d, i, p));
    }),
    saveFacts: (d, t) => serial(async () => {
      if (k.facts) { const r = k.facts(d, t); if (r) { log.push("facts REFUSED " + path.basename(d)); return r; } }
      log.push("facts " + path.basename(d) + "=" + t);
      return wire(S.saveFacts(d, t));
    }),
    renameProject: (d, n) => serial(async () => {
      if (k.renameMs) await sleep(k.renameMs);
      log.push("rename " + path.basename(d) + "->" + n);
      return wire(S.renameProject(d, n));
    }),
    renameTag: (d, i, t) => serial(() => wire(S.renameTag(d, i, t))),
    discardUntouched: (d) => serial(() => wire(S.discardUntouched(d))),
    tabs: () => Promise.resolve({ error: null }),
    close: () => { closed++; },
  };
  const home = loadPage({ api, uiLang: k.lang || "en" });
  const P = home.page;
  P.S.host = { tour: { offered: true }, langs: S.builtLangs() };
  P.S.projects = S.listProjects(root).projects;
  return { P, home, api, log, closed: () => closed };
}
const refusedDisk = { error: "Could not write to the folder, because the drive it is on is full.", said: null, disk: true };

const EXIT = { prevented: false, returnValue: true, preventDefault() { this.prevented = true; } };
const closeEvent = () => Object.assign({}, EXIT, { prevented: false, preventDefault() { this.prevented = true; } });

async function main(argv) {
  clearScratch(SCRATCH);
  let asserted = 0, failed = 0, skipped = 0;
  const check = (cond, line) => {
    asserted++;
    if (cond) process.stdout.write("  ok   " + line + "\n");
    else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
  };
  const skip = (line) => { skipped++; process.stdout.write("  skip " + line + "\n"); };
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const L = [{ code: "en" }, { code: "pl" }];
  const mk = async (name) => {
    const p = await S.newProject(root, name, L);
    const shelf = (await S.addTag(p.dir, "shelf", { en: "General", pl: "Ogólne" })).tag.id;
    const shelf2 = (await S.addTag(p.dir, "shelf", { en: "Other", pl: "Inne" })).tag.id;
    const card = (await S.addCard(p.dir, shelf, "First card", "First body.")).card.id;
    const card2 = (await S.addCard(p.dir, shelf, "Second card", "Second body.")).card.id;
    return { dir: p.dir, shelf, shelf2, card, card2 };
  };

  /* ---- 1. TWO STUDIOS ON ONE PROJECTS ROOT ------------------------------------------------------------------------------ */
  {
    const pr = await mk("Shared project");
    const run = (kind, id, tag) => new Promise((res) => {
      const c = spawn(process.execPath, [SELF, "--child", pr.dir, kind, id, tag, String(SAVES)], { stdio: ["ignore", "pipe", "inherit"], windowsHide: true });
      let out = "";
      c.stdout.on("data", (d) => { out += d; });
      c.on("close", (code) => { let v = null; try { v = JSON.parse(out.trim()); } catch { /* shown below */ } res({ code, v }); });
    });
    const [a, b] = await Promise.all([run("card", pr.card, "A"), run("tag", pr.shelf2, "B")]);
    check(a.v && b.v && a.code === 0 && b.code === 0 && a.v.reverted === 0 && b.v.reverted === 0 && a.v.other === 0 && b.v.other === 0
          && a.v.busy <= BUSY_BOUND && b.v.busy <= BUSY_BOUND
          && cardText(pr.dir, pr.card) === "A-" + SAVES && labelOf(pr.dir, pr.shelf2) === "B-" + SAVES,
      "esv1a two Studios saving one project " + SAVES + " times each, one a card and one a tag, revert nothing of each other's, and a save refused is only the"
      + " disk-marked busy sentence, at most " + BUSY_BOUND + " each: " + J({ a: a.v, b: b.v, card: cardText(pr.dir, pr.card), tag: labelOf(pr.dir, pr.shelf2) }));

    const f = path.join(SCRATCH, "whole.json");
    fs.writeFileSync(f, "other");
    let said = null;
    try { writeWhole(f, "mine", { was: Buffer.from("old") }); } catch (e) { said = e; }
    const left = fs.readFileSync(f, "utf8");
    writeWhole(f, "again", { was: Buffer.from("other") });
    check(said && said.stale === true && left === "other" && fs.readFileSync(f, "utf8") === "again"
          && fs.readdirSync(SCRATCH).filter((n) => /^whole\.json\./.test(n)).length === 0,
      "esv1b writeWhole told the bytes the caller read refuses a file that is no longer those, leaves it and no temporary beside it,"
      + " and writes where it still is: " + J({ stale: said && said.stale, left, after: fs.readFileSync(f, "utf8") }));

    const lockAt = path.join(pr.dir, DRAFT_FILE) + ".lock";
    const holder = spawn(process.execPath, [SELF, "--hold", lockAt, "1700", path.join(pr.dir, DRAFT_FILE)], { stdio: ["ignore", "pipe", "inherit"], windowsHide: true });
    let holderSaid = "";
    holder.stdout.on("data", (d) => { holderSaid += d; });
    await new Promise((res) => holder.stdout.once("data", res));
    const t0 = Date.now();
    const held = await wire(S.saveCard(pr.dir, pr.card2, { body: { en: "Landed after the lock." } }));
    const waited = Date.now() - t0;
    await new Promise((res) => (holder.exitCode !== null ? res() : holder.on("close", res)));
    const draftWhileHeld = holderSaid.trim().split(String.fromCharCode(10)).pop();
    check(!held.error && draftWhileHeld === "unchanged" && waited >= 250 && cardText(pr.dir, pr.card2) === "Landed after the lock." && !fs.existsSync(lockAt),
      "esv1c another Studio holding the draft's lock makes a save wait for it (the draft is as it was when the other Studio lets go, read by"
      + " that Studio, whatever the speed of the machine), and the save then lands: " + J({ waited, draftWhileHeld, error: held.error }));

    fs.mkdirSync(lockAt);
    const before = fs.readFileSync(path.join(pr.dir, DRAFT_FILE));
    const t1 = Date.now();
    const stuck = await wire(S.saveCard(pr.dir, pr.card2, { body: { en: "Must not land." } }));
    const cut = Date.now() - t1;
    const sentence = stuck.said && stuck.said.frame;
    const pl = loadPage({ api: {}, uiLang: "pl" }).page;
    check(stuck.error && stuck.disk === true && sentence === STALE_FRAME && Buffer.compare(before, fs.readFileSync(path.join(pr.dir, DRAFT_FILE))) === 0
          && cut >= 1000 && cut < 8000 && pl.T(STALE_FRAME) !== STALE_FRAME,
      "esv1d a lock that never lets go is a refusal marked as the disk's, so the page keeps the edit, in a sentence that has a Polish line,"
      + " the file untouched: " + J({ cut, disk: stuck.disk, sentence }));
    fs.rmdirSync(lockAt);

    fs.mkdirSync(lockAt);
    const old = new Date(Date.now() - 10 * 60 * 1000);
    fs.utimesSync(lockAt, old, old);
    const broke = await wire(S.saveCard(pr.dir, pr.card2, { body: { en: "After a dead Studio's lock." } }));
    check(!broke.error && cardText(pr.dir, pr.card2) === "After a dead Studio's lock." && !fs.existsSync(lockAt),
      "esv1e CONTROL: a lock left ten minutes ago by a Studio that died is broken, and the save lands: " + J({ error: broke.error }));
  }

  {
    /* A lock is aged by the clock of the folder it stands in; this computer's own is minutes behind it, then ahead of it. */
    const f = path.join(SCRATCH, "clock.json"), lock = f + ".lock", clock = Date.now;
    const by = (ms, age) => {
      fs.writeFileSync(f, "old"); fs.mkdirSync(lock); fs.utimesSync(lock, new Date(clock() - age), new Date(clock() - age));
      let said = "landed";
      Date.now = () => clock() + ms;
      try { writeWhole(f, "new", { was: Buffer.from("old") }); } catch (e) { said = e.locked ? "locked" : String(e); } finally { Date.now = clock; }
      const there = fs.existsSync(lock);
      if (there) fs.rmdirSync(lock);
      return said + (there ? ", held" : "");
    };
    const behind = by(-300000, 60000), ahead = by(20000, 0), left = fs.readdirSync(SCRATCH).filter((n) => /^clock\.json\./.test(n));
    check(behind === "landed" && ahead === "locked, held" && !left.length,
      "esv1g a lock is aged by the clock of its own folder: a dead one goes though this computer's clock is behind, a live one stays though it is ahead: " + J({ behind, ahead, left }));
  }

  {
    const pr = await mk("Stuck lock");
    const lockAt = path.join(pr.dir, DRAFT_FILE) + ".lock";
    fs.mkdirSync(lockAt);
    fs.writeFileSync(path.join(lockAt, "left-behind"), "x");
    const old = new Date(Date.now() - 10 * 60 * 1000);
    fs.utimesSync(lockAt, old, old);
    const before = fs.readFileSync(path.join(pr.dir, DRAFT_FILE));
    const stuck = await wire(S.saveCard(pr.dir, pr.card, { body: { en: "Must not land." } }));
    const sentence = stuck.said && stuck.said.frame;
    const pl = loadPage({ api: {}, uiLang: "pl" }).page;
    check(stuck.error && stuck.disk === true && sentence === STUCK_FRAME && stuck.said.vars.LOCK === lockAt
          && Buffer.compare(before, fs.readFileSync(path.join(pr.dir, DRAFT_FILE))) === 0 && pl.T(STUCK_FRAME) !== STUCK_FRAME,
      "esv1f a lock too old to be a live Studio's that cannot be removed (something inside it) is a refusal marked as the disk's that names"
      + " the lock folder, with a Polish line, and not the sentence that says another Studio is saving; the file is untouched: " + J({ disk: stuck.disk, sentence, vars: stuck.said && stuck.said.vars }));
    fs.rmSync(path.join(lockAt, "left-behind"));
    fs.rmdirSync(lockAt);
  }

  /* ---- 2. A FAULT THE THREE FAMILIES DO NOT NAME ----------------------------------------------------------------------- */
  {
    const codes = ["EIO", "ETIMEDOUT", "ECONNRESET", "EMFILE", "EBADF", "EINVAL", "UNKNOWN", "ENFILE", "ENXIO"];
    const marked = codes.map((code) => {
      const e = Object.assign(new Error(code + ": raw"), { code, path: "Z:\\share\\draft.json" });
      const r = diskRefusal(e);
      return r.disk === true && r === e && !r.said;
    });
    const said = refuse("a reply needs a title in {LANG}, the catalog's primary language", { LANG: "en" });
    const plain = new Error("TypeError-like");
    const argErr = Object.assign(new Error("bad arg"), { code: "ERR_INVALID_ARG_TYPE" });
    const known = diskRefusal(Object.assign(new Error("EPERM: raw"), { code: "EPERM", path: "Z:\\x" }));
    check(marked.every(Boolean) && !diskRefusal(said).disk && !diskRefusal(plain).disk && !diskRefusal(argErr).disk
          && known.disk === true && known.said && /read-only/.test(known.said.frame),
      "esv2a a fault of the system that none of the three sentences names (" + codes.join(", ") + ") is marked as the disk's with its own"
      + " words, so the page keeps the edit; a refusal and a plain error are not, and the three known ones keep their sentences: " + J(marked));

    const pr = await mk("Faulted project");
    const eio = () => wire(Promise.reject(Object.assign(new Error("EIO: i/o error, write"), { code: "EIO", path: path.join(pr.dir, DRAFT_FILE) })));
    let fault = true;
    const { P, closed } = pageOver(root, { card: () => (fault ? eio() : null) });
    await P.openDir(pr.dir);
    P.S.sel = pr.card;
    P.queueSave(pr.card, { body: { en: "Typed while the disk faulted." } });
    const flushed = await P.flush();
    const kept = P.__get("unsaved").size;
    const e1 = closeEvent();
    P.__get("leaveWindow")(e1);
    await sleep(60);
    check(flushed === false && kept === 1 && P.__get("saveRefused") === false && e1.prevented && closed() === 0,
      "esv2b a card save the disk faulted on (EIO) is kept for the next one, the bar says so, and a close holds for it instead of letting it go: "
      + J({ flushed, kept, prevented: e1.prevented, closed: closed() }));
    fault = false;
    const e2 = closeEvent();
    P.__get("leaveWindow")(e2);
    await sleep(120);
    check(cardText(pr.dir, pr.card) === "Typed while the disk faulted." && closed() === 1,
      "esv2b' CONTROL: the disk back, the next close sends the kept edit and closes: " + J({ now: cardText(pr.dir, pr.card), closed: closed() }));

    const pr2 = await mk("Refused project");
    const refusal = { error: "a card needs a title in en", said: { frame: "a reply needs a title in {LANG}, the catalog's primary language", vars: { LANG: "en" } }, disk: false };
    const w = pageOver(root, { card: () => refusal });
    await w.P.openDir(pr2.dir);
    w.P.S.sel = pr2.card;
    w.P.queueSave(pr2.card, { title: { en: "" } });
    await w.P.flush();
    const r1 = closeEvent();
    w.P.__get("leaveWindow")(r1);
    await sleep(60);
    const r2 = closeEvent();
    w.P.__get("leaveWindow")(r2);
    await sleep(60);
    check(w.P.__get("saveRefused") === true && r1.prevented && w.closed() === 0 && (!r2.prevented || w.closed() === 1),
      "esv2c a card save refused for another reason (the edit snapped back, and the bar says so) holds the close once, with the sentence"
      + " on screen, and the close after it goes through: " + J({ first: r1.prevented, second: r2.prevented, closed: w.closed() }));
  }

  /* ---- 3. QUICK FACTS: ONE SLOT, AND THE NEXT PROJECT TAKES IT ------------------------------------------------------------ */
  {
    const A = await mk("Facts A"), B = await mk("Facts B");
    let full = true;
    const { P, log } = pageOver(root, { facts: () => (full ? refusedDisk : null) });
    await P.openDir(A.dir);
    P.queueFacts("A hours");
    await sleep(450);
    await P.openDir(B.dir);
    P.queueFacts("B hours");
    full = false;
    await sleep(500);
    await P.flushFacts();
    check(draftOf(A.dir).facts === "A hours" && draftOf(B.dir).facts === "B hours",
      "esv3 quick facts the disk refused in one project are kept beside the next project's, and once the disk is back both are saved: "
      + J({ a: draftOf(A.dir).facts, b: draftOf(B.dir).facts, log }));
  }

  /* ---- 3b. A MOVE TO ANOTHER PROJECT THAT SENDS NOTHING FIRST ----------------------------------------------------------------- */
  {
    const C = await mk("Facts C"), D = await mk("Facts D");
    const w = pageOver(root, {});
    await w.P.openDir(C.dir);
    w.P.queueFacts("C hours");
    w.P.S.open = await wire(S.openProject(D.dir));  /* the page is on another project by a way that flushes nothing, as a restored tab is */
    w.P.queueFacts("D hours");
    await sleep(500);
    check(draftOf(C.dir).facts === "C hours" && draftOf(D.dir).facts === "D hours",
      "esv3b quick facts typed in one project and then in another, with nothing sent between, are both saved: " + J({ c: draftOf(C.dir).facts, d: draftOf(D.dir).facts, log: w.log }));
  }

  /* ---- 4. FACTS AND CARDS WHILE A PROJECT'S FOLDER MOVES, AND WHEN THE PROJECT CHANGES -------------------------------- */
  {
    const A = await mk("Rename A");
    const { P, log } = pageOver(root, { renameMs: 600 });
    await P.openDir(A.dir);
    const named = P.__get("saveName")({ dir: A.dir, name: "Rename A moved" });
    await sleep(100);
    P.queueFacts("A hours");
    await named;
    await sleep(900);
    const moved = path.join(root, "Rename A moved");
    check(fs.existsSync(moved) && draftOf(moved).facts === "A hours" && P.__get("saveRefused") === false && !P.S.err,
      "esv4a quick facts edited while the folder is being renamed, which takes longer than the debounce, land in the new folder and nothing"
      + " is said to have failed: " + J({ facts: fs.existsSync(moved) ? draftOf(moved).facts : "no folder", refused: P.__get("saveRefused"), err: P.S.err, log }));

    const A2 = await mk("Rename C");
    const w = pageOver(root, { renameMs: 600 });
    await w.P.openDir(A2.dir);
    w.P.S.sel = A2.card;
    const named2 = w.P.__get("saveName")({ dir: A2.dir, name: "Rename C moved" });
    await sleep(100);
    w.P.queueSave(A2.card, { body: { en: "Typed during the rename." } });
    w.P.queueTagSave(A2.shelf2, "en", "Named during the rename");
    await named2;
    await sleep(900);
    const moved2 = path.join(root, "Rename C moved");
    check(cardText(moved2, A2.card) === "Typed during the rename." && labelOf(moved2, A2.shelf2) === "Named during the rename" && w.P.__get("saveRefused") === false,
      "esv4b a card and a category edited while the folder is being renamed land in the new folder: "
      + J({ text: fs.existsSync(moved2) ? [cardText(moved2, A2.card), labelOf(moved2, A2.shelf2)] : "no folder", log: w.log }));

    const X = await mk("Facts X"), Y = await mk("Facts Y");
    const t = pageOver(root, {});
    await t.P.openDir(X.dir);
    t.P.queueFacts("X hours");
    await t.P.openDir(Y.dir);
    const atOpen = draftOf(X.dir).facts === "X hours";
    t.P.queueFacts("Y hours");
    await sleep(500);
    check(atOpen && draftOf(X.dir).facts === "X hours" && draftOf(Y.dir).facts === "Y hours",
      "esv4c quick facts edited in one project, and another project opened inside the debounce, are sent as the project changes and"
      + " saved in both: " + J({ atOpen, x: draftOf(X.dir).facts, y: draftOf(Y.dir).facts, log: t.log }));
  }

  /* ---- 4f. A BULK CHANGE'S UNDO MUST NOT PUT BACK THE OTHER STUDIO'S SAVE ------------------------------------------------------ */
  {
    const pr = await mk("Bulk undo");
    const target = (await S.addCard(pr.dir, pr.shelf, "Target", "the cat sat")).card.id;
    const rows = (await S.findPlaces(pr.dir, { find: "cat" })).rows.filter((r) => r.id === target);
    /* The bulk starts and reads the draft; the other Studio then saves a card, from a process of its own; the bulk finds the draft
       stale, reads again and lands on the other's save. Its Undo must then give back the bulk, and keep the other's card. */
    const bulk = S.replacePlaces(pr.dir, { find: "cat", replace: "dog" }, rows.map((r) => r.key));
    execFileSync(process.execPath, [SELF, "--save", pr.dir, pr.card2, "B SAVED BY THE OTHER STUDIO"], { stdio: "ignore", windowsHide: true });
    let bulkError = null; /* a refused bulk is a red of this leg, not a crash of the whole run (the retry plant reads it) */
    try { await bulk; } catch (e) { bulkError = String((e && e.message) || e).slice(0, 120); }
    const landed = !bulkError && cardText(pr.dir, pr.card2) === "B SAVED BY THE OTHER STUDIO" && cardText(pr.dir, target) === "the dog sat";
    const undone = await wire(S.undoBulk(pr.dir));
    check(landed && !undone.error && cardText(pr.dir, target) === "the cat sat" && cardText(pr.dir, pr.card2) === "B SAVED BY THE OTHER STUDIO",
      "esv7 a bulk change that landed on another Studio's save is undone without taking that save back: " + J({ landed, bulkError, error: undone.error,
        target: cardText(pr.dir, target), other: cardText(pr.dir, pr.card2) }));
  }

  /* ---- 5. THE TWO OF CLASS D ------------------------------------------------------------------------------------------------- */
  {
    const pr = await mk("Spots");
    const spot = async (label, body, to, later) => {
      const id = (await S.addCard(pr.dir, pr.shelf, "T " + label, body)).card.id;
      const rows = (await S.findPlaces(pr.dir, { find: "cat" })).rows.filter((r) => r.id === id);
      await S.replacePlaces(pr.dir, { find: "cat", replace: to }, rows.map((r) => r.key));
      if (later != null) await S.saveCard(pr.dir, id, { body: { en: later } });
      const ch = await S.changesSince(pr.dir);
      const e = ch.list.find((x) => x.did && x.did.kind === "replace" && x.cards.some((c) => c.id === id));
      const r = await wire(S.undoChange(pr.dir, e.n, 0));
      return { refused: !!(r.error || r.refused), now: cardText(pr.dir, id) };
    };
    const empty = await spot("empty", "the cat sat", "", "hello there");
    const plain = await spot("plain", "the cat sat", "dog", null);
    const emptyAlone = await spot("empty alone", "the cat sat", "", null);
    check(empty.refused && empty.now === "hello there" && !plain.refused && plain.now === "the cat sat" && !emptyAlone.refused && emptyAlone.now === "the cat sat",
      "esv5a one place of a replace with nothing cannot be undone once its field was rewritten (the text is left as it is), and an ordinary place,"
      + " and the empty one with nothing typed since, still undo: " + J({ empty, plain, emptyAlone }));

    const north = await mk("North lamps"), south = await mk("South lamps");
    const pj = path.join(north.dir, "project.json");
    const was = readJson(pj);
    const southBefore = fs.readFileSync(path.join(south.dir, DRAFT_FILE), "utf8");
    const verdicts = [];
    for (const bad of ["..\\South lamps\\draft.json", "../South lamps/draft.json", "sub/draft.json", "..", "."]) {
      fs.writeFileSync(pj, J(Object.assign({}, was, { draft: bad }), null, 1));
      let saved = "ok", opened = "ok";
      try { await S.saveCard(north.dir, south.card, { body: { en: "WROTE-FROM-NORTH" } }); } catch (e) { saved = "refused"; }
      try { await S.openProject(north.dir); } catch (e) { opened = "refused"; }
      verdicts.push(saved + "/" + opened);
    }
    fs.writeFileSync(pj, J(was, null, 1));
    const own = path.join(north.dir, "mine.draft.json");
    fs.renameSync(path.join(north.dir, DRAFT_FILE), own);
    fs.writeFileSync(pj, J(Object.assign({}, was, { draft: "mine.draft.json" }), null, 1));
    const okPlain = await wire(S.saveCard(north.dir, north.card, { body: { en: "Plain name." } }));
    check(verdicts.every((v) => v === "refused/refused") && fs.readFileSync(path.join(south.dir, DRAFT_FILE), "utf8") === southBefore
          && !okPlain.error && readJson(own).cards.find((c) => c.id === north.card).body.en === "Plain name.",
      "esv5b a draft name that is not one plain segment (two ways of going up, a subfolder, .., .) refuses a save and an open and writes nothing"
      + " outside the folder, and a plain name of its own still saves: " + J(verdicts));
  }

  /* ---- 8. THE WINDOW HIDES TO THE TRAY: the shell asks the page to send what waits, then lets go of the projects folder ---------------- */
  {
    const pr = await mk("Hidden project");
    const { P } = pageOver(root, {});
    await P.openDir(pr.dir);
    P.S.sel = pr.card;
    P.queueSave(pr.card, { body: { en: "Typed just before the window hid." } });
    const hold = P.__get("window.STUDIO_HOLD");
    const sent = hold && typeof hold.flush === "function" ? await hold.flush() : null;
    check(sent === true && cardText(pr.dir, pr.card) === "Typed just before the window hid." && !P.__get("pending") && P.__get("unsaved").size === 0,
      "esv8a the shell asks the page to send what waits before the window hides to the tray: an edit typed a moment before is on disk when the page answers yes, nothing is left waiting: "
      + J({ sent, text: cardText(pr.dir, pr.card) }));

    let fault = true;
    const eio = () => wire(Promise.reject(Object.assign(new Error("EIO: i/o error, write"), { code: "EIO", path: path.join(pr.dir, DRAFT_FILE) })));
    const page2 = pageOver(root, { card: () => (fault ? eio() : null) });
    await page2.P.openDir(pr.dir);
    page2.P.S.sel = pr.card;
    page2.P.queueSave(pr.card, { body: { en: "Typed while the disk faulted." } });
    const hold2 = page2.P.__get("window.STUDIO_HOLD");
    const sent2 = hold2 && typeof hold2.flush === "function" ? await hold2.flush() : null;
    check(sent2 === false && page2.P.__get("unsaved").size === 1 && cardText(pr.dir, pr.card) === "Typed just before the window hid.",
      "esv8b an edit the disk refused while the window hides is still kept for the next save (the page answers no and the shell lets go all the same): " + J({ sent2, kept: page2.P.__get("unsaved").size }));
    fault = false;

    const page3 = pageOver(root, {});
    let lists = 0;
    const api3 = page3.P.__get("API"), was3 = api3.projects;
    api3.projects = () => { lists++; return was3(); };
    page3.P.S.screen = "projects";
    const hold3 = page3.P.__get("window.STUDIO_HOLD");
    if (hold3 && typeof hold3.shown === "function") await hold3.shown();
    check(lists === 1,
      "esv8c a window shown again on the list reads the projects folder again (the shell took the hold, or found another Studio holding it, and the list says which): " + J({ lists }));
  }

  /* ---- 8b. THE INSTALLER'S CLOSE: what waits sent, what the editors hold handed over, nothing asked ------------------------------- */
  {
    const over = async (name, knob) => {
      const pr = await mk(name), page = pageOver(root, knob), { P } = page;
      await P.openDir(pr.dir);
      P.S.sel = pr.card;
      const removed = [];
      P.__get("API").removeProject = async (d) => { removed.push(d); return { error: null, removed: true }; };
      /* the window's close as the page hears it: true where the page holds it */
      const held = () => { const e = closeEvent(); P.__get("leaveWindow")(e); return e.prevented; };
      return { pr, P, hold: P.__get("window.STUDIO_HOLD"), removed, held, closed: page.closed };
    };
    const started = (x) => x.P.__set("edStarted", true);
    const within = (p, ms) => Promise.race([p, sleep(ms).then(() => "still waiting")]);
    {
      const x = await over("Closed by the installer");
      const early = await x.hold.leave();
      started(x);
      x.P.queueSave(x.pr.card, { body: { en: "Typed just before the installer asked." } });
      x.P.queueFacts("Facts typed just before the installer asked.");
      x.P.S.removing = { dir: "a catalog off the list", name: "Off", offered: false };
      const list = await x.hold.leave();
      const sent = cardText(x.pr.dir, x.pr.card), facts = draftOf(x.pr.dir).facts, keptBack = x.removed.length;
      const gone = await x.hold.go();
      const after = x.held();
      check(early === "starting" && Array.isArray(list) && sent === "Typed just before the installer asked." && JSON.stringify(facts).includes("Facts typed")
            && keptBack === 0 && gone === true && x.removed.length === 1 && !after && x.P.S.cover !== "studio-close",
        "esv21a --update-close sends what waits and hands over what the editors hold; only once told to go does the page make a waiting removal and let the window close, asking nothing: "
        + J({ early, list: Array.isArray(list), sent, keptBack, gone, removed: x.removed.length, after, cover: x.P.S.cover }));
    }
    {
      let fault = false;
      const x = await over("Refused at the installer's close", { card: (d) => (fault ? wire(Promise.resolve(refusedDisk)) : null) });
      started(x);
      fault = true;
      x.P.queueSave(x.pr.card, { body: { en: "Typed and refused by the disk." } });
      x.P.S.removing = { dir: "a catalog off the list", name: "Off", offered: false };
      const list = await x.hold.leave();
      x.hold.stays();
      const kept = x.P.__get("unsaved").size, removed = x.removed.length, waits = !!x.P.S.removing, after = x.held();
      check(list === false && kept === 1 && removed === 0 && waits && after && !!x.P.S.err,
        "esv21b a save the disk refuses keeps Studio: the edit is kept with its sentence, the waiting removal is not made and a close still holds: "
        + J({ list, kept, removed, waits, after, err: x.P.S.err }));
    }
    {
      const marks = await over("Put-backs still going"), answers = await over("Answers still going");
      for (const x of [marks, answers]) started(x);
      marks.P.__set("rvSending", 1);
      marks.P.__set("rvWriting", new Promise(() => {}));
      answers.P.__set("stkSending", 1);
      answers.P.__set("stkIdle", new Promise(() => {}));
      const [a, b] = await Promise.all([within(marks.hold.leave(), 30000), within(answers.hold.leave(), 30000)]);
      check(a === false && b === false,
        "esv21c put-backs or Review answers still being saved past the wait a close gives them keep Studio: " + J({ putBacks: a, answers: b }));
    }
    {
      const imp = await over("Import on its way"), pub = await over("Publish on its way");
      for (const x of [imp, pub]) started(x);
      imp.P.S.imps = { sent: { busy: true } };
      const one = imp.hold.leave(), first = await within(one, 400);
      imp.P.S.imps = {};
      const two = await within(one, 8000);
      imp.P.S.imps = { sent: { busy: true } };
      const three = imp.hold.leave();
      await sleep(100);
      imp.hold.stays();
      const told = await within(three, 8000);
      imp.P.S.imps = {};
      const full = { dir: pub.pr.dir, name: "", fileName: "c.ec", rev: 1, next: 2, langs: ["en"], awaiting: [], lint: { errors: 0, warnings: 0, rows: [] }, strip: { groups: [] },
        signing: { opens: true, keyId: "k" }, lastKeyId: "k", teams: [{ team: "t-1", relay: true }], others: [], print: "p1" };
      let answer = null;
      Object.assign(pub.P.__get("API"), { publishPlan: async () => wire(full), publish: () => new Promise((r) => { answer = r; }),
        teams: async () => wire({ teams: [] }), desks: async () => wire({ team: null }), changesSince: async () => wire({ list: [] }) });
      await pub.P.ACTS.publish();
      const press = pub.P.ACTS["do-publish"]();
      for (let i = 0; i < 100 && !answer; i++) await sleep(20);
      const going = pub.hold.leave(), meanwhile = await within(going, 400);
      if (answer) answer({ error: "not sent" });
      await press;
      const done = await within(going, 8000);
      check(first === "still waiting" && Array.isArray(two) && told === false && !!answer && meanwhile === "still waiting" && Array.isArray(done),
        "esv21d an import or a publish being sent is waited for, and the wait ends where Studio is told to stay: "
        + J({ first, two: Array.isArray(two), told, pressed: !!answer, meanwhile, done: Array.isArray(done) }));
    }
  }

  {
    const sends = async (name, text) => {
      const pr = await mk(name), page = pageOver(root, {}), { P } = page, answers = [];
      await P.openDir(pr.dir);
      P.__set("edStarted", true);
      P.__get("API").personInvite = () => new Promise((r) => { answers.push(() => r({ invite: "a1".repeat(16) })); });
      P.S.teamPickDir = pr.dir;
      P.ACTS["team-add"]({ getAttribute: () => null });
      P.S.tmAdd.text = text;
      const press = P.ACTS["tm-add-go"](), going = P.__get("window.STUDIO_HOLD").leave();
      const seen = [];
      for (let i = 0; i < text.split(String.fromCharCode(10)).length; i++) {
        seen.push(await Promise.race([going, sleep(400).then(() => "still waiting")]));
        if (answers[i]) answers[i]();
      }
      const done = await Promise.race([going, sleep(8000).then(() => "still waiting")]);
      await press.catch(() => {});
      return { seen: seen.map(String), asked: answers.length, done: Array.isArray(done) };
    };
    const one = await sends("One invitation on its way", "ada@example.com");
    const list = await sends("A list on its way", "ada@example.com" + String.fromCharCode(10) + "ben@example.com");
    check(one.asked === 1 && one.seen.join() === "still waiting" && one.done && list.asked === 2 && list.seen.join() === "still waiting,still waiting" && list.done,
      "esv21e invitations still being sent are waited for, one address or a list to its last row: " + J({ one, list }));
  }

  {
    /* a model's draft waiting, what was typed over it held by the page, and the drafts file then unreadable */
    const pr = await mk("Drafts unread"), page = pageOver(root, {}), { P } = page;
    await P.openDir(pr.dir);
    const d = (await S.modelDraftKeep(pr.dir, { job: "language", card: pr.card, lang: "pl", fields: { body: { pl: "Z modelu." } } })).draft;
    P.__get("API").aiDrafts = (at) => wire(S.modelDrafts(at));
    const peek = () => P.__get("aiPeek")(pr.dir), typed = () => ((P.S.aiEdit[d.id] || {}).body || {}).pl || "";
    await peek();
    P.S.aiEdit = { [d.id]: { dir: pr.dir, body: { pl: "Poprawione." } } };
    const file = path.join(pr.dir, "model-drafts.json");
    fs.renameSync(file, file + ".aside");
    fs.mkdirSync(file);
    await peek();
    const unread = typed(), listed = P.S.aiDrafts.drafts.length;
    fs.rmdirSync(file);
    fs.renameSync(file + ".aside", file);
    await peek();
    check(unread === "Poprawione." && listed === 1 && typed() === "Poprawione.",
      "esv21f a drafts file that cannot be read for a moment keeps the list and what was typed over its drafts: " + J({ unread, listed, after: typed() }));
  }

  {
    const over = async (name, knob) => {
      const pr = await mk(name), page = pageOver(root, knob), { P } = page;
      await P.openDir(pr.dir);
      P.S.sel = pr.card;
      P.__set("edStarted", true);
      const held = () => { const e = closeEvent(); P.__get("leaveWindow")(e); return e.prevented; };
      return { pr, P, hold: P.__get("window.STUDIO_HOLD"), held, closed: page.closed };
    };
    const within = (p, ms) => Promise.race([p, sleep(ms).then(() => "still waiting")]);
    const until = async (cond) => { for (let i = 0; i < 200 && !cond(); i++) await sleep(20); return cond(); };
    {
      const x = await over("Sent while the removal went");
      let free = null;
      x.P.__get("API").removeProject = () => new Promise((r) => { free = () => r({ error: null, removed: true }); });
      x.P.S.removing = { dir: "a catalog off the list", name: "Off", offered: false };
      const list = await x.hold.leave(), going = x.hold.go();
      const under = await until(() => !!free);
      x.P.S.imps = { sent: { busy: true } };
      if (free) free();
      const gone = await within(going, 8000), closing = x.P.__get("closeSent");
      x.P.S.imps = {};
      check(Array.isArray(list) && under && gone === false && closing === false,
        "esv21g an import, a publish or invitations started while a removal is being made keep Studio: " + J({ list: Array.isArray(list), under, gone, closing }));
    }
    {
      let fault = false, removed = 0;
      const x = await over("Refused after leaving", { card: () => (fault ? wire(Promise.resolve(refusedDisk)) : null) });
      x.P.__get("API").removeProject = async () => { removed++; return { error: null, removed: true }; };
      x.P.S.removing = { dir: "a catalog off the list", name: "Off", offered: false };
      const list = await x.hold.leave();
      fault = true;
      x.P.queueSave(x.pr.card, { body: { en: "Typed after leaving and refused." } });
      const gone = await within(x.hold.go(), 15000);
      check(Array.isArray(list) && gone === false && removed === 0 && !!x.P.S.removing,
        "esv21h a save the disk refuses as Studio is told to go keeps it, the waiting removal not made: "
        + J({ list: Array.isArray(list), gone, removed, waits: !!x.P.S.removing }));
    }
    {
      let slow = true, free = null;
      const x = await over("Closing when told to stay", { card: (d, i, p) => (slow ? new Promise((r) => { free = () => r(wire(S.saveCard(d, i, p))); }) : null) });
      x.P.queueSave(x.pr.card, { body: { en: "A slow save under an ordinary close." } });
      const first = x.held(), under = await until(() => !!free), leaving = x.hold.leave();
      await sleep(100);
      x.hold.stays();
      slow = false;
      if (free) free();
      const left = await within(leaving, 8000);
      await sleep(500);
      const closing = x.P.__get("closeSent"), closed = x.closed();
      x.P.queueFacts("Facts typed after Studio stayed.");
      const next = x.held();
      check(first && under && left === false && closing === false && closed === 0 && next,
        "esv21i an ordinary close that ends after Studio is told to stay closes nothing, and the next close waits for its saves: "
        + J({ first, under, left, closing, closed, next }));
    }
    {
      const x = await over("Asked while starting");
      const ai = () => (x.P.__get("editorsAsideNow")() || []).filter((e) => typeof e.ai === "string" || e.ad).length;
      x.P.__set("edStarted", false);
      x.P.S.aiSituation = "A situation given back at this start.";
      x.P.S.aiEdit = { "d-000000000000": { dir: x.pr.dir, body: { pl: "Poprawione." } } };
      const early = await x.hold.leave(), goes = !x.held(), kept = ai();
      /* one asked to close while editors stand is asked, and the close after that drops what a close drops */
      const clear = x.P.__get("edsClear");
      x.P.__set("edsClear", () => false);
      const asked = x.held();
      x.P.__set("edsClear", clear);
      x.held();
      const dropped = ai();
      check(early === "starting" && goes && kept === 2 && asked && dropped === 0,
        "esv21j a close for the installer while Studio is starting keeps the situation and the corrections given back, until a close is asked about: "
        + J({ early, goes, kept, asked, dropped }));
    }
    {
      const x = await over("Signed out with the mark unwritten");
      const ai = () => (x.P.__get("editorsAsideNow")() || []).filter((e) => typeof e.ai === "string" || e.ad).length;
      x.P.__get("API").licenceSignOut = async () => ({ error: null, state: "signedOut" });
      x.P.S.aiSituation = "A situation of the account signing out.";
      x.P.S.aiEdit = { "d-000000000000": { dir: x.pr.dir, body: { pl: "Poprawione." } } };
      x.P.S.tabs.push({ dir: "another catalog", place: { cat: "c", situation: "Another of its situations." } });
      const before = ai();
      await x.P.__get("signOutAsk")();
      check(before === 3 && ai() === 0,
        "esv21k a sign-out leaves no situation and no corrections in the page for the next account: " + J({ before, after: ai() }));
    }
  }

  /* ---- 9. THE WINDOW IS SHOWN AFTER ANOTHER STUDIO TOOK THE FOLDER: an open catalog says so at once ---------------------------------- */
  {
    const pr = await mk("Taken meanwhile");
    const { P } = pageOver(root, {});
    await P.openDir(pr.dir);
    const hold = P.__get("window.STUDIO_HOLD");
    if (hold && typeof hold.shown === "function") await hold.shown(null);
    const stays = P.S.screen === "project" && !!P.S.open;
    const refused = { error: "Etiuda Studio on DESK-OF-ANA already has the folder open", said: { frame: "Etiuda Studio on {COMPUTER} already has {ROOT} open", vars: { COMPUTER: "DESK-OF-ANA", ROOT: root } }, disk: true };
    if (hold && typeof hold.shown === "function") await hold.shown(refused);
    check(stays && P.S.screen === "unopened" && !P.S.open && P.S.unopened && P.S.unopened.dir === pr.dir && !!P.S.unopened.err && P.S.tabs.some((t) => t.dir === pr.dir),
      "esv9 a window shown after another Studio took the folder, with a catalog open, puts that catalog out of reach with the sentence on it at once (its tab kept), and shown with the folder held nothing changes: "
      + J({ stays, screen: P.S.screen, unopened: P.S.unopened && P.S.unopened.dir }));
  }

  /* ---- 10. A WRITE, A PUBLISH, A SHEET, AN UNDO AND A PRESS THAT EACH LOSE AN EDIT ---------------------------------------- */
  {
    /* A disk that takes part of a write: the old file stays, or the new one lands whole. */
    const f = path.join(SCRATCH, "short.json");
    fs.writeFileSync(f, "the whole file as it was");
    const realWrite = fs.writeSync;
    let said = null;
    fs.writeSync = (fd, data) => {
      const all = Buffer.from(String(data), "utf8"), half = all.subarray(0, Math.floor(all.length / 2));
      return realWrite(fd, half, 0, half.length);
    };
    try { writeWhole(f, "the whole new text, every byte of it"); } catch (e) { said = e; }
    finally { fs.writeSync = realWrite; }
    const left = fs.readFileSync(f, "utf8");
    check(left === "the whole new text, every byte of it" || (!!said && left === "the whole file as it was"),
      "esv10 a write the disk takes only half of leaves the file as it was, with a refusal, or lands it whole; never half a file: "
      + J({ left, threw: !!said }));
  }

  {
    /* The other Studio saves a card just after the publish read the draft to give it the edition's dates. */
    const pr = await mk("Published while another saves");
    const out = path.join(SCRATCH, "published-out");
    const draftAt = path.resolve(pr.dir, DRAFT_FILE);
    const realRename = fs.renameSync, realRead = fs.readFileSync;
    let armed = false, fired = false;
    fs.renameSync = function (from, to) {
      const r = realRename.apply(this, arguments);
      if (/\.ec$/.test(String(to)) && path.dirname(path.resolve(String(to))) === path.resolve(out)) armed = true;
      return r;
    };
    fs.readFileSync = function (p) {
      const r = realRead.apply(this, arguments);
      if (armed && !fired && typeof p === "string" && path.resolve(p) === draftAt) {
        fired = true;
        execFileSync(process.execPath, [SELF, "--save", pr.dir, pr.card2, "B SAVED WHILE PUBLISHING"], { stdio: "ignore", windowsHide: true });
      }
      return r;
    };
    let done = null;
    try { done = await wire(publishAt(S, pr.dir, out, { notes: "one" })); }
    finally { fs.renameSync = realRename; fs.readFileSync = realRead; }
    check(fired && !done.error && cardText(pr.dir, pr.card2) === "B SAVED WHILE PUBLISHING",
      "esv11 a card another Studio saves while the publish writes the edition's dates into the draft is still in the draft after the publish: "
      + J({ fired, error: done.error, card: cardText(pr.dir, pr.card2) }));
  }

  {
    /* One place of a replace undone, then the whole replace: a title typed between them stays. */
    const pr = await mk("Two undos");
    const id = (await S.addCard(pr.dir, pr.shelf, "Title before", "the cat and the cat")).card.id;
    const rows = (await S.findPlaces(pr.dir, { find: "cat" })).rows.filter((r) => r.id === id);
    await S.replacePlaces(pr.dir, { find: "cat", replace: "dog" }, rows.map((r) => r.key));
    await S.saveCard(pr.dir, id, { title: { en: "Title typed later" } });
    const e = (await S.changesSince(pr.dir)).list.find((x) => x.did && x.did.kind === "replace" && x.cards.some((c) => c.id === id));
    const one = await wire(S.undoChange(pr.dir, e.n, 0));
    const whole = await wire(S.undoChange(pr.dir, e.n));
    const card = draftOf(pr.dir).cards.find((c) => c.id === id);
    check(!one.error && card.title.en === "Title typed later",
      "esv13 a title typed after a replace stays when one place of the replace and then the whole replace are undone: "
      + J({ one: one.error, whole: whole.error || whole.refused || null, title: card.title.en, body: card.body.en }));
  }

  {
    /* The same, typed into the field the replace changed: undoing one place must not take the typing in as what the replace left. */
    const pr = await mk("Two undos in one field");
    const id = (await S.addCard(pr.dir, pr.shelf, "Title before", "the cat and the cat")).card.id;
    const rows = (await S.findPlaces(pr.dir, { find: "cat" })).rows.filter((r) => r.id === id);
    await S.replacePlaces(pr.dir, { find: "cat", replace: "dog" }, rows.map((r) => r.key));
    await S.saveCard(pr.dir, id, { body: { en: "the dog and the dog, and a sentence typed later" } });
    const e = (await S.changesSince(pr.dir)).list.find((x) => x.did && x.did.kind === "replace" && x.cards.some((c) => c.id === id));
    const one = await wire(S.undoChange(pr.dir, e.n, 0));
    const whole = await wire(S.undoChange(pr.dir, e.n));
    const card = draftOf(pr.dir).cards.find((c) => c.id === id);
    check(/typed later/.test(card.body.en),
      "esv15 a sentence typed into the replaced field after the replace stays when one place and then the whole replace are undone,"
      + " or the whole undo is refused: " + J({ one: one.error, whole: whole.error || whole.refused || null, body: card.body.en }));
  }

  {
    /* The quick facts, the same: one place undone, then the whole replace, with words typed into them between. */
    const pr = await mk("Two undos in the facts");
    const replaced = async (words, later) => {
      await S.saveFacts(pr.dir, words);
      const rows = (await S.findPlaces(pr.dir, { find: "cat" })).rows.filter((r) => r.kind === "facts");
      await S.replacePlaces(pr.dir, { find: "cat", replace: "dog" }, rows.map((r) => r.key));
      if (later) await S.saveFacts(pr.dir, draftOf(pr.dir).facts + later);
      const e = (await S.changesSince(pr.dir)).list.find((x) => x.did && x.did.kind === "replace" && x.facts);
      const one = await wire(S.undoChange(pr.dir, e.n, 0)), mid = draftOf(pr.dir).facts;
      const whole = await wire(S.undoChange(pr.dir, e.n));
      return { one: one.error, mid, whole: whole.error || whole.refused || null, facts: draftOf(pr.dir).facts };
    };
    const typed = await replaced("cat a cat", " more"), alone = await replaced("cat and cat", "");
    check(!typed.one && typed.mid === "cat a dog more" && !!typed.whole && typed.facts === "cat a dog more"
      && !alone.one && alone.mid === "cat and dog" && !alone.whole && alone.facts === "cat and cat",
      "esv16 words typed into the quick facts after a replace stay when one place and then the whole replace are undone (the whole undo is"
      + " refused), and with nothing typed both undos go through: " + J({ typed, alone }));
  }

  {
    /* Publish pressed while a card's save stands refused: the window does not open over a draft without the edit, and the refusal stays said. */
    const pr = await mk("Publish after a refusal");
    const page = pageOver(root, { card: () => wire(Promise.resolve(refusedDisk)) });
    const { P } = page;
    await P.openDir(pr.dir);
    P.S.sel = pr.card;
    P.queueSave(pr.card, { body: { en: "Typed and refused by the disk." } });
    P.__get("API").publishPlan = (d) => wire(S.publishPlan(d));
    P.S.open.project.teams = [{ team: "t-stand-in" }];
    await P.ACTS.publish();
    const unsaved = P.__get("unsaved").size;
    check(!P.__get("CORE").pbWin() && !!P.S.err && cardText(pr.dir, pr.card) === "First body.",
      "esv14 Publish pressed while a card's save stands refused opens no window over the draft without it, and the refusal stays on the screen: "
      + J({ window: !!P.__get("CORE").pbWin(), err: P.S.err, unsaved, card: cardText(pr.dir, pr.card) }));
  }

  {
    /* A reply window's Save the disk refuses, then Cancel: the window held the text and the disk took none of it, so nothing of it is
       sent later by the page's own retry. The refusal is injected into the one save. */
    const pr = await mk("Refused then cancelled");
    let refuse1 = true;
    const sent = [];
    const page = pageOver(root, { card: (d, i, p) => { sent.push(JSON.parse(JSON.stringify(p))); if (refuse1) { refuse1 = false; return refusedDisk; } return null; } });
    const { P } = page;
    await P.openDir(pr.dir);
    const at = (a) => ({ getAttribute: (k) => (a[k] == null ? null : String(a[k])), closest: () => null });
    await P.ACTS.pick(at({ "data-id": pr.card }));
    const w = P.__get("edsHere")().win.card;
    w.hold.card.title = Object.assign({}, w.hold.card.title, { en: "Typed in the window, refused" });
    await P.ACTS["ce-save"](at({}));
    const afterSave = { unsaved: P.__get("unsaved").size, held: !!(w.hold && Object.keys(w.hold.patch || {}).length === 0 && w.hold.card.title.en === "Typed in the window, refused") };
    await P.ACTS["ce-cancel"](at({}));
    sent.length = 0;
    const flushed = await P.__get("flush")();
    check(afterSave.unsaved === 0 && flushed === true && sent.length === 0 && cardTitle(pr.dir, pr.card) === "First card",
      "esv17 a reply window's Save the disk refuses and Cancel then drops is not written by the next flush: nothing of it is kept as unsaved beside the window, nothing is sent, the draft is as it was: "
      + J({ afterSave, flushed, sent: sent.length, title: cardTitle(pr.dir, pr.card) }));
  }

  {
    /* The table's change and the window's refused Save, in each order they can meet: the table's is the page's to send again, the window's
       is the window's, which Cancel drops. */
    const meet = async (name, scene) => {
      const pr = await mk(name);
      let refusing = true;
      const sent = [];
      const page = pageOver(root, { card: (d, i, p) => { sent.push(J(p)); return refusing ? sleep(40).then(() => refusedDisk) : null; } });
      const { P } = page;
      await P.openDir(pr.dir);
      const at = (a) => ({ getAttribute: (k) => (a[k] == null ? null : String(a[k])), closest: () => null });
      await P.ACTS.pick(at({ "data-id": pr.card }));
      const w = P.__get("edsHere")().win.card, flush = P.__get("flush");
      const table = (title) => P.queueSave(pr.card, { title: { en: title } }, true);
      const save = () => { w.hold.card.body = Object.assign({}, w.hold.card.body, { en: "Typed in the window" }); return P.ACTS["ce-save"](at({})); };
      const out = async (n) => { for (let i = 0; i < 200 && sent.length < n; i++) await sleep(2); };
      await scene({ table, flush, save, out });
      const held = w.hold.card.body.en;
      await P.ACTS["ce-cancel"](at({}));
      refusing = false;
      const flushed = await flush();
      return { flushed, held, title: cardTitle(pr.dir, pr.card), body: cardText(pr.dir, pr.card) };
    };
    const r = {
      before: await meet("Meets before", async (x) => { x.table("From the table"); const t = x.flush(), s = x.save(); await Promise.all([t, s]); }),
      sent: await meet("Meets sent", async (x) => { const s = x.save(); await x.out(1); x.table("From the table"); await Promise.all([s, x.flush()]); }),
      waiting: await meet("Meets waiting", async (x) => { const s = x.save(); await x.out(1); x.table("From the table"); await s; }),
      newer: await meet("Meets newer", async (x) => { x.table("Refused before"); await x.flush(); const s = x.save(); await x.out(3); x.table("From the table");
        await Promise.all([s, x.flush()]); }),
    };
    check(Object.keys(r).every((k) => r[k].flushed && r[k].held === "Typed in the window" && r[k].title === "From the table" && r[k].body === "First body."),
      "esv18 a change from the table meeting a window's refused Save is written once the disk takes writes, in every order, and nothing of the window's with it: " + J(r));
  }

  {
    /* Another program writes a reply into the draft and leaves the file's own hash as it was. */
    const outside = (dir, id, words) => { const at = path.join(dir, DRAFT_FILE), d = JSON.parse(fs.readFileSync(at, "utf8")); d.cards.find((c) => c.id === id).body.en = words; fs.writeFileSync(at, J(d, null, 1) + "\n"); };
    const frame = (r) => String((r.said && r.said.frame) || r.error || r.refused || "");
    const r = {};
    for (const how of ["delete", "bulk", "publish"]) {
      const pr = await mk("Outside " + how);
      if (how === "bulk") await S.replacePlaces(pr.dir, { find: "First body", replace: "Changed" }, (await S.findPlaces(pr.dir, { find: "First body" })).rows.map((x) => x.key));
      else await S.deleteCard(pr.dir, pr.card);
      outside(pr.dir, pr.card2, "Written by another program.");
      if (how === "publish") await publishAt(S, pr.dir, path.join(SCRATCH, "outside-out"));
      const before = fs.readFileSync(path.join(pr.dir, DRAFT_FILE), "utf8"), un = await wire(how === "bulk" ? S.undoBulk(pr.dir) : S.undoDelete(pr.dir));
      r[how] = /^the catalog has changed since/.test(frame(un)) && fs.readFileSync(path.join(pr.dir, DRAFT_FILE), "utf8") === before || [frame(un), cardText(pr.dir, pr.card2)];
    }
    /* A restore from the Archive undone after a further save: the change no list holds is asked about, as any is. */
    const back = await mk("Outside restore");
    await publishAt(S, back.dir, path.join(SCRATCH, "outside-restore"));
    await S.saveCard(back.dir, back.card, { body: { en: "Later." } });
    const roll = await S.restoreEdition(back.dir, (await S.openProject(back.dir)).editions.slice(-1)[0].edition || (await S.openProject(back.dir)).editions.slice(-1)[0]);
    outside(back.dir, back.card2, "Written by another program.");
    await S.saveCard(back.dir, back.card, { body: { en: "Once more." } });
    const asks = await wire(S.undoChange(back.dir, roll.n, null, { later: 1 }));
    r.restore = asks.refused === "later" && asks.unlisted === true && cardText(back.dir, back.card2) === "Written by another program." || asks;
    check(Object.values(r).every((x) => x === true),
      "esv19 Undo of a delete, of a change to many or of a restore leaves what another program wrote into the draft since, and says why, across a publish too: " + J(r));

    /* Two published replies changed by another program: the Undo of the one shown takes back that one, and nothing where it is not as it was shown. */
    const pr = await mk("Two outside");
    await publishAt(S, pr.dir, path.join(SCRATCH, "outside-two"));
    outside(pr.dir, pr.card2, "B from outside.");
    const shown = (await S.changesSince(pr.dir)).list.find((e) => e.elsewhere);
    outside(pr.dir, pr.card, "A from outside.");
    const one = await wire(S.undoChange(pr.dir, shown.n, null, null, shown.print)), texts = [cardText(pr.dir, pr.card), cardText(pr.dir, pr.card2)];
    outside(pr.dir, pr.card2, "B again.");
    const seen = (await S.changesSince(pr.dir)).list.find((e) => e.elsewhere && e.cards[0].id === pr.card2);
    outside(pr.dir, pr.card2, "B once more.");
    const two = await wire(S.undoChange(pr.dir, seen.n, null, null, seen.print)), none = await wire(S.undoChange(pr.dir, seen.n));
    check(!one.error && texts.join("|") === "A from outside.|Second body." && /has changed there since/.test(frame(two)) && /has changed there since/.test(frame(none)) && cardText(pr.dir, pr.card2) === "B once more.",
      "esv20 the Undo of a reply another program changed takes back that reply as it was shown, and no other: " + J([frame(one), texts, frame(two), frame(none), cardText(pr.dir, pr.card2)]));
  }

  /* ---- PLANTS ----------------------------------------------------------------------------------------------------------- */
  copyPlants({
    root: ROOT, self: SELF, label: "editing-saves", onlyVar: "EDITING_SAVES_ONLY", check, skip, timeout: 240000,
    plants: [
      { mark: "esv-stale", leg: "esv1b", rel: "src/whole-write.cjs", line: "        void 0;" },
      { mark: "esv-lock", leg: "esv1c", rel: "src/whole-write.cjs", line: "      const unlock = () => {};" },
      { mark: "esv-retry", leg: "esv7", rel: "src/stale-redo.cjs", line: "      if (true) throw e;" },
      { mark: "esv-any-fault", leg: "esv2a", rel: "src/refusal.mjs", line: "  if (!r) return e;" },
      { mark: "esv-close-refused", leg: "esv2c", rel: "ui/app.js", line: "    if (closeSent || !waiting) return;" },
      { mark: "esv-facts-kept", leg: "esv3b", rel: "ui/app.js", line: "    if (factsPending && factsPending.dir !== dir) void 0;" },
      { mark: "esv-follow-card", leg: "esv4b", rel: "ui/app.js", line: "    if (false) void 0;" },
      { mark: "esv-spot-empty", leg: "esv5a", rel: "src/studio.mjs", line: "      if ((one.id && !card) || text.slice(one.at, one.at + to.length) !== to)" },
      { mark: "esv-undo-landed", leg: "esv7", rel: "src/studio.mjs", line: "    if (o && o.seen) o.seen.raw = o.seen.raw || seen.raw;" },
      { mark: "esv-lock-stuck", leg: "esv1f", rel: "src/whole-write.cjs", line: "        l.locked = true;" },
      { mark: "esv-draft-name", leg: "esv5b", rel: "src/studio.mjs", line: "    if (false) return null;" },
      { mark: "esv-hold-flush", leg: "esv8a", rel: "ui/app.js", line: "    flush: async () => true," },
      { mark: "esv-hold-shown-open", leg: "esv9", rel: "ui/app.js", line: "    if (false) return;" },
      { mark: "esv-hold-shown", leg: "esv8c", rel: "ui/app.js", line: "    shown: async () => {}," },
      { mark: "esv-short-write", leg: "esv10", rel: "src/whole-write.cjs", line: "      fs.writeSync(fd, bytes);" },
      { mark: "esv-dates-compare", leg: "esv11", rel: "src/publish.mjs", line: "        writeWhole(draftAt, json(next));" },
      { mark: "esv-spot-field", leg: "esv13", rel: "src/studio.mjs", line: "      if (c) c.now = copyOf(after);" },
      { mark: "esv-spot-splice", leg: "esv15", rel: "src/studio.mjs", line: "      if (left) Object.assign(left, after[one.field]);" },
      { mark: "esv-own-page", leg: "esv18", rel: "ui/app.js", line: "      const keep = job.patch;" },
      { mark: "esv-own-order", leg: "esv18", rel: "ui/app.js", line: "        else unsaved.set(key, { dir: job.dir, id: job.id, patch: mergePatch(keep, had), from: {} });" },
      { mark: "esv-spot-facts", leg: "esv16", rel: "src/studio.mjs", line: "      if (!one.id && kept.facts) kept.facts.now = after;" },
      { mark: "esv-publish-flush", leg: "esv14", rel: "ui/publish-window.js", line: "      await flush(); await flushTag(); await flushFacts();" },
      { mark: "up-refused", leg: "esv21b", rel: "ui/app.js", line: "    if (mine !== leaveTurn) return false;" },
      { mark: "up-sending", leg: "esv21d", rel: "ui/app.js", line: "    while (false) {" },
      { mark: "up-invites", leg: "esv21e", rel: "ui/app.js", line: "  const piSending = () => false;" },
      { mark: "up-drafts-read", leg: "esv21f", rel: "src/studio.mjs", line: "async function modelDrafts(dir) { return { drafts: Drafts.draftsRead(path.resolve(String(dir || \"\"))) }; }" },
      { mark: "up-sent-again", leg: "esv21g", rel: "ui/app.js", line: "    void 0;" },
      { mark: "up-close-turn", leg: "esv21i", rel: "ui/app.js", line: "      void turn;" },
      { mark: "up-start-keeps", leg: "esv21j", rel: "ui/app.js", line: "    if (!edStarted) return \"starting\";" },
    ],
  });

  check(asserted + skipped + 1 === EXPECTED,
    "esv6 every leg ran: " + (asserted + skipped + 1) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
  process.stdout.write("editing-saves: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)"
    + (PLANTS_OFF ? " (ETIUDA_PLANTS=off)" : "") + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "editing-saves");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stdout.write("  FAIL tests/editing-saves.mjs threw: " + (e && e.stack || e) + "\n");
  process.exit(1);
});
