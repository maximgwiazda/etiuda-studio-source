/* THE MOVE OF A TEAM'S MEMBERS, AS THIS STUDIO READS IT. The licence service orders the move; this Studio is told of it in the
 * answer to the lead's list (person/list, `moves`), keeps what it was told in its own book beside its settings (MOVE_FILE), and
 * does three things with it, none of them by a press:
 *   - the team that receives the members (kind "in", `into` its id) is told whom to let in (`persons`), so the watch's admission
 *     (src/studio.mjs watchAdmit, `known`) lets their desks in as it lets in a person the lead admitted;
 *   - the receiving team takes up the hand-up, a member desk's copy of the old team's current edition sealed to this Studio's
 *     box, once per move, as a draft named for the old team, the higher revision of two kept (src/studio.mjs takeUpHandUps); nothing
 *     is published;
 *   - each team's row shows how far the move has come (teamView).
 * The leader the team left (kind "out") is told once that it has moved. An order nobody took that the owner put back, or that ran out of
 * time, is named in the list's `movesEnded` (afterList): what this Studio held of it goes, a team it made for it and never named is ended,
 * and the team's row, and the owner's reading of it (endedOf), say which end it came to. A row of the list, as the client keeps it
 * (src/licence-client.mjs listPeople): {move: 32 hex, kind: "in" | "out", team: the old team's id, into: the receiving team's id or
 * null, name: the old team's name, "" once that team has ended (the one read before it is kept), to: the receiving leader's name or "",
 * total: the members who had a live desk at the order, taken: those of
 * them with a desk that took the move, at: when it was ordered, persons: [every member moved, pseudonyms], whole: true where the whole team moved and a hand-up comes, false (or no field, read the same) where only some members moved}. An "out" row comes only where the whole team was given a new leader. A team made for an order that named none is
 * named to the service (move/team); the service answers a second team named for the same order with the first (409 "named").
 * Pure, but for the book's file and the hand-up's opening. */
import fs from "node:fs";
import { unreadAs, readOwn } from "./whole-write.cjs";
import path from "node:path";
import * as Engine from "./engine.mjs";
import { offTime } from "./team-store.mjs";

const MOVE_RE = /^[0-9a-f]{32}$/, TEAM_RE = /^t-[0-9a-f]{16}$/, PERSON_RE = /^[0-9a-f]{64}$/, DESK_RE = /^k-[0-9a-f]{16}$/;
const MOVE_FILE = "moves.json";
/** A desk's hand-up, in the folder of the desk's own files at the receiving team: the pinned engine's box copy, whose statement
 *  names the move it hands up for (`handup`) and carries the old team's current edition as its `file`. */
const HANDUP_FILE = "catalog-handup.ec";
/** How long the arrival line stands on the receiving team's row, and a finished move's progress with it. */
const LINE_MS = 7 * 86400000;
/** The folder in Studio's own data where a newer hand-up left out is kept while its line stands, one folder per move id. It may be the only
 *  copy left, so it stays until the leader adds it or deletes it, and Studio never deletes it outright before. */
const KEPT_DIR = "handup-kept";
/** A naming the service refuses is asked again after NAME_WAIT_MS, then twice that, and so on; from the NAME_TRIES-th refusal the move is marked
 *  stuck, which keeps its line, and is asked once a day. A success, a change in the service's list for the move, or Studio starting clears it. */
const NAME_TRIES = 5, NAME_WAIT_MS = 10 * 60000, DAY_MS = 86400000;
const TOLD_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;

/* A value as text with its keys in order, so two entries that hold the same are the same whatever order they were written in. */
const canon = (v) => JSON.stringify(v, (k, x) => (plain(x) ? Object.fromEntries(Object.keys(x).sort().map((y) => [y, x[y]])) : x));
const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const count = (v) => (Number.isSafeInteger(v) && v >= 0 ? v : 0);
/* The newer hand-up whose line still stands at `now`: with its catalog kept, however long it takes; with none, for LINE_MS. */
const newerOf = (m, now) => (plain(m) && plain(m.hand) && plain(m.hand.newer) && (m.hand.newer.file || now - count(m.hand.newer.at) <= LINE_MS) ? m.hand.newer : null); /* plant:mv-newer-stands */

