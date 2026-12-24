/* THE LICENCE SERVICE'S STANDING INVARIANTS. Three properties, each general across the service rather than one per finding, read from a whole
 * run of licence-service.mjs that must itself pass (i0):
 *
 *   i1 A REFUSAL WRITES NOTHING. tests/licence-service.mjs is run whole in a child process, every world's database hashed table by
 *      table before and after each call; every answer of 400 or more may change only the bookkeeping a refusal is meant to keep:
 *      the rate limit's hits and the replay record's seen. Anything else a refusal leaves is a finding, listed by route,
 *      status, reason and table. The leg grows with the suite: every refusal any leg of licence-service.mjs provokes is judged.
 *   i2 A DEGENERATE BODY MEETS THE FULL BODY'S GATES. A route's empty or clearing form is refused wherever its full form is, save
 *      for an exception the record names: s91's lapsed lead closing its own doors. Today: door/set's closing on a refunded
 *      licence against its full set.
 *   i3 A STORED VALUE IS JUDGED BY ITS READER'S RULE, and one writer cannot crowd out another. door/set keeps a relay address a
 *      desk will later connect to, so the service's store-time rule and the desk's own must agree on a shared list of samples; and a
 *      co-lead's full set must not push another lead's door out of what a desk is handed.
 *
 * The child is licence-service.mjs itself, loaded through a hook in this file that adds the watch and the three scenarios to its
 * text, at anchors it checks: an anchor missing is "blind", exit 2, never a quiet pass. Plants are off in the child
 * (ETIUDA_PLANTS=off), so only the real run's calls are judged.
 *
 *   node tests/licence-invariants.mjs           exit: the number of failed checks, 2 when blind
 */
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import module from "node:module";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = fileURLToPath(import.meta.url), ROOT = path.resolve(path.dirname(HERE), "..");
const NL = "\n";

/* What a refusal may change, everywhere, and by name where a route's own refusal is meant to. */
const ALWAYS = ["hits", "seen"];
const NAMED = []
  /* A managed installation (decision 49, held for a ruling; the role check is the service's and fails closed):
     a token of a tenant whose licence follows Entra, without the role its seat needs, frees the seat it would prove ("a renewal whose token lost the role frees the seat"), so a person removed in Entra stops counting at once, not a window later; and its
     pooled places are named to the relay as freed. The person's company store there is untouched: its
     end counts from the Worker's next daily run (core.mjs storeEnds). The roles that token carried are kept on persons (core.mjs keepRoles), so a team's lead sees a member
     no longer given the Agent role (person/list's `agent`) and can remove them. A lead's removal so also ends every key of the person
     (bindings proved_at 0, core.mjs endedLeadKeys) until a fresh sign-in, as a customer owner's removal does. */
  .concat(["signin", "signin/renew", "signin/desk"].map(route => ({ route, status: 403, reason: "no-role", tables: ["seats", "desk_keys", "removals", "seat_stays", "freed_desks", "persons", "bindings", "team_ties", "directory_cards"],
    why: "a token without the role frees the seat it proves on a licence whose seats follow Entra, the person's choice to stay goes with it, a lead's removal ends their keys, and the roles it carried are kept, and a tie whose admission has already ended is stamped ended at this read as at any (core.mjs tiesEnded); a token without Etiuda.Admin ends the person's administrator's cards (core.mjs noRole)" })))
  /* And where that person led a team there, the refusal is their removal, which its relay is told (attach.mjs REMOVED_LEAD): the instant on the team's
     record and on each key it was set under, those columns alone, watched by themselves. */
  .concat(["signin", "signin/renew", "signin/desk"].map(route => ({ route, status: 403, reason: "no-role", tables: ["teams.removed", "team_leads.removed"],
    why: "a team leader the directory gives no role any more is removed at that refusal, the one place the service hears of it, so their team's relay goes on refusing them" })))
  /* And a team that waited for that person goes back in the same batch, as an order that ran out of time does (core.mjs ordersLost). */
  .concat(["signin", "signin/renew", "signin/desk"].map(route => ({ route, status: 403, reason: "no-role", tables: ["move_orders", "move_desks", "move_persons", "move_kept", "move_ended", "admitted_by", "doors"],
    why: "a team waiting for a person the directory says leads no more is put back at that refusal, or it would wait for somebody who cannot take it" })))
  /* And one refused for want of a free seat, with the leader's role back, keeps that role and ends the day the team waiting for them had left (core.mjs roleBack). */
  .concat(["signin", "signin/renew"].map(route => ({ route, status: 409, reason: "full", tables: ["persons", "removals"],
    why: "a person a team waits for leads again by the directory's word, seat or none, so the team goes on waiting for them" })))
  /* The administrator's card refused for want of Etiuda.Admin ends every card of its person, on any key (core.mjs licence/admin and
     directoryOf), so a role taken away in the directory ends that person's reads of the seats and teams at that check, not a window later. */
  .concat([{ route: "licence/admin", status: 403, reason: "no-role", tables: ["directory_cards"],
    why: "the administrator's card refused for want of the role ends every card of its person, so their reads end at once" }])
  /* Studio's sign-in answered "no-licence" makes the person's code where they have none, in the batch that spends the token, as a desk's
     answer of no licence does (an erasure never leaves a person
     unable to become a customer again, and a payment binds to the code). */
  /* What is kept of the person goes with it: their search terms. */
  .concat([{ route: "signin", status: 403, reason: "no-licence", tables: ["persons", "person_terms"],
    why: "a person no licence admits, their trial had, is answered with a code made for them, so they can still be bought for" }])
  /* A team's key and list sent again as they are held is answered "older", and the team's name it carries is still taken (core.mjs team/key:
     the name goes with the latest list, the one held included), so a team whose key is held has its name by its leader's next start. */
  .concat([{ route: "team/key", status: 409, reason: "older", tables: ["team_names"],
    why: "the name a leader's Studio sends with the key and list it holds already is kept, though the key and list are not replaced" }])
  /* A proved token of an owner's is their latest sign-in, and one refused a seat is told what came of a request, whatever the call answers
     (core.mjs requestsSeen, toldOf): those two columns are watched by themselves, so any other write to their rows is still caught. */
  .concat(["signin", "signin/renew", "signin/desk", "keys/end", "licence/admin"].map(route => ({ route, tables: ["persons.owner_seen"],
    why: "an owner who signs in is seen to be there even where the call is refused, so nobody takes the licence as an absent owner's" })))
  .concat([{ route: "signin", status: 403, tables: ["owner_notes.handle"],
    why: "a refused sign-in binds no key, so each line it tells keeps its handle, by which the Studio told it can close it" }])
  /* What lapses unanswered goes before the route reads it, at any act on the licence's ownership (core.mjs pendingLapse). */
  .concat([{ route: "owner/request", status: 409, reason: "present", tables: ["owner_notes"],
    why: "a line shown for its days is cleared before the request is judged" }])
  /* Several people in one request, a batch each: a fault at one leaves those before it done (licence-service.mjs ORG3, TP3), and the repeat finishes. */
  .concat([{ route: "person/remove", status: 500, reason: "fault", tables: ["bindings", "freed_desks", "admits", "admitted_by", "seats", "removals", "team_ties", "admin_acts", "licence_exclusions"],
    why: "a removal of several stopped by a fault leaves each person before it wholly removed and the rest untouched" },
  { route: "team/people", status: 500, reason: "fault", tables: ["admitted_by", "team_ties", "admin_acts", "move_orders", "move_desks", "move_persons", "team_key_people", "people_orders"],
    why: "people moved to another team, stopped by a fault, leaves each before it wholly on one team and the rest untouched" }]);

