/* PASSING ON WHAT AN AGENT SUGGESTED TO THE AUTHOR OF THE CATALOG, AND THEIR ANSWER BACK. The leader's Studio makes an item of a row of Review and gives it
 * to its team's server, sealed for that author (src/authored-pass.mjs); the author's Studio fetches it at its own look, never by a push, and it waits in
 * their Review as that leader's suggestion. Nothing vanishes: an item the server no longer has and nobody answered waits again where it came from. */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import * as Engine from "./engine.mjs";
import * as Pass from "./authored-pass.mjs";
import { nameOf } from "./authored-answers.mjs";
import { readPassed, writePassed, readPassedIn, writePassedIn } from "./passed-store.mjs";
import { reviewProposal, applyChanges, keyFor, namedBy, parseKey, readLog, writeLog, placeAt, passedAs, clone } from "./review.mjs";
import { collectDeskFlags, flagDigest, readFlagStore } from "./flags.mjs";
import { editionsIn, archivedCatalog, readProject } from "./publish.mjs";
import { writeWhole } from "./whole-write.cjs";
import { jsonText } from "./plain-json.mjs";

const { baseHeld } = createRequire(import.meta.url)("./authored-place.cjs");
const UNDO_MS = 60 * 1000, INBOX = "inbox", DAY = 24 * 3600 * 1000;
/* The most one call to the server carries, under its 256 KB with the rest of the body: cut by bytes, since a few items may fill it. */
const CALL_MOST = 200 * 1024;
const sha = (text) => crypto.createHash("sha256").update(text).digest("hex");
const core = () => Engine.relayRules().core;
const PUB = Buffer.from("302a300506032b6570032100", "hex");
function verified(pub, bytes, sig) {
  try { return /^[0-9a-f]{128}$/.test(String(sig)) && crypto.verify(null, bytes, crypto.createPublicKey({ key: Buffer.concat([PUB, Buffer.from(pub, "hex")]), format: "der", type: "spki" }), Buffer.from(sig, "hex")); } catch { return false; }
}

/* ---- the leader's side ---- */

/**
 * The items of one press, each of what the page showed: [{id, item, rows}] or [{id, item, card, f}], or {why}: "changed" where a row is no longer as it was
 * shown, "base" where the revision it was made from is not on this computer, "not" where it is of something that does not go. `pick` {file, seen: {row:
 * fingerprint}} or {card, f}; `o` {key, offer, teamKeys, and what collectDeskFlags takes}. The number is of the permission too: under a later one the same row
 * is another item, so an answer kept under the first stands in the way of nothing.
 */
async function itemsFor(home, pick, o) {
  const F = await Engine.format(), project = readProject(home), catalog = String(project.draft.id);
  if (pick.file) {
    const r = await reviewProposal({ project: home, file: pick.file, rules: [], write: false, teamKeys: o.teamKeys }), want = Object.entries(pick.seen || {});
    if (!r.ok || !r.desk || !want.length) return { why: "changed" };
    const base = baseHeld(home, r.desk.grew && r.desk.grew.sha);
    if (!base || r.unshown) return { why: "base" }; /* plant:pa-base */
    const rows = want.map(([key, fp]) => r.pending.find((c) => c.key === key && c.fingerprint === fp));
    if (rows.some((c) => !c)) return { why: "changed" };
    const all = withBrought(rows, r.changes);
    const item = Pass.changesItem(catalog, all, { rev: Number(base.rev) || 0, sha: Pass.sumOf(base, F) });
    if (!item) return { why: "not" };
    const of = [...rows].sort((a, b) => a.key.localeCompare(b.key));
    return { items: [{ id: nameOf(o.key, r.desk.id, "passed " + o.offer + " " + of.map((c) => c.key).join(" "), of.map((c) => c.fingerprint).join(" ")), item, rows: all.map((c) => ({ desk: r.desk.id, key: c.key, fingerprint: c.fingerprint })) }] };
  }
  /* One item a note: what several agents said in the same words, or with none, is one, and how many said it stays here. */
  const { entries } = collectDeskFlags(home, o), shown = new Set(pick.f || []), by = new Map();
  for (const e of entries) for (const x of e.flags) {
    const f = flagDigest(x.r);
    if (x.card !== pick.card || !shown.has(f)) continue;
    const k = JSON.stringify([x.lang, x.seen, x.note || ""]), had = by.get(k) || { flag: x, f: [] };
    had.f.push(f); by.set(k, had);
  }
  const items = [...by.values()].map(({ flag, f }) => { const list = [...new Set(f)].sort(); return { id: nameOf(o.key, "flag " + o.offer, list[0], list.join(" ")), item: Pass.flagItem(catalog, flag), card: pick.card, f: list }; });
  return items.length && items.every((x) => x.item) ? { items } : { why: "changed" };
}

