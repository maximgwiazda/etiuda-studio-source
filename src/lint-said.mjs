/* THE LINT'S SENTENCES AS FRAMES, SO A POLISH SCREEN CAN SAY THEM (polish 04, item 9). A line is
 * said as the first frame that rebuilds it exactly through say(), the pattern being made from the
 * frame; a line none rebuilds is shown as written, which is what a pin's new wording looks like,
 * and tests/lint-jump.mjs holds its fixtures' findings to a frame. `names` are the values a frame
 * carries: other braces in it, {WHO} or {GENDER}, are the engine's own words. */
import { say, langNamed } from "./refusal.mjs";

const FRAMES = [
  ["card {ID}: no title in {LANG}, the primary language", ["ID", "LANG"]],
  ["card {ID}: no body in {LANG}, the primary language", ["ID", "LANG"]],
  ["card {ID}: shelf absent", ["ID"]],
  ["card {ID}: shelf {SHELF} names no tag", ["ID", "SHELF"]],
  ["card {ID}: shelf {SHELF} is a {KIND}", ["ID", "SHELF", "KIND"]],
  ["card {ID}: requests names {TAG}, which is no tag", ["ID", "TAG"]],
  ["card {ID}: requests names {TAG}, a {KIND}", ["ID", "TAG", "KIND"]],
  ["card {ID}: the id is claimed twice", ["ID"]],
  ["card {ID}: bodyShape absent", ["ID"]],
  ["card {ID}: bodyShape \"{SHAPE}\" is not plain, steps or alts", ["ID", "SHAPE"]],
  ["card {ID} ({LANG}): {LINE} is a line in brackets that is not a marker", ["ID", "LANG", "LINE"]],
  ["card {ID} ({LANG}): {LINE} labels a step, and only an alternative takes a label",
    ["ID", "LANG", "LINE"]],
  ["card {ID} ({LANG}): bodyShape is plain and the body carries {N} marker(s)",
    ["ID", "LANG", "N"]],
  ["card {ID} ({LANG}): bodyShape is {SHAPE} and the body does not open with a marker",
    ["ID", "LANG", "SHAPE"]],
  ["card {ID} ({LANG}): bodyShape is {SHAPE} and the body opens with {FIRST}",
    ["ID", "LANG", "SHAPE", "FIRST"]],
  ["card {ID} ({LANG}): {N} block(s) against {M} in {PRIMARY}",
    ["ID", "LANG", "N", "M", "PRIMARY"]],
  ["card {ID} ({LANG}): {TOKEN} is not a variable the desk fills; the desk fills {NEAR}",
    ["ID", "LANG", "TOKEN", "NEAR"]],
  ["card {ID} ({LANG}): {TOKEN} is not a variable the desk fills, so the customer would read it"
    + " as written", ["ID", "LANG", "TOKEN"]],
  ["tag {ID}: the id is claimed twice", ["ID"]],
  ["tag {ID} ({LANG}): Write the nominative or the instrumental", ["ID", "LANG"]],
  ["intent {N} (\"{CLAUSE}\") has no {CODE} clause - invisible in {MODE} mode",
    ["N", "CLAUSE", "CODE", "MODE"]],
  ["intent {N} points at unknown category \"{KEY}\"", ["N", "KEY"]],
  ["intents.{K} length {A} != intents.{PRIMARY} length {N} (engine pads, but alignment is"
    + " positional - check for a slipped row)", ["K", "A", "PRIMARY", "N"]],
  ["\"fav\" is a reserved category key (virtual Favourites)", []],
  ["roles.always names a category that does not exist: \"{K}\"", ["K"]],
  ["roles.opener names a category that does not exist: \"{K}\"", ["K"]],
  ["{NAME} names a category that does not exist: \"{K}\"", ["NAME", "K"]],
  ["{NAME}[\"{K}\"] is empty - drop the key instead", ["NAME", "K"]],
  ["{MAP} covers {HAVE} of {ALL} categories; the rest fall back to {CODE}: {KEYS}",
    ["MAP", "HAVE", "ALL", "CODE", "KEYS"]],
  ["who: duplicate entry \"{ENTRY}\"", ["ENTRY"]],
  ["{WHO} token in {N} place(s) - the engine no longer resolves it, rename to {ROLE}: {LIST}",
    ["N", "LIST"]],
  ["no categories declared", []],
  ["no cards", []],
  ["facts: {N} line(s) over 100 chars - the panel is white-space:pre and will scroll sideways",
    ["N"]],
  ["title ({KEY}) is required", ["KEY"]],
  ["{LANG} ({KEY}) is required", ["LANG", "KEY"]],
  ["unknown category \"{C}\"", ["C"]],
  ["intent link {X} is out of range (0..{MAX})", ["X", "MAX"]],
  ["intent link \"{X}\" is not numeric - fine locally, fragile in a distributed file", ["X"]],
  ["intent link {X} is out of range", ["X"]],
  ["seq without alt does nothing (blocks only split when alt is set)", []],
  ["{BASE} {PRIMARY} blocks vs {N} {LANG} blocks - copies at the same index will diverge",
    ["BASE", "PRIMARY", "N", "LANG"]],
  /* The engine's lines for the one format revision (board 834): sixteen sentences for the six fields. `{STATE}`
     is the reader's own word, absent or malformed; it is not named WHAT, which would make a head frame. */
  ["card {ID}: {FLAG} is {VALUE}, wanted true or absent", ["ID", "FLAG", "VALUE"]],
  ["card {ID}: next is not a list", ["ID"]],
  ["card {ID}: next[{I}] is not an entry with a to", ["ID", "I"]],
  ["card {ID}: next[{I}] names the card itself", ["ID", "I"]],
  ["card {ID}: next[{I}] names {TO}, which is no card", ["ID", "I", "TO"]],
  ["card {ID}: next[{I}] names {TO} a second time", ["ID", "I", "TO"]],
  ["notes: not a table of text by language", []],
  ["notes.{CODE}: a language this catalog does not declare", ["CODE"]],
  ["notes.{CODE}: not text", ["CODE"]],
  ["{FIELD}: not an entry", ["FIELD"]],
  ["grew.id: {STATE}, wanted the id of the catalog it grew from", ["STATE"]],
  ["grew.rev: {STATE}, wanted the rev it grew from", ["STATE"]],
  ["grew.sha: {STATE}, wanted sha256: and 64 lower-case hex characters", ["STATE"]],
  ["desk.id: {STATE}, wanted k- and 16 lower-case hex characters", ["STATE"]],
  ["desk.name: not text", []],
  ["desk.{PART}: {STATE}, wanted 64 lower-case hex characters", ["PART", "STATE"]],
  /* The tails of the lines that name a card by its place, after "card N (title): ". */
  ["same title as card {N} in this category, so at the desk the two are hard to tell apart; one"
    + " needs a title of its own, or the two can become one card", ["N"]],
  /* Another preposition than z before the instrumental; {TOKEN} is the token as written. */
  ["Polish body puts a bare \"{WORDS}\" in front of {TOKEN}, which takes z or ze", ["WORDS", "TOKEN"]],
  /* A former spelling of a scenario token, in a reply or a scenario's form (src/placeholders.mjs) and as a variable's name (the pinned
     reader's). The display keeps the sentence alone: the row names the reply, and the variable's name is the token. */
  /* Before the frames naming no rule, whose {NAME} would take the rule too. Studio's line for a former spelling in a variable's words, naming the rule and the language it stands in (rename review 15). */
  ["variables {NAME} rule {N} ({LANG}): {OLD} is no longer a token. Write {NEW} in its place.", ["NAME", "N", "LANG", "OLD", "NEW"]],
  ["variables {NAME} rule {N} ({LANG}): {OLD} is no longer a variable. Outside Polish nothing takes its place, so delete it.", ["NAME", "N", "LANG", "OLD"]],
  ["card {ID} ({LANG}): {OLD} is no longer a token. Write {NEW} in its place.", ["ID", "LANG", "OLD", "NEW"]],
  ["variables {NAME}: {OLD} is no longer a token. Write {NEW} in its place.", ["NAME", "OLD", "NEW"]],
  ["tag {ID} {FIELD} ({LANG}): {OLD} is no longer a token. Write {NEW} in its place.", ["ID", "FIELD", "LANG", "OLD", "NEW"]],
  /* {Z} outside Polish, which goes with the space after it. */
  ["card {ID} ({LANG}): {OLD} is no longer a variable. Outside Polish nothing takes its place, so delete it.", ["ID", "LANG", "OLD"]],
  ["variables {NAME}: {OLD} is no longer a variable. Outside Polish nothing takes its place, so delete it.", ["NAME", "OLD"]],
  ["tag {ID} {FIELD} ({LANG}): {OLD} is no longer a variable. Outside Polish nothing takes its place, so delete it.", ["ID", "FIELD", "LANG", "OLD"]],
  /* Waiting for the pin move past the desk's Words half (by ruling). */
  ["{TOKEN} in the {CODE} body is not a token the desk fills, so it is copied as written",
    ["TOKEN", "CODE"]],
  ["reply {N} is empty in {CODE}, so the desks skip it and every later reply moves up a place", ["N", "CODE"]],
  /* The catalog's variables (board 845): an inline form short of its rules, and {GENDER} with no nonbinary word. The braced
     name in the second is the engine's own word. */
  ["This card gives {VAR} fewer words than it has rules; the rest write the first.", ["VAR"]],
  ["This card gives {GENDER} no words for nonbinary, so for a nonbinary customer the desk leaves that place to the agent.", []],
  /* The head a place-named line is said under, around its tail. */
  ["card {N} (\"{TITLE}\"): {WHAT}", ["N", "TITLE", "WHAT"]],
  ["card {N}: {WHAT}", ["N", "WHAT"]],
];

