/* THE FIGURES ON THE SCREEN ARE THE FIGURES OF THE COMMAND LINE.
 *
 *     node tests/stats-screen.mjs [--keep]
 *
 * `node tools/stats-read.mjs <project> --key <file>` prints a header, one row per desk, the team's figures and the views;
 * the Statistics page says the same figures out of the same statsFor, in sentences with bars beside them. This reads both
 * and compares them: uses, the computers that answered and how fresh, who is missing, and for a published catalog the
 * replies used, not judged and the revisions held. The page shows no row of its own per computer.
 *
 * THE ANSWERS ARE LIVE, AS A DESK WRITES THEM (board 891). Each roster desk's answer is
 * desks/<branch id>/stats.estat, signed inside by the desk's own key and sealed to the lead's box;
 * the window and the command line are both given one passphrase key file, the window by
 * STUDIO_SIGNING_KEY and the command line by --key, each with STUDIO_KEY_PASSPHRASE, so both open
 * the same answers with the same box. Every desk key comes from a fixed seed, its branch id the one
 * the key makes, and one answer is the engine's own counters at the pin (tests/desk-emitter.mjs),
 * signed and sealed as the engine's writeStatsAnswer does. Two answers sum into the team's figures,
 * so the team's figures are a sum rather than one desk's numbers reprinted, and a third roster desk
 * with nothing new is listed as missing and counted nowhere.
 *
 * A SIGNED ANSWER INSIDE FORMAT 1 WITH A KEY NOBODY RULED IS COUNTED, the key left out of the
 * verdict (updates 4, 2026-11-01). The page counts the desk, names the key nowhere, and
 * the command line exits 0. An answer in a format other than 1 is still refused: the page
 * lists its person as missing, and the command line exits 1.
 *
 * SECTION 5 makes the same two-door claim over a SECOND project in the same window, published twice, a fortnight
 * apart, with four live answers on its share; each figure is also computed a second time here, from the draft, the
 * archive and the answers this leg wrote, by arithmetic written out in the leg rather than borrowed from the module.
 *
 * The request the desks were once asked with (etiuda-request.ereq, Ask desks) is gone from the app
 * since board 891, and its legs with it; tests/stats-live-studio.mjs 891si holds that it stays gone.
 */
import { ON_RELAY, EMPTY_RING } from "./relay-team.mjs";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { openStudio } from "./shell-door.mjs";
import { windowWall } from "./window-wall.mjs";
import * as Engine from "../src/engine.mjs";
import { importCsv } from "../src/import.mjs";
import { json, PROJECT_FILE, DRAFT_FILE, publishFull, ARCHIVE,
         CATALOG_IN_ARCHIVE } from "../src/publish.mjs";
import { makeKeyFile, readKeyFile, unlockKey } from "../src/sign.mjs";
import { writeSpan } from "../src/stats.mjs";
import { newTeam, withChannel, withDesk, writeTeam } from "../src/team.mjs";
import { jsonText } from "../src/plain-json.mjs";
import { emitter, answerFrom } from "./desk-emitter.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { asSent } from "./stats-answer.mjs";
import { pressWhen, settleOn } from "./press.mjs";
import { momentWords } from "./date-words.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "stats-screen");
const KEY_AT = path.join(SCRATCH, "lead-key.json");
const PASS = "Quillet morrow brandle for the two doors";

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

/* ---- THE TEAM AND ITS DESKS ----------------------------------------------------------------- */

/* A desk's key from a fixed seed, and the branch id that key makes (the engine's branchIdOf). */
const PKCS8_ED25519 = Buffer.from("302e020100300506032b657004220420", "hex");
function deskPair(fill) {
  const priv = crypto.createPrivateKey({ key: Buffer.concat([PKCS8_ED25519, Buffer.alloc(32, fill)]),
    format: "der", type: "pkcs8" });
  const key = crypto.createPublicKey(priv).export({ type: "spki", format: "der" }).subarray(-32)
    .toString("hex");
  return { id: "k-" + crypto.createHash("sha256").update(Buffer.from(key, "hex")).digest("hex")
    .slice(0, 16), key, priv };
}

/* The team this Studio leads on a share: `desks` is [pair, roster name], written under the lead's
   key, which mints the lead's box into the key file the first time and keeps it after. */
