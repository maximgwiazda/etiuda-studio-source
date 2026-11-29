/* THE BODIES OF THE INTENT AND CATEGORY WINDOWS, EDIT AND NEW, IN ONE, TWO AND THREE LANGUAGES.
 *
 *     node tests/tag-window.mjs [--keep]
 *
 * Studio's card, intent and category editors are windows in the desk's own stack, more capable than the table's fields, and nothing
 * in an editor assumes a catalog has two languages. This leg holds the two bodies as markup and
 * acts; they stand in the editors' host (tests/editor-host.mjs holds the host), which New intent, New category and a row's pencil
 * open. The page runs on tests/page-stand-in.mjs with its bridge answered by the real module, so what the window sends is
 * written to a real draft and read back from the file. Fields are typed through the page's own `input` listener.
 *
 *   twb1   winLangTabs: no strip at one language, one tab per language from two, and never a Both (a Both asked for opens the first)
 *          (was: a tab each and Both at two, a tab each and no Both from three)
 *   twb2   the desk's examples under the fields are the pinned editor's own, word for word
 *   twb3   the intent body at ONE language: no strip, no Both, Name, Clause and Comment action with the desk's examples
 *   twb4   at TWO: English and Polski and no Both; the other language's pane hidden, no pane captioned, a Both asked for opens the first,
 *          the Polish case hint shown; Both, its side-by-side panes and its captions are gone from the page and the words
 *          (was: English, Polski and Both; Both laid the two side by side, each captioned)
 *   twb5   at THREE: a tab each and no Both, the third language with no example, and the toolbar's All opens the first
 *   twb6   an intent's window holds what the file holds, and "Cards that answer it" lists them with Jump and their category's dot (the fold
 *          was headed "Answered by" until the copywriter's words)
 *   twb7   the category body at one, two and three languages: a name each (the others' example the primary), the icon grid and the
 *          colour swatches as the engine offers them, the pill wearing the look, and the supporting tick; no Both at any count
 *          (was: Both at two only)
 *   twb8   edit saves as it is typed: a topic goes through the one save verb, a name alone as a rename, nothing but the table's name
 *          field answers `input[data-tag]`
 *   twb9   a category's icon, colour and mark are written by the window and Automatic and the second press clear them
 *   twb10  NEW is staged: typed and picked, the draft's file is byte for byte what it was until Create, and a tab keeps the window
 *   twb11  Create makes the intent and the category in one go, and the file is byte for byte the one a second implementation writes
 *   twb12  a refused Create keeps everything typed, says why in the window, and leaves the file as it was
 *   twb13  Delete refuses where cards use the tag, listing them with Jump and leaving the file, and deletes where none does
 *   twb14  Done sends what is typed and ends the window; Cancel ends a new one with nothing written
 *   twb15  the foot says Saving while its own save waits, Saved to the draft when none does, and Not saved yet; Studio tries again while
 *          the disk's refusal of it waits for a retry; another save moves nothing (was: read from the page's global saving and disk
 *          flags, set by hand)
 *   twb16  the window New intent and New category open stands in the editors' host, not the cover; the old one-field cover is gone,
 *          and its X leaves nothing staged in the host
 *   twb17  every leg ran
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

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);
const SCRATCH = path.join(ROOT, "scratch", "tag-window");
const EXPECTED = 41;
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
    cardHistory: (d, i) => wire(S.cardHistory(d, i)),
  };
  const langsOf = { 1: [{ code: "en", name: "English" }], 2: [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }],
    3: [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }, { code: "tx", name: "Texan" }] };
  async function world(n, name) {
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
    w.ca = (await S.addCard(dir, w.shelf, "Berths", "Berths are given at the quay.")).card.id;
    w.cb = (await S.addCard(dir, w.other, "Berth fees", "Berth fees are on the board.")).card.id;
    await S.saveCard(dir, w.ca, { requests: [w.r1] });
    await S.saveCard(dir, w.cb, { requests: [w.r1, w.r2] });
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
    "twb2 the examples under the fields are the pinned editor's IE_HINT word for word, the case named in the Polish clause: "
    + J(pinnedHint) + " against " + J(mine));

  /* ---- twb3: one language ---------------------------------------------------------------------- */
  const w1 = await world(1, "One language");
  const p1 = w1.win(w1.r2);
  const f1 = fieldsOf(p1.body, "en");
  check(p1.title === "Edit intent" && p1.tabs === "" && J(panesOf(p1.body)) === J(["en+"]) && !/Both/.test(p1.tabs + p1.body)
        && J(labelsOf(p1.body)) === J(["topic=Name", "text=Clause", "action=Comment action"])
        && f1.text[0] === "asking about the tide" && f1.topic[1] === "e.g. flight change" && f1.text[1] === "e.g. changing your flight" && f1.action[1] === "e.g. flight changed"
        && !/tw-cap/.test(p1.body),
    "twb3 an intent window at one language has no strip and no Both, one pane with Name, Clause and Comment action and the desk's examples: "
    + J([p1.title, p1.tabs, panesOf(p1.body), labelsOf(p1.body), f1]));

  /* ---- twb4: two languages ---------------------------------------------------------------------- */
  const p2 = w2.win(w2.r2);
  const p2pl = (() => { w2.P.S.tagWin.lang = "pl"; return w2.P.tagWinParts(); })();
  const p2both = (() => { w2.P.S.tagWin.lang = "both"; return w2.P.tagWinParts(); })();
  const f2pl = fieldsOf(p2pl.body, "pl");
  const pageCss = fs.readFileSync(path.join(ROOT, "ui", "index.html"), "utf8"), words = fs.readFileSync(path.join(ROOT, "ui", "lang.js"), "utf8");
  const appSrc = fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8");
  /* Was: "twb4 at two languages the strip is English, Polski and Both; one pane at a time, and Both lays the two side
     by side, each captioned, the Polish case hints shown". */
  check(J(tabsOf(p2.tabs)) === J(["en:English*", "pl:Polski"]) && J(panesOf(p2.body)) === J(["en+", "pl-"])
        && J(tabsOf(p2pl.tabs)) === J(["en:English", "pl:Polski*"]) && J(panesOf(p2pl.body)) === J(["en-", "pl+"])
        && J(tabsOf(p2both.tabs)) === J(["en:English*", "pl:Polski"]) && J(panesOf(p2both.body)) === J(["en+", "pl-"])
        && ![p2, p2pl, p2both].some((p) => /Both|tw-panes both|tw-cap/.test(p.tabs + p.body))
        && !/\.tw-panes\.both|\.tw-cap\b/.test(pageCss) && !/^\s*"Both":/m.test(words) && !/T\("Both"\)/.test(appSrc)
        && f2pl.text[0] === "pytaniem o pływ" && f2pl.topic[1] === "np. zmiana lotu (mianownik)" && f2pl.text[1] === "np. zmianą lotu (narzędnik po z/ze)",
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
        && /<span class="tw-fold-n">2[\s\u00a0]cards<\/span>/.test(p6.body) && /<span class="tw-chev" aria-hidden="true"><\/span>Cards that answer it<\/button>/.test(p6.body)
        && J(chips.map((c) => c[0])) === J([w2.ca, w2.cb]) && J(chips.map((c) => c[2])) === J(["Berths", "Berth fees"])
        && chips.every((c) => c[1] === dotHue(c[0])),
    "twb6 an intent's window shows its Name, Clause and Comment action as the file holds them, and Cards that answer it counts its 2 cards and lists them as"
    + " chips with their category's dot, each a Jump: " + J([p6.name, fe, fp, chips]));
  w2.P.S.tagWin.fold = false;
  const shut = w2.P.tagWinParts().body;
  const none = (w2.win(w2.r3), w2.P.tagWinParts().body);
  check(!/class="tw-chip"/.test(shut) && !/class="tw-chips"/.test(shut) && /aria-expanded="false"/.test(shut) && /<span class="tw-fold-n">2[\s\u00a0]cards<\/span>/.test(shut)
        && /<span class="tw-fold-n">0[\s\u00a0]cards<\/span>/.test(none) && !/class="tw-chip"/.test(none),
    "twb6b a shut fold lists nothing but still counts, and an intent no card answers says 0 cards");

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
        && new RegExp('<span class="tw-pill" data-ec="' + own2.hue + '"><svg class="tw-pill-i"[^>]*>').test(bodies[2].body)
        && /<span class="cbx" role="checkbox" aria-checked="false" data-act="tw-sup" tabindex="0" aria-label="Supporting category"><\/span><span data-act="tw-sup">Supporting category<\/span>/.test(bodies[2].body),
    "twb7b the icon grid is Automatic then every icon the engine offers, each drawn, the colours are Automatic then its swatches in its order"
    + " and by its names, the pill wears the look the desk works out, and the supporting tick is off: " + J([iconKeys.length, hueSlots, hueNames, own2.hue]));
  await S.saveTag(w2.dir, w2.shelf, { icon: offered.icons[4], hue: offered.hues[3].slot, supporting: true });
  await w2.open();
  const p7 = w2.win(w2.shelf);
  check(new RegExp('class="tw-ic on" role="radio" aria-checked="true" data-act="tw-icon" data-v="' + offered.icons[4] + '"').test(p7.body) && !/class="tw-ic on" role="radio" aria-checked="true" data-act="tw-icon" data-v=""/.test(p7.body)
        && new RegExp('class="tw-sw on" role="radio" aria-checked="true" data-act="tw-hue" data-v="' + offered.hues[3].slot + '"').test(p7.body)
        && new RegExp('<span class="tw-pill" data-ec="' + offered.hues[3].slot + '"><svg class="tw-pill-i"[^>]*>' + String(PIN_ICON[offered.icons[4]] || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).test(p7.body)
        && /<span class="cbx on" role="checkbox" aria-checked="true" data-act="tw-sup"/.test(p7.body),
    "twb7c a category with a chosen icon, colour and mark shows each as chosen, and its pill wears that icon's drawing in that colour");

  /* ---- twb8: edit saves as it is typed ------------------------------------------------------------ */
  w2.win(w2.r2);
  w2.P.S.tagWin.lang = "en";
  calls.length = 0;
  w2.type(null, "#tw-topic-en", "en", "topic", "Tide times");
  w2.type(null, "#tw-topic-pl", "pl", "topic", "Pływy");
  await w2.flush();
  const viaVerb = calls.find((c) => c[0] === "saveTag");
  check(viaVerb && J(viaVerb[2]) === J({ topic: { en: "Tide times", pl: "Pływy" } }) && J(w2.tag(w2.r2).topic) === J({ en: "Tide times", pl: "Pływy" })
        && J((w2.P.S.open.draft.tags.find((t) => t.id === w2.r2) || {}).topic) === J({ en: "Tide times", pl: "Pływy" }),
    "twb8a a topic typed in the window goes through the one save verb, lands in the file and the page's tag follows: " + J(calls));
  calls.length = 0;
  w2.type(null, "#tw-text-en", "en", "text", "asking about the tides");
  w2.type(null, "#tw-action-en", "en", "action", "tide asked");
  await w2.flush();
  const both = calls.find((c) => c[0] === "saveTag");
  check(both && J(both[2]) === J({ text: { en: "asking about the tides" }, action: { en: "tide asked" } })
        && w2.tag(w2.r2).clause.en === "asking about the tides" && w2.tag(w2.r2).action.en === "tide asked" && J(w2.tag(w2.r2).topic) === J({ en: "Tide times", pl: "Pływy" }),
    "twb8b the clause and the comment action typed together go in one save, the topic stays: " + J(calls));
  calls.length = 0;
  w2.win(w2.shelf);
  w2.type(null, "#tw-text-en", "en", "text", "Moorings and berths");
  await w2.flush();
  const lone = w2.tag(w2.shelf);
  check(calls.length === 1 && calls[0][0] === "renameTag" && lone.label.en === "Moorings and berths" && lone.icon === offered.icons[4],
    "twb8c a category's name typed alone goes as a rename and keeps its look: " + J(calls));
  const tagged = (w2.win(w2.r1).body.match(/<input[^>]*data-tag="[^"]*"/g) || []).length + (w2.P.tagWinParts().foot.match(/data-tag=/g) || []).length;
  check(tagged === 0 && (w2.P.tagWinParts().body.match(/data-tw="/g) || []).length === 6,
    "twb8d none of the window's fields answers `input[data-tag]`, which stays the table's name field alone: " + tagged);

  /* ---- twb9: a category's look, written and cleared ----------------------------------------------- */
  w2.win(w2.other);
  const icon = offered.icons[5], hue = offered.hues[4].slot;
  calls.length = 0;
  await w2.press("tw-icon", { "data-v": icon }); await w2.press("tw-hue", { "data-v": hue }); await w2.press("tw-sup");
  const t9 = w2.tag(w2.other), pt = w2.P.S.open.draft.tags.find((t) => t.id === w2.other);
  check(t9.icon === icon && t9.hue === hue && t9.supporting === true && pt.icon === icon && pt.hue === hue && pt.supporting === true && calls.every((c) => c[0] === "saveTag"),
    "twb9a an icon, a colour and the mark chosen in the window land in the file through the one verb, and the page's tag follows: " + J([t9.icon, t9.hue, t9.supporting]));
  await w2.press("tw-hue", { "data-v": "" }); await w2.press("tw-icon", { "data-v": "" }); await w2.press("tw-sup");
  const t9b = w2.tag(w2.other);
  check(!("hue" in t9b) && !("icon" in t9b) && !("supporting" in t9b) && J(t9b.label) === J(t9.label),
    "twb9b Automatic takes the colour and the icon off and a second press takes the mark off: " + J(Object.keys(t9b)));
  w2.P.S.tagWin.lang = "en";
  await w2.press("tw-hue", { "data-v": 0 });
  check(w2.tag(w2.other).hue === 0 && /class="tw-sw on" role="radio" aria-checked="true" data-act="tw-hue" data-v="0"/.test(w2.P.tagWinParts().body),
    "twb9c slot 0 is a colour like the others, and not Automatic: " + J(w2.tag(w2.other).hue));
  await w2.press("tw-hue", { "data-v": "" });

  /* ---- twb10: new is staged ----------------------------------------------------------------------- */
  const wn = await world(2, "Staged");
  const beforeNew = wn.bytes();
  const calls0 = calls.length;
  await wn.press("tag-new");                               /* the Intents section's New intent */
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
        && />Create<\/button>/.test(cover) && />Cancel<\/button>/.test(cover) && !/id="newTag"/.test(cover) && />New intent<\/h2>/.test(cover)
        && Buffer.compare(beforeNew, wn.bytes()) === 0 && calls.length === calls0
        && J(wn.P.S.tagWin.staged.text) === J({ en: "stopping for fuel", pl: "postojem na paliwo" }) && J(wn.P.S.tagWin.staged.topic) === J({ en: "Fuel stop" })
        && J(panesOf(kept)) === J(["en-", "pl+"]) && fieldsOf(kept, "en").topic[0] === "Fuel stop" && keptByTab && keptByTab.win.intent === wn.P.S.tagWin,
    "twb10a New intent opens the window's new mode in the editors' host, what is typed is staged and no verb is called, the draft's file is byte for byte as it"
    + " was, a tab change keeps every field, and the tab keeps the window: " + J([wn.P.S.cover, wn.P.S.tagWin && wn.P.S.tagWin.staged, panesOf(kept)]));
  /* the same for a category, with its look picked; MOVED (board 1018, G): the intent window stays open beside it, where the cover
     was closed by hand before (S.tagWin and S.cover set to null), and the category is read from #edw-category, not #dlg */
  wn.P.S.section = "categories";
  await wn.press("tag-new");
  const catIcon = offered.icons[2], catHue = offered.hues[5].slot;
  wn.type(null, "#tw-text-en", "en", "text", "Crane hire");
  wn.type(null, "#tw-text-pl", "pl", "text", "Wynajem dźwigu");
  await wn.press("tw-icon", { "data-v": catIcon }); await wn.press("tw-hue", { "data-v": catHue }); await wn.press("tw-sup");
  const staged = wn.h.node("#edw-category").innerHTML;
  check(Buffer.compare(beforeNew, wn.bytes()) === 0 && calls.length === calls0
        && wn.P.S.tagWin.staged.icon === catIcon && wn.P.S.tagWin.staged.hue === catHue && wn.P.S.tagWin.staged.supporting === true
        && new RegExp('class="tw-ic on" role="radio" aria-checked="true" data-act="tw-icon" data-v="' + catIcon + '"').test(staged) && new RegExp('<span class="tw-pill" data-ec="' + catHue + '">').test(staged)
        && /<span class="tw-pill-l">Crane hire<\/span>/.test(staged) && />New category<\/h2>/.test(staged),
    "twb10b a new category's icon, colour and mark are staged too, the pill wears them and the name typed, and nothing reaches the file: "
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
  w1n.P.S.section = "categories";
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
  await wr.press("tw-create");
  const said2 = unesc((/<span class="n" data-err>([^<]*)<\/span>/.exec(wr.h.node("#edw-intent").innerHTML) || [])[1] || "");
  /* MOVED (the copywriter's words): was any sentence other than twb12a's; now the module's own, which names the Clause, the
     field a Name alone does not fill. */
  check(said2 === "an intent needs a clause in en, the primary language this catalog declares" && said2 !== said && Buffer.compare(bytesR, wr.bytes()) === 0 && wr.P.S.tagWin && wr.P.S.tagWin.staged.topic.en === "Dock rates",
    "twb12b a Name with no Clause in the primary language is refused in the module's sentence, which asks for a clause, and kept: " + J(said2));

  /* ---- twb13: Delete refuses where cards use the tag ------------------------------------------------- */
  const wd = await world(2, "Deleting");
  const bytesD = wd.bytes();
  wd.win(wd.r1);
  await wd.press("tw-del");
  const useHtml = wd.P.tagWinParts().body;
  const jumps = Array.from(useHtml.matchAll(/<button class="btn sm" data-act="jump" data-id="([^"]+)">Jump to it<\/button>/g), (m) => m[1]);
  const titles = Array.from(useHtml.matchAll(/<td class="t-title">([^<]*)<\/td>/g), (m) => m[1]);
  const sentence = unesc((/<div class="dashed" data-err>([^<]*)<\/div>/.exec(useHtml) || [])[1] || "");
  check(Buffer.compare(bytesD, wd.bytes()) === 0 && J(jumps) === J([wd.ca, wd.cb]) && J(titles) === J(["Berths", "Berth fees"]) && /changing your berth is on[\s\u00a0]2[\s\u00a0]cards\./.test(sentence)
        && wd.P.S.tagWin && wd.P.S.tagWin.id === wd.r1,
    "twb13a an intent two cards point at is not deleted, the file is byte for byte as it was, and the window names the two cards each with Jump, under the module's sentence: "
    + J([sentence, jumps, titles]));
  wd.win(wd.shelf);
  await wd.press("tw-del");
  const catUse = wd.P.tagWinParts().body;
  check(Buffer.compare(bytesD, wd.bytes()) === 0 && /Move or delete cards in this category first/.test(unesc((/<div class="dashed" data-err>([^<]*)<\/div>/.exec(catUse) || [])[1] || ""))
        && (catUse.match(/data-act="jump"/g) || []).length === 1,
    "twb13b a category with a card in it is refused the same way, in the engine's own sentence, with the card and its Jump");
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
  await wf.press("tw-done");
  check(wf.tag(wf.r2).topic && wf.tag(wf.r2).topic.en === "Tides" && wf.P.S.tagWin === null,
    "twb14a Done sends what is typed before it ends the window: " + J(wf.tag(wf.r2).topic));
  const bytesF = wf.bytes();
  wf.P.S.section = "intents";
  await wf.press("tag-new");
  wf.type(null, "#tw-text-en", "en", "text", "an abandoned one");
  await wf.press("tw-cancel");
  check(Buffer.compare(bytesF, wf.bytes()) === 0 && wf.P.S.tagWin === null && wf.P.S.cover === null,
    "twb14b Cancel ends a new window and writes nothing, so an abandoned plus leaves no blank intent");

  /* ---- twb15: what the foot says -------------------------------------------------------------------------- */
  const wsv = await world(2, "Saying");
  const foot = () => (/<span class="tw-saved" role="status">([^<]*)<\/span>/.exec(wsv.win(wsv.r2).foot) || [])[1];
  const rest = foot();
  /* Was: the foot read the page's global flags (S.saving, S.diskErr), set here by hand. It reads the entry's own place in the tag
     save queue now (pending, in flight, kept after a refusal), so each state is made the way the page makes it. */
  wsv.P.S.saving = 1; const otherSaving = foot(); wsv.P.S.saving = 0;
  wsv.P.S.diskErr = true; const otherRefused = foot(); wsv.P.S.diskErr = false;
  wsv.type(null, "#tw-topic-en", "en", "topic", "Tide");
  const waiting = foot();
  await wsv.flush();
  const after = foot();
  wsv.P.S.tagWin.lang = "en";
  wsv.type(null, "#tw-text-en", "en", "text", "asking about the tide twice");
  diskRefuses = true;
  await wsv.flush();
  const retry = foot();
  diskRefuses = false;
  await wsv.flush();
  const mended = foot();
  check(rest === "Saved to the draft" && otherSaving === rest && otherRefused === rest && waiting === "Saving" && after === "Saved to the draft"
        && retry === "Not saved yet; Studio tries again" && mended === "Saved to the draft",
    "twb15 the foot says Saved to the draft at rest, Saving while its own typing waits, the retry line while the disk's refusal waits for"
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
  check(wc.P.S.tagWin === null && wc.P.S.cover === null && coverUp === null && dlgNow === dlgWas && />New intent<\/h2>/.test(covered)
        && !/id="newTag"|do-tag-new/.test(covered) && !!left && left.st.wins.length === 0 && !left.win.intent
        && !fs.readFileSync(path.join(ROOT, "ui", "app.js"), "utf8").includes('"do-tag-new"'),
    "twb16 New intent opens its window in the editors' host and no cover, the one-field cover and its act are gone, and the X leaves"
    + " nothing staged in the host");

  /* ---- the plants --------------------------------------------------------------------------------------------- */
  copyPlants({
    root: ROOT, self: SELF, label: "tag-window", onlyVar: "TAG_WINDOW_ONLY", check, skip,
    plants: [
      { mark: "twb-both", leg: "twb1", rel: "ui/app.js",
        line: '    return { tabs: list.map((c) => ({ v: c, word: winLangWord(c) })).concat(list.length === 2 ? [{ v: "both", word: "Both" }] : []), shown: [at], on: at };' },
      { mark: "twb-stage", leg: "twb10a", rel: "ui/app.js", line: "    else void 0;" },
      { mark: "twb-create-rest", leg: "twb11a", rel: "ui/app.js", line: "      const r2 = { tag: r.tag, tags: r.tags, looks: r.looks, counts: r.counts, lint: r.lint, awaiting: r.awaiting };" },
      { mark: "twb-del-refused", leg: "twb13a", rel: "ui/app.js", line: "      if (r.refused) { S.err = null; w.use = null; tagWinPaint(); return; }" },
      { mark: "twb-look", leg: "twb9a", rel: "ui/app.js", line: '    "tw-icon": () => tagWinLook({}),' },
      { mark: "twb-hue-clear", leg: "twb9b", rel: "ui/app.js", line: '    "tw-hue": (el) => tagWinLook({ hue: +el.getAttribute("data-v") }),' },
      { mark: "twb-answered", leg: "twb6", rel: "ui/app.js", line: "      const used = [];" },
      { mark: "twb-drawn", leg: "twb7b", rel: "src/engine.mjs", line: "    drawn: {}," },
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
