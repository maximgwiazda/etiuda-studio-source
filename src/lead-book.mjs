/* THE LEAD'S BOOK IN THE TEAM FILE (board 945, item 8).
 *
 *     import { sealLeadBook, openLeadBook, shapeBook, absorbLeadBook, publishLeadBook } from "./src/lead-book.mjs";
 *
 * Desks taken off the team, and the catalog copies this Studio has handled, live in
 * teams.json on one computer. A second computer of the same lead reads only the team file, so those records travel
 * in a sibling of the recovery copy, `leadBook`, sealed the same way: scrypt and AES-256-GCM under the passphrase
 * src/team.mjs recoveryOf derives from the signing key. The mirror and the relay see the kdf and the ciphertext.
 *
 * The recovery copy is not the place for this. Its ciphertext is the team key and a tag, 48 bytes, and it is bound to
 * the epoch; a longer one is dropped by the engine's reader, and with it the copy an older Studio opens the team key
 * from. This book's associated data is the team id and not the epoch, so the clone a new epoch makes still opens.
 *
 * What is sealed: {v, removed, handled, unopened}; an `invites` list an older book carries is not read. A removed desk
 * keeps the key the profile's record needs as well as when, the epoch and the files, and where it took its person off the team,
 * that person's pseudonym on the licence. A handled id is an ask id from the landing
 * record's done list. An unopened copy keeps its id and the sha256 of the bytes, not the path of the project on this
 * computer. Each list has a bound; what is past it is dropped from the front of the order below.
 *
 * A file from before this field is read as it was: no book changes nothing.
 */
import crypto from "node:crypto";
import { wrapKey, KDF, CIPHER } from "./sign.mjs";
import { withRecovery, openRecovery, recoveryOf, writeTeam } from "./team.mjs";
import { markRemoved, removedOf, offMore, offTime, keepTeamKey, teamKeysOf } from "./team-store.mjs";

const MAX_REMOVED_FILES = 64;
const MAX_HANDLED = 256;
const TEAM_ID = /^t-[0-9a-f]{16}$/;
const DESK_ID = /^k-[0-9a-f]{16}$/;
const HEX64 = /^[0-9a-f]{64}$/;

function leadBookAad(team) {
  return Buffer.from("etiuda-team-leadbook\n" + team.id + "\n", "utf8");
}

function copyFiles(files) {
  const out = {};
  if (!files || typeof files !== "object" || Array.isArray(files)) return out;
  Object.keys(files).forEach((k) => { if (typeof k === "string" && HEX64.test(String(files[k]))) out[k] = String(files[k]); });
  return out;
}

/* No removal is dropped, as nobody else could say who was taken off; past MAX_REMOVED_FILES the oldest (offTime, the same time by id) go without the list of
   what their folders held, which is the most of a record.
   Handled ids and unopened copies share one budget: handled ids from the front, and unopened copies only once those are gone. */
