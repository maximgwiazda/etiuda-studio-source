/* PUBLISH-TREE'S STEP 1b: NO PATH ONTO THE MACHINE THAT MADE THE TREE, NONE INTO THE OFFICE'S RECORD (tools/publish-tree.mjs).
 *
 * gate-kind: node
 *
 *     node tests/publish-tree.mjs
 *
 * The function legs hold officePathHits against an invented machine (user zed), so they read the same on any machine:
 *   pt1  zed's profile refuses: backslashes, forward slashes, any case, an escaped string, a git-bash path
 *   pt2  the profile the environment names refuses even where it is not under Users
 *   pt3  invented profiles of other users pass (ann, m, someone, and zedd, whose name only starts with zed)
 *   pt4  the office's record refuses: briefs, reports, memory and queue as folders; decisions, board and index as files
 *   pt5  plain words pass: state, reports, a module named index under a state folder, state.board, restate, the web address
 *   pt6  the office repository's folder name refuses, hyphen or underscore, in a file's bytes and in its name (line 0)
 *   pt7  each hit is file, line and rule, the line right, and no hit carries the matched text
 *   pt8  a binary file is read too
 *   pt9  this file and the tool pass the rule on this machine's own user and profile
 *   pn1-8 the "office names" rule: names refuse, technical words pass, the per-file baseline only falls, the tool's own file is exempt, the tree is clean
 * The tool itself, in a scratch repository holding a copy of it (no name list, no scan, no clone, no network):
 *   pt10 a planted path onto this machine's profile, and one into the record, refuse at 1b with exit 1, printed as
 *        file:line, the planted text never printed
 *   pt11 the same repository without the plants passes 1b and stops at step 2 for want of a scan
 *
 * Every planted string is put together at run time, so this file's own bytes pass the rule it holds.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as pt from "../tools/publish-tree.mjs";
import { dropScratch } from "./scratch.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TOOL = path.join(ROOT, "tools", "publish-tree.mjs");
const hitsOf = typeof pt.officePathHits === "function" ? pt.officePathHits : () => [];
const deskOf = typeof pt.thisDesk === "function" ? pt.thisDesk : () => ({ user: os.userInfo().username, profile: process.env.USERPROFILE || process.env.HOME || "" });

let failed = 0, passed = 0;
function check(ok, label) { if (ok) passed++; else failed++; process.stdout.write((ok ? "ok   " : "FAIL ") + label + "\n"); }

const ZED = { user: "zed", profile: "C:\\Users\\zed" };
const hits = (text, desk = ZED, file = "f.txt") => hitsOf([[file, text]], desk);
const bs = (...p) => p.join("\\"), fw = (...p) => p.join("/");
const REC = "sta" + "te", REPO = "stardust" + "-core";

/* pt1 */
for (const [what, s] of [
  ["backslashes", bs("C:", "Users", "zed", "AppData")],
  ["forward slashes", fw("C:", "Users", "zed", "x")],
  ["any case", bs("c:", "USERS", "ZED") + "\\"],
  ["an escaped string", "\"" + bs("C:", "", "Users", "", "zed") + "\""],
  ["a git-bash path", fw("", "c", "Users", "zed", "Workspace")],
]) check(hits(s).some((h) => h.rule === "desk profile"), "pt1 the desk's profile refuses: " + what);

/* pt2 */
check(hits(fw("D:", "home", "ZED", "x"), { user: "", profile: bs("D:", "Home", "zed") }).some((h) => h.rule === "desk profile"),
  "pt2 the environment's profile refuses outside Users");

/* pt3 */
for (const s of [bs("C:", "Users", "ann", "x"), fw("C:", "Users", "m", "y"), bs("C:", "Users", "someone"), bs("C:", "Users", "zedd", "x")])
  check(hits(s).length === 0, "pt3 an invented profile passes: " + s);

