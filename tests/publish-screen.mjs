/* PUBLISHING FROM THE SCREEN IS PUBLISHING FROM THE COMMAND LINE. Course node 10, leg two.
 *
 *     node tests/publish-screen.mjs [--keep]
 *
 * THE CLAIM IS BYTE FOR BYTE AND IT IS TESTED THAT WAY. Two identical copies of one project are
 * published, one by pressing Publish in the window and one by `node tools/publish.mjs`, and the
 * catalog, the archived copy, the release notes and the report must come out with the same
 * sha256 on both sides. Anything less than bytes would pass with the screen quietly stamping a
 * different edition, writing a different indent, or counting by a rule of its own - and a desk
 * checks a catalog's hash, so a Studio whose two doors disagree is a Studio that ships files
 * some desks refuse.
 *
 * THE SECOND HALF IS THE REFUSAL. A catalog the pinned lint calls broken must not publish from
 * the screen either, and the window must ask for the reason that will be kept in the archive before
 * it will. That the button does nothing while the box is empty is asserted by pressing it and
 * then looking at the disk, not by reading the button's own state.
 *
 * AND THE THING THAT IS NOT A REFUSAL. A draft awaiting a second language publishes (board 510):
 * the window counts what it is waiting for, asks for nothing, and the press
 * writes the file. It is asserted on the screen because the window is where the ruling changed
 * what a person sees - the module's own half is tests/publish.mjs 1h and 1i.
 *
 * THE REQUEST FOR STATISTICS IS NOT IN THIS WINDOW SINCE BOARD 560. The row
 * that asked the desks moved to the Statistics screen then, and left the app with board 891, when
 * live statistics replaced the request. What this file keeps of it is one assertion that the window
 * kept nothing: a move tested only where it landed passes just as well with the control standing
 * in both places.
 *
 * WHY TWO COPIES AND NOT TWO PUBLISHES OF ONE. The second publish of one project is a different
 * revision by design and would rightly differ; tests/publish.mjs settles determinism the same
 * way and for the same reason.
 */
/* The windows are seated by the door and take no STUDIO_ variable from this process (tests/shell-door.mjs studioEnv). The seat is
 * not written into what 3c compares. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { openStudio } from "./shell-door.mjs";
import { windowWall } from "./window-wall.mjs";
import * as Engine from "../src/engine.mjs";
import { importCsv } from "../src/import.mjs";
import { json, PROJECT_FILE, DRAFT_FILE, ARCHIVE, CATALOG_IN_ARCHIVE,
         RELEASE_IN_ARCHIVE, NOTES_IN_ARCHIVE, REPORT_IN_ARCHIVE } from "../src/publish.mjs";
import { makeKeyFile } from "../src/sign.mjs";
import { teamsFile, chooseSealed } from "../src/team-store.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { dayWords } from "./date-words.mjs";
import { pressWhen, settleOn } from "./press.mjs";
import { onTeamRecord } from "./plain-publish.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "publish-screen");
const NOTES = "Krenesk ondrave: plasule zubynt mirqondo.";
const NOTES_PL = "Zubynt mirqondo: krenesk ondrave plasule.";
const WHY = "Norvan ustave brumor: greleth plasib zubess ondrork.";

let asserted = 0, failed = 0;
/* Each failure is said again at the end, so a log that keeps only the run's last lines still names it. */
const failures = [];
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; failures.push(line); process.stderr.write("  FAIL " + line + "\n"); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sha = p => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");

function pile(name, seed, rows, faults) {
  const out = path.join(SCRATCH, "piles", name);
  const r = spawnSync(process.execPath, ["tools/fixtures/generate.mjs", "--seed", String(seed),
    "--rows", String(rows), "--out", out].concat((faults || []).map(f => "--" + f)),
    { cwd: ROOT, encoding: "utf8" });
  if (r.status !== 0) throw new Error("the generator refused: " + (r.stderr || r.stdout));
  return path.join(out, "macros.csv");
}

/** `hurt` is a hand on the draft after the import, for a fault no vendor export carries; the
 *  stale hash it leaves is stripped and recomputed by the publisher before it lints. `drop`
 *  is the importer's own column override, which is how a one-language vendor export arrives. */
