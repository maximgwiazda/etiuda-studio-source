/* THE TOUR'S STEP COUNT, AS THE SHELL KEEPS IT.
 *
 *     node tests/tour-words.mjs
 *
 * gate-kind: node
 *
 *   tw4  every string the tour can show (each step's title and body, the variants step 1, 2 and 23 take, the step back, the note over an
 *        open import, the invitation and the two buttons it adds) is published by the tour and has a Polish pair in ui/lang.js
 *   tw3  the shell refuses a stored step past the last one, so its ceiling is the number of steps.
 *
 * Plants run in a scratch copy (tests/plant-copy.mjs), each child running one leg (TOUR_WORDS_ONLY).
 * ETIUDA_PLANTS=off skips that phase and counts each plant skipped.
 *
 * Node only, no window, no Electron. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";
import { copyPlants } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const EXPECTED = 4;
const SELF = fileURLToPath(import.meta.url);
const ONLY = process.env.TOUR_WORDS_ONLY || "";
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
let skipped = 0;
function skip(line) {
  skipped++;
  process.stdout.write("  SKIP  " + line + "\n");
}

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
const want = (id) => !ONLY || ONLY === id;

const home = loadPage({ uiLang: "en" });
const tour = home.page.__get("TOUR");

if (want("tw3")) {
  const shell = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const n = /const TOUR_STEPS = (\d+);/.exec(shell);
  const ceiling = n ? Number(n[1]) : null;
  check(ceiling === tour.length && tour.length === 31,
    "tw3 the shell's resume ceiling is the number of steps: TOUR_STEPS " + ceiling + ", steps " + tour.length);
}

if (want("tw4")) {
  /* The strings the tour publishes (ui/tour.js STUDIO_TOUR), read against the table as text; a step's own words are read out of the steps. */
  const published = home.sandbox.STUDIO_TOUR || { strings: [] };
  const src = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  const pairs = new Map();
  for (let m, re = /"((?:[^"\\]|\\.)*)":\s*\n?\s*"((?:[^"\\]|\\.)*)"/g; (m = re.exec(src));) pairs.set(JSON.parse('"' + m[1] + '"'), JSON.parse('"' + m[2] + '"'));
  const asked = Array.from(new Set(published.strings.concat(tour.map((x) => x.title), tour.map((x) => x.body))));
  const lost = asked.filter((x) => !pairs.has(x) || !String(pairs.get(x)).trim());
  /* The words the steps show must be among those published, so that a sentence a step shows but the list leaves out is found too. */
  const unlisted = tour.map((x) => x.title).concat(tour.map((x) => x.body)).filter((x) => published.strings.indexOf(x) < 0);
  check(asked.length >= 62 && lost.length === 0 && unlisted.length === 0,
    "tw4 every one of the " + asked.length + " strings the tour can show has a Polish pair: without " + JSON.stringify(lost.map((x) => x.slice(0, 50))) + ", unlisted " + JSON.stringify(unlisted.map((x) => x.slice(0, 50))));
}

if (!ONLY) {
  copyPlants({
    root: ROOT, self: SELF, label: "tour-words", onlyVar: "TOUR_WORDS_ONLY", check, skip,
    plants: [
      { mark: "f10-count", leg: "tw3", rel: "shell/main.js",
        line: "const TOUR_STEPS = 32;" },
    ],
  });
}

process.stdout.write("tour-words  " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)"
  + (PLANTS_OFF ? " (ETIUDA_PLANTS=off)" : "") + "\n");
process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
if (!ONLY && asserted + skipped !== EXPECTED) {
  process.stdout.write("tour-words  expected " + EXPECTED + " assertions, ran " + (asserted + skipped) + "\n");
  failed++;
}
process.exit(failed ? 1 : 0);
