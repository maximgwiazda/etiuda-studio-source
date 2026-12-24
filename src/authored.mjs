/* A CATALOG ON A TEAM LED BY SOMEBODY ELSE THAN ITS AUTHOR. The team's leader signs a permission (the pinned blob.cjs authorsOf): this key may
 * write this one catalog here. It stands in the team file, the team's server holds the same, and every desk and the leader's Studio takes the
 * author's revisions under it. This module is both sides of it in Studio:
 *
 *   the leader's  permissions made, signed again when the team's key moves, and taken out; the revisions taken kept, so that one goes back,
 *                 signed by the leader, when the author is stopped;
 *   the author's  one revision sealed to the team's box and sent, which reads nothing of the team.
 *
 * WHAT IS KEPT ON THE LEADER'S COMPUTER stands beside the teams file, one file a catalog: authored/<team>/<catalog>.json
 *   {catalog, offer, name, author, ask: {offer, catalog, key, box, file} once this leader said yes here, kept: [{rev, edition, sig, lead, sealed}],
 *    ended: {at, by} where it ended by itself and the leader has not said what stands, stop: the revision settled on, done: until that is told}
 * `kept` oldest first, each sealed as the team's own files are. Only what this Studio itself took is in it. */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import * as Engine from "./engine.mjs";
import { openItem } from "./authored-pass.mjs";
import { catalogFiles } from "./kept-apart.mjs";
import { signCatalog, signatureHolds, keyIdFor } from "./sign.mjs";

const { writeWhole, refusedRead, patiently, readOwn } = createRequire(import.meta.url)("./whole-write.cjs");
const TEAM_RE = /^t-[0-9a-f]{16}$/, CATALOG_RE = /^[a-z0-9][a-z0-9-]{2,63}$/, ID_RE = /^[0-9a-f]{32}$/, HEX64 = /^[0-9a-f]{64}$/;
const KEPT_MOST = 4;
const blob = () => Engine.relayRules().blob;
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const parsed = (text) => { try { const d = JSON.parse(String(text).replace(/^\uFEFF/, "")); return d && typeof d === "object" && !Array.isArray(d) ? d : null; } catch { return null; } };
/** The one file of a team an author's catalog stands at: its name as it was offered and its whole id, so that both sides make the same one and no
 *  other catalog shares it. The author sees no file of the team. */
const authorFile = (catalog, name) => (String(name || "").normalize("NFC").replace(/[^\p{L}\p{N} _-]+/gu, " ").replace(/ +/g, " ").trim().slice(0, 60).trim() || "Catalog") + " " + String(catalog) + ".ec";

/* ---- what the leader's computer keeps -------------------------------------------------------------------------------- */

const booksAt = (teamsFile, team) => {
  if (!TEAM_RE.test(String(team))) throw new Error("a team is named by its id");
  return path.join(path.dirname(path.resolve(teamsFile)), "authored", String(team));
};
const bookAt = (teamsFile, team, catalog) => {
  if (!CATALOG_RE.test(String(catalog))) throw new Error("a catalog is named by its id");
  return path.join(booksAt(teamsFile, team), String(catalog) + ".json");
};
/* One catalog's record, null where there is none or it does not read; throws where the system will not let it be read, so nothing is written
   over what it kept. */
function readBook(teamsFile, team, catalog) {
  let b = null;
  try { b = parsed(readOwn(bookAt(teamsFile, team, catalog), "utf8")); } catch (e) { if (refusedRead(e)) throw e; b = null; }
  return b && b.catalog === catalog ? Object.assign(b, { kept: Array.isArray(b.kept) ? b.kept : [] }) : null;
}
function writeBook(teamsFile, team, book) {
  const at = bookAt(teamsFile, team, book.catalog);
  fs.mkdirSync(path.dirname(at), { recursive: true });
  writeWhole(at, JSON.stringify(book, null, 1) + "\n");
  return book;
}
function dropBook(teamsFile, team, catalog) { fs.rmSync(bookAt(teamsFile, team, catalog), { force: true }); }
/** Every catalog somebody else writes, or wrote, on the team, as this computer keeps it. Throws where the folder or a record cannot be
 *  read: a list short of one would have the page and the server's pass take it as not there. `passing`, for what is only shown: a record
 *  that cannot be read is left out. */
