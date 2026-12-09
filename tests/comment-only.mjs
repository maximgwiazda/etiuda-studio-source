/* SELF-TEST FOR THE COMMENT-ONLY CHECKER (tools/comment-only.mjs).
 *
 * gate-kind: node
 *
 *     node tests/comment-only.mjs
 *
 * Every case that guards a hole names it: h1 a missing path, h2 a change off the list, h3 a text file that code
 * reads, h4 and h5 a slash the lexer cannot place, h6 to h9 extensionless files, h10 unterminated text and the
 * shebang, cr comments that code reads (plant markers, generated files, licence headers, directives), nl the legs
 * named for a file a test reads, and x the further holes (file mode, bad UTF-8, line ends JavaScript honours,
 * YAML spacing, PowerShell and shell words, here-documents, SQL brackets, renames). u: a shell, PowerShell, Python or
 * KEY=value file never reads same; g and d: gate headers and bundler or coverage directives kept; r: reads the search
 * must find (an interpolated path, a whole-tree scan, an object property, a file's own text, a function's source,
 * a listed folder, a concatenated path, a folder held in a constant, an imported function's source, process.argv[1],
 * stack line numbers, a document only JSON names), r8 a control that must stay same; j: ECMAScript white space and
 * line ends before a slash or -->; y: YAML block scalars never same; txt: a .txt outside the roles is never a document.
 * The tool is imported as a namespace, so this file also runs against an older tool and shows each case red there.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as CO from "../tools/comment-only.mjs";
import { dropScratch } from "./scratch.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TOOL = path.join(ROOT, "tools", "comment-only.mjs");

/* The one place this file starts a process: git in a scratch repository, or the tool itself. */
const child = (cmd, args, opts) => spawnSync(cmd, args, Object.assign({ encoding: "utf8" }, opts));
const gitConfig = (hooks) => ["-c", "user.name=leg", "-c", "user.email=leg@example.invalid", "-c", "core.hooksPath=" + hooks,
  "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false"];

let passed = 0;
let failed = 0;
function check(ok, label) {
  if (ok) passed++;
  else failed++;
  process.stdout.write((ok ? "ok   " : "FAIL ") + label + "\n");
}
const cmp = (a, b, file, opts) => {
  try { return CO.compareTexts(a, b, file, opts); } catch (e) { return { status: "THREW " + e.message, offset: -1 }; }
};
const none = { readers: [] };

/* ---- same: comments reworded or removed, literals kept ---- */
{
  const a = [
    "// Old comment with provenance",
    "const x = 1; // trailing note",
    "/* block",
    "   comment */",
    "const re = /https:\\/\\/example\\.com\\/a\\/b/g;",
    "const s = \"keep // inside string\";",
    "const t = `head ${x /* inner */} tail ${`nest ${y + 1}`}`;",
  ].join("\n");
  const b = [
    "// Reworded plain comment",
    "const x = 1;",
    "",
    "const re = /https:\\/\\/example\\.com\\/a\\/b/g;",
    "const s = \"keep // inside string\";",
    "const t = `head ${x} tail ${`nest ${y + 1}`}`;",
  ].join("\n");
  check(cmp(a, b, "zz/sample.mjs", none).status === "same", "same: JS comment reworded, comment line removed, trailing and inline comments removed");
}
{
  const a = "-- Old SQL comment\nSELECT 'keep -- not comment', \"col /* x */\" FROM tbl; /* trailing */\n/* multi\n   line */\nINSERT INTO tbl VALUES ('a''b');\n";
  const b = "-- Plain SQL comment\nSELECT 'keep -- not comment', \"col /* x */\" FROM tbl;\nINSERT INTO tbl VALUES ('a''b');\n";
  check(cmp(a, b, "zz/q.sql", none).status === "same", "same: SQL comments reworded and removed, strings kept");
}
{
  const cases = [
    ["zz/config.toml", "# old\na = \"x # y\"\nb = 'z # w'\n", "# new\na = \"x # y\"\nb = 'z # w'\n"],
    ["zz/ci.yml", "# old\nsteps:\n  - run: |\n      echo '# inside block'\n", "steps:\n  - run: |\n      echo '# inside block'\n"],
    ["zz/tool.py", "# old\ndef f():\n    return \"# not comment\"\n", "def f():\n    return \"# not comment\"\n"],
    ["zz/probe.ps1", "<# block\ncomment #>\n# line\n$x = \"`\"# keep\"\n", "$x = \"`\"# keep\"\n"],
    ["zz/run.sh", "#!/bin/sh\n# old\necho \"${#x}\" # end\n", "#!/bin/sh\necho \"${#x}\"\n"],
  ];
  for (const [f, a, b] of cases) {
    const want = /\.(py|ps1|sh|yml)$/.test(f) ? "UNSURE" : "same";
    check(cmp(a, b, f, none).status === want, "u1 " + f + " comments removed or reworded reads " + want);
  }
}
check(cmp("const x = (a + b) / c; // old\nconst y = arr[0] / d; // another\n", "const x = (a + b) / c;\nconst y = arr[0] / d;\n", "zz/div.mjs", none).status === "same",
  "same: a division before a // comment is not read as a regex");
check(cmp("# old heading\n", "# new heading\n", "zz/guide.md", none).status === "document", "document: a Markdown file nothing reads");

