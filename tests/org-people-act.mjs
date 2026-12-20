/* THE PEOPLE LIST HANDS AN ACT THE PEOPLE CHOSEN AND NOBODY ELSE (ui/org-people.js).
 *
 *     node tests/org-people-act.mjs
 *
 * gate-kind: node
 *
 * The list's model has no page in it. A choice is kept by the person's id, so a search, a sort, new data and a person who is gone
 * must each leave the persons an act is handed exactly the ones chosen that the list still shows.
 *
 *   op1 after a search hides some of the chosen, the bar's persons are the chosen that are shown
 *   op2 select-all takes what the search and filter show, and nobody the search hid
 *   op3 a sort changes the order, never who: the same people, in the new order
 *   op4 new data with a person gone: that person is not handed over, and does not come back chosen when the data returns
 *   op5 a row's own act names that row alone unless it is one of several chosen
 */
import { createRequire } from "node:module";
import assert from "node:assert/strict";

const require = createRequire(import.meta.url);
const orgPeople = require("../ui/org-people.js");

const P = (n) => String(n).repeat(64), T = (n) => "t-" + String(n).repeat(16);
const row = (n, name, address, seat, teams) => ({ person: P(n), name, address, seat, proved: seat === "held" ? "2026-12-19" : null, teams });
const org = { as: "owner", you: P(1), owner: P(1), counts: { held: 6, of: 8 }, leaders: [P(1)], coadmins: [], transfer: null,
  teams: [{ team: T(1), name: "Returns", lead: P(1), since: 1764547200000, size: 3 }, { team: T(2), name: "Billing", lead: null, since: 1770000000000, size: 2 }] };
const people = [row(1, "Ada Alder", "ada@example.test", "held", []), row(2, "Bruno Birch", "bruno@example.test", "held", [T(1)]), row(3, "Celia Cedar", "celia@example.test", "held", [T(1), T(2)]),
  row(4, "Dąbek Dario", "dario@example.test", "held", [T(2)]), row(5, "Elif Elm", "elif@example.test", "lapsed", [T(1)]), row(6, "Greta Fir", "greta@example.test", "held", [])];

const M = orgPeople.Model();
const load = (over) => M.load(Object.assign({ org, people, scope: null, today: "2026-12-20" }, over));
const ids = (...n) => n.map(P);
const sorted = (a) => a.slice().sort();

load();
for (const n of [2, 3, 4, 5]) M.tick(P(n), "toggle");
assert.deepEqual(sorted(M.persons(null)), sorted(ids(2, 3, 4, 5)), "setup: four chosen");

/* op1 */
M.setQuery("b");                                  /* Bruno Birch, Dąbek Dario (the letter inside a word), Billing (Celia, Dario) */
const shown1 = M.shown();
const handed1 = M.persons(null);
assert.ok(handed1.length > 0 && handed1.length < 4, "a search hides some of the chosen");
assert.ok(handed1.every((id) => shown1.includes(id) && M.ticks.has(id)), "op1: only chosen people that are shown");
assert.equal(M.hiddenChosen(), 4 - handed1.length, "op1: the rest are counted as not shown");

/* op2 */
M.setQuery("dabek");                              /* Polish letters and case fold: Dąbek Dario alone */
M.tickAll();
assert.deepEqual(M.persons(null), ids(4), "op2: select-all takes what the search shows");
M.setQuery("");
assert.ok(!M.persons(null).includes(P(2)), "op2: a person the choice was replaced of is not handed over");

/* op3 */
M.ticks = new Set(ids(2, 3, 4, 5)); M.view = null;
const before = sorted(M.persons(null));
M.setSort("name"); M.setSort("name");             /* descending */
const after = M.persons(null);
assert.deepEqual(sorted(after), before, "op3: a sort does not change who");
const order = M.shown(); assert.deepEqual(after, order.filter((id) => M.ticks.has(id)), "op3: handed in the order shown");
M.setSort("name"); M.setSort("last");

/* op4 */
const fewer = people.filter((p) => p.person !== P(3));
load({ people: fewer });
assert.ok(!M.persons(null).includes(P(3)) && !M.ticks.has(P(3)), "op4: a person gone leaves the choice");
assert.deepEqual(sorted(M.persons(null)), sorted(ids(2, 4, 5)), "op4: the rest stay chosen");
load({ people });                                 /* the data returns with the person */
assert.ok(!M.persons(null).includes(P(3)), "op4: nobody comes back chosen by returning");

/* op5 */
M.ticks = new Set(ids(2, 4)); M.view = null;
assert.deepEqual(M.persons(P(5)), ids(5), "op5: a row not chosen acts alone");
assert.deepEqual(sorted(M.persons(P(2))), sorted(ids(2, 4)), "op5: a row that is chosen acts with the chosen");

console.log("org-people-act: 5 checks passed");
