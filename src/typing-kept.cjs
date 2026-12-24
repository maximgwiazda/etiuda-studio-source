"use strict";
/* WHAT IS TYPED IN THE EDITORS AND NOT SAVED, KEPT ON THIS COMPUTER'S DISK, so Windows ending, or the program ended, loses none of it.
 *
 * One file of Studio's own data folder, {format, due, open}, each a list of entries {dir, w}, {dir, im} or {dir, pb} the page hands over as plain data (a `w` with `shut` is a closed editor's)
 * (ui/app.js editorsAsideNow) and this file never reads into. `open` is what the page's editors hold now, replaced whole at each write;
 * `due` what an earlier start could not give back. It is the work of the account whose work is here (shell/main.js WORK_NAMES), so it is
 * set aside and brought back with it; it is in no catalog's folder and in nothing that travels.
 *
 *   require("./typing-kept.cjs").typingKept({ dir, write })   dir() the data folder, write(file, text) whole or throwing
 */
const fs = require("node:fs");
const path = require("node:path");

const FILE_NAME = "editors-typing.json", UNREAD_NAME = "editors-typing.unread.json", FORMAT = 1;
/** Whether an entry of the data folder is this record: the file, one put by, and what a write cut short left. */
const isTyping = (name) => String(name).startsWith("editors-typing.");
/** A record put by, or a write cut short, is kept this long, since it can hold customers' details. */
const DAYS = 30;
const entries = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object" && typeof x.dir === "string") : []);

function typingKept(o) {
  /* What is still due, null until the file is read for the page there now; and the list that page was handed, null where it was handed none. */
  let due = null, list = null, last = [];
  const at = (name) => path.join(o.dir(), name);
  /** Everything the file holds, in order; null where it cannot be read just now. One that is no such record is put by under its own name,
   *  the one put by before it replaced, and reads as empty. */
  function all() {
    let text = "";
    try { text = fs.readFileSync(at(FILE_NAME), "utf8"); } catch (e) { return e && e.code === "ENOENT" ? [] : null; }
    let d = null;
    try { d = JSON.parse(text); } catch { d = null; }
    if (d && d.format === FORMAT && Array.isArray(d.due) && Array.isArray(d.open)) {
      const seen = new Set();
      return entries(d.due.concat(d.open)).filter((x) => { const k = JSON.stringify(x); return !seen.has(k) && !!seen.add(k); });
    }
    try { fs.renameSync(at(FILE_NAME), at(UNREAD_NAME)); } catch { return null; }
    return [];
  }
  /** What the editors hold now, written in place of what they held before; the file goes with the last of it. False where the disk did not
   *  take it, for the caller to try again. What this start was never handed stays due. */
  function put(open) {
    if (due === null) due = all();
    if (due === null) return false;
    const now = entries(open);
    last = now;
    try {
      if (due.length || now.length) o.write(at(FILE_NAME), JSON.stringify({ format: FORMAT, due, open: now }));
      else fs.rmSync(at(FILE_NAME), { force: true, maxRetries: 4, retryDelay: 50 }); /* another program can hold it for a moment */
      return true;
    } catch { return false; }
  }
  function sweep() {
    let names = [];
    try { names = fs.readdirSync(o.dir()).filter((n) => isTyping(n) && n !== FILE_NAME); } catch { /* the folder does not answer */ }
    for (const n of names) try { if (Date.now() - fs.statSync(at(n)).mtimeMs >= DAYS * 24 * 60 * 60 * 1000) fs.rmSync(at(n), { force: true }); } catch { /* the next start tries again */ }
  }
  return {
    put,
    /** The window closes, or the person signs out, with their leave to lose what the open editors hold: a closed editor's offer, a
     waiting import and a revision's note stay. */
    closing: () => put(last.filter((x) => x.im || x.pb || x.shut !== undefined)), /* plant:pb-closing */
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