/* Display keys for the pinned engine lines. The parser and finding IDs use the original frames. */
const DISPLAY_FRAME = new Map([
  ["card {ID}: no title in {LANG}, the primary language",
    "reply {ID}: no title in {LANG}, the primary language"],
  ["card {ID}: no body in {LANG}, the primary language",
    "reply {ID}: no text in {LANG}, the primary language"],
  ["card {ID}: shelf absent",
    "reply {ID}: shelf absent"],
  ["card {ID}: shelf {SHELF} names no tag",
    "reply {ID}: shelf {SHELF} names no tag"],
  ["card {ID}: shelf {SHELF} is a {KIND}",
    "reply {ID}: shelf {SHELF} is a {KIND}"],
  ["card {ID}: requests names {TAG}, which is no tag",
    "reply {ID}: requests names {TAG}, which is no tag"],
  ["card {ID}: requests names {TAG}, a {KIND}",
    "reply {ID}: requests names {TAG}, a {KIND}"],
  ["card {ID}: the id is claimed twice",
    "reply {ID}: the id is claimed twice"],
  ["card {ID}: bodyShape absent",
    "reply {ID}: bodyShape absent"],
  ["card {ID}: bodyShape \"{SHAPE}\" is not plain, steps or alts",
    "reply {ID}: bodyShape \"{SHAPE}\" is not plain, steps or alts"],
  ["card {ID} ({LANG}): {LINE} is a line in brackets that is not a marker",
    "reply {ID} ({LANG}): {LINE} is a line in brackets that is not a marker"],
  ["card {ID} ({LANG}): {LINE} labels a step, and only an alternative takes a label",
    "reply {ID} ({LANG}): {LINE} labels a step, and only an alternative takes a label"],
  ["card {ID} ({LANG}): bodyShape is plain and the body carries {N} marker(s)",
    "reply {ID} ({LANG}): bodyShape is plain and the text carries {N} marker(s)"],
  ["card {ID} ({LANG}): bodyShape is {SHAPE} and the body does not open with a marker",
    "reply {ID} ({LANG}): bodyShape is {SHAPE} and the text does not open with a marker"],
  ["card {ID} ({LANG}): bodyShape is {SHAPE} and the body opens with {FIRST}",
    "reply {ID} ({LANG}): bodyShape is {SHAPE} and the text opens with {FIRST}"],
  ["card {ID} ({LANG}): {N} block(s) against {M} in {PRIMARY}",
    "reply {ID} ({LANG}): {N} block(s) against {M} in {PRIMARY}"],
  ["card {ID} ({LANG}): {TOKEN} is not a variable the desk fills; the desk fills {NEAR}",
    "reply {ID} ({LANG}): {TOKEN} is not a variable the desk fills; the desk fills {NEAR}"],
  ["card {ID} ({LANG}): {TOKEN} is not a variable the desk fills, so the customer would read it as written",
    "reply {ID} ({LANG}): {TOKEN} is not a variable the desk fills, so the customer would read it as written"],
  ["tag {ID} ({LANG}): Write the nominative or the instrumental",
    "scenario {ID}: no name and no wording for a sentence in {LANG}, the primary language"],
  ["intent {N} (\"{CLAUSE}\") has no {CODE} clause - invisible in {MODE} mode",
    "scenario {N} (\"{CLAUSE}\") has neither form in {CODE}, so {MODE} mode does not show it"],
  ["intent {N} points at unknown category \"{KEY}\"",
    "scenario {N} points at unknown category \"{KEY}\""],
  ["no cards",
    "no replies"],
  ["intent link {X} is out of range (0..{MAX})",
    "scenario link {X} is out of range (0..{MAX})"],
  ["intent link \"{X}\" is not numeric - fine locally, fragile in a distributed file",
    "scenario link \"{X}\" is not numeric - fine locally, fragile in a distributed file"],
  ["intent link {X} is out of range",
    "scenario link {X} is out of range"],
  ["card {ID}: {FLAG} is {VALUE}, wanted true or absent",
    "reply {ID}: {FLAG} is {VALUE}, wanted true or absent"],
  ["card {ID}: next is not a list",
    "reply {ID}: next is not a list"],
  ["card {ID}: next[{I}] is not an entry with a to",
    "reply {ID}: next[{I}] is not an entry with a to"],
  ["card {ID}: next[{I}] names the card itself",
    "reply {ID}: next[{I}] names the reply itself"],
  ["card {ID}: next[{I}] names {TO}, which is no card",
    "reply {ID}: next[{I}] names {TO}, which is no reply"],
  ["card {ID}: next[{I}] names {TO} a second time",
    "reply {ID}: next[{I}] names {TO} a second time"],
  ["same title as card {N} in this category, so at the desk the two are hard to tell apart; one needs a title of its own, or the two can become one card",
    "same title as reply {N} in this category, so at the desk the two are hard to tell apart; one needs a title of its own, or the two can become one reply"],
  ["Polish body puts a bare \"{WORDS}\" in front of {TOKEN}, which takes z or ze",
    "Polish text puts \"{WORDS}\" in front of {TOKEN}, but the instrumental follows z. Write z there, or rephrase the sentence"],
  ["card {ID} ({LANG}): {OLD} is no longer a token. Write {NEW} in its place.",
    "{OLD} is no longer a variable. Write {NEW} in its place."],
  ["variables {NAME}: {OLD} is no longer a token. Write {NEW} in its place.",
    "{OLD} is no longer a variable. Write {NEW} in its place."],
  ["tag {ID} {FIELD} ({LANG}): {OLD} is no longer a token. Write {NEW} in its place.",
    "{OLD} is no longer a variable. Write {NEW} in its place."],
  ["card {ID} ({LANG}): {OLD} is no longer a variable. Outside Polish nothing takes its place, so delete it.", "{OLD} is no longer a variable. Outside Polish nothing takes its place, so delete it."],
  ["variables {NAME}: {OLD} is no longer a variable. Outside Polish nothing takes its place, so delete it.", "{OLD} is no longer a variable. Outside Polish nothing takes its place, so delete it."],
  ["variables {NAME} rule {N} ({LANG}): {OLD} is no longer a token. Write {NEW} in its place.",
    "{OLD} is no longer a variable. It stands in {VAR}, rule {N}, in {LANG}: write {NEW} there."],
  ["variables {NAME} rule {N} ({LANG}): {OLD} is no longer a variable. Outside Polish nothing takes its place, so delete it.",
    "{OLD} is no longer a variable. It stands in {VAR}, rule {N}, in {LANG}: delete it there."],
  ["tag {ID} {FIELD} ({LANG}): {OLD} is no longer a variable. Outside Polish nothing takes its place, so delete it.", "{OLD} is no longer a variable. Outside Polish nothing takes its place, so delete it."],
  ["reply {N} is empty in {CODE}, so the desks skip it and every later reply moves up a place",
    "box {N} is empty in {CODE}, so the desks skip it and every later one moves up a place"],
  ["This card gives {VAR} fewer words than it has rules; the rest write the first.",
    "This reply gives {VAR} fewer words than it has rules; the rest write the first."],
  ["This card gives {GENDER} no words for nonbinary, so for a nonbinary customer the desk leaves that place to the agent.",
    "This reply gives {GENDER} no words for nonbinary, so for a nonbinary customer the desk leaves that place to the agent."],
  ["card {N} (\"{TITLE}\"): {WHAT}",
    "reply {N} (\"{TITLE}\"): {WHAT}"],
  ["card {N}: {WHAT}",
    "reply {N}: {WHAT}"],
]);

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const MATCHERS = FRAMES.map(([frame, names]) => {
  const order = [];
  const src = frame.split(/(\{[A-Z]+\})/).map((bit) => {
    const m = /^\{([A-Z]+)\}$/.exec(bit);
    /* A scenario's instrumental may be empty in the engine's line (a nominative-only scenario), so {CLAUSE} may match nothing. */
    if (m && names.indexOf(m[1]) >= 0) { order.push(m[1]); return m[1] === "CLAUSE" ? "([^]*?)" : "([^]+?)"; } /* plant:lint-clause-empty */
    return esc(bit);
  }).join("");
  return { frame, order, re: new RegExp("^" + src + "$") };
});

