/* THE PICTURES OF THE PEOPLE A LIST SHOWS, kept in the profile as <root>/<account>/<view>/<person>-<hash>.jpg: the signed-in account's folder
 * alone, every other account's gone at the next list, and each view ("team", "org") pruned to what its last list named. A file is read back
 * only where its bytes still hash to its name. Nothing here throws for a file another program holds: each is tried by itself, and what stays
 * is tried again at the next list and the next start. */
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ACCOUNT = /^[0-9a-f]{32}$/, HEX64 = /^[0-9a-f]{64}$/, FILE = /^([0-9a-f]{64})-([0-9a-f]{64})\.jpg$/;
const VIEWS = ["team", "org"];

/** `at` removed, a folder file by file, so one held file keeps no other. */
function clear(at) {
  let folderAt = false;
  try { folderAt = fs.lstatSync(at).isDirectory(); } catch { return; }
  if (folderAt) { for (const n of names(at)) clear(path.join(at, n)); try { fs.rmdirSync(at); } catch { /* something in it is held */ } return; }
  try { fs.rmSync(at, { recursive: true, force: true, maxRetries: 3, retryDelay: 50 }); } catch { /* held: tried again later */ } /* plant:faces-held */
}

const names = (dir) => { try { return fs.readdirSync(dir); } catch { return []; } };
const folder = (root, account, view) => (ACCOUNT.test(String(account)) && VIEWS.includes(view) ? path.join(root, account, view) : "");
const fileOf = (dir, person, hash) => (dir && HEX64.test(String(person)) && HEX64.test(String(hash)) ? path.join(dir, person + "-" + hash + ".jpg") : "");

/** What a list's rows say of pictures: a Map of person to hash, the rows without one left out. */
function shown(rows) {
  const m = new Map();
  for (const x of Array.isArray(rows) ? rows : []) if (x && HEX64.test(String(x.person)) && HEX64.test(String(x.picture))) m.set(x.person, x.picture);
  return m;
}
/** A list of `view` read for `account`, naming `map`: what it no longer names goes, and every other account's folder. */
function keep(root, account, view, map) {
  for (const n of names(root)) if (n !== account) clear(path.join(root, n)); /* plant:faces-one-account */
  const dir = folder(root, account, view);
  if (!dir) return;
  for (const n of names(dir)) {
    const m = FILE.exec(n);
    if (!m || map.get(m[1]) !== m[2]) clear(path.join(dir, n)); /* plant:faces-pruned */
  }
}
function read(root, account, view, person, hash) {
  const at = fileOf(folder(root, account, view), person, hash);
  let bytes = null;
  try { bytes = at ? fs.readFileSync(at) : null; } catch { bytes = null; }
  return bytes && crypto.createHash("sha256").update(bytes).digest("hex") === hash ? bytes : null;
}
function write(root, account, view, person, hash, bytes) {
  const dir = folder(root, account, view), at = fileOf(dir, person, hash);
  if (!at) return;
  try {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(at, bytes);
  } catch { /* not kept: fetched again at the next asking */ }
}
const drop = (root) => clear(root);

module.exports = { shown, keep, read, write, drop };