/** The book from its file's text, or an empty one where it is not there or does not read; one the system would not let be read carries that. */
function readBook(file) {
  try { const b = JSON.parse(readOwn(file, "utf8")); return plain(b) ? b : {}; } catch (e) { return unreadAs({}, e); }
}

/** `book` after the rows of one read of the service's list: a move is one entry by its id, so a move read again is no new line, its
 *  counts only grow, and what this Studio itself added (when its hand-up was taken up, a team it made for the move) is kept.
 *  `rows` as the client keeps them. null where nothing changes. */
function noteMoves(book, rows, now) {
  const out = plain(book) ? Object.assign({}, book) : {};
  let changed = false;
  for (const r of Array.isArray(rows) ? rows : []) {
    if (!plain(r) || !MOVE_RE.test(String(r.move)) || (r.kind !== "in" && r.kind !== "out") || !TEAM_RE.test(String(r.team))) continue;
    const was = plain(out[r.move]) ? out[r.move] : null;
    /* An order held as ended is never brought back by an answer asked before it ended: a row of the same id is taken only where it was
       ordered after the end, both stamps being the service's. */
    if (was && was.kind === "ended" && !(count(r.at) > count(was.at))) continue; /* plant:mv-ended-stale */
    const total = count(r.total);
    const next = { kind: r.kind, team: r.team, into: TEAM_RE.test(String(r.into)) ? r.into : (was && was.into) || null,
      name: (typeof r.name === "string" && r.name) || (was && TEAM_RE.test(String(r.into)) && typeof was.name === "string" ? was.name : ""), /* plant:mv-name-stays */
      to: typeof r.to === "string" ? r.to : "", total,
      taken: Math.min(total, Math.max(count(r.taken), was ? count(was.taken) : 0)), at: count(r.at), seen: was && Number.isFinite(was.seen) ? was.seen : now, /* plant:mv-once */
      persons: Array.isArray(r.persons) ? r.persons.filter((p) => PERSON_RE.test(String(p))) : (was && Array.isArray(was.persons) ? was.persons : []) };
    if (r.whole === true || r.whole === false) next.whole = r.whole;
    if (r.ordered === true || (was && was.ordered === true)) next.ordered = true;
    if (was && Number.isFinite(was.handUp)) next.handUp = was.handUp;
    if (was && plain(was.hand)) next.hand = was.hand;
    if (was && was.handTold === true) next.handTold = true;
    /* What the service says of the move changing starts the asking afresh; the same said again keeps the count. */
    const same = !!was && ["kind", "team", "into", "name", "to", "total", "taken", "at", "whole", "persons"].every((k) => canon(was[k]) === canon(next[k])); /* plant:mv-stuck-clear-list */
    if (same && Number.isFinite(was.tries)) { next.tries = was.tries; if (Number.isFinite(was.retry)) next.retry = was.retry; if (was.stuck === true) next.stuck = true; } /* plant:mv-name-kept */
    if (was && TEAM_RE.test(String(was.made))) next.made = was.made;
    if (canon(next) !== canon(was)) { out[r.move] = next; changed = true; }
  }
  return changed ? out : null;
}

/** What each team's row shows of the moves in `book` at `now`: {gone: {to, at} | null, ins: [{from, K, N, catalog}]}, or null where
 *  the team has none. `gone` is the leader the team left saying it has moved, a line that stands; an entry of `ins` is a move into this
 *  team, `K` of `N` members moved while any is to come, and `catalog` "coming" until the hand-up is taken up, then "came" for LINE_MS. */
