/* PEOPLE MOVING BETWEEN TEAMS, END TO END, IN A PERSON'S TERMS.
 *
 *     node tests/moving-e2e.mjs                    every leg, each in a process of its own, three at once (MOVING_AT_ONCE)
 *     MOVING_ONLY=move,back node tests/moving-e2e.mjs       those legs alone, one after the other
 *
 * gate-kind: node
 *
 * tests/moving-lab.mjs is the company: its header says what runs, how its one clock moves, and what is stood in. Ada is on a team with
 * work of her own; after each move the leg asks what she, both leaders and the administrator would be asked (`after`, below): the catalog
 * her desk answers from, during and after, never none; her own reply, edit and Quick facts, the open conversation and the reply half typed;
 * a revision the team left publishes afterwards does not reach her and one the new team publishes does; both Team pages and the Administration
 * page have her where she is, once, with nothing waiting; the seats held; and that her desk says what waits. Her desk and page are the pin's.
 *
 * THE CLAIMS.
 *   move        an administrator moves her from one team to the other, both leaders' Studios open
 *   closed      the same with the Studio of the team she leaves closed for a day, which completes its part once it is opened
 *   offthenon   taken off a team, then added to the other while the taking off still waits: never without a catalog
 *   back        moved to the other team and back: the first team's catalog is in use again, with her own work in it
 *   invited     the other team's leader invites her while she is on a team: the invitation says which team her Join takes her off, the Join moves
 *               her, the leader of the team left is told where she went, and the leader who invited her never which team that was
 *   takenback   that invitation taken back before she presses Join: nothing changes for anyone
 *   leader      the leader of one team invited by another leads it as before, and her desk offers no move
 *   ownteam     a leader an administrator put on another's team: their desk says in Settings alone that they lead one and what its Join takes them
 *               off, the Join moves the desk once and their own Studio lets it in, the leader of the team left is told only that they moved;
 *               and a leader's desk on no team is offered theirs, joins it by one press and is let in with nobody pressing anything in Studio;
 *               their computers taken off their own team stay off until that press
 *   otherlicence  an invitation from another company's licence makes no move and tells neither side of a team
 *   newleader   taken off, the team is given another leader, and she is added back: the new leader's catalog reaches her
 *   newkey      taken off, the team's leader replaces their signing key, and she is added back: the team's revisions reach her again
 *   invitedback taken off by the leader with a colleague, the leader replaces their signing key and invites her alone: her Join lets her in, the
 *               revisions reach her again, and the colleague stays out
 *   newinvited  the same where the team is given another leader, who invites her: that leader's catalog comes into use by itself, and the
 *               colleague stays out
 *   leaves      she leaves the team on her desk with the network down: her leader is told once it is back, both her computers go and stay off, a
 *               colleague stays, and an invitation sent since lets her in again
 *   asksagain   she leaves it with her leader's Studio closed: her other computer lets it go by itself and keeps the catalog; she asks for it again
 *               from Settings, nothing changes until her leader admits her, and both computers are back; taken off by the leader, she is offered nothing
 *   staysoff    taken off by an administrator, or by the leader while another admission still seats the person, and not added back: a desk made to
 *               knock with a certificate issued since is let in by nobody, waits on no page and is sent nothing, a leader's Studio with older books included
 *   shared      one catalog on two teams of one leader: a person who joins the second team later opens its current revision, and a desk moved from the
 *               one to the other keeps its own reply, edit and Quick facts, by the catalog's id
 * A leg whose fault is known and not mended carries `open`, the first check it fails: said OPEN and not counted as a failure, and red once it
 * passes there. None is open today.
 *
 * WHAT IT CANNOT SEE: Studio's own pages, asked here through the channels they ask; and a wait inside five minutes, since the clock moves by
 * that step. Each kind of check has one plant, a fault put into the text a program loads; ETIUDA_PLANTS=off runs none and only holds each to
 * its place in that text. Exit code is the number of failed checks, capped at 63.
 */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { movingWorld, HOUR, MINUTE } from "./moving-lab.mjs";

const SELF = fileURLToPath(import.meta.url), ROOT = path.resolve(path.dirname(SELF), "..");
const ONLY = (process.env.MOVING_ONLY || "").split(",").filter(Boolean);
const AT_ONCE = Math.max(1, Number(process.env.MOVING_AT_ONCE) || 3);

/* One fault for each kind of check, by the program whose text it changes, and the checks of the leg `move` it turns red. */
const PLANTS = {
  told: { page: [["    if (o.seen) return null;", "    return null;"]], red: ["her desk says so"] },
  comes: { page: [["arriving = a && a.file ? a : null;", "arriving = null;"]], red: ["once her conversation ends", "a revision Porto Claims publishes afterwards reaches her", "opened again"] },
  gap: { page: [["if (!landed()) activateCatalog(c, { sig: sig2, file: a.file, fileAt: 0, keep: true });",
    "if (!landed()) { document.getElementById(\"list\").replaceChildren(); setTimeout(() => activateCatalog(c, { sig: sig2, file: a.file, fileAt: 0, keep: true }), 700); }"]], red: ["her desk was never without a catalog"] },
  work: { page: [["if (same) carryEdition(c);", "if (same) carryEdition(c); else LAYER_KEYS.forEach((n) => lyDel(n));"]], red: ["her own reply, her edit"] },
  stays: { page: [["arriving = a && a.file ? a : null;", "arriving = null;"]], studio: [["rows.filter((o) => o.kind === \"off\" && teams.has(o.team))", "rows.filter(() => false)"]],
    red: ["the Team page of Lodz Claims", "the Administration page", "a revision Lodz Claims publishes afterwards"] },
  seat: { rows: "CREATE TRIGGER planted AFTER INSERT ON people_orders BEGIN INSERT OR IGNORE INTO seats (person, licence, provider, org, seated_at, seen_at, proved_at) "
    + "SELECT 'planted', licence, provider, org, seated_at, seen_at, proved_at FROM seats LIMIT 1; END", red: ["the seats held"] },
};
const PLANT = PLANTS[process.env.MOVING_PLANT || ""] || null;
let fails = 0, checks = 0, running = null;
/* A leg whose fault is known and not mended names in `open` the first check it fails: there it stops, said as open and not as a failure, and
   a leg that gets past it fails, so the mark goes with the mend. */
