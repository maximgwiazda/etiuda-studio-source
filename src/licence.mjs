/* THE LICENCE THE SERVICE ANSWERS, THE ROOT, THE REVOKED KEYS AND THE CLOCK (board 745): SPEC 3.8 AND 5.4, BY RULING.
 *
 *     import { verifyLicence, viaHolds, clockFor, createTestLicence, createTestDelegation, createTestTrialLicence, contextFor,
 *              packagedAt, releasedIn, trustedKeyNow,
 *              revocationsHold, readRevocations, laterRevocations, revokedFileFor, revokedCopyFor, keptRevocations, createTestRevocations,
 *              LICENCE_KIND, LICENCE_FORMAT, DEVICES_PER_SEAT, TRIAL_DAYS, TRIAL_KIND, TRIAL_FORMAT,
 *              REVOCATIONS_KIND, REVOKED_FILE, PACKAGED,
 *              seenNow, seenFrom, onSeen, seenSign, seenHolds } from "./src/licence.mjs";
 *
 * SIGN-IN IS THE ONLY WAY TO HOLD A SEAT, and Studio works on its own seat certificate alone (the shell's worksNow). A
 * licence is a document the service sends in its answer: it is judged here, what it says is kept for the cover
 * (src/licence-client.mjs keepWho), and it is written to no file. No licence is read from a disk.
 *
 * THE COUNT IS THE EULA'S: a seat is one named person, up to three devices they work on. The licence
 * states how many seats and names nobody. The three is a term of the EULA rather than a field, so a licence cannot say four.
 *
 * THE ROOT CERTIFIES THE KEY THAT SIGNS A LICENCE. A licence is accepted only when it carries, in `via`, a delegation the
 * root signed that certifies for "licence" the key which signed the licence, and the licence was issued inside the
 * delegation's window. `via` is inside the licence's own signature, and the window is read from the licence's
 * `issued` day and never from today, so a licence keeps working after its delegation ends.
 *
 * A KEY THE ROOT REVOKED SIGNS NOTHING STUDIO ACCEPTS.
 * A leaked service key could sign licences back-dated into its delegation's window, so the root, offline, signs a list of
 * revoked service keys ("etiuda-revocations": a serial and the keys' public halves), which reaches Studio by the quiet check
 * and is kept in Studio's own folder (REVOKED_FILE). A licence or a seat certificate whose `via` names a key on the list is
 * refused. The kept list never goes back: a newer one is taken
 * only when its serial is higher and it still names every key the kept one names (laterRevocations), so a service, or the
 * network, handing an older list or a shorter one takes nothing off it. The service signs again with its new key at the next
 * check, so a customer's licence comes back by itself.
 *
 * A TRIAL IS A SIGNED LICENCE TOO (by ruling). The licence service signs it at a sign-in in its own kind, TRIAL_KIND, with
 * `ends`, the trial's end in milliseconds, inside its signature.
 *
 * THE CLOCK A SEAT CERTIFICATE IS READ BY CANNOT BE SET BACK PAST WHAT THIS COPY HAS ALREADY SEEN (clockFor): the latest of
 * this computer's clock, the start of the certificate's `issued` day, which has certainly come, and the newest time this
 * computer has seen, which never moves back. No archive folder's name is read as a day. A time
 * seen ahead, by a clock once carried forward, is righted by the next certificate the service issues (a later `issued`),
 * as the desk's own clock is.
 *
 * WHAT THIS COMPUTER HAS SEEN, kept: the newest revoked keys' list, never losing a key, and that newest time. The shell
 * keeps it across a restart (seenNow, seenFrom, onSeen), its digest sealed by the system's keyring (seenDigest; seenSign and
 * seenHolds mark one by a key instead, for a caller that holds one open). A snapshot whose
 * seal does not hold is not taken. Nothing here connects: any call is the shell's, through src/wire.cjs. */
import fs from "node:fs";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { verifySignature, signDocument, delegationRules } from "./sign.mjs";
import { createRequire } from "node:module";
/* As the other reads ask again. A copy of this module alone, as legs plant one, reads once. */
const { readOwn } = (() => { try { return createRequire(import.meta.url)("./whole-write.cjs"); } catch { return { readOwn: (at, enc) => fs.readFileSync(at, enc) }; } })();
/* The sign-in lab (src/signin-lab.cjs). A copy of this module alone, as legs plant one, has no lab beside it, and reads as today. */
const signinLab = (() => { try { return createRequire(import.meta.url)("./signin-lab.cjs"); } catch { return { lab: null }; } })();

