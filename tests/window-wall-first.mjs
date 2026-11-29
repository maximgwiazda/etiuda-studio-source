/* THE WINDOW WALL COMES BEFORE THE SETUP, NOT AFTER IT.
 *
 * gate-kind: node
 *
 *     node tests/window-wall-first.mjs
 *
 * A window leg's driven half used to plant its fixtures (a scratch folder, a published catalog, a licence) and only then
 * reach the wall at the launch, so a run without the day's word died in setup with a sentence about a licence instead of
 * the refusal. Nothing is published or written by a refused run now, and a run that is refused ends 78, which is no
 * verdict. Three things are held here, none of which opens a window or sets the word:
 *
 *   1. STATIC. Every script in the `windows` chain that calls windowWall calls it inside main(), before the first call
 *      that writes, plants, publishes or launches. Position is read from the masked source (tools/gates-for.mjs lex),
 *      so a comment or a string that names the call does not count.
 *   2. DRIVEN. tests/cursor.mjs without the word exits 78 with the refusal marker, and its scratch folder is exactly as
 *      it was before (absent, or untouched). Its --text half, run alone, still needs no wall.
 *   3. PLANT. A copy of cursor.mjs with the wall moved to after its setup is put to the same question and must fail it:
 *      it does not exit 78 and leaves a scratch folder. A check that cannot see that plant would pass anything.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { lex } from "../tools/gates-for.mjs";
import { envWithoutWindowWord } from "./window-wall.mjs";
import { dropScratch } from "./scratch.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
let passed = 0, failed = 0;
function check(ok, line) {
  if (ok) { passed++; console.log("  ok   " + line); }
  else { failed++; console.log("  FAIL " + line); }
}

/* What a leg may not do before the wall: the first of these in main() is the line the wall must precede. */
const SETUP = ["clearScratch(", "mkdirSync(", "writeFileSync(", "plantWalkable(", "openStudio(", "runStudio(", "newProject(",
  "publishFull(", "importCsv(", "spawnSync(", "spawn("];

/* 1. STATIC */
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
const legs = [...String(pkg.scripts.windows).matchAll(/node\s+(tests\/[\w.-]+\.mjs)/g)].map(m => m[1]);
check(legs.length > 20, "the windows chain names " + legs.length + " scripts (counted from the node tests/*.mjs commands of package.json's windows script)");
const loose = [], late = [], unwalled = [];
for (const rel of legs) {
  const masked = lex(fs.readFileSync(path.join(ROOT, rel), "utf8")).masked;
  const w = masked.indexOf("windowWall(");
  const m = masked.search(/async function main\(/);
  if (w < 0) { unwalled.push(rel); continue; }
  if (m < 0 || w < m) { loose.push(rel); continue; }
  const body = masked.slice(m, w);
  const hit = SETUP.find(s => body.includes(s));
  if (hit) late.push(rel + " (" + hit + ")");
}
/* round-trip and shell-door stand at their launch by design: a staged run whose earlier stages are text, and the door itself. */
const BY_DESIGN = new Set(["tests/round-trip.mjs"]);
const bad = unwalled.filter(r => !BY_DESIGN.has(r));
check(bad.length === 0, "every window leg calls windowWall in main()" + (bad.length ? ", but not: " + bad.join(", ") : ""));
check(loose.length === 0, "no windowWall call sits outside main()" + (loose.length ? ": " + loose.join(", ") : ""));
check(late.length === 0, "no leg sets up, plants, publishes or launches before its wall" + (late.length ? ": " + late.join(", ") : ""));

/* 2 and 3. DRIVEN and PLANT */
const SCRATCH = path.join(ROOT, "scratch", "cursor");
const stat = () => { try { const s = fs.statSync(SCRATCH); return "present " + s.mtimeMs + " " + fs.readdirSync(SCRATCH).length; } catch (e) { return "absent"; } };
const run = file => spawnSync(process.execPath, [file], { cwd: ROOT, env: envWithoutWindowWord(), encoding: "utf8", timeout: 120000, windowsHide: true });
/* The question put to a run: refused cleanly, and nothing written. */
function refusedCleanly(file) {
  const before = stat();
  const r = run(file);
  const after = stat();
  return { ok: r.status === 78 && /#refused window-wall/.test(r.stdout || "") && before === after, status: r.status, before, after, out: r.stdout || "", err: r.stderr || "" };
}
const real = refusedCleanly(path.join(ROOT, "tests", "cursor.mjs"));
check(real.ok, "tests/cursor.mjs without the word exits 78 with the marker and leaves its scratch folder as it was (exit "
  + real.status + ", scratch " + real.before + " -> " + real.after + ")");
const textOnly = spawnSync(process.execPath, [path.join(ROOT, "tests", "cursor.mjs"), "--text"],
  { cwd: ROOT, env: envWithoutWindowWord(), encoding: "utf8", timeout: 120000, windowsHide: true });
/* Its verdict is its own business (a finding of the text half is not the wall's); that it ran and was not walled is the question. */
check(textOnly.status !== 78 && !/#refused window-wall/.test(textOnly.stdout || "") && / 1a /.test(textOnly.stdout || ""),
  "tests/cursor.mjs --text runs its text half with no word and is not walled (exit " + textOnly.status + ")");

/* PLANT: the wall moved to after the setup, imports made absolute so the copy runs from a scratch folder. */
const plantDir = fs.mkdtempSync(path.join(os.tmpdir(), "wall-first-"));
let planted = false;
try {
  let src = fs.readFileSync(path.join(ROOT, "tests", "cursor.mjs"), "utf8");
  const wallLine = src.split("\n").find(l => l.includes('windowWall("tests/cursor.mjs")'));
  const setupLine = "  const w = await plantWalkable(SCRATCH);";
  if (wallLine && src.includes(setupLine)) {
    src = src.replace(wallLine + "\n", "").replace(setupLine, setupLine + "\n" + wallLine);
    src = src.replace(/from "\.\/([\w.-]+\.mjs)"/g, (_, f) => 'from ' + JSON.stringify(pathToFileURL(path.join(HERE, f)).href));
    src = src.replace(/import\.meta\.url/g, JSON.stringify(pathToFileURL(path.join(HERE, "cursor.mjs")).href));
    const copy = path.join(plantDir, "cursor-plant.mjs");
    fs.writeFileSync(copy, src);
    planted = true;
    const existed = stat() !== "absent";
    const plant = refusedCleanly(copy);
    check(!plant.ok, "PLANT, the wall moved after the setup, is seen: not a clean refusal (exit " + plant.status
      + ", scratch " + plant.before + " -> " + plant.after + ")");
    if (!existed) dropScratch(SCRATCH, "window-wall-first");
  }
} finally {
  dropScratch(plantDir, "window-wall-first");
}
check(planted, "the plant could be made: the wall line and the setup line were both found in tests/cursor.mjs");

console.log("window-wall-first: " + passed + " passed, " + failed + " failed");
process.exit(failed ? 1 : 0);
