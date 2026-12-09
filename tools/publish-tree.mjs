/* THE TREE, PUBLISHED WITHOUT ITS HISTORY. This repository keeps its history to itself; a public repository receives one
 * commit per published tree, each the child of the last, so what is public is a chain of trees and never this repository's
 * commits, messages or branches.
 *
 *     node tools/publish-tree.mjs <commit> <hosted-test|main> [--clone <dir>] [--push]
 *
 * IN ORDER, and each step refuses before the next:
 *   1. the commit's tree is exported with git archive (files only, no history) into a fresh scratch folder, and the export is
 *      shown to be that tree: its files, read into an index that starts from the commit's tree, write the same tree id;
 *  1b. every exported file, its name and its bytes, is read for a path that leads off the tree onto the machine that made it
 *      or into the office's private record (officePathHits below). A hit refuses, printed as file:line and the rule's name,
 *      never the text. It runs before the scan because it needs nothing the scan needs, so a tree with no name list meets it;
 *   2. the tree is scanned by the content scan the commit hooks run, tools/pre-commit --tree, the file the hooks are installed
 *      from, run in a detached worktree of this repository at the commit so that it reads the tree and the repository's own
 *      name list (git's common directory, which no clone carries). A hit refuses, and the scan prints a place, never the text.
 *      The scan must also say it read the quote half against a held-back catalog and judged addresses: a scan that ran its name
 *      half alone, or judged no addresses and identifiers, is not enough to publish on, and is refused;
 *   3. the public repository's URL is the one line of .publish-remote in the commit's tree, its only home. It refuses while
 *      that line is the placeholder, when it names this repository's own origin or the private destination tools/pre-push
 *      allows, and when the clone below would push anywhere else;
 *   4. the export is committed in a local clone of the public repository (bare, under ETIUDA_RUNS, never inside this one), as
 *      the child of the clone's current branch tip, message "tree of <sha8>", and the commit's tree id must be the commit's own.
 * With --push, and only then:
 *   5. the clone's branch is pushed, never forced, to refs/heads/hosted-test-<sha8> (hosted-test) or main (main), with
 *      ETIUDA_PUSH set to today's date for that one push; for main the public main must be an ancestor of what is pushed.
 *      THE FIRST TREE LANDS ON MAIN, whatever the purpose: while the public repository has no main, a dispatch finds no
 *      workflow (GitHub reads workflow_dispatch from the default branch), so the push goes to main;
 *   6. .github/workflows/hosted-area.yml is dispatched on the public repository for the pushed branch, carrying the full sha.
 * With --push the hook git runs (.git/hooks/pre-commit) must be tools/pre-commit byte for byte, so the scan that judged the tree
 * is the scan that judges every commit.
 *
 * Exit: 0 done, 1 refused, 2 usage. Scratch goes in a fresh folder under ETIUDA_RUNS/publish-tree and is removed at the end.
 */
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
export const REMOTE_FILE = ".publish-remote";
export const PLACEHOLDER = "PLACEHOLDER";
export const WORKFLOW = "hosted-area.yml";

const git = (cwd, args, opts = {}) => spawnSync("git", args, Object.assign({ cwd, encoding: "utf8", maxBuffer: 1 << 30 }, opts));
const out = (cwd, args, opts) => { const r = git(cwd, args, opts); return r.status === 0 ? String(r.stdout).trim() : null; };

