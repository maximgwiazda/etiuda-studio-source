/* THE GATES THAT READ A FILE.
 *
 *     node tools/gates-for.mjs <file>...
 *     node tools/gates-for.mjs
 *
 * With files, each path is relative to this tree (or absolute inside it). With none, the files
 * are the change against main: commits on this branch (main...HEAD), the index, the working
 * tree, and untracked files git does not ignore.
 *
 * A gate is a `node <file>` step of a package.json script. For each changed file the tool names
 * every gate whose verdict could change because the gate imports that file, requires it, or
 * reads it as text, directly or through a module it loads. It says how to run the gate and
 * whether the gate's own source calls the window wall (node or window). The last line is JSON.
 *
 * Node builtins only. The root is the parent of the tools/ directory this file lives in, so the
 * same file reads the Studio tree and the engine tree.
 *
 * A file a bash script sources is not followed.
 * A gate's window kind is read from its own source only.
 *
 * Each file's analysis is kept on disk, one JSON file per tree under ETIUDA_RUNS or else the system's
 * temporary folder, and reused while the file, every file its analysis read or probed, the tracked
 * list and this tool's own bytes are unchanged. ETIUDA_GATES_FOR_CACHE=off turns it off.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const SELF = fileURLToPath(import.meta.url);
const EXT_OK = new Set([".mjs", ".js", ".cjs", ".json", ".html", ".css", ".txt", ".svg", ".md", ".yml", ".yaml", ".ec", ".nsh"]);

/* GIT-ENV: a caller that exported GIT_DIR would make every query here read that other
 * index. The root argument is the tree, so those three variables are dropped. */
function gitEnv() {
  const env = { ...process.env };
  delete env.GIT_DIR;
  delete env.GIT_INDEX_FILE;
  delete env.GIT_WORK_TREE;
  return env;
}

function git(root, args) {
  return execFileSync("git", ["-c", "core.quotepath=false", ...args], {
    cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, env: gitEnv(),
  });
}

function trackedFiles(root) {
  const norm = p => p.split(path.sep).join("/");
  const out = git(root, ["ls-files", "-co", "--exclude-standard", "-z"]).split("\0").filter(Boolean);
  const set = new Set(out.map(norm));
  /* A staged deletion is gone from the index. If main still has the path, it counts,
   * so the gates that import the removed module are still named. */
  let mainOk = false;
  try { git(root, ["rev-parse", "--verify", "--quiet", "main"]); mainOk = true; }
  catch (e) { mainOk = false; }
  if (!mainOk) return set;
  let deleted = "", mainList = "";
  try { deleted = git(root, ["diff", "--name-only", "--diff-filter=D", "-z", "--cached"]); }
  catch (e) { deleted = ""; }
  try { mainList = git(root, ["ls-tree", "-r", "--name-only", "-z", "main"]); }
  catch (e) { mainList = ""; }
  const mainSet = new Set(mainList.split("\0").filter(Boolean).map(norm));
  for (const p of deleted.split("\0")) {
    const rel = norm(p);
    if (rel && mainSet.has(rel)) set.add(rel);
  }
  return set;
}

export function changedFiles(root, base = "main...HEAD") {
  const have = name => {
    try { git(root, ["rev-parse", "--verify", "--quiet", name]); return true; }
    catch (e) { return false; }
  };
  const lines = [];
  const b = base.includes("...") ? base.split("...")[0] : base;
  if (have(b)) {
    const diffArg = base.includes("...") ? base : `${base}...HEAD`;
    try { lines.push(git(root, ["diff", "--name-only", "-z", diffArg])); } catch (e) {}
    try { lines.push(git(root, ["diff", "--name-only", "-z", b, "HEAD"])); } catch (e) {}
  }
  try { lines.push(git(root, ["diff", "--name-only", "-z", "HEAD"])); } catch (e) {}
  try { lines.push(git(root, ["diff", "--name-only", "-z", "--cached"])); } catch (e) {}
  try { lines.push(git(root, ["ls-files", "--others", "--exclude-standard", "-z"])); } catch (e) {}
  const set = new Set();
  for (const block of lines) {
    for (const p of block.split("\0")) {
      if (p) {
        const norm = p.split(path.sep).join("/");
        if (!/^agy-brief-.*\.md$/i.test(norm)) set.add(norm);
      }
    }
  }
  return [...set].sort();
}

export function isRelayCode(file) {
  const f = file.replace(/\\/g, "/");
  return f === "src/relay.mjs" || f === "src/team-store.mjs" || f === "tests/relay-lab.mjs" || f.startsWith("relay/") || f.startsWith("shell/relay/");
}

export const SHARED = [
  "package.json",
  "package-lock.json",
  "electron-builder.js",
  "tools/package.mjs",
  "tools/release.mjs",
  "tests/relay-lab.mjs",
  "tests/scratch.mjs",
  "tools/gate-run.mjs",
  "tools/gates-for.mjs",
  "tools/engine-pin",
];

/* THE GATE TOOLS (rule 1): a diff confined to these runs their own legs
   and the floor at merge, and the next nightly is its whole run. A diff that mixes one of them with any other file fails closed
   as before. tests/area-shard.mjs is one of them: it spawns the
   tool's area listing for its shards rather than importing it, so no import edge reaches it. */
export const GATE_TOOLS = ["tools/gate-run.mjs", "tools/gates-for.mjs", "tests/gate-run.mjs",
  "tests/gates-for.mjs", "tools/child-cap.mjs", "tests/area-shard.mjs"];

const globCache = new Map();

function expandBraces(glob) {
  const m = /\{([^{}]+)\}/.exec(glob);
  if (!m) return [glob];
  const out = [];
  for (const p of m[1].split(",")) out.push(...expandBraces(glob.slice(0, m.index) + p + glob.slice(m.index + m[0].length)));
  return out;
}

function globOne(glob, file) {
  let re = globCache.get(glob);
  if (!re) {
    let src = "^";
    let i = 0;
    while (i < glob.length) {
      if (glob.startsWith("**/", i)) { src += "(?:.*/)?"; i += 3; continue; }
      if (glob.startsWith("**", i)) { src += ".*"; i += 2; continue; }
      const c = glob[i];
      if (c === "*") { src += "[^/]*"; i++; continue; }
      if (c === "?") { src += "[^/]"; i++; continue; }
      src += c.replace(/[.+^${}()|[\]\\]/g, "\\$&");
      i++;
    }
    re = new RegExp(src + "$");
    globCache.set(glob, re);
  }
  return re.test(file);
}

/* One relative glob. ** crosses directories, * stays in one, {a,b} is either. */
export function globMatches(glob, rel) {
  const file = String(rel || "").replace(/\\/g, "/");
  if (!file || file.endsWith("/")) return false;
  if (glob === "**" || glob === "**/*") return true;
  return expandBraces(String(glob)).some(g => globOne(g, file));
}

/* Legs that judge a tree file's bytes. A diff touching a glob selects the leg. A leg's own source is not listed.
   engine/pinned is not tracked here, so no glob names it. */