/* ---- DIFFERS: a code change beside comments ---- */
const differs = [
  ["a string changed", "a.mjs", "const s = \"one\"; // c\n", "const s = \"two\"; // c\n"],
  ["a regex changed", "a.mjs", "const r = /abc/i; // c\n", "const r = /abd/i; // c\n"],
  ["a regex with // in a class beside a division", "a.mjs", "const r = /[//]a/; const q = a / b;\n", "const r = /[//]b/; const q = a / b;\n"],
  ["a // inside a string changed", "a.mjs", "const u = \"https://a.test\";\n", "const u = \"https://b.test\";\n"],
  ["a template literal changed", "a.mjs", "const t = `hi ${x} // keep`;\n", "const t = `hi ${x} // changed`;\n"],
  ["a nested template expression changed", "a.mjs", "const t = `a ${`b ${x + 1}`}`;\n", "const t = `a ${`b ${x + 2}`}`;\n"],
  ["a token changed next to a comment", "a.mjs", "const n = 1;/* c */const m = 2;\n", "const n = 1;/* c */const m = 3;\n"],
  ["a SQL string changed", "q.sql", "-- c\nSELECT 'a -- 1';\n", "-- c\nSELECT 'a -- 2';\n"],
  ["a YAML block scalar # line changed", "w.yml", "run: |\n  # keep\n  echo ok\n", "run: |\n  # changed\n  echo ok\n"],
  ["a string's spacing changed", "a.mjs", "const s = \"a   b\";\n", "const s = \"a b\";\n"],
  ["a comment that joined two words is gone", "a.mjs", "const a = b/**/in c;\n", "const a = bin c;\n"],
  ["a line break that ends a return is gone", "a.mjs", "function f() { return /*\n*/ 1; }\n", "function f() { return 1; }\n"],
];
for (const [label, file, a, b] of differs) {
  const r = cmp(a, b, "zz/" + file, none);
  check(r.status === "DIFFERS", "DIFFERS: " + label + " -> " + r.status);
}

/* ---- h3: a text file is a document only if nothing reads it; an unknown type is UNSURE ---- */
{
  const r1 = cmp("# a\nline\n", "# b\nline\n", "zz/list.txt", { readers: [{ file: "tests/leg.mjs", kind: "test", how: "path" }] });
  check(r1.status === "UNSURE", "h3a txt1 a .txt outside the roles is UNSURE, never a document -> " + r1.status);
  const r2 = cmp("# a\nline\n", "# b\nline\n", "zz/list.txt", { readers: [{ file: "zz/app.js", kind: "product", how: "path" }] });
  check(r2.status === "UNSURE", "h3b a .txt the program reads is UNSURE -> " + r2.status);
  const r3 = cmp("a { color: red; }\n", "a { color: blue; }\n", "zz/look.css", none);
  check(r3.status === "UNSURE", "h3c a changed file of unknown type is UNSURE -> " + r3.status);
  const r4 = cmp("# comment\nshell/a.cjs\n", "# comment\nshell/b.cjs\n", "tools/engine-" + "modules.txt", none);
  check(r4.status === "DIFFERS", "h3d a module list's entry changed is DIFFERS -> " + r4.status);
  const r5 = cmp("# old note\nshell/a.cjs\n", "# new note\nshell/a.cjs\n", "tools/engine-" + "modules.txt", none);
  check(r5.status === "UNSURE", "h3e u2 a module list's comment line reworded is UNSURE, its lexer unproven -> " + r5.status);
}

/* ---- h4, h5: a slash the lexer cannot place reads UNSURE, never same ---- */
{
  const a = "switch (k) { case 1: { y(); } /[//]x/.test(s) ? a() : b(); }\n";
  const b = "switch (k) { case 1: { y(); } /[//]x/.test(s) ? a() : c(); }\n";
  const r = cmp(a, b, "zz/h4.mjs", none);
  check(r.status === "UNSURE" || r.status === "DIFFERS", "h4a a regex after a closing brace is not read as a division -> " + r.status);
  const r4b = cmp("{ y(); } /[//]x/.test(s) ? a() : b();\n0];\n", "{ y(); } /[//]x/.test(s) ? a() : c();\n0];\n", "zz/h4.mjs", none);
  check(r4b.status === "UNSURE", "h4b a slash after a block that only balances as a division is UNSURE -> " + r4b.status);
  const a5 = "const of = 8;\nconst z = of / 2 + \"a/b // c\" + d;\n";
  const b5 = "const of = 8;\nconst z = of / 2 + \"a/b // c\" + e;\n";
  const r5 = cmp(a5, b5, "zz/h5.mjs", none);
  check(r5.status === "UNSURE" || r5.status === "DIFFERS", "h5a a slash after `of` used as a name does not hide code -> " + r5.status);
  const a6 = "const z = o?.return / 2 + \"a/b // c\" + d;\n";
  const b6 = "const z = o?.return / 2 + \"a/b // c\" + e;\n";
  const r6 = cmp(a6, b6, "zz/h5.mjs", none);
  check(r6.status === "DIFFERS", "h5b a slash after `?.return` is a division -> " + r6.status);
  const a7 = "a = b\n++/[//]x/.lastIndex; f();\n";
  const b7 = "a = b\n++/[//]x/.lastIndex; g();\n";
  const r7 = cmp(a7, b7, "zz/h5.mjs", none);
  check(r7.status === "UNSURE" || r7.status === "DIFFERS", "h5c a slash after ++ does not hide code -> " + r7.status);
}

/* ---- h6 to h9: extensionless files by shebang or role ---- */
{
  const r1 = cmp("#!/usr/bin/env node\nconst re = / #a/;\n", "#!/usr/bin/env node\nconst re = / #b/;\n", "zz/hook", none);
  check(r1.status === "DIFFERS", "h6 an extensionless node script is read as JavaScript -> " + r1.status);
  const r2 = cmp("#!/bin/sh\necho hi\n", "#!/bin/bash\necho hi\n", "zz/hook2", none);
  check(r2.status === "DIFFERS", "h7 a shebang changed in a shell hook is DIFFERS -> " + r2.status);
  const r3 = cmp("some data\n", "other data\n", "zz/blob", none);
  check(r3.status === "UNSURE", "h8 an extensionless file with no shebang and no role is UNSURE -> " + r3.status);
  const r4 = cmp("# pin\nENGINE_PIN=1 # x\n", "# pin\nENGINE_PIN=1 # y\n", "tools/engine-" + "pin", none);
  check(r4.status === "DIFFERS", "h9 a KEY=value file's line is compared whole, a trailing # included -> " + r4.status);
}

