"use strict";
/* WHAT IS TYPED IN THE EDITORS AND NOT SAVED, KEPT ON THIS COMPUTER'S DISK, so Windows ending, or the program ended, loses none of it.
 *
 * One file of Studio's own data folder, {format, due, open}, each a list of entries {dir, w}, {dir, im}, {dir, pb}, {dir, ai} (a situation typed for a draft) or {dir, ad, held} (typing over a draft not yet accepted) the page hands over as plain data (a `w` with `shut` is a closed editor's)
 * (ui/app.js editorsAsideNow) and this file never reads into. `open` is what the page's editors hold now, replaced whole at each write;
 * `due` what an earlier start could not give back. It is the work of the account whose work is here (shell/main.js WORK_NAMES), so it is
 * set aside and brought back with it; it is in no catalog's folder and in nothing that travels.
 *
 * It is sealed by the system's encryption, and plain only where the system offers none; a plain one is read, and the next write seals it.
 * A sealed one that cannot be opened now, or was open and can be sealed no longer, stays as it is. Typing is then held in memory, and an
 * account switch or a quit keeps it in a second file beside, read with the first and gone once the first holds it.
 *
 *   require("./typing-kept.cjs").typingKept({ dir, write, vault })   dir() the data folder, write(file, text or bytes) whole or throwing,
 *   vault {available(), seal(text), open(bytes)} the system's encryption (shell/main.js); with none the record is plain
 */
const fs = require("node:fs");
const path = require("node:path");

const FILE_NAME = "editors-typing.json", BESIDE_NAME = "editors-typing.beside.json", UNREAD_NAME = "editors-typing.unread.json", FORMAT = 1;
/** Whether an entry of the data folder is this record: the file, one put by, and what a write cut short left. */
const isTyping = (name) => String(name).startsWith("editors-typing.");
/** A record put by, or a write cut short, is kept this long, since it can hold customers' details. */
const DAYS = 30;
const entries = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object" && typeof x.dir === "string") : []);
const once = (list) => { const seen = new Set(); return list.filter((x) => { const k = JSON.stringify(x); return !seen.has(k) && !!seen.add(k); }); };

function typingKept(o) {
  /* What is still due, null until the file is read for the page there now; and the list that page was handed, null where it was handed none. */
  let due = null, list = null, last = [];
  /* `sealed`: the record was read or written sealed in this run, and `inside` is what it holds. `pending`: the last typing did not reach the
     disk for want of the encryption. `apart`: the file beside holds what `due` was read without. */
  let sealed = false, inside = new Set(), pending = false, apart = false;
  const at = (name) => path.join(o.dir(), name);
  const seals = () => !!o.vault && o.vault.available();
  const holds = (got) => { sealed = true; inside = new Set(got.map((x) => JSON.stringify(x))); };
  /** One that will not open or is no such record goes to a name of its own, dated today so that the sweep counts from now. */
  function putBy(name) {
    let to = UNREAD_NAME;
    for (let n = 2; fs.existsSync(at(to)); n++) to = "editors-typing.unread." + n + ".json";
    try { const now = new Date(); fs.utimesSync(at(name), now, now); fs.renameSync(at(name), at(to)); return true; } catch { return false; }
  }
  /** What one of the two files holds; null where it cannot be read just now, a sealed one included while the system's encryption does not
   *  answer. One put by reads as empty. */
  function read(name) {
    let bytes;
    try { bytes = fs.readFileSync(at(name)); } catch (e) { return e && e.code === "ENOENT" ? [] : null; }
    /* The plain form begins with its brace, which no seal does. */
    const plain = !bytes.length || bytes[0] === 0x7b;
    if (!plain && !seals()) return null;
    let d = null;
    try { d = JSON.parse(plain ? bytes.toString("utf8") : o.vault.open(bytes)); } catch { d = null; }
    if (!(d && d.format === FORMAT && Array.isArray(d.due) && Array.isArray(d.open))) return putBy(name) ? [] : null;
    const got = entries(d.due.concat(d.open));
    if (!plain && name === FILE_NAME) holds(got);
    return got;
  }
  /** Everything kept, in order, the file beside first since it is the newer: its entry takes the window. Null where either cannot be read. */
  function all() {
    const first = read(FILE_NAME), newer = first && read(BESIDE_NAME);
    if (!newer) return null;
    apart = false;
    return once(newer.concat(first));
  }
  function write(name, dueNow, open) {
    const text = JSON.stringify({ format: FORMAT, due: dueNow, open });
    const shut = seals();
    o.write(at(name), shut ? o.vault.seal(text) : text);
    if (shut && name === FILE_NAME) holds(dueNow.concat(open));
  }
  const drop = (name) => fs.rmSync(at(name), { force: true, maxRetries: 4, retryDelay: 50 }); /* another program can hold it for a moment */
  /** What the record cannot take, kept beside it with what stands there already, and nothing the sealed record is known to hold. */
  function keepBeside(now) {
    const there = read(BESIDE_NAME);
    if (there === null) return false;
    const fresh = once(now.concat(there)).filter((x) => !inside.has(JSON.stringify(x)));
    if (fresh.length) { write(BESIDE_NAME, [], fresh); apart = true; }
    return true;
  }
  /** What the editors hold now, written in place of what they held before; the file goes with the last of it. False where the disk did not
   *  take it, for the caller to try again. What this start was never handed stays due. `leaving` for an account switch or a quit, which
   *  keeps beside the record what the record cannot take. */
  function put(open, leaving) {
    const now = entries(open);
    last = now;
    try {
      if (due === null) due = all();
      /* Once sealed in this run, the record is never written plain. */
      if (due === null || (sealed && !seals())) {
        pending = !(leaving && keepBeside(now));
        return !pending;
      }
      if (due.length || now.length) write(FILE_NAME, due, now);
      else { drop(FILE_NAME); inside = new Set(); }
      if (!apart) drop(BESIDE_NAME);
      pending = false;
      return true;
    } catch { return false; }
  }
  function sweep() {
    let names = [];
    try { names = fs.readdirSync(o.dir()).filter((n) => isTyping(n) && n !== FILE_NAME && n !== BESIDE_NAME); } catch { /* the folder does not answer */ }
    for (const n of names) try { if (Date.now() - fs.statSync(at(n)).mtimeMs >= DAYS * 24 * 60 * 60 * 1000) fs.rmSync(at(n), { force: true }); } catch { /* the next start tries again */ }
  }
  return {
    put,
    /** The window closes, or the person signs out, with their leave to lose what the open editors hold: a closed editor's offer, a
     waiting import and a revision's note stay. */
    closing: () => put(last.filter((x) => x.im || x.pb || x.shut !== undefined), true), /* plant:pb-closing */
    /** The program ends with nothing asked of the page: what did not reach the disk for want of the encryption is kept beside the record. */
    quitting: () => { if (pending) put(last, true); },
    /** A page starts: what an earlier one held is due from here, read again from the file. */
    pageStarts: () => { due = null; list = null; sweep(); },
    /** The list to give back, or null; it stays kept until `given`. */
    handed: () => { due = all(); list = due; return due && due.length ? due : null; },
    /** The page's answer, given as often as it has more to say: the places in the list handed still due, and what its editors hold, in one
     *  write. How many are due, null unwritten. */
    given: (places, open) => {
      const still = new Set(Array.isArray(places) ? places : []);
      if (list !== null) due = list.filter((_x, i) => still.has(i)); /* plant:sw-aside-due */
      return put(open) ? due.length : null;
    },
  };
}

module.exports = { FILE_NAME, UNREAD_NAME, isTyping, typingKept };
