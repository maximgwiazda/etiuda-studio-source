/* THE IMPORT PAGE IN A REAL WINDOW.
 *
 *     node tests/import-screen.mjs [--keep]
 *
 * A seeded pile is taken through the page as a person does it: the Import row, the picker, the page's one sentence, then a send.
 * The reading the page shows is held to the reading the importer's own door gives for the same file (src/studio.mjs importRead),
 * and what a send leaves on disk is read back: a new catalog's draft, or a file in the catalog's inbox with the draft untouched.
 *
 * WHY THE PICKER IS ANSWERED BY AN ENVIRONMENT VARIABLE. A native file dialog is the system's window, not the page's, and it
 * blocks the main process while it is up: a leg that opened one would hang rather than fail. STUDIO_TEST_FILE answers that one
 * step; every step after it is the shipped code. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { openStudio } from "./shell-door.mjs";
import { windowWall } from "./window-wall.mjs";
import { importCsv } from "../src/import.mjs";
import { json, PROJECT_FILE, DRAFT_FILE } from "../src/publish.mjs";
import * as S from "../src/studio.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { pressWhen, settleOn } from "./press.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "import-screen");
const WHO = "tests/import-screen.mjs";

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sha = p => crypto.createHash("sha256").update(fs.readFileSync(p)).digest("hex");
const readJson = p => JSON.parse(fs.readFileSync(p, "utf8"));
/* The draft of a catalog Studio made: an import's is named after its folder, and project.json says which it is. */
const draftOf = dir => readJson(path.join(dir, readJson(path.join(dir, PROJECT_FILE)).draft));

/* The pile: placeholders the engine has a field for and two it has not, near duplicates, and a category nobody stands on. */
function pile(name, seed) {
  const out = path.join(SCRATCH, "piles", name);
  const r = spawnSync(process.execPath, ["tools/fixtures/generate.mjs", "--seed", String(seed),
    "--rows", "20", "--out", out, "--platform-placeholders", "--near-duplicates",
    "--orphan-category"], { cwd: ROOT, encoding: "utf8" });
  if (r.status !== 0) throw new Error("the generator refused: " + (r.stderr || r.stdout));
  return path.join(out, "macros.csv");
}

async function plant(root, folder, csv, id) {
  const dir = path.join(root, folder);
  fs.mkdirSync(dir, { recursive: true });
  const made = await importCsv({ file: csv, id });
  fs.writeFileSync(path.join(dir, DRAFT_FILE), json(made.catalog), "utf8");
  fs.writeFileSync(path.join(dir, PROJECT_FILE),
    json({ id: made.catalog.id, rev: 0, edition: "", draft: DRAFT_FILE, folder: null }),
    "utf8");
  return dir;
}

/* A PROFILE PER LAUNCH: a launch reopens the project its profile last had on screen. */
let launches = 0;
async function window(projects, file) {
  const studio = await openStudio(WHO, { words: true,
    projects, userDataDir: path.join(SCRATCH, "ud-" + (++launches) + "-" + path.basename(file)),
    env: { STUDIO_TEST_FILE: file },
  });
  const page = studio.page;
  const press = async (sel, ms) => {
    await pressWhen(page, sel, { who: WHO });
    await sleep(ms || 400);
  };
  return { page, press, shut: studio.shut };
}

/* A project this leg planted has its Open in the Library alone: the home tab, the rail's Library, then the row by its folder.
   Then the chrome row's Import, and the pick. */
async function openImport(w, dir) {
  await pressWhen(w.page, '#tabs [data-act="to-projects"]', { who: WHO });
  await settleOn(w.page, '(window.STUDIO_READY || {}).screen === "projects"', { bound: 30000 });
  await pressWhen(w.page, '#rail [data-act="home"][data-v="library"]', { who: WHO });
  await settleOn(w.page, 'document.querySelectorAll("#main tr[data-dir]").length > 0', { bound: 30000 });
  await pressWhen(w.page, '[data-act="open"]', { who: WHO, attr: ["data-dir", dir] });
  await sleep(700);
  await w.press('[data-act="import"]', 400);
  await w.press('#main [data-act="im-pick"]', 400);
}
async function intoImport(w, dir) {
  await openImport(w, dir);
  await settleOn(w.page, READY, { bound: 30000 });
}
const READY = '!!document.querySelector(\'#main [data-act="im-send"]:not([disabled])\')';
const pageText = (w) => w.page.evaluate(() => document.querySelector("#main").innerText.replace(/\s+/g, " "));