function booksOf(teamsFile, team, passing) {
  let names = [];
  const at = booksAt(teamsFile, team);
  try { names = patiently(at, () => fs.readdirSync(at)); } catch (e) { if (refusedRead(e)) throw e; return []; }
  return names.filter((n) => /\.json$/.test(n) && CATALOG_RE.test(n.slice(0, -5))).sort().map((n) => {
    try { return readBook(teamsFile, team, n.slice(0, -5)); } catch (e) { if (passing && refusedRead(e)) return null; throw e; }
  }).filter(Boolean);
}
/** The leader's own highest of the revisions kept: a desk takes nothing under the leader's name below a number it has had under it. */
const highestOwn = (kept) => kept.filter((k) => k.lead).sort((a, b) => b.rev - a.rev)[0] || null;
/** One revision kept as it is taken, `sealed` its bytes as the mirror has them. The one kept last is not kept twice, and the leader's own
 *  highest stays however many come after it. */
function keepRevision(teamsFile, team, catalog, text, sealed, lead) {
  const doc = parsed(text), book = readBook(teamsFile, team, catalog);
  if (!book || book.done || !doc || doc.id !== catalog || !doc.sig || typeof doc.sig.value !== "string" || typeof sealed !== "string") return false;
  const last = book.kept[book.kept.length - 1];
  if (last && last.sig === doc.sig.value) return false;
  const all = book.kept.filter((k) => k.sig !== doc.sig.value).concat([{ rev: Number(doc.rev) || 0, edition: String(doc.date || ""), sig: doc.sig.value, lead: lead === true, sealed }]);
  const late = all.slice(-KEPT_MOST), own = highestOwn(all);
  book.kept = !own || late.includes(own) ? late : [own].concat(late.slice(1)); /* plant:au-keep-own */
  writeBook(teamsFile, team, book);
  return true;
}
/** Before a leader's own new key takes the team, which leaves every permission behind (withHandover): what stands is kept as this leader's yes, so the
 *  next sync signs each again under the new key, whichever computer of theirs accepted it. One settled here is not taken up again. */
function keepAsks(teamsFile, team, rt) {
  for (const r of blob().authorsOf(team, rt)) {
    const was = readBook(teamsFile, team.id, r.catalog);
    if (was && was.done && was.offer === r.id) continue;
    writeBook(teamsFile, team.id, Object.assign({ name: "", author: "", kept: [] }, was && !was.done ? was : {}, { catalog: r.catalog, offer: r.id,
      ask: { offer: r.id, catalog: r.catalog, name: (was && was.name) || "", key: r.public, box: r.box, file: r.file } }));
  }
}
/** The text of one of the team's files, opened with `keys` ({epoch: key}) where it is sealed, or "". */
function openedText(raw, keys) {
  const S = Engine.sealRules(), doc = parsed(raw);
  if (!doc) return "";
  if (doc.kind !== S.SEALED_KIND) return String(raw);
  const key = keys ? keys[doc.epoch] : null;
  if (!key) return "";
  try { const t = S.openSealed(Buffer.from(key), doc); return typeof t === "string" ? t : ""; } catch { return ""; }
}
/** The catalog's file in the team's folder, {name, raw, text, doc}, under whatever name it has, or null. `strict` throws the refusal of a read
 *  where the catalog is in none of the files that could be read. */
function standing(folder, catalog, keys, strict) {
  let names = [], held = null;
  try { names = patiently(folder, () => catalogFiles(folder)); } catch (e) { if (strict && refusedRead(e)) throw e; return null; }
  for (const name of names) {
    let raw = "";
    try { raw = readOwn(path.join(folder, name), "utf8"); } catch (e) { if (refusedRead(e)) held = e; continue; }
    const text = openedText(raw, keys), doc = text ? parsed(text) : null;
    if (doc && doc.id === catalog) return { name, raw, text, doc };
  }
  if (strict && held) throw held; /* plant:au-standing-held */
  return null;
}
/** What a stop has to choose from: {now, back, keep}, `now` the revision the team has and `back` the one kept before it, each {rev, edition}, or null;
 *  `keep` whether `now` can stand under the leader's name. Neither goes below the leader's own number, which every desk would refuse in silence. */