/* pt4 */
for (const s of [fw(REC, "reports", "x.md"), bs(REC, "briefs", "y.md"), fw(REC, "memory", "z.md"), fw(REC, "queue", "q.md"),
  fw(REC, "decisions.md"), "see " + fw(REC, "board.md") + ".", "(" + fw(REC, "index.md") + ")", fw(REC, "decisions")])
  check(hits(s).some((h) => h.rule === "office record"), "pt4 the office's record refuses: " + s.replace(REC, "<record>"));

/* pt5 */
for (const s of [REC, "reports", "the " + REC + " of the reports", fw("ui", REC, "index.js"), REC + ".board", fw("re" + REC, "reports", ""),
  "https://stardust" + "core.com", "a " + REC + " / reports split"])
  check(hits(s).length === 0, "pt5 a plain word passes: " + s.replace(REC, "<record>"));

/* pt6 */
check(hits("../" + REPO + "/x").some((h) => h.rule === "office repository"), "pt6 the office repository's name refuses (hyphen)");
check(hits("stardust" + "_core").some((h) => h.rule === "office repository"), "pt6 the office repository's name refuses (underscore)");
check(hitsOf([[fw("docs", REPO + "-notes.md"), "nothing"]], ZED).some((h) => h.line === 0 && h.rule === "office repository"),
  "pt6 the office repository's name in a file's name refuses, at line 0");

/* pt7 */
{
  const text = ["one", "two " + bs("C:", "Users", "zed", "secretmark"), "three", "four " + fw(REC, "reports", "secretmark2.md"), "five " + REPO].join("\n");
  const h = hitsOf([["a.txt", text]], ZED);
  const lines = h.map((x) => x.line + ":" + x.rule).join(",");
  check(lines === "2:desk profile,4:office record,5:office repository", "pt7 file, line and rule, lines right: " + lines);
  check(h.every((x) => Object.keys(x).sort().join() === "file,line,rule"), "pt7 a hit has exactly file, line and rule");
  const flat = JSON.stringify(h);
  check(!/secretmark|zed|reports|stardust/i.test(flat), "pt7 no hit carries the matched text");
}

/* pt8 */
check(hitsOf([["b.bin", Buffer.concat([Buffer.from([0, 255, 0, 10]), Buffer.from(bs("C:", "Users", "zed", "x"), "latin1"), Buffer.from([0])])]], ZED)
  .some((h) => h.line === 2 && h.rule === "desk profile"), "pt8 a binary file is read too");

/* pt9 */
{
  const desk = deskOf();
  const own = [["tests/publish-tree.mjs", fs.readFileSync(fileURLToPath(import.meta.url))], ["tools/publish-tree.mjs", fs.readFileSync(TOOL)]];
  const h = hitsOf(own, desk);
  check(typeof pt.officePathHits === "function" && h.length === 0,
    "pt9 this file and the tool pass on this machine's own user and profile" + (h.length ? ": " + h.map((x) => x.file + ":" + x.line).join(", ") : ""));
}