/** The frame a line is, with its values, or null where no frame rebuilds it exactly. A line
 *  naming a card by its place is its head around its tail, the tail a frame of its own. */
function lintSaid(line, inner) {
  const s = String(line == null ? "" : line);
  for (const m of MATCHERS) {
    const head = m.order.indexOf("WHAT") >= 0;
    if (head === !!inner) continue;
    const got = m.re.exec(s);
    if (!got) continue;
    const vars = {};
    m.order.forEach((k, i) => { vars[k] = got[i + 1]; });
    if (head && !/^\d+$/.test(vars.N)) continue;
    if (head) { vars.WHAT = lintSaid(vars.WHAT); if (!vars.WHAT) continue; }
    if (say(m.frame, vars) === s) return { frame: m.frame, vars };
  }
  return inner ? null : lintSaid(s, true);
}

function lintLang(code) {
  const c = String(code || "").toLowerCase();
  if (c === "en") return { frame: "English" };
  if (c === "pl") return { frame: "Polish" };
  return String(code || "").toUpperCase();
}

/* The engine's line puts the count before the language's name, which reads "1 German blocks": both doors say it the other way. */
const BLOCKS = "{BASE} {PRIMARY} blocks vs {N} {LANG} blocks - copies at the same index will diverge";
function blockLang(code) {
  const said = lintLang(code);
  return typeof said === "string" ? langNamed(String(code).toLowerCase(), said) : said;
}

