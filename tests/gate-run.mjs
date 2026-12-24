/* ONE LEG PER CLAIM THE RESULT LINE COULD GET WRONG, AND EVERY COUNT PROVED BY MUTATING IT.
 *
 *     node tests/result-line.mjs [--keep]
 *
 * WHY THIS FILE EXISTS. `tools/gate-run.mjs` writes the JSON line every gate's run leaves behind,
 * and these lines are the only reader of the counts: manual sampling of a report's numbers
 * stopped, and what replaced it is `counts` in the record.
 * The tool had no test of any kind. A count nobody checks is a count that can quietly stop
 * moving, and the way it goes wrong is already measured next door: Studio's release suite
 * asserted a count by its KEY (`"counts" in line`) and stayed 21 assertions, 0 failures green
 * when the package gate's counts were deleted outright.
 *
 * SO EVERY LEG HERE IS A CONTROL. The claim is never "the number is there" and never "the number
 * is 7". It is "the number FOLLOWS the thing it counts": each count is read twice, from a lab
 * gate and from the same lab gate with one planted mutation, and the same assertion is required
 * to hold on the first and to FAIL on the second. A counter that returned a constant, a writer
 * that recorded the wrong field, and a reader that looked at the key rather than the value all
 * survive "the number is 7" and none of them survives that pair.
 *
 * THE LAB. `tools/gate-run.mjs` takes its gates from the package.json beside it, so a lab is a
 * temp folder holding a copy of the tool, a package.json of stub scripts, and one stub per
 * script that prints exactly what the leg wants counted. Nothing in the engine tree is run, no
 * `node_modules` is needed, and `ETIUDA_RUNS` points inside the lab, so no run of this file
 * leaves a line in the record. The tool is not imported: `import()` runs a module, and the last
 * seat that imported a tool to check it started a real release run.
 */
import fs from "node:fs";
import os from "node:os";
import tls from "node:tls";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
/* A list run as heavy (ETIUDA_HEAVY=1) holds the machine lock for its whole length, and every runner this leg starts
   would inherit the word and wait on that same lock until its spawnSync timeout, leaving no record. The legs that
   prove the lock pass the word themselves, so nothing here inherits it. */
delete process.env.ETIUDA_HEAVY;
const TOOL = path.join(ROOT, "tools", "gate-run.mjs");
/* These legs set the plant switch and the profile themselves, arm by arm. Run inside an area run, this file inherits
   ETIUDA_PLANTS=off from it, and a "plants on" arm would then run with them off. */
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
delete process.env.ETIUDA_PLANTS;
delete process.env.ETIUDA_PROFILE;
/* The same for an area's own words: run inside a hosted shard, this file would inherit the shard, the desk-only list and
   a resume switched off, and its own area legs (26c's resume among them) would then read the runner's plan, not their lab's.
   The legs that need one pass it themselves. */
delete process.env.ETIUDA_AREA_RESUME;
delete process.env.ETIUDA_AREA_SHARD;
delete process.env.ETIUDA_AREA_DESK_ONLY;
const KEEP = process.argv.indexOf("--keep") > -1;
/* The floor: every leg below runs, or the suite says it did not complete rather than passing
   with half of itself skipped by an early return. One leg is platform-bound: where a short
   path cannot be made it prints SKIP, and the floor counts that skip so both runs still meet it. */
const EXPECTED = 186;  /* +1 the release profile runs every window leg once (16n2), +2 a link unlinked and never entered, a nest 300 deep (23i, 23j), +4 a step's own folder in its env, kept on red, and the sweep (23e to 23h), +3 a named leg list that ran no check is red (31a to 31c), +3 a stale fetch refused before a leg reads it (30f to 30h), +5 a pin move planned by what moved (30a to 30e), +3 plants run where they earn their cost (28a to 28c), +2 visual and harness legs left to the release profile (29a, 29b); +1 a shard whose only red is a flake (27a), +6 the local area going on past a red (26a to 26f); 126 with the cap's own shapes (16o2): 125, +1 its child gone read through a stand-in for /proc (25a2), +4 the gate wall and the area lane (25a to 25d), +5 an area run carrying on after a test-only fix (24a to 24e), +3 what a test reads or starts by name (24f to 24h), +1 the relay-studio split, +3 run-record, +1 studio-edges (closePlan's release-only filter), +2 each step's own scratch (23a, 23b), +2 a customer's roots (23c, 23d), +1 a walled gate's node arm (16k2), +1 the same tree carries its own greens (24i), +3 the same outside carries the floor and a single argument gate (24j to 24l), +3 a leg's own wall (25e to 25g) */

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
/* A skip is not a pass. Only the short-path leg uses it, and only where the platform
   cannot make the spelling that leg exists to drive. */
function skip(why) { skipped++; process.stdout.write("  SKIP  " + why + "\n"); }

const labs = [];

/** A lab whose package.json has one npm script per stub, each `node tests/<name>.mjs`.
 *  `stubs` is a map from script name to the body the stub prints. `opts.files` is a map of extra
 *  files the lab holds, so a stub can be made to move one of them, and `opts.git` makes the lab a
 *  repository of its own - `git init` and nothing else, since `git ls-files -co` lists an
 *  untracked file as readily as a tracked one and an index would add a step that can fail. Both
 *  are for section 9, where the subject is the tree rather than the output. */
function makeLab(kind, stubs, opts) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-result-line-" + kind + "-"));
  labs.push(root);
  const lab = path.join(root, "lab");
  const runs = path.join(root, "runs");
  fs.mkdirSync(path.join(lab, "tools"), { recursive: true });
  fs.mkdirSync(path.join(lab, "tests"), { recursive: true });
  fs.mkdirSync(runs);
  fs.copyFileSync(TOOL, path.join(lab, "tools", "gate-run.mjs"));
  /* gate-run takes its lock through tools/machine-lock.mjs, so a lab carries it too. */
  fs.copyFileSync(path.join(ROOT, "tools", "machine-lock.mjs"), path.join(lab, "tools", "machine-lock.mjs"));
  if (opts && opts.gatesFor && fs.existsSync(path.join(ROOT, "tools", "gates-for.mjs"))) {
    fs.copyFileSync(path.join(ROOT, "tools", "gates-for.mjs"), path.join(lab, "tools", "gates-for.mjs"));
  }
  const scripts = {};
  for (const name of Object.keys(stubs)) {
    scripts[name] = "node tests/" + name + ".mjs";
    fs.writeFileSync(path.join(lab, "tests", name + ".mjs"), stubs[name]);
  }
  fs.writeFileSync(path.join(lab, "package.json"),
    JSON.stringify({ name: "etiuda-studio", version: "0.0.0", scripts }, null, 2) + "\n");
  const extra = (opts && opts.files) || {};
  for (const rel of Object.keys(extra)) {
    const at = path.join(lab, rel);
    fs.mkdirSync(path.dirname(at), { recursive: true });
    fs.writeFileSync(at, extra[rel]);
  }
  if (opts && opts.git) {
    const r = spawnSync("git", ["init", "-q"], { cwd: lab, encoding: "utf8", timeout: 30000 });
    if (r.status !== 0) throw new Error("the lab could not be made a repository: "
      + String(r.stderr || r.error));
  }
  return { root, lab, runs };
}

/** Print n lines of the shape every driver in tests/ prints. `  ok   text` and `  FAIL text`. */
function prints(okLines, failLines, extra) {
  const parts = [];
  for (let i = 0; i < okLines; i++) parts.push('console.log("  ok   leg " + ' + i + ');');
  for (let i = 0; i < failLines; i++) parts.push('console.log("  FAIL leg " + ' + i + ');');
  if (extra) parts.push(extra);
  return parts.join("\n") + "\n";
}

/** Run the lab's copy of the tool over the named npm scripts, and return the lines it wrote,
 *  indexed by gate. The gate name is the tool's own mangling of the step's path, and the legs
 *  below pin it as a frozen literal rather than recomputing it here. */
function run(l, names, cwd, extraEnv) {
  const at = cwd || l.lab;
  const r = spawnSync(process.execPath, [path.join(at, "tools", "gate-run.mjs")].concat(names), {
    cwd: at,
    encoding: "utf8",
    /* Every lab run writes its chains line into the lab, never into the shared runs chains.jsonl: a lab
       tree is the same at every run, so a line left there would let the area run's equal-tree rule skip the next run's work. */
    env: Object.assign({}, process.env, { ETIUDA_RUNS: l.runs, ETIUDA_CHAINS_PATH: path.join(path.dirname(l.runs), "chains.jsonl") }, extraEnv),
    timeout: 60000,
  });
  const byGate = {};
  const files = fs.existsSync(l.runs) ? fs.readdirSync(l.runs).filter(f => f.endsWith(".json") && !f.startsWith("profile-")) : [];
  for (const f of files.sort()) {
    try {
      const line = JSON.parse(fs.readFileSync(path.join(l.runs, f), "utf8"));
      if (line.gate) byGate[line.gate] = line;
    } catch (e) {}
  }
  return { exit: r.status, out: String(r.stdout || "") + String(r.stderr || ""), byGate, files };
}

/* THE ASSERTIONS THE CONTROL TURNS AGAINST ITSELF. Each takes a result line and the numbers the
   lab planted, and each is used twice: once where the planted numbers are true, and once where
   the mutation made them false. A leg's teeth are the second use returning false. */
const derivedSays = (line, ok, bad, lines) => !!line && line.countsFrom === "ok/FAIL lines"
  && line.counts.ok === ok && line.counts.fail === bad && line.counts.lines === lines;
const declaredSays = (line, key, value) => !!line && line.counts[key] === value;

/* ---- 18. THE HYGIENE LEGS WARN IN THE RELEASE PROFILE -------------------------------------------------------------------
   A HYGIENE leg (tools/gate-run.mjs, beside FLOOR) checks the suite's own bookkeeping or the wording of source text, so its
   red cannot change what a user's build does. In a release or nightly run it is class warn: the run goes on past it, holds
   is false when nothing else is red, and the exit is 0. Any other red is class hold. Area and whole runs do not read the list.
   Each leg is a pair: 18a and 18b are one lab with and without a product red, 18c is the same hygiene red in an area run, and
   18d plants a FLOOR name onto the list in the lab's own copy of the tool and expects the refusal, with the unplanted copy as
   its control. */
function hygieneLegs() {
  const RED = prints(0, 1, "process.exit(1);");
  const chainLines = file => { try { return fs.readFileSync(file, "utf8").trim().split(/\r?\n/).map(JSON.parse); } catch (e) { return []; } };
  const releaseOf = (kind, stubs, chain) => {
    const l = makeLab(kind, stubs);
    const pkg = JSON.parse(fs.readFileSync(path.join(l.lab, "package.json"), "utf8"));
    pkg.scripts = { test: chain.map(n => "node tests/" + n + ".mjs").join(" && ") };
    fs.writeFileSync(path.join(l.lab, "package.json"), JSON.stringify(pkg, null, 2) + "\n");
    const chains = path.join(l.root, "chains.jsonl");
    const r = run(l, ["release"], null, {
      ETIUDA_NIGHTLY_ALLOW_TEMP: "1",
      ETIUDA_LOCK_PATH: path.join(l.root, "machine.lock"),
      ETIUDA_CHAINS_PATH: chains,
    });
    return Object.assign(r, { line: chainLines(chains).pop() || null });
  };
  const summary = r => "exit " + r.exit + ", holds " + (r.line ? r.line.holds : "no chain line") + ", reds "
    + JSON.stringify(r.line ? r.line.reds.map(x => x.gate + ":" + x.class) : []);

  /* (a) tests/chain-split is on the list, so its red is a warn; the product leg after it still ran. */
  const warnRun = releaseOf("hygiene-warn", { "chain-split": RED, prod: prints(2, 0, "process.exit(0);") }, ["chain-split", "prod"]);
  const warnReds = warnRun.line ? warnRun.line.reds : [];
  check(warnRun.exit === 0 && !!warnRun.line && warnRun.line.holds === false && warnReds.length === 1
    && warnReds[0].gate === "tests-chain-split" && warnReds[0].class === "warn"
    && /^WARN tests-chain-split/m.test(warnRun.out) && !!warnRun.byGate["tests-prod"] && warnRun.byGate["tests-prod"].exit === 0,
    "18a a release run with one hygiene red holds nothing: exit 0, the red listed as warn, a WARN line, the next leg still run: "
    + summary(warnRun));

  /* (b) the same lab with a product red as well: that one is a hold, and the exit is not 0. */
  const holdRun = releaseOf("hygiene-hold", { "chain-split": RED, prod: prints(2, 0, "process.exit(0);"), prodred: RED }, ["chain-split", "prod", "prodred"]);
  const holdReds = holdRun.line ? holdRun.line.reds : [];
  check(holdRun.exit === 1 && !!holdRun.line && holdRun.line.holds === true && holdReds.length === 2
    && holdReds.some(x => x.gate === "tests-chain-split" && x.class === "warn")
    && holdReds.some(x => x.gate === "tests-prodred" && x.class === "hold"),
    "18b the same release run with one product red holds: exit 1, holds true, the product red class hold, the hygiene red still warn: "
    + summary(holdRun));

  /* (c) the same hygiene red in an area run is red: the merge waits. Editing the leg selects it. */
  const hArea = makeLab("hygiene-area", {
    g1: prints(2, 0, "process.exit(0);"),
    "chain-split": RED,
  }, {
    git: true,
    gatesFor: true,
    files: {
      "src/leaf.mjs": "export const leaf = 1;\n",
      "tests/pick.mjs": "console.log('  ok   pick');\nprocess.exit(0);\n",
      "tests/links.js": "console.log('  ok   links');\nprocess.exit(0);\n",
    },
  });
  const hAreaPkg = JSON.parse(fs.readFileSync(path.join(hArea.lab, "package.json"), "utf8"));
  hAreaPkg.scripts = {
    test: "node tests/plant-hold.mjs && node tests/g1.mjs && node tests/chain-split.mjs && node tests/plant-compare.mjs",
    g1: "node tests/g1.mjs",
    "chain-split": "node tests/chain-split.mjs",
  };
  fs.writeFileSync(path.join(hArea.lab, "package.json"), JSON.stringify(hAreaPkg, null, 2) + "\n");
  fs.writeFileSync(path.join(hArea.lab, "tests", "plant-hold.mjs"), 'console.log("  ok   plant-hold");\nprocess.exit(0);\n');
  fs.writeFileSync(path.join(hArea.lab, "tests", "plant-compare.mjs"), 'console.log("  ok   plant-compare");\nprocess.exit(0);\n');
  spawnSync("git", ["add", "."], { cwd: hArea.lab });
  spawnSync("git", ["commit", "-q", "-m", "initial"], { cwd: hArea.lab });
  fs.appendFileSync(path.join(hArea.lab, "tests", "chain-split.mjs"), "// edited, so the area run selects it\n");
  const hAreaChains = path.join(hArea.root, "chains.jsonl");
  const hAreaRun = run(hArea, ["area", "HEAD"], null, {
    ETIUDA_LOCK_PATH: path.join(hArea.root, "machine.lock"),
    ETIUDA_CHAINS_PATH: hAreaChains,
  });
  const hAreaLine = chainLines(hAreaChains).pop() || null;
  check(hAreaRun.exit === 1 && "tests-chain-split" in hAreaRun.byGate && hAreaRun.byGate["tests-chain-split"].exit === 1
    && !/^WARN /m.test(hAreaRun.out) && !!hAreaLine && hAreaLine.holds === true
    && hAreaLine.reds.length === 1 && hAreaLine.reds[0].class === "hold",
    "18c the same hygiene red in an area run is red: exit 1, no WARN line, the red class hold: exit " + hAreaRun.exit
    + ", legs [" + Object.keys(hAreaRun.byGate).join(", ") + "], reds " + JSON.stringify(hAreaLine ? hAreaLine.reds.map(x => x.gate + ":" + x.class) : []));

  /* (d) a FLOOR name planted onto HYGIENE, in the lab's own copy of the tool, is refused at load with exit 78. Control: the
     copy as shipped loads and lists its gates. The plant must be one the text really took, or the control proves nothing. */
  const clash = makeLab("hygiene-clash", { prod: prints(1, 0, "process.exit(0);") });
  const clashPkg = JSON.parse(fs.readFileSync(path.join(clash.lab, "package.json"), "utf8"));
  clashPkg.scripts = { test: "node tests/prod.mjs" };
  fs.writeFileSync(path.join(clash.lab, "package.json"), JSON.stringify(clashPkg, null, 2) + "\n");
  const clashTool = path.join(clash.lab, "tools", "gate-run.mjs");
  const clashBytes = fs.readFileSync(clashTool, "utf8");
  const clashEnv = { ETIUDA_LOCK_PATH: path.join(clash.root, "machine.lock") };
  const clashControl = run(clash, ["release", "--dry-run"], null, clashEnv);
  const planted = clashBytes.replace("export const HYGIENE = [", 'export const HYGIENE = [\n  "tests/ipc-coerce",');
  fs.writeFileSync(clashTool, planted);
  const clashRun = run(clash, ["release", "--dry-run"], null, clashEnv);
  fs.writeFileSync(clashTool, clashBytes);
  check(planted !== clashBytes && clashControl.exit === 0 && /gate\(s\) to run/.test(clashControl.out)
    && clashRun.exit === 78 && /on both FLOOR and HYGIENE: tests\/ipc-coerce\.mjs/.test(clashRun.out) && !/gate\(s\) to run/.test(clashRun.out),
    "18d a FLOOR name planted onto HYGIENE is refused at load with exit 78, and the tool as shipped is not: planted exit "
    + clashRun.exit + " | " + clashRun.out.trim().split(/\r?\n/).filter(l => /FLOOR/.test(l)).join(" | ")
    + " | control exit " + clashControl.exit);
}

/* ---- 18 (e to h). A TEST-ONLY DIFF RERUNS ONLY THE CHANGED TESTS ------------------------------------------------------------------------
   In the release profile, a diff against the newest release run that held nothing (same path, head under HEAD) that names only
   files under tests/ runs the changed test files that are profile steps, every step that imports them (transitively), and the
   floor, and its chain line says "inherits" the base's git tree and "ran" the files. Each lab is a git repository of its own with a
   four-leg chain (a, b, c, and ipc-coerce, which is on the floor and so is added), b importing tests/helper.mjs, which imports tests/deep.mjs.
   18e one changed test; 18f a changed helper two imports down; 18g a changed file outside tests/ is the full profile, and the run
   after it inherits from it; 18h a base with a hold red is not inherited, against a green control and a planted copy of the tool
   with the guard cut out, which does inherit it. Legs 18e to 18h sit beside 18a to 18d: the ids are the next four unused. */
function inheritLegs() {
  const OK = prints(1, 0, "process.exit(0);");
  const RED = prints(0, 1, "process.exit(1);");
  const B = red => 'import "./helper.mjs";\n' + (red ? RED : OK);
  const SHA = /^[0-9a-f]{40,64}$/;
  const chainLines = file => { try { return fs.readFileSync(file, "utf8").trim().split(/\r?\n/).map(JSON.parse); } catch (e) { return []; } };
  const gitIn = (cwd, args) => spawnSync("git", ["-c", "user.name=lab", "-c", "user.email=lab@example.invalid"].concat(args),
    { cwd, encoding: "utf8", timeout: 30000 });
  const gatesOf = r => r.line ? r.line.gates.map(g => g.gate).join(",") : "no chain line";
  const ranOf = r => r.line && r.line.ran ? r.line.ran.join(",") : "none";
  const summary = (name, r) => name + " exit " + r.exit + " gates [" + gatesOf(r) + "] inherits "
    + (r.line && r.line.inherits ? r.line.inherits.slice(0, 8) : "none") + " ran [" + ranOf(r) + "]";
  const ALL = "tests-a,tests-b,tests-c,tests-ipc-coerce";

  /** A lab, committed, whose base run has not been made yet. `o.bRed` makes leg b red; `o.plant` is [from, to] for the lab's own
      copy of the tool, applied before the commit because a changed tool is itself a file outside tests/. */
  function inheritLab(kind, o) {
    const l = makeLab(kind, { a: OK, b: B(o.bRed), c: OK, "ipc-coerce": OK }, {
      git: true,
      files: {
        "tests/helper.mjs": 'import "./deep.mjs";\nexport const helper = 1;\n',
        "tests/deep.mjs": "export const deep = 1;\n",
        "src/leaf.mjs": "export const leaf = 1;\n",
        "package-lock.json": "{}\n",
      },
    });
    const pkgFile = path.join(l.lab, "package.json");
    const pkg = JSON.parse(fs.readFileSync(pkgFile, "utf8"));
    pkg.scripts = { test: ["a", "b", "c"].map(n => "node tests/" + n + ".mjs").join(" && ") };
    fs.writeFileSync(pkgFile, JSON.stringify(pkg, null, 2) + "\n");
    let planted = false;
    if (o.plant) {
      const tool = path.join(l.lab, "tools", "gate-run.mjs");
      const bytes = fs.readFileSync(tool, "utf8");
      const next = bytes.replace(o.plant[0], o.plant[1]);
      planted = next !== bytes;
      fs.writeFileSync(tool, next);
    }
    const commit = msg => { gitIn(l.lab, ["add", "."]); return gitIn(l.lab, ["commit", "-q", "-m", msg]).status === 0; };
    const committed = commit("base");
    const chains = path.join(l.root, "chains.jsonl");
    return {
      planted,
      committed: () => committed,
      release: () => {
        const r = run(l, ["release"], null, {
          ETIUDA_NIGHTLY_ALLOW_TEMP: "1",
          ETIUDA_LOCK_PATH: path.join(l.root, "machine.lock"),
          ETIUDA_CHAINS_PATH: chains,
        });
        return Object.assign(r, { line: chainLines(chains).pop() || null });
      },
      edit: (files, msg) => {
        for (const rel of Object.keys(files)) {
          const at = path.join(l.lab, rel);
          fs.mkdirSync(path.dirname(at), { recursive: true });
          fs.writeFileSync(at, files[rel]);
        }
        return commit(msg || "edit");
      },
      pkgFile,
    };
  }

  /* (e) one changed test file: it and the floor run, the line carries inherits and ran. */
  const e = inheritLab("inherit-one", {});
  const eBase = e.release();
  e.edit({ "tests/a.mjs": OK + "// changed\n" });
  const eRun = e.release();
  check(e.committed() && eBase.exit === 0 && !!eBase.line && !("inherits" in eBase.line) && gatesOf(eBase) === ALL
    && eRun.exit === 0 && !!eRun.line && SHA.test(eBase.line.gitTree) && eRun.line.inherits === eBase.line.gitTree
    && eRun.line.holds === false && gatesOf(eRun) === "tests-a,tests-ipc-coerce" && ranOf(eRun) === "tests/a.mjs,tests/ipc-coerce.mjs",
    "18e a green release base and one changed test file: only that file and the floor run, and the line carries inherits (the base's git tree) and ran: "
    + summary("base", eBase) + " | " + summary("then", eRun));

  /* (f) a changed helper: the files that import it, two imports down, run too; the ones that do not, do not. */
  const f = inheritLab("inherit-helper", {});
  const fBase = f.release();
  f.edit({ "tests/deep.mjs": "export const deep = 2;\n" });
  const fRun = f.release();
  check(fBase.exit === 0 && gatesOf(fBase) === ALL && fRun.exit === 0 && !!fRun.line && !!fBase.line
    && fRun.line.inherits === fBase.line.gitTree && gatesOf(fRun) === "tests-b,tests-ipc-coerce" && ranOf(fRun) === "tests/b.mjs,tests/ipc-coerce.mjs",
    "18f a changed test helper: the step that imports it through another helper runs with the floor, and the steps that do not import it do not: "
    + summary("base", fBase) + " | " + summary("then", fRun));

  /* (g) a changed file outside tests/ is the full profile, whichever it is; the next test-only run inherits from that full run. */
  const g = inheritLab("inherit-outside", {});
  const gBase = g.release();
  const outside = [
    ["src/leaf.mjs", { "src/leaf.mjs": "export const leaf = 2;\n" }],
    ["tools/note.mjs", { "tools/note.mjs": "export const note = 1;\n" }],
    ["package-lock.json", { "package-lock.json": "{ \"lockfileVersion\": 3 }\n" }],
    ["package.json", null],
  ];
  const gRuns = [];
  for (const [name, files] of outside) {
    if (files) g.edit(files, name);
    else {
      const p = JSON.parse(fs.readFileSync(g.pkgFile, "utf8"));
      p.private = true;
      g.edit({ "package.json": JSON.stringify(p, null, 2) + "\n" }, name);
    }
    gRuns.push([name, g.release()]);
  }
  g.edit({ "tests/c.mjs": OK + "// changed\n" }, "test only");
  const gThen = g.release();
  const gLast = gRuns[gRuns.length - 1][1];
  check(gBase.exit === 0 && gRuns.every(([, r]) => r.exit === 0 && !!r.line && !("inherits" in r.line) && gatesOf(r) === ALL)
    && !!gLast.line && SHA.test(gLast.line.gitTree) && gThen.exit === 0 && !!gThen.line && gThen.line.inherits === gLast.line.gitTree
    && gatesOf(gThen) === "tests-c,tests-ipc-coerce",
    "18g a file outside tests/ (src, tools, the lockfile, package.json) changed: the full profile runs and the line inherits nothing; the next test-only run inherits from that full run: "
    + gRuns.map(([name, r]) => name + " -> " + gatesOf(r) + (r.line && r.line.inherits ? " INHERITS" : "")).join(" | ") + " | " + summary("then", gThen));

  /* (h) a base with a hold red is not inherited. The same fix on a green base is the control, which does inherit; the copy of the
     tool with the guard cut out is the plant, which inherits the hold-red base and so skips legs the base never ran green. */
  const GUARD = "if (baseHolds(c)) continue; /* plant:inherit-hold */";
  const hRed = inheritLab("inherit-hold", { bRed: true });
  const hBase = hRed.release();
  hRed.edit({ "tests/b.mjs": B(false) }, "fix b");
  const hRun = hRed.release();
  const hGreen = inheritLab("inherit-hold-control", {});
  const hGreenBase = hGreen.release();
  hGreen.edit({ "tests/b.mjs": B(false) + "// changed\n" }, "touch b");
  const hGreenRun = hGreen.release();
  const hPlant = inheritLab("inherit-hold-planted", { bRed: true, plant: [GUARD, ""] });
  const hPlantBase = hPlant.release();
  hPlant.edit({ "tests/b.mjs": B(false) }, "fix b");
  const hPlantRun = hPlant.release();
  check(hBase.exit === 1 && !!hBase.line && hBase.line.holds === true && hRun.exit === 0 && !!hRun.line && !("inherits" in hRun.line)
    && gatesOf(hRun) === ALL
    && hGreenBase.exit === 0 && hGreenRun.exit === 0 && !!hGreenRun.line && !!hGreenBase.line
    && hGreenRun.line.inherits === hGreenBase.line.gitTree && gatesOf(hGreenRun) === "tests-b,tests-ipc-coerce"
    && hPlant.planted && hPlantBase.exit === 1 && !!hPlantBase.line && !!hPlantRun.line
    && hPlantRun.line.inherits === hPlantBase.line.gitTree && gatesOf(hPlantRun) === "tests-b,tests-ipc-coerce",
    "18h a base with a hold red is not inherited, the full profile runs; the same fix on a green base inherits, and the tool with the guard cut out inherits the hold-red base: "
    + summary("held base", hBase) + " | " + summary("then", hRun) + " | " + summary("green control", hGreenRun)
    + " | planted " + hPlant.planted + " " + summary("then", hPlantRun));
}

