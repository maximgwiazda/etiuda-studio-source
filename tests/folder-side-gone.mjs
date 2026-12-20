/* STUDIO NO LONGER READS THE ENGINE'S SHARED-FOLDER SYNCER OR ITS FOLDER INVITATION (folder removal;
 * by decision, the shared folder is removed and before the first sale
 * nothing is built, held or kept for an older build). The engine's two cuts take out shell/folder/ (the syncer and its worker) and
 * the function `inviteFolder` that the invitation's reader called; the pin moves past them only if Studio asks for neither.
 *
 *     node tests/folder-side-gone.mjs        exit code is the number of failed checks, capped at 63
 *
 * fsg1 no list, reader or leg of Studio names the syncer: tools/engine-modules.txt, tests/shell-shipped.mjs, src/engine.mjs and
 *      tests/desk-listed-stand.mjs say nothing of shell/folder, and the folder checks (folderRules) carry no syncer and no paths
 * fsg2 on a pin with no shell/folder/ at all (a scratch copy of src/ and engine/pinned/ without it), the folder checks, the
 *      invitation's name rule, the place rules and the join rules still load
 * fsg4 the place rules hand back what Studio calls and nothing else (placeOf, placeResolve, syncRootsFrom, readSyncRecords,
 *      driveSeen): placeCandidates, placeKept and placeJoin are the pin's own business inside placeResolve
 * fsg5 nothing Studio ships or runs names a team's shared folder: no file of src/, shell/, ui/ or tools/ says the words in code, a comment or a
 *      sentence, in English or in Polish. A person's own catalogs folder on a synced drive or a network share is another matter and is said
 *      in other words
 * and, in a scratch copy, plant:fsg-syncer turns fsg2 red
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";

const SELF = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SELF), "..");
const EXPECTED = 6;
const ONLY = process.env.FOLDER_SIDE_ONLY || "";
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
let asserted = 0, failed = 0;
function check(ok, line) { asserted++; if (ok) console.log("  ok   " + line); else { failed++; console.log("  FAIL " + line); } }
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
const only = (id) => !ONLY || ONLY === id;
const LAB = path.join(os.tmpdir(), "etiuda-folder-side-" + crypto.randomBytes(4).toString("hex"));
let exitCode = 0;

try {
  const Engine = await import(pathToFileURL(path.join(ROOT, "src", "engine.mjs")).href);

  /* fsg1 */
  if (only("fsg1")) {
    const named = ["tools/engine-modules.txt", "tests/shell-shipped.mjs", "src/engine.mjs", "tests/desk-listed-stand.mjs"]
      .filter((f) => /shell[\\/]folder|syncer(-worker)?\.cjs|createFolderProgram|folderMirrorOf/.test(fs.readFileSync(path.join(ROOT, f), "utf8")));
    const F = Engine.folderRules();
    check(named.length === 0 && !("syncer" in F) && !("paths" in F) && typeof F.teamWhole === "function" && typeof F.catalogSigValid === "function",
      "fsg1 no list, reader or leg of Studio names the pinned syncer, and folderRules carries the checks (teamWhole, catalogSigValid) with no syncer and no paths: named in "
      + JSON.stringify(named) + ", keys " + JSON.stringify(Object.keys(F)));
  }

  /* fsg2: a pin with no shell/folder. */
  if (only("fsg2")) {
    const tree = path.join(LAB, "tree");
    fs.mkdirSync(path.join(tree, "engine"), { recursive: true });
    fs.cpSync(path.join(ROOT, "src"), path.join(tree, "src"), { recursive: true });
    fs.cpSync(path.join(ROOT, "engine", "pinned"), path.join(tree, "engine", "pinned"), { recursive: true });
    fs.rmSync(path.join(tree, "engine", "pinned", "shell", "folder"), { recursive: true, force: true });
    const child = path.join(LAB, "child.mjs");
    fs.writeFileSync(child, [
      'import { pathToFileURL } from "node:url";',
      'import path from "node:path";',
      "const E = await import(pathToFileURL(" + JSON.stringify(path.join(tree, "src", "engine.mjs")) + ").href);",
      "const out = {};",
      "const F = E.folderRules(), I = E.inviteRules(), P = E.placeRules(), J = E.joinRules();",
      "out.folder = typeof F.teamWhole === 'function' && typeof F.catalogSigValid === 'function';",
      "out.join = typeof J.joinGenuine === 'function';",
      "out.place = !!P && typeof P.placeResolve === 'function';",
      "out.read = I.INVITE_HIDDEN_RE instanceof RegExp && I.INVITE_HIDDEN_RE.test('\u200b');",
      "console.log(JSON.stringify(out));",
    ].join("\n"), "utf8");
    const run = spawnSync(process.execPath, [child], { cwd: tree, encoding: "utf8", timeout: 60000 });
    let got = null;
    try { got = JSON.parse(String(run.stdout || "").trim().split("\n").pop()); } catch (e) { got = null; }
    check(run.status === 0 && !!got && got.folder === true && got.join === true && got.place === true && got.read === true,
      "fsg2 on a pin with no shell/folder, folderRules, inviteRules, placeRules and joinRules load, and the name rule reads: "
      + (got ? JSON.stringify(got) : "status " + run.status + " " + String(run.stderr || "").split("\n").filter((l) => /Error|Cannot/.test(l)).slice(0, 2).join(" / ").slice(0, 300)));
  }

  /* fsg4 */
  if (only("fsg4")) {
    const P = Engine.placeRules();
    const keys = P ? Object.keys(P).filter((k) => k !== "from").sort() : [];
    check(!!P && JSON.stringify(keys) === JSON.stringify(["driveSeen", "placeOf", "placeResolve", "readSyncRecords", "syncRootsFrom"]),
      "fsg4 the place rules hand back what Studio calls (placeOf, placeResolve, syncRootsFrom, readSyncRecords, driveSeen) and no other: " + JSON.stringify(keys));
  }

  /* fsg5 */
  if (only("fsg5")) {
    const PLACES = ["src", "shell", "ui", "tools"];
    const SAID = /\bshared[- ]folder(?! has one)|\bfolder teams?\b|folder-mirror|\bteam (?:kept|held) (?:for|at) a (?:shared )?folder|wspóln\w* folder/i;
    const hits = [], files = PLACES.flatMap((d) => fs.readdirSync(path.join(ROOT, d), { recursive: true }).map((n) => path.join(d, String(n))))
      .filter((n) => /\.(?:mjs|cjs|js|html|css|txt|json|nsh)$/.test(n));
    for (const n of files) read(n).split("\n").forEach((l, i) => { if (SAID.test(l)) hits.push(n + ":" + (i + 1)); });
    check(files.length > 100 && hits.length === 0 && SAID.test("a team's shared folder") && SAID.test("we wspólnym folderze"),
      "fsg5 no file Studio ships or runs names a team's shared folder: " + files.length + " files read, named in " + JSON.stringify(hits.slice(0, 8)));
  }

  /* The guard, lifted in a scratch copy. */
  if (!ONLY) copyPlants({
    root: ROOT, self: SELF, label: "folder-side-gone", onlyVar: "FOLDER_SIDE_ONLY", timeout: 180000,
    plants: [
      { mark: "fsg-syncer", leg: "fsg2", rel: "src/engine.mjs", line: "  FOLDER.syncer = require(at(\"shell\", \"folder\", \"syncer.cjs\")); return FOLDER;" },
    ],
    check, skip: (line) => { asserted++; console.log("  skip " + line + (PLANTS_OFF ? "" : " (plants on, yet skipped)")); },
  });

  if (ONLY) { exitCode = Math.min(failed, 63); }
  else {
    console.log("#counts checks=" + asserted + " skipped=0 failed=" + failed + " expected=" + EXPECTED);
    if (asserted < EXPECTED) { console.log("SUITE DID NOT COMPLETE: " + asserted + " of " + EXPECTED + " checks ran"); exitCode = 78; }
    else {
      console.log(failed ? "  RESULT: FAIL " + failed + " of " + asserted : "  RESULT: ok " + asserted + " check(s)");
      exitCode = Math.min(failed, 63);
    }
  }
} catch (e) {
  console.log("FAIL folder-side-gone threw: " + (e && e.stack ? e.stack : e));
  exitCode = 1;
} finally {
  dropScratch(LAB, "folder-side-gone");
}
process.exit(exitCode);