/* ---- h10: unterminated text, and the shebang ---- */
{
  const r1 = cmp("const x = 1;\n/* open\nconst y = 2;\n", "const x = 1;\n/* open\nconst y = 3;\n", "zz/h10.mjs", none);
  check(r1.status === "UNSURE", "h10a an unterminated block comment is UNSURE -> " + r1.status);
  const r2 = cmp("const s = \"abc\nconst y = 2; // c\n", "const s = \"abc\nconst y = 2; // d\n", "zz/h10.mjs", none);
  check(r2.status === "UNSURE", "h10b an unterminated string is UNSURE -> " + r2.status);
  const r3 = cmp("const t = `abc\nconst y = 2;\n", "const t = `abc\nconst y = 3;\n", "zz/h10.mjs", none);
  check(r3.status === "UNSURE", "h10c an unterminated template is UNSURE -> " + r3.status);
  const r4 = cmp("#!/bin/sh //a\nx();\n", "#!/bin/sh //b\nx();\n", "zz/h10.mjs", none);
  check(r4.status === "DIFFERS", "h10d a shebang line is compared, not read as code and a comment -> " + r4.status);
  const r5 = cmp("x = '''abc\n", "x = '''abd\n", "zz/h10.py", none);
  check(r5.status === "UNSURE", "h10e an unterminated Python triple-quoted string is UNSURE -> " + r5.status);
  const r6 = cmp("x = 'abc\ny = 1 # a\n", "x = 'abc\ny = 1 # b\n", "zz/h10.py", none);
  check(r6.status === "UNSURE", "h10f an unterminated Python string is UNSURE -> " + r6.status);
}

/* ---- cr: comments that code reads ---- */
{
  /* built in two halves, so this file quotes no plant mark of its own */
  const MARK = (name) => "/* pla" + "nt:" + name + " */";
  const r1 = cmp("x(); " + MARK("alpha") + "\n", "x(); " + MARK("beta") + "\n", "zz/p.mjs", none);
  check(r1.status === "DIFFERS", "cr1 a plant marker's name edited is DIFFERS -> " + r1.status);
  const r2 = cmp("x(); " + MARK("alpha") + "\ny();\n", "x();\ny(); " + MARK("alpha") + "\n", "zz/p.mjs", none);
  check(r2.status === "DIFFERS", "cr2 a plant marker moved to another line is DIFFERS -> " + r2.status);
  const r3 = cmp("x(); " + MARK("alpha") + " /* note one */\n", "x(); " + MARK("alpha") + " /* note two */\n", "zz/p.mjs", none);
  check(r3.status === "DIFFERS", "cr3 another comment on a plant marker's line edited is DIFFERS -> " + r3.status);
  const r4 = cmp("/* GENERATED BY tools/g.mjs. Do not edit. */\nexport const a = 1;\n", "/* GENERATED BY tools/g.mjs. */\nexport const a = 1;\n", "zz/g.js", none);
  check(r4.status === "DIFFERS", "cr4 a generated file's header edited is DIFFERS -> " + r4.status);
  const r5 = cmp("/*! licence: MIT, some holder */\nx();\n", "/*! licence: MIT */\nx();\n", "zz/l.js", none);
  check(r5.status === "DIFFERS", "cr5 a /*! licence header edited is DIFFERS -> " + r5.status);
  const r6 = cmp("// @ts-ignore\nx();\n", "// reworded\nx();\n", "zz/t.mjs", none);
  check(r6.status === "DIFFERS", "cr6 a @ts- directive removed is DIFFERS -> " + r6.status);
  const r7 = cmp("/* eslint-disable no-console */\nx();\n", "x();\n", "zz/t.mjs", none);
  check(r7.status === "DIFFERS", "cr7 an eslint directive removed is DIFFERS -> " + r7.status);
  const r8 = cmp("# shellcheck disable=SC2086\necho $a\n", "echo $a\n", "zz/t.sh", none);
  check(r8.status === "DIFFERS", "cr8 a shellcheck directive removed is DIFFERS -> " + r8.status);
  const r9 = cmp("#Requires -Version 7\n$a = 1\n", "$a = 1\n", "zz/t.ps1", none);
  check(r9.status === "DIFFERS", "cr9 a #Requires line removed is DIFFERS -> " + r9.status);
  const r10 = cmp("/* A LEG.\n *\n * gate-kind: node\n */\nx();\n", "/* A LEG.\n *\n * gate-kind: window\n */\nx();\n", "zz/leg.mjs", none);
  check(r10.status === "DIFFERS", "cr10 a gate-kind line edited is DIFFERS -> " + r10.status);
  const head = "/* run: alone (timing) */\n";
  const r11 = cmp(head + "x();\n", "\n".repeat(16) + head + "x();\n", "zz/leg.mjs", none);
  check(r11.status === "DIFFERS", "cr11 an alone marker moved past line 15 is DIFFERS -> " + r11.status);
  const r12 = cmp("x(); /* draft words: copywriter */\n", "x(); /* draft words */\n", "zz/w.js", Object.assign({ directiveWords: ["/* draft words: copywriter */"] }, none));
  check(r12.status === "DIFFERS", "cr12 a comment a leg builds as a marker edited is DIFFERS -> " + r12.status);
  const r13 = cmp("x(); // a\n", "x(); // b\n", "zz/out.js", { readers: [], generated: true });
  check(r13.status === "DIFFERS", "cr13 a file a tool writes is compared whole -> " + r13.status);
  const r14 = cmp("x(); // a\n", "x(); // b\n", "zz/src.mjs", { readers: [{ file: "tests/leg.mjs", kind: "test", how: "path" }] });
  check(r14.status === "NEEDS-LEG", "cr14 a source file a test reads is NEEDS-LEG -> " + r14.status);
}

