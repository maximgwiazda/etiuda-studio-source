/* THE BODIES OF THE INTENT AND CATEGORY WINDOWS, EDIT AND NEW, IN ONE, TWO AND THREE LANGUAGES.
 *
 *     node tests/tag-window.mjs [--keep]
 *
 * Studio's card, intent and category editors are windows in the desk's own stack, more capable than the table's fields, and nothing
 * in an editor assumes a catalog has two languages. This leg holds the two bodies as markup and
 * acts; they stand in the editors' host (tests/editor-host.mjs holds the host), which New scenario, New category and a row's pencil
 * open. The page runs on tests/page-stand-in.mjs with its bridge answered by the real module, so what the window sends is
 * written to a real draft and read back from the file. Fields are typed through the page's own `input` listener.
 *
 *   twb1   winLangTabs: no strip at one language, one tab per language from two, and never a Both (a Both asked for opens the first)
 *          (was: a tab each and Both at two, a tab each and no Both from three)
 *   twb2   the examples under a scenario's two forms and its comment action are the pinned editor's own
 *   twb3   the intent body at ONE language: no strip, no Both, Nominative, Instrumental and Comment action with their examples
 *   twb4   at TWO: English and Polski and no Both; the other language's pane hidden, no pane captioned, a Both asked for opens the first,
 *          the Polish case hint shown; Both, its side-by-side panes and its captions are gone from the page and the words
 *          (was: English, Polski and Both; Both laid the two side by side, each captioned)
 *   twb5   at THREE: a tab each and no Both, the third language with no example, and the toolbar's All opens the first
 *   twb6   an intent's window holds what the file holds, and "Replies linked to it" lists them with Jump and their category's dot (the fold
 *          was headed "Answered by" until the copywriter's words)
 *   twb7   the category body at one, two and three languages: a name each (the others' example the primary), the icon grid and the
 *          colour swatches as the engine offers them, no pill of its name, and the supporting tick; no Both at any count
 *          (was: Both at two only)
 *   twb8   edit saves at Save (moved: it saved as typed): a topic goes through the one save verb, a name alone as a rename, nothing but the table's name
 *          field answers `input[data-tag]`
 *   twb9   a category's icon, colour and mark are written by the window's Save, and Automatic and the second press clear them
 *   twb10  NEW is staged: typed and picked, the draft's file is byte for byte what it was until Create, and a tab keeps the window
 *   twb11  Create makes the intent and the category in one go, and the file is byte for byte the one a second implementation writes
 *   twb12  a refused Create keeps everything typed, says why in the window, and leaves the file as it was; either form alone makes a
 *          scenario, and neither is refused
 *   twb13  Delete refuses where cards use the tag, listing them with Jump and leaving the file, and deletes where none does
 *   twb14  Save sends what is typed and the window stays, as the desk's Save does (moved: Done sent it and ended the window);
 *          Cancel ends a new one with nothing written
 *   twb15  the foot says nothing while the window holds its typing (moved: Saving while it waited to save), Saved to the draft
 *          when nothing waits, and Not saved yet; Studio tries again while
 *          the disk's refusal of it waits for a retry; another save moves nothing (was: read from the page's global saving and disk
 *          flags, set by hand)
 *   twb16  the window New scenario and New category open stands in the editors' host, not the cover; the old one-field cover is gone,
 *          and its X leaves nothing staged in the host
 *   twb29  the comment action shows where a card uses {ACTION} or {SCENARIO_NOMINATIVE}, where the intent holds one, and in a catalog with no card; and stays once shown
 *   twb30  a scenario pane with one form filled says what stands in for the other, and the note follows the typing in place
 *   twb31  a saved scenario emptied to one form is saved with it, nothing refused, and its pane says what stands in
 *   twb17  every leg ran
 *   twb26  a refusal names the primary language in the interface's language (the tabs keep their own words), never by its code
 *
 * WHAT IT CANNOT SEE, said rather than implied: how the window looks, which is a person's eye on a window, and the stack's
 * placing, which is the stack's own leg.
 *
 * PROVED BY MAKING IT FAIL, in a scratch copy of the tree (tests/plant-copy.mjs): Both offered again at two languages (twb-both;
 * it once offered Both from three) reddens twb1; typing in new mode reaching the draft at once (twb-stage), twb10; Create's second call taken out (twb-create-rest),
 * twb11; a refused Delete not listing its cards (twb-del-refused), twb13; the icon pick sending nothing (twb-look), twb9; Automatic
 * sent as slot 0 (twb-hue-clear), twb9; the list of cards that answer it emptied (twb-answered), twb6; the engine's drawings left out of what
 * the open offers (twb-drawn), twb7. ETIUDA_PLANTS=off skips them and counts each.
 *
 * Every word in the fixtures is invented. Node only, no window, no network. Exit 0 when every check holds, 1 when any fails.
 */
import "./licensed-env.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as Engine from "../src/engine.mjs";
import { DRAFT_FILE, json } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { uiCode } from "./ui-code.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "tag-window");
const EXPECTED = 41 + 4 + 3 + 2 + 1 + 1 + 1 + 3 + 3 + 5 + 4 + 1 + 1 + 2 + 5 + 3 + 3 + 2 + 3 + 1 + 2 + 1 - 1;
const PLANTS_OFF = process.env.ETIUDA_PLANTS === "off";

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stdout.write("  FAIL " + line + "\n"); }
}
function skip(line) { skipped++; process.stdout.write("  skip " + line + "\n"); }
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const J = JSON.stringify;
const wire = (p) => Promise.resolve(p)
  .then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch((e) => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null, disk: !!(e && e.disk) }));
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex").slice(0, 16);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* WHAT THE MARKUP SAYS, read back with plain patterns: the tabs with the one on starred, the panes with a + when shown and a - when
   hidden, and the fields of one pane as {field: [value, placeholder]}. */
const tabsOf = (html) => Array.from(html.matchAll(/class="tw-tab( on)?" role="radio" aria-checked="(?:true|false)" data-act="tw-tab" data-v="([^"]*)">([^<]*)</g),
  (m) => m[2] + ":" + m[3] + (m[1] ? "*" : ""));
const panesOf = (html) => Array.from(html.matchAll(/<div class="tw-pane"[^>]*data-lp="([^"]+)"([^>]*)>/g), (m) => m[1] + (/\bhidden\b/.test(m[2]) ? "-" : "+"));
const fieldsOf = (html, l) => {
  const out = {};
  const at = html.indexOf('data-lp="' + l + '"');
  const end = html.indexOf('data-lp="', at + 5);
  const part = html.slice(at, end < 0 ? html.length : end);
  for (const m of part.matchAll(/<input class="field" id="tw-\w+-\w+" data-tw="(\w+)" data-l="\w+"(?: data-tw-first)? value="([^"]*)"(?: placeholder="([^"]*)")?/g))
    out[m[1]] = [m[2], m[3] == null ? "" : m[3]];
  return out;
};
const labelsOf = (html) => Array.from(html.matchAll(/<label for="tw-(\w+)-\w+">([^<]*)<\/label>/g), (m) => m[1] + "=" + m[2]);
const unesc = (s) => String(s).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

