/* COMMENT-ONLY CHECKER: proves that an edit changed comments and unread documents alone.
 *
 *     node tools/comment-only.mjs <revA> <revB> --all [--except <path>]... [--repo <dir>] [--json] [--attribution]
 *     node tools/comment-only.mjs <revA> <revB> [--list <file>] [<file>...] [--except <path>]... [--repo <dir>]
 *
 * One line per file, then a count line and, where any file is NEEDS-LEG, the legs to run:
 *   same       the file with its comments removed is the same, and nothing in the tree reads it as text
 *   document   a Markdown or text file that no code in the tree names
 *   NEEDS-LEG  the code part is the same, but a test or tool reads the file as text; the legs that read it are named
 *   DIFFERS    the code part, a plant marker, a directive, a licence header, a generated file or the file mode changed
 *   MISSING    the path is absent at one side (an add, a delete or a rename)
 *   UNSURE     the checker cannot decide (an unknown type, an unterminated literal, an ambiguous slash, bad UTF-8, or a
 *              shell, PowerShell, Python, YAML, KEY=value or module-list file whose code part its lexer reads the same)
 * The reader search cannot follow a path built wholly at run time (path.join(ROOT, f) with f from data, a pattern with
 * fewer than two fixed characters): a file reached only that way is not found, and a reviewer reads such readers.
 *   OFF-LIST   git shows the path changed in the range but it is not on the list
 *   EXCEPTED   named by --except: left out of the proof, and printed so that the proof says so
 * --attribution adds one count line: the lines of every file at revB that carry the publish scan's attribution pattern set
 * (tools/publish-tree.mjs), listed as file:line. It never changes the exit code.
 * Exit 0 only when every file is same, document or NEEDS-LEG. Blobs are read from git, never the working tree.
 * Where the checker cannot be sure, it never reads `same`.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { attributionLines, ATTRIBUTION_FORMS } from "./publish-tree.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");

export class Unsure extends Error {
  constructor(why, at) { super(why); this.why = why; this.at = at == null ? -1 : at; }
}

/* ---- kinds ------------------------------------------------------------------------------------- */

/* Extensionless and text files whose role fixes their syntax: the readers of each take `#` lines as comments
   (tools/engine-fetch.mjs readList; tests/publish.mjs reads KEY=value lines). Their readers are still searched. */
export const ROLES = {
  "tools/engine-modules.txt": "hashlist",
  "tools/engine-pin": "keyvalue",
  "tools/engine-oldest": "keyvalue",
};

const BYTE_EXT = new Set([".json", ".bmp", ".png", ".ico", ".snap", ".jpg", ".gif", ".woff", ".woff2", ".ttf", ".zip", ".exe", ".dll"]);

export function fileKind(filePath, text) {
  const rel = String(filePath).split("\\").join("/");
  if (ROLES[rel]) return ROLES[rel];
  const base = rel.split("/").pop();
  const ext = path.extname(base).toLowerCase();
  if (ext === ".md") return "prose";
  if (ext === ".js" || ext === ".mjs" || ext === ".cjs") return "js";
  if (ext === ".sql") return "sql";
  if (ext === ".toml") return "toml";
  if (ext === ".yml" || ext === ".yaml") return "yaml";
  if (ext === ".py") return "python";
  if (ext === ".ps1" || ext === ".psm1") return "powershell";
  if (ext === ".sh" || ext === ".bash") return "shell";
  if (BYTE_EXT.has(ext)) return "bytes";
  if (ext === "" || base.startsWith(".")) {
    const first = typeof text === "string" ? text.split("\n", 1)[0] : "";
    const m = /^#!\s*(\S+)(?:\s+(\S+))?/.exec(first);
    if (m) {
      const prog = path.basename(m[1] === "/usr/bin/env" || m[1].endsWith("/env") ? (m[2] || "") : m[1]);
      if (/^(sh|bash|dash|zsh)$/.test(prog)) return "shell";
      if (/^node$/.test(prog)) return "js";
      if (/^python[0-9.]*$/.test(prog)) return "python";
      if (/^pwsh$/.test(prog)) return "powershell";
    }
    return "unknown";
  }
  return "unknown";
}

const CODE_KINDS = new Set(["js", "sql", "toml", "yaml", "python", "powershell", "shell", "keyvalue", "hashlist"]);
/* Kinds whose lexer a quoting, continuation or encoding form defeats: a changed one never reads same. */
const UNSOUND_KINDS = new Set(["python", "powershell", "shell", "keyvalue", "hashlist", "yaml"]);

/* ---- segments ---------------------------------------------------------------------------------- */

function segBuilder() {
  const segs = [];
  const push = (type, text, extra) => {
    if (!text && !(extra && extra.blank)) return;
    if (type === "code" && segs.length && segs[segs.length - 1].type === "code") segs[segs.length - 1].text += text;
    else segs.push(Object.assign({ type, text }, extra || {}));
  };
  return { segs, push };
}

/* ECMAScript's identifier and white-space sets; any other character above 127 in code reads UNSURE */
const ID_START = /[$_\p{ID_Start}]/u;
const ID_PART = /[$\u200c\u200d\p{ID_Continue}]/u;
const JS_SPACE = /[\t\v\f \u00a0\ufeff\p{Zs}]/u;
function isIdentStart(ch) {
  return ch !== undefined && ID_START.test(ch);
}
function isIdentPart(ch) {
  return ch !== undefined && ID_PART.test(ch);
}
function isDigit(ch) {
  const c = ch.charCodeAt(0);
  return c >= 48 && c <= 57;
}
const JS_LINE_END = (ch) => ch === "\n" || ch === "\r" || ch === "\u2028" || ch === "\u2029";

/* A slash after these reads as a regex; after an identifier not listed, a division. */
const REGEX_AFTER = new Set(["return", "throw", "case", "delete", "void", "typeof", "new", "in", "instanceof",
  "else", "do", "export", "default", "debugger", "extends"]);
/* Words that are keywords in one place and identifiers in another: a slash after them cannot be decided here. */
const CONTEXTUAL = new Set(["of", "yield", "await", "async", "let", "get", "set", "static", "as", "from"]);
const CTRL_PAREN = new Set(["if", "while", "for", "with"]);

function scanJsString(src, i, q) {
  let j = i + 1;
  while (j < src.length) {
    const ch = src[j];
    if (ch === "\\") {
      if (src[j + 1] === "\r" && src[j + 2] === "\n") j += 3; else j += 2;
      continue;
    }
    if (ch === "\n" || ch === "\r") throw new Unsure("unterminated string", i);
    if (ch === q) return j + 1;
    j++;
  }
  throw new Unsure("unterminated string", i);
}

/* From just after a backtick or a closing interpolation brace: returns [end, opensInterpolation]. */
function scanTemplatePart(src, j, start) {
  while (j < src.length) {
    const tc = src[j];
    if (tc === "\\") { j += 2; continue; }
    if (tc === "$" && src[j + 1] === "{") return [j + 2, true];
    if (tc === "`") return [j + 1, false];
    j++;
  }
  throw new Unsure("unterminated template", start);
}

/* A regex body from the slash at i to its closing slash and flags, on one line; -1 if none closes. */
function regexEnd(src, i) {
  let j = i + 1;
  let inClass = false;
  while (j < src.length) {
    const ch = src[j];
    if (JS_LINE_END(ch)) return -1;
    if (ch === "\\") {
      if (j + 1 >= src.length || JS_LINE_END(src[j + 1])) return -1;
      j += 2;
      continue;
    }
    if (ch === "[") inClass = true;
    else if (ch === "]") inClass = false;
    else if (ch === "/" && !inClass) {
      const close = j;
      j++;
      while (j < src.length && /[a-zA-Z0-9_$]/.test(src[j])) j++;
      return { close, end: j };
    }
    j++;
  }
  return -1;
}