const LICENCE_KIND = "etiuda-studio-license";
/* THE TRIAL'S LICENCE: its own kind and its own format, read only by a copy that knows it ends. */
const TRIAL_KIND = "etiuda-studio-trial-license";
const TRIAL_FORMAT = 1;
/* The one format a licence is written and read in. */
const LICENCE_FORMAT = 3;
const DEVICES_PER_SEAT = 3;
const TRIAL_DAYS = 14;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

/* THE VENDOR ROOT PUBLIC KEY IS EMBEDDED IN STUDIO; PRIVATE KEY LIVES OFFLINE (spec 5.4).
 * Its public half is the line below as 64 hex (board 742)
 * characters: keyId `etiuda-root`. The code compares no key ids, only this
 * public half against a licence's signature, so the keyId is named here and not carried in the value.
 * A copy with no key at all still reads a genuine licence as `nokey`, its own fault, and says so.
 */
const EMBEDDED_VENDOR_ROOT_KEY = "f78558260ad75c094052f936326a63bffb1a581ac8b91d898ae1fd01b61127ee";

/* PACKAGED IS WHERE THIS MODULE WAS LOADED FROM, not a flag anybody passes. electron-builder
   packs src/ into app.asar (asar: true), so a module running out of an installed copy has
   app.asar in its own path and one running out of a checkout does not. A caller cannot claim
   either, which is the point: in a packaged build nothing injected is honoured (finding 31). */
const HERE = path.dirname(fileURLToPath(import.meta.url));
function packagedAt(dir) { return /[\\/]app\.asar([\\/]|$)/i.test(String(dir || "")); }
const PACKAGED = packagedAt(HERE);

/** The `released` date a package.json carries, or null. electron-builder.js writes it into the
 *  packaged copy only, so a checkout's own package.json has none. */
function releasedIn(file) {
  try {
    const v = JSON.parse(fs.readFileSync(String(file), "utf8").replace(/^\uFEFF/, "")).released;
    return DATE.test(String(v || "")) ? String(v) : null;
  } catch { return null; }
}
const OWN_RELEASE = releasedIn(path.join(HERE, "..", "package.json"));

const dateOr = v => (v != null && DATE.test(String(v)) ? String(v) : null);

/**
 * The key a licence is checked against and the release date of the running build.
 * A development tree takes either from a caller or from STUDIO_VENDOR_KEY and STUDIO_RELEASED,
 * which is how the gates stand a root of their own; a packaged build takes the embedded key and the date
 * it was packaged with, and nothing else. `lab`, the sign-in lab a development Studio took from
 * ETIUDA_SIGNIN_LAB (src/signin-lab.cjs, null installed), puts its root in place of the key a caller does not name.
 */
function contextFor(opts, env, packaged, ownRelease, lab) {
  const o = opts || {}, e = env || {};
  if (packaged) return { packaged: true, trustedKey: EMBEDDED_VENDOR_ROOT_KEY,
                         released: dateOr(ownRelease) };
  return {
    packaged: false,
    trustedKey: o.trustedKey || (lab && lab.root) || e.STUDIO_VENDOR_KEY || EMBEDDED_VENDOR_ROOT_KEY,
    released: dateOr(o.released) || dateOr(e.STUDIO_RELEASED) || dateOr(ownRelease),
  };
}
const contextOf = opts => contextFor(opts, process.env, PACKAGED, OWN_RELEASE, signinLab.lab);
/** The root's public half this copy checks a licence and a revoked keys' list against: the embedded one when packaged, and in a
 *  development tree STUDIO_VENDOR_KEY's where a gate sets it. */
const trustedKeyNow = () => contextOf({}).trustedKey;

/* WHY A LICENCE IS NOT ACCEPTED, as a code: "unreadable" (its kind or its shape), "format", "nokey" (this copy holds no root to
   check with), "signature", "delegation" (`via` does not let its key sign it on that day), "delegator" (`via` is not the
   root's) or "revoked". */
const invalid = reason => ({ valid: false, reason });

