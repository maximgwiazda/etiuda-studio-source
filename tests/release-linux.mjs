/* THE RELEASE SCRIPT ON LINUX: its packaging path builds Studio's Ubuntu test packages, and on Windows it is as it was.
 *
 *     node tests/release-linux.mjs       exit code is the number of failed checks, capped at 63
 *
 * Bare node: nothing is packaged and no window opens. The platform is injected: tools/release-linux.mjs
 * takes it as an argument, and a child node with ETIUDA_RELEASE_PLATFORM set runs
 * `tools/release.mjs --plan`, which prints the plan and exits before anything is made. Claims:
 *   1  the plan: on win32 the gates the script has always run, the Windows installer's, its launch and its
 *      signature included and no Linux package; on linux the platform-free gates and the Linux package; without
 *      a package neither
 *   2  release.mjs follows the plan: --plan under each platform prints that platform's plan, makes no scratch
 *      home and no runs folder, and the script asks the module for the plan of its platform. The script's
 *      Linux run through stub packaging is tests/release.mjs 15
 *   3  the test build's names: ETIUDA_PACK_LINUX_TEST changes the .deb's and the AppImage's file names
 *      and nothing else, and unset returns the very object electron-builder.js built
 *   4  the packages the release finds in the output folder: one fresh .deb and one fresh .AppImage,
 *      each carrying the test mark; an older, a duplicate, a missing or an unmarked one is named
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { releasePlan, planLines, linuxArtifacts, linuxArtifactProblems } from "../tools/release-linux.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const LT = require(path.join(ROOT, "tools", "linux-test.cjs"));
const EXPECTED = 30;

let asserted = 0, failed = 0;
function check(ok, line) {
  asserted++;
  if (ok) console.log("  ok   " + line);
  else { failed++; console.log("  FAIL " + line); }
}
const J = JSON.stringify;
const LAB = fs.mkdtempSync(path.join(os.tmpdir(), "etiuda-release-linux-"));

try {
  /* ---- 1. the plan ---- */
  const winAll = releasePlan("win32", { pkg: true }), winGates = releasePlan("win32", { pkg: false });
  const linAll = releasePlan("linux", { pkg: true }), linGates = releasePlan("linux", { pkg: false });
  const WINDOWS_ONLY = ["scratch-home", "windows-package"];
  const SHARED = ["clean", "test"];
  check(SHARED.every(s => winAll.includes(s) && linAll.includes(s)), "1a the platform-free gates are in both plans: " + SHARED.join(", "));
  check(WINDOWS_ONLY.every(s => winAll.includes(s)) && !winAll.includes("linux-package"),
    "1b win32 with a package runs the scratch home and the Windows package gates and no Linux package: " + winAll.join(", "));
  check(winGates.includes("scratch-home") && !winGates.includes("windows-package") && !winGates.includes("linux-package"),
    "1c win32 --dry has the home and the gates and neither package");
  check(!WINDOWS_ONLY.some(s => linAll.includes(s)) && linAll.includes("linux-package") && linAll[linAll.length - 1] === "linux-package",
    "1d linux with a package takes none of the Windows steps and ends in the Linux package: " + linAll.join(", "));
  check(!linGates.includes("linux-package") && J(linGates) === J(SHARED), "1e linux --dry runs the platform-free gates and builds nothing: " + linGates.join(", "));
  check(J(releasePlan("darwin", { pkg: true })) === J(winAll), "1f a platform that is neither is planned as it always was, with the Windows steps");
  const said = planLines("linux", { pkg: true }).join("\n");
  check(/stood down/.test(said) && /scratch-home/.test(said) && /windows-package/.test(said),
    "1g the plan names what is stood down on Linux, so a green there is not read as the Windows gates passing");
  check(!/stood down/.test(planLines("win32", { pkg: true }).join("\n")), "1h the Windows plan stands nothing down");

  /* ---- 2. release.mjs follows it ---- */
  const plan = (platform, extra) => {
    const tmp = fs.mkdtempSync(path.join(LAB, "tmp-"));
    const runs = path.join(LAB, "runs-" + path.basename(tmp));
    const r = spawnSync(process.execPath, [path.join(ROOT, "tools", "release.mjs"), "--plan"].concat(extra || []), {
      cwd: ROOT, encoding: "utf8", env: { ...process.env, ETIUDA_RELEASE_PLATFORM: platform, ETIUDA_RUNS: runs, TMPDIR: tmp, TEMP: tmp, TMP: tmp } });
    return { status: r.status, out: String(r.stdout), err: String(r.stderr), tmp, runs };
  };
  const idsOf = out => out.split(/\r?\n/).filter(l => l.startsWith("plan: ")).map(l => l.split(/\s+/)[1]);
  const wp = plan("win32"), lp = plan("linux"), lg = plan("linux", ["--dry"]);
  check(wp.status === 0 && J(idsOf(wp.out)) === J(winAll), "2a --plan under win32 prints the win32 plan and exits 0: " + J(idsOf(wp.out)));
  check(lp.status === 0 && J(idsOf(lp.out)) === J(linAll), "2b --plan under linux prints the linux plan and exits 0: " + J(idsOf(lp.out)));
  check(lg.status === 0 && J(idsOf(lg.out)) === J(linGates), "2c --plan --dry under linux names no package: " + J(idsOf(lg.out)));
  check([wp, lp, lg].every(p => fs.readdirSync(p.tmp).length === 0 && !fs.existsSync(p.runs)), "2d a plan makes no scratch home and no runs folder");
  /* A REAL RUN REFUSES THE LINUX OVERRIDE ON WINDOWS: it would stand the Windows gates down and report a pass. The child is made to
     see win32 by a preload, so this runs the same on any host; --plan, which only reads the plan, still takes the override. */
  const asWin = path.join(LAB, "as-win32.cjs");
  fs.writeFileSync(asWin, 'Object.defineProperty(process, "platform", { value: "win32" });\n');
  const asWinRun = extra => {
    const tmp = fs.mkdtempSync(path.join(LAB, "tmp-"));
    const runs = path.join(LAB, "runs-" + path.basename(tmp));
    const r = spawnSync(process.execPath, ["--require", asWin, path.join(ROOT, "tools", "release.mjs")].concat(extra), {
      cwd: ROOT, encoding: "utf8", timeout: 60000, env: { ...process.env, ETIUDA_RELEASE_PLATFORM: "linux", ETIUDA_RUNS: runs, TMPDIR: tmp, TEMP: tmp, TMP: tmp } });
    return { status: r.status, out: String(r.stdout), err: String(r.stderr), tmp, runs };
  };
  const refused = asWinRun([]), refusedPkg = asWinRun(["--package"]);
  check([refused, refusedPkg].every(p => p.status === 78 && p.err.trim().split(/\r?\n/).length === 1 && /ETIUDA_RELEASE_PLATFORM/.test(p.err) && /linux/.test(p.err))
    && [refused, refusedPkg].every(p => fs.readdirSync(p.tmp).length === 0 && !fs.existsSync(p.runs) && p.out === ""),
    "2h a real run with the linux override on win32 exits 78 with one line saying why, and makes nothing: " + J([refused.status, refused.err.trim()]));
  const planWin = asWinRun(["--plan"]);
  check(planWin.status === 0 && J(idsOf(planWin.out)) === J(releasePlan("linux", { pkg: true })),
    "2i --plan still takes the linux override on win32 and prints the Linux plan");
  const text = fs.readFileSync(path.join(ROOT, "tools", "release.mjs"), "utf8");
  check(/releasePlan\(PLATFORM,/.test(text) && /PLATFORM = process\.env\.ETIUDA_RELEASE_PLATFORM \|\| process\.platform/.test(text),
    "2e release.mjs asks for the plan of the platform it runs on, or the one the tests name");
  check(["linux-package", "windows-package", "scratch-home"].every(id => text.indexOf('on("' + id + '")') > -1),
    "2f every platform-bound step in release.mjs is behind its plan id");

  /* ---- 3. the test build's names ---- */
  const base = { productName: "Etiuda Studio", appId: "app.etiuda.studio", directories: { output: "x" }, win: { target: "nsis" },
    nsis: { artifactName: "n" }, linux: { executableName: "etiuda-studio", artifactName: "etiuda-studio-${version}-${arch}.${ext}", target: [] } };
  const frozen = J(base);
  check(LT.linuxTestConfig(base, {}) === base && LT.linuxTestConfig(base, { [LT.LINUX_TEST_VAR]: "" }) === base, "3a unset or empty returns the same object, as the Windows build gets it");
  const named = LT.linuxTestConfig(base, { [LT.LINUX_TEST_VAR]: "1" });
  check(named !== base && J(base) === frozen, "3b set returns a new config and leaves the base as it was");
  check(/Test-Linux/.test(named.linux.artifactName) && named.linux.artifactName.endsWith(".${ext}") && named.linux.artifactName.includes("${version}")
    && named.linux.artifactName.includes("${arch}"), "3c the packages' name carries the mark and keeps the version, architecture and extension: " + named.linux.artifactName);
  const rest = c => J({ ...c, linux: { ...c.linux, artifactName: 0 } });
  check(rest(named) === rest(base) && J(named.win) === J(base.win) && J(named.nsis) === J(base.nsis),
    "3d the product, app id, program, targets, Windows target and installer are untouched");
  check(named.linux.artifactName !== base.linux.artifactName, "3e the name is not the ordinary one, so a test build cannot overwrite or pass for it");
  const cfgOf = env => {
    const r = spawnSync(process.execPath, ["--no-warnings", "-p", 'JSON.stringify(require("./electron-builder.js"))'], { cwd: ROOT, encoding: "utf8", env: { ...process.env, ...env } });
    return r.status === 0 ? JSON.parse(r.stdout) : null;
  };
  const plain = cfgOf({ [LT.LINUX_TEST_VAR]: "" }), marked = cfgOf({ [LT.LINUX_TEST_VAR]: "1" });
  check(plain && plain.linux.artifactName === "etiuda-studio-${version}-${arch}.${ext}" && plain.nsis.artifactName === "etiuda-studio-${version}-setup.${ext}",
    "3f electron-builder.js unset names the packages as it always did");
  check(marked && /Test-Linux/.test(marked.linux.artifactName) && plain && marked.nsis.artifactName === plain.nsis.artifactName
    && J({ ...marked, linux: 0 }) === J({ ...plain, linux: 0 }) && J({ ...marked.linux, artifactName: 0 }) === J({ ...plain.linux, artifactName: 0 }),
    "3g electron-builder.js set names the test packages and is otherwise the same config");

  /* ---- 4. what the release finds ---- */
  const dist = path.join(LAB, "dist");
  const put = (name, ageMs) => {
    const f = path.join(dist, name);
    fs.mkdirSync(dist, { recursive: true });
    fs.writeFileSync(f, "x");
    const t = new Date(Date.now() - (ageMs || 0));
    fs.utimesSync(f, t, t);
    return f;
  };
  const since = Date.now() - 60000;
  const DEB = "Etiuda-Studio-Test-Linux-0.1.0-amd64.deb", IMG = "Etiuda-Studio-Test-Linux-0.1.0-x86_64.AppImage";
  put(DEB); put(IMG); put("Etiuda-Studio-Test-Linux-0.0.9-amd64.deb", 3600000); put("notes.txt");
  check(J(linuxArtifacts(dist, since).sort()) === J([IMG, DEB].sort()), "4a only this run's packages are found: an older one and a stray file are not");
  check(linuxArtifactProblems(linuxArtifacts(dist, since)).length === 0, "4b one .deb and one .AppImage, both marked, are a pass");
  check(linuxArtifactProblems([IMG]).some(l => /\.deb/.test(l)) && linuxArtifactProblems([DEB]).some(l => /AppImage/.test(l)), "4c a missing .deb or a missing AppImage is named");
  check(linuxArtifactProblems([DEB, "Etiuda-Studio-Test-Linux-0.1.1-amd64.deb", IMG]).some(l => /2 \.deb/.test(l)), "4d two .debs from one run are refused");
  check(linuxArtifactProblems(["etiuda-studio-0.1.0-amd64.deb", IMG]).some(l => /Test-Linux/.test(l)) && linuxArtifactProblems([DEB, "etiuda-studio-0.1.0-x86_64.AppImage"]).some(l => /Test-Linux/.test(l)),
    "4e a package that is not named as a test build is refused, so the ordinary names never pass as this one");
  check(linuxArtifacts(path.join(LAB, "nowhere"), since).length === 0 && linuxArtifactProblems([]).length === 2, "4f no folder, no packages, two refusals");
} catch (e) {
  failed++;
  console.log("  FAIL " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | "));
} finally {
  try { fs.rmSync(LAB, { recursive: true, force: true }); } catch { /* reported below */ }
  check(!fs.existsSync(LAB), "5a the lab is gone");
}

console.log("#counts checks=" + asserted + " failed=" + failed + " expected=" + EXPECTED);
if (asserted < EXPECTED) {
  console.log("SUITE DID NOT COMPLETE: " + asserted + " of " + EXPECTED + " checks ran");
  process.exit(78);
}
console.log(failed ? "  RESULT: FAIL " + failed + " of " + asserted : "  RESULT: ok " + asserted + " check(s)");
process.exit(Math.min(failed, 63));
