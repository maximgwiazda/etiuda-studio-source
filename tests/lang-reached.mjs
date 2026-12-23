/* EVERY PAIR IN THE TABLE IS ONE SOMETHING SAYS (board 858, H8).
 *
 *     node tests/lang-reached.mjs
 *
 * tests/polish.mjs 5a holds one direction: every literal ui/app.js hands to T() or C() is a pair of
 * ui/lang.js. Nothing held the other. A pair whose English nothing says any more stays in the table
 * for ever, translated, counted and read by nobody; "Appearance" was one
 * and was found by hand. And polish.mjs opens a window, so it runs only behind the window wall,
 * while this question needs no window: it is a reading of source text, and it runs in the node
 * chain.
 *
 * THE READING. Every English key of the PL table is looked for as a string literal anywhere under
 * ui/, src/ and shell/ (.js, .mjs, .cjs, .html), ui/lang.js included outside its own three tables.
 * Literals are read by tests/source-text.mjs's scanner, which skips comments and regex literals, so a key
 * kept only in a comment is not a key said (unlike a naive text leg that reads comments). Each
 * file first goes through withoutComments by its name, because the scanner reads JavaScript and an
 * .html file's <!-- --> comments are text to it (otherwise a pair named
 * only inside an HTML comment would read as said).
 * Adjacent literals joined by `+` are one literal, as the parser joins them; a `${...}` or a
 * non-literal operand of `+` is a hole, and a key the holes can fill counts as said by a pattern.
 * That second form is generous on purpose (", English" after a hole says "Title, English" and any
 * other key ending so), so this leg errs towards calling a pair said, and what it lists is
 * certainly said by no literal at all. The same method as the engine's i18n-scan whole-literal
 * reading.
 *
 *   lr1  every PL key is said, whole or by a pattern, save those named in KNOWN_UNSAID, exactly
 *   lr2  every PL_FEW key is a PL key, so no few form belongs to a plural the table lacks
 *   lr3  no key is written twice in PL (an object literal keeps the second silently), save KNOWN_TWICE
 *   lr4  CONTROLS, on invented text: a pair nothing says is listed; a pair said only in a comment,
 *        line, block or an .html file's <!-- -->, is listed; a pair said in a string or a page's
 *        live attribute is not; a key built as `x + ", tail"` is said by a pattern; a pair said
 *        only inside a regex literal is listed
 *   lr5  every literal key T() names is a PL key; lr5b every literal frame the node half refuses or notes with, and every
 *        form C() names, is too; lr5c their controls
 *   lr6  the keys a rename merged into one (Reply, Replies, {N} replies, New reply, Edit reply, Text) are one pair each
 *   lr7  no PL key or Polish value says card, intent, kart- or intencj- outside OLD_WORD_ALLOWLIST; lr8 the same of the
 *        sign-in page's words, the notifications' words and the page's static markup
 *   lr9  no table string, prose literal (one with a space) under ui/, src/ and shell/, licence text or doc says the relay's name in
 *        either language (the stems relay and przekaźni) outside RELAY_ALLOWED; lr9c its controls
 *
 * KNOWN_UNSAID and KNOWN_TWICE are ratchets, compared for equality: a new orphan reddens lr1, and so does removing
 * one from the table without removing it here. The one entry of each belongs to ui/lang.js to take out.
 *
 * Node only, no window. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { scanJs as scan, jsWithoutComments as blankComments, withoutComments, HOLE } from "./source-text.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");

/* Keys in ui/lang.js that no screen says yet, each named here until one does. */
const KNOWN_UNSAID = [
  "A name and a role. It is kept in the team file and shown to every team member.",
];
const KNOWN_TWICE = [];

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}

/** The text of `const <name> = { ... }` in ui/lang.js, comments blanked, or null. */
function tableOf(langSrc, name) {
  const a = langSrc.indexOf("const " + name + " = {");
  if (a < 0) return null;
  const b = langSrc.indexOf("\n  };", a);
  return { at: a, end: b, text: blankComments(langSrc.slice(a, b)) };
}

