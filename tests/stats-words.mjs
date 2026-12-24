/* THE STATISTICS PAGE: one page of sentences, each with its figure, and what the figures leave out.
 *
 *     node tests/stats-words.mjs [--keep]
 *
 * A real project published once to a share, three desks' answers written beside it as a desk writes them, read through
 * statsFor exactly as the screen reads them, and the page painted on tests/page-stand-in.mjs. What it holds: each
 * sentence and figure says what the answer carries, in English and in Polish, with its counted forms, its grouping and
 * its dates; what is left out is named with its reason; the acts do what their words promise (Link them writes the link
 * to the draft and Undo takes it back, Show them in Replies ticks exactly those cards, the counting period rewrites the
 * span file under the lead's key, Show all opens a list where it stands); and its places are held while the share is
 * read. Markup, state and files only: the motion and the look are not held here.
 */
import { ON_RELAY, EMPTY_RING } from "./relay-team.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import * as S from "../src/studio.mjs";
import * as Engine from "../src/engine.mjs";
import { makeKeyFile } from "../src/sign.mjs";
import { newTeam, withChannel, withDesk, writeTeam } from "../src/team.mjs";
import { jsonText } from "../src/plain-json.mjs";
import { DRAFT_FILE } from "../src/publish.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { viewBlocks } from "../src/stats.mjs";
import { dayWords, momentWords } from "./date-words.mjs";
import { asSent } from "./stats-answer.mjs";
import { setFolder } from "./plain-publish.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "stats-words");
const EXPECTED = 24;

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const NB = String.fromCharCode(160);
/** A dated edition as a screen says it: "2026-09-01" is "1 Sep". */
const edWords = (stamp, pl) => { const m = /^(\d{4}-\d{2}-\d{2})([a-z]*)$/.exec(stamp); return dayWords(m[1], !!pl); };
const wire = (p) => Promise.resolve(p)
  .then(v => JSON.parse(JSON.stringify(Object.assign({ error: null }, v))))
  .catch(e => ({ error: e && e.message ? e.message : String(e), said: (e && e.said) || null }));
