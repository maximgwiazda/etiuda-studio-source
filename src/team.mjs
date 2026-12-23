/* THE TEAM FILE: THE ROSTER OF DESKS THE LEAD HAS MET. Board 834, step 8 of the branches plan.
 *
 *     import { readTeam, heldTeam, heldCopy, newTeam, withSealed, withChannel, withDesk, withoutDesk, admit, admitRequest, admitAsked, newEpoch,
 *       withRecovery, openRecovery, recoveryOf, writeTeam, rosterName, revsFile, revFloor } from "./src/team.mjs";
 *
 * ONE PER TEAM, IN THE TEAM'S RELAY MIRROR BESIDE THE CATALOGS, SIGNED BY THE LEAD'S KEY. The shape, the name and the
 * reader are the engine's (catalog-v2.js V2_TEAM_FILE, v2TeamRead, v2TeamSigState, through
 * src/engine.mjs teamRules), so this module writes the file and asks the engine what it says.
 *
 * WITH ENCRYPTION OFF, ADDING A DESK IS LABELLING, NOT PERMISSION (design note, section 6). The
 * roster holds each desk's own block as its file carries it, and the name the lead gave it. An admitted desk's entry also
 * carries the team key wrapped to its box (step 12), by the pinned engine's HPKE and binding (src/engine.mjs hpkeRules).
 *
 * A FILE THAT VERIFIES IS WHOLE, NOT THE LEAD'S: its signature holds under the lead key the file
 * names itself, and anybody who can write the mirror can sign one. So the queue reads no name from
 * it until a team is tied to a key this Studio holds.
 *
 * HELD IS A MARK ON THE OBJECT, NOT IN THE FILE: heldTeam, newTeam and a verb given a held team hand back a held one, and
 * admit and writeTeam take nothing else, so a roster nobody here signed is never wrapped to or signed. A copy (a clone, or
 * a team sent to another thread) is not held: read, admit and write in one place.
 *
 * THE FILE'S REVISION AND CHANNEL (board 900, the relay's step 1). writeTeam signs `rev`, one higher than the file it
 * replaces, the team handed in and the floor below, and `channel`, the relay withChannel named, whose ring rides inside the
 * signed file. A file that names no relay is no team file: nothing here reads one (relayOf) and writeTeam signs none. The floor is the highest rev this Studio has written or held for a team under
 * its lead key at that key's highest epoch, kept beside the key file; heldTeam refuses a file below it, a lower rev at
 * the same epoch or an epoch below the floor, which is an older file put back. writeTeam refuses a team handed in
 * below the floor in the same way, a kept copy included, before anything is signed or written (board 929). */
import { personName } from "./full-name.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import * as Engine from "./engine.mjs";
import { readKeyFile, unlockKey, signDocument, wrapKey, recoverySecret, ensureLeadBox, statsBoxOf, KDF, CIPHER } from "./sign.mjs";
import { RING_KIND, RING_FORMAT } from "./ring.mjs";
import { writeWhole, unreadAs, unreadOf, mayWrite, readOwn } from "./whole-write.cjs";
import { readWithin, TEAM_READ_MAX } from "./share-read.cjs";
import { jsonText as json } from "./plain-json.mjs";
import { hintOf } from "./desk-seat.mjs";
import { refuse } from "./refusal.mjs";
import { isDefaultTeamName } from "./team-default.mjs";

const HELD = new WeakSet();
const hold = t => { HELD.add(t); return t; };
const isHeld = t => !!t && typeof t === "object" && HELD.has(t);
const NOT_HELD = "this team was not taken through heldTeam or made here, so its roster is not known to be the team leader's";

/** Where a folder's team file sits. */
function teamPath(folder) {
  return path.join(path.resolve(String(folder || ".")), Engine.teamRules().V2_TEAM_FILE);
}

/** A sync client's copy of one file: the same extension, and the stem is the canonical stem plus
 *  one conflict tail. The tails are ` (1)`, ` (conflicted copy ...)`, OneDrive's `-COMPUTER`,
 *  Syncthing's `.sync-conflict-` and Drive's `_conf(n)`. A hyphen tail also matches a chosen name such as guide-v2.
 *  Two catalogs whose ids differ stay two proposals, and a team file that is not genuine is not
 *  the one read. Nothing here renames or deletes the copy. */
function conflictSiblingName(canonical, name) {
  const c = path.basename(String(canonical || ""));
  const n = path.basename(String(name || ""));
  if (!c || !n) return false;
  const cExt = path.extname(c), nExt = path.extname(n);
  if (!cExt || cExt.toLowerCase() !== nExt.toLowerCase()) return false;
  const cStem = c.slice(0, -cExt.length), nStem = n.slice(0, -nExt.length);
  if (!cStem || nStem.length <= cStem.length) return false;
  if (nStem.slice(0, cStem.length).toLowerCase() !== cStem.toLowerCase()) return false;
  const tail = nStem.slice(cStem.length);
  if (/^( \(\d+\))+$/.test(tail)) return true;
  if (/^ \(.*conflicted copy.*\)$/i.test(tail)) return true;
  if (/^-[A-Za-z0-9][A-Za-z0-9-]{0,62}$/.test(tail)) return true;
  if (/^\.sync-conflict-/.test(tail)) return true;
  if (/^(_conf\(\d+\))+$/i.test(tail)) return true;
  return false;
}

function teamRank(team) {
  if (!team || typeof team !== "object") return null;
  const rev = revOf(team);
  if (!Number.isInteger(team.epoch) || team.epoch < 1 || rev === null) return null;
  return { epoch: team.epoch, rev };
}

/* The relay a team names, {kind, rt, url}, by the pinned desk's own teamChannelOf, or null. A file that names none, or any other
   kind, is not a team file. */
function relayOf(team) {
  const c = team ? Engine.teamFileRules().teamChannelOf({ channel: team.channel }) : null;
  return c && c.kind === "relay" ? c : null;
}

/* Strictly newer: a higher epoch, or the same epoch and a higher rev. Equal is not newer. */
function teamAhead(team, cur) {
  if (!cur) return true;
  const a = teamRank(team), b = teamRank(cur);
  if (!a) return false;
  if (!b) return true;
  if (a.epoch !== b.epoch) return a.epoch > b.epoch;
  return a.rev > b.rev;
}

/** The team file in `folder`, a team's relay mirror, as the engine reads it: `team` null where there is none, it will not read or it
 *  names no relay, `problems` the engine's lines, `state` its signature against its own lead key, `at` its path. Only the canonical
 *  name is read: a copy set aside beside it is this Studio's unsent branch and never the team, as the desk reads it. A file larger
 *  than the desk's team-file cap is left unread, as the pinned shell leaves it. */