/** The keys of a table block: a double-quoted string followed by a colon. */
function keysOf(block) {
  const keys = [];
  scan(block, {
    literal(text, a, b) { if (/^\s*:/.test(block.slice(b, b + 8))) keys.push(text); },
  });
  return keys;
}

/** Every string literal of a file, `+` chains joined, as { whole: [...], patterns: [...] }. */
function literals(src) {
  const whole = [], patterns = [];
  /* `plus` is a `+` seen since the last operand. A literal after it continues the chain, or, with
     no chain open, starts one with a hole (a non-literal stood before the plus); a non-literal
     operand after it puts a hole at the chain's end. Anything else closes the chain. */
  let chain = null, plus = false;
  const flush = () => { if (chain !== null) (chain.indexOf(HOLE) > -1 ? patterns : whole).push(chain); chain = null; };
  scan(src, {
    literal(s) {
      if (chain !== null && plus) chain += s;
      else { flush(); chain = (plus ? HOLE : "") + s; }
      plus = false;
    },
    operator(op) {
      if (op === "+") { plus = true; return; }
      if (plus && chain !== null && (op === "v" || op === "(")) { chain += HOLE; plus = false; return; }
      flush(); plus = false;
    },
  });
  flush();
  return { whole, patterns };
}

/** Whether a pattern (holes as NUL) can be filled to give `key`. */
function fills(pattern, key) {
  const parts = pattern.split(HOLE);
  if (parts.join("").replace(/\s+/g, "").length < 3) return false;
  let at = 0;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (i === 0) { if (!key.startsWith(p)) return false; at = p.length; continue; }
    if (i === parts.length - 1) return p === "" || (key.length - p.length >= at && key.endsWith(p));
    const q = key.indexOf(p, at); if (q < 0) return false; at = q + p.length;
  }
  return true;
}

/** The question itself, over ui/lang.js's text and the other files, each a [name, text] pair: the name
    says how its comments are taken out (an .html file's own, its styles' and its scripts'). */
export function reach(langSrc, files) {
  const PL = tableOf(langSrc, "PL");
  const keys = PL ? keysOf(PL.text) : [];
  let rest = langSrc;
  for (const name of ["NO_TWIN", "PL_FEW", "PL"]) {
    const t = tableOf(rest, name);
    if (t) rest = rest.slice(0, t.at) + rest.slice(t.end);
  }
  const whole = new Set(), patterns = [];
  for (const [name, text] of files.concat([["lang.js", rest]])) {
    const r = literals(withoutComments(text, name));
    r.whole.forEach(s => whole.add(s));
    r.patterns.forEach(p => patterns.push(p));
  }
  const byPattern = [], unsaid = [];
  for (const k of new Set(keys)) {
    if (whole.has(k)) continue;
    if (patterns.some(p => fills(p, k))) byPattern.push(k); else unsaid.push(k);
  }
  const few = tableOf(langSrc, "PL_FEW");
  return { keys, whole, patterns, byPattern, unsaid, fewKeys: few ? keysOf(few.text) : null };
}

function sourceFiles() {
  const out = [];
  const walk = d => {
    for (const f of fs.readdirSync(path.join(ROOT, d)).sort()) {
      const rel = d + "/" + f, st = fs.statSync(path.join(ROOT, rel));
      if (st.isDirectory()) walk(rel);
      else if (/[.](m?js|cjs|html)$/.test(f) && rel !== "ui/lang.js") out.push(rel);
    }
  };
  ["ui", "src", "shell"].forEach(walk);
  return out;
}

/* Context suffixes and substitution slots are table syntax. The exceptions name a tab or
   the on-disk field and export filename (survivors.tsv). */