/* pn1 to pn6: the "office names" rule. Every name is put together at run time from halves, so this file passes its own rule. */
{
  const J = (...p) => p.join("");
  const OWNER = [J("Ma", "xim"), J("Gwia", "zda"), J("Ma", "x") + "'s", J("Ma", "x") + ", 2026-01-01", "(" + J("Ma", "x") + ")", J("Ma", "x") + " said so"];
  const SEATS = [J("Claud", "ius"), J("Claud", "ia"), J("Claud", "ette"), J("Cl", "ement"), J("Cl", "ément"), J("Cl", "Ã©ment"), J("Constan", "tius"), J("Cla", "ire"), J("Pa", "ula")];
  const names = (s, base) => hitsOf([["f.txt", s]], Object.assign({ nameBaseline: base || {} }, ZED)).filter((h) => h.rule === "office names");
  for (const s of OWNER.concat(SEATS)) check(names("// " + s + " here").length === 1, "pn1 a name refuses: " + s.replace(/[A-Za-zÃ©é]/g, (c, i) => (i ? "*" : c)));
  const M = J("Ma", "x");
  for (const s of ["Math." + "max(a, b)", "max-width: 3px", "MAX_" + "LEN", "const max = 3", M + " width is 3", M + " size 4", M + "(a)", "Math." + M + "(a)", "maxim" + "um", "Claude" + "x", "pre" + J("Claud", "ius"), J("Claud", "ius") + "x", J("Pa", "ula") + "ner", "the " + J("max", "ima") + " list", "Cl" + "aire" + "s"])
    check(names(s).length === 0, "pn2 a technical word passes: " + s);
  check(names("a " + J("Ma", "xim") + "\n" + J("Pa", "ula") + "\nb").map((h) => h.line).join() === "1,2", "pn3 the line is right");
  check(!/Ma|Pa|Gw/.test(JSON.stringify(names(J("Ma", "xim")))), "pn3 no hit carries the matched text");
  check(hitsOf([[J("docs/", "Claud", "ia", ".md"), "x"]], ZED).some((h) => h.rule === "office names" && h.line === 0), "pn4 a name in a file's name refuses at line 0");
  const two = "// " + J("Ma", "xim") + "\n// " + J("Claud", "ia") + "\n";
  check(names(two, { "f.txt": 2 }).length === 0, "pn5 a file at its baseline count passes");
  check(names(two + "// " + J("Pa", "ula") + "\n", { "f.txt": 2 }).length === 3, "pn5 one name over the baseline refuses, all the file's hits printed");
  check(names(two, { "f.txt": 1 }).length === 2 && names(two, { "g.txt": 5 }).length === 2, "pn5 a file over or off the baseline refuses");
  check(hitsOf([["tools/publish-tree.mjs", two]], Object.assign({ nameBaseline: {} }, ZED)).filter((h) => h.rule === "office names").length === 0, "pn6 the rule's own file is exempt from this rule alone");
  check(hitsOf([["tools/publish-tree.mjs", "x " + bs("C:", "Users", "zed", "p")]], ZED).some((h) => h.rule === "desk profile"), "pn6 ... but not from the others");
  const bl = JSON.parse(fs.readFileSync(path.join(ROOT, pt.NAMES_BASELINE_FILE), "utf8"));
  check(Object.values(bl).every((n) => Number.isInteger(n) && n > 0) && Object.keys(bl).every((k) => k !== "tools/publish-tree.mjs"), "pn7 the baseline holds positive counts and not the rule's own file");
  const ls = spawnSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "buffer", maxBuffer: 1 << 28 });
  if (ls.status === 0) {
    const files = String(ls.stdout).split("\0").filter(Boolean).filter((f) => fs.existsSync(path.join(ROOT, f))).map((f) => [f, fs.readFileSync(path.join(ROOT, f))]);
    const h = hitsOf(files, { nameBaseline: bl }).filter((x) => x.rule === "office names");
    check(h.length === 0, "pn8 this repository's tracked tree is clean against the baseline" + (h.length ? ": " + h.slice(0, 5).map((x) => x.file + ":" + x.line).join(", ") : ""));
  }
}