/* ---- x: further holes ---- */
{
  const r1 = cmp("a(); // c\rb();\n", "a(); // c\rc();\n", "zz/cr.mjs", none);
  check(r1.status === "DIFFERS", "x1 a lone carriage return ends a JavaScript line comment -> " + r1.status);
  const r2 = cmp("a(); // c b();\n", "a(); // c c();\n", "zz/ls.mjs", none);
  check(r2.status === "DIFFERS", "x2 a line separator ends a JavaScript line comment -> " + r2.status);
  const r3 = cmp("k: a  b\n", "k: a b\n", "zz/s.yml", none);
  check(r3.status === "DIFFERS", "x3 spaces inside a YAML plain scalar are kept -> " + r3.status);
  const r4 = cmp("k: \"a\n  # b\"\n", "k: \"a\n  # c\"\n", "zz/s.yml", none);
  check(r4.status === "UNSURE" || r4.status === "DIFFERS", "x4 a YAML quoted scalar over two lines is not cut at # -> " + r4.status);
  const r5 = cmp("Write-Host a#b\n", "Write-Host a\n", "zz/s.ps1", none);
  check(r5.status === "DIFFERS", "x5 a # inside a PowerShell word is not a comment -> " + r5.status);
  const r6 = cmp("cat <<EOF\n# keep\nEOF\n", "cat <<EOF\n# changed\nEOF\n", "zz/s.sh", none);
  check(r6.status === "DIFFERS", "x6 a here-document's # line is text -> " + r6.status);
  const r7 = cmp("SELECT [a--b] FROM t;\n", "SELECT [a--c] FROM t;\n", "zz/s.sql", none);
  check(r7.status === "DIFFERS", "x7 a bracketed SQL name is text -> " + r7.status);
  const r8 = cmp("x();\n<!-- y();\n", "x();\n<!-- z();\n", "zz/s.js", none);
  check(r8.status === "UNSURE", "x8 an HTML-like comment in script code is UNSURE -> " + r8.status);
  const r9 = cmp("x();\n}\n", "y();\n}\n", "zz/s.mjs", none);
  check(r9.status === "UNSURE", "x9 a closing brace with nothing open is UNSURE -> " + r9.status);
  const r10 = cmp("x(); // a\n", "x(); // b\n", "zz/s.mjs");
  check(r10.status === "UNSURE", "x10 code whose readers were not searched is UNSURE -> " + r10.status);
}

/* ---- u: kinds whose lexer an input defeats read UNSURE, never same; g, d: comments a tool or bundler reads ---- */
{
  const u3 = cmp("echo ${#name}\n", "echo ${#other}\n", "zz/len.sh", none);
  check(u3.status === "UNSURE", "u3 a shell ${#name} changed is never same -> " + u3.status);
  const u4 = cmp("print(f\"{d[\"#a\"]}\")\n", "print(f\"{d[\"#b\"]}\")\n", "zz/f.py", none);
  check(u4.status === "UNSURE", "u4 a Python f-string with nested quotes changed is never same -> " + u4.status);
  const u5 = cmp("Write-Output a `\n# note\nb\n", "Write-Output a `\nb\n", "zz/c.ps1", none);
  check(u5.status === "UNSURE", "u5 a comment line inside a PowerShell continuation removed is never same -> " + u5.status);
  const u6 = cmp("# pin\nKEY=a  b\n", "# pin\nKEY=a b\n", "tools/engine-" + "pin", none);
  check(u6.status === "UNSURE", "u6 a KEY=value file's inner space changed is never same -> " + u6.status);
  const u7 = cmp("# coding: latin-1\nx = 1\n", "x = 1\n", "zz/enc.py", none);
  check(u7.status === "UNSURE", "u7 a Python encoding line removed is never same -> " + u7.status);

  const g1 = cmp("/* Gate-Kind: node */\nrun();\n", "/* note */\nrun();\n", "zz/g1.mjs", none);
  check(g1.status === "DIFFERS", "g1 gate-kind in any case in the leading comments is kept -> " + g1.status);
  const g2 = cmp("/* A gate, gate-kind: node by its header */\nrun();\n", "/* A gate */\nrun();\n", "zz/g2.mjs", none);
  check(g2.status === "DIFFERS", "g2 gate-kind anywhere in a leading comment line is kept -> " + g2.status);
  const g3 = cmp("// GATE-NODE-ARM: --text\nrun();\n", "// note\nrun();\n", "zz/g3.mjs", none);
  check(g3.status === "DIFFERS", "g3 gate-node-arm in any case is kept -> " + g3.status);

  const d1 = cmp("const x = /*#__PURE__*/ make();\n", "const x = /* made */ make();\n", "zz/d1.mjs", none);
  check(d1.status === "DIFFERS", "d1 a #__PURE__ annotation is kept -> " + d1.status);
  const d2 = cmp("import(/* webpackIgnore: true */ u);\n", "import(/* u */ u);\n", "zz/d2.mjs", none);
  check(d2.status === "DIFFERS", "d2 a webpackIgnore directive is kept -> " + d2.status);
  const d3 = cmp("/* v8 ignore next */\nif (a) b();\n", "/* next */\nif (a) b();\n", "zz/d3.mjs", none);
  check(d3.status === "DIFFERS", "d3 a v8 ignore directive is kept -> " + d3.status);
  const d4 = cmp("/* node:coverage ignore next */\nif (a) b();\n", "/* next */\nif (a) b();\n", "zz/d4.mjs", none);
  check(d4.status === "DIFFERS", "d4 a node:coverage directive is kept -> " + d4.status);
}

