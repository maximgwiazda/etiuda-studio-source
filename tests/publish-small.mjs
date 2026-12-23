/* TWO SMALL MENDS OF WHAT PUBLISHING SAYS: the servers' name on its own, and the number a person's computer carries where the person is
 * listed once for each.
 *
 *     node tests/publish-small.mjs
 *
 * gate-kind: node
 *
 *   ps2 the relay's name shown on its own is the label's word: "Etiuda's servers", in Polish "Serwery Etiudy" with its capital
 *   ps4 a person listed once for each computer: the computers are numbered in the roster's order by the person their certificate
 *       names, never by the name shown, so two people of one name are not numbered and one person's are, around another's between
 */
import { loadPage } from "./page-stand-in.mjs";

let asserted = 0, failed = 0;
function check(cond, msg) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + msg + "\n");
  else { failed++; process.stdout.write("  FAIL " + msg + "\n"); }
}

const en = loadPage({ uiLang: "en" }).page, pl = loadPage({ uiLang: "pl" }).page;
const said = (page) => { try { return page.__get("relayName")(); } catch (e) { return "(" + e.message + ")"; } };
check(said(en) === "Etiuda's servers" && said(pl) === "Serwery Etiudy", "ps2 the relay's name on its own: " + JSON.stringify([said(en), said(pl)]));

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
