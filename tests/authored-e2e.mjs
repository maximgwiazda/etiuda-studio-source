/* A CATALOG ON A TEAM LED BY SOMEBODY ELSE, END TO END: the author's Studio, the team leader's, an administrator's, a desk, the licence service
 * and the team's server, each its real program (tests/moving-lab.mjs says what runs and what is stood in).
 *
 *     node tests/authored-e2e.mjs            every leg, one after the other, each in a process of its own
 *     AUTHORED_ONLY=stop,key node tests/authored-e2e.mjs
 *
 * gate-kind: node
 *
 * THE CLAIMS.
 *   stop      a catalog offered and accepted reaches the team's desk and each next revision after it, with the author told the revision and nothing of
 *             the team; the leader's one press puts the revision before back, signed by the leader, and nothing the author publishes then arrives
 *   author    the author stops sending: the team keeps what it has, the leader is told, and settles which revision stands
 *   admin     an administrator offers it to one more team, whose leader says yes, then stops it on both at once
 *   leader    a new leader of the team: the permission is over, and the new one is asked afresh
 *   key       the author replaces the signing key: over, until it is offered again
 *   place     the author has no place on the licence any more: over
 *   role      an administrator takes the author's leader role away: over at once
 *   again     stopped by the leader and offered again: the same revision is sent under the new offer
 *   two       a leader with two computers: accepted on one and stopped on the other, it stays stopped, and the service knows at the press
 *   ownkey    the leader replaces their own key on a computer that did not accept the catalog: the permission is signed again, and the author goes on
 *   invited   a leader who invites another leader: the invited one's Studio says so and the desk's way in stays shut, one press declines it, and the
 *             inviter reads declined; a new invitation is said again, and one withdrawn meanwhile cannot be declined. Their role taken away, their
 *             own desk shows the invitation, its Join brings it to the new team and it stays there; the team they led keeps its people
 *   behind    the author's last revision is on the desks and not yet on the leader's computer when the leader presses: what the leader saw stands
 *   lost      the answer to the leader's yes is lost on the way: the catalog comes all the same, and a yes that never arrived signs nothing
 *   offline   Stop pressed with no network: the row stays and says so, and the stop is made once the leader's Studio is online
 *   answers   what the leader answers on one computer is answered on their other one and, a flag, on the agent's desk, and what is undone waits again
 *   passed    the leader passes the agent's change and flag on: the author has both as that leader's and nothing of whose they were, can be asked back while
 *             unanswered, and answers each once; every computer of the leader and the agent's desk hears the answer, and the server keeps no text
 *   forged    a server that writes an item itself, puts an answer under another's number, or gives out an answered item again is believed by neither side
 *   crossed   a press whose answer was lost is taken back on the leader's other computer and made again: both hear the author's answer
 *   removed   the author decides one of two things passed on and removes the catalog at once: that one is heard, the other comes back
 *   newkey    the leader answers on one computer while the agent's desk is away, loses it, and replaces their key on another: the answers stand
 *   review    what the team's agent changes in it, and flags, stands in their own leader's Review, who can put it aside and never accept it; the leader
 *             reads the team's statistics for it; nothing else is done with it there, and its author's Studio has none of it
 *   copy      the leader makes a catalog of their own from the accepted one: new, unpublished, with nothing of the author's in it; a second press opens
 *             it, the author's next revision leaves it as it is, it publishes to the team as the leader's own, and after a stop no other is made
 *   alone     a catalog on no team of its author's: offered before its first revision, it is published to the other leader's team by itself
 * Exit code is the number of failed checks, capped at 63.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { movingWorld, HOUR } from "./moving-lab.mjs";
import * as Pass from "../src/authored-pass.mjs";

const ONLY = (process.env.AUTHORED_ONLY || "").split(",").filter(Boolean);
let asserted = 0, failed = 0;
const say = (v) => (typeof v === "string" ? v : JSON.stringify(v));
function check(ok, line, got) { asserted++; if (ok) console.log("  ok   " + line); else { failed++; console.log("  FAIL " + line + (got === undefined ? "" : ": " + String(say(got)).slice(0, 900))); } return !!ok; }
const good = (r, what) => { if (!r || r.error || r.refused) throw new Error(what + ": " + JSON.stringify(r).slice(0, 500)); return r; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* Anna writes a catalog on her own team; Boris leads another, with Ada on it, whose desk answers from Boris's own. */
async function company(name, more) {
  const w = await movingWorld("authored-" + name, { seats: 9, leaders: ["anna", "boris"].concat(more || []) });
  const anna = await w.studio("anna"), boris = await w.studio("boris"), olga = await w.studio("olga");
  const A = await anna.team("Lodz Claims", "Warm opening"), B = await boris.team("Porto Claims", "Calm closing");
  const ada = await w.desk("ada");
  await w.joins(ada, B);
  return { w, anna, boris, olga, A, B, ada };
}
const offers = (s, now) => s.ask("studio:offers", now !== false).then((r) => good(r, "the offers"));
const row = async (c) => ((good(await c.anna.ask("studio:projects"), "the catalogs").projects.find((p) => p.id === c.A.catalog) || {}).others || []).find((r) => r.team === c.B.id) || null;
const led = async (s, c) => (await offers(s)).led.find((r) => r.catalog === c.A.catalog && r.team === c.B.id) || null;
/* Offered by its author and accepted by the team's leader, and the revision that stands known to have arrived. */
async function accepted(c, leader) {
  const { w, anna, A, B } = c, boss = leader || c.boris;
  good(await anna.ask("studio:offer-make", A.dir, B.id), "the offer");
  const got = (await offers(boss)).got.find((o) => o.team === B.id && !o.ended);
  if (!got) throw new Error("the team's leader was offered nothing");
  good(await boss.ask("studio:offer-answer", got.offer, "accept"), "the yes");
  const r = await w.until(async () => { const x = await row(c); return !!x && x.state === "on" && !x.owed; }, { within: HOUR });
  if (!r.ok) throw new Error("the revision did not arrive: " + JSON.stringify(await row(c)));
  return got;
}
/* The Library comes back open after a catalog is loaded from it; it, or a question standing, holds every revision back. */
const rests = async (c) => { await c.w.pass(60000); await c.ada.page.evaluate(() => { const x = [...document.querySelectorAll(".tab-x")].find((b) => /Library/.test(b.parentNode.textContent)); if (screenOn && x) x.click(); }); await c.ada.closes();
  if (await c.ada.page.evaluate(() => screenOn)) throw new Error("the Library did not close"); };
const has = (c, titles) => async () => same(await c.ada.replies(), titles.slice().sort());

