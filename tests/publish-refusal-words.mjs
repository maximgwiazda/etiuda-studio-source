/* THE PUBLISHING REFUSAL FOR A CATALOG ON NO TEAM OPENS WITH ITS OUTCOME (the copywriter, 2026-11-29).
 *
 *     node tests/publish-refusal-words.mjs
 *
 * A catalog on no team is driven through the four acts that refuse it by the one sentence: Publish, Seal, the statistics span and the
 * statistics workbook. Each says "Nothing was published: this catalog is on no team yet. Put it on a team, or make a team first."
 * (was "This catalog is on no team, so it publishes nowhere yet. Put it on a team, or make one first."), and the page's translation table
 * holds its Polish. The page's own line, the state's wording on a catalog's Team page, keeps the old sentence, so its entry stays.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { clearScratch, dropScratch } from "./scratch.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "publish-refusal-words");
const EXPECTED = 4;
const NEW = "Nothing was published: this catalog is on no team yet. Put it on a team, or make a team first.";
const OLD = "This catalog is on no team, so it publishes nowhere yet. Put it on a team, or make one first.";
// MOVED (wording): const NEW_PL = "Nic nie opublikowano: ten katalog nie należy jeszcze do żadnego zespołu. Wystarczy dodać go do zespołu albo najpierw utworzyć zespół.";
const NEW_PL = "Nic nie opublikowano: ten katalog nie należy jeszcze do żadnego zespołu. Można dodać go do zespołu albo najpierw utworzyć zespół.";

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}

clearScratch(SCRATCH);
const S = await import("../src/studio.mjs");
const root = path.join(SCRATCH, "projects");
fs.mkdirSync(root, { recursive: true });
const a = await S.newProject(root, "Quay desk", [{ code: "en", name: "English" }]);
const said = async (f) => { try { await f(); return "no refusal"; } catch (e) { return String(e && e.message || e); } };
const acts = {
  publish: () => S.publishProject(a.dir, {}),
  seal: () => S.setTeamSealed(a.dir, true, {}),
  span: () => S.setStatsSpan(a.dir, "30d", {}),
  workbook: () => S.exportStatsBook(a.dir, path.join(SCRATCH, "stats.xlsx"), {}, {}),
};
const got = {};
for (const k of Object.keys(acts)) got[k] = await said(acts[k]);
check(got.publish === NEW && got.seal === NEW, "pr1 Publish and Seal on a catalog on no team refuse in the outcome-first sentence (was: This catalog is on no team, so it publishes nowhere yet): " + JSON.stringify([got.publish, got.seal]));
check(got.span === NEW && got.workbook === NEW, "pr2 the statistics span and the statistics workbook refuse in the same sentence: " + JSON.stringify([got.span, got.workbook]));
const lang = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
check(lang.includes('"' + NEW + '": "' + NEW_PL + '"'), "pr3 the page's table holds the Polish of the new sentence");
check(lang.includes('"' + OLD + '": ') && fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8").includes('T("' + OLD + '")') && !fs.readFileSync(path.join(ROOT, "src", "studio.mjs"), "utf8").includes(OLD),
  "pr4 the Team page's own line keeps the old sentence and its Polish, and no refusal in the shell's module says it any more");
dropScratch(SCRATCH, "publish-refusal-words");
process.stdout.write("#counts checks=" + asserted + " failed=" + failed + " expected=" + EXPECTED + "\n");
if (asserted !== EXPECTED) { process.stderr.write("SUITE DID NOT COMPLETE: " + asserted + " of " + EXPECTED + " checks ran\n"); process.exit(78); }
process.stdout.write("\npublish-refusal-words  " + asserted + " assertion(s), " + failed + " failure(s)\n");
process.exit(failed ? 1 : 0);