/* The comparison tools/pre-push makes: host and path, no scheme, no credentials, no trailing .git, any case. */
export function norm(url) {
  return String(url || "").trim()
    .replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, "").replace(/^[^@/]*@/, "").replace(/^([^/:]*):/, "$1/")
    .replace(/\\/g, "/").replace(/\/*$/, "").replace(/\.git$/, "").toLowerCase();
}

/* The first line that is not a comment. */
export function remoteLine(text) {
  for (const l of String(text || "").split(/\r?\n/)) {
    const t = l.replace(/#.*/, "").trim();
    if (t) return t;
  }
  return "";
}

/* Step 3's three refusals, as a function of the line, the private remotes and the clone's remote, so a leg can hold it. */
export function remoteRefusal(line, privates, cloneUrl) {
  if (!line) return REMOTE_FILE + " names no remote";
  if (line === PLACEHOLDER || line.startsWith(PLACEHOLDER)) return REMOTE_FILE + " still holds the placeholder: the public repository is not named yet";
  for (const p of privates) if (p && norm(p) === norm(line)) return REMOTE_FILE + " names this repository's own private remote (" + p + ")";
  if (cloneUrl !== undefined && norm(cloneUrl) !== norm(line))
    return "the clone pushes to " + (cloneUrl || "<nowhere>") + ", not to the remote " + REMOTE_FILE + " names (" + line + ")";
  return "";
}

/* What the scan's summary must say before a tree is published on it. */
export function scanCovers(summary) {
  const m = /against (\d+) held-back catalog/.exec(summary || "");
  if (!m || Number(m[1]) < 1) return "the scan ran without a held-back catalog (its name half alone), so it cannot clear a tree for publication";
  if (!/addresses and identifiers judged/.test(summary)) return "the scan judged no addresses and identifiers, so it cannot clear a tree for publication";
  return "";
}

/* STEP 1b: PATHS THAT LEAD OFF THE TREE, AND NAMES. Four rules, each a regular expression over a file's name and over its bytes read as
 * latin1 (so a binary file is read too, and a byte is a character):
 *   "desk profile"       the profile folder of the user running this tool: the segment Users, a slash or backslash (any
 *                        number, so an escaped string counts), then that user's name as a whole segment, any case; and the
 *                        profile folder the environment names (USERPROFILE, or HOME where there is none), its segments
 *                        joined by any run of slashes or backslashes, any case. Both are built at run time from os.userInfo()
 *                        and the environment, so no user's name is ever written into this file. Another user's profile,
 *                        an invented one in a leg, passes.
 *   "office record"      the office's record: a segment named state, then briefs, reports, memory or queue as the next
 *                        folder, or decisions, board or index as a name alone or with .md (so a module named state/index.js
 *                        passes).
 *   "office names"      the owner's names and the office's seat names (the rule's comment above says exactly which), against a
 *                        per-file baseline that only falls (NAMES_BASELINE_FILE).
 *   "office attribution" the attribution pattern set above (a role's dated word, a role's numbered round, a report or brief named
 *                        by its file, a seat named by its letter), against its own per-file baseline that only falls
 *                        (ATTRIBUTION_BASELINE_FILE); a role named alone passes.
 *   "office repository"  the office repository's folder name, a hyphen or an underscore between its two words (the
 *                        company's web address, one word, passes).
 * Each hit is { file, line, rule }: line 0 is the file's name, otherwise the 1-based line of the match. The matched text is
 * never returned, so nothing that prints a hit can print what was found. */
const SEP = "[\\\\/]+";
const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/* THE ATTRIBUTION PATTERN SET: what a published file may not carry of the office's record, in these forms: a role's dated
 * word, a role's numbered round, a report or brief named by its file, a seat named by its letter, a reviewer's name
 * (named by its first word), a path into the office's drafts, and a time of day beside a role, a seat or a name. A role named alone
 * passes: the words a copywriter wrote or the values a designer set may be cited, with nothing of when, which round or
 * which run. A bare number (board, decision or review) is no form of it: only the date, the quote or the name that travels
 * with a number is. One set, read by the rule "office attribution" below and by tools/comment-only.mjs, so the two cannot
 * disagree. A file is read as its bytes one byte a character, so each non-ASCII character is written both ways. */
const NL = String.fromCharCode(10);
const TAB = String.fromCharCode(9);
const BS = String.fromCharCode(92);
const SP = "[ ]";
const both = (ch) => { const l = Buffer.from(ch, "utf8").toString("latin1"); return l === ch ? ch : ch + "|" + l; };
const range = (a, b) => { const o = []; for (let c = a; c <= b; c++) o.push(both(String.fromCodePoint(c))); return o.join("|"); };
const GREEK_CHARS = range(0x3b1, 0x3c9) + "|" + range(0x391, 0x3a9);
const HEBREW_CHARS = range(0x5d0, 0x5ea);
const PRIMES = "(?:" + both(String.fromCodePoint(0x2032)) + "|" + both(String.fromCodePoint(0x2033)) + "|')*";
const APOS = "(?:'|" + both(String.fromCodePoint(0x2019)) + ")";
const ROLE = "(?:copywriter|(?:product[ -])?designer|test[ -]architect|lead[ -]engineer|lead[ -]researcher|chief of staff|reviewer|researcher|accountant)";
const SEAT = "(?:test[ -]architect|lead[ -]engineer|lead[ -]researcher|product[ -]designer|copywriter|designer|chief[ -]of[ -]staff|Claude)";
const DATE = "20[0-9][0-9]-[0-9][0-9]";
const ORDINAL = "(?:[0-9]+|one|two|three|four|five|six|seven|eight|nine|ten|first|second|third|fourth|fifth)";
const GREEK_NAMES = "(?:alpha|beta|gamma|delta|epsilon|zeta|eta|theta|iota|kappa|lambda|mu|nu|xi|omicron|pi|rho|sigma|tau|upsilon|phi|chi|psi|omega)";
const HEBREW_SAFE = "(?:aleph|gimel|dalet|vav|zayin|chet|yod|kaf|lamed|samekh|ayin|tsade|qof|resh|tav)";
const HEBREW_BARE = "(?:bet|he|tet|mem|nun|pe|shin)";
const PRIME_WORD = "-?[a-z]?prime";
const LETTER = "(?:(?:" + GREEK_NAMES + "|" + HEBREW_SAFE + "|" + GREEK_CHARS + "|" + HEBREW_CHARS + ")(?:" + PRIME_WORD + "|" + PRIMES + ")|(?:" + HEBREW_BARE + ")" + PRIME_WORD + ")";
const STOP = "[^" + NL + ".;!?]";
const BEFORE = "(?<![A-Za-z0-9_])";
const AFTER = "(?![A-Za-z0-9_])";
const SLASHES = "[/" + BS + BS + "]+";
const TIME = "(?<![0-9:.])(?:[01]?[0-9]|2[0-3]):[0-5][0-9](?![0-9:])";
const NAMED = "(?:Claudius|Claudia|Claudette|Cl(?:e|" + both(String.fromCodePoint(0xe9)) + ")ment|Constantius)";
const F = (form, ...srcs) => srcs.map((src) => ({ form, re: new RegExp(src, "gi") }));
const FC = (form, src) => ({ form, re: new RegExp(src, "g") });
export const ATTRIBUTION_RULE = "office attribution";
export const ATTRIBUTION_FORMS = [
  ...F("a role's dated word",
    BEFORE + ROLE + "(?:" + APOS + "s)?" + STOP + "{0,40}?(?<![0-9])" + DATE,
    "(?<![0-9])" + DATE + "(?:-[0-9][0-9])?" + STOP + "{0,25}?" + BEFORE + ROLE + AFTER),
  ...F("a role's numbered round",
    BEFORE + ROLE + "(?:" + APOS + "s)?" + SP + "+(?:round|pass|read|review|batch|wave)" + SP + "+" + ORDINAL + AFTER,
    BEFORE + ROLE + "(?:" + APOS + "s)?" + SP + "+" + ORDINAL + "(?:st|nd|rd|th)?" + SP + "+(?:round|pass|read|review)" + AFTER,
    BEFORE + "(?:round|pass)" + SP + "+" + ORDINAL + SP + "+(?:of|by|from)" + SP + "+(?:the" + SP + "+)?" + ROLE + AFTER),
  ...F("a report or brief named by its file",
    "(?<![A-Za-z0-9_-])(?:lead-engineer|test-architect|lead-researcher|product-designer|copywriter|designer|chief-of-staff|claude|claudius|claudia|claudette|clement|constantius)(?:-[a-z0-9]+)*-20[0-9][0-9]-[0-9][0-9]-[0-9][0-9](?:-[a-z0-9]+)*" + AFTER,
    "(?<![A-Za-z0-9_-])[a-z0-9]+(?:-[a-z0-9]+)*-20[0-9][0-9]-[0-9][0-9]-[0-9][0-9](?:-[a-z0-9]+)*[.]md" + AFTER),
  ...F("a seat named by its letter", BEFORE + SEAT + "(?:" + APOS + "s)?(?:-|" + SP + "+)" + LETTER + "(?:" + APOS + "s)?" + AFTER),
  FC("a reviewer's name", BEFORE + "(?:Gr" + "ok|Arg" + "on)" + AFTER),
  ...F("a path into the office's drafts", "(?<![A-Za-z0-9_.-])state" + SLASHES + "drafts" + SLASHES),
  ...F("a time of day with no year",
    BEFORE + "(?:" + ROLE + "|" + SEAT + "(?:" + APOS + "s)?(?:-|" + SP + "+)" + LETTER + "|" + NAMED + ")(?:" + APOS + "s)?" + STOP + "{0,30}?" + TIME),
  FC("a time of day with no year", "(?<![A-Za-z0-9_.$-])Max(?:im)?(?![A-Za-z0-9_-])" + STOP + "{0,30}?" + TIME),
];
export const ATTRIBUTION_PATTERNS = ATTRIBUTION_FORMS.map((f) => f.re);
/* The 1-based lines of text that carry the set (or one form of it), in order. */
export function attributionLines(text, form) {
  const lines = new Set();
  for (const f of ATTRIBUTION_FORMS) {
    if (form && f.form !== form) continue;
    const re = new RegExp(f.re.source, f.re.flags);
    let m, line = 1, at = 0;
    while ((m = re.exec(text))) {
      for (; at < m.index; at++) if (text.charCodeAt(at) === NL.charCodeAt(0)) line++;
      lines.add(line);
      if (m[0].length === 0) re.lastIndex++;
    }
  }
  return [...lines].sort((a, b) => a - b);
}
/* A line's key in a baseline: its text with white space made one space, hashed, so a line that moves keeps its key and a new line has none. */
export function lineKey(s) {
  const t = String(s).split(TAB).join(" ").split(String.fromCharCode(13)).join("").split(" ").filter(Boolean).join(" ");
  return crypto.createHash("sha256").update(t, "latin1").digest("hex").slice(0, 12);
}

const OFFICE_RULES = [
  { rule: "office record", re: new RegExp("(?<![A-Za-z0-9_.-])state" + SEP + "(?:(?:briefs|reports|memory|queue)[\\\\/]|(?:decisions|board|index)(?:\\.md(?![A-Za-z0-9_])|(?![A-Za-z0-9_.-])))", "gi") },
  { rule: "office repository", re: new RegExp("(?<![A-Za-z0-9_.-])stardust[-_]core(?![A-Za-z0-9_])", "gi") },
  /* "office names": the owner's names and the office's seat names, whole words, CASE-SENSITIVE (so max, MAX_ and Math.max pass).
   * THIS LIST IS THE ONE PLACE THE NAMES ARE WRITTEN, which is why NAMES_SELF below exempts this file from this rule alone.
   * Owner: the owner's names (short and full), except before a technical noun or a call
   * parenthesis, or after a dot, dollar, hyphen or underscore. Seats: the six whole words of the second group; the accented
   * one is matched as read (latin1) in its UTF-8 bytes too, since a file is read as latin1 here. */
  { rule: "office names", re: new RegExp(String.raw`(?<![A-Za-z0-9_.$-])(?:Maxim|Gwiazda|Max(?![A-Za-z0-9_-])(?!\s+(?:width|height|length|size|value|count|number|items|chars|bytes|retries|depth|age|attempts|tries|rows|lines|files)\b)(?!\()`
    + String.raw`|Claudius|Claudia|Claudette|Cl(?:e|\u00e9|\u00c3\u00a9)ment|Constantius|Claire|Paula)(?![A-Za-z0-9_])`, "g") },
  ...ATTRIBUTION_PATTERNS.map((re) => ({ rule: ATTRIBUTION_RULE, re })),
];

/* THE NAMES BASELINE. The tree held names before this rule: tools/publish-names-baseline.json maps a file to how many lines of it
 * hit "office names" on the day the rule was set. A file may hold that many and no more, so the count only ever falls; a file not
 * listed holds none. A file over its count has all its hits printed (the new one cannot be told from the old). The file that
 * writes the pattern is exempt from this rule alone. */
export const NAMES_RULE = "office names";
export const NAMES_BASELINE_FILE = "tools/publish-names-baseline.json";
export const NAMES_SELF = ["tools/publish-tree.mjs"];
export const ATTRIBUTION_BASELINE_FILE = "tools/publish-attribution-baseline.json";

export function officePathRules({ user, profile } = {}) {
  const rules = [];
  const name = String(user || "").trim();
  if (name) rules.push({ rule: "desk profile", re: new RegExp("(?<![A-Za-z0-9_.-])users" + SEP + escapeRe(name) + "(?![A-Za-z0-9_.-])", "gi") });
  const segs = String(profile || "").split(/[\\/]+/).filter(Boolean);
  if (segs.length >= 2) rules.push({ rule: "desk profile", re: new RegExp("(?<![A-Za-z0-9_.-])" + segs.map(escapeRe).join(SEP) + "(?![A-Za-z0-9_.-])", "gi") });
  return rules.concat(OFFICE_RULES.map((r) => ({ rule: r.rule, re: new RegExp(r.re.source, r.re.flags) })));
}

/* LEGAL IDENTITY: the owner's own name stands, by law or by the product's own statement, in the licence texts, the package
 * author, the installer's metadata, and on any line that states a copyright, a trademark, a licensor or a seller. Those are not
 * attributions, and the names rule leaves them. */
export const NAMES_LEGAL_FILES = ["LICENSE", "electron-builder.js", "package.json"];
export const NAMES_LEGAL_PREFIXES = ["packaging/license_"];
export const NAMES_LEGAL_LINE = new RegExp("(?<![" + String.fromCharCode(0xc2, 0xc3) + "])" + String.fromCharCode(0xa9) + "|" + String.fromCharCode(0xc2, 0xa9) + "|[(]c[)]|copyright|trademark|licensor|licenser|seller|(?<![A-Za-z0-9_])NIP(?![A-Za-z0-9_])|(?<![A-Za-z0-9_])VAT(?![A-Za-z0-9_])", "i");
const legalFile = (f) => NAMES_LEGAL_FILES.includes(f) || NAMES_LEGAL_PREFIXES.some((p) => f.startsWith(p));

/* files: an iterable of [name, bytes or string]. Returns the hits, sorted by file then line, one per file, line and rule.
 * desk.nameBaseline is { file: count }; desk.attributionBaseline is { file: [line keys] }, a key once for each time the line stands. */
export function officePathHits(files, desk = {}) {
  const rules = officePathRules(desk);
  const nameBase = desk.nameBaseline || {};
  const attrBase = desk.attributionBaseline || {};
  const hits = [], seen = new Set();
  const add = (file, line, rule, key) => { const k = file + "\0" + line + "\0" + rule; if (!seen.has(k)) { seen.add(k); hits.push({ file, line, rule, key }); } };
  for (const [file, body] of files) {
    const text = Buffer.isBuffer(body) ? body.toString("latin1") : String(body);
    let lines = null;
    const lineOf = (n) => { if (!lines) lines = text.split(NL); return lines[n - 1] || ""; };
    for (const { rule, re } of rules) {
      re.lastIndex = 0;
      if (re.test(file)) add(file, 0, rule, rule === ATTRIBUTION_RULE ? lineKey(file) : undefined);
      re.lastIndex = 0;
      let m, line = 1, at = 0;
      while ((m = re.exec(text))) {
        for (; at < m.index; at++) if (text.charCodeAt(at) === 10) line++;
        if (rule !== NAMES_RULE || !(legalFile(file) || NAMES_LEGAL_LINE.test(lineOf(line)))) add(file, line, rule, rule === ATTRIBUTION_RULE ? lineKey(lineOf(line)) : undefined);
        if (m[0].length === 0) re.lastIndex++;
      }
    }
  }
  const named = new Map();
  for (const h of hits) if (h.rule === NAMES_RULE) named.set(h.file, (named.get(h.file) || 0) + 1);
  /* An attribution line is refused for each time its key stands in the file beyond the times the baseline keeps it. */
  const kept = new Map();
  for (const [file, keys] of Object.entries(attrBase)) { const c = new Map(); for (const k of keys) c.set(k, (c.get(k) || 0) + 1); kept.set(file, c); }
  const refused = hits.filter((h) => {
    if (h.rule === NAMES_RULE) return !NAMES_SELF.includes(h.file) && named.get(h.file) > (Object.prototype.hasOwnProperty.call(nameBase, h.file) ? Number(nameBase[h.file]) || 0 : 0);
    if (h.rule !== ATTRIBUTION_RULE) return true;
    return true;
  });
  const result = [];
  const used = new Map();
  for (const h of refused.slice().sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line))) {
    if (h.rule === ATTRIBUTION_RULE) {
      const c = kept.get(h.file), id = h.file + "\0" + h.key;
      const allowed = c ? c.get(h.key) || 0 : 0, u = used.get(id) || 0;
      if (u < allowed) { used.set(id, u + 1); continue; }
    }
    result.push({ file: h.file, line: h.line, rule: h.rule });
  }
  return result.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line));
}

