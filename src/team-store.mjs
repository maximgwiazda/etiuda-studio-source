/* THE TEAMS THIS STUDIO LEADS, BETWEEN SESSIONS (board 834): <userData>/teams.json, never studio.json. Each epoch's key is
 * sealed for this Windows account by `vault` (Electron's safeStorage in the shell, as the desk keeps its own), and a key it
 * will not open is handed to nobody. `sealed: false` is the lead's own Plain, which src/publish.mjs takes as `unsealed`:
 * the mirror's team file cannot say it, since anybody who writes the mirror can write one. `file` is the last team file this
 * Studio wrote, public halves and wraps only, so one taken away can be put back. */
import { teamsOf, teamRow } from "./on-teams.cjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { writeWhole, unreadAs, unreadOf, readOwn } from "./whole-write.cjs";
import Saved from "./saved-format.cjs";
import { shownName } from "./invite.mjs";
import * as Engine from "./engine.mjs";
import { relayOf, revFloor } from "./team.mjs";
import { relayKnown } from "./relay-known.mjs";

const TEAMS_FILE = "teams.json";
const KIND = "etiuda-studio-teams";
const TEAM_ID = /^t-[0-9a-f]{16}$/;
const DESK_ID = /^k-[0-9a-f]{16}$/;
/* Keys of a team this Studio has ended. Beside `teams`, never inside it, so the slot is free and the backup copy still
   carries every epoch. The seals are the ones the team entry held. */
const KEY_BACKUP = "keyBackup";

/* NO FIXED NUMBER OF TEAMS OR TEAMMATES. A Studio leads as many teams as it makes, and a team is as large as the seats its licence
   holds: the licence service's "full" (no seat left on the licence) is the one limit on people, and the relay's own ceiling of teams
   for one signing key the one limit on teams (src/relay.mjs TEAM_COUNT_SAID). The thirty teammates and the three teams that stood here
   are gone, their refusals with them; tests/team-limits.mjs tl-nc1 to tl-nc3 hold it. The two marks that stood on them, plant:cap-teams and
   plant:cap-teammates, stay in this comment until the plant guard has a way to retire one. */
/* plant:nc-words */
export const REFUSAL_TEAMS_UNREADABLE = "The teams file cannot be read, so no invitation was made.";

/** Where a Studio whose user data is `userData` keeps its teams. */
function teamsFile(userData) { return path.join(path.resolve(String(userData || ".")), TEAMS_FILE); }

/* The file as read. One that is there and will not read is refused for a write, never replaced: it holds the only copy of the
   keys, and a write over it would lose every team it names. A read for a publish takes it as empty, which seals nothing. */
function readTeams(file, forWrite) {
  let text;
  try { text = readOwn(file, "utf8"); }
  catch (e) { if (e && e.code === "ENOENT") return { format: 1, kind: KIND, teams: {} }; if (forWrite) throw e; return unreadAs({ format: 1, kind: KIND, teams: {} }, e); }
  let d = null;
  try { d = JSON.parse(text.replace(/^\uFEFF/, "")); } catch { d = null; }
  /* A FILE A NEWER STUDIO WROTE (updates 2) holds keys this version must not lose: refused for a write, naming the version,
     and read for a publish as holding none. Never an older copy in its place, and never written over. */
  const newer = Saved.savedNewer(d);
  if (newer) { if (forWrite) throw new Error(Saved.newerLine(newer) + " (" + file + ")"); return { format: 1, kind: KIND, teams: {} }; } /* plant:u2-teams-newer */
  if (d && d.kind === KIND && d.teams && typeof d.teams === "object" && !Array.isArray(d.teams)) {
    /* The relay invitation's rows are forgotten as read: nothing shows, cancels or drops them, and none is kept again. */
    for (const k of Object.keys(d.teams)) if (d.teams[k] && typeof d.teams[k] === "object") delete d.teams[k].invites; /* plant:id-rows-forgotten */
    return d;
  }
  if (forWrite) throw new Error(file + " is not a teams file this Studio reads, and it is left as it is; nothing was written");
  return { format: 1, kind: KIND, teams: {} };
}
/** The teams in `file`, {team: entry}, none where there is no file. One that does not read, or that a newer Studio wrote, throws: whatever
 *  is copied or counted from it must never take it for a Studio with no teams. */
function teamsRead(file) { return readTeams(file, true).teams; }
/** Throws where the teams file cannot be read, for a caller that would act on there being no team. */
function teamsReadable(file) { const doc = readTeams(file, false); if (unreadOf(doc)) throw unreadOf(doc); }
/* Every write of the file, stamped with the format and this Studio's version (src/saved-format.cjs). */
function putTeams(file, doc) { writeWhole(file, JSON.stringify(Saved.stamped(doc), null, 1) + "\n"); }
/** Null where this Studio reads `file`; else {format, version} of the newer Studio that wrote it (updates 2). */
function teamsNewer(file) {
  try { return Saved.savedNewer(JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""))); } catch { return null; }
}
function entry(doc, team) {
  if (!TEAM_ID.test(String(team))) throw new Error("a team id is t- and 16 lower-case hex characters");
  const own = Object.prototype.hasOwnProperty.call(doc.teams, team) ? doc.teams[team] : null;
  return doc.teams[team] = Object.assign({ keys: {} }, own && typeof own === "object" ? own : {});
}
function openOne(vault, sealed) {
  try {
    const key = Buffer.from(String(vault.open(Buffer.from(String(sealed), "base64"))), "base64");
    return key.length === 32 ? key : null;
  } catch { return null; }
}

/** Keep `key` (32 bytes) for the team's epoch, sealed by the vault. Refused where the vault cannot seal, and where that epoch
 *  already holds another key: a key for an epoch never changes. */
function keepTeamKey(file, vault, team, epoch, key) {
  if (!Buffer.isBuffer(key) && !(key instanceof Uint8Array)) throw new Error("a team key is 32 bytes");
  const k = Buffer.from(key);
  if (k.length !== 32) throw new Error("a team key is 32 bytes");
  if (!Number.isInteger(epoch) || epoch < 1) throw new Error("a team key is kept under a whole number from 1");
  let can = false;
  try { can = !!vault && vault.available(); } catch { can = false; }
  if (!can) throw new Error(process.platform === "win32"
    ? "this computer cannot keep a key sealed for this Windows account, so no team key was kept. Signing out of Windows and back in, then reopening Etiuda Studio, may clear this."
    : "A team key needs a keyring to be kept, and none is open on this computer. Installing or unlocking GNOME Keyring or KDE Wallet, then reopening Etiuda Studio, makes it available.");
  const doc = readTeams(file, true), e = entry(doc, String(team));
  const was = Object.prototype.hasOwnProperty.call(e.keys, String(epoch)) ? openOne(vault, e.keys[String(epoch)]) : null;
  if (Object.prototype.hasOwnProperty.call(e.keys, String(epoch)) && !(was && was.equals(k)))
    throw new Error("team " + team + " already keeps a different key under the same number; nothing was written");
  e.keys[String(epoch)] = Buffer.from(vault.seal(k.toString("base64"))).toString("base64");
  putTeams(file, doc);
}

/** Take a team out of the file whole: only for one that was never written to a mirror. */
function forgetTeam(file, team) {
  const doc = readTeams(file, true);
  if (!Object.prototype.hasOwnProperty.call(doc.teams, String(team))) return;
  delete doc.teams[String(team)];
  putTeams(file, doc);
}

/* The sealed key strings on a team entry, copied, so the backup table does not share the entry's object. */
function sealMap(keys) {
  const out = {};
  if (!keys || typeof keys !== "object" || Array.isArray(keys)) return out;
  Object.keys(keys).forEach((ep) => {
    if (typeof keys[ep] === "string" && keys[ep]) out[String(ep)] = keys[ep];
  });
  return out;
}
function keyBackupTable(doc) {
  const t = doc && doc[KEY_BACKUP];
  return t && typeof t === "object" && !Array.isArray(t) ? t : {};
}
/** End a team this Studio leads: the local slot goes, and the mirror's team file stays where it is. The team's keys move
 *  to the key backup table, still sealed, so a later backup copy holds them; a relay team's row there is `owed` until the licence
 *  service has taken the end (endsOwed, endTold). */
function endTeam(file, team) {
  const doc = readTeams(file, true);
  const id = String(team);
  if (!Object.prototype.hasOwnProperty.call(doc.teams, id)) return;
  const e = doc.teams[id];
  const seals = sealMap(e && e.keys);
  if (TEAM_ID.test(id) && Object.keys(seals).length) {
    const table = keyBackupTable(doc);
    const row = { keys: seals };
    const pending = pendingList(e);
    if (pending.length) row.pending = pending;
    if (e.relay && e.relay.created === true) row.owed = true; /* plant:te-owed */
    table[id] = row;
    doc[KEY_BACKUP] = table;
  }
  delete doc.teams[id];
  putTeams(file, doc);
}

/** Record the lead's choice for a team, the folder it is for and, where given, the team file as this Studio last wrote it. */
function chooseSealed(file, team, sealed, folder, written) {
  const doc = readTeams(file, true), e = entry(doc, String(team));
  e.sealed = sealed === true;
  if (folder) e.folder = path.resolve(String(folder));
  if (written && typeof written === "object") e.file = JSON.parse(JSON.stringify(written));
  putTeams(file, doc);
}