/* The reader's rule for a door's relay address (i3) is the desk's own door rule decision 31 (by decision):
   a door is kept, offered and knocked only where its address is a relay the build
   trusts, narrower than an invitation's teamChannelOf. It is read from the pinned engine's shell/main.js, signinDoorAddressOk, and
   run here, so the samples carry addresses only and every verdict is the desk's. A pin that predates that rule leaves the address
   half of i3 NOT JUDGED (counted, never passed), and teamChannelOf is not used in its place, being the wrong rule for doors. */
const RELAY_SAMPLES = [
  "https://etiuda.dev/relay/v1", "https://etiuda.dev/relay-staging/v1", "https://relay.example.dev", "https://relay.example.dev:8443/teams/",
  "http://etiuda.dev/relay/v1", "https://ETIUDA.dev/relay/v1", "https://etiuda.dev/relay v1", "https://user@etiuda.dev/relay/v1",
  "https://etiuda.dev/relay/v1?x=1", "https://etiuda.dev/" + "a".repeat(300), "https://etiuda.dev/" + "b".repeat(600), "",
];
/* A function's whole text in the pin, from "function <name>(" to its closing brace, or null where it is not there once. */
function pinnedFunction(text, name) {
  const head = "function " + name + "(", at = text.indexOf(head);
  if (at < 0 || text.indexOf(head, at + 1) >= 0) return null;
  for (let i = text.indexOf("{", at), depth = 0; i > 0 && i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}" && --depth === 0) return text.slice(at, i + 1);
  }
  return null;
}
/* The desk's door rule from the pin: signinDoorAddressOk with what it reads (teamChannelOf, DOOR_RELAYS), taken from the pin's text
   together and run in a context of their own, so the verdict is the installed desk's code; null where the pin has no such rule yet.
   ETIUDA_INV_PIN_MAIN names another shell/main.js, for proving the reading against a pin not yet moved. A rule present but not
   readable throws, which the leg reports as a failure, never as NOT JUDGED. */
function deskDoorRule() {
  const file = process.env.ETIUDA_INV_PIN_MAIN || path.join(ROOT, "engine", "pinned", "shell", "main.js");
  const text = fs.readFileSync(file, "utf8");
  if (text.indexOf("function signinDoorAddressOk(") < 0) return null;
  const rule = pinnedFunction(text, "signinDoorAddressOk"), chan = pinnedFunction(text, "teamChannelOf");
  const list = /^const DOOR_RELAYS = [^\n]*;$/m.exec(text);
  if (!rule || !chan || !list) throw new Error("the pin's door rule is there but could not be read whole from " + file);
  const ctx = vm.createContext({});
  vm.runInContext(list[0].replace(/^const /, "var ") + NL + chan + NL + rule + NL + "this.rule = signinDoorAddressOk;", ctx);
  if (typeof ctx.rule !== "function") throw new Error("the pin's door rule did not load from " + file);
  return (url) => ctx.rule({ rt: "0123456789abcdef0123456789abcdef", url }, true) === true;
}