/* The keys a baseline would hold for these files: every attribution line, as it stands now. */
export function attributionKeysOf(files, desk = {}) {
  const rules = officePathRules(desk).filter((r) => r.rule === ATTRIBUTION_RULE);
  const keys = {};
  for (const [file, body] of files) {
    const text = Buffer.isBuffer(body) ? body.toString("latin1") : String(body);
    const lines = text.split(NL);
    const seenLine = new Set();
    const note = (n, k) => { if (!seenLine.has(n)) { seenLine.add(n); (keys[file] = keys[file] || []).push(k); } };
    for (const { re } of rules) { re.lastIndex = 0; if (re.test(file)) note(0, lineKey(file)); }
    for (const n of attributionLines(text)) note(n, lineKey(lines[n - 1] || ""));
  }
  for (const f of Object.keys(keys)) keys[f].sort();
  return keys;
}

/* What of a baseline stands above a reference: a file whose keys are not all in the reference (a key once for each time it stands), or whose count is higher. */
export function baselineRise(tree, reference) {
  const rises = [];
  for (const [file, v] of Object.entries(tree || {})) {
    const ref = reference && Object.prototype.hasOwnProperty.call(reference, file) ? reference[file] : null;
    if (Array.isArray(v)) {
      const c = new Map();
      for (const k of Array.isArray(ref) ? ref : []) c.set(k, (c.get(k) || 0) + 1);
      let extra = 0;
      for (const k of v) { const left = c.get(k) || 0; if (left > 0) c.set(k, left - 1); else extra++; }
      if (extra) rises.push(file + " (" + extra + " line" + (extra === 1 ? "" : "s") + " more)");
    } else if (Number(v) > (ref === null ? 0 : Number(ref) || 0)) rises.push(file + " (" + (Number(v) - (ref === null ? 0 : Number(ref) || 0)) + " more)");
  }
  return rises;
}

