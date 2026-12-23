/* A DESK'S SEAT, AS ITS LEAD SEES IT (board 980; the person's own sign-in, by ruling).
 *
 *     import { hintFor, hintOf, orgOf, readSeat, checkSeat, seatBook, seatFreed, certBytes } from "./src/desk-seat.mjs";
 *
 * THE CRITERION (by ruling, sign-in is the agent's own and no token or name ever reaches a lead):
 * the desk signs its person in to the licence service itself, and
 * what its lead's Studio sees of that person is a certificate the service signed, naming pseudonyms only. A seat is never a
 * reason to remove a desk, since a removal re-keys the whole team (src/team.mjs newEpoch); nothing local on the desk waits on a
 * sign-in; personal Google and Microsoft accounts stay allowed, and personal use with no team needs no sign-in.
 *
 * THE HINT. A desk on a relay team uploads its one request before it can read the team file, so the invitation itself says that
 * the team admits by sign-in and with which provider, and so does the team file, for a desk already in:
 * `signin: {providers: [{id, issuer, clientId, allow}]}`, stage 1's provider shape, `allow` the lead's own organisation as its
 * token named it (a tenant id, a Workspace domain) or "personal". Only a lead that signed in writes one (hintFor), so a team led
 * by a lead not signed in carries none.
 *
 * THE SEAT, desks/<id>/seat.json beside the desk's own files (on the relay, in the mirror, as stats.estat comes), written whole by
 * the desk at each new certificate, neither sealed nor signed by the desk, since it holds pseudonyms only and the certificate
 * binds the desk's key and is signed by the service:
 *   { format: 2, desk: "k-...", certificate: { kind: "etiuda-seat-certificate", format: 1, licence, desk, person, mark, issued,
 *     until, via, sig: {alg: "Ed25519", keyId, value} } }
 * Format 1, a token sealed to the lead, is retired and read as nothing. The lead's Studio takes a certificate (checkSeat) only
 * where its delegation traces to the root this copy trusts and may sign "licence" on the day it was issued, the delegated key
 * signed certBytes, it is not past `until` and runs no longer than PROOF_MS, `licence` is the reference this Studio's own quiet
 * check was answered, and `desk` is the key the team's roster names that desk by. Nothing is sent anywhere for it.
 *
 * WHAT THE LEAD DOES WITH IT (seatBook, run at the watch): each roster desk's state, for the Desks screen: "seated" with the
 * certificate's person (the service's pseudonym of that person on this licence), which Free seat frees at the service by
 * seat/free; "expired", "elsewhere" (a certificate of another licence), "bad" or "none". A seat the lead freed stays "freed"
 * until the desk brings a certificate issued after the freeing. The book (desk-seats.json beside Studio's settings) holds
 * pseudonyms, codes and times, never a token or a name. Nothing here removes, re-keys or writes the team. */
import crypto from "node:crypto";
import path from "node:path";
import * as Engine from "./engine.mjs";
import { readWithin, TEAM_READ_MAX } from "./share-read.cjs";
import { parsePlain } from "./plain-json.mjs";
import { viaHolds } from "./licence.mjs";

const DAY = 24 * 3600000;
const SEAT_FILE = "seat.json", SEAT_FORMAT = 2;
const CERT_KIND = "etiuda-seat-certificate", CERT_FORMAT = 1;
/* requests.mjs DOMAINS.seatCert, the line seatCertBytes begins with, restated so that this file, which src/team.mjs and
   src/invite.mjs load, needs nothing outside src/; tests/desk-seats.mjs holds certBytes equal to seatCertBytes. */
const CERT_LINE = "etiuda-seat-certificate";
const CERT_FIELDS = ["kind", "format", "licence", "desk", "person", "mark", "issued", "until", "via", "sig"];
/* The person is named by `mark` (64 hex, the service's keyed hash of their code), never the code; a certificate carrying `code` is refused. */
/* THE MARKS signed as a bare word after the key id, in this order, each present only as true. Closed: a field added after these is
   signed in the tail (certBytes). Builds from this change on verify a further field; older builds refuse it, so none may be issued
   until they are gone. */