/* ---- the hook: licence-service.mjs with the watch and the scenarios added ----------------------------------------------- */
function transform(src) {
  const blind = [];
  const once = (a, b) => { if (src.split(a).length !== 2) { blind.push(a.slice(0, 70)); return; } src = src.replace(a, b); };
  once("let ipN = 0;", `let ipN = 0;
const INV = globalThis.__licenceInvariantsStore;
`);
  once("    DELEGATION: JSON.stringify(opts.delegation || DELEGATION), HASH_KEY: hashKey, PROVIDERS: TEST_PROVIDERS }, opts.env || {});",
    "    DELEGATION: JSON.stringify(opts.delegation || DELEGATION), HASH_KEY: hashKey, PROVIDERS: TEST_PROVIDERS }, opts.env || {});");
  once(`      const res = await service.fetch(new Request((co.base || "https://licence.test") + (co.prefix || "/licence/v1/") + route + (co.query || ""), init), env);
      const text = await res.text();`,
    `      let pre = INV.snap(db), preSeats = INV.seats(db), preLeft = INV.leftState(db), preInv = INV.invState(db, env.HASH_KEY);
      const early = new Set();
      const act = { overlapped: INV.active > 0, leg: INV.leg };
      act.rebase = () => { pre = INV.snap(db); preSeats = INV.seats(db); preLeft = INV.leftState(db); preInv = INV.invState(db, env.HASH_KEY); };
      act.cut = () => { const at = INV.snap(db); for (const k of Object.keys(at)) if (at[k] !== pre[k]) early.add(k); };
      INV.active++; if (INV.cur) INV.cur.overlapped = true; const was = INV.cur; INV.cur = act;
      let res;
      try { res = await service.fetch(new Request((co.base || "https://licence.test") + (co.prefix || "/licence/v1/") + route + (co.query || ""), init), env); }
      finally { INV.active--; INV.cur = was; }
      const text = await res.text();
      let said = null; try { said = JSON.parse(text); } catch {}
      const named = res.status < 400 && !!said && said.ok === true && typeof said.reason === "string" && said.reason !== "";
      if (res.status >= 400 || named) { const post = INV.snap(db);
        INV.rows.push({ route, status: res.status, reason: (said && said.reason) || "", wait: named, tables: Object.keys(post).filter(k => post[k] !== pre[k] || early.has(k)),
          took: named ? INV.took(preSeats, INV.seats(db)) : [], left: named ? INV.left(preLeft, INV.leftState(db), init.body) : [], overlapped: act.overlapped,
          taken: named ? INV.taken(preInv, INV.invState(db, env.HASH_KEY)) : false, leg: act.leg }); }`);
  /* THE LEG THE CALL CAME FROM, named in a finding's line, so a red points at its scene. */
  once("    LEG_NOW = id;\n    try { await fn(); }",
    "    LEG_NOW = id;\n    try { INV.leg = id; await fn(); }");
  /* OA12'S INJECTED ACT (on i1w): the leg makes its race by a write of its own inside the sign-in's call,
     after the invitation's read (a refund by raw SQL, or a withdrawal through another call, which marks the call overlapped and sets it aside);
     the watch's baseline for that call is taken again after the act, so only what the sign-in itself writes from there is judged. A write
     the sign-in makes to licences after that point is still caught (the plant inv-wait-touches-licences shows it). */
  /* Every leg that injects an act this way (OA12 and AN12, at the Join since board 1017): each such line, at least one. */
  const every = (x, y) => { if (src.split(x).length < 2) { blind.push(x.slice(0, 70)); return; } src = src.split(x).join(y); };
  every("if (!done && r) { done = true; await act(); } return r; };", "if (!done && r) { done = true; await act(); if (INV.cur && INV.cur.rebase) INV.cur.rebase(); } return r; };");
  /* A RACE STAGED BY beforeBatch (LR11, VX1 and their kin): a payment by raw SQL lands inside the renewal's call, before its seat batch.
     The call keeps every table it changed before that act; the act's own writes are set aside by a fresh baseline, so what the call
     writes from its batch on is still judged. */
  once("      if (!fired && stmts.some(x => re.test(String(x.sql)))) { fired = true; db.batch = real; await between(); }",
    "      if (!fired && stmts.some(x => re.test(String(x.sql)))) { fired = true; db.batch = real; const cur = INV.cur; if (cur && cur.cut) cur.cut();"
    + " await between(); if (cur && cur.rebase) cur.rebase(); }");
  once("  try { await legs(real, (cond, line) => { const id = String(line).split(\" \")[0]; if (LEG_NOW) { if (!LEG_OF.has(id)) LEG_OF.set(id, new Set()); LEG_OF.get(id).add(LEG_NOW); } return check(cond, line); }); }\n  finally { globalThis.fetch = realFetch; }",
    `  try { await legs(real, check);
    await globalThis.__licenceInvariants(real, { world, attach, signin, setDoors, doorFor, deskSignin, onTeams, msToken, handed, doorLines, newKey, TENANT_A, MS, DAY });
  } finally { globalThis.fetch = realFetch; }`);
  return { src, blind };
}