/* The baselines as the exported tree carries them ({} when it carries none, so every hit then refuses). */
export function attributionBaselineOf(dir) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, ATTRIBUTION_BASELINE_FILE), "utf8")); } catch { return {}; }
}
export function namesBaselineOf(dir) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, NAMES_BASELINE_FILE), "utf8")); } catch { return {}; }
}

/* This machine's user and profile, as step 1b reads them. */
export function thisDesk() {
  let user = "";
  try { user = os.userInfo().username || ""; } catch { user = ""; }
  return { user: user || process.env.USERNAME || process.env.USER || "", profile: process.env.USERPROFILE || process.env.HOME || "" };
}

/* The exported files under dir, as [name with forward slashes, bytes]; a symbolic link is read as its target's name. */
export function* exportedFiles(dir, rel = "") {
  for (const e of fs.readdirSync(path.join(dir, rel), { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const r = rel ? rel + "/" + e.name : e.name, full = path.join(dir, r);
    if (e.isSymbolicLink()) yield [r, Buffer.from(fs.readlinkSync(full), "utf8")];
    else if (e.isDirectory()) yield* exportedFiles(dir, r);
    else if (e.isFile()) yield [r, fs.readFileSync(full)];
  }
}

function refuse(msg) { process.stderr.write("publish-tree: REFUSED: " + msg + "\n"); return 1; }
const say = (m) => process.stdout.write("publish-tree: " + m + "\n");
const inside = (child, parent) => { const r = path.relative(path.resolve(parent), path.resolve(child)); return r === "" || (!r.startsWith("..") && !path.isAbsolute(r)); };

function stamp() { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "-" + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()); }
function today() { const d = new Date(), p = (n) => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()); }