/* A positive whole number of seats, and no names. */
function shapeOk(doc) {
  return typeof doc.org === "string" && doc.org.trim() !== "" && Number.isSafeInteger(doc.seats) && doc.seats > 0
    && !("persons" in doc) && DATE.test(String(doc.updatesUntil || ""));
}

/* THE DELEGATION A LICENCE CARRIES (`via`). The root key stays offline and never signs online, so
   it certifies the licence service's key with an `etiuda-delegation`, the very document the relay's grants already carry
   (the pinned relay/core.cjs: DELEGATION_KIND, DELEGATION_FIELDS, delegationBytes). The kind and the field names are
   written out here and the bytes and the longest span are read through src/sign.mjs's delegationRules, so a delegation
   Studio accepts is one the relay accepts. THE WINDOW IS THE LICENCE'S OWN `issued` DAY AGAINST THE UTC DAYS OF `from`
   AND `until`, NEVER TODAY: a licence goes on working after its delegation ends (by ruling). */
const DELEGATION_KIND = "etiuda-delegation";
const DELEGATION_FIELDS = ["kind", "format", "key", "may", "from", "until", "sig"];
const MAY_MAX = 16;
const plain = v => !!v && typeof v === "object" && !Array.isArray(v);
const exactly = (o, names) => Object.keys(o).every(k => names.includes(k)) && names.every(k => Object.hasOwn(o, k));
const utcDay = ms => { const t = new Date(ms); return Number.isNaN(t.getTime()) ? null : t.toISOString().slice(0, 10); };

/** True where `d` is a delegation that lets its key sign a licence issued on `issued`: shape, `may`, span and window.
 *  The root's signature is judged after this, never before. */
function delegationCovers(d, issued, rules) {
  if (!plain(d) || d.kind !== DELEGATION_KIND || d.format !== 1 || !exactly(d, DELEGATION_FIELDS)) return false;
  if (!plain(d.key) || !exactly(d.key, ["id", "pub"]) || !rules.isId(d.key.id) || !/^[0-9a-f]{64}$/.test(String(d.key.pub))) return false;
  if (!Array.isArray(d.may) || d.may.length < 1 || d.may.length > MAY_MAX || !d.may.every(m => typeof m === "string")) return false;
  if (!plain(d.sig) || !exactly(d.sig, ["alg", "keyId", "value"]) || d.sig.alg !== "ed25519" || !rules.isId(d.sig.keyId)
      || !/^[0-9a-f]{128}$/.test(String(d.sig.value))) return false;
  if (!Number.isSafeInteger(d.from) || !Number.isSafeInteger(d.until)) return false;
  if (d.until <= d.from) return false; /* plant:via-order */
  if (!d.may.includes("licence")) return false; /* plant:via-may */
  if (d.until - d.from > rules.maxMs) return false; /* plant:via-span */
  const first = utcDay(d.from), last = utcDay(d.until);
  if (!first || !last || !DATE.test(String(issued || ""))) return false;
  return first <= issued && issued <= last; /* plant:via-window */
}

/* THE REVOKED KEYS' LIST (S6), signed by the root over a line form, as the licence service's requests are: the kind's line,
   the serial, the keys' public halves sorted and comma-joined. Its shape is exact: a whole serial from 1, at most
   REVOKED_MAX keys, each 64 hex, strictly in order so none is named twice. */