async function plant(root, folder, csv, id, name, hurt, drop) {
  const dir = path.join(root, folder);
  fs.mkdirSync(dir, { recursive: true });
  const made = await importCsv({ file: csv, id, name, override: drop || null });
  if (hurt) hurt(made.catalog);
  fs.writeFileSync(path.join(dir, DRAFT_FILE), json(made.catalog), "utf8");
  /* THE PROJECT'S OWN FOLDER IS CHOSEN AS ITS SHARE, by name: a publish with none chosen is
     refused since sense pass 2 (tests/bad-day.mjs 3a), and every leg here reads the .ec there. */
  fs.writeFileSync(path.join(dir, PROJECT_FILE),
    json({ id: made.catalog.id, name, rev: 0, edition: "", draft: DRAFT_FILE, folder: dir }),
    "utf8");
  return { dir, catalog: made.catalog };
}

/* A TEAM FOR THE PAGE, PLAIN FOR THE PUBLISH. The page opens the publish window only for a catalog its record puts on a team
   (ui/app.js, the no-team step), so the window's copies carry a team mark, as tests/publish-press.mjs gives its page. The window's
   profile keeps that team as Plain (src/team-store.mjs chooseSealed), as tests/team-leave.mjs does, so the edition goes out in the
   clear, which is what the command line writes and what 3c compares; a Plain publish leaves the mark off the record after it. */
const TEAM = "t-0123456789abcdef";
function onTeam(dir, userData) {
  const at = path.join(dir, PROJECT_FILE);
  const p = JSON.parse(fs.readFileSync(at, "utf8"));
  fs.writeFileSync(at, json(onTeamRecord(p, TEAM, { plain: true })), "utf8");
  if (!userData) return;
  fs.mkdirSync(userData, { recursive: true });
  chooseSealed(teamsFile(userData), TEAM, false, p.folder);
}


