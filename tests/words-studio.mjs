/* STUDIO'S WORDS OF C07 AND C09 REACH THE PAGE (board 844, package 22: W3a, W3b, W3c, W3d, 10e, 10h).
 *
 *     node tests/words-studio.mjs
 *
 * The draft's rows themselves (her Polish character for character, the English as a literal in its place, the English
 * they replaced gone) were retired on 2026-11-11 (ruled): a row could go red only when the
 * words were changed on purpose. A pair missing from the table is
 * tests/polish.mjs's 5a and 7a, and the lint frames' tests/format-said.mjs.
 *
 *   wd5  the lint's {STATE} reaches the page through the table, in Polish, for both states, and stays English in English
 *   wd6  every confirmation bubble asks a question its Confirm answers: its heading is a key of the table ending in "?", in
 *        English and in Polish, and its two presses are Cancel then Confirm, in that order in every bubble, the Confirm on its act
 *   wd6b the bubbles are counted against the page's sources: every Confirm press there is one of theirs, save the named forms
 *
 *   wd7  Polish says wydanie only of a release of the program: a revision of a catalog is a wersja
 *
 * Node only, no window. Exit 0 when every check holds, 1 when any fails.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";

const EXPECTED = 8;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}

/* The state word reaches the page through the table: said as a refusal, in each language. */
{
  const said = { frame: "grew.id: {STATE}, wanted the id of the catalog it grew from", vars: { STATE: "absent" } };
  const said2 = { frame: "desk.{PART}: {STATE}, wanted 64 lower-case hex characters", vars: { PART: "sig", STATE: "malformed" } };
  const pl = loadPage({ api: {}, uiLang: "pl" }).page, en = loadPage({ api: {}, uiLang: "en" }).page;
  pl.S.err = said; en.S.err = said;
  const a = pl.errText(), b = en.errText();
  pl.S.err = said2; en.S.err = said2;
  const c = pl.errText(), d = en.errText();
  check(a === "grew.id: brak; ma tu być identyfikator katalogu, z którego wyrósł ten katalog",
    "wd5 a Polish page says an absent field: " + JSON.stringify(a));
  check(c === "desk.sig: błędna wartość; poprawny zapis to 64 małe znaki szesnastkowe",
    "wd5 a Polish page says a malformed one: " + JSON.stringify(c));
  check(b === "grew.id: absent, wanted the id of the catalog it grew from" && d === "desk.sig: malformed, wanted 64 lower-case hex characters",
    "wd5 CONTROL: an English page still says the engine's own words: " + JSON.stringify([b, d]));
}

/* ---- Part 2, board 966: Audit leaves rail, becomes action on editions in Archive ------------- */
{
  const home = loadPage({ api: {}, uiLang: "en" });
  const P = home.page;
  P.S.screen = "project";
  P.S.section = "cards";
  P.S.open = {
    dir: "C:/Projects/demo",
    name: "demo",
    langs: { rows: [{ code: "en", name: "English" }] },
    draft: { cards: [] },
    editions: [],
    counts: { cards: 1, intents: 0, cats: 0 },
    lint: { errors: 0, warnings: 0, rows: [] },
  };
  P.paintRail();
  const railHtml = (home.doc.querySelector("#rail") || {}).innerHTML || "";
  check(!railHtml.includes('data-v="audit"') && !railHtml.includes(">Audit<"),
    "b966 the rail has no Audit row");

  // An edition in Archive offers Audit action, and pressing it opens the Audit screen on that edition
  P.S.section = "archive";
  const ED = "2026-11-08-01";
  P.S.arch = {
    editions: [
      { edition: ED, rev: 1, counts: { cards: 5 }, notes: "First edition" },
    ],
  };
  P.paintArchive();
  const archHtml = (home.doc.querySelector("#main") || {}).innerHTML || "";
  let auditLoadedWith = null;
  P.API = P.API || {};
  P.API.audit = async (dir, edition) => {
    auditLoadedWith = edition;
    return { edition, all: [edition], cards: [], counts: {} };
  };
  let actSuccess = false;
  if (P.ACTS && typeof P.ACTS["arch-audit"] === "function") {
    P.ACTS["arch-audit"]({ getAttribute: (attr) => (attr === "data-e" ? ED : "") });
    actSuccess = P.S.section === "audit";
  }
  check(actSuccess,
    "b966 a revision's Audit opens the screen for that revision (the bar that offers it is tests/archive-page.mjs's)");

}