async function teamOn(share, catalog, desks, lead) {
  let team = withChannel(newTeam({ catalogs: [catalog], lead: { keyId: lead.keyId, public: lead.public } }), ON_RELAY, EMPTY_RING);
  for (const [p, label] of desks)
    team = withDesk(team, { id: p.id, key: p.key, box: crypto.randomBytes(32).toString("hex") }, label);
  return (await writeTeam(share, team, { key: KEY_AT, passphrase: PASS })).team;
}

/* One answer as the engine's writeStatsAnswer leaves it: the desk's signature inside, the whole
   sealed to the lead's box, in the desk's own folder. What the desk sent is returned, so the
   arithmetic below reads the answers and not the module that opened them. */
/* Every answer this leg writes is signed here, whatever obj carries: 3a's and 3d's answers are signed ones. */
function seal(share, team, pair, obj) {
  const inner = Object.assign({}, asSent(obj), { sig: { alg: "Ed25519", keyId: pair.id } });
  inner.sig.value = crypto.sign(null, Engine.statsRules().statsAnswerSignedBytes(inner), pair.priv)
    .toString("hex");
  const env = Engine.statsRules().sealStatsLead(team.lead.box, team.id, team.lead.keyId, pair.id,
    JSON.stringify(inner));
  const dir = path.join(share, "desks", pair.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "stats.estat"), jsonText(env));
  return obj;
}

/* The project the section is read from: a generated pile imported into a draft, with the share
   as the folder it publishes to. It is never published here: the desks' table is about what the
   desks sent, and an edition would add nothing to it. */
async function plant(root, share) {
  const pile = pilePath();
  const made = spawnSync(process.execPath, ["tools/fixtures/generate.mjs", "--seed", "71",
    "--rows", "17", "--out", pile], { cwd: ROOT, encoding: "utf8" });
  if (made.status !== 0) throw new Error("the generator refused: " + (made.stderr || made.stdout));
  const dir = path.join(root, "share-desk");
  fs.mkdirSync(dir, { recursive: true });
  const cat = await importCsv({ file: path.join(pile, "macros.csv"), id: "share-catalog",
    name: "Shared catalog" });
  fs.writeFileSync(path.join(dir, DRAFT_FILE), json(cat.catalog), "utf8");
  fs.writeFileSync(path.join(dir, PROJECT_FILE), json({ id: cat.catalog.id,
    name: "Shared catalog", rev: 0, edition: "", draft: DRAFT_FILE, folder: share }), "utf8");
  return dir;
}

/* THE DESKS OF THE FIRST SHARE. Tallow's answer is written by hand; Wicker's is the engine's own
   counters, counting by day; Ember is on the roster with nothing new; Cinder is on the roster and
   has no folder until section 3, which first counts a signed answer of its own and then refuses
   a format this Studio does not read. The two answers sum to
   3 + 1 + the engine's copies, and to 5 misses, which are the numbers the team's table is held to. */
const TALLOW = deskPair(0x51), WICKER = deskPair(0x52), EMBER = deskPair(0x53), CINDER = deskPair(0x54);
async function answerShare(share, lead) {
  const team = await teamOn(share, "share-catalog",
    [[TALLOW, "Tallow lamp"], [WICKER, "Wicker lamp"], [EMBER, "Ember lamp"], [CINDER, "Cinder lamp"]], lead);
  const byDay = await emitter("by-day");
  const tallow = seal(share, team, TALLOW, {
    format: 1, kind: "etiuda-statistics", desk: "dtest-tallow", engine: "2.0.0-dev",
    period: { from: "2026-09-01", to: "2026-09-17" }, sync: "2026-09-17 13:00",
    cards: [{ id: "c-plant-one", n: 3, at: "2026-09-17" }, { id: "c-plant-two", n: 1 }],
    intents: [{ id: "i-plant-one", n: 2 }], misses: 5, langs: { en: 4, pl: 2 },
    catalog: { id: "share-catalog", rev: 1 }, hash: "djb2:0",
  });
  const wicker = seal(share, team, WICKER, answerFrom(byDay, { desk: "dtest-wicker",
    period: { from: "2026-09-01", to: "2026-09-17" }, catalog: { id: "share-catalog", rev: 1 },
    sync: "2026-09-16 08:00", uses: [["c-plant-one", "2026-09-10"], ["c-plant-three", "2026-09-12"]] }));
  fs.mkdirSync(path.join(share, "desks", EMBER.id), { recursive: true });
  return { team, tallow, wicker, byDay };
}