const legs = {};
legs.stop = async () => {
  const c = await company("stop"), { w, anna, boris, ada, A, B } = c;
  const before = good(await anna.ask("studio:offer-make", A.dir, B.id), "the offer");
  check(before.made.length === 1 && before.made[0].leader && !before.made[0].accepted && (await row(c)).state === "asked", "the author offers the catalog and it waits for the leader's yes", before.made);
  const got = (await offers(boris)).got[0];
  check(!!got && got.author && got.name === "Lodz Claims replies", "the team's leader is told whose it is and which", got);
  check(!(await ada.library()).some((r) => /Lodz Claims/.test(r.text)), "until then the desk has nothing of it"); await ada.leavesLibrary();
  const got2 = await accepted(c);
  check(got2.offer === got.offer, "offered once more, it is the same offer");
  let r = await w.until(async () => { const l = await ada.library(); await ada.leavesLibrary(); return l.some((x) => /Lodz Claims/.test(x.text)); });
  check(r.ok, "accepted, it is in the desk's Library", await ada.library()); await ada.leavesLibrary();
  await ada.loads("Lodz Claims"); await rests(c);
  check(await has(c, ["Warm opening"])(), "and the person loads it", await ada.replies());
  await anna.publishes(A, "Second line");
  r = await w.until(has(c, ["Warm opening", "Second line"]));
  check(r.ok, "the author's next revision reaches the desk by itself", { replies: await ada.replies(), says: await ada.says(), row: await row(c), led: await led(boris, c) });
  check((await row(c)).rev === 2 && !(await row(c)).owed, "the author sees which revision that team is on", await row(c));
  const seen = JSON.stringify([await offers(anna), await row(c)]);
  check(!/\bada\b/i.test(seen) && !seen.includes(B.catalog) && !/"key"|"box"|"rt"|https:/.test(seen), "and nothing else of the team", seen);
  const l = await led(boris, c);
  check(l && l.rev === 2 && l.back === 1 && l.keep && !l.ended, "the leader sees it and what would go back", l);
  const stop = good(await boris.ask("studio:author-stop", B.id, A.catalog, "back"), "the stop");
  check(stop.stood === 1, "the leader's one press puts revision 1 back", stop);
  r = await w.until(has(c, ["Warm opening"]));
  check(r.ok, "the desk goes back to it by itself", { replies: await ada.replies(), says: await ada.says() });
  const text = await ada.library(); await ada.leavesLibrary();
  check(text.some((x) => /Lodz Claims/.test(x.text) && x.use), "and answers from it still", text);
  r = await w.until(async () => (await offers(anna)) && (await row(c)).state === "over", { within: HOUR });
  check(r.ok && (await row(c)).by === "leader", "the author sees that the leader stopped it", await row(c));
  await anna.publishes(A, "Third line");
  await w.pass(HOUR);
  check(await has(c, ["Warm opening"])() && !(await led(boris, c)), "what the author publishes then does not arrive", { replies: await ada.replies(), led: await led(boris, c) });
  return c;
};
legs.copy = async () => {
  const c = await company("copy"), { w, boris, anna, ada, A, B } = c, take = () => boris.ask("studio:base-take", B.id, A.catalog), read = (d, f) => JSON.parse(fs.readFileSync(path.join(d, f), "utf8"));
  good(await anna.ask("studio:offer-make", A.dir, B.id), "the offer");
  await offers(boris);
  const early = await take(), n = async () => good(await boris.ask("studio:projects"), "the catalogs").projects.length, had = await n();
  check(/That offer is no longer open/.test(JSON.stringify(early)) && had === 1, "before the leader's yes there is no copy to make", early);
  const got = await accepted(c);
  let r = await w.until(async () => ((await led(boris, c)) || {}).rev === 1);
  if (!r.ok) throw new Error("the revision did not reach the leader");
  const made = good(await take(), "the copy"), draft = read(made.dir, "draft.json"), rec = read(made.dir, "project.json"), text = JSON.stringify(draft);
  check(made.name === "Lodz Claims replies" && draft.id !== A.catalog && draft.rev === 0 && rec.rev === 0 && !rec.edition && !(rec.teams || []).length && draft.cards.length === 1 && same(rec.base, { from: A.catalog, team: B.id, rev: 1 }), "the leader's copy is a new catalog, never published, and its record says what it was made from", { name: made.name, rec });
  const said = [got.author, A.id, B.id, A.catalog, got.offer].filter((x) => text.includes(x)).concat(text.match(/studio-[0-9a-f]{16}|\b[kt]-[0-9a-f]{16}/g) || []);
  check(!said.length && !("sig" in draft) && !("notes" in draft) && !("date" in draft), "with no name, key, team or offer of the author's in it", [said, Object.keys(draft)]);
  boris.offline = true;
  const dark = await take();
  check(/could not be reached, so nothing was changed/.test(JSON.stringify(dark)), "with the service out of reach nothing is copied, since the offer may be over", dark);
  boris.offline = false;
  const again = good(await take(), "the second press");
  check(again.dir === made.dir && (await n()) === 2, "a second press opens the copy already made", again.dir);
  await anna.publishes(A, "Second line");
  r = await w.until(async () => ((await led(boris, c)) || {}).rev === 2);
  check(r.ok && same(read(made.dir, "draft.json"), draft), "the author's next revision reaches the team and leaves the copy as it is", await led(boris, c));
  good(await boris.ask("studio:team-choose", made.dir, B.id), "the team chosen"); good(await boris.ask("studio:publish", made.dir, { notes: "Our own." }), "the copy's first revision");
  r = await w.until(async () => { const l = await ada.library(); await ada.leavesLibrary(); return l.filter((x) => /lodz.claims/i.test(x.text)).length === 2; });
  check(r.ok, "published, it is one more catalog in the team's Library", (await ada.library()).map((x) => x.text)); await ada.leavesLibrary();
  good(await boris.ask("studio:author-stop", B.id, A.catalog, "keep"), "the stop");
  fs.renameSync(made.dir, path.join(path.dirname(path.dirname(made.dir)), "copy-set-aside"));
  const late = await take();
  check(/That offer is no longer open/.test(JSON.stringify(late)) && (await n()) === 1, "after the stop no new copy is made", late);
  return c;
};
legs.author = async () => {
  const c = await company("author"), { w, anna, boris, ada, A } = c, got = await accepted(c);
  await ada.loads("Lodz Claims").catch(async () => { await w.pass(HOUR); await ada.loads("Lodz Claims"); });
  await rests(c);
  await anna.publishes(A, "Second line");
  let r = await w.until(has(c, ["Warm opening", "Second line"]));
  if (!r.ok) throw new Error("the second revision did not arrive");
  good(await anna.ask("studio:offer-stop", got.offer), "the author's stop");
  r = await w.until(async () => ((await led(boris, c)) || {}).ended);
  check(r.ok && (await led(boris, c)).ended.by === "author", "the author stops sending, and the leader is told", await led(boris, c));
  check(await has(c, ["Warm opening", "Second line"])(), "the team keeps what it has", await ada.replies());
  await anna.publishes(A, "Third line");
  good(await boris.ask("studio:author-stop", c.B.id, A.catalog, "keep"), "the settling");
  await w.pass(HOUR);
  check(await has(c, ["Warm opening", "Second line"])() && !(await led(boris, c)), "the leader keeps the present revision, now their own", { replies: await ada.replies(), led: await led(boris, c) });
  return c;
};
legs.admin = async () => {
  const c = await company("admin", ["carl"]), { w, anna, boris, olga, ada, A, B } = c, got = await accepted(c), carl = await w.studio("carl"), D = await carl.team("Faro Claims", "Plain middle");
  const all = (await offers(olga)).all;
  check(Array.isArray(all) && all.some((o) => o.offer === got.offer) && !(await offers(boris)).all, "an administrator sees the catalogs offered on the licence, and a leader does not", all);
  good(await olga.ask("studio:offer-also", got.offer, D.id), "the administrator's offer");
  const his = (await offers(carl)).got.find((o) => o.team === D.id);
  check(!!his && his.via === "admin", "an administrator offers it to one more team, and that leader is asked", his);
  check(!(await led(carl, { A, B: D })), "nothing is on the team before that yes");
  good(await carl.ask("studio:offer-answer", his.offer, "accept"), "the yes");
  let r = await w.until(async () => ((await led(carl, { A, B: D })) || {}).rev === 1);
  check(r.ok, "accepted, the author's Studio sends it there too", await led(carl, { A, B: D }));
  const mine = good(await anna.ask("studio:projects"), "the catalogs").projects.find((p) => p.id === A.catalog).others, there = mine.find((x) => x.team === D.id), here = mine.find((x) => x.team === B.id);
  check(there.again && /^Olga /.test(there.againBy) && there.againAt > 0 && !here.again, "and the author reads which administrator offered it there again", mine);
  good(await olga.ask("studio:offer-stop-all", got.offer), "the administrator's stop");
  r = await w.until(async () => ((await led(carl, { A, B: D })) || {}).ended && ((await led(boris, c)) || {}).ended);
  check(r.ok && (await led(boris, c)).ended.by === "admin", "the administrator stops it on both teams at once", [await led(boris, c), await led(carl, { A, B: D })]);
  await anna.publishes(A, "Second line");
  await w.pass(HOUR);
  check((await led(boris, c)).rev === 1 && (await led(carl, { A, B: D })).rev === 1, "and nothing more is sent to either", [await led(boris, c), await led(carl, { A, B: D })]);
  void ada;
  return c;
};
legs.leader = async () => {
  const c = await company("leader", ["carl"]), { w, anna, olga, A, B } = c;
  await accepted(c);
  const carl = await w.studio("carl");
  await olga.givesTeam(B, "carl");
  let r = await w.until(async () => (await offers(anna)) && (await row(c)).state === "over", { within: 26 * HOUR });
  check(r.ok && (await row(c)).by === "team", "the team gets a new leader, and the author may write there no more", await row(c));
  await anna.publishes(A, "Second line");
  let to = null;
  r = await w.until(async () => { const t = good(await carl.ask("studio:teams"), "the teams").teams.find((x) => x.name === "Porto Claims" && x.led); to = t ? t.id : null; return !!to; }, { within: 26 * HOUR });
  check(r.ok && !(await offers(carl)).led.length, "the new leader has the team and no author on it", await offers(carl));
  const n = { A, B: { id: to } };
  good(await anna.ask("studio:offer-make", A.dir, to), "the offer to the new leader");
  const got = (await offers(carl)).got.find((o) => !o.ended);
  check(!!got && !got.accepted, "and is asked afresh", got);
  good(await carl.ask("studio:offer-answer", got.offer, "accept"), "the yes");
  r = await w.until(async () => ((await led(carl, n)) || {}).rev === 2);
  check(r.ok, "after whose yes the revision that stands arrives", await led(carl, n));
  return c;
};
legs.key = async () => {
  const c = await company("key"), { w, anna, boris, A } = c;
  await accepted(c);
  await anna.replacesKey();
  let r = await w.until(async () => ((await led(boris, c)) || {}).ended);
  check(r.ok && (await led(boris, c)).ended.by === "key", "the author's key is replaced, and the permission is over", await led(boris, c));
  await anna.publishes(A, "Second line");
  await w.pass(HOUR);
  check((await led(boris, c)).rev === 1, "what the new key signs does not arrive", await led(boris, c));
  await accepted(c);
  r = await w.until(async () => ((await led(boris, c)) || {}).rev === 2 && !(await led(boris, c)).ended);
  check(r.ok, "offered again and accepted, it does", await led(boris, c));
  return c;
};
legs.place = async () => {
  const c = await company("place"), { w, anna, boris, olga, A } = c;
  await accepted(c);
  const page = await olga.adminPage();
  good(await olga.ask("studio:licence-people-act", "remove", [page.handles.anna], page.licence), "the removal");
  const r = await w.until(async () => ((await led(boris, c)) || {}).ended, { within: 26 * HOUR });
  check(r.ok && (await led(boris, c)).ended.by === "key", "the author has no place on the licence any more, and the permission is over", await led(boris, c));
  await anna.publishes(A, "Second line").catch(() => {});
  await w.pass(HOUR);
  check((await led(boris, c)).rev === 1, "and nothing of theirs arrives", await led(boris, c));
  return c;
};
legs.role = async () => {
  const c = await company("role"), { w, anna, boris, olga, A } = c;
  await accepted(c);
  const page = await olga.adminPage();
  good(await olga.ask("studio:licence-lead-stop", page.handles.anna, page.licence), "the role taken away");
  const r = await w.until(async () => ((await led(boris, c)) || {}).ended, { within: HOUR });
  check(r.ok && (await led(boris, c)).ended.by === "role", "the author is a team leader no more, and the permission is over", await led(boris, c));
  await anna.publishes(A, "Second line").catch(() => {});
  await w.pass(HOUR); await offers(anna);
  check((await led(boris, c)).rev === 1, "what the author publishes then does not arrive", await led(boris, c));
  check((await row(c)).state === "over" && (await row(c)).by === "role", "and the author is told why", await row(c));
  return c;
};
legs.again = async () => {
  const c = await company("again"), { w, boris, anna, B, A } = c, first = await accepted(c);
  good(await boris.ask("studio:author-stop", B.id, A.catalog, "keep"), "the leader's stop");
  await w.pass(HOUR); await offers(anna);
  good(await anna.ask("studio:offer-make", A.dir, B.id), "the offer");
  const asks = (await offers(boris)).got.find((o) => !o.ended);
  check(asks.replaces === "Lodz Claims replies" && !first.replaces, "an offer of a catalog the team already has says which one it would replace, by name", asks);
  let e = "", second = null;
  try { second = await accepted(c); } catch (x) { e = x.message; }
  check(!e && second.offer !== first.offer && (await row(c)).rev === 1 && !(await row(c)).why, "stopped and offered again, the revision that team already has is taken under the new offer", [e, await row(c)]);
  await anna.publishes(A, "Second line");
  const r = await w.until(async () => ((await led(boris, c)) || {}).rev === 2);
  check(r.ok, "and the next one after it", { row: await row(c), led: await led(boris, c) });
  return c;
};
legs.two = async () => {
  const c = await company("two"), { w, boris, anna, B, A } = c, second = await w.studio("boris", "two");
  let r = await w.until(async () => (await offers(second)) && good(await second.ask("studio:teams"), "the teams").teams.some((t) => t.id === B.id));
  if (!r.ok) throw new Error("the team did not come to the leader's second computer");
  await accepted(c, second);
  r = await w.until(async () => ((await led(boris, c)) || {}).rev === 1);
  check(r.ok, "accepted on one computer, the catalog is on the leader's other one too", await led(boris, c));
  good(await boris.ask("studio:author-stop", B.id, A.catalog, "keep"), "the stop on the other");
  const told = (await offers(anna)).made[0];
  check(told.by === "leader" && told.ended > 0, "stopped there, the licence service has the offer over at the press", told);
  await anna.publishes(A, "Second line");
  for (let i = 0; i < 6; i++) { await second.looks(); await boris.looks(); await w.pass(HOUR / 2); }
  check(!(await led(boris, c)) && !(await led(second, c)), "and neither computer puts the permission back", [await led(boris, c), await led(second, c)]);
  return c;
};
legs.ownkey = async () => {
  const c = await company("ownkey"), { w, boris, anna, ada, B, A } = c, second = await w.studio("boris", "two");
  let r = await w.until(async () => (await offers(second)) && good(await second.ask("studio:teams"), "the teams").teams.some((t) => t.id === B.id));
  if (!r.ok) throw new Error("the team did not come to the leader's second computer");
  await accepted(c, second);
  await second.stop();
  await ada.loads("Lodz Claims").catch(async () => { await w.pass(HOUR); await ada.loads("Lodz Claims"); });
  await rests(c);
  await boris.replacesKey();
  const own = await boris.ask("studio:base-take", B.id, A.catalog);
  check(!!own.dir && !own.error, "after the leader's own new key the catalog can still be copied", own);
  await anna.publishes(A, "Second line");
  r = await w.until(has(c, ["Warm opening", "Second line"]), { within: 6 * HOUR });
  check(r.ok && !(await row(c)).owed && !(await led(boris, c)).ended, "after the leader's own new key, made on another computer than said yes, the author's next revision reaches the desk", { row: await row(c), led: await led(boris, c), desk: await ada.replies() });
  return c;
};
legs.behind = async () => {
  const c = await company("behind"), { w, boris, anna, ada, B, A } = c;
  await accepted(c);
  await ada.loads("Lodz Claims").catch(async () => { await w.pass(HOUR); await ada.loads("Lodz Claims"); });
  await rests(c);
  boris.offline = true;
  await anna.publishes(A, "Second line");
  let r = await w.until(has(c, ["Warm opening", "Second line"]));
  if (!r.ok) throw new Error("the second revision did not reach the desk");
  boris.offline = false;
  const stop = good(await boris.ask("studio:author-stop", B.id, A.catalog, "keep"), "the stop");
  r = await w.until(has(c, ["Warm opening"]), { within: 6 * HOUR });
  check(stop.stood === 1 && r.ok, "the revision the leader saw takes the place of one that computer had not taken yet, on the desk too", { stood: stop.stood, desk: await ada.replies() });
  check(!(await led(boris, c)) && (await offers(anna)).made[0].by === "leader", "and the author is stopped", await led(boris, c));
  return c;
};
legs.lost = async () => {
  const c = await company("lost"), { w, boris, anna, B, A } = c;
  good(await anna.ask("studio:offer-make", A.dir, B.id), "the offer");
  let got = (await offers(boris)).got[0];
  w.down.service = true;
  const none = await boris.ask("studio:offer-answer", got.offer, "accept");
  w.down.service = false;
  await w.pass(HOUR); await offers(boris);
  check(!!none.error && !(await led(boris, c)) && (await row(c)).state === "asked", "a yes that did not reach the service lets nothing in", [none, await led(boris, c), await row(c)]);
  good(await anna.ask("studio:offer-stop", got.offer), "the author's withdrawal");
  await w.pass(HOUR); await offers(boris); await w.pass(HOUR);
  check(!(await led(boris, c)), "and withdrawn then, it leaves the leader nothing to settle", await led(boris, c));
  good(await anna.ask("studio:offer-make", A.dir, B.id), "the offer again");
  got = (await offers(boris)).got.find((o) => !o.ended);
  w.down.answer = /\/catalog\/(answer|offers)$/;
  const lost = await boris.ask("studio:offer-answer", got.offer, "accept");
  w.down.answer = null;
  const r = await w.until(async () => ((await led(boris, c)) || {}).rev === 1);
  check(!!lost.error && r.ok, "one whose answer was lost is acted on once the service says it is accepted", { lost, led: await led(boris, c), row: await row(c) });
  return c;
};
legs.offline = async () => {
  const c = await company("offline"), { w, boris, anna, B, A } = c;
  await accepted(c);
  await w.until(async () => ((await led(boris, c)) || {}).rev === 1);
  boris.offline = true;
  const r = good(await boris.ask("studio:author-stop", B.id, A.catalog, "keep"), "the stop"), one = r.led.find((x) => x.catalog === A.catalog);
  check(!!one && one.stopping === true && one.rev === 1, "stopped with no network, the row stays and says that it waits", r.led);
  await w.pass(HOUR);
  check(((await led(boris, c)) || {}).stopping === true && (await row(c)).state === "on", "for as long as it does", [await led(boris, c), await row(c)]);
  boris.offline = false;
  const done = await w.until(async () => !(await led(boris, c)) && (await offers(anna)).made[0].by === "leader");
  check(done.ok, "and online again it is made, with no second press", [await led(boris, c), (await offers(anna)).made[0]]);
  return c;
};
legs.review = async () => {
  const c = await company("review"), { w, anna, boris, ada, A, B } = c;
  await accepted(c);
  let r = await w.until(async () => { const l = await ada.library(); await ada.leavesLibrary(); return l.some((x) => /Lodz Claims/.test(x.text)); });
  await ada.loads("Lodz Claims"); await rests(c);
  await ada.works("Warm opening");
  const flagged = await ada.page.evaluate(() => { const b = document.querySelector('#list .card[data-id] [data-act="flag"]'); if (b) b.click(); return !!b; });
  await ada.closes(); await ada.page.evaluate(() => { bumpUseCount(document.querySelector("#list .card[data-id]").dataset.id, "en", 0); });
  const counted = async (dir) => good(await boris.ask("studio:review-count", dir), "the count");
  const waits = async (dir) => { const n = await counted(dir); return n.files + n.flags + n.findings; };
  const listed = async () => (good(await boris.ask("studio:projects"), "the catalogs").authored || []).find((x) => x.id === A.catalog && x.team === B.id) || null;
  /* The change and the flag, each by itself: a total is reached before the flag has come. */
  r = await w.until(async () => { const h = await listed(), n = h ? await counted(h.dir) : null; return !!n && n.files > 0 && n.flags > 0; }, { within: HOUR });
  const at = await listed();
  check(flagged && r.ok && at.rev === 1 && at.author && !at.ended, "the leader's Studio lists the catalog with its author, and what waits in it", { at, flagged, why: r, said: boris.said.slice(-6) });
  if (!at) return c;
  check(!good(await boris.ask("studio:projects"), "the catalogs").projects.some((p) => p.id === A.catalog), "and never among the leader's own");
  const box = good(await boris.ask("studio:proposals", at.dir), "the review"), file = (box.proposals || []).find((p) => (p.pending | 0) > 0);
  check(!!file && (box.flags || []).length === 1, "it holds the agent's change and their flag", box);
  const open = good(await boris.ask("studio:proposal-open", at.dir, file.file), "the change"), rows = (open.changes || []).filter((x) => !x.decided), key = (rows.find((x) => x.op === "change") || {}).key;
  check(!!key && JSON.stringify(open).includes("Reworded by ada."), "with the text as the agent wrote it", open);
  const yes = await boris.ask("studio:proposal-decide", at.dir, file.file, { [key]: "accept" }, "");
  check(!!yes.error || !!yes.refused, "the leader cannot accept it, the text being its author's", yes);
  const no = good(await boris.ask("studio:proposal-decide", at.dir, file.file, Object.fromEntries(rows.map((x) => [x.key, "reject"])), ""), "the rejection");
  const flag = box.flags[0]; good(await boris.ask("studio:flag-keep", at.dir, { card: flag.card, f: flag.f }), "the flag left as it is");
  const after = await waits(at.dir);
  check(after === 0, "put aside, both are gone from what waits", [after, no]);
  const edits = { "card-add": [A.tag, "New", "Text"], "publish-plan": [], rename: ["Other"] }, took = [];
  for (const [verb, args] of Object.entries(edits)) { const x = await boris.ask("studio:" + verb, at.dir, ...args); if (!x || (!x.error && !x.refused)) took.push([verb, x]); }
  check(!took.length, "nothing is written, published or renamed in it", took);
  let stats = null;
  r = await w.until(async () => { stats = await boris.ask("studio:stats", at.dir); return (stats.rows || []).length > 0; }, { within: 26 * HOUR, step: HOUR });
  check(r.ok && !stats.error && !stats.refusal && JSON.stringify(stats.views).includes("Warm opening"), "the leader reads the team's statistics for it", stats);
  const hers = good(await anna.ask("studio:proposals", A.dir), "the author's review"), said = JSON.stringify([hers, await anna.ask("studio:stats", A.dir)]);
  check(!(hers.proposals || []).some((p) => p.pending) && !/\bada\b/i.test(said), "and the author's Studio has nothing of it", said);
  await anna.publishes(A, "Second line");
  r = await w.until(async () => ((await listed()) || {}).rev === 2);
  check(r.ok && (await waits(at.dir)) === 0, "the author's next revision takes its place there, and what was put aside stays aside", await listed());
  return c;
};
/* What a computer of the leader's holds of the team's answers, for the catalog in `dir`. */
function heldBy(s, dir) {
  const read = (...p) => { try { return JSON.parse(fs.readFileSync(path.join(...p), "utf8")); } catch { return null; } };
  const relay = path.join(s.dir, "ud", "relay"), answers = read(dir, "answers.json") || {}, passed = read(dir, "passed.json") || {};
  const teams = fs.readdirSync(relay).map((n) => read(relay, n, "etiuda-team.json")).filter(Boolean).map((t) => ({ epoch: t.epoch, rev: t.rev, answers: t.answers || [] }));
  return { teams, list: passed.list || [], there: answers.there || [], said: s.said.slice(-12) };
}
/* The team's agent has the author's catalog open, has changed one reply of it and says the same one is wrong, and each computer of `who` shows both. */
async function suggested(c, who) {
  const { w, ada, A, B } = c;
  await w.until(async () => { const l = await ada.library(); await ada.leavesLibrary(); return l.some((x) => /Lodz Claims/.test(x.text)); });
  await ada.loads("Lodz Claims"); await rests(c);
  await ada.works("Warm opening");
  const card = await ada.page.evaluate(() => { const b = document.querySelector('#list .card[data-id] [data-act="flag"]'); b.click(); return b.closest(".card").dataset.id; });
  await ada.closes();
  const home = async (s) => (good(await s.ask("studio:projects"), "the catalogs").authored || []).find((x) => x.id === A.catalog && x.team === B.id) || null;
  const waits = async (s) => { const h = await home(s); if (!h) return -1; const n = good(await s.ask("studio:review-count", h.dir), "the count"); return n.files + n.flags; };
  /* Both, not their number: a change is several rows, and the flag may come after them. */
  const both = async (s) => { const h = await home(s), n = h ? good(await s.ask("studio:review-count", h.dir), "the count") : { files: 0, flags: 0 }; return n.files > 0 && n.flags > 0; };
  const r = await w.until(async () => { for (const s of who) if (!(await both(s))) return false; return true; }, { within: HOUR });
  if (!r.ok) throw new Error("the change and the flag did not reach every computer");
  const told = () => ada.page.evaluate((id) => ({ flag: cardFlag(id), line: (document.querySelector('#list .card[data-id="' + id + '"] .e-line-ans') || {}).textContent || "" }), card);
  /* What waits in Review there, the change's file with its rows, and the flag. */
  const shown = async (s) => { const at = (await home(s)).dir, box = good(await s.ask("studio:proposals", at), "the review"), file = (box.proposals.find((p) => (p.pending | 0) > 0) || {}).file;
    return { at, file, flag: box.flags[0], rows: file ? (good(await s.ask("studio:proposal-open", at, file), "the change").changes || []).filter((x) => !x.decided) : [] }; };
  const answers = async (s) => { const x = await shown(s), no = good(await s.ask("studio:proposal-decide", x.at, x.file, Object.fromEntries(x.rows.map((r) => [r.key, "reject"])), ""), "the rejection");
    return { ...x, no, kept: good(await s.ask("studio:flag-keep", x.at, { card: x.flag.card, f: x.flag.f }), "the flag left as it is") }; };
  return { card, home, waits, told, shown, answers };
}
/* The leader's second computer, once the team is on it. */
async function another(c) {
  const second = await c.w.studio("boris", "two"), r = await c.w.until(async () => (await offers(second)) && good(await second.ask("studio:teams"), "the teams").teams.some((t) => t.id === c.B.id));
  if (!r.ok) throw new Error("the team did not come to the leader's second computer");
  return second;
}
legs.answers = async () => {
  const c = await company("answers"), { w, boris, anna, ada, A } = c, second = await another(c);
  await accepted(c);
  const { card, home, waits, told: tells, answers, shown } = await suggested(c, [boris, second]), { at, rows, no, kept } = await answers(boris);
  /* The second computer puts the same change aside before it hears of the first's answer: the Undo below, the later act, stands on both. */
  const too = await shown(second); good(await second.ask("studio:proposal-decide", too.at, too.file, Object.fromEntries(too.rows.map((x) => [x.key, "reject"])), ""), "the rejection there");
  let r = null;
  r = await w.until(async () => (await waits(second)) === 0, { within: 2 * HOUR });
  check(r.ok, "what the leader answered on one computer waits no longer on their other one", [await waits(boris), await waits(second)]);
  r = await w.until(async () => ((await ada.page.evaluate((id) => cardFlag(id), card)) || {}).state === "answered", { within: 2 * HOUR });
  const told = await tells();
  check(r.ok && told.flag.outcome === "kept" && /looked and left it as it is/.test(told.line), "and the agent's desk says so under the reply, with no new revision", told);
  const late = await boris.ask("studio:answer-undo", at, kept.answer), sent = good(await boris.ask("studio:proposals", at), "the review").flagsSent;
  check(/already been sent/.test(JSON.stringify(late)) && sent.length === 1, "once the team has it, that answer is no longer taken back, and the page is told so", [late, sent]);
  /* A press of several rows answers each on its own, and is taken back newest first. */
  let undo = { error: "no answer was named" };
  for (const id of Object.values(no.answers || {}).reverse()) { undo = await boris.ask("studio:answer-undo", at, id); if (undo.error) break; }
  r = await w.until(async () => (await waits(second)) === rows.length, { within: 2 * HOUR });
  check(!undo.error && r.ok && (await waits(boris)) === rows.length, "undone on the first, the change waits again on both", [undo.error, await waits(boris), await waits(second)]);
  await anna.publishes(A, "Second line");
  r = await w.until(async () => ((await home(second)) || {}).rev === 2, { within: 2 * HOUR });
  check(r.ok && (await waits(second)) === rows.length, "and the author's next revision loses none of it", [await home(second), await waits(second)]);
  return c;
};
legs.passed = async () => {
  const c = await company("passed"), { w, boris, anna, ada, A, B } = c, second = await another(c);
  await accepted(c);
  const { card, waits, told, shown } = await suggested(c, [boris, second]), { at, file, flag, rows } = await shown(boris);
  const change = { file, seen: Object.fromEntries(rows.map((r) => [r.key, r.fingerprint])) }, wrong = { card: flag.card, f: flag.f };
  w.down.relay = true;
  const dark = await boris.ask("studio:pass-on", at, change);
  w.down.relay = false;
  check(/did not answer, so nothing was passed on/.test(JSON.stringify(dark)) && (await waits(boris)) === rows.length + 1, "with no answer from the server the change stays where it was", [dark, await waits(boris), rows.map((x) => [x.key, x.op])]);
  const one = good(await boris.ask("studio:pass-on", at, change), "the change passed on"), two = good(await boris.ask("studio:pass-on", at, wrong), "the flag passed on");
  const mine = async (s) => { const h = (good(await s.ask("studio:projects"), "the catalogs").authored || []).find((x) => x.id === A.catalog), b = good(await s.ask("studio:proposals", h.dir), "the review"), p = b.proposals.find((x) => x.passed);
    return { flags: (b.passedFlags || []).map((f) => f.state), rows: p ? good(await s.ask("studio:proposal-open", h.dir, p.file), "the change").changes.filter((x) => x.passed).map((x) => x.passed.state) : [] }; };
  check((await waits(boris)) === 0 && same(await mine(boris), { flags: ["with"], rows: rows.map(() => "with") }), "passed on, both are with the author and wait for the leader no more", await mine(boris));
  /* The leader's other computer, on which the same row still waits, passes it on as well. */
  const there = await shown(second), too = await second.ask("studio:pass-on", there.at, { file: there.file, seen: Object.fromEntries(there.rows.map((x) => [x.key, x.fingerprint])) });
  check(too.ok === true && same((await mine(second)).rows, rows.map(() => "with")), "a press there for a row passed on here ends as with the author", [too, await mine(second)]);
  let r = await w.until(async () => (await waits(second)) === 0 && (await mine(second)).flags.length === 1, { within: 2 * HOUR });
  if (!check(r.ok && same(await mine(second), await mine(boris)), "and so on the leader's other computer", [await waits(second), await mine(second)]))
    for (const [who, s, dir] of [["first", boris, at], ["other", second, there.at]]) console.log("    the " + who + " computer holds " + JSON.stringify(heldBy(s, dir)));
  const heardBy = async (what) => { const x = await w.until(async () => { const f = (await told()).flag || {}; return Object.entries(what).every(([k, v]) => f[k] === v); }, { within: 2 * HOUR }); return [x.ok, await told()]; };
  let [ok, desk] = await heardBy({ state: "sent", passed: true });
  check(ok, "the agent's desk says the leader passed the flag on to the author", desk);
  const box = async () => good(await anna.ask("studio:proposals", A.dir), "the author's review"), got = async () => { const b = await box(); return [(b.proposals || []).filter((p) => p.passedIn && p.pending), b.flags || []]; };
  r = await w.until(async () => { const [f, g] = await got(); return f.length === 1 && g.length === 1; }, { within: 2 * HOUR });
  const [files, flags] = await got(), open = files.length ? good(await anna.ask("studio:proposal-open", A.dir, files[0].file), "the author's row") : { changes: [] };
  check(r.ok && files[0].team.name === "Porto Claims" && !!files[0].passedIn.leader && flags[0].team.name === "Porto Claims" && open.changes.length === rows.length && open.changes[0].becomes === rows[0].becomes && !open.changes[0].conflict,
    "the author has them in Review as that leader's, the same change word for word", { files, flags, open: open.changes });
  const kept = fs.readFileSync(path.join(A.dir, "passed-in.json"), "utf8") + fs.readFileSync(files[0].file, "utf8") + JSON.stringify([files, flags, open]);
  const tells = (await ada.page.evaluate(() => JSON.stringify([(window.eDesk || {}).id || "", flagFileList().map((f) => f.r)]))), secret = [ada.person.name, ...(tells.match(/k-[0-9a-f]{16}|[0-9a-f]{32}/g) || []), ...flag.f].filter(Boolean);
  check(secret.length > 1 && !secret.some((x) => kept.includes(x)) && !/k-[0-9a-f]{16}/.test(kept), "and nothing there says whose they were", secret.filter((x) => kept.includes(x)).concat(kept.match(/k-[0-9a-f]{16}/g) || []));
  good(await boris.ask("studio:pass-back", at, two.ids), "the flag taken back");
  r = await w.until(async () => (await got())[1].length === 0, { within: 2 * HOUR });
  check(r.ok && (await waits(boris)) === 1, "taken back, the flag leaves the author's Review and waits for the leader again", [await got(), await waits(boris)]);
  good(await boris.ask("studio:pass-on", at, wrong), "the flag passed on again");
  r = await w.until(async () => (await got())[1].length === 1, { within: 2 * HOUR });
  /* Taken back and passed on once more while the author's Studio is away: the text it has is the one before, and what it answers is to the one there now. */
  anna.offline = true;
  good(await boris.ask("studio:pass-back", at, two.ids), "the flag taken back again"); good(await boris.ask("studio:pass-on", at, wrong), "the flag passed on a third time");
  anna.offline = false;
  const yes = good(await anna.ask("studio:proposal-decide", A.dir, files[0].file, Object.fromEntries(open.changes.map((x) => [x.key, "accept"])), "Boris"), "the author's yes"), no = good(await anna.ask("studio:flag-keep", A.dir, { card: flags[0].card, f: (await got())[1][0].f }), "the author's no");
  const heard = { rows: rows.map(() => "yes") };
  /* Read from each computer's record: the agent's own desk lets the flag go once it has heard, and its row with it. */
  const kept2 = async (x) => { const h = (good(await x.ask("studio:projects"), "the catalogs").authored || []).find((y) => y.id === A.catalog), v = JSON.parse(fs.readFileSync(path.join(h.dir, "passed.json"), "utf8")); return [one, two].map((y) => (v.items.concat(v.list).find((m) => m.id === y.ids[0] && m.said) || {}).said || ""); };
  r = await w.until(async () => same(await kept2(boris), ["yes", "no"]) && same(await kept2(second), ["yes", "no"]), { within: 4 * HOUR });
  check(r.ok && same((await mine(boris)).rows, heard.rows) && same((await mine(second)).rows, heard.rows), "the author's answers reach both of the leader's computers: accepted, and left as it is, the one passed on anew between two looks too", [await kept2(boris), await kept2(second), await mine(boris), await mine(second)]);
  [ok, desk] = await heardBy({ state: "answered", outcome: "kept", author: true });
  check(ok && /author has looked and left it as it is/.test(desk.line), "and the agent reads under the reply that the author left it as it is", desk);
  const late = [], hers = Object.values(yes.answers || {}).concat(no.answer);
  for (const id of hers) late.push(await anna.ask("studio:answer-undo", A.dir, id));
  late.push(await boris.ask("studio:pass-back", at, one.ids));
  check(hers.length === rows.length + 1 && late.slice(0, -1).every((x) => /already been sent/.test(JSON.stringify(x))) && /already answered/.test(JSON.stringify(late[late.length - 1])), "then neither the author's answers nor the passing on is taken back", late);
  await anna.publishes(A, "Second line");
  r = await w.until(async () => ((await mine(boris)).rows.length === 0) && ((await led(boris, c)) || {}).rev === 2, { within: 2 * HOUR });
  check(r.ok && (await waits(boris)) === 0 && (await waits(second)) === 0, "the revision that holds the change ends it everywhere", [await mine(boris), await waits(boris), await waits(second)]);
  const flagsAgain = async () => {
    await ada.page.evaluate((id) => { flagSeen(id); flagCard(id); }, card);
    await w.until(async () => (await waits(boris)) === 1, { within: 2 * HOUR });
    const f = (await shown(boris)).flag;
    good(await boris.ask("studio:pass-on", at, { card: f.card, f: f.f }), "the new flag passed on");
    await w.until(async () => (await got())[1].length === 1, { within: 2 * HOUR });
  };
  await flagsAgain();
  /* A revision comes to a desk with nothing open on it. */
  await ada.page.evaluate(() => { const b = document.querySelector('[data-flag="done"]'); if (b) b.click(); });
  good(await anna.ask("studio:save-card", A.dir, card, { body: { en: "Mended by its author." } }), "the author's own words");
  await anna.publishes(A, "Third line");
  [ok, desk] = await heardBy({ state: "answered", outcome: "changed", author: true });
  check(ok && /author has changed this reply/.test(desk.line), "a flagged reply its author mends is said on the agent's desk as the author's change", desk);
  await flagsAgain();
  /* Left as it is, and the catalog no longer sent to that team within the minute of its Undo. */
  const answered = async () => { const v = JSON.parse(fs.readFileSync(path.join(at, "passed.json"), "utf8")), x = v.items.filter((y) => y.card).pop(); return x ? [x.said || "", x.back || ""] : []; };
  good(await anna.ask("studio:flag-keep", A.dir, { card, f: (await got())[1][0].f }), "the author's last no");
  good(await anna.ask("studio:offer-stop", (await offers(anna)).made.find((o) => !o.ended).offer), "the author's stop"); await w.settle();
  r = await w.until(async () => (await answered())[0] === "no", { within: 2 * HOUR });
  check(r.ok, "what the author decided just before the catalog stopped going there is heard all the same", await answered());
  await w.pass(HOUR); await accepted(c); await w.pass(HOUR);
  await flagsAgain();
  /* Removed while the licence service answers nobody: the ending is owed, and is made once it does. */
  w.down.service = true;
  const removed = good(await anna.ask("studio:project-remove", A.dir), "the author's removal"), then = await waits(boris);
  w.down.service = false;
  r = await w.until(async () => (await waits(boris)) === 1 && (await waits(second)) === 1, { within: 4 * HOUR });
  const cameBack = good(await boris.ask("studio:proposals", at), "the review").cameFlags || [];
  check(removed.removed === true && then === 0 && r.ok && same(cameBack, [{ card, late: true }]), "the author removes the catalog with no licence service to hear it: once it does, what waited there comes back to the leader, and says so", [removed, await waits(boris), await waits(second), cameBack]);
  const again = (await shown(boris)).flag, refused = await boris.ask("studio:pass-on", at, { card: again.card, f: again.f });
  check(/no longer sends this catalog to the team, so nothing was passed on/.test(refused.error || "") && (await waits(boris)) === 1, "with no permission of the author's left, a press passes nothing on and says why", refused);
  return c;
};
/* What each Studio of the road has: the leader's rows that are with the author or answered, and the author's own that wait. */
const roadOf = (c) => ({
  with: async (s) => { const h = (good(await s.ask("studio:projects"), "the catalogs").authored || []).find((x) => x.id === c.A.catalog), b = good(await s.ask("studio:proposals", h.dir), "the review"), p = b.proposals.find((x) => x.passed);
    return { flags: (b.passedFlags || []).map((f) => f.state), rows: p ? good(await s.ask("studio:proposal-open", h.dir, p.file), "the change").changes.filter((x) => x.passed).map((x) => x.passed.state) : [] }; },
  author: async () => { const b = good(await c.anna.ask("studio:proposals", c.A.dir), "the author's review"); return { files: (b.proposals || []).filter((p) => p.passedIn && p.pending), flags: b.flags || [] }; },
});
legs.forged = async () => {
  const c = await company("forged"), { w, boris, anna, A } = c, bea = await w.desk("cleo");
  await w.joins(bea, c.B); await bea.closes();
  await accepted(c);
  const { shown } = await suggested(c, [boris]), { at, file, flag, rows } = await shown(boris), { with: mine, author } = roadOf(c), real = w.relay.relayFetch.bind(w.relay);
  /* The server's own answers, changed on the way by `lie`. */
  let lie = null, hold = null, lost = false; const seen = { items: new Map(), by: null };
  w.relay.relayFetch = async (url, init) => {
    const r = await real(url, init), text = Buffer.from(await r.arrayBuffer()), headers = Object.fromEntries(r.headers), of = String(url).split("/t/")[1].split("/").slice(1).join("/");
    let j = null; try { j = JSON.parse(text.toString("utf8")); } catch { j = null; }
    let asked = null; try { asked = JSON.parse(Buffer.from(init && init.body || "").toString("utf8")); } catch { asked = null; }
    if (j && of === "session" && Array.isArray(j.authors) && j.authors.length && j.authors[0].by) seen.by = j.authors[0].by;
    if (j && of === "passed/item" && j.ct) seen.items.set(asked.id, j);
    const out = lie && j ? lie(of, j, asked, r.status) : null;
    if (hold && of === "passed") await hold(asked);
    if (lost && of === "passed" && asked.put.length) { lost = false; throw new Error("the answer is lost on the way"); }
    delete headers["content-length"];
    return out ? new Response(Buffer.from(JSON.stringify(out)), { status: 200, headers }) : new Response(text.length && r.status !== 204 ? text : null, { status: r.status, headers });
  };
  /* A press beside a sync whose list the server gave before it, that list coming to Studio just before the press's own answer, or just after. */
  const change = { file, seen: Object.fromEntries(rows.map((r) => [r.key, r.fingerprint])) }, wrong = { card: flag.card, f: flag.f }, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  for (const first of ["the list", "the answer"]) {
    let has, free, listed = false; const held = new Promise((r) => { has = r; }), go = new Promise((r) => { free = r; });
    hold = async (asked) => {
      if (!asked.put.length && !asked.take.length && !listed) { listed = true; has(true); await Promise.race([go, wait(2500)]); }
      else if (asked.put.length && listed) { if (first === "the list") { free(); await wait(600); } else setTimeout(free, 600); }
    };
    good(await boris.ask("studio:pass-on", at, change), "the change passed on"); const late = await Promise.race([held, wait(15000)]), b = await boris.ask("studio:pass-on", at, wrong);
    /* Read from the record itself all the while: the next sync would mend what the late list undid. */
    const sent = () => JSON.parse(fs.readFileSync(path.join(at, "passed.json"), "utf8")).items.filter((x) => x.sent).length; let least = 9;
    for (let i = 0; i < 30; i++) { least = Math.min(least, sent()); await wait(50); }
    hold = null; await w.settle();
    check(late === true && b.ok === true && least === 2 && same(await mine(boris), { flags: ["with"], rows: rows.map(() => "with") }), "a list asked for before a press says nothing of that press, " + first + " coming first", [late, b, least, await mine(boris)]);
    /* All of it taken back, what a lost press left at the server included, so the second order begins as the first did. */
    const held2 = JSON.parse(fs.readFileSync(path.join(at, "passed.json"), "utf8")); good(await boris.ask("studio:pass-back", at, [...new Set(held2.items.concat(held2.list).map((x) => x.id))]), "taken back again");
    await w.settle();
  }
  lost = true;
  const unheard = await boris.ask("studio:pass-on", at, wrong); await w.settle();
  check(!lost && /did not answer/.test(unheard.error || "") && same((await mine(boris)).flags, ["with"]), "a press whose answer was lost is looked at again at once, and the row says the author has it", [unheard, await mine(boris)]);
  good(await boris.ask("studio:pass-back", at, JSON.parse(fs.readFileSync(path.join(at, "passed.json"), "utf8")).items.map((x) => x.id)), "taken back"); await w.settle();
  /* Two notes on one reply go as two items, and the server's own list has only the first of them. */
  await w.until(async () => { const l = await bea.library(); await bea.leavesLibrary(); return l.some((x) => /Lodz Claims/.test(x.text)); });
  await bea.loads("Lodz Claims"); await w.pass(60000); await bea.closes();
  await bea.page.evaluate((id) => { flagCard(id); flagNote(id, "The hours are wrong."); }, flag.card);
  await w.until(async () => { const b = good(await boris.ask("studio:proposals", at), "the review"); return b.flags.length === 1 && b.flags[0].f.length === 2; }, { within: 3 * HOUR });
  const both = good(await boris.ask("studio:proposals", at), "the review").flags[0]; let kept1 = "";
  lie = (of, j, asked) => { if (of !== "passed" || !Array.isArray(j.passed)) return null; if (asked.put.length > 1) kept1 = asked.put[1].id; return kept1 ? Object.assign({}, j, { passed: j.passed.filter((m) => m.id !== kept1) }) : null; };
  const some = await boris.ask("studio:pass-on", at, { card: both.card, f: both.f }); lie = null; await w.settle();
  check(!!kept1 && /Reports passed on: 1 of 2\./.test(some.error || "" ), "a press of two notes of which one arrived says how many went", [kept1, some, both.f]);
  good(await boris.ask("studio:pass-back", at, JSON.parse(fs.readFileSync(path.join(at, "passed.json"), "utf8")).items.map((x) => x.id)), "taken back"); await w.settle();
  /* Three presses at once, the server silent at the first: it is asked once, and all three say so. */
  let puts = 0; hold = async (asked) => { if (asked.put.length) { puts++; await wait(700); throw new Error("no answer"); } };
  const three = await Promise.all([change, wrong, change].map((x) => boris.ask("studio:pass-on", at, x))); const asked3 = puts; hold = null; await w.settle();
  check(asked3 === 1 && three.every((x) => /did not answer, so nothing was passed on/.test(x.error || "")), "presses waiting behind a server that does not answer fail with the first, and it is not asked for each", [asked3, three.map((x) => x.error)]);
  const reached = JSON.parse(fs.readFileSync(path.join(at, "passed.json"), "utf8")); good(await boris.ask("studio:pass-back", at, [...new Set(reached.items.concat(reached.list).map((x) => x.id))]), "taken back"); await w.settle();
  let lied = 0;
  lie = (of, j, asked) => { if (of !== "passed/item" || !j.ct || !seen.by) return null; const mark = { kind: "etiuda-passed-on", format: 1, catalog: A.catalog, base: { rev: 1, sha: "" }, flag: { card: flag.card, lang: "en", seen: "a".repeat(64), note: "Written by the server" }, to: "b".repeat(64) }; const ct = Pass.sealItem(mark, seen.by, asked.id); if (ct) lied++; return Object.assign({}, j, { ct }); };
  /* Another computer of the leader called a minute and a half ahead of this one. */
  const ahead = [...w.relay.R.stores.values()].filter((x) => x.get("authorsT")); ahead.forEach((x) => x.put("passedT", w.clock() + 90 * 1000));
  if (!ahead.length) throw new Error("no team's server has an author");
  const one = good(await boris.ask("studio:pass-on", at, { file, seen: Object.fromEntries(rows.map((r) => [r.key, r.fingerprint])) }), "the change passed on"), two = good(await boris.ask("studio:pass-on", at, { card: flag.card, f: flag.f }), "the flag passed on"), ids = one.ids.concat(two.ids);
  await w.until(async () => lied >= 2, { within: 2 * HOUR }); await w.settle();
  const forged = await author();
  check(lied >= 2 && !forged.files.length && !forged.flags.length, "an item the server wrote itself, sealed to the author but not signed by the leader, is never shown", [lied, forged]);
  lie = null;
  let r = await w.until(async () => { const x = await author(); return x.files.length === 1 && x.flags.length === 1; }, { within: 2 * HOUR });
  const has = await author();
  if (!r.ok) throw new Error("the author never had what was passed on: " + JSON.stringify(has));
  const open = good(await anna.ask("studio:proposal-open", A.dir, has.files[0].file), "the author's row");
  good(await anna.ask("studio:proposal-decide", A.dir, has.files[0].file, Object.fromEntries(open.changes.map((x) => [x.key, "accept"])), "Boris"), "the author's yes"); good(await anna.ask("studio:flag-keep", A.dir, { card: has.flags[0].card, f: has.flags[0].f }), "the author's no");
  /* One answer under the other's number, and one with the other's signature, all of it truly the author's. */
  let swapped = 0;
  lie = (of, j) => { const l = of === "passed" && Array.isArray(j.passed) ? j.passed.filter((m) => m.said) : []; if (l.length < 2) return of === "passed" && l.length ? Object.assign({}, j, { passed: j.passed.map((m) => { const x = Object.assign({}, m); delete x.said; delete x.sig; return x; }) }) : null;
    swapped++; return Object.assign({}, j, { passed: j.passed.map((m) => { const o = l.find((x) => x !== m); return m.said ? Object.assign({}, m, m.id === ids[0] ? { sig: o.sig } : { said: o.said, sig: o.sig }) : m; }) }); };
  await w.until(async () => swapped >= 2, { within: 4 * HOUR }); await w.settle();
  check(swapped >= 2 && same(await mine(boris), { flags: ["with"], rows: rows.map(() => "with") }), "an answer under another item's number, or with another's signature, says nothing to the leader", [swapped, await mine(boris)]);
  /* Answered between the leader's look and their taking back: the look here is the one from before the answer. */
  lie = (of, j, asked) => (of === "passed" && !asked.take.length && Array.isArray(j.passed) ? Object.assign({}, j, { passed: j.passed.map((m) => { const x = Object.assign({}, m); delete x.said; delete x.sig; return x; }) }) : null);
  const crossed = await boris.ask("studio:pass-back", at, one.ids);
  check(/already answered/.test(JSON.stringify(crossed)), "a taking back that crosses the author's answer takes nothing back and says they have answered", crossed);
  lie = null;
  r = await w.until(async () => same(await mine(boris), { flags: ["no"], rows: rows.map(() => "yes") }), { within: 2 * HOUR });
  check(r.ok, "the true answers stand once they are given as they were", await mine(boris));
  /* The leader's own signed items, given out once more after they were answered. */
  let again = 0;
  lie = (of, j, asked) => { if (of === "session" && Array.isArray(j.authors)) return Object.assign({}, j, { passed: ids.map((id) => ({ id, offer: seen.by.id, at: w.clock(), size: seen.items.get(id).ct.length })) });
    if (of === "passed/item" && asked && ids.includes(asked.id) && !asked.said) { again++; return seen.items.get(asked.id); } return null; };
  await w.until(async () => again >= 2, { within: 2 * HOUR }); await w.settle();
  const back = await author();
  check(again >= 2 && !back.files.length && !back.flags.length, "an item answered once is never put before the author again", [again, back]);
  return c;
};
legs.crossed = async () => {
  const c = await company("crossed"), { w, boris, anna, A } = c, second = await another(c);
  await accepted(c);
  const { shown } = await suggested(c, [boris, second]), one = await shown(boris), two = await shown(second), { author } = roadOf(c), real = w.relay.relayFetch.bind(w.relay), wrong = (x) => ({ card: x.flag.card, f: x.flag.f });
  /* What is passed on lands, and the server's word on it, then and at the look after, never comes. */
  let deaf = true; w.relay.relayFetch = async (url, init) => { const r = await real(url, init); if (deaf && /\/passed$/.test(String(url))) throw new Error("the answer is lost on the way"); return r; };
  const lost = await boris.ask("studio:pass-on", one.at, wrong(one)); await w.settle();
  const still = await boris.ask("studio:pass-on", one.at, wrong(one)); await w.settle(); deaf = false;
  const there = await second.ask("studio:pass-on", two.at, wrong(two)), its = JSON.parse(fs.readFileSync(path.join(two.at, "passed.json"), "utf8")).items.map((x) => x.id);
  good(await second.ask("studio:pass-back", two.at, its), "taken back on the second computer");
  good(await boris.ask("studio:pass-on", one.at, wrong(one)), "passed on again on the first"); w.relay.relayFetch = real;
  await w.until(async () => (await author()).flags.length === 1, { within: 2 * HOUR });
  const got = (await author()).flags[0]; good(await anna.ask("studio:flag-keep", A.dir, { card: got.card, f: got.f }), "the author's answer");
  /* Read from each one's record: the row itself goes once the agent's desk has heard. */
  const heard = () => [one.at, two.at].map((at) => { const v = JSON.parse(fs.readFileSync(path.join(at, "passed.json"), "utf8")); return [...new Set(v.items.concat(v.list || []).map((x) => x.said || ""))].join(); });
  await w.until(async () => same(heard(), ["no", "no"]), { within: 3 * HOUR });
  check([lost, still].every((x) => /did not answer/.test(x.error || "")) && there.ok === true && same(heard(), ["no", "no"]), "passed on with its answer lost, taken back on the other computer and passed on again: both computers hear what the author said", [lost, still, there, heard()]);
  return c;
};
legs.removed = async () => {
  const c = await company("removed"), { w, boris, anna, A } = c;
  await accepted(c);
  const { waits, shown } = await suggested(c, [boris]), { at, file, flag, rows } = await shown(boris), { author } = roadOf(c);
  good(await boris.ask("studio:pass-on", at, { file, seen: Object.fromEntries(rows.map((x) => [x.key, x.fingerprint])) }), "the change passed on");
  good(await boris.ask("studio:pass-on", at, { card: flag.card, f: flag.f }), "the flag passed on");
  let r = await w.until(async () => { const b = await author(); return b.files.length === 1 && b.flags.length === 1; }, { within: 2 * HOUR });
  if (!r.ok) throw new Error("what was passed on did not reach the author");
  const got = (await author()).flags[0], facts = good(await anna.ask("studio:row-facts", A.dir), "the row's facts");
  check(facts.ends === true, "the shell says that removing this catalog ends its offers", facts);
  /* No network, and the author stops sending within the minute: nothing went, so the answer is still theirs to undo. */
  w.down.relay = w.down.service = true;
  const early = good(await anna.ask("studio:flag-keep", A.dir, { card: got.card, f: got.f }), "the author's first no"), stop = await anna.ask("studio:offer-stop", (await offers(anna)).made.find((o) => !o.ended).offer), undo = await anna.ask("studio:answer-undo", A.dir, early.answer);
  w.down.relay = w.down.service = false; await w.settle();
  check(!!stop.error && undo.undone === true && (await author()).flags.length === 1, "a stop that fails leaves the author the Undo of what they answered just before it", [stop.error, undo, (await author()).flags.length]);
  good(await anna.ask("studio:flag-keep", A.dir, { card: got.card, f: got.f }), "the author's no");
  good(await anna.ask("studio:project-remove", A.dir), "the author's removal"); await w.settle();
  const items = () => JSON.parse(fs.readFileSync(path.join(at, "passed.json"), "utf8")).items.map((x) => [x.card ? "flag" : "change", x.said || "", x.back || ""]).sort();
  r = await w.until(async () => (await waits(boris)) === rows.length, { within: 4 * HOUR });
  check(r.ok && same(items(), [["change", "", "late"], ["flag", "no", ""]]), "decided within the last minute before the catalog was removed is heard, and what was not decided comes back to wait", [await waits(boris), items()]);
  return c;
};
legs.newkey = async () => {
  const c = await company("newkey"), { w, boris, ada } = c, second = await another(c);
  await accepted(c);
  const { waits, told, answers } = await suggested(c, [boris, second]);
  ada.offline = true;
  await answers(second);
  let r = await w.until(async () => (await waits(boris)) === 0, { within: 2 * HOUR });
  if (!r.ok) throw new Error("the answers did not reach the leader's other computer");
  await second.stop();
  await boris.replacesKey();
  for (let i = 0; i < 4; i++) { await w.pass(HOUR); await offers(boris); }
  check((await waits(boris)) === 0, "after the leader's own new key, what they put aside on a computer now gone waits for nobody again", await waits(boris));
  ada.offline = false;
  r = await w.until(async () => ((await told()).flag || {}).state === "answered", { within: 26 * HOUR });
  check(r.ok && (await told()).flag.outcome === "kept", "and an agent's desk that was away all that time still hears how its flag was answered", await told());
  return c;
};
legs.invited = async () => {
  const c = await company("invited"), { w, anna, boris, olga, A, B, ada } = c, his = await w.desk("boris"), waits = async () => (await offers(boris)).waiting;
  const page = async () => good(await anna.ask("studio:people-list", A.dir), "the people").invites;
  await his.press('[data-signin-act="own"]');
  const own = await w.until(async () => (await his.answersFrom()) === B.catalog);
  check(own.ok, "the invited leader's own desk is on the team they lead", await his.says());
  await anna.invites(A, "boris");
  const first = await waits(), x = first[0] || {};
  check(first.length === 1 && !!x.name && x.label === "Lodz Claims" && x.same === true && !x.closed && !x.owner && x.until > w.clock(), "the invited leader's Studio says who invites and to which team", first);
  good(await boris.ask("studio:invite-seen", x.id), "the bubble's Close");
  check((await waits())[0].closed === true, "closed, it stays in the list and is not said again", await waits());
  /* The read after the Decline lost, the notice goes all the same. */
  w.down.answer = /catalog\/offers$/;
  const no = good(await boris.ask("studio:invite-decline", x.id), "the Decline");
  w.down.answer = null;
  const told = await page();
  check(!no.waiting.length && !(await waits()).length && told.length === 1 && told[0].declined === true && !("elsewhere" in told[0]), "declined with one press, it is gone here and the inviter reads declined and nothing more", { no: no.waiting, told });
  await w.pass(HOUR); await anna.invites(A, "boris");
  const again = await waits();
  check(again.length === 1 && again[0].id !== x.id && !again[0].closed && !(await page())[0].declined, "invited again, it is said again, and the inviter's row is open", { again, page: await page() });
  good(await anna.ask("studio:person-invite-withdraw", A.dir, (await page())[0].invite), "the withdrawal");
  const late = await boris.ask("studio:invite-decline", again[0].id);
  check(!!late.error && /no longer open/.test(JSON.stringify(late)) && !(await offers(boris, false)).waiting.length, "one withdrawn meanwhile says it is no longer open, and its row goes", late);
  await w.pass(HOUR); await anna.invites(A, "boris");
  const third = await waits(), admin = await olga.adminPage();
  good(await olga.ask("studio:licence-lead-stop", admin.handles.boris, admin.licence), "the role taken away");
  const lost = await boris.ask("studio:offers", true);
  check(third.length === 1 && !(lost.waiting || []).length, "a team leader no more, the notice is gone at the next read", { third, lost });
  await his.pressesJoin();
  const there = await w.until(async () => (await his.answersFrom()) === A.catalog, { within: 3 * HOUR });
  check(there.ok, "their desk shows the invitation now, and its Join brings it to the new team", await his.says());
  await his.closes();
  await w.pass(26 * HOUR);
  await anna.publishes(A, "Words after the move");
  const reach = await w.until(async () => (await his.replies()).includes("Words after the move")), after = await olga.adminPage();
  check(reach.ok && (await his.answersFrom()) === A.catalog && (await anna.teamPage(A)).on.includes("boris"), "a day later it is there still, and what that team publishes reaches it", await his.says());
  check((await ada.answersFrom()) === B.catalog && !!after.teams[B.name] && !after.teams[B.name].lead, "the team left has no leader and keeps its people", { from: await ada.answersFrom(), team: after.teams[B.name] });
  return c;
};
legs.alone = async () => {
  const c = await company("alone"), { w, anna, boris, B } = c, own = c.A;
  const dir = good(await anna.ask("studio:new", "Quiet replies", [{ code: "en", label: "English" }]), "the catalog").dir, tag = good(await anna.ask("studio:tag-add", dir, "shelf", { en: "Openers" }), "the shelf").tags[0].id;
  const id = good(await anna.ask("studio:projects"), "the catalogs").projects.find((p) => p.dir === dir).id; c.A = { dir, tag, catalog: id, name: own.name, replies: [] };
  good(await anna.ask("studio:card-add", dir, tag, "Quiet line", "A quiet line."), "the reply");
  good(await anna.ask("studio:offer-make", dir, B.id), "the offer");
  good(await boris.ask("studio:offer-answer", (await offers(boris)).got[0].offer, "accept"), "the yes");
  await w.until(async () => (await offers(anna)) && (await row(c)).state === "on", { within: HOUR });
  const plan = good(await anna.ask("studio:publish-plan", dir), "the plan"), sent = good(await anna.ask("studio:publish", dir, { notes: "First." }), "the publish");
  check(plan.others.length === 1 && !plan.teams.length && sent.rev === 1 && sent.others.length === 1 && sent.others[0].state === "sent", "it is published to that team alone, and the answer says it has it", { plan: plan.others, sent: sent.others, folder: sent.folder });
  const r = await w.until(async () => ((await led(boris, c)) || {}).rev === 1);
  const after = good(await anna.ask("studio:projects"), "the catalogs").projects.find((p) => p.id === id);
  check(r.ok && !after.teams.length && !after.folder, "the leader's Studio has it, and the author's record names no team or folder of its own", { led: await led(boris, c), folder: after.folder, teams: after.teams });
  return c;
};

