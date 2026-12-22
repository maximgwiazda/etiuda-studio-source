/* THE SAVE'S BUDGET, AND THE CHANGES LIST UNDER TWO STUDIOS (a refused save counted as a revert by
 * tests/editing-saves.mjs esv1a).
 *
 *     node tests/save-budget.mjs
 *
 * Node only, no window. The second Studio is a node process of this file. Claims:
 *   sb1  a card saved while a second process rewrites the draft through writeWhole with a compare, byte-different and the same
 *        in content, every millisecond for a second and a half, lands every time: no refusal, and the last value stands. The
 *        retry's budget is a time (about 2 s, the lock's own wait), and not twelve tries a few milliseconds apart, which gave
 *        up after about 300 ms and refused with the "another copy of Studio" sentence
 *   sb2  CONTROL: the same saves with no second process land, so sb1's refusals were the churn's
 *   sb3  an entry the other Studio wrote into the Changes list between a save's read of it and its write stays beside the save's
 *        own (the other's write placed in that gap by a hook on the read, so it is met every time); sb3b the same with two real
 *        processes saving different cards of one catalog at once, nothing refused and no entry missing
 *   sb4  a Changes list that is read but is no list (damaged bytes) is set aside, never deleted: copied whole beside the catalog under
 *        a dated name, a new list begun, one quiet line in Changes; sb4b where the copy cannot be
 *        made it is left exactly as it is and the journal stops (the old sb4), the line saying so; sb4c a read that fails with a
 *        system code leaves it as it is too; a list that is not there yet is made fresh (sb5, the control). The save lands in all
 *        of them
 *   sb7  a mkdir of the draft's lock that Windows refuses once with EPERM (the other Studio's rmdir of it not yet done: the test
 *        architect's class C, 1 in 5 runs of esv1a with no load) is waited out and the save lands, where it was thrown as
 *        "could not write ... read-only or open"; a refusal that does not go is still thrown as it came, a fault of the disk (sb7b)
 *   sb8  a read of the draft that is refused once with EPERM lands the save too, the draft being read with no lock
 *   sb10 the stamp on project.json after the draft is written: a lock on it refused for the whole wait (sb10) or stale and stuck (sb10b)
 *        does not fail the save, so a new card is added once and not again by the page's repeat
 *   sb9  a field the other Studio set in project.json between a save's read of it and its write is kept beside the save's own stamp
 * Each is planted red in a scratch copy of the tree (tests/plant-copy.mjs): the retry's budget taken out (esv-retry) reddens sb1,
 * the compare taken out of the list's write (esv-journal-was) reddens sb3, the copy not made (esv-journal-aside) reddens sb4, the
 * strict read taken out (esv-journal-read) reddens sb4c, the lock's mkdir not waited out (esv-lock-eperm) sb7, the read asked once only (esv-read-busy) sb8, and the stamp written
 * with no compare (esv-project-was) sb9, the stamp's busy and stuck taken as fatal (esv-stamp-busy) sb10. ETIUDA_PLANTS=off skips them and counts each.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import { CHANGES_FILE } from "../src/dated.mjs";
import { DRAFT_FILE } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { writeWhole } from "../src/whole-write.cjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "save-budget");
const ONLY = process.env.SAVE_BUDGET_ONLY || "";
const EXPECTED = 24;
const SAVES = 60, CHURN_MS = 1500, HALF = 30;
const WORST_SAVE_MS = 15000; /* the budget is 2 s a try and the churn 1.5 s: a save slower than this is a stall, not contention */
const J = JSON.stringify;
const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
const draftOf = (dir) => JSON.parse(fs.readFileSync(path.join(dir, DRAFT_FILE), "utf8"));

/* The second Studio rewriting the draft: the same content in other bytes, written the way a save writes (with the compare). */
if (process.argv[2] === "--churn") {
  const [dir, ms] = process.argv.slice(3);
  const at = path.join(dir, DRAFT_FILE);
  const end = Date.now() + +ms;
  let writes = 0, flip = 0;
  while (Date.now() < end) {
    try {
      const was = fs.readFileSync(at);
      const doc = JSON.parse(was.toString("utf8"));
      let text = J(doc, null, 1 + (flip++ % 3));
      if (text === was.toString("utf8")) text = J(doc, null, 1 + (flip++ % 3));
      writeWhole(at, text, { was });
      writes++;
    } catch { /* stale, or a read that met a rename: the next turn */ }
    nap(1);
  }
  process.stdout.write(J({ writes }) + "\n");
  process.exit(0);
}
/* The other Studio saving cards of its own, each once. */
if (process.argv[2] === "--saves") {
  const [dir, tag, ...ids] = process.argv.slice(3);
  let errors = 0;
  for (const id of ids) { try { await S.saveCard(dir, id, { body: { en: tag + " " + id } }); } catch { errors++; } }
  process.stdout.write(J({ errors }) + "\n");
  process.exit(0);
}