async function scenarios(K, h) {
  const out = {};
  /* i2: door/set's closing and its full set, on a licence refunded after the lead set a door. */
  {
    const w = h.world(K);
    const lic = await h.attach(w, { tenant: h.TENANT_A, leadSeats: 3, seats: 9, order: "INV-I2" });
    const lead = h.newKey();
    await h.signin(w, lead, h.MS, h.msToken(w, { sub: "inv-i2-lead" }));
    const kept = await h.setDoors(w, lead, [h.doorFor(lead, "inv-i2-a")]);
    w.db.raw.prepare("UPDATE licences SET refunded = 1 WHERE id = ?").run(lic.id);
    const full = await h.setDoors(w, lead, [h.doorFor(lead, "inv-i2-b")]);
    const empty = await h.setDoors(w, lead, [], { closed: [h.doorFor(lead, "inv-i2-a").team] });
    const rows = w.db.raw.prepare("SELECT COUNT(*) AS n FROM doors").get().n;
    out.i2 = { kept: kept.status, full: full.status, fullReason: full.body && full.body.reason || full.text.slice(0, 40), empty: empty.status,
      emptyReason: empty.body && (empty.body.reason || (empty.body.ok ? "ok" : "")) || empty.text.slice(0, 40), rowsAfter: rows };
  }
  /* i3a: each relay sample set as a door, one per set, and whether the service kept it. */
  {
    const w = h.world(K);
    await h.attach(w, { tenant: h.TENANT_A, leadSeats: 3, seats: 9, order: "INV-I3A" });
    const lead = h.newKey();
    await h.signin(w, lead, h.MS, h.msToken(w, { sub: "inv-i3a-lead" }));
    out.i3a = [];
    let n = 0;
    for (const url of RELAY_SAMPLES) {
      const r = await h.setDoors(w, lead, [h.doorFor(lead, "inv-i3a-" + (++n), { url })]);
      out.i3a.push({ url, kept: r.status === 200 && !!(r.body && r.body.ok) });
    }
  }
  /* i3b: one co-lead's door, then another's full set of DOORS_PER_LEAD; is the first still handed to a desk? */
  {
    const w = h.world(K);
    await h.attach(w, { tenant: h.TENANT_A, leadSeats: 3, seats: 9, order: "INV-I3B" });
    const l1 = h.newKey(), l2 = h.newKey();
    await h.signin(w, l1, h.MS, h.msToken(w, { sub: "inv-i3b-l1" }));
    await h.signin(w, l2, h.MS, h.msToken(w, { sub: "inv-i3b-l2" }));
    const lone = h.doorFor(l1, "inv-i3b-lone");
    const a = await h.setDoors(w, l1, [lone]);
    const many = Array.from({ length: K.core.DOORS_PER_LEAD || 16 }, (_, i) => h.doorFor(l2, "inv-i3b-" + i));
    const b = await h.setDoors(w, l2, many);
    /* A desk on both leads' teams, each having admitted its person by code (a team is its lead's own: a desk is handed its own teams' doors). */
    const m = h.onTeams ? await h.onTeams(w, [l1, l2], () => h.msToken(w, { sub: "inv-i3b-member" }), "inv-i3b-d")
      : await h.deskSignin(w, h.msToken(w, { sub: "inv-i3b-member" }), { desk: "inv-i3b-d" });
    const got = h.handed(m) || [];
    out.i3b = { set1: a.status, set2: b.status, handed: got.length, loneHanded: got.indexOf(h.doorLines([lone], l1)[0]) > -1 };
  }
  globalThis.__licenceInvariantsStore.scenarios = out;
}

/* THIS LEG'S PLANTS (i1w's teeth), each named alone: LICENCE_INVARIANTS_PLANT=<name> node tests/licence-invariants.mjs, expected red on i1w.
   inv-wait-touches-invites: the take at sign-in is gone (Join is the only way), so no wait may touch invites; a wait's batch writing an
   invitation row must be named, with no allowance for a wait that took one. inv-wait-touches-licences: every wait's batch also writes licences,
   a table no wait may write. inv-wait-touches-teams: it says of every team that its leader was removed, which only the waiter's own lost role may.
   inv-race-call-touches-licences: the seat
   batch of a renewal that carries the licence end its reads saw (opt.runs) also writes its licence, in the batch a race staged by
   beforeBatch (LR11, VX1) lands before; the baseline taken after that act must still catch it, so the step sets aside the act's
   writes and not the call's own. */
const INV_PLANTS = [
  { name: "inv-wait-touches-invites", from: 'const base = [c.db.prepare("DELETE FROM seen WHERE until < ?1").bind(c.now)].concat(stillHeld, lost(unspent(spend)).map(build => statementOf(c.db, build)) /* plant:role-lost-wait */, [personRow(c.db, s, c.now, spend.digest)])',
    to: 'const base = [c.db.prepare("DELETE FROM seen WHERE until < ?1").bind(c.now), c.db.prepare("INSERT OR REPLACE INTO invites (licence, address, lead, team, at) SELECT id, \'x\', \'x\', NULL, 1 FROM licences LIMIT 1")].concat(stillHeld, lost(unspent(spend)).map(build => statementOf(c.db, build)) /* plant:role-lost-wait */, [personRow(c.db, s, c.now, spend.digest)])' },
  { name: "inv-wait-touches-licences", from: 'const base = [c.db.prepare("DELETE FROM seen WHERE until < ?1").bind(c.now)].concat(stillHeld, lost(unspent(spend)).map(build => statementOf(c.db, build)) /* plant:role-lost-wait */, [personRow(c.db, s, c.now, spend.digest)])',
    to: 'const base = [c.db.prepare("DELETE FROM seen WHERE until < ?1").bind(c.now), c.db.prepare("UPDATE licences SET grace_days = grace_days + 1")].concat(stillHeld, lost(unspent(spend)).map(build => statementOf(c.db, build)) /* plant:role-lost-wait */, [personRow(c.db, s, c.now, spend.digest)])' },
  { name: "inv-wait-touches-teams", from: 'const base = [c.db.prepare("DELETE FROM seen WHERE until < ?1").bind(c.now)].concat(stillHeld, lost(unspent(spend)).map(build => statementOf(c.db, build)) /* plant:role-lost-wait */, [personRow(c.db, s, c.now, spend.digest)])',
    to: 'const base = [c.db.prepare("DELETE FROM seen WHERE until < ?1").bind(c.now), c.db.prepare("UPDATE teams SET removed = ABS(removed) + 1")].concat(stillHeld, lost(unspent(spend)).map(build => statementOf(c.db, build)) /* plant:role-lost-wait */, [personRow(c.db, s, c.now, spend.digest)])' },
  { name: "inv-race-call-touches-licences", from: '      + " AND " + taken(q, true))); /* plant:removal-cleared */',
    to: '      + " AND " + taken(q, true)));\n    if (opt.runs) stmts.push(statement(q => "UPDATE licences SET grace_days = grace_days + 1 WHERE id = " + q(licence)));' },
];

