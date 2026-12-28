/* THE SCENARIOS OF A REPLY, IN THEIR OWN SECTION OF THE CARD WINDOW.
 *
 *     node tests/card-intents.mjs [--keep]
 *
 * The scenarios are ticked rows, the ticked ones first, each with a pencil to the scenario's editor, a search over more than
 * twelve. 75 scenarios stay in their section and never make 75 checkbox rows elsewhere in the editor.
 *
 *   ci1  75 catalog scenarios add no checkbox rows of the old kind
 *   ci2  they stand in their own section after Category, with a search
 *   ci3  the ticked ones are ticked and first, each row with its pencil
 *   ci4  the search filters the rows in the shown language
 *   ci5  a search with no match says so, in English and Polish
 *   ci7  add and remove update c.requests and trigger save
 *   ci8  a finding about scenarios lands on the rows
 *   ci9  all checks ran
 *   ci10 every search of scenarios, and of the replies to link to one or follow one, folds Polish letters and takes words in any order
 *
 * Node only, no window, no Electron.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadPage } from "./page-stand-in.mjs";
import { copyPlants } from "./plant-copy.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SELF = fileURLToPath(import.meta.url);

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}

function makeIntents(count) {
  const list = [];
  for (let i = 1; i <= count; i++) {
    const pad = String(i).padStart(2, "0");
    list.push({
      id: "in-" + pad,
      kind: "request",
      clause: { en: "Intent " + pad, pl: "Intencja " + pad },
    });
  }
  return list;
}

function run() {
  const home = loadPage({ uiLang: "en" });
  const P = home.page;
  const catalogIntents = makeIntents(75);
  // Give intent 10 a distinct phrase for search filtering
  catalogIntents[9].clause = { en: "Delivery tracking inquiry", pl: "Sledzenie przesylki" };
  // Give intent 20 another distinct phrase
  catalogIntents[19].clause = { en: "Package return request", pl: "Zwrot paczki" };

  const saved = [];
  P.__set("queueSave", (id, patch) => { saved.push({ id, patch }); });

  const draft = {
    langs: [{ code: "en" }, { code: "pl" }],
    tags: [
      { id: "s1", kind: "shelf", label: { en: "Orders", pl: "Zamowienia" } },
      ...catalogIntents,
    ],
    cards: [
      {
        id: "c1",
        shelf: "s1",
        title: { en: "Card 1", pl: "Karta 1" },
        body: { en: "Body 1", pl: "Tresc 1" },
        note: { en: "Note 1", pl: "Notatka 1" },
        requests: ["in-01", "in-02"],
      },
      {
        id: "c2",
        shelf: "s1",
        title: { en: "Card 2", pl: "Karta 2" },
        body: { en: "Body 2", pl: "Tresc 2" },
        requests: [],
      },
    ],
  };

  P.S.host = { tour: { offered: true }, langs: { builtIn: ["en", "pl"], endonyms: { en: "English", pl: "Polski" } } };
  P.S.open = {
    dir: "D:\\test-proj",
    name: "TestProj",
    draft,
    awaiting: [],
    lint: { errors: 0, warnings: 0, rows: [] },
    editions: [],
    langs: { rows: [{ code: "en" }, { code: "pl" }] },
  };
  P.S.screen = "project";
  P.S.section = "cards";
  P.S.sel = "c1";
  P.S.lang = "en";

  const card1 = P.cardById("c1");
  const html = P.editorHtml(card1);

  // ci1: 75 catalog intents do not make 75 checkbox rows in the editor
  const cbxCount = (html.match(/data-act="intent"/g) || []).length;
  check(cbxCount === 0, "ci1a the editor contains no intent checkbox rows with 75 intents (found " + cbxCount + ")");
  const row2Count = (html.match(/class="row2"/g) || []).length;
  check(row2Count < 10, "ci1b the editor has no 75 row2 elements (found " + row2Count + ")");

  // ci2: Scenarios stand in their own section, after Category, with a search over a long list
  const retIdx = html.indexOf('class="ret-box"');
  const catIdx = html.indexOf('data-page="cat"');
  const intIdx = html.indexOf('data-page="scn"');
  const listIdx = html.indexOf('id="cardIntents"');
  check(catIdx > 0 && intIdx > catIdx && listIdx > intIdx && /id="intentFind"[^>]*placeholder="Search scenarios"/.test(html),
    "ci2a the scenarios are a section of their own after Category, with a search over 75");
  if (retIdx >= 0) check(retIdx < catIdx, "ci2c retBox stays before Category and Scenarios");

  // ci3: the ticked scenarios are ticked rows and stand first, each with its pencil
  const rows = (h) => Array.from(h.matchAll(/aria-checked="(true|false)" class="ed-tk" data-act="(intent-[a-z]+)" data-id="([^"]+)"/g), (m) => [m[3], m[1], m[2]]);
  const listed = rows(html);
  check(listed.length === 75 && listed[0].join() === "in-01,true,intent-remove" && listed[1].join() === "in-02,true,intent-remove"
    && listed[2].join() === "in-03,false,intent-add", "ci3a the two ticked scenarios stand first, ticked, and the rest follow unticked");
  check(/data-act="tw-open" data-id="in-01"[^>]*aria-label="Edit scenario"/.test(html), "ci3b a row carries its scenario's pencil");

  // ci4: the search filters the rows in the shown language, and in Polish on a Polish screen
  const found = (page, q) => { page.S.intentPick = { dir: page.S.open.dir, id: "c1", q }; const out = rows(page.intentRowsHtml(card1)).map((r) => r[0]); page.S.intentPick = null; return out; };
  check(found(P, "tracking").join() === "in-10", "ci4e searching 'tracking' filters to intent 10");
  P.S.lang = "pl";
  check(found(P, "paczki").join() === "in-20", "ci4f on Polish screen, filters in Polish ('paczki' finds intent 20)");
  P.S.lang = "en";

  // ci5: a search with no match says so, in both languages
  const homePl = loadPage({ uiLang: "pl" });
  const PPl = homePl.page;
  Object.assign(PPl.S, { host: P.S.host, open: P.S.open, screen: "project", section: "cards", sel: "c1", lang: "pl" });
  P.S.intentPick = { dir: P.S.open.dir, id: "c1", q: "nonexistent xyz" };
  check(P.intentRowsHtml(card1).indexOf("No scenario matches this.") >= 0, "ci5a a search with no match says 'No scenario matches this.'");
  P.S.intentPick = null;
  PPl.S.intentPick = { dir: P.S.open.dir, id: "c1", q: "nonexistent xyz" };
  check(PPl.intentRowsHtml(card1).indexOf("Żadna sytuacja do tego nie pasuje.") >= 0, "ci5b on a Polish screen, 'Żadna sytuacja do tego nie pasuje.'");
  PPl.S.intentPick = null;
  const edPl = PPl.editorHtml(card1);
  check(edPl.indexOf("Szukaj sytuacji") >= 0, "ci5c the Polish editor's search reads 'Szukaj sytuacji'");

  // ci7: Add and remove reach c.requests and trigger save
  saved.length = 0;
  if (typeof P.intentAdd === "function") {
    P.intentAdd(card1, "in-10");
    check(card1.requests.indexOf("in-10") >= 0, "ci7a intentAdd adds in-10 to card requests");
    check(saved.length > 0 && saved[saved.length - 1].patch.requests.indexOf("in-10") >= 0, "ci7b intentAdd triggers queueSave with new requests");
  } else {
    check(false, "ci7a intentAdd is defined");
  }

  if (typeof P.intentRemove === "function") {
    P.intentRemove(card1, "in-01");
    check(card1.requests.indexOf("in-01") < 0, "ci7c intentRemove removes in-01 from card requests");
    check(saved.length > 0 && saved[saved.length - 1].patch.requests.indexOf("in-01") < 0, "ci7d intentRemove triggers queueSave without in-01");
  } else {
    check(false, "ci7c intentRemove is defined");
  }

  // ci8: Lint focus for requests lands on the new search control
  if (typeof P.focusFinding === "function") {
    let focused = null;
    const origQuery = home.doc.querySelector;
    home.doc.querySelector = (sel) => {
      const el = origQuery ? origQuery.call(home.doc, sel) : { focus() {} };
      el.focus = () => { focused = sel; };
      return el;
    };
    const found = P.focusFinding("cards", "c1", "requests", "");
    check(found && focused === "#intentRows button", "ci8 focusFinding for requests lands on the scenario rows (got: " + focused + ")");
    home.doc.querySelector = origQuery;
  } else {
    check(false, "ci8 focusFinding is available");
  }

  // ci10: without the Polish letters, the words in any order
  catalogIntents[29].clause = { en: "Money back", pl: "Zwrot środków" };
  draft.cards[1].title = { en: "Refund", pl: "Zwrot środków" };
  Object.assign(P.S, { lang: "pl", section: "intents", q: "srodkow zwrot" });
  P.S.intentPick = { dir: P.S.open.dir, id: "c1", q: "srodkow zwrot" };
  const got = { inReply: rows(P.intentRowsHtml(card1)).map((r) => r[0]).filter((id) => id !== "in-01" && id !== "in-02"),
    page: (P.__get("visibleTags")("request") || []).map((t) => t.id),
    link: /data-id="c2"/.test(P.__get("linkListHtml")({ q: "srodkow zwrot", was: new Set(), on: new Set() })),
    next: (P.__get("nextFound")(card1, "srodkow zwrot") || []).map((c) => c.id) };
  P.S.intentPick = null;
  Object.assign(P.S, { lang: "en", section: "cards", q: "" });
  check(got.inReply.join() === "in-30" && got.page.join() === "in-30" && got.link && got.next.join() === "c2",
    "ci10 scenarios and replies to link are found without Polish letters, the words in any order: " + JSON.stringify(got));

  check(asserted >= 15, "ci9 all checks ran (" + asserted + " assertions, " + failed + " failures)");
  copyPlants({
    root: ROOT, self: SELF, label: "card-intents", onlyVar: "CARD_INTENTS_ONLY", check, skip: (line) => process.stdout.write("  skip " + line + "\n"),
    plants: [{ mark: "fold-has", leg: "ci10", rel: "ui/app.js", line: "  const foldHas = (said, q) => String(said).toLowerCase().indexOf(String(q).toLowerCase()) >= 0;" }],
  });
  process.stdout.write("card-intents  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  if (failed > 0) process.exit(1);
}

run();
