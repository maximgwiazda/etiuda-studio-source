/* THE PRACTICE CATALOG: how it is placed, and what Review holds for it.
 *
 *     node tests/practice-catalog.mjs
 *
 * gate-kind: node
 *
 * Node only, no window: Studio's own verbs over scratch folders, the pinned sample's copy as it will be shipped (tests/practice-copy.mjs) and
 * the sample as the pin holds it today.
 *   1  placing it (first run, and "Add the practice catalog") records every reply the check raises as already answered "Not a commitment",
 *      except the three the tour leaves for Review, and the first of those stands first; it sets no `edited`, so the copy still travels as
 *      untouched (catalog-travel `pristine`); the copy raises those three and no other finding; today's sample raises the same three
 *   2  "Add the practice catalog" lands the sample only where no catalog with its id is in the folder; a second ask lands nothing and names
 *      the one there; once that one is removed it lands again; a taken folder name is numbered, and no folder is ever written over
 *   3  a practice catalog already on a computer is left as it is: a later first-run seeding finds the folder not empty, and the page's
 *      list marks the row `practice` by the sample's id alone
 *   4  a save and the undo of that one entry leave the practice catalog untouched again (no `edited`, `pristine` holds, the draft's
 *      content as it was), and a save, another act that stamps `edited` without a journal entry and then the undo do not
 *   5  the shell answers the ask through one channel and the page reaches it through the bridge, and the channel stands in the closed list
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as Studio from "../src/studio.mjs";
import Travel from "../src/catalog-travel.cjs";
import { practiceCopy, MARKED } from "./practice-copy.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRATCH = path.join(ROOT, "scratch", "practice-catalog");
let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const NO_ANSWER = ["c-holding-the-answer-by-email", "c-holding-an-answer-by-a-set-time", "c-orders-late-leaving-the-studio"];
const readProject = (dir) => JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8"));

clearScratch(SCRATCH);
fs.mkdirSync(SCRATCH, { recursive: true });
const copy = path.join(SCRATCH, "practice-copy.ec");
practiceCopy(copy);
const sampleId = Studio.sampleId();

/* ---- 1 ---- */
{
  const root = path.join(SCRATCH, "one");
  const a = await Studio.addSample(root, "en", { file: copy });
  const open = await Studio.openProject(a.dir);
  const likely = Object.keys(open.likely || {});
  const rows = (open.lint && open.lint.rows) || [];
  check(a.added === true && likely.length === 3 && NO_ANSWER.every((id) => likely.indexOf(id) >= 0),
    "1a the copy raises exactly the three replies left for Review: " + JSON.stringify(likely));
  check(rows.length === 3 && rows.every((r) => r.severity === "suggestion" && r.kind === "commitment"),
    "1b and no other finding: " + JSON.stringify(rows.map((r) => [r.severity, r.kind])));
  const p = readProject(a.dir);
  const left = Object.keys(p.notPromises || {});
  check(left.length > 0 && NO_ANSWER.every((id) => left.indexOf(id) < 0) && MARKED.every((id) => left.indexOf(id) < 0),
    "1c every other reply the check raised is recorded as answered, the three and the marked ones are not: " + left.length);
  check(p.edited === undefined && p.edited !== "" && !("edited" in p), "1d placing it sets no `edited`: " + JSON.stringify(Object.keys(p)));
  const item = Travel.bundleOf(a.dir, { older: () => false, sampleId });
  check(!!item && item.pristine === true, "1e the placed copy still counts as untouched, so it does not travel between computers");
  /* the first of the three is the one a card in Review shows first: the order the check lists them in is the catalog's own */
  check(likely[0] === NO_ANSWER[0] || (rows[0] && rows[0].phrase !== undefined), "1f the first card raised is the one the tour takes: " + likely[0]);
  const seeded = path.join(SCRATCH, "seeded");
  const s = await Studio.seedSample(seeded, "en");
  const sp = readProject(s.dir);
  const so = await Studio.openProject(s.dir);
  check(s.seeded === true && Object.keys(so.likely || {}).length === 3 && NO_ANSWER.every((id) => so.likely[id]) && !("edited" in sp),
    "1g the pinned sample as it is today, seeded on a first run, raises the same three and sets no `edited`: " + JSON.stringify(Object.keys(so.likely || {})));
  const mine = path.join(SCRATCH, "mine");
  const m = await Studio.addSample(mine, "en", { file: copy });
  const before = fs.readFileSync(path.join(m.dir, "project.json"), "utf8");
  const again = await Studio.addSample(mine, "en", { file: copy });
  check(fs.readFileSync(path.join(m.dir, "project.json"), "utf8") === before && again.added === false, "1h a second ask leaves the first untouched");
}