const MARK_FIELDS = ["pooled", "deskOnly", "lead"];
/* A FURTHER FIELD, one this build does not know, is ignored, and the signature still covers it. The trap: a field that RESTRICTS what
   the holder may do must never be ignored by an older build, so the service names any such field in `must`, signed like any other,
   and a build refuses a certificate whose `must` names a field it does not understand. No `must` requires nothing. */
const MORE_NAME = /^[A-Za-z][A-Za-z0-9]{0,31}$/;
const UNDERSTOOD = CERT_FIELDS.concat(MARK_FIELDS, ["must"]);
const MUST_MAX = 16;
/* The service's PROOF_DAYS: a certificate runs no longer than a seat goes unproved (service/licence/core.mjs). */
const PROOF_MS = 30 * DAY;
/* By ruling, Studio caps one person at three active desks. The
   licence service counts it and certifies no fourth desk (service/licence/core.mjs DESKS_PER_PERSON). */
const DESKS_PER_PERSON = 3;
const CONSUMERS_TENANT = "9188040d-6c67-4c5b-b112-36a304b66dad";
const HEX64 = /^[0-9a-f]{64}$/, HEX32 = /^[0-9a-f]{32}$/, DESK_RE = /^k-[0-9a-f]{16}$/;
const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
const SPKI_ED25519 = Buffer.from("302a300506032b6570032100", "hex");
const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const exactly = (o, names) => Object.keys(o).every((k) => names.includes(k)) && names.every((k) => Object.hasOwn(o, k));
/* JSON with keys sorted and no spaces, as the engine's canonJson writes it: the form a further field's value is signed in. */
const canonJson = (v) => (v === null || typeof v !== "object" ? JSON.stringify(v) : Array.isArray(v) ? "[" + v.map(canonJson).join(",") + "]"
  : "{" + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ":" + canonJson(v[k])).join(",") + "}");
/* A CERTIFICATE PAST CERT_MAX is shape before any field is read: its canonical form measured without walking past that many bytes, as
   the relay's canonBytesWithin and the service's seatCertWithin measure it, so a value nested past the stack is never walked. */
const CERT_MAX = 4096;
const certWithin = (v) => {
  let left = CERT_MAX;
  const spend = (n) => (left -= n) >= 0;
  const text = (s) => s.length + 2 <= left && spend(Buffer.byteLength(JSON.stringify(s), "utf8"));
  const walk = (x) => {
    if (typeof x === "string") return text(x);
    if (x === null || typeof x !== "object") return spend(String(JSON.stringify(x)).length);
    const list = Array.isArray(x), parts = list ? x : Object.keys(x).filter((k) => x[k] !== undefined);
    if (!spend(parts.length ? parts.length * (list ? 1 : 2) + 1 : 2)) return false;
    return list ? parts.every(walk) : parts.every((k) => text(k) && walk(x[k]));
  };
  return walk(v);
};
/** The certificate's further fields, every name outside CERT_FIELDS and the marks, sorted. */
const moreOf = (c) => Object.keys(c).filter((k) => !CERT_FIELDS.includes(k) && !MARK_FIELDS.includes(k)).sort();

/* ---- the hint ------------------------------------------------------------------------------------------------------- */

/* The claims of an ID token, unverified: the lead's Studio reads only what the hint needs; the service verifies. */
function claimsOf(jwt) {
  const parts = String(jwt || "").split(".");
  if (parts.length !== 3) return null;
  try {
    const c = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    return plain(c) ? c : null;
  } catch { return null; }
}

