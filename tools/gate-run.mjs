/* Every gate writes one machine-readable line per run, board item 442.
 *
 *   node tools/gate-run.mjs test split-guard        the two fast chains
 *   node tools/gate-run.mjs shell-smoke             one gate, one line
 *   node tools/gate-run.mjs file <path>...          one or more test files by path
 *   node tools/gate-run.mjs area [base]             area run with plant-hold bracket; goes on past a red (THE LOCAL AREA GOES ON PAST A RED)
 *   node tools/gate-run.mjs nightly                 nightly profile outside %TEMP%
 *   node tools/gate-run.mjs wait-lock               wait for machine lock
 *   node tools/gate-run.mjs mark-cause <rec> <cause> <escaped|not-escaped>   mark one red of one run (rule 10)
 *   ETIUDA_RUNS=<folder> node tools/gate-run.mjs …  somewhere else to write them
 *
 * A step whose file carries the alone marker in its first 15 lines runs after every step that
 * does not, and the log names it. The marker and the rule sit beside deferAlone.
 */
import { spawn, spawnSync, execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { acquire as takeLock, release as freeLock, holderAlive, processStart } from "./machine-lock.mjs";

async function loadGatesFor() {
  try {
    return await import("./gates-for.mjs");
  } catch (e) {
    return null;
  }
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const NO_VERDICT = 78;

/* THE OFFICE'S RUNS FOLDER, where the one lock lives, is found from this tree and never from a drive path: the folder named etiuda-runs that
   is an ancestor of the tree (a worktree built under it), else one beside the tree or beside an ancestor of it (the main checkout), else
   ../etiuda-runs. So every tree and every worktree on one desk names the same lock files. ETIUDA_LOCK_PATH names another file for a lab. */
function runsFolder(root) {
  for (let dir = root; path.dirname(dir) !== dir; dir = path.dirname(dir)) if (path.basename(dir).toLowerCase() === "etiuda-runs") return dir;
  for (let dir = root; path.dirname(dir) !== dir; dir = path.dirname(dir)) {
    const sibling = path.join(path.dirname(dir), "etiuda-runs");
    if (fs.existsSync(sibling)) return sibling;
  }
  return path.resolve(root, "..", "etiuda-runs");
}
const DEFAULT_LOCK_PATH = path.join(runsFolder(ROOT), "machine.lock");
export const LOCK_PATH = path.resolve(process.env.ETIUDA_LOCK_PATH || DEFAULT_LOCK_PATH);

export function getRealProfileSnapshotFolders() {
  if (process.env.ETIUDA_REAL_PROFILE_OVERRIDE) {
    const root = process.env.ETIUDA_REAL_PROFILE_OVERRIDE;
    return [
      path.join(root, "etiuda"),
      path.join(root, "Etiuda Studio"),
    ];
  }
  let roaming = "";
  if (process.platform === "win32") {
    try {
      roaming = execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command",
        "[Environment]::GetFolderPath([Environment+SpecialFolder]::ApplicationData)"], {
        encoding: "utf8", windowsHide: true, timeout: 30000
      }).trim();
    } catch (e) {
      roaming = process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming");
    }
  } else {
    roaming = path.join(os.homedir(), ".config");
  }
  return [
    path.join(roaming, "etiuda"),
    path.join(roaming, "Etiuda Studio"),
  ];
}

let stubbedInstalledAppRunning = null;

export function stubInstalledAppRunning(fnOrBool) {
  stubbedInstalledAppRunning = fnOrBool;
}