/* THE PROJECT THE FOUR VIEWS ARE READ FROM, and it is a second one because the first is about the
   desks' table and this one about the archive. It is published TWICE, a fortnight apart, and the
   second edition carries one card the first did not, so the fixture holds a card older than the
   window the desks declare and a card younger than it at the same time. The team is written after
   both publishes, as a lead's would be, so neither edition is sealed.

   THE ANSWERS ARE SHAPED FOR THE THREE FAILURES. `d-alpha` uses two cards and carries the newest
   revision; `d-beta` uses one of those two and is an edition behind; `d-gamma` carries no catalog
   at all, which is what a desk with nothing loaded honestly answers and must not be counted as one
   edition behind, nor counted in any figure. Between the other three, most cards are used by none. `d-delta` is the fourth,
   and the engine's own counters make it: it counts by day and began on the 12th, a week into the
   period, so the screen must say its count is partial. */
async function plantViews(root, share, pile, lead) {
  const dir = path.join(root, "views-desk");
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(share, { recursive: true });
  const cat = await importCsv({ file: path.join(pile, "macros.csv"), id: "views-catalog",
    name: "Views catalog" });
  const all = cat.catalog;
  const first = JSON.parse(json(all));
  first.cards = first.cards.slice(0, all.cards.length - 1);
  fs.writeFileSync(path.join(dir, DRAFT_FILE), json(first), "utf8");
  fs.writeFileSync(path.join(dir, PROJECT_FILE), json({ id: all.id, name: "Views catalog",
    rev: 0, edition: "", draft: DRAFT_FILE, folder: share }), "utf8");
  const one = await publishFull({ project: dir, folder: share,
    now: new Date("2026-09-01T10:00:00Z") });
  fs.writeFileSync(path.join(dir, DRAFT_FILE), json(all), "utf8");
  const two = await publishFull({ project: dir, folder: share,
    now: new Date("2026-09-20T10:00:00Z") });
  const ids = all.cards.map(c => String(c.id));
  const A = deskPair(0x61), B = deskPair(0x62), G = deskPair(0x63), D = deskPair(0x64);
  const team = await teamOn(share, all.id,
    [[A, "Alder lamp"], [B, "Birch lamp"], [G, "Gorse lamp"], [D, "Damson lamp"]], lead);
  const put = (pair, desk, cards, catalog) => seal(share, team, pair, Object.assign({
    format: 1, kind: "etiuda-statistics", desk, engine: "2.0.0-dev",
    period: { from: "2026-09-05", to: "2026-09-19" }, sync: "2026-09-19 08:30",
    cards, intents: [], misses: 3, langs: { en: 2, pl: 1 },
  }, catalog ? { catalog } : {}));
  const answers = [
    put(A, "d-alpha", [{ id: ids[0], n: 4, at: "2026-09-18" }, { id: ids[1], n: 1 }],
      { id: all.id, rev: two.rev }),
    put(B, "d-beta", [{ id: ids[0], n: 2, at: "2026-09-10" }], { id: all.id, rev: one.rev }),
    put(G, "d-gamma", [], null),
    seal(share, team, D, answerFrom(await emitter("by-day"), { desk: "d-delta",
      period: { from: "2026-09-05", to: "2026-09-19" }, catalog: { id: all.id, rev: two.rev },
      uses: [[ids[2], "2026-09-12"]] })),
  ];
  return { dir, share, ids, first, all, one, two, answers, desks: 4, misses: 9 };
}

function pilePath() { return path.join(SCRATCH, "pile"); }

function readCli(project) {
  const env = Object.assign({}, process.env, { STUDIO_KEY_PASSPHRASE: PASS });
  return spawnSync(process.execPath, ["tools/stats-read.mjs", project, "--key", KEY_AT],
    { cwd: ROOT, encoding: "utf8", env });
}

/* THE COMMAND LINE'S OUTPUT IN BLOCKS, split on the blank line the tool puts between them. The
   first block is the desks' table, the next six are the team's figures and the views, each opening
   with its own title line, and the last names the roster desks with nothing new. Read here rather
   than in src/stats.mjs on purpose: a gate that imported the module's own splitter would agree with
   it however wrong the printing was. */
function cliBlocks(stdout) {
  const lines = String(stdout || "").split("\n");
  if (lines.length && lines[lines.length - 1] === "") lines.pop();
  const out = [[]];
  lines.forEach(l => { if (l === "") out.push([]); else out[out.length - 1].push(l); });
  return out;
}