function choices(book, here) {
  const sig = here && here.doc.sig ? String(here.doc.sig.value || "") : "", at = book.kept.findIndex((k) => k.sig === sig);
  const earlier = at < 0 ? book.kept : book.kept.slice(0, at), last = earlier[earlier.length - 1] || null, own = highestOwn(book.kept), rev = here ? Number(here.doc.rev) || 0 : 0;
  const before = own && (!last || last.rev < own.rev) ? own : last, back = before && before.sig !== sig ? before : null; /* plant:au-back-own */
  return { now: here ? { rev, edition: String(here.doc.date || ""), sig } : null, back: back ? { rev: back.rev, edition: back.edition, sig: back.sig } : null, keep: !own || rev >= own.rev }; /* plant:au-keep-low */
}
/**
 * What a catalog of the leader's own may be made from: {ok: true, catalog, team, rev, name, text}, the revision of `catalog` that stands on the team;
 * or {ok: false, why}: "offer" where no accepted offer stands, "unread" where no revision opens, "signed" where neither the author's key nor the
 * leader's own signed it (an author offering again under a new key, before publishing under it). A file another program holds throws.
 * `team` is the verified team file, null where it does not read; `o` {rt, folder, keys, offers as permissionsNow takes them, own: the leader's public key}.
 */
function copyable(teamsFile, team, catalog, o) {
  if (!team) return { ok: false, why: "unread" };
  const book = readBook(teamsFile, team.id, catalog), said = book && o.offers ? o.offers.find((x) => x.offer === book.offer) : null;
  const row = book ? blob().authorsOf(team, o.rt).find((r) => r.catalog === catalog && r.id === book.offer) : null;
  /* A leader's own new key leaves the permission behind until the next sync signs it again (keepAsks). */
  const asked = book && book.ask && said && said.accepted && said.key === book.ask.key ? said.key : "", author = row ? row.public : asked;
  if (!author || book.done || book.ended || (said && (said.ended || !said.accepted))) return { ok: false, why: "offer" }; /* plant:au-copy-over */
  const here = standing(o.folder, catalog, o.keys, true), rev = here ? here.doc.rev : 0;
  if (!Number.isSafeInteger(rev) || rev < 1) return { ok: false, why: "unread" };
  if (![author, o.own].some((k) => signatureHolds(here.doc, k))) return { ok: false, why: "signed" }; /* plant:au-copy-signed */
  return { ok: true, catalog, team: team.id, rev, name: String(book.name || here.doc.name || ""), text: here.text };
}

/* ---- the permission ---------------------------------------------------------------------------------------------------- */

/** One permission of the leader `open` for the offer `ask` ({offer, catalog, name, key, box}, or {file} where it has one), on the team at `epoch`. */
function permission(ask, o) {
  const B = blob(), pair = B.authorBox(o.teamKey, o.rt, o.epoch);
  if (!pair || !ID_RE.test(String(ask.offer)) || !CATALOG_RE.test(String(ask.catalog)) || !HEX64.test(String(ask.key)) || !HEX64.test(String(ask.box))) return null;
  const by = { kind: B.AUTHOR_KIND, format: 1, id: ask.offer, team: o.team, rt: o.rt, slot: B.authorSlot(o.rt, ask.catalog), author: { keyId: keyIdFor(ask.key), public: ask.key, box: ask.box },
    lead: o.open.public, box: pair.public, epoch: o.epoch, t: Math.floor(o.t) };
  by.sig = crypto.sign(null, B.authorBytes(by), o.open.privateKey).toString("hex");
  return B.authorGenuine(by, o.open.public) ? { catalog: ask.catalog, file: ask.file || authorFile(ask.catalog, ask.name), by } : null;
}
/**
 * The team file's permissions as they should stand: {rows, added, ended}, `rows` null where the file already says so. One stands while its offer
 * does; it is signed again, under its own id, where the team's key has moved; and one is added only for an offer this leader accepted on this
 * computer (`asks`) that the licence service says is accepted. `offers` is what that service last said of this team, null while it has not; it may
 * be older than an offer another computer of this leader accepted, so one it does not name is not over. One in `doneHere`, the offers this computer
 * has stopped, goes though another computer signed it again; one in `endedThere`, over at the team's server, is not signed again.
 */