function teamView(book, teamId, now) {
  const rows = Object.entries(plain(book) ? book : {}).filter(([id, m]) => MOVE_RE.test(id) && plain(m)).sort((a, b) => (a[1].at || 0) - (b[1].at || 0));
  let gone = null;
  const ins = [];
  const ended = endedOf(book, teamId, now);
  for (const [id, m] of rows) {
    if (m.kind === "out" && m.team === teamId && !(ended && ended.at >= (m.at || 0))) gone = { to: m.to || "", at: m.at }; /* plant:mv-gone */
    if (m.kind === "in" && !m.into && m.stuck === true && m.made === teamId) { ins.push({ from: m.name, K: m.taken, N: m.total, moving: false, catalog: "", stuck: true }); continue; } /* plant:mv-name-line */
    if (m.kind !== "in" || m.into !== teamId || m.ordered === true) continue; /* one an administrator's order names is that order's to tell */
    const moving = m.taken < m.total;
    const came = m.whole !== true ? "" : Number.isFinite(m.handUp) ? (now - m.handUp <= LINE_MS ? "came" : "") : "coming"; /* plant:mv-whole */ /* plant:mv-whole-absent */
    /* A newer hand-up left because the draft taken up had been changed: `published` where that draft has since gone out at the same
       revision or later, so the line does not call it newer; `copy` where its catalog was kept to land as a copy. */
    const n = newerOf(m, now);
    const newer = n ? { move: id, rev: n.rev, here: n.here, published: Number.isFinite(n.here) && n.here >= n.rev, copy: !!n.file } : null; /* plant:mv-view-newer */
    if (!moving && !came && !newer) continue;
    ins.push(Object.assign({ from: m.name, K: m.taken, N: m.total, moving, catalog: came }, newer ? { newer } : {}));
  }
  const end = ended && !gone ? { ended: { kind: ended.kind, old: ended.old } } : {};
  return gone || ins.length || end.ended ? Object.assign({ gone, ins }, end) : null;
}

/** The teams of `book` that go to another leader, from the moment this Studio heard of the order: {given: [team ids], final: [team ids]}, `final`
 *  those the new leader has named a team for, which can no longer be put back. Members moved out one by one leave the team where it is. */
function teamsGiven(book, now) {
  const given = new Set(), final = new Set();
  for (const m of Object.values(plain(book) ? book : {})) {
    if (!plain(m) || m.kind !== "out" || m.whole === false || !TEAM_RE.test(String(m.team))) continue;
    const v = teamView(book, m.team, now);
    if (!v || !v.gone) continue;
    given.add(m.team); /* plant:ct-given-out */
    if (TEAM_RE.test(String(m.into))) final.add(m.team);
  }
  return { given: [...given].sort(), final: [...final].sort() };
}

/** THE OWNER'S READING OF A CHANGE OF TEAM LEADER THAT ENDED WITHOUT EFFECT, for team `teamId` in `book` at `now`: the newest whole team's
 *  order nobody took that was put back ("withdrawn") or ran out of time ("lapsed"), as this Studio learned it within LINE_MS, as {kind, old,
 *  at}, `old` the former leader's name where that leader still leads it (empty where the name is not kept), null where the team has no
 *  leader; null where there is none. `at` is when it ended. */
function endedOf(book, teamId, now) {
  let best = null;
  for (const [id, m] of Object.entries(plain(book) ? book : {})) {
    if (!MOVE_RE.test(id) || !plain(m) || m.kind !== "ended" || m.team !== teamId || m.whole !== true) continue;
    if (!(Number.isFinite(m.seen) && now - m.seen <= LINE_MS)) continue; /* plant:mv-ended-line */
    if (!best || count(m.at) > best.at) best = { kind: m.how === "lapse" ? "lapsed" : "withdrawn", old: m.leads === true ? (typeof m.old === "string" ? m.old : "") : null, at: count(m.at) }; /* plant:mv-ended-kind */
  }
  return best;
}

/** A list read cut short holds as many moves as the client keeps of it (src/licence-client.mjs parseMoves); one with fewer names every move
 *  the service still has. */
const LIST_KEPT = 100;
/** How long the service names an ended order (its MOVE_KEEP_DAYS from the end); an ended entry is kept that long, so a late answer finds it. */
const ENDED_KEEP_MS = 60 * DAY_MS;