const spawned = (args) => new Promise((res) => {
  const c = spawn(process.execPath, [SELF, ...args], { stdio: ["ignore", "pipe", "inherit"], windowsHide: true });
  let out = "";
  c.stdout.on("data", (d) => { out += d; });
  c.on("close", (code) => { let v = null; try { v = JSON.parse(out.trim()); } catch { /* shown by the check */ } res({ code, v }); });
});

async function main() {
  clearScratch(SCRATCH);
  let asserted = 0, failed = 0, skipped = 0;
  const check = (cond, line) => {
    asserted++;
    if (cond) process.stdout.write("  ok   " + line + "\n");
    else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
  };
  const skip = (line) => { skipped++; process.stdout.write("  skip " + line + "\n"); };
  const want = (leg) => !ONLY || ONLY === leg || (ONLY.startsWith(leg) && /^[a-z]$/.test(ONLY.slice(leg.length)));
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const L = [{ code: "en" }, { code: "pl" }];
  const mk = async (name, cards) => {
    const p = await S.newProject(root, name, L);
    const shelf = (await S.addTag(p.dir, "shelf", { en: "General", pl: "Ogólne" })).tag.id;
    const ids = [];
    for (let i = 0; i < cards; i++) ids.push((await S.addCard(p.dir, shelf, "Card " + i, "Body " + i + ".")).card.id);
    return { dir: p.dir, ids, shelf };
  };
  /* A save's outcome as the loop counts it: a refusal is an error, the value kept is the last one that landed. */
  const saveLoop = async (dir, id) => {
    let errors = 0, said = "", last = "", worst = 0;
    for (let i = 1; i <= SAVES; i++) {
      const t0 = Date.now();
      try { await S.saveCard(dir, id, { body: { en: "v" + i } }); last = "v" + i; }
      catch (e) { errors++; said = said || String(e && e.message || e).slice(0, 80); }
      worst = Math.max(worst, Date.now() - t0);
    }
    return { errors, said, last, worst };
  };

  if (want("sb1")) {
    const pr = await mk("Churned", 1);
    const churn = spawned(["--churn", pr.dir, String(CHURN_MS)]);
    await new Promise((r) => setTimeout(r, 100));
    const r = await saveLoop(pr.dir, pr.ids[0]);
    const c = await churn;
    const body = ((draftOf(pr.dir).cards.find((x) => x.id === pr.ids[0]) || {}).body || {}).en;
    check(r.errors === 0 && body === "v" + SAVES && c.v && c.v.writes >= 50 && r.worst < WORST_SAVE_MS,
      "sb1 a card saved " + SAVES + " times while a second process rewrote the draft " + (c.v ? c.v.writes : "?") + " times in " + CHURN_MS
      + " ms lands every save, none refused, the last value standing and the slowest save under " + WORST_SAVE_MS + " ms: " + J({ errors: r.errors, said: r.said, body, worstSaveMs: r.worst }));
  }
  if (want("sb2")) {
    const pr = await mk("Quiet", 1);
    const r = await saveLoop(pr.dir, pr.ids[0]);
    check(r.errors === 0 && r.last === "v" + SAVES,
      "sb2 CONTROL: the same " + SAVES + " saves with no second process land, none refused: " + J({ errors: r.errors, last: r.last }));
  }
  if (want("sb3")) {
    /* THE OTHER STUDIO'S WRITE, PLACED BETWEEN A SAVE'S READ OF THE LIST AND ITS WRITE, which a race of two processes meets once in a long
       while and this meets every time: the first read of changes.json after the hook is armed is followed, before it returns, by an
       entry the other Studio wrote through the same writer. A write that kept the compare reads again and keeps both entries; one
       that did not lays its own list over the other's. */
    const pr = await mk("Two journals", 5);
    const at = path.join(pr.dir, CHANGES_FILE);
    const real = fs.readFileSync;
    let armed = 0;
    fs.readFileSync = function (p, ...rest) {
      const r = real.call(this, p, ...rest);
      if (armed && typeof p === "string" && p.endsWith(CHANGES_FILE)) {
        const k = armed; armed = 0;
        const doc = JSON.parse(real.call(fs, at, "utf8"));
        doc.list.push({ n: 900 + k, at: new Date().toISOString(), cards: [{ id: "other-" + k, at: 0, was: null, now: { id: "other-" + k } }], hash: "other" + k });
        writeWhole(at, JSON.stringify(doc));
      }
      return r;
    };
    try {
      for (let k = 1; k <= pr.ids.length; k++) { armed = k; await S.saveCard(pr.dir, pr.ids[k - 1], { body: { en: "mine " + k } }); }
    } finally { fs.readFileSync = real; }
    const list = JSON.parse(real.call(fs, at, "utf8")).list;
    const held = new Set(list.flatMap((e) => e.cards.map((c) => c.id)));
    const lost = pr.ids.filter((id) => !held.has(id)).length + pr.ids.map((_, k) => "other-" + (k + 1)).filter((id) => !held.has(id)).length;
    check(lost === 0,
      "sb3 an entry another Studio wrote into the Changes list between a save's read and its write is kept beside the save's own, "
      + pr.ids.length + " times over: " + J({ entries: list.length, lost }));
    /* and two processes saving at once, as they would: no entry of either is missing (a race that may or may not meet the window) */
    const two = await mk("Two processes", HALF * 2);
    const [a, b] = await Promise.all([
      spawned(["--saves", two.dir, "A", ...two.ids.slice(0, HALF)]),
      spawned(["--saves", two.dir, "B", ...two.ids.slice(HALF)]),
    ]);
    const l2 = JSON.parse(fs.readFileSync(path.join(two.dir, CHANGES_FILE), "utf8")).list;
    const j2 = new Set(l2.flatMap((e) => e.cards.map((c) => c.id)));
    const miss = two.ids.filter((id) => !j2.has(id));
    check(a.v && b.v && a.v.errors === 0 && b.v.errors === 0 && miss.length === 0,
      "sb3b two processes saving " + HALF + " cards each of one catalog at once refuse nothing and leave all " + two.ids.length + " cards' entries in the list: "
      + J({ errors: [a.v && a.v.errors, b.v && b.v.errors], entries: l2.length, missing: miss.length }));
  }
  if (want("sb4")) {
    /* Was: sb4 a Changes list that cannot be read is left exactly as it is by a save, and the save itself lands. That holds still where the
       list cannot be read at all (sb4c) or its copy cannot be made (sb4b); a damaged list whose bytes are read is now set aside (Claude
       nothing deleted, a dated copy beside the catalog, a new list begun, one quiet line in Changes). */
    const damaged = Buffer.from('{"kind":"etiuda-studio-changes","n":4,"list":[{"n":1,');
    const asides = (dir) => fs.readdirSync(dir).filter((n) => /^changes\.earlier-\d{4}-\d\d-\d\dT[\d-]+Z\.json$/.test(n));
    const bodyOf = (pr, i) => ((draftOf(pr.dir).cards.find((x) => x.id === pr.ids[i]) || {}).body || {}).en;

    const pr = await mk("Damaged list", 2);
    const at = path.join(pr.dir, CHANGES_FILE);
    fs.writeFileSync(at, damaged);
    let threw = null;
    try { await S.saveCard(pr.dir, pr.ids[0], { body: { en: "after the damage" } }); } catch (e) { threw = String(e && e.message || e); }
    const copies = asides(pr.dir);
    const copy = copies.length ? fs.readFileSync(path.join(pr.dir, copies[0])) : null;
    let now = null;
    try { now = JSON.parse(fs.readFileSync(at, "utf8")); } catch { now = null; }
    const seen = await S.changesSince(pr.dir);
    check(!threw && bodyOf(pr, 0) === "after the damage" && copies.length === 1 && copy && copy.equals(damaged)
          && now && Array.isArray(now.list) && now.list.length === 1 && now.earlier && now.earlier.file === copies[0]
          && seen.note && seen.note.kind === "set-aside" && seen.note.file === path.join(pr.dir, copies[0]),
      "sb4 a Changes list that is read but is no list is set aside: its bytes kept whole in a dated copy beside the catalog, a new list begun and the save's entry written in it, the save landing, and the Changes answer carrying the note: "
      + J({ threw, copies, copyIsTheDamagedBytes: !!(copy && copy.equals(damaged)), entries: now && now.list && now.list.length, note: seen.note && seen.note.kind }));

    /* sb4b: the copy cannot be made, so the list is left exactly as it is and the journal stops (the old behaviour), the Changes line saying so */
    const pb = await mk("Damaged list, no copy", 2);
    const atB = path.join(pb.dir, CHANGES_FILE);
    fs.writeFileSync(atB, damaged);
    const realCopy = fs.copyFileSync;
    fs.copyFileSync = function (src, dest, ...rest) {
      if (typeof dest === "string" && /changes\.earlier-/.test(dest)) throw Object.assign(new Error("EPERM: stand-in, copyfile " + dest), { code: "EPERM" });
      return realCopy.call(this, src, dest, ...rest);
    };
    let threwB = null;
    try { await S.saveCard(pb.dir, pb.ids[0], { body: { en: "no copy possible" } }); } catch (e) { threwB = String(e && e.message || e); } finally { fs.copyFileSync = realCopy; }
    const seenB = await S.changesSince(pb.dir);
    check(!threwB && bodyOf(pb, 0) === "no copy possible" && fs.readFileSync(atB).equals(damaged) && asides(pb.dir).length === 0
          && seenB.note && seenB.note.kind === "unread",
      "sb4b CONTROL (the old sb4): where the copy cannot be made the damaged list is left exactly as it is, the save lands and the Changes answer says the list could not be read: "
      + J({ threw: threwB, listBytesUnchanged: fs.readFileSync(atB).equals(damaged), note: seenB.note && seenB.note.kind }));

    /* sb4c: a read that fails with a system code, for good, leaves the list as it is (the strict read) */
    const pc = await mk("Unreadable list", 2);
    const atC = path.join(pc.dir, CHANGES_FILE);
    const goodBefore = fs.readFileSync(atC);
    const realRead = fs.readFileSync;
    fs.readFileSync = function (p, ...rest) {
      if (typeof p === "string" && p.endsWith(CHANGES_FILE)) throw Object.assign(new Error("EPERM: stand-in, read " + p), { code: "EPERM" });
      return realRead.call(this, p, ...rest);
    };
    let threwC = null;
    try { await S.saveCard(pc.dir, pc.ids[0], { body: { en: "list unreadable" } }); } catch (e) { threwC = String(e && e.message || e); } finally { fs.readFileSync = realRead; }
    check(!threwC && bodyOf(pc, 0) === "list unreadable" && fs.readFileSync(atC).equals(goodBefore) && asides(pc.dir).length === 0,
      "sb4c a Changes list whose read fails with a system code is left exactly as it is by a save, no copy and no new list, and the save itself lands: " + J({ threw: threwC }));

    const fresh = await mk("Fresh list", 1);
    const freshAt = path.join(fresh.dir, CHANGES_FILE);
    fs.rmSync(freshAt, { force: true });
    await S.saveCard(fresh.dir, fresh.ids[0], { body: { en: "first change" } });
    let made = null;
    try { made = JSON.parse(fs.readFileSync(freshAt, "utf8")); } catch { made = null; }
    check(made && Array.isArray(made.list) && made.list.length === 1 && made.list[0].cards[0].id === fresh.ids[0],
      "sb5 CONTROL: a list that is not there yet is made fresh by the first save, one entry: " + J({ entries: made && made.list && made.list.length }));
  }

  /* One fault, thrown once, into an fs call of the next save. The same fs object the source files hold, so it reaches them. */
  const once = (name, match, code, body) => {
    const real = fs[name];
    let thrown = 0;
    fs[name] = function (p, ...rest) {
      if (!thrown && typeof p === "string" && match(p)) { thrown++; throw Object.assign(new Error(code + ": stand-in, " + name + " " + p), { code }); }
      return real.call(this, p, ...rest);
    };
    return body().finally(() => { fs[name] = real; }).then((r) => ({ r, thrown }));
  };
  if (want("sb7")) {
    const pr = await mk("Lock refused", 1);
    let threw = null;
    const a = await once("mkdirSync", (p) => p.endsWith(DRAFT_FILE + ".lock"), "EPERM",
      async () => { try { await S.saveCard(pr.dir, pr.ids[0], { body: { en: "after the refusal" } }); } catch (e) { threw = String(e && e.message || e); } });
    const body = ((draftOf(pr.dir).cards.find((x) => x.id === pr.ids[0]) || {}).body || {}).en;
    check(a.thrown === 1 && !threw && body === "after the refusal",
      "sb7 a mkdir of the draft's lock refused once with EPERM is waited out and the save lands: " + J({ refusedOnce: a.thrown === 1, threw, body }));
    /* a refusal that does not go is a fault of the disk, thrown as it came (a read-only folder says so; the wait is the lock's 2 s) */
    const pr2 = await mk("Lock refused for good", 1);
    const real = fs.mkdirSync;
    fs.mkdirSync = function (p, ...rest) {
      if (typeof p === "string" && p.endsWith(DRAFT_FILE + ".lock")) throw Object.assign(new Error("EPERM: stand-in, mkdir " + p), { code: "EPERM" });
      return real.call(this, p, ...rest);
    };
    let kept = null;
    const t0 = Date.now();
    try { await S.saveCard(pr2.dir, pr2.ids[0], { body: { en: "never" } }); } catch (e) { kept = e; } finally { fs.mkdirSync = real; }
    const took = Date.now() - t0;
    check(kept && kept.code === "EPERM" && !kept.locked && took >= 1500,
      "sb7b CONTROL: a refusal that lasts the whole wait is thrown as it came, a fault of the disk and not 'another copy is saving': " + J({ code: kept && kept.code, locked: !!(kept && kept.locked), ms: took }));
  }
  if (want("sb8")) {
    const pr = await mk("Read refused", 1);
    let threw = null;
    const a = await once("readFileSync", (p) => p.endsWith(DRAFT_FILE), "EPERM",
      async () => { try { await S.saveCard(pr.dir, pr.ids[0], { body: { en: "after the read" } }); } catch (e) { threw = String(e && e.message || e); } });
    const body = ((draftOf(pr.dir).cards.find((x) => x.id === pr.ids[0]) || {}).body || {}).en;
    check(a.thrown === 1 && !threw && body === "after the read",
      "sb8 a read of the draft refused once with EPERM is asked again and the save lands: " + J({ refusedOnce: a.thrown === 1, threw, body }));
  }
  if (want("sb10")) {
    /* THE STAMP AFTER THE DRAFT: the draft is written by the time project.json is stamped, so a lock on it that will not let go (stuck, or a
       refusal that lasts the wait) must not be thrown out of the save: the page would keep the edit and send it again, and a new card would be
       added twice. The stamp falls back to the plain write, as it does for a lock held. */
    const pr = await mk("Stamp refused", 1);
    const projectFile = path.join(pr.dir, "project.json");
    const stampOf = () => JSON.parse(fs.readFileSync(projectFile, "utf8")).edited;
    const cardsIn = () => draftOf(pr.dir).cards.length;
    const before = stampOf(), n0 = cardsIn();
    await new Promise((r) => setTimeout(r, 5));
    const realMkdir = fs.mkdirSync;
    fs.mkdirSync = function (p, ...rest) {
      if (typeof p === "string" && p.endsWith("project.json.lock")) throw Object.assign(new Error("EPERM: stand-in, mkdir " + p), { code: "EPERM" });
      return realMkdir.call(this, p, ...rest);
    };
    let threw = null;
    try { await S.addCard(pr.dir, pr.shelf, "Added while refused", "Body."); } catch (e) { threw = String(e && e.message || e); } finally { fs.mkdirSync = realMkdir; }
    check(!threw && cardsIn() === n0 + 1 && stampOf() !== before,
      "sb10 a lock on project.json that is refused for the whole wait does not fail a save whose draft is written: the card is added once and the stamp is made by the plain write: " + J({ threw, cards: cardsIn() - n0, stamped: stampOf() !== before }));

    const ps = await mk("Stamp stuck", 1);
    const lock = path.join(ps.dir, "project.json.lock");
    fs.mkdirSync(lock);
    fs.writeFileSync(path.join(lock, "left-behind"), "x");
    const old = new Date(Date.now() - 60000);
    fs.utimesSync(lock, old, old);
    const n1 = draftOf(ps.dir).cards.length;
    let threwS = null;
    try { await S.addCard(ps.dir, ps.shelf, "Added while stuck", "Body."); } catch (e) { threwS = String(e && e.message || e); }
    check(!threwS && draftOf(ps.dir).cards.length === n1 + 1,
      "sb10b a stale lock on project.json that cannot be broken does not fail the save either: the card is added once: " + J({ threw: threwS, cards: draftOf(ps.dir).cards.length - n1 }));
  }
  if (want("sb9")) {
    const pr = await mk("Two stamps", 2);
    const projectAt = path.join(pr.dir, "project.json");
    /* How many times a save reads project.json, counted on a save with nothing in the way, the writer's own compare read inside its lock
       left out (a write that bypasses the lock cannot be made safe against, and the other Studio's writes take it); the other Studio's
       write goes after the last of those. */
    const real = fs.readFileSync;
    let reads = 0, injectAt = 0, done = false;
    fs.readFileSync = function (p, ...rest) {
      const r = real.call(this, p, ...rest);
      if (typeof p === "string" && p.endsWith("project.json") && String(new Error().stack).indexOf("whole-write.cjs") < 0) {
        reads++;
        if (injectAt && reads === injectAt && !done) {
          done = true;
          const doc = JSON.parse(real.call(fs, projectAt, "utf8"));
          doc.otherStudio = "set between";
          writeWhole(projectAt, JSON.stringify(doc));
        }
      }
      return r;
    };
    try {
      await S.saveCard(pr.dir, pr.ids[0], { body: { en: "count the reads" } });
      const perSave = reads;
      reads = 0; injectAt = perSave;
      await S.saveCard(pr.dir, pr.ids[1], { body: { en: "with the other Studio between" } });
    } finally { fs.readFileSync = real; }
    const proj = JSON.parse(real.call(fs, projectAt, "utf8"));
    const body = ((draftOf(pr.dir).cards.find((x) => x.id === pr.ids[1]) || {}).body || {}).en;
    check(done && proj.otherStudio === "set between" && body === "with the other Studio between" && !!proj.edited,
      "sb9 a field the other Studio set in project.json between a save's last read of it and its write is kept beside the save's own stamp: "
      + J({ injected: done, kept: proj.otherStudio, edited: !!proj.edited }));
  }

  if (!ONLY) copyPlants({
    root: ROOT, self: SELF, label: "save-budget", onlyVar: "SAVE_BUDGET_ONLY", check, skip, timeout: 240000,
    plants: [
      { mark: "esv-retry", leg: "sb1", rel: "src/stale-redo.cjs", line: "      if (true) throw e;" },
      { mark: "esv-journal-was", leg: "sb3", rel: "src/studio.mjs", line: "    try { writeWhole(at, json(j)); return true; }" },
      { mark: "esv-lock-eperm", leg: "sb7", rel: "src/whole-write.cjs", line: "      if (!e || e.code !== \"EEXIST\") throw e;" },
      { mark: "esv-read-busy", leg: "sb8", rel: "src/stamp-project.mjs", line: "      if (true) throw e;" },
      { mark: "esv-project-was", leg: "sb9", rel: "src/stamp-project.mjs", line: "    try { writeWhole(at, json(next)); return next; }" },
      { mark: "esv-stamp-busy", leg: "sb10", rel: "src/stamp-project.mjs", line: "      if (!(e && (e.stale || e.locked))) throw e;" },
      { mark: "esv-journal-aside", leg: "sb4", rel: "src/studio.mjs", line: "        try { aside = { raw: was, name }; }" },
      { mark: "esv-journal-read", leg: "sb4c", rel: "src/studio.mjs", line: "    } catch { j = freshChanges(); was = null; }" },
    ],
  });
  if (ONLY && failed) process.stdout.write("FAIL " + ONLY + "\n");

  if (!ONLY) check(asserted + skipped + 1 === EXPECTED, "sb6 every leg ran: " + (asserted + skipped + 1) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
  process.stdout.write("save-budget: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  dropScratch(SCRATCH, "save-budget");
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  process.stdout.write("  FAIL tests/save-budget.mjs threw: " + (e && e.stack || e) + "\n");
  process.exit(1);
});