const REVOCATIONS_KIND = "etiuda-revocations";
const REVOKED_FILE = "etiuda-studio-revoked.json", REVOKED_COPY = "etiuda-studio-revoked-kept.json";
const REVOKED_MAX = 256;
const REVOCATION_FIELDS = ["kind", "format", "serial", "keys", "sig"];
const revocationBytes = r => Buffer.from(REVOCATIONS_KIND + "\n" + r.serial + "\n" + r.keys.join(","), "utf8");
function revocationsShaped(r) {
  if (!plain(r) || r.kind !== REVOCATIONS_KIND || r.format !== 1 || !exactly(r, REVOCATION_FIELDS)) return false;
  if (!Number.isSafeInteger(r.serial) || r.serial < 1 || !Array.isArray(r.keys) || r.keys.length > REVOKED_MAX) return false;
  if (!r.keys.every((k, i) => /^[0-9a-f]{64}$/.test(String(k)) && (i === 0 || r.keys[i - 1] < k))) return false;
  return plain(r.sig) && exactly(r.sig, ["alg", "keyId", "value"]) && r.sig.alg === "ed25519"
    && typeof r.sig.keyId === "string" && /^[0-9a-f]{128}$/.test(String(r.sig.value));
}
/** True where `r` is a revoked keys' list of the exact shape that the root whose public half is `trusted` signed. */
function revocationsHold(r, trusted) {
  if (!revocationsShaped(r) || !/^[0-9a-f]{64}$/.test(String(trusted || ""))) return false;
  try {
    const key = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"),
      Buffer.from(trusted, "hex")]), format: "der", type: "spki" });
    return crypto.verify(null, revocationBytes(r), key, Buffer.from(r.sig.value, "hex")); /* plant:revoked-sig */
  } catch { return false; }
}
/** Where the list is kept: in `dir`, Studio's own folder. */
function revokedFileFor(dir) { return path.join(path.resolve(String(dir || "")), REVOKED_FILE); }
/** Its second copy, beside it, written with it, so one file deleted, locked, broken or put back older never clears a list that held. */
function revokedCopyFor(dir) { return path.join(path.resolve(String(dir || "")), REVOKED_COPY); }
/** The list at `file` where the root `trusted` signed it, else null. */
function readRevocations(file, trusted) {
  try {
    const r = JSON.parse(readOwn(String(file), "utf8").replace(/^\uFEFF/, ""));
    return revocationsHold(r, trusted) ? r : null;
  } catch { return null; } /* never a refusal on a list it cannot read */
}
/**
 * Whether `next` may replace `kept` (either may be null): {take, why}. It is taken only where the root signed it, and, where
 * a list is kept, its serial is higher and it names every key the kept one names, so the list never rolls back; the same list
 * again is kept as it is.
 */
function laterRevocations(kept, next, trusted) {
  if (next === null || next === undefined) return { take: false, why: "none" };
  if (!revocationsHold(next, trusted)) return { take: false, why: "unsigned" };
  if (!kept) return { take: true, why: null };
  if (next.serial === kept.serial && next.keys.join(",") === kept.keys.join(",")) return { take: false, why: "same" };
  if (next.serial <= kept.serial) return { take: false, why: "older" }; /* plant:revoked-serial */
  if (!kept.keys.every(k => next.keys.includes(k))) return { take: false, why: "fewer" }; /* plant:revoked-fewer */
  return { take: true, why: null };
}
/**
 * The list kept in `dir` that holds: of its two copies, the one with the higher serial, which names every key the
 * other names (laterRevocations), else null. Nothing that holds is no list, and revokes nothing, so a good licence keeps working.
 */
function keptRevocations(dir, trusted) {
  const onDisk = diskRevocations(dir, trusted);
  /* THE NEWEST LIST EVER SEEN there: this process's, which the shell's snapshot is taken back into at a start. */
  const key = listKey(dir, trusted), before = SEEN.lists.get(key) || null;
  const merged = mergedRevocations(onDisk, before);
  if (merged && (!before || merged.serial > before.serial || merged.keys.length > before.keys.length)) {
    SEEN.lists.set(key, { serial: merged.serial, keys: merged.keys.slice() });
    tellSeen();
  }
  return mergedRevocations(onDisk, before); /* plant:seen-list */
}
/** The list the two files in `dir` hold, alone: the higher serial of the copies that hold, else null. What is seen
 *  is not read, so a list deleted or broken on disk shows here, and the quiet check is asked to bring it back (planFor). */
function diskRevocations(dir, trusted) {
  const first = readRevocations(revokedFileFor(dir), trusted);
  let copy = null;
  copy = readRevocations(revokedCopyFor(dir), trusted); /* plant:revoked-copy */
  if (!first || !copy) return first || copy;
  return copy.serial > first.serial ? copy : first;
}
/**
 * Two lists as one that takes no key off: the later serial, naming every key either names; a list read from
 * disk that already names every key at a serial no older is itself. Each is a root-signed list or a kept {serial, keys};
 * either may be null.
 */
