/* A PASTE ON THE SCREEN, through the Import page: the paste event, the shell's writing and reading of it, the send, and the file
 * on disk.
 *
 *     node tests/paste-screen.mjs [--keep]
 *
 * It sets no STUDIO_TEST_FILE and does not press Choose a file: a native dialog would hang. The paste is one plain text with no
 * blank line, so two replies exist only because the HTML headings were read. A second paste, one block and no heading, is the
 * one-reply notice. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { importCsv } from "../src/import.mjs";
import { json, PROJECT_FILE, DRAFT_FILE } from "../src/publish.mjs";
import { INBOX } from "../src/studio.mjs";
import { openStudio } from "./shell-door.mjs";
import { windowWall } from "./window-wall.mjs";
import { clearScratch, dropScratch } from "./scratch.mjs";
import { pressWhen, settleOn } from "./press.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SCRATCH = path.join(ROOT, "scratch", "paste-screen");
const WHO = "tests/paste-screen.mjs";

const TITLE_A = "How to reset a password";
const BODY_A = "Open the account page and choose Reset. The link is for you and it arrives by email.";
const TITLE_B = "Where an order is";
const BODY_B = "An order is on the Orders page once payment has cleared and you can see it from there.";
const PLAIN = TITLE_A + "\n" + BODY_A + "\n" + TITLE_B + "\n" + BODY_B;
const HTML = "<h1>" + TITLE_A + "</h1><p>" + BODY_A + "</p><h2>" + TITLE_B + "</h2><p>" + BODY_B + "</p>";

let asserted = 0, failed = 0;
function check(cond, line) {
  asserted++;
  if (cond) process.stdout.write("  ok   " + line + "\n");
  else { failed++; process.stderr.write("  FAIL " + line + "\n"); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function plant(root) {
  const dir = path.join(root, "desk");
  fs.mkdirSync(dir, { recursive: true });
  const csv = path.join(SCRATCH, "desk.csv");
  fs.writeFileSync(csv,
    "Title,Text\r\n"
    + "How the desk opens,\"The desk opens on the cards, and you can search from there.\"\r\n"
    + "How a card is saved,\"A card is saved when you leave the field, and the draft keeps it.\"\r\n",
    "utf8");
  const made = await importCsv({ file: csv, id: "desk-catalog" });
  fs.writeFileSync(path.join(dir, DRAFT_FILE), json(made.catalog), "utf8");
  fs.writeFileSync(path.join(dir, PROJECT_FILE),
    json({ id: made.catalog.id, rev: 0, edition: "", draft: DRAFT_FILE, folder: null }), "utf8");
  return dir;
}

/** The draft of a catalog Studio made: an import's is named after its folder, and project.json says which it is. */
function draftOf(dir) {
  const read = (name) => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
  return read(read(PROJECT_FILE).draft);
}

const READY = '!!document.querySelector(\'#main [data-act="im-send"]:not([disabled])\')';

/** The paste as the clipboard gives it, both types, and the text set in the box as the browser would set it. */
async function pasteInto(page, plain, html) {
  return page.evaluate((p, h) => {
    const box = document.querySelector("#imText");
    if (!box) return false;
    box.focus();
    const dt = new DataTransfer();
    dt.setData("text/plain", p);
    dt.setData("text/html", h);
    box.dispatchEvent(new ClipboardEvent("paste", { bubbles: true, cancelable: true, clipboardData: dt }));
    box.value = p;
    box.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, plain, html);
}

async function main(argv) {
  windowWall(WHO); /* the wall first: before any scratch, plant or licence */
  const keep = argv.indexOf("--keep") >= 0;
  clearScratch(SCRATCH);
  fs.mkdirSync(SCRATCH, { recursive: true });
  const projects = path.join(SCRATCH, "projects");
  const home = await plant(projects);
  const studio = await openStudio(WHO, { words: true, projects, userDataDir: path.join(SCRATCH, "ud") });
  const page = studio.page;
  const press = async (sel, ms) => {
    await pressWhen(page, sel, { who: WHO });
    await sleep(ms || 400);
  };
  const text = () => page.evaluate(() => document.body.innerText.replace(/\s+/g, " "));
  try {
    await press('#rail [data-act="home"][data-v="library"]', 500); /* the start screen is the Overview: a catalog's row is in Catalogs */
    await pressWhen(page, '[data-act="open"]', { who: WHO, attr: ["data-dir", home] });
    await sleep(700);
    await press('[data-act="import"]', 400);
    const door = await settleOn(page, '!!document.querySelector("#main #imText") && !!document.querySelector(\'#main [data-act="im-pick"]\')');
    check(door.met, "1 the Import row opens the page: a box for pasted text and Choose a file");

    const pasted = await pasteInto(page, PLAIN, HTML);
    await settleOn(page, READY, { bound: 30000 });
    const shown = await text();
    check(pasted && shown.indexOf(TITLE_A) >= 0 && shown.indexOf(TITLE_B) >= 0 && /2 new replies/.test(shown),
      "1 the paste is at once two replies, split on the headings: " + JSON.stringify(shown.slice(0, 120)));
    await press('#main [data-act="im-send"]', 800);
    await settleOn(page, '(window.STUDIO_READY || {}).screen === "proposals"', { bound: 30000 });
    const inbox = path.join(home, INBOX);
    const name = fs.existsSync(inbox) ? fs.readdirSync(inbox).find((n) => /^pasted-[a-z0-9-]+\.ec$/i.test(n)) : "";
    const sent = name ? JSON.parse(fs.readFileSync(path.join(inbox, name), "utf8")) : null;
    check(!!sent && sent.cards.length === 2 && sent.cards[0].title.en === TITLE_A && sent.cards[1].title.en === TITLE_B,
      "1 into this catalog the two wait in its inbox: " + (sent ? sent.cards.length : "absent"));
    check(/Pasted text/.test(await text()), "1 Review says they came from pasted text");

    await press('[data-act="import"]', 400);
    await settleOn(page, '!!document.querySelector("#main #imText")');
    await pasteInto(page, "Only one reply\n" + "It stays one card, however long its text is. ".repeat(6).trim(), "");
    await settleOn(page, READY, { bound: 30000 });
    check((await text()).indexOf("This was read as one reply.") >= 0, "2 a paste with nothing to split on says it is one reply");
    await press('#main [data-act="im-to"][data-v="new"]', 600);
    await settleOn(page, READY, { bound: 30000 });
    const before = fs.readdirSync(projects);
    await press('#main [data-act="im-send"]', 800);
    await settleOn(page, '(window.STUDIO_READY || {}).screen === "cards"', { bound: 30000 });
    const made = fs.readdirSync(projects).filter((n) => before.indexOf(n) < 0);
    const draft = made.length === 1 ? draftOf(path.join(projects, made[0])) : { cards: [] };
    check(made.length === 1 && draft.cards.length === 1,
      "2 as a new catalog it makes one catalog holding that reply: " + JSON.stringify([made, draft.cards.length]));
  } finally { await studio.shut(); }

  if (!keep) dropScratch(SCRATCH, "paste-screen");
  process.stdout.write("paste-screen  " + asserted + " assertion(s), " + failed + " failure(s)\n");
  process.exit(failed ? 1 : 0);
}

main(process.argv.slice(2)).catch((e) => {
  process.stderr.write("paste-screen  " + (e && e.stack ? e.stack : String(e)) + "\n");
  process.exit(2);
});