function realProfileTouchLegs() {
  const chainLines = file => { try { return fs.readFileSync(file, "utf8").trim().split(/\r?\n/).map(JSON.parse); } catch (e) { return []; } };
  const standIn = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-real-profile-standin-"));
  labs.push(standIn);
  fs.mkdirSync(path.join(standIn, "etiuda"), { recursive: true });
  fs.mkdirSync(path.join(standIn, "Etiuda Studio"), { recursive: true });
  fs.writeFileSync(path.join(standIn, "etiuda", "desk.json"), "original");

  const cleanLab = makeLab("rp-clean", {
    quiet: [
      'console.log("  ok   quiet leg");',
      'process.exit(0);',
    ].join("\n"),
  });
  const cleanPkg = JSON.parse(fs.readFileSync(path.join(cleanLab.lab, "package.json"), "utf8"));
  cleanPkg.scripts = { test: "node tests/quiet.mjs" };
  fs.writeFileSync(path.join(cleanLab.lab, "package.json"), JSON.stringify(cleanPkg, null, 2) + "\n");
  const cleanChains = path.join(cleanLab.root, "chains.jsonl");
  const cleanRun = run(cleanLab, ["release"], null, {
    ETIUDA_NIGHTLY_ALLOW_TEMP: "1",
    ETIUDA_LOCK_PATH: path.join(cleanLab.root, "machine.lock"),
    ETIUDA_CHAINS_PATH: cleanChains,
    ETIUDA_REAL_PROFILE_OVERRIDE: standIn,
    ETIUDA_INSTALLED_APP_RUNNING: "0", /* the desk's own installed app must not decide this leg */
  });
  const cleanLine = chainLines(cleanChains).pop() || null;
  check(cleanRun.exit === 0 && !!cleanLine && cleanLine.holds === false
    && (!cleanLine.reds || cleanLine.reds.length === 0),
    "19a an untouched profile run does not hold: exit 0, holds false");

  const touchedLab = makeLab("rp-touched", {
    toucher: [
      'import fs from "node:fs";',
      'import path from "node:path";',
      'const root = process.env.ETIUDA_REAL_PROFILE_OVERRIDE;',
      'fs.writeFileSync(path.join(root, "etiuda", "intruder.json"), "touched");',
      'console.log("  ok   touched leg");',
      'process.exit(0);',
    ].join("\n"),
  });
  const touchedPkg = JSON.parse(fs.readFileSync(path.join(touchedLab.lab, "package.json"), "utf8"));
  touchedPkg.scripts = { test: "node tests/toucher.mjs" };
  fs.writeFileSync(path.join(touchedLab.lab, "package.json"), JSON.stringify(touchedPkg, null, 2) + "\n");
  const touchedChains = path.join(touchedLab.root, "chains.jsonl");
  const touchedRun = run(touchedLab, ["release"], null, {
    ETIUDA_NIGHTLY_ALLOW_TEMP: "1",
    ETIUDA_LOCK_PATH: path.join(touchedLab.root, "machine.lock"),
    ETIUDA_CHAINS_PATH: touchedChains,
    ETIUDA_REAL_PROFILE_OVERRIDE: standIn,
    ETIUDA_INSTALLED_APP_RUNNING: "0", /* the desk's own installed app must not decide this leg */
  });
  const touchedLine = chainLines(touchedChains).pop() || null;
  const touchedReds = touchedLine ? touchedLine.reds : [];
  check(touchedRun.exit === 78 && !!touchedLine && touchedLine.holds === true
    && touchedReds.some(r => r.cause && r.cause.indexOf("touched the real profile") > -1 && r.class === "hold" && r.gate === "release"),
    "19b a profile run touching the stand-in real profile is held and named: exit 78, holds true, red named release with 'touched the real profile'");

  /* 19c leg 1: App running, a change in the stand-in profile, area mode: a warn line naming the cause, no hold, the run continues. */
  const areaTouchLab = makeLab("rp-area-touched", {
    quiet: [
      'console.log("  ok   quiet leg");',
      'process.exit(0);',
    ].join("\n"),
    toucher: [
      'import fs from "node:fs";',
      'import path from "node:path";',
      'const root = process.env.ETIUDA_REAL_PROFILE_OVERRIDE;',
      'fs.writeFileSync(path.join(root, "etiuda", "area-intruder.json"), "touched");',
      'console.log("  ok   toucher leg");',
      'process.exit(0);',
    ].join("\n"),
  }, {
    git: true,
    gatesFor: true,
    files: {
      "src/leaf.mjs": "export const leaf = 1;\n",
    },
  });
  const areaTouchPkg = JSON.parse(fs.readFileSync(path.join(areaTouchLab.lab, "package.json"), "utf8"));
  areaTouchPkg.scripts = {
    test: "node tests/plant-hold.mjs && node tests/toucher.mjs && node tests/plant-compare.mjs",
    toucher: "node tests/toucher.mjs",
  };
  fs.writeFileSync(path.join(areaTouchLab.lab, "package.json"), JSON.stringify(areaTouchPkg, null, 2) + "\n");
  fs.writeFileSync(path.join(areaTouchLab.lab, "tests", "plant-hold.mjs"), 'console.log("  ok   plant-hold");\nprocess.exit(0);\n');
  fs.writeFileSync(path.join(areaTouchLab.lab, "tests", "plant-compare.mjs"), 'console.log("  ok   plant-compare");\nprocess.exit(0);\n');
  spawnSync("git", ["add", "."], { cwd: areaTouchLab.lab });
  spawnSync("git", ["commit", "-q", "-m", "initial"], { cwd: areaTouchLab.lab });
  fs.appendFileSync(path.join(areaTouchLab.lab, "tests", "toucher.mjs"), "// edited so area selects it\n");
  const areaTouchChains = path.join(areaTouchLab.root, "chains.jsonl");
  const areaTouchRun = run(areaTouchLab, ["area", "HEAD"], null, {
    ETIUDA_LOCK_PATH: path.join(areaTouchLab.root, "machine.lock"),
    ETIUDA_CHAINS_PATH: areaTouchChains,
    ETIUDA_REAL_PROFILE_OVERRIDE: standIn,
    ETIUDA_INSTALLED_APP_RUNNING: "1",
  });
  const areaTouchLine = chainLines(areaTouchChains).pop() || null;
  const areaTouchReds = areaTouchLine ? areaTouchLine.reds : [];
  check(areaTouchRun.exit === 0 && !!areaTouchLine && areaTouchLine.holds === false
    && /^WARN .*the real profile changed while the installed app ran, so it cannot be attributed/m.test(areaTouchRun.out)
    && areaTouchReds.some(r => r.class === "warn" && r.cause.indexOf("the real profile changed while the installed app ran, so it cannot be attributed") > -1),
    "19c app running, a change in the stand-in profile, area mode: a warn line naming the cause, no hold, the run continues");

  /* 19d leg 2: App running, profile mode: exit 78, refused, named. */
  const profTouchLab = makeLab("rp-prof-touched", {
    toucher: [
      'import fs from "node:fs";',
      'import path from "node:path";',
      'const root = process.env.ETIUDA_REAL_PROFILE_OVERRIDE;',
      'fs.writeFileSync(path.join(root, "etiuda", "prof-intruder.json"), "touched");',
      'console.log("  ok   prof touched leg");',
      'process.exit(0);',
    ].join("\n"),
  });
  const profTouchPkg = JSON.parse(fs.readFileSync(path.join(profTouchLab.lab, "package.json"), "utf8"));
  profTouchPkg.scripts = { test: "node tests/toucher.mjs" };
  fs.writeFileSync(path.join(profTouchLab.lab, "package.json"), JSON.stringify(profTouchPkg, null, 2) + "\n");
  const profTouchChains = path.join(profTouchLab.root, "chains.jsonl");
  const profTouchRun = run(profTouchLab, ["release"], null, {
    ETIUDA_NIGHTLY_ALLOW_TEMP: "1",
    ETIUDA_LOCK_PATH: path.join(profTouchLab.root, "machine.lock"),
    ETIUDA_CHAINS_PATH: profTouchChains,
    ETIUDA_REAL_PROFILE_OVERRIDE: standIn,
    ETIUDA_INSTALLED_APP_RUNNING: "1",
  });
  const profTouchLine = chainLines(profTouchChains).pop() || null;
  const profTouchReds = profTouchLine ? profTouchLine.reds : [];
  check(profTouchRun.exit === 78 && !!profTouchLine && profTouchLine.holds === true
    && /REFUSED .*the real profile changed while the installed app ran, so it cannot be attributed/.test(profTouchRun.out)
    && profTouchReds.some(r => r.cause && r.cause.indexOf("the real profile changed while the installed app ran, so it cannot be attributed") > -1 && r.class === "hold" && r.gate === "release"),
    "19d app running, profile mode: exit 78, refused, named");

  /* 19e leg 4: A planted removal of the running-app check turns leg 1 red, by the tree's plant convention, honouring ETIUDA_PLANTS=off. */
  if (PLANTS_OFF) {
    skip("19e plant running-app-check turns leg 1 red (ETIUDA_PLANTS=off)");
  } else {
    const labTool = path.join(areaTouchLab.lab, "tools", "gate-run.mjs");
    const origTool = fs.readFileSync(labTool, "utf8");
    const GUARD = "const installedAppRan = (installedAppRunningAtStart || installedAppRunningAtEnd); /* plant:running-app-check */";
    const plantedTool = origTool.replace(GUARD, "const installedAppRan = false; /* plant:running-app-check */");
    const planted = plantedTool !== origTool;
    fs.writeFileSync(labTool, plantedTool);
    const plantChains = path.join(areaTouchLab.root, "chains-plant.jsonl");
    fs.appendFileSync(path.join(areaTouchLab.lab, "tests", "toucher.mjs"), "// touched again\n");
    const plantRun = run(areaTouchLab, ["area", "HEAD"], null, {
      ETIUDA_LOCK_PATH: path.join(areaTouchLab.root, "machine.lock"),
      ETIUDA_CHAINS_PATH: plantChains,
      ETIUDA_REAL_PROFILE_OVERRIDE: standIn,
      ETIUDA_INSTALLED_APP_RUNNING: "1",
    });
    fs.writeFileSync(labTool, origTool);
    const plantLine = chainLines(plantChains).pop() || null;
    const plantReds = plantLine ? plantLine.reds : [];
    check(planted && plantRun.exit === 78 && !!plantLine && plantLine.holds === true
      && plantReds.some(r => r.class === "hold" && r.cause.indexOf("touched the real profile") > -1),
      "19e planted removal of the running-app check turns leg 1 red: planted=" + planted + " exit=" + plantRun.exit);
  }

  /* 19f Studio also: shell-guards 7e with the hook set skips its untouched half and keeps its refusal half. */
  {
    const sgLabDir = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-sg7e-standin-"));
    labs.push(sgLabDir);
    fs.mkdirSync(path.join(sgLabDir, "etiuda"), { recursive: true });
    const runSg7e = (hookVal, modifyProfile) => spawnSync(process.execPath, ["--input-type=module", "-e", `
      import fs from "node:fs";
      import path from "node:path";
      import { spawnSync } from "node:child_process";
      import * as door from "./tests/shell-door.mjs";
      const roots = door.realProfileFolders();
      const realUd = roots[0];
      const snapshotDir = dir => {
        if (!fs.existsSync(dir)) return null;
        const map = {};
        for (const ent of fs.readdirSync(dir).sort()) {
          try {
            const st = fs.statSync(path.join(dir, ent));
            map[ent] = { size: st.size, mtimeMs: st.mtimeMs };
          } catch (e) { map[ent] = { error: e.code }; }
        }
        return map;
      };
      const appAtStart7e = door.isInstalledAppRunning ? door.isInstalledAppRunning() : false;
      const snapBefore = snapshotDir(realUd);
      const runNode = code => spawnSync(process.execPath, ["--input-type=module", "-e", code], {
        cwd: ${JSON.stringify(ROOT)},
        encoding: "utf8",
        windowsHide: true,
        env: Object.assign({}, process.env, { ETIUDA_REAL_PROFILE_OVERRIDE: ${JSON.stringify(sgLabDir)} })
      });
      const r7e = runNode('import { realProfileGuard } from "./tests/shell-door.mjs"; realProfileGuard(' + JSON.stringify(realUd) + ');');
      if (${modifyProfile}) {
        fs.writeFileSync(path.join(realUd, "changed-" + Date.now() + ".txt"), "modified");
      }
      const snapAfter = snapshotDir(realUd);
      const appAtEnd7e = door.isInstalledAppRunning ? door.isInstalledAppRunning() : false;
      const appRan7e = appAtStart7e || appAtEnd7e;
      const snapSame = JSON.stringify(snapBefore) === JSON.stringify(snapAfter);
      const refused7e = r7e.status === 78 && r7e.stdout.indexOf("#refused real-profile") > -1;
      if (appRan7e) {
        if (refused7e) {
          console.log("ok-7e-skipped-untouched: the real profile changed while the installed app ran, so it cannot be attributed");
          process.exit(0);
        } else {
          process.exit(1);
        }
      } else {
        if (refused7e && snapSame) {
          console.log("ok-7e-untouched");
          process.exit(0);
        } else {
          process.exit(2);
        }
      }
    `], {
      cwd: ROOT,
      encoding: "utf8",
      env: Object.assign({}, process.env, {
        ETIUDA_REAL_PROFILE_OVERRIDE: sgLabDir,
        ETIUDA_INSTALLED_APP_RUNNING: hookVal,
      }),
    });

    const withHook = runSg7e("1", true);
    const withoutHook = runSg7e("0", true);
    check(withHook.status === 0 && withHook.stdout.indexOf("the real profile changed while the installed app ran, so it cannot be attributed") > -1
      && withoutHook.status === 2,
      "19f shell-guards 7e with the hook set skips its untouched half and keeps its refusal half: withHook=" + withHook.status + " withoutHook=" + withoutHook.status);
  }
}

/* 28 (a to c). PLANTS RUN WHERE THEY EARN THEIR COST. The lab's one leg writes the ETIUDA_PLANTS it was given to a probe file.
   28a with nothing set, a file run and a script run each hand the gate ETIUDA_PLANTS=off, and each chain line says plants "off".
   28b --plants, and ETIUDA_PLANTS=on in the environment, each hand it "on", and the chain line says "on". 28c the default lifted
   (plant:plants-default-off): a file run with nothing set hands the gate something other than "off", so 28a's measure sees it. */
function plantsDefaultLegs() {
  const PROBE = 'import fs from "node:fs";\n'
    + 'if (process.env.ETIUDA_PLANT_PROBE) fs.writeFileSync(process.env.ETIUDA_PLANT_PROBE, String(process.env.ETIUDA_PLANTS ?? "(unset)"));\n'
    + 'console.log("  ok   leg 0");\nprocess.exit(0);\n';
  const l = makeLab("plants", { probe: PROBE }, { git: true, gatesFor: true });
  for (const args of [["config", "user.email", "lab@example.invalid"], ["config", "user.name", "lab"], ["config", "commit.gpgsign", "false"],
    ["add", "."], ["commit", "-q", "-m", "base"]]) {
    const r = spawnSync("git", args, { cwd: l.lab, encoding: "utf8" });
    if (r.status !== 0) throw new Error("lab git " + args.join(" ") + ": " + (r.stderr || r.error));
  }
  const probe = path.join(l.root, "plants-probe.txt");
  const chains = path.join(path.dirname(l.runs), "chains.jsonl");
  const lines = () => fs.existsSync(chains) ? fs.readFileSync(chains, "utf8").split("\n").filter(Boolean) : [];
  const once = (args, plants) => {
    try { fs.unlinkSync(probe); } catch (e) { /* none yet */ }
    const had = lines().length;
    const r = run(l, args, null, { ETIUDA_PLANT_PROBE: probe, ETIUDA_PLANTS: plants });
    const seen = fs.existsSync(probe) ? fs.readFileSync(probe, "utf8").trim() : "(the gate did not run)";
    const now = lines();
    let recorded = "(no chain line)";
    if (now.length > had) { try { recorded = String(JSON.parse(now[now.length - 1]).plants); } catch (e) { recorded = "(unreadable chain line)"; } }
    return { exit: r.exit, seen, recorded, say: args.join(" ") + " gave " + seen + ", recorded " + recorded + ", exit " + r.exit };
  };
  const f0 = once(["file", "tests/probe.mjs"], "");
  const s0 = once(["probe"], "");
  check([f0, s0].every(x => x.exit === 0 && x.seen === "off" && x.recorded === "off"),
    "28a with nothing set a file run and a script run hand the gate ETIUDA_PLANTS=off and the chain line says so: " + f0.say + "; " + s0.say);
  const f1 = once(["file", "tests/probe.mjs", "--plants"], "");
  const e1 = once(["file", "tests/probe.mjs"], "on");
  check([f1, e1].every(x => x.exit === 0 && x.seen === "on" && x.recorded === "on"),
    "28b --plants, or ETIUDA_PLANTS=on, hands the gate plants on and the chain line says so: " + f1.say + "; ETIUDA_PLANTS=on " + e1.say);
  if (PLANTS_OFF) {
    skip("28c lifting plant:plants-default-off runs plants in a file run with nothing set (ETIUDA_PLANTS=off)");
  } else {
    const toolFile = path.join(l.lab, "tools", "gate-run.mjs");
    const src = fs.readFileSync(toolFile, "utf8");
    const planted = src.replace(/^[^\n]*\/\*\s*plant:plants-default-off\s*\*\/[^\n]*$/m, "/* plant:plants-default-off removed */");
    fs.writeFileSync(toolFile, planted);
    const p0 = once(["file", "tests/probe.mjs"], "");
    fs.writeFileSync(toolFile, src);
    check(planted !== src && p0.exit === 0 && p0.seen !== "off",
      "28c lifting plant:plants-default-off runs plants in a file run with nothing set, which 28a's measure sees: " + p0.say);
  }
}

function fileModeLegs() {
  const OK = prints(1, 0, "process.exit(0);");
  const l = makeLab("file-mode", {
    named: OK,
  }, {
    git: true,
    gatesFor: true,
    files: {
      "tests/unnamed.mjs": prints(1, 0, "process.exit(0);"),
      "tools/helper.mjs": "export const helper = 1;\n",
    },
  });

  for (const args of [
    ["config", "user.email", "lab@example.invalid"],
    ["config", "user.name", "lab"],
    ["config", "commit.gpgsign", "false"],
    ["add", "."],
    ["commit", "-q", "-m", "base"],
  ]) {
    const r = spawnSync("git", args, { cwd: l.lab, encoding: "utf8" });
    if (r.status !== 0) throw new Error("lab git " + args.join(" ") + ": " + (r.stderr || r.error));
  }

  const expectedBlob = spawnSync("git", ["rev-parse", "HEAD:tests/named.mjs"], { cwd: l.lab, encoding: "utf8" }).stdout.trim();
  const lockFile = path.join(l.root, "machine.lock");
  const clearRuns = () => {
    if (fs.existsSync(l.runs)) {
      for (const f of fs.readdirSync(l.runs)) if (f.endsWith(".json")) fs.unlinkSync(path.join(l.runs, f));
    }
    if (fs.existsSync(lockFile)) fs.unlinkSync(lockFile);
  };
  const countRecords = () => (fs.existsSync(l.runs) ? fs.readdirSync(l.runs).filter(f => f.endsWith(".json")).length : 0);

  /* 1. A named file runs, and its record has dirty false on a clean lab tree, filePath the normalised path,
     and fileBlob equal to git rev-parse HEAD:<path>. */
  clearRuns();
  const r1 = run(l, ["file", "tests/named.mjs"], null, { ETIUDA_LOCK_PATH: lockFile });
  const rec1 = r1.byGate["tests-named"];
  check(r1.exit === 0 && !!rec1 && rec1.dirty === false
    && rec1.filePath === "tests/named.mjs" && rec1.fileBlob === expectedBlob,
    "20a a named file runs, its record has dirty false, filePath normalised, and fileBlob equal to rev-parse: exit="
    + r1.exit + " dirty=" + (rec1 && rec1.dirty) + " path=" + (rec1 && rec1.filePath) + " blob=" + (rec1 && rec1.fileBlob));

  /* 2. A package.json edit in the lab makes the same run read dirty true. */
  clearRuns();
  const pkgPath = path.join(l.lab, "package.json");
  const pkgContent = fs.readFileSync(pkgPath, "utf8");
  fs.writeFileSync(pkgPath, pkgContent + "\n");
  const r2 = run(l, ["file", "tests/named.mjs"], null, { ETIUDA_LOCK_PATH: lockFile });
  const rec2 = r2.byGate["tests-named"];
  check(r2.exit === 0 && !!rec2 && rec2.dirty === true
    && rec2.filePath === "tests/named.mjs" && rec2.fileBlob === expectedBlob,
    "20b a package.json edit in the lab makes the same run read dirty true: exit="
    + r2.exit + " dirty=" + (rec2 && rec2.dirty));
  fs.writeFileSync(pkgPath, pkgContent);

  /* 3. Each refusal, one case each, with no record written and no lock taken:
        an unnamed file under tests/, an absolute path, ../ out of the tree, a file under tools/, a missing file. */
  clearRuns();
  const r3_unnamed = run(l, ["file", "tests/unnamed.mjs"], null, { ETIUDA_LOCK_PATH: lockFile });
  check(r3_unnamed.exit === 78 && countRecords() === 0 && !fs.existsSync(lockFile),
    "20c an unnamed file under tests/ is refused with exit 78, no record written, no lock taken: exit " + r3_unnamed.exit);

  clearRuns();
  const absPath = path.resolve(l.lab, "tests/named.mjs");
  const r3_abs = run(l, ["file", absPath], null, { ETIUDA_LOCK_PATH: lockFile });
  check(r3_abs.exit === 78 && countRecords() === 0 && !fs.existsSync(lockFile),
    "20d an absolute path is refused with exit 78, no record written, no lock taken: exit " + r3_abs.exit);

  clearRuns();
  const r3_out = run(l, ["file", "../tests/named.mjs"], null, { ETIUDA_LOCK_PATH: lockFile });
  check(r3_out.exit === 78 && countRecords() === 0 && !fs.existsSync(lockFile),
    "20e a path leaving the tree is refused with exit 78, no record written, no lock taken: exit " + r3_out.exit);

  clearRuns();
  const r3_tools = run(l, ["file", "tools/helper.mjs"], null, { ETIUDA_LOCK_PATH: lockFile });
  check(r3_tools.exit === 78 && countRecords() === 0 && !fs.existsSync(lockFile),
    "20f a file under tools/ is refused with exit 78, no record written, no lock taken: exit " + r3_tools.exit);

  clearRuns();
  const r3_missing = run(l, ["file", "tests/missing.mjs"], null, { ETIUDA_LOCK_PATH: lockFile });
  check(r3_missing.exit === 78 && countRecords() === 0 && !fs.existsSync(lockFile),
    "20g a missing file is refused with exit 78, no record written, no lock taken: exit " + r3_missing.exit);

  /* 4. A Windows-spelled path (tests\\x.mjs) names the same file as the forward one. */
  clearRuns();
  const r4 = run(l, ["file", "tests\\named.mjs"], null, { ETIUDA_LOCK_PATH: lockFile });
  const rec4 = r4.byGate["tests-named"];
  check(r4.exit === 0 && !!rec4 && rec4.filePath === "tests/named.mjs"
    && rec4.fileBlob === expectedBlob,
    "20h a Windows-spelled path names the same file as the forward one: exit=" + r4.exit
    + " path=" + (rec4 && rec4.filePath));

  /* 5. A planted removal of the 'names' check turns leg 3's unnamed case red, by the tree's plant convention,
        marked so a merge skips it. */
  if (PLANTS_OFF) {
    skip("20i planted removal of names check turns leg 3 unnamed case red (ETIUDA_PLANTS=off)");
  } else {
    clearRuns();
    const labTool = path.join(l.lab, "tools", "gate-run.mjs");
    const origTool = fs.readFileSync(labTool, "utf8");
    const GUARD = "if (!isNamedTestFile(pkg, gf, norm)) { /* plant:file-names */";
    const plantedTool = origTool.replace(GUARD, "if (false && !isNamedTestFile(pkg, gf, norm)) { /* plant:file-names */");
    const planted = plantedTool !== origTool;
    fs.writeFileSync(labTool, plantedTool);
    const r5 = run(l, ["file", "tests/unnamed.mjs"], null, { ETIUDA_LOCK_PATH: lockFile });
    fs.writeFileSync(labTool, origTool);
    check(planted && r5.exit === 0,
      "20i planted removal of names check turns leg 3 unnamed case red: planted=" + planted + " exit=" + r5.exit);
  }

  /* 6. File mode on a lab leg named only by the release profile runs it and writes a record
        with ETIUDA_PROFILE=release seen by the leg. A file named nowhere is still refused. */
  clearRuns();
  const labTool = path.join(l.lab, "tools", "gate-run.mjs");
  const origTool = fs.readFileSync(labTool, "utf8");
  const relLegCode = 'import fs from "node:fs";\n'
    + 'console.log("  ok   saw profile " + process.env.ETIUDA_PROFILE);\n'
    + 'process.exit(process.env.ETIUDA_PROFILE === "release" ? 0 : 1);\n';
  fs.writeFileSync(path.join(l.lab, "tests", "release-only.mjs"), relLegCode);
  fs.writeFileSync(path.join(l.lab, "tests", "nowhere.mjs"), 'process.exit(0);\n');
  const patchedTool = origTool.replace('export const RELEASE_ONLY_LEGS = [',
    'export const RELEASE_ONLY_LEGS = [\n  "tests/release-only.mjs",');
  fs.writeFileSync(labTool, patchedTool);
  const r6_rel = run(l, ["file", "tests/release-only.mjs"], null, { ETIUDA_LOCK_PATH: lockFile });
  const rec6_rel = r6_rel.byGate["tests-release-only"];
  const r6_nowhere = run(l, ["file", "tests/nowhere.mjs"], null, { ETIUDA_LOCK_PATH: lockFile });
  fs.writeFileSync(labTool, origTool);
  check(r6_rel.exit === 0 && !!rec6_rel && rec6_rel.filePath === "tests/release-only.mjs"
    && r6_rel.out.includes("saw profile release") && r6_nowhere.exit === 78 && countRecords() === 1,
    "20j file mode on a leg named only by release profile runs it with ETIUDA_PROFILE=release, writing a record, while a file named nowhere is refused: exit="
    + r6_rel.exit + " nowhere=" + r6_nowhere.exit);
}

/* 21. An area run inherits green only from a run that covered it.
   The rule that "code that has passed a test has passed it" holds for the gates that ran,
   not for gates that never ran. */

/* ---- 24 (a to e). AN AREA RUN CARRIES ON AFTER A TEST-ONLY FIX (planAreaResume) --------------------------------------------------------
   A lab repository, a hand-written area chain line for its first commit (a, b, w, d and the floor's ipc-coerce green, c the red
   that ended it), and the lab's own copy of the tool asked, through a child that imports it, what a later commit carries.
   b imports tests/helper.mjs; w lists a folder; d runs with an argument. 24a one changed test: only b is carried. 24b a changed
   helper: nothing. 24c a changed file outside tests/: no resume. 24d a resumed line's own carried list is lent again. 24e a base
   whose recorded git tree is not its head's: no resume. */
/* ---- 25 (a to d). THE WALL-CLOCK LIMIT ON ONE GATE, AND AN AREA RUN TAKING A LANE (by decision;
   the engine's tests/gate-run.mjs 16a to 16d) ------------------------------------------------------------------------------------------
   25a a gate still running at the limit is stopped with its own child and reads red; 25b the control, the limit lifted by its plant.
   25c an area run with every lane held is refused, in a narrow plan (not one failed closed, which is heavy whatever); 25d the
   control, the same run green with the lane free. */
/* "Its child gone", read honestly on every platform. On Linux a
   killed child nobody has reaped yet is a zombie, and kill(pid, 0) answers true for a zombie, so 25a read a dead child as alive
   wherever PID 1 reaps lazily. Off Windows the leg therefore reads /proc/<pid>/stat as well: no entry, or state Z, is gone, and
   it waits up to 2 s for the child to go. On Windows the answer is kill(pid, 0) alone, read once, as it always was. The reader is
   an argument so the Linux branch can be driven from this desk with a stand-in for /proc (25a2). */