/* Each leg in a process of its own: the lab has one clock a process. */
const mine = Object.keys(legs).filter((n) => !ONLY.length || ONLY.includes(n));
if (mine.length > 1) for (const name of mine) {
  const r = spawnSync(process.execPath, [fileURLToPath(import.meta.url)], { env: Object.assign({}, process.env, { AUTHORED_ONLY: name }), encoding: "utf8", windowsHide: true, timeout: 20 * 60000 });
  process.stdout.write(String(r.stdout || "")); if (r.status !== 0) process.stderr.write(String(r.stderr || ""));
  const n = /RESULT: (?:FAIL (\d+) of |PASS of )(\d+)/.exec(String(r.stdout || ""));
  asserted += n ? Number(n[2]) : 1; failed += n ? Number(n[1] || 0) : 1;
}
else for (const [name, leg] of Object.entries(legs)) {
  if (!mine.includes(name)) continue;
  console.log("\n" + name);
  let c = null;
  try { c = await leg(); check(!c.w.foreign.length, "nothing outside the lab was reached", c.w.foreign); }
  catch (e) { check(false, "the leg runs to its end", String(e && e.stack || e)); }
  if (c) await c.w.done();
}
console.log("\n  RESULT: " + (failed ? "FAIL " + failed + " of " : "PASS of ") + asserted);
process.exit(Math.min(failed, 63));
