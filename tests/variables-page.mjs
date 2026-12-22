/* THE VARIABLES PAGE AND A CARD USING VARIABLES: node tests/variables-page.mjs [--keep].
 *
 * The most sensible name is "A Rules, read as a mail filter's"; and agreed on
 * 2, a card using variables, in Studio's editor. The design is the designer's sheet of that day, the words the copywriter's
 * (the office draft), whose pairs WORDS below copies so that a word changed in either
 * place without the other reddens 1a. What a rule writes is the pinned engine's variables.js, loaded here as the page
 * loads it; nothing in this file restates a rule.
 *
 * The page runs on tests/page-stand-in.mjs over the real verbs of src/studio.mjs on a scratch project, as
 * tests/studio-about.mjs does. Markup, state and files only.
 *
 *   1  the words are the draft's pairs, English and Polish; the lint's three new lines have frames
 *   2  saveVariables writes the format's key whole, takes it away when emptied, and the engine's reader takes the file
 *   3  the page lists Etiuda's own in order and the team's under them, and opens one
 *   4  the team's address: a choice writes the engine's own rules for it, its examples are the engine's answer, and
 *      Back to Etiuda's own takes it away with an Undo that brings it back
 *   5  a variable made from nothing: its name refused until it is one, refused when taken, kept once it is; its rules
 *      added, conditioned, worded, moved and deleted, Otherwise last throughout
 *   6  the hours: a moved evening is kept, an order that cannot be is not, and Etiuda's own is said under it
 *   7  a card using variables: Insert variable, no list of its variables beside the text, and a token taken in where the { was
 *      typed
 *   8  the lint knows a team's token, says a short inline form, and lists no card's own address any more
 *  10  a variables save that lands takes back a forced close, as every other saver does
 *  11  Etiuda's own are the pinned engine's two lists, the address is {NAME_VOCATIVE}'s, and nothing offers {PAX}
 *  12  Polish only where the catalog declares Polish: the address's blocks by language, {NAME_GENITIVE} offered with Polish;
 *      and there the test customer's first name is written as the pinned desk writes it, by the customer's gender
 *  13  a catalog opened with {PAX} has it renamed {NAME_VOCATIVE}, every word a desk writes the same, as one change with an Undo
 *
 * WHAT IT CANNOT SEE, said rather than implied: layout, the menus' place, drag itself (the move is driven by its
 * function), the caret, focus, the contenteditable's own editing, and how any of it looks, which is the vendor's eye. A window
 * leg for those is "argued after midnight" in the report that added this file, not run.
 *
 * Node only, no window, no Electron. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import * as Engine from "../src/engine.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { loadEngineText, dropEngineText } from "./engine-text.mjs";
import { LINT_FRAMES, displayLintSaid } from "../src/lint-said.mjs";
import { DRAFT_FILE } from "../src/publish.mjs";
import { tokensMet } from "../src/placeholders.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { publishAt } from "./plain-publish.mjs";
import { licensedOpts } from "./licensed.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "variables-page");
const EXPECTED = 47 + 7 + 10 + 3 + 2 + 4 + 1 + 1 + 1 + 1 + 2 + 3 + 3 + 2 + 3 + 6 + 2 - 3 + 8;
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const el = (attrs, more) => Object.assign({ getAttribute: (k) => (attrs[k] == null ? null : attrs[k]) }, more || {});
const text = (h) => String(h || "").replace(/<[^>]*>/g, "").split("&quot;").join('"').split("&#39;").join("'")
  .split("&lt;").join("<").split("&gt;").join(">").split("&amp;").join("&");

/* The pinned engine's two modules as the page loads them: imported by the renderer, evaluated here, since this
   package is CommonJS and an ES module .js cannot be imported in node (src/engine.mjs v2BodyTools does the same). */
