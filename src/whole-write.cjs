"use strict";
/* A FILE STUDIO REWRITES IS REPLACED WHOLE OR LEFT AS IT WAS. Written in place, a file is
 * truncated and then filled, and a write cut off between the two leaves half of it. So the bytes
 * go to a sibling, are flushed, and a rename puts them over the old file in one step.
 * CommonJS so that `shell/main.js` can require it and the modules under `src/` import it.
 */
const fs = require("node:fs");
const os = require("node:os");
const crypto = require("node:crypto");
const { threadId } = require("node:worker_threads");

/* A RENAME OVER A FILE ANOTHER PROGRAM HAS OPEN IS REFUSED ON WINDOWS for as long as it holds
   it, and a virus scanner or a sync client opening a file just written is the ordinary case, so
   the rename is asked again for a few seconds before the refusal stands. */
const BUSY = ["EPERM", "EACCES", "EBUSY"];
const TRIES = 60, PAUSE_MS = 50;
const nap = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

/* TWO STUDIOS ON ONE PROJECTS ROOT (a share, say) WRITE ONE DRAFT BETWEEN THEM. Every save reads the file, changes its own
   field and writes the whole file back, so a save that read before the other's rename and renamed after it puts the other's
   change out (measured, 2026-11-22: 8 to 18 of 60 saves each, back to back). A caller that read the file hands writeWhole the
   bytes it read, `was`; the write then takes the file's lock, a directory made beside it (a directory is made once or refused,
   on a share too), looks at the file again, and renames only if it still holds those bytes. Otherwise it throws with `stale`
   set, and the caller reads again and redoes its change on what is there. The lock is held for that look and that rename
   only, so a lock older than LOCK_STALE_MS belongs to a Studio that died and is broken. A lock that stays for LOCK_WAIT_MS
   is thrown with `locked` set. Neither carries a system code, so nothing else reads them as a fault of the disk.
   A mkdir of the lock that Windows refuses with EPERM, EACCES or EBUSY, because the other Studio's rmdir of it has not finished
   (seen in 1 of 5 runs of two Studios saving), is waited out like a lock that is there: the rename beside it
   already asks again on these three. If the refusal lasts the whole wait it is thrown as it came, a fault of the disk. */
const LOCK_WAIT_MS = 2000, LOCK_PAUSE_MS = 4, LOCK_STALE_MS = 15000;
const lockOf = (at) => at + ".lock";

/** The time by the clock of the folder `at` stands in, read from a probe made there now; this computer's own where none can be made. */
function folderNow(at) {
  const probe = at + ".probe-" + crypto.randomBytes(4).toString("hex");
  try { fs.writeFileSync(probe, "", { flag: "wx" }); return fs.statSync(probe).mtimeMs; }
  catch { return Date.now(); }
  finally { try { fs.unlinkSync(probe); } catch { /* never made */ } }
}

/** Take the lock beside `at`, or throw `locked`. Returns what to call to let go. */
function lockFile(at) {
  const lock = lockOf(at);
  const until = Date.now() + LOCK_WAIT_MS;
  let stuck = false, ahead = null; /* how far the folder's clock is ahead of this one: a share's lock carries the share's time */
  for (;;) {
    try { fs.mkdirSync(lock); return () => { try { fs.rmdirSync(lock); } catch { /* broken as stale, or gone */ } }; }
    catch (e) {
      const there = !!e && e.code === "EEXIST";
      if (!e || (!there && BUSY.indexOf(e.code) < 0)) throw e; /* plant:esv-lock-eperm */
      let age = 0;
      if (there) {
        if (ahead === null) ahead = folderNow(at) - Date.now(); /* plant:esv-lock-clock */
        try { age = Date.now() + ahead - fs.statSync(lock).mtimeMs; } catch { age = 0; }
      }
      /* A STALE LOCK THAT WILL NOT GO (something inside it, or no right to delete on a share) is not another Studio saving: it is thrown
         with `stuck` naming the folder, so the sentence can say which folder to remove (the test architect's read, D1). */
      if (age > LOCK_STALE_MS) {
        try { fs.rmdirSync(lock); continue; }
        catch (b) { if (b && b.code === "ENOENT") continue; stuck = true; /* another Studio broke it first, or it will not go */ }
      }
      if (Date.now() >= until) {
        if (!there) throw e;
        const l = new Error("another Studio holds " + lock);
        if (stuck) l.stuck = lock; else l.locked = true; /* plant:esv-lock-stuck */
        l.path = at; throw l;
      }
      nap(LOCK_PAUSE_MS);
    }
  }
}

