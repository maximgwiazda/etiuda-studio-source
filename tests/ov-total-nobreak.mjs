/* Overview band totals keep each label and its number together with a no-break space.
 *
 *     node tests/ov-total-nobreak.mjs
 */
import { loadPage } from "./page-stand-in.mjs";

let asserted = 0, failed = 0;
function check(cond, msg) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + msg + "\n");
  else { failed++; process.stdout.write("  FAIL " + msg + "\n"); }
}

const NB = "\u00a0";

function checkTotals(lang, uiLang) {
  const { page, doc } = loadPage({ uiLang });
  const { S, paintMain } = page;
  S.screen = "projects";
  S.home = "overview";
  S.projects = [
    { dir: "C:/work/a", name: "A", cards: 4, editions: 2 },
    { dir: "C:/work/b", name: "B", cards: 3, editions: 1 },
  ];
  S.teams = [{ id: "t1", name: "Team", teammates: [{ id: "m1" }, { id: "m2" }] }];
  paintMain();
  const html = doc.querySelector("#main").innerHTML;
  const keys = ["catalogs", "cards", "editions", "teammates"];
  for (const k of keys) {
    const re = new RegExp("([^\\s])" + NB + '<span data-total="' + k + '">\\d+</span>');
    const bad = new RegExp(' <span data-total="' + k + '">\\d+</span>');
    check(re.test(html) && !bad.test(html),
      lang + " " + k + " joins label and number with a no-break space");
  }
}

checkTotals("en", "en");
checkTotals("pl", "pl");

process.stdout.write("ov-total-nobreak  " + asserted + " assertion(s), " + failed + " failure(s)\n");
process.exit(failed ? 1 : 0);