export function isInstalledAppRunning() {
  if (stubbedInstalledAppRunning !== null) {
    return typeof stubbedInstalledAppRunning === "function"
      ? stubbedInstalledAppRunning()
      : !!stubbedInstalledAppRunning;
  }
  if (process.env.ETIUDA_INSTALLED_APP_RUNNING !== undefined) {
    const v = process.env.ETIUDA_INSTALLED_APP_RUNNING;
    return v === "1" || v === "true" || v === "on";
  }
  if (process.env.ETIUDA_INSTALLED_RUNNING !== undefined) {
    const v = process.env.ETIUDA_INSTALLED_RUNNING;
    return v === "1" || v === "true" || v === "on";
  }
  try {
    if (process.platform === "win32") {
      /* By where it runs from, never by name: a test's own installed copy runs from a scratch folder under the same name
         and must never soften this check. Per machine under Program Files, per user under
         LOCALAPPDATA\\Programs. */
      const ps = path.join(process.env.SystemRoot || "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
      const out = execFileSync(ps, ["-NoProfile", "-NonInteractive", "-Command",
        "@(Get-CimInstance Win32_Process | Where-Object { $p = $_.ExecutablePath; $p -and (($p -like (Join-Path $env:ProgramFiles 'Etiuda*')) -or ($p -like (Join-Path $env:LOCALAPPDATA 'Programs\\*tiuda*'))) }).Count"],
        { encoding: "utf8", windowsHide: true, timeout: 15000 });
      return parseInt(out.trim(), 10) > 0;
    } else {
      const out = execFileSync("ps", ["-A", "-o", "comm="], {
        encoding: "utf8", timeout: 15000
      });
      const names = out.split(/\r?\n/).map(s => s.trim().toLowerCase());
      return names.some(n => n === "etiuda" || n === "etiuda-studio" || n === "etiuda studio");
    }
  } catch (e) {
    return false;
  }
}

export function takeRealProfileSnapshot(given) {
  const roots = given || getRealProfileSnapshotFolders();
  const snap = {};
  for (const root of roots) {
    if (!fs.existsSync(root)) {
      snap[root] = null;
      continue;
    }
    const items = {};
    const walk = dir => {
      let entries = [];
      try {
        entries = fs.readdirSync(dir, { withFileTypes: true });
      } catch (e) {
        return;
      }
      for (const ent of entries) {
        const full = path.join(dir, ent.name);
        if (ent.isDirectory()) {
          walk(full);
        } else if (ent.isFile()) {
          try {
            const st = fs.statSync(full);
            const rel = path.relative(root, full).replace(/\\/g, "/");
            items[rel] = { size: st.size, mtimeMs: st.mtimeMs };
          } catch (e) {}
        }
      }
    };
    walk(root);
    snap[root] = items;
  }
  return snap;
}

export function compareRealProfileSnapshots(snapBefore, snapAfter) {
  const changed = [];
  if (!snapBefore || !snapAfter) return changed;
  for (const root of Object.keys(snapBefore)) {
    const bItems = snapBefore[root];
    const aItems = snapAfter[root];
    const base = path.basename(root);
    if (bItems === null && aItems === null) continue;
    if (bItems === null && aItems !== null) {
      changed.push(base + " created");
      for (const rel of Object.keys(aItems)) {
        changed.push(base + "/" + rel + " added");
      }
      continue;
    }
    if (bItems !== null && aItems === null) {
      changed.push(base + " removed");
      continue;
    }
    for (const rel of Object.keys(bItems)) {
      if (!(rel in aItems)) {
        changed.push(base + "/" + rel + " removed");
      } else {
        const b = bItems[rel];
        const a = aItems[rel];
        if (b.size !== a.size || Math.abs(b.mtimeMs - a.mtimeMs) > 1000) {
          changed.push(base + "/" + rel + " changed");
        }
      }
    }
    for (const rel of Object.keys(aItems)) {
      if (!(rel in bItems)) {
        changed.push(base + "/" + rel + " added");
      }
    }
  }
  return changed;
}


/* The relay core for an unmapped Studio relay file: twelve relay-studio legs, one per step of a team's life, each alone
   through RELAY_STUDIO_ONLY, about 12 s of legs. It changes only on the harness owner's word. */
export const RELAY_CORE = ["rs935e", "rsA4door", "rsA4", "rs3", "rsA4withdrawn", "rs4", "g2s3", "g2s13", "g2s26", "g2s33", "h2f", "rs9"]
  .map((leg) => ({ step: leg, leg, file: "tests/relay-studio.mjs", env: { RELAY_STUDIO_ONLY: leg } }));

export const RELEASE_ONLY_LEGS = [
  "tests/plants-drop.mjs",
  "tests/gate-run.mjs",
  "tests/machine-lock.mjs",
];

/* Relay-studio parts a merge does not run. rs10t and rs911 are bound by real time. h2e is the
   two-profile publish and guards no sealing or privacy property. rs11, rse4i and rse4j are
   slow and stay, because each guards a sealing or a refusal. The release profile runs the
   file with no RELAY_STUDIO_ONLY, so these parts still run there. rs9 and rs9k stay on every
   merge that reaches the relay. */
export const RELEASE_ONLY_PARTS = ["rs10t", "rs911", "h2e"];
const RELEASE_ONLY_PART_SET = new Set(RELEASE_ONLY_PARTS);

/* VISUAL LEGS NEVER BLOCK A MERGE: they stay in the test chain, so the release profile runs them; a merge, area or whole, leaves them out. */
export const VISUAL_LEGS = [
  "tests/field-accent.mjs",
  "tests/fade-off.mjs",
  "tests/dots-hug.mjs",
  "tests/dots-ground-only.mjs",
  "tests/proposals-dots.mjs",
  "tests/studio-bubbles-origin.mjs",
  "tests/studio-one-line.mjs",
  "tests/band-contrast.mjs",
  "tests/cards-sel-hover.mjs",
  "tests/overview-motion.mjs",
  "tests/scrollbars.mjs",
  "tests/ov-total-nobreak.mjs",
];
const VISUAL_SET = new Set(VISUAL_LEGS);

/* THE HARNESS'S OWN LEGS RUN WHEN THE HARNESS CHANGES. A leg that tests the gate tools themselves judges the runner, not the
   product, so a merge or an area runs it only when a gate tool (GATE_TOOLS) or the leg itself is in the diff. A visual leg runs
   there only when the leg itself is in the diff. Both stay in the release profile. The plant guard is not one of them: it runs
   first in every area. */
export const HARNESS_LEGS = ["tests/gate-run.mjs", "tests/gates-for.mjs", "tests/area-shard.mjs", "tests/result-line.mjs"];
export function leftToRelease(g, changed, gateTools) {
  if (changed.includes(g)) return "";
  if (VISUAL_SET.has(g)) return "visual leg";
  if (HARNESS_LEGS.includes(g) && !changed.some(f => gateTools.includes(f))) return "harness leg";
  return "";
}

/* PACKAGING AND RELEASE TOOLS ARE NEVER MERGE GATES: npm scripts make gates-for name them,
   but they build installers or release, and package-linux cannot build on Windows. The installer test covers packaging. */
export const NOT_MERGE_GATES = ["tools/package.mjs", "tools/package-linux.mjs", "tools/release.mjs"];
const NOT_MERGE_SET = new Set(NOT_MERGE_GATES);

export const NIGHTLY_LEGS = [
  { script: "nightly", file: "tests/plant-hold.mjs", args: ["--self"], cmd: "node tests/plant-hold.mjs --self" },
  { script: "nightly", file: "tests/plants-drop.mjs", args: [], cmd: "node tests/plants-drop.mjs" },
  { script: "nightly", file: "tests/machine-lock.mjs", args: [], cmd: "node tests/machine-lock.mjs" },
];

export const FLOOR = [
  { step: "ipc-coerce ic2", file: "tests/ipc-coerce.mjs", cmd: "node tests/ipc-coerce.mjs", args: [] },
  { step: "leak-hunt", file: "tests/leak-hunt.mjs", cmd: "node tests/leak-hunt.mjs", args: [] },
  { step: "no-model", file: "tests/no-model.mjs", cmd: "node tests/no-model.mjs", args: [] },
];

/* THE BUILD GATES. The local area goes on past a red, but not past a red on one of these: each
   proves that what every later leg reads is this tree's build, so after its red every later leg would test a stale build and its
   green would say nothing. Studio's is tests/drift.mjs, whose bytes arm holds engine/pinned/ (the pinned desk page with it, built
   from the pin where the pin does not carry it) to the pin. tests/engine-build.mjs builds in a scratch folder and leaves
   engine/pinned/ as it was, so its red stales nothing later legs read, and it is not one. */
export const BUILD_GATES = ["tests/drift.mjs"];
const BUILD_GATE_SET = new Set(BUILD_GATES);

/* THE HYGIENE LEGS. A leg belongs here only when its failure cannot change what a user's
   build does: it checks the suite's own bookkeeping (leg ids, chain splits, a tool's selftest), or the wording rules of source
   text (pl-diacritics, rev-words, log-hygiene). In the release and nightly profiles a red on one is a WARN: it is written in the
   chain line's reds with class "warn", the run goes on past it and exits 0 if nothing else is red, and the next merge fixes it.
   Every other red there is class "hold". Area and whole runs do not read this list: there a hygiene red is red.
   An entry is a leg's file without its extension, with * standing for any run of characters. A name on both FLOOR and HYGIENE
   is refused at load (exit 78). tests/engine-selftest is not here: it also compares the shipped sample catalog with the bytes a
   gate is handed and reads tools/release.mjs and tools/pre-commit, so it does not test the harness alone. */
export const HYGIENE = [
  "tests/chain-split",
  "tests/plant-hold",
  "tests/rev-words",
];

const hygieneName = file => String(file || "").replace(/\\/g, "/").replace(/^\.\//, "").replace(/\.(mjs|js|cjs)$/, "");

/** Whether a leg's file is on the HYGIENE list. */
export function isHygiene(file, list = HYGIENE) {
  const name = hygieneName(file);
  return list.some(h => new RegExp("^" + String(h).split("*").map(p => p.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + "$").test(name));
}

/** The FLOOR files a HYGIENE list also names, as they are written in FLOOR; empty when the two lists are apart. */
export function hygieneFloorClash(list = HYGIENE, floor = FLOOR) {
  return floor.filter(f => isHygiene(f.file, list)).map(f => f.file);
}

/* The product core for a Studio product file gates-for maps to no leg, outside the relay: thirteen files run whole, about
   131 s in all. Such a file runs this core and the floor, its gap still recorded; were the list ever empty, it would fail
   closed to the whole run. */
export const PRODUCT_CORE = [
  { file: "tests/publish.mjs", cmd: "node tests/publish.mjs", args: [] },
  { file: "tests/import.mjs", cmd: "node tests/import.mjs", args: [] },
  { file: "tests/card-life.mjs", cmd: "node tests/card-life.mjs", args: [] },
  { file: "tests/card-verbs.mjs", cmd: "node tests/card-verbs.mjs", args: [] },
  { file: "tests/review.mjs", cmd: "node tests/review.mjs", args: [] },
  { file: "tests/acceptance.mjs", cmd: "node tests/acceptance.mjs", args: [] },
  { file: "tests/team-join.mjs", cmd: "node tests/team-join.mjs", args: [] },
  { file: "tests/catalog-sig.mjs", cmd: "node tests/catalog-sig.mjs", args: [] },
  { file: "tests/studio-key.mjs", cmd: "node tests/studio-key.mjs", args: [] },
  { file: "tests/sellable.mjs", cmd: "node tests/sellable.mjs", args: [] },
  { file: "tests/licence-handling.mjs", cmd: "node tests/licence-handling.mjs", args: [] },
  { file: "tests/shell-guards.mjs", cmd: "node tests/shell-guards.mjs", args: [] },
  { file: "tests/installer-writes.mjs", cmd: "node tests/installer-writes.mjs", args: [] },
];

/* NODE_MODULES IS GONE: a worktree's node_modules junction was swept from under two landings
   mid-gate, and every later leg then failed on a missing module or binary, read as reds. A tree whose package.json declares
   dependencies and has no node_modules, or a junction to nothing, has no verdict to give, so it is refused with 78 at the
   start and before each step. */
function modulesGone() {
  let pkg = null;
  try { pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")); } catch (e) { return ""; }
  const deps = Object.keys((pkg && pkg.dependencies) || {}).length + Object.keys((pkg && pkg.devDependencies) || {}).length;
  if (!deps || fs.existsSync(path.join(ROOT, "node_modules"))) return "";
  return "node_modules is gone at " + path.join(ROOT, "node_modules") + " (a swept junction, or never linked)";
}
const MODULES_HOW = "relink it (cmd /c mklink /J <tree>\\node_modules <checkout>\\node_modules) and run again; nothing was judged";

function refuse(what, how) {
  console.log("  FAIL " + what);
  if (how) console.log("       " + how);
  console.log("  SUITE DID NOT COMPLETE");
  process.exit(NO_VERDICT);
}

function inside(parent, child) {
  const rel = path.relative(path.resolve(parent), path.resolve(child));
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
}

function sameFolder(a, b) {
  try {
    const norm = (p) => {
      const r = fs.realpathSync.native(p);
      return process.platform === "win32" ? r.toLowerCase() : r;
    };
    return path.relative(norm(a), norm(b)) === "";
  } catch (e) {
    return false;
  }
}

function mainTree() {
  const top = git(["rev-parse", "--path-format=absolute", "--show-toplevel"]);
  const common = git(["rev-parse", "--path-format=absolute", "--git-common-dir"]);
  if (!top || !common || !sameFolder(top, ROOT)) return ROOT;
  return path.basename(common) === ".git" ? path.dirname(path.resolve(common)) : ROOT;
}

/* The lock is tools/machine-lock.mjs's: the holder is a PID with its process creation time, stale only when no process has
   that pair, age a warning only (rule 13). These keep
   gate-run's own names. */
export function isLockStale(existing) {
  return !holderAlive(existing);
}

let heldLockPath = null;

export const DEFAULT_LOCK_TIMEOUT_MS = 4 * 3600 * 1000; /* plant:wait-ceiling */

export function acquireLock(lockPath = LOCK_PATH, what = "run", tree = ROOT, waitTimeoutMs = DEFAULT_LOCK_TIMEOUT_MS, opts = {}) {
  const say = (opts && opts.say) || ((l) => console.log(l.replace(/^machine-lock:/, "gate-run:")));
  const r = takeLock(Object.assign({ lockPath, what, tree, waitMs: waitTimeoutMs }, opts, { say }));
  if (r.ok) heldLockPath = lockPath;
  return { ok: r.ok, staleTakenOver: !!r.takenOver, heldBy: r.heldBy, reason: r.ok ? "" : (r.reason.indexOf("held by") >= 0 && waitTimeoutMs > 0
    ? "timed out waiting for " + r.reason : r.reason) };
}

export function releaseLock(lockPath = heldLockPath || LOCK_PATH) {
  if (!lockPath) return;
  freeLock({ lockPath });
  if (heldLockPath === lockPath) heldLockPath = null;
}

process.on("exit", () => { releaseLock(); });
process.on("SIGINT", () => { releaseLock(); process.exit(130); });
process.on("SIGTERM", () => { releaseLock(); process.exit(143); });

/* etiuda is the engine tree and etiuda-studio is Studio. A path is not a repository: two trees can share a folder spelling. */
export function repoOfPackage(pkg) {
  const name = pkg && typeof pkg.name === "string" ? pkg.name : "";
  if (name === "etiuda") return "engine";
  if (name === "etiuda-studio") return "studio";
  return "";
}

export function appendChainLine(record, chainsPath = CHAINS_PATH) {
  const dir = path.dirname(chainsPath);
  try { fs.mkdirSync(dir, { recursive: true }); } catch {}
  const line = {
    gate: record.gate,
    tree: record.tree || ROOT,
    head: record.head || "no commit",
    treeSha: record.treeSha || "",
    gitTree: record.gitTree || "",
    start: record.start,
    end: record.end,
    counts: record.counts || {},
    reds: (record.reds || []).map(r => ({
      gate: r.gate,
      cmd: r.cmd,
      exit: r.exit,
      cause: r.cause || "unread",
      /* "warn" for a HYGIENE leg red in a release or nightly run, "hold" for every other red. */
      class: r.class === "warn" ? "warn" : "hold",
      refused: r.refused || undefined,
    })),
    /* True if any red is class hold: only then does a release-profile run hold what builds from it (and exit non-zero). */
    holds: (record.reds || []).some(r => r.class !== "warn"),
    staleTakenOver: record.staleTakenOver || false,
    /* Which gates ate the run: one entry per gate run, in order, each with its wall-clock and its verdict. */
    gates: (record.gates || []).map(g => ({ gate: g.gate, wallMs: g.wallMs, exit: g.exit })),
    /* The window gates this run's diff reached and left out: a merge that needs an argued window run, counted by the week review. */
    walled: record.walled || [],
  };
  /* The repository is the package name. An area run also records why the plan chose its legs; other runs have no plan. */
  line.repo = record.repo;
  if (record.gate === "area") line.plan = record.plan;
  /* A release run that inherited a base's other legs: the base's git tree and the files that did run. */
  if (record.inherits) line.inherits = record.inherits;
  if (Array.isArray(record.carried) && record.carried.length) line.carried = record.carried;
  /* A shard's gate red at its first run and green at its one rerun: named here, never among the reds, and holding nothing. */
  if (Array.isArray(record.flakes) && record.flakes.length) line.flakes = record.flakes.map(f => ({ gate: f.gate, cmd: f.cmd, exit: f.exit, rerunExit: f.rerunExit }));
  /* An area run's mark of what its floor, hygiene and argument gates read from outside the tree (outsideMark). */
  if (record.gate === "area" && typeof record.outside === "string") line.outside = record.outside;
  /* Every run says whether its gates ran their plants: "off", or "on" where ETIUDA_PLANTS was anything else. */
  if (typeof record.plants === "string") line.plants = record.plants;
  /* A local area records where it stopped, or null where it ran to its end past its reds (THE LOCAL AREA GOES ON PAST A RED);
     planAreaResume reads it. A shard, and every other run, records none. */
  if (record.gate === "area" && record.stop !== undefined) line.stop = record.stop;
  if (Array.isArray(record.ran)) line.ran = record.ran;
  else if (record.inherits) line.ran = [];
  fs.appendFileSync(chainsPath, JSON.stringify(line) + "\n", "utf8");
  return line;
}

/* THE YIELD LEDGER'S MARKS (rule 10). A mark names one red of one run and changes nothing else: it is appended to marks.jsonl
   beside chains.jsonl, keyed by the run's head, start and gate and the red gate's name, and neither chains.jsonl nor a gate's
   record is ever rewritten, so no run's line can be lost to a mark made while another run appends. A later mark of the same
   red supersedes an earlier one; the earlier stays in the file. */
export const MARK_CAUSES = ["product-catch", "blind-leg", "test-fault", "machine"];
export const MARK_ESCAPES = ["escaped", "not-escaped"];

export function readMarks(marksPath = MARKS_PATH) {
  let raw = "";
  try { raw = fs.readFileSync(marksPath, "utf8"); } catch (e) { return []; }
  const out = [];
  for (const l of raw.split(/\r?\n/)) { if (!l) continue; try { out.push(JSON.parse(l)); } catch (e) { /* a torn line is skipped */ } }
  return out;
}

/** The latest mark of one red of one chains line ({cause, escaped, marked, ...}), or null while it is unread. */
export function markOf(chainLine, redGate, marks) {
  let found = null;
  for (const m of marks) {
    if (m.run && m.run.head === chainLine.head && m.run.start === chainLine.start && m.run.gate === chainLine.gate
      && m.gate === redGate) found = m;
  }
  return found;
}

/** The one chains line a gate's record belongs to: by the run's start where the record carries it, otherwise by its commit and
    its time inside the run; either way exactly one line, and one that holds this red. */
export function chainLineOfRecord(rec, chainsPath = CHAINS_PATH) {
  let raw = "";
  try { raw = fs.readFileSync(chainsPath, "utf8"); } catch (e) { return { line: null, why: "no chains.jsonl at " + chainsPath }; }
  const lines = [];
  for (const l of raw.split(/\r?\n/)) { if (!l) continue; try { lines.push(JSON.parse(l)); } catch (e) { /* a torn line is skipped */ } }
  const t = Date.parse(rec.time || "");
  const hits = lines.filter(c => c.head === (rec.commit || "no commit")
    && (rec.run ? c.start === rec.run : (Number.isFinite(t) && Date.parse(c.start) <= t && t <= Date.parse(c.end)))
    && ((Array.isArray(c.reds) && c.reds.some(r => r.gate === rec.gate)) || (Array.isArray(c.flakes) && c.flakes.some(r => r.gate === rec.gate))));
  if (hits.length === 1) return { line: hits[0], why: "" };
  return { line: null, why: hits.length ? hits.length + " runs in chains.jsonl could hold this red" : "no run in chains.jsonl holds this red" };
}

function parseStepsFromScript(pkg, scriptName) {
  const cmd = pkg.scripts && pkg.scripts[scriptName];
  if (!cmd) return [];
  const out = [];
  for (const raw of cmd.split("&&")) {
    const step = raw.trim();
    if (!step) continue;
    const m = /^node\s+(\S+)\s*(.*)$/.exec(step);
    if (m) out.push({ script: scriptName, cmd: step, file: m[1], args: m[2] ? m[2].split(/\s+/) : [] });
  }
  return out;
}

export function isProfileNamed(normPath, pkg, root = ROOT) {
  const norm = String(normPath || "").replace(/\\/g, "/").replace(/^\.\//, "");
  for (const leg of NIGHTLY_LEGS) {
    const f = (typeof leg === "string" ? leg : leg.file || "").replace(/\\/g, "/").replace(/^\.\//, "");
    if (f === norm) return true;
  }
  for (const leg of RELEASE_ONLY_LEGS) {
    const f = String(leg || "").replace(/\\/g, "/").replace(/^\.\//, "");
    if (f === norm) return true;
  }
  if (pkg) {
    try {
      const pSteps = profileSteps(root, pkg);
      for (const s of pSteps) {
        const f = (s.file || "").replace(/\\/g, "/").replace(/^\.\//, "");
        if (f === norm) return true;
      }
    } catch (e) {}
  }
  return false;
}

export function isNamedTestFile(pkg, gf, normPath, root = ROOT) {
  const norm = String(normPath || "").replace(/\\/g, "/").replace(/^\.\//, "");
  if (pkg && pkg.scripts) {
    for (const cmd of Object.values(pkg.scripts)) {
      if (typeof cmd !== "string") continue;
      for (const raw of cmd.split("&&")) {
        const step = raw.trim();
        if (!step) continue;
        const m = /^\s*node\s+(\S+)/.exec(step);
        if (m) {
          const f = m[1].replace(/\\/g, "/").replace(/^\.\//, "");
          if (f === norm) return true;
        }
      }
    }
  }
  if (gf && gf.SCANS) {
    for (const key of Object.keys(gf.SCANS)) {
      const f = key.replace(/\\/g, "/").replace(/^\.\//, "");
      if (f === norm) return true;
    }
  }
  if (isProfileNamed(norm, pkg, root)) return true;
  return false;
}

/* Every merge runs every FLOOR entry, a fail-closed one included: the whole chain
   is package.json's test script, which need not hold a floor file, so each entry it does not already run, by the same
   command or by its file run whole, goes in before plant-compare. */
export function withFloor(root, steps) {
  const out = steps.slice();
  const at = out.length && out[out.length - 1].file === "tests/plant-compare.mjs" ? out.length - 1 : out.length;
  const extra = [];
  for (const f of FLOOR) {
    if (!fs.existsSync(path.join(root, f.file))) continue;
    if (out.concat(extra).some(s => s.cmd === f.cmd || (s.file === f.file && !(s.args || []).length))) continue;
    extra.push({ script: "area", cmd: f.cmd, file: f.file, args: f.args || [] });
  }
  out.splice(at, 0, ...extra);
  return out;
}

/* A test file new against the merge's base may start at most five child processes, a headless browser counting as one
   (rule 11): tools/child-cap.mjs counts them statically, at every merge, before the legs. */
export function childCapStep(root, base) {
  if (!fs.existsSync(path.join(root, "tools", "child-cap.mjs"))) return null;
  const ref = String(base || "main").split("...")[0] || "main";
  return { script: "area", cmd: "node tools/child-cap.mjs " + ref, file: "tools/child-cap.mjs", args: [ref], note: "rule 11: new test files' child processes" };
}

/* The release profile's steps, nightly's alike: the whole chain with every FLOOR entry it does not already run,
   then the nightly-only legs. The release profile (`release` true) ends with every step of package.json's `windows` script
   it does not already run: where the window wall refuses one it exits 78, so the profile is not green there. */
export function profileSteps(root, pkg, release) {
  const testSteps = parseStepsFromScript(pkg, "test");
  const baseSteps = testSteps.length ? testSteps : Object.keys(pkg.scripts || {}).flatMap(s => parseStepsFromScript(pkg, s));
  const steps = [...withFloor(root, baseSteps), ...NIGHTLY_LEGS.filter(n => fs.existsSync(path.join(root, n.file)))];
  for (const w of release ? parseStepsFromScript(pkg, "windows") : []) if (!steps.some(s => s.cmd === w.cmd)) steps.push(w); /* plant:release-windows */
  return steps;
}

function normRel(file) {
  return String(file || "").replace(/\\/g, "/");
}

/* A TEST-ONLY DIFF RERUNS ONLY THE CHANGED TESTS. In the release profile only: the newest
   release chain line on this tree's path that holds nothing (holds false, or no reds) and whose head is an ancestor of HEAD is the
   base. If `git diff --name-only <base head> HEAD` names only files under tests/ (a fixture there is a test file), the run is the
   changed test files that are profile steps, every profile step that imports or requires a changed file (followed through the static
   require( and import of the test files, transitively), and the FLOOR legs; its chain line says "inherits" the base's git tree and
   lists "ran". Any file elsewhere (package.json, tools/, the lockfile), an unclean tree or no usable base is the full profile.
   Not followed: a path built at run time (path.join, a spawn of another test file) and a fixture read as text. */
const TEST_SOURCE = /\.(mjs|js|cjs)$/;
const TREE_SHA = /^[0-9a-f]{40,64}$/;

function sameTreePath(a, b) {
  const n = p => { const r = path.resolve(String(p || "")); return process.platform === "win32" ? r.toLowerCase() : r; };
  return n(a) === n(b);
}

function readChainLines(chainsPath) {
  let raw = "";
  try { raw = fs.readFileSync(chainsPath, "utf8"); } catch (e) { return []; }
  const out = [];
  for (const l of raw.split(/\r?\n/)) { if (!l) continue; try { out.push(JSON.parse(l)); } catch (e) { /* a torn line is skipped */ } }
  return out;
}

/** Whether a chain line is a run that holds: a hold red (holds true), or a line that cannot say it holds nothing. */
export function baseHolds(c) {
  if (!c) return true;
  return c.holds === true || (c.holds !== false && !(Array.isArray(c.reds) && c.reds.length === 0))
    || !c.counts || c.counts.exitCode !== 0;
}

/* An area run inherits green only from a run that covered it:
   code that has passed a test has passed it holds for gates that ran, not for gates that never ran.
   The record is an area, whole-chain, release or nightly run (never a file run), completed with
   no reds or refusals, and its ran list holds every file of the steps this area would run.
   Where a record lacks what that needs, it does not count. */
export const COVERING_RUN_GATES = new Set(["area", "test", "whole-chain", "chain", "release", "nightly"]);

export function isCoveringRun(rec, neededFiles) {
  if (!rec || typeof rec !== "object") return false;
  if (!rec.gate || typeof rec.gate !== "string") return false;
  if (rec.gate === "file" || rec.gate.startsWith("file ")) return false;
  if (!COVERING_RUN_GATES.has(rec.gate)) return false;
  if (!rec.end) return false;
  if (!rec.counts || typeof rec.counts.exitCode !== "number" || rec.counts.exitCode !== 0) return false;
  if (rec.refused) return false;
  if (!Array.isArray(rec.reds) || rec.reds.length > 0) return false;
  if (rec.holds === true) return false;
  if (Array.isArray(rec.flakes) && rec.flakes.length) return false;
  if (!Array.isArray(rec.ran)) return false;
  const ranSet = new Set(rec.ran.map(f => normRel(f).replace(/^\.\//, "")));
  for (const f of neededFiles) {
    if (!ranSet.has(normRel(f).replace(/^\.\//, ""))) return false;
  }
  return true;
}

function gitIn(root, args) {
  const r = spawnSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 26, windowsHide: true });
  return { ok: r.status === 0, out: String(r.stdout || "") };
}

/** The newest release chain line on this tree's path that a test-only diff may inherit, or null. */
export function releaseBase(root, chainsPath = CHAINS_PATH) {
  const lines = readChainLines(chainsPath);
  for (let i = lines.length - 1; i >= 0; i--) {
    const c = lines[i];
    if (!c || c.gate !== "release" || !c.tree || !sameTreePath(c.tree, root)) continue;
    if (baseHolds(c)) continue; /* plant:inherit-hold */
    if (!c.head || c.head === "no commit" || !TREE_SHA.test(String(c.gitTree || ""))) continue;
    /* The line must be a clean run of that very commit, or its git tree says nothing about HEAD's history. */
    const t = gitIn(root, ["rev-parse", "--verify", "-q", c.head + "^{tree}"]);
    if (!t.ok || t.out.trim() !== c.gitTree) continue;
    if (!gitIn(root, ["merge-base", "--is-ancestor", c.head, "HEAD"]).ok) continue;
    return c;
  }
  return null;
}

/** The files `git diff --name-only <head> HEAD` names (renames as a delete and an add), or null where git cannot say. */
export function changedSince(root, head) {
  const r = gitIn(root, ["diff", "--name-only", "--no-renames", "-z", head, "HEAD"]);
  return r.ok ? r.out.split("\0").filter(Boolean).map(normRel) : null;
}

function listTestSources(root) {
  const out = [];
  const walk = (dir, rel) => {
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
    for (const e of entries) {
      if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(path.join(dir, e.name), rel + e.name + "/"); }
      else if (e.isFile() && TEST_SOURCE.test(e.name)) out.push(rel + e.name);
    }
  };
  walk(path.join(root, "tests"), "tests/");
  return out;
}

/** The relative specifiers a source file requires or imports with a string literal. */
export function staticSpecs(text) {
  const specs = [];
  const take = (re, at) => { let m; while ((m = re.exec(text))) specs.push(m[at]); };
  take(/\brequire\(\s*(["'])([^"'\r\n]+)\1\s*\)/g, 2);
  take(/\bimport\s*(?:[\w$*{][^"'`;()]*?\s*from\s*)?(["'])([^"'\r\n]+)\1/g, 2);
  take(/\bexport\s[^"'`;()]*?\sfrom\s*(["'])([^"'\r\n]+)\1/g, 2);
  take(/\bimport\(\s*(["'])([^"'\r\n]+)\1\s*\)/g, 2);
  return specs.filter(s => /^\.\.?(\/|\\|$)/.test(s));
}

function specTargets(fromFile, spec) {
  const base = path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), spec.replace(/\\/g, "/")));
  const out = [base];
  for (const ext of [".js", ".mjs", ".cjs", ".json"]) out.push(base + ext);
  for (const idx of ["index.js", "index.mjs", "index.cjs"]) out.push(base + "/" + idx);
  return out;
}

/** The changed files and every file that requires or imports one of them, through the static require( and import, transitively. */
export function filesReaching(root, changed, scanFiles) {
  const imports = new Map();
  for (const f of scanFiles) {
    let text;
    try { text = fs.readFileSync(path.join(root, f), "utf8"); } catch (e) { continue; }
    const set = new Set();
    for (const spec of staticSpecs(text)) for (const t of specTargets(f, spec)) set.add(t);
    imports.set(f, set);
  }
  const reaching = new Set(changed);
  let grew = true;
  while (grew) {
    grew = false;
    for (const [f, set] of imports) {
      if (reaching.has(f)) continue;
      for (const t of set) if (reaching.has(t)) { reaching.add(f); grew = true; break; }
    }
  }
  return reaching;
}

const stepFile = s => normRel(s.file).replace(/^\.\//, "");
const isFloorStep = s => FLOOR.some(f => f.cmd === s.cmd || (f.file === stepFile(s) && !(s.args || []).length));

/** The release steps a test-only diff runs, with the base it inherits; or { reason } where the full profile runs. `tree` is the
    run's own git tree as gitTree() says it: a clean commit's sha, or why it is not one. */
export function planTestOnly(root, steps, tree, chainsPath = CHAINS_PATH) {
  if (!TREE_SHA.test(String(tree || ""))) return { reason: "the tree is not a clean commit (" + tree + ")" };
  const base = releaseBase(root, chainsPath);
  if (!base) return { reason: "no release run with no hold red, on this path, of a commit under HEAD to inherit" };
  const changed = changedSince(root, base.head);
  if (!changed) return { reason: "git could not diff " + base.head + " against HEAD" };
  const outside = changed.filter(f => !f.startsWith("tests/"));
  if (outside.length) return { reason: outside.length + " changed file(s) outside tests/ since " + base.head + ", the first " + outside[0] };
  const scan = new Set(listTestSources(root));
  for (const s of steps) scan.add(stepFile(s));
  const reaching = filesReaching(root, changed, [...scan]);
  return { base, changed, steps: steps.filter(s => reaching.has(stepFile(s)) || isFloorStep(s)) };
}

/* AN AREA RUN CARRIES ON AFTER A TEST-ONLY FIX. A red fixed by a change to files under tests/ alone used to restart the whole area plan. Now the newest area run on
   this path, of a commit under HEAD whose git tree it recorded, lends the gates it passed: each green gate whose file, and every
   file that file imports, is untouched since that commit is carried, and only the rest runs. Never carried, whatever the base
   says: a step with arguments or its own environment (its name does not say which run it was), the floor, the hygiene legs, any
   step that reads the tree as data (its source, or a file it imports, lists a folder or the index), and the gate that ended a run
   that did not complete. A run that went on past its reds (every local area now) records `stop`: null where it ran to
   its end, so every green gate it ran is lent and only its reds run again; else the gate it stopped after, whose green is not lent
   (a profile changed after it, a build gate red, a tree that moved), the gates after it never having run. A line with no `stop`
   (written before, or a shard's) keeps the older reading: the last gate of a run that did not complete ended it. A change outside
   tests/ carries nothing. Carried gates carry on: a resumed run's own carried list is
   lent again, since the product is the same tree throughout. The chain line says "inherits" the base's git tree and "carried"
   the gates it did not run. ETIUDA_AREA_RESUME=off runs the whole plan. */
const WALKS_TREE = /\breaddir(Sync)?\b|\bopendir(Sync)?\b|\bglob(Sync)?\b|\bls-files\b|\bls-tree\b|["']grep["']|["']diff["']/;
/* A FILE READ OR STARTED BY NAME is reached as an import is: a test that names a changed
   file under tests/, by its path, its file name or, for a file that is not a script, the folder it sits in, reads or starts it
   and is not carried. Over-naming only reruns more. */
function namersOf(root, changed, scanFiles) {
  const names = new Set();
  for (const f of changed) {
    names.add(f); names.add(f.slice("tests/".length)); names.add(path.posix.basename(f));
    if (!TEST_SOURCE.test(f)) { const dir = path.posix.basename(path.posix.dirname(f)); if (dir && dir !== "tests") names.add(dir); }
  }
  return scanFiles.filter(f => {
    let text;
    try { text = fs.readFileSync(path.join(root, f), "utf8"); } catch (e) { return true; }
    for (const n of names) if (n && text.includes(n)) return true;
    return false;
  });
}
/* WHAT A FLOOR, HYGIENE OR ARGUMENT GATE READS FROM OUTSIDE THE TREE (carried from the engine's d6437891). Studio's floor is the
   FLOOR array above: tests/ipc-coerce.mjs, tests/leak-hunt.mjs and tests/no-model.mjs. Searched for ETIUDA_FIXTURES, homedir,
   APPDATA and LOCALAPPDATA: none of the three reads ETIUDA_FIXTURES. Only tests/leak-hunt.mjs reads the real profile, its canary
   (os.homedir, APPDATA, LOCALAPPDATA and the tree's own git status), which it compares before and after its own run and never feeds
   into a verdict otherwise; the other two read the tree alone and a scratch folder they make. Any gate may read ETIUDA_PLANTS and
   ETIUDA_PROFILE (tests/ipc-coerce.mjs reads ETIUDA_PLANTS). So an area run writes this mark beside its gates: the switches, and the
   fixtures folder's names, sizes and times (kept for the engine's shape, since a later floor file may read them). On the same tree a
   stopped run's green floor, hygiene and argument gates carry only where the mark is unchanged. */
export function outsideMark(env = process.env) {
  const parts = ["plants=" + String(env.ETIUDA_PLANTS || ""), "profile=" + String(env.ETIUDA_PROFILE || "")];
  const dir = String(env.ETIUDA_FIXTURES || "");
  let listed = "";
  if (dir) {
    try {
      listed = fs.readdirSync(dir).sort().map(n => {
        try { const st = fs.statSync(path.join(dir, n)); return n + ":" + st.size + ":" + Math.floor(st.mtimeMs); } catch (e) { return n + ":?"; }
      }).join("|");
    } catch (e) { listed = "unread"; }
  }
  parts.push("fixtures=" + dir + "#" + crypto.createHash("sha256").update(listed).digest("hex").slice(0, 16));
  return parts.join(";");
}
export function planAreaResume(root, steps, tree, chainsPath = CHAINS_PATH, outsideNow = outsideMark()) {
  if (!TREE_SHA.test(String(tree || ""))) return { reason: "the tree is not a clean commit (" + tree + ")" };
  let base = null;
  const lines = readChainLines(chainsPath);
  for (let i = lines.length - 1; i >= 0 && !base; i--) {
    const c = lines[i];
    if (!c || c.gate !== "area" || !c.tree || !sameTreePath(c.tree, root) || !Array.isArray(c.gates)) continue;
    if (!c.head || c.head === "no commit" || !TREE_SHA.test(String(c.gitTree || ""))) continue;
    const t = gitIn(root, ["rev-parse", "--verify", "-q", c.head + "^{tree}"]);
    if (!t.ok || t.out.trim() !== c.gitTree) continue;
    if (!gitIn(root, ["merge-base", "--is-ancestor", c.head, "HEAD"]).ok) continue;
    base = c;
  }
  if (!base) return { reason: "no area run on this path of a commit under HEAD to carry on from" };
  const changed = changedSince(root, base.head);
  if (!changed) return { reason: "git could not diff " + base.head + " against HEAD" };
  const outside = changed.filter(f => !f.startsWith("tests/"));
  if (outside.length) return { reason: outside.length + " changed file(s) outside tests/ since " + base.head + ", the first " + outside[0] };
  const same = changed.length === 0;
  const done = !!base.counts && base.counts.exitCode === 0;
  const wentOn = Object.prototype.hasOwnProperty.call(base, "stop");
  const ended = wentOn ? (base.stop && base.stop.gate) || "" : "";
  const kept = wentOn ? base.gates.filter(g => !(ended && g && g.gate === ended)) : (done ? base.gates : base.gates.slice(0, -1));
  const earned = kept.filter(g => g && g.exit === 0).map(g => g.gate);
  const green = new Set(earned.concat(Array.isArray(base.carried) ? base.carried : []));
  const scan = new Set(listTestSources(root));
  for (const st of steps) scan.add(stepFile(st));
  const reaching = filesReaching(root, changed.concat(namersOf(root, changed, [...scan])), [...scan]);
  const walkers = [...scan].filter(f => { try { return WALKS_TREE.test(fs.readFileSync(path.join(root, f), "utf8")); } catch (e) { return true; } });
  const walking = filesReaching(root, walkers, [...scan]);
  const run = [], carried = [];
  /* THE SAME TREE WITH THE SAME OUTSIDE: nothing changed since the stopped run, and nothing it read from outside the tree
     (outsideMark) either, so a green floor, hygiene or argument gate has nothing new to show. An argument gate shares its gate name
     with every other run of its file, so it carries only where its file is run once in this plan. A base line with no mark
     (written before the mark) lends none of these. */
  let outsideSame = false;
  outsideSame = same && typeof base.outside === "string" && base.outside === outsideNow; /* plant:same-outside-carries */
  const runsOf = new Map();
  for (const st of steps) runsOf.set(stepFile(st), (runsOf.get(stepFile(st)) || 0) + 1);
  for (const st of steps) {
    const file = stepFile(st), name = gateName(st.file);
    const plain = !(st.args || []).length && !(st.env && Object.keys(st.env).length);
    /* THE SAME TREE (nothing changed since the stopped run, a load flake): a gate that lists a folder has nothing new to list, so it
       carries like any other. The floor, the hygiene legs and a gate with an argument carry too where the outside is unchanged
       (above); the gate that ended the run still runs, as it is not green. */
    let moved = reaching.has(file) || walking.has(file);
    if (same) moved = false; /* plant:same-tree-carries */
    const special = isFloorStep(st) || isHygiene(file) || !plain;
    const may = special ? outsideSame && runsOf.get(file) === 1 && !(st.env && Object.keys(st.env).length) : true;
    if (may && green.has(name) && !moved) carried.push(name);
    else run.push(st);
  }
  return { base, changed, steps: run, carried };
}

function showFile(root, base, file) {
  const ref = String(base || "main").split("...")[0] || "main";
  try {
    return execFileSync("git", ["show", ref + ":" + file], {
      cwd: root, encoding: "utf8", maxBuffer: 16 * 1024 * 1024, windowsHide: true,
    });
  } catch (e) {
    return null;
  }
}

/* The bytes outside every top-level scripts string. The interiors are cut, so only a real edit of the rest moves the skeleton. */
function cutScriptValues(text) {
  if (typeof text !== "string") return null;
  const cuts = [];
  const scripts = new Map();
  let i = 0;
  const n = text.length;
  const skip = () => { while (i < n && /[\t\r\n ]/.test(text[i])) i++; };
  function parseString(record) {
    if (text[i] !== '"') return null;
    const open = i;
    i++;
    let out = "";
    while (i < n) {
      const c = text[i];
      if (c === '"') {
        if (record) cuts.push([open + 1, i]);
        i++;
        return out;
      }
      if (c === "\\") {
        i++;
        if (i >= n) return null;
        const e = text[i++];
        if (e === "u") {
          const h = text.slice(i, i + 4);
          if (!/^[0-9a-fA-F]{4}$/.test(h)) return null;
          out += String.fromCharCode(parseInt(h, 16));
          i += 4;
        } else if (e === "n") out += "\n";
        else if (e === "r") out += "\r";
        else if (e === "t") out += "\t";
        else out += e;
      } else { out += c; i++; }
    }
    return null;
  }
  function parseValue(depth) {
    skip();
    if (i >= n) return false;
    const c = text[i];
    if (c === '"') return parseString(false) !== null;
    if (c === "{") {
      i++;
      skip();
      if (text[i] === "}") { i++; return true; }
      while (i < n) {
        skip();
        if (text[i] !== '"') return false;
        const key = parseString(false);
        if (key === null) return false;
        skip();
        if (text[i] !== ":") return false;
        i++;
        if (depth === 0 && key === "scripts") { if (!parseScripts()) return false; }
        else if (!parseValue(depth + 1)) return false;
        skip();
        if (text[i] === ",") { i++; continue; }
        if (text[i] === "}") { i++; return true; }
        return false;
      }
      return false;
    }
    if (c === "[") {
      i++;
      skip();
      if (text[i] === "]") { i++; return true; }
      while (i < n) {
        if (!parseValue(depth + 1)) return false;
        skip();
        if (text[i] === ",") { i++; continue; }
        if (text[i] === "]") { i++; return true; }
        return false;
      }
      return false;
    }
    const m = /^(?:true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(text.slice(i));
    if (!m) return false;
    i += m[0].length;
    return true;
  }
  function parseScripts() {
    skip();
    if (text[i] !== "{") return false;
    i++;
    skip();
    if (text[i] === "}") { i++; return true; }
    while (i < n) {
      skip();
      if (text[i] !== '"') return false;
      const key = parseString(false);
      if (key === null) return false;
      skip();
      if (text[i] !== ":") return false;
      i++;
      skip();
      if (text[i] !== '"') return false;
      const val = parseString(true);
      if (val === null) return false;
      scripts.set(key, val);
      skip();
      if (text[i] === ",") { i++; continue; }
      if (text[i] === "}") { i++; return true; }
      return false;
    }
    return false;
  }
  skip();
  if (!parseValue(0)) return null;
  skip();
  if (i !== n) return null;
  let skeleton = "";
  let at = 0;
  for (const [a, b] of cuts.slice().sort((p, q) => p[0] - q[0])) {
    skeleton += text.slice(at, a);
    at = b;
  }
  skeleton += text.slice(at);
  return { skeleton, scripts };
}

function scriptEntries(value) {
  const entries = [];
  for (const part of String(value).split("&&")) {
    const raw = part.trim().replace(/\s+/g, " ");
    if (!raw) continue;
    const m = /^node\s+(\S+)(?:\s+(.*))?$/.exec(raw);
    if (!m) entries.push({ kind: "other", raw, file: "", args: [] });
    else {
      const file = m[1].replace(/^\.\//, "").replace(/\\/g, "/");
      const args = m[2] ? m[2].split(" ").filter(Boolean) : [];
      entries.push({ kind: "node", raw, file, args });
    }
  }
  return entries;
}

function alignNodeEntries(before, after) {
  const count = (list) => {
    const m = new Map();
    for (const e of list) m.set(e.raw, (m.get(e.raw) || 0) + 1);
    return m;
  };
  const inter = new Map();
  const bc = count(before);
  const ac = count(after);
  for (const [raw, n] of bc) inter.set(raw, Math.min(n, ac.get(raw) || 0));
  const take = (list) => {
    const bag = new Map(inter);
    const kept = [];
    const rest = [];
    for (const e of list) {
      const n = bag.get(e.raw) || 0;
      if (n > 0) { bag.set(e.raw, n - 1); kept.push(e.raw); }
      else rest.push(e);
    }
    return { kept, rest };
  };
  const b = take(before);
  const a = take(after);
  if (b.kept.join("\0") !== a.kept.join("\0")) return null;
  if (b.rest.some(e => e.kind !== "node") || a.rest.some(e => e.kind !== "node")) return null;
  const removedFiles = new Set(b.rest.map(e => e.file));
  if (a.rest.some(e => removedFiles.has(e.file))) return null;
  return { added: a.rest, removed: b.rest };
}

/* A package.json edit is confined when only whole node entries were added or removed inside script values. */
export function scriptChainEdit(baseText, headText) {
  const base = cutScriptValues(baseText);
  const head = cutScriptValues(headText);
  if (!base || !head) return { confined: false, reason: "package.json does not parse", added: [], removed: [] };
  if (base.skeleton !== head.skeleton) return { confined: false, reason: "bytes outside the script values differ", added: [], removed: [] };
  const added = [];
  const removed = [];
  const names = new Set([...base.scripts.keys(), ...head.scripts.keys()]);
  for (const name of names) {
    if (!base.scripts.has(name) || !head.scripts.has(name)) {
      return { confined: false, reason: "a script was added or removed", added: [], removed: [] };
    }
    const b = base.scripts.get(name);
    const h = head.scripts.get(name);
    if (b === h) continue;
    const aligned = alignNodeEntries(scriptEntries(b), scriptEntries(h));
    if (!aligned) return { confined: false, reason: "a script reorders or changes an entry", added: [], removed: [] };
    added.push(...aligned.added);
    removed.push(...aligned.removed);
  }
  return { confined: true, added, removed };
}

function appendTextScans(steps, addedFiles, windowGates, root, changed, gf) {
  const scans = gf && gf.SCANS;
  const match = gf && gf.globMatches;
  if (!scans || typeof match !== "function") return;
  const files = changed.map(normRel);
  for (const leg of Object.keys(scans)) {
    const globs = scans[leg];
    if (!Array.isArray(globs) || !globs.length) continue;
    if (!files.some(f => globs.some(g => match(g, f)))) continue;
    const abs = path.join(root, leg);
    if (!fs.existsSync(abs)) continue;
    let kind = "node";
    try { if (typeof gf.windowKind === "function") kind = gf.windowKind(abs); } catch (e) { kind = "node"; }
    if (kind === "window") {
      if (!windowGates.includes(leg)) {
        windowGates.push(leg);
        console.log("gate-run area: window gate " + leg + " left out, walled: argued separately");
      }
      continue;
    }
    if (!addedFiles.has(leg)) {
      steps.push({ script: "area", cmd: "node " + leg, file: leg, args: [], note: "reads a changed file as text" }); /* plant:text-scan */
      addedFiles.add(leg);
    }
  }
}

/* A WALLED GATE'S NODE ARM RUNS (a window gate's node half otherwise never ran at a merge when the second
   half opened a window). A window gate left out whose header names a
   "gate-node-arm:" (tools/gates-for.mjs nodeArmOf) has that arm run, with no window; the gate stays walled for the rest. */
function appendNodeArms(steps, addedFiles, windowGates, root, gf) {
  if (!gf || typeof gf.nodeArmOf !== "function") return;
  for (const leg of windowGates) {
    let arm = null;
    try { arm = gf.nodeArmOf(path.join(root, leg)); } catch (e) { arm = null; }
    if (!arm || addedFiles.has(leg)) continue;
    const cmd = "node " + leg + " " + arm.join(" ");
    steps.push({ script: "area", cmd, file: leg, args: arm.slice(), note: "the walled gate's node arm" }); /* plant:node-arm */
    addedFiles.add(leg);
    console.log("gate-run area: window gate " + leg + " runs its node arm alone: " + cmd);
  }
}

function closePlan(root, wholeChain, changed, gf, reason, extra) {
  const changedSet = new Set((changed || []).map(normRel));
  const leave = (file) => {
    const rel = normRel(file);
    if (leftToRelease(rel, [...changedSet], gf && gf.GATE_TOOLS ? gf.GATE_TOOLS : [])) return "visual";
    /* RELEASE_ONLY_LEGS is honoured on the mapped path. A fail-closed plan used to
       run the whole npm test chain, which put tests/gate-run.mjs on area runs whose
       diff never reached that leg. The release profile still runs them. */
    if (RELEASE_ONLY_LEGS.includes(rel) && !changedSet.has(rel)) return "release-only";
    return "";
  };
  const visualOut = wholeChain.filter(s => leave(s.file) === "visual");
  const releaseOut = wholeChain.filter(s => leave(s.file) === "release-only");
  if (visualOut.length) console.log("gate-run area: " + visualOut.length + " visual or harness leg(s) left to the release profile");
  if (releaseOut.length) console.log("gate-run area: " + releaseOut.length + " release-only leg(s) left to the release profile");
  const steps = withFloor(root, wholeChain.filter(s => !leave(s.file)));
  const added = new Set(steps.map(s => normRel(s.file)));
  const walled = [];
  appendTextScans(steps, added, walled, root, changed, gf);
  appendNodeArms(steps, added, walled, root, gf);
  return Object.assign({ failClosed: true, reason, steps, walled }, extra || {});
}

/* A STALE FETCH IS REFUSED, NOT READ. A leg that reads engine/pinned/ judges the engine the fetch wrote there, so a fetch at another
   commit than tools/engine-pin would have it judge the wrong engine. The manifest and the pin are read by tools/engine-fetch.mjs's own
   MANIFEST and readPin. Returns null where there is nothing to refuse: no engine/pinned/ or no manifest in it (each leg says that
   itself), or the two pins equal; { note } where the two cannot be compared (the fetch or the pin unreadable, which other legs judge);
   else { fetched, pin }. */
export async function staleFetch(root) {
  const pinned = path.join(root, "engine", "pinned");
  if (!fs.existsSync(pinned)) return null;
  let F;
  try { F = await import(pathToFileURL(path.join(root, "tools", "engine-fetch.mjs")).href); }
  catch (e) { return { note: "the fetch's pin is not compared: tools/engine-fetch.mjs cannot be loaded: " + String(e && e.message || e).split("\n")[0] }; }
  const manifest = path.join(pinned, F.MANIFEST);
  if (!fs.existsSync(manifest)) return null;
  let pin;
  try { pin = F.readPin(path.join(root, "tools", "engine-pin")).pin; }
  catch (e) { return { note: "the fetch's pin is not compared: " + String(e && e.message || e).split("\n")[0] }; }
  let fetched = null;
  try { fetched = JSON.parse(fs.readFileSync(manifest, "utf8")).pin; } catch (e) { fetched = null; }
  if (fetched === pin) return null;
  return { fetched: typeof fetched === "string" && fetched ? fetched : "an unreadable " + F.MANIFEST, pin };
}

/* The gate files of these steps that read engine/pinned/, by gates-for's reach (PIN-READ, PINNED-DIR, PINNED-OPEN): a file or a folder
   under it in the gate's closure. A step gates-for does not name, or every step where gates-for cannot be read, is taken as a reader. */
export function pinnedReaders(root, steps, gf) {
  const files = [...new Set(steps.map(stepFile))];
  let tree = null;
  try { tree = gf && typeof gf.analyzeTree === "function" ? gf.analyzeTree(root) : null; } catch (e) { tree = null; }
  if (!tree) return files;
  const byRel = new Map(tree.gates.map(g => [g.rel, g]));
  const under = x => x === "engine/pinned/" || x.startsWith("engine/pinned/");
  return files.filter(f => { const g = byRel.get(f); return !g || [...g.files].some(under) || [...g.dirs].some(under); });
}

/* A PIN MOVE IS PLANNED BY WHAT MOVED IN THE ENGINE. tools/engine-pin is shared, so a move still fails closed to the whole
   chain unless all of this holds: both pins are read in an engine repository (ETIUDA_ENGINE_REPO, the sibling checkout, or the
   fetch's mirror; no network), the fetched set is tools/engine-modules.txt resolved at each pin by the fetch's own resolver, no
   ?build path is built from source, and every fetched file that changed, with every file the fetch derives under engine/pinned,
   is mapped by gates-for as engine/pinned/<path> to a leg that runs. A changed file outside the fetched set plans only the pin's
   own legs: the gates whose own closure names tools/engine-pin, the module list or tools/engine-fetch.mjs, which is how a leg
   reads the engine by git; the pin's SCANS legs come with the pin as a changed file. Returns null when this does not apply,
   { reason } to fail closed, else the rows to plan from. */
async function planPinMove(root, changed, base, gf) {
  const PIN = "tools/engine-pin";
  const rels = (changed || []).map(normRel);
  if (!rels.includes(PIN) || !gf || typeof gf.isSharedCode !== "function") return null;
  if (rels.some(f => f !== PIN && gf.isSharedCode(f))) return null;
  const no = (why) => ({ reason: "engine pin move: " + why });
  if (rels.includes("tools/engine-modules.txt")) return no("the module list moved with the pin");
  if (typeof gf.directReaders !== "function" || typeof gf.gatesFor !== "function") return no("gates-for cannot name the pin's legs");
  let F;
  try { F = await import(pathToFileURL(path.join(root, "tools", "engine-fetch.mjs")).href); }
  catch (e) { return no("tools/engine-fetch.mjs cannot be loaded: " + e.message); }
  const range = String(base || "main");
  const headRef = range.includes("...") ? range.split("...")[1] : "";
  const oldText = showFile(root, range, PIN);
  let newText = null;
  if (headRef && headRef !== "HEAD") newText = showFile(root, headRef, PIN);
  else { try { newText = fs.readFileSync(path.join(root, PIN), "utf8"); } catch (e) { newText = null; } }
  let oldPin, newPin, specs;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-pin-move-"));
  try {
    const pinOf = (text, name) => {
      if (text == null) throw new Error("the " + name + " pin file cannot be read");
      fs.writeFileSync(path.join(tmp, name), text);
      return F.readPin(path.join(tmp, name)).pin;
    };
    oldPin = pinOf(oldText, "old");
    newPin = pinOf(newText, "new");
    specs = F.readList(path.join(root, "tools", "engine-modules.txt"));
  } catch (e) {
    return no(e.message);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  const repo = [process.env.ETIUDA_ENGINE_REPO, path.resolve(root, "..", "etiuda-desk"), path.join(root, "scratch", "engine-mirror.git")]
    .find(d => d && fs.existsSync(d) && F.gitText(d, ["rev-parse", "--git-dir"]).status === 0);
  if (!repo) return no("no engine repository to read both pins in");
  for (const pin of [oldPin, newPin]) if (!F.hasCommit(repo, pin)) return no("the engine repository at " + repo + " has no commit " + pin);
  let fetchedSet, engineChanged;
  try {
    const at = [oldPin, newPin].map(pin => F.resolveSpecs(repo, pin, specs));
    if (at.some(r => r.buildNeeded.length)) return no("a ?build path is absent from a pin's tree, so it is built from that pin's source");
    fetchedSet = new Set(at.flatMap(r => r.entries.map(e => e[0])));
    const d = F.gitText(repo, ["diff", "--name-only", "--no-renames", "-z", oldPin, newPin]);
    if (d.status !== 0) return no("git diff of the two pins failed: " + d.err);
    engineChanged = d.out.split("\0").filter(Boolean);
  } catch (e) {
    return no(e.message);
  }
  const fetched = engineChanged.filter(f => fetchedSet.has(f));
  const unfetched = engineChanged.filter(f => !fetchedSet.has(f));
  const virtual = fetched.map(f => "engine/pinned/" + f);
  if (fetched.length) {
    const pinnedDir = path.join(root, "engine", "pinned");
    if (!fs.existsSync(path.join(pinnedDir, F.MANIFEST))) return no("engine/pinned holds no fetch, so what the fetch derives cannot be named");
    const walk = (dir, pre) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory()
      ? walk(path.join(dir, e.name), pre + e.name + "/") : [pre + e.name]);
    for (const rel of walk(pinnedDir, "")) if (!fetchedSet.has(rel)) virtual.push("engine/pinned/" + rel);
  }
  let rows, own;
  try {
    rows = virtual.length ? gf.gatesFor(root, virtual) : [];
    own = gf.directReaders(root, [PIN, "tools/engine-modules.txt", "tools/engine-fetch.mjs"]);
  } catch (e) {
    return no("gates-for failed: " + e.message);
  }
  const runs = (r) => r.kind !== "window" && r.gate !== "tools/gate-run.mjs" && !VISUAL_SET.has(r.gate)
    && !NOT_MERGE_SET.has(r.gate) && !RELEASE_ONLY_LEGS.includes(r.gate);
  for (const v of virtual) {
    if (!rows.some(r => runs(r) && r.chains.some(c => c.file === v))) return no(v + " moved with the pin and maps to no leg that runs");
  }
  console.log("gate-run area: the engine pin moves " + oldPin.slice(0, 8) + ".." + newPin.slice(0, 8) + ": " + engineChanged.length
    + " engine file(s) changed, " + fetched.length + " fetched, " + unfetched.length + " not fetched; "
    + virtual.length + " engine/pinned path(s) mapped, " + own.length + " gate(s) of the pin's own");
  return { rows: rows.concat(own), oldPin, newPin, engineChanged, fetched, unfetched, virtual };
}

export async function planAreaRun(root, changed, pkg, base = "main") {
  const gf = await loadGatesFor();
  const isSharedCode = gf && gf.isSharedCode ? gf.isSharedCode : () => false;
  const isProductFile = gf && gf.isProductFile ? gf.isProductFile : () => false;
  const isRelayCode = gf && gf.isRelayCode ? gf.isRelayCode : () => false;
  const gatesFor = gf && gf.gatesFor ? gf.gatesFor : () => [];

  const testSteps = parseStepsFromScript(pkg, "test");
  const wholeChain = testSteps.length ? testSteps : Object.keys(pkg.scripts || {}).flatMap(s => parseStepsFromScript(pkg, s));

  /* A diff confined to the gate tools runs their own legs and the floor (rule 1), not the whole run. */
  const toolsOnly = !!(gf && typeof gf.isGateToolsOnly === "function" && gf.isGateToolsOnly(changed));
  if (toolsOnly) console.log("gate-run area: the diff is confined to the gate tools, so their own legs and the floor run (rule 1)");

  /* An unchanged package.json, or one whose edit is not a whole script entry, still fails closed. */
  let scriptEdit = null;
  if (changed.some(f => normRel(f) === "package.json")) {
    const baseText = showFile(root, base, "package.json");
    let headText = null;
    try { headText = fs.readFileSync(path.join(root, "package.json"), "utf8"); } catch (e) { headText = null; }
    scriptEdit = (baseText == null || headText == null)
      ? { confined: false, reason: "the base package.json cannot be read", added: [], removed: [] }
      : scriptChainEdit(baseText, headText);
  }
  const acceptedScript = !!(scriptEdit && scriptEdit.confined && (scriptEdit.added.length || scriptEdit.removed.length));

  const pinMove = toolsOnly ? null : await planPinMove(root, changed, base, gf);
  if (pinMove && pinMove.reason) {
    return closePlan(root, wholeChain, changed, gf, "fail-closed to whole chain: " + pinMove.reason, { plan: "fail-closed: tools/engine-pin" });
  }
  for (const f of toolsOnly ? [] : changed) {
    if (isSharedCode(f)) {
      if (normRel(f) === "package.json" && acceptedScript) continue; /* plant:script-chain */
      if (pinMove && normRel(f) === "tools/engine-pin") continue; /* plant:pin-narrow */
      return closePlan(root, wholeChain, changed, gf, "fail-closed to whole chain: change in shared code " + f,
        { plan: "fail-closed: " + normRel(f) });
    }
  }

  /* A file runs the legs gates-for maps it to. */
  const gatedChanged = changed.filter(f => !(acceptedScript && normRel(f) === "package.json"))
    .filter(f => !(pinMove && normRel(f) === "tools/engine-pin"));
  let rows = [];
  if (!toolsOnly) { try { rows = gatesFor(root, gatedChanged); } catch { rows = []; } }
  if (pinMove) rows = rows.concat(pinMove.rows);

  /* A window gate is walled (rule 13's window wall): it runs only when argued, never picked up by a merge, as the whole run
     never runs one. The area run names it and leaves it out, so it stays a subset of the whole run plus the floor. */
  const windowGates = [...new Set(rows.filter(r => r.kind === "window").map(r => r.gate))];
  for (const w of windowGates) console.log("gate-run area: window gate " + w + " left out, walled: argued separately");
  const gateFiles = new Set(rows.filter(r => r.kind !== "window").map(r => r.gate));
  const steps = [];
  const addedFiles = new Set();
  const gaps = [];

  const plantHold = { script: "area", cmd: "node tests/plant-hold.mjs", file: "tests/plant-hold.mjs", args: [] };
  /* The bracket's second half: the engine's tests/plant-compare.mjs, or Studio's tests/plant-hold.mjs --compare. */
  const plantCompare = fs.existsSync(path.join(root, "tests", "plant-compare.mjs"))
    ? { script: "area", cmd: "node tests/plant-compare.mjs", file: "tests/plant-compare.mjs", args: [] }
    : { script: "area", cmd: "node tests/plant-hold.mjs --compare", file: "tests/plant-hold.mjs", args: ["--compare"] };

  if (fs.existsSync(path.join(root, "tests", "plant-hold.mjs"))) {
    steps.push(plantHold);
    addedFiles.add("tests/plant-hold.mjs");
  }

  if (toolsOnly) {
    for (const g of gf.GATE_TOOLS.filter(t => t.startsWith("tests/"))) {
      if (fs.existsSync(path.join(root, g)) && !addedFiles.has(g)) {
        steps.push({ script: "area", cmd: "node " + g, file: g, args: [], note: "the gate tools' own legs" });
        addedFiles.add(g);
      }
    }
  }

  /* A test file added, removed or renamed selects chain-split, which holds every test file to a chain (gates-for's
     testsListChanged). */
  if (gf && typeof gf.testsListChanged === "function" && gf.testsListChanged(root, changed, base)
      && fs.existsSync(path.join(root, "tests", "chain-split.mjs")) && !addedFiles.has("tests/chain-split.mjs")) {
    steps.push({ script: "area", cmd: "node tests/chain-split.mjs", file: "tests/chain-split.mjs", args: [],
      note: "a test file added, removed or renamed" });
    addedFiles.add("tests/chain-split.mjs");
  }

  /* A confined script edit selects each added file, the gates that read it, and chain-split. A removed entry selects chain-split only. */
  if (acceptedScript && fs.existsSync(path.join(root, "tests", "chain-split.mjs")) && !addedFiles.has("tests/chain-split.mjs")) {
    steps.push({ script: "area", cmd: "node tests/chain-split.mjs", file: "tests/chain-split.mjs", args: [],
      note: "a script chain gained or lost an entry" });
    addedFiles.add("tests/chain-split.mjs");
  }
  if (acceptedScript) {
    for (const e of scriptEdit.added) {
      const abs = path.join(root, e.file);
      let kind = "node";
      try {
        if (gf && typeof gf.windowKind === "function" && fs.existsSync(abs)) kind = gf.windowKind(abs);
      } catch (err) { kind = "node"; }
      if (kind === "window") {
        if (!windowGates.includes(e.file)) {
          windowGates.push(e.file);
          console.log("gate-run area: window gate " + e.file + " left out, walled: argued separately");
        }
        continue; /* plant:window-entry */
      }
      if (fs.existsSync(abs) && !addedFiles.has(e.file)) {
        const tail = e.args.length ? " " + e.args.join(" ") : "";
        steps.push({ script: "area", cmd: "node " + e.file + tail, file: e.file, args: e.args.slice() });
        addedFiles.add(e.file);
      }
      let mapped = [];
      try { mapped = gatesFor(root, [e.file]); } catch (err) { mapped = []; }
      for (const row of mapped) {
        if (row.kind === "window") {
          if (!windowGates.includes(row.gate)) {
            windowGates.push(row.gate);
            console.log("gate-run area: window gate " + row.gate + " left out, walled: argued separately");
          }
          continue;
        }
        if (row.gate === "tools/gate-run.mjs") continue;
        if (!addedFiles.has(row.gate) && fs.existsSync(path.join(root, row.gate))) {
          steps.push({ script: "area", cmd: "node " + row.gate, file: row.gate, args: [] });
          addedFiles.add(row.gate);
        }
      }
    }
  }

  let addedProductCore = false;
  for (const f of changed) {
    if (acceptedScript && normRel(f) === "package.json") continue;
    if (isProductFile(f) && !isRelayCode(f)) {
      const hit = rows.some(r => r.chains && r.chains.some(c => c.file === f || c.file.endsWith(f)));
      if (!hit) {
        gaps.push(f);
        if (!PRODUCT_CORE.length) {
          console.log("gate-run area: unmapped product file " + f + ", recorded as a gates-for gap; no product core is named, so the whole run");
          return closePlan(root, wholeChain, changed, gf,
            "fail-closed to whole chain: unmapped product file " + f + " and no product core named",
            { gaps: [f], plan: "fail-closed: " + normRel(f) });
        }
        if (!addedProductCore) {
          console.log("gate-run area: unmapped product file " + f + ", adding product core and recording gates-for gap");
          for (const core of PRODUCT_CORE) {
            if (fs.existsSync(path.join(root, core.file)) && !addedFiles.has(core.file)) {
              steps.push({ script: "area", cmd: core.cmd, file: core.file, args: core.args || [] });
              addedFiles.add(core.file);
            }
          }
          addedProductCore = true;
        }
      }
    }
  }

  const relayChanged = changed.filter(isRelayCode);
  let hasUnmappedRelay = false;
  for (const f of relayChanged) {
    const hit = rows.some(r => r.chains && r.chains.some(c => c.file === f || c.file.endsWith(f)));
    if (!hit) {
      hasUnmappedRelay = true;
      gaps.push(f);
    }
  }

  const GENERIC_SCANNERS = new Set([
    "tests/chain-split.mjs",
    "tests/engine-selftest.js",
    "tests/gates-for.mjs",
    "tests/leg-ids.js",
    "tests/log-hygiene-selftest.js",
    "tests/result-line.mjs",
    "tests/sbom.mjs",
    "tests/text-scan-selftest.js",
  ]);

  const releaseOnlySet = new Set(RELEASE_ONLY_LEGS);
  for (const g of gateFiles) {
    if (g === "tests/plant-hold.mjs" || g === "tests/plant-compare.mjs") continue;
    /* The runner is never its own leg: gates-for names it as a gate because an npm script runs it, and called bare it
       refuses with 78. Its own legs are its tests (16p). */
    if (g === "tools/gate-run.mjs") continue; /* plant:runner-self */
    if (releaseOnlySet.has(g)) {
      if (g === "tests/engine-selftest.js" && changed.includes("tools/pre-commit")) {
        // keep
      } else if (changed.includes(g)) {
        // keep
      } else {
        continue;
      }
    }
    if (GENERIC_SCANNERS.has(g) && !changed.includes(g)) continue;
    if (NOT_MERGE_SET.has(g)) { console.log("gate-run area: " + g + " is a packaging tool, not a merge gate"); continue; }
    { const why = leftToRelease(g, changed, gf.GATE_TOOLS); if (why) { console.log("gate-run area: " + why + " " + g + " left to the release profile"); continue; } }
    if (!addedFiles.has(g)) {
      steps.push({ script: "area", cmd: "node " + g, file: g, args: [] });
      addedFiles.add(g);
    }
  }

  /* Unmapped relay files are added after the relay-studio step is narrowed, so a part already in that
     pass is not scheduled a second time. */

  for (const f of FLOOR) {
    if (fs.existsSync(path.join(root, f.file)) && !addedFiles.has(f.file)) {
      steps.push({ script: "area", cmd: f.cmd, file: f.file, args: f.args || [] });
      addedFiles.add(f.file);
    }
  }

  if (fs.existsSync(path.join(root, plantCompare.file))) steps.push(plantCompare);

  appendTextScans(steps, addedFiles, windowGates, root, changed, gf);
  appendNodeArms(steps, addedFiles, windowGates, root, gf);
  narrowRelayStudio(steps, root, changed, gf, isRelayCode);
  if (hasUnmappedRelay) addUnmappedRelay(steps, root);
  return { failClosed: false, reason: "", plan: toolsOnly ? "gate tools" : "mapped", steps, gaps, walled: windowGates };
}

function relayOnlyScheduled(steps) {
  const scheduled = new Set();
  for (const s of steps) {
    if (normRel(s.file) !== "tests/relay-studio.mjs") continue;
    const only = s.env && s.env.RELAY_STUDIO_ONLY;
    if (!only) continue;
    for (const id of String(only).split(",")) {
      const name = id.trim();
      if (name) scheduled.add(name);
    }
  }
  return scheduled;
}

/* A bare tests/relay-studio.mjs step runs every part. Replace it with the parts that read the diff,
   leaving out the release-only parts. The suite's own change runs every part that is not release-only.
   A relay file keeps rs9 and rs9k on that pass. No part means the step goes, and the file stays marked
   added so a text scan does not put the bare step back. */
function narrowRelayStudio(steps, root, changed, gf, isRelayCode) {
  const bare = [];
  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    if (normRel(s.file) !== "tests/relay-studio.mjs") continue;
    if (s.env && s.env.RELAY_STUDIO_ONLY) continue;
    bare.push(i);
  }
  if (!bare.length) return;
  if (!gf || typeof gf.relayStudioParts !== "function" || typeof gf.relayStudioPartIds !== "function") return;
  const order = gf.relayStudioPartIds(root);
  const own = changed.some(f => normRel(f) === "tests/relay-studio.mjs");
  let chosen;
  if (own) {
    chosen = order.filter(id => !RELEASE_ONLY_PART_SET.has(id));
  } else {
    const hit = new Set(gf.relayStudioParts(root, changed.map(normRel)));
    if (changed.some(f => isRelayCode(normRel(f)))) {
      hit.add("rs9");
      hit.add("rs9k");
    }
    chosen = order.filter(id => hit.has(id) && !RELEASE_ONLY_PART_SET.has(id));
  }
  if (!chosen.length) {
    for (let k = bare.length - 1; k >= 0; k--) steps.splice(bare[k], 1);
    console.log("gate-run area: no relay-studio part reads this diff");
    return;
  }
  const first = bare[0];
  steps[first] = Object.assign({}, steps[first], {
    args: (steps[first].args || []).slice(),
    env: Object.assign({}, steps[first].env, { RELAY_STUDIO_ONLY: chosen.join(",") }),
    note: "relay-studio parts (" + chosen.length + ")",
  });
  for (let k = bare.length - 1; k >= 1; k--) steps.splice(bare[k], 1);
  console.log("gate-run area: relay-studio runs " + chosen.length + " part(s)");
}

function addUnmappedRelay(steps, root) {
  console.log("gate-run area: relay file changed, adding relay core (" + RELAY_CORE.length + " " + (RELAY_CORE.every((c) => c.leg === "whole") ? "files" : "legs") + ")");
  const file = "tests/relay-studio.mjs";
  if (!fs.existsSync(path.join(root, file))) return;
  const scheduled = relayOnlyScheduled(steps);
  for (const core of RELAY_CORE) {
    if (scheduled.has(core.leg)) continue;
    steps.push({
      script: "area",
      cmd: "node " + core.file,
      file: core.file,
      args: [],
      env: core.env,
      note: "relay core: " + core.step + " (" + core.leg + ")",
    });
  }
  if (!scheduled.has("rs9k") && !RELEASE_ONLY_PART_SET.has("rs9k")) {
    steps.push({
      script: "area",
      cmd: "node " + file,
      file,
      args: [],
      env: { RELAY_STUDIO_ONLY: "rs9k" },
      note: "relay privacy: rs9k",
    });
  }
}

function git(args) {
  try { return execFileSync("git", args, { cwd: ROOT, encoding: "utf8" }).trim(); }
  catch (e) { return ""; }
}

function gitBlobHash(relPath) {
  const sha = git(["hash-object", relPath]);
  if (/^[0-9a-f]{40}$/.test(sha)) return sha;
  try {
    const buf = fs.readFileSync(path.resolve(ROOT, relPath));
    const header = Buffer.from("blob " + buf.length + "\0");
    return crypto.createHash("sha1").update(header).update(buf).digest("hex");
  } catch (e) {
    return "";
  }
}

function gitTree() {
  const top = git(["rev-parse", "--path-format=absolute", "--show-toplevel"]);
  if (!top || !sameFolder(top, ROOT)) return "no git";
  if (git(["--no-optional-locks", "status", "--porcelain", "--untracked-files=normal",
           "--ignore-submodules=none"]).length) return "uncommitted changes";
  if (git(["ls-files", "-v"]).split(/\r?\n/).some(l => /^(S|[a-z]) /.test(l))) return "uncommitted changes";
  return git(["rev-parse", "HEAD^{tree}"]) || "no commit";
}

const SKIP_DIRS = new Set([".git", "node_modules", ".plant-hold", "dist"]);

function walkInto(dir, prefix, out) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return; }
  for (const e of entries) {
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      walkInto(path.join(dir, e.name), prefix + e.name + "/", out);
    } else if (e.isFile()) out.push(prefix + e.name);
  }
}

function sleepMs(ms) {
  try {
    const buf = new Int32Array(new SharedArrayBuffer(4));
    Atomics.wait(buf, 0, 0, ms);
  } catch (e) {
    const end = Date.now() + ms;
    while (Date.now() < end) {}
  }
}

let gitCallIndex = 0;

function treeFiles() {
  let listed = "";
  let gitAnswered = false;
  const attempts = 4;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      if (process.env.ETIUDA_GIT_FAIL_ALWAYS === "1") {
        throw new Error("git did not answer (stub)");
      }
      if (process.env.ETIUDA_GIT_FAIL_CALL === String(gitCallIndex)) {
        throw new Error("git failed on call " + gitCallIndex + " (stub)");
      }
      if (process.env.ETIUDA_GIT_FAIL_AFTER === "1" && gitCallIndex > 0) {
        throw new Error("git did not answer while gate ran (stub)");
      }
      listed = execFileSync("git", ["ls-files", "-z", "-c", "-o", "--exclude-standard"],
        { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
      gitAnswered = true;
      break;
    } catch (e) {
      listed = "";
      if (attempt < attempts - 1) sleepMs(250);
    }
  }
  gitCallIndex++;
  const names = gitAnswered ? [...new Set(listed.split("\0").filter(Boolean))] : [];
  if (gitAnswered && names.length) return { how: "git ls-files -co --exclude-standard", files: names.sort(), unmerged: unmergedPaths() };
  const out = [];
  walkInto(ROOT, "", out);
  return { how: "walk skipping .git, node_modules, .plant-hold and dist", files: out.sort(), unmerged: 0, gitFailed: !gitAnswered };
}

function unmergedPaths() {
  let listed = "";
  try {
    listed = execFileSync("git", ["ls-files", "-z", "-u"], { cwd: ROOT, encoding: "utf8", maxBuffer: 1 << 28 });
  } catch (e) { return 0; }
  return new Set(listed.split("\0").filter(Boolean).map(l => l.slice(l.indexOf("\t") + 1))).size;
}

function fingerprint() {
  const { how, files, unmerged, gitFailed } = treeFiles();
  const per = new Map();
  const whole = crypto.createHash("sha256");
  let bytes = 0;
  for (const f of files) {
    let buf = null;
    try { buf = fs.readFileSync(path.join(ROOT, f)); } catch (e) { buf = null; }
    const d = buf === null ? "gone" : crypto.createHash("sha256").update(buf).digest("hex");
    if (buf !== null) bytes += buf.length;
    per.set(f, d);
    whole.update(f); whole.update("\0"); whole.update(d); whole.update("\0");
  }
  return { how, hash: whole.digest("hex").slice(0, 16), count: files.length, bytes, per, unmerged, gitFailed: !gitFailed ? false : true };
}

function movedFiles(before, after) {
  const names = new Set();
  for (const f of before.per.keys()) names.add(f);
  for (const f of after.per.keys()) names.add(f);
  const moved = [];
  for (const f of names) {
    const a = before.per.get(f), b = after.per.get(f);
    if (a !== b) moved.push(f + (a === undefined ? " (appeared)" : b === undefined ? " (vanished)"
      : b === "gone" ? " (removed)" : a === "gone" ? " (restored)" : ""));
  }
  return moved.sort();
}

const gateName = file => file.replace(/\\/g, "/").replace(/\.(mjs|js|cjs)$/, "").replace(/[^A-Za-z0-9]+/g, "-");
const pad = (n, w) => String(n).padStart(w || 2, "0");
const stamp = d => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate())
  + "T" + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds()) + "-" + pad(d.getMilliseconds(), 3);

const RESERVED = ["ok", "fail", "exitCode"];

/* A RED NAMES ITSELF IN ITS RECORD: three team-lock reds under load held counts only, and the
   leg was green alone, so nothing said which check had failed. A red gate's record keeps each FAIL line, the indented lines that
   follow it (where a leg prints its state), any SUITE DID NOT COMPLETE and any SHELL DID NOT START, at most 40 lines of at most
   400 characters. A test's own output only: fixtures are invented, and the record stays on this machine. */
function failLinesOf(out) {
  const lines = String(out || "").split(/\r?\n/);
  const kept = [];
  let follow = 0;
  for (const l of lines) {
    if (kept.length >= 40) break;
    if (/^\s*FAIL\b/.test(l) || /SUITE DID NOT COMPLETE/.test(l) || /SHELL DID NOT START:/.test(l)) { kept.push(l.slice(0, 400)); follow = 3; continue; } /* plant:fail-lines */
    if (follow > 0 && /^\s{5,}\S/.test(l)) { kept.push(l.slice(0, 400)); follow--; continue; }
    follow = 0;
  }
  return kept;
}

/** Why a step that names its legs (an env key ending _ONLY with a value) ran none, or "" when it ran some. A leg list whose names
 *  match nothing exits 0 with no checks, and that is no green. Only a clean exit is read: a red already says so. */
export function namedListRanNone(step, counts) {
  const named = Object.keys(step.env || {}).filter(k => /_ONLY$/.test(k) && String(step.env[k]).trim());
  if (!named.length || counts.exitCode !== 0) return "";
  const ran = [counts.checks, counts.asserted, counts.ok].find(v => typeof v === "number");
  if (ran > 0) return "";
  return named.map(k => k + "=" + step.env[k]).join(" ") + " ran no checks";
}

function countsOf(out, exit) {
  const lines = out.split(/\r?\n/);
  const counts = {};
  let from = "none";
  const ok = lines.filter(l => /^ {2}ok {2,}/.test(l)).length;
  const bad = lines.filter(l => /^ {2}FAIL[ :]/.test(l)).length;
  if (ok || bad) { counts.ok = ok; counts.fail = bad; from = "ok/FAIL lines"; }
  const clashed = [];
  let declared = false;
  for (const l of lines) {
    const m = /^#counts((?:\s+[A-Za-z][A-Za-z0-9_]*=-?\d+)+)\s*$/.exec(l.trim());
    if (!m) continue;
    for (const pair of m[1].trim().split(/\s+/)) {
      const [k, v] = pair.split("=");
      const n = Number(v);
      const taken = (k in counts && counts[k] !== n) || RESERVED.indexOf(k) > -1;
      if (taken && clashed.indexOf(k) < 0) clashed.push(k);
      counts[k] = n;
    }
    declared = true;
  }
  if (declared) from = from === "none" ? "declared" : from + " and declared";
  counts.lines = lines.filter(l => l.trim() !== "").length;
  counts.exitCode = exit;
  return { counts, from, clashed };
}

/* EACH STEP'S SCRATCH IS ITS OWN, AND GOES WITH IT. A leg makes its labs under os.tmpdir(), and most never remove them: one
   night left 757 folders in %TEMP%, one kind 89 MB apiece. So each step runs with TEMP, TMP and TMPDIR set to a folder this runner
   makes for it (a step or a caller that names its own TEMP keeps it), removed when the step ends green, by the literal path made
   here, a link inside it removed and never followed. A red keeps it for its reader, as ETIUDA_KEEP_TMP=1 keeps any, and the run
   names where; the sweep at a run's start takes it once a day old and its run has ended. This is a wrapper's clean-up of its own
   temporary files: only what this runner made is removed, never a file it did not create, so it is not a delete of anyone's work. */
const STEP_SCRATCH_PREFIX = "egr-";
const STEP_SCRATCH_BASE = os.tmpdir();
const STEP_SCRATCH_NAME = /^egr-[A-Za-z0-9]{6}$/;
const STEP_SCRATCH_OWNER = "gate-run.json";
export const STEP_SCRATCH_SWEEP_MS = 24 * 3600 * 1000;
function stepScratch() {
  let dir;
  try { dir = fs.mkdtempSync(path.join(STEP_SCRATCH_BASE, STEP_SCRATCH_PREFIX)); } catch { return null; }
  try { fs.writeFileSync(path.join(dir, STEP_SCRATCH_OWNER), JSON.stringify({ pid: process.pid, born: Math.round(performance.timeOrigin) }) + "\n"); }
  catch { /* the sweep then judges the folder by its age alone */ }
  return dir;
}
/** Whether the runner a step folder's record names still runs: true, false, or null where that cannot be read. A PID with
 *  another start is another process (machine-lock's rule); a start is read to the second off Windows, hence the 10 s. */
export function scratchOwnerAlive(rec, startOf = processStart) {
  const pid = Number(rec && rec.pid), born = Number(rec && rec.born);
  if (!Number.isSafeInteger(pid) || pid <= 0 || !Number.isFinite(born)) return null;
  try { process.kill(pid, 0); } catch (e) { if (!e || e.code !== "EPERM") return false; }
  const started = Date.parse(startOf(pid));
  if (!Number.isFinite(started)) return null;
  return Math.abs(started - born) < 10000;
}
/** At a run's start: removes each step folder in `base` a day old or more whose run has ended or cannot be read; a younger
 *  one stays whatever its record says. Answers the names removed and the names kept. */
export function sweepStepScratch(base = STEP_SCRATCH_BASE, now = Date.now(), aliveOf = scratchOwnerAlive) {
  const removed = [], kept = [];
  let names = [];
  try { names = fs.readdirSync(base); } catch { return { removed, kept }; }
  for (const name of names) {
    if (!STEP_SCRATCH_NAME.test(name)) continue;
    const dir = path.join(base, name);
    let st;
    try { st = fs.lstatSync(dir); } catch { continue; }
    if (!st.isDirectory() || now - st.mtimeMs < STEP_SCRATCH_SWEEP_MS) continue;
    let rec = null;
    try { rec = JSON.parse(fs.readFileSync(path.join(dir, STEP_SCRATCH_OWNER), "utf8")); } catch { /* read as unknown */ }
    if (aliveOf(rec) === true) { kept.push(name); continue; }
    let left = 1;
    left = removeTree(dir); /* plant:scratch-sweep */
    (left === 0 ? removed : kept).push(name);
  }
  return { removed, kept };
}
/** Removes the file or folder at p and answers how many entries stayed (a file a live process still holds). A link or
 *  junction met anywhere is unlinked itself and never entered, so its target is untouched. An explicit stack and Windows'
 *  long-path form let a nest hundreds deep, its path thousands of characters long, go too. */
export function removeTree(p) {
  const at = q => (process.platform === "win32" ? path.toNamespacedPath(q) : q);
  const dropLink = q => { try { fs.unlinkSync(at(q)); return 0; } catch { try { fs.rmdirSync(at(q)); return 0; } catch { return 1; } } };
  const dropFile = q => {
    try { fs.unlinkSync(at(q)); return 0; } catch { /* read-only, tried below */ }
    try { fs.chmodSync(at(q), 0o666); fs.unlinkSync(at(q)); return 0; } catch { return 1; }
  };
  let st;
  try { st = fs.lstatSync(at(p)); } catch { return 0; }
  if (st.isSymbolicLink()) return dropLink(p);
  if (!st.isDirectory()) return dropFile(p);
  let left = 0;
  const stack = [p], order = [];
  while (stack.length) {
    const d = stack.pop();
    order.push(d);
    let names = [];
    try { names = fs.readdirSync(at(d)); } catch { /* its rmdir below counts it */ }
    for (const n of names) {
      const q = path.join(d, n);
      let s;
      try { s = fs.lstatSync(at(q)); } catch { continue; }
      if (s.isSymbolicLink()) left += dropLink(q);
      else if (s.isDirectory()) stack.push(q);
      else left += dropFile(q);
    }
  }
  for (let k = order.length - 1; k >= 0; k--) { try { fs.rmdirSync(at(order[k])); } catch { left++; } }
  return left;
}
async function stepScratchEnd(dir, green) {
  if (!dir || path.dirname(dir) !== STEP_SCRATCH_BASE || !path.basename(dir).startsWith(STEP_SCRATCH_PREFIX)) return;
  if (process.env.ETIUDA_KEEP_TMP === "1") { console.log("gate-run: kept the step's scratch " + dir + " (ETIUDA_KEEP_TMP=1)"); return; }
  if (!green) { console.log("gate-run: kept the step's scratch " + dir + " for its reader, as the step was not green; a run's sweep removes it once it is a day old"); return; }
  let left = removeTree(dir);
  /* A process the step started may still be letting a file go: ten more tries, 0.2 s longer each, about 11 s in all. */
  for (let i = 1; left && i <= 10; i++) { await new Promise(r => setTimeout(r, 200 * i)); left = removeTree(dir); }
  if (left) console.log("gate-run: the step's scratch " + dir + " kept " + left + " entr" + (left === 1 ? "y" : "ies") + " it could not remove");
}

/* A CUSTOMER'S ROOTS (board 989). Every agent shell on this laptop carries
   NODE_USE_SYSTEM_CA=1, so a leg run here trusted the Windows store (284 roots under Electron 44.3's Node), while a
   customer's installed app starts with no such variable and trusts Node's bundled roots alone (118). A leg touching Node's
   TLS could pass here and fail behind a customer's inspecting gateway. So no step inherits a variable that widens the
   roots: NODE_USE_SYSTEM_CA and NODE_EXTRA_CA_CERTS, matched by name in any case, are cleared from what a step inherits.
   A leg that means to test a widened store asks by name: ROOTS_MARKER within its first lines keeps them. */
const ROOTS_MARKER = "/* run: system roots */";
const ROOTS_WIDENERS = /^(NODE_USE_SYSTEM_CA|NODE_EXTRA_CA_CERTS)$/i;
function asksSystemRoots(file) {
  let text;
  try { text = fs.readFileSync(path.resolve(ROOT, file), "utf8"); } catch { return false; }
  return text.split(/\r?\n/).slice(0, 15).some(l => l.trim() === ROOTS_MARKER);
}
function inheritedEnv(step) {
  const env = Object.assign({}, process.env);
  if (asksSystemRoots(step.file)) return env;
  for (const k of Object.keys(env)) if (ROOTS_WIDENERS.test(k)) delete env[k];
  return env;
}

/* THE WALL-CLOCK LIMIT ON ONE GATE: a gate still running at STEP_WALL_MS is stopped with its whole
   process tree, by its own PID, and reads red with exit STEP_WALL_EXIT and a line naming it. A ceiling inside a gate's own process
   cannot be trusted for a hang: Studio's tmr10 stalled 27 minutes and more under load while the pinned syncer's synchronous retries
   (Atomics.wait) held the event loop its 120 s timer needed. The limit is outside, here. ETIUDA_STEP_WALL_MS overrides it. */
export const STEP_WALL_MS_DEFAULT = 25 * 60 * 1000;
export const STEP_WALL_EXIT = 124;
/* A LEG THAT NEEDS LONGER SAYS SO IN ITS OWN HEAD (relay-studio's 285 plants took 1494 s whole and
   stopped at 1502 s of the 1500 s wall on a loaded laptop, a timeout and not a red). A line "/* run: wall <n> min *\/" (or "<n> s")
   within its first lines, as "run: alone" is read, is that leg's wall, at most STEP_WALL_MAX_MS; ETIUDA_STEP_WALL_MS, set by hand
   for a run, still wins over it. */
export const STEP_WALL_MAX_MS = 90 * 60 * 1000;
const WALL_MARKER = /^\/\* run: wall (\d{1,4}) (s|min) \*\/$/;
export function declaredWallMs(file) {
  let text;
  try { text = fs.readFileSync(path.resolve(ROOT, file), "utf8"); } catch (e) { return 0; }
  const lines = text.split(/\r?\n/).slice(0, ALONE_HEAD);
  for (const l of lines) {
    const m = WALL_MARKER.exec(l.trim());
    if (m) return Math.min(STEP_WALL_MAX_MS, Number(m[1]) * (m[2] === "min" ? 60000 : 1000));
  }
  return 0;
}
export function stepWallFor(file, env = process.env) {
  const v = Number(env.ETIUDA_STEP_WALL_MS);
  if (v > 0) return v;
  const own = declaredWallMs(file);
  return own > 0 ? own : STEP_WALL_MS_DEFAULT; /* plant:declared-wall */
}
/** Stops `pid` and every process it started, by that PID: taskkill /T on Windows; elsewhere the gate runs as a process group of its
 *  own (runStep's detached spawn), so the whole group goes by its negative PID, the gate alone where no group was made. Off Windows
 *  the gate's own PID alone left its children running. */
export function stopTree(pid) {
  if (!pid) return;
  if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { windowsHide: true, stdio: "ignore" });
  else { try { process.kill(-pid, "SIGKILL"); } catch { try { process.kill(pid, "SIGKILL"); } catch { /* gone */ } } }
}

function runStep(step, customEnv = {}) {
  return new Promise(resolve => {
    const t0 = Date.now();
    const scratch = stepScratch();
    const own = scratch ? { TEMP: scratch, TMP: scratch, TMPDIR: scratch } : {};
    const env = Object.assign(inheritedEnv(step), own, customEnv, step.env || {});
    /* A shard's cut is this run's own: a gate that starts an area run of its own (tests/gate-run.mjs) must get the whole plan. */
    delete env.ETIUDA_AREA_SHARD;
    delete env.ETIUDA_AREA_DESK_ONLY;
    const child = spawn(process.execPath, [step.file].concat(step.args),
      /* Off Windows its own process group, so the wall stops it with its children (stopTree). */
      { cwd: ROOT, env, stdio: ["ignore", "pipe", "pipe"], detached: process.platform !== "win32" });
    let out = "", overWall = false;
    const limit = stepWallFor(step.file);
    const wall = setTimeout(() => { overWall = true; stopTree(child.pid); }, limit); /* plant:step-wall */
    child.stdout.on("data", d => { out += d; process.stdout.write(d); });
    child.stderr.on("data", d => { out += d; process.stderr.write(d); });
    child.on("close", async code => {
      clearTimeout(wall);
      await stepScratchEnd(scratch, code === 0 && !overWall);
      if (overWall) {
        const said = "  FAIL gate-run: " + step.file + " was still running at the wall-clock limit (" + Math.round(limit / 1000) + " s) and was stopped with its process tree";
        out += "\n" + said + "\n";
        process.stdout.write(said + "\n");
      }
      resolve({ exit: overWall ? STEP_WALL_EXIT : code === null ? -1 : code, wallMs: Date.now() - t0, out, overWall });
    });
  });
}

const ALONE_MARKER = "/* run: alone (timing) */";
const ALONE_HEAD = 15;

function runsAlone(file) {
  let text;
  try { text = fs.readFileSync(path.resolve(ROOT, file), "utf8"); }
  catch (e) { return false; }
  const lines = text.split(/\r?\n/);
  const n = Math.min(lines.length, ALONE_HEAD);
  for (let i = 0; i < n; i++) if (lines[i].trim() === ALONE_MARKER) return true;
  return false;
}

function deferAlone(list) {
  let any = false;
  for (const step of list) {
    step.alone = runsAlone(step.file);
    if (step.alone) any = true;
  }
  if (!any) return list; /* alone: unchanged */
  const now = [];
  const later = [];
  for (const step of list) (step.alone ? later : now).push(step);
  return now.concat(later);
}

async function main() {
  const asked = process.argv.slice(2);
  if (!asked.length) refuse("no npm script was named", "node tools/gate-run.mjs test split-guard");

  const mode = asked[0];
  const inProfile = mode === "release" || mode === "nightly";
  /* A shard's value is judged before any plan is made, so a wrong one costs nothing (ONE SHARD OF AN AREA, below). */
  if (mode === "area" && process.env.ETIUDA_AREA_SHARD) {
    const m = /^([1-9][0-9]?)\/([1-9][0-9]?)$/.exec(String(process.env.ETIUDA_AREA_SHARD));
    if (!m || +m[1] > +m[2] || +m[2] > 64) refuse("ETIUDA_AREA_SHARD is " + JSON.stringify(process.env.ETIUDA_AREA_SHARD) + ", want i/n with 1 <= i <= n <= 64");
  }

  if (mode === "wait-lock") {
    console.log("gate-run: waiting for machine lock...");
    const res = acquireLock(LOCK_PATH, "wait-lock", ROOT, Infinity);
    releaseLock();
    console.log("gate-run: machine lock free");
    process.exit(0);
  }

  if (mode === "mark-cause") {
    const usage = "node tools/gate-run.mjs mark-cause <record.json> <" + MARK_CAUSES.join("|") + "> <" + MARK_ESCAPES.join("|") + ">";
    const [fileOrId, cause, escape] = asked.slice(1);
    if (!fileOrId) refuse("no gate record was named", usage);
    if (!MARK_CAUSES.includes(cause)) refuse("the cause must be one of rule 10's: " + MARK_CAUSES.join(", ") + "; given " + JSON.stringify(cause), usage);
    if (!MARK_ESCAPES.includes(escape)) refuse("say whether the red escaped: " + MARK_ESCAPES.join(" or ") + "; given " + JSON.stringify(escape), usage);
    const targetFile = fs.existsSync(fileOrId) ? fileOrId : path.join(RUNS, fileOrId);
    if (!fs.existsSync(targetFile)) refuse("record file not found: " + targetFile);
    const rec = JSON.parse(fs.readFileSync(targetFile, "utf8"));
    if (rec.exit === 0) refuse("the record " + path.basename(targetFile) + " is green; a mark names a red");
    const { line, why } = chainLineOfRecord(rec, CHAINS_PATH);
    if (!line) refuse("cannot tell which run this red belongs to: " + why, "name a record of a run that chains.jsonl holds");
    const mark = { run: { head: line.head, start: line.start, gate: line.gate }, gate: rec.gate, cmd: rec.cmd || "",
      cause, escaped: escape === "escaped", record: path.basename(targetFile), marked: new Date().toISOString() };
    try { fs.mkdirSync(path.dirname(MARKS_PATH), { recursive: true }); } catch (e) { /* the append below says so */ }
    fs.appendFileSync(MARKS_PATH, JSON.stringify(mark) + "\n", "utf8");
    console.log("gate-run: marked " + rec.gate + " in the " + line.gate + " run of " + line.head + " at " + line.start + " as " + cause
      + ", " + escape + ", in " + MARKS_PATH);
    process.exit(0);
  }

  { const gone = modulesGone(); if (gone) refuse(gone, MODULES_HOW); }
  { const swept = sweepStepScratch();
    if (swept.removed.length) console.log("gate-run: removed " + swept.removed.length + " step scratch folder(s) a day old whose run had ended, in " + STEP_SCRATCH_BASE); }
  const inTemp = /\\AppData\\Local\\Temp\\/i.test(ROOT) || inside(os.tmpdir(), ROOT);
  if (mode === "nightly") {
    if (inTemp && process.env.ETIUDA_NIGHTLY_ALLOW_TEMP !== "1" && !asked.includes("--dry-run")) {
      refuse("the nightly profile refuses to run from a folder under %TEMP%: " + ROOT,
        "nightly runs must run from a main checkout outside %TEMP%");
    }
  }

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  const repo = repoOfPackage(pkg);
  if (!repo) refuse("the package name does not say which repository this is, and the path is not a substitute",
    "package.json name is etiuda or etiuda-studio");
  let steps = [];
  let allProfileSteps = [];
  let isHeavy = process.env.ETIUDA_HEAVY === "1";
  let customEnv = {};
  /* PLANTS RUN WHERE THEY EARN THEIR COST. A planted fault proves a check can still see its fault; that is worth its minutes in the
     release and nightly profiles, and not in a builder's proving run, a merge or an area. Every other mode sets ETIUDA_PLANTS=off;
     --plants on the command line, or ETIUDA_PLANTS=on in the environment, runs them anywhere. Each gate reads only "off". */
  const wantsPlants = asked.includes("--plants") || process.env.ETIUDA_PLANTS === "on";
  if (wantsPlants) customEnv.ETIUDA_PLANTS = "on";
  else if (!inProfile) customEnv.ETIUDA_PLANTS = "off"; /* plant:plants-default-off */
  let gateLabel = asked.join(" ");
  let walled = [];
  let areaPlan = "";

  if (mode === "area") {
    const base = asked.slice(1).find(a => !a.startsWith("--")) || "main...HEAD";
    const gf = await loadGatesFor();
    const changed = gf ? gf.changedFiles(ROOT, base) : [];
    console.log("gate-run area: base " + base + ", " + changed.length + " changed file(s)");
    const plan = await planAreaRun(ROOT, changed, pkg, base);
    areaPlan = plan.plan || "";
    if (plan.failClosed) {
      console.log("gate-run area: fail-closed to whole chain: " + plan.reason);
      isHeavy = true;
    }
    steps = plan.steps;
    const capStep = childCapStep(ROOT, base);
    if (capStep) steps.splice(steps.length && steps[0].file === "tests/plant-hold.mjs" ? 1 : 0, 0, capStep);
    walled = plan.walled || [];
    gateLabel = "area";
    /* An area run takes a lane of the machine lock like any heavy run (at most four gate
       runs alive at once, two while the laptop is in use, area runs counted); nine ran at once that evening because area took none. */
    isHeavy = true; /* plant:area-lane */
  } else if (mode === "release") {
    isHeavy = true;
    gateLabel = "release";
    customEnv.ETIUDA_PROFILE = "release";
    steps = profileSteps(ROOT, pkg, true);
    allProfileSteps = steps.slice();
  } else if (mode === "nightly") {
    isHeavy = true;
    gateLabel = "nightly";
    customEnv.ETIUDA_PROFILE = "nightly";
    steps = profileSteps(ROOT, pkg);
    allProfileSteps = steps.slice();
  } else if (mode === "file") {
    const fileArgs = asked.slice(1).filter(a => !a.startsWith("--"));
    if (!fileArgs.length) refuse("no test file was named", "node tools/gate-run.mjs file tests/lint-jump.mjs");
    const gf = await loadGatesFor();
    for (const p of fileArgs) {
      if (path.win32.isAbsolute(p) || path.posix.isAbsolute(p) || /^[a-zA-Z]:[/\\]/.test(p) || p.startsWith("/") || p.startsWith("\\")) {
        refuse("path is absolute: " + p, "give a path relative to the repository root, under tests/");
      }
      const norm = p.replace(/\\/g, "/");
      const rel = path.normalize(p).replace(/\\/g, "/");
      if (norm.startsWith("../") || norm === ".." || norm.split("/").includes("..") || rel.startsWith("../") || rel === "..") {
        refuse("path leaves the tree: " + p, "give a path inside the repository, under tests/");
      }
      if (!norm.startsWith("tests/")) {
        refuse("path is not under tests/: " + p, "only files under tests/ may be run by path");
      }
      const absPath = path.resolve(ROOT, norm);
      let st = null;
      try { st = fs.statSync(absPath); } catch (e) {}
      if (!st || !st.isFile()) {
        refuse("file does not exist: " + p, "name an existing test file");
      }
      if (!isNamedTestFile(pkg, gf, norm)) { /* plant:file-names */
        refuse("file is not named by any chain or gates-for: " + p,
          "a test file must be a node step of a package.json script or a key of SCANS in tools/gates-for.mjs");
      }
      const stepEnv = {};
      if (isProfileNamed(norm, pkg, ROOT)) {
        stepEnv.ETIUDA_PROFILE = process.env.ETIUDA_PROFILE || "release";
        customEnv.ETIUDA_PROFILE = process.env.ETIUDA_PROFILE || "release";
      }
      steps.push({
        script: "file",
        cmd: "node " + norm,
        file: norm,
        args: [],
        filePath: norm,
        env: stepEnv,
      });
    }
  } else {
    const scriptNames = asked.filter(a => !a.startsWith("--"));
    for (const name of scriptNames) {
      const cmd = pkg.scripts && pkg.scripts[name];
      if (!cmd) refuse("package.json has no script called " + JSON.stringify(name),
        "the scripts it does have: " + Object.keys(pkg.scripts || {}).join(", "));
      for (const raw of cmd.split("&&")) {
        const step = raw.trim();
        if (!step) continue;
        const m = /^node\s+(\S+)\s*(.*)$/.exec(step);
        if (m && /gate-run/.test(m[1])) refuse("npm script " + name + " runs this file, which would "
          + "run itself: " + JSON.stringify(step),
          "the runner is not a gate; name the scripts it should run on the command line");
        if (!m) refuse("a step of npm script " + name + " is not a node gate this can run: "
          + JSON.stringify(step),
          "either make it one, or teach this file what else a gate may look like - it will not skip it");
        steps.push({ script: name, cmd: step, file: m[1], args: m[2] ? m[2].split(/\s+/) : [] });
      }
    }
    if (asked.includes("test")) isHeavy = true;
  }

  let before = fingerprint();
  let tree = gitTree();
  const COMMIT = git(["rev-parse", "--short", "HEAD"]);
  const DIRTY = git(["status", "--porcelain"]).length > 0;

  console.log("gate-run: tree " + before.hash + ", " + before.count + " file(s), " + before.bytes
              + " byte(s), by " + before.how + "; git tree " + tree);

  /* C3: in the release profile a diff of files under tests/ alone, against the newest release run that held nothing, runs only what
     it reaches and the floor. Nightly and the full profile as before. */
  let inherits = "";
  if (mode === "release") {
    const plan = planTestOnly(ROOT, steps, tree);
    if (plan.base) {
      inherits = plan.base.gitTree;
      console.log("gate-run release: only files under tests/ changed since " + plan.base.head + " (" + plan.changed.length
        + " file(s)), whose release run held nothing: " + plan.steps.length + " of " + steps.length
        + " gate(s) run, the rest inherited from git tree " + inherits);
      steps = plan.steps;
    } else console.log("gate-run release: the full profile: " + plan.reason);
  }
  let carried = [];
  if (mode === "area" && process.env.ETIUDA_AREA_RESUME !== "off") {
    const plan = planAreaResume(ROOT, steps, tree, CHAINS_PATH, outsideMark(Object.assign({}, process.env, customEnv)));
    if (plan.base && plan.carried.length) {
      inherits = plan.base.gitTree;
      carried = plan.carried;
      console.log("gate-run area: only files under tests/ changed since the area run of " + plan.base.head + " (" + plan.changed.length
        + " file(s)): " + plan.steps.length + " of " + steps.length + " gate(s) run, " + carried.length + " carried from git tree "
        + inherits + ": " + carried.join(", "));
      steps = plan.steps;
    } else if (!plan.base) console.log("gate-run area: the whole plan: " + plan.reason);
  }

  /* THE MEASURED LENGTHS the area's shards are cut by: tools/area-weights.json, {"tests/x.mjs": seconds}. A file that is absent or
     unreadable weighs every gate the same, which is the old even cut by count, said once. */
  const AREA_WEIGHT_DEFAULT = 20;
  function areaWeights() {
    try {
      const j = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "area-weights.json"), "utf8"));
      return j && typeof j.seconds === "object" ? j.seconds : {};
    } catch (e) { console.log("gate-run area: tools/area-weights.json not read (" + String(e && e.message || e).split("\n")[0] + "); every gate weighs " + AREA_WEIGHT_DEFAULT + " s"); return {}; }
  }
  function stepFileOfCmd(cmd) { const m = /\bnode\s+((?:tests|tools)\/[^\s]+\.(?:mjs|js|cjs))/.exec(String(cmd || "")); return m ? m[1] : ""; }

  /* ONE SHARD OF AN AREA: ETIUDA_AREA_SHARD=i/n, on an
     area run only, keeps every nth gate of the plan from the ith, the plan taken in the order of its commands so that n machines
     given 1/n to n/n run each gate exactly once between them. A shard is not an area: nothing inherits a green from it. A value
     that is not i/n with 1 <= i <= n <= 64 is refused, never read as the whole area. */
  let shard = "";
  if (mode === "area" && process.env.ETIUDA_AREA_SHARD) {
    const m = /^([1-9][0-9]?)\/([1-9][0-9]?)$/.exec(String(process.env.ETIUDA_AREA_SHARD));
    const i = m ? +m[1] : 0, n = m ? +m[2] : 0;
    if (!m || i > n || n > 64) refuse("ETIUDA_AREA_SHARD is " + JSON.stringify(process.env.ETIUDA_AREA_SHARD) + ", want i/n with 1 <= i <= n <= 64");
    /* ETIUDA_AREA_DESK_ONLY, with a shard only: gate files, comma-separated, that need what only the desk has (the name list in
       .git, a catalog, the desk itself). Each is left out and SAID, one line a gate, so a green shard still names what it did not
       look at; a file the plan does not hold is said too, so a stale entry is seen. */
    const deskOnly = String(process.env.ETIUDA_AREA_DESK_ONLY || "").split(",").map(x => x.trim().replace(/\\/g, "/")).filter(Boolean);
    for (const f of deskOnly) {
      const held = steps.some(st => String(stepFile(st) || "").replace(/\\/g, "/") === f);
      console.log("gate-run area: LEFT TO THE DESK " + f + (held ? "" : " (not in this plan)"));
    }
    steps = steps.filter(st => !deskOnly.includes(String(stepFile(st) || "").replace(/\\/g, "/")));
    /* The plant bracket (the record that opens the plan, the compare that closes it, by command: a whole chain names them under
       its npm script, the narrowed plan under "area") is in every shard, in its place: each shard
       is a tree of its own, and a compare whose record was written on another machine finds none, red on every run. Every other
       gate is cut round-robin. tests/area-shard.mjs as10. */
    const bracket = st => /^node tests\/(plant-hold\.mjs( --compare)?|plant-compare\.mjs)$/.test(String(st.cmd || "").trim());
    /* CUT BY MEASURED LENGTH, longest first, each gate to the shard with the least time so far (ties to the lower shard), so the
       slowest shard, which sets the area's wall-clock, is as short as the gates allow. The lengths are tools/area-weights.json,
       seconds per gate file as the hosted machines measured them; a gate it does not name counts as AREA_WEIGHT_DEFAULT. The
       order is a pure function of the plan and the file, so the n machines agree on it, and each gate is still in exactly one
       shard. Was: every nth gate of the sorted plan, from the ith, blind to length. tests/area-shard.mjs as1, as2, as11. */
    const weights = areaWeights();
    const order = steps.filter(st => !bracket(st)).map(st => st.cmd).sort();
    const weightOf = cmd => { const f = String(stepFileOfCmd(cmd) || "").replace(/\\/g, "/"); return Number.isFinite(weights[f]) ? weights[f] : AREA_WEIGHT_DEFAULT; };
    const loads = Array.from({ length: n }, () => 0), placed = new Map();
    order.slice().sort((a, b) => weightOf(b) - weightOf(a) || (a < b ? -1 : a > b ? 1 : 0)).forEach(cmd => {
      let at = 0;
      for (let k = 1; k < n; k++) if (loads[k] < loads[at]) at = k;
      loads[at] += weightOf(cmd);
      placed.set(cmd, at);
    });
    const mine = new Set(order.filter(cmd => placed.get(cmd) === i - 1));
    console.log("gate-run area: shard " + i + "/" + n + " weighs " + Math.round(loads[i - 1]) + " s of the measured lengths (slowest shard " + Math.round(Math.max(...loads)) + " s)");
    const whole = steps.length;
    steps = steps.filter(st => bracket(st) || mine.has(st.cmd));
    shard = i + "/" + n;
    console.log("gate-run area: shard " + shard + ": " + steps.length + " of " + whole + " gate(s); not an area run, and no green is inherited from it");
  }

  if (asked.includes("--dry-run") || asked.includes("--list")) {
    console.log("gate-run " + mode + " dry run: " + steps.length + " gate(s) to run:");
    for (const s of steps) console.log("  " + s.cmd + (s.note ? " (" + s.note + ")" : ""));
    process.exit(0);
  }

  /* A STALE FETCH IS REFUSED before any gate starts, and before the lock (staleFetch, pinnedReaders). */
  const stale = await staleFetch(ROOT);
  if (stale && stale.note) console.log("gate-run: " + stale.note);
  else if (stale) {
    const readers = pinnedReaders(ROOT, steps, await loadGatesFor());
    if (readers.length) refuse("engine/pinned/ was fetched at " + stale.fetched + ", and tools/engine-pin is " + stale.pin + "; " + readers.length
      + " gate(s) of this run read it: " + readers.slice(0, 6).join(", ") + (readers.length > 6 ? ", ..." : ""),
      "run node tools/engine-fetch.mjs, then run again; nothing was judged");
  }

  let lockRes = null;
  if (isHeavy) {
    console.log("gate-run: taking machine lock for heavy run (" + gateLabel + ")...");
    const timeoutMs = process.env.ETIUDA_LOCK_TIMEOUT_MS ? Number(process.env.ETIUDA_LOCK_TIMEOUT_MS) : DEFAULT_LOCK_TIMEOUT_MS;
    lockRes = acquireLock(LOCK_PATH, gateLabel, ROOT, timeoutMs);
    if (!lockRes.ok) refuse("could not acquire machine lock: " + lockRes.reason);
  }

  const runStart = new Date().toISOString();
  const checkRealProfile = (mode === "area") || inProfile;
  let realProfileSnapBefore = null;
  let installedAppRunningAtStart = false;
  let profileRoots = null;
  if (checkRealProfile) {
    profileRoots = getRealProfileSnapshotFolders();
    realProfileSnapBefore = takeRealProfileSnapshot(profileRoots);
    installedAppRunningAtStart = isInstalledAppRunning();
  }
  const ordered = deferAlone(steps);
  let worst = 0, written = 0, treeMoved = false, gitDidNotAnswer = false, gitDidNotAnswerGate = null, refusedAt = null;
  /* THE LOCAL AREA GOES ON PAST A RED. A series of merges used to find its reds one at a time across as many
     resumes, since the area stopped at the first. Now a local area (not a shard, which has its own rule below) runs every gate of
     its plan and names every red in one pass; its exit is the first red's, as a shard's is. Three things still stop it, recorded as
     `stop` on its chain line: the tree moved under a gate, or git did not answer (no verdict: what later gates read is not one
     tree); the real profile changed after a gate (a floor breach, stopped at once, never attributed to a later gate); a build gate
     red (BUILD_GATES: every later leg would test a stale build). A refusal and a red go on. A red is not rerun here, unlike a
     shard's: a flake is rerun only where it blocks a merge, and then only that one gate, after whoever merges has read it and
     named its cause (mark-cause); a rerun here would spend the machine to hide a first red. */
  const pastRed = mode === "area" && !shard;
  let stop = null;

  if (mode === "area" && fs.existsSync(CHAINS_PATH)) {
    const neededFiles = [...new Set(steps.map(s => stepFile(s)))];
    try {
      const lines = fs.readFileSync(CHAINS_PATH, "utf8").split(/\r?\n/).filter(Boolean);
      for (let i = lines.length - 1; i >= 0; i--) {
        try {
          const rec = JSON.parse(lines[i]);
          const matchesTree = rec.treeSha === before.hash
            || (tree !== "no git" && tree !== "uncommitted changes" && rec.gitTree === tree);
          if (!matchesTree) continue;
          if (!isCoveringRun(rec, neededFiles)) continue; /* plant:area-inherit-coverage */
          const recName = (rec.gate || "run") + (rec.start ? " at " + rec.start : "") + " (" + (rec.head || rec.treeSha) + ")";
          console.log("gate-run area: tree " + before.hash + " equals recorded green tree (" + (rec.head || rec.treeSha) + "), rerunning nothing: inherited from " + recName + " which ran all " + neededFiles.length + " gate file(s)");
          if (isHeavy) releaseLock();
          process.exit(0);
        } catch {}
      }
    } catch {}
  }

  const totalCounts = { ok: 0, fail: 0, lines: 0 };
  const redsList = [];
  const flakesList = [];
  const gatesList = [];
  const ranFiles = [];

  for (const step of ordered) {
    const goneNow = modulesGone();
    if (goneNow) {
      console.log("  FAIL " + goneNow);
      console.log("       " + MODULES_HOW);
      console.log("  gate-run: refused, the run has no verdict");
      redsList.push({ gate: gateName(step.file), cmd: step.cmd, exit: NO_VERDICT, cause: goneNow, class: "hold" });
      if (!pastRed || !worst) worst = NO_VERDICT;
      stop = { gate: gateName(step.file), why: "node_modules is gone, no verdict" };
      break;
    }
    const now = new Date();
    if (step.alone) console.log("gate-run: " + step.file.replace(/\\/g, "/") + " run after the rest of its list (not alone on the machine)");
    console.log("\n> " + step.cmd);
    if (!ranFiles.includes(stepFile(step))) ranFiles.push(stepFile(step));
    const res = await runStep(step, customEnv);
    const after = fingerprint();
    tree = gitTree();
    const gateGitFailed = before.how === "git ls-files -co --exclude-standard" && after.gitFailed;
    const methodDiffers = before.how !== after.how; /* plant:fingerprint-method */
    const moved = (methodDiffers || after.hash === before.hash) ? [] : movedFiles(before, after);
    const ranNone = res.exit === 0 ? namedListRanNone(step, countsOf(res.out, 0).counts) : ""; /* plant:named-list-none */
    if (ranNone) {
      const said = "  FAIL gate-run: " + step.file.replace(/\\/g, "/") + " " + ranNone + ", so its named legs match nothing in the file";
      res.out += "\n" + said + "\n";
      console.log(said);
    }
    const verdict = gateGitFailed ? NO_VERDICT : (moved.length ? NO_VERDICT : (ranNone ? 1 : res.exit));
    const refused = res.exit === NO_VERDICT ? (/^#refused ([a-z][a-z0-9-]*)\s*$/m.exec(res.out) || [])[1] || "" : "";
    const { counts, from, clashed } = countsOf(res.out, verdict);
    if (clashed.length) console.log("  clash: " + clashed.length + " key(s) declared twice with"
      + " different values, the later kept: " + clashed.join(", "));

    if (counts.ok) totalCounts.ok = (totalCounts.ok || 0) + counts.ok;
    if (counts.fail) totalCounts.fail = (totalCounts.fail || 0) + counts.fail;
    if (counts.lines) totalCounts.lines = (totalCounts.lines || 0) + counts.lines;

    const isRed = verdict !== 0;
    /* A HYGIENE leg red in a release or nightly run is a warn: it holds nothing and the run goes on.
       A tree that moved under a gate has no verdict at all, so it is always a hold. */
    const isWarn = isRed && inProfile && !moved.length && !gateGitFailed && isHygiene(step.file);
    if (isRed) {
      redsList.push({
        gate: gateName(step.file),
        cmd: step.cmd,
        exit: verdict,
        cause: gateGitFailed ? ("git did not answer while " + gateName(step.file) + " ran") : "unread",
        class: isWarn ? "warn" : "hold",
        refused: refused || undefined,
      });
    }

    const line = {
      gate: gateName(step.file),
      script: step.script,
      cmd: step.cmd,
      exit: verdict,
      gateExit: res.exit,
      counts: counts,
      countsFrom: from,
      clash: clashed.length,
      refused: refused,
      treeHash: after.hash,
      treeFiles: after.count,
      treeHow: after.how,
      treeChanged: moved.length,
      unmerged: after.unmerged,
      gitTree: tree,
      wallMs: res.wallMs,
      commit: COMMIT,
      dirty: DIRTY,
      time: now.toISOString(),
      run: runStart,
      cause: gateGitFailed ? ("git did not answer while " + gateName(step.file) + " ran") : (isRed ? "unread" : undefined),
    };
    if (step.filePath) {
      line.filePath = step.filePath;
      line.fileBlob = gitBlobHash(step.filePath);
    }
    if (line.exit !== 0) line.failLines = failLinesOf(res.out);
    gatesList.push({ gate: line.gate, wallMs: line.wallMs, exit: line.exit });

    const file = path.join(RUNS, line.gate + "-" + stamp(now) + ".json");
    fs.writeFileSync(file, JSON.stringify(line) + "\n", "utf8");
    written++;
    console.log("  gate-run: " + path.basename(file) + " " + JSON.stringify(line.counts)
                + " exit " + line.exit + (refused ? " REFUSED by the " + refused : "") + " in " + line.wallMs + " ms"
                + ", tree " + line.treeHash + ", git tree " + line.gitTree);
    if (line.unmerged) console.log("  note: run over an UNMERGED index (" + line.unmerged + " path(s) in conflict), so treeHash is"
      + " the working tree's bytes, each path once, and no commit holds them until the resolution is committed");
    if (gateGitFailed) {
      console.log("  FAIL git did not answer while " + line.gate + " ran");
      console.log("  SUITE DID NOT COMPLETE");
      if (!pastRed || !worst) worst = NO_VERDICT;
      stop = { gate: line.gate, why: "git did not answer while it ran, no verdict" };
      gitDidNotAnswer = true;
      gitDidNotAnswerGate = line.gate;
      break;
    }
    if (moved.length) {
      console.log("  FAIL the tree moved under " + line.gate + ", so this run has no verdict: "
                  + moved.length + " file(s) changed while it ran");
      for (const f of moved.slice(0, 20)) console.log("       " + f);
      if (moved.length > 20) console.log("       and " + (moved.length - 20) + " more");
      console.log("       " + before.hash + " before this gate, " + after.hash + " after it, over "
                  + after.count + " file(s) by " + after.how);
      console.log("       the gate itself exited " + res.exit + ", which is not a verdict: bytes it"
                  + " read early and bytes it read late were not the same tree");
      console.log("       a mutation control belongs in a copy of the tree, and a baseline belongs"
                  + " in a file before any mutation begins");
      console.log("  SUITE DID NOT COMPLETE");
      if (!pastRed || !worst) worst = NO_VERDICT;
      stop = { gate: line.gate, why: "the tree moved under it, no verdict" };
      treeMoved = true;
      break;
    }
    before = after;
    if (res.exit !== 0 && isWarn) { console.log("  gate-run: " + line.gate + " is a HYGIENE leg and red in the " + gateLabel + " profile: a warn, the run goes on"); continue; }
    /* A shard reads every red of its own gates: it goes on after one, and its exit is the first red's. */
    /* A red gate of a shard is run once more, alone, there and then (a flake reruns the one failed gate, never the
       chain). Green at its rerun it is a FLAKE, said by name with both exits and not counted; red again it is a red. A gate that
       refused (no verdict) is not rerun: it said why. */
    if (res.exit !== 0 && shard && res.exit !== NO_VERDICT) {
      console.log("  gate-run: shard " + shard + " reruns " + line.gate + " once, alone (red, exit " + res.exit + ")");
      const again = await runStep(step, customEnv);
      if (again.exit === 0) {
        console.log("  gate-run: FLAKE " + line.gate + ": red (exit " + res.exit + ") then green at its one rerun; named, not counted");
        /* A flake holds nothing: its red moves from the reds to the flakes, and its gate entry keeps the first exit, so no resume
           lends it as a green. */
        const at = redsList.length - 1;
        if (at >= 0 && redsList[at].gate === line.gate) redsList.splice(at, 1);
        flakesList.push({ gate: line.gate, cmd: step.cmd, exit: res.exit, rerunExit: again.exit });
        continue;
      }
      console.log("  gate-run: " + line.gate + " is red again at its rerun (exit " + again.exit + ")");
    }
    if (res.exit !== 0 && shard) { if (!worst) { worst = res.exit; if (refused) refusedAt = line; } console.log("  gate-run: shard " + shard + " goes on after " + line.gate + " exiting " + res.exit); continue; }
    if (res.exit !== 0 && !pastRed) { worst = res.exit; if (refused) refusedAt = line; break; }
    /* THE LOCAL AREA GOES ON PAST A RED (above): the first red sets the exit; a floor breach or a build gate red stops it here. */
    if (res.exit !== 0 && !worst) { worst = res.exit; if (refused) refusedAt = line; }
    if (pastRed && realProfileSnapBefore) {
      const touched = compareRealProfileSnapshots(realProfileSnapBefore, takeRealProfileSnapshot(profileRoots));
      if (touched.length && !(installedAppRunningAtStart || isInstalledAppRunning())) {
        console.log("  FAIL the real profile changed after " + line.gate + ": " + touched.join(", ") + "; a floor breach, so the area stops here");
        stop = { gate: line.gate, why: "the real profile changed" };
        break;
      }
    }
    if (res.exit !== 0 && BUILD_GATE_SET.has(stepFile(step))) {
      console.log("  gate-run: " + line.gate + " is a BUILD gate and red (exit " + res.exit + "), so the area stops here: every later leg would test a stale build");
      stop = { gate: line.gate, why: "a build gate red" };
      break;
    }
    if (res.exit !== 0) console.log("  gate-run: the area goes on after " + line.gate + " exiting " + res.exit + (refused ? ", REFUSED by the " + refused : ""));
  }

  const runEnd = new Date().toISOString();
  if (checkRealProfile && realProfileSnapBefore) {
    const realProfileSnapAfter = takeRealProfileSnapshot();
    const installedAppRunningAtEnd = isInstalledAppRunning();
    const installedAppRan = (installedAppRunningAtStart || installedAppRunningAtEnd); /* plant:running-app-check */
    const diff = compareRealProfileSnapshots(realProfileSnapBefore, realProfileSnapAfter);
    if (diff.length) {
      const names = diff.join(", ");
      if (installedAppRan) {
        const cause = "the real profile changed while the installed app ran, so it cannot be attributed: " + names;
        if (mode === "area") {
          console.log("  WARN " + cause);
          redsList.push({
            gate: gateLabel,
            cmd: "gate-run " + gateLabel,
            exit: 78,
            cause,
            class: "warn",
          });
        } else {
          console.log("  REFUSED " + cause);
          redsList.push({
            gate: gateLabel,
            cmd: "gate-run " + gateLabel,
            exit: 78,
            cause,
            class: "hold",
          });
          worst = worst || 78;
        }
      } else {
        console.log("  FAIL touched the real profile: " + names);
        redsList.push({
          gate: gateLabel,
          cmd: "gate-run " + gateLabel,
          exit: 78,
          cause: "touched the real profile: " + names,
          class: "hold",
        });
        worst = worst || 78;
      }
    }
  }
  totalCounts.exitCode = worst;
  const warns = redsList.filter(r => r.class === "warn");
  const holds = redsList.some(r => r.class !== "warn");

  appendChainLine({
    gate: gateLabel,
    tree: ROOT,
    head: COMMIT || "no commit",
    treeSha: before.hash,
    gitTree: tree,
    start: runStart,
    end: runEnd,
    counts: totalCounts,
    reds: redsList,
    flakes: flakesList,
    staleTakenOver: lockRes ? lockRes.staleTakenOver : false,
    gates: gatesList,
    walled,
    inherits,
    carried,
    ran: ranFiles,
    repo,
    plan: areaPlan,
    outside: gateLabel === "area" ? outsideMark(Object.assign({}, process.env, customEnv)) : undefined,
    plants: String(Object.assign({}, process.env, customEnv).ETIUDA_PLANTS || "on"),
    stop: pastRed ? stop : undefined,
  }, CHAINS_PATH);

  /* A release or nightly profile run writes a whole-run summary file under ETIUDA_RUNS
     (rule 4), which customer builds require to ship. */
  if (mode === "release" || mode === "nightly") {
    const summaryTime = new Date(runEnd);
    const summary = {
      kind: "profile",
      profile: gateLabel,
      gitTree: tree,
      commit: COMMIT || "no commit",
      gatesRun: gatesList.map(g => g.gate),
      profileGates: allProfileSteps.map(s => (s.file ? gateName(s.file) : (s.name || s.cmd))),
      gatesRunCount: gatesList.length,
      profileGatesCount: allProfileSteps.length,
      holds: holds ? 1 : 0,
      warns: warns.length,
      holdsRed: redsList.filter(r => r.class !== "warn").length,
      warnsRed: warns.length,
      reds: redsList,
      time: runEnd,
    };
    const summaryFile = path.join(RUNS, "profile-" + gateLabel + "-" + stamp(summaryTime) + ".json");
    fs.writeFileSync(summaryFile, JSON.stringify(summary, null, 2) + "\n", "utf8");
    console.log("  gate-run: " + path.basename(summaryFile) + " whole " + gateLabel + " profile summary written");
  }

  if (isHeavy) releaseLock();

  /* The local area's summary names every red (gate, exit) and the stop if one fired (THE LOCAL AREA GOES ON PAST A RED). */
  const holdReds = redsList.filter(r => r.class !== "warn");
  const pastSaid = !pastRed ? "" : (stop ? ", STOPPED after " + stop.gate + ": " + stop.why : ", ran to its end")
    + (holdReds.length ? "; " + holdReds.length + " red(s), the exit the first's: "
        + holdReds.map(r => r.gate + " (exit " + r.exit + (r.refused ? ", REFUSED by the " + r.refused : "") + ")").join(", ")
      : warns.length ? "; " + warns.length + " warn(s), nothing held" : stop ? "" : ", all green");
  console.log("\ngate-run: " + written + " of " + steps.length + " gate(s) run from "
              + asked.length + " npm script(s), " + written + " line(s) in " + RUNS
              + ", tree " + before.hash + ", git tree " + tree
              + (pastSaid ? pastSaid : treeMoved ? ", NO VERDICT: the tree moved under a gate"
                 : gitDidNotAnswer ? ", stopped at " + gitDidNotAnswerGate + ": git did not answer while " + gitDidNotAnswerGate + " ran"
                 : refusedAt ? ", stopped at " + refusedAt.gate + ", REFUSED by the " + refusedAt.refused
                   + " and not failed: nothing was opened or measured, and its own lines above say what lets it run"
                 : worst === NO_VERDICT ? ", stopped at a gate exiting " + worst + ", its own NO VERDICT: it"
                   + " refused, did not finish, or left a leg not run"
                 : worst ? ", stopped at a gate exiting " + worst
                 : warns.length ? ", " + warns.length + (warns.every(w => isHygiene(w.gate)) ? " HYGIENE warn(s)" : " warn(s)") + ", nothing held" : ", all green")
              + (flakesList.length ? "; " + flakesList.map(f => "FLAKE " + f.gate + " (exit " + f.exit + ", green at its one rerun)").join(", ")
                + ", named and not counted" : ""));

  for (const w of warns) {
    if (w.cause && w.cause.indexOf("the real profile changed while the installed app ran") !== -1) {
      console.log("WARN " + w.gate + ": " + w.cause);
    } else {
      console.log("WARN " + w.gate + " (exit " + w.exit + "): a HYGIENE leg, red in the " + gateLabel + " profile; it holds nothing and is fixed at the next merge");
    }
  }

  process.exitCode = !holds && worst === 0 ? 0 : (worst > 0 && worst < 256 ? worst : 1);
}

const RUNS = path.resolve(process.env.ETIUDA_RUNS || path.join(mainTree(), "..", "etiuda-runs"));
/* chains.jsonl sits beside the per-gate records it summarises: etiuda-runs for the trees, a lab's own folder for a
   lab. A lab that wrote into the shared file left trees there that the area run's equal-tree rule then reused. */
export const CHAINS_PATH = path.resolve(process.env.ETIUDA_CHAINS_PATH || path.join(RUNS, "chains.jsonl"));
/* The yield ledger's marks sit beside the chains they mark, so a lab's marks stay in its lab. */
export const MARKS_PATH = path.resolve(process.env.ETIUDA_MARKS_PATH || path.join(path.dirname(CHAINS_PATH), "marks.jsonl"));
const bothLists = hygieneFloorClash();
if (bothLists.length) refuse("a leg is on both FLOOR and HYGIENE: " + bothLists.join(", "),
  "the floor holds every merge and a hygiene red only warns; a leg is on one list, not both");

if (inside(ROOT, RUNS)) refuse("the runs folder is inside the repository: " + RUNS,
  "these files are a record of runs, not of the tree; put them beside it, not in it");
fs.mkdirSync(RUNS, { recursive: true });

const invoked = process.argv[1] && path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();
if (invoked) main();