/** `rows` with the new categories and scenarios among `changes` that a reply of theirs names: without one the author could not take the reply as it is. */
function withBrought(rows, changes) {
  const brings = new Set(rows.flatMap(namedBy).map(String));
  return changes.filter((c) => c.scope === "tag" && c.op === "add" && brings.has(String(c.id)) && !rows.includes(c)).concat(rows); /* plant:pa-brings */
}
/* The hash of a text under a number that another has replaced, or that was taken back: an answer to it, however genuine, is to a question no longer asked. */
function spend(store, id, was) {
  const row = store.spent.find((x) => x.id === id) || { id, shas: [] };
  if (!was || row.shas.includes(was)) return;
  store.spent = store.spent.filter((x) => x.id !== id).concat([{ id, shas: [was].concat(row.shas).slice(0, 20) }]).slice(-500);
}
/** `items` for permission `by`, each sealed and its hash kept beside the catalog before anything is sent. Those to send. One whose sending was never heard of is
 *  sealed anew: its text may have been taken back since from another computer, which believes no answer to that one again. Each keeps whose keys it went under
 *  and its answer's own secret, so an answer is known for the author's once the permission or the leader's key has gone. */
function prepared(home, items, by, key, now) {
  const store = readPassed(home), out = [];
  for (const x of items) {
    const had = store.items.find((y) => y.id === x.id && y.offer === by.id);
    if (had && had.sent && !had.back) continue;
    const ct = Pass.sealItem(x.item, by, x.id, Pass.replyBox(key, x.id).public); /* plant:pa-new-text */
    if (!ct) return { why: "size" };
    if (had && had.back) spend(store, x.id, had.sha);
    const next = Object.assign({ id: x.id, offer: by.id, sha: sha(ct), sent: false, at: now, lead: by.lead, author: by.author.public, seed: Pass.replySeed(key, x.id) }, x.rows ? { rows: x.rows } : { card: x.card, f: x.f });
    store.items = store.items.filter((y) => y.id !== x.id).concat([next]);
    out.push(Object.assign({ ct }, next));
  }
  writePassed(home, store);
  return { send: out };
}
/* As many calls as their bytes and their number need. */
function cut(items) {
  const out = [[]], most = core().ADDRESSED_MAX; let n = 0;
  for (const x of items) { if (n && (n + x.ct.length > CALL_MOST || out[out.length - 1].length >= most)) { out.push([]); n = 0; } out[out.length - 1].push(x); n += x.ct.length; } /* plant:pa-bytes */
  return out.filter((l) => l.length);
}
/** Whose keys each item this computer has a record of went under, by its number: {offer, lead, author, seed?, catalog}. `homes` [{catalog, home}]. */
function keysKept(homes) {
  const out = new Map();
  for (const h of homes) {
    let s = null;
    try { s = readPassed(h.home); } catch { continue; }
    for (const x of s.list.concat(s.items)) if (x.lead && x.author) out.set(x.id, { offer: x.offer, lead: x.lead, author: x.author, seed: x.seed, catalog: h.catalog });
  }
  return out;
}
/** What the server said of every item, `rows`, each held to what this leader and the author signed: [{id, offer, sha, lead, author, at, until, said?}]. `authors`
 *  are the standing permissions, `keyOf(catalog)` answersKey. An answer whose permission is over, or that came before the leader's key was replaced, is held to
 *  the keys this computer kept of that item (`kept`, keysKept), never to one the server names. A row whose signatures do not hold says nothing; one with an
 *  answer that does not read is `unread`. */