export function scanJsSegments(src) {
  const { segs, push } = segBuilder();
  const stack = [];
  let re = true; /* true: a slash opens a regex; false: a division; "?": cannot tell */
  let prev = "";
  let lineHasToken = false;
  let i = 0;
  if (src.startsWith("#!")) {
    let j = 2;
    while (j < src.length && !JS_LINE_END(src[j])) j++;
    push("literal", src.slice(0, j), { shebang: true });
    i = j;
  }
  const tok = (text, nextRe, p) => { push("code", text); re = nextRe; prev = p == null ? text : p; lineHasToken = true; };

  while (i < src.length) {
    const ch = src[i];

    if (ch === "\n" || ch === "\r" || JS_SPACE.test(ch)) {
      let j = i;
      while (j < src.length && (src[j] === "\n" || src[j] === "\r" || JS_SPACE.test(src[j]))) {
        if (src[j] === "\n" || src[j] === "\r") lineHasToken = false;
        j++;
      }
      push("code", src.slice(i, j));
      i = j;
      continue;
    }
    if (ch === "\u2028" || ch === "\u2029") {
      push("code", ch);
      lineHasToken = false;
      i++;
      continue;
    }
    if (ch === "/" && src[i + 1] === "/") {
      let j = i + 2;
      while (j < src.length && !JS_LINE_END(src[j])) j++;
      push("comment", src.slice(i, j));
      i = j;
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      const e = src.indexOf("*/", i + 2);
      if (e < 0) throw new Unsure("unterminated block comment", i);
      push("comment", src.slice(i, e + 2));
      /* a block comment that spans a line counts as a line end, so a --> after it starts an HTML-like comment */
      if (/[\n\r\u2028\u2029]/.test(src.slice(i, e + 2))) lineHasToken = false;
      i = e + 2;
      continue;
    }
    if (src.startsWith("<!--", i)) throw new Unsure("an HTML-like comment opener in script code", i);
    if (src.startsWith("-->", i) && !lineHasToken) throw new Unsure("an HTML-like comment closer at a line start", i);

    if (ch === "'" || ch === "\"") {
      const j = scanJsString(src, i, ch);
      push("literal", src.slice(i, j));
      re = false; prev = "str"; lineHasToken = true;
      i = j;
      continue;
    }
    if (ch === "`") {
      const [j, opens] = scanTemplatePart(src, i + 1, i);
      push("literal", src.slice(i, j));
      if (opens) { stack.push("tpl"); re = true; prev = "${"; } else { re = false; prev = "tpl"; }
      lineHasToken = true;
      i = j;
      continue;
    }
    if (ch === "/") {
      let asRegex = re === true;
      if (re === "?") {
        const r = regexEnd(src, i);
        if (r !== -1) {
          const body = src.slice(i + 1, r.close);
          const after = src[r.close + 1];
          if (/[/'"`]/.test(body) || after === "/" || after === "*") throw new Unsure("a slash that may open a regex or divide", i);
          asRegex = true; /* the stricter reading: kept verbatim */
        }
      }
      if (asRegex) {
        const r = regexEnd(src, i);
        if (r === -1) throw new Unsure("unterminated regex", i);
        push("literal", src.slice(i, r.end));
        re = re === "?" ? "?" : false;
        prev = "re"; lineHasToken = true;
        i = r.end;
        continue;
      }
      const t = src[i + 1] === "=" ? "/=" : "/";
      tok(t, true);
      i += t.length;
      continue;
    }
    if (ch === "{") {
      stack.push("brace");
      tok("{", true);
      i++;
      continue;
    }
    if (ch === "}") {
      const top = stack[stack.length - 1];
      if (top === "tpl") {
        stack.pop();
        const [j, opens] = scanTemplatePart(src, i + 1, i);
        push("literal", src.slice(i, j));
        if (opens) { stack.push("tpl"); re = true; prev = "${"; } else { re = false; prev = "tpl"; }
        lineHasToken = true;
        i = j;
        continue;
      }
      if (top !== "brace") throw new Unsure("a closing brace with nothing open", i);
      stack.pop();
      tok("}", "?");
      i++;
      continue;
    }
    if (ch === "(") {
      const ctrl = CTRL_PAREN.has(prev) ? true : (prev === "await" ? "?" : false);
      stack.push(ctrl === true ? "ctrl(" : ctrl === "?" ? "?(" : "(");
      tok("(", true);
      i++;
      continue;
    }
    if (ch === ")") {
      const top = stack[stack.length - 1];
      if (top !== "(" && top !== "ctrl(" && top !== "?(") throw new Unsure("a closing parenthesis with nothing open", i);
      stack.pop();
      tok(")", top === "ctrl(" ? true : top === "?(" ? "?" : false);
      i++;
      continue;
    }
    if (ch === "[") { stack.push("["); tok("[", true); i++; continue; }
    if (ch === "]") {
      if (stack[stack.length - 1] !== "[") throw new Unsure("a closing bracket with nothing open", i);
      stack.pop();
      tok("]", false);
      i++;
      continue;
    }
    if (isIdentStart(ch) || ch === "\\") {
      let j = i + 1;
      while (j < src.length && (isIdentPart(src[j]) || src[j] === "\\")) j++;
      const word = src.slice(i, j);
      const prop = prev === "." || prev === "?.";
      const next = prop ? false : REGEX_AFTER.has(word) ? true : CONTEXTUAL.has(word) ? "?" : false;
      tok(word, next, prop ? "prop" : word);
      i = j;
      continue;
    }
    if (ch.charCodeAt(0) > 127) throw new Unsure("a character above 127 in code that is neither a name nor a space", i);
    if (isDigit(ch) || (ch === "." && isDigit(src[i + 1] || ""))) {
      let j = i + 1;
      while (j < src.length && /[0-9a-zA-Z._]/.test(src[j])) {
        if ((src[j] === "e" || src[j] === "E") && (src[j + 1] === "+" || src[j + 1] === "-") && !/^0[xX]/.test(src.slice(i, j))) { j += 2; continue; }
        j++;
      }
      tok(src.slice(i, j), false, "num");
      i = j;
      continue;
    }
    const three = src.slice(i, i + 3);
    if (["===", "!==", ">>>", "<<=", ">>=", "**=", "&&=", "||=", "??=", "..."].includes(three)) { tok(three, true); i += 3; continue; }
    const two = src.slice(i, i + 2);
    if (two === "++" || two === "--") { tok(two, "?"); i += 2; continue; }
    if (two === "?." && !isDigit(src[i + 2] || "")) { tok("?.", false); i += 2; continue; }
    if (["=>", "==", "!=", "<=", ">=", "&&", "||", "??", "**", "<<", ">>", "+=", "-=", "*=", "%=", "&=", "|=", "^="].includes(two)) {
      tok(two, true);
      i += 2;
      continue;
    }
    tok(ch, ch === "." ? false : true);
    i++;
  }
  if (stack.length) throw new Unsure("unbalanced at end of file: " + stack[stack.length - 1] + " still open", src.length);
  return segs;
}

function hashLineComment(src, i, push, ends) {
  let j = i + 1;
  while (j < src.length && !ends(src[j])) j++;
  if (src[j - 1] === "\r" && src[j] === "\n") j--;
  push("comment", src.slice(i, j));
  return j;
}
const NL = (ch) => ch === "\n";
const NLCR = (ch) => ch === "\n" || ch === "\r";

export function scanSqlSegments(src) {
  const { segs, push } = segBuilder();
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "-" && src[i + 1] === "-") { i = hashLineComment(src, i, push, NL); continue; }
    if (ch === "/" && src[i + 1] === "*") {
      const e = src.indexOf("*/", i + 2);
      if (e < 0) throw new Unsure("unterminated block comment", i);
      push("comment", src.slice(i, e + 2));
      i = e + 2;
      continue;
    }
    if (ch === "'" || ch === "\"" || ch === "`" || ch === "[") {
      const close = ch === "[" ? "]" : ch;
      let j = i + 1;
      for (;;) {
        if (j >= src.length) throw new Unsure("unterminated quoted text", i);
        if (src[j] === close) {
          if (close !== "]" && src[j + 1] === close) { j += 2; continue; }
          j++;
          break;
        }
        j++;
      }
      push("literal", src.slice(i, j));
      i = j;
      continue;
    }
    let j = i + 1;
    while (j < src.length && !"'\"`[".includes(src[j]) && !(src[j] === "-" && src[j + 1] === "-") && !(src[j] === "/" && src[j + 1] === "*")) j++;
    push("code", src.slice(i, j));
    i = j;
  }
  return segs;
}

export function scanTomlSegments(src) {
  const { segs, push } = segBuilder();
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "#") { i = hashLineComment(src, i, push, NL); continue; }
    if (src.startsWith("\"\"\"", i) || src.startsWith("'''", i)) {
      const q = src.slice(i, i + 3);
      let j = i + 3;
      for (;;) {
        if (j >= src.length) throw new Unsure("unterminated multi-line string", i);
        if (q === "\"\"\"" && src[j] === "\\") { j += 2; continue; }
        if (src.startsWith(q, j)) { j += 3; while (src[j] === q[0]) j++; break; }
        j++;
      }
      push("literal", src.slice(i, j));
      i = j;
      continue;
    }
    if (ch === "\"" || ch === "'") {
      let j = i + 1;
      for (;;) {
        if (j >= src.length || src[j] === "\n" || src[j] === "\r") throw new Unsure("unterminated string", i);
        if (ch === "\"" && src[j] === "\\") { j += 2; continue; }
        if (src[j] === ch) { j++; break; }
        j++;
      }
      push("literal", src.slice(i, j));
      i = j;
      continue;
    }
    let j = i + 1;
    while (j < src.length && !"#\"'".includes(src[j])) j++;
    push("code", src.slice(i, j));
    i = j;
  }
  return segs;
}

export function scanPythonSegments(src) {
  const { segs, push } = segBuilder();
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "#") { i = hashLineComment(src, i, push, NLCR); continue; }
    if (ch === "\"" || ch === "'") {
      const triple = src.startsWith(ch.repeat(3), i);
      const q = triple ? ch.repeat(3) : ch;
      let j = i + q.length;
      for (;;) {
        if (j >= src.length) throw new Unsure("unterminated string", i);
        if (src[j] === "\\") { j += 2; continue; }
        if (!triple && (src[j] === "\n" || src[j] === "\r")) throw new Unsure("unterminated string", i);
        if (src.startsWith(q, j)) { j += q.length; break; }
        j++;
      }
      push("literal", src.slice(i, j));
      i = j;
      continue;
    }
    let j = i + 1;
    while (j < src.length && !"#\"'".includes(src[j])) j++;
    push("code", src.slice(i, j));
    i = j;
  }
  return segs;
}

const WORD_START = (prev) => prev === undefined || " \t\n\r;&|(){}".includes(prev);