function permissionsNow(team, o) {
  const has = blob().authorsOf(team, o.rt), rows = [], ended = [], added = [], offerOf = (id) => o.offers.find((x) => x.offer === id), done = o.doneHere || [];
  for (const r of has) {
    const said = o.offers ? offerOf(r.id) : null, over = (o.endedThere || []).includes(r.id);
    if (done.includes(r.id)) continue; /* plant:au-done-here */
    if (over || (said && said.ended)) { ended.push({ catalog: r.catalog, offer: r.id, by: said && said.by ? said.by : "gone" }); continue; } /* plant:au-ended */
    const row = r.epoch === team.epoch ? { catalog: r.catalog, file: r.file, by: r.by }
      : permission({ offer: r.id, catalog: r.catalog, file: r.file, key: r.public, box: r.box }, Object.assign({ team: team.id, epoch: team.epoch }, o)); /* plant:au-epoch */
    rows.push(row || { catalog: r.catalog, file: r.file, by: r.by });
  }
  for (const a of o.asks || []) {
    const said = o.offers ? offerOf(a.offer) : null;
    if (!said || said.ended || !said.accepted || said.key !== a.key || said.box !== a.box || said.catalog !== a.catalog || rows.some((r) => r.catalog === a.catalog)) continue; /* plant:au-asked */
    if (done.includes(a.offer) || (o.endedThere || []).includes(a.offer)) continue; /* plant:au-asked-over */
    const row = permission(a, Object.assign({ team: team.id, epoch: team.epoch }, o));
    if (row) { rows.push(row); added.push(a.catalog); }
  }
  const C = Engine.relayRules().channel;
  return { rows: C.canon(rows) === C.canon(Array.isArray(team.authors) ? team.authors : []) ? null : rows, added, ended };
}
/** An author's revision signed by the leader in its place: the catalog's own text and number, under the leader's key. */
async function signedByLead(text, open) {
  const doc = parsed(text);
  if (!doc) return null;
  delete doc.sig;
  return JSON.stringify(await signCatalog(doc, { privateKey: open.privateKey, keyId: open.keyId }), null, 1) + "\n";
}

/* ---- the author's side ------------------------------------------------------------------------------------------------- */

async function ask(o, method, tail, headers, body) {
  let res = null;
  try { res = await o.request(method, String(o.url).replace(/\/+$/, "") + "/t/" + o.rt + "/" + tail, headers, body); } catch { return { status: 0, json: null }; }
  let json = null;
  try { json = JSON.parse(Buffer.from(res && res.bytes ? res.bytes : []).toString("utf8")); } catch { json = null; }
  return { status: res ? res.status : 0, json, why: json && typeof json.error === "string" ? json.error : "" };
}
/** The author's session on that team: {ok, session, authors}, `authors` its own rows there and nothing else of the team; or {ok: false, why}. */
async function authorHello(o) {
  const C = Engine.relayRules().core, type = { "content-type": "application/json" };
  const hello = await ask(o, "POST", "hello", type, Buffer.from("{}"));
  const challenge = hello.status === 200 && hello.json ? String(hello.json.challenge || "") : "";
  if (!ID_RE.test(challenge)) return { ok: false, why: hello.why || "server" };
  const seat = typeof o.seat === "function" ? o.seat() : null, body = { challenge, key: o.open.keyId, pub: o.open.public, sig: crypto.sign(null, C.helloBytes(o.rt, challenge, o.open.keyId), o.open.privateKey).toString("hex") };
  const r = await ask(o, "POST", "session", type, Buffer.from(JSON.stringify(seat ? Object.assign(body, { seat }) : body)));
  return r.status === 200 && r.json && HEX64.test(String(r.json.session)) ? { ok: true, session: r.json.session, authors: Array.isArray(r.json.authors) ? r.json.authors : [], passed: Array.isArray(r.json.passed) ? r.json.passed : [] } : { ok: false, why: r.why || "server" };
}
/* The author's own row for this offer, held to what the licence service said of the team: a permission another key signed, or one for another
   key, team or catalog, is none, so nothing is ever sealed to a box the team's leader did not sign for. */