/* ---- j: JavaScript white space and line ends as ECMAScript reads them; y: YAML never reads same; txt: a .txt ---- */
{
  const BS = String.fromCharCode(92);
  const RE = "/" + BS + "/" + BS + "//";
  const sp = (n) => String.fromCharCode(n);
  const j1 = cmp("const s =" + sp(0xa0) + RE + ".source + \"a\";\n", "const s =" + sp(0xa0) + RE + ".source + \"b\";\n", "zz/j1.mjs", none);
  check(j1.status === "DIFFERS", "j1 a no-break space before a regex is white space -> " + j1.status);
  const j2 = cmp("const s =" + sp(0xfeff) + RE + ".test(\"//\") ? 1 : 2;\n", "const s =" + sp(0xfeff) + RE + ".test(\"//\") ? 3 : 4;\n", "zz/j2.mjs", none);
  check(j2.status === "DIFFERS", "j2 a zero-width no-break space before a regex is white space -> " + j2.status);
  const j3 = cmp("const ok = typeof" + sp(0x2003) + "/[//]/ === \"object\" && [\n  1, 2\n];\n",
    "const ok = typeof" + sp(0x2003) + "/[//]/ === \"string\" && [\n  1, 2\n];\n", "zz/j3.mjs", none);
  check(j3.status === "DIFFERS", "j3 an em space after typeof is white space -> " + j3.status);
  const j4 = cmp("const a = 1;" + sp(0x2603) + "\n", "const a = 1;" + sp(0x2603) + " // x\n", "zz/j4.mjs", none);
  check(j4.status === "UNSURE", "j4 a character above 127 that is neither a name nor a space reads UNSURE -> " + j4.status);
  const j5 = cmp("var x = 1 /*\n*/ --> /*\nconsole.log(\"A\");\n// */\n", "var x = 1 /*\n*/ --> /*\nconsole.log(\"B\");\n// */\n", "zz/j5.cjs", none);
  check(j5.status === "UNSURE" || j5.status === "DIFFERS", "j5 --> after a block comment that spans a line is an HTML-like comment -> " + j5.status);

  const yaml = [
    ["y1 an anchored block scalar", "job:\n  text: &t |\n    one # two\n", "job:\n  text: &t |\n    one # three\n"],
    ["y2 a tagged block scalar", "job:\n  text: !!str |\n    ## Notes\n", "job:\n  text: !!str |\n    ## Other heading\n"],
    ["y3 an indent then chomping indicator", "job:\n  text: |2-\n    one # two\n", "job:\n  text: |2-\n    one # three\n"],
    ["y4 a bare sequence item's block scalar", "job:\n  text:\n    - |\n      one # two\n", "job:\n  text:\n    - |\n      one # three\n"],
  ];
  for (const [label, a, b] of yaml) {
    const r = cmp(a, b, "zz/w.yml", none);
    check(r.status === "UNSURE" || r.status === "DIFFERS", label + " is never same -> " + r.status);
  }

  const t2 = cmp("# a\nsrc/x.js\n", "# b\nsrc/y.js\n", "tools/allow.txt", none);
  check(t2.status === "UNSURE", "txt2 a .txt list nothing names is UNSURE, not a document -> " + t2.status);
}

