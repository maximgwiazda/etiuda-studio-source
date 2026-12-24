/* ONE ACCOUNT'S WORK SET ASIDE ON THIS COMPUTER. What Studio keeps here for an account (its signing key, teams, mirrors, the store's
 * state and the books beside them: shell/main.js WORK_NAMES and WORK_FIELDS) belongs to the account recorded with it. While nobody or another account is signed in, it waits whole
 * in kept-work/<account>/ under Studio's own data folder, and comes back when that account signs in here. Nothing is deleted here: every
 * step is a rename inside that folder, done at a start, before anything reads what it moves.
 *
 *   require("./kept-work.cjs").workMover({ ud, names, fields, state, read, write })
 *
 * `names(name)` whether an entry of `ud` is the account's work; `fields` the keys of studio.json that are; `state` the files that say who
 * is signed in, the sign-in itself first, which a second account's sign-in leaves in its own folder until its work is in place; `read()` /
 * `write(doc)` studio.json, `read` answering null where it cannot be changed and throwing where it stands and does not read, which stops the
 * move. `refused(from, to)`, where given, is told of a change of account that a file in another program's hands stopped, the former account
 * still the one signed in. */
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { refusedRead, readOwn, readSound } = require("./whole-write.cjs");

const OWNER_NAME = "work-owner.json", KEPT_DIR = "kept-work", MOVE_MARK = ".work-pending", FIELDS_NAME = "studio-fields.json", LAST_NAME = "last-account";
/* A file another program holds, as against one that does not read. */
const inUse = (e) => !!e && ["EPERM", "EACCES", "EBUSY"].indexOf(e.code) >= 0;
/* Work that stood here with no account recorded, met by an account whose own work waits here. */
const UNOWNED = "unowned";
/* In an account's folder: the sign-in waiting there was put away and is still to be removed. */
const GONE_MARK = ".signin-gone";
const PERSON_RE = /^[0-9a-f]{32}$/;
const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const person = (v) => (PERSON_RE.test(String(v || "")) ? String(v) : "");
/* A row of studio.json that holds nothing: none, an empty list, or tabs with none open. */
const blank = (v) => v === undefined || v === null || (Array.isArray(v) ? !v.length : plain(v) && Array.isArray(v.open) && !v.open.length);
const folderName = (v) => (v === UNOWNED ? UNOWNED : person(v));

/* The object `at` holds, null where there is none or it does not read; throws where the system will not let it be read, so nothing is
   written over it. */
function heldJson(at) {
  try { const d = JSON.parse(readOwn(at, "utf8")); return plain(d) ? d : null; } catch (e) { if (refusedRead(e)) throw e; return null; }
}
const readJson = (at) => { try { return heldJson(at); } catch { return null; } };
/** As ownerOf, but throwing where the record cannot be read. */
function ownerNow(ud) {
  const d = heldJson(path.join(ud, OWNER_NAME)), who = d ? person(d.person) : "";
  return who ? { person: who } : null;
}
/** The account the work in `ud` belongs to, {person}, or null where none is recorded or the record does not read. */
function ownerOf(ud) { try { return ownerNow(ud); } catch { return null; } }
const ownerText = (who) => JSON.stringify({ person: who });
const keptAt = (ud, who) => { const n = folderName(who); return n ? path.join(ud, KEPT_DIR, n) : ""; };
/** The account whose work was set aside last, whose key a sign-in starts under; "" where none, or where the record is damaged and moved
 *  aside. Throws where it is held, so no sign-in starts under another key. */
function lastOf(ud) {
  const who = person(String(readSound(path.join(ud, KEPT_DIR, LAST_NAME), "utf8", true) || "").trim());
  return who && fs.existsSync(keptAt(ud, who)) ? who : "";
}

/** The sign-in waiting in the account folder `dir`, its files `state`, removed; that account's key and work stay. Marked first, so what a
 *  held file stops is finished at the next start (settle). */
function signinGone(dir, state) {
  const mark = path.join(dir, GONE_MARK);
  try { fs.writeFileSync(mark, ""); } catch { /* removed now or not at all */ }
  let gone = true;
  for (const n of state) { try { fs.rmSync(path.join(dir, n), { force: true }); } catch { gone = false; } }
  if (gone) { try { fs.rmSync(mark, { force: true }); } catch { /* asked again, with nothing left to remove */ } }
}
/** A newer sign-in is about to wait in `dir`, so nothing put away there is asked for any more. A mark that stays throws, since the next start
 *  would take the newer one. */
function signinWaits(dir) { fs.rmSync(path.join(dir, GONE_MARK), { force: true }); }