/* The tree id an index starting from `base` writes once `dir`'s files are read into it, in the repository at `gitDir`, the
   files `modes` names marked executable. It runs in `dir`, so the pathspec is the export and nothing else. */
function treeOfFiles(gitDir, indexFile, base, dir, modes) {
  const env = Object.assign({}, process.env, { GIT_INDEX_FILE: indexFile });
  const g = (args) => git(dir, ["--git-dir=" + gitDir, "--work-tree=" + dir].concat(args), { env });
  const steps = [base ? ["read-tree", base] : ["read-tree", "--empty"], ["add", "-A", "-f", "--", "."]];
  for (const s of steps) { const r = g(s); if (r.status !== 0) return { error: "git " + s[0] + " failed: " + String(r.stderr).trim() }; }
  for (const f of modes) { const r = g(["update-index", "--chmod=+x", "--", f]); if (r.status !== 0) return { error: "could not mark " + f + " executable" }; }
  const w = g(["write-tree"]);
  return w.status === 0 ? { tree: String(w.stdout).trim() } : { error: "git write-tree failed" };
}

/* node tools/publish-tree.mjs attribution-baseline [--lower]: writes tools/publish-attribution-baseline.json from this checkout's tracked
 * files. Without --lower only where the file is absent; with it, the file's keys that still stand, so it can never rise. */
