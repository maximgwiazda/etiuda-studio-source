/* THE TEAMS A CATALOG IS ON, as its project.json keeps them: `teams`, one row a team, in the order it joined them.
 *
 *     { team:  the team's id,
 *       relay: {rt, url, lead, handed} | absent,   the team's place on the server, the public half of its lead's key, and when it was handed to that key
 *       folder, place,                     where this computer writes the team's files
 *       sent:  {rev, edition} | absent,    the last revision this computer knows the team has
 *       owed:  [edition] | absent,         the revisions written here and not known to have reached it, oldest first
 *       plain: true | absent,              its catalogs go out in the clear, by the leader's choice
 *       why:   a word | absent,            what keeps the last of them back: "folder", "team" and "server" are tried again,
 *                                          "other" (the team has another computer's revision) and "again" wait for the next publish
 *       given: true | absent }             the team is being given to another leader: no list shows it and nothing is sent to it
 *
 * `team` and `relay` are the leader's and travel between their computers; the rest is this computer's own (src/catalog-travel.cjs).
 * A catalog with no row is on no team. Every reader of the record comes through here, and no row's place, key or people is read for another's. */
"use strict";
const TEAM_RE = /^t-[0-9a-f]{16}$/;
const plain = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** Every row of the record, one a team, a team being given away included. */
function rowsOf(project) {
  const seen = new Set(), out = [];
  for (const r of project && Array.isArray(project.teams) ? project.teams : []) {
    if (!plain(r) || !TEAM_RE.test(String(r.team)) || seen.has(r.team)) continue;
    seen.add(r.team); out.push(r);
  }
  return out;
}
/** The teams the catalog is on: every row but one being given to another leader. */
const teamsOf = (project) => rowsOf(project).filter((r) => r.given !== true); /* plant:ct-given */
const teamRow = (project, team) => teamsOf(project).find((r) => r.team === String(team || "")) || null;
/** The record with `row` in it, in its place where the team has one, and last where it has none. */
function withRow(project, row) {
  const rows = rowsOf(project), i = rows.findIndex((r) => r.team === row.team);
  if (i < 0) rows.push(row); else rows[i] = row;
  /* The folder of a catalog on no team is what a publish with no team would write to in the clear. */
  const next = Object.assign({}, project, { teams: rows, folder: null });
  for (const k of ["place", "sealedTeam", "relay", "owed", "moving"]) delete next[k];
  return next;
}
/** The record without the team `team`; `teams` goes with its last row. */
function withoutRow(project, team) {
  const next = Object.assign({}, project), rows = rowsOf(project).filter((r) => r.team !== String(team || ""));
  if (rows.length) next.teams = rows; else { delete next.teams; next.folder = null; delete next.place; }
  return next;
}
const owedOf = (row) => (row && Array.isArray(row.owed) ? row.owed : []).filter((e) => typeof e === "string");
/** `row` once the team is known to have the revision {rev, edition}: nothing up to it is owed, and a later one still is. */
function sentRow(row, rev, edition) {
  const owed = owedOf(row), at = owed.indexOf(edition), later = at < 0 ? [] : owed.slice(at + 1);
  const next = Object.assign({}, row, { sent: { rev, edition } });
  if (later.length) next.owed = later; else { delete next.owed; delete next.why; }
  return next;
}
/** `row` owing `edition`, kept back by `why` ("" where nothing did). */
function owingRow(row, edition, why) {
  const next = Object.assign({}, row, { owed: owedOf(row).filter((e) => e !== edition).concat([edition]).slice(-50) });
  if (why) next.why = why; else delete next.why;
  return next;
}
/** `row` for a team whose catalogs go out in the clear (`plain`), or sealed. */
function plainRow(row, plain) {
  const next = Object.assign({}, row);
  if (plain) next.plain = true; else delete next.plain;
  return next;
}
/** The rows of a record as a page reads them: `rev` the last the team is known to have (null before any), `owed` whether the last one published
 *  is still on its way, `why` what keeps it back. The team's name is the shell's to give. */