function childGone(pid, platform = process.platform, readStat = (p) => fs.readFileSync("/proc/" + p + "/stat", "utf8")) {
  const n = Number(pid);
  if (platform === "linux") {
    let stat = null;
    try { stat = String(readStat(n)); } catch (e) { if (e && e.code === "ENOENT") return true; }
    if (stat !== null) {
      const close = stat.lastIndexOf(")"), state = close >= 0 ? stat.slice(close + 1).trim().charAt(0) : "";
      if (state === "Z" || state === "X") return true;
    }
  }
  try { process.kill(n, 0); return false; } catch { return true; }
}
function childGoneSoon(pid) {
  if (process.platform === "win32") return childGone(pid);
  const until = Date.now() + 2000;
  while (!childGone(pid) && Date.now() < until) spawnSync(process.execPath, ["-e", "setTimeout(()=>0,100)"]);
  return childGone(pid);
}
function zombieReaderLeg() {
  const legacyAlive = (pid) => { try { process.kill(Number(pid), 0); return true; } catch { return false; } };
  const me = process.pid, enoent = () => { const e = new Error("no such entry"); e.code = "ENOENT"; throw e; };
  const zombie = me + " (node) Z 1 " + me + " " + me + " 0 -1", running = me + " (a) b) S 1 " + me + " " + me + " 0 -1";
  const r = {
    legacyReadsZombieAlive: legacyAlive(me),
    zombieGone: childGone(me, "linux", () => zombie),
    runningKept: childGone(me, "linux", () => running) === false,
    noEntryGone: childGone(me, "linux", enoent),
    windowsIgnoresReader: childGone(me, "win32", () => zombie) === false,
  };
  check(Object.values(r).every(Boolean),
    "25a2 its child gone reads a zombie as gone off Windows, by a stand-in for /proc/<pid>/stat (the old kill(pid, 0) alone read it"
    + " alive), keeps a running child (a name holding a bracket), reads no entry as gone, and on Windows ignores the reader: "
    + JSON.stringify(r));
}
function wallAndLaneLegs() {
  const hang = [
    'import { spawn } from "node:child_process";',
    'import fs from "node:fs";',
    'const g = spawn(process.execPath, ["-e", "setTimeout(() => {}, 30000)"], { stdio: "ignore" });',
    'fs.writeFileSync(process.env.HANG_PID_FILE, String(g.pid));',
    'setTimeout(() => process.exit(0), 8000);',
    '',
  ].join("\n");
  const l = makeLab("wall", { hang });
  const pidFile = path.join(l.root, "grandchild.pid"), lockAt = { ETIUDA_LOCK_PATH: path.join(l.root, "machine.lock") };
  const runHang = () => {
    try { fs.rmSync(pidFile, { force: true }); } catch {}
    const t0 = Date.now(), r = run(l, ["hang"], null, Object.assign({ ETIUDA_STEP_WALL_MS: "2000", HANG_PID_FILE: pidFile }, lockAt)), ms = Date.now() - t0;
    const g = fs.existsSync(pidFile) ? fs.readFileSync(pidFile, "utf8").trim() : "", gone = !!g && childGoneSoon(g);
    if (g && !gone) { try { process.kill(Number(g)); } catch {} }
    return { r, ms, gone };
  };
  const toolFile = path.join(l.lab, "tools", "gate-run.mjs"), toolSrc = fs.readFileSync(toolFile, "utf8");
  const h = runHang();
  check(h.r.exit !== 0 && h.r.out.indexOf("was still running at the wall-clock limit (2 s)") >= 0 && h.gone && h.ms < 7500,
    "25a a gate still running at the wall-clock limit is stopped with its own child and reads red: exit " + h.r.exit + ", " + h.ms + " ms, its child gone " + h.gone);
  fs.writeFileSync(toolFile, toolSrc.replace(/^[^\n]*\/\*\s*plant:step-wall\s*\*\/[^\n]*$/m, "    const wall = null; /* plant:step-wall removed */"));
  const hp = runHang();
  fs.writeFileSync(toolFile, toolSrc);
  check(hp.r.exit === 0 && hp.r.out.indexOf("wall-clock limit") < 0 && hp.ms >= 7500,
    "25b control: lifting plant:step-wall lets the same gate run its 8 s and pass, no limit said: exit " + hp.r.exit + ", " + hp.ms + " ms");

  /* 25e to 25g: A LEG'S OWN WALL, said in its head ("run: wall <n> s|min", read as "run: alone" is); ETIUDA_STEP_WALL_MS still wins. */
  const hangFile = path.join(l.lab, "tests", "hang.mjs"), hangSrc = fs.readFileSync(hangFile, "utf8");
  const runOwn = (marker, extra) => {
    fs.writeFileSync(hangFile, (marker ? marker + "\n" : "") + hangSrc);
    try { fs.rmSync(pidFile, { force: true }); } catch {}
    const t0 = Date.now(), r = run(l, ["hang"], null, Object.assign({ HANG_PID_FILE: pidFile, ETIUDA_STEP_WALL_MS: "" }, lockAt, extra || {})), ms = Date.now() - t0;
    const g = fs.existsSync(pidFile) ? fs.readFileSync(pidFile, "utf8").trim() : "";
    if (g && !childGoneSoon(g)) { try { process.kill(Number(g)); } catch {} }
    return { r, ms };
  };
  const own = runOwn("/* run: wall 2 s */");
  check(own.r.exit !== 0 && own.r.out.indexOf("was still running at the wall-clock limit (2 s)") >= 0 && own.ms < 7500,
    "25e a leg that says its own wall in its head is held to it: exit " + own.r.exit + ", " + own.ms + " ms");
  fs.writeFileSync(toolFile, toolSrc.replace(/^[^\n]*\/\*\s*plant:declared-wall\s*\*\/[^\n]*$/m, "  return STEP_WALL_MS_DEFAULT; /* plant:declared-wall removed */"));
  const ownLifted = runOwn("/* run: wall 2 s */");
  fs.writeFileSync(toolFile, toolSrc);
  const byHand = runOwn("/* run: wall 60 s */", { ETIUDA_STEP_WALL_MS: "2000" });
  fs.writeFileSync(hangFile, hangSrc);
  check(ownLifted.r.exit === 0 && ownLifted.ms >= 7500 && byHand.r.exit !== 0 && byHand.r.out.indexOf("wall-clock limit (2 s)") >= 0,
    "25f lifting plant:declared-wall lets the same leg run its 8 s and pass; and a wall set by hand wins over the leg's own: lifted exit "
    + ownLifted.r.exit + " in " + ownLifted.ms + " ms, by hand exit " + byHand.r.exit + " in " + byHand.ms + " ms");
  const dir = fs.mkdtempSync(path.join(l.root, "walls-")), at = (n, text) => { const p = path.join(dir, n); fs.writeFileSync(p, text); return p; };
  const files = { none: at("none.mjs", "process.exit(0);\n"), min45: at("m45.mjs", "/* a leg */\n/* run: wall 45 min */\nprocess.exit(0);\n"),
    huge: at("huge.mjs", "/* run: wall 900 min */\n"), deep: at("deep.mjs", "\n".repeat(20) + "/* run: wall 45 min */\n") };
  const driver = "import { pathToFileURL } from 'node:url';\n"
    + "const m = await import(pathToFileURL(" + JSON.stringify(path.join(ROOT, "tools", "gate-run.mjs")) + ").href);\n"
    + "const f = " + JSON.stringify(files) + ", o = {};\n"
    + "for (const k of Object.keys(f)) o[k] = m.stepWallFor(f[k], {});\n"
    + "console.log(JSON.stringify({ o, def: m.STEP_WALL_MS_DEFAULT, max: m.STEP_WALL_MAX_MS }));\n";
  const ur = spawnSync(process.execPath, ["--input-type=module", "-e", driver], { encoding: "utf8", timeout: 30000 });
  let unit = null;
  try { unit = JSON.parse(String(ur.stdout).trim().split(/\r?\n/).pop()); } catch (e) { unit = null; }
  check(!!unit && unit.o.none === unit.def && unit.o.min45 === 45 * 60000 && unit.o.huge === unit.max && unit.max === 90 * 60000 && unit.o.deep === unit.def,
    "25g a leg's own wall is read in minutes or seconds from its first lines only, at most 90 min, and with none the default stands: "
    + JSON.stringify(unit || String(ur.stderr).slice(-200)));

  /* The lane: a lab repository whose second commit changes one test alone, so its area plan is narrow. */
  const OK = 'console.log("  ok   leg");\nprocess.exit(0);\n';
  const a = makeLab("lane", { a: OK, b: OK, hold: "setTimeout(() => process.exit(0), 30000);\n" }, { git: true, gatesFor: true });
  const g = (...args) => spawnSync("git", ["-c", "user.name=lab", "-c", "user.email=lab@example.invalid"].concat(args), { cwd: a.lab, encoding: "utf8", timeout: 30000 });
  g("add", "."); g("commit", "-q", "-m", "base");
  fs.writeFileSync(path.join(a.lab, "tests", "a.mjs"), OK + "// changed\n");
  g("add", "."); g("commit", "-q", "-m", "a test changed");
  const aLock = { ETIUDA_LOCK_PATH: path.join(a.root, "machine.lock"), ETIUDA_LOCK_TIMEOUT_MS: "1500", ETIUDA_AREA_RESUME: "off" };
  const holder = spawn(process.execPath, [path.join(a.lab, "tools", "machine-lock.mjs"), "run", "--", process.execPath, path.join(a.lab, "tests", "hold.mjs")],
      /* Off Windows the holder leads its own process group, so the stop below takes machine-lock's wrapper and the held child together
         (a SIGKILL to the wrapper alone left the child holding the lane). */
      { cwd: a.lab, env: Object.assign({}, process.env, { ETIUDA_LOCK_PATH: aLock.ETIUDA_LOCK_PATH }), stdio: "ignore", windowsHide: true,
        detached: process.platform !== "win32" });
  const t0 = Date.now();
  while (!fs.existsSync(aLock.ETIUDA_LOCK_PATH) && Date.now() - t0 < 15000) spawnSync(process.execPath, ["-e", "setTimeout(()=>0,200)"]);
  let held = null;
  try { held = run(a, ["area", "HEAD~1...HEAD"], null, aLock); }
  finally {
    if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(holder.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
    else { try { process.kill(-holder.pid, "SIGKILL"); } catch { try { holder.kill("SIGKILL"); } catch {} } }
  }
  check(held.exit !== 0 && held.out.indexOf("could not acquire machine lock") >= 0 && held.out.indexOf("fail-closed") < 0,
    "25c an area run takes a lane: with every lane held a narrow area run is refused rather than run beside them: exit " + held.exit
    + (held.out.indexOf("fail-closed") >= 0 ? " (its plan failed closed, which proves nothing)" : ""));
  const free = run(a, ["area", "HEAD~1...HEAD"], null, aLock);
  check(free.exit === 0 && free.out.indexOf("taking machine lock for heavy run (area)") >= 0 && free.out.indexOf("fail-closed") < 0,
    "25d control: with the lane free the same narrow area run takes it and runs green: exit " + free.exit);
}

/* 27a. A SHARD'S FLAKE HOLDS NOTHING. A shard (ETIUDA_AREA_SHARD) whose only red is a gate red once and green at its one rerun
   exits 0, names the flake in its output, its summary and its chain line, holds no red, and the gate's own entry keeps its first
   exit so no resume lends it as a green. The marker sits outside the lab's tree, so writing it moves no tree. */
function shardFlakeLeg() {
  const OK = 'console.log("  ok   leg");\nprocess.exit(0);\n';
  const l = makeLab("shard-flake", { a: OK, b: OK }, { git: true, gatesFor: true });
  const marker = path.join(l.root, "ran-once");
  const g = (...args) => spawnSync("git", ["-c", "user.name=lab", "-c", "user.email=lab@example.invalid"].concat(args), { cwd: l.lab, encoding: "utf8", timeout: 30000 });
  g("add", "."); g("commit", "-q", "-m", "base");
  fs.writeFileSync(path.join(l.lab, "tests", "a.mjs"), 'import fs from "node:fs";\nconst m = ' + JSON.stringify(marker) + ';\n'
    + 'if (!fs.existsSync(m)) { fs.writeFileSync(m, "1"); console.log("  FAIL leg"); process.exit(1); }\n' + OK);
  g("add", "."); g("commit", "-q", "-m", "a test changed");
  const r = run(l, ["area", "HEAD~1...HEAD"], null, { ETIUDA_LOCK_PATH: path.join(l.root, "machine.lock"), ETIUDA_AREA_RESUME: "off", ETIUDA_AREA_SHARD: "1/1" });
  let c = null;
  try { c = JSON.parse(fs.readFileSync(path.join(l.root, "chains.jsonl"), "utf8").trim().split(/\r?\n/).pop()); } catch (e) { c = null; }
  const summary = (r.out.split(/\r?\n/).filter(x => /^gate-run: \d+ of \d+ gate/.test(x)).pop() || "no summary");
  const holdReds = c && Array.isArray(c.reds) ? c.reds.filter(x => x.class !== "warn").map(x => x.gate) : null;
  const flakes = c && Array.isArray(c.flakes) ? c.flakes.map(x => x.gate + ":" + x.exit) : null;
  const entry = c && Array.isArray(c.gates) ? c.gates.find(x => x.gate === "tests-a") : null;
  check(r.exit === 0 && /gate-run: FLAKE tests-a: red \(exit 1\) then green at its one rerun/.test(r.out) && /FLAKE tests-a/.test(summary)
    && !!c && c.holds === false && !!holdReds && holdReds.length === 0 && JSON.stringify(flakes) === '["tests-a:1"]' && !!entry && entry.exit === 1,
    "27a a shard whose only red is a flake exits 0, names the flake and holds nothing: exit " + r.exit + ", " + summary + ", holds "
    + JSON.stringify(c && c.holds) + ", hold reds " + JSON.stringify(holdReds) + ", flakes " + JSON.stringify(flakes) + ", its gate entry " + JSON.stringify(entry));
}

/* 31a, 31b. A NAMED LEG LIST THAT RAN NO CHECK IS RED. The relay core runs relay-studio once per leg id, each through
   RELAY_STUDIO_ONLY; an id the file no longer holds exits 0 with checks=0. The lab's stub does that for one id and runs one check
   for every other, so the area run must name that one step and exit red, and the same lab with every id live must be green. */
function namedListLegs() {
  const stub = (deadId) => 'const only = process.env.RELAY_STUDIO_ONLY || "";\n'
    + 'if (only === ' + JSON.stringify(deadId) + ') { console.log("#counts checks=0 skipped=5 failed=0"); process.exit(0); }\n'
    + 'console.log("  ok   " + only);\nconsole.log("#counts checks=1 skipped=0 failed=0");\nprocess.exit(0);\n';
  const OK = 'console.log("  ok   leg");\nprocess.exit(0);\n';
  const make = (kind, deadId) => {
    const l = makeLab(kind, {}, {
      git: true, gatesFor: true,
      files: {
        "tests/relay-studio.mjs": stub(deadId), "relay/unmapped.cjs": "module.exports = {};\n",
        "tests/ipc-coerce.mjs": OK, "tests/leak-hunt.mjs": OK, "tests/no-model.mjs": OK,
      },
    });
    const g = (...args) => spawnSync("git", ["-c", "user.name=lab", "-c", "user.email=lab@example.invalid"].concat(args), { cwd: l.lab, encoding: "utf8", timeout: 30000 });
    g("add", "."); g("commit", "-q", "-m", "base");
    fs.writeFileSync(path.join(l.lab, "relay", "unmapped.cjs"), "module.exports = { changed: true };\n");
    g("add", "."); g("commit", "-q", "-m", "a relay file changed");
    return Object.assign(l, { go: () => run(l, ["area", "HEAD~1...HEAD"], null, { ETIUDA_LOCK_PATH: path.join(l.root, "machine.lock"), ETIUDA_AREA_RESUME: "off" }) });
  };
  const dead = make("named-dead", "g2s3").go();
  const said = dead.out.split(/\r?\n/).filter(x => /^ {2}FAIL gate-run: .*ran no checks/.test(x));
  check(dead.exit !== 0 && /relay core/.test(dead.out) && said.length === 1 && /RELAY_STUDIO_ONLY=g2s3 ran no checks/.test(said[0]),
    "31a a relay-core leg whose id matches nothing (checks=0, exit 0) turns the area run red and is named, and no live leg is: exit "
    + dead.exit + ", " + (said.length ? said.join(" | ") : "no such line") + (/relay core/.test(dead.out) ? "" : " (the relay core was not scheduled)"));
  const lifted = make("named-lifted", "g2s3");
  const toolFile = path.join(lifted.lab, "tools", "gate-run.mjs"), toolSrc = fs.readFileSync(toolFile, "utf8");
  fs.writeFileSync(toolFile, toolSrc.replace(/^[^\n]*\/\*\s*plant:named-list-none\s*\*\/[^\n]*$/m, "    const ranNone = \"\"; /* plant:named-list-none removed */"));
  const pl = lifted.go();
  check(pl.exit === 0 && !/ran no checks/.test(pl.out) && toolSrc !== fs.readFileSync(toolFile, "utf8"),
    "31c control: lifting plant:named-list-none lets the same dead id pass as green: exit " + pl.exit);
  const live = make("named-live", "none").go();
  check(live.exit === 0 && /relay core/.test(live.out) && !/ran no checks/.test(live.out),
    "31b control: the same lab with every id live runs the relay core green and says nothing of no checks: exit " + live.exit);
}

function areaResumeLegs() {
  const OK = "process.exit(0);\n";
  const l = makeLab("area-resume", { a: OK, c: OK, d: OK, w: 'import fs from "node:fs";\nfs.readdirSync(".");\n' + OK, "ipc-coerce": OK }, {
    git: true,
    files: { "tests/b.mjs": 'import "./helper.mjs";\n' + OK, "tests/helper.mjs": "export const h = 1;\n", "src/leaf.mjs": "export const leaf = 1;\n" },
  });
  const g = (...args) => spawnSync("git", ["-c", "user.name=lab", "-c", "user.email=lab@example.invalid"].concat(args), { cwd: l.lab, encoding: "utf8", timeout: 30000 });
  const commit = (files, msg) => {
    for (const rel of Object.keys(files || {})) fs.writeFileSync(path.join(l.lab, rel), files[rel]);
    g("add", "."); g("commit", "-q", "-m", msg);
    return { head: g("rev-parse", "--short", "HEAD").stdout.trim(), tree: g("rev-parse", "HEAD^{tree}").stdout.trim() };
  };
  const first = commit(null, "base");
  const chains = path.join(l.root, "chains.jsonl");
  const STEPS = ["a", "b", "w", "d", "c", "ipc-coerce"].map(n => ({ file: "tests/" + n + ".mjs", cmd: "node tests/" + n + ".mjs",
    args: n === "d" ? ["--x"] : [] }));
  const line = (b, extra) => JSON.stringify(Object.assign({ gate: "area", tree: l.lab, head: b.head, gitTree: b.tree,
    counts: { exitCode: 1 }, gates: ["a", "b", "w", "d", "ipc-coerce", "c"].map(n => ({ gate: "tests-" + n, exit: n === "c" ? 1 : 0 })) }, extra || {}));
  const ask = (steps, mark) => {
    const driver = path.join(l.root, "ask.mjs");
    fs.writeFileSync(driver, "import { pathToFileURL } from 'node:url';\n"
      + "const m = await import(pathToFileURL(" + JSON.stringify(path.join(l.lab, "tools", "gate-run.mjs")) + ").href);\n"
      + "const r = m.planAreaResume(" + JSON.stringify(l.lab) + ", " + JSON.stringify(steps || STEPS) + ", process.argv[2], " + JSON.stringify(chains)
      + (mark === undefined ? "" : ", " + JSON.stringify(mark)) + ");\n"
      + "console.log(JSON.stringify({ reason: r.reason || '', carried: r.carried || null, run: r.steps ? r.steps.map(x => x.file) : null }));\n");
    const tree = g("rev-parse", "HEAD^{tree}").stdout.trim();
    const r = spawnSync(process.execPath, [driver, tree], { cwd: l.lab, encoding: "utf8", timeout: 30000,
      env: Object.assign({}, process.env, { ETIUDA_RUNS: l.runs, ETIUDA_CHAINS_PATH: chains }) });
    try { return JSON.parse(String(r.stdout).trim().split(/\r?\n/).pop()); } catch (e) { return { reason: "no answer: " + String(r.stderr).slice(-200), carried: null }; }
  };
  const said = r => "carried " + JSON.stringify(r.carried) + (r.reason ? ", " + r.reason : "") + (r.run ? ", run " + JSON.stringify(r.run) : "");

  fs.writeFileSync(chains, line(first) + "\n");
  commit({ "tests/a.mjs": OK + "// fixed\n" }, "a fixed");
  const a = ask();
  check(JSON.stringify(a.carried) === '["tests-b"]' && !!a.run && a.run.length === 5,
    "24a after one changed test only the green, untouched, plain, non-walking gate b is carried; a (changed), w (lists a folder), d (an argument), c (ended the run) and the floor run: " + said(a));

  commit({ "tests/helper.mjs": "export const h = 2;\n" }, "helper");
  const b = ask();
  check(JSON.stringify(b.carried) === "[]", "24b a changed helper b imports carries nothing: " + said(b));

  const third = commit({ "src/leaf.mjs": "export const leaf = 2;\n" }, "product");
  const c = ask();
  check(c.carried === null && /outside tests\//.test(c.reason), "24c a changed file outside tests/ carries nothing, the whole plan runs: " + said(c));

  fs.writeFileSync(chains, line(third, { gates: [{ gate: "tests-a", exit: 0 }, { gate: "tests-w", exit: 0 }], counts: { exitCode: 0 }, carried: ["tests-b"] }) + "\n");
  commit({ "tests/a.mjs": OK + "// again\n" }, "a again");
  const d = ask();
  check(JSON.stringify(d.carried) === '["tests-b"]', "24d a resumed run's own carried list is lent again: " + said(d));

  fs.writeFileSync(chains, line({ head: first.head, tree: third.tree }) + "\n");
  const e = ask();
  check(e.carried === null && /no area run/.test(e.reason), "24e a base whose recorded git tree is not its head's is not carried on from: " + said(e));

  /* 24i: THE SAME TREE, stopped by a red with nothing changed since (a load flake): every green plain gate carries, a gate that lists
     a folder included, since nothing it could list has changed; the gate that ended the run, the floor and a gate with an argument
     still run (carried from the engine's result-line ar9). */
  const now = { head: g("rev-parse", "--short", "HEAD").stdout.trim(), tree: g("rev-parse", "HEAD^{tree}").stdout.trim() };
  fs.writeFileSync(chains, line(now) + "\n");
  const f = ask();
  check(JSON.stringify(f.carried) === '["tests-a","tests-b","tests-w"]',
    "24i on the same tree a stopped run's greens carry, the folder-lister w included; c (ended the run), d (an argument) and the floor run: " + said(f));

  /* 24j to 24l: THE SAME TREE WITH THE SAME OUTSIDE (outsideMark; carried from the engine's ar10 to ar12). Where the stopped run's
     mark of what it read from outside the tree is the mark now, the floor's ipc-coerce and the argument gate d carry too; a changed
     mark carries them not; an argument gate whose file is run twice in the plan never carries, both runs sharing one gate name. */
  fs.writeFileSync(chains, line(now, { outside: "mark-1" }) + "\n");
  const h = ask(undefined, "mark-1");
  check(JSON.stringify(h.carried) === '["tests-a","tests-b","tests-w","tests-d","tests-ipc-coerce"]',
    "24j on the same tree with the same outside mark the floor's ipc-coerce and the argument gate d carry too; c (ended the run) runs: " + said(h));
  const i = ask(undefined, "mark-2");
  check(JSON.stringify(i.carried) === '["tests-a","tests-b","tests-w"]',
    "24k a changed outside mark carries the floor and the argument gate not: " + said(i));
  const twice = STEPS.concat([{ file: "tests/d.mjs", cmd: "node tests/d.mjs --y", args: ["--y"] }]);
  const k = ask(twice, "mark-1");
  check(JSON.stringify(k.carried) === '["tests-a","tests-b","tests-w","tests-ipc-coerce"]',
    "24l an argument gate whose file runs twice in the plan does not carry, the two runs sharing one gate name: " + said(k));
}


/* ---- 24 (f to h). WHAT A TEST READS OR STARTS BY NAME IS REACHED ----------------------------------------------------------------------
   A second lab: fx reads tests/fixtures/x.json by readFileSync, sp starts tests/child.mjs by path, ar lists a folder with the
   async readdir, and ok imports nothing. 24f the fixture changed: fx runs, ok is carried. 24g the started file changed: sp runs.
   24h nothing that ar names changed and ar still runs, since it lists a folder; ok is carried in all three. */
function areaResumeByNameLegs() {
  const OK = "process.exit(0);\n";
  const l = makeLab("area-resume-name", {
    fx: 'import fs from "node:fs";\nimport path from "node:path";\nfs.readFileSync(path.join("tests", "fixtures", "x.json"));\n' + OK,
    sp: 'import { spawnSync } from "node:child_process";\nspawnSync(process.execPath, ["tests/child.mjs"]);\n' + OK,
    ar: 'import fs from "node:fs";\nfs.readdir(".", () => {});\n' + OK,
    ok: OK, "ipc-coerce": OK,
  }, { git: true, files: { "tests/fixtures/x.json": "{}\n", "tests/child.mjs": OK } });
  const g = (...args) => spawnSync("git", ["-c", "user.name=lab", "-c", "user.email=lab@example.invalid"].concat(args), { cwd: l.lab, encoding: "utf8", timeout: 30000 });
  const commit = (files, msg) => {
    for (const rel of Object.keys(files || {})) fs.writeFileSync(path.join(l.lab, rel), files[rel]);
    g("add", "."); g("commit", "-q", "-m", msg);
    return { head: g("rev-parse", "--short", "HEAD").stdout.trim(), tree: g("rev-parse", "HEAD^{tree}").stdout.trim() };
  };
  const chains = path.join(l.root, "chains.jsonl");
  const NAMES = ["fx", "sp", "ar", "ok", "ipc-coerce"];
  const STEPS = NAMES.map(n => ({ file: "tests/" + n + ".mjs", cmd: "node tests/" + n + ".mjs", args: [] }));
  const baseLine = b => JSON.stringify({ gate: "area", tree: l.lab, head: b.head, gitTree: b.tree, counts: { exitCode: 0 },
    gates: NAMES.map(n => ({ gate: "tests-" + n, exit: 0 })) });
  const ask = () => {
    const driver = path.join(l.root, "ask.mjs");
    fs.writeFileSync(driver, "import { pathToFileURL } from 'node:url';\n"
      + "const m = await import(pathToFileURL(" + JSON.stringify(path.join(l.lab, "tools", "gate-run.mjs")) + ").href);\n"
      + "const r = m.planAreaResume(" + JSON.stringify(l.lab) + ", " + JSON.stringify(STEPS) + ", process.argv[2], " + JSON.stringify(chains) + ");\n"
      + "console.log(JSON.stringify({ reason: r.reason || '', carried: r.carried || null }));\n");
    const r = spawnSync(process.execPath, [driver, g("rev-parse", "HEAD^{tree}").stdout.trim()], { cwd: l.lab, encoding: "utf8", timeout: 30000,
      env: Object.assign({}, process.env, { ETIUDA_RUNS: l.runs, ETIUDA_CHAINS_PATH: chains }) });
    try { return JSON.parse(String(r.stdout).trim().split(/\r?\n/).pop()); } catch (e) { return { reason: "no answer: " + String(r.stderr).slice(-200), carried: null }; }
  };
  const said = r => "carried " + JSON.stringify(r.carried) + (r.reason ? ", " + r.reason : "");
  let base = commit(null, "base");
  fs.writeFileSync(chains, baseLine(base) + "\n");
  commit({ "tests/fixtures/x.json": '{"changed":true}\n' }, "fixture");
  const f1 = ask();
  check(JSON.stringify(f1.carried) === '["tests-sp","tests-ok"]',
    "24f a changed fixture read by readFileSync reaches its reader: fx runs, sp and ok are carried, ar runs (lists a folder): " + said(f1));
  base = { head: g("rev-parse", "--short", "HEAD").stdout.trim(), tree: g("rev-parse", "HEAD^{tree}").stdout.trim() };
  fs.writeFileSync(chains, baseLine(base) + "\n");
  commit({ "tests/child.mjs": OK + "// changed\n" }, "child");
  const f2 = ask();
  check(JSON.stringify(f2.carried) === '["tests-fx","tests-ok"]',
    "24g a changed test started by path reaches the step that starts it: sp runs, fx and ok are carried: " + said(f2));
  check(f1.carried && f2.carried && f1.carried.indexOf("tests-ar") < 0 && f2.carried.indexOf("tests-ar") < 0,
    "24h a step that lists a folder with the async readdir is never carried: " + said(f1) + " | " + said(f2));
}

/* ---- 26 (a to f). THE LOCAL AREA GOES ON PAST A RED -----------------------------------------------------------------------------
   A lab repository whose second commit touches three tests, so the area plans them and the floor. 26a the first red, the third
   green: all three run, the exit is the first red's, and the summary and the chain line name the red, with no stop. 26b the build
   gate (tests/drift.mjs, in BUILD_GATES) red: the run stops after it, names the stop, and runs nothing after. 26c the test-only fix
   of 26a's red, resumed: only the red reruns, the greens carry, the last green among them. 26d a gate that refused goes on.
   26e a green gate that touched the (stand-in) real profile: the run stops at once after it, exit 78. 26f a line that stopped
   after a green gate lends every green but that one; a line with no stop (written before) keeps the old rule. */
function pastRedLegs() {
  const RED = 'console.log("  FAIL leg 0");\nprocess.exit(1);\n', OK = 'console.log("  ok   leg 0");\nprocess.exit(0);\n';
  const floorFiles = { "tests/ipc-coerce.mjs": OK, "tests/leak-hunt.mjs": OK, "tests/no-model.mjs": OK };
  const lab = (kind, chain, files) => {
    const l = makeLab(kind, {}, { git: true, gatesFor: true, files: Object.assign({}, floorFiles, files) });
    fs.writeFileSync(path.join(l.lab, "package.json"), JSON.stringify({ name: "etiuda-studio", version: "0.0.0",
      scripts: { test: chain.map(n => "node tests/" + n + ".mjs").join(" && ") } }, null, 2) + "\n");
    l.g = (...args) => spawnSync("git", ["-c", "user.name=lab", "-c", "user.email=lab@example.invalid"].concat(args), { cwd: l.lab, encoding: "utf8", timeout: 30000 });
    l.g("add", "."); l.g("commit", "-q", "-m", "base");
    for (const n of chain) fs.appendFileSync(path.join(l.lab, "tests", n + ".mjs"), "// touched\n");
    l.g("add", "."); l.g("commit", "-q", "-m", "touch");
    l.standIn = path.join(l.root, "stand-in-profile");
    fs.mkdirSync(path.join(l.standIn, "etiuda"), { recursive: true });
    l.env = { ETIUDA_LOCK_PATH: path.join(l.root, "machine.lock"), ETIUDA_REAL_PROFILE_OVERRIDE: l.standIn, ETIUDA_INSTALLED_APP_RUNNING: "0" };
    return l;
  };
  const lastChain = l => { try { return JSON.parse(fs.readFileSync(path.join(l.root, "chains.jsonl"), "utf8").trim().split(/\r?\n/).pop()); } catch (e) { return null; } };
  const summary = r => (String(r.out).split(/\r?\n/).filter(x => /^gate-run: \d+ of \d+ gate/.test(x)).pop() || "no summary");
  const ran = r => Object.keys(r.byGate).sort().join(",");

  const a = lab("past-red", ["g1", "g2", "g3"], { "tests/g1.mjs": RED, "tests/g2.mjs": OK, "tests/g3.mjs": OK });
  const ra = run(a, ["area", "HEAD~1"], null, a.env), ca = lastChain(a);
  check(ra.exit === 1 && !!ra.byGate["tests-g1"] && !!ra.byGate["tests-g2"] && !!ra.byGate["tests-g3"]
    && /tests-g1 \(exit 1\)/.test(summary(ra)) && !!ca && ca.stop === null
    && Array.isArray(ca.reds) && ca.reds.length === 1 && ca.reds[0].gate === "tests-g1" && ca.reds[0].exit === 1,
    "26a the local area goes on past a red: the first red and the third green all run, the exit is the first red's, the summary and the"
    + " chain line name the red and no stop: exit " + ra.exit + ", ran [" + ran(ra) + "], " + summary(ra) + ", stop " + JSON.stringify(ca && ca.stop));

  const b = lab("past-red-build", ["drift", "g2", "g3"], { "tests/drift.mjs": RED, "tests/g2.mjs": OK, "tests/g3.mjs": OK });
  const rb = run(b, ["area", "HEAD~1"], null, b.env), cb = lastChain(b);
  check(rb.exit === 1 && !!rb.byGate["tests-drift"] && !rb.byGate["tests-g2"] && !rb.byGate["tests-g3"]
    && /STOPPED after tests-drift: a build gate red/.test(summary(rb)) && !!cb && !!cb.stop && cb.stop.gate === "tests-drift",
    "26b a build gate red stops the area after it, every later leg reading a stale build: exit " + rb.exit + ", ran [" + ran(rb) + "], "
    + summary(rb) + ", stop " + JSON.stringify(cb && cb.stop));

  fs.writeFileSync(path.join(a.lab, "tests", "g1.mjs"), OK + "// fixed\n");
  a.g("add", "."); a.g("commit", "-q", "-m", "g1 fixed");
  for (const f of fs.readdirSync(a.runs)) fs.unlinkSync(path.join(a.runs, f));
  const rc = run(a, ["area", "HEAD~2"], null, a.env), cc = lastChain(a);
  check(rc.exit === 0 && !!rc.byGate["tests-g1"] && !rc.byGate["tests-g2"] && !rc.byGate["tests-g3"]
    && !!cc && Array.isArray(cc.carried) && cc.carried.indexOf("tests-g2") >= 0 && cc.carried.indexOf("tests-g3") >= 0,
    "26c the resume after a run that went past its red reruns only the red, its greens carried: exit " + rc.exit + ", ran [" + ran(rc)
    + "], carried " + JSON.stringify(cc && cc.carried));

  const d = lab("past-refused", ["g1", "g2"], { "tests/g1.mjs": 'console.log("#refused lab-guard");\nprocess.exit(78);\n', "tests/g2.mjs": OK });
  const rd = run(d, ["area", "HEAD~1"], null, d.env);
  check(rd.exit === 78 && !!rd.byGate["tests-g1"] && !!rd.byGate["tests-g2"] && /tests-g1 \(exit 78/.test(summary(rd)),
    "26d a gate that refused (no verdict) is named and the area goes on: exit " + rd.exit + ", ran [" + ran(rd) + "], " + summary(rd));

  const e = lab("past-profile", ["g1", "g2"], { "tests/g2.mjs": OK, "tests/g1.mjs": [
    'import fs from "node:fs";', 'import path from "node:path";',
    'fs.writeFileSync(path.join(process.env.ETIUDA_REAL_PROFILE_OVERRIDE, "etiuda", "window.json"), "touched\\n");', OK].join("\n") });
  const re = run(e, ["area", "HEAD~1"], null, e.env), ce = lastChain(e);
  check(re.exit === 78 && !!re.byGate["tests-g1"] && !re.byGate["tests-g2"] && /STOPPED after tests-g1: the real profile changed/.test(summary(re))
    && !!ce && !!ce.stop && ce.stop.gate === "tests-g1",
    "26e a gate that touched the real profile stops the area at once, a floor breach: exit " + re.exit + ", ran [" + ran(re) + "], "
    + summary(re));

  const f = lab("past-resume-rule", ["g1", "g2", "g3"], { "tests/g1.mjs": OK, "tests/g2.mjs": OK, "tests/g3.mjs": OK });
  const chains = path.join(f.root, "chains.jsonl");
  const head = f.g("rev-parse", "--short", "HEAD").stdout.trim(), tree = f.g("rev-parse", "HEAD^{tree}").stdout.trim();
  const STEPS = ["g1", "g2", "g3"].map(n => ({ file: "tests/" + n + ".mjs", cmd: "node tests/" + n + ".mjs", args: [] }));
  const gates = [{ gate: "tests-g1", exit: 1 }, { gate: "tests-g2", exit: 0 }, { gate: "tests-g3", exit: 0 }];
  const ask = extra => {
    fs.writeFileSync(chains, JSON.stringify(Object.assign({ gate: "area", tree: f.lab, head, gitTree: tree, counts: { exitCode: 1 }, gates }, extra)) + "\n");
    const driver = path.join(f.root, "ask.mjs");
    fs.writeFileSync(driver, "import { pathToFileURL } from 'node:url';\n"
      + "const m = await import(pathToFileURL(" + JSON.stringify(path.join(f.lab, "tools", "gate-run.mjs")) + ").href);\n"
      + "const r = m.planAreaResume(" + JSON.stringify(f.lab) + ", " + JSON.stringify(STEPS) + ", process.argv[2], " + JSON.stringify(chains) + ");\n"
      + "console.log(JSON.stringify({ reason: r.reason || '', carried: r.carried || null }));\n");
    const r = spawnSync(process.execPath, [driver, tree], { cwd: f.lab, encoding: "utf8", timeout: 30000,
      env: Object.assign({}, process.env, { ETIUDA_RUNS: f.runs, ETIUDA_CHAINS_PATH: chains }) });
    try { return JSON.parse(String(r.stdout).trim().split(/\r?\n/).pop()); } catch (x) { return { reason: "no answer: " + String(r.stderr).slice(-200), carried: null }; }
  };
  const ranOn = ask({ stop: null }), stopped = ask({ stop: { gate: "tests-g3", why: "the real profile changed" } }), old = ask({});
  check(JSON.stringify(ranOn.carried) === '["tests-g2","tests-g3"]' && JSON.stringify(stopped.carried) === '["tests-g2"]'
    && JSON.stringify(old.carried) === '["tests-g2"]',
    "26f a run that went on past its red lends every green, its last included; one that stopped lends all but the gate it stopped after;"
    + " a line with no stop keeps the old rule: " + JSON.stringify(ranOn.carried) + ", " + JSON.stringify(stopped.carried) + ", " + JSON.stringify(old.carried));
}

function areaInheritCoverageLegs() {
  const l = makeLab("area-inherit", {
    g1: prints(2, 0, "process.exit(0);"),
    g2: prints(2, 0, "process.exit(0);"),
  }, {
    git: true,
    gatesFor: true,
    files: {
      "src/leaf.mjs": "export const leaf = 1;\n",
      "tests/ipc-coerce.mjs": prints(1, 0, "process.exit(0);"),
      "tests/leak-hunt.mjs": prints(1, 0, "process.exit(0);"),
      "tests/no-model.mjs": prints(1, 0, "process.exit(0);"),
    }
  });

  const pkg = JSON.parse(fs.readFileSync(path.join(l.lab, "package.json"), "utf8"));
  pkg.scripts = {
    test: "node tests/g1.mjs && node tests/g2.mjs",
    g1: "node tests/g1.mjs",
    g2: "node tests/g2.mjs",
  };
  fs.writeFileSync(path.join(l.lab, "package.json"), JSON.stringify(pkg, null, 2) + "\n");
  spawnSync("git", ["add", "."], { cwd: l.lab });
  spawnSync("git", ["commit", "-q", "-m", "initial"], { cwd: l.lab });

  const chainsPath = path.join(l.root, "chains.jsonl");
  const marksPath = path.join(l.root, "marks.jsonl");
  const lockFile = path.join(l.root, "machine.lock");

  const dry = run(l, ["test", "--dry-run"], null, { ETIUDA_LOCK_PATH: lockFile });
  const treeSha = (dry.out.match(/tree ([0-9a-f]{16})/i) || [])[1] || "";
  const gitTreeSha = (dry.out.match(/git tree ([0-9a-f]{40})/i) || [])[1] || "no git";

  const clearChains = () => { try { fs.unlinkSync(chainsPath); } catch (e) {} };
  const clearMarks = () => { try { fs.unlinkSync(marksPath); } catch (e) {} };
  const clearRuns = () => {
    if (fs.existsSync(l.runs)) {
      for (const f of fs.readdirSync(l.runs)) fs.unlinkSync(path.join(l.runs, f));
    }
  };

  /* Leg 1: A green file-mode record on the tree, then an area: the area runs its gates. */
  clearChains();
  clearRuns();
  fs.writeFileSync(chainsPath, JSON.stringify({
    gate: "file tests/g1.mjs",
    tree: l.lab,
    head: "HEAD",
    treeSha,
    gitTree: gitTreeSha,
    start: "2026-11-08T01:00:00.000Z",
    end: "2026-11-08T01:00:01.000Z",
    counts: { ok: 2, fail: 0, exitCode: 0 },
    reds: [],
    holds: false,
    ran: ["tests/g1.mjs"],
  }) + "\n", "utf8");
  const r1 = run(l, ["area", "HEAD"], null, {
    ETIUDA_CHAINS_PATH: chainsPath,
    ETIUDA_LOCK_PATH: lockFile,
  });
  check(r1.exit === 0 && !r1.out.includes("rerunning nothing") && Object.keys(r1.byGate).length > 0,
    "21a a green file-mode record on the tree, then an area: the area runs its gates: exit " + r1.exit
    + ", ran [" + Object.keys(r1.byGate).join(", ") + "]");

  /* Leg 2: A whole-chain record on the tree that stopped at a red, later marked machine: the area runs. */
  clearChains();
  clearMarks();
  clearRuns();
  fs.writeFileSync(chainsPath, JSON.stringify({
    gate: "test",
    tree: l.lab,
    head: "HEAD",
    treeSha,
    gitTree: gitTreeSha,
    start: "2026-11-08T01:01:00.000Z",
    end: "2026-11-08T01:01:02.000Z",
    counts: { ok: 1, fail: 1, exitCode: 1 },
    reds: [{ gate: "tests-g1", cmd: "node tests/g1.mjs", exit: 1, cause: "unread", class: "hold" }],
    holds: true,
    ran: ["tests/g1.mjs"],
  }) + "\n", "utf8");
  fs.writeFileSync(marksPath, JSON.stringify({
    run: { head: "HEAD", start: "2026-11-08T01:01:00.000Z", gate: "test" },
    gate: "tests-g1",
    cmd: "node tests/g1.mjs",
    cause: "machine",
    escaped: false,
    record: "tests-g1-stamp.json",
    marked: "2026-11-08T01:01:05.000Z",
  }) + "\n", "utf8");
  const r2 = run(l, ["area", "HEAD"], null, {
    ETIUDA_CHAINS_PATH: chainsPath,
    ETIUDA_MARKS_PATH: marksPath,
    ETIUDA_LOCK_PATH: lockFile,
  });
  check(r2.exit === 0 && !r2.out.includes("rerunning nothing") && Object.keys(r2.byGate).length > 0,
    "21b a whole-chain record on the tree that stopped at a red, later marked machine: the area runs: exit " + r2.exit
    + ", ran [" + Object.keys(r2.byGate).join(", ") + "]");

  /* Leg 3: A complete green area record on the tree whose ran misses one of this area's files: the area runs. */
  clearChains();
  clearRuns();
  fs.writeFileSync(chainsPath, JSON.stringify({
    gate: "area",
    tree: l.lab,
    head: "HEAD",
    treeSha,
    gitTree: gitTreeSha,
    start: "2026-11-08T01:02:00.000Z",
    end: "2026-11-08T01:02:02.000Z",
    counts: { ok: 2, fail: 0, exitCode: 0 },
    reds: [],
    holds: false,
    ran: ["tests/ipc-coerce.mjs", "tests/leak-hunt.mjs"],
  }) + "\n", "utf8");
  const r3 = run(l, ["area", "HEAD"], null, {
    ETIUDA_CHAINS_PATH: chainsPath,
    ETIUDA_LOCK_PATH: lockFile,
  });
  check(r3.exit === 0 && !r3.out.includes("rerunning nothing") && Object.keys(r3.byGate).length > 0,
    "21c a complete green area record whose ran misses one of this area's files: the area runs: exit " + r3.exit
    + ", ran [" + Object.keys(r3.byGate).join(", ") + "]");

  /* Leg 4: A complete green whole-chain record covering every file: the area skips, naming the record. */
  clearChains();
  clearRuns();
  const allCoveringFiles = [
    "tests/g1.mjs",
    "tests/g2.mjs",
    "tests/ipc-coerce.mjs",
    "tests/leak-hunt.mjs",
    "tests/no-model.mjs",
  ];
  fs.writeFileSync(chainsPath, JSON.stringify({
    gate: "test",
    tree: l.lab,
    head: "HEAD",
    treeSha,
    gitTree: gitTreeSha,
    start: "2026-11-08T01:03:00.000Z",
    end: "2026-11-08T01:03:05.000Z",
    counts: { ok: 5, fail: 0, exitCode: 0 },
    reds: [],
    holds: false,
    ran: allCoveringFiles,
  }) + "\n", "utf8");
  const r4 = run(l, ["area", "HEAD"], null, {
    ETIUDA_CHAINS_PATH: chainsPath,
    ETIUDA_LOCK_PATH: lockFile,
  });
  check(r4.exit === 0 && r4.out.includes("equals recorded green tree")
    && r4.out.includes("rerunning nothing")
    && (r4.out.includes("test") || r4.out.includes("2026-11-08T01:03:00.000Z"))
    && Object.keys(r4.byGate).length === 0,
    "21d a complete green whole-chain record covering every file: the area skips, naming the record: exit " + r4.exit
    + ", out: " + r4.out.trim().split(/\r?\n/).filter(line => /equals recorded/i.test(line)).join(" | "));

  /* Leg 5: A planted removal of the coverage check turns leg 1 red, by the tree's plant convention, and honours ETIUDA_PLANTS=off. */
  if (PLANTS_OFF) {
    skip("21e planted removal of coverage check turns leg 1 red (ETIUDA_PLANTS=off)");
  } else {
    clearChains();
    clearRuns();
    const labTool = path.join(l.lab, "tools", "gate-run.mjs");
    const origTool = fs.readFileSync(labTool, "utf8");
    const GUARD = "if (!isCoveringRun(rec, neededFiles)) continue; /* plant:area-inherit-coverage */";
    const plantedTool = origTool.replace(GUARD, "if (false && !isCoveringRun(rec, neededFiles)) continue; /* plant:area-inherit-coverage */");
    const planted = plantedTool !== origTool;
    fs.writeFileSync(labTool, plantedTool);
    const plantedDry = run(l, ["test", "--dry-run"], null, { ETIUDA_LOCK_PATH: lockFile });
    const plantedTreeSha = (plantedDry.out.match(/tree ([0-9a-f]{16})/i) || [])[1] || "";
    fs.writeFileSync(chainsPath, JSON.stringify({
      gate: "file tests/g1.mjs",
      tree: l.lab,
      head: "HEAD",
      treeSha: plantedTreeSha,
      gitTree: "uncommitted changes",
      start: "2026-11-08T01:00:00.000Z",
      end: "2026-11-08T01:00:01.000Z",
      counts: { ok: 2, fail: 0, exitCode: 0 },
      reds: [],
      holds: false,
      ran: ["tests/g1.mjs"],
    }) + "\n", "utf8");
    const r5 = run(l, ["area", "HEAD"], null, {
      ETIUDA_CHAINS_PATH: chainsPath,
      ETIUDA_LOCK_PATH: lockFile,
    });
    fs.writeFileSync(labTool, origTool);
    check(planted && r5.exit === 0 && r5.out.includes("rerunning nothing"),
      "21e planted removal of coverage check turns leg 1 red: planted=" + planted + " skipped=" + r5.out.includes("rerunning nothing"));
  }
}

/* 22. FINGERPRINT METHOD AND RETRY.
   Two fingerprints taken by different methods are never compared as a moved tree.
   git is retried, a few times over about a second. If it still does not answer, the run
   stops with a reason of its own, "git did not answer while <gate> ran", recorded as such,
   never as a moved tree. A real change of the tree's files is still caught. */
function fingerprintGapsLegs() {
  const OK = prints(1, 0, "process.exit(0);");
  const NL = "\n";
  const trStub = (n, body) => 'import fs from "node:fs";' + NL
    + 'import { fileURLToPath } from "node:url";' + NL
    + 'const R = fileURLToPath(new URL("../", import.meta.url));' + NL
    + prints(n, 0) + (body || "") + NL + "process.exit(0);" + NL;
  const trWrites = (rel, text) => 'fs.mkdirSync(R + "' + rel.replace(/\/[^/]*$/, "")
    + '", { recursive: true });' + NL
    + 'fs.writeFileSync(R + "' + rel + '", ' + JSON.stringify(text) + ');';

  const l = makeLab("fp-gaps", {
    quiet: OK,
    mutate: trStub(1, trWrites("src/thing.js", "export const a = 99;\n")),
  }, {
    git: true,
    files: {
      "src/thing.js": "export const a = 1;\n",
      ".gitignore": "junk/\n",
    },
  });

  for (const args of [
    ["config", "user.email", "lab@example.invalid"],
    ["config", "user.name", "lab"],
    ["config", "commit.gpgsign", "false"],
    ["add", "."],
    ["commit", "-q", "-m", "base"],
  ]) {
    const r = spawnSync("git", args, { cwd: l.lab, encoding: "utf8" });
    if (r.status !== 0) throw new Error("lab git " + args.join(" ") + ": " + (r.stderr || r.error));
  }

  /* Add an ignored file so walk and git produce different file lists */
  fs.mkdirSync(path.join(l.lab, "junk"), { recursive: true });
  fs.writeFileSync(path.join(l.lab, "junk", "ignored.txt"), "ignored");

  const clearRuns = () => {
    if (fs.existsSync(l.runs)) {
      for (const f of fs.readdirSync(l.runs)) if (f.endsWith(".json")) fs.unlinkSync(path.join(l.runs, f));
    }
  };

  /* 2. A fingerprint stub that fails git once, then answers: no moved-tree verdict, and the gate's own exit stands. */
  clearRuns();
  const r2 = run(l, ["quiet"], null, { ETIUDA_GIT_FAIL_CALL: "0" });
  const rec2 = r2.byGate["tests-quiet"];
  check(r2.exit === 0 && !!rec2 && rec2.exit === 0
    && !/the tree moved/i.test(r2.out) && !/tree moved/i.test(r2.out),
    "22a a fingerprint stub failing git once then answering gives no moved-tree verdict and the gate's exit stands: exit="
    + r2.exit + " gateExit=" + (rec2 && rec2.gateExit));

  /* 3. A stub where git never answers: the run stops with the 'git did not answer' reason, and no moved-tree line. */
  clearRuns();
  const r3 = run(l, ["quiet"], null, { ETIUDA_GIT_FAIL_AFTER: "1" });
  const rec3 = r3.byGate["tests-quiet"];
  check(r3.exit === 78 && !!rec3 && rec3.exit === 78
    && r3.out.includes("git did not answer while tests-quiet ran")
    && !/the tree moved/i.test(r3.out) && !/tree moved/i.test(r3.out)
    && rec3.cause === "git did not answer while tests-quiet ran",
    "22b a stub where git never answers stops with the git did not answer reason and no moved-tree line: exit="
    + r3.exit + " cause=" + JSON.stringify(rec3 && rec3.cause));

  /* 4. A real file written by a gate under the tree: still a moved-tree verdict (the control). */
  clearRuns();
  const r4 = run(l, ["mutate"]);
  const rec4 = r4.byGate["tests-mutate"];
  check(r4.exit === 78 && !!rec4 && rec4.exit === 78
    && /the tree moved under tests-mutate/i.test(r4.out)
    && rec4.treeChanged === 1,
    "22c a real file written by a gate under the tree still yields a moved-tree verdict: exit="
    + r4.exit + " treeChanged=" + (rec4 && rec4.treeChanged));

  /* 5. A planted removal of the method check turns leg 2 red, by the tree's plant convention, and honours ETIUDA_PLANTS=off. */
  if (PLANTS_OFF) {
    skip("22d planted removal of fingerprint method check turns leg 2 red (ETIUDA_PLANTS=off)");
  } else {
    clearRuns();
    const labTool = path.join(l.lab, "tools", "gate-run.mjs");
    const origTool = fs.readFileSync(labTool, "utf8");
    const GUARD = "const methodDiffers = before.how !== after.how; /* plant:fingerprint-method */";
    const plantedTool = origTool.replace(GUARD, "const methodDiffers = false; /* plant:fingerprint-method */");
    const planted = plantedTool !== origTool;
    fs.writeFileSync(labTool, plantedTool);
    const r5 = run(l, ["quiet"], null, { ETIUDA_GIT_FAIL_CALL: "0" });
    fs.writeFileSync(labTool, origTool);
    check(planted && r5.exit === 78 && /the tree moved/i.test(r5.out),
      "22d planted removal of fingerprint method check turns leg 2 red: planted=" + planted + " exit=" + r5.exit);
  }
}

/* 30. A PIN MOVE IS PLANNED BY WHAT MOVED. The lab is a Studio tree with the real fetch resolver and gates-for, and an engine
   repository beside it with four commits: the base, a move of an unfetched file, a move of a fetched file one leg reads, and a
   move of a fetched file no leg reads. Each plan is the lab tool's own planAreaRun over a changed tools/engine-pin. */
async function pinPlanLegs() {
  const l = makeLab("pin-plan", {}, { gatesFor: true, git: true });
  const git = (cwd, args) => {
    const r = spawnSync("git", args, { cwd, encoding: "utf8", timeout: 30000 });
    if (r.status !== 0) throw new Error("lab git " + args.join(" ") + ": " + (r.stderr || r.error));
    return String(r.stdout || "").trim();
  };
  const ident = [["config", "user.email", "lab@example.invalid"], ["config", "user.name", "lab"], ["config", "commit.gpgsign", "false"]];
  const put = (dir, rel, text) => {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  };
  const engine = path.join(l.root, "etiuda-desk");
  fs.mkdirSync(engine);
  git(engine, ["init", "-q"]);
  for (const a of ident) git(engine, a);
  const commit = (files, msg) => {
    for (const rel of Object.keys(files)) put(engine, rel, files[rel]);
    git(engine, ["add", "."]);
    git(engine, ["commit", "-q", "-m", msg]);
    return git(engine, ["rev-parse", "HEAD"]);
  };
  const c1 = commit({ "src/a.js": "a1\n", "src/b.js": "b1\n", "docs/notes.md": "n1\n" }, "base");
  const c2 = commit({ "docs/notes.md": "n2\n" }, "unfetched");
  const c3 = commit({ "src/a.js": "a2\n" }, "fetched and read");
  const c4 = commit({ "src/b.js": "b2\n" }, "fetched and unread");

  for (const rel of ["tools/engine-fetch.mjs", "src/engine.mjs", "src/plain-json.mjs", "src/refusal.mjs", "src/whole-write.cjs"]) {
    put(l.lab, rel, fs.readFileSync(path.join(ROOT, rel)));
  }
  const head = 'import fs from "node:fs";\nimport path from "node:path";\nimport { fileURLToPath } from "node:url";\n'
    + 'const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");\n';
  put(l.lab, "tests/pin-own.mjs", head + 'fs.readFileSync(path.join(ROOT, "tools", "engine-pin"), "utf8");\nconsole.log("  ok   pin");\n');
  put(l.lab, "tests/reads-a.mjs", head + 'fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "a.js"), "utf8");\n'
    + 'fs.readFileSync(path.join(ROOT, "engine", "pinned", ".engine-pin.json"), "utf8");\nconsole.log("  ok   a");\n');
  put(l.lab, "tests/other.mjs", head + 'fs.readFileSync(path.join(ROOT, "package.json"), "utf8");\nconsole.log("  ok   other");\n');
  put(l.lab, "package.json", JSON.stringify({ name: "etiuda-studio", version: "0.0.0",
    scripts: { test: "node tests/pin-own.mjs && node tests/reads-a.mjs && node tests/other.mjs" } }, null, 2) + "\n");
  put(l.lab, "tools/engine-modules.txt", "src/\n");
  put(l.lab, ".gitignore", "engine/pinned/\n");
  const pinText = (sha) => "ENGINE_PIN=" + sha + "\nDRIFT_MAX_COMMITS=20\n";
  put(l.lab, "tools/engine-pin", pinText(c1));
  put(l.lab, "engine/pinned/src/a.js", "a1\n");
  put(l.lab, "engine/pinned/src/b.js", "b1\n");
  put(l.lab, "engine/pinned/.engine-pin.json", JSON.stringify({ pin: c1, count: 2, files: [] }) + "\n");
  for (const a of ident) git(l.lab, a);
  git(l.lab, ["add", "."]);
  git(l.lab, ["commit", "-q", "-m", "good"]);
  git(l.lab, ["tag", "good"]);
  put(l.lab, "tools/engine-pin", pinText("0".repeat(40)));
  git(l.lab, ["commit", "-q", "-am", "unreadable"]);
  git(l.lab, ["tag", "unreadable"]);

  const pkg = JSON.parse(fs.readFileSync(path.join(l.lab, "package.json"), "utf8"));
  const labTool = path.join(l.lab, "tools", "gate-run.mjs");
  const grLab = await import(pathToFileURL(labTool).href);
  const planFor = async (gr, base, newPin) => {
    put(l.lab, "tools/engine-pin", pinText(newPin));
    const plan = await gr.planAreaRun(l.lab, ["tools/engine-pin"], pkg, base);
    return { plan, files: new Set((plan.steps || []).map(s => normalise(s.file))) };
  };
  const normalise = (f) => String(f || "").replace(/\\/g, "/");

  const a = await planFor(grLab, "good", c2);
  check(a.plan.failClosed === false && a.files.has("tests/pin-own.mjs") && !a.files.has("tests/reads-a.mjs") && !a.files.has("tests/other.mjs"),
    "30a a pin move of an unfetched engine file plans only the pin's own legs: failClosed=" + a.plan.failClosed
    + " steps=" + [...a.files].join(",") + (a.plan.reason ? " (" + a.plan.reason + ")" : ""));

  const b = await planFor(grLab, "good", c3);
  check(b.plan.failClosed === false && b.files.has("tests/reads-a.mjs") && b.files.has("tests/pin-own.mjs") && !b.files.has("tests/other.mjs"),
    "30b a pin move of a fetched file plans that file's legs and the pin's own: failClosed=" + b.plan.failClosed
    + " steps=" + [...b.files].join(",") + (b.plan.reason ? " (" + b.plan.reason + ")" : ""));

  const c = await planFor(grLab, "unreadable", c2);
  check(c.plan.failClosed === true && /engine pin move: .*has no commit/.test(c.plan.reason) && c.files.has("tests/other.mjs"),
    "30c an old pin the engine repository cannot read fails closed to the whole chain: failClosed=" + c.plan.failClosed
    + " (" + c.plan.reason + ")");

  const d = await planFor(grLab, "good", c4);
  check(d.plan.failClosed === true && /src\/b\.js moved with the pin and maps to no leg/.test(d.plan.reason) && d.files.has("tests/other.mjs"),
    "30d a fetched file that maps to no leg fails closed to the whole chain: failClosed=" + d.plan.failClosed
    + " (" + d.plan.reason + ")");

  /* 30e: lifting plant:pin-narrow turns 30a red, by the tree's plant convention, honouring ETIUDA_PLANTS=off. */
  if (PLANTS_OFF) {
    skip("30e lifting plant:pin-narrow turns 30a red (ETIUDA_PLANTS=off)");
  } else {
    const src = fs.readFileSync(labTool, "utf8");
    const GUARD = 'if (pinMove && normRel(f) === "tools/engine-pin") continue; /* plant:pin-narrow */';
    const plantedSrc = src.replace(GUARD, 'if (false && pinMove && normRel(f) === "tools/engine-pin") continue; /* plant:pin-narrow */');
    const plantedFile = path.join(l.lab, "tools", "gate-run-planted.mjs");
    fs.writeFileSync(plantedFile, plantedSrc);
    const grPlanted = await import(pathToFileURL(plantedFile).href);
    const e = await planFor(grPlanted, "good", c2);
    const red = !(e.plan.failClosed === false && e.files.has("tests/pin-own.mjs") && !e.files.has("tests/other.mjs"));
    check(plantedSrc !== src && red && /shared code tools\/engine-pin/.test(e.plan.reason || ""),
      "30e lifting plant:pin-narrow turns 30a red: planted=" + (plantedSrc !== src) + " failClosed=" + e.plan.failClosed
      + " (" + e.plan.reason + ")");
  }

  /* 30f to 30h: the fetch under engine/pinned/ was written at c1. With tools/engine-pin at c3 a run holding a leg that reads
     engine/pinned/ is refused before any gate starts, naming both commits and the fetch; with the pins equal it runs; a run
     whose legs read nothing there runs whatever the pins say. */
  const pj = JSON.parse(fs.readFileSync(path.join(l.lab, "package.json"), "utf8"));
  pj.scripts.other = "node tests/other.mjs";
  put(l.lab, "package.json", JSON.stringify(pj, null, 2) + "\n");
  const lockEnv = { ETIUDA_LOCK_PATH: path.join(l.root, "machine.lock"), ETIUDA_PLANTS: "off" };
  const tailOf = r => String(r.out).trim().split(/\r?\n/).slice(-4).join(" | ");
  put(l.lab, "tools/engine-pin", pinText(c3));
  /* A gate's record is a file under the runs folder with a gate named in it; gates-for's cache sits there too and is not one. */
  const f = run(l, ["test"], null, lockEnv);
  check(f.exit === 78 && f.out.includes(c3) && f.out.includes(c1) && /node tools\/engine-fetch\.mjs/.test(f.out)
    && /tests\/reads-a\.mjs/.test(f.out) && Object.keys(f.byGate).length === 0,
    "30f a fetch at another commit than the pin refuses a run that reads engine/pinned, before any gate: exit=" + f.exit
    + " gate records " + JSON.stringify(Object.keys(f.byGate)) + " (" + tailOf(f) + ")");
  const h = run(l, ["other"], null, lockEnv);
  check(h.exit === 0 && !!h.byGate["tests-other"],
    "30h a stale fetch leaves a run that reads nothing under engine/pinned as it was: exit=" + h.exit + " (" + tailOf(h) + ")");
  put(l.lab, "tools/engine-pin", pinText(c1));
  const g = run(l, ["test"], null, lockEnv);
  check(g.exit === 0 && !!g.byGate["tests-reads-a"] && !/engine-fetch/.test(g.out),
    "30g a fetch at the pin runs as before: exit=" + g.exit + " (" + tailOf(g) + ")");
}

async function main() {
  check(fs.existsSync(TOOL), "0 the tool is there: " + TOOL);
  if (!fs.existsSync(TOOL)) {
    process.stdout.write("gate-run: " + asserted + " assertion(s), " + failed
      + " failure(s), SUITE DID NOT COMPLETE\n");
    process.exit(1);
  }

  /* ---- 1. THE DERIVED COUNTS, ok AND fail AND lines --------------------------------------- */
  /* Method: the stub prints 7 lines beginning with two spaces and `ok` and 2 beginning with two
     spaces and `FAIL`, and nothing else, so the three derived numbers are known before the tool
     runs. The mutant prints 6 and 3 of the same lines: one ok line moved to a FAIL line, which
     holds the total at 9 and moves both counts by one, so a `lines` count standing in for either
     of them would pass the first arm and fail the second. */
  const d = makeLab("derived", {
    base: prints(7, 2, "process.exit(0);"),
    mutant: prints(6, 3, "process.exit(0);"),
  });
  const dRun = run(d, ["base", "mutant"]);
  const dBase = dRun.byGate["tests-base"];
  const dMut = dRun.byGate["tests-mutant"];
  check(derivedSays(dBase, 7, 2, 9),
    "1a the derived counts are the gate's own output: 7 ok and 2 FAIL lines printed, "
    + JSON.stringify(dBase && dBase.counts) + " recorded, countsFrom "
    + JSON.stringify(dBase && dBase.countsFrom));
  check(derivedSays(dMut, 6, 3, 9),
    "1b and they follow it: the mutant prints 6 and 3 of the same lines and records "
    + JSON.stringify(dMut && dMut.counts));
  check(derivedSays(dBase, 7, 2, 9) && !derivedSays(dMut, 7, 2, 9)
    && dBase.counts.ok - dMut.counts.ok === 1 && dMut.counts.fail - dBase.counts.fail === 1,
    "1c THE CONTROL: the same assertion holds on the base arm and FAILS on the mutant, and the"
    + " planted delta of one ok line and one FAIL line is the delta recorded ("
    + (dBase.counts.ok - dMut.counts.ok) + " and " + (dMut.counts.fail - dBase.counts.fail)
    + "). A counter that returned a constant passes 1a and dies here");
  check(dBase.gate === "tests-base" && dBase.script === "base"
    && dBase.cmd === "node tests/base.mjs" && dBase.exit === 0
    && typeof dBase.wallMs === "number" && typeof dBase.time === "string"
    && "commit" in dBase && "dirty" in dBase && dBase.refused === ""
    && Object.keys(dBase).sort().join(",")
       === "clash,cmd,commit,counts,countsFrom,dirty,exit,gate,gateExit,gitTree,refused,run,script,time,treeChanged,treeFiles,treeHash,treeHow,unmerged,wallMs",
    "1d the line's shape is the twenty keys the record reads (`run` the start of the run it belongs to), `refused` empty on a gate that refused nothing, gate named from the step's path: "
    + Object.keys(dBase).sort().join(","));

  /* ---- 2. THE DECLARED CHANNEL ------------------------------------------------------------ */
  /* Method: the stub prints one `#counts` line and nothing else, so `ok` and `fail` are absent
     and countsFrom is `declared` alone. The mutant declares the same two keys with one of them
     one higher. A tool that took the KEY rather than the VALUE - the fault this board item is
     named for - passes 2a and dies at 2c. */
  const q = makeLab("declared", {
    base: 'console.log("#counts ids=129 files=3");\n',
    mutant: 'console.log("#counts ids=130 files=3");\n',
    both: 'console.log("  ok   one leg");\nconsole.log("#counts ids=5");\n',
  });
  const qRun = run(q, ["base", "mutant", "both"]);
  const qBase = qRun.byGate["tests-base"];
  const qMut = qRun.byGate["tests-mutant"];
  const qBoth = qRun.byGate["tests-both"];
  check(declaredSays(qBase, "ids", 129) && declaredSays(qBase, "files", 3)
    && qBase.countsFrom === "declared" && qBase.counts.lines === 1
    && !("ok" in qBase.counts) && !("fail" in qBase.counts),
    "2a a declared count is taken verbatim: #counts ids=129 files=3 printed, "
    + JSON.stringify(qBase && qBase.counts) + " recorded, countsFrom "
    + JSON.stringify(qBase && qBase.countsFrom));
  check(declaredSays(qMut, "ids", 130) && declaredSays(qMut, "files", 3),
    "2b and it follows the number the gate declared: " + JSON.stringify(qMut && qMut.counts));
  check(declaredSays(qBase, "ids", 129) && !declaredSays(qMut, "ids", 129)
    && qMut.counts.ids - qBase.counts.ids === 1 && qMut.counts.files === qBase.counts.files,
    "2c THE CONTROL: the same assertion holds on the base arm and FAILS on the mutant, the"
    + " planted delta of one is the delta recorded, and the key that did not move did not move."
    + " A line asserted by its key alone passes 2a and dies here");
  check(qBoth && qBoth.countsFrom === "ok/FAIL lines and declared"
    && qBoth.counts.ok === 1 && qBoth.counts.fail === 0 && qBoth.counts.ids === 5
    && qBoth.counts.lines === 2,
    "2d a gate that both prints and declares carries both, and countsFrom names both: "
    + JSON.stringify(qBoth && qBoth.countsFrom) + " " + JSON.stringify(qBoth && qBoth.counts));

  /* ---- 3. THE FLOOR: SILENCE MUST NOT READ AS A CLEAN RUN --------------------------------- */
  /* A gate that printed nothing cannot have checked anything, and the danger is that a reader
     takes the zeroes for a clean run. countsFrom says `none` and there are no zeroes to take. */
  const s = makeLab("silent", {
    base: "process.exit(0);\n",
    blank: 'console.log("");\nconsole.log("   ");\n',
  });
  const sRun = run(s, ["base", "blank"]);
  const sBase = sRun.byGate["tests-base"];
  const sBlank = sRun.byGate["tests-blank"];
  check(sBase && sBase.countsFrom === "none" && sBase.counts.lines === 0
    && Object.keys(sBase.counts).join(",") === "lines,exitCode",
    "3a a gate that printed nothing records countsFrom \"none\" and no zeroes to be read as a"
    + " clean run: " + JSON.stringify(sBase && sBase.counts) + " "
    + JSON.stringify(sBase && sBase.countsFrom));
  check(sBlank && sBlank.countsFrom === "none" && sBlank.counts.lines === 0,
    "3b and a gate whose output is whitespace is the same case, counted as 0 line(s): "
    + JSON.stringify(sBlank && sBlank.counts));

  /* ---- 4. THE DECLARED CHANNEL TAKES INTEGERS ONLY ----------------------------------------- */
  /* The regex takes a whole line or none of it, so one unreadable pair voids its line and the
     keys beside it. That is the intended reading - half a declaration is not a count - and it is
     asserted here so that widening the pattern to floats cannot happen silently. */
  const i = makeLab("integers", {
    base: 'console.log("#counts frac=1.5 beside=2");\n'
      + 'console.log("#counts neg=-3 zero=0");\n'
      + 'console.log("#counts word=many");\n',
  });
  const iRun = run(i, ["base"]);
  const iBase = iRun.byGate["tests-base"];
  check(iBase && !("frac" in iBase.counts) && !("beside" in iBase.counts)
    && !("word" in iBase.counts),
    "4a a #counts line carrying anything but an integer is not read at all, and the keys beside"
    + " it go with it: " + JSON.stringify(iBase && iBase.counts));
  check(iBase && iBase.counts.neg === -3 && iBase.counts.zero === 0,
    "4b a negative integer and a zero are read: neg " + (iBase && iBase.counts.neg)
    + ", zero " + (iBase && iBase.counts.zero));

  /* ---- 5. TWO GATES DECLARING ONE KEY ------------------------------------------------------ */
  /* Board item 518, found while building the control. `#counts` keys are each gate's own choice
     and two gates in one chain pick the same word: Studio's launch-door declares `failures` and
     its shell-launch declares `failures`, and in the one line the `test` gate writes for the
     whole chain the second silently overwrote the first. A number that names one gate while
     reading as the chain's is the same fault as a key standing in for a value, so the count of
     keys declared twice with DIFFERENT values is recorded beside them, and a repeat that agrees
     is not a clash. In this tool one line per step means a clash can only be one gate printing
     two disagreeing lines, which is a fault in that gate; the count travels anyway, because the
     two trees keep one countsOf between them. */
  const c = makeLab("clash", {
    base: 'console.log("#counts checks=4 sites=2");\n'
      + 'console.log("#counts checks=9 other=1");\n',
    agrees: 'console.log("#counts checks=4");\nconsole.log("#counts checks=4 other=1");\n',
    none: 'console.log("#counts checks=4 other=1");\n',
  });
  const cRun = run(c, ["base", "agrees", "none"]);
  const cBase = cRun.byGate["tests-base"];
  const cAgrees = cRun.byGate["tests-agrees"];
  const cNone = cRun.byGate["tests-none"];
  check(cBase && cBase.clash === 1 && cBase.counts.checks === 9 && cBase.counts.other === 1
    && cBase.counts.sites === 2,
    "5a a key declared twice with different values is recorded as a clash: clash "
    + (cBase && cBase.clash) + ", counts " + JSON.stringify(cBase && cBase.counts));
  check(cAgrees && cAgrees.clash === 0 && cNone && cNone.clash === 0,
    "5b THE CONTROL: a key declared twice with the SAME value is not a clash and two different"
    + " keys are not a clash, so the counter reddens on the fault and not on the pattern (clash "
    + (cAgrees && cAgrees.clash) + " and " + (cNone && cNone.clash) + ")");
  check(cBase && cBase.countsFrom === "declared" && cAgrees.countsFrom === "declared",
    "5c and countsFrom names the channel once however many lines declared: "
    + JSON.stringify(cBase && cBase.countsFrom));
  /* The sentence and not the word: the lab folder this leg runs in is itself called `clash`, so
     a bare /clash/ over the output passed under a mutant that never counted one. A lab's
     own name must not answer a test's question. */
  check(/clash: 1 key\(s\) declared twice with different values, the later kept: checks/
    .test(cRun.out) && (cRun.out.match(/clash: \d+ key\(s\)/g) || []).length === 1,
    "5d and the clash is said on the console as well as written, naming the key and said once"
    + " for the one gate that clashed, so a seat running the gate by hand sees it");

  /* 5e AND 5f. `ok` AND `fail` ARE RESERVED WORDS OF THE DERIVED CHANNEL. The blind spot found
     while 5a was being written: the clash above needs the key to be there already, and a gate
     that prints no line the counter can see sets neither, so a declared `ok` lands in silence.
     tests/eol-attrs.mjs did exactly that, declaring `ok=189` meaning FILES while its one pass
     line had a single space after `ok` where the counter wants two. Both were corrected, and a
     gate declaring either word is a clash whether or not it printed any, so it cannot come back
     quietly. The control is the benign twin: the same declaration under another name is clean. */
  const w = makeLab("reserved", {
    silentOk: 'console.log("  ok one space, which the counter does not see");\n'
      + 'console.log("#counts ok=189 files=189");\n',
    twin: 'console.log("  ok one space, which the counter does not see");\n'
      + 'console.log("#counts okFiles=189 files=189");\n',
    loud: 'console.log("  ok   two spaces, which it does");\n'
      + 'console.log("#counts fail=4");\n',
  });
  const wRun = run(w, ["silentOk", "twin", "loud"]);
  const wSilent = wRun.byGate["tests-silentOk"];
  const wTwin = wRun.byGate["tests-twin"];
  const wLoud = wRun.byGate["tests-loud"];
  check(wSilent && wSilent.clash === 1 && wSilent.counts.ok === 189
    && !("fail" in wSilent.counts) && wSilent.countsFrom === "declared"
    && wLoud && wLoud.clash === 1 && wLoud.counts.fail === 4 && wLoud.counts.ok === 1,
    "5e a gate declaring `ok` or `fail` is a clash whether or not the counter saw a line of its"
    + " own: silent " + JSON.stringify(wSilent && wSilent.counts) + " clash "
    + (wSilent && wSilent.clash) + ", loud " + JSON.stringify(wLoud && wLoud.counts) + " clash "
    + (wLoud && wLoud.clash));
  check(wTwin && wTwin.clash === 0 && wTwin.counts.okFiles === 189 && !("ok" in wTwin.counts),
    "5f THE CONTROL: the same declaration under a name of its own is clean, so the reserve"
    + " reddens on the word and not on the number (clash " + (wTwin && wTwin.clash) + ", "
    + JSON.stringify(wTwin && wTwin.counts) + ")");

  /* ---- 6. THE CHAIN STOPS, AND THE LINES ARE STILL WRITTEN --------------------------------- */
  /* npm's && semantics. The point for the record is that the red gate's OWN line exists: a run
     that stopped must leave the count of the gate that stopped it, or the reader sees a chain
     that ends in silence and cannot tell a red from a crash. */
  const r = makeLab("red", {
    red: prints(2, 1, "process.exit(3);"),
    after: prints(5, 0, "process.exit(0);"),
  });
  const rRun = run(r, ["red", "after"]);
  const rRed = rRun.byGate["tests-red"];
  check(rRun.exit === 3 && rRed && rRed.exit === 3
    && rRed.counts.ok === 2 && rRed.counts.fail === 1
    && !rRun.byGate["tests-after"] && rRun.files.length === 1,
    "6 a red gate stops the chain and its own line is written with its counts: exit "
    + rRun.exit + ", " + rRun.files.length + " line(s), "
    + JSON.stringify(rRed && rRed.counts));

  /* ---- 7. THE VERDICT IS INSIDE THE COUNTS -------------------------------------------------- */
  /* Board item 550, and it is measured rather than imagined: in a tree without node_modules
     tests/test.js throws in section 2e, ends RESULT: FAIL, and declares `legs=265 failed=0`,
     because the sections that set its verdict are not the legs it counts. The record reads
     `counts`, so that object held a green reading of a failing gate.
     THE CONTROL. Both arms declare the SAME two numbers and print the same nothing else; only
     the exit differs. A tool that did not carry the verdict into the counts hands back two
     identical objects and 7b dies, which is the fault this leg exists for. */
  const v = makeLab("verdict", {
    green: 'console.log("#counts legs=265 failed=0");\nprocess.exit(0);\n',
    red: 'console.log("#counts legs=265 failed=0");\nprocess.exit(1);\n',
    declares: 'console.log("#counts exitCode=0 legs=7");\nprocess.exit(1);\n',
    twin: 'console.log("#counts exitCodeSeen=0 legs=7");\nprocess.exit(1);\n',
  });
  const vRun = run(v, ["green"]);
  const vRun2 = run(v, ["red"]);
  const vRun3 = run(v, ["declares"]);
  const vRun4 = run(v, ["twin"]);
  const vGreen = vRun.byGate["tests-green"];
  const vRed = vRun2.byGate["tests-red"];
  const vDecl = vRun3.byGate["tests-declares"];
  const vTwin = vRun4.byGate["tests-twin"];
  check(vGreen && JSON.stringify(vGreen.counts) === '{"legs":265,"failed":0,"lines":1,"exitCode":0}',
    "7a a gate that passed carries exitCode 0 among its counts, written last: "
    + JSON.stringify(vGreen && vGreen.counts));
  check(vRed && vRed.counts.exitCode === 1
    && JSON.stringify(vGreen.counts) !== JSON.stringify(vRed.counts)
    && vRed.counts.legs === vGreen.counts.legs && vRed.counts.failed === vGreen.counts.failed,
    "7b THE CONTROL: the same declaration under a FAIL verdict cannot be read green - the gate's"
    + " own two numbers are identical on both arms (" + JSON.stringify(vRed && vRed.counts)
    + ") and the counts objects differ, in the exit code and in nothing else. A tool that left"
    + " the verdict outside the counts passes 7a and dies here");
  check(vDecl && vDecl.clash === 1 && vDecl.counts.exitCode === 1 && vDecl.counts.legs === 7,
    "7c a gate declaring exitCode is a clash and the real verdict wins over the declaration:"
    + " declared 0, exited 1, recorded " + (vDecl && vDecl.counts.exitCode) + ", clash "
    + (vDecl && vDecl.clash));
  check(vTwin && vTwin.clash === 0 && vTwin.counts.exitCodeSeen === 0 && vTwin.counts.exitCode === 1,
    "7d THE CONTROL: the same number under a name of its own is clean, so the reserve reddens on"
    + " the word and not on the value (clash " + (vTwin && vTwin.clash) + ", "
    + JSON.stringify(vTwin && vTwin.counts) + ")");

  /* ---- 8. A FAIL LINE MAY END IN A COLON ---------------------------------------------------- */
  /* tests/test.js prints `  FAIL: <message>` for a section that threw, and the pattern wanting a
     space after the word counted nought of them, so the largest gate in the tree could report a
     thrown section and still record fail=0. The benign twin is a word that merely begins with
     those four letters: the pattern must redden on the report shape, not on the letters. */
  const f = makeLab("colon", {
    colon: 'console.log("  FAIL: a section threw");\nconsole.log("  ok   one leg");\n',
    twin: 'console.log("  FAILURE is not this shape");\nconsole.log("  ok   one leg");\n',
  });
  const fRun = run(f, ["colon", "twin"]);
  const fColon = fRun.byGate["tests-colon"];
  const fTwin = fRun.byGate["tests-twin"];
  check(fColon && fColon.counts.fail === 1 && fColon.counts.ok === 1,
    "8a a FAIL line ending in a colon is counted: " + JSON.stringify(fColon && fColon.counts));
  check(fTwin && fTwin.counts.fail === 0 && fTwin.counts.ok === 1,
    "8b THE CONTROL: a word that only begins with those letters is not a check, so the counter"
    + " follows the shape and not the letters: " + JSON.stringify(fTwin && fTwin.counts));

  /* ---- 9. THE TREE MOVING UNDER A GATE ------------------------------------------------------ */
  /* A mutation control could rewrite src/ while its own baseline `npm test` was mid-run (Board item 645);
     `dirty` is read once, before the first gate, so a run whose
     tree is rewritten mid-run would record `dirty: false` for every gate after it and a green tally
     over bytes that were never all in the tree at one time.
     THE STUBS ARE THE MUTATION. A lab gate that prints three passing checks, rewrites a file of
     the lab's own source, and exits 0 is exactly the shape of the accident: a PASSING gate over a
     tree it moved. The guard has teeth only if that run is refused, and 9d is the leg that says
     the refusal cannot be read off the counts, because the counts are identical to the clean
     arm's - the ONLY difference between the two records is the verdict that was withdrawn. */
  const TR_FILES = { "src/thing.js": "export const a = 1;\n", ".gitignore": "junk/\n" };
  const TR_GIT_HOW = "git ls-files -co --exclude-standard";
  const TR_WALK_HOW = "walk skipping .git, node_modules, .plant-hold and dist";
  const NL = String.fromCharCode(10);
  /* A stub that prints n passing checks and then does `body`, exiting 0 either way. */
  const trStub = (n, body) => 'import fs from "node:fs";' + NL
    + 'import { fileURLToPath } from "node:url";' + NL
    + 'const R = fileURLToPath(new URL("../", import.meta.url));' + NL
    + prints(n, 0) + (body || "") + NL + "process.exit(0);" + NL;
  /* `R` ends in a separator, so R + "src/thing.js" is the lab's own file and nothing else. */
  const trWrites = (rel, text) => 'fs.mkdirSync(R + "' + rel.replace(/\/[^/]*$/, "")
    + '", { recursive: true });' + NL
    + 'fs.writeFileSync(R + "' + rel + '", ' + JSON.stringify(text) + ');';
  const trRemoves = rel => 'fs.unlinkSync(R + "' + rel + '");';

  /* 9a a quiet run carries the fingerprint, and both gates carry the same one. A lab holds tools/machine-lock.mjs beside
     gate-run since the lock moved there, so its file counts are one more than before. */
  const trQuiet = makeLab("tree-quiet", { one: trStub(3), two: trStub(2) },
    { files: TR_FILES, git: true });
  const trQuietRun = run(trQuiet, ["one", "two"]);
  const trQuietOne = trQuietRun.byGate["tests-one"], trQuietTwo = trQuietRun.byGate["tests-two"];
  check(trQuietRun.exit === 0 && trQuietOne && trQuietTwo && trQuietOne.treeChanged === 0
    && trQuietTwo.treeChanged === 0 && trQuietOne.treeHow === TR_GIT_HOW
    && /^[0-9a-f]{16}$/.test(trQuietOne.treeHash) && trQuietOne.treeHash === trQuietTwo.treeHash
    && trQuietOne.treeFiles === 7 && trQuietOne.gateExit === 0,
    "9a a run over a tree that did not move records one fingerprint for every gate: "
    + (trQuietOne && trQuietOne.treeHash) + " over " + (trQuietOne && trQuietOne.treeFiles)
    + " file(s) by " + JSON.stringify(trQuietOne && trQuietOne.treeHow) + ", treeChanged "
    + (trQuietOne && trQuietOne.treeChanged) + " and " + (trQuietTwo && trQuietTwo.treeChanged));

  /* 9b THE BAD CASE: a gate that passes and rewrites the tree while it runs. */
  const trMoved = makeLab("tree-moved", {
    mutate: trStub(3, trWrites("src/thing.js", "export const a = 2;\n")),
    after: trStub(1),
  }, { files: TR_FILES, git: true });
  const trMovedRun = run(trMoved, ["mutate", "after"]);
  const trMovedGate = trMovedRun.byGate["tests-mutate"];
  check(trMovedRun.exit === 78 && trMovedGate && trMovedGate.treeChanged === 1
    && trMovedGate.exit === 78 && trMovedGate.counts.exitCode === 78 && trMovedGate.gateExit === 0
    && trMovedGate.counts.ok === 3 && !trMovedRun.byGate["tests-after"]
    && trMovedRun.files.length === 1 && /SUITE DID NOT COMPLETE/.test(trMovedRun.out),
    "9b THE BAD CASE MADE TO HAPPEN: a gate printing 3 passing checks rewrote a file of the tree"
    + " and exited 0, and the run has no verdict - chain exit " + trMovedRun.exit + ", the gate's"
    + " own exit " + (trMovedGate && trMovedGate.gateExit) + " kept beside a recorded exit of "
    + (trMovedGate && trMovedGate.exit) + ", counts.exitCode "
    + (trMovedGate && trMovedGate.counts.exitCode) + ", and the gate after it did not run ("
    + trMovedRun.files.length + " line(s) written)");

  /* 9h A GATE'S OWN NO VERDICT IS NOT BLAMED ON THE TREE (board 820). The same exit, 78, with a
     tree that did not move: the summary must name the gate's exit and must not say the tree moved,
     while 9b's run, where it did move, must say so. Both halves, so a summary that says one thing
     for every 78 fails one of them. */
  const trOwn = makeLab("tree-own-78", { refuses: 'console.log("  FAIL refused");' + NL + "process.exit(78);" + NL, after: trStub(1) },
    { files: TR_FILES, git: true });
  const trOwnRun = run(trOwn, ["refuses", "after"]);
  const trOwnGate = trOwnRun.byGate["tests-refuses"];
  const summaryOf = r => (r.out.split(/\r?\n/).filter(l => /^gate-run: \d+ of \d+ gate/.test(l)).pop() || "");
  check(trOwnRun.exit === 78 && trOwnGate && trOwnGate.treeChanged === 0 && !trOwnRun.byGate["tests-after"]
    && /stopped at a gate exiting 78/.test(summaryOf(trOwnRun)) && !/tree moved/.test(summaryOf(trOwnRun))
    && /NO VERDICT: the tree moved under a gate/.test(summaryOf(trMovedRun)),
    "9h a gate exiting 78 over a tree that did not move is summed up as its own exit, not as a moved tree: "
    + JSON.stringify(summaryOf(trOwnRun)) + ", against 9b's " + JSON.stringify(summaryOf(trMovedRun)));

  /* 9i A WALL'S REFUSAL IS RECORDED AS ONE. 9h's gate with one line added, `#refused window-wall`:
     the record names the wall and the summary says refused and not failed, where 9h's twin records
     an empty name and says neither. */
  const trWall = makeLab("tree-wall-78", { refuses: 'console.log("#refused window-wall");' + NL
    + 'console.log("  FAIL refused");' + NL + "process.exit(78);" + NL, after: trStub(1) },
    { files: TR_FILES, git: true });
  const trWallRun = run(trWall, ["refuses", "after"]);
  const trWallGate = trWallRun.byGate["tests-refuses"];
  check(trWallRun.exit === 78 && !!trWallGate && trWallGate.refused === "window-wall" && trWallGate.exit === 78
    && trWallGate.counts.exitCode === 78 && !trWallRun.byGate["tests-after"]
    && /stopped at tests-refuses, REFUSED by the window-wall and not failed/.test(summaryOf(trWallRun))
    && !!trOwnGate && trOwnGate.refused === "" && !/REFUSED/.test(summaryOf(trOwnRun)),
    "9i a gate refusing by a named wall is recorded as refused (" + JSON.stringify(trWallGate && trWallGate.refused)
    + ", exit " + (trWallGate && trWallGate.exit) + ") and summed up as " + JSON.stringify(summaryOf(trWallRun))
    + "; 9h's twin without the line records " + JSON.stringify(trOwnGate && trOwnGate.refused) + " and says no REFUSED");

  /* 9j THE MARKER WITHOUT THE REFUSAL. 9i's gate with exit 0 in place of 78, as a gate that echoes a
     child's marker and passes: not recorded as refused, and the chain goes on. */
  const trEcho = makeLab("tree-wall-echo", { refuses: 'console.log("#refused window-wall");' + NL
    + 'console.log("  ok   echoed");' + NL + "process.exit(0);" + NL, after: trStub(1) },
    { files: TR_FILES, git: true });
  const trEchoRun = run(trEcho, ["refuses", "after"]);
  const trEchoGate = trEchoRun.byGate["tests-refuses"];
  check(trEchoRun.exit === 0 && !!trEchoGate && trEchoGate.refused === "" && !!trEchoRun.byGate["tests-after"]
    && !/REFUSED/.test(summaryOf(trEchoRun)),
    "9j a gate printing the marker and exiting 0 is recorded with refused " + JSON.stringify(trEchoGate && trEchoGate.refused)
    + " and the chain ran on: " + JSON.stringify(summaryOf(trEchoRun).replace(/^.*, tree /, "tree ")));

  /* 9c THE CONTROL: the same write, the same bytes. A guard that fired on the act of writing
     rather than on the change would redden this, and a guard that reddens work nobody objects to
     is a guard somebody turns off. */
  const trSame = makeLab("tree-rewrite", {
    rewrite: trStub(3, trWrites("src/thing.js", TR_FILES["src/thing.js"])),
    after: trStub(1),
  }, { files: TR_FILES, git: true });
  const trSameRun = run(trSame, ["rewrite", "after"]);
  const trSameGate = trSameRun.byGate["tests-rewrite"];
  check(trSameRun.exit === 0 && trSameGate && trSameGate.treeChanged === 0
    && trSameGate.counts.exitCode === 0 && trSameRun.byGate["tests-after"]
    && trSameRun.files.length === 2,
    "9c THE CONTROL: the same gate writing the bytes that were already there moved nothing and"
    + " the chain ran on - exit " + trSameRun.exit + ", treeChanged "
    + (trSameGate && trSameGate.treeChanged) + ", " + trSameRun.files.length + " line(s). The"
    + " guard follows the CONTENT, not the writing");

  /* 9d THE FALSE GREEN, which is the failure this section exists for. */
  check(trMovedGate && trSameGate && trMovedGate.counts.ok === trSameGate.counts.ok
    && trMovedGate.counts.fail === trSameGate.counts.fail
    && trMovedGate.counts.lines === trSameGate.counts.lines
    && trSameGate.counts.exitCode === 0 && trMovedGate.counts.exitCode === 78,
    "9d THE POINT: the corrupted run's counts are IDENTICAL to the clean run's ("
    + JSON.stringify(trMovedGate && { ok: trMovedGate.counts.ok, fail: trMovedGate.counts.fail,
      lines: trMovedGate.counts.lines })
    + " on both), so a reader who reads the tally reads a pass. The one thing that tells them"
    + " apart is the verdict inside the counts, " + (trSameGate && trSameGate.counts.exitCode)
    + " against " + (trMovedGate && trMovedGate.counts.exitCode) + ". A guard that only printed a"
    + " warning dies on this leg");

  /* 9e every mover is named, and the three ways a tree moves are all moves. */
  const trChurn = makeLab("tree-three", {
    churn: trStub(2, trWrites("src/thing.js", "export const a = 3;\n") + NL
      + trRemoves("src/gone.js") + NL + trWrites("src/new.js", "export const c = 3;\n")),
  }, { files: Object.assign({ "src/gone.js": "export const b = 1;\n" }, TR_FILES), git: true });
  const trChurnRun = run(trChurn, ["churn"]);
  const trChurnGate = trChurnRun.byGate["tests-churn"];
  check(trChurnRun.exit === 78 && trChurnGate && trChurnGate.treeChanged === 3
    && /src\/thing\.js/.test(trChurnRun.out) && /src\/gone\.js \(vanished\)/.test(trChurnRun.out)
    && /src\/new\.js \(appeared\)/.test(trChurnRun.out),
    "9e a changed file, a deleted one and a new one are three movers and all three are named in"
    + " the refusal: treeChanged " + (trChurnGate && trChurnGate.treeChanged) + ", exit "
    + trChurnRun.exit);

  /* 9f THE CONTROL on the false-refusal side: an IGNORED path is not the tree a gate judges. A
     gate writing its scratch into the repository is untidy, not a corrupted run, and a guard
     that could not tell the two apart would have to be switched off on the first gate that did. */
  const trIgnored = makeLab("tree-ignored", {
    scratch: trStub(3, trWrites("junk/x.txt", "scratch\n")),
    after: trStub(1),
  }, { files: TR_FILES, git: true });
  const trIgnoredRun = run(trIgnored, ["scratch", "after"]);
  const trIgnoredGate = trIgnoredRun.byGate["tests-scratch"];
  check(trIgnoredRun.exit === 0 && trIgnoredGate && trIgnoredGate.treeChanged === 0
    && trIgnoredGate.treeFiles === 7 && trIgnoredRun.files.length === 2,
    "9f THE CONTROL: a gate writing into a path .gitignore covers moved nothing the guard is"
    + " looking at - exit " + trIgnoredRun.exit + ", treeChanged "
    + (trIgnoredGate && trIgnoredGate.treeChanged) + " over "
    + (trIgnoredGate && trIgnoredGate.treeFiles) + " file(s), against the same write to src/ in"
    + " 9e which is a refusal");

  /* 9g THE OTHER CODE PATH. A lab with no git at all - a `git archive | tar -x` lab is exactly
     this - falls back to a walk, and a leg driven only against the git method would never have
     touched it. Both arms are in one lab: the first gate is quiet, the second moves the tree. */
  const trWalk = makeLab("tree-walk", {
    quiet: trStub(2),
    mutate: trStub(3, trWrites("src/thing.js", "export const a = 4;\n")),
    after: trStub(1),
  }, { files: TR_FILES, git: false });
  const trWalkRun = run(trWalk, ["quiet", "mutate", "after"]);
  const trWalkQuiet = trWalkRun.byGate["tests-quiet"];
  const trWalkMoved = trWalkRun.byGate["tests-mutate"];
  check(trWalkRun.exit === 78 && trWalkQuiet && trWalkQuiet.treeHow === TR_WALK_HOW
    && trWalkQuiet.treeChanged === 0 && trWalkQuiet.treeFiles === 8 && trWalkMoved
    && trWalkMoved.treeHow === TR_WALK_HOW && trWalkMoved.treeChanged === 1
    && trWalkMoved.counts.exitCode === 78 && trWalkMoved.gateExit === 0
    && !trWalkRun.byGate["tests-after"],
    "9g a lab with no git is fingerprinted by a walk and caught the same way: treeHow "
    + JSON.stringify(trWalkQuiet && trWalkQuiet.treeHow) + " over "
    + (trWalkQuiet && trWalkQuiet.treeFiles) + " file(s), quiet gate treeChanged "
    + (trWalkQuiet && trWalkQuiet.treeChanged) + ", moving gate "
    + (trWalkMoved && trWalkMoved.treeChanged) + ", chain exit " + trWalkRun.exit);

  /* 9k AN UNMERGED INDEX. Mid-merge, `git ls-files -c` lists a conflicted path once
     per stage, so until fixed the fingerprint took its bytes three times and the record's hash
     matched no commit, even where the resolved bytes on disk were exactly the ones committed next. The lab is a
     two-branch conflict on one file, resolved on disk and not staged, and the gate runs over it;
     then the resolution is committed and the gate runs again. The first record must carry the
     second's hash and file count and say how many paths were unmerged; the second says none. */
  const trMerge = makeLab("tree-unmerged", { quiet: trStub(2), edits: trStub(1, trWrites("src/both.js", "export const v = 4;\n")) },
    { files: Object.assign({ "src/both.js": "export const v = 0;\n" }, TR_FILES), git: true });
  const mgEnv = Object.assign({}, process.env, { GIT_EDITOR: "true", GIT_MERGE_AUTOEDIT: "no" });
  const mg = args => spawnSync("git", args, { cwd: trMerge.lab, encoding: "utf8", timeout: 30000, env: mgEnv });
  const mgPut = text => fs.writeFileSync(path.join(trMerge.lab, "src", "both.js"), text);
  const mgSteps = [];
  const mgOk = args => { const r = mg(args); mgSteps.push(args[0] + ":" + r.status); return r.status === 0; };
  let mgBase = "";
  const mgBuilt = mgOk(["config", "core.autocrlf", "false"]) && mgOk(["config", "user.name", "lab"])
    && mgOk(["config", "user.email", "lab@example.invalid"]) && mgOk(["config", "commit.gpgsign", "false"])
    && mgOk(["add", "-A"]) && mgOk(["commit", "-q", "-m", "base"])
    && !!(mgBase = String(mg(["symbolic-ref", "--short", "HEAD"]).stdout || "").trim())
    && mgOk(["checkout", "-q", "-b", "side"]) && (mgPut("export const v = 1;\n"), mgOk(["commit", "-q", "-am", "side"]))
    && mgOk(["checkout", "-q", mgBase]) && (mgPut("export const v = 2;\n"), mgOk(["commit", "-q", "-am", "base two"]));
  const mgConflict = mgBuilt && mg(["merge", "-q", "side"]).status === 1;
  const mgStages = mgConflict ? String(mg(["ls-files", "-u"]).stdout || "").trim().split(/\r?\n/).filter(Boolean).length : 0;
  if (mgConflict) mgPut("export const v = 3;\n");
  const mgOpen = mgConflict ? run(trMerge, ["quiet"]) : { exit: null, out: "", byGate: {} };
  const mgOpenLine = mgOpen.byGate["tests-quiet"];
  const mgCommitted = mgConflict && mgOk(["add", "src/both.js"]) && mgOk(["commit", "-q", "-m", "merged"]);
  for (const f of fs.readdirSync(trMerge.runs)) fs.renameSync(path.join(trMerge.runs, f), path.join(trMerge.root, "open-" + f));
  const mgShut = mgCommitted ? run(trMerge, ["quiet"]) : { exit: null, out: "", byGate: {} };
  const mgShutLine = mgShut.byGate["tests-quiet"];
  check(mgConflict && mgStages === 3 && mgOpen.exit === 0 && !!mgOpenLine && !!mgShutLine
    && mgOpenLine.unmerged === 1 && mgShutLine.unmerged === 0
    && mgOpenLine.treeHash === mgShutLine.treeHash && mgOpenLine.treeFiles === mgShutLine.treeFiles
    && mgOpenLine.counts.exitCode === 0 && mgOpenLine.treeChanged === 0,
    "9k a run over an unmerged index fingerprints each path once, so its record carries the hash of the"
    + " commit that resolution became (" + (mgOpenLine && mgOpenLine.treeHash) + " over "
    + (mgOpenLine && mgOpenLine.treeFiles) + " file(s), against " + (mgShutLine && mgShutLine.treeHash) + " over "
    + (mgShutLine && mgShutLine.treeFiles) + " after the commit), and says it: unmerged "
    + (mgOpenLine && mgOpenLine.unmerged) + " then " + (mgShutLine && mgShutLine.unmerged) + "; the lab "
    + (mgConflict ? "conflicted on " + mgStages + " stage(s)" : "did not conflict: " + mgSteps.join(" ")));
  check(/UNMERGED/.test(mgOpen.out) && !/UNMERGED/.test(mgShut.out) && !!trQuietOne && trQuietOne.unmerged === 0
    && !!trWalkQuiet && trWalkQuiet.unmerged === 0,
    "9l the run over the unmerged index says so on its own line and the committed run does not; a tree"
    + " with nothing unmerged records 0 by git (9a: " + (trQuietOne && trQuietOne.unmerged) + ") and by the walk (9g: "
    + (trWalkQuiet && trWalkQuiet.unmerged) + ")");

  /* 9m GIT'S TREE ID IN THE RECORD. `treeHash` is this tool's own fingerprint and
     never equals `git rev-parse <commit>^{tree}`, which is what section 6's identical-tree rule
     names, so a merge's gate record could not be tied to its commit without recomputing the
     fingerprint by hand. The record now carries `gitTree`. Three arms already built above: the
     committed merge must carry exactly the lab's HEAD^{tree}; the run over the unresolved merge,
     whose working tree differs from HEAD, must say "uncommitted changes" and never lend HEAD's id;
     the lab with no git must say "no git". A fourth arm runs, over the committed merge, a gate
     that edits a tracked file: its record must say "uncommitted changes", because the id is read
     AFTER the gate. A tool that printed HEAD's id whatever the working tree held fails the second
     arm; one that read the id once at the start fails the fourth. */
  const mgHeadTree = mgCommitted ? String(mg(["rev-parse", "HEAD^{tree}"]).stdout || "").trim() : "";
  const mgEdit = mgCommitted ? run(trMerge, ["edits"]) : { exit: null, out: "", byGate: {} };
  const mgEditLine = mgEdit.byGate["tests-edits"];
  check(/^[0-9a-f]{40}$/.test(mgHeadTree) && !!mgShutLine && mgShutLine.gitTree === mgHeadTree
    && !!mgOpenLine && mgOpenLine.gitTree === "uncommitted changes"
    && !!trWalkQuiet && trWalkQuiet.gitTree === "no git"
    && !!mgEditLine && mgEditLine.treeChanged === 1 && mgEditLine.gitTree === "uncommitted changes"
    && /git tree uncommitted changes/.test(mgOpen.out)
    && mgShut.out.split(/\r?\n/).some(l => l.includes("gate-run: tests-quiet-")
      && l.includes(", tree " + mgShutLine.treeHash + ", git tree " + mgHeadTree))
    && mgShut.out.split(/\r?\n/).some(l => l.startsWith("gate-run: tree ") && l.endsWith("; git tree " + mgHeadTree))
    && mgShut.out.split(/\r?\n/).some(l => / gate\(s\) run from /.test(l) && l.includes(", git tree " + mgHeadTree + ", ")),
    "9m each record carries git's tree id or why it has none: committed " + (mgShutLine && mgShutLine.gitTree)
    + " against HEAD^{tree} " + (mgHeadTree || "(not read)") + ", over the unresolved merge "
    + JSON.stringify(mgOpenLine && mgOpenLine.gitTree) + ", with no git " + JSON.stringify(trWalkQuiet && trWalkQuiet.gitTree)
    + ", after a gate that edited a tracked file " + JSON.stringify(mgEditLine && mgEditLine.gitTree)
    + "; the opening, step and closing lines each carry the git tree");

  /* 9n WHERE GIT ANSWERS ABOUT OTHER FILES. Three states
     in which a plain `git status --porcelain` is empty while the files the gate read differ from
     HEAD, each of which once lent HEAD's tree id: a tracked file edited under assume-unchanged; an
     untracked file under `status.showUntrackedFiles=no`; and a lab with no git of its own sitting
     in a repository's ignored folder, which must say "no git" as its walk does. A clean run of the
     same repository first must carry HEAD's id, so the three cannot pass by a tool that always
     says "uncommitted changes". */
  const hid = makeLab("tree-hidden", { h0: trStub(1), h1: trStub(1), h2: trStub(1) },
    { files: Object.assign({}, TR_FILES, { ".gitignore": "junk/\nscratch/\n" }), git: true });
  const hg = args => spawnSync("git", args, { cwd: hid.lab, encoding: "utf8", timeout: 30000 });
  const hgOk = args => hg(args).status === 0;
  const hidBuilt = hgOk(["config", "core.autocrlf", "false"]) && hgOk(["config", "user.name", "lab"])
    && hgOk(["config", "user.email", "lab@example.invalid"]) && hgOk(["config", "commit.gpgsign", "false"])
    && hgOk(["add", "-A"]) && hgOk(["commit", "-q", "-m", "base"]);
  const hidHead = hidBuilt ? String(hg(["rev-parse", "HEAD^{tree}"]).stdout || "").trim() : "";
  const hidClean = hidBuilt ? run(hid, ["h0"]).byGate["tests-h0"] : null;
  const hidThing = path.join(hid.lab, "src", "thing.js");
  const hidAssumed = hidBuilt && hgOk(["update-index", "--assume-unchanged", "src/thing.js"])
    && (fs.writeFileSync(hidThing, "export const a = 9;\n"), String(hg(["status", "--porcelain"]).stdout || "") === "");
  const hidOne = hidAssumed ? run(hid, ["h1"]).byGate["tests-h1"] : null;
  const hidReset = hidBuilt && hgOk(["update-index", "--no-assume-unchanged", "src/thing.js"])
    && hgOk(["checkout", "--", "src/thing.js"]) && hgOk(["config", "status.showUntrackedFiles", "no"]);
  const hidHidden = hidReset && (fs.writeFileSync(path.join(hid.lab, "src", "new.js"), "export const b = 1;\n"),
    String(hg(["status", "--porcelain"]).stdout || "") === "");
  const hidTwo = hidHidden ? run(hid, ["h2"]).byGate["tests-h2"] : null;
  const inner = makeLab("tree-hidden-inner", { h3: trStub(1) }, { files: { "src/thing.js": "export const a = 1;\n" } });
  const innerAt = path.join(hid.lab, "scratch", "inner");
  fs.mkdirSync(path.join(hid.lab, "scratch"), { recursive: true });
  fs.renameSync(inner.lab, innerAt);
  const innerLine = run({ lab: innerAt, runs: inner.runs }, ["h3"]).byGate["tests-h3"];
  check(/^[0-9a-f]{40}$/.test(hidHead) && !!hidClean && hidClean.gitTree === hidHead
    && hidAssumed && !!hidOne && hidOne.gitTree === "uncommitted changes"
    && hidHidden && !!hidTwo && hidTwo.gitTree === "uncommitted changes"
    && !!innerLine && innerLine.treeHow === TR_WALK_HOW && innerLine.gitTree === "no git",
    "9n where a plain status sees nothing, the record still lends no id: clean " + (hidClean && hidClean.gitTree)
    + " against HEAD^{tree} " + (hidHead || "(not read)") + "; assume-unchanged edit "
    + JSON.stringify(hidOne && hidOne.gitTree) + (hidAssumed ? "" : " (state not made)") + "; untracked under"
    + " showUntrackedFiles=no " + JSON.stringify(hidTwo && hidTwo.gitTree) + (hidHidden ? "" : " (state not made)")
    + "; a lab with no git in an ignored folder " + JSON.stringify(innerLine && innerLine.gitTree) + " by "
    + JSON.stringify(innerLine && innerLine.treeHow));

  /* ---- 10. THE DEFAULT RUNS FOLDER -------------------------------------------------------------- */
  /* Every leg above names ETIUDA_RUNS, so none of them ever saw the default, which used
     to be a literal absolute path on one machine. The default is now `etiuda-runs`
     beside the MAIN working tree, and the claim that could be wrong is that a worktree living
     somewhere else still writes beside the main tree, as every worktree did under the literal.
     So the tool runs from a worktree in <root>/away/wt of a repository at <root>/lab, and the
     line must land in <root>/etiuda-runs and not in <root>/away/etiuda-runs. The second arm is
     a lab with no git at all, where ROOT stands in for the main tree. The old literal wrote to
     neither and a default beside ROOT writes to the wrong one, so both fail this leg. Nothing leaves the lab's root. */
  const bareEnv = Object.assign({}, process.env);
  for (const k of Object.keys(bareEnv)) if (k.toUpperCase() === "ETIUDA_RUNS") delete bareEnv[k];
  const runBare = (cwd, names) => {
    const r = spawnSync(process.execPath, [path.join(cwd, "tools", "gate-run.mjs")].concat(names),
      { cwd, encoding: "utf8", env: bareEnv, timeout: 60000 });
    return { exit: r.status, out: String(r.stdout || "") + String(r.stderr || "") };
  };
  const jsonIn = dir => fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith(".json")).length : 0;
  const dfRepo = makeLab("default-wt", { "default-runs-probe": prints(2, 0) }, { git: true });
  const dfWt = path.join(dfRepo.root, "away", "wt");
  const dfAdd = spawnSync("git", ["worktree", "add", "-q", "--orphan", "-b", "lab-wt", dfWt],
    { cwd: dfRepo.lab, encoding: "utf8", timeout: 30000 });
  for (const rel of ["tools", "tests", "package.json"])
    if (dfAdd.status === 0) fs.cpSync(path.join(dfRepo.lab, rel), path.join(dfWt, rel), { recursive: true });
  const dfWtRun = dfAdd.status === 0 ? runBare(dfWt, ["default-runs-probe"]) : { exit: null, out: String(dfAdd.stderr) };
  const dfBeside = jsonIn(path.join(dfRepo.root, "etiuda-runs"));
  const dfAway = jsonIn(path.join(dfRepo.root, "away", "etiuda-runs"));
  const dfPlain = makeLab("default-plain", { "default-runs-probe": prints(2, 0) });
  const dfPlainRun = runBare(dfPlain.lab, ["default-runs-probe"]);
  const dfPlainBeside = jsonIn(path.join(dfPlain.root, "etiuda-runs"));
  check(dfAdd.status === 0 && dfWtRun.exit === 0 && dfBeside === 1 && dfAway === 0
    && dfPlainRun.exit === 0 && dfPlainBeside === 1,
    "10a with ETIUDA_RUNS unset, a worktree away from its main tree writes its line beside the"
    + " MAIN tree (" + dfBeside + " there, " + dfAway + " beside the worktree, exit " + dfWtRun.exit
    + (dfAdd.status === 0 ? "" : ", worktree not made: " + String(dfAdd.stderr).trim())
    + "), and a lab with no git writes beside itself (" + dfPlainBeside + ", exit "
    + dfPlainRun.exit + ")");

  /* 9o A SHORT SPELLING IS STILL THE LAB'S OWN TREE. git names the folder in long form;
     a temp path may be its 8.3 short name. Through that short name the record must carry
     HEAD^{tree} and a worktree's line must land beside the main tree. The planted arm
     puts the string compare back and must say "no git". Where no short name can be made,
     the leg skips and says why. */
  if (process.platform !== "win32") {
    skip("9o a short path is a Windows spelling of a folder, and this run is on " + process.platform);
  } else {
    const shortOf = (p) => {
      const r = spawnSync("cmd.exe", ["/d", "/c", "for %I in (\"" + p + "\") do @echo %~sI"], {
        encoding: "utf8", windowsHide: true, windowsVerbatimArguments: true, timeout: 15000,
      });
      const line = String(r.stdout || "").trim().split(/\r?\n/).filter(Boolean).pop() || "";
      return r.status === 0 ? line : "";
    };
    const spell = (s) => String(s || "").replace(/\//g, "\\").replace(/\\+$/g, "").toLowerCase();
    const own = makeLab("short-own", { quiet: prints(1, 0) },
      { files: { "src/thing.js": "export const a = 1;\n" }, git: true });
    const og = (args) => spawnSync("git", args, { cwd: own.lab, encoding: "utf8", timeout: 30000 });
    const ogOk = (args) => og(args).status === 0;
    const ownBuilt = ogOk(["config", "core.autocrlf", "false"]) && ogOk(["config", "user.name", "lab"])
      && ogOk(["config", "user.email", "lab@example.invalid"]) && ogOk(["config", "commit.gpgsign", "false"])
      && ogOk(["add", "-A"]) && ogOk(["commit", "-q", "-m", "base"]);
    const ownHead = ownBuilt ? String(og(["rev-parse", "HEAD^{tree}"]).stdout || "").trim() : "";
    const ownShort = ownBuilt ? shortOf(own.lab) : "";
    if (!ownBuilt) {
      check(false, "9o the lab was not committed, so the short path was not driven");
    } else if (!ownShort || spell(ownShort) === spell(own.lab)) {
      skip("9o this volume gave the lab no short name distinct from its long path"
        + (ownShort ? ": " + ownShort : ", and the short name was not read"));
    } else {
      const ownRun = run(own, ["quiet"], ownShort);
      const ownLine = ownRun.byGate["tests-quiet"];
      const wt = makeLab("short-wt", { "default-runs-probe": prints(2, 0) }, { git: true });
      const wtDir = path.join(wt.root, "away", "wt");
      const wtAdd = spawnSync("git", ["worktree", "add", "-q", "--orphan", "-b", "lab-wt", wtDir],
        { cwd: wt.lab, encoding: "utf8", timeout: 30000 });
      if (wtAdd.status === 0) {
        for (const rel of ["tools", "tests", "package.json"])
          fs.cpSync(path.join(wt.lab, rel), path.join(wtDir, rel), { recursive: true });
      }
      const wtShort = wtAdd.status === 0 ? shortOf(wtDir) : "";
      const wtDistinct = !!wtShort && spell(wtShort) !== spell(wtDir);
      const wtRun = wtDistinct ? runBare(wtShort, ["default-runs-probe"]) : { exit: null, out: "" };
      const wtBeside = jsonIn(path.join(wt.root, "etiuda-runs"));
      const wtAway = jsonIn(path.join(wt.root, "away", "etiuda-runs"));
      const toolAt = path.join(own.lab, "tools", "gate-run.mjs");
      const toolSrc = fs.readFileSync(toolAt, "utf8");
      const gitLine = "if (!top || !sameFolder(top, ROOT)) return \"no git\";";
      const gitOld = "if (!top || path.relative(path.resolve(top), ROOT) !== \"\") return \"no git\";";
      const mainLine = "if (!top || !common || !sameFolder(top, ROOT)) return ROOT;";
      const mainOld = "if (!top || !common || path.relative(path.resolve(top), ROOT) !== \"\") return ROOT;";
      const planted = toolSrc.includes(gitLine) && toolSrc.includes(mainLine)
        ? toolSrc.replace(gitLine, gitOld).replace(mainLine, mainOld) : "";
      if (planted) fs.writeFileSync(toolAt, planted);
      for (const f of fs.readdirSync(own.runs)) {
        if (f.endsWith(".json")) fs.renameSync(path.join(own.runs, f), path.join(own.root, "kept-" + f));
      }
      const plantRun = planted ? run(own, ["quiet"], ownShort) : { byGate: {} };
      const plantLine = plantRun.byGate["tests-quiet"];
      check(ownRun.exit === 0 && /^[0-9a-f]{40}$/.test(ownHead) && !!ownLine && ownLine.gitTree === ownHead
        && wtAdd.status === 0 && wtDistinct && wtRun.exit === 0 && wtBeside === 1 && wtAway === 0
        && !!planted && !!plantLine && plantLine.gitTree === "no git",
        "9o a short spelling is the lab's own tree: git tree " + JSON.stringify(ownLine && ownLine.gitTree)
        + " against HEAD^{tree} " + (ownHead || "(not read)")
        + "; the worktree wrote " + wtBeside + " beside the main tree and " + wtAway + " beside itself (exit "
        + wtRun.exit + (wtAdd.status === 0 ? "" : ", worktree not made")
        + (wtDistinct ? "" : ", short name not distinct") + ")"
        + "; the string compare put back says " + JSON.stringify(plantLine && plantLine.gitTree));
    }
  }

  /* ---- 12. A MARKED FILE RUNS AFTER THE OTHERS, AND THE MARKER IS SPELT ---------------------- */
  /* The marker is one line, ALONE below, in the first 15 lines of a test file. gate-run reads
     it and moves that file after every file without it, then names the file in the log. A near
     miss is not a marker: the runner leaves the file where it is, and this gate refuses the
     near miss. With no marker the commands stay in chain order and the log gains nothing. */
  const ALONE = "/* run: alone (timing) */";
  const ALONE_SHAPED = /^\/\*[ \t]*run:[ \t]*alone\b.*\*\/$/;
  const ALONE_SLASH = /^\/\/[ \t]*run:[ \t]*alone\b/;
  function markerFaults(text) {
    const faults = [];
    const lines = String(text).split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const t = lines[i].trim();
      if (t === ALONE) {
        if (i >= 15) faults.push("line " + (i + 1) + " sits past the first 15 lines");
        continue;
      }
      if (ALONE_SHAPED.test(t) || ALONE_SLASH.test(t)) faults.push("line " + (i + 1) + " is misspelt");
    }
    return faults;
  }
  function commandLines(out) {
    return String(out).split(/\r?\n/).filter(l => l.startsWith("> ")).map(l => l.slice(2));
  }
  const say = (n) => 'console.log("ran ' + n + '");\nprocess.exit(0);\n';
  function chainLab(kind, names, bodies) {
    const stubs = {};
    for (const n of names) stubs[n] = bodies[n];
    const l = makeLab(kind, stubs);
    const pkg = JSON.parse(fs.readFileSync(path.join(l.lab, "package.json"), "utf8"));
    pkg.scripts = { chain: names.map(n => "node tests/" + n + ".mjs").join(" && ") };
    fs.writeFileSync(path.join(l.lab, "package.json"), JSON.stringify(pkg) + "\n");
    return l;
  }

  const marked = chainLab("alone", ["early", "timed", "late"], {
    early: say("early"),
    timed: ALONE + "\n" + say("timed"),
    late: say("late"),
  });
  const markedRun = run(marked, ["chain"]);
  const markedOrder = commandLines(markedRun.out);
  const aloneLine = markedRun.out.split(/\r?\n/).filter(l => l.indexOf("run after the rest") >= 0);
  check(markedOrder.join(" | ") === "node tests/early.mjs | node tests/late.mjs | node tests/timed.mjs"
    && aloneLine.length === 1 && aloneLine[0] === "gate-run: tests/timed.mjs run after the rest of its list (not alone on the machine)"
    && markedRun.out.indexOf("ran timed") >= 0 && markedRun.exit === 0,
    "12a a marked file runs last and the log names it run after the rest: " + markedOrder.join(" | ")
    + "; alone line " + JSON.stringify(aloneLine) + "; exit " + markedRun.exit);

  const plain = chainLab("alone-plain", ["early", "mid", "late"], {
    early: say("early"),
    mid: "// the word alone in prose is not a marker\n" + say("mid"),
    late: say("late"),
  });
  const plainRun = run(plain, ["chain"]);
  const plainOrder = commandLines(plainRun.out);
  const plainWant = "node tests/early.mjs | node tests/mid.mjs | node tests/late.mjs";
  const toolSrc = fs.readFileSync(path.join(plain.lab, "tools", "gate-run.mjs"), "utf8");
  const unchanged = "if (!any) return list; /* alone: unchanged */";
  const plantedSrc = toolSrc.indexOf(unchanged) >= 0
    ? toolSrc.replace(unchanged, "if (!any) return list.slice().reverse(); /* alone: unchanged */")
    : "";
  let plantOrder = "";
  if (plantedSrc) {
    fs.writeFileSync(path.join(plain.lab, "tools", "gate-run.mjs"), plantedSrc);
    plantOrder = commandLines(run(plain, ["chain"]).out).join(" | ");
  }
  check(plainOrder.join(" | ") === plainWant
    && plainRun.out.indexOf("run after the rest") < 0
    && plantOrder === "node tests/late.mjs | node tests/mid.mjs | node tests/early.mjs",
    "12b with no marker the order is the chain's and the log is unchanged (" + plainOrder.join(" | ")
    + "); reversing the unchanged path runs " + (plantOrder || "nothing, the path was not there"));

  const missText = "/* run: alone */\n";
  const lateText = Array.from({ length: 15 }, (_, i) => "// pad " + (i + 1)).join("\n") + "\n" + ALONE + "\n";
  const missFaults = markerFaults(missText);
  const lateFaults = markerFaults(lateText);
  const exactFaults = markerFaults(ALONE + "\n");
  const treeFaults = [];
  const walkTests = (dir) => {
    for (const name of fs.readdirSync(dir)) {
      const abs = path.join(dir, name);
      if (fs.statSync(abs).isDirectory()) {
        if (name !== "node_modules") walkTests(abs);
        continue;
      }
      if (!/\.(mjs|js|cjs)$/.test(name)) continue;
      const rel = path.relative(ROOT, abs).split(path.sep).join("/");
      for (const f of markerFaults(fs.readFileSync(abs, "utf8"))) treeFaults.push(rel + " " + f);
    }
  };
  walkTests(path.join(ROOT, "tests"));
  /* The engine's timing leg carries the marker; Studio has no such leg, so there it is not required. */
  const deskFile = path.join(ROOT, "tests", "desk-growth.mjs");
  const desk = fs.existsSync(deskFile) ? fs.readFileSync(deskFile, "utf8") : ALONE;
  const deskHas =desk.split(/\r?\n/).slice(0, 15).some(l => l.trim() === ALONE);
  const missLab = chainLab("alone-miss", ["early", "bad", "late"], {
    early: say("early"), bad: missText + say("bad"), late: say("late"),
  });
  const missRun = run(missLab, ["chain"]);
  const missOrder = commandLines(missRun.out).join(" | ");
  const lateLab = chainLab("alone-late", ["early", "latefile", "zed"], {
    early: say("early"), latefile: lateText + say("latefile"), zed: say("zed"),
  });
  const lateRun = run(lateLab, ["chain"]);
  const lateOrder = commandLines(lateRun.out).join(" | ");
  check(exactFaults.length === 0
    && missFaults.length === 1 && missFaults[0] === "line 1 is misspelt"
    && lateFaults.length === 1 && lateFaults[0] === "line 16 sits past the first 15 lines"
    && treeFaults.length === 0 && deskHas
    && missOrder === "node tests/early.mjs | node tests/bad.mjs | node tests/late.mjs"
    && missRun.out.indexOf("run after the rest") < 0
    && lateOrder === "node tests/early.mjs | node tests/latefile.mjs | node tests/zed.mjs"
    && lateRun.out.indexOf("run after the rest") < 0,
    "12c a misspelt marker is refused (" + missFaults.join("; ")
    + "), one past line 15 is refused (" + lateFaults.join("; ")
    + "), desk-growth carries it (" + deskHas + "), the tree's faults are "
    + (treeFaults.length ? treeFaults.join("; ") : "none")
    + "; a misspelling stays in place (" + missOrder + ") and so does a late line (" + lateOrder + ")");

  /* ---- 13. THE MACHINE LOCK (rule 13) ---------------------------------------------------- */
  const lockLab = makeLab("lock", {
    heavy: 'import fs from "node:fs";\nconst lp = process.env.ETIUDA_LOCK_PATH;\nconst held = fs.existsSync(lp);\nlet parsed = null;\ntry { parsed = JSON.parse(fs.readFileSync(lp, "utf8")); } catch (e) {}\nconsole.log("HELD " + held + " PID " + (parsed && parsed.pid));\nprocess.exit(0);\n',
  });
  const lockPath = path.join(lockLab.root, "machine.lock");
  const lockRun = run(lockLab, ["heavy"], null, { ETIUDA_LOCK_PATH: lockPath, ETIUDA_HEAVY: "1" });
  const lockAfter = fs.existsSync(lockPath);
  check(lockRun.out.indexOf("HELD true") >= 0 && !lockAfter && lockRun.exit === 0,
    "13a the machine lock is taken exclusively for a heavy run and released at exit: "
    + lockRun.out.trim() + "; lock file exists after exit: " + lockAfter);

  fs.writeFileSync(lockPath, JSON.stringify({
    pid: 99999999, host: os.hostname(), tree: lockLab.lab, what: "stale-run", since: new Date(Date.now() - 7 * 3600000).toISOString()
  }) + "\n");
  const staleRun = run(lockLab, ["heavy"], null, { ETIUDA_LOCK_PATH: lockPath, ETIUDA_HEAVY: "1" });
  check(staleRun.out.indexOf("took over a stale lock") >= 0 && staleRun.exit === 0,
    "13b a stale lock whose pid is dead is taken over and the log names the takeover: "
    + staleRun.out.trim().split(/\r?\n/).filter(l => /lock/i.test(l)).join(" | "));

  fs.writeFileSync(lockPath, JSON.stringify({
    pid: 99999999, host: os.hostname(), tree: lockLab.lab, what: "recent-dead-run", since: new Date(Date.now() - 3600000).toISOString()
  }) + "\n");
  const recentDeadRun = run(lockLab, ["heavy"], null, { ETIUDA_LOCK_PATH: lockPath, ETIUDA_HEAVY: "1", ETIUDA_LOCK_TIMEOUT_MS: "500" });
  check(recentDeadRun.exit === 0 && recentDeadRun.out.indexOf("took over a stale lock") >= 0,
    "13d a dead holder an hour old is taken over at once, whatever its age: exit " + recentDeadRun.exit);

  const gr = await import("../tools/gate-run.mjs");
  const hasStaleFn = typeof gr.isLockStale === "function";
  const deadRecent = hasStaleFn && gr.isLockStale({ pid: 99999999, since: new Date(Date.now() - 3600000).toISOString() });
  const liveOld = hasStaleFn && !gr.isLockStale({ pid: process.pid, since: new Date(Date.now() - 10 * 3600000).toISOString() });
  const reused = hasStaleFn && gr.isLockStale({ pid: process.pid, started: "2001-01-01T00:00:00.0000000Z", since: new Date().toISOString() });
  check(hasStaleFn && deadRecent && liveOld && reused,
    "13e stale only when no process has the holder's pid with its creation time: "
    + (hasStaleFn ? "deadRecent=" + deadRecent + " liveOld=" + liveOld + " reusedPid=" + reused : "isLockStale not exported"));

  try { fs.unlinkSync(lockPath); } catch (e) {}
  const waitRun = run(lockLab, ["wait-lock"], null, { ETIUDA_LOCK_PATH: lockPath });
  check(waitRun.exit === 0,
    "13c wait-lock exits 0 immediately when no lock is held: exit " + waitRun.exit);

  /* ---- 14. chains.jsonl ------------------------------------------------------------------- */
  const chainsLab = makeLab("chains", {
    okgate: prints(2, 0, "process.exit(0);"),
    failgate: prints(1, 1, "process.exit(1);"),
  });
  const chainsPath = path.join(chainsLab.runs, "chains.jsonl");
  const chainsRun1 = run(chainsLab, ["okgate"], null, { ETIUDA_CHAINS_PATH: chainsPath });
  let chainLines = [];
  try { chainLines = fs.readFileSync(chainsPath, "utf8").trim().split(/\r?\n/).map(JSON.parse); } catch (e) {}
  check(chainLines.length === 1 && chainLines[0].gate === "okgate" && chainLines[0].tree
    && chainLines[0].head && chainLines[0].treeSha && chainLines[0].start && chainLines[0].end
    && chainLines[0].counts && Array.isArray(chainLines[0].reds) && chainLines[0].reds.length === 0
    && chainLines[0].repo === "studio" && !Object.prototype.hasOwnProperty.call(chainLines[0], "plan"),
    "14a gate-run appends one JSON line per run to chains.jsonl with gate, tree, head, treeSha, start, end, counts and reds: "
    + JSON.stringify(chainLines[0]));

  const chainsRun2 = run(chainsLab, ["failgate"], null, { ETIUDA_CHAINS_PATH: chainsPath });
  try { chainLines = fs.readFileSync(chainsPath, "utf8").trim().split(/\r?\n/).map(JSON.parse); } catch (e) {}
  const redEntry = chainLines[1] && chainLines[1].reds && chainLines[1].reds[0];
  check(chainLines.length === 2 && !!redEntry && redEntry.cause === "unread",
    "14b a red run records its failing gates in chains.jsonl with cause unread: "
    + JSON.stringify(redEntry));

  const timed = chainLines.map(c => c.gates);
  check(timed.length === 2 && timed.every(g => Array.isArray(g) && g.length === 1 && Number.isFinite(g[0].wallMs) && g[0].wallMs >= 0)
    && timed[0][0].exit === 0 && timed[1][0].exit !== 0 && !!redEntry && timed[1][0].gate === redEntry.gate,
    "14c each chains line says which gates ate its run, one {gate, wallMs, exit} per gate run: " + JSON.stringify(timed));

  const badLab = makeLab("bad-name", { okgate: prints(1, 0, "process.exit(0);") });
  const badPkg = JSON.parse(fs.readFileSync(path.join(badLab.lab, "package.json"), "utf8"));
  badPkg.name = "lab";
  fs.writeFileSync(path.join(badLab.lab, "package.json"), JSON.stringify(badPkg, null, 2) + "\n");
  const badChains = path.join(badLab.root, "chains-bad.jsonl");
  const badRun = run(badLab, ["okgate"], null, { ETIUDA_CHAINS_PATH: badChains });
  badPkg.name = badLab.lab;
  fs.writeFileSync(path.join(badLab.lab, "package.json"), JSON.stringify(badPkg, null, 2) + "\n");
  const pathChains = path.join(badLab.root, "chains-path.jsonl");
  const pathRun = run(badLab, ["okgate"], null, { ETIUDA_CHAINS_PATH: pathChains });
  check(gr.repoOfPackage({ name: "etiuda" }) === "engine"
    && gr.repoOfPackage({ name: "etiuda-studio" }) === "studio"
    && gr.repoOfPackage({ name: "lab" }) === ""
    && gr.repoOfPackage({ name: badLab.lab }) === ""
    && badRun.exit === 78 && pathRun.exit === 78
    && /does not say which repository/.test(badRun.out) && /does not say which repository/.test(pathRun.out)
    && !fs.existsSync(badChains) && !fs.existsSync(pathChains),
    "14d a package name that is not etiuda or etiuda-studio is refused, and a path is not a repository: exits "
    + badRun.exit + ", " + pathRun.exit);

  /* ---- 15. THE NIGHTLY PROFILE (rule 3) --------------------------------------------------- */
  const nightlyLab = makeLab("nightly", {
    failgate: prints(1, 1, "process.exit(1);"),
    leaf: prints(2, 0, "process.exit(0);"),
  });
  const tempNightly = run(nightlyLab, ["nightly"]);
  check(tempNightly.exit === 78 && /refuses to run from a folder under %TEMP%/i.test(tempNightly.out),
    "15a the nightly profile refuses to run from a folder under %TEMP% with exit 78: "
    + tempNightly.out.trim().split(/\r?\n/).slice(-3).join(" | "));

  const chainsNightlyPath = path.join(nightlyLab.runs, "chains.jsonl");
  const allowedNightly = run(nightlyLab, ["nightly"], null, {
    ETIUDA_NIGHTLY_ALLOW_TEMP: "1",
    ETIUDA_CHAINS_PATH: chainsNightlyPath,
    ETIUDA_LOCK_PATH: path.join(nightlyLab.root, "machine.lock"),
  });
  const failRecord = Object.values(allowedNightly.byGate).find(g => g.exit !== 0);
  check(allowedNightly.exit !== 0 && !!failRecord && failRecord.cause === "unread",
    "15b nightly with allow-temp runs the whole chain and a red gate record carries cause unread: "
    + JSON.stringify(failRecord && { gate: failRecord.gate, exit: failRecord.exit, cause: failRecord.cause }));

  const failFile = allowedNightly.files.find(f => {
    try { return JSON.parse(fs.readFileSync(path.join(nightlyLab.runs, f), "utf8")).exit !== 0; } catch (e) { return false; }
  });
  /* A second run red on the same gate, so a mark of the first has another run's row to leave alone (rule 10:
     a mark names one red of one run and changes nothing else). */
  const secondNightly = run(nightlyLab, ["nightly"], null, {
    ETIUDA_NIGHTLY_ALLOW_TEMP: "1",
    ETIUDA_CHAINS_PATH: chainsNightlyPath,
    ETIUDA_LOCK_PATH: path.join(nightlyLab.root, "machine.lock"),
  });
  const marksPath = path.join(path.dirname(chainsNightlyPath), "marks.jsonl");
  const bytesOf = (f) => { try { return fs.readFileSync(f, "utf8"); } catch (e) { return null; } };
  const failPath = path.join(nightlyLab.runs, failFile || "none");
  const chainsBefore = bytesOf(chainsNightlyPath), recordBefore = bytesOf(failPath);
  const markRun = run(nightlyLab, ["mark-cause", failPath, "product-catch", "not-escaped"], null, {
    ETIUDA_CHAINS_PATH: chainsNightlyPath,
  });
  const marks = (gr.readMarks ? gr.readMarks(marksPath) : []);
  let nightlyLines = [];
  try { nightlyLines = fs.readFileSync(chainsNightlyPath, "utf8").trim().split(/\r?\n/).map(JSON.parse); } catch (e) {}
  const failGate = failRecord && failRecord.gate;
  check(markRun.exit === 0 && marks.length === 1 && marks[0].cause === "product-catch" && marks[0].escaped === false
    && marks[0].gate === failGate && !!nightlyLines[0] && marks[0].run.start === nightlyLines[0].start
    && bytesOf(chainsNightlyPath) === chainsBefore && bytesOf(failPath) === recordBefore,
    "15c mark-cause appends one mark keyed to its run to marks.jsonl and rewrites neither chains.jsonl nor the record: exit "
    + markRun.exit + ", marks " + JSON.stringify(marks.map(m => ({ gate: m.gate, cause: m.cause, escaped: m.escaped, start: m.run && m.run.start })))
    + ", chains " + (bytesOf(chainsNightlyPath) === chainsBefore ? "unchanged" : "REWRITTEN")
    + ", record " + (bytesOf(failPath) === recordBefore ? "unchanged" : "REWRITTEN"));

  const firstMark = nightlyLines[0] ? (gr.markOf ? gr.markOf(nightlyLines[0], failGate, marks) : null) : null;
  const secondMark = nightlyLines[1] ? (gr.markOf ? gr.markOf(nightlyLines[1], failGate, marks) : "no markOf") : "no second run";
  check(secondNightly.exit !== 0 && nightlyLines.length === 2 && nightlyLines[0].start !== nightlyLines[1].start
    && !!firstMark && secondMark === null && nightlyLines[1].reds.every(r => r.cause === "unread"),
    "15e marking one run's red leaves another run's red of the same gate unread: first "
    + (firstMark ? firstMark.cause : "unmarked") + ", second " + (secondMark === null ? "unread" : JSON.stringify(secondMark))
    + ", runs " + nightlyLines.length);

  const marksBefore = bytesOf(marksPath);
  const leafRun = run(nightlyLab, ["leaf"], null, { ETIUDA_CHAINS_PATH: chainsNightlyPath });
  const greenFile = leafRun.files.find(f => {
    try { return JSON.parse(fs.readFileSync(path.join(nightlyLab.runs, f), "utf8")).exit === 0; } catch (e) { return false; }
  });
  const badCause = run(nightlyLab, ["mark-cause", failPath, "product", "not-escaped"], null, { ETIUDA_CHAINS_PATH: chainsNightlyPath });
  const noEscape = run(nightlyLab, ["mark-cause", failPath, "machine"], null, { ETIUDA_CHAINS_PATH: chainsNightlyPath });
  const green = run(nightlyLab, ["mark-cause", path.join(nightlyLab.runs, greenFile || "none"), "machine", "escaped"], null,
    { ETIUDA_CHAINS_PATH: chainsNightlyPath });
  check(badCause.exit === 78 && noEscape.exit === 78 && green.exit === 78 && !!greenFile && bytesOf(marksPath) === marksBefore,
    "15f a cause outside rule 10's four, a mark that does not say whether the red escaped, and a green record are each refused"
    + " and write nothing: exits " + [badCause.exit, noEscape.exit, green.exit].join(", ")
    + ", marks " + (bytesOf(marksPath) === marksBefore ? "unchanged" : "CHANGED"));

  const profileLab = makeLab("profile", {
    showprof: 'console.log("PROFILE=" + process.env.ETIUDA_PROFILE);\nprocess.exit(0);\n',
  });
  const profPkg = JSON.parse(fs.readFileSync(path.join(profileLab.lab, "package.json"), "utf8"));
  profPkg.scripts = { test: "node tests/showprof.mjs" };
  fs.writeFileSync(path.join(profileLab.lab, "package.json"), JSON.stringify(profPkg, null, 2) + "\n");
  const profRun = run(profileLab, ["release"], null, {
    ETIUDA_NIGHTLY_ALLOW_TEMP: "1",
    ETIUDA_LOCK_PATH: path.join(profileLab.root, "machine.lock"),
  });
  check(profRun.out.includes("PROFILE=release"),
    "15d the release profile sets ETIUDA_PROFILE=release for every leg it runs: "
    + profRun.out.trim().split(/\r?\n/).filter(l => /PROFILE=/.test(l)).join(" | "));

  /* ---- 16. THE AREA RUN (rule 1) ---------------------------------------------------------- */
  const areaLab = makeLab("area", {
    g1: prints(2, 0, "process.exit(0);"),
    g2: prints(2, 0, "process.exit(0);"),
  }, {
    git: true,
    gatesFor: true,
    files: {
      "src/leaf.mjs": "export const leaf = 1;\n",
      "src/other.mjs": "export const other = 2;\n",
      "relay/core.cjs": "module.exports = {};\n",
      "tests/ipc-coerce.mjs": "console.log('  ok   ipc-coerce');\nprocess.exit(0);\n",
      "tests/leak-hunt.mjs": "console.log('  ok   leak-hunt');\nprocess.exit(0);\n",
      "tests/no-model.mjs": "console.log('  ok   no-model');\nprocess.exit(0);\n",
    }
  });
  const areaPkg = JSON.parse(fs.readFileSync(path.join(areaLab.lab, "package.json"), "utf8"));
  areaPkg.scripts = {
    test: "node tests/plant-hold.mjs && node tests/g1.mjs && node tests/g2.mjs && node tests/field-accent.mjs && node tests/plant-compare.mjs",
    g1: "node tests/g1.mjs",
    g2: "node tests/g2.mjs",
    package: "node tools/package.mjs",
  };
  fs.writeFileSync(path.join(areaLab.lab, "package.json"), JSON.stringify(areaPkg, null, 2) + "\n");
  fs.writeFileSync(path.join(areaLab.lab, "tools", "package.mjs"), 'import fs from "node:fs";\nfs.readFileSync("src/major.mjs");\nconsole.log("  ok   package");\nprocess.exit(0);\n');
  fs.writeFileSync(path.join(areaLab.lab, "tests", "plant-hold.mjs"), 'console.log("  ok   plant-hold");\nprocess.exit(0);\n');
  fs.writeFileSync(path.join(areaLab.lab, "tests", "field-accent.mjs"), 'console.log("  ok   field-accent");\nprocess.exit(0);\n');
  fs.writeFileSync(path.join(areaLab.lab, "tests", "plant-compare.mjs"), 'console.log("  ok   plant-compare");\nprocess.exit(0);\n');
  spawnSync("git", ["add", "."], { cwd: areaLab.lab });
  spawnSync("git", ["commit", "-q", "-m", "initial"], { cwd: areaLab.lab });

  fs.writeFileSync(path.join(areaLab.lab, "src", "leaf.mjs"), "export const leaf = 99;\n");
  fs.writeFileSync(path.join(areaLab.lab, "tests", "g1.mjs"),
    'import fs from "node:fs";\n' + prints(2, 0, 'process.exit(0);') + '\nconst text = fs.readFileSync("src/leaf.mjs", "utf8");\n');

  const areaRun1 = run(areaLab, ["area", "HEAD"], null, {
    ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock"),
  });
  check(areaRun1.exit === 0 && "tests-g1" in areaRun1.byGate && !("tests-g2" in areaRun1.byGate),
    "16a the area run selects exactly the legs that read the changed files plus plant-hold bracket: expected tests-g1 and not tests-g2, selected ["
    + Object.keys(areaRun1.byGate).join(", ") + "]; exit " + areaRun1.exit
    + (/rerunning nothing/.test(areaRun1.out) ? "; it reused a recorded tree" : ""));

  let mappedChain = null;
  try { mappedChain = JSON.parse(fs.readFileSync(path.join(areaLab.root, "chains.jsonl"), "utf8").trim().split(/\r?\n/).pop()); } catch (e) {}

  fs.writeFileSync(path.join(areaLab.lab, "package.json"), JSON.stringify(areaPkg, null, 2) + " ");
  const areaRunShared = run(areaLab, ["area", "HEAD"], null, {
    ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock"),
  });
  check(areaRunShared.out.indexOf("fail-closed to whole chain") >= 0,
    "16b the area run fails closed to the whole chain on an unmapped product file and on shared code: "
    + areaRunShared.out.trim().split(/\r?\n/).filter(l => /fail-closed/i.test(l)).join(" | "));

  fs.writeFileSync(path.join(areaLab.lab, "src", "leaf.mjs"), "export const leaf = 1;\n");
  fs.writeFileSync(path.join(areaLab.lab, "package.json"), JSON.stringify(areaPkg, null, 2) + "\n");
  fs.writeFileSync(path.join(areaLab.lab, "relay", "unmapped.cjs"), "module.exports = { unmapped: true };\n");
  const areaRunRelayUnmapped = run(areaLab, ["area", "HEAD"], null, {
    ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock"),
  });
  check(areaRunRelayUnmapped.out.indexOf("relay core") >= 0,
    "16c the area run adds the relay core when an unmapped relay file is changed: "
    + areaRunRelayUnmapped.out.trim().split(/\r?\n/).filter(l => /relay/i.test(l)).join(" | "));

  fs.unlinkSync(path.join(areaLab.lab, "relay", "unmapped.cjs"));
  fs.writeFileSync(path.join(areaLab.lab, "electron-builder.js"), "module.exports = {};\n");
  const areaRunShared2 = run(areaLab, ["area", "HEAD"], null, {
    ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock"),
  });
  check(areaRunShared2.out.indexOf("fail-closed to whole chain: change in shared code") >= 0
      && areaRunShared2.out.indexOf("> node tests/field-accent.mjs") < 0 && areaRunShared2.out.indexOf("visual or harness leg(s) left to the release profile") >= 0,
    "16d a change to a SHARED file runs the whole run, its visual legs left to the release profile: "
    + areaRunShared2.out.trim().split(/\r?\n/).filter(l => /fail-closed/i.test(l)).join(" | "));
  let closedChain = null;
  try { closedChain = JSON.parse(fs.readFileSync(path.join(areaLab.root, "chains.jsonl"), "utf8").trim().split(/\r?\n/).pop()); } catch (e) {}
  const toolsPlan = await gr.planAreaRun(ROOT, ["tools/gate-run.mjs"], JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")));
  const closedFile = closedChain && String(closedChain.plan || "").indexOf("fail-closed: ") === 0 ? closedChain.plan.slice("fail-closed: ".length) : "";
  check(!!mappedChain && mappedChain.repo === "studio" && mappedChain.plan === "mapped" && mappedChain.gate === "area"
    && !!closedChain && closedChain.repo === "studio" && closedChain.plan.indexOf("fail-closed: ") === 0
    && areaRunShared2.out.indexOf("change in shared code " + closedFile) >= 0
    && toolsPlan.plan === "gate tools" && toolsPlan.failClosed === false,
    "16w an area line names the repository and the plan that chose its legs: mapped "
    + (mappedChain && mappedChain.repo) + " " + (mappedChain && mappedChain.plan)
    + ", fail-closed " + (closedChain && closedChain.plan)
    + ", gate tools " + toolsPlan.plan);
  fs.unlinkSync(path.join(areaLab.lab, "electron-builder.js"));

  fs.writeFileSync(path.join(areaLab.lab, "src", "major.mjs"), "export const m = 1;\n");
  fs.writeFileSync(path.join(areaLab.lab, "tests", "g1.mjs"), 'import fs from "node:fs";\nfs.readFileSync("src/major.mjs");\nconsole.log("  ok   g1");\nprocess.exit(0);\n');
  fs.writeFileSync(path.join(areaLab.lab, "tests", "g2.mjs"), 'import fs from "node:fs";\nfs.readFileSync("src/major.mjs");\nconsole.log("  ok   g2");\nprocess.exit(0);\n');
  fs.writeFileSync(path.join(areaLab.lab, "tests", "field-accent.mjs"), 'import fs from "node:fs";\nfs.readFileSync("src/major.mjs");\nconsole.log("  ok   field-accent");\nprocess.exit(0);\n');
  /* The visual leg's own new text is committed first: a visual leg in the diff itself runs (leftToRelease), and this leg asks
     about one reached only through the file it reads. */
  for (const args of [["add", "tests/field-accent.mjs"], ["-c", "user.name=lab", "-c", "user.email=lab@example.invalid", "commit", "-q", "-m", "visual leg reads major"]]) {
    const r = spawnSync("git", args, { cwd: areaLab.lab, encoding: "utf8" });
    if (r.status !== 0) throw new Error("lab git " + args.join(" ") + ": " + (r.stderr || r.error));
  }
  const areaRunHalf = run(areaLab, ["area", "HEAD"], null, {
    ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock"),
  });
  /* A file runs the legs gates-for maps it to, however many, and a visual leg never blocks a merge. */
  check(areaRunHalf.out.indexOf("fail-closed") < 0 && areaRunHalf.out.indexOf("> node tests/g1.mjs") >= 0
      && areaRunHalf.out.indexOf("> node tests/g2.mjs") >= 0 && areaRunHalf.out.indexOf("> node tests/field-accent.mjs") < 0
      && areaRunHalf.out.indexOf("visual leg tests/field-accent.mjs left to the release profile") >= 0
      && areaRunHalf.out.indexOf("> node tools/package.mjs") < 0,
    "16e a file mapped to most gates runs exactly those it maps, the visual one left to the release profile: "
    + areaRunHalf.out.trim().split(/\r?\n/).filter(l => /fail-closed|visual|> node tests\/(g1|g2|field)/i.test(l)).join(" | "));
  fs.unlinkSync(path.join(areaLab.lab, "src", "major.mjs"));
  fs.writeFileSync(path.join(areaLab.lab, "tests", "g1.mjs"), 'console.log("  ok   g1");\nprocess.exit(0);\n');
  fs.writeFileSync(path.join(areaLab.lab, "tests", "g2.mjs"), 'console.log("  ok   g2");\nprocess.exit(0);\n');
  fs.writeFileSync(path.join(areaLab.lab, "tests", "field-accent.mjs"), 'console.log("  ok   field-accent");\nprocess.exit(0);\n');

  /* Leg 3: A lab plan where a file maps to majority only by counting walled gates does not fail closed;
     one mapping to majority of runnable gates still does. */
  const origAreaPkg = JSON.parse(fs.readFileSync(path.join(areaLab.lab, "package.json"), "utf8"));
  const walledPkg = JSON.parse(JSON.stringify(origAreaPkg));
  walledPkg.scripts.test = "node tests/plant-hold.mjs && node tests/g1.mjs && node tests/g2.mjs && node tests/w1.mjs && node tests/w2.mjs && node tests/w3.mjs && node tests/plant-compare.mjs";
  fs.writeFileSync(path.join(areaLab.lab, "package.json"), JSON.stringify(walledPkg, null, 2) + "\n");
  for (const w of ["w1", "w2", "w3"]) {
    fs.writeFileSync(path.join(areaLab.lab, "tests", w + ".mjs"),
      'import fs from "node:fs";\nfs.readFileSync("src/walled.mjs", "utf8");\nwindow' + 'Wall("plant");\nconsole.log("  ok   ' + w + '");\nprocess.exit(0);\n');
  }
  fs.writeFileSync(path.join(areaLab.lab, "tests", "g1.mjs"), 'import fs from "node:fs";\nfs.readFileSync("src/walled.mjs", "utf8");\nconsole.log("  ok   g1");\nprocess.exit(0);\n');
  fs.writeFileSync(path.join(areaLab.lab, "tests", "g2.mjs"), 'console.log("  ok   g2");\nprocess.exit(0);\n');
  spawnSync("git", ["add", "."], { cwd: areaLab.lab });
  spawnSync("git", ["commit", "-q", "-m", "add walled test gates"], { cwd: areaLab.lab });

  fs.writeFileSync(path.join(areaLab.lab, "src", "walled.mjs"), "export const walled = 1;\n");
  const areaRunWalled = run(areaLab, ["area", "HEAD"], null, {
    ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock"),
  });

  fs.writeFileSync(path.join(areaLab.lab, "src", "major_runnable.mjs"), "export const major = 1;\n");
  fs.writeFileSync(path.join(areaLab.lab, "tests", "g1.mjs"), 'import fs from "node:fs";\nfs.readFileSync("src/major_runnable.mjs", "utf8");\nconsole.log("  ok   g1");\nprocess.exit(0);\n');
  fs.writeFileSync(path.join(areaLab.lab, "tests", "g2.mjs"), 'import fs from "node:fs";\nfs.readFileSync("src/major_runnable.mjs", "utf8");\nconsole.log("  ok   g2");\nprocess.exit(0);\n');
  const areaRunMajor = run(areaLab, ["area", "HEAD"], null, {
    ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock"),
  });

  /* Neither fails closed: a mapping's size never turns a merge into the whole run. */
  check(areaRunWalled.out.indexOf("fail-closed to whole chain") < 0 && areaRunMajor.out.indexOf("fail-closed to whole chain") < 0
      && areaRunMajor.out.indexOf("> node tests/g1.mjs") >= 0 && areaRunMajor.out.indexOf("> node tests/g2.mjs") >= 0,
    "16e2 neither a file mapped mostly to walled gates nor one mapped to most runnable gates fails closed; the latter runs its two: walled="
    + (areaRunWalled.out.indexOf("fail-closed to whole chain") < 0) + " major=" + (areaRunMajor.out.indexOf("fail-closed to whole chain") < 0));

  fs.unlinkSync(path.join(areaLab.lab, "src", "walled.mjs"));
  fs.unlinkSync(path.join(areaLab.lab, "src", "major_runnable.mjs"));
  spawnSync("git", ["reset", "--hard", "HEAD~1"], { cwd: areaLab.lab });
  spawnSync("git", ["clean", "-fd"], { cwd: areaLab.lab });
  fs.writeFileSync(path.join(areaLab.lab, "tests", "g1.mjs"), 'console.log("  ok   g1");\nprocess.exit(0);\n');
  fs.writeFileSync(path.join(areaLab.lab, "tests", "g2.mjs"), 'console.log("  ok   g2");\nprocess.exit(0);\n');

  /* Studio's product core is the thirteen named below: an unmapped product file runs them and the
     floor, its gap recorded, and does not fail closed. A core file the lab carries is in the run; the list itself is held. */
  const CORE_NAMED = ["publish", "import", "card-life", "card-verbs", "review", "acceptance", "team-join", "catalog-sig",
    "studio-key", "sellable", "licence-handling", "shell-guards", "installer-writes"].map(n => "tests/" + n + ".mjs");
  fs.writeFileSync(path.join(areaLab.lab, "src", "gap.mjs"), "export const gap = 1;\n");
  fs.writeFileSync(path.join(areaLab.lab, "tests", "publish.mjs"), "console.log('  ok   publish');\nprocess.exit(0);\n");
  const areaRunGap = run(areaLab, ["area", "HEAD"], null, {
    ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock"),
  });
  const coreHeld = Array.isArray(gr.PRODUCT_CORE) && gr.PRODUCT_CORE.map(c => c.file).join(",") === CORE_NAMED.join(",")
    && gr.PRODUCT_CORE.every(c => c.cmd === "node " + c.file && (!c.args || !c.args.length));
  check(areaRunGap.out.indexOf("gates-for gap") >= 0 && areaRunGap.out.indexOf("adding product core") >= 0
    && areaRunGap.out.indexOf("fail-closed to whole chain") < 0 && areaRunGap.out.indexOf("> node tests/publish.mjs") >= 0
    && areaRunGap.out.indexOf("> node tests/ipc-coerce.mjs") >= 0 && coreHeld,
    "16f an unmapped product file runs the named product core and the floor, records a gates-for gap, and does not fail closed: "
    + areaRunGap.out.trim().split(/\r?\n/).filter(l => /gap|product core|fail-closed|^> node tests\/(publish|ipc-coerce)/i.test(l)).join(" | ")
    + "; core " + (coreHeld ? "the thirteen named" : JSON.stringify((gr.PRODUCT_CORE || []).map(c => c.file))));
  fs.unlinkSync(path.join(areaLab.lab, "src", "gap.mjs"));
  fs.unlinkSync(path.join(areaLab.lab, "tests", "publish.mjs"));

  fs.writeFileSync(path.join(areaLab.lab, "relay", "core.cjs"), "module.exports = { mapped: true };\n");
  fs.writeFileSync(path.join(areaLab.lab, "tests", "g1.mjs"), 'import "../relay/core.cjs";\nconsole.log("  ok   g1");\nprocess.exit(0);\n');
  const areaRunRelayMapped = run(areaLab, ["area", "HEAD"], null, {
    ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock"),
  });
  check(areaRunRelayMapped.out.indexOf("tests/g1.mjs") >= 0 && areaRunRelayMapped.out.indexOf("adding relay core") < 0,
    "16g a mapped relay file runs every leg in one pass without plants, not the relay core: "
    + areaRunRelayMapped.out.trim().split(/\r?\n/).filter(l => /g1|relay core/i.test(l)).join(" | "));
  fs.writeFileSync(path.join(areaLab.lab, "relay", "core.cjs"), "module.exports = {};\n");
  fs.writeFileSync(path.join(areaLab.lab, "tests", "g1.mjs"), 'console.log("  ok   g1");\nprocess.exit(0);\n');

  const areaRunFloor = run(areaLab, ["area", "HEAD", "--dry-run"], null, {
    ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock"),
  });
  check(areaRunFloor.out.indexOf("tests/ipc-coerce.mjs") >= 0 && areaRunFloor.out.indexOf("tests/leak-hunt.mjs") >= 0 && areaRunFloor.out.indexOf("tests/no-model.mjs") >= 0,
    "16h floor legs run at every merge whatever gates-for names: "
    + areaRunFloor.out.trim().split(/\r?\n/).filter(l => /ipc-coerce|leak-hunt|no-model|fail-closed|gate(s) to run/i.test(l)).join(" | "));

  /* Rule 1 as amended: a diff confined to the gate tools selects their own legs and the floor from gates-for itself;
     one that mixes a gate tool with any other file still fails closed. */
  /* The legs above leave edits in the lab; they are committed first, so the diff is the gate tool's alone. */
  spawnSync("git", ["add", "."], { cwd: areaLab.lab });
  spawnSync("git", ["commit", "-q", "-m", "before 16j"], { cwd: areaLab.lab });
  const labTool = path.join(areaLab.lab, "tools", "gate-run.mjs");
  const labToolBytes = fs.readFileSync(labTool, "utf8");
  fs.appendFileSync(labTool, "// touched by leg 16j\n");
  fs.writeFileSync(path.join(areaLab.lab, "tests/gate-run.mjs"), "console.log('  ok   own');\nprocess.exit(0);\n");
  const areaToolsOnly = run(areaLab, ["area", "HEAD", "--dry-run"], null, { ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock") });
  fs.writeFileSync(path.join(areaLab.lab, "src", "mixed.mjs"), "export const mixed = 1;\n");
  const areaToolsMixed = run(areaLab, ["area", "HEAD", "--dry-run"], null, { ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock") });
  fs.unlinkSync(path.join(areaLab.lab, "src", "mixed.mjs"));
  fs.unlinkSync(path.join(areaLab.lab, "tests/gate-run.mjs"));
  fs.writeFileSync(labTool, labToolBytes);
  check(areaToolsOnly.out.indexOf("fail-closed") < 0 && areaToolsOnly.out.indexOf("confined to the gate tools") >= 0
    && areaToolsOnly.out.indexOf("node tests/gate-run.mjs") >= 0 && areaToolsOnly.out.indexOf("tests/ipc-coerce.mjs") >= 0
    && areaToolsOnly.out.indexOf("tests/g1.mjs") < 0
    && areaToolsMixed.out.indexOf("fail-closed to whole chain: change in shared code tools/gate-run.mjs") >= 0,
    "16j a diff confined to the gate tools runs their own legs and the floor, and one mixing them with another file fails closed: "
    + areaToolsOnly.out.trim().split(/\r?\n/).filter(l => /fail-closed|confined|own legs|gate\(s\) to run/i.test(l)).join(" | ")
    + " || mixed: " + areaToolsMixed.out.trim().split(/\r?\n/).filter(l => /fail-closed/i.test(l)).join(" | "));

  /* A window gate gates-for names is left out of the area run and named, never run whole (the window wall). */
  fs.writeFileSync(path.join(areaLab.lab, "tests", "win.mjs"), 'import "../src/winread.mjs";\nE.windowWall("tests/win.mjs");\nconsole.log("  ok   win");\n');
  fs.writeFileSync(path.join(areaLab.lab, "src", "winread.mjs"), "export const w = 1;\n");
  const winPkg = JSON.parse(fs.readFileSync(path.join(areaLab.lab, "package.json"), "utf8"));
  winPkg.scripts.win = "node tests/win.mjs";
  fs.writeFileSync(path.join(areaLab.lab, "package.json"), JSON.stringify(winPkg, null, 2) + "\n");
  spawnSync("git", ["add", "."], { cwd: areaLab.lab });
  spawnSync("git", ["commit", "-q", "-m", "a window gate"], { cwd: areaLab.lab });
  fs.writeFileSync(path.join(areaLab.lab, "src", "winread.mjs"), "export const w = 2;\n");
  const areaWindow = run(areaLab, ["area", "HEAD", "--dry-run"], null, { ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock") });
  const winChains = path.join(areaLab.runs, "chains-16k.jsonl");
  const areaWindowRun = run(areaLab, ["area", "HEAD"], null, { ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock"), ETIUDA_CHAINS_PATH: winChains });
  let winLine = null;
  try { winLine = JSON.parse(fs.readFileSync(winChains, "utf8").trim().split(/\r?\n/).pop()); } catch (e) {}
  fs.writeFileSync(path.join(areaLab.lab, "src", "winread.mjs"), "export const w = 1;\n");
  check(areaWindow.out.indexOf("window gate tests/win.mjs left out") >= 0 && areaWindow.out.indexOf("  node tests/win.mjs") < 0
    && !!winLine && Array.isArray(winLine.walled) && winLine.walled.length === 1 && winLine.walled[0] === "tests/win.mjs"
    && areaWindowRun.out.indexOf("REFUSED") < 0,
    "16k a window gate gates-for names for the diff is left out of the area run, named, and recorded as walled in its chains line: "
    + areaWindow.out.trim().split(/\r?\n/).filter(l => /win|gate\(s\) to run/i.test(l)).join(" | ")
    + " || walled " + JSON.stringify(winLine && winLine.walled));

  /* A window gate whose header names a node arm has that arm run by the area run, alone and with no window, while the rest of
     the file stays walled; the plain window gate beside it is still left out whole (cursor 1c, red unseen on main for four days). */
  fs.writeFileSync(path.join(areaLab.lab, "tests", "winarm.mjs"), '/* A lab window gate with a node half.\n * gate-node-arm: --half\n */\n'
    + 'import "../src/armread.mjs";\nif (process.argv.includes("--half")) { console.log("  ok   arm half"); process.exit(0); }\nE.windowWall("tests/winarm.mjs");\n');
  fs.writeFileSync(path.join(areaLab.lab, "src", "armread.mjs"), "export const a = 1;\n");
  const armPkg = JSON.parse(fs.readFileSync(path.join(areaLab.lab, "package.json"), "utf8"));
  armPkg.scripts.winarm = "node tests/winarm.mjs";
  fs.writeFileSync(path.join(areaLab.lab, "package.json"), JSON.stringify(armPkg, null, 2) + "\n");
  spawnSync("git", ["add", "."], { cwd: areaLab.lab });
  spawnSync("git", ["commit", "-q", "-m", "a window gate with a node arm"], { cwd: areaLab.lab });
  fs.writeFileSync(path.join(areaLab.lab, "src", "armread.mjs"), "export const a = 2;\n");
  fs.writeFileSync(path.join(areaLab.lab, "src", "winread.mjs"), "export const w = 2;\n");
  const armChains = path.join(areaLab.runs, "chains-16k2.jsonl");
  const areaArm = run(areaLab, ["area", "HEAD"], null, { ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock"), ETIUDA_CHAINS_PATH: armChains });
  let armLine = null;
  try { armLine = JSON.parse(fs.readFileSync(armChains, "utf8").trim().split(/\r?\n/).pop()); } catch (e) {}
  fs.writeFileSync(path.join(areaLab.lab, "src", "armread.mjs"), "export const a = 1;\n");
  fs.writeFileSync(path.join(areaLab.lab, "src", "winread.mjs"), "export const w = 1;\n");
  check(areaArm.out.indexOf("window gate tests/winarm.mjs runs its node arm alone: node tests/winarm.mjs --half") >= 0
    && areaArm.out.indexOf("ok   arm half") >= 0 && areaArm.out.indexOf("window gate tests/win.mjs left out") >= 0
    && areaArm.out.indexOf("node tests/win.mjs\n") < 0 && areaArm.out.indexOf("REFUSED") < 0 && areaArm.exit === 0
    && !!armLine && Array.isArray(armLine.walled) && armLine.walled.indexOf("tests/winarm.mjs") >= 0,
    "16k2 a window gate naming a node arm in its header has the arm run alone by the area run, the plain window gate beside it left out: "
    + areaArm.out.trim().split(/\r?\n/).filter(l => /win|arm|gate\(s\) to run/i.test(l)).join(" | ") + " || exit " + areaArm.exit
    + " || walled " + JSON.stringify(armLine && armLine.walled));

  /* No FLOOR entry is one the window wall refuses: a file gates-for classes window is named by a node arm, and that arm,
     run here with the window word unset, exits 0 without the wall's marker. */
  const gfFloor = await import("../tools/gates-for.mjs");
  const floorBad = [];
  for (const f of gr.FLOOR || []) {
    const kind = typeof gfFloor.windowKind === "function" ? gfFloor.windowKind(path.join(ROOT, f.file)) : "unknown";
    if (kind === "node") continue;
    if (!f.args || !f.args.length) { floorBad.push(f.file + " (" + kind + ", whole file)"); continue; }
    const armEnv = Object.assign({}, process.env);
    for (const k of Object.keys(armEnv)) if (k.toUpperCase() === "ETIUDA_" + "WINDOWS") delete armEnv[k];
    const arm = spawnSync(process.execPath, [path.join(ROOT, f.file), ...f.args], { cwd: ROOT, encoding: "utf8", env: armEnv, timeout: 120000 });
    const said = String(arm.stdout || "") + String(arm.stderr || "");
    if (arm.status !== 0 || /#refused/.test(said)) floorBad.push(f.cmd + " (exit " + arm.status + (/#refused/.test(said) ? ", refused" : "") + ")");
  }
  check(Array.isArray(gr.FLOOR) && gr.FLOOR.length > 0 && floorBad.length === 0,
    "16l no FLOOR entry is one the window wall refuses: " + (floorBad.length ? floorBad.join("; ") : (gr.FLOOR || []).length + " entries, each node or a node arm that ran"));

  /* Every merge runs every FLOOR entry, a fail-closed one included: the whole chain is
     package.json's test script, which need not hold a floor file. A plan for a change to package.json, which is SHARED, fails
     closed; each FLOOR entry must be among its steps, by its own command or by its file run whole. */
  const closedPkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  /* package-lock.json, on SHARED in both trees, fails closed whatever the diff; package.json does not
     (an edit that only adds or removes script entries is selected), so a branch adding a test to the chain does not read 16m red. Its
     own selection is 16r to 16u's (by ruling). */
  const CLOSED_FILE = "package-lock.json";
  const closedOnShared = (gfFloor.SHARED || []).includes(CLOSED_FILE); /* plant:c16m-shared */
  const closedPlan = await gr.planAreaRun(ROOT, [CLOSED_FILE], closedPkg);
  const closedMissing = (gr.FLOOR || []).filter(f => !(closedPlan.steps || []).some(s => s.cmd === f.cmd
    || (s.file === f.file && !(s.args || []).length))).map(f => f.cmd);
  /* The release profile, nightly included, runs every FLOOR entry too, and every FLOOR
     file exists, since withFloor passes over a missing one in silence. */
  const relSteps = typeof gr.profileSteps === "function" ? gr.profileSteps(ROOT, closedPkg) : [];
  const relMissing = (gr.FLOOR || []).filter(f => !relSteps.some(s => s.cmd === f.cmd
    || (s.file === f.file && !(s.args || []).length))).map(f => f.cmd);
  const floorAbsent = (gr.FLOOR || []).filter(f => !fs.existsSync(path.join(ROOT, f.file))).map(f => f.file);
  check(relSteps.length > 0 && relMissing.length === 0 && floorAbsent.length === 0,
    "16n the release profile runs every FLOOR entry and every FLOOR file exists: "
    + (relMissing.length ? "release misses " + relMissing.join("; ") : (gr.FLOOR || []).length + " entries among " + relSteps.length + " release steps")
    + (floorAbsent.length ? "; absent " + floorAbsent.join(", ") : "; all present"));

  /* The release profile runs every window leg once, and the nightly, which runs unattended, none it did not run before. */
  const winCmds = String((closedPkg.scripts || {}).windows || "").split("&&").map(s => s.trim()).filter(Boolean);
  const relAll = typeof gr.profileSteps === "function" ? gr.profileSteps(ROOT, closedPkg, true) : [];
  const winOff = winCmds.filter(c => relAll.filter(s => s.cmd === c).length !== 1);
  check(winCmds.length > 0 && winOff.length === 0 && relAll.length === relSteps.length + winCmds.filter(c => !relSteps.some(s => s.cmd === c)).length,
    "16n2 the release profile runs every window leg once and the nightly gains none: " + winCmds.length + " window legs, " + relAll.length
    + " release steps, " + relSteps.length + " nightly" + (winOff.length ? "; not once: " + winOff.join("; ") : ""));

  /* And not by luck: a chain holding no floor file at all gets every entry from withFloor, before plant-compare. */
  const bare = typeof gr.withFloor === "function" ? gr.withFloor(ROOT, [{ cmd: "node tests/plant-compare.mjs", file: "tests/plant-compare.mjs", args: [] }]) : [];
  const bareMissing = (gr.FLOOR || []).filter(f => !bare.some(s => s.cmd === f.cmd)).map(f => f.cmd);
  if (!bare.length || bare[bare.length - 1].file !== "tests/plant-compare.mjs") bareMissing.push("plant-compare not last");
  check(closedOnShared && closedPlan.failClosed === true && (gr.FLOOR || []).length > 0 && closedMissing.length === 0 && bareMissing.length === 0,
    "16m a fail-closed plan runs every FLOOR entry: " + CLOSED_FILE + (closedOnShared ? " on SHARED, " : " NOT on SHARED, ") + (closedPlan.failClosed ? "fail-closed, " : "NOT fail-closed, ")
    + (closedMissing.length ? "missing " + closedMissing.join("; ") : (gr.FLOOR || []).length + " entries among " + (closedPlan.steps || []).length + " steps")
    + (bareMissing.length ? "; a bare chain misses " + bareMissing.join("; ") : "; a bare chain gets all " + (gr.FLOOR || []).length));

  /* A test file new against the merge's base that starts more than five child processes turns the area run red, its count
     stated (rule 11; tools/child-cap.mjs counts statically). Planted: a six-child file, in a lab of its own. */
  const capLab = makeLab("cap", { g1: prints(1, 0, "process.exit(0);") }, { git: true, gatesFor: true });
  const capSrc = path.join(ROOT, "tools", "child-cap.mjs");
  if (fs.existsSync(capSrc)) fs.copyFileSync(capSrc, path.join(capLab.lab, "tools", "child-cap.mjs"));
  spawnSync("git", ["add", "."], { cwd: capLab.lab });
  spawnSync("git", ["commit", "-q", "-m", "initial"], { cwd: capLab.lab });
  const six = Array.from({ length: 6 }, (_, i) => '  cp.' + 'spawn' + 'Sync("node", ["-v"]); // ' + i).join("\n");
  fs.writeFileSync(path.join(capLab.lab, "tests", "six.mjs"), 'import * as cp from "node:child_process";\nfunction never() {\n'
    + six + '\n}\nconsole.log("  ok   six");\n');
  spawnSync("git", ["add", "."], { cwd: capLab.lab });
  spawnSync("git", ["commit", "-q", "-m", "a six-child test file"], { cwd: capLab.lab });
  const capRun = run(capLab, ["area", "HEAD~1"], null, { ETIUDA_LOCK_PATH: path.join(capLab.root, "machine.lock") });
  const capStep = typeof gr.childCapStep === "function" ? gr.childCapStep(ROOT, "origin/main...HEAD") : null;
  check(capRun.exit !== 0 && /FAIL child-cap tests\/six\.mjs starts 6 child processes/.test(capRun.out)
    && !!capStep && capStep.cmd === "node tools/child-cap.mjs origin/main",
    "16o a test file new against the base that starts six child processes turns the area run red, its count stated: exit "
    + capRun.exit + " | " + capRun.out.trim().split(/\r?\n/).filter(l => /child-cap/.test(l)).join(" | ")
    + " | step " + (capStep ? capStep.cmd : "none"));

  /* What the cap counts as a child's start, shape by shape (method
     definitions and the calls on a leg's own fake object were counted as starts). Two shapes are not a start; everything else,
     a receiver the tool cannot place among it, still counts, so the cap cannot be slipped by a new way of writing a call. */
  {
    const cap = await import("../tools/child-cap.mjs");
    const shapes = [["a member call on the file's own literal object","const fake = {};\nfake.spawnSync('x');\nfake.execFileSync('y');\n",0],["a method's definition","const standIn = {\n  execFileSync(file, args, options) {\n    return 1;\n  },\n  spawn(file, args) {\n    return 2;\n  },\n  exec(cmd, options, cb) {\n    return 3;\n  },\n};\n",0],["a member call on a binding by dynamic import","const cp = await import(\"node:child_process\");\ncp.spawnSync('x');\n",1],["a member call on a receiver the tool cannot place","function run(thing) {\n  return thing.spawnSync('x');\n}\n",1],["a member call on an alias of a binding","import cp from \"node:child_process\";\nconst run = cp;\nrun.execFileSync('x');\n",1],["a call whose argument holds a parenthesis in a string, before a block","import { spawnSync } from \"node:child_process\";\nif (spawnSync(\"node\", [\"(\"]).status) {\n  console.log(1);\n}\n",1],["a member call on a literal that keeps child_process's own functions","import cp from \"node:child_process\";\nconst saved = { execFileSync: cp.execFileSync };\nsaved.execFileSync('x');\n",1],["a bare call, twice","import { spawn, execFileSync } from \"node:child_process\";\nspawn('a'); execFileSync('b');\n",2]];
    const got = shapes.map(([name, src, want]) => [name, cap.findChildCalls(src).length, want]);
    check(got.every(([, n, want]) => n === want),
      "16o2 the cap counts a child's start and nothing else: a call on the file's own literal object and a method's definition are none;"
      + " a binding by dynamic import, an alias, a receiver it cannot place, a literal keeping the module's functions and a bare call each count: "
      + got.map(([name, n, want]) => name + " " + n + (n === want ? "" : " (wanted " + want + ")")).join("; "));
  }

  /* The runner never schedules itself. gates-for names tools/gate-run.mjs as a gate (an npm script runs it, and its lists
     name relay legs), and an area run that called it bare refused with 78. */
  const selfPkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
  const selfPlan = await gr.planAreaRun(ROOT, ["tests/relay-studio.mjs"], selfPkg, "origin/main");
  check(!selfPlan.failClosed && selfPlan.steps.length > 0 && !selfPlan.steps.some(s => s.file === "tools/gate-run.mjs"),
    "16p an area run never schedules the gate runner itself: for tests/relay-studio.mjs it runs "
    + selfPlan.steps.map(s => s.file).join(", "));

  /* For every file the npm test chain names, that file alone schedules steps in any script chain the run uses
     (test, split-guard, hook-coverage), GATE_TOOLS, NIGHTLY_LEGS, the bracket and the floor, and refuses tools/gate-run.mjs and any
     window-classed file.
     Static: planAreaRun starts nothing. Removing the runner's guard names tools/gate-run.mjs. */
  const chainFiles = String(selfPkg.scripts && selfPkg.scripts.test || "").split("&&").map(s => {
    const m = /^\s*node\s+(\S+)/.exec(s.trim());
    return m ? m[1].replace(/\\/g, "/") : "";
  }).filter(Boolean);
  const usedChains = ["test", "split-guard", "hook-coverage"].filter(name => selfPkg.scripts && selfPkg.scripts[name]);
  const chainScriptFiles = [];
  for (const name of usedChains) {
    const parts = String(selfPkg.scripts[name] || "").split("&&");
    for (const p of parts) {
      const m = /^\s*node\s+(\S+)/.exec(p.trim());
      if (m) chainScriptFiles.push(m[1].replace(/\\/g, "/"));
    }
  }
  const floorCmds = new Set((gr.FLOOR || []).map(f => f.cmd));
  const chainAllow = new Set([
    ...chainScriptFiles,
    ...(gfFloor.GATE_TOOLS || []).map(f => f.replace(/\\/g, "/")),
    ...(gr.NIGHTLY_LEGS || []).map(n => String(n.file || "").replace(/\\/g, "/")),
    "tests/plant-hold.mjs", "tests/plant-compare.mjs", "tools/child-cap.mjs",
    ...(gr.FLOOR || []).map(f => String(f.file || "").replace(/\\/g, "/")),
  ]);
  chainAllow.delete("tools/gate-run.mjs");
  const chainOutside = [];
  for (const file of chainFiles) {
    const one = await gr.planAreaRun(ROOT, [file], selfPkg);
    for (const s of one.steps || []) {
      const rel = String(s.file || "").replace(/\\/g, "/");
      const isFloor = floorCmds.has(s.cmd);
      /* A walled gate's declared node arm (16k2) runs with no window, as a floor arm does: allowed, with exactly its header's arguments. */
      const arm = typeof gfFloor.nodeArmOf === "function" ? gfFloor.nodeArmOf(path.join(ROOT, rel)) : null;
      const isArm = !!arm && s.note === "the walled gate's node arm" && JSON.stringify(s.args) === JSON.stringify(arm);
      if (isArm) continue;
      const isWin = typeof gfFloor.windowKind === "function" && gfFloor.windowKind(path.join(ROOT, rel)) === "window" && !isFloor;
      if (rel === "tools/gate-run.mjs" || isWin || !chainAllow.has(rel)) {
        chainOutside.push(file + " -> " + rel + (isWin ? " (window)" : ""));
      }
    }
  }
  check(chainFiles.length > 0 && chainOutside.length === 0,
    "16q a chain file's plan holds only the chain, the bracket and the floor: "
    + (chainOutside.length ? chainOutside.slice(0, 6).join("; ") : chainFiles.length + " files"));

  /* A package.json edit confined to whole node entries selects those files and chain-split. Anything else fails closed. */
  const pkgLab = makeLab("script-chain", {}, { git: true });
  const readPkg = [
    'import fs from "node:fs";',
    'import path from "node:path";',
    'import { fileURLToPath } from "node:url";',
    'const HERE = path.dirname(fileURLToPath(import.meta.url));',
    'const ROOT = path.resolve(HERE, "..");',
    'fs.readFileSync(path.join(ROOT, "package.json"), "utf8");',
    'console.log("  ok   read");',
    "",
  ].join("\n");
  fs.writeFileSync(path.join(pkgLab.lab, "tests", "a.mjs"), readPkg);
  fs.writeFileSync(path.join(pkgLab.lab, "tests", "chain-split.mjs"), readPkg);
  fs.writeFileSync(path.join(pkgLab.lab, "tests", "keep.mjs"), readPkg);
  fs.writeFileSync(path.join(pkgLab.lab, "tests", "x.mjs"), readPkg);
  fs.writeFileSync(path.join(pkgLab.lab, "tests", "win.mjs"), readPkg + "function wall(){ windowWall(); }\n");
  const basePkgObj = {
    name: "lab", version: "0.0.1",
    scripts: { test: "node tests/a.mjs && node tests/chain-split.mjs", windows: "node tests/keep.mjs" },
  };
  const writePkg = (obj) => fs.writeFileSync(path.join(pkgLab.lab, "package.json"), JSON.stringify(obj, null, 2) + "\n");
  writePkg(basePkgObj);
  for (const args of [
    ["config", "user.email", "lab@example.invalid"],
    ["config", "user.name", "lab"],
    ["config", "commit.gpgsign", "false"],
    ["add", "."],
    ["commit", "-q", "-m", "base"],
  ]) {
    const r = spawnSync("git", args, { cwd: pkgLab.lab, encoding: "utf8" });
    if (r.status !== 0) throw new Error("lab git " + args.join(" ") + ": " + (r.stderr || r.error));
  }
  const baseText = fs.readFileSync(path.join(pkgLab.lab, "package.json"), "utf8");
  const editOf = typeof gr.scriptChainEdit === "function" ? (a, b) => gr.scriptChainEdit(a, b) : () => null;
  const addedObj = JSON.parse(baseText);
  addedObj.scripts.test += " && node tests/x.mjs";
  writePkg(addedObj);
  const addedPlan = await gr.planAreaRun(pkgLab.lab, ["package.json"], JSON.parse(fs.readFileSync(path.join(pkgLab.lab, "package.json"), "utf8")), "HEAD");
  const addedSet = new Set((addedPlan.steps || []).map(s => s.file));
  const removedEdit = editOf(fs.readFileSync(path.join(pkgLab.lab, "package.json"), "utf8"), baseText);
  check(addedPlan.failClosed === false && addedSet.has("tests/x.mjs") && addedSet.has("tests/chain-split.mjs")
    && removedEdit && removedEdit.confined === true && removedEdit.removed.some(e => e.file === "tests/x.mjs") && removedEdit.added.length === 0,
    "16r one entry added to test selects that file and chain-split: failClosed=" + addedPlan.failClosed
    + " steps=" + [...addedSet].join(","));

  const bumpObj = JSON.parse(baseText);
  bumpObj.version = "0.0.2";
  writePkg(bumpObj);
  const bumpText = fs.readFileSync(path.join(pkgLab.lab, "package.json"), "utf8");
  const bumpPlan = await gr.planAreaRun(pkgLab.lab, ["package.json"], JSON.parse(bumpText), "HEAD");
  const bumpEdit = editOf(baseText, bumpText);
  const reordered = JSON.parse(baseText);
  reordered.scripts = { windows: reordered.scripts.windows, test: reordered.scripts.test };
  const reorderEdit = editOf(baseText, JSON.stringify(reordered, null, 2) + "\n");
  const extra = JSON.parse(baseText);
  extra.scripts = Object.assign({ lint: "node tests/a.mjs" }, extra.scripts);
  const extraEdit = editOf(baseText, JSON.stringify(extra, null, 2) + "\n");
  check(bumpPlan.failClosed === true && bumpEdit && bumpEdit.confined === false
    && reorderEdit && reorderEdit.confined === false && extraEdit && extraEdit.confined === false,
    "16s a version bump, a reordered script or a new script fails closed: plan=" + bumpPlan.failClosed
    + " bump=" + (bumpEdit && bumpEdit.confined) + " reorder=" + (reorderEdit && reorderEdit.confined)
    + " new=" + (extraEdit && extraEdit.confined) + " " + (bumpEdit && bumpEdit.reason));

  const argObj = JSON.parse(baseText);
  argObj.scripts.test = "node tests/a.mjs --compare && node tests/chain-split.mjs";
  writePkg(argObj);
  const argText = fs.readFileSync(path.join(pkgLab.lab, "package.json"), "utf8");
  const argPlan = await gr.planAreaRun(pkgLab.lab, ["package.json"], JSON.parse(argText), "HEAD");
  const argEdit = editOf(baseText, argText);
  check(argPlan.failClosed === true && argEdit && argEdit.confined === false,
    "16t a changed argument fails closed: plan=" + argPlan.failClosed + " confined=" + (argEdit && argEdit.confined)
    + " " + (argEdit && argEdit.reason));

  const winObj = JSON.parse(baseText);
  winObj.scripts.windows = "node tests/keep.mjs && node tests/win.mjs";
  writePkg(winObj);
  const winPlan = await gr.planAreaRun(pkgLab.lab, ["package.json"], JSON.parse(fs.readFileSync(path.join(pkgLab.lab, "package.json"), "utf8")), "HEAD");
  const winSet = new Set((winPlan.steps || []).map(s => s.file));
  check(winPlan.failClosed === false && (winPlan.walled || []).includes("tests/win.mjs") && !winSet.has("tests/win.mjs"),
    "16u an entry added to windows selects no window leg: failClosed=" + winPlan.failClosed
    + " walled=" + (winPlan.walled || []).join(",") + " stepped=" + [...winSet].filter(f => f.indexOf("win") >= 0).join(","));

  const doorPlan = await gr.planAreaRun(ROOT, ["tests/gate-run.mjs"], selfPkg);
  check((doorPlan.steps || []).some(s => s.file === "tests/launch-door.mjs"),
    "16v a diff to tests/gate-run.mjs selects launch-door: "
    + (doorPlan.steps || []).map(s => s.file).join(", "));

  const shellPlan = await gr.planAreaRun(ROOT, ["shell/main.js"], selfPkg);
  const shellRelay = (shellPlan.steps || []).filter(s => String(s.file || "").replace(/\\/g, "/") === "tests/relay-studio.mjs");
  const shellOnly = shellRelay.length === 1 ? String((shellRelay[0].env || {}).RELAY_STUDIO_ONLY || "").split(",").filter(Boolean) : [];
  check(!shellPlan.failClosed && shellRelay.length === 1
      && shellOnly.includes("rs926a") && !shellOnly.includes("rs2")
      && !shellOnly.includes("rs10t") && !shellOnly.includes("rs911") && !shellOnly.includes("h2e")
      && shellOnly.includes("rsho_e1"),
    "16w a shell/main.js diff runs one relay-studio pass of the parts that read it, without rs2, rs10t, rs911 or h2e, and with the rsho_e1 alias: "
    + shellRelay.length + " step(s), " + shellOnly.length + " part(s)");

  const areaChainsPath = path.join(areaLab.runs, "chains.jsonl");
  const currentTreeSha = (run(areaLab, ["test", "--dry-run"]).out.match(/tree ([0-9a-f]{16})/i) || [])[1] || "dummy-tree";
  fs.writeFileSync(areaChainsPath, JSON.stringify({
    gate: "area",
    tree: areaLab.lab,
    head: "HEAD",
    treeSha: currentTreeSha,
    start: "2026-10-27T22:00:00.000Z",
    end: "2026-10-27T22:01:00.000Z",
    counts: { ok: 5, fail: 0, exitCode: 0 },
    reds: [],
    ran: [
      "tests/plant-hold.mjs",
      "tests/g1.mjs",
      "tests/g2.mjs",
      "tests/ipc-coerce.mjs",
      "tests/leak-hunt.mjs",
      "tests/no-model.mjs",
      "tests/plant-compare.mjs",
    ],
  }) + "\n", "utf8");
  const areaRunReuse = run(areaLab, ["area", "HEAD"], null, {
    ETIUDA_CHAINS_PATH: areaChainsPath,
    ETIUDA_LOCK_PATH: path.join(areaLab.root, "machine.lock"),
  });
  check(areaRunReuse.out.indexOf("equals recorded green tree") >= 0 && areaRunReuse.exit === 0
    && areaRunReuse.out.indexOf("rerunning nothing") >= 0,
    "16i when the merge commit tree equals a recorded green tree the area run reruns nothing: "
    + areaRunReuse.out.trim().split(/\r?\n/).filter(l => /equals recorded/i.test(l)).join(" | "));

  /* ---- 17. PLANTS OUT OF MERGES (rule 2) -------------------------------------------------- */
  const plantLab = makeLab("plants", {
    plantleg: [
      'const off = process.env.ETIUDA_PLANTS === "off";',
      'let asserted = 0, skipped = 0;',
      'asserted++; console.log("  ok   base leg");',
      'if (!off) { asserted++; console.log("  ok   planted leg"); } else { skipped++; console.log("  SKIP  planted leg"); }',
      'console.log("#counts checks=" + asserted + " skipped=" + skipped + " expected=2");',
      'const ok = asserted + skipped === 2;',
      'process.exit(ok ? 0 : 78);',
    ].join("\n"),
  });
  const plantRunOn = run(plantLab, ["plantleg"], null, { ETIUDA_PLANTS: "on" });
  const plantRunOff = run(plantLab, ["plantleg"], null, { ETIUDA_PLANTS: "off" });
  check(plantRunOn.exit === 0 && plantRunOn.byGate["tests-plantleg"].counts.ok === 2
    && plantRunOff.exit === 0 && plantRunOff.byGate["tests-plantleg"].counts.ok === 1
    && plantRunOff.byGate["tests-plantleg"].counts.skipped === 1,
    "17a ETIUDA_PLANTS=off causes a planting leg to skip its planted half and report skipped in counts: "
    + "on=" + JSON.stringify(plantRunOn.byGate["tests-plantleg"].counts)
    + " off=" + JSON.stringify(plantRunOff.byGate["tests-plantleg"].counts));

  const brokenPlantLab = makeLab("plants-broken", {
    brokenleg: [
      'const off = process.env.ETIUDA_PLANTS === "off";',
      'let asserted = 0, skipped = 0;',
      'asserted++; console.log("  ok   base leg");',
      'console.log("#counts checks=" + asserted + " skipped=" + skipped + " expected=2");',
      'const ok = asserted + skipped === 2;',
      'process.exit(ok ? 0 : 78);',
    ].join("\n"),
  });
  const brokenRun = run(brokenPlantLab, ["brokenleg"], null, { ETIUDA_PLANTS: "off" });
  check(brokenRun.exit === 78,
    "17b the expected floor still refuses if a leg is missing rather than skipped: exit " + brokenRun.exit);

  /* Studio's planting files: relay-studio (its PLANTS table) and relay-e2e (its plants phase) honour ETIUDA_PLANTS=off and
     count what they skip. Each is run on one leg or one scenario, so the leg stays seconds long. */
  const rsOff = spawnSync(process.execPath, [path.join(ROOT, "tests", "relay-studio.mjs")], { cwd: ROOT, encoding: "utf8",
    env: Object.assign({}, process.env, { ETIUDA_PLANTS: "off", RELAY_STUDIO_ONLY: "rs2" }) });
  const rsCounts = /^#counts\s+([^\r\n]+)/m.exec(rsOff.stdout || "");
  check(rsOff.status === 0 && !!rsCounts && /skipped=[1-9]\d*/.test(rsCounts[1]),
    "17c ETIUDA_PLANTS=off on tests/relay-studio.mjs skips and counts its plants: exit " + rsOff.status + ", " + (rsCounts ? rsCounts[1] : "no counts line"));

  const e2eOff = spawnSync(process.execPath, [path.join(ROOT, "tests", "relay-e2e.mjs")], { cwd: ROOT, encoding: "utf8",
    env: Object.assign({}, process.env, { ETIUDA_PLANTS: "off", RELAY_E2E_ONLY: "devices" }) });
  const e2eCounts = /^#counts\s+([^\r\n]+)/m.exec(e2eOff.stdout || "");
  check(e2eOff.status === 0 && !!e2eCounts && /skipped=[1-9]\d*/.test(e2eCounts[1]),
    "17d ETIUDA_PLANTS=off on tests/relay-e2e.mjs skips and counts its plants: exit " + e2eOff.status + ", " + (e2eCounts ? e2eCounts[1] : "no counts line"));

  /* ---- 18. THE HYGIENE LEGS WARN IN THE RELEASE PROFILE (see hygieneLegs) --------------------- */
  hygieneLegs();

  /* ---- 18 (e to h). A TEST-ONLY DIFF RERUNS ONLY THE CHANGED TESTS (see inheritLegs) ----------- */
  inheritLegs();

  /* ---- 19. EVERY RUN NAMES A TOUCH (part 4, no-real-profile brief) ------------------------ */
  realProfileTouchLegs();

  /* ---- 20. ONE TEST FILE BY PATH (file mode) ---------------------------------------------- */
  fileModeLegs();

  /* ---- 21. AN AREA RUN INHERITS GREEN ONLY FROM A RUN THAT COVERED IT ----------------------- */
  areaInheritCoverageLegs();

  /* ---- 24. AN AREA RUN CARRIES ON AFTER A TEST-ONLY FIX (see areaResumeLegs) ----------------- */
  areaResumeLegs();
  areaResumeByNameLegs();

  /* ---- 26. THE LOCAL AREA GOES ON PAST A RED (see pastRedLegs) ------------------------------------ */
  pastRedLegs();

  /* ---- 28. PLANTS RUN WHERE THEY EARN THEIR COST (see plantsDefaultLegs) ---------------------------- */
  plantsDefaultLegs();

  /* ---- 29. VISUAL AND HARNESS LEGS ARE LEFT TO THE RELEASE PROFILE, unless their own subject is in the diff ---- */
  {
    const { leftToRelease, VISUAL_LEGS, HARNESS_LEGS } = await import("../tools/gate-run.mjs");
    const tools = (await import("../tools/gates-for.mjs")).GATE_TOOLS;
    const v = VISUAL_LEGS[0], h = HARNESS_LEGS[0];
    const a = [leftToRelease(v, ["src/x.mjs"], tools), leftToRelease(v, [v], tools), leftToRelease("tests/product.mjs", ["src/x.mjs"], tools)];
    check(a[0] === "visual leg" && a[1] === "" && a[2] === "",
      "29a a visual leg is left to the release profile unless the leg itself changed, and a product leg is kept: " + JSON.stringify(a));
    const b = [leftToRelease(h, ["src/x.mjs"], tools), leftToRelease(h, ["tools/gate-run.mjs"], tools), leftToRelease(h, ["src/x.mjs", h], tools)];
    check(b[0] === "harness leg" && b[1] === "" && b[2] === "",
      "29b a harness leg runs only when a gate tool or the leg itself changed: " + JSON.stringify(b));
  }

  /* ---- 25. THE WALL-CLOCK LIMIT ON ONE GATE, AND AN AREA RUN TAKING A LANE (see wallAndLaneLegs) ---- */
  zombieReaderLeg();
  wallAndLaneLegs();

  /* ---- 31. A NAMED LEG LIST THAT RAN NO CHECK IS RED (see namedListLegs) ---- */
  namedListLegs();

  /* ---- 27. A SHARD'S FLAKE HOLDS NOTHING (see shardFlakeLeg; 26 is the local area past a red) ---- */
  shardFlakeLeg();

  /* ---- 30. A PIN MOVE IS PLANNED BY WHAT MOVED (see pinPlanLegs) ------------------------------- */
  await pinPlanLegs();

  /* ---- 22. FINGERPRINT METHOD AND RETRY (see fingerprintGapsLegs) -------------------------- */
  fingerprintGapsLegs();

  /* ---- NODE_MODULES IS GONE: REFUSED WITH 78, NOT RED ------------------------------------------------------ */
  {
    const withDeps = (l) => { const p = path.join(l.lab, "package.json"); const j = JSON.parse(fs.readFileSync(p, "utf8"));
      j.devDependencies = { "left-pad": "1.0.0" }; fs.writeFileSync(p, JSON.stringify(j, null, 2) + "\n"); };
    const marks = (name) => 'import fs from "node:fs";\nfs.writeFileSync("../ran-' + name + '", "1");\nconsole.log("  ok   leg 0");\n';
    const tail = (x) => String(x.out).trim().split(/\r?\n/).slice(-3).join(" | ");
    const gone = makeLab("nm-gone", { green: marks("green") });
    withDeps(gone);
    const g = run(gone, ["green"]);
    const gRan = fs.existsSync(path.join(gone.root, "ran-green"));
    check(g.exit === 78 && /node_modules is gone/.test(g.out) && !gRan,
      "nm1 a tree whose package.json declares dependencies and has no node_modules is refused with 78 before any gate runs: exit "
      + g.exit + ", ran " + gRan + " | " + tail(g));
    const here = makeLab("nm-here", { green: marks("green") });
    withDeps(here); fs.mkdirSync(path.join(here.lab, "node_modules"));
    const h = run(here, ["green"]);
    const hRan = fs.existsSync(path.join(here.root, "ran-green"));
    check(h.exit === 0 && hRan, "nm2 THE CONTROL: the same tree with node_modules runs its gate: exit " + h.exit + ", ran " + hRan + " | " + tail(h));
    const mid = makeLab("nm-mid", {
      first: 'import fs from "node:fs";\nfs.rmSync("node_modules", { recursive: true, force: true });\nconsole.log("  ok   leg 0");\n',
      second: marks("second"),
    });
    withDeps(mid); fs.mkdirSync(path.join(mid.lab, "node_modules"));
    const md = run(mid, ["first", "second"]);
    const mRan = fs.existsSync(path.join(mid.root, "ran-second"));
    check(md.exit === 78 && /node_modules is gone/.test(md.out) && !mRan,
      "nm3 node_modules gone mid-run stops the chain with 78 before the next gate runs: exit " + md.exit + ", second ran " + mRan + " | " + tail(md));
  }

  /* ---- A RED NAMES ITSELF: its record keeps its FAIL lines and the state lines under them -------------- */
  {
    const fl = makeLab("fail-lines", {
      red: 'console.log("  ok   leg one");\nconsole.log("  FAIL leg two");\nconsole.log("       state: {\\"interleaved\\":true}");\nconsole.log("  ok   leg three");\nprocess.exit(1);\n',
      green: 'console.log("  ok   leg one");\nprocess.exit(0);\n',
    });
    const rRed = run(fl, ["red"]);
    const recRed = Object.values(rRed.byGate)[0] || {};
    const got = Array.isArray(recRed.failLines) ? recRed.failLines : [];
    check(got.length === 2 && /FAIL leg two/.test(got[0]) && /interleaved/.test(got[1]),
      "fl1 a red gate's record keeps its FAIL line and the state line under it, and nothing else: " + JSON.stringify(got));
    const fg = makeLab("fail-lines-green", { green: 'console.log("  ok   leg one");\nprocess.exit(0);\n' });
    const rGreen = run(fg, ["green"]);
    const recGreen = Object.values(rGreen.byGate)[0] || {};
    check(rGreen.exit === 0 && !("failLines" in recGreen), "fl2 THE CONTROL: a green gate's record carries no failLines: exit " + rGreen.exit + ", keys " + Object.keys(recGreen).length);
    const sh = makeLab("fail-lines-shell", {
      red: 'console.log("  ok   leg one");\nconsole.log("SHELL DID NOT START: the port was closed");\nprocess.exit(1);\n',
    });
    const rShell = run(sh, ["red"]);
    const recShell = Object.values(rShell.byGate)[0] || {};
    const gotShell = Array.isArray(recShell.failLines) ? recShell.failLines : [];
    check(rShell.exit === 1 && gotShell.length === 1 && gotShell[0].indexOf("SHELL DID NOT START: the port was closed") >= 0,
      "fl3 a red gate's record keeps the line that says the shell did not start: " + JSON.stringify(gotShell));
  }

  const releaseKept = ["tests/gate-run.mjs", "tests/plants-drop.mjs", "tests/machine-lock.mjs"]
    .filter(f => (closedPlan.steps || []).some(s => String(s.file || "").replace(/\\/g, "/") === f));
  const profFiles = new Set((relSteps || []).map(s => String(s.file || "").replace(/\\/g, "/")));
  const ownPlan = await gr.planAreaRun(ROOT, ["tests/gate-run.mjs"], closedPkg);
  const ownHas = (ownPlan.steps || []).some(s => String(s.file || "").replace(/\\/g, "/") === "tests/gate-run.mjs");
  check(closedPlan.failClosed === true && releaseKept.length === 0
    && profFiles.has("tests/gate-run.mjs") && profFiles.has("tests/relay-e2e.mjs") && ownHas,
    "16w a fail-closed area plan leaves the release-only legs out, the release profile still runs gate-run and relay-e2e, and a gate-tools diff still runs gate-run: kept "
    + (releaseKept.join(", ") || "none") + ", profile gate-run " + profFiles.has("tests/gate-run.mjs")
    + ", relay-e2e " + profFiles.has("tests/relay-e2e.mjs") + ", tools-only " + ownHas);

  /* 23. EACH STEP'S SCRATCH IS ITS OWN AND GOES WITH IT. A leg that makes a lab under os.tmpdir() and leaves it, with a
     read-only file deep inside and a junction to a folder outside, leaves nothing after the step: the lab sat in a folder the
     runner made for that step, the folder is gone, and the junction's target is untouched. ETIUDA_KEEP_TMP=1 keeps it. */
  {
    const sl = makeLab("scratch", { c: [
      'import fs from "node:fs";',
      'import os from "node:os";',
      'import path from "node:path";',
      'const d = fs.mkdtempSync(path.join(os.tmpdir(), "leg-c-"));',
      'fs.mkdirSync(path.join(d, "deep", "deeper"), { recursive: true });',
      'const ro = path.join(d, "deep", "deeper", "ro.txt");',
      'fs.writeFileSync(ro, "r");',
      'fs.chmodSync(ro, 0o444);',
      'fs.symlinkSync(process.env.LEG_C_OUTSIDE, path.join(d, "link"), "junction");',
      'console.log("LEGC_TMP " + os.tmpdir());',
      'console.log("LEGC_DIR " + d);',
      'console.log("  ok   leg c");',
      '',
    ].join("\n"), d: [
      'import fs from "node:fs";',
      'import os from "node:os";',
      'import path from "node:path";',
      'const t = os.tmpdir();',
      'fs.mkdirSync(path.join(t, "lab-d"));',
      'let rec = {}; try { rec = JSON.parse(fs.readFileSync(path.join(t, "gate-run.json"), "utf8")); } catch {}',
      'console.log("LEGD " + JSON.stringify({ TEMP: process.env.TEMP, TMP: process.env.TMP, TMPDIR: process.env.TMPDIR, t, owner: rec.pid === process.ppid }));',
      'console.log(process.env.LEG_D_RED ? "  FAIL leg d" : "  ok   leg d");',
      'process.exit(process.env.LEG_D_RED ? 1 : 0);',
      '',
    ].join("\n"), b: 'console.log("  ok   leg b");\n', e: [
      'import fs from "node:fs";',
      'import os from "node:os";',
      'import path from "node:path";',
      'const t = os.tmpdir();',
      'if (process.platform === "win32") fs.symlinkSync(process.env.LEG_E_FAR, path.join(t, "k-link"), "junction");',
      'let d = path.join(t, "wrap");',
      'for (let i = 0; i < 300; i++) d = path.join(d, i % 2 ? "relay" : "0123456789abcdef");',
      'fs.mkdirSync(d, { recursive: true });',
      'fs.writeFileSync(path.join(d, "f.txt"), "x");',
      'console.log("LEGE " + JSON.stringify({ t, deepest: d.length }));',
      'console.log("  ok   leg e");',
      '',
    ].join("\n") });
    const tmp = path.join(sl.root, "tmp"), outside = path.join(sl.root, "outside");
    fs.mkdirSync(tmp, { recursive: true });
    fs.mkdirSync(outside, { recursive: true });
    fs.writeFileSync(path.join(outside, "sentinel.txt"), "stays\n");
    const env = { TEMP: tmp, TMP: tmp, TMPDIR: tmp, LEG_C_OUTSIDE: outside, ETIUDA_LOCK_PATH: path.join(sl.root, "machine.lock") };
    const said = (out, key) => { const m = new RegExp("^" + key + " (.+)$", "m").exec(out); return m ? m[1].trim() : ""; };
    const r = run(sl, ["file", "tests/c.mjs"], null, env);
    const legTmp = said(r.out, "LEGC_TMP"), legDir = said(r.out, "LEGC_DIR");
    const own = !!legTmp && path.dirname(legTmp) === tmp && path.basename(legTmp).startsWith("egr-");
    const left = fs.readdirSync(tmp);
    const kept = fs.existsSync(path.join(outside, "sentinel.txt"));
    check(r.exit === 0 && own && !!legDir && !fs.existsSync(legDir) && left.length === 0 && kept,
      "23a a step's lab under os.tmpdir() sits in a folder the runner made for that step, and after the step that folder is gone,"
      + " a read-only file and a junction inside it with it, the junction's target untouched: exit " + r.exit + ", the step's tmpdir "
      + JSON.stringify(legTmp ? path.relative(sl.root, legTmp) : "") + ", the lab " + (legDir && fs.existsSync(legDir) ? "left" : "gone")
      + ", " + left.length + " left in tmp, sentinel " + (kept ? "kept" : "GONE"));
    const k = run(sl, ["file", "tests/c.mjs"], null, Object.assign({ ETIUDA_KEEP_TMP: "1" }, env));
    const kDir = said(k.out, "LEGC_DIR");
    check(k.exit === 0 && !!kDir && fs.existsSync(kDir) && /kept the step's scratch .*ETIUDA_KEEP_TMP=1/.test(k.out),
      "23b with ETIUDA_KEEP_TMP=1 the step's scratch stays for a red being read, and the run names where: exit " + k.exit
      + ", the lab " + (kDir && fs.existsSync(kDir) ? "kept" : "gone"));
    /* A lab left standing loses its junction before the labs are cleared, so the clearing never reaches the folder outside. */
    for (const d of [kDir, legDir]) {
      if (!d) continue;
      try { fs.unlinkSync(path.join(d, "link")); } catch { try { fs.rmdirSync(path.join(d, "link")); } catch {} }
    }

    /* 23e to 23h. A step's TEMP, TMP and TMPDIR all name its own folder, which holds this runner's record; a red keeps the
       folder for its reader and says where; the sweep at a run's start takes a day-old folder whose run has ended, and
       nothing younger, nothing whose run still runs, nothing of another name. */
    const legD = out => { try { return JSON.parse(said(out, "LEGD")); } catch { return {}; } };
    const g = run(sl, ["file", "tests/d.mjs"], null, env), gd = legD(g.out);
    check(g.exit === 0 && !!gd.t && gd.TEMP === gd.t && gd.TMP === gd.t && gd.TMPDIR === gd.t && path.dirname(gd.t) === tmp
      && /^egr-[A-Za-z0-9]{6}$/.test(path.basename(gd.t)) && gd.owner === true && !fs.existsSync(gd.t),
      "23e a step's TEMP, TMP and TMPDIR all name the folder made for it, under the run's own temp, holding the runner's record,"
      + " and a green step's folder is gone after it: exit " + g.exit + ", " + JSON.stringify({ TEMP: gd.TEMP && path.relative(sl.root, gd.TEMP),
        same: gd.TEMP === gd.TMP && gd.TMP === gd.TMPDIR, owner: gd.owner, left: !!gd.t && fs.existsSync(gd.t) }));
    const red = run(sl, ["file", "tests/d.mjs"], null, Object.assign({ LEG_D_RED: "1" }, env)), rd = legD(red.out);
    const redKept = !!rd.t && fs.existsSync(path.join(rd.t, "lab-d"));
    check(red.exit !== 0 && redKept && red.out.indexOf("kept the step's scratch " + rd.t) >= 0 && /for its reader/.test(red.out),
      "23f a red step keeps its folder for its reader and the run names it: exit " + red.exit + ", the lab " + (redKept ? "kept" : "gone")
      + ", named " + (red.out.indexOf("kept the step's scratch " + rd.t) >= 0));
    if (rd.t) fs.rmSync(rd.t, { recursive: true, force: true });

    const dayAgo = new Date(Date.now() - 2 * 24 * 3600 * 1000);
    const deadPid = spawnSync(process.execPath, ["-e", "0"], { windowsHide: true }).pid;
    const scratchAt = (name, rec, old) => {
      const d = path.join(tmp, name);
      fs.mkdirSync(path.join(d, "lab-x"), { recursive: true });
      if (rec) fs.writeFileSync(path.join(d, "gate-run.json"), JSON.stringify(rec) + "\n");
      if (old) fs.utimesSync(d, dayAgo, dayAgo);
      return d;
    };
    const ended = { pid: deadPid, born: dayAgo.getTime() };
    const oldDead = scratchAt("egr-Dead01", ended, true), oldBare = scratchAt("egr-Bare01", null, true);
    const young = scratchAt("egr-Young1", ended, false), other = scratchAt("egx-Other1", ended, true);
    const oldAlive = scratchAt("egr-Alive1", { pid: process.pid, born: Math.round(performance.timeOrigin) }, true);
    const sw = run(sl, ["file", "tests/b.mjs"], null, env);
    const there = { oldDead: fs.existsSync(oldDead), oldBare: fs.existsSync(oldBare), young: fs.existsSync(young),
      oldAlive: fs.existsSync(oldAlive), other: fs.existsSync(other) };
    check(sw.exit === 0 && !there.oldDead && !there.oldBare && there.young && there.oldAlive && there.other
      && /removed 2 step scratch folder\(s\)/.test(sw.out),
      "23g the sweep at a run's start removes a day-old step folder whose run has ended or names none, and keeps a young one, one"
      + " whose run still runs and one of another name: exit " + sw.exit + ", " + JSON.stringify(there));
    if (PLANTS_OFF) skip("23h lifting plant:scratch-sweep leaves 23g's day-old folder of an ended run in place (ETIUDA_PLANTS=off)");
    else {
      const toolFile = path.join(sl.lab, "tools", "gate-run.mjs"), toolSrc = fs.readFileSync(toolFile, "utf8");
      const planted = toolSrc.replace(/^[^\n]*\/\*\s*plant:scratch-sweep\s*\*\/[^\n]*$/m, "    /* plant:scratch-sweep removed */");
      const again = scratchAt("egr-Dead02", ended, true);
      fs.writeFileSync(toolFile, planted);
      const p = run(sl, ["file", "tests/b.mjs"], null, env);
      fs.writeFileSync(toolFile, toolSrc);
      check(planted !== toolSrc && p.exit === 0 && fs.existsSync(again),
        "23h lifting plant:scratch-sweep leaves 23g's day-old folder of an ended run in place, so 23g sees its fault: the plant "
        + (planted !== toolSrc ? "found" : "MISSING") + ", exit " + p.exit + ", the folder " + (fs.existsSync(again) ? "left" : "gone"));
    }

    /* 23i, 23j. The removal never enters a link: a junction in a step's folder, or in a day-old one the sweep takes, is unlinked
       and the folder it points at stays whole. And it walks by a stack: a nest 300 deep, its path past 260 characters, goes. */
    const far = path.join(sl.root, "far");
    fs.mkdirSync(path.join(far, "sub"), { recursive: true });
    fs.writeFileSync(path.join(far, "sub", "kept.txt"), "stays\n");
    const e = run(sl, ["file", "tests/e.mjs"], null, Object.assign({ LEG_E_FAR: far }, env));
    let ed = {};
    try { ed = JSON.parse(said(e.out, "LEGE")); } catch { /* read as nothing below */ }
    const farWhole = () => fs.existsSync(path.join(far, "sub", "kept.txt"));
    if (process.platform !== "win32") skip("23i a junction in a step's folder is unlinked and its target kept (junctions are Windows')");
    else {
      const linked = scratchAt("egr-Link01", ended, false);
      fs.symlinkSync(far, path.join(linked, "lab-x", "k-aaaaaaaaaaaaaaaa"), "junction");
      fs.utimesSync(linked, dayAgo, dayAgo);
      const s2 = run(sl, ["file", "tests/b.mjs"], null, env);
      check(e.exit === 0 && !!ed.t && !fs.existsSync(ed.t) && s2.exit === 0 && !fs.existsSync(linked) && farWhole(),
        "23i a junction to a folder outside, in a green step's folder and in a day-old one the sweep takes, is unlinked and the folder"
        + " it points at stays whole: exit " + e.exit + ", the step's folder " + (ed.t && fs.existsSync(ed.t) ? "left" : "gone")
        + ", the swept one " + (fs.existsSync(linked) ? "left" : "gone") + ", the target " + (farWhole() ? "whole" : "TOUCHED"));
    }
    check(e.exit === 0 && ed.deepest > 260 && !!ed.t && !fs.existsSync(ed.t),
      "23j a nest 300 deep in a step's folder, its deepest path " + ed.deepest + " characters, goes with the folder: exit " + e.exit
      + ", the folder " + (ed.t && fs.existsSync(ed.t) ? "left" : "gone"));
  }

  {
    const rl = makeLab("roots", { "roots-plain": [
      "import tls from \"node:tls\";",
      "const names = Object.keys(process.env).filter(k => /^(NODE_USE_SYSTEM_CA|NODE_EXTRA_CA_CERTS)$/i.test(k)).map(k => k.toUpperCase()).sort();",
      "const extra = typeof tls.getCACertificates === \"function\" ? tls.getCACertificates(\"extra\").length : -1;",
      "console.log(\"ROOTS_ENV \" + (names.join(\",\") || \"none\"));",
      "console.log(\"ROOTS_EXTRA \" + extra);",
      "console.log(\"  ok   leg roots\");",
      "",
    ].join("\n"), "roots-asks": [
      "/* run: system roots */",
      "import tls from \"node:tls\";",
      "const names = Object.keys(process.env).filter(k => /^(NODE_USE_SYSTEM_CA|NODE_EXTRA_CA_CERTS)$/i.test(k)).map(k => k.toUpperCase()).sort();",
      "const extra = typeof tls.getCACertificates === \"function\" ? tls.getCACertificates(\"extra\").length : -1;",
      "console.log(\"ROOTS_ENV \" + (names.join(\",\") || \"none\"));",
      "console.log(\"ROOTS_EXTRA \" + extra);",
      "console.log(\"  ok   leg roots\");",
      "",
    ].join("\n") });
    const lockAt = { ETIUDA_LOCK_PATH: path.join(rl.root, "machine.lock") };
    /* 23c, 23d. A CUSTOMER'S ROOTS. A caller whose shell carries NODE_USE_SYSTEM_CA=1 and NODE_EXTRA_CA_CERTS naming a
       stand-in root (one of Node's own, written to a file) hands neither to a step: the step sees no such variable and Node
       loads no extra root. A leg that asks by name, the runner's ROOTS_MARKER in its head, keeps both (the control). */
    const pem = path.join(rl.root, "stand-in-root.pem");
    fs.writeFileSync(pem, tls.rootCertificates[0] + "\n");
    const wide = { NODE_USE_SYSTEM_CA: "1", NODE_EXTRA_CA_CERTS: pem };
    const said = (out, key) => { const m = new RegExp("^" + key + " (.+)$", "m").exec(out); return m ? m[1].trim() : ""; };
    const p = run(rl, ["file", "tests/roots-plain.mjs"], null, Object.assign({}, lockAt, wide));
    const pEnv = said(p.out, "ROOTS_ENV"), pExtra = said(p.out, "ROOTS_EXTRA");
    check(p.exit === 0 && pEnv === "none" && (pExtra === "0" || pExtra === "-1"),
      "23c a step inherits no variable that widens Node's roots, so it trusts what a customer's install trusts: exit " + p.exit
      + ", variables " + JSON.stringify(pEnv) + ", extra roots loaded " + JSON.stringify(pExtra));
    const a = run(rl, ["file", "tests/roots-asks.mjs"], null, Object.assign({}, lockAt, wide));
    const aEnv = said(a.out, "ROOTS_ENV"), aExtra = said(a.out, "ROOTS_EXTRA");
    check(a.exit === 0 && aEnv === "NODE_EXTRA_CA_CERTS,NODE_USE_SYSTEM_CA" && (aExtra === "1" || aExtra === "-1"),
      "23d control: a leg that asks for the system roots by name keeps both variables and its extra root: exit " + a.exit
      + ", variables " + JSON.stringify(aEnv) + ", extra roots loaded " + JSON.stringify(aExtra));
  }

  if (!KEEP) for (const dir of labs) {
    try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 3 }); } catch (e) { /* held */ }
  } else process.stdout.write("--keep: labs at " + labs.join(", ") + "\n");

  check(asserted + skipped + 1 === EXPECTED,
    "11 every leg ran: " + (asserted + skipped + 1) + " of " + EXPECTED + " assertion(s)"
    + (skipped ? ", " + skipped + " skipped" : ""));
  process.stdout.write("#counts asserted=" + asserted + " failures=" + failed + "\n");
  process.stdout.write("gate-run: " + asserted + " assertion(s), " + failed + " failure(s)"
    + (skipped ? ", " + skipped + " skipped" : "") + "\n");
  process.exit(failed ? 1 : 0);
}

await main();