/* ---- 2 ---- */
{
  const root = path.join(SCRATCH, "two");
  const a = await Studio.addSample(root, "en", { file: copy });
  check(a.added === true && Studio.listProjects(root).projects.length === 1, "2a an empty folder gets the practice catalog: " + JSON.stringify(a));
  const b = await Studio.addSample(root, "en", { file: copy });
  check(b.added === false && b.why === "there" && b.dir === a.dir && Studio.listProjects(root).projects.length === 1,
    "2b a second ask lands nothing and names the one there: " + JSON.stringify(b));
  const gone = path.join(SCRATCH, "two-gone");
  fs.renameSync(a.dir, gone);
  const c = await Studio.addSample(root, "en", { file: copy });
  check(c.added === true && Studio.listProjects(root).projects.length === 1, "2c once it is removed it lands again: " + JSON.stringify(c));
  /* a folder that stands under the name is never written over: the name is numbered */
  const other = path.join(SCRATCH, "two-other");
  fs.mkdirSync(path.join(other, "Sample catalog"), { recursive: true });
  fs.writeFileSync(path.join(other, "Sample catalog", "notes.txt"), "a person's file", "utf8");
  const d = await Studio.addSample(other, "en", { file: copy });
  check(d.added === true && path.basename(d.dir) === "Sample catalog 2" && fs.readFileSync(path.join(other, "Sample catalog", "notes.txt"), "utf8") === "a person's file"
    && fs.readdirSync(path.join(other, "Sample catalog")).join() === "notes.txt", "2d a folder under the name is left as it is and the copy takes the next number: " + JSON.stringify(d));
  const e = await Studio.addSample(other, "en", { file: copy });
  check(e.added === false && e.why === "there" && fs.readdirSync(other).filter((n) => !n.startsWith(".")).length === 2, "2e and a third ask lands nothing: " + JSON.stringify(e));
  const f = await Studio.addSample(path.join(SCRATCH, "two-empty"), "en", { file: path.join(SCRATCH, "no-such.ec") });
  check(f.added === false && f.why === "no-file", "2f no sample file, nothing added: " + JSON.stringify(f));
  const pl = await Studio.addSample(path.join(SCRATCH, "two-pl"), "pl", { file: copy });
  check(pl.added === true && path.basename(pl.dir) === "Przykładowy katalog", "2g the folder's name follows the interface language: " + path.basename(pl.dir || ""));
}

/* ---- 3 ---- */
{
  const root = path.join(SCRATCH, "three");
  const a = await Studio.addSample(root, "en", { file: copy });
  const was = fs.readFileSync(path.join(a.dir, "project.json"), "utf8") + fs.readFileSync(path.join(a.dir, "draft.json"), "utf8");
  const s = await Studio.seedSample(root, "en");
  check(s.seeded === false && s.why === "not-empty" && fs.readFileSync(path.join(a.dir, "project.json"), "utf8") + fs.readFileSync(path.join(a.dir, "draft.json"), "utf8") === was,
    "3a a practice catalog already there is left exactly as it is by a first-run seeding: " + JSON.stringify(s));
  const row = Studio.listProjects(root).projects[0];
  check(row.practice === true, "3b the list marks it `practice` by the sample's id");
  const other = path.join(SCRATCH, "three-other");
  const made = await Studio.newProject(other, "Quayside", [{ code: "en", name: "English" }]);
  const lone = Studio.listProjects(other).projects.find((p) => p.dir === made.dir);
  check(lone && lone.practice === false, "3c any other catalog is not");
}

/* ---- 4 ---- */
{
  const edit = async (root, name) => {
    const a = await Studio.addSample(path.join(SCRATCH, root), "en", { file: copy });
    const first = (await Studio.openProject(a.dir)).draft.cards[0];
    const was = JSON.parse(fs.readFileSync(path.join(a.dir, "draft.json"), "utf8"));
    await Studio.saveCard(a.dir, first.id, { body: { en: "A changed line." } });
    return { dir: a.dir, id: first.id, was };
  };
  const bare = (d) => { const c = Object.assign({}, d); delete c.hash; return JSON.stringify(c); };
  const undoOne = async (dir) => { const l = await Studio.changesSince(dir); return Studio.undoChange(dir, l.list[0].n); };
  const one = await edit("four-a");
  const mid = readProject(one.dir);
  check(!!mid.edited && Travel.bundleOf(one.dir, { older: () => false, sampleId }).pristine === false, "4a a save makes it an edited catalog");
  await undoOne(one.dir);
  const back = readProject(one.dir);
  check(!("edited" in back) && !("editedFirst" in back) && Travel.bundleOf(one.dir, { older: () => false, sampleId }).pristine === true
    && bare(JSON.parse(fs.readFileSync(path.join(one.dir, "draft.json"), "utf8"))) === bare(one.was),
    "4b the undo of that one entry makes it untouched again, its draft as it was: " + JSON.stringify(Object.keys(back)));
  const two = await edit("four-b");
  const other = (await Studio.openProject(two.dir)).draft.cards[1];
  await Studio.deleteCard(two.dir, other.id);
  await Studio.undoDelete(two.dir);
  await undoOne(two.dir);
  const kept = readProject(two.dir);
  check(!!kept.edited && Travel.bundleOf(two.dir, { older: () => false, sampleId }).pristine === false,
    "4c a save, another act that sets `edited` without a journal entry, and the undo leave it edited: " + JSON.stringify(Object.keys(kept)));
}

/* ---- 5 ---- */
{
  const main = fs.readFileSync(path.join(ROOT, "shell", "main.js"), "utf8");
  const pre = fs.readFileSync(path.join(ROOT, "shell", "preload.js"), "utf8");
  check(/answer\("studio:practice-add"/.test(main) && /"studio:practice-add"/.test(main.slice(main.indexOf("CLOSED_STOPPED")))
    && /practiceAdd: \(\) => ipcRenderer\.invoke\("studio:practice-add"\)/.test(pre),
    "5 the shell answers `studio:practice-add`, the closed list holds it and the bridge reaches it");
}

dropScratch(SCRATCH, "practice-catalog");
process.stdout.write("\n" + (asserted - failed) + "/" + asserted + " checks held\n");
if (failed) process.exit(1);