/** Every key the vault opens, as src/publish.mjs and src/review.mjs take them: {team id: {epoch: 32 bytes}}. */
function teamKeysOf(file, vault) {
  const doc = readTeams(file, false), out = {};
  Object.keys(doc.teams).forEach(t => {
    const keys = (doc.teams[t] && doc.teams[t].keys) || {};
    Object.keys(keys).forEach(ep => {
      const k = openOne(vault, keys[ep]);
      if (k) (out[t] = out[t] || {})[ep] = k;
    });
  });
  return out;
}

/** The keys set aside (setAsideTeamKey), opened: {team: {epoch: [key, ...]}}, each a 32-byte Buffer; a key the vault does not open
 *  is left out. */
function asideTeamKeysOf(file, vault) {
  const doc = readTeams(file, false), out = {};
  Object.keys(doc.teams).forEach(t => {
    const aside = doc.teams[t] && doc.teams[t].aside && typeof doc.teams[t].aside === "object" && !Array.isArray(doc.teams[t].aside) ? doc.teams[t].aside : {};
    Object.keys(aside).forEach(ep => {
      const keys = (Array.isArray(aside[ep]) ? aside[ep] : []).map((k) => openOne(vault, k)).filter(Boolean);
      if (keys.length) (out[t] = out[t] || {})[ep] = keys;
    });
  });
  return out;
}

/* A KEY MADE HERE THAT THE RELAY HAS NOT BEEN SEEN TO TAKE: the numbers on the team's entry, `unsent`. Another computer of the leader may
   have made its own key under that number at once, and the team file the relay took decides which stands. */
function unsentOf(file, team) {
  const doc = readTeams(file, false), e = Object.prototype.hasOwnProperty.call(doc.teams, String(team)) ? doc.teams[String(team)] : null;
  return (e && Array.isArray(e.unsent) ? e.unsent : []).filter((n) => Number.isInteger(n) && n >= 1);
}
function markUnsent(file, team, epoch, on) {
  const was = unsentOf(file, team), list = was.filter((n) => n !== epoch).concat(on ? [epoch] : []);
  if (list.length === was.length && (on || !was.length)) return;
  const doc = readTeams(file, true), e = entry(doc, String(team));
  if (list.length) e.unsent = list; else delete e.unsent;
  putTeams(file, doc);
}

/* TEAM FILES KEPT TO MAKE AN EDIT AGAIN (src/relay.mjs editAgain), on the team's entry: `stood`, the last one this computer and the relay
   both held, and `lost`, one passed over for the other computer's. `seen` is the clash last dealt with, by its time, and `told` what the
   two computers changed differently, for the page to say once. Null takes one off. */
const EDIT_ROWS = ["stood", "lost", "seen", "told"];
function editRows(file, team) {
  const doc = readTeams(file, false), e = Object.prototype.hasOwnProperty.call(doc.teams, String(team)) ? doc.teams[String(team)] : null;
  return Object.assign({ stood: null, lost: null, seen: null, told: null }, e && e.edits && typeof e.edits === "object" ? e.edits : {});
}
function keepEditRows(file, team, rows) {
  const doc = readTeams(file, true), e = Object.prototype.hasOwnProperty.call(doc.teams, String(team)) ? doc.teams[String(team)] : null;
  if (!e) return;
  const was = e.edits && typeof e.edits === "object" ? e.edits : {};
  e.edits = Object.fromEntries(EDIT_ROWS.map((k) => [k, rows[k] !== undefined ? rows[k] : was[k]]).filter(([, v]) => v !== null && v !== undefined));
  putTeams(file, doc);
}

/* A key kept before the team file moves (a removal keeps the next epoch's key, then asks the mirror to write). Until that
   write lands the epoch is pending: it still opens what is sealed for it, and it is not treated as the current epoch. */
function pendingList(e) {
  const raw = e && Array.isArray(e.pending) ? e.pending : [];
  return raw.map(Number).filter((n) => Number.isInteger(n) && n >= 1);
}

/** Mark the key kept for `epoch` as not yet written into the team file. */
function markKeyPending(file, team, epoch) {
  if (!Number.isInteger(epoch) || epoch < 1) throw new Error("a pending key is a whole number from 1");
  const doc = readTeams(file, true), e = entry(doc, String(team));
  const list = pendingList(e);
  if (list.indexOf(epoch) >= 0) return;
  list.push(epoch);
  list.sort((a, b) => a - b);
  e.pending = list;
  putTeams(file, doc);
}

/** The team file at `epoch` has been written, so the key kept for it is current. Any pending marks at or below `epoch`
 *  are cleared. Nothing is written where none were pending. */
function clearKeyPending(file, team, epoch) {
  const n = Number(epoch);
  if (!Number.isInteger(n) || n < 1) return;
  const doc = readTeams(file, true);
  if (!Object.prototype.hasOwnProperty.call(doc.teams, String(team))) return;
  const e = doc.teams[String(team)];
  if (!e || typeof e !== "object" || !Array.isArray(e.pending)) return;
  const was = pendingList(e);
  const list = was.filter((x) => x > n);
  if (list.length === was.length) return;
  if (list.length) e.pending = list;
  else delete e.pending;
  putTeams(file, doc);
}

/** Epochs kept ahead of each team's file: {team id: [epoch]}. Empty where none are waiting. */
function pendingEpochsOf(file) {
  const doc = readTeams(file, false), out = {};
  Object.keys(doc.teams).forEach((t) => {
    const list = pendingList(doc.teams[t]);
    if (list.length) out[t] = list;
  });
  return out;
}

/** The ids of the teams ended on this computer, which another computer's place in the person's store does not bring back. */
function endedHere(file) {
  const doc = readTeams(file, false);
  return Object.keys(keyBackupTable(doc)).filter((t) => TEAM_ID.test(t) && !Object.prototype.hasOwnProperty.call(doc.teams, t));
}
/** The teams ended here whose end the licence service has not taken yet, and one it has. */
function endsOwed(file) {
  const table = keyBackupTable(readTeams(file, false));
  return endedHere(file).filter((t) => table[t] && table[t].owed === true);
}
function endTold(file, team) {
  const doc = readTeams(file, true), row = keyBackupTable(doc)[String(team)];
  if (!row || row.owed !== true) return;
  delete row.owed;
  putTeams(file, doc);
}
/* Keys the backup table still holds after a team was ended, opened the same way as a live team's. A seal that does not
   open is absent. A live team is not read here. */
function endedKeysOf(file, vault) {
  const doc = readTeams(file, false), table = keyBackupTable(doc), out = {};
  Object.keys(table).forEach((t) => {
    if (!TEAM_ID.test(t)) return;
    const keys = table[t] && table[t].keys;
    if (!keys || typeof keys !== "object") return;
    Object.keys(keys).forEach((ep) => {
      const k = openOne(vault, keys[ep]);
      if (k) (out[t] = out[t] || {})[ep] = k;
    });
  });
  return out;
}
function endedPendingOf(file) {
  const doc = readTeams(file, false), table = keyBackupTable(doc), out = {};
  Object.keys(table).forEach((t) => {
    if (!TEAM_ID.test(t)) return;
    const list = pendingList(table[t]);
    if (list.length) out[t] = list;
  });
  return out;
}
/** Every epoch the key backup should carry: the live teams, then a team this Studio has ended. `held`, where the shell
 *  has already opened the live keys, is those keys and their pending marks, so a failed live read is not tried again.
 *  A live key wins where the same epoch is also in the backup table. One row is {team, epoch, key, pending?}. */
function epochRowsOf(file, vault, held) {
  const live = held && held.keys && typeof held.keys === "object" && !Array.isArray(held.keys) ? held.keys : teamKeysOf(file, vault);
  let pending = {};
  if (held && held.pending && typeof held.pending === "object" && !Array.isArray(held.pending)) pending = held.pending;
  else { try { pending = pendingEpochsOf(file); } catch { pending = {}; } }
  const keys = {};
  Object.keys(live).forEach((t) => {
    if (live[t] && typeof live[t] === "object") keys[t] = live[t];
  });
  const ended = endedKeysOf(file, vault);
  Object.keys(ended).forEach((t) => {
    const have = keys[t] && typeof keys[t] === "object" ? keys[t] : null;
    keys[t] = have ? Object.assign({}, ended[t], have) : ended[t];
  });
  let endedPending = {};
  try { endedPending = endedPendingOf(file); } catch { endedPending = {}; }
  const waitFor = {};
  Object.keys(endedPending).forEach((t) => { waitFor[t] = endedPending[t]; });
  Object.keys(pending).forEach((t) => { if (Array.isArray(pending[t])) waitFor[t] = pending[t]; });
  const rows = [];
  Object.keys(keys).forEach((team) => {
    if (!TEAM_ID.test(String(team))) return;
    const byEpoch = keys[team] && typeof keys[team] === "object" ? keys[team] : {};
    const wait = new Set((Array.isArray(waitFor[team]) ? waitFor[team] : []).map(Number));
    Object.keys(byEpoch).forEach((ep) => {
      const epoch = Number(ep);
      let key;
      try { key = Buffer.from(byEpoch[ep]); } catch { return; }
      if (!Number.isInteger(epoch) || epoch < 1 || key.length !== 32) return;
      const row = { team, epoch, key };
      if (wait.has(epoch)) row.pending = true;
      rows.push(row);
    });
  });
  return rows;
}