async function readTeam(folder) {
  const T = Engine.teamRules(), at = teamPath(folder);
  let text = null;
  try { text = readWithin(at, TEAM_READ_MAX).toString("utf8").replace(/^\uFEFF/, ""); }
  catch (e) { if (!e || (e.code !== "ENOENT" && e.code !== "EFBIG")) throw e; }
  const read = T.v2TeamRead(text), team = relayOf(read.team) ? read.team : null;
  const state = team ? await T.v2TeamSigState(team) : T.states.none;
  return { at, team, problems: read.problems, state, valid: state === T.states.valid };
}

/* ---- the revision's floor, beside the key file ------------------------------------------------------------------------ */
const REVS_FILE = "team-revs.json";
const REVS_KIND = "etiuda-studio-team-revs";
const own = (o, k) => !!o && typeof o === "object" && !Array.isArray(o) && Object.prototype.hasOwnProperty.call(o, k);

/** A team file's revision: absent is 0, and null where it is not a whole number from 0, by the pinned desk's teamRevOf. */
function revOf(team) {
  if (!team) return 0;
  return Engine.teamFileRules().teamRevOf(team);
}

/** Where the floors for the teams led under the key file `keyFile` are kept. */
function revsFile(keyFile) { return path.join(path.dirname(path.resolve(String(keyFile || ""))), REVS_FILE); }

/* A floor file that is not there or will not read floors nothing; one the system would not let be read carries that. */
function readRevs(keyFile) {
  try {
    const d = JSON.parse(readOwn(revsFile(keyFile), "utf8").replace(/^\uFEFF/, ""));
    if (d && d.kind === REVS_KIND && own(d, "teams") && typeof d.teams === "object" && !Array.isArray(d.teams)) return d;
  } catch (e) { return unreadAs({ format: 1, kind: REVS_KIND, teams: {} }, e); }
  return { format: 1, kind: REVS_KIND, teams: {} };
}

/** The floor kept for team `team`: {epoch, rev}, or null. */
function revFloor(keyFile, team) { return floorIn(readRevs(keyFile), team); }
/* As revFloor, of the floors `d` already read, so that what is raised or lowered is what will be written. */
function floorIn(d, team) {
  if (unreadOf(d)) throw unreadOf(d); /* a floor that cannot be read is not no floor: nothing is taken as current by it */
  const teams = d.teams, byKey = own(teams, String(team)) ? teams[String(team)] : null;
  if (!byKey) return null;
  let teamFloor = null;
  if (Number.isInteger(byKey.epoch) && byKey.epoch >= 1 && Number.isSafeInteger(byKey.rev) && byKey.rev >= 0) {
    teamFloor = { epoch: byKey.epoch, rev: byKey.rev };
  }
  let best = teamFloor ? { epoch: teamFloor.epoch, rev: teamFloor.rev } : null;
  for (const k of Object.keys(byKey)) {
    if (k === "epoch" || k === "rev") continue;
    const f = byKey[k];
    if (f && Number.isInteger(f.epoch) && f.epoch >= 1 && Number.isSafeInteger(f.rev) && f.rev >= 0) {
      if (!best || f.epoch > best.epoch || (f.epoch === best.epoch && f.rev > best.rev)) {
        best = { epoch: f.epoch, rev: f.rev };
      }
    }
  }
  return best;
}

/* The floor raised to this team file's epoch and rev: by a newer epoch, or a higher rev at its own. A file at a newer epoch
   with no rev raises the floor to that epoch at rev 0 and never deletes it, so the older epoch's file put back is still below
   it (board 931). Where no floor is kept, a floor of 0 refuses nothing and is not kept. */
function raiseRevFloor(keyFile, team) {
  const rev = revOf(team), d = readRevs(keyFile), had = floorIn(d, team.id);
  if (rev === null || (!had && !rev) || (had && (team.epoch < had.epoch || (team.epoch === had.epoch && rev <= had.rev)))) return;
  const byKey = own(d.teams, team.id) && typeof d.teams[team.id] === "object" ? d.teams[team.id] : {};
  const lead = team.lead && team.lead.public ? String(team.lead.public) : "";
  byKey.epoch = team.epoch; byKey.rev = rev; if (lead) byKey[lead] = { epoch: team.epoch, rev }; /* plant:tr2j */
  d.teams[team.id] = byKey;
  mayWrite(revsFile(keyFile), d);
  writeWhole(revsFile(keyFile), JSON.stringify(d, null, 1) + "\n");
}

/** A FORK SET THIS STUDIO'S FILE ASIDE (by ruling): the floor kept for `team` comes down to that
 *  team file's epoch and rev, the relay's that stands, so heldTeam reads it although this Studio had written a later one that never
 *  went up. The floor it replaces is kept beside it as `aside`, never lost. Nothing is written where the floor is not above it, or
 *  where `team` does not name the key in `keyFile` as its lead and verify under it. Answers whether the floor came down. */
async function forkRevFloor(keyFile, team) {
  const key = readKeyFile(keyFile), T = Engine.teamRules();
  if (!key || !team || !team.lead || team.lead.keyId !== key.keyId || team.lead.public !== key.public) return false;
  if (await T.v2TeamSigState(team) !== T.states.valid) return false;
  const rev = revOf(team), d = readRevs(keyFile), had = floorIn(d, team.id);
  if (rev === null || !had || team.epoch > had.epoch || (team.epoch === had.epoch && rev >= had.rev)) return false;
  const was = own(d.teams, team.id) && typeof d.teams[team.id] === "object" ? d.teams[team.id] : {};
  const lead = team.lead && team.lead.public ? String(team.lead.public) : "";
  const next = { epoch: team.epoch, rev, aside: (Array.isArray(was.aside) ? was.aside : []).concat([{ epoch: had.epoch, rev: had.rev }]) };
  if (lead) next[lead] = { epoch: team.epoch, rev };
  d.teams[team.id] = next;
  mayWrite(revsFile(keyFile), d);
  writeWhole(revsFile(keyFile), JSON.stringify(d, null, 1) + "\n");
  return true;
}

/** The folder's team as readTeam reads it, held, only where it names the lead key in the key file `o.key` and verifies
 *  under it, and is not below the floor kept for it; otherwise `team` is null and `reason` says why, with `older` where
 *  a lower rev at the floor's epoch, or an epoch below it, was put back. The only way a team in the mirror becomes one
 *  Studio writes. */
