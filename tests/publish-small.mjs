/* THE PUBLISH WINDOW'S SMALL MENDS, and the number a person's computer carries where the person is listed once for each.
 *
 *     node tests/publish-small.mjs
 *
 * gate-kind: node
 *
 *   ps1 the window keeps its three columns from 1100 px wide, as Studio's other wide rules do, and nothing of the map stands in its
 *       foot (the key with the map's folder box is gone)
 *   ps2 the relay's name shown on its own is the label's word: "Etiuda's servers", in Polish "Serwery Etiudy" with its capital
 *   ps3 the strip's labels: a label shows only where it fits whole, and no label's room runs past a tick that crosses its row (row 0
 *       ends before the next label's tick, row 1 before the next row-1 tick), over a seeded spread of widths; one that fits nowhere
 *       is left out, its tick kept short in row 0; a long label goes below, whole, past the next one's short tick
 *   ps4 a person listed once for each computer: the computers are numbered in the roster's order by the person their certificate
 *       names, never by the name shown, so two people of one name are not numbered and one person's are, around another's between
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
let asserted = 0, failed = 0;
function check(cond, msg) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + msg + "\n");
  else { failed++; process.stdout.write("  FAIL " + msg + "\n"); }
}

const html = read("ui/index.html"), app = read("ui/app.js");
check(/@media \(max-width:1099px\)\{\s*\.pwc-cols\{grid-template-columns:repeat\(2,/.test(html) && !/@media \(max-width:1100px\)\{\s*\.pwc-cols/.test(html),
  "ps1 the press's two-column rule starts below 1100 px, so 1100 keeps the third column");
check(!/pwc-mini/.test(html) && !/pwc-mini/.test(app), "ps1 no key of the map stands in the press's foot");

const en = loadPage({ uiLang: "en" }).page, pl = loadPage({ uiLang: "pl" }).page;
const said = (page) => { try { return page.__get("relayName")(); } catch (e) { return "(" + e.message + ")"; } };
check(said(en) === "Etiuda's servers" && said(pl) === "Serwery Etiudy", "ps2 the relay's name on its own: " + JSON.stringify([said(en), said(pl)]));

const rowsOf = (() => { try { return en.__get("stripRows"); } catch (_) { return null; } })();
if (typeof rowsOf !== "function") check(false, "ps3 stripRows is the strip's one rule for its labels");
else {
  let seed = 7, bad = [];
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let c = 0; c < 400 && bad.length < 3; c++) {
    const n = 2 + Math.floor(rnd() * 30), lefts = [], wide = [];
    let x = 0;
    for (let i = 0; i < n; i++) { lefts.push(Math.round(x)); x += 12 + rnd() * 70; wide.push(Math.round(20 + rnd() * 80)); }
    const end = Math.round(x + rnd() * 40), plan = rowsOf(lefts, wide, end, 5), at = (j) => (j < n ? lefts[j] : end);
    plan.forEach((p, i) => {
      let j = i + 1;
      if (p.row === 1) while (j < n && plan[j].row !== 1) j++;
      if (lefts[i] + p.room + 5 > at(j)) bad.push({ c, i, row: p.row, right: lefts[i] + p.room, tick: at(j) });
      if (typeof p.shown !== "boolean" || (p.shown && p.room < wide[i]) || (!p.shown && p.row !== 0)) bad.push({ c, i, shown: p.shown, room: p.room, wide: wide[i], row: p.row });
    });
  }
  check(!bad.length, "ps3 a label shows only whole, and no label's room passes a tick in its row, 400 seeded strips" + (bad.length ? ": " + JSON.stringify(bad) : ""));
  const none = rowsOf([0, 20, 40], [80, 80, 10], 60, 5).map((p) => p.shown);
  check(JSON.stringify(none) === "[false,false,true]", "ps3 labels that fit nowhere are left out, and the one that fits shows: " + JSON.stringify(none));
  /* two groups 46 px apart, the first label 60 px: whole in row 1, never laid over the second's tick in row 0 */
  const two = rowsOf([0, 46, 92], [60, 30, 30], 140, 5);
  check(two[0].row === 1 && two[0].shown && two[0].room >= 60 && two[1].row === 0 && two[1].shown, "ps3 a long label goes below, whole, past the next one's short tick: " + JSON.stringify(two));
}

const nth = (() => { try { return en.__get("computerNumbers"); } catch (_) { return null; } })();
if (typeof nth !== "function") check(false, "ps4 computerNumbers numbers a person's computers");
else {
  const got = nth([{ id: "k-1", person: "p-ann" }, { id: "k-2", person: "p-jan-a" }, { id: "k-3", person: "p-ann" }, { id: "k-4", person: "p-jan-b" }, { id: "k-5", person: "" }, { id: "k-6", person: "" }]);
  const as = Object.fromEntries([...got.entries()]);
  check(JSON.stringify(as) === JSON.stringify({ "k-1": 1, "k-3": 2 }),
    "ps4 one person's two computers are 1 and 2 in the roster's order; two people of one name, and computers whose person is not known, are not numbered: " + JSON.stringify(as));
}

process.stdout.write("publish-small  " + asserted + " assertion(s), " + failed + " failure(s)\n");
process.exit(failed ? 1 : 0);