/* pa1 to pa9: the "office attribution" rule. Every sample is put together at run time, so this file passes its own rule. */
{
  const J = (...p) => p.join("");
  const C = (n) => String.fromCodePoint(n);
  const BSL = String.fromCharCode(92);
  const NLC = String.fromCharCode(10);
  const RULE = "office attribution";
  const keysOf = (s) => pt.attributionKeysOf([["f.txt", s]], ZED)["f.txt"] || [];
  const att = (s, base, file) => hitsOf([[file || "f.txt", s]], Object.assign({ attributionBaseline: base || {} }, ZED)).filter((h) => h.rule === RULE);
  const mask = (s) => s.replace(/[A-Za-z0-9]/g, (c, i) => (i % 5 ? "*" : c));
  const REFUSED = [
    J("copy", "writer, 2026-10-30 00:20"), J("the des", "igner, 2026-11-11"), J("the product des", "igner's sheet of 2026-11-12"), J("2026-11-12 22:35, the test ", "architect"),
    J("des", "igner", C(0x2019), "s round two"), J("copy", "writer's round 3"), J("round two of the des", "igner"),
    J("lead-eng", "ineer-epsilon-dprime-2026-12-08-move-withdraw"), J("words-studio-erase-2026-11-13", ".md"), J("design-choices-2026-10-04", ".md"),
    J("lead-engineer ", C(0x5e2), C(0x2032)), J("test-architect ", C(0x3b1)), J("lead engineer ", "pi-dprime"), J("Claud", "e alpha"), J("the test ", "architect tau"),
    J("lead engineer ", "kaf-tprime"), J("lead-eng", "ineer-resh"), J("test architect ", "he-dprime"), J("copy", "writer ", C(0x3b2)), J("des", "igner ", C(0x3b3)), J("the des", "igner's ", "gamma"), J("chief of ", "staff ", "delta"),
    J("Ar", "gon's second review"), J("Gr", "ok zeta's class A"), J("state/", "drafts/x.md"), J("state", BSL, "drafts", BSL, "x.md"),
    J("(Claud", "e alpha, 21:34)"), J("the test ", "architect's choice of 10:44"), J("Ma", "x, 02:24"), J("Ma", "xim said at 18:46"), J("Claud", "ius's pass of 17:50"),
  ];
  const PASSED = [
    J("the copy", "writer", C(0x2019), "s words"), J("the des", "igner's values"), "the copywriter and the designer agree", "the designer set 3 values",
    "round two of the plan", "the lead engineer seat owns this tree", "Claude Code", "words-studio.mjs", "a 2026-11-12 date alone", "engine-pin-note.md",
    "board 1017", "decision 31", "review 47", "see board 962 and decision 49", "finding 5 of review 12",
    "at 09:00 daily", "12:30 PM", "the des" + "igner he said", "state/index.js", "Math.max(a, 12:30)", J("ar", "gon2 hashes"), J("Arg", "on2id"), "kaf alone", "the ruling stands", J("a rul", "ing of 13:20"), "the decision at 12:00",
  ];
  for (const s of REFUSED) check(att("// " + s + " here").length === 1, "pa1 refuses: " + mask(s));
  for (const s of PASSED) check(att("// " + s + " here").length === 0, "pa2 passes: " + mask(s));
  const bytes = Buffer.from(J("the des", "igner, 2026-11-11 ") + C(0x3b1) + J(" and test ", "architect ") + C(0x3b2)).toString("latin1");
  check(att(bytes).length === 1 && att(Buffer.from(J("test ", "architect ") + C(0x3b2) + C(0x2033)).toString("latin1")).length === 1 && att(Buffer.from(J("copy", "writer ") + C(0x3b2)).toString("latin1")).length === 1,
    "pa3 a file read one byte a character matches a non-ASCII letter written in UTF-8");
  check(att(J("a", NLC, "copy", "writer, 2026-10-30", NLC, "b", NLC, "Claud", "e beta")).map((h) => h.line).join() === "2,4" && !/copy|Claude|2026/.test(JSON.stringify(att(J("copy", "writer, 2026-10-30")))), "pa4 the line is right and no hit carries the matched text");
  check(att("x", {}, J("state-2026-12-01-", "x", ".md")).some((h) => h.line === 0), "pa4 a report's name in a file's name refuses at line 0");
  const two = J("// copy", "writer, 2026-10-30", NLC, "// Claud", "e alpha", NLC);
  const base2 = { "f.txt": keysOf(two) };
  check(base2["f.txt"].length === 2 && base2["f.txt"].every((k) => /^[0-9a-f]{12}$/.test(k)), "pa5 a line's key is 12 hex digits, one for each attribution line");
  check(att(two, base2).length === 0, "pa5 a file as its baseline holds it passes");
  check(att(NLC + NLC + two, base2).length === 0, "pa5 a line that moves keeps its key and passes");
  check(att(J("//   copy", "writer,", TABS(), "2026-10-30", NLC, "// Claud", "e alpha", NLC), base2).length === 0, "pa5 white space inside a line does not change its key");
  const added = two + J("// des", "igner, 2026-11-11", NLC);
  check(att(added, base2).map((h) => h.line).join() === "3", "pa5 one new line refuses, and only that line");
  const swapped = J("// copy", "writer, 2026-10-30", NLC, "// the des", "igner, 2026-11-11", NLC);
  check(att(swapped, base2).map((h) => h.line).join() === "2", "pa5 a new line in the place of an old one, the count the same, refuses");
  check(att(two + two, base2).length === 2 && att(two, { "g.txt": base2["f.txt"] }).length === 2 && att(two, {}).length === 2, "pa5 a line standing twice where the baseline keeps it once refuses once each extra; a file off the baseline refuses all");
  check(hitsOf([["f.txt", two]], Object.assign({ nameBaseline: { "f.txt": 9 } }, ZED)).filter((h) => h.rule === RULE).length === 2, "pa5 the names baseline does not stand for this rule");
  const bl = JSON.parse(fs.readFileSync(path.join(ROOT, pt.ATTRIBUTION_BASELINE_FILE), "utf8"));
  check(Object.values(bl).every((a) => Array.isArray(a) && a.length > 0 && a.every((k) => /^[0-9a-f]{12}$/.test(k))), "pa6 the baseline holds line keys, and no file with none");
  const ls = spawnSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "buffer", maxBuffer: 1 << 28 });
  if (ls.status === 0) {
    const files = String(ls.stdout).split("\0").filter(Boolean).filter((f) => fs.existsSync(path.join(ROOT, f))).map((f) => [f, fs.readFileSync(path.join(ROOT, f))]);
    const h = hitsOf(files, { attributionBaseline: bl }).filter((x) => x.rule === RULE);
    check(h.length === 0, "pa6 this repository's tracked tree is clean against the baseline" + (h.length ? ": " + h.slice(0, 5).map((x) => x.file + ":" + x.line).join(", ") : ""));
    const now = pt.attributionKeysOf(files.filter((f) => f[0] !== pt.ATTRIBUTION_BASELINE_FILE), ZED);
    check(pt.baselineRise(bl, now).length === 0, "pa6 the baseline holds no key the tree no longer has");
  }
  /* pa7: a baseline stands at or below the one it came from. */
  const ref = { "a.txt": ["k1", "k2", "k2"], "b.txt": 3 };
  check(pt.baselineRise({ "a.txt": ["k2", "k1"] }, ref).length === 0 && pt.baselineRise({}, ref).length === 0 && pt.baselineRise({ "b.txt": 2 }, ref).length === 0, "pa7 a baseline with fewer keys, or fewer counts, is no rise");
  check(pt.baselineRise({ "a.txt": ["k1", "k3"] }, ref).length === 1, "pa7 a key in the place of another, the count the same, is a rise");
  check(pt.baselineRise({ "a.txt": ["k1", "k2", "k2", "k2"] }, ref).length === 1 && pt.baselineRise({ "c.txt": ["k1"] }, ref).length === 1 && pt.baselineRise({ "b.txt": 4 }, ref).length === 1 && pt.baselineRise({ "c.txt": 1 }, ref).length === 1, "pa7 a key once more, a file the reference lacks, and a higher count are each a rise");
  check(pt.baselineRise({ "a.txt": ["k1"] }, {}).length === 1, "pa7 against a reference with no files every key is a rise");
  /* pa8: the owner's name where the law or the product's own statement puts it. */
  const own = (file, s) => hitsOf([[file, s]], Object.assign({ nameBaseline: {} }, ZED)).filter((h) => h.rule === "office names").length;
  const ME = J("Ma", "xim Gwia", "zda");
  check(own("LICENSE", "Copyright " + ME) === 0 && own("packaging/license_en.txt", ME + " licenses this") === 0 && own("electron-builder.js", ME) === 0 && own("package.json", "\"author\": \"" + ME + "\"") === 0, "pa8 the licence texts, the installer's metadata and the package author carry the name");
  check(own("ui/x.js", C(0xa9) + " 2026 " + ME + ".") === 0 && own("ui/x.js", J("Etiuda is a trade", "mark of ") + ME) === 0 && own("ui/x.js", J("Licen", "sor: Stardust ") + ME + ", NIP 1") === 0 && own("tests/x.mjs", J("sell", "er line says ") + ME) === 0, "pa8 a copyright, trademark, licensor or seller line carries the name");
  check(own("ui/x.js", "// " + ME + " asked for it") === 1 && own("LICENSE.md", ME) === 1 && own("docs/x.md", "the owner " + J("Ma", "x") + " said") === 1, "pa8 any other line, and any other file, still refuses");
}
function TABS() { return String.fromCharCode(9); }