async function heldTeam(folder, o) {
  const opts = o || {}, key = readKeyFile(opts.key);
  if (!key) throw new Error("no signing key file at " + path.resolve(String(opts.key || "")));
  const read = await readTeam(folder), t = read.team;
  let reason = !t ? "there is no team file here that the engine reads whole"
    : !t.lead || t.lead.keyId !== key.keyId || t.lead.public !== key.public ? "this team names another team leader's key than this Studio's"
    : !read.valid ? "this team's signature does not verify under its team leader's key, so it changed after it was signed" : "";
  const rev = reason ? 0 : revOf(t), floor = reason ? null : revFloor(opts.key, t.id, t.lead.public);
  const older = !!floor && rev !== null && (t.epoch < floor.epoch || (floor.epoch === t.epoch && rev < floor.rev)); /* plant:tr2f */
  if (!reason && rev === null) reason = "this team file's rev is not a whole number from 0, so nothing in it is used";
  if (older) reason = "this team file is older than one this Studio has already seen for team " + t.id + " ("
    + (t.epoch < floor.epoch
      ? "key number " + t.epoch + ", below " + floor.epoch + " at rev " + rev
      : "rev " + rev + ", below " + floor.rev + " at key number " + t.epoch)
    + "), so it was put back and nothing in it is used";
  if (!reason) {
    try { raiseRevFloor(opts.key, t); } catch { /* a floor that cannot be written leaves the read as it was */ }
  }
  return Object.assign(read, { team: reason ? null : hold(t), reason }, older ? { older: true } : {});
}

/* A TEAM'S NAME is the pinned engine's rule (Engine.teamNameRules): the sentence each of its refusals is said in, and the name a
   held team or a kept copy carries where the rule takes it, else "". A pin before names reads every team as unnamed. */
const TEAM_NAME_SAID = {
  empty: "A team's name needs at least one letter. Nothing was changed.",
  long: "A team's name is at most {MAX} characters, and this one has {N}. Nothing was changed.",
  hidden: "A team's name cannot hold a line break or a character that does not show. Nothing was changed.",
  space: "A team's name has one space between words and none at either end. Nothing was changed.",
  marks: "A team's name has at most two accents on one letter, and none standing alone. Nothing was changed.",
  blank: "A team's name needs at least one letter or digit. Nothing was changed.",
  text: "A team's name is text. Nothing was changed."
};
function teamNameRefusal(name) {
  const N = Engine.teamNameRules(), why = N.v2TeamNameWhy(name);
  if (!why) return null;
  return refuse(TEAM_NAME_SAID[why] || TEAM_NAME_SAID.text, why === "long" ? { MAX: N.V2_TEAM_NAME_MAX, N: Array.from(name).length } : {}); /* plant:team-name-refuse */
}
function teamNameOf(team) {
  try { return team && Engine.teamNameRules().v2TeamNameWhy(team.name) === "" ? team.name : ""; } catch { return ""; }
}
/** The name the licence service is given of `team`, led by `person` (the account's full name): the one its leader gave it, or "" where it has none or
 *  only a default for that leader, which the service never holds. */
function teamNameTold(team, person) {
  const name = teamNameOf(team);
  return name && isDefaultTeamName(name, person, Engine.polishRules().plGenitive) ? "" : name; /* plant:team-name-told */
}

/** A new team for these catalogs, led by this key: the first epoch, nobody met, unsealed unless `o.sealed` and
 *  `o.exportsSealed` say otherwise. `o.id` names it where the caller kept its key under that id first. `o.name`, where given, is the
 *  team's name, refused unless the pinned engine's rule takes it; none given leaves the team unnamed. */
function newTeam(o) {
  const T = Engine.teamRules(), opts = o || {};
  const id = opts.id == null ? "t-" + crypto.randomBytes(8).toString("hex") : String(opts.id);
  if (!T.V2_TEAM_ID_RE.test(id)) throw new Error("a team id is t- and 16 lower-case hex characters");
  if (opts.name !== undefined) { const no = teamNameRefusal(opts.name); if (no) throw no; } /* plant:new-team-name */
  return hold(Object.assign({ format: T.V2_TEAM_FORMAT, kind: T.V2_TEAM_KIND, id,
                catalogs: (opts.catalogs || []).map(String),
                lead: { keyId: String(opts.lead.keyId), public: String(opts.lead.public) },
                sealed: opts.sealed === true, exportsSealed: opts.exportsSealed === true, epoch: 1, roster: [] },
                opts.name !== undefined ? { name: opts.name } : {}));
}

/** The held team named `name`, refused unless the pinned engine's rule takes it. Nothing is written. */
function withName(team, name) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  const no = teamNameRefusal(name);
  if (no) throw no;
  const out = JSON.parse(JSON.stringify(team));
  out.name = name; /* plant:with-name-field */
  return hold(out);
}

/** The held team saying `sealed`, and where it seals, listing `catalog` among its catalogs. Nothing is written. */
function withSealed(team, sealed, catalog) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  const out = JSON.parse(JSON.stringify(team));
  out.sealed = sealed === true;
  if (out.sealed && catalog != null && out.catalogs.indexOf(String(catalog)) < 0) out.catalogs.push(String(catalog));
  return hold(out);
}

/** What a catalog made from a member's desk file keeps of it (board 1015): {desk, original}, the author's desk id and the SHA-256 hex
 *  of the personal catalog's id, or null where either is not what it should be. The id itself is never kept: a personal catalog's id
 *  can carry its author's name, and every member reads the team file. */
function adoptedFromOf(from) {
  if (!from || typeof from !== "object") return null;
  const desk = String(from.desk || ""), original = String(from.original || "");
  return /^k-[0-9a-f]{16}$/.test(desk) && /^[0-9a-f]{64}$/.test(original) ? { desk, original } : null;
}

/** The held team listing `catalog` among its catalogs, and, where the team carries a ring inside its signed file, with `entry`, the lead's ring entry for that catalog, merged in as addToRing merges: an entry already there is kept,
 *  and the same key id under another public key for that catalog is refused. Nothing is written (board 962 stage 5, chooseTeam). */
function withCatalog(team, catalog, entry, adopted) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  const id = String(catalog == null ? "" : catalog);
  if (!id) throw new Error("a catalog id is needed; nothing changed");
  const out = JSON.parse(JSON.stringify(team));
  if (out.catalogs.indexOf(id) < 0) out.catalogs.push(id);
  if (ringDoc(out.ring) && entry) {
    if (String(entry.catalog) !== id || !entry.keyId || !entry.public)
      throw new Error("the ring entry must be the team leader's own for catalog " + id + "; nothing changed");
    const same = out.ring.keys.filter((k) => k && String(k.catalog) === id && k.keyId === entry.keyId);
    if (same.some((k) => k.public !== entry.public))
      throw new Error("the team's ring already holds key " + entry.keyId + " for catalog " + id + " under another public key; nothing changed");
    if (!same.length) out.ring.keys.push(JSON.parse(JSON.stringify(entry))); /* plant:with-catalog-ring */
  }
  /* The author's desk is named only to the team it is on: a catalog can go on several, and none hears of another's people. */
  const from = adoptedFromOf(adopted), ours = !!from && (out.roster || []).some((e) => e && e.desk && e.desk.id === from.desk);
  if (ours) out.adopted = (Array.isArray(out.adopted) ? out.adopted.filter((a) => !a || String(a.catalog) !== id) : []).concat([{ catalog: id, desk: from.desk, original: from.original }]); /* plant:adopted-write */
  return hold(out);
}