/** A write the disk took none of: a fault of the disk, named as one. */
const shortWrite = () => Object.assign(new Error("the disk took only part of the write"), { code: "EIO" });

/** A unique temporary sibling in the target's own directory, per write, thread and process. */
function tempName(at) {
  const tid = threadId ?? 0;
  const rand = crypto.randomBytes(6).toString("hex");
  return at + "." + process.pid + "." + tid + "." + rand + ".tmp";
}

/** Rename `from` to `to`, a folder as well as a file, asking again while the refusal is BUSY's. */
function renamePatiently(from, to, tries = TRIES, pauseMs = PAUSE_MS) {
  for (let i = 1; ; i++) {
    try { fs.renameSync(from, to); return; }
    catch (e) {
      if (i >= tries || !e || BUSY.indexOf(e.code) < 0) throw e; /* plant:rename-busy */
      nap(pauseMs);
    }
  }
}

/** Write `text` to `at` as UTF-8, whole or not at all. A failure is thrown with `path` naming
 *  `at` rather than the sibling, because that is the file the person knows. `o.mode` is the sibling's mode, which the rename
 *  carries to `at` (OWNER_ONLY for a signing key and its copies); none leaves the system's default. `o.was` is the Buffer the
 *  caller read `at` as, null where there was no file: it is then replaced only while it still holds exactly those bytes, or is still not there
 *  (see the lock above), or the write throws `stale` (changed under it) or `locked` (another Studio's lock would not let go), leaving the file
 *  as it was. `o.tries` is how often the rename is asked for, where the caller writes again soon and must not wait. */
function writeWhole(at, text, o) {
  const tmp = tempName(at); /* plant:write-unique-temp */
  const mode = o && Number.isInteger(o.mode) ? o.mode : undefined;
  let fd = null;
  try {
    fd = fs.openSync(tmp, "w", mode); /* plant:k27-owner-only */
    /* A write may take fewer bytes than it was given (a full disk, a share), and says so only in its count: the rest is
       written until every byte is in, and a write that takes none is thrown, so the old file is never replaced by part of one. */
    const bytes = Buffer.isBuffer(text) ? text : Buffer.from(String(text), "utf8");
    try {
      let done = 0;
      while (done < bytes.length) { const n = fs.writeSync(fd, bytes.subarray(done)); if (!(n > 0)) throw shortWrite(); done += n; } /* plant:esv-short-write */
      fs.fsyncSync(fd);
    }
    finally { fs.closeSync(fd); fd = null; }
    if (o && (Buffer.isBuffer(o.was) || o.was === null)) {
      const unlock = lockFile(at); /* plant:esv-lock */
      try {
        let now = null;
        try { now = fs.readFileSync(at); } catch (e) { if (!e || e.code !== "ENOENT") throw e; }
        if (!(now && o.was ? now.equals(o.was) : now === o.was)) { const e = new Error("changed since it was read: " + at); e.stale = true; throw e; } /* plant:esv-stale */
        renamePatiently(tmp, at);
      } finally { unlock(); }
    } else renamePatiently(tmp, at, o && o.tries);
  } catch (e) {
    if (fd !== null) { try { fs.closeSync(fd); } catch { /* ignore */ } }
    try { fs.unlinkSync(tmp); } catch { /* never made, or already gone */ } /* plant:write-clean-temp */
    if (e && typeof e === "object") e.path = at;
    throw e;
  }
}

/* Read and written by the account that made it alone, where the system decides by the mode (Windows decides by the folder's access list). */
const OWNER_ONLY = 0o600;

/* A FILE THE SYSTEM WOULD NOT LET BE READ (held by another program, or no right to it) IS NOT ONE THAT IS MISSING OR DAMAGED, and what its
   empty reading gave is never written over it. */