/* ---- Part 3, wd6: a confirmation is a question that Confirm answers ------------------------------------------------------
   Each bubble is painted from its own builder with the least state it reads. Its heading must be the table's: some key ending in
   "?" whose English, filled, is the English heading and whose Polish, filled, is the Polish one, itself ending in "?"; its presses
   must be the table's Cancel then Confirm, in that order, and the Confirm must carry the act the entry names.
   wd6b counts them independently: every Confirm press in the page's sources, by the act its button carries, must be some entry's
   act, save the forms whose Confirm submits what was typed or ticked (New team, Rename, Add people), the team leader picker's, whose Confirm
   submits the person chosen, the acts on one person in the Administration tab, the file name's and the naming bubble's,
   which are not questions. */
{
  const table = (() => {
    const pl = loadPage({ api: {}, uiLang: "pl" });
    return pl.sandbox.STUDIO_T.table().plain.filter((k) => /\?$/.test(k)).map((k) => [k, pl.sandbox.STUDIO_T.T(k)]);
  })();
  const filled = (frame) => new RegExp("^" + frame.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace(/\{[A-Z_]+\}/g, ".+") + "$");
  const plain = (h) => String(h || "").replace(/<[^>]*>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  /* [what, builder, Confirm's act, state, arguments]. Two acts each draw two bubbles: the exports' two directions, and End with and
     without a team name to hand. */
  const BUBBLES = [
    ["undo a restore from its offer", "undoAskHtml", "undo-ask-go", () => ({ undoAsk: { later: 2 } })],
    ["undo a restore", "undoRestoreHtml", "undo-restore-go", () => ({}), [{ n: 1, later: 2 }]],
    ["reset Studio", "resetStudioCoverHtml", "do-reset-studio", () => ({ resetWord: "", resetBusy: false })],
    ["stop publishing to a team", "teamLetGoCoverHtml", "do-team-letgo", () => ({})],
    ["take a catalog off a team", "teamLeaveCoverHtml", "do-team-catalog-leave", () => ({ teamLeave: { catTitle: "Alpha", teamName: "Night shift" } })],
    ["remove a team member", "teamCoverHtml", "do-member-remove", () => ({ teamWant: "remove", memberGoing: "m-1", desks: { team: { roster: [{ id: "m-1", name: "Ola" }] } } })],
    ["hand the team over", "teamCoverHtml", "do-team-handover", () => ({ teamWant: "handover", desks: { relay: true } })],
    ["end a team", "teamCoverHtml", "do-team-end", () => ({ teamWant: "end", teamEnding: "t-1", teams: [{ id: "t-1", name: "Night shift" }] })],
    ["end a team with no name to hand", "teamCoverHtml", "do-team-end", () => ({ teamWant: "end", teamEnding: "t-9", teams: [] })],
    ["archive a proposal", "stkAboveHtml", "stk-above-yes", () => ({}), [{ aboveEngine: false }]],
    ["close Studio over unsaved editors", "studioCloseCoverHtml", "studio-close-go", () => ({})],
    ["replace the keys", "keysReplaceCoverHtml", "keys-replace-go", () => ({ keysAsk: { apart: [] } })],
    ["remove a language", "langRemoveCoverHtml", "lang-go", () => ({ langGoing: "pl", open: { langs: { rows: [{ code: "pl", name: "Polski", cards: 1, intents: 0, cats: 0, held: false }] } } })],
    ["make a language the primary", "langPrimaryCoverHtml", "lang-primary-go", () => ({ langPrimary: { lang: "pl", lacking: 1, lackingIntents: 0, lackingCats: 0 },
      open: { langs: { rows: [{ code: "pl", name: "Polski" }] } } })],
  ];
  const paint = (lang, fn, state, args) => {
    const P = loadPage({ api: {}, uiLang: lang }).page;
    Object.assign(P.S, state());
    try { return String(P.__get(fn)(...(args || []))); } catch (e) { return "THREW " + (e && e.message); }
  };
  const off = [];
  for (const [what, fn, act, state, args] of BUBBLES) {
    const en = paint("en", fn, state, args), pl = paint("pl", fn, state, args);
    const head = (h) => plain((/<h[23]>([^]*?)<\/h[23]>/.exec(h) || [])[1]);
    const buttons = (h) => Array.from(h.matchAll(/<button([^>]*)>([^]*?)<\/button>/g), (m) => ({ act: (/data-act="([^"]*)"/.exec(m[1]) || [])[1], said: plain(m[2]) }));
    const presses = (h) => buttons(h).map((b) => b.said).join("|");
    const hEn = head(en), hPl = head(pl);
    const asked = /\?$/.test(hPl) && table.some(([k, p]) => filled(k).test(hEn) && filled(p).test(hPl));
    const PEn = loadPage({ api: {}, uiLang: "en" }).page, PPl = loadPage({ api: {}, uiLang: "pl" }).page;
    const answers = presses(en) === [PEn.T("Cancel"), PEn.T("Confirm")].join("|") && presses(pl) === [PPl.T("Cancel"), PPl.T("Confirm")].join("|")
      && (buttons(en)[1] || {}).act === act && (buttons(pl)[1] || {}).act === act;
    if (!asked || !answers) off.push(what + ": " + JSON.stringify([hEn, hPl, buttons(en), buttons(pl)]));
  }
  check(off.length === 0, "wd6 the " + BUBBLES.length + " confirmation bubbles each ask a question of the table, in English and in Polish,"
    + " answered by Cancel then a Confirm carrying its act" + (off.length ? "; OFF: " + off.join("; ") : ""));

  /* wd6b: the Confirm presses of the page's sources, each by the nearest act before it, against the entries' acts. */
  const UI = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "ui");
  /* adm-act-go and og-act-go: the Administration tab's and page's acts, each bubble titled by its act, not asked as a question. */
  const NOT_ASKED = ["do-team-new", "do-team-rename", "adm-confirm", "adm-act-go", "og-act-go", "file-name-set", "do-team-add", "naming-accept", "tm-add-go"];
  const sourced = [];
  for (const f of fs.readdirSync(UI).filter((n) => n.endsWith(".js"))) {
    const t = fs.readFileSync(path.join(UI, f), "utf8");
    for (const m of t.matchAll(/T\("Confirm"\)/g)) {
      const a = [...t.slice(Math.max(0, m.index - 400), m.index).matchAll(/data-act="([^"]+)"|btn\("([^"]+)"|cdGo\("([^"]+)"/g)].pop();
      sourced.push(a ? a[1] || a[2] || a[3] : f + ": no act");
    }
  }
  const asked = sourced.filter((a) => NOT_ASKED.indexOf(a) < 0).sort().join(" ");
  const listed = [...new Set(BUBBLES.map((b) => b[2]))].sort().join(" ");
  check(BUBBLES.length === 14 && asked === listed,
    "wd6b the page's sources hold a Confirm for exactly the entries' acts, " + BUBBLES.length + " bubbles: " + JSON.stringify({ asked, listed }));
}

/* Every Polish string of the table, comments aside, and the text of the page, the shell and the packaged files: "wydanie" in any case. */
{
  const table = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "ui", "lang.js"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const said = (table.match(/"(?:[^"\\\n]|\\.)*"/g) || []).filter((x) => /wydani|wydań/i.test(x));
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), mostly = (dir, ends) => fs.readdirSync(path.join(root, dir)).filter((n) => ends.test(n) && n !== "lang.js").map((n) => dir + "/" + n);
  const files = mostly("ui", /\.(js|html)$/).concat(mostly("shell", /\.(js|cjs|mjs|html)$/), mostly("packaging", /\.(txt|nsh)$/));
  for (const f of files) for (const m of fs.readFileSync(path.join(root, f), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/[^\n]{0,60}(?:wydani|wydań)[^\n]{0,40}/gi)) said.push(f + ": " + m[0].trim());
  check(files.length > 10 && said.length === 0, "wd7 no Polish sentence calls a revision a wydanie: " + (said.length ? said.join(" ") : "none"));
}

process.stdout.write("\nwords-studio  " + asserted + " assertion(s), " + failed + " failure(s)\n");
if (asserted !== EXPECTED) {
  process.stdout.write("words-studio  expected " + EXPECTED + " assertions, ran " + asserted + "\n");
  failed++;
}
process.exit(failed ? 1 : 0);