function attributionBaselineCli(args) {
  const file = path.join(ROOT, ATTRIBUTION_BASELINE_FILE);
  const lower = args.includes("--lower");
  if (fs.existsSync(file) && !lower) return refuse(ATTRIBUTION_BASELINE_FILE + " exists; --lower keeps only the keys that still stand");
  const ls = spawnSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "buffer", maxBuffer: 1 << 30 });
  if (ls.status !== 0) return refuse("git ls-files failed");
  const names = String(ls.stdout).split(String.fromCharCode(0)).filter((f) => f && f !== ATTRIBUTION_BASELINE_FILE && fs.existsSync(path.join(ROOT, f)));
  const now = attributionKeysOf(names.map((f) => [f, fs.readFileSync(path.join(ROOT, f))]), thisDesk());
  const old = lower ? namesOr(file) : null;
  const next = {};
  for (const f of Object.keys(now).sort()) {
    if (!old) { next[f] = now[f]; continue; }
    const have = new Map();
    for (const k of Array.isArray(old[f]) ? old[f] : []) have.set(k, (have.get(k) || 0) + 1);
    const keep = [];
    for (const k of now[f]) { const n = have.get(k) || 0; if (n > 0) { have.set(k, n - 1); keep.push(k); } }
    if (keep.length) next[f] = keep;
  }
  const NLC = String.fromCharCode(10);
  fs.writeFileSync(file, "{" + NLC + Object.keys(next).map((f) => " " + JSON.stringify(f) + ": " + JSON.stringify(next[f])).join("," + NLC) + NLC + "}" + NLC);
  process.stdout.write("attribution-baseline: " + Object.keys(next).length + " file(s), " + Object.values(next).reduce((n, a) => n + a.length, 0) + " line(s)" + NLC);
  return 0;
}
function namesOr(file) { try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return {}; } }