const OLD_WORD_ALLOWLIST = new Set([
  "That catalog is already open in another tab.",
  "Open the Maintenance tab: readings about this computer, and its recovery tools",
  "Next tab",
  "Switch to the next tab, round to the first after the last",
  "Previous tab",
  "Switch to the previous tab, round to the last after the first",
  "Close tab",
  "Close the tab in front",
  "Studio's settings, caches, open tabs, waiting imports and local history are removed. Catalog folders are kept and found again in Catalogs.",
  "{TAB} still has the previous text",
  "Restores every setting to its default and clears open catalog tabs, keyboard shortcuts and the tour.",
  /* the tour's words for a tab, which Polish calls a karta */
  "Every catalog this Studio holds, with the state of its draft and its findings. Click <b>Open</b> beside {NAME}, the practice catalog: it opens in a tab of its own.",
  "The language, the look, keyboard shortcuts, notifications, teams and licence. It opens in a tab of its own. Click <b>Settings</b>.",
  "The next steps are about this catalog. Click its tab to carry on.",
  "Open the Administration tab: the licence, its teams and its seats",
  "{PERSON} loses access to this tab at once. Their teams and work are unchanged.",
  "You lose access to this tab at once. Your teams and work are unchanged.",
  "intents.{K} length {A} != intents.{PRIMARY} length {N} (engine pads, but alignment is positional - check for a slipped row)",
  "scenario instrumentals declared in intents.csv that no row names: {N} ({LIST}{MORE})",
  /* a category's icons, named for what they draw: a payment card, an identity card, a sticky note, none of them a reply */
  "Identity card ##icon",
  "Payment card ##icon",
  "Sticky note ##icon",
]);
/* Each sign-in message describes the browser tab that shows the result (survivors.tsv). */
const SIGNIN_TAB_ALLOWLIST = new Set([
  "pl.seat", "pl.noseat", "pl.back", "pl.appfail", "pl.org", "pl.cancelled", "pl.earlier",
]);

const REPLY_PAIRS = {
  Reply: "Odpowiedź",
  Replies: "Odpowiedzi",
  "{N} replies": "{N} odpowiedzi",
  "New reply": "Nowa odpowiedź",
  "Edit reply": "Edytuj odpowiedź",
  Text: "Treść",
};

function translatedCalls(files) {
  const calls = [];
  for (const [file, contents] of files) {
    const source = withoutComments(contents, file);
    scan(source, {
      literal(key, start, end, holes) {
        if (!holes && /\b[tT]\(\s*$/.test(source.slice(Math.max(0, start - 60), start))
            && /^\s*[,)]/.test(source.slice(end))) calls.push([file, key]);
      },
    });
  }
  return calls;
}

/* The node half's frames: the first argument of refuse(), refusalOf(), noteOf() and noted() where it is literals
   alone, joined by `+`. The page says each through T(), so a renamed key left at its call site paints English. */