function mergedRevocations(disk, before) {
  if (!before) return disk || null;
  if (!disk) return { serial: before.serial, keys: before.keys.slice() };
  const keys = Array.from(new Set(disk.keys.concat(before.keys))).sort();
  if (keys.length === disk.keys.length && disk.serial >= before.serial) return disk;
  return { serial: Math.max(disk.serial, before.serial), keys };
}
/** A kept list's shape, {serial, keys}, as the snapshot carries it; else null. */
function seenList(r) {
  return plain(r) && Number.isSafeInteger(r.serial) && r.serial >= 1 && Array.isArray(r.keys) && r.keys.length <= REVOKED_MAX
    && r.keys.every(k => /^[0-9a-f]{64}$/.test(String(k))) ? { serial: r.serial, keys: r.keys.map(String) } : null;
}
/** The revoked keys `o` names (`o.revoked`, a list of public halves), else the list kept in `o.dir`, else none. */
function revokedOf(o, trusted) {
  const opts = o || {};
  if (Array.isArray(opts.revoked)) return opts.revoked.map(String);
  if (!opts.dir) return [];
  const r = keptRevocations(opts.dir, trusted);
  return r ? r.keys.slice() : [];
}

/* A TRIAL'S SHAPE: an `issued` day, an end in milliseconds, and nothing a full licence counts by, so neither form can be
   read as the other. */
function trialShapeOk(doc) {
  return Number.isSafeInteger(doc.ends) && doc.ends > 0 && DATE.test(String(doc.issued || ""))
    && !("updatesUntil" in doc) && !("seats" in doc) && !("persons" in doc);
}

/**
 * Structure first, then the delegation in `via`, judged in full, then the root's signature on it, then the licence's signature
 * under the key it certifies. A licence with no `via` is accepted from nobody, the root included.
 * @param {object} [o]  o.revoked, or o.dir where the revoked keys' list is kept; o.trustedKey (a development tree only; see contextFor)
 * @returns {Promise<{valid:boolean, reason:string|null}>}
 */
async function verifyLicence(doc, o) {
  if (!doc || typeof doc !== "object" || (doc.kind !== LICENCE_KIND && doc.kind !== TRIAL_KIND)) /* plant:txlh-kind */
    return invalid("unreadable");
  if (doc.kind === TRIAL_KIND) {
    if (doc.format !== TRIAL_FORMAT) return invalid("format");
    if (!trialShapeOk(doc)) return invalid("unreadable"); /* plant:trial-shape */
  } else {
    if (doc.format !== LICENCE_FORMAT) return invalid("format");
    if (!shapeOk(doc)) return invalid("unreadable");
  }
  const trusted = contextOf(o).trustedKey;
  if (!trusted) return invalid("nokey");
  if (doc.via === undefined) return invalid("signature"); /* plant:via-absent */
  const rules = delegationRules();
  if (!delegationCovers(doc.via, doc.issued, rules)) return invalid("delegation"); /* plant:txlh-today */
  if (!rules.signedBy(doc.via, trusted)) return invalid("delegator"); /* plant:via-root */
  /* The licence names the key that signed it, and the relay refuses a grant whose key id is not its delegation's (via-key). */
  if (!doc.sig || doc.sig.keyId !== doc.via.key.id) return invalid("signature"); /* plant:via-key */
  if (!await verifySignature(doc, doc.via.key.pub)) return invalid("signature"); /* plant:via-licence */
  /* A key the root revoked (the list `o.revoked` names, or the one kept in `o.dir`) signs nothing accepted (S6). */
  if (revokedOf(o, trusted).includes(doc.via.key.pub)) return invalid("revoked"); /* plant:revoked */
  return { valid: true, reason: null };
}

/**
 * Whether `via`, a delegation another signed document carries, lets its key sign for "licence" on the UTC day `day` (YYYY-MM-DD),
 * the root this copy trusts signed it, and the root has not revoked its key (`o` as verifyLicence's: o.revoked or o.dir). The
 * document's own signature, under via.key.pub, is the caller's to check (a desk's seat certificate, src/desk-seat.mjs).
 */
function viaHolds(via, day, o) {
  const trusted = contextOf(o).trustedKey;
  if (!trusted) return false;
  const rules = delegationRules();
  if (!delegationCovers(via, day, rules)) return false;
  if (!rules.signedBy(via, trusted)) return false;
  return !revokedOf(o, trusted).includes(via.key.pub);
}

/* A clock with a floor, in milliseconds: the latest of `now` (ms, or a date or time as text; this computer's clock
   when absent) and the UTC start of each day named, so a clock set back reads as the last day this copy is sure has come. */
