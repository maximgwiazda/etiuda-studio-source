/* AN ADMINISTRATOR'S ORDERS ON THE PEOPLE OF THIS LEADER'S TEAMS, AS THIS STUDIO CARRIES THEM OUT. The licence service writes each order and names it in
 * the answer to the lead's list (person/list, `orders`, each {order, kind: "on" | "off", team, person, name, by, at, quiet?, move?, invited?, to?, moved?, left?}); the shell
 * does them with nobody pressing, every "off" before any "on", and says so to the service (people/done). Here is what it holds beside its settings
 * (ORDERS_FILE): {order id: {kind: "on" | "off" | "seat", team, person, name, by, pass, done?, seen?, invited?, to?, moved?, left?}}, `invited` where the
 * person joined another leader's team, `to`, on that leader's invitation, `by` then that leader, `moved` where they moved to another team and the service
 * says no more, `left` when they left the team themselves, by their own desk, `done` when the service took it as done
 * (or, of a "seat", when this Studio first found no seat free), `pass` the pass that did it, `seen` once the leader closed its notice. An order
 * marked quiet is never kept here, so nothing is ever said of it. Pure, but for reading the file. */
import fs from "node:fs";
import { unreadAs, readOwn } from "./whole-write.cjs";

const ORDERS_FILE = "people-orders.json";
/** How long a member's row on the Team page says what was done. */
const ROW_MS = 7 * 86400000;
const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v);

function readBook(file) {
  try { const b = JSON.parse(readOwn(file, "utf8")); return plain(b) ? b : {}; } catch (e) { return unreadAs({}, e); }
}

/* `out` ({team id: {person: entry}}) with the withdrawal from the licence owed for `person`, at any team, let go of: an administrator's order is the later
   word, and it leaves their seat alone. True where one was. */
function seatStays(out, person) {
  let had = false;
  for (const id of Object.keys(out)) {
    const e = plain(out[id]) ? out[id][person] : null;
    if (!plain(e) || e.withdraw !== true) continue;
    const kept = Object.assign({}, e);
    delete kept.withdraw; delete kept.name;
    out[id] = Object.assign({}, out[id], { [person]: kept });
    had = true;
  }
  return had;
}
/** `all` (team-people.json's {team id: {person: entry}}) with the person of each "off" in `orders` marked removed, before anything is let in: neither
 *  their place on the roster, an earlier move, nor a Join this same read names lets a computer of theirs in again. The service ended their place on
 *  the team itself and they stay on the licence, so nothing is owed to it (`order` says so to the shell's forgetAdmitted). null where nothing changes. */
function markOff(all, orders, now) {
  const out = Object.assign({}, plain(all) ? all : {});
  let changed = false;
  for (const o of orders) {
    if (o.kind !== "off") continue;
    if (seatStays(out, o.person)) changed = true;
    const mine = plain(out[o.team]) ? out[o.team] : {}, was = plain(mine[o.person]) ? mine[o.person] : {};
    if (was.order === o.order && Number.isFinite(was.removed)) continue;
    const entry = Object.assign({}, was, { removed: Math.max(now, Number(o.at) || 0), order: o.order, ackAt: now });
    delete entry.unplace;
    out[o.team] = Object.assign({}, mine, { [o.person]: entry });
    changed = true;
  }
  return changed ? out : null;
}

/** `all` with the person of the "on" order `o` among the team's people the watch lets in, `placed` when the service was given it, a removed mark lifted. null
 *  where they are among them already. */
function markOn(all, o, now) {
  const out = Object.assign({}, plain(all) ? all : {});
  let changed = seatStays(out, o.person);
  const mine = plain(out[o.team]) ? out[o.team] : {}, was = plain(mine[o.person]) ? mine[o.person] : null;
  if (!was || Number.isFinite(was.removed)) { out[o.team] = Object.assign({}, mine, { [o.person]: { via: "order", at: now, placed: Number(o.at) || 0 } }); changed = true; }
  return changed ? out : null;
}

/** `book` with the orders `rows` of the pass `pass` written as done here and not yet answered by the service. A quiet one leaves no entry, and
 *  takes with it what the book still says of that person on that team, the order it undoes among it. */