/** The held team no longer listing `catalog`, and, where the team carries a ring inside its signed file, with every ring entry for
 *  that catalog dropped, whatever key it names: the catalog has left the team's place, so no key is vouched for it there. A team
 *  may be left with no catalog (board 962 stage 6, 3.1). Nothing is written. */
function withoutCatalog(team, catalog) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  const id = String(catalog == null ? "" : catalog);
  if (!id) throw new Error("a catalog id is needed; nothing changed");
  const out = JSON.parse(JSON.stringify(team));
  out.catalogs = out.catalogs.filter((c) => String(c) !== id); /* plant:without-catalog */
  if (ringDoc(out.ring)) out.ring.keys = out.ring.keys.filter((k) => !(k && String(k.catalog) === id)); /* plant:without-catalog-ring */
  if (Array.isArray(out.adopted)) out.adopted = out.adopted.filter((a) => !a || String(a.catalog) !== id); /* plant:adopted-prune */
  if (Array.isArray(out.adopted) && !out.adopted.length) delete out.adopted;
  if (Array.isArray(out.authors)) out.authors = out.authors.filter((a) => !a || String(a.catalog) !== id); /* plant:without-catalog-author */
  if (Array.isArray(out.authors) && !out.authors.length) delete out.authors;
  return hold(answersListed(out));
}
/* What was answered about a catalog leaves with it. */
function answersListed(out) {
  if (Array.isArray(out.answers)) out.answers = out.answers.filter((a) => a && out.catalogs.includes(a.catalog)); /* plant:aa-listed */
  if (!Array.isArray(out.answers) || !out.answers.length) delete out.answers;
  return out;
}

/** The held team with `rows` as what its leader answered about the catalogs somebody else writes (src/authored-answers.mjs). Nothing is written. */
function withAnswers(team, rows) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  return hold(answersListed(Object.assign(JSON.parse(JSON.stringify(team)), { answers: JSON.parse(JSON.stringify(rows || [])) })));
}

/** The held team saying how its desks prove their persons (board 980, stage 3): `hint` as src/desk-seat.mjs hintOf reads one,
 *  {providers: [{id, issuer, clientId, allow}]}, signed inside the file so a desk already in learns which provider admits it; null
 *  takes it off. A hint a desk would not read is refused. Nothing is written. */
function withSignin(team, hint) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  const out = JSON.parse(JSON.stringify(team));
  if (hint == null) { delete out.signin; return hold(out); }
  const read = hintOf(hint);
  if (!read) throw new Error("a team's sign-in names one to four providers, each with its issuer, client id and the organisations it admits; nothing changed");
  out.signin = read; /* plant:s3-team-hint */
  return hold(out);
}

/* The channel a team is written with, which a desk heeds (relayOf), or a refusal. */
function channelOf(team) {
  const c = relayOf(team);
  if (c) return c;
  throw new Error("a team's channel is named by the team's id on the server and an https address; nothing was written");
}
const ringDoc = g => !!g && typeof g === "object" && !Array.isArray(g) && g.kind === RING_KIND && +g.format === RING_FORMAT
  && Array.isArray(g.keys);

/** AN EDIT MADE AGAIN ON THE FILE THAT STANDS. Two computers of one leader changed the team file at once and one file was passed over:
 *  `base` the file both held, `lost` the one passed over, `team` the held one that stands. {team, both}: `team` with every change `lost`
 *  made since `base`, or null where there is none to make; `both` each thing the two changed differently, {what, lost, id of a member}, where what stands
 *  is left. A desk let in goes back only while the key number is `base`'s: past it someone was taken off, and that may be the desk.
 *  Removals are the shell's own waiting list, never this. Nothing is written. */
function editsAgain(base, lost, team) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  const canon = Engine.relayRules().channel.canon, same = (a, b) => canon(a === undefined ? null : a) === canon(b === undefined ? null : b);
  const out = JSON.parse(JSON.stringify(team)), both = [], copy = (v) => JSON.parse(JSON.stringify(v));
  if (!base || !lost || [base, lost].some((t) => t.id !== team.id || !t.lead || t.lead.public !== team.lead.public)) return { team: null, both };
  for (const what of ["name", "sealed", "exportsSealed", "sharing", "signin"]) {
    if (same(lost[what], base[what]) || same(lost[what], team[what])) continue;
    if (!same(team[what], base[what])) { both.push({ what, lost: what === "name" ? String(lost.name || "") : "" }); continue; } /* plant:edit-both */
    if (lost[what] === undefined) delete out[what]; else out[what] = copy(lost[what]);
  }
  /* Lists, entry by entry: what `lost` added is added, and what it took off is taken off. */
  const list = (of, key) => {
    const at = (t) => new Map((of(t) || []).map((x) => [key(x), x])), b = at(base), l = at(lost), now = at(out);
    return Array.from(now.values()).filter((x) => l.has(key(x)) || !b.has(key(x))).concat(Array.from(l.values()).filter((x) => !b.has(key(x)) && !now.has(key(x))).map(copy));
  };
  out.catalogs = list((t) => t.catalogs, String); /* plant:edit-catalogs */
  const listed = (x) => out.catalogs.indexOf(String(x.catalog)) >= 0;
  if (ringDoc(out.ring)) out.ring.keys = list((t) => t.ring && t.ring.keys, (k) => [k.catalog, k.keyId, k.public].join(" ")).filter(listed);
  const adopted = list((t) => t.adopted, (a) => String(a.catalog)).filter(listed);
  if (adopted.length) out.adopted = adopted; else delete out.adopted;
  out.answers = list((t) => t.answers, (a) => [a.catalog, a.f, a.o, a.n].join(" ")); /* plant:aa-edit-again */
  answersListed(out);
  /* A member's name, which each computer fills in by itself, is nobody's edit: the standing one holds, and one side's alone is kept. */
  const idOf = (e) => e.desk.id, bare = (e) => Object.assign({}, e, { wrap: undefined }), find = (t, id) => (t.roster || []).find((e) => idOf(e) === id);
  for (let e of lost.roster || []) {
    let was = find(base, idOf(e)); const i = out.roster.findIndex((x) => idOf(x) === idOf(e)); let now = out.roster[i];
    if (!was && !now && team.epoch === base.epoch && lost.epoch === base.epoch) out.roster.push(copy(e)); /* plant:edit-desk */
    if (was && now) {
      const name = same(now.name, was.name) ? e.name : now.name, as = (x) => Object.assign({}, x, { name });
      if (!same(now.name, name)) out.roster[i] = copy(as(now));
      e = as(e); was = as(was); now = as(now);
    }
    if (!was || !now || same(bare(e), bare(was)) || same(bare(e), bare(now))) continue;
    if (!same(bare(now), bare(was)) || e.desk.box !== now.desk.box) both.push({ what: "member", lost: "", id: idOf(e) });
    else out.roster[i] = Object.assign(copy(e), now.wrap ? { wrap: now.wrap } : {});
  }
  return { team: same(out, team) ? null : hold(out), both };
}