function dayFloored(now, days) {
  let at = typeof now === "number" ? now : now != null && String(now) !== "" ? Date.parse(String(now)) : Date.now();
  if (!Number.isFinite(at)) at = Date.now();
  for (const d of days) {
    const day = dateOr(String(d || "").slice(0, 10));
    const t = day ? Date.parse(day + "T00:00:00Z") : NaN;
    if (Number.isFinite(t)) at = Math.max(at, t); /* plant:trial-floor */
  }
  return at;
}

/* ---- what this computer has seen ---------------------------------------------------------------------- */

/* This process's: the newest list in each folder (by the folder and the root), and the
   newest time seen, with the `issued` day it is anchored to. `told` is the time last handed to onSeen's listener. */
const SEEN = { floor: 0, anchor: 0, told: 0, lists: new Map() };
const SEEN_STEP = 3600000;
let seenListener = null;
const listKey = (dir, trusted) => path.resolve(String(dir || "")) + "|" + String(trusted || "");
function tellSeen() { if (typeof seenListener === "function") { try { seenListener(); } catch { /* the keeper's own fault */ } } }
/** `fn` is called with nothing whenever what is seen changes in a way worth keeping; null stops it. */
function onSeen(fn) { seenListener = typeof fn === "function" ? fn : null; }
/** What this process has seen, with the list kept in `dir` under the root `trusted`, as plain JSON: {floor, anchor, revoked}. */
function seenNow(dir, trusted) {
  const list = SEEN.lists.get(listKey(dir, trusted)) || null;
  return { floor: SEEN.floor, anchor: SEEN.anchor, revoked: list ? { serial: list.serial, keys: list.keys.slice() } : null };
}
/** Takes a snapshot back (one whose mark the caller has checked): it only adds, never lowers what this process holds. */
function seenFrom(snap, dir, trusted) {
  if (!plain(snap)) return;
  if (Number.isSafeInteger(snap.anchor) && snap.anchor > SEEN.anchor) SEEN.anchor = snap.anchor;
  if (Number.isSafeInteger(snap.floor) && snap.floor > SEEN.floor) { SEEN.floor = snap.floor; SEEN.told = snap.floor; }
  const key = listKey(dir, trusted), had = SEEN.lists.get(key) || null, merged = mergedRevocations(had, seenList(snap.revoked));
  if (merged) SEEN.lists.set(key, { serial: merged.serial, keys: merged.keys.slice() });
}
const seenBytes = (snap) => Buffer.from("etiuda-studio-seen" + String.fromCharCode(10) + JSON.stringify(snap), "utf8");
/** The SHA-256, 64 hex, of `snap`'s bytes: what the shell seals with the system's keyring beside the snapshot, so a snapshot edited or
 *  put back from another computer is not taken (the shell's seenStart), without opening the signing key at each change. */
function seenDigest(snap) { return crypto.createHash("sha256").update(seenBytes(snap)).digest("hex"); }
/** The mark, 128 hex, of `snap` by the private half `privateKey` (a KeyObject: this Studio's own signing key). */
function seenSign(snap, privateKey) { return crypto.sign(null, seenBytes(snap), privateKey).toString("hex"); }
/** Whether `mark` is the mark of `snap` by the key whose public half is `pub` (64 hex). */
function seenHolds(snap, mark, pub) {
  if (!plain(snap) || !/^[0-9a-f]{128}$/.test(String(mark || "")) || !/^[0-9a-f]{64}$/.test(String(pub || ""))) return false;
  try {
    const key = crypto.createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(pub, "hex")]), format: "der", type: "spki" });
    return crypto.verify(null, seenBytes(snap), key, Buffer.from(mark, "hex"));
  } catch { return false; }
}
/**
 * The newest time seen, moved on by `at` and anchored to the certificate's `issued` day: one issued later
 * than the anchor rights a time carried ahead, to the later of its day and `at`; otherwise it never moves back. A step worth
 * keeping is told.
 */
function floorOf(at, issued) {
  const day = dateOr(String(issued || "").slice(0, 10)), issuedAt = day ? Date.parse(day + "T00:00:00Z") : NaN;
  const was = { floor: SEEN.floor, anchor: SEEN.anchor };
  if (Number.isFinite(issuedAt) && issuedAt > SEEN.anchor) { SEEN.anchor = issuedAt; SEEN.floor = Math.max(issuedAt, at); }
  else SEEN.floor = Math.max(SEEN.floor, at);
  if (SEEN.anchor !== was.anchor || SEEN.floor - SEEN.told >= SEEN_STEP || SEEN.floor < was.floor) { SEEN.told = SEEN.floor; tellSeen(); }
  return SEEN.floor;
}
/**
 * The clock a seat certificate is read by: the latest of `o.now` (this computer's
 * clock when absent), the start of `issued`'s day (ms or YYYY-MM-DD: a day the service has certainly seen) and, where no clock
 * was handed in, the newest time seen; `issued` later than the anchor rights a time carried ahead.
 */