export async function main(argv) {
  const args = argv.slice();
  if (args[0] === "attribution-baseline") return attributionBaselineCli(args);
  const push = args.includes("--push");
  const ci = args.indexOf("--clone");
  let cloneArg = null;
  if (ci >= 0) { cloneArg = args[ci + 1]; args.splice(ci, 2); }
  const pos = args.filter((a) => a !== "--push");
  const [tipArg, purpose] = pos;
  if (!tipArg || !["hosted-test", "main"].includes(purpose) || pos.length !== 2 || (ci >= 0 && !cloneArg)) {
    process.stderr.write("usage: node tools/publish-tree.mjs <commit> <hosted-test|main> [--clone <dir>] [--push]\n");
    return 2;
  }

  const tip = out(ROOT, ["rev-parse", "--verify", "--quiet", tipArg + "^{commit}"]);
  if (!tip) return refuse(tipArg + " names no commit here");
  const sha8 = tip.slice(0, 8);
  const tipTree = out(ROOT, ["rev-parse", tip + "^{tree}"]);
  const common = path.resolve(ROOT, out(ROOT, ["rev-parse", "--git-common-dir"]));
  const mainTree = path.dirname(common);
  const runs = path.resolve(process.env.ETIUDA_RUNS || path.join(mainTree, "..", "etiuda-runs"));
  const clone = path.resolve(cloneArg || path.join(runs, "publish-tree", "public-clone"));
  if (inside(clone, mainTree) || inside(clone, ROOT)) return refuse("the clone " + clone + " is inside this repository; it must stand apart from it");
  say("commit " + tip + " (tree " + tipTree + "), purpose " + purpose + (push ? ", with --push" : ", no push"));

  const scratch = path.join(runs, "publish-tree", sha8 + "-" + stamp() + "-" + process.pid);
  const exportDir = path.join(scratch, "tree"), wt = path.join(scratch, "scan");
  fs.mkdirSync(exportDir, { recursive: true });
  let wtAdded = false, wtLeft = false;
  try {
    /* 1. The export, and the proof that it is the commit's tree. */
    const ar = git(ROOT, ["archive", "--format=tar", tip], { encoding: "buffer" });
    if (ar.status !== 0) return refuse("git archive failed");
    const tx = spawnSync("tar", ["-xf", "-"], { cwd: exportDir, input: ar.stdout, maxBuffer: 1 << 26 });
    if (tx.status !== 0) return refuse("tar could not unpack the export: " + String(tx.stderr).trim());
    const execs = String(out(ROOT, ["ls-tree", "-r", "--full-tree", tip]) || "").split("\n")
      .filter((l) => l.startsWith("100755 ")).map((l) => l.slice(l.indexOf("\t") + 1));
    const mine = treeOfFiles(out(ROOT, ["rev-parse", "--absolute-git-dir"]), path.join(scratch, "export.index"), tip, exportDir, []);
    if (mine.error) return refuse("the export could not be read back: " + mine.error);
    if (mine.tree !== tipTree) return refuse("the export writes tree " + mine.tree + ", not the commit's " + tipTree);
    say("1. exported with git archive, no history: the files write the commit's tree " + tipTree);

    /* 1b. No path onto this machine's profile or into the office's record. */
    const hits = officePathHits(exportedFiles(exportDir), Object.assign({ nameBaseline: namesBaselineOf(exportDir), attributionBaseline: attributionBaselineOf(exportDir) }, thisDesk()));
    if (hits.length) {
      process.stdout.write(hits.map((h) => "  | " + h.file + ":" + (h.line || "(its name)") + "  " + h.rule + "\n").join(""));
      return refuse(hits.length + " place(s) name this machine's profile or the office's record (above); the tree may not carry them");
    }
    say("1b. no path onto this machine's profile or into the office's record");

    /* 2. The scan, the hooks' own file, over the tree. */
    const guard = path.join(ROOT, "tools", "pre-commit");
    if (!fs.existsSync(guard)) return refuse("no content scan at " + guard);
    const hook = path.join(common, "hooks", "pre-commit");
    const same = fs.existsSync(hook) && Buffer.compare(fs.readFileSync(hook), fs.readFileSync(guard)) === 0;
    say("2. the scan is " + path.relative(ROOT, guard) + "; the installed hook " + (same ? "is it byte for byte" : "is NOT it byte for byte"));
    if (push && !same) return refuse("the hook git runs is not tools/pre-commit, so the scan that judged this tree is not the commit scan; install it first");
    const wa = git(ROOT, ["worktree", "add", "--detach", wt, tip]);
    if (wa.status !== 0) return refuse("git worktree add failed: " + String(wa.stderr).trim());
    wtAdded = true;
    const sc = spawnSync("sh", [guard, "--tree"], { cwd: wt, encoding: "utf8", maxBuffer: 1 << 28 });
    const said = String(sc.stderr || "") + String(sc.stdout || "");
    process.stdout.write(said.split("\n").filter(Boolean).map((l) => "  | " + l + "\n").join(""));
    if (sc.status !== 0) return refuse("the scan found what may not be published (places above), or could not look; exit " + sc.status);
    const lastLine = said.split("\n").filter((l) => /line\(s\) of the tracked tree/.test(l)).pop() || "";
    const short = scanCovers(lastLine);
    if (short) return refuse(short);
    say("2. the scan is clean, quote half and addresses included");

    /* 3. The one remote. */
    const lineText = out(ROOT, ["show", tip + ":" + REMOTE_FILE]);
    if (lineText === null) return refuse("the commit's tree has no " + REMOTE_FILE);
    const line = remoteLine(lineText);
    const privates = [out(ROOT, ["config", "--get", "remote.origin.url"])];
    const allowed = /^ALLOWED='([^']*)'/m.exec(out(ROOT, ["show", tip + ":tools/pre-push"]) || "");
    if (allowed) privates.push(allowed[1]);
    let why = remoteRefusal(line, privates);
    if (why) return refuse(why);
    if (!fs.existsSync(clone)) {
      fs.mkdirSync(path.dirname(clone), { recursive: true });
      const cl = git(path.dirname(clone), ["clone", "--bare", "--quiet", line, clone]);
      if (cl.status !== 0) return refuse("could not clone " + line + ": " + String(cl.stderr).trim());
      say("3. cloned the public repository into " + clone);
    }
    const cg = ["--git-dir=" + clone];
    why = remoteRefusal(line, privates, out(ROOT, cg.concat(["config", "--get", "remote.origin.url"])) || "");
    if (why) return refuse(why);
    say("3. the remote is " + line + ", the one " + REMOTE_FILE + " names, and not this repository's");

    /* 4. The commit, the child of the clone's branch tip. */
    const branch = out(ROOT, cg.concat(["symbolic-ref", "--short", "HEAD"]));
    if (!branch) return refuse("the clone's HEAD names no branch");
    const parent = out(ROOT, cg.concat(["rev-parse", "--verify", "--quiet", "refs/heads/" + branch]));
    const theirs = treeOfFiles(clone, path.join(scratch, "clone.index"), parent, exportDir, execs);
    if (theirs.error) return refuse("the clone could not take the export: " + theirs.error);
    if (theirs.tree !== tipTree) return refuse("the clone writes tree " + theirs.tree + ", not the commit's " + tipTree);
    /* 4a. The baselines only fall: what this tree's baselines hold may not stand above the baselines of the last published tree, or of
     * this repository's origin main. A reference with no such file starts nothing to compare with, and says so. */
    {
      const refs = [];
      if (parent) refs.push(["the clone's " + branch + " (" + parent.slice(0, 8) + ")", parent, cg]);
      const og = out(ROOT, ["rev-parse", "--verify", "--quiet", "refs/remotes/origin/main"]);
      if (og) refs.push(["origin/main (" + og.slice(0, 8) + ")", og, []]);
      for (const [what, rev, gdir] of refs) {
        for (const [file, tree] of [[NAMES_BASELINE_FILE, namesBaselineOf(exportDir)], [ATTRIBUTION_BASELINE_FILE, attributionBaselineOf(exportDir)]]) {
          const txt = out(ROOT, gdir.concat(["show", rev + ":" + file]));
          let ref = null;
          try { ref = txt === null ? null : JSON.parse(txt); } catch { ref = null; }
          if (ref === null) { say("4a. " + what + " holds no " + file + "; nothing to compare it with"); continue; }
          const rises = baselineRise(tree, ref);
          if (rises.length) return refuse(file + " stands above " + what + " in " + rises.length + " file(s): " + rises.slice(0, 8).join(", ") + ". A baseline may only fall.");
        }
        say("4a. the baselines stand at or below " + what);
      }
    }
    let made = parent;
    if (parent && out(ROOT, cg.concat(["rev-parse", parent + "^{tree}"])) === tipTree) {
      say("4. the clone's " + branch + " (" + parent.slice(0, 8) + ") already holds this tree; nothing new is committed");
    } else {
      const ct = git(ROOT, cg.concat(["commit-tree", theirs.tree], parent ? ["-p", parent] : [], ["-m", "tree of " + sha8]));
      if (ct.status !== 0) return refuse("git commit-tree failed: " + String(ct.stderr).trim());
      made = String(ct.stdout).trim();
      const ur = git(ROOT, cg.concat(["update-ref", "refs/heads/" + branch, made, parent || "0".repeat(40)]));
      if (ur.status !== 0) return refuse("the clone's " + branch + " moved while this ran");
      say("4. committed " + made + " \"tree of " + sha8 + "\" on the clone's " + branch + ", parent " + (parent || "none (the first tree)"));
    }
    if (!push) { say("no --push: stopped after the commit in the clone"); return 0; }

    /* 5. The push, never forced. */
    const ls = out(ROOT, cg.concat(["ls-remote", "origin", "refs/heads/main"]));
    if (ls === null) return refuse("could not read the public main");
    const at = ls.split(/\s+/)[0];
    const target = purpose === "main" || !at ? "main" : "hosted-test-" + sha8;
    if (!at) say("5. the public repository has no main yet, so this first tree lands on main");
    if (target === "main") {
      if (at && (git(ROOT, cg.concat(["cat-file", "-e", at + "^{commit}"])).status !== 0
          || git(ROOT, cg.concat(["merge-base", "--is-ancestor", at, made])).status !== 0))
        return refuse("the public main (" + at.slice(0, 8) + ") is not an ancestor of " + made.slice(0, 8) + "; fetch it, nothing is forced");
    }
    const ps = git(ROOT, cg.concat(["push", "origin", made + ":refs/heads/" + target]),
      { env: Object.assign({}, process.env, { ETIUDA_PUSH: today() }), stdio: ["ignore", "pipe", "pipe"] });
    if (ps.status !== 0) return refuse("the push failed: " + String(ps.stderr).trim());
    say("5. pushed " + made.slice(0, 8) + " to " + target);

    /* 6. The area, dispatched. */
    const gh = /^github\.com\/([^/]+\/[^/]+)$/.exec(norm(line));
    if (!gh) { say("6. " + line + " is not a GitHub repository, so " + WORKFLOW + " is not dispatched"); return 0; }
    const wr = spawnSync("gh", ["workflow", "run", WORKFLOW, "--repo", gh[1], "--ref", target, "-f", "private_sha=" + tip],
      { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    if (wr.status !== 0) return refuse("the dispatch failed: " + String(wr.stderr).trim());
    say("6. dispatched " + WORKFLOW + " on " + gh[1] + " at " + target + " for " + tip);
    return 0;
  } finally {
    if (wtAdded) {
      const rm = git(ROOT, ["worktree", "remove", wt]);
      if (rm.status !== 0) wtLeft = true;
      if (wtLeft) process.stderr.write("publish-tree: the scan worktree " + wt + " was left: " + String(rm.stderr).trim() + "\n");
    }
    if (!wtLeft) fs.rmSync(scratch, { recursive: true, force: true });
  }
}

const invoked = process.argv[1] && path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();
if (invoked) main(process.argv.slice(2)).then((c) => process.exit(c), (e) => { process.stderr.write("publish-tree: " + (e && e.stack || e) + "\n"); process.exit(1); });