/** The organisation an ID token of `provider` (Studio's provider configuration) names, as a hint's `allow` holds it: Microsoft's
 *  tenant id, or "personal" for the consumers tenant; Google's hd domain, or "personal" where it has none; null where the token
 *  or the provider says nothing a hint could carry (a third provider names its own `allow` when one comes). */
function orgOf(provider, idToken) {
  const c = claimsOf(idToken);
  if (!c || !provider) return null;
  if (provider.id === "microsoft") {
    const tid = String(c.tid || "").toLowerCase();
    if (!GUID.test(tid)) return null;
    return tid === CONSUMERS_TENANT ? "personal" : tid;
  }
  if (provider.id === "google") {
    if (c.hd === undefined || c.hd === null || c.hd === "") return "personal";
    const hd = String(c.hd).toLowerCase();
    return DOMAIN.test(hd) ? hd : null;
  }
  return null;
}

/** A hint as a desk reads it, normalised, or null where it is not one: {providers: [{id, issuer, clientId, allow}]}, one to
 *  four providers, each with an id, an https issuer, a client id, and `allow` "personal" or one to sixteen tenants or domains. */
function hintOf(h) {
  if (!plain(h) || !Array.isArray(h.providers) || h.providers.length < 1 || h.providers.length > 4) return null;
  const out = [];
  for (const p of h.providers) {
    if (!plain(p) || !/^[a-z][a-z0-9-]{1,30}$/.test(String(p.id)) || typeof p.issuer !== "string" || !/^https:\/\/[^\s]{1,300}$/.test(p.issuer)
      || typeof p.clientId !== "string" || !/^[A-Za-z0-9._-]{1,200}$/.test(p.clientId)) return null;
    let allow = null;
    if (p.allow === "personal") allow = "personal";
    else if (Array.isArray(p.allow) && p.allow.length >= 1 && p.allow.length <= 16
      && p.allow.every((a) => typeof a === "string" && (GUID.test(a) || DOMAIN.test(a)))) allow = p.allow.map((a) => a.toLowerCase());
    if (!allow) return null;
    out.push({ id: p.id, issuer: p.issuer, clientId: p.clientId, allow });
  }
  return { providers: out };
}

/** The hint a lead signed in with `provider` (Studio's provider configuration, src/licence-client.mjs) writes for its desks,
 *  `org` the organisation its own token named (orgOf): that provider alone, admitting that organisation, or its personal
 *  accounts. Null where the lead did not sign in, or its provider has no client id: no hint. */
function hintFor(provider, org) {
  if (!provider || typeof org !== "string" || !org) return null;
  return hintOf({ providers: [{ id: provider.id, issuer: provider.issuer, clientId: provider.clientId, allow: org === "personal" ? "personal" : [org] }] });
}

/* ---- the certificate ------------------------------------------------------------------------------------------------ */

/** The bytes a seat certificate's signature covers: CERT_LINE, then the format, the licence's reference, the desk key, the
 *  person's pseudonym, the mark, issued, until and the signing key's id, one a line, then "pooled", "desk-only" and "lead"
 *  where each field is true (requests.mjs seatCertBytes); then THE TAIL, each further field (moreOf) as its name, "=" and its value's
 *  canonical JSON, one a line in name order, so no field escapes the signature. A certificate with none has the bytes it always had.
 *  A lead seat's (lead: true) is no desk's seat, so checkSeat refuses it; checkOwnSeat takes it. */