function listOf(rows, authors, rt, leadPub, keyOf, kept) {
  const C = core(), out = [];
  for (const m of Array.isArray(rows) ? rows : []) {
    if (!m || !/^[0-9a-f]{32}$/.test(String(m.id))) continue;
    const signed = (pub) => verified(pub, C.passedItemBytes(rt, m.offer, m.id, m.sha), m.by), a = authors.find((r) => r.id === m.offer), had = kept && kept.get(m.id);
    const own = a && signed(leadPub) ? { lead: leadPub, author: a.public, catalog: a.catalog } : m.said && had && had.offer === m.offer && signed(had.lead) ? had : null; /* plant:pa-own-item */
    if (!own) continue;
    const row = { id: m.id, offer: m.offer, sha: m.sha, lead: own.lead, author: own.author, at: Number(m.at) || 0, until: Number(m.until) || 0 };
    if (m.said) {
      const seed = had && had.offer === m.offer && had.lead === own.lead ? had.seed : undefined;
      const said = verified(own.author, C.passedAnswerBytes(rt, m.offer, m.id, m.sha, m.said), m.sig) ? Pass.openAnswer(m.said, keyOf(own.catalog), rt, m.offer, m.id, m.sha, seed) : ""; /* plant:pa-answer-sig */
      if (said) row.said = said; else row.unread = true;
    }
    out.push(row);
  }
  return out;
}
/* What of an item gone from the server is known: that nobody answered it, or nothing. An answer is kept there as long again as a text, so one given since
   this computer last looked would still be there, unless it looked that long ago; and one it could not read was an answer. */
const SEEN_MS = 28 * DAY;
const backAs = (x, now) => (!x.unread && now - (Number(x.seen) || Number(x.at) || 0) < SEEN_MS ? true : "late"); /* plant:pa-back-late */
/** This computer's record of the catalog at `home` brought in line with the server's list of its permission's items; whether it changed. `offer` is the
 *  permission that stands, or "". One sent, not listed and not answered has come back: at its keep's end or with its permission it waits again and says so,
 *  and before that this leader took it back on another computer. One not heard of yet stays so: it may be on its way. Whether its author had an answer on the way when a permission ended is not known here. */
function heard(home, said, offer, now) {
  const store = readPassed(home), items = [], ours = new Set(store.list.map((m) => m.id));
  const old = said.filter((m) => (store.spent.find((x) => x.id === m.id) || { shas: [] }).shas.includes(m.sha)), list = said.filter((m) => !old.includes(m)); /* plant:pa-spent */
  /* A text the server had and has no more, or has another in place of, unanswered: taken back, or come back. From now on that very text is not answered. */
  for (const x of store.items.concat(store.list)) {
    const m = list.find((y) => y.id === x.id);
    if (!x.said && (m ? m.sha !== x.sha : x.sent !== false && !said.some((y) => y.id === x.id))) spend(store, x.id, x.sha); /* plant:pa-replaced */
  }
  for (const x of store.items) {
    const m = list.find((y) => y.id === x.id && y.offer === x.offer);
    if (m && (!m.said || !x.said)) {
      const y = Object.assign({}, x, { sent: true, sha: m.sha, until: m.until, seen: now - (Number(x.seen) || 0) > DAY ? now : x.seen }, m.said ? { said: m.said, saidAt: now } : {}, m.unread ? { unread: true } : {});
      for (const k of ["back"].concat(m.said ? ["seed", "unread"] : [])) delete y[k];
      items.push(y);
    } else if (m || x.said || x.back || old.some((y) => y.id === x.id)) items.push(x);
    else if (x.sent && (x.offer !== offer || (x.until && now >= x.until))) { const y = Object.assign({}, x, { sent: false, back: x.offer !== offer ? "late" : backAs(x, now) }); items.push(y); } /* plant:pa-back */
    else if (!x.sent && x.offer === offer) items.push(x); /* plant:pa-unheard-kept */
  }
  return writePassed(home, { items, spent: store.spent, list: list.filter((m) => m.offer === offer || (m.said && ours.has(m.id))).map(({ id, offer: o, sha: of, lead, author, at, until, said: how }) => Object.assign({ id, offer: o, sha: of, lead, author, at, until }, how ? { said: how } : {})) });
}
/** Every catalog's record in `homes` [{catalog, home}] brought in line with the server's list, each by itself: one that does not read stays as it was, is told
 *  to `bad`, and holds up none of the others. Whether any changed. */