/** The teams the lead has turned to Plain here. */
function unsealedOf(file) {
  const doc = readTeams(file, false);
  return Object.keys(doc.teams).filter(t => doc.teams[t] && doc.teams[t].sealed === false);
}

/** What this Studio knows of one team without opening a key: its choice, its folder, its epochs and its kept file. */
function keptTeam(file, team) {
  const doc = readTeams(file, false), e = Object.prototype.hasOwnProperty.call(doc.teams, String(team)) ? doc.teams[String(team)] : null;
  if (!e) return null;
  return { sealed: e.sealed === true ? true : e.sealed === false ? false : null, folder: e.folder || null,
           epochs: Object.keys(e.keys || {}).map(Number).filter(Number.isFinite).sort((a, b) => a - b), file: e.file || null,
           relay: relayIn(e) ? { rt: e.relay.rt, url: e.relay.url } : null };
}

/** Whether this Studio holds the team a project names, from teams.json alone: "held" where a row is kept for the team (by its id, or by
 *  the relay team id the project's place names) and the row holds a key, "none" where the file is not there or reads whole and keeps no
 *  such row (a relay row with no key in it, which opening a project on a team this Studio cannot open leaves, holds nothing), and
 *  "unreadable" where it is there and will not read, or a newer Studio wrote it, which says nothing of who holds what. */
function teamHeldBy(file, mark) {
  let text;
  try { text = fs.readFileSync(file, "utf8"); } catch (e) { return e && e.code === "ENOENT" ? "none" : "unreadable"; }
  let d = null;
  try { d = JSON.parse(text.replace(/^﻿/, "")); } catch { d = null; }
  if (d && Saved.savedNewer(d)) return "unreadable"; /* plant:letgo-newer */
  if (!d || d.kind !== KIND || !d.teams || typeof d.teams !== "object" || Array.isArray(d.teams)) return "unreadable"; /* plant:letgo-unreadable */
  const m = mark || {}, rows = d.teams;
  const keyed = (e) => !!e && typeof e === "object" && !!e.keys && typeof e.keys === "object" && Object.keys(e.keys).length > 0;
  if (m.team && Object.prototype.hasOwnProperty.call(rows, String(m.team)) && keyed(rows[String(m.team)])) return "held"; /* plant:letgo-row */
  if (m.rt && Object.keys(rows).some(t => relayIn(rows[t]) && rows[t].relay.rt === String(m.rt) && keyed(rows[t]))) return "held";
  return "none";
}

/** The team this Studio last wrote for a folder, by its kept copy: what the Desks screen offers to put back. */
function teamForFolder(file, folder) {
  const doc = readTeams(file, false), at = path.resolve(String(folder || ""));
  const hit = Object.keys(doc.teams).filter(t => doc.teams[t] && typeof doc.teams[t].folder === "string" && samePath(path.resolve(doc.teams[t].folder), at) && doc.teams[t].file);
  return hit.length === 1 ? hit[0] : null;
}

/* ---- the relay (board 900, relay slice 1, step 5) ---------------------------------------------------------------------
 * A team on the relay keeps {rt, url} under its entry, and its folder is the mirror the channel layer keeps in step with the
 * relay, <the user data folder>/relay/<rt>/, so the watch, the Desks screen and every led-team read find it in
 * its place. Beside them the lead's bookkeeping of the relay's own calls: whether its space was made, the last enrolled set of
 * desks and its rev, the last head written. A desk taken off the team keeps a
 * record (`removed`): its key, when, at which new key number, and the files its folder held then, which stay the record of
 * what it said while trusted (the ruling). */
const RELAY_RT = /^[0-9a-f]{32}$/;
const relayIn = (e) => !!e && !!e.relay && typeof e.relay === "object" && RELAY_RT.test(String(e.relay.rt)) && typeof e.relay.url === "string";

/** Where the mirror of the relay team `rt` sits for the Studio whose teams file is `file`. */
function relayMirror(file, rt) {
  if (!RELAY_RT.test(String(rt))) throw new Error("a team's id on the server is 32 lower-case hex characters");
  return path.join(path.dirname(path.resolve(String(file))), "relay", String(rt));
}

/* The place functions, from the caller or from the pin. Null where the pin does not carry them yet: the stored absolute
   path then stands, which is what a record without a place has always done. */
function placeFnsOf(opts, need) {
  const o = opts || {};
  if (o.placeFns && typeof o.placeFns[need] === "function") return o.placeFns;
  try {
    const live = Engine.placeRules();
    if (live && typeof live[need] === "function") return live;
  } catch (e) { /* the pin has no place rule */ }
  return null;
}
/** Where this computer would read `project`, and which way that was found: {path, how, why}. how is "root" for a sync
 *  root of the same kind, "absolute" for the path the record stored, "ask" where neither is there. why is "" for a root,
 *  "plain" for a record with no place, "absent" where this computer has no root of that kind, "missing" where the folder
 *  is not there. Never throws. */
function folderSaid(project, opts) {
  const stored = project && project.folder ? String(project.folder) : "";
  const o = opts || {};
  const rules = placeFnsOf(o, "placeResolve");
  if (!rules || !project || !project.place) return { path: stored, how: stored ? "absolute" : "ask", why: "plain" };
  try {
    const roots = o.roots !== undefined ? o.roots : rules.syncRootsFrom(rules.readSyncRecords(o.io == null ? null : o.io));
    const got = rules.placeResolve(stored, project.place, roots, typeof o.present === "function" ? o.present : undefined);
    if (!got || typeof got.path !== "string") return { path: stored, how: "absolute", why: "plain" };
    return got;
  } catch (e) { return { path: stored, how: "absolute", why: "plain" }; }
}
/** The place of `folder` against the records `opts` names, or null where it sits under none. `opts.roots` is the list
 *  syncRootsFrom returns; omitted, the pin's own records are read. */
function placeFor(folder, opts) {
  const o = opts || {};
  const rules = placeFnsOf(o, "placeOf");
  if (!rules) return null;
  try {
    const roots = o.roots !== undefined ? o.roots : rules.syncRootsFrom(rules.readSyncRecords(o.io == null ? null : o.io));
    return rules.placeOf(String(folder || ""), roots) || null;
  } catch (e) { return null; }
}
/** placeFor after a look for Drive's roots wherever the folder could be on Drive (src/engine.mjs driveLookFor), so a place on
 *  a default Drive install is written as the desk reads it (board 955, condition 2). */
async function placeForLooked(folder, opts) {
  await Engine.driveLookFor(folder); /* plant:st-place-look */
  return placeFor(folder, opts);
}
/* The folder this computer reads a project from. A relay team's shared project.json keeps the folder of the computer
   that made the team. Another computer of the same lead names its own mirror, from the relay team id and its own teams
   file, and nothing here writes that path back. With no teams file named, the stored folder stands. A project with no relay whose
   record carries a place is read from this computer's root of that kind; how "ask" keeps the stored path, and the
   existing picker is the ask. A catalog's record answers for its first team, or for the one `opts.onTeam` names and null where it is not on
   it; one row of its teams (src/on-teams.cjs) answers for itself. A record of the one team an older Studio kept is on none. */
function folderHere(project, opts) {
  const rows = teamsOf(project), named = opts && opts.onTeam ? String(opts.onTeam) : "";
  if (named || rows.length) {
    const row = named ? teamRow(project, named) : rows[0];
    return row ? folderHere(row, Object.assign({}, opts, { onTeam: "" })) : null; /* plant:ct-on-team */
  }
  if (project && typeof project.sealedTeam === "string") return null; /* plant:ct-old-record */
  const stored = project && project.folder ? String(project.folder) : null;
  const rt = project && project.relay && RELAY_RT.test(String(project.relay.rt || "")) ? String(project.relay.rt) : "";
  const o = opts || {};
  const tf = typeof o.teamsFile === "string" && o.teamsFile ? o.teamsFile : (o.userData ? teamsFile(o.userData) : "");
  if (rt && tf) {
    try { return relayMirror(tf, rt); } catch { return stored; } /* plant:h2-mirror */
  }
  const said = folderSaid(project, o);
  if (!said || said.how === "ask" || !said.path) return stored;
  return said.path;
}

/** Where the catalog of `project` stands on this computer, one place for each team it is on: [{team, folder, row}]. */
function placesOf(project, opts) {
  return teamsOf(project).map((row) => ({ team: row.team, folder: folderHere(row, Object.assign({}, opts, { onTeam: "" })), row }));
}

/* Two paths are one place: the same letters, except on Windows, where case does not tell two folders apart. */
const samePath = (a, b) => (process.platform === "win32" ? a.toLowerCase() === b.toLowerCase() : a === b);

/** Record that `team` works through the relay team `rt` at `url`: its folder becomes the mirror, which is answered. */
function keepRelay(file, team, rt, url) {
  const doc = readTeams(file, true), e = entry(doc, String(team));
  if (relayIn(e) && e.relay.rt !== String(rt)) throw new Error("team " + team + " is on another team on the server already; nothing was written");
  e.relay = Object.assign({}, relayIn(e) ? e.relay : {}, { rt: String(rt), url: String(url) });
  e.folder = relayMirror(file, rt); /* plant:rs-mirror */
  putTeams(file, doc);
  return e.folder;
}