/* ---- r: the reader search, each case its own repository and range ---- */
const readerScratch = fs.mkdtempSync(path.join(os.tmpdir(), "comment-only-readers-"));
try {
  const hooks = path.join(readerScratch, "no-hooks");
  fs.mkdirSync(hooks, { recursive: true });
  const rangeOf = (name, before, after) => {
    const repo = path.join(readerScratch, name);
    fs.mkdirSync(repo, { recursive: true });
    const g = (...a) => child("git", [...gitConfig(hooks), ...a], { cwd: repo });
    const put = (files) => {
      for (const [rel, text] of Object.entries(files)) {
        fs.mkdirSync(path.dirname(path.join(repo, rel)), { recursive: true });
        fs.writeFileSync(path.join(repo, rel), text);
      }
    };
    g("init", "-q", "-b", "main");
    put(before);
    g("add", "-A");
    g("commit", "-q", "-m", "a");
    put(after);
    g("add", "-A");
    g("commit", "-q", "-m", "b");
    const changed = Object.keys(after).filter((f) => before[f] !== after[f]);
    try {
      const out = {};
      for (const r of CO.compareRevisions(repo, "HEAD~1", "HEAD", changed)) out[r.file] = r.status;
      return out;
    } catch (e) {
      return { error: e.message };
    }
  };
  const IMPORTS = "import fs from \"node:fs\";\nimport path from \"node:path\";\n";
  const changedOnly = (s) => s === "same" || s === "document" ? s + " (a reader missed)" : s;

  const r1 = rangeOf("r1", {
    "src/t1.mjs": IMPORTS + "export const read = (ROOT, n) => fs.readFileSync(`${ROOT}/zz-notes/${n}.md`, \"utf8\");\n",
    "zz-notes/a.md": "# A\nold words\n",
  }, { "zz-notes/a.md": "# A\nnew words\n" });
  check(r1["zz-notes/a.md"] === "UNSURE", "r1 a document an interpolated template path reads is not a document -> " + changedOnly(r1["zz-notes/a.md"]));

  const r2 = rangeOf("r2", {
    "tools/t2.mjs": "import { execFileSync } from \"node:child_process\";\nimport fs from \"node:fs\";\nconst ROOT = process.cwd();\n"
      + "for (const f of execFileSync(\"git\", [\"ls-files\"], { cwd: ROOT, encoding: \"utf8\" }).split(String.fromCharCode(10))) if (f) fs.readFileSync(f, \"utf8\");\n",
    "lib/b.mjs": "// old\nexport const b = 1;\n",
  }, { "lib/b.mjs": "// new\nexport const b = 1;\n" });
  check(r2["lib/b.mjs"] === "UNSURE", "r2 a file a whole-tree scan reads is not same -> " + changedOnly(r2["lib/b.mjs"]));

  const r3 = rangeOf("r3", {
    "src/t3.mjs": IMPORTS + "const FILES = {\n  data: \"lib/c.mjs\",\n};\nexport const text = (ROOT) => fs.readFileSync(path.join(ROOT, FILES.data), \"utf8\");\n",
    "lib/c.mjs": "// old\nexport const c = 1;\n",
  }, { "lib/c.mjs": "// new\nexport const c = 1;\n" });
  check(r3["lib/c.mjs"] === "UNSURE", "r3 a path held in a multi-line object property and read is not same -> " + changedOnly(r3["lib/c.mjs"]));

  const r4 = rangeOf("r4", {
    "src/t4.mjs": "import fs from \"node:fs\";\nimport { fileURLToPath } from \"node:url\";\n// old\nexport const me = fs.readFileSync(fileURLToPath(import.meta.url), \"utf8\");\n",
  }, { "src/t4.mjs": "import fs from \"node:fs\";\nimport { fileURLToPath } from \"node:url\";\n// new\nexport const me = fs.readFileSync(fileURLToPath(import.meta.url), \"utf8\");\n" });
  check(r4["src/t4.mjs"] === "UNSURE", "r4 a file that reads its own text is not same -> " + changedOnly(r4["src/t4.mjs"]));

  const r5 = rangeOf("r5", {
    "src/t5.mjs": "function probe() {\n  // old\n  return 1;\n}\nexport const src = probe.toString();\n",
  }, { "src/t5.mjs": "function probe() {\n  // new\n  return 1;\n}\nexport const src = probe.toString();\n" });
  check(r5["src/t5.mjs"] === "UNSURE", "r5 a file that reads a function's own source is not same -> " + changedOnly(r5["src/t5.mjs"]));

  const r6 = rangeOf("r6", {
    "src/t6.mjs": "import { helper } from \"./t6h.mjs\";\nexport const src = helper.toString();\n",
    "src/t6h.mjs": "export function helper() {\n  // old\n  return 2;\n}\n",
  }, { "src/t6h.mjs": "export function helper() {\n  // new\n  return 2;\n}\n" });
  check(r6["src/t6h.mjs"] === "UNSURE", "r6 a module whose imported function's source is read is not same -> " + changedOnly(r6["src/t6h.mjs"]));

  const r7 = rangeOf("r7", {
    "src/t7.mjs": IMPORTS + "export const all = (ROOT) => fs.readdirSync(path.join(ROOT, \"zz-guide\")).map((f) => fs.readFileSync(path.join(ROOT, \"zz-guide\", f), \"utf8\"));\n",
    "zz-guide/intro.md": "# Intro\nold words\n",
  }, { "zz-guide/intro.md": "# Intro\nnew words\n" });
  check(r7["zz-guide/intro.md"] === "UNSURE", "r7 a document in a folder code lists is not a document -> " + changedOnly(r7["zz-guide/intro.md"]));

  const r8 = rangeOf("r8", {
    "tools/t8.mjs": "import { execFileSync } from \"node:child_process\";\nconst ROOT = process.cwd();\n"
      + "export const untracked = execFileSync(\"git\", [\"ls-files\", \"-o\"], { cwd: ROOT, encoding: \"utf8\" });\n",
    "lib/d.mjs": "// old\nexport const d = 1;\n",
  }, { "lib/d.mjs": "// new\nexport const d = 1;\n" });
  check(r8["lib/d.mjs"] === "same", "r8 control: a listing of untracked names reads no file, so a reworded comment stays same -> " + r8["lib/d.mjs"]);
  const missed = (s) => s === "same" || s === "document" || s === undefined;
  const PKG = "{\"scripts\":{\"test\":\"node tests/t.mjs\"}}\n";
  const r9 = rangeOf("r9", {
    "package.json": PKG,
    "tests/t.mjs": "import fs from \"node:fs\";\nfor (const n of [\"a\"]) {\n  const t = fs.readFileSync(\"src/\" + n + \".mjs\", \"utf8\");\n  console.log(t.includes(\"KEEP\"));\n}\n",
    "src/a.mjs": "// KEEP\nexport const a = 1;\n",
  }, { "src/a.mjs": "// gone\nexport const a = 1;\n" });
  check(!missed(r9["src/a.mjs"]), "r9 a path built by concatenation and read is not same -> " + changedOnly(r9["src/a.mjs"]));

  const r10 = rangeOf("r10", {
    "package.json": PKG,
    "tests/t.mjs": IMPORTS + "const dir = path.join(process.cwd(), \"src\");\nlet all = \"\";\nfor (const f of fs.readdirSync(dir)) all += fs.readFileSync(path.join(dir, f), \"utf8\");\nconsole.log(all.includes(\"KEEP\"));\n",
    "src/a.mjs": "// KEEP\nexport const a = 1;\n",
  }, { "src/a.mjs": "// gone\nexport const a = 1;\n" });
  check(!missed(r10["src/a.mjs"]), "r10 a folder held in a constant and listed is read -> " + changedOnly(r10["src/a.mjs"]));

  const FN_A = "export function f() {\n  // KEEP\n  return 1;\n}\n";
  const FN_B = "export function f() {\n  // gone\n  return 1;\n}\n";
  const r11 = rangeOf("r11", {
    "package.json": PKG,
    "tests/t.mjs": "import { f } from \"../src/a.mjs\";\nconsole.log(String(f).includes(\"KEEP\"));\n",
    "src/a.mjs": FN_A,
  }, { "src/a.mjs": FN_B });
  check(!missed(r11["src/a.mjs"]), "r11 String() of an imported function reads its module -> " + changedOnly(r11["src/a.mjs"]));

  const r12 = rangeOf("r12", {
    "package.json": PKG,
    "tests/t.mjs": "import { f } from \"../src/a.mjs\";\nconsole.log(`${f}`.includes(\"KEEP\"));\n",
    "src/a.mjs": FN_A,
  }, { "src/a.mjs": FN_B });
  check(!missed(r12["src/a.mjs"]), "r12 a template of an imported function reads its module -> " + changedOnly(r12["src/a.mjs"]));

  const r13 = rangeOf("r13", {
    "tools/h.mjs": "// Usage: h.mjs prints this line\nimport fs from \"node:fs\";\nconsole.log(fs.readFileSync(process.argv[1], \"utf8\").split(String.fromCharCode(10))[0]);\n",
  }, { "tools/h.mjs": "// Usage: h.mjs\nimport fs from \"node:fs\";\nconsole.log(fs.readFileSync(process.argv[1], \"utf8\").split(String.fromCharCode(10))[0]);\n" });
  check(!missed(r13["tools/h.mjs"]), "r13 a file that reads itself through process.argv[1] is not same -> " + changedOnly(r13["tools/h.mjs"]));

  const r14 = rangeOf("r14", {
    "package.json": PKG,
    "tests/t.mjs": "import { f } from \"../src/a.mjs\";\ntry { f(); } catch (e) { console.log(e.st" + "ack.split(\"a.mjs:\")[1].split(\":\")[0]); }\n",
    "src/a.mjs": "// one\nexport function f() { throw new Error(\"x\"); }\n",
  }, { "src/a.mjs": "export function f() { throw new Error(\"x\"); }\n" });
  check(!missed(r14["src/a.mjs"]), "r14 a removed comment line under a leg that reads stack line numbers is not same -> " + changedOnly(r14["src/a.mjs"]));

  const r15 = rangeOf("r15", {
    "package.json": "{\"name\":\"x\",\"build\":{\"nsis\":{\"license\":\"docs/licence.md\"}}}\n",
    "docs/licence.md": "# Licence\nold words\n",
  }, { "docs/licence.md": "# Licence\nnew words\n" });
  check(!missed(r15["docs/licence.md"]), "r15 a document only JSON names is not a document -> " + changedOnly(r15["docs/licence.md"]));
} finally {
  dropScratch(readerScratch, "comment-only");
}