/** The held team on `channel`, {kind: "relay", rt, url}, with `ring`, a ring document, inside the signed file, where the desks read
 *  it and no ring beside it; where none is given the team's own is kept. Nothing is written. */
function withChannel(team, channel, ring) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  const out = JSON.parse(JSON.stringify(team));
  out.channel = channelOf({ channel: channel == null ? undefined : JSON.parse(JSON.stringify(channel)) });
  const g = ring === undefined ? out.ring : ring;
  if (!ringDoc(g)) throw new Error("a team on the server carries its ring inside the signed file, and no ring was given; nothing changed");
  out.ring = JSON.parse(JSON.stringify(g));
  return hold(out);
}

/** The held team saying whether a desk's Export of its sealed catalog stays sealed (23b-B). Nothing is written. */
function withExportsSealed(team, sealed) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  const out = JSON.parse(JSON.stringify(team));
  out.exportsSealed = sealed === true;
  return hold(out);
}

/** The held team saying whether the desks may share a card with a named teammate (board 1013, piece 6). Off is written as
 *  `sharing: "off"`; on is the field absent, so a team file published before this switch reads on and its bytes do not change.
 *  Nothing is written. */
function withSharing(team, on) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  const out = JSON.parse(JSON.stringify(team));
  if (on === true) delete out.sharing;
  else out.sharing = "off"; /* plant:sharing-field */
  return hold(out);
}

/** A team document this Studio kept, held where it names the lead key in the key file `o.key` and verifies under it, as
 *  heldTeam takes one from the mirror; otherwise `team` is null and `reason` says why. */
async function heldCopy(doc, o) {
  const opts = o || {}, key = readKeyFile(opts.key), T = Engine.teamRules();
  if (!key) throw new Error("no signing key file at " + path.resolve(String(opts.key || "")));
  const read = T.v2TeamRead(doc == null ? null : JSON.stringify(doc)), t = read.team;
  const reason = !relayOf(t) ? "this copy is not a team file the engine reads whole"
    : !t.lead || t.lead.keyId !== key.keyId || t.lead.public !== key.public ? "this copy names another lead key than this Studio's"
    : await T.v2TeamSigState(t) !== T.states.valid ? "this copy's signature does not verify under its lead key" : "";
  return { team: reason ? null : hold(t), reason };
}

/** The team with this desk on its roster under `name`, or renamed where it is there already. Its
 *  block is the desk's own, as its genuine file carries it. An empty name leaves the desk's own.
 *  A desk already there keeps its key and box: another one is refused, and changes only through admit. */
function withDesk(team, desk, name) {
  return placeDesk(team, desk, name, false);
}

/** The held team without desk `id` on its roster, at the same key number: for a desk whose yes the relay refused because the desk
 *  had taken its request back there (E4 of relay-life-h345), which was never enrolled and so is not removed, and no key moves.
 *  A desk not on the roster leaves the team as it is. Nothing is written. */
function withoutDesk(team, id) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  const out = JSON.parse(JSON.stringify(team));
  out.roster = (out.roster || []).filter(e => !(e && e.desk && e.desk.id === String(id)));
  return hold(out);
}

/** The held team with `rows` as the permissions of its catalogs' authors (src/authored.mjs), none left where empty, and each of `catalogs` among
 *  those it has. Nothing is written. */
function withAuthors(team, rows, catalogs) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  const out = JSON.parse(JSON.stringify(team));
  if (rows.length) out.authors = rows; else delete out.authors;
  for (const c of catalogs || []) if (!out.catalogs.includes(c)) out.catalogs.push(c);
  return hold(out);
}

/** The held team with handover step `step` appended and lead set to `newLead`. `same`: the licence service names this very person as the team's leader
 *  still, so what they answered stands. Nothing is written. */
function withHandover(team, step, newLead, same) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  const out = JSON.parse(JSON.stringify(team));
  const list = Array.isArray(out.handover) ? out.handover.slice() : [];

  /* Refuse handover to a key already in the chain and bound chain to HANDOVER_STEPS (8) */
  /* plant:handover-cycle-bound */
  if (true) {
    if (list.length >= 8) {
      throw new Error("This team has been handed to a new key 8 times, the most a team can be. A further key leads a new team: on the Team page, Start a new team here. Nothing was changed.");
    }
    /* A step is from the lead the team names now, key id and public both, so every link of the chain names its giver and the
       cycle check below sees every key the team has had. */
    const from = step && step.from, cur = team.lead || {};
    if (!from || typeof from !== "object" || !cur.keyId || !cur.public || from.keyId !== cur.keyId || from.public !== cur.public) {
      throw new Error("a handover step is from the team's current leader, and this one is not; nothing was changed");
    }
    const toPub = step && step.to && step.to.public;
    const initialLeadPub = (team.lead && team.lead.public) || (list[0] && list[0].from && list[0].from.public);
    const seenPubs = new Set();
    if (initialLeadPub) seenPubs.add(initialLeadPub);
    for (const s of list) {
      if (s && s.from && s.from.public) seenPubs.add(s.from.public);
      if (s && s.to && s.to.public) seenPubs.add(s.to.public);
    }
    if (toPub && seenPubs.has(toPub)) {
      throw new Error("This signing key has led the team before, so the team cannot be handed to it again. Nothing was changed.");
    }
  }

  out.handover = list.concat([step]);
  /* A permission to write a catalog here is the leader's who signed it, and the new one is asked afresh. */
  delete out.authors; /* plant:au-handover */
  /* What the leader before answered is not a new one's word: every change and flag waits before them afresh. The same person's stands under their new
     key, each change named by the key it was named under until a computer of theirs names it again (src/authored-answers.mjs). */
  if (same === true && Array.isArray(out.answers)) out.answers = out.answers.map((a) => (a && a.n && !a.k ? Object.assign({}, a, { k: team.lead.keyId }) : a)); /* plant:aa-same */
  else delete out.answers; /* plant:aa-handover */
  out.lead = Object.assign({}, newLead);
  return hold(out);
}

