/* A HARNESS'S CACHE DROP NEVER PULLS A COMMONJS FILE FROM UNDER AN ES IMPORT STILL IN FLIGHT.
 *
 * gate-kind: node
 *
 *     node tests/esm-link-drop.mjs
 *
 *   ed1  a child Node starts an import() of an ES module that imports a CommonJS file and calls tests/cache-drop.mjs
 *        dropSince between every turn of the loop until the import settles, the way a harness drops the cache between
 *        shell loads while the shell's lazy import runs; the import resolves with the CommonJS file's value and the child
 *        exits 0 (a plain delete there ends Node with ERR_INTERNAL_ASSERTION)
 *   ed2  the drop met the CommonJS file linked and not yet run at least once, so ed1 reached the window it guards
 *   ed3  once the import has settled and the file is required, dropSince drops its entry
 *
 * The fixture is written to a fresh folder under the system temp folder and removed after. Exit code is the number of
 * failed checks. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import { cacheMark, dropSince } from "./cache-drop.mjs";

const HERE = fileURLToPath(import.meta.url);

if (process.argv[2] === "--child") {
  const dir = process.argv[3], linked = path.join(dir, "linked.cjs");
  const cache = createRequire(import.meta.url).cache;
  const mark = cacheMark();
  let met = 0, settled = false;
  const job = import(pathToFileURL(path.join(dir, "top.mjs")).href).then((m) => { settled = true; return m; });
  /* Node enters the window on a microtask on some releases and on a later turn on others, so both are walked. */
  const step = () => { if (cache[linked] && !cache[linked].loaded) met++; dropSince(mark); };
  for (let i = 0; i < 50 && !settled; i++) {
    for (let j = 0; j < 50 && !settled; j++) { step(); await Promise.resolve(); }
    step();
    await new Promise((r) => setImmediate(r));
  }
  const m = await job;
  createRequire(import.meta.url)(linked);
  const heldAfter = !!(cache[linked] && cache[linked].loaded);
  dropSince(mark);
  process.stdout.write(JSON.stringify({ sum: m.sum, met, heldAfter, droppedAfter: !cache[linked] }) + "\n");
  process.exit(0);
}

let checks = 0, failures = 0;
const check = (ok, what) => { checks++; console.log((ok ? "  ok   " : "  FAIL ") + what); if (!ok) failures++; };

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "esm-link-drop-"));
try {
  fs.writeFileSync(path.join(dir, "linked.cjs"), "exports.one = 1;\n");
  fs.writeFileSync(path.join(dir, "beside.mjs"), "export const two = 2;\n");
  fs.writeFileSync(path.join(dir, "top.mjs"), 'import { one } from "./linked.cjs";\nimport { two } from "./beside.mjs";\nexport const sum = one + two;\n');
  const run = spawnSync(process.execPath, [HERE, "--child", dir], { encoding: "utf8", timeout: 60000 });
  let out = null;
  try { out = JSON.parse(run.stdout.trim().split("\n").pop()); } catch { /* no answer */ }
  const said = (run.stderr || "").match(/ERR_\w+/);
  check(run.status === 0 && out && out.sum === 3, "ed1 the import settles with the CommonJS file's value while the cache is dropped every turn (exit " + run.status + (said ? ", " + said[0] : "") + ")");
  check(!!out && out.met > 0, "ed2 the drop met the CommonJS file linked and not yet run (" + (out ? out.met : "no answer") + " time(s))");
  check(!!out && out.heldAfter && out.droppedAfter, "ed3 once the import has settled and the file is required, dropSince drops its entry");
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
console.log(`esm-link-drop: ${checks - failures}/${checks} passed`);
process.exit(failures);