function heardEach(homes, list, authors, now, bad) {
  let moved = false;
  for (const h of homes) try { moved = heard(h.home, list, (authors.find((a) => a.catalog === h.catalog) || {}).id || "", now) || moved; } catch (e) { bad(h, e); } /* plant:pa-each-home */
  return moved;
}
/** An answer to what another computer of this leader passed on, taken as this one's too, so it stands whichever of them is lost. `rows` are the team file's. */
function adopted(home, catalog, rows, key, seen) {
  const store = readPassed(home), n = store.items.length;
  for (const m of store.list) {
    if (!m.said || store.items.some((x) => x.id === m.id)) continue;
    const mine = rows.filter((r) => r && r.catalog === catalog && r.p === m.id), f = mine.filter((r) => r.f).map((r) => r.f), names = new Set(mine.filter((r) => r.n && !r.k).map((r) => r.n));
    const of = seen.changes.filter(([desk, row, fp]) => names.has(nameOf(key, desk, row, fp))).map(([desk, row, fp]) => ({ desk, key: row, fingerprint: fp }));
    if (f.length || of.length) store.items.push(Object.assign({ id: m.id, offer: "", sent: true, said: m.said, saidAt: Date.now(), at: m.at }, f.length ? { f } : { rows: of })); /* plant:pa-adopt */
  }
  return store.items.length !== n && writePassed(home, store);
}

const anyPassed = (home) => { const s = readPassed(home); return s.items.length > 0 || s.list.length > 0; };
const sentAll = (home, ids) => { const s = readPassed(home); return ids.every((id) => s.items.some((x) => x.id === id && x.sent)); };
/** Whether one of them was sent, or was to be, and what became of it was never heard. */
const unheardAny = (home, ids) => readPassed(home).items.some((x) => ids.includes(x.id) && !x.sent && !x.back);
const answeredAny = (home, ids) => { const s = readPassed(home); return s.items.some((x) => ids.includes(x.id) && x.said) || s.list.some((x) => ids.includes(x.id) && x.said); };
function takenBack(home, ids) {
  const s = readPassed(home);
  s.items.concat(s.list).filter((x) => ids.includes(x.id)).forEach((x) => spend(s, x.id, x.sha));
  return writePassed(home, { items: s.items.filter((x) => !ids.includes(x.id)), spent: s.spent, list: s.list.filter((x) => !ids.includes(x.id)) });
}

/* ---- the author's side ---- */

/** The author's own revision an item was made from, by number and sum, or null where it is not on this computer. */
function baseOfItem(home, item, F) {
  for (const n of editionsIn(home).slice().reverse()) {
    let doc = null;
    try { doc = archivedCatalog(home, n); } catch { continue; }
    if (Number(doc.rev) === item.base.rev && Pass.sumOf(doc, F) === item.base.sha) return doc;
  }
  return null;
}
/* The words of an item, whoever sealed them and when: the same ones passed on again are not another question. */
const wordsOf = (item) => sha(JSON.stringify([item.changes || null, item.flag || null]));
/* The item as a file of the inbox, so Review reads, takes and undoes it as any other: that revision with the change in it. */
function proposalOf(base, item) {
  const head = clone(base), changes = item.changes.map((c) => Object.assign({}, c, { key: keyFor(c) }));
  for (const k of ["sig", "hash", "answered", "grew"]) delete head[k];
  if (item.over) head.grew = { over: item.over };
  return Object.assign(applyChanges(head, head, changes, new Set(changes.map((c) => c.key))).catalog, { modified: true });
}
const fileOf = (id) => "passed-" + id + ".ec";
const drop = (home, x) => { if (x.file) fs.rmSync(path.join(home, INBOX, x.file), { force: true }); };
/* Put in the inbox as a question, now: what was decided on it earlier is not read as an answer to this. False where it makes no catalog Review can read. */
async function put(home, x, base) {
  const at = path.join(home, INBOX, x.file);
  try {
    const text = jsonText(proposalOf(base, x.item));
    /* Never recursive: a catalog's folder that has gone is not made again. */
    if (!fs.existsSync(path.join(home, INBOX))) fs.mkdirSync(path.join(home, INBOX));
    writeWhole(at, text);
    if ((await reviewProposal({ project: home, file: at, rules: [], write: false })).ok === true) return true;
  } catch { /* said below */ }
  fs.rmSync(at, { force: true });
  return false;
}
/* Whether the revision `doc` holds what an accepted row put there: the very words for a change, the thing itself for a new one, and its being gone for one removed. */
function stands(doc, key, x, entry, F) {
  const k = parseKey(key);
  if (k.op !== "change") return (placeAt(F, doc, key) !== "") === (k.op === "add"); /* plant:pa-add-tag */
  if (k.scope === "card" && entry.proved && entry.proved[key]) return entry.proved[key] === placeAt(F, doc, key);
  const own = x.item.changes.filter((c) => keyFor(c) === key);
  return own.length > 0 && Pass.holds(doc, { changes: own }, F);
}
/* What the author answered to one: "yes", "no", "part" where some of its rows were accepted and some not, "" while it waits or can still be undone, or
   the rows to ask again: each accepted one that never landed, or where the draft is back at what stood before it, by an Undo of the change. Any other later edit
   is the author's own and leaves the yes as it was. Only decisions on this very item count, and none of a row asked again since. */