function rowFor(rows, o) {
  const B = blob(), slot = B.authorSlot(o.rt, o.catalog);
  const r = rows.find((x) => x && x.by && x.by.slot === slot && x.by.id === o.offer);
  if (!r || !(o.leads || []).includes(r.by.lead) || !B.authorGenuine(r.by, r.by.lead)) return null; /* plant:au-lead-known */
  return r.by.team === o.team && r.by.rt === o.rt && r.by.author.public === o.open.public && r.by.author.box === o.box.public ? r : null;
}
/**
 * One look at what a team's leader passed on to this author under `o.offer`, and the author's answers left there. `o` as sendAuthored's, with `box` this key's
 * own {public, secretKey}, `known` and `answers` as src/authored-passed.mjs dueTo gives them. {ok: true, here: [id], got: [{id, sha, item}], told: [id]}: an
 * item is taken only under that leader's own signature of its very text, so none the server made or changed is ever shown. {ok: false} says nothing of any.
 */
async function passedLook(o) {
  const C = Engine.relayRules().core, s = await authorHello(o), row = s.ok ? rowFor(s.authors, o) : null;
  if (!row) return { ok: false, over: !s.ok ? s.why === "bad-signature" || s.why === "author-ended" : true };
  const act = (body) => ask(o, "POST", "passed/item", { authorization: "Bearer " + s.session, "content-type": "application/json" }, Buffer.from(JSON.stringify(body)));
  const here = s.passed.filter((m) => m && m.offer === o.offer && ID_RE.test(String(m.id))).map((m) => m.id), out = { ok: true, here, got: [], told: [] };
  /* The hash the list names is a reason to fetch and no more: what was fetched is held to the leader's signature below. */
  const now = new Map(s.passed.filter((m) => m).map((m) => [m.id, m.sha]));
  for (const a of o.answers || []) {
    if (!here.includes(a.id) || now.get(a.id) !== a.sha) continue; /* plant:pa-answer-now */
    const r = await act({ id: a.id, said: a.answer, sig: crypto.sign(null, C.passedAnswerBytes(o.rt, o.offer, a.id, a.sha, a.answer), o.open.privateKey).toString("hex") });
    /* Answered already, on this author's other computer or before an answer was lost: it is over either way. */
    if (r.status === 200 || r.why === "superseded") out.told.push(a.id);
  }
  for (const id of here) {
    if ((o.known || []).some((k) => k.id === id && k.sha === now.get(id))) continue; /* plant:pa-fetch-new */
    const r = await act({ id });
    if (r.status !== 200 || !r.json || typeof r.json.ct !== "string") continue;
    const sum = sha(r.json.ct);
    if (!signedBy(row.by.lead, C.passedItemBytes(o.rt, o.offer, id, sum), r.json.by)) continue; /* plant:pa-lead-signed */
    const item = openItem(r.json.ct, row.by, id, o.catalog, o.box.secretKey);
    if (item && item.to) out.got.push({ id, sha: sum, item });
  }
  return out;
}
const PUB_SPKI = Buffer.from("302a300506032b6570032100", "hex");
function signedBy(pub, bytes, sig) {
  try { return /^[0-9a-f]{128}$/.test(String(sig)) && crypto.verify(null, bytes, crypto.createPublicKey({ key: Buffer.concat([PUB_SPKI, Buffer.from(pub, "hex")]), format: "der", type: "spki" }), Buffer.from(sig, "hex")); } catch { return false; }
}
/** A refusal of the team's server in the row's own word; an answer without one is no answer. */
const REFUSED_AS = { "not-enrolled": "leader", "author-ended": "leader", epoch: "leader", "team-lapsed": "licence", revoked: "licence", capped: "licence", "trial-over-paid": "licence",
  "seat-lapsed": "seat", "bad-grant": "seat", "blob-size": "size", "team-size": "full", server: "server" };
