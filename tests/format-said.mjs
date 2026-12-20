/* Every line the pinned lint writes for the six fields of the format revision is a frame a Polish screen can say (board 834,
 * node tests/format-said.mjs. The lines are the engine's, planted one fault at a time; the sixteen Polish values
 * still the copywriter's carry "[PL pending] " and are counted and printed, never failed on. */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as Engine from "../src/engine.mjs";
import { LINT_FRAMES, lintSaid, displayLintSaid, importLintSaid } from "../src/lint-said.mjs";
import { say } from "../src/refusal.mjs";
import * as S from "../src/studio.mjs";
import { noteless } from "../src/placeholders.mjs";
import { DRAFT_FILE, PROJECT_FILE, publishFull } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { loadPage } from "./page-stand-in.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "format-said");
const EXPECTED = 16 + 24;
const PENDING = "[PL pending] ";

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}

/* THE SIXTEEN SENTENCES, as the frames src/lint-said.mjs holds for the six fields. */
const NEW_FRAMES = [
  "reply {ID}: {FLAG} is {VALUE}, wanted true or absent",
  "reply {ID}: next is not a list",
  "reply {ID}: next[{I}] is not an entry with a to",
  "reply {ID}: next[{I}] names the reply itself",
  "reply {ID}: next[{I}] names {TO}, which is no reply",
  "reply {ID}: next[{I}] names {TO} a second time",
  "notes: not a table of text by language",
  "notes.{CODE}: a language this catalog does not declare",
  "notes.{CODE}: not text",
  "{FIELD}: not an entry",
  "grew.id: {STATE}, wanted the id of the catalog it grew from",
  "grew.rev: {STATE}, wanted the rev it grew from",
  "grew.sha: {STATE}, wanted sha256: and 64 lower-case hex characters",
  "desk.id: {STATE}, wanted k- and 16 lower-case hex characters",
  "desk.name: not text",
  "desk.{PART}: {STATE}, wanted 64 lower-case hex characters",
];