function saidTo(home, x, F, now) {
  const old = (at) => { const t = Date.parse(String(at || "")); return !Number.isFinite(t) || now - t >= UNDO_MS || now < t; };
  const log = readLog(home), last = editionsIn(home).pop(), doc = last ? archivedCatalog(home, last) : null;
  if (x.item.flag) {
    if (doc && !(doc.cards || []).some((c) => c && String(c.id) === x.item.flag.card)) return "yes"; /* plant:pa-flag-gone */
    const e = readFlagStore(home).answered.find((a) => a.f === flagDigest(x.id)), r = log.reviews.filter((y) => y.flagKept && (y.flagKept.f || []).includes(flagDigest(x.id))).pop();
    return !e ? "" : e.o === "changed" ? "yes" : !r || old(r.at) ? "no" : "";
  }
  const of = log.reviews.filter((y) => y.passed === passedAs(x)), row = new Map(); /* plant:pa-own-decisions */
  for (const y of of) for (const [keys, yes] of [[y.accepted, true], [y.rejected, false]]) for (const k of keys || []) if ((y.again || []).includes(k)) row.delete(k); else row.set(k, { yes, y });
  if (!of.length) return doc && Pass.holds(doc, x.item, F) ? "yes" : ""; /* plant:pa-by-itself */
  if (fs.existsSync(path.join(home, INBOX, x.file)) || !old(of[of.length - 1].at) || !row.size) return ""; /* plant:pa-undo-first */
  const yes = [...row].filter(([, r]) => r.yes), draft = readProject(home).draft;
  if (!yes.length) return "no";
  const undone = (k, y) => !!draft && y.stood && y.stood[k] === placeAt(F, draft, k) && !(doc && stands(doc, k, x, y, F));
  const again = yes.filter(([k, r]) => !(r.y.applied || []).includes(k) || undone(k, r.y)).map(([k]) => k); /* plant:pa-stands */
  if (again.length) return again;
  return yes.length < row.size ? "part" : "yes"; /* plant:pa-part */
}
/* The rows `keys` of an item are open again, as if never decided; the others stay as they were answered. */
function askAgain(home, x, keys) {
  const log = readLog(home), under = passedAs(x);
  for (const y of log.reviews) if (y.passed === under) y.again = [...new Set((y.again || []).concat(keys.filter((k) => (y.accepted || []).concat(y.rejected || []).includes(k))))];
  log.decided = log.decided.filter((d) => d.desk !== under || !keys.includes(d.key));
  writeLog(home, log);
}
/** What the author owes that leader's server about `offer`: {known: [{id, sha}], answers: [{id, sha, answer}]}, each answer sealed once and kept, so it is sent
 *  again as it was. `early`: that permission ends now, so what is within its minute goes too, marked (`unready`). */