/** `book` after one read of the lead's list, its moves `rows` and its ended orders `ended` as the client keeps them: the moves noted (noteMoves);
 *  each order named as ended without effect kept as {kind: "ended", team, how, whole, leads, old, name, at, seen} in the place of what this
 *  Studio held of it, every other move out of that team ordered before it ended that the read no longer names going with it; where the read
 *  is not cut short, each move into no team yet that it no longer names dropped, the service having put it back, let it run out or replaced it;
 *  and an ended entry past the service's keep dropped. A team this Studio made for a move so dropped and never named is in `drop`, to be ended
 *  where no desk is on it. {book, drop}, `book` null where nothing changes. */
function afterList(book, rows, ended, now) {
  const list = Array.isArray(rows) ? rows : [], was = plain(book) ? book : {};
  const noted = noteMoves(was, list, now), out = Object.assign({}, noted || was), drop = [];
  let changed = !!noted;
  const named = new Set(list.filter(plain).map((r) => String(r.move)));
  const gone = (id) => {
    const m = out[id];
    if (m.kind === "in" && !m.into && TEAM_RE.test(String(m.made))) drop.push(m.made); /* plant:mv-drop-made */
    delete out[id];
    changed = true;
  };
  for (const e of Array.isArray(ended) ? ended : []) if (endInto(out, e, named, now, gone)) changed = true;
  if (list.length < LIST_KEPT) for (const [id, m] of Object.entries(out)) { /* plant:mv-unlisted-full */
    if (MOVE_RE.test(id) && plain(m) && m.kind === "in" && !m.into && !named.has(id)) gone(id); /* plant:mv-unlisted */
  }
  /* An ended entry the read no longer names goes once ENDED_KEEP_MS have passed since it ended and since this Studio learned it. */
  const told = new Set((Array.isArray(ended) ? ended : []).filter(plain).map((e) => String(e.move)));
  for (const [id, m] of Object.entries(out)) {
    if (MOVE_RE.test(id) && plain(m) && m.kind === "ended" && !told.has(id) && now - Math.max(count(m.at), count(m.seen)) > ENDED_KEEP_MS) { delete out[id]; changed = true; } /* plant:mv-ended-prune */
  }
  return { book: changed ? out : null, drop: [...new Set(drop)] };
}

/* An order named as ended without effect, `e` as the client keeps it, kept in `out` in the place of what this Studio held of it, every other
   move out of that team ordered before it ended and not in `named` going with it (`gone`); false where it is no such row or is held already. */
function endInto(out, e, named, now, gone) {
  if (!plain(e) || !MOVE_RE.test(String(e.move)) || !TEAM_RE.test(String(e.team)) || (e.how !== "back" && e.how !== "lapse")) return false;
  const m = plain(out[e.move]) ? out[e.move] : null;
  if (m && m.kind === "ended") return false;
  if (m) gone(e.move); /* plant:mv-ended-drop */
  for (const [id, x] of Object.entries(out)) if (MOVE_RE.test(id) && plain(x) && x.kind === "out" && x.team === e.team && !named.has(id) && count(x.at) < count(e.at)) gone(id); /* plant:mv-ended-out */ /* plant:mv-ended-out-at */
  out[e.move] = { kind: "ended", team: e.team, how: e.how, whole: e.whole === true, leads: e.leads === true,
    old: e.leads === true && typeof e.old === "string" ? e.old : "", name: typeof e.name === "string" ? e.name : "", at: count(e.at), seen: now };
  return true;
}

/* WHERE THE LIST NO LONGER NAMES A MOVE (its leader's seat gone, so the list is refused, or the list read on another licence): the moves this
   Studio asks the service of one by one (move/state), so a team's row does not go on saying it has a new leader after the order was put back
   or ran out. A move is asked while an order of it could still be waiting or still be named as ended (ASK_MS from when it was ordered), at most
   ASK_MAX at a read, newest first; one the service answers as neither ended nor waiting is settled and never asked again. */
const ASK_MS = 2 * ENDED_KEEP_MS, ASK_MAX = 4;
/** Of `book`, the ids of the moves to ask after a read of the list whose moves were `rows` and whose ended orders were `ended` (both empty where
 *  the list was refused) at `now`. */