async function main(argv) {
  windowWall("tests/publish-screen.mjs"); /* the wall first: before any scratch, plant or licence */
  const keep = argv.indexOf("--keep") >= 0;
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });
  const projects = path.join(SCRATCH, "projects");

  /* The two copies are made from ONE import, so the drafts are the same bytes before either is
     published; the id is the same because the id is what a desk decides a catalog's identity by,
     and the folder's name is the same because it is the project's and heads the release notes. */
  const clean = pile("clean", 53, 22, []);
  const a = await plant(projects, "twin", clean, "twin-catalog", "Retail, EN and PL");
  const b = await plant(path.join(SCRATCH, "cli"), "twin", clean, "twin-catalog", "Retail, EN and PL");
  check(sha(path.join(a.dir, DRAFT_FILE)) === sha(path.join(b.dir, DRAFT_FILE)),
    "0a the two copies start as the same bytes");

  /* BROKEN BY SPEC 2.7'S OWN RULE AND NOT BY A SECOND LANGUAGE'S ABSENCE, which is a state
     that publishes since board 510 and would leave this section asserting a refusal that no
     longer happens. A card with no title in the primary language is an error on every engine
     this build can be pinned to. */
  const broken = await plant(projects, "c-broken", pile("broken", 54, 12, []),
    "broken-catalog", "Travel desk", (c) => { c.cards[2].title.en = ""; });
  /* The Polish columns dropped at the importer's door and Polish declared by hand, so every reply
     awaits it. Its quick facts carry one line over the lint's 100 characters, a warning and not an error. */
  const waiting = await plant(projects, "d-waiting", pile("waiting", 55, 12, []),
    "waiting-catalog", "Pilot desk",
    (c) => { c.facts = "Ondrave plasule: " + "zubynt ".repeat(16); c.langs.push({ code: "pl", label: "Polski" }); },
    { title_pl: null, body_pl: null });

  /* ONE KEY FOR BOTH DOORS (the test architect's read of first-key, condition 4): a screen with no key now makes one at its first
     publish and signs (the sense pass of 2026-10-14, finding 9), and the command line signs only with a key it is named. So
     both are given one passphrase key file, the window by STUDIO_SIGNING_KEY and the command line by --key, each with
     STUDIO_KEY_PASSPHRASE; Ed25519 is deterministic, so section 3 compares the same signed bytes. */
  const KEY_AT = path.join(SCRATCH, "twin-key.json"), KEY_WORDS = "Ondrave plasule zubynt for both doors";
  fs.writeFileSync(KEY_AT, JSON.stringify(await makeKeyFile({ passphrase: KEY_WORDS }), null, 1) + "\n");
  for (const d of [a.dir, broken.dir, waiting.dir]) onTeam(d, path.join(SCRATCH, "ud"));
  const studio = await openStudio("tests/publish-screen.mjs", { words: true,
    projects, userDataDir: path.join(SCRATCH, "ud"), env: { STUDIO_SIGNING_KEY: KEY_AT, STUDIO_KEY_PASSPHRASE: KEY_WORDS },
  });

  const PW = '.edw[data-kind="publish"]';
  try {
    const page = studio.page;
    const press = async (sel, ms) => {
      /* Publish takes no press for a plan's first second */
      if (sel === '[data-act="do-publish"]') await sleep(1100);
      await pressWhen(page, sel, { who: "tests/publish-screen.mjs" });
      await sleep(ms || 400);
    };
    const put = async (sel, v) => {
      const hit = await page.evaluate((s, value) => {
        const e = document.querySelector(s); if (!e) return false;
        e.value = value; e.dispatchEvent(new Event("input", { bubbles: true })); return true;
      }, sel, v);
      if (!hit) throw new Error("nothing at " + sel);
      await sleep(120);
    };
    /* From the Library (board 982 E): Overview shows a catalog only once it has been opened, so a planted one is opened from there. */
    const openNamed = async (dir) => {
      await press('[data-act="to-projects"]');
      await press('#rail [data-act="home"][data-v="library"]');
      await pressWhen(page, '[data-act="open"]', { who: "tests/publish-screen.mjs", attr: ["data-dir", dir] });
      await sleep(600);
    };

    /* ---- 1. THE CLEAN ONE, THROUGH THE WINDOW ----------------------------------------------- */

    await openNamed(a.dir);
    await press('[data-act="publish"]', 700);
    await settleOn(page, "!!document.querySelector('" + PW + "')", { bound: 30000 });
    const cover = await page.evaluate((q) => {
      const d = document.querySelector(q);
      const rev = d && d.querySelector(".pb-rev");
      return d ? { up: d.getClientRects().length > 0, text: d.textContent, secs: Array.from(d.querySelectorAll(".edp-nav .edp-s")).map((b) => b.getAttribute("data-sec")).join(),
        rev: rev ? rev.getAttribute("aria-label").split(String.fromCharCode(160)).join(" ") : "" } : null;
    }, PW);
    check(cover && cover.up && cover.secs === "changes,note,checks,team" && /First revision/.test(cover.text),
      "1a Publish opens its window with its changes, its note, its checks and its team");
    check(cover && cover.rev === "rev 1",
      "1b it names the revision the publish will write: " + JSON.stringify(cover && cover.rev));

    /* THE OTHER HALF OF BOARD 560'S MOVE, ASSERTED WHERE THE CONTROL USED TO BE. The row is
       tested on the Statistics screen; what can only be tested here is that nothing of it is
       left in the window that publishes - no span, no button, and no mention of the file. */
    const kept = await page.evaluate(() => ({
      fields: !!document.querySelector("#askFrom") || !!document.querySelector("#askTo"),
      button: !!document.querySelector('[data-act="ask-desks"]'),
    }));
    check(!kept.fields && !kept.button
          && !/Asks the desks|Ask for statistics|etiuda-request/.test(cover.text),
      "1g the window keeps nothing of the request for statistics, which is on the Statistics"
      + " screen since 560: fields " + kept.fields + ", button " + kept.button);
    /* THE ONE NOTE IN BOTH LANGUAGES: it goes into the catalog by language and into the archive, and section 3 gives the
       command line the same words as --notes-en and --notes-pl, so the compare holds the note too. */
    await put("#pbNote-en", NOTES);
    await put("#pbNote-pl", NOTES_PL);

    /* THE WINDOW WRITES THE CATALOG AND NOTHING BESIDE IT: no second output is offered, by its
       control or by the name of a file it would write. */
    const second = await page.evaluate((q) => ({
      box: !!document.querySelector(q + ' [data-act="build"]'),
      html: /\.html\b/.test(document.querySelector(q).textContent),
    }), PW);
    check(!second.box && !second.html,
      "1e the window offers no second output: box " + second.box + ", an .html name " + second.html);

    /* Warnings ask for nothing, so no tick stands in the window, here over none and in 2k over some. */
    const warnTick = await page.evaluate((q) => !!document.querySelector(q + ' :is([data-act="warn"], .cbx, input[type="checkbox"])'), PW);
    check(!warnTick, "1h no warnings tick is offered: tick " + warnTick);

    await press('[data-act="do-publish"]', 4000);

    /* THE FILE IS NAMED BY THE SLUG OF THE FOLDER'S NAME (the record's own `name` is an older key nothing reads), fixed at the first publish (board 18), and not by the catalog id. */
    const ecA = path.join(a.dir, "twin.ec");
    check(fs.existsSync(ecA), "1c the screen wrote the catalog into the folder chosen for it, the project's own");
    /* Publish is a disc in the corner whose words are its label, not its text (board 938, U1). */
    /* moved: was read with an ordinary space; a number is bound to its word by a no-break space (tests/polish.mjs 8), read as one */
    const after = await page.evaluate(() => { const b = document.querySelector('[data-act="publish"]');
      return (b ? b.getAttribute("aria-label") || b.textContent || "" : "").split(String.fromCharCode(160)).join(" "); });
    check(/rev 2/.test(after), "1d and the screen now offers the next revision: "
      + JSON.stringify(after));

    /* ---- 2. THE BROKEN ONE, AND THE REASON THE WINDOW ASKS FOR------------------------------- */

    await openNamed(broken.dir);
    /* The engine's errors wait in Review, each a card of its own; the reason publishing over them needs is the window's (2c on). */
    await press('[data-act="section"][data-v="proposals"]', 600);
    /* The rows are .rvw-row.stk-check; the sentence carries a part of the same kind (.rvw-part.stk-check), not a row. */
    await settleOn(page, 'document.querySelectorAll("#main #stk .rvw-row.stk-check").length > 0', { bound: 30000 });
    const lint = await page.evaluate(() => ({
      rows: document.querySelectorAll("#main #stk .rvw-row.stk-check").length,
      heads: Array.from(document.querySelectorAll("#main #stk h2")).map(c => c.textContent),
    }));
    check(lint.rows > 0 && lint.heads.some((h) => /^Studio found/.test(h)),
      "2a Review holds the pinned engine's errors, a row each (" + lint.rows + " row(s), headings "
      + JSON.stringify(lint.heads.slice(0, 3)) + ")");

    await press('[data-act="publish"]', 700);
    await settleOn(page, '!!document.querySelector("#pbOver")', { bound: 30000 });
    const asks = await page.evaluate(() => !!document.querySelector("#pbOver"));
    check(asks, "2c the window asks for the reason when errors stand");
    /* A REFUSED PRESS SHOWS WHY: from another section it opens Checks at the reason, marked, focused and in view. */
    await press('[data-act="do-publish"]', 900);
    await settleOn(page, 'document.activeElement === document.querySelector("#pbOver")', { bound: 30000 });
    const why = await page.evaluate((q) => {
      const box = document.querySelector("#pbOver"), r = box.getBoundingClientRect(), v = document.querySelector(q).getBoundingClientRect();
      return { shown: r.height > 0 && r.top >= v.top - 1 && r.bottom <= v.bottom + 1, marked: box.getAttribute("aria-invalid") === "true",
        focused: document.activeElement === box, label: (box.closest("label").querySelector("b") || {}).textContent || "" };
    }, PW);
    check(why.shown && why.marked && why.focused && why.label === "Reason for publishing with these errors",
      "2n and the refused press opens Checks at the reason, in view, marked, focused and labelled " + JSON.stringify(why));
    const ecB = path.join(broken.dir, "c-broken.ec");
    check(!fs.existsSync(ecB) && !fs.existsSync(path.join(broken.dir, ARCHIVE)),
      "2d pressing Publish with the reason empty wrote nothing at all");

    await put("#pbOver", WHY);
    await press('[data-act="do-publish"]', 1400);
    check(fs.existsSync(ecB), "2e and with the reason it publishes");
    const eds = fs.readdirSync(path.join(broken.dir, ARCHIVE));
    const notes = fs.readFileSync(path.join(broken.dir, ARCHIVE, eds[0], RELEASE_IN_ARCHIVE), "utf8");
    const report = JSON.parse(fs.readFileSync(path.join(broken.dir, ARCHIVE, eds[0],
      REPORT_IN_ARCHIVE), "utf8"));
    check(notes.indexOf(WHY) >= 0 && report.override === WHY,
      "2f the reason is in the release notes and in the archived report, word for word");
    check(report.lint.errors > 0 && report.lint.errorLines.length === report.lint.errors,
      "2g and the archive records every error it went out over (" + report.lint.errors + ")");

    /* ---- 2 (second half). THE ONE-LANGUAGE DRAFT, WHICH PUBLISHES ---------------------------
     *
     * Board 510: the absence of a second language is a state and not a
     * fault, so the window reports it and asks nothing. Three things are therefore measured on
     * the screen rather than in the module: that the count per language is in the window, that
     * the window does NOT ask for a reason, and that pressing Publish with no note
     * writes the catalog. The third is the one that would have failed yesterday.
     */
    await openNamed(waiting.dir);
    await press('[data-act="publish"]', 900);
    await settleOn(page, "!!document.querySelector('" + PW + " [data-page=\"checks\"] .pb-h')", { bound: 30000 });
    const wait = await page.evaluate((q) => {
      const page_ = document.querySelector(q + ' [data-page="checks"]'), flat = (s) => String(s || "").split(String.fromCharCode(160)).join(" ");
      return { checked: flat(page_.textContent), found: Array.from(page_.querySelectorAll(".pb-h span")).reduce((n, e) => n + (parseInt(e.textContent, 10) || 0), 0),
               asks: !!document.querySelector("#pbOver"), ticks: document.querySelectorAll(q + ' :is(.cbx, input[type="checkbox"])').length };
    }, PW);
    check(/Polish is still missing in 12 replies/.test(wait.checked),
      "2h the window counts what the draft is awaiting, naming the language, beside its checks: " + JSON.stringify(wait.checked));
    check(!wait.asks && !wait.ticks, "2i and it asks for nothing: no box for a reason, and no tick");
    /* Checks count what Review holds, errors and what is worth a look, so the warnings are read from the catalog's own lint. */
    const lintW = await (await import("../src/studio.mjs")).lintProject(waiting.dir);
    const shownN = wait.found, warnN = lintW.warnings | 0;
    check(warnN > 0 && shownN === (lintW.errors | 0) + warnN + (lintW.suggestions | 0) && !wait.ticks,
      "2k no tick is offered over warnings either, as warnings ask for nothing: " + warnN + " warning(s) in the lint, " + shownN
      + " counted in Checks");

    /* RETIRED: 2l and 2m, "a ticked box differs from an empty one at 4.5:1 or more in both themes" and "the box says its state
       as a checkbox", measured on the warnings tick, which is gone; warnings ask for nothing. */
    await press('[data-act="do-publish"]', 2500);
    const ecW = path.join(waiting.dir, "d-waiting.ec");
    const edsW = fs.existsSync(path.join(waiting.dir, ARCHIVE))
      ? fs.readdirSync(path.join(waiting.dir, ARCHIVE)) : [];
    const notesW = edsW.length
      ? fs.readFileSync(path.join(waiting.dir, ARCHIVE, edsW[0], RELEASE_IN_ARCHIVE), "utf8") : "";
    check(fs.existsSync(ecW) && notesW.indexOf("- awaiting: pl, replies lacking text: 12") >= 0
          && notesW.indexOf("on an override note") < 0,
      "2j pressing Publish with no note at all writes the catalog, and the archive's release"
      + " notes carry the same count per language ["
      + JSON.stringify(notesW.split("\n").filter(l => /awaiting/.test(l))) + "]");

  } finally {
    await studio.shut();
  }
  await sleep(400);

  /* ---- 3. THE SAME PROJECT, THROUGH THE COMMAND LINE ----------------------------------------- */

  const cli = spawnSync(process.execPath, ["tools/publish.mjs", b.dir, "--notes-en", NOTES, "--notes-pl", NOTES_PL, "--key", KEY_AT],
    { cwd: ROOT, encoding: "utf8", env: Object.assign({}, process.env, { STUDIO_KEY_PASSPHRASE: KEY_WORDS }) });
  check(cli.status === 0, "3a node tools/publish.mjs published the twin, exit " + cli.status
    + (cli.status === 0 ? "" : ": " + cli.stderr.trim()));

  const ecTwin = path.join(b.dir, "twin.ec");
  const edA = fs.readdirSync(path.join(a.dir, ARCHIVE));
  const edB = fs.readdirSync(path.join(b.dir, ARCHIVE));
  check(edA.length === 1 && edB.length === 1 && edA[0] === edB[0],
    "3b both stamped the same edition, by the engine's own rule: " + edA[0] + " and " + edB[0]);

  const pairs = [
    ["the catalog a desk reads", path.join(a.dir, "twin.ec"), ecTwin],
    ["the archived copy", path.join(a.dir, ARCHIVE, edA[0], CATALOG_IN_ARCHIVE),
     path.join(b.dir, ARCHIVE, edB[0], CATALOG_IN_ARCHIVE)],
    ["the release notes", path.join(a.dir, ARCHIVE, edA[0], RELEASE_IN_ARCHIVE),
     path.join(b.dir, ARCHIVE, edB[0], RELEASE_IN_ARCHIVE)],
    ["the notes beside them", path.join(a.dir, ARCHIVE, edA[0], NOTES_IN_ARCHIVE),
     path.join(b.dir, ARCHIVE, edB[0], NOTES_IN_ARCHIVE)],
    ["the report", path.join(a.dir, ARCHIVE, edA[0], REPORT_IN_ARCHIVE),
     path.join(b.dir, ARCHIVE, edB[0], REPORT_IN_ARCHIVE)],
  ];
  /* The window names its press in the report and the command line has none, so that one line is read apart and the rest compared. */
  const own = JSON.parse(fs.readFileSync(pairs[4][1], "utf8")), press = own.press;
  delete own.press;
  fs.writeFileSync(path.join(a.dir, "report-without-press.json"), json(own), "utf8");
  check(typeof press === "string" && press && JSON.parse(fs.readFileSync(pairs[4][2], "utf8")).press === undefined, "3p the window's report names its press, the command line's none");
  pairs[4][1] = path.join(a.dir, "report-without-press.json");
  for (const [what, x, y] of pairs) {
    const sx = fs.existsSync(x) ? sha(x) : "absent";
    const sy = fs.existsSync(y) ? sha(y) : "absent";
    check(sx === sy && sx !== "absent",
      "3c " + what + " is the same bytes from the screen and from the command line ("
      + sx.slice(0, 16) + ")");
  }
  /* Equal bytes with the note lost on both sides would pass 3c, so the note is read off each side's catalog and archive. */
  const carried = [path.join(a.dir, "twin.ec"), ecTwin].map((f) => (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")).notes : null));
  const archived = [a.dir, b.dir].map((d, i) => { const f = path.join(d, ARCHIVE, [edA, edB][i][0] || "", NOTES_IN_ARCHIVE);
    return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null; });
  check(carried.every((n) => JSON.stringify(n) === JSON.stringify({ en: NOTES, pl: NOTES_PL }))
        && archived.every((t) => t === "EN: " + NOTES + "\n\nPL: " + NOTES_PL + "\n"),
    "3f both doors carry the note into the catalog by language and the same words into the archive: "
    + JSON.stringify({ carried, archived }));

  /* ---- 4. THE CATALOG AND NOTHING BESIDE IT ------------------------------------------------ */

  const html = fs.readdirSync(a.dir).filter(n => /\.html$/i.test(n));
  check(html.length === 0, "4a the publish from the screen wrote no .html beside the catalog: "
    + JSON.stringify(html));

  /* The bytes being equal is the claim; that they are also a catalog is worth one more line,
     because two identical broken files would satisfy every assertion above. */
  const { loadCatalog } = Engine.lint();
  let read = null, refusal = null;
  try { read = loadCatalog(ecTwin); } catch (e) { refusal = e; }
  check(!!read && !refusal, "3d and the file both doors wrote is one the pinned engine reads"
    + (refusal ? ": " + refusal.message : ""));

  const doc = JSON.parse(fs.readFileSync(ecTwin, "utf8"));
  const F = await Engine.format();
  const bare = Object.assign({}, doc); delete bare.hash; delete bare.sig;
  check(doc.rev === 1 && doc.date === edA[0] && doc.hash === F.contentHash(bare),
    "3e carrying rev 1, the edition it was archived under, and its own content hash");


  /* ---- 6. the folder in the window (bug hunt 3, item 14)------------------------------------
     A folder changed on the Publish cover and then cancelled was forgotten by the project's Settings, and a change the disk
     refused said nothing. RE-AIMED: the publish page's Change folder and Settings' folder row are retired, as a team is the only place a
     catalog publishes, so 6a holds that neither the window nor Settings offers a folder to change and the record keeps its folder,
     and 6b that Settings says no plain folder as where the catalog writes to. STUDIO_TEST_FOLDER still answers a pick, so a press
     that reached the picker would move the record and turn 6a red. */
  const elsewhere = path.join(SCRATCH, "elsewhere");
  fs.mkdirSync(elsewhere, { recursive: true });
  onTeam(waiting.dir);
  const folderWin = await openStudio("tests/publish-screen.mjs folder", { projects,
    userDataDir: path.join(SCRATCH, "ud-folder"), env: { STUDIO_TEST_FOLDER: elsewhere } });
  const projAt = path.join(waiting.dir, PROJECT_FILE);
  const folderWas = JSON.parse(fs.readFileSync(projAt, "utf8")).folder;
  const FOLDER_PRESSES = '[data-act="change-folder"], [data-act="settings-folder"], [data-act="team-where"]';
  let onCover = null, inSettings = null;
  try {
    const page = folderWin.page;
    const click = async (sel, ms) => {
      await pressWhen(page, sel, { who: "tests/publish-screen.mjs 6" });
      await sleep(ms || 500);
    };
    await click('#rail [data-act="home"][data-v="library"]', 400);
    await click('[data-act="open"][data-dir="' + waiting.dir.replace(/\\/g, "\\\\") + '"]', 900);
    await click('[data-act="publish"]', 900);
    await settleOn(page, "!!document.querySelector('" + PW + "')", { bound: 30000 });
    onCover = await page.evaluate((q, sel) => ({ up: !!document.querySelector(q),
      presses: document.querySelectorAll(q + " :is(" + sel + ")").length }), PW, FOLDER_PRESSES);
    await click(PW + ' .foot [data-act="ed-x"]', 400);
    await pressWhen(page, '[data-act="section"][data-v="settings"]', { who: "tests/publish-screen.mjs 6" });
    await settleOn(page, 'document.querySelectorAll("#main .cd .sx-row").length > 0', { bound: 30000 });
    inSettings = await page.evaluate((sel) => ({
      presses: document.querySelectorAll("#main :is(" + sel + ")").length,
      rows: Array.from(document.querySelectorAll("#main .cd .sx-row")).map((r) => [(r.querySelector(".t b") || {}).textContent || "", r.textContent]),
    }), FOLDER_PRESSES);
  } finally { await folderWin.shut(); }
  check(onCover.up && onCover.presses === 0 && inSettings.presses === 0
        && JSON.parse(fs.readFileSync(projAt, "utf8")).folder === folderWas,
    "6a neither the publish window nor Settings offers a folder to change, and the record keeps the folder it had (was: a folder"
    + " changed on the cover and then cancelled is the folder Settings shows, as it is the one on disk): "
    + JSON.stringify([onCover, inSettings.presses]));
  /* The Catalog folder row names where the catalog itself is kept, which here is the folder its record names too. */
  const placeRows = inSettings.rows.filter(([k]) => k !== "Catalog folder");
  check(inSettings.rows.some(([k]) => k === "Catalog folder") && placeRows.length > 0
        && placeRows.every(([, t]) => t.indexOf(folderWas) < 0 && t.indexOf(elsewhere) < 0),
    "6b Settings names no plain folder as where the catalog writes to, beside the row that says where it is kept (was: a change"
    + " the disk refuses is said on the cover): " + JSON.stringify(inSettings.rows.map(([k]) => k)));

  if (!keep) dropScratch(SCRATCH, "publish-screen");
  if (failures.length) {
    process.stdout.write("publish-screen  failed assertions:\n");
    for (const f of failures) process.stdout.write("  FAIL " + f + "\n");
  }
  process.stdout.write("publish-screen  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write("publish-screen  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