function noteSent(book, rows, pass) {
  const out = Object.assign({}, book);
  for (const o of rows) {
    if (o.quiet) { for (const id of Object.keys(out)) if (out[id].team === o.team && out[id].person === o.person) delete out[id]; continue; }
    out[o.order] = { kind: o.kind, team: o.team, person: o.person, name: o.name || "", by: o.by || "", pass, ...(o.invited && o.kind === "off" ? { invited: true, to: o.to || "" } : o.moved && o.kind === "off" ? { moved: true } : o.left && o.kind === "off" ? { left: o.left } : {}) };
  }
  return out;
}
/** `book` after the service answered `did` ("done" or "gone") of order `id`. */
function noteAnswer(book, id, did, now) {
  if (!plain(book[id])) return book;
  const out = Object.assign({}, book);
  if (did === "done") out[id] = Object.assign({}, out[id], { done: now }); else delete out[id];
  return out;
}
/** `book` with the "on" order `o` found to wait for a seat; one already said to wait is left as it is. */
function noteNoSeat(book, o, now) {
  if (o.quiet || (plain(book[o.order]) && book[o.order].kind === "seat")) return book;
  return Object.assign({}, book, { [o.order]: { kind: "seat", team: o.team, person: o.person, name: o.name || "", by: o.by || "", pass: now, done: now } });
}
/** `book` after a read of the list naming the orders `ids`, `more` where it was cut short: one done here whose answer never came and which the list no
 *  longer names was taken; one that waited for a seat and is named no more was withdrawn; and what was said and stands no longer goes. */
function noteList(book, ids, more, now) {
  const on = new Set(ids), out = Object.assign({}, book); /* a copy, so a reading's mark of a book that could not be read goes with it */
  for (const [id, e] of Object.entries(book)) {
    if (!plain(e)) { delete out[id]; continue; }
    const gone = !more && !on.has(id);
    if (e.kind === "seat" && gone) { delete out[id]; continue; }
    if (e.seen === true && Number.isFinite(e.done) && now - e.done > ROW_MS && !(e.kind === "seat")) { delete out[id]; continue; }
    out[id] = gone && !Number.isFinite(e.done) ? Object.assign({}, e, { done: now }) : e;
  }
  return out;
}

/** The notices still to be closed, oldest first: one for what one pass did to a team, {id, team, asked: [{by, on: [names], off: [names]}], moved?: [{name, to,
 *  by} or {name, moved} or {name, left}]}, a group for each administrator who asked and one of `moved` for each person who joined another team, on an invitation or not, or left; and one for each
 *  person no seat is free for, {id, team, seat: {name, by}}. */
function dueOf(book) {
  const by = new Map();
  for (const [id, e] of Object.entries(book).filter(([, e]) => plain(e) && Number.isFinite(e.done) && e.seen !== true).sort((a, b) => a[1].done - b[1].done)) {
    if (e.kind === "seat") { by.set(id, { id, team: e.team, seat: { name: e.name, by: e.by } }); continue; }
    const key = e.team + ":" + e.pass, n = by.get(key) || { id: key, team: e.team, asked: [] };
    by.set(key, n);
    if (e.moved || e.left) { (n.moved = n.moved || []).push(Object.assign({ name: e.name }, e.left ? { left: e.left } : { moved: true })); continue; }
    if (e.invited) { (n.moved = n.moved || []).push({ name: e.name, to: e.to || "", by: e.by }); continue; }
    let g = n.asked.find((x) => x.by === e.by);
    if (!g) n.asked.push(g = { by: e.by, on: [], off: [] });
    g[e.kind].push(e.name);
  }
  return Array.from(by.values());
}
/** `book` with the notice `id` closed. */
function noteSeen(book, id) {
  const out = Object.assign({}, book);
  for (const [k, e] of Object.entries(out)) if (plain(e) && (k === id || (e.kind !== "seat" && e.team + ":" + e.pass === id))) out[k] = Object.assign({}, e, { seen: true });
  return out;
}

/** What the Team page of team `team` says at `now`: for each person their newest entry, {person, name, kind, by, at, notice, open, invited?, to?, moved?, left?}, `at` the day this Studio did it or, of someone who left, the day they did, `notice` the id of the
 *  notice that tells it and `open` while that is not closed. An entry `people` (the team's own of team-people.json) no longer bears out,
 *  someone taken off and let in again since or the reverse, is not said. */
function rowsOf(book, team, people, now) {
  const by = new Map();
  for (const [id, e] of Object.entries(book).filter(([, e]) => plain(e) && Number.isFinite(e.done)).sort((a, b) => a[1].done - b[1].done)) {
    if (e.team !== team || (e.kind !== "seat" && now - e.done > ROW_MS)) continue;
    by.set(e.person, { person: e.person, name: e.name, kind: e.kind, by: e.by, at: e.left || e.done, notice: e.kind === "seat" ? id : e.team + ":" + e.pass, open: e.seen !== true,
      ...(e.invited ? { invited: true, to: e.to || "" } : e.moved ? { moved: true } : e.left ? { left: true } : {}) });
  }
  return Array.from(by.values()).filter((r) => {
    const e = plain(people) && plain(people[r.person]) ? people[r.person] : null, off = !!e && Number.isFinite(e.removed);
    return r.kind === "seat" || (r.kind === "off" ? off : !off);
  });
}

export { ORDERS_FILE, ROW_MS, readBook, markOff, markOn, noteSent, noteAnswer, noteNoSeat, noteList, dueOf, noteSeen, rowsOf };