/** The book cut to its bounds at `now` (the clock now, where it is left out). */
function shapeBook(raw, now) {
  const src = raw && typeof raw === "object" ? raw : {};
  const removedIn = src.removed && typeof src.removed === "object" && !Array.isArray(src.removed) ? src.removed : {};
  const gone = [];
  Object.keys(removedIn).forEach((id) => {
    const r = removedIn[id];
    if (!DESK_ID.test(id) || !r || !HEX64.test(String(r.key || "")) || !Number.isFinite(Number(r.at))) return;
    gone.push({ id, rec: Object.assign({ key: String(r.key), at: Number(r.at), epoch: Number(r.epoch) || 0, files: copyFiles(r.files) }, offMore(r)) });
  });
  gone.sort((a, b) => offTime(a.rec) - offTime(b.rec) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  gone.slice(0, Math.max(0, gone.length - MAX_REMOVED_FILES)).forEach((r) => { r.rec.files = {}; }); /* plant:lb-files-alone */
  const removed = {};
  gone.forEach((r) => { removed[r.id] = r.rec; });
  const handled = (Array.isArray(src.handled) ? src.handled : []).filter((id) => typeof id === "string" && id.length > 0 && id.length <= 200);
  const unopened = (Array.isArray(src.unopened) ? src.unopened : []).filter((u) => u && typeof u.id === "string" && u.id.length > 0
    && u.id.length <= 200 && HEX64.test(String(u.sha256 || ""))).map((u) => ({ id: u.id, sha256: String(u.sha256) }));
  let drop = handled.length + unopened.length - MAX_HANDLED;
  let keptHandled = handled, keptUnopened = unopened;
  if (drop > 0) {
    const fromHandled = Math.min(handled.length, drop);
    keptHandled = handled.slice(fromHandled);
    drop -= fromHandled;
    if (drop > 0) keptUnopened = unopened.slice(drop);
  }
  return { v: 1, removed, handled: keptHandled, unopened: keptUnopened };
}

/** Seal `payload` onto `team` as `leadBook`, in place, so a held team stays held. The passphrase is the recovery one. */
function sealLeadBook(team, passphrase, payload) {
  if (!team || typeof team !== "object" || !TEAM_ID.test(String(team.id || "")))
    throw new Error("the team leader's book is sealed for a team; nothing was written");
  if (!String(passphrase == null ? "" : passphrase)) throw new Error("the team leader's book needs the recovery passphrase; nothing was written");
  const body = Buffer.from(JSON.stringify(shapeBook(payload, Date.now())), "utf8");
  const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv(CIPHER, wrapKey(passphrase, salt), iv);
  c.setAAD(leadBookAad(team));
  const ct = Buffer.concat([c.update(body), c.final(), c.getAuthTag()]);
  const sealed = { v: 1, kdf: KDF.kdf, N: KDF.N, r: KDF.r, p: KDF.p, cipher: CIPHER,
    salt: salt.toString("hex"), iv: iv.toString("hex") };
  sealed.ct = ct.toString("hex"); /* plant:f8-seal */
  team.leadBook = sealed;
  return team;
}

/** The book `passphrase` opens, or null. */
function openLeadBook(team, passphrase) {
  try {
    const b = team && team.leadBook;
    if (!b || b.v !== 1 || b.kdf !== KDF.kdf || b.cipher !== CIPHER || b.N !== KDF.N || b.r !== KDF.r || b.p !== KDF.p) return null;
    const hexCt = String(b.ct || "");
    if (!/^[0-9a-f]+$/.test(hexCt) || hexCt.length < 32 || hexCt.length % 2 !== 0) return null;
    const ct = Buffer.from(hexCt, "hex");
    const d = crypto.createDecipheriv(CIPHER, wrapKey(String(passphrase == null ? "" : passphrase), Buffer.from(String(b.salt), "hex")),
      Buffer.from(String(b.iv), "hex"), { authTagLength: 16 });
    d.setAAD(leadBookAad(team));
    d.setAuthTag(ct.subarray(ct.length - 16));
    const payload = JSON.parse(Buffer.concat([d.update(ct.subarray(0, ct.length - 16)), d.final()]).toString("utf8"));
    if (!payload || payload.v !== 1) return null;
    return payload;
  } catch { return null; }
}

function mergeRemoved(file, teamId, removed) {
  Object.keys(removed || {}).forEach((incomingId) => {
    const r = removed[incomingId];
    if (!r) return;
    try { markRemoved(file, teamId, { id: incomingId, key: r.key }, r.at, r.epoch, r.files || {}, r); }
    catch { /* a record that is not a desk id and a key is not kept */ }
  });
}

/* Into the landing record the caller holds. An unopened sha already kept for that id is left. Answers whether it changed. */
function mergeHandled(ledger, book) {
  if (!ledger || typeof ledger !== "object" || !book) return false;
  if (!ledger.done || typeof ledger.done !== "object" || Array.isArray(ledger.done)) ledger.done = {};
  if (!ledger.unopened || typeof ledger.unopened !== "object" || Array.isArray(ledger.unopened)) ledger.unopened = {};
  let changed = false;
  (book.handled || []).forEach((incomingId) => {
    if (typeof incomingId !== "string" || !incomingId || ledger.done[incomingId] === true) return;
    ledger.done[incomingId] = true;
    changed = true;
  });
  (book.unopened || []).forEach((u) => {
    if (!u || typeof u.id !== "string" || !u.id || !HEX64.test(String(u.sha256 || "")) || ledger.unopened[u.id]) return;
    ledger.unopened[u.id] = { sha256: String(u.sha256) };
    changed = true;
  });
  return changed;
}

/** The profile's book, after `absorb` has merged the file into it. */
function payloadOf(o) {
  const file = o.teamsFile, id = o.team.id;
  const ledger = o.ledger && typeof o.ledger === "object" ? o.ledger : {};
  const handled = Object.keys(ledger.done && typeof ledger.done === "object" ? ledger.done : {});
  const unopened = [];
  const waiting = ledger.unopened && typeof ledger.unopened === "object" ? ledger.unopened : {};
  Object.keys(waiting).forEach((incomingId) => {
    const sha = waiting[incomingId] && waiting[incomingId].sha256;
    if (HEX64.test(String(sha || ""))) unopened.push({ id: incomingId, sha256: String(sha) });
  });
  return { v: 1, removed: removedOf(file, id), handled, unopened };
}

/** Merge `team`'s book into this computer's profile. Nothing is written to the mirror. The recovery copy has to open;
 *  a team file with no book changes nothing and still counts as opened. The key that copy opens is kept for this
 *  computer (keepTeamKey): the other computer may have rotated the epoch, and the book alone does not carry the key. */
async function absorbLeadBook(o) {
  const opts = o || {}, team = opts.team;
  let pass = "";
  try { pass = opts.recoveryPassphrase || recoveryOf(opts.keyFile, opts.secret); }
  catch { return { opened: false }; }
  const openedKey = openRecovery(team, pass);
  if (!openedKey) return { opened: false };
  /* A key already kept for this epoch is left as it is, so a watch that reads the book again does not rewrite the file. */
  let already = false;
  try {
    const had = team && opts.teamsFile && opts.vault ? teamKeysOf(opts.teamsFile, opts.vault) : null;
    const got = had && team && had[team.id] && had[team.id][team.epoch];
    already = !!(got && Buffer.from(got).equals(openedKey));
  } catch { already = false; }
  let saveKey = false;
  saveKey = !already && !!(team && opts.teamsFile && opts.vault && Number.isInteger(team.epoch)); /* plant:fl4-keep-key */
  let keptKey = already;
  if (saveKey) {
    try { keepTeamKey(opts.teamsFile, opts.vault, team.id, team.epoch, openedKey); keptKey = true; }
    catch { keptKey = false; /* a different key under the same number stands, or this computer cannot seal */ }
  }
  if (!team.leadBook) return { opened: true, book: false, keptKey };
  const book = openLeadBook(team, pass);
  if (!book) return { opened: true, book: false };
  mergeRemoved(opts.teamsFile, team.id, book.removed);
  const ledger = mergeHandled(opts.ledger, book);
  return { opened: true, book: true, ledger, keptKey };
}

/** Seal this computer's book onto `team` and write the team file. Where the recovery copy does not open and `teamKey`
 *  is the team's key, the copy is wrapped first and the book is sealed onto that. */
async function publishLeadBook(o) {
  const opts = o || {};
  const signing = opts.passphrase || opts.secret;
  const recoveryPass = opts.recoveryPassphrase || recoveryOf(opts.keyFile, signing);
  let team = opts.team;
  if (!openRecovery(team, recoveryPass)) {
    const key = opts.teamKey == null ? null : Buffer.from(opts.teamKey);
    if (!key || key.length !== 32) throw new Error("the recovery copy does not open, so the lead's book was not written");
    team = withRecovery(team, key, recoveryPass);
  }
  await absorbLeadBook(Object.assign({}, opts, { team, recoveryPassphrase: recoveryPass }));
  sealLeadBook(team, recoveryPass, payloadOf(Object.assign({}, opts, { team })));
  return writeTeam(opts.folder, team, { key: opts.keyFile, passphrase: signing });
}

export { MAX_REMOVED_FILES, MAX_HANDLED, shapeBook, sealLeadBook, openLeadBook, absorbLeadBook, publishLeadBook };