/* What the relay was last given and told for a team (board 935, G2 on Studio's side): `granted`, the end and paid of the last grant
   the relay took, by the create or the grant route; `lapse`, where the relay last said the team stands, {state, until, readOnly,
   swept} as its told() answers, with `at`, when Studio first heard that; `lapseShown`, the step of the lapse the lead was last
   given as a notice, once the lead dismissed it; `lead`, the public half of the key the team was made with on the relay, the only
   key the relay renews it for; `refusedLead`, the key of a held grant the relay refused as another lead's, posted no more while the
   held grant names it; `remade`, true from the moment the space is to be made again after a sweep until the channel has started
   over with it; `taken`, true once the relay refused that create because another key holds the team's place, with `takenUntil`,
   the end of the grant it was judged under; `takenFirst`, true where that was its first create; `grantKey`, the service key that signed the grant the relay last took, "" where
   the root signed it or nothing was kept; `revoked`, true once the relay refused that key, until a hello, a session or a
   grant the relay accepts; `revokedNone`, true once the fetch for a new licence has finished without one the relay accepts;
   `syncNote`, the refusal the relay's last look gave this team's background sync (team-size, out-of-step, out-of-step-3
   or rate), "" once a later look succeeds, or "elsewhere" for a team whose relay this build does not reach (src/relay.mjs); `syncStreak`, how many out-of-step looks have followed one another;
   `licenceHeld`, true once the relay refused a trial's grant over the team's running paid licence ("trial-over-paid"), until it takes
   a grant or none is owed; `serviceEnded`, true once the licence service said the team was ended there.
   Each is null or "" where nothing was kept, as for a team made before these were kept. */
const HEX64 = /^[0-9a-f]{64}$/;
/* `granted` also keeps the grant's `issued` and `news`, the digest of what the relay acts on beside the end (grantNews), so a grant of
   the same end issued later is posted only where it moves them; a record kept before these holds them null. */
const grantedOf = (g) => (g && typeof g === "object" && Number.isSafeInteger(g.until) ? { until: g.until, paid: g.paid === true,
  issued: Number.isSafeInteger(g.issued) ? g.issued : null,
  news: typeof g.news === "string" && HEX64.test(g.news) ? g.news : Number.isSafeInteger(g.issued) ? grantNews(g) : null } : null);
/** The digest of what of grant `g` the relay acts on beside its end and paid: its licence, seats and freed list, each freed list read
 *  by key, so a change of order alone is no news. */
function grantNews(g) {
  const part = (v) => (v === undefined ? null : v);
  const byKey = (list) => (Array.isArray(list) ? list.slice().sort((p, q) => (String(p && p.key) < String(q && q.key) ? -1 : String(p && p.key) > String(q && q.key) ? 1 : 0)) : list);
  const seats = g.seats && typeof g.seats === "object" && Array.isArray(g.seats.freed) ? Object.assign({}, g.seats, { freed: byKey(g.seats.freed) }) : g.seats;
  return crypto.createHash("sha256").update(JSON.stringify([part(g.licence), part(seats), part(byKey(g.freed))]), "utf8").digest("hex");
}
const instant = (v) => (Number.isSafeInteger(v) ? v : null);
function lapseKept(l) {
  if (!l || typeof l !== "object" || typeof l.state !== "string") return null;
  return { state: l.state, until: instant(l.until), readOnly: instant(l.readOnly), swept: instant(l.swept), at: instant(l.at) };
}

const SYNC_NOTES = ["team-size", "out-of-step", "out-of-step-3", "rate", "elsewhere"];
function syncNoteKept(v) {
  if (SYNC_NOTES.indexOf(v) >= 0) return v;
  if (typeof v !== "string") return "";
  const m = /^refused:(\d+)(?::(.*))?$/.exec(v);
  if (!m) return "";
  const status = m[1], err = m[2];
  if (err && /^[a-z0-9-]{1,40}$/.test(err)) return "refused:" + status + ":" + err;
  return "refused:" + status;
}
const syncStreakKept = (v) => (Number.isSafeInteger(v) && v > 0 ? v : 0);
/* The standing door as the relay last took it (src/relay.mjs keepDoor): the lead key that posted it, then its licence references,
   "<64 hex>:<32 hex>,<32 hex>", or "" where this Studio never posted one. */
const doorKept = (v) => (typeof v === "string" && /^[0-9a-f]{64}:(?:[0-9a-f]{32}(?:,[0-9a-f]{32}){0,3})?$/.test(v) ? v : "");

/** Every team on the relay: {team, rt, url, folder, created, devicesRev, enrolled, headAt, headStamp, granted, lapse, lapseShown, unsentShown, lead,
 *  refusedLead, remade, taken, takenUntil, takenFirst, grantKey, revoked, revokedNone, syncNote, syncStreak, door, licenceHeld, serviceEnded}, `unsentShown`
 *  the revisions never sent that the lead was told of, one key a mark. */
function relayTeams(file) {
  const doc = readTeams(file, false);
  return Object.keys(doc.teams).filter(t => TEAM_ID.test(t) && relayIn(doc.teams[t])).map(t => {
    const r = doc.teams[t].relay;
    return { team: t, rt: r.rt, url: r.url, folder: relayMirror(file, r.rt), created: r.created === true,
      devicesRev: Number.isSafeInteger(r.devicesRev) ? r.devicesRev : 0, enrolled: String(r.enrolled || ""),
      headAt: Number.isFinite(r.headAt) ? r.headAt : 0, headStamp: String(r.headStamp || ""),
      granted: grantedOf(r.granted), lapse: lapseKept(r.lapse), lapseShown: String(r.lapseShown || ""), unsentShown: Array.isArray(r.unsentShown) ? r.unsentShown.map(String) : [],
      lead: HEX64.test(String(r.lead || "")) ? String(r.lead) : "", refusedLead: HEX64.test(String(r.refusedLead || "")) ? String(r.refusedLead) : "",
      remade: r.remade === true, taken: r.taken === true, takenUntil: Number.isSafeInteger(r.takenUntil) ? r.takenUntil : 0,
      takenFirst: r.takenFirst === true, grantKey: HEX64.test(String(r.grantKey || "")) ? String(r.grantKey) : "", revoked: r.revoked === true, revokedNone: r.revokedNone === true,
      syncNote: syncNoteKept(r.syncNote), syncStreak: syncStreakKept(r.syncStreak),
      door: doorKept(r.door), licenceHeld: r.licenceHeld === true, serviceEnded: r.serviceEnded === true };
  });
}

/* THE REQUEST EACH DESK LAST ASKED WITH, as this Studio fetched it signed by that desk (src/relay.mjs leadChannel): {id, epoch,
   counter} by desk key id, under the team's relay record. A record moves only forward, by the signed epoch and then counter, so a
   relay serving an older request again does not move it back. A withdrawal counts only where it supersedes the request kept here.
   `at` is when this Studio first kept the door id it holds, so a request fetched and never filed can be told from one still landing.
   `done` says the relay confirmed the drop of that door id, or did not hold it at the last of its looks: the watch judges the desk no more. */
const ASKED_ID = /^[0-9a-f]{32}$/;
const askedRec = (v) => (v && typeof v === "object" && ASKED_ID.test(String(v.id)) && Number.isSafeInteger(v.epoch) && Number.isSafeInteger(v.counter)
  ? Object.assign({ id: String(v.id), epoch: v.epoch, counter: v.counter }, ASKED_ID.test(String(v.door)) ? { door: String(v.door) } : {},
    ASKED_ID.test(String(v.door)) && Number.isSafeInteger(v.at) ? { at: v.at } : {}, ASKED_ID.test(String(v.door)) && v.done === true ? { done: true } : {}) : null);

/** Keeps `rec` ({id, epoch, counter, door}), `door` the id the relay served for a request at the standing door, as the request desk
 *  `desk` last asked with in `team`, where it is later than the one kept. The same request with a `door` the kept one lacks takes that
 *  field and nothing else, and a later record of the same request without a `door` keeps the kept one's; a new request starts with none. Answers whether anything was written. */
function markAsked(file, team, desk, rec) {
  const r = askedRec(rec);
  if (!r || !/^k-[0-9a-f]{16}$/.test(String(desk))) return false;
  const doc = readTeams(file, true);
  const e = Object.prototype.hasOwnProperty.call(doc.teams, String(team)) ? doc.teams[String(team)] : null;
  if (!relayIn(e)) return false;
  const all = e.relay.asked && typeof e.relay.asked === "object" && !Array.isArray(e.relay.asked) ? e.relay.asked : {};
  const was = askedRec(all[String(desk)]);
  if (was && !was.door && r.door && was.id === r.id && was.epoch === r.epoch && was.counter === r.counter) { /* plant:dr-fill */
    all[String(desk)] = Object.assign({}, was, { door: r.door, at: Date.now() });
    e.relay.asked = all;
    putTeams(file, doc);
    return true;
  }
  if (was && (was.epoch > r.epoch || (was.epoch === r.epoch && was.counter >= r.counter))) return false; /* plant:rp-forward */
  if (was && was.door && !r.door && was.id === r.id) r.door = was.door; /* plant:dr-keep */
  if (was && was.done && r.door === was.door) r.done = true; /* plant:ad-keep-done */
  if (r.door) r.at = was && was.door === r.door && Number.isSafeInteger(was.at) ? was.at : Date.now();
  else delete r.at;
  all[String(desk)] = r;
  e.relay.asked = all;
  putTeams(file, doc);
  return true;
}