function installHook() {
  const store = { rows: [], active: 0, cur: null, scenarios: null, blind: [] };
  store.snap = (db) => {
    const o = {};
    for (const { name } of db.raw.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) {
      const rows = db.raw.prepare("SELECT * FROM \"" + name + "\"").all(), hash = (x) => crypto.createHash("sha256").update(JSON.stringify(x)).digest("hex");
      /* A column a refusal may write is watched by itself, under "table.column" (the first, where two are written as one), and the table without it. */
      const apart = { persons: ["owner_seen"], owner_notes: ["handle"], teams: ["removed", "moved"], team_leads: ["removed", "named"] }[name];
      if (apart) { o[name + "." + apart[0]] = hash(rows.map((r) => apart.map((c) => r[c])).filter((v) => v.some(Boolean))); for (const r of rows) for (const c of apart) delete r[c]; }
      /* licences.seats_held follows seats (its triggers), which are watched themselves: what is watched of it is that the two still agree. */
      if (name === "licences") {
        for (const r of rows) delete r.seats_held;
        try {
          o["licences.seats_held"] = hash(db.raw.prepare("SELECT id FROM licences WHERE seats_held <> (SELECT COUNT(*) FROM seats WHERE licence = licences.id AND seen_at > 0)").all());
        } catch { /* a base tree without the column */ }
      }
      o[name] = hash(rows);
    }
    return o;
  };
  /* THE SEATS A CALL LEAVES COUNTED (i1w-seat): a seat counts only with both its seen and its proved instant set (every free in the
     service zeroes both, and seatCounts reads neither at 0), so a wait takes a seat exactly where a row comes out of the call with both set
     and either differing from what it went in with. A wait proving a freed seat again leaves seen_at at 0, and a release zeroes both; a
     wait's write is judged by what it means and not by the table. */
  store.seats = (db) => {
    const o = {};
    for (const r of db.raw.prepare("SELECT person, licence, seen_at, proved_at FROM seats").all()) o[r.person] = r;
    return o;
  };
  store.took = (pre, post) => Object.keys(post).filter((k) => {
    const a = pre[k], b = post[k];
    if (!(b.seen_at > 0 && b.proved_at > 0)) return false;
    return !a || a.seen_at !== b.seen_at || a.proved_at !== b.proved_at || a.licence !== b.licence;
  }).map(() => "seat");
  /* WHAT A WAIT MAY WRITE FOR A REMOVAL: a wait by a person the company no longer assigns comes after
     their removal from its licence (tests/licence-service.mjs Q13b), so removals and stores rows may change, and a seat_stays row may go,
     only for a (licence, person) whose desk seat on a licence following Entra went from seen to unseen in that call, and freed_desks rows only for that person's keys
     held there before the call. Anything else such a row says is named.
     AND A RELEASE NAMES WHAT IT FREES: a wait that releases a person's seat on a licence of their own from before
     the turn (releaseBefore: proved before the call, unproved after, on a licence not following Entra) may write freed_desks rows on that
     licence for what that seat frees: the person's desk keys there, their Studio keys bound there; nothing else. Only the waiting person's own seats: the person whose desk the request names and whose row for it the wait
     stamped latest (person_desks); a seat of anyone else unproved in a wait is named. */
  /* A table or column a base tree (E6's) has not yet reads as empty: nothing of it can change there. */
  const rowsOr = (db, sql) => { try { return db.raw.prepare(sql).all(); } catch { return []; } };
  store.leftState = (db) => ({
    seats: rowsOr(db, "SELECT s.person, s.licence, s.seen_at, l.seat_source AS source FROM seats s JOIN licences l ON l.id = s.licence"),
    keys: rowsOr(db, "SELECT licence, person, desk_key FROM desk_keys"),
    removals: rowsOr(db, "SELECT * FROM removals"),
    stays: rowsOr(db, "SELECT * FROM seat_stays"),
    stores: rowsOr(db, "SELECT * FROM stores"),
    freed: rowsOr(db, "SELECT * FROM freed_desks"),
    proved: rowsOr(db, "SELECT s.person, s.licence, s.proved_at, l.seat_source AS source FROM seats s JOIN licences l ON l.id = s.licence"),
    binds: rowsOr(db, "SELECT licence, person, lead FROM bindings WHERE person IS NOT NULL"),
    desks: rowsOr(db, "SELECT person, desk_key, signed_at FROM person_desks"),
    teams: rowsOr(db, "SELECT rt, person, removed, moved FROM teams"),
    leads: rowsOr(db, "SELECT l.rt, l.lead, l.removed, l.named, t.person FROM team_leads l JOIN teams t ON t.rt = l.rt"),
    roles: rowsOr(db, "SELECT person, IFNULL(roles, 0) AS roles FROM persons"),
  });
  store.left = (pre, post, body) => {
    const before = new Map(pre.seats.map((r) => [r.person, r]));
    const gone = new Set(post.seats.filter((r) => { const a = before.get(r.person);
      return r.source === "entra" && !!a && a.licence === r.licence && a.seen_at > 0 && r.seen_at === 0; }).map((r) => r.licence + "|" + r.person));
    const changed = (a, b, key) => { const was = new Map(a.map((r) => [key(r), JSON.stringify(r)])), now = new Map(b.map((r) => [key(r), JSON.stringify(r)]));
      return [...new Set([...was.keys(), ...now.keys()])].filter((k) => was.get(k) !== now.get(k)).map((k) => JSON.parse(now.get(k) || was.get(k))); };
    const off = [];
    /* A removal's staying choice only ever goes: a row written or changed there is named whoever it is for. */
    const stayed = new Set(post.stays.map((r) => JSON.stringify(r)));
    for (const r of changed(pre.stays, post.stays, (x) => x.licence + "|" + x.person))
      if (stayed.has(JSON.stringify(r)) || !gone.has(r.licence + "|" + r.person)) off.push("seat_stays " + r.licence);
    let desk = null; try { desk = JSON.parse(String(body)).desk; } catch { desk = null; }
    const mine = (post.desks || []).filter((d) => typeof desk === "string" && d.desk_key === desk).sort((a, b) => b.signed_at - a.signed_at)[0];
    const waiter = mine ? mine.person : null;
    /* The day of an order that waits for the waiter themselves ("awaited:", core.mjs roleGone and roleBack) goes where that call says they lead, and is written only where it says they do not. */
    const dayOf = (r) => !!waiter && r.person === "awaited:" + waiter && post.removals.some((x) => x.licence === r.licence && x.person === r.person) !== post.roles.some((x) => x.person === waiter && (x.roles & 2) === 2);
    for (const r of changed(pre.removals, post.removals, (x) => x.licence + "|" + x.person)) if (!gone.has(r.licence + "|" + r.person) && !dayOf(r)) off.push("removals " + r.licence);
    for (const r of changed(pre.stores, post.stores, (x) => x.rt)) if (!gone.has(r.licence + "|" + r.person)) off.push("stores " + String(r.rt).slice(0, 6));
    /* A person's one seat is released from a licence by unproving it there or by moving it to another licence. */
    const now = new Map((post.proved || []).map((r) => [r.person + "|" + r.licence, r]));
    const unproved = (pre.proved || []).filter((a) => { const r = now.get(a.person + "|" + a.licence); return a.proved_at > 0 && (!r || r.proved_at === 0); });
    for (const r of unproved) if (r.person !== waiter) off.push("an unproved seat " + r.licence + " of another person");
    const released = unproved.filter((r) => r.person === waiter && r.source !== "entra");
    const releasedKey = (r) => released.some((x) => String(x.licence) === String(r.licence) && (pre.keys.some((k) => k.person === x.person && k.licence === x.licence && k.desk_key === r.desk_key)
      || (pre.binds || []).some((b) => b.person === x.person && b.licence === x.licence && b.lead === r.desk_key)));
    /* A TEAM'S LEADER REMOVED IN A WAIT: the waiter's own teams alone, and only where that same call took the leader's role from the roles kept of them. */
    const leads = (rows, person) => rows.some((r) => r.person === person && (r.roles & 2) === 2), lostRole = !!waiter && leads(pre.roles, waiter) && !leads(post.roles, waiter);
    for (const [what, k] of [["teams", (x) => x.rt], ["leads", (x) => x.rt + "|" + x.lead]])
      for (const r of changed(pre[what], post[what], k)) if (!(lostRole && r.person === waiter && r.removed > 0)) off.push("a team's leader removed " + String(r.rt).slice(0, 6));
    for (const r of changed(pre.freed, post.freed, (x) => x.licence + "|" + x.desk_key))
      if (!pre.keys.some((k) => k.licence === r.licence && k.desk_key === r.desk_key && gone.has(k.licence + "|" + k.person)) && !releasedKey(r)) off.push("freed_desks " + r.licence);
    return off;
  };
  /* WHAT A WAIT MAY WRITE FOR AN INVITATION IT TOOK (a ruling:
     a person invited by email to a full team and diverted to their own trial has the admission written, so the invitation's
     press seats them when room comes): admits, admitted_by and invites rows may change in a wait only where that same call's own diff took
     an invitation away, and only for the person whose kept address it was, on that invitation's licence. Keyed on the rows the call changed,
     never on anything a leg says. */
  /* An invitation keeps its address as a keyed hash since board 1017 (core.mjs addressKeyed: HMAC-SHA-256 under the world's HASH_KEY of
     "etiuda-licence-address", a newline and the address in lower case), so a person's kept address is compared in that form. */
  const keyedAddr = (hashKey, a) => crypto.createHmac("sha256", Buffer.from(String(hashKey), "hex")).update("etiuda-licence-address\n" + String(a).toLowerCase()).digest("hex");
  store.invState = (db, hashKey) => ({
    invites: rowsOr(db, "SELECT licence, address FROM invites"),
    admits: rowsOr(db, "SELECT licence, org FROM admits"),
    by: rowsOr(db, "SELECT licence, person, lead, team FROM admitted_by"),
    addr: Object.fromEntries(rowsOr(db, "SELECT person, address FROM persons WHERE address IS NOT NULL").map((r) => [r.person, keyedAddr(hashKey, r.address)])),
  });
  store.taken = (pre, post) => {
    const diff = (a, b, key) => { const was = new Set(a.map(key)), now = new Set(b.map(key));
      return { gone: a.filter((r) => !now.has(key(r))), came: b.filter((r) => !was.has(key(r))) }; };
    const inv = diff(pre.invites, post.invites, (r) => r.licence + "|" + r.address);
    if (!inv.gone.length || inv.came.length) return false;
    const ownAddr = (person) => post.addr[person] || pre.addr[person];
    const tookFor = (licence, person) => inv.gone.some((g) => g.licence === licence && !!ownAddr(person) && g.address === ownAddr(person));
    if (!inv.gone.every((g) => Object.keys(post.addr).some((p) => post.addr[p] === g.address))) return false;
    const ad = diff(pre.admits, post.admits, (r) => r.licence + "|" + r.org), by = diff(pre.by, post.by, (r) => [r.licence, r.person, r.lead, r.team].join("|"));
    const PERSON = "person:";
    return ad.gone.concat(ad.came).every((r) => String(r.org).startsWith(PERSON) && tookFor(r.licence, String(r.org).slice(PERSON.length)))
      && by.gone.concat(by.came).every((r) => tookFor(r.licence, r.person));
  };
  globalThis.__licenceInvariantsStore = store;
  globalThis.__licenceInvariants = scenarios;
  const target = pathToFileURL(path.join(ROOT, "tests", "licence-service.mjs")).href;
  /* A PLANT OF THIS LEG'S OWN, named alone by LICENCE_INVARIANTS_PLANT, changes one line of the service the child loads, to show a rule of
     i1w has teeth; an anchor not met once is blind. */
  const plant = INV_PLANTS.find((p) => p.name === process.env.LICENCE_INVARIANTS_PLANT);
  if (process.env.LICENCE_INVARIANTS_PLANT && !plant) store.blind.push("no plant named " + process.env.LICENCE_INVARIANTS_PLANT);
  const coreUrl = pathToFileURL(path.join(ROOT, "service", "licence", "core.mjs")).href;
  module.registerHooks({ load(url, context, next) {
    const r = next(url, context);
    if (plant && url === coreUrl) {
      const text = String(r.source);
      if (text.split(plant.from).length !== 2) { store.blind.push("plant " + plant.name + ": its line is not in core.mjs once"); return r; }
      return Object.assign({}, r, { source: text.split(plant.from).join(plant.to) });
    }
    if (url !== target) return r;
    const t = transform(String(r.source));
    store.blind = store.blind.concat(t.blind);
    return Object.assign({}, r, { source: t.src });
  } });
  process.on("exit", () => {
    try { fs.writeFileSync(process.env.LICENCE_INVARIANTS_OUT, JSON.stringify({ rows: store.rows, scenarios: store.scenarios, blind: store.blind })); } catch { /* the parent says blind */ }
  });
}