const refusedAs = (why) => (why ? REFUSED_AS[why] || "refused" : "server"); /* plant:au-refused-as */
/**
 * One revision sent to a team led by somebody else. `o` {url, rt, team, catalog, name, offer, leads, text, open, box {public}, agree(peer), seat(),
 * request, clock}. {ok: true, rev} once the server has it, an answer lost on the way included; or {ok: false, why}: "other" where the team has a
 * revision of that number or a later one from another computer, which no retry mends; "leader" where no permission stands there for it now;
 * "size" and "number" of a revision too large, or numbered too far above the last (the relay's AUTHOR_REV_JUMP); what the server said else, as
 * refusedAs names it; "server" only where it gave no answer. The blob's id is made from the offer and the revision: the same one sent again
 * is known as the same, and one the server has taken before goes again under a new offer.
 */
async function sendAuthored(o) {
  const B = blob(), doc = parsed(o.text), rev = doc ? Number(doc.rev) : 0;
  if (!doc || doc.id !== o.catalog || !Number.isSafeInteger(rev) || rev < 1 || !signatureHolds(doc, o.open.public)) return { ok: false, why: "again" };
  let floor = 0;
  for (let round = 0; round < 3; round++) {
    const s = await authorHello(o);
    if (!s.ok) return { ok: false, why: s.why === "bad-signature" ? "leader" : refusedAs(s.why) };
    const row = rowFor(s.authors, o);
    if (!row) return { ok: false, why: "leader" };
    const id = sha(["etiuda-author-blob", o.rt, row.by.slot, o.offer, sha(o.text)].join("\n")).slice(0, 32); /* plant:au-blob-offer */
    if (row.last === id) return { ok: true, rev };
    if (row.rev >= rev) return { ok: false, why: "other" }; /* plant:au-other */
    if (rev - row.rev > B.AUTHOR_REV_JUMP) return { ok: false, why: "number" };
    const key = B.authorSealKey(o.agree(row.by.box), { rt: o.rt, slot: row.by.slot, public: o.open.public, authorBox: o.box.public, box: row.by.box, epoch: row.by.epoch });
    if (!key) return { ok: false, why: "leader" };
    const b = B.seal({ relayTeamId: o.rt, epoch: row.by.epoch, teamKey: key, writer: { keyId: o.open.keyId, privateKey: o.open.privateKey }, path: authorFile(o.catalog, o.name), body: o.text,
      counter: Math.max(Math.floor(o.clock()) + round, (row.at || 0) + 1 + round, floor + 1), kind: "file", supersedes: row.cur, id });
    const meta = { v: 1, id: b.id, supersedes: b.supersedes, epoch: b.epoch, writer: o.open.keyId, counter: b.counter, del: false, sig: b.signature, nonce: b.nonce, place: "author:" + row.by.slot, rev };
    const r = await ask(o, "PUT", "b/" + b.id, { authorization: "Bearer " + s.session, "content-type": "application/octet-stream", "etiuda-blob": Buffer.from(JSON.stringify(meta), "utf8").toString("base64url") }, b.ciphertext);
    if (r.status === 200) return { ok: true, rev };
    /* A try made while this computer's clock was ahead left the server a higher number than the clock gives now. */
    if (r.why === "replay-counter" && Number.isSafeInteger(r.json.floor)) floor = r.json.floor; /* plant:au-counter-floor */
    /* The leader's Studio sealed the slot's file again, or the last try landed: asked afresh, and judged by what stands there then. */
    if (!["superseded", "replay-rev", "replay-counter", "outside-place"].includes(r.why)) return { ok: false, why: refusedAs(r.why) };
  }
  return { ok: false, why: "refused" };
}

export { authorFile, readBook, writeBook, dropBook, booksOf, keepRevision, keepAsks, openedText, standing, choices, copyable, permission, permissionsNow, signedByLead, authorHello, rowFor, passedLook, sendAuthored };