/** The request desk `desk` last asked with in `team`, as markAsked kept it, or null. */
function askedOf(file, team, desk) {
  const doc = readTeams(file, false);
  const e = Object.prototype.hasOwnProperty.call(doc.teams, String(team)) ? doc.teams[String(team)] : null;
  if (!relayIn(e) || !e.relay.asked || typeof e.relay.asked !== "object") return null;
  return Object.prototype.hasOwnProperty.call(e.relay.asked, String(desk)) ? askedRec(e.relay.asked[String(desk)]) : null;
}

/** Marks the door id `door` of desk `desk`'s request in `team` as done, where it is still the one kept: its drop was confirmed, or the relay
 *  did not hold it at the last look. A later request of the desk, with another door id, is a new record and is judged. Answers whether it wrote. */
function markAskedDone(file, team, desk, door) {
  if (!/^k-[0-9a-f]{16}$/.test(String(desk)) || !ASKED_ID.test(String(door))) return false;
  const doc = readTeams(file, true);
  const e = Object.prototype.hasOwnProperty.call(doc.teams, String(team)) ? doc.teams[String(team)] : null;
  if (!relayIn(e) || !e.relay.asked || typeof e.relay.asked !== "object" || Array.isArray(e.relay.asked)) return false;
  const was = askedRec(e.relay.asked[String(desk)]);
  if (!was || was.door !== String(door) || was.done) return false;
  e.relay.asked[String(desk)] = Object.assign({}, was, { done: true });
  putTeams(file, doc);
  return true;
}

/** Whether the request kept for desk `desk` is the one it was let in by before it was taken off `team` (removedOf): asked before the removal. It is no
 *  stranger's, and the relay refuses its key for an hour after a drop, so it is never handed back; one made since the removal is judged. */
function askedLetIn(file, team, desk) {
  const was = removedOf(file, team)[String(desk)], r = askedOf(file, team, desk);
  let since = false;
  since = !!r && !!was && Number.isSafeInteger(r.at) && r.at > was.at; /* plant:ad-asked-again */
  return !!was && !since;
}

/** Every desk of `team` whose request markAsked kept with a door id and not done, by desk key id, leaving out the
 *  request a desk since taken off the team was let in by (askedLetIn). */
function askedDoorDesks(file, team) {
  const doc = readTeams(file, false);
  const e = Object.prototype.hasOwnProperty.call(doc.teams, String(team)) ? doc.teams[String(team)] : null;
  if (!relayIn(e) || !e.relay.asked || typeof e.relay.asked !== "object" || Array.isArray(e.relay.asked)) return [];
  const judged = (k) => { const r = askedRec(e.relay.asked[k]) || {}; return !!r.door && r.done !== true; }; /* plant:ad-pruned */
  return Object.keys(e.relay.asked).filter((k) => /^k-[0-9a-f]{16}$/.test(k) && judged(k) && !askedLetIn(file, team, k)).sort();
}

/** The lead's bookkeeping of the relay's calls for `team`, merged: created, devicesRev, enrolled, headAt, headStamp, granted, lapse,
 *  lapseShown, lead, refusedLead, remade, taken, takenUntil, takenFirst, grantKey, revoked, revokedNone, syncNote, syncStreak, licenceHeld, serviceEnded. */
function markRelay(file, team, patch) {
  const doc = readTeams(file, true);
  const e = Object.prototype.hasOwnProperty.call(doc.teams, String(team)) ? doc.teams[String(team)] : null;
  if (!relayIn(e)) return false;
  const p = patch || {};
  for (const k of ["created", "devicesRev", "enrolled", "headAt", "headStamp", "lapseShown", "lead", "refusedLead", "remade", "taken", "takenUntil", "takenFirst", "grantKey", "revoked", "revokedNone"]) if (p[k] !== undefined) e.relay[k] = p[k];
  if (p.unsentShown !== undefined) e.relay.unsentShown = (Array.isArray(e.relay.unsentShown) ? e.relay.unsentShown : []).concat([String(p.unsentShown)]).slice(-100);
  if (p.licenceHeld !== undefined) e.relay.licenceHeld = p.licenceHeld === true;
  if (p.serviceEnded !== undefined) e.relay.serviceEnded = p.serviceEnded === true;
  if (p.door !== undefined) e.relay.door = doorKept(p.door);
  if (p.granted !== undefined) e.relay.granted = grantedOf(p.granted);
  if (p.lapse !== undefined) e.relay.lapse = lapseKept(p.lapse);
  if (p.syncNote !== undefined) e.relay.syncNote = syncNoteKept(p.syncNote);
  if (p.syncStreak !== undefined) e.relay.syncStreak = syncStreakKept(p.syncStreak);
  putTeams(file, doc);
  return true;
}

/** Of a removal's record, what it holds only where it was known: {service} and one of {person, stays}, each left out. */
function offMore(r) {
  return Object.assign({}, r && Number.isFinite(r.service) ? { service: r.service } : {}, offWho(r));
}
function offWho(r) { return r && /^[0-9a-f]{64}$/.test(String(r.person)) ? { person: String(r.person) } : r && r.stays === true ? { stays: true } : {}; }
/** Whether removal `a` was made after `b`, two readings of one clock: the service's where both keep it, a computer's own where neither does, and where
 *  one does, the service's as offTime reads the other's. */
function offLater(a, b) { return Number.isFinite(a.service) || Number.isFinite(b.service) ? offTime(a) > offTime(b) : a.at > b.at; }

/** Records desk `desk` ({id, key}) taken off `team` at `at` (ms) by the move to key number `epoch`, with `files`
 *  ({path: sha256 hex}), what its folder held then. A desk recorded already is replaced when the new removal's epoch
 *  is later (or, at an equal epoch, it was made later, offLater); kept otherwise. `more` is added to the same removal recorded without
 *  it: `service`, that time by the licence service's clock where it is known (offTime), and `person`, the pseudonym on the
 *  licence of the person the removal took off the team, given only where no computer of theirs stays on it, or `stays` where one does; neither
 *  where Studio did not know them. Two removals at one epoch are the same one made on two computers, so what either knew of the person,
 *  and of the folder, is kept. */
function markRemoved(file, team, desk, at, epoch, files, more) {
  const d = desk || {};
  if (!/^k-[0-9a-f]{16}$/.test(String(d.id)) || !/^[0-9a-f]{64}$/.test(String(d.key))) throw new Error("a removed desk is named by its id and key");
  const doc = readTeams(file, true), e = entry(doc, String(team));
  const was = e.removed && typeof e.removed === "object" && !Array.isArray(e.removed) ? e.removed : {}, also = offMore(more);
  let kept = {};
  Object.keys(files || {}).forEach(k => { if (/^[0-9a-f]{64}$/.test(String(files[k]))) kept[k] = String(files[k]); });
  if (Object.prototype.hasOwnProperty.call(was, d.id)) {
    const prev = was[d.id] || {};
    const one = Number(epoch) === Number(prev.epoch), same = one && Number(at) === Number(prev.at);
    const replace = Number(epoch) > Number(prev.epoch) || (one && !same && offLater(Object.assign({ at: Number(at) }, also), Object.assign({ at: Number(prev.at) }, offMore(prev)))); /* plant:rs923-c5 */
    if (!replace) {
      const next = Object.assign({}, prev, same && !Number.isFinite(prev.service) && Number.isFinite(also.service) ? { service: also.service } : {});
      if (one && !Object.keys(offWho(prev)).length) Object.assign(next, offWho(also)); /* plant:off-one-person */
      if (one && !Object.keys(prev.files || {}).length) next.files = kept;
      if (JSON.stringify(next) === JSON.stringify(prev)) return false;
      was[d.id] = next;
      putTeams(file, doc);
      return true;
    }
    if (one && !Object.keys(offWho(also)).length) Object.assign(also, offWho(prev));
    if (one && !Object.keys(kept).length) kept = prev.files || {};
  }
  was[d.id] = Object.assign({ key: String(d.key), at: Number(at), epoch: Number(epoch), files: kept }, also);
  e.removed = was;
  putTeams(file, doc);
  return true;
}

/* A REMOVAL THAT WAITS (the ruling): Remove records the lead's intent at once, and the epoch moves only
   when this Studio holds the relay's current team file. The intent stays until the team file the relay holds no longer names the
   desk, so a removal made offline, behind, or in a fork is applied again on top of the newest file, by itself. {desk id: {name, at}}.
   Several are kept by one write, all or none. `epoch` and `asked` are the team's key number and the desk's own request to join as the
   press found them, by which a desk that left and joined again since is told from the one the press named. `person` is the pseudonym the
   press found for the desk, kept because the seat book forgets a desk once it is off the file, and the licence service is still owed the word.
   `pub` is the desk's key, which its removal record names (removalsLetGo).
   `service` is the last press's time by the licence service's clock, worked out then, since this computer's clock may be corrected before the
   removal lands; left out where that press knew none. */