const teamsShown = (project) => teamsOf(project).map((r) => ({ team: r.team, relay: !!(r.relay && r.relay.rt), rev: r.sent ? r.sent.rev : null,
  owed: owedOf(r).length > 0, why: r.why || "" }));
/** The revisions no team has: each owed to every team that owes any, and known at none. */
function owedByAll(project) {
  const rows = teamsOf(project);
  return rows.length ? owedOf(rows[0]).filter((e) => rows.every((r) => owedOf(r).includes(e))) : [];
}

/* THE TEAMS LED BY SOMEBODY ELSE THAN THE CATALOG'S AUTHOR, `others` of the record, one row a team it is offered to:
 *
 *     { offer, team, name, leader,         as the licence service last said them
 *       state: "asked" | "on" | "over",    `by` who or what ended it: "declined", "author", "leader", "admin", "key", "role", "team"
 *       again: {by, at}                    where an administrator offered it again: their name, or "", and when
 *       sent, owed, why }                  as in `teams`, `why` one that is tried again: "server" (no answer), "leader" (its leader's Studio has not
 *                                          let it in yet), "licence", "seat", "full", "key", "refused"; or one of OTHERS_STAY, which wait for the
 *                                          next publish: "other", "again", "size" and "number"
 *
 * Such a team has no folder here, and nothing of it is read: every reader of `teams` passes it by, so none takes it for a team of this leader's. */
const OFFER_RE = /^[0-9a-f]{32}$/, OTHERS_STAY = Object.freeze(["other", "again", "size", "number"]);
function othersOf(project) {
  const seen = new Set();
  return (project && Array.isArray(project.others) ? project.others : []).filter((r) => plain(r) && TEAM_RE.test(String(r.team)) && OFFER_RE.test(String(r.offer)) && !seen.has(r.team) && seen.add(r.team));
}
/** The record with these rows; the key goes with the last of them. */
function withOthers(project, rows) {
  const next = Object.assign({}, project);
  if (rows.length) next.others = rows; else delete next.others;
  return next;
}
/** The record brought in line with `made`, the offers of this catalog as the licence service lists them, newest first: one row a team, its newest offer. A team that
 *  has said yes and has not got the revision that stands, `edition`, is owed it. */
function othersTold(project, made, edition) {
  const newest = new Map();
  for (const o of made) if (!newest.has(o.team)) newest.set(o.team, o);
  return withOthers(project, Array.from(newest.values()).map((o) => {
    const was = othersOf(project).find((r) => r.offer === o.offer) || {}, state = o.ended ? "over" : o.accepted ? "on" : "asked";
    let row = Object.assign({}, was, { offer: o.offer, team: o.team, name: o.label || "", leader: o.leader || "", state, at: o.ended || o.accepted || o.at });
    if (o.via === "admin") row.again = { by: o.again || "", at: o.at }; else delete row.again;
    if (o.ended) { row.by = o.by; delete row.owed; delete row.why; } else delete row.by;
    if (state === "on" && edition && !(row.sent && row.sent.edition === edition) && !owedOf(row).includes(edition)) row = owingRow(row, edition, ""); /* plant:au-first-owed */
    return row;
  }));
}
/** Those rows as a page reads them. */
const othersShown = (project) => othersOf(project).map((r) => ({ offer: r.offer, team: r.team, name: String(r.name || ""), leader: String(r.leader || ""), state: r.state, by: r.by || "", at: Number(r.at) || 0,
  rev: r.sent ? r.sent.rev : null, owed: owedOf(r).length > 0, why: r.why || "",
  ...(plain(r.again) ? { again: true, againBy: String(r.again.by || ""), againAt: Number(r.again.at) || 0 } : {}) }));

module.exports = { OTHERS_STAY, othersOf, withOthers, othersTold, othersShown, TEAM_RE, rowsOf, teamsOf, teamRow, withRow, withoutRow, owedOf, sentRow, owingRow, plainRow, owedByAll, teamsShown };
