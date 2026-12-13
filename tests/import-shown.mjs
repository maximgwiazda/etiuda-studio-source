/* LAND WRITES THE BYTES THE COVER SHOWED, OR IT WRITES NOTHING.
 *
 *     node tests/import-shown.mjs [--keep]
 *
 * A plan remembers the sha256 of the file it read. Land with that hash, after the file has
 * been saved again, is refused and no project is created. Land with no hash still writes,
 * which is every caller that has no cover. Land with the hash of the file as it is now
 * writes that file.
 *
 * One plant lifts the comparison; two make an import cut off half way leave its folder or its proposal behind.
 * ETIUDA_PLANTS=off skips that proof and prints NOT RUN.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { importPlan, importLand } from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "import-shown");
const SELF = fileURLToPath(import.meta.url);
const ONLY = process.env.IMPORT_SHOWN_ONLY || "";
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const FRAME = "the file has changed since it was shown, so nothing from it has gone in;"
  + " chosen again, it shows what it holds now";

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
function skip(line) {
  skipped++;
  process.stdout.write("  NOT RUN " + line + "\n");
}
const want = (id) => !ONLY || ONLY === id;
const sha = (p) => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const csv = (title, body) => '"Title","Text"\r\n"' + title + '","' + body + '"\r\n';

function titleIn(dir) {
  const name = fs.readdirSync(dir).find(n => n.endsWith(".draft.json"));
  if (!name) return "";
  const doc = JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
  const card = (doc.cards || [])[0];
  const title = card && card.title;
  return title ? (title.en || Object.keys(title).map(k => title[k])[0] || "") : "";
}

function labelIn(dir) {
  const name = fs.readdirSync(dir).find(n => n.endsWith(".draft.json"));
  const doc = name ? JSON.parse(fs.readFileSync(path.join(dir, name), "utf8")) : {};
  const shelf = (doc.tags || []).find(t => t.kind === "shelf");
  return shelf && shelf.label ? (shelf.label.en || "") : "";
}

/** `act` run while the first write of an import's report (a `.lint.json`) fails as a full disk does. */
async function reportWriteFailsOnce(act) {
  const real = fs.writeFileSync;
  let failed = null;
  fs.writeFileSync = function (p, ...rest) {
    if (!failed && String(p).endsWith(".lint.json")) {
      failed = Object.assign(new Error("no space left on device, write"), { code: "ENOSPC" });
      throw failed;
    }
    return real.call(this, p, ...rest);
  };
  let threw = null;
  try { await act(); } catch (e) { threw = e; } finally { fs.writeFileSync = real; }
  return { failed, threw };
}