/* WHAT A MEMBER SAYS IT IS (board 885): a label carried from its own signed request onto the roster, granting nothing.
   Desks and Studios join by the same doors, and any other word is not carried. */
const KINDS = ["desk", "studio"];

/** The held team with each desk in `names` ({desk id: its person's full name}) under that name on its roster, or null where nothing changes.
 *  `fill` names only a desk that has no name there yet. A desk not on the roster is passed over, so a person taken off takes the name along. */
function withFullNames(team, names, fill) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing changed");
  const out = JSON.parse(JSON.stringify(team)), by = names && typeof names === "object" ? names : {};
  let moved = false;
  for (const e of out.roster || []) {
    const id = e && e.desk ? String(e.desk.id) : "", name = Object.prototype.hasOwnProperty.call(by, id) ? personName(by[id]) : "";
    if (!name || e.name === name || (fill && personName(e.name))) continue;
    e.name = name; moved = true;
  }
  return moved ? hold(out) : null;
}

function placeDesk(team, desk, name, rekey) {
  const out = JSON.parse(JSON.stringify(team));
  const block = { id: String(desk.id), key: String(desk.key), box: String(desk.box) };
  if (personName(desk.name)) block.name = desk.name;
  if (typeof desk.kind === "string" && KINDS.indexOf(desk.kind) >= 0) block.kind = desk.kind;
  const entry = { desk: block };
  if (String(name || "").trim()) entry.name = String(name).trim();
  const i = out.roster.findIndex(e => e && e.desk && e.desk.id === block.id);
  if (i >= 0 && !rekey && (out.roster[i].desk.key !== block.key || out.roster[i].desk.box !== block.box))
    throw new Error("desk " + block.id + " is on the roster with another key or box, which changes only by admitting"
      + " the desk's own file; nothing changed");
  if (i < 0) out.roster.push(entry); else out.roster[i] = Object.assign({}, out.roster[i], entry);
  return isHeld(team) ? hold(out) : out;
}

/** The held team with this desk admitted: on the roster as withDesk puts it, its entry carrying `teamKey` wrapped to its
 *  box for the team's epoch. `doc` is the desk's own file or join request as read from `desks/<folder>/`, and it must be
 *  genuine there by the pinned engine's deskFileGenuine, whose signature covers the box. Nothing is written. */
function admit(team, doc, folder, teamKey) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing was wrapped");
  const b = doc && doc.desk;
  if (!Engine.deskRules().deskFileGenuine(doc, String(folder == null ? "" : folder)) || !/^[0-9a-f]{64}$/.test(String(b.box)))
    throw new Error("a desk is admitted by its own file, genuine in its own folder by the engine's desk rule, box"
      + " included; nothing was wrapped");
  const out = placeDesk(team, b, "", true);
  const e = out.roster.find(x => x && x.desk && x.desk.id === b.id);
  e.wrap = Engine.hpkeRules().wrapTeamKey(teamKey, b.box, out.id, out.epoch, b.id);
  return out;
}

/** The held team with a desk admitted by its own request to join this team, as src/join.mjs takes one once the lead has
 *  typed its code: genuine in its own folder by the pinned engine's joinGenuine, and revealed. Nothing is written. */
function admitRequest(team, request, folder, teamKey) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing was wrapped");
  const b = request && request.desk;
  if (!Engine.joinRules().joinGenuine(request, String(folder == null ? "" : folder)) || request.team !== team.id
    || request.reveal === undefined)
    throw new Error("a desk is admitted here by its own request to join this team, genuine in its own folder and revealed;"
      + " nothing was wrapped");
  const out = placeDesk(team, b, "", true);
  const e = out.roster.find(x => x && x.desk && x.desk.id === b.id);
  e.wrap = Engine.hpkeRules().wrapTeamKey(teamKey, b.box, out.id, out.epoch, b.id);
  return out;
}

/** The held team with a desk admitted by its own request to join this team with no code (board 885, S2): genuine in its
 *  own folder by the pinned engine's joinGenuine, the lead's auto-admit having been checked by the caller (src/join.mjs).
 *  `how` labels the entry, which grants nothing: {door: "auto"}. Nothing is written. */
function admitAsked(team, request, folder, teamKey, how) {
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing was wrapped");
  const b = request && request.desk, o = how || {};
  if (o.door !== "auto") throw new Error("a desk is let in with no code only by the lead's auto-admit; nothing was wrapped");
  if (!Engine.joinRules().joinGenuine(request, String(folder == null ? "" : folder)) || request.team !== team.id)
    throw new Error("a desk is admitted here by its own request to join this team, genuine in its own folder; nothing was wrapped");
  const out = placeDesk(team, b, "", true);
  const e = out.roster.find(x => x && x.desk && x.desk.id === b.id);
  e.wrap = Engine.hpkeRules().wrapTeamKey(teamKey, b.box, out.id, out.epoch, b.id);
  e.door = o.door;
  delete e.invite;
  if (o.asked && typeof o.asked === "object" && typeof o.asked.id === "string") {
    e.asked = { id: String(o.asked.id), epoch: Number(o.asked.epoch || 1), counter: Number(o.asked.counter || 0) };
  }
  return out;
}

/** The next epoch with `o.remove` (a desk id or a list) off the roster: a fresh team key, wrapped again for each admitted
 *  desk that remains, and the recovery copy, where the team keeps one, under the signing key `o.secret` opens (or `o.recoveryPassphrase`).
 *  `o.teamKey`, 32 bytes, is used where the caller has already kept the new key; otherwise a new one is made. Returns {team,
 *  teamKey} and writes nothing. The wraps go to the roster the team names, so only a team signed by the key this
 *  Studio holds (`o.key`, the key file) is taken: one that verifies under a lead key it names itself is refused. */