/* ---- the command line over a scratch repository ---- */
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "comment-only-leg-"));
try {
  const repo = path.join(scratch, "repo");
  const hooks = path.join(scratch, "no-hooks");
  fs.mkdirSync(repo, { recursive: true });
  fs.mkdirSync(hooks, { recursive: true });
  const g = (...a) => child("git", [...gitConfig(hooks), ...a], { cwd: repo });
  g("init", "-q", "-b", "main");
  const put = (rel, body) => { const abs = path.join(repo, rel); fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.writeFileSync(abs, body); };

  const v1 = {
    "package.json": "{ \"scripts\": { \"test\": \"node tests/reader-leg.mjs\" } }\n",
    "same-reword.mjs": "// old comment\nconst x = 1;\n",
    "same-removed.mjs": "// removed line\nconst y = 2;\n",
    "diff-string.mjs": "const s = \"alpha\"; // note\n",
    "diff-regex.mjs": "const r = /foo\\/bar/;\n",
    "diff-token.mjs": "const a = 1;/* c */const b = 2;\n",
    "notes.md": "# Old doc\n",
    "unlisted.mjs": "const u = 1;\n",
    "old-name.mjs": "const r = 1;\n",
    "tools/list.txt": "first\n",
    "tools/reader.mjs": "import fs from \"node:fs\";\nimport path from \"node:path\";\nconst t = fs.readFileSync(path.join(\"tools\", \"list.txt\"), \"utf8\");\nvoid t;\n",
    "src/read-me.mjs": "// a note\nexport const v = 1;\n",
    "tests/reader-leg.mjs": "import fs from \"node:fs\";\nimport path from \"node:path\";\nconst t = fs.readFileSync(path.join(\"src\", \"read-me.mjs\"), \"utf8\");\nvoid t;\n",
    "tools/gen.mjs": "import fs from \"node:fs\";\nimport path from \"node:path\";\nconst OUT = path.join(\"ui\", \"out.js\");\nfs.writeFileSync(OUT, \"x();\\n\");\n",
    "ui/out.js": "// made by the tool\nx();\n",
    "hook.sh": "#!/bin/sh\necho hi\n",
  };
  for (const [f, body] of Object.entries(v1)) put(f, body);
  put("bad.mjs", Buffer.from([0x2f, 0x2f, 0x20, 0xff, 0x0a, 0x78, 0x28, 0x29, 0x3b, 0x0a]));
  g("add", "-A");
  /* a symbolic link is a blob of its target's path; written to the index, so no link is made on disk */
  const link = (target) => {
    const h = child("git", ["hash-object", "-w", "--stdin"], { cwd: repo, input: target }).stdout.trim();
    g("update-index", "--add", "--cacheinfo", "120000," + h + ",doc-link.md");
  };
  link("notes.md");
  g("commit", "-q", "-m", "v1");
  const rev1 = g("rev-parse", "HEAD").stdout.trim();

  const v2 = {
    "same-reword.mjs": "// new comment\nconst x = 1;\n",
    "same-removed.mjs": "const y = 2;\n",
    "diff-string.mjs": "const s = \"beta\"; // note\n",
    "diff-regex.mjs": "const r = /foo\\/baz/;\n",
    "diff-token.mjs": "const a = 1;/* c */const b = 9;\n",
    "notes.md": "# New doc\n",
    "unlisted.mjs": "const u = 2;\n",
    "tools/list.txt": "second\n",
    "src/read-me.mjs": "// a reworded note\nexport const v = 1;\n",
    "ui/out.js": "// made by the tool, reworded\nx();\n",
    "added.mjs": "const n = 1;\n",
  };
  for (const [f, body] of Object.entries(v2)) put(f, body);
  put("bad.mjs", Buffer.from([0x2f, 0x2f, 0x20, 0xfe, 0x0a, 0x78, 0x28, 0x29, 0x3b, 0x0a]));
  g("mv", "old-name.mjs", "new-name.mjs");
  g("add", "-A");
  g("update-index", "--chmod=+x", "hook.sh");
  link("other.md");
  g("commit", "-q", "-m", "v2");
  const rev2 = g("rev-parse", "HEAD").stdout.trim();

  const runCli = (list) => child(process.execPath, [TOOL, rev1, rev2, "--repo", repo, ...list]);
  const statusOf = (out, f) => {
    const m = new RegExp("^" + f.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&") + "\\s+(\\S+)", "m").exec(out);
    return m ? m[1] : "none";
  };
  const allChanged = ["same-reword.mjs", "same-removed.mjs", "diff-string.mjs", "diff-regex.mjs", "diff-token.mjs", "notes.md",
    "unlisted.mjs", "tools/list.txt", "src/read-me.mjs", "ui/out.js", "added.mjs", "bad.mjs", "old-name.mjs", "new-name.mjs", "hook.sh", "doc-link.md"];

  const green = runCli(["same-reword.mjs", "same-removed.mjs", "notes.md", "src/read-me.mjs"]);
  const greenFiles = ["same-reword.mjs", "same-removed.mjs", "notes.md", "src/read-me.mjs"];
  /* the green run lists only some files, so the rest are OFF-LIST; its own files are what it judges */
  check(statusOf(green.stdout, "same-reword.mjs") === "same" && statusOf(green.stdout, "same-removed.mjs") === "same"
    && statusOf(green.stdout, "notes.md") === "document", "cli same and document on comment and document edits");
  check(statusOf(green.stdout, "src/read-me.mjs") === "NEEDS-LEG" && /legs: tests\/reader-leg\.mjs/.test(green.stdout)
    && /legs to run \(1\): tests\/reader-leg\.mjs/.test(green.stdout),
    "nl1 a source file a leg reads as text is NEEDS-LEG and its leg is printed -> " + statusOf(green.stdout, "src/read-me.mjs"));
  void greenFiles;

  const all = runCli(allChanged);
  process.stdout.write("cli run over every changed file:\n" + all.stdout.trim().split(/\r?\n/).map((l) => "  | " + l).join("\n") + "\n");
  check(all.status === 1, "cli exits 1 when any file differs, is missing or is unsure");
  for (const f of ["diff-string.mjs", "diff-regex.mjs", "diff-token.mjs"]) check(statusOf(all.stdout, f) === "DIFFERS", "cli DIFFERS: " + f);
  check(statusOf(all.stdout, "added.mjs") === "MISSING", "h1a a path added in the range is MISSING -> " + statusOf(all.stdout, "added.mjs"));
  check(statusOf(all.stdout, "old-name.mjs") === "MISSING" && statusOf(all.stdout, "new-name.mjs") === "MISSING",
    "x11 both paths of a rename are MISSING -> " + statusOf(all.stdout, "old-name.mjs") + " " + statusOf(all.stdout, "new-name.mjs"));
  check(statusOf(all.stdout, "tools/list.txt") === "UNSURE", "h3f a .txt a tool reads, with no leg to run, is UNSURE -> " + statusOf(all.stdout, "tools/list.txt"));
  check(statusOf(all.stdout, "ui/out.js") === "DIFFERS", "cr15 a file a tool in tools/ writes is compared whole -> " + statusOf(all.stdout, "ui/out.js"));
  check(statusOf(all.stdout, "hook.sh") === "DIFFERS", "x12 a file mode change is DIFFERS -> " + statusOf(all.stdout, "hook.sh"));
  check(statusOf(all.stdout, "bad.mjs") === "UNSURE", "x13 bytes that are not UTF-8 are UNSURE -> " + statusOf(all.stdout, "bad.mjs"));
  check(statusOf(all.stdout, "doc-link.md") === "DIFFERS", "x14 a symbolic link retargeted is DIFFERS, even named as a document -> " + statusOf(all.stdout, "doc-link.md"));

  const ghost = runCli(["same-reword.mjs", "ghost.mjs"]);
  check(ghost.status === 1 && statusOf(ghost.stdout, "ghost.mjs") === "MISSING", "h1b a listed path absent at both sides is MISSING and fails -> "
    + statusOf(ghost.stdout, "ghost.mjs") + ", exit " + ghost.status);
  const off = runCli(allChanged.filter((f) => f !== "unlisted.mjs"));
  check(off.status === 1 && statusOf(off.stdout, "unlisted.mjs") === "OFF-LIST", "h2 a file changed in the range but not listed is OFF-LIST and fails -> "
    + statusOf(off.stdout, "unlisted.mjs"));
  const ex = runCli(["--all", "--except", "unlisted.mjs"]);
  check(statusOf(ex.stdout, "unlisted.mjs") === "EXCEPTED" && /EXCEPTED 1/.test(ex.stdout), "cli --except prints the path as EXCEPTED and counts it");
  check(/^comment-only: same \d+, document \d+, NEEDS-LEG \d+, DIFFERS \d+, MISSING \d+, UNSURE \d+, OFF-LIST \d+, EXCEPTED \d+$/m.test(ex.stdout),
    "cli prints one count line");
  const att = runCli(["same-reword.mjs", "--attribution"]), plain = runCli(["same-reword.mjs"]);
  check(/^attribution: \d+ line\(s\) in \d+ file\(s\) at /m.test(att.stdout) && /^attribution form: .*: \d+ line\(s\) in \d+ file\(s\)$/m.test(att.stdout) && att.status === plain.status && !/^attribution:/m.test(plain.stdout),
    "at1 --attribution prints the publish scan's count over the tree at the second revision, and changes neither the other lines nor the exit code");
  check(CO.attributionHits(repo, rev2, ["same-reword.mjs", "ghost.mjs"]).every((h) => h.file === "same-reword.mjs"), "at2 a path absent at the second revision is not scanned");
} finally {
  dropScratch(scratch, "comment-only");
}

process.stdout.write("comment-only: " + passed + " passed, " + failed + " failed\n");
process.exit(failed ? 1 : 0);