function catMapLabel(name) {
  const s = String(name || "");
  const code = s === "categoriesPl" ? "pl" : s.startsWith("categories:") ? s.slice(11) : "";
  return code ? { frame: "the {LANG} category names", vars: { LANG: lintLang(code) } } : s;
}

/* The engine's coverage line names a field and a code; a person is told both languages by name. */
const COVERS = "{MAP} covers {HAVE} of {ALL} categories; the rest fall back to {CODE}: {KEYS}";
function noNameSaid(v) {
  const map = String(v.MAP || ""), code = map === "categoriesPl" ? "pl" : map.slice("categories:".length);
  const named = (c) => langNamed(c, { en: "English", pl: "Polish" }[c]);
  return { frame: "No {LANGUAGE} name, so the {BASE} one shows: {KEYS}.",
    vars: { LANGUAGE: named(code), BASE: named(String(v.CODE || "").toLowerCase()), KEYS: v.KEYS } };
}

const IMPORT_REWRITE = {
  [COVERS]: noNameSaid,
  "\"fav\" is a reserved category key (virtual Favourites)": () => ({
    frame: '"fav" is a key kept for Favourites, so it cannot name a category', vars: {},
  }),
  "{NAME} names a category that does not exist: \"{K}\"": (v) => ({
    frame: '{NAME} names a category that does not exist: "{K}"',
    vars: { NAME: catMapLabel(v.NAME), K: v.K },
  }),
  "{NAME}[\"{K}\"] is empty - drop the key instead": (v) => ({
    frame: '{NAME} gives the category "{K}" no text: remove that key instead',
    vars: { NAME: catMapLabel(v.NAME), K: v.K },
  }),
  "roles.always names a category that does not exist: \"{K}\"": (v) => ({
    frame: 'the categories always shown name one that does not exist: "{K}"', vars: v,
  }),
  "roles.opener names a category that does not exist: \"{K}\"": (v) => ({
    frame: 'the opening category names one that does not exist: "{K}"', vars: v,
  }),
  "title ({KEY}) is required": (v) => ({
    frame: "the title ({KEY}) is required", vars: v,
  }),
  "{LANG} ({KEY}) is required": (v) => ({
    frame: "the {LANG} text ({KEY}) is required",
    vars: { LANG: lintLang(v.LANG), KEY: v.KEY },
  }),
  "unknown category \"{C}\"": (v) => ({
    frame: 'unknown category: "{C}"', vars: v,
  }),
  "intent link {X} is out of range (0..{MAX})": (v) => ({
    frame: "the scenario link {X} is out of range: the scenarios run from 0 to {MAX}", vars: v,
  }),
  "intent link \"{X}\" is not numeric - fine locally, fragile in a distributed file": (v) => ({
    frame: "the scenario link \"{X}\" is not a number. It works on this computer but can break in a file passed to others", vars: v,
  }),
  "intent link {X} is out of range": (v) => ({
    frame: "the scenario link {X} is out of range", vars: v,
  }),
  "seq without alt does nothing (blocks only split when alt is set)": () => ({
    frame: "Steps without Alternatives do nothing: the blocks split only when the reply has Alternatives", vars: {},
  }),
  [BLOCKS]: (v) => ({
    frame: "the {PRIMARY} text has blocks: {BASE}, and the {LANG} text: {N}. Copies at the"
      + " same place will not match",
    vars: { PRIMARY: blockLang(v.PRIMARY), BASE: v.BASE, LANG: blockLang(v.LANG), N: v.N },
  }),
  "who: duplicate entry \"{ENTRY}\"": (v) => ({
    frame: 'the team list has the same entry twice: "{W}"', vars: { W: v.ENTRY },
  }),
  "intents.{K} length {A} != intents.{PRIMARY} length {N} (engine pads, but alignment is positional - check for a slipped row)": (v) => ({
    frame: "the scenarios' fields {K} and {PRIMARY} hold different numbers of entries ({A} against {N}). Entries are matched by place, so a slipped row pairs the wrong ones",
    vars: v,
  }),
};