/* ---- the parent: one child, then the three judgements ---------------------------------------------------------------------- */
async function parent() {
  let checks = 0, failed = 0;
  const check = (ok, line) => { checks++; if (!ok) failed++; process.stdout.write((ok ? "  ok   " : "  FAIL ") + line + NL); };
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-licence-invariants-"));
  const outFile = path.join(dir, "out.json");
  const env = Object.assign({}, process.env, { LICENCE_INVARIANTS_HOOK: "1", LICENCE_INVARIANTS_OUT: outFile, ETIUDA_PLANTS: "off" });
  /* The judgements read every leg's calls, so a leg filter left in the shell never narrows the child. */
  delete env.LICENCE_ONLY;
  const code = await new Promise((resolve) => {
    const p = spawn(process.execPath, ["--import", pathToFileURL(HERE).href, path.join("tests", "licence-service.mjs")], { cwd: ROOT, env, windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    p.stderr.on("data", (d) => { err += d; });
    p.on("close", (c) => { if (c && c !== 0) process.stdout.write("  (licence-service.mjs itself exited " + c + ": " + err.split(/\r?\n/).filter((l) => /FAIL|Error/.test(l)).slice(0, 3).join(" | ") + ")" + NL); resolve(c); });
  });
  let got = null;
  try { got = JSON.parse(fs.readFileSync(outFile, "utf8")); } catch { got = null; }
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* scratch */ }
  if (!got || got.blind.length || !got.scenarios || !got.rows.length) {
    process.stdout.write("  BLIND " + (!got ? "no result from the child (exit " + code + ")" : got.blind.length ? "anchors not in licence-service.mjs: " + got.blind.join(" | ")
      : !got.scenarios ? "the scenarios did not run" : "no refusal was watched") + NL);
    process.stdout.write("#counts checks=" + checks + " failed=" + failed + " blind=1" + NL);
    return 2;
  }

  check(code === 0, "i0 licence-service.mjs, run whole with the watch and its plants off, passes: exit " + code);

  /* i1 */
  let notJudgedW = 0;
  const allowed = (r) => r.tables.filter((t) => ALWAYS.indexOf(t) < 0 && !NAMED.some((n) => n.route === r.route && (n.status === undefined || n.status === r.status)
    && (n.reason === undefined || n.reason === r.reason) && n.tables.indexOf(t) > -1));
  const judged = got.rows.filter((r) => !r.overlapped && !r.wait);
  const bad = judged.filter((r) => allowed(r).length);
  const groups = new Map();
  for (const r of bad) { const k = r.route + " " + r.status + " " + r.reason + " -> " + allowed(r).join(","); groups.set(k, (groups.get(k) || 0) + 1); }
  check(judged.length >= 100 && bad.length === 0, "i1 a refusal writes nothing beyond the rate limit and the replay record: "
    + judged.length + " refusals judged (" + (got.rows.length - judged.length) + " overlapping calls set aside), " + bad.length + " wrote more"
    + (bad.length ? ": " + [...groups].map(([k, n]) => n + "x " + k).join("; ") : ""));
  check(judged.some((r) => r.tables.indexOf("hits") > -1), "i1 control: the watch sees writes at all (refusals counting a rate-limit hit are seen as such)");

  /* i1w: a named wait (by, decision 32 decision: a desk's sign-in when the licence has no free seat succeeds as a
     state of its own: the person proved, the token spent, the desk theirs, and the next quiet renewal seats it). Every answer that is
     ok and carries a reason is such a state; it writes the person, the person's desk and the spent token (the replay record), and
     never a seat. A wait may also write seats and desk_keys without taking a
     seat: a freed seat of the person's, proved again by the fresh sign-in yet left unseen and so counted by nobody (tests/licence-service.mjs
     Q10a holds it unseen), and, for a person the company assigned, their seats before the turn released in the same batch (Q5e). And
     a wait on their own licence by a person the company no longer assigns comes after their
     removal from the company's licence, which writes removals, freed_desks and stores, as a no-role does (tests/licence-service.mjs Q13b):
     admitted only where they serve that removal (store.left). And a wait by a team leader the directory leaves the agent's role alone writes their removal
     on their teams' records (RML8), since the roles kept of them change in it and no later sign-in would tell it: admitted there alone (store.left). */
  const WAIT_ROWS = ["persons", "persons.owner_seen", "person_desks", "person_terms", "seen", "hits", "seats", "desk_keys", "removals", "seat_stays", "freed_desks", "stores", "teams.removed", "team_leads.removed"];
  /* By ruling ("Join is the only way (board 1017). Nobody is put on a team or a licence at sign-in by another
     person's act alone") no sign-in takes an invitation, so a wait never writes admits, admitted_by or invites: the earlier allowance
     for a wait that took one (R12) is gone, and the control below now holds that none did (store.taken still reads the call's rows). */
  const TAKEN_ROWS = [];
  /* And since the named person's own press (board 1011), an Accept that found no lead seat free is answered ok with the reason "full" and writes the
     naming's own mark beside the replay record: lead_names (blocked_at), which is how the team owner reads that the seat could not be taken and how the
     person is asked again once one is free. It writes no seat and moves nobody. */
  /* And since board 1017, an Accept of a naming by address whose address the provider did not vouch is answered ok with the reason "confirm" and
     writes the person's candidacy (lead_candidates), which the team owner confirms; it writes no seat and moves nobody. */
  const mayWrite = (r, t) => WAIT_ROWS.indexOf(t) > -1 || (r.taken === true && TAKEN_ROWS.indexOf(t) > -1) || (r.route === "lead/accept" && t === "lead_names")
    || (r.route === "lead/accept" && r.reason === "confirm" && t === "lead_candidates");
  const waits = got.rows.filter((r) => r.wait && !r.overlapped);
  if (!waits.length) { notJudgedW = 1; process.stdout.write("  NOT JUDGED i1w a named wait writes the person, the desk and the spent token and no seat: no answer was a named wait (ok with a reason) on this tree" + NL); }
  else {
    /* At most the person and the person's desk, since a repeat wait (a renewal while still waiting, a person returning) finds them already
       held exactly as a wait writes them; always the spent token. */
    const off = waits.filter((r) => r.tables.some((t) => !mayWrite(r, t)) || r.tables.indexOf("seen") < 0 || (r.took || []).length > 0 || (r.left || []).length > 0);
    check(off.length === 0, "i1w a named wait writes the person, the person's desk and the spent token, a freed seat proved again or a release and the keys it frees, and for a"
      + " person removed from a licence following Entra only that removal's rows; it leaves no seat counted that was not: " + waits.length + " wait(s) judged ("
      + [...new Set(waits.map((r) => r.route + " " + r.reason))].join(", ") + ")" + (off.length ? "; off: " + off.map((r) => (r.leg ? r.leg + ": " : "") + r.route + " " + r.reason + " -> " + r.tables.join(",")
      + ((r.took || []).length ? " took a seat" : "") + ((r.left || []).length ? " changed " + r.left.join(", ") + ", which no removal or release of its own explains" : "")).join("; ") : ""));
    check(waits.some((r) => r.tables.indexOf("removals") > -1), "i1w control: a wait that writes removals for its own removal is among those judged, so the removal rule is not judging nothing: "
      + waits.filter((r) => r.tables.indexOf("removals") > -1).length + " of " + waits.length);
    check(waits.some((r) => r.tables.indexOf("seats") > -1), "i1w control: a wait that writes the seats table is among those judged, so the seat rule is not judging nothing: "
      + waits.filter((r) => r.tables.indexOf("seats") > -1).length + " of " + waits.length);
    check(!waits.some((r) => r.taken === true), "i1w no wait took an invitation (board 1017: Join is the only way): "
      + waits.filter((r) => r.taken === true).length + " of " + waits.length);
  }

  /* i2 */
  const s = got.scenarios;
  check(s.i2.kept === 200 && s.i2.full >= 400 && s.i2.empty >= 400,
    "i2 door/set's closing meets the full set's gates: on a refunded licence the full set is refused (" + s.i2.full + " " + s.i2.fullReason
    + ") and so is the empty clear (" + s.i2.empty + " " + s.i2.emptyReason + "), rows " + s.i2.rowsAfter + " (s91's lapsed clear is the named exception)");

  /* i3 */
  let notJudged = 0;
  const short = (u) => (u.length > 60 ? u.slice(0, 40) + "…(" + u.length + ")" : u || "(empty)");
  const rule = deskDoorRule();
  if (rule === null) {
    notJudged++;
    process.stdout.write("  NOT JUDGED i3 door/set's relay addresses against the desk's door rule: the pin predates decision 31's signinDoorAddressOk;"
      + " what the service keeps today: " + s.i3a.filter((x) => x.kept).map((x) => short(x.url)).join(", ") + NL);
  } else {
    /* The production Worker against an installed desk (packed): what door/set kept is exactly what that desk's rule takes. A staging
       Worker against an unpackaged desk is s98d's, on the shared samples file. */
    const wrong = s.i3a.filter((x) => x.kept !== rule(x.url)).map((x) => short(x.url) + (x.kept ? " kept, the desk refuses" : " refused, the desk takes"));
    const kept = s.i3a.filter((x) => x.kept).length;
    check(s.i3a.length === RELAY_SAMPLES.length && kept > 0 && kept < s.i3a.length && wrong.length === 0,
      "i3 door/set keeps exactly the relay addresses an installed desk's door rule takes (the pin's signinDoorAddressOk, run as pinned), on "
      + s.i3a.length + " samples, " + kept + " kept: wrong on " + JSON.stringify(wrong));
  }
  check(s.i3b.set1 === 200 && s.i3b.set2 === 200 && s.i3b.loneHanded,
    "i3 one co-lead's full set does not push another lead's door out of what a desk is handed: " + JSON.stringify(s.i3b));

  process.stdout.write("#counts checks=" + checks + " failed=" + failed + " notJudged=" + (notJudged + notJudgedW) + NL);
  return Math.min(failed, 77);
}

if (process.env.LICENCE_INVARIANTS_HOOK === "1") installHook();
else if (process.argv[1] && path.resolve(process.argv[1]) === HERE) {
  parent().then((c) => process.exit(c), (e) => { process.stdout.write("  FAIL the leg threw: " + (e && e.stack || e) + NL); process.exit(1); });
}