/* COUNTS:PREDICATES
   Members that must be there, in order where the order is the claim.
   One more member still passes. A missing member is named. A floor stays
   where a scanner that saw nothing would otherwise pass. */
function missingMembers(seen, required, ordered) {
  const have = (seen || []).map(s => String(s));
  if (!ordered) return required.filter(name => have.indexOf(String(name)) < 0);
  let from = 0;
  const missing = [];
  for (const name of required) {
    const at = have.indexOf(String(name), from);
    if (at < 0) missing.push(name);
    else from = at + 1;
  }
  return missing;
}

const STAT_BLOCKS = ["all desks", "answers", "most used", "nobody used", "coverage", "adoption",
  "no new figures"];
function statBlocksHeld(titled) {
  const missing = missingMembers(Object.keys(titled || {}), STAT_BLOCKS, false);
  return { ok: missing.length === 0, missing };
}
/* COUNTS:END */

async function main(argv) {
  windowWall("tests/stats-screen.mjs"); /* the wall first: before any scratch, plant or licence */
  const keep = argv.indexOf("--keep") >= 0;
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });
  const projects = path.join(SCRATCH, "projects");
  const share = path.join(SCRATCH, "share");
  fs.mkdirSync(share, { recursive: true });
  const lead = await makeKeyFile({ passphrase: PASS });
  fs.writeFileSync(KEY_AT, JSON.stringify(lead, null, 1) + "\n");
  const dir = await plant(projects, share);
  /* BEFORE THE WINDOW OPENS, because the project list is read at boot: a folder created after
     the window is up has no row to press. */
  const share2 = path.join(SCRATCH, "share-views");
  const V = await plantViews(projects, share2, pilePath(), lead);
  const S1 = await answerShare(share, lead);
  /* THE COUNTING PERIOD IS THE ANSWERS' OWN. Unpinned, the first read writes the rolling thirty days
     to today, and statsFor leaves out every answer whose declared period is another: both doors then
     agree on a team of nought and nothing here is tested. */
  const opened = unlockKey(readKeyFile(KEY_AT), PASS);
  writeSpan(share, "range-2026-09-01-2026-09-17", opened);
  writeSpan(share2, "range-2026-09-05-2026-09-19", opened);

  check(/^[0-9a-f]{64}$/.test(String(S1.team.lead.box || "")) && !!S1.wicker.since
        && S1.wicker.cards.length === 2,
    "0a the team on the share names the lead's box, and one answer is the engine's own counters at "
    + S1.byDay.commit + ", counting by day from " + S1.wicker.since);

  const cli = readCli(dir);
  /* THE TRAILING TABS ARE PART OF THE LINE. A row whose last columns are empty ends in tabs,
     and trimming the whole of stdout takes them off the last line only - which made the screen
     and the tool differ in this test and nowhere else. Only the final newline comes off, which
     is cliBlocks's own rule. THE DESKS' TABLE IS THE FIRST BLOCK AND NOT THE WHOLE OF STDOUT. */
  const cliLines = cliBlocks(cli.stdout)[0];
  check(cli.status === 0 && cliLines.length === 3,
    "1a node tools/stats-read.mjs prints a header and the two desks that answered: exit " + cli.status
    + ", " + cliLines.length + " line(s)"
    + (cli.status === 0 ? "" : ": " + String(cli.stderr).trim()));

  const studio = await openStudio("tests/stats-screen.mjs", { words: true,
    projects, userDataDir: path.join(SCRATCH, "ud"),
    env: { STUDIO_SIGNING_KEY: KEY_AT, STUDIO_KEY_PASSPHRASE: PASS },
  });

  try {
    const page = studio.page;
    const press = async (sel, ms) => {
      await pressWhen(page, sel, { who: "tests/stats-screen.mjs" });
      await sleep(ms || 400);
    };
    /* What the page says: each row's sentence and figure by its key, the counting period's reading, what is missing. */
    const read = () => page.evaluate(() => {
      const flat = (e) => (e ? e.textContent.replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim() : "");
      const main = document.querySelector("#main");
      const rows = {};
      main.querySelectorAll(".sm-row[data-row]").forEach((r) => {
        rows[r.getAttribute("data-row")] = { s: flat(r.querySelector(".sm-s")),
          key: Array.from(r.querySelectorAll(".st-key span")).map(flat),
          bars: Array.from(r.querySelectorAll(".st-bars .r")).map((b) => [flat(b.querySelector(".tt")), flat(b.querySelector(".v"))]) };
      });
      return { rows, table: !!main.querySelector("table"), views: !!main.querySelector('[data-act="stats-view"]'),
        reading: flat(main.querySelector(".sp-read")), text: flat(main), sw: main.scrollWidth, cw: main.clientWidth,
        missing: Array.from(main.querySelectorAll(".st-miss li")).map((li) => Array.from(li.children).map(flat)),
        num: flat(document.querySelector('#rail a[data-v="stats"] .num')) };
    });
    const openStats = async () => {
      await press('[data-act="section"][data-v="stats"]', 1200);
      await settleOn(page, 'document.querySelectorAll("#main .sm-row[data-row]").length > 0', { bound: 30000 });
    };
    const again = async () => { await press('[data-act="section"][data-v="archive"]', 700); await openStats(); };
    /* A count as an English sentence says it. */
    const spelt = (n) => (n >= 1 && n <= 10 ? ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"][n - 1]
      : new Intl.NumberFormat("en-GB").format(n));
    const usedOf = (got) => ((got.rows.use || {}).s || "").toLowerCase();
    const reading = (n, sync) => ", " + n + " computer" + (n === 1 ? "" : "s") + ", as of " + momentWords(sync.replace(" ", "T"), false);
    const cliUses = (out) => Number(((cliBlocks(out).find(b => /^all desks: /.test(b[0])) || [])[2] || "").split("\t")[0]);

    /* The Overview lists a catalog only once it has been opened, so the planted one is opened from the Library. */
    await press('#rail [data-act="home"][data-v="library"]', 400);
    await pressWhen(page, '[data-act="open"]', { who: "tests/stats-screen.mjs", attr: ["data-dir", dir] });
    await settleOn(page, 'Array.from(document.querySelectorAll("#rail a")).some(a => /^Statistics/.test(a.textContent))', { bound: 30000 });
    const rail = await page.evaluate(() =>
      Array.from(document.querySelectorAll("#rail a")).map(a => a.textContent));
    check(rail.some(r => /^Statistics/.test(r)),
      "2a the rail carries the section: " + JSON.stringify(rail));

    await openStats();
    const screen = await read();
    const sent = [S1.tallow, S1.wicker];
    const uses = sent.reduce((n, d) => n + (d.cards || []).reduce((m, c) => m + (c.n | 0), 0), 0);
    check(!screen.table && !screen.views && uses > 4 && cliUses(cli.stdout) === uses
          && usedOf(screen).indexOf("the catalog was used " + spelt(uses) + " times") === 0 && screen.num === "",
      "2b the page is one page with no table of answers and no choice of view, and its uses are the command line's: "
      + uses + " sent, " + cliUses(cli.stdout) + " printed, " + JSON.stringify(usedOf(screen)));
    const newest = sent.map(d => String(d.sync)).sort().pop();
    check(screen.reading.indexOf(reading(2, newest)) > 0,
      "2e the counting period says how many computers answered and the newest time among them: " + JSON.stringify(screen.reading));

    /* A ROSTER DESK WITH NOTHING NEW IS NAMED ON BOTH DOORS. */
    const cliQuiet = cliBlocks(cli.stdout).find(b => /^no new figures: /.test(b[0])) || [];
    /* Wicker sent the day before the period ended: counted, and listed for the part it covers. */
    check(screen.missing.map(r => r[0]).join() === "Wicker lamp,Cinder lamp,Ember lamp"
          && /^Counted for part of the period, .+ to 16 Sep\.$/.test(screen.missing[0][1])
          && cliQuiet.join("\n") === "no new figures: 2\nCinder lamp\nEmber lamp",
      "2h the desk counted for part of the period is listed with its days, and the two roster desks with no answer are listed"
      + " and named by the command line: " + JSON.stringify(screen.missing) + ", " + JSON.stringify(cliQuiet));

    /* ---- 3. A SIGNED EXTRA KEY IS COUNTED; ANOTHER FORMAT IS REFUSED ---------------------- */

    /* Cinder is on the roster, signs its own answer and seals it to the box, so it opens and is
       genuine. A key nobody ruled, inside format 1, is left out of the verdict (updates 4,
       2026-11-01; tests/stats-read.mjs 1c): the desk is counted, the key is on no line, and the
       command line exits 0. */
    seal(share, S1.team, CINDER, Object.assign({}, S1.tallow, {
      desk: "dtest-cinder", agent: "a name a desk may not send" }));
    await again();
    await settleOn(page, 'document.querySelector("#main .sp-read").textContent.indexOf("3") >= 0', { bound: 30000 });
    const after = await read();
    const cliNow = readCli(dir);
    check(after.reading.indexOf(reading(3, newest)) > 0 && after.missing.map(r => r[0]).join() === "Wicker lamp,Ember lamp"
          && !/agent/.test(after.text),
      "3a a signed answer with an extra key is counted, and the page does not name that key: " + JSON.stringify([after.reading, after.missing]));
    check(cliNow.status === 0 && usedOf(after).indexOf("the catalog was used " + spelt(cliUses(cliNow.stdout)) + " times") === 0
          && after.sw <= after.cw,
      "3b and the uses are the command line's, the page not pushed sideways (" + after.sw + " in " + after.cw + "), exit " + cliNow.status);
    check(cliNow.status === 0 && /dtest-cinder/.test(cliNow.stdout)
          && !/agent/.test(String(cliNow.stdout) + String(cliNow.stderr)),
      "3c the command line counts the same project, exit " + cliNow.status + ": "
      + String(cliNow.stderr || cliNow.stdout || "").trim().replace(/\s+/g, " ").slice(0, 160));

    /* A FORMAT OTHER THAN 1 IS STILL REFUSED (tests/stats-live-studio.mjs u4b). The same desk,
       overwritten: the page lists the person as missing and the command line exits 1. */
    seal(share, S1.team, CINDER, Object.assign({}, S1.tallow, {
      desk: "dtest-cinder", format: 2 }));
    await again();
    await settleOn(page, 'document.querySelector("#main").textContent.indexOf("does not read") >= 0', { bound: 30000 });
    const fmt = await read();
    check(JSON.stringify(fmt.missing.map(r => r[0])) === JSON.stringify(["Wicker lamp", "Ember lamp", "Cinder lamp"])
          && JSON.stringify(fmt.missing.slice(1)) === JSON.stringify([["Ember lamp", "No figures yet."],
            ["Cinder lamp", "Contains figures this Studio does not read."]]),
      "3d the page lists the person whose file it does not read: " + JSON.stringify(fmt.missing));
    check(fmt.reading.indexOf(reading(2, newest)) > 0 && usedOf(fmt) === usedOf(screen) && fmt.sw <= fmt.cw,
      "3e and it is not counted, the figures as they were: " + JSON.stringify([fmt.reading, usedOf(fmt)]));
    const cliFmt = readCli(dir);
    check(cliFmt.status === 1 && String(cliFmt.stderr).indexOf(CINDER.id) >= 0
          && String(cliFmt.stderr).indexOf("(format 2)") >= 0,
      "3g the command line refuses the format, exit " + cliFmt.status + ": "
      + String(cliFmt.stderr || "").trim().replace(/\s+/g, " ").slice(0, 160));

    /* ---- 5. THE FIGURES OF A PUBLISHED CATALOG ----------------------------------------------
     *
     * The second project, four answers, two editions, opened from the project list.
     */
    await press('[data-act="to-projects"]', 900);
    await pressWhen(page, '[data-act="open"]', { who: "tests/stats-screen.mjs", attr: ["data-dir", V.dir] });
    await sleep(700);
    await openStats();

    const cli2 = readCli(V.dir);
    const blocks = cliBlocks(cli2.stdout);
    const titled = {};
    blocks.slice(1).forEach(b => { titled[String(b[0]).split(":")[0].split(" after")[0]] = b; });
    const blocks5 = statBlocksHeld(titled);
    check(cli2.status === 0 && blocks5.ok,
      "5a the command line prints the desks' table, the team's, the views and the desks with nothing"
      + " new over this project and its share"
      + (blocks5.missing.length ? ", missing " + blocks5.missing.join(", ") : "")
      + ": exit " + cli2.status + ", " + blocks.length + " block(s), "
      + JSON.stringify(blocks.slice(1).map(b => b[0]))
      + (cli2.status === 0 ? "" : ": " + String(cli2.stderr).trim()));

    const seen = await read();
    const cliRow = {};
    ["coverage", "adoption"].forEach(k => (titled[k] || []).slice(1).forEach(l => {
      const at = l.indexOf("\t");
      cliRow[l.slice(0, at)] = l.slice(at + 1);
    }));
    /* The key leaves out a part of nothing. */
    const keyOf = (row, word) => (((seen.rows[row] || {}).key || []).find(t => t.indexOf(word + " ") === 0) || word + " 0").slice(word.length + 1);

    /* ---- THE SAME FIGURES, COMPUTED HERE ---------------------------------------------------
     *
     * From the answers and not from the module: the answers are the ones this leg sealed, the
     * cards are read off the draft. A second call into viewsOf would agree with it however wrong it was.
     */
    const estats = V.answers;
    const draft = JSON.parse(fs.readFileSync(path.join(V.dir, DRAFT_FILE), "utf8"));
    const eds = fs.readdirSync(path.join(V.dir, ARCHIVE)).sort();
    const newestRev = +JSON.parse(fs.readFileSync(path.join(V.dir, ARCHIVE, eds[eds.length - 1], CATALOG_IN_ARCHIVE), "utf8")).rev || 0;
    /* A USE COUNTS FOR THE PERIOD ONLY WHERE THE ANSWER PLACES IT THERE: every card of an answer
       carrying `since`, and a card of a lifetime answer whose last copy `at` is inside its
       period. Only an answer of this catalog is counted over it. */
    const mine = estats.filter(d => d.catalog && d.catalog.id === draft.id);
    const placed = new Set();
    mine.forEach(d => (d.cards || []).forEach(c => {
      if ((c.n | 0) > 0 && (d.since || (c.at && c.at >= d.period.from && c.at <= d.period.to))) placed.add(c.id);
    }));
    const all = (draft.cards || []).length;
    const mineUsed = (draft.cards || []).filter(c => placed.has(c.id)).length;
    /* Unused is a card of the first edition, out before the period, that no counted answer places a use of, nor may
       have: a lifetime copy with no day cannot be placed. */
    const unplaced = new Set();
    mine.forEach(d => (d.cards || []).forEach(c => {
      if ((c.n | 0) > 0 && !d.since && (!c.at || c.at > d.period.to)) unplaced.add(c.id);
    }));
    const unused = V.first.cards.filter(c => !placed.has(c.id) && !unplaced.has(c.id)).length;
    check(mine.length === 3 && keyOf("use", "Used") === String(mineUsed) && keyOf("use", "Not used") === String(unused)
          && keyOf("use", "Too little data") === String(all - mineUsed - unused)
          && ((seen.rows.rot || {}).s || "").indexOf("none of the three computers counted") >= 0
          && cliRow.used === String(mineUsed) && cliRow.rotting === String(unused)
          && cliRow["not judged"] === String(all - mineUsed - unused),
      "5c the replies in parts are the command line's and this leg's own count: " + all + " replies, " + mineUsed
      + " used and " + unused + " used by none of the computers counted: " + JSON.stringify((seen.rows.use || {}).key));
    const on = mine.filter(d => (+d.catalog.rev || 0) === newestRev).length, behind = mine.length - on;
    const other = estats.length - mine.length;
    check(keyOf("edition", "Newest") === String(on) && keyOf("edition", "Older") === String(behind)
          && keyOf("edition", "Another catalog or none") === String(other)
          && cliRow["on the newest"] === String(on) && cliRow["on another catalog"] === String(other),
      "5e adoption of rev " + newestRev + " over " + estats.length + " answers: " + on + " on it, " + behind
      + " behind, " + other + " on another catalog: " + JSON.stringify((seen.rows.edition || {}).key));
    /* Only answers counted by day rank the replies, and one ranked reply is no ranking. */
    const ranked = new Set();
    mine.filter(d => d.since).forEach(d => (d.cards || []).forEach(c => { if ((c.n | 0) > 0) ranked.add(c.id); }));
    check(ranked.size === 1 && !seen.rows.top && seen.reading.indexOf(reading(3, mine.map(d => String(d.sync)).sort().pop())) > 0 && seen.sw <= seen.cw,
      "5k one ranked reply draws no ranking, the three computers counted are said, and the page is not pushed sideways: "
      + JSON.stringify([ranked.size, seen.reading, seen.sw, seen.cw]));
  } finally {
    await studio.shut();
  }
  await sleep(400);

  if (!keep) dropScratch(SCRATCH, "stats-screen");
  process.stdout.write("stats-screen  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write("stats-screen  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