export const SCANS = {
  "tests/control-bytes.mjs": ["**/*.{js,mjs,cjs}"],
  "tests/team-lock.mjs": ["shell/main.js"],
  "tests/team-choose.mjs": ["shell/main.js"],
  "tests/team-leave.mjs": ["shell/main.js"],
  "tests/no-crash-dialog.mjs": ["tests/crash-guard.cjs", "tests/shell-door.mjs"],
  "tests/icons.mjs": ["ui/icons.js", "tools/icons/index.md", "ui/app.js", "ui/index.html", "tests/fixtures/studio-two-tone-parts.json"],
  "tests/page-names.mjs": ["ui/app.js"],
  "tests/import-page.mjs": ["ui/app.js", "ui/import-page.js", "ui/import-field.js", "ui/cutting.js", "src/reading.mjs", "src/studio.mjs", "src/typing-kept.cjs"],
  "tests/import-marks.mjs": ["ui/cutting.js", "src/reading.mjs", "src/source.mjs", "src/import.mjs", "src/studio.mjs"],
  "tests/call-shape.mjs": ["tests/polish.mjs", "ui/app.js", "ui/lang.js"],
  "tests/archive-page.mjs": ["ui/app.js", "ui/archive-page.js", "ui/page-table.js", "ui/row-walk.js", "src/revision-story.mjs", "src/studio.mjs"],
  "tests/card-life-wiring.mjs": ["shell/main.js", "shell/preload.js", "ui/app.js", "ui/lang.js", "src/studio.mjs"],
  "tests/tick-label.mjs": ["ui/index.html", "ui/app.js"],
  "tests/licence.mjs": ["packaging/license_en.txt", "packaging/license_pl.txt", "ui/lang.js", "packaging/*"],
  "tests/linux-build.mjs": ["packaging/etiuda-studio.ico", "shell/main.js"],
  "tests/release-linux.mjs": ["tools/release.mjs", "tools/release-linux.mjs", "tools/linux-test.cjs", "tools/pack-update.cjs", "electron-builder.js"],
  "tests/format-said.mjs": ["ui/lang.js"],
  "tests/editor-sticky.mjs": ["ui/index.html"],
  "tests/thread-electron.mjs": ["src/**/*.{mjs,js,cjs}"],
  "tests/lang-reached.mjs": ["ui/lang.js", "ui/**/*.{mjs,js,cjs,html}", "src/**/*.{mjs,js,cjs,html}", "shell/**/*.{mjs,js,cjs,html}"],
  "tests/bulk-wiring.mjs": ["shell/main.js", "shell/preload.js", "ui/app.js", "ui/lang.js", "src/studio.mjs", "electron-builder.js", "tools/import.mjs", "tools/export-csv.mjs", "ui/index.html"],
  "tests/cards-reapplied.mjs": ["ui/index.html"],
  "tests/launch-mark.mjs": ["ui/app.js", "ui/turning.js", "ui/logo.js", "ui/repertoire-home.js", "shell/main.js", "packaging/etiuda-studio.ico", "packaging/installer/installerSidebar.bmp", "packaging/installer/installerHeader.bmp"],
  "tests/chosen-said.mjs": ["ui/app.js", "shell/preload.js"],
  "tests/words-studio.mjs": ["ui/app.js", "src/studio.mjs", "src/lint-said.mjs", "ui/lang.js"],
  "tests/install-plan-selftest.mjs": ["electron-builder.js", "package.json"],
  "tests/rename-once.mjs": ["ui/app.js"],
  "tests/leftovers-page.mjs": ["ui/app.js"],
  "tests/cover-enter.mjs": ["ui/app.js"],
  "tests/import-name.mjs": ["shell/main.js"],
  "tests/join-live.mjs": ["shell/main.js"],
  /* the whole invitation end to end: it loads the shell, the service's Worker and its requests by a joined path */
  "tests/invite-e2e.mjs": ["shell/main.js", "service/licence/worker.mjs", "service/licence/core.mjs", "service/licence/requests.mjs", "src/wire.cjs",
    "src/licence-client.mjs", "src/studio.mjs", "src/relay.mjs"],
  "tests/answer-unopened.mjs": ["shell/main.js"],
  "tests/note-phrases.mjs": ["ui/lang.js", "ui/app.js"],
  "tests/chain-split.mjs": ["package.json"],
  "tests/team-wraps.mjs": ["tools/engine-pin"],
  "tests/licence-page.mjs": ["ui/app.js"],
  /* board 980, stage door: the leg loads the door and the client by a joined path, and reads the shell, the page and its bridge as text;
     it loads the shell itself and paints the page's door and Account in both languages */
  "tests/sign-in.mjs": ["src/wire.cjs", "src/licence-client.mjs", "service/licence/requests.mjs", "shell/main.js", "shell/preload.js", "ui/app.js",
    "ui/lang.js", "ui/index.html"],
  /* decision 49, the managed installation's policy: the leg reads the reader, the client, the page and the shell as text to plant them
     in memory, and loads the shell and the page stand-in by joined paths */
  /* decision 49, the stand-in for reg.exe: the leg reads every leg's text for its import, and loads the shell and its one read */
  "tests/reg-stand-held.mjs": ["tests/*.{mjs,cjs,js}", "shell/main.js", "src/ai-policy.cjs", "src/policy-read.cjs", "src/managed-policy.cjs", "src/update-want.cjs", "src/customer-ai.mjs"],
  "tests/managed-policy.mjs": ["src/managed-policy.cjs", "src/ai-policy.cjs", "src/policy-read.cjs", "ui/settings-and-signin.js", "tests/reg-stand.cjs", "src/licence-client.mjs", "shell/main.js", "ui/app.js", "ui/lang.js", "tests/page-stand-in.mjs"],
  /* decision 49, section 11.11: the leg reads the client as text to plant it in memory, and loads requests.mjs, the interface it rebuilds bytes from */
  "tests/managed-access.mjs": ["src/licence-client.mjs", "src/managed-policy.cjs", "service/licence/requests.mjs"],
  /* board 980, stage 3: the leg reads the shell's seat pass as text */
  "tests/desk-seats.mjs": ["shell/main.js", "service/licence/requests.mjs"],
  /* board 980, stage H: the leg loads Studio's client and the service's core by joined paths, and reads the shell's check as text */
  /* the sign-in lab's seam: the leg loads the door, the client and the licence by joined paths, from the tree and from a copy under
     app.asar, and slices the shell's relayRootsNow out of its text */
  "tests/signin-lab.mjs": ["src/signin-lab.cjs", "src/wire.cjs", "src/licence-client.mjs", "src/licence.mjs", "shell/main.js", "service/licence/*.{mjs,sql}", "tools/engine-pin"],
  /* the account's picture and name: the leg loads the door and the client by joined paths, the shell from a scratch copy of the tree
     (shell/, src/, ui/, service/licence/ and the pin), and reads the page and its rules as text */
  "tests/account-picture.mjs": ["src/wire.cjs", "src/licence-client.mjs", "shell/*.{js,cjs,mjs,html}", "src/*.{mjs,cjs,js}", "ui/app.js", "ui/lang.js", "ui/index.html",
    "service/licence/*.{mjs,sql}", "tools/engine-pin", "tests/page-stand-in.mjs", "tests/seated.mjs", "tests/plant-copy.mjs", "tests/plants-tree.mjs"],
  "tests/signin-renewal.mjs": ["src/licence-client.mjs", "src/desk-seat.mjs", "src/licence.mjs", "src/engine.mjs", "service/licence/*.{mjs,sql}", "shell/main.js", "tools/engine-pin"],
  "tests/signin-pinned.mjs": ["service/licence/*.{mjs,sql}", "tools/engine-pin", "src/licence.mjs", "tests/d1-stand-in.mjs", "tests/scratch.mjs", "tests/fixtures/signin-answers.json"],
  "tests/fade-off.mjs": ["ui/index.html", "src/*.{mjs,cjs,js}", "shell/*.{js,cjs,mjs,html}", "ui/app.js", "ui/lang.js", "ui/icons.js"],
  "tests/projects-band.mjs": ["ui/index.html", "ui/app.js"],
  "tests/lint-suggest.mjs": ["ui/app.js", "ui/lang.js", "shell/main.js", "shell/preload.js"],
  "tests/rev-dated.mjs": ["ui/app.js"],
  "tests/workbook.mjs": ["src/studio.mjs"],
  "tests/card-next.mjs": ["shell/main.js", "shell/preload.js", "ui/app.js", "ui/lang.js"],
  "tests/studio-key.mjs": ["ui/index.html", "tools/icons/backup.svg"],
  "tests/studio-about.mjs": ["ui/index.html", "shell/main.js", "shell/preload.js", "src/**/*.{mjs,js,cjs,html}"],
  "tests/import-sense.mjs": ["src/review.mjs", "shell/main.js"],
  "tests/paths-map.mjs": ["shell/main.js", "shell/preload.js", "ui/app.js", "ui/next-replies.js", "ui/index.html", "ui/keys.js", "ui/lang.js", "src/studio.mjs"],
  "tests/replies-boxes.mjs": ["ui/app.js"],
  "tests/release.mjs": ["tools/release.mjs", "src/licence.mjs", "packaging/license_en.txt", "tools/sellable.mjs", "tools/test-service.cjs", "tools/pack-update.cjs", "electron-builder.js"],
  "tests/test-service.mjs": ["tools/test-service.cjs", "tools/pack-update.cjs", "src/signin-lab.cjs", "electron-builder.js", "tools/package.mjs", "tools/sellable.mjs", "shell/main.js", "ui/app.js", "ui/index.html", "ui/lang.js"],
  "tests/licence-studio.mjs": ["service/licence/schema.sql"],
  /* reads shell/main.js as text for the check's wiring and the Remove press's code */
  "tests/erased-desks.mjs": ["shell/main.js"],
  "tests/plants-drop.mjs": ["src/**", "shell/**", "ui/**"],
  "tests/import-oracle.mjs": ["src/*.{mjs,js,cjs,html}", "shell/*.{mjs,js,cjs,html}", "ui/*.{mjs,js,cjs,html}"],
  "tests/follow-desk.mjs": ["ui/index.html"],
  "tests/drift.mjs": ["tools/pre-commit", "tools/engine-pin", "tools/engine-modules.txt"],
  "tests/machine-lock.mjs": ["tools/machine-lock.mjs"],
  "tests/format-pass.mjs": ["src/*.mjs", "ui/app.js", "shell/main.js", "shell/preload.js", "ui/lang.js"],
  "tests/sbom.mjs": ["package.json", "package-lock.json", "tools/engine-pin"],
  "tests/strength-and-policy.mjs": ["ui/app.js", "tools/sign.mjs", "shell/main.js", "tools/engine-modules.txt", "shell/preload.js"],
  "tests/few-forms.mjs": ["ui/lang.js"],
  "tests/ipc-coerce.mjs": ["shell/main.js", "shell/preload.js"],
  "tests/no-model.mjs": ["package.json", "shell/main.js", "shell/preload.js", "packaging/license_en.txt", "packaging/license_pl.txt", "ui/**", "src/**", "service/licence/requests.mjs"],
  "tests/launch-door.mjs": ["tests/**/*.{mjs,js,cjs}", "tools/**/*.{mjs,js,cjs}", ".github/workflows/gates.yml", ".github/workflows/hosted-area.yml"],
  /* reads the hosted workflow as text (as8) */
  "tests/area-shard.mjs": [".github/workflows/hosted-area.yml"],
  "tests/licence-handling.mjs": ["src/licence.mjs"],
  "tests/update-studio.mjs": ["src/update-want.cjs", "src/update-run.cjs", "src/wire.cjs", "src/licence.mjs", "src/managed-policy.cjs", "shell/main.js", "shell/preload.js", "tools/sign.mjs", "tests/seated.mjs"],
  "tests/leak-hunt.mjs": ["tools/engine-pin"],
  "tests/sign-check.mjs": ["tools/sign.mjs"],
  /* Stripe's two secrets (the payment design, B2): the leg spawns the tool through a driver, and reads pay-stripe.mjs and wrangler.toml as text. */
  "tests/stripe-secrets.mjs": ["tools/sign.mjs", "tools/wrangler.mjs", "tools/publish.mjs", "service/licence/pay-stripe.mjs", "service/licence/pay.mjs", "service/licence/wrangler.toml"],
  "tests/shell-guards.mjs": ["ui/lang.js", "ui/app.js", "tools/package.mjs", "shell/main.js", "shell/preload.js", "ui/*.{js,html}"],
  "tests/licence-service.mjs": ["service/licence/schema.sql", "service/licence/worker.mjs", "service/licence/request-vector.json", "service/licence/wrangler.toml", "src/wire.cjs", "tests/fixtures/e6-base/**"],
  "tests/licence-migrations.mjs": ["service/licence/migrations/**", "service/licence/schema.sql"],
  /* The payment route (the Paddle design, B1): its legs load the service by joined paths and copy these files for each plant. */
  "tests/licence-stripe.mjs": ["service/licence/*.{mjs,sql}", "service/licence/scripts/attach-seats.mjs", "src/licence.mjs", "tools/engine-pin"],
  "tests/licence-paddle.mjs": ["service/licence/*.{mjs,sql}", "service/licence/scripts/attach-seats.mjs", "src/licence.mjs", "tools/engine-pin"],
  "tests/privacy-sends.mjs": ["packaging/license_en.txt", "packaging/license_pl.txt", "service/licence/*", "src/licence-client.mjs"],
  "tests/licence-invariants.mjs": ["service/licence/*", "tests/licence-service.mjs", "tests/fixtures/door-relays.json"],
  /* The service run in workerd by wrangler dev (board 980): its modules load by joined paths and its runtime settings are read
     from wrangler.toml as text, so the reads are named here. */
  "tests/licence-workerd.mjs": ["service/licence/*.{mjs,sql}", "service/licence/wrangler.toml", "tests/fixtures/licence-workerd-entry.mjs", "src/licence.mjs", "tools/engine-pin"],
  "tests/system-roots.mjs": ["src/wire.cjs"],
  "tests/sellable.mjs": ["src/licence.mjs", "packaging/license_en.txt", "package.json", "tests/installer.mjs", "tests/update-install.mjs", "tests/*.{mjs,js}", "tools/*.{mjs,js}", "tools/release.mjs", "tools/package.mjs"],
  "tests/relay-studio.mjs": ["shell/main.js", "ui/app.js"],
  "tests/studio-installer-mends.mjs": ["electron-builder.js", "shell/main.js", "packaging/installer-pages.nsh", "packaging/installer/allusers-folder.nsh", "tools/engine-modules.txt", "tools/engine-pin"],
  "tests/allusers-folder.mjs": ["packaging/installer/allusers-folder.nsh", "packaging/installer-pages.nsh", "tools/patch-nsis.cjs", "docs/silent-install.md", "package-lock.json"],
  "tests/nsis-compile.mjs": ["packaging/*.nsh", "packaging/installer/allusers-folder.nsh", "electron-builder.js", "tools/patch-nsis.cjs", "tools/engine-pin", "package-lock.json"],
  /* The files' Worker is loaded by a joined path and planted in a scratch copy. */
  "tests/files-worker.mjs": ["service/files/*.{mjs,toml}", "tests/plant-copy.mjs", "tests/plants-tree.mjs"],
  /* The same Worker run in workerd by wrangler dev, its settings read from wrangler.toml as text. */
  "tests/files-workerd.mjs": ["service/files/*.{mjs,toml}", "tools/wrangler.mjs"],
  /* The release command is loaded by a joined path and planted in a scratch copy; the files' Worker answers its stand-in addresses. */
  "tests/release-update.mjs": ["tools/release-update.mjs", "tools/wrangler.mjs", "service/files/*.{mjs,toml}", "service/licence/wrangler.toml",
    "tools/sign.mjs", "service/licence/scripts/target.mjs", "tests/plant-copy.mjs", "tests/plants-tree.mjs", "tests/scratch.mjs"],
  /* electron-builder.js is loaded in a child by a joined path, and the tools are planted in a scratch copy. */
  "tests/pack-update.mjs": ["tools/pack-update.cjs", "tools/sellable.mjs", "electron-builder.js", "tools/test-identity.cjs", "tools/electron-builder-test.cjs",
    "src/update-want.cjs", "tools/engine-modules.txt", "tools/engine-pin", "tests/plant-copy.mjs", "tests/plants-tree.mjs"],
  "tests/flags.mjs": ["src/flags.mjs", "src/studio.mjs", "src/publish.mjs", "src/review.mjs", "src/format-fields.mjs", "src/engine.mjs", "ui/app.js", "tools/engine-modules.txt"],
};

/* A diff that adds, removes or renames a file under tests/ changes what the chains must list, so it selects chain-split,
   whatever else the diff selects. A file counts as added or removed where its
   presence at the base and on disk differ; a base that cannot be read selects it for any test file. */
export function testsListChanged(root, files, base = "main") {
  const list = (files || []).map(f => String(f).replace(/\\/g, "/")).filter(f => f.startsWith("tests/"));
  if (!list.length) return false;
  const ref = String(base || "main").split("...")[0] || "main";
  let atBase;
  try { atBase = new Set(git(root, ["ls-tree", "-r", "--name-only", "-z", ref, "--", "tests"]).split("\0").filter(Boolean)); }
  catch (e) { return true; }
  return list.some(f => atBase.has(f) !== fs.existsSync(path.join(root, f)));
}

export function isGateToolsOnly(files) {
  const list = (files || []).map(f => String(f).replace(/\\/g, "/"));
  return list.length > 0 && list.every(f => GATE_TOOLS.includes(f));
}

export function isSharedCode(file) {
  const f = file.replace(/\\/g, "/");
  if (SHARED.includes(f)) return true;
  if (f === "wrangler.toml" || f.endsWith("/wrangler.toml") || f.endsWith(".toml")) return true;
  if (f.startsWith("tools/package") || f.startsWith("tools/release") || f.startsWith("tools/build")) return true;
  return false;
}

export function isProductFile(file) {
  const f = file.replace(/\\/g, "/");
  return f.startsWith("src/") || f.startsWith("shell/") || f.startsWith("relay/") || f.startsWith("ui/") || f.startsWith("engine/") || f === "package.json";
}

export function relOf(root, abs) {
  if (typeof abs !== "string" || !abs) return null;
  let r;
  try { r = path.resolve(abs); } catch (e) { return null; }
  const rel = path.relative(root, r).split(path.sep).join("/");
  if (!rel || rel.startsWith("../") || rel === ".." || path.isAbsolute(rel)) return null;
  if (rel === "node_modules" || rel.startsWith("node_modules/") || rel.includes("/node_modules/")) return null;
  return rel;
}

function inside(root, abs) {
  const rel = relOf(root, abs);
  return rel === null ? null : { abs: path.resolve(abs), rel };
}

/* Comments become spaces. String and template literals become "\uE000n\uE001". Regex literals
 * stay, so a slash in a regex is not a division and not a string. */