export function scanPowerShellSegments(src) {
  const { segs, push } = segBuilder();
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "<" && src[i + 1] === "#") {
      const e = src.indexOf("#>", i + 2);
      if (e < 0) throw new Unsure("unterminated block comment", i);
      push("comment", src.slice(i, e + 2));
      i = e + 2;
      continue;
    }
    if (ch === "#" && WORD_START(src[i - 1])) { i = hashLineComment(src, i, push, NLCR); continue; }
    if (ch === "@" && (src[i + 1] === "'" || src[i + 1] === "\"") && /^\r?\n/.test(src.slice(i + 2, i + 4))) {
      const q = src[i + 1];
      const close = new RegExp("\\n" + (q === "'" ? "'" : "\"") + "@", "g");
      close.lastIndex = i + 2;
      const m = close.exec(src);
      if (!m) throw new Unsure("unterminated here-string", i);
      push("literal", src.slice(i, m.index + 3));
      i = m.index + 3;
      continue;
    }
    if (ch === "$" && src[i + 1] === "{") {
      const e = src.indexOf("}", i + 2);
      if (e < 0) throw new Unsure("unterminated braced variable", i);
      push("literal", src.slice(i, e + 1));
      i = e + 1;
      continue;
    }
    if (ch === "'" || ch === "\"") {
      let j = i + 1;
      for (;;) {
        if (j >= src.length) throw new Unsure("unterminated string", i);
        if (ch === "\"" && src[j] === "`") { j += 2; continue; }
        if (src[j] === ch) {
          if (src[j + 1] === ch) { j += 2; continue; }
          j++;
          break;
        }
        j++;
      }
      push("literal", src.slice(i, j));
      i = j;
      continue;
    }
    if (ch === "`") { push("code", src.slice(i, i + 2)); i += 2; continue; }
    let j = i + 1;
    while (j < src.length && !"#'\"`$<@".includes(src[j])) j++;
    push("code", src.slice(i, j));
    i = j;
  }
  return segs;
}

export function scanShellSegments(src) {
  const { segs, push } = segBuilder();
  let i = 0;
  if (src.startsWith("#!")) {
    const e = src.indexOf("\n");
    const j = e < 0 ? src.length : e;
    push("literal", src.slice(0, j), { shebang: true });
    i = j;
  }
  const heredocs = [];
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\n" && heredocs.length) {
      push("code", "\n");
      i++;
      while (heredocs.length) {
        const { tag, strip } = heredocs.shift();
        const start = i;
        for (;;) {
          if (i >= src.length) throw new Unsure("unterminated here-document " + tag, start);
          const e = src.indexOf("\n", i);
          const lineEnd = e < 0 ? src.length : e;
          let line = src.slice(i, lineEnd).replace(/\r$/, "");
          if (strip) line = line.replace(/^\t+/, "");
          i = e < 0 ? src.length : e + 1;
          if (line === tag) break;
        }
        push("literal", src.slice(start, i));
      }
      continue;
    }
    if (ch === "\\") { push("code", src.slice(i, i + 2)); i += 2; continue; }
    if (ch === "'") {
      const e = src.indexOf("'", i + 1);
      if (e < 0) throw new Unsure("unterminated string", i);
      push("literal", src.slice(i, e + 1));
      i = e + 1;
      continue;
    }
    if (ch === "\"" || ch === "`") {
      let j = i + 1;
      for (;;) {
        if (j >= src.length) throw new Unsure("unterminated string", i);
        if (src[j] === "\\") { j += 2; continue; }
        if (src[j] === ch) { j++; break; }
        j++;
      }
      push("literal", src.slice(i, j));
      i = j;
      continue;
    }
    if (ch === "<" && src[i + 1] === "<" && src[i + 2] !== "<") {
      const m = /^<<(-?)[ \t]*(["']?)([A-Za-z_][A-Za-z0-9_]*)\2/.exec(src.slice(i));
      if (!m) throw new Unsure("a here-document whose tag cannot be read", i);
      heredocs.push({ tag: m[3], strip: m[1] === "-" });
      push("code", m[0]);
      i += m[0].length;
      continue;
    }
    if (ch === "#" && WORD_START(src[i - 1])) { i = hashLineComment(src, i, push, NL); continue; }
    let j = i + 1;
    while (j < src.length && !"\\'\"`#<\n".includes(src[j])) j++;
    push("code", src.slice(i, j));
    i = j;
  }
  if (heredocs.length) throw new Unsure("unterminated here-document " + heredocs[0].tag, src.length);
  return segs;
}

/* Whole-line `#` comments only, as the readers of a list or KEY=value file take them. */
export function scanHashLineSegments(src) {
  const { segs, push } = segBuilder();
  const lines = src.split("\n");
  lines.forEach((line, k) => {
    const nl = k < lines.length - 1 ? "\n" : "";
    if (line.trim().startsWith("#")) { push("comment", line); push("code", nl); }
    else push("code", line + nl);
  });
  return segs;
}

export function scanYamlSegments(src) {
  const { segs, push } = segBuilder();
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  let blockIndent = -1;
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    const nl = li < lines.length - 1 ? "\n" : "";
    const indent = line.length - line.trimStart().length;
    if (blockIndent >= 0) {
      if (line.trim() === "" || indent > blockIndent) { push("literal", line + nl); continue; }
      blockIndent = -1;
    }
    let k = 0;
    let commentAt = -1;
    const pieces = [];
    while (k < line.length) {
      const ch = line[k];
      if (ch === "'" || ch === "\"") {
        let j = k + 1;
        for (;;) {
          if (j >= line.length) throw new Unsure("a quoted scalar that runs past its line", 0);
          if (ch === "\"" && line[j] === "\\") { j += 2; continue; }
          if (line[j] === ch) {
            if (ch === "'" && line[j + 1] === "'") { j += 2; continue; }
            j++;
            break;
          }
          j++;
        }
        pieces.push(["literal", line.slice(k, j)]);
        k = j;
        continue;
      }
      if (ch === "#" && (k === 0 || line[k - 1] === " " || line[k - 1] === "\t")) { commentAt = k; break; }
      let j = k + 1;
      while (j < line.length && !"'\"#".includes(line[j])) j++;
      pieces.push(["code", line.slice(k, j)]);
      k = j;
    }
    for (const [t, s] of pieces) push(t, s);
    const codePart = commentAt >= 0 ? line.slice(0, commentAt) : line;
    if (commentAt >= 0) push("comment", line.slice(commentAt));
    if (line.trim() === "") push("literal", "", { blank: true });
    push("code", nl);
    if (/(?:^|:\s*|-\s*)[|>][+-]?\d*\s*$/.test(codePart)) {
      const listMatch = /^(?:-\s+)+/.exec(line.slice(indent));
      blockIndent = indent + (listMatch ? listMatch[0].length : 0);
    }
  }
  return segs;
}

/* ---- normalising ------------------------------------------------------------------------------- */

function normaliseSegments(segs, kind) {
  const indentSensitive = kind === "python" || kind === "yaml";
  const innerSpaceMatters = kind === "yaml";
  const dropSpaceBefore = kind === "js" || kind === "sql";
  const clean = [];
  const addCode = (t) => {
    if (clean.length && clean[clean.length - 1].type === "code") clean[clean.length - 1].text += t;
    else clean.push({ type: "code", text: t });
  };
  for (const seg of segs) {
    if (seg.type === "comment") {
      const repl = /[\n\r\u2028\u2029]/.test(seg.text) ? "\n" : (seg.text.startsWith("/*") || seg.text.startsWith("<#") ? " " : "");
      if (repl) addCode(repl);
    } else if (seg.type === "code") addCode(seg.text.replace(/\r\n/g, "\n"));
    else clean.push(seg);
  }
  const lines = [[]];
  for (const seg of clean) {
    if (seg.type !== "code") { lines[lines.length - 1].push(seg); continue; }
    const parts = seg.text.split("\n");
    for (let k = 0; k < parts.length; k++) {
      if (k > 0) lines.push([]);
      if (parts[k]) lines[lines.length - 1].push({ type: "code", text: parts[k] });
    }
  }
  const out = [];
  for (const pieces of lines) {
    const hasLiteral = pieces.some((p) => p.type === "literal");
    const norm = pieces.map((p, idx) => {
      if (p.type === "literal") return p.text;
      let t = p.text;
      const last = idx === pieces.length - 1;
      if (indentSensitive && idx === 0) {
        const lead = /^[ \t]*/.exec(t)[0];
        let rest = t.slice(lead.length);
        if (!innerSpaceMatters) rest = rest.replace(/[ \t]+/g, " ");
        if (last) rest = rest.replace(/[ \t]+$/, "");
        return lead + rest;
      }
      if (!innerSpaceMatters) t = t.replace(/[ \t]+/g, " ");
      if (dropSpaceBefore) t = t.replace(/ ([;,)\]}])/g, "$1");
      if (kind === "js" && idx > 0 && pieces[idx - 1].type === "literal" && pieces[idx - 1].text.endsWith("${")) t = t.replace(/^[ \t]+/, "");
      if (kind === "js" && !last && pieces[idx + 1].type === "literal" && pieces[idx + 1].text.startsWith("}")) t = t.replace(/[ \t]+$/, "");
      if (idx === 0 && !indentSensitive) t = t.replace(/^[ \t]+/, "");
      if (last) t = t.replace(/[ \t]+$/, "");
      return t;
    });
    const s = norm.join("");
    if (!hasLiteral && /^[ \t]*$/.test(s)) continue;
    out.push(s);
  }
  return out.join("\n");
}