function addRemovals(file, team, list, at, service) {
  if (!list.every((d) => DESK_ID.test(String(d.desk)))) throw new Error("a removal is named by the desk's id");
  const doc = readTeams(file, true), e = entry(doc, String(team));
  const was = e.removals && typeof e.removals === "object" && !Array.isArray(e.removals) ? e.removals : {}, before = JSON.stringify(was);
  for (const d of list) {
    const id = String(d.desk);
    if (!Object.prototype.hasOwnProperty.call(was, id)) {
      was[id] = { name: String(d.name || "").slice(0, 200), at: Number.isSafeInteger(at) ? at : Date.now() };
      if (typeof d.key === "string" && d.key) was[id].key = d.key.slice(0, 200);
    }
    else if (Number.isSafeInteger(at) && at !== was[id].at) was[id].pressed = at;
    /* pressed again, the removal means the desk as it stands now */
    if (Number.isFinite(service)) was[id].service = service; else delete was[id].service;
    if (/^[0-9a-f]{64}$/.test(String(d.person || ""))) was[id].person = String(d.person);
    if (/^[0-9a-f]{64}$/.test(String(d.pub || ""))) was[id].pub = String(d.pub);
    if (Number.isSafeInteger(d.epoch) && d.epoch > 0) { was[id].epoch = d.epoch; was[id].asked = String(d.asked || "").slice(0, 200); }
  }
  if (JSON.stringify(was) === before) return false;
  e.removals = was;
  putTeams(file, doc);
  return true;
}
/** The removals waiting for `team`: [{desk, name, at, pressed, service, person, key, pub, epoch, asked}], oldest first; `pressed` is the last press's time,
 *  `at` the first's, `service` the last press's by the licence service's clock, null where it knew none; `key` is the desk's key print, `pub` its key and `person` its pseudonym where kept, else ""; `epoch` is 0 where none was kept. */
function removalsOf(file, team) {
  const doc = readTeams(file, false);
  if (unreadOf(doc)) throw unreadOf(doc); /* who is taken off is not answered "nobody" by a record that cannot be read */
  const e = Object.prototype.hasOwnProperty.call(doc.teams, String(team)) ? doc.teams[String(team)] : null;
  const was = e && e.removals && typeof e.removals === "object" && !Array.isArray(e.removals) ? e.removals : {};
  return Object.keys(was).filter((d) => DESK_ID.test(d) && was[d] && typeof was[d] === "object")
    .map((d) => ({ desk: d, name: typeof was[d].name === "string" ? was[d].name : "", at: Number(was[d].at) || 0,
      pressed: Number(was[d].pressed) || Number(was[d].at) || 0, service: Number.isFinite(was[d].service) ? was[d].service : null, person: typeof was[d].person === "string" ? was[d].person : "",
      key: typeof was[d].key === "string" ? was[d].key : "", pub: typeof was[d].pub === "string" ? was[d].pub : "", epoch: Number(was[d].epoch) || 0, asked: typeof was[d].asked === "string" ? was[d].asked : "" }))
    .sort((a, b) => a.at - b.at);
}
/** The removal of `desk`, one id or a list, is done: the team file the relay holds no longer names it. */
function dropRemoval(file, team, desk) {
  const doc = readTeams(file, true);
  if (!Object.prototype.hasOwnProperty.call(doc.teams, String(team))) return false;
  const e = doc.teams[String(team)];
  if (!e || !e.removals || typeof e.removals !== "object") return false;
  const ids = [].concat(desk).map(String).filter((d) => Object.prototype.hasOwnProperty.call(e.removals, d));
  if (!ids.length) return false;
  ids.forEach((d) => { delete e.removals[d]; });
  if (!Object.keys(e.removals).length) delete e.removals;
  putTeams(file, doc);
  return true;
}
/** Keep the catalogs a handover could not sign again under the new lead, [{catalog, name}], on the team: they stay until each is
 *  published again (dropUnsigned) or the next handover replaces the list. An empty list clears it. */
function setUnsigned(file, team, list) {
  const rows = (Array.isArray(list) ? list : []).filter((u) => u && typeof u.name === "string" && u.name)
    .map((u) => ({ catalog: typeof u.catalog === "string" ? u.catalog.slice(0, 200) : "", name: u.name.slice(0, 200) }));
  const doc = readTeams(file, true);
  if (!rows.length && !Object.prototype.hasOwnProperty.call(doc.teams, String(team))) return;
  const e = entry(doc, String(team));
  if (rows.length) e.unsigned = rows; else delete e.unsigned;
  putTeams(file, doc);
}
/** The catalogs kept by setUnsigned for `team`, [{catalog, name}]; [] where none. */
function unsignedOf(file, team) {
  const doc = readTeams(file, false), e = Object.prototype.hasOwnProperty.call(doc.teams, String(team)) ? doc.teams[String(team)] : null;
  return (e && Array.isArray(e.unsigned) ? e.unsigned : []).filter((u) => u && typeof u.name === "string" && u.name)
    .map((u) => ({ catalog: typeof u.catalog === "string" ? u.catalog : "", name: u.name }));
}
/** Catalog `catalog` was published again: it leaves the team's list. */
function dropUnsigned(file, team, catalog) {
  const doc = readTeams(file, true);
  const e = Object.prototype.hasOwnProperty.call(doc.teams, String(team)) ? doc.teams[String(team)] : null;
  if (!e || !Array.isArray(e.unsigned) || !catalog) return false;
  const rest = e.unsigned.filter((u) => !(u && u.catalog === String(catalog)));
  if (rest.length === e.unsigned.length) return false;
  if (rest.length) e.unsigned = rest; else delete e.unsigned;
  putTeams(file, doc);
  return true;
}
/* A KEY SET ASIDE, never lost: the one this Studio made for an epoch whose team file the relay holds under another key (a fork, the
   other computer's file standing). It moves from the team's keys to `aside`, so the key the relay's file carries can be kept under
   that number, and stays there sealed as it was. */
function setAsideTeamKey(file, team, epoch) {
  const doc = readTeams(file, true);
  if (!Object.prototype.hasOwnProperty.call(doc.teams, String(team))) return false;
  const e = doc.teams[String(team)], at = String(epoch);
  if (!e || !e.keys || !Object.prototype.hasOwnProperty.call(e.keys, at)) return false;
  const aside = e.aside && typeof e.aside === "object" && !Array.isArray(e.aside) ? e.aside : {};
  aside[at] = (Array.isArray(aside[at]) ? aside[at] : []).concat([e.keys[at]]);
  e.aside = aside;
  delete e.keys[at];
  putTeams(file, doc);
  return true;
}

/** The desks taken off `team`, by id: {key, at, epoch, files}, with `service` and `person` or `stays` where they are known (markRemoved). */
function removedOf(file, team, opts) {
  const strict = !!(opts && opts.strict);
  const doc = readTeams(file, strict), e = Object.prototype.hasOwnProperty.call(doc.teams, String(team)) ? doc.teams[String(team)] : null;
  if (unreadOf(doc)) throw unreadOf(doc); /* as removalsOf */
  if (strict && e && e.removed !== undefined && (e.removed === null || typeof e.removed !== "object" || Array.isArray(e.removed))) {
    throw new Error(file + " has an unreadable removal record");
  }
  const was = e && e.removed && typeof e.removed === "object" && !Array.isArray(e.removed) ? e.removed : {}, out = {};
  Object.keys(was).forEach(id => {
    const r = was[id];
    if (/^k-[0-9a-f]{16}$/.test(id) && r && /^[0-9a-f]{64}$/.test(String(r.key)) && Number.isFinite(r.at))
      out[id] = Object.assign({ key: r.key, at: r.at, epoch: Number(r.epoch) || 0, files: r.files && typeof r.files === "object" ? r.files : {} }, offMore(r));
  });
  return out;
}

/* How far this computer's clock may stand from the licence service's: it answers no request signed further off. */
const CLOCKS_APART_MS = 5 * 60000;
/** When the desk of record `r` (removedOf) was taken off, by the licence service's clock and never before it was. Where only this computer's time
 *  is known it is the latest it can have been, so nobody comes back by a clock that stands behind. */
function offTime(r) { return Number.isFinite(r.service) ? r.service : r.at + CLOCKS_APART_MS; }
/** Those of the records `removed` (removedOf) that hold for a request by desk `desk` of person `person`: that desk's own, and each that took the
 *  person off, whichever computer it was. */
function removalsOn(removed, desk, person) {
  return Object.keys(removed).filter((id) => id === desk || (!!person && removed[id].person === person)).map((id) => removed[id]);
}

/** Strict reader of `removedOf`: throws when the teams file exists and cannot be read or used. */
function removedOfStrict(file, team) {
  return removedOf(file, team, { strict: true });
}

/** The teams the watch looks at: each team with its relay and its mirror kept. A row whose key was kept just before its relay is (a
 *  team being made) is passed by. */
function watchedTeams(file) {
  const doc = readTeams(file, false);
  return Object.keys(doc.teams).filter(t => TEAM_ID.test(t) && doc.teams[t] && relayIn(doc.teams[t]) && typeof doc.teams[t].folder === "string" && doc.teams[t].folder)
    .map(t => ({ team: t, folder: doc.teams[t].folder }));
}