function asksDue(book, rows, ended, now) {
  const named = new Set([].concat(Array.isArray(rows) ? rows : [], Array.isArray(ended) ? ended : []).filter(plain).map((r) => String(r.move)));
  return Object.entries(plain(book) ? book : {})
    .filter(([id, m]) => MOVE_RE.test(id) && plain(m) && (m.kind === "in" || m.kind === "out") && m.settled !== true && !named.has(id) /* plant:mv-ask-named */
      && now - count(m.at) <= ASK_MS) /* plant:mv-ask-age */
    .sort((a, b) => count(b[1].at) - count(a[1].at)).slice(0, ASK_MAX).map(([id]) => id); /* plant:mv-ask-max */
}
/** `book` after the service's answers `answers` ([{move, ended?, waits?}], each as the client keeps move/state's) at `now`: an order ended is
 *  kept as afterList keeps one the list names; one neither ended nor waiting is marked settled; one waiting is left. {book, drop} as
 *  afterList's, `book` null where nothing changes. */
function afterStates(book, answers, now) {
  const out = Object.assign({}, plain(book) ? book : {}), drop = [];
  let changed = false;
  const gone = (id) => {
    const m = out[id];
    if (m.kind === "in" && !m.into && TEAM_RE.test(String(m.made))) drop.push(m.made);
    delete out[id];
    changed = true;
  };
  for (const a of Array.isArray(answers) ? answers : []) {
    if (!plain(a) || !MOVE_RE.test(String(a.move)) || !plain(out[a.move])) continue;
    if (plain(a.ended) && a.ended.move === a.move) { if (endInto(out, a.ended, new Set(), now, gone)) changed = true; continue; } /* plant:mv-state-ended */
    if (a.waits === true || out[a.move].kind === "ended" || out[a.move].settled === true) continue;
    out[a.move] = Object.assign({}, out[a.move], { settled: true }); /* plant:mv-state-settled */
    changed = true;
  }
  return { book: changed ? out : null, drop: [...new Set(drop)] };
}

/** `all` (team-people.json's {team id: {person: entry}}) after the persons of the moves into team `teamId` are let in: each is kept as
 *  {via: "move", at, placed, move}, `placed` when the service was given the order, which the watch's admission reads as it reads a person admitted by
 *  code. A person this Studio removed from the team stays out unless the move was ordered after the removal, both by the service's clock (offTime), the
 *  order being the owner's or the administrator's. null where
 *  nothing changes. `rows` as the client keeps them. */
function notePeople(all, teamId, rows, now) {
  const book = plain(all) ? all : {};
  const mine = plain(book[teamId]) ? Object.assign({}, book[teamId]) : {};
  let changed = false;
  for (const r of Array.isArray(rows) ? rows : []) {
    if (!plain(r) || r.kind !== "in" || r.into !== teamId || !Array.isArray(r.persons)) continue;
    for (const p of r.persons) {
      if (!PERSON_RE.test(String(p))) continue;
      const was = plain(mine[p]) ? mine[p] : null;
      if (was && Number.isFinite(was.removed) && !(count(r.at) > offTime({ at: was.removed, service: was.service }))) continue; /* plant:mv-removed */
      if (was && !Number.isFinite(was.removed)) continue;
      mine[p] = { via: "move", at: Number.isFinite(now) ? now : Date.now(), placed: count(r.at), move: String(r.move) }; /* plant:mv-admit */
      changed = true;
    }
  }
  return changed ? Object.assign({}, book, { [teamId]: mine }) : null;
}

/** The hand-ups of desks of the team at `folder` that may be taken up now, as {move, desk, catalog}. `o`: {team: this team's id,
 *  moves: the ids of the moves into it not yet taken up, deskKeys: {desk id: roster key}, box: the private key (or a function giving it)
 *  of each box this Studio opens a desk's file with, in order, refused: a list that hears {desk, why}}. A hand-up counts only where it
 *  opens under this Studio's box for that desk, is signed by that desk's roster key for this team, names a move this team awaits and
 *  carries a catalog and a told stamp; of two for one move the higher revision's is the one (the engine's editionRev: rev, -1 where none),
 *  the lower desk id's where both hold the same, and the others are ignored. Each answer carries its `rev`. */
