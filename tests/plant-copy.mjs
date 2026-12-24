/* PLANTED FAULTS IN A SCRATCH COPY, for a suite that runs one leg alone when an environment variable names it.
 *
 *   import { copyPlants } from "./plant-copy.mjs";
 *   copyPlants({ root, self, label, onlyVar, plants: [{ mark, leg, rel, line }], check, skip });
 *
 * Each plant is the line of `rel` that carries the mark plant:<mark> in a comment, replaced by `line` in a scratch copy of the
 * tree (tests/plants-tree.mjs), never in the checkout; a mark named for ui/app.js is followed into the one script ui/index.html
 * loads that holds it (tests/ui-code.mjs). The copy's own copy of the suite then runs with `onlyVar` set to the
 * plant's leg and ETIUDA_PLANTS=off, and the plant holds only where that child exits non-zero and prints "FAIL <leg>". The
 * copy's file is put back by its sha256 before the next plant, and once all have run the checkout's src/, shell/ and ui/
 * are held to the sha256 they had before. ETIUDA_PLANTS=off (a merge's area run) skips the phase and counts each plant as
 * skipped through `skip`; the release profile runs with plants on, so the phase still runs there.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { plantsTree, treeSha, dropPlantsTree } from "./plants-tree.mjs";
import { familyOf, textHolder } from "./ui-code.mjs";

const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";
const sha = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

/* The one file of rel's family (tests/ui-code.mjs) holding the comment plant:<mark>; rel itself for a file with no family.
   It throws naming every holder where none or more than one holds it. */
export function markHolder(root, rel, mark) {
  const fam = familyOf(root, rel);
  if (!fam) return rel;
  const tag = "/* plant:" + String(mark).replace(/^plant:/, "") + " */";
  const holders = fam.filter((r) => fs.readFileSync(path.join(root, r), "utf8").indexOf(tag) >= 0);
  if (holders.length !== 1) throw new Error("plant " + tag + " is in " + (holders.length ? holders.join(", ") : "none") + " of the files ui/index.html loads, not one");
  return holders[0];
}

/* What a child stopped at its time limit leaves behind: ending it on Windows ends that process alone, so the browser it started would
   stay open. The processes `pid` started, begun after it, are closed by number with what they started; true where it could look. */
export function closeLeft(pid, since) {
  if (process.platform !== "win32" || !Number.isInteger(pid)) return false;
  const look = spawnSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", "Get-CimInstance Win32_Process -Filter 'ParentProcessId=" + pid + "' | ForEach-Object { \"$($_.ProcessId) $(([DateTimeOffset]$_.CreationDate).ToUnixTimeMilliseconds())\" }"],
    { encoding: "utf8", timeout: 30000, windowsHide: true });
  if (look.status !== 0) return false;
  for (const l of String(look.stdout || "").split(/\r?\n/)) {
    const [left, at] = l.trim().split(" ").map(Number);
    if (left > 0 && at >= since) spawnSync("taskkill.exe", ["/PID", String(left), "/T", "/F"], { stdio: "ignore", timeout: 30000, windowsHide: true });
  }
  return true;
}

export function copyPlants({ root, self, label, onlyVar, plants, check, skip, timeout }) {
  if (PLANTS_OFF) {
    for (const p of plants) skip("plant " + p.mark + " turns " + p.leg + " red in a scratch copy (ETIUDA_PLANTS=off)");
    skip("the checkout is unchanged after the scratch-copy plants of " + label + " (ETIUDA_PLANTS=off)");
    return;
  }
  const before = treeSha(root);
  let copy = null;
  try {
    copy = plantsTree(root, label);
    const child = path.join(copy, path.relative(root, self));
    for (const p of plants) {
      let rel;
      try { rel = markHolder(copy, p.rel, p.mark); } catch (e) { check(false, String((e && e.message) || e)); continue; }
      const file = path.join(copy, rel);
      const buf = fs.readFileSync(file), want = sha(buf), text = buf.toString("utf8");
      const nl = text.indexOf("\r\n") >= 0 ? "\r\n" : "\n";
      const lines = text.split(nl);
      const tag = "/* plant:" + p.mark + " */";
      const hits = lines.map((l, i) => (l.indexOf(tag) >= 0 ? i : -1)).filter((i) => i >= 0);
      if (hits.length !== 1) { check(false, "plant " + p.mark + " is on " + hits.length + " lines of " + rel + ", not one"); continue; }
      lines[hits[0]] = p.line;
      let out = "", status = null;
      try {
        fs.writeFileSync(file, lines.join(nl));
        const since = Date.now();
        const run = spawnSync(process.execPath, [child], {
          cwd: copy, encoding: "utf8", timeout: timeout || 180000,
          env: Object.assign({}, process.env, { [onlyVar]: p.leg, ETIUDA_PLANTS: "off" }),
        });
        out = String(run.stdout || "") + String(run.stderr || "");
        status = run.status;
        if (run.error && run.error.code === "ETIMEDOUT") { closeLeft(run.pid, since); out += " (stopped at its time limit)"; }
      } finally {
        fs.writeFileSync(file, buf);
      }
      const back = sha(fs.readFileSync(file)) === want;
      const red = status !== 0 && status !== null && out.indexOf("FAIL " + p.leg) >= 0;
      check(red && back, "plant " + p.mark + " turns " + p.leg + " red in a scratch copy, and the copy's " + rel
        + " is put back by sha256: red=" + red + " back=" + back + (red ? "" : " status=" + status + " tail=" + out.slice(-300).replace(/\s+/g, " ")));
    }
  } finally {
    if (copy) dropPlantsTree(copy, root);
  }
  check(treeSha(root) === before, "the checkout's src/, shell/ and ui/ are unchanged after the scratch-copy plants of " + label);
}