/** How many desks this Studio has admitted, over every team's kept file: what makes the backup disc matter (K9c), read
 *  without a mirror, and rising when an admission writes the kept copy again. */
function admittedOf(file) {
  const doc = readTeams(file, false), seen = new Set();
  Object.keys(doc.teams).forEach(t => {
    const roster = (doc.teams[t] && doc.teams[t].file && doc.teams[t].file.roster) || [];
    roster.forEach(e => { if (e && e.desk && e.wrap !== undefined) seen.add(t + "/" + e.desk.id); });
  });
  return seen.size;
}

function verifyTeamSync(content, expectedLead) {
  try {
    const T = Engine.teamRules();
    const v = T.v2TeamRead(content);
    const t = v && v.team;
    if (!relayOf(t) || !t.sig || !t.sig.value || !t.lead || !t.lead.public) return null;
    if (expectedLead) {
      const expPub = typeof expectedLead === "string" ? expectedLead : expectedLead.public;
      const expKeyId = typeof expectedLead === "object" ? expectedLead.keyId : null;
      if (expPub && t.lead.public !== expPub) return null;
      if (expKeyId && t.lead.keyId !== expKeyId) return null;
    }
    const data = T.v2SignedBytes(t);
    const pubHex = t.lead.public;
    const spki = Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(pubHex, "hex")]);
    const pubKey = crypto.createPublicKey({ key: spki, format: "der", type: "spki" });
    const sigBytes = Buffer.from(t.sig.value, "hex");
    if (!crypto.verify(null, data, pubKey, sigBytes)) return null;
    return t;
  } catch {
    return null;
  }
}

/* team-revs.json sits beside the signing key. That key is kept in the same folder as teams.json, unless the caller names another. */
function floorKeyFile(teamsPath, opts) {
  const named = opts && typeof opts.key === "string" ? opts.key : "";
  if (named) return named;
  return path.join(path.dirname(path.resolve(String(teamsPath || "."))), "signing-key.json");
}

/* True where the file is older than the floor kept for it, or its rev is not a whole number. With no floor kept, nothing is below one. */
function revBelowFloor(teamObj, keyFile) {
  if (!teamObj || typeof teamObj !== "object" || !teamObj.id) return false;
  const floor = revFloor(keyFile, teamObj.id);
  if (!floor) return false;
  const rev = Engine.teamFileRules().teamRevOf(teamObj);
  if (rev === null || !Number.isInteger(teamObj.epoch)) return true;
  return teamObj.epoch < floor.epoch || (teamObj.epoch === floor.epoch && rev < floor.rev); /* plant:962s5-floor */
}

/* The mirror's team file, where it is this team's and genuine under the lead expected, or null. */
function verifiedTeamIn(folder, teamId, expectedLead) {
  let text = null;
  try { text = fs.readFileSync(path.join(folder, "etiuda-team.json"), "utf8"); } catch { return null; }
  const verified = verifyTeamSync(text, expectedLead);
  return verified && verified.id === teamId ? verified : null;
}

/** The teammates and teams this Studio leads across teams.json: distinct roster desk IDs and open invitations.
 *  A mirror's file below the floor kept for that team is not counted; the kept copy is, where it clears the floor.
 *  Where every copy is below the floor, the read is unreadable and an admission is refused. */
function studioTeammates(file, opts) {
  const o = opts || {};
  const when = o.now == null ? Date.now() : new Date(o.now).getTime();
  const keyFile = floorKeyFile(file, o);
  let raw;
  try {
    raw = fs.readFileSync(file, "utf8");
  } catch (e) {
    if (e && e.code === "ENOENT") {
      return { ok: true, teamsCount: 0, count: 0, rosterDesks: new Set() };
    }
    return { ok: false, unreadable: true, error: e };
  }
  let doc;
  try {
    doc = JSON.parse(raw.replace(/^\uFEFF/, ""));
  } catch (e) {
    return { ok: false, unreadable: true, error: e };
  }
  if (!doc || doc.kind !== KIND || !doc.teams || typeof doc.teams !== "object" || Array.isArray(doc.teams)) {
    return { ok: false, unreadable: true, error: new Error("invalid teams format") };
  }

  const teamIds = Object.keys(doc.teams).filter((t) => TEAM_ID.test(t));
  const rosterDesks = new Set();
  let belowFloor = false;

  for (const tid of teamIds) {
    const ent = doc.teams[tid];
    if (!ent || typeof ent !== "object") continue;

    let teamObj = null;
    let folder = "";
    if (ent.relay && ent.relay.rt) {
      folder = relayMirror(file, ent.relay.rt);
    } else if (typeof ent.folder === "string" && ent.folder) {
      folder = ent.folder;
    }

    const expectedLead = (ent.file && ent.file.lead) || ent.lead || (ent.relay && ent.relay.lead ? { public: ent.relay.lead } : null);
    const diskTeam = folder ? verifiedTeamIn(folder, tid, expectedLead) : null;
    const kept = ent.file && typeof ent.file === "object" ? ent.file : null;
    const diskOk = diskTeam && !revBelowFloor(diskTeam, keyFile) ? diskTeam : null;
    const keptOk = kept && !revBelowFloor(kept, keyFile) ? kept : null;
    if (!diskOk && !keptOk && (diskTeam || kept)) belowFloor = true;
    teamObj = diskOk || keptOk;

    if (teamObj && Array.isArray(teamObj.roster)) {
      for (const m of teamObj.roster) {
        const deskId = m && m.desk && typeof m.desk.id === "string" ? m.desk.id
          : (m && typeof m.id === "string" ? m.id : null);
        if (deskId) rosterDesks.add(deskId);
      }
    }

  }

  if (belowFloor) {
    return { ok: false, unreadable: true, error: new Error("a team file is older than the floor this Studio keeps, so the roster was not counted") };
  }

  return {
    ok: true,
    teamsCount: teamIds.length,
    rosterDesks,
    count: rosterDesks.size,
  };
}

/* ---- A TEAM THIS STUDIO FOLLOWS (board 962, stage 7, V2) ------------------------------------------------------------
 * A Studio may sit on another Studio's team as a teammate, with a member key of its own (src/member.mjs), as a desk does.
 * That team is kept in a table of its own, `following`, beside `teams` and never inside it, so every reader of `teams`
 * (relayTeams, watchedTeams, studioTeammates and the three-team count, teamKeysOf, the relay runner) reads
 * only the teams this Studio leads, and cannot run a followed team as led. A record is {relay {rt, url}, member (the member key's id), leadName, joined, state, seal}. What the trust of the team
 * rests on, the lead pinned at the join, the chain of leads it was handed through, every team key by its number and the
 * invitation while the join is under way, is in `seal` alone, sealed by the vault as a team key is, so a hand edit of the
 * plain file cannot swap the lead. A record carrying any of those in plain, or a
 * seal that does not open as this team's, reads as not reached. One followed team per Studio (stage 7's question 4). */
const FOLLOW_TABLE = "following"; /* plant:962s7a-table */
const FOLLOW_STATES = ["joining", "following", "not-reached", "removed", "refused", "moved"];
const followTable = (doc) => (doc && doc[FOLLOW_TABLE] && typeof doc[FOLLOW_TABLE] === "object" && !Array.isArray(doc[FOLLOW_TABLE]) ? doc[FOLLOW_TABLE] : {});
const own = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);

/* The sealed part of a record, opened: {team, lead, chain, keys, invite}, or null where the record carries a pin in plain, or
   the seal does not open, or opens as another team's. */
function followSealOpen(vault, team, rec) {
  if (!rec || typeof rec !== "object") return null;
  let plainPin = false;
  plainPin = ["lead", "chain", "keys", "invite"].some((k) => own(rec, k)); /* plant:962s7l-plain */
  if (plainPin) return null;
  let s = null;
  try { s = JSON.parse(String(vault.open(Buffer.from(String(rec.seal || ""), "base64")))); } catch { s = null; }
  if (!s || typeof s !== "object" || s.team !== String(team) || !s.lead || typeof s.lead.keyId !== "string"
    || !/^[0-9a-f]{64}$/.test(String(s.lead.public))) return null;
  const chain = Array.isArray(s.chain) ? s.chain.filter((k) => k && typeof k.keyId === "string" && /^[0-9a-f]{64}$/.test(String(k.public)))
    .map((k) => ({ keyId: k.keyId, public: k.public })) : [];
  const keys = {};
  if (s.keys && typeof s.keys === "object") for (const ep of Object.keys(s.keys)) {
    if (/^[1-9][0-9]*$/.test(ep) && /^[0-9a-f]{64}$/.test(String(s.keys[ep]))) keys[ep] = String(s.keys[ep]);
  }
  const inv = s.invite && typeof s.invite === "object" && /^[0-9a-f]{32}$/.test(String(s.invite.secret)) ? s.invite : null;
  return { team: s.team, lead: { keyId: s.lead.keyId, public: s.lead.public }, chain, keys, invite: inv, floor: floorKept(s.floor) };
}
/* The highest team file heeded, {epoch, rev}, or null. */
function floorKept(v) {
  return v && typeof v === "object" && Number.isInteger(v.epoch) && v.epoch >= 1 && Number.isSafeInteger(v.rev) && v.rev >= 0
    ? { epoch: v.epoch, rev: v.rev } : null;
}
function followSealOf(vault, sealed) {
  return Buffer.from(vault.seal(JSON.stringify(sealed))).toString("base64");
}
function vaultCan(vault) { try { return !!vault && vault.available(); } catch { return false; } }