function segmentsFor(src, kind) {
  if (kind === "js") return scanJsSegments(src);
  if (kind === "sql") return scanSqlSegments(src);
  if (kind === "toml") return scanTomlSegments(src);
  if (kind === "yaml") return scanYamlSegments(src);
  if (kind === "python") return scanPythonSegments(src);
  if (kind === "powershell") return scanPowerShellSegments(src);
  if (kind === "shell") return scanShellSegments(src);
  if (kind === "keyvalue" || kind === "hashlist") return scanHashLineSegments(src);
  throw new Unsure("no comment syntax known for kind " + kind);
}

/* The code part: comments removed, whitespace outside literals normalised. Throws Unsure. */
export function stripComments(text, filePath) {
  const src = String(text == null ? "" : text);
  const kind = fileKind(filePath, src);
  if (!CODE_KINDS.has(kind)) throw new Unsure("not a file with comments: " + kind);
  return normaliseSegments(segmentsFor(src, kind), kind === "keyvalue" || kind === "hashlist" ? "sql" : kind);
}

/* ---- comments that code reads ------------------------------------------------------------------ */

const DIRECTIVE = /@ts-|\beslint\b|\bshellcheck\b|#Requires\b|\bjshint\b|\bistanbul\b|\bc8 ignore\b|\bprettier-ignore\b|\bsourceMappingURL\b|\bsourceURL\b|@license\b|@preserve\b|@jsx\b|\bnoqa\b|\bpragma\b|-\*-.*coding|\bGENERATED\b|\bDo not edit\b|#region\b|#endregion\b|[#@]__PURE__|__NO_SIDE_EFFECTS__|\bwebpack[A-Z]\w*|@vite-ignore|\bv8 ignore\b|\bnode:coverage\b/;
const DIRECTIVE_BODY = /^(?:global|exported)\s/;
/* Directive words tools read from comments; the tree adds every `word:` its tests and tools match by regex or build
   into a comment (directiveWords). */
export const DIRECTIVE_WORDS = ["gate-kind", "gate-node-arm", "run"];
const LEADERS = /^\s*(?:\/\/+|\/\*+!?|\*+(?!\/)|#+|--+|<#)?\s*/;

/* The comments a reader finds by text, in order, each with where it sits: kept byte for byte. A plant marker is kept
   with the code of its line, because a plant edits the line its marker is on. */
export function protectedComments(src, segs, words) {
  const all = words || DIRECTIVE_WORDS;
  const dw = new Set(all.filter((w) => w[0] !== "/"));
  const markers = all.filter((w) => w[0] === "/");
  const out = [];
  let line = 1;
  let leading = true;
  let at = 0;
  /* the code of a physical line, its comments left out */
  let mask = null;
  const lineCode = (pos) => {
    if (!mask) {
      mask = new Uint8Array(src.length);
      let o = 0;
      for (const s of segs) { if (s.type !== "comment") mask.fill(1, o, Math.min(src.length, o + s.text.length)); o += s.text.length; }
    }
    const ls = src.lastIndexOf("\n", pos - 1) + 1;
    let le = src.indexOf("\n", pos);
    if (le < 0) le = src.length;
    let c = "";
    for (let k = ls; k < le; k++) if (mask[k]) c += src[k];
    return c.replace(/\s+/g, " ").trim();
  };
  /* a marker's line whole: a plant takes the marked line, its other comments included, as the text it replaces */
  const wholeLine = (pos) => {
    const ls = src.lastIndexOf("\n", pos - 1) + 1;
    const le = src.indexOf("\n", pos);
    return src.slice(ls, le < 0 ? src.length : le).trim();
  };
  for (const seg of segs) {
    if (seg.type === "comment") {
      const t = seg.text;
      for (const m of t.matchAll(/plant:[^\s*]*/g)) {
        const marker = /^\/\*\s*plant:[^\s*]*\s*\*\/$/.test(t);
        out.push(m[0] + (marker ? " on the line " + wholeLine(at + m.index) : " beside " + lineCode(at + m.index)));
      }
      if (t.startsWith("/*!")) out.push("licence " + t);
      for (const mk of markers) if (t.includes(mk)) out.push("marker " + mk + " beside " + lineCode(at) + (line <= 15 ? " @head" : ""));
      t.split(/\r?\n/).forEach((l, k) => {
        const body = l.replace(LEADERS, "");
        const w = /^([a-z][a-z0-9]*(?:-[a-z0-9]+)*):/.exec(body);
        if (DIRECTIVE.test(l) || DIRECTIVE_BODY.test(body) || (w && dw.has(w[1]))) {
          out.push("line " + body.replace(/\s*\*\/\s*$/, "").trimEnd() + (line + k <= 15 ? " @head" : "") + (leading ? " @lead" : ""));
        }
      });
    } else if (!(seg.type === "literal" && seg.shebang) && seg.text.trim() !== "") {
      leading = false;
    }
    line += (seg.text.match(/\n/g) || []).length;
    at += seg.text.length;
  }
  const lead = gateHeader(src);
  const arm = /\bgate-node-arm:[ \t]*([^\r\n]*)/i.exec(lead);
  out.push("gates-for kind " + /\bgate-kind:\s*node\b/i.test(lead) + " arm " + JSON.stringify(arm ? arm[1].replace(/\*\/.*$/, "").trim() : null));
  return out;
}

/* The leading comments as tools/gates-for.mjs reads them for gate-kind and gate-node-arm, anywhere and in any case. */
function gateHeader(text) {
  let i = 0;
  const n = text.length;
  if (text.startsWith("#!")) { const e = text.indexOf("\n"); i = e < 0 ? n : e + 1; }
  let header = "";
  while (i < n) {
    while (i < n && /\s/.test(text[i])) i++;
    if (text[i] === "/" && (text[i + 1] === "/" || text[i + 1] === "*")) {
      const line = text[i + 1] === "/";
      const e = line ? text.indexOf("\n", i) : text.indexOf("*/", i + 2);
      const end = e < 0 ? n : e + (line ? 1 : 2);
      header += text.slice(i, end) + "\n";
      i = end;
      continue;
    }
    break;
  }
  return header;
}

export function isGeneratedText(text) {
  return /\bGENERATED BY\b|\bDo not edit\b|@generated\b/.test(String(text).slice(0, 2000));
}

export function firstDiffOffset(a, b) {
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) if (a.charCodeAt(i) !== b.charCodeAt(i)) return i;
  return a.length === b.length ? -1 : len;
}

/* ---- one file ---------------------------------------------------------------------------------- */

/* opts.readers: [{ file, kind: "test" | "tool" | "product" }] or undefined when unknown; opts.generated: a tool writes it. */
export function compareTexts(textA, textB, filePath, opts) {
  const o = opts || {};
  const a = String(textA == null ? "" : textA);
  const b = String(textB == null ? "" : textB);
  const kind = fileKind(filePath, a.startsWith("#!") ? a : b);
  const readers = o.readers;
  const r = (status, why, offset, extra) => Object.assign({ status, why: why || "", offset: offset == null ? -1 : offset }, extra || {});
  if (a === b) return r("same");
  if (kind === "bytes") return r("DIFFERS", "a file with no comments changed", firstDiffOffset(a, b));
  if (o.generated || isGeneratedText(a) || isGeneratedText(b)) return r("DIFFERS", "a generated file, compared whole", firstDiffOffset(a, b));
  if (kind === "prose") {
    if (!readers) return r("UNSURE", "a document whose readers were not searched");
    if (!readers.length) return r("document");
    const product = readers.filter((x) => x.kind === "product");
    if (product.length) return r("UNSURE", "a document read by " + product.map((x) => x.file).join(", "));
    return r("NEEDS-LEG", "read as text by " + readers.map((x) => x.file).join(", "), -1, { readers });
  }
  if (!CODE_KINDS.has(kind)) return r("UNSURE", "a changed file of unknown type");
  let segA, segB;
  try {
    segA = segmentsFor(a, kind);
  } catch (e) {
    if (e instanceof Unsure) return r("UNSURE", "revA: " + e.why, e.at);
    throw e;
  }
  try {
    segB = segmentsFor(b, kind);
  } catch (e) {
    if (e instanceof Unsure) return r("UNSURE", "revB: " + e.why, e.at);
    throw e;
  }
  const nk = kind === "keyvalue" || kind === "hashlist" ? "sql" : kind;
  const na = normaliseSegments(segA, nk);
  const nb = normaliseSegments(segB, nk);
  const off = firstDiffOffset(na, nb);
  if (off !== -1) return r("DIFFERS", "the code part", off);
  const pa = protectedComments(a, segA, o.directiveWords);
  const pb = protectedComments(b, segB, o.directiveWords);
  for (let k = 0; k < Math.max(pa.length, pb.length); k++) {
    if (pa[k] !== pb[k]) return r("DIFFERS", "a comment a reader finds by text: " + JSON.stringify(pa[k] || pb[k]).slice(0, 120));
  }
  /* its lexer can still prove a difference, never sameness */
  if (UNSOUND_KINDS.has(kind)) return r("UNSURE", "no sound lexer for " + kind + ": a reader reads each stripped line");
  if (readers === undefined) return r("UNSURE", "readers were not searched");
  /* code read as text: only a leg that runs each reader can say it reads the same */
  if (readers.length) return r("NEEDS-LEG", "read as text by " + readers.map((x) => x.file).join(", "), -1, { readers });
  return r("same");
}

/* ---- git --------------------------------------------------------------------------------------- */