function clockFor(o, issued) {
  const opts = o || {};
  const day = typeof issued === "number" && Number.isFinite(issued) ? new Date(issued).toISOString().slice(0, 10) : dateOr(String(issued || "").slice(0, 10));
  const at = dayFloored(opts.now, [day]);
  return opts.now == null ? floorOf(at, day) : at; /* plant:seen-floor */
}

/**
 * A signed licence, for the gates: format 3, one seat unless the fields say how many.
 * @param {object} fields  org, seats, updatesUntil and the rest
 */
async function createTestLicence(fields, privateKey, keyId) {
  const doc = Object.assign({
    format: LICENCE_FORMAT,
    kind: LICENCE_KIND,
    org: "Test Org",
    contact: "test@example.com",
    edition: "studio",
    features: ["publish", "sign", "ai"],
    issued: "2026-09-01",
    updatesUntil: "2027-09-01",
  }, fields || {});
  if (!("seats" in doc)) doc.seats = 1;
  return signDocument(doc, { privateKey, keyId: String(keyId || "vendor-root") });
}

/**
 * A trial's licence, signed as the licence service signs one, for the gates: `ends` (ms), `issued` and `via` from the fields,
 * the given private half signing.
 */
async function createTestTrialLicence(fields, privateKey, keyId) {
  const doc = Object.assign({ kind: TRIAL_KIND, format: TRIAL_FORMAT, edition: "studio", issued: "2026-09-01",
    ends: Date.parse("2026-09-15T00:00:00Z") }, fields || {});
  return signDocument(doc, { privateKey, keyId: String(keyId || "vendor-root") });
}

/**
 * A revoked keys' list signed as the root signs one, for the gates: `keys` (public halves, any order) and `serial`. The
 * vendor's own will be made offline, as a delegation is, by a command not yet written (S7's or after).
 */
function createTestRevocations(fields, rootPrivateKey, rootKeyId) {
  const f = fields || {};
  const r = { kind: REVOCATIONS_KIND, format: 1, serial: f.serial === undefined ? 1 : f.serial,
              keys: Array.from(new Set((f.keys || []).map(String))).sort(),
              sig: { alg: "ed25519", keyId: String(rootKeyId || "etiuda-root") } };
  r.sig.value = crypto.sign(null, revocationBytes(r), rootPrivateKey).toString("hex");
  return r;
}

/**
 * A delegation signed as the root signs one, for the gates and for the vendor's own issuing script: `key` ({id, pub}) may
 * do `may` from `from` until `until` (milliseconds). The licence it certifies is made with createTestLicence, the
 * delegation in `via` and the certified key's private half signing.
 * @param {object} fields  key, may, from, until
 */
function createTestDelegation(fields, rootPrivateKey, rootKeyId) {
  const f = fields || {};
  const d = { kind: DELEGATION_KIND, format: 1, key: f.key, may: f.may, from: f.from, until: f.until,
              sig: { alg: "ed25519", keyId: String(rootKeyId || "etiuda-root") } };
  d.sig.value = crypto.sign(null, delegationRules().bytes(d), rootPrivateKey).toString("hex");
  return d;
}

export {
  verifyLicence, viaHolds, createTestLicence, createTestDelegation, createTestTrialLicence,
  contextFor, packagedAt, releasedIn, trustedKeyNow,
  revocationsHold, readRevocations, laterRevocations, revokedFileFor, revokedCopyFor, keptRevocations, diskRevocations, createTestRevocations,
  seenNow, seenFrom, onSeen, seenSign, seenHolds, seenDigest, clockFor,
  LICENCE_KIND, LICENCE_FORMAT, DEVICES_PER_SEAT, TRIAL_DAYS, TRIAL_KIND, TRIAL_FORMAT, REVOCATIONS_KIND, REVOKED_FILE,
  EMBEDDED_VENDOR_ROOT_KEY, PACKAGED,
};
