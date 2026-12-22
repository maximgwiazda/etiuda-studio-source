/* CUT TEXT FADES, NOTHING ENDS IN AN ELLIPSIS (a ruling:
 * nothing in Studio shortens itself with ellipsis; all text shortens
 * with fade off, as it does in Desk, though ellipsis chosen deliberately for another reason can stay).
 *
 * Node only, no window. What it holds:
 *   1. the sheet: no `text-overflow:ellipsis` and no `line-clamp` anywhere in ui/index.html (the whole
 *      file, not only its <style>, in any letter case), and every rule in the <style> that clips a single
 *      line (overflow hidden with white-space nowrap) is a box ui/app.js's cut pass measures (CUT_SEL),
 *      carries its own mask-image, or is named below as a box that is not text;
 *   2. the code: every string literal holding an ellipsis (typed, escaped as … or \u{2026}, or an
 *      entity), three dots, or the words "ellipsis" or "line-clamp", in ui/, src/ and shell/, is one of
 *      the deliberate ones listed below with its reason; and no code, comments apart, builds one with
 *      fromCharCode(8230) or sets textOverflow or lineClamp; so a new cut with dots goes red;
 *   3. the pass itself, on a stand-in page with laid-out numbers: a line whose ink runs past its
 *      box is marked on that side and given its words as a tooltip, a line that fits is not, and a
 *      box of lines that runs out is cut at its foot;
 *   4. the words a page's own code cuts (the file's cells, a find's context, a quoted clause, a
 *      diff's window) reach the screen faded at the cut end, with no dots.
 * A planted line with a cut and an ellipsis, a planted sheet rule, and every other way back listed above
 * are found (the controls), and a comment that only speaks of them is not.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";
import { uiCode } from "./ui-code.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const read = (...p) => fs.readFileSync(path.join(ROOT, ...p), "utf8");
let failures = 0, legs = 0;
function check(ok, what) { legs++; if (!ok) failures++; console.log((ok ? "  ok   " : "  FAIL ") + what); }

/* ---- 1. the sheet ----------------------------------------------------------------------------- */