function certBytes(c) {
  const x = plain(c) ? c : {};
  const fields = [x.format, x.licence, x.desk, x.person, x.mark, x.issued, x.until, plain(x.sig) ? x.sig.keyId : undefined]
    .concat(x.pooled === true ? ["pooled"] : []) /* plant:a1-pooled-bytes */
    .concat(x.deskOnly === true ? ["desk-only"] : []) /* plant:a1-desk-only-bytes */
    .concat(x.lead === true ? ["lead"] : []) /* plant:a1-lead-bytes */
    .concat(moreOf(x).map((k) => k + "=" + canonJson(x[k]))); /* plant:more-bytes */
  return Buffer.from(CERT_LINE + "\n" + fields.map(String).join("\n"), "utf8");
}
const publicKeyOf = (hex) => crypto.createPublicKey({ key: Buffer.concat([SPKI_ED25519, Buffer.from(String(hex), "hex")]), format: "der", type: "spki" });
/* Null for an instant past the Date range, which toISOString throws on: such a certificate is shape (checkSeat). */
const utcDay = (ms) => { const t = new Date(ms); return Number.isNaN(t.getTime()) ? null : t.toISOString().slice(0, 10); }; /* plant:a1-day-finite */

/**
 * A seat.json as this lead takes it: `o` {desk (the roster's id), deskKey (the roster's key for it), ref (the licence reference
 * this Studio's quiet check was answered), now (ms), and verifyLicence's o.revoked or o.file where kept; own, set by checkOwnSeat alone,
 * takes a lead seat's mark}. {ok: true, person,
 * issued, until} where its certificate stands (its mark is checked for its shape, as its signed bytes carry it, and handed on
 * nowhere: board 1017; a certificate carrying `code` is refused); else {ok: false, why}: "shape" (no format 2, a certificate of another form, or one past CERT_MAX),
 * "desk" (another desk's file, or a certificate for another key), "delegation", "sig", "must" (a genuine certificate whose `must`
 * names a field this build does not understand), "licence" (another licence's), or "expired". A further field is ignored.
 */
function checkSeat(doc, o) {
  const x = o || {};
  if (!plain(doc) || doc.format !== SEAT_FORMAT || !plain(doc.certificate)) return { ok: false, why: "shape" }; /* plant:a1-format */
  const c = doc.certificate;
  if (!certWithin(c)) return { ok: false, why: "shape" }; /* plant:cert-size */
  const has = (k) => Object.hasOwn(c, k);
  const marksOk = MARK_FIELDS.every((k) => !has(k) || c[k] === true) /* plant:a1-desk-only-field */
    && (x.own === true || !has("lead")); /* plant:own-seat-lead-field */
  const more = moreOf(c);
  const moreOk = more.every((k) => MORE_NAME.test(k)); /* plant:more-ignored */
  const must = has("must") ? c.must : [];
  const mustOk = Array.isArray(must) && must.length <= MUST_MAX && must.every((k) => typeof k === "string") && new Set(must).size === must.length;
  if (!CERT_FIELDS.every(has) || !marksOk || !moreOk || !mustOk || c.kind !== CERT_KIND || c.format !== CERT_FORMAT || !HEX32.test(String(c.licence)) || !HEX64.test(String(c.desk))
    || !HEX64.test(String(c.person)) || !HEX64.test(String(c.mark)) || has("code") || !Number.isSafeInteger(c.issued) || !Number.isSafeInteger(c.until)
    || c.issued <= 0 || c.until <= c.issued || c.until - c.issued > PROOF_MS
    || !plain(c.sig) || !exactly(c.sig, ["alg", "keyId", "value"]) || c.sig.alg !== "Ed25519" || !/^[0-9a-f]{128}$/.test(String(c.sig.value)))
    return { ok: false, why: "shape" };
  if (utcDay(c.issued) === null || utcDay(c.until) === null) return { ok: false, why: "shape" }; /* plant:a1-day-range */
  const rosterKey = DESK_RE.test(String(x.desk)) && doc.desk === x.desk && HEX64.test(String(x.deskKey))
    && Engine.deskRules().branchIdOf(String(x.deskKey)) === x.desk;
  if (!rosterKey || c.desk !== x.deskKey) return { ok: false, why: "desk" }; /* plant:a1-desk */
  if (!viaHolds(c.via, utcDay(c.issued), x) || c.sig.keyId !== c.via.key.id) return { ok: false, why: "delegation" }; /* plant:a1-via */
  let good = false;
  try { good = crypto.verify(null, certBytes(c), publicKeyOf(c.via.key.pub), Buffer.from(String(c.sig.value), "hex")); } catch { good = false; }
  if (!good) return { ok: false, why: "sig" }; /* plant:a1-sig */
  if (!must.every((k) => UNDERSTOOD.includes(k))) return { ok: false, why: "must" }; /* plant:must-understood */
  if (!HEX32.test(String(x.ref)) || c.licence !== x.ref) return { ok: false, why: "licence" }; /* plant:a1-ref */
  if (!(c.until > Number(x.now))) return { ok: false, why: "expired" }; /* plant:a1-until */
  return { ok: true, person: c.person, issued: c.issued, until: c.until }; /* plant:cr-seat-no-code */
}

