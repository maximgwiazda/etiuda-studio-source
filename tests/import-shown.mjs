/* AN IMPORT CUT OFF HALF WAY LEAVES NOTHING IN THE WAY.
 *
 *     node tests/import-shown.mjs [--keep]
 *
 * Two plants make an import cut off half way leave its folder or its proposal behind. ETIUDA_PLANTS=off skips that proof
 * and prints NOT RUN.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { importSend } from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "import-shown");
const SELF = fileURLToPath(import.meta.url);
const ONLY = process.env.IMPORT_SHOWN_ONLY || "";
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";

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
const csv = (title, body) => '"Title","Text"\r\n"' + title + '","' + body + '"\r\n';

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

  /* AN IMPORT CUT OFF AFTER ITS FIRST WRITE LEAVES NOTHING A SECOND TRY STUMBLES ON: the report's write fails once, and
     the same import tried again lands, as a new project and into a project's inbox alike. */
  if (want("iu6")) {
    const projects = path.join(SCRATCH, "cut-projects");
    fs.mkdirSync(projects, { recursive: true });
    const file = path.join(SCRATCH, "cut.csv");
    fs.writeFileSync(file, csv("Cut title", "Cut body text."));
    const once = await reportWriteFailsOnce(() => importSend(projects, file, {}, ""));
    let again = null;
    try { again = await importSend(projects, file, {}, ""); } catch (e) { again = e; }
    check(!!once.failed && again && again.dir && !(again instanceof Error),
      "iu6a a new project whose report could not be written leaves nothing in the way, and the same import lands on the"
      + " second try: " + (again instanceof Error ? again.message : again && again.dir ? "landed" : "nothing")
      + "; projects " + fs.readdirSync(projects).join(","));

    const targetRoot = path.join(SCRATCH, "cut-target");
    fs.mkdirSync(targetRoot, { recursive: true });
    const target = await importSend(targetRoot, file, {}, "");
    const into = path.join(SCRATCH, "cut-into.csv");
    fs.writeFileSync(into, csv("Into title", "Into body text."));
    const onceInto = await reportWriteFailsOnce(() => importSend(projects, into, {}, target.dir));
    let againInto = null;
    try { againInto = await importSend(projects, into, {}, target.dir); } catch (e) { againInto = e; }
    check(!!onceInto.failed && againInto && againInto.into === true,
      "iu6b a proposal whose report could not be written is not left waiting in the inbox without it, and the same import"
      + " lands on the second try: " + (againInto instanceof Error ? againInto.message : againInto ? "landed" : "nothing"));
  }

  if (!ONLY) {
    copyPlants({
      root: ROOT, self: SELF, label: "import-shown", onlyVar: "IMPORT_SHOWN_ONLY",
      check, skip, timeout: 180000,
      plants: [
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