async function dueTo(home, offer, rt, at, early) {
  const F = await Engine.format(), store = readPassedIn(home), now = at + (early ? UNDO_MS : 0);
  let moved = false;
  for (const x of store.items) if (x.offer === offer && !x.told && !x.answer && x.item) {
    let said = "";
    /* One that cannot be judged now waits, and none of the others waits for it. */
    try {
      said = saidTo(home, x, F, now);
      if (Array.isArray(said)) {
        const base = baseOfItem(home, x.item, F);
        if (base && await put(home, x, base)) askAgain(home, x, said); /* plant:pa-row-again */
        said = "";
      }
    } catch (e) { said = ""; process.stderr.write("studio  how one passed-on item stands is left for the next look: " + String(e && e.message || e) + "\n"); }
    if (!said) continue;
    x.said = said; x.answer = Pass.sealAnswer(said, x.to, rt, offer, x.id, x.sha); moved = true;
    if (early) x.early = true;
  }
  if (moved) writePassedIn(home, store);
  const mine = store.items.filter((x) => x.offer === offer);
  return { known: mine.map((x) => ({ id: x.id, sha: x.sha, told: x.told === true })), answers: mine.filter((x) => x.answer).map((x) => ({ id: x.id, sha: x.sha, answer: x.answer })) };
}
/** What was readied early for `offers` and is not told is no answer yet: their ending failed, and it can be undone for the rest of its minute. */
function unready(home, offers) {
  const store = readPassedIn(home), of = store.items.filter((x) => x.early && !x.told && !x.gone && offers.includes(x.offer));
  if (!of.length) return;
  for (const x of of) for (const k of ["said", "answer", "early"]) delete x[k];
  writePassedIn(home, store);
}
/* Its text gone, for good: `told` where it was answered, else `gone`: taken back, at its keep's end, or with its permission. */
function bared(x) {
  const answered = !!x.answer;
  for (const k of ["item", "to", "answer", "early"].concat(answered ? [] : ["said"])) delete x[k];
  x[answered ? "told" : "gone"] = true;
}
/** An answer undone after its text had gone leaves that item as one not decided to its end. */
function reopened(home, file) {
  const store = readPassedIn(home), x = store.items.find((y) => y.gone && y.file === file);
  if (x) { x.open = true; writePassedIn(home, store); }
}
/** What came of one look at that server: `r` {here: [id], got: [{id, sha, item}], told: [id]}, `from` {team, label, leader}. Whether Review changed. */
async function tookFrom(home, offer, r, from) {
  /* Its server may answer after the catalog was removed: nothing is written then. */
  if (!fs.existsSync(home)) return false; /* plant:pa-folder-gone */
  const F = await Engine.format(), store = readPassedIn(home);
  let moved = false;
  for (const g of r.got) {
    const item = Object.assign({}, g.item), to = item.to, was = store.items.find((x) => x.id === g.id) || null;
    delete item.to;
    /* A text seen before under that number is no news, answered or taken back since: the server shows it again, the leader does not. */
    if (!to || (was && [was.sha].concat(was.shas || []).includes(g.sha))) continue; /* plant:pa-known */
    const x = { id: g.id, offer, sha: g.sha, words: wordsOf(item), team: from.team, label: from.label || "", leader: from.leader || "", item, to, at: Date.now(), ...(was ? { shas: [was.sha].concat(was.shas || []).slice(0, 50) } : {}) };
    if (item.changes) x.file = fileOf(g.id);
    try {
      const same = !!was && was.words === x.words, of = same && item.changes ? readLog(home).reviews.filter((y) => y.passed === passedAs(was)) : [];
      const open = of.length > 0 && (was.open === true || fs.existsSync(path.join(home, INBOX, x.file)) || (of[of.length - 1].pending || []).length > 0); /* plant:pa-half */
      /* Decided already on the same words: that stands, and answers this one too. Decided in part, the rows left over are asked, and the others stay decided. */
      if (of.length) x.at = was.at; /* plant:pa-same-decided */
      if (item.changes && (!of.length || open)) {
        const base = baseOfItem(home, item, F);
        /* One that makes no catalog Review can read is left with the server, and none of the others waits for it. */
        if (!base || !(await put(home, x, base))) continue; /* plant:pa-reads */
      }
    } catch { continue; }
    store.items = store.items.filter((y) => y.id !== g.id).concat([x]); moved = true;
  }
  /* Answered, taken back by the leader, past its keep, or its permission over: the text goes. Of an answered one its answer stays, and of either its number and hash. */
  for (const x of store.items) {
    if (x.offer !== offer || x.told || x.gone || (r.here.includes(x.id) && !r.told.includes(x.id)) || r.got.some((g) => g.id === x.id)) continue;
    if (x.file && fs.existsSync(path.join(home, INBOX, x.file))) x.open = true;
    drop(home, x); moved = true;
    bared(x); /* plant:pa-taken-back */
  }
  writePassedIn(home, store);
  return moved;
}
/** Items of permissions that no longer stand leave the author's Review. */
function endedOf(home, standing) {
  const store = readPassedIn(home), over = store.items.filter((x) => !x.told && !x.gone && !standing.includes(x.offer));
  if (!over.length) return false;
  over.forEach((x) => { drop(home, x); delete x.answer; bared(x); });
  return writePassedIn(home, store);
}

export { UNDO_MS, itemsFor, withBrought, prepared, cut, keysKept, listOf, heard, heardEach, adopted, anyPassed, sentAll, unheardAny, answeredAny, takenBack, baseOfItem, dueTo, tookFrom, unready, reopened, endedOf, sha as sumOfText, verified };