const SHEET = read("ui", "index.html");
const cssOf = (html) => {
  const a = html.indexOf("<style>"), b = html.indexOf("</style>");
  if (a < 0 || b < a) throw new Error("fade-off: no <style> in the sheet");
  return html.slice(a, b).replace(/\/\*[\s\S]*?\*\//g, "");
};
/** The whole file with its comments taken out, CSS and HTML: a rule or a style attribute anywhere in it counts. */
const uncommentedHtml = (html) => html.replace(/<!--[\s\S]*?-->/g, "").replace(/\/\*[\s\S]*?\*\//g, "");
const SHEET_ELLIPSIS = /text-overflow\s*:\s*ellipsis/i, SHEET_CLAMP = /line-clamp/i;
/** Every rule that clips one line: its selector list and declarations. */
function clippers(css) {
  const out = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  for (let m; (m = re.exec(css));) {
    const d = m[2];
    /* A rule that carries its own mask-image fades its cut end itself, whether or not the text is cut. */
    if (/overflow(-x)?\s*:\s*(hidden|clip)/i.test(d) && /white-space\s*:\s*nowrap/i.test(d) && !/mask-image\s*:/i.test(d))
      out.push(m[1].trim().replace(/\s+/g, " "));
  }
  return out;
}
/* Boxes that clip a line and are not a line of text a reader is meant to finish. */
const NOT_TEXT = {
  ".tab": "a tab is a row of boxes; its name is .tab .nm, which is measured, and Projects keeps its width",
  ".sbar": "the status text is lines of boxes; the one that can be long, the folder, is .sbar .sb-dir",
  ".sr": "the words a screen reader hears, one pixel square on purpose",
  ".mt-readings": "the readings Maintenance gives a screen reader, one pixel square and clipped on purpose, like .sr",
  ".op-say": "the words the Administration page gives a screen reader, one pixel square and clipped on purpose, like .sr",
  ".reg .st[data-at] .tx": "a chip's whole sentence, kept for a screen reader while its short form shows, one pixel square on purpose",
  "#regGhost": "the picture of a row held by the pointer while a category is dragged; it is gone at the drop and holds no text to finish",
  ".cchip": "a catalog chip is a row of boxes; its name is .cchip>span, which is measured, and its mark wraps out of sight rather than squeezing the name (2026-12-02)",
};
const APP = read("ui", "app.js");
/* The page's code under ui/app.js's name: every script ui/index.html loads but the two read under their own names below. */
const OWN_UI = ["ui/lang.js", "ui/icons.js"];
const PAGE = uiCode(ROOT, { except: OWN_UI });
const readSource = (f) => (f === "ui/app.js" ? PAGE : read(f));
const cutSel = (src) => {
  const m = /const CUT_SEL = ([^;]+);/.exec(src);
  if (!m) return null;
  return vm.runInNewContext(m[1]).split(",").map((s) => s.trim());
};
function sheetFaults(html, app) {
  const css = cssOf(html), whole = uncommentedHtml(html), sel = cutSel(app) || [];
  const f = [];
  if (SHEET_ELLIPSIS.test(whole)) f.push("text-overflow:ellipsis");
  if (SHEET_CLAMP.test(whole)) f.push("line-clamp");
  clippers(css).forEach((s) => s.split(",").map((x) => x.trim()).forEach((one) => {
    if (sel.indexOf(one) < 0 && !NOT_TEXT[one]) f.push("unmeasured " + one);
  }));
  return f;
}
const sel = cutSel(PAGE);
check(!!sel && sel.length >= 8, "1a ui/app.js names the boxes its cut pass measures (CUT_SEL): " + JSON.stringify(sel));
const sheetNow = sheetFaults(SHEET, PAGE);
check(sheetNow.length === 0, "1b the sheet carries no ellipsis and no line clamp, and every rule clipping one line is measured"
  + " or named as no text: " + JSON.stringify(sheetNow));
const planted = SHEET.replace("</style>", ".planted-a{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n"
  + ".planted-b{display:-webkit-box;-webkit-line-clamp:2}\n</style>");
const plantedF = sheetFaults(planted, PAGE);
check(plantedF.join("|") === "text-overflow:ellipsis|line-clamp|unmeasured .planted-a",
  "1c CONTROL: a planted rule with an ellipsis and an unmeasured clip, and a planted clamp, are all three found: " + JSON.stringify(plantedF));
/* The other ways in: capitals, and a style attribute or a second style block outside the one the sheet's rules sit in.
   Each alone, so none hides behind another. */
const sheetPlants = {
  "capitals in a rule": (h) => h.replace("</style>", ".planted-c{TEXT-OVERFLOW:ELLIPSIS}\n</style>"),
  "a clamp in capitals": (h) => h.replace("</style>", ".planted-d{-WEBKIT-LINE-CLAMP:2}\n</style>"),
  "an ellipsis in a style attribute in the body": (h) => h.replace("<body>", '<body><div style="white-space:nowrap;text-overflow: ellipsis">x</div>'),
  "a clamp in a style attribute in the body": (h) => h.replace("<body>", '<body><div style="-webkit-line-clamp:3">x</div>'),
  "a rule in a second style block": (h) => h.replace("</body>", "<style>.planted-e{text-overflow:ellipsis}</style></body>"),
};
/* 1f: a rule that clips one line and carries its own mask is faded, one without is found. */
const maskedClip = sheetFaults(SHEET.replace("</style>", ".planted-m{white-space:nowrap;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 16px),transparent)}\n</style>"), PAGE);
const bareClip = sheetFaults(SHEET.replace("</style>", ".planted-n{white-space:nowrap;overflow:hidden}\n</style>"), PAGE);
check(maskedClip.length === 0 && bareClip.join("|") === "unmeasured .planted-n",
  "1f CONTROL: a one-line clip that carries its own mask is faded and passes, and the same clip with none is found: " + JSON.stringify([maskedClip, bareClip]));
const sheetMiss = Object.keys(sheetPlants).filter((k) => sheetFaults(sheetPlants[k](SHEET), PAGE).length === 0);
const sheetSaid = sheetFaults(SHEET.replace("<body>", "<body><!-- text-overflow:ellipsis and line-clamp are not used here -->"), PAGE);
check(sheetMiss.length === 0 && sheetSaid.length === 0,
  "1e CONTROL: " + Object.keys(sheetPlants).length + " more ways to put a cut back in the sheet are each found alone (not found: "
  + JSON.stringify(sheetMiss) + "), and an HTML comment that only names them is not: " + JSON.stringify(sheetSaid));
const shellPages = fs.readdirSync(path.join(ROOT, "shell")).filter((f) => /\.(html|css)$/.test(f));
check(shellPages.every((f) => !SHEET_ELLIPSIS.test(uncommentedHtml(read("shell", f))) && !SHEET_CLAMP.test(uncommentedHtml(read("shell", f)))),
  "1d the shell carries no sheet of its own that cuts with an ellipsis (" + shellPages.length + " page(s) of its own)");

/* ---- 2. the code ------------------------------------------------------------------------------- */

/** The string literals of a JavaScript source, comments and regular expressions skipped. Template
 *  literals give their text outside ${...}; a regex is told from a division by the token before it. */
function literals(src, comments) {
  const out = [];
  let i = 0, prev = "";
  const n = src.length;
  const regexOk = () => prev === "" || /[(,=:[!&|?{};+\-*%<>~^]$/.test(prev) || /\b(return|typeof|case|of|in|do|else|void|delete|new|throw|yield|await)$/.test(prev);
  function readString(q) {
    let s = "";
    i++;
    while (i < n && src[i] !== q) {
      if (src[i] === "\\") { s += src[i] + src[i + 1]; i += 2; continue; }
      s += src[i++];
    }
    i++;
    return s;
  }
  while (i < n) {
    const c = src[i], d = src[i + 1];
    if (c === "/" && d === "/") { const from = i; while (i < n && src[i] !== "\n") i++; if (comments) comments.push([from, i]); continue; }
    if (c === "/" && d === "*") { const from = i, e = src.indexOf("*/", i + 2); i = e < 0 ? n : e + 2; if (comments) comments.push([from, i]); continue; }
    if (c === "'" || c === '"') { out.push(readString(c)); prev = "x"; continue; }
    if (c === "`" ) {
      let s = ""; i++;
      while (i < n && src[i] !== "`") {
        if (src[i] === "\\") { s += src[i] + src[i + 1]; i += 2; continue; }
        if (src[i] === "$" && src[i + 1] === "{") {
          /* the expression inside is code: scan it with the same reader, to its closing brace */
          i += 2; let depth = 1; const from = i;
          while (i < n && depth) {
            const ch = src[i];
            if (ch === "'" || ch === '"') { out.push(readString(ch)); continue; }
            if (ch === "{") depth++;
            else if (ch === "}") depth--;
            i++;
          }
          s += "${" + src.slice(from, i - 1) + "}";
          continue;
        }
        s += src[i++];
      }
      i++;
      out.push(s); prev = "x"; continue;
    }
    if (c === "/" && regexOk()) {
      i++; let cls = false;
      while (i < n) {
        const ch = src[i];
        if (ch === "\\") { i += 2; continue; }
        if (ch === "[") cls = true; else if (ch === "]") cls = false;
        else if (ch === "/" && !cls) break;
        else if (ch === "\n") break;
        i++;
      }
      i++;
      while (/[a-z]/.test(src[i] || "")) i++;
      prev = "x"; continue;
    }
    if (/\s/.test(c)) { i++; continue; }
    if (/[\w$]/.test(c)) { let w = ""; while (i < n && /[\w$]/.test(src[i])) w += src[i++]; prev = w; continue; }
    prev = c;
    i++;
  }
  return out;
}
/* An ellipsis however a literal writes it: typed, three dots, escaped (…, \u{2026}), an entity, or named in words. */
const DOTS = /…|\.\.\.|\\u2026|\\u\{0*2026\}|&hellip;|&#0*8230;|&#x0*2026;|ellipsis|line-clamp/i;
/* And in code, outside any literal's reach: built from its code point, or set through the style object. */
const BUILT = [[/fromCharCode\s*\([^)]*\b(8230|0x2026)\b/i, "fromCharCode(8230)"], [/textOverflow/, "textOverflow"], [/[Ll]ineClamp/, "lineClamp"]];
/** The source with its comments taken out, which is where a word about an ellipsis is allowed to sit. */
function uncommented(src) {
  const comments = [];
  literals(src, comments);
  let out = "", at = 0;
  comments.forEach(([a, b]) => { out += src.slice(at, a) + " "; at = b; });
  return out + src.slice(at);
}
/* The deliberate ones, each with its reason. An ellipsis that names an act opening a further step is
   the desk's own convention (its menu says "Show tour…"); a state in progress is unfinished, not cut. */
const KEPT = {
  "ui/app.js": {
    "Drafting…": "the drafting job's row while the organisation's model works: in progress, not cut (board 992)",
    "Testing…": "the AI service's connection test while it runs: in progress, not cut (board 992)",
    "Splitting…": "the import's row while the organisation's model splits the replies: in progress, not cut (board 992)",
    "Splitting… part {N} of {TOTAL}": "the import's row while the organisation's model splits a part: in progress, not cut (board 992)",
    "Change folder…": "a button that opens the folder picker",
    "Open a catalog file…": "a rail row and a Library button that open the catalog-file dialog",
    "Import replies…": "a rail row, a Library button and the empty block's button that open the file picker",
    "Choose a file…": "the Import page's button that opens the file picker",
    "Choose a file instead…": "the same button under the pasted text",
    "Another file…": "the same button beside a file already read",
    "Reading {FILE}…": "the Import page while the shell reads the file: in progress, not cut",
    "Change catalogs folder…": "the button of a moved catalog's page that opens the folder picker (the old Open a folder)",
    "Point to this catalog's folder…": "the button of a tab that will not open, which opens the folder picker for that one catalog",
    "Settings…": "a Menu row that opens the Settings cover",
    "Add seats…": "Buy's button where the account already pays, which opens its subscription at the payment provider (board 1020)",
    "Show tour…": "a Menu row that opens the tour, the desk's own wording",
    "\\u2026": "Where it goes: a folder's path too long for its line is cut in the middle, keeping the drive and the last folder, the whole path on the pointer's rest (the designer's)",
    /* Moved (the Team page redrawn as the design of record draws its head and Team settings): "Rename this team…", "Export a plain
       copy…" and "Make another team…" left with the old page, and the head's three and the plain copy's press took their places. */
    "Rename…": "the Team page's head: a button that opens the rename cover",
    "New team…": "the Team page's head and its menu of teams: a button that opens the new team's cover",
    "The people who receive a catalog. <b>New team…</b> starts one; <b>Add people…</b> then invites by email address, and admits a colleague who has signed in. Click <b>Team</b>.": "the tour names two buttons by their own words",
    "Add people…": "the Team page's head: a button that opens a bubble",
    "Choose a team leader…": "the Team page of a team with no leader: a button that opens a choice",
    "End team…": "the Team page's head: a button that opens the end of the team's question",
    "Export…": "Team settings' plain copy: a button that opens the save dialog",
    "Save the drafts as files…": "the stopped door's way out, which opens the save dialog for each project's catalog files (S-3)",
    "Export to Excel…": "a button that opens the save dialog for the statistics workbook",
    "Export catalog file…": "a catalog's menu row that opens the save dialog for its catalog file",
    "Let go of the team…": "an act that opens its question (the Team screen, a team this Studio holds no keys for)",
    "Licence…": "a button in Settings that opens the Licence cover (licence service S6)",
    "Save the template…": "a button that opens the folder dialog for the IT department's template (sense pass finding 17)",
    "Restore to the draft…": "a button on each Archive row that opens the rollback's cover (Studio 1, the edition rollback)",
    /* Forget my other computers… left this list with its Account row button (B1b). */
    /* The key's backup presses and their lines (Restore it from a backup copy…, Restore a backup…, Make a backup copy…, Make another…,
       Save the copy…, Choose…, Choose the backup copy…, Open the folder…) left this list with the key's backup copy (B1b). */
    /* Accept…, the button of a naming's row under Seat in Account, left this list with the naming (one seat per person). */
    "Press keys…": "a shortcut row while it waits for the keys to record: in progress, not cut (board 965, S4b)",
    "Replace the keys…": "a button on Account that opens the window that asks before the keys are replaced",
    "Replacing the keys… Teams and this computer go on working meanwhile.": "Account's line while the keys are replaced: in progress, not cut",
    "Sending to Etiuda's servers…": "the Publish window's line while the revision is on its way to the servers: in progress, not cut",
    "The people who receive a catalog. <b>New team…</b> starts one; <b>Add people…</b> then invites by email address, and admits a colleague who has signed in. Click <b>Team</b>.": "the tour's step naming two buttons, with their dots as the buttons write them",
    "<b>+</b> makes one: empty or from a file. <b>Open a catalog file…</b> in the Repertoire brings in one made elsewhere. <b>Show tour</b> brings this tour back.": "the tour's step naming a rail row that opens the catalog-file dialog, with its dots as the row writes them",
    "Add people…": "a button that opens the question asking for addresses",
    "Choose a team leader…": "a button that opens the choice of a leader",
    "Sending rev {N}…": "a team's line while the revision is on its way to it: in progress, not cut",
    "Add to a team…": "a button in Catalog details that opens the choice of teams",
    "Create and import…": "the New catalog page's button that makes the catalog and opens the file picker for its import",
    "...": "the dots src/diff.mjs and src/commitment.mjs put in their text, which the screen takes off and fades (diffSide, phraseHtml)",
    "{GENDER:…|…|…}": "the inline form's places, as the copywriter writes the token on the Variables page (board 845, A14), not a cut",
    "{DAYPART:…|…}": "the same, A15",
    "{…}": "a variable not yet named, its places as above",
    "…": "one place per rule in the inline form a card may write, under In a card (board 845, A101)",
    "…\\\\": "the mark before the last two steps of a folder chip, where the earlier steps are cut (board 976, item 11)",
  },
  "ui/lang.js": {
    "Choose a file…": "the key of the English above", "Wybierz plik…": "its Polish",
    "Choose a file instead…": "the key of the English above",
    "Another file…": "the key of the English above", "Inny plik…": "its Polish",
    "Reading {FILE}…": "the key of the English above", "Trwa odczyt pliku {FILE}…": "its Polish",
    "Let go of the team…": "the key of the English above", "Odłącz zespół…": "its Polish",
    "Testing…": "the key of the English above (board 992)",
    "Sprawdzanie…": "its Polish (board 992)",
    "Drafting…": "the key of the English above (board 992)",
    "Szkicowanie…": "its Polish (board 992)",
    "Splitting…": "the key of the English above (board 992)",
    "Dzielenie…": "its Polish (board 992)",
    "Splitting… part {N} of {TOTAL}": "the key of the English above (board 992)",
    "Dzielenie… część {N} z {TOTAL}": "its Polish (board 992)",
    "Change folder…": "the key of the English above", "Zmień folder…": "its Polish",
    "Open a catalog file…": "the key of the English above", "Otwórz plik katalogu…": "its Polish",
    "Import replies…": "the key of the English above", "Importuj odpowiedzi…": "its Polish",
    "Change catalogs folder…": "the key of the English above", "Zmień folder katalogów…": "its Polish",
    "Point to this catalog's folder…": "the key of the English above", "Wskaż folder tego katalogu…": "its Polish",
    "Rename…": "the key of the English above", "Zmień nazwę…": "its Polish",
    "New team…": "the key of the English above", "Nowy zespół…": "its Polish",
    "The people who receive a catalog. <b>New team…</b> starts one; <b>Add people…</b> then invites by email address, and admits a colleague who has signed in. Click <b>Team</b>.": "the key of the English above", "Osoby, które otrzymują katalog. <b>Nowy zespół…</b> tworzy zespół; potem <b>Dodaj osoby…</b> zaprasza adresem e-mail i przyjmuje osoby z organizacji, które już się zalogowały. Proszę kliknąć <b>Zespół</b>.": "its Polish",
    "Add people…": "the key of the English above", "Dodaj osoby…": "its Polish",
    "Choose a team leader…": "the key of the English above", "Wybierz lidera zespołu…": "its Polish",
    "End team…": "the key of the English above", "Rozwiąż zespół…": "its Polish",
    "Export…": "the key of the English above", "Eksportuj…": "its Polish",
    "Settings…": "the key", "Ustawienia…": "its Polish",
    "Add seats…": "the key (board 1020)", "Dodaj miejsca…": "its Polish",
    "Show tour…": "the key", "Pokaż przewodnik…": "its Polish",
    "Press keys…": "the key", "Naciśnij klawisze…": "its Polish",
    "Replace the keys…": "the key", "Wymień klucze…": "its Polish",
    "Replacing the keys… Teams and this computer go on working meanwhile.": "the key", "Trwa wymiana kluczy… Zespoły i ten komputer działają w tym czasie bez zmian.": "its Polish",
    "Sending to Etiuda's servers…": "the key", "Wysyłanie na serwery Etiudy…": "its Polish",
    "The people who receive a catalog. <b>New team…</b> starts one; <b>Add people…</b> then invites by email address, and admits a colleague who has signed in. Click <b>Team</b>.": "the key", "Osoby, które otrzymują katalog. <b>Nowy zespół…</b> tworzy zespół; potem <b>Dodaj osoby…</b> zaprasza adresem e-mail i przyjmuje osoby z organizacji, które już się zalogowały. Proszę kliknąć <b>Zespół</b>.": "its Polish",
    "<b>+</b> makes one: empty or from a file. <b>Open a catalog file…</b> in the Repertoire brings in one made elsewhere. <b>Show tour</b> brings this tour back.": "the key", "<b>+</b> tworzy katalog: pusty albo z pliku. <b>Otwórz plik katalogu…</b> w Repertuarze wczytuje katalog przygotowany gdzie indziej. <b>Pokaż przewodnik</b> otwiera ten przewodnik ponownie.": "its Polish",
    "Add to a team…": "the key", "Dodaj do zespołu…": "its Polish",
    "Sending rev {N}…": "the key", "Wysyłanie wer. {N}…": "its Polish",
    "Add people…": "the key", "Dodaj osoby…": "its Polish",
    "Choose a team leader…": "the key", "Wybierz lidera zespołu…": "its Polish",
    "Create and import…": "the key", "Utwórz i importuj…": "its Polish",
    "Save the drafts as files…": "the key", "Zapisz szkice jako pliki…": "its Polish (the sign-in screens' words; was \"Zapisz wersje robocze jako pliki…\", S-3)",
    "Export to Excel…": "the key", "Eksportuj do Excela…": "its Polish",
    "Export catalog file…": "the key", "Eksportuj plik katalogu…": "its Polish",
    /* The key's backup presses and their lines (Restore it from a backup copy…, Restore a backup…, Make a backup copy…, Make another…,
       Save the copy…, Choose…, Choose the backup copy…, Open the folder…, the K8 line and the W10 refusal naming Make a backup copy…),
       English and Polish, left this list with their keys in ui/lang.js (B1b mends: lang-reached lr1). */
    "Licence…": "the key", "Licencja…": "its Polish",
    "Save the template…": "the key", "Zapisz szablon…": "its Polish",
    "Restore to the draft…": "the key", "Przywróć do szkicu…": "its Polish",
    /* Accept… and Przyjmij… left with the naming, as above. */
    // Moved (wording): "Aby przywrócić klucz podpisu, wystarczy wybrać plik zapisany przez Studio przyciskiem Utwórz kopię zapasową…; jeśli nie zmieniono mu nazwy, zaczyna się od etiuda-studio-key-. Plik {FILE} nie jest taką kopią.": "its Polish, naming Utwórz kopię zapasową…",
  },
  /* src/studio.mjs's one, readBackup's refusal naming Make a backup copy…, went with readBackup (B1b). */
  "src/diff.mjs": {
    "...": "the lines a person reads as plain text, outside Studio too (tools/diff.mjs, the release notes, the audit's export), where no fade exists; on screen the cut end fades (diffSide)",
  },
  "src/commitment.mjs": {
    "...": "the quoted clause is the key a dismissal is kept under, so its text stays as it was; on screen the cut end fades (phraseHtml)",
  },
  "src/adapt.mjs": {
    "\\u2026":"the character the HTML entity &hellip; stands for, decoded from an imported file's own text (the import's faithfulness build): the person's ellipsis, not a cut",
  },
  "src/studio.mjs": {
    "\\u2026": "Studio's own fault's details (faultLines), copied for a report and never shown: it marks text taken out so a reply's words never leave, not a cut",
  },
  "src/paste.mjs": {
    "\\u2026": "the character the HTML entity &hellip; stands for, decoded from a pasted document's own text (board 956, row 2): the person's ellipsis, not a cut",
  },
  "shell/main.js": {
    " text only, as one JSON object and nothing else: {\"title\": {\"<language code>\": \"...\"}, \"body\": {\"<language code>\":": "the shape the customer's model is asked to answer in, part of the prompt sent on the lead's act and never shown on a screen (board 992), not a cut",
    " \"...\"}, \"category\": \"a category name\", \"intents\": [\"a scenario name\"]}": "the shape the customer's model is asked to answer in, part of the prompt sent on the lead's act and never shown on a screen (board 992), not a cut",
  },
  "src/import-text.mjs": {
    '{"cards":[{"title":{"<lang>":"..."},"category":"<short-key>",': "a placeholder in the shape a model is asked to answer in, not a cut",
    '  "categoryLabel":{"<lang>":"..."},"intents":["<what the customer asked>"],': "the same placeholder shape",
    '  "bodies":[{"lang":"<code>","spans":[{"from":"...","to":"...","chars":0}]}]}]}': "the same placeholder shape",
    '   characters may instead be given whole, as {"text":"..."}, copied exactly.': "the same placeholder shape",
  },
};
const SOURCES = ["ui/app.js"].concat(OWN_UI)
  .concat(fs.readdirSync(path.join(ROOT, "src")).filter((f) => /\.(mjs|cjs|js)$/.test(f)).map((f) => "src/" + f))
  .concat(fs.readdirSync(path.join(ROOT, "shell")).filter((f) => /\.(js|cjs|mjs|html)$/.test(f)).map((f) => "shell/" + f));
/* Three dots kept for the screen's own handling of them are counted, so a new pair of dots is still found. */
const TIMES = { "src/studio.mjs": { "\\u2026": 2 }, "ui/app.js": { "...": 2, "…": 1, "\\u2026": 1 }, "src/diff.mjs": { "...": 3 }, "src/commitment.mjs": { "...": 1 } };
function codeFaults(file, src) {
  const kept = KEPT[file] || {}, times = TIMES[file] || {}, seen = {};
  const code = uncommented(src);
  return literals(src).filter((s) => {
    if (!DOTS.test(s)) return false;
    if (!Object.prototype.hasOwnProperty.call(kept, s)) return true;
    seen[s] = (seen[s] || 0) + 1;
    return Object.prototype.hasOwnProperty.call(times, s) && seen[s] > times[s];
  }).map((s) => file + " " + JSON.stringify(s))
    .concat(BUILT.filter(([re]) => re.test(code)).map(([, name]) => file + " builds a cut with " + name));
}
const found = [];
let scanned = 0;
SOURCES.forEach((f) => { const src = readSource(f); scanned += literals(src).length; found.push(...codeFaults(f, src)); });
check(found.length === 0 && scanned > 5000,
  "2a every string literal with an ellipsis or three dots in ui/, src/ and shell/ is one of the deliberate ones, each with its"
  + " reason (" + SOURCES.length + " files, " + scanned + " literals read): " + JSON.stringify(found));
const keptSeen = [];
Object.keys(KEPT).forEach((f) => { const ls = literals(readSource(f)); Object.keys(KEPT[f]).forEach((k) => { if (ls.indexOf(k) < 0) keptSeen.push(f + " " + k); }); });
check(keptSeen.length === 0, "2b every deliberate one listed is still in its file, so the list cannot outlive its reasons: " + JSON.stringify(keptSeen));
const plantedCode = PAGE + '\nconst shortName = (s) => s.length > 20 ? s.slice(0, 20) + "…" : s;\nconst tail = (s) => s.slice(0, 9) + `...`;\n';
const plantedFound = codeFaults("ui/app.js", plantedCode);
check(plantedFound.length === 2, "2c CONTROL: a planted cut with an ellipsis and one with three dots in a template are both found: "
  + JSON.stringify(plantedFound));
check(literals('const r = /a\\.\\.\\.b/.test(x) ? "x" : 1 / 2; const y = "z";').join("|") === "x|z",
  "2d CONTROL: the reader skips a regular expression and a division, and reads the strings around them");
/* Every other way back, planted alone at the foot of the real file, each found; and the same words in comments, found nowhere. */
const codePlants = {
  "a string with the escape": 'const a = "\\u2026";',
  "a string with the braced escape": 'const a = "\\u{2026}";',
  "an entity by name": 'const a = "&hellip;";',
  "an entity by number": 'const a = "&#8230;";',
  "an entity in hex": 'const a = "&#x2026;";',
  "fromCharCode(8230)": "const a = String.fromCharCode(8230);",
  "fromCharCode(0x2026) among others": "const a = String.fromCharCode(0x2018, 0X2026);",
  "textOverflow set in code": "const a = (el) => { el.style.textOverflow = mode; };",
  "lineClamp set in code": "const a = (el) => { el.style.webkitLineClamp = 2; };",
  "a string that says ellipsis": 'const a = "text-overflow: Ellipsis";',
  "a string that says line-clamp": "const a = '-webkit-line-clamp:2';",
  "a template that says ellipsis": "const a = `<i style=\"text-overflow:ellipsis\">${x}</i>`;",
};
const codeMiss = Object.keys(codePlants).filter((k) => codeFaults("ui/app.js", PAGE + "\n" + codePlants[k] + "\n").length === 0);
check(codeMiss.length === 0, "2e CONTROL: " + Object.keys(codePlants).length + " more ways to bring an ellipsis back into the code are each found alone"
  + " (not found: " + JSON.stringify(codeMiss) + ")");
const commentsOnly = PAGE + "\n// textOverflow, lineClamp, fromCharCode(8230), \\u2026, &hellip; and ellipsis, said in a line comment\n"
  + "/* line-clamp and an ellipsis …, said in a block comment */\n";
check(codeFaults("ui/app.js", commentsOnly).length === 0 && codeFaults("ui/app.js", PAGE).length === 0,
  "2f CONTROL: the same words in a comment are not a cut, and the file as it stands has none: " + JSON.stringify(codeFaults("ui/app.js", commentsOnly)));

/* ---- 3. the cut pass, on laid-out numbers ------------------------------------------------------- */

const P = loadPage({ api: null, uiLang: "en", source: APP.replace("  boot();\n})();",
  "  window.__cut = { cutPass, cutSides, CUT_SEL, CUT_FOOT, set: (r) => { cutRange = r; } };\n  boot();\n})();") });
const C = P.sandbox.__cut;
check(!!C && typeof C.cutPass === "function", "3a the page has its cut pass");
/** A laid-out box: its rect, its padding, its ink's left and right, its classes and title as written. */
function box(rect, ink, text, more) {
  const cls = new Set();
  const attrs = Object.assign({}, (more && more.attrs) || {});
  return Object.assign({
    rect, ink, textContent: text, scrollHeight: 0, clientHeight: 0,
    getBoundingClientRect: () => rect,
    classList: { toggle(c, on) { if (on) cls.add(c); else cls.delete(c); }, contains: (c) => cls.has(c) },
    hasAttribute: (k) => Object.prototype.hasOwnProperty.call(attrs, k),
    setAttribute(k, v) { attrs[k] = String(v); },
    get title() { return attrs.title; }, set title(v) { attrs.title = v; },
    cls, attrs,
  }, more || {});
}
const R = (l, r) => ({ left: l, right: r, top: 0, bottom: 20, width: r - l, height: 20 });
const lines = [
  box(R(0, 100), R(0, 140), "A long project name"),                  // runs past its right
  box(R(0, 100), R(0, 90), "Short"),                                  // fits
  box(R(0, 100), R(-30, 100), "Scrolled to its end"),                // runs past its left
  box(R(0, 100), R(0, 150), "Has its own title", { attrs: { title: "the folder" } }),
];
const feet = [box(R(0, 100), R(0, 100), "Two lines and more", { scrollHeight: 60, clientHeight: 40 }),
  box(R(0, 100), R(0, 100), "Two lines", { scrollHeight: 40, clientHeight: 40 })];
let inkOf = null;
C.set({ selectNodeContents(el) { inkOf = el; }, getBoundingClientRect() { return inkOf.ink; } });
const doc = P.doc;
const qsa = doc.querySelectorAll;
doc.querySelectorAll = (s) => (s === C.CUT_SEL ? lines : s === C.CUT_FOOT ? feet : qsa.call(doc, s));
P.sandbox.getComputedStyle = () => ({ borderLeftWidth: "0", borderRightWidth: "0", paddingLeft: "0", paddingRight: "0" });
C.cutPass();
const st = (b) => [...b.cls].sort().concat(b.attrs.title !== undefined ? ["title=" + JSON.stringify(b.attrs.title)] : []).join(" ");
check(st(lines[0]) === 'cut-r is-cut title="A long project name"', "3b a line running past its right edge fades there and its words are its tooltip: " + st(lines[0]));
check(st(lines[1]) === "", "3c CONTROL: a line that fits is neither faded nor given a tooltip: " + JSON.stringify(st(lines[1])));
check(st(lines[2]) === 'cut-l is-cut title="Scrolled to its end"', "3d a line whose ink starts before its box fades at its left: " + st(lines[2]));
check(st(lines[3]) === 'cut-r is-cut title="the folder"', "3e a box with a tooltip of its own keeps it, faded all the same: " + st(lines[3]));
check(st(feet[0]) === 'cut-b title="Two lines and more"' && st(feet[1]) === "",
  "3f a box of lines that runs out is cut at its foot, one that holds its lines is not: " + st(feet[0]) + " / " + JSON.stringify(st(feet[1])));
const heard = { ink: R(0, 400) }, seen = { ink: R(0, 95) };
const folder = box(R(0, 100), R(0, 400), "Catalog folder: Projects/one Projects/one", { querySelector: (s) => (s === ":scope > .sr" ? heard : null),
  childNodes: [heard, seen] });
const folderCut = box(R(0, 100), R(0, 400), "Catalog folder: Projects/one Projects/one", { querySelector: (s) => (s === ":scope > .sr" ? heard : null),
  childNodes: [heard, { ink: R(0, 130) }] });
lines.push(folder, folderCut);
C.cutPass();
check(st(folder) === "" && st(folderCut) === 'cut-r is-cut title="Catalog folder: Projects/one Projects/one"',
  "3h words only a screen reader hears are not the line: the folder that fits is whole, the one that does not fades: "
  + JSON.stringify(st(folder)) + " / " + st(folderCut));
lines[0].ink = R(0, 90);
C.cutPass();
check(st(lines[0]) === 'title=""', "3g a line that fits again loses its fade, and its tooltip empties rather than leaving: " + st(lines[0]));

/* ---- 4. the words a page's own code cuts --------------------------------------------------------- */

const H = loadPage({ api: null, uiLang: "en", source: APP.replace("  boot();\n})();",
  "  window.__cutw = { cutHtml, phraseHtml, diffSide };\n  boot();\n})();") }).sandbox.__cutw;
check(H.cutHtml("abcdefgh", false, true) === 'abcde<span class="fo-r">fgh</span>'
  && H.cutHtml("abcdefgh", true, false) === '<span class="fo-l">abc</span>defgh'
  && H.cutHtml("a<b>c", false, false) === "a&lt;b&gt;c",
  "4a a cut end fades over its last or first three characters, and words not cut are written as they are");
check(H.phraseHtml("We will refund every penny within thirty days of the parcel...") === 'We will refund every penny within thirty days of the par<span class="fo-r">cel</span>'
  && H.phraseHtml("The postage is on us") === "The postage is on us",
  "4c a quoted clause the commitment rule cut loses its dots and fades; one it did not cut is as it was");
const row = { was: "...abc def ghi...", becomes: "...abc dXf ghi", cut: { was: { l: true, r: true }, becomes: { l: true, r: false } } };
check(H.diffSide(row, "was") === '<span class="fo-l">abc</span> def <span class="fo-r">ghi</span>'
  && H.diffSide(row, "becomes") === '<span class="fo-l">abc</span> dXf ghi'
  && H.diffSide({ was: "...as written...", cut: null }, "was") === "...as written...",
  "4d a diff's side cut by its window loses the line's dots and fades at the cut end; a side the window did not cut keeps dots that are its own words");

const D = await import(new URL("../src/diff.mjs", import.meta.url));
const B = await import(new URL("../src/bulk.mjs", import.meta.url));
const canon = (v) => JSON.stringify(v);
const before = { cards: [{ id: "a", shelf: "s", title: { en: "x" }, body: { en: "0123456789".repeat(12) } }] };
const after = { cards: [{ id: "a", shelf: "s", title: { en: "x" }, body: { en: "0123456789".repeat(6) + "Z" + "0123456789".repeat(6) } }] };
const dd = D.diffCatalogs(before, after, canon, { values: true });
const cuts = [];
const withCuts = D.diffLines(dd, { values: true, width: 70, cuts });
check(JSON.stringify(withCuts) === JSON.stringify(D.diffLines(dd, { values: true, width: 70 }))
  && /^changed reply a text\.en {2}\.\.\..*\.\.\. {2}-> {2}\.\.\..*\.\.\.$/.test(withCuts[0])
  && JSON.stringify(cuts) === JSON.stringify([{ was: { l: true, r: true }, becomes: { l: true, r: true } }]),
  "4e the diff's lines are the lines they were, dots and all, and beside them each side's cut ends: " + JSON.stringify(cuts));
const rows = D.diffRows(withCuts, cuts);
check(rows.length === 1 && rows[0].cut === cuts[0] && rows[0].was.startsWith("...") && !/\.\.\./.test(H.diffSide(rows[0], "was")),
  "4f a row carries its line's cut, and the screen's side has no dots");
const one = { id: "one", kind: "request" }, two = { id: "two", kind: "request" };
const tagDiff = D.diffCatalogs({ tags: [one, two, { id: "gone", kind: "request" }] },
  { tags: [two, one, { id: "new", kind: "shelf" }] }, canon, { values: true });
const tagLines = D.diffLines(tagDiff);
const tagRows = D.diffRows(tagLines);
check(tagLines[0] === "added   category new" && tagLines[1] === "removed scenario gone"
  && tagRows[2].what === "moved scenarios" && tagRows[2].was === "one, two" && tagRows[2].becomes === "two, one",
  "4fa diff kinds and scenario ordering use renamed words in the same three columns");
const ctxOf = (text) => {
  const draft = { langs: [{ code: "en" }], cards: [{ id: "c", title: { en: "t" }, body: { en: text } }] };
  const r = B.findRows(draft, { find: "needle" });
  return r && r.rows[0] && r.rows[0].places[0];
};
const far = ctxOf("x".repeat(200) + " needle " + "y".repeat(200)), near = ctxOf("a needle b");
check(!!far && far.preCut === true && far.postCut === true && !/\.\.\./.test(far.pre + far.post)
  && !!near && near.preCut === false && near.postCut === false && near.pre === "a " && near.post === " b",
  "4g a find's context says which ends it cut, with no dots in the words: " + JSON.stringify(far && { preCut: far.preCut, postCut: far.postCut, pre: far.pre.slice(-6) }));

console.log(legs + " leg(s), " + failures + " failure(s)");
process.exit(failures ? 1 : 0);