/**
 * THIS STUDIO'S OWN SEAT CERTIFICATE, as its gate takes it (by ruling, Studio's gate rests on the sign-in's seat
 * certificate alone): `c` the certificate, `o` {key (this Studio's signing key's public half, 64 hex), now (ms: the floor's clock), and
 * viaHolds's o.trustedKey, o.revoked or o.file}. Judged as checkSeat judges a desk's, the desk being this key: its shape, unmarked or
 * marked a lead seat's (a sign-in's certificate carries the mark since the service signs it, one before it does not); the
 * delegation tracing to the root on the day it was issued and not revoked; the delegated key's signature; naming this key; not past
 * `until`. Answers checkSeat's {ok, ...} or {ok: false, why}.
 */
function checkOwnSeat(c, o) {
  const x = o || {};
  if (!HEX64.test(String(x.key))) return { ok: false, why: "desk" };
  const id = Engine.deskRules().branchIdOf(String(x.key));
  return checkSeat({ format: SEAT_FORMAT, desk: id, certificate: c }, Object.assign({}, x, { desk: id, deskKey: String(x.key),
    ref: plain(c) ? c.licence : "", own: true })); /* plant:own-seat */
}

/** The seat.json in the desk's folder at `folder` (the relay's mirror), parsed, or null where there is none or it
 *  is past the share's read cap or not plain JSON. */
function readSeat(folder, desk) {
  if (!DESK_RE.test(String(desk))) return null;
  try {
    return parsePlain(readWithin(path.join(path.resolve(String(folder)), "desks", String(desk), SEAT_FILE), TEAM_READ_MAX).toString("utf8").replace(/^\uFEFF/, ""));
  } catch { return null; }
}

/* ---- the book ------------------------------------------------------------------------------------------------------- */

const STATE_OF = Object.freeze({ expired: "expired", licence: "elsewhere" });

/**
 * One team's book after a look at the watch: `book` as kept ({desks: {id: entry}}), `opened` {desk id: {key, got}} for every desk
 * now on the roster, `got` what checkSeat made of its seat.json (null where it has none), `now` ms. An entry is {state, seat,
 * until, freed}, never a code (board 1017): "seated" with `seat` the certificate's person; "freed" where the lead freed that person's seat after the
 * certificate was issued (`freed` {seat, at}), until the desk brings a newer one; else "expired", "elsewhere", "bad" or "none",
 * holding no seat. `last` is the person a standing certificate last named on that desk, whatever its state now, so a removal
 * still knows whose admission to forget. A desk off the roster is forgotten. Pure: it sends and writes nothing.
 */