/* The move's mark as read, null where there is none or it does not read; a damaged one is moved aside, and a held one throws. */
function markRead(ud) {
  const text = readSound(path.join(ud, MOVE_MARK), "utf8", true);
  try { const d = JSON.parse(text); return plain(d) ? d : null; } catch { return null; }
}

function workMover(o) {
  const ud = path.resolve(o.ud), put = (at, text) => { const tmp = at + ".tmp"; fs.writeFileSync(tmp, text, { mode: 0o600 }); fs.renameSync(tmp, at); };
  const isWork = (n) => n !== OWNER_NAME && o.names(n) === true;
  const list = (dir) => { try { return fs.readdirSync(dir); } catch { return []; } };
  /* A file a scanner still holds lets go within moments: three tries, then the caller undoes what it moved. */
  function move(from, to) {
    for (let i = 0; ; i++) {
      try { fs.renameSync(from, to); return; } catch (e) { if (i >= 2) throw e; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 120); }
    }
  }
  /* Never over what is there already: that steps aside under a name of its own first. */
  function clearWay(at) {
    if (!fs.existsSync(at)) return;
    let n = 1;
    while (fs.existsSync(at + ".was-" + n)) n++;
    move(at, at + ".was-" + n);
  }
  let held = false; /* whether the move that failed last was for a file another program holds */
  /** The work here moved to `who`'s folder, the owner's record last, so a stop between two steps leaves the rest still this account's and
   *  the next start goes on. A move that fails is undone and answers false: the work stays here whole. */
  function away(who) {
    const dir = keptAt(ud, who), done = [];
    if (!dir) return true;
    const names = list(ud).filter(isWork);
    /* A settings file that does not read stops the move with nothing moved: its rows would be left for the next account. So does an
       owner's record or waiting rows that cannot be read, which would be written over. */
    let doc, owned, waiting;
    try { doc = o.read(); owned = ownerNow(ud); waiting = heldJson(path.join(dir, FIELDS_NAME)); } catch (e) { held = inUse(e); return false; }
    const fields = {};
    if (doc) for (const k of o.fields) if (!blank(doc[k])) fields[k] = doc[k];
    if (!owned) {
      if (!names.length && !Object.keys(fields).length) return true;
      put(path.join(ud, OWNER_NAME), ownerText(who));
    }
    let taken = false;
    try {
      fs.mkdirSync(dir, { recursive: true });
      /* The rows of studio.json copied first and taken out of it before the owner's record goes: while that stands here, the next start goes on. */
      if (Object.keys(fields).length) put(path.join(dir, FIELDS_NAME), JSON.stringify(Object.assign({}, waiting, fields)));
      for (const n of names.concat([OWNER_NAME])) {
        if (n === OWNER_NAME && Object.keys(fields).length) { /* plant:kw-fields-first */
          const next = Object.assign({}, doc);
          for (const k of Object.keys(fields)) delete next[k];
          taken = true;
          o.write(next);
        }
        clearWay(path.join(dir, n));
        move(path.join(ud, n), path.join(dir, n));
        done.push(n);
      }
    } catch (e) {
      held = inUse(e);
      if (taken) { try { o.write(doc); } catch { /* the copy in the folder holds them */ } }
      for (const n of done.reverse()) { try { move(path.join(dir, n), path.join(ud, n)); } catch { /* the next start brings it back */ } }
      return false;
    }
    if (person(who)) { try { put(path.join(ud, KEPT_DIR, LAST_NAME), who); } catch { /* a sign-in then starts under a key of its own */ } }
    return true;
  }
  /** What waits for `who` brought back, the owner's record first and who is signed in last. What stands here under a name already is
   *  left, with what waits for it. False where something could not be moved: the next start goes on. With `whole`, a held file instead puts
   *  back what came, answering "back", unless that fails too. */
  function bring(who, whole) {
    const dir = keptAt(ud, who);
    if (!dir || !fs.existsSync(dir)) return true;
    const waits = list(dir), signs = o.state.filter((n) => waits.indexOf(n) >= 0), rows = path.join(dir, FIELDS_NAME), done = [];
    let fields = null, doc = null, was = [];
    try {
      for (const n of waits.filter((x) => x === OWNER_NAME).concat(waits.filter(isWork)))
        if (!fs.existsSync(path.join(ud, n))) { move(path.join(dir, n), path.join(ud, n)); done.push(n); }
      fields = readJson(rows);
      const now = fields ? o.read() : null;
      if (now) { o.write(Object.assign({}, now, Object.fromEntries(o.fields.filter((k) => fields[k] !== undefined && blank(now[k])).map((k) => [k, fields[k]])))); doc = now; fs.unlinkSync(rows); }
      if (signs.length) {
        was = o.state.map((n) => [n, fs.existsSync(path.join(ud, n)) ? fs.readFileSync(path.join(ud, n), "utf8") : null]);
        /* Who was signed in before goes with its token: the state is written whole for the account that signed in. Only while the sign-in
           itself still waits, since once it has moved what stands here is that account's. */
        if (signs.indexOf(o.state[0]) >= 0) for (const n of o.state.filter((x) => signs.indexOf(x) < 0)) fs.rmSync(path.join(ud, n), { force: true });
        for (const n of signs) { move(path.join(dir, n), path.join(ud, n)); done.push(n); }
      }
    } catch (e) {
      held = inUse(e);
      return whole && held && putBack(dir, done, was, doc, fields) ? "back" : false;
    }
    try { fs.rmdirSync(dir); } catch { /* something waits still */ }
    return true;
  }
  /* bring's steps undone, the owner's record last: a stop or a failure part way leaves it here, so the next start goes on bringing. */
  function putBack(dir, done, was, doc, fields) {
    try {
      for (const n of done.filter((x) => o.state.indexOf(x) >= 0)) move(path.join(ud, n), path.join(dir, n));
      for (const [n, text] of was) if (text !== null && !fs.existsSync(path.join(ud, n))) put(path.join(ud, n), text);
      if (doc) { o.write(doc); put(path.join(dir, FIELDS_NAME), JSON.stringify(fields)); }
      for (const n of done.filter((x) => o.state.indexOf(x) < 0).reverse()) move(path.join(ud, n), path.join(dir, n));
      return true;
    } catch { return false; }
  }
  /** At a start: the move asked for done, or the rest of one a stop cut short. */
  function settle() {
    const at = path.join(ud, MOVE_MARK);
    for (const n of list(path.join(ud, KEPT_DIR))) { const dir = keptAt(ud, n); if (dir && fs.existsSync(path.join(dir, GONE_MARK))) signinGone(dir, o.state); }
    if (!fs.existsSync(at)) { const own = ownerOf(ud); if (own) bring(own.person); return false; }
    let asked;
    try { asked = markRead(ud); } catch { return false; } /* asked again at the next start */
    const m = asked || {}, from = folderName(m.away), to = person(m.to), own = ownerOf(ud);
    /* `to`'s work already here is a stop part way through bringing it: there is nothing more to set aside. */
    if (from && from !== to && !(to && own && own.person === to) && !away(from)) { try { fs.unlinkSync(at); } catch { /* asked again at the next start */ } if (to && held && o.refused) o.refused(from, to); return false; } /* plant:kw-away */
    const aside = !!from && from !== to && !(to && own && own.person === to), came = to ? bring(to, aside) : true;
    if (came !== true) {
      /* The account set aside returns, and the change is said as not made. */
      if (came === "back" && bring(from) === true) { try { fs.unlinkSync(at); } catch { /* asked again at the next start */ } if (o.refused) o.refused(from, to); return false; }
      /* Otherwise the mark stays and the next start goes on. A held file is said only while the sign-in still waits in `to`'s folder: once
         it has moved, its account is the one signed in, so this is silent and tried again. */
      if (held && from && o.refused && fs.existsSync(path.join(keptAt(ud, to), o.state[0]))) o.refused(from, to);
      return false;
    }
    try { fs.unlinkSync(at); } catch { /* asked again, with nothing left to move */ }
    return true;
  }
  /** Whether work of `who`'s still waits in their own folder that a start would bring in: one a stop or a held file cut short. */
  function waits(who) {
    const dir = keptAt(ud, who);
    return !!dir && list(dir).some((n) => isWork(n) && !fs.existsSync(path.join(ud, n)));
  }
  return { settle, waits, isWork: (n) => n === OWNER_NAME || isWork(n) };
}
/** The move asked for at the next start: the work here set aside for the account `from` ("" for none), and `to`'s brought in. */
function moveAtNextStart(ud, from, to) {
  fs.writeFileSync(path.join(ud, MOVE_MARK), JSON.stringify({ away: folderName(from), to: person(to) }), "utf8");
}

/** The account the move asked for is to bring in, "" where none is asked for or the mark does not read. Throws where the mark is held,
 *  so the sign-in it is to bring in is not taken as another. */
function movePending(ud) { return person((markRead(ud) || {}).to); }

/** A move asked for and not yet made is asked no more: the account signed in again before the next start. A mark that stays throws, since the
 *  next start would make the move. */
function moveDropped(ud) { try { fs.unlinkSync(path.join(ud, MOVE_MARK)); } catch (e) { if (!e || e.code !== "ENOENT") throw e; } }

module.exports = { movePending, signinGone, signinWaits, moveDropped, OWNER_NAME, KEPT_DIR, MOVE_MARK, FIELDS_NAME, LAST_NAME, UNOWNED, ownerOf, ownerNow, ownerText, keptAt, lastOf, workMover, moveAtNextStart };