function handUpsDue(folder, o) {
  const opts = o || {}, root = path.resolve(String(folder || "")), R = Engine.branchLeadRules();
  const awaited = new Set((Array.isArray(opts.moves) ? opts.moves : []).map(String));
  const boxes = (Array.isArray(opts.boxes) ? opts.boxes : []).filter((k) => !!k);
  const keys = plain(opts.deskKeys) ? opts.deskKeys : {};
  const found = new Map();
  let ids = [];
  try { ids = fs.readdirSync(path.join(root, "desks")).filter((n) => DESK_RE.test(n)).sort(); } catch { return []; }
  for (const desk of ids) {
    const no = (why) => { if (Array.isArray(opts.refused)) opts.refused.push({ desk, why }); };
    let env = null;
    try { env = JSON.parse(fs.readFileSync(path.join(root, "desks", desk, HANDUP_FILE), "utf8")); } catch { continue; }
    if (!plain(env) || env.kind !== R.BRANCH_LEAD_KIND) continue;
    const key = Object.prototype.hasOwnProperty.call(keys, desk) ? String(keys[desk] || "") : "";
    if (!key) { no("a hand-up from a desk that is not on the roster"); continue; } /* plant:mv-roster */
    const sealed = {};
    for (const k of ["format", "kind", "team", "keyId", "enc", "ct"]) sealed[k] = env[k];
    let text = null;
    for (const b of boxes) { text = R.openBranchLead(b, sealed, desk); if (typeof text === "string") break; }
    if (typeof text !== "string") { no("a hand-up that does not open under this Studio's box for this desk"); continue; }
    let doc = null;
    try { doc = JSON.parse(text); } catch { doc = null; }
    if (!plain(doc) || doc.kind !== R.BRANCH_LEAD_INNER || !R.branchLeadGenuine(doc, desk, key)) { no("a hand-up not signed by this desk's roster key"); continue; } /* plant:mv-signed */
    if (String(doc.team) !== String(opts.team || "")) { no("a hand-up signed for another team"); continue; }
    const move = plain(doc.handup) ? String(doc.handup.move) : "";
    if (!awaited.has(move)) { no("a hand-up for a move this team does not await"); continue; } /* plant:mv-awaited */
    if (typeof doc.content !== "string" || !TOLD_RE.test(doc.content)) { no("a hand-up that carries no told stamp"); continue; }
    if (!plain(doc.file) || !Array.isArray(doc.file.cards) || !doc.file.cards.length) { no("a hand-up that carries no catalog"); continue; }
    const rev = Number.isFinite(+doc.file.rev) ? +doc.file.rev : -1, had = found.get(move);
    if (had && !(rev > had.rev)) continue; /* plant:mv-handup-rev */
    found.set(move, { move, desk, catalog: doc.file, rev }); /* plant:mv-one-desk */
  }
  return Array.from(found.values());
}

/** What the book holds once the service has answered the naming of team `made` for `move` (move/team, src/licence-client.mjs moveTeam): the
 *  team stands as the move's where the service took it, or where it already held it; where it held another (409 "named", `answer.team`),
 *  that one is adopted and this Studio's own is to be dropped (`drop`); a refusal is counted and the asking given up at the fifth; an answer that
 *  never came changes nothing. {book, drop} with `book` null where nothing is to be written. */