export function lex(src) {
  const strings = [];
  let out = "";
  let i = 0;
  const n = src.length;
  let prev = "";
  const regexOk = () => prev === "" || /[({\[,=:[!&|?{};+\-*%<>~^]$/.test(prev)
    || /\b(return|typeof|case|of|in|do|else|void|delete|new|throw|yield|await)$/.test(prev);
  const pushStr = s => {
    const id = strings.length;
    strings.push(s);
    out += '"\uE000' + id + '\uE001"';
    prev = "x";
  };
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === "/" && d === "/") { while (i < n && src[i] !== "\n") i++; out += " "; prev = ""; continue; }
    if (c === "/" && d === "*") {
      i += 2;
      while (i < n && !(src[i] === "*" && src[i + 1] === "/")) i++;
      i = Math.min(n, i + 2); out += " "; prev = ""; continue;
    }
    if (c === "'" || c === '"') {
      const q = c; let s = ""; i++;
      while (i < n && src[i] !== q) {
        if (src[i] === "\\") { s += src[i + 1] === "n" ? "\n" : src[i + 1] || ""; i += 2; continue; }
        s += src[i++];
      }
      i++; pushStr(s); continue;
    }
    if (c === "`") {
      let s = ""; i++;
      while (i < n && src[i] !== "`") {
        if (src[i] === "\\") { s += src[i + 1] || ""; i += 2; continue; }
        if (src[i] === "$" && src[i + 1] === "{") { s += "${"; i += 2; continue; }
        s += src[i++];
      }
      i++; pushStr(s); continue;
    }
    if (c === "/" && regexOk()) {
      out += c; i++; prev = c;
      let cls = false;
      while (i < n) {
        const ch = src[i];
        out += ch;
        if (ch === "\\") { if (i + 1 < n) { out += src[i + 1]; i += 2; continue; } }
        if (ch === "[") cls = true; else if (ch === "]") cls = false;
        else if (ch === "/" && !cls) { i++; break; }
        else if (ch === "\n") break;
        i++;
      }
      while (/[a-z]/i.test(src[i] || "")) { out += src[i++]; }
      prev = "x"; continue;
    }
    out += c;
    if (/\s/.test(c)) { i++; continue; }
    if (/[\w$]/.test(c)) {
      let w = c; i++;
      while (i < n && /[\w$]/.test(src[i])) w += src[i++];
      out += w.slice(1); prev = w; continue;
    }
    prev = c; i++;
  }
  return { masked: out, strings };
}

function depthSplit(text, sep) {
  const parts = [];
  let depth = 0, cur = "", i = 0, quote = false;
  while (i < text.length) {
    const c = text[i];
    if (c === '"') {
      if (text.slice(i).startsWith('"\uE000')) {
        const end = text.indexOf('\uE001"', i);
        if (end > -1) { cur += text.slice(i, end + '\uE001"'.length); i = end + '\uE001"'.length; continue; }
      }
    }
    if (c === "(" || c === "[" || c === "{") depth++;
    else if (c === ")" || c === "]" || c === "}") depth = Math.max(0, depth - 1);
    if (depth === 0 && text.startsWith(sep, i)) {
      parts.push(cur); cur = ""; i += sep.length; continue;
    }
    cur += c; i++;
  }
  parts.push(cur);
  return parts;
}

function matching(text, openIdx, open, close) {
  let depth = 0;
  for (let i = openIdx; i < text.length; i++) {
    if (text.startsWith('"\uE000', i)) {
      const end = text.indexOf('\uE001"', i);
      if (end > -1) { i = end + 1; continue; }
    }
    if (text[i] === open) depth++;
    else if (text[i] === close) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function eachHead(masked, headRe, fn) {
  headRe.lastIndex = 0;
  let m;
  while ((m = headRe.exec(masked))) {
    const paren = m.index + m[0].length - 1;
    if (masked[paren] !== "(") continue;
    const end = matching(masked, paren, "(", ")");
    if (end < 0) continue;
    fn(masked.slice(paren + 1, end), m.index, end);
    headRe.lastIndex = end + 1;
  }
}

function strLit(expr, strings) {
  const m = /^\s*"\uE000(\d+)\uE001"\s*$/.exec(expr);
  return m ? strings[+m[1]] : null;
}

function fileUrlToPath(u) {
  let p = decodeURIComponent(u.pathname);
  if (/^\/[A-Za-z]:/.test(p)) p = p.slice(1);
  return p;
}

/* DEP-RECORD: while a file is analysed, every read of a file and every existence or kind probe is
 * noted with what it saw, into every active recorder. A stored analysis is reused only while each
 * noted path still looks the same, so a read or a probe made here goes through readDep or probeDep. */
const recorders = [];

function textSig(text) {
  return "h:" + crypto.createHash("sha1").update(text).digest("hex");
}

function kindOf(p) {
  try {
    const st = fs.statSync(p, { throwIfNoEntry: false });
    if (!st) return "missing";
    return st.isFile() ? "file" : st.isDirectory() ? "dir" : "other";
  } catch (e) { return "missing"; }
}

function noteDep(key, sig) {
  for (const r of recorders) {
    const had = r.get(key);
    if (had === undefined) r.set(key, sig);
    else if (had !== sig) r.set(key, null);
  }
}

function readDep(p) {
  const key = "r|" + path.resolve(p);
  let text;
  try { text = fs.readFileSync(p, "utf8"); }
  catch (e) {
    if (recorders.length) noteDep(key, "x:" + kindOf(p));
    throw e;
  }
  if (recorders.length) noteDep(key, textSig(text));
  return text;
}

function probeDep(p) {
  const kind = kindOf(p);
  if (recorders.length && typeof p === "string") noteDep("p|" + path.resolve(p), kind);
  return kind;
}

/* TRACKED-MISSING: set by analyzeTree. A path in this set counts when the file is gone. */
let knownNow = new Set();
let knownRoot = null;

function knownFile(p) {
  if (!knownRoot) return false;
  const rel = relOf(knownRoot, p);
  return !!(rel && knownNow.has(rel));
}

function resolveExisting(abs) {
  const tryOne = p => {
    if (probeDep(p) === "file") return p;
    if (knownFile(p)) return p;
    return null;
  };
  const direct = tryOne(abs);
  if (direct) return direct;
  for (const e of [".mjs", ".js", ".cjs", ".json"]) {
    const hit = tryOne(abs + e);
    if (hit) return hit;
  }
  for (const e of ["/index.mjs", "/index.js", "/index.cjs"]) {
    const hit = tryOne(abs + e);
    if (hit) return hit;
  }
  if (probeDep(abs) === "dir") return abs;
  if (knownRoot) {
    const rel = relOf(knownRoot, abs);
    if (rel) {
      const prefix = rel.endsWith("/") ? rel : rel + "/";
      for (const t of knownNow) if (t.startsWith(prefix)) return abs;
    }
  }
  return null;
}

/* FOLD-ORDER: a module's env is the same whichever file reached it first. The stack holds only the modules
 * above this one; an env folded while one of them was cut short is not kept, and a kept env is reused only
 * where no module its fold entered is on the stack, replaying the reads and probes it made. */
const envCache = new Map();
const envBuilding = new Map();
const envMeta = new Map();
const foldFrames = [];

function foldCut(dep, stack) {
  const frame = foldFrames[foldFrames.length - 1];
  if (!frame) return;
  frame.minCut = Math.min(frame.minCut, stack.get(dep));
  frame.reach.add(dep);
}


/* OUTSIDE-ROOT: every name built from a path outside the tree is outside it too, so resolveSpec
 * refuses it before probing. A probe of a share or a missing drive can stall for seconds. */
function outsideRoot(root, abs) {
  const rel = path.relative(root, path.resolve(abs));
  return rel === ".." || rel.startsWith(".." + path.sep) || path.isAbsolute(rel);
}

function resolveSpec(fromFile, spec, root, env) {
  if (!spec || spec.startsWith("node:") || spec.startsWith("data:")) return null;
  if (spec.startsWith("file:")) {
    try { return resolveExisting(fileUrlToPath(new URL(spec))); } catch (e) { return null; }
  }
  let abs;
  if (path.isAbsolute(spec)) abs = spec;
  else if (spec.startsWith(".")) abs = path.resolve(path.dirname(fromFile), spec);
  else {
    const fromKey = fromFile ? path.resolve(fromFile) : null;
    env = env || (fromKey ? envBuilding.get(fromKey) || envCache.get(fromKey) : null);
    let pinned = env && env.get("PINNED");
    const fromRel = fromFile ? relOf(root, fromFile) : null;
    const underPinnedTree = fromRel && fromRel.startsWith("engine/pinned/");
    if (!pinned && underPinnedTree) {
      pinned = path.join(root, "engine", "pinned");
    }
    if (typeof pinned === "string") { /* plant:pinned-resolve */
      const underPinned = path.resolve(pinned, spec);
      if (resolveExisting(underPinned)) abs = underPinned;
    }
    if (!abs && !underPinnedTree) {
      const under = path.resolve(root, spec);
      if (!outsideRoot(root, under) && resolveExisting(under)) abs = under;
      else return null;
    }
  }
  if (typeof abs !== "string" || outsideRoot(root, abs)) return null;
  const hit = resolveExisting(abs);
  if (!hit) return null;
  if (!relOf(root, hit)) return null;
  return hit;
}

function splitTernary(expr) {
  let depth = 0, q = -1;
  for (let i = 0; i < expr.length; i++) {
    if (expr.startsWith('"\uE000', i)) {
      const end = expr.indexOf('\uE001"', i);
      if (end > -1) { i = end + 1; continue; }
    }
    const c = expr[i];
    if (c === "(" || c === "[" || c === "{") depth++;
    else if (c === ")" || c === "]" || c === "}") depth = Math.max(0, depth - 1);
    else if (c === "?" && depth === 0 && expr[i + 1] !== "." && expr[i + 1] !== "?") { q = i; break; }
  }
  if (q < 0) return null;
  depth = 0;
  for (let i = q + 1; i < expr.length; i++) {
    if (expr.startsWith('"\uE000', i)) {
      const end = expr.indexOf('\uE001"', i);
      if (end > -1) { i = end + 1; continue; }
    }
    const c = expr[i];
    if (c === "(" || c === "[" || c === "{") depth++;
    else if (c === ")" || c === "]" || c === "}") depth = Math.max(0, depth - 1);
    else if (c === "?" && depth === 0 && expr[i + 1] !== "." && expr[i + 1] !== "?") return null;
    else if (c === ":" && depth === 0 && expr[i + 1] !== ":") {
      return { cond: expr.slice(0, q).trim(), a: expr.slice(q + 1, i).trim(), b: expr.slice(i + 1).trim() };
    }
  }
  return null;
}

/* A template whose ${...} parts are names already folded (`${ROOT}/kplant/fx3/tpl.json`). */
function foldTemplate(raw, env) {
  if (!raw.includes("${")) return raw;
  let out = "", i = 0, any = false;
  while (i < raw.length) {
    const at = raw.indexOf("${", i);
    if (at < 0) { out += raw.slice(i); break; }
    out += raw.slice(i, at);
    let depth = 1, j = at + 2;
    while (j < raw.length && depth > 0) {
      const c = raw[j];
      if (c === "{") depth++;
      else if (c === "}") depth--;
      if (depth > 0) j++;
    }
    if (depth !== 0) return null;
    const name = raw.slice(at + 2, j).trim();
    const v = env.has(name) ? env.get(name) : undefined;
    if (typeof v !== "string") return null;
    out += v;
    any = true;
    i = j + 1;
  }
  return any ? out : raw;
}

function evalExpr(expr, env, strings, fileAbs) {
  expr = String(expr || "").trim();
  if (!expr) return undefined;
  if (env.has(expr)) return env.get(expr);
  const lit = strLit(expr, strings);
  if (lit !== null) {
    if (lit.includes("${")) {
      const folded = foldTemplate(lit, env);
      if (typeof folded === "string") return folded;
    }
    return lit;
  }
  if (expr === "import.meta.dirname" || expr === "__dirname") return path.dirname(fileAbs);
  if (expr === "import.meta.filename" || expr === "__filename") return fileAbs;
  if (expr === "import.meta.url") return pathToFileURL(fileAbs).href;
  if (expr === "process.execPath") return process.execPath;

  const hrefAt = expr.lastIndexOf(".href");
  if (hrefAt > 0 && !expr.slice(hrefAt + 5).trim()) {
    const inner = evalExpr(expr.slice(0, hrefAt), env, strings, fileAbs);
    if (typeof inner === "string") {
      try { return pathToFileURL(inner).href; } catch (e) { return inner; }
    }
  }
  const pathAt = expr.lastIndexOf(".pathname");
  if (pathAt > 0) {
    const inner = evalExpr(expr.slice(0, pathAt), env, strings, fileAbs);
    if (typeof inner === "string") return inner;
  }

  const tern = splitTernary(expr);
  if (tern) {
    const bv = evalExpr(tern.b, env, strings, fileAbs);
    if (/process\.env\b/.test(tern.cond) && typeof bv === "string") return bv;
    const av = evalExpr(tern.a, env, strings, fileAbs);
    if (typeof av === "string" && av === bv) return av;
    return undefined;
  }

  const plus = depthSplit(expr, "+").map(s => s.trim()).filter(Boolean);
  if (plus.length > 1 && plus.every(p => p !== expr.trim())) {
    const vals = plus.map(p => evalExpr(p, env, strings, fileAbs));
    if (vals.every(v => typeof v === "string")) return vals.join("");
    return undefined;
  }

  if (/^new\s+URL\s*\(/.test(expr)) {
    const open = expr.indexOf("(");
    const close = matching(expr, open, "(", ")");
    if (close < 0) return undefined;
    const args = depthSplit(expr.slice(open + 1, close), ",").map(s => s.trim());
    const spec = evalExpr(args[0], env, strings, fileAbs);
    if (typeof spec !== "string") return undefined;
    const base = args[1] ? evalExpr(args[1], env, strings, fileAbs) : pathToFileURL(fileAbs).href;
    try { return fileUrlToPath(new URL(spec, typeof base === "string" ? base : pathToFileURL(fileAbs).href)); }
    catch (e) { return undefined; }
  }

  const call = /^([A-Za-z_$][\w$.]*)\s*\(/.exec(expr);
  if (call && matching(expr, call[0].length - 1, "(", ")") === expr.length - 1) {
    const open = call[0].length - 1;
    const args = depthSplit(expr.slice(open + 1, expr.length - 1), ",").map(s => s.trim()).filter(s => s !== "");
    const vals = args.map(a => evalExpr(a, env, strings, fileAbs));
    return applyFn(call[1], vals, env, fileAbs);
  }
  return undefined;
}

function applyFn(name, args, env, fileAbs) {
  const base = name.split(".").pop();
  const pathFn = name === "path.join" || name === "path.resolve" || name === "path.normalize"
    || name === "path.posix.join" || name === "path.win32.join" || name.endsWith(".join") && name.startsWith("path")
    || env.get("__pathFns") && env.get("__pathFns").has(base) && !name.includes(".");
  if (name === "path.dirname" || (env.get("__pathFns") && env.get("__pathFns").has("dirname") && name === "dirname")) {
    return typeof args[0] === "string" ? path.dirname(args[0]) : undefined;
  }
  if (name === "fileURLToPath" || name === "url.fileURLToPath" || name.endsWith(".fileURLToPath")) {
    const a = args[0];
    if (typeof a !== "string") return undefined;
    if (a.startsWith("file:")) { try { return fileUrlToPath(new URL(a)); } catch (e) { return undefined; } }
    return a;
  }
  if (name === "pathToFileURL" || name.endsWith(".pathToFileURL")) {
    return typeof args[0] === "string" ? args[0] : undefined;
  }
  if (name === "at" || (env && env.get("__pathWrappers") && env.get("__pathWrappers").has(name))) {
    if (args.some(a => typeof a !== "string")) return undefined;
    const pinned = env && env.get("PINNED");
    const baseFolder = typeof pinned === "string" ? pinned : (env && env.get("__root") ? path.join(env.get("__root"), "engine", "pinned") : undefined);
    return baseFolder ? path.join(baseFolder, ...args) : undefined;
  }
  if (pathFn || name === "join" && env.get("__pathFns") && env.get("__pathFns").has("join")
      || name === "resolve" && env.get("__pathFns") && env.get("__pathFns").has("resolve")) {
    if (args.some(a => typeof a !== "string")) return undefined;
    if (name === "path.resolve" || name === "resolve" && env.get("__pathFns") && env.get("__pathFns").has("resolve") && name === "resolve")
      return path.resolve(...args);
    return path.join(...args);
  }
  if (name === "path.resolve") return args.every(a => typeof a === "string") ? path.resolve(...args) : undefined;
  /* arg("--entry", fallback) is the chain's value: the scripts run these gates with no flag,
   * so the fallback is the file esbuild then reads. */
  if (name === "arg") return typeof args[1] === "string" ? args[1] : undefined;
  return undefined;
}

function foldEnv(masked, strings, fileAbs, root, stack) {
  const key = path.resolve(fileAbs);
  stack = stack || new Map();
  const parent = foldFrames[foldFrames.length - 1];
  const meta = envMeta.get(key);
  if (meta && !meta.reach.some(r => stack.has(r))) {
    for (const [k, sig] of meta.deps) noteDep(k, sig);
    if (parent) for (const r of meta.reach) parent.reach.add(r);
    return envCache.get(key);
  }
  const depth = stack.size;
  const frame = { depth, minCut: Infinity, reach: new Set([key]) };
  const rec = new Map();
  const env = new Map();
  envBuilding.set(key, env);
  stack.set(key, depth);
  foldFrames.push(frame);
  recorders.push(rec);
  try { foldEnvOnce(masked, strings, fileAbs, root, stack, env); }
  finally {
    envBuilding.delete(key);
    recorders.pop();
    foldFrames.pop();
    stack.delete(key);
  }
  if (parent) {
    parent.minCut = Math.min(parent.minCut, frame.minCut);
    for (const r of frame.reach) parent.reach.add(r);
  }
  if (frame.minCut >= depth) {
    envCache.set(key, env);
    envMeta.set(key, { reach: [...frame.reach], deps: [...rec] });
  }
  return env;
}

function foldEnvOnce(masked, strings, fileAbs, root, stack, env) {
  env.set("__dirname", path.dirname(fileAbs));
  env.set("__filename", fileAbs);
  const pathFns = new Set();
  const modIsPath = id => {
    const s = strings[id];
    return s === "path" || s === "node:path" || s === "node:url" || s === "url";
  };
  const imp = /import\s+([A-Za-z_$][\w$]*)\s+from\s*"\uE000(\d+)\uE001"/g;
  let m;
  while ((m = imp.exec(masked))) {
    const s = strings[+m[2]];
    if (s === "path" || s === "node:path") env.set(m[1], "path");
  }
  const named = /import\s*\{([^}]+)\}\s*from\s*"\uE000(\d+)\uE001"/g;
  while ((m = named.exec(masked))) {
    if (!modIsPath(+m[2])) continue;
    if (strings[+m[2]] === "url" || strings[+m[2]] === "node:url") {
      for (const part of m[1].split(",")) {
        const as = part.trim();
        const name = (as.split(/\s+as\s+/).pop() || "").trim();
        if (name === "fileURLToPath" || name === "pathToFileURL") env.set("__url_" + name, true);
      }
      continue;
    }
    for (const part of m[1].split(",")) {
      const as = part.trim();
      const name = (as.split(/\s+as\s+/).pop() || "").trim();
      if (name) pathFns.add(name);
    }
  }
  const req = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*require\s*\(\s*"\uE000(\d+)\uE001"\s*\)/g;
  while ((m = req.exec(masked))) {
    const s = strings[+m[2]];
    if (s === "path" || s === "node:path") env.set(m[1], "path");
  }
  const reqNamed = /(?:const|let|var)\s*\{([^}]+)\}\s*=\s*require\s*\(\s*"\uE000(\d+)\uE001"\s*\)/g;
  while ((m = reqNamed.exec(masked))) {
    if (strings[+m[2]] !== "path" && strings[+m[2]] !== "node:path") continue;
    for (const part of m[1].split(",")) {
      const name = (part.trim().split(/\s*:\s*/).pop() || "").trim();
      if (name) pathFns.add(name);
    }
  }
  env.set("__pathFns", pathFns);

  const assignRe = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*/g;
  const found = [];
  while ((m = assignRe.exec(masked))) {
    if (masked[m.index + m[0].length] === "{") continue;
    const start = m.index + m[0].length;
    let i = start, depth = 0;
    while (i < masked.length) {
      if (masked.startsWith('"\uE000', i)) {
        const end = masked.indexOf('\uE001"', i);
        if (end > -1) { i = end + 2; continue; }
      }
      const c = masked[i];
      if (c === "(" || c === "[" || c === "{") depth++;
      else if (c === ")" || c === "]" || c === "}") depth = Math.max(0, depth - 1);
      else if ((c === ";" || c === "\n") && depth === 0) break;
      i++;
    }
    found.push([m[1], masked.slice(start, i).trim()]);
  }
  for (let pass = 0; pass < 8; pass++) {
    let grew = false;
    for (const [name, rhs] of found) {
      if (env.has(name)) continue;
      const v = evalExpr(rhs, env, strings, fileAbs);
      if (typeof v === "string") { env.set(name, v); grew = true; }
    }
    if (!grew) break;
  }
  /* A named import of a string constant: `import { ROOT } from "./x.mjs"`. The binding is the
   * value that module computed, so path.join(ROOT, "tools", "engine-pin") names that file. */
  const namedImp = /import\s*\{([^}]+)\}\s*from\s*"\uE000(\d+)\uE001"/g;
  let im;
  while ((im = namedImp.exec(masked))) {
    const spec = strings[+im[2]];
    if (!spec || spec.startsWith("node:")) continue;
    const hit = resolveSpec(fileAbs, spec, root);
    if (!hit || !isJs(hit)) continue;
    const dep = path.resolve(hit);
    if (stack.has(dep)) { foldCut(dep, stack); continue; }
    let text2;
    try { text2 = readDep(dep); } catch (e) { continue; }
    const lexed = lex(text2);
    const their = foldEnv(lexed.masked, lexed.strings, dep, root, stack);
    for (const part of im[1].split(",")) {
      const bits = part.trim().split(/\s+as\s+/);
      if (!bits[0]) continue;
      const remote = bits[0].trim();
      const local = (bits.length > 1 ? bits[1] : bits[0]).trim();
      if (!local || env.has(local)) continue;
      const v = their.get(remote);
      if (typeof v === "string") env.set(local, v);
    }
  }
  /* `const nodeRequire = createRequire(...)` then nodeRequire("./x.js") is a load. */
  const requireFns = new Set();
  const crBind = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*createRequire\s*\(/g;
  while ((m = crBind.exec(masked))) requireFns.add(m[1]);
  env.set("__requireFns", requireFns);
  /* `const E = require("./engine.js")` then E.ROOT, and `{ ROOT } = require(...)`. The
   * required module's string exports are the values, so path.join(E.ROOT, "shell") names
   * that directory. */
  const bindCjs = (local, spec, prop) => {
    if (!spec || spec.startsWith("node:") || spec === "fs" || spec === "path") return;
    const hit = resolveSpec(fileAbs, spec, root);
    if (!hit || !isJs(hit)) return;
    const ex = cjsStringExports(hit, root, stack);
    if (prop) {
      if (ex.has(prop.remote) && !env.has(local)) env.set(local, ex.get(prop.remote));
      return;
    }
    for (const [k, v] of ex) {
      const key = local + "." + k;
      if (!env.has(key)) env.set(key, v);
    }
  };
  const cjsNs = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*require\s*\(\s*"\uE000(\d+)\uE001"\s*\)/g;
  while ((m = cjsNs.exec(masked))) bindCjs(m[1], strings[+m[2]], null);
  const cjsDes = /(?:const|let|var)\s*\{([^}]+)\}\s*=\s*require\s*\(\s*"\uE000(\d+)\uE001"\s*\)/g;
  while ((m = cjsDes.exec(masked))) {
    const spec = strings[+m[2]];
    for (const part of m[1].split(",")) {
      const bits = part.trim().split(/\s*:\s*/);
      if (!bits[0]) continue;
      const remote = bits[0].trim();
      const local = (bits[bits.length - 1] || "").trim();
      if (!/^[A-Za-z_$][\w$]*$/.test(remote) || !/^[A-Za-z_$][\w$]*$/.test(local)) continue;
      bindCjs(local, spec, { remote });
    }
  }
  /* Assignments that join an export (path.join(E.ROOT, "tests", "test.js")) can fold only
   * after that export is in the env. */
  for (let pass = 0; pass < 8; pass++) {
    let grew = false;
    for (const [name, rhs] of found) {
      if (env.has(name)) continue;
      const v = evalExpr(rhs, env, strings, fileAbs);
      if (typeof v === "string") { env.set(name, v); grew = true; }
    }
    if (!grew) break;
  }
  const pathWrappers = new Set(["at"]);
  const fnWrapRe = /(?:function\s+([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{|(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>)/g;
  let fnM;
  while ((fnM = fnWrapRe.exec(masked))) {
    const fnName = fnM[1] || fnM[2];
    const brace = fnM.index + fnM[0].length - 1;
    if (brace < masked.length && masked[brace] === "{") {
      const end = matching(masked, brace, "{", "}");
      if (end > brace) {
        const body = masked.slice(brace, end + 1);
        if (body.includes("PINNED") && (body.includes("path.join") || body.includes("join"))) {
          pathWrappers.add(fnName);
        }
      }
    }
  }
  env.set("__pathWrappers", pathWrappers);
  env.set("__root", root);
  return env;
}

/* String values on module.exports, so a binding E.ROOT is the directory the tests join against. */
function cjsStringExports(abs, root, stack) {
  const dep = path.resolve(abs);
  const out = new Map();
  if (stack.has(dep)) { foldCut(dep, stack); return out; }
  let text;
  try { text = readDep(dep); } catch (e) { return out; }
  const lexed = lex(text);
  const their = foldEnv(lexed.masked, lexed.strings, dep, root, stack);
  const take = (key, expr) => {
    if (!/^[A-Za-z_$][\w$]*$/.test(key) || out.has(key)) return;
    let v = their.get(expr);
    if (typeof v !== "string") v = evalExpr(expr, their, lexed.strings, dep);
    if (typeof v === "string") out.set(key, v);
  };
  const masked = lexed.masked;
  const re = /module\s*\.\s*exports\s*=\s*\{/g;
  let m;
  while ((m = re.exec(masked))) {
    const open = m.index + m[0].length - 1;
    const end = matching(masked, open, "{", "}");
    if (end < 0) continue;
    for (const part of depthSplit(masked.slice(open + 1, end), ",")) {
      const t = part.trim();
      if (!t || t.startsWith("...")) continue;
      let depth = 0, colon = -1, i = 0;
      while (i < t.length) {
        if (t.startsWith('"\uE000', i)) {
          const e = t.indexOf('\uE001"', i);
          if (e > -1) { i = e + 2; continue; }
        }
        const c = t[i];
        if (c === "(" || c === "[" || c === "{") depth++;
        else if (c === ")" || c === "]" || c === "}") depth = Math.max(0, depth - 1);
        else if (c === ":" && depth === 0) { colon = i; break; }
        i++;
      }
      if (colon < 0) take(t, t);
      else take(t.slice(0, colon).trim(), t.slice(colon + 1).trim());
    }
  }
  return out;
}

function isJs(abs) {
  return /\.(mjs|js|cjs)$/.test(abs);
}

const analyzeCache = new Map();
const analyzeDeps = new WeakMap();
const trackedKeyCache = new WeakMap();

/* DISK-CACHE: one entry per analysed file holds what its analysis read or probed, each with what it
 * saw, and the result. The whole file counts only for the same root, tracked list and tool bytes.
 * A file that cannot be read or parsed is ignored and rewritten, by a temporary file and a rename. */
const DISK_VERSION = 1;
let disk = null;
const diskStats = { hits: 0, misses: 0, kindHits: 0, kindMisses: 0, file: "", loaded: false };

export function gatesForCacheStats() {
  return { ...diskStats };
}

function diskOpen(root, tracked) {
  if (process.env.ETIUDA_GATES_FOR_CACHE === "off") return null;
  let self;
  try { self = textSig(fs.readFileSync(SELF, "utf8")); } catch (e) { return null; }
  const rootAbs = path.resolve(root);
  const trackedSig = textSig([...tracked].sort().join("\0"));
  const base = process.env.ETIUDA_RUNS || os.tmpdir();
  const name = "gates-for-cache-" + crypto.createHash("sha1").update(rootAbs).digest("hex").slice(0, 16) + ".json";
  const file = path.join(base, name);
  let raw = null;
  try { raw = JSON.parse(fs.readFileSync(file, "utf8")); } catch (e) { raw = null; }
  const ok = !!raw && typeof raw === "object" && raw.v === DISK_VERSION && raw.root === rootAbs
    && raw.self === self && raw.tracked === trackedSig
    && !!raw.files && typeof raw.files === "object" && !!raw.kinds && typeof raw.kinds === "object";
  return {
    file, root: rootAbs, self, trackedSig, tracked,
    files: ok ? raw.files : {}, kinds: ok ? raw.kinds : {},
    out: {}, outKinds: {}, sigs: new Map(), kinds2: new Map(), dirty: !ok, loaded: ok, hits: 0, misses: 0, kindHits: 0, kindMisses: 0,
  };
}

/* A path under a folder that is not there is not there either, so most probes cost no stat. */
function kindBelow(d, p) {
  if (d.kinds2.has(p)) return d.kinds2.get(p);
  const up = path.dirname(p);
  const kind = up !== p && kindBelow(d, up) !== "dir" ? "missing" : kindOf(p);
  d.kinds2.set(p, kind);
  return kind;
}

function currentSig(d, key) {
  if (d.sigs.has(key)) return d.sigs.get(key);
  const p = key.slice(2);
  let sig;
  if (key.startsWith("p|")) sig = kindBelow(d, p);
  else {
    try { sig = textSig(fs.readFileSync(p, "utf8")); } catch (e) { sig = "x:" + kindBelow(d, p); }
  }
  d.sigs.set(key, sig);
  return sig;
}

const strList = v => Array.isArray(v) && v.every(x => typeof x === "string");

function storedValid(d, e, file) {
  if (!e || typeof e !== "object" || !Array.isArray(e.deps) || !e.result || typeof e.result !== "object") return false;
  /* An entry that does not name its own file among what it read was not made by an analysis, so it is not trusted. */
  if (!e.deps.some(dep => Array.isArray(dep) && dep[0] === "r|" + file)) return false;
  const r = e.result;
  if (!strList(r.loads) || !strList(r.reads) || !strList(r.dirs) || !strList(r.globs)) return false;
  for (const [k, v] of Object.entries(r)) {
    if (k === "wantsGlob" ? typeof v !== "boolean"
      : k === "edges" ? !Array.isArray(v) || !v.every(x => x && typeof x === "object")
      : !strList(v)) return false;
  }
  for (const dep of e.deps) {
    if (!Array.isArray(dep) || typeof dep[0] !== "string" || typeof dep[1] !== "string") return false;
    if (!/^[pr]\|/.test(dep[0]) || currentSig(d, dep[0]) !== dep[1]) return false;
  }
  return true;
}

function diskKind(d, abs) {
  if (!d) return windowKind(abs);
  let text;
  try { text = fs.readFileSync(abs, "utf8"); } catch (e) { return windowKind(abs); }
  const sig = textSig(text);
  const had = d.kinds[sig];
  if (had === "window" || had === "node") {
    d.kindHits++;
    d.outKinds[sig] = had;
    return had;
  }
  const kind = windowKind(abs);
  d.kindMisses++;
  d.outKinds[sig] = kind;
  d.dirty = true;
  return kind;
}

function diskSave(d) {
  diskStats.hits += d.hits; diskStats.misses += d.misses;
  diskStats.kindHits += d.kindHits; diskStats.kindMisses += d.kindMisses;
  diskStats.file = d.file; diskStats.loaded = diskStats.loaded || d.loaded;
  if (!d.dirty) return;
  const body = JSON.stringify({ v: DISK_VERSION, root: d.root, self: d.self, tracked: d.trackedSig, files: d.out, kinds: d.outKinds });
  const tmp = d.file + "." + process.pid + "." + crypto.randomBytes(4).toString("hex") + ".tmp";
  try {
    fs.mkdirSync(path.dirname(d.file), { recursive: true });
    fs.writeFileSync(tmp, body);
    fs.renameSync(tmp, d.file);
  } catch (e) {
    /* Another run may hold the file; its own write stands, and this temporary file goes. */
    try { fs.unlinkSync(tmp); } catch (e2) { /* never written */ }
  }
}


/* A plan for every chain file re-reads this tree. The bytes have not moved, so the read is reused. */
function trackedKey(tracked) {
  let key = trackedKeyCache.get(tracked);
  if (key) return key;
  key = tracked.size + "\0" + [...tracked].join("\0");
  trackedKeyCache.set(tracked, key);
  return key;
}

function analyze(abs, root, tracked) {
  let stamp = "missing";
  try {
    const st = fs.statSync(abs);
    stamp = st.mtimeMs + ":" + st.size;
  } catch (e) { /* a missing file is its own stamp */ }
  const key = path.resolve(abs) + "\0" + stamp + "\0" + (tracked ? trackedKey(tracked) : "");
  const file = path.resolve(abs);
  const d = disk && disk.tracked === tracked ? disk : null;
  if (analyzeCache.has(key)) {
    const value = analyzeCache.get(key);
    const deps = analyzeDeps.get(value);
    if (d && deps) d.out[file] = { deps, result: value };
    return value;
  }
  const stored = d ? d.files[file] : null;
  if (stored && storedValid(d, stored, file)) {
    d.hits++;
    d.out[file] = stored;
    analyzeDeps.set(stored.result, stored.deps);
    analyzeCache.set(key, stored.result);
    return stored.result;
  }
  const rec = new Map();
  recorders.push(rec);
  let value;
  try { value = analyzeUncached(abs, root, tracked); }
  finally { recorders.pop(); }
  const deps = [...rec];
  if (!deps.some(([, sig]) => sig === null)) {
    analyzeDeps.set(value, deps);
    if (d) { d.misses++; d.out[file] = { deps, result: value }; d.dirty = true; }
  }
  analyzeCache.set(key, value);
  return value;
}

function analyzeUncached(abs, root, tracked) {
  let text;
  try { text = readDep(abs); }
  catch (e) { return { loads: [], reads: [], direct: [], dirs: [], copyDirs: [], listDirs: [], globs: [], wantsGlob: false, edges: [] }; }
  if (!isJs(abs)) return { loads: [], reads: [], direct: [], dirs: [], copyDirs: [], listDirs: [], globs: [], wantsGlob: false, edges: [] };
  const { masked, strings } = lex(text);
  const env = foldEnv(masked, strings, abs, root);
  const loads = new Set();
  const reads = new Set();
  const dirs = new Set();
  const copyDirs = new Set();
  const listDirs = new Set();
  /* DIRECT: what this file names itself, without the PIN-READ inference below. */
  const direct = new Set();
  const edges = [];
  const notePin = (rel) => {
    /* PIN-READ: a reach into engine/pinned/ is a read of the pin and the module list. */
    if (rel !== "engine/pinned" && !rel.startsWith("engine/pinned/")) return;
    for (const extra of ["tools/engine-pin", "tools/engine-modules.txt"]) {
      if (!tracked.has(extra)) continue;
      reads.add(extra);
      edges.push({ rel: extra });
    }
  };
  const noteDir = (prefix, dirKind) => {
    /* PINNED-DIR: engine/pinned is not tracked, yet a folder of it is a reach a pin move can change. */
    if (!prefix.startsWith("engine/pinned/") && ![...tracked].some(t => t.startsWith(prefix))) return;
    dirs.add(prefix);
    if (dirKind === "copy") copyDirs.add(prefix);
    else listDirs.add(prefix);
    edges.push({ dir: prefix });
  };
  const noteFile = (hit, kind, dirKind) => {
    const loc = inside(root, hit);
    if (!loc) return;
    notePin(loc.rel);
    const seen = probeDep(loc.abs);
    const st = seen === "missing" ? null : seen;
    if (st === "dir") {
      noteDir(loc.rel.endsWith("/") ? loc.rel : loc.rel + "/", dirKind === "copy" ? "copy" : "list");
      return;
    }
    if (!st) {
      if (tracked.has(loc.rel) || loc.rel.startsWith("engine/pinned/")) {
        if (kind === "load" && isJs(loc.abs)) loads.add(loc.abs);
        else reads.add(loc.rel);
        direct.add(loc.rel);
        edges.push({ rel: loc.rel });
      }
      noteDir(loc.rel.endsWith("/") ? loc.rel : loc.rel + "/", dirKind === "copy" ? "copy" : "list");
      return;
    }
    if (!tracked.has(loc.rel) && !loc.rel.startsWith("engine/pinned/")) return;
    if (kind === "load" && isJs(loc.abs)) loads.add(loc.abs);
    else reads.add(loc.rel);
    direct.add(loc.rel);
    edges.push({ rel: loc.rel });
  };
  const noteSpec = (spec, kind) => {
    const hit = resolveSpec(abs, spec, root);
    if (hit) noteFile(hit, kind);
  };

  const fromRe = /\bfrom\s*"\uE000(\d+)\uE001"/g;
  let m;
  while ((m = fromRe.exec(masked))) noteSpec(strings[+m[1]], "load");
  const sideRe = /\bimport\s*"\uE000(\d+)\uE001"/g;
  while ((m = sideRe.exec(masked))) noteSpec(strings[+m[1]], "load");
  eachHead(masked, /\brequire\s*\(/g, args => {
    const parts = depthSplit(args, ",").map(s => s.trim()).filter(Boolean);
    const v = evalExpr(parts[0], env, strings, abs);
    if (typeof v === "string") noteSpec(v, "load");
  });
  eachHead(masked, /\bimport\s*\(/g, args => {
    const parts = depthSplit(args, ",").map(s => s.trim()).filter(Boolean);
    const v = evalExpr(parts[0], env, strings, abs);
    if (typeof v === "string") noteSpec(v, "load");
  });
  eachHead(masked, /\bcreateRequire\s*\([^)]*\)\s*\(/g, args => {
    const parts = depthSplit(args, ",").map(s => s.trim()).filter(Boolean);
    const v = evalExpr(parts[0], env, strings, abs);
    if (typeof v === "string") noteSpec(v, "load");
  });
  eachHead(masked, /\brequire\s*\.\s*resolve\s*\(/g, args => {
    const parts = depthSplit(args, ",").map(s => s.trim()).filter(Boolean);
    const v = evalExpr(parts[0], env, strings, abs);
    if (typeof v === "string") noteSpec(v, "load");
  });
  for (const name of env.get("__requireFns") || []) {
    eachHead(masked, new RegExp("\\b" + name + "\\s*\\(", "g"), args => {
      const parts = depthSplit(args, ",").map(s => s.trim()).filter(Boolean);
      const v = evalExpr(parts[0], env, strings, abs);
      if (typeof v === "string") noteSpec(v, "load");
    });
  }

  const readHeads = /\b(?:readFileSync|readFile|createReadStream|openSync)\s*\(/g;
  eachHead(masked, readHeads, args => {
    const parts = depthSplit(args, ",").map(s => s.trim()).filter(Boolean);
    const v = evalExpr(parts[0], env, strings, abs);
    if (typeof v === "string") noteFile(v, "read");
  });
  const noteDirCall = (headRe, dirKind) => {
    eachHead(masked, headRe, args => {
      const parts = depthSplit(args, ",").map(s => s.trim()).filter(Boolean);
      const v = evalExpr(parts[0], env, strings, abs);
      if (typeof v === "string") noteFile(v, "read", dirKind);
    });
  };
  /* A readdir lists the directory. A cpSync only copies it. The relay-studio gate
   * keeps a listed directory and drops one that is only copied. */
  noteDirCall(/\b(?:readdirSync|readdir)\s*\(/g, "list");
  noteDirCall(/\bcpSync\s*\(/g, "copy");
  noteDirCall(/\.cp\s*\(/g, "copy");

  /* A path.join / path.resolve / new URL anywhere, static, is a file this source names. */
  const pathHeads = /\b(?:path\.(?:posix\.|win32\.)?join|path\.resolve|[A-Za-z_$][\w$]*\.join|[A-Za-z_$][\w$]*\.resolve|join|resolve)\s*\(/g;
  let pm;
  while ((pm = pathHeads.exec(masked))) {
    const index = pm.index;
    const paren = index + pm[0].length - 1;
    if (masked[paren] !== "(") continue;
    const end = matching(masked, paren, "(", ")");
    if (end < 0) continue;
    const args = masked.slice(paren + 1, end);
    pathHeads.lastIndex = index + 1;
    const head = masked.slice(Math.max(0, index - 30), index);
    if (!/path\s*\.\s*(?:posix\s*\.\s*|win32\s*\.\s*)?(?:join|resolve)\s*$/.test(masked.slice(index, index + 40))
        && !/\bpath\s*$/.test(head) && !env.get("__pathFns")) {
      /* bare join( only counts when imported from path; checked below via apply */
    }
    const callText = masked.slice(index, masked.indexOf("(", index) + 1);
    const name = callText.replace(/\s*\($/, "").trim();
    if (!(name.startsWith("path.") || (env.get("__pathFns") && env.get("__pathFns").has(name.split(".").pop()) && !name.includes(".")))) continue;
    const parts = depthSplit(args, ",").map(s => s.trim()).filter(Boolean);
    const v = evalExpr(name + "(" + parts.join(",") + ")", env, strings, abs);
    if (typeof v === "string") noteFile(v, "read");
    else {
      const prefix = [];
      for (const p of parts) {
        const ev = evalExpr(p, env, strings, abs);
        if (typeof ev !== "string") break;
        prefix.push(ev);
      }
      if (prefix.length && prefix.length < parts.length) {
        const pre = path.resolve(...(name.includes("resolve") ? prefix : [prefix[0].startsWith(root) || path.isAbsolute(prefix[0]) ? prefix[0] : path.dirname(abs), ...prefix.slice(path.isAbsolute(prefix[0]) ? 1 : 0)]));
        /* rebuild simply */
      }
      if (prefix.length && prefix.length < parts.length) {
        let pre;
        try { pre = name.includes("resolve") ? path.resolve(...prefix) : path.join(...prefix); }
        catch (e) { pre = null; }
        if (pre && pre !== root && relOf(root, pre) && relOf(root, pre) !== "") noteFile(pre, "read");
      }
    }
  }
  eachHead(masked, /\bnew\s+URL\s*\(/g, (args) => {
    const v = evalExpr("new URL(" + args + ")", env, strings, abs);
    if (typeof v === "string") noteFile(v, "read");
  });

  /* Quoted paths a gate names as text. A bare "." or ".." is a string-method argument, not a
   * directory the gate reads; only a path that resolves to a tracked file is recorded here.
   * A directory is recorded when a readdir, cp, or a fully built path.join names it. */
  for (const s of strings) {
    if (!s || s.length > 180 || /\s/.test(s) || s.includes("://") || s.startsWith("!")) continue;
    if (/^(?:\.\.?\/?)+$/.test(s)) continue;
    const looks = s.startsWith(".") || s.includes("/") || s.includes("\\") || EXT_OK.has(path.extname(s));
    if (!looks) continue;
    const hit = resolveSpec(abs, s, root, env);
    if (!hit) continue;
    const kind = probeDep(hit);
    if (kind !== "missing" && kind !== "file") continue;
    if (kind === "missing") {
      const rel = relOf(root, hit);
      if (!rel || !tracked.has(rel)) continue;
    }
    noteFile(hit, "read");
  }

  /* Local wrappers: const read = (...p) => fs.readFileSync(path.join(ROOT, ...p)) and
   * const listed = (d) => fs.readdirSync(path.join(ROOT, d)). Calls with string arguments name files. */
  bindWrappers(masked, strings, env, abs, root, noteFile);

  /* Node children: spawn(process.execPath, ["tools/x.mjs", ...]) loads that file.
   * execSync("node tests/child.mjs") is the same load, written as one command string. */
  eachHead(masked, /\b(?:spawnSync|spawn|execFileSync|execFile|fork|execSync|exec)\s*\(/g, args => {
    const parts = depthSplit(args, ",").map(s => s.trim()).filter(Boolean);
    if (!parts.length) return;
    const cmd = evalExpr(parts[0], env, strings, abs);
    if (typeof cmd === "string") {
      const sm = /^(?:node|node\.exe)\s+(\S+)/.exec(cmd.trim());
      if (sm && /\.(mjs|js|cjs)$/.test(sm[1])) noteSpec(sm[1], "load");
    }
    const isNode = cmd === process.execPath || cmd === "node" || cmd === "node.exe" || parts[0] === "process.execPath";
    if (!isNode || !parts[1]) return;
    const second = parts[1].trim();
    if (second.startsWith("[")) {
      const end = matching(second, 0, "[", "]");
      const inner = end > 0 ? second.slice(1, end) : second.slice(1);
      for (const el of depthSplit(inner, ",").map(s => s.trim()).filter(Boolean)) {
        const v = evalExpr(el, env, strings, abs);
        if (typeof v === "string" && /\.(mjs|js|cjs)$/.test(v)) noteSpec(v, "load");
      }
    } else {
      const v = evalExpr(second, env, strings, abs);
      if (typeof v === "string" && /\.(mjs|js|cjs)$/.test(v)) noteSpec(v, "load");
    }
  });

  const wantsGlob = /\breaddir(?:Sync)?\s*\(/.test(masked) && (/\\\*\\\*/.test(masked) || strings.some(s => s.endsWith("/**")));
  const globs = strings.filter(s => /^!?[\w./-]+\/\*\*$/.test(s)).map(s => s.replace(/^!/, "").replace(/\*\*$/, ""));

  /* Arrays walked with path.join(ROOT, element): ["ui","src","shell"].flatMap(d => walk(path.join(ROOT, d))) */
  walkArrays(masked, strings, env, abs, root, noteFile);
  bindNodeArgv(masked, strings, env, abs, noteSpec);
  bindDynImports(masked, strings, env, abs, root, noteSpec);
  /* esbuild.build({ entryPoints: [entry] }) and importGraph({ entry }) read the module graph
   * of that entry. The chain passes no --entry, so the fallback const is the graph. */
  if (/esbuild\s*\.\s*build|importGraph\s*\(/.test(masked)) {
    const noteEntry = expr => {
      const v = evalExpr(expr, env, strings, abs);
      if (typeof v === "string" && /\.(mjs|js|cjs)$/.test(v)) noteSpec(v, "load");
    };
    const ep = /\bentryPoints\s*:\s*\[/g;
    let em;
    while ((em = ep.exec(masked))) {
      const open = em.index + em[0].length - 1;
      const end = matching(masked, open, "[", "]");
      if (end < 0) continue;
      for (const el of depthSplit(masked.slice(open + 1, end), ",")) noteEntry(el.trim());
    }
    const ig = /\bimportGraph\s*\(\s*\{/g;
    while ((em = ig.exec(masked))) {
      const open = masked.indexOf("{", em.index);
      const end = matching(masked, open, "{", "}");
      if (end < 0) continue;
      for (const prop of depthSplit(masked.slice(open + 1, end), ",")) {
        const t = prop.trim();
        if (t === "entry") noteEntry("entry");
        else if (t.startsWith("entry") && t.includes(":")) noteEntry(t.slice(t.indexOf(":") + 1));
      }
    }
  }

  /* PAGE-SCRIPTS: the helper that reads the page as ui/index.html loads it reads ui/index.html and each script listed there, so its
   * open-ended join of "ui" and a script's name is those files, not the ui/ folder. */
  if (PAGE_READERS.has(relOf(root, abs))) {
    for (const s of [dirs, copyDirs, listDirs]) s.delete("ui/");
    for (let i = edges.length - 1; i >= 0; i--) if (edges[i].dir === "ui/") edges.splice(i, 1);
    for (const rel of ["ui/index.html", ...pageScripts(root)]) noteFile(path.join(root, rel), "read");
  } else if (drivesPage(masked) && (direct.has("ui/index.html") || strings.some(s => PAGE_ADDRESS.test(s)))) {
    /* PAGE-IN-BROWSER: a module that sends a browser page (.goto) to ui/index.html, by a file address or a folder it serves, runs the
     * page and every script it loads, so those are its reads. Naming the page without a goto is not; nor is the shell's loadFile,
     * which every module loading the shell would inherit, while a window gate already reads the app (WINDOW-APP). */
    for (const rel of ["ui/index.html", ...pageScripts(root)]) noteFile(path.join(root, rel), "read");
  }

  return {
    loads: [...loads], reads: [...reads], direct: [...direct], dirs: [...dirs],
    copyDirs: [...copyDirs], listDirs: [...listDirs], globs, wantsGlob, edges,
  };
}

/* The modules that read the page as ui/index.html loads it (PAGE-SCRIPTS above). */
const PAGE_READERS = new Set(["tests/ui-code.mjs"]);

/* PAGE-IN-BROWSER above: a literal that ends in the page's tree path (a template's host and port before it included), and a
 * navigation call in code, strings and comments set aside. */
const PAGE_ADDRESS = /(?:^|[\/\\])ui[\/\\]index\.html$/;
function drivesPage(masked) {
  return /\.\s*goto\s*\(/.test(masked);
}

/* The scripts ui/index.html loads, as tree paths, read from the page on each analysis so a script it adds needs no edit here; the
 * same reading as tests/ui-code.mjs: comments set aside, each <script src>, joined to ui/. */
function pageScripts(root) {
  let html = "";
  try { html = readDep(path.join(root, "ui", "index.html")); } catch (e) { return []; }
  const page = html.replace(/<!--[\s\S]*?-->/g, ""), out = [];
  const re = /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["'][^>]*>/gi;
  for (let m; (m = re.exec(page));) out.push(path.posix.join("ui", m[1].replace(/\\/g, "/")));
  return out;
}

function bindWrappers(masked, strings, env, fileAbs, root, noteFile) {
  const decls = [];
  const re = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\(([^)]*)\)|([A-Za-z_$][\w$]*))\s*=>/g;
  let m;
  while ((m = re.exec(masked))) {
    const name = m[1];
    const params = (m[2] !== undefined ? m[2] : m[3] || "").trim();
    let bodyStart = m.index + m[0].length;
    while (bodyStart < masked.length && /\s/.test(masked[bodyStart])) bodyStart++;
    let body = "";
    if (masked[bodyStart] === "{") {
      const end = matching(masked, bodyStart, "{", "}");
      if (end < 0) continue;
      body = masked.slice(bodyStart, end + 1);
    } else {
      let i = bodyStart, depth = 0;
      while (i < masked.length) {
        const c = masked[i];
        if (c === "(" || c === "[") depth++;
        else if (c === ")" || c === "]") depth = Math.max(0, depth - 1);
        else if ((c === ";" || c === "\n") && depth === 0) break;
        i++;
      }
      body = masked.slice(bodyStart, i);
    }
    decls.push({ name, params, body, at: m.index, end: bodyStart + body.length });
  }
  const fnRe = /function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/g;
  while ((m = fnRe.exec(masked))) {
    const brace = m.index + m[0].length - 1;
    const end = matching(masked, brace, "{", "}");
    if (end < 0) continue;
    decls.push({ name: m[1], params: m[2], body: masked.slice(brace, end + 1), at: m.index, end });
  }
  for (const d of decls) {
    const reads = /\b(?:readFileSync|readFile|readdirSync|readdir|cpSync|createReadStream)\b/.test(d.body);
    if (!reads) continue;
    const rest = d.params.trim().startsWith("...");
    const paramNames = d.params.split(",").map(s => s.trim().replace(/^\.\.\./, "").split("=")[0].trim()).filter(Boolean);
    const rootName = [...env.keys()].find(k => {
      if (k.startsWith("__")) return false;
      const v = env.get(k);
      return typeof v === "string" && path.resolve(v) === path.resolve(root);
    }) || "ROOT";
    const pinnedName = [...env.keys()].find(k => {
      if (k.startsWith("__")) return false;
      const v = env.get(k);
      return typeof v === "string" && v.replace(/\\/g, "/").endsWith("engine/pinned");
    }) || "PINNED";
    const usesPinned = d.body.includes("path.join(" + pinnedName) || d.body.includes("path.resolve(" + pinnedName)
      || d.body.includes("join(" + pinnedName) || d.body.includes("at(");
    const uses = d.body.includes("path.join(" + rootName) || d.body.includes("path.resolve(" + rootName)
      || d.body.includes("join(" + rootName) || usesPinned;
    const joinsParam = paramNames.some(p => d.body.includes("path.join(" + p) || d.body.includes("path.resolve(" + p));
    if (!uses && !joinsParam) continue;
    const baseFolder = usesPinned ? (env.get(pinnedName) || path.join(root, "engine", "pinned")) : root;
    eachHead(masked, new RegExp("\\b" + d.name + "\\s*\\(", "g"), (args, index) => {
      if (index >= d.at && index < d.end) return;
      const argsList = depthSplit(args, ",").map(s => s.trim()).filter(Boolean);
      const vals = argsList.map(a => evalExpr(a, env, strings, fileAbs));
      if (rest) {
        if (vals.length && vals.every(v => typeof v === "string")) {
          noteFile(path.join(baseFolder, ...vals), "read");
        } else {
          const lead = [];
          for (const v of vals) { if (typeof v !== "string") break; lead.push(v); }
          if (lead.length && lead.length < vals.length) noteFile(path.join(baseFolder, ...lead), "read");
          /* PINNED-OPEN: a pinned read whose path the fold cannot name reaches the whole pinned folder. */
          else if (!lead.length && usesPinned) noteFile(baseFolder, "read");
        }
        return;
      }
      const segs = [baseFolder];
      let dynamic = false;
      for (let i = 0; i < paramNames.length && i < vals.length; i++) {
        if (typeof vals[i] === "string") segs.push(vals[i]);
        else { dynamic = true; break; }
      }
      if (!dynamic && segs.length > 1) noteFile(path.join(...segs), "read");
      else if (dynamic && segs.length > 1) noteFile(path.join(...segs), "read");
      else if (dynamic && usesPinned) noteFile(baseFolder, "read"); /* PINNED-OPEN, as above */
      /* path.join(param, "ui", "lang.js") with the call handing the directory. */
      for (let i = 0; i < paramNames.length && i < vals.length; i++) {
        if (typeof vals[i] !== "string") continue;
        const pre = paramNames[i];
        const joinRe = new RegExp("path\\.join\\(\\s*" + pre + "\\s*,([\\s\\S]{0,200}?)\\)", "g");
        let jm;
        while ((jm = joinRe.exec(d.body))) {
          const bits = depthSplit(jm[1], ",").map(s => s.trim()).filter(Boolean);
          const lits = [];
          for (const b of bits) {
            const ev = evalExpr(b, env, strings, fileAbs);
            if (typeof ev !== "string") break;
            lits.push(ev);
          }
          if (lits.length) noteFile(path.join(vals[i], ...lits), "read");
        }
      }
    });
  }
}

/* run(["tools/adapt.mjs", ...]) where run passes its array to node. The string names a
 * module the child loads, so the modules that child imports count. */
function bindNodeArgv(masked, strings, env, fileAbs, noteSpec) {
  const decls = [];
  const re = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\(([^)]*)\)|([A-Za-z_$][\w$]*))\s*=>/g;
  let m;
  while ((m = re.exec(masked))) {
    const name = m[1];
    const params = (m[2] !== undefined ? m[2] : m[3] || "").trim();
    let bodyStart = m.index + m[0].length;
    while (bodyStart < masked.length && /\s/.test(masked[bodyStart])) bodyStart++;
    let body = "";
    if (masked[bodyStart] === "{") {
      const end = matching(masked, bodyStart, "{", "}");
      if (end < 0) continue;
      body = masked.slice(bodyStart, end + 1);
    } else {
      let i = bodyStart, depth = 0;
      while (i < masked.length) {
        const c = masked[i];
        if (c === "(" || c === "[") depth++;
        else if (c === ")" || c === "]") depth = Math.max(0, depth - 1);
        else if ((c === ";" || c === "\n") && depth === 0) break;
        i++;
      }
      body = masked.slice(bodyStart, i);
    }
    decls.push({ name, params, body, at: m.index, end: bodyStart + body.length });
  }
  const fnRe = /function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/g;
  while ((m = fnRe.exec(masked))) {
    const brace = m.index + m[0].length - 1;
    const end = matching(masked, brace, "{", "}");
    if (end < 0) continue;
    decls.push({ name: m[1], params: m[2], body: masked.slice(brace, end + 1), at: m.index, end });
  }
  for (const d of decls) {
    const paramNames = d.params.split(",").map(s => s.trim().replace(/^\.\.\./, "").split("=")[0].trim()).filter(Boolean);
    let argvParam = null;
    const spawnRe = /\b(?:spawnSync|spawn|execFileSync|execFile|fork)\s*\(/g;
    eachHead(d.body, spawnRe, args => {
      const parts = depthSplit(args, ",").map(s => s.trim()).filter(Boolean);
      if (parts.length < 2) return;
      const cmd = parts[0];
      const cmdVal = evalExpr(cmd, env, strings, fileAbs);
      const node = cmd === "process.execPath" || cmdVal === process.execPath || cmdVal === "node" || cmdVal === "node.exe";
      if (!node) return;
      const second = parts[1].trim();
      const bare = second.replace(/^\.\.\./, "");
      if (paramNames.includes(bare)) argvParam = bare;
      else {
        for (const p of paramNames) {
          if (!/^[A-Za-z_$][\w$]*$/.test(p)) continue;
          if (new RegExp("\\b" + p + "\\b").test(second)) { argvParam = p; break; }
        }
      }
    });
    if (!argvParam) continue;
    const idx = paramNames.indexOf(argvParam);
    eachHead(masked, new RegExp("\\b" + d.name + "\\s*\\(", "g"), (args, index) => {
      if (index >= d.at && index < d.end) return;
      const argsList = depthSplit(args, ",").map(s => s.trim()).filter(Boolean);
      const slot = argsList[idx];
      if (!slot) return;
      let chunks;
      const open = slot.indexOf("[");
      if (open >= 0) {
        const end = matching(slot, open, "[", "]");
        chunks = depthSplit(end > 0 ? slot.slice(open + 1, end) : slot.slice(open + 1), ",");
      } else chunks = [slot];
      for (const el of chunks.map(s => s.trim()).filter(Boolean)) {
        const v = evalExpr(el, env, strings, fileAbs);
        if (typeof v === "string" && /\.(mjs|js|cjs)$/.test(v)) noteSpec(v, "load");
      }
    });
  }
}

const dynCache = new Map();
const dynDeps = new Map();

function declsOf(masked) {
  const decls = [];
  const re = /(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\(([^)]*)\)|([A-Za-z_$][\w$]*))\s*=>/g;
  let m;
  while ((m = re.exec(masked))) {
    const params = (m[2] !== undefined ? m[2] : m[3] || "").trim();
    let bodyStart = m.index + m[0].length;
    while (bodyStart < masked.length && /\s/.test(masked[bodyStart])) bodyStart++;
    let body = "", end = bodyStart;
    if (masked[bodyStart] === "{") {
      end = matching(masked, bodyStart, "{", "}");
      if (end < 0) continue;
      body = masked.slice(bodyStart, end + 1);
    }
    decls.push({ name: m[1], params, body });
  }
  const fnRe = /(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)\s*\{/g;
  while ((m = fnRe.exec(masked))) {
    const brace = m.index + m[0].length - 1;
    const end = matching(masked, brace, "{", "}");
    if (end < 0) continue;
    decls.push({ name: m[1], params: m[2], body: masked.slice(brace, end + 1) });
  }
  return decls;
}

/* A function that import()s or require()s one of its parameters, including one hop
 * through another function in the same file (beforeBuild passes licenceModule to
 * packagedVendorKey, which imports it). */
function dynParams(abs) {
  const key = path.resolve(abs);
  if (dynCache.has(key)) {
    for (const [k, sig] of dynDeps.get(key) || []) noteDep(k, sig);
    return dynCache.get(key);
  }
  const out = new Map();
  dynCache.set(key, out);
  const rec = new Map();
  recorders.push(rec);
  let text;
  try { text = readDep(key); } catch (e) { return out; }
  finally { recorders.pop(); dynDeps.set(key, [...rec]); }
  const { masked } = lex(text);
  const decls = declsOf(masked);
  for (const d of decls) {
    const params = d.params.match(/[A-Za-z_$][\w$]*/g) || [];
    out.set(d.name, { params, dyn: new Set(), body: d.body });
  }
  for (const info of out.values()) {
    for (const p of info.params) {
      if (new RegExp("\\b(?:import|require)\\s*\\([\\s\\S]{0,160}\\b" + p + "\\b").test(info.body)) info.dyn.add(p);
    }
  }
  for (let hop = 0; hop < 3; hop++) {
    let grew = false;
    for (const info of out.values()) {
      for (const [callee, cinfo] of out) {
        if (!cinfo.dyn.size) continue;
        const re = new RegExp("\\b" + callee + "\\s*\\(\\s*([A-Za-z_$][\\w$]*)", "g");
        let m;
        while ((m = re.exec(info.body))) {
          if (cinfo.dyn.has(cinfo.params[0]) && info.params.includes(m[1]) && !info.dyn.has(m[1])) {
            info.dyn.add(m[1]); grew = true;
          }
        }
      }
    }
    if (!grew) break;
  }
  return out;
}

function bindDynImports(masked, strings, env, fileAbs, root, noteSpec) {
  const locals = new Map();
  const named = /import\s*\{([^}]+)\}\s*from\s*"\uE000(\d+)\uE001"/g;
  let m;
  while ((m = named.exec(masked))) {
    const spec = strings[+m[2]];
    const hit = resolveSpec(fileAbs, spec, root);
    if (!hit) continue;
    for (const part of m[1].split(",")) {
      const bits = part.trim().split(/\s+as\s+/);
      if (!bits[0]) continue;
      const remote = bits[0].trim();
      const local = (bits.length > 1 ? bits[1] : bits[0]).trim();
      locals.set(local, { abs: hit, remote });
    }
  }
  /* A function in this file counts too. */
  for (const name of dynParams(fileAbs).keys()) locals.set(name, { abs: fileAbs, remote: name });
  const noteArg = (expr, dynName) => {
    if (!dynName) return;
    const v = evalExpr(expr, env, strings, fileAbs);
    if (typeof v === "string" && /\.(mjs|js|cjs)$/.test(v)) noteSpec(v, "load");
  };
  for (const [local, dest] of locals) {
    const info = dynParams(dest.abs).get(dest.remote);
    if (!info || !info.dyn.size) continue;
    eachHead(masked, new RegExp("\\b" + local + "\\s*\\(", "g"), args => {
      const argsList = depthSplit(args, ",").map(s => s.trim()).filter(Boolean);
      argsList.forEach((slot, i) => {
        const open = slot.indexOf("{");
        if (open >= 0 && info.dyn.size) {
          const end = matching(slot, open, "{", "}");
          const inner = end > 0 ? slot.slice(open + 1, end) : slot.slice(open + 1);
          for (const prop of depthSplit(inner, ",").map(s => s.trim()).filter(Boolean)) {
            const colon = prop.indexOf(":");
            const key = (colon < 0 ? prop : prop.slice(0, colon)).trim();
            const expr = colon < 0 ? prop : prop.slice(colon + 1).trim();
            if (info.dyn.has(key)) noteArg(expr, key);
          }
          return;
        }
        const pname = info.params[i];
        if (pname && info.dyn.has(pname)) noteArg(slot, pname);
      });
    });
  }
}

function walkArrays(masked, strings, env, fileAbs, root, noteFile) {
  const arrays = [];
  for (let i = 0; i < masked.length; i++) {
    if (masked.startsWith('"\uE000', i)) {
      const end = masked.indexOf('\uE001"', i);
      if (end > -1) { i = end + 1; continue; }
    }
    if (masked[i] !== "[") continue;
    const end = matching(masked, i, "[", "]");
    if (end < 0 || end - i > 800) continue;
    const inner = masked.slice(i + 1, end);
    const after = masked.slice(end + 1, end + 40);
    const before = masked.slice(Math.max(0, i - 40), i);
    const walked = /\.(?:flatMap|map|forEach|filter)\s*\(/.test(after) || /\bof\s*$/.test(before);
    if (!walked) continue;
    const els = depthSplit(inner, ",").map(s => s.trim()).filter(Boolean);
    const vals = [];
    let ok = true;
    for (const el of els) {
      const v = evalExpr(el, env, strings, fileAbs);
      if (typeof v !== "string") { ok = false; break; }
      vals.push(v);
    }
    if (ok && vals.length) arrays.push({ vals, end });
  }
  if (!arrays.length) return;
  if (!/\b(?:readdirSync|readdir|readFileSync|readFile|cpSync|walk)\b/.test(masked)) return;
  const fromRel = relOf(root, fileAbs);
  const underPinned = (fromRel && fromRel.startsWith("engine/pinned/")) || (env && typeof env.get("PINNED") === "string");
  const baseDir = underPinned ? (env && env.get("PINNED") || path.join(root, "engine", "pinned")) : root;
  for (const { vals, end } of arrays) {
    /* A for-of whose body only copies names a directory the gate does not read.
     * A body that lists or reads the files names a directory the gate does read.
     * Anything else stays a list, so a reach is not dropped by a guess. */
    let dirKind = "list";
    let i = end + 1;
    while (i < masked.length && /\s/.test(masked[i])) i++;
    if (masked[i] === ")") {
      i++;
      while (i < masked.length && /\s/.test(masked[i])) i++;
    }
    if (masked[i] === "{") {
      const close = matching(masked, i, "{", "}");
      const body = close < 0 ? "" : masked.slice(i, close + 1);
      const copies = /\bcpSync\b|\.cp\s*\(/.test(body);
      const reads = /\b(?:readdirSync|readdir|readFileSync|readFile)\b/.test(body);
      if (copies && !reads) dirKind = "copy";
    }
    for (const v of vals) {
      const hit = path.isAbsolute(v) ? v : path.resolve(baseDir, v);
      noteFile(hit, "read", dirKind);
    }
  }
}

/* WINDOW-APP: a window gate launches the app, so the app's files count as its reads.
 * Studio: package.json main and what that file loads, plus ui/ and the pin files.
 * Engine: the same main, plus the shell, the page, and the modules. */
function coverApp(root, tracked, gateRel, files, dirs, refer, get) {
  const addRead = (rel, reader) => {
    if (!rel || !tracked.has(rel)) return;
    files.add(rel);
    if (!refer.has(rel)) refer.set(rel, new Set());
    refer.get(rel).add(reader);
  };
  const addDir = (d, reader) => {
    const norm = d.endsWith("/") ? d : d + "/";
    dirs.add(norm);
    const key = "dir:" + norm;
    if (!refer.has(key)) refer.set(key, new Set());
    refer.get(key).add(reader);
    for (const t of tracked) if (t.startsWith(norm)) files.add(t);
  };
  const studio = [...tracked].some(t => t.startsWith("ui/"));
  let mainRel = null;
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
    if (typeof pkg.main === "string" && pkg.main) mainRel = pkg.main.split("\\").join("/");
  } catch (e) { mainRel = null; }
  if (mainRel) {
    const seen = new Set();
    const queue = [path.resolve(root, mainRel)];
    while (queue.length) {
      const cur = queue.pop();
      let key;
      try { key = path.resolve(cur); } catch (e) { continue; }
      if (seen.has(key)) continue;
      seen.add(key);
      const rel = relOf(root, key);
      if (rel) addRead(rel, gateRel);
      let info;
      try { info = get(key); } catch (e) { continue; }
      for (const load of info.loads) queue.push(load);
      /* LAZY-APP: shell/main.js reaches src/studio.mjs through lazy(file), which joins ROOT, "src"
       * and the argument. That is a directory on this file, not a load, so the reads and the
       * directories count as well as the modules it imports. */
      for (const r of info.reads) addRead(r, gateRel);
      for (const d of info.dirs) addDir(d, gateRel);
    }
  }
  if (studio) {
    addDir("ui/", gateRel);
    addRead("tools/engine-pin", gateRel);
    addRead("tools/engine-modules.txt", gateRel);
  } else {
    addDir("shell/", gateRel);
    addDir("engine/", gateRel);
    addDir("src/modules/", gateRel);
    addRead("package.json", gateRel);
    addRead("electron-builder.js", gateRel);
  }
}

/* A call, a .call of the same name, or an alias that is then called. shellLaunchRefusal is the
 * ask, not the launch. Names are built by joining so this file's own text is not a call. */
export function maskedCallsWindow(masked) {
  const names = ["open" + "Studio", "run" + "Studio", "wall" + "OrThrow", "window" + "Wall", "shell" + "Launch"];
  const callOf = (name) => new RegExp("(?<!function\\s)\\b" + name + "\\s*(?:\\.\\s*call\\s*)?\\((?!\\?)", "g");
  for (const name of names) {
    if (!callOf(name).test(masked)) continue;
    if (name === "shell" + "Launch") {
      const real = new RegExp("(?<!Refusal)\\b" + name + "\\s*(?:\\.\\s*call\\s*)?\\(", "g");
      if (!real.test(masked)) continue;
    }
    return true;
  }
  const alias = new RegExp("\\b([A-Za-z_$][\\w$]*)\\s*=\\s*(?:[A-Za-z_$][\\w$]*\\s*\\.\\s*)?(?:"
    + names.join("|") + ")\\b", "g");
  let m;
  while ((m = alias.exec(masked))) {
    if (new RegExp("\\b" + m[1] + "\\s*\\(").test(masked)) return true;
  }
  return false;
}

export function headerDeclaresNode(text) {
  return /\bgate-kind:\s*node\b/i.test(leadingComments(text));
}

/* THE NODE ARM OF A WINDOW GATE: a line "gate-node-arm: <args>" in the file's leading comments names the arguments that run
 * its half with no window (tests/cursor.mjs's --text). A merge runs that arm where it would otherwise leave the whole file
 * out as walled (tools/gate-run.mjs). The arguments, or null where the header names none or names one not of that shape. */
export function nodeArmOf(abs) {
  let text;
  if (typeof abs === "string" && abs.includes("\n")) text = abs;
  else {
    try { text = fs.readFileSync(abs, "utf8"); }
    catch (e) { return null; }
  }
  const m = /\bgate-node-arm:[ \t]*([^\r\n]*)/i.exec(leadingComments(text));
  if (!m) return null;
  const args = m[1].replace(/\*\/.*$/, "").trim().split(/\s+/).filter(Boolean);
  return args.length && args.length <= 4 && args.every(a => /^(?:--?)?[A-Za-z0-9][A-Za-z0-9_-]*$/.test(a)) ? args : null;
}

function leadingComments(text) {
  let i = 0;
  const n = text.length;
  if (text.startsWith("#!")) {
    const e = text.indexOf("\n");
    i = e < 0 ? n : e + 1;
  }
  let header = "";
  while (i < n) {
    while (i < n && /\s/.test(text[i])) i++;
    if (text[i] === "/" && text[i + 1] === "/") {
      const e = text.indexOf("\n", i);
      const end = e < 0 ? n : e + 1;
      header += text.slice(i, end) + "\n";
      i = end;
      continue;
    }
    if (text[i] === "/" && text[i + 1] === "*") {
      const e = text.indexOf("*/", i + 2);
      const end = e < 0 ? n : e + 2;
      header += text.slice(i, end) + "\n";
      i = end;
      continue;
    }
    break;
  }
  return header;
}

export function windowKind(abs) {
  let text;
  if (typeof abs === "string" && abs.includes("\n")) text = abs;
  else {
    try { text = fs.readFileSync(abs, "utf8"); }
    catch (e) { return "node"; }
  }
  if (headerDeclaresNode(text)) return "node";
  return maskedCallsWindow(lex(text).masked) ? "window" : "node";
}

/* PRODUCERS ARE NOT GATES: a script that starts the app, builds it, packages an installer or makes a
 * release produces something and judges nothing; a previous run ran tools/package.mjs and built
 * a 118 MB installer. Its node steps are not gates; the scripts that judge, the window kinds included, still are. */
export const PRODUCER_SCRIPT = /^(pre|post)?(start|build|release|package)(:.*)?$/;
function discover(root, d) {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const scripts = pkg.scripts || {};
  const byRel = new Map();
  for (const name of Object.keys(scripts)) {
    if (PRODUCER_SCRIPT.test(name)) continue; /* plant:gf-producers */
    const cmd = String(scripts[name] || "");
    for (const part of cmd.split("&&")) {
      const m = /^\s*node\s+(\S+)(.*)$/.exec(part.trim());
      if (!m) continue;
      const rel = m[1].replace(/\\/g, "/");
      const abs = path.resolve(root, rel);
      if (!fs.existsSync(abs)) continue;
      let st;
      try { st = fs.statSync(abs); } catch (e) { continue; }
      if (!st.isFile()) continue;
      const command = ("node " + rel + (m[2] || "")).trim();
      const via = name === "test" ? "npm test" : "npm run " + name;
      if (!byRel.has(rel)) byRel.set(rel, { rel, abs, kind: diskKind(d, abs), vias: [], commands: [] });
      const g = byRel.get(rel);
      if (!g.vias.includes(via)) g.vias.push(via);
      if (!g.commands.includes(command)) g.commands.push(command);
    }
  }
  return [...byRel.values()].sort((a, b) => a.rel < b.rel ? -1 : 1);
}

function commandOf(g) {
  const test = g.commands.find(c => g.vias.includes("npm test") && g.commands.length);
  const prefer = g.vias.includes("npm test") ? g.commands[g.vias.indexOf("npm test")] : null;
  return prefer || g.commands[0];
}

/* This leg loads shell/main.js, tests/plants-tree.mjs, electron-builder.js or
   src/engine.mjs, and the interior of each is wider than what the leg imports, reads
   or plants. shell/main.js joins a packaging path whose last piece is chosen at run
   time, so following it takes the whole packaging tree. plants-tree walks the tree
   to checksum a copy. electron-builder.js globs the pack. src/engine.mjs names the
   pinned shell in text, which is not this tree's shell/main.js. src/audit.mjs reads
   the page's words for the audit pack, which no such leg looks at. The file itself
   stays an edge, so a diff to it still selects the leg. */
const STOP_INTERIOR = new Set([
  "tests/relay-e2e.mjs",
]);
const STOP_AT = new Set([
  "shell/main.js",
  "tests/plants-tree.mjs",
  "electron-builder.js",
  "src/engine.mjs",
  "src/audit.mjs",
]);

export function analyzeTree(root) {
  const tracked = trackedFiles(root);
  knownNow = tracked;
  knownRoot = root;
  disk = diskOpen(root, tracked);
  try {
    const tree = analyzeTreeWith(root, tracked, disk);
    if (disk) diskSave(disk);
    return tree;
  } finally { disk = null; }
}

function analyzeTreeWith(root, tracked, d) {
  const relMemo = new Map();
  const relAt = abs => {
    if (!relMemo.has(abs)) relMemo.set(abs, relOf(root, abs));
    return relMemo.get(abs);
  };
  const cache = new Map();
  const get = abs => {
    const key = path.resolve(abs);
    if (!cache.has(key)) cache.set(key, analyze(key, root, tracked));
    return cache.get(key);
  };
  const gates = [];
  for (const g of discover(root, d)) {
    const files = new Set([g.rel]);
    const dirs = new Set();
    const copyDirs = new Set();
    const listDirs = new Set();
    const refer = new Map();
    const direct = new Set();
    const seen = new Set();
    const queue = [g.abs];
    let wantsGlob = false;
    const globs = new Set();
    while (queue.length) {
      const abs = queue.pop();
      const key = path.resolve(abs);
      if (seen.has(key)) continue;
      seen.add(key);
      const reader = relAt(key);
      if (STOP_INTERIOR.has(g.rel) && reader && STOP_AT.has(reader)) {
        files.add(reader);
        continue;
      }
      const info = get(key);
      if (info.wantsGlob) wantsGlob = true;
      for (const gl of info.globs) globs.add(gl);
      for (const load of info.loads) {
        const r = relAt(load);
        if (r && reader) {
          if (!refer.has(r)) refer.set(r, new Set());
          refer.get(r).add(reader);
        }
        queue.push(load);
      }
      for (const r of info.direct || []) direct.add(r);
      for (const r of info.reads) {
        files.add(r);
        if (reader) {
          if (!refer.has(r)) refer.set(r, new Set());
          refer.get(r).add(reader);
        }
      }
      for (const d of info.dirs) {
        dirs.add(d);
        if (reader) {
          if (!refer.has("dir:" + d)) refer.set("dir:" + d, new Set());
          refer.get("dir:" + d).add(reader);
        }
      }
      for (const d of info.copyDirs || []) copyDirs.add(d);
      for (const d of info.listDirs || []) listDirs.add(d);
    }
    if (wantsGlob) {
      for (const gl of globs) {
        const prefix = gl.endsWith("/") ? gl : gl;
        const dir = prefix.endsWith("/") ? prefix : prefix;
        if (!dir) continue;
        const norm = dir.replace(/\/$/, "") + "/";
        dirs.add(norm);
        const reader = g.rel;
        if (!refer.has("dir:" + norm)) refer.set("dir:" + norm, new Set());
        refer.get("dir:" + norm).add(reader);
      }
    }
    for (const d of dirs) {
      for (const t of tracked) if (t.startsWith(d)) files.add(t);
    }
    if (g.kind === "window") coverApp(root, tracked, g.rel, files, dirs, refer, get);
    /* RELAY-STUDIO REACH: a directory this suite only copies is not reach. A directory
     * it lists and reads stays, and so does every file it imports, loads or reads,
     * including one that sits in a copied directory. Both sets are taken from the
     * source at this run, so a new import extends the reach on its own. */
    if (g.rel === "tests/relay-studio.mjs") {
      const copyOnly = [];
      for (const d of dirs) if (copyDirs.has(d) && !listDirs.has(d)) copyOnly.push(d);
      const kept = new Set([g.rel]);
      for (const f of files) {
        const readers = refer.get(f);
        if (readers && readers.size) kept.add(f);
      }
      const drop = [];
      for (const f of files) {
        if (!kept.has(f) && copyOnly.some(d => f.startsWith(d))) drop.push(f);
      }
      for (const f of drop) files.delete(f);
      for (const d of copyOnly) {
        dirs.delete(d);
        refer.delete("dir:" + d);
      }
    }
    gates.push({
      rel: g.rel,
      kind: g.kind,
      vias: g.vias,
      command: commandOf(g),
      files, dirs, refer, direct,
    });
  }
  return { root, tracked, gates };
}

function chainFor(gate, file) {
  const target = file.split(path.sep).join("/");
  if (target === gate.rel) return [gate.rel];
  const startReaders = new Set(gate.refer.get(target) || []);
  for (const d of gate.dirs) {
    if (target.startsWith(d)) for (const r of gate.refer.get("dir:" + d) || []) startReaders.add(r);
  }
  if (gate.files.has(target) && startReaders.size === 0 && target !== gate.rel) {
    /* reached, reader unknown: the gate loaded a module that named it */
  }
  const q = [];
  const prev = new Map();
  for (const r of startReaders) {
    q.push(r);
    prev.set(r, target);
  }
  const seen = new Set([target]);
  while (q.length) {
    const cur = q.shift();
    if (cur === gate.rel) {
      const chain = [gate.rel];
      let at = gate.rel;
      const guard = new Set();
      while (prev.has(at) && !guard.has(at)) {
        guard.add(at);
        at = prev.get(at);
        chain.push(at);
      }
      return chain.reverse();
    }
    if (seen.has(cur)) continue;
    seen.add(cur);
    for (const nxt of gate.refer.get(cur) || []) {
      if (!prev.has(nxt)) prev.set(nxt, cur);
      q.push(nxt);
    }
  }
  if (gate.files.has(target) || [...gate.dirs].some(d => target.startsWith(d))) return [target, gate.rel];
  return null;
}

function covers(gate, file) {
  const rel = file.split(path.sep).join("/");
  if (gate.files.has(rel)) return true;
  for (const d of gate.dirs) if (rel.startsWith(d)) return true;
  return false;
}

export function gatesFor(root, files) {
  const tree = analyzeTree(root);
  const rows = [];
  for (const g of tree.gates) {
    const chains = [];
    for (const f of files) {
      const rel = path.isAbsolute(f) ? (relOf(root, f) || f) : f.split(path.sep).join("/");
      if (!covers(g, rel)) continue;
      chains.push({ file: rel, chain: chainFor(g, rel) });
    }
    if (!chains.length) continue;
    rows.push({ gate: g.rel, kind: g.kind, via: g.vias, command: g.command, chains });
  }
  return rows;
}

/* The gates whose own closure names one of these files, leaving out the PIN-READ inference: a gate that reaches
   engine/pinned is not by that alone a reader of tools/engine-pin here. Rows have gatesFor's shape. */
export function directReaders(root, files) {
  const tree = analyzeTree(root);
  const want = files.map(f => f.split(path.sep).join("/"));
  const rows = [];
  for (const g of tree.gates) {
    const hit = want.filter(f => g.rel === f || g.direct.has(f));
    if (!hit.length) continue;
    rows.push({ gate: g.rel, kind: g.kind, via: g.vias, command: g.command,
      chains: hit.map(f => ({ file: f, chain: [f, g.rel] })) });
  }
  return rows;
}

function printRows(files, rows) {
  if (!files.length) {
    process.stdout.write("no change against main\n");
  }
  for (const f of files) {
    const rel = f.split(path.sep).join("/");
    const hit = rows.filter(r => r.chains.some(c => c.file === rel || c.file.endsWith(rel)));
    if (!hit.length) process.stdout.write(rel + "\n  no gate reads it\n");
  }
  for (const r of rows) {
    process.stdout.write(r.gate + "  " + r.kind + "  " + r.via.join(", ") + "\n");
    process.stdout.write("  command: " + r.command + "\n");
    for (const c of r.chains) process.stdout.write("  chain: " + c.chain.join(" -> ") + "\n");
  }
  process.stdout.write("#gates " + rows.length + "\n");
  process.stdout.write(JSON.stringify({ files, gates: rows }) + "\n");
}

/* RELAY-STUDIO PARTS. A part reaches a file it imports, reads or plants, or that a helper it calls
 * names, or a top-level binding it uses. It does not inherit src/studio.mjs's import tree, and a
 * directory the suite only copies is not a part edge. A missing suite file is an empty graph, so a
 * lab that has no tests/relay-studio.mjs still plans. */
const RELAY_STUDIO_BIND = [
  ["Engine", "src/engine.mjs"],
  ["Relay", "src/relay.mjs"],
  ["makeKeyFile", "src/sign.mjs"],
  ["readKeyFile", "src/sign.mjs"],
  ["unlockKey", "src/sign.mjs"],
  ["openLeadBox", "src/sign.mjs"],
  ["newTeam", "src/team.mjs"],
  ["withChannel", "src/team.mjs"],
  ["withDesk", "src/team.mjs"],
  ["writeTeam", "src/team.mjs"],
  ["heldTeam", "src/team.mjs"],
  ["newEpoch", "src/team.mjs"],
  ["readTeam", "src/team.mjs"],
  ["teamPath", "src/team.mjs"],
  ["withRecovery", "src/team.mjs"],
  ["recoveryOf", "src/team.mjs"],
  ["readStats", "src/stats.mjs"],
  ["deskSnapshot", "src/removed.mjs"],
  ["removedHeld", "src/removed.mjs"],
  ["relayWorld", "tests/relay-lab.mjs"],
  ["makeVault", "tests/relay-lab.mjs"],
  ["keyPair", "tests/relay-lab.mjs"],
  ["boxPair", "tests/relay-lab.mjs"],
  ["agreeWith", "tests/relay-lab.mjs"],
  ["deskProgram", "tests/relay-lab.mjs"],
  ["labDir", "tests/relay-lab.mjs"],
  ["placeGrant", "tests/relay-lab.mjs"],
  ["GRANT_ROOTS", "tests/relay-lab.mjs"],
  ["GRANT_ROOT_PUB", "tests/relay-lab.mjs"],
  ["grantKit", "tests/relay-lab.mjs"],
];
const RELAY_STUDIO_SKIP_FN = new Set(["makePlantsTree", "planted", "sweep", "releasePlantsCopy", "dropPlantsTree"]);
const relayStudioCache = new Map();

function relayScanEnd(text, i) {
  const n = text.length;
  while (i < n) {
    const c = text[i];
    if (c === "/" && text[i + 1] === "/") {
      i += 2;
      while (i < n && text[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && text[i + 1] === "*") {
      i += 2;
      while (i < n && !(text[i] === "*" && text[i + 1] === "/")) i++;
      i = Math.min(n, i + 2);
      continue;
    }
    if (c === "'" || c === '"') {
      const q = c;
      i++;
      while (i < n && text[i] !== q) {
        if (text[i] === "\\") i += 2;
        else i++;
      }
      i++;
      continue;
    }
    if (c === "`") {
      i++;
      while (i < n && text[i] !== "`") {
        if (text[i] === "\\") { i += 2; continue; }
        if (text[i] === "$" && text[i + 1] === "{") {
          i += 2;
          let d = 1;
          while (i < n && d) {
            if (text[i] === "{") d++;
            else if (text[i] === "}") d--;
            if (d) i++;
          }
          i++;
          continue;
        }
        i++;
      }
      i++;
      continue;
    }
    if (c === "{") return i;
    i++;
  }
  return -1;
}

function relayBlockFrom(text, open) {
  let d = 0;
  const n = text.length;
  for (let i = open; i < n; i++) {
    const c = text[i];
    if (c === "/" && text[i + 1] === "/") {
      i += 2;
      while (i < n && text[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && text[i + 1] === "*") {
      i += 2;
      while (i < n && !(text[i] === "*" && text[i + 1] === "/")) i++;
      i += 1;
      continue;
    }
    if (c === "'" || c === '"') {
      const q = c;
      i++;
      while (i < n && text[i] !== q) {
        if (text[i] === "\\") i++;
        i++;
      }
      continue;
    }
    if (c === "`") {
      /* A template literal is stepped over to its closing backtick; every step advances, so no text can hold the scan. */
      i++;
      while (i < n && text[i] !== "`") {
        if (text[i] === "\\") { i += 2; continue; }
        i++; /* plant:gf-tpl-advance */
      }
      continue;
    }
    if (c === "{") d++;
    else if (c === "}") {
      d--;
      if (d === 0) return text.slice(open, i + 1);
    }
  }
  return "";
}

function relayAddRel(out, rel) {
  rel = String(rel || "").replace(/\\/g, "/").replace(/^\.\//, "");
  if (!rel || rel.includes("*") || rel.endsWith("/")) return;
  if (/^(src|shell|ui|engine|relay|service|tests)\//.test(rel)) out.add(rel.split("?")[0]);
}

function relayAddSpec(out, spec) {
  if (!spec || spec.startsWith("node:")) return;
  if (spec.startsWith("./")) return;
  let rel = spec;
  if (rel.startsWith("../")) rel = rel.slice(3);
  relayAddRel(out, rel);
}

function relayFilesIn(slice) {
  const out = new Set();
  const imp = /import\s*\(\s*["']([^"']+)["']/g;
  let mm;
  while ((mm = imp.exec(slice))) relayAddSpec(out, mm[1]);
  const from = /from\s+["']([^"']+)["']/g;
  while ((mm = from.exec(slice))) relayAddSpec(out, mm[1]);
  const join = /path\.join\(\s*ROOT\s*,\s*([^)]*)\)/g;
  while ((mm = join.exec(slice))) {
    const bits = [...mm[1].matchAll(/["']([^"']+)["']/g)].map(x => x[1]);
    if (bits.length) relayAddRel(out, bits.join("/"));
  }
  const lit = /["']((?:src|shell|ui|engine|relay|service|tests)\/[^"']+)["']/g;
  while ((mm = lit.exec(slice))) relayAddRel(out, mm[1]);
  for (const [name, rel] of RELAY_STUDIO_BIND) {
    const re = new RegExp("\\b" + name + "\\b");
    if (re.test(slice)) out.add(rel);
  }
  if (/\bK\./.test(slice)) out.add("src/team-store.mjs");
  return out;
}

function relayStudioParse(src) {
  const legs = [];
  const legRe = /^LEGS\.([A-Za-z0-9_]+) = async \(\) =>/gm;
  let m;
  while ((m = legRe.exec(src))) {
    const open = relayScanEnd(src, m.index + m[0].length);
    const body = open < 0 ? "" : relayBlockFrom(src, open);
    legs.push({ id: m[1], body, at: m.index });
  }
  /* A part may name another: LEGS.rsho_e1 = LEGS.rsho_c3. It runs that body, so it reaches the same files. */
  const aliasRe = /^LEGS\.([A-Za-z0-9_]+) = LEGS\.([A-Za-z0-9_]+)\s*;/gm;
  const aliases = [];
  const bodyOf = new Map(legs.map((l) => [l.id, l.body]));
  while ((m = aliasRe.exec(src))) {
    if (bodyOf.has(m[1])) continue;
    aliases.push({ id: m[1], target: m[2] });
    legs.push({ id: m[1], body: bodyOf.get(m[2]) || "", at: m.index });
  }
  legs.sort((a, b) => a.at - b.at);
  const fns = new Map();
  const fnRe = /^(?:async\s+function|function)\s+([A-Za-z0-9_]+)\s*\(/gm;
  while ((m = fnRe.exec(src))) {
    if (RELAY_STUDIO_SKIP_FN.has(m[1])) continue;
    const open = src.indexOf("{", m.index + m[0].length);
    if (open < 0) continue;
    fns.set(m[1], relayBlockFrom(src, open));
  }
  const constRe = /^const\s+([A-Za-z0-9_]+)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z0-9_]+)\s*=>/gm;
  while ((m = constRe.exec(src))) {
    if (RELAY_STUDIO_SKIP_FN.has(m[1]) || fns.has(m[1])) continue;
    /* An arrow whose body is an expression has no block: the next brace is another function's, so the arrow's body is its own
       expression, up to the next line that starts a statement at the margin. */
    const after = m.index + m[0].length;
    if (!/^\s*\{/.test(src.slice(after, after + 200))) { /* plant:gf-arrow-block */
      const rest = src.slice(after).search(/\n(?=\S)/);
      fns.set(m[1], src.slice(after, rest < 0 ? src.length : after + rest));
      continue;
    }
    const open = relayScanEnd(src, m.index + m[0].length);
    if (open < 0) continue;
    fns.set(m[1], relayBlockFrom(src, open));
  }
  const names = [...fns.keys()].sort((a, b) => b.length - a.length);
  function closure(body) {
    const seen = new Set();
    const chunks = [body];
    const queue = [body];
    while (queue.length) {
      const cur = queue.pop();
      for (const name of names) {
        if (seen.has(name)) continue;
        const re = new RegExp("\\b" + name + "\\s*\\(");
        if (!re.test(cur)) continue;
        seen.add(name);
        const b = fns.get(name);
        chunks.push(b);
        queue.push(b);
      }
    }
    return chunks.join("\n");
  }
  const byFile = new Map();
  function add(part, rel) {
    if (!byFile.has(rel)) byFile.set(rel, new Set());
    byFile.get(rel).add(part);
  }
  for (const leg of legs) {
    for (const rel of relayFilesIn(closure(leg.body))) add(leg.id, rel);
  }
  const plantRe = /leg:\s*"([^"]+)"\s*,\s*file:\s*"([^"]+)"/g;
  while ((m = plantRe.exec(src))) add(m[1], m[2]);
  for (const a of aliases) {
    for (const set of byFile.values()) {
      if (set.has(a.target)) set.add(a.id);
    }
  }
  return { order: legs.map(l => l.id), byFile };
}

function relayStudioRead(root) {
  const abs = path.join(root, "tests", "relay-studio.mjs");
  let st;
  try { st = fs.statSync(abs); } catch (e) { return null; }
  const key = abs + "\0" + st.mtimeMs + "\0" + st.size;
  if (relayStudioCache.has(key)) return relayStudioCache.get(key);
  const graph = relayStudioParse(fs.readFileSync(abs, "utf8"));
  relayStudioCache.set(key, graph);
  return graph;
}

/* The parse of a suite's text alone, for the leg that holds the scan to a bounded time (gates-for gf38). */
export function relayStudioParseText(src) {
  return relayStudioParse(String(src));
}

export function relayStudioPartIds(root) {
  const g = relayStudioRead(root);
  return g ? g.order.slice() : [];
}

export function relayStudioEdges(root) {
  const g = relayStudioRead(root);
  return g ? g.byFile : new Map();
}

/* Part ids, in source order, that import, read or plant one of these files. */
export function relayStudioParts(root, files) {
  const g = relayStudioRead(root);
  if (!g) return [];
  const want = new Set();
  for (const f of files || []) {
    const rel = String(f).replace(/\\/g, "/").replace(/^\.\//, "");
    const set = g.byFile.get(rel);
    if (set) for (const id of set) want.add(id);
  }
  return g.order.filter(id => want.has(id));
}

function main() {
  const root = path.resolve(path.dirname(SELF), "..");
  const args = process.argv.slice(2);
  let files;
  if (!args.length) files = changedFiles(root);
  else {
    files = args.map(a => {
      if (path.isAbsolute(a)) {
        const rel = relOf(root, a);
        if (!rel) { process.stderr.write("not in this tree: " + a + "\n"); process.exitCode = 2; return null; }
        return rel;
      }
      return a.split(path.sep).join("/");
    }).filter(Boolean);
  }
  if (process.exitCode) return;
  const rows = gatesFor(root, files);
  printRows(files, rows);
}

const invoked = process.argv[1] && path.resolve(process.argv[1]).toLowerCase() === path.resolve(SELF).toLowerCase();
if (invoked) main();