const UNREAD = Symbol.for("etiuda.unread");
const refusedRead = (e) => !!(e && e.code && e.code !== "ENOENT");
/* TWO KINDS OF FAILED READ. Held (another program has the file, or the system is short of handles or memory just now): waited for, then
   refused. Any other failure may be a damaged file, which is read as broken text is and never written over. */
const HELD = BUSY.concat(["EAGAIN", "EMFILE", "ENFILE", "ENOMEM"]);
/* An error the system cannot name, met with less memory free than this, says nothing of the file. */
const MEMORY_SHORT = 512 * 1024 * 1024;
const heldRead = (e) => !!e && (HELD.indexOf(e.code) >= 0 || (e.code === "UNKNOWN" && os.freemem() < MEMORY_SHORT));
/** `at` moved to another name beside it, which is answered; throws where it cannot be moved. */
const setAside = (at) => { const to = at + ".damaged-" + Date.now(); renamePatiently(at, to); return to; };
/* A hold of a moment is waited out: a read refused as busy is asked again for about half a second before it is a refusal, which is then
   marked `reading`, so it is said as a read. A path waited for in vain is then asked once for ASK_ONCE_MS, so one denied for good does
   not hold up every read of it. */
const READ_TRIES = 10, ASK_ONCE_MS = 5000;
const inVain = new Map();
function patiently(at, read, clock = Date.now) {
  for (let i = 1; ; i++) {
    try { const got = read(); inVain.delete(at); return got; }
    catch (e) {
      if (heldRead(e) && !(clock() < inVain.get(at))) {
        if (i < READ_TRIES) { nap(PAUSE_MS); continue; }
        inVain.set(at, clock() + ASK_ONCE_MS);
      }
      if (refusedRead(e)) { e.reading = true; e.path = e.path || at; }
      throw e;
    }
  }
}
const readOwn = (at, enc) => patiently(at, () => fs.readFileSync(at, enc));
/* A file is damaged only where every read over about two seconds fails. */
const DAMAGE_TRIES = 5, DAMAGE_PAUSE_MS = 500;
/** What `read` gives of the file at `at`: null where there is none, false where it is damaged. With `aside` a damaged one is then moved
 *  aside, and `aside`, where it is a function, is told the new name. Throws where it is held. */
function readSound(at, enc, aside, read = () => readOwn(at, enc)) {
  for (let i = 1; ; i++) {
    try { return read(); } catch (e) {
      if (heldRead(e)) throw e;
      if (!refusedRead(e)) return null;
      if (i < DAMAGE_TRIES) { nap(DAMAGE_PAUSE_MS); continue; }
      if (aside) { const to = setAside(at); if (typeof aside === "function") aside(to); }
      return false;
    }
  }
}
/** The reading of a read that failed with `e`: `empty`, carrying the refusal where the system gave one, which Object.assign and a spread keep. */
const unreadAs = (empty, e) => (refusedRead(e) ? Object.assign(empty, { [UNREAD]: e }) : empty);
/** The refusal `reading` carries, or undefined. */
const unreadOf = (reading) => (reading ? reading[UNREAD] : undefined);
/** Before the store at `at` is written from `next`: throws the refusal `next` was read under, or the one `at` answers now. A file that
 *  reads but does not parse is damaged, and is copied aside under another name before it is replaced. */
function mayWrite(at, next) {
  if (unreadOf(next)) throw unreadOf(next);
  let text = "";
  try { text = readOwn(at, "utf8"); } catch (e) { if (refusedRead(e)) throw e; return; }
  if (!text.trim()) return;
  try { JSON.parse(text.replace(/^\uFEFF/, "")); } catch { fs.copyFileSync(at, at + ".damaged-" + Date.now()); }
}

module.exports = { writeWhole, folderNow, renamePatiently, tempName, lockOf, TRIES, PAUSE_MS, BUSY, OWNER_ONLY, LOCK_WAIT_MS, LOCK_STALE_MS,
  refusedRead, heldRead, setAside, unreadAs, unreadOf, mayWrite, patiently, readOwn, readSound, READ_TRIES };