function afterNaming(book, move, made, answer, now) {
  const m = plain(book) && plain(book[move]) ? book[move] : null;
  const a = plain(answer) ? answer : {};
  if (!m || !TEAM_RE.test(String(made))) return { book: null, drop: null };
  const take = (team, drop) => {
    const { tries, retry, stuck, ...rest } = m; void tries; void retry; void stuck; /* plant:mv-stuck-clear-success */
    return { book: Object.assign({}, book, { [move]: Object.assign({}, rest, { into: team, made: drop ? undefined : made }) }), drop };
  };
  if (a.ok === true) return take(made, null); /* plant:mv-named-ok */
  if (a.reason === "named" && TEAM_RE.test(String(a.team))) return take(a.team, a.team === made ? null : made); /* plant:mv-named-adopt */
  /* A refusal (no seat: the door of the team not set, or the order not this leader's) is counted, with a wait that doubles; the NAME_TRIES-th
     stops the asking and leaves the move marked for the line the team's row says. An answer that never came counts nothing. */
  if (typeof a.reason === "string" && a.reason !== "unreached") { /* plant:mv-name-unreached */
    const tries = count(m.tries) + 1;
    const next = Object.assign({}, m, { tries, retry: now + (tries >= NAME_TRIES ? DAY_MS : NAME_WAIT_MS * 2 ** (tries - 1)) }); /* plant:mv-name-wait */ /* plant:mv-stuck-daily */
    if (tries >= NAME_TRIES) next.stuck = true; /* plant:mv-name-bound */
    return { book: Object.assign({}, book, { [move]: next }), drop: null };
  }
  return { book: null, drop: null };
}

/** Whether the naming of a move's team is to be asked now: a move into no team yet, past the wait of its last refusal (a day, once stuck). */
function namingDue(m, now) { return !!m && m.kind === "in" && !m.into && !(Number.isFinite(m.retry) && m.retry > now); } /* plant:mv-name-due */

/** `book` with every move cleared of its refusals, as Studio starting does, so a team the service would now take is asked again at once; null
 *  where none holds any. */
function clearStuck(book) {
  let out = null;
  for (const [id, m] of Object.entries(plain(book) ? book : {})) {
    if (!MOVE_RE.test(id) || !plain(m) || !(Number.isFinite(m.tries) || Number.isFinite(m.retry) || m.stuck === true)) continue;
    const { tries, retry, stuck, ...rest } = m; void tries; void retry; void stuck;
    out = out || Object.assign({}, book); out[id] = rest; /* plant:mv-stuck-clear-start */
  }
  return out;
}

/** The book's moves as the rows `notePeople` reads, each with its id as `move`. */
function rowsOf(book) {
  return Object.entries(plain(book) ? book : {}).filter(([id, m]) => MOVE_RE.test(id) && plain(m)).map(([move, m]) => Object.assign({ move }, m));
}

/* WHAT WAS TAKEN UP, KEPT (`hand`): the revision, the desk, the draft's folder and the two sums the draft stood at once landed (handSums),
   so a later hand-up of a higher revision replaces that draft only while nothing was edited or published on top of it; `closed` once
   something was, or a newer one came too late, so the move is looked at no more. `handTold` once the licence service has heard it. */
const tookOf = (t) => (plain(t) && Number.isFinite(t.rev) && typeof t.dir === "string" && plain(t.sums)
  ? { rev: t.rev, desk: String(t.desk || ""), dir: t.dir, sums: { draft: String(t.sums.draft || ""), project: String(t.sums.project || "") } } : null);

/** `book` with the hand-up of `move` taken up at `now`, and what was taken (`took`: {rev, desk, dir, sums}) kept; null where it was already. */
function noteTakenUp(book, move, now, took) {
  const m = plain(book) && plain(book[move]) ? book[move] : null;
  if (!m || Number.isFinite(m.handUp)) return null; /* plant:mv-handup-once */
  const hand = tookOf(took);
  return Object.assign({}, book, { [move]: Object.assign({}, m, { handUp: now }, hand ? { hand } : {}) }); /* plant:mv-handup-marked */
}

/** `book` with the draft taken up for `move` replaced by a hand-up of a higher revision (`took` as noteTakenUp's), or with the move closed
 *  to later hand-ups (`took` null), `newer` the hand-up that was left ({rev, here, file} as takeUpHandUps closes it) kept with it, `at`
 *  when; null where the move was not taken up or nothing changes. */
function noteReplaced(book, move, took, newer, at) {
  const m = plain(book) && plain(book[move]) ? book[move] : null;
  if (!m || !Number.isFinite(m.handUp) || !plain(m.hand) || m.hand.closed === true) return null;
  const left = plain(newer) && Number.isFinite(newer.rev) ? { newer: { rev: newer.rev, here: Number.isFinite(newer.here) ? newer.here : null,
    file: typeof newer.file === "string" ? newer.file : "", at: count(at) } } : {};
  const hand = took ? tookOf(took) : Object.assign({}, m.hand, { closed: true }, left);
  return hand ? Object.assign({}, book, { [move]: Object.assign({}, m, { hand }) }) : null;
}