class Open extends Error {}
let open = null;
const check = (ok, what, detail) => {
  const known = !ok && !!open && what.startsWith(open.at);
  checks++; if (!ok && !known) fails++;
  console.log("  " + (ok ? "ok   " : known ? "OPEN " : "FAIL ") + what + (ok || detail === undefined ? "" : " - " + (typeof detail === "string" ? detail : JSON.stringify(detail)).slice(0, 900)));
  if (known) { open.met = true; throw new Open(); }
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const spent = (ms) => (ms < HOUR ? Math.round(ms / MINUTE) + " min" : Math.round(ms / HOUR * 10) / 10 + " h");

/* Two teams, an administrator, and Ada on the first with work of her own, a conversation open and a reply half typed. */
async function company(name) {
  const w = running = await movingWorld(name, { seats: 8, leaders: ["anna", "boris"], faults: PLANT || {} });
  if (PLANT && PLANT.rows) w.db.raw.exec(PLANT.rows);
  const [anna, boris, olga] = await Promise.all(["anna", "boris", "olga"].map((x) => w.studio(x)));
  const A = await anna.team("Lodz Claims", "Warm opening"), B = await boris.team("Porto Claims", "Calm closing");
  const ada = await w.desk("ada");
  await w.joins(ada, A);
  await ada.works("Warm opening");
  return { w, anna, boris, olga, A, B, ada, seats: 4 };
}

/* WHAT IS CHECKED AFTER A MOVE, in a person's terms: Ada is on `now` and no longer on `was`. */
async function after(c, now, was, o) {
  const { w, ada, olga } = c, opts = o || {};
  const team = await now.lead.teamPage(now), left = opts.ended ? null : await was.lead.teamPage(was), admin = await olga.adminPage(), her = admin.people.ada;
  check(same(team.on, ["ada"]) && !team.waiting.length, "the Team page of " + now.name + " names her once, and nobody waits", { on: team.on, waiting: team.waiting });
  if (left) check(!left.on.includes("ada") && !left.waiting.length && !left.invited.length, "the Team page of " + was.name + " no longer names her", { on: left.on, waiting: left.waiting, invited: left.invited });
  check(her && same(her.teams, [now.name]) && !her.waits.length, "the Administration page has her on " + now.name + " alone, with nothing waiting", her);
  check(admin.seats.held === c.seats && her && her.seat === "held", "the seats held are still " + c.seats, admin.seats);
  if (left) await was.lead.publishes(was, "Late opening of " + was.name); await now.lead.publishes(now, "Fresh words of " + now.name);
  await w.until(async () => (await ada.replies()).includes("Fresh words of " + now.name));
  await w.pass(HOUR);
  const list = await ada.replies();
  check(list.includes("Fresh words of " + now.name), "a revision " + now.name + " publishes afterwards reaches her", { list, says: await ada.says() });
  if (left) check(!list.some((x) => x.startsWith("Late opening")), "a revision " + was.name + " publishes afterwards does not", list);
  check(ada.had.length > 0 && !ada.had.includes(""), "her desk was never without a catalog", ada.had);
  await ada.stop(); await ada.start(); await w.pass(MINUTE);
  check((await ada.answersFrom()) === now.catalog, "opened again, her desk answers from " + now.name, await ada.says());
  if (!opts.home) {
    await ada.loads(was.name.toLowerCase().replace(/ /g, "-") + "-replies.ec");
    const m = await ada.mine(), kept = await ada.replies();
    check(m.own && m.edit && m.facts, "her own reply, her edit and her Quick facts are in " + was.name + "'s catalog, which her Library keeps", m);
    check(!kept.some((x) => x.startsWith("Late opening")), "and that catalog is as it was the day she left", kept);
  } else { const m = await ada.mine(); check(m.own && m.edit && m.facts, "her own reply, her edit and her Quick facts are there again", m); }
}
/* The move itself seen from the desk: work goes on until she ends her conversation, then the new catalog comes by itself. */
async function moves(c, now, was, said, waits) {
  const { w, ada } = c;
  const told = await w.until(async () => (await ada.says()).bubbles.some((x) => said.test(x)), { within: waits || 3 * HOUR, step: waits ? 30 * MINUTE : 5 * MINUTE });
  check(told.ok, "her desk says so" + (told.ok ? ", " + spent(told.took) + " later" : ""), await ada.says());
  for (let i = 0; i < 4; i++) await w.pass(15 * MINUTE);
  const m = await ada.mine();
  check(m.own && m.edit && m.facts && m.talk && m.typing && (await ada.answersFrom()) === was.catalog, "meanwhile everything is as she left it: " + was.name + "'s catalog, her own work, the open conversation and the reply half typed", m);
  await ada.ends();
  const r = await w.until(async () => (await ada.answersFrom()) === now.catalog);
  check(r.ok, "once her conversation ends, " + now.name + "'s catalog is in use" + (r.ok ? ", " + spent(r.took) + " later" : ""), await ada.says());
}

/* A desk on a team asks the service for its orders once a day, and sooner where its team's relay turns it away. */
const A_DAY = 25 * HOUR;

const legs = {};
legs.move = async () => {
  const c = await company("move"), { ada, olga, A, B } = c;
  await ada.begins(); await ada.watches();
  check(same(await olga.moves(A, B, ["ada"]), { ada: "done" }), "the administrator's move is taken");
  await moves(c, B, A, /Moved to Porto Claims/);
  await after(c, B, A);
  return c;
};

legs.closed = async () => {
  const c = await company("closed"), { w, ada, anna, olga, A, B } = c;
  await ada.begins(); await ada.watches();
  await anna.stop();
  check(same(await olga.moves(A, B, ["ada"]), { ada: "done" }), "the administrator's move is taken with " + A.name + "'s leader's Studio closed");
  await moves(c, B, A, /Moved to Porto Claims/, A_DAY);
  const page = await olga.adminPage();
  check(same(page.people.ada.teams, [B.name]) && same(page.people.ada.waits, ["leaving " + A.name]) && page.teams[A.name].waits === 1, "a day later the Administration page has her on " + B.name + ", and says what waits for " + A.name + "'s leader", page);
  await anna.start();
  const r = await w.until(async () => !(await anna.teamPage(A)).on.includes("ada") && !(await olga.adminPage()).people.ada.waits.length);
  check(r.ok, "opened again, the leader's Studio completes it by itself" + (r.ok ? ", " + spent(r.took) + " later" : ""), { a: (await anna.teamPage(A)).on, admin: (await olga.adminPage()).people.ada });
  check((await anna.told()).some((x) => x.team === A.id && x.asked.some((y) => same(y.off, ["Ada Example"]))), "and says who was taken off, and on whose word", await anna.told());
  await after(c, B, A);
  return c;
};
legs.offthenon = async () => {
  const c = await company("offthenon"), { w, ada, anna, olga, A, B } = c;
  await ada.begins(); await ada.watches();
  await anna.stop();
  check(same(await olga.takesOff(A, ["ada"]), { ada: "done" }), "the administrator takes her off " + A.name + " with its leader's Studio closed");
  const off = await w.until(async () => (await ada.says()).bubbles.some((x) => /Lodz Claims no longer includes this desk/.test(x)), { within: A_DAY, step: 30 * MINUTE });
  check(off.ok, "her desk says that the team no longer includes it" + (off.ok ? ", " + spent(off.took) + " later" : ""), await ada.says());
  const said = await ada.says(), m = await ada.mine();
  check((await ada.answersFrom()) === A.catalog && m.own && m.edit && m.facts && m.talk && m.typing, "on no team, she still answers from " + A.name + "'s catalog, with all her own work", { said, m });
  check(same(await olga.adds(B, ["ada"]), { ada: "done" }), "and adds her to " + B.name + " while the taking off waits");
  await moves(c, B, A, /(Added|Moved) to Porto Claims/, A_DAY);
  await anna.start();
  const r = await w.until(async () => !(await anna.teamPage(A)).on.includes("ada") && !(await olga.adminPage()).people.ada.waits.length);
  check(r.ok, "the leader's Studio, opened again, completes the taking off" + (r.ok ? ", " + spent(r.took) + " later" : ""), (await olga.adminPage()).people.ada);
  await after(c, B, A);
  return c;
};
legs.back = async () => {
  const c = await company("back"), { ada, olga, A, B } = c;
  await ada.watches();
  await olga.moves(A, B, ["ada"]);
  const r = await c.w.until(async () => (await ada.answersFrom()) === B.catalog && !(await olga.adminPage()).people.ada.waits.length);
  check(r.ok, "moved, she answers from " + B.name, await ada.says());
  check(same(await olga.moves(B, A, ["ada"]), { ada: "done" }), "the administrator moves her back");
  await ada.closes();
  const h = await c.w.until(async () => (await ada.answersFrom()) === A.catalog);
  check(h.ok, "and " + A.name + "'s catalog is in use again" + (h.ok ? ", " + spent(h.took) + " later" : ""), await ada.says());
  await c.w.until(async () => !(await olga.adminPage()).people.ada.waits.length);
  await after(c, A, B, { home: true });
  return c;
};

/* Invited by the leader of `t`, the invitation comes to her desk by itself: what stands there, and the leader's own line for it. */
async function invites(c, t) {
  await t.lead.invites(t, "ada");
  const seen = await c.w.until(async () => (await c.ada.account()).includes(t.name), { within: A_DAY, step: 30 * MINUTE });
  return { ok: seen.ok, took: seen.took, card: (await c.ada.account()).replace(/\s+/g, " "), page: await t.lead.ask("studio:people-list", t.dir) };
}
const LEAVES = "This account is on Lodz Claims, led by Anna Example. Joining Porto Claims takes it off Lodz Claims, whose catalog stays in use until Porto Claims's arrives.";
/* Nothing of a move: she is where she was, as each of the three pages has it, and her desk goes on with that team. */
async function stays(c, more) {
  const { w, ada, anna, boris, olga, A, B } = c, a = await anna.teamPage(A), b = await boris.teamPage(B), her = (await olga.adminPage()).people.ada, told = [await anna.told(), await boris.told()];
  check(same(a.on, ["ada"]) && !b.on.includes("ada") && !b.waiting.length && same(her.teams, [A.name]) && !her.waits.length && same(told, [[], []]), "she is on " + A.name + " alone, nothing waits and neither leader is told anything", { a: a.on, b: [b.on, b.waiting], her, told });
  await A.lead.publishes(A, "Fresh words of " + A.name);
  const r = await w.until(async () => (await ada.replies()).includes("Fresh words of " + A.name));
  check(r.ok && (await ada.answersFrom()) === A.catalog && !(await ada.says()).bubbles.some((x) => /Moved|Added/.test(x)), more, await ada.says());
}
legs.invited = async () => {
  const c = await company("invited"), { w, ada, anna, boris, A, B } = c;
  await ada.watches();
  const seen = await invites(c, B), hers = seen.page.invites || [];
  check(seen.ok && seen.card.includes(LEAVES), "the invitation to " + B.name + " is on her desk with its Join and says which team it takes her off" + (seen.ok ? ", " + spent(seen.took) + " later" : ""), { account: seen.card, page: hers });
  const secret = (x) => [A.name, A.id, "Anna"].filter((s) => JSON.stringify(x).includes(s));
  check(hers.length === 1 && hers[0].elsewhere === true && !secret(seen.page).length, "the leader who invited her reads that she is on another team, and not which", { hers, found: secret(seen.page) });
  await ada.press('[data-signin-act="join"]');
  await ada.press("button", "Confirm"); await ada.begins();
  await moves(c, B, A, /Moved to Porto Claims Lodz Claims stays in use until Porto Claims's catalog arrives/);
  const r = await w.until(async () => !(await anna.teamPage(A)).on.includes("ada")), told = await anna.told();
  check(r.ok && told.length === 1 && told[0].team === A.id && same(told[0].moved, [{ name: "Ada Example", to: B.name, by: "Boris Example" }]) && same(await boris.told(), []), "the leader of " + A.name + " is told that she moved, to which team and on whose invitation", { told, inviting: await boris.told() });
  const page = await boris.ask("studio:people-list", B.dir);
  check(!secret(page).length, "and the leader who invited her is told nothing of the team she left", secret(page));
  await after(c, B, A);
  return c;
};
legs.takenback = async () => {
  const c = await company("takenback"), { ada, boris, B } = c;
  await ada.watches();
  const seen = await invites(c, B), hers = seen.page.invites[0];
  const back = await boris.ask("studio:person-invite-withdraw", B.dir, hers.invite);
  await ada.press('[data-signin-act="join"]'); await ada.press("button", "Confirm");
  await c.w.pass(HOUR);
  check(seen.ok && back.withdrawn === true && !(await ada.account()).includes(B.name), "the invitation taken back before she presses Join, her Join is refused and the invitation gone", { back, account: await ada.account() });
  await ada.press("#signinBtn");
  await stays(c, "a revision " + c.A.name + " publishes afterwards reaches her, and her desk speaks of no move");
  return c;
};
legs.leader = async () => {
  const c = await company("leader"), { w, ada, anna, boris, olga, A, B } = c, hers = await w.desk("anna");
  await boris.invites(B, "anna");
  if ((await hers.says()).bubbles.some((x) => x.startsWith("Load catalog file?"))) await hers.press("button", "Not now");
  await hers.opensAct("check"); await hers.press('[data-signin-act="check"]');
  await w.pass(HOUR);
  const card = await hers.account(), page = await boris.ask("studio:people-list", B.dir), rows = page.invites || [];
  check(!card.includes(B.name) && !(await hers.page.$('[data-signin-act="join"]')) && rows.length === 1 && !("elsewhere" in rows[0]), "the leader of " + A.name + ", invited by another leader, is offered no move on her desk, and he is not told that she is on a team", { card, rows });
  const teams = (await olga.adminPage()).teams;
  check(teams[A.name].lead === "anna" && teams[A.name].size === 1 && same((await boris.teamPage(B)).on, []), "and leads " + A.name + " as before", teams);
  await ada.watches();
  await stays(c, "a revision she publishes to " + A.name + " afterwards reaches Ada");
  return c;
};
legs.ownteam = async () => {
  const c = await company("ownteam"), { w, anna, boris, olga, A, B } = c, his = await w.desk("boris"), me = Object.assign({}, c, { ada: his });
  const line = "This account leads " + B.name + ".", takes = line + " Joining " + B.name + " takes this desk off " + A.name + ", whose catalog stays in use until " + B.name + "'s arrives.";
  check(same(await olga.adds(A, ["boris"]), { boris: "done" }), "the administrator puts the leader of " + B.name + " on " + A.name);
  /* What it offered him while it was on no team, put off; the desk's own daily look at the sign-in brings the order. */
  await his.press("button", "Not now");
  const on = await w.until(async () => (await his.answersFrom()) === A.catalog, { within: A_DAY, step: 30 * MINUTE });
  check(on.ok && (await anna.teamPage(A)).on.includes("boris"), "his desk is on it and answers from its catalog", await his.says());
  await his.works("Warm opening"); await his.watches();
  await his.closes(); await his.press("#signinBtn"); await sleep(400);
  const bubble = (await his.account()).replace(/\s+/g, " "), says = await his.says();
  await his.press('[data-signin-act="account"]'); await sleep(800);
  const row = () => his.page.evaluate(() => { const r = document.querySelector('[data-row="own"]'); return r ? r.innerText.replace(/\s+/g, " ").trim() : ""; });
  const said = await row();
  check(said === "Your team " + takes + " Join" && !bubble.includes("Your team") && !says.bubbles.some((x) => x.includes("Your team")), "Settings, Account says that he leads " + B.name + " and what its Join takes this desk off; his account's bubble does not", { said, bubble, says });
  /* The page's one word on the desk's name lies over the row until it is closed. */
  await his.page.evaluate(() => { const b = document.querySelector("#eAgentNoteDone"); if (b) b.click(); }); await sleep(600);
  await his.press('[data-signin-act="own"]');
  const after1 = await row(), orders = () => w.db.raw.prepare("SELECT kind, COUNT(*) AS n FROM people_orders WHERE invited = 1 GROUP BY kind ORDER BY kind").all().map((x) => x.kind + x.n).join();
  check(!after1 && orders() === "off1,on1", "pressed once, the offer goes and the service has the one move", { after1, orders: orders() });
  await his.press('.tab.screen[data-sid="settings"] .tab-x'); await his.begins();
  await moves(me, B, A, /Moved to Porto Claims Lodz Claims stays in use until Porto Claims's catalog arrives/);
  const r = await w.until(async () => !(await anna.teamPage(A)).on.includes("boris") && !(await olga.adminPage()).people.boris.waits.length), told = await anna.told();
  check(r.ok && told.some((x) => x.team === A.id && same(x.moved, [{ name: "Boris Example", moved: true }])) && !told.some((x) => JSON.stringify(x).includes(B.name) || JSON.stringify(x).includes(B.id)), "the leader of " + A.name + " is told that he moved to another team, and not which nor that he leads it", told);
  const b = await boris.teamPage(B), page = await olga.adminPage();
  check(same(b.on, ["boris"]) && !b.waiting.length && !b.invited.length && page.teams[B.name].lead === "boris" && page.seats.held === c.seats, "his Studio let the desk in by itself; he leads " + B.name + " as before and the seats held are the same", { b: [b.on, b.waiting, b.invited], page });
  check(!his.had.includes(""), "his desk was never without a catalog", his.had);
  await boris.publishes(B, "Fresh words of " + B.name);
  const f = await w.until(async () => (await his.replies()).includes("Fresh words of " + B.name));
  check(f.ok, "a revision he publishes reaches his own desk", await his.says());
  /* His next computer, on no team, while the order of that move still names the team: offered, and joined by one press. */
  const offers = async (d) => (await d.says()).bubbles.some((x) => x === "Your team " + line + " Join Not now"), at = async () => { const p = await boris.teamPage(B); return { on: p.on, waiting: p.waiting }; };
  const next = await w.desk("boris", "two");
  await w.pass(3 * HOUR);
  check(await offers(next) && same(await at(), { on: ["boris"], waiting: [] }), "his next computer is offered " + B.name + " and does not join it by itself", { says: await next.says(), at: await at() });
  await next.press('[data-signin-act="own"]');
  const n = await w.until(async () => (await next.answersFrom()) === B.catalog);
  check(n.ok && same((await at()).on, ["boris", "boris"]) && orders() === "off1,on1", "one press brings it there" + (n.ok ? ", " + spent(n.took) + " later" : "") + ", and the service has the one move still", { says: await next.says(), at: await at() });
  /* He takes his own computers off his team, in his Studio. */
  const row0 = (await boris.teamPage(B)).raw.team.roster.find((x) => /boris/i.test(x.rosterName || x.name)), out = await boris.ask("studio:member-remove", B.dir, B.id, row0 && row0.id, true);
  const gone = await w.until(async () => !(await at()).on.length);
  await w.pass(5 * HOUR);
  /* Pressed once in this run, the offer is no bubble again; the account button's says it. */
  await next.closes();
  const offered = (await next.account()).replace(/\s+/g, " ");
  check(!!out.removed && gone.ok && same(await at(), { on: [], waiting: [] }) && offered.includes("Your team " + line + " Join"), "taken off by himself, both stay off through the renewals of five hours, and his account offers the Join", { at: await at(), offered, removed: out.removed, error: out.error });
  await next.press('[data-signin-act="account"]'); await sleep(800); await next.page.evaluate(() => { const b = document.querySelector("#eAgentNoteDone"); if (b) b.click(); }); await sleep(600); await next.press('[data-row="own"] [data-signin-act="own"]'); await next.press('.tab.screen[data-sid="settings"] .tab-x');
  const again = await w.until(async () => same((await at()).on, ["boris"]));
  await boris.publishes(B, "Words after his return");
  const reach = await w.until(async () => (await next.replies()).includes("Words after his return"));
  check(again.ok && reach.ok && !(await at()).waiting.length && !(await his.replies()).includes("Words after his return"), "the computer he presses it on is let in again" + (again.ok ? ", " + spent(again.took) + " later" : "") + ", with nobody pressing anything in Studio, and the other stays off", { at: await at(), says: await next.says(), took: [again, reach] });
  /* A leader no one ever put on another team, their computer on none. */
  const hers = await w.desk("anna");
  await hers.page.waitForSelector("[data-signin-own-row]", { visible: true, timeout: 10000 }).catch(() => null);
  const offer = (await hers.says()).bubbles.find((x) => x.includes("Your team")) || "";
  check(offer === "Your team This account leads " + A.name + ". Join Not now", "the desk of the leader of " + A.name + ", on no team, says at once that she leads it", { offer, says: await hers.says() });
  await hers.press('[data-signin-act="own"]');
  const h = await w.until(async () => (await hers.answersFrom()) === A.catalog);
  check(h.ok && same((await anna.teamPage(A)).on, ["ada", "anna"]) && !(await anna.teamPage(A)).waiting.length && orders() === "off1,on1", "its Join brings her team's catalog, let in with nobody pressing anything in Studio" + (h.ok ? ", " + spent(h.took) + " later" : ""), { says: await hers.says(), on: (await anna.teamPage(A)).on });
  return c;
};
legs.otherlicence = async () => {
  const c = await company("otherlicence"), { w, ada, anna, A } = c, db = w.db.raw, carol = w.handleOf("carol");
  /* Another company's licence, its owner and leader, written as the lab writes the first one's. */
  const one = db.prepare("SELECT * FROM licences WHERE id = ?").get(w.licence), own = db.prepare("INSERT INTO licences (key_hash, email_hash, org, seats, updates_until, paid_until, lead_seats, owner) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .run("c".repeat(64), "unused", "Bramley Yard", 4, one.updates_until, one.paid_until, 4, carol).lastInsertRowid;
  db.prepare("INSERT INTO admits (licence, provider, org) VALUES (?, ?, ?)").run(own, "microsoft", "person:" + carol);
  db.prepare("INSERT INTO lead_names (licence, person, named_by, at) VALUES (?, ?, ?, ?)").run(own, carol, carol, w.clock());
  const far = await w.studio("carol"), C = await far.team("Faro Claims", "Far opening");
  await ada.watches();
  const seen = await invites(c, C), hers = seen.page.invites || [];
  check(seen.ok && !/This account is on|takes it off/.test(seen.card), "an invitation from another licence is on her desk and says nothing of the team she is on", seen.card);
  check(hers.length === 1 && !("elsewhere" in hers[0]), "and its leader is not told that she is on one", hers);
  await ada.press('[data-signin-act="join"]'); await ada.press("button", "Confirm");
  await w.pass(3 * HOUR);
  const says = await ada.says(), orders = db.prepare("SELECT COUNT(*) AS n FROM people_orders").get().n;
  check(!orders && !says.bubbles.some((x) => /Moved/.test(x)) && same(await anna.told(), []), "her Join there makes no move: no order, no word on her desk, and the leader of " + A.name + " is told nothing", { says, orders, on: (await anna.teamPage(A)).on, far: (await far.teamPage(C)).on });
  return c;
};
/* Taken off, and the taking off done, before what the leg does next. */
async function off(c) {
  await c.ada.watches();
  await c.olga.takesOff(c.A, ["ada"]);
  const r = await c.w.until(async () => !(await c.olga.adminPage()).people.ada.waits.length && (await c.ada.says()).bubbles.some((x) => /no longer includes this desk/.test(x)));
  check(r.ok && (await c.ada.answersFrom()) === c.A.catalog, "taken off " + c.A.name + ", she is told so and answers from its catalog still", await c.ada.says());
}
legs.newleader = async () => {
  const c = await company("newleader"), { w, ada, boris, olga, A } = c;
  await off(c);
  await olga.givesTeam(A, "boris");
  let N = null;
  await w.until(async () => !!(N = N || await boris.takesTeam(A.name, "Second opening")));
  check(!!N && (await olga.adminPage()).teams[A.name].lead === "boris", "an administrator gives " + A.name + " another leader, whose Studio takes it up", (await olga.adminPage()).teams);
  check(same(await olga.adds(N, ["ada"]), { ada: "done" }), "and adds her back");
  const r = await w.until(async () => (await ada.answersFrom()) === N.catalog, { within: A_DAY, step: 30 * MINUTE });
  check(r.ok, "the new leader's catalog is in use" + (r.ok ? ", " + spent(r.took) + " later" : ""), await ada.says());
  await after(c, N, A, { ended: true });
  return c;
};
legs.newkey = async () => {
  const c = await company("newkey"), { w, ada, anna, olga, A } = c;
  await off(c);
  await anna.replacesKey();
  await w.pass(HOUR); /* her desk has read the new key, which did not sign the catalog it holds */
  check(same(await olga.adds(A, ["ada"]), { ada: "done" }), "the leader has a new signing key, and an administrator adds her back");
  const told = await w.until(async () => (await ada.says()).bubbles.some((x) => /Added to Lodz Claims/.test(x)), { within: A_DAY, step: 30 * MINUTE });
  check(told.ok, "her desk says so" + (told.ok ? ", " + spent(told.took) + " later" : ""), await ada.says());
  const r = await w.until(async () => same((await anna.teamPage(A)).on, ["ada"]));
  check(r.ok, "the leader's Studio lets her in" + (r.ok ? ", " + spent(r.took) + " later" : ""), { says: await ada.says(), on: (await anna.teamPage(A)).on });
  await after(c, A, A, { ended: true, home: true });
  return c;
};
/* Ada and Cleo taken off by their leader, which ends their seats; then `change` made, and Ada alone invited back by whoever leads the team now. */
async function invitedBack(name, change) {
  const c = await company(name), { w, ada, anna, olga, A } = c, cleo = await w.desk("cleo");
  await w.joins(cleo, A); await cleo.closes(); await ada.watches();
  for (const x of ["ada", "cleo"]) {
    const row = (await anna.teamPage(A)).raw.team.roster.find((r) => new RegExp(x, "i").test(r.rosterName || r.name));
    await anna.ask("studio:member-remove", A.dir, A.id, row.id, true);
  }
  const r = await w.until(async () => !(await anna.teamPage(A)).on.length && (await ada.says()).bubbles.some((x) => /no longer includes this desk/.test(x)));
  const had = await cleo.replies();
  check(r.ok && (await ada.answersFrom()) === A.catalog, "their leader takes both off, and she is told so", await ada.says());
  const now = await change(c);
  await now.lead.invites(now, "ada"); await w.pass(HOUR);
  /* Her desk says that her seat was taken back and that the invitation wants a new sign-in. */
  await ada.closes();
  await ada.opensAct("another"); await ada.press('[data-signin-act="another"]', "Sign in again"); await ada.press('[data-e-open="signin"][data-e-provider="microsoft"]');
  /* The notice that she was taken off stood under the sign-in screen, so it is closed only now. */
  await w.pass(MINUTE); await ada.closes(); await ada.pressesJoin();
  const on = await w.until(async () => same((await now.lead.teamPage(now)).on, ["ada"]));
  check(on.ok, "invited back, her Join lets her in with nobody pressing anything in Studio" + (on.ok ? ", " + spent(on.took) + " later" : ""), { says: await ada.says(), on: (await now.lead.teamPage(now)).on });
  const use = await w.until(async () => (await ada.answersFrom()) === now.catalog);
  check(use.ok, "and " + now.name + "'s catalog is in use, with no press", { says: await ada.says(), list: await ada.replies() });
  await after(c, now, A, { ended: true, home: now === A });
  const page = await now.lead.teamPage(now), hers = (await olga.adminPage()).people.cleo;
  check(same(await cleo.replies(), had) && !page.on.includes("cleo") && !page.waiting.length && !hers.teams.length, "the colleague nobody added back stays out: on neither page, and no revision reaches them", { list: await cleo.replies(), on: page.on, waiting: page.waiting, hers });
  return c;
}
legs.invitedback = () => invitedBack("invitedback", async ({ anna, A }) => { await anna.replacesKey(); return A; });
legs.newinvited = () => invitedBack("newinvited", async ({ w, olga, boris, A }) => {
  await olga.givesTeam(A, "boris");
  let N = null;
  await w.until(async () => !!(N = N || await boris.takesTeam(A.name, "Second opening")));
  return N;
});
/* Ada leaves the team on her desk with the network down; her other computer and a colleague are on the team too. */
legs.leaves = async () => {
  const c = await company("leaves"), { w, ada, anna, olga, A } = c, two = await w.desk("ada", "two"), cleo = await w.desk("cleo");
  await w.joins(cleo, A); await cleo.closes();
  const both = await w.until(async () => same((await anna.teamPage(A)).on, ["ada", "ada", "cleo"]) && (await two.answersFrom()) === A.catalog);
  await two.account(); await two.page.keyboard.press("Escape"); await two.closes();
  check(both.ok, "she is on " + A.name + " with two computers, and a colleague beside her", { on: (await anna.teamPage(A)).on, says: await two.says() });
  await ada.watches(); await ada.closes();
  await ada.call("eval", "(globalThis.wire = net.fetch, net.fetch = () => Promise.reject(new Error('offline')), true)");
  await ada.press("#signinBtn"); await sleep(400); await ada.press('[data-signin-act="account"]'); await sleep(800);
  await ada.press('[data-sx="teams"]'); await ada.press("[data-leave-team]"); await sleep(400);
  const offer = await ada.page.evaluate(() => (document.querySelector("#eUndo") || {}).innerText || "");
  const left = await w.until(async () => ada.call("eval", `!teamPins["${A.id}"]`)), when = Date.now();
  check(left.ok && /^This account will leave the team on all its computers\./.test(offer), "offline, she leaves it at once, told that her account leaves it on every computer", { offer, took: left.took });
  await ada.press('.tab.screen[data-sid="settings"] .tab-x');
  await w.pass(3 * HOUR);
  const before = (await anna.teamPage(A)).on;
  await ada.call("eval", "(net.fetch = globalThis.wire, true)");
  const off = await w.until(async () => same((await anna.teamPage(A)).on, ["cleo"]), { within: A_DAY, step: 30 * MINUTE });
  check(same(before, ["ada", "ada", "cleo"]) && off.ok, "connected again, her word goes by itself: the leader's Studio takes both her computers off, and nobody else" + (off.ok ? ", " + spent(off.took) + " later" : ""), { before, on: (await anna.teamPage(A)).on });
  const told = (await anna.told()).filter((x) => x.team === A.id), row = w.db.raw.prepare("SELECT left_at AS l, at FROM people_orders WHERE left_at > 0").all();
  const said = told.flatMap((x) => x.moved || []);
  check(said.length === 1 && said[0].name === "Ada Example" && Object.keys(said[0]).sort().join() === "left,name" && Math.abs(said[0].left - when) < 30 * MINUTE && row.length === 1 && row[0].at - row[0].l > 2 * HOUR && !told.some((x) => x.asked.length),
    "the leader is told that she left and when she did, by nobody else's hand", { told, row, when });
  const there = await w.until(async () => two.call("eval", `!teamPins["${A.id}"]`));
  await anna.publishes(A, "Words after she left");
  const reached = await w.until(async () => (await cleo.replies()).includes("Words after she left"));
  await w.pass(5 * HOUR);
  const page = await anna.teamPage(A), hers = (await olga.adminPage()).people.ada;
  check(there.ok && reached.ok && same(page.on, ["cleo"]) && !page.waiting.length && !hers.teams.length && hers.seat === "held" && !(await ada.replies()).includes("Words after she left") && !(await two.replies()).includes("Words after she left"),
    "her other computer has let the team go, and both stay off through the renewals of five hours: no revision reaches them, nobody waits, and she keeps her seat", { there: there.ok, reached: reached.ok, on: page.on, waiting: page.waiting, hers, says: [await ada.says(), await two.says()] });
  check((await ada.answersFrom()) === A.catalog && !ada.had.includes(""), "her desk answers from the catalog she keeps", await ada.says());
  await anna.invites(A, "ada"); await w.pass(HOUR); await ada.closes(); await ada.pressesJoin();
  const back = await w.until(async () => (await anna.teamPage(A)).on.includes("ada") && (await ada.replies()).includes("Words after she left"));
  await w.pass(3 * HOUR);
  check(back.ok && (await anna.teamPage(A)).on.includes("ada"), "invited again, her Join lets her in, and the word of her leaving takes her off no more" + (back.ok ? ", " + spent(back.took) + " later" : ""), { on: (await anna.teamPage(A)).on, says: await ada.says(), list: await ada.replies() });
};
legs.asksagain = async () => {
  const c = await company("asksagain"), { w, ada, anna, A } = c, two = await w.desk("ada", "two");
  const both = await w.until(async () => same((await anna.teamPage(A)).on, ["ada", "ada"]) && (await two.answersFrom()) === A.catalog);
  await two.account(); await two.page.keyboard.press("Escape"); await two.closes(); await two.watches();
  check(both.ok, "she is on " + A.name + " with two computers", { on: (await anna.teamPage(A)).on, says: await two.says() });
  await anna.stop();
  await ada.closes();
  const settings = async () => { await ada.opensAct("account"); await ada.press('[data-signin-act="account"]'); await sleep(800); };
  const row = () => ada.page.evaluate(() => { const b = document.querySelector('[data-signin-act="rejoin"]'), body = document.querySelector("#setBody"); return { ask: !!b, text: body ? body.innerText.replace(/\s+/g, " ") : "" }; });
  await settings(); await ada.press('[data-sx="teams"]'); await ada.press("[data-leave-team]"); await sleep(400);
  const gone = await w.until(async () => await ada.call("eval", `!teamPins["${A.id}"]`) && await two.call("eval", `!teamPins["${A.id}"]`), { within: A_DAY, step: 30 * MINUTE });
  check(gone.ok && (await two.answersFrom()) === A.catalog && (await ada.answersFrom()) === A.catalog && !two.had.includes(""), "she leaves it with her leader's Studio closed: her other computer lets it go by itself, and both answer from the catalog they keep" + (gone.ok ? ", " + spent(gone.took) + " later" : ""), [await ada.says(), await two.says()]);
  await anna.start();
  const off = await w.until(async () => !(await anna.teamPage(A)).on.length);
  await ada.press('.tab.screen[data-sid="settings"] .tab-x'); await ada.closes(); await settings();
  const offered = await row();
  await ada.press('[data-signin-act="rejoin"]'); await sleep(800);
  const asked = await row();
  await ada.press('.tab.screen[data-sid="settings"] .tab-x'); for (const x of ["#tourSkip", "#ecNo"]) if (await two.page.$(x)) { await two.press(x); await sleep(600); }
  await w.pass(3 * HOUR);
  const page = await anna.teamPage(A), list = await anna.ask("studio:people-list", A.dir), ask = (list.confirms || [])[0] || {};
  check(off.ok && offered.ask && offered.text.includes("This account left " + A.name + ".") && !asked.ask && asked.text.includes("The request to join again is waiting for the team leader.") && !page.on.length && ask.again === true && ask.name === "Ada Example" && list.confirms.length === 1
    && !await ada.call("eval", `!!teamPins["${A.id}"] || !!teamJoin`) && !await two.call("eval", `!!teamPins["${A.id}"] || !!teamJoin`), "she asks for it again from Settings, and hours later nothing has changed but that her leader sees the request", { off: off.ok, offered, asked, on: page.on, confirms: list.confirms });
  const yes = await anna.ask("studio:person-confirm", A.dir, ask.ask);
  const inside = await w.until(async () => same((await anna.teamPage(A)).on, ["ada", "ada"]) && !await two.call("eval", "!!teamJoin"));
  await w.pass(10 * MINUTE);
  await anna.publishes(A, "Words since she came back");
  /* A desk started again while on no team asks before its next revision, which others load unasked. */
  const back = await w.until(async () => same((await anna.teamPage(A)).on, ["ada", "ada"]) && (await ada.replies()).includes("Words since she came back") && ((await two.replies()).includes("Words since she came back") || (await two.says()).bubbles.some((x) => x.includes("Rev 2 is ready to load"))));
  check(yes.confirmed === true && inside.ok && back.ok && !((await anna.ask("studio:people-list", A.dir)).confirms || []).length, "admitted, both her computers are on the team again, and its next revision reaches both" + (back.ok ? ", " + spent(back.took) + " later" : ""), { yes, on: (await anna.teamPage(A)).on, says: [await ada.says(), await two.says()], lists: [await ada.replies(), await two.replies()] });
  const roster = (await anna.teamPage(A)).raw.team.roster;
  for (const x of roster) await anna.ask("studio:member-remove", A.dir, A.id, x.id, true);
  const out = await w.until(async () => !(await anna.teamPage(A)).on.length);
  await w.pass(3 * HOUR);
  const none = [await ada.drawnAct("rejoin"), await ada.call("eval", "signinState().held.again || null"), await two.call("eval", "signinState().held.again || null")];
  check(out.ok && same(none, [false, null, null]) && !(await anna.teamPage(A)).on.length, "taken off by her leader, she is offered no request, and stays off", { on: (await anna.teamPage(A)).on, none });
};
/* `desk` made to ask at the door of `t` it was handed while it was on the team: what a changed program could do, since this one never does. */
const holdsDoor = (desk, t) => desk.call("eval", `(globalThis.kept = signinState().held.doors.find((x) => x.team === "${t.id}")) ? true : false`);
const knocks = (desk) => desk.call("eval", `(() => {
  const d = globalThis.kept, me = branchIdentity(true), nonce = crypto.randomBytes(32).toString("hex"), was = globalThis.asDoor = globalThis.asDoor || signinDoorInvite;
  signinDoorInvite = (t, rt) => { const r = was(t, rt); return r && r.door ? Object.assign({}, r, { named: true }) : r; };
  teamJoin = { team: d.team, file: "", nonce, commit: joinCommit(d.team, me.key, me.box, nonce), asked: Date.now(), held: newestEpoch(d.team), name: "",
    invite: { lead: { keyId: d.keyId, public: d.lead, name: "" }, pinned: true, before: inviteBeforeFor(d.team, null), relay: { rt: d.rt, url: d.url, door: true, box: d.box } } };
  teamPins[d.team] = { keyId: d.keyId, public: d.lead }; teamPinFrom[d.team] = "invite"; delete teamLeft[d.team]; delete teamRelayGone[d.team]; teamStamp = "";
  persistDeskEnvelope(); relayRun(); return d.rt; })()`);
/* What a desk holds of the team: the numbers of its keys, and whether the service names it there. */
const holds = (desk, t) => desk.call("eval", `({ keys: Object.keys(teamKeys["${t.id}"] || {}), on: signinState().held.doors.some((x) => x.team === "${t.id}"),
  issued: (signinState().held.cert || {}).issued || 0 })`);
legs.staysoff = async () => {
  const w = running = await movingWorld("staysoff", { seats: 8, leaders: ["anna"] });
  const [anna, olga] = await Promise.all(["anna", "olga"].map((x) => w.studio(x)));
  const A = await anna.team("Lodz Claims", "Warm opening"), on = [];
  for (const x of ["ada", "cleo"]) { const d = await w.desk(x); await w.joins(d, A); await d.closes(); on.push(d); }
  const [ada, cleo] = on;
  await w.pass(HOUR);
  check(await holdsDoor(ada, A) && await holdsDoor(cleo, A), "both desks are on Lodz Claims, and keep the door they were handed", {});
  /* The owner's own admission of Cleo, which her leader's removal leaves standing, her seat with it. */
  w.db.raw.exec("INSERT INTO admitted_by (licence, person, lead) SELECT a.licence, a.person, l.owner FROM admitted_by a JOIN persons p ON p.person = a.person JOIN licences l ON l.id = a.licence WHERE p.address = 'cleo@quillmoor.example.invalid'");
  const roster = (await anna.teamPage(A)).raw.team.roster, before = Date.now();
  await olga.takesOff(A, ["ada"]);
  const out = await anna.ask("studio:member-remove", A.dir, A.id, roster.find((x) => /cleo/i.test(x.rosterName || x.name)).id, true);
  const r = await w.until(async () => { const p = await anna.teamPage(A); return !p.on.length && !p.waiting.length; });
  check(r.ok && !!out.removed, "an administrator takes one off, and the leader the other", { out, page: (await anna.teamPage(A)).on });
  await w.pass(3 * HOUR);
  const had = [await holds(ada, A), await holds(cleo, A)], since = Date.now() - 2 * HOUR;
  check(had.every((x) => x.issued > before && x.issued > since && !x.on), "hours later both hold a certificate issued since, and the service names neither on the team", had);
  const tries = [[ada, "taken off by an administrator"], [cleo, "taken off by the leader, still seated"], [ada, "with a leader's Studio whose books are older than the removal"]];
  for (const [desk, how] of tries) {
    await w.pass(2 * HOUR); /* past the hour a refused request holds its key and person off */
    if (how.startsWith("with")) await anna.call("eval", `(() => { const all = readTeamPeople(); for (const p of Object.keys(all["${A.id}"])) all["${A.id}"][p] = { via: "order", at: all["${A.id}"][p].at }; peopleWritten(all); return true; })()`);
    const n = w.log.length, rt = await knocks(desk), seen = [];
    for (let i = 0; i < 6; i++) { await w.pass(5 * MINUTE); const p = await anna.teamPage(A); seen.push(...p.on, ...p.waiting.map((x) => "waiting " + (x || "?"))); }
    const put = w.log.slice(n).some((x) => x[0] === desk.name && x[1] === "PUT" && x[2].includes(rt) && String(x[3]).startsWith("200"));
    check(put, "made to knock, " + how + ": the relay takes the request", w.log.slice(n).filter((x) => x[0] === desk.name).map((x) => x.slice(1).join(" ")).slice(-8));
    check(!seen.length, "and the leader's Studio lets nobody in and shows nobody waiting", seen);
  }
  await anna.publishes(A, "Later words"); await w.pass(2 * HOUR);
  const now = [await holds(ada, A), await holds(cleo, A)];
  check(same(now.map((x) => x.keys), had.map((x) => x.keys)), "neither desk is given a key of the team", { had, now });
  for (const d of [ada, cleo]) { const list = await d.replies(); check(same(list, ["Warm opening"]), "what the team publishes afterwards does not reach " + d.word + ", who keeps the catalog as it was", { list, says: await d.says() }); }
  const page = await anna.teamPage(A);
  check(!page.on.length && !page.waiting.length && !(await olga.adminPage()).people.ada.teams.length, "and nobody is on Lodz Claims, on either page", { on: page.on, waiting: page.waiting, admin: (await olga.adminPage()).people });
  return { w };
};

/* The catalog of team `a`, its current revision, put on `b` too, by the program's own writers. */
const SHARES = (a, b) => `(async () => {
  const src = (n) => import(require("node:url").pathToFileURL(path.join(__dirname, "..", "src", n)).href);
  const P = await src("publish.mjs"), G = await src("ring.mjs"), S = await signLib(), T = await teamLib(), K = await teamStore(), at = await teamsAt();
  const key = await keyFileNow(), secret = await keySecret(), { teamKeys } = await teamsNow(), folder = K.relayTeams(at).find((t) => t.team === "${b.id}").folder;
  const held = (await T.heldTeam(folder, { key })).team, entry = await G.entryFor(S.readKeyFile(key), "${a.catalog}");
  const put = await T.writeTeam(folder, T.withCatalog(held, "${a.catalog}", entry), { key, passphrase: secret });
  const carried = await P.carryEdition({ project: ${JSON.stringify(a.dir)}, folder, key, teamKeys });
  K.chooseSealed(at, "${b.id}", true, folder, put.team); await relaySync();
  return carried && carried.rev; })()`;
legs.shared = async () => {
  const w = running = await movingWorld("shared", { seats: 8, leaders: ["anna"] });
  const [anna, olga] = await Promise.all(["anna", "olga"].map((x) => w.studio(x)));
  const A = await anna.team("Lodz Claims", "Warm opening");
  await anna.publishes(A, "Second opening");
  const B = { id: (await anna.ask("studio:team-new", "Porto Claims")).team.id, name: "Porto Claims", lead: anna, catalog: A.catalog, replies: A.replies };
  B.dir = B.id;
  check((await anna.call("eval", SHARES(A, B))) === 2, "the catalog of Lodz Claims is on Porto Claims too, at the same revision");
  await w.pass(HOUR);
  const ada = await w.desk("ada"), cleo = await w.desk("cleo");
  await w.joins(cleo, B);
  check(same(await cleo.replies(), ["Second opening", "Warm opening"]), "a person who joins Porto Claims later opens its current revision", { list: await cleo.replies(), says: await cleo.says() });
  await w.joins(ada, A);
  await ada.works("Warm opening"); await ada.begins(); await ada.watches();
  check(same(await olga.moves(A, B, ["ada"]), { ada: "done" }), "the administrator's move of another from Lodz Claims to Porto Claims is taken");
  const on = await w.until(async () => (await anna.teamPage(B)).on.includes("ada") && !(await anna.teamPage(A)).on.includes("ada"));
  check(on.ok, "and stands on both Team pages" + (on.ok ? ", " + spent(on.took) + " later" : ""), { a: (await anna.teamPage(A)).on, b: (await anna.teamPage(B)).on });
  await w.pass(HOUR); await ada.ends(); await w.pass(HOUR);
  const m = await ada.mine();
  check(m.own && m.edit && m.facts && (await ada.answersFrom()) === A.catalog, "her own reply, her edit and her Quick facts are there after the move", { m, says: await ada.says(), list: await ada.replies() });
  check(!ada.had.includes(""), "her desk was never without a catalog", ada.had);
  await ada.stop(); await ada.start(); await w.pass(MINUTE);
  const again = await ada.mine();
  check(again.own && again.edit && again.facts && (await ada.answersFrom()) === A.catalog, "and once her desk is opened again", { again, says: await ada.says() });
  return { w };
};

/* How many checks each leg makes where it runs to its end. */
const COUNTS = { move: 16, closed: 19, offthenon: 20, back: 14, invited: 19, takenback: 5, leader: 6, ownteam: 19, otherlicence: 5, newleader: 14, newkey: 13, invitedback: 13, newinvited: 14, leaves: 9, asksagain: 7, staysoff: 15, shared: 9 };

async function alone() {
  for (const [name, leg] of Object.entries(legs)) {
    if (!ONLY.includes(name)) continue;
    const from = process.hrtime.bigint(), were = checks;
    console.log(name);
    open = leg.open || null; running = null;
    let ended = true;
    try { await leg(); if (open) { const at = open.at; open = null; check(false, name + " still fails where its mark says, at: " + at); } }
    catch (e) { ended = false; if (!(e instanceof Open)) { open = null; check(false, name + " ran to its end", String(e && e.stack || e)); } }
    open = null;
    if (running) {
      check(!running.foreign.length, "nothing outside the lab was asked", running.foreign);
      const f = [...running.programs].flatMap((p) => p.faults);
      check(!f.length, "no program or page failed on the way", f);
      await running.done();
    }
    if (ended && checks - were !== COUNTS[name]) check(false, name + " made " + (checks - were) + " checks, expected " + COUNTS[name]);
    console.log("  " + name + ": " + (Number(process.hrtime.bigint() - from) / 1e9).toFixed(1) + " s");
  }
}
/* One leg in its own process: {status, out}. */
const child = (env) => new Promise((resolve) => {
  const p = spawn(process.execPath, ["--no-warnings", SELF], { env: Object.assign({}, process.env, env), stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  for (const s of [p.stdout, p.stderr]) s.on("data", (d) => { out += d; });
  p.on("close", (status) => resolve({ status, out }));
});
async function whole() {
  const plantsOn = process.env.ETIUDA_PLANTS !== "off", jobs = Object.keys(legs).map((leg) => ({ leg }));
  const text = { page: "engine/pinned/engine/etiuda.html", studio: "shell/main.js" };
  for (const [name, p] of Object.entries(PLANTS)) {
    const lost = Object.keys(text).flatMap((k) => (p[k] || []).filter(([a]) => fs.readFileSync(path.join(ROOT, text[k]), "utf8").split(a).length !== 2));
    check(!lost.length, "plant " + name + " has its place in the text it changes", lost);
    if (plantsOn) jobs.push({ leg: "move", plant: name }); else console.log("  SKIP plant " + name + " turns its checks red (ETIUDA_PLANTS=off)");
  }
  const next = async () => {
    for (let j = jobs.shift(); j; j = jobs.shift()) {
      const r = await child({ MOVING_ONLY: j.leg, MOVING_PLANT: j.plant || "", ETIUDA_PLANTS: "off" });
      if (j.plant) { const p = PLANTS[j.plant], not = p.red.filter((x) => !r.out.includes("FAIL " + x)); check(r.status > 0 && !not.length, "plant " + j.plant + " turns its checks red", { status: r.status, not, tail: r.out.slice(-400) }); continue; }
      const made = r.out.match(/(\d+) checks, (\d+) failed/);
      process.stdout.write(r.out.replace(/\n\d+ checks, .*\n?$/, "\n"));
      if (made) { checks += Number(made[1]); fails += Number(made[2]); } else check(false, j.leg + " ran to its end", { status: r.status, tail: r.out.slice(-600) });
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, next));
}
const T0 = process.hrtime.bigint(), unknown = ONLY.filter((x) => !legs[x]);
if (unknown.length) { console.log("no leg " + unknown.join(", ")); process.exit(63); }
await (ONLY.length ? alone() : whole());
console.log(checks + " checks, " + fails + " failed, " + (Number(process.hrtime.bigint() - T0) / 1e9).toFixed(1) + " s");
process.exit(Math.min(fails, 63));