async function newEpoch(team, o) {
  const opts = o || {}, T = Engine.teamRules(), W = Engine.hpkeRules();
  const held = readKeyFile(opts.key);
  if (!held) throw new Error("no signing key file at " + path.resolve(String(opts.key || "")));
  const ours = !!team && !!team.lead && team.lead.keyId === held.keyId && team.lead.public === held.public;
  if (!ours || await T.v2TeamSigState(team) !== T.states.valid)
    throw new Error("a new team key is made only for a team file signed by this Studio's own key; nothing was wrapped");
  const gone = [].concat(opts.remove == null ? [] : opts.remove).map(String);
  gone.forEach(id => {
    if (!team.roster.some(e => e && e.desk && e.desk.id === id)) throw new Error("desk " + id + " is not on the roster; nothing changed");
  });
  const again = opts.recoveryPassphrase || (opts.secret ? recoveryOf(opts.key, opts.secret) : "");
  if (team.recovery !== undefined && !again)
    throw new Error("this team keeps a recovery copy, which a new team key wraps again under the signing key; nothing changed");
  let teamKey;
  if (opts.teamKey != null) {
    teamKey = Buffer.from(opts.teamKey);
    if (teamKey.length !== 32) throw new Error("a team key is 32 bytes; nothing was wrapped");
  } else teamKey = crypto.randomBytes(32);
  let out = JSON.parse(JSON.stringify(team));
  delete out.sig;
  delete out.recovery;
  out.epoch = team.epoch + 1;
  out.roster = out.roster.filter(e => gone.indexOf(e.desk.id) < 0).map(e => e.wrap === undefined ? e
    : Object.assign({}, e, { wrap: W.wrapTeamKey(teamKey, e.desk.box, out.id, out.epoch, e.desk.id) }));
  if (team.recovery !== undefined) out = withRecovery(out, teamKey, again);
  return { team: hold(out), teamKey };
}

/** The secret the lead's recovery copy is wrapped under: derived from the signing key in `keyFile`, opened by `secret`
 *  (src/sign.mjs recoverySecret), so the key's backup copy is the team's too. Throws where the key does not open. */
function recoveryOf(keyFile, secret) {
  const read = readKeyFile(keyFile);
  if (!read) throw new Error("no signing key file at " + path.resolve(String(keyFile || "")));
  return recoverySecret(unlockKey(read, secret));
}

/* The recovery copy's associated data: a copy moved into another team or epoch does not open. */
function recoveryAad(team) {
  return Buffer.from("etiuda-team-recovery\n" + team.id + "\n" + team.epoch, "utf8");
}

/** The team with the lead's recovery copy of `teamKey` under `passphrase`, by the scrypt and AES-256-GCM wrap of
 *  Studio's signing key (sign.mjs wrapKey). The passphrase is not kept. */
function withRecovery(team, teamKey, passphrase) {
  if (!Buffer.isBuffer(teamKey) || teamKey.length !== 32) throw new Error("a team key is 32 bytes");
  if (!String(passphrase == null ? "" : passphrase)) throw new Error("the recovery copy needs the team leader's passphrase");
  const out = JSON.parse(JSON.stringify(team)), salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv(CIPHER, wrapKey(passphrase, salt), iv);
  c.setAAD(recoveryAad(out));
  const ct = Buffer.concat([c.update(teamKey), c.final(), c.getAuthTag()]);
  out.recovery = { epoch: out.epoch, kdf: KDF.kdf, N: KDF.N, r: KDF.r, p: KDF.p, cipher: CIPHER,
                   salt: salt.toString("hex"), iv: iv.toString("hex"), ct: ct.toString("hex") };
  return isHeld(team) ? hold(out) : out;
}

/** The team key from the lead's recovery copy, or null: a wrong passphrase, another team or epoch, or no copy. */
function openRecovery(team, passphrase) {
  try {
    const rc = team && team.recovery;
    if (!rc || rc.epoch !== team.epoch || rc.kdf !== KDF.kdf || rc.cipher !== CIPHER
      || rc.N !== KDF.N || rc.r !== KDF.r || rc.p !== KDF.p) return null;
    const ct = Buffer.from(String(rc.ct), "hex");
    if (ct.length !== 48) return null;
    const d = crypto.createDecipheriv(CIPHER, wrapKey(String(passphrase == null ? "" : passphrase), Buffer.from(String(rc.salt), "hex")),
      Buffer.from(String(rc.iv), "hex"), { authTagLength: 16 });
    d.setAAD(recoveryAad(team));
    d.setAuthTag(ct.subarray(32));
    return Buffer.concat([d.update(ct.subarray(0, 32)), d.final()]);
  } catch { return null; }
}

/** Sign the held team with the lead's key and write it beside the catalogs, by replacement. A key
 *  that is not the team's lead is refused before anything is written, and so are a team that is not
 *  held, a team below the floor kept for it (the refusal carries `older: true`) and a file the engine's own reader would not
 *  read whole. */