/** Starts following `team`: `plain` {relay {rt, url}, member, leadName}, `sealed` {lead, chain, keys, invite}.
 *  Refused where the vault cannot seal, where this Studio leads that team, where it follows another team already, where the
 *  member id is not a member key's, and where no relay is named. The same team
 *  kept again is replaced whole: a new join starts from its own invitation and nothing of the last one's seal. */
function keepFollowing(file, vault, team, plain, sealed) {
  if (!TEAM_ID.test(String(team))) throw new Error("a team id is t- and 16 lower-case hex characters");
  if (!vaultCan(vault)) throw new Error("this computer cannot keep a key sealed for this account, so no team was followed");
  const doc = readTeams(file, true), p = plain || {}, s = sealed || {};
  if (own(doc.teams, String(team))) throw new Error("this Studio leads team " + team + ", so it does not follow it");
  const table = followTable(doc);
  if (Object.keys(table).some((t) => t !== String(team))) throw new Error("this Studio follows another team already; nothing was written");
  if (!DESK_ID.test(String(p.member || ""))) throw new Error("a followed team is kept under a member key's id; nothing was written");
  if (!p.relay || !RELAY_RT.test(String(p.relay.rt)) || !/^https:\/\//.test(String(p.relay.url))) throw new Error("a followed team names its server, and this one does not; nothing was written");
  /* Only a relay this build knows (src/relay-known.mjs): an invitation, a restored backup or any later caller naming another
     is refused here, the last wall, so no record is written pointing elsewhere. */
  let known = true;
  known = relayKnown(p.relay.url); /* plant:skr-keep */
  if (!known) throw new Error("a followed team names a server this version does not use; nothing was written");
  const rec = { member: String(p.member || ""),
    leadName: typeof p.leadName === "string" ? p.leadName : "", joined: String(p.joined || new Date().toISOString()), state: "joining" };
  rec.relay = { rt: String(p.relay.rt || ""), url: String(p.relay.url || "") };
  rec.seal = followSealOf(vault, { team: String(team), lead: s.lead, chain: Array.isArray(s.chain) ? s.chain : [], keys: s.keys || {},
    invite: s.invite || null, floor: floorKept(s.floor) });
  table[String(team)] = rec;
  doc[FOLLOW_TABLE] = table;
  putTeams(file, doc);
}

/** The team this Studio follows, or null: {team, relay, member, leadName, joined, state, lead, chain, keys,
 *  invite}, `keys` as {epoch: 32 bytes}. A record whose seal does not open as its own reads with state "not-reached" and no
 *  lead, chain, keys or invite. */
function followingOf(file, vault) {
  const doc = readTeams(file, false), table = followTable(doc);
  const team = Object.keys(table).filter((t) => TEAM_ID.test(t)).sort()[0];
  if (!team) return null;
  const rec = table[team] || {};
  const out = { team, relay: rec.relay ? { rt: String(rec.relay.rt || ""), url: String(rec.relay.url || "") } : null,
    member: String(rec.member || ""), leadName: typeof rec.leadName === "string" ? rec.leadName : "", joined: String(rec.joined || ""),
    state: FOLLOW_STATES.indexOf(rec.state) >= 0 ? rec.state : "joining", lead: null, chain: [], keys: {}, invite: null, floor: null };
  const s = vault ? followSealOpen(vault, team, rec) : null;
  /* `unopened` tells this case, a seal that does not open here, from a team file that did not judge (src/member.mjs followView's cause). */
  if (!s) { out.state = "not-reached"; out.unopened = true; return out; }
  out.lead = s.lead; out.chain = s.chain; out.invite = s.invite; out.floor = s.floor;
  for (const ep of Object.keys(s.keys)) out.keys[ep] = Buffer.from(s.keys[ep], "hex");
  return out;
}

/** Sets a followed team's plain state ("joining", "following", "not-reached", "removed", "refused", "moved"). */
function markFollowing(file, team, state) {
  if (FOLLOW_STATES.indexOf(state) < 0) throw new Error("a followed team's state is one of " + FOLLOW_STATES.join(", "));
  const doc = readTeams(file, true), table = followTable(doc);
  if (!own(table, String(team)) || table[String(team)].state === state) return false;
  table[String(team)].state = state;
  putTeams(file, doc);
  return true;
}

/** Points a followed team at the relay `plain.relay` the signed team file named. The seal and the state stay. False where the record is missing, or the relay is not one this store keeps,
 *  or not one this build knows (src/relay-known.mjs): the store is the last wall, whoever calls it, and the record is then left
 *  byte for byte. */
function retargetFollowing(file, team, plain) {
  const doc = readTeams(file, true), table = followTable(doc);
  if (!own(table, String(team))) return false;
  const p = plain || {};
  if (!p.relay || !RELAY_RT.test(String(p.relay.rt)) || !/^https:\/\//.test(String(p.relay.url))) return false;
  let known = true;
  known = relayKnown(p.relay.url); /* plant:skr-store */
  if (!known) return false;
  const rec = table[String(team)], rt = String(p.relay.rt), url = String(p.relay.url);
  if (rec.relay && rec.relay.rt === rt && rec.relay.url === url) return false;
  rec.relay = { rt, url };
  putTeams(file, doc);
  return true;
}

/* Rewrites the sealed part of the followed team's record through `fn(sealed)`, which answers the new sealed part. Refused
   where the record's seal does not open: a record that reads as not reached is never sealed again over, which would make an
   edited file good. */
function resealFollowing(file, vault, team, fn) {
  if (!vaultCan(vault)) throw new Error("this computer cannot keep a key sealed for this account, so nothing was written");
  const doc = readTeams(file, true), table = followTable(doc);
  if (!own(table, String(team))) throw new Error("this Studio does not follow team " + team + "; nothing was written");
  const rec = table[String(team)], s = followSealOpen(vault, team, rec);
  if (!s) throw new Error("the record of team " + team + " does not open as this Studio sealed it; nothing was written");
  const next = fn(s);
  rec.seal = followSealOf(vault, { team: String(team), lead: next.lead, chain: next.chain || [], keys: next.keys || {}, invite: next.invite || null,
    floor: floorKept(next.floor) });
  putTeams(file, doc);
}

/** Keeps the followed team's key for `epoch` beside every key kept before it, as a desk keeps teamKeys[team][epoch]: an edition
 *  sealed at an earlier number still opens once the team file has moved on. A number never changes its key. */
function keepFollowKey(file, vault, team, epoch, key) {
  const k = Buffer.from(key || []);
  if (k.length !== 32 || !Number.isInteger(epoch) || epoch < 1) throw new Error("a team key is 32 bytes under a whole number from 1");
  let wrote = false;
  resealFollowing(file, vault, team, (s) => {
    const was = s.keys[String(epoch)];
    if (was && was !== k.toString("hex")) throw new Error("team " + team + " already keeps a different key under the same number; nothing was written");
    if (was) return s;
    wrote = true;
    let keys = s.keys;
    keys = Object.assign({}, s.keys, { [String(epoch)]: k.toString("hex") }); /* plant:962s7k-keep */
    return Object.assign({}, s, { keys });
  });
  return wrote;
}

/** Takes the followed team out of the file: its keys and its pin go with it. */
function forgetFollowing(file, team) {
  const doc = readTeams(file, true), table = followTable(doc);
  if (!own(table, String(team))) return false;
  delete table[String(team)];
  doc[FOLLOW_TABLE] = table;
  putTeams(file, doc);
  return true;
}

/** The followed team's record as the backup copy carries it: {team, relay, member, leadName, lead, chain, keys
 *  (hex)}, or null where none is followed or its seal does not open. The invitation is not carried. */
function followBackupRow(file, vault) {
  const f = followingOf(file, vault);
  if (!f || !f.lead) return null;
  const keys = {};
  for (const ep of Object.keys(f.keys)) keys[ep] = f.keys[ep].toString("hex");
  return { team: f.team, relay: f.relay, member: f.member, leadName: f.leadName, lead: f.lead,
    chain: f.chain, keys, floor: f.floor };
}

export { teamsReadable, teamsRead, grantNews, setUnsigned, unsignedOf, dropUnsigned, TEAMS_FILE, teamsFile, teamsNewer, keepTeamKey, markKeyPending, clearKeyPending, unsentOf, markUnsent, editRows, keepEditRows, pendingEpochsOf, epochRowsOf, endedHere, endsOwed, endTold, forgetTeam, endTeam, chooseSealed, teamKeysOf, asideTeamKeysOf, unsealedOf, keptTeam, teamHeldBy, teamForFolder, admittedOf, studioTeammates,
  watchedTeams,
  relayMirror, folderHere, placesOf, folderSaid, placeFor, placeForLooked, keepRelay, relayTeams, markRelay, markAsked, markAskedDone, askedOf, askedLetIn, askedDoorDesks, markRemoved, removedOf, removedOfStrict, offMore, offTime, removalsOn,
  addRemovals, removalsOf, dropRemoval, setAsideTeamKey,
  keepFollowing, followingOf, markFollowing, retargetFollowing, resealFollowing, keepFollowKey, forgetFollowing, followBackupRow };