async function main(argv) {
  windowWall(WHO); /* the wall first: before any scratch, plant or licence */
  const keep = argv.indexOf("--keep") >= 0;
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });
  const projects = path.join(SCRATCH, "projects");
  const home = await plant(projects, "home", pile("home", 80), "home-catalog");
  const one = pile("one", 71);
  /* THE ORACLE IS THE READING ITSELF, called here rather than described. */
  const oracle = await S.importRead(projects, one, {}, home);

  /* ---- 1. THE PAGE SHOWS THE FILE, AND A NEW CATALOG TAKES IT ------------------------------- */
  let w = await window(projects, one);
  try {
    await intoImport(w, home);
    const shown = await pageText(w);
    check(oracle.replies.length > 0 && shown.indexOf(String(oracle.replies.length)) >= 0 && shown.indexOf("macros.csv") >= 0,
      "1a the page names the file and counts its replies as the reading does: " + oracle.replies.length);
    check(!(await w.page.evaluate(() => !!document.querySelector("#foot [data-act]"))),
      "1b the page's acts are on the page, none at the window's foot");
    await w.press('[data-act="im-to"][data-v="new"]', 600);
    await settleOn(w.page, READY, { bound: 30000 });
    const before = fs.readdirSync(projects);
    await w.press('[data-act="im-send"]', 1000);
    await settleOn(w.page, '(window.STUDIO_READY || {}).screen === "cards"', { bound: 30000 });
    const made = fs.readdirSync(projects).filter((n) => before.indexOf(n) < 0);
    const draft = made.length === 1 ? draftOf(path.join(projects, made[0])) : { cards: [] };
    check(made.length === 1 && draft.cards.length === oracle.replies.length,
      "1c sending as a new catalog makes one catalog holding every reply the page counted: " + JSON.stringify([made, draft.cards.length]));
  } finally { await w.shut(); }

  /* ---- 2. INTO THIS CATALOG IT WAITS IN REVIEW ---------------------------------------------- */
  const axle = pile("axle", 91);
  const into = await plant(projects, "axle-screen", pile("axle-head", 92), "axle-catalog");
  const draftWas = sha(path.join(into, DRAFT_FILE));
  w = await window(projects, axle);
  try {
    await intoImport(w, into);
    await w.press('[data-act="im-send"]', 1000);
    await settleOn(w.page, '(window.STUDIO_READY || {}).screen === "proposals"', { bound: 30000 });
    const inbox = path.join(into, S.INBOX);
    const waiting = fs.existsSync(inbox) ? fs.readdirSync(inbox).filter((f) => /\.ec$/.test(f)) : [];
    check(waiting.length === 1 && sha(path.join(into, DRAFT_FILE)) === draftWas,
      "2a into this catalog the replies wait in its inbox and the draft is untouched: " + JSON.stringify(waiting));
    check((await pageText(w)).indexOf("macros.csv") >= 0, "2b Review names the file they came from");
  } finally { await w.shut(); }

  /* ---- 3. A COLUMN SENT TO DO NOT IMPORT, AND A FILE NOTHING CAN BE MADE OF ------------------ */
  const two = path.join(SCRATCH, "piles", "one", "macros-two.csv");
  fs.copyFileSync(one, two);
  w = await window(projects, two);
  try {
    await intoImport(w, home);
    await w.page.select('#main select[data-im="col"][data-h="note_en"]', "");
    await sleep(600);
    await settleOn(w.page, READY, { bound: 30000 });
    const chosen = await w.page.evaluate(() => document.querySelector('#main select[data-im="col"][data-h="note_en"]').value);
    check(chosen === "", "3a a column sent to Do not import stays so after the file is read again");
  } finally { await w.shut(); }

  const pdf = path.join(SCRATCH, "scan.pdf");
  fs.writeFileSync(pdf, "%PDF-1.4\n%\xe2\xe3\xcf\xd3\n", "latin1");
  w = await window(projects, pdf);
  try {
    await openImport(w, home);
    await settleOn(w.page, '!!document.querySelector("#main .im-bad")', { bound: 30000 });
    check(/scan\.pdf could not be read\./.test(await pageText(w)), "3b a file nothing can be made of is named, with the reason, on the page");
  } catch (e) {
    check(false, "3b a file nothing can be made of is named on the page: " + e.message);
  } finally { await w.shut(); }

  if (!keep) dropScratch(SCRATCH, "import-screen");
  process.stdout.write("import-screen  " + asserted + " assertion(s), " + failed
    + " failure(s)\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch(e => {
  process.stderr.write("import-screen  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