function toImportFrame(said) {
  if (!said) return null;
  if (said.vars && said.vars.WHAT) {
    return { frame: DISPLAY_FRAME.get(said.frame) || said.frame, vars: { ...said.vars, WHAT: toImportFrame(said.vars.WHAT) } };
  }
  const map = IMPORT_REWRITE[said.frame];
  return map ? map(said.vars || {}) : displayLintSaid(said);
}

/* A READER'S REFUSAL OF A FILE (the pinned catalog-v2.js and macros-json.js), in the designer's words: the desk's own first sentence,
   then the reason, with no key shown. Matched on the readers' lines as written, which are no lint frames. {LANG} is a language the
   page names in the interface's language, lower-cased in Polish (langSaid). */
const UNREADABLE_WHY = [
  [/^cards: absent, or not a list$/, () => ({ frame: "{FILE} is not a catalog file Etiuda can read. It holds no list of replies.", vars: {} })],
  [/^expected \{ cards: \[\.\.\.\] \} or an array of cards$/, () => ({ frame: "{FILE} is not a catalog file Etiuda can read. It holds no list of replies.", vars: {} })],
  [/^no cards in file$/, () => ({ frame: "{FILE} is not a catalog file Etiuda can read. It holds no replies.", vars: {} })],
  [/^card (\d+): not an object$/, (m) => ({ frame: "{FILE} is not a catalog file Etiuda can read. Reply {N} cannot be read.", vars: { N: m[1] } })],
  [/^card (\d+): title \([^()]*\) is required$/, (m) => ({ frame: "{FILE} is not a catalog file Etiuda can read. Reply {N} has no title.", vars: { N: m[1] } })],
  [/^card (\d+) \("([^]*)"\): ([A-Za-z]{2,8}(?:-[A-Za-z0-9]{1,8})*) \([^()]*\) is required$/, (m) => ({
    frame: "{FILE} is not a catalog file Etiuda can read. Reply {N} (“{TITLE}”) has no text in {LANG}, the primary language.",
    vars: { N: m[1], TITLE: m[2], LANG: langNamed(m[3].toLowerCase(), { en: "English", pl: "Polish" }[m[3].toLowerCase()]) } })],
];
function unreadableSaid(line, file) {
  const s = String(line == null ? "" : line);
  for (const [re, said] of UNREADABLE_WHY) {
    const m = re.exec(s);
    if (m) { const why = said(m); return { frame: why.frame, vars: Object.assign({ FILE: String(file) }, why.vars) }; } /* plant:unreadable-said */
  }
  return null;
}