/** What a reader reads of some markup: the tags out, the entities and the no-break spaces as plain characters. */
const said = (h) => String(h).replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&amp;/g, "&").split(NB).join(" ").replace(/ +/g, " ").trim();
/** The same, with each element's words apart, as a reader hears a row of separate boxes. */
const apart = (h) => said(String(h).replace(/<[^>]+>/g, " "));
const el = (attrs) => ({ getAttribute: (k) => (k in attrs ? attrs[k] : null) });

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects"), share = path.join(SCRATCH, "share");
  fs.mkdirSync(root, { recursive: true });
  fs.mkdirSync(share, { recursive: true });
  const made = await S.newProject(root, "In words", [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
  const dir = made.dir, draftAt = path.join(dir, DRAFT_FILE);
  const diskNext = (id) => ((JSON.parse(fs.readFileSync(draftAt, "utf8")).cards.find(c => c.id === id) || {}).next || []).map(e => e.to);
  const shelf = (await S.addTag(dir, "shelf", { en: "General", pl: "Ogolne" })).tag.id;
  const ask = (await S.addTag(dir, "request", { en: "Where is my order", pl: "Gdzie jest zamowienie" })).tag.id;
  const id = {};
  for (const k of ["a", "b", "c", "d", "e", "f", "g", "h"]) id[k] = (await S.addCard(dir, shelf, "Card " + k.toUpperCase(), "Thank you for writing.")).card.id;
  await S.saveCard(dir, id.a, { next: [id.b] });
  await setFolder(dir, share);
  const pub = await S.publishProject(dir, { now: "2026-09-01T09:00:00.000Z" });
  const proj = JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8"));
  const catalogId = proj.id || JSON.parse(fs.readFileSync(draftAt, "utf8")).id;

  /* Three answers over one declared month, each sent on its last day: two desks on the newest edition, one a revision behind.
     Each is sealed to the lead's box and read from that desk's own folder. */
  const PASS = "in-words-gate";
  const keyAt = path.join(SCRATCH, "lead-key.json");
  const keyFile = await makeKeyFile({ passphrase: PASS });
  fs.writeFileSync(keyAt, JSON.stringify(keyFile, null, 1) + "\n");
  /* Each desk has a real Ed25519 key from a fixed seed, its id the one the key makes, so it signs its answer inside
     the seal as a desk does and the lead's Studio counts it (board 891's C1). */
  const PKCS8_ED25519 = Buffer.from("302e020100300506032b657004220420", "hex");
  const pair = (fill) => {
    const priv = crypto.createPrivateKey({ key: Buffer.concat([PKCS8_ED25519, Buffer.alloc(32, fill)]), format: "der", type: "pkcs8" });
    const key = crypto.createPublicKey(priv).export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
    return { id: "k-" + crypto.createHash("sha256").update(Buffer.from(key, "hex")).digest("hex").slice(0, 16), key, priv };
  };
  const roster = [
    [pair(0x1a), "dtest-one", "Lamp one"],
    [pair(0x2b), "dtest-two", "Lamp two"],
    [pair(0x3c), "dtest-three", "Lamp three"],
  ];
  let team = withChannel(newTeam({ catalogs: [catalogId], lead: { keyId: keyFile.keyId, public: keyFile.public } }), ON_RELAY, EMPTY_RING);
  for (const [p, , label] of roster) {
    team = withDesk(team, { id: p.id, key: p.key, box: crypto.randomBytes(32).toString("hex") }, label);
  }
  const wrote = await writeTeam(share, team, { key: keyAt, passphrase: PASS });
  const desk = (p, name, sync, rev, cards, extra) => {
    const deskId = p.id;
    const inner = asSent(Object.assign({
      format: 1, kind: "etiuda-statistics", desk: name, engine: "2.0.0-dev",
      period: { from: "2026-09-01", to: "2026-09-30" }, since: "2026-09-01", sync,
      cards: cards.map(([k, n]) => ({ id: id[k], n })), intents: [], misses: 0, langs: { en: 1 }, pairs: [],
      catalog: { id: catalogId, rev }, hash: "djb2:0" }, extra || {}));
    inner.sig = { alg: "Ed25519", keyId: deskId };
    inner.sig.value = crypto.sign(null, Engine.statsRules().statsAnswerSignedBytes(inner), p.priv).toString("hex");
    const env = Engine.statsRules().sealStatsLead(wrote.team.lead.box, wrote.team.id, wrote.team.lead.keyId, deskId, JSON.stringify(inner));
    const at = path.join(share, "desks", deskId);
    fs.mkdirSync(at, { recursive: true });
    fs.writeFileSync(path.join(at, "stats.estat"), jsonText(env));
  };
  desk(roster[0][0], "dtest-one", "2026-09-30 13:00", pub.rev, [["a", 12000], ["b", 40], ["c", 3]], {
    intents: [{ id: ask, n: 7 }], misses: 2,
    pairs: [{ from: id.a, to: id.c, n: 9 }, { from: id.a, to: id.b, n: 5 }, { from: id.c, to: id.d, n: 2 }] });
  desk(roster[1][0], "dtest-two", "2026-09-30 09:00", pub.rev, [["a", 30], ["c", 1]], { misses: 1, pairs: [{ from: id.a, to: id.c, n: 4 }] });
  desk(roster[2][0], "dtest-three", "2026-09-30 08:00", pub.rev - 1, [["b", 2]]);

  const calls = [];
  const api = {};
  api.saveCard = (...a) => { calls.push("saveCard"); return wire(S.saveCard(...a)); };
  const wordsNow = new Date(2026, 8, 30, 12, 0, 0);
  api.stats = (d) => { calls.push("statsFor"); return wire(S.statsFor(d, { key: keyAt, passphrase: PASS, now: wordsNow })); };
  api.setStatsSpan = (d, span) => { calls.push("setStatsSpan"); return wire(S.setStatsSpan(d, span, { key: keyAt, passphrase: PASS, now: wordsNow })); };
  api.open = (d) => wire(S.openProject(d));
  api.tabs = () => Promise.resolve({ error: null });
  api.proposals = (d) => wire(S.listProposals(d));
  const home = loadPage({ api, uiLang: "en" });
  const P = home.page;
  const main = () => home.node("#main").innerHTML;
  const rowOf = (key, h) => { const m = new RegExp('data-row="' + key + '"><p class="sm-s">([\\s\\S]*?)</p>').exec(h || main()); return m ? said(m[1].split('<span class="sm-acts">').join(" | ").split("</button><button").join("</button> | <button")) : ""; };
  /* The figure beside a sentence, each of its parts apart. */
  const figOf = (key, h) => {
    const m = new RegExp('data-row="' + key + '">[\\s\\S]*?<div class="sm-f">([\\s\\S]*?)</div></div>(?=<div class="sm-row|</div>)').exec(h || main());
    return m ? apart(m[1]) : "";
  };
  /* What the figures leave out: the head, then each row's name and reason. */
  const missing = (h) => {
    const m = /<section class="pane st-miss"><h3 class="t">([^<]*)<\/h3><ul>([\s\S]*?)<\/ul>/.exec(h || main());
    return m ? [said(m[1])].concat([...m[2].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((x) => apart(x[1]))) : [];
  };
  const open = await wire(S.openProject(dir));
  Object.assign(P.S, { open, screen: "project", section: "stats", lang: "en", sel: null, stats: null });

  try {
    /* ---- 1. THE PAGE, IN ENGLISH -------------------------------------------------------------------------- */

    await P.statsLoad();
    const h = main();
    const reading = (hh) => said((/<span class="sp-read">([^<]*)<\/span>/.exec(hh) || [])[1] || "");
    check(/data-act="stats-export"/.test(h) && !/stats-view|<table|class="seg/.test(h) && /id="statsSpan"/.test(h)
          && reading(h) === dayWords("2026-09-01", false) + " to " + dayWords("2026-09-30", false) + ", 3 computers, as of " + momentWords("2026-09-30T13:00", false),
      "sw1a Statistics is one page: the export in its head, no choice of view and no table of answers, and the counting"
      + " period saying its days, the computers that answered and how fresh: " + JSON.stringify(reading(h)));
    check(rowOf("use") === "The catalog was used 12,076 times, and three of its eight replies at least once."
          && /data-count="12076"/.test(h) && figOf("use") === "Used 3 Not used 5",
      "sw1c how much the catalog carried, grouped as en-GB groups it, one to ten spelt, and the replies in parts, a part of"
      + " nothing left out: " + JSON.stringify([rowOf("use"), figOf("use")]));
    check(rowOf("top") === "The most used reply was Card A, 12,030 times, then Card B, 42 times."
          && /data-act="stats-card" data-id="[^"]+"[^>]*>Card A</.test(h) && figOf("top") === "Card A 12,030 Card B 42 Card C 4",
      "sw1d the two cards the team leans on, each a door to its card, and the ranking beside them: "
      + JSON.stringify([rowOf("top"), figOf("top")]));
    check(rowOf("path") === "After Card A, the team went on to Card C 13 times, and the catalog does not link them yet. | Link them | Show 1 more on the diagram"
          && new RegExp('data-act="nr-show" data-sug data-id="' + id.c + '"').test(h),
      "sw1e the team's habit the catalog lacks, Link them, and the other pair like it, which opens the diagram at its reply: "
      + JSON.stringify(rowOf("path")));
    check(rowOf("rot") === "Five replies were used by none of the three computers counted, each published before the period began. | Show them in Replies"
          && /^(Card [D-H] ){3}and 2 more$/.test(figOf("rot"))
          && rowOf("search") === "Three searches found nothing. The team was asked most about “Where is my order”, seven times."
          && figOf("search") === "Where is my order 7"
          && rowOf("edition") === "Two of the three computers that have reported hold the newest revision, rev 1 (" + edWords(pub.edition) + ")."
          && figOf("edition") === "Newest 2 Older 1",
      "sw1f the replies nobody used, three named and the rest counted; what the team searched for; and who has the newest"
      + " revision: " + JSON.stringify([rowOf("rot"), figOf("rot"), rowOf("search"), figOf("search"), rowOf("edition"), figOf("edition")]));
    /* The command line's view of the same figures names the release by its rev and date too (board 902, the test architect's SP13). */
    const adoption = (viewBlocks(P.S.stats.views) || []).find((b) => b && b.key === "adoption") || {};
    check(adoption.title === "adoption after rev " + pub.rev + " (" + pub.edition + ")",
      "sw1h the command line's adoption block is titled by the newest edition's rev and date: " + JSON.stringify(adoption.title));
    check(home.node("#said").textContent === "The team members' answers are in.", "sw1g a reader is told the answers are in");

    /* ---- 2. THE SAME ANSWER, IN POLISH -------------------------------------------------------------------- */

    const pl = loadPage({ api, uiLang: "pl" });
    pl.sandbox.STUDIO_T.set("pl");
    Object.assign(pl.page.S, { open: P.S.open, screen: "project", section: "stats", lang: "en", uiLang: "pl", stats: P.S.stats });
    pl.page.paint();
    const ph = pl.node("#main").innerHTML;
    const plRow = (k) => rowOf(k, ph);
    const want = {
      use: "Z katalogu skorzystano 12 076 razy; co najmniej raz użyto 3 z jego 8 odpowiedzi.",
      path: "Po odpowiedzi Card A zespół przechodził dalej do odpowiedzi Card C 13 razy, choć katalog jeszcze ich nie łączy. | Połącz te odpowiedzi | Pokaż na diagramie jeszcze 1",
      rot: "Nieużywane na żadnym z 3 policzonych komputerów: 5 odpowiedzi, każda opublikowana przed początkiem okresu. | Pokaż je w Odpowiedziach",
      edition: "Komputery z najnowszą wersją, wer. 1 (" + edWords(pub.edition, true) + "): 2 z 3, które przysłały dane.",
    };
    const wrong = Object.keys(want).filter(k => plRow(k) !== want[k]);
    check(wrong.length === 0 && said(ph).indexOf("12 076 razy") >= 0 && ph.indexOf("12" + NB + "076") > 0,
      "sw2a the page turns Polish whole: the few form, digits not words, pl-PL grouping with a no-break space: "
      + JSON.stringify(wrong.map(k => [k, plRow(k)])));
    check(figOf("use", ph) === "Użyte 3 Nieużywane 5" && figOf("edition", ph) === "Najnowsza 2 Starsza 1" && /^(Card [D-H] ){3}i jeszcze 2$/.test(figOf("rot", ph))
          && reading(ph) === dayWords("2026-09-01", true) + " do " + dayWords("2026-09-30", true) + ", komputery: 3, stan z " + momentWords("2026-09-30T13:00", true),
      "sw2f the figures and the counting period's reading in Polish: " + JSON.stringify([figOf("use", ph), figOf("edition", ph), figOf("rot", ph), reading(ph)]));
    const english = ["computers that have", "The catalog was used", "the team went on", "computers counted", "searches found",
      "newest revision", "Not used", "Newest", " more"].filter(w => said(ph).indexOf(w) >= 0);
    check(english.length === 0, "sw2b CONTROL: no English frame is left on the Polish page: " + JSON.stringify(english));

    /* ONE COMPUTER: the reading says it in the singular in both languages. */
    {
      const was = P.S.stats, one = Object.assign({}, was, { views: Object.assign({}, was.views, { answers: Object.assign({}, was.views.answers, { own: 1 }) }) });
      P.S.stats = one; P.paint(); const e1 = reading(main()); P.S.stats = was; P.paint();
      pl.page.S.stats = one; pl.page.paint(); const p1 = reading(pl.node("#main").innerHTML); pl.page.S.stats = was; pl.page.paint();
      check(e1.indexOf(", 1 computer, as of ") > 0 && p1.indexOf(", 1 komputer, stan z ") > 0,
        "sw2c one computer is said in the singular: " + JSON.stringify([e1, p1]));
    }

    /* A scenario the draft does not hold is never named, nor the next one in its place; a tie names neither. The count stands. */
    {
      const was = P.S.stats, saying = (intents) => {
        P.S.stats = Object.assign({}, was, { views: Object.assign({}, was.views, { team: Object.assign({}, was.views.team, { intents }) }) });
        P.paint();
        const out = [rowOf("search"), figOf("search")];
        P.S.stats = was; P.paint();
        return out;
      };
      const gone = saying([{ id: "t-gone", n: 90 }, { id: ask, n: 7 }]), tie = saying([{ id: ask, n: 7 }, { id: "t-gone", n: 7 }]);
      const none = saying([{ id: "t-gone", n: 90 }]);
      check(gone[0] === "Three searches found nothing." && gone[1] === "Where is my order 7" && tie[0] === gone[0]
            && none[0] === gone[0] && none[1] === "",
        "sw2d the scenario named is the one asked most and the only one asked that often, or none, and no id is printed: "
        + JSON.stringify([gone, tie, none]));
    }

    /* "Every computer" is said only where nobody is missing from the figures. */
    {
      const was = P.S.stats;
      const views = Object.assign({}, was.views, { adoption: Object.assign({}, was.views.adoption, { on: 3, behind: 0 }) });
      const saying = (more) => { P.S.stats = Object.assign({}, was, { views }, more); P.paint(); const e = rowOf("edition"); P.S.stats = was; P.paint(); return e; };
      const all = saying({}), short = saying({ quiet: [{ desk: "Jan", since: "-" }] });
      const rev = "rev " + pub.rev + " (" + edWords(pub.edition) + ").";
      check(all === "Every computer holds the newest revision, " + rev
            && short === "Three of the three computers that have reported hold the newest revision, " + rev,
        "sw2i every computer is said only where nobody is missing: " + JSON.stringify([all, short]));
    }

    /* A RANKING OPENS WHERE IT STANDS: five bars, then all of them, on a press of Show all. */
    {
      const was = P.S.stats, every = ["a", "b", "c", "d", "e", "f", "g"].map((k, i) => [id[k], "Card " + k.toUpperCase(), 70 - 10 * i]);
      P.S.stats = Object.assign({}, was, { views: Object.assign({}, was.views, { top: Object.assign({}, was.views.top, { rows: every, every }) }) });
      P.paint();
      const names = () => (figOf("top").match(/Card [A-H]/g) || []).length;
      const first = [names(), /data-act="stats-more" data-v="top"/.test(main()) && said(main()).indexOf("Show all: 7") >= 0];
      P.ACTS["stats-more"](el({ "data-v": "top" }));
      const then = [names(), /data-act="stats-more"/.test(main())];
      P.S.stats = was; P.S.statsAll = {}; P.paint();
      check(first[0] === 5 && first[1] && then[0] === 7 && !then[1],
        "sw2e a ranking holds five bars until Show all, which opens it where it stands: " + JSON.stringify([first, then]));
    }

    /* ---- 2b. WHAT THE FIGURES LEAVE OUT ------------------------------------------------------------------- */

    /* From the share, through statsFor: an answer last sent before the period says when, and a file it does not read names its person. */
    {
      desk(roster[2][0], "dtest-three", "2026-08-31 08:00", pub.rev, [["b", 2]], { period: { from: "2026-08-01", to: "2026-08-31" }, since: "2026-08-01" });
      desk(roster[1][0], "dtest-two", "2026-09-30 09:00", pub.rev, [["a", 30]], { format: 2 });
      await P.statsLoad();
      const got = missing();
      desk(roster[1][0], "dtest-two", "2026-09-30 09:00", pub.rev, [["a", 30], ["c", 1]], { misses: 1, pairs: [{ from: id.a, to: id.c, n: 4 }] });
      desk(roster[2][0], "dtest-three", "2026-09-30 08:00", pub.rev - 1, [["b", 2]]);
      await P.statsLoad();
      check(JSON.stringify(got) === JSON.stringify(["Missing from these figures, wholly or in part: 2",
              "Lamp three No new figures since " + dayWords("2026-08-31", false) + ".", "Lamp two Contains figures this Studio does not read."])
            && missing().length === 0,
        "sw2g an answer from before the period and a file Studio does not read are each named with their reason, and nothing"
        + " is listed where nothing is missing: " + JSON.stringify(got));
    }

    /* From the share again: one computer now on another catalog, one counting only since the 21st. The first is not counted,
       the second is, and each is named; the figures rest on the two counted. */
    {
      desk(roster[1][0], "dtest-two", "2026-09-30 09:00", pub.rev, [["d", 50]], { catalog: { id: "other-catalog", rev: 1 } });
      desk(roster[2][0], "dtest-three", "2026-09-30 08:00", pub.rev - 1, [["b", 2]], { since: "2026-09-21" });
      await P.statsLoad();
      const got = missing(), band = reading(main()), rot = rowOf("rot"), use = rowOf("use");
      desk(roster[1][0], "dtest-two", "2026-09-30 09:00", pub.rev, [["a", 30], ["c", 1]], { misses: 1, pairs: [{ from: id.a, to: id.c, n: 4 }] });
      desk(roster[2][0], "dtest-three", "2026-09-30 08:00", pub.rev - 1, [["b", 2]]);
      await P.statsLoad();
      const part = "Lamp three Counted for part of the period, " + dayWords("2026-09-21", false) + " to " + dayWords("2026-09-30", false) + ".";
      check(got[0] === "Missing from these figures, wholly or in part: 2" && got.indexOf("Lamp two On another catalog or none.") > 0 && got.indexOf(part) > 0
            && band.indexOf(", 2 computers, as of ") > 0
            && rot.indexOf("Five replies were used by neither of the two computers counted,") === 0
            && use === "The catalog was used 12,045 times, and three of its eight replies at least once.",
        "sw2j a computer on another catalog is left out and named, one counted for part of the period is counted and named,"
        + " and the figures rest on the counted: " + JSON.stringify([got, band, rot, use]));
    }

    /* The period ends today, which isn't over: an answer sent yesterday covers it, one sent the day before does not. */
    {
      /* A desk's thirty days end on the day it sends. */
      const sent = (i, name, to, cards, rev) => {
        const from = to === "2026-09-29" ? "2026-08-31" : "2026-08-30";
        desk(roster[i][0], name, to + " 09:00", rev, cards, { period: { from, to }, since: from });
      };
      const all = (third) => {
        sent(0, "dtest-one", "2026-09-29", [["a", 12000], ["b", 40], ["c", 3]], pub.rev);
        sent(1, "dtest-two", "2026-09-29", [["a", 30], ["c", 1]], pub.rev);
        sent(2, "dtest-three", third, [["b", 2]], pub.rev - 1);
      };
      all("2026-09-29"); await P.statsLoad();
      const yesterday = [missing(), rowOf("rot")];
      all("2026-09-28"); await P.statsLoad();
      const before = missing();
      desk(roster[0][0], "dtest-one", "2026-09-30 13:00", pub.rev, [["a", 12000], ["b", 40], ["c", 3]], {
        intents: [{ id: ask, n: 7 }], misses: 2,
        pairs: [{ from: id.a, to: id.c, n: 9 }, { from: id.a, to: id.b, n: 5 }, { from: id.c, to: id.d, n: 2 }] });
      desk(roster[1][0], "dtest-two", "2026-09-30 09:00", pub.rev, [["a", 30], ["c", 1]], { misses: 1, pairs: [{ from: id.a, to: id.c, n: 4 }] });
      desk(roster[2][0], "dtest-three", "2026-09-30 08:00", pub.rev - 1, [["b", 2]]);
      await P.statsLoad();
      check(yesterday[0].length === 0 && yesterday[1].indexOf("Five replies were used by none of the three computers counted,") === 0
            && before.length === 2 && before[1].indexOf("Lamp three Counted for part of the period,") === 0,
        "sw2k a period that ends today is covered by an answer sent yesterday: the unused are named and nobody is listed,"
        + " while one sent the day before is: " + JSON.stringify([yesterday, before]));
    }

    /* Every other reason, six rows before Show all, in both languages. */
    {
      const was = P.S.stats;
      const left = Object.assign({}, was, { spanOmit: ["Ewa"], spanOmitDay: [""], quiet: [{ desk: "Jan", since: "-" }], unknown: [{ desk: "Piotr" }],
        refused: [{ name: "k-0000000000000000", person: "", lines: [], extra: ["x"], keys: [] }, { name: "k-1", person: "Marta", lines: [], extra: ["x"], keys: [] }],
        removedLeft: [{ name: "desks/k-2/stats.estat" }, { name: "desks/k-3/stats.estat" }] });
      P.S.stats = left; P.paint();
      const first = missing(), more = /data-act="stats-more" data-v="missing"/.test(main()) && said(main()).indexOf("Show all: 7") >= 0;
      P.ACTS["stats-more"](el({ "data-v": "missing" }));
      const all = missing();
      pl.page.S.stats = left; pl.page.S.statsAll = { missing: true }; pl.page.paint();
      const polish = missing(pl.node("#main").innerHTML);
      P.S.stats = was; P.S.statsAll = {}; P.paint(); pl.page.S.stats = was; pl.page.S.statsAll = {};
      const removed = "From a person removed from the team. When it was sent cannot be confirmed.";
      check(first.length === 7 && more && JSON.stringify(all) === JSON.stringify(["Missing from these figures, wholly or in part: 7",
              "Ewa Counted for a different period.", "Jan No figures yet.", "Piotr The folder cannot be reached just now.",
              "k-0000000000000000 Contains figures this Studio does not read.", "Marta Contains figures this Studio does not read.",
              "desks/k-2/stats.estat " + removed, "desks/k-3/stats.estat " + removed])
            && polish[0] === "Brakujące dane, w całości lub w części: 7" && polish[1] === "Ewa Dane liczone za inny okres."
            && polish[3] === "Piotr Folder jest teraz niedostępny." && polish[5] === "Marta Zawiera dane, których to Studio nie odczytuje."
            && polish[7] === "desks/k-3/stats.estat Od osoby usuniętej z zespołu. Nie można potwierdzić, kiedy wysłano plik.",
        "sw2h each thing left out is a row with its reason, six of them before Show all, in English and in Polish: "
        + JSON.stringify([first.length, all, polish]));
    }

    /* ---- 3. THE ACTS -------------------------------------------------------------------------------------- */

    P.ACTS["stats-link"](el({ "data-from": id.a, "data-to": id.c }));
    await P.flush();
    const linkedRow = rowOf("path");
    const linkedOnDisk = diskNext(id.a).join(",") === [id.b, id.c].join(",");
    P.ACTS["stats-unlink"](el({ "data-from": id.a, "data-to": id.c }));
    await P.flush();
    check(linkedOnDisk && linkedRow === "After Card A, the team went on to Card C 13 times, and they are linked from the next revision. | Undo | Show 1 more on the diagram"
          && diskNext(id.a).join(",") === id.b && /does not link them yet/.test(rowOf("path")),
      "sw3a Link them writes the link into the draft and the sentence says the desks have it from the next edition, with"
      + " Undo; Undo takes it off again and the sentence is as it was: " + JSON.stringify(linkedRow));
    const before = calls.filter(c => c === "saveCard").length;
    P.ACTS["stats-link"](el({ "data-from": id.a, "data-to": id.b }));
    await P.flush();
    check(calls.filter(c => c === "saveCard").length === before && diskNext(id.a).join(",") === id.b,
      "sw3b CONTROL: Link them on a pair the catalog already links writes nothing");
    P.ACTS["stats-show-cards"]();
    const ticked = [...P.S.ticks].map(x => Object.keys(id).find(k => id[k] === x)).sort().join(",");
    const cardsSaid = home.node("#said").textContent;
    check(P.S.section === "cards" && ticked === "d,e,f,g,h" && cardsSaid === "Replies, with these" + NB + "5" + NB + "replies selected.",
      "sw3c Show them in Replies opens Replies with exactly the replies nobody used ticked, and says so: " + ticked + ", "
      + JSON.stringify(cardsSaid));
    P.S.section = "stats"; P.S.ticks = new Set();
    await P.statsLoad();
    await P.ACTS["stats-span"](el({ "data-v": "this-month" }));
    const spanText = fs.readFileSync(path.join(share, "stats-span.json"), "utf8");
    const spanDoc = Engine.statsRules().spanDocument(spanText);
    const genuine = !!(spanDoc && Engine.statsRules().spanGenuine(spanDoc, { keyId: keyFile.keyId, public: keyFile.public }));
    check(calls.indexOf("setStatsSpan") >= 0 && !!(spanDoc && spanDoc.span === "this-month" && genuine)
          && !fs.existsSync(path.join(share, "etiuda-request.ereq"))
          && / to .+, 3 computers, as of /.test(reading(main())),
      "sw3d the counting period rewrites the span file under the lead's key, and no request file is written: "
      + JSON.stringify([spanDoc && spanDoc.span, genuine]));

    /* ---- 4. THE WAIT AND THE START ------------------------------------------------------------------------ */

    P.S.stats = null;
    home.node("#said").textContent = "";
    P.paint();
    const held = (main().match(/<div class="sm-hold">/g) || []).length;
    const waitSaid = home.node("#said").textContent;
    check(held === 6 && /aria-busy="true"/.test(main()) && waitSaid === "Reading the team members' answers.",
      "sw4b while the share is read, the page holds six places as two quiet lines and a reader is told: "
      + JSON.stringify([held, waitSaid]));

    const bare = await S.newProject(root, "No folder", [{ code: "en", name: "English" }]);
    const launch = async (on) => {
      const L = loadPage({ api, uiLang: "en" });
      L.page.S.projects = S.listProjects(root).projects;
      L.page.S.host = { tour: { offered: true }, langs: S.builtLangs() };
      await L.page.restoreTabs({ open: [{ dir, name: "In words", rev: 1 }, { dir: bare.dir, name: "No folder", rev: 0 }], on });
      await new Promise(f => setTimeout(f, 30));
      return L;
    };
    const L1 = await launch(dir), L2 = await launch(bare.dir);
    check(L1.page.S.section === "cards" && !/class="pane st-month"/.test(L1.node("#main").innerHTML) && L2.page.S.section === "cards",
      "sw4c a launch lands the project on screen on its cards, a project that publishes to a folder as one without: "
      + JSON.stringify([L1.page.S.section, L2.page.S.section]));
  } catch (e) {
    check(false, "the legs stopped after " + asserted + " checks: " + (e && e.stack || e));
  }

  if (!argv.includes("--keep")) dropScratch(SCRATCH, "stats-words");
  const ok = failed === 0 && asserted === EXPECTED;
  console.log("RESULT: " + (ok ? "ok" : "FAIL") + " checks=" + asserted + " failed=" + failed + " expected=" + EXPECTED);
  process.exit(ok ? 0 : 1);
}

main(process.argv.slice(2)).catch((e) => { console.error(e && e.stack || e); process.exit(2); });