function seatBook(book, opened, now) {
  const was = plain(book) && plain(book.desks) ? book.desks : {};
  const roster = plain(opened) ? opened : {};
  const next = {};
  for (const desk of Object.keys(roster).sort()) {
    const old = plain(was[desk]) ? was[desk] : {};
    const freed = plain(old.freed) && typeof old.freed.seat === "string" && Number.isFinite(old.freed.at) ? old.freed : null;
    const got = roster[desk] ? roster[desk].got : null;
    const e = { state: "none", seat: "", until: 0 };
    const last = (typeof old.seat === "string" && old.seat) || (typeof old.last === "string" && old.last) || "";
    if (last) e.last = last;
    if (freed) e.freed = freed;
    if (got && got.ok === true) {
      if (freed && freed.seat === got.person && got.issued <= freed.at) e.state = "freed"; /* plant:a1-freed */
      else { Object.assign(e, { state: "seated", seat: got.person, until: got.until, last: got.person }); delete e.freed; } /* plant:cr-book-seated */
    } else if (got) e.state = STATE_OF[got.why] || "bad";
    next[desk] = e;
  }
  return { desks: next };
}

/** The book after the lead freed the seat `seat` (the certificate's person) at `now`: every desk that held it holds nothing, kept
 *  as it is on the roster, and is seated again only by a certificate issued after now. */
function seatFreed(book, seat, now) {
  const desks = plain(book) && plain(book.desks) ? book.desks : {};
  const at = Number.isFinite(now) ? now : Date.now();
  const out = {};
  for (const d of Object.keys(desks)) out[d] = desks[d] && desks[d].seat === seat
    ? Object.assign({}, desks[d], { seat: "", state: "freed", freed: { seat, at } }) : desks[d];
  return { desks: out };
}

/* ---- a member seated by their own Join (board 1017, fold 95's B) ------------------------------------------------------ */

/** Whether `row` of the lead's list (person/list) shows its person added, seated and on team `teamId`, the asker's own team, which alone the list names. */
function onTeamRow(row, teamId) {
  return plain(row) && HEX64.test(String(row.person))
    && row.added !== false /* plant:jd-added */ && row.team === teamId /* plant:jd-team */ && row.seated === true; /* plant:jd-seated */
}

/**
 * The people of relay team `teamId` (team-people.json's {team id: {person: entry}}, as `all`) after a read of the lead's list (person/list's rows,
 * `listed`, read at `listAt` ms). By ruling (one seamless step without codes to write down or share), an
 * invited member is seated by their own Join. The list names every person the lead's own admission placed on one of its own teams, whatever their
 * last sign-in (core.mjs person/list), so it is the whole of the team's Joins:
 *   - a person it shows added, seated and on this team is kept as {via: "join", at}, so the watch's admission (src/studio.mjs watchAdmit, `known`)
 *     lets their desk in at the door with nobody acting;
 *   - a kept Join it does not show so (seated false, another team, not added, or missing, as after a withdrawal by the owner or on the lead's
 *     other computer) goes;
 *   - a person the lead removed is taken back only where the service has acknowledged the removal (person/withdraw, of the licence or of this
 *     team alone: no `withdraw` or `unplace` still owed) at `ackAt`, and this list was asked after that: the service had then already taken
 *     them off the team, so a row placing them on it again is a place made after the removal, never one that merely still says seated. Both
 *     times are this computer's, one clock;
 *   - a read that names no row on this team at all (the lead's door not yet set at the service, so the list names none of its teams) drops
 *     nothing, but marks each kept Join `unsure` until a read naming the team confirms or drops it, so an unconfirmed Join does not count as
 *     a team the person is still in when the lead removes them elsewhere (the shell's inOtherTeams); the watch's second pass admits by the read's own rows alone (doorLook);
 *   - an entry by code is left as its admission wrote it.
 * Pure: the caller writes the answer; null where nothing changes.
 */