function git(repoDir, args, input) {
  const res = spawnSync("git", args, { cwd: repoDir, input, encoding: "buffer", maxBuffer: 1 << 30 });
  if (res.error || res.status !== 0) {
    throw new Error("git " + args.join(" ") + " failed: " + String(res.stderr || (res.error && res.error.message) || "").trim());
  }
  return res.stdout;
}

/* path -> { mode, oid } for every blob at rev. */
export function treeOf(repoDir, rev) {
  const out = git(repoDir, ["ls-tree", "-r", "-z", "--full-tree", rev]).toString("utf8");
  const map = new Map();
  for (const rec of out.split("\0")) {
    if (!rec) continue;
    const tab = rec.indexOf("\t");
    const [mode, type, oid] = rec.slice(0, tab).split(" ");
    map.set(rec.slice(tab + 1), { mode, type, oid });
  }
  return map;
}

/* Every path git sees changed in the range, renames as both paths. */
export function changedPaths(repoDir, revA, revB) {
  const out = git(repoDir, ["-c", "core.quotepath=off", "diff", "--name-status", "-z", "-M", "--no-ext-diff", revA, revB]).toString("utf8");
  const f = out.split("\0");
  const rows = [];
  for (let k = 0; k < f.length && f[k];) {
    const st = f[k];
    if (st[0] === "R" || st[0] === "C") { rows.push({ status: st, from: f[k + 1], path: f[k + 2] }); k += 3; }
    else { rows.push({ status: st, path: f[k + 1] }); k += 2; }
  }
  return rows;
}

function readBlobs(repoDir, oids) {
  const uniq = [...new Set(oids)];
  const res = new Map();
  if (!uniq.length) return res;
  const buf = git(repoDir, ["cat-file", "--batch"], Buffer.from(uniq.map((s) => s + "\n").join(""), "utf8"));
  let pos = 0;
  for (const oid of uniq) {
    const nl = buf.indexOf(10, pos);
    const header = buf.subarray(pos, nl).toString("utf8");
    pos = nl + 1;
    if (header.endsWith(" missing")) { res.set(oid, null); continue; }
    const size = Number(header.split(" ")[2]);
    res.set(oid, buf.subarray(pos, pos + size));
    pos += size + 1;
  }
  return res;
}

/* Text, or null where the bytes are not valid UTF-8 (two different bytes would decode alike). */
function utf8(buf) {
  const s = buf.toString("utf8");
  return Buffer.from(s, "utf8").equals(buf) ? s : null;
}

/* ---- readers ----------------------------------------------------------------------------------- */

function readerClass(rel) {
  if (rel.startsWith("tests/")) return "test";
  if (rel.startsWith("tools/")) return "tool";
  return "product";
}