/** `book` with the line of `move`'s newer hand-up gone (closed, its copy deleted, or landed as a separate catalog), or null where it has none. */
function noteNewerGone(book, move) {
  const m = plain(book) && plain(book[move]) ? book[move] : null;
  if (!m || !plain(m.hand) || !plain(m.hand.newer)) return null;
  const { newer, ...hand } = m.hand; void newer;
  return Object.assign({}, book, { [move]: Object.assign({}, m, { hand }) }); /* plant:mv-newer-gone */
}

/** `book` with the id the kept catalog of `move` lands under when nobody presses, kept before the landing, so a pass stopped after it finds the
 *  catalog there and lands no second; null where no copy waits or an id is kept already. */
function noteLanding(book, move, id) {
  const m = plain(book) && plain(book[move]) ? book[move] : null, n = m && plain(m.hand) && plain(m.hand.newer) ? m.hand.newer : null;
  if (!n || !n.file || n.id) return null;
  return Object.assign({}, book, { [move]: Object.assign({}, m, { hand: Object.assign({}, m.hand, { newer: Object.assign({}, n, { id: String(id) }) }) }) });
}

/** Of the folders `names` under KEPT_DIR, those no line at `now` can offer any more: the line taken off, no such move, or its team not among
 *  the ids `held` (null where they are not known, which lets nothing go). The caller lands one whose line the book still holds in
 *  the Library, and sends one with no line to the Recycle Bin; age alone never lets a kept catalog go. A name that is no move id is not this Studio's and is left. */
function keptStale(book, names, now, held) {
  return (Array.isArray(names) ? names : []).filter((id) => MOVE_RE.test(String(id))).filter((id) => {
    const m = plain(book) && plain(book[id]) ? book[id] : null, n = m && m.kind === "in" ? newerOf(m, now) : null;
    return !(n && (!held || held.has(String(m.into)))); /* plant:mv-kept-stale */
  });
}

/** The moves into team `teamId` whose hand-up was taken up and may still be replaced by a higher revision: {move: {rev, dir, sums}}. */
function handsOpen(book, teamId) {
  const out = {};
  for (const [id, m] of Object.entries(plain(book) ? book : {})) {
    if (MOVE_RE.test(id) && plain(m) && m.kind === "in" && m.into === teamId && Number.isFinite(m.handUp) && plain(m.hand) && m.hand.closed !== true) { /* plant:mv-hands-open */
      out[id] = { rev: m.hand.rev, dir: m.hand.dir, sums: m.hand.sums };
    }
  }
  return out;
}

/** The moves whose hand-up was taken up and the licence service not yet told (move/taken), so it names no further desk. */
function tellsDue(book) {
  return Object.entries(plain(book) ? book : {}).filter(([id, m]) => MOVE_RE.test(id) && plain(m) && m.kind === "in" && Number.isFinite(m.handUp)
    && m.handTold !== true).map(([id]) => id); /* plant:mv-tell-due */
}

/** `book` with the service told of `move`'s hand-up taken up, or null where it already was. */
function noteTold(book, move) {
  const m = plain(book) && plain(book[move]) ? book[move] : null;
  return !m || m.handTold === true ? null : Object.assign({}, book, { [move]: Object.assign({}, m, { handTold: true }) });
}

export { MOVE_FILE, HANDUP_FILE, LINE_MS, KEPT_DIR, LIST_KEPT, readBook, noteMoves, afterList, asksDue, afterStates, ASK_MAX, endedOf, teamView, teamsGiven, notePeople, handUpsDue, noteTakenUp, noteReplaced, noteNewerGone, noteLanding, keptStale, handsOpen, tellsDue, noteTold, rowsOf, afterNaming, namingDue, clearStuck, NAME_TRIES, NAME_WAIT_MS };