/* pt10, pt11: the tool in a scratch repository. */
{
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "publish-tree-leg-"));
  try {
    const repo = path.join(scratch, "repo"), hooks = path.join(scratch, "no-hooks");
    fs.mkdirSync(path.join(repo, "tools"), { recursive: true });
    fs.mkdirSync(path.join(repo, "docs"), { recursive: true });
    fs.mkdirSync(hooks);
    fs.copyFileSync(TOOL, path.join(repo, "tools", "publish-tree.mjs"));
    fs.writeFileSync(path.join(repo, "docs", "clean.txt"), "nothing here\n");
    const g = (...a) => spawnSync("git", ["-c", "user.name=leg", "-c", "user.email=leg@example.invalid", "-c", "core.hooksPath=" + hooks,
      "-c", "commit.gpgsign=false", ...a], { cwd: repo, encoding: "utf8" });
    g("init", "-q", "-b", "main");
    g("add", "-A"); g("commit", "-q", "-m", "clean");
    const clean = g("rev-parse", "HEAD").stdout.trim();
    const desk = deskOf();
    const deskPath = (desk.user ? bs("C:", "Users", desk.user) : desk.profile) + "\\plantmarker";
    fs.writeFileSync(path.join(repo, "docs", "note.txt"), "a\nb\nsee " + deskPath + " here\n");
    fs.writeFileSync(path.join(repo, "docs", "rec.txt"), "1\n2\n3\n4\n" + fw("x", REC, "queue", "plantmarker2.md") + "\n");
    g("add", "-A"); g("commit", "-q", "-m", "planted");
    const planted = g("rev-parse", "HEAD").stdout.trim();
    const run = (sha) => {
      const r = spawnSync(process.execPath, [path.join(repo, "tools", "publish-tree.mjs"), sha, "hosted-test", "--clone", path.join(scratch, "clone")],
        { cwd: repo, encoding: "utf8", env: Object.assign({}, process.env, { ETIUDA_RUNS: path.join(scratch, "runs") }) });
      return { status: r.status, said: String(r.stdout) + String(r.stderr) };
    };
    const p = run(planted);
    check(p.status === 1 && /docs\/note\.txt:3 +desk profile/.test(p.said) && /docs\/rec\.txt:5 +office record/.test(p.said) && /REFUSED: 2 place\(s\)/.test(p.said),
      "pt10 the planted tree refuses at 1b with exit 1, file:line and rule (exit " + p.status + ")");
    check(!/plantmarker/.test(p.said), "pt10 the planted text is never printed");
    const c = run(clean);
    check(c.status === 1 && /1b\. no path/.test(c.said) && /no content scan/.test(c.said), "pt11 the clean tree passes 1b and stops at step 2 (exit " + c.status + ")");
  } finally { dropScratch(scratch, "publish-tree"); }
}

process.stdout.write("publish-tree: " + passed + " passed, " + failed + " failed\n");
process.exit(failed ? 1 : 0);