/** Frame an engine lint line for the import cover, applying the cover's wording rewrites while
 *  preserving lintSaid()'s verbatim reconstruction contract for other callers. With `file`, a reader's
 *  refusal of that file is said as the desk says an unreadable catalog file, with its reason. */
function importLintSaid(line, file) {
  const unreadable = file != null && file !== "" ? unreadableSaid(line, file) : null;
  if (unreadable) return unreadable;
  const said = lintSaid(line);
  if (!said) return null; /* plant:frames-unframed */
  return toImportFrame(said);
}

/* A variable's line names the variable as it is written in a reply, and the language by its name (rename review 15). */
const VARIABLE_RULE = /^variables \{NAME\} rule \{N\} \(\{LANG\}\): /;
function displayLintSaid(said) {
  if (!said) return said;
  if (said.frame === COVERS) return noNameSaid(said.vars || {});
  if (said.frame === BLOCKS) return IMPORT_REWRITE[BLOCKS](said.vars || {});
  const frame = DISPLAY_FRAME.get(said.frame) || said.frame;
  let vars = said.vars && said.vars.WHAT ? { ...said.vars, WHAT: displayLintSaid(said.vars.WHAT) } : said.vars;
  if (VARIABLE_RULE.test(said.frame) && vars) /* plant:lint-variable-said */
    vars = { ...vars, VAR: "{" + vars.NAME + "}", LANG: langNamed(String(vars.LANG), { en: "English", pl: "Polish" }[String(vars.LANG)]) };
  return { frame, vars };
}

export { FRAMES as LINT_FRAMES, lintSaid, importLintSaid, displayLintSaid };