function engineVars() {
  const mod = (f, names) => new Function(fs.readFileSync(path.join(Engine.PINNED, "src", "modules", f), "utf8")
    .replace(/\nexport \{[\s\S]*$/, "\n") + "\nreturn {" + names.join(",") + "};")();
  const src = fs.readFileSync(path.join(Engine.PINNED, "src", "modules", "variables.js"), "utf8");
  const names = (/\nexport \{([\s\S]*)\};?\s*$/.exec(src) || [, ""])[1].split(",").map(s => s.trim()).filter(Boolean);
  return Object.assign(mod("variables.js", names), mod("polish.js", ["plVocative", "plGenitive", "plFirstName", "zForm"]));
}

/* THE COPYWRITER'S PAIRS, as the draft writes them. A key ending " ##" and a word is one English sentence with two Polish ones. */
const WORDS = [
  ["A1", "Variables", "Zmienne"],
  ["A3", "New variable", "Nowa zmienna"], ["A4", "Etiuda's own", "Wbudowane"], ["A5", "Your team's", "Własne"],
  ["A6", "None yet. A variable holds words a reply takes as it is copied.", "Jeszcze żadnej. Zmienna przechowuje słowa, które odpowiedź przyjmuje przy kopiowaniu."],
  ["A7", "Etiuda's own ##chip", "wbudowana"], ["A8", "your team's", "własna"], ["A9", "changed", "zmieniona"], ["A10", "new", "nowa"],
  ["A11", "A greeting by the hour", "Powitanie zależne od godziny"], ["A12", "The customer's name, to address them", "Imię klienta, gdy się do niego zwracamy"],
  ["A13", "The customer's full name", "Imię i nazwisko klienta"],
  ["A14", "Words by the customer's gender", "Słowa dobrane do płci klienta"], ["A15", "Words by the time of day", "Słowa dobrane do pory dnia"],
  ["A16", "The chosen scenario, worded for a sentence", "Wybrana sytuacja, w formie do zdania"], ["A17", "The chosen scenario's name", "Nazwa wybranej sytuacji"],
  ["A18", "The agent's name as customers see it", "Imię agenta widoczne dla klientów"], ["A19", "The agent's initials", "Inicjały agenta"],
  ["A20", "Who is on the chat, for a comment", "Kto jest na czacie, do komentarza"], ["A21", "What was done, for a comment", "Co zrobiono, do komentarza"],
  ["A23", "Back to Etiuda's own", "Przywróć ustawienia domyślne"], ["A24", "“{NAME}” is Etiuda's own again.", "Przywrócono ustawienia domyślne: „{NAME}”."],
  ["A25", "Delete", "Usuń"], ["A26", "Deleted “{NAME}”. ##variable", "Usunięto zmienną „{NAME}”."],
  ["A27", "Name, in capitals", "Nazwa wielkimi literami"], ["A28", "What it is for", "Do czego służy"],
  ["A29", "Capital letters and digits, starting with a letter.", "Wielkie litery i cyfry, na początku litera."],
  ["A30", "{VAR} is already a variable here.", "Zmienna {VAR} już tu jest."],
  ["A31", "How the team addresses customers", "Jak zespół zwraca się do klientów"], ["A32", "Polish replies", "Odpowiedzi po polsku"],
  ["A33", "First name ##address", "Po imieniu"], ["A34", "Pani or Pan, with the first name", "Pani lub Pan z imieniem"],
  ["A35", "Pani or Pan, with the surname", "Pani lub Pan z nazwiskiem"], ["A36", "No name", "Bez imienia"],
  ["A37", "English replies", "Odpowiedzi po angielsku"], ["A38", "Title and surname", "Tytuł i nazwisko"],
  ["A39", "The desk reads the customer's gender from the first name, and the agent corrects it in one click.", "Płeć klienta stanowisko odczytuje z imienia, a agent poprawia ją jednym kliknięciem."],
  ["A41", "Rules: the first that fits writes its words", "Reguły: słowa wstawia pierwsza pasująca"],
  ["A42", "If", "Jeśli"], ["A43", "Write", "Wstaw"], ["A44", "or", "lub"], ["A45", "and", "i"], ["A46", "Add a condition", "Dodaj warunek"],
  ["A47", "Otherwise", "W innym razie"], ["A48", "Add a rule", "Dodaj regułę"], ["A49", "Rule {N}", "Reguła {N}"],
  ["A50", "Drag to change the order", "Przeciągnij, aby zmienić kolejność"], ["A51", "Remove this rule", "Usuń tę regułę"],
  ["A52", "Choose a condition", "Wybierz warunek"], ["A53", "Etiuda's own: {VALUE}", "Domyślnie: {VALUE}"], ["A54", "left blank", "puste"],
  ["A55", "The clock", "Zegar"], ["A56", "Time", "Godzina"], ["A57", "Day of the week", "Dzień tygodnia"], ["A58", "Date", "Data"],
  ["A59", "Time of day", "Pora dnia"], ["A60a", "The reply", "Odpowiedź"], ["A60b", "Language", "Język"], ["A61", "The customer", "Klient"],
  ["A62", "Full name", "Imię i nazwisko"], ["A63", "First name", "Imię"], ["A64", "Gender", "Płeć"], ["A65", "The chat", "Rozmowa"],
  ["A66", "Scenario, instrumental", "Sytuacja, narzędnik"], ["A67", "Number of scenarios", "Liczba sytuacji"], ["A68", "Scenario, nominative", "Sytuacja, mianownik"], ["A69", "The desk", "Stanowisko"],
  ["A70", "Agent", "Agent"], ["A71", "Role", "Rola"],
  ["A72", "is", "to"], ["A73", "is not", "to nie"], ["A74", "is one of", "jest wśród"], ["A75", "is before", "przed"], ["A76", "is after", "po"],
  ["A77", "is more than", "jest większa niż"], ["A78", "is less than", "jest mniejsza niż"], ["A79", "is set", "ma wartość"],
  ["A80", "is not set", "nie ma wartości"],
  ["A81", "male", "męska"], ["A82", "female", "żeńska"], ["A83", "nonbinary", "niebinarna"], ["A84", "morning", "ranek"],
  ["A85", "afternoon", "popołudnie"], ["A86", "evening", "wieczór"], ["A87", "not set ##value", "brak"],
  ["A88", "One picked", "Jedna wybrana"], ["A89", "Several picked", "Kilka wybranych"],
  ["A90", "The hours, shared with {DAYPART}", "Godziny pór dnia, wspólne z {DAYPART}"],
  ["A91", "Morning from", "Ranek od"], ["A92", "Afternoon from", "Popołudnie od"], ["A93", "Evening from", "Wieczór od"],
  ["A94", "first name, vocative", "imię w wołaczu"], ["A95", "first name", "imię"], ["A96", "surname", "nazwisko"],
  ["A97", "the chosen scenario in the instrumental", "wybrana sytuacja w narzędniku"], ["A98", "the chosen scenarios in the instrumental, joined with “and”", "wybrane sytuacje w narzędniku, połączone słowem „oraz”"],
  ["A99", "In a reply", "W odpowiedzi"], ["A100", "{WORDS} ({DAY}, {TIME})", "{WORDS} ({DAY}, {TIME})"],
  ["A101", "This reply's own words, rule by rule:", "Własne słowa odpowiedzi, reguła po regule:"],
  ["E1", "Insert variable", "Wstaw zmienną"], ["E2", "or type { in the text", "lub wpisz { w tekście"],
  ["E3", "words by gender", "słowa według płci"], ["E4", "words by the hour", "słowa według pory dnia"],
  ["E5", "As {NAME} would read them on {DAY} at {TIME}", "Tak przeczyta je {NAME}: {DAY}, {TIME}"],
  ["E7", "Another customer", "Inny klient"],
  /* E8 to E10, the inline form's lines beside the text, went with the list of variables (the owner's ruling). */
  ["L1", "This reply gives {VAR} fewer words than it has rules; the rest write the first.", "Ta odpowiedź podaje dla {VAR} mniej słów, niż zmienna ma reguł; w pozostałych wstawiane są pierwsze."],
  ["L2", "This reply gives {GENDER} no words for nonbinary, so for a nonbinary customer the desk leaves that place to the agent.", "Ta odpowiedź nie podaje słów {GENDER} dla płci niebinarnej, więc przy płci niebinarnej stanowisko zostawi to miejsce agentowi."],
  ["N1", "The customer's name in the genitive", "Imię klienta w dopełniaczu"],
  ["N2", "The customer's first name, as written", "Imię klienta bez odmiany"], ["N3", "first name, genitive", "imię w dopełniaczu"],
];

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const made = await S.newProject(root, "Variables page", [{ code: "pl" }, { code: "en" }]);
  const dir = made.dir;
  const shelf = (await S.addTag(dir, "shelf", { pl: "Dostawa", en: "Delivery" })).tag.id;
  const late = (await S.addTag(dir, "request", { pl: "opóźnioną dostawą", en: "a late delivery" })).tag.id;
  const back = (await S.addTag(dir, "request", { pl: "zwrotem", en: "a return" })).tag.id;
  const cardId = (await S.addCard(dir, shelf, "Spóźnienie", "{GREET}, {NAME_VOCATIVE}.")).card.id;
  const draftAt = () => path.join(dir, JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8")).draft || DRAFT_FILE);
  const file = () => JSON.parse(fs.readFileSync(draftAt(), "utf8"));
  const VARS = engineVars();

  const api = {
    saveVariables: (d, v) => wire(S.saveVariables(d, v)),
    saveCard: (d, i, p) => wire(S.saveCard(d, i, p)),
    saveFacts: (d, t) => wire(S.saveFacts(d, t)),
    undoBulk: (d) => wire(S.undoBulk(d)),
    cardHistory: (d, i) => wire(S.cardHistory(d, i)),
    renameVariable: (d, from, to) => wire(S.renameVariable(d, from, to)),
    putVariable: (d, o) => wire(S.putVariable(d, o)),
    deleteVariable: (d, n) => wire(S.deleteVariable(d, n)),
    changedSince: (d) => wire(S.changedSince(d)),
    close: async () => ({ ok: true }),
    open: (d) => wire(S.openProject(d)), proposals: async () => ({}),
  };
  const pageIn = (uiLang) => {
    const home = loadPage({ api, uiLang, vars: VARS });
    return { home, P: home.page };
  };
  const openIn = async (P, section) => {
    const open = await wire(S.openProject(dir));
    Object.assign(P.S, { open, screen: "project", section: section || "variables", lang: "both" });
    return open;
  };

  /* ---- 1. THE WORDS ------------------------------------------------------------------------------------------------ */
  {
    const en = pageIn("en").P, pl = pageIn("pl").P;
    const off = WORDS.filter(([, e, p]) => en.T(e) !== e.replace(/ ##[a-z]+$/, "") || pl.T(e) !== p).map(r => r[0]);
    check(off.length === 0, "1a each of the draft's " + WORDS.length + " pairs is ui/lang.js's, English as written and Polish as written"
      + (off.length ? "; off: " + off.join(", ") : ""));
    const frames = LINT_FRAMES.map(([frame]) => displayLintSaid({ frame }).frame);
    check(["L1", "L2"].every(id => frames.indexOf(WORDS.find(w => w[0] === id)[1]) >= 0)
          && !frames.some((f) => f.indexOf("{PAX}") >= 0),
      "1b the lint's two lines are frames, so a Polish screen says them, and no frame names {PAX}");
    check(en.T("Etiuda's own ##chip") === "Etiuda's own" && pl.T("Etiuda's own") === "Wbudowane" && pl.T("Etiuda's own ##chip") === "wbudowana",
      "1c one English sentence, two Polish ones: the word after ## tells them apart and is never shown");
  }

  /* ---- 2. THE VERB ------------------------------------------------------------------------------------------------- */
  {
    const v = { list: [{ name: "REPLYBY", about: "When our email will come", rules: [
      { name: "Courier", when: [{ fact: "intent", op: "oneof", value: [late] }], write: { pl: "gdy kurier odpowie", en: "as soon as the courier answers" } },
      { when: [], write: { pl: "w ciągu godziny", en: "within the hour" } }] }] };
    const r = await wire(S.saveVariables(dir, v));
    const f = file();
    const V2 = Engine.v2BodyTools ? null : null; void V2;
    check(!r.error && JSON.stringify(f.variables) === JSON.stringify(v) && /^djb2:/.test(f.hash),
      "2a saveVariables writes the format's key whole and the draft's hash after it");
    const lint = r.lint || {};
    check(lint.errors === 0, "2b and the engine's reader, through the lint, takes the file: " + JSON.stringify({ errors: lint.errors, warnings: lint.warnings }));
    await wire(S.saveVariables(dir, { list: [] }));
    check(!("variables" in file()), "2c emptied, the key goes: a catalog that has no variables carries none");
  }

  /* ---- 3. THE PAGE --------------------------------------------------------------------------------------------------- */
  {
    const { home, P } = pageIn("en");
    await openIn(P);
    P.paint();
    const main = home.node("#main").innerHTML;
    check(text(main).indexOf("None yet. A variable holds words a reply takes as it is copied.") >= 0 && /<h1>Variables<\/h1>/.test(main)
          && /data-act="vr-new"/.test(main) && !/vr-open/.test(main),
      "3b the title, New variable, and the team's empty group saying what a variable is; none is open: " + JSON.stringify(text(main).slice(0, 300)));
    P.ACTS["vn-open"](el({ "data-id": "NAME_VOCATIVE" }));
    check(home.node("#main").innerHTML.indexOf("How the team addresses customers") >= 0, "3c {NAME_VOCATIVE} opened has the team's address at its head");
    const rail = home.node("#rail").innerHTML;
    check(/data-v="variables"[^>]*>.*Variables.*<span class="num">13<\/span>/.test(rail), "3d the rail's row, under Quick facts, counting 13");
  }

  /* ---- 4. THE TEAM'S ADDRESS ------------------------------------------------------------------------------------------ */
  {
    const { home, P } = pageIn("en");
    await openIn(P);
    P.S.vr = { name: "NAME_VOCATIVE" };
    P.paint();
    P.ACTS["vr-pax"](el({ "data-l": "pl", "data-v": "titleFirst" }));
    await P.flushVars();
    const want = VARS.varAddressRules("titleFirst", "first");
    check(JSON.stringify(file().variables) === JSON.stringify({ list: [{ name: "NAME_VOCATIVE", rules: want }] }),
      "4a Pani or Pan, with the first name, writes the engine's own rules for that choice");
    P.paint();
    const main = home.node("#main").innerHTML;
    const ex = [...main.matchAll(/<span class="vr-ex">([^<]*)<\/span>/g)].map(m => text(m[1]));
    check(ex.slice(3, 6).join("|") === "Anna: Pani Anno|Tomasz: Panie Tomaszu|Kim: Kim",
      "4b the choice's examples are the engine's answer for a female, a male and an open name (by the first name, never \"Państwo\" in one person's slot since engine 41b180d1): " + JSON.stringify(ex.slice(3, 6)));
    P.ACTS["vr-pax"](el({ "data-l": "en", "data-v": "titleSurname" }));
    await P.flushVars();
    const pax = file().variables.list[0];
    check(pax.rules[0].write.en === "Mr {@surname}" && JSON.stringify(pax.rules) === JSON.stringify(VARS.varAddressRules("titleFirst", "titleSurname")),
      "4c English cards, Title and surname, joins the Polish choice in the same rules");
    await P.ACTS["vr-back"]();
    const bar = home.node("#undo").innerHTML;
    check(!("variables" in file()) && text(bar).indexOf("“The customer's name, to address them” is Etiuda's own again.") >= 0 && /data-act="card-undo"/.test(bar),
      "4d Back to Etiuda's own takes the rules away, and the bar says so with an Undo: " + JSON.stringify(text(bar)));
    await P.ACTS["card-undo"]();
    await P.flushVars();
    check(file().variables && file().variables.list[0].name === "NAME_VOCATIVE" && P.S.undo === null, "4e and Undo brings them back");
    await P.ACTS["vr-back"](); P.S.undo = null;
  }

  /* ---- 5. A VARIABLE MADE FROM NOTHING ---------------------------------------------------------------------------------- */
  {
    const { home, P } = pageIn("en");
    await openIn(P);
    P.paint();
    P.ACTS["vr-new"]();
    const nameEl = (v) => el({ "data-vr": "name" }, { value: v, parentNode: { querySelector: () => null }, insertAdjacentHTML() {} });
    P.vrInput(nameEl("replyBy"));
    const bad = P.vrNameSaid("replyBy", null), taken = P.vrNameSaid("GREET", null);
    check(!file().variables && bad === "Capital letters and digits, starting with a letter."
          && taken === "{GREET} is already a variable here.",
      "5a a name that will not do is said and nothing is written; a name taken is said too");
    P.vrInput(nameEl("REPLYBY"));
    await P.flushVars();
    const made = (file().variables || { list: [] }).list.find(d => d.name === "REPLYBY");
    check(!!made && P.S.vr.name === "REPLYBY" && made.rules.length === 2 && made.rules[1].when.length === 0,
      "5b once it is a name it is kept, with one empty rule and Otherwise");
    P.ACTS["vr-fact"](el({ "data-act": "vr-fact", "data-ri": "0", "data-ci": "0", "data-v": "intent" }));
    P.vrInput(el({ "data-vr": "op", "data-ri": "0", "data-ci": "0" }, { value: "oneof" }));
    P.vrInput(el({ "data-vr": "oneof-add", "data-ri": "0", "data-ci": "0" }, { value: back }));
    P.vrInput(el({ "data-vr": "oneof-add", "data-ri": "0", "data-ci": "0" }, { value: back }));
    const wnode = { childNodes: [{ nodeType: 3, nodeValue: "jutro, " },
      { nodeType: 1, nodeName: "SPAN", getAttribute: (k) => (k === "data-w" ? "first-voc" : null), childNodes: [] }] };
    P.vrInput(el({ "data-vr": "write", "data-ri": "0", "data-l": "pl" }, wnode));
    P.ACTS["vr-rule-add"]();
    P.ACTS["vr-fact"](el({ "data-act": "vr-fact", "data-ri": "1", "data-ci": "0", "data-v": "weekday" }));
    await P.flushVars();
    let d = file().variables.list.find(x => x.name === "REPLYBY");
    check(JSON.stringify(d.rules[0].when) === JSON.stringify([{ fact: "intent", op: "oneof", value: [late, back] }])
          && d.rules[0].write.pl === "jutro, {@first-voc}" && d.rules.length === 3
          && JSON.stringify(d.rules[1].when) === JSON.stringify([{ fact: "weekday", op: "is", value: 6 }]),
      "5c a condition chosen, its comparison turned to one of, a value added once however often it is offered, the words with the desk's own chip, a second rule: "
      + JSON.stringify(d.rules.slice(0, 2)));
    P.vrMoveRule(1, 0);
    await P.flushVars();
    d = file().variables.list.find(x => x.name === "REPLYBY");
    const moved = d.rules[0].when[0].fact === "weekday" && d.rules[2].when.length === 0;
    P.vrMoveRule(0, 2);
    await P.flushVars();
    d = file().variables.list.find(x => x.name === "REPLYBY");
    check(moved && d.rules[2].when.length === 0 && d.rules[1].when[0].fact === "weekday",
      "5d a rule dragged up moves, and one dragged past the end stops above Otherwise, which stays last");
    P.paint();
    const main = home.node("#main").innerHTML;
    check(/<span class="chip vr-w" contenteditable="false" data-w="first-voc">first name, vocative<\/span>/.test(main)
          && main.indexOf(">Otherwise<") >= 0 && main.indexOf('title="Drag to change the order"') >= 0,
      "5e the words show the chip by its name, Otherwise heads the last rule, and a rule can be dragged");
    await P.ACTS["vr-del"]();
    check(!(file().variables || { list: [] }).list.some(x => x.name === "REPLYBY") && text(home.node("#undo").innerHTML).indexOf("Deleted “{REPLYBY}”.") >= 0,
      "5f Delete takes it away, with an Undo");
    await P.ACTS["card-undo"](); await P.flushVars(); P.S.undo = null;

    // 5g: typing HOURS letter by letter keeps one variable, HOURS, with the field still focused
    P.ACTS["vr-new"]();
    const mainBefore = home.node("#main").innerHTML;
    ["H", "HO", "HOU", "HOUR", "HOURS"].forEach((s) => {
      P.vrInput(nameEl(s));
    });
    await P.flushVars();
    const list = (file().variables || { list: [] }).list;
    const hoursCount = list.filter((x) => x.name === "HOURS").length;
    const hCount = list.filter((x) => x.name === "H").length;
    const mainAfter = home.node("#main").innerHTML;
    check(hoursCount === 1 && hCount === 0 && list.length === 2 && P.S.vr.name === "HOURS" && mainAfter === mainBefore,
      "5g typing HOURS letter by letter keeps one variable, HOURS, with no intermediate variables and no repaint dropping focus");

    // 5r: a former token's name typed letter by letter (rename review 12) is refused with a usable correction and leaves no INTEN behind
    P.ACTS["vr-new"]();
    const before5r = JSON.stringify(((file().variables || { list: [] }).list || []).map((x) => x.name));
    ["I", "IN", "INT", "INTE", "INTEN", "INTENT"].forEach((s) => { P.vrInput(nameEl(s)); });
    await P.flushVars();
    const after5r = JSON.stringify(((file().variables || { list: [] }).list || []).map((x) => x.name));
    const said5r = P.vrNameSaid("INTENT", null);
    check(after5r === before5r && !!P.S.vr.fresh && P.S.vr.name === "" && /\{INTENT\}/.test(said5r),
      "5r a former token's name is refused, and the letters typed on the way leave no definition: "
      + JSON.stringify({ before5r, after5r, said5r, name: P.S.vr.name }));
    P.vrInput(nameEl("INTENT_X"));
    await P.flushVars();
    check(((file().variables || { list: [] }).list || []).some((x) => x.name === "INTENT_X") && P.S.vr.name === "INTENT_X",
      "5s typing on past the refused name keeps the variable as typed");
    /* 5t: once the field is left, a later refused name puts the variable back to INTENT_X, the name it had when that typing began */
    P.vrNameLeave({ target: nameEl("INTENT_X") });
    P.vrInput(nameEl("INTENT"));
    await P.flushVars();
    const after5t = ((file().variables || { list: [] }).list || []).map((x) => x.name);
    check(after5t.indexOf("INTENT_X") >= 0 && P.S.vr.name === "INTENT_X" && !P.S.vr.fresh,
      "5t a name refused after the field was left puts back the name the variable had when that typing began, never an older one: "
      + JSON.stringify({ after5t, name: P.S.vr.name }));
    await P.ACTS["vr-del"](); P.S.undo = null; P.S.vr.name = "HOURS";

    // 5h: picking another variable while a new draft has text in it asks before discarding
    P.ACTS["vr-new"]();
    P.vrInput(nameEl("draftName"));
    P.ACTS["vr-open"](el({ "data-v": "NAME_VOCATIVE" }));
    const asked = P.S.cover === "vr-discard" && P.S.vr.fresh !== null && P.S.vr.name === "";
    P.ACTS["cover-close"]();
    const kept = P.S.cover === null && P.S.vr.fresh !== null && P.S.vr.name === "";
    P.ACTS["vr-open"](el({ "data-v": "NAME_VOCATIVE" }));
    P.ACTS["vr-discard-go"]();
    const gone = P.S.cover === null && P.S.vr.fresh === null && P.S.vr.name === "NAME_VOCATIVE";
    check(asked && kept && gone,
      "5h picking another variable while a draft has text asks before discarding, Cancel keeps the draft, and Discard opens the picked variable");

    // 5i: picking another variable on an empty draft opens without asking
    P.ACTS["vr-new"]();
    P.ACTS["vr-open"](el({ "data-v": "NAME_VOCATIVE" }));
    check(!P.S.cover && P.S.vr.fresh === null && P.S.vr.name === "NAME_VOCATIVE",
      "5i picking another variable on an empty draft opens without asking");

    // 5j (rename review 5): New variable pressed again over a draft with text asks first; Cancel keeps the draft, Confirm starts a new one
    const draftNow = () => JSON.stringify([P.S.vr.fresh, P.S.vr.typedName || ""]);
    P.ACTS["vr-new"]();
    P.vrInput(nameEl("draftKeep"));
    const typed = draftNow();
    P.ACTS["vr-new"]();
    const askedNew = P.S.cover === "vr-discard" && draftNow() === typed;
    P.ACTS["cover-close"]();
    const keptNew = P.S.cover === null && draftNow() === typed && P.S.vr.name === "";
    P.ACTS["vr-new"]();
    P.ACTS["vr-discard-go"]();
    const startedNew = P.S.cover === null && !!P.S.vr.fresh && draftNow() !== typed && !P.S.vr.typedName && P.S.vr.name === "";
    // and a Jump from Checks to a variable over such a draft asks the same, Cancel keeping it
    P.vrInput(nameEl("draftJump"));
    const typed2 = draftNow();
    P.ACTS.jump(el({ "data-sec": "variables", "data-id": "NAME_VOCATIVE" }));
    const askedJump = P.S.cover === "vr-discard" && draftNow() === typed2 && P.S.vr.name === "";
    P.ACTS["cover-close"]();
    const keptJump = P.S.cover === null && draftNow() === typed2 && P.S.vr.name === "";
    P.ACTS.jump(el({ "data-sec": "variables", "data-id": "NAME_VOCATIVE" }));
    P.ACTS["vr-discard-go"]();
    const wentJump = P.S.cover === null && P.S.vr.fresh === null && P.S.vr.name === "NAME_VOCATIVE";
    check(askedNew && keptNew && startedNew && askedJump && keptJump && wentJump,
      "5j New variable, or a Jump from Checks to a variable, over a draft with text asks before discarding it; Cancel keeps the draft: "
      + JSON.stringify({ askedNew, keptNew, startedNew, askedJump, keptJump, wentJump }));
  }

  /* ---- 6. THE HOURS --------------------------------------------------------------------------------------------------- */
  {
    const { home, P } = pageIn("en");
    await openIn(P);
    P.S.vr = { name: "GREET" };
    P.paint();
    P.vrInput(el({ "data-vr": "hour", "data-k": "evening" }, { value: "17:00" }));
    await P.flushVars();
    const kept = (file().variables || {}).hours;
    P.vrInput(el({ "data-vr": "hour", "data-k": "evening" }, { value: "11:00" }));
    await P.flushVars();
    check(kept && kept.evening === "17:00" && file().variables.hours.evening === "17:00",
      "6a an evening moved to 17:00 is kept, and one before the afternoon is not: " + JSON.stringify(file().variables.hours));
    P.S.vr = { name: null }; P.paint();
    const greeted = /changed/.test((/<tr[^>]*data-id="GREET"[^]*?<\/tr>/.exec(home.node("#main").innerHTML) || [""])[0]);
    P.S.vr = { name: "GREET" }; P.paint();
    const main = home.node("#main").innerHTML;
    check(text(main).indexOf("Etiuda's own: 18:00") >= 0 && greeted,
      "6b Etiuda's own hour is said under the moved one, and the list marks {GREET} changed");
    await P.ACTS["vr-back"](); P.S.undo = null;
    const left = file().variables || {};
    check(!left.hours && !(left.list || []).some(x => x.name === "GREET"), "6c Back to Etiuda's own puts the hours back");
  }

  /* ---- 7. A CARD USING VARIABLES --------------------------------------------------------------------------------------- */
  {
    await wire(S.saveVariables(dir, { list: [{ name: "NAME_VOCATIVE", rules: VARS.varAddressRules("titleFirst", "first") },
      { name: "REPLYBY", rules: [{ when: [{ fact: "gender", op: "is", value: "m" }], write: { pl: "jutro" } }, { when: [], write: { pl: "dziś" } }] }] }));
    /* The card's {NAME_VOCATIVE} is the team's address. */
    const { home, P } = pageIn("en");
    await openIn(P, "cards");
    P.S.sel = cardId;
    const ET = await loadEngineText();
    P.__set("CV2", ET.CV2);
    P.__set("TXT", { fill: ET.I.fill, greetTableOf: ET.G.greetTableOf, cardLang: ET.M.cardLang });
    const body = "{GREET}, {NAME_VOCATIVE}. Czy {GENDER:otrzymał Pan|otrzymała Pani} wiadomość {REPLYBY}? {NOPE}";
    const ed = P.editorHtml(P.cardById(cardId));
    check(ed.indexOf('data-act="vr-insert"') >= 0 && text(ed).indexOf("Insert variable") >= 0 && text(ed).indexOf("or type { in the text") >= 0,
      "7a under the text, Insert variable and the line beside it");
    /* No list of the card's variables (the owner's ruling): what a token writes is the preview's bubble alone. */
    const edV = String(P.editorHtml(Object.assign({}, P.cardById(cardId), { body: { pl: body, en: body } })));
    /* the editor drawn at all, its text field holding the body, so an empty answer cannot pass for one listing nothing */
    check(edV.indexOf('data-f="body"') >= 0 && edV.indexOf("{REPLYBY}") >= 0
      && edV.indexOf("data-chips") < 0 && edV.indexOf('class="chips"') < 0 && edV.indexOf("vr-inl") < 0,
      "7b the editor lists none of the card's variables and explains no inline form beside the text (moved: was 7b to 7e, the chips"
      + " with what each writes for the test customer, the inline form rule by rule, and Another customer turning them)");
    P.ACTS["vr-test"]();
    dropEngineText(ET);
    P.S.vrTest = 0;
    const menu = P.vrInsHtml("pl");
    const items = [...menu.matchAll(/data-act="vr-ins" data-v="([^"]+)"/g)].map(m => m[1]);
    check(items[0] === "REPLYBY" && items.indexOf("GREET") > 0 && text(menu).indexOf("words by gender") >= 0
          && text(menu).indexOf("As Anna Kowalska would read them on Tuesday at 17:20") >= 0,
      "7f the insert menu: the team's first, then Etiuda's own with what each writes now, read for the test customer");
    /* the { typed, then a variable chosen: the token takes the brace's place */
    const ta = { value: "Dzień dobry {", selectionStart: 13, selectionEnd: 13, focus() {}, setSelectionRange() {} };
    const doc = home.doc, was = doc.querySelector;
    doc.querySelector = (sel) => (/textarea\[data-f="body"\]/.test(sel) ? ta : was.call(doc, sel));
    P.S.vrIns = { l: "pl", brace: true, card: cardId };
    P.vrInsTake("NAME");
    doc.querySelector = was;
    check(ta.value === "Dzień dobry {NAME}" && P.cardById(cardId).body.pl === "Dzień dobry {NAME}" && P.S.vrIns === null,
      "7g a variable chosen after a typed { takes the brace's place, and the card keeps the text");
    await P.flush();
  }

  /* ---- 8. THE LINT --------------------------------------------------------------------------------------------------- */
  {
    await wire(S.saveCard(dir, cardId, { body: { pl: "{REPLYBY:a} {GENDER:Pan|Pani}, {NAME_VOCATIVE}" } }));
    const r = await wire(S.saveVariables(dir, file().variables));
    const open = await wire(S.openProject(dir));
    const lines = JSON.stringify(open.lint);
    check(lines.indexOf("{REPLYBY} in the") < 0 && lines.indexOf("fewer words than it has rules") >= 0
          && lines.indexOf("no words for nonbinary") >= 0 && !r.error,
      "8a the lint knows the team's token, says the short inline form and the missing nonbinary word");
    await wire(S.saveCard(dir, cardId, { body: { pl: "Pytanie od {NAME_GENITIVE}" } }));
    const f = file(); const c = f.cards.find(x => x.id === cardId); c.paxOwn = 1;
    delete f.hash; fs.writeFileSync(draftAt(), JSON.stringify(f));
    const open2 = await wire(S.openProject(dir));
    check(!open2.error && JSON.stringify(open2.lint).indexOf("by hand") < 0 && JSON.stringify(open2.lint).indexOf("{NAME_GENITIVE} in the") < 0,
      "8b a card whose own address field is set is no finding, since the desk reads none, and {NAME_GENITIVE} is a token the desk fills");
  }

  /* ---- 9. POLISH --------------------------------------------------------------------------------------------------- */
  {
    const { home, P } = pageIn("pl");
    await openIn(P);
    P.S.vr = { name: "NAME_VOCATIVE" };
    P.paint();
    let t = text(home.node("#main").innerHTML);
    P.S.vr = { name: null }; P.paint();
    t += text(home.node("#main").innerHTML);
    check(t.indexOf("Zmienne") >= 0 && t.indexOf("Wbudowane") >= 0 && t.indexOf("wbudowana") >= 0 && t.indexOf("Po imieniu") >= 0
          && t.indexOf("Jak zespół zwraca się do klientów") >= 0 && t.indexOf("W innym razie") >= 0,
      "9a the page speaks Polish whole, the group and the chip each in their own form");
  }

  /* ---- 10. A SAVE THAT LANDS UNFORCES THE NEXT CLOSE --------------------------------------------------------------
     A close the disk refused sets closeForced, so the next close sends once more and goes whatever the answer. A save
     that lands afterwards has to take that back, or the close after a second refusal drops the refused edit without
     the held close first. The card, facts, tag and project savers did; the variables' did not (board 858, P7). Driven
     on the stand-in with the flag set and the verb answering yes; the facts' saver is the control. */
  {
    const yes = { saveVariables: async () => ({ error: null }), saveFacts: async () => ({ error: null, facts: "" }) };
    const after = async (flush, slot, job) => {
      const P = loadPage({ api: yes, uiLang: "en", vars: VARS }).page;
      P.__set("closeForced", true); P.__set(slot, job);
      const done = await P[flush]();
      return { done, forced: P.__get("closeForced") };
    };
    const vars = await after("flushVars", "varsPending", { dir: "d", variables: {} });
    const facts = await after("flushFacts", "factsPending", { dir: "d", text: "" });
    check(facts.done === true && facts.forced === false,
      "10a CONTROL: a facts save that lands takes the forced close back: " + JSON.stringify(facts));
    check(vars.done === true && vars.forced === false,
      "10b a variables save that lands takes the forced close back, as the facts' does: " + JSON.stringify(vars));
  }

  /* ---- 11. THE NAMES ------------------------------------------------------------------------------------------------- */
  {
    const { home, P } = pageIn("en");
    await openIn(P);
    const got = (n) => { try { return P.__get(n); } catch (e) { return undefined; } };
    const own = got("VR_OWN"), editable = got("VR_EDITABLE"), bare = got("ML_BARE"), args = got("ML_ARGS");
    check(JSON.stringify(own) === JSON.stringify(VARS.VAR_BUILTIN_NAMES) && JSON.stringify(editable) === JSON.stringify(VARS.VAR_BUILTIN_EDITABLE)
          && [own, editable, bare, args].every((l) => Array.isArray(l) && l.indexOf("PAX") < 0),
      "11a Etiuda's own and the ones a catalog may set are the pinned engine's two lists, and neither they nor the field hints offer {PAX}: "
      + JSON.stringify({ own, editable }));
    P.S.vr = { name: null }; P.paint();
    const main = home.node("#main").innerHTML, menu = P.vrInsHtml("pl");
    const listed = [...main.matchAll(/data-act="vn-open" data-id="([^"]+)"/g)].map((m) => m[1]);
    const offered = [...menu.matchAll(/data-act="vr-ins" data-v="([^"]+)"/g)].map((m) => m[1]);
    check(["NAME_VOCATIVE", "NAME_GENITIVE", "NAME_NOMINATIVE", "NAME"].every((n) => listed.indexOf(n) >= 0 && offered.indexOf(n) >= 0)
          && listed.indexOf("PAX") < 0 && offered.indexOf("PAX") < 0 && text(main).indexOf("{PAX}") < 0
          && text(menu).indexOf("{NAME_GENITIVE}Anny") >= 0 && text(menu).indexOf("{NAME_NOMINATIVE}Anna") >= 0,
      "11b the list and Insert variable offer the four names, each with what it writes for Anna, and {PAX} nowhere: " + JSON.stringify(offered));
  }

  /* ---- 12. POLISH ONLY WHERE DECLARED ------------------------------------------------------------------------------------ */
  {
    const pageOn = async (langsOf) => {
      const m = await S.newProject(root, "Only " + langsOf.join(" "), langsOf.map((code) => ({ code })));
      const { home, P } = pageIn("en");
      const open = await wire(S.openProject(m.dir));
      Object.assign(P.S, { open, screen: "project", section: "variables", lang: "both", vr: { name: "NAME_VOCATIVE" } });
      P.paint();
      const main = home.node("#main").innerHTML;
      P.S.vr = { name: null }; P.paint();
      const list = home.node("#main").innerHTML;
      return { t: text(main), listed: [...list.matchAll(/data-act="vn-open" data-id="([^"]+)"/g)].map((x) => x[1]),
        offered: [...P.vrInsHtml(langsOf[0]).matchAll(/data-act="vr-ins" data-v="([^"]+)"/g)].map((x) => x[1]),
        rail: (/data-v="variables"[^>]*>.*?<span class="num">(\d+)<\/span>/.exec(home.node("#rail").innerHTML) || [])[1] };
    };
    const en = await pageOn(["en"]);
    check(en.t.indexOf("English replies") >= 0 && en.t.indexOf("Polish replies") < 0 && en.t.indexOf("Pani or Pan") < 0
          && en.listed.indexOf("NAME_GENITIVE") < 0 && en.offered.indexOf("NAME_GENITIVE") < 0 && en.listed.indexOf("NAME_NOMINATIVE") >= 0 && en.rail === "12",
      "12a a catalog in English alone shows the address's English block only, and neither lists nor offers {NAME_GENITIVE}: "
      + JSON.stringify({ listed: en.listed, rail: en.rail }));
    const pl = await pageOn(["pl"]);
    check(pl.t.indexOf("Polish replies") >= 0 && pl.t.indexOf("English replies") < 0 && pl.listed.indexOf("NAME_GENITIVE") >= 0
          && pl.offered.indexOf("NAME_GENITIVE") >= 0 && pl.rail === "13",
      "12b a catalog in Polish alone shows the Polish block only, and offers {NAME_GENITIVE}: " + JSON.stringify({ rail: pl.rail }));
  }

  /* ---- 12c. POLISH FIRST NAMES AS THE DESK WRITES THEM, before 13, whose landings leave reads running ------------------ */
  {
    const fresh = await S.newProject(root, "Polish names", [{ code: "pl" }, { code: "en" }]);
    const { P } = pageIn("en");
    Object.assign(P.S, { open: await wire(S.openProject(fresh.dir)), screen: "project", section: "variables", lang: "both" });
    const ET = await loadEngineText();
    const TOK = ["{NAME_VOCATIVE}", "{NAME_GENITIVE}", "{NAME_NOMINATIVE}"];
    /* Ingrid is in the engine's table; Astrid is not, so only the gender keeps her as typed. */
    const rows = [["Ingrid", "f"], ["Astrid", "f"], ["Stanislaw", "m"]].map(([name, g]) => {
      const t = { name, g, day: 2, hm: [17, 20], intent: -1 };
      const ctx = { clock: { minutes: 17 * 60 + 20, weekday: "2", date: "12-01" }, langs: ["pl", "en"], lang: "pl", vars: P.S.open.draft.variables || null,
        greet: ET.G.greetTableOf(null), pax: name, role: "", agent: "Ola", gender: g, intents: [], intentText: "" };
      return { name, page: TOK.map((k) => P.vrValue(k, t, "pl")), desk: TOK.map((k) => ET.I.fill(k, { pl: k }, false, "pl", ctx)) };
    });
    dropEngineText(ET);
    const [ing, ast, sta] = rows;
    check(ing.page.join("|") === "Ingrid|Ingrid|Ingrid" && ast.page.join("|") === "Astrid|Astrid|Astrid"
          && sta.page.join("|") === "Stanisławie|Stanisława|Stanisław"
          && rows.every((r) => JSON.stringify(r.page) === JSON.stringify(r.desk)),
      "12c in a Polish catalog a woman named Ingrid or Astrid is written as typed in every case, Stanislaw takes his letters and declines,"
      + " and each is what the pinned desk writes for that customer: " + JSON.stringify(rows));
  }

  /* ---- 12d. A SCENARIO'S TWO FORMS AS THE DESK FILLS THEM: each borrows the other in its own language ------------------- */
  {
    const fresh = await S.newProject(root, "Scenario forms", [{ code: "pl" }, { code: "en" }]);
    const s0 = (await S.addTag(fresh.dir, "request", { en: "booking a seat" }, { pl: "rezerwacja miejsca" })).tag;
    const s1 = (await S.addTag(fresh.dir, "request", { pl: "zmianą lotu" }, { en: "flight change" })).tag;
    const { P } = pageIn("en");
    Object.assign(P.S, { open: await wire(S.openProject(fresh.dir)), screen: "project", section: "variables", lang: "both" });
    const ET = await loadEngineText();
    const TOK = ["{SCENARIO_INSTRUMENTAL}", "{SCENARIO_NOMINATIVE}"];
    const rows = [];
    for (const [k, tag] of [[0, s0], [1, s1]]) for (const L of ["pl", "en"]) {
      const t = { name: "Anna Kowalska", g: "f", day: 2, hm: [17, 20], intent: k };
      const ctx = { clock: { minutes: 17 * 60 + 20, weekday: "2", date: "12-01" }, langs: ["pl", "en"], lang: L, vars: P.S.open.draft.variables || null,
        greet: ET.G.greetTableOf(null), pax: t.name, role: "", agent: "Ola", gender: "f",
        intents: [{ id: tag.id, clause: Object.assign({ pl: "", en: "" }, tag.clause), topic: Object.assign({ pl: "", en: "" }, tag.topic), cmt: { pl: "", en: "" } }],
        intentText: "" };
      rows.push({ k, L, page: TOK.map((x) => P.vrValue(x, t, L)), desk: TOK.map((x) => ET.I.fill(x, { [L]: x }, false, L, ctx)) });
    }
    dropEngineText(ET);
    const want = [["rezerwacja miejsca", "rezerwacja miejsca"], ["booking a seat", "booking a seat"], ["zmianą lotu", "zmianą lotu"], ["flight change", "flight change"]];
    check(JSON.stringify(rows.map((r) => r.page)) === JSON.stringify(want) && rows.every((r) => JSON.stringify(r.page) === JSON.stringify(r.desk)),
      "12d a scenario with one form in a language writes that form for both tokens there, never another language's, and each is what the"
      + " pinned desk writes: " + JSON.stringify(rows));
    const named = ["INTENT", "TOPIC", "Z", "ZONE"].map((n) => P.vrNameSaid(n, null));
    const about = ["SCENARIO_INSTRUMENTAL", "SCENARIO_NOMINATIVE"].map((n) => { try { return P.__get("vrAbout")(n); } catch (e) { return null; } });
    check(JSON.stringify(about) === JSON.stringify(["The chosen scenario, worded for a sentence", "The chosen scenario's name"]),
      "12f the list names the scenario's two tokens by the drawing's labels: " + JSON.stringify(about));
    const NM = (n) => n + " was the name of Etiuda's scenario variable, so a team's own variable cannot take it. Choose another name.";
    const namedPl = loadPage({ api, uiLang: "pl", vars: VARS }).page.__get("T")("{NAME} was the name of Etiuda's scenario variable, so a team's own variable cannot take it. Choose another name.", { NAME: "{INTENT}" });
    check(JSON.stringify(named) === JSON.stringify([NM("{INTENT}"), NM("{TOPIC}"), NM("{Z}"), ""])
          && namedPl === "{INTENT} to dawna nazwa zmiennej sytuacji w Etiudzie, więc własna zmienna zespołu nie może jej nosić. Należy wybrać inną nazwę.",
      "12e a new variable named INTENT, TOPIC or Z is refused in the designer's sentence, which offers nothing in its place, in English and Polish; CONTROL: ZONE is free: "
      + JSON.stringify(named));
  }

  /* ---- 12g. A VARIABLE'S z BEFORE THE INSTRUMENTAL AGREES AS THE DESK WRITES IT (rename review 9) -------------------------- */
  {
    const fresh = await S.newProject(root, "Scenario agreement", [{ code: "pl" }, { code: "en" }]);
    const tag = (await S.addTag(fresh.dir, "request", { pl: "zmianą lotu" }, { en: "flight change" })).tag;
    const { P } = pageIn("en");
    Object.assign(P.S, { open: await wire(S.openProject(fresh.dir)), screen: "project", section: "variables", lang: "both" });
    P.S.open.draft.variables = { list: [{ name: "WITHV", about: "", rules: [{ when: [], write: { pl: "z {SCENARIO_INSTRUMENTAL}", en: "with {SCENARIO_INSTRUMENTAL}" } }] }] };
    const ET = await loadEngineText();
    const t = { name: "Anna Kowalska", g: "f", day: 2, hm: [17, 20], intent: 0 };
    const ctx = { clock: { minutes: 17 * 60 + 20, weekday: "2", date: "12-01" }, langs: ["pl", "en"], lang: "pl", vars: P.S.open.draft.variables,
      greet: ET.G.greetTableOf(null), pax: t.name, role: "", agent: "Ola", gender: "f",
      intents: [{ id: tag.id, clause: Object.assign({ pl: "", en: "" }, tag.clause), topic: Object.assign({ pl: "", en: "" }, tag.topic), cmt: { pl: "", en: "" } }],
      intentText: "" };
    const page = P.vrValue("{WITHV}", t, "pl"), desk = ET.I.fill("{WITHV}", { pl: "{WITHV}" }, false, "pl", ctx);
    dropEngineText(ET);
    check(page === "ze zmianą lotu" && page === desk,
      "12g a variable's z before the scenario's instrumental is written ze where the desk writes it, in the Variables preview and Insert variable alike: "
      + JSON.stringify({ page, desk }));
  }

  /* ---- 13. {PAX} RENAMED AS A CATALOG OPENS ------------------------------------------------------------------------------- */
  {
    const m = await S.newProject(root, "Old names", [{ code: "pl" }, { code: "en" }]);
    const d2 = m.dir;
    const sh = (await S.addTag(d2, "shelf", { pl: "Dostawa", en: "Delivery" })).tag.id;
    const add = async (title, pl, en, more) => {
      const id = (await S.addCard(d2, sh, title, "x")).card.id;
      await S.saveCard(d2, id, Object.assign({ body: { pl, en } }, more || {}));
      return id;
    };
    await add("Witamy", "{GREET}, {PAX}. Dziękujemy, {PAX}!", "{GREET}, {PAX}.");
    await add("Forma", "{PAX:Szanowna Pani|Szanowny Panie|Witamy}, {PAX}.", "Dear {PAX}.");
    await add("Stara karta", "Dzień dobry {PAX}", "Hello {PAX}", { firstOnly: true, paxVoc: 0, paxOwn: 1 });
    const still = await add("Bez imienia", "Bez imienia.", "No name.");
    await S.saveVariables(d2, { list: [{ name: "PAX", rules: VARS.varAddressRules("titleFirst", "titleSurname") },
      { name: "SIGN", rules: [{ when: [], write: { pl: "Do usłyszenia, {PAX}", en: "Speak soon, {PAX}" } }] }] });
    await add("Podpis", "{SIGN}", "{SIGN}");
    const ET = await loadEngineText();
    const CUST = [["Anna Kowalska", "f"], ["Tomasz Nowak", "m"], ["Kim Lee", "n"]];
    const fills = (draft) => draft.cards.flatMap((c) => CUST.flatMap(([pax, gender]) => ["en", "pl"].map((L) => {
      const ctx = { clock: { minutes: 17 * 60 + 20, weekday: "2", date: "12-01" }, langs: ["pl", "en"], lang: "pl", vars: draft.variables || null,
        greet: ET.G.greetTableOf(null), pax, role: "", agent: "Ola", gender, intents: [], intentText: "" };
      const card = Object.assign({}, c.body);
      ["firstOnly", "paxVoc", "paxOwn", "lockLang"].forEach((k) => { if (c[k] != null) card[k] = c[k]; });
      const Lp = ET.M.cardLang(card, ["pl", "en"], L);
      return ET.I.fill(card[Lp], card, false, Lp, ctx);
    })));
    const rawBefore = fs.readFileSync(path.join(d2, DRAFT_FILE), "utf8"), before = JSON.parse(rawBefore), wordsBefore = fills(before);
    const changesBefore = (await wire(S.openProject(d2, { noStamp: true }))).changes;
    const r = await wire(S.openProject(d2));
    const after = JSON.parse(fs.readFileSync(path.join(d2, DRAFT_FILE), "utf8")), wordsAfter = fills(after);
    const names = (after.variables.list || []).map((x) => x.name);
    check(!r.error && r.renamed && r.renamed.find === "{PAX}" && r.renamed.to === "{NAME_VOCATIVE}" && r.renamed.cards === 3 && r.renamed.vars === 2
          && JSON.stringify(after).indexOf("{PAX") < 0 && JSON.stringify(names) === JSON.stringify(["NAME_VOCATIVE", "SIGN"])
          && JSON.stringify(after.cards.find((c) => c.id === still)) === JSON.stringify(before.cards.find((c) => c.id === still))
          && r.changes === changesBefore + 1 && JSON.stringify(r.draft) === JSON.stringify(after),
      "13a an open renames every {PAX}, its inline form and the variable PAX to {NAME_VOCATIVE}, as one change, and a card without it is"
      + " left as it was: " + JSON.stringify({ renamed: r.renamed, names, changes: [changesBefore, r.changes] }));
    check(wordsBefore.length === 5 * 3 * 2 && JSON.stringify(wordsAfter) === JSON.stringify(wordsBefore) && wordsBefore.indexOf("Dzień dobry, Pani Anno. Dziękujemy, Pani Anno!") >= 0
          && wordsBefore.some((w) => /Speak soon, Mr Nowak/.test(w)),
      "13b and the pinned desk writes every card the same, byte for byte, for three customers in both languages (" + wordsBefore.length + " fills): "
      + JSON.stringify(wordsAfter.map((w, i) => w === wordsBefore[i] ? "" : i + ":" + wordsBefore[i] + " => " + w).filter(Boolean)));
    const { home, P } = pageIn("en");
    P.S.host = { tour: { offered: true, taken: true } };   /* no invitation, which loads a module the stand-in cannot */
    P.landOn(r);
    P.paintUndo();
    const bar = text(home.node("#undo").innerHTML);
    await P.ACTS["card-undo"]();
    const backRaw = fs.readFileSync(path.join(d2, DRAFT_FILE), "utf8");
    const again = await wire(S.openProject(d2));
    const keptOn = JSON.parse(fs.readFileSync(path.join(d2, "project.json"), "utf8")).namesKept === true;
    check(/Replaced:.11.places \(3.replies, Variables\)\./.test(bar) && backRaw === rawBefore && again.renamed === null && keptOn
          && fs.readFileSync(path.join(d2, DRAFT_FILE), "utf8") === rawBefore,
      "13c the undo bar says the change, its Undo puts the file back byte for byte, and the next open leaves it as the person chose: "
      + JSON.stringify({ bar, back: backRaw === rawBefore, again: again.renamed, still: fs.readFileSync(path.join(d2, DRAFT_FILE), "utf8") === rawBefore }));
    const m3 = await S.newProject(root, "Both names", [{ code: "pl" }, { code: "en" }]);
    const sh3 = (await S.addTag(m3.dir, "shelf", { pl: "Dostawa", en: "Delivery" })).tag.id;
    await S.addCard(m3.dir, sh3, "Witamy", "{GREET}, {PAX}.");
    await S.saveVariables(m3.dir, { list: [{ name: "PAX", rules: VARS.varAddressRules("titleFirst", "first") },
      { name: "NAME_VOCATIVE", rules: VARS.varAddressRules("first", "titleSurname") }] });
    const both = await wire(S.openProject(m3.dir));
    const kept = JSON.stringify(JSON.parse(fs.readFileSync(path.join(m3.dir, DRAFT_FILE), "utf8"))).indexOf("{PAX}") >= 0;
    await S.saveVariables(m3.dir, { list: [{ name: "PAX", rules: VARS.varAddressRules("titleFirst", "first") },
      { name: "NAME_VOCATIVE", rules: VARS.varAddressRules("titleFirst", "first") }] });
    const same = await wire(S.openProject(m3.dir));
    const left = JSON.parse(fs.readFileSync(path.join(m3.dir, DRAFT_FILE), "utf8"));
    check(both.renamed === null && kept && same.renamed && JSON.stringify(left.variables.list.map((x) => x.name)) === JSON.stringify(["NAME_VOCATIVE"])
          && JSON.stringify(left).indexOf("{PAX") < 0,
      "13d where the catalog gives the two names different rules nothing is renamed, since the desk fills them apart; given the same rules, PAX goes: "
      + JSON.stringify({ both: both.renamed, same: same.renamed }));
    /* 13e-13h: a catalog defining one of the two names. An inline form picks its words by the rules of the variable of its own
       name, so where renaming would change those rules the place keeps its {PAX} and is counted. */
    const mk = async (dir, shelf, title, pl, en, more) => {
      const id = (await S.addCard(dir, shelf, title, "x")).card.id;
      await S.saveCard(dir, id, Object.assign({ body: { pl, en } }, more || {}));
      return id;
    };
    const P11ChgNote = () => pageIn("en").P.__get("chgNote");
    const fresh = async (name) => {
      const p = await S.newProject(root, name, [{ code: "pl" }, { code: "en" }]);
      return { dir: p.dir, shelf: (await S.addTag(p.dir, "shelf", { pl: "Dostawa", en: "Delivery" })).tag.id };
    };
    const draftOf = (dir) => JSON.parse(fs.readFileSync(path.join(dir, DRAFT_FILE), "utf8"));
    const cardOf = (d, id) => JSON.stringify(d.cards.find((c) => c.id === id));
    {
      const c5 = await fresh("Only the new name");
      const form = await mk(c5.dir, c5.shelf, "Forma", "{PAX:Szanowny Panie|Szanowna Pani|Dzień dobry}, {PAX}.", "{PAX:Sir|Madam|Hi}, {PAX}.");
      const plain = await mk(c5.dir, c5.shelf, "Witamy", "Witaj {PAX}.", "Dear {PAX}.");
      await S.saveVariables(c5.dir, { list: [{ name: "NAME_VOCATIVE", rules: VARS.varAddressRules("titleFirst", "titleSurname") }] });
      const before5 = draftOf(c5.dir), words5 = fills(before5);
      const hand = JSON.parse(JSON.stringify(before5));
      hand.cards.forEach((c) => Object.keys(c.body).forEach((l) => { c.body[l] = c.body[l].split("{PAX").join("{NAME_VOCATIVE"); }));
      const r5 = await wire(S.openProject(c5.dir));
      const after5 = draftOf(c5.dir);
      check(!r5.error && r5.renamed && r5.renamed.kept === 1 && r5.renamed.cards === 1 && cardOf(after5, form) === cardOf(before5, form)
            && /\{NAME_VOCATIVE\}/.test(cardOf(after5, plain)) && JSON.stringify(fills(after5)) === JSON.stringify(words5)
            && JSON.stringify(fills(hand)) !== JSON.stringify(words5),
        "13e where only {NAME_VOCATIVE} is defined, a card whose inline {PAX:...} would pick by its rules instead of Etiuda's own keeps"
        + " its {PAX} and is counted, the rest is renamed, and every fill is the same: " + JSON.stringify({ renamed: r5.renamed }));
    }
    {
      const c6 = await fresh("Only the old name");
      const form = await mk(c6.dir, c6.shelf, "Forma", "{PAX:Szanowny Panie|Szanowna Pani|Dzień dobry}.", "{PAX:Sir|Madam|Hi}.");
      const voc = await mk(c6.dir, c6.shelf, "Nowa forma", "{NAME_VOCATIVE:Panie|Pani|Witaj}.", "{NAME_VOCATIVE:Sir|Madam|Hi}.");
      const plain = await mk(c6.dir, c6.shelf, "Witamy", "Witaj {PAX}.", "Dear {PAX}.");
      await S.saveVariables(c6.dir, { list: [{ name: "PAX", rules: VARS.varAddressRules("titleFirst", "titleSurname") }] });
      const raw6 = fs.readFileSync(path.join(c6.dir, DRAFT_FILE), "utf8");
      const n6 = (await wire(S.openProject(c6.dir, { noStamp: true }))).changes;
      const r6 = await wire(S.openProject(c6.dir));
      const r6b = await wire(S.openProject(c6.dir));
      const last6 = ((await wire(S.changesSince(c6.dir))).list || []).find((e) => e.did && e.did.names) || {};
      const { P: P6 } = pageIn("en");
      const line6 = last6.did ? P6.__get("chgLine")(last6).line : "";
      check(!r6.error && r6.renamed === null && fs.readFileSync(path.join(c6.dir, DRAFT_FILE), "utf8") === raw6
            && r6.changes === n6 && r6b.changes === n6 && last6.did && last6.did.places === 0 && last6.did.kept === 3
            && /^Kept the old customer-name variable where the new name would change the words:\s3\.$/.test(line6),
        "13f where only PAX is defined and a card holds an inline {NAME_VOCATIVE:...}, nothing in the catalog is renamed, byte for byte,"
        + " and Changes notes the places kept once, across two opens, without counting it as a change: " + JSON.stringify({ changes: [n6, r6.changes, r6b.changes], did: last6.did, line6 }));
    }
    {
      const c10 = await fresh("Only the new name, inline only");
      await mk(c10.dir, c10.shelf, "Forma", "{PAX:Szanowny Panie|Szanowna Pani|Dzień dobry}.", "{PAX:Sir|Madam|Hi}.");
      await S.saveVariables(c10.dir, { list: [{ name: "NAME_VOCATIVE", rules: VARS.varAddressRules("titleFirst", "titleSurname") }] });
      const raw10 = fs.readFileSync(path.join(c10.dir, DRAFT_FILE), "utf8");
      const n10 = (await wire(S.openProject(c10.dir, { noStamp: true }))).changes;
      const r10 = await wire(S.openProject(c10.dir));
      const r10b = await wire(S.openProject(c10.dir));
      const lines10 = ((await wire(S.changesSince(c10.dir))).list || []).filter((e) => e.did && e.did.names), last10 = lines10[0] || {};
      const pl10 = last10.did ? pageIn("pl").P.__get("chgLine")(last10).line : "";
      check(!r10.error && r10.renamed === null && fs.readFileSync(path.join(c10.dir, DRAFT_FILE), "utf8") === raw10
            && r10.changes === n10 && r10b.changes === n10 && lines10.length === 1 && last10.did && last10.did.places === 0 && last10.did.kept === 1
            && JSON.parse(fs.readFileSync(path.join(c10.dir, "project.json"), "utf8")).namesSaid === true
            && /^Zostawiono starą zmienną imienia klienta tam, gdzie nowa nazwa zmieniłaby słowa:\s1\.$/.test(pl10),
        "13j where only {NAME_VOCATIVE} is defined and the one {PAX} is an inline form, nothing is renamed and Changes says so once,"
        + " across two opens: " + JSON.stringify({ changes: [n10, r10.changes, r10b.changes], did: last10.did, pl10 }));
    }
    {
      const c11 = await fresh("Published, then opened");
      await mk(c11.dir, c11.shelf, "Forma", "{PAX:Szanowny Panie|Szanowna Pani|Dzień dobry}.", "{PAX:Sir|Madam|Hi}.");
      await S.saveVariables(c11.dir, { list: [{ name: "NAME_VOCATIVE", rules: VARS.varAddressRules("titleFirst", "titleSurname") }] });
      const share = path.join(root, "share-published-then-opened");
      fs.mkdirSync(share, { recursive: true });
      const pub = await wire(publishAt(S, c11.dir, share, Object.assign({ notes: "one" }, await licensedOpts())));
      const raw11 = fs.readFileSync(path.join(c11.dir, DRAFT_FILE), "utf8");
      const o11 = await wire(S.openProject(c11.dir));
      const since11 = await wire(S.changedSince(c11.dir));
      const plan11 = await wire(S.publishPlan(c11.dir));
      const list11 = (await wire(S.changesSince(c11.dir))).list || [];
      const note = P11ChgNote();
      check(!pub.error && !o11.error && fs.readFileSync(path.join(c11.dir, DRAFT_FILE), "utf8") === raw11 && o11.changes === 0
            && since11.first === false && since11.counts.n + since11.counts.c + since11.counts.r === 0
            && plan11.strip && plan11.strip.groups.every((g) => g.cards.every((k) => k === "u"))
            && list11.length === 1 && note(list11[0]) && !list11.some((e) => !note(e)) && list11.filter((e) => e.n > 0 && !note(e)).length === 0,
        "13k a catalog published with a {PAX} that stays, then opened, holds the note on Changes and is not dirty: no change counted, nothing"
        + " new or changed against the edition, nothing for Publish to send, and the export says no edits ride on it: "
        + JSON.stringify({ pub: pub.error || "ok", changes: o11.changes, counts: since11.counts, list: list11.map((e) => e.did) }));
    }
    dropEngineText(ET);
    {
      const c7 = await fresh("Titles and facts");
      const id = await mk(c7.dir, c7.shelf, "Witaj", "Treść.", "Text.", { title: { pl: "Witaj {PAX}", en: "Hello {PAX}" },
        replies: { shape: "alts", blocks: [{ label: { en: "Short", pl: "Krótko" }, text: { en: "Hi {PAX}.", pl: "Cześć {PAX}." } },
          { label: { en: "Warm", pl: "Ciepło" }, text: { en: "Thank you, {PAX}.", pl: "Dziękujemy, {PAX}." } }] } });
      await S.saveFacts(c7.dir, "Ask {PAX} for the order number.");
      const raw7 = fs.readFileSync(path.join(c7.dir, DRAFT_FILE), "utf8");
      const r7 = await wire(S.openProject(c7.dir));
      const after7 = draftOf(c7.dir);
      check(!r7.error && r7.renamed && r7.renamed.cards === 1 && r7.renamed.facts === 1 && JSON.stringify(after7).indexOf("{PAX") < 0
            && /Hello \{NAME_VOCATIVE\}/.test(cardOf(after7, id)) && /Ask \{NAME_VOCATIVE\}/.test(after7.facts),
        "13g the rename takes in a card's titles and reply blocks and the quick facts: " + JSON.stringify(r7.renamed));
      const list7 = await wire(S.changesSince(c7.dir));
      const entry = (list7.list || []).find((e) => e.did && e.did.names);
      const undone = entry ? await wire(S.undoChange(c7.dir, entry.n)) : { error: "no entry" };
      const again7 = await wire(S.openProject(c7.dir));
      check(!undone.error && JSON.parse(fs.readFileSync(path.join(c7.dir, "project.json"), "utf8")).namesKept === true
            && again7.renamed === null && JSON.stringify(draftOf(c7.dir).cards) === JSON.stringify(JSON.parse(raw7).cards),
        "13h an Undo of the rename from Changes is kept with the catalog, and the next open leaves the old name: "
        + JSON.stringify({ undone: undone.error || undone.undone, again: again7.renamed }));
    }
    {
      const { P: P9 } = pageIn("en");
      const said = P9.__get("chgLine")({ did: r.renamed, cards: [] });
      const keptSaid = P9.__get("chgLine")({ did: Object.assign({}, r.renamed, { kept: 2 }), cards: [] });
      const plSaid = pageIn("pl").P.__get("chgLine")({ did: Object.assign({}, r.renamed, { kept: 2 }), cards: [] });
      const near = async (langsOf) => {
        const p = await S.newProject(root, "Near " + langsOf.join(" "), langsOf.map((code) => ({ code })));
        P9.S.open = await wire(S.openProject(p.dir));
        const ml = P9.__get("mlNearHere")({ kind: "field", raw: "{NAME_GENITIV}", sug: "{NAME_GENITIVE}" }, P9.__get("mlKnown")());
        const lint = tokensMet({ langs: langsOf.map((code) => ({ code })), cards: [{ id: "c-one", body: { [langsOf[0]]: "{NAME_GENITIV}" } }] },
          Engine.cardTokens().tokens, [])[0];
        return { ml, lint: lint && lint.near };
      };
      const en9 = await near(["en"]), pl9 = await near(["pl", "en"]);
      check(said.line === "Renamed the old customer-name variable to {NAME_VOCATIVE}" && (said.line + said.size).indexOf("{PAX") < 0
            && /\. Kept as it was where the new name would change the words:\s2\.$/.test(keptSaid.size)
            && plSaid.line === "Zmieniono nazwę starej zmiennej imienia klienta na {NAME_VOCATIVE}"
            && /\. Bez zmiany tam, gdzie nowa nazwa zmieniłaby słowa:\s2\.$/.test(plSaid.size)
            && P9.__get("mlWhat")("NAME_GENITIVE") === "the customer's first name, in the genitive"
            && en9.ml === "" && en9.lint !== "{NAME_GENITIVE}" && pl9.ml === "{NAME_GENITIVE}" && pl9.lint === "{NAME_GENITIVE}",
        "13i Changes words the rename without the old name; the genitive's hint is its own; and neither the field hints nor the lint offer"
        + " {NAME_GENITIVE} as the near name in a catalog without Polish: " + JSON.stringify({ said, keptSaid, plSaid, en9, pl9 }));
    }
  }

  /* ---- 14. THE SCENARIO TOKENS' FORMER SPELLINGS RENAMED AS A CATALOG OPENS -------------------------------------------- */
  {
    const m = await S.newProject(root, "Old scenario tokens", [{ code: "pl" }, { code: "en" }]);
    const d4 = m.dir;
    const sh = (await S.addTag(d4, "shelf", { pl: "Dostawa", en: "Delivery" })).tag.id;
    const add = async (title, pl, en, more) => {
      const id = (await S.addCard(d4, sh, title, "x")).card.id;
      await S.saveCard(d4, id, Object.assign({ body: { pl, en } }, more || {}));
      return id;
    };
    const one = await add("Stara", "Pomoc z {INTENT}. Temat: {TOPIC:sprawa}. {Z} {INTENT}. Kod {{Z}} i {{INTENT}}.",
      "Hello,{Z} {INTENT}. Re {Z}. About {TOPIC}. Keep {Z}\nnext {Z}{INTENT}. a{Z}b. Ask {Z} {Z} now. End {Z}",
      { title: { pl: "Plan {Z}", en: "Plan {INTENT}" } });
    const two = await add("Bloki", "x", "x", { replies: { shape: "alts", blocks: [{ label: { en: "Short", pl: "Krótko" },
      text: { en: "Re {Z} {TOPIC}.", pl: "Dot. {Z}{INTENT}." } }] } });
    const still = await add("Nowa", "Pomoc z {SCENARIO_INSTRUMENTAL}.", "About {SCENARIO_NOMINATIVE}.");
    await S.saveVariables(d4, { list: [{ name: "SIGN", rules: [{ when: [], write: { pl: "piszemy z {INTENT}", en: "about {TOPIC}" } }] }] });
    await S.saveFacts(d4, "Ask about {TOPIC}.");
    const draftAt = () => JSON.parse(fs.readFileSync(path.join(d4, DRAFT_FILE), "utf8"));
    const rawBefore = fs.readFileSync(path.join(d4, DRAFT_FILE), "utf8"), before = JSON.parse(rawBefore);
    const quiet = await wire(S.openProject(d4, { noStamp: true }));
    const r = await wire(S.openProject(d4));
    const after = draftAt(), card = (id) => after.cards.find((c) => c.id === id);
    const lintOld = ((r.lint && r.lint.rows) || []).filter((x) => /is no longer a token/.test(x.why));
    check(!r.error && quiet.renamed === null && r.renamed && r.renamed.kind === "replace" && !r.renamed.names && r.renamed.cards === 2
          && r.renamed.vars === 1 && !r.renamed.facts && r.changes === quiet.changes + 1
          && card(one).body.pl === "Pomoc z {SCENARIO_INSTRUMENTAL}. Temat: {SCENARIO_NOMINATIVE:sprawa}. z {SCENARIO_INSTRUMENTAL}. Kod {{Z}} i {{INTENT}}."
          && JSON.stringify(card(one).title) === JSON.stringify({ pl: "Plan {Z}", en: "Plan {INTENT}" })
          && card(one).body.en === "Hello, {SCENARIO_INSTRUMENTAL}. Re. About {SCENARIO_NOMINATIVE}. Keep\nnext {SCENARIO_INSTRUMENTAL}. a b. Ask now. End"
          && card(two).body.en === "[alt:Short]\nRe {SCENARIO_NOMINATIVE}." && card(two).body.pl === "[alt:Krótko]\nDot. z{SCENARIO_INSTRUMENTAL}."
          && after.variables.list[0].rules[0].write.pl === "piszemy z {SCENARIO_INSTRUMENTAL}" && after.variables.list[0].rules[0].write.en === "about {SCENARIO_NOMINATIVE}"
          && after.facts === "Ask about {TOPIC}." && JSON.stringify(card(still)) === JSON.stringify(before.cards.find((c) => c.id === still))
          && lintOld.length === 0 && JSON.stringify(r.draft) === JSON.stringify(after),
      "14a an open renames {INTENT}, {TOPIC} and their inline forms, and writes {Z} as z in Polish and deletes it elsewhere with one space"
      + " beside it, never joining what had space between, where a desk fills"
      + " them: replies, reply blocks and variables' words, as one change; a title, the quick facts and a doubled brace are left as written;"
      + " an open that writes nothing renames nothing: "
      + JSON.stringify({ quiet: quiet.renamed, renamed: r.renamed, one: card(one) && [card(one).body, card(one).title], facts: after.facts, two: card(two) && card(two).body, lintOld: lintOld.map((x) => x.why) }));
    const { home, P } = pageIn("en");
    P.S.host = { tour: { offered: true, taken: true } };   /* no invitation, which loads a module the stand-in cannot */
    P.landOn(r);
    P.paintUndo();
    const bar = text(home.node("#undo").innerHTML);
    const line = P.__get("chgLine")({ did: r.renamed, cards: [] });
    const plLine = pageIn("pl").P.__get("chgLine")({ did: r.renamed, cards: [] });
    await P.ACTS["card-undo"]();
    const backRaw = fs.readFileSync(path.join(d4, DRAFT_FILE), "utf8");
    const kept = JSON.parse(fs.readFileSync(path.join(d4, "project.json"), "utf8")).namesKept === true;
    const again = await wire(S.openProject(d4));
    check(/^Replaced:.\d+.places \(2.replies, Variables\)\./.test(bar) && backRaw === rawBefore && !kept && again.renamed && again.renamed.cards === 2
          && line.line === "Replaced “{INTENT}” with “{SCENARIO_INSTRUMENTAL}”; Replaced “{TOPIC}” with “{SCENARIO_NOMINATIVE}”; Replaced “{Z}” with “z”; Deleted “{Z}”"
          && / Usunięto „\{Z\}”$/.test(plLine.line),
      "14b the undo bar and Changes say the rename in the words of a replace, its Undo puts the file back byte for byte, and since no desk reads"
      + " a former spelling the next open renames it again: " + JSON.stringify({ bar, line, plLine, back: backRaw === rawBefore, kept, again: again.renamed }));
  }

  /* ---- 14c. A SCENARIO'S FORMS ARE WRITTEN INTO A REPLY, SO THE OPEN RENAMES THEM TOO ------------------------------------ */
  {
    const m = await S.newProject(root, "Old scenario forms", [{ code: "pl" }, { code: "en" }]);
    const file = path.join(m.dir, DRAFT_FILE), dd = JSON.parse(fs.readFileSync(file, "utf8"));
    dd.tags = (dd.tags || []).concat([{ id: "t-old-forms", kind: "request", clause: { pl: "{Z} rezerwacją", en: "booking {INTENT:a|b}" },
      topic: { pl: "Temat {TOPIC}", en: "{Z} Topic" }, action: { en: "noted {INTENT}" } }]);
    fs.writeFileSync(file, JSON.stringify(dd, null, 1) + "\n");
    const r = await wire(S.openProject(m.dir));
    const t = ((r.draft && r.draft.tags) || []).find((x) => x.id === "t-old-forms") || {};
    const lintOld = ((r.lint && r.lint.rows) || []).filter((x) => /is no longer a/.test(x.why));
    const size = r.renamed ? pageIn("en").P.__get("chgLine")({ did: r.renamed, cards: [] }).size : null;
    check(!r.error && r.renamed && r.renamed.scenarios === 1 && !r.renamed.cards && !r.renamed.vars && r.renamed.places === 5
          && JSON.stringify([t.clause, t.topic, t.action]) === JSON.stringify([{ pl: "z rezerwacją", en: "booking {SCENARIO_INSTRUMENTAL:a|b}" },
            { pl: "Temat {SCENARIO_NOMINATIVE}", en: "Topic" }, { en: "noted {SCENARIO_INSTRUMENTAL}" }])
          && lintOld.length === 0 && size === "Scenarios",
      "14c an open renames the former spellings in a scenario's instrumental, nominative and action as it does in a reply, and Changes counts"
      + " Scenarios among the places: " + JSON.stringify({ renamed: r.renamed, forms: [t.clause, t.topic, t.action], lintOld: lintOld.map((x) => x.why), size }));
  }

  /* ---- 14d. A REPLY'S LABEL IS NOT RENAMED AS A CATALOG OPENS (rename review 10): the marker's line is no copyable text ----------- */
  {
    const m = await S.newProject(root, "Old label", [{ code: "en" }]);
    const sh = (await S.addTag(m.dir, "shelf", { en: "Delivery" })).tag.id;
    const id = (await S.addCard(m.dir, sh, "Labelled", "x")).card.id;
    await S.saveCard(m.dir, id, { replies: { shape: "alts", blocks: [{ label: { en: "{Z}" }, text: { en: "A {Z} b" } }] } });
    const r = await wire(S.openProject(m.dir));
    const c = ((JSON.parse(fs.readFileSync(path.join(m.dir, DRAFT_FILE), "utf8")).cards) || []).find((x) => x.id === id) || {};
    const old = ((r.lint && r.lint.rows) || []).filter((x) => /\{Z\}/.test(x.why)).map((x) => x.why);
    check(c.body && c.body.en === "[alt:{Z}]\nA b" && old.length > 0,
      "14d an open renames {Z} in a reply's text and leaves the label on its marker line as written, which Checks still names: "
      + JSON.stringify({ body: c.body, label: c.replies && c.replies.blocks, old }));
  }

  /* ---- 15. A VARIABLE NAMED BY A FORMER SPELLING IS REACHED FROM ITS FINDING ------------------------------------------- */
  {
    const m = await S.newProject(root, "Old variable name", [{ code: "pl" }, { code: "en" }]);
    const file = path.join(m.dir, DRAFT_FILE), dd = JSON.parse(fs.readFileSync(file, "utf8"));
    dd.variables = { list: [{ name: "INTENT", rules: [{ when: [], write: { pl: "czymś", en: "something" } }] }] };
    fs.writeFileSync(file, JSON.stringify(dd, null, 1) + "\n");
    const open = await wire(S.openProject(m.dir));
    const row = ((open.lint && open.lint.rows) || []).find((x) => /^variables INTENT: /.test(x.why)) || {};
    const { P } = pageIn("en");
    Object.assign(P.S, { open, screen: "project", section: "cards", lang: "both" });
    const attrs = { "data-sec": row.go && row.go.section, "data-id": row.go && row.go.id, "data-fld": "", "data-l": "" };
    try { P.ACTS.jump({ getAttribute: (k) => (k in attrs ? attrs[k] : null) }); } catch (e) { void e; }
    check(row.severity === "error" && row.go && row.go.section === "variables" && row.go.id === "INTENT"
          && P.S.section === "variables" && P.S.vr && P.S.vr.name === "INTENT",
      "15a a variable named INTENT is an error whose Jump opens the variables page on that variable: "
      + JSON.stringify({ why: row.why, go: row.go, section: P.S.section, vr: P.S.vr && P.S.vr.name }));
  }

  /* ---- 13l. A LONG INLINE FORMER SPELLING IS READ WHOLE BY THE LIVE NOTE (rename review 13): its fix keeps every word ------------- */
  {
    const { P } = pageIn("en");
    const raw = "{INTENT:" + "a".repeat(34) + "}";
    const toks = P.__get("mlTokens")("Hello " + raw + " there", P.__get("mlKnown")({}));
    const fix = toks.length === 1 ? P.__get("mlRetired")(toks[0].raw, "en") : null;
    const ck = ("seen " + raw).match(P.__get("CK_TOKEN"));
    check(toks.length === 1 && toks[0].raw === raw && fix === "{SCENARIO_INSTRUMENTAL:" + "a".repeat(34) + "}" && !!ck && ck[0] === raw,
      "13l a former inline spelling with a long argument is one token to the live note and the finding's jump, and its fix keeps all of it: "
      + JSON.stringify({ toks: toks.map((x) => x.raw.length), fix, ck: ck && ck[0].length }));
  }

  /* ---- 16. A VARIABLE WRITES ONLY THE LANGUAGES THE CATALOG DECLARES (rename review 7) ------------------------------------ */
  {
    const m = await S.newProject(root, "English alone", [{ code: "en" }]);
    const { P } = pageIn("en");
    const open = await wire(S.openProject(m.dir));
    Object.assign(P.S, { open, screen: "project", section: "variables", lang: "both", vr: { name: "NAME_NOMINATIVE" } });
    P.__get("vrEdit")("NAME_NOMINATIVE", (d) => { d.rules[0].write = Object.assign({}, d.rules[0].write, { en: "X" }); });
    await P.flushVars();
    const wrote = (JSON.parse(fs.readFileSync(path.join(m.dir, DRAFT_FILE), "utf8")).variables || {}).list || [];
    const langsWritten = [...new Set(wrote.flatMap((d) => (d.rules || []).flatMap((r) => Object.keys(r.write || {}))))];
    const lintAfter = (((await wire(S.openProject(m.dir))).lint || {}).rows || []).filter((x) => /^variables /.test(x.why)).map((x) => x.why);
    const two = await S.newProject(root, "Two then one", [{ code: "en" }, { code: "pl" }]);
    const tf = path.join(two.dir, DRAFT_FILE), td = JSON.parse(fs.readFileSync(tf, "utf8"));
    td.variables = { list: [{ name: "LINE", rules: [{ when: [], write: { en: "the line", pl: "infolinia" } }] }] };
    fs.writeFileSync(tf, JSON.stringify(td, null, 1) + "\n");
    await S.removeLang(two.dir, "pl", { confirm: true }).catch((e) => ({ error: e.message }));
    const left = ((JSON.parse(fs.readFileSync(tf, "utf8")).variables || {}).list || [])[0] || {};
    check(JSON.stringify(langsWritten) === '["en"]' && lintAfter.length === 0 && JSON.stringify(left.rules && left.rules[0].write) === '{"en":"the line"}',
      "16a a built-in edited in an English-only catalog is written in English alone, and removing a language takes it off the variables'"
      + " words: " + JSON.stringify({ langsWritten, lintAfter, left }));
  }

  /* ---- 17. A TEAM'S VARIABLE IS RENAMED AND DELETED IN THE REPLIES TOO ----------------------------------------------------- */
  {
    const m = await S.newProject(root, "Renamed", [{ code: "en" }, { code: "pl" }]);
    const d = m.dir, sh = (await S.addTag(d, "shelf", { en: "Moorings", pl: "Cumowanie" })).tag.id;
    await S.addTag(d, "request", { en: "with {SHIFT}", pl: "z {SHIFT}" }, { en: "{SHIFT}", pl: "{SHIFT}" });
    const plain = (await S.addCard(d, sh, "Hours {SHIFT}", "Open {SHIFT}, not {{SHIFT}} nor {SHIFTER}.")).card.id;
    const steps = (await S.addCard(d, sh, "Steps", "x")).card.id;
    await S.saveCard(d, steps, { replies: { shape: "steps", blocks: [{ label: {}, text: { en: "First {SHIFT}.", pl: "Najpierw {SHIFT}." } },
      { label: {}, text: { en: "Then {SHIFT:early|late}.", pl: "Potem {SHIFT}." } }] } });
    const alts = (await S.addCard(d, sh, "Choices", "x")).card.id;
    await S.saveCard(d, alts, { replies: { shape: "alts", blocks: [{ label: { en: "{SHIFT} now" }, text: { en: "One.", pl: "Jeden." } },
      { label: {}, text: { en: "Two {SHIFT}.", pl: "Dwa." } }] } });
    await S.saveFacts(d, "The {SHIFT} starts at six.");
    const rule = (write) => [{ when: [], write }];
    await S.saveVariables(d, { list: [{ name: "SHIFT", rules: rule({ en: "day", pl: "dzień" }) }, { name: "LINE", rules: rule({ en: "the {SHIFT} line", pl: "linia" }) }] });
    const at = path.join(d, DRAFT_FILE), read = () => JSON.parse(fs.readFileSync(at, "utf8"));
    const before = read();
    const { home, P } = pageIn("en");
    const open = await wire(S.openProject(d));
    Object.assign(P.S, { open, screen: "project", section: "variables", lang: "both", vr: { name: "SHIFT" } });
    P.paint();
    const nameEl = (v) => el({ "data-vr": "name" }, { value: v, parentNode: { querySelector: () => null }, insertAdjacentHTML() {} });
    const leave = async (v) => { P.vrNameLeave({ target: nameEl(v) }); await P.flushVars(); };
    ["SHIF", "SHIFT", "SHIFTS"].forEach((v) => P.vrInput(nameEl(v)));
    await P.flushVars();
    const typing = JSON.stringify(read()) === JSON.stringify(before);
    await leave("SHIFTS");
    const after = read(), all = JSON.stringify(after);
    const old = (all.match(/\{SHIFT[:}]/g) || []).length;
    const bar = text(home.node("#undo").innerHTML);
    check(typing && old === 1 && all.indexOf("not {{SHIFT}} nor {SHIFTER}") >= 0 && after.variables.list[0].name === "SHIFTS"
      && after.facts === "The {SHIFTS} starts at six." && all.indexOf("{SHIFTS:early|late}") >= 0 && all.indexOf("[alt:{SHIFTS} now]") >= 0
      && after.variables.list[1].rules[0].write.en === "the {SHIFTS} line" && after.tags.find((t) => t.kind === "request").clause.pl === "z {SHIFTS}"
      && after.cards.find((c) => c.id === plain).title.en === "Hours {SHIFTS}" && P.S.vr.name === "SHIFTS" && bar.indexOf("Replaced") >= 0,
      "17a a variable renamed is renamed everywhere its token stands when the name field is left, and not while typing: "
      + JSON.stringify({ typing, old, bar, name: P.S.vr.name }));
    await P.ACTS["card-undo"](); await P.flushVars();
    check(JSON.stringify(read().cards) === JSON.stringify(before.cards) && read().facts === before.facts
      && JSON.stringify(read().variables) === JSON.stringify(before.variables) && JSON.stringify(read().tags) === JSON.stringify(before.tags),
      "17b one Undo takes back the name and every replacement");
    P.S.vr = { name: "SHIFT" }; P.paint();
    ["LIN", "LINE"].forEach((v) => P.vrInput(nameEl(v)));
    await leave("LINE");
    P.vrInput(nameEl("shift")); await leave("shift");
    check(JSON.stringify(read()) === JSON.stringify(before) && P.S.vr.name === "SHIFT",
      "17c a name already taken, or not allowed, changes nothing");
    P.S.vr = { name: "SHIFT" }; P.paint();
    await P.ACTS["vr-del"]();
    const said = text(home.node("#main").innerHTML), rows = ((P.S.vn && P.S.vn.no && P.S.vn.no.places.replies) || []).length;
    check(JSON.stringify(read()) === JSON.stringify(before) && said.indexOf("Not deleted, because these replies still use it.") >= 0
      && /data-act="vn-show"/.test(home.node("#main").innerHTML) && rows === 3,
      "17d Delete is refused while replies use the variable, with the way to those replies: " + JSON.stringify({ rows }));
    P.S.vr = { name: "LINE" }; P.paint();
    await P.ACTS["vr-del"]();
    check(!read().variables.list.some((v) => v.name === "LINE"), "17e a variable no reply uses is deleted");
    /* used where no reply is: quick facts, a scenario's text, another variable's words */
    await S.saveFacts(d, "Berth at {DOCK}.");
    await S.addTag(d, "request", { en: "at {TIDE}", pl: "o {TIDE}" }, { en: "Tide", pl: "Pływ" });
    await S.saveVariables(d, { list: ["DOCK", "TIDE", "HOUR"].map((name) => ({ name, rules: rule({ en: "one", pl: "raz" }) }))
      .concat([{ name: "OTHER", rules: rule({ en: "after {HOUR}", pl: "po {HOUR}" }) }]) });
    P.S.open = await wire(S.openProject(d));
    const kept = {};
    for (const name of ["DOCK", "TIDE", "HOUR"]) {
      P.S.vr = { name }; P.paint(); await P.ACTS["vr-del"]();
      kept[name] = read().variables.list.some((v) => v.name === name)
        && text(home.node("#main").innerHTML).indexOf(name === "HOUR" ? "Not deleted, because another variable still uses it."
          : "Not deleted, because the catalog still uses {" + name + "}.") >= 0;
    }
    check(kept.DOCK && kept.TIDE && kept.HOUR, "17f Delete is refused while quick facts, a scenario's text or another variable's words use it: "
      + JSON.stringify(kept));
    /* a name typed and the window closed with the field still in the hand */
    P.S.vr = { name: "DOCK" }; P.paint();
    P.vrInput(nameEl("QUAY"));
    let held = false;
    P.leaveWindow({ preventDefault() { held = true; } });
    for (let i = 0; i < 100 && read().facts.indexOf("{QUAY}") < 0; i++) await new Promise((r) => setTimeout(r, 50));
    check(held && read().facts === "Berth at {QUAY}." && read().variables.list.some((v) => v.name === "QUAY"),
      "17g a new name still in its field holds the close and is written: " + JSON.stringify({ held, facts: read().facts }));
    /* and with another catalog opened over it */
    P.S.vr = { name: "QUAY" }; P.paint();
    P.vrInput(nameEl("PIER"));
    P.S.host = Object.assign({}, P.S.host, { tour: { offered: true, taken: true } });   /* no invitation, which loads a module */
    await P.openDir(dir);
    for (let i = 0; i < 100 && read().facts.indexOf("{PIER}") < 0; i++) await new Promise((r) => setTimeout(r, 50));
    check(read().facts === "Berth at {PIER}.", "17h and another catalog opened over the field writes it too: " + read().facts);
  }

  copyPlants({
    root: ROOT, self: fileURLToPath(import.meta.url), label: "variables-page", onlyVar: "VARIABLES_PAGE_ONLY", check,
    skip: (line) => { asserted++; process.stdout.write("  skip " + line + (PLANTS_OFF ? "" : " (plants on, yet skipped)") + "\n"); },
    timeout: 600000,
    plants: [
      { mark: "pax-inline-safe", leg: "13e", rel: "src/studio.mjs", line: "  const inlineSafe = true;" },
      { mark: "pax-inline-voc", leg: "13f", rel: "src/studio.mjs", line: "  const renameVar = !!pax;" },
      { mark: "pax-var-whole", leg: "13f", rel: "src/studio.mjs", line: "  void 0;" },
      { mark: "names-said-once", leg: "13j", rel: "src/studio.mjs", line: "  } else if (plan && plan.kept) {" },
      { mark: "note-listed", leg: "13k", rel: "src/studio.mjs", line: "  const list = j.list.filter((e, i, a) => standing(e, same, i, a)).map((e) => {" },
      { mark: "note-not-change", leg: "13k", rel: "ui/app.js", line: "  const chgNote = () => false;" },
      { mark: "ml-near-polish", leg: "13i", rel: "ui/app.js", line: "    const drop = (set) => set;" },
      { mark: "lint-near-polish", leg: "13i", rel: "src/placeholders.mjs", line: "  const nearOf = tokens;" },
      { mark: "scenario-form-instrumental", leg: "12d", rel: "ui/app.js", line: '    if (f === "clause") return w("clause", L);' },
      { mark: "scenario-form-nominative", leg: "12d", rel: "ui/app.js", line: '    return w("topic", L) || w("topic", commentLangOf(S.open && S.open.draft, langs()));' },
      { mark: "open-scenario-rename", leg: "14a", rel: "src/studio.mjs", line: "  if (false) {" },
      { mark: "open-z-outside-polish", leg: "14a", rel: "src/studio.mjs", line: "        else { put = \"{Z}\"; }" },
      { mark: "open-paired", leg: "14a", rel: "src/studio.mjs", line: "        if ((m[1] === \"Z\" && m[2] != null) || at < read) continue;" },
      { mark: "open-z-space", leg: "14a", rel: "src/studio.mjs", line: '  if (ZCUT_SP.test(prev)) return [at, end, ""];' },
      { mark: "open-scenario-forms", leg: "14c", rel: "src/studio.mjs", line: "  void 0;" },
      { mark: "var-jump", leg: "15a", rel: "src/studio.mjs", line: "    void 0;" },
      { mark: "vr-name-gender", leg: "12c", rel: "ui/app.js", line: "    const firstVoc = L === \"pl\" && v.plVocative ? v.plVocative(first) : first;" },
      { mark: "vr-new-asks", leg: "5j", rel: "ui/app.js", line: "" },
      { mark: "vr-jump-asks", leg: "5j", rel: "ui/app.js", line: "      const keepDraft = false;" },
      { mark: "vr-own-langs", leg: "16a", rel: "ui/app.js", line: "" },
      { mark: "lang-off-variables", leg: "16a", rel: "src/studio.mjs", line: "" },
      { mark: "open-label-kept", leg: "14d", rel: "src/studio.mjs", line: "" },
      { mark: "vr-name-former", leg: "12e", rel: "ui/app.js", line: "    if (s !== was && ML_RETIRED[\"{\" + s + \"}\"]) return T(\"{OLD} is no longer a token. Write {NEW} in its place.\", { OLD: \"{\" + s + \"}\", NEW: ML_RETIRED[\"{\" + s + \"}\"] });" },
      { mark: "vr-name-back", leg: "5r", rel: "ui/app.js", line: "      if (false) {" },
      { mark: "vr-name-leave", leg: "5t", rel: "ui/app.js", line: "    if (false) return;" },
      { mark: "vr-z-agrees", leg: "12g", rel: "ui/app.js", line: "    if (false) out = out;" },
      { mark: "ml-token-long", leg: "13l", rel: "ui/app.js", line: "  const ML_TOKEN = /\\{([^{}\\r\\n]{1,40})\\}/g;" },
      { mark: "ck-token-long", leg: "13l", rel: "ui/app.js", line: "  const CK_TOKEN = /\\{[^{}\\r\\n]{1,40}\\}/;" },
    ],
  });

  process.stdout.write("\nvariables-page  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  if (asserted !== EXPECTED) {
    process.stderr.write("variables-page  expected " + EXPECTED + " assertions, ran " + asserted + "\n");
    failed++;
  }
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "variables-page");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stdout.write("  FAIL the run threw: " + String(e && e.stack || e).split("\n").slice(0, 5).join(" | ") + "\n");
  process.exit(1);
});