async function main(argv) {
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });
  const F = await Engine.format();
  const { lintCatalog } = Engine.lint();

  const shelf = { id: F.tagId("Greeting"), kind: "shelf", label: { en: "Greeting", pl: "Powitanie" } };
  const card = (n) => ({ id: "c-card-" + n, shelf: shelf.id, bodyShape: "plain",
    title: { en: "Card " + n, pl: "Karta " + n }, body: { en: "Body " + n + ".", pl: "Tresc " + n + "." } });
  const base = {
    format: F.FORMAT, kind: F.KIND, id: "said-catalog", rev: 1,
    langs: [{ code: "en", label: "EN" }, { code: "pl", label: "PL" }], commentLang: "en",
    tags: [shelf], cards: [card(1), card(2), card(3)], minEngine: "2.0.0",
  };
  const rehash = (d) => { delete d.hash; d.hash = F.contentHash(d); return d; };
  const hex = (c, n) => c.repeat(n);
  const grew = () => ({ id: "said-parent", rev: 1, sha: "sha256:" + hex("0", 64) });
  const desk = () => ({ id: "k-" + hex("a", 16), name: "Max", key: hex("b", 64), box: hex("c", 64) });
  check(lintCatalog(rehash(JSON.parse(JSON.stringify(base)))).errors.length === 0,
    "fs0 CONTROL: the catalog every fault is planted in lints clean, so every line below is the fault's");

  /* ---- 1. EVERY SENTENCE THE SIX FIELDS CAN SAY ---------------------------------------------- */

  const plants = [
    ["retired", d => { d.cards[0].retired = "yes"; }],
    ["commits", d => { d.cards[0].commits = 1; }],
    ["next not a list", d => { d.cards[0].next = "later"; }],
    ["next entry without a to", d => { d.cards[0].next = [{}]; }],
    ["next itself", d => { d.cards[0].next = [{ to: d.cards[0].id }]; }],
    ["next no card", d => { d.cards[0].next = [{ to: "c-gone" }]; }],
    ["next twice", d => { d.cards[0].next = [{ to: d.cards[1].id }, { to: d.cards[1].id }]; }],
    ["notes not a table", d => { d.notes = "a note"; }],
    ["notes undeclared language", d => { d.notes = { zz: "x" }; }],
    ["notes not text", d => { d.notes = { en: 5 }; }],
    ["grew not an entry", d => { d.grew = "x"; }],
    ["desk not an entry", d => { d.desk = "x"; }],
    ["grew id malformed", d => { d.grew = Object.assign(grew(), { id: "BAD" }); }],
    ["grew id absent", d => { d.grew = grew(); delete d.grew.id; }],
    ["grew rev", d => { d.grew = Object.assign(grew(), { rev: "one" }); }],
    ["grew sha", d => { d.grew = Object.assign(grew(), { sha: "sha256:00" }); }],
    ["desk id", d => { d.desk = Object.assign(desk(), { id: "k-123" }); }],
    ["desk name", d => { d.desk = Object.assign(desk(), { name: 5 }); }],
    ["desk key", d => { d.desk = Object.assign(desk(), { key: "00" }); }],
    ["desk box", d => { d.desk = Object.assign(desk(), { box: "00" }); }],
  ];
  const produced = [];     /* [plant, line] for every line the engine wrote about a plant */
  for (const [name, edit] of plants) {
    const d = JSON.parse(JSON.stringify(base)); edit(d); rehash(d);
    for (const line of lintCatalog(d).errors) produced.push([name, line]);
  }
  const unsaid = produced.filter(([, l]) => !lintSaid(l));
  const wrong = produced.filter(([, l]) => { const s = lintSaid(l); return s && say(s.frame, s.vars) !== l; });
  check(produced.length >= plants.length && unsaid.length === 0 && wrong.length === 0,
    "fs1a every one of the " + produced.length + " lines the pinned lint wrote for " + plants.length
    + " planted faults in the six fields is rebuilt exactly by a frame: " + unsaid.length + " unsaid "
    + JSON.stringify(unsaid.slice(0, 2)) + ", " + wrong.length + " rebuilt wrong");

  /* ---- 2. THE CONTROLS ----------------------------------------------------------------------- */

  check(lintSaid("card c-one: shelf absent").frame === "card {ID}: shelf absent"
        && displayLintSaid(lintSaid("card c-one: shelf absent")).frame === "reply {ID}: shelf absent"
        && lintSaid("tag t-one: the id is claimed twice").frame === "tag {ID}: the id is claimed twice",
    "fs2a CONTROL: lines said before this build are still said by the frame they had, not by a new one");
  check(lintSaid("card c-one: retired is, wanted true or absent") === null
        && lintSaid("grew.sha: , wanted sha256: and 64 lower-case hex characters") === null
        && lintSaid("a sentence the engine has not written yet") === null,
    "fs2b CONTROL: a line no frame rebuilds is still shown as written (null), which is what a pin's new wording"
    + " looks like and what tests/lint-jump.mjs 0i turns red on");

  /* ---- 3. THE SCREEN'S ROW ------------------------------------------------------------------- */

  const dir = path.join(SCRATCH, "project");
  fs.mkdirSync(dir, { recursive: true });
  const d = JSON.parse(JSON.stringify(base));
  d.cards[0].retired = "yes"; rehash(d);
  fs.writeFileSync(path.join(dir, DRAFT_FILE), JSON.stringify(d, null, 1) + "\n");
  fs.writeFileSync(path.join(dir, PROJECT_FILE), JSON.stringify({ id: d.id, rev: 0, edition: "", draft: DRAFT_FILE }, null, 1) + "\n");
  const rows = (await S.openProject(dir)).lint.rows;
  const row = rows.find(r => r.why.indexOf("retired is") >= 0);
  check(row && row.said && row.said.frame === NEW_FRAMES[0] && row.card === d.cards[0].id
        && row.go && row.go.section === "cards" && row.go.id === d.cards[0].id,
    "fs3a the lint list's row for a bad `retired` carries the frame for a Polish screen and still jumps to its card: "
    + JSON.stringify(row && { said: row.said && row.said.frame, card: row.card }));

  /* ---- 4. THE SCENARIO TOKENS' FORMER SPELLINGS, AND z OR ze WRITTEN BEFORE THE INSTRUMENTAL ----------------------- */

  const SENTENCE = "{OLD} is no longer a token. Write {NEW} in its place.";
  const langText = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  const req = { id: F.tagId("Seat booking"), kind: "request", topic: { en: "seat booking", pl: "rezerwacja miejsca" },
    clause: { en: "booking a seat", pl: "rezerwacją miejsca" } };
  const openRows = async (name, edit) => {
    const at = path.join(SCRATCH, name);
    fs.mkdirSync(at, { recursive: true });
    const dd = JSON.parse(JSON.stringify(base)); dd.tags.push(JSON.parse(JSON.stringify(req))); edit(dd); rehash(dd);
    fs.writeFileSync(path.join(at, DRAFT_FILE), JSON.stringify(dd, null, 1) + "\n");
    fs.writeFileSync(path.join(at, PROJECT_FILE), JSON.stringify({ id: dd.id, rev: 0, edition: "", draft: DRAFT_FILE }, null, 1) + "\n");
    /* Opened without writing, so the open's rename (src/studio.mjs scenarioRename) leaves the former spellings to be said. */
    return { d: dd, rows: (await S.openProject(at, { noStamp: true })).lint.rows };
  };
  const old = await openRows("old", (dd) => { dd.cards[0].body.pl += " Pomoc z {INTENT}. Temat: {TOPIC}. {Z} {SCENARIO_INSTRUMENTAL}."; });
  const oldRows = old.rows.filter((r) => /\{(INTENT|TOPIC|Z)\}/.test(r.why));
  const newOf = (r) => r.said && r.said.frame === SENTENCE ? r.said.vars.OLD + ">" + r.said.vars.NEW : "";
  check(oldRows.length === 3 && oldRows.every((r) => r.severity === "error" && r.card === old.d.cards[0].id && r.go && r.go.field === "body" && r.go.lang === "pl")
        && oldRows.map(newOf).sort().join(" ") === "{INTENT}>{SCENARIO_INSTRUMENTAL} {TOPIC}>{SCENARIO_NOMINATIVE} {Z}>z"
        && oldRows.every((r) => r.what === say(SENTENCE, r.said.vars))
        && langText.indexOf(JSON.stringify(SENTENCE) + ":\n      " + JSON.stringify("{OLD} nie jest już tokenem. W jego miejsce należy wpisać {NEW}.")) >= 0,
    "fs4a {INTENT}, {TOPIC} and {Z} in a reply are each one error in the designer's sentence naming what to write in its place, jumping to that"
    + " reply's Polish text, and none is said as a variable the desk does not fill: " + JSON.stringify(old.rows.map((r) => r.what)));
  const leftOld = await S.leaveFinding(path.join(SCRATCH, "old"), old.d.cards[0].id, oldRows[0].why, "as it is").catch((e) => ({ error: e.message }));
  const afterLeave = await S.lintProject(path.join(SCRATCH, "old"));
  check(leftOld && leftOld.left === false && afterLeave.rows.filter((r) => /\{(INTENT|TOPIC|Z)\}/.test(r.why)).length === 3,
    "fs4g a former spelling cannot be left as it is: the leave is refused and its error stays listed: " + JSON.stringify({ left: leftOld && leftOld.left, error: leftOld && leftOld.error }));
  /* A regional code the pinned reader accepts (pt-br) names its place in the same line, and no note publishes over it there either. */
  const regional = (await import("../src/placeholders.mjs")).unknownTokens(
    { langs: [{ code: "pt-br" }], cards: [{ id: "c-reg", body: { "pt-br": "Oi {INTENT:a|b}" } }] }, Engine.cardTokens().tokens, []);
  const pageNoteless = (/const PR_NOTELESS = (\/.*\/);/.exec(fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8")) || [])[1];
  const srcNoteless = (/const NOTELESS = (\/.*\/);/.exec(fs.readFileSync(path.join(ROOT, "src", "placeholders.mjs"), "utf8")) || [])[1];
  check(regional.length === 1 && /\(pt-br\)/.test(regional[0]) && noteless(regional[0]) && pageNoteless && pageNoteless === srcNoteless
        && noteless("tag t-x clause (zh-hant-tw): {TOPIC} is no longer a token. Write {SCENARIO_NOMINATIVE} in its place."),
    "fs4k a former spelling in a regional language (pt-br) is published over by no note, and the page holds the same rule: "
    + JSON.stringify({ regional, noteless: regional.map(noteless), same: pageNoteless === srcNoteless }));
  /* The pinned readers' refusals of a file that is no catalog, as their source builds them, said through importLintSaid in the designer's
     words: the desk's own sentence naming the file, then the reason, no key shown, and a Polish pair for each. */
  const pinSrc = ["catalog-v2.js", "catalog.js", "macros-json.js"].map((m) => fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", m), "utf8")).join("\n");
  const built = ['"cards: absent, or not a list"', '"expected { cards: [...] } or an array of cards"', '"no cards in file"',
    '"card "+(bi+1)+": not an object"', '"card "+(bi+1)+": title ("+tKey+") is required"', `"card "+(bi+1)+' ("'+title+'"): '`, '+codes[0].toUpperCase()+" ("+bodyKey+") is required"'];
  const lines = { "cards: absent, or not a list": "{FILE} is not a catalog file Etiuda can read. It holds no list of replies.",
    "expected { cards: [...] } or an array of cards": "{FILE} is not a catalog file Etiuda can read. It holds no list of replies.",
    "no cards in file": "{FILE} is not a catalog file Etiuda can read. It holds no replies.",
    "card 3: not an object": "{FILE} is not a catalog file Etiuda can read. Reply {N} cannot be read.",
    "card 2: title (t) is required": "{FILE} is not a catalog file Etiuda can read. Reply {N} has no title.",
    'card 4 ("Hello"): EN (en) is required': "{FILE} is not a catalog file Etiuda can read. Reply {N} (“{TITLE}”) has no text in {LANG}, the primary language." };
  const saidAs = Object.keys(lines).map((l) => { const s = importLintSaid(l, "old.json"); return { l, frame: s && s.frame, text: s && say(s.frame, s.vars) }; });
  const FMT = await Engine.format();
  fs.mkdirSync(path.join(SCRATCH, "unreadable"), { recursive: true });
  const noCards = path.join(SCRATCH, "unreadable", "no-cards.ec");
  fs.writeFileSync(noCards, JSON.stringify({ format: FMT.FORMAT, kind: FMT.KIND, id: "c-none", rev: 1, langs: [{ code: "en" }] }));
  const plan = await S.upgradePlan(path.join(SCRATCH, "unreadable", "root"), noCards).catch((e) => ({ error: e.message }));
  const planSaid = plan.problemsSaid && plan.problemsSaid[0];
  const pageSays = (lang) => loadPage({ uiLang: lang, api: {} }).page.__get("saidText")(saidAs[5] && importLintSaid('card 4 ("Hello"): EN (en) is required', "old.json"));
  /* The page binds a number to the word before it with a no-break space; compared as plain spaces. */
  const pagePl = pageSays("pl").replace(/\u00a0/g, " "), pageEn = pageSays("en").replace(/\u00a0/g, " ");
  const plPair = (k) => new RegExp(JSON.stringify(k).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ":\\s+\"\\{FILE\\} nie jest plikiem katalogu, który Etiuda potrafi odczytać\\. ").test(langText);
  check(built.every((b) => pinSrc.indexOf(b) >= 0) && saidAs.every((x) => x.frame === lines[x.l] && plPair(x.frame) && !/\((t|en)\)/.test(x.text))
        && saidAs[5].text === "old.json is not a catalog file Etiuda can read. Reply 4 (“Hello”) has no text in English, the primary language."
        && importLintSaid("no cards in file") === null
        && pagePl === "old.json nie jest plikiem katalogu, który Etiuda potrafi odczytać. Odpowiedź 4 („Hello”) nie ma treści w języku głównym (angielski)."
        && pageEn === saidAs[5].text
        && !!planSaid && say(planSaid.frame, planSaid.vars) === "no-cards.ec is not a catalog file Etiuda can read. It holds no list of replies.",
    "fs4l a reader's refusal of a file is said as the desk says an unreadable catalog file, with its reason and no key, in both languages: "
    + JSON.stringify({ pagePl, pageEn, plan: plan.problems || plan.error, missing: built.filter((b) => pinSrc.indexOf(b) < 0), saidAs: saidAs.filter((x) => x.frame !== lines[x.l] || !plPair(x.frame)) }));
  /* Rename review 16: an awaiting row shows no engine English beside its own sentence, and a nominative-only scenario's line is a frame. */
  const awaitWhy = ["en", "pl"].map((l) => loadPage({ uiLang: l, api: {} }).page.__get("lintLine")({ severity: "awaiting", lang: "pl", cards: 1, why: "pl: 1 card(s) lacking text" }).why);
  const emptyClause = lintSaid('intent 0 ("") has no PL clause - invisible in PL mode');
  check(JSON.stringify(awaitWhy) === '["",""]' && !!emptyClause && emptyClause.vars.CLAUSE === "" && displayLintSaid(emptyClause).frame.indexOf("scenario {N}") === 0,
    "fs4m an awaiting row says no raw engine line in either language, and a scenario with no instrumental is said in a frame: "
    + JSON.stringify({ awaitWhy, emptyClause }));
  /* Rename review 14: {Z:x} is no former spelling ({Z} took no inline words), on opening, in the live note and at publishing alike: kept as
     written and said as a token the desk does not fill, never "delete it". */
  const zArgs = await openRows("z-args", (dd) => { dd.cards[0].body.en += " Ask {Z:about it} now."; });
  const zRows = zArgs.rows.filter((r) => /\{Z:about it\}/.test(r.why));
  const zOpened = path.join(SCRATCH, "z-args");
  const zKept = (await S.openProject(zOpened)).draft.cards[0].body.en.indexOf("{Z:about it}") >= 0;
  const zLive = loadPage({ uiLang: "en", api: {} }).page.__get("mlRetired")("{Z:about it}", "en");
  check(zRows.length === 1 && zRows[0].severity === "error" && !/no longer a/.test(zRows[0].why) && zKept && zLive === null,
    "fs4n {Z:x} is no former spelling on opening, in the live note or at publishing: kept as written and said as a token the desk does not fill: "
    + JSON.stringify({ rows: zRows.map((r) => r.why), zKept, zLive }));
  /* Rename review 15, in the designer's words: a former spelling in a variable's words names the variable, the rule and the language, on
     Checks and at Publish, where that line is the direction; a variable's line that names no rule (the pinned reader's, about a variable's
     name) is sent to the variable by name. Checks promises no note for either. */
  const vOld = await openRows("var-old", (dd) => { dd.variables = { list: [{ name: "SIGNOFF", rules: [{ when: [], write: { en: "About {TOPIC}. {Z} more", pl: "W sprawie" } }] }] }; });
  const vRows = vOld.rows.filter((r) => r.severity === "error" && /^variables SIGNOFF /.test(r.why));
  const pages = ["en", "pl"].map((l) => loadPage({ uiLang: l, api: {} }).page);
  const said = (P, r) => P.__get("saidText")(r.whySaid);
  const vLines = pages.map((P) => vRows.map((r) => said(P, r)));
  const vSaid = pages.map((P) => P.__get("notelessSaid")(vRows));
  const bare = [{ severity: "error", why: "variables INTENT: {INTENT} is no longer a token. Write {SCENARIO_INSTRUMENTAL} in its place." }];
  const bareSaid = pages.map((P) => P.__get("notelessSaid")(bare));
  const rSaid = pages[0].__get("notelessSaid")([{ severity: "error", why: "card c-x (en): {TOPIC} is no longer a token. Write {SCENARIO_NOMINATIVE} in its place." }]);
  const nb = (s) => String(s).replace(/\u00a0/g, " ");
  const EN_T = "{TOPIC} is no longer a variable. It stands in {SIGNOFF}, rule 1, in English: write {SCENARIO_NOMINATIVE} there.";
  const EN_Z = "{Z} is no longer a variable. It stands in {SIGNOFF}, rule 1, in English: delete it there.";
  const PL_T = /^\{TOPIC\} nie jest już zmienną\. Występuje w zmiennej \{SIGNOFF\}, w regule 1 \([a-ząćęłńóśźż]+\): należy wpisać tam \{SCENARIO_NOMINATIVE\}\.$/;
  const PL_Z = /^\{Z\} nie jest już zmienną\. Występuje w zmiennej \{SIGNOFF\}, w regule 1 \([a-ząćęłńóśźż]+\): należy ją tam usunąć\.$/;
  check(vRows.length === 2 && vLines[0].map(nb).sort().join("|") === [EN_T, EN_Z].sort().join("|")
        && vLines[1].map(nb).filter((s) => PL_T.test(s) || PL_Z.test(s)).length === 2
        && [EN_T, EN_Z].indexOf(nb(vSaid[0])) >= 0 && (PL_T.test(nb(vSaid[1])) || PL_Z.test(nb(vSaid[1])))
        && nb(bareSaid[0]) === "An old variable cannot be published: Etiuda no longer fills it, so the customer would see it as typed. Mend it in the variable {INTENT} first."
        && nb(bareSaid[1]) === "Starej zmiennej nie można opublikować: Etiuda już jej nie wypełnia, więc klient zobaczyłby ją dosłownie. Należy ją najpierw poprawić w zmiennej {INTENT}."
        && /its reply/.test(rSaid) && pages[0].__get("notelessSaid")([]) === null
        && nb(pages[0].__get("refuseLine")(vRows[0])) === nb(vLines[0][0])
        && vRows.every((r) => !!r.go && r.go.section === "variables" && r.go.id === "SIGNOFF"),
    "fs4o a former spelling in a variable's words is said naming the variable, the rule and the language, and that line is the publish"
    + " direction; one naming no rule sends the author to the variable by name; English and Polish, in the designer's words: "
    + JSON.stringify({ rows: vRows.map((r) => r.why), go: vRows.map((r) => r.go), vLines, vSaid, bareSaid }));
  /* A marker line already held by a reply of one text: no desk opens such a catalog, so the publish itself refuses it whatever the note
     says, writes nothing, and the cover's sentence names the line and the reply, in the designer's words. */
  const held = await openRows("held", (dd) => { dd.cards[0].body.en = "Body.\n[step]\nMore."; });
  const heldAt = path.join(SCRATCH, "held"), heldOut = path.join(SCRATCH, "held-out"), heldRow = held.rows.find((r) => /bodyShape is plain/.test(r.why)) || {};
  fs.mkdirSync(heldOut, { recursive: true });
  const heldPub = await publishFull({ project: heldAt, folder: heldOut, override: "It can go out as it is.", now: "2026-01-10T10:00:00.000Z" }).then((d) => ({ rev: d.rev }), (e) => ({ refusal: e.refusal, message: e.message }));
  const planRows = ((await S.publishPlan(heldAt, {})).lint || {}).rows || [];
  const heldSays = pages.map((P) => nb(P.__get("notelessSaid")(planRows)));
  const HELD_EN = "The line [step] in the reply “" + held.d.cards[0].title.en + "” marks a step or an alternative, but that reply is a single text. No desk could open the catalog, so it cannot go out with a note. Change or remove that line.";
  const HELD_PL = "Wiersz [step] w odpowiedzi „" + held.d.cards[0].title.en + "” oznacza krok albo wariant, a ta odpowiedź to jeden tekst. Żadne stanowisko nie otworzyłoby tego katalogu, więc nie można go opublikować z notatką. Należy zmienić albo usunąć ten wiersz.";
  check(heldPub.refusal === "lint" && String(heldPub.message).indexOf(HELD_EN) >= 0 && fs.readdirSync(heldOut).length === 0 && noteless(heldRow.why)
        && heldSays[0] === HELD_EN && heldSays[1] === HELD_PL,
    "fs4p a marker line already held by a reply of one text is published over by no note: the publish refuses and writes nothing, and the cover says so in English and Polish: "
    + JSON.stringify({ publish: heldPub, out: fs.readdirSync(heldOut), why: heldRow.why, heldSays }));
  const ownRows = await openRows("own", (dd) => { dd.variables = { list: [{ name: "LINE", rules: [{ when: [], write: { en: "the help line", pl: "infolinia" } }] }] };
    dd.cards[0].body.en += " Call {LINE} or {LINE:a|b} or {LINEX}."; });
  const ownWhy = ownRows.rows.filter((r) => /\{LINE/.test(r.why)).map((r) => r.why);
  check(ownWhy.length === 1 && /\{LINEX\} is not a variable the desk fills/.test(ownWhy[0]),
    "fs4i a reply naming the catalog's own variable, bare or inline, is no finding; CONTROL: a name it does not define still is: " + JSON.stringify(ownWhy));
  const enZ = await openRows("en-z", (dd) => { dd.cards[0].body.en += " Hello, {Z} {SCENARIO_INSTRUMENTAL}."; });
  const enZRow = enZ.rows.find((r) => /\{Z\}/.test(r.why)) || {};
  const DELETE_IT = "{OLD} is no longer a variable. Outside Polish nothing takes its place, so delete it.";
  check(/^card \S+ \(en\): \{Z\} is no longer a variable\. Outside Polish nothing takes its place, so delete it\.$/.test(enZRow.why || "")
        && enZRow.severity === "error" && enZRow.said && enZRow.said.frame === DELETE_IT && enZRow.go && enZRow.go.lang === "en"
        && langText.indexOf(JSON.stringify(DELETE_IT) + ":\n      " + JSON.stringify("{OLD} nie jest już zmienną. Poza polskim nic jej nie zastępuje, więc należy ją usunąć.")) >= 0,
    "fs4h a {Z} outside Polish is said as one to delete, since there it goes with the space after it: " + JSON.stringify({ why: enZRow.why, said: enZRow.said }));
  const zz = await openRows("zze", (dd) => { dd.cards[0].body.pl += " Pomoc z {SCENARIO_INSTRUMENTAL}, ze {SCENARIO_INSTRUMENTAL} i Z {SCENARIO_INSTRUMENTAL}."; });
  const oz = await openRows("o", (dd) => { dd.cards[0].body.pl += " Pytanie o {SCENARIO_INSTRUMENTAL}."; });
  check(zz.rows.filter((r) => r.card === zz.d.cards[0].id).length === 0
        && oz.rows.some((r) => r.card === oz.d.cards[0].id && /^card 1: Polish body puts a bare "o" in front of \{SCENARIO_INSTRUMENTAL\}/.test(r.why))
        && !/Write a plain z there/.test(langText),
    "fs4b z, ze and Z written before {SCENARIO_INSTRUMENTAL} are no finding, and no Studio words ask for a plain z; CONTROL: an o there is"
    + " still the pinned lint's: " + JSON.stringify({ zz: zz.rows.map((r) => r.what), o: oz.rows.map((r) => [r.why, r.card]), lang: /Write a plain z there/.test(langText) }));
  const oLine = oz.rows.find((r) => r.card === oz.d.cards[0].id) || {};
  const oFrame = "Polish text puts \"{WORDS}\" in front of {TOKEN}, but the instrumental follows z. Write z there, or rephrase the sentence";
  check(oLine.said && oLine.said.frame === oFrame && oLine.said.vars.WORDS === "o" && oLine.said.vars.TOKEN === "{SCENARIO_INSTRUMENTAL}"
        && oLine.what === say(oFrame, oLine.said.vars)
        && langText.indexOf(JSON.stringify(oFrame) + ":\n      " + JSON.stringify("treść polska ma \"{WORDS}\" przed {TOKEN}, a narzędnik stoi tu po z. Należy wpisać tam z albo przeredagować zdanie")) >= 0,
    "fs4e the pinned lint's line about another preposition before {SCENARIO_INSTRUMENTAL} is said in the designer's words, English and Polish: "
    + JSON.stringify({ said: oLine.said, what: oLine.what }));
  const named = lintCatalog(rehash(Object.assign(JSON.parse(JSON.stringify(base)),
    { variables: { list: [{ name: "TOPIC", rules: [{ when: [], write: { en: "x", pl: "y" } }] }] } }))).errors;
  const namedSaid = named.map((l) => displayLintSaid(lintSaid(l)));
  check(named.length === 1 && namedSaid[0] && namedSaid[0].frame === SENTENCE && namedSaid[0].vars.OLD === "{TOPIC}"
        && namedSaid[0].vars.NEW === "{SCENARIO_NOMINATIVE}" && say(lintSaid(named[0]).frame, lintSaid(named[0]).vars) === named[0],
    "fs4c a variable named TOPIC is the pinned reader's line, said in the same sentence: " + JSON.stringify({ named, namedSaid }));
  const inWords = await openRows("words", (dd) => { dd.variables = { list: [{ name: "GREET", rules: [{ when: [],
    write: { pl: "piszemy z {INTENT}", en: "about {TOPIC:the matter}" } }] }] }; });
  const wordRows = inWords.rows.filter((r) => /^variables GREET rule 1 \((?:pl|en)\): /.test(r.why));
  /* A variable's words name the rule and the language, in the designer's sentence (rename review 15). */
  const IN_RULE = "{OLD} is no longer a variable. It stands in {VAR}, rule {N}, in {LANG}: write {NEW} there.";
  const ruleOf = (r) => r.said && r.said.frame === IN_RULE && r.said.vars.VAR === "{GREET}" && r.said.vars.N === "1" ? r.said.vars.OLD + ">" + r.said.vars.NEW : "";
  check(wordRows.length === 2 && wordRows.every((r) => r.severity === "error" && r.what === say(IN_RULE, r.said.vars))
        && wordRows.map(ruleOf).sort().join(" ") === "{INTENT}>{SCENARIO_INSTRUMENTAL} {TOPIC:the matter}>{SCENARIO_NOMINATIVE:the matter}",
    "fs4f a former spelling in a variable's words is one error each, naming the variable, the rule and the language: " + JSON.stringify(inWords.rows.map((r) => r.why)));
  /* A scenario's forms are written into a reply ({SCENARIO_NOMINATIVE}, {SCENARIO_INSTRUMENTAL}, {ACTION}), so a former spelling in one
     reaches the customer as written: one error each, no note publishes over it, and its Jump opens the scenario in that language. */
  const forms = await openRows("forms", (dd) => { const t = dd.tags[1];
    t.topic.en = "seat {INTENT}"; t.clause.pl = "rezerwacją {TOPIC:sprawy}"; t.action = { en: "booked {Z} it" }; });
  const formRows = forms.rows.filter((r) => /^tag /.test(r.why) && /no longer a/.test(r.why));
  const formOf = (field, lang) => formRows.find((r) => r.go && r.go.field === field && r.go.lang === lang) || {};
  const fTopic = formOf("topic", "en"), fClause = formOf("clause", "pl"), fAction = formOf("action", "en");
  check(formRows.length === 3 && formRows.every((r) => r.severity === "error" && noteless(r.why) && r.card === null
          && r.go.section === "intents" && r.go.id === req.id && r.what === say(r.said.frame, r.said.vars))
        && newOf(fTopic) === "{INTENT}>{SCENARIO_INSTRUMENTAL}" && newOf(fClause) === "{TOPIC:sprawy}>{SCENARIO_NOMINATIVE:sprawy}"
        && fAction.said && fAction.said.frame === DELETE_IT && fAction.said.vars.OLD === "{Z}"
        && fTopic.why === "tag " + req.id + " topic (en): {INTENT} is no longer a token. Write {SCENARIO_INSTRUMENTAL} in its place.",
    "fs4j a former spelling in a scenario's nominative, instrumental or action is one error each in the same sentence, published over by no"
    + " note, its Jump opening the scenario in that language: " + JSON.stringify(formRows.map((r) => [r.why, r.go, r.said && r.said.frame])));
  const tagLine = lintCatalog(rehash(Object.assign(JSON.parse(JSON.stringify(base)), { tags: [shelf, { id: req.id, kind: "request" }] }))).errors;
  const tagSaid = tagLine.map((l) => displayLintSaid(lintSaid(l)));
  check(tagLine.length === 1 && tagSaid[0] && tagSaid[0].frame === "scenario {ID}: neither a nominative nor an instrumental in {LANG}, the primary language"
        && tagSaid[0].vars.ID === req.id && tagSaid[0].vars.LANG === "en",
    "fs4d a scenario with neither form in the primary language is the pinned reader's line, said in Studio's words for it: "
    + JSON.stringify({ tagLine, tagSaid }));

  /* The former spellings' plants, each in a scratch copy; FORMAT_SAID_ONLY is set there and the copy runs every leg. */
  copyPlants({
    root: ROOT, self: fileURLToPath(import.meta.url), label: "format-said", onlyVar: "FORMAT_SAID_ONLY", check, timeout: 300000,
    skip: (line) => { asserted++; process.stdout.write("  skip " + line + "\n"); },
    plants: [
      { mark: "lint-retired-map", leg: "fs4a", rel: "src/placeholders.mjs", line: 'const RETIRED = { INTENT: "{SCENARIO_INSTRUMENTAL}", TOPIC: "{SCENARIO_INSTRUMENTAL}", Z: "z" };' },
      { mark: "lint-retired", leg: "fs4a", rel: "src/placeholders.mjs", line: "        if (false) {" },
      { mark: "lint-retired-words", leg: "fs4f", rel: "src/placeholders.mjs", line: "          || true) return raw;" },
      { mark: "lint-z-outside-polish", leg: "fs4h", rel: "src/placeholders.mjs", line: 'const retiredAs = (name, args, code) => (RETIRED[name] === "z" ? "z"' },
      { mark: "noteless", leg: "fs4g", rel: "src/placeholders.mjs", line: "const noteless = () => false;" },
      { mark: "publish-noteless", leg: "fs4p", rel: "src/publish.mjs", line: "  const unnoted = [];" },
      { mark: "noteless-code", leg: "fs4k", rel: "src/placeholders.mjs", line: "const NOTELESS = /^(?:card \\S+ \\([a-z]{2,3}\\)|tag \\S+ (?:clause|topic|action) \\([a-z]{2,3}\\)|variables [A-Za-z0-9_]+): \\{[A-Za-z][A-Za-z0-9_]*(?::[^{}]*)?\\} is no longer a (?:token|variable)\\./;" },
      { mark: "lint-own-variable", leg: "fs4i", rel: "src/placeholders.mjs", line: "        void own;" },
      { mark: "lint-retired-forms", leg: "fs4j", rel: "src/placeholders.mjs", line: "    return;" },
      { mark: "unreadable-said", leg: "fs4l", rel: "src/lint-said.mjs", line: "    if (false) void m;" },
      { mark: "lint-z-args", leg: "fs4n", rel: "src/placeholders.mjs", line: "const retiredSpelling = (name) => Object.prototype.hasOwnProperty.call(RETIRED, name);" },
      { mark: "lint-variable-rule", leg: "fs4f", rel: "src/placeholders.mjs", line: "        out.push({ variable: d.name, code, raw, near: null, platform: false, retired });" },
      { mark: "lint-variable-said", leg: "fs4o", rel: "src/lint-said.mjs", line: "  if (false)" },
      { mark: "noteless-ruled", leg: "fs4o", rel: "ui/app.js", line: "      : false ? \"\"" },
      { mark: "noteless-variables", leg: "fs4o", rel: "ui/app.js", line: "    const inVariables = false;" },
      { mark: "lint-await-why", leg: "fs4m", rel: "ui/app.js", line: "      why: g ? g.why : n ? n.why : r.whySaid ? saidText(r.whySaid) : r.why," },
      { mark: "lint-clause-empty", leg: "fs4m", rel: "src/lint-said.mjs", line: '    if (m && names.indexOf(m[1]) >= 0) { order.push(m[1]); return "([^]+?)"; }' },
      { mark: "up-problems-said", leg: "fs4l", rel: "src/studio.mjs", line: "    problemsSaid: u.problems.map(() => null)," },
    ],
  });

  process.stdout.write("\nformat-said  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  if (asserted !== EXPECTED) {
    process.stderr.write("format-said  expected " + EXPECTED + " assertions, ran " + asserted + "\n");
    failed++;
  }
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "format-said");
  else process.stdout.write("format-said  kept " + SCRATCH + "\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write("format-said  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