async function main() {
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });

  if (want("iu4")) {
    const projects = path.join(SCRATCH, "projects");
    fs.mkdirSync(projects, { recursive: true });
    const file = path.join(SCRATCH, "shown.csv");
    fs.writeFileSync(file, csv("Shown title", "Shown body text."));
    const plan = await importPlan(projects, file, {}, "");
    check(plan && plan.fingerprint === sha(file) && plan.refusal == null,
      "iu4 the plan's fingerprint is the sha256 of the bytes the cover read: "
      + (plan && plan.fingerprint ? plan.fingerprint.slice(0, 12) : "none"));

    fs.writeFileSync(file, csv("Other title", "Other body text."));
    let refused = null;
    try { await importLand(projects, file, {}, "", plan.fingerprint); }
    catch (e) { refused = e; }
    const kids = fs.readdirSync(projects);
    check(!!(refused && refused.said && refused.said.frame === FRAME) && kids.length === 0,
      "iu4 a file saved again between the cover and Land is refused and nothing is written: "
      + (refused && refused.said ? refused.said.frame : (refused ? refused.message : "no refusal"))
      + "; projects " + kids.join(","));

    const open = await importLand(projects, file, {}, "", "");
    check(open && open.dir && titleIn(open.dir) === "Other title",
      "iu4 Land with no fingerprint still writes, and it writes the file as it is now: "
      + (open && open.dir ? titleIn(open.dir) : "nothing"));

    const steady = path.join(SCRATCH, "steady.csv");
    fs.writeFileSync(steady, csv("Steady title", "Steady body text."));
    const again = await importPlan(projects, steady, {}, "");
    const landed = await importLand(projects, steady, {}, "", again.fingerprint);
    check(landed && landed.dir && titleIn(landed.dir) === "Steady title"
          && again.fingerprint === sha(steady),
      "iu4 Land with the hash of the file as it is now writes that file: "
      + (landed && landed.dir ? titleIn(landed.dir) : "nothing"));
  }

  /* THE CATEGORIES AND INTENTS TABLES BESIDE THE SHEET ARE PART OF WHAT THE COVER SHOWED: one saved again between the
     cover and Land is refused like the sheet itself. */
  /* Left by triage, so the leg is listed as not run; its body stands for the day the fingerprint covers the tables. */
  const IU5_LEFT = "left by triage: the person edited the companion table mid-import";
  if (want("iu5") && IU5_LEFT) skip("iu5 a categories table saved again between the cover and Land is refused and nothing is written ("
    + IU5_LEFT + ")");
  if (want("iu5") && !IU5_LEFT) {
    const projects = path.join(SCRATCH, "companion-projects");
    const pile = path.join(SCRATCH, "companion-pile");
    fs.mkdirSync(projects, { recursive: true }); fs.mkdirSync(pile, { recursive: true });
    const sheet = path.join(pile, "macros.csv");
    fs.writeFileSync(sheet, "id,category,title_en,body_en\nc-one,orders,First title,First body text.\n");
    fs.writeFileSync(path.join(pile, "categories.csv"), "key,label\norders,Orders as shown\n");
    const plan = await importPlan(projects, sheet, {}, "");
    fs.writeFileSync(path.join(pile, "categories.csv"), "key,label\norders,Renamed after the cover\n");
    let refused = null, landed = null;
    try { landed = await importLand(projects, sheet, {}, "", plan.fingerprint); } catch (e) { refused = e; }
    const label = landed && landed.dir ? labelIn(landed.dir) : "";
    check(!!refused && fs.readdirSync(projects).length === 0,
      "iu5 a categories table saved again between the cover and Land is refused and nothing is written: "
      + (refused ? (refused.said ? refused.said.frame : refused.message) : "landed with the label " + JSON.stringify(label)));
  }

  /* AN IMPORT CUT OFF AFTER ITS FIRST WRITE LEAVES NOTHING A SECOND TRY STUMBLES ON: the report's write fails once, and
     the same import tried again lands, as a new project and into a project's inbox alike. */
  if (want("iu6")) {
    const projects = path.join(SCRATCH, "cut-projects");
    fs.mkdirSync(projects, { recursive: true });
    const file = path.join(SCRATCH, "cut.csv");
    fs.writeFileSync(file, csv("Cut title", "Cut body text."));
    const once = await reportWriteFailsOnce(() => importLand(projects, file, {}, "", ""));
    let again = null;
    try { again = await importLand(projects, file, {}, "", ""); } catch (e) { again = e; }
    check(!!once.failed && again && again.dir && !(again instanceof Error),
      "iu6a a new project whose report could not be written leaves nothing in the way, and the same import lands on the"
      + " second try: " + (again instanceof Error ? again.message : again && again.dir ? "landed" : "nothing")
      + "; projects " + fs.readdirSync(projects).join(","));

    const targetRoot = path.join(SCRATCH, "cut-target");
    fs.mkdirSync(targetRoot, { recursive: true });
    const target = await importLand(targetRoot, file, {}, "", "");
    const into = path.join(SCRATCH, "cut-into.csv");
    fs.writeFileSync(into, csv("Into title", "Into body text."));
    const onceInto = await reportWriteFailsOnce(() => importLand(projects, into, {}, target.dir, ""));
    let againInto = null;
    try { againInto = await importLand(projects, into, {}, target.dir, ""); } catch (e) { againInto = e; }
    check(!!onceInto.failed && againInto && againInto.into === true,
      "iu6b a proposal whose report could not be written is not left waiting in the inbox without it, and the same import"
      + " lands on the second try: " + (againInto instanceof Error ? againInto.message : againInto ? "landed" : "nothing"));
  }

  if (!ONLY) {
    copyPlants({
      root: ROOT, self: SELF, label: "import-shown", onlyVar: "IMPORT_SHOWN_ONLY",
      check, skip, timeout: 180000,
      plants: [
        { mark: "file-changed", leg: "iu4", rel: "src/studio.mjs",
          line: "  if (false) throw refuse(FILE_CHANGED);" },
        { mark: "import-staged", leg: "iu6", rel: "src/studio.mjs",
          line: "    const made = dir;" },
        { mark: "import-proposal-whole", leg: "iu6", rel: "src/studio.mjs",
          line: "      try { /* nothing goes */ }" },
      ],
    });
  }

  if (!process.argv.includes("--keep")) dropScratch(SCRATCH, "import-shown");
  process.stdout.write("import-shown: " + asserted + " assertion(s), " + skipped
    + " skipped, " + failed + " failure(s)"
    + (PLANTS_OFF ? " (ETIUDA_PLANTS=off)" : "") + "\n");
  process.exit(failed ? 1 : 0);
}

main().catch(e => {
  process.stderr.write("import-shown: REFUSED " + (e && e.stack ? e.stack : e) + "\n");
  process.exit(2);
});