async function main(argv) {
  clearScratch(SCRATCH);
  const S = await import("../src/studio.mjs");
  const F = await Engine.format();
  const root = path.join(SCRATCH, "projects");
  fs.mkdirSync(root, { recursive: true });
  const offered = Engine.catLooks().offered;
  /* THE DRAWINGS, FROM THE PIN'S OWN TEXT and not from the module that is being held: each icon's markup as the pinned icons.js writes it,
     so a grid that drew nothing, or the engine's drawings left out of what the open offers, cannot agree with itself. */
  const pinSrc = fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "icons.js"), "utf8");
  const pinBlock = (/const CAT_ICONS=\{([\s\S]*?)\n\};/.exec(pinSrc) || [])[1] || "";
  const PIN_ICON = {};
  for (const m of pinBlock.matchAll(/^\s+(\w+):'([^']*)'/gm)) PIN_ICON[m[1]] = m[2];

  /* ---- a catalog and a page over the real verbs ---------------------------------------------- */
  const calls = [];
  /* The disk refusing a write, as the shell answers it: the error carries `disk`, which the page keeps the typing for. */
  let diskRefuses = false;
  const api = {
    addTag: (...a) => { calls.push(["addTag"].concat(a.slice(1))); return wire(S.addTag(...a)); },
    saveTag: (...a) => { calls.push(["saveTag"].concat(a.slice(1))); return wire(S.saveTag(...a)); },
    renameTag: (...a) => { calls.push(["renameTag"].concat(a.slice(1)));
      return diskRefuses ? wire(Promise.reject(Object.assign(new Error("the disk is full"), { disk: true }))) : wire(S.renameTag(...a)); },
    deleteTag: (...a) => { calls.push(["deleteTag"].concat(a.slice(1))); return wire(S.deleteTag(...a)); },
    deleteTags: (...a) => { calls.push(["deleteTags"].concat(a.slice(1))); return wire(S.deleteTags(...a)); },
    undoBulk: (...a) => { calls.push(["undoBulk"].concat(a.slice(1))); return wire(S.undoBulk(...a)); },
    cardHistory: (d, i) => wire(S.cardHistory(d, i)),
  };
  const langsOf = { 1: [{ code: "en", name: "English" }], 2: [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }],
    3: [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }, { code: "tx", name: "Texan" }] };
  async function world(n, name, mode) {
    const made = await S.newProject(root, name, langsOf[n]);
    const dir = made.dir, file = path.join(dir, DRAFT_FILE);
    const w = { dir, file, bytes: () => fs.readFileSync(file), tag: (id) => readJson(file).tags.find((t) => t.id === id) };
    const names = (a, b, c) => { const o = { en: a }; if (n > 1) o.pl = b; if (n > 2) o.tx = c; return o; };
    w.shelf = (await S.addTag(dir, "shelf", names("Moorings", "Cumowanie", "Mooringz"))).tag.id;
    w.other = (await S.addTag(dir, "shelf", names("Fees", "Opłaty", "Feez"))).tag.id;
    w.empty = (await S.addTag(dir, "shelf", names("Wharf notes", "Uwagi o nabrzeżu", "Wharfz"))).tag.id;
    w.r1 = (await S.addTag(dir, "request", names("changing your berth", "zmianą miejsca", "changin"))).tag.id;
    w.r2 = (await S.addTag(dir, "request", names("asking about the tide", "pytaniem o pływ", "askin"))).tag.id;
    w.r3 = (await S.addTag(dir, "request", names("asking about fuel", "pytaniem o paliwo", "fuelin"))).tag.id;
    /* mode "plain": cards that use neither {ACTION} nor {SCENARIO_NOMINATIVE}; "none": no card at all; else one card writes {ACTION}, so a comment is possible. */
    if (mode !== "none") {
      w.ca = (await S.addCard(dir, w.shelf, "Berths", "Berths are given at the quay.")).card.id;
      w.cb = (await S.addCard(dir, w.other, "Berth fees", mode === "plain" ? "Berth fees are on the board." : "Berth fees are on the board. Noted: {ACTION}")).card.id;
      await S.saveCard(dir, w.ca, { requests: [w.r1] });
      await S.saveCard(dir, w.cb, { requests: [w.r1, w.r2] });
    }
    const h = loadPage({ uiLang: "en", api }), P = h.page;
    w.h = h; w.P = P;
    w.open = async () => {
      const o = await wire(S.openProject(dir));
      P.S.open = Object.assign({}, o, { lint: o.lint || { errors: 0, warnings: 0, rows: [] }, awaiting: o.awaiting || [] });
    };
    await w.open();
    P.S.host = { tour: { offered: true }, langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski", tx: "Texan" } } };
    P.S.screen = "project"; P.S.section = "intents"; P.S.q = ""; P.S.lang = "en";
    w.win = (id) => { P.S.tagWin = P.tagWinOpen(id); return P.tagWinParts(); };
    w.type = (parts, sel, l, field, v) => {
      const e = h.node(sel); e.id = sel.slice(1); e.value = v; e.attrs["data-tw"] = field; e.attrs["data-l"] = l;
      h.doc.heard.filter((x) => x.type === "input").forEach((x) => x.fn({ target: e }));
    };
    w.press = async (act, attrs) => P.ACTS[act]({ getAttribute: (k) => ((attrs || {})[k] == null ? null : String((attrs || {})[k])) });
    w.flush = async () => { await P.__get("flushTag")(); await sleep(0); };
    return w;
  }

  /* ---- twb1: the rule the three windows share ------------------------------------------------- */
  const w2 = await world(2, "Two languages");
  const P2 = w2.P;
  const tabsAt = (codes, on) => { const t = P2.winLangTabs(codes, on); return J([t.tabs.map((x) => x.v), t.shown, t.on]); };
  /* Was: "twb1 winLangTabs gives no strip at one language, a tab each and Both at two, a tab each and no Both at
     three (and Both asked at three opens the first)". */
  check(tabsAt(["en"], "en") === J([[], ["en"], "en"]) && tabsAt([], "both") === J([[], [], ""])
        && tabsAt(["en", "pl"], "pl") === J([["en", "pl"], ["pl"], "pl"]) && tabsAt(["en", "pl"], "both") === J([["en", "pl"], ["en"], "en"])
        && tabsAt(["en", "pl", "tx"], "tx") === J([["en", "pl", "tx"], ["tx"], "tx"]) && tabsAt(["en", "pl", "tx"], "both") === J([["en", "pl", "tx"], ["en"], "en"])
        && tabsAt(["en", "pl"], "zz") === J([["en", "pl"], ["en"], "en"]),
    "twb1 winLangTabs gives no strip at one language and one tab per language from two, never a Both, and a Both asked for at two or"
    + " three opens the first: " + [tabsAt(["en"], "en"), tabsAt(["en", "pl"], "both"), tabsAt(["en", "pl", "tx"], "both")].join(" | "));

  /* ---- twb2: the desk's own examples ---------------------------------------------------------- */
  const pinned = fs.readFileSync(path.join(ROOT, "engine", "pinned", "src", "modules", "editors.js"), "utf8");
  const hintSrc = /const IE_HINT=(\{[\s\S]*?\n\});/.exec(pinned);
  const pinnedHint = hintSrc ? new Function("return " + hintSrc[1])() : null;
  const mine = P2.TAG_HINT;
  check(!!pinnedHint && J(mine.text) === J(pinnedHint.clause) && J(mine.topic) === J(pinnedHint.topic) && J(mine.action) === J(pinnedHint.cmt),
    "twb2 the examples under the fields are the pinned editor's IE_HINT word for word: "
    + J(pinnedHint) + " against " + J(mine));

  /* ---- twb3: one language ---------------------------------------------------------------------- */
  const w1 = await world(1, "One language");
  const p1 = w1.win(w1.r2);
  const f1 = fieldsOf(p1.body, "en");
  check(p1.title === "Edit scenario" && p1.tabs === "" && J(panesOf(p1.body)) === J(["en+"]) && !/Both/.test(p1.tabs + p1.body)
        && J(labelsOf(p1.body)) === J(["topic=Nominative", "text=Instrumental", "action=Comment action"])
        && f1.text[0] === "asking about the tide" && f1.topic[1] === "e.g. seat booking" && f1.text[1] === "e.g. (help with) booking a seat" && f1.action[1] === "e.g. seat booked"
        && !/tw-cap/.test(p1.body),
    "twb3 an intent window at one language has no strip and no Both, one pane with Nominative, Instrumental and Comment action and the examples: "
    + J([p1.title, p1.tabs, panesOf(p1.body), labelsOf(p1.body), f1]));

  /* ---- twb4: two languages ---------------------------------------------------------------------- */
  const p2 = w2.win(w2.r2);
  const p2pl = (() => { w2.P.S.tagWin.lang = "pl"; return w2.P.tagWinParts(); })();
  const p2both = (() => { w2.P.S.tagWin.lang = "both"; return w2.P.tagWinParts(); })();
  const f2pl = fieldsOf(p2pl.body, "pl");
  const pageCss = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8"), words = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  const appSrc = uiCode(ROOT);
  /* Was: "twb4 at two languages the strip is English, Polski and Both; one pane at a time, and Both lays the two side
     by side, each captioned, the Polish case hints shown". */
  check(J(tabsOf(p2.tabs)) === J(["en:English*", "pl:Polski"]) && J(panesOf(p2.body)) === J(["en+", "pl-"])
        && J(tabsOf(p2pl.tabs)) === J(["en:English", "pl:Polski*"]) && J(panesOf(p2pl.body)) === J(["en-", "pl+"])
        && J(tabsOf(p2both.tabs)) === J(["en:English*", "pl:Polski"]) && J(panesOf(p2both.body)) === J(["en+", "pl-"])
        && ![p2, p2pl, p2both].some((p) => /Both|tw-panes both|tw-cap/.test(p.tabs + p.body))
        && !/\.tw-panes\.both|\.tw-cap\b/.test(pageCss) && !/^\s*"Both":/m.test(words) && !/T\("Both"\)/.test(appSrc)
        && f2pl.text[0] === "pytaniem o pływ" && f2pl.topic[1] === "np. rezerwacja miejsca" && f2pl.text[1] === "np. (pomoc z) rezerwacją miejsca",
    "twb4 at two languages the strip is English and Polski and no Both, one pane at a time and none captioned, a Both asked for opens the"
    + " first, the Polish case hints shown, and Both, its side-by-side panes, its captions and its words are gone from the page: "
    + J([tabsOf(p2.tabs), panesOf(p2.body), panesOf(p2pl.body), panesOf(p2both.body), f2pl]));

  /* ---- twb5: three languages --------------------------------------------------------------------- */
  const w3 = await world(3, "Three languages");
  w3.P.S.lang = "both";                                      /* the toolbar's All over three: a filter, not a view */
  const p3 = w3.win(w3.r1);
  const f3 = fieldsOf(p3.body, "tx");
  w3.P.S.tagWin.lang = "tx";
  const p3tx = w3.P.tagWinParts();
  check(J(tabsOf(p3.tabs)) === J(["en:English*", "pl:Polski", "tx:Texan"]) && !/Both/.test(p3.tabs) && J(panesOf(p3.body)) === J(["en+", "pl-", "tx-"])
        && J(panesOf(p3tx.body)) === J(["en-", "pl-", "tx+"]) && f3.text[0] === "changin" && f3.text[1] === "" && f3.topic[1] === "" && f3.action[1] === ""
        && !/class="tw-panes both"/.test(p3.body),
    "twb5 at three languages there is a tab each and no Both, the toolbar's All opens the first, and the third language shows no example: "
    + J([tabsOf(p3.tabs), panesOf(p3.body), panesOf(p3tx.body), f3]));

  /* ---- twb6: an intent holds what the file holds, and what answers it ---------------------------- */
  await S.saveTag(w2.dir, w2.r1, { topic: { en: "Berth change" }, action: { pl: "zmieniono miejsce" } });
  await w2.open();
  w2.P.S.lang = "both";
  const p6 = w2.win(w2.r1);
  w2.P.S.tagWin.lang = "pl";
  const p6pl = w2.P.tagWinParts();
  const fe = fieldsOf(p6.body, "en"), fp = fieldsOf(p6pl.body, "pl");
  const chips = Array.from(p6.body.matchAll(/<button type="button" class="tw-chip" data-act="jump" data-id="([^"]+)">(<svg class="cat-dot" data-ec="(\d+)"[^>]*>[\s\S]*?<\/svg>)([^<]*)</g),
    (m) => [m[1], m[3], m[4]]);
  const dotHue = (id) => String(w2.P.S.open.looks[w2.P.S.open.draft.cards.find((c) => c.id === id).shelf].hue);
  check(p6.name === "Berth change" && fe.topic[0] === "Berth change" && fe.text[0] === "changing your berth" && fe.action[0] === ""
        && fp.action[0] === "zmieniono miejsce" && fp.topic[0] === "" && fp.text[0] === "zmianą miejsca"
        && /<span class="tw-fold-n">2[\s\u00a0]replies<\/span>/.test(p6.body) && /<span class="tw-chev" aria-hidden="true"><\/span>Replies linked to it<\/button>/.test(p6.body)
        && J(chips.map((c) => c[0])) === J([w2.ca, w2.cb]) && J(chips.map((c) => c[2])) === J(["Berths", "Berth fees"])
        && chips.every((c) => c[1] === dotHue(c[0])),
    "twb6 an intent's window shows its Name, Clause and Comment action as the file holds them, and Replies linked to it counts its 2 cards and lists them as"
    + " chips with their category's dot, each a Jump: " + J([p6.name, fe, fp, chips]));
  w2.P.S.tagWin.fold = false;
  const shut = w2.P.tagWinParts().body;
  const none = (w2.win(w2.r3), w2.P.tagWinParts().body);
  check(!/class="tw-chip"/.test(shut) && !/class="tw-chips"/.test(shut) && /aria-expanded="false"/.test(shut) && /<span class="tw-fold-n">2[\s\u00a0]replies<\/span>/.test(shut)
        && /<span class="tw-fold-n">0[\s\u00a0]replies<\/span>/.test(none) && !/class="tw-chip"/.test(none),
    "twb6b a shut fold lists nothing but still counts, and an intent no card answers says 0 cards");

  /* ---- twb29: the comment action shows only where it can be used (the desk's rule, editors.js) ------------------------------ */
  const cmP = await world(2, "Plain cards", "plain");
  const cmPp = cmP.win(cmP.r2), cmNew = (() => { cmP.P.S.tagWin = cmP.P.tagWinNew("request"); return cmP.P.tagWinParts(); })();
  const cmZ = await world(2, "No cards", "none");
  const cmNone = cmZ.win(cmZ.r2);
  const cmHas = (html) => /data-tw="action"/.test(html);
  check(!cmHas(cmPp.body) && !/Comment action/.test(cmPp.body) && !cmHas(cmNew.body) && cmHas(cmNone.body) && cmHas(p6.body) && cmHas(w2.win(w2.r2).body),
    "twb29a no card in the catalog uses {ACTION} or {SCENARIO_NOMINATIVE}: an intent's window, edit and new, has no Comment action; a catalog with no card offers it, and so does one card using the token: "
    + J([cmHas(cmPp.body), cmHas(cmNew.body), cmHas(cmNone.body), cmHas(p6.body)]));
  await S.saveTag(cmP.dir, cmP.r2, { action: { pl: "zmieniono pływ" } });
  await cmP.open();
  const cmHeld = cmP.win(cmP.r2);
  check(cmHas(cmHeld.body) && /Comment action/.test(cmHeld.body) && !cmHas(cmP.win(cmP.r3).body),
    "twb29b an intent that already holds a comment action in one language shows the field in both, though no card uses the token, and its neighbour that holds none does not");
  cmP.win(cmP.r2);
  await S.saveTag(cmP.dir, cmP.r2, { action: { pl: "" } });
  await cmP.open();
  const cmStays = cmHas(cmP.P.tagWinParts().body), cmFresh = cmHas(cmP.win(cmP.r2).body);
  check(cmStays && !cmFresh,
    "twb29c a window that showed the field keeps it when its words go, so a field emptied by hand does not leave under the caret, and a window opened afterwards does not show it: " + J([cmStays, cmFresh]));

  /* ---- twb7: the category body ------------------------------------------------------------------- */
  const bodies = {};
  for (const [n, w] of [[1, w1], [2, w2], [3, w3]]) {
    w.P.S.lang = "en";
    bodies[n] = w.win(w.shelf);
  }
  const grid = (html, id) => (new RegExp('<div class="tw-grid" id="' + id + '"[^>]*>([\\s\\S]*?)</div>').exec(html) || [])[1] || "";
  const icons2 = grid(bodies[2].body, "twIcons"), cols2 = grid(bodies[2].body, "twCols");
  const iconKeys = Array.from(icons2.matchAll(/data-act="tw-icon" data-v="([^"]*)"/g), (m) => m[1]);
  const hueSlots = Array.from(cols2.matchAll(/data-act="tw-hue" data-v="([^"]*)"/g), (m) => m[1]);
  const hueNames = Array.from(cols2.matchAll(/class="tw-sw[^"]*"[^>]*title="([^"]*)"/g), (m) => m[1]);
  const own2 = w2.P.S.open.looks[w2.shelf];
  const nameF = (html, l) => fieldsOf(html, l).text;
  check(bodies[1].title === "Edit category" && bodies[1].tabs === "" && J(panesOf(bodies[1].body)) === J(["en+"])
        && J(tabsOf(bodies[2].tabs)) === J(["en:English*", "pl:Polski"]) && J(panesOf(bodies[2].body)) === J(["en+", "pl-"])
        && J(tabsOf(bodies[3].tabs)) === J(["en:English*", "pl:Polski", "tx:Texan"]) && J(panesOf(bodies[3].body)) === J(["en+", "pl-", "tx-"])
        && nameF(bodies[2].body, "en")[0] === "Moorings" && nameF(bodies[2].body, "en")[1] === "" && nameF(bodies[2].body, "pl")[0] === "Cumowanie"
        && nameF(bodies[2].body, "pl")[1] === "Moorings" && nameF(bodies[3].body, "tx")[0] === "Mooringz" && nameF(bodies[3].body, "tx")[1] === "Moorings"
        && [1, 2, 3].every((n) => !/Both/.test(bodies[n].tabs + bodies[n].body)),
    /* Was: "... under no strip at one, Both at two only, and no Both at three". */
    "twb7a the category window names the category in each language (a second name's example is the first), under no strip at one, a tab"
    + " per language from two, and no Both at any count: " + J([tabsOf(bodies[1].tabs), tabsOf(bodies[2].tabs), tabsOf(bodies[3].tabs), nameF(bodies[2].body, "pl")]));
  check(J(iconKeys) === J([""].concat(offered.icons)) && /class="tw-ic on" role="radio" aria-checked="true" data-act="tw-icon" data-v=""/.test(icons2)
        && J(hueSlots) === J([""].concat(offered.hues.map((h) => String(h.slot)))) && J(hueNames) === J(offered.hues.map((h) => h.name))
        && (icons2.match(/<svg viewBox="0 0 20 20"/g) || []).length === offered.icons.length && !/<svg viewBox="0 0 20 20"[^>]*><\/svg>/.test(icons2)
        && Object.keys(PIN_ICON).length > 20 && offered.icons.every((k) => !PIN_ICON[k] || icons2.includes(PIN_ICON[k]))
        && !/tw-pill|tw-prev/.test(bodies[2].body)
        && /<span class="cbx" role="checkbox" aria-checked="false" data-act="tw-sup" tabindex="0" aria-label="Supporting category"><\/span><span data-act="tw-sup">Supporting category<\/span>/.test(bodies[2].body),
    "twb7b the icon grid is Automatic then every icon the engine offers, each drawn, the colours are Automatic then its swatches in its order"
    + " and by its names, no pill of its name stands under the tabs (the owner's ruling; moved: the pill wore the look the desk works out),"
    + " and the supporting tick is off: " + J([iconKeys.length, hueSlots, hueNames, own2.hue]));
  await S.saveTag(w2.dir, w2.shelf, { icon: offered.icons[4], hue: offered.hues[3].slot, supporting: true });
  await w2.open();
  const p7 = w2.win(w2.shelf);
  check(new RegExp('class="tw-ic on" role="radio" aria-checked="true" data-act="tw-icon" data-v="' + offered.icons[4] + '"').test(p7.body) && !/class="tw-ic on" role="radio" aria-checked="true" data-act="tw-icon" data-v=""/.test(p7.body)
        && new RegExp('class="tw-sw on" role="radio" aria-checked="true" data-act="tw-hue" data-v="' + offered.hues[3].slot + '"').test(p7.body)
        && /<span class="cbx on" role="checkbox" aria-checked="true" data-act="tw-sup"/.test(p7.body),
    "twb7c a category with a chosen icon, colour and mark shows each as chosen (moved: its pill wore that icon's drawing in that colour)");

  /* ---- twb8: edit saves as it is typed ------------------------------------------------------------ */
  w2.win(w2.r2);
  w2.P.S.tagWin.lang = "en";
  calls.length = 0;
  w2.type(null, "#tw-topic-en", "en", "topic", "Tide times");
  w2.type(null, "#tw-topic-pl", "pl", "topic", "Pływy");
  await w2.flush();
  const held8a = calls.length;
  await w2.press("tw-save");
  await w2.flush();
  const viaVerb = calls.find((c) => c[0] === "saveTag");
  check(held8a === 0 && viaVerb && J(viaVerb[2]) === J({ topic: { en: "Tide times", pl: "Pływy" } }) && J(w2.tag(w2.r2).topic) === J({ en: "Tide times", pl: "Pływy" })
        && J((w2.P.S.open.draft.tags.find((t) => t.id === w2.r2) || {}).topic) === J({ en: "Tide times", pl: "Pływy" }),
    "twb8a a topic typed in the window goes through the one save verb, lands in the file and the page's tag follows: " + J(calls));
  calls.length = 0;
  w2.type(null, "#tw-text-en", "en", "text", "asking about the tides");
  w2.type(null, "#tw-action-en", "en", "action", "tide asked");
  await w2.flush();
  const held8b = calls.length;
  await w2.press("tw-save");
  await w2.flush();
  const both = calls.find((c) => c[0] === "saveTag");
  check(held8b === 0 && both && J(both[2]) === J({ text: { en: "asking about the tides" }, action: { en: "tide asked" } })
        && w2.tag(w2.r2).clause.en === "asking about the tides" && w2.tag(w2.r2).action.en === "tide asked" && J(w2.tag(w2.r2).topic) === J({ en: "Tide times", pl: "Pływy" }),
    "twb8b the clause and the comment action typed together go in one save, the topic stays: " + J(calls));
  calls.length = 0;
  w2.win(w2.shelf);
  w2.type(null, "#tw-text-en", "en", "text", "Moorings and berths");
  await w2.flush();
  const held8c = calls.length;
  await w2.press("tw-save");
  await w2.flush();
  const lone = w2.tag(w2.shelf);
  check(held8c === 0 && calls.length === 1 && calls[0][0] === "renameTag" && lone.label.en === "Moorings and berths" && lone.icon === offered.icons[4],
    "twb8c a category's name typed alone goes as a rename and keeps its look: " + J(calls));
  const tagged = (w2.win(w2.r1).body.match(/<input[^>]*data-tag="[^"]*"/g) || []).length + (w2.P.tagWinParts().foot.match(/data-tag=/g) || []).length;
  check(tagged === 0 && (w2.P.tagWinParts().body.match(/data-tw="/g) || []).length === 6,
    "twb8d none of the window's fields answers `input[data-tag]`, which stays the table's name field alone: " + tagged);

  /* ---- twb9: a category's look, written and cleared ----------------------------------------------- */
  w2.win(w2.other);
  const icon = offered.icons[5], hue = offered.hues[4].slot;
  calls.length = 0;
  await w2.press("tw-icon", { "data-v": icon }); await w2.press("tw-hue", { "data-v": hue }); await w2.press("tw-sup");
  const held9a = { calls: calls.length, icon: w2.tag(w2.other).icon || null };
  await w2.press("tw-save");
  const t9 = w2.tag(w2.other), pt = w2.P.S.open.draft.tags.find((t) => t.id === w2.other);
  check(held9a.calls === 0 && held9a.icon !== icon && t9.icon === icon && t9.hue === hue && t9.supporting === true && pt.icon === icon && pt.hue === hue && pt.supporting === true && calls.every((c) => c[0] === "saveTag"),
    "twb9a an icon, a colour and the mark chosen in the window land in the file through the one verb, and the page's tag follows: " + J([t9.icon, t9.hue, t9.supporting]));
  await w2.press("tw-hue", { "data-v": "" }); await w2.press("tw-icon", { "data-v": "" }); await w2.press("tw-sup");
  const held9b = w2.tag(w2.other).icon === icon;
  await w2.press("tw-save");
  const t9b = w2.tag(w2.other);
  check(held9b && !("hue" in t9b) && !("icon" in t9b) && !("supporting" in t9b) && J(t9b.label) === J(t9.label),
    "twb9b Automatic takes the colour and the icon off and a second press takes the mark off: " + J(Object.keys(t9b)));
  w2.P.S.tagWin.lang = "en";
  await w2.press("tw-hue", { "data-v": 0 });
  const held9c = !("hue" in w2.tag(w2.other));
  await w2.press("tw-save");
  check(held9c && w2.tag(w2.other).hue === 0 && /class="tw-sw on" role="radio" aria-checked="true" data-act="tw-hue" data-v="0"/.test(w2.P.tagWinParts().body),
    "twb9c slot 0 is a colour like the others, and not Automatic: " + J(w2.tag(w2.other).hue));
  await w2.press("tw-hue", { "data-v": "" }); await w2.press("tw-save");

  /* ---- twb10: new is staged ----------------------------------------------------------------------- */
  const wn = await world(2, "Staged");
  const beforeNew = wn.bytes();
  const calls0 = calls.length;
  await wn.press("tag-new");                               /* the Intents section's New scenario */
  /* MOVED (board 1018, G). Was: the window stood in the cover, read from #dlg, S.cover "tag", and the tab kept it as the cover
     (coverKept().win). Now it stands in the editors' host: read from #edw-intent, no cover, and the tab keeps it with the editors
     (placeOf().eds.win). */
  const cover = wn.h.node("#edw-intent").innerHTML;
  wn.type(null, "#tw-topic-en", "en", "topic", "Fuel stop");
  wn.type(null, "#tw-text-en", "en", "text", "stopping for fuel");
  wn.type(null, "#tw-action-en", "en", "action", "fuel stop noted");
  wn.type(null, "#tw-text-pl", "pl", "text", "postojem na paliwo");
  await wn.press("tw-tab", { "data-v": "pl" });
  const kept = wn.h.node("#edw-intent").innerHTML;
  const keptByTab = (wn.P.__get("placeOf")() || {}).eds;
  check(wn.P.S.cover === null && wn.P.S.tagWin && wn.P.S.tagWin.id === null && wn.P.S.tagWin.kind === "request"
        && />Create<\/button>/.test(cover) && />Cancel<\/button>/.test(cover) && !/id="newTag"/.test(cover) && />New scenario<\/h2>/.test(cover)
        && Buffer.compare(beforeNew, wn.bytes()) === 0 && calls.length === calls0
        && J(wn.P.S.tagWin.staged.text) === J({ en: "stopping for fuel", pl: "postojem na paliwo" }) && J(wn.P.S.tagWin.staged.topic) === J({ en: "Fuel stop" })
        && J(panesOf(kept)) === J(["en-", "pl+"]) && fieldsOf(kept, "en").topic[0] === "Fuel stop" && keptByTab && keptByTab.win.intent === wn.P.S.tagWin,
    "twb10a New scenario opens the window's new mode in the editors' host, what is typed is staged and no verb is called, the draft's file is byte for byte as it"
    + " was, a tab change keeps every field, and the tab keeps the window: " + J([wn.P.S.cover, wn.P.S.tagWin && wn.P.S.tagWin.staged, panesOf(kept)]));
  /* the same for a category, with its look picked; MOVED (board 1018, G): the intent window stays open beside it, where the cover
     was closed by hand before (S.tagWin and S.cover set to null), and the category is read from #edw-category, not #dlg */
  wn.P.S.section = "cards";      /* New category stands on Replies */
  await wn.press("tag-new");
  const catIcon = offered.icons[2], catHue = offered.hues[5].slot;
  wn.type(null, "#tw-text-en", "en", "text", "Crane hire");
  wn.type(null, "#tw-text-pl", "pl", "text", "Wynajem dźwigu");
  await wn.press("tw-icon", { "data-v": catIcon }); await wn.press("tw-hue", { "data-v": catHue }); await wn.press("tw-sup");
  const staged = wn.h.node("#edw-category").innerHTML;
  check(Buffer.compare(beforeNew, wn.bytes()) === 0 && calls.length === calls0
        && wn.P.S.tagWin.staged.icon === catIcon && wn.P.S.tagWin.staged.hue === catHue && wn.P.S.tagWin.staged.supporting === true
        && new RegExp('class="tw-ic on" role="radio" aria-checked="true" data-act="tw-icon" data-v="' + catIcon + '"').test(staged) && !/tw-pill/.test(staged)
        && wn.P.S.tagWin.staged.text.en === "Crane hire" && />New category<\/h2>/.test(staged),
    "twb10b a new category's icon, colour and mark are staged too, with the name typed, and nothing reaches the file (moved: a pill wore them): "
    + J(wn.P.S.tagWin.staged));

  /* ---- twb11: Create, in one go, byte for byte ------------------------------------------------------ */
  const startCat = readJson(wn.file);
  const idIntent = F.tagId("stopping for fuel"), idCat = F.tagId("Crane hire");
  await wn.press("tw-create");                              /* the category staged above */
  const afterCat = wn.tag(idCat);
  wn.P.S.section = "intents";
  await wn.press("tag-new");
  wn.type(null, "#tw-topic-en", "en", "topic", "Fuel stop");
  wn.type(null, "#tw-text-en", "en", "text", "stopping for fuel");
  wn.type(null, "#tw-action-en", "en", "action", "fuel stop noted");
  wn.type(null, "#tw-text-pl", "pl", "text", "postojem na paliwo");
  calls.length = 0;
  await wn.press("tw-create");
  const byHand = JSON.parse(JSON.stringify(startCat));
  byHand.tags.push({ id: idCat, kind: "shelf", label: { en: "Crane hire", pl: "Wynajem dźwigu" }, icon: catIcon, hue: catHue, supporting: true });
  byHand.tags.push({ id: idIntent, kind: "request", clause: { en: "stopping for fuel", pl: "postojem na paliwo" }, topic: { en: "Fuel stop" }, action: { en: "fuel stop noted" } });
  delete byHand.hash; delete byHand.sig; byHand.hash = F.contentHash(byHand);
  const handAt = path.join(SCRATCH, "by-hand.json");
  fs.writeFileSync(handAt, json(byHand), "utf8");
  check(sha(fs.readFileSync(handAt)) === sha(wn.bytes()) && wn.P.S.tagWin === null && wn.P.S.cover === null && J(calls.map((c) => c[0])) === J(["addTag", "saveTag"])
        && J(wn.P.S.open.draft.tags.map((t) => t.id)) === J(byHand.tags.map((t) => t.id)),
    "twb11a Create wrote the intent (names, then topic and action) and the category (names, then icon, colour and mark), the draft's file is byte for byte the"
    + " one a second implementation writes from the starting catalog and the pinned format's own id and hash, and the window is gone: " + sha(fs.readFileSync(handAt)) + " against " + sha(wn.bytes()));
  const lint = Engine.lint(), read = lint.loadCatalog(wn.file), ll = lint.lintCatalog(read);
  check(!!afterCat && afterCat.icon === catIcon && !!read && read.intentIds.indexOf(idIntent) >= 0,
    "twb11b the pinned engine reads the made draft, the new intent in its runtime order (lint answered " + ll.errors.length + " error(s), the fixture's cards having no Polish)");
  /* one language: Create with the one name, and a category with no look at all makes no second call */
  const w1n = await world(1, "One made");
  w1n.P.S.section = "cards";
  await w1n.press("tag-new");
  w1n.type(null, "#tw-text-en", "en", "text", "Slipway");
  calls.length = 0;
  await w1n.press("tw-create");
  check(J(calls.map((c) => c[0])) === J(["addTag"]) && w1n.tag(F.tagId("Slipway")) && !("icon" in w1n.tag(F.tagId("Slipway"))),
    "twb11c a new category with a name and nothing else is one call and no look written: " + J(calls.map((c) => c[0])));

  /* ---- twb12: a refused Create ----------------------------------------------------------------------- */
  const wr = await world(2, "Refused");
  const bytesR = wr.bytes();
  wr.P.S.section = "intents";
  await wr.press("tag-new");
  wr.type(null, "#tw-topic-en", "en", "topic", "Dock rates");
  wr.type(null, "#tw-text-en", "en", "text", "?");
  calls.length = 0;
  await wr.press("tw-create");
  /* MOVED (board 1018, G). Was: read from #dlg with S.cover "tag". Now from #edw-intent, the window still in the host. */
  const refusedHtml = wr.h.node("#edw-intent").innerHTML;
  const wrHost = wr.P.__get("edsHere")();
  const said = unesc((/<span class="n" data-err>([^<]*)<\/span>/.exec(refusedHtml) || [])[1] || "");
  check(said.length > 0 && wr.P.S.cover === null && !!wrHost && wrHost.win.intent === wr.P.S.tagWin && wr.P.S.tagWin && wr.P.S.tagWin.id === null && Buffer.compare(bytesR, wr.bytes()) === 0
        && wr.P.S.tagWin.staged.topic.en === "Dock rates" && wr.P.S.tagWin.staged.text.en === "?" && fieldsOf(refusedHtml, "en").text[0] === "?" && fieldsOf(refusedHtml, "en").topic[0] === "Dock rates",
    "twb12a a name the format refuses is said in the window, every field still holds what was typed, the window stays and the file is untouched: " + J(said));
  wr.type(null, "#tw-text-en", "en", "text", "");
  calls.length = 0;
  await wr.press("tw-create");
  /* Was: a Nominative with no Instrumental refused and kept. Either form is a scenario now, as the pinned reader takes it. */
  const made12 = readJson(wr.file).tags.find((t) => t.kind === "request" && t.topic && t.topic.en === "Dock rates");
  check(!!made12 && !made12.clause && wr.P.S.tagWin === null && calls.length >= 1 && calls[0][0] === "addTag" && J(calls[0][3]) === J({ en: "Dock rates" }),
    "twb12b a Nominative with no Instrumental in the primary language makes the scenario with that one form, and the window is done: "
    + J({ made12, calls: calls.map((c) => c[0]) }));
  const bytesR2 = wr.bytes();
  await wr.press("tag-new");
  wr.type(null, "#tw-text-pl", "pl", "text", "stawkami w doku");
  await wr.press("tw-create");
  /* MOVED (the field hints): the refusal for an empty required field is the bubble under it, in place of the grey line above the foot, its
     first letter capital. */
  const said2 = unesc((/<div class="bub mg-bub"[^>]*><span class="bub-tip"><\/span><p>([^<]*)<\/p>/.exec(wr.h.node("#edw-intent").innerHTML) || [])[1] || "");
  /* MOVED (the language named): was "in en", the code; now the word the tab shows. */
  check(said2 === "A scenario needs its nominative or its instrumental in English, the catalog's primary language" && said2 !== said && Buffer.compare(bytesR2, wr.bytes()) === 0 && wr.P.S.tagWin && wr.P.S.tagWin.staged.text.pl === "stawkami w doku",
    "twb12c neither form in the primary language, whatever the other language holds, is refused in the module's sentence and kept: " + J(said2));

  /* ---- twb13: Delete refuses where cards use the tag ------------------------------------------------- */
  const wd = await world(2, "Deleting");
  const bytesD = wd.bytes();
  wd.win(wd.r1);
  await wd.press("tw-del");
  const useHtml = wd.P.tagWinParts().body;
  const jumps = Array.from(useHtml.matchAll(/<button class="btn sm" data-act="jump" data-id="([^"]+)">Jump to it<\/button>/g), (m) => m[1]);
  const titles = Array.from(useHtml.matchAll(/<td class="t-title">([^<]*)<\/td>/g), (m) => m[1]);
  const sentence = unesc((/<div class="dashed" data-err>([^<]*)<\/div>/.exec(useHtml) || [])[1] || "");
  check(Buffer.compare(bytesD, wd.bytes()) === 0 && J(jumps) === J([wd.ca, wd.cb]) && J(titles) === J(["Berths", "Berth fees"]) && /changing your berth is on[\s\u00a0]2[\s\u00a0]replies\./.test(sentence)
        && wd.P.S.tagWin && wd.P.S.tagWin.id === wd.r1,
    "twb13a an intent two cards point at is not deleted, the file is byte for byte as it was, and the window names the two cards each with Jump, under the module's sentence: "
    + J([sentence, jumps, titles]));
  wd.win(wd.shelf);
  await wd.press("tw-del");
  const catUse = wd.P.tagWinParts().body;
  check(Buffer.compare(bytesD, wd.bytes()) === 0 && /Move or delete replies in this category first/.test(unesc((/<div class="dashed" data-err>([^<]*)<\/div>/.exec(catUse) || [])[1] || ""))
        && (catUse.slice(catUse.indexOf('<div class="dashed" data-err>')).match(/data-act="jump"/g) || []).length === 1,
    "twb13b a category with a card in it is refused the same way, in the engine's own sentence, with the card and its Jump in the refusal's list"
    + " (the fold of its cards is beside it, and has its own)");
  wd.win(wd.r3);
  await wd.press("tw-del");
  wd.win(wd.empty);
  await wd.press("tw-del");
  check(!wd.tag(wd.r3) && !wd.tag(wd.empty) && !!wd.tag(wd.r1) && wd.P.S.tagWin === null && !wd.P.S.open.draft.tags.some((t) => t.id === wd.r3 || t.id === wd.empty),
    "twb13c an intent no card answers and an empty category are deleted on the press, the window ends and the page's tags follow the file");

  /* ---- twb14: Done and Cancel ------------------------------------------------------------------------- */
  const wf = await world(2, "Done");
  wf.win(wf.r2);
  wf.P.S.tagWin.lang = "en";
  wf.type(null, "#tw-topic-en", "en", "topic", "Tides");
  await wf.flush();
  const held14 = (wf.tag(wf.r2).topic || {}).en || null;
  await wf.press("tw-save");
  check(held14 !== "Tides" && wf.tag(wf.r2).topic && wf.tag(wf.r2).topic.en === "Tides" && !!wf.P.S.tagWin && wf.P.S.tagWin.id === wf.r2,
    "twb14a Save sends what is typed and the window stays: " + J(wf.tag(wf.r2).topic));
  await wf.press("tw-cancel");
  const bytesF = wf.bytes();
  wf.P.S.section = "intents";
  await wf.press("tag-new");
  wf.type(null, "#tw-text-en", "en", "text", "an abandoned one");
  await wf.press("tw-cancel");
  check(Buffer.compare(bytesF, wf.bytes()) === 0 && wf.P.S.tagWin === null && wf.P.S.cover === null,
    "twb14b Cancel ends a new window and writes nothing, so an abandoned plus leaves no blank intent");

  /* ---- twb15: what the foot says -------------------------------------------------------------------------- */
  const wsv = await world(2, "Saying");
  wsv.win(wsv.r2);
  const foot = () => (/<span class="tw-saved" role="status">([^<]*)<\/span>/.exec(wsv.P.tagWinParts().foot) || [])[1];
  const rest = foot();
  /* Was: the foot read the page's global flags (S.saving, S.diskErr), set here by hand. It reads the entry's own place in the tag
     save queue now (pending, in flight, kept after a refusal), so each state is made the way the page makes it. */
  wsv.P.S.saving = 1; const otherSaving = foot(); wsv.P.S.saving = 0;
  wsv.P.S.diskErr = true; const otherRefused = foot(); wsv.P.S.diskErr = false;
  wsv.type(null, "#tw-topic-en", "en", "topic", "Tide");
  const waiting = foot();
  await wsv.flush();
  const disk15 = (wsv.tag(wsv.r2).topic || {}).en || null;
  await wsv.press("tw-save");
  const after = foot();
  wsv.P.S.tagWin.lang = "en";
  wsv.type(null, "#tw-text-en", "en", "text", "asking about the tide twice");
  diskRefuses = true;
  await wsv.press("tw-save");
  const retry = foot();
  diskRefuses = false;
  await wsv.flush();
  const mended = foot();
  /* Moved: the foot said Saving while the typing waited to save; the window holds it now, and the foot says nothing until Save. */
  check(rest === "Saved to the draft" && otherSaving === rest && otherRefused === rest && waiting === "" && disk15 !== "Tide"
        && (wsv.tag(wsv.r2).topic || {}).en === "Tide" && after === "Saved to the draft"
        && retry === "Not saved yet; Studio tries again" && mended === "Saved to the draft",
    "twb15 the foot says Saved to the draft at rest, nothing while the window holds its typing, the retry line while the disk's refusal of its Save waits for"
    + " a retry, and Saved to the draft again once it took; a card's or another entry's save moves nothing here: " + J([rest, otherSaving, otherRefused, waiting, after, retry, mended]));

  /* ---- twb16: the cover ---------------------------------------------------------------------------------------- */
  /* MOVED (board 1018, G). Was: "New intent opens the window's cover, the one-field cover and its act are gone, and closing the
     cover leaves nothing staged" (cover-close). Now the window stands in the editors' host and no cover opens; its X closes it. */
  const wc = await world(2, "Cover");
  const dlgWas = wc.h.node("#dlg").innerHTML;
  await wc.press("tag-new");
  const covered = wc.h.node("#edw-intent").innerHTML, coverUp = wc.P.S.cover, dlgNow = wc.h.node("#dlg").innerHTML;
  await wc.press("ed-x", { "data-k": "intent" });
  const left = wc.P.__get("edsHere")();
  check(wc.P.S.tagWin === null && wc.P.S.cover === null && coverUp === null && dlgNow === dlgWas && />New scenario<\/h2>/.test(covered)
        && !/id="newTag"|do-tag-new/.test(covered) && !!left && left.st.wins.length === 0 && !left.win.intent
        && !uiCode(ROOT).includes('"do-tag-new"'),
    "twb16 New scenario opens its window in the editors' host and no cover, the one-field cover and its act are gone, and the X leaves"
    + " nothing staged in the host");

  /* ---- twb18: the required field, taken to ------------------------------------------------------------------------------- */
  const asked18 = [];
  const wq = await world(2, "Required");
  wq.P.S.section = "intents";
  await wq.press("tag-new");
  wq.h.node("#tw-text-en").focus = () => asked18.push("en clause");
  wq.type(null, "#tw-text-pl", "pl", "text", "zmianą trasy");
  await wq.press("tw-tab", { "data-v": "pl" });
  const was18 = sha(wq.bytes()), lang18a = wq.P.S.tagWin.lang;
  await wq.press("tw-create");
  const html18 = wq.h.node("#edw-intent").innerHTML, marked18 = html18.match(/aria-invalid="true"/g) || [];
  check(lang18a === "pl" && wq.P.S.tagWin.lang === "en" && J(tabsOf(html18)) === J(["en:English*", "pl:Polski"])
        && /<input class="field" id="tw-text-en" data-tw="text" data-l="en"[^>]*aria-invalid="true"/.test(html18) && marked18.length === 1
        && /^A scenario needs its nominative or its instrumental/.test(wq.P.__get("tagWinSaid")(wq.P.S.tagWin)) && !wq.P.S.err && sha(wq.bytes()) === was18 && asked18.length === 1,
    "twb18a Create with the primary clause empty and the other language's typed opens the primary tab, marks that field and no other, holds"
    + " the caret there, and leaves the file as it was: " + J({ from: lang18a, now: wq.P.S.tagWin.lang, marked: marked18.length, focus: asked18 }));
  wq.type(null, "#tw-text-en", "en", "text", "changing your route");
  wq.P.tagWinPaint();
  check(!/aria-invalid/.test(wq.h.node("#edw-intent").innerHTML),
    "twb18b the mark goes with the next key in the field: " + J(/aria-invalid/.test(wq.h.node("#edw-intent").innerHTML)));
  const wrq = await world(2, "Required edit");
  wrq.P.S.section = "intents";
  await wrq.press("tw-open", { "data-id": wrq.r2 });
  const was18c = sha(wrq.bytes());
  wrq.type(null, "#tw-text-en", "en", "text", "");
  await wrq.press("tw-save");
  const html18c = wrq.h.node("#edw-intent").innerHTML;
  check(!!wrq.P.S.tagWin && wrq.P.S.tagWin.lang === "en" && /<input class="field" id="tw-text-en" data-tw="text" data-l="en"[^>]*aria-invalid="true"/.test(html18c)
        && /^A scenario needs its nominative or its instrumental/.test(wrq.P.__get("tagWinSaid")(wrq.P.S.tagWin)) && !wrq.P.S.err && sha(wrq.bytes()) === was18c,
    "twb18c Save on a saved intent whose primary clause was emptied keeps the window, marks the field and says the shell's sentence, the file unchanged: "
    + J({ win: !!wrq.P.S.tagWin, lang: wrq.P.S.tagWin && wrq.P.S.tagWin.lang, marked: /aria-invalid="true"/.test(html18c), said: wrq.P.__get("tagWinSaid")(wrq.P.S.tagWin), same: sha(wrq.bytes()) === was18c }));
  const wkq = await world(2, "Required shelf");
  wkq.P.S.section = "cards";
  await wkq.press("tag-new");
  await wkq.press("tw-create");
  const html18d = wkq.h.node("#edw-category").innerHTML;
  check(/<input class="field" id="tw-name-en" data-tw="text" data-l="en"[^>]*aria-invalid="true"/.test(html18d) && /^A category needs a name/.test(wkq.P.__get("tagWinSaid")(wkq.P.S.tagWin)) && !wkq.P.S.err,
    "twb18d a new category with no name in the primary language is marked the same way, on its Name field");

  /* ---- twb19: a Delete the shell would refuse says why before the press ------------------------------------------------------ */
  const wy = await world(2, "Said before");
  const delOf = (id) => { const f = wy.win(id).foot; const m = /<button class="btn" data-act="tw-del"([^>]*)>/.exec(f); return m ? m[1] : null; };
  const attrOf = (a, n) => unesc((new RegExp(" " + n + '="([^"]*)"').exec(a || "") || [])[1] || "");
  const onShelf = delOf(wy.shelf), onIntent = delOf(wy.r1), onEmpty = delOf(wy.empty), onFree = delOf(wy.r3);
  check(/ disabled aria-disabled="true"/.test(onShelf) && /^Moorings is on[\s\u00a0]1[\s\u00a0]reply\. Move or delete replies in this category first\.$/.test(attrOf(onShelf, "title"))
        && /^changing your berth is on[\s\u00a0]2[\s\u00a0]replies\. Take it off them first\.$/.test(attrOf(onIntent, "title")) && / disabled/.test(onIntent)
        && wy.win(wy.shelf).foot.indexOf('<span title="Moorings is on') >= 0,
    "twb19a a category with a card in it, and an intent on cards, show Delete off with the shell's own sentence for it on the button and the span"
    + " around it: " + J([onShelf, onIntent]));
  check(onEmpty === "" && onFree === "",
    "twb19b a category with no card and an intent on none show Delete as it was, on and with no reason: " + J([onEmpty, onFree]));

  /* ---- twb20: a category's window has no fold of its replies (the owner's ruling), saved or new ---------------------------------- */
  const wsf = await world(2, "Shelf fold");
  const shelfHtml = (wsf.win(wsf.shelf), wsf.P.tagWinParts().body), emptyHtml = (wsf.win(wsf.empty), wsf.P.tagWinParts().body);
  const newHtml = (() => { wsf.P.S.tagWin = wsf.P.tagWinNew("shelf"); return wsf.P.tagWinParts().body; })();
  check([shelfHtml, emptyHtml, newHtml].every((h) => !!h && !/tw-fold|tw-chip/.test(h) && h.indexOf("Replies in this category") < 0),
    "twb20 a category's window, with replies in it, with none and new, folds none of its replies (moved: a saved one's folded the cards on its"
    + " shelf, the head and its count, a Jump chip each)");

  /* ---- twb21: a refused save of another window does not take the caret ------------------------------------------------------ */
  const wtw = await world(2, "Two windows");
  wtw.P.S.section = "intents";
  await wtw.press("tw-open", { "data-id": wtw.r1 });
  await wtw.press("tw-open", { "data-id": wtw.r2 });
  const hand = wtw.P.__get("edHand"), eds21 = () => wtw.P.__get("edsHere")();
  const asked21 = [];
  wtw.h.node("#tw-text-en").focus = () => asked21.push("first window's clause");
  hand("intent");
  wtw.type(null, "#tw-text-en", "en", "text", "");
  const save21 = wtw.press("tw-save");               /* the first window's Save, its answer still on the way */
  hand("intent-2");
  wtw.type(null, "#tw-text-en-w2", "en", "text", "asking about the tide, today");
  await save21; await sleep(30);
  const first21 = wtw.h.node("#edw-intent").innerHTML, second21 = wtw.h.node("#edw-intent-2").innerHTML;
  check(asked21.length === 0 && /id="tw-text-en" data-tw="text" data-l="en"[^>]*aria-invalid="true"/.test(first21) && !/aria-invalid/.test(second21)
        && eds21().st.active.key === "intent-2",
    "twb21 the refusal of the first window's emptied clause, its Save answered while the person types in the second (moved: sent by that"
    + " typing), marks the first window and leaves the caret in the"
    + " second: " + J({ asked: asked21, firstMarked: /aria-invalid/.test(first21), secondMarked: /aria-invalid/.test(second21), active: eds21().st.active.key }));

  /* ---- twb22: the sentence before the press is the sentence after it -------------------------------------------------------- */
  const wns = await world(2, "Same name");
  await S.saveTag(wns.dir, wns.r1, { topic: { pl: "Zmiana trasy" } });
  await wns.open();
  wns.P.S.section = "intents";
  const before22 = unesc(attrOf(/<button class="btn" data-act="tw-del"([^>]*)>/.exec(wns.win(wns.r1).foot)[1], "title"));
  await wns.press("tw-del");
  const after22 = unesc((/<div class="dashed" data-err>([^<]*)<\/div>/.exec(wns.P.tagWinParts().body) || [])[1] || "");
  check(before22 !== "" && before22 === after22 && /^changing your berth is on/.test(after22),
    "twb22 an intent named in the primary language by its clause and in the other by a topic is called the same in the sentence before the"
    + " press as in the refusal after it: " + J([before22, after22]));

  /* ---- twb23: the mark goes when the name is filled by another door -------------------------------------------------------- */
  const wf2 = await world(2, "Filled");
  wf2.P.S.section = "intents";
  await wf2.press("tw-open", { "data-id": wf2.r2 });
  wf2.type(null, "#tw-text-en", "en", "text", "");
  await wf2.press("tw-save");
  const marked23 = /aria-invalid="true"/.test(wf2.h.node("#edw-intent").innerHTML);
  wf2.P.queueTagSave(wf2.r2, "en", "asking about the weather", "text");
  wf2.P.tagWinPaint();
  const cleared23 = !/aria-invalid/.test(wf2.h.node("#edw-intent").innerHTML);
  check(marked23 && cleared23,
    "twb23 a name filled through the table's own rename ends the mark in the window of that entry: " + J({ marked23, cleared23 }));

  /* ---- twb24: the empty required field's bubble --------------------------------------------------------------------------- */
  const wbb = await world(2, "Required bubble");
  wbb.P.S.section = "intents";
  await wbb.press("tag-new");
  const edge24 = wbb.h.node("#tw-text-en");
  edge24.attrs["aria-invalid"] = "true"; edge24.attrs["aria-describedby"] = "twMiss";
  const gone24 = [];
  wbb.h.node("#twMiss").remove = () => gone24.push("bubble");
  await wbb.press("tw-create");
  const html24 = wbb.h.node("#edw-intent").innerHTML, said24 = unesc(wbb.P.__get("tagWinSaid")(wbb.P.S.tagWin));
  /* MOVED (the language named): twb24a read "in en", the code; it reads the word the tab shows. */
  const bub24 = (/<div class="bub mg-bub" data-side="below" id="twMiss"><span class="bub-tip"><\/span><p>([^<]*)<\/p><\/div>/.exec(html24) || [])[1];
  const field24 = (/<input class="field" id="tw-text-en"[^>]*>/.exec(html24) || [""])[0];
  check(!!bub24 && unesc(bub24) === said24 && /^A scenario needs its nominative or its instrumental in English,/.test(said24) && /aria-describedby="twMiss"/.test(field24)
        && html24.indexOf(field24) < html24.indexOf('id="twMiss"') && html24.indexOf('id="twMiss"') < html24.indexOf('for="tw-action-en"'),
    "twb24a an empty required field carries, under it and before the next field, a bubble with the shell's own sentence, its first letter capital, and the field is described by it: "
    + J({ bub24, said24, field24 }));
  const bubOnly24 = (/<div class="bub mg-bub"[\s\S]*?<\/div>/.exec(html24) || [""])[0];
  check(bubOnly24 !== "" && !/<button/.test(bubOnly24) && !/tabindex/.test(bubOnly24) && !/data-err/.test(html24),
    "twb24b the bubble has no button and takes no tab stop, and the grey refusal line above the foot is not drawn beside it: "
    + J({ grey: /data-err/.test(html24) }));
  wbb.type(null, "#tw-text-en", "en", "text", "c");
  check(!wbb.P.S.tagWin.miss && !("aria-invalid" in edge24.attrs) && !("aria-describedby" in edge24.attrs) && gone24.length === 1,
    "twb24c the first key in the field takes the edge, the description and the bubble away at once, without a redraw, the caret where it is: "
    + J({ miss: wbb.P.S.tagWin.miss, attrs: edge24.attrs, gone: gone24 }));
  wbb.P.tagWinPaint();
  check(!/mg-bub|aria-describedby|aria-invalid/.test(wbb.h.node("#edw-intent").innerHTML),
    "twb24d a window drawn after the first key has no bubble, no description and no mark");
  check(wbb.P.S.err === null && !/data-err/.test(wbb.h.node("#edw-intent").innerHTML),
    "twb24f the refusal the bubble said is answered by the first key: it is not kept to come back as the grey line above the foot at the next draw: " + J(wbb.P.S.err));
  const wbc = await world(2, "Required category bubble");
  wbc.P.S.section = "cards";
  await wbc.press("tag-new");
  await wbc.press("tw-create");
  const html24e = wbc.h.node("#edw-category").innerHTML;
  check(/<input class="field" id="tw-name-en"[^>]*aria-describedby="twMiss"/.test(html24e) && /id="twMiss"><span class="bub-tip"><\/span><p>A category needs a name/.test(html24e) && !/data-err/.test(html24e),
    "twb24e a category's empty name has the same bubble under its Name field, with the shell's sentence for a category: "
    + J(/id="twMiss"><span class="bub-tip"><\/span><p>([^<]*)/.exec(html24e)));

  /* ---- twb25: what the eye sees of the required field and of the margin's mark ---------------------------------------------------- */
  /* The sheet's values: the margin's wave and tint are Studio's violet in both themes (#7c4ddb light, #a78bfa dark), and an empty
     required field has a full violet edge (1.5px all round and the 2px foot, --mark) on a faint violet ground. A mark is read
     against its ground at 4.5:1, the ground being the field's (--field) in each theme. */
  const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const waveL = (/^:root\{--mg-wave:url\("[^"]*stroke='%23([0-9a-f]{6})'[^"]*"\);--mg-tint:(rgba\([^)]*\))\}/m.exec(pageCss) || []);
  const waveD = (/^:root\[data-theme=dark\]\{--mg-wave:url\("[^"]*stroke='%23([0-9a-f]{6})'[^"]*"\);--mg-tint:(rgba\([^)]*\))\}/m.exec(pageCss) || []);
  const fieldL = (/--field:(#[0-9a-f]{6});/.exec(pageCss) || [])[1], fieldD = (/\[data-theme=dark\]\{[\s\S]*?--field:(#[0-9a-f]{6});/.exec(pageCss) || [])[1];
  check(waveL[1] === "7c4ddb" && waveL[2] === "rgba(124,77,219,.11)" && waveD[1] === "a78bfa" && waveD[2] === "rgba(167,139,250,.16)"
        && ratio("#" + waveL[1], fieldL || "#ffffff") >= 4.5 && ratio("#" + waveD[1], fieldD || "#23262c") >= 4.5,
    "twb25a the margin's wave and tint are Studio's violet in both themes, each at 4.5:1 or more against the field: "
    + J({ waveL, waveD, light: ratio("#" + (waveL[1] || "000000"), fieldL || "#ffffff").toFixed(2), dark: ratio("#" + (waveD[1] || "000000"), fieldD || "#23262c").toFixed(2) }));
  const edgeRule = (/^input\.field\[aria-invalid=true\],[^{]*\{([^}]*)\}/m.exec(pageCss) || [])[1] || "";
  const bubRule = (/^\.tw-f \.mg-bub\{([^}]*)\}/m.exec(pageCss) || [])[1] || "";
  check(/box-shadow:inset 0 0 0 1\.5px var\(--mark\),inset 0 -2px 0 0 var\(--mark\)/.test(edgeRule) && /background:color-mix\(in srgb,var\(--mark\) 6%,var\(--field\)\)/.test(edgeRule)
        && /^input\.field\[aria-invalid=true\],input\.field\[aria-invalid=true\]:focus,input\.field\[aria-invalid=true\]:focus-visible\{/m.test(pageCss)
        && /padding:10px 13px/.test(bubRule) && /position:absolute/.test(bubRule) && /margin:0/.test(bubRule)
        && /^\.tw-f \.mg-bub:not\(\[data-side=right\]\):not\(\[data-side=left\]\)>\.bub-tip,[^{]*\{left:22px\}/m.test(pageCss),
    "twb25b an empty required field has a full violet edge and a faint violet ground, kept in focus, and its bubble floats (no margin, placed by"
    + " tests/bubbles-float.mjs's measure), padded 10px 13px, its tip 22px from its left until placed (MOVED; was: in the flow, a margin of 10px"
    + " 0 2px): " + J({ edgeRule, bubRule }));

  /* ---- twb26: a refusal names the language in the interface's language ---------------------------------------------------------- */
  /* Three primaries (en, pl, and tx, a code nothing has a name for), two pages (English and Polish), and the card's title refusal beside
     the tag's two. The sentence holds the language's name in the screen's language ("Polish", "polski"; the tabs keep their own words) and
     never the code as a word, the code's capitals only where there is no name; the shell's own English (a command line's) holds the
     English name or the capitals. */
  const root26 = path.join(root, "named");
  fs.mkdirSync(root26, { recursive: true });
  const made26 = async (langs) => (await S.newProject(root26, "Named " + langs.map((l) => l.code).join(" "), langs)).dir;
  const tx26 = await wire(S.addTag(await made26([{ code: "tx", name: "Texan" }, { code: "en", name: "English" }]), "request", { en: "x" }));
  const pl26dir = await made26([{ code: "pl", name: "Polish" }, { code: "en", name: "English" }]);
  const pl26 = await wire(S.addTag(pl26dir, "shelf", { en: "x" }));
  const card26 = await wire(S.addCard(wbb.dir, wbb.shelf, "", ""));
  const en26 = await wire(S.addTag(wbb.dir, "shelf", { pl: "x" }));
  const page26 = (uiLang, endonyms) => {
    const P = loadPage({ uiLang, api }).page;
    P.S.host = { langs: { builtIn: ["en", "pl"], endonyms } };
    return P;
  };
  const pages26 = { en: wbb.P, pl: page26("pl", { en: "English", pl: "Polski", tx: "Texan" }) };
  const names26 = { en: { tx: "TX", pl: "Polish", en: "English" }, pl: { tx: "TX", pl: "polski", en: "angielski" } };
  const rows26 = [];
  for (const [pk, P] of Object.entries(pages26)) {
    for (const [code, r] of [["tx", tx26], ["pl", pl26], ["en", card26], ["en", en26]]) {
      const said = r.said ? P.__get("saidText")(r.said) : "", want = names26[pk][code];
      rows26.push({ page: pk, code, said, ok: said.indexOf(want) >= 0 && !new RegExp("\\b" + code + "\\b").test(said) });
    }
  }
  const cli26 = [[tx26, "TX"], [pl26, "Polish"], [card26, "English"], [en26, "English"]]
    .map(([r, name]) => ({ error: r.error, ok: String(r.error || "").indexOf(" in " + name + ",") >= 0 && !/ in (en|pl|tx|Polski),/.test(String(r.error)) }));
  check(rows26.length === 8 && rows26.every((x) => x.ok) && rows26.some((x) => x.page === "pl" && x.code === "pl" && /\(polski\)/.test(x.said))
        && rows26.some((x) => x.page === "en" && x.code === "pl" && /in Polish,/.test(x.said)) && cli26.every((x) => x.ok),
    "twb26 a refusal for an empty primary (an intent's clause, a category's name, a card's title) names the language in the interface's language,"
    + " the code's capitals only where nothing names it, and never the code: " + J({ bad: rows26.filter((x) => !x.ok), cli: cli26.filter((x) => !x.ok) }));

  /* ---- twb27: the refusal is its own window's, on any tab, and never beside the bubble ------------------------------------------------ */
  /* An intent window refused for its empty clause, a category window beside it: the category window says nothing of it; the intent window's
     refusal is the bubble on its primary tab and a line above the foot on the other, never both, and the page holds none of it. */
  const wp = await world(2, "Required scope");
  wp.P.S.section = "intents";
  await wp.press("tag-new");
  wp.P.S.section = "cards";
  await wp.press("tag-new");
  const handP = wp.P.__get("edHand");
  handP("intent");
  await wp.press("tw-create");
  const intentP = wp.h.node("#edw-intent").innerHTML, errP = wp.P.S.err;
  handP("category"); wp.P.tagWinPaint();
  const catP = wp.h.node("#edw-category").innerHTML;
  handP("intent");
  await wp.press("tw-tab", { "data-v": "pl" });
  const plP = wp.h.node("#edw-intent").innerHTML;
  await wp.press("tw-tab", { "data-v": "en" });
  const enP = wp.h.node("#edw-intent").innerHTML;
  /* The refusal is kept as the shell gave it, so a switch of the screen's language says it in the other. */
  const said27 = () => { try { return wp.P.__get("tagWinSaid")(wp.P.S.tagWin); } catch (e) { return "absent"; } };
  const en27 = said27();
  wp.h.sandbox.STUDIO_T.set("pl"); const pl27 = said27(); wp.h.sandbox.STUDIO_T.set("en");
  const lineP = (h) => (/<div class="kv"><span class="n" data-err>([^<]*)<\/span><\/div>/.exec(h) || [])[1];
  check(errP === null && /id="twMiss"/.test(intentP) && !/data-err/.test(intentP)
        && !/data-err|A scenario needs/.test(catP)
        && /^A scenario needs its nominative or its instrumental in English,/.test(unesc(lineP(plP) || "")) && (plP.match(/data-err/g) || []).length === 1
        && /id="twMiss"/.test(enP) && !/data-err/.test(enP) && /^A scenario needs its nominative or its instrumental in English/.test(en27) && /^Sytuacja musi mieć mianownik albo narzędnik w\u00a0głównym języku katalogu \(angielski\)/.test(pl27),
    "twb27 an empty required field's refusal belongs to its window: the page holds none, the category window beside it shows none, the intent window shows the bubble on its"
    + " primary tab and one line above the foot on the other, and never both: " + J({ errP, cat: /data-err|A scenario needs/.test(catP), line: lineP(plP), enLine: lineP(enP) }));

  /* ---- twb28: said once ------------------------------------------------------------------------------------------------------------ */
  /* The window not in hand has nobody at its field, so its refusal is said; the window in hand reads it with the field's description, so the
     page's live line does not say it too. */
  const said28 = () => unesc(String(wtw.h.node("#said").textContent || ""));
  check(/^A scenario needs its nominative or its instrumental in English/.test(said28()) && wtw.P.S.err === null && !/data-err/.test(wtw.h.node("#edw-intent-2").innerHTML),
    "twb28a the refusal of a window that is not in hand is said once and is not the page's: it is not left in the other window: " + J({ said: said28(), err: wtw.P.S.err }));
  wrq.h.node("#said").textContent = "";
  wrq.type(null, "#tw-text-en", "en", "text", "");
  await wrq.press("tw-save");
  await sleep(10);
  check(wrq.P.S.err === null && !/A scenario needs/.test(String(wrq.h.node("#said").textContent)) && /aria-describedby="twMiss"/.test(wrq.h.node("#edw-intent").innerHTML),
    "twb28b a saved window's refusal, read with its field's description as the caret lands, is not said again by the page's live line: " + J({ err: wrq.P.S.err, said: wrq.h.node("#said").textContent }));

  /* ---- twb30: the note under a scenario's two forms while one of them is empty --------------------------------- */
  const NOM_ONLY = "Only the nominative is filled, so it also stands where the instrumental belongs, and after \"z\" it reads in the wrong case."
    + " Adding the instrumental fixes that.";
  const INS_ONLY = "Only the instrumental is filled, so it also stands where the nominative belongs. Adding the nominative fixes that.";
  const paneNote = (html, l) => {
    const m = new RegExp('<div class="hint" id="twNote-' + l + '"( hidden)?>[\\s\\S]*?<span>([^<]*)</span>').exec(html);
    return !m ? "none" : m[1] ? "" : unesc(m[2]);
  };
  const boxNote = (w, l) => { const b = w.h.node("#twNote-" + l); return b.hidden ? "" : paneNote('<div class="hint" id="twNote-' + l + '">' + b.innerHTML, l); };
  const we = await world(2, "One form, edited");
  const opened = we.win(we.r3).body;                         /* r3 holds its instrumental in both languages and no nominative */
  const atOpen = [paneNote(opened, "en"), paneNote(opened, "pl")];
  we.type(null, "#tw-topic-pl", "pl", "topic", "postój na paliwo");
  const edited = [boxNote(we, "en"), boxNote(we, "pl")];
  await we.flush();
  /* In a new scenario's window the note waits until the caret leaves both forms (the designer's ruling): `leave` is the caret going from
     one field to another node, or to none. */
  const leave = (w, sel, l, field, to) => {
    const e = w.h.node(sel); e.attrs["data-tw"] = field; e.attrs["data-l"] = l;
    const rt = to ? { getAttribute: (k) => ({ "data-tw": to[0], "data-l": to[1] })[k] || null } : null;
    w.h.doc.heard.filter((x) => x.type === "focusout").forEach((x) => x.fn({ target: e, relatedTarget: rt }));
  };
  const wg = await world(2, "One form, new");
  await wg.press("tag-new");
  wg.type(null, "#tw-topic-en", "en", "topic", "Fuel stop");
  const enNom = [boxNote(wg, "en"), boxNote(wg, "pl")];
  wg.type(null, "#tw-topic-pl", "pl", "topic", "Postój na paliwo");
  const plTyping = boxNote(wg, "pl");
  leave(wg, "#tw-topic-pl", "pl", "topic", ["text", "pl"]);
  const plToOther = boxNote(wg, "pl");
  leave(wg, "#tw-text-pl", "pl", "text", ["action", "pl"]);
  const plNom = boxNote(wg, "pl");
  wg.type(null, "#tw-text-pl", "pl", "text", "postojem na paliwo");
  const plBoth = boxNote(wg, "pl");
  wg.type(null, "#tw-text-pl", "pl", "text", "");
  const plAgain = boxNote(wg, "pl");
  wg.type(null, "#tw-topic-en", "en", "topic", "");
  wg.type(null, "#tw-text-en", "en", "text", "stopping for fuel");
  const enTyping = boxNote(wg, "en");
  leave(wg, "#tw-text-en", "en", "text", null);
  const enIns = boxNote(wg, "en");
  wg.type(null, "#tw-text-en", "en", "text", "stopping for fuel and water");
  const enLive = boxNote(wg, "en");
  check(J(atOpen) === J([INS_ONLY, INS_ONLY]) && J(edited) === J([INS_ONLY, ""]) && J(enNom) === J(["", ""])
        && plTyping === "" && plToOther === "" && plNom === NOM_ONLY && plBoth === "" && plAgain === ""
        && enTyping === "" && enIns === INS_ONLY && enLive === INS_ONLY,
    "twb30 a scenario pane with one form filled says what stands in for the other, the nominative's note on the Polish pane alone,"
    + " none with both or neither; in edit mode it follows the typing, and in a new scenario it waits until the caret has left both forms,"
    + " then stays live until the empty one is filled: " + J({ atOpen, edited, enNom, plTyping, plToOther, plNom, plBoth, plAgain, enTyping, enIns, enLive }));

  /* ---- twb31: a saved scenario keeps one form, and says so ------------------------------------------------------ */
  const wo = await world(2, "One form, saved");
  wo.P.S.section = "intents";
  await wo.press("tw-open", { "data-id": wo.r1 });
  wo.type(null, "#tw-topic-pl", "pl", "topic", "zmiana miejsca");
  wo.type(null, "#tw-text-pl", "pl", "text", "");
  await wo.flush();
  await wo.press("tw-save");
  await sleep(10);
  const kept31 = wo.tag(wo.r1);
  const note31 = paneNote(wo.win(wo.r1).body, "pl");
  check(!!kept31 && kept31.topic && kept31.topic.pl === "zmiana miejsca" && kept31.clause && !("pl" in kept31.clause) && kept31.clause.en === "changing your berth"
        && wo.P.S.err === null && !(wo.P.S.tagWin && wo.P.S.tagWin.miss) && note31 === NOM_ONLY,
    "twb31 a saved scenario whose Polish instrumental is emptied with its nominative typed is saved with that one form, nothing refused,"
    + " and its Polish pane says what stands in for the other: " + J({ kept31, err: wo.P.S.err, note31 }));

  /* ---- the plants --------------------------------------------------------------------------------------------- */
  copyPlants({
    root: ROOT, self: SELF, label: "tag-window", onlyVar: "TAG_WINDOW_ONLY", check, skip,
    plants: [
      { mark: "twb-both", leg: "twb1", rel: "ui/app.js",
        line: '    return { tabs: list.map((c) => ({ v: c, word: winLangWord(c) })).concat(list.length === 2 ? [{ v: "both", word: "Both" }] : []), shown: [at], on: at };' },
      { mark: "twb-stage", leg: "twb10a", rel: "ui/app.js", line: "    else void 0;" },
      { mark: "tw-note-waits", leg: "twb30", rel: "ui/app.js", line: "    return note;" },
      { mark: "twb-create-rest", leg: "twb11a", rel: "ui/app.js", line: "      const r2 = { tag: r.tag, tags: r.tags, looks: r.looks, counts: r.counts, lint: r.lint, awaiting: r.awaiting };" },
      { mark: "twb-del-refused", leg: "twb13a", rel: "ui/app.js", line: "      if (r.refused) { S.err = null; w.use = null; tagWinPaint(); return; }" },
      { mark: "twb-look", leg: "twb9a", rel: "ui/app.js", line: '    "tw-icon": () => tagWinLook({}),' },
      { mark: "twb-hue-clear", leg: "twb9b", rel: "ui/app.js", line: '    "tw-hue": (el) => tagWinLook({ hue: +el.getAttribute("data-v") }),' },
      { mark: "twb-answered", leg: "twb6", rel: "ui/app.js", line: "      const used = [];" },
      { mark: "twb-drawn", leg: "twb7b", rel: "src/engine.mjs", line: "    drawn: {}," },
      { mark: "rq-open", leg: "twb18a", rel: "ui/app.js", line: "    void 0;" },
      { mark: "rq-mark", leg: "twb18a", rel: "ui/app.js", line: '      + ""' },
      { mark: "rq-focus", leg: "twb18a", rel: "ui/app.js", line: "    if (false) void 0;" },
      { mark: "rq-tell", leg: "twb28a", rel: "ui/app.js", line: "    else void 0;" },
      { mark: "ndl-why", leg: "twb19a", rel: "ui/app.js", line: "    const why = \"\";" },
      { mark: "rq-front", leg: "twb21", rel: "ui/app.js", line: "    const front = true;" },
      { mark: "ndl-name", leg: "twb22", rel: "ui/app.js", line: "    const nameOf = t ? label(t, langs()) : \"\";" },
      { mark: "rq-filled", leg: "twb23", rel: "ui/app.js", line: "    void 0;" },
      { mark: "rq-said", leg: "twb24a", rel: "ui/app.js", line: '      + ""' },
      { mark: "rq-bubble", leg: "twb24a", rel: "ui/app.js", line: '      + ""' },
      { mark: "rq-line", leg: "twb27", rel: "ui/app.js", line: "    const missLine = \"\";" },
      { mark: "rq-gone", leg: "twb24c", rel: "ui/app.js", line: "    void 0;" },
      { mark: "rq-err", leg: "twb24f", rel: "ui/app.js", line: "      S.err = errOf(r);" },
      { mark: "rq-err-save", leg: "twb28b", rel: "ui/app.js", line: "      S.err = errOf(r);" },
      { mark: "mg-violet-l", leg: "twb25a", rel: "ui/index.html", line: ":root{--mg-wave:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='6' height='4' viewBox='0 0 6 4'%3E%3Cpath d='M0 3 Q1.5 0.6 3 3 T6 3' fill='none' stroke='%232563eb' stroke-width='1.3'/%3E%3C/svg%3E\");--mg-tint:rgba(37,99,235,.10)}" },
      { mark: "mg-violet-d", leg: "twb25a", rel: "ui/index.html", line: ":root[data-theme=dark]{--mg-wave:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='6' height='4' viewBox='0 0 6 4'%3E%3Cpath d='M0 3 Q1.5 0.6 3 3 T6 3' fill='none' stroke='%236b9bff' stroke-width='1.3'/%3E%3C/svg%3E\");--mg-tint:rgba(107,155,255,.16)}" },
      { mark: "ec-edge", leg: "twb25b", rel: "ui/index.html", line: ".ec-none{}" },
      { mark: "ec-tip", leg: "twb25b", rel: "ui/index.html", line: ".ec-none-tip{}" },
      { mark: "said-lang", leg: "twb26", rel: "ui/app.js", line: "        : (v && typeof v === \"object\" && typeof v.lang === \"string\") ? v.lang" },
      { mark: "lang-said-name", leg: "twb26", rel: "src/studio.mjs", line: "  return langNamed(code, code);" },
      { mark: "ec-bubble", leg: "twb25b", rel: "ui/index.html", line: ".tw-f .mg-bub{position:relative;margin:0;padding:12px 14px;max-width:100%}" },
    ],
  });

  check(asserted + skipped + 1 === EXPECTED,
    "twb17 every leg ran: " + (asserted + skipped + 1) + " of " + EXPECTED + (skipped ? ", " + skipped + " skipped" : ""));
  process.stdout.write("tag-window: " + asserted + " assertion(s), " + skipped + " skipped, " + failed + " failure(s)"
    + (PLANTS_OFF ? " (ETIUDA_PLANTS=off)" : "") + "\n");
  process.stdout.write("#counts checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + EXPECTED + "\n");
  if (!argv.includes("--keep")) dropScratch(SCRATCH, "tag-window");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stdout.write("  FAIL tests/tag-window.mjs threw: " + (e && e.stack || e) + "\n");
  process.exit(1);
});
