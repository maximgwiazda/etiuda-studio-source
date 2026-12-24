/* STATISTICS FOR ONE PERSON: who is on the list, what each person's page says, and that none of it is there where the organisation does not
 * show people their figures by name.
 *
 *     node tests/stats-person.mjs [--keep]      STATS_PERSON_LEG is set where a plant's copy runs it: the whole file, and no plants
 *
 * One team with two catalogs, each desk's answer sealed and signed as a desk sends it, read through statsFor as the shell reads it, and the
 * page painted on tests/page-stand-in.mjs. Whose each computer is comes in as the shell hands it (`people`); that the shell hands it only
 * where the choice is on is tests/shell-guards.mjs 2zg's. Markup, state and files only: the look is not held here.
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
import { viewsOf, personOf } from "../src/stats.mjs";
import { readWorkbook, sheetGrid } from "../src/workbook.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { copyPlants } from "./plant-copy.mjs";
import { loadPage } from "./page-stand-in.mjs";
import { dayWords, momentWords } from "./date-words.mjs";
import { asSent } from "./stats-answer.mjs";
import { setFolder } from "./plain-publish.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SCRATCH = path.join(ROOT, "scratch", "stats-person");
const PASS = "one-person-gate";
const EXPECTED = 27;
const PLANTS = [
  { mark: "sp-same-name", leg: "sp2b", rel: "src/stats.mjs", line: "      {});" },
  { mark: "sp-counts", leg: "sp2a", rel: "src/stats.mjs", line: "const anyCount = (rows) => rows.length > 0;" },
  { mark: "sp-not-begun", leg: "sp1c", rel: "src/stats.mjs", line: "  const ours = (r) => r.held;" },
  { mark: "sp-day", leg: "sp3d", rel: "src/stats.mjs", line: "" },
  { mark: "sp-known", leg: "sp2a", rel: "src/studio.mjs", line: '    const id = e && e.desk ? String(e.desk.id) : "", person = id && ((of[t.team.id] || {})[id] || id);' },
  { mark: "sp-joined", leg: "sp3a", rel: "src/studio.mjs", line: '    const p = { person, name: personName((said[person] || {}).name), address: String((said[person] || {}).address || ""), ids: [] };' },
  { mark: "sp-fair", leg: "sp3i", rel: "src/stats.mjs", line: "  const whole = own.length > 0 && !left && !m.lost;" },
  { mark: "sp-fair-nobody", leg: "sp3j", rel: "src/stats.mjs", line: "  const maybe = new Map();" },
  { mark: "sp-fair-rev", leg: "sp3i", rel: "src/stats.mjs", line: "  const had = (c) => first.has(c);" },
  { mark: "sp-late-answer", leg: "sp7c", rel: "ui/app.js", line: "" },
  { mark: "sp-export-gone", leg: "sp6b", rel: "src/studio.mjs", line: "" },
  { mark: "sp-page", leg: "sp6a", rel: "ui/app.js", line: '    const on = !!t, who = statsOne(t), name = who ? personSaid(who) : T("Whole team");' },
  { mark: "sp-asked-last", leg: "sp3h", rel: "ui/app.js", line: "    if (!onDir(dir)) return false;" },
];

let asserted = 0, failed = 0, skipped = 0;
function check(cond, line, got) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + (got === undefined ? "" : ": " + JSON.stringify(got)) + "\n"); }
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const NB = String.fromCharCode(160);
const wire = (p) => Promise.resolve(p).then((v) => JSON.parse(JSON.stringify(Object.assign({ error: null }, v)))).catch((e) => ({ error: e && e.message ? e.message : String(e) }));
/** What a reader reads of some markup, with each element's words apart where `apart`. */
const said = (h, apart) => String(h).replace(/<[^>]+>/g, apart ? " " : "").replace(/&nbsp;/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/&amp;/g, "&").split(NB).join(" ").replace(/ +/g, " ").trim();
const el = (attrs) => ({ getAttribute: (k) => (k in attrs ? attrs[k] : null) });
const rowOf = (h, key) => { const m = new RegExp('data-row="' + key + '"><p class="sm-s">([\\s\\S]*?)</p>').exec(h); return m ? said(m[1]) : ""; };
const rowKeys = (h) => [...h.matchAll(/data-row="([a-z]+)"/g)].map((m) => m[1]);
/** A person's reading, without the team's that holds its room. */
const reading = (h) => said((/<span class="sp-read one[^"]*"><span>([^<]*)<\/span>/.exec(h) || [])[1] || "");
const button = (h) => said((/<button class="btn st-who"[\s\S]*?<\/button>/.exec(h) || [""])[0]);
/** The list's rows: a name, what stands beside it, and which is chosen. */
const listed = (h) => [...h.matchAll(/<button class="mi"[^>]*data-act="stats-who-pick" data-v="([^"]*)"[^>]*?( aria-current="true")?>([\s\S]*?)<\/button>/g)].map((m) => said(m[3], true) + (m[2] ? " *" : ""));

function pair(fill) {
  const priv = crypto.createPrivateKey({ key: Buffer.concat([Buffer.from("302e020100300506032b657004220420", "hex"), Buffer.alloc(32, fill)]), format: "der", type: "pkcs8" });
  const key = crypto.createPublicKey(priv).export({ type: "spki", format: "der" }).subarray(-32).toString("hex");
  return { id: "k-" + crypto.createHash("sha256").update(Buffer.from(key, "hex")).digest("hex").slice(0, 16), key, priv };
}

async function main(argv) {
  clearScratch(SCRATCH);
  const root = path.join(SCRATCH, "projects"), share = path.join(SCRATCH, "share"), keyAt = path.join(SCRATCH, "lead-key.json");
  fs.mkdirSync(root, { recursive: true });
  fs.mkdirSync(share, { recursive: true });
  const catalog = async (name, letters) => {
    const { dir } = await S.newProject(root, name, [{ code: "en", name: "English" }, { code: "pl", name: "Polish" }]);
    const shelf = (await S.addTag(dir, "shelf", { en: "General", pl: "Ogólne" })).tag.id;
    const ask = (await S.addTag(dir, "request", { en: "Where is my order", pl: "Gdzie jest zamówienie" })).tag.id, id = {};
    for (const k of letters) id[k] = (await S.addCard(dir, shelf, "Card " + k.toUpperCase(), "Thank you for writing.")).card.id;
    await setFolder(dir, share);
    return { dir, ask, id, catalog: JSON.parse(fs.readFileSync(path.join(dir, "project.json"), "utf8")).id };
  };
  const one = await catalog("Lamps", ["a", "b", "c", "d", "e", "f", "g", "h"]), two = await catalog("Lanterns", ["x"]), id = one.id;
  await S.publishProject(one.dir, { now: "2026-08-01T09:00:00.000Z" });

  const keyFile = await makeKeyFile({ passphrase: PASS });
  fs.writeFileSync(keyAt, JSON.stringify(keyFile, null, 1) + "\n");
  /* Ada has two computers. Two people have the same name. Ewa's has counted the other catalog alone; Ola's has this one in use and
     has counted nothing; Zoe's joined on the period's last day, so its count begins the day after. Nobody knows whose the last is. */
  const who = { ada: "a".repeat(64), jan: "b".repeat(64), jan2: "c".repeat(64), ewa: "d".repeat(64), ola: "e".repeat(64), zoe: "f".repeat(64) };
  const desks = { ada1: pair(0x11), ada2: pair(0x12), jan: pair(0x13), jan2: pair(0x14), ewa: pair(0x15), ola: pair(0x16), zoe: pair(0x18), stray: pair(0x17) };
  let team = withChannel(newTeam({ catalogs: [one.catalog, two.catalog], lead: { keyId: keyFile.keyId, public: keyFile.public } }), ON_RELAY, EMPTY_RING);
  for (const k of Object.keys(desks)) team = withDesk(team, { id: desks[k].id, key: desks[k].key, box: crypto.randomBytes(32).toString("hex") }, "Lamp " + k);
  const wrote = (await writeTeam(share, team, { key: keyAt, passphrase: PASS })).team;
  const people = { of: { [wrote.id]: {} }, said: {
    [who.ada]: { name: "Ada Kwiatek", address: "ada@lamps.example" }, [who.jan]: { name: "Jan Nowak", address: "jan.nowak@lamps.example" },
    [who.jan2]: { name: "Jan Nowak", address: "jan@lamps.example" }, [who.ewa]: { name: "Ewa Lis", address: "ewa@lamps.example" }, [who.ola]: { name: "Ola Sowa", address: "" },
    [who.zoe]: { name: "Zoe Zając", address: "" } } };
  for (const k of Object.keys(desks)) if (k !== "stray") people.of[wrote.id][desks[k].id] = who[k.replace("ada1", "ada").replace("ada2", "ada")];
  const answer = (k, sync, cards, extra, more, use) => {
    const d = desks[k], doc = asSent(Object.assign({ format: 1, kind: "etiuda-statistics", desk: k, engine: "2.0.0-dev", period: { from: "2026-09-01", to: "2026-09-30" },
      since: "2026-09-01", sync, cards: cards.map(([c, n]) => ({ id: id[c], n })), intents: [], misses: 0, langs: { en: 1 }, pairs: [], catalog: { id: one.catalog, rev: 1 }, hash: "h" }, extra), more, use);
    doc.sig = { alg: "Ed25519", keyId: d.id };
    doc.sig.value = crypto.sign(null, Engine.statsRules().statsAnswerSignedBytes(doc), d.priv).toString("hex");
    fs.mkdirSync(path.join(share, "desks", d.id), { recursive: true });
    fs.writeFileSync(path.join(share, "desks", d.id, "stats.estat"), jsonText(Engine.statsRules().sealStatsLead(wrote.lead.box, wrote.id, wrote.lead.keyId, d.id, JSON.stringify(doc))));
  };
  const lanterns = (n) => ({ id: two.catalog, rev: 1, since: "2026-09-01", cards: [{ id: two.id.x, n }], intents: [], misses: 1, langs: { en: n } });
  answer("ada1", "2026-09-30 13:47", [["a", 10], ["b", 4]], { misses: 2, intents: [{ id: one.ask, n: 3 }], pairs: [{ from: id.a, to: id.c, n: 4 }] }, [lanterns(50)], { id: two.catalog, rev: 1 });
  answer("ada2", "2026-09-29 08:12", [["a", 5], ["c", 1]], { misses: 1, intents: [{ id: one.ask, n: 2 }], pairs: [{ from: id.a, to: id.c, n: 2 }] });
  answer("jan", "2026-09-30 09:00", [["b", 2]], { since: "2026-09-21" });
  answer("jan2", "2026-09-30 09:00", [["d", 7], ["a", 1]]);
  answer("ewa", "2026-09-30 09:00", [], { catalog: { id: two.catalog, rev: 1 }, cards: [{ id: two.id.x, n: 6 }] });
  answer("ola", "2026-09-30 09:00", [], { langs: {} });
  answer("zoe", "2026-09-30 15:00", [], { since: "2026-10-01", langs: {} });
  answer("stray", "2026-09-30 09:00", [["e", 30]]);

  /* The shell's part: the people are handed with the choice on, and a person is asked for only then. */
  let shown = true, removed = null, landed = null;
  const now = new Date(2026, 8, 30, 12, 0, 0), asked = [], books = [];
  const from = (w) => Object.assign({ key: keyAt, passphrase: PASS, now }, removed ? { removed: { byTeam: { [wrote.id]: removed } } } : {}, shown ? { people } : {}, shown && w ? { who: w } : {});
  const api = {
    stats: (d, w) => { asked.push(w || ""); return (landed = wire(S.statsFor(d, from(w)))); },
    statsExportPick: async (title, name) => ({ file: path.join(SCRATCH, "book-" + (books.push(name)) + ".xlsx") }),
    statsExport: (d, file, words, w) => wire(S.exportStatsBook(d, file, JSON.parse(words), Object.assign(from(w), w ? { who: w } : {})).then((r) => Object.assign({ file }, r))),
    open: (d) => wire(S.openProject(d)), tabs: async () => ({ error: null }), proposals: async () => ({ error: null, proposals: [] }),
  };
  const home = loadPage({ api, uiLang: "en" }), P = home.page, html = () => home.node("#main").innerHTML;
  const open = await wire(S.openProject(one.dir));
  Object.assign(P.S, { open, screen: "project", section: "stats", lang: "en", sel: null, stats: null });
  const pick = async (w) => { await P.ACTS["stats-who-pick"](el({ "data-v": w })); await P.flush(); return html(); };
  const day = (d, pl) => dayWords(d, !!pl);

  try {
    /* ---- 1. THE FIGURES OF EACH CATALOG, FROM EVERY DESK THAT COUNTED IT ---- */
    const lamps = await S.statsFor(one.dir, from("")), other = await S.statsFor(two.dir, from(""));
    check(lamps.views.team.uses === 60 && lamps.views.team.misses === 3 && other.views.team.uses === 56 && other.views.team.misses === 1,
      "sp1a a desk that counted two catalogs is credited in both, whichever it has in use", [lamps.views.team, other.views.team]);
    check(lamps.away.join() === "Lamp ewa" && lamps.views.answers.own === 6 && other.away.length === 6,
      "sp1b on another catalog is a desk with nothing of this one, and not one that has another in use now", [lamps.away, lamps.views.answers, other.away]);

    check(lamps.quiet.map((q) => q.desk).join() === "Lamp zoe" && lamps.part.map((p) => p.name).join() === "Lamp jan" && lamps.views.answers.asOf === "2026-09-30 13:47",
      "sp1c a desk whose count begins after the period has no figures yet, and is not one counted for a part of it", [lamps.quiet, lamps.part, lamps.views.answers]);
    const none = viewsOf([{ name: "k-bare", data: { period: { from: "2026-09-01", to: "2026-09-30" }, sync: "2026-09-30 09:00", catalogs: [] } }], { catalogId: one.catalog, cards: [], editions: [{ edition: "2026-08-01", rev: 1, ids: [] }] });
    check(none.answers.away.join() === "k-bare" && none.adoption.other === 1 && none.answers.own === 0 && none.team.uses === 0,
      "sp1d a desk with no catalog in use and nothing counted sends an empty list, which is read", [none.answers, none.adoption]);

    /* ---- 2. WHO IS LISTED ---- */
    check(same(lamps.people.map((p) => [p.name, p.uses, p.used, p.misses]), [["Ada Kwiatek", 20, 3, 3], ["Jan Nowak", 8, 2, 0], ["Jan Nowak", 2, 1, 0], ["Ewa Lis", null, null, null], ["Ola Sowa", null, null, null], ["Zoe Zając", null, null, null]]),
      "sp2a a person is one row with all their computers, most used first, those with nothing counted last, whatever their desk sent, and a computer nobody is known for is in none", lamps.people);
    check(same(lamps.people.map((p) => [p.person, p.address || ""]), [[who.ada, ""], [who.jan2, "jan@lamps.example"], [who.jan, "jan.nowak@lamps.example"], [who.ewa, ""], [who.ola, ""], [who.zoe, ""]]),
      "sp2b two people of one name are two, and only theirs carry the address", lamps.people);

    await P.statsLoad();
    const whole = html();
    P.ACTS["stats-who"]();
    const list = html();
    check(button(whole) === "Whole team" && same(listed(list), ["Whole team 60 *", "Ada Kwiatek 20", "Jan Nowak jan@lamps.example 8", "Jan Nowak jan.nowak@lamps.example 2", "Ewa Lis No figures yet", "Ola Sowa No figures yet", "Zoe Zając No figures yet"])
      && said(list).includes("Uses in the period") && !list.includes('id="whoFind"'), "sp2c the button beside the title opens the list, the whole team first, and six people have no search", listed(list));
    {
      const was = P.S.stats;
      P.S.stats = Object.assign({}, was, { people: Array.from({ length: 9 }, (x, i) => ({ person: String(i).repeat(64), name: "Lamp " + i, uses: i, used: 0, misses: 0 })) });
      P.paint();
      const nine = html().includes('id="whoFind"');
      P.S.stats = Object.assign({}, was, { people: P.S.stats.people.slice(1) });
      P.paint();
      check(nine && !html().includes('id="whoFind"'), "sp2d the list is searched above eight people", nine);
      P.S.stats = was; P.S.whoMenu = false; P.paint();
    }

    {
      /* An answer that lands under the open list waits for it to shut; the button pressed instead of a name shuts it too. */
      const late = async (act) => { P.run(el({ "data-act": "stats-who" })); P.teamMoved(P.S.stats.folder); const n = asked.length, open = P.S.whoMenu; P.run(el({ "data-act": act, "data-v": "rolling-30" })); await P.flush(); await landed; await P.flush(); return [open, asked.length - n]; };
      P.ACTS["leg-still"] = () => {};
      api.setStatsSpan = async () => ({ error: null });
      const still = await late("leg-still"), reads = await late("stats-span");
      check(same(still, [true, 1]) && same(reads, [true, 1]), "sp2e an answer that landed under the open list is read once when any other button shuts it, whether or not that button reads", [still, reads]);
      delete P.ACTS["leg-still"];
    }

    /* ---- 3. A PERSON'S PAGE ---- */
    const ada = await pick(who.ada);
    check(asked[asked.length - 1] === who.ada && button(ada) === "Ada Kwiatek"
      && rowOf(ada, "use") === "The catalog was used 20 times, and three of its eight replies at least once."
      && rowOf(ada, "top") === "The most used reply was Card A, 15 times, then Card B, four times."
      && rowOf(ada, "search") === "Three searches found nothing. The most asked about was “Where is my order”, five times.",
      "sp3a a person's sentences are over both their computers", [button(ada), rowOf(ada, "use"), rowOf(ada, "top"), rowOf(ada, "search")]);
    check(rowOf(ada, "path") === "After Card A, the next reply was most often Card C, six times."
      && rowOf(ada, "others") === "Others on the team used one reply that Ada Kwiatek did not." && /data-row="others"[\s\S]*?Card D[\s\S]*?7/.test(ada),
      "sp3b what they send next, and what the others use that they do not, a computer nobody is known for left out", [rowOf(ada, "path"), rowOf(ada, "others")]);
    check(same(rowKeys(ada), ["use", "top", "path", "others", "search"]) && !ada.includes("st-miss"), "sp3c who holds which revision and what nobody used are the team's alone", rowKeys(ada));
    check(reading(ada) === day("2026-09-01") + " to " + day("2026-09-30") + ", 2 computers, as of " + day("2026-09-30") && !/\d\d:\d\d/.test(JSON.stringify(P.S.stats.who))
      && said(whole).includes("as of " + momentWords("2026-09-30T13:47", false)), "sp3d how fresh a person's figures are is said by the day, and the minute is not in the answer; the team's says it", [reading(ada), P.S.stats.who.views.answers]);
    const jan = await pick(who.jan);
    check(reading(jan) === "Only " + day("2026-09-21") + " to " + day("2026-09-30") + ", as of " + day("2026-09-30") && jan.includes('class="sp-read one part"') && !jan.includes("st-miss"),
      "sp3e where only some of the days were counted, the reading says which", reading(jan));
    const ola = await pick(who.ola), zoe = await pick(who.zoe), ewa = await pick(who.ewa);
    check([ola, zoe, ewa].every((h) => said(h).includes("No figures for this catalog yet.") && !rowKeys(h).length && reading(h) === "") && button(ewa) === "Ewa Lis",
      "sp3f a person without figures has a page that says so, whether nothing was counted, the count has not begun or another catalog was counted", [said(ola), said(zoe), said(ewa)]);
    {
      const pl = loadPage({ api, uiLang: "pl" });
      const got = await wire(S.statsFor(one.dir, from(who.ada))), part = await wire(S.statsFor(one.dir, from(who.jan)));
      Object.assign(pl.page.S, { open, screen: "project", section: "stats", lang: "en", uiLang: "pl", stats: got });
      pl.page.paint();
      const h = pl.node("#main").innerHTML;
      pl.page.S.stats = part; pl.page.paint();
      const p = pl.node("#main").innerHTML;
      check(rowOf(h, "use") === "Z katalogu skorzystano 20 razy; co najmniej raz użyto 3 z jego 8 odpowiedzi."
        && rowOf(h, "path") === "Po odpowiedzi Card A najczęściej następowała odpowiedź Card C (6 razy)."
        && rowOf(h, "others") === "Inni w zespole korzystają z jednej odpowiedzi, z której Ada Kwiatek nie korzysta."
        && reading(h) === day("2026-09-01", true) + " do " + day("2026-09-30", true) + ", komputery: 2, stan z " + day("2026-09-30", true)
        && reading(p) === "Tylko od " + day("2026-09-21", true) + " do " + day("2026-09-30", true) + ", stan z " + day("2026-09-30", true),
        "sp3g the same in Polish", [rowOf(h, "use"), rowOf(h, "path"), rowOf(h, "others"), rowOf(h, "search"), reading(h), reading(p)]);
    }
    {
      /* The first person's answer lands after the second's was asked for. */
      const first = P.ACTS["stats-who-pick"](el({ "data-v": who.ada })), then = P.ACTS["stats-who-pick"](el({ "data-v": who.jan2 }));
      await Promise.all([first, then]); await P.flush();
      check(P.S.stats.who.person === who.jan2 && rowOf(html(), "use").includes("eight times"), "sp3h the figures on screen are the person's last asked for", P.S.stats.who.person);
    }

    {
      /* What the others use that a person does not is said only where every use of theirs is known. X's computers are x and x2, Y's is y. */
      const span = { from: "2026-09-01", to: "2026-09-30" }, base = { catalogId: "C", days: span, today: "2026-09-30", cards: ["a", "b", "c", "n", "u"].map((k) => ({ id: k })),
        editions: [{ edition: "2026-08-01", rev: 1, ids: ["a", "b", "c"] }, { edition: "2026-09-10", rev: 2, ids: ["a", "b", "c", "n"] }] };
      const row = (name, rev, cards, more, top) => Object.assign({ name, data: { period: span, sync: "2026-09-30 09:00", use: { id: "C", rev }, catalogs: [Object.assign({ id: "C", rev, since: "2026-09-01", cards: cards.map(([k, n]) => ({ id: k, n })), intents: [], misses: 0, langs: {} }, more)] } }, top);
      const x = row("x", 2, [["a", 3]]), y = row("y", 2, [["b", 4], ["c", 2], ["n", 1], ["u", 1]]), gone = { removed: true };
      const said = (rows, ids, more) => personOf(rows.filter((r) => !r.out), ids, ["y"], base, Object.assign({ rows }, more)).others.map((o) => o.id).join("");
      const got = { all: said([x, y], ["x"]), older: said([row("x", 1, [["a", 3]]), y], ["x"]), newer: said([row("x", 1, [["a", 3]]), row("x2", 2, [["c", 1]]), y], ["x", "x2"]),
        none: said([row("x", 0, [["a", 3]]), y], ["x"]), part: said([row("x", 2, [["a", 3]], { since: "2026-09-12" }), y], ["x"]), onePart: said([x, row("x2", 2, [["a", 1]], { since: "2026-09-12" }), y], ["x", "x2"]),
        unread: said([x, y], ["x", "x2"]), later: said([x, row("x2", 2, [], { since: "2026-10-01" }), y], ["x", "x2"]), away: said([x, { name: "x2", data: { period: span, sync: "2026-09-30 09:00", catalogs: [] } }, y], ["x", "x2"]),
        left: said([x, row("x", 2, [["a", 1]], {}, gone), y], ["x"]), old: said([x, row("old", 2, [["a", 1]], {}, gone), y], ["x"], { gone: ["old"] }), oldIdle: said([x, row("old", 2, [], {}, gone), y], ["x"], { gone: ["old"] }),
        oldBefore: said([x, Object.assign(row("old", 2, [["b", 1]], { since: "2026-07-01" }, gone), { out: true, data: { period: { from: "2026-07-01", to: "2026-07-30" }, sync: "2026-07-30 09:00", catalogs: [{ id: "C", rev: 1, since: "2026-07-01", cards: [{ id: "b", n: 1 }] }] } }), y], ["x"], { gone: ["old"] }),
        nobodys: said([x, row("old", 2, [["b", 9]], {}, gone), row("stray", 2, [["n", 1]]), y], ["x"]), lost: said([x, y], ["x"], { lost: true }) };
      check(same(got, { all: "bcn", older: "bc", newer: "bn", none: "", part: "", onePart: "", unread: "", later: "", away: "", left: "", old: "", oldIdle: "bcn", oldBefore: "bcn", nobodys: "c", lost: "" }),
        "sp3i what the others use that a person does not leaves out replies newer than any revision they hold and any used where nobody is known, and is not said at all where a computer of theirs is missing, new, or removed with something counted", got);
    }
    {
      /* A computer taken off the team, by whose it was: Ada's, another's, or nobody's known. */
      desks.old = pair(0x19);
      const file = "desks/" + desks.old.id + "/stats.estat", at = path.join(share, file);
      const case_ = async (cards, more, files) => { answer("old", "2026-09-20 09:00", cards); const bytes = fs.readFileSync(at);
        removed = { [desks.old.id]: Object.assign({ key: desks.old.key, at: Date.parse("2026-09-20T10:00:00Z"), epoch: 1, files: files || { [file]: crypto.createHash("sha256").update(bytes).digest("hex") } }, more) };
        return rowOf(await pick(who.ada), "others") !== ""; };
      const got = { hers: await case_([["f", 2]], { person: who.ada }), another: await case_([["d", 2]], { person: who.jan }), nobodys: await case_([["d", 2]], { stays: true }), elsewhere: await case_([["f", 2]], { stays: true }),
        unread: await case_([["f", 2]], { stays: true }, {}), unreadBefore: await case_([["f", 2]], { stays: true, at: Date.parse("2026-08-20T10:00:00Z") }, {}) };
      removed = null; fs.rmSync(path.dirname(at), { recursive: true, force: true });
      check(same(got, { hers: false, another: true, nobodys: false, elsewhere: true, unread: false, unreadBefore: true }), "sp3j the same through the reading of the team's folder, by what a removal keeps of whose the computer was", got);
    }

    /* ---- 4. THE WORKBOOK ---- */
    const sheets = (n) => { const wb = readWorkbook(fs.readFileSync(path.join(SCRATCH, "book-" + n + ".xlsx"))); return new Map(wb.sheets.map((s) => [s.name, sheetGrid(s)])); };
    await pick(who.ada);
    await P.ACTS["stats-export"](); await P.flush();
    const mine = sheets(1), replies = mine.get("Replies");
    check(books[0] === "Lamps, Ada Kwiatek, statistics 2026-09-01 to 2026-09-30.xlsx" && mine.size === 3 && !mine.has("People")
      && replies.find((r) => r[0] === "Card A").includes("15") && !replies.find((r) => r[0] === "Card D").includes("7"),
      "sp4a one person's file carries their name and holds their figures alone", [books[0], [...mine.keys()], replies]);
    await pick("");
    await P.ACTS["stats-export"](); await P.flush();
    const all = sheets(2), rows = (all.get("People") || []).map((r) => r.map((c) => String(c == null ? "" : c)).slice(0, 4));
    check(books[1] === "Lamps, statistics 2026-09-01 to 2026-09-30.xlsx" && all.size === 4 && same(rows, [["Name", "Uses", "Replies used", "Searches without result"], ["Ada Kwiatek", "20", "3", "3"],
      ["Jan Nowak (jan@lamps.example)", "8", "2", "0"], ["Jan Nowak (jan.nowak@lamps.example)", "2", "1", "0"], ["Ewa Lis"], ["Ola Sowa"], ["Zoe Zając"]].map((r) => r.concat(["", "", "", ""]).slice(0, (rows[0] || []).length || 4))),
      "sp4b the whole team's gains the sheet People, those without figures with none", [books[1], [...all.keys()], rows]);

    /* ---- 5. THE WAY IN FROM THE TEAM PAGE, whose button tests/team-page.mjs tp36 holds ---- */
    P.S.screen = "projects"; P.S.section = "cards";
    await P.ACTS["stats-who-see"](el({ "data-dir": one.dir, "data-v": who.ada })); await P.flush();
    await P.statsLoad();
    check(P.S.screen === "project" && P.S.section === "stats" && button(html()) === "Ada Kwiatek" && asked[asked.length - 1] === who.ada,
      "sp5a it opens that catalog at Statistics with that person chosen", [P.S.screen, P.S.section, button(html())]);

    /* ---- 6. WHERE THE ORGANISATION DOES NOT SHOW THEM ---- */
    shown = false;
    const off = await pick(who.ada), bare = whole.replace(/<button class="btn st-who"[\s\S]*?<\/button>/, "");
    check(off === bare && !P.S.stats.people && !P.S.stats.who, "sp6a the page is the team's with no button beside the title, and no more differs: a person asked for is not shown",
      [off.length, bare.length, Object.keys(P.S.stats).filter((k) => /people|who/.test(k))]);
    await P.ACTS["stats-export"](); await P.flush();
    const said3 = [...sheets(3).keys()], gone = path.join(SCRATCH, "gone.xlsx");
    const refused = await api.statsExport(one.dir, gone, "{}", who.ada);
    check(said3.length === 3 && !said3.includes("People") && refused.error === "This person's figures are no longer available here, so nothing was exported." && !fs.existsSync(gone),
      "sp6b the workbook has no sheet of people, and a person's is refused and not written", [said3, refused]);

    /* ---- 7. THE CHOICE TURNED WHILE THE PAGE IS OPEN ---- */
    {
      const turn = async (on) => { shown = on; api.licence = async () => ({ error: null, by: "signin", status: "licence", statsPeople: on }); const n = asked.length; await P.licenceChanged(); await landed; await P.flush(); return asked.length - n; };
      const seats = () => P.S.desks.seats.statsPeople;
      P.S.desks = { folder: null, seats: { statsPeople: false } };
      const on = await turn(true), opened = [button(html()), seats(), await turn(true)];
      await pick(who.ada); P.ACTS["stats-who"]();
      const was = [button(html()), P.S.whoMenu], reads = await turn(false), h = html();
      check(same(was, ["Ada Kwiatek", true]) && reads === 1 && asked[asked.length - 1] === "" && h === bare && !P.S.whoMenu && !P.S.stats.people && !P.S.stats.who && seats() === false,
        "sp7a the choice turned to the whole team only takes the person, the list and the button off the open page at once", [was, reads, h.length, bare.length, P.S.whoMenu, seats()]);
      check(on === 1 && same(opened, ["Whole team", true, 0]), "sp7b turned the other way, the button comes without a restart, and a check that says the same reads nothing", [on, opened]);
      /* An answer asked for before the turn lands after it, on another page. */
      shown = true;
      const before = P.statsLoad();
      P.S.section = "cards";
      await turn(false); await before; await P.flush();
      check(!P.S.stats.people && !P.S.stats.who, "sp7c an answer asked for before the turn brings nobody back", Object.keys(P.S.stats));
    }
  } catch (e) {
    check(false, "the legs stopped after " + asserted + " checks: " + (e && e.stack || e));
  }

  if (!argv.includes("--keep")) dropScratch(SCRATCH, "stats-person");
  const alone = !!process.env.STATS_PERSON_LEG, want = EXPECTED + (alone ? 0 : PLANTS.length + 1);
  if (!alone) copyPlants({ root: ROOT, self: fileURLToPath(import.meta.url), label: "stats-person", onlyVar: "STATS_PERSON_LEG", plants: PLANTS, check: (ok, line) => check(ok, line),
    skip: (line) => { skipped++; process.stdout.write("  skip " + line + "\n"); } });
  const ok = failed === 0 && asserted + skipped === want;
  console.log("RESULT: " + (ok ? "ok" : "FAIL") + " checks=" + asserted + " skipped=" + skipped + " failed=" + failed + " expected=" + want);
  process.exit(ok ? 0 : 1);
}

main(process.argv.slice(2)).catch((e) => { console.error(e && e.stack || e); process.exit(2); });