function joinedPeople(all, teamId, listed, listAt) {
  const book = plain(all) ? all : {};
  const mine = plain(book[teamId]) ? Object.assign({}, book[teamId]) : {};
  const rows = Array.isArray(listed) ? listed : [];
  let moved = false;
  const names = rows.some((row) => plain(row) && row.team === teamId); /* plant:jd-no-team */
  if (!names) {
    for (const p of Object.keys(mine)) {
      const e = mine[p];
      if (plain(e) && e.via === "join" && !Number.isFinite(e.removed) && e.unsure !== true) { mine[p] = Object.assign({}, e, { unsure: true }); moved = true; } /* plant:jd-unsure */
    }
    return moved ? Object.assign({}, book, { [teamId]: mine }) : null;
  }
  const on = new Map();
  for (const row of rows) if (onTeamRow(row, teamId)) on.set(row.person, row);
  for (const [p] of on) {
    const was = plain(mine[p]) ? mine[p] : null;
    if (was && !Number.isFinite(was.removed)) {
      if (was.unsure === true) { const sure = Object.assign({}, was); delete sure.unsure; mine[p] = sure; moved = true; }
      continue;
    }
    if (was && !(was.withdraw !== true && was.unplace !== true && Number.isFinite(was.ackAt) && Number(listAt) > was.ackAt)) continue; /* plant:jd-removed */
    mine[p] = { via: "join", at: Number.isFinite(listAt) ? listAt : Date.now() };
    moved = true;
  }
  for (const p of Object.keys(mine)) {
    const e = mine[p];
    if (plain(e) && e.via === "join" && !Number.isFinite(e.removed) && !on.has(p)) { delete mine[p]; moved = true; } /* plant:jd-drop */
  }
  return moved ? Object.assign({}, book, { [teamId]: mine }) : null;
}

/** Whether `row` of the lead's list, a person on team `teamId` with no computer there, was put on it before the last removal that was or may have been
 *  of them, at `off` (src/team-store.mjs offTime, 0 for never), `e` being their entry in team-people.json: only being put on the team again then lets
 *  them in. Where Studio did not know whose the computer was, someone who has yet to come reads the same. */
function offSince(row, teamId, e, off) {
  return off > 0 && plain(row) && row.team === teamId && !(row.placed > off) && !(plain(e) && e.via !== "join" && e.placed > off);
}

/** `all` with every kept Join that is not marked removed taken out: what the watch's first pass at a door admits by, so no desk is let in on a
 *  Join the service has not confirmed at this look. A removed mark stays, so a removed person stays out. */
function withoutJoins(all) {
  const book = plain(all) ? all : {};
  const out = Object.assign({}, book); /* a copy, so a reading's mark of a book that could not be read goes with it */
  for (const id of Object.keys(book)) {
    if (!plain(book[id])) { out[id] = book[id]; continue; }
    const m = {};
    for (const p of Object.keys(book[id])) {
      const e = book[id][p];
      if (!(plain(e) && e.via === "join" && !Number.isFinite(e.removed))) m[p] = e; /* plant:jd-without */
    }
    out[id] = m;
  }
  return out;
}

/**
 * ONE LOOK AT A RELAY TEAM'S DOOR (board 1017). The first pass admits by the people kept
 * without their Joins. Only where it refuses a request is the lead's list read, at or after the look's start, so the service is asked once per
 * look that holds a refused request and never on a quiet one; the Joins it names are kept, and a second pass admits by them. What that pass still
 * refuses is dropped at the relay. Where no read may be made now (its spacing, or none left in the store of them) nothing is dropped and a later look is asked for;
 * where no list is to be had at all (not signed in, not a relay team, never answered) the first pass's refusals are dropped, as before Joins were
 * read. The second pass admits by the Joins this read itself confirms, never by older kept ones, and is handed whom the read names on the team,
 * and since when ({person, placed}), on whose word alone a computer taken off it before that comes back. `o`: {team, lookAt, people() -> team-people
 * as kept, admit(people, named) -> the watch's answer, fresh(since) -> {at, people} | null | false, keep(people, at), drop(refused), relook(), knew(knocks)}, the last handed
 * whose the computers taken off are that the second pass refuses (watchAdmit's `knocks`). Its `waits` are refused and dropped by nobody: they stay for the leader to see.
 * One of those is asked about once: while every request refused is one the list was read for already, `asked` (a Map this function keeps, one a team) holding it
 * unchanged by `stampOf`, no read is made, and only a list read since for another reason (`newer(at)`) judges it again.
 * Answers {passes, read: "none" | "fresh" | "wait" | "no-list", dropped}.
 */