/* Kinds that run and so can read a file; any other file only mentions one (a document read by it is still UNSURE). */
const RUNS = new Set(["js", "python", "shell", "powershell", "yaml"]);
const IMPORT_BEFORE = /(?:\bfrom|\bimport|\bexport\s*\*)\s*$/;
const LOADERS = /(?:^|\.)(?:require|import|loadFile|loadURL|Worker|fork|importScripts)$/;
const SPAWNERS = /(?:^|\.)(?:spawn|spawnSync|execFile|execFileSync)$/;
const READDIR = /\breaddirSync\b|\breaddir\s*\(|\bopendirSync\b|\bglobSync\b|\bfs\.glob\b|\bwalk[A-Za-z]*\s*\(|\bls-files\b|\bls-tree\b/;
const READCALL = /\breadFileSync\b|\breadFile\s*\(|\bcreateReadStream\b|\bcat-file\b|["']show["']|\bopenSync\b|\breadSync\b/;
const READCALL_SH = /\b(?:cat|grep|sed|awk|head|tail|diff|cmp|sha256sum|Get-Content|Select-String)\b|git\s+show/;
const WRITECALL = /\bwriteFileSync\b|\bwriteFile\s*\(|\bcreateWriteStream\b|\bcopyFileSync\b|\bcpSync\b|\bopen\s*\([^\n]*,\s*["'][wax]b?\+?["']|\bSet-Content\b|\bOut-File\b/;
const RUNNER_BEFORE = /(?:\b(?:node|python3?|py|bash|sh|pwsh|powershell|source)|-File|\.)\s+$|["'](?:node|python3?|bash|sh|pwsh)["']\s*,\s*["']?$/;

/* The calls a position sits inside, innermost first, from the code before it on its statement. */
function enclosingCalls(before) {
  const calls = [];
  let depth = 0;
  for (let k = before.length - 1; k >= 0; k--) {
    const c = before[k];
    if (c === ")" || c === "]") depth++;
    else if (c === "(" || c === "[") {
      if (depth) { depth--; continue; }
      if (c === "(") {
        const m = /([A-Za-z_$][\w$.]*)\s*$/.exec(before.slice(0, k));
        calls.push(m ? m[1] : "");
      }
    } else if ((c === ";" || c === "{" || c === "}") && !depth) break;
  }
  return calls;
}

/* An interpolation becomes \0, a wildcard: `src/${n}.mjs` names every src/*.mjs (namedIn). */
function addPath(set, words, s) {
  const v = s.split("\\").join("/").replace(/\$\{[^}]*\}|\$[A-Za-z_]\w*|\{[^{}\n]*\}/g, "\0").replace(/^\.\/+/, "");
  set.add(v);
  for (const part of v.split("/")) if (part && !part.includes("\0")) words.add(part);
}

const patternCache = new Map();
function patternOf(l) {
  if (patternCache.has(l)) return patternCache.get(l);
  const parts = l.split("\0");
  let re = null;
  if (parts.join("").replace(/[/.\s]/g, "").length >= 2) {
    let src = "(?:^|/)";
    parts.forEach((p, k) => {
      let s = p;
      if (k === 0) s = s.replace(/^(?:\.?\/)+/, "");
      else if (k === 1 && parts[0] === "" && s.startsWith("/")) { src += "(?:[^]*/)?"; s = s.replace(/^\/+/, ""); }
      else src += "[^]*";
      src += s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    });
    re = new RegExp(src + "$");
  }
  patternCache.set(l, re);
  return re;
}

/* Whether a JS statement position sits inside the initialiser of `const|let|var NAME =`: its name, or null. */
function initialiserOf(before) {
  const decls = [...before.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g)];
  for (let d = decls.length - 1; d >= 0; d--) {
    const m = decls[d];
    let depth = 0;
    let open = true;
    for (const c of before.slice(m.index + m[0].length)) {
      if (c === "(" || c === "[" || c === "{") depth++;
      else if (c === ")" || c === "]" || c === "}") { depth--; if (depth < 0) { open = false; break; } }
      else if (c === ";" && depth === 0) { open = false; break; }
    }
    if (open && depth > 0) return m[1];
  }
  return null;
}

/* What a file names: `reads` holds the path segments of literals that are not module loads (an import, a require, a
   script run by node); `all` holds every literal, loads included, for following a tool to the legs that run it.
   Also: whether it scans the whole tree, reads its own text, or reads a function's source (toString). */
const ROOTISH = /\bROOT\b|\bREPO\b|\bHERE\b|__dirname|process\.cwd\(\)|\bls-files\b/;
/* a listing of untracked, staged or flagged names, which reads no tracked file's text */
const LISTS_NAMES = /(?:\s|["'])-[ovus](?:["']|\s|$)|--others\b|--stage\b|--unmerged\b/;
const NOT_A_PATH = /^(?:-.*|ls-files|ls-tree|HEAD|utf-?8|git|)$/;
const SELF = /__filename|import\.meta\.(?:url|filename)|process\.argv\[1\]/;
function readerProfile(rel, text) {
  const kind = fileKind(rel, text);
  const p = { rel, cls: readerClass(rel), kind, runs: RUNS.has(kind), text,
    lits: new Set(), words: new Set(), dirLits: new Set(), allLits: new Set(), allWords: new Set(),
    lineLits: new Set(), lineWords: new Set(), resLits: new Set(), resWords: new Set(), literalTexts: [], writes: WRITECALL.test(text),
    scansTree: false, selfRead: false, toStringAll: false };
  const holders = new Map();
  const pathsOnLine = new Map();
  const lineStart = (off) => text.lastIndexOf("\n", off - 1) + 1;
  const lineAt = (off) => {
    const s = lineStart(off);
    const e = text.indexOf("\n", off);
    return text.slice(s, e < 0 ? text.length : e);
  };
  const hold = (name, value) => { if (!holders.has(name)) holders.set(name, []); holders.get(name).push(value); };
  /* concat: a joined concatenation, which names a file only where its line reads or lists, or a constant holds it */
  const add = (raw, off, load, holder, concat) => {
    /* a relative specifier names the file it resolves to from here; the legs search keeps the specifier as written */
    const value = /^\.\.?\//.test(raw) ? path.posix.normalize(path.posix.join(path.posix.dirname(rel), raw)) : raw;
    if (!concat) {
      addPath(p.allLits, p.allWords, raw);
      addPath(p.resLits, p.resWords, value);
    }
    if (load) return;
    if (!concat) addPath(p.lits, p.words, value);
    if (off < 0) return;
    if (!NOT_A_PATH.test(value)) pathsOnLine.set(lineStart(off), true);
    const line = lineAt(off);
    if (READDIR.test(line)) addPath(p.dirLits, new Set(), value);
    if (READCALL.test(line)) addPath(p.lineLits, p.lineWords, value);
    const h = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/.exec(line);
    if (h) hold(h[1], value);
    if (holder && (!h || h[1] !== holder)) hold(holder, value);
  };
  /* a constant that holds a path and is read on another line reads that path */
  const settleHolders = () => {
    for (const line of text.split("\n")) {
      const reading = READCALL.test(line);
      const listing = READDIR.test(line);
      if (!reading && !listing) continue;
      if (reading && SELF.test(line)) p.selfRead = true;
      for (const [name, values] of holders) {
        if (new RegExp("(?<![\\w$])" + name.replace(/\$/g, "\\$") + "(?![\\w$])").test(line)) {
          for (const v of values) {
            if (v === "\0self") { if (reading) p.selfRead = true; }
            else {
              if (reading) addPath(p.lineLits, p.lineWords, v);
              if (listing) addPath(p.dirLits, new Set(), v);
            }
          }
        }
      }
    }
  };
  /* a read of a folder with no path named on its line, rooted at the tree, reads every file */
  const settleScans = (code) => {
    let off = 0;
    for (const line of code.split("\n")) {
      if (READDIR.test(line) && ROOTISH.test(line) && !LISTS_NAMES.test(line) && !pathsOnLine.has(off)) p.scansTree = true;
      off += line.length + 1;
    }
  };
  let segs = null;
  if (kind === "js" || kind === "python" || kind === "shell" || kind === "powershell" || kind === "yaml" || kind === "toml") {
    try { segs = segmentsFor(text, kind); } catch (e) { segs = null; }
  }
  if (kind === "js" && segs) {
    let before = "";
    let off = 0;
    let code = "";
    const tpl = [];
    let prevLit = "";
    const interpolated = [];
    /* string concatenation, "src/" + n + ".mjs": its parts joined around a wildcard, counted only where read */
    let chain = null;
    let since = "";
    const closeChain = () => {
      if (!chain) return;
      const tail = /^\s*\+/.test(since) ? "\0" : "";
      if (chain.joined || tail || chain.head) add(chain.head + chain.text + tail, chain.off, chain.load, chain.holder, true);
      chain = null;
    };
    for (const seg of segs) {
      if (seg.type === "literal") {
        const q = seg.text[0];
        let value = null;
        if (q === "'" || q === "\"") value = seg.text.slice(1, -1);
        else if (q === "`" || q === "}") value = seg.text.replace(/^[`}]|\$\{$|`$/g, "");
        if (q !== "#") p.literalTexts.push(seg.text);
        if (value !== null) {
          const calls = enclosingCalls(before);
          const load = IMPORT_BEFORE.test(before) || calls.some((c) => LOADERS.test(c))
            || (calls.length > 0 && /process\.execPath\s*,[^;]*$/.test(before));
          const holder = p.cls === "product" && /[/.]/.test(value) ? initialiserOf(before) : null;
          add(value, off, load, holder);
          const opens = seg.text.length > 1 && seg.text.endsWith("${");
          if (q === "`" && opens) tpl.push({ parts: [value], off, load, holder });
          else if (q === "}" && tpl.length) {
            const top = tpl[tpl.length - 1];
            top.parts.push(value);
            if (!opens) { tpl.pop(); add(top.parts.join("\0"), top.off, top.load, top.holder); }
          }
          if (q === "'" || q === "\"") {
            const s = since.trim();
            if (chain && (s === "+" || /^\+[^;{}]*\+$/.test(s))) {
              chain.text += (s === "+" ? "" : "\0") + value;
              chain.joined = true;
            } else {
              closeChain();
              const head = /\+\s*$/.test(since) && !/^\s*\+\s*$/.test(since) ? "\0" : "";
              chain = { head, text: value, off, load, holder: holder || initialiserOf(before), joined: false };
            }
          } else closeChain();
        }
        since = "";
        before += " x ";
        code += seg.text;
        prevLit = seg.text;
      } else if (seg.type === "code") {
        before = (before + seg.text).slice(-4000);
        code += seg.text;
        since += seg.text;
        if (chain && /[;{}]/.test(since)) closeChain();
        if (prevLit.endsWith("${") && /^\s*[A-Za-z_$][\w$]*\s*$/.test(seg.text)) interpolated.push(seg.text.trim());
        prevLit = "";
      } else {
        code += seg.text.replace(/[^\n]/g, " ");
      }
      off += seg.text.length;
    }
    closeChain();
    /* a constant holding this file's own path */
    for (const m of code.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=([^;\n]*)/g)) {
      if (SELF.test(m[2]) && !/dirname/.test(m[2])) hold(m[1], "\0self");
    }
    settleHolders();
    settleScans(code);
    /* a function's source read as text: a local function's reads this file; an imported one's, its module, settled
       across the index (settleFunctionSources) */
    const local = new Set();
    for (const m of code.matchAll(/\bfunction\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(|\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?(?:function\b|\([^()]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/g)) local.add(m[1] || m[2]);
    p.localFns = local;
    p.exportsDefaultFn = /\bexport\s+default\s+(?:async\s+)?(?:function\b|\([^()]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)/.test(code)
      || [...code.matchAll(/\bexport\s+default\s+([A-Za-z_$][\w$]*)\s*;?\s*$/gm)].some((m) => local.has(m[1]));
    p.reexports = /\bexport\s*(?:\*|\{[^}]*\})\s*from\b|\bmodule\.exports\s*=\s*require\(/.test(code);
    /* local name -> { spec resolved, imported name }, for ES imports and destructured or whole requires */
    const imports = new Map();
    const resolveSpec = (s) => /^\.\.?\//.test(s) ? path.posix.normalize(path.posix.join(path.posix.dirname(rel), s)) : null;
    for (const m of code.matchAll(/\bimport\s+([^;]*?)\s+from\s*(["'])([^"'\n]+)\2/g)) {
      const spec = resolveSpec(m[3]);
      const clause = m[1];
      const def = /^\s*([A-Za-z_$][\w$]*)\s*(?:,|$)/.exec(clause);
      if (def) imports.set(def[1], { spec, name: "default" });
      const ns = /\*\s*as\s+([A-Za-z_$][\w$]*)/.exec(clause);
      if (ns) imports.set(ns[1], { spec, name: "*" });
      const named = /\{([^}]*)\}/.exec(clause);
      if (named) for (const part of named[1].split(",")) {
        const mm = /^\s*(?:type\s+)?([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?\s*$/.exec(part);
        if (mm) imports.set(mm[2] || mm[1], { spec, name: mm[1] });
      }
    }
    for (const m of code.matchAll(/\b(?:const|let|var)\s+(\{[^}]*\}|[A-Za-z_$][\w$]*)\s*=\s*(?:await\s+)?(?:require|import)\s*\(\s*(["'])([^"'\n]+)\2\s*\)/g)) {
      const spec = resolveSpec(m[3]);
      if (m[1][0] !== "{") { imports.set(m[1], { spec, name: "*" }); continue; }
      for (const part of m[1].slice(1, -1).split(",")) {
        const mm = /^\s*([A-Za-z_$][\w$]*)(?:\s*:\s*([A-Za-z_$][\w$]*))?\s*$/.exec(part);
        if (mm) imports.set(mm[2] || mm[1], { spec, name: mm[1] });
      }
    }
    /* X.toString(), String(X), X + "", ${X} */
    const used = [...interpolated];
    for (const m of code.matchAll(/(?<![\w$.])([A-Za-z_$][\w$]*)(?:\.[A-Za-z_$][\w$]*)*\.toString\s*\(\s*\)/g)) used.push(m[1]);
    for (const m of code.matchAll(/\bString\(\s*([A-Za-z_$][\w$]*)\s*\)|\+\s*([A-Za-z_$][\w$]*)(?![\w$]|\s*[(.[])|(?<![\w$.])([A-Za-z_$][\w$]*)\s*\+(?![+=])/g)) used.push(m[1] || m[2] || m[3]);
    p.sourceAsks = [];
    for (const u of new Set(used)) {
      if (local.has(u)) p.selfRead = true;
      const im = imports.get(u);
      if (im && im.spec) p.sourceAsks.push(im);
    }
    if (/Function\.prototype\.toString/.test(code)) { p.selfRead = true; p.toStringAll = true; }
    return p;
  }
  /* Any other kind: quoted text and bare path-like words of its code, a word after an interpreter being a run. */
  /* a Python docstring is prose, not a path a script opens */
  const prose = (s) => kind === "python" && s.type === "literal" && /^("""|''')/.test(s.text);
  /* where the lexer gives up, a line that starts with # is still a comment in every hash-comment kind */
  const code = segs ? segs.map((s) => s.type === "comment" || prose(s) ? s.text.replace(/[^\n]/g, " ") : s.text).join("")
    : kind === "js" ? text : text.replace(/^[ \t]*#(?!!).*$/gm, (l) => " ".repeat(l.length));
  for (const m of code.matchAll(/(["'`])((?:\\.|(?!\1)[^\n])*)\1/g)) {
    add(m[2], -1, RUNNER_BEFORE.test(code.slice(Math.max(0, m.index - 20), m.index)));
    if (!NOT_A_PATH.test(m[2])) pathsOnLine.set(code.lastIndexOf("\n", m.index - 1) + 1, true);
  }
  for (const m of code.matchAll(/[A-Za-z0-9_.\-/\\]+/g)) {
    const load = RUNNER_BEFORE.test(code.slice(Math.max(0, m.index - 20), m.index));
    addPath(p.allLits, p.allWords, m[0]);
    if (!load) {
      addPath(p.lits, p.words, m[0]);
      const e = code.indexOf("\n", m.index);
      const line = code.slice(code.lastIndexOf("\n", m.index) + 1, e < 0 ? code.length : e);
      if (READDIR.test(line)) addPath(p.dirLits, new Set(), m[0]);
      if (READCALL.test(line) || READCALL_SH.test(line)) addPath(p.lineLits, p.lineWords, m[0]);
    }
  }
  settleScans(code);
  return p;
}

/* How a set of literals names a file: its whole path, or its name beside its folder's name. */
const patternsOfSet = new WeakMap();
function namedIn(lits, words, rel) {
  const base = rel.split("/").pop();
  const dir = rel.includes("/") ? rel.slice(0, rel.lastIndexOf("/")) : "";
  const dirLast = dir ? dir.split("/").pop() : "";
  for (const l of lits) if (l === rel || l.endsWith("/" + rel)) return "path";
  if (words.has(base) && (!dir || words.has(dirLast))) return "name";
  if (!patternsOfSet.has(lits)) patternsOfSet.set(lits, [...lits].filter((l) => l.includes("\0")).map(patternOf).filter(Boolean));
  for (const re of patternsOfSet.get(lits)) if (re.test(rel)) return "pattern";
  return null;
}

/* Whether a file reads `rel` as text. A document is read by anything that names it, or reads its folder. Code is read
   by a file that runs, names it outside a module load, and (outside tests and tools) has a read call; or lists its
   folder. A whole-tree scan reads every file; a file reads itself by its own path, or by a function's source. */
function reads(p, rel, targetKind) {
  const dir = rel.includes("/") ? rel.slice(0, rel.lastIndexOf("/")) : "";
  const byFolder = () => p.runs && dir && (p.dirLits.has(dir) || p.dirLits.has(dir.split("/").pop()) || [...p.dirLits].some((l) => l.endsWith("/" + dir)));
  if (p.rel === rel) return p.selfRead || (p.runs && namedIn(p.lineLits, p.lineWords, rel)) ? "itself" : null;
  if (p.runs && p.scansTree) return "tree scan";
  if (targetKind === "prose") return namedIn(p.allLits, p.allWords, rel) || (p.runs && namedIn(p.lineLits, p.lineWords, rel)) || (byFolder() ? "folder" : null);
  if (!p.runs) return null;
  const how = p.cls === "product" ? namedIn(p.lineLits, p.lineWords, rel) : namedIn(p.lits, p.words, rel) || namedIn(p.lineLits, p.lineWords, rel);
  if (how) return how;
  if (byFolder()) return "folder";
  if (p.sourceOf && p.sourceOf.has(rel)) return "function source";
  if (p.toStringAll && targetKind === "js" && (namedIn(p.allLits, p.allWords, rel) || namedIn(p.resLits, p.resWords, rel))) return "function source";
  return null;
}

/* Whether a tool writes the file: a write call on a line that names it, or names a constant that names it. */
function writes(p, rel) {
  if (!p.writes || p.cls !== "tool" || p.rel === rel) return false;
  const base = rel.split("/").pop();
  if (!p.allWords.has(base)) return false;
  const lines = p.text.split(/\r?\n/);
  const holders = new Set();
  for (const l of lines) {
    const m = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=(.*)$/.exec(l);
    if (m && m[2].includes(base)) holders.add(m[1]);
  }
  for (const l of lines) {
    if (!WRITECALL.test(l)) continue;
    if (l.includes(base)) return true;
    for (const h of holders) if (new RegExp("(?<![\\w$])" + h.replace(/\$/g, "\\$") + "(?![\\w$])").test(l)) return true;
  }
  return false;
}

export function buildReaderIndex(repoDir, rev, tree) {
  const t = tree || treeOf(repoDir, rev);
  const rels = [...t.keys()].filter((rel) => {
    const k = fileKind(rel, "");
    /* JSON and text lists are data that name files for whatever consumes them, the build included */
    return (k !== "bytes" || /\.json$/i.test(rel)) && k !== "prose" && !rel.startsWith("engine/pinned/") && t.get(rel).type === "blob";
  });
  const blobs = readBlobs(repoDir, rels.map((r) => t.get(r).oid));
  const profiles = [];
  for (const rel of rels) {
    const buf = blobs.get(t.get(rel).oid);
    if (!buf || buf.includes(0)) continue;
    profiles.push(readerProfile(rel, buf.toString("utf8")));
  }
  settleFunctionSources(profiles);
  return profiles;
}

/* An imported function's source read as text reads the module that defines it; a module that re-exports, or one
   whose export is not found, is read whole with every file it names. */
function settleFunctionSources(profiles) {
  const byRel = new Map(profiles.map((q) => [q.rel, q]));
  const find = (spec) => {
    for (const ext of ["", ".js", ".mjs", ".cjs", "/index.js", "/index.mjs"]) if (byRel.has(spec + ext)) return byRel.get(spec + ext);
    return null;
  };
  for (const p of profiles) {
    for (const ask of p.sourceAsks || []) {
      const q = find(ask.spec);
      if (!q || q.kind !== "js") continue;
      const fn = ask.name === "*" || (ask.name === "default" ? q.exportsDefaultFn : q.localFns && q.localFns.has(ask.name));
      /* a binding the module itself declares as something other than a function has no source to read */
      const notFn = !fn && ask.name !== "default" && new RegExp("\\b(?:const|let|var)\\s+" + ask.name.replace(/\$/g, "\\$") + "\\b").test(q.text);
      if (notFn) continue;
      if (!p.sourceOf) p.sourceOf = new Set();
      p.sourceOf.add(q.rel);
      if (!fn || q.reexports) p.toStringAll = true;
    }
  }
}

export function readersOf(index, rel, targetKind) {
  const out = [];
  for (const p of index) {
    const how = reads(p, rel, targetKind);
    if (how) out.push({ file: p.rel, kind: p.cls, how });
  }
  return out;
}

export function writersOf(index, rel) {
  return index.filter((p) => writes(p, rel)).map((p) => p.rel);
}

/* The `word:` forms the tree's tests and tools look for in comments: in a regex, or in a string that builds a comment. */
export function directiveWords(index) {
  const words = new Set(DIRECTIVE_WORDS);
  for (const p of index) {
    if (p.cls === "product" || p.kind !== "js") continue;
    for (const t of p.literalTexts) {
      /* a regex that matches comment syntax, or a string that builds a comment */
      const isRe = t[0] === "/";
      if (isRe && !/\\\/\\\*|\\\/\\\/|\\\*|#/.test(t)) continue;
      const pat = isRe ? /(?:^|[^\w-])([a-z][a-z0-9]*(?:-[a-z0-9]+)*):/g : /(?:\/\*|\/\/|#)\s*([a-z][a-z0-9]*(?:-[a-z0-9]+)*):/g;
      for (const m of t.matchAll(pat)) if (m[1] !== "plant") words.add(m[1]);
      /* a string that is a whole comment is a marker some leg finds by text */
      if (!isRe && /^["'`](?:\/\*[^\n]*\*\/|\/\/[^\n]+)["'`]$/.test(t) && !/plant:/.test(t)) words.add(t.slice(1, -1).trim());
    }
  }
  return [...words];
}

/* A leg is a tests/ file a package.json script runs; any other reader reaches the legs that name it, loads included. */
function legsFor(index, reader, legSet, seen) {
  if (legSet.has(reader)) return [reader];
  const s = seen || new Set();
  if (s.has(reader)) return [];
  s.add(reader);
  const out = new Set();
  /* a data file that names the file (JSON, a list) is read by whatever runs and names it, tests or not */
  const self = index.find((p) => p.rel === reader);
  const data = self && !self.runs;
  for (const p of index) {
    if (p.rel === reader || (p.cls !== "test" && !(data && p.runs))) continue;
    if (namedIn(p.allLits, p.allWords, reader)) for (const l of legsFor(index, p.rel, legSet, s)) out.add(l);
  }
  return [...out];
}

function legSetOf(repoDir, rev, tree) {
  const legs = new Set();
  const pk = tree.get("package.json");
  if (!pk) return legs;
  const text = readBlobs(repoDir, [pk.oid]).get(pk.oid).toString("utf8");
  for (const m of text.matchAll(/\bnode\s+(tests\/[A-Za-z0-9_.\-/]+\.(?:mjs|js|cjs))/g)) legs.add(m[1]);
  return legs;
}

/* ---- a range ----------------------------------------------------------------------------------- */

export function compareRevisions(repoDir, revA, revB, files, opts) {
  const o = opts || {};
  const except = new Set((o.except || []).map((f) => f.split("\\").join("/")));
  const want = [...new Set(files.map((f) => f.split("\\").join("/")))];
  const treeA = treeOf(repoDir, revA);
  const treeB = treeOf(repoDir, revB);
  const results = [];
  const listed = new Set(want);
  for (const row of changedPaths(repoDir, revA, revB)) {
    for (const p of row.from ? [row.from, row.path] : [row.path]) {
      if (!listed.has(p) && !except.has(p)) results.push({ file: p, status: "OFF-LIST", why: "changed in the range (" + row.status + ") and not on the list", offset: -1 });
    }
  }
  const work = want.filter((f) => !except.has(f));
  const needBlobs = [];
  for (const f of work) {
    const ea = treeA.get(f);
    const eb = treeB.get(f);
    if (ea && eb && ea.oid !== eb.oid) needBlobs.push(ea.oid, eb.oid);
  }
  const blobs = readBlobs(repoDir, needBlobs);
  let index = null;
  let legSet = null;
  let words = null;
  const getIndex = () => index || (index = buildReaderIndex(repoDir, revB, treeB));
  let stackReaders = null;
  for (const f of work) {
    const ea = treeA.get(f);
    const eb = treeB.get(f);
    if (!ea || !eb) { results.push({ file: f, status: "MISSING", why: !ea && !eb ? "absent at both sides" : (!ea ? "absent at " + revA : "absent at " + revB), offset: -1 }); continue; }
    if (ea.type !== "blob" || eb.type !== "blob") { results.push({ file: f, status: "UNSURE", why: "not a file: " + ea.type + "/" + eb.type, offset: -1 }); continue; }
    if (ea.mode !== eb.mode) { results.push({ file: f, status: "DIFFERS", why: "the mode changed: " + ea.mode + " to " + eb.mode, offset: -1 }); continue; }
    if (ea.oid === eb.oid) { results.push({ file: f, status: "same", why: "", offset: -1 }); continue; }
    if (ea.mode === "120000") { results.push({ file: f, status: "DIFFERS", why: "a symbolic link's target changed", offset: -1 }); continue; }
    const ba = blobs.get(ea.oid);
    const bb = blobs.get(eb.oid);
    const kind = fileKind(f, utf8(ba) || "");
    if (kind === "bytes") { results.push({ file: f, status: "DIFFERS", why: "a file with no comments changed", offset: -1 }); continue; }
    const ta = utf8(ba);
    const tb = utf8(bb);
    if (ta === null || tb === null) { results.push({ file: f, status: "UNSURE", why: "not valid UTF-8", offset: -1 }); continue; }
    const idx = getIndex();
    const generated = writersOf(idx, f).length > 0;
    const readers = readersOf(idx, f, kind);
    /* a removed comment moves the line or column of code after it: a file that reads positions from a stack may load
       this one, so every such file is a reader */
    if (kind === "js" && codePositions(ta) !== codePositions(tb)) {
      stackReaders = stackReaders || idx.filter((p) => p.kind === "js" && STACK_READ.test(p.text));
      for (const p of stackReaders) if (!readers.some((x) => x.file === p.rel)) readers.push({ file: p.rel, kind: p.cls, how: "line numbers from a stack" });
    }
    words = words || directiveWords(idx);
    const cmp = compareTexts(ta, tb, f, { readers, generated, directiveWords: words });
    const rec = { file: f, status: cmp.status, why: cmp.why, offset: cmp.offset };
    if (cmp.status === "NEEDS-LEG") {
      legSet = legSet || legSetOf(repoDir, revB, treeB);
      const legs = new Set();
      const unrun = [];
      for (const rd of readers) {
        const ls = legsFor(idx, rd.file, legSet);
        if (!ls.length) unrun.push(rd.file);
        ls.forEach((l) => legs.add(l));
      }
      rec.readers = readers.map((x) => x.file + " (" + x.how + ")");
      rec.legs = [...legs].sort();
      if (unrun.length) { rec.status = "UNSURE"; rec.why = "read as text by " + unrun.join(", ") + ", which no leg runs"; }
    }
    results.push(rec);
  }
  for (const f of except) results.push({ file: f, status: "EXCEPTED", why: "named by --except", offset: -1 });
  return results;
}

/* Where each run of code or literal text starts, line and column; null where the lexer gives up. */
function codePositions(text) {
  let segs;
  try { segs = scanJsSegments(text); } catch (e) { return null; }
  let line = 1;
  let col = 0;
  const out = [];
  for (const s of segs) {
    for (let k = 0; k < s.text.length; k++) {
      const ch = s.text[k];
      if (s.type !== "comment" && !/\s/.test(ch) && (k === 0 || /\s/.test(s.text[k - 1]))) out.push(line + ":" + col);
      if (ch === "\n") { line++; col = 0; } else col++;
    }
  }
  return out.join(",");
}

/* Code that reads a position out of a stack or a console message: its output moves when a line above it goes. */
const STACK_READ = /\.stack\b\)?\s*\.(?:split|match|matchAll|exec|replace|replaceAll|indexOf|includes|search|slice|substring|lastIndexOf)\b|\.(?:exec|test|match)\([^)\n]*\.stack\b|prepareStackTrace|captureStackTrace|getLineNumber|getFileName|\blineNumber\b/;

export const FAILING = new Set(["DIFFERS", "MISSING", "UNSURE", "OFF-LIST"]);

async function windowLegs(repoDir, legs) {
  try {
    const gf = await import("./gates-for.mjs");
    return legs.filter((l) => {
      const abs = path.join(repoDir, l);
      return fs.existsSync(abs) && gf.windowKind(abs) === "window";
    });
  } catch (e) {
    return null;
  }
}

/* The lines at rev that carry the publish scan's attribution pattern set (line 0 is a file's name), over the files named that exist there.
   The set is the publish scan's own, so a count here and a refusal there agree. */
export function attributionHits(repoDir, rev, files, form) {
  const tree = treeOf(repoDir, rev);
  const names = [...new Set(files)].filter((p) => tree.has(p) && tree.get(p).type === "blob");
  const blobs = readBlobs(repoDir, names.map((p) => tree.get(p).oid));
  const hits = [];
  for (const p of names.sort()) {
    const body = blobs.get(tree.get(p).oid);
    const lines = (attributionLines(p, form).length ? [0] : []).concat(body ? attributionLines(body.toString("latin1"), form) : []);
    for (const n of lines) hits.push({ file: p, line: n });
  }
  return hits;
}

async function main(argv) {
  let listFile = null;
  let repoDir = ROOT;
  let all = false;
  let json = false;
  let attribution = false;
  const except = [];
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--list" && i + 1 < argv.length) { listFile = argv[++i]; continue; }
    if (a === "--repo" && i + 1 < argv.length) { repoDir = path.resolve(argv[++i]); continue; }
    if (a === "--except" && i + 1 < argv.length) { except.push(argv[++i]); continue; }
    if (a === "--all") { all = true; continue; }
    if (a === "--json") { json = true; continue; }
    if (a === "--attribution") { attribution = true; continue; }
    pos.push(a);
  }
  const [revA, revB] = pos;
  let files = pos.slice(2);
  if (listFile) files = files.concat(fs.readFileSync(path.resolve(listFile), "utf8").split(/\r?\n/).map((l) => l.trim()).filter(Boolean));
  if (all && revA && revB) for (const row of changedPaths(repoDir, revA, revB)) files.push(...(row.from ? [row.from, row.path] : [row.path]));
  if (!revA || !revB || (!files.length && !all)) {
    process.stderr.write("usage: node tools/comment-only.mjs <revA> <revB> (--all | [--list <file>] <file>...) [--except <path>]... [--repo <dir>]\n");
    return 2;
  }
  const results = compareRevisions(repoDir, revA, revB, files, { except });
  const counts = {};
  const legs = new Set();
  for (const r of results) {
    counts[r.status] = (counts[r.status] || 0) + 1;
    const tail = r.status === "DIFFERS" || r.status === "UNSURE" ? " " + r.offset + "  " + r.why
      : r.status === "same" || r.status === "document" ? "" : "  " + r.why;
    process.stdout.write(r.file + "  " + r.status + tail + "\n");
    if (r.legs && r.legs.length) {
      process.stdout.write("    legs: " + r.legs.join(" ") + "\n");
      r.legs.forEach((l) => legs.add(l));
    }
  }
  const order = ["same", "document", "NEEDS-LEG", "DIFFERS", "MISSING", "UNSURE", "OFF-LIST", "EXCEPTED"];
  process.stdout.write("comment-only: " + order.map((s) => s + " " + (counts[s] || 0)).join(", ") + "\n");
  if (legs.size) {
    const sorted = [...legs].sort();
    const win = await windowLegs(repoDir, sorted);
    process.stdout.write("legs to run (" + sorted.length + "): " + sorted.join(" ") + "\n");
    process.stdout.write("of which window legs: " + (win === null ? "unknown" : win.join(" ") || "none") + "\n");
  }
  if (attribution) {
    const hits = attributionHits(repoDir, revB, [...treeOf(repoDir, revB).keys()].filter((p) => !except.includes(p)));
    process.stdout.write(hits.map((h) => "attribution  " + h.file + ":" + (h.line || "(its name)") + String.fromCharCode(10)).join(""));
    for (const form of [...new Set(ATTRIBUTION_FORMS.map((x) => x.form))]) {
      const h = attributionHits(repoDir, revB, [...treeOf(repoDir, revB).keys()].filter((p) => !except.includes(p)), form);
      process.stdout.write("attribution form: " + form + ": " + h.length + " line(s) in " + new Set(h.map((x) => x.file)).size + " file(s)" + String.fromCharCode(10));
    }
    process.stdout.write("attribution: " + hits.length + " line(s) in " + new Set(hits.map((h) => h.file)).size + " file(s) at " + revB + ", over every file of that tree but those named by --except; it does not change the exit code" + String.fromCharCode(10));
  }
  if (json) process.stdout.write(JSON.stringify({ counts, legs: [...legs].sort(), results }) + "\n");
  return results.some((r) => FAILING.has(r.status)) ? 1 : 0;
}

const invoked = process.argv[1] && path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();
if (invoked) main(process.argv.slice(2)).then((c) => process.exit(c));