function nodeFrames(files) {
  const out = [];
  const CALL = /(?<![\w$.])(?:refuse|refusalOf|noteOf|noted)\s*\(/g;
  const quoted = (src, i) => {
    const q = src[i]; let v = "", j = i + 1;
    for (; j < src.length && src[j] !== q; j++) {
      if (src[j] === "\\") { v += JSON.parse('"' + (src[j + 1] === "'" ? "'" : src.slice(j, j + 2)) + '"'); j++; } else v += src[j];
    }
    return [v, j + 1];
  };
  for (const [file, contents] of files) {
    const src = withoutComments(contents, file);
    for (let m; (m = CALL.exec(src));) {
      let i = m.index + m[0].length, v = null;
      for (;;) {
        while (/\s/.test(src[i])) i++;
        if (src[i] !== '"' && src[i] !== "'") break;
        const [s, j] = quoted(src, i); v = (v || "") + s; i = j;
        while (/\s/.test(src[i])) i++;
        if (src[i] !== "+") break;
        i++;
      }
      if (v !== null && (src[i] === "," || src[i] === ")")) out.push([file, v]);
    }
  }
  return out;
}

/* C(n, "{N} reply", "{N} replies"): both forms are keys of PL. */
function countedKeys(files) {
  const out = [];
  const CALL = /(?<![\w$.])C\(\s*[^,()]+(?:\([^()]*\))?[^,()]*,\s*"((?:[^"\\]|\\.)*)"\s*,\s*"((?:[^"\\]|\\.)*)"\s*\)/g;
  for (const [file, contents] of files) {
    const src = withoutComments(contents, file);
    for (let m; (m = CALL.exec(src));) out.push([file, JSON.parse('"' + m[1] + '"')], [file, JSON.parse('"' + m[2] + '"')]);
  }
  return out;
}

/* THE RELAY'S NAME IS CODE, NEVER SHOWN (lr9). What a person, an IT department or a reader of the docs sees carries neither stem: every
   string of the two language tables, every prose literal (one with a space) of the sources, the licences and the docs. A one-word
   token, a path, a channel name and a URL are code and pass; comments and regular expressions are never read. The English refusals
   and log lines are prose too. */
const RELAY_STEM = /relay|przeka[zź]ni/i;
/* Prose literals that still carry a stem, each with its reason; a line that matches nothing is stale and fails lr9. */
const RELAY_ALLOWED = new Map([
  ["<div class=\"si-sh\" data-relay-seat><h3>", "an attribute name in markup, never shown"],
]);
const proseOf = s => /\s/.test(s.trim());

/** Every [where, text] of the relay's name in what is shown: `langSrc` is ui/lang.js; `files` [name, text] sources; `texts` [name, text]
    plain text files (the licences, the docs). The allowed literals come back apart, as { hits, allowed }. */
export function relayWords(langSrc, files, texts, allowed) {
  const hits = [], seenAllowed = new Set();
  const take = (where, s) => {
    if (!RELAY_STEM.test(s)) return;
    if (allowed.has(s)) seenAllowed.add(s); else hits.push([where, s.length > 120 ? s.slice(0, 120) + "..." : s]);
  };
  for (const name of ["PL", "PL_FEW"]) {
    const t = tableOf(langSrc, name);
    if (t) scan(t.text, { literal(s) { if (RELAY_STEM.test(s)) hits.push(["ui/lang.js " + name, s.length > 120 ? s.slice(0, 120) + "..." : s]); } });
  }
  let rest = langSrc;
  for (const name of ["NO_TWIN", "PL_FEW", "PL"]) {
    const t = tableOf(rest, name);
    if (t) rest = rest.slice(0, t.at) + rest.slice(t.end);
  }
  for (const [name, text] of files.concat([["ui/lang.js", rest]])) {
    const src = withoutComments(text, name);
    scan(src, { literal(s) { if (proseOf(s)) take(name, s); } });
    if (/[.]html?$/i.test(name)) {
      const markup = src.replace(/<(style|script)\b[^>]*>[^]*?<\/\1>/gi, "");
      for (const m of markup.matchAll(/>([^<>]+)</g)) if (proseOf(m[1])) take(name, m[1]);
    }
  }
  for (const [name, text] of texts) if (RELAY_STEM.test(text)) hits.push([name, text.split(/\r?\n/).filter(l => RELAY_STEM.test(l)).join(" / ").slice(0, 120)]);
  return { hits, stale: [...allowed.keys()].filter(k => !seenAllowed.has(k)) };
}

function textFiles() {
  const out = [], add = rel => { try { out.push([rel, fs.readFileSync(path.join(ROOT, rel), "utf8")]); } catch { /* absent */ } };
  ["packaging/license_en.txt", "packaging/license_pl.txt", "LICENSE", "README.md"].forEach(add);
  const walk = d => {
    let names = []; try { names = fs.readdirSync(path.join(ROOT, d)).sort(); } catch { return; }
    for (const f of names) {
      const rel = d + "/" + f;
      if (fs.statSync(path.join(ROOT, rel)).isDirectory()) walk(rel); else if (/[.]md$/i.test(f)) add(rel);
    }
  };
  walk("docs");
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const langSrc = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  const names = sourceFiles();
  const files = names.map(f => [f, fs.readFileSync(path.join(ROOT, f), "utf8")]);
  const r = reach(langSrc, files);
  const distinct = new Set(r.keys);
  const unsaid = r.unsaid.slice().sort(), known = KNOWN_UNSAID.slice().sort();
  check(distinct.size > 900 && JSON.stringify(unsaid) === JSON.stringify(known),
    "lr1 of the " + distinct.size + " English keys of ui/lang.js's PL table, " + (distinct.size - r.byPattern.length - unsaid.length)
    + " are a whole literal and " + r.byPattern.length + " a pattern in " + names.length + " files of ui/, src/ and shell/;"
    + " unsaid " + JSON.stringify(unsaid) + ", known " + JSON.stringify(known)
    + (unsaid.length > known.length ? " (a pair nothing says: take it out of the table)" : "")
    + (unsaid.length < known.length ? " (a known one is said again or gone: take it off KNOWN_UNSAID)" : ""));
  const plSet = new Set(r.keys);
  const strayFew = (r.fewKeys || []).filter(k => !plSet.has(k));
  check(r.fewKeys && r.fewKeys.length > 5 && strayFew.length === 0,
    "lr2 every one of the " + (r.fewKeys ? r.fewKeys.length : 0) + " PL_FEW keys is a PL key"
    + (strayFew.length ? ": not " + JSON.stringify(strayFew) : ""));
  const seen = new Map(); r.keys.forEach(k => seen.set(k, (seen.get(k) || 0) + 1));
  const twice = [...seen].filter(([, n]) => n > 1).map(([k]) => k).sort();
  check(JSON.stringify(twice) === JSON.stringify(KNOWN_TWICE.slice().sort()),
    "lr3 the keys written twice in PL are " + JSON.stringify(twice) + ", known " + JSON.stringify(KNOWN_TWICE));

  const missing = translatedCalls([...files, ["ui/lang.js", langSrc]]).filter(([, key]) => !plSet.has(key));
  check(missing.length === 0, "lr5 literal t()/T() keys missing from PL: " + JSON.stringify(missing));
  const nodeHalf = files.filter(([f]) => /^src\/[^/]+\.mjs$/.test(f) || f === "shell/main.js");
  const frames = nodeFrames(nodeHalf), counted = countedKeys(files.filter(([f]) => /^ui\/[^/]+\.js$/.test(f)));
  const lostFrames = frames.filter(([, key]) => !plSet.has(key)), lostCounted = counted.filter(([, key]) => !plSet.has(key));
  check(frames.length > 200 && counted.length > 150 && lostFrames.length === 0 && lostCounted.length === 0,
    "lr5b the " + frames.length + " literal frames of refuse(), refusalOf(), noteOf() and noted() in src/ and shell/main.js, and the "
    + counted.length + " forms C() names under ui/, are keys of PL; missing: " + JSON.stringify(lostFrames.concat(lostCounted)));

  const table = name => runInNewContext(tableOf(langSrc, name).text + "\n};\n" + name);
  const plain = table("PL"), few = table("PL_FEW");
  const collisions = Object.entries(REPLY_PAIRS).filter(([key, value]) => seen.get(key) !== 1 || plain[key] !== value);
  check(!collisions.length && r.fewKeys.filter(k => k === "{N} replies").length === 1 && few["{N} replies"] === "{N} odpowiedzi",
    "lr6 reply keys merge into one pair each and retain the Polish few form: " + JSON.stringify(collisions.map(([key]) => key)));

  const shown = word => word.replace(/ ##[a-z]+$/, "").replace(/\{[A-Z_]+\}/g, "");
  const oldWord = /(?<![\p{L}\p{N}_])(?:cards?|intents?)\b|(?<!\p{L})(?:kart|karcie|intencj)\p{L}*/iu;
  const oldWords = new Set([...Object.entries(plain), ...Object.entries(few)]
    .filter(([key, value]) => [key, value].some(word => oldWord.test(shown(word))))
    .map(([key]) => key));
  const unlisted = [...oldWords].filter(key => !OLD_WORD_ALLOWLIST.has(key));
  const unused = [...OLD_WORD_ALLOWLIST].filter(key => !oldWords.has(key));
  check(!unlisted.length && !unused.length, "lr7 shown table words outside the allowlist: " + unlisted.length
    + (unlisted.length && unlisted.length <= 20 ? " " + JSON.stringify(unlisted) : "")
    + "; unused exceptions: " + JSON.stringify(unused));

  const source = new Map(files);
  const signIn = runInNewContext("(" + source.get("shell/main.js").match(/^const SIGNIN_PAGE_WORDS = (\{[^]*?^\});/m)[1] + ")");
  const waiting = runInNewContext(source.get("src/waiting.mjs").match(/^export const WAITING_WORDS = (Object\.freeze\(\{[^]*?^\}\));/m)[1]);
  const wordKeys = rows => Object.entries(rows).flatMap(([lang, entries]) => Object.entries(entries)
    .filter(([, value]) => [value].flat().some(word => oldWord.test(shown(word))))
    .map(([key]) => lang + "." + key));
  const signInKeys = wordKeys(signIn), waitingKeys = wordKeys(waiting);
  const markup = withoutComments(source.get("ui/index.html"), "ui/index.html")
    .replace(/<(style|script)\b[^>]*>[^]*?<\/\1>/gi, "");
  const markupWords = [...markup.matchAll(/>([^<>]+)<|\b(?:aria-label|title|placeholder)="([^"]*)"/g)]
    .map(m => m[1] || m[2] || "").filter(word => oldWord.test(shown(word)));
  check(signInKeys.length === SIGNIN_TAB_ALLOWLIST.size && signInKeys.every(key => SIGNIN_TAB_ALLOWLIST.has(key))
    && waitingKeys.length === 0 && markupWords.length === 0,
  "lr8 native sign-in and notification copy and static markup: " + JSON.stringify({ signInKeys, waitingKeys, markupWords }));


  const texts = textFiles();
  const said9 = relayWords(langSrc, files, texts, RELAY_ALLOWED);
  check(said9.hits.length === 0 && said9.stale.length === 0 && texts.length >= 4,
    "lr9 neither stem of the relay's name is in a table string, a prose literal of the " + names.length + " sources, the " + texts.length
    + " licence and doc texts: " + said9.hits.length + " found" + (said9.hits.length ? " " + JSON.stringify(said9.hits.slice(0, 12)) : "")
    + "; the " + RELAY_ALLOWED.size + " allowed each match (stale: " + JSON.stringify(said9.stale) + ")");
  /* lr9c, the controls, on invented text. */
  const T0 = 'const PL = {\n    "Zorbit relay": "a",\n    "Zorbit tail": "przekaźnik",\n    "Zorbit plain": "b",\n  };\n  const PL_FEW = {\n  };\n';
  const c9 = relayWords(T0, [
    ["a.js", 'say("the relay waits"); say("relay"); say("etiuda-relay-grant"); say("https://etiuda.dev/relay/v1"); const r = /the relay waits/; // say("the relay is here")\n/* say("a relay here") */ say("Przekaźnika brak");'],
    ["b.js", 'say("a relay team id is invented"); say("stale entry");'],
    ["c.html", '<!-- the relay here --><p>Zorbit relay shown</p><b title="x">ok</b>\n<script>say("Zorbit a relay in a page script");</script>'],
  ], [["t.txt", "through our relay\nfine\n"], ["u.txt", "fine\n"]], new Map([["a relay team id is invented", "a control"], ["never said anywhere", "a control"]]));
  const got9 = c9.hits.map(([w, s]) => w + ":" + s).sort();
  check(JSON.stringify(got9) === JSON.stringify(["a.js:the relay waits", "a.js:Przekaźnika brak", "c.html:Zorbit a relay in a page script", "c.html:Zorbit relay shown",
          "t.txt:through our relay", "ui/lang.js PL:Zorbit relay", "ui/lang.js PL:przekaźnik"].sort())
        && JSON.stringify(c9.stale) === JSON.stringify(["never said anywhere"]),
    "lr9c CONTROLS: a table key or value, a prose literal in a script or a page's text, and a licence line are listed; a one-word token, a path, a URL,"
    + " a comment and a regular expression are not; an allowed literal is let through and an allowance that matches nothing is stale: " + JSON.stringify(got9)
    + ", stale " + JSON.stringify(c9.stale));

  /* lr4, the controls, on invented text in the table's own shape. */
  const LANG = 'const PL = {\n    "Zorbit plume": "a",\n    "Zorbit kept in a comment": "b",\n'
    + '    "Zorbit block": "c",\n    "Zorbit said": "d",\n    "Zorbit, English": "e",\n    "Zorbit in a regex": "f",\n'
    + '    "Zorbit in a page comment": "g",\n    "Zorbit on the page": "h",\n  };\n'
    + '  const PL_FEW = {\n  };\n';
  const APP = 'T("Zorbit said");\n// T("Zorbit kept in a comment")\n/* T("Zorbit block") */\n'
    + 'const f = head + ", English";\nconst re = /Zorbit in a regex/;\n';
  const PAGE = '<!-- <b title="Zorbit in a page comment"> -->\n<b title="Zorbit on the page">\n';
  const c = reach(LANG, [["app.js", APP], ["index.html", PAGE]]);
  check(JSON.stringify(c.unsaid.slice().sort()) === JSON.stringify(["Zorbit block", "Zorbit in a page comment", "Zorbit in a regex",
          "Zorbit kept in a comment", "Zorbit plume"])
        && JSON.stringify(c.byPattern) === JSON.stringify(["Zorbit, English"]),
    "lr4 controls: a pair nothing says, one said only in a line or a block comment, one only in an HTML comment and one only"
    + " in a regex are listed, a string and a page's live attribute are said, and a hole before \", English\" says it by a"
    + " pattern: unsaid " + JSON.stringify(c.unsaid)
    + ", pattern " + JSON.stringify(c.byPattern));

  /* lr5c, the controls of lr5 and lr5b: a key the table lacks is listed whether T(), a frame joined over lines or C() names it;
     one in a comment, or a frame built by a ternary, is not read at all. */
  const ctl = [["src/x.mjs", 'throw refuse("Zorbit " +\n    \'frame\', {});\n/* noteOf("Zorbit in a comment"); */ noteOf(on ? "Zorbit a" : "Zorbit b");'],
    ["ui/y.js", 'T("Zorbit said"); T("Zorbit lost", { N: 1 }); C(n.k, "{N} zorbit", "{N} zorbits");']];
  const ctlKeys = new Set(["Zorbit said", "{N} zorbit"]);
  const ctlLost = translatedCalls(ctl).concat(nodeFrames(ctl), countedKeys(ctl)).filter(([, k]) => !ctlKeys.has(k)).map(([, k]) => k);
  check(JSON.stringify(ctlLost) === JSON.stringify(["Zorbit lost", "Zorbit frame", "{N} zorbits"]),
    "lr5c CONTROLS: a key missing from the table is listed from T(), from a frame joined over lines and from C(), and nothing from a"
    + " comment or a ternary: " + JSON.stringify(ctlLost));

  console.log("#counts checks=" + asserted + " failed=" + failed);
  console.log("lang-reached: " + asserted + " check(s), " + failed + " failure(s)");
  process.exit(failed ? 1 : 0);
}