/* A text substitution kept as it was, anchored to the plant: mark on the line where it starts.
   The mark is not part of the fault. A `from` that already quotes its own mark is applied on that
   line alone. A harness file under tests/ with no mark is still rewritten by its text. */
function stripPlantMarks(s) {
  return s.replace(/[ \t]*\/\* plant:[A-Za-z0-9_-]+ \*\//g, "");
}

/* The file of rel's family (tests/ui-code.mjs) that plantText(from) lands in: the one holding the mark `from` quotes, else the
   one whose text, its plant marks set aside, holds `from`. Any other rel is itself. */
export function plantHolder(root, rel, from) {
  const own = String(from).match(/\/\* plant:([A-Za-z0-9_-]+) \*\//);
  if (own) return markHolder(root, rel, own[1]);
  const lf = (s) => String(s).split("\r\n").join("\n");
  const needle = stripPlantMarks(lf(from));
  return textHolder(root, rel, (t) => stripPlantMarks(lf(t)).indexOf(needle) >= 0,
    "the plant text " + JSON.stringify(needle.slice(0, 80)));
}

/* plantText of the file of rel's family that holds `from`, read from root: { rel, file, buf, next }. The caller writes next
   to file and puts buf back. */
export function plantFile(root, rel, from, to) {
  const at = plantHolder(root, rel, from);
  const file = path.join(root, at);
  const buf = fs.readFileSync(file);
  return { rel: at, file, buf, next: plantText(buf.toString("utf8"), from, to, at) };
}

/* A planted page for tests/page-stand-in.mjs's `source`, in memory: { [rel]: text } for the one script of ui/app.js's family
   that holds the plant. pagePlant applies plantText; pageLine replaces the line carrying plant:<mark> whole, and gives null
   where that line is not one line of the file holding the mark. */
export function pagePlant(root, from, to) {
  const at = plantHolder(root, "ui/app.js", from);
  return { [at]: plantText(fs.readFileSync(path.join(root, at), "utf8"), from, to, at) };
}

export function pageLine(root, mark, line) {
  const at = markHolder(root, "ui/app.js", mark);
  const text = fs.readFileSync(path.join(root, at), "utf8"), nl = text.indexOf("\r\n") >= 0 ? "\r\n" : "\n";
  const tag = "/* plant:" + String(mark).replace(/^plant:/, "") + " */", lines = text.split(nl);
  const hits = lines.map((l, i) => (l.indexOf(tag) >= 0 ? i : -1)).filter((i) => i >= 0);
  if (hits.length !== 1) return null;
  lines[hits[0]] = line;
  return { [at]: lines.join(nl) };
}

export function plantText(text, from, to, rel) {
  if (process.env.ETIUDA_PLANTS === "off") throw new Error("plantText is the plants-on path");
  const nl = text.indexOf("\r\n") >= 0 ? "\r\n" : "\n";
  const norm = (s) => (nl === "\n" ? s : s.replace(/\r\n/g, "\n").split("\n").join(nl));
  const needleRaw = norm(from);
  const toNorm = norm(to);
  const where = rel || "the file";
  const own = needleRaw.match(/\/\* plant:([A-Za-z0-9_-]+) \*\//);
  if (own) {
    const mark = "/* plant:" + own[1] + " */";
    const lines = text.split(nl);
    const hits = [];
    for (let i = 0; i < lines.length; i++) if (lines[i].indexOf(mark) >= 0) hits.push(i);
    if (hits.length !== 1) throw new Error("plant " + own[1] + " is on " + hits.length + " lines of " + where);
    const count = lines[hits[0]].split(needleRaw).length - 1;
    if (count !== 1) throw new Error("plant " + own[1] + " substitution matches " + count + " on its line of " + where);
    lines[hits[0]] = lines[hits[0]].split(needleRaw).join(toNorm);
    return lines.join(nl);
  }
  const lines = text.split(nl);
  const bareLines = lines.map(stripPlantMarks);
  const bare = bareLines.join(nl);
  const needle = stripPlantMarks(needleRaw);
  const count = needle.length ? bare.split(needle).length - 1 : 0;
  if (count !== 1) throw new Error(where + " substitution matches " + count);
  const at = bare.indexOf(needle);
  const startLine = bare.slice(0, at).split(nl).length - 1;
  const marks = lines[startLine].match(/\/\* plant:[A-Za-z0-9_-]+ \*\//g) || [];
  const harness = typeof rel === "string" && /(^|\/)tests\//.test(rel.replace(/\\/g, "/"));
  if (marks.length !== 1) {
    if (harness && marks.length === 0) return text.split(needleRaw).join(toNorm);
    throw new Error(where + " target line has " + marks.length + " plant marks");
  }
  /* Marks outside the matched lines stay. The fault is the same bytes text.replace would write
     once the marks on the matched lines are set aside. */
  const off = [0];
  for (let i = 0; i < bareLines.length; i++) off.push(off[i] + bareLines[i].length + nl.length);
  const end = at + needle.length;
  let endLine = startLine;
  const last = end === at ? at : end - 1;
  while (endLine + 1 < bareLines.length && off[endLine + 1] <= last) endLine++;
  const prefix = bare.slice(off[startLine], at);
  const suffix = bare.slice(end, off[endLine] + bareLines[endLine].length);
  const mid = prefix + toNorm + suffix;
  let midLines = mid === "" ? [] : mid.split(nl);
  if (mid.endsWith(nl)) midLines = midLines.slice(0, -1);
  return lines.slice(0, startLine).concat(midLines, lines.slice(endLine + 1)).join(nl);
}