async function doorLook(o) {
  const toDrop = (r) => (Array.isArray(r.dropDoors) ? r.dropDoors : []).filter((x) => !(r.waits || []).includes(x.desk)); /* plant:knock-shown */
  const first = (await o.admit(withoutJoins(o.people()), [])) || {};
  const refused = Array.isArray(first.dropDoors) ? first.dropDoors : [];
  const asked = o.asked || new Map();
  if (!refused.length) { asked.clear(); return { passes: 1, read: "none", dropped: [] }; }
  const known = (x) => { const a = (first.waits || []).includes(x.desk) ? asked.get(x.desk) : null; return !!a && a.stamp === o.stampOf(x); }; /* plant:waits-once */
  const once = refused.every(known), got = once ? o.newer(Math.max(...refused.map((x) => asked.get(x.desk).at))) : await o.fresh(o.lookAt);
  if (once && !got) return { passes: 1, read: "none", dropped: [] };
  if (got === false) { await o.drop(toDrop(first)); return { passes: 1, read: "no-list", dropped: toDrop(first) }; }
  if (!got) { o.relook(); return { passes: 1, read: "wait", dropped: [] }; } /* plant:jd-wait */
  await o.keep(got.people, got.at);
  const bare = withoutJoins(o.people());
  const named = (Array.isArray(got.people) ? got.people : []).filter((row) => onTeamRow(row, o.team)).map((row) => ({ person: row.person, placed: row.placed }));
  const second = (await o.admit(joinedPeople(bare, o.team, got.people, got.at) || bare, named)) || {}; /* plant:jd-second */
  const still = toDrop(second);
  asked.clear();
  if (o.stampOf) for (const x of second.dropDoors || []) if ((second.waits || []).includes(x.desk)) asked.set(x.desk, { stamp: o.stampOf(x), at: got.at });
  if (Array.isArray(second.knocks) && second.knocks.length) await o.knew(second.knocks); /* plant:knock-knew */
  if (still.length) await o.drop(still); /* plant:jd-drop-after */
  return { passes: 2, read: "fresh", dropped: still };
}

/* THE READS OF THE LEAD'S LIST a look at the door may make: a store of READS_MOST that fills again by one every READ_BACK_MS, so a burst is served
   at once, nobody waits longer than that for a read, and no hour takes more than 45, under the route's sixty. */
const READS_MOST = 15, READ_BACK_MS = 2 * 60 * 1000;
/** The store at `now`, `{left, from}`, `from` being when the next read began to come back; `kept` as answered before, null for a full one.
 *  A clock set back counts from its new time. */
function readsAt(kept, now) {
  if (!kept) return { left: READS_MOST, from: now };
  const back = Math.floor((now - kept.from) / READ_BACK_MS);
  if (back < 0) return { left: kept.left, from: now }; /* plant:jd-clock-back */
  return kept.left + back >= READS_MOST ? { left: READS_MOST, from: now } : { left: kept.left + back, from: kept.from + back * READ_BACK_MS };
}
/** How long from `now` until the store holds a read. */
function readWait(kept, now) {
  const s = readsAt(kept, now);
  return s.left > 0 ? 0 : s.from + READ_BACK_MS - now;
}

export { readsAt, readWait, READS_MOST, READ_BACK_MS, hintFor, hintOf, orgOf, readSeat, checkSeat, checkOwnSeat, certBytes, seatBook, seatFreed, claimsOf, joinedPeople, withoutJoins, offSince, doorLook,
  DESKS_PER_PERSON, PROOF_MS, SEAT_FILE, SEAT_FORMAT, CERT_KIND, CERT_FORMAT, CERT_LINE };