async function writeTeam(folder, team, o) {
  const opts = o || {}, T = Engine.teamRules();
  const read = readKeyFile(opts.key);
  if (!read) throw new Error("no signing key file at " + path.resolve(String(opts.key || "")));
  if (!team || !team.lead || read.keyId !== team.lead.keyId || read.public !== team.lead.public)
    throw new Error("the team file is the team leader's, and this key is not the one it names; nothing was written");
  if (!isHeld(team)) throw new Error(NOT_HELD + "; nothing was written");
  /* THE FLOOR HOLDS FOR EVERY TEAM HANDED IN, WHEREVER IT CAME FROM (board 929): heldTeam guards the mirror's file, but a team
     this Studio kept and put back where the mirror's file has gone never passed it, and was signed again at its older epoch
     under a fresh rev, listing a desk removed since. A team below the floor kept for it, an epoch below the floor's or a rev
     below it at the floor's epoch, is refused before anything is signed or written, with `older` set for the caller to say.
     A team at the floor's rev is the one this Studio last wrote or held, and signs the next rev as ever. */
  /* A TEAM HANDED IN BEHIND THE FILE IT WOULD REPLACE IS STALE (board 962 stage 5, the backstop of the team lock): where the file
     at the folder is this team's, under this lead, genuine, and at a higher epoch or rev than the team handed in, another writer
     moved it on since the caller read it, and signing the caller's copy would undo that writer's change under a fresh rev. So it
     is refused before the floor is asked, with `stale` set and nothing written, and the caller reads the file again. A writer
     outside the lock is what this catches: another computer of the lead, or a sync landing the relay's newer file. */
  if (landing && landing.at !== "last") { const land = landing.fn; landing = null; await land(folder); }
  /* The bytes the check below judges, taken in the same turn as readTeam takes them, or `o.was`, the bytes the caller read its team
     from: the write replaces only these. */
  const seen = Buffer.isBuffer(opts.was) ? opts.was : bytesHere(teamPath(folder));
  let there = null;
  try { const r = await readTeam(folder); if (r.team && r.valid && r.team.id === team.id && r.team.lead && r.team.lead.public === team.lead.public) there = r.team; }
  catch (e) {
    /* A file that is there and will not be read may be newer: it is not written over. */
    throw Object.assign(new Error("the team file at " + path.resolve(String(folder || ".")) + " could not be read ("
      + String(e && e.code || e && e.message || e) + "), so it was not written over; nothing was written"), { unreadable: true });
  }
  if (there && teamRank(team) && teamAhead(there, team)) /* plant:stale-team */
    throw Object.assign(new Error("the team file at " + path.resolve(String(folder || ".")) + " moved on since it was read (rev " + revOf(there)
      + " at key number " + there.epoch + "), so this older copy was not signed; nothing was written"), { stale: true });
  /* An epoch move keeps the rev it was read at: a file at a lower epoch with a higher rev was written since that read. */
  const rt = teamRank(team), rthere = there && teamRank(there);
  if (rt && rthere && rthere.epoch < rt.epoch && rthere.rev > rt.rev) throw staleSince(folder); /* plant:stale-team-epoch */
  /* A file changed since the caller's read is another writer's, said as stale before the floor is asked, so the caller reads again. */
  if (!sameBytes(bytesHere(teamPath(folder)), seen)) throw staleSince(folder); /* plant:stale-team-early */
  const floor = revFloor(opts.key, team.id, team.lead.public), had = revOf(team);
  if (floor && (team.epoch < floor.epoch || (had !== null && team.epoch === floor.epoch && had < floor.rev))) /* plant:tr2i */
    throw Object.assign(new Error("this team is older than one this Studio has already seen for team " + team.id + " ("
      + (team.epoch < floor.epoch ? "key number " + team.epoch + ", below " + floor.epoch : "rev " + had + ", below " + floor.rev
        + " at key number " + team.epoch) + "); nothing was written"), { older: true });
  const open = unlockKey(read, opts.passphrase);
  /* The lead's box is written on every team file this Studio signs, and on no other field. An existing team
     gains it at the next write. A box that does not open throws here, before either file is replaced. */
  const box = ensureLeadBox(read, open);
  const doc = JSON.parse(JSON.stringify(team));
  delete doc.sig;
  doc.lead = Object.assign({}, doc.lead, { box: box.public }); /* plant:txsl-891sa */
  /* The statistics box follows the signing key, so a team handed on names the new key's (src/sign.mjs statsBoxOf). */
  /* plant:stats-box-named */
  doc.lead.stats = statsBoxOf(open).public;
  doc.channel = channelOf(doc);
  if (!ringDoc(doc.ring)) throw new Error("a team on the server carries its ring inside the signed file, and this one has none; nothing was written");
  doc.rev = await nextRev(folder, doc, opts.key);
  const signed = await signDocument(doc, { privateKey: open.privateKey, keyId: open.keyId });
  const back = T.v2TeamRead(JSON.stringify(signed));
  if (!back.team || back.problems.length || await T.v2TeamSigState(back.team) !== T.states.valid)
    throw new Error("the engine does not read this team file whole, so nothing was written: "
      + JSON.stringify(back.problems));
  /* No desk and no Studio reads a team file over this, so one is never written: what stands goes on being read. */
  if (Buffer.byteLength(json(signed)) > TEAM_READ_MAX) throw refuse("The team's file has grown past {N} MB, more than Etiuda reads, so this change was not saved.", { N: TEAM_READ_MAX / (1024 * 1024) }); /* plant:team-too-large */
  const at = teamPath(folder);
  if (landing && landing.at === "last") { const land = landing.fn; landing = null; await land(folder); }
  /* ANOTHER WRITER LANDED ACROSS AN AWAIT ABOVE (a sync taking the relay's newer file in): signing over it would undo that change
     under a fresh rev, or fork the team at the same rev. Nothing awaits between this read and the write, which closes the gap inside
     one Studio only: the team lock (the shell's teamAct) is one process's, and the relay's sync takes none, so another Studio on the
     same folder can still land between them. What keeps both changes is the caller's fresh read and second try on `stale`. */
  if (!sameBytes(bytesHere(at), seen)) /* plant:stale-team-landed */
    throw staleSince(folder);
  writeWhole(at, json(signed));
  try { raiseRevFloor(opts.key, signed); } catch { /* the file is written; heldTeam raises the floor at its next read */ }
  return { at, team: hold(signed) };
}

/* A gate's hook only, never set by the shell: `fn(folder)` runs once in the next writeTeam, standing for another writer whose newer
   file lands after the caller read the team: at its start, or with `at` "last" after its signing, just before its last look. */
let landing = null;
function landBeforeNextWrite(fn, at) { landing = typeof fn === "function" ? { fn, at: at === "last" ? "last" : "start" } : null; }

/* The team file's bytes as they stand, null where there is none, or "unread". */
function bytesHere(at) {
  try { return fs.readFileSync(at); } catch (e) { return e && e.code === "ENOENT" ? null : "unread"; }
}
function staleSince(folder) {
  return Object.assign(new Error("the team file at " + path.resolve(String(folder || ".")) + " moved on since it was read, so this copy was not signed over it; nothing was written"), { stale: true });
}
function sameBytes(a, b) {
  return Buffer.isBuffer(a) && Buffer.isBuffer(b) ? a.equals(b) : a === b && a !== "unread";
}

/* One higher than the team file at the folder where it is this team's under this lead key, than the team handed in, and
   than the floor kept for it. A file written before revisions counts as 0. */
async function nextRev(folder, team, keyFile) {
  let there = 0;
  try {
    const read = await readTeam(folder), t = read.team;
    if (t && read.valid && t.id === team.id && t.lead && t.lead.public === team.lead.public) there = revOf(t) || 0;
  } catch (e) {
    throw Object.assign(new Error("the team file at " + path.resolve(String(folder || ".")) + " could not be read ("
      + String(e && e.code || e && e.message || e) + "), so it was not written over; nothing was written"), { unreadable: true });
  }
  const floor = revFloor(keyFile, team.id, team.lead.public);
  const rev = Math.max(revOf(team) || 0, there, floor ? floor.rev : 0) + 1;
  if (!Number.isSafeInteger(rev)) throw new Error("this team's rev has no next number; nothing was written");
  return rev;
}

/** The name the lead gave this desk, or null. */
function rosterName(team, deskId) {
  const e = ((team && team.roster) || []).find(x => x && (
    (x.desk && x.desk.id === String(deskId)) || (x.id === String(deskId))
  ));
  if (!e) return null;
  if (typeof e.rosterName === "string" && e.rosterName.trim()) return e.rosterName.trim();
  if (e.desk && typeof e.name === "string" && e.name.trim()) return e.name.trim();
  return null;
}

export { teamPath, readTeam, heldTeam, heldCopy, newTeam, withName, teamNameOf, teamNameTold, TEAM_NAME_SAID, withSealed, withCatalog, withoutCatalog, withExportsSealed, withSharing, withSignin, editsAgain, withChannel, relayOf, withDesk, withFullNames, withoutDesk, withAuthors, withAnswers, withHandover, admit, admitRequest, admitAsked, newEpoch, withRecovery, openRecovery, recoveryOf,
  writeTeam, landBeforeNextWrite, rosterName, revsFile, revFloor, raiseRevFloor, forkRevFloor, conflictSiblingName };
